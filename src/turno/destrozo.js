// Cómo queda un escondite cuando ya te han buscado en él: primero, zarpazos y sangre en la puerta; después, reventado.
import * as THREE from 'three';
import { Piezas, T } from '../abierto/escena.js';
import { MUEBLES } from './plano.js';
import { seededRng } from '../engine.js';
const { PI, sin } = Math;
const ESC = MUEBLES.filter((m) => m.esc);
// cuatro uñas en paralelo que abren la pintura: surco negro con el borde levantado y brillante
const tajo = (l, w, com) => {
  const f = new THREE.Shape(),
    n = 12,
    lado = (u) => w * Math.pow(sin(Math.min(1, u * 1.15 + 0.02) * PI * 0.93), 0.6);
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    f[i ? 'lineTo' : 'moveTo'](com * sin(u * PI) - lado(u) / 2, (0.5 - u) * l);
  }
  for (let i = n; i >= 0; i--) {
    const u = i / n;
    f.lineTo(com * sin(u * PI) + lado(u) / 2, (0.5 - u) * l);
  }
  return new THREE.ShapeGeometry(f, 1);
};
const zarpa = (P, x, y, z, l, a, R) => {
  for (let i = 0; i < 4; i++) {
    const q = (i - 1.5) * 0.068,
      L = l * [0.78, 1, 0.94, 0.66][i] * (0.92 + R() * 0.16),
      px = x + q * Math.cos(a),
      py = y + q * sin(a) + (R() - 0.5) * 0.04;
    P.mete(tajo(L, 0.034, 0.03), px + 0.004, py, z, T.metal, '#9a9c98', { rz: a });
    P.mete(tajo(L * 0.97, 0.024, 0.03), px, py, z + 0.003, T.liso, i === 1 ? '#3a0605' : '#0a0807', { rz: a });
  }
};
const astilla = (P, x, y, z, l, R, c) =>
  P.caja(x, y, z, 0.03 + R() * 0.05, 0.018, l, T.tablas, c, { ry: R() * 6, rz: (R() - 0.5) * 0.7, r: 0 });
export function destrozo(mat, i, n) {
  const m = ESC[i],
    P = new Piezas(),
    R = seededRng(77 + i * 13 + n),
    { w, d, h } = m,
    f = d / 2;
  if (m.t === 'mesa') {
    // el tablero lleva las uñas; roto, se vence y no queda hueco debajo
    if (n > 1) {
      // el mantel, rajado de arriba abajo; detrás ya no hay hueco, solo tablas clavadas hacia dentro
      for (let k = 0; k < 6; k++) {
        const a = (k - 2.5) * 0.2,
          q = w / 2 + 0.03;
        P.mete(tajo(0.66, 0.13, 0.05), sin(a) * q, 0.36, Math.cos(a) * q, T.liso, '#030202', { ry: a, rz: (R() - 0.5) * 0.25 });
      }
      for (let k = 0; k < 5; k++)
        P.caja((k - 2) * 0.16, 0.1 + R() * 0.2, w / 2 + 0.05 + R() * 0.1, 0.11, 0.5 + R() * 0.3, 0.03, T.tablas, '#6a3c1e', {
          rx: -0.35 - R() * 0.5,
          rz: (R() - 0.5) * 1.3,
          r: 0,
        });
      for (let k = 0; k < 22; k++) {
        const a = (R() - 0.5) * 2.2,
          q = w / 2 + 0.1 + R() * 0.8;
        astilla(P, sin(a) * q, 0.012 + R() * 0.02, Math.cos(a) * q, 0.12 + R() * 0.3, R, '#8a5a34');
      }
    }
    for (const [x, a] of [
      [-0.35, 0.3],
      [0.3, -0.2],
    ]) {
      const Q = new Piezas();
      zarpa(Q, x, 0, 0, 0.5, a, R);
      for (const g of Q.malla ? [Q.malla(mat).geometry] : []) {
        g.rotateX(-PI / 2);
        g.translate(0, h + 0.012, 0.35);
        P.extra = [...(P.extra || []), g];
      }
    }
  } else {
    const cab = m.t === 'cabina';
    if (n > 1) {
      // hueco negro, puerta arrancada que cuelga de una bisagra y chapa por el suelo
      P.caja(0, 0.06, f + 0.012, w - 0.12, h - 0.16, 0.02, T.liso, '#020203', { r: 0 });
      P.caja(w * 0.42, 0.02, f + w * 0.36, w * 0.9, h - 0.2, 0.035, T.pintura, cab ? '#5a4a3a' : '#4d6a76', {
        ry: 1.12,
        rz: 0.11,
        k: 0.4,
        r: 0.01,
      });
      P.caja(-w * 0.1, 0.02, f + 0.55, w * 0.7, 0.5, 0.02, T.pintura, '#3d5560', { rx: -1.5, ry: 0.5, r: 0 });
      for (let k = 0; k < 9; k++)
        P.caja((R() - 0.5) * 1.1, 0.01, f + 0.15 + R() * 0.9, 0.05 + R() * 0.09, 0.012, 0.03 + R() * 0.08, T.metal, '#6d7274', {
          ry: R() * 6,
          r: 0,
        });
      zarpa(P, -0.02, 1.2, f + 0.03, 0.8, 0.5, R);
    } else {
      zarpa(P, -0.05, 1.45, f + 0.035, 0.7, 0.35, R);
      zarpa(P, 0.08, 0.85, f + 0.035, 0.55, -0.25, R);
    }
  }
  const g = new THREE.Group();
  const t = P.malla(mat);
  if (t) g.add(t);
  for (const e of P.extra || []) g.add(new THREE.Mesh(e, mat));
  g.position.set(m.x, 0, m.z);
  g.rotation.y = (m.g * PI) / 2;
  return g;
}
