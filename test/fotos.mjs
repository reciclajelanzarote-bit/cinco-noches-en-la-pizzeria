// Fotos fijas de los muñecos y los ataques para revisar el aspecto. Uso: node test/fotos.mjs carpeta puerta,escena,susto (con la carpeta web en el puerto 8123)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const D = process.argv[2],
  G = (process.argv[3] || 'escena,susto').split(','),
  Q = process.argv[4] || '2',
  KS = (process.argv[5] || 'bruno,tima,otto,tiko').split(',');
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }),
  p = await b.newPage({ viewport: { width: 960, height: 540 } });
let mal = 0;
p.on('pageerror', (e) => {
  mal++;
  console.log(e.message);
});
p.on('console', (m) => {
  if (m.type() === 'error') {
    mal++;
    console.log(m.text().slice(0, 1500));
  }
});
await p.addInitScript((q) => localStorage.setItem('noche_sistema_v2', JSON.stringify({ quality: q })), Q);
await p.goto(`http://localhost:${process.env.PUERTO || 8123}/#prueba`);
await p.waitForSelector('#boot-go:not([hidden])', { timeout: 60000 });
await p.evaluate(() => {
  document.getElementById('boot-go').click();
});
await p.waitForFunction(() => __noche.ready, null, { timeout: 90000 });
await p.evaluate(() => {
  for (const s of document.querySelectorAll('.screen,#hud')) s.style.opacity = 0;
  __noche.frozen = true;
});
const foto = (n) => p.screenshot({ path: `${D}/${n}.png`, timeout: 90000 });
const sala = async (v, l, n) => {
  await p.evaluate(
    ([v, l]) => {
      const w = __noche.world;
      for (let i = 0; i < 7; i++) {
        w.tableau(v, l, false, 1, true);
        if (w.key.userData.i) w.flick = 0;
        w.render(0.1, null);
      }
    },
    [v, l],
  );
  await foto(n);
};
if (G.includes('escena')) {
  await sala(
    'hallL',
    [
      ['tima', 0],
      ['bruno', 0],
      ['otto', 0],
    ],
    'pasillo',
  );
  await sala('kitchen', [['bruno', 0]], 'cocina');
  await p.evaluate(() => {
    const w = __noche.world;
    for (let i = 0; i < 7; i++) {
      w.banda([
        ['bruno', 0],
        ['tima', 1],
        ['otto', 0],
        ['tiko', 0],
      ]);
      w.render(0.1, null);
    }
  });
  await foto('banda');
}
if (G.includes('susto'))
  for (const k of KS)
    for (const t of (process.argv[6] || '0.8,1.3').split(',').map(Number)) {
      await p.evaluate(([k, t]) => __noche.freeze(k, t + 0.42), [k, t]);
      await foto(`susto_${k}_${t}`);
    }
await b.close();
process.exit(mal ? 1 : 0);
