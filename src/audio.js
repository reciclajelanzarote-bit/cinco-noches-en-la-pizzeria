import { esNavidad } from './fecha.js';
// Efectos propios sintetizados con blender/sonidos.py; si alguno no carga, se genera uno sencillo al vuelo.
export const FILES = [
  'ambiente',
  'ambiente2',
  'ambiente3',
  'apagon',
  'carne',
  'carrera',
  'crescendo',
  'descarga',
  'chispa',
  'crujido0',
  'crujido1',
  'crujido2',
  'crujido3',
  'crujido4',
  'crujido5',
  'crujido6',
  'golpe_susto',
  'golpes',
  'goteo',
  'grito_bruno',
  'grito_otto',
  'grito_risco',
  'grito_viejo_bruno',
  'grito_viejo_tima',
  'grito_viejo_otto',
  'grito_viejo_tiko',
  'grito_tiko',
  'grito_tima',
  'hora',
  'interferencia',
  'latido',
  'motivo_viejo_bruno',
  'motivo_viejo_tima',
  'motivo_viejo_otto',
  'motivo_viejo_tiko',
  'motivo_risco',
  'motivo_trasto',
  'motivo_tuerca',
  'nana',
  'paso0',
  'paso1',
  'paso2',
  'paso3',
  'paso4',
  'paso5',
  'paso6',
  'paso7',
  'puerta_abre',
  'puerta_cierra',
  'respira',
  'risa_bruno',
  'risa_nina',
  'senuelo',
  'susurro0',
  'susurro1',
  'susurro2',
  'tema_bruno',
  'tema_otto',
  'tema_tiko',
  'tema_tima',
  'toctoc',
  'victoria',
  ...(esNavidad() ? ['villancico', 'cascabeles', 'voz_navidad'] : []),
];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Pisada (p_quien0..2) y voz mecánica (m_quien) de cada muñeco, para reconocerlos sin verlos:
// Bruno pesa, Tima va rápida y arrastra, Otto pisa leve y chirría, Tiko chapotea. La de remate (roce) es algo que frota la puerta.
const FIRMA = { bruno: [0.55, 1, 0.9], tima: [0.4, 0.94, 0.75], otto: [0.34, 0.95, 0.55], tiko: [0.46, 0.9, 0.75] }; // [pisada s, voz s, pico]
export function firma(n, sr = 22050) {
  const [tipo, quien, v = 0] = n === 'roce' ? ['r'] : [n[0], n.slice(2).replace(/\d$/, ''), +(n.match(/\d$/)?.[0] || 0)];
  const F = FIRMA[quien],
    dur = tipo === 'r' ? 0.9 : F?.[tipo === 'p' ? 0 : 1];
  if (!dur) return null;
  let semilla = 7 + v * 131 + n.length * 17 + n.charCodeAt(2);
  const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647) * 2 - 1,
    d = new Float32Array(Math.floor(sr * dur)),
    TAU = 2 * Math.PI,
    k = 1 + (v - 1) * 0.07; // cada variante cae un poco más grave o más aguda
  let f1 = 0,
    f2 = 0,
    b1 = 0,
    b2 = 0,
    fase = 0;
  const paso = (f) => 1 - Math.exp((-TAU * f) / sr),
    banda = (x, f, q) => {
      const w = 2 * Math.sin((Math.PI * Math.min(f, sr / 7)) / sr);
      b1 += w * b2;
      b2 += w * (x - b1 - b2 / q);
      return b2;
    },
    seno = (f) => Math.sin((fase = (fase + (TAU * f) / sr) % TAU));
  for (let i = 0; i < d.length; i++) {
    const t = i / sr,
      u = t / dur,
      r = azar(),
      cae = (k) => Math.exp(-t * k);
    let x = 0;
    if (tipo === 'r') {
      // tela y metal que rozan la chapa a tirones
      f1 += (r - f1) * paso(2400);
      x = banda(f1, 500 + 700 * u, 2) * Math.sin(Math.PI * u) * (0.35 + Math.abs(Math.sin(TAU * 4.3 * t))) * 0.6;
    } else if (tipo === 'p') {
      f1 += (r - f1) * paso(quien === 'bruno' ? 260 : 5000);
      if (quien === 'bruno') {
        x = seno((48 + 60 * cae(30)) * k) * cae(8) * 1.3 + f1 * cae(14) * 2;
        if (t > 0.05) x += (Math.sin(TAU * 176 * k * t) + Math.sin(TAU * 263 * k * t)) * Math.exp(-(t - 0.05) * 16) * 0.12;
      } else if (quien === 'tima') {
        const arr = t > 0.09 ? Math.min(1, (t - 0.09) * 30) * (1 - u) : 0;
        x = (r - f1 * 0.5) * cae(110) + Math.sin(TAU * 640 * k * t) * cae(70) * 0.8;
        x += banda(r, (3400 - 3000 * (t - 0.09)) * k, 2.5) * arr * (0.5 + 0.5 * Math.sign(Math.sin(TAU * 38 * t)));
      } else if (quien === 'otto') {
        x = seno((150 + 90 * cae(60)) * k) * cae(38) * 0.6;
        if (t > 0.07) {
          const s = t - 0.07,
            f = (1900 + 2300 * s + 60 * Math.sin(TAU * 31 * s)) * k;
          x += Math.sin(TAU * f * s) * Math.sin(Math.PI * Math.min(1, s / 0.24)) * 0.7;
        }
      } else {
        f2 += (r - f2) * paso(900);
        x = f2 * cae(22) * 3 + seno((95 + 60 * cae(12)) * k) * cae(10) * 0.5;
        for (const [t0, f] of [
          [0.08, 420],
          [0.17, 560],
          [0.25, 380],
        ]) {
          const s = t - t0;
          if (s > 0 && s < 0.07) x += Math.sin(TAU * f * k * s * (1 + 9 * s)) * Math.sin((Math.PI * s) / 0.07) * 0.5;
        }
      }
    } else {
      const borde = Math.min(1, t / 0.03) * Math.min(1, (dur - t) / 0.12),
        diente = (f) => (fase = (fase + f / sr) % 1) * 2 - 1;
      if (quien === 'bruno') x = Math.tanh(banda(diente(62 - 16 * u), 320 + 180 * Math.sin(Math.PI * u), 3) * 3) * (0.7 + 0.3 * Math.sin(TAU * 23 * t));
      else if (quien === 'tima')
        x = banda(diente(330 + 40 * Math.sin(TAU * 9 * t)), 1500, 5) * (Math.sin(TAU * 11 * t) > -0.2 ? 1 : 0.06);
      else if (quien === 'otto') {
        const s = t < 0.4 ? t : t - 0.5;
        x = s >= 0 && s < 0.36 ? seno((t < 0.4 ? 520 : 410) + 6 * Math.sin(TAU * 40 * t)) * Math.sin((Math.PI * s) / 0.36) : 0;
        x += Math.sin(TAU * (1700 * t + 500 * t * t)) * (t > 0.36 && t < 0.52 ? 0.18 : 0);
      } else
        x = banda(diente(95 + 25 * Math.sin(TAU * 3 * t)) + r * 0.4, 300 + 260 * Math.abs(Math.sin(TAU * 7 * t)), 7) * (0.35 + Math.abs(Math.sin(TAU * 7 * t)));
      x *= borde;
    }
    d[i] = x * Math.min(1, t / 0.002) * Math.min(1, (dur - t) / 0.02);
  }
  let max = 1e-6;
  for (const x of d) max = Math.max(max, Math.abs(x));
  const g = (F?.[2] ?? 0.5) / max;
  for (let i = 0; i < d.length; i++) d[i] *= g;
  return d;
}
// Al acabar una fuente, sus nodos se sueltan
const suelta = (fuente, nodos) => fuente.addEventListener?.('ended', () => nodos.forEach((n) => n?.disconnect()));

export class Sound {
  constructor() {
    this.ctx = null;
    this.volume = 0.7;
    this.muted = false;
    this.loops = {};
    this.raw = {};
    this.buf = {};
    this.sint = {}; // pisadas y voces hechas aquí, sin archivo
  }

