// Pantallas del juego para tres: sala, reglas, un panel por juego y resultados. Aquí no se decide nada: manda el servidor.
import { CAMS_SALAS as CAMS, CAST, KINDS } from './engine.js';
import { JUEGOS, ORDEN, POWERS, FALLOS, SABOTAJES, LINKS, ROOM_NAME, ING, FC, FR } from './red/juegos.js';
import { COLORES } from './red/sala.js';
import { voz } from './voz.js';
import { Cliente } from './abierto/cliente.js';
import { traduceMun } from './turno/teclas.js';
import { ASPECTOS, LISTA_ASP } from './abierto/aspectos.js';
import { Vitrina } from './abierto/vitrina.js';

const $ = (id) => document.getElementById(id),
  clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function h(tag, p = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(p)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'on') e.addEventListener('click', v);
    else if (k === 'text') e.textContent = v;
    else if (k === 'cls') e.className = v;
    else if (k === 'style') e.style.cssText = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat().filter((x) => x !== null && x !== undefined && x !== false));
  return e;
}
const TONO = { traidor: [0.62, 1.25, 0.8], carrera: [0.62, 0.95, 1.7], control: [1.05, 1.0, 0.7], relevo: [1.2, 0.8, 1.3] };
const CAB = [
  ['▲', 'Rojo', '#ff6a55'],
  ['●', 'Azul', '#6cb8ff'],
  ['■', 'Amarillo', '#ffcf4a'],
  ['◆', 'Verde', '#8fe07a'],
];
const NOTA = [
    ['bruno', 196],
    ['tima', 392],
    ['otto', 293.7],
    ['tiko', 523.3],
  ],
  GESTOS = ['¡Izquierda!', '¡Derecha!', '¡Cierra!', '¡Ayuda!', '¡Corre!', '¡Bien hecho!'];
// avisos de cada juego, para entenderse sin micrófono. El número que viaja es 10 + su sitio en la lista
const PUERTAS_AV = [
  'Viene por la izquierda',
  'Viene por la derecha',
  'Abre la izquierda',
  'Abre la derecha',
  'Cierra la derecha',
  'Cierra la izquierda',
  'Gasta menos',
  'Tiko se mueve',
];
const AVISOS = {
  comanda: ING.map((i) => `Necesito: ${i.toLowerCase()}`),
  control: PUERTAS_AV,
  relevo: PUERTAS_AV,
  mantenimiento: ['Rojo', 'Azul', 'Amarillo', 'Verde', '¡Escóndete!', 'Va hacia ti', 'Camino libre', 'Dime los colores'],
  caza: ['Voy por la izquierda', 'Voy por la derecha', 'Espérame', 'Ataca ya'],
  traidor: ['No he sido yo', 'Fallan las cámaras', 'Lo he arreglado', 'Hay que reunirse'],
};
const dice = (j, g) => (g < 10 ? GESTOS[g] : AVISOS[j]?.[g - 10]) || '';
const ROL = {
  guardia: 'Guardia',
  muneco: 'Muñeco',
  vigia: 'Vigía',
  puertas: 'Puertas y luces',
  ingeniero: 'Ingeniería',
  saboteador: 'Saboteador',
  corredor: 'En juego',
  fuera: 'Eliminado',
  radar: 'Radar',
  obrero: 'Reparaciones',
  musico: 'En juego',
  cazador: 'Te toca buscar',
  escondido: 'Te toca esconderte',
  vigilante: 'En juego',
  electricista: 'En juego',
  pizzero: 'Cocina',
};
const ROLTXT = {
  guardia: 'Defiende la oficina hasta las 6.',
  muneco: 'Entra en la oficina antes de las 6.',
  vigia: 'Tú ves las cámaras. Cuéntales dónde está cada muñeco.',
  puertas: 'Tú manejas las puertas y las luces. Pregunta por dónde vienen.',
  ingeniero: 'Tú cuidas la energía y arreglas lo que se rompe.',
  saboteador: 'Que los pillen antes de las 6, sin que te descubran.',
  radar: 'Tú ves al muñeco y los colores de los cables. Díctaselos a quien repara.',
  obrero: 'Repara las averías y escóndete cuando te avisen.',
};
const RN = { ...ROOM_NAME, DL: 'Puerta izquierda', DR: 'Puerta derecha' },
  CORTO = {
    stage: 'Escenario',
    dining: 'Comedor',
    reef: 'Rincón',
    hallL: 'Pasillo I',
    cornerL: 'Trastero',
    hallR: 'Pasillo D',
    kitchen: 'Cocina',
    DL: 'Puerta I',
    DR: 'Puerta D',
  };
const XY = {
  stage: [50, 13],
  dining: [50, 39],
  reef: [13, 32],
  hallL: [31, 65],
  cornerL: [11, 88],
  hallR: [69, 65],
  kitchen: [87, 39],
  DL: [40, 90],
  DR: [69, 90],
};
function mapa(rooms, on, me = 'OFICINA') {
  const b = {},
    el = h('div', { cls: 'map mmap', role: 'group', 'aria-label': 'Plano' });
  el.innerHTML = `<svg viewBox="0 0 200 150" aria-hidden="true"><path class="ln" d="M100 20v38M100 58h74M100 58L62 98M100 58L138 98M174 58L138 98M26 48L62 98M100 58L26 48M62 98L24 132${rooms.includes('DL') ? 'M24 132h60M62 98l14 36M138 98v36' : ''}"/></svg>`;
  for (const r of rooms) {
    const s = h('small', { text: CORTO[r] }),
      n = h('b', { text: r.length === 2 ? '' : ROOMI[r] }),
      m = h('span', { cls: 'who' });
    const q = h('button', { type: 'button', 'aria-label': RN[r], on: () => on?.(r) }, n, s, m);
    q.style.left = XY[r][0] + '%';
    q.style.top = XY[r][1] + '%';
    b[r] = q;
    el.append(q);
  }
  return {
    el,
    b,
    set(r, cls, who = '', off = false) {
      const q = b[r];
      const c = cls || '';
      if (q.className !== c) q.className = c;
      const m = q.lastChild;
      if (m.textContent !== who) {
        m.textContent = who;
        q.setAttribute('aria-label', RN[r] + (who ? ', ' + who : ''));
      }
      if (q.disabled !== off) q.disabled = off;
    },
  };
}
const ROOMI = Object.fromEntries(CAMS.map((c, i) => [c.room, String(i + 1)]));

// La oficina de una partida que ocurre en el servidor, con la misma forma que la de una persona
class Remota {
  constructor(send) {
    this.remote = true;
    this.send = send;
    this.q = [];
    this.night = 3;
    this.stats = { repelled: 0, lured: 0, camTime: 0, doorTime: 0 };
    this.power = 100;
    this.c = Object.fromEntries(KINDS.map((k) => [k, { at: '?', wait: 0, stage: 0, run: 0, hits: 0 }]));
    this.levels = Object.fromEntries(KINDS.map((k) => [k, 10]));
    this.door = { L: false, R: false };
    this.light = { L: false, R: false };
    this.heat = { L: 0, R: 0 };
    this.jam = { L: 0, R: 0 };
    this.hour = 0;
    this.time = 0;
    this.length = 150;
    this.cam = 0;
    this.camOpen = false;
    this.lureCd = 0;
    this.can = {};
    this.blackout = null;
    this.fault = null;
    this.vo = false;
    this.vc = 0;
    this.vb = false;
  }
  apply(s, ev) {
    Object.assign(this, s);
    for (const e of ev) {
      if (e.type === 'monitor') this.vo = e.open;
      if (e.type === 'cam') this.vc = e.i;
      if (e.type === 'blackout') this.vb = true;
      this.q.push(e);
    }
    if (this.blackout && !this.vb) {
      this.vb = true;
      this.q.push({ type: 'blackout' });
    }
    if (this.camOpen !== this.vo && !this.blackout) {
      this.vo = this.camOpen;
      this.vc = this.cam;
      this.q.push({ type: 'monitor', open: this.camOpen });
    } else if (this.camOpen && this.cam !== this.vc) {
      this.vc = this.cam;
      this.q.push({ type: 'cam', i: this.cam });
    }
    if (this.q.length > 60) this.q.splice(0, this.q.length - 30);
  }
  tick(dt) {
    this.time += dt;
    this.lureCd = Math.max(0, this.lureCd - dt);
  }
  drain() {
    return this.q.splice(0);
  }
  emit(type, d) {
    this.q.push({ type, ...d });
  }
  get dead() {
    return this.camOpen && this.fault?.cam === this.cam;
  }
  get room() {
    return this.camOpen && !this.dead ? CAMS[this.cam].room : null;
  }
  get active() {
    return !this.blackout;
  }
  get usage() {
    return this.blackout ? 0 : +this.door.L + +this.door.R + +this.light.L + +this.light.R + +this.camOpen;
  }
  atDoor(s) {
    return KINDS.find((k) => this.c[k].at === 'D' + s) || null;
  }
  toggleDoor(s) {
    this.send({ a: 'door', s });
    return true;
  }
  toggleLight(s) {
    this.send({ a: 'light', s });
    return true;
  }
  setCam(on) {
    if (on === this.camOpen) return false;
    this.send({ a: 'cam', on });
    return true;
  }
  selectCam(i) {
    this.send({ a: 'pick', i });
    return true;
  }
  lure() {
    if (this.lureCd > 0 || this.fault) return false;
    this.send({ a: 'lure' });
    return true;
  }
  repair() {
    return false;
  }
}

