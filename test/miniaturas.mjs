// Dibuja con el propio motor la imagen de cada juego para la sala. Uso: node test/miniaturas.mjs URL carpeta
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'),
  [, , url, dir] = process.argv,
  b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }),
  p = await b.newPage({ viewport: { width: 480, height: 270 } });
await p.addInitScript(() => localStorage.setItem('noche_sistema_v2', '{"quality":"2","gore":true}'));
await p.goto(url + '/#prueba');
await p.waitForSelector('#boot-go:not([hidden])');
await p.click('#boot-go');
await p.waitForFunction(() => __noche.ready, null, { timeout: 120000 });
await p.addStyleTag({ content: '.screen{opacity:0!important}' });
const E = {
  caza: ['reef', [['tiko', 0, 0.35]], true],
  traidor: [
    'dining',
    [
      ['tima', 0],
      ['bruno', 2.7],
      ['otto', 0],
    ],
    false,
    true,
  ],
  mantenimiento: ['cornerL', [['otto', 0, 0.2]]],
  relevo: ['hallL', [['tima', 0, 0.2]]],
  quieto: ['hallR', [['bruno', 0, 0.2]]],
  escondite: ['hallL', [['otto', 0]]],
  ojo: [
    'kitchen',
    [
      ['bruno', 0],
      ['tima', 0],
      ['otto', 0],
    ],
    false,
    true,
  ],
  comanda: ['kitchen', [['bruno', 0, 0.45]]],
};
const pinta = (f, a) => p.evaluate(f, a);
await pinta(() => {
  __noche.frozen = true;
});
for (const [j, [v, l, run, still]] of Object.entries(E)) {
  await pinta(
    ([v, l, run, still]) => {
      const w = __noche.world;
      for (let i = 0; i < 12; i++) {
        w.tableau(v, l, run, 1, still);
        w.fx.stat = 0;
        w.render(0.1, null);
      }
    },
    [v, l, run, still],
  );
  await p.screenshot({ path: `${dir}/${j}.png` });
}
await pinta(() => {
  const w = __noche.world;
  for (let i = 0; i < 12; i++) {
    w.banda([
      ['bruno', 0],
      ['tima', 1],
      ['otto', 0],
      ['tiko', 0],
    ]);
    w.render(0.1, null);
  }
});
await p.screenshot({ path: `${dir}/orquesta.png` });
for (const [j, puerta, yaw] of [
  ['control', '', 0],
  ['fusibles', '', 0.5],
  ['carrera', 'L', -0.7],
]) {
  await pinta(
    ([s, yaw]) => {
      const w = __noche.world;
      w.isMenu = false;
      w.zoom = 1;
      w.setView('office');
      w.on = { L: s === 'L', R: false };
      const g = {
        c: { bruno: { at: 'x' }, tima: { at: 'DL', wait: 1 }, otto: { at: 'x' }, tiko: { at: 'x', run: 9 } },
        atDoor: (q) => (s && q === s ? 'tima' : null),
        door: { L: false, R: false },
        levels: {},
        power: 80,
        time: 100,
        length: 270,
        hour: 2,
      };
      for (let i = 0; i < 14; i++) {
        w.look.ty = yaw;
        w.sync(g);
        w.render(0.1, g);
      }
    },
    [puerta, yaw],
  );
  await p.screenshot({ path: `${dir}/${j}.png` });
}
await b.close();
