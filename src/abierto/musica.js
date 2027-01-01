// Música y efectos del mundo abierto, sintetizados al vuelo. Cada baile lleva su tema propio, a su compás.
const F = (n) => 440 * 2 ** ((n - 69) / 12);
// Cada tema: 16 pasos por vuelta de 4 golpes. Bajo y melodía en semitonos sobre la tónica; acordes por compás
const TEMAS = {
  funk: {
    r: 45,
    k: 'x..x..x...x..x..',
    s: '....x.......x..x',
    h: 'x.xxx.xxx.xxx.xx',
    b: [0, , , 0, , 12, 0, , , 10, , 7, , 3, 5, ,],
    l: [, , 12, , 15, , 12, 10, , , 7, , 10, , , ,],
    a: [
      [0, 3, 7, 10],
      [5, 8, 12, 15],
    ],
    o: 'square',
    lp: 1500,
  },
  cumbia: {
    r: 50,
    k: 'x...x...x...x...',
    s: '..x...x...x...x.',
    h: 'x.xxx.xxx.xxx.xx',
    b: [0, , , , 7, , 12, , 0, , , , 7, , 4, ,],
    l: [12, , 11, , 12, , 16, , 14, , 12, , 11, , 7, ,],
    a: [
      [0, 4, 7],
      [7, 11, 14],
    ],
    o: 'triangle',
    lp: 3200,
  },
  electro: {
    r: 41,
    k: 'x.....x.x.x.....',
    s: '....x.......x...',
    h: 'xxxxxxxxxxxxxxxx',
    b: [0, 0, , 12, , 0, , 0, , 0, 12, , 3, , 5, ,],
    l: [24, , , 24, , , 19, , 24, , , 27, , , 22, ,],
    a: [
      [0, 7, 12],
      [3, 7, 10],
    ],
    o: 'sawtooth',
    lp: 900,
  },
  break: {
    r: 43,
    k: 'x.x.......x..x..',
    s: '....x..x.x..x..x',
    h: 'x.x.x.x.x.x.x.x.',
    b: [0, , 0, , , 10, , 12, , 0, , , 3, , 5, 6],
    l: [, , , 19, , 22, , 24, , , , 19, 17, , 15, ,],
    a: [
      [0, 3, 7],
      [0, 3, 10],
    ],
    o: 'square',
    lp: 1300,
  },
  soul: {
    r: 48,
    k: 'x......x..x.....',
    s: '....x.......x...',
    h: 'x.x.x.x.x.x.x.xx',
    b: [0, , , , , 7, , 9, 10, , , , 9, , 7, ,],
    l: [16, , , 14, , , 12, , , , 9, , 12, , 14, ,],
    a: [
      [0, 4, 7, 11],
      [5, 9, 12, 16],
    ],
    o: 'triangle',
    lp: 1900,
  },
  tarantela: {
    r: 52,
    k: 'x.....x.....x...',
    s: '...x.....x.....x',
    h: 'x.xx.xx.xx.xx.xx',
    b: [0, , , 7, , , 0, , , 7, , , 5, , 7, ,],
    l: [12, , 15, 14, , 12, 11, , 12, 14, , 15, 17, , 14, ,],
    a: [
      [0, 3, 7],
      [7, 11, 14],
    ],
    o: 'sawtooth',
    lp: 2600,
  },
  synth: {
    r: 45,
    k: 'x...x...x...x...',
    s: '....x.......x...',
    h: '..x...x...x...x.',
    b: [0, , 0, 0, , 0, 0, , -2, , -2, -2, , -2, 3, ,],
    l: [19, , , , 22, , , , 24, , 22, , 19, , 17, ,],
    a: [
      [0, 3, 7, 14],
      [-2, 2, 5, 12],
    ],
    o: 'sawtooth',
    lp: 1700,
  },
  trap: {
    r: 38,
    k: 'x......x..x.....',
    s: '........x.......',
    h: 'x.x.xxx.x.xxxxxx',
    b: [0, , , , , , , 0, , , 3, , , , , ,],
    l: [24, , , 27, , , 26, , , , 24, , , 19, , ,],
    a: [
      [0, 3, 7],
      [1, 5, 8],
    ],
    o: 'sine',
    lp: 1200,
    sub: 1,
  },
  polka: {
    r: 55,
    k: 'x...x...x...x...',
    s: '..x...x...x...x.',
    h: '................',
    b: [0, , , , -5, , , , 0, , , , -5, , , ,],
    l: [12, 12, 11, 12, 16, , 12, , 14, 14, 12, 14, 17, , 14, ,],
    a: [
      [0, 4, 7],
      [0, 4, 7],
    ],
    o: 'square',
    lp: 2400,
  },
  flamenco: {
    r: 52,
    k: 'x.....x.....x.x.',
    s: '..x.x...x.x...x.',
    h: 'x.xxx.xxx.xxx.xx',
    b: [0, , , , , , 1, , , , , , 3, , 1, ,],
    l: [12, , 13, 12, 10, , 8, , 7, 8, 10, 8, 7, , 5, 4],
    a: [
      [0, 4, 7],
      [1, 5, 8],
    ],
    o: 'sawtooth',
    lp: 2800,
    palma: 1,
  },
  house: {
    r: 46,
    k: 'x...x...x...x...',
    s: '....x.......x...',
    h: '..x...x...x...xx',
    b: [, , 0, , , , 0, , , , 3, , , , 5, 7],
    l: [12, , , 15, , , 19, , , 17, , , 15, , 12, ,],
    a: [
      [0, 3, 7, 10],
      [-4, 0, 3, 7],
    ],
    o: 'sawtooth',
    lp: 2100,
  },
  dub: {
    r: 43,
    k: 'x.........x.....',
    s: '........x.......',
    h: '..x...x...x..xx.',
    b: [0, , , 0, , , 3, , , 5, , , 3, , -2, ,],
    l: [, , , , 19, , , , , , , , 22, , 19, ,],
    a: [
      [0, 3, 7],
      [-2, 2, 5],
    ],
    o: 'square',
    lp: 1100,
    eco: 1,
  },
};
// Lo que suena mientras se juega: cada juego lleva su nana rota, su pulso y su ruido de fondo.
// m: melodía por vueltas (A, B, A, C), en semitonos; p: golpes sordos; q: chasquidos de metal; b: bajo; t: timbre
const _ = null,
  NOCHE = {
    paseo: {
      r: 45,
      bpm: 66,
      t: 'caja',
      p: 'x.......x.......',
      q: '......x.........',
      b: [0, _, _, _, _, _, _, _, 1, _, _, _, _, _, _, _],
      m: [
        [12, _, _, 15, _, _, 18, _, _, _, 17, _, _, _, _, _],
        [12, _, _, 15, _, _, 13, _, _, _, _, _, 11, _, _, _],
        [24, _, 23, _, _, _, 18, _, _, _, _, _, _, _, _, _],
      ],
    },
    reparto: {
      r: 43,
      bpm: 112,
      t: 'pizz',
      p: 'x...x..x....x...',
      q: '..x...x...x...xx',
      b: [0, _, 0, _, _, 0, _, 1, _, _, 0, _, 3, _, 1, _],
      m: [
        [12, _, 13, _, 12, _, 6, _, _, _, 7, _, 6, _, _, _],
        [12, _, 15, _, 18, _, 17, _, 15, _, 13, _, _, _, _, _],
        [_, _, 24, _, _, 23, _, _, 18, _, _, _, 13, _, _, _],
      ],
    },
    careta: {
      r: 40,
      bpm: 126,
      t: 'caja',
      p: 'x.x.....x.x.....',
      q: '....x.......x...',
      b: [0, _, _, 0, _, _, 6, _, 0, _, _, 0, _, _, 5, _],
      m: [
        [12, _, 12, _, 18, _, 17, _, 12, _, 12, _, 11, _, _, _],
        [12, _, 13, _, 15, _, 18, _, 19, _, 18, _, _, _, _, _],
        [24, 23, 24, 23, _, _, 18, _, _, _, 17, _, _, _, _, _],
      ],
    },
    escondite: {
      r: 38,
      bpm: 58,
      t: 'caja',
      p: 'x.x.............',
      q: '............x...',
      b: [0, _, _, _, _, _, _, _, _, _, _, _, _, _, -1, _],
      m: [
        [24, _, _, _, 21, _, _, _, 24, _, _, _, 21, _, _, _],
        [24, _, 26, _, 24, _, _, _, 20, _, _, _, _, _, _, _],
        [_, _, _, _, 18, _, _, _, _, _, _, _, 17, _, _, _],
      ],
    },
    chatarra: {
      r: 36,
      bpm: 96,
      t: 'metal',
      p: 'x.....x.x.......',
      q: 'x..x..x.x..x.xx.',
      b: [0, _, _, 0, _, _, 1, _, 0, _, _, 0, _, _, -1, _],
      m: [
        [12, _, _, _, _, _, 13, _, _, _, _, _, _, _, 6, _],
        [12, _, _, 13, _, _, 19, _, _, _, _, _, 18, _, _, _],
        [_, _, _, _, 24, _, _, _, _, _, 25, _, _, _, _, _],
      ],
    },
    suelo: {
      r: 41,
      bpm: 132,
      t: 'pizz',
      p: 'x...x...x...x...',
      q: '..x...x...x...x.',
      b: [0, _, 1, _, 2, _, 3, _, 4, _, 3, _, 2, _, 1, _],
      m: [
        [12, _, 11, _, 10, _, 9, _, 8, _, _, _, _, _, _, _],
        [18, _, 17, _, 16, _, 15, _, 14, _, 13, _, 12, _, _, _],
        [24, _, _, 23, _, _, 22, _, _, 21, _, _, 20, _, _, _],
      ],
    },
    carrera: {
      r: 40,
      bpm: 150,
      t: 'cuerda',
      p: 'x..x..x.x..x..x.',
      q: 'x.x.x.x.x.x.x.x.',
      b: [0, 0, _, 0, 0, _, 0, _, 1, 1, _, 1, 3, _, 1, _],
      m: [
        [12, _, _, 13, _, _, 12, _, 15, _, _, 13, _, _, 12, _],
        [18, _, _, 17, _, _, 15, _, 13, _, _, 12, _, _, _, _],
        [24, _, _, _, _, _, 25, _, _, _, _, _, 24, _, _, _],
      ],
    },
    corona: {
      r: 42,
      bpm: 118,
      t: 'organo',
      p: 'x.....x...x.....',
      q: '....x.......x..x',
      b: [0, _, _, _, 7, _, _, _, 6, _, _, _, 1, _, _, _],
      m: [
        [12, _, _, _, 13, _, 12, _, 7, _, _, _, 6, _, _, _],
        [15, _, 13, _, 12, _, _, _, 18, _, _, _, _, _, _, _],
        [19, _, _, _, 18, _, _, _, 13, _, _, _, 12, _, _, _],
      ],
    },
    molinillo: {
      r: 44,
      bpm: 108,
      t: 'organo',
      p: 'x.....x.....x...',
      q: '...x.....x.....x',
      b: [0, _, _, 7, _, _, 1, _, _, 7, _, _, 0, _, _, _],
      m: [
        [12, _, _, 15, _, _, 18, _, _, 15, _, _, 13, _, _, _],
        [12, _, _, 11, _, _, 12, _, _, 18, _, _, 17, _, _, _],
        [24, _, _, 18, _, _, 24, _, _, 18, _, _, 23, _, _, _],
      ],
    },
    muneca: {
      r: 45,
      bpm: 84,
      t: 'caja',
      p: 'x...............',
      q: '................',
      b: [0, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _],
      m: [
        [24, _, 24, _, 21, _, 24, _, 26, _, 24, _, 21, _, _, _],
        [24, _, 24, _, 21, _, 19, _, 18, _, _, _, _, _, _, _],
        [24, _, 23, _, 24, _, 18, _, _, _, _, _, _, _, _, _],
      ],
    },
    oficina: {
      r: 33,
      bpm: 66,
      t: 'caja',
      p: 'x.......x.......',
      q: '................',
      b: [0, _, _, _, _, _, _, _, 1, _, _, _, _, _, _, _],
      m: [
        [24, _, _, _, 31, _, _, _, 30, _, _, _, _, _, _, _],
        [24, _, _, _, 27, _, _, _, 25, _, _, _, 23, _, _, _],
        [36, _, _, _, _, _, 30, _, _, _, _, _, 35, _, _, _],
      ],
    },
    bolazo: {
      r: 38,
      bpm: 122,
      t: 'metal',
      p: 'x...x.x.x...x...',
      q: '..x...x...x.x.x.',
      b: [0, _, 0, _, _, _, 3, _, 1, _, 1, _, _, _, 0, _],
      m: [
        [12, _, _, _, 12, _, 15, _, _, _, 13, _, _, _, _, _],
        [18, _, _, _, 17, _, 13, _, _, _, 12, _, _, _, _, _],
        [_, _, 24, _, _, _, _, _, 23, _, _, _, _, _, _, _],
      ],
    },
    podio: {
      r: 45,
      bpm: 88,
      t: 'organo',
      p: 'x.....x.....x...',
      q: '................',
      b: [0, _, _, 7, _, _, 0, _, _, 6, _, _, 1, _, _, _],
      m: [
        [12, _, _, 16, _, _, 19, _, _, 18, _, _, 16, _, _, _],
        [12, _, _, 15, _, _, 19, _, _, 20, _, _, 18, _, _, _],
        [24, _, _, 23, _, _, 19, _, _, 18, _, _, 12, _, _, _],
      ],
    },
  };
