// Lo que queda tirado por el local: sillas volcadas, techo caído, brazos sin dueño, un triciclo. No estorba el paso: es solo decorado.
import * as THREE from 'three';
import { Piezas, T } from '../abierto/escena.js';
import { ALTO } from './plano.js';
const { sin, cos, PI } = Math;
// barra entre dos puntos
export const palo = (P, a, b, r, t, c, o = {}) => {
  const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
    g = new THREE.CylinderGeometry(o.r2 ?? r, r, v.length(), o.n || 8);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()));
  P.mete(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, t, c, { k: o.k || 0, ex: o.ex || 0 });
};
export const cable = (P, L, r, c) => {
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L.map((p) => new THREE.Vector3(...p))), L.length * 6, r, 6);
  P.mete(g, 0, 0, 0, T.goma, c);
};
export const COSA = {
  silla(P) {
    // volcada de lado
    P.caja(0, 0.2, 0, 0.05, 0.42, 0.42, T.tablas, '#6a3a22');
    P.caja(0.24, 0.2, -0.2, 0.46, 0.42, 0.04, T.tablas, '#6a3a22', { ry: 0.06 });
    for (const a of [0.24, 0.58])
      for (const b of [-0.17, 0.17]) palo(P, [-0.02, a, b], [-0.44, a + (b > 0 ? 0.02 : 0), b], 0.018, T.metal, '#5a5a5c');
  },
  pizza(P, R) {
    P.caja(0, 0, 0, 0.42, 0.045, 0.42, T.carton, '#a07a50', { r: 0 });
    P.caja(0, 0.03, -0.29, 0.42, 0.42, 0.012, T.carton, '#a8845a', { r: 0, rx: -0.5 });
    P.cil(0, 0.046, 0, 0.17, 0.014, T.pintura, '#8a5a1c', { n: 20 });
    P.cil(0, 0.056, 0, 0.145, 0.008, T.pintura, '#7a2a12', { n: 20 });
    for (let i = 0; i < 6; i++)
      P.cil(sin(i * 1.1) * 0.09, 0.063, cos(i * 1.1) * 0.09 * (R() * 0.5 + 0.6), 0.024, 0.005, T.liso, '#3a100a', { n: 9 });
  },
  papeles(P, R) {
    for (let i = 0; i < 9; i++)
      P.caja(
        (R() - 0.5) * 1.5,
        0.004 + i * 0.0015,
        (R() - 0.5) * 1.3,
        0.21,
        0.002,
        0.29,
        T.liso,
        ['#b8b09a', '#a49a80', '#8f8468'][i % 3],
        {
          ry: R() * 6,
          r: 0,
        },
      );
    P.esf(0.5, 0.05, 0.3, 0.055, T.liso, '#a89e88', { ico: 1, k: 0.4 });
  },
  fiesta(P, R) {
    for (let i = 0; i < 4; i++) {
      const a = R() * 6;
      P.mete(
        new THREE.ConeGeometry(0.085, 0.2, 14, 1, true),
        sin(a) * 0.4,
        0.08,
        cos(a) * 0.4,
        T.rayas,
        ['#8a1a16', '#a8862a', '#1c4a6a'][i % 3],
        {
          rz: PI / 2 - 0.4,
          ry: a * 3,
        },
      );
      P.cil(cos(a) * 0.6, 0.004 + i * 0.002, sin(a) * 0.5, 0.11, 0.012, T.liso, '#a8a294', { n: 18 });
    }
    for (let i = 0; i < 26; i++)
      P.caja((R() - 0.5) * 1.8, 0.004, (R() - 0.5) * 1.8, 0.03, 0.002, 0.018, T.liso, ['#8a2a20', '#a8862a', '#2a5a6a', '#6a3a6a'][i % 4], {
        ry: R() * 6,
        r: 0,
      });
  },
  brazo(P, R, c = '#4a3626') {
    // un brazo arrancado: felpa, el hueso de hierro asomando y los cables como tendones
    palo(P, [-0.34, 0.085, 0], [0.02, 0.085, 0.05], 0.085, T.felpa, c, { n: 14, r2: 0.075, k: 0.3 });
    P.esf(0.05, 0.08, 0.05, 0.08, T.felpa, c, { k: 0.3 });
    palo(P, [0.05, 0.08, 0.05], [0.3, 0.07, -0.1], 0.07, T.felpa, c, { n: 14, r2: 0.06, k: 0.6 });
    P.esf(0.36, 0.06, -0.13, 0.075, T.felpa, c, { s: [1, 0.65, 0.9], k: 0.2 });
    for (let i = 0; i < 4; i++) palo(P, [0.4, 0.06, -0.18 + i * 0.035], [0.5, 0.03, -0.24 + i * 0.05], 0.018, T.metal, '#5a5450');
    palo(P, [-0.34, 0.085, 0], [-0.47, 0.1, -0.02], 0.024, T.metal, '#6a645c');
    for (let i = 0; i < 4; i++)
      cable(
        P,
        [
          [-0.33, 0.09, (i - 1.5) * 0.03],
          [-0.46, 0.1 - i * 0.015, (i - 1.5) * 0.07],
          [-0.6 - R() * 0.12, 0.012, (i - 1.5) * 0.12],
        ],
        0.008,
        i % 2 ? '#5a0a08' : '#141012',
      );
    P.cil(-0.5, 0.002, 0, 0.2, 0.004, T.liso, '#1a0202', { s: [1.5, 1, 0.8], n: 20 });
  },
  cabeza(P, R, c = '#5a4a34') {
    // una cabeza sin terminar, en el suelo y mirando
    P.esf(0, 0.2, 0, 0.2, T.felpa, c, { s: [1, 0.96, 0.95], k: 0.4 });
    P.esf(0, 0.13, 0.17, 0.1, T.felpa, '#7a6a4c', { s: [1.15, 0.75, 0.9], k: 0.2 });
    P.esf(0, 0.17, 0.26, 0.03, T.liso, '#0a0505', { s: [1.4, 0.9, 0.8] });
    for (const a of [-1, 1]) {
      P.esf(a * 0.08, 0.25, 0.15, 0.052, T.vacio, '#000', { s: [1, 1.15, 0.7] });
      P.toro(a * 0.08, 0.25, 0.178, 0.046, 0.009, T.metal, '#3a3632', { n: 16 });
      P.esf(a * 0.17, 0.38, -0.02, 0.06, T.felpa, c, { s: [1, 1, 0.5] });
    }
    P.esf(0.08, 0.245, 0.17, 0.028, T.liso, '#c8c0a8');
    P.esf(0.085, 0.245, 0.195, 0.011, T.liso, '#050304');
    P.caja(0, 0.06, 0.2, 0.15, 0.035, 0.05, T.vacio, '#000', { r: 0 });
    for (let i = 0; i < 6; i++)
      P.caja(-0.06 + i * 0.024, 0.075, 0.225, 0.018, 0.024, 0.014, T.liso, i === 3 ? '#0a0505' : '#b8ac88', { r: 0 });
    for (const a of [-1, 0, 1])
      cable(
        P,
        [
          [a * 0.05, 0.04, -0.1],
          [a * 0.1, 0.03, -0.26],
          [a * 0.2 + 0.05, 0.012, -0.42],
        ],
        0.009,
        a ? '#5a0a08' : '#141012',
      );
  },
  techo(P, R) {
    // una placa menos: el hueco negro, los cables colgando y el yeso en el suelo
    P.caja(0, ALTO - 0.012, 0, 1.16, 0.02, 1.16, T.vacio, '#000', { r: 0 });
    for (const a of [-1, 1]) {
      P.caja(a * 0.59, ALTO - 0.05, 0, 0.03, 0.05, 1.2, T.metal, '#6a665e', { r: 0 });
      P.caja(0, ALTO - 0.05, a * 0.59, 1.2, 0.05, 0.03, T.metal, '#6a665e', { r: 0 });
    }
    for (let i = 0; i < 5; i++) {
      const x = (R() - 0.5) * 0.7,
        z = (R() - 0.5) * 0.7,
        l = 0.5 + R() * 0.8;
      cable(
        P,
        [
          [x, ALTO, z],
          [x + 0.06, ALTO - l * 0.5, z + 0.04],
          [x - 0.08 * (i % 2 ? 1 : -1), ALTO - l, z + (R() - 0.5) * 0.3],
        ],
        0.009,
        ['#141012', '#5a1410', '#8a7a2a'][i % 3],
      );
    }
    P.caja(0.25, 0.02, 0.1, 0.62, 0.025, 0.5, T.placa, '#6a6862', { ry: 0.5, rz: 0.03, r: 0 });
    P.caja(-0.4, 0.01, -0.2, 0.34, 0.025, 0.28, T.placa, '#6a6862', { ry: 1.2, r: 0 });
    for (let i = 0; i < 12; i++)
      P.esf((R() - 0.5) * 1.4, 0.012, (R() - 0.5) * 1.4, 0.014 + R() * 0.035, T.placa, '#7a766c', { ico: 1, k: 0.4 });
  },
  fregona(P) {
    P.cil(0, 0, 0, 0.15, 0.3, T.metal, '#6a5a1c', { r2: 0.19, n: 18, ab: true });
    P.cil(0, 0.2, 0, 0.16, 0.006, T.liso, '#1c0404', { n: 18 });
    P.toro(0, 0.3, 0, 0.19, 0.012, T.metal, '#7a6a2c', { rx: PI / 2, n: 20 });
    palo(P, [0.05, 0.1, 0], [0.34, 1.42, -0.22], 0.014, T.tablas, '#7a5a3a');
    for (let i = 0; i < 9; i++) palo(P, [0.05, 0.28, 0], [0.05 + sin(i * 0.7) * 0.1, 0.16, cos(i * 0.7) * 0.1], 0.016, T.tela, '#5a3a34');
  },
  triciclo(P) {
    const r = '#8a1a14';
    for (const [x, z, q] of [
      [0, 0.32, 0.17],
      [-0.19, -0.22, 0.1],
      [0.19, -0.22, 0.1],
    ]) {
      P.toro(x, q, z, q - 0.015, 0.02, T.goma, '#0c0a0a', { ry: PI / 2, n: 22 });
      for (let i = 0; i < 4; i++)
        palo(
          P,
          [x, q + sin(i * 0.785) * q * 0.9, z + cos(i * 0.785) * q * 0.9],
          [x, q - sin(i * 0.785) * q * 0.9, z - cos(i * 0.785) * q * 0.9],
          0.004,
          T.metal,
          '#8a857c',
        );
    }
    palo(P, [-0.19, 0.1, -0.22], [0.19, 0.1, -0.22], 0.012, T.metal, '#5a5650');
    palo(P, [0, 0.14, -0.22], [0, 0.36, 0.2], 0.02, T.metal, r);
    palo(P, [0, 0.17, 0.32], [0, 0.58, 0.2], 0.018, T.metal, r);
    palo(P, [-0.17, 0.56, 0.16], [0.17, 0.56, 0.16], 0.013, T.metal, '#8a857c');
    for (const a of [-1, 1]) {
      palo(P, [a * 0.17, 0.56, 0.16], [a * 0.24, 0.55, 0.11], 0.019, T.goma, '#a89a7a');
      for (let i = 0; i < 4; i++)
        palo(P, [a * 0.24, 0.55, 0.11], [a * (0.25 + i * 0.012), 0.36, 0.08 + i * 0.012], 0.003, T.tela, i % 2 ? '#a8862a' : '#8a1a16');
      P.caja(a * 0.07, 0.15, 0.32, 0.07, 0.02, 0.05, T.goma, '#141010', { r: 0 });
    }
    P.esf(0, 0.33, -0.14, 0.1, T.pintura, r, { s: [1, 0.4, 1.25] });
  },
  tele(P) {
    P.caja(0, 0, 0, 0.62, 0.5, 0.46, T.tablas, '#3a261a', { r: 0.03 });
    P.caja(-0.07, 0.07, 0.225, 0.42, 0.36, 0.02, T.liso, '#0a0a0c', { r: 0.02 });
    P.esf(-0.07, 0.25, 0.2, 0.2, T.luz, '#8ab0c0', { s: [0.95, 0.78, 0.22], ex: 0.5, n: 20 });
    for (let i = 0; i < 3; i++) P.cil(0.23, 0.36 - i * 0.1, 0.23, 0.025, 0.02, T.metal, '#8a857c', { rx: PI / 2, n: 12 });
    for (const a of [-1, 1]) palo(P, [0, 0.5, 0], [a * 0.22, 0.86, -0.05], 0.005, T.metal, '#8a857c');
    cable(
      P,
      [
        [0.2, 0.05, -0.23],
        [0.4, 0.012, -0.3],
        [0.66, 0.012, -0.1],
      ],
      0.009,
      '#0c0a0a',
    );
  },
  bolsas(P, R) {
    for (const [x, z, r] of [
      [0, 0, 0.3],
      [0.45, 0.08, 0.24],
      [0.16, 0.3, 0.2],
    ]) {
      P.esf(x, r * 0.75, z, r, T.goma, '#0c0c0e', { ico: 3, k: 0.22, s: [1, 0.86, 1] });
      P.mete(new THREE.ConeGeometry(0.05, 0.13, 7), x, r * 1.6, z, T.goma, '#0c0c0e', { rz: (R() - 0.5) * 0.7 });
    }
  },
  dibujos(P, R) {
    // ceras y cubos de letras en el suelo
    const L = ['#8a1a16', '#a8862a', '#1c4a6a', '#3a5a2a'];
    for (let i = 0; i < 7; i++)
      palo(
        P,
        [(R() - 0.5) * 0.9, 0.012, (R() - 0.5) * 0.7],
        [(R() - 0.5) * 0.9, 0.012, (R() - 0.5) * 0.7].map((v, j) => (j === 1 ? v : v * 0.9)),
        0.0005,
        T.liso,
        L[i % 4],
      );
    for (let i = 0; i < 6; i++) {
      const y = i < 4 ? 0 : (i - 3) * 0.09,
        x = i < 4 ? (R() - 0.5) * 0.9 : 0;
      P.caja(x, y, i < 4 ? (R() - 0.5) * 0.7 : 0, 0.09, 0.09, 0.09, T.pintura, L[i % 4], { ry: R() * 2, r: 0.008, k: R() });
    }
  },
};
// sala, cosa, x, z, giro
const SITIOS = [
  ['oficina', 'papeles', -2.4, 13.4, 0.4],
  ['oficina', 'bolsas', -3.3, 10.7, 0.3],
  ['pasI', 'triciclo', -4.75, 5.9, 0.5],
  ['pasI', 'techo', -6, 7.6, 0],
  ['pasD', 'silla', 7.3, 9.4, 0.9],
  ['pasD', 'papeles', 6.2, 12.4, 2],
  ['trastero', 'tele', -13.9, 10.55, 0.25],
  ['trastero', 'cabeza', -8.7, 15.4, -2.4, '#6a3a24'],
  ['trastero', 'papeles', -10.6, 13.6, 1],
  ['banos', 'fregona', -8.7, 7.5, 2],
  ['banos', 'techo', -12, 6, 0.3],
  ['maquinas', 'brazo', -2.2, 3.2, 0.7],
  ['maquinas', 'bolsas', 3.3, 8.6, -1.6],
  ['cocina', 'pizza', 11.1, 14.9, 0.5],
  ['cocina', 'pizza', 16.9, 6.1, 2.3],
  ['cocina', 'bolsas', 8.6, 3, 1.4],
  ['comedor', 'silla', 0.6, -4.2, 2.2],
  ['comedor', 'silla', 6, -4.6, 0.4],
  ['comedor', 'fiesta', -4.2, -4.4, 0],
  ['comedor', 'fiesta', 5.8, -8.4, 1.3],
  ['comedor', 'techo', 1, -8.4, 0],
  ['comedor', 'pizza', -9.3, -9.3, 0.7],
  ['rincon', 'brazo', -13.2, -8.9, 2.5, '#34505c'],
  ['rincon', 'silla', -12.2, -9.2, 1.9],
  ['rincon', 'fiesta', -14, -2, 0.6],
  ['rincon', 'dibujos', -19, -1.4, 0.4],
  ['escenario', 'cabeza', -2, -11.1, 0.2, '#7a5a20'],
  ['escenario', 'papeles', 4.6, -13.2, 0.9],
  ['camerinos', 'cabeza', -16.6, -15.4, 0.5, '#4a4452'],
  ['camerinos', 'brazo', -14.6, -10.7, 3.4, '#5a3a1c'],
  ['camerinos', 'papeles', -9.4, -12.4, 0],
  ['camerinos', 'techo', -17, -12.6, 0],
  ['taller', 'brazo', 8.7, -15.2, 0.9, '#5a4a6a'],
  ['taller', 'brazo', 8.9, -11.3, 2.2],
  ['almacen', 'triciclo', 19.1, 1, -2.4],
  ['almacen', 'bolsas', 12.8, -15.3, 0.6],
  ['almacen', 'dibujos', 17.6, -8.4, 1],
  ['trasero', 'techo', -4, -18, 0],
  ['trasero', 'silla', 3, -19.3, 1.1],
  ['trasero', 'fregona', 14.6, -19.4, 0.2],
];
export function restos(zona, R) {
  for (const [s, k, x, z, r, c] of SITIOS) {
    const P = zona(s);
    P.en(x, 0, z, r, () => COSA[k](P, R, c));
  }
}
// ---------- el peluche ----------
// Un oso de trapo sentado contra la pared. No hace nada. Pero cuando dejas de mirarlo cambia de sitio, y siempre te está mirando.
export function peluche(mat) {
  const P = new Piezas(),
    c = '#54402a';
  P.esf(0, 0.15, 0, 0.12, T.felpa, c, { s: [1, 1.15, 0.9], k: 0.2 });
  P.esf(0, 0.14, 0.075, 0.075, T.tela, '#8a7a5c', { s: [1, 1.2, 0.5] });
  for (const a of [-1, 1]) {
    P.esf(a * 0.09, 0.05, 0.13, 0.05, T.felpa, c, { s: [0.9, 0.85, 1.7], k: 0.5 });
    P.esf(a * 0.1, 0.055, 0.215, 0.04, T.tela, '#8a7a5c', { s: [1, 1.1, 0.4] });
    P.esf(a * 0.13, 0.17, 0.035, 0.042, T.felpa, c, { s: [0.85, 1.8, 0.9], rz: a * 0.45, k: 0.7 });
  }
  // el pecho descosido, con hilo rojo
  for (let i = 0; i < 5; i++)
    P.caja(0.01, 0.09 + i * 0.026, 0.112, 0.036, 0.005, 0.006, T.liso, '#7a0c08', { rz: i % 2 ? 0.4 : -0.4, r: 0 });
  const H = new Piezas();
  H.esf(0, 0, 0, 0.115, T.felpa, c, { s: [1.05, 0.95, 0.95], k: 0.3 });
  H.esf(0, -0.03, 0.09, 0.055, T.felpa, '#8a7452', { s: [1.1, 0.8, 0.9] });
  H.esf(0, -0.008, 0.142, 0.016, T.liso, '#0a0505', { s: [1.3, 0.9, 0.8] });
  for (const a of [-1, 1]) {
    H.esf(a * 0.085, 0.09, 0, 0.042, T.felpa, c, { s: [1, 1, 0.5], k: 0.8 });
    // dos botones; al izquierdo le falta la mitad
    H.cil(a * 0.045, 0.02 - 0.003, 0.096, 0.021, 0.008, T.liso, a > 0 ? '#0c0a0c' : '#b8b0a0', { rx: PI / 2 - 0.15, n: 14 });
    H.toro(a * 0.045, 0.024, 0.104, 0.02, 0.0035, T.liso, '#2a2422', { n: 14 });
  }
  for (let i = 0; i < 7; i++)
    H.caja(-0.036 + i * 0.012, -0.066 + Math.abs(i - 3) * 0.004, 0.123 - Math.abs(i - 3) * 0.004, 0.003, 0.014, 0.004, T.liso, '#7a0c08', {
      r: 0,
    });
  const g = new THREE.Group(),
    m = P.malla(mat),
    h = H.malla(mat);
  // la felpa se dibuja según el tamaño de la pieza: hecha en grande y encogida, el pelo sale fino
  for (const q of [m, h]) q.geometry.scale(5, 5, 5);
  h.position.set(0, 1.8, 0.075);
  g.add(m, h);
  g.scale.setScalar(0.27);
  g.cabeza = h;
  return g;
}
