// Las reglas de la noche a pie: seis horas, encargos por todo el restaurante y cuatro muñecos que ven, oyen, persiguen y buscan.
// No dibuja ni suena: la pantalla le pasa qué hace la persona y recoge lo que ocurre.
import { KINDS, seededRng } from '../engine.js';
import {
  camino,
  choca,
  vista,
  sala,
  pisable,
  RONDA,
  ENCARGOS,
  ESCONDITES,
  BOTELLAS,
  GENERADOR,
  LAVABO,
  MESA,
  INICIO,
  PUERTAS,
} from './plano.js';
import { crea, suceso, quietos, chapotea } from './sucesos.js';
import { Memoria, sospecha, mania, esquina, encara } from './memoria.js';
const { sin, cos, hypot, max, min, atan2, abs, PI } = Math;
export const HORA = 45,
  ANDA = 2.8,
  CORRE = 4.7,
  AGACHA = 1.35,
  FUELLE = 8, // segundos corriendo
  AIRE = 4.5; // segundos sin respirar
const giro = (a, b) => atan2(sin(a - b), cos(a - b));
// carácter de cada uno: ronda, persecución, oído, vista
// (Tiko, el tiburón, es sordo: sigue el olor que vas dejando. Otto, el búho, es ciego: olor de cerca, oído y sonar)
export const GENIO = {
  bruno: { v: 1.25, c: 3.05, oye: 1, ve: 9, casa: [-1, -13] },
  tima: { v: 1.35, c: 3.2, oye: 1.3, ve: 8, casa: [3, -13] },
  otto: { v: 1.5, c: 3.25, oye: 1.6, ve: 0, casa: [1, -14] },
  tiko: { v: 1.5, c: 4.5, oye: 0, ve: 8, casa: [-12.6, -4] },
  quinto: { v: 1.3, c: 3.1, oye: 1.1, ve: 8.5, casa: [-15, -18] }, // en la historia y en las dos últimas noches
};
// a qué hora sale cada uno (0 = desde el principio); null, esa noche no sale
export const PLANTILLA = {
  1: { tima: 0.25, otto: 1.3 },
  2: { tima: 0.2, otto: 0.9, tiko: 1.6 },
  3: { tima: 0.2, bruno: 0.6, otto: 1, tiko: 2 },
  4: { bruno: 0.5, tima: 0.2, otto: 1.1, tiko: 2.3 },
  // en las dos últimas, además, se levanta el traje de Partes y Servicio
  5: { bruno: 0.3, tima: 0.15, otto: 0.9, tiko: 2, quinto: 3.5 },
  6: { bruno: 0.2, tima: 0.1, otto: 0.6, tiko: 1.5, quinto: 2 },
};
export class Turno {
  constructor({ night = 1, dif = 'normal', levels = null, seed = (Math.random() * 1e9) | 0, mejoras = [], sabe = [] } = {}) {
    this.R = seededRng(seed);
    this.night = night;
    this.t = 0;
    this.hour = 0;
    this.ev = [];
    this.result = null;
    this.quien = null;
    const M = (this.mj = new Set(mejoras)); // lo que llevas de la taquilla
    this.me = new Memoria(sabe, [1, 2, 3][night - 1] ?? 5); // lo que han aprendido de ti
    this.fuelleM = FUELLE + (M.has('zapas') ? 3 : 0);
    this.aireM = AIRE + (M.has('pulmones') ? 3.5 : 0);
    this.p = { ...INICIO, fuelle: this.fuelleM, aire: this.aireM, sin: false, agacha: false, corre: false, esc: null, v: 0, visto: 0 };
    this.luz = true; // linterna
    this.pila = 100;
    this.power = 100;
    this.apagon = false;
    this.campo = 0.9; // medio ancho de lo que se ve; la pantalla pone el suyo
    this.rearme = 0;
    this.door = { L: false, R: false };
    this.cam = null; // cámara abierta en el monitor
    this.bot = M.has('botella') ? 2 : 1;
    this.suelo = BOTELLAS.map((b) => ({ ...b, hay: true }));
    this.vuelo = [];
    this.olor = []; // rastro: por dónde ha pasado la persona y cuándo
    this.salsa = null; // una botella rota huele más que nadie
    this.limpio = 0; // hasta cuándo dura el lavado
    this.vz = 0;
    this.su = crea(night, seededRng(seed + 991)); // lo que tiene de especial esta noche
    this.enojo = 0;
    this.paz = 0; // tras una persecución, un rato sin que te huelan
    this.hecho = 0;
    this.usa = null;
    this.stats = { encargos: 0, fallos: 0, sustos: 0, escondido: 0, cerca: 99, botellas: 0, corrio: 0 };
    const q = night > 6 ? 3 : night;
    this.f = (0.9 + Math.min(q, 4) * 0.022 + Math.max(0, q - 4) * 0.008) * { ayuda: 0.86, normal: 1, experto: 1.12 }[dif];
    this.gasto = { ayuda: 0.72, normal: 1, experto: 1.2 }[dif] * (M.has('fusible') ? 0.72 : 1);
    this.porHora = q >= 5 ? 2 : 1;
    const E = [...ENCARGOS];
    for (let i = E.length - 1; i > 0; i--) {
      const j = Math.floor(this.R() * (i + 1));
      [E[i], E[j]] = [E[j], E[i]];
    }
    if (night === 1) E.sort((a, b) => (b.s === 'cocina') - (a.s === 'cocina')); // la primera noche se empieza cerca
    this.cola = E;
    this.enc = [];
    this.bi = KINDS.map((k) => {
      const g = GENIO[k],
        lv = levels ? levels[k] : null,
        sale = lv != null ? (lv > 0 ? max(0.1, 2 - lv * 0.1) : null) : (PLANTILLA[q][k] ?? null);
      return {
        k,
        x: g.casa[0],
        z: g.casa[1],
        r: 0,
        e: 'casa', // casa, ronda, oye, caza, busca, puerta, huye
        sale: sale == null ? null : sale * HORA,
        m: this.f * (lv != null ? 0.9 + lv * 0.014 : 1),
        ruta: null,
        i: 0,
        tr: 0,
        ve: 0,
        t: 0,
        vel: 0,
        fijo: false,
        cie: 0,
        can: 0,
      };
    });
    // el quinto espera en su silla del taller, junto al escenario, hasta su hora
    const lv5 = levels ? levels.quinto || 0 : null;
    if (levels ? lv5 > 0 : PLANTILLA[q].quinto)
      this.bi.push({
        k: 'quinto',
        x: 10.2,
        z: -14,
        r: -PI / 2,
        e: 'casa',
        sale: (levels ? max(0.1, 2 - lv5 * 0.1) : PLANTILLA[q].quinto) * HORA,
        m: this.f * (levels ? 0.9 + lv5 * 0.014 : 1) * 0.92, // arrastra una pierna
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
    this.reparte();
  }
  emit(type, o = {}) {
    this.ev.push({ type, ...o });
  }
  drain() {
    return this.ev.splice(0);
  }
  reparte() {
    for (let i = 0; i < this.porHora; i++) {
      const e = this.cola.shift();
      if (!e) break;
      this.cola.push(e);
      const n = { ...e, p: 0, h: this.hour, z0: 0.3 + this.R() * 0.4 };
      this.enc.push(n);
      this.emit('encargo', { e: n });
    }
  }
  // ---------- lo que hace la persona ----------
  linterna() {
    if (this.result) return;
    if (!this.luz && this.guion && this.pila < 4) return this.emit('nada');
    this.luz = !this.luz;
    this.emit('linterna', { on: this.luz });
  }
  puerta(s) {
    if (this.apagon) return this.emit('nada');
    this.door[s] = !this.door[s];
    this.ruido(PUERTAS[s].x, PUERTAS[s].z, 6);
    this.emit('puerta', { s, on: this.door[s] });
  }
  tira(r) {
    if (this.result || this.p.esc || this.cam != null || !this.bot) return this.emit('nada');
    this.bot--;
    this.stats.botellas++;
    // vuela en línea hasta la pared, como mucho doce metros
    let x = this.p.x,
      z = this.p.z,
      d = 0;
    while (d < 12 && vista(this.p.x, this.p.z, x + sin(r) * 0.3, z + cos(r) * 0.3, this.door) && sala(x + sin(r) * 0.3, z + cos(r) * 0.3)) {
      x += sin(r) * 0.3;
      z += cos(r) * 0.3;
      d += 0.3;
    }
    this.vuelo.push({ x0: this.p.x, z0: this.p.z, x, z, t: 0, d: 0.25 + d / 14 });
    this.emit('tira', { x, z });
  }
  // qué hay al alcance de la mano
  cerca() {
    const p = this.p,
      d = (o, x = o.x, z = o.z) => hypot(x - p.x, z - p.z);
    if (this.cam != null) return { k: 'baja', t: 'Dejar las cámaras' };
    if (p.esc) return { k: 'sal', t: 'Salir del escondite' };
    // con alguien detrás, lo primero es el escondite
    const es = ESCONDITES.find((e) => d(e, e.sx, e.sz) < 0.95 && !this.me.roto(e)),
      esc = es && { k: 'esc', e: es, t: es.t === 'mesa' ? 'Meterse bajo la mesa' : 'Esconderse dentro' };
    if (esc && this.bi.some((b) => ['caza', 'busca', 'oye'].includes(b.e) && d(b) < 16)) return esc;
    for (const e of this.enc)
      if (d(e) < 1.45)
        return e.juego
          ? { k: 'encargo', e, t: e.t, juego: e.juego }
          : e.punto
            ? { k: 'encargo', e, t: e.t, punto: true }
            : { k: 'encargo', e, t: e.t, dur: e.dur || 3 };
    if (d(LAVABO) < 1.3 && this.limpio - this.t < 25 && this.bi[3].sale != null)
      return { k: 'lava', t: 'Lavarte para quitarte el olor', dur: 2.5 };
    if (this.apagon && d(GENERADOR) < 1.5) return { k: 'gen', t: 'Rearmar la luz', dur: 4 };
    for (const s of ['L', 'R'])
      if (d(PUERTAS[s]) < 1.5) return { k: 'puerta', s, t: this.door[s] ? 'Abrir la puerta' : 'Cerrar la puerta' };
    for (const b of this.suelo)
      if (b.hay && d(b) < (esc ? d(es, es.sx, es.sz) : 1.4))
        return { k: 'bote', b, t: this.bot >= 3 ? 'Llevas tres botellas' : 'Coger la botella' };
    if (esc) return esc;
    if (d(MESA) < 1.5 && !this.apagon && abs(giro(atan2(MESA.x - p.x, MESA.z - p.z), p.r)) < 1.1)
      return { k: 'cam', t: 'Mirar las cámaras' };
    if (ESCONDITES.some((e) => d(e, e.sx, e.sz) < 0.95)) return { k: 'roto', t: 'Reventado. Aquí ya no te escondes' };
    return null;
  }
  pulsa() {
    // toque a la tecla de usar; los encargos piden mantenerla
    const c = this.cerca(),
      p = this.p;
    if (!c || this.result) return;
    if (c.punto) return this.apunta(c.e);
    if (c.juego) return c.juego === 'presion' ? this.bombea(c.e) : null;
    if (c.k === 'puerta') this.puerta(c.s);
    else if (c.k === 'bote') {
      if (this.bot >= 3) return this.emit('nada');
      c.b.hay = false;
      this.bot++;
      this.emit('bote');
    } else if (c.k === 'esc') {
      // si te ven meterte, no sirve de nada
      p.esc = c.e;
      p.desde = this.t;
      p.sabe = this.bi.filter((b) => b.e === 'caza' && (b.veo || hypot(b.x - p.x, b.z - p.z) < 3)).map((b) => b.k);
      p.x = c.e.x;
      p.z = c.e.z;
      p.r = c.e.r;
      // se acuerdan: cada vez que repites sitio tardan menos en venir a mirarlo
      this.usos ||= new Map();
      p.usos = (this.usos.get(c.e) || 0) + 1;
      this.usos.set(c.e, p.usos);
      this.repite(mania(c.e));
      this.emit('esconde', { e: c.e });
    } else if (c.k === 'sal') {
      const e = p.esc;
      if (this.me.roto(e)) this.emit('revienta', { i: ESCONDITES.indexOf(e), x: e.x, z: e.z });
      p.x = p.esc.sx;
      p.z = p.esc.sz;
      p.esc = null;
      this.regi = null;
      for (const b of this.bi) b.saca = null;
      this.emit('sale');
    } else if (c.k === 'cam') this.pon(0);
    else if (c.k === 'baja') this.pon(null);
  }
  // el mismo truco otra vez: al repetirlo lo aprenden
  repite(k) {
    if (!this.guion && this.me.usa(k)) this.emit('aprende', { k });
  }
  // encargos de puntería: la aguja va y viene y hay que pulsar dentro de la marca, tres veces; fallar hace ruido
  aguja() {
    const u = (this.t * 0.85) % 2;
    return u > 1 ? 2 - u : u;
  }
  apunta(e) {
    if (this.t < (e.no || 0)) return;
    e.no = this.t + 0.25;
    if (abs(this.aguja() - e.z0) < 0.12) {
      e.p += 0.34;
      e.z0 = 0.15 + this.R() * 0.7;
      this.ruido(this.p.x, this.p.z, 5);
      this.emit('trabaja', { k: e.k });
      if (e.p >= 1) this.cumple(e);
    } else {
      this.ruido(this.p.x, this.p.z, 13);
      this.emit('falla', { k: e.k });
    }
  }
  // la presión de los grifos: a toques, sin que baje de la marca ni reviente
  bombea(e) {
    if (this.t < (e.no || 0)) return;
    e.no = this.t + 0.1;
    e.a = (e.a || 0) + 0.15;
    this.ruido(this.p.x, this.p.z, 3.5);
    if (e.a < 1) return this.emit('bomba', { v: e.a });
    e.a = 0.2;
    e.p = max(0, e.p - 0.25);
    this.ruido(this.p.x, this.p.z, 13);
    this.emit('falla', { k: e.k });
  }
  manos(dt, I) {
    const c = this.cerca();
    for (const e of this.enc.filter((e) => e.juego)) {
      const aqui = c?.e === e;
      if (e.juego === 'presion') {
        e.z0 = 0.66;
        e.a = max(0, (e.a || 0) - 0.3 * dt);
        if (aqui && abs(e.a - e.z0) < 0.14) {
          e.p += dt / 3.2;
          if (e.p >= 1) return this.cumple(e);
        }
        continue;
      }
      if (e.juego === 'quieto') {
        if (this.quieto(e, aqui, dt, I)) return this.cumple(e);
        continue;
      }
      if (e.juego === 'ritmo') {
        if (this.ritmo(e, aqui, dt, I)) return this.cumple(e);
        continue;
      }
      // la cerradura: se gira manteniendo y se suelta donde el clic suena más fuerte
      if (aqui && I.usa && !e.pasa) {
        e.a = (e.a || 0) + dt * 0.34;
        if (this.t > (e.no || 0)) {
          e.no = this.t + 0.16;
          this.emit('tic', { v: max(0, 1 - abs(e.a - e.z0) / 0.3) });
        }
        if (e.a < 1) continue;
      } else if (!I.usa) e.pasa = false;
      if (!e.a) continue;
      const bien = abs(e.a - e.z0) < 0.1;
      if (bien) {
        e.p += 0.34;
        e.z0 = 0.3 + this.R() * 0.55;
        this.ruido(this.p.x, this.p.z, 4);
        this.emit('pin', { k: e.k });
      } else if (e.a > 0.12) {
        this.ruido(this.p.x, this.p.z, 10);
        this.emit('falla', { k: e.k });
      }
      if (e.a >= 1) e.pasa = true; // se ha pasado: hay que soltar y volver a empezar
      e.a = 0;
      if (e.p >= 1) return this.cumple(e);
    }
  }
  // tapar el traje: solo mientras no mira. Cruje medio segundo antes de volverse
  quieto(e, aqui, dt, I) {
    if (!aqui) return void (e.mira = e.avisa = 0);
    e.sig ??= this.t + 1.4 + this.R() * 1.4;
    if (e.mira > 0) {
      e.mira -= dt;
      if (I.usa && !e.visto) {
        e.visto = true;
        e.p = max(0, e.p - 0.3);
        this.ruido(this.p.x, this.p.z, 14);
        this.emit('falla', { k: e.k });
      }
      if (e.mira <= 0) e.sig = this.t + 1.2 + this.R() * 2;
      return;
    }
    if (e.avisa > 0) {
      if ((e.avisa -= dt) <= 0) {
        e.mira = 1.1 + this.R() * 0.6;
        e.visto = false;
        this.emit('mira');
      }
    } else if (this.t > e.sig) {
      e.avisa = 0.65;
      this.emit('cruje');
    }
    if (I.usa) e.p += dt / 4.2;
    return e.p >= 1;
  }
  // el órgano toca unas notas, cortas o largas, y hay que devolvérselas igual: primero tres y luego cuatro
  ritmo(e, aqui, dt, I) {
    if (!aqui) return void Object.assign(e, { sec: null, hold: 0, suena: false });
    if (!e.sec) {
      Object.assign(e, {
        sec: Array.from({ length: e.p ? 4 : 3 }, () => (this.R() < 0.5 ? 1 : 0)),
        i: 0,
        n: 0,
        hold: 0,
        suena: true,
        no: this.t + 0.5,
      });
      if (e.sec.every((x) => x === e.sec[0])) e.sec[1] = 1 - e.sec[1];
    }
    if (e.suena) {
      if (this.t < e.no) return;
      if (e.n >= e.sec.length) return void (e.suena = false);
      const l = e.sec[e.n];
      this.emit('organo', { i: e.n, l, sec: e.sec });
      this.ruido(this.p.x, this.p.z, 4);
      e.n++;
      e.no = this.t + (l ? 0.95 : 0.5);
      e.suelta = true; // si ya venía pulsando, que suelte antes
      return;
    }
    if (I.usa) {
      if (!e.suelta) e.hold += dt;
      return;
    }
    e.suelta = false;
    if (!e.hold) return;
    const l = e.hold > 0.32 ? 1 : 0;
    e.hold = 0;
    if (l !== e.sec[e.i]) {
      this.ruido(this.p.x, this.p.z, 14);
      this.emit('organo_mal');
      e.sec = null;
      return;
    }
    this.emit('organo', { i: e.i, l, yo: 1 });
    if (++e.i < e.sec.length) return;
    e.p += 0.5;
    e.sec = null;
    return e.p >= 1;
  }
  // lo que se lleva en las manos ahora mismo
  get lleva() {
    return this.enc.find((e) => e.enMano) || null;
  }
  cumple(e) {
    if (e.lleva) {
      // primera mitad: se coge; la segunda es llevarlo a su sitio
      Object.assign(e, e.lleva, { lleva: null, enMano: true, punto: false, juego: null, a: 0, p: 0 });
      return this.emit('recoge', { e });
    }
    this.enc.splice(this.enc.indexOf(e), 1);
    this.stats.encargos++;
    this.power = min(100, this.power + 12);
    this.emit('hecho', { e });
  }
  pon(i) {
    this.cam = i;
    this.emit('cam', { i });
  }
  // la voz de verdad, por el micrófono: v de 0 a 1
  habla(v) {
    if (this.result || this.t < this.vz) return;
    this.vz = this.t + 0.4;
    const p = this.p;
    if (p.esc) for (const b of this.bi) if (b.hu > 0 && GENIO[b.k].oye) b.oido += 0.45;
    this.ruido(p.x, p.z, 5 + 13 * min(1, v));
    this.emit('voz', { v });
  }
  // Que te descubran cuesta: se te va de las manos lo que hacías y el grito llama a los que estén cerca
  grito(b) {
    for (const e of this.enc) if (e.juego && !e.enMano) e.p = max(0, e.p - 0.34);
    if (this.guion) return;
    // y del respingo te dejas media carga: huir también se paga con luz
    this.power = max(0, this.power - 5);
    if (this.night < 2) return;
    for (const o of this.bi) {
      if (o === b || !['ronda', 'busca'].includes(o.e) || hypot(o.x - b.x, o.z - b.z) > 15) continue;
      Object.assign(o, { e: 'oye', t: 0.9 + this.R() * 0.6, ruta: null, fin: [b.x, b.z] });
      this.emit('acude', { who: o.k, x: o.x, z: o.z });
    }
  }
  ruido(x, z, rad) {
    for (const b of this.bi) {
      // lo que suena donde está la persona le dice a Otto dónde está; una botella lejos, no
      if (b.k === 'otto' && b.e !== 'casa' && hypot(x - this.p.x, z - this.p.z) < 1) {
        const d = hypot(b.x - x, b.z - z);
        if (d < min(9, rad * 1.6 * (vista(b.x, b.z, x, z, this.door) ? 1 : 0.6))) b.oyoT = this.t + 0.75;
      }
      // y si ya te perseguía, un cristal roto lejos se la lleva
      if (b.k === 'otto' && b.e === 'caza' && rad === 15 && hypot(x - this.p.x, z - this.p.z) > 3) {
        Object.assign(b, { e: 'oye', t: 0.3, ruta: null, fin: [x, z], ve: 0, oyoT: 0 });
        this.emit('pierde', { who: b.k });
        continue;
      }
      if (b.e === 'casa' || b.e === 'caza' || b.e === 'huye' || b.e === 'aturdido' || b.e === 'puerta') continue;
      const d = hypot(b.x - x, b.z - z),
        r = rad * GENIO[b.k].oye * (vista(b.x, b.z, x, z, this.door) ? 1 : 0.72);
      if (d > r) continue;
      if (b.e === 'oye' && b.t > 0 && d > r * 0.6) continue;
      b.e = 'oye';
      b.t = 0.35 + this.R() * 0.5;
      b.ruta = null;
      b.fin = [x + (this.R() - 0.5) * 1.6, z + (this.R() - 0.5) * 1.6];
      this.emit('alerta', { who: b.k, x: b.x, z: b.z });
    }
  }
  // ---------- el tiempo ----------
  // I: { mx, mz (dirección en el mundo), r (hacia dónde mira), corre, agacha, usa }
  tick(dt, I = {}) {
    if (this.result) return;
    while (dt > 0 && !this.result) {
      const d = min(dt, 0.05);
      this.paso(d, I);
      dt -= d;
    }
  }
  paso(dt, I) {
    this.t += dt;
    const p = this.p,
      h = this.guion ? 0 : Math.floor(this.t / HORA); // la historia no va por horas
    if (h !== this.hour) {
      if (h >= 6) {
        this.hour = 6;
        this.result = 'win';
        return this.emit('gana');
      }
      this.hour = h;
      // lo que no se hizo a tiempo se paga
      const tarde = this.enc.filter((e) => e.h < h);
      this.enc = this.enc.filter((e) => e.h >= h);
      this.emit('hora', { h });
      if (tarde.length) {
        this.stats.fallos += tarde.length;
        this.enojo += tarde.length;
        this.power = max(0, this.power - 14 * tarde.length);
        this.emit('fallo', { n: tarde.length });
        this.husmea(tarde.length);
      }
      this.reparte();
      for (const b of this.suelo) if (!b.hay && hypot(b.x - p.x, b.z - p.z) > 9 && this.R() < 0.6) b.hay = true;
    }
    this.energia(dt);
    suceso(this, this.t / HORA);
    this.refugio(dt);
    this.director(dt);
    this.muevo(dt, I);
    this.uso(dt, I);
    for (const v of this.vuelo) {
      v.t += dt;
      if (v.t >= v.d && !v.fin) {
        v.fin = true;
        // si ya se saben el truco, el más cercano va a quien la ha tirado
        if (this.me.sabe.has('cristal') && this.paz < this.t) this.husmea(1);
        this.repite('cristal');
        this.ruido(v.x, v.z, 15);
        this.salsa = { x: v.x, z: v.z, t: this.t + 14 };
        this.emit('rompe', { x: v.x, z: v.z });
      }
    }
    this.vuelo = this.vuelo.filter((v) => !v.fin);
    p.visto = 0;
    const para = quietos(this);
    for (const b of this.bi) {
      if (para && b.e !== 'casa') {
        b.vel = 0;
        b.fijo = true;
        continue;
      }
      this.bicho(b, dt, I);
      if (this.result) return;
    }
  }
  // ningún escondite es para siempre: a la larga saben dónde estás y vienen a sacarte
  refugio(dt) {
    const p = this.p;
    if (!p.esc) {
      p.harta = max(0, (p.harta || 0) - dt * 1.2);
      p.avisa = false;
      return;
    }
    // con uno rondando al lado no corre el tiempo: esperar ahí es lo que toca
    if (!this.bi.some((b) => b.e !== 'casa' && hypot(b.x - p.x, b.z - p.z) < 6)) p.harta = (p.harta || 0) + dt;
    if (p.harta < max(10, 24 - min(6, this.night) - 4 * ((p.usos || 1) - 1)) || this.t < (p.viene || 0)) return;
    const b = this.bi
      .filter((b) => ['ronda', 'oye', 'busca'].includes(b.e) && !(b.hu > 0))
      .sort((a, b) => hypot(a.x - p.x, a.z - p.z) - hypot(b.x - p.x, b.z - p.z))[0];
    if (!b) return;
    p.viene = this.t + 11;
    Object.assign(b, { e: 'oye', t: 0, ruta: null, fin: [p.esc.sx, p.esc.sz], saca: p.esc });
    if (!p.avisa) this.emit('acorrala', { who: b.k, x: b.x, z: b.z });
    p.avisa = true;
  }
  // Director de tensión. Sube con lo cerca que andan, se les vea o no; al llegar arriba, los manda lejos un rato para que se pueda respirar.
  // Si la cosa lleva demasiado tiempo muerta, acerca a uno a la zona, nunca al sitio exacto.
  director(dt) {
    if (this.guion && !this.C.peligro) return;
    const p = this.p,
      n = min(6, this.night);
    let g = -0.012;
    for (const b of this.bi) {
      if (b.e === 'casa') continue;
      const d = hypot(b.x - p.x, b.z - p.z);
      if (b.e === 'caza') g = max(g, 0.075);
      else if (d < 9) g = max(g, 0.07 * (1 - d / 9) * (vista(b.x, b.z, p.x, p.z, this.door) ? 1.5 : 1));
    }
    this.tension = max(0, min(1, (this.tension || 0) + g * dt));
    this.calma = max(0, (this.calma || 0) - dt);
    const libres = this.bi.filter((b) => ['ronda', 'oye', 'busca'].includes(b.e) && !(b.hu > 0) && !b.saca);
    if (this.tension >= 1 && !this.bi.some((b) => b.e === 'caza' || b.hu > 0)) {
      this.tension = 0.15;
      this.calma = this.calma0 = 32 - n * 1.5;
      const L = [...RONDA].sort((a, b) => hypot(b[0] - p.x, b[1] - p.z) - hypot(a[0] - p.x, a[1] - p.z));
      libres.forEach((b, i) => Object.assign(b, { e: 'ronda', t: 0, ruta: null, fin: L[(i * 2) % 7] }));
      this.muerto = 0;
      return this.emit('afloja', {});
    }
    this.muerto = this.calma > 0 || this.tension > 0.12 ? 0 : (this.muerto || 0) + dt;
    if (this.muerto < 62 - n * 4 || !libres.length || this.t < this.paz) return;
    this.muerto = 0;
    const b = libres.sort((a, b) => hypot(a.x - p.x, a.z - p.z) - hypot(b.x - p.x, b.z - p.z))[0],
      Z = RONDA.filter(([x, z]) => {
        const d = hypot(x - p.x, z - p.z);
        return d > 4.5 && d < 11;
      });
    if (Z.length) Object.assign(b, { e: 'ronda', t: 0, ruta: null, fin: Z[Math.floor(this.R() * Z.length)] });
  }
  energia(dt) {
    const n = (this.door.L ? 1 : 0) + (this.door.R ? 1 : 0);
    if (!this.apagon && !this.guion) {
      this.power -=
        dt * this.gasto * (0.1 + (this.luz ? (this.mj.has('pila') ? 0.07 : 0.14) : 0) + n * 0.75 + (this.cam != null ? 0.4 : 0));
      if (this.power <= 0) {
        this.power = 0;
        this.apagon = true;
        this.door = { L: false, R: false };
        if (this.cam != null) this.pon(null);
        this.emit('apagon');
      }
    }
    // una sola energía para todo: linterna, puertas y cámaras. Sin luz en el local, la linterna solo da un hilo
    if (!this.guion) {
      this.pila = this.apagon ? 6 : max(20, this.power);
    } else if (this.luz) {
      this.pila = max(0, this.pila - dt * (this.mj.has('pila') ? 0.5 : 0.75));
      if (!this.pila) {
        this.luz = false;
        this.emit('linterna', { on: false, sola: true });
      }
    } else this.pila = min(100, this.pila + dt * 1.6);
  }
  muevo(dt, I) {
    const p = this.p;
    if (I.r != null) p.r = I.r;
    let l = hypot(I.mx || 0, I.mz || 0);
    const quieto = p.esc || this.cam != null || this.usa;
    p.agacha = !!I.agacha && !p.esc;
    if (quieto || l < 0.05) l = 0;
    p.corre = l > 0.5 && !!I.corre && !p.agacha && !p.sin;
    if (p.corre) {
      p.fuelle -= dt;
      this.stats.corrio += dt;
      if (p.fuelle <= 0) {
        p.fuelle = 0;
        p.sin = true;
        this.emit('ahogo');
      }
    } else {
      p.fuelle = min(this.fuelleM, p.fuelle + dt * (l ? 0.7 : 1.15));
      if (p.sin && p.fuelle > 2.4) p.sin = false;
    }
    const v = l ? (p.agacha ? AGACHA : p.corre ? CORRE * (this.lleva ? 0.88 : 1) : p.sin ? ANDA * 0.8 : ANDA) * min(1, l) : 0;
    p.v = v;
    // dentro del escondite, la tecla de correr contiene la respiración
    p.calla = !!p.esc && !!I.corre && p.aire > 0 && !p.boquea;
    p.aire = p.calla ? p.aire - dt : min(this.aireM, p.aire + dt * 0.8);
    if (p.aire > 1.5) p.boquea = false;
    if (p.calla && p.aire <= 0) {
      p.boquea = true;
      this.emit('ahogo');
    }
    if (!v) return;
    const n = Math.max(1, Math.ceil((v * dt) / 0.12));
    for (let i = 0; i < n; i++) {
      p.x += ((I.mx / l) * v * dt) / n;
      p.z += ((I.mz / l) * v * dt) / n;
      choca(p, 0.3, this.door);
    }
    // y dejan olor, más si se corre
    const o = this.olor.at(-1);
    const agua = chapotea(this);
    if (this.t > this.limpio && !agua && (!o || hypot(o.x - p.x, o.z - p.z) > 0.9)) {
      this.olor.push({ x: p.x, z: p.z, t: this.t + (p.corre ? 12 : 0) });
      if (this.olor.length > 70) this.olor.shift();
    }
    // los pasos se oyen
    p.zan = (p.zan || 0) + v * dt;
    if (p.zan > (p.corre ? 1.5 : 0.95)) {
      p.zan = 0;
      this.ruido(
        p.x,
        p.z,
        (p.agacha ? 1.1 : p.corre ? 10.5 : 4.2) * (agua ? 1.7 : 1) * (this.lleva ? 1.2 : 1) * (this.mj.has('suelas') ? 0.7 : 1),
      );
      this.emit('paso', { corre: p.corre, agacha: p.agacha, agua });
    }
  }
  uso(dt, I) {
    this.manos(dt, I);
    const c = I.usa ? this.cerca() : null;
    if (!c?.dur) {
      if (this.usa) this.emit('suelta');
      this.usa = null;
      return;
    }
    const k = c.e ? c.e.k : c.k;
    if (!this.usa || this.usa.k !== k) this.usa = { k, p: c.e?.p || 0, s: 0 };
    const u = this.usa;
    u.p += dt / c.dur;
    if (c.e) c.e.p = u.p;
    u.s -= dt;
    if (u.s <= 0) {
      u.s = 0.9;
      this.ruido(this.p.x, this.p.z, 6.5);
      this.emit('trabaja', { k });
    }
    if (u.p < 1) return;
    this.usa = null;
    if (c.k === 'lava') {
      this.limpio = this.t + 45;
      this.olor = [];
      return this.emit('limpio');
    }
    if (c.k === 'gen') {
      this.apagon = false;
      this.power = max(this.power, 45);
      this.ruido(this.p.x, this.p.z, 12);
      return this.emit('rearma');
    }
    this.cumple(c.e);
  }
  // ---------- los muñecos ----------
  husmea(n = 1) {
    // alguien se acerca a donde estás
    const p = this.p,
      L = this.bi.filter((b) => b.e === 'ronda').sort((a, b) => hypot(a.x - p.x, a.z - p.z) - hypot(b.x - p.x, b.z - p.z));
    for (const b of L.slice(0, n)) {
      b.e = 'oye';
      b.t = 0;
      b.ruta = null;
      b.fin = [p.x + (this.R() - 0.5) * 5, p.z + (this.R() - 0.5) * 5];
    }
  }
  // ¿lo alumbra o lo tiene delante la persona?
  miran(b) {
    const p = this.p;
    if (p.esc || this.cam != null) return false;
    const dx = b.x - p.x,
      dz = b.z - p.z,
      d = hypot(dx, dz);
    // a Bruno lo para tenerlo en pantalla, aunque sea en una esquina o a oscuras
    const br = b.k === 'bruno';
    if (d > (br ? 17 : this.luz ? 15 : 4.5) || abs(giro(atan2(dx, dz), p.r)) > (br ? this.campo : 0.62)) return false;
    return vista(p.x, p.z, b.x, b.z, this.door);
  }
  puedeVer(b) {
    const p = this.p,
      g = GENIO[b.k],
      dx = p.x - b.x,
      dz = p.z - b.z,
      d = hypot(dx, dz);
    if (p.esc) return 0;
    if (b.k === 'otto') {
      // ciego: ni la linterna ni estar delante le dicen nada; te huele de cerca y te sitúa por lo que suena
      const olor = this.t < this.limpio ? 1.3 : 3,
        q = max(d < olor ? 1 - d / (olor * 1.3) : 0, b.oyoT > this.t ? 0.45 : 0);
      return q && (d < 1.5 || b.oyoT > this.t || vista(b.x, b.z, p.x, p.z, this.door)) ? q : 0;
    }
    let al = g.ve * (p.agacha ? 0.62 : 1) + (this.luz ? 1.5 : 0) - (this.apagon ? 2 : 0);
    if (this.cam != null) al = min(al, 7);
    if (d > al) return 0;
    if (d > 1.7 && abs(giro(atan2(dx, dz), b.r)) > (b.e === 'caza' ? 1.7 : 1.05)) return 0;
    if (!vista(b.x, b.z, p.x, p.z, this.door)) return 0;
    return 1 - d / al;
  }
  anda(b, v, dt) {
    if (!b.ruta) {
      b.ruta = camino(b.x, b.z, ...b.fin);
      b.i = 0;
      if (!b.ruta) return true;
    }
    let l = v * dt;
    while (l > 0 && b.i < b.ruta.length) {
      const [x, z] = b.ruta[b.i],
        d = hypot(x - b.x, z - b.z);
      // una puerta cerrada en medio
      if (this.tranca(b, x, z, d)) return false;
      if (d <= l) {
        b.x = x;
        b.z = z;
        l -= d;
        b.i++;
        continue;
      }
      b.x += ((x - b.x) / d) * l;
      b.z += ((z - b.z) / d) * l;
      b.r += giro(atan2(x - b.x, z - b.z), b.r) * min(1, dt * 9);
      l = 0;
    }
    b.vel = v;
    return b.i >= b.ruta.length;
  }
  tranca(b, x, z, d) {
    for (const s of ['L', 'R']) {
      if (!this.door[s]) continue;
      const q = PUERTAS[s];
      if (abs(b.x - q.x) > 0.95 || abs(b.z - q.z) > 1) continue;
      const u = min(1, 1 / max(d, 0.01));
      if ((b.x - q.x) * (b.x + (x - b.x) * u - q.x) > 0 && d < 9 && (b.x - q.x) * (x - q.x) > 0) continue;
      b.e = 'puerta';
      b.s = s;
      b.t = 4.5 + this.R() * 3.5;
      b.g = 0.4;
      b.r = atan2(q.x - b.x, 0);
      return true;
    }
    return false;
  }
  ronda(b) {
    // casi siempre a una sala cualquiera; a ratos, cerca de la persona: la noche no se queda parada
    const p = this.p,
      olfato = min(0.72, (this.t < this.paz ? -1 : 0.12) + this.night * 0.045 + this.hour * 0.03 + this.enojo * 0.07),
      cer = !(this.calma > 0) && this.R() < olfato,
      L = RONDA.filter(([x, z]) => {
        const d = hypot(x - p.x, z - p.z),
          m = hypot(x - b.x, z - b.z);
        return m > 3 && (cer ? d > 3 && d < 12 : true) && !this.bi.some((o) => o !== b && o.fin && hypot(o.fin[0] - x, o.fin[1] - z) < 1);
      });
    b.fin = L.length ? L[Math.floor(this.R() * L.length)] : RONDA[Math.floor(this.R() * RONDA.length)];
    b.ruta = null;
    b.e = 'ronda';
    b.t = 0;
    b.trama = null;
    // si siempre sales corriendo, alguno se adelanta y espera quieto junto a lo que te queda por hacer
    if (!this.guion && this.me.sabe.has('carrera') && b.k !== 'bruno' && !(this.calma > 0) && this.t > (this.sorpresa || 0)) {
      const q = esquina(this, b);
      if (q) {
        this.sorpresa = this.t + 40;
        b.fin = q.fin;
        b.trama = q.mira;
      }
    }
    if (b.k === 'tiko' && this.regi) this.olor = []; // ya olió ese sitio
  }
  bicho(b, dt, I) {
    const g = GENIO[b.k],
      p = this.p;
    b.vel = 0;
    b.fijo = false;
    if (b.sale == null) return;
    if (b.e === 'casa') {
      if (this.t < b.sale) return;
      this.ronda(b);
      this.emit('sale_bicho', { who: b.k });
      if (b.k === 'quinto' && !this.guion) b.alza = this.t + 3; // lo que tarda en ponerse de pie
      // sin traje en la silla no hay traje que tapar
      if (b.k === 'quinto' && !this.guion) {
        this.cola = this.cola.filter((e) => e.k !== 'traje');
        this.enc = this.enc.filter((e) => e.k !== 'traje');
      }
    }
    if (b.alza > this.t) return; // ni anda ni ve hasta que está en pie
    const d = hypot(p.x - b.x, p.z - b.z),
      m = b.m * (1 + min(0.18, this.enojo * 0.045) + this.hour * 0.012);
    if (d < this.stats.cerca) this.stats.cerca = d;
    b.cie = max(0, b.cie - dt);
    if (b.e === 'aturdido') {
      if ((b.t -= dt) <= 0) {
        b.e = 'busca';
        b.t = 7;
        b.ult = [b.x, b.z];
        this.alrededor(b);
      }
      return;
    }
    // Bruno no se mueve mientras lo miras; Tima huye de la linterna en la cara
    const mira = this.miran(b);
    if (b.k === 'bruno' && mira && d > 1.05) {
      b.fijo = true;
      b.ve = min(1, b.ve + dt * 0.5);
      p.visto = max(p.visto, 0.5);
      return;
    }
    if (b.k === 'tima' && this.luz && mira && d < 8 && b.e !== 'huye' && b.cie <= 0 && abs(giro(atan2(b.x - p.x, b.z - p.z), p.r)) < 0.24) {
      b.luz = (b.luz || 0) + dt;
      if (b.luz > (this.me.sabe.has('luz') ? 1.9 : 1.15)) {
        b.luz = 0;
        this.repite('luz');
        b.cie = 15 - min(6, this.night);
        b.e = 'huye';
        b.t = 7;
        const L = [...RONDA].sort((u, v) => hypot(v[0] - p.x, v[1] - p.z) - hypot(u[0] - p.x, u[1] - p.z));
        b.fin = L[Math.floor(this.R() * 6)];
        b.ruta = null;
        b.ve = 0;
        this.emit('huye', { who: b.k, x: b.x, z: b.z });
      }
    } else b.luz = max(0, (b.luz || 0) - dt);
    if (b.e === 'huye') {
      b.t -= dt;
      if (this.anda(b, 4.6 * m, dt) || b.t <= 0) this.ronda(b);
      return;
    }
    // el sonar de Otto: un chasquido que barre la sala; solo delata a quien se mueve
    if (b.k === 'otto' && b.e !== 'puerta' && (b.son = (b.son ?? 2) - dt) <= 0) {
      b.son = b.e === 'caza' ? 2.4 : 4.6 + this.R() * 1.5;
      this.emit('sonar', { x: b.x, z: b.z, d });
      b.eco = this.t + min(1, d / 9); // la onda tarda en llegar
    }
    if (b.eco && this.t >= b.eco) {
      b.eco = 0;
      if (d < 8 && !p.esc && p.v > 0.2 && vista(b.x, b.z, p.x, p.z, this.door)) {
        b.oyoT = this.t + (p.agacha ? 0.7 : 1.5);
        this.emit('eco', { who: b.k });
      }
    }
    // vista: tarda un instante en darse cuenta, menos cuanto más cerca
    const q = this.puedeVer(b);
    b.veo = q > 0;
    if (b.e !== 'caza') {
      b.ve = q ? min(1, b.ve + dt * (0.35 + q * 2.2) * m * (this.night > 4 ? 0.75 : 1)) /* las dos últimas noches tardan algo más en reconocerte */ : max(0, b.ve - dt * 0.45);
      p.visto = max(p.visto, b.ve);
      // como mucho te persiguen dos a la vez; el tercero se queda mirando
      if (b.ve >= 1 && this.bi.filter((o) => o.e === 'caza').length < (this.night > 2 ? 2 : 1)) {
        b.e0 = b.e;
        b.e = 'caza';
        b.t = 0;
        b.can = 0;
        b.gri = b.e0 === 'acecho' ? 0.7 : 1.15; // se planta y grita antes de correr
        b.ruta = null;
        b.ult = [p.x, p.z];
        this.stats.sustos++;
        this.emit('caza', { who: b.k, x: b.x, z: b.z });
        this.grito(b);
        return;
      }
    } else p.visto = 1;
    if (b.e === 'caza') return this.caza(b, d, m, dt);
    if (b.e === 'puerta') {
      b.t -= dt;
      b.g -= dt;
      if (!this.door[b.s]) {
        b.e = 'oye';
        b.t = 0;
        b.ruta = null;
        b.fin = [p.x, p.z];
        return;
      }
      if (b.g <= 0) {
        b.g = 1.1 + this.R() * 0.7;
        this.power = max(0.01, this.power - 2.2);
        this.emit('golpe', { s: b.s, who: b.k });
      }
      if (b.t <= 0) {
        b.e = 'ronda';
        b.ruta = null;
        b.fin = RONDA[Math.floor(this.R() * RONDA.length)];
        this.emit('semarcha', { s: b.s, who: b.k });
      }
      return;
    }
    if (b.e === 'acecho') {
      b.r += giro(b.mira, b.r) * min(1, dt * 3);
      if ((b.t -= dt) <= 0 || this.calma > 0) this.ronda(b);
      return;
    }
    if (b.t > 0 && b.e !== 'busca') {
      // se para, escucha y gira la cabeza
      b.t -= dt;
      if (b.e === 'oye') b.r += giro(atan2(b.fin[0] - b.x, b.fin[1] - b.z), b.r) * min(1, dt * 4);
      return;
    }
    if (b.e === 'busca') {
      b.t -= dt;
      if (this.registra(b, d, dt)) return;
      if (b.t <= 0) return this.ronda(b);
      if (this.anda(b, g.v * 1.35 * m, dt)) this.alrededor(b);
      return;
    }
    if ((b.k === 'tiko' || b.k === 'otto') && this.huele(b, d, m, dt)) return;
    const pr = b.e === 'oye' ? (b.k === 'tiko' ? 2.6 : 1.6) : 1;
    if (this.anda(b, g.v * pr * m, dt)) {
      if (b.e === 'oye') {
        b.e = 'busca';
        b.t = 6 + this.R() * 4;
        b.ult = [b.x, b.z];
        this.alrededor(b);
      } else if (b.trama) {
        Object.assign(b, { e: 'acecho', vel: 0, t: 22, mira: encara(b, b.trama), trama: null });
        this.emit('acecha', { who: b.k, x: b.x, z: b.z });
      } else {
        this.ronda(b);
        b.t = 0.8 + this.R() * 2.4;
      }
    }
    void I;
  }
  // el tiburón: primero la salsa, luego la persona si está cerca, luego el rastro del suelo hasta dar con ella
  huele(b, d, m, dt) {
    const p = this.p,
      s = this.salsa;
    let f = null;
    const fino = b.k === 'tiko'; // Otto también sigue el rastro, pero solo si es reciente
    if (fino && s && this.t < s.t && hypot(s.x - b.x, s.z - b.z) < 13) {
      if (hypot(s.x - b.x, s.z - b.z) < 1.2) return true;
      f = [s.x, s.z];
    } else if (this.t > this.limpio && this.t > this.paz) {
      const q = this.olor.filter(
        (o) => this.t - o.t < (fino ? 28 : 7) * (this.mj.has('jabon') ? 0.5 : 1) && hypot(o.x - b.x, o.z - b.z) < (fino ? 3.4 : 2.2),
      );
      if (d < (fino ? 4.6 : 3) && !p.esc) f = [p.x, p.z];
      else if (q.length) {
        const i = this.olor.indexOf(q.at(-1)),
          o = this.olor[min(this.olor.length - 1, i + 2)];
        f = p.esc && i >= this.olor.length - 3 ? [p.esc.sx, p.esc.sz] : [o.x, o.z];
      }
    }
    if (!f) {
      b.rastro = 0;
      return false;
    }
    if (!b.rastro) {
      b.rastro = 1;
      this.emit('rastrea', { who: b.k, x: b.x, z: b.z });
    }
    if (p.esc && d < 2.6 && (this.regi !== p.esc || this.t > this.regiT)) {
      b.e = 'busca';
      b.t = 6;
      b.ult = [b.x, b.z];
      return this.registra(b, d, dt);
    }
    if (!b.fin || hypot(b.fin[0] - f[0], b.fin[1] - f[1]) > 0.8) {
      b.fin = f;
      b.ruta = null;
    }
    if (this.anda(b, 2.25 * m, dt) && b.e !== 'puerta') {
      b.ruta = null;
      if (p.esc) {
        this.ronda(b);
        b.rastro = 0;
      }
    }
    return true;
  }
  alrededor(b) {
    for (let i = 0; i < 12; i++) {
      const a = this.R() * 2 * PI,
        l = 1.5 + this.R() * 4.5,
        x = b.ult[0] + sin(a) * l,
        z = b.ult[1] + cos(a) * l;
      if (pisable(x, z, 0.45)) {
        b.fin = [x, z];
        b.ruta = null;
        return;
      }
    }
    b.fin = [...b.ult];
    b.ruta = null;
  }
  // Buscando se planta ante el escondite y escucha: hay que contener la respiración hasta que se vaya
  registra(b, d, dt) {
    const p = this.p;
    if (b.hu > 0) {
      b.hu -= dt;
      if (!p.esc) return ((b.hu = 0), false);
      b.r += giro(atan2(p.x - b.x, p.z - b.z), b.r) * min(1, dt * 5);
      // Tiko no oye: si acabas de meterte aún hueles; si llevas un rato quieto, no te encuentra
      if (b.k === 'tiko') {
        if (b.hu < 1 && this.t > this.limpio && this.t - p.desde < 9) b.oido = 1;
      } else if (!p.calla && b.hu < 2.1) b.oido += dt;
      if (b.saca === p.esc && b.hu < 1) b.oido = 1; // viene a por ti: no vale callarse
      if (b.oido > 0.75) {
        this.atrapa(b);
        return true;
      }
      if (b.hu <= 0) {
        this.emit('sevahu', { who: b.k });
        if (!this.guion) this.emit('marca', { i: ESCONDITES.indexOf(p.esc), n: this.me.salva(p.esc) });
        this.ronda(b);
      }
      return true;
    }
    if (!p.esc || d > 2.6 || (this.regi === p.esc && this.t < this.regiT && b.saca !== p.esc)) return false;
    this.regi = p.esc;
    this.regiT = this.t + 15;
    b.hu = 3;
    b.oido = 0;
    this.emit('olisquea', { who: b.k });
    return true;
  }
  caza(b, d, m, dt) {
    const g = GENIO[b.k],
      p = this.p;
    b.t += dt;
    if (b.gri > 0) {
      b.gri -= dt;
      b.r += giro(atan2(p.x - b.x, p.z - b.z), b.r) * min(1, dt * 10);
      if (d < 0.9 && !p.esc && b.gri < 0.55) return this.atrapa(b);
      return;
    }
    if (b.veo) {
      b.can = 0;
      b.ult = [p.x, p.z];
    } else b.can += dt;
    if (p.esc && p.sabe?.includes(b.k)) {
      b.ult = [p.esc.sx, p.esc.sz];
      if (hypot(b.x - p.esc.sx, b.z - p.esc.sz) < 0.8) return this.atrapa(b);
      b.can = 0;
    } else if (!p.esc && d < 0.92 && vista(b.x, b.z, p.x, p.z, this.door)) return this.atrapa(b);
    // durante un segundo largo aún sabe por dónde has ido
    if (!p.esc && b.can > 0 && b.can < 0.7) b.ult = [p.x, p.z];
    b.tr -= dt;
    if (b.tr <= 0 || !b.ruta) {
      b.tr = 0.3;
      b.fin = [...b.ult];
      b.ruta = null;
    }
    const cansa = b.t > (b.k === 'tiko' ? 4.5 : 11) ? (b.k === 'tiko' ? 0.5 : 0.72) : 1,
      fin = this.anda(b, g.c * m * cansa, dt);
    if (b.e !== 'caza') return;
    if ((fin && b.can > 0.6) || b.can > 3) {
      b.e = 'busca';
      b.t = 7 + this.R() * 4 + min(4, this.night);
      b.ve = 0.35;
      b.ult = [b.x, b.z];
      const e = sospecha(this, b);
      if (e) Object.assign(b, { fin: [e.sx, e.sz], ruta: null });
      else this.alrededor(b);
      if (!p.esc) this.repite('carrera');
      this.paz = this.t + max(6, 16 - this.night * 1.5);
      this.emit('pierde', { who: b.k });
    }
  }
  atrapa(b) {
    // con una botella en la mano aún hay una salida: se la rompes en la cara
    const pul = this.bot < 1 && this.mj.delete('pulsera'); // la pulsera solo sirve una vez por noche
    if (this.bot > 0 || pul) {
      if (!pul) this.bot--;
      const p = this.p;
      if (p.esc) {
        p.x = p.esc.sx;
        p.z = p.esc.sz;
        p.esc = null;
        this.regi = null;
      }
      const a = atan2(b.x - p.x, b.z - p.z);
      b.e = 'aturdido';
      b.t = 5.2;
      b.hu = b.ve = 0;
      b.dir = a;
      // recula un par de pasos, si hay sitio
      const q = { x: b.x, z: b.z };
      for (let i = 0; i < 12; i++) {
        q.x += sin(a) * 0.13;
        q.z += cos(a) * 0.13;
        choca(q, 0.42, this.door);
      }
      if (sala(q.x, q.z)) ((b.x = q.x), (b.z = q.z));
      b.ruta = null;
      this.paz = this.t + 12;
      this.emit('zafa', { who: b.k, r: a, pul });
      return;
    }
    this.result = 'lose';
    this.quien = b.k;
    b.e = 'pilla';
    this.emit('pilla', { who: b.k, esc: !!this.p.esc });
  }
}
