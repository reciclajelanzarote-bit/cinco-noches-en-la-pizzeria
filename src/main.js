import { esNavidad, modoNavidad, NAV_CLAVE } from './fecha.js';
import { nieva, tocaMenu } from './nieve.js';
import './roto.js';
import { gente } from './visitas.js';
import { Night2, modo } from './engine2.js';
import { ADJACENT, CAMS, CAST, KINDS, HOURS, HEAT_MAX, FIX_TIME, LURE_COOLDOWN, POCA_CUERDA } from './engine.js';
import { World, JUMP } from './world.js';
import { Sound } from './audio.js';
import { historia, FINALES } from './recuerdos.js';
import { instala } from './instala.js';
import { guia } from './guia.js';
import { mando } from './mando.js';
import { Local } from './turno/local.js';
import { oreja } from './turno/oreja.js';
import { colores } from './red/sala.js';
import { PIE_T, PIE_N, pieOk, traduce, MUN_T, MUN_N, munOk } from './turno/teclas.js';
import { CAPITULOS, RECUERDOS } from './turno/relato.js';
import { TAQUILLA, ofrece } from './turno/taquilla.js';
import { MANIAS } from './turno/memoria.js';
import { CINTAS, cartucho, RECUERDOS as NOCHES_REC } from './cartucho.js';
import { Cuento, voces } from './turno/historia.js';
import { CALLS as LLAMADAS, CALLS_PIE, PIE, WHY_PIE, TIP_PIE, BIO, HOW, HOW_OTROS, WHY, TIP, MEDALS, END, NOTES } from './story.js';
const CALLS = { ...LLAMADAS, ...CALLS_PIE };

const $ = (id) => document.getElementById(id);
const coarse = matchMedia('(pointer:coarse)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- partida guardada ----------
const KEY = 'noche_sistema_v2',
  OLD = 'noche_sistema_3d_v1';
const TECLAS = { dL: 'a', dR: 'd', lL: 'q', lR: 'e', lure: 's', fix: 'r', plano: 't' },
  FIJAS = ' cpm123456789'; // las que se pueden cambiar y las que no se pueden usar
const teclasOk = (t) => {
  const v = Object.keys(TECLAS).map((k) => t?.[k]);
  return v.every((x) => typeof x === 'string' && /^[a-zñ0-9]$/.test(x) && !FIJAS.includes(x)) && new Set(v).size === v.length;
};
const fresh = () => ({
  volume: 0.7,
  bright: 1,
  sens: 1,
  inv: false,
  fov: 72,
  dal: false,
  muted: false,
  quality: 'auto',
  captions: true,
  lado: false, // que los subtítulos digan de dónde viene cada ruido
  vVoz: 1,
  vFx: 1,
  vAmb: 1,
  gore: true,
  oye: true,
  // en móviles el micrófono solo se abre si se pide: abrirlo corta la voz de una llamada (WhatsApp, teléfono)
  oyeMovil: false,
  modo: 'libre',
  reduced: matchMedia('(prefers-reduced-motion:reduce)').matches,
  fps: false,
  guia: false,
  lecc: [], // peligros que ya ha aprendido a parar
  grande: false,
  dif: 'normal',
  teclas: { ...TECLAS },
  pieT: { ...PIE_T },
  munT: { ...MUN_T },
  unlocked: 1,
  beaten: [],
  custom: { bruno: 4, tima: 4, otto: 4, tiko: 4, quinto: 4 },
  medals: [],
  endings: [],
  pie: [], // noches superadas en modo libre
  sabe: [], // lo que los muñecos recuerdan de la última noche a pie
  mejoras: [], // lo que has cogido de la taquilla
  cintas: [], // juegos antiguos ya vistos, uno por muñeco
  recuerdos: [], // juegos de la historia ya completados
  sustos: [], // sustos vistos en Extras
  historia: { hechos: [], paso: {}, hitos: {}, notas: [], finales: [], cierres: [] },
  deaths: 0,
  wins: 0,
  nombre: '',
  voz: 1,
  micro: '',
});
function clean(s) {
  const d = fresh(),
    num = (v, a, b, f) => (typeof v === 'number' && Number.isFinite(v) ? clamp(v, a, b) : f),
    arr = (v, ok) => (Array.isArray(v) ? [...new Set(v.filter(ok))] : []);
  if (!s || typeof s !== 'object') return d;
  const o = {
    volume: num(s.volume, 0, 1, d.volume),
    bright: num(s.bright, 0.7, 1.8, 1),
    sens: num(s.sens, 0.3, 2.5, 1),
    fov: num(s.fov, 60, 95, 72),
    unlocked: Math.round(num(s.unlocked, 1, 6, 1)),
    deaths: Math.round(num(s.deaths, 0, 1e6, 0)),
    wins: Math.round(num(s.wins, 0, 1e6, 0)),
    dif: ['ayuda', 'normal', 'experto'].includes(s.dif) ? s.dif : 'normal',
    quality: ['auto', '0', '1', '2'].includes(s.quality) ? s.quality : 'auto',
    modo: s.modo === 'normal' ? 'normal' : 'libre',
    custom: {},
    beaten: arr(s.beaten, (n) => Number.isInteger(n) && n >= 1 && n <= 6),
    medals: arr(s.medals, (m) => m in MEDALS),
    endings: arr(s.endings, (e) => e === 'off' || e === 'stay'),
    pie: arr(s.pie, (n) => Number.isInteger(n) && n >= 1 && n <= 6),
    mejoras: arr(s.mejoras, (k) => typeof k === 'string' && Object.hasOwn(TAQUILLA, k)),
    sabe: arr(s.sabe, (k) => typeof k === 'string' && Object.hasOwn(MANIAS, k)).slice(0, 1),
    lecc: arr(s.lecc, (k) => /^(entrada|conducto|tiburon|trasto|cuerda|pingo|risco|chispa|risa|horno|desconfia|nofia)$/.test(k)),
    cintas: arr(s.cintas, (k) => typeof k === 'string' && Object.hasOwn(CINTAS, k)),
    recuerdos: arr(s.recuerdos, (k) => /^r[1-6]$/.test(k)),
    sustos: arr(s.sustos, (v) => /^(bruno|tima|otto|tiko|risco|viejo_(bruno|tima|otto|tiko))[01]$/.test(v)),
    historia: {
      hechos: arr(s.historia?.hechos, (n) => n >= 1 && n <= CAPITULOS.length && Number.isInteger(n)),
      paso: Object.fromEntries(
        CAPITULOS.map((c, i) => [i + 1, Math.round(num(s.historia?.paso?.[i + 1], 0, c.pasos.length - 1, 0))]).filter((q) => q[1]),
      ),
      hitos: Object.fromEntries(
        CAPITULOS.map((c, i) => [i + 1, arr(s.historia?.hitos?.[i + 1], (h) => ['quemar', 'conectar', 'contesto'].includes(h))]),
      ),
      notas: arr(s.historia?.notas, (n) => /^[1-5]_[0-2]$/.test(n)),
      finales: arr(s.historia?.finales, (f) => f === 'quemar' || f === 'conectar'),
      cierres: arr(s.historia?.cierres, (n) => [1, 2, 3, 4].includes(n)), // los cuatro finales de los recuerdos de Tomás
    },
    nombre: typeof s.nombre === 'string' ? s.nombre.slice(0, 12) : '',
    voz: num(s.voz, 0, 1, 1),
    micro: typeof s.micro === 'string' ? s.micro.slice(0, 200) : '',
  };
  // a quien guardó sus teclas antes de poder asomarse no se le pierden: a lo nuevo le toca una letra libre
  const pt = { ...(s.pieT || {}) };
  for (const k in PIE_T) pt[k] ??= [...(PIE_T[k] + 'zxqrtyvbn')].find((l) => !Object.values(pt).includes(l));
  o.pieT = pieOk(pt) ? Object.fromEntries(Object.keys(PIE_T).map((k) => [k, pt[k]])) : { ...PIE_T };
  o.munT = munOk(s.munT) ? Object.fromEntries(Object.keys(MUN_T).map((k) => [k, s.munT[k]])) : { ...MUN_T };
  o.teclas = teclasOk(s.teclas) ? Object.fromEntries(Object.keys(TECLAS).map((k) => [k, s.teclas[k]])) : { ...TECLAS };
  for (const k of ['vVoz', 'vFx', 'vAmb']) o[k] = num(s[k], 0, 1, 1);
  for (const k of ['muted', 'captions', 'lado', 'gore', 'oye', 'oyeMovil', 'reduced', 'fps', 'guia', 'grande', 'inv', 'dal'])
    o[k] = typeof s[k] === 'boolean' ? s[k] : d[k];
  for (const k of [...KINDS, 'viejo', 'risco', 'tib', 'trasto']) o.custom[k] = Math.round(num(s.custom?.[k], 0, 20, 4));
  return o;
}
function load() {
  try {
    const v = localStorage.getItem(KEY);
    if (v) return clean(JSON.parse(v));
    const o = JSON.parse(localStorage.getItem(OLD) || 'null');
    if (o) {
      // continuidad con la versión anterior
      const s = fresh(),
        best = clamp(Math.floor(Number(o.bestNight) || 1), 1, 6);
      s.unlocked = Math.min(5, best);
      for (let i = 1; i < best; i++) s.beaten.push(i);
      if (best > 5) s.unlocked = 6;
      if (typeof o.volume === 'number') s.volume = o.volume;
      s.muted = !!o.muted;
      if (o.blackoutSurvived) s.medals.push('apagon');
      if (best > 1) s.medals.push('primera');
      if (best > 5) s.medals.push('contrato');
      if (typeof o.customAI === 'number') for (const k of KINDS) s.custom[k] = o.customAI;
      return clean(s);
    }
  } catch {
    /* datos corruptos: se empieza de cero */
  }
  return fresh();
}
let save = load();
const persist = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    /* modo privado */
  }
};

// ---------- estado ----------
const snd = new Sound();
let world,
  game = null,
  phase = 'boot',
  paused = false,
  night = 1,
  ready = false,
  speed = 1,
  timer = null,
  last = 0,
  lastSync = '';
const TEST = /\bprueba\b/.test(location.hash);
const later = (fn, ms) => {
  clearTimeout(timer);
  timer = setTimeout(fn, ms);
};

const SCREENS = ['boot', 'menu', 'intro', 'hud', 'turno', 'cams', 'lost', 'won', 'ending', 'extras', 'mp', 'cuentos', 'cuento', 'recuerdo'];
function show(...ids) {
  if (!ids.includes('hud')) {
    $('aviso-x').hidden = $('guia2').hidden = $('plano').hidden = $('pingo-mini').hidden = true;
    avisoX = '';
  }
  for (const s of SCREENS) $(s).hidden = !ids.includes(s);
  $('cap').classList.remove('on');
  if (!ids.includes('hud')) {
    $('aviso-c').hidden = true;
    explica.hidden = true;
  }
}
let kb = false;
addEventListener(
  'keydown',
  () => {
    kb = true;
  },
  true,
);
addEventListener(
  'pointerdown',
  () => {
    kb = false;
  },
  true,
);
const focus = (id) => {
  if (kb) $(id).focus({ preventScroll: true });
};
function open(id, onClose) {
  const d = $(id);
  if (d.open) return;
  d.showModal();
  d.scrollTop = 0;
  d.onclose = onClose || null;
  snd.click();
}
const anyDialog = () => !!document.querySelector('dialog[open]');

const MANDOS = [['o-vvoz', 'vVoz'], ['o-vfx', 'vFx'], ['o-vamb', 'vAmb']];
const mezcla = () => snd.mezcla({ voz: save.vVoz, fx: save.vFx, amb: save.vAmb });
let capT;
function caption(t) {
  if (!save.captions) return;
  const c = $('cap');
  c.textContent = t;
  c.classList.add('on');
  clearTimeout(capT);
  capT = setTimeout(() => c.classList.remove('on'), 2300);
}
let toastT;
const toasts = [];
function toast(t) {
  toasts.push(t);
  if (toasts.length === 1) nextToast();
}
toast.limpia = () => {
  toasts.length = 0;
  clearTimeout(toastT);
  $('toast').classList.remove('on');
};
function nextToast() {
  const e = $('toast');
  if (!toasts.length) return;
  e.textContent = toasts[0];
  e.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => {
    e.classList.remove('on');
    toasts.shift();
    setTimeout(nextToast, 350);
  }, 2600);
}
function medal(id) {
  if (!MEDALS[id] || save.medals.includes(id)) return;
  save.medals.push(id);
  persist();
  snd.medal();
  toast('Logro: ' + MEDALS[id][0]);
}

function applySettings() {
  document.body.classList.toggle('grande', save.grande);
  for (const [k, id] of [
    ['dL', 'b-dL'],
    ['dR', 'b-dR'],
    ['lL', 'b-lL'],
    ['lR', 'b-lR'],
    ['lure', 'b-lure'],
    ['fix', 'b-fix'],
    ['plano', 'b-plano'],
  ]) {
    const e = $(id)?.querySelector('kbd');
    if (e) e.textContent = save.teclas[k].toUpperCase();
  }
  for (const e of document.querySelectorAll('kbd[data-p]')) e.textContent = save.pieT[e.dataset.p].toUpperCase();
  snd.set(save.volume, save.muted);
  world.reduced = save.reduced;
  world.bright = save.bright;
  colores(save.dal);
  world.gore = save.gore;
  if (game) world.stains(night);
  if (!save.gore) world.clearBlood();
  $('fps').hidden = !save.fps;
  if (save.quality !== 'auto') {
    world.movil = false;
    world.setQuality(Number(save.quality));
    return;
  }
  if (!coarse) {
    if (world.quality !== 2) world.setQuality(2);
    return;
  }
  // todo móvil empieza en lo ligero; el que vaya sobrado sube solo (recover), y el modesto ahí se queda
  if (world.movil) return;
  world.movil = true;
  world.setQuality(0);
  world.maxQ = esFlojo() ? 0 : 1;
  world.scale = 0.8;
  world.resize();
}

// poca memoria o un chip gráfico de los sencillos
function esFlojo() {
  if (navigator.deviceMemory && navigator.deviceMemory <= 4) return true;
  const gl = world.r.getContext(),
    x = gl.getExtension('WEBGL_debug_renderer_info'),
    gpu = String((x && gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) || '');
  return /Mali-(G31|G51|G52|G57|G68|T\d)|Adreno[^0-9]*([345]\d\d|6[01]\d)|PowerVR/i.test(gpu);
}