export function multi(A) {
  // A: lo que comparte main.js
  const { snd } = A;
  let ws = null,
    code = null,
    S = null,
    V = null,
    game = null,
    panel = null,
    tries = 0,
    timer = null,
    wifi = [],
    seguros = [],
    hay = null,
    alive = 0,
    pinger = null,
    fase = '',
    showing = '',
    dead = false,
    scared = false,
    lat = 0,
    cuenta = null,
    ended = false;
  const M = { on: false },
    root = $('mp'),
    over = $('mpo'),
    ss = {
      get(k) {
        try {
          return sessionStorage.getItem(k);
        } catch {
          return null;
        }
      },
      set(k, v) {
        try {
          sessionStorage.setItem(k, v);
        } catch {
          /* modo privado */
        }
      },
    };
  let token = ss.get('noche_token');
  if (!token) {
    token = [...crypto.getRandomValues(new Uint8Array(12))].map((x) => x.toString(16).padStart(2, '0')).join('');
    ss.set('noche_token', token);
  }
  const send = (m) => {
      if (ws?.readyState === 1) ws.send(JSON.stringify(m));
    },
    act = (m) => send({ t: 'i', ...m }),
    P = (id) => S?.p.find((q) => q.id === id),
    name = (id) => (id === S?.yo ? 'Tú' : P(id)?.name || '?'),
    col = (id) => COLORES[P(id)?.c ?? 0],
    jefe = () => S && S.jefe === S.yo;
  const vz = voz({ snd, save: A.save, persist: A.persist, toast: A.toast, send, name, color: col });
  const chip = (id, extra) => h('span', { cls: 'pj', style: `--c:${col(id)}` }, h('i'), h('span', { text: name(id) }), extra);
  const btn = (t, on, cls = 'btn', k) =>
    h(
      'button',
      {
        type: 'button',
        cls,
        on: (e) => {
          on(e);
        },
      },
      h('span', { text: t }),
      k ? h('kbd', { text: k }) : null,
    );

  // ---------- entrada ----------
  M.code = () => location.hash.match(/sala=([A-Z]{4})/i)?.[1].toUpperCase() || null;
  M.open = async () => {
    M.on = true;
    fase = 'entrada';
    A.enter();
    A.bg('stage');
    over.hidden = true;
    const c = M.code(),
      n = h('input', { id: 'mp-n', maxlength: 12, autocomplete: 'off', placeholder: 'Tu nombre' });
    n.value = A.save.nombre || '';
    const msg = h('p', { cls: 'mmsg', role: 'status' }),
      k = h('input', {
        id: 'mp-c',
        maxlength: 4,
        autocomplete: 'off',
        autocapitalize: 'characters',
        spellcheck: 'false',
        placeholder: 'ABCD',
      });
    if (c) k.value = c;
    const go = (crea) => {
      A.save.nombre = n.value.trim().slice(0, 12);
      A.persist();
      if (!A.save.nombre) {
        msg.textContent = 'Escribe tu nombre.';
        n.focus();
        return;
      }
      const v = k.value.trim().toUpperCase();
      if (!crea && !/^[A-Z]{4}$/.test(v)) {
        msg.textContent = 'El código tiene cuatro letras.';
        k.focus();
        return;
      }
      snd.click();
      msg.textContent = crea ? 'Creando la sala…' : 'Entrando…';
      entra(crea ? null : v, msg);
    };
    const crear = btn('Crear sala', () => go(true), c ? 'btn' : 'btn main'),
      unir = btn('Entrar', () => go(false), c ? 'btn main' : 'btn');
    const box = h(
      'div',
      { cls: 'mbox' },
      h('h2', { text: 'Jugar en compañía' }),
      h('p', {
        text: c
          ? `Te han invitado a la sala ${c}. Pon tu nombre y entra.`
          : 'De dos a cuatro personas, cada una en su casa o en la misma. Crea una sala y pasa el enlace.',
      }),
      h('label', { cls: 'mf' }, 'Nombre', n),
      c ? null : h('div', { cls: 'acts' }, crear),
      h('label', { cls: 'mf' }, c ? 'Código' : '¿Te han pasado un código?', h('span', { cls: 'mj' }, k, unir)),
      msg,
      h('div', { cls: 'acts' }, h('button', { type: 'button', cls: 'link', text: 'Volver al menú', on: () => M.leave() })),
    );
    n.onkeydown = (e) => {
      if (e.key === 'Enter') go(!M.code());
    };
    k.onkeydown = (e) => {
      if (e.key === 'Enter') go(false);
    };
    paint('entrada', box);
    (n.value && c ? unir : n).focus({ preventScroll: true });
    if (c && n.value && ss.get('noche_sala') === c) entra(c, msg); // has recargado la página: vuelves a tu sitio
    if (hay === null) {
      try {
        const r = await fetch('/api/hola', { cache: 'no-store' }),
          j = r.ok ? await r.json() : null;
        hay = !!j?.salas;
        wifi = j?.wifi || [];
        seguros = j?.seguro || [];
        vz.seguro = j?.seguro?.find((u) => u.includes(location.hostname)) || j?.seguro?.[0] || null;
      } catch {
        hay = false;
      }
      if (S && fase === 'sala') sala();
    }
    if (!hay && fase === 'entrada') {
      crear.disabled = unir.disabled = true;
      msg.textContent = 'Esta copia de la web no tiene salas para jugar en compañía. Las noches de una persona sí funcionan.';
    }
  };
  const nuevo = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (x) => 'BCDFGHJKLMNPQRSTVWXZ'[x % 20]).join('');
  function entra(c, msg, n = 0) {
    const crea = !c;
    code = c || nuevo();
    clearTimeout(timer);
    const w = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/sala/${code}${crea ? '?crea' : ''}`);
    let abierto = false;
    ws = w;
    w.onopen = () => {
      abierto = true;
      tries = 0;
      alive = performance.now();
      w.send(JSON.stringify({ t: 'hola', n: A.save.nombre, k: token }));
      const sk = Number(localStorage.getItem('noche_aspecto') ?? -1);
      if (localStorage.getItem('noche_aspecto') != null && sk >= 0) send({ t: 'skin', n: sk });
      clearInterval(pinger);
      pinger = setInterval(() => {
        send({ t: 'p', n: Math.round(performance.now()) });
        if (performance.now() - alive > 13000) w.close();
      }, 4000);
    };
    w.onmessage = (e) => {
      alive = performance.now();
      let m;
      try {
        m = JSON.parse(e.data);
      } catch {
        return;
      }
      recibe(m);
    };
    w.onclose = () => {
      if (ws !== w || !M.on) return;
      clearInterval(pinger);
      if (S) vz.vuelve();
      if (!abierto && !S) {
        if (crea && n < 5) return entra(null, msg, n + 1);
        if (msg) msg.textContent = 'No se ha podido conectar. Comprueba el código y la conexión.';
        return;
      }
      if (dead) return;
      if (tries++ > 14) return fuera('Se ha perdido la conexión con la sala.');
      $('mp-net').hidden = false;
      $('mp-net').textContent = 'Conexión perdida. Volviendo a entrar…';
      timer = setTimeout(() => entra(code), Math.min(3000, 300 * tries));
    };
  }
  const POR = {
    llena: 'La sala ya tiene cuatro personas.',
    empezada: 'Hay una partida en marcha. Espera a que acabe y entra otra vez.',
    noexiste: 'Esa sala no existe o ya se ha cerrado.',
    otra: 'Has abierto esta sala en otra pestaña.',
    echado: 'Te han sacado de la sala.',
  };
  function fuera(txt) {
    ss.set('noche_sala', '');
    dead = true;
    ws?.close();
    limpia();
    S = V = null;
    M.open().then(() => {
      const p = root.querySelector('.mmsg');
      if (p) p.textContent = txt;
    });
    dead = false;
  }
  function limpia() {
    document.body.append($('mp-voz'));
    if (A.world()) A.world().tono = null;
    vz.fuera();
    clearTimeout(timer);
    clearInterval(pinger);
    clearInterval(cuenta);
    quitaMundo();
    quitaVitrina();
    fase = '';
    ws = null;
    game = null;
    panel = null;
    showing = '';
    over.hidden = true;
    over.replaceChildren();
    $('mp-net').hidden = true;
    delete document.body.dataset.mp;
    A.game(null);
  }
  M.leave = () => {
    ss.set('noche_sala', '');
    send({ t: 'salir' });
    const w = ws;
    limpia();
    w?.close();
    S = V = null;
    M.on = false;
    fase = '';
    root.replaceChildren();
    if (M.code()) history.replaceState(null, '', location.pathname + (A.test ? '#prueba' : ''));
    A.toMenu();
  };
  M.menu = () => {
    const d = $('d-mpausa');
    if (d.open || !S) return;
    mundo?.hud.suelta();
    if (document.pointerLockElement) document.exitPointerLock();
    $('mq-lista').hidden = !jefe() || S.fase === 'sala';
    d.showModal();
  };
  $('mq-op').onclick = () => A.options();
  $('mq-lista').onclick = () => {
    $('d-mpausa').close();
    send({ t: 'lista' });
  };
  $('mq-salir').onclick = () => {
    $('d-mpausa').close();
    M.leave();
  };

  // ---------- mensajes ----------
  function recibe(m) {
    if (m.t === 'p') {
      lat = Math.round(performance.now() - m.n);
      return;
    }
    if (m.t === 'adios') {
      if (POR[m.por]) fuera(POR[m.por]);
      return;
    }
    if (m.t === 'aviso') return A.toast(m.txt);
    if (m.t === 'voz') return vz.recibe(m.de, m.d);
    if (m.t === 'gesto') {
      if (m.p !== S?.yo) {
        snd.click();
        snd.tone({ f: 880, type: 'triangle', d: 0.12, g: 0.12 });
      }
      const e = h('p', { cls: 'gesto', style: `--c:${col(m.p)}` }, h('b', { text: name(m.p) }), ' ' + dice(S?.juego, m.g));
      $('mp-gestos').append(e);
      setTimeout(() => e.remove(), 2800);
      return;
    }
    if (m.t === 'sala') {
      const prev = S;
      S = m;
      $('mp-net').hidden = true;
      if (!prev) {
        ss.set('noche_sala', S.code);
        history.replaceState(null, '', `#sala=${S.code}${A.test ? '&prueba' : ''}`);
      }
      if (prev)
        for (const q of S.p) {
          const o = prev.p.find((x) => x.id === q.id);
          if (o?.on && !q.on && !q.bot) A.toast(`${q.name} ha perdido la conexión. Juega el automático.`);
          if (o && !o.on && q.on && !q.bot) A.toast(`${q.name} ha vuelto.`);
          if (!o && prev.fase === 'sala' && q.id !== S.yo) {
            snd.knock(0.3);
            if (!mundo && !q.bot) A.toast(`${q.name} ha entrado.`);
          }
        }
      vz.sala(S);
      pinta();
      return;
    }
    if (m.t === 'v') {
      V = m.s;
      if (S && ['juego', 'final'].includes(S.fase)) juega(m.ev);
      else if (S?.fase === 'reglas') panel?.reglas?.(V);
    }
  }
  function paint(id, ...kids) {
    showing = id;
    root.className = 'screen m-' + id;
    const vb = $('mp-voz');
    document.body.append(vb);
    root.replaceChildren(...kids);
    root.querySelector('.vslot')?.append(vb);
    A.show('mp');
  }
  let abajo = false,
    pend = false;
  root.addEventListener('pointerdown', () => {
    abajo = true;
  });
  for (const t of ['pointerup', 'pointercancel'])
    addEventListener(t, () => {
      if (abajo)
        setTimeout(() => {
          abajo = false;
          if (pend) {
            pend = false;
            if (S) pinta();
          }
        }, 0);
    }); // no se repinta a mitad de una pulsación
  function pinta() {
    if (abajo && ['sala', 'reglas', 'final'].includes(fase) && S.fase === fase) {
      pend = true;
      return;
    }
    if (P(S.yo)?.mira) {
      // la partida ya había empezado: se espera dentro, sin perder el sitio
      if (fase !== 'espera') {
        fase = 'espera';
        ended = false;
        quitaJuego();
        A.bg('stage');
        paint(
          'espera',
          h('h2', { text: 'Hay una partida en marcha' }),
          h('p', { text: 'Ya tienes sitio. Entras en cuanto acabe esta partida.' }),
          h('div', { cls: 'vslot' }),
          h('button', { type: 'button', cls: 'link', text: 'Salir de la sala', on: () => M.leave() }),
        );
      }
      return;
    }
    if (S.fase === 'juego' || (S.fase === 'final' && !ended && fase === 'juego')) {
      if (S.fase === 'juego') {
        if (fase !== 'juego') empieza();
      } else acaba();
      return;
    }
    if (S.fase === 'final') {
      if (fase !== 'final') acaba();
      else if (!scared) resultado();
      return;
    }
    ended = false;
    if (S.fase === 'sala') {
      if (fase !== 'sala') {
        fase = 'sala';
        quitaJuego();
        A.bg('stage');
        snd.level('ambient', 0.3);
        abreVitrina();
      }
      return sala();
    }
    if (S.fase === 'reglas') {
      if (fase !== 'reglas') {
        fase = 'reglas';
        quitaJuego();
        A.bg('stage');
        V = null;
      }
      return reglas();
    }
    if (S.fase === 'cuenta' && fase !== 'cuenta') {
      fase = 'cuenta';
      contar();
    }
  }
  // ---------- mundo abierto ----------
  let mundo = null,
    creando = false,
    cola = [];
  function quitaMundo() {
    mundo?.quita();
    mundo = null;
    cola = [];
    snd.level('ambient', 0.45);
  }
  let vitrina = null,
    abriendo = false;
  async function abreVitrina() {
    if (vitrina || abriendo) return;
    abriendo = true;
    const v = await Vitrina.crea({
      world: A.world(),
      gente: () => (S ? S.p.map((q) => ({ id: q.id, sk: skinDe(q.id), color: COLORES[q.c] })) : []),
      caja: () => root.querySelector('.mesc'),
    });
    abriendo = false;
    if (fase !== 'sala') return v.quita();
    vitrina = v;
  }
  function quitaVitrina() {
    vitrina?.quita();
    vitrina = null;
  }
  const skinDe = (id) => LISTA_ASP[P(id)?.sk ?? 0] || 'guardia';
  async function abreMundo() {
    creando = true;
    quitaVitrina();
    const c = await Cliente.crea({
      world: A.world(),
      snd,
      act,
      save: A.save,
      name: (id) => P(id)?.name || '?',
      color: col,
      aspecto: skinDe,
      yo: S.yo,
      voz: () => vz.habla,
      rompeVoz: (s) => vz.miedo?.(s),
      menu: () => M.menu(),
    });
    creando = false;
    if (fase !== 'juego') return c.quita();
    mundo = c;
    A.toast.limpia?.();
    snd.level('ambient', 0.12);
    paint('mundo', c.hud.el);
    for (const m of cola) c.recibe(...m);
    cola = [];
  }
  function quitaJuego() {
    if (S?.fase !== 'sala') quitaVitrina();
    clearInterval(cuenta);
    game = null;
    panel = null;
    scared = false;
    A.game(null);
    over.hidden = true;
    over.replaceChildren();
    delete document.body.dataset.mp;
    A.stopScare();
    quitaMundo();
    $('mp-gestos').classList.remove('alto');
  }

  // ---------- sala ----------
  // En casa se reparte la dirección https: es la única donde el navegador deja usar el micrófono.
  const enlace = () => {
    const casa = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname) || wifi.length > 0,
      ip = wifi[0]?.replace(/^http:\/\/|:\d+$/g, ''),
      https = seguros.find((u) => u.includes(ip)) || null,
      local = ['localhost', '127.0.0.1'].includes(location.hostname);
    return `${(casa && https) || (local && wifi[0]) || location.origin}${location.pathname}#sala=${S.code}`;
  };
  async function copia(e) {
    const t = enlace(),
      b = e.currentTarget;
    let ok = false;
    try {
      await navigator.clipboard.writeText(t);
      ok = true;
    } catch {
      const i = $('mp-link');
      i.focus();
      i.select();
      try {
        ok = document.execCommand('copy');
      } catch {
        /* se copia a mano */
      }
    }
    b.textContent = ok ? 'Copiado' : 'Selecciónalo y cópialo';
    setTimeout(() => {
      if (b.isConnected) b.textContent = 'Copiar enlace';
    }, 2200);
  }
  function sala() {
    const keep = document.activeElement?.dataset?.f,
      y = root.querySelector('.mgrid')?.scrollTop || 0,
      J = JUEGOS[S.juego],
      n = S.p.length,
      link = h('input', { id: 'mp-link', readonly: true, 'aria-label': 'Enlace de la sala' });
    link.value = enlace();
    link.onfocus = () => link.select();
    const mio = P(S.yo)?.sk ?? 0,
      asp = ASPECTOS[LISTA_ASP[mio]],
      otro = (d) => {
        const N = LISTA_ASP.length;
        let k = (mio + d + N) % N;
        while (S.p.some((q) => q.id !== S.yo && !q.bot && q.sk === k)) k = (k + d + N) % N;
        snd.click();
        try {
          localStorage.setItem('noche_aspecto', k);
        } catch {
          /* modo privado */
        }
        send({ t: 'skin', n: k });
      };
    const best = Math.max(0, ...S.p.map((q) => q.pts));
    const people = h(
      'ul',
      { cls: 'mpl' },
      ...S.p.map((q) =>
        h(
          'li',
          { style: `--c:${COLORES[q.c]}` },
          h('i'),
          h(
            'span',
            {},
            h('b', { text: q.name }),
            h('small', {
              text: [
                q.id === S.yo ? 'tú' : null,
                q.id === S.jefe ? 'elige juego' : null,
                q.bot ? 'automático' : q.on ? null : 'sin conexión',
              ]
                .filter(Boolean)
                .join(', '),
            }),
          ),
          h('em', { text: `${q.pts} ${q.pts === 1 ? 'punto' : 'puntos'}`, cls: best && q.pts === best ? 'top' : '' }),
          jefe() && q.id !== S.yo
            ? h('button', {
                type: 'button',
                cls: 'mx',
                'aria-label': `Quitar a ${q.name}`,
                text: 'Quitar',
                on: () => send(q.bot ? { t: 'bot', p: q.id } : { t: 'echa', p: q.id }),
              })
            : null,
        ),
      ),
      ...Array.from({ length: 4 - n }, () =>
        h(
          'li',
          { cls: 'vac' },
          h('i'),
          h('span', { text: 'Sitio libre' }),
          jefe() ? h('button', { type: 'button', cls: 'mx', text: 'Poner automático', on: () => send({ t: 'bot' }) }) : null,
        ),
      ),
    );
    const grid = h(
      'div',
      { cls: 'mgrid', role: 'group', 'aria-label': 'Juegos' },
      ...ORDEN.map((j) => {
        const G = JUEGOS[j],
          b = h(
            'button',
            {
              type: 'button',
              'data-f': j,
              'aria-pressed': String(j === S.juego),
              disabled: !jefe(),
              on: () => {
                snd.click();
                send({ t: 'elige', j });
              },
            },
            h('img', { src: `assets/juegos/${j}.webp`, alt: '', width: 480, height: 270, loading: 'lazy' }),
            h('b', { text: G.n }),
            h('span', { text: G.que }),
            h('small', {
              text: G.tipo + (G.min > n ? `. Mínimo ${G.min === 2 ? 'dos' : 'tres'}` : S.jugadas[j] ? `. Jugado ${S.jugadas[j]}` : ''),
            }),
          );
        return b;
      }),
    );
    const nivel =
      ['control', 'relevo', 'mantenimiento', 'comanda'].includes(S.juego) && jefe()
        ? h(
            'label',
            { cls: 'mniv' },
            'Dificultad',
            h(
              'select',
              { 'data-f': 'niv' },
              ...['Suave', 'Normal', 'Dura', 'Muy dura', 'Imposible'].map((t, i) =>
                h('option', { value: i + 1, text: t, selected: S.nivel === i + 1 }),
              ),
            ),
          )
        : null;
    if (nivel) nivel.querySelector('select').onchange = (e) => send({ t: 'nivel', n: Number(e.target.value) });
    const falta = J.min > n;
    paint(
      'sala',
      h(
        'div',
        { cls: 'mside' },
        h('p', { cls: 'mcode' }, 'Sala ', h('b', { text: S.code })),
        h('div', { cls: 'mlink' }, link, h('button', { type: 'button', cls: 'btn', text: 'Copiar enlace', on: copia })),
        h('p', {
          cls: 'mut',
          text:
            n >= 4
              ? 'Ya estáis los cuatro.'
              : seguros.length
                ? 'Pasa el enlace. El navegador avisará la primera vez: Avanzado y Continuar. Así funciona la voz.'
                : 'Pasa el enlace. Quien lo abra entra aquí.',
        }),
        people,
        h('div', { cls: 'vslot' }),
        h('button', { type: 'button', cls: 'link', text: 'Salir de la sala', on: () => M.leave() }),
      ),
      h(
        'div',
        { cls: 'mmain' },
        h(
          'div',
          { cls: 'mesc' },
          h(
            'div',
            { cls: 'mskin' },
            h('button', { type: 'button', cls: 'btn', 'data-f': 'sk-', 'aria-label': 'Aspecto anterior', text: '‹', on: () => otro(-1) }),
            h('p', { 'aria-live': 'polite' }, h('b', { text: asp.n }), h('span', { text: asp.detalle })),
            h('button', { type: 'button', cls: 'btn', 'data-f': 'sk+', 'aria-label': 'Aspecto siguiente', text: '›', on: () => otro(1) }),
          ),
        ),
        grid,
        h(
          'div',
          { cls: 'mgo' },
          jefe()
            ? [
                h('button', {
                  type: 'button',
                  cls: 'btn main',
                  'data-f': 'go',
                  disabled: falta,
                  text: falta ? `Hacen falta ${J.min === 2 ? 'dos' : 'tres'}` : 'Jugar',
                  on: () => {
                    snd.click();
                    send({ t: 'empieza' });
                  },
                }),
                h('button', {
                  type: 'button',
                  cls: 'btn',
                  'data-f': 'azar',
                  disabled: n < 2,
                  text: 'Juego al azar',
                  on: () => send({ t: 'azar' }),
                }),
                nivel,
              ]
            : h('p', { cls: 'mut', text: `Elige ${P(S.jefe)?.name || 'otra persona'}. Ahora: ${J.n}.` }),
        ),
      ),
    );
    root.querySelector('.mgrid').scrollTop = y;
    if (keep) root.querySelector(`[data-f="${keep}"]`)?.focus({ preventScroll: true });
  }
  function reglas() {
    const J = JUEGOS[S.juego],
      yo = P(S.yo),
      rol = h('div', { cls: 'mrol' }),
      list = h(
        'div',
        { cls: 'mready' },
        ...S.p.map((q) =>
          h(
            'span',
            { cls: 'pj' + (q.ok || !q.on ? ' ok' : ''), style: `--c:${COLORES[q.c]}` },
            h('i'),
            h('span', { text: q.name }),
            h('small', { text: q.ok || (!q.on && q.bot) ? 'listo' : 'leyendo' }),
          ),
        ),
      );
    const ready = h('button', {
        type: 'button',
        cls: 'btn main',
        disabled: yo?.ok,
        text: yo?.ok ? 'Esperando a los demás' : 'Todo claro',
        on: () => {
          snd.click();
          send({ t: 'listo' });
        },
      }),
      camp = S.camp ? `Tres noches seguidas, parte ${S.camp.i + 1} de ${S.camp.n}` : J.tipo;
    paint(
      'reglas',
      h(
        'div',
        { cls: 'mbox ancho' },
        h('p', { cls: 'mtipo', text: camp }),
        h('h2', { text: J.n }),
        h('p', { cls: 'mque', text: J.que }),
        rol,
        h('ul', { cls: 'mcomo' }, ...J.como.map((t) => h('li', { text: t }))),
        list,
        h('div', { cls: 'vslot' }),
        h(
          'div',
          { cls: 'acts' },
          ready,
          jefe() ? h('button', { type: 'button', cls: 'link', text: 'Empezar ya', on: () => send({ t: 'ya' }) }) : null,
          jefe() ? h('button', { type: 'button', cls: 'link', text: 'Cambiar de juego', on: () => send({ t: 'lista' }) }) : null,
        ),
      ),
    );
    ready.focus({ preventScroll: true });
    panel = {
      reglas(v) {
        const r = v.roles?.length > 1 ? v.roles.map((x) => ROL[x]).join(' + ') : v.yo && v.rol === 'muneco' ? CAST[v.yo].name : ROL[v.rol],
          t =
            v.roles?.length > 1
              ? 'Sois dos: llevas dos puestos.'
              : v.rol === 'muneco'
                ? `${POWERS[v.yo][0]}. ${POWERS[v.yo][1]}`
                : ROLTXT[v.rol];
        const key = r + t + JSON.stringify(v.who || 0);
        if (rol.dataset.k === key) return;
        rol.dataset.k = key;
        rol.replaceChildren(...(t ? [h('p', {}, 'Eres: ', h('b', { text: r })), h('p', { text: t })] : []));
        if (v.rol === 'muneco')
          rol.append(
            h(
              'div',
              { cls: 'chips' },
              ...KINDS.map((k) => {
                const de = Object.entries(v.who).find(([, x]) => x === k)?.[0];
                return h('button', {
                  type: 'button',
                  cls: 'chip',
                  'aria-pressed': String(v.yo === k),
                  disabled: de && de !== S.yo,
                  text: CAST[k].name + (de && de !== S.yo ? ` (${name(de)})` : ''),
                  on: () => act({ a: 'pj', k }),
                });
              }),
            ),
          );
      },
    };
    if (V) panel.reglas(V);
  }
  function contar() {
    let n = 3;
    const b = h('b', { text: '3', 'aria-live': 'assertive' });
    paint('cuenta', h('p', { text: JUEGOS[S.juego].n }), b);
    snd.tone({ f: 330, type: 'triangle', d: 0.2, g: 0.2 });
    snd.heart(1);
    clearInterval(cuenta);
    cuenta = setInterval(() => {
      if (--n <= 0) return clearInterval(cuenta);
      b.textContent = n;
      snd.tone({ f: 330, type: 'triangle', d: 0.2, g: 0.2 });
      snd.heart(1);
    }, 1000);
  }

  // ---------- jugar ----------
  function empieza() {
    clearInterval(cuenta);
    fase = 'juego';
    ended = scared = false;
    game = null;
    panel = null;
    over.replaceChildren();
    snd.sting();
  }
  const cabeza = (rol, extra) => h('div', { cls: 'mhead' }, h('b', { text: rol }), extra || null);
  const avisos = () => {
    const box = h(
      'div',
      { cls: 'chips av', hidden: true },
      ...[...(AVISOS[S.juego] || []).map((t, i) => [t, i + 10]), ...GESTOS.map((t, i) => [t, i])].map(([t, g]) =>
        h('button', {
          type: 'button',
          cls: 'chip',
          text: t,
          on: () => {
            send({ t: 'gesto', g });
            box.hidden = true;
          },
        }),
      ),
    );
    return h(
      'div',
      { cls: 'avw' },
      h('button', {
        type: 'button',
        cls: 'chip',
        text: 'Avisar',
        'aria-expanded': 'false',
        on: (e) => {
          box.hidden = !box.hidden;
          e.currentTarget.setAttribute('aria-expanded', String(!box.hidden));
        },
      }),
      box,
    );
  };
  function juega(ev) {
    if (ended) return;
    if (V.k === 'mundo') {
      if (mundo) mundo.recibe(V, ev);
      else {
        cola.push([V, ev]);
        if (cola.length > 20) cola.shift();
        if (!creando) abreMundo();
      }
      return;
    }
    const j = S.juego,
      rk = V.noche ? 'noche' : 'panel',
      key = rk + (V.roles ? V.roles.join() : V.rol);
    if (scared) {
      for (const e of ev) if (!['attack'].includes(e.type)) continue;
      return;
    }
    if (j === 'carrera' && ev.some((e) => e.type === 'cae' && e.p === S.yo)) {
      const e = ev.find((x) => x.type === 'cae' && x.p === S.yo);
      return susto(e.by || 'bruno');
    }
    if (rk === 'panel' && ev.some((e) => e.type === 'attack' && ['mantenimiento', 'escondite'].includes(j))) {
      return susto(ev.find((e) => e.type === 'attack').who);
    }
    if (panel?.key !== key) {
      panel = null;
      if (V.noche) {
        document.body.append($('mp-voz'));
        if (!game) {
          game = new Remota(act);
          A.playRemote(game, j);
        }
        document.body.dataset.mp = [
          V.noche.can.door ? '' : 'nodoor',
          V.noche.can.light ? '' : 'nolight',
          V.noche.can.cam ? '' : 'nocam',
          V.noche.can.solo ? 'solo' : '',
          V.noche.hideP ? 'nopow' : '',
        ]
          .join(' ')
          .trim();
        panel = NOCHE[j]?.(V) || {};
        panel.key = key;
        over.replaceChildren(...[panel.el, panel.roles ? null : avisos()].filter(Boolean));
        over.hidden = false;
      } else {
        game = null;
        A.game(null);
        delete document.body.dataset.mp;
        over.hidden = true;
        panel = PANEL[j](V);
        panel.key = key;
        paint(
          'panel',
          panel.el,
          h('div', { cls: 'pie' }, avisos(), h('button', { type: 'button', cls: 'chip', text: 'Menú', on: () => M.menu() })),
        );
        root.classList.add('j-' + j);
      }
    }
    if (V.noche) {
      game.apply({ ...V.noche }, ev);
    } else for (const e of ev) M.event(e);
    panel.up?.(V);
  }
  function susto(k, then) {
    document.body.append($('mp-voz'));
    scared = true;
    game = null;
    A.game(null);
    over.hidden = true;
    delete document.body.dataset.mp;
    A.susto(k, () => {
      scared = false;
      panel = null;
      if (then) return then();
      A.back();
      if (S?.fase === 'juego' && V) juega([]);
      else if (S?.fase === 'final') resultado();
    });
  }
  function acaba() {
    ended = true;
    fase = 'final';
    quitaMundo();
    const F = S.fin;
    const fin = () => {
      if (S?.fase !== 'final') return;
      resultado(true);
    };
    game = null;
    panel = null;
    A.game(null);
    over.hidden = true;
    delete document.body.dataset.mp;
    if (scared) return;
    if (F.by && F.scare.includes(S.yo) && !(S.juego === 'carrera'))
      return susto(F.by, () => {
        A.back();
        fin();
      });
    fin();
  }
  function resultado(son) {
    const F = S.fin,
      J = JUEGOS[S.juego],
      gano = F.winners.includes(S.yo),
      coop = J.tipo === 'Cooperativo';
    if (showing !== 'final' || son) {
      A.bg('stage', gano ? null : F.by);
      if (gano) snd.win();
      else snd.powerDown();
    }
    const titulo = F.camp?.fin
      ? 'Las tres noches, superadas'
      : coop
        ? gano
          ? 'Lo habéis conseguido'
          : 'Esta vez no'
        : F.winners.length > 1 && gano && S.juego !== 'caza' && S.juego !== 'traidor'
          ? 'Empate'
          : gano
            ? 'Has ganado'
            : 'Has perdido';
    const rows = [...S.p].sort((a, b) => (F.pts ? (F.pts[b.id] ?? 0) - (F.pts[a.id] ?? 0) : 0) || b.pts - a.pts);
    paint(
      'final',
      h(
        'div',
        { cls: 'mbox ancho' },
        h('p', { cls: 'mtipo', text: J.n }),
        h('h2', { text: titulo }),
        h('p', { cls: 'mque', text: F.text }),
        F.malo && !F.text.includes(P(F.malo)?.name) ? h('p', {}, 'Quien saboteaba: ', chip(F.malo)) : null,
        h(
          'table',
          { cls: 'mtab' },
          h('caption', { text: F.premios ? 'Estrellas de esta noche y puntos de la sala' : 'Puntos de la tarde' }),
          ...rows.map((q, i) =>
            h(
              'tr',
              { cls: F.winners.includes(q.id) ? 'win' : '' },
              h('td', { text: i + 1 }),
              h(
                'td',
                {},
                chip(q.id),
                F.premios?.[q.id]
                  ? h('span', { cls: 'mprem' }, h('b', { text: F.premios[q.id].t }), h('small', { text: F.premios[q.id].q }))
                  : null,
              ),
              h('td', {
                text: F.premios
                  ? `${F.pts[q.id] ?? 0} ★`
                  : F.pts
                    ? `${F.pts[q.id]} en esta partida`
                    : F.suma[q.id]
                      ? `+${F.suma[q.id]}`
                      : '',
              }),
              h('td', { text: q.pts }),
            ),
          ),
        ),
        h('div', { cls: 'vslot' }),
        h(
          'div',
          { cls: 'acts' },
          jefe()
            ? [
                h('button', {
                  type: 'button',
                  cls: 'btn main',
                  text: S.camp
                    ? F.camp?.fin
                      ? 'Volver a los juegos'
                      : F.gana || S.juego === 'mantenimiento'
                        ? 'Siguiente parte'
                        : 'Repetir la noche'
                    : 'Otra vez',
                  on: () => send({ t: 'otra' }),
                }),
                h('button', { type: 'button', cls: 'btn', text: 'Elegir otro juego', on: () => send({ t: 'lista' }) }),
              ]
            : h('p', { cls: 'mut', text: `${P(S.jefe)?.name || 'Otra persona'} elige qué viene ahora.` }),
        ),
      ),
    );
    if (jefe()) root.querySelector('.btn.main').focus({ preventScroll: true });
  }

  // ---------- piezas de los paneles ----------
  const txt = (e, t) => {
      t = String(t);
      if (e.textContent !== t) e.textContent = t;
    },
    wid = (e, f) => {
      e.style.width = clamp(f, 0, 1) * 100 + '%';
    };
  const cable = (on) => {
    // sin esquema, solo se ve cuántos cables van
    const s = h('div', { cls: 'seq' }),
      t = h('p', { cls: 'mut' }),
      b = h(
        'div',
        { cls: 'cab' },
        ...CAB.map(([g, n, c], i) =>
          h(
            'button',
            { type: 'button', style: `--c:${c}`, 'aria-label': n, on: () => on(i) },
            h('b', { text: g }),
            h('span', { text: n }),
            h('kbd', { text: i + 1 }),
          ),
        ),
      ),
      el = h('div', { cls: 'cable' }, t, s, b);
    let k = '';
    return {
      el,
      up(c, label) {
        el.hidden = !c;
        if (!c) return;
        txt(t, label);
        const seq = c.seq || Array(c.n).fill(-1),
          q = seq.join() + c.i;
        if (q === k) return;
        k = q;
        s.replaceChildren(
          ...seq.map((x, i) =>
            h('i', { cls: i < c.i ? 'ok' : i === c.i ? 'now' : '', style: `--c:${CAB[x]?.[2] || '#6d6470'}`, text: CAB[x]?.[0] || '?' }),
          ),
        );
      },
      shake() {
        el.classList.remove('mal');
        void el.offsetWidth;
        el.classList.add('mal');
      },
    };
  };
  const cobro = (label, on, k) => {
    const e = h('em'),
      s = h('span', { text: label }),
      b = h('button', { type: 'button', cls: 'ctrl cob', on }, s, k ? h('kbd', { text: k }) : null, e);
    return {
      el: b,
      up(left, tot, l) {
        b.disabled = left > 0;
        e.style.width = left > 0 ? (1 - left / tot) * 100 + '%' : '0';
        if (l) txt(s, l);
      },
    };
  };
  const reloj = () => {
    const b = h('b'),
      s = h('span');
    return {
      el: h('div', { cls: 'mrel' }, b, s),
      up(t, l) {
        txt(b, t);
        txt(s, l || '');
        b.classList.toggle('low', typeof t === 'number' && t <= 15);
      },
    };
  };
  const falloTxt = (f) => `${FALLOS[f]} ${f === 'senuelo' ? 'no funciona' : 'no funcionan'}`;

  const NOCHE = {
    caza(v) {
      return {
        el: h(
          'div',
          { cls: 'mcol' },
          cabeza('Guardia'),
          ...Object.entries(v.who).map(([p, k]) => h('p', {}, chip(p), ` es ${CAST[k].name}`)),
          h('p', { cls: 'mut', text: 'Puerta cerrada y luz encendida: el muñeco se va.' }),
        ),
      };
    },
    control(v) {
      const f = h('div', { cls: 'mfal' }),
        sw = h('p', { cls: 'msw' }),
        q = h('div');
      return {
        el: h('div', { cls: 'mcol' }, cabeza(v.roles.map((r) => ROL[r]).join(' + ')), q, sw, f),
        k: '',
        up(x) {
          txt(sw, x.swap ? `Cambio de puesto en ${x.swap}` : '');
          const k = JSON.stringify([x.fallos, x.quien]);
          if (k === this.k) return;
          this.k = k;
          q.replaceChildren(
            ...Object.entries(x.quien)
              .filter(([, p]) => p !== S.yo)
              .map(([r, p]) => h('p', {}, chip(p), ' ' + ROL[r].toLowerCase())),
          );
          f.replaceChildren(...x.fallos.map((n) => h('p', { cls: 'alerta', text: falloTxt(n) })));
        },
      };
    },
    traidor(v) {
      const log = h('ol', { cls: 'mlog' }),
        ver = h('div'),
        reu = h('button', { type: 'button', cls: 'ctrl', on: () => act({ a: 'reunion' }) }, h('span', { text: 'Reunión' })),
        sab =
          v.rol === 'saboteador'
            ? Object.entries(SABOTAJES).map(([k, [n, d, t]]) => {
                const c = cobro(n, () => act({ a: 'sab', k }));
                c.el.title = d;
                return [k, c, t];
              })
            : [],
        vote = h('div', { cls: 'mvoto', role: 'dialog', 'aria-label': 'Votación', hidden: true });
      over.dataset.x = '';
      return {
        el: h(
          'div',
          { cls: 'mcol' },
          cabeza(ROL[v.rol]),
          ver,
          sab.length ? h('div', { cls: 'msab' }, ...sab.map((x) => x[1].el)) : null,
          reu,
          log,
          vote,
        ),
        k: '',
        kv: '',
        up(x) {
          for (const [k, c, t] of sab) c.up(x.cd[k], t);
          reu.disabled = !x.boton || x.wait > 0 || !!x.reu || !!x.noche.blackout;
          txt(reu.firstChild, !x.boton ? 'Reunión gastada' : x.wait > 0 ? `Reunión en ${x.wait}` : 'Convocar reunión');
          const k = JSON.stringify([x.log, x.ver]);
          if (k !== this.k) {
            this.k = k;
            log.replaceChildren(...x.log.map((l) => h('li', { text: `${l.h.replace(' AM', '')}: ${l.txt}` })));
            ver.replaceChildren(
              ...S.p
                .filter((q) => q.id !== S.yo)
                .map((q) =>
                  h('p', {}, chip(q.id), ` ${{ mesa: 'en la mesa', camaras: 'en las cámaras' }[x.ver[q.id]] || 'en la ' + x.ver[q.id]}`),
                ),
            );
          }
          vote.hidden = !x.reu;
          if (x.reu) {
            const kv = JSON.stringify([x.reu.votado, x.reu.mio === undefined]);
            if (kv !== this.kv) {
              this.kv = kv;
              const mio = x.reu.mio !== undefined;
              vote.replaceChildren(
                h('h3', { text: '¿Quién sabotea?' }),
                h('p', {}, chip(x.reu.por), ' ha convocado la reunión. Hablad. Hacen falta dos votos.'),
                h(
                  'div',
                  { cls: 'stack' },
                  ...S.p
                    .filter((q) => q.id !== S.yo)
                    .map((q) =>
                      h('button', { type: 'button', cls: 'btn', disabled: mio, on: () => act({ a: 'voto', q: q.id }) }, chip(q.id)),
                    ),
                  h('button', {
                    type: 'button',
                    cls: 'btn',
                    disabled: mio,
                    text: 'No echar a nadie',
                    on: () => act({ a: 'voto', q: null }),
                  }),
                ),
                h('p', { cls: 'mut', id: 'mv-t' }),
                h('p', { cls: 'mut', text: `Han votado ${x.reu.votado.length} de ${S.p.length}.` }),
              );
            }
            txt(vote.querySelector('#mv-t'), `Quedan ${x.reu.t} segundos.`);
          } else this.kv = '';
        },
      };
    },
    carrera() {
      const rows = {};
      return {
        el: h(
          'div',
          { cls: 'mcol' },
          cabeza('Tus rivales'),
          ...S.p
            .filter((q) => q.id !== S.yo)
            .map((q) => {
              const c = cobro('Enviar muñeco', () => act({ a: 'envia', q: q.id })),
                s = h('span', { cls: 'est' });
              rows[q.id] = { c, s };
              return h('div', { cls: 'mriv' }, h('p', {}, chip(q.id), ' ', s), c.el);
            }),
        ),
        up(x) {
          for (const r of x.rivales) {
            const w = rows[r.p];
            txt(w.s, !r.vivo ? 'eliminado' : `${r.power} %${r.peligro ? ', tiene algo en la puerta' : ''}`);
            w.c.el.hidden = !r.vivo;
            w.c.up(x.cd, 13, x.cd > 0 ? `Enviar en ${x.cd}` : 'Enviar muñeco');
          }
        },
      };
    },
  };
  NOCHE.relevo = NOCHE.control;

  const PANEL = {
    caza(v) {
      const rooms = ['stage', 'dining', 'reef', 'hallL', 'cornerL', 'hallR', 'kitchen', 'DL', 'DR'],
        ir = (r) => act({ a: 'go', r }),
        m = mapa(rooms, ir),
        t = reloj(),
        st = h('p', { cls: 'mest', role: 'status' }),
        go = h('div', { cls: 'mbar' }, h('i')),
        en = h(
          'button',
          { type: 'button', cls: 'btn main', on: () => act({ a: 'in' }) },
          h('span', { text: 'Entrar' }),
          h('kbd', { text: 'Espacio' }),
        ),
        pw = cobro(POWERS[v.yo][0], () => act({ a: 'pow' }), 'F'),
        cd = h('div', { cls: 'mbar cd' }, h('i'));
      let max = 5.6,
        prev = 0;
      return {
        el: h(
          'div',
          { cls: 'pgrid' },
          h(
            'div',
            { cls: 'pizq' },
            cabeza(CAST[v.yo].name),
            t.el,
            st,
            cd,
            h('div', { cls: 'pent' }, en, go),
            pw.el,
            h('p', { cls: 'mut', text: POWERS[v.yo][1] }),
          ),
          m.el,
        ),
        bg: (w) => {
          const at = V.h.at,
            r = at === 'DL' ? 'cornerL' : at === 'DR' ? 'hallR' : at;
          w.tableau(r, [[v.yo, 0], ...V.socio.filter((q) => q.at === at).map((q) => [q.k, 0])], v.yo === 'tiko');
        },
        key2: { ' ': () => act({ a: 'in' }), f: () => act({ a: 'pow' }) },
        up(x) {
          const H = x.h,
            door = H.at.length === 2,
            ok = door
              ? [H.at === 'DL' ? 'hallL' : 'hallR']
              : [...LINKS[H.at], ...(H.at === 'hallL' || H.at === 'cornerL' ? ['DL'] : H.at === 'hallR' ? ['DR'] : [])];
          if (H.cd > prev + 1) max = H.cd;
          prev = H.cd;
          t.up(x.quedan, `segundos. Energía del guardia: ${x.power} %`);
          for (const r of rooms) {
            const sc = x.socio.find((q) => q.at === r);
            m.set(
              r,
              r === H.at ? 'yo' : ok.includes(r) && H.cd <= 0 ? 'ir' : '',
              r === H.at ? CAST[x.yo].name : sc ? CAST[sc.k].name : '',
              !(ok.includes(r) && H.cd <= 0) && r !== H.at,
            );
          }
          txt(
            st,
            x.apagon
              ? 'Se ha quedado sin energía. ¡Las puertas están abiertas!'
              : door
                ? H.shut
                  ? H.lit
                    ? 'Puerta cerrada y luz encima. ¡Te están echando!'
                    : 'La puerta está cerrada. Espera o vete.'
                  : H.door >= 1
                    ? '¡Entra ahora!'
                    : 'La puerta está abierta. Prepárate…'
                : H.seen
                  ? 'La cámara te está mirando. Vas más despacio.'
                  : H.cd > 0
                    ? 'Cogiendo impulso…'
                    : 'Elige una sala en el plano.',
          );
          st.classList.toggle('alerta', !!(H.seen || H.lit));
          wid(cd.firstChild, 1 - H.cd / max);
          cd.style.visibility = door || H.cd <= 0 ? 'hidden' : 'visible';
          en.disabled = !(door && H.door >= 1 && !H.shut);
          wid(go.firstChild, door ? H.door : 0);
          pw.up(H.pow, POWERS[x.yo][2], H.mute > 0 ? `En silencio, ${Math.ceil(H.mute)}` : POWERS[x.yo][0]);
        },
      };
    },
    control(v) {
      const f = h('div', { cls: 'mfal' }),
        sw = h('p', { cls: 'msw' }),
        P0 = h('b', { cls: 'pw' }),
        us = h('span', { cls: 'mut' }),
        zone = h('i', { cls: 'zona' }),
        nd = h('i', { cls: 'aguja' }),
        g = h('div', { cls: 'gen', on: () => dar() }, zone, nd),
        cb = h('p', { cls: 'mut' }),
        b = h(
          'button',
          { type: 'button', cls: 'btn main gr', on: () => dar() },
          h('span', { text: 'Dar corriente' }),
          h('kbd', { text: 'Espacio' }),
        ),
        c = cable((k) => act({ a: 'tecla', k })),
        q = h('div');
      let G = v.gen,
        t0 = performance.now(),
        x = 0,
        hold = 0,
        k0 = '';
      const pos = () => {
          if (G.stall > 0) return G.x;
          const u = ((G.t + (performance.now() - t0) / 1000) * G.v) % 2;
          return u < 1 ? u : 2 - u;
        },
        dar = () => {
          if (performance.now() < hold) return;
          hold = performance.now() + 180;
          act({ a: 'dar', x: Math.round(pos() * 1000) / 1000 });
        };
      return {
        el: h(
          'div',
          { cls: 'pgrid ing' },
          h('div', { cls: 'pizq' }, cabeza(ROL.ingeniero), h('p', { cls: 'pwr' }, P0, us), q, sw, f),
          h(
            'div',
            { cls: 'pder' },
            h('div', { cls: 'caja' }, h('h3', { text: 'Generador' }), g, b, cb),
            h('div', { cls: 'caja' }, h('h3', { text: 'Averías' }), c.el, h('p', { cls: 'mut nada', text: 'Todo funciona.' })),
          ),
        ),
        bg: 'office',
        key2: {
          ' ': dar,
          1: () => act({ a: 'tecla', k: 0 }),
          2: () => act({ a: 'tecla', k: 1 }),
          3: () => act({ a: 'tecla', k: 2 }),
          4: () => act({ a: 'tecla', k: 3 }),
        },
        ev(e) {
          if (e.type === 'carga') {
            g.classList.remove('bien', 'mal');
            void g.offsetWidth;
            g.classList.add(e.ok ? 'bien' : 'mal');
            if (e.ok) {
              snd.tone({ f: 420 + e.combo * 40, to: 900, type: 'triangle', d: 0.16, g: 0.2 });
            } else {
              snd.strain('R', true);
            }
          }
          if (e.type === 'cable') {
            e.ok ? snd.click() : (snd.denied(), c.shake());
          }
        },
        frame() {
          x = pos();
          nd.style.left = x * 100 + '%';
        },
        up(y) {
          G = y.gen;
          t0 = performance.now();
          txt(P0, y.power + ' %');
          P0.classList.toggle('low', y.power <= 20);
          txt(us, `Consumo: ${y.usage} de 5. Son las ${y.hour || 12}.`);
          zone.style.left = (G.z - G.w / 2) * 100 + '%';
          zone.style.width = G.w * 100 + '%';
          b.disabled = G.stall > 0;
          txt(cb, G.stall > 0 ? 'Se ha calado…' : G.combo ? `${G.combo} seguidas` : 'Pulsa cuando la aguja pase por la zona amarilla.');
          c.up(y.cable, y.cable ? `${falloTxt(y.cable.f)}. Repite los cables:` : '');
          c.el.nextSibling.hidden = !!y.cable;
          txt(sw, y.swap ? `Cambio de puesto en ${y.swap}` : '');
          const k = JSON.stringify([y.fallos, y.quien]);
          if (k !== k0) {
            k0 = k;
            f.replaceChildren(...y.fallos.slice(1).map((n) => h('p', { cls: 'alerta', text: 'Después: ' + falloTxt(n).toLowerCase() })));
            q.replaceChildren(
              ...Object.entries(y.quien)
                .filter(([, p]) => p !== S.yo)
                .map(([r, p]) => h('p', {}, chip(p), ' ' + ROL[r].toLowerCase())),
            );
          }
        },
      };
    },
    carrera() {
      const l = h('div');
      return {
        el: h(
          'div',
          { cls: 'pgrid solo' },
          h('div', { cls: 'caja' }, h('h2', { text: 'Te han pillado' }), h('p', { text: 'Mira cómo acaban los demás.' }), l),
        ),
        bg: 'stage',
        up(x) {
          l.replaceChildren(
            ...x.rivales.map((r) =>
              h('p', {}, chip(r.p), ` ${r.vivo ? `${r.power} %${r.peligro ? ', con algo en la puerta' : ''}` : 'eliminado'}`),
            ),
          );
        },
      };
    },
    mantenimiento(v) {
      const t = reloj(),
        av = h('ul', { cls: 'mav' }),
        av1 = (x) =>
          av.replaceChildren(
            ...Object.entries(x.f).map(([r, f]) =>
              h(
                'li',
                { cls: f.ok ? 'ok' : '' },
                h('b', { text: RN[r] }),
                h('span', { text: f.ok ? 'arreglado' : `${f.i} de ${f.n} cables` }),
                x.plan?.[r]
                  ? h(
                      'div',
                      { cls: 'seq' },
                      ...x.plan[r].map((q, i) =>
                        h('i', {
                          cls: i < f.i ? 'ok' : i === f.i ? 'now' : '',
                          style: `--c:${CAB[q][2]}`,
                          text: CAB[q][0],
                          title: CAB[q][1],
                        }),
                      ),
                    )
                  : null,
              ),
            ),
          ),
        cap = h('p', { cls: 'mut' }),
        rooms = CAMS.map((c) => c.room);
      if (v.rol === 'radar') {
        const m = mapa(rooms, (r) => act({ a: 'ruido', r })),
          st = h('p', { cls: 'mest' }),
          n = h('p', { cls: 'mut' });
        return {
          el: h('div', { cls: 'pgrid' }, h('div', { cls: 'pizq' }, cabeza(ROL.radar), t.el, st, n, av, cap), m.el),
          bg: (w) => w.tableau(V.bicho.at, [[V.k, 0]], V.k === 'tiko'),
          up(x) {
            t.up(x.left, 'segundos');
            av1(x);
            txt(cap, `Capturas: ${x.caught} de 3.`);
            txt(st, `${CAST[x.k].name} está en: ${RN[x.bicho.at]}. Va hacia: ${RN[x.bicho.next]}.`);
            txt(n, x.cd > 0 ? `Podrás hacer ruido en ${x.cd}.` : 'Pulsa una sala para hacer ruido y atraerlo.');
            for (const r of rooms) {
              const who = x.ob.filter((o) => o.at === r && !o.out).map((o) => name(o.p) + (o.hide ? ' (escondite)' : ''));
              if (r === x.bicho.at) who.unshift(CAST[x.k].name);
              m.set(
                r,
                r === x.bicho.at ? 'mal' : r === x.bicho.next ? 'luego' : who.length ? 'yo' : x.cd <= 0 ? 'ir' : '',
                who.join(', '),
                x.cd > 0,
              );
            }
          },
        };
      }
      const m = mapa(rooms, (r) => act({ a: 'go', r })),
        st = h('p', { cls: 'mest' }),
        c = cable((k) => act({ a: 'tecla', k })),
        hi = h(
          'button',
          { type: 'button', cls: 'btn', on: () => act({ a: 'hide' }) },
          h('span', { text: 'Esconderse' }),
          h('kbd', { text: 'Espacio' }),
        );
      return {
        el: h('div', { cls: 'pgrid' }, h('div', { cls: 'pizq' }, cabeza(ROL.obrero), t.el, st, hi, c.el, av, cap), m.el),
        bg: (w) => w.tableau(V.at, V.aqui ? [[V.k, 0]] : [], V.k === 'tiko', V.hide ? 0.25 : 1),
        key2: {
          ' ': () => act({ a: 'hide' }),
          1: () => act({ a: 'tecla', k: 0 }),
          2: () => act({ a: 'tecla', k: 1 }),
          3: () => act({ a: 'tecla', k: 2 }),
          4: () => act({ a: 'tecla', k: 3 }),
        },
        ev(e) {
          if (e.type === 'cable') {
            A.world().spark(-0.5, 1.2, -2.6, e.ok ? 14 : 70, e.ok ? '#8fe0ff' : '#ff8a4a');
            e.ok ? snd.click() : (snd.denied(), c.shake());
          }
          if (e.type === 'arreglado') A.world().spark(-0.5, 1.4, -2.6, 90, '#9affa0');
        },
        up(x) {
          t.up(x.left, 'segundos');
          av1(x);
          txt(cap, `Capturas: ${x.caught} de 3.`);
          txt(
            st,
            x.out > 0
              ? `Te ha pillado. Vuelves en ${x.out}.`
              : x.go
                ? `Caminando hacia: ${RN[x.go]}…`
                : x.aqui
                  ? x.hide
                    ? 'Está aquí. No te muevas.'
                    : '¡Está aquí! ¡Escóndete!'
                  : x.hide
                    ? 'Te has escondido. ¿Se ha ido ya?'
                    : `Estás en: ${RN[x.at]}.`,
          );
          st.classList.toggle('alerta', x.aqui);
          txt(hi.firstChild, x.hide ? 'Salir del escondite' : 'Esconderse');
          hi.disabled = x.out > 0 || !!x.go;
          c.up(
            x.out > 0 || x.go || x.hide ? null : x.cable,
            x.cable && !x.cable.seq ? `Pide los colores al radar. Esquema en ${x.cable.ve}` : 'Repite los cables en orden:',
          );
          for (const r of rooms) {
            const go = LINKS[x.at].includes(r) && !x.go && !x.hide && x.out <= 0;
            m.set(
              r,
              r === x.at && x.out <= 0 ? 'yo' : go ? 'ir' : x.f[r] && !x.f[r].ok ? 'aver' : '',
              r === x.at && x.out <= 0 ? 'Tú' : x.f[r] && !x.f[r].ok ? 'avería' : '',
              !go && r !== x.at,
            );
          }
        },
      };
    },
    quieto() {
      const t = reloj(),
        st = h('p', { cls: 'mluz', role: 'status' }),
        rows = {},
        track = h(
          'div',
          { cls: 'mpista' },
          ...S.p.map((q) => {
            const f = h('i');
            rows[q.id] = f;
            return h(
              'div',
              { style: `--c:${COLORES[q.c]}` },
              h('span', { text: q.id === S.yo ? 'Tú' : q.name }),
              h('div', { cls: 'via' }, f),
            );
          }),
        );
      let cur = 0;
      const go = (n) => {
          if (n !== cur) {
            cur = n;
            act({ a: 'go', v: n });
          }
        },
        hold = (l, n, k) => {
          const b = h('button', { type: 'button', cls: 'btn hold' }, h('span', { text: l }), h('kbd', { text: k }));
          b.onpointerdown = (e) => {
            try {
              b.setPointerCapture(e.pointerId);
            } catch {
              /* sigue */
            }
            go(n);
          };
          b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => go(0);
          return b;
        },
        pu = cobro('Empujar', () => act({ a: 'push' }), 'F');
      let yaw = Math.PI,
        cerca = 0,
        last = '',
        tq = 0;
      return {
        el: h(
          'div',
          { cls: 'pfoto' },
          h('div', { cls: 'ptop' }, t.el, st),
          h('div', { cls: 'pbajo' }, track, h('div', { cls: 'fila' }, hold('Andar', 1, '↑'), hold('Correr', 2, '→'), pu.el)),
        ),
        bg: (w, dt) => {
          const face = V.st === 'espalda' ? Math.PI : 0;
          {
            const n = performance.now(),
              d = Math.min(0.5, (n - (tq || n)) / 1000);
            tq = n;
            yaw = V.st === 'mira' ? 0 : yaw + clamp(face - yaw, -9 * d, 9 * d);
          }
          const mio = V.p[S.yo].x / 100;
          cerca += (mio - cerca) * Math.min(1, dt * 3);
          w.tableau('hallR', [['bruno', yaw, 0.04 + cerca * 0.5]]);
          const c = w.chars.bruno;
          if (c && V.st === 'mira') {
            c.stare = 0;
            c.look = 1;
            c.yaw = 0;
            c.crane = 1;
          } else if (c) {
            c.stare = c.crane = 0;
          }
        },
        down: { arrowup: () => go(1), w: () => go(1), arrowright: () => go(2), d: () => go(2), f: () => act({ a: 'push' }) },
        upk: { arrowup: () => go(0), w: () => go(0), arrowright: () => go(0), d: () => go(0) },
        blur: () => go(0),
        ev(e) {
          if (e.type === 'gira') {
            snd.laugh(0.2);
            snd.tone({ f: 90, to: 60, type: 'sawtooth', d: 0.5, g: 0.25, lp: 400 });
          } else if (e.type === 'mira') {
            snd.sting();
          } else if (e.type === 'pillado') {
            snd.glitch();
            A.world().fx.shake = A.save.reduced ? 0 : 0.05;
            A.world().fx.stat = 1.2;
            A.caption('Te ha visto. Vuelves atrás.');
          } else if (e.type === 'empujon') {
            snd.bang();
            A.caption(`${name(e.de)} te ha empujado.`);
          } else if (e.type === 'otro') A.caption(`Ha visto a ${name(e.p)}.`);
        },
        up(x) {
          t.up(x.left, 'segundos');
          if (last !== x.st) {
            last = x.st;
            txt(st, { espalda: 'De espaldas. Avanza', gira: '¡Se gira! ¡Suelta!', mira: 'Te mira. Ni respires' }[x.st]);
            st.dataset.s = x.st;
          }
          for (const [id, q] of Object.entries(x.p)) {
            rows[id].style.left = q.x + '%';
            rows[id].classList.toggle('k', q.stun);
          }
          pu.up(x.cd, 9);
        },
      };
    },
    orquesta() {
      const st = h('p', { cls: 'mluz', role: 'status' }),
        lv = h('div', { cls: 'mvid' }),
        b = NOTA.map(([k], i) =>
          h('button', { type: 'button', cls: 'nota n' + i, on: () => toca(i) }, h('b', { text: CAST[k].name }), h('kbd', { text: i + 1 })),
        ),
        dots = h('div', { cls: 'mdots' });
      let q = [],
        lit = {},
        k0 = '',
        cae = 0,
        quien = 'bruno';
      const suena = (i, g = 0.3) => {
          const f = NOTA[i][1];
          snd.tone({ f, type: 'triangle', d: 0.45, g, wet: 0.5, vib: 4 });
          snd.tone({ f: f * 2.01, type: 'sine', d: 0.3, g: g * 0.35, wet: 0.6 });
          lit[i] = 0.32;
          b[i].classList.add('on');
          setTimeout(() => b[i].classList.remove('on'), 280);
        },
        toca = (i) => {
          if (V.st !== 'repite' || V.yo.bad || V.yo.ok) return;
          suena(i);
          act({ a: 'nota', k: i });
        };
      return {
        el: h(
          'div',
          { cls: 'pfoto' },
          h('div', { cls: 'ptop' }, lv, st, dots),
          h('div', { cls: 'pbajo' }, h('div', { cls: 'fila notas' }, ...b)),
        ),
        key2: { 1: () => toca(0), 2: () => toca(1), 3: () => toca(2), 4: () => toca(3) },
        bg: (w, dt) => {
          for (const i in lit) lit[i] -= dt;
          if (cae > 0) {
            cae -= dt;
            w.tableau('stage', [[quien, 0, Math.min(1.25, (1.5 - cae) * 2.2)]]);
            w.fx.stat = Math.max(w.fx.stat, 0.35);
            return;
          }
          w.banda(NOTA.map(([k], i) => [k, (lit[i] || 0) > 0]));
        },
        ev(e) {
          if (e.type === 'suena') {
            const go = performance.now() + 1100;
            q = e.seq.map((n, i) => [go + i * e.step * 1000, n]);
          } else if (e.type === 'falla') {
            snd.denied();
            if (e.p === S.yo) {
              A.world().fx.stat = 1.1;
              snd.glitch();
              snd.sting();
              snd.heart(1);
              quien = ['bruno', 'tima', 'otto', 'tiko'][Math.floor(Math.random() * 4)];
              cae = 1.5;
            } else A.caption(`${name(e.p)} ha fallado.`);
          } else if (e.type === 'vida') {
            A.caption('Pierdes una vida.');
            snd.laugh(0);
          } else if (e.type === 'lento') A.caption('Has acabado en último lugar. Pierdes una vida.');
          else if (e.type === 'fuera') A.caption('Te has quedado sin vidas.');
          else if (e.type === 'clava' && e.p === S.yo) snd.medal();
          else if (e.type === 'todos') A.caption('Habéis fallado a la vez. Nadie pierde vida.');
        },
        frame() {
          const n = performance.now();
          while (q.length && q[0][0] <= n) suena(q.shift()[1]);
        },
        up(x) {
          const me = x.lives[S.yo] > 0;
          txt(
            st,
            !me
              ? 'Te has quedado fuera'
              : x.st === 'oye'
                ? x.rev
                  ? 'Escucha. Esta va al revés'
                  : 'Escucha'
                : x.st === 'repite'
                  ? x.yo.ok
                    ? 'Bien. Espera a los demás'
                    : x.yo.bad
                      ? 'Esa no era'
                      : x.rev
                        ? 'Repite al revés'
                        : 'Repite'
                  : `Ronda ${x.r} terminada`,
          );
          st.dataset.s = x.st === 'repite' && !x.yo.bad ? 'espalda' : x.yo.bad ? 'mira' : '';
          const k = JSON.stringify([x.lives, x.a, x.n, x.st, x.r]);
          if (k === k0) return;
          k0 = k;
          lv.replaceChildren(
            ...S.p.map((p) =>
              h(
                'span',
                { cls: 'pj', style: `--c:${COLORES[p.c]}` },
                h('i'),
                h('span', { text: name(p.id) }),
                h('em', { text: '♥'.repeat(x.lives[p.id]) || 'fuera', 'aria-label': `${x.lives[p.id]} vidas` }),
                h('small', { text: x.a[p.id].bad ? 'ha fallado' : x.a[p.id].ok ? 'hecho' : '' }),
              ),
            ),
          );
          dots.replaceChildren(...Array.from({ length: x.n }, (_, i) => h('i', { cls: i < x.yo.i ? 'on' : '' })));
          for (const e of b) e.disabled = !me || x.st !== 'repite' || x.yo.bad || x.yo.ok;
        },
      };
    },
    escondite() {
      const rooms = CAMS.map((c) => c.room),
        m = mapa(rooms, (r) => act({ a: 'sala', r })),
        t = reloj(),
        st = h('p', { cls: 'mest', role: 'status' }),
        l = h('div', { cls: 'mvid' }),
        res = h('div');
      let kr = '',
        rv = '',
        en = 0;
      return {
        el: h('div', { cls: 'pgrid' }, h('div', { cls: 'pizq' }, t.el, st, res, l), m.el),
        bg: (w) => {
          const x = V;
          if (x.st === 'revela') {
            const r = x.busca[Math.floor(performance.now() / 2500) % Math.max(1, x.busca.length)] || 'stage';
            const pilla = x.found?.some((p) => x.sel[p] === r);
            if (r !== rv) {
              rv = r;
              en = 0;
              snd.door(r === 'hallR' || r === 'kitchen' ? 'R' : 'L', false);
            }
            en = Math.min(1, en + 0.02);
            w.tableau(r, [[x.k, 0, pilla ? en * 0.85 : en * 0.35]]);
          } else if (x.mio) {
            rv = '';
            w.tableau(x.mio, [], false, x.st === 'busca' ? 0.45 + 0.25 * Math.sin(performance.now() / 260) : 1);
          } else
            w.tableau('stage', [
              ['bruno', 0],
              ['tima', 0],
              ['otto', 0],
            ]);
        },
        ev(e) {
          if (e.type === 'ronda') snd.sting();
          if (e.type === 'elige') snd.click();
          if (e.type === 'busca') {
            snd.steps(-0.6, 4, 0.8);
          }
          if (e.type === 'revela') snd.door('L', false);
        },
        up(x) {
          t.up(x.t, `Ronda ${x.r} de ${x.total}`);
          const yo = x.caza === S.yo;
          txt(
            st,
            x.st === 'esconde'
              ? yo
                ? 'Los demás se esconden. Cierra los ojos.'
                : x.mio
                  ? `Te escondes en: ${RN[x.mio]}. Puedes cambiar.`
                  : 'Elige dónde esconderte. El número son los puntos.'
              : x.st === 'busca'
                ? yo
                  ? `Elige dos salas de las marcadas. Llevas ${x.busca.length}.`
                  : `${name(x.caza)} te está buscando…`
                : 'Se abren las puertas',
          );
          for (const r of rooms) {
            const hide = x.sel
              ? Object.entries(x.sel)
                  .filter(([, q]) => q === r)
                  .map(([p]) => name(p))
              : [];
            const can = (x.st === 'esconde' && !yo) || (x.st === 'busca' && yo && x.pistas.includes(r) && !x.busca.includes(r));
            m.set(
              r,
              x.st === 'revela'
                ? x.busca.includes(r)
                  ? 'mal'
                  : hide.length
                    ? 'yo'
                    : ''
                : r === x.mio
                  ? 'yo'
                  : yo && x.busca.includes(r)
                    ? 'mal'
                    : can
                      ? 'ir'
                      : '',
              hide.length ? hide.join(', ') : `${x.val[r]} ${x.val[r] === 1 ? 'punto' : 'puntos'}`,
              !can,
            );
          }
          const k = JSON.stringify([x.pts, x.found, x.caza]);
          if (k === kr) return;
          kr = k;
          l.replaceChildren(
            ...S.p.map((q) =>
              h(
                'span',
                { cls: 'pj', style: `--c:${COLORES[q.c]}` },
                h('i'),
                h('span', { text: name(q.id) }),
                h('em', { text: x.pts[q.id] }),
                h('small', { text: q.id === x.caza ? 'busca' : '' }),
              ),
            ),
          );
          res.replaceChildren(
            ...(x.found
              ? [h('p', { cls: 'mque', text: x.found.length ? `Pillados: ${x.found.map(name).join(' y ')}.` : 'Nadie ha caído.' })]
              : []),
          );
        },
      };
    },
    ojo() {
      const st = h('p', { cls: 'mluz', role: 'status' }),
        l = h('div', { cls: 'mvid' }),
        rd = h('p', { cls: 'mut' }),
        bar = h('div', { cls: 'mbar' }, h('i')),
        op = [...['bruno', 'tima', 'otto'], 'nadie'],
        b = op.map((k, i) =>
          h(
            'button',
            { type: 'button', cls: 'btn', on: () => act({ a: 'es', k }) },
            h('span', { text: k === 'nadie' ? 'Nadie' : CAST[k].name }),
            h('kbd', { text: i + 1 }),
          ),
        );
      let kr = '';
      const tot = { mira: 3.6, responde: 6 };
      return {
        el: h(
          'div',
          { cls: 'pfoto' },
          h('div', { cls: 'ptop' }, l, rd, st),
          h('div', { cls: 'pbajo' }, bar, h('div', { cls: 'fila' }, ...b)),
        ),
        key2: Object.fromEntries(op.map((k, i) => [i + 1, () => act({ a: 'es', k })])),
        bg: (w) =>
          w.tableau(
            V.room,
            V.esc.map((x) =>
              V.st === 'resuelve' && V.mio && !V.mio.ok && x.k === (V.esc.some((y) => y.k === V.sol) ? V.sol : V.esc[0].k)
                ? [x.k, 0, 1.2]
                : [x.k, x.g ? Math.PI * 0.86 : 0],
            ),
            false,
            1,
            true,
          ),
        ev(e) {
          const F = A.world().fx;
          if (e.type === 'foto') {
            F.stat = 1;
            snd.cam();
          }
          if (e.type === 'nieve') {
            F.stat = 1.6;
            snd.glitch();
          }
          if (e.type === 'responde') {
            F.stat = 0.9;
            snd.cam();
          }
          if (e.type === 'marca') {
            if (e.ok) snd.medal();
            else {
              snd.denied();
              snd.sting();
            }
          }
          if (e.type === 'resuelve') snd.click();
        },
        frame() {
          if (V.st === 'nieve') A.world().fx.stat = 1.5;
        },
        up(x) {
          txt(rd, `Cámara ${x.r} de ${x.total}`);
          txt(
            st,
            x.st === 'mira'
              ? 'Memoriza'
              : x.st === 'nieve'
                ? 'Se corta la señal…'
                : x.st === 'responde'
                  ? x.mio
                    ? 'Esperando a los demás'
                    : '¿Quién ha cambiado?'
                  : `${x.sol === 'nadie' ? 'No había cambiado nadie' : CAST[x.sol].name + { falta: ' se ha ido', gira: ' se ha girado', nuevo: ' acaba de llegar' }[x.kind]}. ${x.mio?.ok ? 'Acertaste' : 'Fallaste'}, ${x.mio ? (x.mio.n > 0 ? '+' : '') + x.mio.n : 0}`,
          );
          st.dataset.s = x.st === 'resuelve' ? (x.mio?.ok ? 'espalda' : 'mira') : '';
          wid(bar.firstChild, tot[x.st] ? x.t / tot[x.st] : 0);
          b.forEach((e, i) => {
            e.disabled = x.st !== 'responde' || !!x.mio;
            e.classList.toggle('sel', x.mio?.k === op[i]);
            e.classList.toggle('sol', x.sol === op[i]);
          });
          const k = JSON.stringify([x.pts, x.listos]);
          if (k === kr) return;
          kr = k;
          l.replaceChildren(
            ...S.p.map((q) =>
              h(
                'span',
                { cls: 'pj', style: `--c:${COLORES[q.c]}` },
                h('i'),
                h('span', { text: name(q.id) }),
                h('em', { text: x.pts[q.id] }),
                h('small', { text: x.listos.includes(q.id) ? 'ha contestado' : '' }),
              ),
            ),
          );
        },
      };
    },
    fusibles() {
      const D = { I: 'M50 0V100', L: 'M50 0V50H100', T: 'M50 0V100M50 50H100' },
        t = reloj(),
        l = h('div', { cls: 'mvid' }),
        ins = h('i', { cls: 'ent' }),
        out = h('i', { cls: 'sal' }),
        cells = Array.from({ length: FC * FR }, (_, i) => {
          const b = h('button', {
            type: 'button',
            on: () => {
              rot[i]++;
              b.firstChild.style.transform = `rotate(${rot[i] * 90}deg)`;
              snd.click();
              act({ a: 'gira', i });
            },
          });
          b.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><path class="f"/><path class="c"/></svg>';
          return b;
        }),
        rot = Array(FC * FR).fill(0),
        g = h('div', { cls: 'fus' }, ins, ...cells, out),
        dk = h('p', { cls: 'corte', text: 'Te han cortado la luz' });
      let tt = '',
        kn = '',
        T0 = 0,
        cer = 0; // Tima se acerca por el pasillo mientras arreglas el cuadro
      return {
        el: h(
          'div',
          { cls: 'pgrid fz' },
          h('div', { cls: 'pizq' }, t.el, l, h('p', { cls: 'mut', text: 'Une la entrada con la salida. Pulsa una pieza para girarla.' })),
          h('div', { cls: 'fusw' }, g, dk),
        ),
        bg: (w) => {
          T0 ||= V.left || 1;
          const de = V.dark ? 0.35 : 0;
          cer += (Math.min(1.25, (1 - V.left / T0) * 0.95 + de) - cer) * 0.05;
          w.tableau('hallL', [['tima', 0, cer, -0.75]], false, V.dark ? 0.5 : 1.5);
        },
        ev(e) {
          if (e.type === 'corte') {
            snd.sting();
            snd.steps(-0.4, 3, 0.8);
            snd.powerDown();
            snd.level('ambient', 0.5);
            A.caption(`${name(e.de)} ha completado un cuadro.`);
          }
          if (e.type === 'arreglado') {
            snd.monitor(true);
            snd.medal();
            A.world().spark(-0.6, 1.6, -3.2, 60);
            cer = Math.max(0, cer - 0.3);
          }
          if (e.type === 'corte') A.world().spark(0, 2.3, -4.2, 70, '#9fd0ff');
        },
        up(x) {
          t.up(x.left, 'segundos');
          dk.hidden = !x.dark;
          g.classList.toggle('dark', x.dark);
          const nuevo = tt !== x.b.t + x.b.in + x.b.out;
          tt = x.b.t + x.b.in + x.b.out;
          ins.style.top = ((x.b.in + 0.5) / FR) * 100 + '%';
          out.style.top = ((x.b.out + 0.5) / FR) * 100 + '%';
          cells.forEach((b, i) => {
            const ty = x.b.t[i],
              q = Number(x.b.g[i]),
              sv = b.firstChild;
            if (nuevo) {
              for (const p of sv.children) p.setAttribute('d', D[ty]);
              rot[i] = q;
              sv.style.transition = 'none';
              sv.style.transform = `rotate(${q * 90}deg)`;
              requestAnimationFrame(() => {
                sv.style.transition = '';
              });
            } else if (((rot[i] % 4) + 4) % 4 !== q && performance.now() - (b.t0 || 0) > 400) {
              b.t1 = (b.t1 || 0) + 1;
              if (b.t1 > 4) {
                while (rot[i] % 4 !== q) rot[i]++;
                sv.style.transform = `rotate(${rot[i] * 90}deg)`;
                b.t1 = 0;
              }
            } else b.t1 = 0;
            b.classList.toggle('on', x.on.includes(i));
            b.setAttribute(
              'aria-label',
              `Pieza ${{ I: 'recta', L: 'curva', T: 'en T' }[ty]}, fila ${((i / FC) | 0) + 1}, columna ${(i % FC) + 1}, ${x.on.includes(i) ? 'con corriente' : 'sin corriente'}`,
            );
          });
          const k = JSON.stringify(x.n);
          if (k === kn) return;
          kn = k;
          l.replaceChildren(
            ...S.p.map((q) =>
              h(
                'span',
                { cls: 'pj', style: `--c:${COLORES[q.c]}` },
                h('i'),
                h('span', { text: name(q.id) }),
                h('em', { text: `${x.n[q.id]} de ${x.meta}` }),
              ),
            ),
          );
        },
      };
    },
    comanda() {
      // Nueve dibujos con silueta propia: se distinguen también sin color
      const DIB = [
        '<circle r="12" fill="#e8452c"/><circle r="9" fill="#f7785a"/><path d="M0-7v14M-6-3.500l12 7M-6 3.500l12-7" stroke="#b5230f" stroke-width="2"/>',
        '<path d="M-13 9L12-9V9z" fill="#f6d64a"/><path d="M-13 9H12v4h-25z" fill="#d9a520"/><circle cx="4" cy="4" r="2.500" fill="#b98412"/><circle cx="-4" cy="7" r="1.800" fill="#b98412"/>',
        '<path d="M-13 0C-13-16 13-16 13 0z" fill="#d9c7a8"/><path d="M-4 0h8l1 12h-10z" fill="#f3ead8"/>',
        '<circle r="12" fill="#9c2119"/><g fill="#f0c9b8"><circle cx="-4" cy="-5" r="2"/><circle cx="5" cy="-2" r="2.300"/><circle cx="-5" cy="4" r="1.700"/><circle cx="3" cy="6" r="2"/></g>',
        '<ellipse rx="8" ry="12" fill="#5c7a34"/><circle cy="-4" r="4" fill="#d0301c"/>',
        '<path d="M-9-2C-9 14 9 14 9-2 9-9-9-9-9-2z" fill="#f4b430"/><path d="M-6 0l12 8M6 0L-6 8" stroke="#a86a10" stroke-width="1.800"/><path d="M0-6l-8-8 5 1 3-4 3 4 5-1z" fill="#4f9a3a"/>',
        '<g fill="none" stroke="#c39ad4" stroke-width="3.200"><circle r="11.500"/><circle r="5.500"/></g>',
        '<path d="M8-9C-12-13-14 10 4 9" fill="none" stroke="#f08a66" stroke-width="7" stroke-linecap="round"/><path d="M4 9l8-3-2 8z" fill="#d9583a"/>',
        '<path d="M-3-7C-14-10-12 12-3 11q3-1 6 0C12 12 14-10 3-7q-3 2-6 0z" fill="#3f9a35"/><path d="M0-6q0-5 4-7" stroke="#2c5f22" stroke-width="3" fill="none"/>',
      ];
      const pieza = (i, x, y, e, g = 0) => `<g transform="translate(${x} ${y}) rotate(${g}) scale(${e})">${DIB[i]}</g>`,
        trozo = (i, x, y) =>
          [
            [0, -13],
            [12, 5],
            [-12, 6],
          ]
            .map(([a, b], j) => pieza(i, x + a, y + b, 0.62, j * 47 + i * 20))
            .join('');
      const masa = (put) =>
          `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="57" fill="#a9692f"/><circle cx="60" cy="60" r="49" fill="#8f1d12"/><circle cx="60" cy="60" r="46" fill="#d9a441" opacity=".55"/>${put
            .map((i, n) =>
              trozo(
                i,
                ...[
                  [60, 36],
                  [40, 72],
                  [80, 74],
                  [60, 60],
                ][n % 4],
              ),
            )
            .join('')}</svg>`,
        pz = h('div', { cls: 'pizza' }),
        icono = (i) => {
          const e = h('i', { cls: 'tz' });
          e.innerHTML = `<svg viewBox="-16 -18 32 34" aria-hidden="true">${DIB[i]}</svg>`;
          return e;
        };
      const t = reloj(),
        ped = h('ul', { cls: 'mped' }),
        pt = h('div', { cls: 'mbar' }, h('i')),
        hor = h(
          'button',
          { type: 'button', cls: 'btn main', on: () => act({ a: 'horno' }) },
          h('span', { text: 'Al horno' }),
          h('kbd', { text: 'Espacio' }),
        ),
        tus = h('div', { cls: 'ming' }),
        sc = h('p', { cls: 'mest' });
      let k0 = '',
        k1 = '';
      return {
        el: h(
          'div',
          { cls: 'pgrid ing' },
          h(
            'div',
            { cls: 'pizq' },
            t.el,
            sc,
            h('div', { cls: 'caja' }, h('h3', { text: 'Tu pizza lleva' }), h('div', { cls: 'pzf' }, pz, ped), pt, hor),
          ),
          h(
            'div',
            { cls: 'pder' },
            h(
              'div',
              { cls: 'caja' },
              h('h3', { text: 'Tus ingredientes' }),
              h('p', { cls: 'mut', text: 'Ponlos en la pizza de quien los pida.' }),
              tus,
            ),
          ),
        ),
        bg: (w) => w.tableau('kitchen', [['bruno', Math.PI * Math.max(0, 1 - V.bad / 2), Math.min(0.72, V.bad * 0.2), 1.35]], false, 1.7),
        key2: { ' ': () => act({ a: 'horno' }) },
        ev(e) {
          if (e.type === 'pon') {
            snd.click();
            if (e.de !== S.yo) A.caption(`${name(e.de)} te pone: ${ING[e.i].toLowerCase()}`);
          }
          if (e.type === 'servida') {
            A.world().spark(-1.1, 1.3, -3.2, 60, '#ff9a3a');
            snd.medal();
            A.caption(e.p === S.yo ? 'Pizza servida.' : `${name(e.p)} ha servido una pizza.`);
          }
          if (e.type === 'quemada') {
            A.world().spark(-1.1, 1.3, -3.2, 90, '#ff4a1a');
            snd.laugh(0.4);
            snd.sting();
            A.world().fx.stat = 0.9;
            A.caption(e.txt);
          }
          if (e.type === 'cambio') {
            snd.glitch();
            A.caption('Se han mezclado los ingredientes.');
          }
        },
        up(x) {
          t.up(x.left, 'segundos');
          txt(sc, `Servidas ${x.ok} de ${x.meta}. Perdidas ${x.bad} de 5.`);
          wid(pt.firstChild, x.z.t / 27);
          hor.disabled = x.z.put.length < x.z.need.length;
          const k = JSON.stringify(x.z.need) + x.z.put;
          if (k !== k0) {
            k0 = k;
            pz.innerHTML = masa(x.z.put);
            ped.replaceChildren(
              ...x.z.need.map((i) =>
                h(
                  'li',
                  { cls: x.z.put.includes(i) ? 'ok' : '' },
                  icono(i),
                  h('b', { text: ING[i] }),
                  h('span', { text: x.z.put.includes(i) ? 'puesto' : x.has.includes(i) ? 'lo tienes' : 'pídelo' }),
                ),
              ),
            );
          }
          const q = JSON.stringify(x.has);
          if (q !== k1) {
            k1 = q;
            tus.replaceChildren(
              ...x.has.map((i) =>
                h(
                  'div',
                  {},
                  h('b', {}, icono(i), ING[i]),
                  ...S.p.map((p) =>
                    h('button', {
                      type: 'button',
                      cls: 'chip',
                      style: `--c:${COLORES[p.c]}`,
                      text: p.id === S.yo ? 'La mía' : p.name,
                      'aria-label': `Poner ${ING[i]} en la pizza de ${p.name}`,
                      on: () => act({ a: 'pon', i, q: p.id }),
                    }),
                  ),
                ),
              ),
            );
          }
        },
      };
    },
  };
  PANEL.relevo = PANEL.control;

  // ---------- avisos comunes ----------
  M.event = (e) => {
    if (panel?.ev) panel.ev(e);
    const W = A.world();
    if (['blackout', 'attack', 'reveal', 'fundido', 'cerca', 'falla', 'mira', 'cae'].includes(e.type))
      vz.miedo(e.type === 'attack' || e.type === 'blackout' ? 2 : 1.1);
    switch (e.type) {
      case 'falla':
        if (!e.f) break;
        snd.powerDown();
        snd.level('ambient', 0.5);
        A.caption(`${falloTxt(e.f)}.`);
        break;
      case 'arreglado':
        if (e.f) {
          snd.monitor(true);
          A.caption(`${FALLOS[e.f]}: ${e.f === 'senuelo' ? 'arreglado' : 'arregladas'}.`);
        }
        if (e.r) {
          snd.monitor(true);
          A.caption(`${name(e.p)} ha arreglado: ${RN[e.r]}.`);
        }
        break;
      case 'relevo':
        snd.hour();
        A.toast(`Tu puesto: ${ROL[e.rol]}`);
        break;
      case 'fuga':
        snd.strain('R', true);
        A.caption('Fuga de energía.');
        break;
      case 'fundido':
        W.on = { L: false, R: false };
        snd.glitch();
        A.caption('Se han fundido las luces.');
        break;
      case 'llamada':
        snd.lure(0);
        A.caption('Alguien los está llamando.');
        break;
      case 'hecho':
        snd.click();
        break;
      case 'reunion':
        snd.hour();
        snd.sting();
        A.caption(`${name(e.por)} convoca una reunión.`);
        break;
      case 'votado':
        if (!e.out) A.caption('No se echa a nadie.');
        break;
      case 'regalo':
        snd.laugh(e.who === 'tima' ? -0.7 : 0.7);
        A.toast(`${name(e.de)} te manda a ${CAST[e.who].name}`);
        break;
      case 'enviado':
        snd.lure(1);
        A.caption(`${CAST[e.who].name} va a por ${name(e.a)}.`);
        break;
      case 'sube':
        snd.riser();
        A.caption('Se ponen más rápidos.');
        break;
      case 'cae':
        if (e.p !== S.yo) {
          snd.scream(e.by || 'bruno');
          A.toast(`${name(e.p)} ha caído`);
        }
        break;
      case 'no':
        snd.denied();
        A.caption(e.txt);
        break;
      case 'ocupada':
        snd.denied();
        A.caption('Esa puerta ya está ocupada.');
        break;
      case 'visto':
        snd.sting();
        W.fx.stat = 1;
        A.caption('Te han visto con la luz.');
        break;
      case 'fuera':
        if (V?.rol === 'muneco') {
          snd.steps(0, 4, 0.7);
          A.caption('Te han echado. Vuelves al escenario.');
        }
        break;
      case 'arrastrado':
        snd.lure(1);
        A.caption(`El señuelo te arrastra a: ${RN[e.room]}.`);
        break;
      case 'poder':
        snd.sting();
        snd.laugh(0);
        break;
      case 'mueve':
        if (e.p === S.yo) {
          snd.steps(0, 3, 0.7);
          W.fx.stat = 0.9;
        }
        break;
      case 'blackout':
        if (V?.rol === 'muneco' || V?.gen) {
          snd.powerDown();
          A.caption('Se ha ido la luz.');
        }
        break;
      case 'hour':
        if (!game) {
          snd.hour();
        }
        break;
      case 'door':
        if (V?.rol === 'muneco') snd.door(e.side, e.closed);
        break;
      case 'move':
      case 'bang':
        if (!game && V?.gen) snd.steps(e.to === 'DL' || e.from === 'DL' ? -0.8 : 0.8, 4, 0.6, 0.42, { who: e.who });
        break;
      case 'bicho':
        snd.steps({ hallL: -0.5, cornerL: -0.8, reef: -0.7, hallR: 0.6, kitchen: 0.7 }[e.r] || 0, 3, 0.5, 0.42, { who: V?.k });
        break;
      case 'cerca':
        snd.sting();
        snd.heart(1);
        snd.vibra?.();
        A.caption('Algo ha entrado en la sala.');
        break;
      case 'anda':
        snd.steps(0, 3, 0.6);
        W.fx.stat = 0.5;
        break;
      case 'llega':
        W.fx.stat = 0.8;
        break;
      case 'ruido':
        snd.knock(0.4);
        A.caption(`Ruido en: ${RN[e.r]}.`);
        break;
      case 'chispa':
        snd.glitch();
        A.caption(`Una chispa lo atrae a: ${RN[e.r]}.`);
        break;
      case 'esconde':
        snd.creak();
        break;
      case 'vuelve':
        snd.steps(0, 2, 0.5);
        break;
      case 'pillado':
        if (S.juego === 'mantenimiento') {
          snd.scream(V.k);
          A.caption(`Han pillado a ${name(e.p)}.`);
        }
        break;
      default:
    }
  };
  M.frame = (dt) => {
    if (!M.on || scared) return;
    if (mundo && fase === 'juego') {
      mundo.frame(dt);
      if (mundo?.V) return 'mundo';
    }
    if (vitrina && fase === 'sala') {
      vitrina.frame(dt);
      return 'mundo';
    }
    const W = A.world();
    // Cada juego de oficina tiene su propia luz, para que no parezcan el mismo
    W.tono = (fase === 'juego' && TONO[S?.juego]) || null;
    if (panel?.frame) panel.frame(dt);
    const b = fase === 'juego' && panel?.bg;
    if (typeof b === 'function' && V) b(W, dt);
    else if (b === 'office' && !game) W.setView('office');
  };
  M.key = (e, k) => {
    if (!M.on) return false;
    if (['INPUT', 'SELECT'].includes(e.target.tagName)) return true;
    if (k === 'escape') {
      M.menu();
      return true;
    }
    if (k === 'm' && S) {
      if (!e.repeat) vz.pulsa();
      return true;
    }
    if (fase !== 'juego') return false;
    if (mundo) {
      if (mundo.hud.tecla(traduceMun(A.save.munT, k), true, e.repeat)) e.preventDefault();
      return true;
    }
    if (k >= '1' && k <= '6' && e.shiftKey) return false;
    if (!panel) return false;
    const f = panel.key2?.[k] || panel.down?.[k];
    if (f) {
      e.preventDefault();
      if (!e.repeat) f();
      return true;
    }
    return false;
  };
  M.keyup = (k) => {
    mundo?.hud.tecla(traduceMun(A.save.munT, k), false);
    panel?.upk?.[k]?.();
  };
  M.blur = () => {
    mundo?.hud.suelta();
    panel?.blur?.();
  };
  if (A.test)
    M.dbg = {
      vz,
      get S() {
        return S;
      },
      get V() {
        return V;
      },
      get mundo() {
        return mundo;
      },
      get game() {
        return game;
      },
      get fase() {
        return fase;
      },
      get panel() {
        return panel?.key;
      },
      get lat() {
        return lat;
      },
      send,
      act,
      corta() {
        ws?.close();
      },
    };
  return M;
}
