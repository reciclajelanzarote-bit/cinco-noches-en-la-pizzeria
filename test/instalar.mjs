// El juego se puede instalar como aplicación y abre sin internet. Uso: node test/instalar.mjs. Levanta su propio servidor y lo apaga a mitad de la prueba
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright'),
  T = { html: 'text/html', js: 'text/javascript', css: 'text/css', webmanifest: 'application/manifest+json' };
const sirve = (port) =>
  new Promise((ok) => {
    const s = createServer(async (q, r) => {
      const f = 'web' + (q.url.split('?')[0] === '/' ? '/index.html' : q.url.split('?')[0]);
      try {
        const b = await readFile(f);
        r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream' }).end(b);
      } catch {
        r.writeHead(404).end();
      }
    }).listen(port, () => ok(s));
  });
let srv = await sirve(0);
const PUERTO = srv.address().port,
  U = 'http://localhost:' + PUERTO;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }),
  nuevo = async (o = {}) => {
    const c = await b.newContext({ viewport: { width: 844, height: 390 }, ...o }),
      p = await c.newPage();
    p.setDefaultTimeout(60000);
    await p.addInitScript(() => localStorage.setItem('noche_sistema_v2', '{"quality":"0"}'));
    return [c, p];
  },
  menu = async (p) => {
    await p.waitForSelector('#boot-go:not([hidden])');
    await p.click('#boot-go');
    await p.waitForSelector('#menu:not([hidden])');
  };
{
  const [c, p] = await nuevo();
  await p.goto(U + '/');
  const s = await c.newCDPSession(p);
  const m = await s.send('Page.getAppManifest');
  assert.deepEqual(m.errors, []);
  const j = JSON.parse(m.data);
  for (const i of [...j.icons, ...j.screenshots]) {
    const [w, h] = i.sizes.split('x').map(Number),
      t = await p.evaluate(async (u) => {
        const x = await createImageBitmap(await (await fetch(u)).blob());
        return [x.width, x.height];
      }, i.src);
    assert.deepEqual(t, [w, h], i.src);
  }
  console.log('ok   ficha e iconos de la aplicación');
  await p.evaluate(() => navigator.serviceWorker.ready);
  const e = (await s.send('Page.getInstallabilityErrors')).installabilityErrors.filter((x) => x.errorId !== 'in-incognito');
  assert.deepEqual(e, []);
  console.log('ok   el navegador la acepta como instalable');
  await menu(p);
  assert.ok(await p.isVisible('#m-instala'));
  await p.evaluate(async () => {
    (await navigator.serviceWorker.ready).active.postMessage('guarda');
  });
  const n = await p.waitForFunction(
    async () => {
      const c = await caches.open('noche'),
        k = await c.keys();
      return k.length > 100 && k.length;
    },
    null,
    { timeout: 60000 },
  );
  console.log('ok   guardada en el aparato:', await n.jsonValue(), 'archivos');
  srv.closeAllConnections();
  await new Promise((r) => srv.close(r));
  await p.reload();
  await menu(p);
  assert.equal(
    await p.evaluate(() =>
      fetch('api/hola').then(
        () => 'hay red',
        () => 'sin red',
      ),
    ),
    'sin red',
  );
  await p.click('#m-play');
  await p.waitForSelector('#hud:not([hidden])');
  console.log('ok   con el servidor apagado abre y empieza la noche');
  await c.close();
  srv = await sirve(PUERTO);
}
for (const [n, o, t] of [
  [
    'iPhone',
    {
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
    },
    /Compartir/,
  ],
  [
    'Safari en Mac',
    {
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
      viewport: { width: 1280, height: 720 },
    },
    /Archivo/,
  ],
]) {
  const [c, p] = await nuevo(o);
  await p.goto(U + '/');
  await menu(p);
  await p.click('#m-instala');
  await p.waitForSelector('#d-instala[open]');
  assert.match(await p.textContent('#in-pasos'), t);
  await p.screenshot({ path: `/tmp/instala_${n.split(' ')[0]}.png` });
  console.log('ok   pasos para ' + n);
  await c.close();
}
await b.close();
srv.close();
