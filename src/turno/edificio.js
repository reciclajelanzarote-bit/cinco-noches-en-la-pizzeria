// El restaurante en 3D: salas, muebles, dibujos, sangre y lámparas que fallan. Todo con piezas, sin archivos que descargar.
import * as THREE from 'three';
import { Piezas, T, materialEscena } from '../abierto/escena.js';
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
    P.caja(0, 1.05, d / 2 - 0.08, w - 0.14, 0.5, 0.04, T.luz, ['#ff5a3a', '#4ad8a0', '#8a6aff'][Math.floor(R() * 3)], {
      rx: -0.2,
      ex: 1.1,
      r: 0,
    });
    P.caja(0, 1.66, d / 2 - 0.08, w - 0.06, 0.2, 0.05, T.luz, '#ffb040', { ex: 0.9, r: 0 });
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
    const s = new THREE.Shape(
      [
        [-w / 2, -d / 2],
        [w / 2, -d / 2],
        [w / 2, d * 0.18],
        [w * 0.28, d * 0.42],
        [0, d / 2],
        [-w * 0.28, d * 0.42],
        [-w / 2, d * 0.18],
      ].map(([a, b]) => new THREE.Vector2(a, b)),
    );
    P.mete(new THREE.ExtrudeGeometry(s, { depth: 1.1, bevelEnabled: false }), 0, 1.1, 0, T.tablas, '#4a2c1c', { rx: PI / 2 });
    for (const [x, z, a, b, r] of [
      [-w / 2, -0.8, 0.12, 3.8, 0],
      [w / 2, -0.8, 0.12, 3.8, 0],
      [0, -d / 2, w, 0.12, 0],
    ])
      P.caja(x, 1.05, z, a, 0.55, b, T.tablas, '#6a3a20', { ry: r });
    P.cil(0, 1, -0.6, 0.1, 2.3, T.corteza, '#4a3222');
    P.caja(0, 2.6, -0.6, 2.4, 0.08, 0.08, T.tablas, '#4a3222');
    P.caja(0, 1.5, -0.55, 2.1, 1.1, 0.05, T.tela, '#7a7464', { r: 0 });
    // mascarón: una calavera
    P.esf(0, 1.35, d / 2 - 0.1, 0.26, T.liso, '#cfc6ae', { s: [1, 1.1, 0.9] });
    for (const a of [-1, 1]) P.esf(a * 0.1, 1.4, d / 2 + 0.1, 0.07, T.luz, '#ff3018', { ex: 1.4, n: 10, n2: 8 });
    P.caja(0, 1.1, d / 2 + 0.02, 0.24, 0.1, 0.2, T.liso, '#c0b69c');
    P.cil(w / 2 + 0.1, 0.55, -1.2, 0.17, 0.5, T.metal, '#2a2a2c', { rz: -PI / 2 });
    P.cil(w / 2 + 0.1, 0.55, 0.4, 0.17, 0.5, T.metal, '#2a2a2c', { rz: -PI / 2 });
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
    P.cil(0, 0.5, 0.2, 0.42, 0.42, T.pintura, '#8a1a16', { rx: PI / 2, n: 30 });
    P.cil(0, 0.5, 0.42, 0.39, 0.02, T.liso, '#d8d0b8', { rx: PI / 2, n: 30 });
    for (const [x, z] of [
      [-0.55, -0.1],
      [0.55, -0.1],
    ]) {
      P.cil(x, 0.45, z, 0.24, 0.3, T.pintura, '#8a1a16');
      P.cil(x, 0.75, z, 0.23, 0.012, T.liso, '#d8d0b8');
    }
    for (const a of [-0.85, 0.85]) {
      P.cil(a, 0, -0.35, 0.015, 1.15, T.metal, '#999', { n: 6 });
      P.cil(a, 1.15, -0.35, 0.28, 0.012, T.metal, '#c8a030', { rz: a * 0.2, n: 26 });
    }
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
    P.caja(0, 0, -0.1, w, h, d * 0.6, T.tablas, '#4a2618');
    P.caja(0, 0.72, 0.22, w - 0.1, 0.08, 0.34, T.liso, '#e0dccc', { r: 0 });
    for (let i = 0; i < 16; i++)
      if (i % 7 !== 2 && i % 7 !== 6) P.caja(-w / 2 + 0.16 + i * 0.112, 0.8, 0.14, 0.05, 0.03, 0.18, T.liso, '#0a0a0a', { r: 0 });
    for (let i = 0; i < 9; i++) P.cil(-w / 2 + 0.2 + i * 0.2, h, -0.2, 0.06, 0.7 + abs(4 - i) * 0.14, T.metal, '#a8842a', { n: 12 });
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
    P.cil(0, h - 0.05, 0, 0.02, w, T.metal, '#888', { rz: PI / 2, n: 6 });
    for (const a of [-1, 1]) P.cil(a * (w / 2 - 0.05), 0, 0, 0.025, h, T.metal, '#888', { n: 8 });
    // trajes vacíos colgados, con manos
    for (let i = 0; i < 6; i++) {
      const x = -w / 2 + 0.35 + i * 0.45,
        c = ['#5a3a1c', '#7a5a20', '#5a1a16', '#3a3a44', '#6a4a2a', '#2a3a2a'][i];
      P.caja(x, 0.55, 0, 0.32, 1.15, 0.42, T.tela, c, { k: R(), r: 0.12, ry: (R() - 0.5) * 0.5 });
      for (const b of [-1, 1]) P.caja(x, 0.75, b * 0.27, 0.13, 0.85, 0.13, T.tela, c, { k: R(), r: 0.05, rx: b * 0.08 });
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
    // el quinto traje: sentado, sin acabar, de la talla de quien mira
    const c = '#8a7a58';
    P.caja(0, 0, 0, 0.7, 0.45, 0.6, T.tablas, '#4a3626');
    P.caja(0, 0.45, -0.28, 0.7, 0.75, 0.08, T.tablas, '#4a3626');
    P.esf(0, 0.82, -0.02, 0.3, T.tela, c, { s: [1, 1.25, 0.8] });
    P.esf(0, 1.36, 0.04, 0.25, T.tela, c);
    for (const a of [-1, 1]) {
      P.esf(a * 0.09, 1.4, 0.25, 0.055, T.liso, '#060404', { n: 12, n2: 8 });
      P.esf(a * 0.2, 1.58, 0.02, 0.09, T.tela, c);
      P.caja(a * 0.33, 0.55, 0.12, 0.15, 0.5, 0.16, T.tela, c, { rx: -0.6, r: 0.06 });
      P.caja(a * 0.17, 0.05, 0.4, 0.17, 0.5, 0.18, T.tela, c, { r: 0.06 });
      P.caja(a * 0.17, 0, 0.5, 0.18, 0.09, 0.32, T.tela, '#6a5c40', { r: 0.04 });
    }
    P.caja(0, 1.24, 0.22, 0.22, 0.05, 0.1, T.liso, '#1a0504', { rx: 0.2 });
    for (let i = 0; i < 6; i++) P.caja(0.02, 0.6 + i * 0.09, 0.23, 0.1, 0.014, 0.02, T.liso, '#5a0a08', { rz: 0.3, r: 0 });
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
export class Edificio {
  constructor(calidad, noche, gore) {
    const s = (this.s = new THREE.Scene());
    const R = seededRng(77 + noche);
    s.background = new THREE.Color('#010102');
    s.fog = new THREE.FogExp2('#020203', 0.052);
    this.U = { uT: { value: 0 }, uV: { value: 0 }, uNieve: { value: 0 }, uMojado: { value: 0.12 } };
    this.mat = materialEscena(this.U);
    s.add((this.hemi = new THREE.HemisphereLight('#7f8fb0', '#241a16', 0.2)));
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
    s.add(li, li.target);
    // lo que cambia: botellas y luces de encargo
    this.bot = BOTELLAS.map((b) => {
      const m = this.botella();
      const y = { '13,8.2': 0.95, '18.8,7': 0, '9.1,-4': 1.1, '2,15': 0 }[`${b.x},${b.z}`] || 0;
      m.position.set(b.x, y, b.z);
      s.add(m);
      return m;
    });
    this.av = ENCARGOS.flatMap((e) => (e.lleva ? [e, e.lleva] : [e])).map((e) => {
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
    // el quinto traje, de pie: tela sin cara, cosida, con la cabeza ladeada
    const P = new Piezas(),
      c = '#9a8a64';
    P.esf(0, 1.12, 0, 0.3, T.tela, c, { s: [0.95, 1.45, 0.7] });
    P.esf(0.03, 1.82, 0.03, 0.24, T.tela, c, { s: [1, 1.12, 1] });
    for (const a of [-1, 1]) {
      P.esf(a * 0.09 + 0.03, 1.86, 0.24, 0.05, T.liso, '#040202', { n: 12, n2: 8 });
      P.esf(a * 0.2 + 0.03, 2.05, 0, 0.08, T.tela, c);
      P.caja(a * 0.36, 0.72, 0.02, 0.14, 0.78, 0.15, T.tela, c, { rz: a * 0.09, r: 0.06 });
      P.esf(a * 0.41, 0.68, 0.03, 0.09, T.tela, '#5a1812', { s: [1, 1.3, 0.8] });
      P.caja(a * 0.15, 0.06, 0, 0.18, 0.78, 0.19, T.tela, c, { r: 0.07 });
      P.caja(a * 0.15, 0, 0.07, 0.19, 0.1, 0.32, T.tela, '#6a5c40', { r: 0.04 });
    }
    P.caja(0.03, 1.7, 0.22, 0.2, 0.03, 0.06, T.liso, '#1a0504', { rx: 0.1 });
    for (let i = 0; i < 7; i++) P.caja(-0.05 + i * 0.027, 1.68, 0.26, 0.007, 0.07, 0.012, T.liso, '#3a0a08', { r: 0 });
    for (let i = 0; i < 9; i++) P.caja(0.02, 0.8 + i * 0.075, 0.2, 0.1, 0.013, 0.03, T.liso, '#5a0a08', { rz: 0.3, r: 0 });
    this.muerto = P.malla(this.mat);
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
    E.cil(1, 0, -15.6, 1.2, 0.06, T.liso, '#c8a83a', { rx: PI / 2, n: 40 });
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
      if (p) pon('papel', i % 7 === 6 ? 6 + (i % 2) : i % 6, p[0], 1.6 + R() * 0.35, p[1], 0.62, 0.62, p[2], p[3], (R() - 0.5) * 0.3);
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
      return { x, z, c: new THREE.Color(c), i, f, m, h, q: 0, sl: sala(x, z) };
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
    this.hemi.intensity = 0.13 - 0.07 * this.ap;
    for (const l of this.L) {
      const f =
        l.f === 0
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
      p.intensity = p.l.q * p.l.i * p.g * 1.05;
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
      a.g.visible = T.enc.some((e) => e.k === a.k);
      const q = 0.55 + 0.45 * sin(t * 4);
      a.g.material.color.setRGB(1.6 * q + 0.3, 0.25 * q, 0.1 * q);
      a.g.children[0].material.opacity = 0.35 + 0.5 * q;
    }
    const S = T.su;
    for (const m of this.agua) {
      m.visible = !!S.agua;
      m.material.normalMap.offset.set(sin(t * 0.13) * 0.2, t * 0.02);
    }
    this.muerto.visible = !!S.traje;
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
    this.hemi.color.set(this.eraRoja ? '#ff3020' : '#7f8fb0');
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
