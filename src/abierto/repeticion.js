// La mejor caída de la ronda, repetida a cámara lenta antes del podio. No guarda vídeo: guarda lo que mandó el servidor y lo vuelve a dibujar.
const { sin, cos, max, min, atan2, exp, abs, PI } = Math;
const ANTES = 1.1,
  DESPUES = 1.7,
  LENTO = 0.6;
const QUIEN = { bruno: 'Berta', tima: 'Jacinta', otto: 'Vico', tiko: 'Pingo', muneca: 'la muñeca' };
export class Repeticion {
  constructor(C) {
    this.C = C;
    this.borra();
  }
  borra() {
    this.cinta = [];
    this.mejor = null;
    this.va = null;
  }
  // cada mensaje del servidor pasa por aquí
  graba(V, ev) {
    if (V.f === 'anuncio') this.borra();
    if (V.f !== 'ronda') return;
    this.cinta.push({ V, losas: this.C.losas });
    while (this.cinta.length > 2 && this.cinta[0].V.h < V.h - ANTES - DESPUES - 0.6) this.cinta.shift();
    for (const e of ev) this.mira(e, V);
    const m = this.mejor;
    if (m && !m.toma && V.h > m.h + DESPUES) this.corta();
  }
  corta() {
    const m = this.mejor;
    m.toma = this.cinta.filter((c) => c.V.h >= m.h - ANTES - 0.2 && c.V.h <= m.h + DESPUES + 0.2);
  }
  mira(e, V) {
    const n = (p) => (p === this.C.yo ? 'Tú' : this.C.name(p)),
      yo = e.de === this.C.yo;
    let p = 0,
      t = '';
    if (e.type === 'cae') {
      p = e.de && e.de !== e.p ? 9 : 6;
      t = p > 6 ? `${n(e.p)}, al vacío. Gracias a ${yo ? 'ti' : n(e.de)}` : `${n(e.p)}, al vacío`;
    } else if (e.type === 'golpe') {
      p = e.de && e.de !== e.p ? 7 : 5;
      t =
        p > 5
          ? e.p === this.C.yo
            ? `${n(e.de)} te manda por los aires`
            : `${n(e.de)} ${yo ? 'mandas' : 'manda'} a ${n(e.p)} por los aires`
          : e.p === this.C.yo
            ? 'Sales por los aires'
            : `${n(e.p)} sale por los aires`;
    } else if (e.type === 'tumba') {
      p = { espalda: 5.5, granada: 6.5, doble: 6.5, meteoro: 7, gigante: 6 }[e.con] || 4;
      t = `${n(e.p)} ${e.p === this.C.yo ? 'tumbas' : 'tumba'} a ${QUIEN[e.k] || 'un muñeco'}`;
    }
    // a igualdad, la última: es la que se recuerda
    if (!p || p < (this.mejor?.p || 0)) return;
    if (this.mejor && !this.mejor.toma && this.mejor.p === p && V.h - this.mejor.h < 0.4) return;
    this.mejor = { p, t, h: V.h, e, toma: null };
  }
  // al llegar el podio; devuelve si hay algo que enseñar
  empieza() {
    const m = this.mejor,
      C = this.C;
    if (!m || C.V.t < 11) return false;
    if (!m.toma) this.corta();
    if (m.toma.length < 8) return false;
    const buf = {};
    for (const c of m.toma) for (const id in c.V.p) (buf[id] ||= []).push([c.V.h, ...c.V.p[id]]);
    this.va = {
      t: max(m.h - ANTES, m.toma[0].V.h),
      fin: min(m.h + DESPUES, m.toma.at(-1).V.h),
      buf,
      dio: false,
      y: null,
      a: (m.e.a ?? 0) + 2.2,
    };
    C.hud.repite(m.t);
    C.fade = 0;
    this.nuevos();
    return true;
  }
  nuevos() {
    const C = this.C;
    for (const b of Object.values(C.bi)) b.nuevo = true;
    for (const q of Object.values(C.ps)) Object.assign(q, { tum: null, pose: null });
    C.camS = null;
    C.D = null;
    C.koT = 0;
    C.koA = 0;
  }
  acaba() {
    this.va = null;
    this.mejor = null;
    this.C.hud.repite('');
    this.C.fade = 0;
    this.nuevos();
  }
  // un fotograma: se le presta al cliente la toma y luego se le devuelve lo suyo
  frame(dt) {
    const C = this.C,
      R = this.va,
      m = this.mejor,
      d = dt * LENTO;
    R.t += d;
    if (R.t >= R.fin || C.V.f !== 'podio') {
      this.acaba();
      const f = C.trasRep;
      C.trasRep = null;
      if (C.V.f === 'podio') f?.();
      return false;
    }
    const L = m.toma,
      c = L.findLast((q) => q.V.h <= R.t) || L[0],
      real = [C.V, C.losas, C.M.din];
    C.V = c.V;
    C.losas = c.losas;
    C.dinamico();
    if (!R.dio && R.t >= m.h) {
      R.dio = true;
      this.golpe();
    }
    try {
      C.cuadro(d);
    } finally {
      [C.V, C.losas, C.M.din] = real;
    }
    return true;
  }
  golpe() {
    const C = this.C,
      e = this.mejor.e,
      q = C.ps[e.p],
      y = (e.y ?? 0.6) + 0.8;
    if (e.type === 'cae' && q) q.tum = { t: 0, x: e.x, y: e.y, z: e.z, vy: -6, g: 1, r: q.r };
    C.son('palazo', e.x, y, e.z, 1.5);
    C.fx.echa(e.x, y, e.z, 34, { col: ['#ffe27a', '#ffb02a', '#fff'], v: 9, tam: 0.16, luz: 3.4, vida: 0.8, up: 3 });
    C.fx.echa(e.x, y + 0.3, e.z, 9, { col: ['#fff', '#ffe45a'], tipo: 3, v: 6, tam: 0.24, vida: 1.1, luz: 1.5, g: 4 });
    C.giba = 0.6;
  }
  // la cámara gira despacio alrededor de quien cae
  camara(dt) {
    const C = this.C,
      R = this.va,
      e = this.mejor.e,
      o = (e.type === 'tumba' ? C.bi[e.k] : C.ps[e.p]) || e,
      c = C.cam,
      k = 1 - exp(-9 * dt);
    R.y ??= [o.x, max(0, o.y || 0), o.z];
    R.y = [R.y[0] + (o.x - R.y[0]) * k, R.y[1] + (max(-2, o.y || 0) - R.y[1]) * k, R.y[2] + (o.z - R.y[2]) * k];
    const [x, y, z] = R.y;
    if (R.y1 == null) {
      // se busca un lado despejado
      let m = -99;
      const at = C.ps[e.de];
      if (at && e.de !== e.p) R.a = atan2(at.x - x, at.z - z) + PI / 2; // de lado: que se vea quién da y quién recibe
      for (let i = 0; i < 12; i++) {
        const a = R.a + (i * PI) / 6,
          tapa = Object.values(C.ps).filter((q) => {
            const u = (x - q.x) * sin(a) + (z - q.z) * cos(a);
            return q !== o && u > 0.4 && u < 5.6 && abs((x - q.x) * cos(a) - (z - q.z) * sin(a)) < (q.bur?.visible ? 2.4 : 0.8);
          }).length,
          l = C.hueco(x, y + 1.2, z, sin(a), -0.22, cos(a), 5.4) - tapa * 2.5;
        if (l > m + 0.3) ((m = l), (R.y1 = a));
        if (l > 5.2) break;
      }
    }
    for (const q of Object.values(C.ps)) if (q.bur && q !== o) q.bur.visible = false; // la burbuja de otro no tapa la jugada
    R.y1 += dt * 0.42;
    const dist = max(1.8, C.hueco(x, y + 1.2, z, sin(R.y1), -0.22, cos(R.y1), 5));
    R.d = R.d == null ? dist : R.d + (dist - R.d) * (1 - exp(-6 * dt));
    c.position.set(x - sin(R.y1) * R.d, y + 1.2 + 0.22 * R.d, z - cos(R.y1) * R.d);
    const dx = x - c.position.x,
      dz = z - c.position.z,
      dy = y + 0.95 - c.position.y;
    c.rotation.set(atan2(dy, Math.hypot(dx, dz)), atan2(dx, dz) + PI, 0, 'YXZ');
    c.fov = 56;
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    C.giba = max(0, C.giba - dt * 1.9);
  }
}
