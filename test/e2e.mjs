// Recorre el juego de verdad en Chromium. Uso: node test/e2e.mjs [grupo,grupo]  (grupos: pie menu guardado noches final pausa apagon movil real fallo)
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import assert from 'node:assert/strict';
import { makeBot } from './bots.mjs';
const { build } = createRequire(import.meta.url)('esbuild');
const { chromium, devices } = createRequire(import.meta.url)('playwright'),
  root = new URL('../web/', import.meta.url).pathname,
  T = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.webp': 'image/webp',
    '.jpg': 'image/jpeg',
    '.png': 'image/png',
    '.mp3': 'audio/mpeg',
    '.woff2': 'font/woff2',
    '.glb': 'model/gltf-binary',
  };
const srv = createServer(async (q, r) => {
  const u = q.url.split('?')[0];
  try {
    const b = await readFile(root + (u === '/' ? 'index.html' : u.slice(1)));
    r.writeHead(200, { 'content-type': T[extname(u)] || 'text/html' });
    r.end(b);
  } catch {
    r.writeHead(404);
    r.end();
  }
});
await new Promise((r) => srv.listen(0, r));
const URL_ = `http://localhost:${srv.address().port}/`;
const b = await chromium.launch({
  args: [
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist',
    '--autoplay-policy=no-user-gesture-required',
    '--use-fake-device-for-media-stream',
    '--use-fake-ui-for-media-stream',
  ],
});
const want = (process.argv[2] || '').split(',').filter(Boolean);
let bad = 0,
  good = 0;
async function page(opt = {}, save, test = true) {
  const { init, route, ...ctx } = opt;
  const c = await b.newContext({ viewport: { width: 480, height: 270 }, ...ctx }),
    p = await c.newPage();
  p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message));
  p.on('response', (r) => r.status() >= 400 && p.errs.push(r.status() + ' ' + r.url()));
  await p.addInitScript(() => {
    window.__sinCinta = true;
    Element.prototype.requestFullscreen = () => Promise.reject(new Error('sin pantalla completa'));
  });
  if (save)
    await p.addInitScript((s) => {
      if (!sessionStorage.x) {
        sessionStorage.x = 1;
        for (const k in s) localStorage.setItem(k, s[k]);
      }
    }, save);
  if (route) await route(p);
  p.setDefaultTimeout(60000);
  await p.goto(URL_ + (test ? '#prueba' : ''));
  return p;
}
const enter = async (p) => {
    await p.waitForSelector('#boot-go:not([hidden])');
    await p.click('#boot-go');
    await p.waitForSelector('#menu:not([hidden])');
  },
  ready = (p) => p.waitForFunction(() => __noche.ready),
  ev = (p, f, a) => p.evaluate(f, a),
  phase = (p, f) => p.waitForFunction((f) => __noche.phase === f, f),
  sv = (p) => ev(p, () => JSON.parse(localStorage.noche_sistema_v2 || 'null'));
async function test(g, n, f) {
  if (want.length && !want.some((w) => w === g || g.startsWith(w))) return;
  const t = Date.now();
  try {
    await f();
    good++;
    console.log(`ok   ${g}: ${n} (${((Date.now() - t) / 1000).toFixed(1)} s)`);
  } catch (e) {
    bad++;
    console.log(`FALLO ${g}: ${n}\n     ${String(e.stack).split('\n').slice(0, 5).join('\n     ')}`);
  }
  for (const c of b.contexts()) await c.close();
}
const clean = (p) => assert.deepEqual(p.errs, []);
// adelanta una noche usando los mandos reales del motor con el jugador simulado
const bot = (p) =>
  ev(
    p,
    async (src) => {
      const bot = (0, eval)('(' + src + ')')('atento', Math.random);
      __noche.speed = 0;
      const g = __noche.game,
        q = [],
        em = g.emit.bind(g);
      g.emit = (t, x) => {
        q.push({ type: t, ...x });
        em(t, x);
      };
      let i = 0;
      while (!g.result && i++ < 40000) {
        g.tick(0.05);
        bot(g, 0.05, q.splice(0));
        if (i % 1200 === 0) await new Promise((r) => setTimeout(r));
      }
      return g.result?.type;
    },
    makeBot.toString(),
  );

