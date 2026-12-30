// Formas de una sola pieza: se describen con distancias que se funden entre sí y se convierten en malla al cargar.
import * as THREE from 'three';
const { min, max, hypot, abs, sqrt } = Math;
export const une = (a, b, k) => {
  const h = max(k - abs(a - b), 0) / k;
  return min(a, b) - (h * h * k) / 4;
};
export const quita = (a, b, k) => -une(-a, b, k);
export const bola = (p, x, y, z, r, sx = 1, sy = 1, sz = 1) => {
  const m = min(sx, sy, sz);
  return (hypot((p[0] - x) / sx, (p[1] - y) / sy, (p[2] - z) / sz) - r) * m;
};
// hueso: de un punto a otro, con un grosor en cada punta
export const hueso = (p, a, b, r, r2 = r) => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    q = [p[0] - a[0], p[1] - a[1], p[2] - a[2]],
    t = max(0, min(1, (q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2])));
  return hypot(q[0] - d[0] * t, q[1] - d[1] * t, q[2] - d[2] * t) - r - (r2 - r) * t;
};
export const dado = (p, x, y, z, a, b, c, r) => {
  const u = abs(p[0] - x) - a + r,
    v = abs(p[1] - y) - b + r,
    w = abs(p[2] - z) - c + r;
  return hypot(max(u, 0), max(v, 0), max(w, 0)) + min(max(u, v, w), 0) - r;
};
// f: distancia en un punto; de, a: esquinas de la caja; n: celdas en el lado mayor
export function esculpe(f, de, a, n) {
  const L = [0, 1, 2].map((i) => a[i] - de[i]),
    e = max(...L) / n,
    [X, Y, Z] = L.map((l) => Math.ceil(l / e) + 2),
    V = new Float32Array(X * Y * Z),
    I = new Int32Array(X * Y * Z).fill(-1),
    en = (i, j, k) => i + X * (j + Y * k),
    P = [],
    N = [],
    C = [],
    p = [0, 0, 0],
    val = (x, y, z) => ((p[0] = x), (p[1] = y), (p[2] = z), f(p));
  for (let k = 0; k < Z; k++)
    for (let j = 0; j < Y; j++)
      for (let i = 0; i < X; i++) V[en(i, j, k)] = val(de[0] + (i - 0.5) * e, de[1] + (j - 0.5) * e, de[2] + (k - 0.5) * e);
  const ES = [];
  for (let q = 0; q < 8; q++) for (const b of [1, 2, 4]) if (!(q & b)) ES.push([q, q | b]);
  const g = e * 0.6;
  for (let k = 0; k < Z - 1; k++)
    for (let j = 0; j < Y - 1; j++)
      for (let i = 0; i < X - 1; i++) {
        const v = (q) => V[en(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))];
        let m = 0,
          x = 0,
          y = 0,
          z = 0;
        for (const [q, r] of ES) {
          const s = v(q),
            t = v(r);
          if (s < 0 === t < 0) continue;
          const u = s / (s - t);
          x += (q & 1) + ((r & 1) - (q & 1)) * u;
          y += ((q >> 1) & 1) + (((r >> 1) & 1) - ((q >> 1) & 1)) * u;
          z += (q >> 2) + ((r >> 2) - (q >> 2)) * u;
          m++;
        }
        if (!m) continue;
        const wx = de[0] + (i + x / m - 0.5) * e,
          wy = de[1] + (j + y / m - 0.5) * e,
          wz = de[2] + (k + z / m - 0.5) * e;
        I[en(i, j, k)] = P.length / 3;
        P.push(wx, wy, wz);
        const nx = val(wx + g, wy, wz) - val(wx - g, wy, wz),
          ny = val(wx, wy + g, wz) - val(wx, wy - g, wz),
          nz = val(wx, wy, wz + g) - val(wx, wy, wz - g),
          l = sqrt(nx * nx + ny * ny + nz * nz) || 1;
        N.push(nx / l, ny / l, nz / l);
      }
  const cara = (s, a0, b0, c0, d0) => {
    if (min(a0, b0, c0, d0) < 0) return;
    if (s) C.push(a0, b0, c0, a0, c0, d0);
    else C.push(a0, c0, b0, a0, d0, c0);
  };
  for (let k = 1; k < Z - 1; k++)
    for (let j = 1; j < Y - 1; j++)
      for (let i = 1; i < X - 1; i++) {
        const s = V[en(i, j, k)] < 0;
        if (s !== V[en(i + 1, j, k)] < 0) cara(s, I[en(i, j - 1, k - 1)], I[en(i, j, k - 1)], I[en(i, j, k)], I[en(i, j - 1, k)]);
        if (s !== V[en(i, j + 1, k)] < 0) cara(s, I[en(i - 1, j, k - 1)], I[en(i - 1, j, k)], I[en(i, j, k)], I[en(i, j, k - 1)]);
        if (s !== V[en(i, j, k + 1)] < 0) cara(s, I[en(i - 1, j - 1, k)], I[en(i, j - 1, k)], I[en(i, j, k)], I[en(i - 1, j, k)]);
      }
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  o.setIndex(C);
  return o;
}