// ---------- menú ----------
function toMenu() {
  quitaTurno();
  if (cap) world.setDecay(0.8);
  cap = 0;
  oido?.quita();
  oido = null;
  curso?.quita();
  curso = null;
  clearTimeout(timer);
  jumpEnd = null;
  screamed = null;
  stopCall();
  game = null;
  phase = 'menu';
  setPause(false);
  snd.cut();
  snd.hush(0.4);
  snd.level('ambient', 0.45);
  snd.acustica('local');
  world.jump && world.endJump();
  world.on = { L: false, R: false };
  world.closed = { L: false, R: false };
  world.powerT = world.power = 1;
  snd.hangUp();
  snd.turn(0);
  world.clearBlood();
  world.stains(1);
  world.isMenu = true;
  world.zoom = 1.12;
  world.setView('stage');
  world.showStage();
  for (const c of Object.values(world.chars)) {
    c.singing = false;
    c.crane = 0;
  }
  Object.assign(world.look, { ty: 0, tp: 0 });
  world.fx.fade = 0;
  world.fx.fadeT = 1;
  $('hud').classList.remove('out');
  const n = save.unlocked,
    done = save.beaten.includes(5);
  $('m-his-s').textContent = save.historia.hechos.length === CAPITULOS.length ? 'completado' : 'cinco recuerdos de Tomás';
  const q = nocheAMedias();
  $('m-sigue').hidden = !q;
  $('m-play').classList.toggle('main', !q);
  if (q) $('m-sigue').textContent = `Seguir la noche ${q.n === 7 ? 'personalizada' : q.n}, ${HOURS[q.g.hour].replace(' AM', '')} de la madrugada`;
  $('m-play').textContent = n === 1 && !save.beaten.length ? 'Empezar la noche 1' : `Jugar la noche ${n}`;
  $('m-nights').replaceChildren(
    ...Array.from({ length: done ? 6 : 5 }, (_, i) => {
      const b = document.createElement('button');
      b.textContent = i + 1;
      b.disabled = i + 1 > save.unlocked;
      b.className = save.beaten.includes(i + 1) ? 'done' : '';
      b.setAttribute('aria-label', `Noche ${i + 1}${b.disabled ? ', bloqueada' : save.beaten.includes(i + 1) ? ', superada' : ''}`);
      b.onclick = () => elige(i + 1);
      return b;
    }),
  );
  if (!TEST || window.__cuenta) gente($('m-gente'));
  show('menu');
  document.body.classList.toggle('navidad', esNavidad());
  if (esNavidad()) nieva($('menu'));
  focus(q ? 'm-sigue' : 'm-play');
}
$('o-fov').oninput = () => ($('o-fovv').textContent = $('o-fov').value);
function options() {
  $('o-vol').value = Math.round(save.volume * 100);
  $('o-volv').textContent = $('o-vol').value;
  $('o-mute').checked = save.muted;
  $('o-nav').value = modoNavidad();
  $('o-bri').value = Math.round(save.bright * 100);
  $('o-sens').value = Math.round(save.sens * 100);
  $('o-inv').checked = save.inv;
  $('o-fov').value = $('o-fovv').textContent = save.fov;
  $('o-dal').checked = save.dal;
  $('o-q').value = save.quality;
  $('o-cap').checked = save.captions;
  $('o-lado').checked = save.lado;
  for (const [k, v] of MANDOS) $(k).value = Math.round(save[v] * 100);
  $('o-red').checked = save.reduced;
  $('o-gore').checked = save.gore;
  $('o-oye').checked = coarse ? save.oyeMovil : save.oye;
  $('o-fps').checked = save.fps;
  $('o-big').checked = save.grande;
  $('o-dif').value = save.dif;
  for (const k in TECLAS) $('k-' + k).value = save.teclas[k].toUpperCase();
  for (const k in PIE_T) $('p-' + k).value = save.pieT[k].toUpperCase();
  for (const k in MUN_T) $('mt-' + k).value = save.munT[k].toUpperCase();
  $('o-merr').hidden = $('o-kerr').hidden = $('o-perr').hidden = true;
  $('o-reset').hidden = phase !== 'menu' || M.on;
  open('d-options', () => {
    save.volume = Number($('o-vol').value) / 100;
    save.muted = $('o-mute').checked;
    save.bright = Number($('o-bri').value) / 100;
    save.sens = Number($('o-sens').value) / 100;
    save.inv = $('o-inv').checked;
    save.fov = Number($('o-fov').value);
    save.dal = $('o-dal').checked;
    colores(save.dal);
    save.quality = $('o-q').value;
    save.captions = $('o-cap').checked;
    save.lado = $('o-lado').checked;
    for (const [k, v] of MANDOS) save[v] = Number($(k).value) / 100;
    mezcla();
    save.reduced = $('o-red').checked;
    save.gore = $('o-gore').checked;
    save[coarse ? 'oyeMovil' : 'oye'] = $('o-oye').checked;
    if (!$('o-oye').checked) {
      oido?.quita();
      oido = null;
      if (L3) L3.oreja = null;
    }
    save.fps = $('o-fps').checked;
    // cambia el decorado entero: se vuelve a cargar
    if ($('o-nav').value !== modoNavidad()) {
      try {
        localStorage.setItem(NAV_CLAVE, $('o-nav').value);
        if (phase === 'menu' && !M.on) setTimeout(() => location.reload(), 60);
      } catch {
        /* sin memoria, se queda como estaba */
      }
    }
    save.grande = $('o-big').checked;
    save.dif = $('o-dif').value;
    const t = leeTeclas();
    if (teclasOk(t)) save.teclas = t;
    const tp = leePie();
    if (pieOk(tp)) save.pieT = tp;
    const tm = leeMun();
    if (munOk(tm)) save.munT = tm;
    persist();
    applySettings();
  });
}
const leeTeclas = () =>
  Object.fromEntries(
    Object.keys(TECLAS).map((k) => [
      k,
      $('k-' + k)
        .value.trim()
        .toLowerCase(),
    ]),
  );
$('pie-tks').innerHTML = Object.keys(PIE_T)
  .map(
    (k) =>
      `<label>${PIE_N[k]}<input id="p-${k}" type="text" maxlength="2" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>`,
  )
  .join('');
const leePie = () =>
  Object.fromEntries(
    Object.keys(PIE_T).map((k) => [
      k,
      $('p-' + k)
        .value.trim()
        .toLowerCase(),
    ]),
  );
for (const k in PIE_T) {
  const e = $('p-' + k);
  e.onfocus = () => e.select();
  e.oninput = () => {
    e.value = e.value.slice(-1).toUpperCase();
    $('o-perr').hidden = pieOk(leePie());
  };
}
$('p-reset').onclick = () => {
  for (const k in PIE_T) $('p-' + k).value = PIE_T[k].toUpperCase();
  $('o-perr').hidden = true;
};
$('mun-tks').innerHTML = Object.keys(MUN_T)
  .map(
    (k) =>
      `<label>${MUN_N[k]}<input id="mt-${k}" type="text" maxlength="2" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>`,
  )
  .join('');
const leeMun = () =>
  Object.fromEntries(
    Object.keys(MUN_T).map((k) => [
      k,
      $('mt-' + k)
        .value.trim()
        .toLowerCase(),
    ]),
  );
for (const k in MUN_T) {
  const e = $('mt-' + k);
  e.onfocus = () => e.select();
  e.oninput = () => {
    e.value = e.value.slice(-1).toUpperCase();
    $('o-merr').hidden = munOk(leeMun());
  };
}
$('mt-reset').onclick = () => {
  for (const k in MUN_T) $('mt-' + k).value = MUN_T[k].toUpperCase();
  $('o-merr').hidden = true;
};
for (const k in TECLAS) {
  const e = $('k-' + k);
  e.onfocus = () => e.select();
  e.oninput = () => {
    e.value = e.value.slice(-1).toUpperCase();
    $('o-kerr').hidden = teclasOk(leeTeclas());
  };
}
$('k-reset').onclick = () => {
  for (const k in TECLAS) $('k-' + k).value = TECLAS[k].toUpperCase();
  $('o-kerr').hidden = true;
};
const plano = () => {
  const on = $('cams').classList.toggle('sinplano');
  $('b-plano').setAttribute('aria-expanded', !on);
  snd.click();
};
$('b-plano').onclick = plano;
$('o-vol').oninput = (e) => {
  $('o-volv').textContent = e.target.value;
  snd.set(e.target.value / 100, $('o-mute').checked);
};
$('o-vol').onchange = () => snd.click();
for (const [k] of MANDOS) $(k).oninput = () => snd.mezcla({ voz: $('o-vvoz').value / 100, fx: $('o-vfx').value / 100, amb: $('o-vamb').value / 100 });
$('o-vvoz').onchange = () => snd.voz('bruno', 0, { g: 0.5 });
$('o-vfx').onchange = () => snd.creak();
$('o-bri').oninput = (e) => {
  world.bright = e.target.value / 100;
};
$('o-mute').onchange = (e) => snd.set($('o-vol').value / 100, e.target.checked);
$('o-reset').onclick = () => open('d-reset');
$('r-yes').onclick = () => {
  const k = save;
  save = fresh();
  for (const p of [
    'volume',
    'bright',
    'sens',
    'muted',
    'quality',
    'captions',
    'lado',
    'vVoz',
    'vFx',
    'vAmb',
    'gore',
    'oye',
    'reduced',
    'fps',
    'grande',
    'dif',
    'teclas',
    'pieT',
    'munT',
  ])
    save[p] = k[p];
  persist();
  $('d-reset').close();
  $('d-options').close();
  toMenu();
  toast('Partida borrada');
};
$('m-options').onclick = options;
$('p-options').onclick = options;
$('m-how').onclick = $('p-how').onclick = () => {
  ficha = 0;
  pintaFicha();
  open('d-how');
};
$('m-play').onclick = () => elige(save.unlocked);
$('m-sigue').onclick = () => {
  retoma = nocheAMedias();
  if (retoma) startNight(retoma.n, true);
};
// cada noche se puede jugar de dos maneras
let elegida = 1;
function elige(n) {
  startNight(n, !(TEST && window.__pie));
}
// Fichas de la ayuda: una cada vez, con su retrato. Las de noches que aún no has visto salen tapadas
const FICHAS = [
  ['bruno', CAST.bruno.name, HOW.bruno, 1],
  ['tima', CAST.tima.name, HOW.tima, 1],
  ['otto', CAST.otto.name, HOW.otto, 1],
  ['tiko', CAST.tiko.name, HOW.tiko, 2],
  ...HOW_OTROS.map(([quien, que], i) => [['trasto', 'viejo_tiko', 'risco', 'viejos', null, null][i], quien, que, [2, 2, 3, 3, 4, 5][i]]),
];
let ficha = 0;
function pintaFicha(d = 0) {
  const L = FICHAS.filter((f) => f[3] <= save.unlocked),
    n = L.length;
  ficha = (ficha + d + n) % n;
  const [cara, quien, que] = L[ficha],
    c = document.createElement('div'),
    t = document.createElement('div');
  c.className = 'ficha';
  if (cara) {
    const im = new Image();
    im.src = `assets/cara_${cara}.webp`;
    im.alt = '';
    c.append(im);
  }
  t.append(nodo('b', quien), nodo('p', que), nodo('small', `${ficha + 1} de ${n}${n < FICHAS.length ? '. Los demás saldrán según avances.' : ''}`));
  c.append(t);
  $('how-cast').replaceChildren(
    Object.assign(boton('‹', () => pintaFicha(-1)), { ariaLabel: 'Ficha anterior', type: 'button' }),
    c,
    Object.assign(boton('›', () => pintaFicha(1)), { ariaLabel: 'Ficha siguiente', type: 'button' }),
  );
}

$('m-custom').onclick = () => {
  $('cu-list').replaceChildren(
    ...[...KINDS, 'viejo', 'risco', 'tib', 'trasto'].map((k) => {
      const l = document.createElement('label');
      l.className = 'row';
      l.innerHTML = `<b></b><input type="range" min="0" max="20" step="1"><output></output>`;
      l.firstChild.textContent = CAST[k]?.name ?? { viejo: 'Los viejos', risco: 'Risco', tib: 'Tiburón viejo', trasto: 'Trasto' }[k];
      const i = l.querySelector('input'),
        o = l.querySelector('output');
      i.dataset.k = k;
      i.value = save.custom[k];
      o.textContent = i.value;
      i.oninput = () => {
        o.textContent = i.value;
      };
      return l;
    }),
  );
  open('d-custom', readCustom);
};
function readCustom() {
  for (const i of $('cu-list').querySelectorAll('input')) save.custom[i.dataset.k] = Number(i.value);
  persist();
}
for (const b of document.querySelectorAll('#d-custom .chip'))
  b.onclick = () => {
    for (const i of $('cu-list').querySelectorAll('input')) {
      i.value = b.dataset.p;
      i.oninput();
    }
    snd.click();
  };
$('cu-go').onclick = () => {
  readCustom();
  $('d-custom').close();
  startNight(7, true);
};

// ---------- extras ----------
const SECS = { munecos: 'Muñecos', sustos: 'Sustos', trofeos: 'Trofeos', llamadas: 'Llamadas', finales: 'Finales' };
const COPA =
  '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 6h20v5h7v5c0 6-4 10-9 11-1 3-3 5-6 6v5h7v5H15v-5h7v-5c-3-1-5-3-6-6-5-1-9-5-9-11v-5h7zm0 9h-3v1c0 3 1 5 3 6zm20 0v7c2-1 3-3 3-6v-1z"/></svg>';
let xk = 'bruno',
  xs = 'munecos',
  oye = null; // llamada o final que está sonando
const boton = (t, fn, c = 'chip') => {
  const b = document.createElement('button');
  b.className = c;
  b.textContent = t;
  b.onclick = fn;
  return b;
};
const nodo = (t, txt, c) => {
  const e = document.createElement(t);
  if (txt != null) e.textContent = txt;
  if (c) e.className = c;
  return e;
};
function calla() {
  if (!oye) return;
  clearTimeout(oye.t);
  oye.b.textContent = 'Escuchar';
  oye.b.setAttribute('aria-pressed', false);
  for (const q of oye.p) q.classList.remove('suena');
  oye = null;
  snd.hangUp();
}
function escucha(b, id, n, p) {
  const era = oye?.b === b;
  calla();
  if (era) return;
  const o = (oye = { b, p, t: 0 });
  b.textContent = 'Parar';
  b.setAttribute('aria-pressed', true);
  if (id.startsWith('fin')) snd.voices(null, 'fin');
  else snd.voices(CALLS, id);
  const va = (i, prueba = 0) => {
    if (oye !== o) return;
    if (i >= n) return calla();
    const d = snd.say(`voz_${id}_${i}`);
    if (!d && prueba < 20) return void (o.t = setTimeout(() => va(i, prueba + 1), 200)); // aún se descarga
    p.forEach((q, j) => q.classList.toggle('suena', i === j));
    o.t = setTimeout(() => va(i + 1), (d || 2) * 1000 + 400);
  };
  va(0);
}
function pista(t, id, L, n = L.length) {
  const d = nodo('div', null, 'ex-pista'),
    p = L.map((x) => nodo('p', x)),
    b = boton('Escuchar', () => escucha(b, id, n, p));
  b.setAttribute('aria-label', 'Escuchar: ' + t);
  const c = nodo('div', null, 'ex-cab');
  c.append(nodo('h4', t), b);
  d.append(c, ...p);
  return d;
}
const cerrada = (t, d) => {
  const e = nodo('div', null, 'ex-pista no');
  e.append(nodo('h4', t), nodo('p', d));
  return e;
};
function extras(k = xk, sec = xs) {
  if (k !== 'quinto' && !world.chars[k]) {
    toast('Aún se está cargando');
    return;
  }
  calla();
  xk = k;
  xs = sec;
  phase = 'extras';
  world.isMenu = true;
  world.zoom = 1.35;
  world.setView('stage');
  // el quinto no está en el escenario: fuera de su ficha, el fondo lo pone Bruno
  world.showOne(k === 'quinto' && sec !== 'munecos' ? 'bruno' : k);
  $('extras').dataset.sec = sec;
  $('extras').classList.toggle('quinto', k === 'quinto' && sec === 'munecos');
  for (const e of document.querySelectorAll('.ex-p')) e.hidden = e.dataset.s !== sec;
  $('ex-secs').replaceChildren(
    ...Object.entries(SECS).map(([id, t]) => {
      const b = boton(
        t,
        () => {
          snd.click();
          extras(xk, id);
          $('ex-secs').querySelector('[aria-pressed=true]').focus();
        },
        '',
      );
      b.dataset.id = id;
      b.setAttribute('aria-pressed', id === sec);
      return b;
    }),
  );
  RELLENA[sec]();
  show('extras');
}
const OTROS = {
  risco: { n: 'Risco', r: 'La hiena rota', b: 'Los niños la desmontaron en un cumpleaños para ver por dónde le salía la risa. Nadie la volvió a montar bien.', h: 'Desde la noche 3. Búscala en las cámaras y alúmbrala un momento: se vuelve a su cuarto. En la entrada la máscara la engaña, pero te muerde las pilas.' },
  trasto: { n: 'Trasto', r: 'El mapache de las pilas', b: 'Recogía las fichas que se caían bajo las mesas. Ahora recoge otra cosa.', h: 'Desde la noche 2. Entra por un conducto: alúmbralo antes de que te robe pilas.' },
  viejos: { n: 'Los viejos', r: 'La primera función', b: 'Los cuatro de antes. Tomás no quiso tirarlos y siguen en Partes y Servicio.', h: 'Desde la noche 3. Si llega uno, máscara.' },
  tiburon: { n: 'El tiburón viejo', r: 'El del pasillo', b: 'De todos, el único que aprendió que debajo de la máscara hay alguien.', h: 'Desde la noche 2. La máscara no sirve: enfócale en la entrada hasta que se vaya.' },
};
// todos los que atacan
const SUSTOS = [...KINDS, 'risco', 'viejo_bruno', 'viejo_tima', 'viejo_otto', 'viejo_tiko'];
const NOMBRE = { risco: 'Risco', viejo_bruno: 'El toro viejo', viejo_tima: 'La cabra vieja', viejo_otto: 'El búho viejo', viejo_tiko: 'El tiburón viejo' };
const RELLENA = {
  munecos() {
    const k = xk,
      q = k === 'quinto' || k in OTROS,
      // el quinto no está en el escenario ni en la oficina: sale su retrato y lo que se sabe de él
      // no se destripa: su ficha aparece al llegar a la noche 5
      todos = [...KINDS, ...Object.keys(OTROS)],
      nombre = (n) => CAST[n]?.name ?? OTROS[n].n;
    $('x-name').textContent = nombre(k);
    $('x-role').textContent = q ? OTROS[k].r : CAST[k].role;
    $('x-bio').textContent = q ? OTROS[k].b : BIO[k];
    $('x-ofi').textContent = q ? OTROS[k].h : HOW[k];
    $('x-pie').textContent = PIE[k];
    $('x-pie').hidden = $('x-pie').previousElementSibling.hidden = true; // aún no hay noche a pie aquí
    $('x-scare').hidden = $('x-tema').hidden = q;
    $('x-tabs').replaceChildren(
      ...todos.map((n) => {
        const b = boton(nombre(n), () => {
          snd.click();
          extras(n);
          $('x-tabs').children[todos.indexOf(n)].focus();
        });
        b.setAttribute('aria-pressed', n === k);
        return b;
      }),
    );
  },
  sustos() {
    $('x-sus').replaceChildren(
      ...SUSTOS.map((k) => {
        const quien = CAST[k]?.name ?? NOMBRE[k];
        const c = nodo('div', null, 'ex-sus'),
          im = nodo('img'),
          f = nodo('div', null, 'chips');
        im.src = `assets/juegos/susto_${k}.webp`;
        im.alt = '';
        im.width = 480;
        im.height = 270;
        for (const [v, t] of ['De golpe', 'Con espera'].entries()) {
          const visto = save.sustos.includes(k + v),
            b = boton(t, () => demo([k + v]));
          b.dataset.v = k + v;
          b.classList.toggle('visto', visto);
          b.setAttribute('aria-label', `${quien}, ${t.toLowerCase()}${visto ? ', visto' : ''}`);
          f.append(b);
        }
        c.append(im, nodo('h4', quien), f);
        return c;
      }),
    );
  },
  trofeos() {
    const T = Object.entries(MEDALS),
      n = save.medals.length;
    $('x-cta').textContent = `${n} de ${T.length}`;
    $('x-bar').style.width = (n / T.length) * 100 + '%';
    $('x-med').replaceChildren(
      ...T.map(([id, [t, d]]) => {
        const li = document.createElement('li'),
          ok = save.medals.includes(id),
          x = nodo('span', ok ? d + '. Conseguido.' : d);
        li.className = ok ? 'ok' : '';
        li.innerHTML = COPA;
        const v = {
          apie: [save.pie.filter((q) => q < 6).length, 5],
          nervios: [save.sustos.length, SUSTOS.length * 2],
          finales: [save.endings.length, 2],
          historia: [save.historia.hechos.length, CAPITULOS.length],
          cierres: [save.historia.cierres.length, 4],
          recuerdos: [save.historia.notas.length, RECUERDOS],
        }[id];
        if (v && !ok) x.textContent += ` (${v[0]} de ${v[1]})`;
        li.append(nodo('b', t), x);
        return li;
      }),
    );
    $('x-rec').textContent = `Noches superadas: ${save.wins}. Veces que te han cogido: ${save.deaths}.`;
  },
  recuerdos() {
    $('x-recu').replaceChildren(
      ...Object.entries(NOCHES_REC).map(([r, c], i) =>
        save.beaten.includes(i + 1)
          ? boton(`Noche ${i + 1} · ${c.ano} · ${c.titulo}${save.recuerdos.includes(r) ? ' · recuperado' : ''}`, () => recuerdo(r, 'extras', () => extras(xk, 'recuerdos')))
          : cerrada(`Noche ${i + 1}`, `Supera la noche ${i + 1} para abrirlo.`),
      ),
    );
  },
  llamadas() {
    $('x-lla-s').textContent = 'Se abren al llegar a cada noche.';
    const L = [];
    for (let n = 1; n <= 6; n++) {
      if (n > save.unlocked) {
        L.push(cerrada(`Noche ${n}`, 'Todavía no has llegado.'));
        continue;
      }
      if (CALLS[n]) L.push(pista(`Noche ${n}`, String(n), CALLS[n]));
    }
    $('x-lla').replaceChildren(...L);
  },
  finales() {
    $('x-fin').replaceChildren(
      ...[
        ['off', 'Apagar el Sistema'],
        ['stay', 'Firmar el contrato'],
      ].map(([k, t], i) =>
        save.endings.includes(k)
          ? pista(t, 'fin_' + k, END[k], 1)
          : cerrada('Final ' + (i + 1), 'Supera la noche 5 y elige para descubrirlo.'),
      ),
      ...FINALES.map((f, i) => {
        if (!save.historia.cierres.includes(i + 1)) return cerrada(`Historia, final ${i + 1}`, 'Termina el modo historia: depende de cuántos niños salgan y de lo que hagas con la llave.');
        const e = nodo('div', null, 'ex-pista');
        e.append(nodo('h4', `Historia: ${f.t}`), nodo('p', f.rotulos.map((r) => r[1]).join(' ')));
        return e;
      }),
    );
  },
};
$('m-extras').onclick = () => {
  snd.click();
  extras('bruno', 'munecos');
};
$('x-back').onclick = () => {
  calla();
  snd.click();
  toMenu();
};
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && phase === 'extras' && !anyDialog()) $('x-back').click();
});
// enseña uno o varios sustos y vuelve al mismo sitio; v es el muñeco y 0 (de golpe) o 1 (con espera)
function demo(L) {
  const foco = document.activeElement?.id || document.activeElement?.dataset.v,
    sec = xs,
    antes = xk;
  calla();
  phase = 'demo';
  show();
  world.isMenu = false;
  world.zoom = 1;
  const va = (i) => {
    const v = L[i];
    scare(
      v.slice(0, -1),
      () => {
        world.endJump();
        if (!save.sustos.includes(v)) {
          save.sustos.push(v);
          persist();
        }
        if (i + 1 < L.length) return va(i + 1);
        world.fx.fadeT = 1;
        snd.level('ambient', 0.45);
        extras(antes, sec);
        if (save.sustos.length >= SUSTOS.length * 2) medal('nervios');
        (document.getElementById(foco) || document.querySelector(`[data-v="${foco}"]`))?.focus();
      },
      v.at(-1) === '1' ? 0 : 1,
    );
  };
  va(0);
}
const OCHO = KINDS.flatMap((k) => [k + 0, k + 1]);
$('x-scare').onclick = () => demo([xk + any([0, 1])]);
$('x-azar').onclick = () => demo([any(OCHO)]);
$('x-todos').onclick = () => demo([...OCHO].sort(() => Math.random() - 0.5));
$('x-tema').onclick = () => {
  snd.hush(0.05);
  snd.play('tema_' + xk, { g: 0.8 });
};
// El susto va por el tiempo del juego, no por el reloj: en un aparato lento no se corta.
let jumpEnd = null,
  screamed = null;
