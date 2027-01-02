// Reglas de la oficina de Pizza Cometa: sin puertas. Máscara, linterna con pilas que no se recargan y cuerda para Pingo.
// DL y DR son los conductos de ventilación y DF la gran entrada de delante.
import { Night, ADJACENT, GNAW_WAIT, CAMS, LURE_COST, modo } from './engine.js';

export { modo };
export const SPOTS = { L: 'DL', R: 'DR', F: 'DF' };
export const GASTO_LUZ = 1.15; // % de pilas por segundo con la linterna encendida
export const GASTO_TELE = 0.05; // % por segundo con la tele puesta
export const TOQUE_LUZ = 0.25; // % por cada encendido
export const VAHO = 9; // segundos seguidos que se aguanta la máscara
export const DESEMPAÑAR = 4;
export const CUERDA_PINGO = { 2: 44, 3: 40, 4: 37, 5: 34, 6: 30, 7: 25 };
export const DAR_CUERDA_PINGO = 4;
export const DORMIR_PINGO = 2; // segundos de luz en la entrada para mandarlo a su rincón
export const COSTE_PINGO = 5; // % de pilas que cuesta, además de la luz
export const ESPANTAR = 0.6; // segundos de luz para echar al tiburón
export const GOLPES_TRASTO = 3; // manotazos en la mesa para echarlo a oscuras; con la luz encima le basta uno
export const MORDISCO = 7; // % de pilas que se lleva Risco si llega hasta la máscara
const NIVEL_RISCO = [0, 0, 0, 0, 3, 4, 5, 5]; // la hiena, desde la noche 4: en la 3 ya hay bastante que aprender
export const HAMBRE = 3.2; // lo que aguanta de más Berta delante de la máscara si no se le apagó el horno
export const HORNO = 1.1; // segundos de luz en el obrador para quitarle el hambre
export const VIEJOS = ['bruno', 'tima', 'otto'];
const NIVEL_VIEJO = [0, 0, 0, 3, 4, 5, 6, 5];
export const ROBO = [0, 8, 10, 12, 12, 12, 12, 18];
// Con la luz encendida sin parar, las pilas llenas duran unos dos minutos en las primeras noches y más en las últimas, que piden más luz.
// Antes la 1 y la 2 gastaban 4,2 y 2,3 veces más: se vaciaban en 21 y 38 segundos.
export const AHORRO = [1, 0.7, 0.7, 0.65, 0.6, 0.32, 0.23, 0.5];
export const OLVIDO = 7; // segundos de luz sin nadie delante: la linterna se apaga sola, que se olvida encendida
const AIRE = [0, 0.4, 0, 5, 5.4, 7.4, 9, 4]; // margen extra al empezar
// Al que se ha visto venir por la tele se le engaña pronto. El que llega sin que nadie lo haya mirado desconfía de la máscara
export const VISTO = 0.35; // segundos mirándolo en cualquier sala que no sea la suya
export const CAUTO = 12; // segundos de más que tarda en atacar el que se ha visto venir
const QUIETO = 5;
const DESCONFIA = [0, 0, 1.3, 1, 1.2, 1.4, 1.6, 1.4];
// Desde la noche 3 el que nadie ha visto venir no se cree la máscara hasta que se le deslumbra: linterna primero y máscara después
const SUSTO = [0, 0, 1, 1.4, 0, 0, 0, 0.5]; // el primero que se te pasa no castiga de más: castiga la costumbre (osadia)
export const CEGAR = 0.45;
const CORTESIA = [0, 0, 0, 4, 4.5, 5, 5, 3];
const MAS = { 1: { bruno: 7, tima: 11, otto: 9 }, 2: { bruno: 5, tima: 6, otto: 6 } }; // las dos primeras, más movidas que en el motor de base
const VIDAS = { otto: 1.6 }; // por los conductos se tarda más en mirar: Vico da un poco más de tiempo
// lo que pasa seguro en las dos primeras noches, para que nadie las termine sin haberse asustado
// una vez por noche, también las dos primeras, la pizzería cambia de regla un rato. [qué pasa, a qué segundo]
export const SUCESO = { 1: ['averia', 150], 2: ['recuento', 150], 3: ['cancion', 124], 4: ['recuento', 138], 5: ['tapa', 118], 6: ['funcion', 104] };
export const DURA_SUCESO = { averia: 15, recuento: 8, cancion: 14, funcion: 20, tapa: 30 };
const AVISO_SUCESO = { averia: 0.01, recuento: 3.5, cancion: 2, funcion: 4, tapa: 2.6 };
// Cada uno que llega sin que lo hayan mirado envalentona a los demás: cuesta más luz deslumbrarlos y esperan menos
export const OSADIA = { max: 4, luz: 0.55, prisa: 2.8 };
// Sin pilas no se acaba la noche: se queda todo a oscuras y uno solo viene a por ti. Cuando abre los ojos hay que tener
// la máscara puesta; cuando los cierra, quitársela y respirar. A la tercera que te pilla, ataca. A oscuras las horas corren más
export const APAGON = { fallos: 3, prisa: 0.35, vaho: 1.6 };
// además del suyo, desde la noche 4 cada noche repite uno ya conocido, y nunca a la misma hora
const OTRO_SUCESO = { 4: ['tapa'], 5: ['averia'], 6: ['tapa', 'recuento', 'cancion'] };
// Alguien empuja la tapa de un conducto: hay que sujetarla con las dos manos justo cuando empuja. Sujetar cansa, y entre empujón y empujón se descansa
export const TAPA = { golpes: 5, arma: [1.5, 2.7], empuja: 1.15, cansa: 0.4, repone: 0.5, aguanta: 2 };
const GUION = { 1: [24, 66, 104, 172, 208], 2: [40, 84, 128, 176, 212], 3: [52, 148, 205] };
// en las tres primeras la prisa crece con la noche: a las cuatro esperan bastante menos que a las doce
const APURA = [0, 2.2, 2.6, 4.6];

