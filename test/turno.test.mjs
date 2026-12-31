import test from 'node:test';
import assert from 'node:assert/strict';
import { Turno } from '../src/turno/reglas.js';
import {
  camino,
  choca,
  sala,
  pisable,
  vista,
  RONDA,
  ESCONDITES,
  ENCARGOS,
  BOTELLAS,
  GENERADOR,
  LAVABO,
  MESA,
  INICIO,
} from '../src/turno/plano.js';
import { medidor } from '../src/turno/oreja.js';
import { CALLS_PIE, PIE, WHY_PIE } from '../src/story.js';
import { existsSync } from 'node:fs';

const nadie = { bruno: 0, tima: 0, otto: 0, tiko: 0 };
const nuevo = (o = {}) => new Turno({ night: 1, seed: 7, levels: nadie, ...o });
const bicho = (T, k) => T.bi.find((b) => b.k === k);
const saca = (T, k, x, z, r = 0, e = 'ronda') => {
  const b = bicho(T, k);
  Object.assign(b, { sale: 0, e, x, z, r, t: 0, ruta: null, fin: [x, z], ve: 0 });
  return b;
};
const corre = (T, s, I = {}) => {
  for (let t = 0; t < s && !T.result; t += 0.05) T.tick(0.05, I);
};
const cerca = (T, x, z) => Object.assign(T.p, { x, z });

