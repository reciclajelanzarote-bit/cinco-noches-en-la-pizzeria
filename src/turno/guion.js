// Las reglas del modo historia: el mismo restaurante y las mismas manos, pero con pasos en vez de horas.
import { Turno } from './reglas.js';
import { camino, vista, pisable, choca, sala, HUECOS } from './plano.js';
import { CAPITULOS, NOES } from './relato.js';
const { sin, cos, hypot, atan2, abs, PI, min } = Math;
const giro = (a, b) => atan2(sin(a - b), cos(a - b));
const OCULTAS = { levels: { bruno: 0, tima: 0, otto: 0, tiko: 0 }, night: 1 };
export class Relato extends Turno {
  constructor({ cap = 1, desde = 0, dif = 'normal', seed, notas = [], hitos = [] }) {
    super({ ...OCULTAS, dif, seed });
    const C = (this.C = CAPITULOS[cap - 1]);
    this.cap = cap;
    this.guion = true;
    this.night = [1, 1, 1, 2, 3][cap - 1]; // cuánto aprietan los que persiguen
    this.su.k = null;
    this.ev = [];
    this.enc = [];
    this.cola = [];
    Object.assign(this.p, C.ini);
    this.luz = C.luz ?? true;
    this.apagon = !!C.apagon;
    this.bot = C.peligro ? 1 : 0;
    if (!C.peligro) for (const b of this.suelo) b.hay = false;
    this.notas = C.notas.map(([x, z, t, d], i) => ({ id: `${cap}_${i}`, x, z, t, d, leida: notas.includes(`${cap}_${i}`) }));
    // lo decidido en este capítulo: qué final, si cogió el teléfono. Se guarda con el paso.
    this.hitos = new Set(hitos);
    this.mano = null;
    this.osc = 0;
    for (const b of this.bi) if (C.bi[b.k]) this.posa(b, C.bi[b.k]);
    if (C.peligro && cap === 4)
      this.bi.push({
        k: 'quinto',
        x: -15,
        z: -18,
        r: 0,
        e: 'casa',
        sale: null,
        m: this.f,
        ruta: null,
        i: 0,
        tr: 0,
        ve: 0,
        t: 0,
        vel: 0,
        fijo: false,
        cie: 0,
        can: 0,
      });
    // lo que está a la vista al empezar: todo lo que alguien quitará y nadie ha puesto antes
    this.ob = new Set();
    const puesto = new Set();
    for (const e of this.todos()) {
      for (const o of e.quita || []) if (!puesto.has(o)) this.ob.add(o);
      for (const o of e.pon || []) puesto.add(o);
    }
    // al volver a un punto guardado, lo anterior ya está hecho
    for (let i = 0; i < desde; i++) {
      const p = C.pasos[i];
      this.abre(p);
      if (p.fx === 'tapiada') this.ob.add('muro');
      const L = p.enc || [];
      const hechos = p.una ? [L.find((e) => this.hitos.has(e.elige)) || L[0]] : L.filter((e) => !e.opc);
      for (const e of hechos)
        for (const q of [e, e.lleva, e.da])
          if (q) {
            this.aplica(q);
            if (!q.va && pisable(q.x, q.z, 0.32)) Object.assign(this.p, { x: q.x, z: q.z });
          }
    }
    choca(this.p, 0.32);
    this.ev = [];
    this.entra(desde);
  }
  todos() {
    return this.C.pasos.flatMap((p) => (p.enc || []).flatMap((e) => [e, e.lleva, e.da].filter(Boolean)));
  }
  posa(b, [x, z, r = 0]) {
    Object.assign(b, { x, z, r, pose: true, e: 'casa', sale: null, tm: 2 });
  }
  get p0() {
    return this.C.pasos[this.i];
  }
  get elige() {
    return ['quemar', 'conectar'].find((h) => this.hitos.has(h)) || '';
  }
  // dónde se ha escondido Nela esta vez: se decide una vez, antes de que eche a correr
  sitio(e) {
    return ((this.escon ||= {})[e.k] ||= e.sitios[Math.floor(this.R() * e.sitios.length)]);
  }
  abre(p) {
    for (const k of p.despierta || []) this.suelta(k);
    for (const b of this.bi) if (b.pose) b.e = p.acecha?.includes(b.k) ? 'pose' : 'casa';
  }
  suelta(k) {
    const b = this.bi.find((q) => q.k === k);
    if (b && b.sale == null) Object.assign(b, { pose: false, e: 'casa', sale: this.t });
  }
  entra(i) {
    this.i = i;
    const p = this.p0;
    if (!p) {
      this.enc = [];
      this.result = 'win';
      return this.emit('gana');
    }
    this.abre(p);
    // lo que cambia según lo que se decidió antes
    this.modo = { chiva: p.chiva || 0, eco: 0, ...Object.entries(p.si || {}).find(([h]) => this.hitos.has(h))?.[1] };
    if (this.modo.apagon) this.apagon = true;
    this.tch = 9;
    this.enc = (p.enc || []).map((e) => {
      const q = { ...e, p: 0, h: 0, z0: 0.3 + this.R() * 0.4 };
      if (e.sitios) [q.s, q.x, q.z] = this.sitio(e);
      return q;
    });
    this.sigueles();
    this.habla0 = !p.enc;
    this.desde = this.t;
    this.emit('entra', { p, i });
  }
  // la pantalla avisa de que ha terminado de hablar todo el mundo
  callado() {
    if (this.habla0 && !this.result && this.t > this.desde + 0.2) this.entra(this.i + 1);
  }
  aplica(e) {
    for (const o of e.quita || []) this.ob.delete(o);
    for (const o of e.pon || []) this.ob.add(o);
    for (const k of e.despierta || []) this.suelta(k);
    for (const h of [e.elige, e.hito]) if (h) this.hitos.add(h);
    if (e.fx === 'nace_bruno') this.posa(this.bi[0], [9.4, -15.1, 0]);
    if (e.fx === 'suelta_quinto') this.suelta('quinto');
    if (e.fx === 'rearma') this.apagon = false;
    if (e.fx === 'apagon') this.apagon = true;
    const n = Object.keys(e.pone || {});
    n.forEach((k, i) => this.rodea(k, e.pone[k], i, n.length));
  }
  // los corazones: se coge uno y hay que acertar de quién es
  coge(e) {
    this.aplica(e);
    this.enc.splice(this.enc.indexOf(e), 1);
    this.resto = this.enc;
    this.mano = e;
    this.enc = [e, ...this.resto].map((q) => ({ ...q.da, p: 0, h: 0, z0: 0.5, dur: 0.7, para: true })).sort((a, b) => (a.k < b.k ? -1 : 1));
    this.emit('recoge', { e });
  }
  entrega(e) {
    if (e.k !== this.mano.da.k) {
      this.enc.splice(this.enc.indexOf(e), 1); // descartado
      return this.emit('nones', { di: [NOES[Math.floor(this.R() * NOES.length)]] });
    }
    this.aplica(e);
    this.emit('hace', { e: { ...e } });
    this.emit('hecho', { e });
    this.mano = null;
    this.enc = this.resto;
    if (!this.enc.length) this.entra(this.i + 1);
  }
  vence(e) {
    this.emit('tarde', { di: e.tarde });
    if (e.opc) return this.enc.splice(this.enc.indexOf(e), 1);
    this.enc = [];
    this.entra(this.i + 1);
  }
  cumple(e) {
    if (e.da) return this.coge(e);
    if (e.para) return this.entrega(e);
    const primera = e.lleva;
    this.aplica(e);
    this.emit('hace', { e: { ...e } });
    super.cumple(e);
    if (primera) return;
    if (this.p0.una) this.enc = [];
    if (this.enc.every((q) => q.opc)) {
      for (const q of this.enc.slice()) this.vence(q);
      this.entra(this.i + 1);
    }
  }
  // detrás de la persona, o en corro alrededor
  rodea(k, como, i, n) {
    const p = this.p,
      b = this.bi.find((q) => q.k === k);
    for (const l of como === 'corro' ? [2, 1.8, 2.3, 1.6] : [2.4, 2, 2.8, 1.6])
      for (let j = 0; j < 9; j++) {
        const s = (j % 2 ? 1 : -1) * Math.ceil(j / 2) * 0.22,
          a = como === 'corro' ? p.r + ((i + 0.5) / n) * 2 * PI + s : p.r + PI + s * 1.6,
          x = p.x + sin(a) * l,
          z = p.z + cos(a) * l;
        if (!pisable(x, z, 0.42) || !vista(p.x, p.z, x, z, {}) || this.bi.some((o) => o !== b && hypot(o.x - x, o.z - z) < 0.95)) continue;
        return this.posa(b, [x, z, atan2(p.x - x, p.z - z)]);
      }
  }
  sigueles() {
    for (const e of this.enc)
      if (e.va) {
        const b = this.bi.find((q) => q.k === e.va);
        e.x = b.x;
        e.z = b.z;
      }
  }
  cerca() {
    // con varias cosas al alcance, la más cercana
    if (this.enc.length > 1) {
      const d = (e) => (hypot(e.x - this.p.x, e.z - this.p.z) < 1.45 ? hypot(e.x - this.p.x, e.z - this.p.z) : 9);
      this.enc.sort((a, b) => d(a) - d(b));
    }
    let c = super.cerca();
    if (c && !this.C.peligro && (c.k === 'esc' || c.k === 'bote')) c = null; // nadie se esconde sin motivo
    if (c && c.k !== 'cam' && c.k !== 'puerta') return c;
    const n = this.notas.find((q) => !q.leida && hypot(q.x - this.p.x, q.z - this.p.z) < 1.2);
    if (n) return { k: 'nota', n, t: 'Leer: ' + n.t };
    return c?.k === 'puerta' && this.C.peligro ? c : null;
  }
  pulsa() {
    const c = this.cerca();
    if (c?.k !== 'nota') return super.pulsa();
    c.n.leida = true;
    this.emit('nota', { n: c.n });
  }
  husmea() {}
  paso(dt, I) {
    super.paso(dt, I);
    if (this.result) return;
    for (const e of this.enc) if (e.plazo && !e.p && this.t - this.desde > e.plazo) return void this.vence(e);
    if (this.p0.acecha) {
      // la linterna falla un momento cuando alguno anda cerca, y a oscuras sí se mueven
      this.osc -= dt;
      if (
        this.osc < -16 &&
        this.luz &&
        this.p0.acecha.some((k) => this.bi.some((b) => b.k === k && hypot(b.x - this.p.x, b.z - this.p.z) < 9))
      ) {
        this.osc = 1.1;
        for (const b of this.bi) b.tm = min(b.tm, 0.5);
        this.emit('parpa');
      }
      this.acecha(dt, this.p0.acecha);
    }
    const M = this.modo;
    if ((M.chiva || M.eco) && !this.p.esc && (this.tch -= dt) < 0) {
      this.tch = M.chiva || M.eco;
      const { x, z } = this.p;
      if (M.chiva) {
        this.emit('chiva', { s: sala(x, z) || 'comedor' });
        this.va = { t: this.t + 3.2, x, z };
      } else this.emit('eco', {});
    }
    // avisa de dónde estabas; van hacia allí
    if (this.va && this.t > this.va.t) {
      this.ruido(this.va.x, this.va.z, 26);
      this.va = null;
    }
    // los muñecos parados ocupan sitio
    const p = this.p;
    if (!p.esc)
      for (const b of this.bi) {
        if (!b.pose) continue;
        const d = hypot(p.x - b.x, p.z - b.z);
        if (d >= 0.7 || d < 0.01) continue;
        if (this.cap === 2 || this.cap === 3) {
          // al que te corta el paso se le aparta a empujones; pesa y chirría. Si no cabe recto, de lado
          const r = atan2(b.x - p.x, b.z - p.z);
          for (const g of [0, 0.6, -0.6, 1.2, -1.2]) {
            const x = b.x + sin(r + g) * (0.72 - d),
              z = b.z + cos(r + g) * (0.72 - d);
            if (!pisable(x, z, 0.32)) continue;
            [b.x, b.z] = [x, z];
            break;
          }
          if (this.t > (b.chi || 0)) {
            b.chi = this.t + 1.3;
            this.emit('empuja', { who: b.k, x: b.x, z: b.z });
          }
          continue;
        }
        p.x = b.x + ((p.x - b.x) / d) * 0.7;
        p.z = b.z + ((p.z - b.z) / d) * 0.7;
        choca(p, 0.3, this.door);
      }
    this.sigueles();
  }
  bicho(b, dt, I) {
    if (!b.pose) super.bicho(b, dt, I);
  }
  enPantalla(x, z) {
    if (this.osc > 0) return false;
    const p = this.p,
      d = hypot(x - p.x, z - p.z);
    return d < 1.2 || (d < 24 && abs(giro(atan2(x - p.x, z - p.z), p.r)) < min(1.3, this.campo + 0.2) && vista(p.x, p.z, x, z, this.door));
  }
  // No andan: están en otro sitio cuando vuelves a mirar. Nunca se mueven a la vista ni llegan a tocarte.
  acecha(dt, L) {
    const p = this.p;
    for (const k of L) {
      const b = this.bi.find((q) => q.k === k);
      if (!b?.pose) continue;
      b.fijo = true;
      if (this.enPantalla(b.x, b.z)) continue;
      b.r = atan2(p.x - b.x, p.z - b.z);
      if ((b.tm -= dt) > 0) continue;
      b.tm = 2.5 + this.R() * 3.5;
      const R = camino(b.x, b.z, p.x, p.z);
      if (!R?.length) continue;
      // se camina la ruta hasta donde toque y se busca el último punto que no se ve
      let l = 4 + this.R() * 5,
        x = b.x,
        z = b.z,
        ok = null;
      const vale = () =>
        hypot(x - p.x, z - p.z) > 2.3 &&
        pisable(x, z, 0.45) &&
        !this.enPantalla(x, z) &&
        !HUECOS.some((h) => h.w < 4 && hypot(h.x - x, h.z - z) < 1.3) &&
        !this.bi.some((o) => o !== b && hypot(o.x - x, o.z - z) < 1.1);
      for (const [a, c] of R) {
        let d = hypot(a - x, c - z);
        while (d > 0.01 && l > 0) {
          const s = min(0.4, d, l);
          x += ((a - x) / d) * s;
          z += ((c - z) / d) * s;
          l -= s;
          d -= s;
          if (vale()) ok = [x, z];
          if (s < 0.01) break;
        }
        if (l <= 0) break;
      }
      if (!ok || hypot(ok[0] - b.x, ok[1] - b.z) < 0.8) continue;
      [b.x, b.z] = ok;
      b.r = atan2(p.x - b.x, p.z - b.z);
      this.emit('movido', { who: k, x: b.x, z: b.z });
    }
  }
}
