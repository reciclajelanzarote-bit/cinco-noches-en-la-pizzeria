// Reglas del juego. Sin pantalla ni sonido: así se puede simular miles de noches en pruebas.

export const HOUR_SECONDS = 45;
export const HOURS = ['12 AM', '1 AM', '2 AM', '3 AM', '4 AM', '5 AM', '6 AM'];

export const CAMS = [
  { id: 'CAM-01', room: 'stage', name: 'Escenario' },
  { id: 'CAM-02', room: 'dining', name: 'Comedor' },
  { id: 'CAM-03', room: 'reef', name: 'Rincón de Pingo' },
  { id: 'CAM-04', room: 'hallL', name: 'Pasillo izquierdo' },
  { id: 'CAM-05', room: 'cornerL', name: 'Almacén' },
  { id: 'CAM-06', room: 'hallR', name: 'Pasillo derecho' },
  { id: 'CAM-07', room: 'kitchen', name: 'Obrador' },
  // el taller de Remiendo: solo en el modo normal, sin altavoz para el señuelo y sin averías
  { id: 'CAM-08', room: 'taller', name: 'Partes y Servicio' },
  // el cuarto de la hiena (segunda parte)
  { id: 'CAM-09', room: 'guarida', name: 'Cuarto de Risco' },
];
// las siete salas por las que andan los demás (lo que usa el multijugador)
export const CAMS_SALAS = CAMS.filter((c) => c.room !== 'taller' && c.room !== 'guarida');

export const CAST = {
  bruno: { name: 'Berta', role: 'La hipopótama pastelera' },
  tima: { name: 'Jacinta', role: 'La jirafa' },
  otto: { name: 'Vico', role: 'El murciélago' },
  tiko: { name: 'Pingo', role: 'El pingüino de cuerda' },
};
export const KINDS = Object.keys(CAST);

// Hacia dónde puede avanzar cada uno desde cada sala. DL y DR son las puertas de la oficina.
const NEXT = {
  bruno: {
    stage: ['dining'],
    dining: ['kitchen'],
    kitchen: ['hallR'],
    hallR: ['DR'],
    hallL: ['dining'],
    cornerL: ['hallL'],
    reef: ['dining'],
  },
  tima: {
    stage: ['dining'],
    dining: ['hallL'],
    hallL: ['cornerL'],
    cornerL: ['DL'],
    kitchen: ['dining'],
    hallR: ['dining'],
    reef: ['hallL'],
  },
  otto: {
    stage: ['dining'],
    dining: ['kitchen', 'hallR'],
    kitchen: ['hallR'],
    hallR: ['DR'],
    hallL: ['dining'],
    cornerL: ['hallL'],
    reef: ['dining'],
  },
};
// Salas comunicadas: el señuelo solo se oye en las contiguas.
export const ADJACENT = {
  stage: ['dining'],
  dining: ['stage', 'hallL', 'hallR', 'kitchen'],
  reef: ['dining', 'hallL'],
  hallL: ['dining', 'cornerL', 'reef', 'DL'],
  cornerL: ['hallL', 'DL'],
  hallR: ['dining', 'kitchen', 'DR'],
  kitchen: ['dining', 'hallR'],
  guarida: [],
  taller: [], // apartado: el señuelo no llega desde ni hasta él
};