function scare(k, end, variante) {
  snd.hush(0.02);
  snd.cut(0.01);
  snd.tone({ f: 90, to: 25, d: 0.3, g: 0.5 });
  screamed = k;
  jumpEnd = end;
  world.jumpscare(k, variante);
}
function stepScare() {
  const J = world.jump;
  if (!J) return;
  if (screamed && J.t >= J.pre) {
    snd.turn(0);
    snd.scream(screamed);
    vib([250, 40, 400]);
    screamed = null;
  }
  if (J.zumba) {
    J.zumba = false;
    if (!J.zum) snd.play('descarga', { g: 0.9 });
    J.zum = true;
  }
  if (J.t >= J.pre + JUMP && jumpEnd) {
    const f = jumpEnd;
    jumpEnd = null;
    f();
  }
}

// ---------- noche ----------
let clasica = false, // sentado en la oficina, como al principio, o a pie por todo el local
  L3 = null,
  oido = null; // el micrófono, si la persona deja
function quitaTurno() {
  if (!L3) return;
  $('hud').insertBefore($('phone'), $('guia'));
  L3.quita();
  L3 = null;
}
async function startNight(n, sentado) {
  clasica = sentado;
  if (n === 6 && !save.endings.length && save.beaten.includes(5)) {
    show();
    return ending();
  } // cerró la página sin elegir final
  if (phase === 'intro' || phase === 'play') return;
  snd.start();
  snd.ensureLoops();
  snd.click();
  clearTimeout(timer);
  night = n;
  phase = 'intro';
  snd.hush(0.2);
  snd.cut();
  if (coarse && document.documentElement.requestFullscreen && !document.fullscreenElement)
    document.documentElement
      .requestFullscreen({ navigationUI: 'hide' })
      .then(() => screen.orientation?.lock?.('landscape'))
      .catch(() => {});
  $('intro-hour').textContent = '12:00 AM';
  $('intro-night').textContent = n === 7 ? 'Turno a medida' : `Noche ${n}`;
  show('intro');
  snd.glitch();
  if (!ready) {
    $('intro-hour').textContent = 'Preparando las salas…';
    await loading;
    $('intro-hour').textContent = '12:00 AM';
  }
  // a pie, los muñecos oyen la voz de verdad; sin permiso se juega igual
  if (!clasica && (coarse ? save.oyeMovil : save.oye) && !oido && navigator.mediaDevices?.getUserMedia && (!TEST || window.__oye)) {
    $('intro-mic').hidden = false;
    try {
      oido = await oreja(snd, save.micro);
    } catch {
      toast('Sin micrófono: solo oirán tus pasos');
    }
    $('intro-mic').hidden = true;
    if (phase !== 'intro') return;
  }
  if (n === 1 && (!TEST || window.__prologo) && !(await prologo())) return;
  later(beginNight, TEST ? 150 : 2300);
}
// antes de la primera noche se cuenta qué pasó; un toque lo salta
async function prologo() {
  const h = $('intro-night'),
    lineas = CALLS.pro;
  let salta = false;
  const toca = () => (salta = true);
  $('intro').addEventListener('click', toca);
  addEventListener('keydown', toca);
  h.classList.add('pro');
  $('intro-hour').textContent = 'Toca para saltar';
  snd.voices(CALLS, 'pro');
  const pausa = (s) =>
    new Promise((ok) => {
      const fin = performance.now() + s * 1000,
        mira = () => (salta || phase !== 'intro' || performance.now() > fin ? ok() : setTimeout(mira, 80));
      mira();
    });
  await pausa(0.9);
  for (let i = 0; i < lineas.length && !salta && phase === 'intro'; i++) {
    h.textContent = lineas[i];
    const d = snd.say(`voz_pro_${i}`);
    await pausa(d ? d + 0.7 : 3.2);
  }
  snd.hangUp();
  $('intro').removeEventListener('click', toca);
  removeEventListener('keydown', toca);
  h.classList.remove('pro');
  $('intro-hour').textContent = '12:00 AM';
  h.textContent = 'Noche 1';
  return phase === 'intro';
}
function beginTurno() {
  quitaTurno();
  game = null;
  phase = 'turno';
  world.jump && world.endJump();
  world.isMenu = false;
  world.power = world.powerT = 1;
  world.clearBlood();
  world.setDecay(Math.min(1, 0.55 + night * 0.09));
  for (const c of Object.values(world.chars)) c.singing = false;
  show('turno');
  snd.level('ambient', 0.42);
  L3 = new Local({
    world,
    snd,
    save,
    night,
    levels: night === 7 ? save.custom : null,
    tactil: coarse,
    el: $('turno'),
    lienzo: $('view'),
    caption,
    toast,
    vib: (p) => vib(p),
    seed: window.__semilla,
    sabe: save.sabe,
    pausa: () => pause(),
    hora(h) {
      caption(`Son las ${HOURS[h].replace(' AM', '')}`);
      if (h === 2 && !call) startCall(true);
    },
    pierde(k, hora, esc) {
      quitaTurno();
      stopCall();
      save.deaths++;
      persist();
      finNoche(
        k,
        `${esc ? 'Te sacaron del escondite.' : WHY_PIE[k]} Eran las ${HOURS[hora].replace(' AM', '')}.`,
        esc ? TIP_PIE.esc : TIP_PIE[k],
      );
    },
    gana(T) {
      quitaTurno();
      win(T);
    },
  });
  L3.oreja = oido;
  $('turno').append($('phone'));
  L3.captura();
  startCall();
  checkRotate();
  if (document.hidden && !paused) pause();
}
// ---------- modo historia ----------
let cap = 0; // capítulo en marcha
const abierto = (n) => n === 1 || save.historia.hechos.includes(n - 1) || save.historia.hechos.includes(n);
function cuentos() {
  phase = 'cuentos';
  cap = 0;
  const H = save.historia;
  $('cu-s').textContent = `Cinco capítulos, treinta años y una pizzería. Papeles encontrados: ${H.notas.length} de ${RECUERDOS}.`;
  $('cu-l').replaceChildren(
    ...CAPITULOS.map((c, i) => {
      const n = i + 1,
        li = document.createElement('li'),
        b = document.createElement('button'),
        si = abierto(n),
        hecho = H.hechos.includes(n),
        no = H.notas.filter((q) => q.startsWith(n + '_')).length;
      b.disabled = !si;
      b.className = hecho ? 'ok' : '';
      b.append(nodo('b', c.ano), nodo('strong', si ? c.t : 'Cerrado'));
      b.append(
        nodo(
          'span',
          !si
            ? `Termina ${CAPITULOS[i - 1].ano} para abrirlo.`
            : `${H.paso[n] ? 'A medias. ' : hecho ? 'Terminado. ' : ''}Papeles: ${no} de ${c.notas.length}.`,
        ),
      );
      b.onclick = () => {
        snd.click();
        entradilla(n);
      };
      li.append(b);
      return li;
    }),
  );
  show('cuentos');
  if (kb) $('cu-l').querySelector('button:not([disabled])').focus();
}
function carta(ano, t, eres, L, acts) {
  $('cc-ano').textContent = ano;
  $('cc-t').textContent = t;
  $('cc-eres').textContent = eres;
  story(L, 'cc-x');
  $('cc-a').replaceChildren(...acts);
  show('cuento');
  $('cc-a').firstChild.focus({ preventScroll: true });
}
function entradilla(n) {
  phase = 'cuento';
  const c = CAPITULOS[n - 1],
    p = save.historia.paso[n];
  snd.hush(0.4);
  snd.level('ambient', 0.25);
  snd.trae(voces(n));
  carta(c.ano, c.t, c.eres, c.intro, [
    act(p ? 'Seguir donde lo dejaste' : 'Empezar', () => empieza(n, p || 0), true),
    ...(p ? [act('Desde el principio', () => empieza(n, 0))] : []),
    act('Volver', cuentos),
  ]);
}
async function empieza(n, desde) {
  phase = 'cuento';
  if (coarse && document.documentElement.requestFullscreen && !document.fullscreenElement)
    document.documentElement
      .requestFullscreen({ navigationUI: 'hide' })
      .then(() => screen.orientation?.lock?.('landscape'))
      .catch(() => {});
  if (!ready) {
    $('cc-a').replaceChildren(nodo('p', 'Preparando las salas…'));
    await loading;
    if (phase !== 'cuento') return;
  }
  const C = CAPITULOS[n - 1],
    H = save.historia;
  quitaTurno();
  game = null;
  cap = n;
  night = 1;
  phase = 'turno';
  world.jump && world.endJump();
  world.isMenu = false;
  world.power = world.powerT = 1;
  world.clearBlood();
  world.setDecay(C.decay);
  for (const c of Object.values(world.chars)) c.singing = false;
  show('turno');
  snd.level('ambient', C.peligro ? 0.42 : n === 1 ? 0.06 : 0.3);
  L3 = new Cuento({
    world,
    snd,
    save,
    night: 1,
    cap: n,
    desde,
    notas: H.notas,
    hitos: desde ? H.hitos?.[n] : [],
    tactil: coarse,
    el: $('turno'),
    lienzo: $('view'),
    caption,
    toast,
    vib: (p) => vib(p),
    seed: window.__semilla,
    pausa: () => pause(),
    hora() {},
    alPaso(i, hitos) {
      (H.hitos ||= {})[n] = hitos;
      if (i) H.paso[n] = i;
      else delete H.paso[n];
      persist();
    },
    alLeer(id) {
      if (H.notas.includes(id)) return;
      H.notas.push(id);
      persist();
      if (H.notas.length === RECUERDOS) medal('recuerdos');
    },
    pierde(k, hora, esc) {
      const i = L3.T.i;
      quitaTurno();
      snd.hangUp();
      save.deaths++;
      persist();
      phase = 'cuento';
      snd.glitch();
      carta(
        C.ano,
        'Te ha encontrado',
        '',
        [
          esc ? 'Te sacó del escondite.' : (WHY_PIE[k] ?? 'Anselmo te vio antes que tú a él.'),
          esc
            ? TIP_PIE.esc
            : (TIP_PIE[k] ?? 'Ve y oye bien, pero arrastra una pierna: escucha sus pasos, agáchate y apaga la linterna si pasa cerca.'),
        ],
        [act('Seguir desde aquí', () => empieza(n, i), true), act('Volver a los capítulos', cuentos)],
      );
    },
    gana(T) {
      quitaTurno();
      snd.hangUp();
      snd.hush(1);
      phase = 'cuento';
      delete H.paso[n];
      if (!H.hechos.includes(n)) H.hechos.push(n);
      if (T.elige && !H.finales.includes(T.elige)) H.finales.push(T.elige);
      persist();
      const ultimo = n === CAPITULOS.length;
      carta(
        C.ano,
        C.t,
        '',
        ultimo ? C.fin[T.elige || 'quemar'] : [...(C.sino?.contesto.slice(...(T.hitos.has('contesto') ? [0, 1] : [1])) || []), ...C.fin],
        [
          ultimo ? act('Empezar la noche 1', () => elige(1), true) : act(`Seguir: ${CAPITULOS[n].ano}`, () => entradilla(n + 1), true),
          act('Volver a los capítulos', cuentos),
        ],
      );
      if (ultimo) medal('historia');
    },
  });
  L3.captura();
  checkRotate();
  if (document.hidden && !paused) pause();
}
// ---------- modo historia: los recuerdos de Tomás ----------
let recuerdos = null;
const saleHistoria = () => {
  world.plano = null;
  recuerdos = null;
  snd.hangUp();
  toMenu();
};
$('m-historia').onclick = () => {
  snd.click();
  snd.start();
  snd.voices(CALLS, 'r1');
  phase = 'recuerdo';
  world.isMenu = false;
  world.zoom = 1;
  Object.assign(world.look, { ty: 0, tp: 0 });
  show('recuerdo');
  recuerdos = historia({
    world,
    capa: $('recuerdo'),
    hechos: () => save.historia.hechos,
    click: () => snd.click(),
    crujido: () => snd.creak(),
    nota: (n, f = 1) => snd.cajita(n * 2, 0.16 * f),
    paso: (x) => snd.steps(Math.max(-0.8, Math.min(0.8, x * 0.6)), 1, 0.7, 0.3),
    grito: (k) => snd.scream(k),
    voz: (n, k) => snd.say(`voz_r${n}_${k}`),
    susto: () => snd.sting(),
    salir: saleHistoria,
    calla: (si) => snd.hold(si),
    finales: () => save.historia.cierres,
    final: (n) => {
      if (!save.historia.cierres.includes(n)) save.historia.cierres.push(n);
      persist();
      medal('memoria');
      if (save.historia.cierres.length === 4) medal('cierres');
    },
    elegir: (n) => {
      const id = 'r' + n;
      snd.voices(CALLS, id);
      snd.voices(CALLS, 'r' + Math.min(6, n + 1));
      setTimeout(() => phase === 'recuerdo' && snd.say(`voz_${id}_0`), 900);
    },
    acabado: (n) => {
      if (!save.historia.hechos.includes(n)) save.historia.hechos.push(n);
      persist();
    },
  });
};
$('cu-back').onclick = () => {
  snd.click();
  toMenu();
};
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || anyDialog()) return;
  if (phase === 'cuentos') $('cu-back').click();
  else if (phase === 'recuerdo') recuerdos?.pausa();
});
// la noche se va guardando: si el móvil cierra la página o pierde los gráficos, se sigue por donde iba
const SIGUE = KEY + '_sigue',
  NO = ['rng', 'events', 'result', 'acc', 'winding'];
