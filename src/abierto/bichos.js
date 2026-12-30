// Los animatrónicos en el recinto: andan, corren con los brazos por delante, agarran, se tambalean y se desploman.
import * as THREE from 'three';
const { sin, cos, max, min, abs, PI, exp } = Math;
const am = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt));
const sv = (a, b, x) => {
  const t = max(0, min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export const TAM = 1.42;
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
    this.r += Math.atan2(sin(d[3] - this.r), cos(d[3] - this.r)) * k;
    this.v = am(this.v, Math.hypot(this.x - ox, this.z - oz) / max(dt, 1e-3), 9, dt);
    const v = min(this.v, 9),
      t = T + c.seed,
      u = this.t;
    this.f += e === 4 ? (u < 1.5 ? dt * 21 : 0) : v * dt * (v > 4 ? 2.05 : 2.9);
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
      p.b = [0.2 + 0.16 * co, 0.16 * s * an, -0.09 * cf * an];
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
          p.b = [0.3 + 0.42 * co, 0.2 * s * an, 0.06 * res * q];
          p.h = [-0.02 + 0.2 * co + ta * 0.6, tb * 0.5, 0.2 * q + tc * 0.4];
          p.L = [-0.25 - 0.5 * s * an + 0.5 * co, 0, 0.42];
          p.R = [-0.25 + 0.5 * s * an + 0.5 * co, 0, -0.42];
          p.l = p.r = -0.85;
        } else if (this.k === 'tima') {
          // la cabeza descolgada sobre un hombro y un brazo que ya te busca
          p.b = [0.18 + 0.2 * co, 0.3 * q, -0.16 * q];
          p.h = [-0.12 + ta, 0.25 * q + tb * 0.6, -0.72 * q - 0.2 + tc * 0.5];
          p.L = [-1.25 - 0.3 * s * an, 0, 0.12];
          p.R = [0.1 - co * (1.3 - 0.4 * s), 0, -0.1];
          p.l = -0.15;
          p.r = -0.5 - 0.5 * co;
        } else if (this.k === 'otto') {
          // gira la cabeza casi entera sin mover el cuerpo; corriendo abre los brazos como alas
          p.b = [0.08 + 0.3 * co, 0, 0.05 * res];
          p.h = [-0.1 + ta * 0.4, q * (g ? 0.2 : 1.9 * sin(t * 0.55) ** 3) + tb * 0.3, 0.3 * q * sin(t * 0.31)];
          p.L = [-0.2 - 0.6 * co, 0, 0.35 + co * (0.95 + 0.35 * s)];
          p.R = [-0.2 - 0.6 * co, 0, -0.35 - co * (0.95 - 0.35 * s)];
          p.l = p.r = -0.3;
        } else {
          // husmea el suelo, barriendo con el morro; corriendo, la boca abierta y los brazos hacia atrás
          const hu = d[5] === 3 ? 1 : 0.55;
          p.b = [0.34 + 0.3 * hu * q + 0.3 * co, 0.35 * sin(t * 1.3) * hu * q, 0];
          p.h = [0.3 * hu * q - 0.5 * co + ta * 0.4, 0.55 * sin(t * 1.3 + 0.6) * hu * q, tc * 0.3];
          p.L = [0.15 + 0.75 * co + 0.2 * s * an, 0, 0.3];
          p.R = [0.15 + 0.75 * co - 0.2 * s * an, 0, -0.3];
          p.l = p.r = -0.7;
          p.j = max(p.j, 0.3 + 0.6 * co);
        }
        if (fijo) p.j = 0.62;
        y += 0.02 * res * q;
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
    for (const n of ['b', 'h', 'L', 'R']) for (let i = 0; i < 3; i++) this.cur[n][i] = am(this.cur[n][i], p[n][i], rot, dt);
    this.cur.j = am(this.cur.j, p.j, 14, dt);
    this.cur.l = am(this.cur.l, p.l, rot, dt);
    this.cur.r = am(this.cur.r, p.r, rot, dt);
    this.hueso('body', this.cur.b);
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
    }
    const A = e === 4 ? (u < 1.5 ? 0.9 : 0) : (0.55 + 0.5 * co) * an,
      ko = e === 4 ? sv(0.1, 0.6, u) * (1 - sv(5.5, 6.2, u)) : 0;
    c.uL.value.set(
      -s * A - 0.06 - ko * (0.7 + 0.12 * sin(u * 9) * exp(-u)),
      s * A - 0.06 - ko * 0.25,
      max(0, cf) * A * 1.3 + 0.08 + ko * 0.9,
      max(0, -cf) * A * 1.3 + 0.08 + ko * 0.2,
    );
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
      // ciego: ojos blancos sin pupila, que laten en azul con el sonar
      if (this.mapa === undefined) {
        this.mapa = [c.eyeMat.map, c.eyeMat.emissiveMap];
        c.eyeMat.map = c.eyeMat.emissiveMap = null;
        c.eyeMat.needsUpdate = true;
      }
      c.eyeMat.emissive.set('#8fe9ff');
      c.eyeMat.emissiveIntensity = e === 1 || e === 3 ? 2.2 : 0.45 + 0.3 * sin(T * 2.2);
    }
    if (cerca) this.w.peina(c);
    else if (c.pelos)
      for (const m of c.pelos) {
        m.visible = false;
      }
  }
  suelta() {
    const c = this.c;
    c.root.visible = false;
    c.uB.value = 0;
    c.eyeMat.emissive.set('#ffffff');
    if (this.mapa) {
      [c.eyeMat.map, c.eyeMat.emissiveMap] = this.mapa;
      c.eyeMat.needsUpdate = true;
    }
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