import { VOCES } from './voces.js';
export class Musica {
  constructor(snd) {
    this.snd = snd;
    this.t = null;
  }
  get c() {
    return this.snd.ctx;
  }
  ruido() {
    if (this.nb) return this.nb;
    const c = this.c,
      b = (this.nb = c.createBuffer(1, c.sampleRate, c.sampleRate)),
      d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  // pone un tema; «golpe» es la hora (en golpes) a la que va el baile, para que todo cuadre
  pon(k, bpm = 120, golpe = 0, vol = 1) {
    if (!this.c || !this.snd.fx || this.c.currentTime < (this.snd.mudo || 0)) return;
    // tras un corte de golpe el canal es otro: hay que volver a enchufarse
    if (this.k === k && this.bpm === bpm && this.bus === this.snd.fx) {
      this.vol(vol);
      return;
    }
    this.para();
    const N = NOCHE[k];
    if (!TEMAS[k] && !N) return;
    const c = this.c;
    this.k = k;
    this.bpm = bpm;
    this.g = c.createGain();
    this.g.gain.value = 0;
    this.co = c.createDynamicsCompressor();
    this.g.connect(this.co).connect((this.bus = this.snd.fx));
    if (N && this.snd.fxWet) this.g.connect(this.snd.fxWet);
    this.t0 = c.currentTime - (golpe * 60) / bpm;
    this.i = Math.ceil(golpe * 4 + 0.2);
    this.v = -1;
    this.vol(vol);
  }
  vol(v) {
    if (!this.g || Math.abs(v - this.v) < 0.02) return;
    this.v = v;
    this.g.gain.setTargetAtTime(v * 0.55, this.c.currentTime, 0.12);
  }
  para() {
    if (!this.g) return;
    const g = this.g,
      co = this.co;
    g.gain.setTargetAtTime(0, this.c.currentTime, 0.08);
    setTimeout(() => {
      g.disconnect();
      co.disconnect();
    }, 600);
    this.g = this.k = null;
  }
  // golpe actual según el reloj del audio
  golpe() {
    return this.g ? ((this.c.currentTime - this.t0) * this.bpm) / 60 : null;
  }
  // k: qué juego; inten: de 0 (solo un zumbido) a 3 (te persiguen); vol: cuánto se oye
  noche(k, inten, vol) {
    this.inten = inten;
    if (!NOCHE[k]) k = 'paseo';
    this.pon(k, NOCHE[k].bpm, 0, vol);
  }
  timbre(t, f, a, d, g) {
    const ro = 1 + (Math.random() - 0.5) * 0.012; // la cuerda está floja
    if (t === 'caja') {
      this.nota(f * 2 * ro, a, d * 2.6, 'sine', g, 6000);
      this.nota(f * 5.4 * ro, a, d * 0.7, 'sine', g * 0.3, 9000);
    } else if (t === 'pizz') this.nota(f * ro, a, d * 0.7, 'triangle', g * 1.5, 1800, 2);
    else if (t === 'metal') {
      this.nota(f * ro, a, d * 3, 'triangle', g * 0.8, 3000);
      this.nota(f * 2.76 * ro, a, d * 2, 'sine', g * 0.5, 6000);
    } else if (t === 'cuerda') {
      this.nota(f, a, d * 1.6, 'sawtooth', g * 0.7, 1500, 2);
      this.nota(f * 1.013, a, d * 1.6, 'sawtooth', g * 0.7, 1500, 2);
    } else {
      this.nota(f * ro, a, d * 2, 'square', g * 0.5, 900, 1);
      this.nota(f * 2.01, a, d * 2, 'square', g * 0.25, 1400, 1);
    }
  }
  pasoNoche(N, i, t, p) {
    const s = ((i % 16) + 16) % 16,
      vu = Math.floor(i / 16),
      I = this.inten || 0,
      sec = [0, 0, 1, 1, 0, 0, 2, 2][Math.floor(vu / 2) % 8],
      f0 = F(N.r - 12);
    // zumbido que respira, con una quinta rebajada que asoma de vez en cuando
    if (s === 0 && vu % 2 === 0) {
      const d = p * 34;
      this.nota(f0, t, d, 'sawtooth', 0.15, 190, 3);
      this.nota(f0 * 1.008, t, d, 'sawtooth', 0.15, 160, 3);
      if (vu % 8 >= 4) this.nota(f0 * 2 * 2 ** (6 / 12), t, d, 'triangle', 0.05, 500, 2);
    }
    const n = N.m[sec][s];
    if (n != null && vu % 2 === (I > 1 ? vu % 2 : 0) && Math.random() < 0.93) this.timbre(N.t, F(N.r + n), t, p * 2, 0.085);
    if (N.p[s] === 'x' && I >= 1) this.nota(46, t, 0.34, 'sine', 0.5 + 0.12 * I, 120);
    if (N.b[s] != null && I >= 1.5) this.nota(F(N.r - 12 + N.b[s]), t, p * 1.8, 'sawtooth', 0.2, 260 + 180 * I, 5);
    if (N.q[s] === 'x' && I >= 2) {
      this.rafaga(t, 0.05, 0.13, 2600 + (i % 5) * 420, 'bandpass', 14);
      if (s % 8 === 4) this.rafaga(t, 0.22, 0.16, 900, 'bandpass', 6);
    }
    if (I >= 3) {
      if (s % 4 === 0) this.bombo(t);
      // cuerdas apretadas que suben sin llegar a ningún sitio
      if (s % 2 === 0) {
        const u = F(N.r + 24) * 2 ** (((i % 64) / 64) * (7 / 12));
        for (const k of [1, 1.06, 1.42]) this.nota(u * k, t, p * 1.7, 'sawtooth', 0.035, 2600, 2);
      }
    }
  }
  frame() {
    if (!this.g) return;
    const c = this.c,
      p = 15 / this.bpm,
      T = TEMAS[this.k],
      N = NOCHE[this.k];
    let n = 0;
    if (this.t0 + this.i * p < c.currentTime - 0.3) this.i = Math.ceil((c.currentTime - this.t0) / p);
    while (this.t0 + this.i * p < c.currentTime + 0.14 && n++ < 16) {
      const t = Math.max(c.currentTime, this.t0 + this.i * p);
      if (N) {
        this.pasoNoche(N, this.i++, t, p);
        continue;
      }
      const s = ((this.i % 16) + 16) % 16,
        co = T.a[Math.floor(this.i / 16) & 1];
      if (T.k[s] === 'x') this.bombo(t);
      if (T.s[s] === 'x') T.palma ? this.palma(t) : this.caja(t);
      if (T.h[s] === 'x') this.plato(t, s % 4 === 2 ? 0.11 : 0.045);
      if (T.b[s] != null)
        this.nota(F(T.r + T.b[s]), t, p * (T.sub ? 6 : 1.7), T.sub ? 'sine' : 'sawtooth', T.sub ? 0.5 : 0.24, T.sub ? 400 : 420, 5);
      if (T.l[s] != null && Math.floor(this.i / 32) % 4 !== 3) {
        this.nota(F(T.r + 12 + T.l[s]), t, p * 1.8, T.o, 0.1, T.lp * 1.6, 3);
        if (T.eco) for (let e = 1; e < 4; e++) this.nota(F(T.r + 12 + T.l[s]), t + p * 3 * e, p * 1.5, T.o, 0.06 / e, T.lp, 3);
      }
      if (s === 2 || s === 6 || s === 10 || s === 14) for (const a of co) this.nota(F(T.r + 12 + a), t, p * 0.9, T.o, 0.045, T.lp, 2);
      this.i++;
    }
  }
  nota(f, t, d, tipo, g, lp, q = 1) {
    const c = this.c,
      o = c.createOscillator(),
      v = c.createGain(),
      l = c.createBiquadFilter();
    o.type = tipo;
    o.frequency.value = f;
    l.type = 'lowpass';
    l.Q.value = q;
    l.frequency.setValueAtTime(lp * 2.4, t);
    l.frequency.exponentialRampToValueAtTime(lp, t + 0.12);
    v.gain.setValueAtTime(0.0001, t);
    v.gain.exponentialRampToValueAtTime(g, t + 0.008);
    v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(l).connect(v).connect(this.g);
    o.start(t);
    o.stop(t + d + 0.02);
  }
  bombo(t) {
    const c = this.c,
      o = c.createOscillator(),
      v = c.createGain();
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(44, t + 0.11);
    v.gain.setValueAtTime(0.95, t);
    v.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    o.connect(v).connect(this.g);
    o.start(t);
    o.stop(t + 0.3);
  }
  rafaga(t, d, g, f, tipo = 'bandpass', q = 0.8, sal = this.g) {
    const c = this.c,
      b = c.createBufferSource(),
      l = c.createBiquadFilter(),
      v = c.createGain();
    b.buffer = this.ruido();
    l.type = tipo;
    l.frequency.value = f;
    l.Q.value = q;
    v.gain.setValueAtTime(g, t);
    v.gain.exponentialRampToValueAtTime(0.0008, t + d);
    b.connect(l).connect(v).connect(sal);
    b.start(t, Math.random() * 0.5);
    b.stop(t + d + 0.02);
    return l;
  }
  caja(t) {
    this.rafaga(t, 0.17, 0.42, 2100);
    this.nota(190, t, 0.09, 'triangle', 0.3, 900);
  }
  palma(t) {
    for (const d of [0, 0.011, 0.024]) this.rafaga(t + d, 0.07, 0.38, 1500, 'bandpass', 1.6);
  }
  plato(t, d) {
    this.rafaga(t, d, 0.13, 8200, 'highpass');
  }
  // --- voces ---
  async carga() {
    const S = this.snd;
    if (S.buf?.recinto || !S.ctx) return;
    try {
      const r = await fetch(`${S.base}sfx/recinto.mp3`);
      if (r.ok) S.buf.recinto = await S.ctx.decodeAudioData(await r.arrayBuffer());
    } catch {
      /* sin voces también se juega */
    }
  }
  voz(n, at = null, g = 1, ritmo = 1, mega = false) {
    const S = this.snd,
      c = this.c,
      v = VOCES[n];
    if (!c || !v || !S.fx || !S.buf.recinto) return 0;
    const b = c.createBufferSource(),
      w = c.createGain();
    b.buffer = S.buf.recinto;
    b.playbackRate.value = ritmo;
    w.gain.value = g;
    if (mega) {
      // altavoz viejo: estrecho, saturado y con eco
      const f = c.createBiquadFilter(),
        d = c.createWaveShaper();
      f.type = 'bandpass';
      f.frequency.value = 1250;
      f.Q.value = 1.1;
      d.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * 7));
      b.connect(f).connect(d).connect(w);
      if (S.fxWet) w.connect(S.fxWet);
    } else b.connect(w);
    if (at) w.connect(S.panner(at, null, 1, 0)).connect(S.fx);
    else w.connect(S.fx);
    b.start(0, v[0], v[1]);
    b.onended = () => w.disconnect();
    return v[1] / ritmo;
  }
  // --- efectos sueltos, con posición ---
  fx(k, at = null, g = 1) {
    const S = this.snd,
      c = this.c;
    if (!c || !S.fx) return;
    const t = c.currentTime,
      v = c.createGain();
    v.gain.value = g;
    if (at) {
      const p = S.panner(at, null, 1, 0);
      v.connect(p).connect(S.fx);
    } else v.connect(S.fx);
    setTimeout(() => v.disconnect(), 2600);
    const tono = (a, b, d, tipo = 'sine', gg = 0.5, r = 0) => {
      const o = c.createOscillator(),
        w = c.createGain();
      o.type = tipo;
      o.frequency.setValueAtTime(a, t + r);
      o.frequency.exponentialRampToValueAtTime(Math.max(20, b), t + r + d);
      w.gain.setValueAtTime(0.0001, t + r);
      w.gain.exponentialRampToValueAtTime(gg, t + r + 0.006);
      w.gain.exponentialRampToValueAtTime(0.0008, t + r + d);
      o.connect(w).connect(v);
      o.start(t + r);
      o.stop(t + r + d + 0.02);
    };
    const ru = (d, gg, f, tipo, q, r = 0) => this.rafaga(t + r, d, gg, f, tipo, q, v);
    switch (k) {
      case 'zas': // el bate corta el aire
        ru(0.16, 0.35, 900, 'bandpass', 1.4).frequency.exponentialRampToValueAtTime(2600, t + 0.13);
        break;
      case 'palazo': // madera contra chapa hueca
        tono(520, 170, 0.12, 'square', 0.5);
        tono(1240, 610, 0.5, 'triangle', 0.32);
        tono(1873, 1790, 0.75, 'sine', 0.16);
        tono(120, 45, 0.25, 'sine', 0.95);
        ru(0.09, 0.9, 2300);
        for (let i = 0; i < 7; i++)
          tono(2100 + Math.random() * 3200, 1500 + Math.random() * 2000, 0.09, 'triangle', 0.09, 0.14 + i * 0.06 + Math.random() * 0.04);
        break;
      case 'toque':
        tono(300, 120, 0.12, 'square', 0.35);
        tono(900, 520, 0.22, 'triangle', 0.2);
        ru(0.07, 0.6, 1700);
        break;
      case 'caida':
        tono(85, 32, 0.5, 'sine', 1);
        ru(0.35, 0.8, 380, 'lowpass');
        for (let i = 0; i < 9; i++) tono(700 + Math.random() * 2600, 400 + Math.random() * 900, 0.1, 'triangle', 0.1, 0.05 + i * 0.05);
        break;
      case 'pum':
        tono(130, 26, 0.9, 'sine', 1.2);
        ru(0.9, 1.1, 620, 'lowpass').frequency.exponentialRampToValueAtTime(90, t + 0.8);
        ru(0.18, 0.7, 3200);
        break;
      case 'boing':
        for (let i = 0; i < 5; i++) tono(170 + i * 85, 340 + i * 90, 0.1, 'triangle', 0.34 - i * 0.05, i * 0.045);
        break;
      case 'redoble': // la caja antes de la repetición
        for (let i = 0; i < 26; i++) ru(0.05, 0.1 + i * 0.014, 1900 + Math.random() * 500, 'bandpass', 0.8, i * 0.034);
        ru(0.9, 0.5, 5200, 'highpass', 0.5, 0.9);
        tono(95, 40, 0.4, 'sine', 0.9, 0.9);
        break;
      case 'salto':
        tono(220, 430, 0.12, 'triangle', 0.13);
        break;
      case 'empuja':
        ru(0.1, 0.4, 700);
        tono(190, 90, 0.1, 'sine', 0.4);
        break;
      case 'golpe':
        tono(170, 60, 0.16, 'sine', 0.8);
        ru(0.08, 0.5, 1100);
        tono(700, 1300, 0.09, 'sine', 0.1, 0.04);
        break;
      case 'punto':
        tono(622, 620, 0.5, 'sine', 0.2);
        tono(1570, 1560, 0.4, 'sine', 0.09, 0.05);
        break;
      case 'tic':
        tono(1500, 1400, 0.04, 'square', 0.09);
        break;
      case 'coge':
        tono(520, 1040, 0.09, 'triangle', 0.24);
        break;
      case 'habil':
        // dos notas graves que chocan y un jadeo
        tono(F(38), F(37), 0.9, 'sawtooth', 0.12);
        tono(F(39), F(38), 0.9, 'sawtooth', 0.1, 0.04);
        ru(0.5, 0.18, 500);
        break;
      case 'usa':
        tono(150, 38, 0.6, 'sawtooth', 0.22);
        tono(880, 830, 0.45, 'square', 0.05, 0.02);
        tono(932, 870, 0.45, 'square', 0.05, 0.02);
        ru(0.45, 0.28, 900);
        break;
      case 'salta_t':
        tono(1800, 160, 0.16, 'sine', 0.3);
        tono(160, 2200, 0.2, 'sine', 0.3, 0.13);
        break;
      case 'reloj':
        for (let i = 0; i < 4; i++) tono(1000 - i * 180, 990 - i * 180, 0.09, 'square', 0.13, i * 0.16);
        break;
      case 'pita':
        tono(700, 1500, 0.11, 'sine', 0.35);
        tono(1500, 800, 0.13, 'sine', 0.3, 0.1);
        break;
      case 'ya':
        // campanada
        for (const [k, g] of [
          [1, 0.4],
          [2.02, 0.2],
          [2.74, 0.16],
          [5.1, 0.07],
        ])
          tono(196 * k, 195 * k, 2.2, 'sine', g);
        ru(0.05, 0.4, 1800);
        break;
      case 'cuenta':
        tono(98, 92, 0.3, 'sine', 0.6);
        tono(1480, 1470, 0.05, 'square', 0.05);
        break;
      case 'fanfarria':
        // fanfarria de feria con la cinta gastada
        [0, 3, 7, 12, 6, 11, 12].forEach((n, i) => {
          tono(F(53 + n), F(52.8 + n), 0.34, 'sawtooth', 0.11, i * 0.13);
          tono(F(53.2 + n), F(52.9 + n), 0.34, 'square', 0.06, i * 0.13);
        });
        break;
      case 'cae':
        tono(900, 130, 0.9, 'sine', 0.3);
        break;
      case 'mira':
        for (const [a, b] of [
          [233, 208],
          [247, 233],
          [349, 392],
          [370, 415],
        ])
          tono(a, b, 1.1, 'sawtooth', 0.15);
        ru(0.5, 0.3, 1900, 'bandpass', 3);
        break;
      case 'trueno':
        ru(2.2, 0.9, 260, 'lowpass').frequency.exponentialRampToValueAtTime(60, t + 2);
        ru(0.3, 0.35, 1400);
        break;
      case 'tick_bomba':
        tono(1900, 1700, 0.045, 'square', 0.2);
        break;
    }
  }
}
