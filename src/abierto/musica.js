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
  caza: {
    r: 38,
    k: 'x..x..x.x..x..x.',
    s: '....x.......x...',
    h: 'x.x.x.x.x.x.x.x.',
    b: [0, 0, , 0, 1, , 0, , 0, 0, , 3, , 1, , -1],
    l: [, , , , 12, , 13, , , , , , 18, , 13, ,],
    a: [
      [0, 3, 6],
      [1, 4, 7],
    ],
    o: 'sawtooth',
    lp: 700,
  },
  paseo: {
    r: 45,
    k: 'x.......x.......',
    s: '................',
    h: '....x.......x...',
    b: [0, , , , , , 7, , , , , , 3, , , ,],
    l: [, , 12, , , , 15, , , , 19, , , , 18, ,],
    a: [
      [0, 3, 7],
      [-4, 0, 3],
    ],
    o: 'triangle',
    lp: 900,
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
    if (!this.c || !this.snd.fx) return;
    if (this.k === k && this.bpm === bpm) {
      this.vol(vol);
      return;
    }
    this.para();
    if (!TEMAS[k]) return;
    const c = this.c;
    this.k = k;
    this.bpm = bpm;
    this.g = c.createGain();
    this.g.gain.value = 0;
    this.co = c.createDynamicsCompressor();
    this.g.connect(this.co).connect(this.snd.fx);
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
  frame() {
    if (!this.g) return;
    const c = this.c,
      p = 15 / this.bpm,
      T = TEMAS[this.k];
    let n = 0;
    if (this.t0 + this.i * p < c.currentTime - 0.3) this.i = Math.ceil((c.currentTime - this.t0) / p);
    while (this.t0 + this.i * p < c.currentTime + 0.14 && n++ < 16) {
      const t = Math.max(c.currentTime, this.t0 + this.i * p),
        s = ((this.i % 16) + 16) % 16,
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
  voz(n, at = null, g = 1, ritmo = 1) {
    const S = this.snd,
      c = this.c,
      v = VOCES[n];
    if (!c || !v || !S.fx || !S.buf.recinto) return 0;
    const b = c.createBufferSource(),
      w = c.createGain();
    b.buffer = S.buf.recinto;
    b.playbackRate.value = ritmo;
    w.gain.value = g;
    b.connect(w);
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
        tono(880, 880, 0.09, 'square', 0.1);
        tono(1320, 1320, 0.22, 'square', 0.1, 0.075);
        break;
      case 'tic':
        tono(1500, 1400, 0.04, 'square', 0.09);
        break;
      case 'coge':
        tono(520, 1040, 0.09, 'triangle', 0.24);
        break;
      case 'habil':
        [0, 4, 7, 12].forEach((n, i) => tono(F(72 + n), F(72 + n), 0.16, 'triangle', 0.17, i * 0.05));
        break;
      case 'usa':
        tono(260, 1500, 0.28, 'sawtooth', 0.13);
        ru(0.3, 0.2, 3000);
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
        tono(660, 660, 0.5, 'square', 0.16);
        tono(990, 990, 0.5, 'square', 0.12);
        break;
      case 'cuenta':
        tono(440, 440, 0.12, 'square', 0.14);
        break;
      case 'fanfarria':
        [0, 4, 7, 12, 7, 12, 16].forEach((n, i) => tono(F(65 + n), F(65 + n), 0.24, 'sawtooth', 0.12, i * 0.11));
        break;
      case 'cae':
        tono(900, 130, 0.9, 'sine', 0.3);
        break;
      case 'mira':
        tono(233, 220, 0.6, 'sawtooth', 0.22);
        tono(247, 233, 0.6, 'sawtooth', 0.22);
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