test('se llega andando a todo: encargos, escondites, botellas, lavabo, generador y cámaras', () => {
  const S = [INICIO.x, INICIO.z];
  const P = [
    ...RONDA,
    ...ESCONDITES.map((e) => [e.sx, e.sz]),
    ...[...ENCARGOS, ...BOTELLAS, GENERADOR, LAVABO, MESA].map((o) => [o.x, o.z]),
  ];
  for (const [x, z] of P) {
    const c = camino(...S, x, z);
    assert.ok(c, `sin camino a ${x},${z}`);
    const f = c.at(-1) || S;
    assert.ok(Math.hypot(f[0] - x, f[1] - z) < 1.45, `se queda lejos de ${x},${z}`);
    let p = S;
    for (const q of c) {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      for (let k = 0; k < l; k += 0.1) assert.ok(pisable(p[0] + ((q[0] - p[0]) * k) / l, p[1] + ((q[1] - p[1]) * k) / l, 0.3));
      p = q;
    }
  }
});
test('no se atraviesan paredes: horas de caminar al azar y siempre se pisa suelo', () => {
  const T = nuevo();
  let r = 0;
  for (let i = 0; i < 5000; i++) {
    if (i % 20 === 0) r = T.R() * 6.28;
    T.tick(0.05, { mx: Math.sin(r), mz: Math.cos(r), r, corre: i % 3 === 0 });
    assert.ok(pisable(T.p.x, T.p.z, 0.2), `fuera en ${T.p.x},${T.p.z}`);
  }
});
test('sin muñecos la noche se gana a las seis y dejar encargos cuesta luz', () => {
  const T = nuevo();
  corre(T, 280);
  assert.equal(T.result, 'win');
  assert.equal(T.hour, 6);
  assert.ok(T.stats.fallos >= 5);
  assert.ok(T.power < 50);
});
test('un encargo se hace manteniendo la tecla y desde cerca', () => {
  const T = nuevo(),
    e = Object.assign(T.enc[0], { punto: false });
  cerca(T, e.x, e.z);
  assert.equal(T.cerca()?.k, 'encargo');
  corre(T, 1.5, { usa: true });
  corre(T, 0.2);
  assert.equal(T.stats.encargos, 0);
  corre(T, 3.2, { usa: true });
  assert.equal(T.stats.encargos, 1);
});
test('hablar por el micrófono atrae a los que oyen y nunca al tiburón', () => {
  for (const [k, oye] of [
    ['bruno', true],
    ['tima', true],
    ['otto', true],
    ['tiko', false],
  ]) {
    const T = nuevo();
    cerca(T, 0, 13);
    saca(T, k, 0, 6);
    T.habla(1);
    assert.equal(bicho(T, k).e === 'oye', oye, k);
    // un golpe fuerte tampoco lo oye
    const U = nuevo();
    saca(U, k, 0, 6);
    U.ruido(0, 7, 30);
    assert.equal(bicho(U, k).e === 'oye', oye, k);
  }
});
test('cuanto más fuerte se habla, desde más lejos te oyen', () => {
  const llega = (v) => {
    let m = 0;
    for (const [x, z] of RONDA) {
      const T = nuevo();
      cerca(T, 0, 13);
      saca(T, 'tima', x, z);
      T.habla(v);
      if (bicho(T, 'tima').e === 'oye') m = Math.max(m, Math.hypot(x, z - 13));
    }
    return m;
  };
  assert.ok(llega(1) > llega(0) + 4);
});
test('el tiburón sigue el rastro de olor, y lavarse o romper una botella lo despista', () => {
  const T = nuevo();
  cerca(T, 0, 13);
  const sal = camino(0, 13, 1, -2);
  let i = 0;
  // la persona sale de la oficina y deja rastro
  for (let t = 0; t < 25 && i < sal.length; t += 0.05) {
    const [x, z] = sal[i],
      l = Math.hypot(x - T.p.x, z - T.p.z);
    if (l < 0.3) i++;
    else T.tick(0.05, { mx: (x - T.p.x) / l, mz: (z - T.p.z) / l, r: 0 });
  }
  assert.ok(T.olor.length > 5);
  const ini = T.olor[1];
  const b = saca(T, 'tiko', ini.x, ini.z);
  const d0 = Math.hypot(T.p.x - b.x, T.p.z - b.z);
  corre(T, 9);
  assert.ok(Math.hypot(T.p.x - b.x, T.p.z - b.z) < d0 * 0.75, 'se acerca siguiendo el suelo');
  // recién lavada, la persona no deja rastro ni la huele de cerca
  const U = nuevo();
  cerca(U, LAVABO.x, LAVABO.z);
  bicho(U, 'tiko').sale = 999;
  corre(U, 3, { usa: true });
  assert.ok(U.limpio > U.t + 30);
  assert.equal(U.olor.length, 0);
  corre(U, 2, { mx: 1, mz: 0, r: 1.57 });
  assert.equal(U.olor.length, 0);
  // la salsa de una botella rota le puede más
  const V = nuevo();
  cerca(V, 0, 13);
  const s = saca(V, 'tiko', 1, -2);
  V.salsa = { x: 5, z: -4, t: V.t + 14 };
  corre(V, 5);
  assert.ok(Math.hypot(s.x - 5, s.z + 4) < 2.2);
});
test('Bruno se queda quieto mientras se le mira y avanza al darle la espalda', () => {
  const T = nuevo();
  cerca(T, 0, 13);
  T.p.r = Math.PI;
  cerca(T, 1, 1.4);
  const b = saca(T, 'bruno', 1, -3, 0, 'caza');
  b.ult = [1, 1.4];
  corre(T, 2, { r: Math.PI });
  assert.ok(Math.hypot(b.x - 1, b.z + 3) < 0.05);
  corre(T, 1.6, { r: 0 });
  assert.ok(Math.hypot(b.x - 1, b.z + 3) > 0.5);
});
test('si te cogen con una botella te zafas una vez; sin botella se acaba', () => {
  for (const bot of [1, 0]) {
    const T = nuevo();
    cerca(T, 1, 1.4);
    T.bot = bot;
    const b = saca(T, 'tima', 1, 0, 0, 'caza');
    b.ult = [1, 1.4];
    for (let t = 0; t < 4 && !T.result && T.bot === bot; t += 0.05) T.tick(0.05, { r: 0 });
    if (bot) {
      assert.equal(T.result, null);
      assert.equal(T.bot, 0);
      assert.equal(b.e, 'aturdido');
    } else {
      assert.equal(T.result, 'lose');
      assert.equal(T.quien, 'tima');
    }
  }
});
test('en todos los escondites la tecla te mete dentro, aunque haya otra cosa al lado', () => {
  for (const e of ESCONDITES) {
    const T = nuevo();
    T.enc = ENCARGOS.map((o) => ({ ...o, p: 0, h: 0 }));
    cerca(T, e.sx, e.sz);
    saca(T, 'tima', e.sx + 6, e.sz, 0, 'caza');
    T.pulsa();
    assert.equal(T.p.esc, e);
  }
});
test('escondida sin que la vean, la persona se salva si contiene la respiración', () => {
  const T = nuevo(),
    e = ESCONDITES[0];
  cerca(T, e.sx, e.sz);
  T.pulsa();
  assert.equal(T.p.esc, e);
  saca(T, 'tima', e.sx, e.sz, 0, 'busca').t = 3;
  corre(T, 4, { corre: true });
  assert.equal(T.result, null);
});
test('sin luz las puertas se abren y el generador la devuelve', () => {
  const T = nuevo();
  T.puerta('L');
  assert.ok(T.door.L);
  T.power = 0.001;
  corre(T, 0.2);
  assert.ok(T.apagon && !T.door.L);
  cerca(T, GENERADOR.x, GENERADOR.z);
  corre(T, 5, { usa: true });
  assert.ok(!T.apagon && T.power > 30);
});
test('el medidor de voz ignora el ruido de fondo y los clics, y nota a alguien hablando', () => {
  const m = medidor();
  let v = 0;
  for (let i = 0; i < 200; i++) v = Math.max(v, m(0.008, 0.05));
  assert.equal(v, 0);
  assert.equal(m(0.3, 0.05), 0, 'un clic suelto');
  for (let i = 0; i < 40; i++) m(0.006, 0.05);
  for (let i = 0; i < 10; i++) v = m(0.09, 0.05);
  assert.ok(v > 0.3);
});
test('un encargo de puntería pide tres aciertos y fallar se oye lejos', () => {
  const T = nuevo(),
    e = Object.assign(T.enc[0], { punto: true });
  cerca(T, e.x, e.z);
  const pulsa = (bien) => {
    for (let i = 0; i < 400; i++) {
      T.tick(0.02);
      if (T.t > (e.no || 0) && Math.abs(T.aguja() - e.z0) < 0.1 === bien) return T.pulsa();
    }
  };
  pulsa(false);
  assert.ok(T.drain().some((q) => q.type === 'falla'));
  for (let i = 0; i < 3; i++) pulsa(true);
  assert.equal(T.stats.encargos, 1);
});
test('quedarse en un escondite no sirve para ganar ninguna noche', () => {
  for (let n = 1; n <= 6; n++) {
    let w = 0;
    for (let s = 1; s <= 10; s++) {
      const T = new Turno({ night: n, seed: s });
      const e = ESCONDITES[s % ESCONDITES.length];
      cerca(T, e.sx, e.sz);
      T.p.esc = e;
      Object.assign(T.p, { x: e.x, z: e.z, desde: 0 });
      for (let i = 0; i < 5600 && !T.result; i++) {
        // vuelve a meterse si lo sacan, y contiene la respiración cuando registran
        if (!T.p.esc && T.cerca()?.k === 'esc') T.pulsa();
        T.tick(0.05, { corre: T.bi.some((b) => b.hu > 0) });
      }
      w += T.result === 'win';
    }
    assert.ok(w <= 1, `noche ${n}: gana ${w} de 10 sin salir`);
  }
});
test('Bruno no se mueve mientras está en pantalla, aunque sea en una esquina y sin linterna', () => {
  const T = nuevo();
  cerca(T, 1, 1.4);
  T.luz = false;
  const b = saca(T, 'bruno', 1, -4, 0, 'caza');
  b.ult = [1, 1.4];
  corre(T, 2, { r: Math.PI - 0.8 });
  assert.ok(Math.hypot(b.x - 1, b.z + 4) < 0.05);
});
test('cada llamada de Marga tiene su voz grabada', () => {
  for (const [k, L] of Object.entries(CALLS_PIE))
    L.forEach((_, i) => assert.ok(existsSync(new URL(`../web/assets/sfx/voz_${k}_${i}.mp3`, import.meta.url)), k + i));
  assert.deepEqual(Object.keys(PIE).sort(), Object.keys(WHY_PIE).sort());
});

