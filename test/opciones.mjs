// Opciones: cambiar teclas (con aviso si se repiten), texto grande, dificultad y ocultar el plano. Uso: node test/opciones.mjs [carpeta de capturas] (con la carpeta web en el puerto 8123)
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright'),
  dir = process.argv[2];
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const [w, h, n] of [
  [1280, 720, 'ordenador'],
  [844, 390, 'movil'],
]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: n === 'movil' }),
    p = await c.newPage(),
    errs = [];
  p.setDefaultTimeout(60000);
  p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript(() => (localStorage.noche_sistema_v2 ||= JSON.stringify({ quality: '0' })));
  await p.goto('http://localhost:8123/#prueba');
  await p.waitForSelector('#boot-go:not([hidden])');
  await p.click('#boot-go');
  await p.waitForFunction(() => __noche.ready);
  await p.click('#m-options');
  await p.click('.teclas summary');
  await p.fill('#k-dL', 'D');
  assert(await p.isVisible('#o-kerr'), 'una tecla repetida tiene que avisar');
  await p.fill('#k-dL', 'Z');
  assert(!(await p.isVisible('#o-kerr')));
  await p.check('#o-big');
  await p.selectOption('#o-dif', 'experto');
  if (dir) await p.screenshot({ path: `${dir}/opciones_${n}.png` });
  await p.click('#d-options .btn.main');
  assert.deepEqual(await p.evaluate(() => [__noche.save.teclas.dL, __noche.save.grande, __noche.save.dif]), ['z', true, 'experto']);
  await p.click('#m-play');
  await p.waitForFunction(() => __noche.phase === 'play');
  await p.click('#phone-skip').catch(() => {});
  await p.evaluate(() => (__noche.speed = 0));
  assert.equal(await p.evaluate(() => __noche.game.levels.tima), 12, 'la dificultad experta sube los niveles');
  await p.keyboard.press('z');
  assert(await p.evaluate(() => __noche.game.door.L), 'la puerta va con la tecla nueva');
  assert.equal(await p.textContent('#b-dL kbd'), 'Z');
  await p.keyboard.press('z');
  await p.keyboard.press(' ');
  await p.waitForTimeout(1000);
  await p.keyboard.press('t');
  await p.waitForTimeout(300);
  assert(!(await p.isVisible('#map')), 'el plano se oculta');
  assert.deepEqual(errs, []);
  console.log('ok  ', n);
  await c.close();
}
await b.close();