await test('menu', 'todas las pantallas del menú se abren y se cierran', async () => {
  const p = await page();
  await enter(p);
  await ready(p);
  await p.click('#m-how');
  assert(await p.isVisible('#d-how'));
  await p.keyboard.press('Escape');
  await p.click('#m-extras');
  for (const [i, n] of ['Bruno', 'Tima', 'Otto', 'Tiko'].entries()) {
    await p.click(`#x-tabs button:nth-child(${i + 1})`);
    assert.equal(await p.textContent('#x-name'), n);
  }
  await p.click('#x-scare');
  await phase(p, 'demo');
  await phase(p, 'extras');
  await p.click('#x-back');
  assert.equal(await p.locator('#m-nights button:disabled').count(), 4);
  await p.click('#m-custom');
  await p.click('#d-custom .chip:nth-of-type(1)');
  await p.keyboard.press('Escape');
  clean(p);
});
await test('extras', 'extras: sustos, trofeos, llamadas y finales, y guarda lo que ya se ha visto', async () => {
  const p = await page(
    {},
    { noche_sistema_v2: JSON.stringify({ v: 2, unlocked: 3, beaten: [1, 2], endings: ['off'], medals: ['primera'] }) },
  );
  await enter(p);
  await ready(p);
  await p.click('#m-extras');
  const va = (n) => ev(p, (n) => document.querySelector(`#ex-secs [data-id=${n}]`).click(), n);
  await va('sustos');
  assert.equal(await p.locator('#x-sus button').count(), 8);
  assert.equal(
    await ev(p, async () =>
      (await Promise.all([...document.querySelectorAll('#x-sus img')].map((i) => i.decode().then(() => i.naturalWidth)))).every(
        (w) => w > 0,
      ),
    ),
    true,
    'las fotos cargan',
  );
  await p.focus('[data-v=tiko1]');
  await p.keyboard.press('Enter');
  await phase(p, 'demo');
  assert.equal(await ev(p, () => __noche.world.jump.slow), true, 'con espera');
  await phase(p, 'extras');
  assert.equal(await p.locator('#x-sus .visto').count(), 1);
  assert.equal(await ev(p, () => document.activeElement.dataset.v), 'tiko1');
  await va('trofeos');
  assert.equal(await p.locator('#x-med li.ok').count(), 1);
  assert.match(await p.textContent('#x-med'), /1 de 8/);
  await va('llamadas');
  assert.equal(await p.locator('#x-lla .no').count(), 3);
  await ev(p, () => document.querySelector('#x-lla button').click());
  await p.waitForFunction(() => document.querySelector('#x-lla .suena'));
  await va('finales');
  assert.equal(await p.locator('#x-fin .no').count(), 1);
  await p.keyboard.press('Escape');
  await phase(p, 'menu');
  assert.deepEqual(await ev(p, () => __noche.save.sustos), ['tiko1']);
  clean(p);
});
await test('historia', 'modo historia: se juega, se guarda por capítulos y al perder se sigue desde el mismo punto', async () => {
  const p = await page();
  await enter(p);
  await ready(p);
  await ev(p, () => __noche.world.setQuality(0));
  await p.click('#m-historia');
  assert.equal(await p.locator('#cu-l button:disabled').count(), 4);
  await p.click('#cu-l button');
  await p.click('#cc-a button');
  await phase(p, 'turno');
  await p.waitForFunction(() => !document.querySelector('.t-dice').hidden);
  // un papel
  await ev(p, () => Object.assign(__noche.pie.T.p, { x: 16.6, z: 13.9 }));
  await p.waitForFunction(() => /Leer/.test(document.querySelector('.t-usa span').textContent));
  await p.keyboard.press('e');
  await p.waitForFunction(() => !document.querySelector('.t-nota').hidden);
  await p.click('.t-nota button');
  assert.deepEqual(await ev(p, () => __noche.save.historia.notas), ['1_0']);
  // un dibujo, con la tecla; el resto, directo
  await ev(p, () => Object.assign(__noche.pie.T.p, { x: 13.6, z: 7.7 }));
  await p.keyboard.down('e');
  await p.waitForFunction(() => !__noche.pie.T.enc.some((e) => e.k === 'd_bruno'), null, { timeout: 30000 });
  await p.keyboard.up('e');
  await ev(p, () => {
    const L = __noche.pie,
      T = L.T;
    while (T.enc.length) T.cumple(T.enc[0]);
    L.eventos(T.drain());
    L.dichos.splice(0, L.dichos.length - 1); // solo la última frase
  });
  await phase(p, 'cuento', 60000);
  assert.deepEqual(await ev(p, () => __noche.save.historia.hechos), [1]);
  await p.click('#cc-a button:last-child');
  assert.equal(await p.locator('#cu-l button:disabled').count(), 3);
  // 1993: lo cogen en el segundo paso y sigue en el segundo paso
  await ev(p, () => __noche.save.historia.hechos.push(2, 3));
  await p.click('#cu-back');
  await p.click('#m-historia');
  await p.click('#cu-l li:nth-child(4) button');
  await p.click('#cc-a button');
  await phase(p, 'turno');
  await ev(p, () => {
    const L = __noche.pie;
    L.T.cumple(L.T.enc[0]);
    L.muerde('quinto', false);
  });
  await phase(p, 'cuento', 60000);
  assert.match(await p.textContent('#cc-t'), /encontrado/i);
  await p.click('#cc-a button');
  await phase(p, 'turno');
  assert.equal(await ev(p, () => __noche.pie.T.i), 1);
  await p.keyboard.press('p');
  await p.click('#p-exit');
  await phase(p, 'menu');
  clean(p);
});
await test('guardado', 'volumen 0 y personajes a 0 se conservan al recargar', async () => {
  const p = await page();
  await enter(p);
  await p.click('#m-options');
  await p.fill('#o-vol', '0');
  await p.keyboard.press('Escape');
  await p.click('#m-custom');
  for (const i of await p.locator('#cu-list input').all()) await i.fill('0');
  await p.keyboard.press('Escape');
  await p.reload();
  await enter(p);
  const s = await sv(p);
  assert.equal(s.volume, 0);
  assert.deepEqual(s.custom, { bruno: 0, tima: 0, otto: 0, tiko: 0, quinto: 0 });
  await p.click('#m-options');
  assert.equal(await p.inputValue('#o-vol'), '0');
  clean(p);
});
await test('guardado', 'recupera la partida antigua, aguanta datos rotos y borra', async () => {
  let p = await page({}, { noche_sistema_3d_v1: JSON.stringify({ bestNight: 4, volume: 0, customAI: 0 }) });
  await enter(p);
  assert.equal(await p.locator('#m-nights button:enabled').count(), 4);
  assert.equal(await ev(p, () => __noche.save.volume), 0);
  await p.click('#m-options');
  await p.click('#o-reset');
  await p.click('#r-yes');
  assert.equal((await sv(p)).unlocked, 1);
  assert.equal(await p.locator('#m-nights button:enabled').count(), 1);
  clean(p);
  await p.context().close(); // cada página abierta sigue dibujando y frena a la siguiente
  p = await page({}, { noche_sistema_v2: '{roto' });
  await enter(p);
  assert.equal(await ev(p, () => __noche.save.unlocked), 1);
  clean(p);
  await p.context().close();
  p = await page({}, { noche_sistema_v2: '{"unlocked":99,"volume":"x","beaten":5,"custom":null}' });
  await enter(p);
  assert.equal(await ev(p, () => __noche.save.unlocked), 6);
  clean(p);
});
await test('noches', 'mandos: puertas, luces, cámaras, señuelo, teclado y Espacio con el botón enfocado', async () => {
  const p = await page();
  await enter(p);
  await ready(p);
  await p.click('#m-play');
  await phase(p, 'play');
  await ev(p, () => {
    __noche.speed = 0;
  });
  const g = (k) => ev(p, (k) => JSON.parse(JSON.stringify(__noche.game[k])), k);
  await p.click('#b-dL');
  await p.click('#b-dR');
  await p.click('#b-lL');
  assert.deepEqual(await g('door'), { L: true, R: true });
  assert.equal((await g('light')).L, true);
  await p.waitForFunction(() => __noche.world.lights.L > 0.5 && __noche.world.doors.L > 0.9);
  assert.equal(await p.getAttribute('#b-dL', 'aria-pressed'), 'true');
  await p.keyboard.press('a');
  await p.keyboard.press('d');
  assert.deepEqual(await g('door'), { L: false, R: false });
  await p.focus('#b-cam');
  await p.keyboard.press(' ');
  assert.equal(await g('camOpen'), true);
  await p.waitForTimeout(300);
  assert.equal(await g('camOpen'), true);
  const seen = new Set();
  for (let i = 1; i <= 7; i++) {
    await p.click(`#map button:nth-of-type(${i})`);
    seen.add(await p.textContent('#c-name'));
    assert.equal(await ev(p, () => __noche.world.view === __noche.game.room), true);
  }
  assert.equal(seen.size, 7);
  await p.keyboard.press('2');
  await p.keyboard.press('s');
  assert((await g('lureCd')) > 0);
  await p.click('#b-close');
  assert.equal(await g('camOpen'), false);
  clean(p);
});
for (let n = 1; n <= 6; n++)
  await test('noche' + n, `noche ${n}: empezar, perder con cada camino, ganar y seguir`, async () => {
    const p = await page(
      {},
      {
        noche_sistema_v2: JSON.stringify({
          unlocked: n,
          beaten: Array.from({ length: n - 1 }, (_, i) => i + 1),
          endings: n === 6 ? ['off'] : [],
        }),
      },
    );
    await enter(p);
    await ready(p);
    await p.click('#m-play');
    await phase(p, 'play');
    assert.equal(await ev(p, () => __noche.game.night), n);
    const kinds = n === 1 ? ['bruno', 'tima'] : n % 2 ? ['otto', 'tiko'] : ['tima', 'bruno', 'tiko'];
    for (const k of kinds.slice(0, 2)) {
      await ev(
        p,
        (k) => {
          __noche.game.result = { type: 'loss' };
          __noche.game.emit('attack', { who: k });
        },
        k,
      );
      await phase(p, 'lost');
      assert((await p.textContent('#lost-why')).length > 10);
      await p.click('#l-again');
      await phase(p, 'play');
    }
    let r;
    for (let i = 0; i < 12; i++) {
      r = await bot(p);
      if (r === 'win') break;
      await phase(p, 'lost');
      await p.click('#l-again');
      await phase(p, 'play');
    }
    assert.equal(r, 'win');
    await phase(p, 'won');
    const s = await sv(p);
    assert(s.beaten.includes(n));
    assert.equal(s.unlocked, Math.min(6, n + 1));
    await p.click('#w-next');
    if (n === 5) await phase(p, 'ending');
    else {
      await phase(p, 'play');
      assert.equal(await ev(p, () => __noche.game.night), Math.min(6, n + 1));
    }
    clean(p);
  });
