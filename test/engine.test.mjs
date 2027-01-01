import test from 'node:test';
import assert from 'node:assert/strict';
import { Night, seededRng, HOUR_SECONDS, NIGHT_LEVELS, CAMS, CUERDA, DAR_CUERDA, modo } from '../src/engine.js';
import { play } from './bots.mjs';

const off = { bruno: 0, tima: 0, otto: 0, tiko: 0 };
const run = (g, s, each) => {
  for (let t = 0; t < s && !g.result; t += 0.05) {
    g.tick(0.05);
    each?.(g);
  }
};
const types = (g) => g.drain().map((e) => e.type);

test('IA 0 significa que nadie se mueve y la noche se gana a las 6', () => {
  const g = new Night({ night: 7, levels: off, rng: seededRng(1) });
  run(g, HOUR_SECONDS * 6 + 1);
  assert.equal(g.result.type, 'win');
  assert.equal(g.hour, 6);
  assert.deepEqual(
    Object.values(g.c).map((c) => c.at),
    ['stage', 'stage', 'stage', 'reef'],
  );
});
test('en las cinco noches alguien ataca si no haces nada', () => {
  for (let n = 1; n <= 6; n++)
    for (let s = 0; s < 40; s++) assert.equal(play(Night, { night: n }, 'quieto', seededRng(s)).result.type, 'loss');
});
test('las cinco noches se pueden ganar jugando bien', () => {
  for (let n = 1; n <= 5; n++) {
    let w = 0;
    for (let s = 0; s < 60; s++) w += play(Night, { night: n }, 'atento', seededRng(s * 31 + n)).result.type === 'win';
    assert.ok(w >= 48, `noche ${n}: ${w}/60`);
  }
});
test('la dificultad sube noche a noche', () => {
  for (let n = 2; n <= 6; n++) for (const k in off) assert.ok(NIGHT_LEVELS[n][k] >= NIGHT_LEVELS[n - 1][k]);
  assert.equal(NIGHT_LEVELS[1].tiko, 0);
});
test('la puerta cerrada detiene y ahuyenta; abierta, ataca', () => {
  for (const [spot, side, k] of [
    ['DL', 'L', 'tima'],
    ['DR', 'R', 'otto'],
    ['DR', 'R', 'bruno'],
  ]) {
    const lv = { ...off, [k]: 1 };
    let g = new Night({ night: 7, levels: lv, rng: seededRng(3) });
    g.toggleDoor(side);
    g.move(k, spot);
    run(g, 9);
    assert.equal(g.result, null);
    assert.notEqual(g.c[k].at, spot);
    assert.equal(g.stats.repelled, 1);
    g = new Night({ night: 7, levels: lv, rng: seededRng(3) });
    g.move(k, spot);
    run(g, 10);
    assert.deepEqual([g.result.type, g.result.by], ['loss', k]);
  }
});
test('Tiko: vigilarlo lo frena, correr contra puerta cerrada gasta energía', () => {
  let g = new Night({ night: 7, levels: { ...off, tiko: 20 }, rng: seededRng(5) });
  g.setCam(true);
  g.selectCam(2);
  run(g, 60);
  assert.equal(g.c.tiko.stage, 0);
  g = new Night({ night: 7, levels: { ...off, tiko: 20 }, rng: seededRng(5) });
  g.toggleDoor('L');
  let bang = null;
  run(g, 40, (q) => {
    bang ||= q.drain().find((e) => e.type === 'bang');
  });
  assert.ok(bang && bang.drain === 2);
  assert.equal(g.result, null);
  g = new Night({ night: 7, levels: { ...off, tiko: 20 }, rng: seededRng(5) });
  run(g, 40);
  assert.equal(g.result.by, 'tiko');
});
test('Bruno no avanza mientras lo miras', () => {
  const g = new Night({ night: 7, levels: { ...off, bruno: 20 }, rng: seededRng(5) });
  g.setCam(true);
  g.selectCam(0);
  run(g, 60);
  assert.equal(g.c.bruno.at, 'stage');
  g.setCam(false);
  run(g, 12);
  assert.notEqual(g.c.bruno.at, 'stage');
});
test('señuelo: atrae solo desde salas contiguas, tiene espera y cada vez funciona peor', () => {
  const g = new Night({ night: 7, levels: { ...off, tima: 1, otto: 1 }, rng: () => 0.5 });
  assert.equal(g.lure(), false, 'sin monitor no hay señuelo');
  g.c.tima.at = 'DL';
  g.setCam(true);
  g.selectCam(3);
  const p = g.power;
  assert.equal(g.lure(), true);
  assert.equal(g.c.tima.at, 'hallL');
  assert.equal(g.c.otto.at, 'stage');
  assert.ok(g.power < p);
  assert.equal(g.lure(), false, 'en espera');
  const c = g.lureChance();
  g.lures = 50;
  assert.ok(g.lureChance() < c && g.lureChance() >= 0.4);
});
test('apagón: abre puertas, apaga todo, llega Bruno; si dan las 6 se gana', () => {
  let g = new Night({ night: 7, levels: off, rng: seededRng(9) });
  g.toggleDoor('L');
  g.toggleLight('R');
  g.setCam(true);
  g.power = 0.01;
  g.tick(0.1);
  assert.ok(g.blackout);
  assert.deepEqual([g.door.L, g.light.R, g.camOpen, g.usage], [false, false, false, 0]);
  assert.equal(g.toggleDoor('L'), false);
  assert.equal(g.setCam(true), false);
  g.drain();
  const seen = [];
  run(g, 40, (q) => seen.push(...types(q)));
  assert.deepEqual(
    seen.filter((t) => ['eyes', 'dark', 'attack'].includes(t)),
    ['eyes', 'dark', 'attack'],
  );
  assert.equal(g.result.by, 'bruno');
  g = new Night({ night: 7, levels: off, rng: seededRng(9) });
  g.time = HOUR_SECONDS * 6 - 2;
  g.power = 0.01;
  run(g, 3);
  assert.deepEqual([g.result.type, g.result.blackout], ['win', true]);
});
test('no hay dos en la misma puerta, ni posiciones imposibles, ni energía fuera de rango (1.000 noches)', () => {
  const ok = new Set([...CAMS.map((c) => c.room), 'DL', 'DR', 'taller']); // taller: la silla de Remiendo
  for (let s = 0; s < 1000; s++) {
    const g = new Night({ night: 1 + (s % 6), rng: seededRng(s) });
    const r = seededRng(s + 1e6);
    for (let i = 0; i < 6000 && !g.result; i++) {
      g.tick(0.05);
      const a = r();
      if (a < 0.02) g.toggleDoor(r() < 0.5 ? 'L' : 'R');
      else if (a < 0.04) g.toggleLight(r() < 0.5 ? 'L' : 'R');
      else if (a < 0.06) g.setCam(!g.camOpen);
      else if (a < 0.07) g.selectCam(Math.floor(r() * CAMS.length));
      else if (a < 0.08) g.lure();
      assert.ok(Object.values(g.c).every((c) => ok.has(c.at)));
      assert.ok(g.power >= 0 && g.power <= 100);
      const at = ['bruno', 'tima', 'otto', 'quinto'].map((k) => g.c[k]?.at ?? '').filter((p) => p[0] === 'D');
      assert.equal(new Set(at).size, at.length);
    }
    assert.ok(g.result, 'toda noche termina');
  }
});
test('niveles raros se corrigen', () => {
  const g = new Night({ night: 7, levels: { bruno: 99, tima: -4, otto: 'x', tiko: NaN } });
  assert.deepEqual(g.levels, { bruno: 20, tima: 0, otto: 0, tiko: 0 });
});

