// El quinto traje: la piel vacía que Anselmo Quesada cosió a su medida. Por piezas, para que pueda andar.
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
export function quinto(mat) {
  const Q = {};
  // Un armazón de hierro oxidado que aún lleva puestos los restos del traje: media cara de felpa, la otra media de acero,
  // costillar al aire con un piloto rojo dentro, cables colgando y garras hasta las rodillas
  let P = (Q.tronco = new Piezas());
  const c = '#221b10',
    osc = '#0b0806',
    hueso = '#8b8270',
    hierro = '#3d3a37',
    acero = '#57534d',
    oxido = '#4e2012',
    palo = (x1, y1, z1, x2, y2, z2, r, t, col, o = {}) => {
      const v = new THREE.Vector3(x2 - x1, y2 - y1, z2 - z1),
        g = new THREE.CylinderGeometry(o.r2 ?? r, r, v.length(), o.n || 10);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()));
      P.mete(g, (x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2, t, col, { k: o.k || 0 });
    },
    cable = (col, r, ...pts) => {
      const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 18, r, 5);
      P.mete(g, 0, 0, 0, T.liso, col, {});
    },
    perno = (x, y, z, r) => {
      P.esf(x, y, z, r, T.metal, oxido, { n: 12, n2: 9 });
      P.esf(x, y, z + r * 0.85, r * 0.35, T.metal, acero, { n: 8, n2: 6 });
    };
  // columna de vértebras, cadera y barra de los hombros
  palo(0, 0.9, -0.02, 0, 1.55, 0.02, 0.035, T.metal, hierro);
  for (let i = 0; i < 9; i++) P.toro(0, 0.93 + i * 0.072, -0.01 + i * 0.004, 0.048, 0.017, T.metal, i % 3 ? acero : oxido, { rx: PI / 2, n: 12 });
  P.caja(0, 0.91, 0, 0.34, 0.11, 0.17, T.metal, hierro, { r: 0.03 });
  palo(-0.31, 1.49, 0.01, 0.31, 1.49, 0.01, 0.038, T.metal, acero);
  // costillas sueltas, abiertas por delante y torcidas
  for (let i = 0; i < 6; i++) {
    const r = 0.19 - abs(i - 2.5) * 0.017,
      y = 1.07 + i * 0.072;
    for (const a of [-1, 1])
      cable(i === 1 || i === 4 ? oxido : hierro, 0.014, [0, y, -0.05], [a * r, y + 0.01, 0.01], [a * r * 0.8, y - 0.02, 0.13], [a * (0.035 + (i % 2) * 0.03), y - 0.05 + a * 0.008, 0.17]);
  }
  // el piloto del corazón
  P.caja(0, 1.25, 0.02, 0.11, 0.17, 0.08, T.metal, osc, { r: 0.02 });
  P.esf(0, 1.27, 0.07, 0.028, T.luz, '#ff2a14', { ex: 2.4, n: 10, n2: 8 });
  // lo que queda del traje: la espalda y un hombro, con los bordes en jirones
  P.mete(new THREE.SphereGeometry(0.29, 20, 14, PI + 0.3, PI - 0.6), 0, 1.3, -0.01, T.felpa, c, {});
  P.esf(-0.26, 1.5, 0.0, 0.14, T.felpa, c, { s: [1.1, 0.8, 0.95], k: 0.4 });
  for (let i = 0; i < 7; i++)
    P.caja(-0.3 + i * 0.1, 1.06 + (i % 3) * 0.04, -0.2 + abs(i - 3) * 0.035, 0.05, 0.2, 0.01, T.felpa, i % 2 ? osc : c, { rz: (i % 3) * 0.14 - 0.14, r: 0 });
  // cables
  cable('#160404', 0.011, [0.1, 1.44, 0.04], [0.2, 1.2, 0.2], [0.08, 0.98, 0.16], [0.05, 0.9, 0.06]);
  cable('#0a0a0c', 0.009, [-0.08, 1.46, 0.05], [-0.16, 1.18, 0.21], [-0.21, 0.92, 0.1], [-0.19, 0.66, 0.08]);
  cable('#5a1008', 0.007, [-0.03, 1.2, 0.08], [0.02, 1.0, 0.2], [0.13, 0.82, 0.12], [0.11, 0.62, 0.1]);
  cable('#0a0a0c', 0.013, [0, 1.55, -0.02], [0.24, 1.66, -0.12], [0.38, 1.4, -0.08], [0.42, 1.1, 0.0]);
  // ---------- cabeza: calavera de acero con media careta ----------
  P = Q.cabeza = new Piezas();
  const hx = 0.07,
    hy = 1.84,
    hz = 0.13;
  palo(-0.03, 1.52, 0.03, hx - 0.02, 1.74, 0.09, 0.024, T.metal, acero);
  palo(0.05, 1.52, 0.01, hx + 0.04, 1.74, 0.08, 0.018, T.metal, hierro);
  for (let i = 0; i < 3; i++) P.toro(hx * (i / 3), 1.57 + i * 0.055, 0.04 + i * 0.015, 0.055, 0.012, T.metal, oxido, { rx: PI / 2, n: 12 });
  P.esf(hx, hy + 0.01, hz - 0.01, 0.2, T.metal, hierro, { s: [1, 0.95, 0.95], n: 22, n2: 16 });
  // la careta: cubre la nuca y el lado derecho; el izquierdo está pelado
  P.mete(new THREE.SphereGeometry(0.245, 24, 18, PI / 2 + 0.12, PI * 1.38), hx, hy + 0.01, hz - 0.01, T.tela, c, {});
  // cejas de chapa inclinadas, pómulos y nariz hundida
  for (const a of [-1, 1]) {
    const ex = hx + a * 0.1,
      ey = hy + 0.06 - a * 0.025;
    // el ceño: un arco de chapa soldado al cráneo, caído hacia la nariz
    cable(a < 0 ? acero : '#2a2116', 0.02, [ex - 0.085, ey + 0.05 - a * 0.035, hz + 0.155], [ex - 0.01, ey + 0.082, hz + 0.215], [ex + 0.085, ey + 0.05 + a * 0.035, hz + 0.155]);
    P.esf(ex, ey, hz + 0.165, 0.07, T.vacio, '#000', { s: [1, 0.95, 0.7], n: 14, n2: 10 });
    P.toro(ex, ey, hz + 0.2, 0.062, 0.006, T.metal, osc, { n: 16 });
    P.caja(ex, ey - 0.13, hz + 0.212, 0.016, 0.11, 0.012, T.liso, '#1c0202', { r: 0 });
  }
  P.caja(hx, hy - 0.035, hz + 0.21, 0.05, 0.06, 0.05, T.vacio, '#000', { r: 0.01 });
  for (const i of [-1, 0, 1]) P.caja(hx + i * 0.022, hy - 0.035, hz + 0.238, 0.008, 0.055, 0.008, T.metal, acero, { r: 0 });
  // encía de arriba, con colmillos de hierro
  P.caja(hx, hy - 0.115, hz + 0.18, 0.25, 0.045, 0.1, T.metal, hierro, { r: 0.015 });
  const diente = (x, y, z, l, abajo) => {
    // ninguno igual: torcidos, gruesos, partidos
    const n = abs(sin(x * 913)),
      g = new THREE.ConeGeometry(0.009 + n * 0.009, l * (0.65 + abs(sin(x * 377)) * 0.7), 5);
    if (!abajo) g.rotateX(PI);
    g.rotateZ((n - 0.5) * 0.45);
    P.mete(g, x, y, z, T.metal, hueso, {});
  };
  for (let i = 0; i < 11; i++) {
    const q = (i - 5) / 5;
    diente(hx + q * 0.115, hy - 0.16, hz + 0.232 - q * q * 0.05, i === 2 || i === 8 ? 0.085 : 0.045 + (i % 2) * 0.012);
  }
  // tornillos en las sienes, una oreja de felpa y la otra reducida a su varilla
  for (const a of [-1, 1]) perno(hx + a * 0.19, hy - 0.08, hz + 0.08, 0.035);
  P.esf(hx + 0.2, hy + 0.21, hz - 0.03, 0.085, T.felpa, c, { s: [1, 1.1, 0.45] });
  P.esf(hx + 0.2, hy + 0.21, hz + 0.01, 0.05, T.felpa, osc, { s: [1, 1.1, 0.4] });
  cable(hierro, 0.009, [hx - 0.12, hy + 0.14, hz], [hx - 0.21, hy + 0.3, hz - 0.02], [hx - 0.17, hy + 0.36, hz]);
  cable('#5a1008', 0.006, [hx - 0.1, hy + 0.15, hz + 0.05], [hx - 0.24, hy + 0.12, hz + 0.08], [hx - 0.25, hy - 0.08, hz + 0.02]);
  cable('#0a0a0c', 0.007, [hx - 0.14, hy + 0.11, hz - 0.02], [hx - 0.29, hy + 0.02, hz + 0.02], [hx - 0.2, hy - 0.2, hz]);
  // mandíbula aparte: se abre
  P = Q.mandibula = new Piezas();
  P.caja(hx, hy - 0.25, hz + 0.17, 0.23, 0.05, 0.12, T.metal, hierro, { r: 0.02 });
  for (const a of [-1, 1]) {
    palo(hx + a * 0.13, hy - 0.08, hz + 0.05, hx + a * 0.11, hy - 0.25, hz + 0.14, 0.018, T.metal, acero);
    perno(hx + a * 0.135, hy - 0.08, hz + 0.06, 0.03);
  }
  for (let i = 0; i < 10; i++) {
    const q = (i - 4.5) / 4.5;
    diente(hx + q * 0.105, hy - 0.205, hz + 0.222 - q * q * 0.045, i === 1 || i === 8 ? 0.075 : 0.04 + (i % 2) * 0.012, true);
  }
  // ---------- brazos de pistones y garras como cuchillas ----------
  const garra = (x, y, z) => {
    P.caja(x, y - 0.02, z, 0.11, 0.09, 0.06, T.metal, hierro, { r: 0.02 });
    for (let i = 0; i < 4; i++) {
      const u = (i - 1.5) * 0.035;
      perno(x + u, y - 0.07, z + 0.02, 0.016);
      palo(x + u, y - 0.07, z + 0.02, x + u * 1.9, y - 0.19, z + 0.075, 0.012, T.metal, acero, { n: 6 });
      palo(x + u * 1.9, y - 0.19, z + 0.075, x + u * 1.7, y - 0.36, z + 0.05, 0.013, T.metal, hueso, { r2: 0.001, n: 5 });
    }
  };
  for (const a of [-1, 1]) {
    P = a < 0 ? (Q.brazoI = new Piezas()) : (Q.brazoD = new Piezas());
    const x0 = a < 0 ? -0.3 : 0.32,
      x1 = a * 0.43;
    perno(x0, 1.47, 0.02, 0.075);
    for (const d of [-0.028, 0.028]) palo(x0 + d, 1.45, 0.02, x1 + d, 1.07, 0.03, 0.017, T.metal, hierro);
    palo(x0, 1.36, 0.02, x1, 1.14, 0.03, 0.034, T.metal, oxido);
    perno(x1, 1.07, 0.03, 0.055);
    for (const d of [-0.025, 0.025]) palo(x1 + d, 1.07, 0.03, a * 0.41 + d, 0.68, 0.2, 0.015, T.metal, acero);
    cable('#0a0a0c', 0.008, [x0, 1.45, 0.07], [x1 + a * 0.07, 1.12, 0.1], [a * 0.38, 0.95, 0.12], [a * 0.41, 0.72, 0.19]);
    // en el brazo izquierdo aún queda la manga
    if (a < 0) palo(x0, 1.46, 0.02, -0.4, 1.17, 0.04, 0.085, T.felpa, c, { r2: 0.07, n: 12, k: 0.3 });
    garra(a * 0.41, 0.66, 0.2);
  }
  // ---------- piernas ----------
  for (const a of [-1, 1]) {
    P = a < 0 ? (Q.musloI = new Piezas()) : (Q.musloD = new Piezas());
    perno(a * 0.13, 0.9, 0, 0.065);
    for (const d of [-0.035, 0.035]) palo(a * 0.13 + d, 0.9, 0, a * 0.17 + d, 0.49, 0.04, 0.021, T.metal, hierro);
    palo(a * 0.135, 0.82, 0.01, a * 0.165, 0.58, 0.035, 0.042, T.metal, oxido);
    if (a > 0) palo(0.135, 0.86, 0, 0.16, 0.62, 0.03, 0.1, T.felpa, c, { r2: 0.075, n: 12, k: 1 });
    P = a < 0 ? (Q.piernaI = new Piezas()) : (Q.piernaD = new Piezas());
    perno(a * 0.17, 0.49, 0.05, 0.06);
    for (const d of [-0.028, 0.028]) palo(a * 0.17 + d, 0.49, 0.04, a * 0.19 + d, 0.09, 0.0, 0.018, T.metal, acero);
    cable('#160404', 0.008, [a * 0.14, 0.52, 0.09], [a * 0.24, 0.33, 0.1], [a * 0.19, 0.1, 0.07]);
    P.caja(a * 0.19, 0.055, 0.05, 0.13, 0.07, 0.2, T.metal, hierro, { r: 0.02 });
    for (const i of [-1, 0, 1]) palo(a * 0.19 + i * 0.045, 0.05, 0.14, a * 0.19 + i * 0.065, 0.012, 0.27, 0.018, T.metal, hueso, { r2: 0.001, n: 5 });
  }
  P = Q.faldon = new Piezas();
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 + 0.2;
    P.caja(sin(a) * 0.2, 0.72 + (i % 3) * 0.05, cos(a) * 0.13, 0.05, 0.24, 0.01, T.felpa, i % 2 ? osc : c, {
      ry: a,
      rz: (i % 3) * 0.14 - 0.14,
      r: 0,
    });
  }
  const g = new THREE.Group(),
    H = {};
  for (const k in EJE) {
    const h = (H[k] = new THREE.Group()),
      m = Q[k].malla(mat),
      p = PADRE[k];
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