const CAMINOS = {
  bruno: {
    stage: ['dining'],
    dining: ['kitchen'],
    kitchen: ['hallR'],
    hallR: ['DF'],
    hallL: ['dining'],
    cornerL: ['hallL'],
    reef: ['dining'],
  },
  tima: {
    stage: ['dining'],
    dining: ['hallL'],
    hallL: ['cornerL'],
    cornerL: ['DF'],
    kitchen: ['dining'],
    hallR: ['dining'],
    reef: ['hallL'],
  },
  otto: {
    stage: ['dining'],
    dining: ['kitchen', 'hallR', 'hallL'],
    kitchen: ['hallR'],
    hallR: ['DR'],
    hallL: ['DL'],
    cornerL: ['hallL'],
    reef: ['dining'],
  },
  risco: { guarida: ['dining'], dining: ['kitchen'], kitchen: ['hallR'], hallR: ['DF'] },
  viejo: { taller: ['dining'], dining: ['hallL', 'hallR'], hallL: ['DF'], hallR: ['DF'] },
};
const DENTRO = new Set(['DL', 'DR', 'DF']);

export class Night2 extends Night {
  constructor(opts = {}) {
    super(opts);
    const n = this.night;
    if (!opts.levels && MAS[n]) this.levels = { ...this.levels, ...MAS[n] };
    if (!opts.levels && n === 6) for (const k of ['bruno', 'tima', 'otto']) this.levels[k] = Math.min(20, this.levels[k] + 2); // la sexta tiene que apretar más que la quinta
    this.rules = { gnaw: this.rules.gnaw, fault: this.rules.fault, amago: this.rules.amago };
    this.nextFault = this.rules.fault ? this.between(22, 34) : Infinity;
    this.nextLie = Infinity;
    this.light = { L: false, R: false, F: false, C: false };
    this.mask = false;
    this.fog = 0;
    delete this.c.quinto;
    delete this.levels.quinto;
    this.c.tiko = { at: 'reef', next: 0, wait: 0, leave: 0, cuerda: 1, cuenta: null, stage: 0, run: 0, hits: 0 };
    this.viejoK = opts.viejo ?? NIVEL_VIEJO[Math.min(7, n)];
    this.c.viejo = { at: 'taller', next: this.between(20, 40), wait: 0, leave: 0, who: this.sortearViejo() };
    this.riscoK = opts.risco ?? NIVEL_RISCO[Math.min(7, n)];
    this.c.risco = { at: 'guarida', next: this.between(45, 70), wait: 0, leave: 0 };
    this.tib = n >= 2 && opts.tib !== 0 ? { dentro: false, next: this.between(14, 24), wait: 0, luz: 0 } : null;
    this.trastoOff = opts.trasto === 0;
    // en la personalizada, cuanto más alto el control, antes vuelven (10 es lo normal)
    this.ritmoTib = 1.5 - (opts.tib ?? 10) / 20;
    this.ritmoTrasto = 1.5 - (opts.trasto ?? 10) / 20;
    this.ritmoRisco = opts.risco === undefined ? 1 : 1.4 - opts.risco / 25;
    if (n === 7) this.rules = { gnaw: true, fault: true, amago: 0.2 };
    this.trasto = { side: null, next: n === 1 ? this.between(125, 150) : this.between(24, 40), wait: 0, luz: 0 };
    // desde la noche 3, chispazos en una sala: hay que alumbrarla por la cámara. Desde la 4, risas: señuelo allí
    this.sinTele = 0;
    this.chispa = n >= 3 ? { cam: null, t: 0, next: this.between(30, 45), luz: 0 } : null;
    this.risa = n >= 4 ? { cam: null, t: 0, next: this.between(50, 70) } : null;
    this.guion = [...(GUION[n] || [])];
    this.osadia = 0;
    const suc = n === 7 ? [Object.keys(DURA_SUCESO)[Math.floor(this.rng() * 5)], 120] : SUCESO[n];
    this.suceso = suc ? { tipo: suc[0], en: suc[1] + this.between(-24, 20), fase: null, t: 0 } : null;
    const mas = OTRO_SUCESO[n];
    this.otroSuceso = mas ? { tipo: mas[Math.floor(this.rng() * mas.length)], en: this.between(188, 222), fase: null, t: 0 } : null;
    this.apagon = null;
    this.sujeta = false;
    this.stats = { repelled: 0, lured: 0, camTime: 0, maskTime: 0, lightTime: 0, robos: 0 };
  }
  sortearViejo() {
    return VIEJOS[Math.floor(this.rng() * VIEJOS.length)];
  }
  get usage() {
    return +this.light.L + +this.light.R + +this.light.F + +this.light.C;
  }

