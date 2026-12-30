// Nela, vista como la recuerda su padre: una niña de trapo y cera, sin más detalle que sus dibujos. Solo se ve; no estorba ni choca.
import * as THREE from 'three';
import { Piezas, T } from '../abierto/escena.js';
import { camino } from './plano.js';
const { sin, cos, hypot, atan2, exp, min } = Math;
const EJES = {
  cuerpo: [0, 0, 0],
  cabeza: [0, 0.93, 0],
  braI: [-0.15, 0.86, 0],
  braD: [0.15, 0.86, 0],
  pieI: [-0.065, 0.44, 0],
  pieD: [0.065, 0.44, 0],
};
function hace(mat) {
  const Q = Object.fromEntries(Object.keys(EJES).map((k) => [k, new Piezas()])),
    piel = '#e2b08c',
    pelo = '#2e1a10',
    rojo = '#b8261c',
    media = '#efe6d2';
  // vestido con vuelo, cuello blanco y un bolsillo con dos lápices
  let P = Q.cuerpo;
  P.cil(0, 0.38, 0, 0.215, 0.3, T.tela, rojo, { r2: 0.115, n: 22, s: [1, 1, 0.82] });
  P.cil(0, 0.375, 0, 0.222, 0.03, T.tela, media, { r2: 0.215, n: 22, s: [1, 1, 0.82] });
  P.cil(0, 0.66, 0, 0.118, 0.2, T.tela, rojo, { r2: 0.1, n: 18, s: [1, 1, 0.75] });
  P.esf(0, 0.855, 0, 0.115, T.tela, rojo, { s: [1.05, 0.42, 0.72] });
  P.cil(0, 0.865, 0, 0.088, 0.03, T.tela, media, { r2: 0.05, n: 18 });
  P.cil(0, 0.87, 0, 0.034, 0.08, T.liso, piel, { n: 12 });
  P.caja(0.07, 0.5, 0.142, 0.07, 0.07, 0.012, T.tela, '#8c1c14', { rx: -0.32, r: 0.004 });
  for (const a of [-1, 1])
    P.cil(0.07 + a * 0.014, 0.53, 0.146, 0.006, 0.085, T.liso, a > 0 ? '#2a78c8' : '#e8b820', { n: 6, rz: a * 0.12 });
  P = Q.cabeza;
  P.esf(0, 1.075, 0, 0.125, T.liso, piel, { s: [0.96, 1.06, 0.94], n: 28, n2: 20 });
  P.esf(0, 1.098, -0.02, 0.134, T.tela, pelo, { s: [1, 1.05, 0.98], n: 26, n2: 18 });
  // la cara asoma por delante del pelo; flequillo cortado en casa
  P.esf(0, 1.06, 0.026, 0.118, T.liso, piel, { s: [0.92, 0.96, 0.92], n: 28, n2: 20 });
  for (let i = 0; i < 7; i++) {
    const u = (i - 3) / 3;
    P.esf(u * 0.088, 1.135 - u * u * 0.012 - (i % 2) * 0.006, 0.108 - u * u * 0.044, 0.026, T.tela, pelo, { s: [0.95, 1.35, 0.55] });
  }
  for (const a of [-1, 1]) {
    // dos coletas con lazo rojo
    P.esf(a * 0.128, 1.13, -0.02, 0.036, T.tela, rojo);
    P.esf(a * 0.17, 1.095, -0.02, 0.046, T.tela, pelo, { s: [0.9, 1.3, 0.9] });
    P.esf(a * 0.185, 1.02, -0.015, 0.036, T.tela, pelo, { s: [0.8, 1.6, 0.8] });
    // ojos de botón, como los de sus muñecos, y colorete
    P.esf(a * 0.043, 1.07, 0.129, 0.0145, T.liso, '#140c08', { s: [1, 1.25, 0.6] });
    P.esf(a * 0.04, 1.076, 0.138, 0.0042, T.liso, '#ffffff');
    P.esf(a * 0.068, 1.032, 0.112, 0.018, T.liso, '#d98872', { s: [1, 0.7, 0.35] });
  }
  P.esf(0, 1.047, 0.137, 0.01, T.liso, '#d49a78');
  for (let i = 0; i < 7; i++) {
    const u = (i - 3) / 3;
    P.esf(u * 0.028, 1.012 + u * u * 0.012, 0.13 - u * u * 0.004, 0.0048, T.liso, '#7a2018');
  }
  for (const a of [-1, 1]) {
    P = a < 0 ? Q.braI : Q.braD;
    P.esf(a * 0.148, 0.845, 0, 0.05, T.tela, rojo, { s: [1, 1.1, 0.95] });
    P.cil(a * 0.165, 0.56, 0, 0.022, 0.27, T.liso, piel, { r2: 0.027, n: 12 });
    P.esf(a * 0.165, 0.545, 0.004, 0.03, T.liso, piel, { s: [0.75, 1.15, 0.9] });
    P = a < 0 ? Q.pieI : Q.pieD;
    P.cil(a * 0.065, 0.22, 0, 0.034, 0.24, T.liso, piel, { r2: 0.042, n: 12 });
    P.cil(a * 0.065, 0.05, 0, 0.032, 0.19, T.tela, media, { r2: 0.036, n: 12 });
    P.esf(a * 0.065, 0.036, 0.028, 0.045, T.liso, '#1c1210', { s: [0.85, 0.75, 1.5] });
  }
  const g = new THREE.Group(),
    H = {};
  for (const k in EJES) {
    const h = (H[k] = new THREE.Group()),
      m = Q[k].malla(mat);
    m.position.set(...EJES[k].map((v) => -v));
    m.castShadow = m.receiveShadow = true;
    h.add(m);
    h.position.set(...EJES[k]);
    g.add(h);
  }
  return { g, H };
}
const am = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt));
export class Nela {
  constructor(mat, escena) {
    Object.assign(this, hace(mat), { x: 0, z: 0, r: 0, f: 0, v: 0, ruta: null, sa: 0, t: 0 });
    this.g.visible = false;
    escena.add(this.g);
  }
  pon(x, z, r = this.r) {
    Object.assign(this, { x, z, r, ruta: null, v: 0 });
    this.g.visible = true;
  }
  quita() {
    this.g.visible = false;
    this.ruta = null;
  }
  // corre hasta un sitio y al llegar llama a fin
  corre(x, z, fin) {
    this.ruta = camino(this.x, this.z, x, z)?.slice() || [[x, z]];
    this.fin = fin;
  }
  frame(dt, px, pz) {
    if (!this.g.visible) return;
    this.t += dt;
    let v = 0,
      m = null;
    if (this.ruta) {
      let l = 3.7 * dt;
      while (l > 0 && this.ruta.length) {
        const [a, b] = this.ruta[0],
          d = hypot(a - this.x, b - this.z);
        m = atan2(a - this.x, b - this.z);
        if (d <= l) {
          [this.x, this.z] = this.ruta.shift();
          l -= d;
          continue;
        }
        this.x += ((a - this.x) / d) * l;
        this.z += ((b - this.z) / d) * l;
        l = 0;
      }
      v = 1;
      if (!this.ruta.length) {
        this.ruta = null;
        const f = this.fin;
        this.fin = null;
        f?.();
      }
    }
    const mira = atan2(px - this.x, pz - this.z);
    m ??= mira;
    this.r += atan2(sin(m - this.r), cos(m - this.r)) * (1 - exp(-7 * dt));
    this.v = am(this.v, v, 9, dt);
    this.f += dt * (2 + 11 * this.v);
    const H = this.H,
      a = this.v,
      s = sin(this.f),
      saluda = (this.sa = am(this.sa, this.hola ? 1 : 0, 6, dt)),
      q = sin(this.t * 1.7) * (1 - a);
    this.g.position.set(this.x, Math.abs(cos(this.f)) * 0.05 * a, this.z);
    this.g.rotation.set(0.14 * a, this.r, 0);
    // quieta se balancea sobre los talones, con las manos atrás; al correr, brazos al aire
    H.cuerpo.rotation.set(0, s * 0.12 * a + q * 0.12, q * 0.02);
    H.pieI.rotation.x = s * 0.95 * a;
    H.pieD.rotation.x = -s * 0.95 * a;
    H.braI.rotation.set(-s * 0.9 * a + 0.35 * (1 - a), 0, -0.16 - 0.5 * a);
    H.braD.rotation.set(
      (s * 0.9 * a + 0.35 * (1 - a)) * (1 - saluda),
      0,
      (0.16 + 0.5 * a) * (1 - saluda) + saluda * (2.55 + sin(this.t * 9) * 0.28),
    );
    H.cabeza.rotation.set(-0.12 * (1 - a), 0, min(0.2, q * 0.09 + s * 0.05 * a));
  }
}