await test('final', 'cerrar sin elegir final vuelve a preguntarlo, y vale el último elegido', async () => {
  const save = { unlocked: 6, beaten: [1, 2, 3, 4, 5] },
    go = async (o) => {
      const p = await page({}, { noche_sistema_v2: JSON.stringify({ ...save, ...o }) });
      await enter(p);
      await ready(p);
      return p;
    };
  let p = await go({ endings: [] });
  await p.click('#m-play');
  await phase(p, 'ending');
  await p.click('#e-acts button:nth-child(2)');
  assert.deepEqual((await sv(p)).endings, ['stay']);
  clean(p);
  p = await go({ endings: ['off', 'stay'] });
  await p.click('#m-nights button:nth-child(5)');
  await phase(p, 'play');
  await ev(p, () => {
    __noche.game.result = { type: 'win' };
    __noche.game.emit('win');
  });
  await phase(p, 'won');
  await p.click('#w-next');
  await phase(p, 'ending');
  await p.click('#e-acts button:nth-child(1)');
  assert.deepEqual((await sv(p)).endings, ['stay', 'off']);
  clean(p);
});
await test('final', 'los dos finales, los créditos y la sexta noche', async () => {
  const p = await page({}, { noche_sistema_v2: JSON.stringify({ unlocked: 5, beaten: [1, 2, 3, 4] }) });
  await enter(p);
  await ready(p);
  for (const k of [1, 2]) {
    await p.click('#m-nights button:nth-child(5)');
    await phase(p, 'play');
    await ev(p, () => {
      __noche.game.result = { type: 'win' };
      __noche.game.emit('win');
    });
    await phase(p, 'won');
    await p.click('#w-next');
    await phase(p, 'ending');
    await p.click(`#e-acts button:nth-child(${k})`);
    await p.click('#e-acts button');
    await p.click('#e-acts button');
    await phase(p, 'menu');
  }
  const s = await sv(p);
  assert.deepEqual(s.endings.sort(), ['off', 'stay']);
  assert(s.medals.includes('finales'));
  assert.equal(await p.locator('#m-nights button:enabled').count(), 6);
  clean(p);
});
await test('final', 'noche personalizada con todo a 0 y con todo a 20', async () => {
  const p = await page();
  await enter(p);
  await ready(p);
  for (const v of ['0', '20']) {
    await p.click('#m-custom');
    for (const i of await p.locator('#cu-list input').all()) await i.fill(v);
    await p.click('#cu-go');
    await phase(p, 'play');
    assert.deepEqual(await ev(p, () => Object.values(__noche.game.levels)), Array(v === '0' ? 4 : 5).fill(Number(v))); // Remiendo solo entra si tiene nivel
    if (v === '0') {
      await ev(p, () => {
        __noche.speed = 0;
        const g = __noche.game;
        while (!g.result) g.tick(0.1);
      });
      await phase(p, 'won');
      await p.click('#w-menu');
    }
  }
  clean(p);
});
await test('pausa', 'la pausa congela todo, también el apagón, y se puede salir', async () => {
  const p = await page();
  await enter(p);
  await ready(p);
  await p.click('#m-play');
  await phase(p, 'play');
  await ev(p, () => {
    __noche.game.power = 0.01;
  });
  await p.waitForFunction(() => __noche.game.blackout);
  await p.keyboard.press('p');
  assert(await p.isVisible('#d-pause'));
  const snap = () => ev(p, () => JSON.stringify([__noche.game.time, __noche.game.blackout, __noche.phase]));
  const a = await snap();
  await p.waitForTimeout(6000);
  assert.equal(await snap(), a);
  assert.equal(await ev(p, () => __noche.snd.ctx.state), 'suspended');
  await p.click('#p-options');
  await p.keyboard.press('Escape');
  assert(await p.isVisible('#d-pause'));
  await p.keyboard.press('Escape');
  await p.waitForTimeout(700);
  assert.notEqual(await snap(), a);
  await p.keyboard.press('Escape');
  await p.click('#p-exit');
  await phase(p, 'menu');
  await p.click('#m-play');
  await phase(p, 'play');
  clean(p);
});
await test('apagon', 'apagón completo: ojos, oscuridad y ataque de Bruno', async () => {
  const p = await page();
  await enter(p);
  await ready(p);
  await p.click('#m-play');
  await phase(p, 'play');
  await ev(p, () => {
    __noche.game.power = 0.01;
    __noche.speed = 3;
  });
  await p.waitForFunction(() => __noche.world.eyesOnly);
  await phase(p, 'scare');
  await phase(p, 'lost');
  assert((await sv(p)).deaths === 1);
  clean(p);
});
await test('pausa', 'cambiar de pestaña durante la intro deja la partida en pausa, no congelada', async () => {
  const p = await page();
  await enter(p);
  await ready(p);
  await ev(p, () => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => window.oculto });
    window.oculto = true;
  });
  await p.click('#m-play');
  await phase(p, 'play');
  assert(await p.isVisible('#d-pause'));
  await ev(p, () => {
    window.oculto = false;
  });
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => __noche.game.time > 0 && !__noche.paused);
  clean(p);
});
for (const [w, h] of [
  [1280, 720],
  [844, 390],
  [390, 844],
])
  await test('solapes', `${w}x${h}: la llamada de Marga no tapa mandos ni subtítulos`, async () => {
    const p = await page({ viewport: { width: w, height: h } });
    await enter(p);
    await ready(p);
    await p.click('#m-play');
    await phase(p, 'play');
    await p.waitForSelector('#phone:not([hidden])');
    await p.waitForFunction(() => document.getElementById('phone-txt').textContent.length > 40);
    const hit = () =>
      ev(p, () => {
        const R = (i) => document.getElementById(i),
          vis = (e) => (e && e.offsetParent !== null) || e?.id === 'cap',
          a = R('phone').getBoundingClientRect();
        return ['b-cam', 'b-dL', 'b-lL', 'b-dR', 'b-lR', 'b-close', 'b-lure', 'map', 'cap', 'b-pause', 'c-name', 'h-power'].filter((i) => {
          const e = R(i);
          if (!vis(e)) return false;
          const b = e.getBoundingClientRect();
          return b.width && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
        });
      });
    assert.deepEqual(await hit(), []);
    await p.click('#b-cam');
    await p.waitForSelector('#cams:not([hidden])');
    assert.deepEqual(await hit(), []);
    assert.equal(await ev(p, () => !!__noche.snd.buf.voz_1_0), true);
    clean(p);
  });