  // --- acciones del jugador ---
  // con las dos manos en la tapa no se puede hacer nada más
  sujetar(on) {
    const q = this.suceso;
    on &&= this.active && q?.tipo === 'tapa' && ['aviso', 'dura'].includes(q.fase);
    if (!!on === this.sujeta) return false;
    this.sujeta = !!on;
    if (on) {
      if (this.mask) this.toggleMask();
      if (this.camOpen) this.setCam(false);
      this.apagar();
      this.sujeta = true;
    }
    this.emit('sujeta', { on: this.sujeta });
    return true;
  }
  toggleDoor() {
    return false; // no hay puertas
  }
  toggleMask() {
    if (!this.active) return false;
    this.sujeta = false;
    if (!this.mask && this.fog > 0.75) {
      this.emit('empañada');
      return false;
    }
    this.mask = !this.mask;
    if (this.mask) {
      this.apagar();
      if (this.camOpen) this.setCam(false);
    }
    this.emit('mask', { on: this.mask });
    return true;
  }
  apagar() {
    const on = ['L', 'R', 'F', 'C'].find((s) => this.light[s]);
    this.light = { L: false, R: false, F: false, C: false };
    if (on) this.emit('light', { side: on, on: false });
  }
  // con la tele: alumbrar cuenta si cambias de sala o si hay alguien en la que miras
  miraAlgo() {
    const cambia = this.sala !== this.room;
    this.sala = this.room;
    return cambia || Object.values(this.c).some((c) => c.at === this.room) || this.chispa?.cam != null || this.winding;
  }
  // 'L' y 'R' conductos, 'F' la entrada; 'C' alumbra la sala que se mira por la cámara (todo gasta las mismas pilas)
  toggleLight(side) {
    const cam = side === 'C';
    if (!this.active || this.mask || this.camOpen !== cam || !(cam || side in SPOTS)) return false;
    const on = !this.light[side];
    this.sujeta = false;
    if (on && this.power <= 0) {
      this.emit('sinpilas');
      return false;
    }
    this.light = { L: false, R: false, F: false, C: false };
    this.light[side] = on;
    if (on) this.power = Math.max(0, this.power - TOQUE_LUZ);
    this.emit('light', { side, on });
    if (on && !cam && this.atDoor(side)) this.emit('reveal', { side, who: this.atDoor(side) });
    return true;
  }
  setCam(open) {
    if (open && (this.mask || this.apagon)) return false;
    if (open && this.sinTele > 0) {
      this.emit('sintele');
      return false;
    }
    const r = super.setCam(open); // al subir el monitor ya apaga los conductos
    if (r) this.light.F = this.light.C = false;
    return r;
  }
  // cuerda de Pingo: se mantiene pulsado mirando su rincón (cámara 3)
  wind(on) {
    this.winding = !!on && this.active && this.room === 'reef' && this.c.tiko.at === 'reef';
    return this.winding;
  }
  atDoor(side) {
    const spot = SPOTS[side];
    const k = ['bruno', 'tima', 'otto', 'viejo', 'risco', 'tiko'].find((k) => this.c[k]?.at === spot);
    return k === 'viejo' ? 'viejo_' + this.c.viejo.who : k || null;
  }
  get tiburon() {
    return !!this.tib?.dentro;
  }

