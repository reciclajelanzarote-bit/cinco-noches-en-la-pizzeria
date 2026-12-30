// Física de las extremidades: manos, pies y cabeza van sueltos con muelles y arrastran lo que hace el cuerpo.
// De pie apenas se nota (los brazos llegan un poco tarde); en una caída manda la inercia y el peso.
const { max, min, hypot, sin, cos, exp } = Math;
const P = ['hL', 'hR', 'fL', 'fR', 'hd'];
const PESO = { hL: 1, hR: 0.92, fL: 0.62, fR: 0.7, hd: 0.8 }; // cada lado distinto: así nunca cae simétrico
const TOPE = { hL: 0.42, hR: 0.42, fL: 0.3, fR: 0.3, hd: 0.7 };
export class Flojo {
  constructor() {
    this.k = 0;
    this.v = [0, 0, 0];
    this.a = [0, 0, 0];
    this.o = Object.fromEntries(P.map((n) => [n, { x: 0, y: 0, z: 0, a: 0, b: 0, c: 0 }]));
  }
  // p: postura; x,y,z,r: dónde está el cuerpo; s: 0 firme, 1 como un trapo
  paso(p, x, y, z, r, s, dt) {
    if (!(dt > 0)) return this.pone(p);
    dt = min(dt, 0.05);
    const u = this.u;
    this.u = [x, y, z];
    // un salto de sitio (reaparecer, teletransporte) no es un golpe
    if (!u || hypot(x - u[0], y - u[1], z - u[2]) > 2.5) return this.pone(p);
    this.k += (s - this.k) * (1 - exp(-(s > this.k ? 26 : 5) * dt));
    const k = this.k,
      w = 1 - exp(-20 * dt);
    [x, y, z].forEach((q, i) => {
      const v = this.v[i] + ((q - u[i]) / dt - this.v[i]) * w;
      this.a[i] = max(-60, min(60, (v - this.v[i]) / dt));
      this.v[i] = v;
    });
    const [ax, ay, az] = this.a,
      // del mundo al cuerpo
      lx = ax * cos(r) - az * sin(r),
      lz = ax * sin(r) + az * cos(r),
      R = 300 - 262 * k, // muelle
      D = 27 - 22.5 * k, // freno
      F = 0.1 + 0.85 * k,
      n = max(1, Math.ceil(dt / 0.012)),
      h = dt / n;
    for (const q of P) {
      const o = this.o[q],
        m = F * PESO[q];
      for (let i = 0; i < n; i++) {
        o.a += (-lx * m - R * o.x - D * o.a) * h;
        o.b += (-ay * m - 4.2 * k * m - R * o.y - D * o.b) * h;
        o.c += (-lz * m - R * o.z - D * o.c) * h;
        o.x += o.a * h;
        o.y += o.b * h;
        o.z += o.c * h;
        const l = hypot(o.x, o.y, o.z),
          t = TOPE[q];
        // la articulación no da más: rebota en su tope
        if (l > t) {
          const e = t / l,
            j = (o.a * o.x + o.b * o.y + o.c * o.z) / (l * l);
          if (j > 0) ((o.a -= 1.35 * j * o.x), (o.b -= 1.35 * j * o.y), (o.c -= 1.35 * j * o.z));
          ((o.x *= e), (o.y *= e), (o.z *= e));
        }
      }
    }
    return this.pone(p);
  }
  pone(p) {
    const o = { ...p };
    for (const q of P) {
      const d = this.o[q],
        a = p[q];
      if (q === 'hd') o.hd = [a[0] + d.z * 1.5, a[1] + d.x * 0.5, a[2] - d.x * 1.3];
      else {
        const pie = q[0] === 'f';
        // los pies plantados no resbalan: solo se sueltan cuando el cuerpo se suelta
        const m = pie ? min(1, this.k * 1.4) : 1;
        o[q] = [a[0] + d.x * m, pie && !p.g.some((v) => v) ? max(a[1], a[1] + d.y * m) : a[1] + d.y * m, a[2] + d.z * m, ...a.slice(3)];
      }
    }
    return o;
  }
}
