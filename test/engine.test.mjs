import test from 'node:test';
import assert from 'node:assert/strict';
import { Night, seededRng, HOUR_SECONDS, NIGHT_LEVELS, CAMS } from '../src/engine.js';
import { play } from './bots.mjs';

const off = { bruno: 0, tima: 0, otto: 0, tiko: 0 };
const run = (g, s, each) => { for (let t = 0; t < s && !g.result; t += 0.05) { g.tick(0.05); each?.(g); } };
const types = (g) => g.drain().map((e) => e.type);

test('IA 0 significa que nadie se mueve y la noche se gana a las 6', () => {
  const g = new Night({ night: 7, levels: off, rng: seededRng(1) });
  run(g, HOUR_SECONDS * 6 + 1);
  assert.equal(g.result.type, 'win');
  assert.equal(g.hour, 6);
  assert.deepEqual(Object.values(g.c).map((c) => c.at), ['stage', 'stage', 'stage', 'reef']);
});
test('en las cinco noches alguien ataca si no haces nada', () => {
  for (let n = 1; n <= 6; n++) for (let s = 0; s < 40; s++) assert.equal(play(Night, { night: n }, 'quieto', seededRng(s)).result.type, 'loss');
});
test('las cinco noches se pueden ganar jugando bien', () => {
  for (let n = 1; n <= 5; n++) { let w = 0; for (let s = 0; s < 60; s++) w += play(Night, { night: n }, 'atento', seededRng(s * 31 + n)).result.type === 'win'; assert.ok(w >= 48, `noche ${n}: ${w}/60`); }
});
test('la dificultad sube noche a noche', () => {
  for (let n = 2; n <= 6; n++) for (const k in off) assert.ok(NIGHT_LEVELS[n][k] >= NIGHT_LEVELS[n - 1][k]);
  assert.equal(NIGHT_LEVELS[1].tiko, 0);
});
test('la puerta cerrada detiene y ahuyenta; abierta, ataca', () => {
  for (const [spot, side, k] of [['DL', 'L', 'tima'], ['DR', 'R', 'otto'], ['DR', 'R', 'bruno']]) {
    const lv = { ...off, [k]: 1 };
    let g = new Night({ night: 7, levels: lv, rng: seededRng(3) });
    g.toggleDoor(side); g.move(k, spot); run(g, 9);
    assert.equal(g.result, null); assert.notEqual(g.c[k].at, spot); assert.equal(g.stats.repelled, 1);
    g = new Night({ night: 7, levels: lv, rng: seededRng(3) });
    g.move(k, spot); run(g, 10);
    assert.deepEqual([g.result.type, g.result.by], ['loss', k]);
  }
});
test('Tiko: vigilarlo lo frena, correr contra puerta cerrada gasta energía', () => {
  let g = new Night({ night: 7, levels: { ...off, tiko: 20 }, rng: seededRng(5) });
  g.setCam(true); g.selectCam(2); run(g, 60); assert.equal(g.c.tiko.stage, 0);
  g = new Night({ night: 7, levels: { ...off, tiko: 20 }, rng: seededRng(5) });
  g.toggleDoor('L'); let bang = null; run(g, 40, (q) => { bang ||= q.drain().find((e) => e.type === 'bang'); });
  assert.ok(bang && bang.drain === 2); assert.equal(g.result, null);
  g = new Night({ night: 7, levels: { ...off, tiko: 20 }, rng: seededRng(5) }); run(g, 40); assert.equal(g.result.by, 'tiko');
});
test('Bruno no avanza mientras lo miras', () => {
  const g = new Night({ night: 7, levels: { ...off, bruno: 20 }, rng: seededRng(5) });
  g.setCam(true); g.selectCam(0); run(g, 60); assert.equal(g.c.bruno.at, 'stage');
  g.setCam(false); run(g, 12); assert.notEqual(g.c.bruno.at, 'stage');
});
test('señuelo: atrae solo desde salas contiguas, tiene espera y cada vez funciona peor', () => {
  const g = new Night({ night: 7, levels: { ...off, tima: 1, otto: 1 }, rng: () => 0.5 });
  assert.equal(g.lure(), false, 'sin monitor no hay señuelo');
  g.c.tima.at = 'DL'; g.setCam(true); g.selectCam(3); const p = g.power;
  assert.equal(g.lure(), true); assert.equal(g.c.tima.at, 'hallL'); assert.equal(g.c.otto.at, 'stage'); assert.ok(g.power < p);
  assert.equal(g.lure(), false, 'en espera'); const c = g.lureChance(); g.lures = 50; assert.ok(g.lureChance() < c && g.lureChance() >= 0.4);
});
test('apagón: abre puertas, apaga todo, llega Bruno; si dan las 6 se gana', () => {
  let g = new Night({ night: 7, levels: off, rng: seededRng(9) });
  g.toggleDoor('L'); g.toggleLight('R'); g.setCam(true); g.power = 0.01; g.tick(0.1);
  assert.ok(g.blackout); assert.deepEqual([g.door.L, g.light.R, g.camOpen, g.usage], [false, false, false, 0]);
  assert.equal(g.toggleDoor('L'), false); assert.equal(g.setCam(true), false);
  g.drain(); const seen = []; run(g, 40, (q) => seen.push(...types(q)));
  assert.deepEqual(seen.filter((t) => ['eyes', 'dark', 'attack'].includes(t)), ['eyes', 'dark', 'attack']); assert.equal(g.result.by, 'bruno');
  g = new Night({ night: 7, levels: off, rng: seededRng(9) }); g.time = HOUR_SECONDS * 6 - 2; g.power = 0.01; run(g, 3);
  assert.deepEqual([g.result.type, g.result.blackout], ['win', true]);
});
test('no hay dos en la misma puerta, ni posiciones imposibles, ni energía fuera de rango (1.000 noches)', () => {
  const ok = new Set([...CAMS.map((c) => c.room), 'DL', 'DR']);
  for (let s = 0; s < 1000; s++) {
    const g = new Night({ night: 1 + (s % 6), rng: seededRng(s) }); const r = seededRng(s + 1e6);
    for (let i = 0; i < 6000 && !g.result; i++) {
      g.tick(0.05); const a = r();
      if (a < 0.02) g.toggleDoor(r() < 0.5 ? 'L' : 'R'); else if (a < 0.04) g.toggleLight(r() < 0.5 ? 'L' : 'R'); else if (a < 0.06) g.setCam(!g.camOpen); else if (a < 0.07) g.selectCam(Math.floor(r() * 7)); else if (a < 0.08) g.lure();
      assert.ok(Object.values(g.c).every((c) => ok.has(c.at))); assert.ok(g.power >= 0 && g.power <= 100);
      const at = ['bruno', 'tima', 'otto'].map((k) => g.c[k].at).filter((p) => p[0] === 'D'); assert.equal(new Set(at).size, at.length);
    }
    assert.ok(g.result, 'toda noche termina');
  }
});
test('niveles raros se corrigen', () => {
  const g = new Night({ night: 7, levels: { bruno: 99, tima: -4, otto: 'x', tiko: NaN } }); assert.deepEqual(g.levels, { bruno: 20, tima: 0, otto: 0, tiko: 0 });
});