await test('apagon', 'los sustos al azar salen y no rompen nada', async () => {
  const p = await page({}, { noche_sistema_v2: '{"unlocked":3}' });
  await enter(p);
  await ready(p);
  await p.click('#m-play');
  await phase(p, 'play');
  await ev(p, () => {
    __noche.speed = 0;
  });
  const seen = await ev(p, () => __noche.spookAll());
  assert.equal(seen, 13);
  await p.keyboard.press(' ');
  await ev(p, () => __noche.world.lens('tima'));
  await p.waitForFunction(() => !__noche.world.ghost);
  assert.equal(await ev(p, () => __noche.phase), 'play');
  assert.equal(await ev(p, () => Object.keys(__noche.snd.buf).filter((n) => !n.startsWith('voz')).length), 46);
  clean(p);
});
for (const [n, d] of [
  ['iPhone 13', devices['iPhone 13']],
  ['Pixel 7', devices['Pixel 7']],
])
  await test('movil', `${n}: vertical avisa, horizontal cabe y se juega con el dedo`, async () => {
    const { defaultBrowserType, deviceScaleFactor, ...o } = d;
    const p = await page({ ...o, deviceScaleFactor: 1 });
    await enter(p);
    await ready(p);
    const fits = (ids) =>
      ev(
        p,
        (ids) =>
          ids.filter((i) => {
            const e = document.getElementById(i);
            if (!e || !e.offsetParent) return true;
            const r = e.getBoundingClientRect();
            return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.height < 32;
          }),
        ids,
      );
    assert.deepEqual(await fits(['m-play', 'm-how', 'm-options', 'm-extras', 'm-custom']), []);
    await p.tap('#m-play');
    await phase(p, 'play');
    assert(await p.isVisible('#d-rotate'));
    assert.equal(await ev(p, () => __noche.paused), true);
    const v = p.viewportSize();
    await p.setViewportSize({ width: v.height, height: v.width });
    await p.waitForFunction(() => !__noche.paused);
    assert.equal(await p.isVisible('#d-rotate'), false);
    await ev(p, () => {
      __noche.speed = 0;
    });
    assert.deepEqual(await fits(['b-dL', 'b-lL', 'b-cam', 'b-lR', 'b-dR', 'b-pause']), []);
    await p.tap('#b-dL');
    assert.equal(await ev(p, () => __noche.game.door.L), true);
    await p.tap('#b-cam');
    assert.deepEqual(await fits(['b-close', 'b-lure', 'map']), []);
    await p.tap('#map button:nth-of-type(6)');
    assert.equal(await ev(p, () => __noche.game.cam), 5);
    await p.tap('#b-close');
    await p.tap('#b-pause');
    assert(await p.isVisible('#d-pause'));
    await p.tap('#p-exit');
    await phase(p, 'menu');
    assert.deepEqual(await fits(['m-play', 'm-how', 'm-options']), []);
    clean(p);
  });
