// El restaurante por dentro: salas, paredes con sus huecos, muebles y por dónde se puede andar. Sin gráficos, para poder probarlo.
import { esNavidad } from '../fecha.js';
export const ALTO = 3.4;
export const SALAS = {
  oficina: { n: 'Oficina', r: [-4, 10, 4, 16] },
  pasI: { n: 'Pasillo izquierdo', r: [-8, 2, -4, 16] },
  pasD: { n: 'Pasillo derecho', r: [4, 2, 8, 16] },
  trastero: { n: 'Trastero', r: [-16, 10, -8, 16] },
  banos: { n: 'Baños', r: [-16, 2, -8, 10] },
  maquinas: { n: 'Cuarto de máquinas', r: [-4, 2, 4, 10] },
  cocina: { n: 'Cocina', r: [8, 2, 20, 16] },
  comedor: { n: 'Comedor', r: [-10, -10, 12, 2] },
  rincon: { n: 'Rincón Marino', r: [-20, -10, -10, 2] },
  escenario: { n: 'Escenario', r: [-6, -16, 8, -10] },
  camerinos: { n: 'Camerinos', r: [-20, -16, -6, -10] },
  taller: { n: 'Taller', r: [8, -16, 12, -10] },
  almacen: { n: 'Almacén', r: [12, -16, 20, 2] },
  trasero: { n: 'Pasillo trasero', r: [-20, -20, 20, -16] },
};
export const sala = (x, z) => {
  for (const k in SALAS) {
    const r = SALAS[k].r;
    if (x >= r[0] && x < r[2] && z >= r[1] && z < r[3]) return k;
  }
  return null;
};
// Paredes: eje ('z' es una pared a lo ancho con z fija), posición, desde, hasta y huecos [centro, ancho]
export const PAREDES = [
  ['z', 16, -16, 20, []],
  ['z', 10, -16, -8, []],
  ['z', 10, -4, 4, []],
  [
    'z',
    2,
    -20,
    20,
    [
      [-13, 1.8],
      [-6, 2.8],
      [6, 2.8],
      [10, 1.8],
      [16, 1.8],
    ],
  ],
  [
    'z',
    -10,
    -20,
    12,
    [
      [-15, 1.8],
      [1, 11],
    ],
  ],
  [
    'z',
    -16,
    -20,
    20,
    [
      [-16, 1.8],
      [1, 1.8],
      [16, 1.8],
    ],
  ],
  ['z', -20, -20, 20, []],
  ['x', -20, -20, 2, []],
  ['x', -16, 2, 16, []],
  ['x', -10, -10, 2, [[-4, 3.6]]],
  [
    'x',
    -8,
    2,
    16,
    [
      [13, 1.8],
      [6, 1.8],
    ],
  ],
  ['x', -6, -16, -10, [[-13, 1.8]]],
  [
    'x',
    -4,
    2,
    16,
    [
      [13, 1.8],
      [5, 1.8],
    ],
  ],
  [
    'x',
    4,
    2,
    16,
    [
      [13, 1.8],
      [7, 1.8],
    ],
  ],
  ['x', 8, 2, 16, [[12, 1.8]]],
  ['x', 8, -16, -10, [[-13, 1.8]]],
  [
    'x',
    12,
    -16,
    2,
    [
      [-13, 1.8],
      [-6, 1.8],
    ],
  ],
  ['x', 20, -20, 16, []],
];
const G = 0.24;
// tramos macizos de cada pared: [x, z, ancho, fondo]
export const TRAMOS = [];
export const HUECOS = [];
for (const [e, p, a, b, h] of PAREDES) {
  let u = a - G / 2;
  const mete = (d, q) => q - d > 0.01 && TRAMOS.push(e === 'z' ? [(d + q) / 2, p, q - d, G] : [p, (d + q) / 2, G, q - d]);
  for (const [c, w] of [...h].sort((m, n) => m[0] - n[0])) {
    mete(u, c - w / 2);
    HUECOS.push({ e, x: e === 'z' ? c : p, z: e === 'z' ? p : c, w });
    u = c + w / 2;
  }
  mete(u, b + G / 2);
}
export const PUERTAS = { L: { x: -4, z: 13, w: 1.8 }, R: { x: 4, z: 13, w: 1.8 } };
// Muebles: t, x, z, ancho, fondo, giro (cuartos de vuelta para el dibujo) y alto. Los altos tapan la vista.
const M = (t, x, z, w, d, h, g = 0, o = {}) => ({ t, x, z, w, d, h, g, ...o });
export const MUEBLES = [
  // oficina
  M('escritorio', 0, 15.1, 3.4, 1.1, 0.8, 2),
  M('archivador', -3.4, 15.4, 0.8, 0.8, 1.4, 2),
  M('taquilla', 3.3, 15.5, 0.9, 0.7, 2.1, 2, { esc: 1 }),
  M('sofa', 0, 10.7, 2.2, 0.9, 0.8),
  // pasillos
  M('recreativa', -7.5, 10, 0.75, 0.85, 1.9, 1),
  M('cajas', -7.4, 3.2, 0.9, 0.9, 1.2),
  M('taquilla', -4.55, 9, 0.7, 0.9, 2.1, 3, { esc: 1 }),
  M('carrito', 7.3, 4.2, 0.8, 1.3, 1),
  M('recreativa', 7.5, 15.2, 0.75, 0.85, 1.9, 3),
  M('taquilla', 4.55, 10, 0.7, 0.9, 2.1, 1, { esc: 1 }),
  // trastero
  M('estante', -12, 15.6, 5, 0.6, 2.3, 2),
  M('estante', -15.6, 13, 0.6, 3.4, 2.3, 1),
  M('cajas', -9.2, 10.8, 1.2, 1, 1.5),
  M('cajas', -12.2, 12.6, 1.4, 1.2, 1.1),
  // baños
  M('lavabos', -15.5, 6, 0.8, 4.6, 0.9, 1),
  M('cabina', -9, 9.2, 1.5, 1.5, 2.1, 3, { esc: 1 }),
  M('cabina', -9, 3, 1.5, 1.5, 2.1, 3),
  M('cabina', -12, 9.2, 1.5, 1.5, 2.1, 2, { esc: 1 }),
  // máquinas
  M('caldera', 0, 9, 3, 1.5, 2.6, 2),
  M('cuadro', 0, 2.35, 1.6, 0.4, 2, 0),
  M('tubos', -3.4, 8.9, 0.8, 1.6, 3.2),
  M('cajas', 3.3, 3, 1, 1, 1),
  // cocina
  M('horno', 14, 15.2, 3.4, 1.4, 2, 2),
  M('encimera', 19.4, 10, 1, 7, 0.95, 3),
  M('isla', 13.6, 9, 4.4, 1.5, 0.95),
  M('nevera', 9, 15.3, 1.5, 1.1, 2.3, 2),
  M('encimera', 13, 2.65, 3.6, 0.9, 0.95),
  M('nevera', 19.2, 14.9, 1.3, 1.6, 2.3, 3),
  M('taquilla', 8.5, 7.6, 0.7, 0.9, 2.1, 1, { esc: 1 }),
  // comedor
  M('mesa', -6.6, -6.6, 1.7, 1.7, 0.78, 0, { esc: 1 }),
  M('mesa', -6.6, -1.6, 1.7, 1.7, 0.78),
  M('mesa', -1.8, -7, 1.7, 1.7, 0.78),
  M('mesa', -1.8, -2.2, 1.7, 1.7, 0.78, 0, { esc: 1 }),
  M('mesa', 3.2, -6.4, 1.7, 1.7, 0.78, 0, { esc: 1 }),
  M('mesa', 3.4, -1.8, 1.7, 1.7, 0.78),
  M('mesa', 8.4, -7.2, 1.7, 1.7, 0.78),
  M('barra', 9.3, -2.8, 0.9, 4, 1.1, 1),
  // rincón marino
  M('barco', -16.6, -6.4, 3.4, 5.4, 1.9),
  M('cofre', -18.8, 0.9, 1.3, 0.8, 0.8),
  M('barriles', -11.1, 1.1, 1.3, 1.3, 1.3),
  M('barriles', -11.2, -8.8, 1.3, 1.3, 1.3),
  // escenario
  M('bateria', -3.6, -14.6, 2, 1.6, 1.2),
  M('altavoz', 6.9, -11, 1.1, 1, 2),
  M('altavoz', -5.2, -11, 0.9, 1, 2),
  M('organo', 5.4, -15, 2, 0.8, 1.1),
  // camerinos
  M('tocador', -10.5, -10.5, 3.4, 0.7, 1, 2),
  M('perchero', -12.4, -13.6, 3, 0.7, 1.9),
  M('taquilla', -7, -15.5, 0.9, 0.7, 2.1, 0, { esc: 1 }),
  M('taquilla', -8, -15.5, 0.9, 0.7, 2.1, 0),
  M('maniqui', -19.1, -11, 0.7, 0.7, 1.9),
  M('maniqui', -19.1, -14.8, 0.7, 0.7, 1.9),
  // taller
  M('banco', 10, -10.6, 2.6, 0.8, 0.95, 2),
  M('traje', 11.1, -15.1, 1, 1, 1.5),
  // almacén
  M('estante', 19.6, -4, 0.6, 8, 2.3, 3),
  M('estante', 15.6, -3.6, 0.8, 5, 2.3, 1),
  M('estante', 15.6, -11, 0.8, 4.4, 2.3, 1),
  M('cajas', 19, -14.6, 1.5, 1.4, 1.7),
  M('cajas', 13, 1, 1.1, 1, 1.2),
  M('taquilla', 12.6, -9.6, 0.7, 0.9, 2.1, 1, { esc: 1 }),
  // pasillo trasero
  M('cubos', -10, -19.3, 1.8, 0.9, 1.2),
  M('taquilla', 8.6, -19.5, 0.9, 0.7, 2.1, 0, { esc: 1 }),
  M('cubos', 12, -16.7, 1.6, 0.8, 1.2, 2),
  M('taquilla', -6.6, -16.5, 0.9, 0.7, 2.1, 2, { esc: 1 }),
  // en Navidad, el abeto del escenario y el muñeco de nieve del fondo
  ...(esNavidad() ? [M('abeto', 3.35, -14.95, 1.3, 1.3, 2.9), M('nieve', -19.2, -16.85, 1, 1, 1.7)] : []),
];
// Escondites: dónde se mete el cuerpo y por dónde sale
export const ESCONDITES = MUEBLES.filter((m) => m.esc).map((m) => {
  const [dx, dz] = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ][m.g];
  return { t: m.t, x: m.x, z: m.z, sx: m.x + dx * (m.w / 2 + 0.55), sz: m.z + dz * (m.d / 2 + 0.55), r: Math.atan2(dx, dz) };
});
// Encargos: qué se arregla, dónde se pone la persona y hacia dónde queda la cosa
export const ENCARGOS = [
  { k: 'horno', s: 'cocina', x: 14, z: 14.4, t: 'Apaga el horno de la cocina' },
  { k: 'grifos', juego: 'presion', s: 'banos', x: -15, z: 6, t: 'Cierra los grifos de los baños' },
  {
    k: 'fusible',
    punto: true,
    s: 'trastero',
    x: -10.6,
    z: 15.2,
    t: 'Coge un fusible en el trastero',
    lleva: { k: 'fusible2', s: 'maquinas', x: 0, z: 3.2, t: 'Pon el fusible en el cuarto de máquinas' },
  },
  { k: 'cortinas', s: 'rincon', x: -14.4, z: -6.4, t: 'Echa la lona del barco en el Rincón Marino' },
  { k: 'focos', juego: 'ritmo', s: 'escenario', x: 5.4, z: -14.5, t: 'Calla el órgano del escenario' },
  {
    k: 'espejo',
    s: 'camerinos',
    x: -10.5,
    z: -11,
    t: 'Coge la cabeza de repuesto en los camerinos',
    lleva: { k: 'espejo2', s: 'taller', x: 9.6, z: -13, t: 'Deja la cabeza en el taller' },
  },
  { k: 'traje', juego: 'quieto', s: 'taller', x: 10.6, z: -14.6, t: 'Tapa el traje del taller' },
  { k: 'camara', punto: true, s: 'almacen', x: 19.1, z: -2, t: 'Baja el diferencial del almacén' },
  { k: 'cerrojo', juego: 'oido', s: 'trasero', x: 19.6, z: -18, t: 'Echa el cerrojo de la puerta de atrás' },
  {
    k: 'caja',
    juego: 'oido',
    s: 'comedor',
    x: 9,
    z: -2,
    t: 'Vacía la caja del comedor',
    lleva: { k: 'caja2', s: 'oficina', x: -2.5, z: 14.7, t: 'Guarda el dinero en la oficina' },
  },
];
export const BOTELLAS = [
  [13, 8.2],
  [18.8, 7],
  [-13, 15.1],
  [9.1, -4],
  [17.6, -1],
  [-9, -11],
  [6.4, -18.9],
  [2, 15],
].map(([x, z]) => ({ x, z }));
export const GENERADOR = { x: 0, z: 2.6 };
export const LAVABO = { x: -14.9, z: 7.9 };
export const MESA = { x: 0, z: 14.3 };
export const INICIO = { x: -1.4, z: 13, r: Math.PI / 2 };
// Puntos de ronda: uno o más por sala, siempre pisables
export const RONDA = [
  [-6, 6],
  [-6, 14],
  [6, 6],
  [6, 13.8],
  [-10.6, 13.6],
  [-13, 6],
  [0, 6],
  [11, 12],
  [17, 6],
  [11, 6],
  [-4.2, -4.4],
  [0.8, -4.4],
  [6.2, -4],
  [-12.6, -4],
  [-13, -1],
  [1, -13],
  [-15, -13.4],
  [-8.6, -13.2],
  [10, -13],
  [13.9, -5],
  [17.6, -8],
  [17, -13.6],
  [-16, -18],
  [0, -18],
  [15, -18],
];
// Cámaras del monitor: posición y a dónde miran
export const CAMARAS = [
  { s: 'escenario', n: 'Escenario', p: [7.4, 3, -10.6], a: [-1, 1, -14.5] },
  { s: 'comedor', n: 'Comedor', p: [11.5, 3, 1.5], a: [-2, 0.6, -5] },
  { s: 'rincon', n: 'Rincón Marino', p: [-10.5, 3, 1.5], a: [-17, 0.8, -6] },
  { s: 'pasI', n: 'Pasillo izquierdo', p: [-4.5, 3, 2.6], a: [-6.4, 0.9, 11] },
  { s: 'trastero', n: 'Trastero', p: [-8.5, 3, 15.5], a: [-14, 0.6, 11.4] },
  { s: 'pasD', n: 'Pasillo derecho', p: [4.5, 3, 2.6], a: [6.4, 0.9, 11] },
  { s: 'cocina', n: 'Cocina', p: [19.4, 3, 2.7], a: [11, 0.7, 11] },
  { s: 'trasero', n: 'Pasillo trasero', p: [19.5, 3, -16.5], a: [4, 0.7, -18.4] },
];