test('Otto es ciego: quieto y a unos pasos no te encuentra; moviéndote o de cerca, sí', () => {
  const caza = (dist, I, luz) => {
    // I nulo: nadie toca nada
    const T = nuevo();
    cerca(T, 4, 0);
    const b = saca(T, 'otto', 4 - dist, 0, Math.PI / 2);
    let hubo = false;
    for (let t = 0; t < 6 && !T.result; t += 0.05) {
      if (!hubo) Object.assign(b, { x: 4 - dist, z: 0, r: Math.PI / 2 });
      T.luz = luz;
      // vaivén, para moverse sin cambiar de sitio
      T.tick(0.05, I ? { mz: Math.sin(t * 6) > 0 ? 1 : -1, mx: 0, r: -Math.PI / 2 } : { r: -Math.PI / 2 });
      hubo ||= b.e === 'caza';
    }
    return hubo;
  };
  assert.equal(caza(5, null, true), false, 'quieto y con la linterna encendida');
  assert.equal(caza(5, {}, false), true, 'andando');
  assert.equal(caza(2, null, false), true, 'pegado, por el olor');
});
test('la linterna en los ojos espanta a Tima y a Otto le da igual', () => {
  for (const [k, va] of [
    ['tima', true],
    ['otto', false],
  ]) {
    const T = nuevo();
    cerca(T, 4, 0);
    const b = saca(T, k, 0, 0, Math.PI / 2);
    let huye = false;
    for (let t = 0; t < 3 && !T.result; t += 0.05) {
      if (!huye) Object.assign(b, { x: 0, z: 0, r: Math.PI / 2 });
      T.luz = true;
      T.tick(0.05, { r: -Math.PI / 2 });
      huye ||= T.drain().some((e) => e.type === 'huye');
    }
    assert.equal(huye, va, k);
  }
});

