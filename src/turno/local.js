// La noche a pie, vista por los ojos de quien juega: cámara, linterna, mandos, sonido alrededor y los cuatro muñecos.
import { Rayos, Humo, cuerpo, CORRIENTE } from '../rayos.js';
import { remate, descarga, CORTE, GOLPES, ACTO, LARGO } from './remate.js';
import { MANIAS } from './memoria.js';
import { destrozo } from './destrozo.js';
import * as THREE from 'three';
import { Turno } from './reglas.js';
import { SALAS, TRAMOS, MUEBLES, ESCONDITES, CAMARAS, sala, vista, camino, choca, pisable } from './plano.js';
import { peluche } from './restos.js';
import { muda, PELUCHE } from './peluche.js';
import { Edificio } from './edificio.js';
import { Bicho } from '../abierto/bichos.js';
import { Quinto } from './quinto.js';
import { Mano } from './mano.js';
import { FALSA } from '../story.js';
import { HOURS } from '../engine.js';
import { Espejos } from './espejos.js';
import { CUELGA } from './paredes.js';
import { esNavidad } from '../fecha.js';
import { ABETO } from '../navidad.js';
const { sin, cos, PI, exp, max, min, hypot, abs, atan2, floor, random } = Math;
const am = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt)),
  giro = (a, b) => atan2(sin(a - b), cos(a - b)),
  az = (L) => L[Math.floor(random() * L.length)];
const NOMBRE = { bruno: 'Berta', tima: 'Jacinta', otto: 'Vico', tiko: 'Pingo', quinto: 'Remiendo' },
  ESCALA = { bruno: 1.27, tima: 1.2, otto: 1.24, tiko: 1.24, quinto: 1.17 };