const solo = { ...off, bruno: 0 };
test('cámara caída: no vigila a nadie hasta reiniciarla, y soltarla cancela el reinicio', () => {
  const g = new Night({ night: 7, levels: { ...off, tiko: 20 }, rules: { fault: true }, rng: seededRng(4) });
  g.setCam(true);
  g.selectCam(2);
  g.fault = { cam: 2, fix: 0 };
  g.nextFault = 999;
  assert.equal(g.room, null);
  assert.equal(g.lure(), false);
  run(g, 20);
  assert.ok(g.c.tiko.stage > 0 || g.c.tiko.at !== 'reef' || g.result);
  const q = new Night({ night: 7, levels: solo, rules: { fault: true }, rng: seededRng(4) });
  q.fault = { cam: 2, fix: 0 };
  q.setCam(true);
  assert.equal(q.repair(), false, 'solo desde esa cámara');
  q.selectCam(2);
  assert.equal(q.repair(), true);
  run(q, 1);
  q.selectCam(1);
  assert.equal(q.fault.fix, 0);
  q.selectCam(2);
  q.repair();
  run(q, 2.4);
  assert.equal(q.fault, null);
  assert.equal(q.room, 'reef');
});
test('puerta caliente: avisa, se atasca abierta y luego vuelve a funcionar', () => {
  const g = new Night({ night: 7, levels: solo, rules: { heat: true }, rng: seededRng(4) });
  g.toggleDoor('L');
  const seen = [];
  run(g, 13.2, (x) => seen.push(...types(x)));
  assert.ok(seen.indexOf('hot') >= 0 && seen.indexOf('jam') > seen.indexOf('hot'));
  assert.equal(g.door.L, false);
  assert.equal(g.toggleDoor('L'), false);
  assert.equal(g.toggleDoor('R'), true);
  run(g, 4.6);
  assert.equal(g.toggleDoor('L'), true);
});
test('el Sistema avisa antes de abrir una puerta y se puede volver a cerrar', () => {
  const g = new Night({ night: 7, levels: solo, rules: { lies: true }, rng: seededRng(4) });
  let warned = 0,
    opened = 0,
    lied = 0;
  run(g, 240, (x) => {
    if (!x.door.L) x.toggleDoor('L');
    for (const e of x.drain()) {
      if (e.type === 'hack') warned = x.time;
      if (e.type === 'override') {
        opened++;
        assert.ok(x.time - warned >= 1.5);
      }
      if (e.type === 'lie') lied++;
    }
    g.power = 90;
  });
  assert.ok(opened > 0 && lied > 0);
  assert.equal(g.result, null);
});
test('las noches 1 y 2 solo llevan el truco de los cables y la personalizada ninguno', () => {
  for (const n of [1, 2]) assert.deepEqual(new Night({ night: n }).rules, { gnaw: true });
  assert.deepEqual(new Night({ night: 7 }).rules, {});
});
test('Tima muerde los cables del trastero, gasta más y el señuelo desde el pasillo la aparta', () => {
  const mk = () => {
    const g = new Night({ night: 7, levels: { bruno: 0, otto: 0, tiko: 0, tima: 1 }, rules: { gnaw: true }, rng: () => 0.99 });
    g.move('tima', 'cornerL');
    g.drain();
    return g;
  };
  const g = mk(),
    seen = [];
  for (let t = 0; t < 2.8; t += 0.05) {
    g.tick(0.05);
    seen.push(...g.drain());
  }
  assert.ok(!g.gnawing && !seen.some((e) => e.type === 'gnaw'));
  const u = g.usage;
  g.tick(0.5);
  assert.ok(g.gnawing);
  assert.equal(g.usage, u + 2);
  assert.ok(g.drain().some((e) => e.type === 'gnaw' && e.first));
  g.rng = () => 0;
  g.setCam(true);
  g.selectCam(3);
  assert.ok(g.lure());
  assert.equal(g.c.tima.at, 'hallL');
  assert.ok(!g.gnawing);
  assert.ok(g.drain().some((e) => e.type === 'gnawend' && e.lured));
});