function guardaNoche() {
  if (!game || game.result || phase !== 'play' || M.on) return;
  const g = {};
  for (const k of Object.keys(game)) if (!NO.includes(k)) g[k] = game[k];
  try {
    localStorage.setItem(SIGUE, JSON.stringify({ n: night, dif: save.dif, t: Date.now(), g }, (k, v) => (v === Infinity ? '∞' : v)));
  } catch {
    /* sin sitio: se pierde solo esta ayuda */
  }
}
const olvidaNoche = () => localStorage.removeItem(SIGUE);
function nocheAMedias() {
  try {
    const q = JSON.parse(localStorage.getItem(SIGUE), (k, v) => (v === '∞' ? Infinity : v));
    return q && q.g && q.n >= 1 && q.n <= 7 && q.n <= Math.max(7, save.unlocked) && q.dif === save.dif && Date.now() - q.t < 432e5 && q.g.time > 15 ? q : null;
  } catch {
    return null;
  }
}
let retoma = null;
function beginNight() {
  clasica = true; // Pizza Cometa aún no tiene noche a pie: se juega desde la oficina
  const md = modo(night, save.dif);
  game = new Night2({ night, levels: night === 7 ? save.custom : md.levels, drain: md.drain, margen: md.margen, ...(night === 7 ? { viejo: save.custom.viejo, risco: save.custom.risco, tib: save.custom.tib, trasto: save.custom.trasto } : {}) });
  if (retoma) {
    Object.assign(game, retoma.g, { camOpen: false, mask: false, light: { L: false, R: false, F: false, C: false } });
    // al volver nadie ataca de golpe
    for (const c of Object.values(game.c)) c.wait = Math.max(c.wait || 0, 6);
    for (const k of ['tib', 'trasto']) if (game[k]) game[k].wait = Math.max(game[k].wait, 6);
    retoma = null;
  } else olvidaNoche();
  phase = 'play';
  raro = null;
  world.jump && world.endJump();
  world.isMenu = false;
  world.zoom = 1;
  world.on = { L: false, R: false };
  world.closed = { L: false, R: false };
  world.lights = { L: 0, R: 0, F: 0, C: 0 };
  world.doors = { L: 0, R: 0 };
  world.power = world.powerT = 1;
  Object.assign(world.look, { yaw: 0, pitch: 0, ty: 0, tp: 0 });
  world.fx.fade = 0;
  world.fx.fadeT = 1;
  world.oscuro = true;
  world.setView('office');
  hud = {};
  lastSync = '';
  fright = night === 1 ? 45 : 24;
  risen.clear();
  revealed.clear();
  fakeDone = false;
  acto = null;
  world.clearBlood();
  world.stains(night);
  world?.setDecay(Math.min(1, 0.45 + night * 0.1));
  $('hud').classList.remove('out');
  for (const c of Object.values(world.chars)) c.singing = false;
  show('hud');
  snd.level('ambient', 0.5);
  snd.level('fan', 0.09);
  nextAmb = 9;
  beat = 0;
  curso?.quita();
  curso = null;
  paso = night === 1 && !save.guia && !TEST ? 0 : -1;
  leccion = null;
  pintaGuia();
  avisoX = '';
  if (window.__guia) // la guía del primer juego habla de puertas: fuera hasta escribir la nueva
    curso = guia({
      click: () => snd.click(),
      fin: (ok) => {
        curso = null;
        save.guia = true;
        persist();
        if (!game) return;
        if (game.camOpen) monitor(false);
        game.power = 100;
        game.lureCd = 0;
        game.lures = 0;
        if (ok) {
          snd.medal();
          caption('Eso es todo. Aguanta hasta las 6.');
        }
      },
    });
  else startCall();
  world.note(NOTES[night === 6 && save.endings.at(-1) === 'stay' ? '6b' : night] || NOTES[1]);
  checkRotate();
  if (document.hidden && !paused) pause();
}
// llamada de Marga
let curso = null,
  call = null;
function startCall(mitad) {
  stopCall();
  const id =
      !mitad && L3 && !game?.toggleMask && CALLS['t' + night] ? 't' + night : mitad ? night + 'm' : night === 6 && save.endings.at(-1) === 'stay' ? '6b' : night,
    lines = CALLS[id];
  if (!lines) return;
  call = { id, lines, i: 0, c: 0, hold: 0, wait: 2.2 };
  snd.voices(CALLS, id);
}
function stopCall() {
  call = null;
  snd.hangUp();
  $('phone').hidden = true;
}
$('phone-skip').onclick = () => {
  stopCall();
  snd.click();
};
function stepCall(dt) {
  if (!call) return;
  if (call.wait > 0) {
    call.wait -= dt;
    if (call.wait <= 0) {
      $('phone').hidden = false;
      $('phone-txt').textContent = 'Está sonando…';
      snd.ring();
      call.hold = 1.6;
    }
    return;
  }
  if (call.hold > 0) {
    call.hold -= dt;
    if (call.hold <= 0 && call.c >= call.lines[call.i]?.length) {
      call.i++;
      call.c = 0;
      call.said = false;
      if (call.i >= call.lines.length) stopCall();
    }
    return;
  }
  const L = call.lines[call.i];
  if (!call.said) {
    call.said = true;
    call.dur = snd.say(`voz_${call.id}_${call.i}`);
    $('phone-sr').textContent = L;
  }
  const rate = call.dur ? L.length / Math.max(0.6, call.dur - 0.25) : 34,
    p = Math.floor(call.c);
  call.c = Math.min(L.length, call.c + dt * rate);
  const q = Math.floor(call.c);
  if (q !== p) {
    $('phone-txt').textContent = L.slice(0, q);
    if (!call.dur && q % 3 === 0 && /\S/.test(L[q - 1])) snd.blip();
  }
  if (call.c >= L.length) call.hold = call.dur ? 0.65 : 1.5 + L.length * 0.028;
}

const may = (k) => !game?.can || !!game.can[k];
function door(s) {
  if (phase !== 'play' || paused || !may('door')) return;
  if (game.blackout) return;
  if (game.camOpen) monitor(false);
  game.toggleDoor(s);
  turn(s);
  events();
}
function lamp(s) {
  if (phase !== 'play' || paused || !may('light')) return;
  if (game.blackout) return;
  if (game.camOpen) monitor(false);
  if (game.mask) game.toggleMask();
  game.toggleLight(s);
  if (game.light[s]) turn(s);
  events();
}
function mascara() {
  if (phase !== 'play' || paused || !game.toggleMask) return;
  game.toggleMask();
  events();
}
function linterna() {
  if (phase !== 'play' || paused || !game.toggleMask) return;
  game.toggleLight(game.camOpen ? 'C' : 'F');
  events();
}
function monitor(on) {
  if (phase !== 'play' || paused || !may('cam') || game.can?.solo || !game.setCam(on)) return;
  events();
}
function pick(i) {
  if (phase !== 'play' || paused || !game.camOpen || i === game.cam || i >= camaras()) return;
  game.selectCam(i);
  events();
}
function lure() {
  if (phase !== 'play' || paused || !game.camOpen) return;
  if (!may('lure')) return;
  if (game.c?.quinto && CAMS[game.cam].room === 'taller') return; // en el taller, ahí está la manivela
  if (!game.lure()) {
    if (CAMS[game.cam].room === 'taller') caption('[en el taller no hay altavoz]');
    snd.denied();
    return;
  }
  events();
}
function fix() {
  if (phase === 'play' && !paused && game.repair()) events();
}
const yawMax = () => {
  const hf = Math.atan(Math.tan((world.cam.fov * Math.PI) / 360) * world.cam.aspect);
  return clamp(1.24 - hf, 0.34, 0.85);
};
function turn(s) {
  world.look.ty = (s === 'L' ? -1 : 1) * yawMax();
  hold = 1.1;
}
let hold = 0;
for (const s of ['L', 'R']) {
  $('b-d' + s).onclick = () => door(s);
  $('b-l' + s).onclick = () => lamp(s);
}
$('b-cam').onclick = () => monitor(true);
$('b-mask').onclick = mascara;
$('b-lF').onclick = linterna;
$('b-torch').onclick = linterna;
$('b-close').onclick = () => monitor(false);
$('b-lure').onclick = lure;
$('b-fix').onclick = fix;
// la cajita del taller: se le da cuerda mientras se mantiene pulsado (dedo, ratón, tecla o mando)
const manivela = { puntero: false, tecla: false, mando: false };
// una tecla que no esté ya cogida por otra cosa
const teclaCuerda = () => ['w', 'g', 'h', 'j', 'k'].find((k) => !Object.values(save.teclas).includes(k));
function darCuerda(como, v) {
  if (manivela[como] === v) return;
  manivela[como] = v;
  const on = Object.values(manivela).some(Boolean);
  if (phase === 'play' && !paused) game?.wind?.(on);
}
function sueltaCuerda() {
  for (const k in manivela) darCuerda(k, false);
}
{
  const b = $('b-cuerda');
  b.onpointerdown = (e) => {
    e.preventDefault();
    b.setPointerCapture?.(e.pointerId);
    darCuerda('puntero', true);
  };
  b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => darCuerda('puntero', false);
  b.oncontextmenu = (e) => e.preventDefault();
  // con Intro, desde el teclado, el botón enfocado también vale
  b.onkeydown = (e) => e.key === 'Enter' && darCuerda('tecla', true);
}
// al empezar las noches 5 y 6 se explica la cajita: un cartel que no para el juego
const explica = Object.assign(document.createElement('div'), { id: 'explica-c', hidden: true });
explica.setAttribute('role', 'status');
explica.innerHTML = '<b>La cajita del taller</b><p></p><button type="button" class="ctrl">Entendido</button>';
document.body.append(explica);
explica.querySelector('button').onclick = () => {
  game.cajitaVista = true;
  explica.hidden = true;
};
// lo que se ve y se oye de la cajita en cada fotograma
let notaT = 0,
  nota = 0,
  carraca = 0;
function cajita() {
  if (game.toggleMask) return cuerdaPingo();
  const q = game.c?.quinto,
    silla = q?.at === 'taller',
    en8 = game.camOpen && CAMS[game.cam]?.room === 'taller',
    hay = !!q && !game.remote;
  put('ex', hay && (night === 5 || night === 6) && !game.cajitaVista && !game.camOpen && !game.blackout && game.time < 18, (v) => {
    explica.hidden = !v;
    if (v)
      explica.querySelector('p').textContent =
        `Remiendo no se levanta mientras su cajita de música tenga cuerda. A las ${q.desde / game.hourSeconds} AM empieza a gastarse: abre las cámaras, ve a la 8 y mantén pulsado «Dar cuerda».`;
  });
  put('cb', hay && en8, (v) => {
    $('b-cuerda').hidden = !v;
    $('b-lure').hidden = v;
    if (!v) sueltaCuerda();
  });
  const poca = hay && silla && !game.blackout && !game.result && q.cuerda < POCA_CUERDA;
  put('ca', poca ? (q.cuerda > 0 ? 1 : 2) : 0, (v) => {
    $('aviso-c').hidden = !v;
    if (v) $('aviso-c').textContent = v === 1 ? 'Poca cuerda en el taller (cámara 8)' : '¡La cajita se ha parado! Cámara 8';
  });
  if (!hay) return;
  put('cq', silla ? Math.round(q.cuerda * 100) : -1, (v) => {
    const b = $('b-cuerda');
    $('cuerda-bar').style.width = Math.max(0, v) + '%';
    b.disabled = v < 0;
    b.classList.toggle('poca', v >= 0 && v < POCA_CUERDA * 100);
    b.querySelector('span').textContent = v < 0 ? 'Silla vacía' : 'Dar cuerda';
    b.setAttribute('aria-label', v < 0 ? 'La silla está vacía' : `Dar cuerda, mantén pulsado. Queda ${v} %`);
  });
  put('ck', teclaCuerda(), (v) => ($('cuerda-k').textContent = v.toUpperCase()));
  if (!silla || game.blackout || game.result || game.time < q.desde) return;
  const now = performance.now();
  if (game.winding && q.cuerda < 1 && now > carraca) {
    carraca = now + 190;
    snd.tone({ f: 2400, to: 1500, type: 'square', d: 0.025, g: 0.05, wet: 0 });
  }
  // la melodía: fuerte mirando el taller, lejana desde fuera, y cada vez más despacio
  if (q.cuerda > 0 && now > notaT) {
    notaT = now + 280 + 900 * (1 - q.cuerda) ** 2;
    snd.cajita(nota++, en8 ? 0.11 : q.cuerda < POCA_CUERDA ? 0.05 : 0.022);
  }
}
// Pingo duerme mientras su caja tenga cuerda: se le da en la cámara 3
function cuerdaPingo() {
  const q = game.c.tiko,
    hay = !!game.levels.tiko,
    dentro = q.at === 'reef',
    aqui = game.camOpen && CAMS[game.cam]?.room === 'reef';
  put('cb', hay && aqui, (v) => {
    $('b-cuerda').hidden = !v;
    $('b-lure').hidden = v;
    if (!v) sueltaCuerda();
  });
  const poca = hay && dentro && !game.result && q.cuerda < 0.3;
  put('ca', poca ? (q.cuerda > 0 ? 1 : 2) : 0, (v) => {
    $('aviso-c').hidden = !v;
    if (v) $('aviso-c').textContent = v === 1 ? 'A Pingo se le acaba la cuerda (cámara 3)' : '¡La caja de Pingo se ha parado! Cámara 3';
  });
  put('cq', dentro ? Math.round(q.cuerda * 100) : -1, (v) => {
    const b = $('b-cuerda');
    $('cuerda-bar').style.width = Math.max(0, v) + '%';
    b.disabled = v < 0;
    b.classList.toggle('poca', v >= 0 && v < 30);
    b.querySelector('span').textContent = v < 0 ? 'Pingo no está' : 'Dar cuerda';
    b.setAttribute('aria-label', v < 0 ? 'Pingo no está' : `Dar cuerda, mantén pulsado. Queda ${v} %`);
  });
  put('ck', teclaCuerda(), (v) => ($('cuerda-k').textContent = v.toUpperCase()));
  put('pm', hay && night >= 2 && dentro && !game.result ? Math.ceil(q.cuerda * 10) : -1, (v) => {
    $('pingo-mini').hidden = v < 0;
    $('pingo-mini').classList.toggle('poca', v < 4);
    $('pingo-mini').querySelector('b').style.width = v * 10 + '%';
  });
  const now = performance.now();
  if (hay && dentro && q.cuerda > 0 && now > notaT) {
    notaT = now + 280 + 900 * (1 - q.cuerda) ** 2;
    snd.cajita(nota++, aqui ? 0.11 : q.cuerda < 0.3 ? 0.05 : 0.012);
  }
}
$('map').append(
  ...CAMS.map((c, i) => {
    const b = document.createElement('button');
    b.innerHTML = `<img src="assets/mini_${c.room}.webp" alt=""><b>${i + 1}</b><small>${['Escenario', 'Comedor', 'Pingo', 'Pasillo I', 'Almacén', 'Pasillo D', 'Obrador', 'Taller', 'Risco'][i]}</small>`;
    b.setAttribute('aria-label', `Cámara ${i + 1}, ${c.name}`);
    b.setAttribute('aria-pressed', 'false');
    b.onclick = () => pick(i);
    return b;
  }),
);

