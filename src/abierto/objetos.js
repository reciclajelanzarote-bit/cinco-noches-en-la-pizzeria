// Las cosas que se cogen, se lanzan, se cruzan o estorban en cada juego.
import * as THREE from 'three';
import { Piezas, T } from './escena.js';
const { PI, sin, cos } = Math;
const pz = (f) => (P) => (f(P), P);
export const COSA = {
  // disfraces
  caja: pz((P) => {
    P.caja(0, 0, 0, 0.95, 0.9, 0.95, T.tablas, '#a8743c', { k: 0.3 });
    for (const a of [-1, 1]) for (const b of [-1, 1]) P.caja(a * 0.45, 0, b * 0.45, 0.12, 0.94, 0.12, T.tablas, '#7a4f26', { k: 0.6 });
  }),
  barril: pz((P) => {
    P.cil(0, 0, 0, 0.4, 1.05, T.chapa, '#3f7fae', { n: 26, k: 0.2 });
    for (const y of [0.05, 0.5, 0.98]) P.toro(0, y, 0, 0.41, 0.035, T.metal, '#9aa3ad', { rx: PI / 2 });
  }),
  cono: pz((P) => {
    P.caja(0, 0, 0, 0.62, 0.07, 0.62, T.goma, '#1d1d20');
    P.cil(0, 0.06, 0, 0.24, 0.8, T.rayas, '#ff6a1a', { r2: 0.04, n: 22 });
  }),
  // papelera del comedor
  lapida: pz((P) => {
    P.caja(0, 0, 0, 0.62, 0.85, 0.62, T.tablas, '#5a3420', { k: 0.4 });
    P.caja(0, 0.85, 0, 0.7, 0.16, 0.7, T.pintura, '#8a1c18', { r: 0.05, k: 0.2 });
    P.caja(0, 0.62, 0.32, 0.4, 0.18, 0.02, T.liso, '#0a0808', { r: 0 });
  }),
  heno: pz((P) => {
    P.caja(0, 0, 0, 1.25, 0.8, 0.8, T.carton, '#9a7648', { k: 0.5, r: 0.02 });
    P.caja(0, 0.005, 0, 1.26, 0.8, 0.1, T.pintura, '#b8a070', { k: 0.1, r: 0 });
    P.caja(0.3, 0.3, 0.405, 0.35, 0.22, 0.01, T.liso, '#7a1a14', { r: 0 });
  }),
  neumaticos: pz((P) =>
    [0.14, 0.42, 0.7].forEach((y, i) =>
      P.toro(sin(i * 2) * 0.05, y, cos(i * 2) * 0.05, 0.34, 0.15, T.goma, '#1b1b1f', { rx: PI / 2, n: 26 }),
    ),
  ),
  // planta de plástico de la entrada
  arbolito: pz((P) => {
    P.cil(0, 0, 0, 0.2, 0.4, T.pintura, '#7a3a24', { r2: 0.28, n: 18, k: 0.3 });
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4,
        q = 0.35 + (i % 4) * 0.13;
      P.esf(sin(a) * q * 0.6, 0.55 + (i % 5) * 0.2, cos(a) * q * 0.6, 0.3, T.pintura, i % 2 ? '#2c5a34' : '#3a6a34', {
        s: [0.28, 0.12, 1],
        ry: a,
        rx: -0.7,
        k: 0.3,
        n: 10,
        n2: 6,
      });
    }
  }),
  mesa: pz((P) => {
    P.cil(0, 0.72, 0, 0.6, 0.07, T.rayas, '#b3221c', { n: 28 });
    P.cil(0, 0, 0, 0.06, 0.72, T.metal, '#777c86', { n: 10 });
    P.cil(0, 0, 0, 0.32, 0.05, T.metal, '#555a63');
  }),
  // reparto
  pizza: pz((P) => {
    P.caja(0, 0, 0, 0.5, 0.07, 0.5, T.pintura, '#efe2c4', { r: 0.015, k: 0.2 });
    P.cil(0, 0.068, 0, 0.17, 0.012, T.liso, '#d02b1c', { n: 24 });
  }),
  // chatarra pequeña
  s0: pz((P) => {
    P.toro(0, 0.3, 0, 0.22, 0.09, T.metal, '#d2a24a', { n: 20 });
    for (let i = 0; i < 9; i++)
      P.caja(sin((i / 9) * PI * 2) * 0.33, 0.24 + cos((i / 9) * PI * 2) * 0.33, 0, 0.12, 0.12, 0.14, T.metal, '#d2a24a', {
        rz: -(i / 9) * PI * 2,
      });
  }),
  s1: pz((P) => {
    P.cil(0, 0, 0, 0.2, 0.4, T.chapa, '#b8372c', { n: 18 });
    P.esf(0, 0.55, 0, 0.13, T.luz, '#ff5a3a', { ex: 2.5 });
  }),
  s2: pz((P) => {
    P.cil(0, 0.1, 0, 0.09, 0.62, T.metal, '#aab2bd', { rz: PI / 2 - 0.3, n: 12 });
    P.esf(-0.3, 0.2, 0, 0.16, T.metal, '#8f97a3');
    P.esf(0.3, 0.42, 0, 0.13, T.metal, '#8f97a3');
  }),
  s3: pz((P) => {
    P.caja(0, 0, 0, 0.55, 0.42, 0.4, T.chapa, '#3f8a6a', { k: 0.7 });
    P.cil(0.14, 0.42, 0, 0.02, 0.4, T.metal, '#ddd', { n: 6 });
    P.cil(-0.12, 0.15, 0.2, 0.12, 0.03, T.luz, '#ffd45a', { rx: PI / 2, ex: 1.8 });
  }),
  s4: pz((P) => {
    P.esf(0, 0.24, 0, 0.24, T.liso, '#f2ede0');
    P.cil(0, 0.24, 0.2, 0.1, 0.05, T.liso, '#1a1a1a', { rx: PI / 2 });
  }),
  g0: pz((P) => {
    P.caja(0, 0, 0, 1.0, 1.25, 0.8, T.chapa, '#d6cfbd', { k: 0.1, r: 0.1 });
    P.caja(0.4, 0.35, 0.44, 0.06, 0.6, 0.06, T.metal, '#aaa');
  }),
  g1: pz((P) => {
    P.esf(0, 0.6, 0, 0.6, T.pintura, '#6a4a2c', { s: [1, 0.95, 0.9] });
    for (const a of [-1, 1]) {
      P.esf(a * 0.42, 1.12, 0, 0.2, T.pintura, '#6a4a2c');
      P.esf(a * 0.22, 0.75, 0.5, 0.1, T.luz, '#ff3a1a', { ex: 2.4 });
    }
    P.esf(0, 0.45, 0.45, 0.24, T.pintura, '#c79a62');
  }),
  g2: pz((P) => {
    P.caja(0, 0, 0, 1.3, 0.75, 0.75, T.chapa, '#4a5058', { k: 0.9 });
    for (let i = 0; i < 3; i++) P.cil(-0.4 + i * 0.4, 0.7, 0, 0.12, 0.35, T.metal, '#b06a3a', { n: 12 });
  }),
  corona: pz((P) => {
    P.cil(0, 0, 0, 0.23, 0.12, T.metal, '#ffc93a', { n: 26, ab: 1, r2: 0.25 });
    P.toro(0, 0.02, 0, 0.23, 0.028, T.luz, '#ffcf3a', { rx: PI / 2, ex: 1.4 });
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * PI * 2;
      P.mete(new THREE.ConeGeometry(0.08, 0.2, 6), sin(a) * 0.245, 0.2, cos(a) * 0.245, T.metal, '#ffc93a');
      P.esf(sin(a) * 0.25, 0.32, cos(a) * 0.25, 0.034, T.luz, ['#ff5a4a', '#5fe0ff', '#8fff6a'][i % 3], { ex: 2.4, n: 8, n2: 6 });
    }
  }),
  // la cara arrancada de uno de ellos: felpa podrida, hueso a la vista y cables colgando
  careta: pz((P) => {
    P.esf(0, 0, 0.02, 0.27, T.felpa, '#4a3426', { s: [1, 1.15, 0.8] });
    P.esf(0.09, -0.02, 0.06, 0.24, T.metal, '#3a3632', { s: [0.8, 0.9, 0.8] });
    P.esf(0, -0.1, 0.13, 0.16, T.felpa, '#6a5038', { s: [1.1, 0.7, 0.9] });
    P.esf(-0.15, 0.12, 0.15, 0.09, T.liso, '#4a0a08', { s: [1, 0.8, 0.5] });
    for (let i = 0; i < 5; i++)
      P.cil(-0.16 + i * 0.075, -0.4, 0.02, 0.011, 0.18 + (i % 3) * 0.07, T.goma, ['#5a100c', '#1a1a1c', '#6a5a20'][i % 3], { n: 5 });
    for (const a of [-1, 1]) {
      P.esf(a * 0.1, 0.05, 0.19, 0.075, T.liso, '#0a0505');
      P.esf(a * 0.1, 0.05, 0.225, 0.024, T.luz, '#ff2410', { ex: 2.6 });
      P.mete(new THREE.ConeGeometry(0.06, 0.26, 8), a * 0.17, 0.33, 0, T.liso, '#2c2018', { rz: -a * 0.4 });
    }
    for (let i = -3; i <= 3; i++)
      P.mete(new THREE.ConeGeometry(0.028, 0.09, 5), i * 0.045, -0.13 + Math.abs(i) * 0.012, 0.24, T.liso, '#9a8458', { rx: PI });
    P.cil(0, 0.28, 0, 0.012, 0.22, T.paja, '#caa', { n: 6 });
  }),
  bombilla: pz((P) => P.esf(0, 0, 0, 0.055, T.luz, '#ffe9c0', { ex: 8, n: 10, n2: 8 })),
  luciernaga: pz((P) => {
    P.esf(0, 0, 0, 0.13, T.luz, '#c8ff5a', { ex: 7, n: 12, n2: 8 });
    P.esf(0, 0.1, 0.12, 0.09, T.liso, '#2a2016', { n: 10, n2: 8 });
    for (const a of [-1, 1]) P.esf(a * 0.17, 0.13, 0, 0.13, T.luz, '#e8ffd0', { ex: 1.2, n: 10, n2: 6, s: [1.3, 0.12, 0.7] });
  }),
  // caja de música vieja: madera, flejes, manivela y algo que mira por la rendija
  sorpresa: pz((P) => {
    P.caja(0, -0.42, 0, 0.92, 0.58, 0.74, T.tablas, '#3a2014', { r: 0.03, k: 0.6 });
    P.caja(0, 0.24, -0.06, 0.96, 0.16, 0.78, T.tablas, '#2c170e', { r: 0.04, rx: -0.16 });
    for (const a of [-0.3, 0.3]) P.caja(a, -0.43, 0, 0.08, 0.61, 0.77, T.metal, '#6a5a3a', { r: 0.01 });
    P.caja(0, 0.165, 0.2, 0.8, 0.05, 0.34, T.luz, '#ff5a20', { ex: 1.6, r: 0 });
    for (const a of [-0.13, 0.13]) P.esf(a, 0.2, 0.365, 0.04, T.luz, '#ffe0b0', { ex: 4, n: 8, n2: 6 });
    P.cil(0.46, -0.15, 0, 0.03, 0.2, T.metal, '#8a7a58', { rz: -PI / 2, n: 8 });
    P.caja(0.65, -0.17, 0, 0.04, 0.26, 0.05, T.metal, '#8a7a58');
    P.esf(0.7, 0.1, 0, 0.06, T.pintura, '#5a1410', { n: 10, n2: 8 });
  }),
  cuna: pz((P) => {
    const s = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.62, 0.2), new THREE.Vector2(0.62, -0.2)]);
    P.mete(
      new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }),
      -0.35,
      0,
      0,
      T.luz,
      '#ffb81e',
      { rx: -PI / 2, ex: 0.9 },
    );
    for (const [x, z] of [
      [0.05, 0.02],
      [0.17, -0.09],
      [0.2, 0.1],
    ])
      P.esf(x, 0.31, z, 0.05, T.liso, '#c77d08');
  }),
  granada: pz((P) => {
    P.esf(0, 0, 0, 0.15, T.pintura, '#ff5a2a', { s: [1, 1.15, 1] });
    P.toro(0, 0, 0, 0.152, 0.02, T.luz, '#ffe25a', { rx: PI / 2, ex: 3 });
    P.cil(0, 0.14, 0, 0.05, 0.08, T.metal, '#ddd', { n: 10 });
  }),
  bate: pz((P) => {
    const g = new THREE.LatheGeometry(
      [
        [0, 0],
        [0.035, 0],
        [0.036, 0.03],
        [0.018, 0.06],
        [0.018, 0.32],
        [0.03, 0.5],
        [0.052, 0.72],
        [0.055, 0.9],
        [0.045, 0.97],
        [0, 0.985],
      ].map((v) => new THREE.Vector2(...v)),
      18,
    );
    P.mete(g, 0, -0.1, 0, T.tablas, '#d9a45c', { k: 0.4 });
    P.cil(0, -0.05, 0, 0.0215, 0.25, T.goma, '#b3221c', { n: 12 });
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4;
      P.mete(new THREE.ConeGeometry(0.008, 0.07, 5), sin(a) * 0.06, 0.6 + i * 0.035, cos(a) * 0.06, T.metal, '#cfd4da', {
        rx: PI / 2,
        ry: a,
      });
    }
  }),
  // bola de restos prensados: chapas, trapos y caras de muñecos viejos cosidos con cable
  bola: pz((P) => {
    P.esf(0, 0, 0, 1.06, T.chapa, '#4a2e22', { n: 30, n2: 22 });
    const C = ['#5a3420', '#6a5a44', '#3a3e42', '#6a1a14', '#7a6a50', '#2c2420'];
    for (let i = 0; i < 26; i++) {
      const u = 1 - (2 * (i + 0.5)) / 26,
        a = i * 2.39996,
        r = Math.sqrt(1 - u * u),
        q = 0.3 + ((i * 7) % 5) * 0.04;
      P.esf(cos(a) * r * 0.9, u * 0.9, sin(a) * r * 0.9, q, i % 3 ? T.pintura : T.chapa, C[i % 6], { n: 14, n2: 10, k: 0.8 });
      if (i % 4 === 1)
        for (const s of [-1, 1]) {
          const b = a + s * 0.13;
          P.esf(cos(b) * r * 1.17, u * 1.17 + 0.05, sin(b) * r * 1.17, 0.055, T.luz, i % 8 === 1 ? '#ff3a1c' : '#ffd8a0', {
            ex: 3,
            n: 8,
            n2: 6,
          });
        }
    }
    for (const [x, z] of [
      [0.4, 0.2],
      [1.5, 0.9],
      [0.9, 2.1],
    ])
      P.toro(0, 0, 0, 1.16, 0.045, T.metal, '#77706a', { rx: x, rz: z, n: 40 });
  }),
  // viga de matadero: hierro oxidado, cuchillas a los lados y ganchos colgando
  brazo: pz((P) => {
    P.caja(0, 0.05, 0, 0.42, 0.42, 19.2, T.chapa, '#5a3a2a', { r: 0.04, k: 0.8 });
    P.caja(0, 0.45, 0, 0.12, 0.05, 19.2, T.luz, '#ff2a14', { ex: 1.8 });
    for (let i = -11; i <= 11; i++) {
      if (!i) continue;
      const z = i * 0.82;
      for (const a of [-1, 1])
        P.mete(new THREE.ConeGeometry(0.17, 0.5, 4), a * 0.38, 0.26, z, T.metal, i % 3 ? '#a8aaa8' : '#6a1a12', {
          rz: (-a * PI) / 2,
          ry: 0,
        });
    }
    P.cil(0, -0.3, 0, 0.62, 1.7, T.chapa, '#4a2c22', { n: 20, k: 0.7 });
    P.toro(0, 1.2, 0, 0.62, 0.1, T.luz, '#ff2a14', { rx: PI / 2, ex: 1.6 });
  }),
  // puerta de la carrera: dos postes de obra, travesaño torcido y bombillas rojas
  arco: pz((P) => {
    for (const a of [-1, 1]) {
      P.caja(a * 2.3, 0, 0, 0.24, 3.1, 0.24, T.tablas, '#3a2418', { k: 0.6, rz: a * 0.02 });
      P.caja(a * 2.3, 0, 0, 0.5, 0.14, 0.7, T.metal, '#3a3e42');
      P.esf(a * 2.3, 3.2, 0, 0.16, T.luz, '#ff3018', { ex: 5, n: 12, n2: 8 });
    }
    P.caja(0, 2.85, 0, 4.9, 0.26, 0.2, T.tablas, '#2e1b12', { rz: 0.03 });
    for (let i = -4; i <= 4; i++)
      P.esf(i * 0.48, 2.72 - (16 - i * i) * 0.018, 0.12, 0.07, T.luz, i % 3 ? '#ffb060' : '#3a2010', { ex: 5, n: 10, n2: 6 });
  }),
  // trituradora de chatarra: tolva abierta con dos rodillos de dientes
  camionC: pz((P) => {
    P.caja(0, 0, 0, 2.6, 1, 2.2, T.chapa, '#a85a1e', { k: 0.4 });
    for (const a of [-1, 1]) {
      P.caja(a * 1.35, 0.95, 0, 0.12, 0.9, 2.3, T.chapa, '#c8741e', { rz: -a * 0.35, k: 0.3 });
      P.caja(0, 0.95, a * 1.15, 2.6, 0.9, 0.12, T.chapa, '#c8741e', { rx: a * 0.35, k: 0.6 });
      P.cil(a * 0.45, 1.05 - 1.1, 0, 0.36, 2.1, T.metal, '#6a6e72', { rx: PI / 2, n: 14 });
      for (let i = 0; i < 8; i++) P.toro(a * 0.45, 1.02, -0.85 + i * 0.24, 0.38, 0.05, T.metal, '#8a2018', { n: 8 });
    }
    for (let i = 0; i < 8; i++)
      P.caja(-1.14 + i * 0.32, 0.1, 1.12, 0.17, 0.3, 0.03, T.liso, i % 2 ? '#c8a02a' : '#141414', { r: 0, rz: 0.4 });
    P.esf(1.05, 1.95, -1.1, 0.12, T.luz, '#ff3a20', { ex: 4, n: 10, n2: 8 });
  }),
  averia: pz((P) => {
    P.caja(0.02, 0.86, 0, 0.3, 0.7, 0.54, T.pintura, '#5a4a1a', { k: 0.8 });
    P.caja(-0.24, 0.9, 0.34, 0.05, 0.64, 0.5, T.pintura, '#8a7a2a', { ry: 0.6, k: 0.6 });
    for (let i = 0; i < 4; i++)
      P.cil(-0.15, 0.96 + i * 0.13, -0.12 + (i % 2) * 0.2, 0.02, 0.2, T.goma, i % 2 ? '#a02018' : '#1a1a1c', { rz: 1 + i, n: 6 });
    P.esf(-0.14, 1.5, 0, 0.07, T.luz, '#ff3a20', { ex: 5, n: 10, n2: 8 });
  }),
  placa: pz((P) => {
    P.cil(0, 0, 0, 0.85, 0.07, T.metal, '#3a3e42', { n: 32 });
    P.cil(0, 0.06, 0, 0.68, 0.04, T.rayas, '#2f8a4a', { n: 28 });
    P.toro(0, 0.08, 0, 0.76, 0.05, T.luz, '#5affa0', { rx: PI / 2, ex: 2 });
  }),
  losa: pz((P) => P.caja(0, 0, 0, 1, 1, 1, T.liso, '#ffffff', { r: 0 })),
};
// La muñeca del pasillo: cuatro metros de cabeza que se gira
export function muneca(mat) {
  const g = new THREE.Group(),
    b = new Piezas(),
    c = new Piezas();
  b.cil(0, 0, 0, 1.35, 2.6, T.pintura, '#5a1410', { r2: 0.35, n: 36 });
  b.toro(0, 0.12, 0, 1.33, 0.12, T.liso, '#8f8674', { rx: PI / 2, n: 40 });
  for (const a of [-1, 1]) {
    b.cil(a * 0.62, 1.05, 0.1, 0.13, 1.35, T.pintura, '#a89a86', { rz: a * 0.45, n: 14 });
    b.esf(a * 0.95, 1.0, 0.15, 0.2, T.pintura, '#a89a86');
  }
  c.esf(0, 0.75, 0, 0.85, T.pintura, '#b9ac98', { s: [1, 0.98, 0.94], n: 36, n2: 26 });
  c.mete(new THREE.SphereGeometry(0.92, 36, 20, 0, PI * 2, 0, PI * 0.52), 0, 0.8, -0.08, T.pintura, '#120b0a');
  for (const a of [-1, 1]) {
    c.esf(a * 0.98, 0.7, -0.1, 0.36, T.pintura, '#120b0a', { s: [0.8, 1.3, 0.8] });
    c.esf(a * 0.32, 0.72, 0.66, 0.24, T.liso, '#050203', { s: [1, 1.3, 0.6] });
    // lloró sangre hace mucho
    c.caja(a * 0.32, 0.2, 0.77, 0.09, 0.42, 0.05, T.liso, '#3a0403', { rx: -0.22 });
    c.caja(a * 0.38, 0.32, 0.755, 0.04, 0.3, 0.05, T.liso, '#4a0604', { rx: -0.2 });
    c.esf(a * 0.52, 0.45, 0.62, 0.14, T.pintura, '#6e2a24', { s: [1, 0.7, 0.4] });
  }
  for (let i = -4; i <= 4; i++)
    c.caja(i * 0.085, 0.16 + Math.abs(i) * 0.035, 0.79 - Math.abs(i) * 0.024, 0.06, 0.2 - (i & 1) * 0.05, 0.05, T.liso, '#c9b98a');
  const B = b.malla(mat),
    C = c.malla(mat);
  C.position.y = 2.5;
  const oj = new THREE.MeshBasicMaterial({ color: '#ff2a10' });
  oj.color.multiplyScalar(0.1);
  for (const a of [-1, 1]) {
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), oj);
    o.position.set(a * 0.32, 0.72, 0.8);
    C.add(o);
  }
  // el haz con el que barre el pasillo
  const haz = cono('#ff2a14', 0.5, 5.5, 26);
  haz.position.set(0, 0.7, 0.7);
  haz.rotation.x = 0.1;
  C.add(haz);
  g.add(B, C);
  return { g, c: C, oj, haz };
}
// Cono de luz visible, de la linterna o de unos ojos, a lo largo de +z
export function cono(color, r0, r1, l) {
  const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { c: { value: new THREE.Color(color) }, k: { value: 0 } },
      vertexShader:
        'varying float v,f;void main(){v=uv.y;vec4 m=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);f=abs(dot(n,normalize(-m.xyz)));f*=smoothstep(.6,3.,-m.z);gl_Position=projectionMatrix*m;}',
      fragmentShader: 'varying float v,f;uniform vec3 c;uniform float k;void main(){float a=v*v*v*f*f*k;gl_FragColor=vec4(c*a,a);}',
    }),
    o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, l, 24, 1, true).translate(0, -l / 2, 0).rotateX(-PI / 2), m);
  o.renderOrder = 4;
  o.frustumCulled = false;
  return o;
}
export const cosa = (k, mat) => COSA[k](new Piezas()).malla(mat);
// Columna de luz para marcar un sitio desde lejos
export function columna(color, r = 1.6, h = 7.3) {
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { c: { value: new THREE.Color(color) }, uT: { value: 0 }, k: { value: 1 } },
    vertexShader:
      'varying vec2 u;varying float q;void main(){u=uv;vec4 m=modelViewMatrix*vec4(position,1.);q=.06+.8*smoothstep(5.,22.,-m.z);gl_Position=projectionMatrix*m;}',
    fragmentShader:
      'varying vec2 u;varying float q;uniform vec3 c;uniform float uT,k;void main(){float a=pow(1.-u.y,2.2)*(.55+.25*sin(u.x*50.+uT*2.))+.8*smoothstep(.03,0.,abs(fract(u.y*2.-uT*.35)-.5)*.25)*pow(1.-u.y,1.5);gl_FragColor=vec4(c*a*k*q,a*q);}',
  });
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 32, 1, true).translate(0, h / 2, 0), m);
  o.renderOrder = 3;
  return o;
}