test('los encargos de llevar tienen dos mitades y solo cuentan al entregar', () => {
  const T = nuevo(),
    f = ENCARGOS.find((e) => e.k === 'caja'),
    e = Object.assign(T.enc[0], { p: 0 }, f, { juego: null });
  cerca(T, e.x, e.z);
  corre(T, 3.2, { usa: true });
  assert.equal(T.stats.encargos, 0);
  assert.equal(T.lleva, e);
  assert.equal(e.s, 'oficina');
  cerca(T, e.x, e.z);
  corre(T, 0.1);
  corre(T, 3.2, { usa: true });
  assert.equal(T.stats.encargos, 1);
  assert.equal(T.lleva, null);
});
test('cada noche tiene su suceso y todos llegan a ocurrir', () => {
  const V = { 1: 'nana_calla', 2: 'fuga', 3: 'corte', 4: 'voz_calla', 5: 'traje', 6: 'roja_fin' };
  for (const n in V) {
    const T = nuevo({ night: +n }),
      L = new Set();
    for (let t = 0; t < 265 && !T.result; t += 0.05) {
      T.tick(0.05, {});
      for (const e of T.drain()) L.add(e.type);
    }
    assert.ok(L.has(V[n]), n + ' ' + V[n]);
  }
});
test('en alerta roja nadie se mueve, y si te mueves vienen a por ti', () => {
  for (const anda of [false, true]) {
    const T = nuevo({ night: 6 });
    cerca(T, 0, 0);
    T.su.sig = 1; // lejos del cambio de hora, que también los llama
    while (!T.su.roja) T.tick(0.05, {});
    const b = saca(T, 'bruno', 8, -4);
    let t = 0;
    for (; T.su.roja; t += 0.05) T.tick(0.05, anda ? { mz: Math.sin(t * 6) > 0 ? 1 : -1, r: 0 } : {});
    assert.ok(Math.hypot(b.x - 8, b.z + 4) < 0.2, 'quieto');
    assert.equal(b.e === 'oye', anda);
  }
});
test('acudir a la voz falsa es caer en la trampa', () => {
  const T = nuevo({ night: 4 });
  while (!T.su.trampa) T.tick(0.05, {});
  saca(T, 'bruno', 8, -4);
  const q = T.su.trampa;
  cerca(T, q.x, q.z);
  T.tick(0.05, {});
  assert.equal(T.su.trampa, null);
  assert.ok(T.drain().some((e) => e.type === 'voz_trampa'));
});

