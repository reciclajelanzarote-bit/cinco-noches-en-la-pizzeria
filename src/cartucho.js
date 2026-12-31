// El juego colgado de las recreativas. La primera vez que te coge cada muñeco se enciende solo y te enseña, en cuadraditos,
// quién va dentro: los cuatro guardias de antes. No se puede ganar. Aquí las reglas; al final, la pantalla.
export const LADO = 8,
  AN = 160,
  AL = 120;
const { hypot, abs, min, max, floor, sign, random } = Math;
// # pared, S guardia, M muñeco, 1-9 lo que hay que ir a buscar, n niño, t mesa, c cable, a agua
// pared, suelo, suelo y canto de cada año
const TONO = {
  1: ['#8a5220', '#241a10', '#302316', '#52300f'],
  2: ['#3c7a46', '#14221a', '#1e2f24', '#1e4626'],
  3: ['#7a4c86', '#1e1426', '#2c1c34', '#48265a'],
  4: ['#4a9aa0', '#1a2a2c', '#26393a', '#1e5a60'],
};
export const CINTAS = {
  bruno: {
    n: 1,
    ano: '2018',
    lema: 'COGE EL TELÉFONO',
    haz: 'quieto',
    orden: 'NO TE MUEVAS: CONTESTA',
    pistas: ['NO LE DES LA ESPALDA', 'SIGUE SONANDO', 'HOLA, SOY MARGA'],
    fin: 'GUARDIA 1. LE CONTESTÓ.',
    m: `
####################
#S.......#.........#
#........#..t...t..#
#..t..t..#.........#
#........#..t...t..#
#........1.........#
####..####.........#
#........#######.###
#........#.........#
#..t..t..#..t..2...#
#........#.........#
#.................3#
#M.......#.........#
####################`,
  },
  tima: {
    n: 2,
    ano: '2019',
    lema: 'ARREGLA LA LUZ',
    haz: 'lados',
    orden: 'IZQUIERDA Y DERECHA: TRENZA',
    pistas: ['UN CABLE MORDIDO', 'OTRO. ESTÁ HÚMEDO', 'NO SON CABLES'],
    fin: 'GUARDIA 2. ERA SU PELO.',
    m: `
####################
#..c...#......#....#
#..1...#......#.t..#
#......#..t......c.#
#......#.........2.#
###.####......#....#
#.............#....#
#.....S.......######
#.............#....#
###.#####.........##
#.......#.....#....#
#..t.c..#..t..#..M.#
#....3..#.....#....#
####################`,
  },
  otto: {
    n: 3,
    ano: '2021',
    lema: 'LLEGA A LA PUERTA',
    haz: 'baila',
    orden: 'BAILA. PARA CUANDO SUENE',
    pistas: ['QUIETO CUANDO SUENE', 'NADIE SE RÍE YA', 'LA PUERTA ESTÁ PINTADA'],
    fin: 'GUARDIA 3. NO HABÍA SALIDA.',
    m: `
####################
#S.................#
#..n.n....n.n......#
#.ttttt..ttttt.....#
#..n.n....n.n...1..#
#..................#
#......M...........#
#..................#
#..n.n....n.n......#
#.ttttt..ttttt.....#
#..n.n....n.n......#
#....2.............#
#.................3#
####################`,
  },
  tiko: {
    n: 4,
    ano: '2024',
    lema: 'LÁVATE LAS MANOS',
    haz: 'frota',
    orden: 'ARRIBA Y ABAJO: FROTA',
    pistas: ['NO SALE', 'ESTA AGUA ESTÁ SUCIA', 'NO ES TUYA'],
    fin: 'GUARDIA 4. NO SE LAVÓ A TIEMPO.',
    m: `
####################
#M..........#......#
#...........#..aa..#
#...t...t...#..1...#
#...........#......#
#..................#
#########...#......#
#aa.........########
#2.....t...........#
#......t.......t...#
#..............t...#
#.....S....###.....#
#..........#aa3....#
####################`,
  },
};
// Los recuerdos: un juego por cada noche superada, que cuenta la historia en orden. Estos sí se pueden ganar:
// si te encuentran, vuelves a tu sitio y conservas lo que ya has hecho.
// Cada uno con su plano, con quien lo vivió y con su estampa al acabar.
const R = (quien, mapa, o) => ({ rec: true, quien, n: CINTAS[mapa].n, ...o });
export const RECUERDOS = {
  r1: R('bruno', 'bruno', {
    yo: 'anselmo',
    cose: true, // hay que llevarle cada corazón a él
    titulo: 'Los corazones',
    ano: '1987',
    lema: 'DALES UN CORAZÓN',
    haz: 'quieto',
    orden: 'QUIETO: COSE EL CORAZÓN',
    pistas: ['LA CUCHARA DE LA ABUELA', 'UNA CUERDA DE TIMPLE', 'ELLOS SE QUEDAN SIEMPRE'],
    fin: ['NELA SALE SENTADA EN LAS FOTOS.', 'LLEVABA CANSADA TODO EL MES.'],
    m: `
####################
#1....#......#....2#
#.ttt.#.tttt.#.ttt.#
#..................#
#.ttt.#.tttt.#.ttt.#
#.....#..M...#.....#
###.###......###.###
#..................#
#..tttt..##..tttt..#
#........##........#
#.##............##.#
#.#....tttttt....#.#
#S.......3.........#
####################`,
  }),
  r2: R('tima', 'tima', {
    yo: 'anselmo',
    apagon: true, // sin luz: solo se ve cuando suena el teléfono
    titulo: 'El teléfono',
    ano: '1989',
    lema: 'ES EL HOSPITAL',
    haz: 'lados',
    orden: 'IZQUIERDA Y DERECHA: COSE',
    pistas: ['¿VIENES ESTA NOCHE, PAPÁ?', 'CUATRO PUNTADAS MÁS', 'MAÑANA. MAÑANA VOY.'],
    fin: ['NO LLEGASTE A TIEMPO.', 'ELLA SIGUE ESCONDIDA.'],
    m: `
####################
#S.....#.........1.#
#.####.#.#########.#
#.#....#.....#.....#
#.#.########.#.###.#
#.#........#...#...#
#.########.#####.#.#
#........#.......#.#
#####.##.####.####.#
#..M..#.....#......#
#.###.#####.#.####.#
#.#3........#....#.#
#...#######......2.#
####################`,
  }),
  r3: R('otto', 'otto', {
    yo: 'anselmo',
    titulo: 'Las cintas',
    ano: '1991',
    lema: 'CORTA ESA PALABRA',
    haz: 'baila',
    orden: 'SIGUE LAS FLECHAS. SI SUENA, QUIETO',
    pistas: ['AL FINAL DICE ADIÓS', 'NO LO DIGAS', 'ASÍ NADIE SE VA'],
    fin: ['CUATRO AMIGOS QUE NO SE VAN.', 'FALTA UN TRAJE. EL TUYO.'],
    m: `
####################
#3.......n.......2.#
#...n.........n....#
#......n...n.......#
#..n............n..#
#.....n......n.....#
#.........M........#
#.....n......n.....#
#..n............n..#
#......n...n.......#
#...n.........n....#
#........n.......1.#
#S.................#
####################`,
  }),
  r4: R('tiko', 'tiko', {
    yo: 'ramon',
    cuenta: true, // cada diez segundos hay que estar escondido
    titulo: 'El primer guardia',
    ano: '1993',
    lema: 'ALGUIEN CUENTA HASTA DIEZ',
    haz: 'frota',
    orden: 'ARRIBA Y ABAJO: BUSCA',
    pistas: ['LA PRIMERA CINTA', 'LA SEGUNDA CINTA', 'LA LLAVE ESTÁ EN LA CAJA'],
    fin: ['A RAMÓN NO LO ENCONTRARON.', 'EL MUÑECO PESABA MÁS.'],
    m: `
####################
#1....t......t....2#
#.ttt.t.tttt.t.ttt.#
#.t...t....t.....t.#
#.t.tttttt.ttttt.t.#
#...t....t.....t...#
#.ttt.tt.t.ttt.ttt.#
#.....t..M...t.....#
#.ttt.t.tttt.t.ttt.#
#.t............t.t.#
#.t.tttt.tt.tttt.t.#
#...t....3.....t...#
#S.....tt..tt......#
####################`,
  }),
  r5: R('tiko', 'tima', {
    yo: 'marga',
    titulo: 'Marga',
    ano: '2017',
    lema: 'ENCIENDE EL SISTEMA',
    haz: 'memoria',
    orden: 'MIRA LAS FLECHAS Y REPÍTELAS',
    pistas: ['LA OFICINA', 'LAS MÁQUINAS', 'EL ESCENARIO'],
    fin: ['EN EL DIBUJO HAY DOS NIÑAS.', 'UNA ES NELA. LA OTRA, TÚ.'],
    m: `
####################
#......#.....#....1#
#..tt..#..c..#.tt..#
#......#..c..#.....#
#..S......c........#
#......#..c..#.....#
###..###..c..###..##
#........cc........#
#.##.....M.....##..#
#.#2...........3#..#
#.##..tttttt...##..#
#....t......t......#
#..................#
####################`,
  }),
  r6: R('otto', 'bruno', {
    yo: 'marga',
    despedida: true, // al final no se huye
    titulo: 'Adiós, Nela',
    ano: '2017',
    lema: 'DILE LO QUE NADIE DIJO',
    haz: 'quieto',
    orden: 'QUIETO: ESCUCHA LA CINTA',
    pistas: ['UNA CINTA SIN ETIQUETA', 'DOS LÁPICES ROJOS', 'PUEDES DEJAR DE BUSCAR'],
    fin: ['ADIÓS, NELA.', 'POR FIN CONTESTA: ADIÓS.'],
    m: `
####################
#.....#........#..3#
#.tt..#..t..t..#...#
#.....#........#...#
#..1..##.####.##.###
#.....#........#...#
###.###..tttt..#...#
#........t..t......#
#.####...t..t..##..#
#.#..#.......M..#..#
#.#2.....####...#..#
#.#..#...#......#..#
#..S.#.....tt......#
####################`,
  }),
};
// lo que pasaba, antes de empezar
const ANTES = {
  r1: ['NELA LLEVA UN MES CANSADA.', 'COSE A SUS AMIGOS.'],
  r2: ['SUENA EL TELÉFONO.', 'ACABA ESTO ANTES DE IR.'],
  r3: ['QUEDAN SUS CINTAS.', 'HAY UNA PALABRA QUE SOBRA.'],
  r4: ['TU PRIMERA NOCHE.', 'ALGUIEN CUENTA EN EL TALLER.'],
  r5: ['TRES TERMINALES', 'Y TE VAS A CASA.'],
  r6: ['QUEDA UNA CINTA', 'SIN ETIQUETA.'],
};
export function portada(g, G) {
  g.fillStyle = '#000';
  g.fillRect(0, 0, AN, AL);
  letras(g, G.c.ano, null, 18, '#8a8078', 2);
  letras(g, G.c.titulo.toUpperCase(), null, 38, '#ffe060', 1);
  ANTES[G.id].forEach((t, i) => letras(g, t, null, 56 + i * 10, i ? '#c02018' : '#e8e0d0'));
  // tú y quien te va a buscar, frente a frente bajo una lámpara
  const yo = GENTE[G.c.yo];
  brillo(g, 80, 100, 44, 'rgba(150,100,50,.4)');
  figura(g, yo.L, yo.T, 56, 108, false, 3);
  figura(g, BICHO[G.k], TINTA[G.k], 106, 108, true, 2.6);
}
// cómo persigue cada uno: en los recuerdos se dice antes, que para eso se pueden ganar
const REGLA = {
  bruno: 'Solo avanza cuando no lo miras: gírate hacia él para pararlo.',
  tima: 'Cerca se queda quieta. Viene cuando te alejas.',
  otto: 'Se acerca a tientas. Cuando suene el aro azul, no pulses nada.',
  tiko: 'Pisa donde has pisado: no vuelvas sobre tus pasos.',
};
const PROPIA = {
  r1: 'Coge cada corazón y cóseselo a él. Se para mientras lo miras.',
  r2: 'No hay luz. Cuando suena el teléfono lo ves todo y ella se para.',
  r4: 'Cuenta hasta diez. Al llegar, quédate quieto junto a una mesa.',
  r5: 'Mira las flechas de cada terminal y repítelas. Él sigue tus pasos.',
  r6: 'Cuando suene el aro azul, no pulses nada. Al final no huyas.',
};
export class Cinta {
  constructor(k) {
    const C = (this.c = CINTAS[k] || RECUERDOS[k]);
    this.k = C.quien || k;
    this.id = k;
    this.f = C.m.trim().split('\n');
    this.metas = [];
    this.t = this.q = 0;
    this.i = 0;
    this.fase = 'juega'; // juega, coge, traje, fin
    this.ev = [];
    this.pasos = [];
    this.f.forEach((l, y) =>
      [...l].forEach((v, x) => {
        const p = { x: x * LADO + 4, y: y * LADO + 4 };
        if (v === 'M') this.casa = p;
        if (v === 'S') ((this.ini = p), (this.p = { ...p, dx: 0, dy: 1, v: 0 }));
        else if (v === 'M') this.b = { ...p, v: 0 };
        else if (v > '0' && v <= '9') this.metas[v - 1] = p;
      }),
    );
  }
  solido(x, y) {
    return '#tn'.includes(this.f[floor(y / LADO)]?.[floor(x / LADO)] ?? '#');
  }
  // adónde hay que ir ahora
  objetivo() {
    return this.lleva || this.adios ? this.b : this.metas[this.i];
  }
  // junto a una mesa, en cualquiera de las ocho casillas
  tapado() {
    const x = floor(this.p.x / LADO),
      y = floor(this.p.y / LADO);
    return [-1, 0, 1].some((i) => [-1, 0, 1].some((j) => this.f[y + j]?.[x + i] === 't'));
  }
  get suena() {
    return !!this.c.apagon && this.t % 4.5 < 1.1;
  }
  mueve(o, dx, dy, r = 2.6) {
    const ok = (x, y) => ![-r, r].some((a) => [-r, r].some((b) => this.solido(x + a, y + b)));
    if (ok(o.x + dx, o.y)) o.x += dx;
    if (ok(o.x, o.y + dy)) o.y += dy;
  }
  // I: { x, y } de -1 a 1
  paso(dt, I) {
    this.t += dt;
    this.q += dt;
    const { p, b } = this;
    if (this.fase === 'coge' && this.q > 1.1) return this.pon('traje');
    if (this.fase === 'traje' && this.q > 5.2) return this.pon('fin');
    if (this.fase === 'cae' && this.q > 1.3) {
      // a tu sitio; lo que ya habías hecho se queda hecho
      Object.assign(p, this.huida ? this.metas[2] : this.ini, { v: 0 });
      Object.assign(b, this.casa, { v: 0, i: 0 });
      this.pasos.length = 0;
      this.obra = null;
      this.ira = 0;
      return this.pon('juega');
    }
    if (this.fase !== 'juega') return;
    const m = this.objetivo(),
      obra = this.obra;
    if (this.c.cuenta) {
      this.corre = max(0, (this.corre || 0) - dt);
      if (floor(this.t / 10) > floor((this.t - dt) / 10)) {
        // ¡diez! Si estás escondido pasa de largo y vuelve a su sitio; si no, echa a correr
        if (hypot(I.x, I.y) < 0.2 && this.tapado()) {
          Object.assign(b, this.casa, { v: 0, i: 0 });
          this.pasos.length = 0;
          this.ev.push('libra');
        } else {
          this.corre = 3;
          this.ev.push('huida');
        }
      }
    }
    this.toca = false; // solo cuenta lo que se pulsa en este instante
    if (obra) {
      // con las manos ocupadas no se anda: o acabas, o te alcanza
      if (this.haz(I, dt)) {
        this.obra = null;
        this.ev.push('coge');
        if (this.adios) return this.pon('gana');
        if (this.lleva) {
          // cosido: se vuelve a su sitio con su corazón puesto
          this.lleva = false;
          Object.assign(b, this.casa);
        }
        if (++this.i >= this.metas.length && this.c.despedida) ((this.adios = true), (this.oye = false));
        else if (this.i >= this.metas.length) {
          if (!this.c.rec) {
            this.detras();
            return this.pon('coge');
          }
          // con lo último en la mano, todavía hay que salir de allí
          this.huida = true;
          this.metas.push(this.ini);
          this.ev.push('huida');
        }
      }
    }
    const l = hypot(I.x, I.y);
    p.v = 0;
    if (l > 0.2 && !this.obra) {
      const v = 34 * min(1, l);
      if (abs(I.x) > abs(I.y)) ((p.dx = sign(I.x)), (p.dy = 0));
      else ((p.dy = sign(I.y)), (p.dx = 0));
      p.v = v;
      this.mueve(p, (I.x / l) * v * dt, (I.y / l) * v * dt);
      const u = this.pasos.at(-1);
      if (!u || hypot(u.x - p.x, u.y - p.y) > 3) this.pasos.push({ x: p.x, y: p.y });
    }
    if (this.huida && hypot(this.ini.x - p.x, this.ini.y - p.y) < 6) return this.pon('gana');
    if (!obra && !this.obra && !this.huida) {
      const h = this.objetivo(),
        cerca = hypot(h.x - p.x, h.y - p.y),
        // a él solo se le puede coser o hablar de frente
        mira = cerca < 1 || ((h.x - p.x) * p.dx + (h.y - p.y) * p.dy) / cerca >= 0.35;
      if (h === b ? cerca < 11 && (this.adios || mira) : cerca < 6) {
        if (this.c.cose && !this.lleva) {
          this.lleva = true;
          this.ev.push('coge');
        } else this.obra = this.nueva();
      }
    }
    const d = hypot(p.x - b.x, p.y - b.y) || 1,
      ux = (p.x - b.x) / d,
      uy = (p.y - b.y) / d;
    b.v = 0;
    if (this.adios) return; // ya no persigue: espera
    if (this.k === 'bruno') {
      // quieto mientras el guardia mira hacia él
      if (-ux * p.dx - uy * p.dy < 0.35) b.v = 15 + this.i * 5;
    } else if (this.k === 'tima') b.v = d > 58 - min(this.i, 2) * 17 ? 24 : 0;
    else if (this.k === 'otto') {
      const c = this.t % 3.4;
      this.oye = c > 2.5;
      // en los recuerdos hay un tercio de segundo para soltar las teclas
      if (c > (this.c.rec ? 2.85 : 2.5) && (p.v > 0 || this.toca)) this.ira = 0.7;
      this.ira = max(0, (this.ira || 0) - dt);
      b.v = this.ira ? 46 : this.c.rec ? 5 : 0; // en los recuerdos no para del todo: se acerca a tientas
    } else {
      // el tiburón no va hacia ti: pisa donde has pisado
      const u = this.pasos[(b.i ||= 0)];
      if (u && this.pasos.length - b.i > (this.corre ? 0 : 9 - this.i * 2)) {
        const e = hypot(u.x - b.x, u.y - b.y);
        if (e < 1.5) b.i++;
        else {
          b.x += ((u.x - b.x) / e) * min(e, (31 + this.i * 2) * (this.c.rec ? 1.15 : 1) * (this.corre ? 1.4 : 1) * dt);
          b.y += ((u.y - b.y) / e) * min(e, (31 + this.i * 2) * (this.c.rec ? 1.15 : 1) * (this.corre ? 1.4 : 1) * dt);
        }
      }
    }
    if (this.c.rec && this.k === 'tima') b.v *= 1.3;
    if (this.huida && this.k !== 'tima') b.v *= 1.25; // ella ya corre más: con el apretón no se le escapaba nadie
    if (this.suena) b.v = 0;
    if (b.v) {
      // los muñecos atraviesan las mesas; las paredes, no
      const lib = (x, y) => this.f[floor(y / LADO)]?.[floor(x / LADO)] !== '#';
      if (lib(b.x + ux * 4, b.y)) b.x += ux * b.v * dt;
      if (lib(b.x, b.y + uy * 4)) b.y += uy * b.v * dt;
    }
    // con el corazón en la mano y mirándolo, se puede llegar hasta él
    if (d < 7 && !(this.lleva && !b.v)) this.pon(this.c.rec ? 'cae' : 'coge');
  }
  nueva() {
    const O = { p: 0, u: 0, f: floor(this.t * 7) % 4 };
    if (this.c.haz === 'memoria') {
      O.seq = Array.from({ length: 3 + (this.i > 1) }, () => floor(random() * 4));
      O.k = 0;
      O.ver = O.seq.length * 0.55;
    }
    return O;
  }
  // Cada cinta pide otra cosa con las mismas cuatro flechas
  haz(I, dt) {
    const O = this.obra,
      h = this.c.haz,
      n0 = O.p,
      pul = hypot(I.x, I.y) > 0.3;
    if (h === 'quieto') {
      // al teléfono hay que estarse quieto, aunque venga por detrás
      O.p = pul ? max(0, O.p - dt) : O.p + dt / (this.adios ? 3.5 : 1.7);
    } else if (h === 'memoria') {
      const d = pul ? (abs(I.x) > abs(I.y) ? (I.x < 0 ? 0 : 1) : I.y < 0 ? 2 : 3) : -1;
      if (O.ver > 0) O.ver -= dt;
      else if (d < 0) O.u = 1;
      else if (O.u) {
        O.u = 0;
        if (d === O.seq[O.k]) O.k++;
        else {
          // fallo: se vuelven a enseñar
          O.k = 0;
          O.ver = O.seq.length * 0.55;
          this.ev.push('mal');
        }
        O.p = O.k / O.seq.length;
      }
    } else if (h === 'baila') {
      // la flecha que sale, y solo cuando no suena
      const d = pul ? (abs(I.x) > abs(I.y) ? (I.x < 0 ? 0 : 1) : I.y < 0 ? 2 : 3) : -1;
      this.toca = d >= 0;
      if (d === O.f && !O.u) {
        O.p += 0.26;
        O.f = (O.f + 1 + (floor(this.t * 9) % 3)) % 4;
        O.u = 0.16;
      }
      O.u = max(0, O.u - dt);
    } else {
      const v = h === 'lados' ? I.x : I.y,
        u = abs(v) > 0.3 ? sign(v) : 0;
      if (u && u !== O.u) {
        O.u = u;
        O.p += 0.13;
      }
    }
    if (floor(O.p * 8) > floor(n0 * 8)) this.ev.push('obra');
    return O.p >= 1;
  }
  detras() {
    const { p, b } = this;
    b.x = p.x - p.dx * 9;
    b.y = p.y - p.dy * 9;
  }
  pon(f) {
    this.fase = f;
    this.q = 0;
    this.ev.push(f);
  }
}
// ---------- dibujo ----------
// letras de 3x5; cada número son los tres bits de una fila
const F = {
  A: '25755',
  B: '65656',
  C: '34443',
  D: '65556',
  E: '74647',
  F: '74644',
  G: '34553',
  H: '55755',
  I: '72227',
  J: '11152',
  K: '55655',
  L: '44447',
  M: '57755',
  N: '65555',
  O: '25552',
  P: '65644',
  Q: '25563',
  R: '65655',
  S: '34216',
  T: '72222',
  U: '55557',
  V: '55552',
  W: '55775',
  X: '55255',
  Y: '55222',
  Z: '71247',
  0: '75557',
  1: '26227',
  2: '61247',
  3: '71317',
  4: '55711',
  5: '74617',
  6: '34757',
  7: '71222',
  8: '75757',
  9: '75716',
  '.': '00002',
  ',': '00024',
  ':': '02020',
  '/': '11244',
  '?': '71202',
  '¿': '20247',
};
const LIMPIA = { Á: 'A', É: 'E', Í: 'I', Ó: 'O', Ú: 'U', Ñ: 'N' };
function letras(g, t, x, y, c, s = 1) {
  g.fillStyle = c;
  if (x === null) x = floor((AN - t.length * 4 * s) / 2);
  for (const q of t) {
    const m = F[LIMPIA[q] || q];
    if (m) for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if ((m[j] >> (2 - i)) & 1) g.fillRect(x + i * s, y + j * s, s, s);
    if (LIMPIA[q]) g.fillRect(x + s, y - 2 * s, q === 'Ñ' ? 2 * s : s, s);
    x += 4 * s;
  }
}
// cada letra, un color; los puntos no pintan
const TINTA = {
  bruno: { a: '#7a4a24', b: '#c08a50', r: '#c01810', o: '#ffffff', n: '#140a06' },
  tima: { a: '#d8ccb4', b: '#f4d8d0', r: '#c01810', o: '#ff3030', n: '#140a06' },
  otto: { a: '#4a5a8a', b: '#a8b8d0', r: '#c01810', o: '#e8f4ff', n: '#e0a020' },
  tiko: { a: '#2a7a86', b: '#c8e0dc', r: '#c01810', o: '#ffe040', n: '#ffffff' },
};
const BICHO = {
  bruno: [
    '.aa....aa.',
    '.aaaaaaaa.',
    '.aoaaaaoa.',
    '.aabbbbaa.',
    '..bnnnnb..',
    '.aarrrraa.',
    'aabbrrbbaa',
    'a.bbrbbb.a',
    'r.bbbbrb.r',
    '..aa..aa..',
    '..aa..aa..',
    '.aaa..aaa.',
  ],
  tima: [
    '..a....a..',
    '..a....a..',
    '..ab..ba..',
    '..aaaaaa..',
    '..aoaaoa..',
    '..aarraa..',
    '.a.rnnr.a.',
    'a..brrb..a',
    'r..bbbb..r',
    '...a..a...',
    '..aa..aa..',
    '..aa..aa..',
  ],
  otto: [
    '.a......a.',
    '.aaaaaaaa.',
    '.aooaaooa.',
    '.aooaaooa.',
    '..aannaa..',
    '.aabnnbaa.',
    'aabbrrbbaa',
    'aabrbbbbaa',
    'aaabbrbaaa',
    '..aaaaaa..',
    '...n..n...',
    '..nn..nn..',
  ],
  tiko: [
    '....aa....',
    '...aaaa...',
    '..aaaaaa..',
    '.aoaaaaoa.',
    '.aaaaaaaa.',
    '.bnrnrnrb.',
    '.brnrnrnb.',
    'aabbbbbbaa',
    'a.bbrbbb.a',
    '..aabbaa..',
    '..aa..aa..',
    '.aaa..aaa.',
  ],
};
const GUARDIA = ['..zz..', '.zzzz.', '..pp..', '.uuuu.', 'puuuup', '.uuuu.', '..ll..', '.l..l.'],
  GT = { z: '#28407a', p: '#e0a880', u: '#4a78c0', l: '#54648c' };