const JUEGO = {
  presion: 'dale toques y aguanta la presión en la marca',
  oido: 'mantén y suelta donde el clic suene más fuerte',
  quieto: 'mantén, y suelta en cuanto cruja: va a mirar',
  ritmo: 'escucha y repite, corto o largo',
};
// cómo resuena cada sala: azulejo largo y claro, moqueta y ropa casi muertas, nave grande
const ECO = {
  banos: 'azulejo',
  cocina: 'azulejo',
  camerinos: 'seco',
  oficina: 'seco',
  taller: 'chapa',
  maquinas: 'chapa',
  almacen: 'nave',
  trasero: 'nave',
  comedor: 'nave',
};
// de qué color vuelve la luz en cada sala
const REBOTE = {
  cocina: '#dfe6da',
  banos: '#d8e4dc',
  rincon: '#a8c8d0',
  comedor: '#e8b090',
  escenario: '#ff9a80',
  camerinos: '#e8c090',
  pasI: '#f0a890',
  pasD: '#f0a890',
  trasero: '#e0b8a0',
};
// de qué es el suelo de cada sala: azulejo, tabla, chapa o moqueta
const PISO = {
  cocina: 'azu',
  banos: 'azu',
  rincon: 'tab',
  escenario: 'tab',
  camerinos: 'tab',
  taller: 'cha',
  trasero: 'cha',
  almacen: 'cha',
};
const PESO = { bruno: 0.74, otto: 0.88, tima: 1.16, tiko: 0.97, quinto: 0.68 };
const HTML = `
<div class="t-ojo" aria-hidden="true"></div>
<div class="t-rendija" hidden aria-hidden="true"></div>
<div class="t-mira" aria-hidden="true"></div>
<div class="t-roja" hidden>No te muevas</div>
<div class="t-top"><div class="t-hora"><b></b><span></span></div><ul class="t-enc"></ul></div>
<div class="t-sys"><button type="button" class="ic t-plano" aria-label="Plano"><svg viewBox="0 0 24 24"><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/></svg></button><button type="button" class="ic t-pausa" aria-label="Pausa"><svg viewBox="0 0 24 24"><path d="M9 5v14M15 5v14"/></svg></button></div>
<div class="t-usa" hidden><kbd data-p="e">E</kbd><span></span><i><em></em></i><div class="t-agu" hidden><b></b><u></u></div></div>
<div class="t-inf"><div class="t-m luz"><span>Linterna</span><i><em></em></i></div><div class="t-m corr"><span>Energía</span><i><em></em></i></div><div class="t-m bot"><span>Botellas</span><b></b></div></div>
<div class="t-fuelle" hidden><em></em></div>
<div class="t-voz" hidden>Te están oyendo hablar</div>
<div class="t-aviso" role="status" aria-live="polite"></div>
<div class="t-cam" hidden><b></b><div><button type="button" class="ctrl t-ant">Anterior</button><button type="button" class="ctrl t-sig">Siguiente</button><button type="button" class="ctrl t-baja">Dejar las cámaras</button></div></div>
<div class="t-mapa" hidden><canvas width="1200" height="1080"></canvas></div>
<div class="t-tactil" hidden><div class="t-palo"><i></i></div><div class="t-aso"><button type="button" data-a="-1" aria-label="Asomarte a la izquierda">&#8249;</button><button type="button" data-a="1" aria-label="Asomarte a la derecha">&#8250;</button><span>Asomarte</span></div><div class="t-bts"><button type="button" data-k="bote">Botella</button><button type="button" data-k="luz">Linterna</button><button type="button" data-k="agacha">Agacharse</button><button type="button" data-k="corre">Correr</button><button type="button" data-k="usa" class="g">Usar</button></div></div>`;
// a qué distancia de la cabeza se queda la cámara cuando te cogen (depende de lo largo que sea el morro)
const CARA = { bruno: 1.0, tima: 1.02, otto: 1.08, tiko: 1.0, quinto: 0.9 };
export class Local {
  // A: { world, snd, save, caption, toast, vib, night, levels, tactil, pausa(), pierde(quien, hora, escondido), gana(turno), hora(h), el }
  constructor(A) {
    Object.assign(this, A);
    this.exp = 1.6;
    this.crea(A);
    this.s = this.E.s;
    if (this.world.uCo) this.world.uCo.value = 0.05;
    this.cam = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.04, 60);
    this.camV = new THREE.PerspectiveCamera(80, innerWidth / innerHeight, 0.05, 60);
    this.camVieja = this.world.cam;
    this.world.cam = this.cam;
    this.world.resize();
    this.cy = this.T.p.r;
    this.cp = 0;
    this.alto = 1.62;
    this.fase = 'juega';
    this.bi = {};
    this.t = 0;
    this.stat = 0.8;
    this.fade = 0;
    this.flash = 0;
    this.giba = 0;
    this.miedo = 0;
    this.paso = 0;
    this.susto = 24 + random() * 16;
    this.usados = [];
    this.lat = 0;
    if (this.T.su.k === 'voz') this.snd.voices({ falsa: FALSA }, 'falsa');
    this.voces = {};
    this.teclas = new Set();
    this.tac = { mx: 0, my: 0, corre: false, agacha: false, usa: false };
    this.visto = {};
    this.vuelan = [];
    this.monta();
    this.eventos(this.T.drain());
    for (const n of ['fan', 'cam', 'buzz', 'breath', 'dread']) this.snd.level(n, 0);
    // enseñar la primera noche, sobre la marcha
    this.guia =
      this.night === 1
        ? [
            [
              this.tactil
                ? 'Mueve el pulgar izquierdo para andar y arrastra a la derecha para mirar.'
                : `Anda con ${['w', 'a', 's', 'd'].map((k) => A.save.pieT[k].toUpperCase()).join(' ')} y mira con el ratón.`,
              () => this.andado > 5,
            ],
            [
              'Tienes un encargo arriba a la izquierda. Sal al pasillo y búscalo: brilla en rojo.',
              () => this.T.stats.encargos > 0 || sala(this.T.p.x, this.T.p.z) !== 'oficina',
            ],
            [
              this.tactil
                ? 'Correr hace ruido. Agacharse, casi nada.'
                : `Con Mayúsculas corres y haces ruido. Con ${A.save.pieT.c.toUpperCase()} te agachas y casi no te oyen.`,
              () => this.tg > 9,
            ],
            [
              this.tactil
                ? 'Con las flechas de abajo asomas la cabeza por las esquinas.'
                : `Con ${A.save.pieT.z.toUpperCase()} y ${A.save.pieT.x.toUpperCase()} asomas la cabeza por las esquinas.`,
              () => abs(this.asoma || 0) > 0.2 || this.tg > 12,
            ],
            ['Si alguno te ve, corre hasta perderlo de vista y métete en una taquilla o bajo una mesa.', () => this.tg > 10],
          ]
        : [];
    this.tg = 0;
    this.andado = 0;
  }
  // el modo historia pone aquí sus reglas y su decorado
  crea(A) {
    this.T = new Turno({ night: A.night, dif: A.save.dif, levels: A.levels, seed: A.seed, mejoras: A.save.mejoras, sabe: A.sabe });
    this.E = new Edificio(this.world.quality, min(6, A.night), !!A.save.gore);
    if (this.world.quality > 0) this.esp = new Espejos(this.E.s, this.E.mat, CUELGA.sabana, this.world.quality);
    if (esNavidad()) this.vi = { t: 9, o: 0, voz: 48 };
    if (A.night > 1) {
      this.pel = peluche(this.E.mat);
      this.pel.sitio = 0;
      this.pel.t = 14;
      this.pel.position.set(PELUCHE[0][0], 0, PELUCHE[0][1]);
      this.E.s.add(this.pel);
    }
  }
  q(s) {
    return this.el.querySelector(s);
  }
  // ---------- mandos ----------
  monta() {
    this.el.innerHTML = HTML;
    for (const e of this.el.querySelectorAll('kbd[data-p]')) e.textContent = this.save.pieT[e.dataset.p].toUpperCase();
    const ac = (this.ac = new AbortController()),
      op = { signal: ac.signal },
      v = this.lienzo;
    this.q('.t-tactil').hidden = !this.tactil;
    this.q('.t-hora span').textContent = this.night === 7 ? 'A medida' : `Noche ${this.night}`;
    this.q('.t-pausa').onclick = () => this.pausa();
    this.q('.t-plano').onclick = () => this.plano();
    this.q('.t-mapa').onclick = () => this.plano(false);
    this.q('.t-ant').onclick = () => this.gira(-1);
    this.q('.t-sig').onclick = () => this.gira(1);
    this.q('.t-baja').onclick = () => this.T.cam != null && this.T.pulsa();
    // ratón: capturado si el navegador deja; si no, arrastrando
    let mano = null;
    v.addEventListener(
      'pointerdown',
      (e) => {
        if (this.quieto) return;
        if (e.pointerType === 'mouse') {
          const con = document.pointerLockElement === v;
          if (!con && !this.sinLock) {
            this.lockT = this.t;
            this.captura();
            return;
          }
          if (e.button === 0 && this.T.cam == null) this.lanza();
          if (this.sinLock) mano = { id: e.pointerId, x: e.clientX, y: e.clientY };
        } else if (e.clientX > innerWidth * 0.36 || !this.tactil) mano = { id: e.pointerId, x: e.clientX, y: e.clientY };
        else {
          this.palo = { id: e.pointerId, x: e.clientX, y: e.clientY };
          const p = this.q('.t-palo');
          p.style.left = e.clientX + 'px';
          p.style.top = e.clientY + 'px';
          p.classList.add('on');
        }
      },
      op,
    );
    addEventListener(
      'pointermove',
      (e) => {
        if (this.quieto) return;
        if (document.pointerLockElement === v) return this.mira(e.movementX, e.movementY, 0.0022);
        if (mano?.id === e.pointerId) {
          this.mira(e.clientX - mano.x, e.clientY - mano.y, 0.0055);
          mano.x = e.clientX;
          mano.y = e.clientY;
        } else if (this.palo?.id === e.pointerId) {
          const dx = e.clientX - this.palo.x,
            dy = e.clientY - this.palo.y,
            l = hypot(dx, dy),
            k = min(1, l / 52);
          this.tac.mx = l > 8 ? (dx / l) * k : 0;
          this.tac.my = l > 8 ? (-dy / l) * k : 0;
          this.q('.t-palo i').style.transform = `translate(${(dx / max(l, 1)) * min(l, 52)}px,${(dy / max(l, 1)) * min(l, 52)}px)`;
        }
      },
      op,
    );
    for (const n of ['pointerup', 'pointercancel'])
      addEventListener(
        n,
        (e) => {
          if (mano?.id === e.pointerId) mano = null;
          if (this.palo?.id === e.pointerId) {
            this.palo = null;
            this.tac.mx = this.tac.my = 0;
            this.q('.t-palo').classList.remove('on');
            this.q('.t-palo i').style.transform = '';
          }
        },
        op,
      );
    document.addEventListener('pointerlockerror', () => (this.sinLock = true), op);
    document.addEventListener(
      'pointerlockchange',
      () => {
        if (document.pointerLockElement !== v && !this.quieto && this.fase === 'juega' && !this.suelto) this.pausa();
        this.suelto = false;
      },
      op,
    );
    for (const b of this.el.querySelectorAll('.t-aso button')) {
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        b.setPointerCapture?.(e.pointerId);
        this.tac.aso = Number(b.dataset.a);
      });
      for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => (this.tac.aso = 0));
    }
    for (const b of this.el.querySelectorAll('.t-bts button')) {
      const k = b.dataset.k;
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (k === 'bote') this.lanza();
        else if (k === 'luz') this.T.linterna();
        else if (k === 'usa') {
          b.setPointerCapture?.(e.pointerId);
          this.tac.usa = true;
          this.T.pulsa();
        } else {
          this.tac[k] = !this.tac[k];
          if (k === 'corre') this.tac.agacha = false;
          else this.tac.corre = false;
          for (const c of this.el.querySelectorAll('.t-bts button'))
            c.classList.toggle('on', !!this.tac[c.dataset.k] && c.dataset.k !== 'usa');
        }
      });
      if (k === 'usa') for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => (this.tac.usa = false));
    }
  }
  captura() {
    if (this.tactil) return;
    try {
      Promise.resolve(this.lienzo.requestPointerLock()).catch(() => (this.sinLock = true));
    } catch {
      this.sinLock = true;
    }
  }
  sueltaRaton() {
    if (document.pointerLockElement) {
      this.suelto = true;
      document.exitPointerLock();
    }
  }
  mira(dx, dy, k) {
    k *= this.save.sens || 1;
    this.cy -= dx * k;
    this.cp = max(-1.25, min(1.25, this.cp - dy * k * (this.save.inv ? -1 : 1)));
    const e = this.T.p.esc;
    if (e) {
      const d = giro(this.cy, e.r),
        m = e.t === 'mesa' ? 3 : 0.75;
      if (abs(d) > m) this.cy = e.r + Math.sign(d) * m;
      this.cp = max(-0.4, min(0.4, this.cp));
    }
  }
  tecla(e, k) {
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift', 'e', 'c', 'control', 'z', 'x'].includes(k)) {
      this.teclas.add(k);
      if (k.startsWith('arrow')) e.preventDefault();
    }
    if (e.repeat) return true;
    const T = this.T;
    if (k === 'escape' || k === 'p') {
      if (!this.q('.t-mapa').hidden) this.plano(false);
      else if (T.cam != null) T.pulsa();
      else this.pausa();
    } else if (T.cam != null && (k === 'a' || k === 'arrowleft')) this.gira(-1);
    else if (T.cam != null && (k === 'd' || k === 'arrowright')) this.gira(1);
    else if (T.cam != null && k >= '1' && k <= '8') T.pon(Number(k) - 1);
    else if (k === 'e') T.pulsa();
    else if (k === 'f') T.linterna();
    else if (k === 'g' || k === 'q') this.lanza();
    else if (k === 'm' || k === 'tab') {
      e.preventDefault();
      this.plano();
    }
    return true;
  }
  sube(k) {
    this.teclas.delete(k);
  }
  gira(d) {
    const T = this.T;
    if (T.cam != null) T.pon((T.cam + d + CAMARAS.length) % CAMARAS.length);
  }
  lanza() {
    this.T.tira(this.cy);
  }
  mando(dt) {
    const g = [...(navigator.getGamepads?.() || [])].find((p) => p?.connected);
    if (!g) return null;
    const b = (i) => !!g.buttons[i]?.pressed || (g.buttons[i]?.value || 0) > 0.5,
      A = (this.antes ||= {}),
      P = Array.from({ length: 16 }, (_, i) => {
        const v = b(i),
          n = v && !A[i];
        A[i] = v;
        return n;
      }),
      e = (i) => (abs(g.axes[i] || 0) > 0.16 ? g.axes[i] : 0);
    if (P[9]) this.pausa();
    if (P[0] || P[2]) this.T.pulsa();
    if (P[3]) this.T.linterna();
    if (P[5] || P[7]) this.lanza();
    // con el gatillo izquierdo de arriba, la palanca asoma en vez de andar de lado
    this.asM = b(4) ? Math.sign(e(0)) : 0;
    if (P[8]) this.plano();
    if (P[1]) this.gag = !this.gag;
    if (P[14]) this.gira(-1);
    if (P[15]) this.gira(1);
    this.mira(e(2) * 1000 * dt, e(3) * 720 * dt, 0.0028);
    return { mx: b(4) ? 0 : e(0), my: -e(1), corre: b(10) || b(6), agacha: this.gag, usa: b(0) || b(2) };
  }
  entrada(dt) {
    const k = this.teclas,
      t = this.tac,
      g = this.mando(dt) || {};
    let x = (k.has('d') || k.has('arrowright') ? 1 : 0) - (k.has('a') || k.has('arrowleft') ? 1 : 0) + t.mx + (g.mx || 0),
      y = (k.has('w') || k.has('arrowup') ? 1 : 0) - (k.has('s') || k.has('arrowdown') ? 1 : 0) + t.my + (g.my || 0);
    const l = hypot(x, y);
    if (l > 1) {
      x /= l;
      y /= l;
    }
    return {
      mx: sin(this.cy) * y - cos(this.cy) * x,
      mz: cos(this.cy) * y + sin(this.cy) * x,
      r: this.T.p.esc ? null : this.cy,
      corre: k.has('shift') || t.corre || g.corre,
      agacha: k.has('c') || k.has('control') || t.agacha || g.agacha,
      usa: k.has('e') || t.usa || g.usa,
      lado: x,
    };
  }
  // ---------- sonido ----------
  rel(x, y, z) {
    const c = this.oido;
    return [x - c.x, y - c.y, z - c.z];
  }
  son(n, x, y, z, o = {}) {
    // con una pared en medio llega apagado
    const c = this.oido,
      tapa = !vista(x, z, c.x, c.z, this.T.door),
      v = tapa ? this.rodeo(x, z) : null;
    if (!v) return this.snd.play(n, { ...o, g: (o.g ?? 1) * (tapa ? 0.5 : 1) * 1.7, at: this.rel(x, y, z), lpf: tapa ? 480 : o.lpf || 0 });
    this.snd.play(n, { ...o, g: (o.g ?? 1) * 1.7 * v.g, at: this.rel(v.x, y, v.z), lpf: min(v.f, o.lpf || 2e4) });
  }
  // El sonido no atraviesa la pared: sale por la puerta. Se oye desde el último hueco a la vista, tan lejos como todo el
  // camino recorrido y más sordo por cada esquina que dobla.
  rodeo(x, z) {
    const c = this.oido,
      D = this.T.door,
      M = (this.rod ||= new Map()),
      id = [x, z, c.x, c.z].map((v) => Math.round(v)).join(),
      h = M.get(id);
    if (h && h.t > this.t - 3) return h.v;
    if (M.size > 60) M.clear();
    let v = null;
    const R = camino(c.x, c.z, x, z);
    if (R?.length) {
      let L = 0,
        esq = 0,
        px = c.x,
        pz = c.z,
        h = null,
        cor = false;
      for (const [a, b] of [...R, [x, z]]) {
        if ((a !== x || b !== z) && !vista(px, pz, a, b, D)) cor = true; // una puerta cerrada por medio
        L += hypot(a - px, b - pz);
        if (!h && !vista(a, b, c.x, c.z, D)) h = [px, pz];
        [px, pz] = [a, b];
      }
      // cuántas veces dobla de verdad
      let q = [c.x, c.z];
      const P = [...R, [x, z]];
      for (let i = 1; i < P.length; i++)
        if (!vista(q[0], q[1], ...P[i], D)) {
          esq++;
          q = P[i - 1];
        }
      if (h && !cor && L < 30) {
        const d = hypot(h[0] - c.x, h[1] - c.z) || 1;
        v = {
          x: c.x + ((h[0] - c.x) / d) * L,
          z: c.z + ((h[1] - c.z) / d) * L,
          f: max(500, 2600 * 0.6 ** (esq - 1)),
          g: max(0.6, 1 - 0.08 * esq),
        };
      }
    }
    M.set(id, { t: this.t, v });
    return v;
  }
  di(t) {
    this.caption(t);
  }
  // lo que añade el suelo a la pisada: el chasquido del azulejo, la tabla hueca, la chapa que canta, el roce de la moqueta
  piso(m, c, o = {}) {
    const S = this.snd,
      a = random();
    if (m === 'azu') S.hiss({ d: 0.025, g: c * 0.16, f: 3600 + a * 1400, ...o });
    else if (m === 'tab') {
      S.tone({ f: 118 + a * 30, to: 70, type: 'triangle', d: 0.1, g: c * 0.3, ...o });
      if (a < 0.12) S.play('crujido' + Math.floor(random() * 7), { g: c * 0.5, rate: 1.3, at: [0, -1.4, 0.2] });
    } else if (m === 'cha') S.tone({ f: 410 + a * 160, to: 330, type: 'triangle', d: 0.16, g: c * 0.09, ...o });
    else S.hiss({ d: 0.07, g: c * 0.1, f: 520 + a * 200, type: 'lowpass', ...o });
  }
  donde(x, z) {
    const a = giro(atan2(x - this.T.p.x, z - this.T.p.z), this.cy);
    return abs(a) < 0.7 ? 'delante' : abs(a) > 2.4 ? 'detrás' : a > 0 ? 'a tu izquierda' : 'a tu derecha';
  }
  aviso(t, c = '') {
    const e = this.q('.t-aviso');
    e.textContent = t;
    e.className = 't-aviso on ' + c;
    clearTimeout(this.avT);
    this.avT = setTimeout(() => e.classList.remove('on'), 4200);
  }
  // ---------- lo que ocurre ----------
  eventos(L) {
    const S = this.snd,
      T = this.T,
      p = T.p;
    for (const e of L)
      switch (e.type) {
        case 'encargo':
          this.pinta = true;
          if (this.t > 1) {
            S.ring();
            this.aviso('Nuevo encargo: ' + e.e.t.toLowerCase());
          }
          break;
        case 'hecho':
          S.medal();
          this.aviso('Hecho', 'bien');
          this.pinta = true;
          this.vib(40);
          break;
        case 'recoge':
          S.medal();
          this.pinta = true;
          this.aviso('Lo llevas encima. ' + e.e.t + '. Con las manos ocupadas corres menos', 'bien');
          this.vib(40);
          break;
        // ---- lo especial de cada noche ----
        case 'nana':
          this.musica = S.play('nana', { g: 0.8, at: [0, 1.2, 0] });
          this.aviso('Suena la nana: mientras dure, ninguno se mueve. Aléjate de aquí', 'mal');
          this.di('[una caja de música por todo el local]');
          break;
        case 'nana_calla':
          try {
            this.musica?.stop();
          } catch {
            /* ya había acabado */
          }
          S.glitch();
          this.E.corte = 0.7;
          this.di('[la música se corta y todos echan a andar hacia donde estabas]');
          break;
        case 'fuga':
          S.play('golpes', { g: 0.7, rate: 0.6 });
          S.hiss({ d: 2.2, g: 0.3, f: 1200, to: 300 });
          this.aviso('Ha reventado una tubería: baños y pasillo izquierdo inundados. El agua borra tu olor, pero chapotea', 'mal');
          break;
        case 'corte':
          S.riser();
          this.di('[algo ha arrancado los cables]');
          break;
        case 'voz_falsa': {
          const d = hypot(e.x - p.x, e.z - p.z);
          this.son('voz_falsa_' + e.n, e.x, 1.6, e.z, { g: 1.5, rate: 0.9 });
          this.di(`[la voz de Marga, ${this.donde(e.x, e.z)}, a ${Math.round(d)} m: «${FALSA[e.n]}»]`);
          if (!this.voces.una) this.aviso('Alguien te llama. Marga nunca está en el local', 'mal');
          this.voces.una = 1;
          break;
        }
        case 'voz_calla':
          this.di('[la voz se ríe y se calla]');
          this.son('risa_nina', p.x + 6, 1.5, p.z, { g: 0.5, rate: 0.7 });
          break;
        case 'voz_trampa':
          S.sting();
          S.glitch();
          this.E.corte = 1;
          this.giba = 0.7;
          this.stat = 0.4;
          this.aviso('Aquí no hay nadie. Era una trampa: vienen', 'mal');
          break;
        case 'traje':
          if (!this.voces.traje) this.aviso('El traje del taller no está en su silla. No lo toques ni lo alumbres mucho', 'mal');
          this.voces.traje = 1;
          if (hypot(e.x - p.x, e.z - p.z) < 9) this.son('crujido3', e.x, 1.4, e.z, { g: 0.8, rate: 0.7 });
          break;
        case 'traje_grita':
          this.son('grito_tima', e.x, 1.7, e.z, { g: 0.9, rate: 0.62 });
          this.giba = 1;
          this.stat = 0.18;
          this.E.corte = 0.8;
          this.vib([80, 40, 160]);
          this.aviso('El traje ha gritado. Lo han oído todos', 'mal');
          break;
        case 'sirena':
          for (const t of [0, 1.25]) S.tone({ f: 330, to: 640, type: 'sawtooth', t, d: 1.15, a: 0.15, g: 0.13, lp: 1500, wet: 0.6 });
          this.aviso('Sirena: cuando se ponga rojo, no te muevas', 'mal');
          break;
        case 'roja':
          S.glitch();
          this.el.classList.add('roja');
          this.q('.t-roja').hidden = false;
          this.vib(120);
          break;
        case 'roja_pilla':
          S.sting();
          this.giba = 0.8;
          this.aviso('Te has movido. Ya saben dónde estás', 'mal');
          break;
        case 'roja_fin':
          this.el.classList.remove('roja');
          this.q('.t-roja').hidden = true;
          break;
        case 'falla':
          S.denied();
          S.play('golpes', { g: 0.5, at: [sin(this.cy) * 0.6, -0.2, cos(this.cy) * 0.6] });
          this.di('[un golpe metálico que se oye en todo el pasillo]');
          this.giba = max(this.giba, 0.4);
          this.vib(60);
          break;
        case 'sonar':
          if (e.d < 22) this.onda(e);
          break;
        case 'eco':
          S.tone({ f: 2900, to: 700, d: 0.5, g: 0.09, wet: 0.7 });
          this.giba = max(this.giba, 0.25);
          this.vib([20, 40, 20]);
          this.di('[el sonar de Otto te ha tocado mientras te movías]');
          break;
        case 'acorrala':
          S.riser();
          this.aviso('Llevas demasiado aquí. Saben dónde estás: sal', 'mal');
          this.di(`[pasos que vienen derechos hacia ti, ${this.donde(e.x, e.z)}]`);
          break;
        case 'tic':
          S.tic(e.v);
          if (e.v > 0.7) this.vib(12);
          break;
        case 'pin':
          S.tic(1.6);
          S.play('crujido2', { g: 0.5, rate: 1.7, at: [sin(this.cy) * 0.6, -0.2, cos(this.cy) * 0.6] });
          this.vib(35);
          break;
        case 'bomba':
          S.play('goteo', { g: 0.5 + e.v * 0.6, rate: 0.6 + e.v * 0.7, dur: 0.3, at: [sin(this.cy) * 0.6, -0.2, cos(this.cy) * 0.6] });
          break;
        case 'cruje': // el traje va a girar la cabeza
          S.play('crujido2', { g: 0.9, rate: 0.55, at: this.rel(11.1, 1.4, -15.1) });
          this.di('[la tela cruje: va a mirar]');
          break;
        case 'mira':
          S.tone({ f: 62, to: 55, type: 'sawtooth', d: 0.9, g: 0.12, wet: 0.6 });
          break;
        case 'organo':
          S.tone({ f: [147, 175, 131, 156, 117][e.i % 5], type: 'square', d: e.l ? 0.62 : 0.2, a: 0.02, g: e.yo ? 0.1 : 0.16, wet: 0.8 });
          if (!e.yo && !e.i) this.di(`[el órgano toca: ${e.sec.map((l) => (l ? 'largo' : 'corto')).join(', ')}]`);
          break;
        case 'organo_mal':
          for (const f of [98, 104, 139]) S.tone({ f, type: 'sawtooth', d: 1.1, g: 0.12, wet: 0.8 });
          this.di('[el órgano desafina a todo volumen]');
          this.giba = max(this.giba, 0.5);
          break;
        case 'trabaja':
          S.play('crujido' + Math.floor(random() * 7), { g: 0.5, at: [sin(this.cy) * 0.6, -0.2, cos(this.cy) * 0.6] });
          break;
        case 'hora':
          S.hour();
          this.pinta = true;
          this.hora?.(e.h);
          break;
        case 'fallo':
          this.E.corte = 1.4;
          S.play('risa_nina', { g: 0.7, at: [-sin(this.cy) * 2, 0, -cos(this.cy) * 2] });
          this.aviso(e.n > 1 ? 'Dejaste encargos sin hacer. Ellos lo saben.' : 'Dejaste un encargo sin hacer. Ellos lo saben.', 'mal');
          break;
        case 'paso': {
          const c = e.agacha ? 0.12 : e.corre ? 0.75 : 0.34,
            m = PISO[sala(p.x, p.z)];
          S.play('paso' + Math.floor(random() * 8), {
            g: c * (m ? 1 : 0.8),
            rate: { azu: 1.5, tab: 1.05, cha: 1.32 }[m] || 1.15 + random() * 0.15,
            at: [0, -1.5, 0.01],
            lpf: e.agacha ? 700 : { azu: 5200, tab: 1700, cha: 3400 }[m] || 1100,
          });
          this.piso(m, c);
          if (e.agua) S.hiss({ d: 0.22, g: 0.1 + c * 0.25, f: 1800, to: 500 });
          break;
        }
        case 'ahogo':
          S.play('respira', { g: 1.1, rate: 1.3 });
          this.di(p.esc ? '[no aguantas más sin respirar]' : '[te falta el aire]');
          break;
        case 'linterna':
          S.click();
          if (e.sola) this.aviso('La linterna se ha quedado sin pila. Apagada se recarga sola.');
          break;
        case 'nada':
          S.denied();
          break;
        case 'puerta': {
          const x = e.s === 'L' ? -4 : 4;
          this.son(e.on ? 'puerta_cierra' : 'puerta_abre', x, 1.2, 13, { g: 1 });
          if (e.on) this.giba = max(this.giba, 0.25);
          break;
        }
        case 'cam':
          S.monitor(e.i != null);
          this.stat = 0.9;
          this.q('.t-cam').hidden = e.i == null;
          if (e.i != null) {
            this.q('.t-cam b').textContent = CAMARAS[e.i].n;
            this.sueltaRaton();
          } else this.captura();
          break;
        case 'esconde':
          S.play('crujido2', { g: 0.8 });
          this.cy = e.e.r;
          this.cp = 0;
          this.aviso(this.tactil ? 'Mantén Correr para no respirar' : 'Mantén Mayúsculas para no respirar');
          break;
        case 'sale':
          S.play('crujido4', { g: 0.7 });
          break;
        case 'bote':
          S.play('toctoc', { g: 0.25, rate: 2.2 });
          break;
        case 'tira': {
          S.hiss({ d: 0.25, g: 0.2, f: 900, to: 2400 });
          const m = this.E.botella();
          this.s.add(m);
          this.vuelan.push({ m, x0: p.x, z0: p.z, x: e.x, z: e.z, t: 0, d: 0.25 + hypot(e.x - p.x, e.z - p.z) / 14 });
          break;
        }
        case 'rompe':
          this.cristal(e.x, e.z);
          break;
        case 'voz':
          this.q('.t-voz').hidden = false;
          this.vzt = this.t + 0.9;
          break;
        case 'limpio':
          this.di('[ya no hueles a nada]');
          this.aviso('El tiburón no podrá seguirte durante un rato', 'bien');
          break;
        case 'rastrea':
          this.son('respira', e.x, 1.4, e.z, { g: 1.2, rate: 0.7 });
          this.di(`[Tiko olfatea tu rastro, ${this.donde(e.x, e.z)}]`);
          break;
        case 'olisquea':
          S.riser();
          if (e.who === 'tiko') {
            this.di('[Tiko olfatea justo delante. No oye: huele]');
            this.aviso(T.t < T.limpio || T.t - p.desde > 12 ? 'Quieto. Ya casi no hueles' : 'Te huele. Sal y corre', 'mal');
            break;
          }
          this.di(`[${NOMBRE[e.who]} se para a escuchar justo delante. No respires]`);
          this.aviso(this.tactil ? 'Mantén Correr: no respires' : 'Mantén Mayúsculas: no respires', 'mal');
          this.vib([30, 60, 30]);
          break;
        case 'sevahu':
          this.di('[los pasos se alejan]');
          break;
        case 'alerta':
          if (hypot(e.x - p.x, e.z - p.z) < 16) {
            this.son('crujido' + Math.floor(random() * 7), e.x, 1.6, e.z, { g: 1.1 });
            this.di(`[algo te ha oído, ${this.donde(e.x, e.z)}]`);
          }
          break;
        case 'sale_bicho':
          if (e.who === 'quinto') {
            this.son('puerta_cierra', 11.1, 0.4, -15.1, { g: 0.9, rate: 0.5 });
            this.son('crujido3', 11.1, 1.2, -15.1, { g: 1.2, rate: 0.5 });
            this.di('[alguien se levanta en el taller y arrastra una pierna]');
            if (this.bi.quinto) this.bi.quinto.alza = 0;
            this.aviso('Remiendo se ha levantado de su silla. Ya no hay traje que tapar', 'mal');
            break;
          }
          if (e.who === 'tiko') this.son('senuelo', -15, 1, -5, { g: 1, rate: 0.7 });
          else this.son('nana', 0, 1.5, -13, { g: 0.8, rate: 0.8 });
          this.di(e.who === 'tiko' ? '[suena música en el Rincón Marino]' : '[algo baja del escenario]');
          break;
        case 'caza':
          // primero nada: se va la luz, se calla todo y la vista se te clava. Luego, el grito
          S.hush(0.05);
          this.descubre = { t: 0, e };
          this.E.corte = 0.3;
          this.di(e.who === 'otto' ? '[Otto te ha localizado]' : `[${NOMBRE[e.who]} te ha visto]`);
          break;
        case 'acude':
          this.son('crujido' + Math.floor(random() * 7), e.x, 1.6, e.z, { g: 1.2, rate: 0.8 });
          this.di('[el grito ha llamado a otro]');
          break;
        case 'pierde':
          this.di(`[${NOMBRE[e.who]} te ha perdido y te busca]`);
          break;
        case 'huye':
          this.son('grito_tima', e.x, 1.8, e.z, { g: 0.55, rate: 1.3 });
          this.di('[la luz en los ojos espanta a Tima]');
          break;
        case 'golpe': {
          const x = e.s === 'L' ? -4 : 4;
          this.son('golpe_susto', x, 1.4, 13, { g: 0.55, rate: 0.7 });
          this.giba = max(this.giba, 0.35 * max(0, 1 - hypot(x - p.x, 13 - p.z) / 9));
          this.pg = 0.5;
          break;
        }
        case 'afloja':
          this.snd.tone({ f: 98, to: 92, type: 'sine', d: 3.2, a: 0.8, g: 0.09, wet: 0.8 });
          this.di('[se alejan]');
          break;
        case 'aprende':
          this.aviso(MANIAS[e.k].d, 'mal');
          this.snd.tone({ f: 61, to: 55, type: 'sine', d: 2.4, a: 0.05, g: 0.2, wet: 0.7 });
          break;
        case 'marca': // te has salvado: lo dejan arañado, y la segunda vez ya no sirve
          this.son('golpe_susto', p.x, 1.3, p.z, { g: 0.6, rate: e.n > 1 ? 0.55 : 0.9 });
          this.giba = max(this.giba, 0.4);
          if (e.n > 1) this.di('[han reventado la puerta. No volverá a cerrar]');
          else {
            this.di('[unas uñas arañan por fuera]');
            this.rompe(e.i, 1);
          }
          break;
        case 'revienta':
          this.rompe(e.i, 2);
          this.aviso('Ese escondite ya no sirve. Quedan menos', 'mal');
          break;
        case 'acecha':
          if (hypot(e.x - p.x, e.z - p.z) < 14) this.di('[unos pasos se paran. Alguien espera]');
          break;
        case 'semarcha':
          this.di('[deja de golpear y se va]');
          break;
        case 'apagon':
          S.play('apagon', { g: 1 });
          this.aviso('Se ha ido la luz. Rearma el cuadro en el cuarto de máquinas.', 'mal');
          break;
        case 'rearma':
          S.play('puerta_abre', { g: 0.9, rate: 0.7 });
          this.aviso('Vuelve la luz', 'bien');
          break;
        case 'zafa':
          this.muerde(e.who, true);
          this.ag.pul = e.pul;
          break;
        case 'pilla':
          this.muerde(e.who, false, e.esc);
          break;
        case 'gana':
          this.fase = 'gana';
          this.sueltaRaton();
          this.gana(T);
          break;
      }
  }
  cristal(x, z) {
    const S = this.snd,
      d = max(1, hypot(x - this.oido.x, z - this.oido.z) / 3),
      a = giro(atan2(x - this.oido.x, z - this.oido.z), this.cy),
      pan = -sin(a);
    S.hiss({ d: 0.12, g: 0.9 / d, f: 5200, q: 0.6, pan });
    for (let i = 0; i < 9; i++)
      S.tone({
        f: 2200 + random() * 4200,
        t: 0.02 + random() * 0.32,
        d: 0.06 + random() * 0.14,
        g: 0.1 / d,
        type: 'triangle',
        pan,
        wet: 0.6,
      });
    this.di('[la botella se rompe]');
  }
  // cara a cara: la cámara se le clava y no se puede mirar a otro lado
  muerde(who, vive, esc) {
    const p = this.T.p;
    this.fase = 'agarra';
    // a veces el grito no llega al momento: primero la cara, en silencio
    const pre = vive ? 0 : { tima: 0.7, otto: 0.6, tiko: 0.2, quinto: 0.9 }[who] || 0;
    this.ag = { who, vive, t: 0, pre, dur: (vive ? 1.25 : GOLPES[who] ? LARGO : 2.6) + pre, r: this.cy, esc };
    // una de cada tres veces te mata su propia corriente
    const F = window.__chispa;
    this.ag.elec = !vive && who !== 'quinto' && !!GOLPES[who] && (F != null ? !!F : CORRIENTE && random() < 0.34);
    const b = this.T.bi.find((q) => q.k === who);
    this.ag.a = esc ? (this.T.p.esc?.r ?? this.cy) : atan2(b.x - p.x, b.z - p.z);
    if (esc && p.esc) {
      p.x = p.esc.sx;
      p.z = p.esc.sz;
    }
    if (this.T.cam != null) this.T.cam = null;
    this.q('.t-cam').hidden = true;
    this.q('.t-mapa').hidden = true;
    // el quinto primero te mira en silencio: solo se oye su motor
    if (this.bi.quinto) this.bi.quinto.alza = 1; // si te coge a medio levantar, ya está de pie
    if (who === 'quinto') {
      this.snd.hush(0.02);
      this.snd.tone({ f: 46, to: 110, type: 'sawtooth', d: pre + 0.2, a: 0.1, g: 0.09, lp: 500, vib: 8, vibF: 22 });
      if (pre <= 0.3) this.gritoQuinto();
    } else if (pre > 0.3) {
      this.snd.hush(0.02);
      if (who === 'otto') this.snd.play('crujido4', { g: 1.1, rate: 0.6, at: [0, 0, -0.6], t: 0.12 });
      else this.snd.play('respira', { g: 1.3, rate: 1.5, at: [0, 0, -0.4] });
    } else this.snd.scream(who);
    this.world.newBlood();
    this.world.uCo.value = 0;
    this.el.classList.add('agarra');
    if (pre <= 0.3) this.zarpazo(this.ag);
  }
  zarpazo(G) {
    if (G.ya) return;
    G.ya = true;
    if (G.pre > 0.3) G.who === 'quinto' ? this.gritoQuinto() : this.snd.scream(G.who);
    this.giba = 1.4;
    this.flash = 0.18;
    this.stat = 0.35;
    this.vib([250, 40, 400]);
    G.car = G.vive ? null : G.t + 0.85;
  }
  // no es un muñeco: es una persona gritando dentro de un saco de felpa
  gritoQuinto() {
    const S = this.snd;
    const s = S.silencio();
    S.play('grito_tima', { g: 1, rate: 0.42, lpf: 1500, t: s });
    S.play('grito_bruno', { g: 0.8, rate: 0.5, lpf: 2400, t: s + 0.05 });
    S.play('respira', { g: 1.6, rate: 0.55, at: [0, 0, -0.4], t: s + 0.6 });
    S.play('golpe_susto', { g: 0.7, rate: 0.6, t: s });
    // y por encima, el chirrido del metal
    S.tone({ t: s, f: 1900, to: 700, type: 'square', d: 0.9, a: 0.01, g: 0.06, vib: 90, vibF: 41 });
    S.tone({ t: s, f: 1330, to: 2600, type: 'sawtooth', d: 0.7, a: 0.02, g: 0.05, vib: 60, vibF: 29 });
  }
  finAgarra() {
    const G = this.ag,
      T = this.T;
    this.ag = null;
    if (this.rayos) this.rayos.o.visible = false;
    if (this.humo) this.humo.o.visible = false;
    this.E.li.color.set('#ffeccb');
    this.el.classList.remove('agarra');
    if (!G.vive) {
      this.fase = 'fin';
      this.sueltaRaton();
      return this.pierde(G.who, T.hour, G.esc);
    }
    this.fase = 'juega';
    if (G.pul) {
      // la suelta: se oye a la niña y la pulsera se parte
      this.snd.play('risa_nina', { g: 0.8, rate: 0.8, at: [sin(G.a), 0, cos(G.a)] });
      this.di('[una risa de niña, y te suelta]');
      this.aviso('La pulsera de Nela se ha roto. Te ha soltado. ¡Corre!', 'mal');
    } else {
      this.cristal(T.p.x + sin(G.a), T.p.z + cos(G.a));
      this.aviso('Te has zafado con la botella. ¡Corre!', 'mal');
    }
    const b = T.bi.find((q) => q.k === G.who);
    if (this.bi[G.who]) this.bi[G.who].nuevo = true;
    void b;
  }
  // ---------- plano de papel ----------
  plano(on) {
    const m = this.q('.t-mapa');
    m.hidden = on == null ? !m.hidden : !on;
    if (m.hidden) return;
    this.snd.hiss({ d: 0.2, g: 0.18, f: 2600, to: 900 });
    this.dibujaPlano();
  }
  dibujaPlano() {
    const c = this.q('.t-mapa canvas'),
      g = c.getContext('2d'),
      k = 27,
      X = (x) => 600 + x * k,
      Z = (z) => 590 + z * k;
    g.fillStyle = '#cfc4a4';
    g.fillRect(0, 0, 1200, 1080);
    g.textAlign = 'center';
    for (const q in SALAS) {
      const r = SALAS[q].r,
        aq = this.T.enc.some((e) => e.s === q && !e.oculto);
      g.fillStyle = aq ? '#d98f6a' : q === 'oficina' ? '#b8bd94' : '#c4b892';
      g.fillRect(X(r[0]), Z(r[1]), (r[2] - r[0]) * k, (r[3] - r[1]) * k);
      g.fillStyle = '#2a2018';
      g.font = '600 21px Barlow, sans-serif';
      const P = SALAS[q].n.split(' '),
        cx = X((r[0] + r[2]) / 2),
        cz = Z((r[1] + r[3]) / 2),
        T0 = r[2] - r[0] < 5 && P.length > 1 ? P : [SALAS[q].n];
      T0.forEach((t, i) => g.fillText(t, cx, cz + 7 + (i - (T0.length - 1) / 2) * 23));
    }
    g.fillStyle = '#2a2018';
    for (const [x, z, w, d] of TRAMOS) g.fillRect(X(x - w / 2) - 1, Z(z - d / 2) - 1, w * k + 2, d * k + 2);
    g.fillStyle = 'rgba(42,32,24,.2)';
    for (const m of MUEBLES) g.fillRect(X(m.x - m.w / 2), Z(m.z - m.d / 2), m.w * k, m.d * k);
    g.fillStyle = '#2f6b52';
    for (const e of ESCONDITES) {
      g.beginPath();
      g.arc(X(e.x), Z(e.z), 8, 0, 7);
      g.fill();
    }
    g.strokeStyle = '#a01810';
    g.lineWidth = 6;
    for (const e of this.T.enc) {
      if (e.oculto) continue; // eso hay que encontrarlo
      g.beginPath();
      g.arc(X(e.x), Z(e.z), 20, 0, 7);
      g.stroke();
    }
    const p = this.T.p;
    g.save();
    g.translate(X(p.x), Z(p.z));
    g.rotate(PI - this.cy);
    g.fillStyle = '#a01810';
    g.beginPath();
    g.moveTo(0, -20);
    g.lineTo(13, 14);
    g.lineTo(-13, 14);
    g.fill();
    g.restore();
    g.textAlign = 'left';
    g.font = '600 22px Barlow, sans-serif';
    g.fillStyle = '#2a2018';
    g.fillText('Flecha: tú.   Círculo rojo: encargo.   Punto verde: escondite.', 72, 40);
  }
  // ---------- cada fotograma ----------
  plazo(e, d) {
    return `${d} m, antes de las ${(this.T.hour % 12) + 1}`;
  }
  nada() {
    return [Object.assign(document.createElement('li'), { className: 'ok', textContent: 'Nada pendiente. Aguanta y no hagas ruido.' })];
  }
  marcador(I) {
    const T = this.T,
      p = T.p,
      H = (this.h ||= {}),
      put = (k, v, f) => H[k] !== v && ((H[k] = v), f(v));
    put('t', T.hour, (v) => (this.q('.t-hora b').textContent = HOURS[v]));
    put('lg', !!T.guion, (v) => (this.q('.t-m.luz').hidden = !v)); // en las noches, una sola barra
    put('l', Math.round(T.pila), (v) => (this.q('.luz em').style.width = v + '%'));
    put('g', Math.round(T.power), (v) => {
      this.q('.corr em').style.width = v + '%';
      this.q('.corr').classList.toggle('low', v < 25);
    });
    put('b', T.bot, (v) => (this.q('.bot b').textContent = v));
    const L = T.enc.map((e) => ({ e, d: Math.round(hypot(e.x - p.x, e.z - p.z)) }));
    put('e', L.map((q) => q.e.k + q.d).join(), () =>
      this.q('.t-enc').replaceChildren(
        ...(L.length
          ? L.map(({ e, d }) => {
              const li = document.createElement('li');
              li.textContent = e.t;
              const s = document.createElement('small');
              s.textContent = this.plazo(e, d);
              li.append(s);
              return li;
            })
          : this.nada()),
      ),
    );
    const c = this.fase === 'juega' && T.cam == null ? T.cerca() : null;
    put(
      'u',
      c ? c.t + (c.dur ? 1 : 0) + (c.juego || '') + (c.e?.mira > 0 ? 'm' : c.e?.avisa > 0 ? 'a' : c.e?.suena ? 's' : '') : '',
      (v) => {
        this.q('.t-usa').hidden = !v;
        if (v)
          this.q('.t-usa span').textContent = c.dur
            ? `${c.t} (mantén)`
            : c.juego
              ? c.e.mira > 0
                ? 'Te está mirando. No toques nada'
                : c.e.avisa > 0
                  ? 'Suelta'
                  : c.e.suena
                    ? 'El órgano está tocando. Escucha'
                    : `${c.t}: ${JUEGO[c.juego]}`
              : c.punto
                ? `${c.t}: ${c.e.corte ? 'pulsa justo encima de «adiós»' : 'pulsa en la marca'}`
                : c.t;
      },
    );
    put(
      'ag',
      c?.punto ? c.e.z0 + ' ' + c.e.p : c?.juego ? c.juego + Math.round(c.e.p * 10) + c.e.z0 + (c.e.i || 0) + (c.e.sec || []).length : '',
      (v) => {
        this.q('.t-agu').hidden = !v;
        if (!v) return;
        this.q('.t-agu b').style.left = (c.e.z0 - 0.12) * 100 + '%';
        this.q('.t-agu b').hidden = !!c.juego && c.juego !== 'presion'; // aquí la marca se oye, no se ve
        this.q('.t-agu').classList.toggle('corte', !!c.e.corte);
        this.q('.t-agu').dataset.n =
          c.juego === 'presion' || c.juego === 'quieto'
            ? Math.round(c.e.p * 100) + ' %'
            : c.juego === 'ritmo'
              ? `${c.e.i || 0} de ${c.e.sec?.length || 0}`
              : Math.min(3, Math.round(c.e.p * 3)) + ' de 3';
      },
    );
    if (c?.punto || c?.juego) {
      const u = this.q('.t-agu u'),
        cal = c.juego === 'oido' && c.e.a ? max(0, 1 - abs(c.e.a - c.e.z0) / 0.3) : 0;
      u.style.left =
        (c.juego === 'quieto' ? c.e.p : c.juego === 'ritmo' ? min(1, (c.e.hold || 0) / 0.7) : c.juego ? min(1, c.e.a || 0) : T.aguja()) *
          100 +
        '%';
      // quien juega sin sonido lo ve temblar y crecer
      u.style.transform = cal ? `translateX(${((random() - 0.5) * 7 * cal).toFixed(1)}px) scale(${1 + cal * 1.4},${1 + cal * 0.5})` : '';
    }
    put('up', T.usa ? Math.round(T.usa.p * 100) : 0, (v) => {
      this.q('.t-usa i').hidden = !v;
      this.q('.t-usa em').style.width = v + '%';
    });
    const fu = p.esc ? p.aire / T.aireM : p.fuelle / T.fuelleM;
    put('f', Math.round(fu * 50), (v) => {
      this.q('.t-fuelle').hidden = v >= 50;
      this.q('.t-fuelle em').style.width = v * 2 + '%';
      this.q('.t-fuelle').classList.toggle('low', p.sin || !!p.boquea);
    });
    put('r', p.esc ? (p.esc.t === 'mesa' ? 'mesa' : 'taq') : '', (v) => {
      const e = this.q('.t-rendija');
      e.hidden = !v;
      e.className = 't-rendija ' + v;
    });
    // el borde se enciende según lo cerca que están de descubrirte
    const o = this.q('.t-ojo');
    o.style.opacity = (p.esc ? 0 : p.visto * 0.85).toFixed(2);
    o.classList.toggle('caza', p.visto >= 1);
    void I;
  }
  // el peluche: si no lo ves, se mueve. Nunca hace daño y nunca se le ve moverse
  osito(dt) {
    const o = this.pel,
      T = this.T,
      p = T.p,
      ve = ([x, z]) => {
        const d = hypot(x - p.x, z - p.z);
        return d < 1.2 || (abs(giro(atan2(x - p.x, z - p.z), this.cy)) < T.campo + 0.25 && d < 22 && vista(p.x, p.z, x, z, T.door));
      },
      yo = [o.position.x, o.position.z],
      d = hypot(yo[0] - p.x, yo[1] - p.z),
      a = atan2(p.x - yo[0], p.z - yo[1]);
    if (ve(yo) || T.cam != null) {
      if (d < 7 && this.t - (o.v ?? -99) > 6 && T.luz && T.cam == null) {
        // volver a encontrárselo: un crujido de tela y, si ya van varias, la risa
        o.n = (o.n || 0) + 1;
        if (o.n > 1)
          this.son(o.n % 3 ? 'crujido3' : 'risa_nina', yo[0], 0.4, yo[1], { g: o.n % 3 ? 0.5 : 0.4, rate: o.n % 3 ? 1.6 : 0.85 });
        if (o.n === 3) this.di('[ese peluche no estaba ahí]');
      }
      o.v = this.t;
      return;
    }
    // fuera de la vista gira hasta tenerte de frente
    o.rotation.y = a;
    o.cabeza.rotation.set(-0.12, 0, o.n > 3 ? 0.5 : 0.12);
    if ((o.t -= dt) > 0 || this.fase !== 'juega') return;
    o.t = 12 + random() * 16;
    o.sitio = muda(o.sitio, p, ve);
    const [x, z] = PELUCHE[o.sitio];
    o.position.set(x, 0, z);
    o.rotation.y = atan2(p.x - x, p.z - z);
  }
  sustos(dt) {
    // cosas que pasan al azar cuando nadie te persigue
    const T = this.T,
      p = T.p;
    if (T.bi.some((b) => b.e === 'caza') || p.visto > 0.3 || this.fase !== 'juega') return;
    if (T.calma > 0 && T.calma0 - T.calma < 9) return; // justo después de un pico, nada: que se pueda respirar
    if ((this.susto -= dt) > 0) return;
    // antes de cada susto, unos segundos en los que se apaga todo: es el silencio lo que asusta
    if (!this.calla0) {
      this.calla0 = 1;
      this.susto = 2.6 + random() * 3.4;
      return;
    }
    this.calla0 = 0;
    // a veces no pasa nada después del silencio, y a veces vienen dos seguidos
    const v0 = random(),
      falso = v0 < 0.2;
    this.susto = v0 > 0.86 ? 2 + random() * 2 : (27 - T.hour * 2 - min(6, this.night) * 1.5) * (0.5 + random());
    if (falso) return;
    const S = this.snd,
      a = this.cy + PI + (random() - 0.5),
      det = [sin(a) * 1.6, 0, cos(a) * 1.6],
      k = az(
        [
          'susurro',
          'risa',
          'crujido',
          'toc',
          'luz',
          'techo',
          'nuca',
          'pasos',
          'puerta',
          'golpes',
          'cinta',
          ...(this.vi ? ['cascabel', 'papel'] : []),
        ].filter((q) => !this.usados.includes(q)),
      );
    // ninguno se repite hasta que han pasado otros cinco
    this.usados = [k, ...this.usados].slice(0, 5);
    if (k === 'susurro') {
      S.play('susurro' + Math.floor(random() * 3), { g: 0.9, at: det });
      this.di('[alguien susurra detrás]');
    } else if (k === 'risa') {
      S.play('risa_nina', { g: 0.6, at: det.map((v) => v * 3) });
      this.di('[una risa de niña]');
    } else if (k === 'crujido') {
      const n = Math.floor(random() * 7);
      S.play('crujido' + n, { g: 0.8, rate: 0.7 + random() * 0.5, at: det });
      if (random() < 0.5) S.play('crujido' + ((n + 2) % 7), { g: 0.9, rate: 0.65, t: 0.9 + random(), at: det.map((v) => v * 0.6) });
      this.di('[algo cruje muy cerca]');
    } else if (k === 'toc') {
      S.play('toctoc', { g: 0.8, at: det.map((v) => v * 2) });
      this.di('[tres golpes en la pared]');
    } else if (k === 'luz') {
      this.E.corte = 1.1;
      S.glitch();
      this.di('[la luz falla]');
    } else if (k === 'techo') {
      S.overhead();
      this.di('[pasos en el techo]');
    } else if (k === 'nuca') {
      S.play('respira', { g: 0.85, at: det.map((v) => v * 0.25) });
      this.di('[alguien respira en tu nuca]');
    } else if (k === 'puerta') {
      S.play('puerta_abre', { g: 0.7, rate: 0.6, lpf: 1800, at: det.map((v) => v * 4) });
      this.di('[una puerta se abre sola]');
    } else if (k === 'golpes') {
      S.play('golpes', { g: 0.8, rate: 0.8, lpf: 900, at: det.map((v) => v * 4) });
      this.di('[aporrean algo en otra sala]');
    } else if (k === 'cascabel') {
      for (let i = 0; i < 3; i++) S.play('cascabeles', { g: 0.8, rate: 0.72, t: i * 0.9, at: det.map((v) => v * (3.4 - i)) });
      this.di('[unos cascabeles se acercan por detrás]');
    } else if (k === 'papel') {
      for (let i = 0; i < 4; i++)
        S.play('crujido' + (i + 1), { g: 0.5, rate: 2.3, t: i * 0.33 + random() * 0.12, at: det.map((v) => v * 1.6) });
      this.di('[alguien rompe un papel de regalo]');
    } else if (k === 'cinta') {
      S.play('risa_bruno', { g: 0.45, rate: 0.5, lpf: 1100, at: det.map((v) => v * 5) });
      this.di('[una risa grabada, a media velocidad]');
    } else {
      for (let i = 0; i < 5; i++)
        S.play('paso' + (i % 8), { g: 0.9, t: i * 0.5, rate: 0.85, lpf: 800, at: [det[0] * (4 - i * 0.5), 0, det[2] * (4 - i * 0.5)] });
      this.di('[pasos detrás de ti, que se paran]');
    }
  }
  // Corriente: arcos del muñeco a ti y a todo lo que hay cerca, luz azul que falla y, al cortarse, humo y dos ojos en lo oscuro
  electro(G, re, li) {
    const B = this.bi[G.who],
      c = this.cam,
      R = (this.rayos ||= new Rayos(this.s, 14)),
      on = G.rem.luz,
      m = G.t - G.pre,
      L = [];
    li.color.set(on > 0.1 ? '#8fbcff' : '#ffeccb');
    if (on > 0.1 && B) {
      const q = this.save.reduced ? 0.75 : 0.45 + 0.55 * abs(sin(m * 27) * sin(m * 11 + 1));
      re.color.set('#6fa4ff');
      re.intensity = 34 * q;
      li.intensity = 11 + 20 * q;
      L.push(...cuerpo(B.c, 2, 0.028, 0.6)); // pocos y finos: la cara tiene que verse
      // de sus manos y su cabeza a tu cuerpo, por los bordes de lo que ves
      const v = (this.ev3 ||= new THREE.Vector3()),
        h = (this.ev4 ||= new THREE.Vector3());
      for (let i = 0; i < 2; i++) {
        const lado = i % 2 ? 1 : -1;
        B.c.bones[lado > 0 ? 'foreL' : 'foreR']?.getWorldPosition(h);
        v.set(lado * (0.5 + random() * 0.25), (random() - 0.6) * 0.5, -0.62).applyMatrix4(c.matrixWorld);
        L.push([h.x, h.y, h.z, v.x, v.y, v.z, 0.016, 0.7]);
      }
      for (let i = 0; i < 1; i++) {
        const a = random() * 6.28;
        L.push([this.hv.x, this.hv.y - 0.4, this.hv.z, this.hv.x + cos(a) * 1.7, 0.05, this.hv.z + sin(a) * 1.7, 0.03, 0.6]);
      }
      this.stat = max(this.stat, 0.07);
    } else if (m > ACTO + CORTE && B) {
      const u = m - ACTO - CORTE;
      li.intensity = 5 + (random() < 0.12 ? 12 : 0);
      if (random() < 0.16 * (1 - u)) L.push(...cuerpo(B.c, 2, 0.03, 0.7));
    }
    if (this.hv) (this.humo ||= new Humo(this.s)).frame(m - ACTO - 1.2, this.hv);
    R.frame(this.dtr || 1 / 60, c, L);
  }
  // hacia dónde hay más sitio alrededor de un punto, empezando por el lado r (vuelta que hay que dar)
  hueco(x, z, r) {
    let mejor = 0,
      v = -1;
    for (let i = 0; i < 15; i++) {
      const g = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.32,
        l = this.libre(x, z, r + g, 4) - abs(g) * 0.12;
      if (l > v + 0.01) [mejor, v] = [g, l];
    }
    return mejor;
  }
  libre(x, z, a, m) {
    let l = 0.4;
    while (
      l < m &&
      vista(x, z, x + sin(a) * (l + 0.25), z + cos(a) * (l + 0.25), this.T.door) &&
      (l < 0.9 || !choca({ x: x + sin(a) * l, z: z + cos(a) * l }, 0.2, this.T.door))
    )
      l += 0.1;
    return l;
  }
  // deja el escondite como lo han dejado ellos
  rompe(i, n) {
    this.rotos ||= {};
    this.rotos[i]?.removeFromParent();
    this.rotos[i]?.traverse((o) => o.geometry?.dispose());
    this.s.add((this.rotos[i] = destrozo(this.E.mat, i, n)));
  }
  bichos(dt) {
    const T = this.T,
      c = this.oido;
    let cerca = null,
      cd = 99,
      caza = false;
    const malos = [];
    for (const b of T.bi) {
      if ((b.sale == null && !b.pose) || (b.k !== 'quinto' && !this.world.chars[b.k])) continue;
      const B = (this.bi[b.k] ||= this.nace(b)),
        G = this.ag?.who === b.k ? this.ag : null;
      let x = b.x,
        z = b.z,
        r = b.r;
      let e = b.e === 'caza' ? 1 : b.e === 'puerta' ? 3 : b.e === 'aturdido' ? 2 : 0;
      const u = b.fijo || b.hu > 0 ? 2 : b.e === 'busca' || b.e === 'oye' || (b.k === 'bruno' && b.e === 'ronda') ? 3 : 0;
      if (G) {
        const M = G.rem,
          d = M ? 0.95 : 0.86 + 0.6 * exp(-G.t * 9);
        B.morder = G;
        x = T.p.x + sin(G.a) * d;
        z = T.p.z + cos(G.a) * d;
        r = G.a + PI;
        if (M) {
          // la cámara gira a su alrededor y él te sigue; al cargar avanza hacia ti
          G.x = x;
          G.z = z;
          const q = r + M.orb + M.libre * (G.lib ??= this.hueco(x, z, r));
          x += sin(q) * M.av;
          z += cos(q) * M.av;
          r = q + M.cu;
        }
        e = 3;
        B.nuevo = B.nuevo || G.t < 0.05;
      }
      if (!G) B.morder = null;
      const d = hypot(x - c.x, z - c.z);
      B.frame(dt, [b.k, x, z, r, e, u, null, b.dir || 0, 0], this.t, this.cam, d < 9);
      B.c.root.scale.setScalar(ESCALA[b.k]);
      // muriendo, los ojos de Tiko asoman lo justo y casi sin brillo: salidos y encendidos eran dos canicas rojas
      if (G && !G.vive && b.k === 'tiko') {
        B.salta(0.45);
        B.c.eyeMat.emissiveIntensity = 0.45;
      }
      if (G?.rem) B.c.root.position.y -= G.rem.baja;
      B.c.root.visible = d < 26 && !(b.k === 'quinto' && b.e === 'casa' && !b.pose); // en casa está sentado en su silla
      if (b.e !== 'casa') malos.push(b);
      // pasos con peso propio, más sordos tras la pared
      const n = Math.floor(B.f / PI);
      if ((B.pisa ?? n !== B.np) && B.v > 0.4 && b.e !== 'casa' && !G && d < 22) {
        this.son('paso' + Math.floor(random() * 8), x, 0.1, z, {
          g: (b.e === 'caza' ? 1.5 : 1.05) * (b.k === 'quinto' ? 1 : 0.6),
          rate: PESO[b.k] * (0.92 + random() * 0.14) * (PISO[sala(x, z)] === 'azu' ? 1.12 : 1),
        });
        // y cada cuerpo deja su ruido encima: cascos, patas que arañan, garras, chapoteo
        if (this.vi && b.k !== 'tima' && n % 2) this.son('cascabeles', x, 1.2, z, { g: 0.13, rate: 0.8 + random() * 0.1 });
        if (b.k !== 'quinto') this.son('p_' + b.k + (n % 3), x, 0.1, z, { g: b.e === 'caza' ? 0.9 : 0.65, rate: 0.96 + random() * 0.08 });
        else {
          // hierro contra el suelo: un golpe y la pierna que arrastra
          this.son('puerta_cierra', x, 0.1, z, { g: 0.3, rate: 1.35 });
          if (n % 2) this.son('crujido4', x, 0.2, z, { g: 0.55, rate: 1.9 });
          if (n % 5 === 0) this.son('chispa', x, 0.4, z, { g: 0.3, rate: 0.7 });
        }
        if (b.e === 'caza' && d < 7) this.giba = max(this.giba, 0.16 * (1 - d / 7));
      }
      B.np = n;
      // cada uno suena a lo suyo aunque esté parado: respiración, servos, cascos
      if (b.e !== 'casa' && !G && d < 13 && !((B.ruge ||= this.t + random() * 3) > this.t)) {
        const q = b.e === 'caza' ? 0.45 : 1;
        B.ruge = this.t + (2.2 + random() * 3.4) * q;
        const v = random();
        // detrás de una puerta o un tabique y muy cerca: roza
        if (d < 5 && !vista(x, z, this.oido.x, this.oido.z, this.T.door)) this.son('roce', x, 1.2, z, { g: 0.8, rate: 0.85 + random() * 0.3 });
        if (b.k !== 'quinto' && v > 0.55) this.son('m_' + b.k, x, 1.8, z, { g: 0.55 });
        else if (b.k === 'bruno') this.son('respira', x, 1.9, z, { g: 0.9, rate: 0.52 + random() * 0.08 });
        else if (b.k === 'tima') this.son('crujido' + Math.floor(random() * 7), x, 1.7, z, { g: 0.75, rate: 1.5 + random() * 0.4 });
        else if (b.k === 'otto') this.son(v < 0.28 ? 'toctoc' : 'crujido2', x, 1.8, z, { g: 0.5, rate: v < 0.28 ? 2.6 : 0.7 });
        else if (b.k === 'quinto') {
          this.son('respira', x, 1.9, z, { g: 1, rate: 0.4 + random() * 0.05 });
          this.servo(x, z, b.k);
          if (v < 0.35) this.son('crujido2', x, 2, z, { g: 0.5, rate: 2.4 });
        } else this.son('respira', x, 1.4, z, { g: 0.8, rate: 1.7 + random() * 0.3 });
        if (d < 6) this.servo(x, z, b.k);
      }
      // donde está él, la luz falla
      if (b.k === 'quinto' && b.e !== 'casa' && !G && d < 8 && this.fase === 'juega' && !((this.fallo ||= 0) > this.t)) {
        this.fallo = this.t + 2.5 + random() * 4 + d * 0.3;
        this.E.corte = max(this.E.corte || 0, 0.22 + (b.e === 'caza' ? 0.2 : 0));
        this.son('chispa', x, 2.4, z, { g: 0.5, rate: 1.2 + random() * 0.4 });
      }
      // su música: golpes de hierro, como un martillo lejano que se acelera
      if (b.k === 'quinto' && b.e !== 'casa' && !G && d < 14 && this.fase === 'juega' && !((this.yunque ||= 0) > this.t)) {
        this.yunque = this.t + (b.e === 'caza' ? 0.45 : 1.5);
        const q = 1 - d / 14;
        this.snd.tone({ f: 58, to: 44, type: 'sawtooth', d: 0.35, a: 0.005, g: 0.16 * q * q, lp: 260 });
        this.snd.tone({ f: 620, to: 590, type: 'triangle', d: 0.9, a: 0.005, g: 0.025 * q, wet: 0.9 });
      }
      if (b.e === 'caza') caza = true;
      if (b.e !== 'casa' && d < cd) {
        cd = d;
        cerca = b;
      }
      // primera vez que aparece ante la linterna
      if (b.e !== 'casa' && T.miran(b) && d < 9) {
        if (!(this.visto[b.k] > this.t) && b.e !== 'caza' && !G) {
          this.snd.play('golpe_susto', { g: 0.4, rate: 0.75 });
          this.stat = max(this.stat, 0.04);
        }
        this.visto[b.k] = this.t + 25;
      }
    }
    // el silencio avisa: si uno anda cerca y no lo ves, el local se calla antes de que oigas sus pasos
    const mudo =
      (this.mudo = max(0, (this.mudo || 0) - dt)) > 0 || (cerca && !caza && cd < 10 && this.fase === 'juega' && !T.miran(cerca)) ? 0.05 : this.calla0 && !caza ? 0.02 : T.calma > 0 ? 0.3 : 0.42;
    if (this.C?.peligro !== false && this.fase === 'juega') {
      this.amb = am(this.amb ?? 0.42, mudo, mudo < 0.1 ? 0.9 : 0.35, dt);
      this.snd.level('ambient', this.amb, 0.3);
    }
    // el que está más cerca trae su música
    for (const k of ['bruno', 'tima', 'otto', 'tiko']) {
      const v = cerca?.k === k && cerca.e !== 'acecho' && this.fase === 'juega' ? max(0, 1 - cd / 13) : 0;
      this.snd.level('tema_' + k, v * v * 0.34 * { bruno: 0.9, tima: 2, otto: 1.35, tiko: 1.05 }[k], 0.8);
    }
    const te = caza ? max(0.55, 1 - cd / 16) : cerca ? max(0, 0.75 * (1 - cd / 9)) : 0;
    this.miedo = am(this.miedo, te, 2.5, dt);
    // cuando algo te caza, la pantalla se queda limpia: ni encargos ni botones que no sean de huir
    this.el.classList.toggle('cazado', caza);
    this.snd.level('dread', T.apagon ? 0.12 : min(0.32, this.miedo * 0.4), 0.8);
    this.snd.level('breath', T.p.esc || T.p.sin ? 0.13 : caza ? 0.09 : 0, 0.4);
    if (this.miedo > 0.18 && (this.lat -= dt) < 0) {
      this.lat = 1.05 - this.miedo * 0.6;
      this.snd.heart(0.45 + this.miedo * 0.6);
    }
    return malos;
  }
  // De vez en cuando, en un rato de calma, hay alguien de pie al fondo mirándote. Parpadea la luz y ya no está.
  // No hace daño ni cuenta para nada: es miedo y ya
  aparicion(dt) {
    const T = this.T,
      p = T.p,
      o = this.E.ente;
    this.apT ??= 35 + random() * 30;
    if (this.fase !== 'juega' || this.C) {
      o.visible = false;
      return;
    }
    if (o.visible) {
      this.apV += dt;
      const d = hypot(o.position.x - p.x, o.position.z - p.z);
      if (this.apV > 1.5 || d < (o.position.y > 1 ? 2.6 : 3.6) || T.cam != null) {
        o.visible = false;
        this.E.corte = max(this.E.corte || 0, 0.55);
        this.stat = max(this.stat, 0.12);
        this.snd.play('respira', { g: 1.2, rate: 0.6, at: [0, 0, 0.6], t: 0.35 });
        this.apT = 55 + random() * 50;
      }
      return;
    }
    if ((this.apT -= dt) > 0 || p.esc || p.corre || T.cam != null || T.apagon) return;
    this.apT = 1.5;
    if (T.bi.some((b) => b.e === 'caza' || (b.e !== 'casa' && hypot(b.x - p.x, b.z - p.z) < 10))) return;
    // primero el local se queda mudo un momento; luego, aparece
    if (!this.apAviso) {
      this.apAviso = true;
      this.mudo = 2.6;
      this.apT = 1.7;
      return;
    }
    // en la dirección en la que miras, lo más lejos que se vea
    const a = this.cy + (random() - 0.5) * 0.3;
    for (let d = 7; d >= 4; d -= 1) {
      const x = p.x + sin(a) * d,
        z = p.z + cos(a) * d;
      if (!pisable(x, z, 0.5) || !vista(p.x, p.z, x, z, T.door)) continue;
      // nunca igual: de pie, solo los ojos en lo oscuro, o colgado del techo boca abajo
      let v = floor(random() * 3);
      if (v === this.apUlt) v = (v + 1) % 3;
      this.apUlt = v;
      this.E.entero(v !== 1);
      o.position.set(x, v === 2 ? 3.35 : 0, z);
      o.rotation.set(0, a + PI, v === 2 ? PI : 0);
      o.visible = true;
      this.apAviso = false;
      this.apV = 0;
      this.E.corte = max(this.E.corte || 0, 0.18);
      this.snd.tone({ f: 52, to: 39, type: 'sawtooth', d: 1.5, a: 0.3, g: 0.13, lp: 240 });
      this.snd.play('susurro0', { g: 0.9, rate: 0.6 });
      return;
    }
  }
  nace(b) {
    if (b.k === 'quinto') return new Quinto(this.E.mat, this.s);
    const B = new Bicho(this.world, b.k, this.s);
    B.c.root.scale.setScalar(ESCALA[b.k]);
    B.carne = true; // a pie cada uno tiene su postura y corre a su manera
    return B;
  }
  // motores viejos: un zumbido corto con el tono de cada uno
  servo(x, z, k) {
    const a = giro(atan2(x - this.T.p.x, z - this.T.p.z), this.cy),
      f = { quinto: 60, bruno: 90, tima: 210, otto: 150, tiko: 120 }[k] * (0.9 + random() * 0.2);
    this.snd.tone({
      f,
      to: f * (random() < 0.5 ? 1.5 : 0.7),
      type: 'sawtooth',
      d: 0.35,
      a: 0.05,
      g: 0.035,
      lp: 900,
      wet: 0.4,
      vib: 6,
      vibF: 34,
      pan: -sin(a),
    });
  }
  // el sonar de Otto: chasquido desde su sitio y una cortina de luz que crece por la sala
  onda(e) {
    const g = max(0.12, 1 - e.d / 22);
    for (const t of [0, 0.09, 0.18])
      this.snd.tone({
        f: 3400,
        to: 1500,
        type: 'triangle',
        t,
        d: 0.05,
        g: 0.11 * g,
        wet: 0.8,
        pan: -sin(giro(atan2(e.x - this.T.p.x, e.z - this.T.p.z), this.cy)),
      });
    if (e.d < 12) this.di(`[chasquido de sonar, ${this.donde(e.x, e.z)}: no te muevas]`);
    const m = new THREE.Mesh(
      (this.geoOnda ||= new THREE.CylinderGeometry(1, 1, 1, 72, 1, true)),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: { a: { value: 1 } },
        vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec2 u;uniform float a;void main(){float s=.55+.45*sin(u.y*70.);float b=pow(1.-u.y,6.)*.85+pow(1.-u.y,1.5)*.22*s;gl_FragColor=vec4(vec3(.25,.95,1.)*b*a,1.);}',
      }),
    );
    m.position.set(e.x, 1.27, e.z);
    m.userData.t = 0;
    this.s.add(m);
    (this.ondas ||= []).push(m);
  }
  mueveOndas(dt) {
    if (!this.ondas) return;
    this.ondas = this.ondas.filter((m) => {
      const t = (m.userData.t += dt),
        r = 0.3 + t * 9;
      m.scale.set(r, 2.5, r);
      m.material.uniforms.a.value = max(0, 1 - t);
      if (t < 1) return true;
      this.s.remove(m);
      m.material.dispose();
      return false;
    });
  }
  // La caja de música del abeto: suena a ratos, a trozos para que siga en su sitio aunque andes. Si alguno ronda el árbol, se arrastra
  villancico(dt) {
    const V = this.vi;
    if (!V) return;
    if (V.voz > 0 && (V.voz -= dt) <= 0) {
      this.snd.play('voz_navidad', { g: 0.8, at: [0, 2.4, 0.6] });
      [
        'Megafonía: Feliz Navidad, de parte de La Luna de Queso.',
        'Hay un regalo con tu nombre debajo del árbol.',
        'No lo abras. Ya se ha abierto solo.',
      ].forEach((q, i) => setTimeout(() => this.s && this.fase === 'juega' && this.di(q), i * 3400));
    }
    if ((V.t -= dt) > 0) return;
    const cerca = this.T.bi.some((b) => hypot(b.x - ABETO.x, b.z - ABETO.z) < 5.5 && b.e !== 'casa'),
      rate = cerca ? 0.8 : 1,
      d = this.snd.buf.villancico?.duration || 0;
    if (!d || this.T.apagon || this.T.bi.some((b) => b.e === 'caza')) return void (V.t = 4);
    if (!V.o) this.di('[una caja de música toca un villancico, a lo lejos]');
    this.son('villancico', ABETO.x, 0.8, ABETO.z, { g: 0.85, rate, off: V.o, len: 2 });
    V.o += 2;
    V.t = 2 / rate;
    if (V.o > d - 2) {
      V.o = 0;
      V.t = 35 + random() * 45;
    }
  }
  frame(dt) {
    const T = this.T,
      p = T.p;
    this.t += dt;
    if (this.vzt && this.t > this.vzt) {
      this.vzt = 0;
      this.q('.t-voz').hidden = true;
    }
    if (this.oreja && this.fase === 'juega' && !this.quieto) {
      const v = this.oreja.lee(dt);
      if (v > 0) T.habla(v);
    }
    let I = null;
    if (this.fase === 'juega' && !this.quieto) {
      I = this.entrada(dt);
      const x = p.x,
        z = p.z;
      T.tick(dt * (this.vel || 1), I);
      this.andado += hypot(p.x - x, p.z - z);
      this.oido = { x: this.cam.position.x, y: this.cam.position.y, z: this.cam.position.z };
      this.eventos(T.drain());
      if (this.fase === 'gana') return;
    }
    this.oido ||= { x: p.x, y: 1.6, z: p.z };
    if (this.fase === 'juega') this.villancico(dt);
    this.camara(dt, I);
    if (!this.s) return;
    const cam = T.cam != null ? this.camV : this.cam;
    this.oido = { x: cam.position.x, y: cam.position.y, z: cam.position.z };
    const eco = T.p.esc ? 'seco' : ECO[sala(T.p.x, T.p.z)] || 'local';
    if (eco !== this.eco) this.snd.acustica((this.eco = eco));
    const malos = this.bichos(dt);
    this.aparicion(dt);
    this.mueveOndas(dt);
    this.snd.turn(PI - this.cy);
    this.E.paso(dt, cam, T, malos);
    for (const s of ['L', 'R'])
      if (this.E.pu[s].cae) {
        this.E.pu[s].cae = false;
        this.giba = max(this.giba, 0.3);
      }
    if (this.pg > 0) {
      this.pg -= dt;
      for (const s of ['L', 'R'])
        if (T.door[s]) this.E.pu[s].m.position.x = (s === 'L' ? -4 : 4) + (random() - 0.5) * 0.05 * (this.pg > 0 ? 1 : 0);
    }
    for (const v of this.vuelan) {
      v.t += dt;
      const u = min(1, v.t / v.d);
      v.m.position.set(v.x0 + (v.x - v.x0) * u, 1.45 + 1.1 * u - 2.5 * u * u, v.z0 + (v.z - v.z0) * u);
      v.m.rotation.set(v.t * 11, v.t * 4, 0);
      if (u >= 1) {
        v.m.removeFromParent();
        v.m.geometry.dispose();
      }
    }
    this.vuelan = this.vuelan.filter((v) => v.t < v.d);
    this.sustos(dt);
    if (this.pel) this.osito(dt);
    if (this.esp) {
      const q = this.esp.frame(this.ag || T.cam != null ? 0 : dt, p, this.cy);
      if (q === 'primera') {
        this.snd.play('susurro1', { g: 0.35, rate: 0.7, at: [0, 0, 1.5] });
        this.miedo = max(this.miedo, 0.5);
      } else if (q === 'cerca') {
        this.snd.play('respira', { g: 0.9, rate: 0.6, at: [0, 0, 0.7] });
        this.di('[en el espejo hay alguien detrás de ti]');
        this.miedo = max(this.miedo, 0.8);
      } else if (q === 'fin') {
        this.snd.play('toctoc', { g: 0.8, rate: 0.6, at: [-1, 0, 0.4] });
        this.di('[golpes, desde el otro lado del espejo]');
      }
    }
    if (this.guia.length && this.fase === 'juega') {
      const [t, ok] = this.guia[0];
      if (!this.tg) this.aviso(t, 'guia');
      this.tg += dt;
      if (this.tg > 3.5 && ok()) {
        this.guia.shift();
        this.tg = 0;
      } else if (this.tg % 9 < dt) this.aviso(t, 'guia');
    }
    this.marcador(I);
    if (!this.q('.t-mapa').hidden && (this.tm = (this.tm || 0) - dt) < 0) {
      this.tm = 0.2;
      this.dibujaPlano();
    }
    this.stat = max(0, this.stat - dt * 0.9);
    this.giba = max(0, this.giba - dt * 1.6);
    this.flash = max(0, this.flash - dt * 1.4);
    this.fade = min(1, this.fade + dt * 1.1);
    const G = this.ag,
      cc = T.cam != null;
    this.sg = G ? 1 : max(0, (this.sg || 0) - dt * 0.12);
    this.world.pinta3d(this.s, cam, {
      exp: cc ? 3 : this.exp,
      vig: cc ? 0.4 : 0.78 + this.miedo * 0.35,
      stat: (cc ? 0.05 : 0.012) + this.stat + (G ? 0.04 : 0),
      // la sangre salta con cada golpe, no antes
      sangre: this.save.gore && !G?.elec ? this.sg * 0.6 * (G ? (G.vive ? min(1, G.t * 3) : G.t - G.pre > 0.85 ? 1 : 0) : 1) : 0,
      bt: G && !G.vive ? 0.1 + 0.4 * (G.t - G.pre - 0.85) : 1.1,
      ab: 0.35 + this.miedo * 1.1 + this.giba,
      flash: this.save.reduced ? 0 : this.flash,
      fade: G && !G.vive ? min(1, max(0, (G.dur - G.t) * 3)) * (1 - (G.rem?.negro || 0)) : this.fade,
      cam: cc ? 1 : 0,
      fina: { moj: cc ? 0.4 : 1, haz: cc ? null : this.E.li, polvo: 0.02 },
    });
    if (G && G.t >= G.dur) this.finAgarra();
  }
  // El instante en que te ven: silencio, y al volver la luz ya viene gritando
  meVen(dt) {
    const D = this.descubre;
    if (!D) return;
    if (this.ag) return void (this.descubre = null);
    D.t += dt;
    if (D.t > 0.3 && !D.ya) {
      const { who } = (D.ya = D.e),
        b = this.T.bi.find((b) => b.k === who) || D.e;
      this.snd.sting();
      this.snd.play('golpe_susto', { g: 0.8, rate: 0.5 });
      if (who === 'quinto') {
        this.son('grito_bruno', b.x, 1.9, b.z, { g: 1.1, rate: 0.46 });
        this.son('respira', b.x, 1.9, b.z, { g: 1.4, rate: 0.6 });
      } else this.son('grito_' + who, b.x, 1.9, b.z, { g: 1.1 });
      this.giba = 1.1;
      this.stat = max(this.stat, 0.2);
      this.vib([60, 40, 200]);
    }
    if (D.t > 1.5) this.descubre = null;
  }
  camara(dt, I) {
    this.meVen(dt);
    const T = this.T,
      p = T.p,
      c = this.cam,
      G = this.ag,
      li = this.E.li,
      rd = this.save.reduced ? 0.25 : 1;
    if (T.cam != null) {
      const q = CAMARAS[T.cam],
        v = this.camV;
      v.position.set(...q.p);
      v.lookAt(q.a[0] + sin(this.t * 0.35) * 1.6, q.a[1], q.a[2]);
      v.aspect = innerWidth / innerHeight;
      v.updateProjectionMatrix();
    }
    this.alto = am(this.alto, G ? 1.98 : p.esc ? (p.esc.t === 'mesa' ? 0.46 : 1.6) : p.agacha ? 0.95 : 1.62, 9, dt);
    const v = p.v;
    this.paso += v * dt * (p.agacha ? 3.4 : p.corre ? 2.35 : 2.9);
    this.vm = am(this.vm || 0, v / 4.7, 8, dt);
    const bo = this.vm * (p.corre ? 0.06 : 0.042) * rd,
      res = sin(this.t * 1.5) * 0.006;
    let x = p.x,
      z = p.z,
      y = this.alto + sin(this.paso * 2) * bo + res;
    if (p.esc) {
      const d = p.esc.t === 'mesa' ? 0.28 : 0.46;
      x += sin(p.esc.r) * d;
      z += cos(p.esc.r) * d;
    }
    // asomarse: la cabeza sale por la esquina y el cuerpo se queda detrás
    const asX =
      !p.esc && !G && !p.corre && this.fase === 'juega'
        ? (this.teclas.has('x') ? 1 : 0) - (this.teclas.has('z') ? 1 : 0) || this.asM || this.tac.aso || 0
        : 0;
    let as = 0.52;
    while (as > 0.05 && !vista(p.x, p.z, p.x - cos(this.cy) * asX * (as + 0.18), p.z + sin(this.cy) * asX * (as + 0.18), T.door))
      as -= 0.12;
    this.asoma = am(this.asoma || 0, asX * max(0, as), 9, dt);
    x += -cos(this.cy) * this.asoma;
    z += sin(this.cy) * this.asoma;
    y -= abs(this.asoma) * 0.16;
    x += -cos(this.cy) * cos(this.paso) * bo * 0.7;
    z += sin(this.cy) * cos(this.paso) * bo * 0.7;
    this.lad = am(this.lad || 0, (I?.lado || 0) * (v ? 1 : 0), 6, dt);
    const j = this.giba * this.giba * 0.06 * rd;
    c.position.set(x + (random() - 0.5) * j, y + (random() - 0.5) * j, z + (random() - 0.5) * j);
    c.rotation.order = 'YXZ';
    let yaw = this.cy,
      pit = this.cp,
      rol = -this.lad * 0.016 - cos(this.paso) * bo * 0.12 - this.asoma * 0.24,
      fov = (this.save.fov || 72) + (p.corre ? 6 : 0) - (p.calla ? 5 : 0);
    // la vista se estrecha de golpe sobre lo que viene y se abre al echar a correr
    if (this.descubre) fov -= 20 * rd * max(0, 1 - max(0, this.descubre.t - 0.45));
    if (G) {
      G.t += dt;
      if (G.t >= G.pre) this.zarpazo(G);
      if (G.car && G.t > G.car) {
        G.car = null;
        this.snd.play('carne', { g: 1.2, at: [0, -0.1, -0.5] });
      }
      const M =
        !G.vive && GOLPES[G.who]
          ? (G.rem = G.elec ? descarga(G.who, G.t - G.pre, c.position.y) : remate(G.who, G.t - G.pre, c.position.y))
          : null;
      if (M) {
        if (rd < 1) M.rol *= 0.3;
        // arrastra: los dos se mueven mientras haya suelo libre
        const nx = p.x + sin(G.a) * M.va * dt,
          nz = p.z + cos(G.a) * M.va * dt;
        if (M.va && vista(p.x, p.z, p.x + sin(G.a) * 1.7, p.z + cos(G.a) * 1.7, T.door)) ((p.x = nx), (p.z = nz));
        for (const [i, [u, k, rate, g]] of GOLPES[G.elec ? 'descarga' : G.who].entries())
          if ((G.gp || 0) <= i && G.t - G.pre >= ACTO + u) {
            G.gp = i + 1;
            this.snd.play(k, { g: 1.3, rate, at: [0, -0.2, -0.4] });
            this.giba = max(this.giba, g);
            if (g > 0.9) this.vib([120, 30, 200]);
            if (G.who === 'quinto') this.E.corte = max(this.E.corte || 0, 0.45); // la luz se va con cada golpe
          }
      }
      const B = this.bi[G.who],
        q = min(1, G.t * 7),
        f = q * q * (3 - 2 * q);
      const h = B ? B.c.bones.head.getWorldPosition((this.hv ||= new THREE.Vector3())) : c.position;
      // la cámara no se mete dentro: guarda la distancia justa para que se vean los ojos y la boca
      if (M && G.x != null) {
        const q = G.a + PI + M.orb + M.libre * (G.lib || 0),
          l = min(M.d, this.libre(G.x, G.z, q, M.d));
        c.position.set(G.x + sin(q) * l + (random() - 0.5) * j, M.y + (random() - 0.5) * j, G.z + cos(q) * l + (random() - 0.5) * j);
      }
      const lej = hypot(h.x - c.position.x, h.z - c.position.z) || 1,
        quiere = M ? (G.who === 'otto' ? 1.05 : G.who === 'quinto' ? min(0.9, M.d) : G.elec ? 0.98 : 0.78) : (CARA[G.who] || 0.9) * (G.vive ? 1.05 : 1);
      if (B && lej < quiere) {
        const k = quiere / lej;
        c.position.x = h.x - (h.x - c.position.x) * k;
        c.position.z = h.z - (h.z - c.position.z) * k;
      }
      // como en los grandes: al grito, la cara entera encima de ti un instante; luego empieza la escena
      const m = G.t - G.pre,
        encima = M && G.ya && !this.save.reduced && m < 0.8 ? min(1, m / 0.07) * min(1, (0.8 - m) / 0.28) : 0;
      this.encima = encima;
      if (encima > 0 && B) {
        const l2 = hypot(h.x - c.position.x, h.z - c.position.z) || 1,
          f2 = 1 + (0.9 / l2 - 1) * encima;
        c.position.x = h.x - (h.x - c.position.x) * f2;
        c.position.z = h.z - (h.z - c.position.z) * f2;
        c.position.y += (h.y + 0.16 - c.position.y) * encima * 0.85;
        c.position.x += (random() - 0.5) * 0.05 * encima;
        c.position.y += (random() - 0.5) * 0.05 * encima;
      }
      // Tiko es todo morro: por encima sólo se ve una cúpula; se le mira de frente a su cabeza y a la altura de las fauces.
      // Es encuadre, no destello: vale igual con «Reducir destellos»
      const morro = G.who === 'tiko' && M && G.ya && m < 0.8 ? min(1, m / 0.07) * min(1, (0.8 - m) / 0.28) : 0;
      if (morro > 0 && B) {
        const fw = (this.fw ||= new THREE.Vector3()).set(0, 0, 1).applyQuaternion(B.c.bones.head.getWorldQuaternion((this.fq ||= new THREE.Quaternion()))),
          n = hypot(fw.x, fw.z) || 1;
        c.position.x += (h.x + (fw.x / n) * 1.18 - c.position.x) * morro;
        c.position.z += (h.z + (fw.z / n) * 1.18 - c.position.z) * morro;
        c.position.y += (h.y + 0.1 - c.position.y) * morro;
      }
      const dx = h.x - c.position.x,
        dz = h.z - c.position.z,
        dy = h.y + (M ? (M.ay - (G.who === 'quinto' ? 0 : 0.08)) * (1 - encima) + 0.17 * encima - 0.08 * morro : 0.12) - c.position.y;
      yaw = G.r + giro(atan2(dx, dz) + (M ? M.ax : 0), G.r) * f + (M ? M.gy : 0);
      pit = this.cp + (atan2(dy, hypot(dx, dz)) - this.cp) * f;
      rol = sin(G.t * 19) * 0.05 * rd * f * (G.ya ? 1 : 0.1) + (M?.rol || 0);
      fov = 72 - 14 * f - (M ? (G.who === 'quinto' ? 0 : 7 * max(0, min(1, (m - 0.8) / 0.4))) : 8 * min(1, G.t / 2.5)) - 14 * encima; // en la escena se cierra sobre él
      this.giba = max(this.giba, G.ya ? 0.55 : 0.1);
      this.cy = yaw;
      this.cp = max(-1, min(1, pit));
    }
    c.rotation.set(pit, yaw + PI, rol);
    if (abs((this.fv || 72) - fov) > 0.05 || !this.fv) {
      this.fv = am(this.fv || 72, fov, G ? 14 : this.descubre ? 11 : 5, dt);
      c.fov = this.fv;
    }
    c.aspect = innerWidth / innerHeight;
    T.campo = max(0.45, min(1.15, Math.atan(Math.tan((c.fov * PI) / 360) * c.aspect)));
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    // la linterna va en la mano: llega un pelo tarde a donde miras
    this.ly = this.ly == null ? yaw : this.ly + giro(yaw, this.ly) * (1 - exp(-11 * dt));
    this.lp = am(this.lp ?? pit, pit, 11, dt);
    const on = T.luz && !G ? 1 : 0,
      fl = (T.apagon && !T.guion ? 0.3 : 1) * (T.pila < 18 && sin(this.t * 31) * sin(this.t * 7) > 0.3 ? 0.25 : 1),
      tem = this.miedo > 0.6 && sin(this.t * 23) * sin(this.t * 5.1) > 0.75 ? 0.3 : 1;
    // el ojo se adapta: con una pared delante la linterna no la quema
    const libre = (a, m) => {
      let l = 0.5;
      while (l < m && vista(p.x, p.z, p.x + sin(a) * l, p.z + cos(a) * l, T.door)) l += 0.5;
      return l;
    };
    const lejos = min(libre(yaw, 5), libre(yaw - 0.36, 3) * 1.7, libre(yaw + 0.36, 3) * 1.7);
    this.ojo = am(this.ojo ?? 1, max(0.16, min(1, lejos / 4.5)), 7, dt);
    li.intensity = G ? (15 + (G.rem ? 20 * max(0, G.rem.d - 1.2) : 0)) * (G.who === 'quinto' ? 0.4 : 1) : am(li.intensity, on * 74 * fl * tem * this.ojo, 30, dt);
    if (G) {
      // cae al suelo y le da desde abajo
      // desde abajo y de un lado, pero sin quedarse en el suelo cuando estás en alto
      // a Tima, desde el otro lado: por este le quemaba un mechón pegado al foco
      const lado = G.who === 'tima' && !G.vive ? -0.45 : 0.45,
        medio = max(0, min(1, (G.t - G.pre - 0.7) / 0.4)); // la segunda mitad de la muerte
      li.position.set(c.position.x + cos(yaw) * lado, max(0.75, c.position.y * 0.6), c.position.z - sin(yaw) * lado);
      const h = this.hv;
      if (h) li.target.position.set(h.x, h.y, h.z);
      li.angle = 0.5; // solo él: lo demás, negro
      // con la cara encima, la luz le da de frente; y al final de Otto y Tiko, que son oscuros, se acerca a tus ojos
      const tarde =
          G.who === 'otto' || G.who === 'tiko'
            ? max(G.who === 'otto' ? 0.3 * medio : 0, 0.65 * max(0, min(1, (G.t - G.pre - 1.6) / 0.5)))
            : 0,
        e = max(this.encima || 0, G.vive ? 0 : tarde);
      li.position.y += (c.position.y - li.position.y) * e;
      li.angle += 0.35 * e;
      li.target.position.y += 0.22 * e;
      // con la cara encima el foco se echa atrás: a un palmo del hocico la quemaba
      if (h) {
        const k = 0.6 * (this.encima || 0);
        li.position.x += (c.position.x - h.x) * k;
        li.position.z += (c.position.z - h.z) * k;
      }
      li.angle -= 0.22 * (this.encima || 0); // y el haz, sólo a la cara: las manos de delante se comían la foto
      // el hocico claro de Bruno y el pico de Otto se quemaban con la cara encima: a ellos, menos luz
      li.intensity *= 1 + ({ bruno: -0.36, otto: -0.55 }[G.who] ?? 0.35) * (this.encima || 0);
      if (G.who === 'otto' && !G.vive) li.intensity *= 1 + 0.6 * medio; // es el más oscuro
    } else {
      li.angle = 0.62;
      const b = this.vm * 0.02;
      li.position.set(x - cos(yaw) * 0.16, y - 0.16 + sin(this.paso * 2 + 1) * b, z + sin(yaw) * 0.16);
      const q = this.lp + sin(this.paso + 0.5) * b;
      li.target.position.set(
        li.position.x + sin(this.ly) * cos(q) * 6,
        li.position.y + sin(q) * 6 + 0.1,
        li.position.z + cos(this.ly) * cos(q) * 6,
      );
    }
    li.target.updateMatrixWorld();
    // al morir las luces solo llegan hasta él: la pared de detrás se queda negra
    // y llegan siempre hasta él, también cuando se aleja; con la cara encima, ni un palmo más: el fondo, negro
    const dl = this.hv && G ? this.hv.distanceTo(li.position) : 0;
    li.distance = G && !G.vive ? max(3, dl + 1.8) - 1.2 * (this.encima || 0) : 24;
    if (G && !G.vive) li.intensity *= (G.who === 'otto' ? 3 : G.who === 'tiko' ? 2.4 : 2) * max(1, dl / 1.8);
    if (this.E.re) this.E.re.distance = G && !G.vive ? 2.2 : 7;
    // al morir se apaga el local: queda él, recortado sobre negro
    if (!G) this.encima = 0;
    // y mientras hay una aparición se van las luces: queda ella
    this.E.negro = G && !G.vive ? min(1, G.t / 0.25) : this.E.ente.visible ? 0.8 : 0;
    this.ambiente ??= this.s.environmentIntensity;
    this.s.environmentIntensity = this.E.negro ? this.ambiente * 0.1 : this.ambiente;
    // pasado el primer golpe de vista, lo que queda detrás de él se hunde en negro: niebla a su medida, sin luces nuevas
    const hondo = G && !G.vive ? max(0, min(1, (G.t - G.pre - 0.6) / 0.6)) : 0;
    if (this.s.fog) {
      this.niebla ??= this.s.fog.density;
      this.s.fog.density = this.niebla + hondo * max(0, 0.55 / max(1.2, dl) - this.niebla);
    }
    li.intensity *= 1 + 0.15 * hondo;
    if (dt)
      (this.mano ||= new Mano(this.E.mat, this.s)).frame(dt, c, {
        on: T.luz && li.intensity > 2,
        paso: this.paso,
        vm: this.vm,
        corre: p.corre,
        ver: !G && !p.esc && T.cam == null && this.C?.luz !== false && !this.careta,
        gx: giro(this.cy, this.cyA ?? this.cy),
        gy: this.cp - (this.cpA ?? this.cp),
      });
    this.cyA = this.cy;
    this.cpA = this.cp;
    // la luz rebota donde da: un foco sin sombra, del color de esa sala, a un palmo de la pared, el suelo o el techo
    const re = this.E.re;
    if (re) {
      const sp = sin(this.lp),
        cp = max(0.05, cos(this.lp)),
        l = min(lejos / cp, sp < -0.02 ? y / -sp : 99, sp > 0.02 ? (3.1 - y) / sp : 99, 8),
        d = max(0.25, l - 0.55);
      re.position.set(li.position.x + sin(this.ly) * cp * d, max(0.2, y + sp * d), li.position.z + cos(this.ly) * cp * d);
      re.color.set(REBOTE[sala(p.x, p.z)] || '#e0c8a8');
      re.intensity = G ? 0 : (li.intensity * 0.06) / (0.6 + l * 0.16);
      if (G?.rem && this.hv) {
        // contraluz frío a su espalda: la silueta se recorta siempre
        const h = this.hv,
          ux = h.x - c.position.x,
          uz = h.z - c.position.z,
          n = hypot(ux, uz) || 1;
        re.position.set(h.x + (ux / n) * 0.8 - (uz / n) * 0.7, min(2.9, h.y + 0.75), h.z + (uz / n) * 0.8 + (ux / n) * 0.7);
        re.color.set('#a9c4ff');
        re.intensity = 11 * G.rem.contra * (1 - 0.9 * (this.encima || 0)); // con la cara encima no hay pared detrás
        // pasado el primer golpe de vista, el contraluz afloja: a toda potencia encendía la pared de detrás
        if (!G.elec && G.who !== 'quinto') {
          const k = max(0, min(1, (G.t - G.pre - 0.7) / 0.4));
          re.intensity *= 1 - 0.88 * k;
          re.distance = 2.2 - 0.6 * k; // el borde le llega a él; al techo y a la pared, ya no
        }
        if (G.elec) this.electro(G, re, li);
      }
    }
  }
  pon(quieto) {
    this.quieto = quieto;
    this.teclas.clear();
    this.tac.usa = false;
    if (quieto) this.sueltaRaton();
    else if (this.fase === 'juega') this.captura();
  }
  quita() {
    this.ac.abort();
    this.rayos?.quita();
    this.esp?.quita();
    this.esp = null;
    this.humo?.quita();
    this.geoOnda?.dispose();
    this.el.classList.remove('agarra', 'roja');
    clearTimeout(this.avT);
    this.sueltaRaton();
    for (const b of Object.values(this.bi)) b.suelta();
    this.E.quita();
    this.s = null;
    if (this.world.uCo) this.world.uCo.value = 0;
    this.world.cam = this.camVieja;
    this.world.resize();
    this.el.replaceChildren();
    for (const n of ['fan', 'cam', 'buzz', 'breath', 'dread', 'tema_bruno', 'tema_tima', 'tema_otto', 'tema_tiko']) this.snd.level(n, 0);
    this.snd.turn(0);
    this.snd.acustica('local');
  }
}