test('teclas del modo libre: se cambian, no se repiten y la vieja deja de mandar', async () => {
  const { PIE_T, pieOk, traduce } = await import('../src/turno/teclas.js');
  assert.ok(pieOk(PIE_T));
  assert.ok(!pieOk({ ...PIE_T, f: 'e' }));
  assert.ok(!pieOk({ ...PIE_T, f: 'p' }));
  const t = { ...PIE_T, f: 'k', w: 'j' };
  assert.ok(pieOk(t));
  assert.deepEqual(
    ['k', 'f', 'j', 'w', 'e', 'shift', 'arrowup', '3', 'q'].map((k) => traduce(t, k)),
    ['f', '', 'w', '', 'e', 'shift', 'arrowup', '3', 'g'],
  );
});

test('los grifos piden presión y la cerradura, oído: bien se cumplen y mal hacen ruido', () => {
  for (const [k, juega] of [
    ['grifos', (T, e) => (e.a < e.z0 - 0.05 && T.pulsa(), {})],
    ['cerrojo', (T, e) => ({ usa: !(e.a >= e.z0) })],
  ]) {
    const nuevo = () => {
      const T = new Turno({ night: 1, dif: 'normal', seed: 3 });
      T.bicho = () => {};
      const q = ENCARGOS.find((e) => e.k === k),
        e = { ...q, p: 0, h: 0, z0: 0.6 };
      T.enc = [e];
      Object.assign(T.p, { x: q.x, z: q.z });
      return [T, e];
    };
    const [T, e] = nuevo();
    let n = 0;
    while (T.enc.includes(e) && n++ < 400) T.tick(0.05, juega(T, e));
    assert.ok(!T.enc.includes(e), k + ' se cumple');
    assert.ok(!T.drain().some((v) => v.type === 'falla'));
    // a lo loco: sin parar de pulsar, o sin soltar nunca
    const [B, b] = nuevo();
    for (let i = 0; i < 160; i++) {
      B.pulsa();
      B.tick(0.05, { usa: true });
    }
    assert.ok(B.enc.includes(b));
    assert.ok(B.drain().some((v) => v.type === 'falla'));
  }
});

test('director: tras un pico de tensión los muñecos se alejan, y si no pasa nada alguno se acerca a la zona', () => {
  const T = new Turno({ night: 3, dif: 'normal', seed: 4 });
  T.bicho = () => {};
  for (const b of T.bi) Object.assign(b, { sale: 0, e: 'ronda', x: T.p.x, z: T.p.z - 3 });
  let i = 0;
  while (!(T.calma > 0) && i++ < 2000) T.tick(0.05, {});
  assert.ok(T.calma > 10 && T.drain().some((e) => e.type === 'afloja'));
  for (const b of T.bi) if (b.sale != null) assert.ok(Math.hypot(b.fin[0] - T.p.x, b.fin[1] - T.p.z) > 9);
  Object.assign(T, { calma: 0, tension: 0, muerto: 999, paz: 0 });
  for (const b of T.bi) Object.assign(b, { x: T.p.x, z: -18, fin: null });
  T.tick(0.05, {});
  const c = T.bi.filter((b) => b.fin);
  assert.equal(c.length, 1);
  const d = Math.hypot(c[0].fin[0] - T.p.x, c[0].fin[1] - T.p.z);
  assert.ok(d > 4 && d < 11.5, 'cerca, pero nunca encima');
});