  move(k, to) {
    const c = this.c[k];
    const from = c.at;
    if (k === 'tima') {
      if (this.gnawing) this.emit('gnawend', { lured: to === 'hallL' });
      c.gnaw = 0;
    }
    if (k === 'bruno') {
      // desde la noche 3 enciende el horno al pasar por el obrador. Si nadie la alumbra allí, llega con hambre y la máscara tarda más en engañarla
      if (to === 'kitchen' && this.night >= 3) {
        c.horno = HORNO;
        this.emit('horno', { estado: 'llega' });
      } else if (to === 'dining') c.hambre = false;
      else if (c.horno > 0) {
        c.hambre = true;
        c.horno = 0;
        this.emit('horno', { estado: 'mal' });
      }
    }
    c.at = to;
    c.visita = (c.visita || 0) + 1;
    if (DENTRO.has(to)) {
      c.turno = this.time;
      const l = k === 'viejo' ? this.viejoK : k === 'risco' ? this.riscoK : k === 'tiko' ? this.levels.tiko : this.level(k);
      c.wait = this.between(5.5, 7.5) - l * 0.07 - Math.max(0, l - 12) * 0.1 + AIRE[Math.min(7, this.night)] + this.margen + (c.amago ? 2 : 0);
      c.leave = this.between(2.3, 3.6) + (k === 'bruno' && c.hambre ? HAMBRE : 0);
      if (k !== 'tiko' && k !== 'risco' && !c.visto && !c.amago) {
        const d = DESCONFIA[Math.min(7, this.night)];
        c.leave += d;
        c.terco = d > 0;
        c.sabe = this.night >= 3 ? CEGAR + this.osadia * OSADIA.luz : 0;
        c.wait -= c.sabe ? SUSTO[Math.min(7, this.night)] + this.osadia * OSADIA.prisa * (this.night === 3 ? 0.45 : 1) : d * (this.night === 2 ? 1.75 : 0.65); // en la 2 ya se nota no haber mirado
        if (c.sabe && this.osadia < OSADIA.max && ++this.osadia === 3) this.emit('osados');
        if (d) this.emit('desconfia', { who: k === 'viejo' ? 'viejo_' + c.who : k, side: to[1] });
      } else c.terco = c.sabe = 0;
      c.wait += VIDAS[k] || 0;
      // si ya tienes a otro encima, el que llega espera su turno: aprieta, pero no castiga dos veces al que va más lento
      if (APURA[this.night]) c.wait -= APURA[this.night] * Math.min(1, this.time / (this.hourSeconds * 5)) * (1 - this.margen / 12);
      if (k !== 'tiko' && CORTESIA[Math.min(7, this.night)]) {
        const otros = ['L', 'R', 'F'].filter((s) => this.atDoor(s)).length - 1 + (this.trasto.side ? 1 : 0) + (this.tiburon ? 1 : 0);
        c.wait += Math.max(0, otros) * CORTESIA[Math.min(7, this.night)];
      }
      if (c.visto) this.osadia = Math.max(0, this.osadia - 1);
      if (c.visto) c.wait += CAUTO; // se sabe visto: se lo piensa más antes de echarse encima
    } else if (DENTRO.has(from) && c.visto) c.visto--;
    this.emit('move', { who: k === 'viejo' ? 'viejo_' + c.who : k, from, to });
  }

  step(dt) {
    this.time += dt * (this.apagon ? 1 + APAGON.prisa : 1);
    const h = Math.min(6, Math.floor(this.time / this.hourSeconds + 1e-9));
    if (h !== this.hour) {
      this.hour = h;
      if (h >= 6) {
        this.result = { type: 'win', blackout: !!this.apagon, power: this.power };
        this.camOpen = false;
        this.emit('win');
        return;
      }
      this.emit('hour', { hour: h });
    }
    this.lureCd = Math.max(0, this.lureCd - dt);
    if (this.camOpen) {
      this.stats.camTime += dt;
      this.power = Math.max(0, this.power - GASTO_TELE * this.drainK * dt);
    }
    if (this.mask) {
      this.stats.maskTime += dt;
      this.fog = Math.min(1, this.fog + (dt / VAHO) * (this.apagon ? APAGON.vaho : 1));
      if (this.fog >= 1) {
        this.mask = false;
        this.emit('mask', { on: false, forced: true });
      }
    } else this.fog = Math.max(0, this.fog - dt / DESEMPAÑAR);
    if (this.usage) {
      this.stats.lightTime += dt;
      this.power = Math.max(0, this.power - GASTO_LUZ * AHORRO[Math.min(7, this.night)] * (this.margen > 0 ? 0.7 : 1) * this.drainK * dt);
      if (this.power === 0) {
        this.apagar();
        this.emit('sinpilas');
      }
      const s = ['L', 'R', 'F'].find((q) => this.light[q]);
      const util = s ? this.atDoor(s) || this.trasto.side === s || (s === 'F' && this.tiburon) || (this.suceso?.fase && this.suceso.fase !== 'fin') : this.miraAlgo();
      this.sobra = util ? 0 : (this.sobra || 0) + dt;
      if (this.sobra > OLVIDO) {
        this.sobra = 0;
        this.apagar();
        this.emit('olvido');
      }
    } else this.sobra = 0;
    if (this.power <= 0 && !this.apagon) this.seApaga();
    if (this.apagon) return this.stepApagon(dt);
    this.stepTricks(dt);
    if (this.stepSuceso(dt)) return;
    if (this.time >= this.guion[0]) {
      this.guion.shift();
      // el que lleve más rato sin aparecer se planta a un paso de la oficina; el siguiente, seguro
      const k = ['tima', 'otto', 'bruno'].filter((k) => this.levels[k] && !DENTRO.has(this.c[k].at)).sort((a, b) => (this.c[a].visita || 0) - (this.c[b].visita || 0))[0];
      if (k) {
        this.move(k, k === 'tima' ? 'cornerL' : 'hallR');
        this.c[k].next = 7;
        this.c[k].amago = true;
      }
    }
    if (this.gnawing) this.power = Math.max(0, this.power - 0.22 * dt); // Jacinta en los cables
    for (const k of ['bruno', 'tima', 'otto', 'viejo', 'risco']) {
      this.stepWalker(k, dt);
      if (this.result) return;
    }
    this.stepPingo(dt);
    if (!this.result) this.stepTiburon(dt);
    if (!this.result) this.stepTrasto(dt);
    if (!this.result) this.stepCamaras(dt);
  }