// Tres maneras de jugar las noches: con ayuda, normal y experta (todos más activos y algo más de gasto)
export function modo(night, dif = 'normal') {
  const b = NIGHT_LEVELS[night];
  if (dif === 'experto' && b)
    return {
      levels: Object.fromEntries([...KINDS, 'quinto'].map((k) => [k, b[k] ? Math.min(20, b[k] + [8, 8, 8, 6, 3, 2][night - 1]) : 0])),
      drain: 1.04,
    };
  // con ayuda: vienen menos, tardan más en entrar por la puerta y la energía dura más
  if (dif === 'ayuda')
    return {
      levels: b ? Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v && Math.max(1, Math.round(v * 0.65))])) : null,
      drain: 0.7,
      margen: 2.5,
    };
  return { levels: null, drain: 1 };
}
export const NIGHT_LEVELS = {
  1: { bruno: 0, tima: 4, otto: 2, tiko: 0 },
  2: { bruno: 1, tima: 5, otto: 3, tiko: 2 },
  3: { bruno: 2, tima: 5, otto: 4, tiko: 3 },
  4: { bruno: 3, tima: 6, otto: 5, tiko: 5 },
  5: { bruno: 3, tima: 6, otto: 5, tiko: 5, quinto: 3 },
  6: { bruno: 4, tima: 7, otto: 6, tiko: 6, quinto: 4 },
};
// en las dos últimas, Remiendo no se levanta hasta bien entrada la noche (hora), como a pie
const SILLA = { 5: 3, 6: 2 };
// La cajita de música del taller (cámara 8): segundos que tarda en vaciarse y en llenarse dándole cuerda
export const CUERDA = { 5: 40, 6: 35, 7: 40 };
export const DAR_CUERDA = 4;
export const POCA_CUERDA = 0.3;

