// La sala: quién está, qué se juega y los puntos de la tarde. Manda el servidor; las pantallas solo piden y pintan.
// No sabe de red: recibe mensajes con message() y contesta con la función send() de cada persona.
import { JUEGOS, ORDEN } from './juegos.js';

export const CALLADO = 20000;
export const MAX = 4,
  COLORES = ['#ffbf3f', '#4fd8ff', '#ff6a5e', '#9be86a'];
// los mismos cuatro, separados también en claridad para quien confunde rojo y verde
export const colores = (dal) =>
  COLORES.splice(0, 4, ...(dal ? ['#f0e442', '#56b4e9', '#d55e00', '#f7b6dc'] : ['#ffbf3f', '#4fd8ff', '#ff6a5e', '#9be86a']));
export const ASPECTO_N = 17;
const SOBRIOS = [0, 14, 15, 16]; // de entrada, personal de la pizzería (guardia, conserje, cocinero, técnico); los disfraces se eligen a mano
const limpio = (t) =>
  (typeof t === 'string' ? t : '')
    .replace(/[\p{C}<>]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 12);
// Un mensaje solo trae valores sencillos: nada de objetos, ni nombres internos de JavaScript, ni números raros.
const sano = (m) => {
  const o = {};
  for (const k of Object.keys(m).slice(0, 12)) {
    const v = m[k];
    if (k === 'd' && m.t === 'voz') o.d = v;
    else if (
      typeof v === 'string' ? v.length <= 60 && !(v in Object.prototype) : typeof v === 'boolean' || v === null || Number.isFinite(v)
    )
      o[k] = v;
  }
  if (o.i !== undefined && !(Number.isInteger(o.i) && o.i >= 0)) delete o.i;
  return o;
};
export const mismoSitio = (origen, host) => {
  if (!origen) return true;
  try {
    return new URL(origen).host === host;
  } catch {
    return false;
  }
};
export const CAMPANA = [
  ['control', { nivel: 1 }],
  ['mantenimiento', { nivel: 1 }],
  ['control', { nivel: 2 }],
  ['mantenimiento', { nivel: 3 }],
  ['control', { nivel: 3 }],
];

