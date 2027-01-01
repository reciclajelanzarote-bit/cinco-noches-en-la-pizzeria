// Mundo abierto: la partida entera, con sus diez juegos. Corre en el servidor.
// Cada pantalla mueve a su personaje y lo cuenta; empujones, objetos, muñecos y puntos los decide siempre el servidor.
import { Juego } from './base.js';
import { mapa, camino, choca, suelo, enAgua, tapado, libre, cierra, aparte, techo, LADO, PASO, TEMAS } from './mapa.js';
import { cuerpo, mueve, CORRE } from './mov.js';

const TAU = Math.PI * 2,
  hyp = Math.hypot,
  r1 = (v) => Math.round(v * 10) / 10,
  r2 = (v) => Math.round(v * 100) / 100,
  dang = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
// Las diez habilidades: nombre, qué hace, segundos de recarga y cuánto dura
export const HAB = {
  turbo: { n: 'Pánico', q: 'El miedo te hace correr como nunca', cd: 13, d: 5 },
  salto: { n: 'Apagón', q: 'Te traga la oscuridad y sales 13 metros más allá', cd: 8, d: 0 },
  meteoro: { n: 'Embestida', q: 'Caes desde lo alto y revientas animatrónicos', cd: 11, d: 0 },
  capa: { n: 'Sombra', q: 'Te funden las sombras: nadie te ve', cd: 16, d: 6 },
  doble: { n: 'El otro', q: 'Algo con tu cara se retuerce y atrae a los animatrónicos', cd: 15, d: 7 },
  gancho: { n: 'Gancho de carnicero', q: 'Te arranca del suelo adonde miras', cd: 6, d: 0 },
  gigante: { n: 'Poseído', q: 'Algo entra en ti: creces y un golpe tumba a cualquiera', cd: 20, d: 7 },
  burbuja: { n: 'Círculo de sal', q: 'Ni tú ni quien esté a tu lado podéis ser tocados', cd: 17, d: 6 },
  reloj: { n: 'Cortocircuito', q: 'Deja a los animatrónicos agarrotados, chispeando', cd: 19, d: 4.5 },
  queso: { n: 'Charco de aceite', q: 'Aceite negro de sus tripas: quien lo pise, resbala', cd: 11, d: 0 },
};
export const HABS = Object.keys(HAB);
export const GRANADAS = 3;
export const DISFRAZ = ['caja', 'barril', 'cono', 'lapida', 'heno', 'neumaticos', 'arbolito', 'mesa'];
export const LOSA = 2.3; // lado de cada losa de las plataformas
export const POD_Z = 9.6; // dónde se pone el podio, en el salón
const PODIO = [
  [0, 1.15],
  [-1.6, 0.75],
  [1.6, 0.45],
  [3.2, 0.12],
]; // sitio y altura de cada puesto
export const GANA = [4, 2, 1, 0]; // estrellas por puesto

// Premios de fin de noche: [cuenta, mínimo, valor de una unidad, título, frase]
const PREMIOS = [
  ['ko', 2, 1, 'Bate de oro', (n) => `${n} animatrónicos por los suelos`],
  ['preso', 2, 1.6, 'Peluche favorito', (n) => `Los animatrónicos te abrazaron ${n} veces`],
  ['cae', 3, 1.1, 'Piloto sin avión', (n) => `${n} caídas al vacío`],
  ['da', 3, 0.7, 'Mala compañía', (n) => `${n} empujones a quien confiaba en ti`],
  ['toma', 3, 0.7, 'Saco de boxeo', (n) => `Te tiraron ${n} veces`],
  ['baila', 8, 0.3, 'Rey de la pista', (n) => `${Math.round(n)} segundos bailando en horario de trabajo`],
  ['anda', 300, 0.006, 'Zapatillas quemadas', (n) => `${Math.round(n)} metros corriendo por tu vida`],
  ['anda', 0, 0.0001, 'Fantasma de la plantilla', () => 'Nadie sabe qué hiciste, pero cobras igual'],
];

export const MODOS = {
  reparto: {
    n: 'Reparto salvaje',
    dur: 110,
    que: 'Persianas cerradas: del horno a la mesa con luz verde. Si te empujan, se te caen y son de cualquiera.',
    corto: 'Lleva pizzas a la luz verde',
  },
  careta: {
    n: 'La careta',
    dur: 95,
    que: 'La careta va a reventar. Toca a alguien para pasársela antes de que se acabe el tiempo.',
    corto: 'Que no te pille con la careta puesta',
  },
  escondite: {
    n: 'Trastos vivos',
    dur: 40,
    que: 'Una persona busca y las demás se convierten en trastos. Quédate quieto… o muévete cuando no mire.',
    corto: 'Escóndete o encuentra',
  },
  chatarra: {
    n: 'Chatarra maldita',
    dur: 130,
    coop: true,
    que: 'Todos a una, encerrados en una sala: echad la chatarra a la trituradora. Lo grande pesa menos entre dos.',
    corto: 'Todos a una: chatarra a la trituradora',
  },
  suelo: {
    n: 'Se hunde',
    dur: 80,
    que: 'Cada losa que pisas se cae. Si caes tú, puntúan los demás. Y sí, se puede empujar.',
    corto: 'No te caigas',
  },
  carrera: {
    n: 'Carrera de medianoche',
    dur: 120,
    que: 'Una vuelta entera por los pasillos a oscuras, con las salas cerradas. Cruza los arcos en orden, salta las cajas y empuja.',
    corto: 'Cruza los arcos en orden',
  },
  corona: {
    n: 'La corona de queso',
    dur: 90,
    que: 'Quien lleva la corona suma puntos. Quítasela de un empujón y corre.',
    corto: 'Aguanta la corona',
  },
  molinillo: {
    n: 'El molinillo',
    dur: 80,
    que: 'Los brazos giran cada vez más deprisa. Salta por encima, o lanza a alguien contra ellos.',
    corto: 'Salta los brazos',
  },
  muneca: {
    n: 'Que no te vea',
    dur: 90,
    que: 'Corre mientras la muñeca canta. Cuando se calla y se gira, ni respires. Si llegas, dale un palazo.',
    corto: 'Quieto cuando se calle',
  },
  oficina: {
    n: 'Turno de oficina',
    dur: 132,
    coop: true,
    que: 'Toda la pizzería abierta. Alguien pisa las placas y cierra las puertas; los demás salen a arreglar averías antes de que se acabe la luz.',
    corto: 'Que la luz aguante hasta las 6',
  },
  bolazo: {
    n: 'Bolazo',
    dur: 100,
    que: 'Una bola enorme y dos porterías. Empújala con el cuerpo, con un golpe o lanzándote.',
    corto: 'Mete la bola',
  },
};
const LISTA = Object.keys(MODOS);

