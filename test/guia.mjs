// La primera noche guiada y el mando de consola. Uso: node test/guia.mjs [captura.png] (con web/ en el puerto 8123)
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }),
  p = await b.newPage({ viewport: { width: 960, height: 540 } }),
  errs = [];
p.on('pageerror', (e) => errs.push(e.message));
p.setDefaultTimeout(60000);
await p.addInitScript(() => {
  window.__guia = true;
  window.__cada = 150;
  window.__pad = { connected: true, axes: [0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false, value: 0 })) };
  navigator.getGamepads = () => [window.__pad];
  if (!localStorage.noche_sistema_v2) localStorage.setItem('noche_sistema_v2', '{"quality":"0"}');
});
await p.goto(`http://localhost:${process.env.PUERTO || 8123}/#prueba`);
await p.waitForSelector('#boot-go:not([hidden])');
await p.click('#boot-go');
await p.waitForSelector('#menu:not([hidden])');
await p.waitForFunction(() => __noche.ready);
await p.click('#m-play');
await p.waitForSelector('#guia:not([hidden])');
const n = () => p.textContent('#guia-n'),
  t0 = await p.evaluate(() => __noche.game.time);
if (process.argv[2]) {
  await p.waitForTimeout(1500);
  await p.screenshot({ path: process.argv[2] });
}
for (const [i, s] of ['#b-lL', '#b-lR', '#b-dL', '#b-dL', '#b-cam', '#map button:nth-of-type(4)', '#b-lure', '#b-close'].entries()) {
  assert.equal(await n(), `${i + 1} de 8`);
  assert(await p.evaluate((s) => document.querySelector(s).classList.contains('pista'), s), s + ' señalado');
  await p.click(s);
}
await p.waitForSelector('#guia', { state: 'hidden' });
assert.equal(await p.evaluate(() => __noche.save.guia), true);
assert.equal(t0, 0);
console.log('ok   guía: ocho pasos, el reloj espera y no se repite');
const pulsa = async (i) => {
    await p.evaluate((i) => {
      __pad.buttons[i].pressed = true;
    }, i);
    await p.waitForTimeout(400);
    await p.evaluate((i) => {
      __pad.buttons[i].pressed = false;
    }, i);
    await p.waitForTimeout(400);
  },
  est = () =>
    p.evaluate(() => {
      const g = __noche.game;
      return { L: g.door.L, luz: g.light.R, cam: g.camOpen, c: g.cam };
    });
await pulsa(4);
assert.equal((await est()).L, true);
await pulsa(4);
await pulsa(7);
assert.equal((await est()).luz, true);
await pulsa(0);
let e = await est();
assert.equal(e.cam, true);
await pulsa(15);
assert.notEqual((await est()).c, e.c);
await pulsa(1);
assert.equal((await est()).cam, false);
await pulsa(9);
assert(await p.isVisible('#d-pause'));
await pulsa(1);
assert(!(await p.isVisible('#d-pause')));
console.log('ok   mando: puertas, luces, cámaras y pausa');
assert.deepEqual(errs, []);
await b.close();