await test('fallo', 'si falla la carga lo dice y deja reintentar; sin sonidos también se juega', async () => {
  let p = await page({ route: (p) => p.route('**/stage.glb', (r) => r.abort()) });
  await p.waitForFunction(() => document.getElementById('boot-go').textContent === 'Reintentar');
  p = await page({ route: (p) => p.route('**/*.mp3', (r) => r.abort()) });
  await enter(p);
  await ready(p);
  await p.click('#m-play');
  await phase(p, 'play');
  await p.click('#b-dL');
  await ev(p, () => __noche.game.emit('attack', { who: 'otto' }));
  await phase(p, 'lost');
  clean(p);
});
// ---------- las noches a pie ----------
const pie = async (n, opt = {}, ex = {}) => {
  const { init, ...o } = opt,
    p = await page(
      o,
      {
        noche_sistema_v2: JSON.stringify({ v: 2, unlocked: 6, beaten: [1, 2, 3, 4, 5], endings: ['off'], reduced: true, ...ex }),
      },
      true,
    );
  await ev(p, (oye) => ((window.__pie = true), (window.__semilla = 7), (window.__oye = oye)), !!opt.oye);
  await enter(p);
  await ready(p);
  await p
    .locator('#m-nights button')
    .nth(n - 1)
    .click();
  await p.waitForFunction(() => __noche.pie);
  return p;
};
for (const n of [1, 2, 3, 4, 5, 6])
  await test('pie' + n, `noche ${n} a pie: se camina, se llega a las seis y se gana`, async () => {
    const p = await pie(n);
    const d = await ev(p, async () => {
      const T = __noche.pie.T,
        a = [T.p.x, T.p.z];
      dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyS', key: 's' }));
      await new Promise((r) => setTimeout(r, 1800));
      dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyS', key: 's' }));
      return Math.hypot(T.p.x - a[0], T.p.z - a[1]);
    });
    assert.ok(d > 0.3, 'camina ' + d);
    assert.equal(await ev(p, () => __noche.pie.T.night), n);
    await ev(p, () => {
      const T = __noche.pie.T;
      for (const b of T.bi) b.sale = null;
      T.t = 6 * 45 - 0.5;
      T.hour = 5;
    });
    await p.waitForFunction(() => !__noche.pie);
    await p.waitForSelector('#won:not([hidden]), #ending:not([hidden])');
    // la taquilla: tres cosas, se coge una y ya no deja coger otra
    assert.equal(await p.locator('#w-l button').count(), 3);
    await p.locator('#w-l button').nth(1).click();
    assert.equal(await p.locator('#w-l button:disabled').count(), 3);
    assert.equal(await ev(p, () => __noche.save.mejoras.length), 1);
    clean(p);
  });
