// Los juegos para tres. Corren en el servidor de la sala: cada pantalla recibe solo lo que su papel puede saber.
// Cada juego: input(quién, mensaje), tick(dt), view(quién), bot(quién, dt) y result cuando acaba.
import { Night, CAMS, KINDS, ADJACENT, HOURS, LURE_COOLDOWN, seededRng } from '../engine.js';

export const ROOMS = CAMS.map((c) => c.room);
export const ROOM_NAME = Object.fromEntries(CAMS.map((c) => [c.room, c.name]));
const W3 = ['bruno', 'tima', 'otto'];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  r1 = (v) => Math.round(v * 10) / 10,
  r2 = (v) => Math.round(v * 100) / 100;
// Mapa para quien anda de sala en sala (en los dos sentidos)
export const LINKS = {
  stage: ['dining'],
  dining: ['stage', 'reef', 'hallL', 'hallR', 'kitchen'],
  reef: ['dining', 'hallL'],
  hallL: ['dining', 'reef', 'cornerL'],
  cornerL: ['hallL'],
  hallR: ['dining', 'kitchen'],
  kitchen: ['dining', 'hallR'],
};
const TO_DOOR = { hallL: 'DL', cornerL: 'DL', hallR: 'DR' };
const FROM_DOOR = { DL: 'hallL', DR: 'hallR' };

