// Capturas a tamaño real de los momentos clave. Uso: node test/capturas.mjs carpeta [base|sustos|vivo|poseidos] (sirviendo web/ en el puerto 8123)
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright'),
  out = process.argv[2],
  what = process.argv[3];
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }),
  p = await b.newPage({ viewport: { width: 1280, height: 720 } });
p.setDefaultTimeout(90000);
p.on('pageerror', (e) => console.log('ERR', e.message));
p.on('console', (m) => m.type() === 'error' && console.log('ERR', m.text().slice(0, 400)));
await p.goto('http://localhost:8123/#prueba');
await p.waitForSelector('#boot-go:not([hidden])');
await p.click('#boot-go');
await p.waitForFunction(() => __noche.ready);
const shot = (n) => p.screenshot({ path: `${out}/${n}.jpg`, type: 'jpeg', quality: 88 });
if (what === 'sustos') {
  await p.addStyleTag({ content: '.screen{display:none!important}' });
  for (const k of ['bruno', 'tima', 'otto', 'tiko'])
    for (const t of process.argv[4] ? process.argv[4].split(',').map(Number) : [0.62, 1.05, 1.5, 1.9, 2.3]) {
      await p.evaluate(
        ([k, t]) => {
          // los pasos intermedios no se dibujan: solo hace falta el último
          const w = __noche.world,
            dibuja = w.r.render;
          w.r.render = () => {};
          __noche.freeze(k, t);
          w.r.render = dibuja;
          w.render(1e-4, null);
        },
        [k, t],
      );
      await shot(`susto_${k}_${t}`);
    }
  await b.close();
  process.exit();
}
if (what === 'base') {
  await p.waitForTimeout(2000);
  await shot('menu');
  await p.click('#m-extras');
  await p.waitForTimeout(1500);
  await shot('extras');
  await p.click('#x-back');
}
await p.click('#m-play');
await p.waitForFunction(() => __noche.phase === 'play');
await p.evaluate(() => {
  __noche.speed = 0;
  __noche.world.setDecay(0.95);
  const w = __noche.world;
  window.paso = (n, f) => {
    __noche.frozen = null;
    for (let i = 0; i < n; i++) {
      f?.();
      w.sync?.(__noche.game);
      w.render(0.1, __noche.game);
    }
    __noche.frozen = true;
  };
  window.vivo = () => {
    __noche.frozen = null;
  };
});
await p.click('#phone-skip').catch(() => {});
const put = (o) =>
    p.evaluate((o) => {
      vivo();
      const g = __noche.game;
      for (const k in o) {
        g.levels[k] = 5;
        Object.assign(g.c[k], o[k]);
      }
    }, o),
  key = (k) => p.keyboard.press(k),
  snap = async (n, f = 14) => {
    await p.waitForTimeout(150);
    await p.evaluate((f) => paso(f), f);
    await shot(n);
    await p.evaluate(() => vivo());
  };
if (what === 'base') {
  await snap('oficina');
  await put({ tima: { at: 'DL' }, otto: { at: 'DR' } });
  await key('q');
  await snap('puerta_izq');
  await key('a');
  await snap('puerta_izq_cerrada');
  await key('a');
  await key('q');
  await key('e');
  await snap('puerta_der');
  await key('e');
  await put({ bruno: { at: 'kitchen' }, tima: { at: 'dining' }, otto: { at: 'hallR' }, tiko: { stage: 2 } });
  await key(' ');
  for (const [i, n] of ['escenario', 'comedor', 'rincon', 'pasillo_izq', 'trastero', 'pasillo_der', 'cocina'].entries()) {
    await key(String(i + 1));
    if (i === 3) await put({ tima: { at: 'hallL' } });
    if (i === 4) await put({ tima: { at: 'cornerL' } });
    await snap('cam_' + n);
  }
}
if (what === 'poseidos') {
  await p.evaluate(() => __noche.world.stains(5));
  await snap('sangre_oficina');
  await key(' ');
  for (const [n, k, r, ot] of [
    ['4', 'tima', 'hallL', 'pasillo'],
    ['6', 'otto', 'hallR', 'techo'],
    ['2', 'bruno', 'dining', 'comedor'],
    ['5', 'tima', 'cornerL', 'trastero'],
  ].filter((x) => !process.argv[4] || x[3] === process.argv[4])) {
    await key(n);
    await put({ bruno: { at: 'stage' }, tima: { at: 'stage' }, otto: { at: 'stage' }, [k]: { at: r } });
    for (const [a, q] of [
      [1.5, 'a'],
      [0.1, 'b'],
    ]) {
      await p.evaluate(
        ([k, a]) => {
          vivo();
          const c = __noche.world.chars[k];
          c.where = [0, 0, 0];
          c.crawlIn = c.stay = true;
          paso(6, () => {
            c.arrive = a;
          });
        },
        [k, a],
      );
      await shot(`poseido_${ot}_${q}`);
    }
    await p.evaluate(() => vivo());
  }
  await p.addStyleTag({ content: '.screen{display:none!important}' });
  for (const k of ['bruno', 'tima', 'otto', 'tiko']) {
    await p.evaluate((k) => {
      __noche.frozen = null;
      const w = __noche.world;
      if (w.jump) w.endJump();
      w.jumpscare(k, 0);
      w.jump.ceil = true;
      w.jump.pre = 1.3;
      w.jump.m = 1;
      for (let i = 0; i < 1.18; i += 0.05) w.render(0.05, null);
      __noche.frozen = true;
    }, k);
    await shot(`poseido_espera_${k}`);
  }
}
if (what === 'vivo') {
  for (const k of ['bruno', 'tima', 'otto']) {
    await p.evaluate((k) => {
      vivo();
      __noche.world.phantom(k);
      paso(3, () => {
        __noche.world.ghost.t = 0.5;
      });
    }, k);
    await shot('aparicion_' + k);
    await p.evaluate(() => {
      paso(8);
      vivo();
    });
  }
  await p.evaluate(() => {
    __noche.world.watch(3);
    paso(7);
  });
  await shot('monitores_ojo');
  await p.evaluate(() => vivo());
  await put({ tima: { at: 'dining' } });
  await key(' ');
  await key('2');
  for (const k of ['tima', 'bruno']) {
    await p.evaluate((k) => {
      __noche.world.lens(k);
      paso(4, () => {
        __noche.world.ghost.t = 0.4;
      });
    }, k);
    await shot('camara_' + k);
    await p.evaluate(() => {
      paso(8);
      vivo();
    });
  }
  await key(' ');
  await p.evaluate(() => {
    __noche.game.power = 0.001;
    __noche.speed = 4;
  });
  await p.waitForFunction(() => __noche.world.eyesOnly);
  await p.evaluate(() => paso(6));
  await shot('apagon_ojos');
}
await b.close();
