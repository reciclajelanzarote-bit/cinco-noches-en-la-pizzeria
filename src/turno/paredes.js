// Lo que cuelga: paredes y techos con cosas propias de cada sala, para que ninguna se parezca a otra. Solo decorado.
import * as THREE from 'three';
import { T } from '../abierto/escena.js';
import { COSA, palo, cable } from './restos.js';
import { ALTO } from './plano.js';
const { sin, cos, PI, abs, max } = Math;
const cadena = (P, x, z, y0, y1) => {
  for (let y = y1, j = 0; y > y0; y -= 0.075, j++)
    P.toro(x, y, z, 0.03, 0.009, T.metal, '#5c554c', { ry: (j % 2) * 1.57, n: 8, s: [0.7, 1.25, 1] });
};
// Cada pieza se hace pegada a la pared: x a lo largo, y altura, z hacia la sala
export const CUELGA = {
  // los cuatro guardias de antes, con la cara arañada, y un marco vacío que espera foto
  retratos(P, R) {
    P.caja(0, 2.24, 0.02, 1.5, 0.17, 0.03, T.pintura, '#6a1014', { k: 0.2 });
    for (let i = 0; i < 15; i++) if (i !== 8) P.caja(-0.62 + i * 0.088, 2.285, 0.04, 0.05, 0.075, 0.006, T.liso, '#c8a860', { r: 0 });
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 0.47,
        y = 1.6 + (i % 2) * 0.015,
        rz = [0.02, -0.05, 0.01, 0.17, -0.02][i];
      const p = (dx, dy, z, w, h, d, t, c, o = {}) =>
        P.caja(x + dx * cos(rz) - dy * sin(rz), y + dx * sin(rz) + dy * cos(rz) - h / 2, z, w, h, d, t, c, { r: 0, rz, ...o });
      p(0, 0, 0.018, 0.4, 0.5, 0.035, T.tablas, '#4a2c16', { r: 0.012 });
      p(0, 0, 0.038, 0.33, 0.43, 0.006, T.liso, i === 4 ? '#0c0a0a' : '#8a8468');
      p(0, -0.275, 0.03, 0.2, 0.035, 0.02, T.metal, '#8a7030');
      if (i === 4) continue;
      const piel = ['#a87858', '#7a5038', '#b08468', '#8a6048'][i];
      p(0, -0.13, 0.043, 0.24, 0.14, 0.006, T.tela, '#1c2a4a');
      P.esf(x, y + 0.02, 0.042, 0.075, T.liso, piel, { s: [0.85, 1.12, 0.12] });
      p(0, 0.105, 0.052, 0.15, 0.045, 0.008, T.tela, '#141e38');
      p(0, 0.08, 0.056, 0.19, 0.012, 0.012, T.liso, '#08080a');
      // alguien les ha rayado los ojos hasta la madera
      for (let j = 0; j < 9; j++)
        p((R() - 0.5) * 0.1, 0.03 + (R() - 0.5) * 0.045, 0.056, 0.13 + R() * 0.07, 0.007, 0.003, T.liso, j % 3 ? '#0a0605' : '#7a0c08', {
          rz: rz + (R() - 0.5) * 0.9,
        });
    }
  },
  // rejilla de ventilación; dentro, algo mira
  rejilla(P, R, o) {
    const y = o?.y ?? 2.5;
    P.caja(0, y, 0.015, 0.86, 0.5, 0.04, T.pintura, '#3a3a38', { k: 0.6, r: 0.01 });
    P.caja(0, y + 0.05, 0.03, 0.74, 0.4, 0.02, T.vacio, '#000', { r: 0 });
    if (o?.ojos)
      for (const a of [-1, 1]) P.esf(a * 0.075 + 0.1, y + 0.27, 0.034, 0.017, T.luz, '#ff5a2a', { ex: 1.3, n: 8, n2: 6, s: [1, 1, 0.4] });
    for (let i = 0; i < 8; i++)
      if (i !== 5) P.caja(0, y + 0.075 + i * 0.048, 0.05, 0.75, 0.018, 0.022, T.metal, '#4c4a46', { rx: 0.5, r: 0 });
    P.caja(0.1, y + 0.2, 0.09, 0.6, 0.016, 0.02, T.metal, '#4c4a46', { rz: -0.42, r: 0 });
    for (let i = 0; i < 4; i++)
      P.caja(-0.2 + i * 0.13 + R() * 0.05, y - 0.1 - R() * 0.4, 0.004, 0.012, 0.3 + R() * 0.3, 0.004, T.liso, '#1c0c08', { r: 0 });
  },
  // conductos, llave de paso y caja de registro
  conductos(P, R) {
    for (let i = 0; i < 4; i++) {
      const x = -0.42 + i * 0.13,
        r = [0.035, 0.022, 0.05, 0.022][i];
      P.cil(x, 0, 0.06, r, ALTO, T.metal, ['#5a4438', '#4a4c4e', '#6a3a28', '#3a4238'][i], { n: 12 });
      for (const y of [0.7, 1.9, 2.8]) P.caja(x, y, 0.03, r * 2 + 0.05, 0.04, 0.08, T.metal, '#33302c', { r: 0 });
    }
    P.toro(-0.16, 1.35, 0.2, 0.12, 0.018, T.pintura, '#8a1c14', { n: 24, k: 0.3 });
    for (let i = 0; i < 3; i++) P.caja(-0.16, 1.342, 0.2, 0.23, 0.016, 0.016, T.pintura, '#8a1c14', { rz: i * 1.05, r: 0 });
    P.cil(-0.16, 1.25, 0.13, 0.014, 0.2, T.metal, '#555', { rx: PI / 2 });
    P.caja(0.42, 1.2, 0.06, 0.42, 0.56, 0.14, T.pintura, '#4a5048', { k: 0.5, r: 0.012 });
    P.caja(0.42, 1.24, 0.135, 0.36, 0.48, 0.02, T.pintura, '#566056', { k: 0.8, ry: -0.1, r: 0.01 });
    P.caja(0.42, 1.52, 0.15, 0.12, 0.1, 0.006, T.liso, '#c0a018', { r: 0 });
    cable(
      P,
      [
        [0.3, 1.2, 0.08],
        [0.2, 0.9, 0.11],
        [0.35, 0.5, 0.07],
        [0.28, 0.02, 0.16],
      ],
      0.012,
      '#0c0c0e',
    );
    cable(
      P,
      [
        [0.5, 1.2, 0.08],
        [0.62, 0.85, 0.14 + R() * 0.05],
        [0.55, 0.62, 0.18],
      ],
      0.01,
      '#6a1410',
    );
  },
  telefono(P) {
    P.caja(0, 1.1, 0.03, 0.42, 0.75, 0.05, T.chapa, '#5a5e60', { r: 0.01 });
    P.caja(0, 1.18, 0.12, 0.3, 0.5, 0.16, T.pintura, '#1a1c1e', { r: 0.02, k: 0.1 });
    for (let i = 0; i < 12; i++)
      P.caja(0.03 + (i % 3) * 0.045, 1.33 + Math.floor(i / 3) * 0.045, 0.205, 0.032, 0.032, 0.012, T.metal, '#9a9c98', { r: 0 });
    P.caja(0, 1.56, 0.205, 0.22, 0.05, 0.01, T.luz, '#b8d0a0', { ex: 0.25, r: 0 });
    // el auricular cuelga hasta casi el suelo
    cable(
      P,
      [
        [-0.1, 1.2, 0.18],
        [-0.16, 0.8, 0.22],
        [-0.11, 0.5, 0.2],
        [-0.13, 0.42, 0.2],
      ],
      0.011,
      '#8a8c8a',
    );
    palo(P, [-0.13, 0.42, 0.2], [-0.12, 0.2, 0.21], 0.02, T.liso, '#101012');
    for (const y of [0.42, 0.2]) P.cil(-0.12, y - 0.03, 0.23, 0.035, 0.05, T.liso, '#101012', { rx: 1.4 });
  },
  reloj(P) {
    P.cil(0, 2.38, 0.03, 0.2, 0.06, T.liso, '#141414', { rx: PI / 2, n: 32 });
    P.cil(0, 2.405, 0.062, 0.178, 0.01, T.liso, '#c8c2ac', { rx: PI / 2, n: 32 });
    for (let i = 0; i < 12; i++)
      P.caja(sin(i * 0.5236) * 0.15, 2.4 + cos(i * 0.5236) * 0.15, 0.07, 0.012, i % 3 ? 0.02 : 0.04, 0.004, T.liso, '#141210', {
        rz: -i * 0.5236,
        r: 0,
      });
    P.caja(0.035, 2.4, 0.076, 0.012, 0.1, 0.004, T.liso, '#141210', { rz: -2.95 + PI, r: 0 });
    P.caja(-0.005, 2.41, 0.078, 0.008, 0.14, 0.004, T.liso, '#7a0c08', { r: 0 });
  },
  herramientas(P, R) {
    P.caja(0, 1.15, 0.02, 1.7, 1.05, 0.04, T.tablas, '#5a4630', { r: 0 });
    for (let i = 0; i < 3; i++) {
      const x = -0.68 + i * 0.2;
      palo(P, [x, 1.4, 0.07], [x, 1.85, 0.07], 0.016, T.tablas, '#7a4a24');
      P.caja(x, 1.84, 0.07, 0.17 - i * 0.03, 0.065, 0.06, T.metal, i === 1 ? '#5a1814' : '#5a5c5e');
    }
    // sierra de huesos
    P.caja(0.12, 1.86, 0.06, 0.6, 0.1, 0.008, T.metal, '#7a7c7a', { r: 0, rz: -0.06 });
    for (let i = 0; i < 24; i++)
      P.caja(-0.16 + i * 0.024, 1.845 - i * 0.0015, 0.06, 0.012, 0.024, 0.006, T.metal, i % 5 ? '#7a7c7a' : '#6a1410', { rz: 0.78, r: 0 });
    P.toro(0.5, 1.88, 0.06, 0.075, 0.022, T.tablas, '#5a3018', { s: [1, 1.3, 1], n: 16 });
    for (let i = 0; i < 5; i++) {
      const x = -0.05 + i * 0.13;
      palo(P, [x, 1.6 - i * 0.03, 0.06], [x, 1.34, 0.06], 0.008, T.metal, '#8a8c8a');
      palo(P, [x, 1.7, 0.06], [x, 1.58 - i * 0.03, 0.06], 0.017, T.pintura, ['#8a1c14', '#a8801a', '#1c4a6a'][i % 3]);
    }
    // el hueco dibujado de la que falta
    for (const a of [-1, 1]) P.caja(0.7 + a * 0.035, 1.3, 0.042, 0.006, 0.42, 0.003, T.liso, '#d8c89a', { r: 0 });
    P.caja(0.7, 1.7, 0.042, 0.2, 0.006, 0.003, T.liso, '#d8c89a', { r: 0 });
    void R;
  },
  // balda con cabezas de repuesto
  cabezas(P) {
    for (const y of [1.35, 2.05]) {
      P.caja(0, y, 0.19, 2.3, 0.035, 0.36, T.tablas, '#4a3220', { r: 0 });
      for (const a of [-1, 0, 1]) P.caja(a * 1.02, y - 0.17, 0.1, 0.03, 0.18, 0.16, T.metal, '#3a3836', { r: 0 });
    }
  },
  campana(P, R) {
    // extractor sobre la isla, con el tubo al techo y los cazos colgando
    const g = new THREE.CylinderGeometry(0.45, 1.35, 0.55, 4, 1);
    g.rotateY(PI / 4);
    P.mete(g, 0, 2.42, 0, T.metal, '#6a6e70', { s: [1.25, 1, 0.62] });
    P.caja(0, 2.08, 0, 2.42, 0.09, 1.22, T.metal, '#54585a', { r: 0.01 });
    P.caja(0, 2.66, 0, 0.62, ALTO - 2.66, 0.44, T.metal, '#5e6264', { r: 0 });
    for (const a of [-1, 1]) P.caja(a * 0.55, 2.06, 0, 0.7, 0.02, 0.25, T.luz, '#ffe0a8', { ex: a > 0 ? 1.1 : 0.05, r: 0 });
    palo(P, [-1.1, 1.98, 0.66], [1.1, 1.98, 0.66], 0.012, T.metal, '#8a8c8a');
    for (let i = 0; i < 8; i++) {
      const x = -0.95 + i * 0.27,
        l = 0.22 + R() * 0.16,
        z = 0.67;
      if (i === 5) continue;
      palo(P, [x, 1.98, z], [x + (R() - 0.5) * 0.03, 1.98 - l, z], 0.007, T.metal, '#8a8c8a');
      if (i % 3 === 0) P.esf(x, 1.95 - l, z, 0.055, T.metal, '#7a7c7c', { s: [1, 0.7, 1], n: 14 });
      else if (i % 3 === 1) P.caja(x, 1.86 - l, z, 0.075, 0.12, 0.008, T.metal, i === 4 ? '#6a1a14' : '#7a7c7c', { r: 0 });
      else P.toro(x, 1.94 - l, z, 0.05, 0.007, T.metal, '#7a7c7c', { n: 14 });
    }
    // grasa que ha ido cayendo
    for (let i = 0; i < 9; i++)
      P.caja(-1 + R() * 2, 1.99 - R() * 0.06, 0.612, 0.02 + R() * 0.03, 0.06 + R() * 0.12, 0.004, T.liso, '#2a1808', { r: 0 });
  },
  // comandas pinchadas en su barra
  comandas(P, R) {
    P.caja(0, 1.72, 0.03, 1.5, 0.05, 0.03, T.metal, '#7a7c7c', { r: 0 });
    for (let i = 0; i < 8; i++)
      P.caja(-0.66 + i * 0.18, 1.46 + R() * 0.03, 0.05, 0.12, 0.27, 0.003, T.carton, i === 6 ? '#8a3a30' : '#c8bc98', {
        rz: (R() - 0.5) * 0.12,
        r: 0,
      });
  },
  urinario(P) {
    P.caja(0, 0.62, 0.05, 0.42, 0.78, 0.08, T.pintura, '#a8b0a8', { r: 0.03 });
    P.esf(0, 0.72, 0.16, 0.2, T.pintura, '#a8b0a8', { s: [0.98, 0.9, 1], n: 22 });
    P.esf(0, 0.8, 0.19, 0.16, T.liso, '#1a1410', { s: [0.98, 0.72, 0.95], n: 18 });
    P.cil(0, 1.36, 0.06, 0.02, 0.28, T.metal, '#8a8c8a');
    P.cil(0, 1.34, 0.08, 0.035, 0.05, T.metal, '#9a9c9a');
    P.caja(0.36, 0.5, 0.18, 0.03, 1.05, 0.38, T.pintura, '#5e685e', { k: 0.5, r: 0.01 });
    P.caja(0.02, 0.05, 0.05, 0.05, 0.6, 0.006, T.liso, '#3a1a0c', { r: 0 });
  },
  // premios de la feria: todos iguales, menos uno que mira
  premios(P, R) {
    P.caja(0, 0.95, 0.02, 2.7, 1.75, 0.04, T.tablas, '#4a1c1c', { r: 0 });
    for (let j = 0; j < 3; j++) {
      const y = 1.02 + j * 0.56;
      P.caja(0, y - 0.03, 0.13, 2.7, 0.03, 0.24, T.tablas, '#6a3a22', { r: 0 });
      for (let i = 0; i < 7; i++) {
        if ((i === 2 && j === 1) || (i === 5 && j === 0)) continue;
        // unos torcidos, otros caídos de lado y a uno le falta la cabeza
        const sin1 = i === 6 && j === 2,
          tor = (R() - 0.5) * 0.1,
          x = -1.14 + i * 0.38 + tor * 0.6,
          c = ['#6a4426', '#8a8478', '#38486a', '#2a5a62'][(i + j) % 4],
          mal = i === 4 && j === 1,
          gi = mal ? 0 : (R() - 0.5) * 0.7;
        P.esf(x, y + 0.1, 0.13, 0.09, T.felpa, c, { s: [1, 1.15, 0.85], k: R() });
        if (sin1) {
          P.cil(x, y + 0.2, 0.14, 0.03, 0.03, T.tela, '#6a1410', { n: 10 });
          P.esf(x + 0.13, y + 0.05, 0.2, 0.08, T.felpa, c, { k: R() });
          continue;
        }
        P.esf(x + gi * 0.03 + tor * 0.3, y + 0.26 - abs(tor) * 0.3, 0.14 + abs(tor) * 0.4, 0.08, T.felpa, c, { k: R() });
        for (const a of [-1, 1]) {
          const w = (i + j) % 4 === 1;
          P.esf(x + a * 0.055, y + (w ? 0.38 : 0.33), 0.13, 0.03, T.felpa, c, { s: [0.8, w ? 2.4 : 1, 0.6] });
          P.esf(x + a * 0.05, y + 0.02, 0.21, 0.035, T.felpa, c, { s: [0.9, 0.8, 1.5] });
          P.esf(x + a * 0.028 + gi * 0.05, y + 0.27, 0.215, mal ? 0.014 : 0.01, mal ? T.luz : T.liso, mal ? '#ff3018' : '#050505', {
            ex: 1.6,
            n: 8,
            n2: 6,
          });
        }
        if (mal) P.caja(x, y + 0.215, 0.215, 0.07, 0.014, 0.01, T.liso, '#7a0c08', { r: 0 });
      }
    }
    P.caja(0, 2.75, 0.1, 2.3, 0.3, 0.1, T.pintura, '#7a5a12', { k: 0.3 });
    for (let i = 0; i < 14; i++)
      P.esf(-1.07 + i * 0.165, 2.72, 0.17, 0.028, T.luz, '#ffc860', { ex: [1.5, 0.03, 1.5, 1.2][i % 4], n: 8, n2: 6 });
  },
  // rincón marino: ojos de buey con agua detrás, red con cosas y salvavidas
  buey(P, R, o) {
    P.toro(0, 1.75, 0.03, 0.33, 0.055, T.metal, '#7a5c28', { n: 36 });
    P.cil(0, 1.74, 0.02, 0.31, 0.02, T.liso, '#041a20', { rx: PI / 2, n: 32 });
    for (let i = 0; i < 8; i++)
      P.esf(sin(i * 0.785) * 0.33, 1.75 + cos(i * 0.785) * 0.33, 0.085, 0.017, T.metal, '#a88040', { n: 8, n2: 6 });
    if (o?.ojos) {
      // una cara pegada al cristal
      P.esf(0.02, 1.72, 0.035, 0.2, T.liso, '#16302e', { s: [0.85, 1.1, 0.06], n: 20 });
      for (const a of [-1, 1]) {
        P.esf(0.02 + a * 0.075, 1.78, 0.046, 0.035, T.liso, '#c8d0c0', { s: [1, 0.8, 0.2] });
        P.esf(0.02 + a * 0.075, 1.775, 0.052, 0.013, T.liso, '#040404', { s: [1, 1, 0.3] });
      }
      P.esf(0.02, 1.62, 0.046, 0.05, T.liso, '#040404', { s: [0.9, 1.3, 0.15] });
      for (const a of [-1, 1])
        for (let i = 0; i < 4; i++)
          P.esf(a * 0.22 + (i - 1.5) * 0.025, 1.62 + abs(i - 1.5) * -0.012, 0.046, 0.011, T.liso, '#5a7068', {
            s: [0.8, 2.4, 0.3],
            n: 8,
            n2: 6,
          });
    }
    for (let i = 0; i < 3; i++) P.caja(-0.15 + i * 0.13, 1.4 - 0.5 - R() * 0.3, 0.004, 0.02, 0.7, 0.004, T.liso, '#0e1c18', { r: 0 });
  },
  red(P) {
    const N = 11,
      M = 7,
      p = (i, j) => [
        (i / (N - 1) - 0.5) * 3,
        2.75 - (j / (M - 1)) * 1.3 - sin((i / (N - 1)) * PI) * 0.42 * (1 - j * 0.05),
        0.05 + sin((j / (M - 1)) * PI) * 0.12,
      ];
    for (let i = 0; i < N; i++)
      for (let j = 0; j < M; j++) {
        if (i < N - 1 && !(i === 6 && j > 2 && j < 5)) palo(P, p(i, j), p(i + 1, j), 0.006, T.goma, '#4a4434', { n: 4 });
        if (j < M - 1 && !(i === 6 && j === 3)) palo(P, p(i, j), p(i, j + 1), 0.006, T.goma, '#4a4434', { n: 4 });
      }
    for (const [i, j, c] of [
      [2, 3, '#8a3018'],
      [4, 4, '#7a6a30'],
      [8, 3, '#2a5a62'],
    ]) {
      const [x, y, z] = p(i, j);
      P.esf(x, y, z + 0.07, 0.075, T.pintura, c, { s: [1, 1, 0.8] });
    }
  },
  salvavidas(P) {
    P.toro(0, 1.7, 0.08, 0.27, 0.075, T.tela, '#a8a090', { n: 32 });
    for (let i = 0; i < 4; i++) P.toro(0, 1.7, 0.08, 0.27, 0.08, T.pintura, '#8a1c14', { arc: 0.5, rz: i * 1.571 + 0.5, n: 8 });
  },
  mascaras(P, R) {
    // caretas de cartón de los días de fiesta: ocho clavos, seis caretas
    for (let i = 0; i < 8; i++) {
      const x = -1.2 + (i % 4) * 0.8,
        y = i < 4 ? 2.3 : 1.65,
        c = ['#7a5230', '#b8b0a0', '#44557a', '#2f6870'][i % 4];
      P.cil(x, y + 0.18, 0.02, 0.008, 0.05, T.metal, '#555', { rx: PI / 2 });
      if (i === 2 || i === 5) {
        P.caja(x, y - 0.18, 0.005, 0.28, 0.34, 0.004, T.liso, '#1c120c', { r: 0 });
        continue;
      }
      P.esf(x, y, 0.02, 0.18, T.carton, c, { s: [0.95, 1.08, 0.45], n: 20 });
      for (const a of [-1, 1]) {
        P.esf(x + a * 0.07, y + 0.035, 0.088, 0.035, T.vacio, '#000', { s: [1, 1.2, 0.4] });
        P.esf(x + a * (i % 4 === 1 ? 0.07 : 0.14), y + (i % 4 === 1 ? 0.28 : 0.17), 0.03, 0.06, T.carton, c, {
          s: [i % 4 === 1 ? 0.6 : 1, i % 4 === 1 ? 2.3 : 1, 0.4],
        });
      }
      P.caja(x, y - 0.1, 0.085, 0.15, 0.03, 0.02, T.vacio, '#000', { r: 0, rz: (R() - 0.5) * 0.2 });
      cable(
        P,
        [
          [x - 0.16, y, 0.02],
          [x - 0.12, y - 0.22, 0.03],
          [x - 0.02, y - 0.34 - R() * 0.1, 0.02],
        ],
        0.003,
        '#c8c0a8',
      );
    }
  },
  // corcho de la oficina: fotos, hilo rojo y la fecha rodeada
  corcho(P, R) {
    P.caja(0, 1.2, 0.02, 1.6, 1, 0.035, T.carton, '#8a6238', { r: 0 });
    for (const [y, h] of [
      [1.18, 0.05],
      [2.17, 0.05],
    ])
      P.caja(0, y, 0.03, 1.68, h, 0.05, T.tablas, '#4a2c16', { r: 0 });
    const pin = [];
    for (let i = 0; i < 11; i++) {
      const x = -0.66 + (i % 4) * 0.42 + R() * 0.08,
        y = 1.88 - Math.floor(i / 4) * 0.27 + R() * 0.05,
        rz = (R() - 0.5) * 0.3,
        f = i % 3 === 0;
      P.caja(x, y - 0.1, 0.042, f ? 0.17 : 0.2, f ? 0.2 : 0.15, 0.003, T.carton, f ? '#2a2622' : '#c8bc98', { rz, r: 0 });
      if (f) P.esf(x, y, 0.046, 0.045, T.liso, '#9a7a60', { s: [0.8, 1.1, 0.06] });
      P.esf(x, y + 0.085, 0.055, 0.011, T.liso, '#a01410', { n: 8, n2: 6 });
      if (i % 2 === 0) pin.push([x, y + 0.085, 0.056]);
    }
    for (let i = 1; i < pin.length; i++) palo(P, pin[i - 1], pin[i], 0.003, T.liso, '#a01410', { n: 4 });
  },
  // un brazo del revés colgado de una cadena
  gancho(P, R, o) {
    const c = o?.c || '#5a3a1c',
      h = 1.75 + R() * 0.3;
    cadena(P, 0, 0, h, ALTO);
    P.toro(0, h - 0.05, 0, 0.05, 0.013, T.metal, '#6a645a', { arc: 4.4, n: 14 });
    palo(P, [0, h - 0.08, 0], [0.03, h - 0.5, 0.02], 0.105, T.felpa, c, { r2: 0.12, n: 14, k: R() });
    P.esf(0.03, h - 0.52, 0.02, 0.055, T.metal, '#5a2418');
    palo(P, [0.03, h - 0.52, 0.02], [-0.02, h - 0.92, 0.07], 0.1, T.felpa, c, { r2: 0.085, n: 14, k: R() });
    P.esf(0, h - 0.1, 0, 0.115, T.felpa, c, { k: 0.4 });
    P.esf(-0.02, h - 0.95, 0.08, 0.095, T.felpa, c, { s: [1, 1.15, 0.7], k: 0.6 });
    for (let i = 0; i < 4; i++)
      palo(P, [-0.07 + i * 0.035, h - 1.0, 0.09], [-0.1 + i * 0.05, h - 1.2, 0.12 + (i % 2) * 0.04], 0.02, T.metal, '#6a645a', { n: 7 });
    for (let i = 0; i < 3; i++)
      cable(
        P,
        [
          [0, h - 0.1, 0],
          [0.05 - i * 0.05, h + 0.06, 0.05],
          [0.09 - i * 0.08, h - 0.05 - i * 0.05, 0.08],
        ],
        0.005,
        ['#a01410', '#1a1a1c', '#a8801a'][i],
      );
  },
  // algo de pie bajo una sábana
  sabana(P, R, o) {
    const h = o?.h || 1.85,
      n = 48,
      m = 26,
      g = new THREE.CylinderGeometry(1, 1, 1, n, m, true),
      a = g.attributes.position,
      f = R() * 6;
    for (let i = 0; i < a.count; i++) {
      const u = 0.5 - a.getY(i), // 0 arriba, 1 abajo
        th = Math.atan2(a.getX(i), a.getZ(i)),
        cab = 0.155 * Math.sqrt(max(0, 1 - (max(0, 0.13 - u) / 0.13) ** 2)),
        ho = max(0, Math.min(1, (u - 0.14) / 0.1)),
        q = cab + (0.27 - 0.155) * ho * ho * (3 - 2 * ho) + max(0, u - 0.24) * 0.17,
        pl = max(0, u - 0.2) * (sin(th * 7 + f) * 0.11 + sin(th * 13 + f * 2 + u * 3) * 0.06);
      const ore = 0.13 * Math.exp(-(((abs(sin(th)) - 0.95) / 0.22) ** 2)) * Math.exp(-(((u - 0.035) / 0.035) ** 2)); // dos puntas que levantan la tela
      a.setXYZ(
        i,
        sin(th) * (q * (1 + 0.28 * ho) + pl),
        h * (1 - u) + ore + (u > 0.97 ? 0.03 * sin(th * 5 + f) + 0.03 : 0),
        cos(th) * (q * (1 - 0.08 * ho) + pl) + (1 - u) * 0.03,
      );
    }
    g.computeVertexNormals();
    P.mete(g, 0, 0, 0, T.liso, o?.c || '#575043', { k: R() });
    // lo que empapa la tela por dentro
    for (let i = 0; i < 4; i++) {
      const u = i / 7,
        y = h * 0.9 - u * u * 0.5;
      P.esf((R() - 0.5) * 0.08, y, 0.145 + u * 0.13, 0.05 - u * 0.02, T.tela, '#1e0604', { s: [1.2, 1.9, 0.24], n: 12, n2: 8 });
    }
  },
  // mazo de cables que cruza el techo y se descuelga
  mazo(P, R, o) {
    const l = o?.l || 3;
    for (let k = 0; k < 5; k++) {
      const L = [];
      for (let i = 0; i <= 8; i++)
        L.push([(k - 2) * 0.035 + (R() - 0.5) * 0.05, ALTO - 0.12 - abs(sin((i / 8) * PI * 2)) * (0.2 + k * 0.05), (i / 8 - 0.5) * l]);
      cable(P, L, 0.014, ['#0c0c0e', '#141416', '#4a1210', '#0c0c0e', '#5a4a14'][k]);
    }
  },
};
// sala, cosa, x, z, giro (0 mira a +z), opciones
const W = PI / 2;
const SITIOS = [
  ['oficina', 'corcho', -1.5, 10.13, 0],
  ['oficina', 'reloj', 0.9, 10.13, 0],
  ['oficina', 'rejilla', 2.6, 15.87, PI, { ojos: 1 }],
  ['pasI', 'retratos', -7.87, 8.3, W],
  ['pasI', 'rejilla', -4.13, 10.6, -W, { ojos: 1 }],
  ['pasI', 'mazo', -6.8, 11, 0, { l: 6 }],
  ['pasI', 'conductos', -7.87, 4.4, W],
  ['pasD', 'telefono', 7.87, 9.9, -W],
  ['pasD', 'rejilla', 4.13, 4.6, W],
  ['pasD', 'mazo', 5.2, 9, 0, { l: 7 }],
  ['pasD', 'conductos', 4.13, 11.3, W],
  ['trastero', 'conductos', -8.13, 11.3, -W],
  ['trastero', 'sabana', -15.3, 10.7, 0.9],
  ['trastero', 'rejilla', -13.6, 10.13, 0],
  ['banos', 'urinario', -11.2, 2.13, 0],
  ['banos', 'urinario', -10.45, 2.13, 0],
  ['banos', 'rejilla', -14.2, 9.87, PI, { ojos: 1 }],
  ['maquinas', 'conductos', 3.87, 5, -W],
  ['maquinas', 'conductos', 2.7, 9.87, PI],
  ['maquinas', 'mazo', 1.6, 6, 0, { l: 6 }],
  ['maquinas', 'gancho', -2.7, 5.4, 0.4],
  ['cocina', 'campana', 13.6, 9, 0],
  ['cocina', 'comandas', 8.13, 9.6, W],
  ['cocina', 'rejilla', 17, 15.87, PI, { ojos: 1 }],
  ['cocina', 'gancho', 17.2, 12.9, 0.4, { c: '#8a8478' }],
  ['cocina', 'gancho', 18, 13.4, 2.1, { c: '#6a4426' }],
  ['comedor', 'premios', 11.87, -2.8, -W],
  ['comedor', 'reloj', -9.87, 0.6, W],
  ['comedor', 'rejilla', -9.87, -8.2, W],
  ['rincon', 'buey', -19.87, -7.6, W, { ojos: 1 }],
  ['rincon', 'buey', -19.87, -5.2, W],
  ['rincon', 'buey', -19.87, -2.8, W],
  ['rincon', 'red', -17, 1.87, PI],
  ['rincon', 'salvavidas', -11.6, -9.87, 0],
  ['rincon', 'salvavidas', -10.13, -0.9, -W],
  ['escenario', 'mazo', -3, -13, 0, { l: 5 }],
  ['escenario', 'gancho', 7.2, -14.6, 0.3, { c: '#38486a' }],
  ['camerinos', 'mascaras', -14.8, -15.87, 0],
  ['camerinos', 'cabezas', -11, -15.87, 0],
  ['camerinos', 'sabana', -18.9, -15.3, 0.7],
  ['taller', 'herramientas', 11.87, -15, -W],
  ['taller', 'gancho', 9.1, -13.9, 0.2],
  ['taller', 'gancho', 9.7, -14.6, 1.7, { c: '#8a8478' }],
  ['taller', 'gancho', 8.9, -15.1, 3, { c: '#2a5a62' }],
  ['almacen', 'sabana', 12.7, -12, 1.4],
  ['almacen', 'sabana', 13.4, -15.5, 0.6, { h: 2.05 }],
  ['almacen', 'sabana', 14.3, -15.45, -0.1, { h: 1.55 }],
  ['almacen', 'conductos', 12.13, -3.2, W],
  ['almacen', 'mazo', 14, -6, 0, { l: 7 }],
  ['trasero', 'conductos', -11.6, -16.13, PI],
  ['trasero', 'conductos', 5.2, -19.87, 0],
  ['trasero', 'rejilla', -2, -19.87, 0, { ojos: 1 }],
  ['trasero', 'rejilla', 10, -19.87, 0],
  ['trasero', 'sabana', 19.2, -19.4, -0.9],
  ['trasero', 'mazo', -8, -18, W, { l: 9 }],
];
// las cabezas de repuesto usan las mismas que hay por el suelo
const BALDA = [
  [-11.85, 1.39, 0.1, '#6a4426'],
  [-11.1, 1.39, -0.2, '#8a8478'],
  [-10.3, 1.39, 0.3, '#2a5a62'],
  [-11.5, 2.09, 0.25, '#38486a'],
  [-10.5, 2.09, -0.1, '#5a3a1c'],
];
export function paredes(zona, R) {
  for (const [s, k, x, z, r, o] of SITIOS) {
    const P = zona(s);
    P.en(x, 0, z, r, () => CUELGA[k](P, R, o));
  }
  const P = zona('camerinos');
  for (const [x, y, r, c] of BALDA) P.en(x, y, -15.68, r, () => COSA.cabeza(P, R, c));
}