class Juego {
  constructor({ ids, names = {}, rng = Math.random, round = 0, opts = {} }) {
    this.ids = [...ids];
    this.names = names;
    this.rng = rng;
    this.round = round;
    this.opts = opts;
    this.time = 0;
    this.result = null;
    this.ev = Object.fromEntries(ids.map((i) => [i, []]));
    this.think = Object.fromEntries(ids.map((i) => [i, 1 + rng()]));
    this.mem = Object.fromEntries(ids.map((i) => [i, {}]));
  }
  between(a, b) {
    return a + this.rng() * (b - a);
  }
  pick(a) {
    return a[Math.floor(this.rng() * a.length)];
  }
  shuffle(a) {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  others(p) {
    return this.ids.filter((i) => i !== p);
  }
  emit(to, type, data = {}) {
    for (const p of to ? [].concat(to) : this.ids) this.ev[p]?.push({ type, ...data });
  }
  take(p) {
    const e = this.ev[p];
    this.ev[p] = [];
    return e;
  }
  name(p) {
    return this.names[p] || p;
  }
  end(winners, text, extra = {}) {
    if (!this.result) this.result = { winners, text, ...extra };
  }
  ready(p, dt, every) {
    if ((this.think[p] -= dt) > 0) return false;
    this.think[p] = every * (0.8 + this.rng() * 0.4);
    return true;
  }
  pre() {} // elecciones antes de empezar
}
// Lo que necesita la pantalla de la oficina. Quien no se ve, no se envía.
function snap(g, { camOpen = false, cam = 0, can, hideP = false, extra = {} }) {
  const room = camOpen ? CAMS[cam].room : null,
    c = {};
  for (const k of KINDS) {
    const q = g.c[k],
      seen = q.at === room || q.at === 'DL' || q.at === 'DR' || (k === 'tiko' && q.at === 'hallL');
    c[k] = seen
      ? { at: q.at, wait: r2(q.wait || 0), stage: q.stage || 0, run: r2(q.run || 0), hits: q.hits || 0 }
      : { at: '?', wait: 9, stage: 0, run: 9, hits: 0 };
  }
  return {
    time: r1(g.time),
    hour: g.hour,
    length: g.length,
    power: r1(g.power),
    hideP,
    door: { ...g.door },
    light: { ...g.light },
    camOpen,
    cam,
    c,
    levels: g.levels,
    lureCd: r1(g.lureCd),
    lures: g.lures,
    blackout: g.blackout ? { stage: g.blackout.stage } : null,
    heat: g.heat || { L: 0, R: 0 },
    jam: g.jam || { L: 0, R: 0 },
    fault: g.fault || null,
    can,
    ...extra,
  };
}

// ---------- 1. Un guardia contra dos muñecos ----------
export const POWERS = {
  bruno: ['Cornada', 'Golpea la puerta cerrada y le quita un 7 % de energía.', 15],
  tiko: ['Mordisco al cable', 'Apaga la cámara que esté mirando durante 6 segundos.', 16],
  tima: ['Timple mudo', 'Durante 8 segundos andas sin ruido y el señuelo no te afecta.', 18],
  otto: ['Ojos fijos', 'Funde las luces de los pasillos durante 6 segundos.', 18],
};
const WIND = 4; // lo que tarda un muñeco en poder entrar
class Caza extends Juego {
  constructor(o) {
    super(o);
    const n = this.ids.length;
    this.guard = this.ids[this.round % n];
    this.hunt = this.others(this.guard);
    this.who = {};
    this.hunt.forEach((p, i) => {
      this.who[p] = ['bruno', 'tiko'][i];
    });
    Object.assign(this, {
      power: 100,
      door: { L: false, R: false },
      light: { L: false, R: false },
      camOpen: false,
      cam: 0,
      lureCd: 0,
      lures: 0,
      hour: 0,
      length: 150,
      blackout: null,
      dark: 0,
      cut: 0,
      levels: Object.fromEntries(KINDS.map((k) => [k, 0])),
    });
    this.build();
  }
  build() {
    this.c = Object.fromEntries(KINDS.map((k) => [k, { at: 'fuera' }]));
    this.h = {};
    for (const p of this.hunt) {
      const k = this.who[p];
      this.h[p] = { at: k === 'tiko' ? 'reef' : 'stage', cd: 7, pow: 14, door: 0, lit: 0, mute: 0 };
      this.levels[k] = 10;
      this.place(p);
    }
  }
  place(p) {
    const h = this.h[p],
      k = this.who[p];
    this.c[k] = { at: h.at, wait: h.door ? Math.max(0, WIND - h.door) : 3, stage: 0, run: 9 };
  }
  pre(p, m) {
    if (m.a === 'pj' && this.who[p] && POWERS[m.k] && !Object.values(this.who).includes(m.k)) {
      this.levels[this.who[p]] = 0;
      this.who[p] = m.k;
      this.build();
    }
  }
  atDoor(s) {
    return this.hunt.find((p) => this.h[p].at === 'D' + s);
  }
  get usage() {
    return this.blackout ? 0 : +this.door.L + +this.door.R + +this.light.L + +this.light.R + +this.camOpen;
  }
  get fault() {
    return this.cut > 0 ? { cam: this.cutCam, fix: 0 } : null;
  }
  seen(p) {
    return this.camOpen && !(this.cut > 0 && this.cutCam === this.cam) && CAMS[this.cam].room === this.h[p].at;
  }
  input(p, m) {
    if (this.result) return;
    if (p === this.guard) {
      if (this.blackout) return;
      const s = m.s === 'R' ? 'R' : 'L';
      if (m.a === 'door') {
        this.door[s] = !this.door[s];
        this.emit(null, 'door', { side: s, closed: this.door[s] });
      } else if (m.a === 'light') {
        if (this.dark > 0) return this.emit(p, 'stuck', { side: s, luz: 1 });
        const on = !this.light[s];
        this.light = { L: false, R: false, [s]: on };
        this.emit(p, 'light', { side: s, on });
        const w = this.atDoor(s);
        if (on && w) {
          this.emit(p, 'reveal', { side: s, who: this.who[w] });
          this.emit(w, 'visto');
        }
      } else if (m.a === 'cam' && !!m.on !== this.camOpen) {
        this.camOpen = !!m.on;
        if (m.on) this.light = { L: false, R: false };
        this.emit(p, 'monitor', { open: this.camOpen });
      } else if (m.a === 'pick' && CAMS[m.i]) {
        this.cam = m.i;
        this.emit(p, 'cam', { i: m.i });
      } else if (m.a === 'lure' && this.camOpen && !this.fault && this.lureCd <= 0) {
        const room = CAMS[this.cam].room,
          mv = [];
        this.lureCd = LURE_COOLDOWN + 2;
        this.power = Math.max(0.1, this.power - 1.5);
        for (const q of this.hunt) {
          const h = this.h[q];
          if (h.mute <= 0 && (LINKS[room].includes(h.at) || TO_DOOR[room] === h.at)) {
            this.go(q, room, 5);
            this.emit(q, 'arrastrado', { room });
            mv.push(this.who[q]);
          }
        }
        this.emit(p, 'lure', { room, moved: mv });
      }
      return;
    }
    const h = this.h[p];
    if (!h) return;
    if (m.a === 'go' && h.cd <= 0) {
      const ok = h.at[0] === 'D' && h.at.length === 2 ? [FROM_DOOR[h.at]] : [...LINKS[h.at], ...(TO_DOOR[h.at] ? [TO_DOOR[h.at]] : [])];
      if (!ok.includes(m.r)) return;
      if (m.r.length === 2 && this.atDoor(m.r[1])) return this.emit(p, 'ocupada');
      this.go(p, m.r, this.who[p] === 'tiko' ? 5 : 5.6);
    } else if (m.a === 'in' && h.at.length === 2 && h.door >= WIND && !this.door[h.at[1]]) {
      this.emit(null, 'attack', { who: this.who[p] });
      this.end(this.hunt, `${this.name(p)} ha entrado por la puerta ${h.at[1] === 'L' ? 'izquierda' : 'derecha'}.`, {
        by: this.who[p],
        scare: [this.guard],
      });
    } else if (m.a === 'pow' && h.pow <= 0) {
      const k = this.who[p];
      if (k === 'bruno') {
        if (h.at.length !== 2 || !this.door[h.at[1]]) return this.emit(p, 'no', { txt: 'Necesitas una puerta cerrada delante.' });
        this.power = Math.max(0.1, this.power - 7);
        this.emit(this.guard, 'bang', { drain: 7, side: h.at[1] });
      } else if (k === 'tiko') {
        this.cut = 6;
        this.cutCam = this.cam;
        this.emit(this.guard, 'fault', { cam: this.cam });
      } else if (k === 'tima') h.mute = 8;
      else {
        this.dark = 6;
        this.light = { L: false, R: false };
        this.emit(this.guard, 'fundido');
      }
      h.pow = POWERS[k][2];
      this.emit(p, 'poder', { k });
    }
  }
  go(p, to, cd) {
    const h = this.h[p],
      k = this.who[p],
      from = h.at;
    h.at = to;
    h.cd = cd;
    h.door = h.lit = 0;
    this.place(p);
    this.emit(this.hunt, 'mueve', { p, to });
    if (h.mute > 0) return;
    const seen = this.camOpen && [from, to].includes(CAMS[this.cam].room);
    if (to.length === 2 || from.length === 2 || seen) this.emit(this.guard, 'move', { who: k, from, to });
  }
  tick(dt) {
    if (this.result) return;
    this.time += dt;
    const h6 = Math.min(6, Math.floor(this.time / (this.length / 6)));
    if (h6 !== this.hour) {
      this.hour = h6;
      if (h6 >= 6) return this.end([this.guard], `Son las 6. ${this.name(this.guard)} ha aguantado.`);
      this.emit(null, 'hour', { hour: h6 });
    }
    this.lureCd = Math.max(0, this.lureCd - dt);
    if (this.cut > 0 && (this.cut -= dt) <= 0) this.emit(this.guard, 'fixed', { cam: this.cutCam });
    this.dark = Math.max(0, this.dark - dt);
    if (!this.blackout) {
      this.power -= (0.15 + this.usage * 0.2) * dt;
      if (this.power <= 0) {
        this.power = 0;
        this.door = { L: false, R: false };
        this.light = { L: false, R: false };
        this.camOpen = false;
        this.blackout = { stage: 0 };
        this.emit(null, 'blackout');
      }
    }
    for (const p of this.hunt) {
      const h = this.h[p];
      h.cd = Math.max(0, h.cd - dt * (this.seen(p) ? 0.4 : 1));
      h.pow = Math.max(0, h.pow - dt);
      h.mute = Math.max(0, h.mute - dt);
      if (h.at.length === 2) {
        h.door += dt;
        const s = h.at[1],
          shut = this.door[s];
        h.lit = shut && this.light[s] ? h.lit + dt : 0;
        if (h.lit > 1 || (shut && h.door > 13)) {
          this.emit(p, 'fuera');
          this.go(p, 'stage', 6);
        }
      }
      this.place(p);
    }
  }
  view(p) {
    const base = { rol: p === this.guard ? 'guardia' : 'muneco', guard: this.guard, who: this.who };
    if (p === this.guard)
      return { ...base, noche: snap(this, { camOpen: this.camOpen, cam: this.cam, can: { door: 1, light: 1, cam: 1, lure: 1 } }) };
    const h = this.h[p];
    return {
      ...base,
      yo: this.who[p],
      h: {
        at: h.at,
        cd: r1(h.cd),
        pow: r1(h.pow),
        mute: r1(h.mute),
        door: r2(Math.min(1, h.door / WIND)),
        seen: this.seen(p),
        shut: h.at.length === 2 ? this.door[h.at[1]] : null,
        lit: h.at.length === 2 && this.light[h.at[1]],
      },
      socio: this.hunt.filter((q) => q !== p).map((q) => ({ p: q, k: this.who[q], at: this.h[q].at })),
      hour: this.hour,
      quedan: Math.ceil(this.length - this.time),
      power: Math.ceil(this.power),
      apagon: !!this.blackout,
    };
  }
  bot(p, dt) {
    const M = this.mem[p];
    if (p === this.guard) {
      for (const s of ['L', 'R']) {
        const w = this.atDoor(s);
        if (!w) {
          M[s] = null;
          continue;
        }
        if (M[s] === null || M[s] === undefined) M[s] = this.rng() < 0.9 ? 0.7 + this.rng() * 1.1 : 99;
        M[s] -= dt;
        if (M[s] <= 0 && M[s] > -1) {
          M[s] = -2;
          if (!this.door[s]) this.input(p, { a: 'door', s });
          if (!this.light[s]) this.input(p, { a: 'light', s });
        }
      } // oye los pasos y reacciona
      if (!this.ready(p, dt, 0.55)) return;
      M.i = ((M.i || 0) + 1) % 7;
      const s = M.i < 3 ? 'L' : 'R',
        w = this.atDoor(s);
      if (M.i === 6) {
        this.input(p, { a: 'cam', on: true });
        return this.input(p, { a: 'pick', i: Math.floor(this.rng() * 7) });
      }
      if (this.camOpen) this.input(p, { a: 'cam', on: false });
      if (M.i % 3 === 0) {
        if (!this.light[s]) this.input(p, { a: 'light', s });
      } else if (M.i % 3 === 1) {
        if (w && !this.door[s] && this.rng() < 0.85) this.input(p, { a: 'door', s });
        else if (!w && this.door[s]) this.input(p, { a: 'door', s });
      } else if (this.light[s] && !(w && this.door[s])) this.input(p, { a: 'light', s });
      return;
    }
    if (!this.ready(p, dt, 0.7)) return;
    const h = this.h[p],
      k = this.who[p];
    if (h.pow <= 0 && (k !== 'bruno' || (h.at.length === 2 && this.door[h.at[1]]))) this.input(p, { a: 'pow' });
    if (h.at.length === 2) {
      this.input(p, { a: 'in' });
      return;
    }
    if (h.cd > 0) return;
    const goal =
      k === 'bruno' || k === 'otto'
        ? { stage: 'dining', dining: 'hallR', kitchen: 'hallR', hallR: 'DR', hallL: 'cornerL', cornerL: 'DL', reef: 'dining' }
        : {
            stage: 'dining',
            dining: 'hallL',
            reef: 'hallL',
            hallL: this.rng() < 0.5 ? 'DL' : 'cornerL',
            cornerL: 'DL',
            kitchen: 'dining',
            hallR: 'DR',
          };
    this.input(p, { a: 'go', r: goal[h.at] });
  }
}

// ---------- Oficina compartida: varias personas en la misma noche ----------
class NocheComun extends Night {
  constructor(o) {
    super(o);
    this.eyes = {};
  } // eyes[jugador] = cámara abierta o null
  watching(room) {
    return Object.entries(this.eyes).some(([p, i]) => i !== null && !this.blind?.(p, i) && CAMS[i].room === room);
  }
  get cams() {
    return Object.values(this.eyes).filter((i) => i !== null).length;
  }
  get usage() {
    return this.blackout ? 0 : +this.door.L + +this.door.R + +this.light.L + +this.light.R + Math.min(1, this.cams);
  }
  lureAt(i) {
    this.camOpen = true;
    this.cam = i;
    const f = this.fault;
    this.fault = null;
    const ok = this.lure();
    this.camOpen = false;
    this.fault = f;
    return ok;
  }
}
const SYM = 4,
  seq = (g, n) => Array.from({ length: n }, () => Math.floor(g.rng() * SYM));

// ---------- 2. Sala de control dividida (y 6. Relevo, que cambia los papeles) ----------
export const FALLOS = { camaras: 'Las cámaras', puertas: 'Las puertas', luces: 'Las luces', senuelo: 'El señuelo' };
class Control extends Juego {
  constructor(o) {
    super(o);
    const lv = clamp(Number(this.opts.nivel) || 2, 1, 5);
    this.nivel = lv;
    this.g = new NocheComun({
      night: 7,
      levels: {
        1: { bruno: 0, tima: 5, otto: 3, tiko: 0 },
        2: { bruno: 2, tima: 6, otto: 4, tiko: 3 },
        3: { bruno: 4, tima: 8, otto: 6, tiko: 5 },
        4: { bruno: 8, tima: 12, otto: 10, tiko: 9 },
        5: { bruno: 12, tima: 16, otto: 14, tiko: 12 },
      }[lv],
      rng: this.rng,
      rules: {},
      hourSeconds: 25,
      drain: 2.1,
    });
    this.g.power = clamp(Number(this.opts.energia) || 80, 40, 100);
    const n = this.ids.length;
    this.rol = {};
    ['vigia', 'puertas', 'ingeniero'].forEach((r, i) => {
      this.rol[r] = this.ids[(i + this.round) % n];
    });
    this.cam = 0;
    this.open = true;
    this.fallos = [];
    this.nextF = 14;
    this.gen = { t: 0, z: 0.55, w: 0.2, v: 0.62, stall: 0, combo: 0 };
    this.swap = this.opts.relevo ? 25 : 0;
    this.eyes();
    this.g.blind = () => this.has('camaras');
    this.emit(this.rol.vigia, 'monitor', { open: true });
  }
  eyes() {
    this.g.eyes = { [this.rol.vigia]: this.open ? this.cam : null };
  }
  has(f) {
    return this.fallos.some((x) => x.f === f);
  }
  roles(p) {
    return Object.keys(this.rol).filter((r) => this.rol[r] === p);
  }
  needle() {
    const x = (this.gen.t * this.gen.v) % 2;
    return x < 1 ? x : 2 - x;
  }
  input(p, m) {
    if (this.result || !this.g.active) return;
    const R = this.roles(p),
      g = this.g,
      s = m.s === 'R' ? 'R' : 'L';
    if (R.includes('vigia')) {
      if (m.a === 'pick' && CAMS[m.i]) {
        this.cam = m.i;
        this.eyes();
        this.emit(p, 'cam', { i: m.i });
      }
      if (m.a === 'lure') {
        if (this.has('senuelo') || this.has('camaras') || g.lureCd > 0) return this.emit(p, 'no', { txt: 'El señuelo no responde.' });
        g.lureAt(this.cam);
      }
    }
    if (R.includes('puertas')) {
      if (m.a === 'door') {
        if (this.has('puertas')) return this.emit(p, 'stuck', { side: s });
        g.toggleDoor(s);
      }
      if (m.a === 'light') {
        if (this.has('luces')) return this.emit(p, 'stuck', { side: s, luz: 1 });
        g.toggleLight(s);
      }
    }
    if (R.includes('ingeniero')) {
      const G = this.gen;
      if (m.a === 'dar' && G.stall <= 0) {
        let x = this.needle();
        if (Number.isFinite(m.x) && Math.abs(m.x - x) < 0.02 + G.v * 0.12) x = clamp(m.x, 0, 1);
        if (Math.abs(x - G.z) <= G.w / 2 + 0.01) {
          G.combo++;
          g.power = Math.min(100, g.power + 3 + Math.min(3, G.combo * 0.5));
          G.z = this.between(0.15, 0.85);
          G.w = Math.max(0.1, 0.2 - G.combo * 0.012);
          G.v = Math.min(1.25, 0.62 + G.combo * 0.06);
          this.emit(p, 'carga', { ok: 1, combo: G.combo });
        } else {
          G.combo = 0;
          G.w = 0.2;
          G.v = 0.62;
          G.stall = 1.4;
          g.power = Math.max(0.5, g.power - 1);
          this.emit(p, 'carga', { ok: 0 });
        }
      }
      if (m.a === 'tecla') {
        const f = this.fallos[0];
        if (!f) return;
        if (f.seq[f.i] === m.k) {
          f.i++;
          this.emit(p, 'cable', { ok: 1 });
          if (f.i >= f.seq.length) {
            this.fallos.shift();
            this.emit(null, 'arreglado', { f: f.f });
          }
        } else {
          f.i = 0;
          this.emit(p, 'cable', { ok: 0 });
        }
      }
    }
  }
  tick(dt) {
    if (this.result) return;
    this.time += dt;
    const g = this.g;
    g.tick(dt);
    this.gen.stall = Math.max(0, this.gen.stall - dt);
    if (this.gen.stall <= 0) this.gen.t += dt;
    if (g.active) {
      if ((this.nextF -= dt) <= 0) {
        this.nextF = this.between(19, 28) - this.nivel * 2;
        const free = Object.keys(FALLOS).filter((f) => !this.has(f));
        if (this.fallos.length < 2) {
          const f = this.pick(free);
          this.fallos.push({ f, seq: seq(this, 4 + Math.floor(this.nivel / 2)), i: 0 });
          this.emit(null, 'falla', { f });
        }
      }
      if (this.swap && (this.swap -= dt) <= 0) {
        this.swap = 25;
        const o = this.rol,
          k = ['vigia', 'puertas', 'ingeniero'];
        this.rol = { vigia: o.ingeniero, puertas: o.vigia, ingeniero: o.puertas };
        this.eyes();
        this.gen.combo = 0;
        for (const r of k) this.emit(this.rol[r], 'relevo', { rol: r });
      }
    }
    this.pass(g.drain());
    if (g.result) {
      if (g.result.type === 'win') this.end(this.ids, 'Son las 6. Habéis sobrevivido los tres.');
      else
        this.end(
          [],
          g.result.blackout
            ? 'Os quedasteis sin energía y Bruno os encontró.'
            : `${{ bruno: 'Bruno ha entrado por la derecha.', otto: 'Otto ha entrado por la derecha.', tima: 'Tima ha entrado por la izquierda.', tiko: 'Tiko ha llegado corriendo por la izquierda.' }[g.result.by]}`,
          { by: g.result.by, scare: this.ids },
        );
    }
  }
  pass(list) {
    for (const e of list) {
      const { type, ...d } = e;
      if (type === 'win') continue;
      if (['light', 'reveal'].includes(type)) this.emit(this.rol.puertas, type, d);
      else if (type === 'move') {
        if ((d.to[0] === 'D' && d.to.length === 2) || d.from.length === 2)
          this.emit([...new Set([this.rol.puertas, this.rol.ingeniero])], type, d);
        const r = CAMS[this.cam].room;
        if (d.from === r || d.to === r) this.emit(this.rol.vigia, type, d);
      } else if (type === 'stage') this.emit(this.rol.vigia, type, d);
      else if (type === 'lure') this.emit(this.rol.vigia, type, d);
      else this.emit(null, type, d);
    }
  }
  view(p) {
    const R = this.roles(p),
      g = this.g,
      base = { rol: R[0], roles: R, quien: this.rol, fallos: this.fallos.map((f) => f.f), swap: this.swap ? Math.ceil(this.swap) : 0 };
    if (R.includes('ingeniero') && R.length === 1) {
      const f = this.fallos[0],
        G = this.gen;
      return {
        ...base,
        power: Math.ceil(g.power),
        hour: g.hour,
        usage: g.usage,
        gen: { x: r2(this.needle()), t: r2(G.t), v: r2(G.v), z: r2(G.z), w: r2(G.w), stall: r1(G.stall), combo: G.combo },
        cable: f ? { f: f.f, seq: f.seq, i: f.i } : null,
        apagon: !!g.blackout,
      };
    }
    const v = R.includes('vigia'),
      can = v ? { cam: 1, lure: 1, solo: 1 } : { door: 1, light: 1 };
    return {
      ...base,
      noche: snap(g, {
        camOpen: v && !g.blackout && !g.result,
        cam: this.cam,
        can,
        hideP: true,
        extra: v && this.has('camaras') ? { fault: { cam: this.cam, fix: 0, ajena: 1 } } : {},
      }),
    };
  }
  bot(p, dt) {
    if (!this.ready(p, dt, 0.42)) return;
    const R = this.roles(p),
      g = this.g,
      M = this.mem[p];
    M.i = (M.i || 0) + 1;
    if (R.includes('puertas')) {
      const s = M.i % 6 < 3 ? 'L' : 'R',
        w = g.atDoor(s) || (s === 'L' && g.c.tiko.at === 'hallL' ? 'tiko' : null);
      if (M.i % 3 === 0) {
        if (!g.light[s]) this.input(p, { a: 'light', s });
      } else if (M.i % 3 === 1) {
        if (!!w !== g.door[s] && this.rng() < 0.93) this.input(p, { a: 'door', s });
      } else if (g.light[s]) this.input(p, { a: 'light', s });
    }
    if (R.includes('vigia')) {
      if (M.i % 4 === 0) this.input(p, { a: 'pick', i: g.levels.tiko && M.i % 8 === 0 ? 2 : this.pick([0, 1, 3, 4, 5]) });
      else if (this.rng() < 0.1) this.input(p, { a: 'lure' });
    }
    if (R.includes('ingeniero')) {
      const f = this.fallos[0];
      if (f) this.input(p, { a: 'tecla', k: this.rng() < 0.93 ? f.seq[f.i] : 0 });
      else if (this.rng() < 0.45 && Math.abs(this.needle() - this.gen.z) < 0.12)
        this.input(p, { a: 'dar', x: this.rng() < 0.75 ? this.gen.z : this.needle() });
    }
  }
}

// ---------- 3. El saboteador ----------
export const SABOTAJES = {
  luces: ['Fundir las luces', 'Seis segundos sin luz en los pasillos.', 16],
  fuga: ['Fuga de energía', 'Se pierde un 9 % sin que nadie sepa por qué.', 14],
  musica: ['Llamarlos', 'El muñeco más cercano avanza una sala.', 18],
};
class Traidor extends Juego {
  constructor(o) {
    super(o);
    this.malo = this.pick(this.ids);
    this.g = new NocheComun({
      night: 7,
      levels: { bruno: 2, tima: 5, otto: 4, tiko: 2 },
      rng: this.rng,
      rules: {},
      hourSeconds: 25,
      drain: 1.2,
    });
    this.cam = {};
    this.ver = {};
    for (const p of this.ids) {
      this.cam[p] = 0;
      this.g.eyes[p] = null;
      this.ver[p] = 'mesa';
      this.emit(p, 'rol', { malo: p === this.malo });
    }
    this.cd = { luces: 12, fuga: 10, musica: 14 };
    this.dark = 0;
    this.log = [];
    this.reu = null;
    this.botones = Object.fromEntries(this.ids.map((p) => [p, 1]));
    this.wait = 20;
  }
  note(txt) {
    this.log.unshift({ h: HOURS[this.g.hour], txt });
    this.log.length = Math.min(this.log.length, 6);
  }
  input(p, m) {
    if (this.result) return;
    const g = this.g,
      s = m.s === 'R' ? 'R' : 'L';
    if (this.reu) {
      if (m.a === 'voto' && this.reu.votos[p] === undefined && (m.q === null || this.ids.includes(m.q)) && m.q !== p)
        this.reu.votos[p] = m.q;
      return;
    }
    if (m.a === 'reunion' && this.botones[p] && this.wait <= 0 && g.active) {
      this.botones[p] = 0;
      this.reu = { por: p, t: 30, votos: {} };
      this.emit(null, 'reunion', { por: p });
      return;
    }
    if (!g.active) return;
    if (m.a === 'door') {
      g.toggleDoor(s);
      this.note(`Alguien ${g.door[s] ? 'cierra' : 'abre'} la puerta ${s === 'L' ? 'izquierda' : 'derecha'}`);
    } else if (m.a === 'light') {
      if (this.dark > 0) return this.emit(p, 'stuck', { side: s, luz: 1 });
      this.ver[p] = s === 'L' ? 'puerta izquierda' : 'puerta derecha';
      g.toggleLight(s);
    } else if (m.a === 'cam') {
      const on = !!m.on;
      if ((g.eyes[p] !== null) === on) return;
      g.eyes[p] = on ? this.cam[p] : null;
      this.ver[p] = on ? 'camaras' : 'mesa';
      this.emit(p, 'monitor', { open: on });
    } else if (m.a === 'pick' && CAMS[m.i] && g.eyes[p] !== null) {
      this.cam[p] = g.eyes[p] = m.i;
      this.emit(p, 'cam', { i: m.i });
    } else if (m.a === 'lure' && g.eyes[p] !== null && g.lureCd <= 0) {
      this.quienLure = p;
      if (g.lureAt(g.eyes[p])) this.note('Alguien usa el señuelo');
    } else if (m.a === 'sab' && p === this.malo && SABOTAJES[m.k] && this.cd[m.k] <= 0) {
      const desde = g.eyes[p] !== null ? 'desde las cámaras' : 'desde la mesa';
      this.cd[m.k] = SABOTAJES[m.k][2];
      for (const k in this.cd) this.cd[k] = Math.max(this.cd[k], 4);
      if (m.k === 'luces') {
        this.dark = 6;
        g.light = { L: false, R: false };
        this.emit(null, 'fundido');
        this.note(`Sabotaje en las luces, ${desde}`);
      } else if (m.k === 'fuga') {
        g.power = Math.max(0.5, g.power - 9);
        this.emit(null, 'fuga');
        this.note(`Fuga de energía, ${desde}`);
      } else {
        const w = W3.map((k) => [k, { stage: 0, reef: 1, kitchen: 1, dining: 2, hallL: 3, hallR: 4, cornerL: 4 }[g.c[k].at] ?? -1]).sort(
          (a, b) => b[1] - a[1],
        )[0];
        if (w[1] >= 0) {
          const to = {
            stage: 'dining',
            reef: 'hallL',
            dining: w[0] === 'tima' ? 'hallL' : 'hallR',
            kitchen: 'hallR',
            hallL: 'cornerL',
            hallR: 'DR',
            cornerL: 'DL',
          }[g.c[w[0]].at];
          if (!(to.length === 2 && g.atDoor(to[1]))) g.move(w[0], to);
        }
        this.emit(null, 'llamada');
        this.note(`Suena música lejos, ${desde}`);
      }
      this.emit(p, 'hecho', { k: m.k });
    }
  }
  tick(dt) {
    if (this.result) return;
    this.time += dt;
    const g = this.g;
    if (this.reu) {
      this.reu.t -= dt;
      const V = this.reu.votos;
      if (this.reu.t <= 0 || Object.keys(V).length >= this.ids.length) {
        const n = {};
        for (const q of Object.values(V)) if (q) n[q] = (n[q] || 0) + 1;
        const out = Object.keys(n).find((q) => n[q] >= 2);
        this.reu = null;
        this.wait = 22;
        this.emit(null, 'votado', { out: out || null });
        if (out) {
          if (out === this.malo) this.end(this.others(out), `Era ${this.name(out)}. Despedido a tiempo.`, { malo: this.malo });
          else
            this.end([this.malo], `${this.name(out)} era inocente. El saboteador era ${this.name(this.malo)}.`, {
              malo: this.malo,
              by: 'tiko',
              scare: this.others(this.malo),
            });
        } else this.note('La votación queda en nada');
      }
      return;
    }
    this.wait = Math.max(0, this.wait - dt);
    this.dark = Math.max(0, this.dark - dt);
    for (const k in this.cd) this.cd[k] = Math.max(0, this.cd[k] - dt);
    g.tick(dt);
    for (const e of g.drain()) {
      const { type, ...d } = e;
      if (type === 'win') continue;
      if (type === 'attack') {
        this.emit(null, type, d);
        continue;
      }
      if (type === 'move') {
        for (const p of this.ids) {
          const r = g.eyes[p] === null ? null : CAMS[g.eyes[p]].room;
          if (d.to.length === 2 || d.from.length === 2 || d.from === r || d.to === r) this.emit(p, type, d);
        }
      } else if (type === 'lure') this.emit(this.quienLure, type, d);
      else if (type === 'blackout') {
        for (const p of this.ids) g.eyes[p] = null;
        this.emit(null, type, d);
      } else this.emit(null, type, d);
    }
    if (g.result) {
      const mal = this.others(this.malo);
      if (g.result.type === 'win')
        this.end(mal, `Son las 6. El saboteador era ${this.name(this.malo)} y no lo ha conseguido.`, { malo: this.malo });
      else
        this.end([this.malo], `Os han pillado. El saboteador era ${this.name(this.malo)}.`, {
          malo: this.malo,
          by: g.result.by,
          scare: mal,
        });
    }
  }
  view(p) {
    const g = this.g,
      on = g.eyes[p] !== null;
    return {
      rol: p === this.malo ? 'saboteador' : 'guardia',
      noche: snap(g, { camOpen: on, cam: this.cam[p], can: { door: 1, light: 1, cam: 1, lure: 1 } }),
      log: this.log,
      ver: this.ver,
      cd: p === this.malo ? Object.fromEntries(Object.entries(this.cd).map(([k, v]) => [k, Math.ceil(v)])) : null,
      boton: this.botones[p],
      wait: Math.ceil(this.wait),
      reu: this.reu ? { por: this.reu.por, t: Math.ceil(this.reu.t), votado: Object.keys(this.reu.votos), mio: this.reu.votos[p] } : null,
    };
  }
  bot(p, dt) {
    if (!this.ready(p, dt, 0.8)) return;
    const g = this.g,
      M = this.mem[p];
    M.i = (M.i || 0) + 1;
    if (this.reu) {
      if (this.reu.t < 24) this.input(p, { a: 'voto', q: this.rng() < 0.4 ? null : this.pick(this.others(p)) });
      return;
    }
    if (p === this.malo) {
      const k = Object.keys(this.cd).find((q) => this.cd[q] <= 0);
      if (k && this.rng() < 0.2) this.input(p, { a: 'sab', k });
      if (this.rng() < 0.92) return;
    }
    if (this.time > 60 && this.wait <= 0 && this.rng() < 0.004) this.input(p, { a: 'reunion' });
    const s = this.ids.indexOf(p) % 2 === (M.i % 12 < 6 ? 0 : 1) ? 'L' : 'R',
      w = g.atDoor(s) || (s === 'L' && g.c.tiko.at === 'hallL');
    if (M.i % 3 === 0) {
      if (!g.light[s]) this.input(p, { a: 'light', s });
    } else if (!!w !== g.door[s] && this.rng() < 0.8) this.input(p, { a: 'door', s });
  }
}

// ---------- 4. Carrera de señuelos ----------
class Carrera extends Juego {
  constructor(o) {
    super(o);
    this.g = {};
    this.cd = {};
    this.vivo = {};
    this.fin = [];
    this.lv = 3;
    this.up = 25;
    const seed = Math.floor(this.rng() * 1e9);
    for (const p of this.ids) {
      this.g[p] = new Night({
        night: 7,
        levels: { bruno: 2, tima: 5, otto: 4, tiko: 2 },
        rng: seededRng(seed),
        rules: {},
        hourSeconds: 50,
        drain: 1.15,
      });
      this.cd[p] = 10;
      this.vivo[p] = true;
    }
  }
  input(p, m) {
    const g = this.g[p],
      s = m.s === 'R' ? 'R' : 'L';
    if (this.result || !this.vivo[p]) return;
    if (m.a === 'door') g.toggleDoor(s);
    else if (m.a === 'light') g.toggleLight(s);
    else if (m.a === 'cam') g.setCam(!!m.on);
    else if (m.a === 'pick') g.selectCam(m.i);
    else if (m.a === 'lure') g.lure();
    else if (m.a === 'envia' && this.cd[p] <= 0 && g.active && m.q !== p && this.vivo[m.q]) {
      const t = this.g[m.q];
      if (!t.active) return;
      const far = { DL: 9, DR: 9, cornerL: 6, hallR: 5, hallL: 4, kitchen: 3, dining: 2, stage: 1, reef: 1 },
        k = W3.filter((q) => t.c[q].at.length !== 2).sort((a, b) => far[g.c[b].at] - far[g.c[a].at])[0];
      if (!k) return this.emit(p, 'no', { txt: 'Sus dos puertas ya están ocupadas.' });
      if (far[g.c[k].at] > 1) g.move(k, 'stage');
      g.c[k].next = 8;
      g.power = Math.max(0.5, g.power - 3);
      this.cd[p] = 13;
      t.move(k, k === 'tima' ? 'cornerL' : 'hallR');
      t.c[k].next = 2.5;
      this.emit(m.q, 'regalo', { de: p, who: k });
      this.emit(p, 'enviado', { a: m.q, who: k });
    }
  }
  tick(dt) {
    if (this.result) return;
    this.time += dt;
    if ((this.up -= dt) <= 0) {
      this.up = 25;
      this.lv++;
      for (const g of Object.values(this.g)) for (const k of KINDS) g.levels[k] = Math.min(20, g.levels[k] + 2);
      this.emit(null, 'sube', { lv: this.lv });
    }
    for (const p of this.ids) {
      if (!this.vivo[p]) continue;
      const g = this.g[p];
      this.cd[p] = Math.max(0, this.cd[p] - dt);
      g.tick(dt);
      for (const e of g.drain()) {
        const { type, ...d } = e;
        if (type !== 'win') this.emit(p, type, d);
      }
      if (g.result?.type === 'loss') {
        this.vivo[p] = false;
        this.fin.unshift(p);
        this.emit(null, 'cae', { p, by: g.result.by });
      }
    }
    const left = this.ids.filter((p) => this.vivo[p]);
    if (left.length <= 1) {
      const w = left[0] || this.fin[0];
      this.end([w], `${this.name(w)} es la última persona en pie.`, { orden: [...new Set([w, ...this.fin])] });
    } else if (left.some((p) => this.g[p].result)) {
      const w = left.sort((a, b) => this.g[b].power - this.g[a].power);
      this.end([w[0]], `Son las 6. Gana ${this.name(w[0])} por energía.`, { orden: [...w, ...this.fin] });
    }
  }
  view(p) {
    const g = this.g[p];
    return {
      rol: this.vivo[p] ? 'corredor' : 'fuera',
      noche: this.vivo[p] ? snap(g, { camOpen: g.camOpen, cam: g.cam, can: { door: 1, light: 1, cam: 1, lure: 1 } }) : null,
      cd: Math.ceil(this.cd[p]),
      rivales: this.others(p).map((q) => ({
        p: q,
        vivo: this.vivo[q],
        power: Math.ceil(this.g[q].power),
        peligro: this.vivo[q] && !!(this.g[q].atDoor('L') || this.g[q].atDoor('R')),
      })),
      hour: g.hour,
    };
  }
  bot(p, dt) {
    const g = this.g[p];
    if (!this.vivo[p] || !this.ready(p, dt, 0.5)) return;
    const M = this.mem[p];
    M.i = (M.i || 0) + 1;
    const s = M.i % 8 < 3 ? 'L' : 'R',
      q = M.i % 8;
    if (this.cd[p] <= 0 && this.rng() < 0.3) this.input(p, { a: 'envia', q: this.pick(this.others(p).filter((x) => this.vivo[x])) });
    if (q === 6) {
      g.setCam(true);
      g.selectCam(2);
      return;
    }
    if (q === 7) return;
    if (g.camOpen) g.setCam(false);
    const w = g.atDoor(s) || (s === 'L' && g.c.tiko.at === 'hallL');
    if (q % 3 === 0) {
      if (!g.light[s]) g.toggleLight(s);
    } else if (q % 3 === 1) {
      if (!!w !== g.door[s] && this.rng() < 0.9) g.toggleDoor(s);
    } else if (g.light[s]) g.toggleLight(s);
  }
}

// ---------- 5. Mantenimiento a ciegas ----------
const ESQUEMA = 6; // segundos que tarda quien repara en encontrar el esquema si nadie se lo dicta
class Mantenimiento extends Juego {
  constructor(o) {
    super(o);
    this.radar = this.ids[this.round % this.ids.length];
    this.ob = this.others(this.radar);
    this.nivel = clamp(Number(this.opts.nivel) || 2, 1, 5);
    this.left = [55, 45, 40, 36, 32][this.nivel - 1];
    this.f = { cornerL: null, dining: null, hallR: null };
    for (const r in this.f) this.f[r] = { seq: seq(this, 5 + Math.ceil(this.nivel / 2)), i: 0, ok: false };
    this.w = Object.fromEntries(this.ob.map((p) => [p, { at: 'stage', go: null, t: 0, hide: false, out: 0, ve: 0 }]));
    this.m = { k: this.pick(W3), at: 'kitchen', next: 'dining', t: 4, grip: 0 };
    this.cd = 5;
    this.caught = 0;
  }
  input(p, m) {
    if (this.result) return;
    if (p === this.radar) {
      if (m.a === 'ruido' && this.cd <= 0 && ROOMS.includes(m.r) && m.r !== this.m.at) {
        this.cd = 8;
        this.toward(m.r);
        this.emit(null, 'ruido', { r: m.r });
      }
      return;
    }
    const w = this.w[p];
    if (!w || w.out > 0) return;
    if (m.a === 'go' && !w.go && !w.hide && LINKS[w.at].includes(m.r)) {
      w.go = m.r;
      w.t = 1.1;
      this.emit(p, 'anda');
    } else if (m.a === 'hide' && !w.go) {
      w.hide = !w.hide;
      this.emit(p, 'esconde', { on: w.hide });
    } else if (m.a === 'tecla' && !w.go && !w.hide) {
      const f = this.f[w.at];
      if (!f || f.ok) return;
      if (f.seq[f.i] === m.k) {
        f.i++;
        this.emit(p, 'cable', { ok: 1 });
        if (f.i >= f.seq.length) {
          f.ok = true;
          this.emit(null, 'arreglado', { r: w.at, p });
        }
      } else {
        f.i = Math.max(0, f.i - 1);
        this.emit(p, 'cable', { ok: 0 });
        this.toward(w.at);
        this.emit(this.radar, 'chispa', { r: w.at });
      }
    }
  }
  toward(r) {
    const M = this.m;
    if (M.at === r) return;
    const q = [[M.at]],
      seen = new Set([M.at]);
    while (q.length) {
      const path = q.shift(),
        l = path.at(-1);
      if (l === r) {
        M.next = path[1];
        M.t = Math.min(M.t, 1.8);
        return;
      }
      for (const n of LINKS[l])
        if (!seen.has(n)) {
          seen.add(n);
          q.push([...path, n]);
        }
    }
  }
  tick(dt) {
    if (this.result) return;
    this.time += dt;
    this.left -= dt;
    this.cd = Math.max(0, this.cd - dt);
    const M = this.m;
    for (const p of this.ob) {
      const w = this.w[p];
      if (w.out > 0) {
        w.out -= dt;
        if (w.out <= 0) {
          w.at = 'stage';
          w.hide = false;
          this.emit(p, 'vuelve');
        }
        continue;
      }
      if (!w.go && !w.hide) w.ve += dt;
      if (w.go && (w.t -= dt) <= 0) {
        w.at = w.go;
        w.go = null;
        w.ve = 0;
        this.emit(p, 'llega', { r: w.at });
      }
    }
    if ((M.t -= dt) <= 0) {
      M.at = M.next;
      M.t = this.between(2.6, 3.8) * [1.15, 1, 0.9, 0.8, 0.72][this.nivel - 1] - 0.45 * Object.values(this.f).filter((f) => f.ok).length;
      M.next = this.pick(LINKS[M.at]);
      M.grip = 0;
      this.emit(this.radar, 'bicho', { r: M.at });
      for (const p of this.ob) if (this.w[p].at === M.at) this.emit(p, 'cerca');
    }
    const prey = this.ob.filter((p) => this.w[p].at === M.at && !this.w[p].go && !this.w[p].hide && this.w[p].out <= 0);
    M.grip = prey.length ? M.grip + dt : 0;
    if (M.grip > 1.1) {
      const p = prey[0],
        w = this.w[p];
      M.grip = 0;
      w.out = 7;
      w.go = null;
      this.caught++;
      this.emit(p, 'attack', { who: M.k });
      this.emit(this.others(p), 'pillado', { p });
      if (this.caught >= 3) return this.end([], 'Os han pillado tres veces.', { by: M.k, scare: [] });
    }
    if (Object.values(this.f).every((f) => f.ok)) this.end(this.ids, `Todo arreglado con ${Math.ceil(this.left)} segundos de sobra.`);
    else if (this.left <= 0) this.end([], 'Se acabó el tiempo y quedan averías.');
  }
  view(p) {
    const f = Object.fromEntries(Object.entries(this.f).map(([r, x]) => [r, { ok: x.ok, i: x.i, n: x.seq.length }])),
      base = { left: Math.ceil(this.left), f, caught: this.caught, k: this.m.k };
    if (p === this.radar)
      return {
        ...base,
        rol: 'radar',
        plan: Object.fromEntries(Object.entries(this.f).map(([r, x]) => [r, x.ok ? null : x.seq])),
        bicho: { at: this.m.at, next: this.m.next, t: r1(this.m.t) },
        cd: Math.ceil(this.cd),
        ob: this.ob.map((q) => ({ p: q, at: this.w[q].at, hide: this.w[q].hide, out: this.w[q].out > 0 })),
      };
    const w = this.w[p],
      x = this.f[w.at];
    return {
      ...base,
      rol: 'obrero',
      at: w.at,
      go: w.go,
      hide: w.hide,
      out: Math.ceil(w.out),
      aqui: this.m.at === w.at,
      cable:
        x && !x.ok ? { seq: w.ve >= ESQUEMA ? x.seq : null, n: x.seq.length, i: x.i, ve: Math.max(0, Math.ceil(ESQUEMA - w.ve)) } : null,
    };
  }
  bot(p, dt) {
    if (!this.ready(p, dt, p === this.radar ? 1 : 0.55)) return;
    const M = this.m;
    if (p === this.radar) {
      const pr = this.ob.find((q) => [M.at, M.next].includes(this.w[q].at));
      if (pr && this.cd <= 0) this.input(p, { a: 'ruido', r: this.w[pr].at === 'kitchen' ? 'stage' : 'kitchen' });
      return;
    }
    const w = this.w[p];
    if (w.out > 0 || w.go) return;
    const near = M.at === w.at || (M.next === w.at && M.t < 1.2);
    if (near !== w.hide) return this.input(p, { a: 'hide' });
    if (w.hide) return;
    const f = this.f[w.at];
    if (f && !f.ok) return w.ve < 2.2 ? undefined : this.input(p, { a: 'tecla', k: this.rng() < 0.94 ? f.seq[f.i] : (f.seq[f.i] + 1) % 4 });
    const todo = Object.keys(this.f).filter((r) => !this.f[r].ok);
    const goal = todo[this.ob.indexOf(p) % todo.length];
    if (!goal) return;
    const q = [[w.at]],
      seen = new Set([w.at]);
    while (q.length) {
      const a = q.shift();
      if (a.at(-1) === goal) return this.input(p, { a: 'go', r: a[1] });
      for (const n of LINKS[a.at(-1)])
        if (!seen.has(n)) {
          seen.add(n);
          q.push([...a, n]);
        }
    }
  }
}

// ---------- 7. No te muevas ----------
class Quieto extends Juego {
  constructor(o) {
    super(o);
    this.st = 'espalda';
    this.t = 3.5;
    this.p = Object.fromEntries(this.ids.map((i) => [i, { x: 0, v: 0, go: 0, stun: 0, cd: 5, caught: 0 }]));
    this.left = 100;
    this.grace = 0;
  }
  input(p, m) {
    const q = this.p[p];
    if (this.result || !q) return;
    if (m.a === 'go') q.go = m.v === 2 ? 2 : m.v === 1 ? 1 : 0;
    else if (m.a === 'push' && q.cd <= 0 && q.stun <= 0) {
      const t = this.others(p)
        .filter((o) => Math.abs(this.p[o].x - q.x) < 14 && this.p[o].stun <= 0)
        .sort((a, b) => Math.abs(this.p[a].x - q.x) - Math.abs(this.p[b].x - q.x))[0];
      if (!t) return this.emit(p, 'no', { txt: 'No hay nadie a tu alcance.' });
      q.cd = 9;
      this.p[t].v = 11;
      this.emit(t, 'empujon', { de: p });
      this.emit(p, 'empujas', { a: t });
    }
  }
  tick(dt) {
    if (this.result) return;
    this.time += dt;
    this.left -= dt;
    if ((this.t -= dt) <= 0) {
      if (this.st === 'espalda') {
        this.st = 'gira';
        this.t = Math.max(0.38, 0.62 - this.time * 0.003);
        this.emit(null, 'gira');
      } else if (this.st === 'gira') {
        this.st = 'mira';
        this.t = this.between(1.3, 2.6);
        this.grace = 0.16;
        this.emit(null, 'mira');
      } else {
        this.st = 'espalda';
        this.t = this.between(1.4, 4.2);
        this.emit(null, 'espalda');
      }
    }
    this.grace = Math.max(0, this.grace - dt);
    for (const i of this.ids) {
      const q = this.p[i];
      q.cd = Math.max(0, q.cd - dt);
      if (q.stun > 0) {
        q.stun -= dt;
        q.v = 0;
        continue;
      }
      const goal = [0, 4.4, 8.4][q.go],
        a = goal > q.v ? 15 : 12;
      q.v += clamp(goal - q.v, -a * dt, a * dt);
      q.x = Math.min(100, q.x + q.v * dt);
      if (this.st === 'mira' && this.grace <= 0 && q.v > 0.9) {
        q.x = Math.max(0, q.x - 30);
        q.v = 0;
        q.stun = 1.8;
        q.caught++;
        this.emit(i, 'pillado', { p: i });
        this.emit(this.others(i), 'otro', { p: i });
      }
      if (q.x >= 100)
        return this.end([i], `${this.name(i)} ha llegado a la salida.`, { orden: this.rank(), by: 'bruno', scare: this.others(i) });
    }
    if (this.left <= 0) {
      const o = this.rank();
      this.end([o[0]], `Se acabó el tiempo. ${this.name(o[0])} iba en cabeza.`, { orden: o, by: 'bruno', scare: o.slice(1) });
    }
  }
  rank() {
    return [...this.ids].sort((a, b) => this.p[b].x - this.p[a].x);
  }
  view(p) {
    return {
      rol: 'corredor',
      st: this.st,
      t: r2(this.t),
      left: Math.ceil(this.left),
      p: Object.fromEntries(
        this.ids.map((i) => {
          const q = this.p[i];
          return [i, { x: r1(q.x), v: r1(q.v), stun: q.stun > 0 }];
        }),
      ),
      cd: Math.ceil(this.p[p].cd),
    };
  }
  bot(p, dt) {
    const M = this.mem[p];
    if (this.st === 'gira') {
      M.r = (M.r ?? 0.12 + this.rng() * 0.36) - dt;
      if (M.r <= 0) this.input(p, { a: 'go', v: 0 });
      return;
    }
    M.r = undefined;
    if (this.st === 'mira') return this.input(p, { a: 'go', v: 0 });
    if (this.ready(p, dt, 0.7)) {
      this.input(p, { a: 'go', v: this.rng() < 0.3 ? 2 : 1 });
      if (this.rng() < 0.1) this.input(p, { a: 'push' });
    }
  }
}

// ---------- 8. La orquesta ----------
class Orquesta extends Juego {
  constructor(o) {
    super(o);
    this.seq = seq(this, 3);
    this.lives = Object.fromEntries(this.ids.map((p) => [p, 3]));
    this.r = 0;
    this.next();
  }
  get in_() {
    return this.ids.filter((p) => this.lives[p] > 0);
  }
  next() {
    this.r++;
    if (this.r > 1) this.seq.push(Math.floor(this.rng() * 4));
    this.rev = this.r >= 4 && this.rng() < 0.4;
    this.step = Math.max(0.3, 0.72 - this.r * 0.035);
    this.st = 'oye';
    this.t = 1.6 + this.seq.length * this.step;
    this.a = Object.fromEntries(this.ids.map((p) => [p, { i: 0, bad: false, ok: false, at: 0 }]));
    this.emit(null, 'suena', { seq: this.seq, step: this.step, rev: this.rev });
  }
  input(p, m) {
    if (this.result || this.st !== 'repite' || m.a !== 'nota' || this.lives[p] <= 0) return;
    const a = this.a[p];
    if (a.bad || a.ok) return;
    const want = this.rev ? this.seq[this.seq.length - 1 - a.i] : this.seq[a.i];
    if (m.k === want) {
      a.i++;
      if (a.i >= this.seq.length) {
        a.ok = true;
        a.at = this.time;
        this.emit(null, 'clava', { p });
      }
    } else {
      a.bad = true;
      this.emit(null, 'falla', { p, k: m.k });
    }
  }
  tick(dt) {
    if (this.result) return;
    this.time += dt;
    this.t -= dt;
    const live = this.in_;
    if (this.st === 'oye' && this.t <= 0) {
      this.st = 'repite';
      this.t = 2.5 + this.seq.length * 0.85;
      this.emit(null, 'repite');
    } else if (this.st === 'repite' && (this.t <= 0 || live.every((p) => this.a[p].ok || this.a[p].bad))) {
      this.st = 'cuenta';
      this.t = 2.4;
      const bad = live.filter((p) => !this.a[p].ok);
      if (bad.length < live.length || this.r > 12)
        for (const p of bad) {
          this.lives[p]--;
          this.emit(p, this.lives[p] ? 'vida' : 'fuera');
        }
      else this.emit(null, 'todos');
      if (!bad.length && this.r > 6) {
        const s = [...live].sort((x, y) => this.a[y].at - this.a[x].at)[0];
        this.lives[s]--;
        this.emit(s, this.lives[s] ? 'lento' : 'fuera');
      }
    } else if (this.st === 'cuenta' && this.t <= 0) {
      const l = this.in_;
      if (l.length <= 1)
        this.end(l.length ? l : live, l.length ? `${this.name(l[0])} se queda con la orquesta.` : 'Habéis caído a la vez.', {
          by: 'otto',
          scare: this.ids.filter((p) => !l.includes(p)),
        });
      else this.next();
    }
  }
  view(p) {
    return {
      rol: 'musico',
      st: this.st,
      t: r1(this.t),
      n: this.seq.length,
      r: this.r,
      rev: this.rev,
      lives: this.lives,
      yo: this.a[p],
      a: Object.fromEntries(this.ids.map((q) => [q, { i: this.a[q].i, ok: this.a[q].ok, bad: this.a[q].bad }])),
    };
  }
  bot(p, dt) {
    if (this.st !== 'repite' || !this.ready(p, dt, 0.5)) return;
    const a = this.a[p];
    if (a.ok || a.bad || this.lives[p] <= 0) return;
    const w = this.rev ? this.seq[this.seq.length - 1 - a.i] : this.seq[a.i];
    this.input(p, { a: 'nota', k: this.rng() < 0.985 - this.seq.length * 0.006 ? w : (w + 1) % 4 });
  }
}

// ---------- 9. Escondite ----------
class Escondite extends Juego {
  constructor(o) {
    super(o);
    this.pts = Object.fromEntries(this.ids.map((p) => [p, 0]));
    this.r = 0;
    this.total = this.ids.length * 2;
    this.next();
  }
  next() {
    this.r++;
    this.caza = this.ids[(this.r - 1 + this.round) % this.ids.length];
    this.st = 'esconde';
    this.t = 14;
    this.sel = {};
    this.busca = [];
    const v = this.shuffle([1, 1, 1, 2, 2, 3, 3]);
    this.val = Object.fromEntries(ROOMS.map((r, i) => [r, v[i]]));
    this.k = this.pick(W3);
    this.emit(null, 'ronda', { r: this.r, caza: this.caza });
  }
  input(p, m) {
    if (this.result || !ROOMS.includes(m.r) || m.a !== 'sala') return;
    if (this.st === 'esconde' && p !== this.caza) {
      this.sel[p] = m.r;
      this.emit(p, 'elige');
    } else if (this.st === 'busca' && p === this.caza && !this.busca.includes(m.r) && this.busca.length < 2) {
      this.busca.push(m.r);
      this.emit(p, 'elige');
    }
  }
  tick(dt) {
    if (this.result) return;
    this.time += dt;
    this.t -= dt;
    const H = this.others(this.caza);
    if (this.st === 'esconde' && (this.t <= 0 || (H.every((p) => this.sel[p]) && this.t < 11))) {
      for (const p of H) this.sel[p] ||= this.pick(ROOMS);
      const real = [...new Set(H.map((p) => this.sel[p]))],
        fake = this.shuffle(ROOMS.filter((r) => !real.includes(r)));
      this.pistas = this.shuffle([...real, ...fake].slice(0, 4));
      this.st = 'busca';
      this.t = 15;
      this.emit(null, 'busca');
    } else if (this.st === 'busca' && (this.t <= 0 || this.busca.length >= 2)) {
      this.found = H.filter((p) => this.busca.includes(this.sel[p]));
      this.pts[this.caza] += this.found.length * 3;
      for (const p of H) if (!this.found.includes(p)) this.pts[p] += this.val[this.sel[p]];
      this.st = 'revela';
      this.t = 5;
      this.emit(null, 'revela');
      for (const p of this.found) this.emit(p, 'attack', { who: this.k });
    } else if (this.st === 'revela' && this.t <= 0) {
      if (this.r >= this.total) {
        const mx = Math.max(...Object.values(this.pts)),
          w = this.ids.filter((p) => this.pts[p] === mx);
        this.end(w, w.length > 1 ? `Empate a ${mx} puntos.` : `${this.name(w[0])} gana con ${mx} puntos.`, { pts: this.pts });
      } else this.next();
    }
  }
  view(p) {
    const rev = this.st === 'revela';
    return {
      rol: p === this.caza ? 'cazador' : 'escondido',
      caza: this.caza,
      st: this.st,
      t: Math.ceil(this.t),
      r: this.r,
      total: this.total,
      val: this.val,
      mio: this.sel[p] || null,
      listos: Object.keys(this.sel),
      busca: rev || p === this.caza ? this.busca : [],
      pistas: this.st === 'busca' && p === this.caza ? this.pistas : null,
      sel: rev ? this.sel : null,
      found: rev ? this.found : null,
      pts: this.pts,
      k: this.k,
    };
  }
  bot(p, dt) {
    if (!this.ready(p, dt, 1.6)) return;
    if (this.st === 'esconde' && p !== this.caza && !this.sel[p]) this.input(p, { a: 'sala', r: this.pick(ROOMS) });
    if (this.st === 'busca' && p === this.caza)
      this.input(p, { a: 'sala', r: this.pick(this.pistas.filter((r) => !this.busca.includes(r))) });
  }
}

// ---------- 10. Ojo a la cámara ----------
const VISTAS = ['dining', 'hallL', 'cornerL', 'hallR', 'kitchen'];
class Ojo extends Juego {
  constructor(o) {
    super(o);
    this.pts = Object.fromEntries(this.ids.map((p) => [p, 0]));
    this.r = 0;
    this.total = 9;
    this.next();
  }
  next() {
    this.r++;
    const has = { kitchen: ['bruno', 'otto', 'tima'] };
    this.room = this.pick(VISTAS.filter((v) => v !== this.room));
    const pool = this.shuffle(has[this.room] || W3),
      n = this.r < 4 ? 2 : this.pick([1, 2, 3]);
    this.A = pool.slice(0, n).map((k) => ({ k, g: 0 }));
    this.B = this.A.map((x) => ({ ...x }));
    const kind = this.rng() < 0.14 ? 'nadie' : this.pick(['falta', 'gira', ...(n < 3 ? ['nuevo'] : [])]);
    this.sol = 'nadie';
    if (kind === 'falta') {
      const i = Math.floor(this.rng() * n);
      this.sol = this.B[i].k;
      this.B.splice(i, 1);
    } else if (kind === 'gira') {
      const i = Math.floor(this.rng() * n);
      this.sol = this.B[i].k;
      this.B[i].g = 1;
    } else if (kind === 'nuevo') {
      this.sol = pool[n];
      this.B.push({ k: this.sol, g: 0 });
    }
    this.kind = kind;
    this.st = 'mira';
    this.t = Math.max(1.5, 3.6 - this.r * 0.22);
    this.ans = {};
    this.emit(null, 'foto');
  }
  input(p, m) {
    if (this.result || this.st !== 'responde' || m.a !== 'es' || this.ans[p] || ![...W3, 'nadie'].includes(m.k)) return;
    const ok = m.k === this.sol,
      first = !Object.values(this.ans).some((a) => a.ok);
    this.ans[p] = { k: m.k, ok, n: ok ? 100 + Math.round(clamp(this.t / 6, 0, 1) * 80) + (first ? 20 : 0) : -60 };
    this.pts[p] += this.ans[p].n;
    this.emit(p, 'marca', { ok });
  }
  tick(dt) {
    if (this.result) return;
    this.time += dt;
    if ((this.t -= dt) > 0 && !(this.st === 'responde' && Object.keys(this.ans).length === this.ids.length)) return;
    if (this.st === 'mira') {
      this.st = 'nieve';
      this.t = 0.9;
      this.emit(null, 'nieve');
    } else if (this.st === 'nieve') {
      this.st = 'responde';
      this.t = 6;
      this.emit(null, 'responde');
    } else if (this.st === 'responde') {
      this.st = 'resuelve';
      this.t = 2.8;
      this.emit(null, 'resuelve');
    } else if (this.r >= this.total) {
      const mx = Math.max(...Object.values(this.pts)),
        w = this.ids.filter((p) => this.pts[p] === mx);
      this.end(w, `${w.map((p) => this.name(p)).join(' y ')} ${w.length > 1 ? 'empatan' : 'gana'} con ${mx} puntos.`, { pts: this.pts });
    } else this.next();
  }
  view(p) {
    const rs = this.st === 'resuelve';
    return {
      rol: 'vigilante',
      st: this.st,
      t: r1(this.t),
      r: this.r,
      total: this.total,
      room: this.room,
      esc: this.st === 'mira' ? this.A : this.st === 'nieve' ? [] : this.B,
      mio: this.ans[p] ? (rs ? this.ans[p] : { k: this.ans[p].k }) : null,
      listos: Object.keys(this.ans),
      sol: rs ? this.sol : null,
      kind: rs ? this.kind : null,
      ans: rs ? this.ans : null,
      pts: this.pts,
    };
  }
  bot(p, dt) {
    if (this.st === 'responde' && !this.ans[p] && this.ready(p, dt, 1.8))
      this.input(p, { a: 'es', k: this.rng() < 0.7 ? this.sol : this.pick(W3) });
  }
}

// ---------- 11. Cuadro de fusibles ----------
export const FC = 5,
  FR = 4; // columnas y filas
const OPEN = {
  I: [
    [0, 2],
    [1, 3],
    [0, 2],
    [1, 3],
  ],
  L: [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
  ],
  T: [
    [0, 1, 2],
    [1, 2, 3],
    [2, 3, 0],
    [3, 0, 1],
  ],
}; // lados abiertos: 0 arriba, 1 derecha, 2 abajo, 3 izquierda
export function flow(b) {
  // casillas con corriente y si llega a la salida
  const on = new Set(),
    q = [];
  const op = (i) => OPEN[b.t[i]][b.g[i]];
  const s = b.in * FC;
  if (op(s).includes(3)) {
    on.add(s);
    q.push(s);
  }
  while (q.length) {
    const i = q.pop(),
      x = i % FC,
      y = (i / FC) | 0;
    for (const d of op(i)) {
      const nx = x + [0, 1, 0, -1][d],
        ny = y + [-1, 0, 1, 0][d],
        n = ny * FC + nx;
      if (nx < 0 || ny < 0 || nx >= FC || ny >= FR || on.has(n) || !op(n).includes((d + 2) % 4)) continue;
      on.add(n);
      q.push(n);
    }
  }
  const e = b.out * FC + FC - 1;
  return { on: [...on], ok: on.has(e) && op(e).includes(1) };
}
class Fusibles extends Juego {
  constructor(o) {
    super(o);
    this.meta = 4;
    this.n = Object.fromEntries(this.ids.map((p) => [p, 0]));
    this.dark = Object.fromEntries(this.ids.map((p) => [p, 0]));
    this.b = {};
    this.left = 150;
    this.seeds = Array.from({ length: 6 }, () => Math.floor(this.rng() * 1e9));
    for (const p of this.ids) this.board(p);
  }
  board(p, tries = 0) {
    const R = seededRng((this.seeds[this.n[p]] || 7) + this.ids.indexOf(p) * 7919 + tries * 104729),
      ri = (n) => Math.floor(R() * n);
    let x = 0,
      y = ri(FR);
    const inn = y,
      path = [[x, y, 3]];
    let from = 3;
    const dirs = {}; // camino al azar de izquierda a derecha
    const used = new Set([y * FC]);
    while (true) {
      const opts = [];
      if (y > 0 && from !== 0 && !used.has((y - 1) * FC + x)) opts.push(0);
      if (y < FR - 1 && from !== 2 && !used.has((y + 1) * FC + x)) opts.push(2);
      opts.push(1, 1);
      const d = opts[ri(opts.length)];
      dirs[y * FC + x] = [from, d];
      if (d === 1 && x === FC - 1) break;
      x += d === 1 ? 1 : 0;
      y += d === 0 ? -1 : d === 2 ? 1 : 0;
      from = (d + 2) % 4;
      used.add(y * FC + x);
      path.push([x, y]);
    }
    const t = [],
      g = [];
    for (let i = 0; i < FC * FR; i++) {
      const d = dirs[i];
      t.push(d ? ((d[0] + 2) % 4 === d[1] ? 'I' : 'L') : 'ILLT'[ri(4)]);
      g.push(ri(4));
    }
    const b = { t, g, in: inn, out: y };
    if (flow(b).ok) {
      const i = inn * FC;
      b.g[i] = (b.g[i] + 1) % 4;
    }
    if (path.length !== 8 && tries < 60) return this.board(p, tries + 1);
    this.b[p] = b;
  } // cada cual tiene el suyo, siempre con ocho piezas en el camino
  input(p, m) {
    if (this.result || m.a !== 'gira' || !Number.isInteger(m.i) || m.i < 0 || m.i >= FC * FR) return;
    const b = this.b[p];
    b.g[m.i] = (b.g[m.i] + 1) % 4;
    this.emit(p, 'clic');
    if (flow(b).ok) {
      this.n[p]++;
      if (this.n[p] >= this.meta)
        return this.end([p], `${this.name(p)} ha dado la luz.`, { orden: this.rank(), by: 'tiko', scare: this.others(p) });
      const v = this.others(p).sort((x, y) => this.n[y] - this.n[x])[0];
      for (const q of this.others(p)) {
        this.dark[q] = q === v ? 4 : 2;
        this.emit(q, 'corte', { de: p });
      }
      this.emit(p, 'arreglado');
      this.board(p);
    }
  }
  rank() {
    return [...this.ids].sort((a, b) => this.n[b] - this.n[a]);
  }
  tick(dt) {
    if (this.result) return;
    this.time += dt;
    this.left -= dt;
    for (const p of this.ids) this.dark[p] = Math.max(0, this.dark[p] - dt);
    if (this.left <= 0) {
      const o = this.rank(),
        w = o.filter((p) => this.n[p] === this.n[o[0]]);
      this.end(w, w.length > 1 ? 'Se acabó el tiempo. Empate.' : `Se acabó el tiempo. Gana ${this.name(w[0])}.`, { orden: o });
    }
  }
  view(p) {
    const b = this.b[p],
      f = flow(b);
    return {
      rol: 'electricista',
      b: { t: b.t.join(''), g: b.g.join(''), in: b.in, out: b.out },
      on: f.on,
      dark: this.dark[p] > 0,
      n: this.n,
      meta: this.meta,
      left: Math.ceil(this.left),
    };
  }
  bot(p, dt) {
    if (!this.ready(p, dt, 0.75)) return;
    const M = this.mem[p],
      b = this.b[p];
    if (M.n !== this.n[p]) {
      M.n = this.n[p];
      M.w = this.solve(b);
    }
    const i = M.w?.findIndex((g, j) => g !== null && !same(b.t[j], g, b.g[j]));
    if (i >= 0) this.input(p, { a: 'gira', i });
  }
  solve(b) {
    // búsqueda del camino para el jugador automático
    const w = Array(FC * FR).fill(null),
      go = (x, y, from) => {
        const i = y * FC + x;
        if (x < 0 || y < 0 || x >= FC || y >= FR || w[i] !== null) return false;
        for (let g = 0; g < 4; g++) {
          const o = OPEN[b.t[i]][g];
          if (!o.includes(from)) continue;
          w[i] = g;
          for (const d of o) {
            if (d === from) continue;
            if (d === 1 && x === FC - 1) {
              if (y === b.out) return true;
              continue;
            }
            if (go(x + [0, 1, 0, -1][d], y + [-1, 0, 1, 0][d], (d + 2) % 4)) return true;
          }
          w[i] = null;
        }
        return false;
      };
    go(0, b.in, 3);
    return w;
  }
}
const same = (t, a, b) => (t === 'I' ? a % 2 === b % 2 : a === b);

// ---------- 12. Comanda maldita ----------
export const ING = ['Tomate', 'Queso', 'Champiñón', 'Salami', 'Aceituna', 'Piña', 'Cebolla', 'Gamba', 'Pimiento'];
class Comanda extends Juego {
  constructor(o) {
    super(o);
    this.nivel = clamp(Number(this.opts.nivel) || 2, 1, 5);
    this.left = 110;
    this.meta = [10, 14, 15, 16, 17][this.nivel - 1];
    this.ok = 0;
    this.bad = 0;
    const s = this.shuffle(ING.map((_, i) => i));
    this.has = Object.fromEntries(this.ids.map((p, i) => [p, s.filter((_, j) => j % this.ids.length === i)]));
    this.pz = {};
    for (const p of this.ids) this.order(p);
    this.mix = 30;
  }
  order(p) {
    const mine = this.has[p],
      n = 2 + Math.min(2, Math.floor(this.ok / 3)),
      oth = this.shuffle(ING.map((_, i) => i).filter((i) => !mine.includes(i))).slice(0, n);
    this.pz[p] = {
      need: this.shuffle([...oth, ...(this.rng() < 0.5 ? [this.pick(mine)] : [])]),
      put: [],
      t: Math.max(12.5, 27 - this.ok * 0.9),
    };
  }
  input(p, m) {
    if (this.result) return;
    if (m.a === 'pon' && this.has[p].includes(m.i) && this.ids.includes(m.q)) {
      const z = this.pz[m.q];
      if (z.need.includes(m.i) && !z.put.includes(m.i)) {
        z.put.push(m.i);
        this.emit([...new Set([p, m.q])], 'pon', { i: m.i, de: p });
      } else {
        this.fail(m.q, `${this.name(p)} ha puesto ${ING[m.i].toLowerCase()} donde no iba.`);
      }
    } else if (m.a === 'horno') {
      const z = this.pz[p];
      if (z.put.length === z.need.length) {
        this.ok++;
        this.emit(null, 'servida', { p });
        if (this.ok >= this.meta) return this.end(this.ids, `Catorce pizzas servidas. Bruno está contento.`);
        this.order(p);
      } else this.emit(p, 'no', { txt: 'Todavía faltan ingredientes.' });
    }
  }
  fail(p, txt) {
    this.bad++;
    this.emit(null, 'quemada', { p, txt });
    if (this.bad >= 5) return this.end([], 'Cinco pizzas echadas a perder. Bruno sale de la cocina.', { by: 'bruno', scare: this.ids });
    this.order(p);
  }
  tick(dt) {
    if (this.result) return;
    this.time += dt;
    this.left -= dt;
    for (const p of this.ids) {
      const z = this.pz[p];
      if ((z.t -= dt) <= 0) this.fail(p, `La pizza de ${this.name(p)} se ha enfriado.`);
      if (this.result) return;
    }
    if ((this.mix -= dt) <= 0) {
      this.mix = Math.max(16, 30 - this.ok);
      const s = this.shuffle(ING.map((_, i) => i));
      this.ids.forEach((p, i) => {
        this.has[p] = s.filter((_, j) => j % this.ids.length === i);
      });
      this.emit(null, 'cambio');
    }
    if (this.left <= 0) this.end([], `Se cierra la cocina con ${this.ok} de ${this.meta} pizzas.`, { by: 'bruno', scare: this.ids });
  }
  view(p) {
    const z = this.pz[p];
    return {
      rol: 'pizzero',
      left: Math.ceil(this.left),
      ok: this.ok,
      bad: this.bad,
      meta: this.meta,
      has: this.has[p],
      z: { need: z.need, put: z.put, t: Math.ceil(z.t) },
      mix: Math.ceil(this.mix),
    };
  }
  bot(p, dt) {
    if (!this.ready(p, dt, 2.3)) return;
    const z = this.pz[p];
    if (z.put.length === z.need.length) return this.input(p, { a: 'horno' });
    for (const q of this.ids)
      for (const i of this.pz[q].need)
        if (!this.pz[q].put.includes(i) && this.has[p].includes(i) && this.rng() < 0.6) return this.input(p, { a: 'pon', i, q });
  }
}

export const JUEGOS = {
  caza: {
    n: 'Un guardia contra dos muñecos',
    tipo: '2 contra 1',
    min: 2,
    hz: 10,
    C: Caza,
    que: 'Uno defiende la oficina. Los otros dos son los muñecos.',
    como: [
      'Guardia: aguanta de 12 a 6. Con la puerta cerrada y la luz encendida, el muñeco se va.',
      'Muñecos: id de sala en sala. Si la cámara os mira, tardáis más en moveros.',
      'En una puerta abierta, esperad a que se llene la barra y pulsad «Entrar».',
      'Atacad a la vez por los dos lados. Cada muñeco tiene un poder.',
    ],
  },
  control: {
    n: 'Sala de control dividida',
    tipo: 'Cooperativo',
    min: 2,
    hz: 10,
    C: Control,
    que: 'Tres puestos, tres pantallas y una sola oficina.',
    como: [
      'Vigía: solo ve las cámaras y el señuelo. Grita dónde están.',
      'Puertas: solo maneja puertas y luces. No ve las cámaras.',
      'Ingeniería: carga el generador y arregla lo que se rompe. Nadie más ve la energía.',
    ],
  },
  traidor: {
    n: 'El saboteador',
    tipo: 'Con traidor',
    min: 3,
    hz: 10,
    C: Traidor,
    que: 'Los tres sois guardias. Uno quiere que os pillen.',
    como: [
      'Los tres manejáis la misma oficina: puertas, luces y cámaras.',
      'Quien sabotea funde luces, gasta energía y llama a los muñecos sin que se sepa quién ha sido.',
      'El registro dice desde dónde se hizo cada sabotaje. Mirad quién estaba allí.',
      'Pulsad «Reunión» para hablar y votar. Si echáis a un inocente, perdéis.',
    ],
  },
  carrera: {
    n: 'Carrera de señuelos',
    tipo: 'Todos contra todos',
    min: 2,
    hz: 10,
    C: Carrera,
    que: 'Una oficina por persona. Mándale tus muñecos a otro.',
    como: [
      'Cada cual defiende su oficina. Todas empiezan igual.',
      '«Enviar» saca a un muñeco de la tuya y lo mete en la de otra persona.',
      'Cada 25 segundos se vuelven más rápidos. Gana quien quede en pie.',
    ],
  },
  mantenimiento: {
    n: 'Mantenimiento a ciegas',
    tipo: 'Cooperativo',
    min: 2,
    hz: 10,
    C: Mantenimiento,
    que: 'Tres averías, poco tiempo y algo que patrulla.',
    como: [
      'Radar: ves al muñeco y los colores de cada cuadro. Díctaselos a los demás y haz ruido para desviarlo.',
      'Quien repara: ve al trastero, al comedor y al pasillo derecho, y pulsa los colores que te dicten. Si nadie te los dice, tardas seis segundos en encontrar el esquema.',
      'Si se acerca, escóndete. Tres capturas y se acabó.',
    ],
  },
  relevo: {
    n: 'Relevo',
    tipo: 'Cooperativo',
    min: 3,
    hz: 10,
    C: Control,
    opts: { relevo: 1 },
    que: 'La sala de control, pero cambiáis de puesto cada 25 segundos.',
    como: ['Mismas reglas que la sala de control.', 'Cada 25 segundos pasáis al puesto siguiente. Contad qué dejáis a medias.'],
  },
  quieto: {
    n: 'No te muevas',
    tipo: 'Todos contra todos',
    min: 2,
    hz: 15,
    C: Quieto,
    que: 'Cruza el pasillo. Si Bruno se gira y te mueves, vuelves atrás.',
    como: [
      'Mantén pulsado para andar o correr. Suelta para parar.',
      'Corriendo tardas más en frenar.',
      'Cuando oigas el gruñido, se está girando.',
      'Puedes empujar a quien tengas cerca.',
    ],
  },
  orquesta: {
    n: 'La orquesta',
    tipo: 'Todos contra todos',
    min: 2,
    hz: 10,
    C: Orquesta,
    que: 'Repite la melodía de los muñecos. Cada ronda, una nota más.',
    como: [
      'Escucha y mira quién toca.',
      'Repite el orden. Si pone «al revés», empieza por el final.',
      'Tienes tres vidas. Desde la ronda 7, quien termina en último lugar también pierde una.',
    ],
  },
  escondite: {
    n: 'Escondite',
    tipo: 'Todos contra todos',
    min: 2,
    hz: 10,
    C: Escondite,
    que: 'Dos se esconden y una persona busca. Luego cambiáis.',
    como: [
      'Elige sala para esconderte. Las mejores valen 3 puntos.',
      'Quien busca recibe cuatro pistas y abre dos salas. Cada captura vale 3 puntos.',
      'Todos buscáis dos veces.',
    ],
  },
  ojo: {
    n: 'Ojo a la cámara',
    tipo: 'Todos contra todos',
    min: 2,
    hz: 10,
    C: Ojo,
    que: 'La imagen se corta un segundo. ¿Quién ha cambiado?',
    como: [
      'Memoriza la cámara.',
      'Al volver, alguien se ha ido, ha llegado o se ha girado. A veces, nadie.',
      'Cuanto antes aciertes, más puntos. Fallar resta.',
    ],
  },
  fusibles: {
    n: 'Cuadro de fusibles',
    tipo: 'Todos contra todos',
    min: 2,
    hz: 10,
    C: Fusibles,
    que: 'Lleva la corriente de un lado al otro antes que nadie.',
    como: [
      'Pulsa una pieza para girarla y une la entrada con la salida.',
      'Cada cuadro resuelto deja a oscuras a los demás unos segundos.',
      'Gana quien complete cuatro.',
    ],
  },
  comanda: {
    n: 'Comanda maldita',
    tipo: 'Cooperativo',
    min: 2,
    hz: 10,
    C: Comanda,
    que: 'Tu pizza lleva ingredientes que tienen los demás. Pídelos a gritos.',
    como: [
      'Solo tú ves lo que lleva tu pizza.',
      'Pon tus ingredientes en la pizza de quien te los pida.',
      'Cuando esté completa, al horno. Catorce pizzas en 110 segundos, y cada una con más prisa.',
      'Cinco pizzas echadas a perder y sale Bruno.',
    ],
  },
};
export const ORDEN = Object.keys(JUEGOS);