  seApaga() {
    this.apagar();
    if (this.camOpen) super.setCam(false);
    this.winding = false;
    // los demás se pierden en lo oscuro
    for (const k of ['bruno', 'tima', 'otto']) if (this.levels[k]) this.c[k].at = 'dining';
    this.c.viejo.at = 'taller';
    this.c.risco.at = 'guarida';
    this.c.tiko.at = 'reef';
    if (this.tib) this.tib.dentro = false;
    this.trasto.side = null;
    for (const x of [this.chispa, this.risa]) if (x) x.cam = null;
    this.suceso = this.otroSuceso = null;
    const hay = ['bruno', 'tima', 'otto'].filter((k) => this.levels[k]);
    this.apagon = { who: hay[Math.floor(this.rng() * hay.length)] || 'bruno', fase: 'cierra', t: 5.5, fallos: 0, rondas: 0, margen: 0 };
    this.emit('apagon', { estado: 'empieza', who: this.apagon.who });
  }
  stepApagon(dt) {
    const a = this.apagon;
    a.t -= dt;
    if (a.fase === 'cierra') {
      if (a.t > 0) return;
      // a veces solo amaga: se oye el paso, entreabre los ojos y los vuelve a cerrar
      if (a.rondas > 1 && !a.amago && this.rng() < 0.38) {
        a.amago = true;
        a.t = this.between(1.5, 2.4);
        this.emit('apagon', { estado: 'amaga', who: a.who });
        return;
      }
      a.amago = false;
      a.fase = 'mira';
      a.rondas++;
      a.visto = false;
      a.t = this.between(2.8, 3.9);
      a.margen = Math.max(0.9, 1.6 - a.rondas * 0.05 - this.night * 0.05) + this.margen * 0.15;
      this.emit('apagon', { estado: 'mira', who: a.who });
      return;
    }
    if (!this.mask && !a.visto && (a.margen -= dt) <= 0) {
      a.visto = true;
      a.fallos++;
      if (a.fallos >= APAGON.fallos) return this.attack(a.who);
      this.emit('apagon', { estado: 'pilla', who: a.who, quedan: APAGON.fallos - a.fallos });
    }
    if (a.t > 0) return;
    a.fase = 'cierra';
    a.t = this.between(3.2, 5.4);
    this.emit('apagon', { estado: 'cierra', who: a.who, bien: !a.visto });
    // cada pocas miradas le toma el relevo otro, y viene por el otro lado
    const otros = ['bruno', 'tima', 'otto'].filter((k) => this.levels[k] && k !== a.who);
    if (a.rondas % 3 === 0 && otros.length) {
      a.who = otros[Math.floor(this.rng() * otros.length)];
      a.lado = -(a.lado || 1);
      a.t += 1;
      this.emit('apagon', { estado: 'relevo', who: a.who });
    }
  }