// alguien se ha metido en la oficina: las luces fallan, suena un zumbido grave y el corazón se acelera
let latido = 0;
let jadeo = 0;
function intruso(g) {
  const hay =
    !g.result &&
    ((g.tiburon && g.tib.wait < 5) ||
      ['DL', 'DR', 'DF'].some((d) => {
        const w = g.atDoor(d[1]);
        return w && g.c[w.startsWith('viejo_') ? 'viejo' : w].wait < 4;
      }));
  document.body.classList.toggle('intruso', hay && !save.reduced);
  const t = performance.now();
  if (hay && t > latido) {
    latido = t + 900;
    snd.heart(1.2);
    snd.tone({ f: 46, to: 41, type: 'sawtooth', d: 0.9, g: 0.07, wet: 0.6 });
    if (!g.mask) vib(25);
  }
  if (g.mask && t > jadeo) {
    jadeo = t + (hay ? 1300 : 2100);
    snd.hiss({ a: 0.25, d: 0.55, g: hay ? 0.09 : 0.06, f: 620, to: 380 });
  }
}
// chispazos y risas: se marca el canal y se dice arriba qué hacer
let avisoX = '';
function avisos(g) {
  const x = g.chispa?.cam ?? null,
    y = g.risa?.cam ?? null;
  const necio = g.mask ? listillo(g) : null,
    vistos = ['bruno', 'tima', 'otto', 'viejo'].filter((q) => g.c[q]?.visto > 0);
  const k = `${x}|${y}|${g.cam}|${g.camOpen}|${necio}|${vistos}`;
  if (k === avisoX) return;
  avisoX = k;
  [...$('map').querySelectorAll('button')].forEach((b, i) => {
    b.classList.toggle('chispa', i === x);
    b.classList.toggle('risa', i === y);
  });
  $('vistos').hidden = !vistos.length;
  $('vistos').replaceChildren(nodo('small', 'Ya los has visto'), ...vistos.map((q) => nodo('b', nombreDe(q === 'viejo' ? 'viejo_' + g.c.viejo.who : q))));
  const t = [necio && 'No se cree la máscara: deslúmbralo antes', x !== null && `Chispazos en el canal ${x + 1}: alúmbralo`, y !== null && `Risa en el canal ${y + 1}: señuelo`].filter(Boolean).join(' · ');
  $('aviso-x').textContent = t;
  $('aviso-x').hidden = !t;
  planoPinta(g);
}
// primera noche guiada: cada paso se cumple haciéndolo
const PASOS = [
  ['Alumbra la entrada: pulsa «Entrada».', (g) => g.light.F],
  ['Abre la tele para ver las cámaras.', (g) => g.camOpen],
  ['Las salas están a oscuras: enciende la linterna un momento.', (g) => g.light.C],
  ['Apaga la tele.', (g) => !g.camOpen],
  ['Si oyes pasos, ponte la máscara. Pruébala.', (g) => g.mask],
  ['Quítatela. Aguanta hasta las 6 y no gastes pilas de más.', (g) => !g.mask],
];
// cada peligro se explica la primera vez que aparece, en el momento y con el tiempo a medio gas; se va al resolverlo
const LECCIONES = {
  entrada: ['Hay alguien en la entrada. Ponte la máscara y espera a que se vaya.', (g) => !g.atDoor('F') || g.mask],
  conducto: ['Alguien viene por un conducto. Máscara.', (g) => !(g.atDoor('L') || g.atDoor('R')) || g.mask],
  tiburon: ['El tiburón viejo no se cree la máscara. Alumbra la entrada hasta que se vaya.', (g) => !g.tiburon],
  trasto: ['Trasto viene a por tus pilas. Alumbra el conducto donde rasca.', (g) => !g.trasto.side],
  cuerda: ['A Pingo se le acaba la cuerda. Tele, cámara 3, y mantén «Dar cuerda».', (g) => g.c.tiko.cuerda > 0.6 || g.c.tiko.at !== 'reef'],
  pingo: ['Pingo está despierto y la máscara no le engaña. Alúmbrale sin parar.', (g) => g.atDoor('F') !== 'tiko'],
  risco: ['Risco ha salido. Búscala en la tele y alúmbrala hasta que vuelva a su cuarto.', (g) => g.c.risco.at === 'guarida' || g.c.risco.at[0] === 'D'],
  chispa: ['Saltan chispas en una sala. Pon ese canal y alúmbralo.', (g) => g.chispa?.cam == null],
  horno: ['Huele a horno: Berta está en el obrador. Tele, cámara 7, y alúmbrala un segundo.', (g) => !(g.c.bruno.horno > 0)],
  desconfia: ['Nadie lo vio venir por la tele y no se fía: aguanta más la máscara. A los que miras antes, los engañas enseguida.', (g) => !(g.atDoor('L') || g.atDoor('R') || g.atDoor('F'))],
  nofia: ['No lo viste venir y no se cree la máscara. Primero deslúmbralo con la linterna; después, máscara. A los que miras antes por la tele los engañas a la primera.', (g) => !listillo(g)],
  risa: ['Se ríen en una sala. Pon ese canal y toca «Señuelo».', (g) => g.risa?.cam == null],
};
// quién está dentro sin creerse la máscara todavía
const listillo = (g) => {
  const d = ['F', 'L', 'R'].find((x) => {
    const w = g.atDoor?.(x);
    return w && g.c[w.startsWith('viejo_') ? 'viejo' : w].sabe > 0;
  });
  return d ? g.atDoor(d) : null;
};
const nombreDe = (k) => CAST[k]?.name ?? NOMBRE[k];
let leccion = null,
  leccionT = 0;
