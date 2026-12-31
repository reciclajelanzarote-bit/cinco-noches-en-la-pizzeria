// El quinto traje: la piel vacía que Anselmo Quesada cosió a su medida, con retales de los otros cuatro.
// Por piezas, para que pueda andar: un armazón de hierro oxidado al que aún le queda media cara
import * as THREE from 'three';
import { Piezas, T } from '../abierto/escena.js';
const { sin, cos, PI, abs, exp, min, max } = Math;
// de dónde cuelga cada pieza
const EJE = {
  tronco: [0, 0.92, 0],
  cabeza: [0.03, 1.56, 0.05],
  brazoI: [-0.3, 1.48, 0.02],
  brazoD: [0.32, 1.47, 0.02],
  musloI: [-0.13, 0.9, 0],
  musloD: [0.13, 0.9, 0],
  piernaI: [-0.17, 0.49, 0.04],
  piernaD: [0.17, 0.49, 0.04],
  faldon: [0, 0.9, 0],
  mandibula: [0.07, 1.76, 0.18],
};
const PADRE = { mandibula: 'cabeza', cabeza: 'tronco', brazoI: 'tronco', brazoD: 'tronco', piernaI: 'musloI', piernaD: 'musloD' };
// ---------- costura: superficies esculpidas en vez de bolas y cajas ----------
const V = (p) => new THREE.Vector3(...p),
  liso = (a, b, x) => ((x = max(0, min(1, (x - a) / (b - a)))), x * x * (3 - 2 * x)),
  // ruido fijo de 0 a 1: el traje sale siempre igual
  azar = (n) => ((n = sin(n * 127.1 + 3.7) * 43758.5453), n - Math.floor(n)),
  // borde roto: dientes desiguales, de -1 a 1
  jiron = (x, s = 0) => 0.55 * (2 * abs(((x * 2.3 + s) % 1) - 0.5) * 2 - 1) + 0.45 * sin(x * 17 + s * 5) * cos(x * 7.3 + s),
  // interpola una tabla de [t, valor, valor...]
  tabla = (f, t) => {
    let i = 1;
    while (i < f.length - 1 && f[i][0] < t) i++;
    const a = f[i - 1],
      b = f[i],
      k = liso(a[0], b[0], t);
    return a.slice(1).map((v, j) => v + (b[j + 1] - v) * k);
  },
  fuera = (S, u, v, o = 0) => {
    // punto de la superficie separado o metros por la normal
    const p = V(S(u, v)),
      e = 0.02,
      n = V(S(u, v + e))
        .sub(p)
        .cross(V(S(u + e, v)).sub(p))
        .normalize();
    return { p: p.addScaledVector(n, o), n };
  };
// colores de los otros cuatro: el traje está hecho con lo que sobró de ellos
const PIEL = '#93825c',
  GRANA = '#7a2822',
  VERDE = '#40605a',
  PARDO = '#5e4028',
  SACO = '#b3a27a',
  HILO = '#120c0a',
  FORRO = '#1d0f0c';
const hueso = '#c9b98f',
  hierro = '#45413d',
  acero = '#7a746b',
  oxido = '#6a2c17',
  osc = '#0b0806';