  // los que andan sueltos dan un paso ya
  acercan(n) {
    for (const k of ['otto', 'tima', 'bruno'].filter((k) => this.levels[k] && !DENTRO.has(this.c[k].at)).slice(0, n)) this.c[k].next = Math.min(this.c[k].next, 0.6);
  }
  // El suceso de la noche. Devuelve true mientras todo lo demás está quieto
  stepSuceso(dt) {
    if (this.suceso?.fase === 'fin' && this.otroSuceso) {
      this.suceso = this.otroSuceso;
      this.otroSuceso = null;
    }
    const q = this.suceso;
    if (!q || q.fase === 'fin') return false;
    const nadie = !this.tiburon && !this.trasto.side && !['L', 'R', 'F'].some((s) => this.atDoor(s));
    if (!q.fase) {
      if (this.time < q.en || !nadie) return false;
      q.fase = 'aviso';
      q.t = AVISO_SUCESO[q.tipo];
      if (q.tipo === 'tapa') Object.assign(q, { lado: this.rng() < 0.5 ? 'L' : 'R', fuerza: 1, abre: 0, van: 0, paso: 'arma', pt: 1 });
      this.emit('suceso', { tipo: q.tipo, estado: 'aviso' });
      return q.tipo === 'recuento';
    }
    q.t -= dt;
    if (q.tipo === 'tapa') this.stepTapa(q, dt);
    if (q.fase === 'fin') return false;
    if (q.fase === 'aviso') {
      if (q.t > 0) return q.tipo === 'recuento';
      q.fase = 'dura';
      q.t = DURA_SUCESO[q.tipo];
      this.emit('suceso', { tipo: q.tipo, estado: 'empieza' });
      if (q.tipo === 'averia') {
        this.sinTele = q.t;
        if (this.camOpen) this.setCam(false);
        this.apagar();
      }
    }
    if (q.tipo === 'recuento') {
      // Berta pasa lista en la puerta: el que se mueve, cuenta. Ni luz, ni máscara, ni tele
      if (this.usage || this.mask || this.camOpen) {
        q.fase = 'fin';
        this.emit('suceso', { tipo: q.tipo, estado: 'mal' });
        if (this.levels.bruno) {
          this.c.bruno.visto = 0;
          this.move('bruno', 'DF');
        }
        return false;
      }
      if (q.t > 0) return true;
      for (const k of ['bruno', 'tima', 'otto', 'viejo']) this.c[k].next += 7; // le cuadra: los demás se quedan un rato en su sitio
      this.osadia = 0;
    } else if (q.t > 0) {
      if (q.tipo === 'averia' || q.tipo === 'funcion') for (const k of ['bruno', 'tima', 'otto']) this.c[k].next -= dt * 0.5; // van más deprisa
      if (q.tipo === 'cancion') {
        for (const k of ['bruno', 'tima', 'otto', 'viejo', 'risco']) this.c[k].next += dt; // los demás escuchan
        if (this.levels.tiko && !this.winding) this.c.tiko.cuerda = Math.max(0, this.c.tiko.cuerda - dt * 0.055);
      }
      return false;
    }
    q.fase = 'fin';
    this.sujeta = false;
    this.emit('suceso', { tipo: q.tipo, estado: 'ok' });
    return false;
  }
  stepTapa(q, dt) {
    q.fuerza = this.sujeta ? Math.max(0, q.fuerza - dt * TAPA.cansa) : Math.min(1, q.fuerza + dt * TAPA.repone);
    if (q.fuerza <= 0) this.sujetar(false);
    for (const k of ['bruno', 'tima', 'otto', 'viejo', 'risco', 'tiko']) if (this.c[k] && !DENTRO.has(this.c[k].at)) this.c[k].next += dt; // mientras, los demás esperan
    if (this.tib) this.tib.next += dt;
    this.trasto.next += dt;
    if (q.fase !== 'dura' || (q.pt -= dt) > 0) return;
    if (q.paso === 'arma') {
      q.paso = 'empuja';
      q.pt = TAPA.empuja;
      this.emit('tapa', { estado: 'empuja', side: q.lado });
      return;
    }
    // el empujón acaba: o estaba sujeta, o cede
    const bien = this.sujeta;
    q.van++;
    q.paso = 'arma';
    q.pt = this.between(...TAPA.arma);
    if (!bien) q.abre++;
    this.emit('tapa', { estado: bien ? 'aguanta' : 'cede', side: q.lado, van: q.van, abre: q.abre });
    if (q.abre >= TAPA.aguanta) {
      q.fase = 'fin';
      this.sujeta = false;
      this.emit('suceso', { tipo: 'tapa', estado: 'mal' });
      // Vico ya tiene medio cuerpo dentro
      if (this.levels.otto && !this.atDoor(q.lado)) {
        this.c.otto.visto = 0;
        this.move('otto', SPOTS[q.lado]);
      }
    } else if (q.van >= TAPA.golpes) q.t = 0;
  }

  stepCamaras(dt) {
    this.sinTele = Math.max(0, this.sinTele - dt);
    const c = this.chispa;
    if (c) {
      if (c.cam === null) {
        if ((c.next -= dt) <= 0) {
          c.cam = [0, 1, 3, 4, 5, 6][Math.floor(this.rng() * 6)];
          c.t = 23 - this.night + this.margen;
          c.luz = 0;
          this.emit('chispa', { estado: 'llega', cam: c.cam });
        }
      } else {
        if (this.light.C && this.watching(CAMS[c.cam].room) && (c.luz += dt) >= 1.2) this.finChispa('ok');
        else if ((c.t -= dt) <= 0) {
          this.power = Math.max(0, this.power - 8);
          this.finChispa('mal');
          this.sinTele = 11; // sin tele no hay cuerda para Pingo
          this.acercan(1); // y el ruido trae a uno
          if (this.camOpen) this.setCam(false);
        }
      }
    }
    const r = this.risa;
    if (r) {
      if (r.cam === null) {
        if ((r.next -= dt) <= 0) {
          const libres = [1, 3, 4, 5, 6].filter((i) => i !== this.chispa?.cam);
          r.cam = libres[Math.floor(this.rng() * libres.length)];
          r.t = 24 - this.night + this.margen;
          this.emit('risa', { estado: 'llega', cam: r.cam });
        }
      } else if ((r.t -= dt) <= 0) {
        // nadie la calló: uno de los de la función se planta delante
        const k = ['bruno', 'tima', 'otto'].find((k) => this.levels[k] && !DENTRO.has(this.c[k].at));
        const to = k === 'otto' ? 'DL' : 'DF';
        if (k && this.libre(to)) {
          this.c[k].visto = 0; // el que viene riéndose no se cree nada
          this.move(k, to);
        } else this.acercan(2);
        if (this.levels.tiko) this.c.tiko.cuerda = Math.max(0, this.c.tiko.cuerda - 0.25); // la risa le quita cuerda a Pingo
        this.finRisa('mal');
      }
    }
  }
  finChispa(estado) {
    const c = this.chispa;
    this.emit('chispa', { estado, cam: c.cam });
    c.cam = null;
    c.next = this.between(40, 58);
  }
  finRisa(estado) {
    const r = this.risa;
    this.emit('risa', { estado, cam: r.cam });
    r.cam = null;
    r.next = this.between(52, 74);
  }
  // el señuelo, además de atraer, calla la risa
  lure() {
    const r = this.risa,
      calla = r && r.cam !== null && this.room === CAMS[r.cam].room && this.lureCd <= 0;
    const ok = super.lure();
    if (ok && calla) {
      this.power = Math.min(100, this.power + LURE_COST);
      this.finRisa('ok');
    }
    return ok;
  }