await test('modos', 'cada noche deja elegir entre modo libre y modo normal, y lo recuerda', async () => {
  const p = await page({}, { noche_sistema_v2: JSON.stringify({ v: 2, unlocked: 3, beaten: [1, 2], reduced: true }) });
  await ev(p, () => (window.__elige = true));
  await enter(p);
  await ready(p);
  await p.click('#m-play');
  assert.match(await p.textContent('#mo-t'), /3/);
  await p.click('#mo-no');
  await p.locator('#m-nights button').nth(1).click();
  assert.match(await p.textContent('#mo-t'), /2/);
  await p.click('#mo-normal');
  await phase(p, 'play');
  assert.equal(await ev(p, () => __noche.game.night), 2);
  assert.equal((await sv(p)).modo, 'normal');
  await ev(p, () => document.getElementById('p-exit').click());
  await p.locator('#m-nights button').nth(1).click();
  await p.click('#mo-libre');
  await p.waitForFunction(() => __noche.pie?.T.night === 2);
  assert.equal((await sv(p)).modo, 'libre');
  clean(p);
});
await test('pieM', 'a pie: te cogen, se cuenta quién y se puede reintentar; pausa y plano', async () => {
  const p = await pie(3);
  // con el ratón capturado se usa el teclado; los botones son para cuando está suelto
  await p.keyboard.press('m');
  assert.ok(await p.isVisible('.t-mapa'));
  await p.keyboard.press('m');
  assert.ok(!(await p.isVisible('.t-mapa')));
  await ev(p, () => document.querySelector('.t-pausa').click());
  await p.waitForFunction(() => __noche.paused);
  const t = await ev(p, () => __noche.pie.T.t);
  await p.waitForTimeout(700);
  assert.equal(await ev(p, () => __noche.pie.T.t), t);
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => !__noche.paused);
  await ev(p, () => {
    const T = __noche.pie.T,
      b = T.bi[1];
    T.bot = 0;
    Object.assign(b, { sale: 0, e: 'caza', x: T.p.x, z: T.p.z - 1.2, ruta: null, ult: [T.p.x, T.p.z] });
  });
  // sin tarjeta gráfica la muerte entera tarda más de un minuto en pintarse
  await p.waitForSelector('#lost:not([hidden])', { timeout: 240000 });
  assert.match(await p.textContent('#lost-why'), /Tima/);
  await p.click('#l-again');
  await p.waitForFunction(() => __noche.pie?.T.t < 5);
  clean(p);
});
for (const n of [2, 5])
  await test('pieN' + n, `noche ${n} a pie entera, con quien juega solo: la pantalla no falla en ningún momento`, async () => {
    const p = await pie(n);
    const js = (
      await build({ entryPoints: [new URL('turno.bot.mjs', import.meta.url).pathname], bundle: true, format: 'iife', write: false })
    ).outputFiles[0].text;
    await p.addScriptTag({ content: js });
    const r = await ev(p, async () => {
      __noche.frozen = true;
      const L = __noche.pie,
        T = L.T,
        tick = T.tick.bind(T),
        N = {},
        ve = L.eventos.bind(L);
      let sig = {};
      T.tick = (d) => tick(d, sig);
      L.eventos = (E) => {
        for (const e of E) N[e.type] = (N[e.type] || 0) + 1;
        ve(E);
      };
      L.world.pinta3d = () => {};
      window.__bot(T.night, 1, 'normal', null, true, {
        T,
        tic: (I) => {
          sig = I;
          L.frame(0.05);
        },
      });
      return { fin: T.result, N, mal: [T.p.x, T.p.z].some((v) => !Number.isFinite(v)) };
    });
    console.log('     ', r.fin, JSON.stringify(r.N));
    assert.ok(r.fin && !r.mal);
    assert.ok(r.N.sale_bicho && r.N.paso && r.N.hora);
    clean(p);
  });