const DOBLES = ['reparto', 'corona', 'bolazo']; // juegos con final a puntos dobles
const ASALTOS = ['reparto', 'careta', 'chatarra', 'corona']; // juegos en los que revientan una persiana
const GOLPES = [0, 1.5, 2.6, 3.3, 3.8, 4.2, 4.5]; // cada vez más seguidos
const OSCUROS = ['reparto', 'careta', 'chatarra', 'corona', 'carrera', 'escondite', 'bolazo', 'muneca']; // juegos en los que se puede ir la luz
export class Abierto extends Juego {
  constructor(o) {
    super(o);
    this.solo = this.opts.solo || null;
    this.N = this.solo ? 3 : 6;
    this.i = -1;
    this.cola = this.solo ? [] : this.shuffle(LISTA);
    this.estrellas = Object.fromEntries(this.ids.map((p) => [p, 0]));
    this.pts = Object.fromEntries(this.ids.map((p) => [p, 0]));
    this.c = Object.fromEntries(
      this.ids.map((p) => [
        p,
        {
          ...cuerpo(),
          s: 0,
          b: 0,
          tp: 0,
          cd: 0,
          hab: null,
          hcd: 0,
          gr: 2,
          grT: 0,
          ko: 0,
          pega: 0,
          efe: null,
          ef: 0,
          lleva: 0,
          at: 0,
          prot: 0,
        },
      ]),
    );
    this.dif = this.opts.nivel || 2;
    this.gran = [];
    this.dobles = [];
    this.bichos = [];
    this.ids.forEach((p) => this.sortea(p, false));
    this.sucia = [];
    this.cambiaMapa();
    this.aPlaza();
    this.pon('libre', this.solo ? 16 : 30);
    this.queso();
    this.sueltos();
  }
  // Todo lo que se cuenta para los premios pasa por aquí
  emit(a, tipo, d = {}) {
    super.emit(a, tipo, d);
    if (a !== null) return;
    if (this.fase === 'ronda' && ['cae', 'golpe', 'tumba'].includes(tipo)) this.gordo = true;
    if (tipo === 'pilla') this.cuenta(d.p, 'preso');
    else if (tipo === 'cae') this.cuenta(d.p, 'cae');
    else if (tipo === 'golpe') {
      this.cuenta(d.p, 'toma');
      if (d.de && d.de !== d.p) this.cuenta(d.de, 'da');
    }
  }
  cuenta(p, k, n = 1) {
    const e = ((this.est ||= {})[p] ||= {});
    e[k] = (e[k] || 0) + n;
  }
  // Un premio distinto para cada persona: primero los más llamativos
  premios() {
    const v = (p, k) => (k === 'ko' ? this.c[p].ko : this.est?.[p]?.[k] || 0),
      L = [],
      R = {},
      dado = new Set();
    for (const p of this.ids)
      PREMIOS.forEach(([k, min, peso], i) => {
        const n = v(p, k);
        if (n >= min) L.push([n * peso, p, i, n]);
      });
    for (const [, p, i, n] of L.sort((a, b) => b[0] - a[0]))
      if (!R[p] && !dado.has(i)) ((R[p] = { t: PREMIOS[i][3], q: PREMIOS[i][4](n) }), dado.add(i));
    return R;
  }
  // --- mapa y fases ---
  cambiaMapa() {
    const antes = this.M?.tema;
    do {
      this.seed = 1 + Math.floor(this.rng() * 999999);
      this.M = mapa(this.seed);
    } while (this.M.tema === antes);
    this.camin = {};
    this.encierra(0);
  }
  // Solo el turno de oficina deja andar por toda la pizzería: en lo demás, cada juego se queda en su sala
  encierra(ci) {
    cierra(this.M, ci);
    this.camin = {};
    const z = typeof ci === 'number' ? this.M.zonas[ci] : null;
    this.cajas = Array.from({ length: z ? 4 : 14 }, (_, i) => {
      const [x, y] = z ? this.hueco(z.x, z.z, 17, 5) : this.hueco();
      return { i, x, z: y, t: 0 };
    });
  }
  // una sala al azar para el juego; devuelve su centro
  sala(no = []) {
    const z = this.pick(this.M.zonas.filter((q) => !['pizzeria', 'cancha', 'oficina', ...no].includes(q.k)));
    this.encierra(this.M.zonas.indexOf(z));
    this.lim = [z.x, z.z, 26]; // más que la esquina: aquí paran las persianas, no un círculo
    return z;
  }
  hueco(cx = 0, cz = 0, r = LADO - 5, min = 0) {
    for (let k = 0; k < 60; k++) {
      const a = this.rng() * TAU,
        d = min + Math.sqrt(this.rng()) * (r - min),
        x = cx + Math.cos(a) * d,
        z = cz + Math.sin(a) * d;
      if (Math.abs(x) < LADO - 2 && Math.abs(z) < LADO - 2 && libre(this.M, x, z)) return [x, z];
    }
    if (typeof this.M.ci === 'number') {
      const q = this.M.zonas[this.M.ci];
      for (let k = 0; k < 90; k++) {
        const x = q.x + (this.rng() - 0.5) * 35,
          z = q.z + (this.rng() - 0.5) * 35;
        if (libre(this.M, x, z)) return [x, z];
      }
      return [q.x, q.z];
    }
    return this.M.ci === 'p' ? [0, 22] : [0, 13];
  }
  pon(f, t) {
    this.fase = f;
    this.t = t;
  }
  lleva(p, x, y, z, r = 0) {
    const c = this.c[p];
    Object.assign(c, { x, y, z, r, vx: 0, vy: 0, vz: 0, suelo: true, caido: 0, lanza: 0, vuela: 0 });
    c.tp++;
    c.libreHasta = this.time + 1;
    Object.assign(c, { base: y, pisa: this.time, pre: 16, preT: this.time, alto: 0 });
    this.camin[p] = null;
  }
  aPlaza() {
    this.ids.forEach((p, i) => {
      const a = (i / this.ids.length) * TAU + 0.4;
      this.lleva(p, Math.cos(a) * 3 + 4, 0, Math.sin(a) * 1.6 + 12.2, a + Math.PI);
    });
  }
  // Se va la luz: 15 segundos de linternas, los animatrónicos oyen más y sale otro detrás de alguien
  apagon() {
    this.ap = 20;
    const k = ['tiko', 'tima', 'otto', 'bruno'].find((q) => !this.bichos.some((b) => b.k === q));
    if (k) {
      this.suelta_bicho(k, 1);
      const b = this.bichos.at(-1),
        c = this.c[this.pick(this.ids)],
        [x, z] = this.lim ? [b.x, b.z] : this.hueco(c.x - Math.sin(c.r) * 13, c.z - Math.cos(c.r) * 13, 4);
      Object.assign(b, { x, z, extra: true, des: 2.5 });
    }
    this.emit(null, 'apagon', { k });
    // en las rondas largas se va dos veces
    this.apN = (this.apN || 0) + 1;
    if (this.apN < 2 && this.t > 65) this.apT = 30 + this.rng() * (this.t - 60);
  }
  // Uno de los sueltos aparece callado a la espalda de alguien. Avanza solo mientras nadie lo mira
  acecha() {
    // cuanto más avanza la ronda, más seguido
    const pr = this.fase === 'ronda' ? 1 - this.t / (MODOS[this.modo].dur * (this.modo === 'escondite' ? this.ids.length : 1)) : 0;
    this.aceT = (17 + this.rng() * 13) * (1 - 0.45 * Math.max(0, pr));
    const lejos = (x, z, d) => this.ids.every((p) => hyp(this.c[p].x - x, this.c[p].z - z) > d),
      // el que esté más lejos; en una sala cerrada no hace falta que esté lejísimos, basta con que no lo tengan encima
      suelto = (q) => !q.e && !q.des && !(q.hielo > 0) && !(q.vete > this.time) && !q.ace && !q.ronda && !q.zarp && !q.asa,
      b = this.bichos.find((q) => suelto(q) && lejos(q.x, q.z, 15)) || this.bichos.find((q) => suelto(q) && lejos(q.x, q.z, 7)),
      L = this.ids.filter((p) => {
        const c = this.c[p];
        return !c.fuera && c.disf == null && c.y < 0.6 && c.prot <= 0 && c.efe !== 'capa';
      });
    if (!L.length) return;
    // si todos andan ocupados persiguiendo, sale uno de más solo para acechar, y se va cuando termina
    const falta = !b && ['tiko', 'tima', 'otto', 'bruno'].find((k) => !this.bichos.some((q) => q.k === k));
    if (!b && !falta) return;
    const p = this.pick(L),
      c = this.c[p];
    for (const l of [10, 8.5, 12, 7, 6])
      for (const o of [0, 0.5, -0.5, 1, -1]) {
        const x = c.x - Math.sin(c.r + o) * l,
          z = c.z - Math.cos(c.r + o) * l;
        if (Math.abs(x) > LADO - 3 || Math.abs(z) > LADO - 3 || !libre(this.M, x, z) || !lejos(x, z, 5)) continue;
        // con las persianas bajadas, al otro lado no lo vería nadie
        if (this.lim && (Math.abs(x - this.lim[0]) > 17 || Math.abs(z - this.lim[1]) > 17)) continue;
        let q = b;
        if (!q) {
          this.suelta_bicho(falta, 1);
          this.aceT *= 2.2; // de propina, pero de tarde en tarde: si sale a todas horas deja de asustar
          q = Object.assign(this.bichos.at(-1), { extra: true, fugaz: true });
        }
        Object.assign(q, { x, z, r: Math.atan2(c.x - x, c.z - z), ace: p, des: 1.2, ruta: null, tr: 0, mir: 0, act: 0, quieta: false });
        this.emit(p, 'acecho', { k: q.k, x: r1(x), z: r1(z) });
        return;
      }
  }
  // Uno sale de la sala, aporrea la persiana más cercana a alguien desde fuera... y la revienta
  asalta(dt) {
    const a = this.asa;
    if (!a) {
      if (!ASALTOS.includes(this.modo) || !(this.M.ci >= 0) || this.t < 14 || (this.asT = (this.asT ?? 16) - dt) > 0) return;
      this.asT = 0.6;
      const b = this.bichos.find((q) => !q.e && !q.des && !(q.hielo > 0) && !(q.vete > this.time) && !q.ace && !q.ronda && !q.zarp),
        L = this.ids.filter((p) => !this.c[p].fuera);
      if (!b || !L.length) return;
      const c = this.c[this.pick(L)],
        lejos = (q) => hyp(q.x - c.x, q.z - c.z),
        // cerca de alguien, pero con sitio para apartarse
        h = this.M.huecos.filter((q) => q.i === this.M.ci && Math.max(q.w, q.d) > 5 && lejos(q) > 5).sort((u, v) => lejos(u) - lejos(v))[0];
      if (!h || hyp(b.x - c.x, b.z - c.z) < 5) return;
      const z = this.M.zonas[this.M.ci],
        nx = h.w > h.d ? 0 : Math.sign(z.x - h.x),
        nz = h.w > h.d ? Math.sign(z.z - h.z) : 0;
      Object.assign(b, { x: h.x - nx * 1.5, z: h.z - nz * 1.5, r: Math.atan2(nx, nz), asa: true, ruta: null, tr: 0, quieta: false });
      this.asa = { b, h, nx, nz, t: 0, n: 0 };
      return;
    }
    const { b, h, nx, nz } = a;
    a.t += dt;
    if (a.n < GOLPES.length && a.t >= GOLPES[a.n]) this.emit(null, 'golpea', { k: b.k, x: r1(h.x), z: r1(h.z), n: a.n++ });
    const roto = b.e || b.hielo > 0 || !this.bichos.includes(b);
    if (a.t < 5 && !roto) return;
    this.asa = null;
    this.asT = 24 + this.rng() * 16;
    Object.assign(b, { x: h.x + nx * 1.6, z: h.z + nz * 1.6, asa: false });
    if (roto) return;
    b.des = 0.7;
    // entra a por quien tenga más cerca
    const L = this.ids.filter((p) => !this.c[p].fuera && this.c[p].efe !== 'capa' && this.c[p].disf == null);
    L.sort((p, q) => hyp(this.c[p].x - b.x, this.c[p].z - b.z) - hyp(this.c[q].x - b.x, this.c[q].z - b.z));
    if (L.length) Object.assign(b, { e: 1, va: L[0], pierde: 5 });
    this.emit(null, 'revientap', { k: b.k, x: r1(h.x), z: r1(h.z), p: L[0] });
  }
  // ¿Lo tiene alguien delante de los ojos?
  visto(b, l = 24) {
    return this.ids.some((p) => {
      const c = this.c[p];
      return (
        !c.fuera &&
        hyp(c.x - b.x, c.z - b.z) < l &&
        Math.abs(dang(Math.atan2(b.x - c.x, b.z - c.z), c.r)) < 0.8 &&
        !tapado(this.M, b.x, b.z, c.x, c.z)
      );
    });
  }
  paso_acecho(b, dt) {
    const c = this.c[b.ace],
      d = c ? hyp(c.x - b.x, c.z - b.z) : 99,
      caza = () => {
        Object.assign(b, { e: 1, va: b.ace, pierde: 5, tr: 0, ace: null, quieta: false });
        this.emit(null, 'caza', { k: b.k, p: b.va, x: r1(b.x), z: r1(b.z) });
      };
    b.act += dt;
    if (!c || c.fuera || c.efe === 'capa' || c.disf != null || c.y > 2 || d > 30 || b.act > 24) return ((b.ace = null), (b.quieta = false));
    b.quieta = this.visto(b);
    if (b.quieta) {
      // si le aguantan la mirada se esfuma... o se lanza
      if ((b.mir += dt) > 2.4) {
        if (this.rng() < 0.4) return caza();
        const [x, z] = this.lim ? this.hueco(this.lim[0], this.lim[1], 17) : this.hueco(c.x, c.z, 40, 26);
        this.emit(null, 'esfuma', { k: b.k, x: r1(b.x), z: r1(b.z), p: b.ace });
        Object.assign(b, { x, z, ace: null, quieta: false, ruta: null, tr: 0, des: 3 });
      }
      return;
    }
    if (d < 2.6) return caza();
    if ((b.tr -= dt) <= 0) ((b.tr = 0.4), (b.ruta = camino(this.M, b.x, b.z, c.x, c.z)));
    this.anda(b, Math.min(5.6, 2.8 + b.act * 0.3) * dt);
  }
  anda(b, v) {
    while (v > 0 && b.ruta?.length) {
      const [x, z] = b.ruta[0],
        d = hyp(x - b.x, z - b.z);
      if (d < 0.05) {
        b.ruta.shift();
        continue;
      }
      const s = Math.min(v, d),
        a = Math.atan2(x - b.x, z - b.z),
        nx = b.x + ((x - b.x) / d) * s,
        nz = b.z + ((z - b.z) / d) * s;
      // una puerta cerrada lo para
      if (this.M.per?.some((q) => Math.abs(nx - q.x) < q.w / 2 + 0.6 && Math.abs(nz - q.z) < q.d / 2 + 0.6)) {
        b.r += dang(a, b.r) * 0.2;
        return;
      }
      b.x = nx;
      b.z = nz;
      b.r += dang(a, b.r) * Math.min(1, s * 1.4);
      v -= s;
      if (s >= d) b.ruta.shift();
    }
  }
  vuelveLuz() {
    this.ap = 0;
    for (const b of this.bichos) if (b.extra && b.e === 3) this.libera(b);
    // los de más se van cuando nadie los tiene cerca, no de golpe delante de alguien
    for (const b of this.bichos) if (b.extra) Object.assign(b, { extra: false, fugaz: true });
    this.emit(null, 'luz', {});
  }
  sueltos() {
    // en el recreo también andan sueltos
    this.suelta_bicho('bruno', 0.95);
    if (this.ids.length > 2) this.suelta_bicho('otto', 0.9);
  }
  sortea(p, di = true) {
    const c = this.c[p];
    c.hab = this.pick(HABS.filter((h) => h !== c.hab));
    c.hcd = 0;
    if (di) this.emit(p, 'habil', { k: c.hab });
  }
  queso() {
    this.cunas = Array.from({ length: 14 }, (_, i) => {
      const [x, z] = this.hueco(0, 0, 18, 5);
      return { i, x, z, on: true };
    });
  }
  avisa(txt, tono = '') {
    this.emit(null, 'txt', { txt, tono });
  }
  suma(p, n, de = null) {
    if (this.dob) n *= 2;
    this.pts[p] += n;
    this.emit(p, 'mas', { n, de });
  }
  limpia() {
    this.M.din = null;
    this.losas = null;
    this.lim = null;
    this.encierra(0);
    this.mul = {};
    this.sucia = [];
    this.bichos = [];
    this.ap = this.apT = 0;
    this.asa = null;
    this.asT = this.modo === 'chatarra' ? 5 : 12 + this.rng() * 10;
    this.dob = false;
    this.gran = [];
    this.dobles = [];
    this.d = null;
    for (const p of this.ids) Object.assign(this.c[p], { lleva: 0, efe: null, ef: 0, disf: null, caido: 0, fuera: 0, preso: null });
  }
  siguiente() {
    this.i++;
    if (this.i && this.i % 2 === 0) {
      this.cambiaMapa();
      this.emit(null, 'mapa', {});
    }
    this.modo = this.solo || this.cola.find((m, k) => k >= this.i % this.cola.length) || 'corona';
    if (!this.solo) this.modo = this.cola[this.i % this.cola.length];
    this.limpia();
    for (const p of this.ids) this.pts[p] = 0;
    this['ini_' + this.modo]();
    this.ids.forEach((p) => this.sortea(p));
    this.pon('anuncio', 6);
    this.emit(null, 'anuncio', {});
  }
  acabaRonda() {
    const M = MODOS[this.modo];
    let gan = {};
    if (M.coop) {
      const ofi = this.modo === 'oficina',
        ok = ofi ? this.d.luz > 0 : this.d.hecho >= this.d.meta,
        max = Math.max(...this.ids.map((p) => this.pts[p]));
      for (const p of this.ids) gan[p] = ok ? 3 + (this.pts[p] === max && max > 0 && this.ids.length > 1 ? 1 : 0) : 0;
      this.dicho = ofi
        ? ok
          ? `Las 6 de la mañana. Averías arregladas: ${this.d.hecho}`
          : 'Se fue la luz antes de las 6'
        : ok
          ? `¡Trituradora llena! ${this.d.hecho} de ${this.d.meta}`
          : `Faltó chatarra: ${this.d.hecho} de ${this.d.meta}`;
    } else if (this.d?.eq) {
      // por equipos: gana quien mete más, y ganan los dos
      const m = this.d.m,
        g = m[0] === m[1] ? -1 : m[0] > m[1] ? 0 : 1,
        nm = (e) =>
          this.ids
            .filter((p) => this.d.eq[p] === e)
            .map((p) => this.names[p] || 'Alguien')
            .join(' y ');
      for (const p of this.ids) gan[p] = g < 0 ? 1 : this.d.eq[p] === g ? 4 : 0;
      this.dicho = g < 0 ? `Empate a ${m[0]}` : `${this.ids.length > 2 ? 'Ganan' : 'Gana'} ${nm(g)}, ${Math.max(...m)} a ${Math.min(...m)}`;
    } else {
      const o = [...this.ids].sort((a, b) => this.pts[b] - this.pts[a]);
      for (const p of this.ids) gan[p] = this.pts[p] > 0 ? GANA[o.findIndex((q) => this.pts[q] === this.pts[p])] : 0;
      const g = o.filter((p) => this.pts[p] === this.pts[o[0]]);
      this.dicho =
        this.pts[o[0]] <= 0 ? 'Nadie ha puntuado. Qué vergüenza.' : g.length > 1 ? 'Empate' : `Gana ${this.names[o[0]] || 'alguien'}`;
    }
    for (const p of this.ids) this.estrellas[p] += gan[p];
    this.gan = gan;
    const pts = { ...this.pts };
    this.limpia();
    this.pts = pts;
    // al podio: el salón, por orden
    const o = [...this.ids].sort((a, b) => gan[b] - gan[a] || pts[b] - pts[a]);
    this.podio = o;
    this.echado = false;
    // quien empata comparte puesto y altura
    const alt = o.map((p) => PODIO[o.findIndex((q) => gan[q] === gan[p])][1]);
    this.losas = PODIO.map(([x, h], i) => ({ x, h: alt[i] ?? h, z: POD_Z, w: 1.5, d: 1.4, y: 0, c: 0, e: 0, t: 0, R: 0 }));
    this.din();
    o.forEach((p, i) => this.lleva(p, PODIO[i][0], alt[i], POD_Z, 0));
    // si ha pasado algo gordo, sitio para verlo repetido antes del podio
    this.pon('podio', this.gordo ? 13.6 : 9);
    this.gordo = false;
    this.emit(null, 'podio', {});
  }
  tick(dt) {
    this.time += dt;
    this.t -= dt;
    for (const p of this.ids) {
      const c = this.c[p];
      c.cd = Math.max(0, c.cd - dt);
      if (c.b) this.cuenta(p, 'baila', dt);
      if (!c.fuera && c.vh > 1 && c.vh < 25) this.cuenta(p, 'anda', c.vh * dt);
      c.prot = Math.max(0, c.prot - dt);
      c.hcd = Math.max(0, c.hcd - dt);
      c.pega = Math.max(0, c.pega - dt);
      if (c.gr < GRANADAS && (c.grT += dt) > 11) ((c.gr += 1), (c.grT = 0));
      if (c.ef > 0 && (c.ef -= dt) <= 0) c.efe = null;
      if (c.fuera > 0 && !c.preso && (c.fuera -= dt) <= 0) {
        c.fuera = 0;
        this.vuelve?.(p);
      }
    }
    if (this.ap > 0 && (this.ap -= dt) <= 0) this.vuelveLuz();
    // quien deja de mandar su sitio (pestaña dormida o cliente trucado) también se cae y también sale volando
    for (const p of this.ids) {
      const c = this.c[p];
      if (c.fuera || c.preso || c.disf != null || this.time - c.at < 1.5) continue;
      mueve(this.M, c, { dx: 0, dz: 0, corre: false, salta: false, lanza: false, k: 1, ks: 1 }, dt);
      if (this.lim && this.fase === 'ronda') this.dentro(c);
      c.vh = hyp(c.vx, c.vz);
      c.s = c.caido ? 4 : c.suelo ? 0 : 1;
    }
    this.contactos();
    this.recoge(dt);
    this.vuelan(dt);
    if (this.bichos.length && this.fase !== 'anuncio') this.paso_bichos(dt);
    if ((this.fase === 'libre' || this.fase === 'ronda') && (this.aceT = (this.aceT ?? 14) - dt) <= 0) this.acecha();
    if (this.fase === 'libre') {
      for (const q of this.cunas)
        if (q.on)
          for (const p of this.ids)
            if (q.on && this.junto(p, q.x, q.z, 1.3)) {
              q.on = false;
              this.pts[p]++;
              this.emit(p, 'cuna', {});
            }
      if (this.t <= 0) {
        const m = Math.max(...this.ids.map((p) => this.pts[p]));
        if (m > 0) for (const p of this.ids) if (this.pts[p] === m) this.estrellas[p]++;
        this.siguiente();
      }
    } else if (this.fase === 'anuncio') {
      if (this.t <= 0) {
        this.pon('ronda', MODOS[this.modo].dur * (this.modo === 'escondite' ? this.ids.length : 1));
        // a mitad de ronda se puede ir la luz
        this.apN = 0;
        this.apT = OSCUROS.includes(this.modo) && (this.solo || this.rng() < 0.9) ? 18 + this.rng() * (this.t - 55) : 0;
        this.emit(null, 'ya', {});
      }
    } else if (this.fase === 'ronda') {
      this['paso_' + this.modo](dt);
      this.asalta(dt);
      if (this.apT > 0 && (this.apT -= dt) <= 0) this.apagon();
      // el de propina no se esfuma delante de nadie: espera a que no lo tengan cerca
      if (this.bichos.some((b) => b.fugaz))
        this.bichos = this.bichos.filter(
          (b) => !b.fugaz || b.ace || b.e || b.des > 0 || this.ids.some((p) => Math.hypot(this.c[p].x - b.x, this.c[p].z - b.z) < 14),
        );
      if (!this.dob && this.t <= 20 && DOBLES.includes(this.modo) && !this.d.oro) {
        this.dob = true;
        this.avisa('¡Últimos 20 segundos: todo vale doble!', 'bien');
      }
      if (this.t <= 0 && this.d?.eq && this.d.m[0] === this.d.m[1] && !this.d.oro) {
        this.d.oro = true;
        this.t = 25;
        this.avisa('¡Gol de oro! Quien marque, gana', 'mal');
      }
      if (this.t <= 0 || this.d?.fin) this.acabaRonda();
    } else if (this.fase === 'podio' && this.t > 0) {
      // al último lo echan del podio
      const u = this.podio.at(-1);
      if (this.t < 5.2 && !this.echado && !this.gan[u]) {
        this.echado = true;
        this.tira(u, 1, 0.25, 7, null, 7);
      }
    } else if (this.fase === 'podio') {
      if (this.i + 1 >= this.N) return this.final();
      for (const p of this.ids) this.pts[p] = 0;
      this.queso();
      this.losas = null;
      this.M.din = null;
      this.pon('libre', 16);
      this.sueltos();
    }
  }
  final() {
    const kk = Math.max(...this.ids.map((p) => this.c[p].ko));
    if (kk > 0) for (const p of this.ids) if (this.c[p].ko === kk) this.estrellas[p] += 2;
    const o = [...this.ids].sort((a, b) => this.estrellas[b] - this.estrellas[a]),
      m = this.estrellas[o[0]],
      w = o.filter((p) => this.estrellas[p] === m);
    this.result = {
      winners: w,
      orden: o,
      premios: this.premios(),
      pts: { ...this.estrellas },
      text: w.length > 1 ? `Empate a ${m} estrellas.` : `${this.names[o[0]] || 'Alguien'} se lleva la noche con ${m} estrellas.`,
    };
  }
  // --- cuerpos ---
  junto(p, x, z, r, y = 0, h = 2.4) {
    const c = this.c[p];
    return !c.fuera && hyp(c.x - x, c.z - z) < r && Math.abs(c.y - y) < h;
  }
  k(p) {
    // cuánto corre cada cual ahora mismo
    const c = this.c[p];
    if (this.fase === 'anuncio' && this.d?.quieto) return 0;
    let k = c.efe === 'turbo' ? 1.6 : 1;
    if (c.fuera) return 0;
    if (this.fase === 'ronda') k *= this.mul?.[p] ?? 1;
    return k;
  }
  // Un empujón, un muelle o el gancho dan metros y altura de más durante un rato
  impulso(c, t) {
    if (!(c.alto > this.time)) c.pre = Math.min(40, (c.pre ?? 16) + 22);
    c.alto = this.time + t;
  }
  tira(p, x, z, f, de = null, y = 5.4, zk) {
    const c = this.c[p],
      n = hyp(x, z) || 1;
    if (c.prot > 0 || c.fuera || c.efe === 'burbuja' || c.efe === 'gigante') return false;
    c.prot = 1.1;
    c.caido = 0.85;
    c.b = 0;
    c.ult = de;
    c.ultT = this.time;
    c.libreHasta = this.time + 1.4;
    const v = { x: (x / n) * f, y, z: (z / n) * f };
    Object.assign(c, { vx: v.x, vy: v.y, vz: v.z, suelo: false, vuela: 0.5, lanza: 0 });
    this.impulso(c, 3);
    this.emit(p, 'imp', { x: r2(v.x), y, z: r2(v.z), de });
    this.emit(null, 'golpe', { p, de, zk, x: r1(c.x), y: r1(c.y), z: r1(c.z) });
    this['golpe_' + this.modo]?.(p, de);
    if (this.fase === 'ronda' && de && c.lleva && this.modo === 'reparto') this.suelta(p);
    return true;
  }
  empuja(p) {
    const c = this.c[p];
    if (c.cd > 0 || c.caido > 0 || c.fuera) return;
    if (this.fase === 'ronda' && this['golpea_' + this.modo]?.(p)) return;
    c.cd = 0.65;
    this.emit(null, 'manotazo', { p });
    let q = null,
      bd = 2.7;
    for (const o of this.others(p)) {
      const t = this.c[o],
        d = hyp(t.x - c.x, t.z - c.z);
      if (t.fuera || Math.abs(t.y - c.y) > 1.7 || d > bd) continue;
      if (d > 0.9 && Math.abs(dang(Math.atan2(t.x - c.x, t.z - c.z), c.r)) > 1.15) continue;
      q = o;
      bd = d;
    }
    if (q) {
      const t = this.c[q];
      this.tira(q, t.x - c.x || Math.sin(c.r), t.z - c.z || Math.cos(c.r), 10.5, p);
    }
  }
  contactos() {
    // quien se lanza y acierta, derriba
    for (const p of this.ids) {
      const c = this.c[p];
      // meteoro: al tocar suelo tras el salto enorme
      if (c.met && c.suelo && this.time > c.met) {
        c.met = 0;
        this.emit(null, 'pum', { p, x: r1(c.x), y: r1(c.y), z: r1(c.z), k: 'meteoro' });
        for (const b of this.bichos) if (hyp(b.x - c.x, b.z - c.z) < 6.5) this.tumba(b, p, Math.atan2(b.x - c.x, b.z - c.z), 'meteoro');
      }
      if (c.s !== 3 || c.fuera || (this.modo === 'escondite' && this.fase === 'ronda' && !this.d.fase && this.d.busca === p)) continue;
      for (const b of this.bichos) if (hyp(b.x - c.x, b.z - c.z) < 1.5 && c.y < 2 && !(b.tocado > this.time)) this.golpea(b, p, 'cuerpo');
      for (const q of this.others(p)) {
        const t = this.c[q],
          d = hyp(t.x - c.x, t.z - c.z);
        if (d < 1.25 && Math.abs(t.y - c.y) < 1.5) this.tira(q, Math.sin(c.r), Math.cos(c.r), 9.5, p, 4.6);
      }
    }
  }
  // ¿El tramo pasa por dentro de algo macizo? Dos puntos seguidos a treinta centímetros: rozar una esquina no cuenta
  muro(c, m, d) {
    if (d < 0.3 || (this.losas && c.y > 5)) return false;
    const n = Math.ceil(d / 0.3);
    let s = 0;
    for (let i = 1; i <= n; i++) {
      const u = i / n,
        q = { x: c.x + (m.x - c.x) * u, y: c.y + (m.y - c.y) * u, z: c.z + (m.z - c.z) * u };
      s = choca(this.M, q, 0.04, 1.2, 0.7) ? s + 1 : 0;
      if (s > 1) return true;
    }
    return false;
  }
  input(p, m) {
    const c = this.c[p];
    if (!c) return false;
    if (m.a === 'm') {
      if (m.k !== c.tp || ![m.x, m.y, m.z, m.r].every(Number.isFinite)) return false;
      const dt = Math.min(1, Math.max(0.02, this.time - c.at)),
        d = hyp(m.x - c.x, m.z - c.z),
        // metros ahorrados: se rellenan con el tiempo del servidor, no con cada mensaje
        pre = Math.min(
          Math.max(16, c.pre ?? 16),
          (c.pre ?? 16) + (this.time - (c.preT ?? this.time)) * (CORRE * 1.3 * Math.max(1, this.k(p)) + 1.5),
        ),
        piso = suelo(this.M, m.x, m.z, m.y + 0.3),
        libre = this.time < (c.alto || 0),
        ok =
          d <= pre &&
          (libre || m.y < Math.max(c.base ?? 0, piso) + 3.4) &&
          (libre || m.y - piso < 0.6 || m.y < (c.base ?? 0) - 1 || this.time - (c.pisa ?? this.time) < 4) &&
          Math.abs(m.x) < LADO + 1 &&
          Math.abs(m.z) < LADO + 1 &&
          m.y > -30 &&
          m.y < techo(m.x, m.z) &&
          !this.muro(c, m, d);
      c.at = c.preT = this.time;
      c.auto = false;
      c.pre = Math.max(0, pre - d);
      if (m.y - piso < 0.6) ((c.base = piso), (c.pisa = this.time));
      if (!(c.alto > this.time) && this.M.muelles.some((q) => hyp(q.x - m.x, q.z - m.z) < 2.2 && m.y - q.y < 2)) this.impulso(c, 3.5);
      if (!ok) {
        c.pre = 4;
        c.pisa = this.time;
        c.base = c.y;
        c.tp++;
        c.libreHasta = this.time + 0.5;
        return false;
      }
      c.vx += ((m.x - c.x) / dt - c.vx) * 0.6;
      c.vz += ((m.z - c.z) / dt - c.vz) * 0.6;
      c.vh = d / dt;
      c.x = m.x;
      c.y = m.y;
      c.z = m.z;
      c.r = m.r;
      c.s = Number.isInteger(m.s) && m.s >= 0 && m.s < 6 ? m.s : 0;
      c.suelo = c.s !== 1 && c.s !== 3;
      c.caido = c.s === 4 ? 0.2 : 0;
      if (c.b && c.vh > 2.5) c.b = 0;
      return false;
    }
    // la voz de verdad: el navegador solo manda lo fuerte que se habla, nunca el sonido
    if (m.a === 'h') {
      if (!Number.isFinite(m.v)) return false;
      c.habla = Math.min(1, Math.max(0, m.v));
      c.hablaT = this.time + 0.7;
      return false;
    }
    if (m.a === 'g') this.empuja(p);
    else if (m.a === 'p') this.palazo(p);
    else if (m.a === 'r') this.granada(p, Number.isFinite(m.r) ? m.r : c.r, Number.isFinite(m.i) ? m.i : 0.3);
    else if (m.a === 'u') this.usa(p, Number.isFinite(m.r) ? m.r : c.r, Number.isFinite(m.i) ? m.i : 0.3);
    else if (m.a === 'b' && Number.isInteger(m.n) && m.n >= 0 && m.n < 20) {
      if (c.disf == null) {
        c.b = m.n;
        c.bt = r2(this.time);
      }
    }
    return false;
  }
  // --- cajas sorpresa ---
  recoge(dt) {
    for (const k of this.cajas) {
      if (k.t > 0) {
        k.t -= dt;
        continue;
      }
      if (this.fase === 'podio') continue;
      for (const p of this.ids)
        if (this.junto(p, k.x, k.z, 1.35)) {
          k.t = 11;
          this.c[p].gr = GRANADAS;
          this.sortea(p);
          break;
        }
    }
    this.sucia = this.sucia.filter((q) => (q.t -= dt) > 0);
    for (const q of this.sucia)
      for (const p of this.ids)
        if ((p !== q.de || q.t < 13) && this.junto(p, q.x, q.z, 1.3, q.y, 0.5)) {
          const c = this.c[p];
          if (this.tira(p, c.vx || Math.sin(c.r), c.vz || Math.cos(c.r), 9, q.de === p ? null : q.de, 3.4)) q.t = 0;
        }
  }
  // --- habilidades ---
  usa(p, r = this.c[p].r, inc = 0.3) {
    const c = this.c[p],
      k = c.hab;
    if (!k || c.hcd > 0 || c.fuera || c.disf != null || c.caido > 0 || this.fase === 'anuncio') return;
    c.hcd = HAB[k].cd;
    if (!['capa', 'burbuja', 'doble', 'queso'].includes(k)) c.ruido = this.time + 1.5; // las ruidosas se oyen
    if (HAB[k].d && k !== 'doble' && k !== 'reloj') ((c.efe = k), (c.ef = HAB[k].d));
    const x0 = r1(c.x),
      y0 = r1(c.y),
      z0 = r1(c.z);
    if (k === 'salto') {
      // el sitio libre más lejano en esa dirección
      let q = [c.x, c.z];
      for (let d = 13; d > 1; d -= 0.75) {
        const x = c.x + Math.sin(r) * d,
          z = c.z + Math.cos(r) * d,
          b = { x, y: suelo(this.M, x, z, c.y + 1), z };
        if (Math.abs(x) > LADO - 1 || Math.abs(z) > LADO - 1 || aparte(this.M, x, z)) continue;
        if (this.lim && hyp(x - this.lim[0], z - this.lim[1]) > this.lim[2]) continue;
        choca(this.M, b, 0.45, 1.7);
        if (hyp(b.x - x, b.z - z) < 0.05 && (!this.losas || !this.M.din || c.y < 5 || b.y > 5)) {
          q = [x, z];
          break;
        }
      }
      this.lleva(p, q[0], suelo(this.M, q[0], q[1], c.y + 1) + 0.05, q[1], r);
    } else if (k === 'meteoro') {
      c.met = this.time + 0.5;
      this.lanzado(p, c.vx * 1.1, 17, c.vz * 1.1);
    } else if (k === 'gancho') {
      const u = Math.max(0.12, Math.min(1.1, inc + 0.25));
      this.lanzado(p, Math.sin(r) * 21 * Math.cos(u), 6 + 11 * Math.sin(u), Math.cos(r) * 21 * Math.cos(u));
    } else if (k === 'doble') this.dobles.push({ p, x: c.x, y: c.y, z: c.z, r: c.r, t: HAB.doble.d, b: 1 + Math.floor(this.rng() * 12) });
    else if (k === 'reloj') {
      for (const b of this.bichos) if (b.e !== 4) ((b.hielo = HAB.reloj.d), b.e === 3 && this.libera(b));
    } else if (k === 'queso')
      for (let i = 0; i < 4; i++)
        this.sucia.push({
          x: c.x - Math.sin(c.r) * (1.6 + i * 1.7),
          z: c.z - Math.cos(c.r) * (1.6 + i * 1.7),
          y: c.y,
          t: 15 + i * 0.1,
          de: p,
        });
    this.emit(null, 'usa', { p, k, x: x0, y: y0, z: z0, a: r1(c.x), b: r1(c.y), c: r1(c.z) });
  }
  lanzado(p, x, y, z) {
    const c = this.c[p];
    c.libreHasta = this.time + 2.5;
    c.b = 0;
    Object.assign(c, { vx: x, vy: y, vz: z, suelo: false, vuela: 0.6 });
    this.impulso(this.c[p], 4);
    this.emit(p, 'brinco', { x: r1(x), y: r1(y), z: r1(z) });
  }
  // --- bate y granadas: solo hacen daño a los animatrónicos ---
  palazo(p) {
    const c = this.c[p];
    if (c.fuera > 20) return this.fantasma(p);
    if (c.pega > 0 || c.caido > 0 || c.fuera) return;
    if (c.disf != null) return this.empuja(p);
    if (this.modo === 'escondite' && this.fase === 'ronda' && this.d.busca === p && !this.d.fase) return;
    if (this.modo === 'escondite' && this.fase === 'ronda' && this.d.busca === p) this.golpea_escondite(p);
    if (this.modo === 'bolazo' && this.fase === 'ronda') this.golpea_bolazo(p);
    c.pega = 0.62;
    c.b = 0;
    this.emit(null, 'palo', { p });
    const gig = c.efe === 'gigante',
      al = gig ? 5 : 3.1;
    for (const b of this.bichos) {
      const d = hyp(b.x - c.x, b.z - c.z),
        a = Math.atan2(b.x - c.x, b.z - c.z);
      if (b.e === 4 || d > al || c.y > 2.6 || (d > 1 && Math.abs(dang(a, c.r)) > 1.15)) continue;
      this.golpea(b, p, gig ? 'gigante' : 'palo');
    }
    if (this.modo === 'muneca' && this.fase === 'ronda') this.palazo_muneca(p);
  }
  // Por la espalda cae a la primera; de frente hacen falta tres
  golpea(b, p, con) {
    const c = this.c[p],
      a = Math.atan2(b.x - c.x, b.z - c.z),
      espalda = Math.abs(dang(a, b.r)) < 1.25;
    if (b.e === 4) return;
    b.tocado = this.time + 0.8;
    b.vida -= con === 'granada' ? 2 : 1;
    if (con === 'gigante' || (espalda && con === 'palo') || b.hielo > 0 || b.vida <= 0)
      return this.tumba(b, p, a, con === 'palo' && espalda ? 'espalda' : con);
    // un golpe de rescate lo espanta; cualquier otro lo encara
    if (b.e === 3) this.libera(b, p);
    else b.vete = 0;
    b.ronda = b.zarp = null;
    b.e = 2;
    b.t = 0.75;
    b.dir = a;
    b.va = p;
    this.emit(null, 'toca', { p, k: b.k, n: b.vida, x: r1(b.x), z: r1(b.z), a: r2(a) });
  }
  tumba(b, p, a, con) {
    if (b.e === 4) return;
    if (b.e === 3) this.libera(b, p);
    const c = this.c[p];
    b.e = 4;
    b.t = 6.5; // la caída, el deslizamiento y la puesta en pie (bichos.js) cuentan con este tiempo
    b.fv = con === 'granada' || con === 'gigante' ? 12 : con === 'espalda' ? 10 : 8;
    b.dir = a;
    b.hielo = 0;
    b.ronda = b.zarp = null;
    b.ruta = null;
    b.va = null;
    c.ko++;
    c.hcd *= 0.5; // tumbar a uno solo adelanta la habilidad: no sale gratis
    this.emit(null, 'tumba', { p, k: b.k, con, x: r1(b.x), z: r1(b.z), a: r2(a), n: c.ko });
    if (this.fase === 'ronda' && ['reparto', 'corona', 'chatarra'].includes(this.modo) && this.modo !== 'chatarra') this.suma(p, 2);
  }
  libera(b, p = null) {
    const q = b.va,
      t = this.c[q];
    b.e = 2;
    b.t = 1.2;
    if (t?.preso) {
      t.preso = null;
      t.fuera = 0;
      this.lleva(q, t.x, 0, t.z, t.r);
      t.prot = 3;
      this.seVa(b, 7); // suelta a su presa y no vuelve a por ella
      b.e = 2;
      this.emit(null, 'libre', { p: q, de: p, x: r1(t.x), z: r1(t.z) });
    }
  }
  granada(p, r, i) {
    const c = this.c[p];
    if (c.gr <= 0 || c.fuera || c.disf != null || c.caido > 0 || this.fase === 'anuncio' || c.cg > this.time) return;
    c.gr--;
    c.cg = this.time + 0.4;
    i = Math.max(-0.3, Math.min(1.2, i));
    c.b = 0;
    this.gran.push({
      i: (this.ng = (this.ng || 0) + 1),
      p,
      x: c.x + Math.sin(r) * 0.6,
      y: c.y + 1.7,
      z: c.z + Math.cos(r) * 0.6,
      vx: Math.sin(r) * 17 * Math.cos(i) + c.vx * 0.3,
      vz: Math.cos(r) * 17 * Math.cos(i) + c.vz * 0.3,
      vy: 4 + 15 * Math.sin(i),
      t: 1.7,
    });
    this.emit(null, 'tiraG', { p });
  }
  vuelan(dt) {
    for (const g of this.gran) {
      g.t -= dt;
      g.vy -= 20 * dt;
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      g.z += g.vz * dt;
      const b = { x: g.x, y: g.y, z: g.z, suelo: false },
        n = choca(this.M, b, 0.18, 0.2);
      if (n) {
        const v = g.vx * n[0] + g.vz * n[1];
        if (v < 0) ((g.vx -= 1.5 * v * n[0]), (g.vz -= 1.5 * v * n[1]));
        g.x = b.x;
        g.z = b.z;
      }
      const te = techo(g.x, g.z) - 0.2;
      if (g.y > te) ((g.y = te), (g.vy = -Math.abs(g.vy) * 0.4));
      const s = suelo(this.M, g.x, g.z, g.y, 0.05) + 0.15;
      if (g.y < s) ((g.y = s), (g.vy = Math.abs(g.vy) * 0.42), (g.vx *= 0.62), (g.vz *= 0.62));
      if (this.bichos.some((q) => q.e !== 4 && hyp(q.x - g.x, q.z - g.z) < 1 && g.y < 2.4)) g.t = 0;
      if (g.t <= 0) {
        this.emit(null, 'pum', { p: g.p, x: r1(g.x), y: r1(g.y), z: r1(g.z), k: 'granada' });
        for (const q of this.bichos)
          if (hyp(q.x - g.x, q.z - g.z) < 5.2 && g.y < 5) {
            const a = Math.atan2(q.x - g.x, q.z - g.z);
            q.vida -= 2;
            if (q.vida <= 0 || hyp(q.x - g.x, q.z - g.z) < 2.6) this.tumba(q, g.p, a, 'granada');
            else if (q.e !== 4) {
              if (q.e === 3) this.libera(q, g.p);
              ((q.e = 2), (q.t = 1), (q.dir = a), (q.va = g.p));
            }
          }
      }
    }
    this.gran = this.gran.filter((g) => g.t > 0);
    for (const d of this.dobles) {
      d.t -= dt;
      if (d.t <= 0) {
        this.emit(null, 'pum', { p: d.p, x: r1(d.x), y: r1(d.y), z: r1(d.z), k: 'doble' });
        for (const b of this.bichos) if (hyp(b.x - d.x, b.z - d.z) < 4) this.tumba(b, d.p, Math.atan2(b.x - d.x, b.z - d.z), 'doble');
      }
    }
    this.dobles = this.dobles.filter((d) => d.t > 0);
  }
  humano(p) {
    const c = this.c[p];
    return !c.auto && c.at > 0 && this.time - c.at < 3;
  }

