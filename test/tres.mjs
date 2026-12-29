// Tres navegadores a la vez en la misma sala, con la pantalla de verdad. Uso: node test/tres.mjs URL [juego,juego|todos] [carpeta de capturas] [segundos antes de la captura]
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { ORDEN, JUEGOS } from '../src/red/juegos.js';
const { chromium } = createRequire(import.meta.url)('playwright'),
  [, , URL_ = 'http://localhost:8080', cual = 'todos', dir = '', espera = '6'] = process.argv,
  lista = cual === 'todos' ? ORDEN : cual.split(','),
  chico = { width: 900, height: 506 },
  ancho = { width: 1280, height: 720 };
const b = await chromium.launch({
    args: [
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
      '--autoplay-policy=no-user-gesture-required',
      '--use-fake-device-for-media-stream',
      '--use-fake-ui-for-media-stream',
      '--ignore-certificate-errors',
    ],
  }),
  P = [],
  N = ['Ana', 'Leo', 'Eva'];
let mal = 0;
const t0 = Date.now();
async function abre(i, url) {
  const c = await b.newContext({ viewport: { width: 480, height: 270 }, ignoreHTTPSErrors: true }),
    p = await c.newPage();
  p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message + (e.stack || '').split('\n')[1]));
  p.on('response', (r) => r.status() >= 400 && p.errs.push(r.status() + ' ' + r.url()));
  p.setDefaultTimeout(60000);
  await p.addInitScript(() => {
    window.__cada = 300;
    if (!localStorage.noche_sistema_v2) localStorage.setItem('noche_sistema_v2', JSON.stringify({ quality: '0', volume: 0 }));
  });
  await p.goto(url);
  await p.waitForSelector('#boot-go:not([hidden])');
  await p.click('#boot-go');
  P[i] = p;
  return p;
}
const ev = (p, f, a) => p.evaluate(f, a),
  fase = (p, f) =>
    p.waitForFunction((f) => __noche.M.dbg.fase === f && (f !== 'final' || document.querySelector('#mp.m-final:not([hidden])')), f, {
      timeout: 200000,
    }),
  todos = (f) => Promise.all(P.map(f));
const a = await abre(0, URL_ + '/#prueba');
await a.click('#m-multi');
await a.fill('#mp-n', N[0]);
await a.click('text=Crear sala');
await fase(a, 'sala');
const link = await a.inputValue('#mp-link'),
  code = await ev(a, () => __noche.M.dbg.S.code);
