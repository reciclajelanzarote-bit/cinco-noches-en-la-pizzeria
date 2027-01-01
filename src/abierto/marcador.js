// Lo que se ve encima del recinto (tiempo, puntos, plano, avisos, rueda de bailes) y todos los controles: teclado, ratón, dedo y mando.
import { HAB, MODOS } from '../red/abierto.js';
import { TEMA_N, ZONA_N, LADO } from '../red/mapa.js';
import { BAILES } from './bailes.js';
const { sin, cos, PI, max, min, hypot, atan2, abs } = Math;
const el = (t, c, ...k) => {
  const e = document.createElement(t);
  if (c) e.className = c;
  e.append(...k.filter((x) => x != null));
  return e;
};
const IC = {
  turbo: 'M13 2 5 14h6l-2 8 9-13h-6z',
  salto: 'M12 3v5M12 16v5M3 12h5M16 12h5M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  meteoro: 'M20 3 11 12M21 8l-6 6M15 3 9 9M8 12a5 5 0 1 0 5 5 5 5 0 0 0-5-5',
  capa: 'M12 3a7 7 0 0 0-7 7v11l3-2 2 2 2-2 2 2 2-2 3 2V10a7 7 0 0 0-7-7M9 10h.01M15 10h.01',
  doble: 'M8 4a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M4 20v-4l2-4h4l2 4v4M16 4a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M14 12h4l2 4v4',
  gancho: 'M4 20 15 9M15 9l1-5 4 4-5 1M20 8a5 5 0 0 1-4 8',
  gigante: 'M12 3l5 5h-3v8h3l-5 5-5-5h3V8H7z',
  burbuja: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M8 9a4 4 0 0 1 3-2.5',
  reloj: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 3',
  queso: 'M3 14 14 5a7 7 0 0 1 7 9zM3 14v5h18v-5M9 16.5h.01M15 11h.01',
  bate: 'M4 20l3-3M6 18 17 5a2.2 2.2 0 0 1 3 3L8 19z',
  granada: 'M12 8a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13M10 8V5h4v3M14 5h3l1 3',
  empuja:
    'M8 12V6a1.5 1.5 0 0 1 3 0v5V4.500a1.500 1.500 0 0 1 3 0V11V6a1.500 1.500 0 0 1 3 0v8a6 6 0 0 1-6 6c-3 0-4-1-6-4l-2-3a1.500 1.500 0 0 1 2.500-1.500z',
  salta: 'M12 20V6M6 12l6-6 6 6',
  lanza: 'M3 17l7-3 4-6 6 2M14 8l-2 6 5 4M19 4h.01',
  corre: 'M5 6l6 6-6 6M12 6l6 6-6 6',
  baile: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0M20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
};
const ico = (k) => {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'),
    p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('aria-hidden', 'true');
  p.setAttribute('d', IC[k]);
  s.append(p);
  return s;
};
const FASE = { libre: 'Recreo', anuncio: 'Prepárate', ronda: '', podio: 'Resultados' };
export class Marcador {
  constructor(C) {
    this.C = C;
    this.t = 0;
    this.tec = new Set();
    this.joy = { x: 0, y: 0 };
    this.reloj = el('b', 'w-reloj');
    this.tit = el('span', 'w-tit');
    this.obj = el('p', 'w-obj');
    this.lista = el('ol', 'w-lista');
    this.plano = el('canvas', 'w-plano');
    this.plano.width = this.plano.height = 220;
    this.zona = el('span', 'w-zona');
    this.pops = el('div', 'w-pops');
    this.pops.setAttribute('aria-live', 'polite');
    this.av = el('div', 'w-aviso');
    this.av.setAttribute('role', 'status');
    this.mira = el('i', 'w-mira');
    this.marcas = el('div', 'w-marcas');
    this.subt = el('p', 'w-subt');
    this.carta = el('div', 'w-carta');
    this.carta.hidden = true;
    this.hab = el('div', 'w-hab');
    this.gran = el('div', 'w-gran');
    this.agu = el('div', 'w-agu', el('i'));
    this.rue = this.rueda();
    this.pista = el('div', 'w-pista');
    const tt = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 1;
    this.tactil = tt && matchMedia('(pointer:coarse)').matches;
    this.menu = el('button', 'w-menu', 'Menú');
    this.menu.type = 'button';
    this.menu.onclick = () => this.C.menu();
    this.velo = el('div', 'w-velo');
    this.el = el(
      'div',
      'w' + (this.tactil ? ' tac' : ''),
      this.velo,
      this.marcas,
      this.subt,
      this.mira,
      el('div', 'w-sup', el('div', 'w-hora', this.reloj, this.tit), this.obj),
      this.lista,
      el('div', 'w-der', this.plano, this.zona),
      this.pops,
      this.av,
      el('div', 'w-inf', this.agu, el('div', 'w-ac', this.gran, this.hab)),
      this.pista,
      this.carta,
      this.rue,
      this.menu,
    );
    const L = (this.letra = (k) => (this.C.save?.munT?.[k] || k).toUpperCase());
    if (this.tactil) this.dedos();
    else
      this.pista.innerHTML = `<span><kbd>${['w', 'a', 's', 'd'].map(L).join('')}</kbd> moverte</span><span><kbd>Clic</kbd> bate</span><span><kbd>Clic der.</kbd> empujar</span><span><kbd>${L('g')}</kbd> granada</span><span><kbd>${L('q')}</kbd> habilidad</span><span><kbd>Espacio</kbd> saltar</span><span><kbd>Mayús</kbd> correr</span><span><kbd>${L('c')}</kbd> lanzarte</span><span><kbd>${L('b')}</kbd> bailar</span><span><kbd>H</kbd> ver u ocultar esto</span>`;
    this.raton();
    this.mk = {};
  }
  // rótulo de la repetición; el resto del marcador se aparta
  repite(t) {
    this.el.classList.toggle('repite', !!t);
    this.rp ||= this.el.appendChild(el('div', 'w-rep', el('b', '', 'Repetición'), el('span')));
    this.rp.hidden = !t;
    this.rp.lastChild.textContent = t;
  }
  quita() {
    this.fin = true;
    this.ab?.abort();
    if (document.pointerLockElement) document.exitPointerLock();
    this.el.remove();
  }
  // ---------- controles ----------
  raton() {
    const S = this,
      C = this.C,
      z = this.el;
    this.ab = new AbortController();
    const o = { signal: this.ab.signal };
    z.addEventListener('contextmenu', (e) => e.preventDefault(), o);
    if (this.tactil) return;
    const gira = (dx, dy) => {
      if (S.abierta) {
        S.rx = max(-120, min(120, S.rx + dx));
        S.ry = max(-120, min(120, S.ry + dy));
        S.apunta();
        return;
      }
      const k = 0.0024 * (C.save?.sens || 1);
      C.cy -= dx * k;
      C.cp = max(-0.75, min(1.1, C.cp + dy * k));
    };
    this.gira = gira;
    let lx = null,
      ly = 0;
    z.addEventListener(
      'pointerdown',
      (e) => {
        if (e.target.closest('button')) return;
        const con = !!document.pointerLockElement;
        if (!con && !S.sinLock) {
          try {
            Promise.resolve(z.requestPointerLock()).catch(() => (S.sinLock = true));
          } catch {
            S.sinLock = true;
          }
          S.lt = C.T;
        }
        lx = e.clientX;
        ly = e.clientY;
        if (S.abierta) return;
        if (e.button === 2) C.empujar();
        else if (e.button === 0 && (con || S.sinLock || S.lt0)) C.pegar();
        else if (e.button === 1) C.usar();
        S.lt0 = true;
      },
      o,
    );
    addEventListener(
      'pointermove',
      (e) => {
        if (document.pointerLockElement === z) gira(e.movementX, e.movementY);
        else if (S.abierta) {
          S.rx = e.clientX - innerWidth / 2;
          S.ry = e.clientY - innerHeight / 2;
          S.apunta();
        } else if (S.sinLock || e.buttons) {
          if (lx != null) gira((e.clientX - lx) * 1.4, (e.clientY - ly) * 1.4);
          lx = e.clientX;
          ly = e.clientY;
        }
      },
      o,
    );
  }
  tecla(k, baja, rep) {
    const C = this.C,
      I = C.ent;
    if (baja) {
      if (rep) return true;
      this.tec.add(k);
      if (k === ' ') I.salta = true;
      else if (k === 'c' || k === 'control') I.lanza = true;
      else if (k === 'e') C.empujar();
      else if (k === 'f') C.pegar();
      else if (k === 'g' || k === 'r') C.lanzar();
      else if (k === 'q') C.usar();
      else if (k === 'b') this.abre();
      else if (k === 'h') this.pista.classList.toggle('no');
      else if (!['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'].includes(k)) return false;
    } else {
      this.tec.delete(k);
      if (k === 'b') this.cierra();
    }
    return true;
  }
  suelta() {
    this.tec.clear();
    this.joy.x = this.joy.y = 0;
    this.cierra(true);
  }
  dedos() {
    const C = this.C,
      base = el('div', 'w-joy', el('i')),
      bot = (k, n, f, g) => {
        const b = el('button', 'w-b b-' + k, ico(k));
        b.type = 'button';
        b.setAttribute('aria-label', n);
        b.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          e.stopPropagation();
          b.classList.add('on');
          f(e, b);
        });
        for (const t of ['pointerup', 'pointercancel'])
          b.addEventListener(t, (e) => {
            b.classList.remove('on');
            g?.(e);
          });
        return b;
      };
    this.bHab = bot('turbo', 'Habilidad', () => C.usar());
    this.bHab.className = 'w-b b-hab';
    this.bGr = bot('granada', 'Granada', () => C.lanzar());
    const bb = bot(
      'baile',
      'Bailar: mantén pulsado y elige',
      (e, b) => (b.setPointerCapture(e.pointerId), this.abre()),
      () => this.cierra(),
    );
    bb.addEventListener('pointermove', (e) => {
      if (!this.abierta) return;
      this.rx = e.clientX - innerWidth / 2;
      this.ry = e.clientY - innerHeight / 2;
      this.apunta();
    });
    this.el.append(
      base,
      el(
        'div',
        'w-bs',
        bot('bate', 'Bate', () => C.pegar()),
        bot('salta', 'Saltar', () => (C.ent.salta = true)),
        bot('empuja', 'Empujar', () => C.empujar()),
        bot('lanza', 'Lanzarte', () => (C.ent.lanza = true)),
        this.bGr,
        this.bHab,
      ),
      bb,
    );
    let jo = null,
      ca = null;
    const pal = base.firstChild;
    this.el.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      if (e.clientX < innerWidth * 0.45 && !jo) {
        jo = { id: e.pointerId, x: e.clientX, y: e.clientY };
        base.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;bottom:auto`;
        base.classList.add('on');
      } else if (!ca) ca = { id: e.pointerId, x: e.clientX, y: e.clientY };
    });
    this.el.addEventListener('pointermove', (e) => {
      if (jo?.id === e.pointerId) {
        let x = e.clientX - jo.x,
          y = e.clientY - jo.y;
        const d = hypot(x, y),
          m = min(1, 56 / (d || 1));
        x *= m;
        y *= m;
        pal.style.transform = `translate(${x}px,${y}px)`;
        this.joy.x = x / 56;
        this.joy.y = y / 56;
        this.joy.c = d > 74;
      } else if (ca?.id === e.pointerId) {
        C.cy -= (e.clientX - ca.x) * 0.0062;
        C.cp = max(-0.6, min(1, C.cp + (e.clientY - ca.y) * 0.0045));
        ca.x = e.clientX;
        ca.y = e.clientY;
      }
    });
    for (const t of ['pointerup', 'pointercancel'])
      this.el.addEventListener(t, (e) => {
        if (jo?.id === e.pointerId) {
          jo = null;
          this.joy.x = this.joy.y = 0;
          this.joy.c = false;
          pal.style.transform = '';
          base.classList.remove('on');
          base.style.cssText = '';
        }
        if (ca?.id === e.pointerId) ca = null;
      });
  }
  mandoJ(dt) {
    const g = [...(navigator.getGamepads?.() || [])].find((p) => p?.connected);
    if (!g) return null;
    const C = this.C,
      A = (this.ba ||= {}),
      b = (i) => !!g.buttons[i]?.pressed || (g.buttons[i]?.value || 0) > 0.5,
      P = (i) => {
        const v = b(i),
          n = v && !A[i];
        A[i] = v;
        return n;
      },
      z = (v) => (abs(v || 0) < 0.16 ? 0 : v);
    const rx = z(g.axes[2]),
      ry = z(g.axes[3]);
    if (this.abierta && this.conMando) {
      if (rx || ry || z(g.axes[0]) || z(g.axes[1])) {
        this.rx = (rx || z(g.axes[0])) * 120;
        this.ry = (ry || z(g.axes[1])) * 120;
        this.apunta();
      }
    } else {
      C.cy -= rx * abs(rx) * 3.4 * dt;
      C.cp = max(-0.6, min(1, C.cp + ry * abs(ry) * 2.2 * dt));
    }
    if (P(0)) C.ent.salta = true;
    if (P(1)) C.ent.lanza = true;
    if (P(2) || P(7)) C.pegar();
    if (P(3) || P(4)) C.usar();
    if (P(5)) C.empujar();
    if (P(6)) C.lanzar();
    if (P(9)) C.menu();
    const bd = b(13) || b(12);
    if (bd && !this.abierta) {
      this.conMando = true;
      this.abre();
    } else if (!bd && this.abierta && this.conMando) {
      this.conMando = false;
      this.cierra();
    }
    return { x: this.abierta ? 0 : z(g.axes[0]), y: this.abierta ? 0 : z(g.axes[1]), c: b(10) || hypot(g.axes[0], g.axes[1]) > 0.97 };
  }
  controles(dt) {
    const T = this.tec,
      I = this.C.ent,
      h = (...k) => (k.some((q) => T.has(q)) ? 1 : 0);
    let x = h('d', 'arrowright') - h('a', 'arrowleft') + this.joy.x,
      z = h('w', 'arrowup') - h('s', 'arrowdown') - this.joy.y,
      c = h('shift') || this.joy.c;
    const m = this.mandoJ(dt);
    if (m) {
      x += m.x;
      z -= m.y;
      c ||= m.c;
    }
    const n = hypot(x, z);
    I.x = n > 1 ? x / n : x;
    I.z = n > 1 ? z / n : z;
    I.corre = !!c;
  }
  // ---------- rueda de bailes ----------
  rueda() {
    const N = BAILES.length,
      s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'),
      w = el('div', 'w-rueda');
    s.setAttribute('viewBox', '-250 -250 500 500');
    this.gajos = BAILES.map((b, i) => {
      const g = document.createElementNS(s.namespaceURI, 'g'),
        p = document.createElementNS(s.namespaceURI, 'path'),
        a0 = ((i - 0.5) / N) * 2 * PI + 0.012,
        a1 = ((i + 0.5) / N) * 2 * PI - 0.012,
        q = (r, a) => `${(sin(a) * r).toFixed(1)} ${(-cos(a) * r).toFixed(1)}`;
      p.setAttribute('d', `M${q(142, a0)}A142 142 0 0 1 ${q(142, a1)}L${q(244, a1)}A244 244 0 0 0 ${q(244, a0)}Z`);
      g.append(p);
      const a = (i / N) * 2 * PI,
        pal = b.n.split(' '),
        L = pal.length > 2 ? [pal.slice(0, -1).join(' '), pal.at(-1)] : pal;
      L.forEach((t, k) => {
        const e = document.createElementNS(s.namespaceURI, 'text');
        e.textContent = t;
        e.setAttribute('x', sin(a) * 194);
        e.setAttribute('y', -cos(a) * 194 + (k - (L.length - 1) / 2) * 17 + 5);
        g.append(e);
      });
      s.append(g);
      return g;
    });
    this.rn = el('p', 'w-rn', el('b'), el('span'));
    w.append(s, this.rn);
    w.hidden = true;
    return w;
  }
  abre() {
    if (!this.C.puede() || this.abierta) return;
    this.abierta = true;
    this.rx = this.ry = 0;
    this.sel = this.C.ultB - 1;
    this.C.rueda = true;
    this.C.previo = this.sel + 1;
    this.cy0 = this.C.cy;
    this.C.cy = this.C.despejado(this.C.me.r + PI); // de frente, para verse
    this.rue.hidden = false;
    this.el.classList.add('bailando');
    this.pinta1();
  }
  apunta() {
    if (hypot(this.rx, this.ry) < 34) return;
    const N = BAILES.length,
      i = (Math.round((atan2(this.rx, -this.ry) / (2 * PI)) * N) + N) % N;
    if (i === this.sel) return;
    this.sel = i;
    this.C.previo = i + 1;
    this.C.mu.fx('tic', null, 0.6);
    this.pinta1();
  }
  pinta1() {
    this.gajos.forEach((g, i) => g.classList.toggle('on', i === this.sel));
    this.rn.children[0].textContent = BAILES[this.sel].n;
    this.rn.children[1].textContent = BAILES[this.sel].q;
  }
  cierra(nada) {
    if (!this.abierta) return;
    this.abierta = false;
    this.C.rueda = false;
    this.rue.hidden = true;
    this.el.classList.remove('bailando');
    if (!nada) this.C.baila(this.sel + 1);
    else this.C.cy = this.cy0;
  }
  // ---------- textos ----------
  sub(t) {
    if (!this.C.save.captions) return;
    if (t.startsWith('Megafonía') && t.toLowerCase().includes(this.tit.textContent.toLowerCase())) return; // ya está escrito arriba
    this.subt.textContent = t;
    this.subt.classList.add('on');
    clearTimeout(this.subT);
    this.subT = setTimeout(() => this.subt.classList.remove('on'), 2600);
  }
  // Un solo mensaje grande a la vez y, como mucho, dos pequeños
  pop(t, c = '') {
    const P = this.pops,
      ko = P.querySelector('.ko');
    if (c === 'ko' || c === 'ya') P.replaceChildren();
    else if (ko && (c === 'hab' || c === 'aviso' || !c)) return;
    for (const x of [...P.children]) if (x.textContent === t || (c === 'hab' && x.classList.contains('hab'))) x.remove();
    const e = el('p', 'pop ' + c, t);
    P.append(e);
    while (P.children.length > 2) (P.querySelector('.hab') || P.firstChild).remove();
    if (c === 'ko') this.av.className = 'w-aviso';
    setTimeout(() => e.remove(), c === 'ko' ? 1700 : 1900);
  }
  aviso(t, c = '', d = 2) {
    this.av.textContent = t;
    this.av.className = 'w-aviso on ' + c;
    clearTimeout(this.avT);
    this.avT = setTimeout(() => (this.av.className = 'w-aviso'), d * 1000);
  }
  golpe() {
    this.el.classList.remove('zas');
    void this.el.offsetWidth;
    this.el.classList.add('zas');
  }
  // tres arañazos cruzando la pantalla; con «Reducir destellos» entran suaves y sin barrido
  arana(calma) {
    this.ar?.remove();
    const a = (this.ar = el('div', 'w-arana' + (calma ? ' calma' : '')));
    a.setAttribute('aria-hidden', 'true');
    // desgarrones de borde roto en las esquinas, translúcidos y cada uno a su aire: el centro queda libre para ver quién viene
    const tajos = [
      'M133 0 L134 9 L132 11 Q135 24 129 36 L131 39 Q124 55 113 66 Q121 50 124 37 L122 34 Q128 21 127 14 L129 12Z',
      'M150 7 Q150 20 147 27 L149 31 Q147 48 138 62 L139 66 Q133 79 122 91 L129 77 L127 75 Q138 59 141 45 L139 42 Q145 27 150 7Z',
      'M160 35 Q158 46 153 52 L155 55 Q150 68 141 76 Q147 66 149 58 L147 56 Q154 47 160 35Z',
      'M5 57 Q11 63 13 70 L11 71 Q20 80 27 95 Q17 86 12 79 L13 77 Q8 69 5 57Z',
    ];
    const hilos = 'M139 4 Q140 20 134 31 M117 72 L110 79 M152 63 Q149 70 145 74 M3 70 Q10 78 13 87';
    const gotas = 'M114 67q.8 7-.2 11q-1.5 1-1.3-1.2q.8-4 .4-8zM141 64q.9 9 0 14q-1.5 1.2-1.4-1.2q.7-6 .3-11z';
    const motas = [[108, 9, 0.9], [112, 14, 0.5], [156, 24, 0.7], [119, 58, 0.6], [134, 88, 1.1], [153, 82, 0.5], [22, 66, 0.7], [9, 90, 0.9]]
      .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`)
      .join('');
    a.innerHTML = `<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid meet"><filter id="w-roto" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".19" numOctaves="3" seed="7"/><feDisplacementMap in="SourceGraphic" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter><g filter="url(#w-roto)"><path class="halo" d="${tajos.join('')}"/>${tajos.map((d, i) => `<path d="${d}" fill-opacity="${[0.62, 0.5, 0.4, 0.45][i]}"/>`).join('')}<g fill-opacity=".5"><path d="${gotas}"/>${motas}</g><path class="hondo" d="${hilos}"/></g></svg>`;
    a.onanimationend = (e) => e.target === a && a.remove();
    this.el.append(a);
  }
  habil(k) {
    this.hk = null;
    if (this.carta.hidden) this.pop(`${HAB[k].n}: ${HAB[k].q}`, 'hab');
  }
  anuncia() {
    const V = this.C.V,
      m = MODOS[V.m],
      h = HAB[V.yo.hab];
    this.carta.replaceChildren(
      el('small', '', `Ronda ${V.i + 1} de ${V.N}`),
      el('h2', '', m.n),
      el('p', '', m.que),
      el('div', 'w-ch', ico(V.yo.hab), el('span', '', el('b', '', h.n), el('em', '', h.q))),
    );
    this.carta.hidden = false;
    this.pista.classList.add('no');
  }
  objetivo() {
    const C = this.C,
      V = C.V,
      d = V.d,
      yo = C.yo,
      nm = (p) => (p === yo ? 'tú' : C.name(p));
    if (V.f === 'libre') return V.i < 0 ? 'Explora, prueba el bate y coge cuñas de queso' : 'Recreo: coge cuñas y tumba animatrónicos';
    if (V.f === 'podio') return V.dicho || '';
    if (V.f === 'anuncio' || !d) return MODOS[V.m]?.corto || '';
    switch (V.m) {
      case 'reparto':
        return V.p[yo][7]
          ? `Llevas ${V.p[yo][7]} ${V.p[yo][7] === 1 ? 'pizza' : 'pizzas'}: a la luz verde`
          : 'Coge pizzas del horno (luz naranja)';
      case 'careta':
        return d.quien === yo ? '¡La llevas tú! Toca a alguien' : `La lleva ${nm(d.quien)}: ¡aléjate!`;
      case 'escondite':
        return d.busca === yo
          ? d.fase
            ? `Dales un palazo. Quedan ${d.quedan}`
            : `Caza luciérnagas: ${d.car} de 6. Buscas en ${Math.ceil(d.t)}`
          : d.vistos.includes(yo)
            ? 'Te han encontrado'
            : d.fase
              ? `No te muevas si ${nm(d.busca)} mira`
              : `Escóndete: ${Math.ceil(d.t)}. Empujar cambia de trasto`;
      case 'oficina':
        return `Luz ${Math.ceil(d.luz)} % · ${d.hora || 12} ${d.hora ? 'AM' : 'de la noche'} · ${d.av.length ? `Averías: ${d.av.length}` : 'Sin averías'}`;
      case 'chatarra':
        return `Chatarra triturada: ${d.hecho} de ${d.meta}`;
      case 'carrera':
        return d.va[yo] >= d.arcos.length ? '¡Has llegado!' : `Arco ${d.va[yo] + 1} de ${d.arcos.length}`;
      case 'corona':
        return d.de === yo ? '¡Aguanta la corona!' : d.de ? `La tiene ${nm(d.de)}: empújale` : 'Coge la corona';
      case 'muneca':
        return d.mira === 2 ? '¡QUIETO!' : d.mira === 1 ? 'Se gira…' : '¡Corre, no mira!';
      case 'bolazo':
        return d.eq ? `Vais ${d.m[d.eq[yo]]} a ${d.m[1 - d.eq[yo]]}. Marca en la portería verde` : 'Mete la bola en cualquier portería';
    }
    return MODOS[V.m]?.corto || '';
  }
  vista(V) {
    const C = this.C,
      s = Math.ceil(V.t),
      ro = V.f === 'ronda',
      set = (e, t) => e.textContent !== t && (e.textContent = t);
    set(this.reloj, `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);
    this.reloj.classList.toggle('poco', ro && s <= 10);
    if (ro && s <= 5 && s !== this.us) C.mu.fx('cuenta');
    this.us = s;
    set(this.tit, ro ? MODOS[V.m].n : FASE[V.f] || '');
    set(this.obj, this.objetivo());
    this.el.classList.toggle('oscuro', V.ap > 0);
    // a oscuras (apagón o lámparas apagadas por uno que caza) se apartan puntos, plano y voz
    this.el.classList.toggle('apagado', V.ap > 0 || !!C.cazando);
    this.el.classList.toggle('visto', !!C.visto);
    this.el.classList.toggle('preso', !!V.bi?.some((b) => b[4] === 3 && b[6] === C.yo));
    this.el.classList.toggle('enpodio', V.f === 'podio');
    if (ro && s === 10 && this.us === 11) C.megafono('p_diez');
    const fk = V.i + V.f;
    if (fk !== this.fk) {
      // lo que se decía en la fase anterior ya no viene a cuento
      if (V.f === 'podio' || V.f === 'anuncio') (this.pops.replaceChildren(), (this.av.className = 'w-aviso'));
      this.fk = fk;
    }
    if (V.f !== 'anuncio' && !this.carta.hidden) this.carta.hidden = true;
    // marcador de personas
    const o = Object.keys(V.p).sort((a, b) => (ro ? V.pts[b] - V.pts[a] : 0) || V.est[b] - V.est[a]),
      k = JSON.stringify([o, V.pts, V.est, V.f, V.gan]);
    if (k !== this.lk) {
      this.lk = k;
      this.lista.replaceChildren(
        ...o.map((p) => {
          const l = el(
            'li',
            p === C.yo ? 'yo' : '',
            el('i'),
            el('span', '', p === C.yo ? 'Tú' : C.name(p)),
            el('b', '', V.f === 'podio' ? `+${V.gan[p]}` : ro && V.d?.vid ? '♥'.repeat(V.d.vid[p]) || 'Fuera' : String(V.pts[p])),
            ro ? '' : el('em', '', `${V.est[p]}`),
          );
          l.style.setProperty('--c', C.color(p));
          return l;
        }),
      );
    }
    if (V.yo.hab !== this.hk) {
      this.hk = V.yo.hab;
      const H = HAB[V.yo.hab];
      this.hab.replaceChildren(ico(V.yo.hab), el('span', '', H.n), ...(this.tactil ? [] : [el('kbd', '', this.letra('q'))]));
      if (this.bHab) this.bHab.replaceChildren(ico(V.yo.hab));
    }
    const u = V.yo.ef > 0 ? 1 : 1 - V.yo.cd / HAB[V.yo.hab].cd;
    for (const e of [this.hab, this.bHab])
      if (e) {
        e.style.setProperty('--u', max(0, min(1, u)));
        e.classList.toggle('lista', V.yo.cd <= 0.1);
        e.classList.toggle('viva', V.yo.ef > 0);
      }
    if (V.yo.gr !== this.gk) {
      this.gk = V.yo.gr;
      this.gran.replaceChildren(
        ...[0, 1, 2].map((i) => {
          const e = ico('granada');
          if (i >= V.yo.gr) e.classList.add('no');
          return e;
        }),
        ...(this.tactil ? [] : [el('kbd', '', this.letra('g'))]),
      );
      this.bGr?.style.setProperty('--u', V.yo.gr / 3);
    }
  }
  // ---------- plano ----------
  mapa(M) {
    const c = (this.fondo = document.createElement('canvas'));
    c.width = c.height = 440;
    const g = c.getContext('2d'),
      k = 440 / (LADO * 2);
    g.scale(-k, -k);
    g.translate(-LADO, -LADO);
    g.fillStyle = 'rgba(12,14,22,.9)';
    g.fillRect(-LADO, -LADO, LADO * 2, LADO * 2);
    g.fillStyle = '#8a4a7a';
    for (const a of M.agua) (g.beginPath(), g.arc(a.x, a.z, a.r, 0, 7), g.fill());
    for (const b of M.cajas) {
      g.fillStyle = b.t === 'colchon' ? '#4a6a9a' : b.t === 'muro' ? '#c8a878' : b.h > 1.6 ? '#8c8576' : '#544f48';
      if (b.y < 2) g.fillRect(b.x - b.w / 2, b.z - b.d / 2, b.w, b.d);
    }
    g.fillStyle = '#544f48';
    for (const b of M.cils) (g.beginPath(), g.arc(b.x, b.z, b.r, 0, 7), g.fill());
    g.fillStyle = '#7dff5a';
    for (const b of M.muelles) (g.beginPath(), g.arc(b.x, b.z, 1.3, 0, 7), g.fill());
    this.zona.textContent = TEMA_N[M.tema] || '';
  }
  dibuja() {
    const g = this.plano.getContext('2d'),
      C = this.C,
      V = C.V,
      R = 30,
      k = 110 / R,
      a = C.cyS ?? C.cy,
      X = C.me.x,
      Z = C.me.z;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, 220, 220);
    g.save();
    g.beginPath();
    g.arc(110, 110, 108, 0, 7);
    g.clip();
    g.fillStyle = 'rgba(8,8,14,.85)';
    g.fillRect(0, 0, 220, 220);
    // arriba, hacia donde mira la cámara
    const p = (x, z) => {
      const dx = x - X,
        dz = z - Z;
      return [110 + (-cos(a) * dx + sin(a) * dz) * k, 110 - (sin(a) * dx + cos(a) * dz) * k];
    };
    g.save();
    g.translate(110, 110);
    g.rotate(a);
    g.translate(X * k, Z * k);
    g.drawImage(this.fondo, -LADO * k, -LADO * k, LADO * 2 * k, LADO * 2 * k);
    g.restore();
    const pto = (x, z, r, c, borde) => {
      let [u, v] = p(x, z);
      const d = hypot(u - 110, v - 110);
      if (d > 100) {
        if (!borde) return;
        u = 110 + ((u - 110) / d) * 100;
        v = 110 + ((v - 110) / d) * 100;
      }
      g.fillStyle = c;
      g.beginPath();
      g.arc(u, v, r, 0, 7);
      g.fill();
    };
    if (V.f !== 'podio') (C.cajas || []).forEach((q, i) => V.ca[i] === '1' && pto(...q, 3.5, '#b56bff'));
    if (V.f === 'libre' && V.cu) (C.cunas || []).forEach((q, i) => V.cu[i] === '1' && pto(...q, 3.5, '#ffc83a'));
    for (const m of this.objs()) pto(m.x, m.z, 7, m.c, true);
    // el plano no avisa de quien ronda ni de quien acecha: solo de quien ya persigue o está en el suelo
    for (const b of V.bi || []) if (b[4]) pto(b[1], b[2], 6, b[4] === 4 ? '#6b5a5a' : '#ff3a2a', b[4] === 1 || b[4] === 3);
    const oc = V.f === 'ronda' && V.m === 'escondite';
    for (const id in V.p)
      if (id !== C.yo && !(oc && V.p[id][9] >= 0) && V.p[id][8] !== 4) pto(V.p[id][0], V.p[id][2], 6, C.color(id), true);
    g.restore();
    g.translate(110, 110);
    g.rotate(PI - (C.me.r - a) + PI);
    g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(0, -10);
    g.lineTo(7, 7);
    g.lineTo(0, 3);
    g.lineTo(-7, 7);
    g.fill();
  }
  // sitios a los que hay que ir ahora
  objs() {
    const V = this.C.V,
      d = V.d,
      yo = this.C.yo;
    if (V.f !== 'ronda' || !d) return [];
    if (V.m === 'reparto')
      return V.p[yo][7]
        ? d.casas.map(([x, y, z]) => ({ x, y: y + 2.4, z, c: '#6dff4a', t: 'Entrega' }))
        : [{ x: 5.4, y: 2.6, z: -1.9, c: '#ff9a3a', t: 'Horno' }];
    if (V.m === 'oficina') {
      const L = d.av.map(([x, z, q]) => ({ x, y: 2.6, z, c: '#ff7a3a', t: q > 0.02 ? `${Math.round(q * 100)} %` : 'Avería' })),
        o = this.C.M.zonas.find((q) => q.k === 'oficina');
      this.C.M.placas.forEach(([x, z], i) => {
        const q = this.C.M.puertas[i];
        if (V.bi?.some((b) => b[4] !== 4 && hypot(b[1] - q.x, b[2] - q.z) < 11))
          L.push({ x, y: 2.75, z, c: '#ff3a2a', t: d.pu[i] ? 'Cerrada' : '¡Cierra!' });
      });
      if (hypot(o.x - this.C.me.x, o.z - this.C.me.z) > 14) L.push({ x: o.x, y: 3.2, z: o.z, c: '#8ad0ff', t: 'Oficina' });
      return L;
    }
    if (V.m === 'chatarra')
      return V.p[yo][7]
        ? [{ x: d.cam[0], y: 4, z: d.cam[1], c: '#6dff4a', t: 'Trituradora' }]
        : d.c
            .filter((q) => !q[5])
            .map((q) => ({
              x: q[1],
              y: 1.8,
              z: q[2],
              c: q[3] ? '#ffb03a' : '#d8d2c0',
              t: q[3] ? 'Pesa' : '',
              d: hypot(q[1] - this.C.me.x, q[2] - this.C.me.z),
            }))
            .sort((a, b) => a.d - b.d)
            .slice(0, 3);
    if (V.m === 'carrera') {
      const a = d.arcos[d.va[yo]];
      return a ? [{ x: a[0], y: 4.6, z: a[1], c: '#5fe0ff', t: `Arco ${d.va[yo] + 1}` }] : [];
    }
    if (V.m === 'corona' && d.de !== yo) return [{ x: d.x, y: d.y + 2.6, z: d.z, c: '#ffcf3a', t: 'Corona' }];
    if (V.m === 'careta' && d.quien !== yo) {
      const p = V.p[d.quien];
      return [{ x: p[0], y: p[1] + 2.7, z: p[2], c: '#ff4a3a', t: 'Careta' }];
    }
    if (V.m === 'bolazo') {
      const L = [{ x: d.b[0], y: d.b[1] + 1.8, z: d.b[2], c: '#ffffff', t: 'Bola' }];
      if (d.eq) {
        const s = d.eq[yo] ? -16.5 : 16.5;
        L.push({ x: d.c[0] + (d.g ? 0 : s), y: 3.2, z: d.c[1] + (d.g ? s : 0), c: '#9be86a', t: 'Marca aquí' });
      }
      return L;
    }
    return [];
  }
  marca(k, x, y, z, c, t, borde) {
    const C = this.C,
      W = innerWidth,
      H = innerHeight;
    let e = this.mk[k];
    if (!e) {
      e = this.mk[k] = el('div', 'mk', el('i'), el('span'));
      this.marcas.append(e);
    }
    e.vivo = true;
    const v = (this.v3 ||= C.cam.position.clone()).set(x, y, z).project(C.cam);
    let u = v.x,
      w = v.y;
    const detras = v.z > 1;
    if (detras) ((u = -u), (w = -w));
    const fuera = detras || abs(u) > 0.94 || abs(w) > 0.86;
    if (fuera && !borde) {
      e.hidden = true;
      return;
    }
    if (fuera) {
      if (detras && w > -0.5) w = -0.86;
      const m = max(abs(u) / 0.93, abs(w) / 0.8);
      if (m > 1 || detras) ((u /= m), (w /= m));
    }
    e.hidden = false;
    e.className = 'mk ' + (fuera ? 'lado ' : '') + (borde || '');
    // si dos rótulos caen en el mismo sitio, el segundo se aparta
    let X = ((u + 1) / 2) * W;
    let Y = ((1 - w) / 2) * H;
    if (this.C.V.f === 'podio') Y = max(Y, 118);
    if (!fuera) Y = max(Y, 26);
    else X = min(W - 46, max(46, X));
    // nada encima del marcador, el reloj, el plano ni los botones
    const an = min(1, W / 1280);
    if (X > W - 190 * an && Y < 262 * an) Y = 262 * an;
    if (X < 270 * an && Y < 236 * an) Y = 236 * an;
    if (abs(X - W / 2) < 230 * an && Y < 158 * an) Y = 158 * an;
    if ((abs(X - W / 2) < 200 * an || X > W - 420 * an) && Y > H - 132 * an) Y = H - 132 * an;
    // ni encima de la lista de teclas mientras se ve
    if (!this.pista.classList.contains('no') && Y > H * 0.36) X = max(X, 210 * an);
    const an2 = max(14 + t.length * 3.4, (e.hidden ? 0 : e.lastChild.offsetWidth) / 2 + 8);
    for (let i = 0; i < 8; i++) {
      const o = this.pl.find((q) => abs(q[0] - X) < q[2] + an2 && abs(q[1] - Y) < 29);
      if (!o) break;
      Y = o[1] + (Y < H / 2 ? 30 : -30);
    }
    this.pl.push([X, Y, an2]);
    e.style.transform = `translate(${X}px,${Y}px)`;
    e.style.setProperty('--c', c);
    e.style.setProperty('--a', `${atan2(u * W, w * H)}rad`);
    if (e.lastChild.textContent !== t) e.lastChild.textContent = t;
  }
  frame(dt) {
    const C = this.C,
      V = C.V;
    this.t += dt;
    if (this.t > 14 && !this.pv) {
      this.pv = true;
      this.pista.classList.add('no');
    }
    if (this.tec.has('b')) this.abre(); // si al pulsar no se podía (en el suelo o atrapado), se abre en cuanto se pueda
    if ((this.tp = (this.tp || 0) - dt) <= 0) {
      this.tp = 0.05;
      this.dibuja();
    }
    for (const k in this.mk) this.mk[k].vivo = false;
    this.pl = [];
    this.marcas.hidden = !!C.susto; // con la cara encima, ni rótulos ni flechas
    const me = C.me;
    const oc = V.f === 'ronda' && V.m === 'escondite';
    if (V.f !== 'podio')
      for (const id in C.ps) {
        const q = C.ps[id];
        if (id === C.yo || q.s === 5 || (oc && V.p[id][9] >= 0) || V.p[id][8] === 4) continue;
        // en los juegos de rivales no se sabe dónde está quien no se ve
        const l = hypot(q.x - me.x, q.z - me.z),
          junt = V.f !== 'ronda' || MODOS[V.m].coop;
        if (!junt && l > 11) continue;
        this.marca('p' + id, q.x, q.y + 2.15 * q.esc + 0.1, q.z, C.color(id), C.name(id), l > 4 && junt ? 'gente' : '');
      }
    const fa = C.doble.rotulo();
    if (fa) this.marca('doble', fa.x, fa.y, fa.z, fa.c, fa.t, '');
    // mientras uno va a por ti, los rótulos de las puertas se apagan para no taparlo
    const cazado = (V.bi || []).some((b) => b[4] !== 4 && b[6] === C.yo);
    this.objs().forEach((o, i) => {
      const d = Math.round(hypot(o.x - me.x, o.z - me.z));
      const tenue = cazado && (o.t === 'Cerrada' || o.t === '¡Cierra!');
      this.marca('o' + i, o.x, o.y, o.z, o.c, `${o.t}${o.t ? ' · ' : ''}${d} m`, tenue ? 'obj tenue' : 'obj');
    });
    for (const b of V.bi || [])
      if (b[4] === 1 || b[4] === 3) {
        const mio = b[6] === C.yo;
        if (mio) continue; // a quien persiguen le basta con oírlo
        if (b[4] === 1 && hypot(b[1] - me.x, b[2] - me.z) > 13) continue; // de lejos, solo se oyen los gritos
        this.marca(
          'b' + b[0],
          b[1],
          3.2,
          b[2],
          '#ff3a2a',
          b[4] === 3 ? `¡Salva a ${C.name(b[6])}!` : `Persigue a ${C.name(b[6])}`,
          b[4] === 3 ? 'peligro' : '',
        );
      }
    if (V.f === 'podio')
      V.podio.forEach(
        (id, i) =>
          C.ps[id] &&
          this.marca(
            'w' + i,
            C.ps[id].x,
            C.ps[id].y + 2.3,
            C.ps[id].z,
            C.color(id),
            `${V.podio.findIndex((q) => V.gan[q] === V.gan[id]) + 1}. ${id === C.yo ? 'Tú' : C.name(id)} +${V.gan[id]}`,
            '',
          ),
      );
    for (const k in this.mk)
      if (!this.mk[k].vivo) {
        this.mk[k].remove();
        delete this.mk[k];
      }
    // con uno detrás, los rótulos se apagan: solo quedas tú y lo que viene
    this.ma = (this.ma ?? 1) + ((V.yo.pr ? 0 : V.bi?.some((b) => b[4] === 1 && b[6] === C.yo) ? 0.22 : 1) - (this.ma ?? 1)) * min(1, dt * (V.yo.pr ? 9 : 3));
    this.marcas.style.opacity = this.ma.toFixed(2);
    const ag = this.agu.firstChild;
    ag.style.transform = `scaleX(${me.aguante.toFixed(2)})`;
    this.agu.classList.toggle('mal', !!me.cansado);
    this.agu.classList.toggle('no', me.aguante > 0.99);
    this.mira.hidden = V.f === 'podio' || !!C.bailo;
    this.velo.style.opacity = min(0.5, C.miedo * 0.5).toFixed(2);
    this.controles(dt);
  }
}
export { ZONA_N };