function aprende(k) {
  if (TEST && !window.__lecciones) return;
  if (leccion || paso >= 0 || save.lecc.includes(k) || night === 7) return;
  leccion = k;
  leccionT = performance.now();
  pintaGuia();
}
const ritmoLeccion = () => (leccion && performance.now() - leccionT < 7000 ? 0.5 : 1);
function lecciona(g) {
  if (!leccion) return;
  const pasado = performance.now() - leccionT;
  if ((LECCIONES[leccion][1](g) && pasado > 1500) || pasado > 20000) {
    if (pasado <= 20000) save.lecc.push(leccion);
    persist();
    leccion = null;
    pintaGuia();
  }
}
$('how-otra').onclick = () => {
  save.lecc = [];
  save.guia = false;
  persist();
  toast('Hecho. Los avisos volverán a salir.');
};
let paso = -1;
let pasoT = 0;
function guiado(g) {
  if (paso < 0) return;
  if (paso < PASOS.length && PASOS[paso][1](g) && performance.now() > pasoT) {
    paso++;
    pasoT = performance.now() + 700;
    if (paso === PASOS.length) {
      save.guia = true;
      persist();
      pasoT = performance.now() + 4000;
    }
    pintaGuia();
  } else if (paso === PASOS.length && performance.now() > pasoT) {
    paso = -1;
    pintaGuia();
  }
}
function pintaGuia() {
  $('guia2').hidden = paso < 0 && !leccion;
  $('guia2').classList.toggle('urge', !!leccion && paso < 0);
  if (leccion && paso < 0) $('guia2').firstElementChild.textContent = LECCIONES[leccion][0];
  if (paso >= 0) $('guia2').firstElementChild.textContent = paso < PASOS.length ? PASOS[paso][0] : 'Muy bien. Suerte.';
}
$('guia2').querySelector('button').onclick = () => {
  paso = -1;
  if (leccion) save.lecc.push(leccion);
  leccion = null;
  save.guia = true;
  persist();
  pintaGuia();
};
// plano de la pizzería: se ve qué sala toca con cuál (por ahí atrae el señuelo)
const SITIOS = { taller: [12, 10], stage: [50, 10], guarida: [88, 10], reef: [20, 32], dining: [50, 32], kitchen: [80, 32], cornerL: [10, 60], hallL: [32, 56], hallR: [68, 56], DL: [20, 84], DF: [50, 76], DR: [80, 84] };
function planoPinta(g) {
  [...$('plano').querySelectorAll('button')].forEach((b) => {
    const i = Number(b.dataset.i);
    b.setAttribute('aria-pressed', i === g.cam);
    b.classList.toggle('chispa', i === g.chispa?.cam);
    b.classList.toggle('risa', i === g.risa?.cam);
  });
}
{
  const ns = 'http://www.w3.org/2000/svg',
    svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('preserveAspectRatio', 'none');
  const vistas = new Set();
  const salas = Object.entries(ADJACENT).map(([a, l]) => [a, l.filter((b) => b[0] !== 'D')]);
  for (const [a, l] of [...salas, ['cornerL', ['DF']], ['hallL', ['DF', 'DL']], ['hallR', ['DF', 'DR']]])
    for (const b of l) {
      const k = [a, b].sort().join();
      if (vistas.has(k) || !SITIOS[a] || !SITIOS[b]) continue;
      vistas.add(k);
      const n = document.createElementNS(ns, 'line');
      n.setAttribute('x1', SITIOS[a][0]);
      n.setAttribute('y1', SITIOS[a][1]);
      n.setAttribute('x2', SITIOS[b][0]);
      n.setAttribute('y2', SITIOS[b][1]);
      svg.append(n);
    }
  const pon = (el, [x, y]) => {
    el.style.left = x + '%';
    el.style.top = y + '%';
    $('plano').append(el);
  };
  $('plano').append(svg);
  CAMS.forEach((c, i) => {
    const b = document.createElement('button');
    b.dataset.i = i;
    b.textContent = i + 1;
    b.setAttribute('aria-label', `Canal ${i + 1}, ${c.name}`);
    b.onclick = () => {
      pick(i);
      $('plano').hidden = true;
      $('b-mapa').setAttribute('aria-expanded', false);
    };
    pon(b, SITIOS[c.room]);
  });
  for (const [k, t] of [['DL', 'Cond.'], ['DF', 'Entrada'], ['DR', 'Cond.'], ['tu', 'Tú']]) {
    const s = document.createElement('span');
    s.textContent = t;
    pon(s, k === 'tu' ? [50, 92] : SITIOS[k]);
  }
  $('b-mapa').onclick = () => {
    const v = $('plano').hidden;
    $('plano').hidden = !v;
    $('b-mapa').setAttribute('aria-expanded', v);
  };
}
const sideName = (s) => (s === 'L' ? 'izquierda' : 'derecha');
// en compañía no hay taller: se quedan las siete de siempre
const camaras = () => (game?.remote ? CAMS.length - 1 : CAMS.length);
function showCam() {
  const c = CAMS[game.cam];
  $('map').classList.toggle('sin8', !!game.remote);
  world.distract();
  world.setView(c.room);
  $('c-name').textContent = c.name;
  $('c-id').textContent = `CANAL ${game.cam + 1}`;
  [...$('map').querySelectorAll('button')].forEach((b, i) => b.setAttribute('aria-pressed', i === game.cam));
  if (c.room === 'taller') tallerSuena();
}
// el taller se oye: la bombilla zumba, gotea, y si sigue en la silla, respira chapa
function tallerSuena() {
  const esta = !game.c.quinto || game.c.quinto.at === 'taller';
  snd.tone({ f: 100, to: 96, type: 'sawtooth', d: 1.6, g: 0.018, wet: 0.5 });
  snd.tone({ f: 1500, to: 620, t: 0.7, d: 0.09, g: 0.03, pan: -0.5, wet: 0.9 });
  if (esta) snd.tone({ f: 70, to: 48, type: 'triangle', t: 0.3, d: 1.3, g: 0.14, wet: 0.8 });
  caption(esta ? '[zumba una bombilla; algo respira en la silla]' : '[la silla está vacía]');
}
function events() {
  if (!game) return;
  const ev = game.drain();
  if (curso) for (const e of ev) curso?.pasa(e);
  if (!game) return;
  for (const e of ev)
    switch (e.type) {
      case 'door':
        world.closed[e.side] = e.closed;
        snd.door(e.side, e.closed);
        world.fx.shake = save.reduced ? 0 : e.closed ? 0.012 : 0.004;
        vib(e.closed ? 30 : 10);
        break;
      case 'light':
        world.on = { ...game.light };
        snd.light(e.side === 'R' ? 'R' : 'L', e.on);
        break;
      case 'mask':
        world.on = { ...game.light };
        snd.mascara(e.on);
        if (e.forced) caption('[la máscara se empaña: tienes que quitártela]');
        vib(20);
        break;
      case 'empañada':
        snd.denied();
        caption('[la máscara sigue empañada]');
        break;
      case 'sinpilas':
        snd.denied();
        caption('[la linterna no enciende: no quedan pilas]');
        break;
      case 'tiburon':
        aprende('tiburon');
        snd.creak();
        snd.voz('tiko', 0, { g: 0.35, t: 1.4, lpf: 900 });
        caption('[algo grande se arrastra por el pasillo de delante]');
        vib([60, 80, 60]);
        break;
      case 'trasto':
        if (e.estado === 'llega') {
          aprende('trasto');
          snd.steps(e.side === 'L' ? -0.9 : 0.9, 5, 0.5, 0.16);
          caption(`[arañazos rápidos en el conducto ${e.side === 'L' ? 'izquierdo' : 'derecho'}]`);
        } else if (e.estado === 'huye') {
          world.huir('trasto', e.side, true);
          snd.steps(e.side === 'L' ? -0.9 : 0.9, 6, 0.35, 0.12);
        }
        else {
          world.huir('trasto', e.side, true);
          snd.laugh(e.side === 'L' ? -0.7 : 0.7);
          caption(`[Trasto te ha robado pilas: −${e.robo} %]`);
          vib([50, 40, 50]);
        }
        break;
      case 'reveal':
        if (!revealed.has(e.who + e.side)) {
          revealed.add(e.who + e.side);
          snd.sting();
          world.fx.shake = save.reduced ? 0 : 0.01;
          vib([20, 30, 60]);
        }
        caption(e.side === 'F' ? '[hay algo en la entrada]' : `[algo respira en el conducto ${e.side === 'L' ? 'izquierdo' : 'derecho'}]`);
        break;
      case 'monitor':
        world.on = { ...game.light };
        snd.monitor(e.open);
        if (e.open) {
          showCam();
          show('hud', 'cams');
          $('hud').querySelector('#ctl').hidden = true;
          world.fx.stat = 0.9;
        } else {
          world.setView('office');
          show('hud');
          $('ctl').hidden = false;
          world.fx.stat = 0.35;
          if (night > 1 && game.hour >= 1 && !game.remote && Math.random() < 0.07) {
            world.phantom(['tima', 'otto', 'bruno'][Math.floor(Math.random() * 3)]);
            snd.sting();
          }
        }
        break;
      case 'cam':
        showCam();
        snd.cam();
        world.fx.stat = 0.75;
        if (game.hour >= 1 && Math.random() < 0.008 + night * 0.006) lens(any(['bruno', 'tima', 'otto']));
        break;
      case 'chispa':
        if (e.estado === 'llega') {
          aprende('chispa');
          snd.glitch();
          caption(`[chispazos en el canal ${e.cam + 1}: alúmbralo con la linterna]`);
          vib([30, 40, 30]);
        } else if (e.estado === 'ok') snd.monitor(true);
        else {
          snd.glitch();
          world.fx.stat = 1.2;
          caption('[salta un plomo: la tele se apaga y se van pilas]');
        }
        break;
      case 'visto':
        snd.tone({ f: 190, to: 120, type: 'triangle', d: 0.35, g: 0.05, wet: 0.6 });
        caption(`[${CAST[e.who]?.name ?? NOMBRE[e.who]} se para: sabe que lo miras]`);
        break;
      case 'desconfia':
        aprende(game.night >= 3 ? 'nofia' : 'desconfia');
        if (game.night >= 3) {
          snd.tone({ f: 88, to: 52, type: 'sawtooth', t: 0.7, d: 0.7, g: 0.07, wet: 0.5 });
          snd.tone({ f: 96, to: 58, type: 'sawtooth', t: 1.25, d: 0.5, g: 0.05, wet: 0.5 });
        }
        break;
      case 'cegado':
        world.deslumbra(e.who);
        snd.tone({ f: 620, to: 140, type: 'sawtooth', d: 0.4, g: 0.05, wet: 0.5 });
        caption('[se tapa los ojos: ahora, la máscara]');
        vib(40);
        break;
      case 'horno':
        if (e.estado === 'llega') {
          aprende('horno');
          snd.tone({ f: 2093, d: 0.9, g: 0.05, pan: 0.55, wet: 0.8 });
          snd.tone({ f: 2093, t: 0.22, d: 1.2, g: 0.05, pan: 0.55, wet: 0.8 });
          caption('[la campanilla del horno: Berta está en el obrador, cámara 7]');
        } else if (e.estado === 'ok') {
          snd.creak();
          caption('[Berta cierra el horno: se le ha pasado el hambre]');
        } else {
          snd.voz('bruno', 0.5, { g: 0.3, lpf: 900 });
          caption('[a Berta le rugen las tripas: si llega, tardará más en irse]');
        }
        break;
      case 'sintele':
        snd.denied();
        caption('[la tele no enciende todavía]');
        break;
      case 'risa':
        if (e.estado === 'llega') {
          aprende('risa');
          snd.laugh(0);
          caption(`[una risa en el canal ${e.cam + 1}: pon allí el señuelo]`);
          vib([50, 60, 50]);
        } else if (e.estado === 'mal') {
          snd.sting();
          caption('[la risa se ha acercado]');
        }
        break;
      case 'lure':
        snd.lure(e.moved.length);
        caption(e.moved.length ? '[música y pasos que se acercan a la cámara]' : '[música, nadie responde]');
        if (e.moved.length) world.fx.stat = 1;
        if (game.stats.lured >= 10) medal('timple');
        break;
      case 'move':
        moved(e);
        break;
      case 'stage':
        if (game.room === 'reef') world.fx.stat = 1;
        else if (Math.random() < 0.6) {
          snd.steps(-0.8, 2, 0.3);
        }
        break;
      case 'run':
        snd.run();
        caption('[pasos corriendo por la izquierda]');
        vib([40, 80, 40, 80, 40]);
        if (game.room === 'reef' || game.room === 'hallL') world.fx.stat = 1;
        break;
      case 'cuerda':
        aprende('cuerda');
        if (e.estado === 'poca') caption('[la música de Pingo va cada vez más despacio: cámara 3]');
        else {
          caption('[la música de Pingo se ha parado]');
          snd.sting();
          vib([40, 60, 40]);
        }
        break;
      case 'golpe':
        snd.bang(e.side);
        snd.strain(e.side);
        caption(`[una garra araña la puerta ${sideName(e.side)}, energía −${e.drain} %]`);
        if (!save.reduced) world.fx.shake = 0.06;
        vib([120, 60, 120]);
        break;
      case 'bang':
        snd.bang(e.side);
        caption(`[golpes en la puerta ${sideName(e.side || 'L')}, energía −${e.drain} %]`);
        if (!save.reduced) world.fx.shake = 0.05;
        vib([90, 60, 90]);
        break;
      case 'repelled': {
        const pan = e.side === 'L' ? -0.8 : e.side === 'R' ? 0.8 : 0;
        snd.steps(pan, 4, 0.6, 0.4);
        world.huir(e.who, e.side, e.who === 'viejo_tiko');
        caption('[se aleja]');
        break;
      }
      case 'mordisco':
        snd.creak();
        toast(`La hiena se ha llevado un mordisco de pilas: −${e.robo} %`);
        break;
      case 'amago':
        caption(e.side === 'F' ? '[los pasos se alejan de la entrada y se paran]' : `[algo retrocede por el conducto ${e.side === 'L' ? 'izquierdo' : 'derecho'} y se para]`);
        break;
      case 'stuck':
        snd.denied();
        snd.creak();
        caption(e.luz ? `[la luz ${sideName(e.side)} no responde]` : `[la puerta ${sideName(e.side)} está atascada]`);
        vib(40);
        break;
      case 'gnaw':
        snd.strain('L');
        if (game.room === 'cornerL') {
          world.fx.stat = 0.8;
          snd.glitch();
        }
        if (e.first) caption('[Jacinta muerde los cables del almacén: se van las pilas. Señuelo desde la cámara 4]');
        break;
      case 'gnawend':
        snd.monitor(true);
        caption('[los cables dejan de chisporrotear]');
        break;
      case 'hot':
        snd.strain(e.side);
        caption(`[el motor de la puerta ${sideName(e.side)} se calienta]`);
        break;
      case 'jam':
        snd.strain(e.side, true);
        caption(`[la puerta ${sideName(e.side)} se atasca abierta]`);
        vib([60, 40, 60]);
        break;
      case 'fault':
        snd.glitch();
        caption(`[se ha caído la cámara ${e.cam + 1}]`);
        if (game.camOpen && game.cam === e.cam) world.fx.stat = 1.2;
        break;
      case 'fixing':
        snd.cam();
        break;
      case 'fixed':
        snd.monitor(true);
        world.fx.stat = 0.8;
        caption(`[la cámara ${e.cam + 1} vuelve]`);
        break;
      case 'lie':
        // el engaño pisa como uno cualquiera de los de la noche: si no, se le notaría
        snd.steps(e.side === 'L' ? -0.85 : 0.85, 4, 0.95, 0.42, { who: any(['bruno', 'tima', 'otto'].filter((k) => game.levels[k])) });
        caption(`[pasos cerca, a la ${sideName(e.side)}]`);
        break; // suena igual que los de verdad: solo la luz lo desmiente
      case 'hack':
        snd.glitch();
        snd.whisper(e.side === 'L' ? -0.6 : 0.6);
        world.watch(1.8);
        caption(`«Voy a abrir la ${sideName(e.side)}.»`);
        break;
      case 'override':
        snd.laugh(e.side === 'L' ? -0.5 : 0.5);
        break;
      case 'hour':
        snd.hour();
        caption(`Son las ${HOURS[e.hour].replace(' AM', '')}`);
        if (e.hour === 2 && !call && !game.remote) startCall(true);
        break;
      case 'blackout':
        world.on = { L: false, R: false };
        world.closed = { L: false, R: false };
        world.powerT = 0;
        world.setView('office');
        show('hud');
        $('ctl').hidden = false;
        stopCall();
        $('hud').classList.add('out');
        snd.powerDown();
        caption('[se va la luz]');
        vib(300);
        break;
      case 'eyes':
        snd.steps(0.7, 3, 0.8);
        snd.musicBox(1.4);
        caption('[cajita de música a la derecha]');
        break;
      case 'dark':
        snd.cut(0.03);
        break;
      case 'attack':
        olvidaNoche();
        if (game.remote) break;
        lose(e.who);
        return;
      case 'win':
        win();
        return;
      default:
        if (game.remote) M.event(e);
    }
}
const revealed = new Set();
// Cosas que pasan sin más: no quitan nada ni hay que responder. La primera noche es casi lo único que hay; luego salen menos.
const RARO = {
  bombilla() {
    world.brown(0.9);
    snd.glitch();
    caption('[la luz parpadea]');
  },
  sombra() {
    world.cruza(any(['bruno', 'tima', 'otto']));
    snd.steps(-0.5, 5, 0.3, 0.14);
    caption('[algo cruza corriendo al fondo de la entrada]');
  },
  techo() {
    snd.steps(Math.random() - 0.5, 5, 0.35, 0.5, { lejos: 700 });
    caption('[pasos en el piso de arriba. Aquí no hay piso de arriba]');
  },
  telefono() {
    snd.ring();
    caption('[el teléfono suena una vez y cuelgan]');
  },
  golpe() {
    snd.knock(Math.random() < 0.5 ? -0.8 : 0.8);
    caption('[tres golpes en la pared, del otro lado]');
  },
  cajita() {
    for (let i = 0; i < 5; i++) setTimeout(() => phase === 'play' && snd.cajita(i, 0.05), i * 420);
    caption('[una cajita de música, muy lejos]');
  },
};
let raro = null;
const nuevoRaro = () => ({ t: night === 1 ? 16 + Math.random() * 10 : 40 + Math.random() * 40, quedan: Object.keys(RARO), cara: night <= 3 ? 0.56 + Math.random() * 0.12 : 0 });
// quién aparece en el apagón de cada una de las tres primeras noches y lo que se lee
const CARA = { 1: ['tima', '[Jacinta te está mirando. No se mueve]'], 2: ['bruno', '[Berta está aquí. Solo sonríe]'], 3: ['viejo_otto', '[el búho viejo te mira. Hace años que no se mueve]'] };
function rarezas(dt) {
  if (!game.toggleMask || game.remote || curso || (TEST && !window.__raro)) return;
  raro ||= nuevoRaro();
  const sola = !game.camOpen && !game.mask && !['L', 'R', 'F'].some((s) => game.atDoor(s)) && !game.tiburon && !game.trasto.side;
  // noches 1 a 3, pasada la mitad: se va la luz y, al volver, hay alguien delante. Solo mira. Otro apagón y ya no está
  if (raro.cara && game.time / (game.hourSeconds * 6) > raro.cara && sola) {
    raro.cara = 0;
    raro.t = 25;
    world.brown(1.5);
    snd.creak();
    caption('[se va la luz]');
    const [quien, dice] = CARA[night];
    world.visita(quien, 1.1, 2.6);
    setTimeout(() => phase === 'play' && (snd.sting(), snd.voz(quien.replace('viejo_', ''), 0, { g: 0.5 }), vib([30, 40, 90]), caption(dice)), 1150);
    setTimeout(() => phase === 'play' && (world.brown(1.1), snd.glitch()), 3400);
    return;
  }
  if ((raro.t -= dt) > 0 || !sola) return;
  raro.quedan = raro.quedan.length ? raro.quedan : Object.keys(RARO);
  RARO[raro.quedan.splice(Math.floor(Math.random() * raro.quedan.length), 1)[0]]();
  raro.t = night === 1 ? 20 + Math.random() * 14 : 45 + Math.random() * 45;
}
const conLado = () => save.lado || save.muted || save.volume === 0 || save.vFx === 0;
function moved(e) {
  const at = (r) => game.room === r;
  if (at(e.from) || at(e.to)) {
    world.fx.stat = 1.1;
    snd.glitch();
  }
  world.arrive(e.who);
  if (e.who === 'quinto') {
    // no tiene música: se le reconoce por la pierna que arrastra, hierro contra baldosa
    if (e.from === 'taller') caption('[una silla se arrastra en el taller]');
    if (e.to === 'taller') caption('[vuelve a su silla; la cajita suena otra vez]');
    const lado = e.to === 'hallL' || e.to === 'DL' ? -0.7 : e.to === 'hallR' || e.to === 'DR' ? 0.7 : 0;
    for (const t of [0, 0.55, 1.1]) snd.tone({ f: 760, to: 190, type: 'sawtooth', t, d: 0.3, g: e.to[0] === 'D' ? 0.07 : 0.035, pan: lado, wet: 0.7 });
  }
  if (e.who === 'risco' && e.from === 'guarida') {
    snd.creak();
    caption('[algo se arrastra: Risco ha salido de su cuarto]');
    aprende('risco');
  }
  if (at(e.to)) snd.steps(0.12, 3, 0.7, 0.5, { who: e.who });
  if (game.toggleMask && (e.to === 'DL' || e.to === 'DR' || e.to === 'DF')) {
    aprende(e.who === 'tiko' ? 'pingo' : e.to === 'DF' ? 'entrada' : 'conducto');
    const pan = e.to === 'DL' ? -0.85 : e.to === 'DR' ? 0.85 : 0;
    snd.steps(pan, 4, 0.95, 0.42, { who: e.who.replace('viejo_', '') });
    snd.voz(e.who.replace('viejo_', ''), pan, { t: 1.4 });
    // dónde está se oye; escrito solo sale si se pide en Opciones o si se juega sin sonido
    if (conLado()) caption(e.to === 'DF' ? '[pasos en la entrada]' : `[ruido en el conducto ${e.to === 'DL' ? 'izquierdo' : 'derecho'}]`);
    else caption(['[algo ha llegado]', '[pasos muy cerca]', '[alguien respira aquí mismo]'][Math.floor(Math.random() * 3)]);
  } else if (e.to === 'DL' || e.to === 'DR') {
    const s = e.to === 'DL' ? 'L' : 'R';
    revealed.delete(e.who + s);
    snd.steps(s === 'L' ? -0.85 : 0.85, 4, 0.95, 0.42, { who: e.who, sordo: game.door[s] });
    caption(`[pasos cerca, a la ${sideName(s)}]`);
    if (e.who === 'bruno') snd.laugh(0.8);
    snd.voz(e.who, s === 'L' ? -0.8 : 0.8, { t: 2, lpf: game.door[s] ? 600 : 0 });
    if (game.light[s]) game.emit('reveal', { side: s, who: e.who });
  } else if (e.from === 'DL' || e.from === 'DR') {
    const p = e.from === 'DL' ? -0.8 : 0.8;
    snd.steps(p * 0.8, 4, 0.55, 0.5, { who: e.who, sordo: game.door[e.from === 'DL' ? 'L' : 'R'] });
    caption(`[pasos que se alejan por la ${sideName(e.from === 'DL' ? 'L' : 'R')}]`);
  } else {
    const lado = { hallL: -0.6, cornerL: -0.8, hallR: 0.6, kitchen: 0.7 }[e.to] || 0,
      lejos = (NEAR[e.to] || 0) > 0.6 ? 1600 : 800; // cuantas más paredes, más apagado
    if (e.who === 'bruno') snd.laugh(0.3);
    else if (Math.random() < 0.7) snd.steps(lado, 2, 0.22, 0.42, { who: e.who, lejos });
    if (Math.random() < 0.35) snd.voz(e.who, lado, { g: 0.2, t: 1.1, lpf: lejos });
  }
}
const vib = (p) => {
  try {
    if (coarse && !save.muted) navigator.vibrate?.(p);
  } catch {
    /* sin vibración */
  }
};

const derrotas = {};
function lose(k) {
  phase = 'scare';
  const dark = !!game.blackout,
    hour = game.hour;
  stopCall();
  show();
  world.powerT = world.power = 1;
  save.deaths++;
  persist();
  scare(k, () => finNoche(k, `${dark ? WHY.dark : WHY[k]} Eran las ${HOURS[hour].replace(' AM', '')}.`, dark ? TIP.dark : TIP[k]));
}
function finNoche(k, why, tip) {
  olvidaNoche();
  phase = 'lost';
  world.endJump();
  world.fx.fadeT = 1;
  world.isMenu = true;
  world.zoom = 1.3;
  world.setView('stage');
  world.showOne(k);
  world.fx.stat = 1.2;
  snd.glitch();
  snd.level('ambient', 0.5);
  $('lost-why').textContent = why;
  // al tercer intento fallido de la misma noche se ofrece la ayuda
  derrotas[night] = (derrotas[night] || 0) + 1;
  $('lost-tip').textContent =
    derrotas[night] >= 3 && save.dif === 'normal' ? `${tip} Si se te atraganta, en Opciones puedes poner las noches «Con ayuda».` : tip;
  $('lost').classList.toggle('quinto', k === 'quinto'); // no tiene muñeco en el escenario del menú: sale su retrato
  show('lost');
  focus('l-again');
}
function win(T = null) {
  olvidaNoche();
  phase = 'won';
  stopCall();
  snd.hush(0.6);
  snd.cut(0.1);
  later(() => snd.win(), 900);
  save.wins++;
  if (!save.beaten.includes(night) && night <= 6) save.beaten.push(night);
  if (night < 5) save.unlocked = Math.max(save.unlocked, night + 1);
  if (night === 5) save.unlocked = 6;
  const g = game;
  persist();
  if (night === 1) medal('primera');
  if (night === 5) medal('contrato');
  if (night === 6) medal('pesadilla');
  if (T) {
    if (night <= 6 && !save.pie.includes(night)) {
      save.pie.push(night);
      persist();
    }
    if ([1, 2, 3, 4, 5].every((n) => save.pie.includes(n))) medal('apie');
    if (T.apagon) medal('apagon');
    if (T.stats.fallos === 0) medal('manitas');
    if (T.stats.sustos === 0) medal('sombra');
    if (night === 7 && [...KINDS, 'viejo', 'risco', 'tib', 'trasto'].every((k) => save.custom[k] === 20)) medal('maximo');
    world.isMenu = true;
    world.zoom = 1.12;
    world.setView('stage');
    world.showStage();
    $('won-t').textContent = 'Son las 6. Has sobrevivido.';
    $('won-s').textContent =
      `Encargos hechos: ${T.stats.encargos}. Sin hacer: ${T.stats.fallos}. Veces que te vieron: ${T.stats.sustos}. ${T.stats.cerca < 30 ? `Lo más cerca que estuvieron: ${T.stats.cerca.toFixed(1).replace('.', ',')} m.` : 'Ninguno llegó a acercarse.'}`;
    const ma = T.me.mania();
    save.sabe = ma ? [ma] : [];
    if (ma) $('won-s').textContent += ` Han aprendido ${MANIAS[ma].f}. Mañana ya lo sabrán.`;
    persist();
  } else {
    if (g.blackout) medal('apagon');
    if (night <= 6 && g.power >= 45) medal('ahorro');
    if (night <= 6 && g.stats.camTime === 0) medal('ciego');
    if ([...KINDS, 'viejo', 'risco', 'tib', 'trasto'].every((k) => save.custom[k] === 20)) medal('maximo');
  }
  if (g) $('won-t').textContent = g.blackout ? 'Son las 6. A oscuras, pero vivo.' : 'Son las 6. Has sobrevivido.';
  if (g)
    $('won-s').textContent =
      `Pilas: ${Math.ceil(g.power)} %. Rechazados: ${g.stats.repelled}. Desviados con el señuelo: ${g.stats.lured}.`;
  $('w-next').textContent = night === 5 ? 'Continuar' : night < 5 ? `Ir a la noche ${night + 1}` : 'Repetir la noche';
  $('w-menu').hidden = night === 5;
  const L = T ? ofrece(save.mejoras, night) : [];
  taquilla(L);
  $('w-rec').hidden = true; // los recuerdos eran del primer juego
  show('won');
  world.fx.fadeT = 0.35;
  if (!L.length) focus('w-next');
  else $('w-l').firstChild.focus();
}
// un recuerdo: el juego de historia que abre cada noche superada
function recuerdo(r, antes, volver) {
  snd.click();
  calla();
  phase = 'cinta';
  show();
  snd.level('ambient', 0);
  cartucho({
    k: r,
    snd,
    reduced: save.reduced,
    fin(gano) {
      if (gano && !save.recuerdos.includes(r)) {
        save.recuerdos.push(r);
        persist();
      }
      phase = antes;
      snd.level('ambient', 0.5);
      volver();
    },
  });
}
// la taquilla: al acabar una noche a pie se elige una cosa de tres
function taquilla(L) {
  $('w-taq').hidden = !L.length;
  $('w-tt').textContent = 'Han dejado algo en tu taquilla. Coge solo una cosa.';
  $('w-l').replaceChildren(
    ...L.map((k) => {
      const q = TAQUILLA[k],
        b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${q.v}"/></svg><b>${q.n}</b><span>${q.d}</span><i>${q.c}</i>`;
      b.onclick = () => {
        if (save.mejoras.includes(k) || $('w-l').dataset.ya) return;
        $('w-l').dataset.ya = '1';
        save.mejoras.push(k);
        persist();
        snd.click();
        for (const o of $('w-l').children) {
          o.disabled = true;
          o.classList.toggle('si', o === b);
        }
        $('w-tt').textContent = `Te llevas: ${q.n}. Ya la tendrás puesta en las próximas noches a pie.`;
        focus('w-next');
      };
      return b;
    }),
  );
  delete $('w-l').dataset.ya;
}
$('l-again').onclick = () => startNight(night, clasica);
$('l-menu').onclick = $('w-menu').onclick = () => {
  snd.click();
  toMenu();
};
$('w-next').onclick = () => (night === 5 ? ending() : startNight(night < 5 ? night + 1 : night, clasica));