test('la dificultad experta sube a todos y la ayuda gasta menos', async () => {
  // (modo y NIGHT_LEVELS van importados arriba)
  for (let n = 1; n <= 6; n++) {
    const e = modo(n, 'experto').levels;
    for (const k in e) assert.ok(NIGHT_LEVELS[n][k] ? e[k] > NIGHT_LEVELS[n][k] && e[k] <= 20 : e[k] === 0);
  }
  assert.equal(modo(3).levels, null);
  assert.ok(modo(3, 'ayuda').drain < 1);
});
test('amago: desde la noche 3 alguno hace que se va, avisa y vuelve enseguida a la misma puerta', () => {
  const g = new Night({ night: 7, levels: { ...off, otto: 1 }, rules: { amago: 1 }, rng: seededRng(5) });
  g.toggleDoor('R');
  g.move('otto', 'DR');
  g.drain();
  let vuelve = 0,
    avisos = 0;
  for (let i = 0; i < 400 && !g.result; i++) {
    g.tick(0.05);
    for (const e of g.drain()) {
      if (e.type === 'amago') avisos++;
      if (e.type === 'move' && e.to === 'DR') vuelve++;
    }
  }
  assert.equal(avisos, 1); // nunca dos amagos seguidos
  assert.equal(vuelve, 1);
  assert.equal(g.c.otto.at !== 'DR', true);
});

test('el quinto traje solo sale si la noche personalizada lo pide, y ataca si no cierras', () => {
  assert.equal(new Night({ night: 7, levels: off }).c.quinto, undefined);
  const g = new Night({ night: 7, levels: { ...off, quinto: 20 }, rng: seededRng(3) });
  for (let i = 0; i < 6000 && !g.result; i++) g.tick(0.05);
  assert.equal(g.result.type, 'loss');
  assert.equal(g.result.by, 'quinto');
  const h = new Night({ night: 7, levels: { ...off, quinto: 20 }, rng: seededRng(3) });
  let golpes = 0;
  for (let i = 0; i < 6000 && !h.result; i++) {
    for (const s of ['L', 'R']) if (!!h.atDoor(s) !== h.door[s]) h.toggleDoor(s);
    h.tick(0.05);
    golpes += h.drain().filter((e) => e.type === 'golpe').length;
  }
  assert.equal(h.result.type, 'win');
  assert.ok(golpes > 2);
});