  // ==================== los juegos ====================
  // --- reparto ---
  ini_reparto() {
    this.d = { suelo: [], casas: [], nh: 0 };
    this.casa();
    if (this.ids.length > 2) this.casa();
    this.suelta_bicho('bruno', 1);
    this.aPlaza();
  }
  casa() {
    const u = this.d.casas,
      b = this.pick(this.M.buzones.filter((q) => !u.some((c) => hyp(c.x - q.x, c.z - q.z) < 8) && q.k === 'pizzeria'));
    u.push({ x: b.x, z: b.z, y: b.y, n: ++this.d.nh });
  }
  suelta(p) {
    const c = this.c[p];
    for (let i = 0; i < c.lleva; i++) {
      const a = this.rng() * TAU;
      this.d.suelo.push({ x: c.x + Math.cos(a) * 1.8, z: c.z + Math.sin(a) * 1.8, y: suelo(this.M, c.x, c.z, c.y), t: 14, e: 0.7 });
    }
    c.lleva = 0;
  }
  paso_reparto(dt) {
    const d = this.d;
    d.suelo = d.suelo.filter((q) => ((q.e -= dt), (q.t -= dt) > 0));
    for (const p of this.ids) {
      const c = this.c[p];
      if (c.lleva < 3) {
        if (!(c.horno > this.time) && this.junto(p, 5.4, -1.9, 2.1, 0, 1.6)) {
          c.lleva++;
          c.horno = this.time + 0.45;
          this.emit(p, 'coge', {});
        }
        const q = d.suelo.find((q) => q.e <= 0 && this.junto(p, q.x, q.z, 1.2, q.y, 1.5));
        if (q) {
          d.suelo.splice(d.suelo.indexOf(q), 1);
          c.lleva++;
          this.emit(p, 'coge', {});
        }
      }
      const k = d.casas.find((q) => this.junto(p, q.x, q.z, 2.3, q.y, 2));
      if (k && c.lleva) {
        this.suma(p, c.lleva * 2 + (c.lleva === 3 ? 1 : 0));
        this.emit(null, 'entrega', { p, n: c.lleva, x: k.x, z: k.z });
        c.lleva = 0;
        d.casas.splice(d.casas.indexOf(k), 1);
        this.casa();
      }
      this.mul[p] = 1 - c.lleva * 0.045;
    }
  }
  // --- careta ---
  ini_careta() {
    this.sala();
    this.reparte();
    this.suelta_bicho(this.pick(['tima', 'otto']), 0.95);
    this.d = { quien: null, t: 0, paso: 0 };
    this.nueva_careta();
  }
  reparte(r = 14) {
    // cada cual a un hueco dentro del límite
    for (const p of this.ids) {
      const [x, z] = this.hueco(this.lim[0], this.lim[1], Math.min(r, this.lim[2] - 3));
      this.lleva(p, x, 0, z, this.rng() * TAU);
    }
  }
  nueva_careta() {
    const min = Math.min(...this.ids.map((p) => this.pts[p])),
      a = this.ids.filter((p) => p !== this.d.quien || this.ids.length < 2);
    this.d.quien = this.pick(a.length ? a : this.ids);
    void min;
    this.d.t = this.d.T = this.between(13, 21);
    this.d.paso = 1.2;
  }
  paso_careta(dt) {
    const d = this.d,
      c = this.c[d.quien];
    d.t -= dt;
    d.paso -= dt;
    for (const p of this.ids) this.mul[p] = p === d.quien ? 1.14 : 1;
    if (d.paso <= 0)
      for (const q of this.others(d.quien)) {
        const t = this.c[q];
        if (hyp(t.x - c.x, t.z - c.z) < 1.55 && Math.abs(t.y - c.y) < 1.8) {
          this.pasa(q);
          break;
        }
      }
    if (d.t <= 0) {
      const p = d.quien;
      for (const q of this.others(p)) this.suma(q, 1);
      this.emit(null, 'revienta', { p, x: r1(c.x), y: r1(c.y), z: r1(c.z) });
      c.prot = 0;
      this.tira(p, this.rng() - 0.5, this.rng() - 0.5, 7, null, 13);
      this.nueva_careta();
    }
  }
  pasa(q) {
    const de = this.d.quien;
    this.d.quien = q;
    this.d.paso = 0.9;
    this.emit(null, 'pasa', { p: q, de });
  }
  golpe_careta(p, de) {
    if (this.fase === 'ronda' && de && de === this.d.quien) this.pasa(p);
  }
  // --- trastos vivos ---
  ini_escondite() {
    this.sala(['bolas']);
    this.d = { busca: this.ids[this.i % this.ids.length], n: 0, t: 8, fase: 0, vistos: [] };
    this.suelta_bicho('tiko', 0.85);
    this.turno();
  }
  turno() {
    const d = this.d;
    d.fase = 0;
    d.t = 8;
    d.car = 0;
    d.olf = 0;
    d.lu = Array.from({ length: 11 }, () => this.hueco(this.lim[0], this.lim[1], 15, 2).map(r1));
    d.vistos = [];
    d.pita = 8;
    d.base = 0;
    this.reparte(16);
    for (const p of this.ids) this.c[p].disf = p === d.busca ? null : Math.floor(this.rng() * DISFRAZ.length);
    this.emit(null, 'turno', { p: d.busca });
  }
  paso_escondite(dt) {
    const d = this.d,
      e = this.others(d.busca);
    d.t -= dt;
    for (const p of this.ids) this.mul[p] = p === d.busca ? (d.fase ? 1.12 : 1.2) : 0.92;
    if (!d.fase) {
      // mientras los demás se esconden, quien busca corre a por luciérnagas (no ve a nadie)
      d.lu = d.lu.filter(([x, z]) => {
        if (!this.junto(d.busca, x, z, 1.5)) return true;
        d.car = Math.min(6, d.car + 1);
        this.emit(d.busca, 'luci', { x, z, n: d.car });
        return false;
      });
      if (d.t <= 0) {
        d.fase = 1;
        d.t = 28;
        d.olf = d.car >= 6 ? 3.4 : 0;
        this.lleva(d.busca, ...this.centro(), 0);
        this.emit(null, 'busca', {});
      }
      return;
    }
    // premio por golpear a ciegas: durante unos segundos se oye y se ve a quien esté más cerca
    if (d.olf > 0) {
      const a = d.olf;
      d.olf -= dt;
      if (Math.floor(a) !== Math.floor(d.olf)) {
        const b = this.c[d.busca],
          h = (p) => hyp(this.c[p].x - b.x, this.c[p].z - b.z),
          o = e.filter((p) => !d.vistos.includes(p)).sort((x, y) => h(x) - h(y))[0];
        if (o) this.emit(d.busca, 'olfato', { x: r1(this.c[o].x), z: r1(this.c[o].z) });
      }
    }
    d.base += dt;
    if (d.base > 7) {
      d.base = 0;
      for (const p of e) if (!d.vistos.includes(p)) this.suma(p, 1);
    }
    d.pita -= dt;
    if (d.pita <= 0) {
      d.pita = 6;
      for (const p of e) if (!d.vistos.includes(p)) this.emit(null, 'pita', { p, x: r1(this.c[p].x), y: 0.5, z: r1(this.c[p].z) });
    }
    if (d.t <= 0 || d.vistos.length === e.length) {
      d.n++;
      if (d.n >= this.ids.length) return (d.fin = true);
      d.busca = this.ids[(this.ids.indexOf(d.busca) + 1) % this.ids.length];
      this.turno();
    }
  }
  centro() {
    const [x, z] = libre(this.M, this.lim[0], this.lim[1]) ? this.lim : this.hueco(this.lim[0], this.lim[1], 5);
    return [x, 0, z];
  }
  golpea_escondite(p) {
    const d = this.d,
      c = this.c[p];
    if (p !== d.busca) {
      if (d.vistos.includes(p)) return false;
      c.disf = (c.disf + 1) % DISFRAZ.length;
      c.cd = 0.25;
      return true;
    }
    if (!d.fase) return true;
    c.cd = 0.7;
    this.emit(null, 'manotazo', { p });
    const q = this.others(p).find((o) => {
      const t = this.c[o],
        a = hyp(t.x - c.x, t.z - c.z);
      return (
        !d.vistos.includes(o) && a < 2.9 && Math.abs(t.y - c.y) < 2 && (a < 1 || Math.abs(dang(Math.atan2(t.x - c.x, t.z - c.z), c.r)) < 1)
      );
    });
    if (q) {
      d.vistos.push(q);
      this.c[q].disf = null;
      this.suma(p, 2);
      this.tira(q, this.c[q].x - c.x, this.c[q].z - c.z, 9, p, 7);
      this.emit(null, 'pillado', { p: q, de: p });
    } else c.cd = 1.1;
    return true;
  }
  // --- chatarra ---
  ini_chatarra() {
    const n = this.ids.length;
    this.d = { hecho: 0, meta: 5 + n * 3 + (this.dif > 3 ? 2 : 0), cosas: [], cam: [0, 0] };
    const z = this.sala(['bolas']);
    this.d.cam = this.hueco(z.x, z.z, 12, 4).map(r1);
    for (let i = 0; i < 10 + n * 3; i++) {
      const [x, y] = this.hueco(z.x, z.z, 17),
        g = i % 4 === 0;
      this.d.cosas.push({ i, x, z: y, g, k: g ? i % 3 : i % 5, de: null });
    }
    this.suelta_bicho('tima', 1.06);
    if (n > 2) this.suelta_bicho('otto', 0.92);
    this.reparte(9);
  }
  paso_chatarra(dt) {
    const d = this.d;
    for (const q of d.cosas) {
      if (q.de) {
        const c = this.c[q.de];
        q.x = c.x;
        q.z = c.z;
        if (c.caido > 0.3 || c.fuera) {
          q.de = null;
          c.lleva = 0;
          q.e = this.time + 0.8;
        } else if (hyp(c.x - d.cam[0], c.z - d.cam[1]) < 3.6 && c.y < 2) {
          const v = q.g ? 3 : 1;
          d.hecho += v;
          this.suma(q.de, v);
          if (q.g) for (const o of this.others(q.de)) if (hyp(this.c[o].x - c.x, this.c[o].z - c.z) < 4.5) this.suma(o, 1);
          this.emit(null, 'carga', { p: q.de, n: v });
          c.lleva = 0;
          q.fuera = true;
          if (d.hecho >= d.meta) d.fin = true;
        }
      } else if (!(q.e > this.time)) {
        const p = this.ids.find((p) => !this.c[p].lleva && !this.c[p].caido && this.junto(p, q.x, q.z, 1.35, 0, 1.6));
        if (p) {
          q.de = p;
          this.c[p].lleva = q.g ? 2 : 1;
          this.emit(p, 'coge', { g: q.g });
        }
      }
    }
    d.cosas = d.cosas.filter((q) => !q.fuera);
    if (d.cosas.length < 6) {
      const [x, y] = this.hueco(this.lim[0], this.lim[1], 17);
      this.d.cosas.push({ i: Math.floor(this.time * 100), x, z: y, g: false, k: Math.floor(this.rng() * 5), de: null });
    }
    for (const p of this.ids) {
      const l = this.c[p].lleva;
      this.mul[p] =
        l === 2 ? (this.others(p).some((o) => hyp(this.c[o].x - this.c[p].x, this.c[o].z - this.c[p].z) < 3.4) ? 1 : 0.55) : l ? 0.92 : 1;
    }
  }
  // --- plataformas ---
  plataforma(R, capas) {
    const L = [],
      n = Math.ceil(R / LOSA);
    capas.forEach((y, c) => {
      for (let i = -n; i <= n; i++)
        for (let j = -n; j <= n; j++)
          if (hyp(i, j) * LOSA <= R)
            L.push({ x: i * LOSA, z: j * LOSA, w: LOSA - 0.06, d: LOSA - 0.06, h: 0.4, y: y - 0.4, c, e: 0, t: 0, R: hyp(i, j) * LOSA });
    });
    this.losas = L;
    this.pisos = capas;
    this.din();
    this.ids.forEach((p, i) => {
      const a = (i / this.ids.length) * TAU,
        l = this.losa(Math.cos(a) * R * 0.6, Math.sin(a) * R * 0.6, 0);
      this.lleva(p, l.x, capas[0], l.z, a + Math.PI);
    });
    return L;
  }
  din() {
    this.M.din = this.losas.filter((l) => l.e < 2);
  }
  losa(x, z, c) {
    let b = null,
      bd = 1e9;
    for (const l of this.losas) {
      if (l.c !== c || l.e) continue;
      const d = hyp(l.x - x, l.z - z);
      if (d < bd) {
        bd = d;
        b = l;
      }
    }
    return b;
  }
  caidas(y) {
    for (const p of this.ids) {
      const c = this.c[p];
      if (c.fuera || c.y > y) continue;
      const de = c.ult && this.time - c.ultT < 4 ? c.ult : null;
      const n = --this.d.vid[p];
      this.emit(null, 'cae', { p, de, n, x: r1(c.x), y: r1(c.y), z: r1(c.z) });
      c.fuera = n > 0 ? 1.6 : 999;
      c.ult = null;
      if (n <= 0) this.d.out.push(p);
    }
    this.vidas();
  }
  // Tres vidas cada uno; quien antes las pierde queda peor
  vidas() {
    const { vid, out } = this.d,
      N = this.ids.length;
    for (const p of this.ids) this.pts[p] = vid[p] > 0 ? N + vid[p] : out.indexOf(p) + 1;
    if (out.length >= N - 1) this.d.fin = true;
  }
  // Quien se queda sin vidas rompe baldosas cerca de quien aguanta
  fantasma(p) {
    const c = this.c[p];
    if (c.pega > 0 || this.fase !== 'ronda' || !['suelo', 'molinillo'].includes(this.modo)) return;
    const v = this.others(p).filter((o) => !this.c[o].fuera);
    if (!v.length) return;
    const o = this.c[this.pick(v)],
      L = this.losas.filter((l) => {
        const h = hyp(l.x - o.x, l.z - o.z);
        return !l.e && Math.abs(l.y - o.y + 0.4) < 2 && h > 1.3 && h < 4.8;
      });
    if (!L.length) return;
    const l = this.pick(L);
    l.e = 1;
    l.t = 1;
    c.pega = 3;
    this.emit(null, 'fantasma', { p, x: r1(l.x), y: r1(l.y + 0.5), z: r1(l.z) });
  }
  conVidas() {
    this.d.vid = Object.fromEntries(this.ids.map((p) => [p, 3]));
    this.d.out = [];
    this.vidas();
  }
  vuelve(p) {
    if (!this.losas || !this.M.din || !['suelo', 'molinillo'].includes(this.modo)) return;
    this.sortea(p);
    const a = this.rng() * TAU,
      l = this.losa(Math.cos(a) * 3, Math.sin(a) * 3, 0);
    if (l) this.lleva(p, l.x, this.pisos[0] + 1.6, l.z, a);
    this.c[p].prot = 1.5;
  }
  ini_suelo() {
    this.plataforma(9.4, [17, 12]);
    this.d = { quieto: true };
    this.conVidas();
  }
  paso_suelo(dt) {
    let cambia = false;
    for (const l of this.losas) {
      if (l.e === 1 && (l.t -= dt) <= 0) ((l.e = 2), (l.t = 6.5), (cambia = true));
      else if (l.e === 2 && (l.t -= dt) <= 0) ((l.e = 0), (cambia = true));
      else if (l.e === 0)
        for (const p of this.ids) {
          const c = this.c[p];
          if (
            c.suelo &&
            !c.fuera &&
            Math.abs(c.y - l.y - 0.4) < 0.3 &&
            Math.abs(c.x - l.x) < l.w / 2 + 0.1 &&
            Math.abs(c.z - l.z) < l.d / 2 + 0.1
          ) {
            l.e = 1;
            l.t = 0.95 - Math.min(0.35, (MODOS.suelo.dur - this.t) / 240);
            break;
          }
        }
    }
    if (cambia) this.din();
    this.caidas(9);
  }
  ini_molinillo() {
    this.plataforma(9.4, [15]);
    this.d = { quieto: true, a: 0, w: 0, a2: Math.PI / 2, w2: 0 };
    this.conVidas();
  }
  paso_molinillo(dt) {
    const d = this.d,
      e = MODOS.molinillo.dur - this.t;
    d.w = 0.85 + Math.min(1.7, e * 0.021);
    d.w2 = e > 34 ? -(0.7 + Math.min(1.1, (e - 34) * 0.02)) : 0;
    d.a = (d.a + d.w * dt) % TAU;
    d.a2 = (d.a2 + d.w2 * dt) % TAU;
    let cambia = false;
    for (const l of this.losas) {
      const lim = e > 58 ? 5.2 : e > 38 ? 7.4 : 99;
      if (!l.e && l.R > lim) ((l.e = 1), (l.t = 0.6 + this.rng() * 2.2));
      else if (l.e === 1 && (l.t -= dt) <= 0) ((l.e = 2), (cambia = true));
    }
    if (cambia) this.din();
    for (const p of this.ids) {
      const c = this.c[p];
      if (c.fuera || c.y > 15.62 || c.y < 14) continue;
      const r = hyp(c.x, c.z),
        a = Math.atan2(c.x, c.z);
      if (r < 0.9 || r > 9.6) continue;
      for (const [b, w] of [
        [d.a, d.w],
        [d.a2, d.w2],
      ]) {
        if (!w) continue;
        for (const o of [0, Math.PI]) {
          const q = dang(a, b + o);
          if (Math.abs(q) * r < 0.42 + Math.abs(w) * r * dt) {
            const s = Math.sign(w),
              u = c.ult,
              ut = c.ultT;
            if (this.tira(p, Math.cos(a) * s + Math.sin(a) * 0.7, -Math.sin(a) * s + Math.cos(a) * 0.7, 9.5 + Math.abs(w) * 2, null, 6))
              ((c.ult = u), (c.ultT = ut));
          }
        }
      }
    }
    this.caidas(11);
  }
  // --- carrera ---
  ini_carrera() {
    this.encierra('p');
    // la vuelta a los pasillos, por el anillo de fuera y en un sentido o en el otro
    const s = this.rng() < 0.5 ? 1 : -1,
      F = 65.4,
      arcos = [
        [22, 22],
        [F, 22],
        [F, -22],
        [22, -22],
        [-22, -22],
        [-F, -22],
        [-F, 22],
        [-22, 22],
        [0, 22],
      ].map(([x, z]) => [x * s, z]);
    // cajas atravesadas, siempre con sitio por un lado
    const L = [];
    for (const v of [-22, 22])
      for (const w of [-44, 0, 44])
        for (const f of [0, 1]) {
          if (!f && v === 22 && !w) continue;
          const o = this.pick([-1.7, 1.7]);
          L.push({ x: f ? v + o : w + 9, z: f ? w + 9 : v + o, w: f ? 2.6 : 1, d: f ? 1 : 2.6, h: 1.05, y: 0, c: 0, e: 0 });
        }
    this.losas = L;
    this.M.din = L;
    for (const k of ['bruno', 'tima', 'otto']) this.suelta_bicho(k, 0.95);
    this.d = { arcos, va: Object.fromEntries(this.ids.map((p) => [p, 0])), fin1: 0, n: 0, quieto: true };
    this.ids.forEach((p, i) => this.lleva(p, -3 + i * 2, 0, 20.8 + (i % 2) * 1.6, (s * Math.PI) / 2));
  }
  paso_carrera(dt) {
    const d = this.d;
    for (const p of this.ids) {
      const a = d.arcos[d.va[p]];
      if (!a) continue;
      if (hyp(this.c[p].x - a[0], this.c[p].z - a[1]) < 2.8) {
        d.va[p]++;
        this.pts[p]++;
        this.emit(p, 'arco', { n: d.va[p] });
        if (d.va[p] === d.arcos.length) {
          this.suma(p, 10 - d.n * 3);
          d.n++;
          this.emit(null, 'meta', { p, n: d.n });
          if (d.n === 1) this.t = Math.min(this.t, 25);
          if (d.n >= Math.max(1, this.ids.length - (this.ids.length > 2 ? 1 : 0))) this.t = Math.min(this.t, 1.5);
        }
      }
    }
    // a quien va detrás le empuja el viento
    const m = Math.max(...this.ids.map((p) => d.va[p]));
    for (const p of this.ids) this.mul[p] = 1 + Math.min(0.12, (m - d.va[p]) * 0.05);
    void dt;
  }
  // --- corona ---
  ini_corona() {
    this.sala();
    this.reparte(15);
    this.suelta_bicho('bruno', 1);
    if (this.ids.length > 2) this.suelta_bicho('tiko', 0.9);
    const [x, y] = this.hueco(this.lim[0], this.lim[1], 6);
    this.d = { de: null, x, z: y, y: 0, t: 0, e: 0 };
  }
  paso_corona(dt) {
    const d = this.d;
    d.e = Math.max(0, d.e - dt);
    for (const p of this.ids) this.mul[p] = p === d.de ? 0.95 : 1;
    if (d.de) {
      const c = this.c[d.de];
      [d.x, d.y, d.z] = [c.x, c.y, c.z];
      d.t += dt;
      if (d.t >= 1) {
        d.t -= 1;
        this.pts[d.de]++;
        this.emit(d.de, 'tic', {});
      }
    } else if (d.e <= 0) {
      const p = this.ids.find((p) => !this.c[p].caido && this.junto(p, d.x, d.z, 1.4, d.y, 2));
      if (p) {
        d.de = p;
        d.t = 0;
        this.emit(null, 'corona', { p });
      }
    }
  }
  golpe_corona(p, de) {
    const d = this.d;
    if (this.fase !== 'ronda' || d.de !== p) return;
    if (de) {
      d.de = de;
      d.t = 0;
      this.emit(null, 'corona', { p: de, de: p });
    } else {
      d.de = null;
      d.e = 0.6;
      d.y = suelo(this.M, d.x, d.z, d.y);
    }
  }
  // --- que no te vea ---
  ini_muneca() {
    const eje = this.rng() < 0.5 ? 'x' : 'z',
      lado = this.rng() < 0.5 ? -22 : 22;
    this.d = { eje, lado, mira: 0, t: 3, sal: -38, met: 34, quieto: true };
    this.encierra('p');
    this.ids.forEach((p) => this.salida(p));
    this.cajasPista();
  }
  cajasPista() {
    // obstáculos para cubrirse o tropezar
    const d = this.d,
      L = [];
    for (let v = -28; v < 28; v += 9) {
      const o = this.between(-1.9, 1.9),
        w = 1.9,
        b = d.eje === 'x' ? { x: v, z: d.lado + o } : { x: d.lado + o, z: v };
      L.push({ ...b, w: d.eje === 'x' ? 1 : w, d: d.eje === 'x' ? w : 1, h: 1.05, y: 0, c: 0, e: 0 });
    }
    this.losas = L;
    this.M.din = L;
  }
  salida(p) {
    const d = this.d,
      o = (this.ids.indexOf(p) - (this.ids.length - 1) / 2) * 1.4;
    if (d.eje === 'x') this.lleva(p, d.sal, 0, d.lado + o, Math.PI / 2);
    else this.lleva(p, d.lado + o, 0, d.sal, 0);
  }
  palazo_muneca(p) {
    const d = this.d,
      c = this.c[p];
    if ((d.eje === 'x' ? c.x : c.z) < d.met - 5.5 || d.k > this.time) return;
    d.k = this.time + 3;
    d.mira = 0;
    d.t = 3.4;
    this.suma(p, 5);
    c.ko++;
    this.emit(null, 'tumba', { p, k: 'muneca', con: 'espalda', x: r1(c.x), z: r1(c.z), a: r2(c.r), n: c.ko });
    this.emit(null, 'llega', { p });
    c.sale = this.time + 1.3;
  }
  paso_muneca(dt) {
    const d = this.d,
      e = MODOS.muneca.dur - this.t;
    d.t -= dt;
    if (d.t <= 0) {
      d.mira = (d.mira + 1) % 3; // 0 canta, 1 se está girando, 2 mira
      d.t = d.mira === 0 ? this.between(1.5, Math.max(2.2, 4.2 - e * 0.02)) : d.mira === 1 ? 0.42 : this.between(1.3, 2.6);
      this.emit(null, 'mira', { m: d.mira });
      if (d.mira === 2) for (const p of this.ids) this.c[p].ojo = null;
    }
    for (const p of this.ids) {
      const c = this.c[p],
        v = d.eje === 'x' ? c.x : c.z,
        w = (d.eje === 'x' ? c.z : c.x) - d.lado;
      if (Math.abs(w) > 7 || v < d.sal - 6 || v > d.met + 7) this.salida(p);
      if (d.mira === 2 && v > d.sal + 2) {
        if (!c.ojo) c.ojo = [c.x, c.z, this.time];
        else if (this.time - c.ojo[2] > 0.2 && hyp(c.x - c.ojo[0], c.z - c.ojo[1]) > 0.34) {
          this.emit(null, 'vista', { p, x: r1(c.x), y: r1(c.y), z: r1(c.z) });
          c.prot = 0;
          this.salida(p);
          c.ojo = null;
          continue;
        }
      }
      if (c.sale) {
        if (this.time > c.sale) ((c.sale = 0), this.salida(p));
        continue;
      }
      if (v > d.met) {
        this.suma(p, 3);
        this.emit(null, 'llega', { p });
        this.salida(p);
      }
    }
  }
  // --- turno de oficina: el único con toda la pizzería abierta ---
  ini_oficina() {
    this.encierra(null);
    const z = (this.ofi = this.M.zonas.find((q) => q.k === 'oficina'));
    this.d = { luz: 100, hora: 0, av: [], pu: [0, 0], hecho: 0, meta: 1, sig: 3, n: 0, quieto: true };
    this.ids.forEach((p, i) => {
      const a = (i / this.ids.length) * TAU;
      this.lleva(p, z.x + Math.cos(a) * 1.5, 0, z.z - 0.6 + Math.sin(a) * 1.1, a);
    });
    this.averia();
    for (const k of this.ids.length > 2 ? ['bruno', 'otto'] : ['bruno']) this.suelta_bicho(k, 0.95);
    for (const b of this.bichos) (this.lejosDeOfi(b), (b.sab = 4 + this.rng() * 8));
  }
  lejosDeOfi(b) {
    for (let i = 0; i < 12; i++) {
      const [x, z] = this.hueco();
      if (hyp(x - this.ofi.x, z - this.ofi.z) > 45) {
        Object.assign(b, { x, z, ruta: null, tr: 0, e: 0, va: null });
        return;
      }
    }
  }
  averia() {
    const d = this.d,
      L = this.M.buzones.filter(
        (q) =>
          q.k !== 'oficina' &&
          libre(this.M, q.x, q.z) &&
          hyp(q.x - this.ofi.x, q.z - this.ofi.z) < 62 &&
          !d.av.some((a) => hyp(a.x - q.x, a.z - q.z) < 14),
      );
    if (!L.length) return;
    const q = this.pick(L);
    d.av.push({ x: q.x, z: q.z, p: 0, k: d.n++ % 4 });
    this.emit(null, 'averia', { x: r1(q.x), z: r1(q.z), s: q.k });
  }
  enOfi(x, z) {
    return hyp(x - this.ofi.x, z - this.ofi.z) < 9 && this.dentroOfi(x, z);
  }
  dentroOfi(x, z) {
    const g = this.ofi.g % 2;
    return Math.abs(x - this.ofi.x) < (g ? 4.4 : 5.9) && Math.abs(z - this.ofi.z) < (g ? 5.9 : 4.4);
  }
  paso_oficina(dt) {
    const d = this.d,
      n = this.ids.length,
      hora = Math.min(5, Math.floor((MODOS.oficina.dur - this.t) / (MODOS.oficina.dur / 6)));
    if (hora !== d.hora) {
      d.hora = hora;
      this.emit(null, 'hora', { h: hora });
      const k = { 1: 'tima', 3: 'tiko', 4: n < 3 ? 'otto' : null }[hora];
      if (k) (this.suelta_bicho(k, 0.95), this.lejosDeOfi(this.bichos.at(-1)));
    }
    // quien pisa una placa cierra su puerta
    // y la puerta aguanta cerrada tres segundos más, lo justo para correr a la otra
    d.cie ||= [0, 0];
    const pu = this.M.placas.map(([x, z], i) => {
      if (this.ids.some((p) => !this.c[p].fuera && this.junto(p, x, z, 1.1, 0, 1.2))) d.cie[i] = 3;
      else d.cie[i] = Math.max(0, d.cie[i] - dt);
      return d.cie[i] > 0 ? 1 : 0;
    });
    if (pu.join() !== d.pu.join()) {
      d.pu = pu;
      cierra(
        this.M,
        null,
        this.M.puertas.filter((_, i) => pu[i]),
      );
      this.emit(null, 'puerta', { pu });
    }
    d.luz -= dt * (n < 4 ? 0.85 : 1) * (0.14 + 0.13 * d.av.length + 0.36 * (pu[0] + pu[1]));
    if ((d.sig -= dt) <= 0) {
      d.sig = Math.max(6, 15 - hora * 1.2 - n * 1.3);
      if (d.av.length < 2 + (n > 2 ? 1 : 0) + (this.dif > 3 ? 1 : 0)) this.averia();
    }
    // arreglar es quedarse quieto al lado, con lo que venga por detrás
    for (const a of d.av) {
      a.q = null;
      for (const p of this.ids) {
        const c = this.c[p];
        if (c.fuera || c.caido || c.vh > 1.6 || !this.junto(p, a.x, a.z, 1.9)) continue;
        a.p += dt / 2;
        a.q = p;
      }
      if (!a.q) a.p = Math.max(0, a.p - dt * 0.15);
      else if (a.p >= 1) {
        d.hecho++;
        d.luz = Math.min(100, d.luz + 9);
        this.suma(a.q, 2);
        this.emit(null, 'arregla', { p: a.q, x: r1(a.x), z: r1(a.z) });
      }
    }
    d.av = d.av.filter((a) => a.p < 1);
    // los que llegan a la oficina: golpean la puerta cerrada o entran y destrozan el cuadro
    for (const b of this.bichos) {
      b.sab = Math.max(0, (b.sab || 0) - dt);
      if (b.e || b.des) continue;
      const i = this.M.puertas.findIndex((q, i) => pu[i] && hyp(q.x - b.x, q.z - b.z) < 2);
      if (i >= 0) {
        b.gol = (b.gol || 0) + dt;
        if (!(b.golT > this.time)) {
          b.golT = this.time + 0.9;
          this.emit(null, 'aporrea', { k: b.k, x: r1(b.x), z: r1(b.z) });
        }
        if (b.gol > 3.6) {
          b.gol = 0;
          b.sab = 14 + this.rng() * 12;
          this.lejosDeOfi(b);
          b.ruta = null;
          b.tr = 0;
          for (const p of this.ids) if (this.junto(p, ...this.M.placas[i], 1, 0, 1.2)) this.suma(p, 1);
        }
      } else if (this.dentroOfi(b.x, b.z)) {
        d.luz -= 7;
        this.emit(null, 'destroza', { k: b.k, x: r1(b.x), z: r1(b.z) });
        b.sab = 20 + this.rng() * 14;
        b.des = 1.6;
        b.ruta = null;
        this.lejosDeOfi(b);
      }
    }
    if (d.luz <= 0) {
      d.luz = 0;
      d.fin = true;
    }
  }
  pierde_oficina() {
    if (this.d) this.d.luz = Math.max(1, this.d.luz - 3);
  }
  // --- bolazo ---
  ini_bolazo() {
    const z = this.M.zonas.find((q) => q.k === 'cancha'),
      g = z.g % 2; // cancha girada: las porterías miran a otro eje
    this.encierra(this.M.zonas.indexOf(z));
    this.lim = [z.x, z.z, 26];
    const eq = this.ids.length === 3 ? null : Object.fromEntries(this.shuffle(this.ids).map((p, i) => [p, i % 2]));
    this.d = { x: z.x, y: 4, z: z.z, vx: 0, vy: 0, vz: 0, eq, g, cx: z.x, cz: z.z, ult: null, e: 0, m: [0, 0], quieto: true };
    this.suelta_bicho('otto', 0.8);
    this.saque();
  }
  saque() {
    const d = this.d;
    Object.assign(d, { x: d.cx, y: 5, z: d.cz, vx: 0, vy: 0, vz: 0, ult: null, e: 0 });
    this.ids.forEach((p, i) => {
      const s = d.eq ? (d.eq[p] ? 1 : -1) : i - 1,
        o = d.eq ? (this.ids.filter((q) => d.eq[q] === d.eq[p]).indexOf(p) - 0.5) * 4 * (this.ids.length > 2 ? 1 : 0) : i === 1 ? 7 : 0,
        [x, z] = d.g ? [o, s * 9] : [s * 9, o];
      this.lleva(p, d.cx + x, 0, d.cz + z, Math.atan2(-x, -z));
    });
  }
  paso_bolazo(dt) {
    const d = this.d,
      R = 1.15;
    if (d.e > 0) {
      d.e -= dt;
      if (d.e <= 0) this.saque();
    }
    for (const p of this.ids) {
      const c = this.c[p],
        dx = d.x - c.x,
        dz = d.z - c.z,
        dy = d.y - (c.y + 0.7),
        q = hyp(dx, dz) || 0.01;
      if (q < R + 0.5 && Math.abs(dy) < 1.6) {
        const nx = dx / q,
          nz = dz / q,
          v = Math.max(0, c.vx * nx + c.vz * nz),
          b = d.vx * nx + d.vz * nz,
          f = Math.min(17, v * (c.s === 3 ? 1.75 : 1.2) + 1.2);
        if (f > b) {
          d.vx += nx * (f - b);
          d.vz += nz * (f - b);
          d.vy = Math.max(d.vy, c.s === 3 ? 5 : Math.min(3.4, v * 0.33));
          if (!(c.toque > this.time)) this.emit(null, 'toque', { p, f: r1(f) });
          c.toque = this.time + 0.25;
        }
        d.x = c.x + nx * (R + 0.5);
        d.z = c.z + nz * (R + 0.5);
        d.ult = p;
      }
    }
    d.vy -= 17 * dt;
    d.x += d.vx * dt;
    d.z += d.vz * dt;
    d.y += d.vy * dt;
    const s = suelo(this.M, d.x, d.z, d.y - R + 0.2, 0.3) + R;
    if (d.y < s) {
      d.y = s;
      d.vy = Math.abs(d.vy) > 1.5 ? -d.vy * 0.62 : 0;
      const f = Math.exp(-0.75 * dt);
      d.vx *= f;
      d.vz *= f;
    }
    const b = { x: d.x, y: d.y - R, z: d.z, suelo: false },
      n = choca(this.M, b, R, R * 2);
    d.x = b.x;
    d.z = b.z;
    if (n) {
      const v = d.vx * n[0] + d.vz * n[1];
      if (v < 0) ((d.vx -= 1.75 * v * n[0]), (d.vz -= 1.75 * v * n[1]));
    }
    // muro invisible de la cancha: la bola nunca se escapa
    const u = d.g ? 'z' : 'x',
      w = d.g ? 'x' : 'z',
      cu = d.g ? d.cz : d.cx,
      cw = d.g ? d.cx : d.cz;
    if (Math.abs(d[w] - cw) > 10.6) {
      d[w] = cw + Math.sign(d[w] - cw) * 10.6;
      d['v' + w] *= -0.75;
    }
    const lejos = d[u] - cu;
    if (Math.abs(lejos) > 15.7 && (Math.abs(d[w] - cw) > 2.75 || d.y > 2.4)) {
      d[u] = cu + Math.sign(lejos) * 15.7;
      d['v' + u] *= -0.75;
    }
    if (Math.abs(lejos) > 17 && !d.e) {
      const l = lejos > 0 ? 0 : 1; // en la portería de la derecha marca el equipo 0
      let quien = d.ult;
      if (d.eq) {
        d.m[l] += this.dob ? 2 : 1;
        for (const p of this.ids) if (d.eq[p] === l) this.suma(p, 1);
        if (quien && d.eq[quien] !== l) quien = null;
      } else if (quien) this.suma(quien, 1);
      this.emit(null, 'gol', { p: quien, x: r1(d.x), z: r1(d.z) });
      d.e = 2.2;
      if (d.oro) d.fin = true;
    }
  }
  golpea_bolazo(p) {
    const d = this.d,
      c = this.c[p],
      dx = d.x - c.x,
      dz = d.z - c.z,
      q = hyp(dx, dz) || 0.01;
    if (q > 3 || Math.abs(d.y - c.y - 0.8) > 2) return false;
    c.cd = 0.6;
    d.vx = (dx / q) * 5 + Math.sin(c.r) * 11;
    d.vz = (dz / q) * 5 + Math.cos(c.r) * 11;
    d.vy = 5.5;
    d.ult = p;
    this.emit(null, 'manotazo', { p });
    this.emit(null, 'toque', { p, f: 16 });
    return true;
  }

