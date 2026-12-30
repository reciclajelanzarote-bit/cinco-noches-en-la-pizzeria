// Modo historia: los capítulos vistos por los ojos de quien los vivió. Usa la misma cámara, manos y sonido que la noche a pie.
import { Local } from './local.js';
import { Edificio } from './edificio.js';
import { Relato } from './guion.js';
import { Utileria } from './utileria.js';
import { QUIEN, VOCES, CHIVA, ECO, DESPIDE } from './relato.js';
import { Nela } from './nela.js';
import { vista } from './plano.js';
import { seededRng } from '../engine.js';
import { conAdornos } from '../navidad.js';
const { sin, cos, hypot, atan2, max, random, PI } = Math;
// desde dentro del traje: dos agujeros cortados a mano, felpa por el borde, puntadas y una rejilla rota
const agujero = (cx, cy, rx, ry, k) => {
  const R = seededRng(k),
    B = [],
    P = [],
    N = 26,
    inc = k % 2 ? 0.16 : -0.2;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * PI * 2,
      // almendra caída, con tijeretazos
      e = 1 - 0.24 * Math.abs(cos(a)) ** 3 + (R() - 0.5) * 0.17,
      x = cos(a) * rx * e,
      y = sin(a) * ry * e * (sin(a) < 0 ? 0.8 : 1);
    B.push([cx + x * cos(inc) - y * sin(inc), cy + x * sin(inc) + y * cos(inc)]);
  }
  for (let i = 0; i < 120; i++) {
    const u = (i / 120) * N,
      a = B[Math.floor(u)],
      b = B[Math.ceil(u) % N],
      f = u % 1,
      x = a[0] + (b[0] - a[0]) * f,
      y = a[1] + (b[1] - a[1]) * f,
      l = 0.05 + R() ** 3 * 0.24;
    P.push(
      `M${(x + (x - cx) * 0.05).toFixed(0)} ${(y + (y - cy) * 0.05).toFixed(0)}l${((cx - x) * l + (R() - 0.5) * 34).toFixed(0)} ${((cy - y) * l + R() * 24).toFixed(0)}`,
    );
  }
  return [`M${B.map((q) => q.map((v) => v.toFixed(0)).join(' ')).join('L')}Z`, P.join('')];
};
const [HI, HD] = [agujero(272, 262, 214, 168, 5), agujero(724, 292, 190, 142, 8)];
const CARETA = `<svg viewBox="0 0 1000 562" preserveAspectRatio="xMidYMid slice"><path fill="#090504" fill-rule="evenodd" d="M-300-300H1300V900H-300Z${HI[0]}${HD[0]}"/><path d="${HI[1]}${HD[1]}" stroke="#1a100a" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M96 150l44 26M150 104l30 34M226 78l12 40M884 176l-40 24M838 134l-26 34" stroke="#6a5a3a" stroke-width="4" stroke-linecap="round"/><path d="M560 230L870 380M556 330L800 440M600 170L880 300M700 146L640 436M790 160L720 438" stroke="#0c0807" stroke-width="4" opacity=".7" fill="none"/></svg>`;
const EXTRA = `<div class="t-careta" hidden aria-hidden="true">${CARETA}</div><div class="t-ojos" aria-hidden="true"></div><div class="t-dice" hidden aria-live="polite"><b></b><span></span><small></small></div>
<div class="t-nota" hidden role="dialog" aria-label="Papel"><div><h3></h3><p></p><button type="button" class="btn">Guardar</button></div></div>`;
const RUIDOS = { risa_nina: 'la risa de Nela', ring: 'suena el teléfono' };
export class Cuento extends Local {
  // A: lo de Local, y además cap, desde, notas (ya leídas), alPaso(i), alLeer(id)
  constructor(A) {
    super(A);
    const k = A.save.pieT;
    this.guia =
      A.cap === 1 && !A.desde
        ? [
            [
              A.tactil
                ? 'Mueve el pulgar izquierdo para andar y arrastra a la derecha para mirar.'
                : `Anda con ${['w', 'a', 's', 'd'].map((q) => k[q].toUpperCase()).join(' ')} y mira con el ratón. Con ${k.e.toUpperCase()} coges las cosas.`,
              () => this.andado > 5,
            ],
          ]
        : [];
    this.consejo(this.T.p0);
  }
  consejo(p) {
    if (p?.ayuda) this.guia?.push([p.ayuda, () => this.tg > 8]);
  }
  crea(A) {
    this.dichos = [];
    this.T = new Relato({ cap: A.cap, desde: A.desde || 0, dif: A.save.dif, seed: A.seed, notas: A.notas, hitos: A.hitos });
    this.oido = { x: this.T.p.x, y: 1.6, z: this.T.p.z }; // al seguir desde un paso puede sonar algo nada más empezar
    const C = (this.C = this.T.C);
    this.exp = C.tono.exp;
    this.E = new Edificio(this.world.quality, Math.min(5, A.cap), !!A.save.gore && A.cap >= 4, {
      ...C.tono,
      enc: this.T.todos(),
      sano: A.cap <= 2,
      sin: A.cap < 5 ? ['traje'] : [],
    });
    this.U = new Utileria(this.E, A.cap, this.T);
    this.careta = false;
    if ([1, 3, 5].includes(A.cap)) this.N = new Nela(this.E.mat, this.E.s);
  }
  monta() {
    super.monta();
    this.el.insertAdjacentHTML('beforeend', EXTRA);
    this.el.classList.add('cuento');
    this.el.classList.toggle('manso', !this.C.peligro);
    this.el.classList.toggle('sinluz', this.C.luz === false);
    this.q('.t-hora b').textContent = this.C.ano;
    this.q('.t-hora span').textContent = this.C.t;
    this.h = { t: 0 };
    this.q('.t-dice small').textContent = this.tactil ? 'toca para seguir' : 'Espacio para seguir';
    this.q('.t-dice').onclick = () => this.salta();
    this.q('.t-nota button').onclick = () => this.cierra();
  }
  quita() {
    super.quita();
    this.el.classList.remove('cuento', 'manso', 'sinluz');
  }
  nace(b) {
    const B = super.nace(b);
    conAdornos(B.c, false); // en su historia no es Navidad
    // la sangre llegó después: hasta 1993 están limpios
    if (this.T.cap < 4 && B.c.uB) B.c.uB.value = 0;
    return B;
  }
  // ---------- quién habla ----------
  dice(L) {
    this.dichos.push(...(L || []));
  }
  habla(dt) {
    const e = this.q('.t-dice');
    if (this.hab && (this.hab -= dt) > 0) return;
    const l = this.dichos.shift();
    if (!l) {
      if (this.hab != null) {
        this.hab = null;
        e.hidden = true;
      }
      if (this.fase === 'juega' && !this.viene) this.T.callado();
      return;
    }
    const [q, t, id] = l,
      d = this.snd.say('voz_' + id);
    this.hab = d ? d + (this.dichos.length > 2 ? 0.1 : 0.4) : 1.1 + t.length * 0.055;
    e.hidden = false;
    e.dataset.q = q;
    e.firstChild.textContent = QUIEN[q];
    e.children[1].textContent = t;
    if (q === 'nelac' || q === 'ansc') this.snd.hiss({ d: 0.3, g: 0.1, f: 2400 });
  }
  salta() {
    if (!this.hab) return;
    this.hab = 0.05;
    this.snd.hangUp();
  }
  // ---------- lo que pasa ----------
  eventos(L) {
    super.eventos(
      L.filter(
        (e) =>
          !['gana', 'atrapa'].includes(e.type) &&
          !(e.type === 'sale_bicho' && e.who === 'quinto') &&
          !(e.type === 'trabaja' && e.k === 'cuenta'),
      ),
    );
    const S = this.snd,
      T = this.T;
    for (const e of L)
      switch (e.type) {
        case 'entra':
          this.pide(e.p);
          this.alPaso?.(e.i, [...T.hitos]);
          break;
        case 'hace':
          this.dice(e.e.di);
          this.U.ve(T);
          if (e.e.fx) this.efecto(e.e.fx);
          this.nela(e.e.k);
          break;
        case 'recoge':
          this.U.ve(T);
          break;
        case 'nones':
          this.dice(e.di);
          S.tone({ f: 330, to: 220, type: 'triangle', d: 0.25, g: 0.06, wet: 0.5 });
          break;
        case 'tarde':
          this.dice(e.di);
          this.pinta = true;
          break;
        case 'sale_bicho':
          if (e.who !== 'quinto') break;
          // el traje se levanta de la silla del taller
          this.son('puerta_cierra', 11.1, 0.4, -15.1, { g: 0.9, rate: 0.5 });
          this.son('crujido3', 11.1, 1.2, -15.1, { g: 1.2, rate: 0.5 });
          this.di('[alguien se levanta en el taller y arrastra una pierna]');
          break;
        case 'parpa':
          this.E.corte = 1.1;
          S.glitch();
          this.di('[la linterna falla]');
          break;
        case 'chiva':
          this.megafono(CHIVA[e.s]);
          this.aviso('El Sistema ha dicho dónde estás. Cambia de sala', 'mal');
          break;
        case 'eco': {
          // tu voz, en otro sitio: sale de uno de ellos, así que dice dónde anda
          const b = T.bi.filter((q) => q.e !== 'casa').sort((a, c) => hypot(a.x - T.p.x, a.z - T.p.z) - hypot(c.x - T.p.x, c.z - T.p.z))[0];
          if (!b) break;
          this.son('voz_' + ECO[0][2], b.x, 1.7, b.z, { g: 1.6, rate: 0.93 });
          this.di(`[tu propia voz, ${this.donde(b.x, b.z)}: «${ECO[0][1]}»]`);
          break;
        }
        case 'nota':
          this.U.ve(T);
          this.papel(e.n);
          this.alLeer?.(e.n.id);
          break;
        case 'movido':
          // se oye, pero no se ve
          this.son('crujido' + Math.floor(random() * 7), e.x, 0.6, e.z, { g: 0.9, rate: 0.8 });
          if (hypot(e.x - T.p.x, e.z - T.p.z) < 9) this.di(`[algo se arrastra, ${this.donde(e.x, e.z)}]`);
          if (this.bi[e.who]) this.bi[e.who].nuevo = true;
          break;
        case 'empuja':
          this.son('crujido' + Math.floor(random() * 7), e.x, 0.3, e.z, { g: 0.8, rate: 0.55 });
          break;
        case 'gana':
          this.acaba();
          break;
      }
  }
  acaba() {
    this.fase = 'gana';
    this.sueltaRaton();
    this.gana(this.T);
  }
  pide(p) {
    this.tp = 0;
    this.pinta = true;
    this.dice(p.di);
    if (p.fx) this.efecto(p.fx);
    if (p.t) {
      this.snd.tone({ f: 520, to: 660, type: 'triangle', d: 0.4, g: 0.05, wet: 0.7 });
      this.aviso(p.t, 'guia');
    }
    this.consejo(p);
  }
  efecto(k) {
    const S = this.snd;
    if (k === 'canta') {
      this.E.corte = 0.5;
      S.play('nana', { g: 0.9, at: this.rel(1, 1.5, -13) });
      for (const c of Object.values(this.world.chars)) c.singing = true;
    } else if (k === 'nace_bruno') {
      if (this.bi.bruno) this.bi.bruno.nuevo = true;
      S.play('puerta_cierra', { g: 0.5, rate: 0.7 });
    } else if (k === 'luz') {
      this.E.corte = 1.2;
      S.glitch();
      S.tone({ f: 50, to: 120, type: 'sawtooth', d: 1.6, a: 0.4, g: 0.1, lp: 500 });
    } else if (k === 'rearma') {
      S.play('puerta_abre', { g: 0.9, rate: 0.7 });
    } else if (k === 'apagon') {
      S.play('apagon', { g: 1 });
      this.stat = 0.2;
    } else if (k === 'careta') {
      this.careta = true;
      // desde dentro se ve mejor en lo oscuro: están los cuatro alrededor
      Object.assign(this.E.tono, { hemi: 0.55, cielo: '#ff9a78' });
      this.q('.t-careta').hidden = false;
      S.play('carrera', { g: 0.25, rate: 0.5, lpf: 500 });
      S.level('breath', 0.2, 0.5);
      this.giba = 0.5;
    } else if (k === 'suelta_quinto') {
      this.stat = 0.12;
      S.sting();
    } else if (k === 'tapiada') {
      this.T.ob.add('muro');
      this.U.ve(this.T);
      S.play('puerta_abre', { g: 1, rate: 0.85 });
    } else if (k === 'atrapa') {
      // cuenta a tu espalda; te coge cuando te giras a mirar, o cuando termina
      const p = this.T.p,
        b = this.T.bi.find((q) => q.k === 'quinto');
      Object.assign(b, { x: p.x - 1.6, z: p.z, e: 'casa' });
      this.T.rodea('quinto', 'detras', 0, 1);
      Object.assign(b, { sale: b.sale ?? 0, pose: true });
      if (this.bi.quinto) this.bi.quinto.nuevo = true;
      this.viene = { t: 0, v: 0 };
      for (let i = 0; i < 4; i++) this.son('paso' + i, b.x, 0.1, b.z, { g: 1.3, rate: 0.62, t: 0.3 + i * 0.75 });
      this.di('[pasos cojos, justo detrás]');
    }
  }
  espalda(dt) {
    const V = this.viene,
      b = this.T.bi.find((q) => q.k === 'quinto'),
      p = this.T.p;
    V.t += dt;
    b.r = atan2(p.x - b.x, p.z - b.z);
    if (this.T.enPantalla(b.x, b.z)) V.v += dt;
    this.miedo = 1;
    if (V.v < 0.9 && V.t < 9) return;
    this.viene = null;
    this.telon = true;
    this.dichos = [];
    this.hab = null;
    this.q('.t-dice').hidden = true;
    this.snd.hangUp();
    b.e = 'caza';
    this.muerde('quinto', false);
  }
  // el Sistema por la megafonía
  megafono(l) {
    this.snd.tone({ f: 660, to: 520, type: 'square', d: 0.5, g: 0.04, wet: 0.9, lp: 1800 });
    if (!this.hab && !this.dichos.length) return this.dice([l]);
    this.son('voz_' + l[2], this.T.p.x, 2.6, this.T.p.z + 1, { g: 0.9 });
    this.di(`[megafonía: «${l[1]}»]`);
  }
  // ---------- Nela ----------
  // 1987: juega de verdad al escondite. 1991: un recuerdo que se apaga si te acercas. 2017: viene a despedirse.
  nela(hecho) {
    const N = this.N,
      T = this.T,
      e1 = T.enc.find((e) => e.sitios);
    if (!N || T.cap !== 1) return;
    if (hecho === 'cuenta' || hecho === 'e1') {
      if (!e1) return;
      if (hecho === 'cuenta') N.pon(e1.x, e1.z);
      else N.corre(e1.x, e1.z);
    } else if (hecho === 'e2') N.corre(2.6, -8.8);
  }
  nelaPaso(dt) {
    const N = this.N,
      T = this.T,
      p = T.p,
      i = T.i;
    if (!N) return;
    const d = hypot(N.x - p.x, N.z - p.z);
    if (i !== this.ni) {
      this.ni = i;
      this.nv = 0;
      if (T.cap === 1) {
        const e = T.enc.find((q) => q.sitios);
        if (!N.g.visible) e ? N.pon(e.x, e.z) : N.pon(1.6, -8.6, 0);
      } else if (T.cap === 3 && (i === 1 || i === 3)) N.pon(...(i === 1 ? [2.4, -0.7, 0.4] : [-6.5, -8.8, 0]));
      else if (T.cap === 5 && T.p0?.si && T.hitos.has('quemar')) N.pon(14.5, -18, PI / 2);
      else if (T.cap > 1) N.quita();
    }
    if (T.cap === 1) {
      N.hola = !N.ruta && d < 5 && !!this.hab;
      // mientras cuentas con los ojos cerrados, se va corriendo hacia su escondite
      const c = T.usa?.k === 'cuenta';
      this.q('.t-ojos').classList.toggle('si', c);
      if (c && !this.cue) {
        this.cue = true;
        N.corre(...T.sitio(T.C.pasos[i + 1].enc[0]).slice(1));
      }
      if (N.ruta && (this.np = (this.np || 0) - dt) < 0) {
        this.np = 0.23;
        this.son('paso' + Math.floor(random() * 8), N.x, 0.1, N.z, { g: 0.8, rate: 1.7 });
      }
    } else if (N.g.visible) {
      if (vista(p.x, p.z, N.x, N.z, T.door) && T.enPantalla(N.x, N.z) && d < 14) this.nv += dt;
      N.hola = T.cap === 5 && d < 9;
      if (d < (T.cap === 5 ? 3 : 3.6) || (T.cap === 3 && this.nv > 3.5)) {
        N.quita();
        this.E.corte = 0.35;
        if (T.cap === 5) this.dice(DESPIDE);
        else this.son('susurro1', N.x, 1, N.z, { g: 0.8 });
      }
    }
    N.frame(dt, p.x, p.z);
  }
  finAgarra() {
    if (!this.telon) return super.finAgarra();
    this.ag = null;
    this.el.classList.remove('agarra');
    this.T.result = 'win';
    this.acaba();
  }
  // ---------- papeles que se leen ----------
  papel(n) {
    const e = this.q('.t-nota');
    e.querySelector('h3').textContent = n.t;
    e.querySelector('p').textContent = n.d;
    e.hidden = false;
    this.leyendo = true;
    this.teclas.clear();
    this.snd.hiss({ d: 0.25, g: 0.2, f: 2600, to: 900 });
    this.sueltaRaton();
    if (!this.tactil) e.querySelector('button').focus({ preventScroll: true });
  }
  cierra() {
    if (!this.leyendo) return;
    this.leyendo = false;
    this.q('.t-nota').hidden = true;
    this.captura();
  }
  tecla(e, k) {
    if (this.leyendo) {
      if (!e.repeat && ['e', 'escape', 'enter', ' '].includes(k)) {
        e.preventDefault();
        this.cierra();
      }
      return true;
    }
    // quien va deprisa puede saltarse la frase
    if (!e.repeat && (k === ' ' || k === 'enter') && this.hab) {
      e.preventDefault();
      this.salta();
      return true;
    }
    return super.tecla(e, k);
  }
  // sin peligro no hay botellas: el clic también pasa la frase
  lanza() {
    if (this.hab && !this.C.peligro) return this.salta();
    super.lanza();
  }
  mando(dt) {
    const b = [...(navigator.getGamepads?.() || [])].find((p) => p?.connected)?.buttons;
    if (!this.leyendo) {
      // en el mando, cruceta arriba
      const s = !!b?.[12]?.pressed;
      if (s && !this.btS) this.salta();
      this.btS = s;
      return super.mando(dt);
    }
    const v = !!(b?.[0]?.pressed || b?.[1]?.pressed);
    if (v && !this.btA) this.cierra();
    this.btA = v;
    return null;
  }
  // ---------- pantalla ----------
  plazo(e, d) {
    if (e.oculto) return this.tp > 40 ? `a ${d} m. Escucha` : 'escucha de dónde viene';
    return `${d} m`;
  }
  nada() {
    return [];
  }
  sustos(dt) {
    if (this.T.cap > 1 && !this.dichos.length && !this.hab && !this.T.enc.some((e) => e.voz)) super.sustos(dt);
  }
  // lo que suena desde su sitio para guiarte
  llama(dt) {
    const c = this.T.enc.filter((e) => e.voz);
    if (!c.length || this.hab) return;
    if ((this.tv = (this.tv ?? 0.6) - dt) > 0) return;
    this.tv = 4.2;
    const p = this.T.p,
      e = c.sort((a, b) => hypot(a.x - p.x, a.z - p.z) - hypot(b.x - p.x, b.z - p.z))[0],
      d = hypot(e.x - p.x, e.z - p.z);
    if (e.voz === 'ring') {
      const pan = -sin(atan2(e.x - p.x, e.z - p.z) - this.cy),
        g = max(0.012, 0.13 / (1 + d / 4));
      for (const t of [0, 1.1])
        for (let i = 0; i < 12; i++)
          this.snd.tone({ f: i % 2 ? 480 : 620, type: 'triangle', t: t + i * 0.05, d: 0.06, g, wet: 0.5, pan, lp: d > 9 ? 1400 : 0 });
    } else this.son(e.voz.startsWith('nela') ? 'voz_' + e.voz : e.voz, e.x, 1.1, e.z, { g: 1.5 });
    this.di(`[${RUIDOS[e.voz] || 'la voz de Nela'}, ${this.donde(e.x, e.z)}]`);
  }
  frame(dt) {
    if (this.leyendo) {
      this.mando(dt);
      const q = this.quieto;
      this.quieto = true;
      super.frame(dt);
      this.quieto = q;
      return;
    }
    this.tp = (this.tp || 0) + dt;
    if (!this.quieto && this.fase === 'juega') {
      if (this.viene) this.espalda(dt);
      if (this.fase === 'juega') this.habla(dt);
      if (this.fase !== 'juega') return;
      this.llama(dt);
    }
    super.frame(dt);
    if (!this.s) return;
    if (!this.quieto) this.nelaPaso(dt);
    if (this.careta) {
      const e = this.q('.t-careta').firstChild;
      e.style.transform = `translate(${(sin(this.paso) * 9 * this.vm).toFixed(1)}px,${(cos(this.paso * 2) * 7 * this.vm + sin(this.t * 1.3) * 5).toFixed(1)}px)`;
    }
  }
}
// las voces de un capítulo, para bajarlas mientras se lee la entradilla
export const voces = (cap) => Object.keys(VOCES).filter((k) => k.startsWith(`h${cap}_`) || (cap === 3 && k.startsWith('nela')));