// ---------- final ----------
const story = (lines, id = 'e-text') =>
  $(id).replaceChildren(
    ...lines.map((t, i) => {
      const p = document.createElement('p');
      p.textContent = t;
      p.style.animationDelay = i * (save.reduced ? 0 : 1.3) + 's';
      return p;
    }),
  );
const act = (t, fn, main) => {
  const b = document.createElement('button');
  b.className = main ? 'btn main' : 'btn';
  b.textContent = t;
  b.onclick = () => {
    snd.click();
    fn();
  };
  return b;
};
function ending() {
  phase = 'ending';
  world.fx.fade = 0;
  world.fx.fadeT = 1;
  world.isMenu = true;
  world.zoom = 1.1;
  world.setView('stage');
  world.showStage();
  snd.level('ambient', 0.5);
  story(END.ask);
  snd.voices(null, 'fin');
  later(() => snd.say('voz_fin_ask_0'), save.reduced ? 400 : 3000);
  $('e-acts').replaceChildren(
    act('Apagar el Sistema', () => finish('off')),
    act('Firmar el contrato', () => finish('stay')),
  );
  show('ending');
}
function finish(k) {
  save.endings = [...save.endings.filter((e) => e !== k), k];
  persist(); // el último es el que vale en la noche 6
  if (save.endings.length === 2) medal('finales');
  story(END[k]);
  clearTimeout(timer);
  snd.hangUp();
  later(() => snd.say(`voz_fin_${k}_0`), save.reduced ? 400 : k === 'off' ? 1900 : 3000);
  if (k === 'off') {
    snd.powerDown();
    world.fx.fadeT = 0.12;
    world.hideAll();
  } else {
    snd.level('ambient', 0.3);
    snd.musicBox();
    for (const c of Object.values(world.chars)) c.singing = true;
  }
  $('e-acts').replaceChildren(
    act(
      'Seguir',
      () => {
        world.fx.fadeT = 0.6;
        story(END.credits);
        $('e-acts').replaceChildren(act('Volver al menú', toMenu, true));
        $('e-acts').firstChild.focus();
      },
      true,
    ),
  );
  $('e-acts').firstChild.focus();
}

// ---------- pausa, giro, entrada ----------
function setPause(on) {
  if (paused === on) return;
  paused = on;
  L3?.pon(on);
  snd.hold(on);
}
function pause() {
  sueltaCuerda();
  if (M.on) return M.menu();
  if ((phase !== 'play' && phase !== 'turno') || paused || anyDialog()) return;
  setPause(true);
  $('d-pause').showModal();
  $('d-pause').onclose = () => {
    if (phase === 'play' || phase === 'turno') {
      setPause(false);
      last = performance.now();
      checkRotate();
    }
  };
}
$('b-pause').onclick = pause;
$('p-exit').onclick = () => {
  phase = 'leaving';
  $('d-pause').close();
  setPause(false);
  toMenu();
};
let portraitOk = false;
function checkRotate() {
  if (M.on) return;
  const d = $('d-rotate'),
    p = coarse && innerHeight > innerWidth;
  if (p && (phase === 'play' || phase === 'turno') && !portraitOk && !anyDialog()) {
    setPause(true);
    d.returnValue = '';
    d.showModal();
    d.onclose = () => {
      if (innerHeight > innerWidth) portraitOk = true;
      if ((phase === 'play' || phase === 'turno') && !$('d-pause').open) setPause(false);
    };
  } else if (!p && d.open) d.close();
}
addEventListener('resize', () => {
  world?.resize();
  checkRotate();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (M.on) return M.blur();
    if (phase === 'play' || phase === 'turno') pause();
    else {
      if (phase === 'recuerdo' && recuerdos && !recuerdos.quieta() && !$('recuerdo').classList.contains('lista')) recuerdos.pausa();
      snd.hold(true);
    }
  } else if (!paused && !recuerdos?.quieta()) snd.hold(false);
});
const fsOk = !!document.documentElement.requestFullscreen;
$('b-full').hidden = !fsOk;
$('b-full').onclick = () => {
  (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {});
};