assert.match(link, new RegExp('#sala=' + code));
await Promise.all(
  [1, 2].map(async (i) => {
    const p = await abre(i, `${URL_}/#sala=${code}&prueba`);
    await p.waitForSelector('#mp-n');
    assert.equal(await p.inputValue('#mp-c'), code);
    await p.fill('#mp-n', N[i]);
    await p.click('.mbox button.main');
    await fase(p, 'sala');
  }),
);
await a.waitForFunction(() => __noche.M.dbg.S.p.length === 3);
await todos((p) => p.waitForFunction(() => __noche.ready));
console.log(`sala ${code} con tres navegadores (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
// cada persona pulsa botones al azar que estén activos en su pantalla
const foto = async (p, n) => {
  if (!dir) return;
  await p.setViewportSize(ancho);
  await p.waitForTimeout(900);
  await p.screenshot({ path: `${dir}/${n}.png` });
  await p.setViewportSize(chico);
};
const juega = () => {
  clearInterval(window.__auto);
  window.__auto = setInterval(() => {
    const vis = (e) => !e.disabled && e.offsetParent !== null && e.getClientRects().length,
      L = [...document.querySelectorAll('#mp.m-panel button, #mpo button, #hud:not([hidden]) .ctrl, #cams:not([hidden]) button')].filter(
        (e) => vis(e) && !e.closest('.avw,.pie') && !/reuni/i.test(e.textContent),
      );
    const e = L[Math.floor(Math.random() * L.length)];
    if (!e) return;
    window.__n = (window.__n || 0) + 1;
    e.click();
    if (e.classList.contains('hold')) {
      e.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 1 }));
      setTimeout(() => e.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1 })), 600);
    }
  }, 300);
};
await todos((p) => p.setViewportSize(chico));
await foto(a, 'sala');
if (lista[0] === 'voz') {
  const est = (p) =>
    ev(p, async () => {
      const o = [];
      for (const c of __noche.M.dbg.vz.L.values()) {
        let rx = 0,
          en = 0;
        (await c.pc.getStats()).forEach((s) => {
          if (s.type === 'inbound-rtp') {
            rx = s.packetsReceived;
            en = s.totalAudioEnergy;
          }
        });
        o.push([c.pc.connectionState, rx, en, c.nivel]);
      }
      return o;
    });
  const oye = (p, n) =>
      p.waitForFunction(
        (n) => {
          const l = [...__noche.M.dbg.vz.L.values()];
          return l.length >= n && l.filter((c) => c.pc.connectionState === 'connected' && c.nivel > 0.004).length === n;
        },
        n,
        { timeout: 45000 },
      ),
    calla = (p, i) =>
      p.waitForFunction(
        (i) => {
          const id = __noche.M.dbg.S.p[i].id;
          return __noche.M.dbg.vz.L.get(id).nivel < 0.004;
        },
        i,
        { timeout: 20000 },
      );
  try {
    lista.shift();
    await P[0].click('#v-mic');
    await oye(P[1], 1);
    await oye(P[2], 1);
    console.log('ok    una persona activa la voz y las otras dos la oyen, sin activar la suya');
    await P[1].click('#v-mic');
    await P[2].keyboard.press('m');
    await todos((p) => oye(p, 2));
    console.log('ok    los tres se oyen a la vez', JSON.stringify((await todos(est)).flat().map((x) => [x[0], x[1], +x[3].toFixed(3)])));
    await foto(P[0], 'voz');
    await P[0].keyboard.press('m');
    await P[0].waitForFunction(() => !__noche.M.dbg.vz.abierto);
    const yo = await ev(P[0], () => __noche.M.dbg.S.yo),
      idx = await ev(P[1], (yo) => __noche.M.dbg.S.p.findIndex((q) => q.id === yo), yo);
    const env = () =>
      ev(P[0], async () => {
        const r = [];
        for (const c of __noche.M.dbg.vz.L.values())
          for (const x of (await c.pc.getStats()).values()) if (x.type === 'media-source') r.push(x.totalAudioEnergy);
        return r;
      });
    await P[0].waitForTimeout(600);
    const e0 = await env(),
      lv = [];
    for (let i = 0; i < 25; i++) {
      await P[0].waitForTimeout(120);
      lv.push(await ev(P[1], (id) => __noche.M.dbg.vz.L.get(id).nivel, yo), await ev(P[2], (id) => __noche.M.dbg.vz.L.get(id).nivel, yo));
    }
    const e1 = await env();
    console.log(
      '      en silencio: energía enviada',
      JSON.stringify([e0, e1]),
      'nivel recibido',
      Math.min(...lv).toFixed(5),
      Math.max(...lv).toFixed(5),
    );
    assert.ok(e0.length === 2);
    assert.deepEqual(e1, e0, 'no sale nada del micrófono');
    await calla(P[1], idx);
    await calla(P[2], idx);
    assert.match(await P[1].textContent('#v-otros'), /en silencio/);
    await P[0].keyboard.press('m');
    await todos((p) => oye(p, 2));
    console.log('ok    la tecla M silencia de verdad y vuelve a abrir');
    await ev(P[0], () => __noche.M.dbg.vz.miedo(6));
    await P[0].waitForFunction(() => [...__noche.M.dbg.vz.L.values()].every((c) => c.wet.gain.value > 0.5 && c.lp.frequency.value < 2000));
    await P[0].waitForFunction(() =>
      [...__noche.M.dbg.vz.L.values()].every((c) => c.wet.gain.value < 0.01 && c.lp.frequency.value > 17000),
    );
    await oye(P[0], 2);
    console.log('ok    con el susto las voces se hunden un momento y vuelven limpias');
    await ev(P[1], () => __noche.M.dbg.corta());
    await P[1].waitForSelector('#mp-net:not([hidden])');
    await P[1].waitForFunction(() => document.getElementById('mp-net').hidden);
    await todos((p) => oye(p, 2));
    console.log('ok    tras un corte de conexión la voz vuelve sola');
    await P[2].click('text=Salir de la sala');
    await P[2].waitForSelector('#menu:not([hidden])');
    assert.equal(await ev(P[2], () => __noche.M.dbg.vz.L.size + Number(__noche.M.dbg.vz.micro)), 0);
    await oye(P[0], 1);
    console.log('ok    al salir se apaga el micrófono y los demás siguen hablando');
    for (const p of P) assert.deepEqual(p.errs, []);
    await P[2].click('#m-multi');
    await P[2].fill('#mp-c', code);
    await P[2].click('.mj .btn');
    await fase(P[2], 'sala');
  } catch (e) {
    mal++;
    console.log(
      JSON.stringify(await todos(est)),
      JSON.stringify(await todos((p) => ev(p, () => __noche.M.dbg.S?.p.map((q) => q.mic)))),
      'FALLO voz',
      e.stack,
      JSON.stringify(P.map((p) => p.errs)),
    );
  }
}
if (lista[0] === 'cortes') {
  try {
    lista.shift();
    await a.click('[data-f="ojo"]');
    await a.waitForFunction(() => __noche.M.dbg.S.juego === 'ojo');
    await a.click('[data-f=go]');
    await todos((p) => fase(p, 'reglas'));
    await todos((p) => p.click('.m-reglas .acts .main'));
    await todos((p) => fase(p, 'juego'));
    const L = P[1],
      yo = await ev(L, () => __noche.M.dbg.S.yo);
    await ev(L, () => __noche.M.dbg.corta());
    await L.waitForSelector('#mp-net:not([hidden])');
    await L.waitForFunction(() => document.getElementById('mp-net').hidden);
    await L.waitForFunction(() => __noche.M.dbg.panel);
    assert.equal(await ev(L, () => __noche.M.dbg.S.yo), yo);
    console.log('ok    se corta la conexión y vuelve sola a su sitio');
    await L.reload();
    await a.waitForFunction((id) => !__noche.M.dbg.S.p.find((q) => q.id === id).on, yo);
    await L.waitForSelector('#boot-go:not([hidden])');
    assert.match(await L.textContent('#boot-go'), /Entrar en la sala/);
    await L.click('#boot-go');
    await L.waitForFunction((id) => __noche.M.dbg.S?.yo === id, yo);
    console.log('ok    recarga la página a mitad de partida y recupera su sitio');
    await L.waitForFunction(() => __noche.ready);
    await ev(a, () => __noche.M.dbg.send({ t: 'lista' }));
    await todos((p) => fase(p, 'sala'));
    await P[2].click('text=Salir de la sala');
    await P[2].waitForSelector('#menu:not([hidden])');
    await a.waitForFunction(() => __noche.M.dbg.S.p.length === 2);
    assert(!(await ev(P[2], () => location.hash)).includes('sala'));
    await P[2].click('#m-play');
    await P[2].waitForFunction(() => __noche.phase === 'play' && !__noche.game.remote);
    console.log('ok    sale de la sala y juega una noche de una persona');
    await ev(a, () => __noche.M.dbg.corta());
    await L.waitForFunction(() => __noche.M.dbg.S.jefe === __noche.M.dbg.S.yo);
    assert(await L.isEnabled('[data-f="orquesta"]'));
    console.log('ok    si se cae quien elige juego, elige la otra persona');
    for (const p of P) assert.deepEqual(p.errs, []);
  } catch (e) {
    mal++;
    console.log('FALLO cortes', e.stack, JSON.stringify(P.map((p) => p.errs)));
    console.log(
      JSON.stringify(
        await todos((p) =>
          ev(p, () => [
            __noche.phase,
            __noche.M.dbg.fase,
            __noche.M.dbg.S?.fase,
            __noche.M.dbg.S?.p,
            sessionStorage.noche_sala,
            location.hash,
            document.querySelector('.mmsg')?.textContent,
          ]),
        ),
      ),
    );
  }
}
for (const j of lista) {
  const t = Date.now();
  try {
    const antes = await ev(a, () => Object.fromEntries(__noche.M.dbg.S.p.map((q) => [q.id, q.pts])));
    await ev(a, (j) => document.querySelector(`[data-f="${j}"]`).click(), j);
    await a.waitForFunction((j) => __noche.M.dbg.S.juego === j && !document.querySelector('[data-f=go]').disabled, j);
    await ev(a, () => document.querySelector('[data-f=go]').click());
    await todos((p) => fase(p, 'reglas'));
    await foto(P[1], j + '-reglas');
    await todos((p) => ev(p, () => document.querySelector('.acts .main').click()));
    await todos((p) => fase(p, 'juego'));
    await todos((p) => p.waitForFunction(() => __noche.M.dbg.panel));
    const roles = await todos((p) => ev(p, () => __noche.M.dbg.V.rol));
    if (dir) {
      await a.waitForTimeout(Number(espera) * 1000);
      for (const i of [0, 1, 2]) await foto(P[i], `${j}-${i}`);
      const e = P.flatMap((p) => p.errs.splice(0));
      assert.deepEqual(e, []);
      console.log(`fotos ${j}: ${roles.join(', ')}`);
      await ev(a, () => __noche.M.dbg.send({ t: 'lista' }));
      await todos((p) => fase(p, 'sala'));
      continue;
    }
    await todos((p) => ev(p, juega));
    await todos((p) => fase(p, 'final'));
    await todos((p) => ev(p, () => clearInterval(window.__auto)));
    const txt = await todos((p) => p.textContent('#mp .mque')),
      S = await todos((p) => ev(p, () => __noche.M.dbg.S));
    assert.equal(new Set(txt).size, 1);
    assert.equal(new Set(S.map((s) => JSON.stringify(s.p))).size, 1);
    for (const q of S[0].p) assert.equal(q.pts, antes[q.id] + S[0].fin.suma[q.id]);
    await foto(P[1], j + '-final');
    for (const p of P) {
      const e = p.errs.splice(0);
      assert.deepEqual(e, []);
    }
    const n = await todos((p) =>
      ev(p, () => {
        const n = window.__n;
        window.__n = 0;
        return n;
      }),
    );
    console.log(
      `ok    ${JUEGOS[j].n}: ${roles.join(', ')}. ${n.join('+')} pulsaciones. «${txt[0]}» (${((Date.now() - t) / 1000).toFixed(0)} s)`,
    );
    await ev(a, () => document.querySelector('.m-final .acts .btn:not(.main)').click());
    await todos((p) => fase(p, 'sala'));
  } catch (e) {
    mal++;
    console.log(
      `FALLO ${j}: ${String(e.stack).split('\n').slice(0, 6).join('\n   ')}\n   errores: ${JSON.stringify(P.map((p) => p.errs.splice(0)))} fases: ${JSON.stringify(await todos((p) => ev(p, () => [__noche.M.dbg.fase, __noche.M.dbg.S?.fase, __noche.phase, __noche.M.dbg.panel])))}`,
    );
    break;
  }
}
await b.close();
console.log(mal ? 'CON FALLOS' : 'todo bien', `${((Date.now() - t0) / 1000).toFixed(0)} s`);
process.exit(mal ? 1 : 0);