await test('pieV', 'a pie: el micrófono de verdad hace que te oiga Tima y no el tiburón', async () => {
  const p = await pie(2, { oye: true }, { quality: '0' }); // ligera: el pitido de prueba es corto y hay que leer el micrófono a menudo
  const r = await ev(p, async () => {
    const T = __noche.pie.T;
    const V = [];
    const h = T.habla.bind(T);
    for (const b of T.bi) Object.assign(b, { sale: 0, e: 'ronda', x: T.p.x, z: T.p.z - 3, t: 99, ruta: null }); // a tres pasos: el pitido unas veces llega fuerte y otras flojo
    T.bicho = () => {};
    T.habla = (v) => (V.push(v), h(v));
    for (let i = 0; i < 100 && !V.length; i++) await new Promise((r) => setTimeout(r, 200));
    await new Promise((r) => setTimeout(r, 300));
    return { V, e: Object.fromEntries(T.bi.map((b) => [b.k, b.e])) };
  });
  assert.ok(r.V.length, 'no llega voz');
  assert.equal(r.e.tima, 'oye');
  assert.equal(r.e.tiko, 'ronda');
  clean(p);
});
await test('pieP', 'noche personalizada: se elige modo libre o normal en su pantalla, y a pie respeta los niveles', async () => {
  const p = await page(
    { viewport: { width: 1280, height: 720 } },
    { noche_sistema_v2: JSON.stringify({ v: 2, unlocked: 6, beaten: [1, 2, 3, 4, 5], endings: ['off'], reduced: true, quality: '0' }) },
    true,
  );
  await enter(p);
  await ready(p);
  await p.click('#m-custom');
  const n = [20, 0, 7, 0];
  for (const [i, e] of (await p.locator('#cu-list input').all()).entries()) await e.fill(String(n[i]));
  if (process.env.FOTO) await p.screenshot({ path: process.env.FOTO + '/personal.png' });
  assert.equal(
    await ev(p, () => {
      const d = document.getElementById('d-custom');
      return d.scrollHeight <= d.clientHeight + 1;
    }),
    true,
    'cabe sin desplazarse',
  );
  await p.click('#cu-libre');
  await p.waitForFunction(() => __noche.pie);
  const r = await ev(p, () => ({ n: __noche.pie.T.night, b: Object.fromEntries(__noche.pie.T.bi.map((b) => [b.k, b.sale != null])) }));
  assert.deepEqual(r, { n: 7, b: { bruno: true, tima: false, otto: true, tiko: false } });
  clean(p);
});
for (const [n, d] of [
  ['pieT', 'Pixel 7 landscape'],
  ['pieT', 'iPhone 13 landscape'],
])
  await test(n, `a pie en ${d}: se anda con el dedo y nada se sale ni se pisa`, async () => {
    const { defaultBrowserType, ...o } = devices[d],
      p = await pie(1, { ...o, deviceScaleFactor: 1 });
    void defaultBrowserType;
    await ev(p, () => (document.getElementById('phone').hidden = true));
    const v = p.viewportSize(),
      c = await p.context().newCDPSession(p),
      de = await ev(p, () => [__noche.pie.T.p.x, __noche.pie.T.p.z]);
    const x = v.width * 0.18,
      y = v.height * 0.6;
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + 50 }] });
    await p.waitForTimeout(1800);
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    const a = await ev(p, () => [__noche.pie.T.p.x, __noche.pie.T.p.z]);
    assert.ok(Math.hypot(a[0] - de[0], a[1] - de[1]) > 0.2, 'anda');
    const mal = await ev(p, () => {
      const L = [
          ...document.querySelectorAll(
            '#turno .t-bts button, #turno .t-pausa, #turno .t-plano, #turno .t-hora, #turno .t-m, #turno .t-enc',
          ),
        ].filter((e) => e.offsetParent),
        R = L.map((e) => [e.className || e.dataset.k || e.textContent, e.getBoundingClientRect()]),
        M = [];
      R.forEach(([n, a], i) => {
        if (a.left < -1 || a.top < -1 || a.right > innerWidth + 1 || a.bottom > innerHeight + 1) M.push('fuera ' + n);
        R.slice(i + 1).forEach(([m, b]) => {
          if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) M.push(n + ' pisa ' + m);
        });
      });
      return M;
    });
    if (process.env.FOTO) await p.screenshot({ path: `${process.env.FOTO}/${d.split(' ')[0]}.png` });
    assert.deepEqual(mal, []);
    clean(p);
  });
