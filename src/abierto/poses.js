// Movimiento de los personajes: andar, correr, saltar, lanzarse, palazo, granada, caídas y lo que hace gracia.
// Todo son objetivos para manos y pies; las articulaciones salen solas.
import { NEUTRA } from './avatar.js';
const { sin, cos, PI, abs, max, min, floor, exp } = Math,
  T2 = PI * 2;
export const suave = (a, b, x) => {
  const t = max(0, min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const frac = (x) => x - floor(x),
  L = (a, b, t) => a + (b - a) * t;
// Interpola entre claves [[t, valores], …] con curva suave
export function claves(K, t) {
  if (t <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++)
    if (t < K[i][0]) {
      const u = suave(K[i - 1][0], K[i][0], t),
        a = K[i - 1][1],
        b = K[i][1];
      return a.map((v, j) => v + (b[j] - v) * u);
    }
  return K.at(-1)[1];
}
// Bate en la mano derecha: hombro cuando está quieto
export function quieto(t, o = {}) {
  const p = NEUTRA(),
    r = sin(t * 1.9),
    b = sin(t * 0.55);
  p.hip = [0.03 * b, 0.828 + 0.006 * r, 0];
  p.hr = [0, -0.18, 0.02 * b];
  p.sp = [0.09, 0.08, -0.03 * b];
  p.ch = [0.1 + 0.018 * r, 0.12, 0];
  p.hd = [-0.1 + 0.02 * sin(t * 0.8), 0.6 * suave(-0.3, 0.3, sin(t * 0.42)) - 0.24, 0.03 * sin(t * 0.6)];
  p.fL = [0.16, 0.1, 0.05, 0, 0.3];
  p.fR = [-0.15, 0.1, -0.08, 0, -0.45];
  p.hL = [0.25, 0.86 + 0.008 * r, 0.1];
  p.eL = [0.5, -0.3, -1];
  if (o.bate) {
    p.hR = [-0.29, 1.2 + 0.01 * r, 0.2];
    p.eR = [-0.8, -1, -0.1];
    p.wR = [0, 0, 0];
  } else p.hR = [-0.33, 0.9 + 0.008 * r, 0.08];
  return p;
}
// Miedo: k de 0 a 1; hacia: de qué lado está lo que da miedo (0 delante, ±PI detrás); v: velocidad
export function teme(p, t, k, hacia, v) {
  if (k < 0.02) return p;
  const an = min(1, v / 3),
    q = k * (1 - an),
    te = (sin(t * 41) + sin(t * 57 + 1)) * 0.5 * k,
    mira = max(-1.25, min(1.25, hacia)),
    // la cabeza vuelve una y otra vez hacia ahí, a golpes: no se atreve a dejar de mirar ni a mirar
    va = suave(-0.2, 0.05, sin(t * 1.7) + 0.5 * sin(t * 2.9)),
    res = sin(t * 7.5) * k;
  p = { ...p, hip: [...p.hip], hr: [...p.hr], sp: [...p.sp], ch: [...p.ch], hd: [...p.hd], fL: [...p.fL], fR: [...p.fR] };
  p.hip[1] -= 0.075 * q + 0.02 * k;
  p.hip[2] -= 0.05 * q;
  p.sp[0] += 0.2 * q + 0.05 * k;
  p.ch[0] += 0.16 * q + 0.016 * res;
  p.ch[1] += mira * 0.22 * va * k;
  p.hd = [p.hd[0] * (1 - q) - 0.24 * q + te * 0.02, L(p.hd[1], mira * 0.85, k * va), te * 0.03 + 0.1 * q * Math.sign(mira)];
  // rodillas juntas y un pie atrás, listo para salir corriendo
  p.fL = [L(p.fL[0], 0.13, q), p.fL[1], L(p.fL[2], 0.17, q), p.fL[3], L(p.fL[4], 0.1, q)];
  p.fR = [L(p.fR[0], -0.17, q), p.fR[1] + 0.03 * q, L(p.fR[2], -0.24, q), L(p.fR[3], 0.35, q), L(p.fR[4], -0.5, q)];
  // el brazo libre se pega al pecho
  p.hL = [L(p.hL[0], 0.1, q * 0.9) + te * 0.008, L(p.hL[1], 1.24, q * 0.9) + te * 0.008, L(p.hL[2], 0.24, q * 0.9)];
  p.eL = [0.9, -0.9, -0.2];
  p.hR = [p.hR[0] + te * 0.006, p.hR[1] + 0.1 * q + te * 0.01, p.hR[2] + 0.06 * q];
  p.bo = [L(p.bo?.[0] || 0, 0.45 + 0.2 * abs(res), k), -0.5];
  p.oj = [0.5 * Math.sign(mira) * (1 - va) * k, 0, 0, 0.35 * k];
  return p;
}
// f: fase del paso en vueltas; v: velocidad en m/s
export function corre(f, v, o = {}) {
  const p = NEUTRA(),
    k = min(1, v / 6.4), // 0 andar, 1 correr
    q = max(0, min(1, (v - 6.4) / 3.5)),
    amp = L(0.2, 0.42, k) + q * 0.12,
    alto = L(0.09, 0.26, k) + q * 0.12,
    st = L(0.58, 0.4, k); // parte del ciclo con el pie en el suelo
  for (const [s, d] of [
    ['L', 0],
    ['R', 0.5],
  ]) {
    const u = frac(f + d),
      x = (s === 'L' ? 1 : -1) * L(0.12, 0.085, k);
    let y = 0.1,
      z,
      pi = 0;
    if (u < st) {
      z = L(amp, -amp * 1.05, u / st);
      pi = -0.32 * (1 - suave(0, 0.18, u / st)) + 0.75 * suave(0.6, 1, u / st);
      y += 0.075 * suave(0.6, 1, u / st);
    } else {
      const w = (u - st) / (1 - st);
      z = L(-amp * 1.05, amp, suave(0, 1, w));
      y += 0.075 * (1 - w) + alto * sin(w * PI) * (1 - 0.35 * w);
      pi = L(1.15 * (0.5 + 0.5 * k), -0.35, suave(0.15, 0.95, w));
    }
    p['f' + s] = [x, y, z - 0.02, pi, 0];
  }
  const s = sin(f * T2 - 0.35),
    b2 = cos(f * T2 * 2 + 0.7);
  p.hip = [0.02 * s, 0.825 - 0.02 * q + L(0.012, 0.045, k) * b2, 0.02 * k];
  p.hr = [0.06 + 0.1 * k + 0.08 * q, 0.2 * s * (0.5 + 0.5 * k), 0.05 * s];
  p.sp = [0.06 * k + 0.08 * q, -0.16 * s, -0.05 * s];
  p.ch = [0.05 * k + 0.05 * q, -0.26 * s * (0.5 + 0.5 * k), -0.02 * s];
  p.hd = [-0.14 * k - 0.16 * q + 0.03 * b2, 0.2 * s * k, 0];
  const a = L(0.16, 0.3, k) + q * 0.05;
  p.hL = [0.27 - 0.05 * k * s, L(0.92, 1.06, k) - 0.13 * s * k, 0.12 * k - a * s];
  p.eL = [0.5, -0.5, -1];
  p.hR = o.bate
    ? [-0.33, 1.05 + 0.1 * s * k, 0.02 + a * 0.8 * s]
    : [-0.27 - 0.05 * k * s, L(0.92, 1.06, k) + 0.13 * s * k, 0.12 * k + a * s];
  p.eR = [-0.5, -0.5, -1];
  p.bo = [0.12 * k + 0.35 * q, 0.5];
  return p;
}
export function aire(vy, t, o = {}) {
  const p = NEUTRA(),
    u = suave(6, -7, vy);
  p.hip = [0, 0.88, 0];
  p.hr = [L(0.12, -0.05, u), 0, 0];
  p.sp = [L(0.0, 0.16, u), 0, 0];
  p.ch = [L(-0.1, 0.1, u), 0, 0];
  p.hd = [L(-0.25, 0.25, u), 0, 0];
  p.fL = [0.12, L(0.34, 0.2, u), L(0.2, 0.12, u), L(0.2, 0.35, u), 0.1];
  p.fR = [-0.12, L(0.14, 0.28, u), L(-0.26, -0.1, u), L(1.0, 0.5, u), -0.1];
  const f = sin(t * 17) * 0.06 * u;
  p.hL = [L(0.36, 0.5, u), L(1.42, 1.34, u) + f, L(0.18, 0.06, u)];
  p.hR = [-L(0.36, 0.5, u), L(1.3, 1.36, u) - f, L(0.05, 0.06, u)];
  p.eL = [1, -0.6, -0.5];
  p.eR = [-1, -0.6, -0.5];
  p.bo = [0.5, 0.2];
  void o;
  return p;
}
export function lanza(t) {
  const p = NEUTRA(),
    u = suave(0, 0.18, t);
  p.g = [0, -0.25 * u, 0.1, 1.42 * u, 0, 0];
  p.hd = [-0.9 * u, 0, 0];
  p.hL = [0.17, 1.72, 0.12];
  p.hR = [-0.17, 1.72, 0.12];
  p.eL = [1, 0.1, 0.4];
  p.eR = [-1, 0.1, 0.4];
  const k = sin(t * 26) * 0.09;
  p.fL = [0.1, 0.12 + 0.02, k - 0.05, 1.1, 0];
  p.fR = [-0.1, 0.12, -k - 0.05, 1.1, 0];
  p.bo = [0.75, 0.3];
  p.oj = [0, 0.2, 0, -0.2];
  return p;
}
// Derribado de forma ridícula: vuela girando y se queda sentado un momento viendo estrellas
export function cae(t, giro = 1) {
  const p = NEUTRA(),
    a = suave(0, 0.3, t),
    s = suave(0.42, 0.6, t);
  const fl = 1 - s;
  p.g = [0, L(0.18 * sin(min(1, t / 0.5) * PI), -0.66, s), 0, L(-1.75 * a * giro, -0.28, s), 0, 0.35 * a * fl];
  p.hr = [0, 0, 0];
  p.sp = [0.3 * s, 0, 0];
  p.hd = [L(-0.3, 0.25, s), 0, 0.35 * sin(t * 9) * s];
  p.fL = [0.24 + 0.06 * s, L(0.42, 0.86, s), L(0.3 + 0.1 * sin(t * 22), 0.68, s), L(0.4, -0.5, s), 0.35];
  p.fR = [-0.24 - 0.06 * s, L(0.3, 0.86, s), L(0.05 - 0.1 * sin(t * 22), 0.68, s), L(0.4, -0.5, s), -0.35];
  p.hL = [L(0.62, 0.34, s), L(1.5 + 0.1 * sin(t * 20), 0.86, s), L(0.1, -0.24, s)];
  p.hR = [-L(0.62, 0.34, s), L(1.5 - 0.1 * sin(t * 20), 0.86, s), L(0.1, -0.24, s)];
  p.bo = [L(0.9, 0.35, s), -0.6];
  p.oj = [0.5 * sin(t * 11) * s, 0.5 * cos(t * 11) * s, 0, 0.3];
  return p;
}
// Atrapado: en alto, pataleando
export function preso(t) {
  const p = NEUTRA(),
    k = t * 13;
  p.hip = [0, 0.85, 0];
  p.g = [0.05 * sin(t * 7), 0.06 * sin(t * 9), 0, 0.1 * sin(t * 8), 0, 0.22 * sin(t * 6)];
  p.fL = [0.16, 0.26 + 0.14 * sin(k), 0.2 * cos(k), 0.4, 0.1];
  p.fR = [-0.16, 0.26 - 0.14 * sin(k), -0.2 * cos(k), 0.4, -0.1];
  p.hL = [0.42, 1.55 + 0.14 * sin(k * 0.9), 0.2 + 0.1 * cos(k)];
  p.hR = [-0.42, 1.55 - 0.14 * sin(k * 0.9), 0.2 - 0.1 * cos(k)];
  p.eL = [1, 0, -0.2];
  p.eR = [-1, 0, -0.2];
  p.hd = [0.15 * sin(k * 0.6), 0.35 * sin(t * 10), 0];
  p.bo = [1, -0.7];
  p.oj = [0, 0, 0, 0.35];
  return p;
}
// --- gestos de la parte de arriba: se suman a lo que hagan las piernas ---
// Palazo a dos manos: coge impulso, estira, gira todo el cuerpo y se pasa de rosca
export const PALO = 0.62;
export function palazo(t, p) {
  const u = t / PALO;
  const M = claves(
    [
      [0, [-0.3, 1.2, 0.18, 0, 0, 0, 0]],
      [0.2, [-0.34, 1.56, -0.2, -0.75, -0.55, -0.12, 0.1]],
      [0.36, [0.0, 1.24, 0.5, 0.35, 0.3, 0.2, 0.9]],
      [0.5, [0.42, 1.12, 0.26, 0.95, 0.75, 0.16, 1]],
      [0.68, [0.44, 1.2, 0.05, 1.05, 0.85, 0.1, 0.7]],
      [1, [-0.3, 1.2, 0.18, 0, 0, 0, 0]],
    ],
    u,
  );
  p = { ...p };
  p.hR = [M[0], M[1], M[2]];
  p.hL = [M[0] + 0.06, M[1] - 0.09, M[2] + 0.02];
  if (u > 0.82) p.hL = [L(p.hL[0], 0.3, suave(0.82, 1, u)), L(p.hL[1], 0.95, suave(0.82, 1, u)), 0.1];
  p.ch = [M[5], M[3], 0];
  p.sp = [p.sp[0], M[4], 0];
  p.hr = [p.hr[0], p.hr[1] + M[4] * 0.45, p.hr[2]];
  p.hd = [0, -(M[3] + M[4]) * 0.55, 0];
  p.eR = [-0.6, -0.8, -0.6];
  p.eL = [0.6, -0.9, 0];
  p.bo = [M[6], 0.4];
  p.oj = [0, 0, 0, -0.35];
  return p;
}
// Dónde apunta el bate (dirección en el espacio del personaje) en cada momento
export function dirBate(t) {
  const u = t / PALO;
  return claves(
    [
      [0, [0.05, 0.85, -0.5]],
      [0.2, [0.35, 0.55, -0.95]],
      [0.31, [-0.9, 0.2, 0.4]],
      [0.37, [-0.1, 0.0, 1]],
      [0.46, [0.95, 0.05, 0.35]],
      [0.66, [0.6, 0.5, -0.75]],
      [1, [0.05, 0.85, -0.5]],
    ],
    u,
  );
}
export function empujon(t, p) {
  const u = suave(0, 0.1, t) * (1 - suave(0.22, 0.42, t));
  p = { ...p };
  p.hL = [L(p.hL[0], 0.15, u), L(p.hL[1], 1.3, u), L(p.hL[2], 0.52, u)];
  p.hR = [L(p.hR[0], -0.15, u), L(p.hR[1], 1.3, u), L(p.hR[2], 0.52, u)];
  p.ch = [p.ch[0] + 0.25 * u, p.ch[1] * (1 - u), 0];
  p.wL = [-1.1 * u, 0, 0];
  p.wR = [-1.1 * u, 0, 0];
  p.bo = [0.6 * u + p.bo[0] * (1 - u), 0.6];
  return p;
}
export function tiro(t, p) {
  const M = claves(
    [
      [0, [0.33, 1, 0.1, 0]],
      [0.13, [0.42, 1.58, -0.28, 0.6]],
      [0.24, [0.18, 1.72, 0.34, -0.45]],
      [0.34, [0.02, 1.15, 0.48, -0.6]],
      [0.55, [0.33, 1, 0.1, 0]],
    ],
    t,
  );
  return {
    ...p,
    hL: [M[0], M[1], M[2]],
    eL: [1, -0.2, -0.5],
    ch: [p.ch[0] - M[3] * 0.25, p.ch[1] + M[3], 0],
    bo: [0.6, 0.5],
    oj: [0, 0.1, 0, -0.3],
  };
}
export const lleva = (p, n) => ({
  ...p,
  hL: [0.17, 1.08 + 0.02 * n, 0.36],
  hR: [-0.17, 1.08 + 0.02 * n, 0.36],
  eL: [0.9, -0.7, -0.4],
  eR: [-0.9, -0.7, -0.4],
  wL: [-0.5, 0, 0],
  wR: [-0.5, 0, 0],
  ch: [-0.07, p.ch[1] * 0.4, 0],
});
export { sin, cos, PI, T2, L, abs, frac, exp };