test('en la oficina Remiendo sale en las noches 5 y 6, y no antes de su hora', () => {
  for (let n = 1; n <= 4; n++) assert.equal(new Night({ night: n }).c.quinto, undefined);
  for (const [n, h] of [
    [5, 3],
    [6, 2],
  ]) {
    const g = new Night({ night: n, rng: seededRng(n) });
    assert.equal(g.c.quinto.desde, h * HOUR_SECONDS);
    assert.ok(modo(n, 'experto').levels.quinto > g.levels.quinto);
  }
});

const OCHO = CAMS.findIndex((c) => c.room === 'taller');
const conCaja = (lv = 20, night = 7) => new Night({ night, levels: { ...off, quinto: lv }, rng: seededRng(3) });
const mira8 = (g) => {
  g.setCam(true);
  g.selectCam(OCHO);
};
test('cajita: se gasta sola y, parada, Remiendo se levanta a los pocos segundos', () => {
  assert.equal(CAMS[OCHO].id, 'CAM-08');
  const g = conCaja(1);
  const vistos = [];
  run(g, CUERDA[7] - 1, (q) => vistos.push(...q.drain().filter((e) => e.type === 'cuerda').map((e) => e.estado)));
  assert.equal(g.c.quinto.at, 'taller');
  assert.ok(g.c.quinto.cuerda < 0.05);
  run(g, 1.5, (q) => vistos.push(...q.drain().filter((e) => e.type === 'cuerda').map((e) => e.estado)));
  assert.deepEqual(vistos, ['poca', 'vacia']);
  assert.equal(g.c.quinto.at, 'taller', 'aún quedan unos segundos');
  run(g, 9);
  assert.notEqual(g.c.quinto.at, 'taller');
  assert.ok(CUERDA[6] < CUERDA[5], 'en la noche 6 se gasta antes');
});
test('cajita: darle cuerda en la cámara 8 la llena en unos 4 s y lo deja en la silla', () => {
  const g = conCaja();
  assert.equal(g.wind(true), false, 'sin monitor no hay cuerda');
  run(g, CUERDA[7] * 0.9);
  assert.equal(g.wind(true), false);
  mira8(g);
  assert.equal(g.lure(), false, 'en el taller no hay señuelo');
  const p = g.power;
  assert.equal(g.wind(true), true);
  run(g, DAR_CUERDA);
  assert.ok(g.c.quinto.cuerda > 0.99);
  assert.ok(g.power < p, 'mirar gasta energía');
  // con cuerda de sobra no sale nunca
  run(g, 90);
  assert.equal(g.c.quinto.at, 'taller');
  // bajar el monitor o cambiar de cámara suelta la manivela
  g.selectCam(0);
  assert.equal(g.winding, false);
  run(g, 10);
  assert.ok(g.c.quinto.cuerda < 1);
  // mirar sin dar cuerda no le sujeta
  const h = conCaja();
  mira8(h);
  run(h, CUERDA[7] + 10);
  assert.notEqual(h.c.quinto.at, 'taller');
});
test('cajita: rechazado en la puerta, vuelve a su silla con ella llena', () => {
  const g = conCaja();
  g.move('quinto', 'DL');
  g.c.quinto.cuerda = 0;
  g.toggleDoor('L');
  run(g, 9);
  assert.equal(g.c.quinto.at, 'taller');
  assert.ok(g.c.quinto.cuerda > 0.9);
});
test('cajita: solo en las noches en que Remiendo se mueve, y no antes de su hora', () => {
  for (let n = 1; n <= 4; n++) {
    const g = new Night({ night: n });
    mira8(g);
    assert.equal(g.wind(true), false);
  }
  const g = new Night({ night: 5, rng: seededRng(1) });
  g.tick(1);
  assert.equal(g.c.quinto.cuerda, 1);
  for (let n = 5; n <= 6; n++) {
    let sin = 0;
    // quien no le da cuerda lo tiene encima
    for (let s = 0; s < 100; s++) {
      const h = new Night({ night: n, levels: { ...off, quinto: 3 }, rng: seededRng(s) });
      run(h, HOUR_SECONDS * 6 + 1);
      sin += h.result.by === 'quinto';
    }
    assert.ok(sin > 50, `noche ${n}: ${sin}`);
  }
});
test('cámara 8: no se avería ni existe para las noches sin Remiendo', () => {
  for (let s = 0; s < 40; s++) {
    const g = new Night({ night: 3, rng: seededRng(s) });
    run(g, HOUR_SECONDS * 6, (q) => q.drain().forEach((e) => e.type === 'fault' && assert.ok(e.cam < 7)));
    assert.equal(g.c.quinto, undefined);
  }
});
