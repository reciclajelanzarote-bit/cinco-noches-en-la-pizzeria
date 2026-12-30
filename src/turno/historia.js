// Modo historia: los capítulos vistos por los ojos de quien los vivió. Usa la misma cámara, manos y sonido que la noche a pie.
import { Local } from './local.js';
import { Edificio } from './edificio.js';
import { Relato } from './guion.js';
import { Utileria } from './utileria.js';
import { QUIEN, VOCES } from './relato.js';
const { sin, hypot, atan2, max, random } = Math;
const EXTRA = `<div class="t-careta" hidden aria-hidden="true"></div><div class="t-dice" hidden aria-live="polite"><b></b><span></span></div>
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
    this.T = new Relato({ cap: A.cap, desde: A.desde || 0, dif: A.save.dif, seed: A.seed, notas: A.notas });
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
    this.q('.t-nota button').onclick = () => this.cierra();
  }
  quita() {
    super.quita();
    this.el.classList.remove('cuento', 'manso', 'sinluz');
  }
  nace(b) {
    const B = super.nace(b);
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
      if (this.fase === 'juega') this.T.callado();
      return;
    }
    const [q, t, id] = l,
      d = this.snd.say('voz_' + id);
    this.hab = d ? d + 0.4 : 1.1 + t.length * 0.055;
    e.hidden = false;
    e.dataset.q = q;
    e.firstChild.textContent = QUIEN[q];
    e.lastChild.textContent = t;
    if (q === 'nelac' || q === 'ansc') this.snd.hiss({ d: 0.3, g: 0.1, f: 2400 });
  }
  // ---------- lo que pasa ----------
  eventos(L) {
    super.eventos(L.filter((e) => !['gana', 'atrapa'].includes(e.type)));
    const S = this.snd,
      T = this.T;
    for (const e of L)
      switch (e.type) {
        case 'entra':
          this.pide(e.p);
          this.alPaso?.(e.i);
          break;
        case 'hace':
          this.dice(e.e.di);
          this.U.ve(T);
          if (e.e.fx) this.efecto(e.e.fx);
          break;
        case 'nota':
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
      const p = this.T.p,
        b = this.T.bi.find((q) => q.k === 'quinto');
      Object.assign(b, { x: p.x - 1, z: p.z, pose: true, sale: b.sale ?? 0, e: 'caza' });
      this.telon = true;
      this.muerde('quinto', false);
    }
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
    return super.tecla(e, k);
  }
  mando(dt) {
    if (!this.leyendo) return super.mando(dt);
    const b = [...(navigator.getGamepads?.() || [])].find((p) => p?.connected)?.buttons;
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
      this.habla(dt);
      if (this.fase !== 'juega') return;
      this.llama(dt);
    }
    super.frame(dt);
  }
}
// las voces de un capítulo, para bajarlas mientras se lee la entradilla
export const voces = (cap) => Object.keys(VOCES).filter((k) => k.startsWith(`h${cap}_`) || (cap === 3 && k.startsWith('nela')));