  // ==================== muñecos ====================
  suelta_bicho(k, v = 1) {
    const L = this.lim,
      [x, y] = L ? this.hueco(L[0], L[1], 17, 9) : this.M.ci === 0 ? this.hueco(0, 0, 18, 10) : this.hueco(0, 0, LADO - 6, 32);
    this.bichos.push({
      k,
      x,
      z: y,
      r: this.rng() * TAU,
      v,
      e: 0,
      va: null,
      ruta: null,
      tr: 0,
      des: 4,
      pierde: 0,
      vida: 3,
      t: 0,
      hielo: 0,
      dir: 0,
    });
  }
  // Atrapado: el animatrónico lo levanta y lo zarandea. Si nadie le pega a tiempo, reaparece lejos con otra habilidad
  agarra(b, p) {
    const c = this.c[p];
    b.e = 3;
    b.t = 3.4;
    b.va = p;
    this.tregua = this.time + 20 + this.rng() * 10; // como mucho una captura por grupo cada 20-30 s
    c.preso = b.k;
    c.fuera = 9;
    c.b = 0;
    this['pierde_' + this.modo]?.(p);
    this.emit(null, 'pilla', { p, k: b.k, x: r1(b.x), z: r1(b.z) });
  }
  pierde_reparto(p) {
    if (this.fase === 'ronda') this.suelta(p);
  }
  pierde_chatarra(p) {
    if (this.fase !== 'ronda') return;
    const q = this.d.cosas.find((k) => k.de === p);
    if (q) ((q.de = null), (q.e = this.time + 1));
    this.c[p].lleva = 0;
  }
  pierde_corona(p) {
    if (this.fase === 'ronda' && this.d.de === p) ((this.d.de = null), (this.d.e = 0.8), (this.d.y = 0));
  }
  reaparece(p, b) {
    const c = this.c[p],
      L = this.lim || [b.x, b.z, 34],
      [x, z] = this.hueco(L[0], L[1], L[2] - 2, this.lim ? 0 : 20);
    c.preso = null;
    c.fuera = 0;
    this.lleva(p, x, 0, z, this.rng() * TAU);
    c.prot = 6; // un respiro: si caen uno tras otro deja de dar miedo
    this.sortea(p);
    this.emit(null, 'renace', { p, x: r1(x), z: r1(z) });
  }
  interesa(p) {
    // a quién persigue en cada juego
    if (this.fase !== 'ronda') return true;
    if (this.modo === 'escondite' && !this.d.fase && this.d.busca === p) return false;
    if (this.modo === 'escondite') return this.c[p].disf == null || this.c[p].vh > 2.5;
    return true;
  }
  paso_bichos(dt) {
    if (this.fase === 'podio') return;
    for (const b of this.bichos) {
      b.des = Math.max(0, b.des - dt);
      if (b.asa) continue;
      if (b.hielo > 0) {
        b.hielo -= dt;
        continue;
      }
      if (b.e === 4) {
        b.t -= dt;
        if (b.t <= 0) {
          b.e = 0;
          b.vida = 3;
          b.des = 0.5;
          this.emit(null, 'levanta', { k: b.k, x: r1(b.x), z: r1(b.z) });
        } else if (b.t > 5.7) this.desliza(b, dt * (b.fv || 9));
        continue;
      }
      if (b.e === 2) {
        b.t -= dt;
        if (b.t > 0.45) this.desliza(b, dt * 4);
        if (b.t <= 0) {
          b.e = b.va ? 1 : 0;
          b.pierde = 3;
          b.tr = 0;
        }
        continue;
      }
      if (b.e === 3) {
        const c = this.c[b.va];
        b.t -= dt;
        if (!c || c.preso !== b.k) ((b.e = 0), (b.va = null));
        else {
          c.x = b.x + Math.sin(b.r) * 1.1;
          c.z = b.z + Math.cos(b.r) * 1.1;
          c.y = 1.15;
          c.r = b.r + Math.PI;
          if (b.t <= 0) {
            const p = b.va;
            b.e = 0;
            b.va = null;
            this.reaparece(p, b);
            this.seVa(b, 8);
          }
        }
        continue;
      }
      for (const q of this.sucia)
        if (q.y < 1 && hyp(q.x - b.x, q.z - b.z) < 1.5) {
          q.t = 0;
          this.tumba(b, q.de, b.r, 'queso');
          break;
        }
      if (b.e === 4) continue;
      if (b.vete > this.time) {
        ((b.e = 0), (b.va = null));
        if (!b.des) this.retira(b, dt);
        continue;
      }
      if (b.k === 'tiko') this.huellas();
      if (b.zarp) {
        this.paso_zarpa(b, dt);
        continue;
      }
      if (b.ronda) {
        if (!b.des) this.ronda(b, dt);
        continue;
      }
      if (b.ace) {
        if (!b.des) this.paso_acecho(b, dt);
        continue;
      }
      b.tr -= dt;
      let q = null,
        bd = b.k === 'otto' ? (b.e ? 26 : 23) : b.e ? 26 : 20;
      const L = this.dobles.map((d) => ({ d, x: d.x, z: d.z }));
      const cebo = L.find((d) => hyp(d.x - b.x, d.z - b.z) < 24);
      if (!b.des && !cebo)
        for (const p of this.ids) {
          const c = this.c[p],
            d = hyp(c.x - b.x, c.z - b.z);
          if (c.fuera || c.prot > 0.2 || c.y > 3 || c.efe === 'capa' || !this.interesa(p)) continue;
          // Tiko es sordo: ni pasos ni voces. A cambio huele a quien no se haya mojado, aunque haya una pared en medio
          const voz = Math.max(c.hablaT > this.time ? 9 + 13 * c.habla : 0, c.ruido > this.time ? 16 : 0),
            oye =
              b.k === 'tiko'
                ? d < 8 && !(c.seco > this.time)
                : d < Math.max(voz, (c.vh > 7 ? 12 : c.vh > 1 ? 5.5 : 2.2) * (this.ap > 0 ? 1.6 : 1)) * (b.k === 'otto' ? 1.9 : 1),
            ve =
              d < (b.k === 'otto' ? 6 : bd) &&
              Math.abs(dang(Math.atan2(c.x - b.x, c.z - b.z), b.r)) < (b.e ? 1.5 : 1) &&
              !tapado(this.M, b.x, b.z, c.x, c.z);
          // ya persigue a alguien: no cambia de presa salvo que otra esté mucho más cerca, así se le puede ir por detrás
          if ((oye || ve) && d < bd * (b.e && b.va !== p ? 0.45 : 1)) {
            if (b.e && b.va !== p && !ve) continue;
            bd = d;
            q = p;
          }
        }
      if (q) {
        if (!b.e) {
          this.emit(null, 'caza', { k: b.k, p: q, x: r1(b.x), z: r1(b.z) });
          b.tr = 0;
          b.des = 0.85; // se planta un instante antes de arrancar: da miedo y da tiempo
        }
        b.e = 1;
        b.va = q;
        b.pierde = 3.2;
      } else if (b.e && (cebo || (b.pierde -= dt) <= 0)) {
        b.e = 0;
        b.va = null;
        b.ruta = null;
      }
      const meta = b.e ? this.c[b.va] : cebo || (b.k === 'tiko' ? this.rastro(b) : null);
      if (b.tr <= 0 || !b.ruta) {
        b.tr = meta ? 0.5 : 6;
        if (meta) b.ruta = camino(this.M, b.x, b.z, meta.x, meta.z);
        else if (this.modo === 'oficina' && this.fase === 'ronda' && !b.sab) {
          b.tr = 2;
          b.ruta = camino(this.M, b.x, b.z, this.ofi.x, this.ofi.z);
        } else {
          const p = this.c[this.pick(this.ids)],
            [x, z] = this.lim ? this.hueco(this.lim[0], this.lim[1], 17) : this.hueco(p.x, p.z, 24, 6);
          b.ruta = camino(this.M, b.x, b.z, x, z);
        }
      }
      if (b.des) continue;
      if (b.e && meta.y < 1.6 && hyp(meta.x - b.x, meta.z - b.z) < 1.5) {
        if (
          meta.efe === 'burbuja' ||
          this.ids.some((o) => this.c[o].efe === 'burbuja' && hyp(this.c[o].x - meta.x, this.c[o].z - meta.z) < 3)
        ) {
          ((b.e = 2), (b.t = 1), (b.dir = Math.atan2(b.x - meta.x, b.z - meta.z)));
          this.emit(null, 'rebota', { k: b.k, x: r1(b.x), z: r1(b.z) });
        } else if (this.time < (this.tregua || 0)) this.zarpazo(b, b.va);
        else if (meta.efe !== 'gigante') this.agarra(b, b.va);
        continue;
      }
      if (cebo && !b.e && hyp(cebo.x - b.x, cebo.z - b.z) < 1.8) {
        b.r += dang(Math.atan2(cebo.x - b.x, cebo.z - b.z), b.r) * Math.min(1, 6 * dt);
        continue;
      }
      // cada cual a su manera: Tima no se mueve si alguien la mira, Tiko embiste a tirones, Otto oye el doble y casi no ve
      let ma = 1;
      b.quieta = false;
      if (b.k === 'tima') {
        b.quieta = b.e > 0 && this.visto(b);
        if (b.quieta) continue;
        if (b.e) ma = 1.22;
      } else if (b.k === 'tiko' && b.e) {
        b.em = (b.em || 0) + dt;
        ma = b.em % 4.2 < 1.1 ? 1.5 : 0.85;
      }
      this.anda(b, ma * (b.e || cebo ? 6.5 : 2.9) * b.v * (0.9 + this.dif * 0.05) * dt);
    }
  }
  // En la tregua no se lleva a nadie, pero tampoco es de adorno: un zarpazo y se queda rondando.
  // Arma el brazo 0,35 s antes de pegar (se ve y se oye: quien se aparta a tiempo se libra)
  zarpazo(b, p) {
    const c = this.c[p];
    b.r = Math.atan2(c.x - b.x, c.z - b.z);
    Object.assign(b, { e: 0, va: null, ruta: null, des: 0, quieta: false });
    // como mucho un zarpazo cada tanto a la misma persona: si no, es un pimpón
    if (c.zar > this.time || c.prot > 0 || c.efe === 'burbuja' || c.efe === 'gigante') return this.acorrala(b, p);
    c.zar = this.time + 8;
    b.zarp = { p, t: 0, dado: false };
    this.emit(null, 'zarpazo', { p, k: b.k, x: r1(b.x), z: r1(b.z) });
    this.emit(null, 'levanta', { k: b.k, x: r1(b.x), z: r1(b.z) }); // el grito
  }
  paso_zarpa(b, dt) {
    const Z = b.zarp,
      c = this.c[Z.p];
    if (!c || c.fuera) return ((b.zarp = null), this.seVa(b, 4));
    b.r = Math.atan2(c.x - b.x, c.z - b.z);
    Z.t += dt;
    if (!Z.dado && Z.t >= 0.35) {
      Z.dado = true;
      if (hyp(c.x - b.x, c.z - b.z) < 2.4 && c.y < 1.6) this.tira(Z.p, c.x - b.x, c.z - b.z, 8, null, 4, b.k);
      else this.emit(null, 'falla', { p: Z.p, k: b.k, x: r1(b.x), z: r1(b.z), cx: r1(c.x), cz: r1(c.z) });
    }
    if (Z.t >= 0.75) ((b.zarp = null), this.acorrala(b, Z.p));
  }
  acorrala(b, p) {
    b.ronda = { p, t: 4 + this.rng() * 2, lado: this.rng() < 0.5 ? 1 : -1 };
  }
  // Da vueltas a 4-6 m sin quitarle la vista de encima, y al rato se va. Mientras, no descubre a nadie
  ronda(b, dt) {
    const R = b.ronda,
      c = this.c[R.p];
    if (!c || c.fuera || c.efe === 'capa' || c.disf != null || (R.t -= dt) <= 0) return this.seVa(b, 4);
    const d = hyp(b.x - c.x, b.z - c.z),
      a = Math.atan2(b.x - c.x, b.z - c.z);
    if (d > 12) return this.seVa(b, 4);
    // de cerca retrocede agazapado; ya a distancia, gira de lado, despacio. Si hay pared, prueba hacia el otro lado
    const v = (d < 4 ? 1.9 : 1.2) * dt;
    for (const lado of [R.lado, -R.lado]) {
      const g = a + (lado * (d < 4 ? 0.3 : 0.9)),
        tx = c.x + Math.sin(g) * 5 - b.x,
        tz = c.z + Math.cos(g) * 5 - b.z,
        n = hyp(tx, tz) || 1,
        x = b.x + (tx / n) * v,
        z = b.z + (tz / n) * v;
      if (!libre(this.M, x, z) || this.M.per?.some((q) => Math.abs(x - q.x) < q.w / 2 + 0.6 && Math.abs(z - q.z) < q.d / 2 + 0.6))
        continue;
      Object.assign(b, { x, z });
      R.lado = lado;
      break;
    }
    b.r = Math.atan2(c.x - b.x, c.z - b.z);
  }
  // Suelta la presa y se larga un rato: ni se queda encima ni vuelve a fijarse en nadie
  seVa(b, s) {
    Object.assign(b, { e: 0, va: null, ruta: null, vete: this.time + s, des: 0.6, quieta: false, ronda: null, zarp: null });
  }
  retira(b, dt) {
    if (!b.ruta?.length) {
      // al sitio más apartado de todos, de unos cuantos al azar
      const lejos = ([x, z]) => Math.min(...this.ids.map((p) => hyp(this.c[p].x - x, this.c[p].z - z)));
      let m = null;
      for (let i = 0; i < 8; i++) {
        const q = this.lim ? this.hueco(this.lim[0], this.lim[1], 17) : this.hueco(b.x, b.z, 24, 8);
        if (!m || lejos(q) > lejos(m)) m = q;
      }
      b.ruta = camino(this.M, b.x, b.z, m[0], m[1]);
    }
    this.anda(b, 4.2 * b.v * dt);
  }
  // el rastro de olor que va dejando cada persona; el agua lo borra
  huellas() {
    for (const p of this.ids) {
      const c = this.c[p],
        L = (c.olor ||= []);
      while (L.length && this.time - L[0].t > 26) L.shift();
      if (c.fuera) continue;
      if (enAgua(this.M, c.x, c.z, c.y)) {
        c.seco = this.time + 14;
        L.length = 0;
      } else if (!(c.seco > this.time) && c.y < 3 && (!L.length || hyp(L.at(-1).x - c.x, L.at(-1).z - c.z) > 2))
        L.push({ x: c.x, z: c.z, t: this.time });
    }
  }
  rastro(b) {
    let m = null;
    for (const p of this.ids) {
      const c = this.c[p];
      if (c.fuera || c.prot > 0.2 || c.efe === 'capa' || !this.interesa(p)) continue;
      for (const o of c.olor || []) if (hyp(o.x - b.x, o.z - b.z) < 6 && (!m || o.t > m.t)) m = o;
    }
    return m;
  }
  desliza(b, d) {
    const c = { x: b.x + Math.sin(b.dir) * d, y: 0, z: b.z + Math.cos(b.dir) * d, suelo: true };
    const m = choca(this.M, c, 0.6, 2);
    if (m && b.e === 4) {
      // rebota contra la pared
      const vx = Math.sin(b.dir),
        vz = Math.cos(b.dir),
        q = vx * m[0] + vz * m[1];
      if (q < -0.2) {
        b.dir = Math.atan2(vx - 2 * q * m[0], vz - 2 * q * m[1]);
        b.fv *= 0.7;
        this.emit(null, 'pared', { k: b.k, x: r1(c.x), z: r1(c.z) });
      }
    }
    b.x = c.x;
    b.z = c.z;
    b.ruta = null;
  }