// Cada noche el Sistema añade un truco. 1: Tima muerde los cables del trastero hasta que la alejas con el señuelo. 2: Tiko. 3: Bruno y cámaras que se caen. 4: puertas que se calientan. 5 y 6: además miente y abre puertas. Desde la 3 hay amagos: hace como que se va y vuelve.
export const RULES = {
  1: { gnaw: true },
  2: { gnaw: true },
  3: { gnaw: true, fault: true, amago: 0.2 },
  4: { gnaw: true, heat: true, amago: 0.25 },
  5: { gnaw: true, fault: true, heat: true, lies: true, amago: 0.15 },
  6: { gnaw: true, fault: true, heat: true, lies: true, amago: 0.2 },
};
export const GNAW_WAIT = 3;
export const HEAT_MAX = 13;
export const JAM_TIME = 4.5;
export const FIX_TIME = 2.2;
export const LURE_COOLDOWN = 12;
export const LURE_COST = 1.2;
export const TOQUE = 0.05;
const STEP = 0.05;
// Margen extra ante la puerta (segundos) y gasto de base (% por segundo) de cada noche. La 7 es la personalizada
const MARGEN = [0, 3.2, 2.9, 2.6, 2.4, 3.4, 3.0, 0],
  BASE = [0, 0.122, 0.13, 0.142, 0.15, 0.142, 0.134];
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
  constructor({ night = 1, levels = null, rng = Math.random, rules = null, hourSeconds = HOUR_SECONDS, drain = 1, margen = 0 } = {}) {
    this.margen = margen;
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
    this.hourSeconds = hourSeconds;
    this.length = hourSeconds * 6;
    this.drainK = drain;
    this.rules = rules || RULES[night] || {};
    this.heat = { L: 0, R: 0 };
    this.jam = { L: 0, R: 0 };
    this.fault = null; // { cam, fix } cámara caída; fix cuenta el reinicio
    this.hack = null; // { side, t } el Sistema avisa y abre una puerta
    this.nextFault = this.rules.fault ? this.between(22, 34) : Infinity;
    this.nextLie = this.rules.lies ? this.between(16, 28) : Infinity;
    this.c = {};
    for (const k of KINDS) {
      this.c[k] = { at: k === 'tiko' ? 'reef' : 'stage', next: 4 + rng() * 3, wait: 0, leave: 0 };
    }
    Object.assign(this.c.tiko, { stage: 0, seen: 0, run: 0, hits: 0 });
    // el quinto traje solo sale en la personalizada: espera en el taller (cámara 8)
    const q = clamp(Math.round(Number(base.quinto) || 0), 0, 20);
    if (q) {
      this.levels.quinto = q;
      // desde: cuándo echa a andar la cajita; cuerda: de 0 a 1; cuenta: lo que tarda en irse con ella parada
      this.c.quinto = {
        at: 'taller',
        next: rng() * 6,
        wait: 0,
        leave: 0,
        desde: (SILLA[night] || 0) * hourSeconds,
        cuerda: 1,
        cuenta: null,
      };
    }
  }

  emit(type, data = {}) {
    this.events.push({ type, ...data });
  }
  drain() {
    const e = this.events;
    this.events = [];
    return e;
  }
  between(a, b) {
    return a + this.rng() * (b - a);
  }

  get usage() {
    if (this.blackout) return 0;
    return +this.door.L + +this.door.R + +this.light.L + +this.light.R + +this.camOpen + (this.gnawing ? 2 : 0);
  }
  get gnawing() {
    return !!this.rules.gnaw && this.c.tima.at === 'cornerL' && this.c.tima.gnaw >= GNAW_WAIT;
  }
  get dead() {
    return this.camOpen && this.fault?.cam === this.cam;
  }
  get room() {
    return this.camOpen && !this.dead ? CAMS[this.cam].room : null;
  } // con la cámara caída no vigilas a nadie
  watching(room) {
    return this.room === room;
  }
  get active() {
    return !this.result && !this.blackout;
  }

  level(k) {
    const base = this.levels[k];
    if (base === 0) return 0; // 0 significa apagado de verdad
    return Math.min(20, base + (this.hour >= 2 ? 1 : 0) + (this.hour >= 4 ? 1 : 0));
  }

  // --- acciones del jugador ---
  toggleDoor(side) {
    if (!this.active) return false;
    if (this.jam[side] > 0) {
      this.emit('stuck', { side });
      return false;
    }
    this.door[side] = !this.door[side];
    this.emit('door', { side, closed: this.door[side] });
    return true;
  }
  toggleLight(side) {
    if (!this.active) return false;
    const on = !this.light[side];
    this.light.L = this.light.R = false;
    this.light[side] = on;
    if (on) this.power = Math.max(0.01, this.power - TOQUE); // encender cuesta: dar toques no sale gratis
    this.emit('light', { side, on });
    if (on && this.atDoor(side)) this.emit('reveal', { side, who: this.atDoor(side) });
    return true;
  }
  setCam(open) {
    if (!this.active || this.camOpen === open) return false;
    this.camOpen = open;
    this.winding = false;
    if (this.fault) this.fault.fix = 0;
    if (open) this.light.L = this.light.R = false;
    this.emit('monitor', { open });
    return true;
  }
  selectCam(i) {
    if (!this.active || !CAMS[i]) return false;
    if (this.fault && i !== this.cam) this.fault.fix = 0;
    this.cam = i;
    this.winding = false;
    this.emit('cam', { i });
    return true;
  }
  repair() {
    if (!this.active || !this.dead || this.fault.fix > 0) return false;
    this.fault.fix = 0.001;
    this.emit('fixing');
    return true;
  }
  // se mantiene pulsado: solo sirve mirando la cámara 8 con él en la silla
  wind(on) {
    this.winding = !!on && this.active && this.room === 'taller' && this.c.quinto?.at === 'taller';
    return this.winding;
  }
  lureChance() {
    return clamp(0.95 - this.lures * 0.05, 0.4, 0.95);
  }
  lure() {
    if (!this.active || !this.room || !ADJACENT[this.room].length || this.lureCd > 0) return false;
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
    return ['bruno', 'tima', 'otto', 'quinto'].find((k) => this.c[k]?.at === spot) || null;
  }

  move(k, to) {
    const c = this.c[k];
    const from = c.at;
    if (k === 'tima') {
      if (this.gnawing) this.emit('gnawend', { lured: to === 'hallL' });
      c.gnaw = 0;
    }
    c.at = to;
    if (to === 'DL' || to === 'DR') {
      c.wait = (k === 'quinto' ? 1.5 : 0) + this.between(6.5, 9) - this.level(k) * 0.07 - Math.max(0, this.level(k) - 12) * 0.185 + MARGEN[this.night] + this.margen + (c.amago ? 2.5 : 0); // más margen al empezar y tras un amago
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
    const h = Math.min(6, Math.floor(this.time / this.hourSeconds + 1e-9));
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
    this.power -= (BASE[n] + this.usage * 0.142) * dt * this.drainK;
    if (this.power <= 0) {
      this.power = 0;
      this.door = { L: false, R: false };
      this.light = { L: false, R: false };
      this.camOpen = false;
      this.blackout = { t: 0, stage: 0, until: this.between(4, 9) };
      this.emit('blackout');
      return;
    }
    this.stepTricks(dt);
    for (const k of ['bruno', 'tima', 'otto']) {
      this.stepWalker(k, dt);
      if (this.result) return;
    }
    this.stepRunner(dt);
    if (!this.result) this.stepSuit(dt);
  }

  // El quinto traje: no hace caso al señuelo y, ya de pie, no se para porque lo mires. Arrastra una pierna y, si le cierras, golpea.
  stepSuit(dt) {
    const c = this.c.quinto;
    if (!c) return;
    if (c.at === 'DL' || c.at === 'DR') {
      const side = c.at === 'DL' ? 'L' : 'R';
      if (this.door[side]) {
        c.leave -= dt;
        if (c.leave <= 0) {
          // antes de irse, descarga la garra contra la puerta: te cuesta energía
          const drain = this.night === 7 ? 2 : 1;
          this.power = Math.max(0.01, this.power - drain);
          this.stats.repelled += 1;
          this.emit('golpe', { side, drain });
          // y vuelve a su silla: la cajita empieza otra vez llena
          this.move('quinto', 'taller');
          c.cuerda = 1;
          c.cuenta = null;
        }
      } else if ((c.wait -= dt) <= 0) this.attack('quinto');
      return;
    }
    if (c.at === 'taller') return this.stepBox(dt);
    c.next -= dt;
    if (c.next > 0) return;
    c.next = this.between(6, 7.5);
    if (this.rng() * 20 >= this.level('quinto')) return;
    const to = { stage: ['dining'], dining: ['hallL', 'hallR'], hallL: ['DL'], hallR: ['DR'] }[c.at];
    const next = to[Math.floor(this.rng() * to.length)];
    if ((next === 'DL' && this.atDoor('L')) || (next === 'DR' && this.atDoor('R'))) return;
    this.move('quinto', next);
  }

  // En la silla solo le sujeta la cajita: con cuerda no sale; parada, cuenta unos segundos y se va
  stepBox(dt) {
    const c = this.c.quinto;
    if (this.time < c.desde) return;
    if (this.time - dt < c.desde) this.emit('cuerda', { estado: 'marcha' });
    const era = c.cuerda;
    if (this.winding && this.watching('taller')) c.cuerda = Math.min(1, c.cuerda + dt / DAR_CUERDA);
    else c.cuerda = Math.max(0, c.cuerda - dt / (CUERDA[this.night] || CUERDA[7]));
    if (c.cuerda > 0) {
      if (era >= POCA_CUERDA && c.cuerda < POCA_CUERDA) this.emit('cuerda', { estado: 'poca' });
      c.cuenta = null;
      return;
    }
    if (c.cuenta === null) {
      c.cuenta = this.between(5, 8);
      this.emit('cuerda', { estado: 'vacia' });
    }
    if ((c.cuenta -= dt) > 0) return;
    this.winding = false;
    c.next = this.between(6, 7.5);
    this.move('quinto', 'stage');
  }

  forceOpen(side) {
    this.door[side] = false;
    this.emit('door', { side, closed: false });
  }
  // Los trucos del Sistema. Todos avisan y todos tienen respuesta.
  stepTricks(dt) {
    const R_ = this.rules,
      T = this.c.tima;
    if (R_.gnaw && T.at === 'cornerL') {
      const was = T.gnaw || 0;
      T.gnaw = was + dt;
      if (Math.floor((T.gnaw - GNAW_WAIT) / 4) > Math.floor((was - GNAW_WAIT) / 4) && T.gnaw >= GNAW_WAIT)
        this.emit('gnaw', { first: was < GNAW_WAIT });
    }
    if (R_.heat)
      for (const s of ['L', 'R']) {
        this.jam[s] = Math.max(0, this.jam[s] - dt);
        const was = this.heat[s];
        this.heat[s] = this.door[s] ? was + dt : Math.max(0, was - dt * 1.6);
        if (was < HEAT_MAX * 0.6 && this.heat[s] >= HEAT_MAX * 0.6) this.emit('hot', { side: s });
        if (this.heat[s] >= HEAT_MAX) {
          this.jam[s] = JAM_TIME;
          this.heat[s] = HEAT_MAX * 0.5;
          this.forceOpen(s);
          this.emit('jam', { side: s });
        }
      }
    if (R_.fault) {
      if (this.fault) {
        if (this.fault.fix > 0 && (this.fault.fix += dt) >= FIX_TIME) {
          const { cam } = this.fault;
          this.fault = null;
          this.nextFault = this.between(26, 42);
          this.emit('fixed', { cam });
        }
      } else if ((this.nextFault -= dt) <= 0) {
        // la que más falta hace es la que más falla
        this.fault = { cam: this.levels.tiko > 0 && this.rng() < 0.5 ? 2 : Math.floor(this.rng() * CAMS_SALAS.length), fix: 0 };
        this.emit('fault', { cam: this.fault.cam });
      }
    }
    if (R_.lies) {
      if (this.hack) {
        this.hack.t -= dt;
        if (this.hack.t <= 0) {
          const { side } = this.hack;
          this.hack = null;
          if (this.door[side]) {
            this.forceOpen(side);
            this.emit('override', { side });
          }
        }
      } else if ((this.nextLie -= dt) <= 0) {
        this.nextLie = this.between(20, 34);
        const shut = ['L', 'R'].filter((s) => this.door[s]);
        if (shut.length && this.rng() < 0.6) {
          const side = shut[Math.floor(this.rng() * shut.length)];
          this.hack = { side, t: 1.6 };
          this.emit('hack', { side });
        } else this.emit('lie', { side: this.rng() < 0.5 ? 'L' : 'R' });
      }
    }
  }

  // Sin luz: silencio, luego los ojos y la cajita de música de Bruno, oscuridad total y ataque.
  stepBlackout(dt) {
    const b = this.blackout;
    b.t += dt;
    if (b.t < b.until) return;
    b.t = 0;
    b.stage += 1;
    if (b.stage === 1) {
      b.until = this.between(7, 15) * (this.night >= 5 ? 0.6 : 1);
      this.emit('eyes');
    } else if (b.stage === 2) {
      b.until = this.between(2, 5);
      this.emit('dark');
    } else this.attack('bruno');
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
          // Amago: se aleja solo unos pasos y vuelve enseguida a por quien abre sin mirar
          c.amago = !c.amago && this.rng() < (this.rules.amago || 0);
          this.move(k, c.amago ? (side === 'L' ? 'cornerL' : 'hallR') : 'dining');
          c.next = c.amago ? this.between(1.8, 3) : this.between(5, 9);
          if (c.amago) this.emit('amago', { who: k, side });
        }
      } else {
        c.wait -= dt;
        if (c.wait <= 0) this.attack(k);
      }
      return;
    }
    // Bruno se queda quieto mientras lo miras.
    if (k === 'bruno' && this.watching(c.at)) {
      c.next = Math.max(c.next, 1.2);
      return;
    }
    c.next -= dt;
    if (c.next > 0) return;
    c.next = this.between(4.4, 5.6);
    if (!c.amago && this.rng() * 20 >= this.level(k)) return;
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
    if (this.watching('reef')) {
      if ((t.mira = (t.mira || 0) + dt) >= 0.4) t.seen = 5;
      return;
    } // un vistazo de verdad, no un parpadeo
    t.mira = 0;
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