  // Se descargan mientras se ve el menú y se decodifican tras el primer toque
  async fetch(base) {
    this.base = base;
    await Promise.all(
      FILES.map(async (n) => {
        try {
          const r = await fetch(`${base}sfx/${n}.mp3`);
          if (r.ok) {
            this.raw[n] = await r.arrayBuffer();
            if (this.ctx) await this.decode(n);
          }
        } catch {
          /* queda el sonido de reserva */
        }
      }),
    );
  }
  // Un grito de persona, que no suene a muñeco: cuerdas vocales que se rompen, dos resonancias de garganta y aire
  gritoAmigo() {
    const sr = this.ctx.sampleRate,
      dur = 1.3,
      n = Math.floor(sr * dur),
      B = this.ctx.createBuffer(1, n, sr),
      d = B.getChannelData(0),
      res = (f, q) => {
        const r = Math.exp((-Math.PI * f) / q / sr),
          a = 2 * r * Math.cos((2 * Math.PI * f) / sr),
          b = r * r;
        let y1 = 0,
          y2 = 0;
        return (x) => {
          const y = x * (1 - r) + a * y1 - b * y2;
          y2 = y1;
          return (y1 = y);
        };
      },
      F = [res(950, 6), res(1500, 8), res(2900, 9)];
    let fase = 0,
      tiembla = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr,
        u = t / dur;
      tiembla = tiembla * 0.995 + (Math.random() - 0.5) * 0.02;
      const f0 = (520 + 380 * Math.min(1, t / 0.12) - 300 * u * u) * (1 + 0.035 * Math.sin(2 * Math.PI * 7.5 * t) + tiembla);
      fase = (fase + f0 / sr) % 1;
      const roto = u > 0.55 && Math.sin(2 * Math.PI * 34 * t) > 0.3 ? 0.35 : 1,
        x = ((fase < 0.6 ? fase / 0.6 : 0) * 2 - 0.6) * roto + (Math.random() - 0.5) * 0.45,
        env = Math.min(1, t / 0.03) * Math.min(1, (dur - t) / 0.35);
      d[i] = Math.tanh((F[0](x) * 1.4 + F[1](x) + F[2](x) * 0.7) * 3) * env * 0.75;
    }
    return B;
  }
  async decode(n) {
    const a = this.raw[n];
    if (!a) return;
    delete this.raw[n];
    try {
      this.buf[n] = await this.ctx.decodeAudioData(a);
    } catch {
      return;
    }
    if (n === 'ambiente' || n === 'respira') this.bed(n);
    if (n === 'ambiente2' || n === 'ambiente3') this.fondo(n);
    if (n.startsWith('tema_')) this.theme(n);
  }
  theme(n) {
    if (this.loops[n] || !this.buf[n]) return;
    this.loop(n, (c, g, o) => {
      const b = c.createBufferSource();
      b.buffer = this.buf[n];
      b.loop = true;
      const p = this.panner(this.spot({ bruno: 0.7, otto: 0.5, tima: -0.6, tiko: -0.8 }[n.slice(5)], 2));
      b.connect(g);
      o.disconnect();
      o.connect(p);
      p.connect(this.mAmb);
      p.connect(this.mAmbWet);
      b.start();
    });
  }
  // fondos largos que se van sumando con las horas: tuberías y el salón vacío
  fondo(n) {
    if (this.loops[n] || !this.buf[n]) return;
    this.loop(n, (c, g, o) => {
      const b = c.createBufferSource();
      b.buffer = this.buf[n];
      b.loop = true;
      b.connect(g);
      o.connect(this.mAmb);
      b.start(0, Math.random() * b.buffer.duration);
    });
  }
  bed(n) {
    const l = this.loops[n === 'ambiente' ? 'ambient' : 'breath'];
    if (!l || l.real) return;
    l.real = true;
    for (const o of l.stops || []) {
      try {
        o.disconnect();
      } catch {
        /* ya suelto */
      }
    }
    const b = this.ctx.createBufferSource();
    b.buffer = this.buf[n];
    b.loop = true;
    const g = this.ctx.createGain();
    g.gain.value = n === 'ambiente' ? 0.75 : 2.6;
    if (n === 'respira') {
      this.breathP = this.panner([0, 0, 0.6]);
      b.connect(g).connect(this.breathP).connect(l.g);
    } else b.connect(g).connect(l.g);
    b.start();
  }
  breathAt(side) {
    const p = this.breathP,
      q = this.spot(side === 'L' ? -0.8 : side === 'R' ? 0.8 : 0, 1.5),
      t = this.ctx?.currentTime;
    if (p?.positionX) {
      p.positionX.setTargetAtTime(q[0], t, 0.1);
      p.positionZ.setTargetAtTime(q[2], t, 0.1);
    }
  }
  // Sonido binaural: cada fuente ocupa un punto real alrededor de la cabeza (metros: x derecha, y arriba, -z delante) y sigue el giro de la vista.
  spot(pan, d = 2.2) {
    const a = clamp(pan, -1, 1) * 1.75;
    return [Math.sin(a) * d, 0, -Math.cos(a) * d];
  }
  panner(at, path, dur, t = 0) {
    const c = this.ctx,
      p = c.createPanner(),
      now = c.currentTime + t;
    p.panningModel = 'HRTF';
    p.distanceModel = 'inverse';
    p.refDistance = 1;
    p.rolloffFactor = 0.9;
    if (!p.positionX) {
      p.setPosition(...at);
      return p;
    }
    ['positionX', 'positionY', 'positionZ'].forEach((k, i) => {
      p[k].setValueAtTime(at[i], now);
      if (path) path.forEach((q, n) => p[k].linearRampToValueAtTime(q[i], now + ((n + 1) / path.length) * dur));
    });
    return p;
  }
  turn(yaw) {
    this.yaw = yaw;
    const c = this.ctx;
    if (!c || Math.abs(yaw - (this._y ?? 9)) < 0.01) return;
    this._y = yaw;
    const l = c.listener,
      x = Math.sin(yaw),
      z = -Math.cos(yaw);
    if (l.forwardX) {
      l.forwardX.setTargetAtTime(x, c.currentTime, 0.03);
      l.forwardZ.setTargetAtTime(z, c.currentTime, 0.03);
    } else l.setOrientation?.(x, 0, z, 0, 1, 0);
  }
  play(n, { g = 1, pan = 0, rate = 1, t = 0, lpf = 0, at = null, path = null, dur = 0, off = 0, len = 0, dry = false } = {}) {
    if (n === 'grito_amigo' && this.ctx && !this.buf[n]) this.buf[n] = this.gritoAmigo();
    if (this.ctx && !this.sint[n] && /^(p_|m_|roce$)/.test(n)) {
      const d = firma(n);
      if (d) (this.sint[n] = this.ctx.createBuffer(1, d.length, 22050)).getChannelData(0).set(d);
    }
    const pista = this.buf[n] || this.sint[n];
    if (!this.ctx || !pista) return false;
    const c = this.ctx,
      b = c.createBufferSource(),
      v = c.createGain();
    b.buffer = pista;
    b.playbackRate.value = rate;
    v.gain.value = g;
    if (/^voz_/.test(n)) this.boca = { n, d: pista, t0: c.currentTime + t };
    let x = b;
    const nodos = [b, v];
    suelta(b, nodos);
    if (lpf) {
      const f = c.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = lpf;
      x.connect(f);
      x = f;
      nodos.push(f);
    }
    x.connect(v);
    x = v;
    if (pan && !at) {
      at = this.spot(pan);
      v.gain.value = g * 1.9;
    }
    if (at) {
      const p = this.panner(at, path, dur || pista.duration / rate, t);
      x.connect(p);
      x = p;
      nodos.push(p);
    }
    x.connect((dry && this.vox) || this.fx);
    if (this.fxWet && at) {
      const w = c.createGain();
      w.gain.value = 0.16;
      x.connect(w).connect(this.fxWet);
      nodos.push(w);
    }
    // un trozo suelto entra y sale sin chasquido
    if (len) {
      const q = c.currentTime + t;
      v.gain.setValueAtTime(0, q);
      v.gain.linearRampToValueAtTime(g, q + 0.03);
      v.gain.setValueAtTime(g, q + len / rate - 0.03);
      v.gain.linearRampToValueAtTime(0, q + len / rate + 0.02);
      b.start(q, off, len + 0.03 * rate);
    } else b.start(c.currentTime + t);
    return b;
  }

  // Los navegadores solo dejan sonar tras un toque: se llama desde el primer botón.
  start() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended' && !this.held) this.ctx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      // que suene junto a lo demás del móvil (una llamada, música) sin quitarle el sitio
      if (navigator.audioSession) navigator.audioSession.type = 'ambient';
      const c = (this.ctx = new AC());
      this.master = c.createGain();
      // Techo de seguridad: por mucho que coincidan sonidos, la salida nunca pasa de -3 dB y los picos se frenan en un milisegundo.
      const lim = c.createDynamicsCompressor(),
        roof = c.createWaveShaper(),
        rc = new Float32Array(1025);
      lim.threshold.value = -6;
      lim.knee.value = 2;
      lim.ratio.value = 20;
      lim.attack.value = 0.001;
      lim.release.value = 0.14;
      for (let i = 0; i < 1025; i++) rc[i] = 0.84 * Math.tanh((i / 512 - 1) / 0.84);
      roof.curve = rc;
      const trim = c.createGain();
      trim.gain.value = 0.72;
      this.lim = lim;
      this.master.connect(lim).connect(trim).connect(roof).connect(c.destination);
      const len = c.sampleRate * 2;
      this.noise = c.createBuffer(1, len, c.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      // reverberación de local vacío
      this.ecos = {};
      this.rev = c.createConvolver();
      this.rev.buffer = this.eco('local');
      const rg = (this.revG = c.createGain());
      rg.gain.value = 0.9;
      this.rev.connect(rg).connect(this.master);
      // tres mandos: voces, efectos y ambiente, cada uno con su volumen
      for (const k of ['mVoz', 'mFx', 'mAmb']) (this[k] = c.createGain()).connect(this.master);
      (this.mFxWet = c.createGain()).connect(this.rev);
      (this.mAmbWet = c.createGain()).connect(this.rev);
      this.mezcla();
      this.newBus();
      const cv = new Float32Array(257);
      for (let i = 0; i < 257; i++) {
        const x = i / 128 - 1;
        cv[i] = Math.tanh(x * 5);
      }
      this.curve = cv;
      this.apply();
      for (const n of Object.keys(this.raw)) this.decode(n);
    } catch {
      this.ctx = null;
    }
  }
  // el clic de una cerradura, más claro y más fuerte cuanto más cerca
  tic(v) {
    if (!this.ctx) return;
    const c = this.ctx,
      t = c.currentTime,
      o = c.createOscillator(),
      g = c.createGain();
    o.type = 'square';
    o.frequency.setValueAtTime(900 + 1500 * v, t);
    o.frequency.exponentialRampToValueAtTime(220, t + 0.03);
    g.gain.setValueAtTime(0.02 + 0.2 * v * v, t);
    g.gain.exponentialRampToValueAtTime(0.0005, t + 0.035 + 0.05 * Math.min(1, v));
    o.connect(g).connect(this.fx);
    suelta(o, [o, g]);
    o.start(t);
    o.stop(t + 0.12);
  }
  // Una sala: segundos de cola, brillo al empezar y al acabar, caída, primeros rebotes (en milisegundos) y fuerza
  eco(k) {
    if (this.ecos[k]) return this.ecos[k];
    const c = this.ctx,
      [seg, a, b, cae, reb] = {
        local: [2.4, 0.55, 0.1, 3.2, []],
        seco: [0.7, 0.3, 0.06, 4.5, [7, 13]],
        azulejo: [2.6, 0.95, 0.5, 2.6, [9, 17, 23, 31, 44]],
        chapa: [1.7, 0.8, 0.28, 3, [6, 12, 18, 24, 30, 36]],
        nave: [3.4, 0.45, 0.07, 2.7, [34, 58, 91]],
      }[k],
      n = Math.floor(c.sampleRate * seg),
      ir = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const q = ir.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < n; i++) {
        lp += (Math.random() * 2 - 1 - lp) * (a + (b - a) * (i / n));
        q[i] = lp * Math.pow(1 - i / n, cae);
      }
      reb.forEach((ms, i) => (q[Math.floor(((ms + ch * 1.7) / 1000) * c.sampleRate)] += 1.6 * 0.8 ** i * (i % 2 ? -1 : 1)));
    }
    return (this.ecos[k] = ir);
  }
  // Al cambiar de sala la cola se apaga un instante, se cambia y vuelve: sin chasquidos
  acustica(k) {
    if (!this.ctx || this.ecoK === k) return;
    this.ecoK = k;
    const g = this.revG.gain,
      t = this.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(0, t, 0.04);
    clearTimeout(this.ecoT);
    this.ecoT = setTimeout(() => {
      this.rev.buffer = this.eco(k);
      g.setTargetAtTime(this.revNivel(), this.ctx.currentTime, 0.08);
    }, 180);
  }
  revNivel() {
    return { seco: 0.6, azulejo: 1.35, chapa: 1.15, nave: 1.2 }[this.ecoK] || 0.9;
  }
  // El hueco antes de un susto: se corta todo, también la cola de la sala. Devuelve lo que hay que esperar.
  silencio(s = 0.22) {
    if (!this.ctx) return 0;
    this.hush(0.02);
    this.cut(0.01);
    const g = this.revG.gain,
      t = this.ctx.currentTime;
    this.mudo = t + s; // mientras, nadie vuelve a subir los fondos
    g.cancelScheduledValues(t);
    g.setTargetAtTime(0, t, 0.015);
    g.setTargetAtTime(this.revNivel(), t + s, 0.02);
    return s;
  }
  // Los efectos puntuales van por un canal que se puede cortar de golpe (susto, fin de noche, menú).
  newBus() {
    this.fx = this.ctx.createGain();
    this.fx.connect(this.mFx);
    this.vox = this.ctx.createGain();
    this.vox.connect(this.mVoz);
    this.fxWet = this.ctx.createGain();
    this.fxWet.connect(this.mFxWet);
  }
  cut(time = 0.05) {
    if (!this.ctx) return;
    for (const b of [this.fx, this.fxWet, this.vox]) {
      b.gain.setTargetAtTime(0, this.ctx.currentTime, time);
      setTimeout(() => b.disconnect(), 1500);
    }
    this.newBus();
  }
  // 1 es lo normal; el oído no es lineal, así que se eleva al cuadrado
  mezcla(v = this.partes || {}) {
    this.partes = v;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    for (const [k, ...L] of [['voz', 'mVoz'], ['fx', 'mFx', 'mFxWet'], ['amb', 'mAmb', 'mAmbWet']])
      for (const n of L) this[n].gain.setTargetAtTime((v[k] ?? 1) ** 2, t, 0.05);
  }
  apply() {
    if (this.ctx)
      this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume * this.volume * 1.5 * (this.duck ?? 1), this.ctx.currentTime, 0.05);
  }
  baja(v) {
    if (Math.abs(v - (this.duck ?? 1)) < 0.015) return;
    this.duck = v;
    this.apply();
  } // deja sitio a las voces
  set(volume, muted) {
    this.volume = clamp(volume, 0, 1);
    this.muted = muted;
    this.apply();
  }
  hold(on) {
    this.held = on;
    if (!this.ctx) return;
    (on ? this.ctx.suspend() : this.ctx.resume()).catch(() => {});
  }

  out(gain, pan = 0, wet = 0.25) {
    const c = this.ctx,
      g = c.createGain();
    g.gain.value = gain;
    let last = g;
    if (c.createStereoPanner) {
      const p = c.createStereoPanner();
      p.pan.value = clamp(pan - (this.yaw || 0) * 0.7, -1, 1);
      g.connect(p);
      last = p;
    }
    g.nodos = [g, last];
    last.connect(this.fx);
    if (wet) {
      const w = c.createGain();
      w.gain.value = wet;
      last.connect(w).connect(this.fxWet);
      g.nodos.push(w);
    }
    return g;
  }
  env(param, t, a, peak, d, end = 0.0001) {
    param.cancelScheduledValues(t);
    param.setValueAtTime(0.0001, t);
    param.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + a);
    param.exponentialRampToValueAtTime(end, t + a + d);
  }
  tone({
    f = 220,
    to = null,
    type = 'sine',
    t = 0,
    a = 0.005,
    d = 0.2,
    g = 0.2,
    pan = 0,
    wet = 0.25,
    vib = 0,
    vibF = 6,
    dist = false,
    lp = 0,
  }) {
    if (!this.ctx) return;
    const c = this.ctx,
      s = c.currentTime + t,
      o = c.createOscillator(),
      e = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, s);
    if (to) o.frequency.exponentialRampToValueAtTime(Math.max(1, to), s + a + d);
    if (vib) {
      const v = c.createOscillator(),
        vg = c.createGain();
      v.frequency.value = vibF;
      vg.gain.value = vib;
      v.connect(vg).connect(o.frequency);
      suelta(v, [v, vg]);
      v.start(s);
      v.stop(s + a + d + 0.05);
    }
    this.env(e.gain, s, a, g, d);
    let n = o;
    const nodos = [o, e];
    if (dist) {
      const w = c.createWaveShaper();
      w.curve = this.curve;
      n.connect(w);
      n = w;
      nodos.push(w);
    }
    if (lp) {
      const q = c.createBiquadFilter();
      q.type = 'lowpass';
      q.frequency.value = lp;
      n.connect(q);
      n = q;
      nodos.push(q);
    }
    const salida = this.out(1, pan, wet);
    n.connect(e).connect(salida);
    suelta(o, [...nodos, ...salida.nodos]);
    o.start(s);
    o.stop(s + a + d + 0.05);
  }
  hiss({ t = 0, a = 0.002, d = 0.15, g = 0.3, f = 1000, to = null, q = 0.8, type = 'bandpass', pan = 0, wet = 0.25, rate = 1 }) {
    if (!this.ctx) return;
    const c = this.ctx,
      s = c.currentTime + t,
      b = c.createBufferSource(),
      fl = c.createBiquadFilter(),
      e = c.createGain();
    b.buffer = this.noise;
    b.loop = true;
    b.playbackRate.value = rate;
    fl.type = type;
    fl.Q.value = q;
    fl.frequency.setValueAtTime(f, s);
    if (to) fl.frequency.exponentialRampToValueAtTime(to, s + a + d);
    this.env(e.gain, s, a, g, d);
    const salida = this.out(1, pan, wet);
    b.connect(fl).connect(e).connect(salida);
    suelta(b, [b, fl, e, ...salida.nodos]);
    b.start(s, Math.random());
    b.stop(s + a + d + 0.05);
  }

  // Capas continuas con volumen suave
  loop(name, build) {
    if (!this.ctx) return null;
    if (this.loops[name]) return this.loops[name];
    const g = this.ctx.createGain();
    g.gain.value = 0;
    const oc = this.ctx.createGain();
    oc.connect(g);
    const stops = [oc];
    build(this.ctx, oc, g);
    return (this.loops[name] = { g, stops, v: 0 });
  }
  level(name, v, time = 0.3) {
    const l = this.loops[name];
    if (!l || l.v === v || (v && this.ctx.currentTime < (this.mudo || 0))) return;
    l.v = v;
    l.g.gain.setTargetAtTime(v * (this.habla ? 0.28 : 1), this.ctx.currentTime, time);
  }
  aparta(si) {
    if (!!this.habla === si || !this.ctx) return;
    this.habla = si;
    for (const l of Object.values(this.loops)) l.g.gain.setTargetAtTime(l.v * (si ? 0.28 : 1), this.ctx.currentTime, si ? 0.12 : 0.6);
  } // el fondo se aparta mientras habla Marga
  ensureLoops() {
    if (!this.ctx || this.loops.ambient) return;
    const noiseLoop = (c, g, f, q, type = 'bandpass', rate = 1) => {
      const b = c.createBufferSource(),
        fl = c.createBiquadFilter();
      b.buffer = this.noise;
      b.loop = true;
      b.playbackRate.value = rate;
      fl.type = type;
      fl.frequency.value = f;
      fl.Q.value = q;
      b.connect(fl).connect(g);
      b.start();
      return fl;
    };
    this.loop('ambient', (c, g, o_) => {
      o_.connect(this.mAmb);
      o_.connect(this.mAmbWet);
      for (const [f, a] of [
        [41, 0.5],
        [41.6, 0.45],
        [61.5, 0.18],
        [87.3, 0.07],
      ]) {
        const o = c.createOscillator(),
          h = c.createGain(),
          l = c.createOscillator(),
          lg = c.createGain();
        o.type = 'sine';
        o.frequency.value = f;
        h.gain.value = a;
        l.frequency.value = 0.03 + Math.random() * 0.06;
        lg.gain.value = a * 0.5;
        l.connect(lg).connect(h.gain);
        o.connect(h).connect(g);
        o.start();
        l.start();
      }
      const n = c.createGain();
      n.gain.value = 0.16;
      n.connect(g);
      noiseLoop(c, n, 180, 0.4, 'lowpass', 0.5);
    });
    this.loop('fan', (c, g, o_) => {
      o_.connect(this.mAmb);
      const n = c.createGain();
      n.gain.value = 0.5;
      const l = c.createOscillator(),
        lg = c.createGain();
      l.frequency.value = 11;
      lg.gain.value = 0.14;
      l.connect(lg).connect(n.gain);
      l.start();
      n.connect(g);
      noiseLoop(c, n, 420, 0.7);
      const o = c.createOscillator(),
        og = c.createGain();
      o.type = 'triangle';
      o.frequency.value = 118;
      og.gain.value = 0.05;
      o.connect(og).connect(g);
      o.start();
    });
    this.loop('buzz', (c, g, o_) => {
      o_.connect(this.mAmb);
      for (const f of [100, 200, 300, 500]) {
        const o = c.createOscillator(),
          h = c.createGain();
        o.type = 'sawtooth';
        o.frequency.value = f;
        h.gain.value = 14 / f;
        o.connect(h).connect(g);
        o.start();
      }
    });
    this.loop('cam', (c, g, o_) => {
      o_.connect(this.mAmb);
      noiseLoop(c, g, 5200, 0.5);
      const o = c.createOscillator(),
        h = c.createGain();
      o.frequency.value = 7800;
      h.gain.value = 0.04;
      o.connect(h).connect(g);
      o.start();
    });
    this.loop('breath', (c, g, o_) => {
      o_.connect(this.mAmb);
      o_.connect(this.mAmbWet);
      const n = c.createGain();
      n.gain.value = 0.45;
      const l = c.createOscillator(),
        lg = c.createGain();
      l.frequency.value = 0.42;
      lg.gain.value = 0.45;
      l.connect(lg).connect(n.gain);
      l.start();
      n.connect(g);
      noiseLoop(c, n, 620, 2.2, 'bandpass', 0.7);
    });
    // el fondo cambia con la noche: un grave que late despacio, chapa que gime más allá de las paredes y un agudo que apenas se oye
    this.loop('cap_grave', (c, g, o_) => {
      o_.connect(this.mAmb);
      o_.connect(this.mAmbWet);
      for (const [f, v, lento] of [[41, 0.5, 0.07], [43.4, 0.42, 0.11], [61.7, 0.16, 0.05]]) {
        const o = c.createOscillator(),
          q = c.createGain(),
          l = c.createOscillator(),
          lg = c.createGain();
        o.frequency.value = f;
        q.gain.value = v;
        l.frequency.value = lento;
        lg.gain.value = v * 0.55;
        l.connect(lg).connect(q.gain);
        o.connect(q).connect(g);
        o.start();
        l.start();
      }
    });
    this.loop('cap_chapa', (c, g, o_) => {
      o_.connect(this.mAmb);
      o_.connect(this.mAmbWet);
      // parciales que no casan, cada uno con su vaivén: suena a chapa frotada
      [[173, 0.05], [241, 0.043], [377, 0.029], [559, 0.019], [811, 0.013]].forEach(([f, v], i) => {
        const o = c.createOscillator(),
          q = c.createGain(),
          l = c.createOscillator(),
          lg = c.createGain(),
          d = c.createOscillator(),
          dg = c.createGain(),
          p = c.createStereoPanner?.();
        o.frequency.value = f;
        q.gain.value = 0;
        l.frequency.value = 0.031 + i * 0.017;
        lg.gain.value = v;
        d.frequency.value = 0.09 + i * 0.05;
        dg.gain.value = f * 0.012;
        l.connect(lg).connect(q.gain);
        d.connect(dg).connect(o.frequency);
        if (p) {
          p.pan.value = ((i % 3) - 1) * 0.8;
          o.connect(q).connect(p).connect(g);
        } else o.connect(q).connect(g);
        for (const x of [o, l, d]) x.start();
      });
    });
    this.loop('cap_aguda', (c, g, o_) => {
      o_.connect(this.mAmb);
      o_.connect(this.mAmbWet);
      for (const [f, l0] of [[1244, 4.1], [1319, 5.3], [1397, 3.3], [2093, 6.1]]) {
        const o = c.createOscillator(),
          q = c.createGain(),
          l = c.createOscillator(),
          lg = c.createGain();
        o.frequency.value = f;
        q.gain.value = 0.02;
        l.frequency.value = l0;
        lg.gain.value = 0.014;
        l.connect(lg).connect(q.gain);
        o.connect(q).connect(g);
        o.start();
        l.start();
      }
    });
    this.loop('dread', (c, g, o_) => {
      o_.connect(this.mAmbWet);
      o_.connect(this.mAmb);
      for (const f of [233, 247, 262, 277.5]) {
        const o = c.createOscillator(),
          h = c.createGain(),
          l = c.createOscillator(),
          lg = c.createGain();
        o.type = 'sawtooth';
        o.frequency.value = f;
        h.gain.value = 0.05;
        l.frequency.value = 0.2 + Math.random() * 0.5;
        lg.gain.value = 4;
        l.connect(lg).connect(o.frequency);
        const q = c.createBiquadFilter();
        q.type = 'lowpass';
        q.frequency.value = 900;
        o.connect(q).connect(h).connect(g);
        o.start();
        l.start();
      }
    });
    // un fondo propio por cámara: nevera, letreros, tubo que parpadea, máquinas viejas, agua, viento en el telón
    const zumba = (c, g, fs, type, v, f0 = 1800) => {
        const q = c.createBiquadFilter();
        q.type = 'lowpass';
        q.frequency.value = f0;
        q.connect(g);
        for (const f of fs) {
          const o = c.createOscillator(),
            h = c.createGain();
          o.type = type;
          o.frequency.value = f;
          h.gain.value = v;
          o.connect(h).connect(q);
          o.start();
        }
        return q;
      },
      late = (c, param, hz, v) => {
        const l = c.createOscillator(),
          lg = c.createGain();
        l.frequency.value = hz;
        lg.gain.value = v;
        l.connect(lg).connect(param);
        l.start();
      };
    const SALA = {
      kitchen: (c, g) => {
        zumba(c, g, [120, 240, 361, 480], 'triangle', 0.16);
        noiseLoop(c, g, 900, 0.8);
      },
      dining: (c, g) => {
        late(c, noiseLoop(c, g, 520, 3).frequency, 0.13, 260);
        zumba(c, g, [311, 312.6], 'sine', 0.05);
      },
      stage: (c, g) => {
        late(c, noiseLoop(c, g, 380, 2).frequency, 0.09, 190);
        zumba(c, g, [440, 443, 659], 'sine', 0.03);
      },
      reef: (c, g) => {
        late(c, noiseLoop(c, g, 700, 6, 'bandpass', 0.6).frequency, 0.31, 420);
        late(c, zumba(c, g, [180, 271], 'sawtooth', 0.07, 700).frequency, 0.2, 350);
      },
      hallL: (c, g) => {
        late(c, zumba(c, g, [200, 300, 500, 1100], 'sawtooth', 0.05, 2600).frequency, 7.3, 1500);
      },
      cornerL: (c, g) => {
        noiseLoop(c, g, 1500, 1.4);
        zumba(c, g, [150, 226], 'square', 0.05, 900);
      },
      hallR: (c, g) => {
        const q = zumba(c, g, [262, 330, 392, 523.5], 'square', 0.025, 1600);
        late(c, q.frequency, 3.1, 1100);
        late(c, q.detune, 0.23, 900);
      },
    };
    this.salas = Object.keys(SALA);
    for (const r of this.salas)
      this.loop('sala_' + r, (c, g, o_) => {
        o_.connect(this.mAmb);
        o_.connect(this.mAmbWet);
        SALA[r](c, g);
      });
    for (const n of ['ambiente', 'respira']) if (this.buf[n]) this.bed(n);
    for (const n of ['ambiente2', 'ambiente3']) this.fondo(n);
  }
  sala(r) {
    for (const k of this.salas || []) this.level('sala_' + k, k === r ? 0.16 : 0, 0.25);
  }
  // Las capas del fondo según la hora (0 a 6) y el peligro (0 a 1). De vez en cuando todo calla unos segundos: eso también da miedo
  capas(hora, peligro, cam, fuera, dt) {
    this.calma = (this.calma ?? 50) - dt;
    if (this.calma < -5.5 || (this.calma < 0 && peligro > 0.3)) this.calma = 45 + Math.random() * 50;
    const k = fuera ? 0 : this.calma < 0 ? 0.04 : cam ? 0.45 : 1;
    this.level('ambient', fuera ? 0.12 : (0.42 + hora * 0.05) * (this.calma < 0 ? 0.12 : 1), this.calma < 0 ? 0.5 : 1.4);
    this.level('ambiente2', k * (0.2 + 0.05 * hora) * (1 - 0.5 * peligro), 2.5);
    this.level('ambiente3', k * Math.max(0, hora - 1.5) * 0.09 * (1 - peligro), 3);
    this.level('cap_grave', k * (0.04 + 0.018 * hora), 1.6);
    this.level('cap_chapa', k * clamp((hora - 1) / 4, 0, 1) * 0.5, 2.2);
    this.level('cap_aguda', k * (clamp((hora - 3) / 3, 0, 1) * 0.16 + peligro * 0.42), 1.2);
  }
  // Los que no tienen música propia grabada se delatan por lo que les suena dentro: hierro, cencerro, fuelle, trinquete, latas
  delata(quien, pan = 0, g = 1, t = 0) {
    this.play('motivo_' + quien, { pan, g: 0.62 * g, t, rate: 0.97 + Math.random() * 0.06, lpf: g < 0.6 ? 900 + 2600 * g : 0 });
  }
  hush(time = 0.1) {
    for (const k in this.loops) this.level(k, 0, time);
  }

  // --- efectos ---
  click() {
    this.tone({ f: 1200, to: 700, type: 'square', d: 0.03, g: 0.05, wet: 0 });
  }
  hover() {
    this.tone({ f: 640, type: 'triangle', d: 0.03, g: 0.03, wet: 0 });
  }
  denied() {
    this.tone({ f: 150, type: 'square', d: 0.12, g: 0.08, lp: 700 });
    this.tone({ f: 120, type: 'square', t: 0.12, d: 0.14, g: 0.08, lp: 700 });
  }
  door(side, closed) {
    if (this.play(closed ? 'puerta_cierra' : 'puerta_abre', { pan: side === 'L' ? -0.75 : 0.75, g: closed ? 1.1 : 0.6 })) return;
    const pan = side === 'L' ? -0.75 : 0.75;
    this.hiss({ d: 0.24, g: 0.35, f: closed ? 900 : 400, to: closed ? 300 : 1100, pan, q: 1.5 });
    this.tone({ f: 70, to: 32, t: closed ? 0.2 : 0.02, d: 0.35, g: closed ? 0.8 : 0.3, pan });
    this.hiss({ t: closed ? 0.2 : 0.22, d: 0.14, g: closed ? 0.8 : 0.25, f: 240, type: 'lowpass', pan });
    this.tone({ f: 410, to: 380, type: 'square', t: closed ? 0.2 : 0.25, d: 0.18, g: 0.05, pan, wet: 0.5 });
  }
  strain(side, dead) {
    const pan = side === 'L' ? -0.8 : 0.8;
    this.play('crujido0', { pan, g: 0.7, rate: dead ? 0.7 : 1.5 });
    this.tone({
      f: dead ? 190 : 120,
      to: dead ? 48 : 210,
      type: 'sawtooth',
      a: 0.05,
      d: dead ? 0.9 : 1.1,
      g: 0.09,
      pan,
      lp: 1600,
      vib: 9,
      vibF: 24,
      wet: 0.4,
    });
  }
  light(side, on) {
    const pan = side === 'L' ? -0.6 : 0.6;
    this.hiss({ d: 0.02, g: 0.3, f: 3000, pan });
    if (on) this.tone({ f: 100, type: 'sawtooth', d: 0.12, g: 0.09, pan, lp: 1200 });
  }
  // La voz de cada uno; con la puerta o la pared en medio, apagada
  voz(who, pan = 0, { g = 0.7, t = 0, lpf = 0 } = {}) {
    this.play('m_' + who, { pan, g, t, lpf, rate: 0.95 + Math.random() * 0.1 });
  }
  steps(pan, n = 4, vol = 1, gap = 0.42, { sordo = false, who = '', lejos = 0 } = {}) {
    const peso = { bruno: 0.74, otto: 0.88, tima: 1.16, tiko: 0.97, quinto: 0.68 }[who] || 1; // cada muñeco pisa distinto; tras la puerta cerrada se oye apagado
    if (this.buf.paso0) {
      const propio = !!FIRMA[who],
        lpf = sordo ? 420 : lejos || (vol < 0.5 ? 900 : 0),
        primero = Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) {
        const t = (i * gap + (who === 'tima' && i % 2 ? 0.14 : 0)) / Math.sqrt(peso) + Math.random() * 0.05;
        this.play('paso' + Math.floor(Math.random() * 8), {
          pan,
          g: vol * (0.85 + Math.random() * 0.3) * (propio ? 0.6 : 1),
          rate: peso * (0.93 + Math.random() * 0.14),
          t,
          lpf,
        });
        // tras la puerta se filtra algo menos que el golpe, para que aún se sepa quién es
        if (propio)
          this.play('p_' + who + ((primero + i) % 3), { pan, g: vol, rate: 0.96 + Math.random() * 0.08, t, lpf: lpf && Math.max(lpf, 700) * 1.6 });
      }
      return;
    }
    for (let i = 0; i < n; i++) {
      const t = i * gap + Math.random() * 0.04;
      this.tone({ f: 68 + Math.random() * 10, to: 34, t, d: 0.2, g: 0.55 * vol, pan, wet: 0.6 });
      this.hiss({ t, d: 0.06, g: 0.2 * vol, f: 330, type: 'lowpass', pan, wet: 0.6 });
      this.tone({ f: 900 + Math.random() * 500, type: 'triangle', t: t + 0.09, d: 0.07, g: 0.02 * vol, pan, wet: 0.7 });
    }
  }
  run() {
    if (
      this.play('carrera', {
        g: 2.6,
        at: [-5.5, 0, -6],
        path: [
          [-4, 0, -3.5],
          [-2.6, 0, -1.4],
          [-1.7, 0, -0.9],
        ],
        dur: 3.7,
      })
    )
      return;
    for (let i = 0; i < 17; i++) {
      const k = i / 17,
        t = i * 0.205,
        pan = -0.95 + 0.25 * k;
      this.tone({ f: 95, to: 40, t, d: 0.12, g: 0.15 + 0.75 * k, pan, wet: 0.5 });
      this.hiss({ t, d: 0.05, g: 0.1 + 0.4 * k, f: 700, pan, wet: 0.5 });
    }
  }
  bang(side) {
    if (this.play('golpes', { pan: side === 'R' ? 0.75 : -0.75, g: 1.25 })) return;
    for (let i = 0; i < 4; i++) {
      const t = i * 0.23;
      this.tone({ f: 88, to: 30, t, d: 0.4, g: 1, pan: -0.8, wet: 0.6 });
      this.hiss({ t, d: 0.18, g: 0.8, f: 500, type: 'lowpass', pan: -0.8, wet: 0.6 });
      this.tone({ f: 233, to: 190, type: 'square', t, d: 0.3, g: 0.1, pan: -0.8, wet: 0.6 });
    }
  }
  mascara(on) {
    this.hiss({ a: 0.02, d: 0.3, g: 0.16, f: on ? 900 : 500, to: on ? 250 : 1100, q: 1.2 });
    this.tone({ f: on ? 120 : 90, to: 55, type: 'triangle', t: on ? 0.16 : 0, d: 0.16, g: 0.2 });
  }
  monitor(open) {
    this.hiss({ d: 0.18, g: 0.2, f: open ? 700 : 2600, to: open ? 3600 : 500, wet: 0 });
    this.tone({ f: open ? 240 : 900, to: open ? 1500 : 120, type: 'triangle', d: 0.14, g: 0.06, wet: 0 });
  }
  cam() {
    this.hiss({ d: 0.09, g: 0.2, f: 3800, wet: 0 });
    this.tone({ f: 1760, type: 'square', d: 0.03, g: 0.03, wet: 0 });
  }
  glitch() {
    if (this.play('interferencia', { g: 0.45, rate: 0.8 + Math.random() * 0.5 })) return;
    for (let i = 0; i < 7; i++)
      this.hiss({ t: i * 0.06 + Math.random() * 0.03, d: 0.04, g: 0.28, f: 800 + Math.random() * 5000, q: 3, wet: 0 });
    this.tone({ f: 90, type: 'square', d: 0.4, g: 0.06, vib: 60, vibF: 27, wet: 0 });
  }
  lure(ok) {
    if (this.play('senuelo', { g: 0.6 })) {
      if (ok) this.steps(0.3, 3, 0.35, 0.36);
      return;
    }
    [659, 784, 988, 784, 1175].forEach((f, i) => {
      this.tone({ f, type: 'square', t: i * 0.13, d: 0.16, g: 0.06, wet: 0.7, lp: 2600 });
      this.tone({ f: f * 1.007, type: 'triangle', t: i * 0.13, d: 0.3, g: 0.09, wet: 0.7 });
    });
    if (ok) this.steps(0, 3, 0.35, 0.36);
  }
  laugh(pan = 0) {
    if (this.play('risa_bruno', { pan, g: 0.7, rate: 0.9 + Math.random() * 0.12 })) return;
    [0, 0.2, 0.38, 0.55, 0.75].forEach((t, i) => {
      this.tone({
        f: 105 - i * 7,
        to: 72 - i * 5,
        type: 'sawtooth',
        t,
        a: 0.02,
        d: 0.14,
        g: 0.22,
        pan,
        wet: 0.9,
        lp: 520,
        vib: 9,
        vibF: 30,
      });
      this.hiss({ t, d: 0.12, g: 0.07, f: 500, pan, wet: 0.9 });
    });
  }
  // un aviso propio para quien no tiene tema: la hiena, los viejos, el tiburón y el mapache
  motivo(quien, v = 1, pan = 0) {
    if (quien === 'risco') {
      // risa rota y lenta, con algo que se arrastra
      [0, 0.34, 0.8].forEach((t, i) => this.tone({ f: 300 - i * 55, to: 190 - i * 40, type: 'square', t, a: 0.03, d: 0.22, g: 0.05 * v, pan, wet: 0.9, lp: 900, vib: 28, vibF: 60 }));
      this.hiss({ t: 1.1, a: 0.2, d: 0.7, g: 0.12 * v, f: 320, to: 180, pan, wet: 0.7 });
    } else if (quien === 'viejo') {
      // motor gripado: dos gemidos graves y un chasquido
      [0, 0.7].forEach((t) => this.tone({ f: 74, to: 52, type: 'sawtooth', t, a: 0.18, d: 0.45, g: 0.13 * v, pan, wet: 0.8, lp: 380, vib: 4, vibF: 9 }));
      this.hiss({ t: 1.35, d: 0.05, g: 0.2 * v, f: 2400, pan, wet: 0.9 });
    } else if (quien === 'tiburon') {
      // agua que gotea y un zumbido muy bajo
      this.tone({ f: 46, to: 40, type: 'sine', a: 0.4, d: 1.3, g: 0.3 * v, pan, wet: 0.5 });
      [0.2, 0.62, 1.2].forEach((t) => this.tone({ f: 900, to: 1700, type: 'sine', t, a: 0.004, d: 0.07, g: 0.09 * v, pan, wet: 1 }));
    } else {
      // uñitas en la chapa y dos chillidos
      for (let i = 0; i < 9; i++) this.hiss({ t: i * 0.07 + Math.random() * 0.02, d: 0.025, g: 0.13 * v, f: 3200, q: 3, pan, wet: 0.6 });
      [0.7, 0.86].forEach((t) => this.tone({ f: 1500, to: 2100, type: 'triangle', t, a: 0.01, d: 0.09, g: 0.06 * v, pan, wet: 0.7 }));
    }
  }
  creak() {
    if (this.play('crujido' + Math.floor(Math.random() * 7), { pan: Math.random() * 2 - 1, g: 0.35 })) return;
    const p = Math.random() * 2 - 1;
    if (Math.random() < 0.5)
      this.tone({
        f: 170 + Math.random() * 90,
        to: 120,
        type: 'sawtooth',
        a: 0.15,
        d: 0.7,
        g: 0.025,
        pan: p,
        wet: 1,
        vib: 20,
        vibF: 13,
        lp: 1400,
      });
    else this.steps(p, 1, 0.25);
  }
  // el zarpazo: primero el brazo que se arma (motor que sube), luego el aire cortado, las uñas y el golpe seco
  zarpa(fase, pan = 0, v = 1) {
    if (fase === 'aviso') {
      this.tone({ f: 90, to: 520, type: 'sawtooth', a: 0.28, d: 0.08, g: 0.16 * v, pan, lp: 1500, vib: 24, vibF: 38 });
      this.hiss({ a: 0.3, d: 0.05, g: 0.22 * v, f: 350, to: 2400, q: 3, pan });
      return;
    }
    // amagos de la ronda: chirrido corto de servo y uñas que arrastran; en la parada en seco, un chasquido
    if (fase === 'lanza' || fase === 'falso') {
      const d = fase === 'lanza' ? 0.3 : 0.12;
      this.tone({ f: 130, to: fase === 'lanza' ? 340 : 210, type: 'sawtooth', a: 0.03, d, g: 0.11 * v, pan, lp: 1200, vib: 30, vibF: 45 });
      this.hiss({ a: 0.02, d, g: 0.16 * v, f: 2600, to: 900, q: 5, pan });
      return;
    }
    if (fase === 'seco') {
      this.tone({ f: 75, to: 40, type: 'square', d: 0.09, g: 0.22 * v, pan, lp: 700 });
      this.hiss({ d: 0.04, g: 0.25 * v, f: 1900, q: 6, pan });
      return;
    }
    // al aire: silbido de garras (pegado al oído si iban por ti) y porrazo seco contra pared o suelo
    if (fase === 'roza' || fase === 'falla') {
      const oido = fase === 'roza' ? (pan < 0 ? -0.9 : 0.9) : pan;
      for (let i = 0; i < 3; i++) this.hiss({ t: i * 0.035, a: 0.04, d: 0.13, g: 0.45 * v, f: 2200 + i * 900, to: 6800, q: 6, pan: oido });
      this.tone({ f: 105, to: 34, t: 0.17, d: 0.25, g: 0.6 * v, pan, lp: 500 });
      this.hiss({ t: 0.17, d: 0.18, g: 0.35 * v, f: 900, to: 200, type: 'lowpass', pan });
      return;
    }
    this.hiss({ a: 0.03, d: 0.14, g: 0.6 * v, f: 4200, to: 500, q: 1.2, pan });
    for (let i = 0; i < 3; i++) this.hiss({ t: 0.05 + i * 0.045, d: 0.2, g: 0.4 * v, f: 6200 - i * 700, to: 1800, q: 7, type: 'bandpass', pan });
    this.tone({ f: 120, to: 38, t: 0.05, d: 0.28, g: 0.7 * v, pan, dist: true, lp: 600 });
  }
  sting() {
    if (this.play('golpe_susto', { g: 0.95, rate: 0.95 + Math.random() * 0.1 })) return;
    [196, 207.6, 277.2, 293.7].forEach((f) => this.tone({ f: f * 2, type: 'sawtooth', a: 0.01, d: 1.1, g: 0.09, wet: 0.8, lp: 2600 }));
    this.tone({ f: 60, to: 40, d: 0.8, g: 0.7 });
  }
  heart(v = 1) {
    if (this.play('latido', { g: 0.9 * v })) return;
    this.tone({ f: 58, to: 38, d: 0.13, g: 0.5 * v, wet: 0 });
    this.tone({ f: 52, to: 34, t: 0.17, d: 0.16, g: 0.38 * v, wet: 0 });
  }
  powerDown() {
    if (this.buf.apagon) {
      this.hush(0.25);
      this.play('apagon', { g: 1.1 });
      return;
    }
    this.hush(0.25);
    this.tone({ f: 220, to: 18, type: 'sawtooth', d: 2.6, g: 0.3, lp: 900 });
    this.tone({ f: 60, to: 22, d: 1.6, g: 0.9 });
    this.hiss({ d: 0.3, g: 0.6, f: 300, type: 'lowpass' });
  }
  // Nana original en modo menor, como de cajita de música gastada
  // la cajita del taller, nota a nota: quien llama marca el paso, y así suena más lenta según se acaba
  cajita(i, g = 0.1) {
    const n = [587, 698, 880, 831, 698, 587, 554, 659, 784, 698, 587, 440, 466, 587, 698, 659, 554, 587][i % 18];
    this.tone({ f: n, d: 0.9, g, pan: 0.2, wet: 0.7, type: 'triangle' });
    this.tone({ f: n * 3.01, d: 0.25, g: g * 0.2, pan: 0.2, wet: 0.7 });
  }
  musicBox(t = 0) {
    if (this.play('nana', { pan: 0.6, g: 0.8, t })) return;
    const n = [
      [587, 0],
      [698, 0.5],
      [880, 1],
      [831, 1.75],
      [698, 2.25],
      [587, 2.75],
      [554, 3.5],
      [659, 4],
      [784, 4.5],
      [698, 5.25],
      [587, 5.75],
      [440, 6.25],
      [466, 7],
      [587, 7.5],
      [698, 8],
      [659, 8.75],
      [554, 9.25],
      [587, 10],
    ];
    this.box = n.map(
      ([f, t]) =>
        this.tone({ f: f * (1 - t * 0.004), t: t * 0.92, d: 1.5, g: 0.16, pan: 0.65, wet: 0.8, type: 'triangle' }) ||
        this.tone({ f: f * 3.01, t: t * 0.92, d: 0.4, g: 0.03, pan: 0.65, wet: 0.8 }),
    );
  }
  scream(kind) {
    // primero, nada: el susto entra después de un instante en silencio
    const s = this.silencio();
    if (kind === 'quinto') {
      // no es un muñeco: alguien grita dentro de un saco de felpa, y por encima chirría el metal
      this.play('grito_tima', { g: 1, rate: 0.42, lpf: 1500, t: s });
      this.play('grito_bruno', { g: 0.8, rate: 0.5, lpf: 2400, t: s + 0.05 });
      this.play('golpe_susto', { g: 0.7, rate: 0.6, t: s });
      this.tone({ t: s, f: 1900, to: 700, type: 'square', d: 0.9, a: 0.01, g: 0.06, vib: 90, vibF: 41 });
      this.tone({ t: s, f: 1330, to: 2600, type: 'sawtooth', d: 0.7, a: 0.02, g: 0.05, vib: 60, vibF: 29 });
      return;
    }
    // la hiena y los viejos: su grito ya lleva dentro los golpes de su ataque
    if (/^(risco|viejo_)/.test(kind) && this.buf['grito_' + kind]) {
      const A = { risco: [-0.5, -1.1, -1.4], viejo_bruno: [-0.6, 0, -2.4], viejo_tima: [1.1, 0, -2.2], viejo_otto: [0, 0.4, -1.6], viejo_tiko: [0.3, 0, -4.5] }[kind];
      this.play('grito_' + kind, { g: 1, at: A, path: [[A[0] * 0.5, A[1] * 0.5, A[2] * 0.6], [0, 0, -0.7], [0, 0, -0.6]], dur: 0.75, t: s });
      this.play('grito_' + kind, { g: 0.35, t: s });
      this.play('golpe_susto', { g: 0.5, rate: kind === 'viejo_tiko' ? 0.55 : 0.75, t: s + (kind === 'viejo_tiko' ? 0.72 : 0) });
      return;
    }
    // si su grito aún no ha cargado, se usa el de otro, más grave, con chirrido de metal encima
    const otro = { risco: ['otto', 0.62], viejo_bruno: ['bruno', 0.66], viejo_tima: ['tima', 0.72], viejo_otto: ['otto', 0.7], viejo_tiko: ['tiko', 0.58] }[kind];
    if (otro && this.buf['grito_' + otro[0]]) {
      const [q, r] = otro;
      for (const [t, k, g] of [[0, 1, 1], [0.07, 1.12, 0.6], [0.45, 0.86, 0.75]]) this.play('grito_' + q, { t: s + t, rate: r * k, g, lpf: 3200 });
      this.play('golpe_susto', { g: 0.7, rate: 0.6, t: s });
      this.tone({ t: s, f: 1700, to: 620, type: 'square', d: 1, a: 0.01, g: 0.07, vib: 90, vibF: 37 });
      return;
    }
    if (this.buf['grito_' + kind]) {
      const A = { bruno: [1.8, 0, -1.2], tima: [0, -1.2, -0.8], otto: [0, 1.8, -0.4], tiko: [-2.4, 0, -1.6] }[kind];
      this.play('grito_' + kind, {
        g: 1.0,
        at: A,
        path: [
          [A[0] * 0.2, A[1] * 0.2, -0.8],
          [0, 0, -0.7],
          [0, 0, -0.6],
        ],
        dur: 0.6,
        t: s,
      });
      this.play('grito_' + kind, { g: 0.32, t: s });
      this.play('golpe_susto', { g: 0.55, rate: 0.8, t: s });
      // y por encima, lo suyo: nadie repite su propio grito a otra velocidad
      if (kind === 'bruno') {
        // tres pisotones que hunden el suelo y el aire que le queda dentro
        for (const t of [0, 0.34, 0.95]) this.tone({ t: s + t, f: 62, to: 27, d: 0.5, a: 0.004, g: 0.9 });
        this.hiss({ t: s + 0.9, a: 0.08, d: 1, g: 0.5, f: 480, to: 150, q: 1.1, wet: 0.2 });
        this.tone({ t: s + 0.9, f: 96, to: 48, type: 'sawtooth', a: 0.05, d: 0.9, g: 0.34, vib: 30, vibF: 23, dist: true });
      } else if (kind === 'tima') {
        // el cuello se estira crujiendo, hueso a hueso, y al final un balido roto
        for (let i = 0; i < 9; i++) this.hiss({ t: s + 0.3 + i * i * 0.011, d: 0.035, a: 0.001, g: 0.55, f: 1500 + i * 190, q: 7 });
        for (let i = 0; i < 10; i++) this.tone({ t: s + 1.1 + i * 0.075, f: 470 - i * 14, to: 360 - i * 12, type: 'sawtooth', d: 0.06, a: 0.004, g: 0.26, dist: true, wet: 0.2 });
      } else if (kind === 'otto') {
        // alas: golpes de aire cada vez más seguidos, de un oído a otro, y un chirrido que se cae
        for (let i = 0, t = 0.2; i < 12; i++, t += 0.15 - i * 0.007) this.hiss({ t: s + t, a: 0.012, d: 0.1, g: 0.6, f: 300, to: 950, q: 0.8, pan: i % 2 ? 0.7 : -0.7 });
        this.tone({ t: s + 1.15, f: 3300, to: 1250, type: 'sawtooth', a: 0.01, d: 0.7, g: 0.12, vib: 420, vibF: 27, wet: 0.3 });
      } else if (kind === 'tiko') {
        // salta la cuerda de la caja: la carraca se dispara, el muelle y las notas cayéndose
        for (let i = 0; i < 16; i++) this.hiss({ t: s + 0.25 + i * 0.034, d: 0.016, a: 0.001, g: 0.5, f: 2900, q: 9 });
        this.tone({ t: s + 0.82, f: 190, to: 70, type: 'triangle', d: 0.8, a: 0.003, g: 0.5, vib: 70, vibF: 15 });
        [1175, 988, 831, 622, 415].forEach((f, i) => this.tone({ t: s + 0.95 + i * 0.12, f, to: f * 0.8, d: 0.5, g: 0.12, wet: 0.6 }));
      }
      this.flesh(s + 0.42);
      /* cada uno grita con sus golpes */ return;
    }
    const base = { bruno: 150, tima: 420, otto: 610, tiko: 230 }[kind] || 200;
    for (const [m, g, v] of [
      [1, 0.5, 40],
      [1.51, 0.4, 70],
      [2.13, 0.35, 90],
      [0.5, 0.5, 20],
    ])
      this.tone({
        t: s,
        f: base * m,
        to: base * m * 0.62,
        type: 'sawtooth',
        a: 0.01,
        d: 1.55,
        g,
        vib: v,
        vibF: 31 + m * 7,
        dist: true,
        wet: 0.2,
      });
    this.hiss({ t: s, a: 0.005, d: 1.4, g: 0.9, f: 2400, to: 700, q: 0.4, wet: 0.2 });
    this.tone({ t: s, f: 48, to: 30, d: 1.2, g: 1 });
    if (kind === 'tima')
      for (let i = 0; i < 12; i++) this.tone({ f: 540, to: 400, type: 'sawtooth', t: s + i * 0.09, d: 0.07, g: 0.35, dist: true });
    if (kind === 'otto') this.tone({ t: s, f: 1900, to: 900, type: 'square', d: 1.1, g: 0.2, vib: 200, vibF: 18 });
  }
  hour() {
    if (this.play('hora', { g: 0.35 })) return;
    [392, 523].forEach((f, i) => this.tone({ f, t: i * 0.5, d: 1.8, g: 0.09, wet: 1 }));
  }
  win() {
    if (this.play('victoria', { g: 0.8 })) return;
    [
      [523, 0],
      [659, 0.32],
      [784, 0.64],
      [1047, 1.1],
      [784, 1.6],
      [1047, 1.95],
      [1319, 2.4],
    ].forEach(([f, t]) => {
      this.tone({ f, t, d: 1.7, g: 0.16, wet: 0.8 });
      this.tone({ f: f * 2.01, t, d: 0.7, g: 0.05, wet: 0.8 });
    });
  }
  medal() {
    [880, 1109, 1319, 1760].forEach((f, i) => this.tone({ f, type: 'triangle', t: i * 0.08, d: 0.35, g: 0.09, wet: 0.5 }));
  }
  // --- voz: se baja solo la de la noche en curso ---
  voices(calls, id) {
    this.trae(id === 'fin' ? ['fin_ask_0', 'fin_off_0', 'fin_stay_0'] : calls[id].map((_, i) => `${id}_${i}`));
  }
  trae(names) {
    for (const n of names) {
      const f = 'voz_' + n;
      if (this.buf[f] || this.raw[f]) continue;
      fetch(`${this.base}sfx/${f}.mp3`)
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((a) => {
          if (a) {
            this.raw[f] = a;
            if (this.ctx) return this.decode(f);
          }
        })
        .catch(() => {});
    }
  }
  // cuánto suena ahora mismo la voz que se oye, de 0 a 1, para mover la boca de quien habla
  nivel() {
    const q = this.boca;
    if (!q || !this.ctx) return null;
    const s = this.ctx.currentTime - q.t0;
    if (s < 0 || s > q.d.duration) return null;
    const D = q.d.getChannelData(0),
      i0 = Math.floor(s * q.d.sampleRate),
      n = Math.min(1100, D.length - i0);
    let e = 0;
    for (let i = 0; i < n; i += 3) e += D[i0 + i] * D[i0 + i];
    return { n: q.n, v: Math.min(1, Math.sqrt((3 * e) / Math.max(3, n)) * 6) };
  }
  say(n) {
    this.hangUp();
    const b = this.play(n, { g: 0.95, dry: true });
    if (!b) return 0;
    this.voice = b;
    this.aparta(true);
    b.addEventListener?.('ended', () => {
      if (this.voice === b) {
        this.voice = null;
        this.aparta(false);
      }
    });
    return this.buf[n].duration;
  }
  hangUp() {
    try {
      this.voice?.stop();
    } catch {
      /* ya había terminado */
    }
    this.voice = null;
    this.aparta(false);
  }
  whisper(pan = Math.random() - 0.5) {
    const m = pan < 0 ? -1 : 1;
    this.play('susurro' + Math.floor(Math.random() * 3), {
      g: 0.4,
      at: [0.28 * m, 0, 0.1],
      path: [
        [0.16 * m, 0, 0.3],
        [-0.16 * m, 0, 0.3],
        [-0.24 * m, 0, 0.02],
      ],
    });
  } // de un oído al otro, por la nuca
  nape() {
    this.play('respira', { g: 0.75, rate: 1.12, at: [0.05, 0, 0.32], path: [[0.12, 0, 0.2]] });
  }
  overhead() {
    for (let i = 0; i < 7; i++)
      this.play('paso' + (i % 8), {
        g: 1.5,
        t: i * 0.5 + (i > 4 ? 0.5 : 0),
        rate: 0.85,
        lpf: 1500,
        at: [-2.4 + i * 0.75, 2.2, -0.6 + i * 0.15],
      });
  }
  crawl(pan) {
    const q = this.spot(pan, 4),
      e = this.spot(pan * 0.8, 1.6);
    for (let i = 0; i < 11; i++) {
      const f = i / 10;
      this.play('crujido' + (i % 7), {
        g: 0.5,
        rate: 2.2 + Math.random() * 0.8,
        t: i * 0.17 + Math.random() * 0.05,
        at: [q[0] + (e[0] - q[0]) * f, -0.8, q[2] + (e[2] - q[2]) * f],
      });
    }
  }
  drip(pan) {
    this.play('goteo', { g: 0.7, at: this.spot(pan, 1.8) });
  }
  golpeMesa() {
    // la palma en la madera, la mesa entera y lo que hay encima, que salta
    this.tone({ f: 120 + Math.random() * 20, to: 46, d: 0.22, a: 0.001, g: 0.9 });
    this.hiss({ d: 0.07, a: 0.001, g: 0.9, f: 900, to: 260, q: 0.7 });
    for (let i = 0; i < 4; i++) this.hiss({ t: 0.05 + i * 0.045 + Math.random() * 0.02, d: 0.025, a: 0.001, g: 0.16, f: 2400 + Math.random() * 1800, q: 8, pan: Math.random() - 0.5 });
  }
  knock(pan) {
    this.play('toctoc', { g: 1.4, at: this.spot(pan, 1.6) });
  }
  child(pan) {
    this.play('risa_nina', {
      g: 0.9,
      rate: 0.85 + Math.random() * 0.1,
      at: this.spot(pan, 3),
      path: [[pan * 0.5, 0, 1.2], this.spot(-pan, 3)],
    });
  }
  riser() {
    return this.play('crescendo', { g: 0.75 });
  }
  flesh(t = 0) {
    this.play('carne', { g: 0.9, t, at: [0, -0.1, -0.5] });
  }
  blip() {
    this.tone({ f: 300 + Math.random() * 120, type: 'square', d: 0.035, g: 0.022, wet: 0.05, lp: 1500 });
  }
  ring() {
    for (const t of [0, 1.1])
      for (let i = 0; i < 9; i++) this.tone({ f: i % 2 ? 480 : 620, type: 'triangle', t: t + i * 0.06, d: 0.06, g: 0.07, wet: 0.4 });
  }
}
