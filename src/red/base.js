// Lo que comparten todos los juegos de la sala
export class Juego {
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