// ---------- choques ----------
const rec = ([x, z, w, d], h) => ({ x, z, w: w / 2, d: d / 2, h });
export const MUROS = TRAMOS.map((t) => rec(t, 9));
export const BLOQUES = [...MUROS, ...MUEBLES.map((m) => rec([m.x, m.z, m.w, m.d], m.h))];
const ALTOS = BLOQUES.filter((b) => b.h > 1.55);
const HOJA = { L: rec([-4, 13, 0.24, 1.8], 9), R: rec([4, 13, 0.24, 1.8], 9) };
// Empuja un círculo fuera de todo lo que toca
export function choca(p, r, cerr = {}) {
  let toca = false;
  const uno = (b) => {
    const dx = p.x - b.x,
      dz = p.z - b.z,
      ex = b.w + r - Math.abs(dx),
      ez = b.d + r - Math.abs(dz);
    if (ex <= 0 || ez <= 0) return;
    const qx = Math.max(Math.abs(dx) - b.w, 0),
      qz = Math.max(Math.abs(dz) - b.d, 0);
    if (qx && qz) {
      const l = Math.hypot(qx, qz);
      if (l >= r) return;
      p.x += (Math.sign(dx) * qx * (r - l)) / l;
      p.z += (Math.sign(dz) * qz * (r - l)) / l;
    } else if (ex < ez) p.x += (Math.sign(dx) || 1) * ex;
    else p.z += (Math.sign(dz) || 1) * ez;
    toca = true;
  };
  for (let i = 0; i < 2; i++) {
    for (const b of BLOQUES) uno(b);
    for (const s of ['L', 'R']) if (cerr[s]) uno(HOJA[s]);
  }
  return toca;
}
// ¿Se ve de un punto a otro? Solo tapan las paredes, las puertas cerradas y los muebles altos
export function vista(ax, az, bx, bz, cerr = {}) {
  const dx = bx - ax,
    dz = bz - az,
    corta = (b) => {
      let t0 = 0,
        t1 = 1;
      for (const [o, d, c, s] of [
        [ax, dx, b.x, b.w],
        [az, dz, b.z, b.d],
      ]) {
        if (Math.abs(d) < 1e-9) {
          if (Math.abs(o - c) > s) return false;
          continue;
        }
        const u = (c - s - o) / d,
          v = (c + s - o) / d;
        t0 = Math.max(t0, Math.min(u, v));
        t1 = Math.min(t1, Math.max(u, v));
        if (t0 > t1) return false;
      }
      return true;
    };
  for (const b of ALTOS) if (corta(b)) return false;
  for (const s of ['L', 'R']) if (cerr[s] && corta(HOJA[s])) return false;
  return true;
}
// ---------- caminos ----------
const C = 0.5,
  X0 = -20,
  Z0 = -20,
  W = 80,
  H = 72;
