// Doce bailes propios. Coreografía y música originales, hechas para este juego.
// b: tiempo en golpes de compás (8 golpes por vuelta). Las manos y los pies tienen sitio exacto en cada golpe.
import { NEUTRA } from './avatar.js';
import { claves, suave, sin, cos, PI, T2, L, abs, frac } from './poses.js';
const { max, min, floor } = Math;
// golpe seco que rebota al principio de cada compás
const pum = (b, d = 5) => Math.exp(-frac(b) * d),
  sb = (b) => abs(sin(b * PI)), // bote: 0 en el golpe
  pp = (b) => {
    // paso limpio entre 0 y 1 que se queda clavado
    const u = frac(b);
    return suave(0, 0.38, u);
  },
  K = (o, b) => claves(o, b % o.at(-1)[0]);
const P = (o) => Object.assign(NEUTRA(), o);
const espejo = (p) => {
  const x = (a) => [-a[0], ...a.slice(1)],
    r = (a) => [a[0], -a[1], -a[2]];
  return {
    ...p,
    hip: x(p.hip),
    hr: r(p.hr),
    sp: r(p.sp),
    ch: r(p.ch),
    hd: r(p.hd),
    hL: x(p.hR),
    hR: x(p.hL),
    eL: x(p.eR),
    eR: x(p.eL),
    wL: r(p.wR),
    wR: r(p.wL),
    fL: [-p.fR[0], p.fR[1], p.fR[2], p.fR[3], -p.fR[4]],
    fR: [-p.fL[0], p.fL[1], p.fL[2], p.fL[3], -p.fL[4]],
    kn: [p.kn[1], p.kn[0]],
    g: [-p.g[0], p.g[1], p.g[2], p.g[3], -p.g[4], -p.g[5]],
    oj: [-p.oj[0], p.oj[1], p.oj[2], p.oj[3]],
  };
};
export const BAILES = [
  {
    n: 'La Batidora',
    q: 'Brazos en molinillo y cadera al revés',
    bpm: 126,
    son: 'funk',
    f(b) {
      const a = b * PI,
        s = sin(a),
        d = floor(b / 4) % 2 ? -1 : 1,
        w = b * T2 * 0.75 * d;
      return P({
        hip: [0.09 * s, 0.79 - 0.035 * abs(cos(a)), 0],
        hr: [0.05, 0.35 * s, -0.16 * s],
        sp: [0.08, -0.25 * s, 0.14 * s],
        ch: [0.06, -0.35 * s, 0.1 * s],
        hd: [0.12 * cos(a * 2), 0.35 * s, -0.1 * s],
        hL: [0.13 + 0.05 * cos(w), 1.14 + 0.15 * sin(w), 0.38 + 0.12 * cos(w)],
        hR: [-0.13 - 0.05 * cos(w + PI), 1.14 + 0.15 * sin(w + PI), 0.38 + 0.12 * cos(w + PI)],
        eL: [1, 0.15, -0.3],
        eR: [-1, 0.15, -0.3],
        fL: [0.2, 0.1 + 0.05 * max(0, -s), 0.05, 0.35 * max(0, -s), 0.35],
        fR: [-0.2, 0.1 + 0.05 * max(0, s), 0.05, 0.35 * max(0, s), -0.35],
        kn: [0.35, 0.35],
        bo: [0.45 + 0.3 * pum(b), 1],
        oj: [0.4 * s, 0, 0, 0.1],
      });
    },
  },
  {
    n: 'Cangrejo Real',
    q: 'De lado, con pinzas y mucha dignidad',
    bpm: 118,
    son: 'cumbia',
    f(b) {
      const v = floor(b / 4) % 2 ? -1 : 1,
        u = frac(b / 4) * 4,
        x = v * (-0.5 + (u / 4) * 1.0) * 0.9,
        c = pum(b * 2, 7),
        j = frac(b);
      const pin = 0.09 * c;
      return P({
        g: [x, 0, 0, 0, 0, 0],
        hip: [0, 0.6 + 0.04 * sb(b), -0.04],
        hr: [0.12, 0, 0.1 * sin(b * PI)],
        sp: [0.14, 0, -0.1 * sin(b * PI)],
        ch: [0.02, 0, 0],
        hd: [-0.25, 0.5 * v, 0.14 * sin(b * PI)],
        hL: [0.54, 1.5 + pin + 0.03 * sin(b * PI), 0.16],
        hR: [-0.54, 1.5 + pin - 0.03 * sin(b * PI), 0.16],
        eL: [1, -0.9, -0.1],
        eR: [-1, -0.9, -0.1],
        wL: [0, 0, 0.7 * c],
        wR: [0, 0, -0.7 * c],
        fL: [0.34 + 0.1 * sin(b * PI) * v, 0.1 + 0.09 * max(0, sin(b * T2)), 0.02, 0, 0.75],
        fR: [-0.34 + 0.1 * sin(b * PI) * v, 0.1 + 0.09 * max(0, -sin(b * T2)), 0.02, 0, -0.75],
        kn: [1.1, 1.1],
        bo: [0.2, -0.2 + 0.6 * j],
        oj: [0.8 * v, 0, 0, -0.3],
      });
    },
  },
  {
    n: 'Cortocircuito',
    q: 'Robot averiado: se clava, tiembla y se reinicia',
    bpm: 104,
    son: 'electro',
    f(b) {
      const E = [
          [[0.5, 1.3, 0.12], [-0.5, 0.9, 0.12], 0.5, 0.0, 0.05],
          [[0.36, 0.95, 0.34], [-0.36, 1.45, 0.34], -0.5, 0.2, -0.08],
          [[0.55, 1.32, 0.02], [-0.55, 1.32, 0.02], 0, -0.25, 0],
          [[0.2, 1.22, 0.46], [-0.5, 1.7, 0.05], 0.7, 0.1, 0.12],
          [[0.5, 1.72, 0.05], [-0.2, 1.22, 0.46], -0.7, 0.1, -0.12],
          [[0.3, 1.05, 0.38], [-0.3, 1.05, 0.38], 0, 0.45, 0],
          [[0.62, 1.05, 0.0], [-0.3, 1.35, 0.4], 0.4, 0, 0.1],
          [[0.28, 0.84, 0.2], [-0.28, 0.84, 0.2], 0, 0.75, 0],
        ],
        i = floor(b) % 8,
        A = E[(i + 7) % 8],
        B = E[i],
        u = suave(0, 0.16, frac(b)),
        re = Math.exp(-frac(b) * 9) * sin(frac(b) * 60) * 0.035,
        m = (p, q) => p.map((v, j) => L(v, q[j], u)),
        fin = i === 7 ? suave(0.35, 0.6, frac(b)) : 0,
        tr = i === 6 ? sin(b * 90) * 0.02 : 0;
      const hL = m(A[0], B[0]),
        hR = m(A[1], B[1]);
      return P({
        hip: [L(A[4], B[4], u) + tr, 0.8 + re - 0.05 * fin, 0],
        hr: [0, L(A[2], B[2], u) * 0.35, 0],
        sp: [L(A[3], B[3], u) * 0.6 + re, L(A[2], B[2], u) * 0.3, tr * 3],
        ch: [L(A[3], B[3], u) * 0.5, L(A[2], B[2], u) * 0.5, 0],
        hd: [L(A[3], B[3], u) * 0.7 - re * 4, -L(A[2], B[2], u) * 1.2 + tr * 8, i === 3 || i === 4 ? 0.35 * (i === 3 ? 1 : -1) * u : 0],
        hL: [hL[0], hL[1] + re, hL[2] + tr],
        hR: [hR[0], hR[1] - re, hR[2] - tr],
        eL: [1, -0.05, -0.15],
        eR: [-1, -0.05, -0.15],
        fL: [0.17, 0.1, 0.04, 0, 0.15],
        fR: [-0.17, 0.1, -0.04, 0, -0.15],
        bo: [i === 6 ? 0.5 + tr * 12 : 0.05, 0],
        oj: [i % 2 ? 0.8 : -0.8, 0, fin, 0],
      });
    },
  },
  {
    n: 'Helicóptero',
    q: 'En el suelo, piernas girando',
    bpm: 132,
    son: 'break',
    f(b) {
      const u = b % 8;
      if (u < 4) {
        // saltitos cruzados para coger aire
        const s = sin(b * PI),
          c = pp(b),
          k = floor(b) % 2 ? 1 : -1;
        return P({
          hip: [0, 0.8 + 0.1 * sb(b), 0],
          hr: [0, 0.3 * k * c, 0],
          ch: [0.1, -0.5 * k * c, 0],
          hd: [0, 0.3 * k, 0],
          hL: [0.45, 1.3 + 0.12 * s, 0.25],
          hR: [-0.45, 1.3 - 0.12 * s, 0.25],
          fL: [0.16 * (k > 0 ? 1 : -0.6), 0.1 + 0.12 * sb(b), k > 0 ? 0 : 0.14, 0, 0.1],
          fR: [-0.16 * (k > 0 ? -0.6 : 1), 0.1 + 0.12 * sb(b), k > 0 ? 0.14 : 0, 0, -0.1],
          bo: [0.4, 0.8],
        });
      }
      const w = (u - 4) * T2 * 0.9,
        a = suave(4, 4.4, u) * (1 - suave(7.6, 8, u));
      return P({
        g: [0, -0.3 * a, 0, -0.5 * a, -w * a, 0],
        hip: [0, 0.8, 0],
        hr: [0.1, 0, 0],
        sp: [-0.2 * a, 0, 0],
        hd: [0.35 * a, 0, 0],
        hL: [L(0.4, 0.34, a), L(1.2, 0.5, a), L(0.2, -0.34, a)],
        hR: [L(-0.4, -0.34, a), L(1.2, 0.5, a), L(0.2, -0.34, a)],
        eL: [1, 0.4, -0.4],
        eR: [-1, 0.4, -0.4],
        fL: [0.16 + 0.42 * a, L(0.1, 0.72, a), 0.42 * a, 0.7 * a, 0.3],
        fR: [-0.16 - 0.42 * a, L(0.1, 0.72, a), 0.42 * a, 0.7 * a, -0.3],
        bo: [0.8, 0.9],
        oj: [0, 0, 0, 0.2],
      });
    },
  },
  {
    n: 'Mantequilla',
    q: 'Se desliza hacia atrás como si no pesara',
    bpm: 98,
    son: 'soul',
    f(b) {
      const u = frac(b / 2),
        k = suave(0.05, 0.92, u),
        s = sin(b * PI * 0.5),
        z = 0.28,
        g8 = b % 8,
        vuelta = g8 > 6 ? suave(6, 7.4, g8) * T2 : 0,
        punta = 0.85;
      // un pie de puntillas mientras el otro resbala plano
      const par = floor(b / 2) % 2,
        desl = [L(z, -z, k), 0.1, 0],
        pun = [L(-z, z, k) * 0.0 - z + 0.0, 0.155, punta];
      const A = [desl[0], desl[1], desl[2]],
        B = [L(-z, z, suave(0.86, 1, u)), pun[1], pun[2] * (1 - suave(0.8, 1, u))];
      const fL = par ? B : A,
        fR = par ? A : B;
      return P({
        g: [0, 0, 0, 0, vuelta, 0],
        hip: [0.03 * s, 0.815, 0],
        hr: [0.02, 0.12 * s, 0],
        sp: [0.1, -0.1 * s, 0],
        ch: [0.12 + 0.05 * pum(b), -0.14 * s, 0],
        hd: [-0.1 + 0.14 * pum(b), 0.1 * s, 0.06 * s],
        hL: [0.3, 0.98 + 0.05 * s, 0.1 - 0.17 * s],
        hR: g8 > 6 ? [-0.12, 1.72, 0.2] : [-0.3, 0.98 - 0.05 * s, 0.1 + 0.17 * s],
        eR: g8 > 6 ? [-1, 0.2, 0.2] : [-0.5, -0.4, -1],
        fL: [0.09, fL[1], fL[0], fL[2], 0.05],
        fR: [-0.09, fR[1], fR[0], fR[2], -0.05],
        bo: [0.05, 0.9],
        oj: [0.3 * s, 0, 0.25, 0],
      });
    },
  },
  {
    n: 'Masa Madre',
    q: 'Amasa, lanza la pizza al aire y la recoge',
    bpm: 122,
    son: 'tarantela',
    f(b) {
      const u = b % 8,
        s = sin(b * PI);
      if (u < 4) {
        const w = b * T2;
        return P({
          hip: [0.05 * s, 0.76 + 0.02 * sb(b), -0.03],
          hr: [0.18, 0.12 * s, 0.05 * s],
          sp: [0.22, 0, 0],
          ch: [0.12, 0.18 * s, 0],
          hd: [0.12, 0.1 * s, 0.1 * s],
          hL: [0.16, 0.98 + 0.08 * sin(w), 0.42 + 0.07 * cos(w)],
          hR: [-0.16, 0.98 + 0.08 * sin(w + PI), 0.42 + 0.07 * cos(w + PI)],
          eL: [1, 0.2, -0.3],
          eR: [-1, 0.2, -0.3],
          fL: [0.2, 0.1, 0.05, 0, 0.3],
          fR: [-0.2, 0.1 + 0.07 * max(0, s), 0.05, 0.3 * max(0, s), -0.3],
          kn: [0.4, 0.4],
          bo: [0.15, 1],
        });
      }
      const t = u - 4,
        a = suave(0, 0.6, t) * (1 - suave(3.2, 3.9, t)),
        g = suave(1, 2.8, t) * T2;
      return P({
        g: [0, 0, 0, 0, g, 0],
        hip: [0, 0.76 + 0.1 * a, 0],
        ch: [-0.18 * a, 0, 0],
        hd: [-0.5 * a, 0, 0],
        hL: [L(0.2, 0.3, a), L(1.05, 1.86, a), L(0.4, 0.12, a)],
        hR: [L(-0.2, -0.12, a), L(1.05, 1.95, a), L(0.4, 0.1, a)],
        eL: [1, -0.2, 0.2],
        eR: [-1, -0.2, 0.2],
        wR: [-0.9 * a, 0, 0],
        fL: [0.12, 0.1 + 0.06 * a, 0.04, 0.5 * a, 0.2],
        fR: [-0.12, 0.1 + 0.06 * a, -0.04, 0.5 * a, -0.2],
        bo: [0.7 * a, 1],
        oj: [0, 0.8 * a, 0, 0.1],
      });
    },
  },
  {
    n: 'Gusano Eléctrico',
    q: 'Una ola que entra por una mano y sale por la otra',
    bpm: 112,
    son: 'synth',
    f(b) {
      const d = floor(b / 4) % 2,
        u = (b % 4) / 4,
        on = (c) => Math.exp(-Math.pow((u * 1.5 - 0.22 - c) * 5.2, 2));
      const p = P({
        hip: [0.05 * on(0.55) - 0.05 * on(0.65), 0.8 - 0.05 * on(0.6), 0],
        hr: [0, 0, 0.1 * on(0.6)],
        sp: [0.05, 0, -0.18 * on(0.5) + 0.18 * on(0.7)],
        ch: [0.02, 0, -0.32 * on(0.4) + 0.32 * on(0.75)],
        hd: [0.0, -0.9 + 1.8 * suave(0.1, 0.8, u), 0.25 * on(0.45) - 0.25 * on(0.7)],
        hL: [0.6, 1.3 + 0.24 * on(0.05) - 0.12 * on(0.25), 0.06],
        hR: [-0.6, 1.3 + 0.24 * on(1.05) - 0.12 * on(0.88), 0.06],
        eL: [0.1, -1 + 3.4 * on(0.2), -0.35],
        eR: [-0.1, -1 + 3.4 * on(0.92), -0.35],
        wL: [0, 0, -0.9 * on(0) + 0.6 * on(0.14)],
        wR: [0, 0, 0.9 * on(1.12) - 0.6 * on(1)],
        fL: [0.19, 0.1, 0.03, 0, 0.3],
        fR: [-0.19, 0.1, -0.03, 0, -0.3],
        kn: [0.3 + 0.3 * on(0.6), 0.3 + 0.3 * on(0.6)],
        bo: [0.35 * on(0.5), 0.8],
      });
      return d ? espejo(p) : p;
    },
  },
  {
    n: 'Rey del Barrio',
    q: 'Hombros, pistolas de dedos y giro chulo',
    bpm: 94,
    son: 'trap',
    f(b) {
      const u = b % 8,
        r = 0.05 * pum(b),
        s = floor(b) % 2 ? 1 : -1,
        c = pp(b) * 2 - 1;
      const x = 0.075 * s * c;
      if (u >= 6) {
        const g = suave(6, 7.2, u) * T2;
        return P({
          g: [0, 0, 0, 0, g, 0],
          hip: [0, 0.79, 0],
          hd: [0.05, -0.3 * (1 - suave(7, 7.4, u)), 0],
          ch: [-0.08, 0, 0],
          hL: [0.17, 1.24, 0.24],
          hR: [-0.17, 1.2, 0.27],
          eL: [1, -0.2, -0.2],
          eR: [-1, -0.2, -0.2],
          fL: [0.1, 0.13, 0, 0.4, 0],
          fR: [-0.13, 0.12, -0.02, 0.4, -0.2],
          bo: [0.05, 0.8],
          oj: [0, 0, 0.3, -0.25],
        });
      }
      const tiro = u >= 4 ? 1 : 0;
      return P({
        hip: [x, 0.785 - r, 0],
        hr: [0, 0.2 * s * c, -0.1 * s * c],
        sp: [0.0, 0, 0.12 * s * c],
        ch: [-0.06 + r, 0.22 * s * c, 0.13 * s * c],
        hd: [0.14 * pum(b), -0.2 * s * c, -0.12 * s * c],
        hL: tiro ? [0.3 - 0.1 * s * c, 1.26 + 0.05 * pum(b * 2), 0.5] : [0.36, 0.98 + 0.12 * max(0, s * c), 0.24],
        hR: tiro ? [-0.3 - 0.1 * s * c, 1.26 + 0.05 * pum(b * 2 + 1), 0.5] : [-0.36, 0.98 + 0.12 * max(0, -s * c), 0.24],
        eL: [1, -0.4, -0.5],
        eR: [-1, -0.4, -0.5],
        fL: [0.2, 0.1 + 0.05 * max(0, -s * c), 0.05, 0.3 * max(0, -s * c), 0.4],
        fR: [-0.2, 0.1 + 0.05 * max(0, s * c), 0.05, 0.3 * max(0, s * c), -0.4],
        kn: [0.4, 0.4],
        bo: [0.05, 0.9],
        oj: [0.5 * s, 0, 0.3, -0.25],
      });
    },
  },
  {
    n: 'Pollo Sin Cabeza',
    q: 'Alas, cuello y una carrera a ninguna parte',
    bpm: 144,
    son: 'polka',
    f(b) {
      const u = b % 8,
        al = sin(b * T2),
        pic = pum(b, 6);
      if (u < 4)
        return P({
          hip: [0, 0.68 + 0.04 * sb(b), -0.06],
          hr: [0.3, 0.25 * sin(b * PI), 0],
          sp: [0.1, 0, 0],
          ch: [0.05, 0, 0.12 * sin(b * PI)],
          hd: [-0.3 + 0.55 * pic, 0.4 * sin(b * PI), 0],
          hL: [0.24, 1.17 + 0.03 * al, 0.05],
          hR: [-0.24, 1.17 + 0.03 * al, 0.05],
          eL: [1, 0.55 * al, -0.1],
          eR: [-1, 0.55 * al, -0.1],
          fL: [0.15, 0.1 + 0.1 * max(0, sin(b * PI)), 0.04, 0, 0.6],
          fR: [-0.15, 0.1 + 0.1 * max(0, -sin(b * PI)), 0.04, 0, -0.6],
          kn: [0.6, 0.6],
          bo: [0.4 * pic, -0.2],
          oj: [0, 0, 0, 0.3],
        });
      const f = b * 1.0,
        g = (u - 4) * (T2 / 4);
      return P({
        g: [0.55 * sin(g), 0, 0.55 * (cos(g) - 1), 0, g + PI / 2, 0],
        hip: [0, 0.76 + 0.05 * abs(sin(f * T2)), 0],
        hr: [0.1, 0, 0.1 * sin(f * T2)],
        ch: [-0.1, 0, 0],
        hd: [-0.25, 0.7 * sin(b * T2), 0.2 * sin(f * T2)],
        hL: [0.5, 1.66 + 0.12 * sin(b * T2 * 2), 0.0],
        hR: [-0.5, 1.66 - 0.12 * sin(b * T2 * 2), 0.0],
        eL: [1, -0.2, 0],
        eR: [-1, -0.2, 0],
        fL: [0.1, 0.1 + 0.26 * max(0, sin(f * T2)), 0.16 * cos(f * T2), 0.3, 0],
        fR: [-0.1, 0.1 + 0.26 * max(0, -sin(f * T2)), -0.16 * cos(f * T2), 0.3, 0],
        bo: [0.95, -0.4],
        oj: [0.6 * sin(b * 9), 0.4 * cos(b * 7), 0, 0.35],
      });
    },
  },
  {
    n: 'Tacón de Lava',
    q: 'Zapateado, palmas y mirada de fuego',
    bpm: 116,
    son: 'flamenco',
    f(b) {
      const z = b * 2,
        u = b % 8,
        t1 = pum(z, 4),
        i = floor(z) % 2,
        br = suave(0, 1.6, u) * (1 - suave(3.2, 4, u)),
        pal = u >= 4 ? 1 : 0,
        w = sin(b * PI * 0.5),
        clap = abs(sin(b * PI));
      const g = u >= 7 ? suave(7, 7.9, u) * T2 : 0;
      return P({
        g: [0, 0, 0, 0, g, 0],
        hip: [0.03 * w, 0.8 - 0.012 * t1, 0],
        hr: [-0.05, 0.4 + 0.1 * w, 0],
        sp: [-0.12, 0.12 * w, 0.06],
        ch: [-0.2, 0.15, 0.1 * w],
        hd: [0.1, 0.35, -0.08],
        hL: pal ? [0.03 + 0.09 * clap, 1.42, 0.36] : [0.3 - 0.16 * br, 1.02 + 0.92 * br, 0.26 - 0.2 * br],
        hR: pal ? [-0.03 - 0.09 * clap, 1.38, 0.36] : [-0.34 + 0.3 * br, 1.0 + 0.2 * br, 0.1 + 0.12 * br],
        eL: [1, 0.25, -0.2],
        eR: [-1, 0.25, -0.2],
        wL: [0, 1.5 * sin(b * PI), 0],
        wR: [0, -1.5 * sin(b * PI), 0],
        fL: [0.09, 0.1 + (i ? 0 : 0.11 * (1 - t1)), 0.05, i ? 0 : -0.3 * (1 - t1), 0.2],
        fR: [-0.1, 0.1 + (i ? 0.11 * (1 - t1) : 0), -0.02, i ? -0.3 * (1 - t1) : 0, -0.35],
        bo: [0.05, -0.3],
        oj: [0.2, 0, 0.35, -0.45],
      });
    },
  },
  {
    n: 'Gravedad Cero',
    q: 'Voltereta hacia atrás y pose de estrella',
    bpm: 128,
    son: 'house',
    f(b) {
      const u = b % 8;
      const s = sin(b * PI);
      if (u < 4) {
        const k = floor(b) % 2 ? 1 : -1,
          c = pp(b);
        return P({
          hip: [0.1 * k * (c * 2 - 1), 0.8 + 0.06 * sb(b), 0],
          hr: [0, 0, 0.1 * k * c],
          ch: [0, 0, -0.18 * k * c],
          hd: [0, 0.2 * k, 0.12 * k],
          hL: [0.42, 1.25 + (k > 0 ? 0.55 * c : 0.55 * (1 - c)), 0.12],
          hR: [-0.42, 1.25 + (k < 0 ? 0.55 * c : 0.55 * (1 - c)), 0.12],
          eL: [1, -0.6, -0.2],
          eR: [-1, -0.6, -0.2],
          fL: [0.2, 0.1 + 0.08 * max(0, -s), 0, 0.4 * max(0, -s), 0.3],
          fR: [-0.2, 0.1 + 0.08 * max(0, s), 0, 0.4 * max(0, s), -0.3],
          bo: [0.5, 1],
        });
      }
      const t = u - 4,
        ag = suave(0, 0.5, t) * (1 - suave(0.55, 0.75, t)),
        v = max(0, min(1, (t - 0.65) / 1.15)),
        y = 4 * v * (1 - v) * 0.95,
        e = suave(1.85, 2.1, t) * (1 - suave(3.6, 4, t)),
        enc = sin(v * PI);
      return P({
        g: [0, y, 0, -T2 * suave(0, 1, v), 0, 0],
        hip: [0, 0.82 - 0.24 * ag - 0.12 * e, 0],
        hr: [0.35 * ag, 0, 0],
        sp: [0.3 * ag + 0.3 * enc, 0, 0],
        ch: [-0.12 * e, 0, 0.12 * e],
        hd: [0.35 * enc - 0.2 * e, 0.3 * e, 0],
        hL: [L(0.34, 0.5, e), L(L(1.0 - 0.1 * ag, 0.95, enc), 1.85, e), L(-0.2 * ag + 0.32 * enc, 0.05, e)],
        hR: [-L(0.34, 0.6, e), L(L(1.0 - 0.1 * ag, 0.95, enc), 1.0, e), L(-0.2 * ag + 0.32 * enc, 0.0, e)],
        eL: [1, -0.2, -0.4],
        eR: [-1, -0.2, -0.4],
        fL: [L(0.13, 0.36, e), 0.1 + 0.36 * enc, 0.2 * enc, 0.3 * enc, 0.4 * e],
        fR: [-L(0.13, 0.3, e), 0.1 + 0.36 * enc, 0.2 * enc, 0.3 * enc, -0.6 * e],
        bo: [0.3 + 0.6 * e, 1],
        oj: [0, 0, 0, 0.15],
      });
    },
  },
  {
    n: 'Fideo Loco',
    q: 'Todo el cuerpo se derrite y se recompone',
    bpm: 108,
    son: 'dub',
    f(b) {
      const a = b * PI,
        w = (f) => sin(a + f),
        dr = suave(5, 6.6, b % 8) * (1 - suave(7.2, 7.9, b % 8));
      return P({
        hip: [0.13 * w(0), 0.77 - 0.26 * dr - 0.03 * abs(w(0.4)), 0.02],
        hr: [0, 0.25 * w(0.6), -0.2 * w(0)],
        sp: [0.05 + 0.3 * dr, 0, 0.3 * w(-0.6)],
        ch: [0.03 + 0.2 * dr, 0, 0.32 * w(-1.2)],
        hd: [0.35 * dr, 0, 0.5 * w(-2)],
        hL: [0.46 + 0.1 * w(-1.6), 1.2 + 0.32 * w(-1.9) - 0.4 * dr, 0.18],
        hR: [-0.46 + 0.1 * w(-1.6), 1.2 - 0.32 * w(-1.9) - 0.4 * dr, 0.18],
        eL: [0.8, -0.2 + 1.1 * w(-1.2), -0.6],
        eR: [-0.8, -0.2 - 1.1 * w(-1.2), -0.6],
        wL: [0, 0, 0.9 * w(-2.6)],
        wR: [0, 0, 0.9 * w(-2.6)],
        fL: [0.24, 0.1 + 0.03 * max(0, w(0) * -1), 0.05, 0.3 * max(0, -w(0)), 0.4],
        fR: [-0.24, 0.1 + 0.03 * max(0, w(0)), -0.05, 0.3 * max(0, w(0)), -0.4],
        kn: [0.3 + 0.5 * w(0.3), 0.3 - 0.5 * w(0.3)],
        bo: [0.3 + 0.3 * dr, 0.9],
        oj: [0.4 * w(0), 0, 0.3 * dr, 0.1],
      });
    },
  },
];
