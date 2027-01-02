import test from 'node:test';
import assert from 'node:assert/strict';
import { SALON, VASOS, AGUANTA, puedeBajo, salonNuevo, salonSaca, salonTurno, lejos, ritmoViejo, TURNO, RECULA } from '../src/juegos.js';
import { seededRng } from '../src/engine.js';
import { CLIPS, PASO } from '../src/clips.js';

const clave = (s) => [s.yo, s.berta, s.paso, s.vico, s.ruido, s.quedan, s.turno % 2].join();
const azar = (n) => seededRng(n * 977 + 3);
// la partida más corta que gana, o -1 si no hay ninguna
const gana = (s0) => {
  const vistos = new Set(),
    cola = [[s0, 0]];
  for (const [s, n] of cola) {
    if (s.fin > 0) return n;
    if (s.fin) continue;
    for (const d of [0, 1, -1, SALON.W, -SALON.W]) {
      const q = salonTurno(s, s.yo + d);
      if (q === s || vistos.has(clave(q))) continue;
      vistos.add(clave(q));
      cola.push([q, n + 1]);
    }
  }
  return -1;
};
test('el comedor a oscuras se puede ganar, caigan donde caigan los plomos', () => {
  const sitios = new Set();
  for (let i = 0; i < 40; i++) {
    const s = salonNuevo(azar(i)),
      n = gana(s);
    sitios.add([...s.plomos].sort().join());
    assert.ok(n >= 8 && n <= 60, `partida ${i}: ${n} (${s.plomos})`);
  }
  assert.ok(sitios.size > 15);
});
test('ir derecho a los plomos sin mirar suele acabar mal', () => {
  let mal = 0;
  for (let j = 0; j < 40; j++) {
    let s = salonNuevo(azar(j));
    for (let i = 0; i < 80 && !s.fin; i++) {
      const a = s.quedan ? s.plomos.filter((_, k) => s.quedan & (1 << k)).sort((x, y) => lejos(x, s.yo) - lejos(y, s.yo))[0] : SALON.cuadro;
      const cola = [[s.yo, null]],
        v = new Set([s.yo]);
      let paso = s.yo;
      for (const [p, pr] of cola) {
        if (p === a) {
          paso = pr ?? p;
          break;
        }
        for (const d of [1, -1, SALON.W, -SALON.W]) {
          const q = p + d;
          if (q < 0 || q >= SALON.W * SALON.H || lejos(p, q) !== 1 || SALON.mesas.includes(q) || v.has(q)) continue;
          v.add(q);
          cola.push([q, pr ?? q]);
        }
      }
      s = salonTurno(s, paso);
    }
    mal += s.fin < 0;
  }
  assert.ok(mal >= 20, `mal: ${mal} de 40`);
});
test('los tres viejos se pueden frenar turnando la luz, pero no dejándola quieta', () => {
  const prueba = (elige) => {
    const a = [0, 0, 0];
    let l = 0;
    for (let t = 0; t < TURNO; t += 0.05) {
      if (Math.round(t * 20) % 12 === 0) l = elige(a, l);
      for (let i = 0; i < 3; i++) {
        a[i] = i === l ? Math.max(0, a[i] - 0.05 * RECULA) : a[i] + 0.05 * ritmoViejo(t) * 1.15;
        if (a[i] >= 1) return false;
      }
    }
    return true;
  };
  assert.equal(prueba(() => 1), false);
  assert.equal(prueba((a) => a.indexOf(Math.max(...a))), true);
});
test('todos los que atacan tienen ataque y andar propios', () => {
  for (const k of ['bruno', 'tima', 'otto', 'tiko', 'risco', 'viejo_bruno', 'viejo_tima', 'viejo_otto', 'viejo_tiko']) {
    const c = CLIPS[k];
    assert.ok(c, k);
    for (const p of ['p', 'r', 'b', 'h', 'n', 'j', 'L', 'R', 'c']) {
      assert.ok(c[p].length >= 2, `${k}.${p}`);
      for (let i = 1; i < c[p].length; i++) assert.ok(c[p][i][0] > c[p][i - 1][0], `${k}.${p} en orden`);
    }
    assert.ok(c.hit.some((q) => q[1] >= 1) && c.agarra > 0, k);
    assert.ok(PASO[k], k);
  }
});
test('sacar a los niños también se puede ganar siempre', () => {
  for (let i = 0; i < 40; i++) {
    const s = salonSaca(azar(i)),
      n = gana(s);
    assert.ok(n >= 8 && n <= 60, `partida ${i}: ${n} (${s.plomos})`);
  }
});
test('bajo la mesa no te cogen, pero no te puedes quedar a vivir', () => {
  // junto a una mesa (8) y con Berta a tres pasos
  let s = { ...salonNuevo(azar(1)), yo: 0, berta: 9, paso: 0, vico: 20, plomos: [26, 20, 6] };
  assert.ok(puedeBajo({ ...s, yo: 7 }) && !puedeBajo({ ...s, yo: 10, berta: 11 }));
  s.yo = 7;
  for (let i = 0; i < AGUANTA; i++) {
    s = salonTurno(s, s.yo, 'bajo');
    assert.equal(s.fin, 0);
    assert.equal(s.bajo, i + 1);
  }
  assert.equal(salonTurno(s, s.yo, 'bajo'), s); // ya no aguanta más
});
test('el vaso roto se lleva a los dos a mirar, y se acaban', () => {
  let s = { ...salonNuevo(azar(2)), yo: 31, berta: 9, paso: 0, vico: 0 };
  const a = lejos(s.vico, 13);
  s = salonTurno(s, 13, 'vaso');
  assert.ok(lejos(s.vico, 13) < a && s.oye === 13 && s.vasos === 1);
  s = salonTurno(s, 7, 'vaso');
  assert.equal(salonTurno(s, 7, 'vaso'), s);
});
test('saber usar la mesa y el vaso ayuda de verdad', () => {
  // con ellos, la partida más corta nunca es más larga, y alguna se acorta
  const corta = (s0, tretas) => {
    const vistos = new Set(),
      cola = [[s0, 0]];
    for (const [s, n] of cola) {
      if (s.fin > 0) return n;
      if (s.fin) continue;
      const S = [0, 1, -1, SALON.W, -SALON.W].map((d) => salonTurno(s, s.yo + d));
      if (tretas) S.push(salonTurno(s, s.yo, 'bajo'), ...VASOS.map((p) => salonTurno(s, p, 'vaso')));
      for (const q of S) {
        const k = [clave(q), q.bajo, q.vasos, q.oye].join();
        if (q === s || vistos.has(k)) continue;
        vistos.add(k);
        cola.push([q, n + 1]);
      }
    }
    return 99;
  };
  let mejor = 0;
  for (let i = 0; i < 6; i++) {
    const a = corta(salonNuevo(azar(i)), false),
      b = corta(salonNuevo(azar(i)), true);
    assert.ok(b <= a);
    mejor += b < a;
  }
  assert.ok(mejor >= 2, `mejor ${mejor}`);
});
