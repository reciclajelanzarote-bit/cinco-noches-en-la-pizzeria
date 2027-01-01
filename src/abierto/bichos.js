// Los animatrónicos en el recinto: andan, corren con los brazos por delante, agarran, se tambalean y se desploman.
import { conAdornos } from '../navidad.js';
import * as THREE from 'three';
const { sin, cos, max, min, abs, PI, exp } = Math;
const am = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt));
const sv = (a, b, x) => {
  const t = max(0, min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export const TAM = 1.42;
// Cómo pisa cada uno en las noches a pie. ritmo: cuánto se queda en el apoyo; coj: pierna mala; vai: vaivén de cadera;
// peso: cuánto se hunde al plantar; inc: cuánto se echa encima al correr; giro: hombros contra cadera;
// codo: cuánto bombea el antebrazo; alza: cuánto levanta el pie (dobla la rodilla); flex: rodillas siempre algo dobladas
const ANDAR = {
  bruno: { ritmo: 0.42, coj: 0.1, vai: 0.085, peso: 0.13, inc: 0.04, zan: 0.62, giro: 0.36, codo: 0.25, alza: 1.6, flex: 0.07 },
  tima: { ritmo: 0.12, coj: 0.62, vai: 0.06, peso: 0.085, inc: 0.12, zan: 0.7, giro: 0.3, codo: 0.6, alza: 2.1, flex: 0.045 },
  otto: { ritmo: 0.3, coj: 0.18, vai: 0.05, peso: 0.07, inc: 0.16, zan: 0.5, giro: 0.24, codo: 0.45, alza: 1.5, flex: 0.085 },
  tiko: { ritmo: 0.2, coj: 0.34, vai: 0.105, peso: 0.13, inc: 0.05, zan: 0.62, giro: 0.42, codo: 0.55, alza: 1.8, flex: 0.065 },
};
const CINTURA = new THREE.Vector3(0, 0.74, 0); // donde se dobla el torso (la misma altura que en el sombreador)
// ojo de ciego: velo lechoso con venas, una pupila que apenas se adivina y el borde podrido
let RESP = null;
const resplandor = () => {
  if (RESP) return RESP;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d'),
    r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.16, 'rgba(255,255,255,.42)');
  r.addColorStop(0.5, 'rgba(255,255,255,.08)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  return (RESP = new THREE.CanvasTexture(c));
};
// con la corriente cortada, los ojos también se apagan un momento
const sinLuz = (M) => M?.elec && M.t - M.pre > 2.85 && M.t - M.pre < 3.28;
const TIRONES = [
  [-0.2, -0.5, 0, -1.6, -1.6, 0.1, -0.25, -0.25],
  [0.25, 0.25, 0.9, -2.7, -0.4, 0.5, -0.2, -1.6],
  [-0.3, -0.6, -0.8, -0.3, -2.8, 0.7, -1.7, -0.2],
  [0.4, 0.4, 0.35, -2.2, -2.3, -0.35, -1.5, -1.5],
  [-0.15, -0.2, -1.2, -1.1, -1.5, 1.1, -0.1, -0.9],
  [0.5, 0.15, 1.1, -2.9, -2.6, 0.45, -0.7, -0.3],
  [0.3, -0.35, -0.4, -1.8, -1.9, 0.2, -0.4, -0.4],
];

export class Bicho {
  constructor(world, k, s) {
    this.w = world;
    this.k = k;
    this.c = world.chars[k];
    this.casa = this.c.root.parent;
    s.add(this.c.root);
    this.c.root.traverse((o) => {
      o.userData.ajeno = true;
      if (o.isMesh && o.name !== 'pelo') o.castShadow = true;
    });
    this.c.root.visible = true;
    conAdornos(this.c, true);
    this.c.root.scale.setScalar(TAM);
    this.c.root.rotation.order = 'YXZ';
    this.c.uB.value = world.gore ? 1 : 0;
    this.x = this.z = this.r = 0;
    this.tic = [0, 0, 0];
    this.tt = 0;
    this.e = 0;
    this.t = 0;
    this.f = 0;
    this.v = 0;
    this.q = new THREE.Quaternion();
    this.eu = new THREE.Euler();
    this.cur = { b: [0, 0, 0], h: [0, 0, 0], j: 0, L: [0, 0, 0], R: [0, 0, 0], l: 0, r: 0 };
    this.sus = { x: 0, v: 0 };
    // lo que cuelga del torso y tiene que seguirlo cuando se dobla por la cintura
    const B = this.c.bones;
    this.torso = [B.armL, B.armR, ...(B.body?.children || []).filter((o) => o.name === 'navidad')]
      .filter(Boolean)
      .map((o) => [o, o.position.clone(), o.quaternion.clone()]);
    this.qt = new THREE.Quaternion();
    this.wa = 0;
    this.col = { x: 0, dx: 0, z: 0, dz: 0, n: 0, dn: 0, v: 0, r: 0, gi: 0 };
    this.nuevo = true;
  }
  hueso(n, e) {
    const b = this.c.bones[n];
    if (b) b.quaternion.copy(this.c.rest[n]).multiply(this.q.setFromEuler(this.eu.set(e[0], e[1], e[2])));
  }
  // d: [tipo, x, z, r, estado, hielo, presa, dirección del golpe, tiempo que queda]
  frame(dt, d, T, cam, cerca) {
    const c = this.c,
      e = d[4],
      hielo = d[5] === 1 ? 1 : 0,
      ace = d[5] === 3, // se acerca por la espalda
      fijo = d[5] === 2, // lo están mirando: ni respira
      acorrala = e === 0 && d[5] === 4, // tregua: retrocede agazapado sin quitarte ojo
      zarpa = e === 0 && d[5] === 5; // tregua: arma el brazo y barre
    this.zt = zarpa ? (this.zt ?? 0) + dt : null;
    if (this.nuevo) {
      [this.x, this.z, this.r] = [d[1], d[2], d[3]];
      this.nuevo = false;
    }
    if (e !== this.e) {
      this.e0 = this.e;
      this.e = e;
      this.t = 0;
      if (e === 4) this.nk = (this.nk || 0) + 1;
      if (e === 3) this.tg = 0;
    }
    if (hielo) dt *= 0.04;
    if (fijo) dt *= 0.12;
    // tics: la cabeza se parte de golpe a un lado y vuelve
    if ((this.tt -= dt) < 0) {
      const g = Math.random() < 0.5 ? 0.9 : 0.25;
      this.tt = 0.07 + Math.random() ** 2 * (g > 0.5 ? 0.5 : 1.7);
      this.tic = [(Math.random() - 0.5) * 0.4 * g, (Math.random() - 0.5) * 0.9 * g, (Math.random() - 0.5) * 1.5 * g];
    }
    this.t += dt;
    const k = 1 - exp(-13 * dt),
      ox = this.x,
      oz = this.z;
    if (Math.hypot(d[1] - this.x, d[2] - this.z) > 6) [this.x, this.z] = [d[1], d[2]];
    // en una parada en seco se queda clavado; luego recupera de un tirón lo que ha andado
    this.para = acorrala ? max(0, (this.para || 0) - dt) : 0;
    if (!this.para) {
      this.x += (d[1] - this.x) * k;
      this.z += (d[2] - this.z) * k;
    }
    this.r += Math.atan2(sin(d[3] - this.r), cos(d[3] - this.r)) * (this.carne && e < 2 ? 1 - exp(-(e ? 10 : 6) * dt) : k); // pesa: gira con inercia
    this.v = am(this.v, Math.hypot(this.x - ox, this.z - oz) / max(dt, 1e-3), 9, dt);
    // con signo: hacia dónde va respecto a donde mira
    this.vf = am(this.vf || 0, ((this.x - ox) * sin(this.r) + (this.z - oz) * cos(this.r)) / max(dt, 1e-3), 9, dt);
    const v = min(this.v, 9),
      t = T + c.seed,
      u = this.t;
    const W = this.carne && e < 2 ? ANDAR[this.k] : null;
    // el paso no es un reloj: se demora en el pie que carga y sale rápido del malo
    const comp = W ? (1 + W.ritmo * cos(2 * this.f + 0.6)) * (1 + W.coj * 0.7 * sin(this.f)) : 1;
    // cuántas zancadas por metro: cortas al andar, largas al correr
    const w = 4.3 - 1.9 * sv(1.6, 4.2, v);
    this.f += e === 4 ? (u < 1.5 ? dt * 21 : 0) : v * dt * w * comp;
    const s = sin(this.f),
      cf = cos(this.f),
      an = sv(0.2, 1.4, v),
      co = acorrala || zarpa ? 0 : this.carne ? sv(2.3, 3.4, v) : sv(3.5, 6, v);
    const p = { b: [0, 0, 0], h: [0, 0, 0], j: 0.05, L: [0, 0, 0.1], R: [0, 0, -0.1], l: -0.3, r: -0.3 };
    let y = 0,
      rx = 0,
      rz = 0,
      ry = 0,
      rot = 10,
      cab = 0,
      ox1 = 0,
      oz1 = 0;
    if (e === 0 || e === 1) {
      const g = e ? 1 : 0;
      const [ta, tb, tc] = this.tic;
      p.b = [0.2 + 0.16 * co, this.carne ? 0 : 0.16 * s * an, -0.09 * cf * an];
      p.h = [-0.2 - 0.12 * co + ta, (g ? 0 : 0.45 * sin(t * 0.7) * (1 - co)) + tb, 0.16 * sin(t * 0.9) + 0.08 * cf * an + tc];
      p.j = g ? 0.55 + 0.2 * abs(sin(this.f)) : 0.16 + 0.1 * sin(t * 0.8);
      rot = 22;
      if (ace || fijo) {
        // encorvado, brazos colgando hacia ti, la cabeza tumbada y la boca abriéndose
        p.b = [0.34, 0.06 * s * an, 0.05 * sin(t * 0.6)];
        p.h = [-0.34 + ta * 0.6, tb * 0.35, (this.k === 'tima' ? -0.62 : 0.55) + tc * 0.35];
        p.j = 0.62;
        rot = 26;
      }
      // corriendo: brazos por delante, manotazos alternos
      const cu = ace || fijo ? 0.75 : 0;
      p.L = [-0.35 * s * an * (1 - co) - co * (1.35 + 0.35 * s) - cu, 0, 0.14 + co * 0.1];
      p.R = [0.35 * s * an * (1 - co) - co * (1.35 - 0.35 * s) - cu, 0, -0.14 - co * 0.1];
      p.l = p.r = -0.25 - co * (0.35 + 0.2 * abs(s));
      y = abs(cf) * (0.03 + 0.07 * co) * an;
      rz = -s * 0.07 * an * (1 - co * 0.4);
      y -= max(0, s) * 0.05 * an * (1 - co); // cojea
      if (this.carne) {
        const q = 1 - co,
          res = sin(t * 1.7);
        if (this.k === 'bruno') {
          // hombros caídos y cabeza gacha; al correr embiste con los cuernos por delante
          p.b = [0.3 + 0.48 * co, 0, 0.06 * res * q];
          p.h = [-0.02 - 0.06 * co + ta * 0.6, tb * 0.5, 0.2 * q + tc * 0.4];
          p.L = [-0.1 - 1.05 * s * an * q - 0.8 * s * co - 0.35 * co, 0, 0.2 - 0.06 * co + 0.12 * max(0, cf) * an];
          p.R = [-0.14 + 0.95 * s * an * q + 0.8 * s * co + 0.45 * co, 0, -0.2 - 0.12 * max(0, -cf) * an];
          // el antebrazo va suelto: se dobla al subir y se estira al caer, un poco tarde
          p.l = -0.42 - 0.42 * max(0, sin(this.f - 0.7)) * an - 0.5 * co;
          p.r = -0.34 - 0.42 * max(0, -sin(this.f - 0.7)) * an;
        } else if (this.k === 'tima') {
          // la cabeza descolgada sobre un hombro y un brazo que ya te busca
          p.b = [0.18 + 0.2 * co, 0.3 * q, -0.16 * q];
          p.h = [-0.12 + ta, 0.25 * q + tb * 0.6, -0.72 * q - 0.2 + tc * 0.5];
          p.L = [-1.25 - 0.45 * s * an, 0.25 * s * an, 0.12];
          p.R = [0.1 + 0.62 * s * an * q - co * (1.3 - 0.5 * s), 0, -0.1 - 0.16 * abs(s) * an * q];
          p.l = -0.15;
          p.r = -0.5 - 0.5 * co;
        } else if (this.k === 'otto') {
          // gira la cabeza casi entera sin mover el cuerpo; corriendo palpa el aire por delante, primero una mano y luego la otra
          p.b = [0.08 + 0.3 * co, 0, 0.05 * res];
          p.h = [-0.1 + ta * 0.4, q * (g ? 0.2 : 1.9 * sin(t * 0.55) ** 3) + tb * 0.3, 0.3 * q * sin(t * 0.31)];
          const pa = sin(t * 3.1),
            pb = sin(t * 2.3 + 1.7);
          p.L = [-0.15 - 0.6 * s * an * q - co * (1.25 + 0.3 * pa) - 0.12 * q * (1 + res), 0, 0.12 + co * 0.22 * pb];
          p.R = [-0.55 - co * (0.55 - 0.45 * pb) + 0.15 * q * pa, 0, -0.1 + co * 0.2 * pa];
          p.l = -0.3 - 0.25 * co * (1 + pb);
          p.r = -0.95 + 0.5 * co * pa;
        } else {
          // husmea el suelo, barriendo con el morro; corriendo, la boca abierta, un brazo que ya engancha y el otro a rastras
          const hu = d[5] === 3 ? 1 : 0.55;
          p.b = [0.34 + 0.3 * hu * q - 0.1 * co, 0.35 * sin(t * 1.3) * hu * q, 0];
          p.h = [0.3 * hu * q - 0.16 * co + ta * 0.4, 0.55 * sin(t * 1.3 + 0.6) * hu * q, tc * 0.3];
          p.L = [0.05 - co * (0.75 + 0.75 * s) - 0.55 * s * an * q, 0, 0.08 + 0.1 * co];
          p.R = [0.12 - co * (0.2 - 0.75 * s) + 0.5 * s * an * q, 0, -0.12 - 0.14 * co];
          p.l = -0.35 - 0.7 * co;
          p.r = -0.25;
          p.j = max(p.j, 0.3 + 0.6 * co);
        }
        if (fijo) p.j = 0.62;
        y += 0.02 * res * q;
        if (W) {
          // el cuerpo va por encima del pie que apoya, se hunde al plantar y se tumba en las curvas
          const C = this.col,
            pl = max(0, cos(2 * this.f - PI - 0.8)) ** 2, // recién plantado
            sl = cos(this.f - 3.37), // hacia el pie que carga
            gi = max(-3, min(3, Math.atan2(sin(this.r - C.r), cos(this.r - C.r)) / max(dt, 0.004)));
          C.gi = am(C.gi, gi, 7, dt);
          C.r = this.r;
          const lat = -sl * W.vai * an * (1 - 0.35 * co);
          ox1 = cos(this.r) * lat;
          oz1 = -sin(this.r) * lat;
          y -= pl * W.peso * an + max(0, sl) * W.coj * 0.07 * an;
          rx = W.inc * co + 0.05 * an * q * pl;
          ry = 0.17 * s * an; // la cadera entera va con el pie que adelanta
          rz = -sl * 0.075 * an - max(0, sl) * W.coj * 0.12 * an * (1 - 0.6 * co) - C.gi * 0.045 * v * 0.4;
          // se tumba hacia delante al arrancar y hacia atrás al frenar
          C.ar = am(C.ar || 0, max(-9, min(9, (v - (C.v0 ?? v)) / max(dt, 0.004))), 5, dt);
          C.v0 = v;
          rx += C.ar * 0.022;
          p.b[0] += C.ar * 0.018;
          // al girar manda la cabeza, luego el pecho y al final la cadera
          p.h[1] += C.gi * 0.17;
          p.b[1] += C.gi * 0.1;
          p.b[2] += sl * 0.22 * an;
          p.h[2] -= sl * 0.3 * sin(this.f - 3.9) * sl * an;
          // la cadera gira con el pie que adelanta, el pecho al revés y la cabeza llega tarde y cabecea al plantar
          const re = sin(this.f - 0.9);
          p.b[1] -= (W.giro + 0.17) * s * an * (1 - 0.25 * co);
          p.b[0] += 0.2 * pl * an;
          p.h[1] += (W.giro * 0.6 * s + 0.4 * re) * an * (g ? 0.35 : 1);
          p.h[0] += 0.24 * max(0, cos(2 * this.f - PI - 1.7)) ** 2 * an - 0.06 * an;
          // codos: se doblan cuando el brazo viene hacia delante, un poco tarde; corriendo, bombean
          const co1 = W.codo * (0.7 + 0.6 * co) * an;
          p.l -= co1 * max(0, sin(this.f - 0.8));
          p.r -= co1 * max(0, -sin(this.f - 0.8));
          // cada plantada sacude el cuello y los codos, que rebotan después que el cuerpo
          if (this.pisa) C.dn += (1.1 + 7 * W.peso) * (0.6 + 0.6 * co) * min(1, an);
          for (let i = 0, n = Math.ceil(dt / 0.012), h = dt / max(1, n); i < n; i++) {
            C.dn -= (110 * C.n + 7 * C.dn) * h;
            C.n += C.dn * h;
          }
          p.h[0] += C.n * 1.5;
          p.l -= C.n;
          p.r -= C.n;
          // tirones de máquina, cada uno el suyo
          const m = an * (1 - 0.4 * co);
          if (this.k === 'bruno') {
            // el cuello se le engancha en una de cada dos plantadas y vuelve de golpe
            const en = sin(this.f * 0.5 + 0.4) > 0.9 ? m : 0;
            p.h[2] += 0.42 * en;
            p.h[1] -= 0.25 * en;
            p.b[0] += 0.08 * en;
          } else if (this.k === 'tima') {
            // al cargar la pierna mala el torso pega un latigazo y el brazo tendido avanza a trinquete
            const la = max(0, sin(this.f - 0.5)) ** 8 * m,
              tq = Math.floor(t * 7) % 3;
            p.b[2] -= 0.22 * la;
            p.b[0] += 0.16 * la;
            p.h[2] += 0.45 * la;
            p.L[0] += (tq - 1) * 0.13 * q;
            p.l -= (tq === 2 ? 0.35 : 0) * q;
          } else if (this.k === 'otto') {
            // servos a saltos: brazos y cabeza se quedan clavados y saltan a la siguiente postura
            const paso = (v) => Math.round(v * 4) / 4;
            p.L[0] = paso(p.L[0]);
            p.R[0] = paso(p.R[0]);
            p.l = paso(p.l);
            p.r = paso(p.r);
            p.h[1] += (((Math.floor(t * 2.6 + c.seed) * 7) % 5) - 2) * 0.11 * q;
          } else {
            // una tiritona le recorre de la cola al morro cada par de segundos
            const ti = (t * 0.45) % 1 < 0.14 ? sin(t * 55) : 0;
            p.b[1] += 0.12 * ti;
            p.b[2] += 0.08 * ti;
            p.h[2] -= 0.3 * ti;
            p.L[2] += 0.2 * ti;
            p.R[2] += 0.2 * ti;
          }
        }
      }
      if (g && u < 0.75 && this.e0 === 0) {
        // te ha visto: se para, se echa atrás con los brazos abiertos y la boca desencajada, y entonces arranca
        const q = sin(min(1, u / 0.75) ** 0.7 * PI);
        p.b[0] -= 0.42 * q;
        p.h[0] -= 0.3 * q;
        p.h[1] += 0.2 * q * sin(u * 70);
        p.j = max(p.j, 1.05 * q);
        p.L = [p.L[0] - 1.1 * q, 0, p.L[2] + 1.25 * q];
        p.R = [p.R[0] - 1.1 * q, 0, p.R[2] - 1.25 * q];
        y += 0.06 * q;
        rot = 34;
      }
      // acecho: si te tiene a unos metros deja de pasearse; se encoge, te sigue con la cabeza a golpes y abre las manos poco a poco
      const lx = cam ? cam.position.x - this.x : 99,
        lz = cam ? cam.position.z - this.z : 99,
        ang = Math.atan2(lx, lz) - this.r,
        fr = Math.atan2(sin(ang), cos(ang)),
        ve = this.carne && !g && !fijo && !acorrala && !zarpa && abs(fr) < 1.9 ? sv(12, 7, Math.hypot(lx, lz)) * (1 - 0.6 * an) : 0;
      this.ace = am(this.ace || 0, ve, 2.2, dt);
      if (this.ace > 0.02) {
        const q = this.ace,
          ti = Math.floor(t * 0.55 + c.seed),
          gol = ((ti * 7919) % 5) / 2 - 1, // cada par de segundos, otro ángulo, de golpe
          res = sin(t * 2.3),
          mz = (a, b) => a + (b - a) * q;
        p.b = [mz(p.b[0], 0.46 + 0.04 * res), mz(p.b[1], 0.3 * fr), mz(p.b[2], -0.1 * gol)];
        p.h = [mz(p.h[0], -0.4 + 0.03 * res), mz(p.h[1], max(-1.1, min(1.1, fr * 0.7))), mz(p.h[2], 0.62 * gol)];
        p.L = [mz(p.L[0], -0.5 - 0.1 * res), 0, mz(p.L[2], 0.42)];
        p.R = [mz(p.R[0], -0.5 + 0.1 * res), 0, mz(p.R[2], -0.42)];
        p.l = mz(p.l, -0.95);
        p.r = mz(p.r, -0.95);
        p.j = mz(p.j, 0.35 + 0.2 * abs(sin(t * 1.1)));
        y -= 0.1 * q;
        rot = 26;
      }
      if (acorrala) {
        // cabeza baja y adelantada, zarpas colgando casi hasta el suelo; cada uno con su silueta.
        // Los amagos salen cuando les da la gana: lanzada entera, falso arranque o parada en seco
        const A = (this.amago ||= { esp: 0.6 + Math.random() * 1.2, m: 9, tipo: 'lanza' });
        A.m += dt;
        if ((A.esp -= dt) <= 0) {
          const q = Math.random();
          A.tipo = q < 0.5 ? 'lanza' : q < 0.75 ? 'falso' : 'seco';
          A.m = 0;
          A.esp = 0.8 + Math.random() ** 1.5 * 2.8;
          if (A.tipo === 'seco') this.para = 0.5 + Math.random() * 0.4;
          this.ruido = A.tipo;
        }
        if (!this.para) this.ta = t;
        const ta2 = this.ta ?? t, // el reloj de la pose: se congela en la parada
          res = sin(ta2 * 2.1),
          pa = sin(this.f) * an,
          dur = this.k === 'tima' ? 0.28 : this.k === 'bruno' ? 0.6 : 0.42,
          am2 =
            A.tipo === 'lanza' && A.m < dur ? sin((A.m / dur) * PI) : A.tipo === 'falso' && A.m < 0.24 ? 0.55 * sin((A.m / 0.24) * PI) : 0,
          lado = sin(c.seed * 7) < 0 ? -1 : 1,
          tc2 = this.para ? 0 : tc * 0.12;
        let lanza = 0.35;
        if (this.k === 'bruno') {
          // pesado: la mole volcada hacia delante, brazos abiertos, se balancea despacio y embiste con todo
          const ba = sin(ta2 * 1.7);
          p.b = [1.02 + 0.03 * res + 0.28 * am2, 0.08 * pa, 0.13 * ba];
          p.h = [-0.78 * p.b[0], -p.b[1], -0.5 * p.b[2] + tc2];
          p.L = [-1.5 - 0.16 * pa - 0.35 * am2, 0, 0.42];
          p.R = [-1.5 + 0.16 * pa - 0.35 * am2, 0, -0.42];
          p.l = p.r = -0.35;
          p.j = 0.28 + 0.5 * am2;
          y = -0.46 - 0.06 * am2;
          lanza = 0.65;
        } else if (this.k === 'tima') {
          // agazapada y rápida: casi en cuclillas, torcida, una zarpa por delante y la otra atrás, a tirones
          const ti = this.para ? 0 : sin(ta2 * 11) * max(0, sin(ta2 * 2.7));
          // la cara, alta y de frente (las orejas, a la vista); las zarpas, una a cada lado y sin tapársela
          p.b = [0.7 + 0.04 * ti + 0.18 * am2, 0.22 * lado + 0.05 * ti, -0.1 * lado];
          p.h = [-1.05 * p.b[0], -p.b[1], -p.b[2] + 0.28 * lado + 0.12 * ti + tc2];
          const del = [-1.4 - 0.1 * pa - 0.9 * am2, 0, 0.8],
            atr = [-0.55 + 0.2 * pa - 1.3 * am2, 0, 1.05];
          p.L = lado > 0 ? del : atr;
          p.R = lado > 0 ? [atr[0], 0, -atr[2]] : [del[0], 0, -del[2]];
          p.l = p.r = -0.65 + 0.5 * am2;
          p.j = 0.35 + 0.65 * am2;
          y = -0.48;
          lanza = 0.5;
        } else if (this.k === 'otto') {
          // erguido y quieto de cuerpo: los brazos muertos colgando y la cabeza que no para de girar
          p.b = [0.14 + 0.5 * am2, 0, 0.03 * res];
          p.h = [0.12 - 0.3 * am2, 2.5 * sin(ta2 * 1.25 + c.seed) * (1 - am2), 0.22 * sin(ta2 * 0.8)];
          p.L = [-0.22 - 0.06 * pa - 1.7 * am2, 0, 0.16];
          p.R = [-0.22 + 0.06 * pa - 1.2 * am2, 0, -0.16];
          p.l = p.r = -0.08;
          p.j = 0.12 + 0.6 * am2;
          y = -0.06;
        } else {
          // tiko: la boca abierta del todo y el cuerpo entero de lado a lado
          const ba = sin(ta2 * 2.4);
          p.b = [0.72 + 0.2 * am2, 0.08 * pa, 0.34 * ba];
          p.h = [-0.9 * p.b[0], -p.b[1], -0.25 * p.b[2] + tc2];
          p.L = [-1.05 - 0.6 * am2, 0, 0.5 + 0.2 * ba];
          p.R = [-1.05 - 0.6 * am2, 0, -0.5 + 0.2 * ba];
          p.l = p.r = -0.5;
          p.j = 1.15 + 0.1 * res + 0.2 * am2;
          y = -0.48;
          ox1 = cos(this.r) * 0.16 * ba;
          oz1 = -sin(this.r) * 0.16 * ba;
        }
        cab = this.k === 'otto' ? 0 : this.k === 'tima' ? 0.07 : -0.09; // la cabeza metida entre los hombros; la de Tima, no
        ox1 += sin(this.r) * lanza * am2;
        oz1 += cos(this.r) * lanza * am2;
        rx = rz = ry = 0;
        if (this.k === 'tiko') rz = 0.1 * sin(ta2 * 2.4);
        rot = this.k === 'tima' ? 30 : this.k === 'bruno' ? 13 : 18;
      } else this.amago = null;
      if (zarpa) {
        // 0 a 0,35 s: se yergue, retuerce el torso y levanta la zarpa izquierda muy atrás; de golpe barre en arco hasta el otro lado
        const z = this.zt,
          ar = sv(0, 0.22, z),
          ba = sv(0.33, 0.47, z),
          re = sv(0.6, 0.75, z),
          arco = sin(PI * ba),
          mz = (a, b, c) => (a + (b - a) * ba) * (1 - re) + c * re;
        p.b = [mz(0.05 - 0.4 * ar, 0.68, 0.7), mz(0.95 * ar, -1.05, 0), mz(-0.3 * ar, 0.4, 0)];
        p.h = [-p.b[0] * 0.8, -p.b[1] * 0.9, -p.b[2]];
        p.L = [mz(-1.1 * ar, -1.9, -1.7) - 0.6 * arco, 0, mz(0.1 + 2.5 * ar, -1.15, 0.3)];
        p.l = mz(-0.7 * ar, -0.1, -0.9);
        p.R = [mz(-1.35 * ar, 0.7, -1.5), 0, mz(-0.1 - 0.25 * ar, -1.1, -0.2)];
        p.r = mz(-0.9 * ar, -0.3, -1.1);
        p.j = mz(0.4 + 0.75 * ar, 1.05, 0.4);
        y = -0.04 - 0.08 * ar * (1 - ba) - 0.3 * ba;
        const paso = (-0.18 * ar * (1 - ba) + 0.65 * ba) * (1 - re); // se echa atrás y el golpe lleva un paso dentro
        ox1 = sin(this.r) * paso;
        oz1 = cos(this.r) * paso;
        rx = rz = ry = 0;
        rot = 42;
      }
    } else if (e === 3) {
      // zarandea a la presa
      const z = sin(u * 15);
      p.b = [-0.1 + 0.1 * z, 0.18 * sin(u * 9), 0.08 * z];
      p.h = [0.12 + 0.1 * z, 0.1 * sin(u * 11), 0.15 * sin(u * 7)];
      p.j = 0.42 + 0.18 * z;
      p.L = [-1.55 + 0.12 * z, 0, -0.18];
      p.R = [-1.55 - 0.12 * z, 0, 0.18];
      p.l = p.r = -0.5;
      rz = 0.05 * z;
      rot = 18;
      if (this.morder) {
        // cada uno mata a su manera. m: segundos desde el grito (antes, el silencio)
        const m = this.morder.t - this.morder.pre,
          a = sv(0, 0.1, m),
          tie = this.morder.t;
        rot = 40;
        if (this.k === 'bruno') {
          // te levanta con una sola mano y te da dos cabezazos; la otra, cerrada y atrás
          const g = exp(-(((m - 0.75) / 0.11) ** 2)) + exp(-(((m - 1.35) / 0.11) ** 2)),
            c0 = exp(-(((m - 0.52) / 0.12) ** 2)) + exp(-(((m - 1.12) / 0.12) ** 2));
          p.b[0] += 0.34 * g - 0.34 * c0;
          p.b[1] -= 0.3 * a;
          p.h[0] += 0.3 * g - 0.4 * c0;
          p.h[2] += 0.2 * a;
          p.j = 0.5 + 0.6 * c0 - 0.46 * g + 0.5 * sv(1.6, 1.8, m);
          p.R = [-1.75, 0, 0.22];
          p.r = -0.35;
          p.L = [0.45 + 0.2 * c0, 0, 0.5];
          p.l = -1.3;
        } else if (this.k === 'tima') {
          // primero solo te mira con la cabeza tumbada, temblando; luego se le endereza de golpe y muerde muy rápido.
          // Agazapada y torcida: una zarpa baja que ya te busca y el otro brazo descolgado atrás
          const q = 1 - a,
            mo = max(0, sin(m * 17)) * a;
          p.b = [0.16 * q + 0.3 * a - 0.18 * mo, 0.38 * q + 0.1 * sin(m * 23) * a, -0.2 * q];
          p.h = [0.38 * mo - 0.2 * a, 0.04 * sin(tie * 47) * q + 0.12 * sin(m * 27) * a, 1.15 * q - 0.35 * a + 0.16 * sin(m * 19) * a];
          p.j = 0.12 * q + a * (1.15 - 1.1 * mo ** 2);
          p.R = [-0.75 * q - 1.2 * a, 0, -0.06];
          p.r = -1.2 + 0.4 * a * sin(m * 40) * 0.5;
          p.L = [0.25 + 0.35 * a, 0, 0.34 + 0.2 * a];
          p.l = -0.25 - 0.8 * q * abs(sin(m * 13));
        } else if (this.k === 'otto') {
          // está de espaldas y la cabeza da la vuelta entera, como un búho; una mano te sujeta la sien, la otra medio abierta atrás
          const g = 1 - sv(-0.42, 0, m) ** 2,
            pi = max(0, sin(m * 11)) ** 6 * a;
          p.b = [0.12 * a + 0.3 * pi, -0.2 * a, 0.08 * a];
          p.h = [-0.1 * a + 0.35 * pi, 3.05 * g, 0.5 * sin(min(1, max(0, m / 0.5)) * PI) + 0.3 * a * sin(m * 2.4)];
          p.j = 0.08 + a * (0.9 - 0.85 * pi);
          p.L = [-1.2 * a - 0.3 * pi, 0, 0.55 * a]; // abierto hacia fuera: por delante, borroso, tapaba media pantalla
          p.l = -0.25 - 0.9 * a;
          p.R = [0.25 * a, 0, -0.75 * a - 0.1];
          p.r = -0.3;
        } else if (this.k === 'tiko') {
          // sube del suelo con la boca abierta y se te cierra encima, apoyado en una mano
          // (al subir enseña las dos hileras de dientes; la desencaja después, cuando ya te ha visto la cara)
          y -= 1.5 * (1 - sv(-0.12, 0.16, m));
          p.b = [0.18 * a + 0.1 * z * a, 0.22 * sin(m * 13) * a, -0.18 * a];
          p.h = [-0.42 * (1 - sv(0.1, 0.5, m)) + 0.12 * z * a, 0.14 * sin(m * 13 - 0.6) * a, 0.3 * a + 0.1 * sin(m * 8)];
          p.j = 0.5 + 0.65 * sv(0.55, 0.85, m) - 1.05 * exp(-(((m - 0.95) / 0.1) ** 2)) - 1.05 * exp(-(((m - 1.6) / 0.1) ** 2));
          p.L = [-1.3, 0, 0.5];
          p.l = -1.1;
          p.R = [0.3, 0, -0.3];
          p.r = -0.2;
        }
      }
      const M = this.morder,
        n = M && !M.vive ? M.t - M.pre - 0.85 : -1;
      if (n > 0) {
        // segundo acto: el cuerpo entero hace lo que te está haciendo, no solo la cámara
        const en = sv(0, 0.25, n),
          mz = (a, b) => a + (b - a) * en,
          pul = (c0, w) => exp(-(((n - c0) / w) ** 2)),
          pon = (b, h, j, L, R, l, r) => {
            for (let i = 0; i < 3; i++) {
              p.b[i] = mz(p.b[i], b[i]);
              p.h[i] = mz(p.h[i], h[i]);
              p.L[i] = mz(p.L[i], L[i]);
              p.R[i] = mz(p.R[i], R[i]);
            }
            p.j = mz(p.j, j);
            p.l = mz(p.l, l);
            p.r = mz(p.r, r);
          },
          te = sin(n * 43) * 0.04;
        rot = 44;
        if (M.elec) {
          // la corriente lo retuerce a tirones: cada cuarto de segundo se queda en una postura rota distinta y se te echa encima;
          // al cortarse se desploma, y luego se vuelve a encender
          const co = 1 - sv(2, 2.18, n),
            de = sv(2.42, 2.5, n),
            x1 = sin(n * 71) * 0.6 + sin(n * 113) * 0.4,
            x2 = sin(n * 89 + 1) * 0.6 + sin(n * 131) * 0.4,
            // [torso, cabeceo, ladeo de cabeza, brazo izq., brazo der., abertura, codo izq., codo der.]
            [to, ca, la, bl, br, al, cl, cr] = TIRONES[min(TIRONES.length - 1, max(0, Math.floor((n - 0.1) / 0.29)))],
            enc = 0.2 * sv(0.1, 1.9, n);
          rot = 70;
          pon(
            [(enc + to + 0.09 * x1) * co + 0.26 * (1 - co) - 0.1 * de, (la * 0.3 + 0.1 * x2) * co, 0.08 * x1 * co],
            [(ca + 0.14 * x2) * co + 0.42 * (1 - co) - 0.62 * de, 0.2 * x1 * co, (la + 0.18 * x2) * co + 0.5 * (1 - co) - 0.2 * de],
            (0.95 + 0.35 * x1) * co + 0.35 * (1 - co) + 0.5 * de,
            [(bl + 0.16 * x2) * co + 0.1 * (1 - co), 0, (al + 0.16 * x1) * co + 0.1],
            [(br + 0.16 * x1) * co + 0.1 * (1 - co), 0, (-al + 0.16 * x2) * co - 0.1],
            cl * co + 0.2 * x2 * co,
            cr * co + 0.2 * x1 * co,
          );
        } else if (this.k === 'bruno') {
          // te sostiene con la derecha; arma el cuerpo, te estrella de un latigazo, brama y carga cuernos abajo;
          // al llegar alza la cabeza con las fauces de par en par y las cierra
          const al = 1 - sv(0.92, 1.04, n),
            im = sv(0.62, 0.92, n) * (1 - sv(1.0, 1.08, n)),
            ti = sv(1.0, 1.14, n) * (1 - sv(1.32, 1.5, n)),
            br = sv(1.32, 1.5, n) * (1 - sv(1.66, 1.8, n)),
            co = sv(1.66, 1.8, n) * (1 - sv(2.04, 2.2, n)),
            mo = sv(2.04, 2.2, n),
            cl = sv(2.26, 2.32, n),
            zu = sin(n * 5.4);
          pon(
            [-0.1 * al - 0.22 * im + 0.5 * ti - 0.25 * br + 0.6 * co + 0.15 * mo + 0.2 * cl, -0.3 * al + 0.65 * im - 0.7 * ti - 0.2 * br, 0.12 * zu * al - 0.2 * ti],
            [0.05 * al - 0.35 * im + 0.3 * ti - 0.45 * br + 0.16 * co - 0.4 * mo + 0.7 * cl, 0.25 * sin(n * 19) * br - 0.4 * im, 0.22 * al - 0.2 * zu * al + 0.3 * br - 0.25 * mo + te],
            0.25 + 0.4 * al * abs(zu) + 0.7 * im + 1.05 * br + 0.5 * co + 1.3 * mo - 1.45 * cl,
            [0.45 * al + 0.8 * im - 0.5 * ti - 0.15 * br + (0.75 + 0.2 * sin(n * 20)) * co - 1.5 * mo, 0, 0.5 * al + 0.3 * im + 1.1 * br + 0.35 * co - 0.25 * mo],
            [-1.8 * al - 1.35 * im - 0.35 * ti - 0.95 * br - 1.35 * co - 0.2 * mo, 0, 0.22 * al + 0.55 * ti - 0.55 * br - 0.2 * mo],
            -1.3 * al - 0.9 * im - 0.3 * br - 0.5 * co - 0.9 * mo,
            -0.35 * al - 1.2 * im - 0.6 * br - 1.1 * co - 0.3 * mo,
          );
        } else if (this.k === 'tima') {
          // doblada sobre ti, tres dentelladas: antes de cada una echa la cabeza atrás y la tumba al otro lado, la boca rota;
          // una zarpa baja que rasca y el otro brazo colgando. Te aparta de un revés y se agacha a por lo que queda
          const mi = sv(0.3, 0.45, n) * (1 - sv(0.95, 1.05, n)),
            bo = pul(1.06, 0.09) + pul(1.35, 0.09) + pul(1.64, 0.09),
            mu = pul(1.21, 0.07) + pul(1.51, 0.07) + pul(1.81, 0.08),
            lado = n < 1.3 ? 1 : n < 1.6 ? -1 : 1,
            su = sv(2.0, 2.18, n),
            ag = sv(2.3, 2.55, n),
            fin = sv(2.68, 2.74, n),
            ra = sin(n * 13);
          pon(
            [0.2 - 0.3 * bo + 0.3 * mu + 0.28 * ag, 0.35 * mi - 0.25 * lado * bo + 0.15 * lado * mu - 0.6 * su * (1 - ag), -0.22 * mi + 0.12 * lado * mu],
            [
              -0.55 * bo + 0.55 * mu - 0.2 * ag,
              0.3 * sin(n * 2.6) * mi - 0.2 * lado * bo,
              (0.95 + 0.2 * sin(n * 6.5)) * mi + lado * (0.8 * bo - 0.25 * mu) - 0.9 * ag * (1 - fin) + te,
            ],
            0.15 + 0.15 * abs(sin(n * 26)) * mi + 1.25 * bo - 0.25 * mu + 0.25 * su + 0.9 * ag - 1.15 * fin,
            [0.35 + 0.3 * bo - 0.2 * mu - su * (1 - ag) - 0.75 * ag, 0, 0.4 + 0.25 * bo - 0.8 * su * (1 - ag)],
            [-1.15 - 0.3 * mi * ra + 0.2 * bo - 0.35 * mu + 0.9 * su * (1 - ag), 0, -0.1 - 0.2 * bo - 0.3 * ag],
            -0.25 - 0.6 * mu - 0.7 * ag,
            -1.25 - 0.35 * mi * ra + 0.5 * mu,
          );
        } else if (this.k === 'otto') {
          const t1 = sv(0, 0.07, n),
            t2 = sv(0.55, 0.62, n),
            t3 = sv(1.15, 1.21, n),
            ca = sv(1.6, 2.1, n),
            ti = pul(-0.02, 0.06) + pul(0.5, 0.08) + pul(1.09, 0.09), // toma impulso antes de cada tirón
            g = t1 - t2 + t3, // de qué lado tira: cambia de mano
            iz = max(0, g),
            de = 1 - iz,
            pic = pul(1.92, 0.08),
            en = pul(1.74, 0.1), // se echa atrás antes del picotazo
            fin = sv(2.68, 2.74, n);
          pon(
            [0.1 + 0.2 * ca - 0.25 * en + 0.3 * pic, 0.35 * g - 0.3 * ti, 0.22 * (t2 - t1 - t3)],
            [0.12 - 0.35 * ti - 0.45 * en + 0.55 * pic, 0.3 * sin(n * 3) - (M.rem?.cu || 0), 0.75 * t1 - 1.55 * t2 + 1.9 * t3 - 0.7 * ca + te],
            0.12 + 0.85 * ti + 0.25 * abs(sin(n * 31)) * (1 - ca) + 0.9 * en - 0.1 * pic + 0.6 * sv(2.05, 2.6, n) - 0.75 * fin,
            [-1.6 * iz * (1 - 0.8 * ca) + 0.35 * de - 0.3 * ti, 0, (-0.35 * iz + 0.95 * de) * (1 - 0.75 * ca) + 0.3 * ti],
            [-1.6 * de * (1 - 0.8 * ca) + 0.35 * iz - 0.3 * ti, 0, (0.35 * de - 0.95 * iz) * (1 - 0.75 * ca) - 0.3 * ti],
            -1.15 * iz - 0.35 * de - 0.4 * ti,
            -1.15 * de - 0.35 * iz - 0.4 * ti,
          );
        } else if (this.k === 'tiko') {
          // te lleva a tirones con una mano, la otra de apoyo; se encabrita con la boca desencajada, cae de morro,
          // cierra y te sacude como un perro
          const ar = sv(0.3, 0.45, n) * (1 - sv(1.5, 1.65, n)),
            ab = sv(1.55, 1.78, n) * (1 - sv(1.94, 2.02, n)),
            ci = sv(1.94, 2.02, n),
            sac = sin((n - 2) * 24) * ci * (1 - sv(2.35, 2.6, n)),
            pa = max(0, sin(n * 8));
          pon(
            [0.45 * ar - 0.25 * pa * ar - 0.3 * ab + 0.4 * ci, 0.4 * ar + 0.2 * sin(n * 8) * ar - 0.25 * ab + 0.15 * sac, 0.25 * sin(n * 8 + 1) * ar - 0.15 * ci],
            [0.15 * ar - 0.5 * ab + 0.4 * ci, 0.3 * sin(n * 16) * ar * (0.4 + pa) + 0.5 * sac, 0.45 * sin(n * 8) * ar + 0.45 * ab + 0.3 * sac],
            0.2 + 0.4 * ar * (1 - pa) + 1.25 * ab - 0.15 * ci,
            [-1.35 * ar + 0.4 * pa * ar - 0.7 * ab - 1.25 * ci, 0, 0.1 + 0.8 * ab + 0.4 * ci],
            [0.5 * ar - 1.7 * ab + 0.15 * ci, 0, -0.35 * ar - 0.25 * ab - 0.3 * ci],
            -1.1 * pa * ar - 0.3 * ar - 0.5 * ab - 1.1 * ci,
            -0.2 - 1.0 * ab,
          );
        }
      }
    } else if (e === 2) {
      // tambaleo: sale hacia donde le dieron, bracea y recupera
      const q = exp(-u * 3.6),
        a = Math.atan2(sin(d[7] - this.r), cos(d[7] - this.r));
      rx = cos(a) * 0.42 * q * cos(u * 9);
      rz = -sin(a) * 0.42 * q * cos(u * 9);
      p.b = [0.2 * q, 0.6 * q * sin(u * 13), 0];
      p.h = [-0.5 * q, 0.9 * q * sin(u * 17), 0.5 * q * cos(u * 15)];
      p.j = 0.5 * q;
      p.L = [-0.9 * q * sin(u * 14), 0, 0.9 * q + 0.1];
      p.R = [0.9 * q * sin(u * 14 + 1), 0, -0.9 * q - 0.1];
      cab = 0.1 * abs(sin(u * 16)) * q;
      rot = 30;
    } else if (e === 4) {
      // KO: sale volando dando vueltas alrededor de su centro, rebota dos veces y la cabeza salta como un muelle
      if (this.ko0 !== this.nk) {
        this.ko0 = this.nk;
        this.kr = this.r;
        const a = Math.atan2(sin(d[7] - this.r), cos(d[7] - this.r));
        this.de = cos(a) >= 0 ? 1 : -1;
        this.ky = d[7] + (this.de > 0 ? 0 : PI) - this.r;
        this.ky = Math.atan2(sin(this.ky), cos(this.ky));
        this.va = Math.floor(abs(d[7] * 7 + this.x * 3)) % 3;
      }
      const de = this.de,
        va = this.va,
        re = sv(5.55, 6.3, u),
        F = min(1, u / 0.8),
        r1 = u > 0.8 ? min(1, (u - 0.8) / 0.42) : 0,
        r2 = u > 1.22 ? min(1, (u - 1.22) / 0.24) : 0,
        alto = (va === 1 ? 1.5 : 2.3) * 4 * F * (1 - F) + 0.62 * 4 * r1 * (1 - r1) + 0.2 * 4 * r2 * (1 - r2),
        cae = sv(0, 1, F) * (1 - re),
        hc = 1.45;
      // tres maneras: voltereta doble, hélice o tabla tiesa
      const giro = (va === 0 ? 2 : va === 1 ? 0 : 1) * 2 * PI * F;
      rx = de * (1.52 * cae + giro);
      ry = this.ky * sv(0, 0.12, u) * (1 - re) + (va === 1 ? 6 * PI * (1 - (1 - min(1, u / 1.3)) ** 2) : 0);
      const cy = hc + (0.36 - hc) * cae + alto,
        yw = this.r + ry;
      y = cy - hc * cos(rx);
      ox1 = -hc * sin(rx) * sin(yw);
      oz1 = -hc * sin(rx) * cos(yw);
      const L = cae,
        vi = u > 1.6 && u < 5.4 ? exp(-((u - 1.6) % 1.5) * 4) : 0, // espasmos en el suelo
        bl = u < 1.5 ? 1 : 0.25; // brazos y piernas sueltos en el aire
      p.b = [0.25 * bl * sin(u * 17), 0.05 * vi * sin(u * 50), 0.2 * bl * cos(u * 13)];
      p.h = [-0.25 * de * L + 0.5 * bl * sin(u * 23), 0.5 * sin(u * 3.1) * L + 0.12 * vi * sin(u * 60), 0.35 * L];
      p.j = 0.6 * L + 0.2 * vi;
      p.L = [-1.6 * bl * abs(sin(u * 14)) - 0.5 * L - 0.3 * vi * sin(u * 44), 0, 0.2 + 1.35 * L];
      p.R = [-1.6 * bl * abs(cos(u * 15)) - 0.4 * L + 0.3 * vi * sin(u * 47), 0, -0.2 - 1.35 * L];
      p.l = p.r = -0.5 * L - 0.6 * bl * abs(sin(u * 19));
      this.sus.x = 0;
      // la cabeza se suelta, sube con el muelle del cuello y vuelve a su sitio
      cab = u < 5.4 ? 0.85 * exp(-u * 1.25) * abs(sin(u * 7.5)) + 0.05 : 0.05 * (1 - re);
      rot = 30;
    }
    if (W && !fijo && !zarpa && !acorrala) {
      // los brazos y la cabeza llegan tarde: muelle con la aceleración del cuerpo
      const C = this.col,
        ac = max(-30, min(30, (v - C.v) / max(dt, 0.004))),
        n = Math.ceil(dt / 0.012),
        h = dt / max(1, n);
      C.v = v;
      for (let i = 0; i < n; i++) {
        C.dx += (ac * 0.5 - 70 * C.x - 4.5 * C.dx) * h;
        C.x += C.dx * h;
        C.dz += (-C.gi * 6 - 70 * C.z - 4.5 * C.dz) * h;
        C.z += C.dz * h;
      }
      const X = max(-0.5, min(0.5, C.x)),
        Z = max(-0.35, min(0.35, C.z));
      p.L[0] += X;
      p.R[0] += X * 0.8;
      p.L[2] += Z;
      p.R[2] += Z;
      p.h[0] -= X * 0.4;
      p.h[2] += Z * 0.5;
      p.l += X * 0.6;
      p.r += X * 0.6;
    }
    if (e === 1 && (this.k !== 'otto' || !this.carne) && cam) {
      // te clava la mirada aunque el cuerpo vaya a otro lado
      const m = Math.atan2(cam.position.x - this.x, cam.position.z - this.z) - this.r,
        g = max(-1, min(1, Math.atan2(sin(m), cos(m))));
      p.h[1] = p.h[1] * 0.3 + (g - p.b[1]) * 0.85;
    }
    if (e === 1 && this.e0 === 0 && u < 0.8) {
      // te ha visto: se echa atrás, abre los brazos y se lanza
      const q = exp(-(((u - 0.2) / 0.15) ** 2)),
        q2 = exp(-(((u - 0.52) / 0.14) ** 2));
      p.b[0] += -0.55 * q + 0.35 * q2;
      p.h[0] += -0.5 * q + 0.25 * q2;
      p.L[2] += 0.7 * q;
      p.R[2] -= 0.7 * q;
      p.L[0] -= 0.8 * q2;
      p.R[0] -= 0.8 * q2;
      p.j = max(p.j, 0.9 * q);
      rot = 24;
    }
    for (const n of ['b', 'h', 'L', 'R']) for (let i = 0; i < 3; i++) this.cur[n][i] = am(this.cur[n][i], p[n][i], rot, dt);
    // en la escena de muerte la cabeza llega tarde: se queda atrás cuando arranca el torso, lo alcanza y se pasa
    const M2 = this.morder,
      acto = M2 && !M2.vive && !M2.elec ? M2.t - M2.pre - 0.85 : -1;
    if (acto > 0) {
      const C = (this.cue ||= { x: [...this.cur.h], v: [0, 0, 0], b: [...this.cur.b] }),
        n = max(1, Math.ceil(dt / 0.012)),
        h = dt / n;
      for (let i = 0; i < 3; i++) {
        C.b[i] = am(C.b[i], p.b[i], 6, dt);
        const q = p.h[i] - (p.b[i] - C.b[i]) * 0.9;
        for (let j = 0; j < n; j++) {
          C.v[i] += (130 * (q - C.x[i]) - 10 * C.v[i]) * h;
          C.x[i] += C.v[i] * h;
        }
        this.cur.h[i] = C.x[i];
      }
    } else this.cue = null;
    this.cur.j = am(this.cur.j, p.j, 14, dt);
    this.cur.l = am(this.cur.l, p.l, rot, dt);
    this.cur.r = am(this.cur.r, p.r, rot, dt);
    // andando o corriendo, el torso se dobla por la cintura y las piernas no lo acompañan; en el resto gira entero
    this.wa = this.morder ? 0 : am(this.wa, W ? 1 : 0, 12, dt);
    const wa = c.uT ? this.wa : 0,
      tb = this.cur.b;
    c.uT?.value.set(tb[0] * wa, tb[1] * wa, tb[2] * wa);
    this.qt.setFromEuler(this.eu.set(tb[0] * wa, tb[1] * wa, tb[2] * wa));
    this.hueso('body', [tb[0] * (1 - wa), tb[1] * (1 - wa), tb[2] * (1 - wa)]);
    this.hueso('head', this.cur.h);
    this.hueso('jaw', [this.cur.j, 0, 0]);
    this.hueso('armL', this.cur.L);
    this.hueso('armR', this.cur.R);
    this.hueso('foreL', [this.cur.l, 0, 0]);
    this.hueso('foreR', [this.cur.r, 0, 0]);
    c.bones.head.position.copy(c.headPos);
    c.bones.head.position.y += cab;
    if (c.cuello) {
      const y0 = c.headPos.y - 0.12;
      c.cuello.position.set(c.headPos.x, y0, c.headPos.z);
      c.cuello.scale.set(1, c.bones.head.position.y + 0.07 - y0, 1);
      c.cuello.quaternion.identity();
      this.dobla(c.cuello);
    }
    this.dobla(c.bones.head);
    for (const [o, p0, q0] of this.torso) {
      o.position.copy(p0);
      if (o.name === 'navidad') o.quaternion.copy(q0);
      this.dobla(o);
    }
    // pies que se clavan: cada uno se queda donde pisó hasta que le toca levantarse, y la rodilla y la cadera se resuelven solas
    let pies = null;
    if (e < 2) {
      const esc = c.root.scale.z || 1,
        fx = sin(this.r),
        fz = cos(this.r),
        X = this.x + ox1,
        Z = this.z + oz1,
        be = 0.64 - 0.24 * co, // qué parte del paso va apoyado
        S = min(0.47, (((2 * PI) / w) * be) / 2 / esc) * an * (acorrala && this.vf < -0.15 ? -1 : acorrala && this.vf < 0.4 ? 0.35 : 1),
        P = (this.pies ||= [{}, {}]);
      this.pisa = 0;
      pies = P.map((q, i) => {
        const ph = (((this.f / (2 * PI) + (i ? 0.75 : 0.25)) % 1) + 1) % 1, // cada pie contra el brazo de su lado
          mala = i ? 1 - (W?.coj || 0) * 0.5 * (1 - 0.6 * co) : 1,
          loc = () => ((q.x - X) * fx + (q.z - Z) * fz) / esc,
          en = (z) => ((q.x = X + fx * z * esc), (q.z = Z + fz * z * esc));
        if (q.x == null || Math.hypot(q.x - X, q.z - Z) > 1.6) en(0);
        let zl,
          sube = 0;
        if (ph < be) {
          if (q.aire) {
            en(S * mala);
            q.aire = false;
            if (an > 0.3) this.pisa = 1 + i;
          }
          zl = loc();
          // parado, el pie vuelve bajo la cadera sin prisa
          if (an < 0.6) en((zl = am(zl, 0, 5 * (1 - an), dt)));
          if (abs(zl) > 0.52) en((zl = 0.52 * Math.sign(zl)));
        } else {
          if (!q.aire) {
            q.aire = true;
            q.z0 = loc();
          }
          const g = (ph - be) / (1 - be),
            su = g * g * (3 - 2 * g);
          zl = q.z0 + (S * mala - q.z0) * su;
          sube = sin(PI * g ** 0.8) * (0.09 + 0.13 * co) * (acorrala ? 0.16 : W?.alza || 1) * an * mala;
          en(zl);
        }
        return [zl, sube];
      });
      // la cadera baja lo justo para que los dos pies lleguen
      const cad = min(...pies.map(([zl, s]) => (s > 0.03 ? 1 : Math.sqrt(max(0.2, 0.735 ** 2 - zl * zl))))) - 0.74;
      y = min(y, cad * esc) - (W ? (W.flex + 0.035 * co) * an * esc : 0); // nunca con las rodillas tiesas
      pies = pies.map(([zl, sb]) => {
        const h = 0.74 + y / esc - sb,
          D = max(0.36, min(0.7395, Math.hypot(zl, h))),
          fi = Math.atan2(zl, h),
          al = Math.acos(max(-1, min(1, (0.33 ** 2 + D * D - 0.41 ** 2) / (0.66 * D)))),
          ro = PI - Math.acos(max(-1, min(1, (0.33 ** 2 + 0.41 ** 2 - D * D) / (2 * 0.33 * 0.41))));
        return [-(fi + al), ro];
      });
    } else {
      this.pies = null;
      this.pisa = 0;
    }
    const A = e === 4 ? (u < 1.5 ? 0.9 : 0) : (W ? W.zan + 0.42 * co : 0.55 + 0.5 * co) * an,
      mala = W ? 1 - W.coj * 0.45 * (1 - 0.5 * co) : 1, // la pierna mala da medio paso y casi no se dobla
      ko = e === 4 ? sv(0.1, 0.6, u) * (1 - sv(5.5, 6.2, u)) : 0;
    c.uL.value.set(
      -s * A - 0.06 - ko * (0.7 + 0.12 * sin(u * 9) * exp(-u)),
      s * A * mala - 0.06 - ko * 0.25,
      max(0, cf) * A * 1.3 + 0.08 + ko * 0.9,
      max(0, -cf) * A * 1.3 * mala + 0.08 + ko * 0.2,
    );
    if (pies) c.uL.value.set(pies[0][0] - rx, pies[1][0] - rx, pies[0][1], pies[1][1]);
    if (acto > 0) {
      // el pie malo se queda clavado atrás mientras el cuerpo avanza, y lo recoge a rastras; el otro pisa a golpes
      const R = (this.rastro ||= { x: this.x, z: this.z }),
        en = sv(0, 0.25, acto),
        pisa = max(0, sin(acto * 7)) ** 2;
      R.x = am(R.x, this.x, 2.5, dt);
      R.z = am(R.z, this.z, 2.5, dt);
      const atras = max(-0.2, min(0.6, ((this.x - R.x) * sin(this.r) + (this.z - R.z) * cos(this.r)) * 1.5));
      c.uL.value.set(-0.06 - 0.45 * pisa * en, -0.06 + (0.3 + 0.18 * sin(acto * 3.5) + atras) * en, 0.08 + 0.7 * pisa * en, 0.08 + 0.1 * en);
    } else this.rastro = null;
    // los ojos de Tiko van hundidos a los lados del morro: cuando te tiene, se le salen de las cuencas
    if (this.k === 'tiko') this.salta(this.morder && !this.morder.vive ? 1 : 0);
    c.root.position.set(this.x + ox1, y, this.z + oz1);
    c.root.rotation.set(rx, this.r + ry, rz);
    if (c.shadow) c.shadow.visible = false;
    c.eyeMat.emissiveIntensity =
      hielo === 1
        ? 0.4
        : e === 4
          ? sin(T * 40) > 0.4 && u < 5.4
            ? 2
            : 0.1
          : sinLuz(this.morder)
            ? 0.05
            : e === 1 || e === 3
              ? 9
              : fijo
                ? 7
                : acorrala || zarpa
                  ? 17
                  : ace
                  ? 5
                  : sin(T * 0.9 + c.seed) > 0.93
                    ? 0.1
                    : 4;
    c.eyeMat.emissive.set(e === 1 || e === 3 || ace || acorrala || zarpa || fijo ? '#ff5a3c' : '#ffffff');
    if (this.carne && this.k === 'otto') {
      // ciego: ojos lechosos y rayados, que laten apenas con el sonar
      c.eyeMat.emissive.set('#c4ccb4');
      c.eyeMat.emissiveIntensity = e === 1 || e === 3 || acorrala || zarpa ? 2.4 : 0.35 + 0.3 * sin(T * 2.2);
    }
    // te ha visto: los ojos se encienden de golpe y tiran un resplandor rojo que se ve desde lejos
    // y mientras caza, el resplandor no se apaga del todo: se le ve venir en lo oscuro
    // en la ronda, brasa fija en los ojos (sin parpadeo) y borde frío en la piel (lo enciende cliente.js)
    this.ronda = !this.morder && (acorrala || zarpa);
    const ala = this.morder ? 0 : e !== 1 ? (this.ronda ? 0.24 : this.brasa && e === 0 ? 0.11 : 0) : max(0.2, this.e0 === 0 && u < 1.1 ? sv(0, 0.08, u) * (1 - sv(0.6, 1.1, u)) : 0);
    if (ala > 0.01 || this.halo) {
      if (!this.halo) {
        this.halo = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: resplandor(),
            color: '#ff2a12',
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            transparent: true,
          }),
        );
        c.root.add(this.halo);
      }
      this.halo.visible = ala > 0.01;
      this.halo.material.opacity = ala * 0.85;
      this.halo.position.set(c.headPos.x, c.headPos.y + 0.12, c.headPos.z + (this.ronda ? 0.55 : 0.35)).sub(CINTURA).applyQuaternion(this.qt).add(CINTURA);
      this.halo.scale.set(2.5 * ala + 0.4, 0.75 * ala + 0.2, 1);
      if (ala > 0.25 && !this.ronda) c.eyeMat.emissiveIntensity = max(c.eyeMat.emissiveIntensity, 26 * ala);
    }
    // pegado a la cara, el brillo no puede comerse el ojo
    if (this.morder) c.eyeMat.emissiveIntensity = this.k === 'otto' ? 0.9 : 1.6;
    if (cerca) this.w.peina(c);
    else if (c.pelos)
      for (const m of c.pelos) {
        m.visible = false;
      }
  }
  salta(k) {
    for (const e of this.c.eyes) {
      e.scale.setScalar(1 + 0.9 * k);
      e.position.set(0, 0.45 * k, 0.55 * k);
    }
  }
  dobla(o) {
    o.position.sub(CINTURA).applyQuaternion(this.qt).add(CINTURA);
    o.quaternion.premultiply(this.qt);
  }
  suelta() {
    const c = this.c;
    this.ronda = false;
    c.uT?.value.set(0, 0, 0);
    for (const [o, p0, q0] of this.torso) {
      o.position.copy(p0);
      o.quaternion.copy(q0);
    }
    c.cuello?.quaternion.identity();
    conAdornos(c, true);
    if (this.k === 'tiko') this.salta(0);
    if (this.halo) {
      this.halo.removeFromParent();
      this.halo.material.dispose();
      this.halo = null;
    }
    c.root.visible = false;
    c.uB.value = 0;
    c.eyeMat.emissive.set('#ffffff');
    c.root.scale.setScalar(1);
    c.root.rotation.set(0, 0, 0);
    c.root.rotation.order = 'XYZ';
    c.root.position.set(0, 0, 0);
    c.bones.head.position.copy(c.headPos);
    c.uL.value.set(0, 0, 0, 0);
    if (c.shadow) c.shadow.visible = true;
    c.cur = c.iner = null;
    this.casa.add(c.root);
  }
}