const keys = new Set();
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (!anyDialog() && M.key(e, k)) return;
  if (phase === 'turno' && !paused && !anyDialog()) return L3.tecla(e, traduce(save.pieT, k));
  if (phase !== 'play' || paused || anyDialog()) return;
  if (k === ' ') e.preventDefault();
  if (k === 'arrowleft' || k === 'arrowright') {
    keys.add(k);
    e.preventDefault();
  }
  if (e.repeat) return;
  if (k === 'escape' || k === 'p') {
    e.preventDefault();
    pause();
  } else if (k === teclaCuerda() && game.camOpen && CAMS[game.cam].room === (game.toggleMask ? 'reef' : 'taller')) darCuerda('tecla', true);
  else if (k === save.teclas.dL) mascara();
  else if (k === save.teclas.dR) linterna();
  else if (k === save.teclas.lL) lamp('L');
  else if (k === save.teclas.lR) lamp('R');
  else if (k === save.teclas.plano && game.camOpen) plano();
  else if (k === ' ' || k === 'c') monitor(!game.camOpen);
  else if (k === save.teclas.lure) lure();
  else if (k === save.teclas.fix) fix();
  else if (k >= '1' && k <= '9' && game.camOpen) pick(Number(k) - 1);
});
addEventListener('blur', () => {
  sueltaCuerda();
  M.blur();
  L3?.teclas.clear();
});
addEventListener('keyup', (e) => {
  M.keyup(e.key.toLowerCase());
  L3?.sube(traduce(save.pieT, e.key.toLowerCase()));
  keys.delete(e.key.toLowerCase());
  if (e.key === 'Enter' || e.key.toLowerCase() === teclaCuerda()) darCuerda('tecla', false);
  if (e.key === ' ' && phase === 'play' && !paused) e.preventDefault();
}); // Espacio nunca pulsa además el botón enfocado
let drag = null;
addEventListener('pointermove', (e) => {
  if (!world) return;
  const L = world.look;
  if (e.pointerType === 'mouse' && !drag) {
    const nx = (e.clientX / innerWidth) * 2 - 1,
      ny = (e.clientY / innerHeight) * 2 - 1;
    if (phase === 'play' && !paused && !game.camOpen) {
      if (hold <= 0) L.ty = Math.sign(nx) * Math.pow(Math.abs(nx), 1.4) * yawMax();
      L.tp = -ny * 0.09;
    } else {
      L.ty = nx * 0.09;
      L.tp = -ny * 0.03;
    }
  } else if (drag?.id === e.pointerId && phase === 'play') {
    L.ty = clamp(drag.y - (e.clientX - drag.x) * 0.0042, -yawMax(), yawMax());
    hold = 0;
  }
});
$('view').addEventListener('pointerdown', (e) => {
  if (
    phase === 'play' &&
    !paused &&
    !game.blackout &&
    !game.camOpen &&
    world.hitNote((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2)
  ) {
    snd.click();
    caption(
      (NOTES[night === 6 && save.endings.at(-1) === 'stay' ? '6b' : night] || NOTES[1])
        .map((l) => l[0])
        .filter(Boolean)
        .join(' · '),
    );
  }
  if (e.pointerType !== 'mouse') drag = { id: e.pointerId, x: e.clientX, y: world.look.ty };
});
for (const t of ['pointerup', 'pointercancel'])
  addEventListener(t, (e) => {
    if (drag?.id === e.pointerId) drag = null;
  });
addEventListener('contextmenu', (e) => {
  if (phase === 'play') e.preventDefault();
});

// ---------- bucle ----------
let hud = {},
  nextAmb = 9,
  beat = 0,
  fpsN = 0,
  fpsT = 0,
  slow = 0;
const put = (k, v, fn) => {
  if (hud[k] !== v) {
    hud[k] = v;
    fn(v);
  }
};
function drawHud() {
  const g = game;
  put('t', g.hour, (v) => {
    $('h-time').textContent = HOURS[v];
  });
  put('n', g.remote ? 0 : night, (v) => {
    $('h-night').textContent = !v ? 'En compañía' : v === 7 ? 'A medida' : `Noche ${v}`;
  });
  put('p', Math.ceil(g.power), (v) => {
    $('h-power').textContent = v + '%';
    $('h-pow').classList.toggle('low', v <= 20);
  });
  put('u', g.usage, (v) => {
    const e = $('h-use');
    e.dataset.n = v;
    e.setAttribute('aria-label', `Consumo ${v} de 5`);
    [...e.children].forEach((b, i) => b.classList.toggle('on', i < v));
  });
  for (const s of ['L', 'R']) {
    put('d' + s, g.door[s], (v) => $('b-d' + s).setAttribute('aria-pressed', v));
    put('l' + s, g.light[s], (v) => $('b-l' + s).setAttribute('aria-pressed', v));
  }
  if (g.toggleMask) {
    put('lF', g.light.F, (v) => $('b-lF').setAttribute('aria-pressed', v));
    put('lC', g.light.C, (v) => $('b-torch').setAttribute('aria-pressed', v));
    put('mk', g.mask, (v) => {
      $('b-mask').setAttribute('aria-pressed', v);
      document.body.classList.toggle('mascara', v);
    });
    avisos(g);
    guiado(g);
    lecciona(g);
    put('vaho', Math.round(g.fog * 20), (v) => $('vaho').style.setProperty('--v', v / 20));
    intruso(g);
  }
  for (const s of ['L', 'R']) {
    put('h' + s, Math.round(g.jam[s] > 0 ? 100 : (g.heat[s] / HEAT_MAX) * 100), (v) => {
      $('b-d' + s).querySelector('.heat').style.width = v + '%';
    });
    put('j' + s, g.jam[s] > 0 ? 2 : g.heat[s] > HEAT_MAX * 0.6 ? 1 : 0, (v) => {
      $('b-d' + s).dataset.hot = v;
      $('b-d' + s).querySelector('span').textContent = v === 2 ? 'Atascada' : 'Puerta';
    });
  }
  put('ft', g.fault ? g.fault.cam : -1, (v) =>
    [...$('map').querySelectorAll('button')].forEach((b, i) => {
      b.classList.toggle('bad', i === v);
      b.setAttribute('aria-label', `Cámara ${i + 1}, ${CAMS[i].name}${i === v ? ', averiada' : ''}`);
    }),
  );
  cajita();
  put('fx', g.dead, (v) => {
    $('b-fix').hidden = !v;
    world.dead = v;
  });
  if (g.dead)
    put('fp', Math.round((g.fault.fix / FIX_TIME) * 100), (v) => {
      $('fix-bar').style.width = v + '%';
      $('b-fix').querySelector('span').textContent = v > 0 ? 'Reiniciando…' : 'Reiniciar cámara';
    });
  // en la cámara del taller no hay altavoz: el señuelo sale apagado
  put('cd', Math.round((1 - g.lureCd / LURE_COOLDOWN) * 100) + (CAMS[g.cam]?.room === 'taller' ? 1000 : 0), (v) => {
    const pct = v % 1000;
    $('lure-cd').style.width = pct >= 100 ? '0' : pct + '%';
    $('b-lure').disabled = pct < 100 || v >= 1000;
  });
}
// Director de sustos: cosas que pasan al azar y no hacen daño. Nunca avisa y nunca repite dos veces seguidas.
let fakeDone = false,
  fright = 26,
  lastSpook = '';
const risen = new Set(),
  any = (a) => a[Math.floor(Math.random() * a.length)];
function spook(force) {
  const g = game,
    off = !g.camOpen,
    pan = Math.random() < 0.5 ? -0.85 : 0.85,
    pool = {
      susurro: 1,
      toctoc: 1,
      risa: 1,
      luz: off && 1,
      ojos: off && 1,
      figura: off && 1,
      lente: !off && 1,
      nuca: 1,
      techo: 1,
      gatea: 1,
      cae: !off && night > 1 && 1,
      falsa: night > 2 && g.hour > 1 && !fakeDone && 1,
      gotea: save.gore && night > 1 && 1,
    };
  if (g.remote) pool.cae = pool.falsa = 0;
  const k = force || any(Object.keys(pool).filter((n) => pool[n] && n !== lastSpook));
  lastSpook = k;
  const who = any(['bruno', 'tima', 'otto']);
  if (k === 'cae') {
    monitor(false);
    snd.sting();
    world.phantom(who);
    caption('[el monitor cae solo]');
  } else if (k === 'falsa') {
    fakeDone = true;
    snd.hour();
    $('h-time').textContent = '6 AM';
    world.watchT = 0;
    setTimeout(() => {
      hud.t = -1;
      if (phase === 'play') {
        snd.glitch();
        snd.laugh(0.6);
        if (!paused) world.fx.stat = 0.8;
      }
    }, 1900);
  } else if (k === 'nuca') {
    snd.nape();
    caption('[alguien respira en tu nuca]');
  } else if (k === 'techo') {
    snd.overhead();
    caption('[pasos en el techo]');
  } else if (k === 'gatea') {
    snd.crawl(pan);
    caption('[algo se arrastra]');
  } else if (k === 'gotea') {
    snd.drip(pan);
    caption('[algo gotea]');
  } else if (k === 'susurro') {
    snd.whisper(pan);
    caption('[susurros]');
  } else if (k === 'toctoc') {
    snd.knock(pan * 0.4);
    caption('[tres golpes en la pared]');
  } else if (k === 'risa') {
    snd.child(pan);
    caption('[una risa de niña]');
  } else if (k === 'luz') {
    if (!save.reduced) world.brown(0.8);
    snd.glitch();
    snd.whisper(pan);
    caption('[la luz falla]');
  } else if (k === 'ojos') {
    world.watch(1.8);
    snd.glitch();
    caption('[los monitores te miran]');
  } else if (k === 'figura') {
    world.phantom(who);
    snd.sting();
  } else lens(who);
}
// Cada noche tiene una escena suya, siempre a la misma hora. [segundos desde que empieza, qué pasa]
const di = (t) => caption(t),
  ESCENAS = {
    1: {
      hora: 4,
      pasos: [
        [
          0,
          () => {
            snd.knock(-0.8);
            di('[tres golpes a tu izquierda]');
          },
        ],
        [
          2.4,
          () => {
            snd.knock(0.8);
            di('[tres golpes a tu derecha]');
          },
        ],
        [
          4.8,
          () => {
            spook('ojos');
          },
        ],
        [
          6.8,
          () => {
            world.phantom('bruno');
            snd.sting();
          },
        ],
      ],
    },
    2: {
      hora: 2,
      pasos: [
        [
          0,
          () => {
            snd.musicBox();
            di('[suena una nana en el comedor]');
          },
        ],
        [
          4,
          () => {
            snd.child(-0.9);
          },
        ],
        [
          6,
          () => {
            snd.child(0);
            di('[una niña se ríe, más cerca]');
          },
        ],
        [
          8,
          () => {
            snd.nape();
            di('[alguien respira en tu nuca]');
          },
        ],
        [
          9.6,
          () => {
            world.phantom('tima');
            snd.sting();
          },
        ],
      ],
    },
    3: {
      hora: 3,
      pasos: [
        [
          0,
          () => {
            fakeDone || spook('falsa');
          },
        ],
        [
          4.5,
          () => {
            snd.overhead();
            di('[alguien camina sobre tu cabeza]');
          },
        ],
        [
          9,
          () => {
            world.phantom('otto');
            snd.sting();
          },
        ],
      ],
    },
    4: {
      hora: 2,
      pasos: [
        [
          0,
          () => {
            snd.crawl(-0.95);
            di('[algo se arrastra por la pared izquierda]');
          },
        ],
        [
          2.6,
          () => {
            snd.crawl(0.95);
            di('[ahora por la derecha]');
          },
        ],
        [
          5,
          () => {
            spook('luz');
          },
        ],
        [
          6.4,
          () => {
            spook('luz');
          },
        ],
        [
          7.6,
          () => {
            spook('ojos');
          },
        ],
        [
          9.4,
          () => {
            world.phantom('tiko');
            snd.sting();
          },
        ],
      ],
    },
    5: {
      hora: 3,
      pasos: [
        [
          0,
          () => {
            snd.ring();
            di('[suena un teléfono que no está en la mesa]');
          },
        ],
        [
          3.4,
          () => {
            snd.whisper(-0.9);
            di('[susurran tu turno]');
          },
        ],
        [
          5,
          () => {
            snd.whisper(0.9);
          },
        ],
        [
          6.6,
          () => {
            snd.nape();
            spook('luz');
          },
        ],
        [
          8.6,
          () => {
            world.phantom('bruno');
            snd.sting();
          },
        ],
        [
          10,
          () => {
            world.phantom('tima');
            snd.glitch();
          },
        ],
      ],
    },
    6: {
      hora: 4,
      pasos: [
        [
          0,
          () => {
            snd.riser();
            di('[todos callan a la vez]');
          },
        ],
        [
          3,
          () => {
            world.phantom('otto');
            snd.sting();
          },
        ],
        [
          4.2,
          () => {
            world.phantom('tiko');
            snd.sting();
          },
        ],
        [
          5.4,
          () => {
            world.phantom('tima');
            snd.sting();
          },
        ],
        [
          6.6,
          () => {
            world.phantom('bruno');
            snd.sting();
          },
        ],
        [
          8.4,
          () => {
            spook('ojos');
            snd.laugh(0);
          },
        ],
        [
          11,
          () => {
            snd.nape();
            di('[ya no estás a solas]');
          },
        ],
      ],
    },
  };
let acto = null;
function mirada() {
  if (world.eyesOnly && !world._giro) {
    world._giro = true;
    hold = 2.5;
    world.look.ty = Math.min(0.5, yawMax());
  } else if (!world.eyesOnly) world._giro = false;
} // la cara de Bruno aparece a la derecha: la vista se va hacia allí
function escena(dt) {
  const g = game,
    E = ESCENAS[night];
  if (!E || g.remote || g.blackout || g.result) return;
  if (!acto && g.hour >= E.hora && !call) acto = { t: 0, i: 0 };
  if (!acto || acto.i >= E.pasos.length) return;
  acto.t += dt;
  fright = Math.max(fright, 14);
  while (acto.i < E.pasos.length && acto.t >= E.pasos[acto.i][0]) E.pasos[acto.i++][1]();
}
function lens(who) {
  world.lens(who);
  snd.sting();
  snd.glitch();
  if (!save.reduced) vib(60);
}
const NEAR = { stage: 0, reef: 0.35, dining: 0.35, kitchen: 0.5, hallL: 0.7, hallR: 0.7, cornerL: 0.85, DL: 1, DR: 1, DF: 1 };
const ECO_CAM = { reef: 'azulejo', kitchen: 'azulejo', dining: 'nave', stage: 'nave', cornerL: 'chapa' };
let roce = 1;
function atmosphere(dt) {
  const g = game,
    out = !!g.blackout;
  snd.level('ambient', out ? 0.12 : 0.5 + g.hour * 0.06, 1);
  snd.level('fan', out || g.camOpen ? 0 : 0.09);
  snd.level('cam', g.camOpen ? 0.025 : 0, 0.05);
  snd.sala(out ? null : g.room);
  snd.acustica(g.camOpen ? ECO_CAM[g.room] || 'local' : 'seco'); // la oficina es pequeña; por la cámara suena la sala que miras
  snd.level('buzz', g.light.L || g.light.R || g.light.F ? 0.035 : 0, 0.02);
  const near = g.atDoor('L') || g.atDoor('R') || g.atDoor('F') || g.tiburon;
  snd.level('breath', near && !g.camOpen ? 0.16 : 0, 0.8);
  const danger = (near ? 0.3 : 0) + (g.levels.tiko && g.c.tiko.cuerda < 0.25 ? 0.5 : 0) + (g.power < 15 ? 0.3 : 0);
  snd.level('dread', out ? 0 : Math.min(0.7, danger) * 0.35, 1.2);
  if (danger > 0.45 || out) {
    beat -= dt;
    if (beat <= 0) {
      beat = g.levels.tiko && g.c.tiko.cuerda === 0 ? 0.5 : 0.95;
      snd.heart(0.7);
    }
  }
  nextAmb -= dt;
  if (nextAmb <= 0) {
    nextAmb = 7 + Math.random() * 12;
    if (!out) snd.creak();
  }
  snd.turn(g.camOpen ? 0 : world.look.yaw);
  if (near) snd.breathAt(g.atDoor('L') ? 'L' : g.atDoor('R') ? 'R' : 'F');
  // además de respirar, de vez en cuando roza la puerta
  if (near && (roce -= dt) <= 0) {
    roce = 2.5 + Math.random() * 3;
    const s = g.atDoor('L') ? 'L' : g.atDoor('R') ? 'R' : 'F';
    snd.play('roce', { pan: s === 'L' ? -0.8 : s === 'R' ? 0.8 : 0, g: 0.5, rate: 0.85 + Math.random() * 0.3, lpf: g.door[s] ? 700 : 0 });
  }
  if (g.toggleMask) {
    const apura = ['DL', 'DR', 'DF'].some((d) => {
      const w = g.atDoor(d[1]),
        c = w && g.c[w.startsWith('viejo_') ? 'viejo' : w];
      return c && c.wait < 3;
    });
    if (apura && !risen.has('ya')) {
      risen.add('ya');
      snd.riser();
      caption('[un zumbido que crece]');
    } else if (!apura) risen.delete('ya');
  }
  for (const s of g.toggleMask ? [] : ['L', 'R']) {
    const w = g.atDoor(s),
      c = w && g.c[w];
    if (c && !g.door[s] && c.wait < 3 && !risen.has(w)) {
      risen.add(w);
      snd.riser();
      caption('[un zumbido que crece]');
    }
    if (!c || g.door[s]) for (const k of [...risen]) if (g.c[k].at !== 'DL' && g.c[k].at !== 'DR') risen.delete(k);
  }
  // cada uno trae su tema: se oye al más cercano, más alto cuanto más cerca
  let lead = null,
    best = 0;
  for (const k of KINDS) {
    const n = out || !g.levels[k] ? 0 : k === 'tiko' ? (g.c.tiko.at === 'hallL' ? 1 : g.c.tiko.stage * 0.3) : NEAR[g.c[k].at] || 0;
    if (n > best) {
      best = n;
      lead = k;
    }
  }
  for (const k of KINDS)
    snd.level('tema_' + k, k === lead ? (0.05 + best * best * 0.3) * { bruno: 0.9, tima: 2, otto: 1.35, tiko: 1.05 }[k] : 0, 1.4);
  motivos(dt);
  mirada();
  escena(dt);
  if (!out && !call && (fright -= dt) <= 0) {
    fright = (34 - g.hour * 2.5 - Math.min(6, night) * 1.5) * (0.5 + Math.random());
    spook();
  }
}
const proximo = {};
function motivos(dt) {
  const g = game;
  if (!g.toggleMask || g.blackout) return;
  const lado = (w) => (w === 'DL' || w === 'L' ? -0.8 : w === 'DR' || w === 'R' ? 0.8 : 0);
  const lista = [
    ['risco', g.riscoK && g.c.risco.at !== 'guarida' ? NEAR[g.c.risco.at] : 0, lado(g.c.risco.at)],
    ['viejo', g.viejoK && g.c.viejo.at !== 'taller' ? NEAR[g.c.viejo.at] : 0, lado(g.c.viejo.at)],
    ['tiburon', g.tiburon ? 1 : 0, 0],
    ['trasto', g.trasto.side ? 1 : 0, lado(g.trasto.side)],
  ];
  for (const [k, n, pan] of lista) {
    if (!n) {
      proximo[k] = 0;
      continue;
    }
    if ((proximo[k] = (proximo[k] || 0) - dt) > 0) continue;
    proximo[k] = 6.5 - n * 3.2;
    snd.motivo(k, 0.35 + n * 0.65, pan);
  }
}
let cpuT = 0,
  cpuN = 0;
// si un dibujo falla, se pierde esa imagen y no la noche: el reloj, las teclas y el final siguen
let fallos = 0;
function aSalvo(f) {
  try {
    f();
  } catch (e) {
    if (TEST) throw e;
    if (fallos++ < 5) console.error(e);
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  const t0 = performance.now();
  if (TEST && now - last < (window.__cada || 0)) return;
  const raw = Math.min(1, (now - last) / 1000 || 0);
  last = now;
  if (!world || document.hidden || window.__noche?.frozen) return;
  const dt = Math.min(raw, 0.1);
  if (phase === 'play' && !paused) {
    stepCall(raw);
    if (!curso) game.tick(raw * speed * ritmoLeccion());
    else game.lureCd = 0;
    events();
    if (hold > 0) {
      hold -= raw;
    }
    if (keys.size) world.look.ty = clamp(world.look.ty + (keys.has('arrowright') ? 1 : -1) * raw * 2.2, -yawMax(), yawMax());
    if (phase === 'play') {
      drawHud();
      atmosphere(raw);
      rarezas(raw);
      world.sync(game);
    }
  }
  if (phase === 'turno') {
    if (!paused) {
      stepCall(raw);
      L3.frame(dt);
    } else lee(dt);
  } else lee(dt);
  if (phase === 'turno') {
    // lo pinta la noche a pie
  } else if (M.frame(dt) !== 'mundo') aSalvo(() => world.render(paused || recuerdos?.quieta() ? 0 : dt, phase === 'play' ? game : null));
  if (phase === 'scare' || phase === 'demo') aSalvo(stepScare);
  cpuT += performance.now() - t0;
  cpuN++;
  fpsN++;
  fpsT += raw;
  if (fpsT >= 1.5) {
    const f = fpsN / fpsT;
    fpsN = fpsT = 0;
    // resolución, nivel de calidad y lo que tarda el procesador en cada imagen: con eso se sabe qué frena en un móvil
    $('fps').textContent = `${Math.round(f)} FPS · ${Math.round(world.scale * 100)}% · C${world.quality} · ${(cpuT / Math.max(1, cpuN)).toFixed(0)} ms`;
    cpuT = cpuN = 0;
    world.fps = f;
    if (save.quality === 'auto' && ready && !paused && !TEST) {
      slow = f < 55 ? Math.max(0, slow) + 1 : f > 57 ? Math.min(0, slow) - 1 : 0;
      if (slow >= 2) {
        slow = 0;
        world.adapt(f);
      } else if (slow <= -8) {
        slow = 0;
        world.recover();
      }
    }
  }
}

// esta segunda parte no tiene juego en compañía
const M = { on: false, code: () => null, open() {}, event() {}, menu() {}, blur() {}, key: () => false, keyup() {}, frame: () => null };

const lee = mando({
  despierta() {
    kb = true;
    snd.start();
  },
  jugando: () => phase === 'play' && !paused && !anyDialog() && !document.querySelector('#mp.m-panel:not([hidden])'),
  pausa: () => pause(),
  puerta: (s) => (game.toggleMask ? (s === 'L' ? mascara() : linterna()) : door(s)), // aquí no hay puertas: máscara y luz de la entrada
  luz: lamp,
  monitor: (v) => {
    if (v === false) {
      if (game.camOpen) monitor(false);
    } else monitor(!game.camOpen);
  },
  senuelo: () => (game.toggleMask && game.camOpen && CAMS[game.cam].room === 'reef' ? null : lure()), // con Pingo, ese botón da cuerda
  cuerda: (v) => darCuerda('mando', v),
  arregla: fix,
  camaras: () => game.camOpen,
  camara: (d) => pick((game.cam + d + camaras()) % camaras()),
  mira: (x) => {
    world.look.ty = x * yawMax();
    hold = 0.3;
  },
});
// ---------- arranque ----------
let loading;
async function boot() {
  try {
    world = new World($('view'));
  } catch {
    return bootFail('Este navegador no puede mostrar gráficos 3D. Activa la aceleración por hardware o prueba con otro navegador.');
  }
  world.onLost = () => {
    guardaNoche();
    if (phase === 'play' || phase === 'turno') pause();
    toast('El aparato ha cortado los gráficos. Tu noche está guardada.');
  };
  world.onRestored = () => location.reload();
  setInterval(() => !paused && guardaNoche(), 4000);
  addEventListener('pagehide', guardaNoche);
  applySettings();
  snd.fetch('assets/');
  const bar = (p) => {
    $('boot-bar').style.width = p * 100 + '%';
    $('boot-bar').parentNode.setAttribute('aria-valuenow', Math.round(p * 100));
  };
  try {
    await world.load(['stage'], ['bruno', 'tima', 'otto'], bar);
  } catch {
    return bootFail('No se han podido cargar las salas. Comprueba la conexión.', true);
  }
  loading = world
    .load(['office', ...CAMS.map((c) => c.room)], [...KINDS, 'viejo_bruno', 'viejo_tima', 'viejo_otto', 'viejo_tiko', 'trasto', 'risco'])
    .then(() => world.warm())
    .then(() => {
      ready = true;
    })
    .catch(() => {
      bootFail('Se ha cortado la carga. Comprueba la conexión.', true);
      return new Promise(() => {});
    });
  if (phase !== 'boot') return;
  $('boot-msg').textContent = M.code() ? `Te esperan en la sala ${M.code()}` : 'Todo listo';
  if (M.code()) $('boot-go').textContent = 'Entrar en la sala';
  $('boot-go').hidden = false;
  focus('boot-go');
  $('boot-go').onclick = () => {
    snd.start();
    snd.set(save.volume, save.muted);
    mezcla();
    snd.ensureLoops();
    toMenu();
    snd.sting();
    if (M.code()) M.open();
  };
  last = performance.now();
  requestAnimationFrame(frame);
}
function bootFail(msg, retry) {
  phase = 'fail';
  clearTimeout(timer);
  $('boot-msg').textContent = msg;
  show('boot');
  const b = $('boot-go');
  b.hidden = !retry;
  b.textContent = 'Reintentar';
  b.onclick = () => location.reload();
}
if (TEST)
  window.__noche = {
    cinta: (k) => (window.__noche.C0 = cartucho({ k, snd, reduced: true, fin() {} })),
    M,
    frozen: null,
    freeze(k, t, v = 1) {
      this.frozen = null;
      if (world.jump) world.endJump();
      world.fx.fade = world.fx.fadeT = 1;
      world.isMenu = false;
      world.zoom = 1;
      world.jumpscare(k, v);
      world.jump.pre = 0.42;
      world.jump.m = 1;
      for (let i = 0; i < t; i += 0.05) world.render(Math.min(0.05, t - i), null);
      this.frozen = true;
    },
    get game() {
      return game;
    },
    get world() {
      return world;
    },
    get pie() {
      return L3;
    },
    get phase() {
      return phase;
    },
    get save() {
      return save;
    },
    get paused() {
      return paused;
    },
    get ready() {
      return ready;
    },
    set speed(v) {
      speed = v;
    },
    snd,
    spookAll() {
      const l = ['susurro', 'toctoc', 'risa', 'luz', 'ojos', 'figura', 'lente', 'nuca', 'techo', 'gatea', 'gotea', 'cae', 'falsa'];
      l.forEach((n) => spook(n));
      return l.length;
    },
    escena(n) {
      const de = night;
      night = n;
      acto = { t: 0, i: 0 };
      const E = ESCENAS[n];
      for (let i = 0; i < 40 && acto.i < E.pasos.length; i++) escena(0.4);
      const r = [acto.i, E.pasos.length];
      night = de;
      return r;
    },
  };
boot();
instala({ toast });

if (esNavidad()) setInterval(() => tocaMenu(snd, phase === 'menu' && !M.on && !document.hidden), 1000);
