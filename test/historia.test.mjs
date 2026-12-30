import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { Relato } from '../src/turno/guion.js';
import { CAPITULOS, VOCES, RECUERDOS, QUIEN } from '../src/turno/relato.js';
import { pisable, sala } from '../src/turno/plano.js';
import { noche } from './turno.bot.mjs';

// juega un capítulo; si lo cogen, sigue desde el mismo paso, como quien pulsa «Seguir desde aquí»
function juega(cap, seed) {
  let desde = 0,
    muertes = 0,
    movidos = 0,
    T;
  while (muertes < 12) {
    T = new Relato({ cap, desde, seed: seed + muertes });
    let q = 0;
    const tic = (I) => {
      T.tick(0.05, I);
      for (const e of T.drain()) if (e.type === 'movido') movidos++;
      if (T.habla0 && (q += 0.05) > 3) {
        q = 0;
        T.callado();
      }
    };
    noche(1, seed, 'normal', null, true, { T, tic });
    if (T.result === 'win') break;
    desde = T.i;
    muertes++;
  }
  return { T, muertes, movidos };
}
for (const c of CAPITULOS)
  test(`${c.ano}, ${c.t}: se puede terminar`, () => {
    const cap = CAPITULOS.indexOf(c) + 1;
    for (const s of [1, 2, 3]) {
      const { T, muertes, movidos } = juega(cap, s * 10);
      assert.equal(T.result, 'win', `semilla ${s}, paso ${T.i}`);
      if (!c.peligro) assert.equal(muertes, 0, 'sin peligro no se pierde');
      if (cap === 3) assert.ok(movidos > 5, 'los muñecos cambian de sitio');
      if (cap === 5) assert.ok(['quemar', 'conectar'].includes(T.elige));
    }
  });
test('todo está al alcance, en su sala, y se puede seguir desde cualquier paso', () => {
  CAPITULOS.forEach((c, i) => {
    const T = new Relato({ cap: i + 1, seed: 1 });
    for (const e of T.todos()) if (!e.va) assert.equal(sala(e.x, e.z), e.s, e.t);
    for (const n of c.notas) assert.ok(pisable(n[0], n[1], 0.3), n[2]);
    for (let d = 0; d < c.pasos.length; d++) {
      const Q = new Relato({ cap: i + 1, desde: d, seed: 1 });
      assert.equal(Q.i, d);
      assert.ok(pisable(Q.p.x, Q.p.z, 0.28), `${c.ano}, paso ${d}: dentro del mapa`);
    }
  });
  assert.equal(RECUERDOS, 15);
});
test('los que acechan no se mueven a la vista ni llegan a tocarte', () => {
  const T = new Relato({ cap: 3, desde: 1, seed: 4 });
  for (let i = 0; i < 4000; i++) {
    const antes = T.bi.map((b) => [b.x, b.z, T.enPantalla(b.x, b.z)]);
    T.tick(0.05, { r: i / 40 });
    T.bi.forEach((b, j) => {
      if (b.x === antes[j][0] && b.z === antes[j][1]) return;
      assert.equal(antes[j][2], false, b.k + ' se movió mientras se le miraba');
      assert.ok(Math.hypot(b.x - T.p.x, b.z - T.p.z) > 2.2);
    });
  }
});
test('cada frase tiene su voz y quien la dice tiene nombre', () => {
  for (const [n, [q, t]] of Object.entries(VOCES)) {
    assert.ok(existsSync(new URL(`../web/assets/sfx/voz_${n}.mp3`, import.meta.url)), `${n}: ${t}`);
    assert.ok(QUIEN[q], q);
  }
});