const LIBRE = new Uint8Array(W * H),
  HOLGA = new Uint8Array(W * H); // lejos de esquinas: se prefiere
const cen = (i) => [X0 + ((i % W) + 0.5) * C, Z0 + (Math.floor(i / W) + 0.5) * C];
const cabe = (x, z, r) => {
  if (!sala(x, z)) return false;
  for (const b of BLOQUES) {
    const qx = Math.max(Math.abs(x - b.x) - b.w, 0),
      qz = Math.max(Math.abs(z - b.z) - b.d, 0);
    if (qx * qx + qz * qz < r * r) return false;
  }
  return true;
};
for (let i = 0; i < W * H; i++) {
  const [x, z] = cen(i);
  LIBRE[i] = cabe(x, z, 0.42) ? 1 : 0;
  HOLGA[i] = cabe(x, z, 0.75) ? 1 : 0;
}
const celda = (x, z) => {
  const a = Math.floor((x - X0) / C),
    b = Math.floor((z - Z0) / C);
  if (a >= 0 && b >= 0 && a < W && b < H && LIBRE[b * W + a]) return b * W + a;
  let m = -1,
    q = 1e9;
  for (let j = b - 4; j <= b + 4; j++)
    for (let i = a - 4; i <= a + 4; i++) {
      if (i < 0 || j < 0 || i >= W || j >= H || !LIBRE[j * W + i]) continue;
      const [cx, cz] = cen(j * W + i),
        d = (cx - x) ** 2 + (cz - z) ** 2 + (vista(x, z, cx, cz) ? 0 : 50);
      if (d < q) ((q = d), (m = j * W + i));
    }
  return m;
};
const VEC = [
  [1, 0, 1],
  [-1, 0, 1],
  [0, 1, 1],
  [0, -1, 1],
  [1, 1, 1.414],
  [1, -1, 1.414],
  [-1, 1, 1.414],
  [-1, -1, 1.414],
];
// Camino más corto, ya alisado: lista de puntos hasta el destino, o null si no hay
export function camino(ax, az, bx, bz) {
  const a = celda(ax, az),
    b = celda(bx, bz);
  if (a < 0 || b < 0) return null;
  const g = new Float32Array(W * H).fill(1e9),
    de = new Int32Array(W * H).fill(-1),
    F = [];
  const [tx, tz] = cen(b),
    h = (i) => {
      const [x, z] = cen(i);
      return Math.hypot(x - tx, z - tz) / C;
    };
  const mete = (i, f) => {
    let n = F.length;
    F.push([f, i]);
    while (n) {
      const p = (n - 1) >> 1;
      if (F[p][0] <= f) break;
      [F[n], F[p]] = [F[p], F[n]];
      n = p;
    }
  };
  const saca = () => {
    const r = F[0],
      u = F.pop();
    if (F.length) {
      F[0] = u;
      let n = 0;
      for (;;) {
        let m = n;
        for (const c of [2 * n + 1, 2 * n + 2]) if (c < F.length && F[c][0] < F[m][0]) m = c;
        if (m === n) break;
        [F[n], F[m]] = [F[m], F[n]];
        n = m;
      }
    }
    return r[1];
  };
  g[a] = 0;
  mete(a, h(a));
  const hecho = new Uint8Array(W * H);
  while (F.length) {
    const i = saca();
    if (hecho[i]) continue;
    hecho[i] = 1;
    if (i === b) break;
    const x = i % W,
      y = (i / W) | 0;
    for (const [dx, dy, c] of VEC) {
      const X = x + dx,
        Y = y + dy,
        j = Y * W + X;
      if (X < 0 || Y < 0 || X >= W || Y >= H || !LIBRE[j]) continue;
      if (dx && dy && (!LIBRE[y * W + X] || !LIBRE[Y * W + x])) continue;
      const n = g[i] + c * (HOLGA[j] ? 1 : 1.7);
      if (n < g[j]) {
        g[j] = n;
        de[j] = i;
        mete(j, n + h(j));
      }
    }
  }
  if (g[b] > 1e8) return null;
  const P = [];
  for (let i = b; i >= 0; i = de[i]) P.push(cen(i));
  P.reverse();
  // se quitan los puntos que sobran: de recta en recta mientras el cuerpo quepa
  const R = [];
  let i = 0;
  while (i < P.length - 1) {
    let j = i + 1;
    while (j + 1 < P.length && j - i < 24 && recto(P[i], P[j + 1])) j++;
    R.push(P[j]);
    i = j;
  }
  R.largo = g[b] * C;
  return R.length ? R : Object.assign([[bx, bz]], { largo: 0.1 });
}
const ESQ = [
  [0, 0],
  [1, 0],
  [0, 1],
  [1, 1],
];
function recto(a, b) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n = Math.ceil(l / 0.25);
  for (let k = 1; k < n; k++) {
    const x = a[0] + ((b[0] - a[0]) * k) / n,
      z = a[1] + ((b[1] - a[1]) * k) / n;
    // basta con mirar las cuatro casillas de alrededor
    const u = (x - X0) / C - 0.5,
      v = (z - Z0) / C - 0.5,
      i = Math.floor(u),
      j = Math.floor(v);
    for (const [q, r] of ESQ) if (Math.abs(u - i - q) < 0.86 && Math.abs(v - j - r) < 0.86 && !LIBRE[(j + r) * W + i + q]) return false;
  }
  return true;
}
export const pisable = (x, z, r = 0.3) => !!cabe(x, z, r);