// en función: quien monta las salas también importa este archivo, y Piezas aún no existe al cargarlo
const taller = () => class extends Piezas {
  pinta(f) {
    const { position: p, aC } = this.g.at(-1).attributes;
    for (let i = 0; i < p.count; i++) {
      const k = f(p.getX(i), p.getY(i), p.getZ(i), i);
      if (k.length) aC.setXYZ(i, aC.getX(i) * k[0], aC.getY(i) * k[1], aC.getZ(i) * k[2]);
      else aC.setXYZ(i, aC.getX(i) * k, aC.getY(i) * k, aC.getZ(i) * k);
    }
    return this;
  }
  // malla de una superficie S(u, v); dentro: la cara de atrás, para que no se vea a través
  paño(S, nu, nv, t, col, { dentro, k = 0, o = 0 } = {}) {
    const P = [],
      I = [];
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        const q = o ? fuera(S, i / nu, j / nv, o).p.toArray() : S(i / nu, j / nv);
        P.push(...q);
        if (i < nu && j < nv) {
          const a = j * (nu + 1) + i,
            b = a + nu + 1;
          dentro ? I.push(a, a + 1, b, a + 1, b + 1, b) : I.push(a, b, a + 1, a + 1, b, b + 1);
        }
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setIndex(I);
    g.computeVertexNormals();
    return this.mete(g, 0, 0, 0, t, col, { k });
  }
  palo(x1, y1, z1, x2, y2, z2, r, t, col, o = {}) {
    const v = new THREE.Vector3(x2 - x1, y2 - y1, z2 - z1),
      g = new THREE.CylinderGeometry(o.r2 ?? r, r, v.length(), o.n || 10, 1, !!o.ab);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()));
    return this.mete(g, (x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2, t, col, { k: o.k || 0 });
  }
  cable(col, r, ...pts) {
    return this.tubo(pts, r, col);
  }
  toro(x, y, z, R, r, t, c, o = {}) {
    return this.mete(new THREE.TorusGeometry(R, r, 5, o.n || 16), x, y, z, t, c, o);
  }
  tubo(pts, r, col, t = T.liso, n = 16, m = 5) {
    return this.mete(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V)), n, r, m), 0, 0, 0, t, col, {});
  }
  perno(x, y, z, r) {
    this.esf(x, y, z, r, T.metal, oxido, { n: 10, n2: 7 });
    this.toro(x, y, z + r * 0.72, r * 0.55, r * 0.16, T.metal, acero, { n: 10 });
    this.cil(x, y - r * 0.16, z + r * 0.9, r * 0.36, r * 0.32, T.metal, acero, { rx: PI / 2, n: 6 });
  }
  puntada(a, b, r = 0.0032, col = HILO) {
    return this.palo(a.x, a.y, a.z, b.x, b.y, b.z, r, T.liso, col, { n: 4, ab: true });
  }
  // costura a lo largo de unos puntos [u, v]: surco oscuro y puntadas que lo cruzan
  cose(S, uv, n, { r = 0.0036, l = 0.05, col = HILO, o = 0.004 } = {}) {
    const c = new THREE.CatmullRomCurve3(uv.map(([u, v]) => new THREE.Vector3(u, v, 0))),
      q = Array.from({ length: n + 1 }, (_, i) => c.getPoint(i / n)),
      p = q.map((a) => fuera(S, a.x, a.y, 0.001));
    this.tubo(p.map((a) => a.p.toArray()), 0.004, '#1a0605', T.liso, n, 3);
    for (let i = 0; i < n; i++) {
      const a = p[i],
        d = p[i + 1].p.clone().sub(a.p),
        s = d.cross(a.n).setLength(l * (0.7 + azar(i + l * 99) * 0.6)),
        m = a.p.clone().addScaledVector(a.n, o);
      s.addScaledVector(p[i + 1].p.clone().sub(a.p), (azar(i * 3) - 0.5) * 0.7);
      this.puntada(m.clone().addScaledVector(s, -0.5), m.clone().addScaledVector(s, 0.5), r, col);
    }
  }
  // remiendo: un trozo de otra tela, con el borde deshilachado y puntadas gordas alrededor
  parche(S, u, v, du, dv, g, col, t = T.felpa, s = 1) {
    const en = (a, b) => {
      const k = 1 + 0.1 * sin(a * 5 + s * 3) * cos(b * 4 + s),
        x = a * du * k,
        y = b * dv * k;
      return [u + x * cos(g) - (y * sin(g) * du) / dv, v + (x * sin(g) * dv) / du + y * cos(g)];
    };
    this.paño((a, b) => fuera(S, ...en(a * 2 - 1, b * 2 - 1), 0.007 - 0.006 * max(abs(a * 2 - 1), abs(b * 2 - 1)) ** 6).p.toArray(), 9, 9, t, col, { k: s });
    this.pinta((_, __, ___, i) => {
      const a = abs((i % 10) / 4.5 - 1),
        b = abs(Math.floor(i / 10) / 4.5 - 1);
      return 1 - 0.55 * max(a, b) ** 8;
    });
    for (let i = 0; i < 20; i++) {
      const l = i >> 2 >= 5 ? 0 : Math.floor(i / 5),
        x = -0.8 + (i % 5) * 0.4 + (azar(i + s) - 0.5) * 0.16,
        w = (azar(i * 7 + s) - 0.5) * 0.22,
        [a, b, c, d] = [
          [x, 0.76, x + w, 1.24],
          [0.76, x, 1.24, x + w],
          [x, -0.76, x + w, -1.24],
          [-0.76, x, -1.24, x + w],
        ][l];
      this.puntada(fuera(S, ...en(a, b), 0.009).p, fuera(S, ...en(c, d), 0.004).p, 0.0034);
    }
  }
  // mechones: rompen el contorno para que se lea pelo viejo y no una bola
  pelo(S, n, s, l, col, vale = () => true) {
    const P = [],
      N = [],
      I = [];
    for (let i = 0; i < n; i++) {
      const u = azar(i * 1.7 + s),
        v = azar(i * 2.9 + s * 3);
      if (!vale(u, v)) continue;
      const { p, n: w } = fuera(S, u, v, -0.004),
        d = V(S(u, v + 0.03)).sub(p).normalize(),
        x = d.clone().cross(w).multiplyScalar(0.006 + azar(i) * 0.007),
        q = l * (0.5 + azar(i * 5 + s)),
        f = p
          .clone()
          .addScaledVector(w, q * 0.55)
          .addScaledVector(d, q)
          .addScaledVector(x, (azar(i * 9) - 0.5) * 3),
        k = P.length / 3;
      P.push(...p.clone().sub(x).toArray(), ...p.clone().add(x).toArray(), ...p.clone().addScaledVector(w, 0.009).toArray(), ...f.toArray());
      for (let j = 0; j < 4; j++) N.push(...w.toArray());
      I.push(k, k + 2, k + 3, k + 2, k + 1, k + 3, k + 1, k, k + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setIndex(I);
    this.mete(g, 0, 0, 0, T.felpa, col, { k: s });
    return this.pinta((x, y, z, i) => (i % 4 === 3 ? 1.35 : 0.55) * (0.75 + 0.5 * azar(i >> 2)));
  }
  // hilos sueltos que cuelgan de un borde
  hilos(p, s, l, col = SACO) {
    p.forEach((q, i) => {
      const k = l * (0.4 + azar(i + s)),
        x = (azar(i * 3 + s) - 0.5) * 0.05;
      this.tubo([q, [q[0] + x, q[1] - k * 0.5, q[2] + 0.012], [q[0] + x * 0.4, q[1] - k, q[2] + 0.004]], 0.0016, i % 3 ? col : HILO, T.liso, 5, 3);
    });
  }
  // diente torcido: raíz marrón, punta amarilla
  diente(x, y, z, l, r, ab, s) {
    const g = new THREE.CylinderGeometry(r, 0.0006, l, 7, 4),
      p = g.attributes.position,
      n = azar(s * 3.3);
    for (let i = 0; i < p.count; i++) {
      const k = 0.5 - p.getY(i) / l; // 0 raíz, 1 punta
      p.setXYZ(i, p.getX(i) * (1 + 0.5 * sin(k * PI)) + 0.012 * (n - 0.5) * k * k, p.getY(i), p.getZ(i) * 0.8 - 0.016 * k * k);
    }
    g.computeVertexNormals();
    if (ab) g.rotateX(PI).rotateY(PI);
    g.rotateZ((n - 0.5) * 0.4);
    this.mete(g, x, y + (ab ? l / 2 : -l / 2), z, T.liso, hueso, { k: s });
    return this.pinta((_, b) => {
      const k = liso(0, 0.8, ab ? (b - y) / l : (y - b) / l);
      return [0.3 + 0.75 * k, 0.16 + 0.88 * k, 0.1 + 0.85 * k];
    });
  }
};
// ---------- cabeza ----------
const hx = 0.07,
  hy = 1.84,
  hz = 0.13;
// cráneo de peluche grande: hocico, cuencas hundidas, ceño y pómulos. f: giro (0 delante), h: de la coronilla a la barbilla
const craneo = (f, h, o = 0) => {
  const n = [sin(h) * sin(f), cos(h), sin(h) * cos(f)],
    w = liso(0.02, 0.45, n[2]);
  let x = n[0] * (0.222 + o),
    y = n[1] * (0.225 + o),
    z = n[2] * (0.2 + o);
  const ho = exp(-((abs(x) / 0.112) ** 4)) * exp(-(((y + 0.085) / 0.082) ** 4));
  z += (0.258 + o - 0.05 * (abs(x) / 0.11) ** 2 - z) * ho * w;
  for (const a of [-1, 1]) {
    const dx = x - a * 0.1,
      dy = y - 0.05 + a * 0.025,
      d = Math.hypot(dx, dy * 1.05);
    z -= 0.085 * exp(-((d / 0.062) ** 4)) * w;
    z += 0.034 * exp(-(((dy - 0.072 - 0.42 * a * dx) / 0.024) ** 2)) * exp(-((dx / 0.085) ** 4)) * w;
    z += 0.024 * exp(-((Math.hypot(dx - a * 0.035, dy + 0.095) / 0.04) ** 2)) * w;
  }
  const v = 0.0035 * sin(x * 60 + y * 31) * sin(y * 47 + z * 22);
  return [hx + x * (1 + v * 4), hy + 0.01 + y + v, hz - 0.02 + z + v];
};
const LABIO = (f) => 2.2 + 0.5 * liso(0.75, 1.35, abs(f)) - 0.1 * liso(0.35, 0, abs(f));
// por dónde está rasgada la careta: deja media cara de acero al aire
const RASGA = (v) => tabla([[0, -0.9], [0.3, -0.42], [0.55, 0.02], [0.72, -0.1], [1, -0.42]], v)[0] + 0.075 * jiron(v * 3.1, 0.3),
  RASGA2 = (v) => 2 * PI - 1.3 + 0.1 * jiron(v * 2.7, 0.7) - 0.25 * v;
const careta = (u, v) => {
  const a = RASGA(v),
    f = a + (RASGA2(v) - a) * u,
    g = f > PI ? f - 2 * PI : f,
    b = exp(-u * 26) + exp(-(1 - u) * 26); // el borde se levanta
  return craneo(g, 0.02 + (LABIO(g) + 0.03 * jiron(g * 2, 0.4) - 0.02) * v, 0.006 + 0.014 * b);
};
// la misma careta, pero por giro y altura, para situar remiendos
const CARA = (f, h) => craneo(f, h, 0.008);
// ---------- cuerpo y mangas ----------
const TORSO = [
  [0, 0.085, 0.08, 0.0],
  [0.1, 0.215, 0.13, 0.0],
  [0.28, 0.252, 0.185, 0.0],
  [0.6, 0.238, 0.195, 0.012],
  [0.85, 0.215, 0.17, 0.01],
  [1, 0.19, 0.145, 0],
];
const torso = (f, v, o = 0) => {
  const [a, b, c] = tabla(TORSO, v),
    k = 1 + 0.03 * sin(v * 31 + f * 3) + 0.022 * sin(f * 7 + v * 9);
  return [sin(f) * (a * k + o), 1.55 - v * 0.7 + 0.008 * sin(f * 5), c + cos(f) * (b * k + o)];
};
// el pecho está abierto en canal; abajo lo cierra un cordón
const TAJO = (v, s) => tabla([[0, 0.5], [0.12, 0.72], [0.42, 0.85], [0.66, 0.5], [0.85, 0.16], [1, 0.22]], v)[0] + 0.09 * jiron(v * 3.3, s);
const casaca = (u, v) => {
  const a = TAJO(v, 0.2),
    b = 2 * PI - TAJO(v, 0.75);
  return torso(a + (b - a) * u, v, 0.022 * (exp(-u * 24) + exp(-(1 - u) * 24)));
};
// tubo de tela: C, puntos [t, x, y, z, radio]; rot: cuánto se deshilacha el final
const manga =
  (C, rot = 0.12, s = 0) =>
  (u, v) => {
    const f = u * 2 * PI,
      t = v * (1 - rot * (0.5 + 0.5 * jiron(u * 5, s)) * liso(0.5, 1, v)),
      [x, y, z, r] = tabla(C, t),
      k = r * (1 + 0.055 * sin(t * 34 + f * 2 + s) + 0.04 * sin(f * 3 + t * 11 + s));
    return [x + sin(f) * k, y, z + cos(f) * k];
  };
let GEO = null; // se cose una vez: todos los que salen en el juego comparten la geometría
function patron() {
  const Taller = taller(),
    Q = {};
  let P = (Q.tronco = new Taller());
  // columna de vértebras, cadera y barra de los hombros
  P.palo(0, 0.9, -0.02, 0, 1.55, 0.02, 0.035, T.metal, hierro);
  for (let i = 0; i < 9; i++) {
    P.toro(0, 0.93 + i * 0.072, -0.01 + i * 0.004, 0.048, 0.017, T.metal, i % 3 ? acero : oxido, { rx: PI / 2, n: 12 });
    P.caja(0, 0.92 + i * 0.072, -0.075, 0.022, 0.03, 0.05, T.metal, hierro, { r: 0 });
  }
  P.caja(0, 0.91, 0, 0.3, 0.1, 0.17, T.metal, hierro, { r: 0.03 });
  P.palo(-0.31, 1.49, 0.01, 0.31, 1.49, 0.01, 0.034, T.metal, acero);
  // costillas sueltas, abiertas por delante y torcidas
  for (let i = 0; i < 6; i++) {
    const r = 0.195 - abs(i - 2.5) * 0.015,
      y = 1.07 + i * 0.072;
    for (const a of [-1, 1]) {
      P.tubo([[0, y, -0.05], [a * r, y + 0.01, 0.01], [a * r * 0.8, y - 0.02, 0.14], [a * (0.045 + (i % 2) * 0.03), y - 0.05 + a * 0.008, 0.185]], 0.0125, i === 1 ? oxido : acero, T.metal, 11, 5);
      P.esf(a * (0.045 + (i % 2) * 0.03), y - 0.05 + a * 0.008, 0.185, 0.016, T.metal, oxido, { n: 7, n2: 5 });
    }
  }
  // el piloto del corazón, en su caja atornillada, y lo que le cuelga por el tajo
  P.caja(0, 1.2, 0.03, 0.13, 0.17, 0.08, T.metal, osc, { r: 0.02 });
  P.esf(0, 1.27, 0.08, 0.03, T.luz, '#ff2a14', { ex: 2.4, n: 10, n2: 8 });
  P.toro(0, 1.27, 0.078, 0.036, 0.008, T.metal, acero, { n: 14 });
  const tripa = '#5c1410';
  P.tubo([[-0.03, 1.2, 0.07], [0.06, 1.13, 0.14], [-0.04, 1.08, 0.17], [0.05, 1.03, 0.19], [-0.01, 0.97, 0.21], [0.05, 0.86, 0.22], [0.02, 0.76, 0.2]], 0.013, tripa, T.pintura, 34, 7);
  P.tubo([[0.05, 1.21, 0.07], [-0.05, 1.12, 0.15], [0.03, 1.05, 0.2], [-0.05, 0.98, 0.22], [-0.06, 0.88, 0.23], [-0.03, 0.82, 0.21]], 0.0085, '#17100f', T.goma, 26, 6);
  P.cable('#5a1008', 0.007, [-0.03, 1.2, 0.08], [0.0, 1.06, 0.2], [0.07, 0.93, 0.21], [0.08, 0.72, 0.17]);
  P.cable('#0a0a0c', 0.013, [0, 1.55, -0.02], [0.2, 1.68, -0.14], [0.36, 1.45, -0.12], [0.4, 1.12, -0.03]);
  // la piel del torso, por fuera y por dentro
  P.paño(casaca, 44, 26, T.felpa, PIEL, { k: 0.2 }).pinta((x, y, z, i) => {
    const u = (i % 45) / 44,
      b = exp(-min(u, 1 - u) * 16) * liso(1.05, 1.2, y + 0.1), // sangre vieja en el tajo
      s = 0.55 + 0.5 * liso(0.86, 1.25, y);
    return [s * (1 - b * 0.45), s * (1 - b * 0.82), s * (1 - b * 0.85)];
  });
  P.paño((u, v) => torso(TAJO(v, 0.2) + (2 * PI - TAJO(v, 0.75) - TAJO(v, 0.2)) * u, v, -0.006), 24, 12, T.tela, FORRO, { dentro: true });
  // cordón que cierra la tripa, en aspas
  const borde = (v, a, o = 0.012) => fuera(torso, (TAJO(v, a > 0 ? 0.2 : 0.75) + 0.12) * a, v, o).p.toArray();
  for (let i = 0; i < 6; i++) {
    const v = 0.55 + i * 0.075,
      m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.006, max(a[2], b[2]) + 0.012];
    for (const s of [-1, 1]) {
      const a = borde(v, s),
        b = borde(min(1, v + 0.07), -s);
      P.tubo([a, m(a, b), b], 0.0052, i % 2 ? HILO : '#2e211a', T.goma, 6, 5);
      P.toro(...a, 0.01, 0.0035, T.metal, oxido, { n: 9 });
    }
  }
  P.hilos([0.2, 0.3, 0.38, 0.46].flatMap((v) => [borde(v, 1, 0), borde(v, -1, 0)]), 2, 0.1);
  P.parche(torso, 1.2, 0.33, 0.3, 0.11, 0.2, GRANA, T.felpa, 1);
  P.parche(torso, -1.15, 0.6, 0.34, 0.11, -0.15, VERDE, T.felpa, 2);
  P.parche(torso, 0.85, 0.75, 0.26, 0.085, 0.1, '#8a7650', T.carton, 3);
  P.parche(torso, 2.7, 0.35, 0.42, 0.15, 0.12, PARDO, T.felpa, 4);
  P.cose(torso, [[PI + 0.35, 0.1], [PI + 0.2, 0.4], [PI + 0.4, 0.7], [PI + 0.3, 0.97]], 17);
  P.cose(torso, [[-0.95, 0.16], [-1.3, 0.3], [-1.2, 0.42]], 8);
  P.pelo(casaca, 190, 5, 0.034, PIEL, (u, v) => v > 0.06);
  // cuello: gola de tela arrugada
  P.paño(manga([[0, 0.02, 1.6, 0.03, 0.075], [0.5, 0.01, 1.565, 0.02, 0.1], [1, 0, 1.5, 0.01, 0.15]], 0.1, 3), 20, 5, T.tela, GRANA, { k: 1 });
  // ---------- cabeza: calavera de acero con media careta ----------
  P = Q.cabeza = new Taller();
  P.palo(-0.03, 1.52, 0.03, hx - 0.02, 1.74, 0.09, 0.024, T.metal, acero);
  P.palo(0.05, 1.52, 0.01, hx + 0.04, 1.74, 0.08, 0.018, T.metal, hierro);
  for (let i = 0; i < 3; i++) P.toro(hx * (i / 3), 1.57 + i * 0.055, 0.04 + i * 0.015, 0.055, 0.012, T.metal, oxido, { rx: PI / 2, n: 12 });
  // el cráneo: solo la parte que se ve por el roto, y un poco más
  P.paño((u, v) => craneo(-1.75 + 2.35 * u, 0.02 + 2.28 * v, -0.012), 34, 34, T.metal, acero).pinta((x, y, z) => {
    const d = Math.hypot(x - hx + 0.1, y - hy - 0.085),
      s = 0.12 + 0.88 * liso(0.05, 0.085, d),
      o = liso(0.35, 0.8, azar(Math.floor(x * 70) + Math.floor(y * 50) * 7)) * 0.4 + liso(hy - 0.02, hy - 0.13, y) * 0.35;
    return [s, s * (1 - o * 0.5), s * (1 - o * 0.72)];
  });
  P.esf(hx, hy - 0.07, hz + 0.0, 0.15, T.vacio, '#000', { s: [1.1, 0.95, 1], n: 14, n2: 10 });
  // chapas: juntas y tornillos
  const plancha = (f, h, o) => craneo(f, h, o);
  P.tubo([0.25, 0.5, 0.75, 1].map((h) => plancha(-0.75 - 0.1 * h, h, -0.01)), 0.004, osc, T.liso, 12, 4);
  P.tubo([-1.6, -1.35, -1.1, -0.95].map((f) => plancha(f, 1.72 + f * 0.05, -0.01)), 0.004, osc, T.liso, 10, 4);
  for (const [f, h] of [[-0.62, 0.55], [-0.95, 0.6], [-1.2, 0.95], [-1.25, 1.35], [-1.15, 1.6], [-1.3, 1.85], [-0.85, 1.95], [-0.62, 1.8], [-0.3, 0.75]]) {
    P.esf(...plancha(f, h, -0.008), 0.0085, T.metal, oxido, { n: 7, n2: 5 });
  }
  // la careta de felpa, cosida al acero
  P.paño(careta, 58, 40, T.felpa, PIEL, { k: 0.6 }).pinta((x, y, z, i) => {
    const u = (i % 59) / 58,
      d = Math.hypot(x - hx - 0.1, y - hy - 0.035),
      s = z > hz ? 0.05 + 0.95 * liso(0.046, 0.098, d) : 1,
      b = max(liso(hy - 0.06, hy - 0.135, y) * liso(hz + 0.06, hz + 0.18, z), exp(-u * 30) * 0.7), // boca y borde manchados
      l = z > hz ? exp(-(((x - hx - 0.104) / 0.018) ** 2)) * liso(hy + 0.03, hy - 0.04, y) * 0.8 : 0; // lagrimón negro
    return [s * (1 - b * 0.5) * (1 - l), s * (1 - b * 0.8) * (1 - l), s * (1 - b * 0.82) * (1 - l)];
  });
  const filo = (F, s, o) => Array.from({ length: 22 }, (_, i) => craneo(F(0.08 + (i / 21) * 0.92) + s, 0.02 + (LABIO(F(0.08 + (i / 21) * 0.92)) - 0.02) * (0.08 + (i / 21) * 0.92), o));
  P.tubo(filo(RASGA, 0, 0.018), 0.0055, SACO, T.carton, 44, 5);
  // grapas y puntadas que tiran de la piel hacia el acero
  for (let i = 0; i < 9; i++) {
    const v = 0.13 + i * 0.1,
      f = RASGA(v),
      h = 0.02 + (LABIO(f) - 0.02) * v;
    if (i === 5) continue;
    P.puntada(V(craneo(f + 0.17 / max(0.5, sin(h)), h + 0.02, 0.014)), V(craneo(f - 0.13 / max(0.5, sin(h)), h - 0.03, -0.004)), 0.0046, i % 3 ? HILO : acero);
  }
  P.hilos([4, 8, 11, 13, 16, 18, 20].map((i) => filo(RASGA, 0, 0.018)[i]), 5, 0.09);
  P.parche(CARA, 0.72, 0.62, 0.3, 0.2, 0.25, GRANA, T.felpa, 5);
  P.parche(CARA, 1.28, 1.75, 0.24, 0.22, -0.2, VERDE, T.felpa, 6);
  P.parche(CARA, 2.75, 1.25, 0.42, 0.36, 0.1, PARDO, T.felpa, 7);
  // la comisura rajada hasta el pómulo y vuelta a coser
  P.cose(CARA, [[0.62, 2.12], [0.85, 1.98], [1.02, 1.78], [1.06, 1.55]], 9, { l: 0.044 });
  P.cose(CARA, [[0.3, 0.2], [0.26, 0.6], [0.2, 0.95]], 7, { l: 0.04 });
  P.pelo(careta, 330, 8, 0.036, PIEL, (u, v) => {
    const [x, y, z] = careta(u, v);
    return v > 0.03 && !(z > hz + 0.05 && (y < hy - 0.02 || Math.hypot(x - hx - 0.1, y - hy - 0.035) < 0.085));
  });
  // ojo de cristal sin párpado en el lado pelado; en el otro, un agujero con el borde deshilachado
  {
    const ex = hx - 0.1,
      ey = hy + 0.085,
      g = new THREE.SphereGeometry(0.056, 26, 18).rotateX(PI / 2);
    P.mete(g, ex, ey, hz + 0.149, T.liso, '#d8cfae', { k: 0.35 }).pinta((x, y, z) => {
      const a = Math.atan2(y - ey, x - ex),
        d = Math.hypot(x - ex, y - ey) / 0.056,
        ve = liso(0.45, 1, d) * (0.35 + 0.65 * max(0, sin(a * 9 + sin(d * 11) * 1.5)));
      if (z < hz + 0.149) return 0.3;
      return d < 0.36 ? 0.015 : d < 0.62 ? [0.42, 0.2, 0.06] : d < 0.68 ? 0.08 : [1 - 0.35 * ve, 1 - 0.85 * ve, 1 - 0.85 * ve];
    });
    P.toro(ex, ey, hz + 0.158, 0.064, 0.0085, T.metal, oxido, { n: 24 });
    P.toro(ex, ey, hz + 0.145, 0.076, 0.007, T.metal, hierro, { n: 24 });
    for (let i = 0; i < 6; i++) P.esf(ex + sin(i * 1.05) * 0.075, ey + cos(i * 1.05) * 0.075, hz + 0.151, 0.008, T.metal, acero, { n: 6, n2: 5 });
    // pistones que lo mueven
    P.palo(ex - 0.05, ey + 0.07, hz + 0.13, ex - 0.09, ey + 0.16, hz + 0.02, 0.008, T.metal, acero, { n: 7 });
    P.palo(ex - 0.075, ey - 0.03, hz + 0.13, ex - 0.13, ey - 0.07, hz + 0.02, 0.008, T.metal, acero, { n: 7 });
    // el ceño de chapa
    P.tubo([[ex - 0.085, ey + 0.085, hz + 0.12], [ex - 0.01, ey + 0.078, hz + 0.196], [ex + 0.088, ey + 0.02, hz + 0.2]], 0.014, hierro, T.metal, 14, 6);
    const fx = hx + 0.1,
      fy = hy + 0.035;
    P.esf(fx, fy, hz + 0.128, 0.062, T.vacio, '#000', { s: [1, 0.95, 0.62], n: 16, n2: 10 });
    for (let i = 0; i < 9; i++) {
      const a = i * 0.7 + 0.35,
        q = (r) => fuera(CARA, Math.atan2(0.1 + sin(a) * r, 0.17), Math.acos((0.025 + cos(a) * r) / 0.233), 0.006).p;
      P.puntada(q(0.066), q(0.094), 0.0034);
    }
    P.tubo([[fx + 0.005, fy - 0.05, hz + 0.172], [fx + 0.012, fy - 0.1, hz + 0.196], [fx + 0.004, fy - 0.145, hz + 0.19]], 0.005, '#0a0303', T.pintura, 10, 5);
  }
  // la nariz: cuero cuarteado, y detrás los tabiques
  P.esf(hx + 0.006, hy - 0.024, hz + 0.236, 0.034, T.goma, '#16100e', { s: [1.2, 0.78, 0.8], n: 18, n2: 12 }).pinta((x, y) => 0.6 + 0.9 * azar(Math.floor(x * 160) + Math.floor(y * 130) * 9));
  for (const a of [-1, 1]) P.esf(hx + 0.006 + a * 0.02, hy - 0.03, hz + 0.255, 0.011, T.vacio, '#000', { s: [1.3, 0.8, 1], n: 7, n2: 5 });
  P.cose(CARA, [[0.02, 1.86], [0.02, 1.98], [0.0, 2.08]], 3, { l: 0.03 });
  // encía de carne vieja y dientes; detrás, otra fila de hierro
  const arco = (q, r = 0.112, z = 0.222) => [hx + sin(q * 1.35) * r, hz + z - (1 - cos(q * 1.35)) * 0.17],
    encia = (P, y, r, col, z) =>
      P.mete(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => {
          const [x, w] = arco(i / 6 - 1, 0.108, z);
          return new THREE.Vector3(x, y + 0.004 * sin(i * 2.3), w + 0.004 * sin(i * 3.7));
        })), 26, r, 6),
        0, 0, 0, T.liso, col, { k: 0.3 },
      ).pinta((x, y, z) => 0.55 + 0.6 * azar(Math.floor(x * 90)));
  encia(P, hy - 0.128, 0.016, '#47201a', 0.2);
  for (let i = 0; i < 12; i++) {
    const q = (i - 5.5) / 5.5,
      [x, z] = arco(q),
      col = i === 2 || i === 9 ? 0.088 : 0.044 + azar(i) * 0.024;
    if (i !== 6) P.diente(x, hy - 0.133, z, col, 0.0085 + azar(i * 5) * 0.004, false, i + 1);
  }
  for (let i = 0; i < 8; i++) {
    const [x, z] = arco((i - 3.5) / 4.2, 0.085, 0.17);
    P.palo(x, hy - 0.12, z, x, hy - 0.17, z, 0.007, T.metal, acero, { r2: 0.001, n: 5 });
  }
  // tornillos en las sienes; una oreja mordida y la otra reducida a su alambre
  for (const a of [-1, 1]) P.perno(hx + a * 0.19, hy - 0.1, hz + 0.06, 0.033);
  const oreja = (u, v) => {
    const f = (1 - u) * 2 * PI,
      m = 1 - 0.32 * exp(-(((f - 1.1) / 0.32) ** 2)), // el bocado
      r = 0.092 * sin(v * PI * 0.97) ** 0.7 * m;
    return [hx + 0.185 + sin(f) * r, hy + 0.215 + cos(f) * r * 1.12, hz - 0.03 + 0.032 * cos(v * PI) - 0.02 * exp(-((v / 0.32) ** 2))];
  };
  P.paño((u, v) => oreja(u, v), 26, 12, T.felpa, PIEL, { k: 0.9 }).pinta((x, y, z, i) => (i < 27 * 4 ? [0.4, 0.24, 0.2] : i < 27 * 5 ? 0.25 : 0.9)); // por dentro, raída y sucia
  P.pelo(oreja, 60, 12, 0.03, PIEL, (u, v) => v > 0.35 && v < 0.8);
  P.tubo([[hx - 0.12, hy + 0.15, hz], [hx - 0.23, hy + 0.22, hz - 0.02], [hx - 0.24, hy + 0.33, hz - 0.02], [hx - 0.15, hy + 0.34, hz - 0.01], [hx - 0.09, hy + 0.2, hz]], 0.0065, oxido, T.metal, 20, 6);
  P.hilos([[hx - 0.235, hy + 0.25, hz - 0.02], [hx - 0.22, hy + 0.335, hz - 0.02], [hx - 0.17, hy + 0.345, hz - 0.01]], 3, 0.1, PIEL);
  P.cable('#5a1008', 0.006, [hx - 0.14, hy + 0.15, hz + 0.03], [hx - 0.27, hy + 0.1, hz + 0.06], [hx - 0.26, hy - 0.08, hz + 0.02], [hx - 0.18, hy - 0.13, hz + 0.05]);
  P.cable('#0a0a0c', 0.008, [hx - 0.16, hy + 0.11, hz - 0.02], [hx - 0.3, hy + 0.02, hz + 0.0], [hx - 0.22, hy - 0.2, hz]);
  P.cable('#28343a', 0.005, [hx - 0.15, hy + 0.13, hz], [hx - 0.25, hy + 0.04, hz + 0.07], [hx - 0.2, hy - 0.06, hz + 0.08]);
  // un mechón de pelo de persona, cosido en la coronilla y caído sobre la cara de acero
  for (let i = 0; i < 16; i++) {
    const f = -0.95 + i * 0.075,
      l = 0.75 + azar(i * 3 + 1) * 0.75;
    P.tubo([0.1, 0.35, 0.6, 0.85, 1].map((k) => craneo(f * (0.6 + k * 0.5) - 0.08 * sin(k * 5 + i), 0.08 + l * k, 0.018 + 0.02 * sin(k * 3))), 0.0026, i % 4 ? '#0d0908' : '#2a1a12', T.liso, 7, 3);
  }
  // ---------- mandíbula aparte: se abre ----------
  P = Q.mandibula = new Taller();
  const M = (dy, dz) => Array.from({ length: 9 }, (_, i) => {
    const q = i / 4 - 1,
      [x, z] = arco(q, 0.112, 0.2);
    return [x, hy - 0.255 + dy + 0.1 * abs(q) ** 5, z + dz - 0.03 * abs(q) ** 5];
  });
  P.tubo(M(0, 0), 0.021, hierro, T.metal, 34, 8);
  P.tubo(M(-0.028, -0.012), 0.012, acero, T.metal, 28, 6);
  encia(P, hy - 0.236, 0.016, '#47201a', 0.2);
  P.esf(hx, hy - 0.245, hz + 0.1, 0.085, T.pintura, '#3a0d0c', { s: [1, 0.22, 1.05], n: 14, n2: 8 }); // lengua seca
  for (const a of [-1, 1]) {
    P.palo(hx + a * 0.15, hy - 0.09, hz + 0.05, hx + a * 0.112, hy - 0.235, hz + 0.13, 0.013, T.metal, acero);
    P.palo(hx + a * 0.165, hy - 0.09, hz + 0.02, hx + a * 0.12, hy - 0.25, hz + 0.08, 0.008, T.metal, oxido, { n: 7 });
    P.perno(hx + a * 0.155, hy - 0.09, hz + 0.06, 0.026);
  }
  // media barbilla conserva la piel
  const barba = (u, v) => {
    const q = -0.12 + u * 1.05 + 0.05 * jiron(v * 2, 0.4) * (1 - u),
      [x, z] = arco(q, 0.12, 0.215),
      f = v * PI * 0.95;
    return [x + sin(q * 1.35) * 0.02 * sin(f), hy - 0.24 - 0.055 * v - 0.012 * jiron(u * 3, 0.1) * v + 0.085 * max(0, q) ** 4, z + 0.028 * sin(f) - 0.05 * v * v];
  };
  P.paño(barba, 20, 7, T.felpa, PIEL, { k: 0.6 }).pinta((x, y) => {
    const b = liso(hy - 0.29, hy - 0.24, y);
    return [0.8 - b * 0.35, 0.8 - b * 0.62, 0.8 - b * 0.65];
  });
  P.pelo(barba, 40, 3, 0.035, PIEL, (u, v) => v > 0.45);
  for (let i = 0; i < 11; i++) {
    const [x, z] = arco((i - 5) / 5.4, 0.106, 0.21);
    if (i !== 3) P.diente(x, hy - 0.236, z, i === 1 || i === 9 ? 0.07 : 0.036 + azar(i + 40) * 0.022, 0.008 + azar(i * 3) * 0.004, true, i + 30);
  }
  // ---------- brazos de pistones y garras ----------
  const garra = (x, y, z, a) => {
    P.caja(x, y - 0.03, z, 0.105, 0.09, 0.05, T.metal, hierro, { r: 0.02 });
    P.perno(x, y + 0.015, z + 0.028, 0.02);
    for (let i = 0; i < 5; i++) {
      const u = (i - 1.6) * 0.032,
        pu = i === 4, // el pulgar sale de lado
        p = pu
          ? [[x - a * 0.05, y, z + 0.02], [x - a * 0.105, y - 0.06, z + 0.05], [x - a * 0.12, y - 0.13, z + 0.075], [x - a * 0.095, y - 0.23, z + 0.07]]
          : [[x + u, y - 0.03, z + 0.01], [x + u * 1.7, y - 0.12, z + 0.055], [x + u * 2.1, y - 0.21, z + 0.075], [x + u * 1.9, y - 0.39 + abs(i - 1.5) * 0.02, z + 0.03]];
      for (let j = 0; j < 2; j++) {
        P.palo(...p[j], ...p[j + 1], 0.0125 - j * 0.002, T.metal, j ? acero : hierro, { n: 6, r2: 0.01 - j * 0.002 });
        P.esf(...p[j + 1], 0.0165 - j * 0.002, T.metal, oxido, { n: 7, n2: 5 });
      }
      // uña curva, larga y sucia
      const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(p[2]), V(p[2]).lerp(V(p[3]), 0.5).add(new THREE.Vector3(0, 0, 0.022)), V(p[3])]), 7, 0.013, 6),
        q = g.attributes.position;
      const A = V(p[2]),
        L = V(p[3]).sub(A),
        c = new THREE.CatmullRomCurve3([V(p[2]), V(p[2]).lerp(V(p[3]), 0.5).add(new THREE.Vector3(0, 0, 0.022)), V(p[3])]);
      for (let k = 0; k < q.count; k++) {
        const t = Math.floor(k / 7) / 7,
          m = c.getPointAt(t),
          w = 1 - 0.94 * t ** 1.4;
        q.setXYZ(k, m.x + (q.getX(k) - m.x) * w, m.y + (q.getY(k) - m.y) * w, m.z + (q.getZ(k) - m.z) * w);
      }
      P.mete(g, 0, 0, 0, T.liso, hueso, { k: i }).pinta((X, Y, Z) => {
        const t = new THREE.Vector3(X, Y, Z).sub(A).dot(L) / L.lengthSq();
        return [0.25 + 0.6 * t, 0.16 + 0.62 * t, 0.12 + 0.6 * t];
      });
    }
    // los tendones: cables finos de la muñeca a los nudillos
    for (const u of [-0.03, 0, 0.03]) P.tubo([[x + u * 0.6, y + 0.1, z + 0.01], [x + u, y + 0.02, z + 0.045], [x + u * 1.6, y - 0.1, z + 0.066]], 0.0035, '#1b1010', T.liso, 7, 4);
  };
  for (const a of [-1, 1]) {
    P = a < 0 ? (Q.brazoI = new Taller()) : (Q.brazoD = new Taller());
    const x0 = a < 0 ? -0.3 : 0.32,
      x1 = a * 0.43;
    P.perno(x0, 1.47, 0.02, 0.07);
    for (const d of [-0.028, 0.028]) P.palo(x0 + d, 1.45, 0.02, x1 + d, 1.07, 0.03, 0.015, T.metal, hierro);
    P.palo(x0, 1.36, 0.02, x1, 1.14, 0.03, 0.03, T.metal, oxido);
    P.palo(x0, 1.42, 0.02, x1, 1.09, 0.03, 0.014, T.metal, acero);
    P.perno(x1, 1.07, 0.03, 0.05);
    for (const d of [-0.025, 0.025]) P.palo(x1 + d, 1.07, 0.03, a * 0.41 + d, 0.68, 0.2, 0.014, T.metal, acero);
    P.palo(x1, 1.0, 0.055, a * 0.415, 0.82, 0.135, 0.024, T.metal, hierro);
    P.cable('#0a0a0c', 0.008, [x0, 1.45, 0.07], [x1 + a * 0.07, 1.12, 0.1], [a * 0.38, 0.95, 0.12], [a * 0.41, 0.72, 0.19]);
    P.cable('#5a1008', 0.006, [x0 + a * 0.04, 1.42, 0.05], [x1 + a * 0.02, 1.2, 0.1], [a * 0.47, 0.98, 0.1], [a * 0.43, 0.74, 0.2]);
    // en el izquierdo aún queda casi toda la manga; en el otro, el hombro
    const C = [
        [0, x0 - a * 0.03, 1.59, 0.015, 0.03],
        [0.07, x0, 1.57, 0.015, 0.085],
        [0.18, x0 + a * 0.012, 1.5, 0.018, 0.118],
        [0.45, a * 0.375, 1.3, 0.025, 0.1],
        [0.68, a * 0.425, 1.09, 0.035, 0.088],
        [0.86, a * 0.422, 0.92, 0.1, 0.082],
        [1, a * 0.416, 0.78, 0.155, 0.098],
      ],
      S0 = manga(C, a < 0 ? 0.13 : 0.35, a < 0 ? 1.3 : 0.5),
      S = a < 0 ? S0 : (u, v) => S0(u, v * 0.62),
      col = a < 0 ? PIEL : PARDO;
    P.paño(S, 24, a < 0 ? 26 : 15, T.felpa, col, { k: 0.3 + a }).pinta((x, y) => (a < 0 ? 0.55 + 0.5 * liso(0.75, 1.3, y) : 0.7 + 0.4 * liso(1.2, 1.5, y)));
    P.paño((u, v) => {
      const q = V(S(u, 0.55 + v * 0.45)),
        c = tabla(C, (0.55 + v * 0.45) * (a < 0 ? 1 : 0.62));
      return [c[0] + (q.x - c[0]) * 0.93, q.y, c[2] + (q.z - c[2]) * 0.93];
    }, 14, 4, T.tela, FORRO, { dentro: true });
    P.pelo(S, a < 0 ? 110 : 70, 4 + a, 0.034, col, (u, v) => v > 0.05);
    P.hilos(Array.from({ length: 6 }, (_, i) => S(i / 6, 1)), 6 + a, 0.09);
    if (a < 0) {
      P.parche(S, 0.98, 0.36, 0.14, 0.085, 0.15, VERDE, T.felpa, 8);
      P.parche(S, 0.1, 0.68, 0.15, 0.075, -0.2, GRANA, T.felpa, 9);
      P.cose(S, [[0.8, 0.12], [0.76, 0.4], [0.8, 0.62], [0.74, 0.88]], 15);
    } else {
      P.parche(S, 0.03, 0.46, 0.11, 0.1, 0.2, '#8a7650', T.carton, 10);
      P.cose(S, [[0.22, 0.14], [0.26, 0.5], [0.24, 0.8]], 8);
    }
    garra(a * 0.41, 0.66, 0.2, a);
  }
  // ---------- piernas ----------
  for (const a of [-1, 1]) {
    P = a < 0 ? (Q.musloI = new Taller()) : (Q.musloD = new Taller());
    P.perno(a * 0.13, 0.9, 0, 0.06);
    for (const d of [-0.035, 0.035]) P.palo(a * 0.13 + d, 0.9, 0, a * 0.17 + d, 0.49, 0.04, 0.019, T.metal, hierro);
    P.palo(a * 0.135, 0.82, 0.01, a * 0.165, 0.58, 0.035, 0.036, T.metal, oxido);
    P.palo(a * 0.133, 0.86, 0.01, a * 0.168, 0.51, 0.038, 0.016, T.metal, acero);
    const m = (y) => [a * (0.13 + (0.9 - y) * 0.095), y, (0.9 - y) * 0.095],
      S = manga(a > 0 ? [[0, ...m(0.95), 0.07], [0.15, ...m(0.89), 0.115], [0.6, ...m(0.7), 0.105], [1, ...m(0.5), 0.082]] : [[0, ...m(0.95), 0.07], [0.3, ...m(0.88), 0.112], [1, ...m(0.62), 0.105]], a > 0 ? 0.1 : 0.42, a),
      col = a > 0 ? PIEL : GRANA;
    P.paño(S, 22, 14, T.felpa, col, { k: 0.5 + a }).pinta((x, y) => 0.45 + 0.5 * liso(0.5, 0.9, y));
    P.pelo(S, 60, 7 + a, 0.032, col);
    P.hilos(Array.from({ length: 5 }, (_, i) => S(i / 5, 1)), 8 + a, 0.08);
    if (a > 0) P.parche(S, 0.04, 0.55, 0.15, 0.2, 0.15, PARDO, T.felpa, 11);
    else P.cose(S, [[0.02, 0.1], [0.05, 0.4], [0.0, 0.65]], 6);
    P = a < 0 ? (Q.piernaI = new Taller()) : (Q.piernaD = new Taller());
    P.perno(a * 0.17, 0.49, 0.05, 0.056);
    for (const d of [-0.028, 0.028]) P.palo(a * 0.17 + d, 0.49, 0.04, a * 0.19 + d, 0.09, 0.0, 0.017, T.metal, acero);
    P.palo(a * 0.172, 0.42, 0.03, a * 0.186, 0.2, 0.01, 0.026, T.metal, oxido);
    P.cable('#160404', 0.008, [a * 0.14, 0.52, 0.09], [a * 0.24, 0.33, 0.1], [a * 0.19, 0.1, 0.07]);
    P.cable('#0a0a0c', 0.006, [a * 0.19, 0.5, 0.0], [a * 0.12, 0.3, 0.06], [a * 0.17, 0.1, 0.05]);
    if (a > 0) {
      const R = manga([[0, 0.17, 0.45, 0.035, 0.08], [0.5, 0.18, 0.3, 0.02, 0.09], [1, 0.19, 0.13, 0.01, 0.1]], 0.3, 2);
      P.paño(R, 20, 10, T.felpa, VERDE, { k: 1.5 }).pinta((x, y) => 0.4 + 0.5 * liso(0.1, 0.45, y));
      P.parche(R, 0.03, 0.4, 0.16, 0.24, -0.15, PIEL, T.felpa, 12);
      P.hilos(Array.from({ length: 5 }, (_, i) => R(i / 5, 1)), 11, 0.06);
    }
    P.caja(a * 0.19, 0.03, 0.05, 0.12, 0.06, 0.2, T.metal, hierro, { r: 0.02 });
    P.perno(a * 0.19, 0.095, 0.02, 0.036);
    for (const i of [-1, 0, 1]) {
      P.palo(a * 0.19 + i * 0.042, 0.055, 0.12, a * 0.19 + i * 0.056, 0.045, 0.2, 0.02, T.metal, acero, { n: 7, r2: 0.016 });
      P.palo(a * 0.19 + i * 0.056, 0.045, 0.2, a * 0.19 + i * 0.064, 0.008, 0.3, 0.015, T.liso, hueso, { r2: 0.001, n: 6 }).pinta((x, y, z) => 0.3 + 0.6 * liso(0.2, 0.3, z));
    }
  }
  // faldón: el bajo del traje, hecho tiras
  P = Q.faldon = new Taller();
  const F = (o) => (u, v) => {
    const f = u * 2 * PI,
      l = 0.12 + 0.13 * (0.5 + 0.5 * jiron(u * 6.1, 0.3)),
      r = 1 + v * 0.16 + 0.05 * sin(f * 9) * v;
    return [sin(f) * (0.196 * r + o), 0.9 - v * l, cos(f) * (0.152 * r + o)];
  };
  P.paño(F(0), 56, 5, T.felpa, PIEL, { k: 0.2 }).pinta((x, y) => 0.3 + 0.35 * liso(0.68, 0.9, y));
  P.paño(F(-0.004), 56, 2, T.tela, FORRO, { dentro: true });
  P.hilos(Array.from({ length: 10 }, (_, i) => F(0)(i / 10 + 0.03, 1)), 15, 0.09);
  return Object.fromEntries(Object.entries(Q).map(([k, p]) => [k, p.malla(null).geometry]));
}
export function quinto(mat) {
  GEO ||= patron();
  const g = new THREE.Group(),
    H = {};
  for (const k in EJE) {
    const h = (H[k] = new THREE.Group()),
      m = new THREE.Mesh(GEO[k], mat),
      p = PADRE[k];
    m.castShadow = m.receiveShadow = true;
    m.position.set(...EJE[k].map((v) => -v));
    h.add(m);
    h.position.set(...EJE[k].map((v, i) => v - (p ? EJE[p][i] : 0)));
    (p ? H[p] : g).add(h);
  }
  // los ojos: dos brasas rojas hundidas en las cuencas; cada muñeco las enciende a su manera
  const ojos = new THREE.MeshBasicMaterial({ color: '#000' }),
    bola = new THREE.SphereGeometry(0.015, 12, 9);
  for (const a of [-1, 1]) {
    const o = new THREE.Mesh(bola, ojos);
    o.position.set(0.04 + a * 0.1, 0.34 - a * 0.025, 0.29);
    H.cabeza.add(o);
  }
  const brilla = (k) => ojos.color.setRGB(k, k * 0.035, k * 0.012);
  brilla(0.5);
  return { g, H, brilla };
}
const am = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt));
// Se maneja como los demás muñecos (mismos datos que Bicho.frame)
export class Quinto {
  constructor(mat, s) {
    const { g, H, brilla } = quinto(mat);
    this.H = H;
    this.brilla = brilla;
    this.k = 'quinto';
    s.add(g);
    this.c = { root: g, bones: { head: H.cabeza } };
    this.f = this.v = this.e = this.et = 0;
    this.nuevo = true;
  }
  // el mismo gesto con el que está sentado en el taller, mezclado con el de pie (k: 0 sentado, 1 de pie)
  levanta(k) {
    const H = this.H,
      u = 1 - k,
      s = k * k * (3 - 2 * k),
      mez = (o, eje, v) => (o.rotation[eje] = v + (o.rotation[eje] - v) * s),
      g = this.c.root;
    g.position.set(11.1 + (g.position.x - 11.1) * s, -0.51 * (1 - s), -15.1 + (g.position.z + 15.1) * s);
    g.rotation.y *= s;
    mez(H.tronco, 'x', 0.12);
    for (const a of ['I', 'D']) {
      mez(H['muslo' + a], 'x', -1.42);
      mez(H['pierna' + a], 'x', 1.36);
      mez(H['brazo' + a], 'x', -0.42);
    }
    mez(H.faldon, 'x', -0.5);
    // primero levanta la cabeza y clava los ojos; el cuerpo va detrás
    H.cabeza.rotation.x += (0.42 - H.cabeza.rotation.x) * max(0, u * 2 - 1);
    this.brilla(k < 0.2 ? 0 : k < 0.45 && sin(k * 90) > 0 ? 0 : 5);
  }
  frame(dt, d, T) {
    if (this.nuevo) {
      [this.x, this.z, this.r] = [d[1], d[2], d[3]];
      this.nuevo = false;
    }
    const H = this.H,
      x = this.x,
      z = this.z,
      e = d[4],
      caza = e === 1,
      ata = e === 3;
    this.x = am(x, d[1], 14, dt);
    this.z = am(z, d[2], 14, dt);
    this.r += Math.atan2(sin(d[3] - this.r), cos(d[3] - this.r)) * (1 - exp(-9 * dt));
    if (dt) this.v = am(this.v, min(6, Math.hypot(this.x - x, this.z - z) / dt), 8, dt);
    this.f += this.v * dt * 2.15;
    // no anda como un animal: avanza a golpes de motor, de postura en postura
    const paq = PI / (caza ? 6 : 4),
      meta = Math.floor(this.f / paq) * paq;
    this.fm = am(this.fm ?? meta, meta, 28, dt);
    const f = this.fm,
      a = min(1, this.v / 1.3),
      co = (this.co = am(this.co || 0, caza ? 1 : 0, 5, dt)),
      at = (this.at = am(this.at || 0, ata ? 1 : 0, 9, dt)),
      paso = sin(f),
      tiembla = sin(T * 47) * sin(T * 31);
    // arrastra una pierna: paso corto y un golpe seco a un lado
    this.c.root.position.set(this.x, -abs(cos(f)) * 0.04 * a, this.z);
    this.c.root.rotation.set(0, this.r, 0);
    H.musloI.rotation.set(-paso * (0.42 + co * 0.3) * a, 0, 0);
    H.piernaI.rotation.x = max(0, cos(f)) * (0.55 + co * 0.5) * a;
    H.musloD.rotation.set(paso * (0.26 + co * 0.3) * a + 0.05, 0, 0.1 * a);
    H.piernaD.rotation.x = 0.06 + max(0, -cos(f)) * 0.2 * a;
    H.tronco.rotation.set(0.18 + co * 0.26 + at * 0.1, sin(f) * 0.12 * a, paso * 0.1 * a + sin(T * 0.7) * 0.015 + tiembla * 0.012 * co);
    // los brazos cuelgan; al correr van por delante con las garras abiertas, y al cogerte se cierran
    const col = sin(f + 0.6) * 0.24 * a;
    H.brazoI.rotation.set(col - co * 1.3 - at * 1.35, 0, -0.04 - co * 0.3 + at * 0.35);
    H.brazoD.rotation.set(-col * 0.3 + 0.12 * a - co * 1.05 - at * 1.45, 0, 0.04 + co * 0.3 - at * 0.35);
    // la cabeza se mueve a tirones de servo: se queda quieta y de golpe está en otro sitio
    if (!(this.hasta > T)) {
      this.hasta = T + 0.7 + Math.random() * 1.9;
      this.giro = (Math.random() - 0.5) * 1.7;
      this.ladeo = Math.random() < 0.3 ? (Math.random() < 0.5 ? -1 : 1) * (0.7 + Math.random() * 0.5) : (Math.random() - 0.5) * 0.4;
      this.apaga = Math.random() < 0.25 ? T + 0.12 + Math.random() * 0.2 : 0;
    }
    const fijo = max(co, at),
      // al cogerte, la cabeza se ladea a golpes, cada vez más
      m = this.morder ? this.morder.t - this.morder.pre - 0.85 : -9,
      golpe = m > 1.35 ? 0.95 : m > 0.85 ? -0.55 : m > 0.25 ? 0.5 : 0;
    this.gy = am(this.gy || 0, this.giro * (1 - fijo), 22, dt);
    this.lz = am(this.lz || 0, this.ladeo * (1 - fijo) + (golpe || 0.2 * at), 30, dt);
    H.cabeza.rotation.set((this.morder ? -0.34 : -0.12) - co * 0.24 + tiembla * 0.05 * fijo, this.gy + tiembla * 0.09 * co, this.lz + paso * 0.05 * a);
    // la mandíbula chasca sola; si te persigue se descuelga, y al cogerte se abre entera
    const boca = this.morder ? (m > 1.35 ? 1.15 : m > 0.85 ? 0.75 : m > 0.25 ? 0.45 : 0.12) : caza ? 0.55 + tiembla * 0.12 : sin(T * 13) > 0.6 && sin(T * 0.8) > 0.7 ? 0.22 : 0.06;
    H.mandibula.rotation.x = am(H.mandibula.rotation.x, boca, 18, dt);
    this.brilla(this.morder || ata ? 3.5 : caza ? 6.5 : this.apaga > T ? 0 : 2.2);
    H.faldon.rotation.x = 0.05 * a + co * 0.1;
    if (this.alza < 1) this.levanta((this.alza = min(1, this.alza + dt / 2.8)));
  }
  suelta() {
    this.c.root.removeFromParent();
  }
}
