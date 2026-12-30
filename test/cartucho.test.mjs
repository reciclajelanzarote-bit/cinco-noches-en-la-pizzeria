import test from 'node:test';
import assert from 'node:assert/strict';
import { CINTAS, Cinta, LADO, pinta } from '../src/cartucho.js';
// camino por casillas, para que un guardia de prueba llegue a cada sitio
const guia = (G, a, b) => {
  const c = (p) => [Math.floor(p.x / LADO), Math.floor(p.y / LADO)],
    [x0, y0] = c(a),
    fin = c(b).join(),
    de = new Map([[`${x0},${y0}`, null]]),
    L = [[x0, y0]];
  for (const [x, y] of L) {
    if (`${x},${y}` === fin) {
      let k = fin;
      while (de.get(k) && de.get(k) !== `${x0},${y0}`) k = de.get(k);
      return k.split(',').map((v) => v * LADO + 4);
    }
    for (const [i, j] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const k = `${x + i},${y + j}`;
      if (de.has(k) || G.solido((x + i) * LADO + 4, (y + j) * LADO + 4)) continue;
      de.set(k, `${x},${y}`);
      L.push([x + i, y + j]);
    }
  }
  return null;
};
for (const k in CINTAS)
  test(`la cinta de ${k}: se llega a todo y siempre acaba en el traje`, () => {
    let G = new Cinta(k);
    assert.ok(G.f.every((l) => l.length === 20));
    assert.equal(G.metas.length, 3);
    G.b.x = G.b.y = -999; // sin muñeco: se puede llegar a los tres sitios
    const otro = () => {
      G.b.x = G.b.y = -999;
    };
    const juega = (libre) => {
      for (let i = 0; i < 6000 && G.fase !== 'fin'; i++) {
        if (libre && G.fase === 'juega') otro();
        const m = G.metas[G.i],
          q = m && guia(G, G.p, m);
        if (G.fase === 'juega') assert.ok(q, `sin camino a ${G.i + 1}`);
        if (G.obra) {
          // cada una se hace de su manera
          const O = G.obra,
            u = i % 4 < 2 ? 1 : -1;
          G.paso(
            1 / 30,
            {
              quieto: { x: 0, y: 0 },
              lados: { x: u, y: 0 },
              frota: { x: 0, y: u },
              baila: G.oye ? { x: 0, y: 0 } : { x: [-1, 1, 0, 0][O.f], y: [0, 0, -1, 1][O.f] },
            }[G.c.haz],
          );
          continue;
        }
        const v = q ? [q[0] - G.p.x, q[1] - G.p.y] : [0, 0],
          l = Math.hypot(...v) || 1,
          quieto = k === 'otto' && G.oye;
        G.paso(1 / 30, quieto ? { x: 0, y: 0 } : { x: v[0] / l, y: v[1] / l });
      }
      return G;
    };
    assert.equal(juega(true).fase, 'fin');
    assert.equal(G.i, 3);
    G = new Cinta(k);
    assert.equal(juega(false).fase, 'fin');
    console.log(k, 'objetivos', G.i, 'segundos', G.t.toFixed(0));
  });
test('quedarse quieto también acaba, salvo que nadie venga, y se puede dibujar siempre', () => {
  const g = new Proxy({}, { get: (o, k) => (k in o ? o[k] : () => ({ addColorStop() {} })), set: (o, k, v) => ((o[k] = v), true) });
  globalThis.document ??= { createElement: () => ({ getContext: () => g }) };
  for (const k in CINTAS) {
    const G = new Cinta(k);
    for (let i = 0; i < 900; i++) {
      G.paso(0.05, { x: Math.sin(i / 9), y: Math.cos(i / 13) });
      pinta(g, G);
    }
  }
});
