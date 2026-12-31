// Los muebles del restaurante, hechos con piezas. Los usan las noches a pie y el multijugador.
import * as THREE from 'three';
import { T } from '../abierto/escena.js';
import { quinto } from './quinto.js';
import { esculpe, une, quita, bola, hueso, dado } from './esculpe.js';
import { seededRng } from '../engine.js';
const { PI, sin, cos, max, min, abs, hypot } = Math;
// ---------- muebles ----------
// Se construyen centrados en su sitio y mirando hacia +z; el plano dice cuántos cuartos de vuelta giran.
export const HACE = {
  escritorio(P, w, d, h) {
    P.caja(0, h - 0.07, 0, w, 0.07, d, T.tablas, '#6b4326');
    for (const a of [-1, 1]) P.caja(a * (w / 2 - 0.3), 0, 0, 0.5, h - 0.07, d - 0.1, T.chapa, '#4c5450', { k: 0.3 });
    // monitores de vigilancia
    for (const [x, r, s] of [
      [-0.85, 0.35, 0.95],
      [0, 0, 1.15],
      [0.85, -0.35, 0.95],
    ]) {
      P.caja(x, h, -0.2, 0.66 * s, 0.55 * s, 0.42, T.liso, '#23262a', { ry: r, r: 0.05 });
      P.caja(x + sin(r) * 0.2, h + 0.07, -0.2 + cos(r) * 0.2, 0.54 * s, 0.4 * s, 0.03, T.luz, '#4a8a78', { ry: r, ex: 0.9, r: 0 });
    }
    P.cil(1.45, h, 0.25, 0.05, 0.13, T.liso, '#b8b0a0');
    P.caja(-1.4, h, 0.25, 0.26, 0.08, 0.2, T.liso, '#7a1614');
    P.caja(0, h, 0.33, 0.5, 0.03, 0.18, T.liso, '#1a1c1e');
    P.cil(0.2, 0, 1.0, 0.28, 0.08, T.metal, '#33363a');
    P.cil(0.2, 0, 1.0, 0.04, 0.45, T.metal, '#33363a');
    P.caja(0.2, 0.45, 1.0, 0.52, 0.1, 0.5, T.goma, '#2a1c1a', { r: 0.05 });
  },
  archivador(P, w, d, h) {
    P.caja(0, 0, 0, w, h, d, T.pintura, '#5a6158', { k: 0.4 });
    for (let i = 0; i < 4; i++) P.caja(0, 0.08 + i * 0.33, d / 2, w - 0.08, 0.28, i === 2 ? 0.34 : 0.03, T.pintura, '#6a7268', { k: 0.6 });
  },
  taquilla(P, w, d, h) {
    P.caja(0, 0, 0, w, h, d, T.pintura, '#3d5560', { k: 0.8, r: 0.02 });
    for (const a of w > 0.8 ? [-1, 1] : [0]) {
      const x = (a * w) / 4,
        q = w > 0.8 ? w / 2 - 0.03 : w - 0.05;
      P.caja(x, 0.08, d / 2, q, h - 0.14, 0.03, T.pintura, '#4d6a76', { k: 0.5 + a * 0.2, r: 0.01 });
      for (let i = 0; i < 5; i++) P.caja(x, h - 0.32 - i * 0.07, d / 2 + 0.018, q * 0.6, 0.022, 0.015, T.liso, '#050607', { r: 0 });
      P.caja(x + q * 0.34, h * 0.48, d / 2 + 0.03, 0.03, 0.14, 0.03, T.metal, '#b0b4b8');
    }
  },
  sofa(P, w, d) {
    P.caja(0, 0.08, 0, w, 0.36, d, T.tela, '#4a1c1c', { r: 0.1 });
    P.caja(0, 0.3, -d / 2 + 0.13, w, 0.55, 0.26, T.tela, '#4a1c1c', { r: 0.1 });
    for (const a of [-1, 1]) P.caja(a * (w / 2 - 0.12), 0.2, 0, 0.24, 0.45, d, T.tela, '#421818', { r: 0.1 });
  },
  recreativa(P, w, d, h, R) {
    const c = ['#7a1420', '#12406a', '#4a1a6a'][Math.floor(R() * 3)];
    P.caja(0, 0, -0.05, w, h, d - 0.1, T.pintura, c, { k: R(), r: 0.03 });
    P.caja(0, 0.78, d / 2 - 0.02, w - 0.04, 0.1, 0.34, T.liso, '#141416', { rx: 0.25 });
    // tubo hundido en su marco; dentro, un juego que se ha quedado colgado
    P.caja(0, 1.02, d / 2 - 0.12, w - 0.08, 0.58, 0.04, T.liso, '#08080a', { rx: -0.2, r: 0 });
    for (const a of [-1, 1]) P.caja(a * (w / 2 - 0.05), 0.98, d / 2 - 0.04, 0.05, 0.92, 0.2, T.pintura, c, { k: R(), r: 0.012 });
    const tono = ['#ff5a3a', '#4ad8a0', '#8a6aff'][Math.floor(R() * 3)],
      en = (x, y, a, b, col, ex) => P.caja(x, 1.31 + y - b / 2, d / 2 - 0.075 - y * 0.2, a, b, 0.008, T.luz, col, { rx: -0.2, ex, r: 0 });
    en(0, 0, w - 0.17, 0.44, tono, 0.05);
    for (let i = 0; i < 26; i++)
      en((Math.floor(R() * 15) - 7) * ((w - 0.2) / 15), (Math.floor(R() * 14) - 7) * 0.029, (w - 0.2) / 15, 0.027, tono, 0.35 + R() * 0.5);
    // la cara que se ha quedado quemada en la pantalla
    for (const [a, b] of [
      [-3, 3],
      [-2, 3],
      [2, 3],
      [3, 3],
      [-3, 2],
      [3, 2],
      [-4, -2],
      [-3, -3],
      [-2, -2],
      [-1, -3],
      [0, -2],
      [1, -3],
      [2, -2],
      [3, -3],
      [4, -2],
    ])
      en(a * 0.03, b * 0.03, 0.029, 0.029, '#fff0d8', 1.1);
    P.caja(0, 1.66, d / 2 - 0.08, w - 0.06, 0.2, 0.05, T.liso, '#1a0f08', { r: 0 });
    for (let i = 0; i < 6; i++)
      if (i !== 2)
        P.caja((i - 2.5) * ((w - 0.16) / 6), 1.7, d / 2 - 0.05, (w - 0.22) / 7, 0.12, 0.012, T.luz, '#ffb040', {
          ex: i === 4 ? 0.12 : 0.75,
          r: 0,
        });
    P.caja(0, 0.3, d / 2 - 0.08, 0.24, 0.3, 0.02, T.metal, '#2c2c30', { r: 0 });
    for (const a of [-0.05, 0.05]) P.caja(a, 0.44, d / 2 - 0.065, 0.035, 0.05, 0.012, T.luz, '#ff3a18', { ex: 0.5, r: 0 });
    P.cil(-w / 2 + 0.16, 0.89, d / 2 + 0.05, 0.009, 0.1, T.metal, '#777', { rz: 0.2, n: 8 });
    P.esf(-w / 2 + 0.14, 1.0, d / 2 + 0.05, 0.026, T.liso, '#b01810', { n: 12, n2: 8 });
    for (const a of [-0.15, 0.02, 0.17]) P.esf(a, 0.93, d / 2 + 0.06, 0.03, T.liso, a ? '#d8382a' : '#e8c83a', { n: 8, n2: 6 });
  },
  cajas(P, w, d, h, R) {
    let y = 0;
    while (y < h - 0.2) {
      const a = 0.32 + R() * 0.25,
        s = 0.75 + R() * 0.25;
      const x = (R() - 0.5) * 0.12,
        z = (R() - 0.5) * 0.12,
        ry = (R() - 0.5) * 0.4,
        c = ['#8a6a44', '#7a5c3a', '#94744c'][Math.floor(R() * 3)],
        W = w * s,
        D = d * s,
        pon = (u, v, q, b, h, f, t, col, o) =>
          P.caja(x + u * cos(ry) + q * sin(ry), y + v, z - u * sin(ry) + q * cos(ry), b, h, f, t, col, { ry, r: 0, ...o });
      pon(0, 0, 0, W, a, D, T.carton, c, { k: R(), r: 0.012 });
      // la cinta de embalar, y arriba del todo las solapas abiertas
      for (const q of [-1, 1]) pon(0, a * 0.62, q * (D / 2 + 0.001), 0.07, a * 0.38, 0.003, T.liso, '#5e4826');
      if (y + a < h - 0.2) pon(0, -0.001 + a, 0, 0.07, 0.003, D, T.liso, '#5e4826');
      else {
        pon(0, a - 0.02, 0, W * 0.94, 0.022, D * 0.94, T.vacio, '#000');
        pon(-W / 2 - 0.09, a - 0.05, 0, 0.24, 0.008, D * 0.96, T.carton, c, { rz: 0.55 });
        pon(W / 2 + 0.07, a - 0.02, 0, 0.22, 0.008, D * 0.96, T.carton, c, { rz: -0.2 });
      }
      y += a;
    }
  },
  carrito(P, w, d, h) {
    for (const y of [0.2, 0.62, h]) P.caja(0, y - 0.04, 0, w, 0.04, d, T.metal, '#8f959a', { r: 0.01 });
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        P.cil(a * (w / 2 - 0.04), 0.06, b * (d / 2 - 0.04), 0.02, h, T.metal, '#9aa0a6', { n: 6 });
        P.esf(a * (w / 2 - 0.04), 0.05, b * (d / 2 - 0.04), 0.05, T.goma, '#111', { n: 8, n2: 6 });
      }
    P.cil(0, h, 0.2, 0.2, 0.03, T.liso, '#c9bfa8');
    P.cil(0, h + 0.03, 0.2, 0.17, 0.03, T.liso, '#7a1410');
    P.caja(0.1, 0.62, -0.2, 0.4, 0.25, 0.4, T.liso, '#5a1612');
  },
  estante(P, w, d, h, R) {
    const l = max(w, d),
      f = min(w, d),
      lar = w >= d;
    const c = (a, y, b, q, t, r, m, k, o) => (lar ? P.caja(a, y, b, q, t, r, m, k, o) : P.caja(b, y, a, r, t, q, m, k, o));
    for (const a of [-1, 0, 1]) for (const b of [-1, 1]) c(a * (l / 2 - 0.05), 0, b * (f / 2 - 0.04), 0.05, h, 0.05, T.metal, '#34302c');
    for (const y of [0.18, 0.72, 1.28, 1.84]) {
      c(0, y, 0, l, 0.04, f, T.metal, '#363a3a', { r: 0 }); // con chapa, la textura se estiraba en rayas
      let a = -l / 2 + 0.25;
      while (a < l / 2 - 0.3) {
        const q = R(),
          g = 0.22 + R() * 0.3;
        if (q < 0.45)
          c(a + g / 2, y + 0.04, 0, g, 0.18 + R() * 0.22, f * 0.75, T.carton, ['#8a6a44', '#6f5638'][q < 0.2 ? 0 : 1], { k: R(), r: 0.01 });
        else if (q < 0.7) {
          P.cil(
            lar ? a + 0.12 : 0,
            y + 0.04,
            lar ? 0 : a + 0.12,
            0.1,
            0.24,
            T.metal,
            ['#6e2a22', '#8a7a34', '#4c5a38'][Math.floor(R() * 3)],
            { n: 14 },
          );
          for (const t of [0.015, 0.225]) // aros de la lata
            P.toro(lar ? a + 0.12 : 0, y + 0.04 + t, lar ? 0 : a + 0.12, 0.102, 0.009, T.metal, '#9a958a', { rx: PI / 2, n: 14 });
        }
        else if (q < 0.78) {
          // una cabeza de repuesto que mira al pasillo
          const x = lar ? a + 0.15 : 0,
            z = lar ? 0 : a + 0.15,
            s = lar ? [0, 1] : [1, 0];
          P.esf(x, y + 0.22, z, 0.17, T.tela, ['#6a4a2c', '#8a6a30', '#5a2a24'][Math.floor(R() * 3)], { k: R() });
          for (const e of [-1, 1])
            P.esf(x + s[0] * 0.14 + s[1] * e * 0.07, y + 0.26, z + s[1] * 0.14 + s[0] * e * 0.07, 0.035, T.liso, '#e8e0d0', {
              n: 10,
              n2: 8,
            });
        }
        a += g + 0.05 + R() * 0.25;
      }
    }
  },
  lavabos(P, w, d, h) {
    P.caja(0, 0, 0, w * 0.8, h - 0.1, d, T.azulejo, '#8a968c', { ex: 5, r: 0 });
    P.caja(0, h - 0.1, 0, w, 0.1, d, T.piedra, '#9a9a92', { r: 0.02 });
    for (let i = 0; i < 3; i++) {
      const z = (i - 1) * 1.5;
      P.cil(0.05, h - 0.03, z, 0.25, 0.05, T.liso, '#e0ddd0', { n: 24 });
      P.cil(0.05, h + 0.012, z, 0.19, 0.012, T.liso, i === 1 ? '#4a0806' : '#6a6a5c', { n: 24 });
      P.cil(-0.27, h, z, 0.025, 0.22, T.metal, '#c0c4c8', { n: 8 });
      P.caja(-0.18, h + 0.2, z, 0.2, 0.03, 0.04, T.metal, '#c0c4c8');
      P.caja(-w / 2 + 0.02, h + 0.33, z, 0.03, 1.3, 1.24, T.metal, '#28323a', { r: 0 });
    }
  },
  cabina(P, w, d, h) {
    const c = '#5a4632';
    P.caja(0, 0.12, -d / 2 + 0.03, w, h - 0.12, 0.06, T.pintura, c, { k: 0.3, r: 0 });
    for (const a of [-1, 1]) P.caja(a * (w / 2 - 0.03), 0.12, 0, 0.06, h - 0.12, d, T.pintura, c, { k: 0.5, r: 0 });
    P.caja(-w * 0.12, 0.16, d / 2 - 0.02, w * 0.72, h - 0.22, 0.05, T.pintura, '#6b5238', { k: 0.7, r: 0 });
    P.caja(w * 0.16, h * 0.46, d / 2 + 0.02, 0.05, 0.12, 0.04, T.metal, '#b0b0a8');
    P.cil(0, 0, -0.2, 0.2, 0.42, T.liso, '#d8d4c4', { r2: 0.24 });
    P.caja(0, 0.42, -0.45, 0.42, 0.45, 0.2, T.liso, '#d8d4c4');
  },
  caldera(P, w, d, h) {
    P.cil(-0.4, 0.15, 0, 0.68, h - 0.5, T.chapa, '#6a4030', { n: 28, k: 0.4 });
    P.mete(new THREE.SphereGeometry(0.68, 24, 10, 0, PI * 2, 0, PI / 2), -0.4, h - 0.36, 0, T.chapa, '#6a4030', { s: [1, 0.5, 1] });
    P.cil(-0.4, 0.75, 0.62, 0.24, 0.14, T.luz, '#ff5a1a', { rx: PI / 2, ex: 1.8, n: 20 });
    for (let i = -2; i <= 2; i++) P.caja(-0.4 + i * 0.09, 0.62, 0.79, 0.025, 0.48, 0.03, T.metal, '#1a1512');
    for (const y of [0.5, 1.3, 1.9]) P.toro(-0.4, y, 0, 0.69, 0.035, T.metal, '#4a4440', { rx: PI / 2 });
    P.caja(0.95, 0, 0, 0.95, 1.5, d * 0.8, T.chapa, '#3f4a4c', { k: 0.8 });
    for (const [x, y] of [
      [0.8, 1.1],
      [1.12, 1.1],
      [0.96, 0.8],
    ])
      P.cil(x, y, d * 0.41, 0.09, 0.03, T.luz, '#ffd9a0', { rx: PI / 2, ex: 0.6, n: 16 });
    P.cil(-0.4, h - 0.2, 0, 0.16, 1, T.metal, '#5a5450', { n: 14 });
    P.cil(0.95, 1.5, 0, 0.09, 2, T.metal, '#5a5450', { n: 10 });
  },
  cuadro(P, w, d, h) {
    P.caja(0, 0.35, -0.05, w, h - 0.35, d - 0.1, T.pintura, '#4a5048', { k: 0.2 });
    P.caja(-w * 0.62, 0.4, 0.28, 0.75, h - 0.45, 0.04, T.pintura, '#565c52', { ry: -0.9 });
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 5; j++)
        P.caja(-0.45 + j * 0.2, 0.75 + i * 0.36, d / 2 - 0.08, 0.1, 0.2, 0.06, T.liso, (i + j) % 4 ? '#1c1e1e' : '#a02018');
    P.caja(0.6, 1.0, d / 2 - 0.02, 0.09, 0.5, 0.12, T.pintura, '#c8241a');
    P.cil(0.6, 1.75, d / 2 - 0.08, 0.05, 0.05, T.luz, '#ff2a1a', { rx: PI / 2, ex: 3 });
  },
  tubos(P, w, d, h) {
    for (let i = 0; i < 4; i++)
      P.cil((i % 2) * 0.32 - 0.16, 0, -d / 2 + 0.25 + i * 0.36, 0.09 + (i % 3) * 0.03, h, T.metal, ['#6a4a34', '#54585a'][i % 2], {
        n: 12,
      });
    P.toro(0.25, 1.25, 0.1, 0.17, 0.025, T.pintura, '#b02a1c', { ry: PI / 2 });
    for (let i = 0; i < 4; i++) // bridas, para que no parezcan cilindros lisos
      for (const y of [0.35, h - 0.45]) P.toro((i % 2) * 0.32 - 0.16, y, -d / 2 + 0.25 + i * 0.36, 0.1 + (i % 3) * 0.03, 0.018, T.metal, '#2c2a28', { rx: PI / 2, n: 12 });
  },
  horno(P, w, d, h) {
    P.caja(0, 0, 0, w, 0.85, d, T.ladrillo, '#7a4230', { r: 0 });
    P.mete(new THREE.SphereGeometry(1, 28, 14, 0, PI * 2, 0, PI / 2), 0, 0.85, 0, T.ladrillo, '#8a4a34', {
      s: [w * 0.47, h * 0.66, d * 0.48],
    });
    P.cil(0, 1.1, d / 2 - 0.09, 0.45, 0.14, T.liso, '#0c0604', { rx: PI / 2, n: 26 });
    P.toro(0, 1.17, d / 2 - 0.02, 0.48, 0.09, T.liso, '#2a1c16');
    P.cil(0, 1.7, -0.1, 0.24, 2, T.chapa, '#4a4640');
  },
  encimera(P, w, d, h, R) {
    const l = max(w, d),
      lar = w >= d;
    P.caja(0, 0, 0, w * (lar ? 1 : 0.92), h - 0.06, d * (lar ? 0.92 : 1), T.chapa, '#70767a', { k: 0.3, r: 0.02 });
    P.caja(0, h - 0.06, 0, w, 0.06, d, T.metal, '#6c7276', { r: 0.01 });
    for (let a = -l / 2 + 0.5; a < l / 2 - 0.3; a += 0.7 + R() * 0.6) {
      const x = lar ? a : 0,
        z = lar ? 0 : a,
        q = R();
      if (q < 0.4) P.cil(x, h, z, 0.17, 0.2, T.metal, '#8a9096', { n: 20 });
      else if (q < 0.7) for (let i = 0; i < 6; i++) P.cil(x, h + i * 0.02, z, 0.15, 0.016, T.liso, '#d8d2c0', { n: 20 });
      else P.caja(x, h, z, 0.34, 0.03, 0.24, T.tablas, '#8a5a34');
    }
  },
  isla(P, w, d, h) {
    HACE.encimera(P, w, d, h, seededRng(5));
    P.caja(-1.2, h, 0.2, 0.5, 0.03, 0.34, T.tablas, '#7a4a2a');
    P.caja(-1.2, h + 0.05, 0.2, 0.36, 0.05, 0.16, T.liso, '#6a0c0a', { ry: 0.3 });
    P.caja(-0.8, h + 0.02, 0.1, 0.4, 0.015, 0.07, T.metal, '#d0d4d8', { ry: 0.5 });
    P.caja(-0.52, h + 0.02, -0.06, 0.15, 0.03, 0.04, T.liso, '#1a1210', { ry: 0.5 });
    // cazos colgados
    P.cil(0, 2.35, 0, 0.02, 3.4, T.metal, '#6a6e72', { rz: PI / 2, n: 6 });
    for (let i = 0; i < 6; i++) {
      const x = -1.5 + i * 0.6;
      P.cil(x, 1.95, 0, 0.01, 0.42, T.metal, '#777', { n: 5 });
      P.cil(x, 1.82, 0, 0.13 + (i % 3) * 0.02, 0.14, T.metal, i % 2 ? '#9a6a44' : '#7a8086', { n: 20 });
    }
  },
  nevera(P, w, d, h) {
    P.caja(0, 0, 0, w, h, d, T.metal, '#9aa2a6', { r: 0.04 });
    P.caja(0, 0.12, d / 2, w - 0.08, h - 0.2, 0.06, T.metal, '#b0b8bc', { r: 0.02 });
    P.caja(w * 0.36, h * 0.42, d / 2 + 0.07, 0.05, 0.5, 0.05, T.metal, '#33383c');
  },
  mesa(P, w, d, h, R) {
    // mantel hasta el suelo: debajo cabe una persona
    P.cil(0, h - 0.03, 0, w * 0.52, 0.03, T.rayas, '#8f1a16', { n: 32 });
    P.mete(new THREE.CylinderGeometry(w * 0.52, w * 0.58, h - 0.06, 32, 1, true), 0, h / 2 + 0.0, 0, T.tela, '#8a1c18');
    P.cil(0, 0, 0, 0.07, h, T.metal, '#444');
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * PI * 2 + 0.7,
        x = sin(a) * 0.45,
        z = cos(a) * 0.45;
      P.cil(x, h, z, 0.14, 0.012, T.liso, '#d8d0bc', { n: 20 });
      if (R() < 0.6)
        P.mete(new THREE.ConeGeometry(0.08, 0.2, 14), x * 1.25, h + 0.1, z * 1.25, T.rayas, ['#c83a2a', '#2a6aa8', '#c8a02a'][i % 3], {
          rz: R() < 0.4 ? 1.4 : 0,
        });
    }
    P.cil(0, h, 0, 0.23, 0.1, T.liso, '#e0d2b8', { n: 26 });
    P.cil(0, h + 0.1, 0, 0.23, 0.02, T.liso, '#5a0c0a', { n: 26 });
    for (let i = 0; i < 5; i++) P.cil(sin(i * 1.26) * 0.13, h + 0.1, cos(i * 1.26) * 0.13, 0.012, 0.1, T.liso, '#d8d8e8', { n: 6 });
  },
  barra(P, w, d, h) {
    P.caja(0, 0, 0, w * 0.86, h - 0.07, d - 0.1, T.tablas, '#4c2a1a', { r: 0.02 });
    P.caja(0, h - 0.07, 0, w, 0.07, d, T.piedra, '#5a5652', { r: 0.02 });
    P.caja(0, h, 0.9, 0.45, 0.34, 0.45, T.pintura, '#3a3f3a', { r: 0.05 });
    P.caja(-0.1, h + 0.34, 0.9, 0.2, 0.12, 0.34, T.luz, '#5affa0', { ex: 0.7 });
    for (let i = 0; i < 5; i++) P.cil(0.1, h, -1.6 + i * 0.35, 0.05, 0.26, T.liso, ['#2a4a2a', '#4a2a16'][i % 2], { r2: 0.025, n: 12 });
    for (let i = 0; i < 3; i++) {
      P.cil(-0.95, 0, -1.2 + i * 1.2, 0.03, 0.72, T.metal, '#777', { n: 8 });
      P.cil(-0.95, 0.72, -1.2 + i * 1.2, 0.18, 0.08, T.goma, '#5a1614', { n: 20 });
    }
  },
  barco(P, w, d, h) {
    // casco de tablas solapadas: manga y borda cambian de popa a proa
    const N = 18,
      F = 7,
      manga = (u) =>
        (w / 2) * (u < 0.45 ? 0.76 + 0.24 * sin((u / 0.45) * (PI / 2)) : Math.sqrt(max(0.0004, 1 - ((u - 0.45) / 0.55) ** 2.3))),
      borda = (u) => 1.3 + 0.5 * u ** 3 + 0.4 * (1 - u) ** 4,
      pto = (u, t, a, f) => [a * (manga(u) * (0.3 + 0.7 * t ** 0.55) + f), 0.02 + t * borda(u), -d / 2 + u * d - (1 - t) * 0.5 * u ** 4];
    for (const a of [-1, 1])
      for (let j = 0; j < F; j++) {
        const v = [];
        for (let i = 0; i < N; i++) {
          const q = [
            pto(i / N, j / F, a, 0.035),
            pto((i + 1) / N, j / F, a, 0.035),
            pto((i + 1) / N, (j + 1) / F, a, 0),
            pto(i / N, (j + 1) / F, a, 0),
          ];
          const [A, B, C, D] = a > 0 ? [q[0], q[3], q[2], q[1]] : q;
          v.push(...A, ...B, ...C, ...A, ...C, ...D);
          // por dentro y el canto de abajo de cada tabla
          v.push(...A, ...C, ...B, ...A, ...D, ...C);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
        g.computeVertexNormals();
        P.mete(g, 0, 0, 0, T.tablas, j === F - 1 ? '#7a2018' : ['#5a3824', '#4a2c1c', '#523222'][j % 3], { k: j / F });
      }
    // regala, cuadernas, cubierta y espejo de popa
    for (const a of [-1, 1])
      for (let i = 0; i < N; i++) {
        const [x, y, z] = pto(i / N, 1, a, 0),
          [x2, y2, z2] = pto((i + 1) / N, 1, a, 0),
          L = hypot(x2 - x, z2 - z, y2 - y);
        P.caja((x + x2) / 2, (y + y2) / 2 - 0.02, (z + z2) / 2, 0.14, 0.08, L + 0.05, T.tablas, '#8a5a34', {
          ry: Math.atan2(x2 - x, z2 - z),
          rx: -Math.asin((y2 - y) / L),
          r: 0,
        });
        if (i % 3 === 1 && i < 15) P.caja(x * 0.95, 0.9, z, 0.08, y - 0.92, 0.1, T.tablas, '#3a2216', { r: 0 });
      }
    const s = new THREE.Shape([
      ...Array.from({ length: N }, (_, i) => new THREE.Vector2(manga(i / N) * 0.93, -d / 2 + (i / N) * d)),
      ...Array.from({ length: N }, (_, i) => new THREE.Vector2(-manga(1 - (i + 1) / N) * 0.93, d / 2 - ((i + 1) / N) * d)),
    ]);
    P.mete(new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }), 0, 0.95, 0, T.tablas, '#6a4830', { rx: PI / 2 });
    P.caja(0, 0.1, -d / 2 + 0.05, w * 0.72, 1.55, 0.1, T.tablas, '#5a3020', { r: 0 });
    for (const a of [-1, 0, 1]) P.caja(a * 0.7, 1.05, -d / 2 - 0.01, 0.4, 0.35, 0.05, T.luz, '#ffb050', { ex: a ? 0.7 : 0.05, r: 0 });
    // palo, verga, vela rota a tiras y jarcia
    P.cil(0, 0.95, -0.6, 0.11, 2.35, T.corteza, '#4a3222', { r2: 0.08 });
    P.cil(0, 2.75, -0.6, 0.05, 2.5, T.corteza, '#4a3222', { rz: PI / 2, n: 10, ry: 0 });
    for (let i = 0; i < 7; i++) {
      const l = [1.25, 1.5, 0.7, 1.55, 1.35, 0.5, 1.1][i];
      P.caja(
        -1.02 + i * 0.34,
        2.85 - 1.0 - l + 1.0,
        -0.52 + sin(i * 1.7) * 0.05,
        0.33,
        l,
        0.02,
        T.tela,
        i % 3 === 1 ? '#6a2a22' : '#7a7464',
        {
          ry: sin(i * 2.1) * 0.25,
          k: i / 7,
          r: 0,
        },
      );
    }
    for (const a of [-1, 1])
      for (const b of [-0.5, 0, 0.5]) {
        const X = a * manga(0.4) * 0.97,
          dy = 1.75,
          L = hypot(X, dy, b);
        P.mete(new THREE.CylinderGeometry(0.014, 0.014, L, 5), X / 2, 1.3 + dy / 2, -0.6 + b / 2, T.tela, '#8a7a58', {
          rz: Math.atan2(X, dy),
          rx: Math.atan2(b, dy),
        });
      }
    // mascarón: calavera con mandíbula y dientes
    const z = d / 2 - 0.02,
      y = 1.72;
    P.mete(
      esculpe(
        (p) => {
          const x = abs(p[0]);
          let c = bola(p, 0, 0.05, -0.05, 0.25, 0.86, 0.92, 1.06);
          c = une(c, dado([x, p[1], p[2]], 0, -0.13, 0.1, 0.095, 0.1, 0.09, 0.04), 0.1); // hocico
          c = une(c, hueso([x, p[1], p[2]], [0.05, 0.055, 0.2], [0.15, 0.035, 0.15], 0.035, 0.03), 0.04); // ceño
          c = une(c, hueso([x, p[1], p[2]], [0.1, -0.09, 0.16], [0.2, -0.05, 0.02], 0.03, 0.026), 0.04); // pómulo
          c = quita(c, bola([x, p[1], p[2]], 0.088, -0.018, 0.2, 0.062, 1.05, 0.95, 1.5), 0.02);
          c = quita(c, hueso([x, p[1], p[2]], [0.006, -0.07, 0.24], [0.026, -0.125, 0.23], 0.012, 0.024), 0.012);
          c = quita(c, bola([x, p[1], p[2]], 0.21, -0.12, 0.08, 0.07, 1, 1.2, 1.4), 0.04); // sien hundida
          // mandíbula descolgada
          let m = hueso([x, p[1], p[2]], [0.15, -0.14, -0.02], [0.115, -0.34, 0.06], 0.026, 0.034);
          m = une(m, hueso([x, p[1], p[2]], [0.115, -0.34, 0.06], [0, -0.375, 0.17], 0.034, 0.045), 0.03);
          c = une(c, m, 0.02);
          // grietas y poros
          c += 0.006 * Math.exp(-(((p[0] - 0.05 - sin(p[1] * 40) * 0.012) / 0.006) ** 2)) * (p[1] > 0.09 && p[2] > 0 ? 1 : 0);
          return c + sin(p[0] * 70) * sin(p[1] * 63) * sin(p[2] * 58) * 0.0022;
        },
        [-0.27, -0.46, -0.34],
        [0.27, 0.32, 0.27],
        58,
      ),
      0,
      y,
      z,
      T.hormigon,
      '#b3a684',
      { k: 0.3 },
    );
    for (const a of [-1, 1]) {
      P.esf(a * 0.088, y - 0.02, z + 0.125, 0.05, T.liso, '#050303', { n: 12, n2: 10 });
      P.esf(a * 0.088, y - 0.018, z + 0.168, 0.0115, T.luz, '#ff3018', { ex: 2.6, n: 8, n2: 6 });
    }
    // dientes: raíz en el hueso, cada uno a su aire; faltan dos
    for (let i = 0; i < 10; i++) {
      const u = (i - 4.5) / 4.5,
        fz = z + 0.185 - u * u * 0.05;
      if (i !== 6)
        P.mete(
          new THREE.CylinderGeometry(0.0125, 0.0085, 0.058 + (i % 3) * 0.008, 7),
          u * 0.092,
          y - 0.245,
          fz,
          T.liso,
          i % 4 ? '#b8a878' : '#7d6a40',
          { rz: u * 0.12, rx: -0.08 },
        );
      if (i !== 3)
        P.mete(
          new THREE.CylinderGeometry(0.008, 0.0125, 0.052 + (i % 2) * 0.01, 7),
          u * 0.095,
          y - 0.325,
          fz - 0.01,
          T.liso,
          i % 3 ? '#a8986a' : '#6d5a34',
          { rz: -u * 0.1, rx: 0.1 },
        );
    }
    // cañones con aro y portas
    for (const a of [-1, 1])
      for (const c of [-1.3, 0.1]) {
        const X = a * manga((c + d / 2) / d) * 0.88;
        P.caja(X, 0.42, c, 0.1, 0.42, 0.44, T.liso, '#140c08', { r: 0 });
        P.cil(X + a * 0.18, 0.4, c, 0.12, 0.46, T.metal, '#2a2a2c', { rz: (-a * PI) / 2, r2: 0.09 });
        P.toro(X + a * 0.4, 0.63, c, 0.1, 0.03, T.metal, '#3a3a3e', { ry: PI / 2 });
      }
    void h;
  },
  cofre(P, w, d) {
    P.caja(0, 0, 0, w, 0.45, d, T.tablas, '#5a3820');
    P.caja(0, 0.48, -0.32, w, 0.4, 0.2, T.tablas, '#5a3820', { rx: -0.5 });
    P.caja(0, 0.38, 0, w - 0.14, 0.1, d - 0.14, T.metal, '#c89a2a');
    for (const a of [-0.4, 0.4]) P.caja(a, 0, 0, 0.07, 0.47, d + 0.04, T.metal, '#8a6a2a');
  },
  barriles(P, w, d, h) {
    for (const [x, z, r] of [
      [-0.32, -0.3, 0.33],
      [0.33, -0.2, 0.32],
      [0, 0.34, 0.3],
    ]) {
      P.cil(x, 0, z, r, 0.85, T.tablas, '#5a3c24', { n: 18 });
      for (const y of [0.15, 0.68]) P.toro(x, y, z, r + 0.005, 0.02, T.metal, '#3a3632', { rx: PI / 2 });
    }
    void (w + d + h);
  },
  bateria(P) {
    const tambor = (x, y, z, r, l, o = {}) =>
      // casco, dos aros, parche y tensores
      {
        const e = o.rx ? [0, 0, 1] : [0, 1, 0],
          pon = (t, f) => f(x, y + e[1] * t, z + e[2] * t);
        pon(0, (a, b, c) => P.mete(new THREE.CylinderGeometry(r, r, l, 30), a, b, c, T.pintura, '#7a1612', { rx: o.rx || 0, k: 0.3 }));
        for (const s of [-1, 1]) {
          pon((s * l) / 2, (a, b, c) => P.toro(a, b, c, r + 0.008, 0.018, T.metal, '#b8b4a8', { rx: o.rx ? 0 : PI / 2 }));
          pon(s * (l / 2 + 0.004), (a, b, c) =>
            P.mete(new THREE.CylinderGeometry(r - 0.01, r - 0.01, 0.01, 30), a, b, c, T.liso, '#cfc4a4', { rx: o.rx || 0 }),
          );
        }
        for (let i = 0; i < 8; i++) {
          const q = (i / 8) * PI * 2,
            X = cos(q) * (r + 0.015),
            Z = sin(q) * (r + 0.015);
          P.mete(new THREE.CylinderGeometry(0.009, 0.009, l, 5), x + X, y + (o.rx ? Z : 0), z + (o.rx ? 0 : Z), T.metal, '#c8c4b8', {
            rx: o.rx || 0,
          });
        }
      };
    const pata = (x, z, y) => {
      P.cil(x, 0.12, z, 0.014, y - 0.12, T.metal, '#aaa', { n: 6 });
      for (let i = 0; i < 3; i++)
        P.mete(new THREE.CylinderGeometry(0.01, 0.01, 0.34, 5), x + sin(i * 2.1) * 0.12, 0.12, z + cos(i * 2.1) * 0.12, T.metal, '#999', {
          ry: i * 2.1,
          rx: PI / 2 - 0.75 + PI / 2,
        });
    };
    tambor(0, 0.46, 0.2, 0.43, 0.42, { rx: PI / 2 });
    // la cara de la banda, rajada
    P.toro(0, 0.46, 0.425, 0.3, 0.012, T.liso, '#7a1612');
    for (const a of [-1, 1]) P.esf(a * 0.11, 0.55, 0.42, 0.05, T.liso, '#120606', { s: [1, 1.3, 0.3] });
    P.caja(0.03, 0.28, 0.422, 0.3, 0.035, 0.012, T.liso, '#120606', { rz: 0.25, r: 0 });
    P.caja(-0.16, 0.5, 0.424, 0.014, 0.42, 0.008, T.liso, '#1a0a08', { rz: 0.5, r: 0 });
    tambor(-0.24, 1.0, 0.16, 0.17, 0.22);
    tambor(0.24, 1.0, 0.16, 0.18, 0.24);
    tambor(-0.68, 0.62, -0.15, 0.21, 0.15);
    pata(-0.68, -0.15, 0.55);
    tambor(0.68, 0.42, -0.15, 0.25, 0.42);
    for (const [x, z, y, r, i] of [
      [-0.88, 0.25, 1.28, 0.27, 0.22],
      [0.86, 0.28, 1.38, 0.31, -0.28],
      [-0.95, -0.4, 0.92, 0.19, 0.03],
    ]) {
      pata(x, z, y);
      P.mete(new THREE.CylinderGeometry(0.06, r, 0.035, 30), x, y, z, T.metal, '#b8902c', { rz: i });
      P.esf(x, y + 0.02, z, 0.045, T.metal, '#d0a840', { n: 10, n2: 8 });
    }
    P.cil(0, 0, -0.55, 0.03, 0.48, T.metal, '#888', { n: 8 });
    P.cil(0, 0.48, -0.55, 0.19, 0.09, T.goma, '#2a1210', { n: 22 });
    for (const a of [-1, 1])
      P.mete(new THREE.CylinderGeometry(0.008, 0.012, 0.4, 6), -0.66 + a * 0.05, 0.72, -0.12, T.tablas, '#c8a878', {
        rx: PI / 2,
        ry: a * 0.4,
      });
  },
  altavoz(P, w, d, h) {
    P.caja(0, 0, 0, w, h, d, T.liso, '#141416', { r: 0.03 });
    for (const [y, r] of [
      [0.55, 0.36],
      [1.3, 0.28],
      [1.75, 0.12],
    ])
      P.cil(0, y, d / 2 - 0.02, r, 0.05, T.goma, '#2a2a2e', { rx: PI / 2, r2: r * 0.6, n: 26 });
  },
  organo(P, w, d, h) {
    // mueble con paneles, dos teclados, pedales y tubos con su boca
    P.caja(0, 0, -0.12, w, h, d * 0.55, T.tablas, '#42200f');
    for (const a of [-1, 1]) {
      P.caja(a * (w / 2 - 0.05), 0, 0.12, 0.1, h + 0.1, d * 0.85, T.tablas, '#5a2e18', { r: 0.02 });
      P.cil(a * (w / 2 - 0.05), h + 0.1, 0.12, 0.07, 0.12, T.metal, '#a8842a', { r2: 0.02, n: 12 });
    }
    for (let i = 0; i < 4; i++) P.caja(-w / 2 + 0.32 + i * 0.455, 0.14, 0.11, 0.36, 0.42, 0.03, T.tablas, '#5a3018', { r: 0.012 });
    for (let t = 0; t < 2; t++) {
      const y = 0.68 + t * 0.12,
        z = 0.27 - t * 0.16;
      P.caja(0, y - 0.05, z, w - 0.2, 0.05, 0.24, T.tablas, '#30160a', { r: 0 });
      const n = 26,
        q = (w - 0.26) / n;
      for (let i = 0; i < n; i++) {
        if ((i * 7 + t * 5) % 19 === 4) continue; // teclas que faltan
        const u = (i * 5 + t) % 13 === 3 ? 0.018 : 0;
        P.caja(-w / 2 + 0.13 + q * (i + 0.5), y - u, z, q * 0.9, 0.022, 0.2, T.liso, i % 9 === 5 ? '#8a3a28' : '#d2c8a8', { r: 0 });
        if (i % 7 !== 2 && i % 7 !== 6)
          P.caja(-w / 2 + 0.13 + q * (i + 1), y + 0.022, z - 0.035, q * 0.5, 0.018, 0.12, T.liso, '#0c0808', { r: 0 });
      }
    }
    for (const a of [-1, 1])
      for (let i = 0; i < 4; i++)
        P.cil(a * (0.62 + (i % 2) * 0.13), 0.97 + (i > 1) * 0.09, 0.12, 0.024, 0.05, T.liso, '#d8ccaa', { rx: PI / 2, n: 10 });
    P.caja(0, h - 0.02, 0.1, 0.62, 0.34, 0.02, T.liso, '#b8a880', { rx: -0.3, r: 0 });
    for (let i = 0; i < 4; i++) P.caja(0, h + 0.05 + i * 0.065, 0.105 - i * 0.02, 0.5, 0.012, 0.012, T.liso, '#3a1410', { rx: -0.3, r: 0 });
    for (let i = 0; i < 7; i++)
      P.caja(-0.45 + i * 0.15, 0.06, 0.32, 0.06, 0.04, 0.4, T.tablas, i % 3 ? '#7a5030' : '#2a1408', { rx: 0.1, r: 0 });
    for (let i = 0; i < 13; i++) {
      const x = -w / 2 + 0.16 + (i * (w - 0.32)) / 12,
        a = abs(6 - i),
        r = 0.045 + a * 0.004,
        L = 0.75 + a * 0.13 - (i === 8) * 0.35;
      P.cil(x, h, -0.24, r * 0.35, 0.16, T.metal, '#8a6a22', { r2: r, n: 14 });
      P.cil(x, h + 0.16, -0.24, r, L, T.metal, i === 8 ? '#6a5a30' : '#a8842a', { n: 14, rz: i === 8 ? 0.12 : 0 });
      P.caja(x, h + 0.22, -0.24 + r * 0.93, r * 1.1, 0.06, 0.02, T.liso, '#0c0805', { r: 0 });
      P.toro(x - (i === 8) * 0.04, h + 0.16 + L, -0.24, r, 0.01, T.metal, '#d0aa48', { rx: PI / 2, n: 14 });
    }
    P.caja(0, h + 0.5, -0.17, w - 0.2, 0.05, 0.04, T.tablas, '#5a2e18', { r: 0 });
    void d;
  },
  tocador(P, w, d, h) {
    P.caja(0, h - 0.22, 0, w, 0.08, d, T.tablas, '#5a4030');
    for (const a of [-1, 1]) P.caja(a * (w / 2 - 0.2), 0, 0, 0.36, h - 0.22, d - 0.06, T.tablas, '#4c3628');
    P.caja(0, h, -d / 2 + 0.05, w - 0.3, 1.15, 0.05, T.metal, '#222c34', { r: 0 });
    for (let i = 0; i < 9; i++)
      P.esf(-w / 2 + 0.25 + (i * (w - 0.5)) / 8, h + 1.22, -d / 2 + 0.1, 0.05, T.luz, '#ffd9a0', {
        ex: i % 4 === 1 ? 0.05 : 2.6,
        n: 10,
        n2: 8,
      });
    P.esf(-0.6, h + 0.04, 0.05, 0.17, T.tela, '#7a5a30', {});
    P.esf(-0.66, h + 0.06, 0.2, 0.03, T.liso, '#eee');
    P.esf(-0.54, h + 0.06, 0.2, 0.03, T.liso, '#eee');
    P.cil(0.6, h - 0.14, 0.1, 0.03, 0.16, T.liso, '#b02a3a');
  },
  perchero(P, w, d, h, R) {
    P.cil(0, h - 0.05 - w / 2, 0, 0.02, w, T.metal, '#888', { rz: PI / 2, n: 8 });
    for (const a of [-1, 1]) {
      P.cil(a * (w / 2 - 0.05), 0.08, 0, 0.022, h - 0.12, T.metal, '#888', { n: 8 });
      P.caja(a * (w / 2 - 0.05), 0.07, 0, 0.05, 0.04, d, T.metal, '#777', { r: 0 });
      for (const b of [-1, 1]) P.esf(a * (w / 2 - 0.05), 0.045, b * (d / 2 - 0.04), 0.045, T.goma, '#111', { n: 8, n2: 6 });
    }
    // pieles vacías colgadas: hombros caídos, barriga clara, mangas con mano, perneras y la cabeza volcada
    for (let i = 0; i < 6; i++) {
      const X = -w / 2 + 0.35 + i * 0.46,
        c = ['#5a3a1c', '#7a5a20', '#4a2420', '#3a3a44', '#6a4a2a', '#2a3a2a'][i],
        cl = ['#8a6a44', '#a89058', '#7a5a4a', '#6a6a70', '#9a7a50', '#5a6a50'][i],
        g = (R() - 0.5) * 0.7 + 0.35,
        S = sin(g),
        C = cos(g),
        en = (x, z) => [X + z * C + x * S, z * -S + x * C],
        pon = (x, y, z, rx, ry, rz, t, col, k = 0) => {
          const [a, b] = en(x, z);
          P.mete(new THREE.SphereGeometry(1, 14, 10), a, y, b, t, col, { s: [rx, ry, rz], ry: g + PI / 2, k });
        };
      P.toro(X, h - 0.1, 0, 0.035, 0.006, T.metal, '#aaa', { ry: g, n: 12 });
      pon(0, h - 0.3, 0, 0.24, 0.1, 0.09, T.tela, c, R());
      pon(0, h - 0.68, 0, 0.2, 0.42, 0.1, T.tela, c, R());
      pon(0, h - 0.72, 0.045, 0.13, 0.28, 0.075, T.tela, cl);
      for (let j = 0; j < 4; j++) {
        const [a, b] = en(0, 0.122);
        P.caja(a, h - 0.86 + j * 0.09, b, 0.09, 0.012, 0.012, T.liso, '#1a0a08', { ry: g + PI / 2, rz: 0.3, r: 0 });
      }
      for (const b of [-1, 1]) {
        pon(b * 0.25, h - 0.68, 0.01, 0.065, 0.4, 0.06, T.tela, c, R());
        pon(b * 0.26, h - 1.1, 0.02, 0.06, 0.09, 0.045, T.tela, cl);
        pon(b * 0.1, h - 1.3, 0, 0.085, 0.38, 0.075, T.tela, c, R());
        if (i % 2 === 0) pon(b * 0.075, h - 0.33, 0.27, 0.03, 0.035, 0.02, T.liso, '#070404');
        if (i % 2 === 0) pon(b * 0.13, h - 0.18, 0.1, 0.055, 0.07, 0.03, T.tela, c);
      }
      if (i % 2 === 0) {
        pon(0, h - 0.3, 0.14, 0.15, 0.13, 0.14, T.tela, c, R());
        pon(0, h - 0.41, 0.24, 0.08, 0.055, 0.07, T.tela, cl);
      }
    }
  },
  maniqui(P, w, d, h) {
    P.cil(0, 0, 0, 0.26, 0.04, T.metal, '#333');
    P.cil(0, 0, 0, 0.02, 0.9, T.metal, '#555', { n: 6 });
    P.esf(0, 1.15, 0, 0.23, T.tela, '#b0a48c', { s: [0.95, 1.55, 0.7] });
    P.cil(0, 1.48, 0, 0.055, 0.16, T.tela, '#b0a48c');
    P.esf(0.02, 1.74, 0.02, 0.125, T.liso, '#c9bfa8', { s: [0.9, 1.2, 1] });
    for (const a of [-1, 1]) P.caja(a * 0.045, 1.72, 0.135, 0.05, 0.012, 0.01, T.liso, '#3a0806', { rz: a * 0.7, r: 0 });
    void (w + d + h);
  },
  banco(P, w, d, h) {
    HACE.encimera(P, w, d, h - 0.02, seededRng(9));
    P.esf(-0.6, h + 0.2, 0, 0.2, T.metal, '#6a6e72');
    for (const a of [-1, 1]) P.esf(-0.6 + a * 0.08, h + 0.24, 0.17, 0.045, T.luz, '#ff2a14', { ex: a > 0 ? 3 : 0.1, n: 10, n2: 8 });
    P.caja(0.3, h, 0.05, 0.5, 0.06, 0.06, T.metal, '#9a4a2a', { ry: 0.5 });
    P.caja(0, h + 0.4, -d / 2 + 0.03, w, 1, 0.04, T.tablas, '#5a4630', { r: 0 });
    for (let i = 0; i < 6; i++)
      P.caja(-1 + i * 0.38, h + 0.6, -d / 2 + 0.08, 0.05, 0.45 - (i % 3) * 0.1, 0.03, T.metal, '#8a8f94', { rz: (i % 2) * 0.12 });
  },
  traje(P) {
    // la silla del quinto traje; el traje va aparte porque gira la cabeza
    P.caja(0, 0.4, 0, 0.7, 0.06, 0.6, T.tablas, '#4a3626', { r: 0.015 });
    P.caja(0, 0.46, -0.28, 0.66, 0.16, 0.05, T.tablas, '#4a3626', { r: 0.01 });
    P.caja(0, 1.0, -0.3, 0.66, 0.2, 0.05, T.tablas, '#4a3626', { r: 0.01 });
    for (const a of [-1, 1]) {
      P.caja(a * 0.31, 0, 0.25, 0.06, 0.42, 0.06, T.tablas, '#3e2c1e', { r: 0 });
      P.caja(a * 0.31, 0, -0.29, 0.06, 1.24, 0.06, T.tablas, '#3e2c1e', { r: 0 });
    }
    P.caja(0, 0.16, 0, 0.62, 0.05, 0.04, T.tablas, '#3e2c1e', { r: 0 });
  },
  cubos(P, w) {
    for (let i = 0; i < 2; i++) {
      const x = -w / 4 + (i * w) / 2;
      P.cil(x, 0, 0, 0.33, 0.9, T.goma, i ? '#2a3a2e' : '#26282c', { r2: 0.38, n: 20 });
      P.cil(x, 0.9, 0, 0.4, 0.06, T.goma, '#1c1e20', { n: 20, rz: i ? 0.25 : 0 });
    }
    P.esf(0.05, 0.22, 0.45, 0.26, T.goma, '#121214', { s: [1, 0.8, 0.9] });
  },
};