test('memoria: a la segunda taquilla lo aprenden, y lo más repetido se sabe la noche siguiente', async () => {
  const { MANIAS } = await import('../src/turno/memoria.js');
  const T = new Turno({ night: 2, dif: 'normal', seed: 4 });
  T.bicho = () => {};
  const L = ESCONDITES.filter((e) => e.t !== 'mesa');
  for (let i = 0; i < 3; i++) {
    cerca(T, L[i].sx, L[i].sz);
    T.pulsa();
    assert.deepEqual(
      T.drain()
        .filter((q) => q.type === 'aprende')
        .map((q) => q.k),
      i === 1 ? ['taquilla'] : [],
    );
    T.pulsa();
  }
  assert.equal(T.me.mania(), 'taquilla');
  const S = new Turno({ night: 3, seed: 4, sabe: [T.me.mania(), 'inventado'] });
  assert.deepEqual([...S.me.sabe], ['taquilla']);
  for (const m of Object.values(MANIAS)) assert.ok(m.d && m.f && m.n > 0);
});
test('un escondite que te salva dos veces queda reventado y no se puede volver a usar', () => {
  const T = new Turno({ night: 2, seed: 4 });
  T.bicho = () => {};
  const e = ESCONDITES[1];
  cerca(T, e.sx, e.sz);
  T.pulsa();
  const b = T.bi[0];
  for (let i = 0; i < 2; i++) {
    Object.assign(b, { e: 'busca', hu: 0.02, oido: 0, x: e.sx, z: e.sz });
    T.registra(b, 1, 0.05);
  }
  assert.deepEqual(
    T.drain()
      .filter((q) => q.type === 'marca')
      .map((q) => q.n),
    [1, 2],
  );
  T.pulsa();
  assert.ok(T.drain().some((q) => q.type === 'revienta'));
  assert.equal(T.cerca()?.k, 'roto');
  T.pulsa();
  assert.equal(T.p.esc, null);
});
test('si siempre corres, alguno espera quieto donde no lo ves, y al final se va', () => {
  let n = 0;
  for (let seed = 1; seed < 14; seed++) {
    const T = new Turno({ night: 4, seed, sabe: ['carrera'] });
    Object.assign(T.p, { x: 18, z: -18 });
    T.atrapa = () => {};
    T.puedeVer = () => 0;
    for (let i = 0; i < 1500; i++) {
      T.tick(0.05, {});
      for (const b of T.bi)
        if (b.e === 'acecho') {
          assert.equal(b.vel, 0);
          assert.ok(b.t <= 22);
        }
    }
    n += T.drain().filter((q) => q.type === 'acecha').length;
  }
  assert.ok(n > 5, String(n));
});
test('tapar el traje y callar el órgano: bien se cumplen y mal hacen ruido', () => {
  const nuevo = (k) => {
    const T = new Turno({ night: 1, dif: 'normal', seed: 3 });
    T.bicho = () => {};
    const q = ENCARGOS.find((e) => e.k === k),
      e = { ...q, p: 0, h: 0, z0: 0.6 };
    T.enc = [e];
    Object.assign(T.p, { x: q.x, z: q.z });
    return [T, e];
  };
  let [T, e] = nuevo('traje');
  for (let i = 0; i < 900 && !T.stats.encargos; i++) T.tick(0.03, { usa: !(e.avisa > 0 || e.mira > 0) });
  assert.equal(T.stats.encargos, 1, 'suelta a tiempo y lo tapa');
  [T, e] = nuevo('traje');
  for (let i = 0; i < 300 && !T.stats.encargos; i++) T.tick(0.03, { usa: true });
  assert.ok(
    T.drain().some((q) => q.type === 'falla'),
    'si sigue mientras mira, hace ruido',
  );
  const toca = (bien) => {
    [T, e] = nuevo('focos');
    for (let i = 0; i < 1200 && !T.stats.encargos; i++) {
      const l = e.sec?.[e.i];
      T.tick(0.03, { usa: !!e.sec && !e.suena && !e.suelta && (e.hold || 0) < ((bien ? l : !l) ? 0.45 : 0.12) });
    }
    return T;
  };
  assert.equal(toca(true).stats.encargos, 1);
  assert.equal(toca(false).stats.encargos, 0);
  assert.ok(T.drain().some((q) => q.type === 'organo_mal'));
});