export class Sala {
  constructor(code, { rng = Math.random, now = () => Date.now() } = {}) {
    this.code = code;
    this.rng = rng;
    this.now = now;
    this.p = [];
    this.host = null;
    this.fase = 'sala';
    this.juego = 'noche';
    this.nivel = 2;
    this.g = null;
    this.t = 0;
    this.jugadas = {};
    this.camp = null;
    this.fin = null;
    this.acc = 0;
    this.empty = 0;
    this.n = 0;
  }
  // ha llegado con la partida empezada: no juega hasta la siguiente
  mira(q) {
    return this.fase !== 'sala' && !!this.g && !this.g.ids.includes(q.id);
  }
  get vivos() {
    return this.p.filter((q) => q.on);
  }
  // --- entrar, salir y volver ---
  join(name, token, send) {
    let q = this.p.find((x) => x.token === token && token);
    if (q) {
      if (q.on && q.send !== send) q.send({ t: 'adios', por: 'otra' });
      q.on = true;
      q.send = send;
      q.auto = q.mudo = false;
      q.oido = null;
      q.mic = 0;
      if (limpio(name)) q.name = this.unico(limpio(name), q);
    } else {
      if (this.p.length >= MAX) {
        const gone = this.p.find((x) => !x.on && (x.bot || (this.fase === 'sala' && this.now() - (x.off || 0) > 90000)));
        if (!gone) return { error: 'llena' };
        if (this.fase === 'sala') {
          if (gone.mudo) gone.send({ t: 'adios', por: 'llena' });
          this.quita(gone);
        }
      }
      // con la partida empezada se releva a un automático; si no hay, se espera dentro a la siguiente
      const b = this.fase !== 'sala' && this.p.find((x) => x.bot && !x.on);
      if (b) {
        Object.assign(b, { token, send, on: true, bot: false, auto: false, ok: true, oido: null, mic: 0, tk: 60, pts: 0, wins: 0 });
        b.name = this.unico(limpio(name) || `Guardia ${b.c + 1}`, b);
        if (this.g?.names) this.g.names[b.id] = b.name;
        if (this.fase === 'reglas') b.ok = false;
        return this.entra(b);
      }
      const used = this.p.map((x) => x.c),
        c = [0, 1, 2, 3].find((i) => !used.includes(i));
      q = { id: 'j' + ++this.n, token, c, on: true, send, pts: 0, wins: 0, ok: false, bot: false, auto: false, tk: 60, sk: this.skin() };
      q.name = this.unico(limpio(name) || `Guardia ${c + 1}`, q);
      this.p.push(q);
    }
    return this.entra(q);
  }
  entra(q) {
    this.dueno ??= q.id;
    // quien creó la sala recupera el mando al volver de un corte
    if (q.id === this.dueno || !this.p.find((x) => x.id === this.host)?.on) this.host = q.id;
    this.empty = 0;
    this.sync();
    if (this.g) this.vista(q, true);
    return { id: q.id };
  }
  skin() {
    const u = this.p.map((x) => x.sk),
      l = Array.from({ length: ASPECTO_N }, (_, i) => i).filter((i) => !u.includes(i));
    // de entrada, los sobrios: los de neón y purpurina se eligen a mano
    const s = l.filter((i) => SOBRIOS.includes(i)),
      q = s.length ? s : SOBRIOS;
    return q[Math.floor(this.rng() * q.length)];
  }
  unico(n, me) {
    const has = (v) => this.p.some((x) => x !== me && x.name.toLowerCase() === v.toLowerCase());
    if (!has(n)) return n;
    for (let i = 2; i < 9; i++) if (!has(`${n.slice(0, 10)} ${i}`)) return `${n.slice(0, 10)} ${i}`;
    return n;
  }
  leave(id, send) {
    const q = this.p.find((x) => x.id === id);
    if (!q || (send && q.send !== send)) return;
    q.on = q.mudo = false;
    q.off = this.now();
    if (this.fase === 'sala') q.ok = false;
    if (this.host === id) this.host = this.vivos[0]?.id || id;
    if (this.fase === 'reglas') this.checkReady();
    this.sync();
  }
  // La sala se borra: quien siga enganchado sin dar señales recibe el aviso
  apaga() {
    for (const q of this.p) if (q.mudo) q.send({ t: 'adios', por: 'noexiste' });
  }
  quita(q) {
    this.p = this.p.filter((x) => x !== q);
  }
  addBot() {
    if (this.p.length >= MAX || this.fase !== 'sala') return;
    const c = [0, 1, 2, 3].find((i) => !this.p.some((x) => x.c === i));
    this.p.push({
      id: 'j' + ++this.n,
      token: null,
      c,
      on: false,
      bot: true,
      auto: true,
      send() {},
      name: this.unico(['Marga', 'Chano', 'Pino', 'Lola'][c], {}),
      pts: 0,
      wins: 0,
      ok: true,
      tk: 0,
      sk: this.skin(),
    });
    this.sync();
  }
  // --- mensajes ---
  message(id, m) {
    const q = this.p.find((x) => x.id === id);
    if (!q || !m || typeof m !== 'object') return;
    const t = this.now();
    if (q.mudo) {
      // Vuelve a oírse: recupera su sitio sin tener que entrar otra vez
      q.mudo = false;
      q.on = true;
      q.oido = t;
      if (q.id === this.dueno || !this.p.find((x) => x.id === this.host)?.on) this.host = q.id;
      this.sync();
      if (this.g) this.vista(q, true);
    }
    if (!q.on) return;
    q.tk = Math.min(60, q.tk + ((t - (q.tt ?? t)) / 1000) * 40);
    q.tt = t;
    if (q.tk < 1) return;
    q.tk--;
    const jefe = id === this.host;
    m = sano(m);
    if (m.t === 'p') {
      q.oido = t;
      return q.send({ t: 'p', n: m.n });
    }
    if (m.t === 'i') {
      if (this.g && this.fase === 'juego') {
        if (!this.mira(q) && this.g.input(id, m) !== false) this.empuja();
      } else if (this.g && this.fase === 'reglas') {
        if (this.mira(q)) return;
        this.g.pre(id, m);
        for (const x of this.vivos) this.vista(x, true);
      }
      return;
    }
    if (m.t === 'voz') {
      const x = this.p.find((y) => y.id === m.a && y.on && y.id !== id);
      if (x && m.d && typeof m.d === 'object') x.send({ t: 'voz', de: id, d: m.d });
      return;
    }
    if (m.t === 'mic') {
      q.mic = m.on === 2 ? 2 : m.on === 1 ? 1 : 0;
      return this.sync();
    }
    if (m.t === 'gesto' && Number.isInteger(m.g) && m.g >= 0 && m.g < 30 && (m.g < 6 || m.g >= 10) && t - (q.ge || 0) > 700) {
      q.ge = t;
      return this.all({ t: 'gesto', p: id, g: m.g });
    }
    if (m.t === 'nombre' && this.fase === 'sala' && limpio(m.n)) {
      q.name = this.unico(limpio(m.n), q);
      return this.sync();
    }
    if (m.t === 'skin' && this.fase === 'sala' && Number.isInteger(m.n) && m.n >= 0 && m.n < ASPECTO_N) {
      // dos personas no pueden ir iguales; si lo lleva un automático, el automático se cambia
      const o = this.p.find((x) => x !== q && x.sk === m.n);
      if (o && !o.bot) return;
      if (o) o.sk = this.skin();
      q.sk = m.n;
      return this.sync();
    }
    if (m.t === 'listo' && this.fase === 'reglas') {
      q.ok = true;
      this.checkReady();
      return this.sync();
    }
    if (m.t === 'salir') {
      q.on = false;
      this.quita(q);
      if (this.g && this.fase !== 'sala') {
        q.auto = q.bot = true;
        q.on = false;
        q.token = null;
        q.send = () => {};
        this.p.push(q);
      }
      if (this.host === id) this.host = this.vivos[0]?.id || null;
      return this.sync();
    }
    if (!jefe) return;
    if (m.t === 'elige' && this.fase === 'sala' && typeof m.j === 'string' && JUEGOS[m.j]) this.juego = m.j;
    else if (m.t === 'nivel' && this.fase === 'sala' && [1, 2, 3, 4, 5].includes(m.n)) this.nivel = m.n;
    else if (m.t === 'bot') {
      const b = this.p.find((x) => x.bot && x.id === m.p);
      if (b && this.fase === 'sala') this.quita(b);
      else if (!m.p) return this.addBot();
    } else if (m.t === 'echa' && this.fase === 'sala') {
      const x = this.p.find((y) => y.id === m.p && y.id !== id);
      if (x) {
        if (x.on) x.send({ t: 'adios', por: 'echado' });
        this.quita(x);
      }
    } else if (m.t === 'empieza' && this.fase === 'sala') {
      this.camp = null;
      return this.prepara(this.juego);
    } else if (m.t === 'azar' && this.fase === 'sala') {
      const a = ORDEN.filter((j) => JUEGOS[j].min <= this.p.length && j !== this.ultimo),
        menos = Math.min(...a.map((j) => this.jugadas[j] || 0)),
        b = a.filter((j) => (this.jugadas[j] || 0) === menos);
      this.camp = null;
      this.juego = b[Math.floor(this.rng() * b.length)];
      return this.prepara(this.juego);
    } else if (m.t === 'campana' && this.fase === 'sala') {
      this.camp = { i: 0, energia: 90 };
      return this.prepara(CAMPANA[0][0], CAMPANA[0][1]);
    } else if (m.t === 'ya' && this.fase === 'reglas') return this.arranca();
    else if (m.t === 'otra' && this.fase === 'final') {
      if (this.camp) return this.sigue();
      return this.prepara(this.juego);
    } else if (m.t === 'lista' && this.fase !== 'sala') {
      this.camp = null;
      return this.aSala();
    } else return;
    this.sync();
  }
  // --- partida ---
  prepara(j, opts = {}) {
    const J = JUEGOS[j];
    this.p = this.p.filter((q) => q.on || q.bot);
    if (this.p.length < J.min) {
      this.all({ t: 'aviso', txt: `Este juego necesita ${J.min} personas. Puedes añadir un jugador automático.` });
      this.fase = 'sala';
      return this.sync();
    }
    this.juego = this.camp ? this.juego : j;
    this.actual = j;
    this.fase = 'reglas';
    this.t = 45;
    this.fin = null;
    for (const q of this.p) q.ok = q.bot;
    this.g = new J.C({
      ids: this.p.map((q) => q.id),
      names: Object.fromEntries(this.p.map((q) => [q.id, q.name])),
      rng: this.rng,
      round: this.jugadas[j] || 0,
      opts: { nivel: this.nivel, ...J.opts, ...(this.camp ? { energia: this.camp.energia } : {}), ...opts },
    });
    this.sync();
    for (const q of this.vivos) this.vista(q, true);
  }
  checkReady() {
    if (this.p.every((q) => q.ok || !q.on || this.mira(q))) this.arranca();
  }
  arranca() {
    if (this.fase !== 'reglas') return;
    this.fase = 'cuenta';
    this.t = 3;
    this.sync();
  }
  aSala() {
    this.fase = 'sala';
    this.g = null;
    for (const q of this.p) q.ok = false;
    this.p = this.p.filter((q) => q.on || q.bot);
    this.sync();
  }
  sigue() {
    const c = this.camp;
    if (this.fin.gana && c.i + 1 < CAMPANA.length) c.i++;
    else if (!this.fin.gana && CAMPANA[c.i][0] === 'mantenimiento') c.i++;
    else if (this.fin.gana) {
      this.camp = null;
      return this.aSala();
    }
    this.prepara(...CAMPANA[c.i]);
  }
  acaba() {
    const r = this.g.result,
      coop = JUEGOS[this.actual].tipo === 'Cooperativo';
    this.fase = 'final';
    this.jugadas[this.actual] = (this.jugadas[this.actual] || 0) + 1;
    this.ultimo = this.actual;
    const gan = {};
    for (const q of this.p) {
      let n = r.winners.includes(q.id) ? (coop ? 2 : 3) : 0;
      if (r.orden && r.orden[1] === q.id && this.p.length > 2) n = Math.max(n, 1);
      q.pts += n;
      gan[q.id] = n;
      if (n >= 2) q.wins++;
    }
    if (this.camp) {
      const win = r.winners.length > 0;
      if (this.actual === 'mantenimiento') this.camp.energia = win ? 100 : 75;
    }
    this.fin = {
      gana: r.winners.length > 0,
      winners: r.winners,
      text: r.text,
      by: r.by || null,
      scare: r.scare || [],
      pts: r.pts || null,
      malo: r.malo || null,
      orden: r.orden || null,
      premios: r.premios || null,
      suma: gan,
      camp: this.camp ? { i: this.camp.i, n: CAMPANA.length, fin: r.winners.length > 0 && this.camp.i === CAMPANA.length - 1 } : null,
    };
    for (const q of this.vivos) this.vista(q);
    this.sync();
  }
  // Si un juego falla, esa partida se corta y la sala sigue viva.
  tick(dt) {
    try {
      this.paso(dt);
    } catch (e) {
      this.rompe(e);
    }
  }
  rompe(e) {
    this.errores = (this.errores || 0) + 1;
    console.error('Sala', this.code, this.actual, e);
    if (this.fase !== 'sala') {
      this.camp = null;
      this.aSala();
      this.all({ t: 'aviso', txt: 'Ese juego ha fallado y se ha cerrado. Podéis elegir otro.' });
    }
  }
  paso(dt) {
    dt = Math.min(dt, 0.25);
    // Un corte de internet no siempre cierra la conexión: quien lleva 20 segundos callado cuenta como desconectado
    for (const q of this.vivos)
      if (q.oido != null && this.now() - q.oido > CALLADO) {
        this.leave(q.id);
        q.mudo = true;
      }
    if (!this.vivos.length) {
      this.empty += dt;
      return;
    }
    this.empty = 0;
    if (this.fase === 'reglas' || this.fase === 'cuenta') {
      this.t -= dt;
      if (this.t <= 0) {
        if (this.fase === 'reglas') this.arranca();
        else {
          this.fase = 'juego';
          this.sync();
        }
      }
      return;
    }
    if (this.fase !== 'juego') return;
    let left = dt;
    while (left > 1e-6 && !this.g.result) {
      const h = Math.min(0.05, left);
      left -= h;
      this.g.tick(h);
      for (const q of this.p) if (this.g.ids.includes(q.id) && (q.bot || (!q.on && this.now() - q.off > 4000))) this.g.bot(q.id, h);
    } // quien se cae juega en automático hasta que vuelve
    this.acc += dt;
    if (this.g.result) return this.acaba();
    if (this.acc >= 1 / JUEGOS[this.actual].hz - 0.004) {
      this.acc = 0;
      for (const q of this.vivos) this.vista(q);
    }
  }
  empuja() {
    if (this.g.result) return this.acaba();
    for (const q of this.vivos) this.vista(q);
  }
  vista(q, quiet) {
    if (!q.on || !this.g || this.mira(q)) return;
    q.send({ t: 'v', s: this.g.view(q.id), ev: quiet ? [] : this.g.take(q.id) });
  }
  estado(q) {
    return {
      t: 'sala',
      code: this.code,
      yo: q.id,
      jefe: this.host,
      fase: this.fase,
      seg: Math.ceil(this.t),
      juego: this.fase === 'sala' ? this.juego : this.actual,
      nivel: this.nivel,
      camp: this.camp ? { i: this.camp.i, n: CAMPANA.length } : null,
      fin: this.fin,
      jugadas: this.jugadas,
      p: this.p.map(({ id, name, c, sk, on, bot, pts, wins, ok, mic }) => ({
        id,
        name,
        c,
        sk,
        on,
        bot,
        pts,
        wins,
        ok,
        mic: on ? mic || 0 : 0,
        mira: this.mira({ id }) || undefined,
      })),
    };
  }
  sync() {
    for (const q of this.vivos) q.send(this.estado(q));
  }
  all(m) {
    for (const q of this.vivos) q.send(m);
  }
}
// Conversación con un enchufe cualquiera (Cloudflare o Node)
export const CODIGO = /^[BCDFGHJKLMNPQRSTVWXZ]{4}$/;
export function atiende(sala, send, { crea }) {
  let id = null;
  return {
    get dentro() {
      return !!id;
    },
    recibe(txt) {
      if (typeof txt !== 'string' || txt.length > 9000 || (txt.length > 600 && !txt.startsWith('{"t":"voz"'))) return;
      let m;
      try {
        m = JSON.parse(txt);
      } catch {
        return;
      }
      if (!m || typeof m !== 'object') return;
      if (id) {
        try {
          sala.message(id, m);
        } catch (e) {
          sala.rompe(e);
        }
        return;
      }
      if (m.t !== 'hola') return;
      if (!sala.p.length && !crea) return send({ t: 'adios', por: 'noexiste' });
      const r = sala.join(m.n, typeof m.k === 'string' ? m.k.slice(0, 40) : null, send);
      if (r.error) send({ t: 'adios', por: r.error });
      else id = r.id;
    },
    cierra() {
      if (id) sala.leave(id, send);
    },
  };
}
