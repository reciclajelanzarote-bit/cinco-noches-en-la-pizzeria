// La sala en varios tamaños de pantalla: nada se pisa y se puede salir. Uso: node test/pantallas.mjs (con npm run wifi en el puerto 8090)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }),
  p = await b.newPage({ viewport: { width: 390, height: 844 } });
await p.addInitScript(() => localStorage.noche_sistema_v2 || localStorage.setItem('noche_sistema_v2', '{"quality":"0"}'));
await p.goto('http://localhost:8090/#prueba');
await p.waitForSelector('#boot-go:not([hidden])');
await p.click('#boot-go');
await p.setViewportSize({ width: 960, height: 540 });
await p.waitForTimeout(500);
console.log(
  'opciones',
  await p.evaluate(() => {
    const r = document.getElementById('m-options').getBoundingClientRect();
    return [r.top, r.bottom];
  }),
);
await p.click('#m-multi');
await p.fill('#mp-n', 'Ana');
await p.click('text=Crear sala');
await p.waitForSelector('.m-sala');
await p.waitForTimeout(800);
for (const [w, h] of [
  [390, 844],
  [844, 390],
  [768, 1024],
  [960, 540],
  [1280, 720],
]) {
  await p.setViewportSize({ width: w, height: h });
  await p.waitForTimeout(400);
  const r = await p.evaluate(() => {
    const B = [...document.querySelectorAll('.m-sala button,.m-sala input')].filter((e) => e.offsetParent && !e.closest('.mgo')),
      R = B.map((e) => e.getBoundingClientRect()),
      bad = [];
    const S = document.querySelector('.mgrid').getBoundingClientRect(),
      G = document.querySelector('.mgrid');
    for (let i = 0; i < B.length; i++)
      for (let j = i + 1; j < B.length; j++) {
        const a = R[i],
          b = R[j];
        if (
          B[i].closest('.mgrid') !== B[j].closest('.mgrid') &&
          getComputedStyle(G).overflowY !== 'visible' &&
          (B[i].closest('.mgrid') ? a : b).top > S.bottom
        )
          continue;
        if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1)
          bad.push(B[i].textContent.slice(0, 15) + '/' + B[j].textContent.slice(0, 15));
      }
    return [bad, document.documentElement.scrollWidth > innerWidth];
  });
  console.log(w, h, JSON.stringify(r));
}
await p.setViewportSize({ width: 390, height: 844 });
await p.click('text=Salir de la sala', { timeout: 8000 });
await p.waitForSelector('#menu:not([hidden])', { timeout: 8000 });
console.log('salir en móvil: bien');
await b.close();