test('la taquilla: cada cosa hace lo que dice y la pulsera salva una sola vez por noche', async () => {
  const { TAQUILLA, ofrece } = await import('../src/turno/taquilla.js');
  const a = new Turno({ night: 3, seed: 4 }),
    b = new Turno({ night: 3, seed: 4, mejoras: Object.keys(TAQUILLA) });
  assert.equal(b.bot, a.bot + 1);
  assert.ok(b.fuelleM > a.fuelleM && b.aireM > a.aireM && b.gasto < a.gasto);
  for (const T of [a, b]) T.energia(1);
  assert.ok(b.pila > a.pila && b.power > a.power);
  const R = [a, b].map((T) => {
    let r = 0;
    T.ruido = (x, z, q) => (r = Math.max(r, q));
    for (let i = 0; i < 60; i++) T.muevo(0.05, { mx: 0, mz: -1 });
    return r;
  });
  assert.ok(R[0] > 0 && R[1] < R[0]);
  b.bot = 0;
  b.atrapa(b.bi[0]);
  assert.equal(b.result, null);
  b.atrapa(b.bi[0]);
  assert.equal(b.result, 'lose');
  // se ofrecen tres que no tienes, y al tenerlas todas no se ofrece nada
  assert.equal(new Set(ofrece(['pila'], 3)).size, 3);
  assert.ok(!ofrece(['pila'], 3).includes('pila'));
  assert.deepEqual(ofrece(Object.keys(TAQUILLA), 5), []);
});

test('el peluche solo tiene sitios donde se puede estar, y se muda sin que lo vean', async () => {
  const { PELUCHE, muda } = await import('../src/turno/peluche.js');
  for (const [x, z] of PELUCHE) {
    assert.ok(sala(x, z), `${x},${z} fuera`);
    const q = { x, z };
    choca(q, 0.18, {});
    assert.ok(Math.hypot(q.x - x, q.z - z) < 0.02, `${x},${z} dentro de algo`);
  }
  const p = { x: 0, z: 12 };
  for (let i = 0; i < 40; i++) {
    const n = muda(0, p, (q) => q[0] < 0);
    assert.ok(n !== 0 && PELUCHE[n][0] >= 0);
  }
  assert.equal(
    muda(4, p, () => true),
    4,
  );
});

test('el traje de Partes y Servicio solo se levanta en las noches 5 y 6', () => {
  for (const night of [1, 2, 3, 4, 7]) assert.ok(!new Turno({ night, seed: 1 }).bi.some((b) => b.k === 'quinto'), 'noche ' + night);
  for (const night of [5, 6]) {
    const T = new Turno({ night, seed: 1 }),
      b = T.bi.find((q) => q.k === 'quinto');
    assert.equal(b.e, 'casa');
    T.p.esc = null;
    T.t = b.sale;
    T.bicho(b, 0.05, {});
    assert.notEqual(b.e, 'casa');
    assert.ok(![...T.enc, ...T.cola].some((e) => e.k === 'traje'), 'sin traje no hay traje que tapar');
  }
});

test('a pie, la personalizada con el quinto lo levanta según su nivel', () => {
  const de = (q) => new Turno({ night: 7, levels: { bruno: 0, tima: 0, otto: 0, tiko: 0, quinto: q }, seed: 1 }).bi.find((b) => b.k === 'quinto');
  assert.equal(de(0), undefined);
  assert.ok(de(20).sale < de(5).sale);
});