  // En la entrada o en un conducto: la máscara le engaña; sin ella, ataca.
  stepInside(k, dt) {
    const c = this.c[k];
    const who = k === 'viejo' ? 'viejo_' + c.who : k;
    const side = c.at === 'DL' ? 'L' : c.at === 'DR' ? 'R' : 'F';
    // sin pilas no hay salida: aguantando mucho la máscara también acaba creyéndosela
    if (c.sabe > 0 && this.mask) c.sabe -= dt * 0.09;
    if (c.sabe > 0 && this.light[side] && (c.sabe -= dt) <= 0) {
      c.sabe = 0;
      c.wait += 1.2;
      this.emit('cegado', { who, side });
    }
    if (this.mask && k !== 'tiko' && !(c.sabe > 0)) { // a Pingo, sin cuerda, no le engaña la máscara
      c.leave -= dt;
      if (c.leave > 0) return;
      this.stats.repelled += 1;
      this.emit('repelled', { who, side });
      if (k === 'viejo') {
        this.move(k, 'taller');
        c.who = this.sortearViejo();
        c.next = this.between(30, 45);
      } else if (k === 'risco') {
        // se va engañada, pero de paso muerde la batería: conviene pararla antes, desde las cámaras
        this.power = Math.max(0, this.power - MORDISCO);
        this.emit('mordisco', { robo: MORDISCO });
        this.move(k, 'guarida');
        c.next = this.between(35, 50);
      } else {
        c.amago = !c.amago && this.rng() < (c.terco ? 0.55 : this.rules.amago || 0); // el terco da media vuelta en el pasillo y vuelve
        this.move(k, c.amago ? (k === 'tima' ? 'cornerL' : 'hallR') : 'dining');
        c.next = c.amago ? this.between(2.5, 4) : this.between(6, 10) + (c.terco ? 0 : 12); // al que se vio venir se le quitan las ganas un rato
        if (c.amago) this.emit('amago', { who, side });
      }
    } else {
      // de dos en dos no: el que llegó después espera a que el otro acabe contigo
      const antes = ['bruno', 'tima', 'otto', 'viejo', 'risco'].some((o) => o !== k && DENTRO.has(this.c[o].at) && this.c[o].turno < c.turno);
      if ((c.wait -= dt * (antes ? 0.3 : 1) * (this.mask && k !== 'tiko' ? 0.4 : 1)) <= 0) this.attack(who);
    }
  }

  // dos no caben en el mismo hueco
  libre(to) {
    return !DENTRO.has(to) || (!this.atDoor(to[1]) && !(to === 'DF' && this.tiburon)); // el tiburón llena la entrada él solo
  }

  stepWalker(k, dt) {
    const c = this.c[k];
    const base = k === 'viejo' ? this.viejoK : k === 'risco' ? this.riscoK : this.levels[k];
    if (!base) return;
    if (DENTRO.has(c.at)) return this.stepInside(k, dt);
    if (!(c.visto > 1) && k !== 'risco' && c.at !== 'stage' && c.at !== 'taller' && this.watching(c.at) && (c.mira = (c.mira || 0) + dt * (this.light.C ? 1 : 0.7)) >= VISTO) {
      c.visto = 2; // le dura dos visitas
      c.next = Math.max(c.next, 2) + QUIETO; // se queda parado un rato, mirando a la cámara
      c.mira = 0;
      if (!c.avisado || this.time - c.avisado > 25) this.emit('visto', { who: k === 'viejo' ? 'viejo_' + c.who : k });
      c.avisado = this.time;
    }
    // debajo de la linterna los nuevos se quedan quietos
    if (k.length < 6 && k !== 'viejo' && k !== 'risco' && this.light.C && this.watching(c.at)) {
      c.next = Math.max(c.next, 1.5);
      if (c.horno > 0 && (c.horno -= dt) <= 0) {
        c.horno = 0;
        this.emit('horno', { estado: 'ok' });
      }
      return;
    }
    // a la hiena la deja clavada la linterna por la cámara
    // dos segundos de luz seguidos y se vuelve a su cuarto: es la única manera de echarla
    if (k === 'risco' && this.light.C && this.watching(c.at)) {
      c.next = Math.max(c.next, 5);
      if (c.at !== 'guarida' && (c.luz = (c.luz || 0) + dt) >= 1.2) {
        c.luz = 0;
        this.move('risco', 'guarida');
        c.next = this.between(50, 70);
      }
      return;
    }
    c.next -= dt;
    if (c.next > 0) return;
    c.next = k === 'risco' ? this.between(13, 17) * this.ritmoRisco : this.night > 1 ? this.between(3.9, 4.9) : this.between(4.6, 5.8); // la hiena va arrastrándose
    if (!c.amago && k !== 'risco' && this.rng() * 20 >= (k === 'viejo' ? this.viejoK : this.level(k))) return;
    const opts = CAMINOS[k][c.at];
    const to = opts[Math.floor(this.rng() * opts.length)];
    if (this.libre(to)) this.move(k, to);
  }

