// Cuatro navegadores a la vez en la misma sala, con la pantalla y las teclas de verdad.
// Uso: node test/cuatro.mjs URL [voz,cortes,mando,juego…|todos] [carpeta de capturas]
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { ORDEN, JUEGOS } from '../src/red/juegos.js';
const { chromium } = createRequire(import.meta.url)('playwright'),
  [, , URL_ = 'http://localhost:8080', cual = 'todos', dir = ''] = process.argv,
  lista = cual === 'todos' ? ORDEN : cual.split(','),
  chico = { width: 640, height: 360 },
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
  N = ['Ana', 'Leo', 'Eva', 'Noa'];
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
    window.__cada = 260;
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
  [1, 2, 3].map(async (i) => {
    const p = await abre(i, `${URL_}/#sala=${code}&prueba`);
    await p.waitForSelector('#mp-n');
    assert.equal(await p.inputValue('#mp-c'), code);
    await p.fill('#mp-n', N[i]);
    await p.click('.mbox button.main');
    await fase(p, 'sala');
  }),
);
await a.waitForFunction(() => __noche.M.dbg.S.p.length === 4);
await todos((p) => p.waitForFunction(() => __noche.ready));
console.log(`sala ${code} con cuatro navegadores (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
const foto = async (p, n) => {
  if (!dir) return;
  await p.setViewportSize(ancho);
  await p.waitForTimeout(900);
  await p.screenshot({ path: `${dir}/${n}.png` });
  await p.setViewportSize(chico);
};
// Cada persona corre, salta, pega y lanza con teclas de verdad, mirando hacia lo que tenga más cerca
const loco = (p, i) => {
  let sigue = true;
  const T = ['KeyF', 'Space', 'KeyE', 'KeyG', 'KeyQ', 'KeyC'];
  const fin = (async () => {
    await p.keyboard.down('KeyW');
    await p.keyboard.down('ShiftLeft');
    for (let n = i; sigue; n++) {
      await ev(p, () => {
        const c = __noche.M.dbg.mundo;
        if (!c?.V) return;
        const L = [...Object.entries(c.V.p).filter(([k]) => k !== c.yo), ...(c.V.bi || []).map((b) => [0, [b[1], 0, b[2]]])],
          d = L.map(([, q]) => [q[0] - c.me.x, q[2] - c.me.z]).sort((a, b) => Math.hypot(...a) - Math.hypot(...b))[0];
        c.cy = Math.random() < 0.3 || !d ? Math.random() * 6.3 : Math.atan2(d[0], d[1]);
      });
      await p.keyboard.press(T[n % T.length], { delay: 60 });
      await p.waitForTimeout(250);
    }
    await p.keyboard.up('KeyW');
    await p.keyboard.up('ShiftLeft');
  })();
  return () => ((sigue = false), fin);
};
const empieza = async (j) => {
  await ev(a, (j) => document.querySelector(`[data-f="${j}"]`).click(), j);
  await a.waitForFunction((j) => __noche.M.dbg.S.juego === j && !document.querySelector('[data-f=go]').disabled, j);
  await ev(a, () => document.querySelector('[data-f=go]').click());
  await todos((p) => fase(p, 'reglas'));
  await todos((p) => ev(p, () => document.querySelector('.acts .main').click()));
  await todos((p) => fase(p, 'juego'));
  await todos((p) => p.waitForFunction(() => __noche.M.dbg.mundo?.V));
};
const lugar = (p, id) =>
  ev(
    p,
    (id) => {
      const c = __noche.M.dbg.mundo;
      return id === c.yo ? [c.me.x, c.me.z] : [c.ps[id].x, c.ps[id].z];
    },
    id,
  );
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
    await oye(P[3], 1);
    console.log('ok    una persona activa la voz y las otras tres la oyen, sin activar la suya');
    await P[1].click('#v-mic');
    await P[2].keyboard.press('m');
    await P[3].click('#v-mic');
    await todos((p) => oye(p, 3));
    console.log('ok    los cuatro se oyen a la vez', JSON.stringify((await todos(est)).flat().map((x) => [x[0], x[1], +x[3].toFixed(3)])));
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
    assert.ok(e0.length === 3);
    assert.deepEqual(e1, e0, 'no sale nada del micrófono');
    await calla(P[1], idx);
    await calla(P[2], idx);
    await calla(P[3], idx);
    assert.match(await P[1].textContent('#v-otros'), /en silencio/);
    await P[0].keyboard.press('m');
    await todos((p) => oye(p, 3));
    console.log('ok    la tecla M silencia de verdad y vuelve a abrir');
    await ev(P[0], () => __noche.M.dbg.vz.miedo(6));
    await P[0].waitForFunction(() => [...__noche.M.dbg.vz.L.values()].every((c) => c.wet.gain.value > 0.5 && c.lp.frequency.value < 2000));
    await P[0].waitForFunction(() =>
      [...__noche.M.dbg.vz.L.values()].every((c) => c.wet.gain.value < 0.01 && c.lp.frequency.value > 17000),
    );
    await oye(P[0], 3);
    console.log('ok    con el susto las voces se hunden un momento y vuelven limpias');
    await ev(P[1], () => __noche.M.dbg.corta());
    await P[1].waitForSelector('#mp-net:not([hidden])');
    await P[1].waitForFunction(() => document.getElementById('mp-net').hidden);
    await todos((p) => oye(p, 3));
    console.log('ok    tras un corte de conexión la voz vuelve sola');
    await P[2].click('text=Salir de la sala');
    await P[2].waitForSelector('#menu:not([hidden])');
    assert.equal(await ev(P[2], () => __noche.M.dbg.vz.L.size + Number(__noche.M.dbg.vz.micro)), 0);
    await oye(P[0], 2);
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
    await empieza('corona3');
    const L = P[1],
      yo = await ev(L, () => __noche.M.dbg.S.yo);
    await ev(L, () => __noche.M.dbg.corta());
    await L.waitForSelector('#mp-net:not([hidden])');
    await L.waitForFunction(() => document.getElementById('mp-net').hidden);
    await L.waitForFunction(() => __noche.M.dbg.mundo?.V);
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
    await a.waitForFunction(() => __noche.M.dbg.S.p.length === 3);
    assert(!(await ev(P[2], () => location.hash)).includes('sala'));
    await P[2].click('#m-play');
    await P[2].waitForFunction(() => __noche.phase === 'play' && !__noche.game.remote);
    console.log('ok    sale de la sala y juega una noche de una persona');
    // cierra la página del todo: con un corte breve vuelve a tiempo y sigue eligiendo ella
    await a.context().close();
    // el relevo tiene que haber llegado a las dos pantallas que quedan
    for (const p of [L, P[3]])
      await p.waitForFunction(() => {
        const S = __noche.M.dbg.S;
        return S.p.filter((q) => q.on).length === 2 && S.p.some((q) => q.on && q.id === S.jefe);
      });
    // elige quien entró antes de los que quedan, sea quien sea
    const ma = [];
    for (const p of [L, P[3]]) if (await ev(p, () => __noche.M.dbg.S.jefe === __noche.M.dbg.S.yo)) ma.push(p);
    assert.equal(ma.length, 1);
    assert(await ma[0].isEnabled('[data-f="corona3"]'));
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
if (lista[0] === 'mando') {
  try {
    lista.shift();
    const ids = await todos((p) => ev(p, () => __noche.M.dbg.S.yo)),
      sk = () => todos((p) => ev(p, () => __noche.M.dbg.S.p.map((q) => q.sk).join()));
    await P[1].click('.mskin button >> nth=-1');
    await P[1].waitForTimeout(600);
    const s0 = await sk();
    assert.equal(new Set(s0).size, 1);
    assert.equal(new Set(s0[0].split(',')).size, 4);
    console.log('ok    cada persona tiene otro aspecto y las cuatro pantallas ven los mismos:', s0[0]);
    await empieza('noche');
    const de = await lugar(a, ids[0]);
    await a.keyboard.down('KeyW');
    await a.waitForFunction(
      ([x, z]) => {
        const c = __noche.M.dbg.mundo;
        c.cy += Math.abs(c.me.vx) + Math.abs(c.me.vz) < 0.5 ? 0.4 : 0;
        return Math.hypot(c.me.x - x, c.me.z - z) > 2.5;
      },
      de,
      { timeout: 30000, polling: 700 },
    );
    await a.keyboard.up('KeyW');
    await a.waitForTimeout(1500);
    const yo = await lugar(a, ids[0]);
    assert(Math.hypot(yo[0] - de[0], yo[1] - de[1]) > 2, 'la tecla W mueve');
    for (const p of P.slice(1)) {
      const o = await lugar(p, ids[0]);
      assert(Math.hypot(o[0] - yo[0], o[1] - yo[1]) < 0.6, `se ve en otro sitio: ${o} y ${yo}`);
    }
    console.log('ok    una persona camina con el teclado y las otras tres la ven en el mismo punto');
    const caja = P[2].viewportSize();
    await P[2].mouse.move(caja.width / 2, caja.height / 2);
    await P[2].keyboard.down('KeyB');
    await P[2].waitForSelector('.w-rueda:not([hidden])', { timeout: 30000 });
    await P[2].mouse.move(caja.width / 2 + 120, caja.height / 2 - 60, { steps: 6 });
    await P[2].waitForTimeout(600);
    await foto(P[2], 'rueda');
    await P[2].keyboard.up('KeyB');
    await a.waitForFunction((id) => __noche.M.dbg.mundo.V.p[id][6] > 0, ids[2], { timeout: 8000 });
    console.log('ok    se elige un baile en la rueda manteniendo la B y las demás pantallas lo ven');
    await a.keyboard.press('KeyG', { delay: 80 });
    await P[3].waitForFunction(() => __noche.M.dbg.mundo.V.gr?.length || Object.keys(__noche.M.dbg.mundo.gr).length, null, {
      timeout: 8000,
    });
    console.log('ok    una granada lanzada en un ordenador se ve volar en otro');
    for (const p of P) assert.deepEqual(p.errs, []);
    await ev(a, () => __noche.M.dbg.send({ t: 'lista' }));
    await todos((p) => fase(p, 'sala'));
  } catch (e) {
    mal++;
    console.log('FALLO mando', e.stack, JSON.stringify(P.map((p) => p.errs)));
    await ev(a, () => __noche.M.dbg.send({ t: 'lista' }));
    await todos((p) => fase(p, 'sala'));
  }
}
for (const j of lista) {
  const t = Date.now();
  try {
    await empieza(j);
    const S0 = await todos((p) => ev(p, () => [__noche.M.dbg.V.seed, __noche.M.dbg.V.m]));
    assert.equal(new Set(S0.map((x) => x[0])).size, 1);
    const para = P.map(loco);
    await a.waitForFunction(() => __noche.M.dbg.V.f === 'ronda', null, { timeout: 60000 });
    await a.waitForTimeout(j === 'noche' ? 20000 : 9000);
    await Promise.all(para.map((f) => f()));
    await a.waitForTimeout(700);
    if (dir) for (const i of [0, 1, 2, 3]) await foto(P[i], `${j}-${i}`);
    // con el suelo del recinto, la cámara no se separa de quien juega
    for (const p of P) {
      // tras recolocar a alguien, la cámara salta al sitio en el fotograma siguiente: se espera a que lo pinte
      await ev(p, () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      const l = await ev(p, () => {
        const c = __noche.M.dbg.mundo;
        return c.V.f !== 'ronda' || ['suelo', 'molinillo'].includes(c.V.m) || c.V.yo.fuera
          ? 0
          : Math.hypot(c.cam.position.x - c.me.x, c.cam.position.z - c.me.z);
      });
      assert(l < 9, `la cámara está a ${l.toFixed(1)} m de quien juega`);
    }
    const V = await todos((p) => ev(p, () => [__noche.M.dbg.V.m, __noche.M.dbg.V.f, Math.round(__noche.M.dbg.V.yo.k * 100)]));
    assert.equal(new Set(V.map((x) => x[0])).size, 1);
    for (const p of P) assert.deepEqual(p.errs.splice(0), []);
    console.log(`ok    ${JUEGOS[j].n}: ${V[0][0]}, ${V[0][1]} (${((Date.now() - t) / 1000).toFixed(0)} s)`);
    await ev(a, () => __noche.M.dbg.send({ t: 'lista' }));
    await todos((p) => fase(p, 'sala'));
  } catch (e) {
    mal++;
    console.log(
      `FALLO ${j}: ${String(e.stack).split('\n').slice(0, 6).join('\n   ')}\n   errores: ${JSON.stringify(P.map((p) => p.errs.splice(0)))} fases: ${JSON.stringify(await todos((p) => ev(p, () => [__noche.M.dbg.fase, __noche.M.dbg.S?.fase, __noche.phase])))}`,
    );
    break;
  }
}
await b.close();
console.log(mal ? 'CON FALLOS' : 'todo bien', `${((Date.now() - t0) / 1000).toFixed(0)} s`);
process.exit(mal ? 1 : 0);
