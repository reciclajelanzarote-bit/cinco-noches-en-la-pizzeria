// Reglas del juego. Sin pantalla ni sonido: así se puede simular miles de noches en pruebas.

export const HOUR_SECONDS = 45;
export const HOURS = ['12 AM', '1 AM', '2 AM', '3 AM', '4 AM', '5 AM', '6 AM'];

export const CAMS = [
  { id: 'CAM-01', room: 'stage', name: 'Escenario' },
  { id: 'CAM-02', room: 'dining', name: 'Comedor' },
  { id: 'CAM-03', room: 'reef', name: 'Rincón Marino' },
  { id: 'CAM-04', room: 'hallL', name: 'Pasillo izquierdo' },
  { id: 'CAM-05', room: 'cornerL', name: 'Trastero izquierdo' },
  { id: 'CAM-06', room: 'hallR', name: 'Pasillo derecho' },
  { id: 'CAM-07', room: 'kitchen', name: 'Cocina' }
];

export const CAST = {
  bruno: { name: 'Bruno', role: 'El toro pizzero' },
  tima: { name: 'Tima', role: 'La cabra del timple' },
  otto: { name: 'Otto', role: 'El búho batería' },
  tiko: { name: 'Tiko', role: 'El tiburón marinero' }
};
export const KINDS = Object.keys(CAST);

// Hacia dónde puede avanzar cada uno desde cada sala. DL y DR son las puertas de la oficina.
const NEXT = {
  bruno: { stage: ['dining'], dining: ['kitchen'], kitchen: ['hallR'], hallR: ['DR'], hallL: ['dining'], cornerL: ['hallL'], reef: ['dining'] },
  tima: { stage: ['dining'], dining: ['hallL'], hallL: ['cornerL'], cornerL: ['DL'], kitchen: ['dining'], hallR: ['dining'], reef: ['hallL'] },
  otto: { stage: ['dining'], dining: ['kitchen', 'hallR'], kitchen: ['hallR'], hallR: ['DR'], hallL: ['dining'], cornerL: ['hallL'], reef: ['dining'] }
};
// Salas comunicadas: el señuelo solo se oye en las contiguas.
export const ADJACENT = {
  stage: ['dining'],
  dining: ['stage', 'hallL', 'hallR', 'kitchen'],
  reef: ['dining', 'hallL'],
  hallL: ['dining', 'cornerL', 'reef', 'DL'],
  cornerL: ['hallL', 'DL'],
  hallR: ['dining', 'kitchen', 'DR'],
  kitchen: ['dining', 'hallR']
};

export const NIGHT_LEVELS = {
  1: { bruno: 0, tima: 4, otto: 2, tiko: 0 },
  2: { bruno: 1, tima: 5, otto: 3, tiko: 2 },
  3: { bruno: 3, tima: 6, otto: 5, tiko: 4 },
  4: { bruno: 5, tima: 8, otto: 7, tiko: 6 },
  5: { bruno: 8, tima: 11, otto: 10, tiko: 9 },
  6: { bruno: 14, tima: 16, otto: 16, tiko: 14 }
};

