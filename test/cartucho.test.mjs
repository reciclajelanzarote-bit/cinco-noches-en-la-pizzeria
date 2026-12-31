import test from 'node:test';
import assert from 'node:assert/strict';
import { CINTAS, RECUERDOS, Cinta, LADO, pinta } from '../src/cartucho.js';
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

const FLECHA = [
  { x: -1, y: 0 },
  { x: 1, y: 0 },
  { x: 0, y: -1 },
  { x: 0, y: 1 },
];
// cómo se hace cada cosa, fotograma i
const manos = (G, i) => {
  const O = G.obra,
    u = i % 4 < 2 ? 1 : -1;
  return {
    quieto: { x: 0, y: 0 },
    lados: { x: u, y: 0 },
    frota: { x: 0, y: u },
    baila: G.oye ? { x: 0, y: 0 } : FLECHA[O.f],
    memoria: O.ver > 0 || i % 4 < 2 ? { x: 0, y: 0 } : FLECHA[O.seq?.[O.k] ?? 0],
  }[G.c.haz];
};
const hacia = (G, a) => {
  const q = guia(G, G.p, a) || [a.x, a.y],
    v = [q[0] - G.p.x, q[1] - G.p.y],
    l = Math.hypot(...v) || 1;
  return { x: v[0] / l, y: v[1] / l };
};
for (const k in RECUERDOS)
  test(`el recuerdo ${k}: se puede ganar y, si te encuentran, se vuelve a empezar sin perder lo hecho`, () => {
    const G = new Cinta(k);
    assert.ok(G.f.every((l) => l.length === 20));
    for (let i = 0; i < 9000 && G.fase !== 'gana'; i++) {
      // sin muñeco, salvo cuando es a él a quien hay que llegar
      if (G.objetivo() !== G.b) G.b.x = G.b.y = -999;
      else Object.assign(G.b, G.casa);
      assert.ok(G.objetivo() === G.b || guia(G, G.p, G.objetivo()), `sin camino a ${G.i + 1}`);
      G.paso(1 / 30, G.obra ? manos(G, i) : hacia(G, G.objetivo()));
    }
    assert.equal(G.fase, 'gana');
    const H = new Cinta(k);
    H.i = 1;
    H.t = 2; // fuera de la llamada del apagón
    Object.assign(H.b, H.p);
    H.paso(1 / 30, { x: 0, y: 0 });
    assert.equal(H.fase, 'cae');
    for (let i = 0; i < 60 && H.fase === 'cae'; i++) H.paso(1 / 30, { x: 0, y: 0 });
    assert.equal(H.fase, 'juega');
    assert.equal(H.i, 1);
    assert.deepEqual([H.p.x, H.p.y], [H.ini.x, H.ini.y]);
  });

test('cada recuerdo tiene su truco', () => {
  // r1: con el corazón en la mano hay que ir hasta él de frente
  const a = new Cinta('r1');
  Object.assign(a.p, a.metas[0]);
  a.paso(1 / 30, { x: 0, y: 0 });
  assert.ok(a.lleva && a.objetivo() === a.b);
  // r2: mientras suena el teléfono ella no se mueve
  const t = new Cinta('r2');
  const antes = { ...t.b };
  t.paso(1 / 30, { x: 0, y: 0 });
  assert.ok(t.suena);
  assert.deepEqual([t.b.x, t.b.y], [antes.x, antes.y]);
  // r4: al contar diez, escondido se libra y al descubierto no
  for (const [mesa, corre] of [
    [true, false],
    [false, true],
  ]) {
    const c = new Cinta('r4');
    c.tapado = () => mesa;
    c.t = 9.99;
    c.paso(1 / 30, { x: 0, y: 0 });
    assert.equal(!!c.corre, corre);
  }
  // y si te ve, corre de verdad tras tus pasos
  const avanza = (corre) => {
    const c = new Cinta('r4');
    for (let i = 0; i < 40; i++) c.pasos.push({ x: c.b.x + i * 3, y: c.b.y });
    c.t = 2;
    c.corre = corre;
    const x = c.b.x;
    for (let i = 0; i < 10; i++) c.paso(1 / 30, { x: 0, y: 0 });
    return c.b.x - x;
  };
  assert.ok(avanza(3) > avanza(0) * 1.2);
  // r6: aunque lo último se acabe sonando, la despedida se dibuja
  const d = new Cinta('r6');
  d.i = 2;
  d.oye = true;
  Object.assign(d.p, d.metas[2]);
  d.obra = d.nueva();
  d.obra.p = 1;
  d.paso(1 / 30, { x: 0, y: 0 });
  assert.ok(d.adios && !d.oye);
  // r5: una flecha equivocada vuelve a empezar
  const m = new Cinta('r5');
  m.obra = m.nueva();
  m.obra.ver = 0;
  m.obra.u = 1;
  m.haz(FLECHA[(m.obra.seq[0] + 1) % 4], 1 / 30);
  assert.ok(m.obra.k === 0 && m.obra.ver > 0);
});

test('el recuerdo del búho se gana con él en la sala si se respeta el sonar', () => {
  const G = new Cinta('r3');
  let capturas = 0;
  for (let i = 0; i < 30 * 300 && G.fase !== 'gana'; i++) {
    if (G.fase === 'cae') capturas++;
    let I = { x: 0, y: 0 };
    if (G.fase === 'juega' && !(G.oye || G.t % 3.4 > 2.4)) {
      if (G.obra) I = { x: [-1, 1, 0, 0][G.obra.f], y: [0, 0, -1, 1][G.obra.f] };
      else {
        // rodeando al búho, que sin ruido no se mueve
        const rodea = { solido: (x, y) => G.solido(x, y) || Math.hypot(x - G.b.x, y - G.b.y) < 12 },
          q = guia(rodea, G.p, G.metas[G.i]),
          v = [q[0] - G.p.x, q[1] - G.p.y],
          l = Math.hypot(...v) || 1;
        I = { x: v[0] / l, y: v[1] / l };
      }
    }
    G.paso(1 / 30, I);
  }
  assert.equal(G.fase, 'gana', `capturas ${capturas}`);
  assert.equal(capturas, 0);
});

test('la huida del teléfono se puede ganar con ella detrás', () => {
  let gana = false;
  // desde el último objetivo, hasta la puerta, con ella saliendo de su sitio
  for (const retraso of [0, 0.3]) {
    const G = new Cinta('r2');
    G.i = 3;
    G.huida = true;
    G.metas.push(G.ini);
    Object.assign(G.p, G.metas[2]);
    for (let i = 0; i < 1800 && G.fase === 'juega'; i++) {
      const rodea = { solido: (x, y) => G.solido(x, y) || Math.hypot(x - G.b.x, y - G.b.y) < 10 },
        q = guia(rodea, G.p, G.ini) || guia(G, G.p, G.ini),
        v = [q[0] - G.p.x, q[1] - G.p.y],
        l = Math.hypot(...v) || 1;
      G.paso(1 / 30, i / 30 < retraso ? { x: 0, y: 0 } : { x: v[0] / l, y: v[1] / l });
    }
    gana ||= G.fase === 'gana';
  }
  assert.ok(gana);
});