  // Pingo: dormido mientras tenga cuerda. Parada la cajita, se despierta y viene por la entrada.
  stepPingo(dt) {
    const c = this.c.tiko;
    if (!this.levels.tiko) return;
    if (DENTRO.has(c.at)) {
      // la máscara no le engaña, pero deslumbrado se vuelve a dormir: sale caro
      if (this.light.F && (c.luz = (c.luz || 0) + dt) >= DORMIR_PINGO) {
        this.power = Math.max(0, this.power - COSTE_PINGO);
        this.stats.repelled += 1;
        this.move('tiko', 'reef');
        Object.assign(c, { luz: 0, cuerda: 0.5, cuenta: null });
        this.emit('repelled', { who: 'tiko', side: 'F' });
        return;
      }
      return this.stepInside('tiko', dt * (this.light.F ? 0.5 : 1));
    }
    const era = c.cuerda;
    if (this.winding && this.watching('reef')) c.cuerda = Math.min(1, c.cuerda + dt / DAR_CUERDA_PINGO);
    else c.cuerda = Math.max(0, c.cuerda - dt / CUERDA_PINGO[Math.max(2, Math.min(7, this.night))]);
    c.stage = c.cuerda > 0.6 ? 0 : c.cuerda > 0.25 ? 1 : 2; // cuanta menos cuerda, más cerca
    if (c.cuerda > 0) {
      if (era >= 0.3 && c.cuerda < 0.3) this.emit('cuerda', { estado: 'poca' });
      c.cuenta = null;
      return;
    }
    if (c.cuenta === null) {
      c.cuenta = this.between(6, 9);
      this.emit('cuerda', { estado: 'vacia' });
    }
    if ((c.cuenta -= dt) > 0 || !this.libre('DF')) return;
    this.winding = false;
    this.move('tiko', 'DF');
  }

  // El tiburón viejo: asoma por el pasillo y solo se va si le enfocas.
  stepTiburon(dt) {
    const t = this.tib;
    if (!t) return;
    if (!t.dentro) {
      if ((t.next -= dt) > 0) return;
      // pide justo lo contrario que los de la máscara: no llega mientras haya otro en la oficina
      if (['L', 'R', 'F'].some((s) => this.atDoor(s))) return void (t.next = 1.5);
      t.dentro = true;
      t.luz = 0;
      t.wait = 11.6 - Math.min(6, this.night) * 0.3 + this.margen;
      this.emit('tiburon', { llega: true });
      return;
    }
    if (this.light.F && (t.luz += dt) >= ESPANTAR) {
      t.dentro = false;
      t.next = (this.between(30, 46) - Math.min(6, this.night) * 2) * this.ritmoTib;
      this.stats.repelled += 1;
      this.emit('repelled', { who: 'viejo_tiko', side: 'F' });
      return;
    }
    if ((t.wait -= dt) <= 0) this.attack('viejo_tiko');
  }

  trastoFuera() {
    this.trasto.side = null;
    this.trasto.next = (this.between(32, 52) - Math.min(6, this.night) * 2) * this.ritmoTrasto;
  }
  // Un manotazo en la mesa: espanta a Trasto, pero los demás también lo oyen
  golpear() {
    const t = this.trasto;
    if (this.result || !t.side || this.camOpen || this.time - (t.golpe ?? -9) < 0.28) return false;
    if (this.mask) this.toggleMask();
    t.golpe = this.time;
    t.sustos += this.light[t.side] ? GOLPES_TRASTO : 1;
    for (const k of ['bruno', 'tima', 'otto']) if (this.levels[k] && !DENTRO.has(this.c[k].at)) this.c[k].next -= 0.5;
    const side = t.side;
    this.emit('manotazo', { side });
    if (t.sustos >= GOLPES_TRASTO) {
      this.trastoFuera();
      this.emit('trasto', { estado: 'huye', side });
    }
    return true;
  }
  // Trasto, el mapache: entra por un conducto y se lleva pilas si no lo espantas a golpes.
  stepTrasto(dt) {
    const t = this.trasto;
    if (this.trastoOff) return;
    if (!t.side) {
      if ((t.next -= dt) > 0 || this.power <= 0) return;
      const libres = ['L', 'R'].filter((s) => !this.atDoor(s));
      if (!libres.length) return;
      t.side = libres[Math.floor(this.rng() * libres.length)];
      t.wait = 8 - Math.min(6, this.night) * 0.3 + this.margen;
      t.sustos = 0;
      t.golpe = -9;
      this.emit('trasto', { estado: 'llega', side: t.side });
      return;
    }
    const side = t.side;
    if (this.light[side]) return; // alumbrado se queda tieso: ni roba ni se va
    if ((t.wait -= dt) <= 0) {
      const robo = ROBO[Math.min(7, this.night)];
      this.power = Math.max(0, this.power - robo);
      this.stats.robos += 1;
      this.trastoFuera();
      if (this.power === 0) this.apagar();
      this.emit('trasto', { estado: 'roba', side, robo });
    }
  }
}
export { ADJACENT, GNAW_WAIT };