  // ==================== automáticos ====================
  bot(p, dt) {
    const c = this.c[p],
      m = this.mem[p];
    if (this.humano(p)) return; // recién desconectado: su cuerpo se queda quieto un momento
    if (c.fuera) return;
    const e = { dx: 0, dz: 0, corre: false, salta: false, lanza: false, k: this.k(p) };
    m.gt = (m.gt || 0) - dt;
    if (this.fase === 'podio') {
      if (!c.b) this.input(p, { a: 'b', n: 1 + Math.floor(this.rng() * 12) });
    } else {
      c.b = 0;
      const o = this.pelea(p, m) || this.quiere(p, m, dt);
      if (o) {
        let { x, z } = o;
        const d = hyp(x - c.x, z - c.z);
        if (d > (o.cerca ?? 0.5)) {
          if (!o.recto && (d > 3 || tapado(this.M, c.x, c.z, x, z, 0.8))) {
            // por el camino; se recalcula cada poco
            if (!m.ruta || (m.tr -= dt) <= 0 || hyp(m.fx - x, m.fz - z) > 6) {
              m.ruta = camino(this.M, c.x, c.z, x, z);
              m.tr = 1.3 + this.rng();
              m.fx = x;
              m.fz = z;
            }
            while (m.ruta.length && hyp(m.ruta[0][0] - c.x, m.ruta[0][1] - c.z) < 0.9) m.ruta.shift();
            if (m.ruta.length) [x, z] = m.ruta[Math.min(1, m.ruta.length - 1)];
          }
          const n = hyp(x - c.x, z - c.z) || 1;
          e.dx = (x - c.x) / n;
          e.dz = (z - c.z) / n;
          e.corre = !!o.corre;
          // atascado: salta
          if (hyp(c.vx, c.vz) < 1 && e.k > 0.2) {
            m.at = (m.at || 0) + dt;
            if (m.at > 0.35) {
              e.salta = true;
              m.at = 0;
              m.ruta = null;
            }
          } else m.at = 0;
        }
        if (o.salta) e.salta = true;
        if (o.lanza) e.lanza = true;
      }
      // empuja si le conviene
      if (m.gt <= 0) {
        m.gt = 0.45 + this.rng() * 0.7;
        const v = this.others(p).find((q) => hyp(this.c[q].x - c.x, this.c[q].z - c.z) < 2.2 && Math.abs(this.c[q].y - c.y) < 1.2);
        if (o?.golpe || (v && this.rng() < this.malicia(p, v))) {
          if (v) c.r = Math.atan2(this.c[v].x - c.x, this.c[v].z - c.z);
          this.empuja(p);
        } else if (
          !c.hcd &&
          this.rng() < 0.12 &&
          this.fase !== 'anuncio' &&
          !(this.modo === 'molinillo' || this.modo === 'suelo' || this.modo === 'muneca')
        )
          this.usa(p);
      }
    }
    c.at = this.time;
    c.auto = true; // lo lleva la máquina: su propia hora no cuenta como la de una persona
    mueve(this.M, c, e, dt);
    if (this.lim && this.fase === 'ronda') this.dentro(c);
    c.vh = hyp(c.vx, c.vz);
    c.s = c.caido ? 4 : c.lanza ? 3 : c.suelo ? 0 : 1;
  }
  dentro(c) {
    const [x, z, r] = this.lim,
      d = hyp(c.x - x, c.z - z);
    if (d > r) ((c.x = x + ((c.x - x) / d) * r), (c.z = z + ((c.z - z) / d) * r));
  }
  // Va a por el animatrónico que tiene a alguien, o le pega si le da la espalda
  pelea(p, m) {
    const c = this.c[p];
    if (c.disf != null || this.fase === 'anuncio') return null;
    for (const b of this.bichos) {
      if (b.e === 4 || b.des > 1) continue;
      const d = hyp(b.x - c.x, b.z - c.z),
        otro = (b.e === 3 || b.e === 1) && b.va !== p;
      if (d < 2.7 && (otro || b.e === 0 || this.rng() < 0.03) && this.rng() < 0.25) {
        c.r = Math.atan2(b.x - c.x, b.z - c.z);
        this.palazo(p);
      }
      if (d > 6 && d < 13 && b.e === 1 && c.gr > 1 && this.rng() < 0.006) this.granada(p, Math.atan2(b.x - c.x, b.z - c.z), 0.12);
      if (otro && d < (b.e === 3 ? 26 : 12) && !(m.pz > this.time))
        return { x: b.x - Math.sin(b.r) * 1.4, z: b.z - Math.cos(b.r) * 1.4, corre: true, cerca: 0.3 };
    }
    return null;
  }
  malicia(p, v) {
    if (this.fase === 'libre') return 0.12;
    if (this.fase !== 'ronda' || this.modo === 'chatarra' || this.modo === 'oficina') return 0;
    if (this.modo === 'corona') return this.d.de === v ? 0.95 : 0.1;
    if (this.modo === 'reparto') return this.c[v].lleva ? 0.7 : 0.15;
    if (this.modo === 'escondite') return 0;
    if (this.modo === 'bolazo') return this.d.eq?.[p] === this.d.eq?.[v] && this.d.eq ? 0 : 0.2;
    if (this.modo === 'muneca') return this.d.mira === 2 ? 0 : 0.35;
    return 0.4;
  }
  paseo(p, m, cx = 0, cz = 0, r = 40) {
    const c = this.c[p];
    if (!m.w || hyp(m.w.x - c.x, m.w.z - c.z) < 2 || (m.wt -= 0.05) <= 0) {
      const [x, z] = this.hueco(cx, cz, r);
      m.w = { x, z };
      m.wt = 14;
    }
    return m.w;
  }
  cercano(p, L) {
    const c = this.c[p];
    let b = null,
      bd = 1e9;
    for (const q of L) {
      const d = hyp(q.x - c.x, q.z - c.z);
      if (d < bd) ((bd = d), (b = q));
    }
    return b;
  }
  quiere_oficina(p, m) {
    const c = this.c[p],
      d = this.d,
      i = this.ids.indexOf(p),
      vivos = this.ids.filter((q) => !this.c[q].fuera),
      guarda = vivos.find((q) => this.enOfi(this.c[q].x, this.c[q].z)) || vivos[0];
    if (p === guarda) {
      let k = -1,
        kd = 9;
      this.M.puertas.forEach((q, j) => {
        for (const b of this.bichos) {
          const h = hyp(b.x - q.x, b.z - q.z);
          if (b.e !== 4 && !b.des && h < kd && !(b.sab > 0 && !b.e)) ((kd = h), (k = j));
        }
      });
      if (k >= 0) return { x: this.M.placas[k][0], z: this.M.placas[k][1], corre: true, cerca: 0.4 };
      return { x: this.ofi.x, z: this.ofi.z, cerca: 0.8 };
    }
    const L = d.av.filter(
        (_, j) =>
          d.av.length < 2 ||
          j % Math.max(1, vivos.length - 1) === (i > this.ids.indexOf(guarda) ? i - 1 : i) % Math.max(1, vivos.length - 1),
      ),
      a = this.cercano(p, L.length ? L : d.av);
    void c;
    void m;
    return a ? { x: a.x, z: a.z, corre: true, cerca: 1.1 } : { x: this.ofi.x, z: this.ofi.z, corre: true, cerca: 2 };
  }
  huye(p, m, de, r = 12) {
    const c = this.c[p],
      f = this.c[de];
    if (!m.h || (m.ht -= 0.05) <= 0 || hyp(m.h.x - c.x, m.h.z - c.z) < 1.5) {
      let b = null,
        bd = -1;
      for (let i = 0; i < 5; i++) {
        const [x, z] = this.hueco(this.lim?.[0] ?? c.x, this.lim?.[1] ?? c.z, this.lim?.[2] ?? 30),
          d = hyp(x - f.x, z - f.z) - hyp(x - c.x, z - c.z) * 0.4;
        if (d > bd) ((bd = d), (b = { x, z }));
      }
      m.h = b;
      m.ht = 2.4;
    }
    return { ...m.h, corre: hyp(f.x - c.x, f.z - c.z) < r };
  }
  quiere(p, m, dt) {
    const c = this.c[p],
      d = this.d;
    if (this.fase === 'libre')
      return {
        ...(this.cercano(
          p,
          this.cunas.filter((q) => q.on && (q.i + this.ids.indexOf(p)) % 2 === 0),
        ) || this.paseo(p, m, 0, 0, 17)),
        corre: this.rng() < 0.6,
      };
    if (this.fase === 'anuncio')
      return ['suelo', 'molinillo', 'carrera', 'muneca', 'bolazo', 'escondite'].includes(this.modo) ? null : this.paseo(p, m, c.x, c.z, 5);
    switch (this.modo) {
      case 'oficina':
        return this.quiere_oficina(p, m);
      case 'reparto':
        if (c.lleva >= (m.cuota ||= 1 + Math.floor(this.rng() * 3))) return { ...this.cercano(p, d.casas), corre: true };
        {
          const s = this.cercano(p, d.suelo);
          if (s && hyp(s.x - c.x, s.z - c.z) < 10) return { ...s, corre: true };
          if (c.lleva === 0) m.cuota = 0;
          return { x: 5.4, z: -1.7, corre: true };
        }
      case 'careta':
        if (d.quien === p) return { ...this.c[this.cercanoP(p)], corre: true, cerca: 0.2 };
        return this.huye(p, m, d.quien);
      case 'escondite':
        if (d.busca === p) {
          if (!d.fase)
            return d.lu.length
              ? {
                  ...this.cercano(
                    p,
                    d.lu.map(([x, z]) => ({ x, z })),
                  ),
                  corre: true,
                  cerca: 0.3,
                }
              : null;
          const v = this.others(p).find(
            (q) => !d.vistos.includes(q) && hyp(this.c[q].x - c.x, this.c[q].z - c.z) < (this.c[q].vh > 1 ? 9 : 3.2),
          );
          if (v) return { x: this.c[v].x, z: this.c[v].z, corre: true, cerca: 1.2, golpe: hyp(this.c[v].x - c.x, this.c[v].z - c.z) < 2.4 };
          return this.paseo(p, m, this.lim[0], this.lim[1], 17);
        }
        if (d.vistos.includes(p)) return this.paseo(p, m, this.lim[0], this.lim[1], 17);
        if (d.fase && hyp(c.x - this.c[d.busca].x, c.z - this.c[d.busca].z) < 3 && this.rng() < 0.02) m.sus = 1.4;
        m.sus = (m.sus || 0) - dt;
        return !d.fase || m.sus > 0 ? this.paseo(p, m, this.lim[0], this.lim[1], 17) : null;
      case 'chatarra': {
        const b = this.cercano(p, this.bichos);
        if (b?.e && b.va === p && hyp(b.x - c.x, b.z - c.z) < 9 && !c.lleva)
          return { x: c.x + (c.x - b.x), z: c.z + (c.z - b.z), corre: true };
        if (c.lleva) return { x: d.cam[0] - 1.8, z: d.cam[1] - 1, corre: true, cerca: 0.3 };
        const s =
          this.cercano(
            p,
            d.cosas.filter((q) => !q.de && q.i % this.ids.length === this.ids.indexOf(p)),
          ) ||
          this.cercano(
            p,
            d.cosas.filter((q) => !q.de),
          );
        return s ? { x: s.x, z: s.z, corre: true, cerca: 0.3 } : this.paseo(p, m);
      }
      case 'suelo': {
        const capa = c.y > 14.5 ? 0 : 1;
        if (!m.l || m.l.e || m.l.c !== capa || hyp(m.l.x - c.x, m.l.z - c.z) < 0.6) {
          const L = this.losas.filter((l) => l.c === capa && !l.e && hyp(l.x - c.x, l.z - c.z) > 1 && hyp(l.x - c.x, l.z - c.z) < 3.6);
          m.l = L.length ? this.pick(L) : this.losa(c.x, c.z, capa);
        }
        if (!m.l) return null;
        const s = suelo(this.M, c.x + (m.l.x - c.x) * 0.45, c.z + (m.l.z - c.z) * 0.45, c.y);
        return { x: m.l.x, z: m.l.z, recto: true, cerca: 0.2, salta: s < c.y - 2 && c.suelo };
      }
      case 'molinillo': {
        const r = hyp(c.x, c.z),
          a = Math.atan2(c.x, c.z);
        let s = false;
        for (const [b, w] of [
          [d.a, d.w],
          [d.a2, d.w2],
        ])
          for (const o of [0, Math.PI])
            if (w && r > 0.5) {
              const q = dang(a, b + o) * Math.sign(w);
              if (q > 0 && q / Math.abs(w) < 0.24 + (m.torpe ||= this.rng() * 0.1)) s = true;
            }
        if (s && this.rng() < 0.05) s = false;
        if (!m.pm || (m.pt -= dt) <= 0) ((m.pt = 3), (m.pm = this.losa((this.rng() - 0.5) * 9, (this.rng() - 0.5) * 9, 0)));
        return { x: m.pm?.x ?? 0, z: m.pm?.z ?? 0, recto: true, salta: s && this.rng() < 0.4 };
      }
      case 'carrera': {
        const a = d.arcos[d.va[p]];
        return a ? { x: a[0], z: a[1], corre: true, cerca: 0.2 } : this.paseo(p, m, 0, 14, 8);
      }
      case 'corona':
        if (d.de === p) return this.huye(p, m, this.cercanoP(p), 14);
        return { x: d.x, z: d.z, corre: true, cerca: d.de ? 1.1 : 0.2, golpe: d.de && hyp(d.x - c.x, d.z - c.z) < 2.1 };
      case 'muneca': {
        if (d.mira === 1) m.reac = this.rng() < 0.14;
        if (d.mira === 2 || (d.mira === 1 && d.t < 0.25)) {
          if (!m.reac || d.mira === 1) {
            c.vx *= 0.7;
            c.vz *= 0.7;
            return null;
          }
        }
        const o = (this.ids.indexOf(p) - 1) * 1.3;
        const v = (d.eje === 'x' ? c.x : c.z) + 5;
        return d.eje === 'x' ? { x: v, z: d.lado + o, recto: true, corre: true } : { x: d.lado + o, z: v, recto: true, corre: true };
      }
      case 'bolazo': {
        const t = d.eq ? (d.eq[p] ? -1 : 1) : this.ids.indexOf(p) % 2 ? 1 : -1,
          gx = d.g ? d.cx : d.cx + t * 18,
          gz = d.g ? d.cz + t * 18 : d.cz,
          n = hyp(gx - d.x, gz - d.z) || 1,
          x = d.x - ((gx - d.x) / n) * 1.9,
          z = d.z - ((gz - d.z) / n) * 1.9,
          tras = hyp(x - c.x, z - c.z) < 1.3;
        return tras
          ? { x: d.x + (gx - d.x) / n, z: d.z + (gz - d.z) / n, recto: true, corre: true, golpe: this.rng() < 0.3 }
          : { x, z, recto: true, corre: true, cerca: 0.3 };
      }
    }
    return null;
  }
  cercanoP(p) {
    const c = this.c[p];
    return this.others(p).sort((a, b) => hyp(this.c[a].x - c.x, this.c[a].z - c.z) - hyp(this.c[b].x - c.x, this.c[b].z - c.z))[0] || p;
  }

