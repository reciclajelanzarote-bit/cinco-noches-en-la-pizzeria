// En un móvil apaisado, ningún botón de los juegos queda fuera y la barra de arriba no tapa nada, tampoco en vertical. Uso: node test/apaisado.mjs juego,juego [carpeta de capturas] (con npm run wifi en el puerto 8090)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }),
  P = [];
const U = 'http://localhost:8090';
for (let i = 0; i < 2; i++) {
  const c = await b.newContext({ viewport: { width: 480, height: 270 }, ignoreHTTPSErrors: true }),
    p = await c.newPage();
  P.push(p);
  await p.addInitScript(() => {
    window.__cada = 400;
    localStorage.noche_sistema_v2 ||= '{"quality":"0"}';
  });
  await p.goto(U + (i ? `/#sala=${P.code}&prueba` : '/#prueba'));
  await p.waitForSelector('#boot-go:not([hidden])');
  await p.click('#boot-go');
  if (!i) await p.evaluate(() => document.getElementById('m-multi').click());
  await p.waitForSelector('#mp-n');
  await p.evaluate((n) => {
    document.getElementById('mp-n').value = n;
    document.querySelector('.mbox button.main').click();
  }, 'P' + i);
  await p.waitForFunction(() => __noche.M.dbg.fase === 'sala');
  if (!i) {
    P.code = await p.evaluate(() => __noche.M.dbg.S.code);
    console.log('enlace', await p.inputValue('#mp-link'));
  }
}
await P[0].evaluate(() => __noche.M.dbg.send({ t: 'bot' }));
await P[0].waitForFunction(() => __noche.ready, null, { timeout: 90000 });
const mira = (vertical) => {
  const V = document.querySelector('#mp'),
    o = [...V.querySelectorAll('button')]
      .filter((e) => e.getClientRects().length && !e.closest('.mgrid,.mside'))
      .filter((e) => {
        const r = e.getBoundingClientRect();
        return r.bottom > innerHeight + 1 || r.right > innerWidth + 1 || r.top < 0 || r.left < 0;
      })
      .map((e) => e.textContent.slice(0, 14));
  const barra = [...document.querySelectorAll('#mp-voz button, .m-panel .pie > *')].filter((e) => e.getClientRects().length),
    otros = [...V.querySelectorAll('.m-panel .pgrid *, .m-panel .pfoto *')].filter(
      (e) => e.getClientRects().length && !e.children.length && (e.textContent.trim() || e.tagName === 'BUTTON'),
    );
  for (const a of barra)
    for (const e of otros) {
      const r = a.getBoundingClientRect(),
        q = e.getBoundingClientRect();
      if (r.left < q.right - 2 && q.left < r.right - 2 && r.top < q.bottom - 2 && q.top < r.bottom - 2)
        o.push(`${a.textContent.slice(0, 8)} tapa ${e.textContent.slice(0, 16)}`);
    }
  if (vertical)
    return JSON.stringify([
      ...o.filter((x) => x.includes(' tapa ')),
      ...[...V.querySelectorAll('button')]
        .filter(
          (e) => e.getClientRects().length && (e.getBoundingClientRect().right > innerWidth + 1 || e.getBoundingClientRect().left < -1),
        )
        .map((e) => 'fuera ' + e.textContent.slice(0, 14)),
    ]);
  /* en vertical se puede bajar, pero nada se sale por los lados */ return JSON.stringify(o);
};
for (const p of P) await p.setViewportSize({ width: 844, height: 390 });
await P[0].waitForTimeout(500);
console.log('sala', await P[0].evaluate(mira));
for (const j of process.argv[2].split(',')) {
  await P[0].evaluate((j) => {
    const s = __noche.M.dbg.send;
    s({ t: 'elige', j });
    s({ t: 'empieza' });
    s({ t: 'ya' });
  }, j);
  for (const [i, p] of P.entries()) {
    await p.waitForFunction(() => __noche.M.dbg.fase === 'juego' && __noche.M.dbg.panel);
    await p.waitForTimeout(900);
    const f = await p.evaluate(mira);
    console.log(f === '[]' ? 'ok  ' : 'FALLO', j, i, f);
    if (f !== '[]') process.exitCode = 1;
    if (process.argv[3]) await p.screenshot({ path: `${process.argv[3]}/${j}-${i}-h.png`, timeout: 90000 });
    await p.setViewportSize({ width: 390, height: 844 });
    await p.waitForTimeout(500);
    const v = await p.evaluate(mira, true);
    console.log(v === '[]' ? 'ok  ' : 'FALLO', j, i, 'vertical', v);
    if (v !== '[]') process.exitCode = 1;
    if (process.argv[3]) await p.screenshot({ path: `${process.argv[3]}/${j}-${i}-v.png`, timeout: 90000 });
    await p.setViewportSize({ width: 844, height: 390 });
  }
  await P[0].evaluate(() => __noche.M.dbg.send({ t: 'lista' }));
  await P[1].waitForFunction(() => __noche.M.dbg.fase === 'sala');
}
await b.close();
