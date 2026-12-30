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
};
const PADRE = { cabeza: 'tronco', brazoI: 'tronco', brazoD: 'tronco', piernaI: 'musloI', piernaD: 'musloD' };
export function quinto(mat) {
  const Q = {};
  // el quinto traje, de pie: una piel vacía a medio coser sobre un armazón, con la mandíbula descolgada
  let P = (Q.tronco = new Piezas());
  const c = '#2f2718',
    osc = '#0f0b08',
    hueso = '#6a5c3e',
    hierro = '#33302e',
    palo = (x1, y1, z1, x2, y2, z2, r, t, col, o = {}) => {
      const v = new THREE.Vector3(x2 - x1, y2 - y1, z2 - z1),
        g = new THREE.CylinderGeometry(o.r2 ?? r, r, v.length(), o.n || 10);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()));
      P.mete(g, (x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2, t, col, { k: o.k || 0 });
    };
  // tronco caído hacia delante, abierto por el pecho: dentro, costillas y nada más
  P.esf(0, 1.38, 0.0, 0.3, T.felpa, c, { s: [1.12, 0.85, 0.72], k: 0.2 });
  P.esf(0, 1.02, -0.02, 0.27, T.felpa, c, { s: [1, 1.15, 0.72], k: 0.6 });
  P.esf(0, 1.2, 0.13, 0.17, T.vacio, '#000', { s: [0.75, 1.5, 0.6] });
  for (let i = 0; i < 6; i++)
    P.toro(0, 1.03 + i * 0.07, 0.12, 0.115 - abs(i - 3) * 0.008, 0.011, T.metal, i % 3 ? hierro : '#6a2418', { rx: PI / 2 + 0.2, n: 16 });
  palo(0, 0.9, 0.08, 0, 1.55, 0.06, 0.022, T.metal, hierro);
  for (const a of [-1, 1])
    for (let i = 0; i < 6; i++)
      // puntadas arrancadas a los dos lados del corte
      palo(a * 0.12, 1.0 + i * 0.08, 0.205, a * (0.17 + (i % 2) * 0.03), 1.03 + i * 0.08, 0.195, 0.006, T.liso, '#1a0a08', { n: 5 });
  P = Q.cabeza = new Piezas();
  // cabeza ladeada y grande, con cuencas vacías y un solo ojo encendido al fondo
  const hx = 0.07,
    hy = 1.84,
    hz = 0.13;
  palo(0, 1.52, 0.03, hx, 1.74, 0.09, 0.05, T.metal, hierro);
  P.esf(hx, hy, hz, 0.25, T.felpa, c, { s: [0.98, 0.95, 0.95], k: 0.4, rz: -0.25 });
  P.esf(hx + 0.01, hy - 0.05, hz + 0.18, 0.13, T.felpa, '#392f1f', { s: [1.15, 0.7, 0.8], k: 0.1 });
  P.esf(hx + 0.01, hy + 0.0, hz + 0.29, 0.032, T.liso, '#0c0606', { s: [1.4, 0.9, 0.8] });
  for (const a of [-1, 1]) {
    P.esf(hx + a * 0.1, hy + 0.06 - a * 0.025, hz + 0.18, 0.066, T.vacio, '#000', { s: [1, 1.15, 0.7], n: 14, n2: 10 });
    P.toro(hx + a * 0.1, hy + 0.06 - a * 0.025, hz + 0.212, 0.058, 0.011, T.felpa, osc, { n: 16 });
    // lágrimas secas
    P.caja(hx + a * 0.1, hy - 0.13 - a * 0.025, hz + 0.232, 0.02, 0.13, 0.012, T.felpa, '#2a0403', { r: 0 });
  }
  P.esf(hx + 0.1, hy + 0.035, hz + 0.215, 0.014, T.luz, '#fff2d0', { ex: 3, n: 8, n2: 6 });
  // mandíbula colgando de un tornillo, con dientes de persona
  P.esf(hx, hy - 0.17, hz + 0.13, 0.11, T.vacio, '#000', { s: [1.1, 0.75, 0.9] });
  P.esf(hx + 0.02, hy - 0.27, hz + 0.12, 0.12, T.felpa, c, { s: [1.15, 0.42, 1], rz: -0.28 });
  for (let i = 0; i < 9; i++) {
    const q = (i - 4) / 4,
      z = hz + 0.235 - q * q * 0.06;
    P.caja(hx + q * 0.105, hy - 0.15 - q * 0.02, z, 0.021, 0.04 + (i % 3) * 0.008, 0.018, T.liso, hueso, { r: 0 });
    if (i !== 2 && i !== 6) P.caja(hx + 0.02 + q * 0.1, hy - 0.25 - q * 0.03, z - 0.01, 0.02, 0.045, 0.018, T.liso, '#54482e', { r: 0 });
  }
  // una oreja entera y la otra arrancada
  P.esf(hx - 0.21, hy + 0.2, hz - 0.02, 0.085, T.felpa, c, { s: [1, 1.1, 0.45] });
  P.esf(hx - 0.21, hy + 0.2, hz + 0.02, 0.05, T.felpa, osc, { s: [1, 1.1, 0.4] });
  for (let i = 0; i < 4; i++)
    palo(
      hx + 0.17 + i * 0.015,
      hy + 0.17,
      hz - 0.02,
      hx + 0.2 + i * 0.03,
      hy + 0.27 - i * 0.02,
      hz + i * 0.015 - 0.03,
      0.006,
      T.paja,
      '#a08a50',
      { n: 5 },
    );
  // brazo forrado que casi toca el suelo y brazo en el hierro, los dos con garras
  const mano = (x, y, z, a) => {
    P.esf(x, y, z, 0.065, T.felpa, '#4a1812', { s: [0.8, 1.1, 0.6] });
    for (let i = 0; i < 4; i++) {
      const u = (i - 1.5) * 0.034;
      palo(x + u, y - 0.04, z + 0.01, x + u * 1.5, y - 0.15, z + 0.045, 0.013, T.metal, hierro, { n: 6 });
      palo(x + u * 1.5, y - 0.15, z + 0.045, x + u * 1.4, y - 0.25, z + 0.02, 0.011, T.liso, hueso, { r2: 0.002, n: 6 });
    }
    void a;
  };
  P = Q.brazoI = new Piezas();
  palo(-0.3, 1.48, 0.02, -0.41, 1.06, 0.06, 0.075, T.felpa, c, { r2: 0.095, n: 14, k: 0.3 });
  palo(-0.41, 1.08, 0.06, -0.39, 0.66, 0.17, 0.062, T.felpa, c, { r2: 0.075, n: 14, k: 0.7 });
  P.esf(-0.41, 1.07, 0.06, 0.085, T.felpa, osc);
  mano(-0.385, 0.6, 0.18, -1);
  P = Q.brazoD = new Piezas();
  P.esf(0.31, 1.47, 0.02, 0.1, T.felpa, c, { s: [1, 0.9, 0.9] });
  for (const d of [-0.022, 0.022]) {
    palo(0.33 + d, 1.45, 0.02, 0.43 + d, 1.07, 0.03, 0.013, T.metal, hierro);
    palo(0.43 + d, 1.07, 0.03, 0.41 + d, 0.7, 0.2, 0.012, T.metal, hierro);
  }
  P.esf(0.43, 1.07, 0.03, 0.045, T.metal, '#6a2418');
  mano(0.41, 0.64, 0.21, 1);
  // piernas: una entera, otra rota por la rodilla
  for (const a of [-1, 1]) {
    P = a < 0 ? (Q.musloI = new Piezas()) : (Q.musloD = new Piezas());
    palo(a * 0.13, 0.9, 0, a * 0.17, 0.48, 0.04, 0.1, T.felpa, c, { r2: 0.115, n: 14, k: a });
    P = a < 0 ? (Q.piernaI = new Piezas()) : (Q.piernaD = new Piezas());
    if (a < 0) palo(a * 0.17, 0.5, 0.04, a * 0.18, 0.08, -0.02, 0.085, T.felpa, c, { r2: 0.095, n: 14 });
    else for (const d of [-0.025, 0.025]) palo(0.17 + d, 0.5, 0.04, 0.2 + d, 0.08, 0.0, 0.015, T.metal, hierro);
    P.esf(a * 0.17, 0.49, 0.05, 0.09, T.felpa, osc);
    P.esf(a * 0.19, 0.07, 0.07, 0.12, T.felpa, osc, { s: [0.85, 0.6, 1.4] });
  }
  P = Q.faldon = new Piezas();
  // jirones
  for (let i = 0; i < 9; i++) {
    const a = i * 0.7 + 0.2;
    P.caja(sin(a) * 0.24, 0.62 + (i % 3) * 0.05, cos(a) * 0.16, 0.07, 0.26, 0.012, T.felpa, i % 2 ? osc : c, {
      ry: a,
      rz: (i % 3) * 0.1 - 0.1,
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
  return { g, H };
}
const am = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt));
// Se maneja como los demás muñecos (mismos datos que Bicho.frame)
export class Quinto {
  constructor(mat, s) {
    const { g, H } = quinto(mat);
    this.H = H;
    this.k = 'quinto';
    s.add(g);
    this.c = { root: g, bones: { head: H.cabeza } };
    this.f = this.v = this.e = this.et = 0;
    this.nuevo = true;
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
    const f = this.f,
      a = min(1, this.v / 1.3),
      co = (this.co = am(this.co || 0, caza ? 1 : 0, 5, dt)),
      at = (this.at = am(this.at || 0, ata ? 1 : 0, 9, dt)),
      paso = sin(f);
    // arrastra la pierna rota: el paso es corto y con un golpe seco a un lado
    this.c.root.position.set(this.x, -abs(cos(f)) * 0.03 * a, this.z);
    this.c.root.rotation.set(0, this.r, 0);
    H.musloI.rotation.set(-paso * (0.42 + co * 0.3) * a, 0, 0);
    H.piernaI.rotation.x = max(0, cos(f)) * (0.55 + co * 0.5) * a;
    H.musloD.rotation.set(paso * (0.26 + co * 0.3) * a + 0.05, 0, 0.1 * a);
    H.piernaD.rotation.x = 0.06 + max(0, -cos(f)) * 0.2 * a;
    H.tronco.rotation.set(0.1 + co * 0.24 + at * 0.1, sin(f) * 0.1 * a, paso * 0.09 * a + sin(T * 0.7) * 0.015);
    // los brazos cuelgan; al correr van por delante, y al cogerte se cierran
    const col = sin(f + 0.6) * 0.24 * a;
    H.brazoI.rotation.set(col - co * 1.05 - at * 1.35, 0, -0.04 + at * 0.35);
    H.brazoD.rotation.set(-col - co * 0.8 - at * 1.45, 0, 0.04 - at * 0.35);
    // la cabeza va suelta y cada tanto se endereza de golpe
    const tic = sin(T * 0.9) * sin(T * 2.3) > 0.82 ? 1 : 0;
    this.tc = am(this.tc || 0, tic, 26, dt);
    H.cabeza.rotation.set(-0.08 - co * 0.2 + sin(T * 1.1) * 0.03, sin(T * 0.45) * 0.25 * (1 - co), -0.22 * (1 - this.tc) + paso * 0.07 * a);
    H.faldon.rotation.x = 0.05 * a + co * 0.1;
  }
  suelta() {
    this.c.root.removeFromParent();
  }
}
