// El restaurante en 3D: salas, muebles, dibujos, sangre y lámparas que fallan. Todo con piezas, sin archivos que descargar.
import * as THREE from 'three';
import { Piezas, T, materialEscena } from '../abierto/escena.js';
import { quinto } from './quinto.js';
import { esculpe, une, quita, bola, hueso, dado } from './esculpe.js';
import { ALTO, SALAS, TRAMOS, HUECOS, MUEBLES, ENCARGOS, BOTELLAS, CAMARAS, sala } from './plano.js';
import { AGUA } from './sucesos.js';
import { seededRng } from '../engine.js';
const { PI, sin, cos, max, min, abs, hypot } = Math;
// piel de cada sala: [suelo, color, pared, color, dato de la pared]
const PIEL = {
  oficina: [T.tablas, '#4a3222', T.papel, '#3c4a40', 0],
  pasI: [T.ajedrez, '#fff', T.papel, '#6a2620', 0],
  pasD: [T.ajedrez, '#fff', T.papel, '#28465a', 0],
  trastero: [T.hormigon, '#4a4844', T.ladrillo, '#6a4034', 0],
  banos: [T.azulejo, '#7c8a84', T.azulejo, '#9db0a4', 5],
  maquinas: [T.hormigon, '#3c3c40', T.hormigon, '#4c4e52', 0],
  cocina: [T.azulejo, '#6b6a66', T.azulejo, '#c2bfb2', 6],
  comedor: [T.moqueta, '#3a1030', T.papel, '#5c1e3c', 0],
  rincon: [T.tablas, '#3d4a50', T.papel, '#17414e', 0],
  escenario: [T.tablas, '#6a3a22', T.tela, '#5a0d12', 0],
  camerinos: [T.moqueta, '#2c1420', T.papel, '#5a4a26', 0],
  taller: [T.hormigon, '#38362f', T.chapa, '#4a4e4c', 0],
  almacen: [T.hormigon, '#46443f', T.ladrillo, '#6d5a4c', 0],
  trasero: [T.hormigon, '#3c3a38', T.ladrillo, '#5a4a44', 0],
};
// lámparas: x, z, color, fuerza y cómo falla (0 fija, 1 parpadea, 2 casi muerta)
const LUCES = [
  [0, 13, '#ffd9a0', 7, 0],
  [-6, 5, '#ff5a3a', 4.5, 1],
  [-6, 12, '#ffd2a0', 5, 2],
  [6, 5, '#a8c8ff', 5, 2],
  [6, 12.6, '#ffc890', 5, 1],
  [-12, 14, '#ffcf8a', 5, 1],
  [-12.4, 6, '#b8ffdc', 6, 1],
  [0, 6, '#ff3a20', 6, 0],
  [13.6, 9, '#e8f4ff', 7, 1],
  [17, 5, '#e8f4ff', 5, 2],
  [-4.2, -4.4, '#ff8a4a', 6, 1],
  [5.6, -4.2, '#ff5a78', 6, 2],
  [-15, -3.4, '#3fb8c8', 6, 1],
  [1, -13.4, '#ff2c20', 9, 0],
  [-10.5, -11.4, '#ffd9a0', 6, 1],
  [-17, -13, '#c89aff', 4, 2],
  [10, -12.6, '#dff0d0', 5, 1],
  [17.6, -8, '#ffd9a0', 5, 2],
  [13.8, -3, '#ffcf9a', 5, 1],
  [-14, -18, '#ff4a30', 4, 1],
  [2, -18, '#cfe0ff', 4, 2],
  [16, -18, '#5aff8a', 5, 0],
];
const lienzo = (w, h, f) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};
// ---------- muebles ----------
// Se construyen centrados en su sitio y mirando hacia +z; el plano dice cuántos cuartos de vuelta giran.
const HACE = {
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
      P.caja((R() - 0.5) * 0.12, y, (R() - 0.5) * 0.12, w * s, a, d * s, T.paja, ['#8a6a44', '#7a5c3a', '#94744c'][Math.floor(R() * 3)], {
        ry: (R() - 0.5) * 0.4,
        k: R(),
        r: 0.015,
      });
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
    for (const a of [-1, 0, 1]) for (const b of [-1, 1]) c(a * (l / 2 - 0.05), 0, b * (f / 2 - 0.04), 0.05, h, 0.05, T.metal, '#55595c');
    for (const y of [0.18, 0.72, 1.28, 1.84]) {
      c(0, y, 0, l, 0.04, f, T.chapa, '#5a5e60', { r: 0 });
      let a = -l / 2 + 0.25;
      while (a < l / 2 - 0.3) {
        const q = R(),
          g = 0.22 + R() * 0.3;
        if (q < 0.45)
          c(a + g / 2, y + 0.04, 0, g, 0.18 + R() * 0.22, f * 0.75, T.paja, ['#8a6a44', '#6f5638'][q < 0.2 ? 0 : 1], { k: R(), r: 0.01 });
        else if (q < 0.7)
          P.cil(
            lar ? a + 0.12 : 0,
            y + 0.04,
            lar ? 0 : a + 0.12,
            0.1,
            0.24,
            T.metal,
            ['#a82a20', '#c9b23a', '#6f8a4a'][Math.floor(R() * 3)],
            { n: 14 },
          );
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
      P.caja(-w / 2 + 0.02, h + 0.35, z, 0.03, 0.95, 0.8, T.metal, '#28323a', { r: 0 });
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
    P.caja(0, h - 0.06, 0, w, 0.06, d, T.metal, '#a8aeb2', { r: 0.01 });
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
const ROJO = new THREE.Color('#ff1a08');
// ondas del agua: relieve suave que se repite
function ondas() {
  const n = 128,
    d = new Uint8Array(n * n * 4),
    a = (2 * PI) / n;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const u = cos(x * a * 3 + sin(y * a * 2) * 1.5) + 0.6 * cos((x + y) * a * 5),
        v = cos(y * a * 4 + sin(x * a * 3) * 1.2) + 0.6 * cos((x - y) * a * 6),
        i = (y * n + x) * 4;
      d.set([128 + u * 34, 128 + v * 34, 235, 255], i);
    }
  const t = new THREE.DataTexture(d, n, n);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}
const LETRERO = {
  oficina: 'OFICINA',
  trastero: 'TRASTERO',
  banos: 'BAÑOS',
  maquinas: 'MÁQUINAS',
  cocina: 'COCINA',
  comedor: 'COMEDOR',
  rincon: 'RINCÓN MARINO',
  camerinos: 'CAMERINOS',
  taller: 'TALLER',
  almacen: 'ALMACÉN',
  escenario: 'ESCENARIO',
  trasero: 'SOLO PERSONAL',
};
const cristal = () => {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d'),
    R = seededRng(12),
    r = g.createRadialGradient(256, 256, 0, 256, 256, 256);
  for (const [p, v] of [
    [0, 1],
    [0.13, 0.98],
    [0.24, 0.7],
    [0.36, 0.5],
    [0.44, 0.52],
    [0.52, 0.34],
    [0.68, 0.17],
    [0.86, 0.05],
    [1, 0],
  ])
    r.addColorStop(p, `rgb(${[255, 248, 232].map((k) => Math.round(k * v)).join()})`);
  g.fillStyle = r;
  g.fillRect(0, 0, 512, 512);
  g.globalCompositeOperation = 'multiply';
  for (let i = 0; i < 26; i++) {
    const a = R() * 6.28,
      d = R() * 190,
      x = 256 + cos(a) * d,
      y = 256 + sin(a) * d,
      q = g.createRadialGradient(x, y, 0, x, y, 14 + R() * 50);
    q.addColorStop(0, `rgba(120,110,95,${0.1 + R() * 0.2})`);
    q.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = q;
    g.fillRect(0, 0, 512, 512);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
export class Edificio {
  constructor(calidad, noche, gore, tono = null) {
    this.tono = tono; // el modo historia pone otra luz
    const tn = tono || {};
    const s = (this.s = new THREE.Scene());
    const R = seededRng(77 + noche);
    s.background = new THREE.Color(tn.fondo || '#010102');
    s.fog = new THREE.FogExp2(tn.fondo || '#020203', tn.niebla ?? 0.052);
    this.U = { uT: { value: 0 }, uV: { value: 0 }, uNieve: { value: 0 }, uMojado: { value: 0.12 } };
    this.sin = tn.sin;
    this.mat = materialEscena(this.U, tn.nuevo);
    s.add((this.hemi = new THREE.HemisphereLight('#7f8fb0', tn.suelo || '#241a16', 0.2)));
    const Z = {},
      zona = (k) => (Z[k] ||= new Piezas());
    for (const k in SALAS) {
      const [x0, z0, x1, z1] = SALAS[k].r,
        [ts, cs] = PIEL[k],
        P = zona(k),
        w = x1 - x0,
        d = z1 - z0,
        x = (x0 + x1) / 2,
        z = (z0 + z1) / 2;
      P.caja(x, -0.1, z, w, 0.1, d, ts, cs, { r: 0, ex: k === 'cocina' ? 2.2 : 3.2 });
      P.caja(
        x,
        ALTO,
        z,
        w,
        0.1,
        d,
        k === 'maquinas' || k === 'trasero' || k === 'almacen' ? T.hormigon : T.placa,
        k === 'escenario' ? '#1a1416' : '#6a6862',
        { r: 0 },
      );
    }
    // paredes: cada cara con la piel de su sala
    const cara = (x, z, w, d, y, h) => {
      const zz = w > d; // a lo ancho
      for (const q of [-1, 1]) {
        const k = sala(x + (zz ? 0 : q * 0.3), z + (zz ? q * 0.3 : 0));
        if (!k) continue;
        const [, , tp, cp, ex] = PIEL[k];
        if (zz) zona(k).caja(x, y, z + q * 0.06, w, h, 0.12, tp, cp, { r: 0, ex });
        else zona(k).caja(x + q * 0.06, y, z, 0.12, h, d, tp, cp, { r: 0, ex });
        if (y < 0.1) {
          const o = [T.liso, '#120c0a', { r: 0 }];
          if (zz) zona(k).caja(x, 0, z + q * 0.13, w, 0.14, 0.03, ...o);
          else zona(k).caja(x + q * 0.13, 0, z, 0.03, 0.14, d, ...o);
        }
      }
    };
    for (const [x, z, w, d] of TRAMOS) {
      // se parte por salas para que cada tramo lleve su color
      const l = max(w, d),
        lar = w > d,
        cortes = new Set([-l / 2, l / 2]);
      for (const k in SALAS)
        for (const v of lar ? [SALAS[k].r[0], SALAS[k].r[2]] : [SALAS[k].r[1], SALAS[k].r[3]]) {
          const u = v - (lar ? x : z);
          if (abs(u) < l / 2 - 0.02) cortes.add(u);
        }
      const C = [...cortes].sort((a, b) => a - b);
      for (let i = 1; i < C.length; i++) {
        const m = (C[i] + C[i - 1]) / 2,
          q = C[i] - C[i - 1];
        cara(lar ? x + m : x, lar ? z : z + m, lar ? q : w, lar ? d : q, 0, ALTO);
      }
    }
    // dinteles y marcos
    const P0 = zona('marcos');
    for (const h of HUECOS) {
      const zz = h.e === 'z';
      cara(h.x, h.z, zz ? h.w : 0.24, zz ? 0.24 : h.w, 2.7, ALTO - 2.7);
      if (h.w > 8) continue;
      for (const a of [-1, 1])
        P0.caja(
          h.x + (zz ? (a * h.w) / 2 : 0),
          0,
          h.z + (zz ? 0 : (a * h.w) / 2),
          zz ? 0.12 : 0.34,
          2.72,
          zz ? 0.34 : 0.12,
          T.tablas,
          '#2a1a12',
          { r: 0.015 },
        );
      P0.caja(h.x, 2.62, h.z, zz ? h.w : 0.34, 0.12, zz ? 0.34 : h.w, T.tablas, '#2a1a12', { r: 0.015 });
    }
    // muebles
    for (const m of MUEBLES) {
      if (tn.sin?.includes(m.t)) continue;
      const P = zona(sala(m.x, m.z)),
        q = m.g % 2;
      // los largos (estantes, encimeras) ya vienen medidos en el mundo; el resto se gira
      const fijo = [
        'estante',
        'encimera',
        'lavabos',
        'barra',
        'barco',
        'mesa',
        'cajas',
        'barriles',
        'perchero',
        'carrito',
        'isla',
        'tubos',
      ].includes(m.t);
      P.en(m.x, 0, m.z, fijo ? 0 : [0, PI / 2, PI, -PI / 2][m.g], () =>
        HACE[m.t](P, !fijo && q ? m.d : m.w, !fijo && q ? m.w : m.d, m.h, R),
      );
    }
    this.extras(zona, R);
    for (const k in Z) {
      const m = Z[k].malla(this.mat);
      if (!m) continue;
      m.name = k;
      s.add(m);
    }
    this.cortinas();
    this.pegatinas(R, noche, gore);
    this.puertas();
    this.lamparas(calidad);
    this.motas();
    // linterna de mano, con el dibujo del cristal
    const li = (this.li = new THREE.SpotLight('#ffeccb', 0, 24, 0.5, 0.75, 1.15));
    li.castShadow = calidad > 0;
    li.shadow.mapSize.setScalar(calidad > 1 ? 1024 : 512);
    li.shadow.camera.near = 0.15;
    li.shadow.bias = -0.0008;
    li.shadow.normalBias = 0.02;
    // cristal rayado: centro fuerte, un anillo y el borde que se deshace; nada de disco recortado
    li.map = cristal();
    li.angle = 0.6;
    li.penumbra = 1;
    s.add(li, li.target);
    if (calidad > 0) s.add((this.re = new THREE.PointLight('#fff', 0, 7, 1.6)));
    // lo que cambia: botellas y luces de encargo
    this.bot = BOTELLAS.map((b) => {
      const m = this.botella();
      const y = { '13,8.2': 0.95, '18.8,7': 0, '9.1,-4': 1.1, '2,15': 0 }[`${b.x},${b.z}`] || 0;
      m.position.set(b.x, y, b.z);
      s.add(m);
      return m;
    });
    this.av = (tn.enc || ENCARGOS.flatMap((e) => (e.lleva ? [e, e.lleva] : [e]))).map((e) => {
      const g = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), new THREE.MeshBasicMaterial({ color: '#ff3a1a', fog: false }));
      g.position.set(e.x, 1.5, e.z);
      const h = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: halo(), color: '#ff4a20', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }),
      );
      h.scale.setScalar(0.9);
      g.add(h);
      g.visible = false;
      s.add(g);
      return { k: e.k, g };
    });
    this.t = 0;
    this.ap = 0;
    this.sucesos();
  }
  // lo que hace falta para los sucesos de cada noche: agua, el traje de pie y la luz roja
  sucesos() {
    this.roja = 0;
    this.agua = AGUA.map((k) => {
      const [x0, z0, x1, z1] = SALAS[k].r,
        m = new THREE.Mesh(
          new THREE.PlaneGeometry(x1 - x0, z1 - z0, 1, 1),
          new THREE.MeshStandardMaterial({ color: '#0b1a1c', roughness: 0.04, metalness: 0.55, transparent: true, opacity: 0.72 }),
        );
      m.material.normalMap = ondas();
      m.material.normalMap.repeat.set((x1 - x0) / 3, (z1 - z0) / 3);
      m.material.normalScale.setScalar(0.5);
      m.rotation.x = -PI / 2;
      m.position.set((x0 + x1) / 2, 0.035, (z0 + z1) / 2);
      m.visible = false;
      this.s.add(m);
      return m;
    });
    // el quinto traje, sentado en el taller: gira la cabeza para mirar, y entonces se le encienden los ojos
    this.sentado = quinto(this.mat);
    const tr = MUEBLES.find((m) => m.t === 'traje'),
      { g: gs, H } = this.sentado;
    gs.position.set(tr.x, -0.36, tr.z);
    gs.rotation.y = (tr.g * PI) / 2;
    gs.visible = !this.sin?.includes('traje');
    H.tronco.rotation.set(0.12, 0, -0.05);
    for (const a of ['I', 'D']) {
      H['muslo' + a].rotation.set(-1.42, 0, a === 'I' ? -0.1 : 0.12);
      H['pierna' + a].rotation.x = 1.36;
      H['brazo' + a].rotation.set(-0.42, 0, a === 'I' ? -0.1 : 0.1);
    }
    H.faldon.rotation.x = -0.5;
    this.mira = new THREE.Group();
    for (const a of [-1, 1]) {
      const o = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff3a18' }));
      o.material.color.multiplyScalar(5);
      o.position.set(0.04 + a * 0.1, 0.34 - a * 0.025, 0.3);
      this.mira.add(o);
    }
    this.mira.visible = false;
    H.cabeza.add(this.mira);
    this.s.add(gs);
    this.muerto = quinto(this.mat).g;
    this.muerto.visible = false;
    this.s.add(this.muerto);
  }
  botella() {
    const P = new Piezas();
    P.cil(0, 0, 0, 0.055, 0.2, T.pintura, '#2c5a34', { n: 14 });
    P.cil(0, 0.2, 0, 0.055, 0.07, T.pintura, '#2c5a34', { r2: 0.02, n: 14 });
    P.cil(0, 0.27, 0, 0.02, 0.07, T.pintura, '#2c5a34', { n: 10 });
    P.cil(0, 0.05, 0, 0.057, 0.1, T.liso, '#d8c89a', { n: 14 });
    const m = P.malla(this.mat);
    m.castShadow = false;
    return m;
  }
  extras(zona, R) {
    // escenario: guirnalda de focos, lunas de cartón
    const E = zona('escenario');
    for (let i = 0; i < 11; i++)
      E.esf(-4.6 + i * 1.12, 0.08, -10.2, 0.07, T.luz, ['#ff5a3a', '#ffd06a'][i % 2], { ex: i % 3 ? 1.6 : 0.05, n: 10, n2: 8 });
    // la luna de queso: cartón con bombillas en el canto, cráteres, cara y puntal por detrás
    const luna = new THREE.Shape();
    luna.absarc(0, 0, 1.3, -0.55, PI + 0.55, false);
    E.mete(new THREE.ExtrudeGeometry(luna, { depth: 0.09, bevelEnabled: false, curveSegments: 40 }), 1, 0.7, -15.65, T.pintura, '#a8862c', {
      k: 0.4,
    });
    for (const [x, y, r] of [
      [-0.8, 0.45, 0.19],
      [0.85, 0.2, 0.15],
      [0.1, 1.0, 0.13],
      [-0.35, 0.95, 0.07],
      [0.75, 0.75, 0.09],
      [-0.95, -0.05, 0.1],
    ]) {
      E.cil(1 + x, 0.7 + y, -15.55, r, 0.012, T.liso, '#5e4612', { rx: PI / 2, n: 22 });
      E.toro(1 + x, 0.7 + y, -15.55, r, 0.018, T.liso, '#c8a448', { n: 22 });
    }
    for (const a of [-1, 1]) {
      E.esf(1 + a * 0.34, 1.15, -15.54, 0.15, T.liso, '#0a0605', { s: [0.8, 1.25, 0.25] });
      E.esf(1 + a * 0.34, 1.13, -15.5, 0.028, T.luz, '#ff2a14', { ex: a > 0 ? 2.6 : 0.05, n: 8, n2: 6 });
      E.caja(1 + a * 0.34, 0.45, -15.54, 0.05, 0.55, 0.012, T.liso, '#3a0806', { r: 0 });
    }
    for (let i = 0; i < 11; i++) {
      const q = (i - 5) / 5;
      E.caja(1 + q * 0.62, 0.5 + q * q * 0.2, -15.545, 0.1, 0.17 - 0.06 * q * q, 0.03, T.liso, i % 4 === 2 ? '#0a0605' : '#d2c49a', {
        rz: q * 0.5,
        r: 0,
      });
    }
    for (let i = 0; i < 15; i++) {
      const a = -0.35 + (i / 14) * (PI + 0.7);
      E.esf(1 + cos(a) * 1.3, 0.7 + sin(a) * 1.3, -15.58, 0.05, T.luz, '#ffc860', { ex: [2, 2, 0.03, 1.6, 0.4][i % 5], n: 8, n2: 6 });
    }
    E.caja(1, 3.1, -11.2, 11, 0.09, 0.09, T.metal, '#2a2a2c');
    for (let i = 0; i < 5; i++) E.cil(-3 + i * 2, 2.72, -11.2, 0.12, 0.34, T.liso, '#161618', { rx: 0.5, r2: 0.09 });
    // comedor: sillas, globos y banderines
    const C = zona('comedor');
    for (const m of MUEBLES.filter((q) => q.t === 'mesa'))
      for (let i = 0; i < 3; i++) {
        const a = i * 2.1 + m.x,
          x = m.x + sin(a) * 1.12,
          z = m.z + cos(a) * 1.12,
          caida = R() < 0.25;
        C.en(x, caida ? 0.2 : 0, z, a + PI, () => {
          const o = caida ? { rx: PI / 2 } : {};
          if (caida) return void C.caja(0, 0, 0, 0.42, 0.42, 0.06, T.tablas, '#5a3420', { ...o, rx: 0, ry: 0.4 });
          C.caja(0, 0.42, 0, 0.4, 0.05, 0.4, T.tablas, '#6a3a22');
          C.caja(0, 0.5, -0.18, 0.4, 0.45, 0.04, T.tablas, '#6a3a22');
          for (const u of [-1, 1]) for (const v of [-1, 1]) C.cil(u * 0.16, 0, v * 0.16, 0.02, 0.42, T.metal, '#555', { n: 6 });
        });
      }
    for (let i = 0; i < 34; i++) {
      const u = i / 33,
        x = -9.6 + u * 21.2,
        y = 3.1 - 0.35 * abs(sin(u * PI * 4));
      C.mete(new THREE.ConeGeometry(0.12, 0.26, 3), x, y, -4.2, T.liso, ['#8a1a16', '#a8862a', '#1c4a6a'][i % 3], {
        rx: PI,
        s: [1, 1, 0.12],
      });
    }
    for (let i = 0; i < 9; i++) {
      const x = -8.8 + R() * 19.5,
        z = -9.2 + R() * 10.4;
      C.esf(x, 3.12, z, 0.17, T.pintura, ['#7a1412', '#123a5a', '#7a5a12'][i % 3], { s: [1, 1.2, 1] });
      C.cil(x, 1.9 + R() * 0.4, z, 0.004, 1, T.liso, '#999', { n: 4 });
    }
    // tubos por el techo de los pasillos y del cuarto de máquinas
    for (const [k, x, z, l, e] of [
      ['pasI', -4.4, 9, 14, 'z'],
      ['pasD', 4.4, 9, 14, 'z'],
      ['trasero', 0, -16.5, 40, 'x'],
      ['trasero', 0, -16.8, 40, 'x'],
      ['maquinas', -1, 6, 8, 'z'],
      ['almacen', 12.5, -7, 18, 'z'],
    ])
      zona(k).cil(x, 3.1 - l / 2, z, 0.07, l, T.metal, '#5a4a40', e === 'z' ? { rx: PI / 2, n: 10 } : { rz: PI / 2, n: 10 });
    // puerta de atrás, con su luz verde de salida
    const D = zona('trasero');
    D.caja(19.8, 0, -18, 0.1, 2.2, 1.2, T.chapa, '#4a5a50', { k: 0.2 });
    D.caja(19.7, 1.05, -18, 0.08, 0.08, 0.9, T.metal, '#b02a1a');
    D.caja(19.75, 2.35, -18, 0.08, 0.26, 0.7, T.luz, '#3aff7a', { ex: 1.6 });
    // cristalera tapiada del comedor
    const B = zona('oficina');
    B.caja(3.84, 1.2, 11.2, 0.06, 1, 1.1, T.paja, '#8a6a40', { r: 0 });
    B.cil(-1.9, 0.8, 15.2, 0.03, 0.35, T.metal, '#666', { n: 8 });
    B.mete(new THREE.ConeGeometry(0.14, 0.16, 18, 1, true), -1.55, 1.12, 15.1, T.luz, '#ffcf80', { ex: 1.4 });
    // cadenas del trastero y ganchos de la cámara
    const A = zona('almacen');
    for (let i = 0; i < 5; i++) {
      const x = 17.4,
        z = -14 + i * 1.1;
      for (let j = 0; j < 9; j++) A.toro(x, 3.3 - j * 0.11, z, 0.045, 0.013, T.metal, '#6a625a', { ry: (j % 2) * 1.57, n: 10 });
      if (i % 2) A.caja(x, 1.35, z, 0.3, 0.95, 0.34, T.tela, '#5a3a2a', { r: 0.12, k: R() });
    }
  }
  cortinas() {
    // telones a los lados del escenario y lona del rincón, que se mueven un poco
    const P = new Piezas();
    for (const [x, w] of [
      [-4.6, 1.4],
      [6.6, 1.4],
    ])
      P.caja(x, 0, -10, w, 3.2, 0.16, T.tela, '#6a0f14', { r: 0.05 });
    P.caja(1, 2.62, -9.95, 11.2, 0.75, 0.14, T.tela, '#7a1218', { r: 0.05 });
    this.tel = P.malla(this.mat);
    this.s.add(this.tel);
  }
  pegatinas(R, noche, gore) {
    const N = 1024,
      t = lienzo(N * 2, N, (g) => {
        const en = (i, f) => {
          g.save();
          g.translate((i % 8) * 256, Math.floor(i / 8) * 256);
          g.beginPath();
          g.rect(0, 0, 256, 256);
          g.clip();
          f();
          g.restore();
        };
        // 0-5: dibujos infantiles que se van torciendo
        for (let i = 0; i < 6; i++)
          en(i, () => {
            g.fillStyle = ['#d8d0b8', '#cfc6a8', '#c8c0a4'][i % 3];
            g.fillRect(28, 16, 200, 224);
            g.lineWidth = 5;
            g.lineCap = 'round';
            const li = (c, ...p) => {
                g.strokeStyle = c;
                g.beginPath();
                p.forEach(([x, y], n) => g[n ? 'lineTo' : 'moveTo'](x + (R() - 0.5) * 5, y + (R() - 0.5) * 5));
                g.stroke();
              },
              cir = (c, x, y, r) => li(c, ...Array.from({ length: 15 }, (_, n) => [x + sin(n * 0.45) * r, y + cos(n * 0.45) * r]));
            const mu = (x, y, c, h) => {
              cir(c, x, y, 18 * h);
              li(c, [x, y + 18 * h], [x, y + 60 * h]);
              li(c, [x - 24 * h, y + 36 * h], [x, y + 28 * h], [x + 24 * h, y + 36 * h]);
              li(c, [x - 15 * h, y + 88 * h], [x, y + 60 * h], [x + 15 * h, y + 88 * h]);
            };
            mu(80, 120, '#2a4a9a', 0.9);
            mu(165, 92, ['#8a4a1a', '#a8801a', '#a02a1a', '#7a1a5a', '#111', '#111'][i], 1.35);
            li('#a01008', [158, 88], [159, 89]);
            li('#a01008', [172, 88], [173, 89]);
            if (i > 1) for (let q = 0; q < 22; q++) li('#a01008', [70 + R() * 24, 130 + R() * 70], [70 + R() * 28, 140 + R() * 78]);
            g.fillStyle = '#222';
            g.font = '24px sans-serif';
            g.fillText(['MI CUMPLE', 'AMIGOS', 'NO DUERME', 'ESTÁ DENTRO', 'ME MIRA', 'CORRE'][i], 52, 48);
          });
        // 6-7: carteles
        for (const [i, a, b, c] of [
          [6, 'SONRÍE', 'te están viendo', '#6a1014'],
          [7, 'GUARDIA', 'se busca. Otra vez', '#1a2a3a'],
        ])
          en(i, () => {
            g.fillStyle = c;
            g.fillRect(36, 6, 184, 244);
            g.fillStyle = '#d8c89a';
            g.textAlign = 'center';
            g.font = 'bold 38px Bungee, sans-serif';
            g.fillText(a, 128, 60, 170);
            g.font = '20px sans-serif';
            g.fillText(b, 128, 232, 170);
            g.beginPath();
            g.arc(128, 140, 52, 0, 7);
            g.fill();
            g.fillStyle = '#120606';
            for (const q of [-1, 1]) {
              g.beginPath();
              g.arc(128 + q * 20, 128, 12, 0, 7);
              g.fill();
            }
            g.beginPath();
            g.arc(128, 150, 30, 0.1, PI - 0.1);
            g.fill();
          });
        // 8-11: sangre: charco, manos, chorretones, arrastre
        g.fillStyle = g.strokeStyle = '#fff';
        const gota = (x, y, r) => {
          g.beginPath();
          for (let i = 0; i <= 20; i++) {
            const a = (i / 20) * PI * 2,
              q = r * (0.8 + 0.2 * sin(a * 3 + x) + 0.12 * sin(a * 7 + y));
            g.lineTo(x + cos(a) * q, y + sin(a) * q);
          }
          g.fill();
        };
        g.fillStyle = g.strokeStyle = '#a80f08';
        en(8, () => {
          gota(128, 128, 62);
          for (let i = 0; i < 60; i++) {
            const a = R() * 6.3,
              d = 50 + R() * 68;
            gota(128 + cos(a) * d, 128 + sin(a) * d, 1 + R() ** 3 * 12);
          }
        });
        const mano = (x, y, e, a) => {
          g.save();
          g.translate(x, y);
          g.rotate(a);
          g.scale(e, e);
          g.globalAlpha = 0.85;
          gota(0, 0, 22);
          g.lineCap = 'round';
          for (const [q, l, w] of [
            [-0.62, 44, 10],
            [-0.22, 56, 10],
            [0.1, 58, 10],
            [0.42, 50, 9],
            [1.25, 36, 11],
          ]) {
            g.lineWidth = w;
            g.beginPath();
            g.moveTo(sin(q) * 16, -cos(q) * 16);
            g.lineTo(sin(q) * l, -cos(q) * l);
            g.stroke();
          }
          g.restore();
        };
        en(9, () => {
          mano(80, 100, 1.05, -0.2);
          mano(180, 130, 1, 0.25);
          g.globalAlpha = 0.55;
          for (let i = 0; i < 9; i++) {
            g.lineWidth = 2 + R() * 5;
            const x = 60 + R() * 145;
            g.beginPath();
            g.moveTo(x, 130);
            g.lineTo(x + (R() - 0.5) * 8, 160 + R() * 90);
            g.stroke();
          }
        });
        en(10, () => {
          gota(128, 40, 44);
          for (let i = 0; i < 16; i++) {
            g.lineWidth = 2 + R() * 7;
            const x = 84 + R() * 88,
              y = 60 + R() * 185;
            g.beginPath();
            g.moveTo(x, 40);
            g.lineTo(x + (R() - 0.5) * 4, y);
            g.stroke();
            gota(x, y, g.lineWidth * 0.8);
          }
        });
        en(11, () => {
          for (let i = 0; i < 30; i++) {
            g.globalAlpha = 0.25 + R() * 0.5;
            g.lineWidth = 2 + R() * 9;
            const y = 80 + R() * 96;
            g.beginPath();
            g.moveTo(R() * 30, y);
            g.quadraticCurveTo(128, y + (R() - 0.5) * 30, 200 + R() * 56, y + (R() - 0.5) * 20);
            g.stroke();
          }
        });
        // 12-15: pintadas
        for (const [i, a, b] of [
          [12, 'NO', 'MIRES'],
          [13, 'NOS', 'OYE'],
          [14, 'ESTÁ', 'DETRÁS'],
          [15, '5.º', 'ERES TÚ'],
        ])
          en(i, () => {
            g.textAlign = 'center';
            g.font = 'bold 74px sans-serif';
            for (let q = 0; q < 3; q++) {
              g.globalAlpha = 0.6;
              g.fillText(a, 128 + (R() - 0.5) * 5, 105 + (R() - 0.5) * 5, 230);
              g.fillText(b, 128 + (R() - 0.5) * 5, 185 + (R() - 0.5) * 5, 236);
            }
            g.lineWidth = 4;
            for (let q = 0; q < 7; q++) {
              const x = 40 + R() * 180;
              g.beginPath();
              g.moveTo(x, 180);
              g.lineTo(x, 200 + R() * 50);
              g.stroke();
            }
          });
        // 16-27: letreros de las puertas
        Object.values(LETRERO).forEach((n, i) =>
          en(16 + i, () => {
            g.fillStyle = '#1a1512';
            g.fillRect(0, 90, 256, 76);
            g.strokeStyle = '#a8884a';
            g.lineWidth = 4;
            g.strokeRect(6, 96, 244, 64);
            g.fillStyle = '#e8d8a8';
            g.textAlign = 'center';
            g.font = 'bold 34px sans-serif';
            g.fillText(n, 128, 140, 226);
          }),
        );
      });
    const L = { papel: [], sangre: [] };
    const pon = (cl, i, x, y, z, w, h, eje, sg, rot = 0) => L[cl].push([i, x, y, z, w, h, eje, sg, rot]);
    // en una pared cualquiera de la sala, lejos de los huecos y de los muebles altos
    const pared = (y, w) => {
      for (let q = 0; q < 60; q++) {
        const T0 = TRAMOS[Math.floor(R() * TRAMOS.length)],
          lar = T0[2] > T0[3],
          l = max(T0[2], T0[3]);
        if (l < w + 0.4) continue;
        const u = (R() - 0.5) * (l - w - 0.3),
          sg = R() < 0.5 ? -1 : 1,
          x = T0[0] + (lar ? u : sg * 0.135),
          z = T0[1] + (lar ? sg * 0.135 : u);
        if (!sala(x + (lar ? 0 : sg * 0.2), z + (lar ? sg * 0.2 : 0))) continue;
        if (MUEBLES.some((m) => m.h > y - 0.6 && abs(m.x - x) < m.w / 2 + w / 2 + 0.15 && abs(m.z - z) < m.d / 2 + w / 2 + 0.15)) continue;
        if (L.papel.concat(L.sangre).some((o) => hypot(o[1] - x, o[3] - z) < 1.1 && abs(o[2] - y) < 1)) continue;
        return [x, z, lar ? 'z' : 'x', sg];
      }
      return null;
    };
    for (let i = 0; i < 30; i++) {
      const p = pared(1.75, 0.6);
      if (p)
        pon(
          'papel',
          this.tono?.sano ? i % 2 : i % 7 === 6 ? 6 + (i % 2) : i % 6,
          p[0],
          1.6 + R() * 0.35,
          p[1],
          0.62,
          0.62,
          p[2],
          p[3],
          (R() - 0.5) * 0.3,
        );
    }
    for (let i = 0; i < 14 + noche * 5; i++) {
      const c = i < 4 + noche ? 12 + (i % 4) : 9 + (i % 2),
        w = c > 11 ? 1.5 : 0.9 + R() * 0.5,
        p = pared(1.5, w);
      if (p) pon('sangre', c, p[0], c > 11 ? 1.95 : 1.35 + R() * 0.4, p[1], w, w, p[2], p[3], 0);
    }
    for (let i = 0; i < 16 + noche * 6; i++) {
      const k = Object.values(SALAS)[Math.floor(R() * 14)].r,
        x = k[0] + 0.8 + R() * (k[2] - k[0] - 1.6),
        z = k[1] + 0.8 + R() * (k[3] - k[1] - 1.6),
        w = 0.9 + R() * 1.5;
      if (MUEBLES.some((m) => abs(m.x - x) < m.w / 2 + 0.3 && abs(m.z - z) < m.d / 2 + 0.3)) continue;
      pon('sangre', i % 3 ? 8 : 11, x, 0.006 + i * 0.0002, z, w, w, 'y', 1, R() * 6);
    }
    // el nombre de la sala a la que lleva cada puerta
    for (const h of HUECOS) {
      if (h.w > 8) continue;
      for (const sg of [-1, 1]) {
        const zz = h.e === 'z',
          va = sala(h.x + (zz ? 0 : -sg * 0.5), h.z + (zz ? -sg * 0.5 : 0)),
          i = Object.keys(LETRERO).indexOf(va);
        if (i >= 0) pon('papel', 16 + i, h.x + (zz ? 0 : sg * 0.18), 3.02, h.z + (zz ? sg * 0.18 : 0), 1.25, 1.25, h.e, sg);
      }
    }
    for (const cl in L) {
      const P = [],
        N2 = [],
        U = [],
        I = [];
      for (const [i, x, y, z, w, h, eje, sg, rot] of L[cl]) {
        const n = P.length / 3,
          u0 = (i % 8) / 8,
          v0 = 1 - (Math.floor(i / 8) + 1) / 4;
        for (const [a, b] of [
          [-0.5, -0.5],
          [0.5, -0.5],
          [0.5, 0.5],
          [-0.5, 0.5],
        ]) {
          const A = (a * cos(rot) - b * sin(rot)) * w,
            B = (a * sin(rot) + b * cos(rot)) * h;
          if (eje === 'z') P.push(x + A * sg, y + B, z + sg * 0.004);
          else if (eje === 'x') P.push(x + sg * 0.004, y + B, z - A * sg);
          else P.push(x + A, y, z - B);
          N2.push(eje === 'x' ? sg : 0, eje === 'y' ? 1 : 0, eje === 'z' ? sg : 0);
          U.push(u0 + (a + 0.5) / 8, v0 + (b + 0.5) / 4);
        }
        I.push(n, n + 1, n + 2, n, n + 2, n + 3);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(N2, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
      g.setIndex(I);
      const m = new THREE.Mesh(
        g,
        new THREE.MeshStandardMaterial({
          map: t,
          transparent: true,
          roughness: cl === 'sangre' ? 0.5 : 0.9,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        }),
      );
      m.receiveShadow = true;
      if (cl === 'sangre') {
        m.material.color.set('#a8342c');
        this.sangre = m;
        m.visible = gore;
      }
      this.s.add(m);
    }
  }
  puertas() {
    this.pu = {};
    for (const [s, x] of [
      ['L', -4],
      ['R', 4],
    ]) {
      const P = new Piezas();
      P.caja(0, 0, 0, 0.1, 2.62, 1.8, T.pintura, '#5c625c', { k: 0.4, r: 0.01 });
      for (const y of [0.3, 1.1, 1.9]) P.caja(0, y, 0, 0.15, 0.08, 1.78, T.metal, '#3a3e3c');
      for (let i = 0; i < 6; i++) P.caja(0, 0.02, -0.75 + i * 0.3, 0.12, 0.16, 0.15, T.liso, i % 2 ? '#b8962a' : '#151515', { r: 0 });
      const m = P.malla(this.mat);
      m.position.set(x, 2.62, 13);
      this.s.add(m);
      this.pu[s] = { m, y: 2.62, v: 0 };
    }
  }
  lamparas(calidad) {
    // tubos y casquetes en el techo, cada uno con su material para poder apagarse solo
    this.L = LUCES.map(([x, z, c, i, f]) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.09, 18), new THREE.MeshBasicMaterial({ color: c, fog: false }));
      m.position.set(x, ALTO - 0.06, z);
      const h = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: halo(), color: c, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }),
      );
      h.scale.setScalar(2.4);
      h.position.y = -0.25;
      m.add(h);
      this.s.add(m);
      return { x, z, c: new THREE.Color(c).lerp(new THREE.Color('#ffd8a0'), this.tono?.calor || 0), i, f, m, h, q: 0, sl: sala(x, z) };
    });
    this.pl = Array.from({ length: [2, 4, 5][calidad] }, () => {
      const p = new THREE.PointLight('#fff', 0, 9.5, 1.5);
      p.position.y = ALTO - 0.5;
      this.s.add(p);
      return p;
    });
  }
  motas() {
    const n = 260,
      P = new Float32Array(n * 3).map(() => Math.random());
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    this.mo = new THREE.Points(
      g,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uT: this.U.uT, c: { value: new THREE.Vector3() }, d: { value: new THREE.Vector3(0, 0, 1) }, l: { value: 1 } },
        vertexShader:
          'uniform float uT;uniform vec3 c,d;varying float a;void main(){vec3 B=vec3(7.,3.2,7.);vec3 p=position*B+vec3(sin(uT*.13+position.y*30.),-uT*.05,cos(uT*.11+position.x*30.))*.5;vec3 o=c-B*.5;p=mod(p-o,B)+o;vec3 e=p-c;float l=length(e);a=smoothstep(.86,.97,dot(e/l,d))*smoothstep(.3,.9,l)*smoothstep(3.5,1.5,l);vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=5./max(.4,-m.z);}',
        fragmentShader:
          'uniform float l;varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.93,.8)*.35*a*l*smoothstep(.5,.1,r),1.);}',
      }),
    );
    this.mo.frustumCulled = false;
    this.s.add(this.mo);
  }
  // T: turno; malos: [{x, z}] para que las lámparas fallen a su paso
  paso(dt, cam, T, malos) {
    this.t += dt;
    const t = this.t;
    this.U.uT.value = t % 1000;
    this.mo.material.uniforms.c.value.copy(cam.position);
    cam.getWorldDirection(this.mo.material.uniforms.d.value);
    this.mo.material.uniforms.l.value = this.li.intensity > 1 ? 1 : 0;
    this.corte = max(0, (this.corte || 0) - dt);
    this.ap += ((T.apagon ? 1 : 0) - this.ap) * min(1, dt * 6);
    const luz = 1 - this.ap;
    const tn = this.tono || {};
    this.hemi.intensity = (tn.hemi ?? 0.13) * (1 - 0.54 * this.ap);
    for (const l of this.L) {
      const f = tn.fijo
        ? 0.95
        : l.f === 0
          ? 0.92 + 0.08 * sin(t * 50)
          : l.f === 1
            ? sin(t * 9 + l.x * 3) * sin(t * 2.3 + l.z) * sin(t * 0.7 + l.x) > 0.42
              ? 0.15
              : 0.9
            : sin(t * 23 + l.x) * sin(t * 3.1 + l.z) * sin(t * 0.9 + l.z) > 0.18
              ? 0.8
              : 0.04;
      const cer = malos.some((b) => (b.x - l.x) ** 2 + (b.z - l.z) ** 2 < 20) ? (sin(t * 41 + l.z) * sin(t * 17) > 0.1 ? 0.7 : 0.05) : 1;
      const q = f * cer * luz * (this.corte > 0 ? 0.05 : 1);
      l.q += (q - l.q) * min(1, dt * 22);
      l.m.material.color.copy(l.c).multiplyScalar(0.05 + l.q * 1.5);
      l.h.material.opacity = l.q * 0.5;
    }
    // los focos vivos van a las lámparas cercanas de esta sala y las de al lado
    const c = [...this.L]
      .sort((a, b) => hypot(a.x - cam.position.x, a.z - cam.position.z) - hypot(b.x - cam.position.x, b.z - cam.position.z))
      .slice(0, this.pl.length);
    const libres = this.pl.filter((p) => !c.includes(p.l));
    for (const l of c)
      if (!this.pl.some((p) => p.l === l)) {
        const p = libres.pop();
        p.l = l;
        p.g = 0;
        p.position.set(l.x, ALTO - 0.55, l.z);
        p.color.copy(l.c);
      }
    for (const p of this.pl) {
      p.g = min(1, (p.g || 0) + dt * 2.5);
      p.intensity = p.l.q * p.l.i * p.g * 1.05 * (tn.lamp ?? 1);
    }
    for (const s of ['L', 'R']) {
      const p = this.pu[s],
        y = T.door[s] ? 0 : 2.62;
      p.v += ((y < p.y ? -9 : 7) - p.v) * min(1, dt * 14);
      const a = p.y;
      p.y = y < p.y ? max(y, p.y + p.v * dt) : min(y, p.y + abs(p.v) * dt);
      if (a > 0 && p.y === 0) p.cae = true;
      p.m.position.y = p.y;
    }
    T.suelo.forEach((b, i) => (this.bot[i].visible = b.hay));
    for (const a of this.av) {
      const en = T.enc.find((e) => e.k === a.k);
      a.g.visible = !!en && !en.oculto;
      if (en?.va) a.g.position.set(en.x, 2.35, en.z);
      const q = 0.55 + 0.45 * sin(t * 4);
      if (tn.enc) {
        // en la historia, una brasa pequeña que no tape la escena
        a.g.material.color.setRGB(1.2 * q + 0.4, 0.8 * q + 0.2, 0.3 * q);
        a.g.children[0].material.color.set('#ffb040');
        a.g.children[0].material.opacity = 0.22 + 0.25 * q;
        // de cerca se encoge hasta desaparecer: ahí ya manda el objeto
        a.g.scale.setScalar(0.62 * max(0.001, min(1, (hypot(a.g.position.x - T.p.x, a.g.position.z - T.p.z) - 1.5) / 2.5)));
        continue;
      }
      a.g.material.color.setRGB(1.6 * q + 0.3, 0.25 * q, 0.1 * q);
      // de cerca se apaga: que no tape lo que estás tocando
      const ce = max(0, min(1, (hypot(a.g.position.x - T.p.x, a.g.position.z - T.p.z) - 1.3) / 2));
      a.g.scale.setScalar(max(0.001, ce));
      a.g.children[0].material.opacity = (0.35 + 0.5 * q) * ce;
    }
    const S = T.su;
    for (const m of this.agua) {
      m.visible = !!S.agua;
      m.material.normalMap.offset.set(sin(t * 0.13) * 0.2, t * 0.02);
    }
    this.muerto.visible = !!S.traje;
    if (this.sentado.g.visible || S.traje) {
      const e = T.enc?.find((q) => q.juego === 'quieto'),
        ve = e && (e.mira > 0 || e.avisa > 0) ? 1 : 0,
        g = this.sentado.g,
        h = this.sentado.H.cabeza,
        a = Math.atan2(T.p.x - g.position.x, T.p.z - g.position.z) - g.rotation.y,
        k = 1 - Math.exp(-(e?.mira > 0 ? 22 : 5) * dt);
      g.visible = !S.traje;
      this.mira.visible = e?.mira > 0;
      h.rotation.y += (ve * max(-1.3, min(1.3, Math.atan2(sin(a), cos(a)))) * (e?.mira > 0 ? 1 : 0.25) - h.rotation.y) * k;
      h.rotation.x += (ve ? -0.05 : 0.42) * k - h.rotation.x * k;
      h.rotation.z += (ve ? 0.05 : -0.24) * k - h.rotation.z * k;
    }
    if (S.traje) {
      this.muerto.position.set(S.traje.x, 0, S.traje.z);
      this.muerto.rotation.y = S.traje.r;
    }
    // en alerta roja todas las lámparas laten en rojo
    const roja = S.roja ? 1 : 0;
    this.roja += (roja - this.roja) * min(1, dt * 8);
    if (this.roja > 0.02) {
      const v = this.roja * (0.65 + 0.35 * sin(t * 7));
      this.hemi.intensity += v * 0.55;
      for (const p of this.pl) {
        p.color.copy(p.l.c).lerp(ROJO, this.roja);
        p.intensity = max(p.intensity, v * 9);
      }
      for (const l of this.L) l.m.material.color.lerp(ROJO, v);
    } else if (this.eraRoja) for (const p of this.pl) if (p.l) p.color.copy(p.l.c);
    this.eraRoja = this.roja > 0.02;
    this.hemi.color.set(this.eraRoja ? '#ff3020' : tn.cielo || '#7f8fb0');
    if (this.tel) this.tel.position.x = sin(t * 0.7) * 0.015;
  }
  quita() {
    this.s.traverse((o) => {
      if (o.userData.ajeno) return;
      o.geometry?.dispose?.();
      if (o.material) {
        o.material.map?.dispose?.();
        o.material.dispose();
      }
    });
    this.li.shadow.map?.dispose();
    this.li.map?.dispose();
    HALO = null;
  }
}
let HALO = null;
function halo() {
  return (HALO ||= lienzo(64, 64, (g) => {
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)');
    r.addColorStop(0.25, 'rgba(255,255,255,.35)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
  }));
}
export { CAMARAS };