  // ==================== lo que ve cada cual ====================
  view(yo) {
    const c = this.c[yo],
      o = {
        k: 'mundo',
        f: this.fase,
        t: r1(Math.max(0, this.t)),
        i: this.i,
        N: this.N,
        m: this.modo || null,
        seed: this.seed,
        h: r2(this.time),
        p: Object.fromEntries(
          this.ids.map((q) => {
            const a = this.c[q],
              ciego = q !== yo && this.modo === 'escondite' && this.fase === 'ronda' && this.d.busca === yo && !this.d.fase,
              oculto = q !== yo && this.modo === 'escondite' && this.fase === 'ronda' && a.disf != null;
            if (ciego) return [q, [0, -40, 0, 0, 0, 5, 0, 0, 0, -1, 0]];
            return [
              q,
              [
                r2(a.x),
                r2(a.y),
                r2(a.z),
                r2(a.r),
                r1(a.vh || 0),
                a.fuera ? 5 : a.s,
                a.b,
                oculto && a.disf == null ? 0 : a.lleva,
                a.efe ? HABS.indexOf(a.efe) + 1 : 0,
                a.disf ?? -1,
                a.bt || 0,
              ],
            ];
          }),
        ),
        yo: {
          tp: c.tp,
          k: r2(this.k(yo)),
          hab: c.hab,
          cd: r1(c.hcd),
          ef: r1(c.ef),
          gr: c.gr,
          fuera: c.fuera ? r1(c.fuera) : 0,
          pr: c.preso ? 1 : 0,
          ko: c.ko,
        },
        pts: this.pts,
        est: this.estrellas,
        ca: this.cajas.map((k) => (k.t > 0 ? 0 : 1)).join(''),
        lim: this.lim && this.lim[2] < 25 ? this.lim : null,
        ci: this.M.ci ?? null,
      };
    if (this.sucia.length) o.su = this.sucia.map((q) => [r1(q.x), r1(q.y), r1(q.z)]);
    if (this.bichos?.length)
      o.bi = this.bichos.map((b) => [
        b.k,
        r2(b.x),
        r2(b.z),
        r2(b.r),
        b.e,
        b.hielo > 0 ? 1 : b.quieta ? 2 : b.zarp ? 5 : b.ronda && !b.e ? 4 : b.ace && !b.e ? 3 : 0,
        b.va ?? b.ace ?? b.ronda?.p ?? b.zarp?.p,
        r2(b.dir),
        r1(b.t),
      ]);
    if (this.ap > 0) o.ap = r1(this.ap);
    if (this.gran.length) o.gr = this.gran.map((g) => [g.i, r1(g.x), r1(g.y), r1(g.z)]);
    if (this.dobles.length) o.db = this.dobles.map((d) => [d.p, r1(d.x), r1(d.y), r1(d.z), r1(d.r), d.b]);
    if (this.fase === 'libre') o.cu = this.cunas.map((q) => (q.on ? 1 : 0)).join('');
    if (this.fase === 'podio') Object.assign(o, { gan: this.gan, dicho: this.dicho, podio: this.podio });
    if ((this.fase === 'ronda' || this.fase === 'anuncio') && this.d) o.d = this.ve(yo);
    // lo que no cambia se manda de vez en cuando
    const f = `${this.seed}|${this.i}|${this.fase}`;
    if (this.mem[yo].fijo !== f || this.time - (this.mem[yo].fijoT || 0) > 2) {
      this.mem[yo].fijo = f;
      this.mem[yo].fijoT = this.time;
      o.cajas = this.cajas.map((k) => [r1(k.x), r1(k.z)]);
      if (this.fase === 'libre') o.cunas = this.cunas.map((q) => [r1(q.x), r1(q.z)]);
      if (this.M.din && this.losas) o.losas = this.losas.map((l) => [r2(l.x), r2(l.y), r2(l.z), l.w, l.h, l.d]);
    }
    return o;
  }
  ve(yo) {
    const d = this.d;
    switch (this.modo) {
      case 'reparto':
        return { casas: d.casas.map((q) => [r1(q.x), r1(q.y), r1(q.z), q.n]), suelo: d.suelo.map((q) => [r1(q.x), r1(q.y), r1(q.z)]) };
      case 'careta':
        return { quien: d.quien, t: r1(d.t), T: r1(d.T) };
      case 'escondite':
        return {
          busca: d.busca,
          fase: d.fase,
          car: d.car,
          lu: d.busca === yo && !d.fase ? d.lu : undefined,
          t: r1(d.t),
          vistos: d.vistos,
          quedan: this.ids.length - 1 - d.vistos.length,
        };
      case 'chatarra':
        return { hecho: d.hecho, meta: d.meta, cam: d.cam, c: d.cosas.map((q) => [q.i, r1(q.x), r1(q.z), q.g ? 1 : 0, q.k, q.de]) };
      case 'oficina':
        return {
          luz: r1(d.luz),
          hora: d.hora,
          pu: d.pu,
          hecho: d.hecho,
          av: d.av.map((a) => [r1(a.x), r1(a.z), r2(a.p), a.k]),
        };
      case 'suelo':
        return { l: this.losas.map((l) => l.e).join(''), vid: d.vid };
      case 'molinillo':
        return { l: this.losas.map((l) => l.e).join(''), a: r2(d.a), w: r2(d.w), a2: r2(d.a2), w2: r2(d.w2), vid: d.vid };
      case 'carrera':
        return { arcos: d.arcos, va: d.va };
      case 'corona':
        return { de: d.de, x: r1(d.x), y: r1(d.y), z: r1(d.z) };
      case 'muneca':
        return { eje: d.eje, lado: d.lado, mira: d.mira, sal: d.sal, met: d.met };
      case 'bolazo':
        return { b: [r2(d.x), r2(d.y), r2(d.z), r1(d.vx), r1(d.vy), r1(d.vz)], eq: d.eq, m: d.m, g: d.g, c: [d.cx, d.cz] };
    }
    void yo;
  }
}
export { TEMAS, PASO };