// quién eres en cada recuerdo: el padre con su delantal, el guardia y la técnica con su coleta
const GENTE = {
  anselmo: { n: 'Eres Anselmo.', L: ['.zzzz.', '.zppz.', '..pp..', '.uddu.', 'pudduP', '.dddd.', '..ll..', '.l..l.'], T: { z: '#9a9088', p: '#e0a880', P: '#e0a880', u: '#d8d0c0', d: '#7a3a20', l: '#3a2a20' } },
  ramon: { n: 'Eres Ramón, el guardia.', L: GUARDIA, T: GT },
  marga: { n: 'Eres Marga.', L: ['..zz..', '.zzzz.', 'z.pp..', 'zuuuu.', 'puuuup', '.uyyu.', '..ll..', '.l..l.'], T: { z: '#b04a18', p: '#e8b890', u: '#3a8a58', y: '#e8c030', l: '#2a3050' } },
};
const dibuja = (g, L, T, x, y, esp = false) => {
  x = floor(x);
  y = floor(y);
  L.forEach((l, j) =>
    [...l].forEach((v, i) => {
      if (!T[v]) return;
      g.fillStyle = T[v];
      g.fillRect(x + (esp ? l.length - 1 - i : i), y + j, 1, 1);
    }),
  );
};
const figura = (g, L, T, x, y, esp, e = 1.5) => {
  const w = L[0].length * e,
    h = L.length * e;
  g.fillStyle = 'rgba(0,0,0,.55)';
  g.fillRect(x - w * 0.42, y - 1, w * 0.84, 2);
  g.fillRect(x - w * 0.3, y + 1, w * 0.6, 0.5);
  for (const [cx, cy, T2] of [
    [-0.5, 0, 0],
    [0.5, 0, 0],
    [0, -0.5, 0],
    [0, 0.5, 0],
    [0, 0, T],
  ])
    L.forEach((l, j) =>
      [...l].forEach((v, i) => {
        if (!T[v]) return;
        g.fillStyle = T2 ? T2[v] : '#050304';
        g.fillRect(floor((x - w / 2 + (esp ? l.length - 1 - i : i) * e + cx) * 2) / 2, floor((y - h + j * e + cy) * 2) / 2, e, e);
        // la luz le da de un lado y el otro se queda a oscuras
        if (T2 && v !== 'o') {
          g.fillStyle = (esp ? l.length - 1 - i : i) < l.length / 2 ? 'rgba(255,230,190,.13)' : 'rgba(0,0,0,.26)';
          g.fillRect(floor((x - w / 2 + (esp ? l.length - 1 - i : i) * e) * 2) / 2, floor((y - h + j * e) * 2) / 2, e, e);
        }
      }),
    );
};
// las estampas del final: los mismos muñecos en grande, y lo que quedó de cada año
const COSAS = {
  corazon: ['.rr.rr.', 'rrrrrrr', 'rrRrrrr', '.rrrrr.', '..rrr..', '...r...'],
  telefono: [
    '....kkkkkkkkkkkk....',
    '..kkkggggggggggkkk..',
    '.kkkkk........kkkkk.',
    '.kkkkk..c..c..kkkkk.',
    '......c..cc..c......',
    '......kkkkkkkk......',
    '.....kkwwwwwwkk.....',
    '....kkwwkwkwwwkk....',
    '....kkwwwwwwwwkk....',
    '...kkkwwkwkwwwkkk...',
    '...kkkkwwwwwwkkkk...',
    '...kkkkkkkkkkkkkk...',
  ],
  dibujo: [
    'pppppppppppppppppppppppp',
    'ppppppppppppppppppyyyppp',
    'pppppmmpppppppmmppyyyppp',
    'ppppmsssmppppmsssmpppppp',
    'ppppmsksmppppmsksmpppppp',
    'pppppsssppppppsssppppppp',
    'ppppppvpppppppppvppppppp',
    'pppppvvvsssssssvvvpppppp',
    'ppppvvvvvpppppvvvvvppppp',
    'pppppsppspppppsppspppppp',
    'pppppsppspppppsppspppppp',
    'ppGGGGGGGGGGGGGGGGGGGGpp',
    'pppppppppppppppppppppppp',
  ],
  cinta: [
    'kkkkkkkkkkkkkkkkkkkkkkkk',
    'kggggggggggggggggggggggk',
    'kgwwwwwwwwwwwwwwwwwwwwgk',
    'kgwrrrrrrrrrrrrrrrrrrwgk',
    'kgwwkkkwwwwwwwwwwkkkwwgk',
    'kgwkwkwkkkkkkkkkkwkwkwgk',
    'kgwkkwkkwwwwwwwwkkwkkwgk',
    'kgwwkkkwwwwwwwwwwkkkwwgk',
    'kggggggggggggggggggggggk',
    'kggggkkkkkkkkkkkkkkggggk',
    'kggggkgkggggggggkgkggggk',
    'kkkkkkkkkkkkkkkkkkkkkkkk',
  ],
};
const COLOR = { r: '#c01810', R: '#ff8070', k: '#1a1a22', g: '#55555f', c: '#8a8a92', w: '#d8d0bc', p: '#e8e0d0', y: '#e8b020', m: '#5a2a10', s: '#2a201a', v: '#c01810', G: '#3a7a3a' };
const grande = (g, L, x, y, e) => {
  g.save();
  g.translate(x - (L[0].length * e) / 2, y);
  g.scale(e, e);
  dibuja(g, L, COLOR, 0, 0);
  g.restore();
};
function estampa(g, id) {
  if (id === 'r1') {
    figura(g, BICHO.bruno, TINTA.bruno, 80, 103, false, 4);
    grande(g, COSAS.corazon, 80, 76, 2);
  } else if (id === 'r2') grande(g, COSAS.telefono, 80, 58, 3.6);
  else if (id === 'r3') {
    ['bruno', 'tima', 'otto', 'tiko'].forEach((k, i) => figura(g, BICHO[k], TINTA[k], 28 + i * 26, 102, false, 2.4));
    // y el quinto, vacío
    figura(g, BICHO.bruno, { a: '#2a1010', b: '#1a0808', r: '#1a0808', o: '#000000', n: '#000000' }, 136, 102, false, 2.4);
  } else if (id === 'r4') {
    mancha(g, 80, 97, 14, 4, '#7a0c0a');
    figura(g, BICHO.tiko, TINTA.tiko, 80, 98, false, 3.3);
  } else if (id === 'r5') grande(g, COSAS.dibujo, 80, 56, 3.7);
  else if (id === 'r6') grande(g, COSAS.cinta, 80, 58, 3.6);
}
// ruido fijo: la misma mancha siempre en el mismo sitio
const az = (x, y, n = 0) => {
  const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453;
  return v - floor(v);
};
const mancha = (g, x, y, r, n, c) => {
  g.fillStyle = c;
  for (let j = -r; j <= r; j += 0.5)
    for (let i = -r; i <= r; i += 0.5)
      if (hypot(i, j * 1.3) < r * (0.55 + 0.45 * az(floor(i * 1.4), floor(j * 1.4), n))) g.fillRect(x + i, y + j, 0.5, 0.5);
};
// el local se pinta una vez: suelo gastado, sombra de los muros, sangre vieja, confeti y sillas caídas
function fondo(G) {
  const { c } = G,
    H = 8,
    q = document.createElement('canvas');
  q.width = AN * 2;
  q.height = AL * 2;
  const g = q.getContext('2d'),
    es = (x, y) => (G.f[y] || '')[x] || '#',
    [muro, s1, s2, junta] = TONO[c.n];
  g.scale(2, 2);
  g.fillStyle = '#000';
  g.fillRect(0, 0, AN, AL);
  G.f.forEach((l, y) =>
    [...l].forEach((v, x) => {
      const X = x * LADO,
        Y = y * LADO + H;
      if (v === '#') {
        g.fillStyle = junta;
        g.fillRect(X, Y, LADO, LADO);
        for (let f = 0; f < 3; f++)
          for (let i = -1; i < 3; i++) {
            const bx = X + i * 4 + (f % 2) * 2,
              a = max(X, bx),
              b = min(X + LADO, bx + 3.5);
            if (b <= a || az(x * 3 + i, y * 3 + f) > 0.94) continue;
            g.fillStyle = muro;
            g.fillRect(a, Y + f * 2.66, b - a, 2.1);
            const n = az(x * 3 + i, y * 3 + f, 2);
            g.fillStyle = n > 0.5 ? `rgba(255,240,210,${(n - 0.5) * 0.22})` : `rgba(0,0,0,${(0.5 - n) * 0.7})`;
            g.fillRect(a, Y + f * 2.66, b - a, 2.1);
            g.fillStyle = 'rgba(255,240,210,.14)';
            g.fillRect(a, Y + f * 2.66, b - a, 0.5);
          }
        if (es(x, y + 1) !== '#') {
          g.fillStyle = 'rgba(0,0,0,.5)';
          g.fillRect(X, Y + 6, LADO, 2);
          const n = az(x, y, 9);
          // en la cara que mira a la sala: carteles torcidos, chorretones y dibujos
          if (n > 0.86) {
            g.fillStyle = '#b8a888';
            g.fillRect(X + 2, Y + 1.5, 4, 5);
            g.fillStyle = '#7a1812';
            g.fillRect(X + 3, Y + 2.5, 2, 1.5);
            g.fillStyle = '#2a201a';
            g.fillRect(X + 2.5, Y + 5, 3, 0.5);
          } else if (n < 0.16) {
            g.fillStyle = '#5a0c0a';
            for (let i = 0; i < 5; i++) g.fillRect(X + 1 + i * 1.3, Y + 2, 0.8, 2 + az(x, i, 4) * 5);
          }
        }
        return;
      }
      g.fillStyle = (x + y) % 2 ? s1 : s2;
      g.fillRect(X, Y, LADO, LADO);
      for (let i = 0; i < 7; i++) {
        g.fillStyle = i % 2 ? 'rgba(255,235,200,.07)' : 'rgba(0,0,0,.4)';
        g.fillRect(X + floor(az(x, y, i) * 15) / 2, Y + floor(az(x, y, i + 20) * 15) / 2, i % 3 ? 0.5 : 1.5, 0.5);
      }
      g.fillStyle = 'rgba(0,0,0,.35)';
      g.fillRect(X, Y, LADO, 0.5);
      g.fillRect(X, Y, 0.5, LADO);
      if (es(x, y - 1) === '#') {
        g.fillStyle = 'rgba(0,0,0,.5)';
        g.fillRect(X, Y, LADO, 2.5);
        g.fillStyle = 'rgba(0,0,0,.25)';
        g.fillRect(X, Y + 2.5, LADO, 1.5);
      }
      if (es(x - 1, y) === '#') {
        g.fillStyle = 'rgba(0,0,0,.35)';
        g.fillRect(X, Y, 1.5, LADO);
      }
      if (v !== '.' && v !== ' ') return;
      const n = az(x, y, 31);
      if (n > 0.95) mancha(g, X + 4, Y + 4, 4 + az(x, y, 3) * 3, x + y, 'rgba(96,10,8,.85)');
      else if (n > 0.9)
        for (let i = 0; i < 6; i++) {
          g.fillStyle = ['#c8a030', '#a03028', '#3a7a88'][i % 3];
          g.fillRect(X + az(x, i, 5) * 7, Y + az(i, y, 6) * 7, 1, 0.5);
        }
      else if (n < 0.035) {
        // silla volcada
        g.fillStyle = '#54361e';
        g.fillRect(X + 1.5, Y + 3, 5, 1);
        g.fillRect(X + 1.5, Y + 3, 1, 4);
        g.fillRect(X + 5, Y + 1, 1, 5);
        g.fillStyle = '#2a190e';
        g.fillRect(X + 1.5, Y + 6.5, 5, 0.5);
      }
    }),
  );
  return q;
}
const brillo = (g, x, y, r, c) => {
  const q = g.createRadialGradient(x, y, 0, x, y, r);
  q.addColorStop(0, c);
  q.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalCompositeOperation = 'lighter';
  g.fillStyle = q;
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.globalCompositeOperation = 'source-over';
};
export function pinta(g, G) {
  const { p, b, c, k } = G,
    H = 8; // la franja de arriba es para el texto
  g.fillStyle = '#000';
  g.fillRect(0, 0, AN, AL);
  if (G.fase === 'gana') {
    // lo que pasó, contado despacio
    letras(g, c.ano, null, 6, '#8a8078');
    letras(g, c.pistas.at(-1), null, 16, '#ffe060');
    g.globalAlpha = min(1, G.q / 1.5);
    estampa(g, G.id);
    g.globalAlpha = 1;
    c.fin.forEach((t, i) => G.q > 0.6 + i * 1.8 && letras(g, t, null, 34 + i * 10, i ? '#c02018' : '#e8e0d0'));
    if (G.q > 4.5) letras(g, 'RECUERDO RECUPERADO', null, 108, '#ffe060');
    return;
  }
  if (G.fase === 'traje' || G.fase === 'fin') {
    const q = G.fase === 'fin' ? 9 : G.q;
    // el traje, abierto y vacío; luego, no
    const X = 72;
    g.fillStyle = '#1a0a0a';
    g.fillRect(40, 84, 80, 1);
    if (q < 1.6) dibuja(g, GUARDIA, GT, X - 16 + min(1, q / 1.4) * 18, 76);
    const T = TINTA[k];
    g.save();
    g.translate(X - 5, 60);
    g.scale(2, 2);
    dibuja(g, BICHO[k], q < 1.6 ? { ...T, o: '#000', r: '#000' } : { ...T, o: q > 2.4 ? T.o : '#000' }, 0, 0);
    g.restore();
    if (q > 1.6) {
      g.fillStyle = '#b01010';
      for (let i = 0; i < min(26, (q - 1.6) * 16); i++) g.fillRect(X + ((i * 7) % 22) - 6, 84 + ((i * 5) % 9), 2, 1);
    }
    if (q > 2.2) letras(g, c.fin, null, 30, '#e8e0d0');
    if (q > 3.2) letras(g, c.n === 4 ? 'QUEDA UN TRAJE. ES DE TU TALLA.' : `TRAJES LLENOS ${c.n}/5`, null, 42, '#c02018');
    return;
  }
  // la cámara va pegada al guardia: se ve todo más grande y no sabes qué hay más allá
  const Z = 1.5,
    mx = AN / 2 / Z,
    my = (AL - H) / 2 / Z,
    cx = max(mx, min(AN - mx, p.x)),
    cy = max(H + my, min(AL - my, p.y + H));
  g.save();
  g.translate(AN / 2, H + (AL - H) / 2);
  g.scale(Z, Z);
  g.translate(-cx, -cy);
  g.drawImage((G.fon ||= fondo(G)), 0, 0, AN, AL);
  G.f.forEach((l, y) =>
    [...l].forEach((v, x) => {
      const X = x * LADO,
        Y = y * LADO + H;
      if (v === 't') {
        // mantel sucio, con lo que cuelga, y un plato a medio comer
        const iz = l[x - 1] !== 't',
          de = l[x + 1] !== 't';
        g.fillStyle = 'rgba(0,0,0,.5)';
        g.fillRect(X, Y + 7, LADO, 1.5);
        g.fillStyle = '#5a1214';
        g.fillRect(X, Y + 0.5, LADO, 7);
        g.fillStyle = '#93262a';
        g.fillRect(X + (iz ? 0.5 : 0), Y + 0.5, LADO - (iz ? 0.5 : 0) - (de ? 0.5 : 0), 4.5);
        g.fillStyle = '#b8483c';
        g.fillRect(X, Y + 0.5, LADO, 0.5);
        g.fillStyle = '#3a0a0c';
        for (let i = 0; i < 4; i++) g.fillRect(X + i * 2 + 0.5, Y + 5, 0.5, 2.5);
        g.fillStyle = '#d8d0bc';
        g.fillRect(X + 2.5, Y + 1.5, 3, 2.5);
        g.fillStyle = az(x, y) > 0.5 ? '#c07820' : '#7a100c';
        g.fillRect(X + 3, Y + 2, az(x, y, 1) > 0.5 ? 2 : 1, 1);
      } else if (v === 'a') {
        g.fillStyle = (floor(G.t * 3) + x) % 2 ? '#5a1418' : '#701a1c';
        g.fillRect(X, Y, LADO, LADO);
      } else if (v === 'c') {
        g.fillStyle = '#b8901c';
        for (let i = 0; i < 8; i++) g.fillRect(X + i, Y + 3 + ((i >> 1) % 2) * 2, 1, 1);
      } else if (v === 'n') {
        // niños con gorro que no se mueven; a partir de cierto punto, miran
        g.fillStyle = '#080506';
        g.fillRect(X + 1.5, Y - 0.5, 5, 9);
        g.fillStyle = '#c8a088';
        g.fillRect(X + 2, Y + 2, 4, 3);
        g.fillStyle = G.i ? '#1a1a1c' : '#e0c030';
        g.fillRect(X + 3, Y, 2, 2);
        g.fillRect(X + 2, Y + 5, 4, 3);
        g.fillStyle = G.i > 1 ? '#ff2010' : '#000';
        g.fillRect(X + 2, Y + 3, 1, 1);
        g.fillRect(X + 5, Y + 3, 1, 1);
      }
    }),
  );
  if (k === 'tiko')
    G.pasos.forEach((u, i) => {
      g.fillStyle = i % 3 ? '#7a1010' : '#a01814';
      g.fillRect(floor(u.x) - 1 + (i % 2) * 2, floor(u.y) + 2 + H, 2, 1);
    });
  if (G.huida) {
    // la puerta por la que se sale: marco, luz de fuera y la hoja entornada
    const { x, y } = G.ini;
    g.fillStyle = '#6a4a2a';
    g.fillRect(x - 5, y - 9 + H, 10, 13);
    g.fillStyle = '#e8f0c8';
    g.fillRect(x - 4, y - 8 + H, 8, 12);
    g.fillStyle = '#3a2414';
    g.fillRect(x - 4, y - 8 + H, 3, 12);
    brillo(g, x, y - 2 + H, 20, 'rgba(210,235,170,.45)');
  }
  const m = G.objetivo();
  if (m && m !== b && !G.huida && floor(G.t * 4) % 2) {
    g.fillStyle = '#ffe060';
    g.fillRect(m.x - 2, m.y - 2 + H, 4, 4);
    g.fillStyle = '#a07010';
    g.fillRect(m.x - 1, m.y - 1 + H, 2, 2);
  }
  if (G.obra) {
    // la barra de lo que haces y la mano que lo hace
    const x = floor(m.x) - 9,
      y = floor(m.y) + H + (m.y > 90 ? -26 : 9);
    if (c.haz === 'frota') {
      g.fillStyle = '#a01814';
      for (let i = 0; i < G.obra.p * 22; i++) g.fillRect(m.x - 8 + ((i * 7) % 17), m.y - 5 + H + ((i * 5) % 11), 2, 1);
    } else if (c.haz === 'lados') {
      g.fillStyle = '#d8ccb4';
      for (let i = 0; i < G.obra.p * 18; i++) g.fillRect(m.x - 9 + i, m.y + H - 3 + floor(Math.sin(i * 1.3) * 2.4), 1, 2);
    }
    g.fillStyle = '#000';
    g.fillRect(x - 1, y - 1, 20, 5);
    g.fillStyle = '#e8e0d0';
    g.fillRect(x, y, 18 * min(1, G.obra.p), 3);
  }
  if (k === 'otto' && G.oye) {
    g.strokeStyle = '#8fe9ff';
    g.beginPath();
    g.arc(floor(b.x), floor(b.y) + H, max(0, 6 + ((G.t % 3.4) - 2.5) * 60), 0, 7);
    g.stroke();
  }
  const al = b.v && floor(G.t * 6) % 2 ? -1 : 0,
    yo = () => figura(g, (GENTE[c.yo] || GENTE.ramon).L, (GENTE[c.yo] || GENTE.ramon).T, p.x, p.y + 4 + H + (p.v && floor(G.t * 8) % 2 ? -1 : 0), p.dx < 0),
    ella = () => figura(g, BICHO[k], TINTA[k], b.x, b.y + 5 + H + al, p.x < b.x, 1.5);
  if (p.y < b.y) (yo(), ella());
  else (ella(), yo());
  if (G.lleva) grande(g, COSAS.corazon, p.x, p.y + H - 19, 1);
  // solo se ve lo que alumbra la linterna; en la de Tima cada cable arreglado deja menos luz, y en el apagón casi nada
  const R =
      (c.apagon ? (G.suena ? 190 : 24) : k === 'tima' ? 46 - min(G.i, 2) * 10 : 108) *
      (1 + (az(floor(G.t * 11), 3) - 0.5) * 0.05),
    q = g.createRadialGradient(p.x, p.y + H, R * 0.18, p.x, p.y + H, R),
    os = G.suena ? 0.3 : k === 'tima' ? 1 : 0.74;
  q.addColorStop(0, 'rgba(0,0,0,0)');
  q.addColorStop(0.55, `rgba(0,0,0,${os * 0.3})`);
  q.addColorStop(1, `rgba(0,0,0,${os})`);
  g.fillStyle = q;
  g.fillRect(0, H, AN, AL - H);
  brillo(g, p.x, p.y + H, R * 0.5, 'rgba(120,92,52,.34)');
  // sus ojos se ven siempre
  BICHO[k].forEach((l, j) =>
    [...l].forEach((v, i) => {
      if (v !== 'o') return;
      const ex = b.x - 7.5 + (p.x < b.x ? 9 - i : i) * 1.5,
        ey = b.y + 5 + H + al - 18 + j * 1.5;
      g.fillStyle = '#ffe8c8';
      g.fillRect(floor(ex * 2) / 2, floor(ey * 2) / 2, 1.5, 1.5);
      brillo(g, ex + 0.7, ey + 0.7, 7, 'rgba(200,30,12,.55)');
    }),
  );
  if (m) brillo(g, m.x, m.y + H, 10 + 2 * Math.sin(G.t * 5), 'rgba(150,110,20,.5)');
  g.restore();
  if (m && (abs(m.x - cx) > mx || abs(m.y + H - cy) > my)) {
    // lo que buscas queda fuera: una marca en el borde dice por dónde
    g.fillStyle = '#ffe060';
    g.fillRect(
      max(1, min(AN - 4, AN / 2 + (m.x - cx) * Z)),
      max(H + 1, min(AL - 4, H + (AL - H) / 2 + (m.y + H - cy) * Z)),
      3,
      3,
    );
  }
  if (c.rec && G.fase === 'juega') {
    // cuanto más cerca, más rojo el borde
    const cerca = max(G.huida ? 0.35 : 0, 1 - hypot(b.x - p.x, b.y - p.y) / 55);
    if (cerca > 0) {
      const v = g.createRadialGradient(AN / 2, 64, 36, AN / 2, 64, 100);
      v.addColorStop(0, 'rgba(120,0,0,0)');
      v.addColorStop(1, `rgba(150,0,0,${cerca * (0.6 + 0.2 * Math.sin(G.t * (6 + cerca * 8)))})`);
      g.fillStyle = v;
      g.fillRect(0, H, AN, AL - H);
    }
  }
  g.fillStyle = '#000';
  g.fillRect(0, 0, AN, H);
  const fl = G.obra && c.haz === 'baila' && !G.oye ? G.obra.f : -1,
    FL = ['IZQUIERDA', 'DERECHA', 'ARRIBA', 'ABAJO'],
    O = G.obra;
  if (c.cuenta && G.fase === 'juega') {
    const n = 1 + floor(G.t % 10);
    g.fillStyle = 'rgba(0,0,0,.7)';
    g.fillRect(36, 12, 88, 9);
    if (G.corre) letras(g, 'TE HA VISTO: CORRE', null, 14, '#ff3020');
    else letras(g, n < 7 ? `CUENTA: ${n}` : `${n}. ESCÓNDETE`, null, 14, n < 7 ? '#8a8078' : floor(G.t * 6) % 2 ? '#ff3020' : '#ffe060');
  }
  if (O?.seq && G.fase === 'juega') {
    // la flecha que toca mirar, grande; luego, cuántas llevas
    const paso = O.seq.length * 0.55 - O.ver,
      i = floor(paso / 0.55);
    const Y = p.y > 60 ? 22 : 94; // que no tape a quien lo hace
    g.fillStyle = 'rgba(0,0,0,.75)';
    g.fillRect(30, Y, 100, 22);
    letras(g, O.ver > 0 ? (paso % 0.55 < 0.4 ? FL[O.seq[min(i, O.seq.length - 1)]] : '') : 'AHORA TÚ', null, Y + 4, O.ver > 0 ? '#8fe9ff' : '#ffe060', 2);
    for (let j = 0; j < O.seq.length; j++) {
      g.fillStyle = j < O.k ? '#ffe060' : '#55555f';
      g.fillRect(80 - O.seq.length * 4 + j * 8, Y + 17, 5, 3);
    }
  }
  if (G.adios) letras(g, G.obra ? 'ADIÓS, NELA' : 'ACÉRCATE Y DILE ADIÓS', 3, 2, '#ffe060');
  else if (G.lleva && !G.obra) letras(g, 'LLÉVASELO SIN DEJAR DE MIRARLO', 3, 2, '#ffe060');
  else if (G.obra)
    letras(g, fl < 0 ? (c.haz === 'baila' ? 'QUIETO' : c.orden) : FL[fl], 3, 2, '#ffe060');
  else if (k === 'otto' && G.oye) letras(g, 'SUENA: QUIETO', 3, 2, '#8fe9ff');
  else if (G.huida) letras(g, 'CORRE A LA PUERTA', 3, 2, floor(G.t * 5) % 2 ? '#ff3020' : '#ffe060');
  else letras(g, G.i ? c.pistas[G.i - 1] : c.lema, 3, 2, '#e8e0d0');
  letras(g, c.ano, AN - 18, 2, '#8a8078');
  if (G.fase === 'cae') {
    g.fillStyle = 'rgba(90,0,0,.8)';
    g.fillRect(0, H, AN, AL - H);
    letras(g, 'TE HA ENCONTRADO', null, 56, '#e8e0d0');
  }
  if (G.fase === 'coge') {
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = floor(G.q * 14) % 2 ? '#c01010' : '#fff';
    g.fillRect(0, 0, AN, AL);
    g.globalCompositeOperation = 'source-over';
  }
}
// ---------- la pantalla ----------
export function cartucho({ k, snd, reduced, fin }) {
  const G = new Cinta(k),
    el = document.createElement('section');
  el.id = 'cart';
  el.className = 'cart';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', `${G.c.rec ? 'Recuerdo' : 'Juego antiguo'} de ${G.c.ano}. ${G.c.lema}. Muévete con las flechas.`);
  el.innerHTML = `<div><canvas width="${AN * 2}" height="${AL * 2}"></canvas><i aria-hidden="true"></i></div><p>${G.c.rec ? `${GENTE[G.c.yo].n} ${PROPIA[G.id] || REGLA[G.k]}<br>` : ''}Flechas, W A S D o arrastra el dedo</p><button type="button" class="link">${G.c.rec ? 'Salir' : 'Saltar'}</button>`;
  document.body.append(el);
  const g = el.querySelector('canvas').getContext('2d'),
    ac = new AbortController(),
    op = { signal: ac.signal },
    T = {},
    I = { x: 0, y: 0 };
  g.scale(2, 2);
  let raf = 0,
    ant = 0,
    dedo = null,
    ya = false,
    np = 0,
    sonaba = false,
    late = 0,
    antes = G.c.rec ? 3.2 : 0; // la portada, antes de jugar
  document.activeElement?.blur?.();
  const cierra = () => {
    if (ya) return;
    ya = true;
    const gano = G.fase === 'gana';
    ac.abort();
    cancelAnimationFrame(raf);
    el.remove();
    fin(gano);
  };
  const D = { arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0], arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1] };
  addEventListener(
    'keydown',
    (e) => {
      const q = e.key.toLowerCase();
      if (antes > 0 && antes < 2.8 && (q === 'enter' || q === ' ')) antes = 0.001;
      if (q === 'escape') cierra();
      else if (D[q]) T[q] = 1;
      else return;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    { ...op, capture: true },
  );
  addEventListener('keyup', (e) => delete T[e.key.toLowerCase()], op);
  addEventListener('blur', () => Object.keys(T).forEach((q) => delete T[q]), op);
  el.addEventListener('pointerup', (e) => e.target.tagName !== 'BUTTON' && antes > 0 && antes < 2.8 && (antes = 0.001), op);
  el.addEventListener('pointerdown', (e) => e.target.tagName !== 'BUTTON' && (dedo = { x: e.clientX, y: e.clientY, i: e.pointerId }), op);
  el.addEventListener(
    'pointermove',
    (e) => {
      if (dedo?.i !== e.pointerId) return;
      const x = e.clientX - dedo.x,
        y = e.clientY - dedo.y,
        l = hypot(x, y);
      I.x = l > 10 ? x / max(l, 40) : 0;
      I.y = l > 10 ? y / max(l, 40) : 0;
    },
    op,
  );
  for (const q of ['pointerup', 'pointercancel']) el.addEventListener(q, () => ((dedo = null), (I.x = I.y = 0)), op);
  el.querySelector('button').onclick = cierra;
  const pi = (f, d, v = 0.05, to = f) => snd.tone({ f, to, type: 'square', d, g: v });
  const cuadro = (ms) => {
    raf = requestAnimationFrame(cuadro);
    const dt = min(0.05, (ms - (ant || ms)) / 1000);
    ant = ms;
    const v = Object.keys(T).reduce((a, q) => [a[0] + D[q][0], a[1] + D[q][1]], [0, 0]);
    // con mando: cruceta o palanca para andar, B para salir
    const m = [...(navigator.getGamepads?.() || [])].find((q) => q?.connected);
    if (m) {
      const pul = (i) => (m.buttons[i]?.pressed ? 1 : 0),
        eje = (i) => (abs(m.axes[i] || 0) > 0.4 ? m.axes[i] : 0);
      if (!v[0]) v[0] = pul(15) - pul(14) || eje(0);
      if (!v[1]) v[1] = pul(13) - pul(12) || eje(1);
      if (pul(1)) return cierra();
      if (antes > 0 && antes < 2.8 && pul(0)) antes = 0.001;
    }
    if (antes > 0) {
      antes -= dt;
      if (antes < 2.4 && (v[0] || v[1] || I.x || I.y)) antes = 0; // quien ya la ha leído, anda y ya
      if (antes > 0) return portada(g, G);
    }
    G.paso(dt, v[0] || v[1] ? { x: v[0], y: v[1] } : I);
    const suena = G.k === 'otto' && G.oye && G.fase === 'juega';
    if (suena && !sonaba) pi(1800, 0.3, 0.06, 700);
    sonaba = suena;
    if (G.suena && G.fase === 'juega' && floor(G.t * 12) % 2 && (np -= dt) < 0.1) pi(floor(G.t * 24) % 2 ? 880 : 700, 0.04, 0.035);
    if (G.c.cuenta && G.fase === 'juega' && floor(G.t) !== floor(G.t - dt)) pi(1 + floor(G.t % 10) > 6 ? 520 : 260, 0.06, 0.05);
    if (G.obra?.seq && G.obra.ver > 0) {
      const i = floor((G.obra.seq.length * 0.55 - G.obra.ver) / 0.55);
      if (i !== G.obra.dicho) pi([392, 523, 659, 784][G.obra.seq[(G.obra.dicho = i)] ?? 0], 0.25, 0.05);
    }
    if (G.c.rec && G.fase === 'juega') {
      const d = hypot(G.b.x - G.p.x, G.b.y - G.p.y);
      if (d < 60 && (late -= dt) < 0) {
        late = 0.22 + d / 90;
        snd.tone({ f: 62, to: 40, type: 'sine', d: 0.16, g: 0.16 });
      }
    }
    if (G.fase === 'gana' && G.q > 8) return cierra();
    if (G.fase === 'juega' && G.p.v && (np -= dt) < 0) {
      np = 0.22;
      pi(90 + random() * 14, 0.03, 0.035);
    }
    for (const e of G.ev.splice(0)) {
      if (e === 'gana') [523, 494, 392, 330].forEach((f, i) => setTimeout(() => !ya && pi(f, 0.5, 0.05), i * 450));
      else if (e === 'cae') pi(220, 0.9, 0.09, 50);
      else if (e === 'mal') pi(130, 0.3, 0.08, 90);
      else if (e === 'libra') pi(196, 0.5, 0.05, 98);
      else if (e === 'coge' && G.fase === 'juega') [220, 208, 156].forEach((f, i) => setTimeout(() => !ya && pi(f, 0.1), i * 110));
      else if (e === 'huida') [180, 190, 180, 240].forEach((f, i) => setTimeout(() => !ya && pi(f, 0.18, 0.07), i * 120));
      else if (e === 'obra') pi(330 + G.obra?.p * 200 || 330, 0.05, 0.05);
      else if (e === 'coge' && G.fase === 'coge') pi(1400, 1, 0.09, 60);
      else if (e === 'traje') [130, 123, 116, 98, 65].forEach((f, i) => setTimeout(() => !ya && pi(f, 0.5, 0.05), 500 + i * 620));
      else if (e === 'fin') return cierra();
    }
    pinta(g, G);
  };
  if (reduced) el.classList.add('quieto');
  raf = requestAnimationFrame(cuadro);
  return { G, cierra };
}