if (want.includes('real'))
  await test('real', 'una noche 1 entera a velocidad normal, sin trucos', async () => {
    const p = await page({}, null);
    p.setDefaultTimeout(120000); // sin tarjeta gráfica cada imagen tarda
    await enter(p);
    await ready(p);
    await ev(p, () => (window.__elige = true)); // con #prueba, si no, se salta la pregunta
    await p.click('#m-play');
    await p.click('#mo-normal');
    await phase(p, 'play');
    const t = Date.now();
    await ev(
      p,
      (src) => {
        const g = __noche.game,
          q = [],
          em = g.emit.bind(g),
          bot = (0, eval)('(' + src + ')')('atento', Math.random);
        g.emit = (t, x) => {
          q.push({ type: t, ...x });
          em(t, x);
        };
        let l = performance.now();
        const f = () => {
          if (g.result) return;
          const n = performance.now();
          bot(g, (n - l) / 1000, q.splice(0));
          l = n;
          requestAnimationFrame(f);
        };
        f();
      },
      makeBot.toString(),
    );
    await p.waitForFunction(() => ['won', 'lost'].includes(__noche.phase), null, { timeout: 420000 });
    console.log('     ', await ev(p, () => __noche.phase), ((Date.now() - t) / 1000).toFixed(0), 's');
    assert.equal(await ev(p, () => __noche.phase), 'won');
    clean(p);
  });
console.log(`${good} bien, ${bad} mal`);
await b.close();
srv.close();
process.exit(bad ? 1 : 0);