const uno = (k) => ({
  n: MODOS[k].n,
  tipo: MODOS[k].coop ? 'Cooperativo' : 'Suelto',
  min: 2,
  hz: 15,
  C: Abierto,
  que: MODOS[k].que,
  como: [
    'Tres rondas seguidas de este juego.',
    'Entre ronda y ronda hay recreo en el salón.',
    'Mantén la B (o el botón de baile) para bailar.',
  ],
  opts: { solo: k },
});
export const MUNDO = {
  noche: {
    n: 'La noche entera',
    tipo: 'Toda la pizzería',
    min: 2,
    hz: 15,
    C: Abierto,
    que: 'Una pizzería enorme que cambia cada noche. Seis rondas: cada juego en su sala, a persiana cerrada, y en el turno de oficina, toda la pizzería para vosotros.',
    como: [
      'Corre, salta, lánzate y empuja. Mantén la B para bailar.',
      'Cada ronda es un juego distinto. El primer puesto gana 4 estrellas, el segundo 2 y el tercero 1.',
      'Bate y granadas para todos, solo contra los animatrónicos. Por la espalda caen de un palazo.',
      'Una habilidad al azar en cada ronda y al reaparecer. Las cajas con interrogante la cambian.',
    ],
  },
  ...Object.fromEntries(LISTA.map((k) => [k + '3', uno(k)])),
};
