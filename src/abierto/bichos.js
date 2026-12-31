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
      fijo = d[5] === 2; // lo están mirando: ni respira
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
    this.x += (d[1] - this.x) * k;
    this.z += (d[2] - this.z) * k;
    this.r += Math.atan2(sin(d[3] - this.r), cos(d[3] - this.r)) * (this.carne && e < 2 ? 1 - exp(-(e ? 10 : 6) * dt) : k); // pesa: gira con inercia
    this.v = am(this.v, Math.hypot(this.x - ox, this.z - oz) / max(dt, 1e-3), 9, dt);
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
      co = this.carne ? sv(2.3, 3.4, v) : sv(3.5, 6, v);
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
        ve = this.carne && !g && !fijo && abs(fr) < 1.9 ? sv(12, 7, Math.hypot(lx, lz)) * (1 - 0.6 * an) : 0;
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
          // te levanta y te da dos cabezazos antes de cerrar la boca
          const g = exp(-(((m - 0.75) / 0.11) ** 2)) + exp(-(((m - 1.35) / 0.11) ** 2)),
            c0 = exp(-(((m - 0.52) / 0.12) ** 2)) + exp(-(((m - 1.12) / 0.12) ** 2));
          p.b[0] += 0.34 * g - 0.34 * c0;
          p.h[0] += 0.3 * g - 0.4 * c0;
          p.j = 0.5 + 0.55 * c0 - 0.4 * g + 0.5 * sv(1.6, 1.8, m);
        } else if (this.k === 'tima') {
          // primero solo te mira con la cabeza tumbada, temblando; luego se le endereza de golpe y muerde muy rápido
          const q = 1 - a;
          p.b = [0.1 * a + 0.06 * sin(m * 31) * a, 0.1 * sin(m * 23) * a, 0];
          p.h = [0.1 * a, 0.04 * sin(tie * 47) * q + 0.16 * sin(m * 27) * a, 1.15 * q + 0.22 * sin(m * 19) * a];
          p.j = 0.12 * q + a * (0.45 + 0.5 * sin(m * 34));
          p.l = p.r = -1 * q + 0.5 * a * sin(m * 40);
          const m2 = 0.25 * sin(m * 30) * a;
          p.L = [-0.5 * q - (2.1 + m2) * a, 0, 0.1 - 0.35 * a];
          p.R = [-0.5 * q - (2.1 - m2) * a, 0, -0.1 + 0.35 * a];
        } else if (this.k === 'otto') {
          // está de espaldas y la cabeza da la vuelta entera, como un búho
          const g = 1 - sv(-0.42, 0, m) ** 2,
            pi = max(0, sin(m * 11)) ** 6 * a;
          p.b = [0.12 * a + 0.3 * pi, 0, 0];
          p.h = [-0.1 * a + 0.35 * pi, 3.05 * g, 0.5 * sin(min(1, max(0, m / 0.5)) * PI) + 0.3 * a * sin(m * 2.4)];
          p.j = 0.08 + a * (0.85 - 0.7 * pi);
          p.L = [-1.9 * a - 0.3 * pi, 0, 0.5 * a];
          p.R = [-1.9 * a - 0.3 * pi, 0, -0.5 * a];
        } else if (this.k === 'tiko') {
          // sube del suelo con la boca abierta y se te cierra encima
          y -= 1.5 * (1 - sv(-0.12, 0.16, m));
          p.b = [0.1 * z * a, 0.22 * sin(m * 13) * a, 0.05 * z];
          p.h = [-0.42 * (1 - sv(0.1, 0.5, m)) + 0.12 * z * a, 0.14 * sin(m * 13 - 0.6) * a, 0.1 * sin(m * 8)];
          p.j = 1.15 - 0.75 * exp(-(((m - 0.95) / 0.1) ** 2)) - 0.75 * exp(-(((m - 1.6) / 0.1) ** 2));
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
          // en vilo, tomar impulso, lanzar; bramar con los brazos abiertos; y cargar con los cuernos por delante
          const al = 1 - sv(0.95, 1.1, n),
            im = pul(0.92, 0.12),
            ti = sv(1.0, 1.16, n) * (1 - sv(1.32, 1.5, n)),
            br = sv(1.32, 1.5, n) * (1 - sv(1.68, 1.8, n)),
            co = sv(1.68, 1.8, n),
            zu = sin(n * 5.4);
          pon(
            [-0.14 * al - 0.3 * im + 0.5 * ti - 0.3 * br + 0.62 * co, 0.3 * zu * al, 0.14 * zu * al],
            [0.1 * al + 0.25 * ti - 0.45 * br + 0.12 * co, 0.25 * sin(n * 19) * br, -0.2 * zu * al + te],
            0.3 + 0.35 * al + 0.95 * br + 0.45 * co,
            [-2.1 * al - 0.5 * im - 1.2 * ti - 0.75 * br - (0.9 + 0.5 * sin(n * 20)) * co, 0, -0.3 * al + 0.95 * br],
            [-2.1 * al - 0.5 * im - 1.2 * ti - 0.75 * br - (0.9 - 0.5 * sin(n * 20)) * co, 0, 0.3 * al - 0.95 * br],
            -0.75 * al - 0.9 * br - 0.6 * co,
            -0.75 * al - 0.9 * br - 0.6 * co,
          );
        } else if (this.k === 'tima') {
          const mi = sv(0.35, 0.5, n) * (1 - sv(1.0, 1.1, n)),
            bo = pul(1.1, 0.08) + pul(1.38, 0.08) + pul(1.68, 0.08),
            mu = pul(1.22, 0.06) + pul(1.5, 0.06) + pul(1.8, 0.07),
            su = sv(2.08, 2.2, n);
          pon(
            [-0.25 * bo + 0.34 * mu + 0.1 * su, 0.3 * sin(n * 21) * sv(1.1, 1.2, n) * (1 - su), te],
            [-0.5 * bo + 0.5 * mu, 0.35 * sin(n * 2.6) * mi, 0.85 * mi * sin(n * 6.5) + 0.35 * sin(n * 17) * mu - 0.6 * su],
            0.1 + 0.12 * abs(sin(n * 26)) * mi + 1.15 * bo - 0.1 * mu + 0.5 * su,
            [-2.7 + 1.5 * su, 0, -0.2 + 1.0 * su],
            [-2.7 + 1.5 * su, 0, 0.2 - 1.0 * su],
            -0.4 - 0.5 * mu,
            -0.4 - 0.5 * mu,
          );
        } else if (this.k === 'otto') {
          const t1 = sv(0, 0.07, n),
            t2 = sv(0.55, 0.62, n),
            t3 = sv(1.15, 1.21, n),
            ca = sv(1.6, 2.1, n),
            ti = pul(-0.02, 0.06) + pul(0.5, 0.08) + pul(1.09, 0.09); // toma impulso antes de cada tirón
          pon(
            [0.1 + 0.3 * ca, 0.3 * (t1 - t2 + t3) - 0.25 * ti, 0.18 * (t2 - t1 - t3)],
            [0.12 - 0.35 * ti + 0.1 * ca, 0.3 * sin(n * 3) - (M.rem?.cu || 0), 0.75 * t1 - 1.55 * t2 + 1.9 * t3 - 0.7 * ca + te],
            0.15 + 0.8 * ti + 0.25 * abs(sin(n * 31)) * (1 - ca) + 0.8 * ca,
            [-1.75 - 0.7 * (t1 - t2 + t3), 0, 0.16 + 0.3 * ti],
            [-1.75 + 0.7 * (t1 - t2 + t3), 0, -0.16 - 0.3 * ti],
            -0.7 - 0.5 * ti,
            -0.7 - 0.5 * ti,
          );
        } else if (this.k === 'tiko') {
          const ar = sv(0.3, 0.45, n) * (1 - sv(1.65, 1.8, n)),
            ab = sv(1.6, 1.85, n),
            ci = sv(1.95, 2.04, n),
            pa = max(0, sin(n * 8));
          pon(
            [0.3 * ar - 0.2 * pa * ar + 0.12 * ab + 0.2 * ci, 0.3 * sin(n * 8) * ar, 0.3 * sin(n * 8 + 1) * ar],
            [0.42 * ar - 0.12 * ab + 0.2 * ci, 0.5 * sin(n * 16) * ar * (0.4 + pa), 0.45 * sin(n * 8) * ar],
            0.25 + 0.35 * ar * (1 - pa) + 1.05 * ab - 0.9 * ci + 0.25 * ci * abs(sin(n * 14)),
            [-1.5 * ar - 0.6 * pa * ar - 2.2 * ab, 0, 0.1 + 0.5 * ab - 0.5 * ci],
            [-0.6 + 0.8 * sin(n * 8) * ar - 1.6 * ab, 0, -0.2 - 0.5 * ab + 0.5 * ci],
            -0.9 * pa * ar - 0.3,
            -0.5,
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
    if (W && !fijo) {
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
        S = min(0.47, (((2 * PI) / w) * be) / 2 / esc) * an,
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
          sube = sin(PI * g ** 0.8) * (0.09 + 0.13 * co) * (W?.alza || 1) * an * mala;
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
                : ace
                  ? 5
                  : sin(T * 0.9 + c.seed) > 0.93
                    ? 0.1
                    : 4;
    c.eyeMat.emissive.set(e === 1 || e === 3 || ace || fijo ? '#ff5a3c' : '#ffffff');
    if (this.carne && this.k === 'otto') {
      // ciego: ojos lechosos y rayados, que laten apenas con el sonar
      c.eyeMat.emissive.set('#c4ccb4');
      c.eyeMat.emissiveIntensity = e === 1 || e === 3 ? 2.4 : 0.35 + 0.3 * sin(T * 2.2);
    }
    // te ha visto: los ojos se encienden de golpe y tiran un resplandor rojo que se ve desde lejos
    // y mientras caza, el resplandor no se apaga del todo: se le ve venir en lo oscuro
    const ala = this.morder ? 0 : e !== 1 ? (this.carne && e === 0 ? 0.11 : 0) : max(0.2, this.e0 === 0 && u < 1.1 ? sv(0, 0.08, u) * (1 - sv(0.6, 1.1, u)) : 0);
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
      this.halo.position.set(c.headPos.x, c.headPos.y + 0.12, c.headPos.z + 0.35).sub(CINTURA).applyQuaternion(this.qt).add(CINTURA);
      this.halo.scale.set(2.5 * ala + 0.4, 0.75 * ala + 0.2, 1);
      if (ala > 0.25) c.eyeMat.emissiveIntensity = max(c.eyeMat.emissiveIntensity, 26 * ala);
    }
    // pegado a la cara, el brillo no puede comerse el ojo
    if (this.morder) c.eyeMat.emissiveIntensity = this.k === 'otto' ? 0.9 : 1.6;
    if (cerca) this.w.peina(c);
    else if (c.pelos)
      for (const m of c.pelos) {
        m.visible = false;
      }
  }
  dobla(o) {
    o.position.sub(CINTURA).applyQuaternion(this.qt).add(CINTURA);
    o.quaternion.premultiply(this.qt);
  }
  suelta() {
    const c = this.c;
    c.uT?.value.set(0, 0, 0);
    for (const [o, p0, q0] of this.torso) {
      o.position.copy(p0);
      o.quaternion.copy(q0);
    }
    c.cuello?.quaternion.identity();
    conAdornos(c, true);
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