export const LURE_COOLDOWN = 12;
export const LURE_COST = 1.2;
const STEP = 0.05;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function seededRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Night {
  constructor({ night = 1, levels = null, rng = Math.random } = {}) {
    this.night = night; // 1..6, o 7 para la noche personalizada
    this.rng = rng;
    const base = levels || NIGHT_LEVELS[night] || NIGHT_LEVELS[1];
    this.levels = {};
    for (const k of KINDS) this.levels[k] = clamp(Math.round(Number(base[k]) || 0), 0, 20);
    this.time = 0;
    this.hour = 0;
    this.power = 100;
    this.door = { L: false, R: false };
    this.light = { L: false, R: false };
    this.camOpen = false;
    this.cam = 0;
    this.blackout = null; // { t, stage } cuando no queda energía
    this.lureCd = 0;
    this.lures = 0;
    this.result = null; // { type:'win'|'loss', by }
    this.events = [];
    this.stats = { repelled: 0, lured: 0, camTime: 0, doorTime: 0 };
    this.acc = 0;
    this.c = {};
    for (const k of KINDS) {
      this.c[k] = { at: k === 'tiko' ? 'reef' : 'stage', next: 4 + rng() * 3, wait: 0, leave: 0 };
    }
    Object.assign(this.c.tiko, { stage: 0, seen: 0, run: 0, hits: 0 });
  }

  emit(type, data = {}) { this.events.push({ type, ...data }); }
  drain() { const e = this.events; this.events = []; return e; }
  between(a, b) { return a + this.rng() * (b - a); }

  get usage() {
    if (this.blackout) return 0;
    return +this.door.L + +this.door.R + +this.light.L + +this.light.R + +this.camOpen;
  }
  get room() { return this.camOpen ? CAMS[this.cam].room : null; }
  get active() { return !this.result && !this.blackout; }

  level(k) {
    const base = this.levels[k];
    if (base === 0) return 0; // 0 significa apagado de verdad
    return Math.min(20, base + (this.hour >= 2 ? 1 : 0) + (this.hour >= 4 ? 1 : 0));
  }

  // --- acciones del jugador ---
  toggleDoor(side) {
    if (!this.active) return false;
    this.door[side] = !this.door[side];
    this.emit('door', { side, closed: this.door[side] });
    return true;
  }
  toggleLight(side) {
    if (!this.active) return false;
    const on = !this.light[side];
    this.light.L = this.light.R = false;
    this.light[side] = on;
    this.emit('light', { side, on });
    if (on && this.atDoor(side)) this.emit('reveal', { side, who: this.atDoor(side) });
    return true;
  }
  setCam(open) {
    if (!this.active || this.camOpen === open) return false;
    this.camOpen = open;
    if (open) this.light.L = this.light.R = false;
    this.emit('monitor', { open });
    return true;
  }
  selectCam(i) {
    if (!this.active || !CAMS[i]) return false;
    this.cam = i;
    this.emit('cam', { i });
    return true;
  }
  lureChance() { return clamp(0.95 - this.lures * 0.05, 0.4, 0.95); }
  lure() {
    if (!this.active || !this.camOpen || this.lureCd > 0) return false;
    const room = CAMS[this.cam].room;
    const chance = this.lureChance(); // el Sistema aprende: cada uso funciona un poco peor
    this.lures += 1;
    this.lureCd = LURE_COOLDOWN;
    this.power = Math.max(0, this.power - LURE_COST);
    const moved = [];
    for (const k of ['bruno', 'tima', 'otto']) {
      const c = this.c[k];
      if (this.levels[k] === 0 || !ADJACENT[room].includes(c.at) || this.rng() > chance + (k === 'tima' ? 0.2 : 0)) continue;
      this.move(k, room);
      c.next = this.between(6, 9);
      moved.push(k);
    }
    this.stats.lured += moved.length;
    this.emit('lure', { room, moved });
    return true;
  }

  atDoor(side) {
    const spot = side === 'L' ? 'DL' : 'DR';
    return ['bruno', 'tima', 'otto'].find((k) => this.c[k].at === spot) || null;
  }

  move(k, to) {
    const c = this.c[k];
    const from = c.at;
    c.at = to;
    if (to === 'DL' || to === 'DR') {
      c.wait = this.between(6.5, 9) - this.level(k) * 0.13 + Math.max(0, 3 - this.night) * 1.6; // más margen al empezar
      c.leave = this.between(4.5, 8);
    }
    this.emit('move', { who: k, from, to });
  }

  attack(k) {
    if (this.result) return;
    this.result = { type: 'loss', by: k, hour: this.hour, blackout: !!this.blackout };
    this.camOpen = false;
    this.emit('attack', { who: k });
  }

  tick(dt) {
    this.acc += clamp(dt, 0, 1);
    while (this.acc >= STEP && !this.result) {
      this.acc -= STEP;
      this.step(STEP);
    }
  }

  step(dt) {
    this.time += dt;
    const h = Math.min(6, Math.floor(this.time / HOUR_SECONDS + 1e-9));
    if (h !== this.hour) {
      this.hour = h;
      if (h >= 6) {
        this.result = { type: 'win', blackout: !!this.blackout, power: this.power };
        this.camOpen = false;
        this.emit('win');
        return;
      }
      this.emit('hour', { hour: h });
    }
    if (this.blackout) return this.stepBlackout(dt);

    this.lureCd = Math.max(0, this.lureCd - dt);
    if (this.camOpen) this.stats.camTime += dt;
    if (this.door.L || this.door.R) this.stats.doorTime += dt;

    const n = Math.min(6, this.night);
    this.power -= (0.125 + n * 0.01 + this.usage * 0.165) * dt;
    if (this.power <= 0) {
      this.power = 0;
      this.door = { L: false, R: false };
      this.light = { L: false, R: false };
      this.camOpen = false;
      this.blackout = { t: 0, stage: 0, until: this.between(4, 9) };
      this.emit('blackout');
      return;
    }
    for (const k of ['bruno', 'tima', 'otto']) {
      this.stepWalker(k, dt);
      if (this.result) return;
    }
    this.stepRunner(dt);
  }

  // Sin luz: silencio, luego los ojos y la cajita de música de Bruno, oscuridad total y ataque.
  stepBlackout(dt) {
    const b = this.blackout;
    b.t += dt;
    if (b.t < b.until) return;
    b.t = 0;
    b.stage += 1;
    if (b.stage === 1) { b.until = this.between(7, 15) * (this.night >= 5 ? 0.6 : 1); this.emit('eyes'); }
    else if (b.stage === 2) { b.until = this.between(2, 5); this.emit('dark'); }
    else this.attack('bruno');
  }

  stepWalker(k, dt) {
    const c = this.c[k];
    if (this.levels[k] === 0) return;
    if (c.at === 'DL' || c.at === 'DR') {
      const side = c.at === 'DL' ? 'L' : 'R';
      if (this.door[side]) {
        // Otto odia la luz: iluminarlo tras la puerta lo echa antes.
        c.leave -= dt * (k === 'otto' && this.light[side] ? 2.5 : 1);
        if (c.leave <= 0) {
          this.stats.repelled += 1;
          this.emit('repelled', { who: k, side });
          this.move(k, 'dining');
          c.next = this.between(5, 9);
        }
      } else {
        c.wait -= dt;
        if (c.wait <= 0) this.attack(k);
      }
      return;
    }
    // Bruno se queda quieto mientras lo miras.
    if (k === 'bruno' && this.room === c.at) { c.next = Math.max(c.next, 1.2); return; }
    c.next -= dt;
    if (c.next > 0) return;
    c.next = this.between(4.4, 5.6);
    if (this.rng() * 20 >= this.level(k)) return;
    const opts = NEXT[k][c.at];
    const to = opts[Math.floor(this.rng() * opts.length)];
    if ((to === 'DL' && this.atDoor('L')) || (to === 'DR' && this.atDoor('R'))) return;
    this.move(k, to);
  }

  // Tiko: si no vigilas el Rincón Marino, sale poco a poco y acaba corriendo a la puerta izquierda.
  stepRunner(dt) {
    const t = this.c.tiko;
    if (this.levels.tiko === 0) return;
    if (t.at === 'hallL') {
      t.run -= dt;
      if (t.run > 0) return;
      if (this.door.L) {
        const drain = Math.min(8, 2 + t.hits * 2);
        t.hits += 1;
        this.power = Math.max(0.01, this.power - drain);
        this.stats.repelled += 1;
        t.at = 'reef';
        t.stage = 0;
        t.next = this.between(8, 12);
        this.emit('bang', { drain });
      } else this.attack('tiko');
      return;
    }
    if (this.room === 'reef') { t.seen = 5; return; }
    t.seen = Math.max(0, t.seen - dt);
    if (t.seen > 0) return;
    t.next -= dt;
    if (t.next > 0) return;
    t.next = this.between(5, 6.4);
    if (this.rng() * 20 >= this.level('tiko')) return;
    t.stage += 1;
    if (t.stage >= 3) {
      t.at = 'hallL';
      t.run = 3.6;
      this.emit('run');
    } else this.emit('stage', { stage: t.stage });
  }
}
