// El recinto visto por una persona: su cuerpo se mueve aquí al instante; los demás, los muñecos y las cosas llegan del servidor.
import { Doble } from './doble.js';
import * as THREE from 'three';
import { mapa, cerca, suelo, cierra, techo, libre, ZONA_N } from '../red/mapa.js';
import { cuerpo, mueve } from '../red/mov.js';
import { HAB, HABS, DISFRAZ, MODOS, POD_Z } from '../red/abierto.js';
import { Escena, materialEscena } from './escena.js';
import { cargaCuerpo, Avatar, mezcla, manos, linterna, conLinterna, LENTE } from './avatar.js';
import { BRILLO } from './aspectos.js';
import { Flojo } from './flojo.js';
import { Repeticion } from './repeticion.js';
import { quieto, teme, corre, aire, lanza, cae, preso, palazo, dirBate, PALO, empujon, tiro, lleva } from './poses.js';
import { BAILES } from './bailes.js';
import { Bicho, TAM } from './bichos.js';
import { Efectos } from './efectos.js';
import { Rayos, cuerpo as chispea, CORRIENTE } from '../rayos.js';
import { Musica } from './musica.js';
import { cosa, columna, muneca, cono } from './objetos.js';
import { Marcador } from './marcador.js';
import { TEXTO } from './voces.js';
const { sin, cos, PI, exp, max, min, hypot, abs, atan2 } = Math;
const dang = (a, b) => atan2(sin(a - b), cos(a - b)),
  am = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt)),
  az = (a) => a[Math.floor(Math.random() * a.length)],
  V = (x, y, z) => new THREE.Vector3(x, y, z),
  ARR = V(0, 1, 0);
const KO = {
  espalda: ['Por la espalda', 'Ha crujido', 'Te ha mirado'],
  palo: ['Cae…', 'Volverá', 'Aún respira'],
  granada: ['Reventado', 'Aún se mueve', 'Se recompone'],
  meteoro: ['¡Impacto directo!'],
  gigante: ['¡Aplastado!'],
  doble: ['¡Sorpresa explosiva!'],
  queso: ['¡Resbaló en el aceite!'],
  cuerpo: ['¡Placaje!'],
};
const CONF = ['#c8862a', '#7a1a10', '#8a8478', '#3a2a22', '#d8a040', '#b8b0a0']; // chatarra, óxido y chispas
// Losa vieja: canto comido, grietas y mugre en las juntas
let BALD = null;
function baldosa() {
  if (BALD) return BALD;
  const c = document.createElement('canvas'),
    n = 256;
  c.width = c.height = n;
  const g = c.getContext('2d'),
    R = Math.random;
  g.fillStyle = '#e8e4dc';
  g.fillRect(0, 0, n, n);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${R() < 0.5 ? '30,20,14' : '255,250,240'},${R() * 0.1})`;
    g.fillRect(R() * n, R() * n, 2 + R() * 16, 1 + R() * 4);
  }
  for (const [w, a] of [
    [34, 0.16],
    [18, 0.3],
    [7, 0.75],
  ]) {
    g.strokeStyle = `rgba(16,9,7,${a})`;
    g.lineWidth = w;
    g.strokeRect(0, 0, n, n);
  }
  for (let k = 0; k < 4; k++) {
    let x = R() < 0.5 ? 0 : n,
      y = R() * n,
      a = x ? PI : 0;
    g.strokeStyle = 'rgba(10,6,5,.85)';
    g.lineWidth = 1.5 + R() * 2;
    g.beginPath();
    g.moveTo(x, y);
    for (let i = 0; i < 9; i++) {
      a += (R() - 0.5) * 1.3;
      g.lineTo((x += cos(a) * 17), (y += sin(a) * 17));
    }
    g.stroke();
  }
  for (let i = 0; i < 7; i++) {
    g.fillStyle = 'rgba(14,8,6,.8)';
    g.beginPath();
    const e = R() * n,
      q = 6 + R() * 13,
      b = R() < 0.5 ? 0 : n;
    if (i % 2) g.arc(e, b, q, 0, 7);
    else g.arc(b, e, q, 0, 7);
    g.fill();
  }
  BALD = new THREE.CanvasTexture(c);
  BALD.colorSpace = THREE.SRGBColorSpace;
  BALD.anisotropy = 16;
  return BALD;
}
export class Cliente {
  // A: { world, snd, act, name, color, aspecto, yo, tactil, nombres() }
  static async crea(A) {
    await cargaCuerpo();
    return new Cliente(A);
  }
  constructor(A) {
    Object.assign(this, A);
    this.cam = new THREE.PerspectiveCamera(68, innerWidth / innerHeight, 0.08, 260);
    this.camVieja = this.world.cam;
    this.world.cam = this.cam;
    this.mu = new Musica(this.snd);
    this.me = cuerpo();
    this.cy = 0;
    this.cp = 0.12;
    this.cd = 4.6;
    this.giba = 0;
    this.kick = 0;
    this.fovK = 0;
    this.lento = 0;
    this.T = 0;
    this.envio = 0;
    this.tp = -1;
    this.ent = { x: 0, z: 0, corre: false, salta: false, lanza: false };
    this.ps = {}; // un avatar por persona
    this.bi = {};
    this.gr = {};
    this.db = {};
    this.cosas = {};
    this.desf = null;
    this.V = null;
    this.flash = 0;
    this.miedo = 0;
    this.ultB = 1;
    this.hud = new Marcador(this);
    this.doble = new Doble(this);
    this.vt = {};
    this.mu.carga().then(() => this.megafono('p_hola'));
  }
  // ---------- voces ----------
  // cada persona tiene su timbre: una de las dos voces, más grave o más aguda
  dice(id, k, g = 1) {
    const q = this.ps[id];
    if (!q || (this.vt[id] || 0) > this.T) return;
    const i = Object.keys(this.V.p).sort().indexOf(id);
    this.vt[id] = this.T + 0.55;
    const c = this.cam.position,
      d = max(1, hypot(q.x - c.x, q.z - c.z) / 5); // se oye algo más lejos que un golpe
    this.mu.voz(
      k + (i % 2 ? '_b' : '_a'),
      this.rel(q.x, q.y + 1.6, q.z).map((v) => v / d),
      0.9 * g,
      [0.94, 1.02, 1.2, 1.28][i % 4] + Math.random() * 0.08,
    );
  }
  megafono(k, r = 0) {
    if (this.cazando || (r && (this.vm || 0) > this.T)) return;
    // la megafonía suena como una cinta gastada, no a feria; va por su propio volumen para poder callarla a media frase
    const S = this.snd,
      { fx, fxWet } = S;
    if (S.ctx && fx && this.megaDe !== fx) // snd.cut() desconecta el canal: hay que rehacerlo
      (this.megaDe = fx), (this.mega = [fx, fxWet].map((a) => {
        const g = S.ctx.createGain();
        if (a) g.connect(a);
        return g;
      }));
    if (this.mega) ((S.fx = this.mega[0]), (S.fxWet = fxWet && this.mega[1]));
    const d = this.mu.voz(k, null, 0.55, 0.66, true);
    S.fx = fx;
    S.fxWet = fxWet;
    this.vm = this.T + max(d, 2) + r;
    if (TEXTO[k]) this.hud.sub(`Megafonía: ${TEXTO[k]}`);
  }
  burla(b, t, n, g = 1.6) {
    if ((this.vb || 0) > this.T) return;
    const k = t + Math.floor(Math.random() * n);
    this.vb = this.T + 5;
    this.mu.voz(
      k,
      this.rel(b.x, 2, b.z).map((v) => v * 0.45),
      g,
      { bruno: 0.68, tima: 0.96, otto: 0.76, tiko: 0.84 }[b.k] || 0.8,
    );
    if (hypot(b.x - this.me.x, b.z - this.me.z) < 22)
      this.hud.sub(`${{ bruno: 'Berta', tima: 'Jacinta', otto: 'Vico', tiko: 'Pingo' }[b.k] || 'Alguien'}: ${TEXTO[k]}`);
  }
  // ---------- escenario ----------
  monta(seed) {
    this.desmonta();
    this.seed = seed;
    this.M = mapa(seed);
    this.E = new Escena(this.world.r, this.M, this.world.quality);
    this.kPer = undefined;
    this.E.trueno = () => setTimeout(() => this.mu.fx('trueno', null, 0.8), 500 + Math.random() * 1500);
    this.s = this.E.s;
    this.fx = new Efectos(this.s);
    this.rayos = new Rayos(this.s, 16);
    this.muro = columna('#5fd0ff', 1, 7);
    this.muro.visible = false;
    this.s.add(this.muro);
    this.bate = cosa('bate', this.E.mat);
    // tus manos van pegadas a la cámara, detrás del haz: sin un poco de luz propia se quedan en negro
    this.matMano = materialEscena(this.E.U);
    this.matMano.emissive.setRGB(0.024, 0.019, 0.016);
    this.hud.mapa(this.M);
    this.flash = 0;
    this.fade = 0;
    this.pp = this.cazaT = this.oscu = 0;
    this.mano1 = null;
  }
  desmonta() {
    if (!this.E) return;
    this.doble?.quita();
    for (const p of Object.values(this.ps)) p.av.quita();
    for (const b of Object.values(this.bi)) b.suelta();
    for (const d of Object.values(this.db)) d.av.quita();
    this.ps = {};
    this.bi = {};
    this.db = {};
    this.gr = {};
    this.cosas = {};
    this.E.quita();
    this.E = null;
  }
  quita() {
    BRILLO.value = 1;
    if (this.world.uCo) this.world.uCo.value = 0;
    this.mu.para();
    this.desmonta();
    this.snd.acustica?.('local');
    this.world.cam = this.camVieja;
    this.world.resize();
    this.hud.quita();
  }
  // Un grupo de cosas iguales que aparece y desaparece según lo que mande el servidor
  pon(k, tipo, L, f, hazlo = null) {
    const c = (this.cosas[k] ||= { L: [], v: 0 });
    while (c.L.length < L.length) {
      const o = hazlo ? hazlo(c.L.length) : cosa(tipo, this.E.mat);
      this.s.add(o);
      c.L.push(o);
    }
    c.L.forEach((o, i) => {
      o.visible = i < L.length;
      if (o.visible) f(o, L[i], i);
    });
    return c;
  }
  rel(x, y, z) {
    const c = this.cam.position;
    return [x - c.x, y - c.y, z - c.z];
  }
  // ¿hay pared entre esto y la cámara?
  tapado(x, z) {
    const c = this.cam.position,
      d = Math.hypot(x - c.x, z - c.z);
    for (let l = 0.8; l < d - 0.8; l += 0.6) if (!libre(this.M, c.x + ((x - c.x) * l) / d, c.z + ((z - c.z) * l) / d)) return true;
    return false;
  }
  son(k, x, y, z, g = 1) {
    this.mu.fx(k, this.rel(x, y, z), g * (this.tapado(x, z) ? 0.55 : 1.5));
  }
  zarpa(e, fase) {
    const dx = e.x - this.cam.position.x,
      dz = e.z - this.cam.position.z,
      l = hypot(dx, dz),
      a = atan2(dx, dz) - (this.cyS ?? this.cy);
    if (l < 22) this.snd.zarpa(fase, -sin(a) * 0.8, min(1, 5 / max(l, 1)) * (this.tapado(e.x, e.z) ? 0.5 : 1));
  }
  // ---------- lo que llega ----------
  recibe(V, ev) {
    if (V.k !== 'mundo') return;
    if (V.seed !== this.seed) this.monta(V.seed);
    const ya = performance.now() / 1000,
      o = V.h - ya;
    this.desf = this.desf == null || abs(o - this.desf) > 1 ? o : o > this.desf ? o : this.desf + (o - this.desf) * 0.03;
    this.ante = this.V;
    this.V = V;
    if (V.cajas) this.cajas = V.cajas;
    if (V.cunas) this.cunas = V.cunas;
    if (V.losas) this.losas = V.losas;
    if (V.f === 'libre') this.losas = null;
    this.dinamico();
    // mi cuerpo: solo se corrige si el servidor lo ha recolocado
    const m = V.p[this.yo];
    if (m && V.yo.tp !== this.tp) {
      const lejos = hypot(m[0] - this.me.x, m[2] - this.me.z) > 1.2;
      const ag = this.me.aguante;
      Object.assign(this.me, cuerpo(m[0], m[1], m[2]), { r: m[3], aguante: ag });
      if (lejos && (this.tp < 0 || V.f !== this.ante?.f)) this.cy = m[3];
      this.tp = V.yo.tp;
      this.camS = null;
    }
    for (const id in V.p) {
      const q = (this.ps[id] ||= this.nuevo(id));
      q.buf.push([V.h, ...V.p[id]]);
      if (q.buf.length > 12) q.buf.shift();
    }
    for (const id in this.ps) if (!V.p[id]) (this.ps[id].av.quita(), delete this.ps[id]);
    (this.rep ||= new Repeticion(this)).graba(V, ev);
    for (const e of ev) this.evento(e);
    if (!this.rep.va) this.hud.vista(V);
  }
  // Las persianas y las puertas que hay echadas ahora, iguales que en el servidor
  puertas() {
    const V = this.V,
      pu = V.f === 'ronda' && V.d?.pu,
      k = `${V.ci}|${pu}`;
    if (this.kPer === k) return;
    const antes = this.kPer;
    this.kPer = k;
    cierra(this.M, V.ci, pu ? this.M.puertas.filter((_, i) => pu[i]) : []);
    this.E.echa(this.M.per);
    if (antes === undefined) return;
    if (`${antes}`.split('|')[0] !== `${V.ci}` && V.ci !== null) {
      const q = [...this.M.per].sort((a, b) => hypot(a.x - this.me.x, a.z - this.me.z) - hypot(b.x - this.me.x, b.z - this.me.z))[0];
      if (q) setTimeout(() => this.E && this.son('pared', q.x, 1.5, q.z, 1.3), 420);
    }
  }
  dinamico() {
    const V = this.V,
      L = this.losas;
    this.puertas();
    if (!L) {
      this.M.din = null;
      return;
    }
    const e = V.d?.l;
    this.M.din = L.map((l, i) => ({ x: l[0], y: l[1], z: l[2], w: l[3], h: l[4], d: l[5], e: e ? +e[i] : 0, i })).filter((l) => l.e < 2);
  }
  nuevo(id) {
    const av = new Avatar(this.aspecto(id), this.color(id));
    this.s.add(av.root);
    const mano = new THREE.Group();
    av.h.handL.add(mano);
    const b = this.bate.clone();
    mano.add(b);
    const foco = new THREE.Group();
    foco.add(linterna(this.E.mat));
    av.h.handR.add(foco);
    const aro = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.55, 40).rotateX(-PI / 2),
      new THREE.MeshBasicMaterial({ color: this.color(id), transparent: true, opacity: 0.65, depthWrite: false }),
    );
    this.s.add(aro);
    const quita = av.quita.bind(av);
    av.quita = () => {
      aro.removeFromParent();
      aro.geometry.dispose();
      aro.material.dispose();
      quita();
    };
    return {
      id,
      av,
      b,
      mano,
      foco,
      aro,
      buf: [],
      f: 0,
      x: 0,
      y: 0,
      z: 0,
      r: 0,
      v: 0,
      vy: 0,
      s: 0,
      ts: 0,
      pa: 9,
      em: 9,
      ti: 9,
      pose: null,
      esc: 1,
      disf: -1,
      b0: 0,
      tb: 0,
      cae: 1,
    };
  }
  evento(e) {
    const H = this.hud,
      yo = this.yo,
      mia = e.p === yo,
      q = this.ps[e.p],
      F = this.fx,
      mu = this.mu,
      nm = (p) => (p === yo ? 'Tú' : this.name(p));
    switch (e.type) {
      case 'txt':
        H.pop(e.txt, 'aviso');
        break;
      case 'mas':
        H.pop(`+${e.n}`, 'mas');
        mu.fx('punto');
        break;
      case 'cuna':
        mu.fx('punto', null, 0.7);
        H.pop('+1', 'mas');
        F.echa(this.me.x, this.me.y + 0.8, this.me.z, 14, { col: ['#ffc83a', '#fff2b0'], v: 3, tam: 0.12, luz: 2 });
        break;
      case 'mapa':
        this.fade = 0;
        break;
      case 'anuncio':
        H.anuncia();
        setTimeout(() => this.E && this.V.m && this.megafono('m_' + this.V.m), 500);
        mu.fx('fanfarria', null, 0.8);
        break;
      case 'ya':
        mu.fx('ya');
        H.pop('¡Ya!', 'ya');
        break;
      case 'podio':
        // primero, la mejor caída de la ronda
        if (this.rep?.empieza()) {
          mu.fx('redoble');
          this.trasRep = () => this.evento(e);
          break;
        }
        mu.fx('fanfarria');
        setTimeout(() => {
          if (!this.E || this.V.f !== 'podio') return;
          this.megafono('p_gana');
        }, 900);
        for (let i = 0; i < 5; i++)
          setTimeout(
            () =>
              this.E &&
              this.fx.echa(-3 + Math.random() * 8, 3.4, 11.5 + Math.random() * 2, 50, {
                col: CONF,
                v: 5,
                up: 4,
                tipo: 2,
                g: 4,
                vida: 2.6,
                tam: 0.1,
                roce: 1.8,
                luz: 1.3,
              }),
            i * 420,
          );
        break;
      case 'imp':
        Object.assign(this.me, { vx: e.x, vy: e.y, vz: e.z, suelo: false, vuela: 0.5, caido: 0.85, lanza: 0 });
        this.cae1 = Math.random() < 0.5 ? 1 : -1;
        this.giba = 0.5;
        this.baila(0);
        break;
      case 'brinco':
        Object.assign(this.me, { vx: e.x, vy: e.y, vz: e.z, suelo: false, vuela: 0.6, caido: 0, lanza: 0 });
        this.fovK = 14;
        break;
      case 'zarpazo':
        // el aviso: se oye armar el brazo y, si va por ti, la vista se te va hacia él
        this.zarpa(e, 'aviso');
        if (mia) this.zar = { t: 0, k: e.k, x: e.x, z: e.z };
        break;
      case 'falla': {
        // el zarpazo al aire: las uñas pasan junto al oído y acaban en la pared o en el suelo
        const a = atan2(e.cx - e.x, e.cz - e.z),
          x = e.cx + sin(a) * 0.9,
          z = e.cz + cos(a) * 0.9,
          pared = !libre(this.M, x, z),
          px = pared ? e.cx : x,
          pz = pared ? e.cz : z;
        this.zarpa(e, mia ? 'roza' : 'falla');
        F.echa(px, pared ? 1.1 : 0.1, pz, 9, { col: ['#6e675d', '#8a8276'], tipo: 1, v: 2.4, up: 0.6, tam: 0.45, g: -0.2, vida: 0.7 });
        if (mia) this.giba = max(this.giba, 0.5);
        break;
      }
      case 'golpe':
        if (e.zk) {
          // zarpazo: ni chispas ni polvo de empujón entre amigos
          this.zarpa(e, 'araña');
          if (q) q.cae = Math.random() < 0.5 ? 1 : -1;
          this.dice(e.p, az(['ay', 'au']));
          if (mia) {
            this.giba = max(this.giba, 0.9);
            this.hud.arana(this.world.reduced);
            navigator.vibrate?.(90);
            H.pop(`Zarpazo de ${{ bruno: 'Berta', tima: 'Jacinta', otto: 'Vico', tiko: 'Pingo' }[e.zk]}`, 'mal');
          }
          break;
        }
        this.son('golpe', e.x, e.y + 1, e.z);
        F.echa(e.x, e.y + 1.1, e.z, 12, { col: ['#fff', '#ffe27a'], tipo: 3, v: 4, tam: 0.24, vida: 0.6, luz: 1.4 });
        F.echa(e.x, e.y + 0.6, e.z, 8, { col: ['#b8b0a0'], tipo: 1, v: 2, tam: 0.6, g: -0.5, vida: 0.7 });
        if (q) q.cae = Math.random() < 0.5 ? 1 : -1;
        this.dice(e.p, az(['ay', 'uf', 'au']));
        if (e.de && Math.random() < 0.5) setTimeout(() => this.E && this.dice(e.de, 'uf', 0.6), 450);
        if (mia && e.de) H.pop(`Te ha tirado ${nm(e.de)}`, 'mal');
        else if (e.de === yo) H.pop(az(['¡Empujón!', '¡A volar!', '¡Aparta!']), 'bien');
        break;
      case 'manotazo':
        if (!mia && q) q.em = 0;
        if (q) this.son('empuja', q.x, q.y + 1.2, q.z, 0.6);
        break;
      case 'palo':
        if (!mia && q) q.pa = 0;
        if (q) this.son('zas', q.x, q.y + 1.2, q.z, 0.8);
        break;
      case 'tiraG':
        if (!mia && q) q.ti = 0;
        if (q) this.son('zas', q.x, q.y + 1.2, q.z, 0.4);
        break;
      case 'toca':
      case 'tumba':
        this.pega(e, q, mia);
        break;
      case 'usa':
        this.usada(e, mia);
        break;
      case 'habil':
        H.habil(e.k);
        mu.fx('habil');
        break;
      case 'pum': {
        const d = e.k === 'meteoro';
        this.son('pum', e.x, e.y + 0.5, e.z, 1.5);
        F.echa(e.x, e.y + 0.6, e.z, 60, { col: ['#ffdf6a', '#ff8a2a', '#ff4a1a'], v: 11, up: 5, tam: 0.42, luz: 3, vida: 0.7, roce: 2.5 });
        F.echa(e.x, e.y + 0.6, e.z, 26, {
          col: d ? ['#a89a88'] : ['#3a3230', '#6a5a50'],
          tipo: 1,
          v: 5,
          up: 2,
          tam: 1.3,
          g: -1,
          vida: 1.3,
          roce: 3,
          a: 0.8,
        });
        F.echa(e.x, e.y + 0.6, e.z, 40, { col: CONF, tipo: 2, v: 9, up: 7, g: 7, vida: 1.8, tam: 0.1, luz: 1.3 });
        F.onda(e.x, e.y, e.z, d ? 7 : 5.4, d ? '#ffb04a' : '#ff7a3a');
        const k = max(0, 1 - hypot(e.x - this.me.x, e.z - this.me.z) / 26);
        this.giba = max(this.giba, 1.1 * k);
        this.destello(e.x, e.y + 1.5, e.z);
        break;
      }
      case 'apagon':
        this.rompeVoz?.(2);
        this.megafono('p_luz');
        H.aviso('Se ha ido la luz', 'mal', 3);
        mu.fx('trueno', null, 1.1);
        this.snd.play('apagon', { g: 0.9 });
        setTimeout(() => this.E && mu.fx('mira', [-sin(this.cy) * 7, 0, -cos(this.cy) * 7], 1.4), 1900);
        break;
      case 'luz':
        this.megafono('p_vuelve', 1);
        mu.fx('ya', null, 0.6);
        H.pop('Vuelve la luz', 'bien');
        break;
      case 'pared': {
        const b = this.bi[e.k];
        this.son('caida', e.x, 1, e.z, 0.8);
        F.echa(e.x, 1.4, e.z, 14, { col: ['#8a8276', '#b8b0a0'], tipo: 1, v: 3, tam: 0.6, g: 1, vida: 0.7 });
        F.piezas(e.x, 1.4, e.z, Math.random() * 6, 5);
        if (b) this.giba = max(this.giba, 0.4 * max(0, 1 - hypot(e.x - this.me.x, e.z - this.me.z) / 16));
        break;
      }
      case 'pilla':
        this.rompeVoz?.(2);
        this.calla = 5;
        if (!mia) {
          // un solo grito, desde donde está: pasa pocas veces y detrás queda el silencio
          this.snd.play('grito_amigo', {
            at: this.rel(e.x, 1.5, e.z),
            g: 1.5,
            rate: 0.95 + Math.random() * 0.15,
            lpf: this.tapado(e.x, e.z) ? 900 : 0,
          });
          if (!this.world.reduced) this.E.corte = 0.8;
        }
        if (!mia) H.aviso(`${this.name(e.p)} está en apuros. Pégale por detrás`, 'mal', 3);
        if (mia) {
          this.snd.scream(e.k);
          this.world.newBlood();
          this.lente = 1;
          this.stat = 0.16;
          // te coge: un instante con su cara encima, a lo que abarque la pantalla
          this.susto = { t: 0, k: e.k };
          setTimeout(() => this.E && this.snd.play('carne', { g: 1.1, at: [0, -0.1, -0.5] }), 420);
          this.giba = 1.2;
          this.flash = 0.22;
          this.camS = null;
        } else this.son('mira', e.x, 1.5, e.z);
        break;
      case 'libre':
        this.son('punto', e.x, 1, e.z);
        F.echa(e.x, 1.2, e.z, 24, { col: ['#9be86a', '#fff'], tipo: 3, v: 5, tam: 0.22, luz: 1.4 });
        H.pop(
          mia ? `¡${e.de ? this.name(e.de) + ' te ha salvado' : 'Libre'}!` : e.de === yo ? '¡Rescate!' : `${this.name(e.p)} se ha librado`,
          'bien',
        );
        break;
      case 'renace':
        if (mia) H.pop('Reapareces con otra habilidad', 'aviso');
        this.aparece(e.x, 0, e.z);
        break;
      case 'caza':
        if (this.bi[e.k]) this.burla(this.bi[e.k], 'b_', 6);
        if (mia) {
          // el consejo llega cuando ya lo has visto
          const consejo =
            {
              tima: 'No le quites los ojos de encima',
              otto: 'Te ha oído',
              tiko: this.M.agua.length ? 'Te ha olido. Las bolas borran tu rastro' : 'Te ha olido. Corre',
            }[e.k] || 'Corre';
          setTimeout(() => this.E && H.aviso(consejo, 'mal', 2.4), 1150);
          // primero nada: se corta la luz, se calla todo y la vista se te va hacia él. El grito llega después
          this.visto = { t: 0, e };
          this.miedo = 1;
          this.calla = 0.4;
          this.snd.hush?.(0.05);
          this.E.corte = 0.38;
        } else {
          this.son('mira', e.x, 1.6, e.z, 0.6);
          if (e.p) H.pop(`Ha visto a ${this.name(e.p)}`, 'mal');
        }
        break;
      case 'levanta':
        // se levanta furioso: se le oye
        if (e.k !== 'muneca') this.snd.play('grito_' + e.k, { at: this.rel(e.x, 1.8, e.z).map((v) => v * 0.6), g: 0.8, rate: 0.75 });
        else this.son('mira', e.x, 1, e.z, 0.7);
        break;
      case 'rebota':
        this.son('boing', e.x, 1, e.z);
        break;
      case 'coge':
        mu.fx('coge');
        break;
      case 'entrega':
        this.son('punto', e.x, 1, e.z);
        F.echa(e.x, 1, e.z, 40, { col: ['#7dff5a', '#fff', '#ffd23a'], tipo: 2, v: 6, up: 5, g: 6, vida: 1.4, tam: 0.1, luz: 1.3 });
        if (!mia) H.pop(`${nm(e.p)} entrega ${e.n}`, 'aviso');
        break;
      case 'carga':
        mu.fx('coge', null, 0.8);
        H.pop(`${nm(e.p)}: +${e.n} a la trituradora`, 'aviso');
        break;
      case 'averia':
        this.son('pita', e.x, 1.4, e.z, 1.2);
        H.aviso(`Avería: ${ZONA_N[e.s] || 'pasillo'}`, 'mal', 2.4);
        break;
      case 'arregla':
        this.son('punto', e.x, 1.4, e.z);
        H.pop(mia ? '¡Arreglado! +9 de luz' : `${nm(e.p)} arregla una avería`, mia ? 'bien' : 'aviso');
        break;
      case 'puerta':
        for (const [i, q2] of this.M.puertas.entries())
          if (e.pu[i] !== (this.puA || [0, 0])[i]) this.son(e.pu[i] ? 'pared' : 'salto', q2.x, 1.5, q2.z, 1.2);
        this.puA = e.pu;
        break;
      case 'hora':
        mu.fx('ya');
        H.aviso(`${e.h} de la madrugada`, 'aviso', 2.4);
        break;
      case 'aporrea':
        this.son('pared', e.x, 1.5, e.z, 1.6);
        if (hypot(e.x - this.me.x, e.z - this.me.z) < 7) this.giba = max(this.giba, 0.5);
        break;
      case 'golpea': {
        // la sala calla, tiembla la persiana y las luces parpadean con cada golpe
        const d = hypot(e.x - this.me.x, e.z - this.me.z),
          f = 0.45 + e.n * 0.12;
        this.calla = 2.5;
        this.E.golpea(e.x, e.z, f);
        this.snd.play('golpe_susto', { at: this.rel(e.x, 1.6, e.z), g: 0.9 + e.n * 0.14, rate: 0.62 + e.n * 0.03 });
        this.son('pared', e.x, 1.5, e.z, 1.3);
        F.echa(e.x, 2.6, e.z, 10 + e.n * 3, { col: ['#8a8276', '#5a5048'], tipo: 1, v: 2, tam: 0.5, g: 2, vida: 0.9 });
        this.giba = max(this.giba, f * 0.8 * max(0, 1 - d / 24));
        this.E.corte = 0.12 + e.n * 0.03;
        if (!e.n) H.sub('[golpes en una persiana]');
        if (e.n === 1) this.megafono('p_pers' + (Math.random() < 0.5 ? 0 : 1));
        break;
      }
      case 'revientap': {
        const d = hypot(e.x - this.me.x, e.z - this.me.z);
        this.calla = 0;
        this.E.golpea(e.x, e.z, 1, true);
        this.E.corte = 1.7;
        const s = e.p === yo ? this.snd.silencio() : 0; // si va a por ti, antes se calla todo
        this.snd.play('grito_' + e.k, { at: this.rel(e.x, 1.7, e.z), g: 1.5, rate: 0.9, t: s });
        this.snd.play('golpe_susto', { g: 0.9, rate: 0.8, t: s });
        F.echa(e.x, 1.5, e.z, 40, { col: ['#8a8276', '#3a322c'], tipo: 1, v: 4, tam: 1.2, vida: 1.4 });
        F.piezas(e.x, 1.6, e.z, 0, 8);
        this.giba = max(this.giba, 1.3 * max(0.25, 1 - d / 26));
        if (d < 16) this.stat = 0.14;
        setTimeout(() => this.E && this.megafono('p_pers2'), 1500);
        H.aviso(e.p === yo ? '¡Ha entrado, y viene a por ti!' : '¡Ha entrado!', 'mal', 2.2);
        break;
      }
      case 'destroza':
        this.son('pum', e.x, 1.2, e.z, 1.3);
        this.E.corte = 0.7;
        H.aviso(`${{ bruno: 'Berta', tima: 'Jacinta', otto: 'Vico', tiko: 'Pingo' }[e.k]} ha entrado en la oficina`, 'mal', 2.4);
        break;
      case 'pasa':
        if (q) this.son('boing', q.x, q.y + 1, q.z);
        H.aviso(mia ? '¡La llevas tú! Toca a alguien' : `La careta la lleva ${nm(e.p)}`, mia ? 'mal' : 'aviso', 2);
        break;
      case 'revienta':
        this.evento({ type: 'pum', x: e.x, y: e.y + 1, z: e.z, k: 'granada' });
        H.pop(mia ? '¡Te ha reventado en la cara!' : `¡${nm(e.p)} por los aires!`, mia ? 'mal' : 'bien');
        break;
      case 'turno':
        H.aviso(mia ? 'Te toca buscar. ¡Caza luciérnagas!' : `Busca ${nm(e.p)}. ¡Escóndete!`, 'aviso', 3.4);
        break;
      case 'busca':
        mu.fx('ya');
        H.aviso(this.V.d?.busca === yo ? '¡A buscar!' : '¡Ya vienen!', 'ya', 1.5);
        break;
      case 'luci':
        mu.fx('punto');
        H.pop(e.n >= 6 ? '¡Olfato listo!' : `${e.n} de 6`, 'mas');
        F.echa(e.x, 1.1, e.z, 16, { col: ['#c8ff5a', '#fff'], v: 3.5, up: 1.5, tam: 0.18, luz: 4, vida: 0.7 });
        break;
      case 'olfato':
        this.son('pita', e.x, 0.6, e.z, 1.6);
        F.echa(e.x, 1.2, e.z, 26, { col: ['#6dff4a', '#d8ff9a'], v: 1.4, up: 5, g: -1, tam: 0.3, luz: 4, vida: 1.1 });
        break;
      case 'fantasma':
        this.son('caida', e.x, e.y, e.z, 1);
        F.echa(e.x, e.y, e.z, 18, { col: ['#c9b8ff', '#ffffff'], v: 3, up: 2, tam: 0.24, luz: 3, vida: 0.8 });
        if (mia) H.pop('¡Baldosa rota!', 'mas');
        break;
      case 'acecho':
        // silencio, luces que fallan y una respiración a la espalda
        this.rompeVoz?.(1.1);
        this.calla = 7;
        this.ac = 22;
        this.snd.play('susurro' + Math.floor(Math.random() * 3), { at: [e.x - this.me.x, 0, e.z - this.me.z], g: 1.4, rate: 0.85 });
        this.snd.play('interferencia', { g: 0.35 });
        this.stat = 0.1;
        H.sub('[alguien respira detrás de ti]');
        if (!this.regla) {
          this.regla = true;
          setTimeout(() => this.E && H.pop('Míralo y no se moverá', 'aviso'), 2200);
        }
        break;
      case 'esfuma':
        F.echa(e.x, 1.4, e.z, 30, { col: ['#0c0a0c', '#241c20'], tipo: 1, v: 1.6, tam: 1.6, g: -0.5, vida: 1.3 });
        this.snd.play('susurro1', { at: this.rel(e.x, 1.5, e.z), g: 1.2, rate: 0.75 });
        if (mia || hypot(e.x - this.me.x, e.z - this.me.z) < 14) {
          this.stat = 0.16;
          this.E.corte = 0.5;
        }
        break;
      case 'pita':
        this.son('pita', e.x, e.y, e.z, 1.3);
        break;
      case 'pillado':
        if (q) {
          this.son('boing', q.x, q.y + 1, q.z);
          F.echa(q.x, q.y + 0.8, q.z, 30, { col: CONF, tipo: 2, v: 6, up: 4, g: 6, vida: 1.2, tam: 0.1 });
        }
        H.pop(mia ? '¡Te han visto!' : `${nm(e.p)}, al descubierto`, mia ? 'mal' : 'bien');
        break;
      case 'cae':
        if (this.V.f !== 'ronda') break;
        this.dice(e.p, 'cae', 1.3);
        // el cuerpo sigue cayendo a la vista de todos hasta estamparse
        if (q) q.tum = { t: 0, x: q.x, y: q.y, z: q.z, vy: min(-6, q.vy || 0), g: Math.random() < 0.5 ? 1 : -1, r: q.r };
        if (e.n === 0) H.aviso(mia ? 'Sin vidas. ¡Golpea y rompe baldosas!' : `${nm(e.p)}, fuera`, mia ? 'mal' : 'aviso', 2.4);
        else if (mia) H.aviso(e.n === 1 ? 'Te queda una vida' : 'Te quedan dos vidas', 'mal', 1.6);
        if (!mia || e.n > 1 || e.n === undefined)
          H.pop(
            mia ? '¡Al vacío!' : `${nm(e.p)} se cae${e.de ? `, gracias a ${e.de === yo ? 'ti' : this.name(e.de)}` : ''}`,
            mia ? 'mal' : 'bien',
          );
        break;
      case 'arco':
        mu.fx('punto');
        H.pop(`Arco ${e.n}`, 'mas');
        F.echa(this.me.x, this.me.y + 1, this.me.z, 26, { col: ['#fff', '#5fe0ff'], v: 6, tam: 0.2, luz: 2.5, vida: 0.6 });
        break;
      case 'meta':
        mu.fx('fanfarria', null, mia ? 1 : 0.5);
        H.aviso(`${nm(e.p)} ${mia ? 'llegas' : 'llega'} en el puesto ${e.n}`, mia ? 'bien' : 'aviso', 2.5);
        break;
      case 'corona':
        mu.fx(mia ? 'fanfarria' : 'boing', null, 0.7);
        H.aviso(mia ? '¡La corona es tuya! ¡Corre!' : `${nm(e.p)} tiene la corona`, mia ? 'bien' : 'aviso', 2);
        break;
      case 'tic':
        mu.fx('tic');
        break;
      case 'mira':
        if (e.m === 1) mu.fx('mira');
        if (e.m === 2) H.aviso('¡Quieto!', 'mal', 1);
        if (e.m === 0) H.aviso('¡Corre!', 'bien', 0.9);
        break;
      case 'vista':
        this.son('caida', e.x, e.y + 1, e.z);
        F.echa(e.x, e.y + 1, e.z, 40, { col: ['#ff3a1a', '#ffb08a'], v: 7, tam: 0.25, luz: 3, vida: 0.6 });
        if (mia) {
          H.pop('¡Te ha visto! A empezar', 'mal');
          this.flash = 0.6;
          this.giba = 0.6;
        }
        break;
      case 'llega':
        mu.fx('punto');
        H.pop(`${nm(e.p)} ${mia ? 'llegas' : 'llega'}`, mia ? 'bien' : 'aviso');
        break;
      case 'toque':
        if (this.V.d?.b) this.son('golpe', ...this.V.d.b.slice(0, 3), min(1.2, e.f / 12));
        break;
      case 'gol':
        mu.fx('fanfarria');
        this.giba = 0.4;
        F.echa(e.x, 1.5, e.z, 90, { col: CONF, tipo: 2, v: 11, up: 8, g: 6, vida: 2.4, tam: 0.12, luz: 1.4 });
        H.aviso(e.p ? `¡Gol de ${e.p === yo ? 'tu parte' : this.name(e.p)}!` : '¡Gol en propia!', 'bien', 2);
        break;
    }
  }
  // Golpe a un animatrónico. El dibujo espera a que el bate llegue de verdad
  pega(e, q, mia) {
    const palo = ['palo', 'espalda', 'gigante'].includes(e.con) || (e.type === 'toca' && q?.pa < 0.3),
      falta = palo && q ? max(0, 0.21 - q.pa) : 0,
      b = this.bi[e.k],
      ko = e.type === 'tumba';
    if (b) b.espera = falta;
    setTimeout(() => {
      if (!this.E) return;
      const F = this.fx,
        y = 1.5,
        h = 1;
      if (ko) {
        F.piezas(e.x, y, e.z, e.a, e.con === 'granada' ? 20 : 12);
        if (q && Math.random() < 0.6) setTimeout(() => this.E && this.dice(e.p, az(['ay', 'uf', 'au'])), 350);
        if (Math.random() < 0.55) setTimeout(() => this.E && this.megafono('p_ko' + Math.floor(Math.random() * 4), 5), 1300);
        else if (b) setTimeout(() => this.E && b.e === 4 && this.burla(b, 'k_', 4), 2100);
      }
      if (palo) this.son('palazo', e.x, y, e.z, ko ? 1.5 : 1);
      else this.son('toque', e.x, y, e.z);
      F.echa(e.x, y, e.z, ko ? 34 : 14, { col: ['#ffe27a', '#ffb02a', '#fff'], v: ko ? 10 : 6, tam: 0.16, luz: 3.4, vida: 0.55, up: 3 });
      F.echa(e.x, y + 0.3, e.z, ko ? 9 : 5, { col: ['#fff', '#ffe45a'], tipo: 3, v: 6, tam: 0.24, vida: 0.9, luz: 1.5, g: 4 });
      if (ko) {
        if (b) b.suena = e.a;
      }
      if (mia) {
        this.para = ko ? 0.11 : 0.05;
        this.lento = ko ? 0.5 : 0.1;
        if (ko) {
          this.koT = 2.3;
          this.koK = e.k;
          this.koL = dang(this.cy, atan2(e.x - this.me.x, e.z - this.me.z)) >= 0 ? 1 : -1;
          this.koP = [e.x + sin(e.a) * 2.6, e.z + cos(e.a) * 2.6];
        }
        this.giba = max(this.giba, ko ? 0.65 : 0.3);
        this.fovK = ko ? -11 : -4;
        if (ko) {
          this.hud.pop(az(KO[e.con] || KO.palo), 'ko');
          this.hud.golpe();
        } else this.hud.pop(e.n > 0 ? (e.n === 1 ? '¡Uno más y cae!' : 'De frente aguanta. ¡Por detrás!') : '¡Toma!', 'aviso');
      } else if (ko && q)
        this.hud.pop(
          `${this.name(e.p)} tumba a ${{ bruno: 'Berta', tima: 'Jacinta', otto: 'Vico', tiko: 'Pingo', muneca: 'la muñeca' }[e.k]}`,
          'aviso',
        );
      void h;
    }, falta * 1000);
  }
  usada(e, mia) {
    const F = this.fx;
    if (e.k === 'salto') {
      this.son('salta_t', e.a, e.b + 1, e.c, 1.2);
      this.aparece(e.x, e.y, e.z);
      this.aparece(e.a, e.b, e.c);
      if (mia) this.fovK = 22;
    } else if (e.k === 'reloj') {
      this.mu.fx('reloj');
      F.onda(e.x, e.y + 0.2, e.z, 30, '#c8261a', 1.1);
      this.hiela = 1;
    } else this.son('usa', e.x, e.y + 1, e.z, 1.1);
    if (e.k === 'burbuja' || e.k === 'gigante') F.onda(e.x, e.y, e.z, 4, '#a01c10');
    if (mia) {
      // usar una habilidad tiene su precio: la imagen se rompe un instante
      this.stat = max(this.stat || 0, 0.2);
      this.giba = max(this.giba, 0.7);
    }
    if (e.k === 'capa') F.echa(e.x, e.y + 1, e.z, 26, { col: ['#0c090c', '#1c1216'], tipo: 1, v: 2, tam: 1.3, g: -0.6, vida: 1.4 });
    if (e.k === 'gancho' || e.k === 'meteoro')
      F.echa(e.x, e.y + 0.2, e.z, 26, { col: ['#cfc4b2'], tipo: 1, v: 5, up: 1, tam: 0.8, g: 0, vida: 0.8, roce: 3 });
  }
  aparece(x, y, z) {
    this.fx.echa(x, y + 1, z, 34, {
      col: ['#241a22', '#0c090c', '#3a1210'],
      tipo: 1,
      v: 3.4,
      up: 0.6,
      g: -0.3,
      tam: 0.55,
      roce: 2.6,
      vida: 0.9,
      ancho: 0.5,
      a: 0.8,
    });
    this.fx.onda(x, y, z, 1.6, '#7a1610', 0.35);
  }
  destello(x, y, z) {
    if (!this.luzP) {
      this.luzP = new THREE.PointLight('#ff9a4a', 0, 26, 1.4);
    }
    if (this.luzP.parent !== this.s) return; // solo si cabe sin recompilar: ver «paso»
    this.luzP.position.set(x, y, z);
    this.luzP.intensity = 260;
  }
  // ---------- acciones ----------
  puede() {
    return this.V && !this.V.yo.fuera && !this.me.caido && this.V.f !== null;
  }
  mio() {
    return this.ps[this.yo];
  }
  manda(m) {
    this.envia(true);
    this.act(m);
  }
  blanco(lista, r, ab) {
    // ayuda a apuntar: gira hacia quien esté delante y cerca
    let b = null,
      bd = r;
    for (const [x, z] of lista) {
      const d = hypot(x - this.me.x, z - this.me.z),
        a = atan2(x - this.me.x, z - this.me.z);
      if (d < bd && (abs(dang(a, this.cy)) < ab || abs(dang(a, this.me.r)) < ab)) {
        bd = d;
        b = a;
      }
    }
    return b;
  }
  pegar() {
    const q = this.mio(),
      V = this.V;
    if (V?.f === 'ronda' && V.yo.fuera > 20) return this.manda({ a: 'p' });
    if (!this.puede() || !q || q.pa < PALO) return;
    this.suelto = 0;
    if ((this.V.p[this.yo][9] ?? -1) < 0) {
      this.me.r =
        this.blanco(
          (this.V.bi || []).filter((b) => b[4] !== 4).map((b) => [b[1], b[2]]),
          5,
          1.2,
        ) ?? this.cy;
      this.mira = 0.5;
      q.pa = 0;
      // un paso adelante con el golpe
      this.me.vx += sin(this.me.r) * 3.5;
      this.me.vz += cos(this.me.r) * 3.5;
    }
    this.manda({ a: 'p' });
  }
  empujar() {
    const q = this.mio();
    if (!this.puede() || !q || q.em < 0.45) return;
    this.me.r =
      this.blanco(
        Object.values(this.ps)
          .filter((o) => o !== q)
          .map((o) => [o.x, o.z]),
        3.4,
        1.3,
      ) ?? this.cy;
    this.mira = 0.4;
    q.em = 0;
    this.manda({ a: 'g' });
  }
  lanzar() {
    const q = this.mio();
    if (!this.puede() || !q || this.V.yo.gr <= 0)
      return this.V?.yo.gr === 0 && this.hud.pop('Sin granadas: espera o abre una caja', 'aviso');
    if (this.T - (this.tg || 0) < 0.45) return;
    this.tg = this.T;
    this.me.r = this.cy;
    this.mira = 0.4;
    q.ti = 0;
    this.manda({ a: 'r', r: this.cy, i: max(-0.2, min(1.1, 0.22 - this.cp)) });
  }
  usar() {
    if (!this.puede()) return;
    if (this.V.yo.cd > 0.15) return this.mu.fx('tic');
    this.me.r = this.cy;
    this.mira = 0.3;
    this.manda({ a: 'u', r: this.cy, i: max(-0.2, min(1.1, 0.15 - this.cp)) });
  }
  baila(n) {
    if (n && !this.puede()) return;
    if (!n && !this.bailo) return;
    this.bailo = n;
    if (n) this.ultB = n;
    this.act({ a: 'b', n });
  }
  // ---------- cada fotograma ----------
  envia(ya) {
    const m = this.me,
      V = this.V;
    if (!V || V.yo.fuera || V.yo.tp !== this.tp) return;
    const v = this.voz?.() || 0;
    if (v && this.T - (this.enVoz ?? -9) > 0.35) {
      this.enVoz = this.T;
      this.act({ a: 'h', v: Math.round(v * 100) / 100 });
    }
    if (!ya && this.T - this.envio < 0.062) return;
    this.envio = this.T;
    const r = (v) => Math.round(v * 100) / 100;
    this.act({ a: 'm', x: r(m.x), y: r(m.y), z: r(m.z), r: r(m.r), s: m.caido > 0 ? 4 : m.lanza ? 3 : m.suelo ? 0 : 1, k: this.tp });
  }
  muevo(dt) {
    const V = this.V,
      m = this.me,
      I = this.ent,
      q = this.mio();
    if (V.yo.fuera) {
      const p = V.p[this.yo];
      Object.assign(m, { x: p[0], y: p[1], z: p[2], r: p[3], vx: 0, vy: 0, vz: 0 });
      return;
    }
    if (V.f === 'podio') I.x = I.z = 0;
    const n = min(1, hypot(I.x, I.z)),
      fx = sin(this.cy),
      fz = cos(this.cy),
      dx = fx * I.z - fz * I.x,
      dz = fz * I.z + fx * I.x;
    if (n > 0.15 || I.salta) if (this.bailo && !this.rueda) this.baila(0);
    const r0 = m.r,
      ve = m.suelo,
      ref = m.rebote || 0,
      ca = m.caido;
    mueve(
      this.M,
      m,
      {
        dx,
        dz,
        corre: I.corre,
        salta: I.salta,
        lanza: I.lanza,
        k: V.yo.k * (this.mira > 0.2 && q?.pa < PALO ? 0.75 : 1),
        ks: V.p[this.yo][8] === 1 ? 1.12 : 1,
      },
      dt,
    );
    if (this.mira > 0) {
      this.mira -= dt;
      m.r = r0;
    }
    if (I.salta && ve && !m.suelo) this.son('salto', m.x, m.y, m.z, 0.8);
    I.salta = I.lanza = false;
    if ((m.rebote || 0) > ref) {
      this.son('boing', m.x, m.y, m.z);
      this.fx.onda(m.x, m.y, m.z, 2, '#7dff5a', 0.35);
      this.fovK = 8;
    }
    if (m.golpe > 7 && m.suelo) {
      this.giba = max(this.giba, min(0.4, m.golpe * 0.02));
      this.fx.echa(m.x, m.y + 0.1, m.z, 8, { col: ['#a89f90'], tipo: 1, v: 2.5, up: 0.4, tam: 0.5, g: -0.2, vida: 0.6, roce: 3, a: 0.6 });
      this.snd.steps?.(0, 1, 0.5);
    }
    m.golpe = 0;
    void ca;
    if (V.lim && V.f !== 'libre' && !this.losas) {
      const x = m.x - V.lim[0],
        z = m.z - V.lim[1],
        d = hypot(x, z),
        R = V.lim[2] - 0.5;
      if (d > R) {
        m.x = V.lim[0] + (x / d) * R;
        m.z = V.lim[1] + (z / d) * R;
      }
    }
    // el muñeco no se atraviesa
    for (const b of V.bi || []) {
      const x = m.x - b[1],
        z = m.z - b[2],
        d = hypot(x, z);
      if (b[4] !== 4 && d < 0.95 && d > 0.01 && m.y < 1.9) {
        m.x = b[1] + (x / d) * 0.95;
        m.z = b[2] + (z / d) * 0.95;
      }
    }
    this.envia(false);
  }
  // Dónde está cada cual en este instante
  sigue(q, dt) {
    const V = this.V;
    if (q.id === this.yo && !this.rep?.va) {
      const m = this.me;
      q.x = m.x;
      q.y = m.y;
      q.z = m.z;
      q.r = m.r;
      q.v = V.yo.fuera ? 0 : hypot(m.vx, m.vz);
      q.vy = m.vy;
      q.s = V.yo.fuera ? 5 : m.caido > 0 ? 4 : m.lanza ? 3 : m.suelo ? 0 : 1;
    } else {
      const R = this.rep?.va,
        t = R ? R.t : performance.now() / 1000 + this.desf - 0.12,
        B = R?.buf[q.id] || q.buf;
      let i = B.length - 1;
      while (i > 0 && B[i][0] > t) i--;
      const a = B[i],
        b = B[min(i + 1, B.length - 1)],
        u = b[0] > a[0] ? max(0, min(1, (t - a[0]) / (b[0] - a[0]))) : 0,
        sal = hypot(b[1] - a[1], b[3] - a[3]) > 5,
        w = sal ? 1 : u,
        y0 = q.y;
      q.x = a[1] + (b[1] - a[1]) * w;
      q.y = a[2] + (b[2] - a[2]) * w;
      q.z = a[3] + (b[3] - a[3]) * w;
      q.r = a[4] + dang(b[4], a[4]) * w;
      q.v = am(q.v, b[5], 12, dt);
      if (dt > 0) q.vy = am(q.vy, (q.y - y0) / dt, 14, dt);
      q.s = b[6];
    }
  }
  // Caída al vacío: el cuerpo da vueltas hasta el suelo, se aplasta y rebota
  tumbo(q, dt) {
    const u = q.tum;
    // el golpe propio se ve a cámara lenta
    if (q.id === this.yo && u.pum && !this.rep?.va) dt *= 0.45;
    u.t += dt;
    if (u.t > 2.1 || (q.s !== 5 && u.t > 0.6)) return void (q.tum = null);
    if (!u.pum) {
      u.vy = max(-24, u.vy - 23 * dt);
      const s = suelo(this.M, u.x, u.z, u.y);
      u.y += u.vy * dt;
      if (u.y <= s) {
        u.y = s;
        u.pum = 0.001;
        this.son('caida', u.x, s, u.z, 1.6);
        this.son('boing', u.x, s, u.z, 1);
        this.fx.onda(u.x, s, u.z, 3, '#ffe08a', 0.5);
        this.fx.echa(u.x, s + 0.3, u.z, 16, { col: ['#ffe45a', '#fff', '#ff8a5a'], tipo: 2, v: 5, up: 4, g: 9, tam: 0.13, vida: 1 });
        if (q.id === this.yo) this.giba = 0.8;
      }
    } else u.pum += dt;
    Object.assign(q, { x: u.x, y: u.y, z: u.z, v: 0, vy: u.vy });
  }
  persona(q, dt) {
    const V = this.V,
      d = V.p[q.id],
      soy = q.id === this.yo,
      s0 = q.s;
    this.sigue(q, dt);
    if (q.tum) this.tumbo(q, dt);
    q.ts = q.s === s0 ? q.ts + dt : 0;
    q.pa += dt;
    q.em += dt;
    q.ti += dt;
    q.f += q.v * dt * (q.v > 6.6 ? 1.75 : 2.05);
    const efe = HABS[d[8] - 1] || null,
      disf = d[9] ?? -1,
      bic = V.bi?.find((b) => b[4] === 3 && b[6] === q.id),
      tum = q.tum,
      fuera = q.s === 5 && !bic && !tum;
    let n = soy && this.rueda ? this.previo || 0 : d[6];
    if (soy && !this.rueda && this.bailo) n = this.bailo;
    if (q.s || bic || disf >= 0) n = 0;
    if (n !== q.b0) {
      q.b0 = n;
      q.tb = 0;
      q.bt = this.T;
    }
    q.tb += dt;
    let p,
      w = 20;
    if (tum) ((p = tum.pum ? cae(0.3 + tum.pum, tum.g) : preso(this.T * 1.7)), (w = 30));
    else if (bic) p = preso(this.T);
    else if (n) {
      const B = BAILES[n - 1],
        t = soy && (this.rueda || d[6] !== n) ? this.T - q.bt : performance.now() / 1000 + this.desf - d[10];
      q.golpe = (max(0, t) * B.bpm) / 60;
      p = B.f(q.golpe);
      w = q.tb > 0.25 ? 1e3 : 16;
    } else if (q.s === 4) ((p = cae(q.ts, q.cae)), (w = 40));
    else if (q.s === 3) ((p = lanza(q.ts)), (w = 40));
    else if (q.s === 1) p = aire(q.vy, q.ts);
    else p = q.v < 0.5 ? quieto(this.T + q.av.t * 0.1, { bate: 1 }) : corre(q.f, q.v, { bate: 1 });
    // el miedo se nota en el cuerpo: cuanto más cerca está uno de ellos, peor
    if (!q.s && !tum && !bic && !n && V.f !== 'podio') {
      let ce = 9,
        ha = 0;
      for (const b of V.bi || []) {
        const l = b[4] === 4 ? 99 : hypot(b[1] - q.x, b[2] - q.z);
        if (l < ce) ((ce = l), (ha = dang(Math.atan2(b[1] - q.x, b[2] - q.z), q.r)));
      }
      q.mie = am(q.mie || 0, max(0.12 * (1 - this.E.ap), min(1, (9 - ce) / 5.5)), 3, dt);
      q.hac = am(q.hac || 0, ha, 6, dt);
      p = teme(p, this.T + q.av.t * 0.1, q.mie, q.hac, q.v);
    }
    if (d[7] && !n && q.s < 3) p = lleva(p, d[7]);
    else if (!n && !tum && !bic && q.s < 3) p = conLinterna(p);
    const pega = q.pa < PALO && !n && q.s !== 4 && !bic;
    if (pega) ((p = palazo(q.pa, p)), (w = 45));
    if (q.em < 0.42 && !bic) ((p = empujon(q.em, p)), (w = 45));
    if (q.ti < 0.55 && !bic) ((p = tiro(q.ti, p)), (w = 45));
    q.pose = q.pose ? mezcla(q.pose, p, 1 - exp(-w * dt)) : p;
    const a = q.av,
      R = a.root;
    // inclinación en las curvas y tamaño
    const gi = dt ? dang(q.r, q.rr ?? q.r) / dt : 0;
    q.rr = q.r;
    q.inc = am(q.inc || 0, max(-0.22, min(0.22, gi * 0.028 * min(1, q.v / 6))), 8, dt);
    q.esc = am(q.esc, efe === 'gigante' ? 2.1 : 1, 7, dt);
    R.position.set(q.x, q.y + (bic ? 0.15 : 0), q.z);
    R.rotation.set(0, q.r, -q.inc);
    R.scale.setScalar(q.esc);
    if (tum) {
      const u = tum.pum ? min(1, tum.pum * 5) : 0,
        ap = tum.pum ? 1 - 0.62 * exp(-tum.pum * 7) * cos(tum.pum * 26) : 1;
      if (!u) R.rotation.set(tum.t * 6.5 * tum.g, tum.r, sin(tum.t * 5) * 0.7);
      R.scale.set(q.esc * (2 - ap), q.esc * ap, q.esc * (2 - ap));
    }
    const ver = !fuera && disf < 0;
    // en primera persona solo se quita a quien se te mete en los ojos: los demás se ven de cerca
    const cerca1 = this.cam.position.distanceTo(TV.set(q.x, q.y + 1.3, q.z)) < (!soy && this.pp > 0.5 ? 0.55 : 1.25);
    a.root.visible = ver && !cerca1 && !(bic && soy && this.cara) && !(efe === 'capa' && !soy);
    q.aro.visible = ver && q.y > -1 && !(efe === 'capa' && !soy);
    const su = suelo(this.M, q.x, q.z, q.y + 0.3);
    q.aro.position.set(q.x, su + 0.04, q.z);
    q.aro.material.opacity = (V.f === 'ronda' ? 0 : 0.35) * max(0, 1 - (q.y - su) * 0.16);
    if (a.root.visible) {
      // en el suelo, por los aires o en brazos de un animatrónico, el cuerpo es un trapo
      const fl = tum ? 1 : q.s === 4 ? max(0.15, 1.25 - q.ts * 0.9) : bic ? 0.85 : q.s === 3 ? 0.4 : q.s === 1 ? 0.22 : 0;
      a.aplica((q.flojo ||= new Flojo()).paso(q.pose, q.x, q.y, q.z, q.r, min(1, fl), n ? 0 : dt));
      a.vive(dt, {
        luz: LUZO.setScalar(max(0.16, this.E.osc * 0.62 + 0.32 * (BRILLO.value - 0.4))),
        late: n ? exp(-(q.golpe % 1) * 5) : 0,
        aleteo: q.s === 1 || q.s === 3,
        vel: q.v,
      });
      // el bate, siempre hacia donde toca
      q.b.visible = q.foco.visible = !n && !d[7] && !bic;
      if (q.b.visible) {
        const D = dirBate(pega ? q.pa : 0);
        QA.setFromUnitVectors(ARR, TV.set(pega ? D[0] : -D[0], D[1], D[2]).normalize());
        R.updateMatrixWorld(true);
        const mira = R.quaternion.clone().multiply(a.giro.quaternion);
        a.pon(q.mano, mira.clone().multiply(QA));
        a.pon(q.foco, mira.multiply(QA.setFromEuler(EU.set(0.08, 0, 0))));
      }
      if (efe === 'capa' && soy !== q.fan) this.fantasma(q, soy);
      else if (efe !== 'capa' && q.fan) this.fantasma(q, false);
    }
    // disfraz
    if (disf !== q.disf) {
      q.trasto?.removeFromParent();
      q.trasto?.geometry.dispose();
      q.trasto = null;
      if (disf >= 0) this.s.add((q.trasto = cosa(DISFRAZ[disf], this.E.mat)));
      if (this.fx && q.disf !== undefined)
        this.fx.echa(q.x, q.y + 0.6, q.z, 14, { col: ['#e8e0d0'], tipo: 1, v: 2, tam: 0.6, g: -0.4, vida: 0.6 });
      q.disf = disf;
    }
    if (q.trasto) {
      q.trasto.visible = !fuera;
      q.trasto.position.set(q.x, q.y + abs(sin(q.f)) * min(0.18, q.v * 0.03), q.z);
      q.trasto.rotation.set(sin(q.f) * min(0.12, q.v * 0.02), q.r, cos(q.f) * min(0.16, q.v * 0.025));
    }
    if (!soy) {
      if (!q.haz) {
        this.s.add((q.haz = cono('#ffe2b0', 0.03, 1.7, 7)));
      }
      q.haz.visible = ver && efe !== 'capa' && !bic && V.f !== 'podio';
      // el haz sale de la linterna que lleva en la mano
      if (a.root.visible && q.foco.visible) q.foco.localToWorld(q.haz.position.set(0, 0, LENTE));
      else q.haz.position.set(q.x + sin(q.r) * 0.3, q.y + 1.15 * q.esc, q.z + cos(q.r) * 0.3);
      q.haz.rotation.set(0.06, q.r, 0, 'YXZ');
      q.haz.material.uniforms.k.value = 0.2 + 0.3 * this.E.ap;
    }
    this.lleva(q, d, dt);
    this.estela(q, efe, dt);
    q.efe = efe;
  }
  fantasma(q, si) {
    q.fan = si;
    for (const m of q.av.mats) {
      if (si) {
        m.userData.tr = m.transparent;
        m.transparent = true;
        m.opacity = 0.35;
      } else {
        m.transparent = !!m.userData.tr;
        m.opacity = 1;
      }
      m.needsUpdate = true;
    }
  }
  lleva(q, d) {
    const n = d[7] || 0,
      V = this.V,
      md = V.f === 'ronda' ? V.m : null;
    if (n !== q.nl) {
      q.car?.removeFromParent();
      q.car = null;
      q.nl = n;
      if (n) {
        q.car = new THREE.Group();
        if (V.m === 'reparto')
          for (let i = 0; i < n; i++)
            (q.car.add(cosa('pizza', this.E.mat)), (q.car.children[i].position.y = i * 0.085), (q.car.children[i].rotation.y = i * 0.35));
        else {
          const c = V.d?.c?.find((k) => k[5] === q.id),
            o = cosa(c ? (c[3] ? 'g' : 's') + c[4] : 's0', this.E.mat);
          o.scale.setScalar(c?.[3] ? 0.8 : 0.9);
          q.car.add(o);
        }
        this.s.add(q.car);
      }
    }
    if (q.car) {
      const b = abs(cos(q.f)) * min(0.05, q.v * 0.008);
      q.car.position.set(q.x + sin(q.r) * 0.44, q.y + 1.05 + b, q.z + cos(q.r) * 0.44);
      q.car.rotation.set(sin(q.f * 0.9) * 0.05, q.r, cos(q.f) * min(0.1, q.v * 0.012));
    }
    // corona o careta en la cabeza
    const k = md === 'corona' && V.d.de === q.id ? 'corona' : md === 'careta' && V.d.quien === q.id ? 'careta' : null;
    if (k !== q.som) {
      q.gorro?.removeFromParent();
      q.gorro = null;
      q.som = k;
      if (k) {
        q.gorro = cosa(k, this.E.mat);
        q.av.h.head.add(q.gorro);
        q.gorro.position.set(0, k === 'corona' ? 0.34 : 0.16, k === 'corona' ? 0 : 0.2);
        q.gorro.scale.setScalar(k === 'corona' ? 1.25 : 1.05);
      }
    }
    if (k === 'careta') {
      const u = V.d.t / (V.d.T || 1),
        hz = 2 + (1 - u) * 11;
      q.gorro.scale.setScalar(1.02 + 0.1 * max(0, sin(this.T * hz * PI)) * (1.2 - u));
      if ((this.tb = (this.tb || 0) - this.dt) <= 0) {
        this.tb = max(0.09, u * 0.8);
        this.son('tick_bomba', q.x, q.y + 1.7, q.z, 1.2);
        this.fx.echa(q.x, q.y + 2.05, q.z, 4, { col: ['#ffd23a', '#ff6a1a'], v: 2, tam: 0.1, luz: 4, vida: 0.4 });
      }
    }
  }
  estela(q, efe, dt) {
    const F = this.fx;
    q.te = (q.te || 0) - dt;
    if (q.te > 0) return;
    q.te = 0.045;
    const at = -0.35,
      x = q.x + sin(q.r) * at,
      z = q.z + cos(q.r) * at;
    if (efe === 'turbo' && q.v > 2)
      F.echa(x, q.y + 0.5, z, 4, {
        col: ['#ff8a2a', '#ffd23a', '#ff3a6a'],
        v: 1.4,
        up: 0.6,
        g: -1,
        tam: 0.42,
        luz: 3,
        vida: 0.35,
        ancho: 0.25,
      });
    else if (q.v > 7.4 && q.s === 0 && Math.random() < 0.5)
      F.echa(x, q.y + 0.08, z, 1, { col: ['#a89f90'], tipo: 1, v: 0.6, up: 0.5, tam: 0.35, g: -0.2, vida: 0.5, a: 0.45 });
    if (q.s === 3 || (q.s === 1 && q.v > 11))
      F.echa(q.x, q.y + 0.8, q.z, 1, { col: ['#fff'], v: 0.3, up: 0, g: 0, tam: 0.3, vida: 0.3, a: 0.5, luz: 1.2 });
    if (efe === 'burbuja') {
      if (!q.bur) {
        q.bur = new THREE.Mesh(
          new THREE.SphereGeometry(1.7, 32, 24),
          new THREE.ShaderMaterial({
            transparent: true,
            depthWrite: false,
            uniforms: { t: { value: 0 } },
            vertexShader:
              'varying vec3 n,v;void main(){n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
            fragmentShader:
              'varying vec3 n,v;uniform float t;void main(){float f=pow(1.-abs(dot(n,v)),2.4);float h=sin(n.y*11.-t*2.3+sin(n.x*7.+t))*.5+.5;vec3 c=mix(vec3(.05,0.,0.),vec3(.75,.05,.02),h*f);gl_FragColor=vec4(c,f*(.45+.45*h)+.04);}',
          }),
        );
        this.s.add(q.bur);
      }
      q.bur.visible = true;
      q.bur.material.uniforms.t.value = this.T * 2;
      q.bur.position.set(q.x, q.y + 1, q.z);
    } else if (q.bur) q.bur.visible = false;
    if (q.bur?.visible) q.te = 0;
  }
  // ---------- cámara ----------
  // cuánto rojo piden las lámparas: la muñeca mirando, la careta puesta, los últimos segundos
  alarma() {
    const V = this.V,
      d = V.d;
    if (V.f !== 'ronda' || !d) return 0;
    if (V.m === 'muneca' && d.mira === 2) return 1;
    if (V.m === 'careta' && d.quien === this.yo) return 0.8;
    return V.t < 10 ? 0.6 : 0;
  }
  camara(dt) {
    if (this.rep?.va) return ((this.pp = 0), this.rep.camara(dt));
    const q = this.mio(),
      V = this.V,
      c = this.cam;
    if (!q) return;
    // el zarpazo gira solo lo que se ve: this.cy manda el movimiento, y si se tocara, huir hacia delante te devolvería contra él
    const za = this.zar;
    let giro = 0;
    if (za) {
      za.t += dt;
      const b = this.bi[za.k] || za,
        k = min(1, za.t / (this.world.reduced ? 0.4 : 0.18)) * max(0, min(1, (1.1 - za.t) / 0.35));
      // con el muñeco justo a la espalda el ángulo saltaría de +180 a -180: se sigue por el lado elegido al empezar
      const a = dang(atan2(b.x - q.x, b.z - q.z), this.cy);
      za.a = za.a == null ? a : za.a + dang(a, za.a);
      giro = za.a * k * k * (3 - 2 * k);
      if (za.t > 1.1 || V.yo.fuera) this.zar = null;
    }
    // cada juego se mira a su manera: pegada al hombro en los pasillos, desde arriba donde el peligro es el suelo
    const [cd, ca, cl, cf, cx] = (V.f === 'ronda' && CAMARA[V.m]) || CAMARA.libre;
    let dist = cd,
      alto = ca,
      lado = cl,
      yaw = this.cy + giro,
      pit = this.cp + cx,
      X = q.x,
      Y = q.y,
      Z = q.z;
    const bic = V.bi?.find((b) => b[4] === 3 && b[6] === this.yo);
    if (V.f === 'podio') {
      // el podio se ve de frente
      const u = min(1, (9 - V.t) / 6);
      [X, Y, Z] = [V.podio.length > 3 ? 0.7 : 0, 0.2, POD_Z];
      yaw = PI - 0.42 + u * 0.5;
      pit = 0.03;
      dist = 4 - u * 0.4;
      alto = 1.75;
      lado = 0;
    } else if (this.rueda || (this.bailo && !q.s)) {
      dist = this.rueda ? 5.2 : 4;
      lado = 0;
      alto = 1.2;
      if (this.bailo && !this.rueda) {
        this.orb = (this.orb || 0) + dt * (this.D < 2.4 ? 1.6 : 0.35);
        yaw = this.cy + this.orb;
      }
    } else if (bic) {
      // cara a cara con el que te tiene: medio segundo pegado a sus ojos y luego se abre
      yaw = q.r + 0.95 + sin(this.T * 9) * 0.03;
      pit = 0.02;
      dist = 3.1;
      alto = 0.85;
      lado = 0;
      X = (X + bic[1]) / 2;
      Z = (Z + bic[2]) / 2;
    } else if (V.p[this.yo][9] >= 0) alto = 1.25;
    else if (V.p[this.yo][8] === 7) ((dist = 7.4), (alto = 3));
    // durante el zarpazo, un poco más de hombro: que el cuerpo propio no tape el brazo
    if (this.zar) ((lado += 0.55), (alto += 0.15));
    if (!this.bailo) this.orb = 0;
    // tras tumbar a uno la cámara se abre a un lado para ver bien la caída
    this.koT = max(0, (this.koT || 0) - dt);
    this.koA = am(this.koA || 0, this.koT > 0.45 && !bic && V.f !== 'podio' ? 1 : 0, this.koT > 0.45 ? 8 : 5, dt);
    if (this.koA > 0.01) {
      const kb = this.bi[this.koK];
      if (kb && this.koT > 0) this.koP = [kb.x, kb.z];
      yaw += this.koA * 0.7 * this.koL;
      pit += (0.16 - pit) * this.koA;
      X += (this.koP[0] - X) * 0.78 * this.koA;
      Z += (this.koP[1] - Z) * 0.78 * this.koA;
      lado *= 1 - this.koA;
      alto += (1.5 - alto) * this.koA;
      dist -= 0.75 * this.koA;
    }
    this.tCara = bic ? (this.tCara || 0) + dt : 0;
    const cara = bic && this.tCara < 0.6 && !this.world.reduced;
    if (cara) {
      yaw = bic[3] + PI;
      pit = 0.02;
      dist = this.dd = 1.15 + this.tCara * 0.55;
      alto = this.al = this.world.chars[bic[0]].uE.value[0].y * TAM - 0.2; // a la altura de sus ojos
      this.la = lado = 0;
      [X, Y, Z] = [bic[1] + sin(bic[3]) * 0.32, 0, bic[2] + cos(bic[3]) * 0.32];
      this.camS?.set(X, Y, Z);
      this.cyS = yaw;
      this.D = dist;
    }
    this.cara = cara;
    if (V.yo.fuera && !bic) dist = 7;
    // cuanto más cerca está el peligro, más pegada va la cámara: deja de verse la sala de lejos
    if (!bic && V.f === 'ronda' && V.m !== 'suelo' && V.m !== 'molinillo' && !V.yo.fuera) {
      const m = min(1, this.miedo || 0);
      dist *= 0.9 - 0.34 * m;
      alto -= 0.12 * m;
    }
    const alta = V.f === 'ronda' && (V.m === 'suelo' || V.m === 'molinillo');
    if (alta && !bic) {
      const pisos = V.m === 'suelo' ? 12 : 15;
      if (V.yo.fuera > 20) {
        // sin vidas: se sigue a quien aguanta
        const v = Object.values(this.ps).find((o) => o.id !== this.yo && o.s !== 5 && o.y > 9);
        if (v) [X, Y, Z] = [v.x, v.y, v.z];
        else [X, Y, Z] = [0, pisos, 0];
        pit = max(pit, 0.35);
      } else if (q.y < pisos - 1.5 || V.yo.fuera) {
        // al caer, la cámara baja contigo y te mira desde arriba
        this.pY = true;
        const c = q.tum || q;
        [X, Y, Z] = [c.x, c.y, c.z];
        pit = 0.36;
        lado = 0;
        alto = 0.55;
        dist = 2.9;
      }
    }
    if (!alta || q.y > 14 || V.yo.fuera > 20) this.pY = null;
    this.dd = am(this.dd ?? dist, dist, 6, dt);
    this.al = am(this.al ?? alto, alto, 8, dt);
    this.la = am(this.la ?? lado, lado, 8, dt);
    this.yw = V.f === 'podio' || this.bailo || bic || this.pY ? this.cyS + dang(yaw, this.cyS) * (1 - exp(-7 * dt)) : yaw;
    this.cyS = this.yw ?? yaw;
    yaw = this.cyS;
    this.piS = V.f === 'podio' || bic || this.pY || abs((this.piS ?? pit) - pit) > 0.25 ? am(this.piS ?? pit, pit, 7, dt) : pit;
    pit = this.piS;
    const K = this.camS || (this.camS = V3(X, Y, Z));
    K.x = am(K.x, X, 26, dt);
    K.z = am(K.z, Z, 26, dt);
    K.y = am(K.y, Y, this.pY ? 34 : this.me.suelo ? 13 : 9, dt);
    if (abs(K.y - Y) > 3 && !this.pY) K.y = Y + Math.sign(K.y - Y) * 3;
    const fx = sin(yaw) * cos(pit),
      fz = cos(yaw) * cos(pit),
      fy = -sin(pit),
      hy = K.y + this.al;
    let la = this.la;
    while (la > 0.05 && this.dentro(K.x - cos(yaw) * la, hy, K.z + sin(yaw) * la)) la -= 0.2;
    this.lr = am(this.lr ?? la, max(0, la), 14, dt);
    const hx = K.x - cos(yaw) * this.lr,
      hz = K.z + sin(yaw) * this.lr;
    let D = this.hueco(hx, hy, hz, fx, fy, fz, this.dd);
    // y si aun así un coche o un puesto tapa el cuerpo, más cerca
    if (!bic && !this.pY && V.f !== 'podio') while (D > 1.4 && this.tapa(hx - fx * D, hy - fy * D, hz - fz * D, X, Y + 0.7, Z)) D -= 0.35;
    this.D = D < (this.D ?? D) ? am(this.D, D, 30, dt) : am(this.D ?? D, D, 4.5, dt);
    const g = this.giba * this.giba * (this.world.reduced ? 0.15 : 0.32),
      t = this.T * 34;
    c.position.set(
      hx - fx * this.D + sin(t) * g,
      max(0.2, hy - fy * this.D + sin(t * 1.3 + 1) * g),
      hz - fz * this.D + sin(t * 0.9 + 2) * g,
    );
    // con una pared detrás la cámara sube y mira hacia abajo, para no perder de vista el cuerpo
    const sube = max(0, 1 - this.D / 2.6);
    if (sube > 0 && !bic && !this.dentro(c.position.x, c.position.y + sube, c.position.z)) {
      c.position.y += sube;
      pit += sube * 0.42;
    }
    // a oscuras o con uno detrás, se ve por los propios ojos; en los juegos de altura, nunca
    const pp = this.primera(q, bic, dt);
    if (pp) {
      const ey = K.y + 1.55 * q.esc + (this.world.reduced ? 0 : abs(sin(q.f)) * min(0.04, q.v * 0.006));
      c.position.lerp(TV.set(q.x + sin(this.cy + giro) * 0.1 + sin(t) * g * 0.4, ey + sin(t * 1.3 + 1) * g * 0.4, q.z + cos(this.cy + giro) * 0.1), pp);
      yaw += dang(this.cy + giro, yaw) * pp;
      pit += (this.cp - 0.05 - pit) * pp;
    }
    const W = this.visto;
    let ladeo = 0;
    if (W) {
      const b = this.bi[W.e.k] || W.e,
        m = b.x == null ? 0 : Math.atan2(b.x - c.position.x, b.z - c.position.z) - yaw,
        a = Math.atan2(sin(m), cos(m)),
        k = min(1, W.t / 0.28) * max(0, min(1, (1.25 - W.t) / 0.4)) * (this.world.reduced ? 0.2 : 1);
      yaw += max(-0.85, min(0.85, a)) * k * k * (3 - 2 * k);
      ladeo = 0.07 * k * (a < 0 ? -1 : 1);
    }
    c.rotation.set(-pit, yaw + PI, sin(t * 0.8) * g * 0.35 + ladeo, 'YXZ');
    this.giba = max(0, this.giba - dt * 1.9);
    this.fovK = am(this.fovK, 0, 6, dt);
    const v = q.id === this.yo && !V.yo.fuera ? max(0, q.v - 6.6) : 0;
    this.fovB = am(this.fovB ?? cf, cf + min(16, v * 1.9) + (c.aspect < 1 ? 12 : 0), 6, dt);
    c.fov = this.fovB + ((c.aspect < 1 ? 82 : 70) - this.fovB) * pp + this.fovK;
    this.encima(dt);
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    this.snd.turn(PI - yaw);
  }
  // Cuánto de primera persona toca ahora (0 a 1). Entra y sale suave; al caer preso, de golpe a la otra cámara
  primera(q, bic, dt) {
    const V = this.V;
    if (bic || V.yo.fuera) return (this.pp = this.cazaT = 0);
    const tras = (V.bi || []).some((b) => b[4] === 1 && b[6] === this.yo && hypot(b[1] - this.me.x, b[2] - this.me.z) < 18);
    this.cazaT = tras ? 2.5 : max(0, (this.cazaT || 0) - dt);
    const alta = (V.f === 'ronda' || V.f === 'anuncio') && (V.m === 'suelo' || V.m === 'molinillo'),
      si = (V.ap > 0 || this.cazaT > 0) && !alta && V.f !== 'podio' && !this.rueda && !this.bailo && !(V.p[this.yo][9] >= 0);
    this.pp = am(this.pp || 0, si ? 1 : 0, this.world.reduced ? 2.5 : 5, dt);
    if (!si && this.pp < 0.005) this.pp = 0;
    return this.pp;
  }
  // Tus manos cuando no se ve el propio cuerpo: la linterna en la derecha y el bate en la izquierda
  enMano() {
    const q = this.mio(),
      ver = this.pp > 0.8 && q && !this.V.p[this.yo][7];
    if (!ver) return void (this.mano1 && (this.mano1.visible = false));
    const k = this.aspecto(this.yo);
    if (this.mano1 && this.mano1.name !== k) (this.mano1.removeFromParent(), (this.mano1 = null));
    if (!this.mano1) {
      this.s.add((this.mano1 = manos(k, this.matMano)));
      this.mano1.name = k;
    }
    const g = this.mano1,
      { der, izq, giro } = g.userData,
      c = this.cam,
      an = this.ancho(),
      u = q.pa < PALO ? sin((q.pa / PALO) * PI) : 0,
      paso = this.world.reduced ? 0 : sin(q.f * PI * 2) * min(0.012, q.v * 0.002);
    g.visible = true;
    g.position.copy(c.position);
    g.quaternion.copy(c.quaternion);
    der.position.set(0.235 * an, -0.172 + paso, -0.55);
    izq.position.set((-0.3 + u * 0.4) * an, -0.205 - paso + u * 0.1, -0.6 - u * 0.15);
    giro.rotation.set(-0.35 - u * 1.1, 0, 0.22 - u * 1.4);
  }
  // en vertical la pantalla es estrecha: las manos se juntan
  ancho() {
    return min(1, max(0.42, this.cam.aspect / 1.7));
  }
  // El susto de quien cae preso: la cámara deja el cuerpo y se planta delante de la cara que lo ha cogido
  encima(dt) {
    const S = this.susto;
    if (!S) return;
    S.t += dt;
    const B = this.bi[S.k],
      mio = this.mio();
    if (!B || S.t > 1.45 || this.V.yo.fuera) {
      if (B) B.morder = null;
      if (mio?.av) mio.av.root.visible = true;
      this.susto = null;
      return;
    }
    const calma = this.world.reduced,
      c = this.cam,
      h = B.c.bones.head.getWorldPosition((this.hv ||= c.position.clone())),
      r = B.c.root.rotation.y,
      d = 1.25 - 0.4 * min(1, S.t / 0.14) - 0.12 * min(1, max(0, S.t - 0.8) / 0.5),
      j = calma ? 0 : 0.05 * max(0, 1 - S.t / 1.4);
    B.morder = { t: S.t + 0.2, pre: 0.2, vive: true };
    if (mio?.av) mio.av.root.visible = false;
    c.position.set(h.x + sin(r) * d + (Math.random() - 0.5) * j, h.y - 0.12 + (Math.random() - 0.5) * j, h.z + cos(r) * d + (Math.random() - 0.5) * j);
    c.rotation.order = 'YXZ';
    c.lookAt(h.x, h.y - 0.02, h.z);
    if (!calma) c.rotateZ(sin(S.t * 27) * 0.09 * max(0, 1 - S.t));
    c.fov = 62;
  }
  // Cuánto puede alejarse la cámara antes de tocar una pared
  hueco(hx, hy, hz, fx, fy, fz, l) {
    for (let d = 0.3; d <= l + 0.25; d += 0.2) {
      const y = hy - fy * d;
      if (y < 0.25 || this.dentro(hx - fx * d, y, hz - fz * d)) return max(0.35, d - 0.4);
    }
    return l;
  }
  // El ángulo más parecido al pedido desde el que se ve el cuerpo entero
  despejado(yaw) {
    let m = [0, yaw];
    for (const o of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3, PI]) {
      const a = yaw + o,
        d = this.hueco(this.me.x, this.me.y + 1.2, this.me.z, sin(a), 0, cos(a), 5.2);
      if (d > 4.6) return a;
      if (d > m[0]) m = [d, a];
    }
    return m[1];
  }
  tapa(x, y, z, a, b, c) {
    for (let i = 1; i < 12; i++) if (this.dentro(x + ((a - x) * i) / 13, y + ((b - y) * i) / 13, z + ((c - z) * i) / 13)) return true;
    return false;
  }
  dentro(x, y, z) {
    if (y > techo(x, z) - 0.4) return true;
    for (const o of cerca(this.M, x, z)) {
      if (y < o.y - 0.15 || y > o.y + o.h + 0.15) continue;
      if (['poste', 'red', 'flota', 'butacas', 'jaula'].includes(o.t)) continue;
      if (o.r ? hypot(x - o.x, z - o.z) < o.r + 0.2 : abs(x - o.x) < o.w / 2 + 0.2 && abs(z - o.z) < o.d / 2 + 0.2) return true;
    }
    return false;
  }
  // ---------- cosas del juego ----------
  objetos(dt) {
    const V = this.V,
      T = this.T,
      d = V.d,
      m = V.f === 'ronda' || V.f === 'anuncio' ? V.m : null;
    const caj = (this.cajas || []).filter((_, i) => V.ca[i] === '1');
    this.pon('sorpresa', 'sorpresa', V.f === 'podio' ? [] : caj, (o, [x, z], i) => {
      o.position.set(x, suelo(this.M, x, z, 1) + 0.95 + sin(T * 2 + i) * 0.1, z);
      o.rotation.set(0.25, T * 1.3 + i, 0.2);
      o.scale.setScalar(0.62);
    });
    this.pon('cunas', 'cuna', V.f === 'libre' && this.cunas && V.cu ? this.cunas.filter((_, i) => V.cu[i] === '1') : [], (o, [x, z], i) => {
      o.position.set(x, 0.6 + sin(T * 2.4 + i) * 0.1, z);
      o.rotation.y = T * 2 + i;
      o.scale.setScalar(1.25);
    });
    const lu = V.f === 'ronda' && V.d?.lu;
    this.pon('luci', 'luciernaga', lu || [], (o, [x, z]) => {
      o.position.set(x + sin(T * 1.3 + x) * 0.5, suelo(this.M, x, z, 1) + 1.1 + sin(T * 3 + z) * 0.3, z + cos(T * 1.1 + z) * 0.5);
      o.rotation.y = T * 2 + x;
      o.scale.setScalar(1.7);
    });
    // granadas en el aire: siguen su parábola entre aviso y aviso
    this.pon('granadas', 'granada', V.gr || [], (o, [i, x, y, z]) => {
      if (o.userData.i !== i) {
        o.position.set(x, y, z);
        o.userData.i = i;
      }
      o.position.lerp(TV.set(x, y, z), 1 - exp(-22 * dt));
      o.rotation.set(T * 9, T * 7, 0);
      this.fx.echa(o.position.x, o.position.y, o.position.z, 1, {
        col: ['#ffb03a'],
        v: 0.4,
        up: 0.2,
        g: 0,
        tam: 0.2,
        luz: 2.6,
        vida: 0.35,
        ancho: 0.04,
      });
    });
    this.pon(
      'queso',
      null,
      V.su || [],
      (o, [x, y, z]) => o.position.set(x, y + 0.03, z),
      (i) =>
        new THREE.Mesh(
          QG,
          (this.mq ||= new THREE.MeshStandardMaterial({ color: '#0b0605', roughness: 0.04, metalness: 0.5, emissive: '#2a0200', emissiveIntensity: 0.4 })),
        ).rotateY(i),
    );
    const casas = m === 'reparto' ? d.casas : [];
    this.pon(
      'col',
      null,
      casas,
      (o, [x, y, z]) => (o.position.set(x, y, z), (o.material.uniforms.uT.value = T)),
      () => columna('#6dff4a', 1.6, 6),
    );
    this.pon(
      'horno',
      null,
      m === 'reparto' && !V.p[this.yo][7] ? [1] : [],
      (o) => (o.position.set(5.4, 0, -1.9), (o.material.uniforms.uT.value = T)),
      () => columna('#ff9a3a', 1.7, 6),
    );
    this.pon(
      'pizzas',
      'pizza',
      m === 'reparto' ? d.suelo : [],
      (o, [x, y, z], i) => (o.position.set(x, y + 0.25 + sin(T * 3 + i) * 0.06, z), (o.rotation.y = T + i), o.scale.setScalar(1.3)),
    );
    // chatarra
    for (const k of ['s0', 's1', 's2', 's3', 's4', 'g0', 'g1', 'g2'])
      this.pon(k, k, m === 'chatarra' ? d.c.filter((q) => !q[5] && (q[3] ? 'g' : 's') + q[4] === k) : [], (o, [i, x, z]) => {
        o.position.set(x, suelo(this.M, x, z, 1) + (k[0] === 's' ? 0.25 + sin(T * 2 + i) * 0.07 : 0), z);
        o.rotation.y = k[0] === 's' ? T * 0.9 + i : i;
        o.scale.setScalar(k[0] === 's' ? 1.35 : 1.1);
      });
    this.pon(
      'camion',
      'camionC',
      m === 'chatarra' ? [d.cam] : [],
      (o, [x, z]) => (o.position.set(x, 0, z), (o.rotation.y = atan2(-x, -z) + PI)),
    );
    this.pon(
      'colC',
      null,
      m === 'chatarra' ? [d.cam] : [],
      (o, [x, z]) => (o.position.set(x, 0, z), (o.material.uniforms.uT.value = T)),
      () => columna('#6dff4a', 3, 7.3),
    );
    // arcos de la carrera
    const va = m === 'carrera' ? d.va[this.yo] : 0;
    this.pon('arcos', 'arco', m === 'carrera' ? d.arcos.slice(va, va + 2) : [], (o, [x, z], i) => {
      const a = i ? d.arcos[va] : [this.me.x, this.me.z];
      o.position.set(x, 0, z);
      o.rotation.y = atan2(x - a[0], z - a[1]);
      o.scale.setScalar(i ? 0.75 : 1);
    });
    this.pon(
      'colA',
      null,
      m === 'carrera' ? d.arcos.slice(va, va + 1) : [],
      (o, [x, z]) => (o.position.set(x, 0, z), (o.material.uniforms.uT.value = T)),
      () => columna('#5fe0ff', 1.2, 7.3),
    );
    this.pon(
      'coronaS',
      'corona',
      m === 'corona' && !d.de ? [1] : [],
      (o) => (o.position.set(d.x, d.y + 1 + sin(T * 2) * 0.1, d.z), (o.rotation.y = T * 1.6), o.scale.setScalar(2.4)),
    );
    this.pon(
      'colK',
      null,
      m === 'corona' ? [1] : [],
      (o) => {
        const q = this.ps[d.de];
        o.position.set(q ? q.x : d.x, q ? q.y : d.y, q ? q.z : d.z);
        o.material.uniforms.uT.value = T;
        o.material.uniforms.k.value = d.de === this.yo ? 0.15 : 0.7;
      },
      () => columna('#ffcf3a', 0.9, 7.3),
    );
    // la bola
    this.pon('bola', 'bola', m === 'bolazo' ? [d.b] : [], (o, [x, y, z, vx, vy, vz]) => {
      const u = o.userData;
      if (!u.p || u.p.distanceTo(TV.set(x, y, z)) > 5) u.p = V3(x, y, z);
      TV.set(x + vx * 0.05, y + vy * 0.03, z + vz * 0.05);
      const a = u.p.clone();
      u.p.lerp(TV, 1 - exp(-18 * dt));
      a.subVectors(u.p, a);
      a.y = 0;
      const l = a.length();
      if (l > 1e-4) o.quaternion.premultiply(QA.setFromAxisAngle(TV.set(a.z / l, 0, -a.x / l), l / 1.15));
      o.position.copy(u.p);
      if (u.p.distanceTo(this.cam.position) < 2.6) o.visible = false;
    });
    // plataformas
    if (this.losas && (V.f === 'podio' || ['suelo', 'molinillo'].includes(m))) this.baldosas(dt);
    else if (this.losaM) this.losaM.visible = false;
    // averías del turno de oficina y las dos placas del suelo
    this.pon('aver', 'averia', m === 'oficina' ? d.av : [], (o, [x, z, q]) => {
      o.position.set(x + 0.8, 0, z);
      if (Math.random() < 0.3)
        this.fx.echa(x + 0.6, 1.3 + Math.random() * 0.4, z, 2, {
          col: ['#ffd070', '#9ad8ff'],
          tipo: 0,
          v: 3,
          tam: 0.09,
          vida: 0.5,
          g: 9,
          luz: 4,
        });
      void q;
    });
    this.pon(
      'averC',
      null,
      m === 'oficina' ? d.av : [],
      (o, [x, z]) => (o.position.set(x, 0, z), (o.material.uniforms.uT.value = T)),
      () => columna('#ff5a2a', 1.3, 7.3),
    );
    this.pon('placas', 'placa', m === 'oficina' ? this.M.placas : [], (o, [x, z], i) => o.position.set(x, d.pu[i] ? -0.05 : 0, z));
    this.pon(
      'placasC',
      null,
      m === 'oficina' ? this.M.placas.filter((_, i) => !d.pu[i]) : [],
      (o, [x, z]) => (o.position.set(x, 0, z), (o.material.uniforms.uT.value = T)),
      () => columna('#5affa0', 0.9, 2.4),
    );
    if (this.losas && (m === 'muneca' || m === 'carrera'))
      this.pon('obst', 'heno', this.losas, (o, l) => (o.position.set(l[0], 0, l[2]), o.scale.set(l[3] / 1.25, 1.3, l[5] / 0.8)));
    else this.pon('obst', 'heno', [], () => {});
    this.pon('brazos', 'brazo', m === 'molinillo' ? (d.w2 ? [1, 2] : [1]) : [], (o, k) => {
      const w = k === 1 ? d.w : d.w2,
        a = k === 1 ? d.a : d.a2,
        h = max(0, min(0.2, performance.now() / 1000 + this.desf - V.h));
      const g = a + w * h;
      o.userData.a =
        o.userData.a == null || abs(dang(g, o.userData.a)) > 0.6
          ? g
          : o.userData.a + w * dt + dang(g, o.userData.a + w * dt) * min(1, 6 * dt);
      o.position.set(0, 15.12, 0);
      o.rotation.y = o.userData.a;
    });
    // la muñeca
    if (m === 'muneca') {
      if (!this.mun || this.mun.g.parent !== this.s) {
        this.mun = muneca(this.E.mat);
        this.s.add(this.mun.g);
        this.mun.a = PI;
      }
      const G = this.mun,
        x = d.eje === 'x';
      G.g.visible = true;
      G.g.position.set(x ? d.met + 4.6 : d.lado, 0, x ? d.lado : d.met + 4.6);
      G.g.rotation.y = x ? -PI / 2 : PI;
      G.g.scale.setScalar(2.3);
      G.haz.material.uniforms.k.value = am(G.haz.material.uniforms.k.value, d.mira === 2 ? 0.55 : 0, 12, dt);
      G.a = am(G.a, d.mira ? 0 : PI, d.mira ? 13 : 5, dt);
      G.c.rotation.y = G.a;
      G.c.rotation.z = d.mira === 2 ? sin(T * 40) * 0.012 : sin(T * 3) * 0.08;
      G.oj.color.set('#ff2a10').multiplyScalar(d.mira === 2 ? 6 : 0.12);
      if ((this.k0 || 0) < this.V.h - 3 && this.V.d?.k) this.k0 = this.V.h;
    } else if (this.mun) this.mun.g.visible = false;
    // muro del recinto de juego
    const L = !this.losas && V.f !== 'libre' && V.f !== 'podio' ? V.lim : null;
    this.muro.visible = !!L;
    if (L) {
      this.muro.position.set(L[0], 0, L[1]);
      this.muro.scale.set(L[2], 0.7, L[2]);
      this.muro.material.uniforms.uT.value = T;
      this.muro.material.uniforms.k.value = 0.4;
      this.E.U.uLim.value.set(...L);
    } else this.E.U.uLim.value.set(0, 0, 0);
    // dobles que bailan
    const vivos = new Set();
    for (const [p, x, y, z, r, b] of V.db || []) {
      vivos.add(p);
      const D = (this.db[p] ||= (() => {
        const av = new Avatar(this.aspecto(p), this.color(p));
        this.s.add(av.root);
        return { av, t: T };
      })());
      const B = BAILES[(b - 1) % BAILES.length],
        g = ((T - D.t) * B.bpm) / 60;
      D.av.root.position.set(x, y, z);
      D.av.root.rotation.y = r;
      D.av.aplica(B.f(g));
      D.av.vive(dt, { late: exp(-(g % 1) * 5) });
      if (Math.random() < 0.2) this.fx.echa(x, y + 1.2, z, 1, { col: CONF, tipo: 3, v: 2, tam: 0.18, vida: 0.7, g: 1, luz: 1.6 });
    }
    for (const p in this.db) if (!vivos.has(p)) (this.db[p].av.quita(), delete this.db[p]);
  }
  baldosas(dt) {
    const L = this.losas,
      e = this.V.d?.l || '';
    if (!this.losaM || this.losaM.count !== L.length || this.losaM.parent !== this.s) {
      this.losaM?.removeFromParent();
      const g = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
      const m = (this.losaM = new THREE.InstancedMesh(
        g,
        new THREE.MeshStandardMaterial({ map: baldosa(), roughness: 0.82, metalness: 0.05, emissive: '#ffffff', emissiveIntensity: 0.0 }),
        L.length,
      ));
      m.castShadow = m.receiveShadow = true;
      m.frustumCulled = false;
      m.material.onBeforeCompile = (s) =>
        (s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vColor.rgb*.16;'));
      this.lt = L.map(() => 0);
      L.forEach((_, i) => m.setColorAt(i, CO.set('#fff')));
      this.s.add(m);
    }
    const m = this.losaM;
    m.visible = true;
    L.forEach((l, i) => {
      const k = +(e[i] || 0);
      this.lt[i] = k ? this.lt[i] + dt : 0;
      const t = this.lt[i],
        cae = k === 2 ? min(30, 14 * (t - 0.5) ** 2) : 0,
        tb = k === 1 ? sin(this.T * 60 + i) * 0.03 : 0,
        q = k === 2 ? max(0, 1 - max(0, t - 0.4) * 0.8) : 1;
      M4.compose(
        TV.set(l[0] + tb, l[1] - (k === 1 ? 0.05 : 0) - cae - (this.V.f === 'podio' ? 0.1 : 0), l[2] + tb),
        QA.setFromEuler(EU.set(cae * 0.05, 0, cae * 0.07 * (i % 2 ? 1 : -1))),
        TW.set(l[3] * q, l[4] + (this.V.f === 'podio' ? 0.2 : 0), l[5] * q),
      );
      m.setMatrixAt(i, M4);
      const n = (Math.round(l[0] / 2.3) + Math.round(l[2] / 2.3)) & 1;
      m.setColorAt(
        i,
        k
          ? CO.set('#d8301a')
          : CO.set(
              this.V.f === 'podio'
                ? ['#ffc832', '#c9d3e0', '#d0824a', '#4a4452'][
                    max(
                      0,
                      this.V.podio.findIndex((q) => this.V.gan[q] === this.V.gan[this.V.podio[i]]),
                    )
                  ]
                : l[1] > 14
                  ? n
                    ? '#1c2f3a'
                    : '#7f8f8c'
                  : n
                    ? '#4a1218'
                    : '#a0907a',
            ),
      );
    });
    m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
  }
  sonidos(dt) {
    // pasos, resoplidos y música
    const V = this.V;
    // cada sitio resuena a su manera: el salón del pozo, las salas y los pasillos
    const sitio = this.M.zonas.findIndex((q) => abs(this.me.x - q.x) < 19 && abs(this.me.z - q.z) < 19);
    this.snd.acustica(sitio === 0 ? 'nave' : sitio > 0 ? 'local' : 'chapa');
    for (const q of Object.values(this.ps)) {
      const n = Math.floor(q.f / PI);
      if (n !== q.np && q.s === 0 && q.v > 1.5 && !(HABS[V.p[q.id][8] - 1] === 'capa'))
        this.paso1(q.x, q.y, q.z, q.id === this.yo ? 0.18 : 0.3, 1);
      q.np = n;
    }
    for (const b of Object.values(this.bi)) {
      const n = Math.floor(b.f / PI);
      if (n !== b.np && b.v > 1 && b.e < 2) {
        // cada uno pisa con su peso, y detrás suena su mecanismo
        const d = hypot(b.x - this.me.x, b.z - this.me.z),
          at = this.rel(b.x, 0.1, b.z),
          tapa = d < 30 && this.tapado(b.x, b.z),
          lpf = tapa ? 900 : 0;
        this.snd.play('paso' + Math.floor(Math.random() * 8), {
          at,
          g: b.v > 4 ? 1.2 : 0.8,
          rate: (PISA[b.k] || PISA.bruno) * (0.93 + Math.random() * 0.14),
          lpf,
        });
        this.snd.play('p_' + (b.k in PISA ? b.k : 'bruno') + (n % 3), { at, g: b.v > 4 ? 1.8 : 1.3, rate: 0.96 + Math.random() * 0.08, lpf: lpf * 2 });
        // su voz de vez en cuando, y el roce si está al otro lado de algo y encima
        if (d < 16 && b.k in PISA && !((b.habla ??= 0) > performance.now())) {
          b.habla = performance.now() + 3000 + Math.random() * 4000;
          this.snd.play('m_' + b.k, { at: this.rel(b.x, 1.8, b.z), g: 1.1, lpf: lpf * 2 });
          if (tapa && d < 6) this.snd.play('roce', { at: this.rel(b.x, 1.2, b.z), g: 1.2, t: 1.2 });
        }
        if (b.v > 4 && d < 9) this.giba = max(this.giba, 0.3 * (1 - d / 9));
      }
      b.np = n;
    }
    // acechos: cuando todo está tranquilo, algo suena justo detrás
    const cerca = Object.values(this.bi).some((b) => b.e === 1 && hypot(b.x - this.me.x, b.z - this.me.z) < 24);
    this.ac = (this.ac ?? 12) - dt * (this.E.ap > 0.5 ? 3 : 1);
    if (this.ac < 0) {
      this.ac = 13 + Math.random() * 17;
      if (!cerca && V.f !== 'podio' && !this.bailo) {
        const a = this.cy + PI + (Math.random() - 0.5) * 1.6,
          n = az(['susurro0', 'susurro1', 'susurro2', 'risa_nina', 'crujido1', 'crujido4', 'toctoc']);
        this.calla = 3.5;
        this.snd.play(n, { at: [sin(a) * 1.7, 0, cos(a) * 1.7], g: n[0] === 's' ? 0.9 : 0.55 });
        this.hud.sub({ s: '[alguien susurra detrás]', r: '[una risa de niña]', c: '[algo cruje detrás]', t: '[golpes]' }[n[0]]);
      }
    }
    this.calla = max(0, (this.calla || 0) - dt);
    // la música: el baile más cercano manda; si no, la de la ronda
    let best = null,
      bd = 17;
    for (const q of Object.values(this.ps))
      if (q.b0) {
        const d = hypot(q.x - this.me.x, q.z - this.me.z);
        if (d < bd) ((bd = d), (best = q));
      }
    if (best) {
      const B = BAILES[best.b0 - 1],
        k = best.id + best.b0 + (best.bt || 0);
      if (this.mk !== k) {
        this.mu.para();
        this.mk = k;
      }
      this.mu.pon(B.son, B.bpm, best.golpe || 0, best.id === this.yo ? 1 : max(0.15, 1 - bd / 17));
    } else {
      this.mk = null;
      const cz = Object.values(this.bi).some((b) => b.e === 1 && hypot(b.x - this.me.x, b.z - this.me.z) < 26);
      // sube con la ronda y con quien te persigue; si algo acecha, se calla
      const total = V.f === 'ronda' ? MODOS[V.m].dur : 0,
        va = total ? 1 - V.t / total : 0;
      if (V.f === 'podio') this.mu.noche('podio', 1, 0.5);
      else if (V.f === 'ronda') {
        const I = cz ? 3 : V.t < 20 ? 2.6 : va > 0.5 ? 2 : va > 0.12 ? 1.5 : 1;
        this.mu.noche(V.m, I, this.calla && !cz ? 0.03 : this.E.ap > 0.5 ? (cz ? 0.6 : 0.04) : cz ? 0.95 : 0.7);
      } else this.mu.noche('paseo', cz ? 3 : 0.5, this.calla && !cz ? 0.03 : 0.6);
    }
    this.mu.frame();
    void dt;
  }
  paso1(x, y, z, g, r) {
    const mu = this.mu,
      c = mu.c;
    if (!c || !this.snd.fx || hypot(x - this.cam.position.x, z - this.cam.position.z) > 26) return;
    const p = this.snd.panner(this.rel(x, y + 0.1, z), null, 1, 0),
      v = c.createGain();
    v.gain.value = g;
    v.connect(p).connect(this.snd.fx);
    mu.rafaga(c.currentTime, 0.09, 0.5, 340 * r + Math.random() * 120, 'lowpass', 1.2, v);
    mu.rafaga(c.currentTime + 0.012, 0.04, 0.12, 2300 * r, 'bandpass', 1, v);
    setTimeout(() => (v.disconnect(), p.disconnect()), 400);
  }
  frame(dt) {
    if (!this.V || !this.E) return;
    if (this.rep?.va && this.rep.frame(dt)) return;
    this.cuadro(dt);
  }
  cuadro(dt) {
    const V = this.V;
    this.dt = dt;
    this.T += dt;
    if (!this.rep?.va) this.muevo(dt);
    // tras un buen golpe todo va un instante más despacio
    this.lento = max(0, this.lento - dt);
    // al dar, todo se para una décima; luego sigue a cámara lenta
    this.para = max(0, (this.para || 0) - dt);
    const ld = dt * (this.para > 0 ? 0.01 : this.lento > 0 ? 0.42 : 1);
    for (const q of Object.values(this.ps)) this.persona(q, dt);
    this.camara(dt);
    const hay = new Set();
    let tension = 0;
    const arcos = [];
    for (const d of V.bi || []) {
      const k = d[0];
      hay.add(k);
      if (!this.world.chars[k]) continue; // aún se está descargando
      const b = (this.bi[k] ||= Object.assign(new Bicho(this.world, k, this.s), { carne: true, brasa: true })); // pisan y miran como en las noches
      if (b.espera > 0) {
        b.espera -= dt;
        if (d[4] === 4 || d[4] === 2) {
          b.frame(ld, [d[0], b.x, b.z, b.r, b.e, 0, null, 0, 0], this.T, this.cam, true);
          continue;
        }
      }
      const dd = hypot(b.x - this.cam.position.x, b.z - this.cam.position.z);
      b.frame(ld, d, this.T, this.cam, dd < 14);
      if (b.ruido) {
        this.zarpa(b, b.ruido);
        b.ruido = null;
      }
      if (b.suena != null && b.e === 4 && b.t > 0.8) {
        // el porrazo contra el suelo
        const a = b.suena,
          x = b.x + sin(a) * 0.4,
          z = b.z + cos(a) * 0.4;
        this.fx.piezas(b.x, 0.5, b.z, a, 6);
        b.suena = null;
        this.son('caida', x, 0.3, z, 1.4);
        for (let i = -1; i < 2; i++)
          this.fx.echa(x + sin(a) * i, 0.12, z + cos(a) * i, 3, {
            col: ['#6e675d', '#8a8276'],
            tipo: 1,
            v: 3.4,
            up: 0.5,
            tam: 0.6,
            g: -0.2,
            vida: 0.9,
            roce: 3,
          });
        this.fx.onda(x, 0, z, 3.2, '#8a6a3a', 0.45);
        this.giba = max(this.giba, 0.6 * max(0, 1 - hypot(x - this.me.x, z - this.me.z) / 18));
      }
      // roto, hace cortocircuito a rachas; con alguien en las manos, la corriente pasa por los dos
      const cho =
        !CORRIENTE && !window.__chispa
          ? false
          : b.e === 4
            ? b.t < 5.4 && sin(b.t * 5 + 1) + sin(b.t * 11.3) > (b.t < 1 ? -0.6 : 0.75)
            : b.e === 3 && b.t < 1.1;
      if (cho && dd < 26) {
        arcos.push(...chispea(b.c, b.e === 3 ? 6 : 4, 0.045 + dd * 0.0025));
        const pr = b.e === 3 && this.ps[d[6]];
        if (pr)
          for (let i = 0; i < 2; i++)
            arcos.push([b.x, 1.9, b.z, pr.x + (Math.random() - 0.5) * 0.6, pr.y + 0.3 + Math.random() * 1.4, pr.z, 0.06, 1]);
        if (Math.random() < dt * 14)
          this.fx.echa(b.x, 1.1, b.z, 5, { col: ['#bfe0ff', '#7ab4ff', '#fff'], v: 5, up: 2.4, tam: 0.07, vida: 0.5, luz: 3 });
        if (b.e === 4 && Math.random() < dt * 5)
          this.fx.echa(b.x, 0.9, b.z, 1, { col: ['#2a2624'], tipo: 1, v: 0.4, up: 0.9, g: -0.5, tam: 0.8, vida: 1.6 });
      }
      if (cho && !b.cho)
        this.snd.play(b.e === 3 ? 'descarga' : 'chispa', { g: b.e === 3 ? 0.9 : 0.8, at: this.rel(b.x, 1.2, b.z), len: 1.1 });
      b.cho = cho;
      if (d[4] === 1 && d[6] === this.yo) tension = max(tension, 1 - hypot(b.x - this.me.x, b.z - this.me.z) / 22);
      // el que se acerca por detrás no se anuncia: solo se oye el corazón y sus pasos
      if (!d[4] && d[5] >= 2 && d[6] === this.yo) {
        const l = hypot(b.x - this.me.x, b.z - this.me.z);
        tension = max(tension, 0.25 + 0.6 * max(0, 1 - l / 12));
        this.calla = max(this.calla || 0, 1);
        if (d[5] === 2) this.stat = max(this.stat || 0, 0.05 + 0.13 * max(0, 1 - l / 12));
      }
      if (d[4] === 4 && b.t > 1.5 && b.t < 5.3 && Math.random() < dt * 9) {
        const a = this.T * 4,
          x = b.x + sin(d[7]) * 0.9,
          z = b.z + cos(d[7]) * 0.9;
        this.fx.echa(x + cos(a) * 0.5, 0.95, z + sin(a) * 0.5, 1, {
          col: ['#ffe45a', '#fff'],
          tipo: 3,
          v: 0.2,
          up: 0.2,
          g: 0,
          tam: 0.26,
          vida: 0.7,
          luz: 1.8,
          ancho: 0.02,
        });
      }
      if (d[5] === 1 && Math.random() < dt * 20)
        this.fx.echa(b.x, 1.3, b.z, 1, { col: ['#aef0ff'], tipo: 3, v: 0.5, up: 0.2, g: 0.5, tam: 0.18, vida: 0.7, luz: 1.8, ancho: 0.7 });
    }
    for (const k in this.bi) if (!hay.has(k)) (this.bi[k].suelta(), delete this.bi[k]);
    this.rayos.frame(dt, this.cam, arcos);
    this.doble.paso(dt, tension);
    const W = this.visto;
    if (W) {
      W.t += dt;
      const b = this.bi[W.e.k] || W.e,
        k = W.e.k;
      this.fovK = -26 * min(1, W.t / 0.25);
      if (W.t > 0.36 && !W.ya) {
        W.ya = 1;
        this.stat = 0.24;
        this.giba = max(this.giba, 1.15);
        const s = this.snd.silencio();
        this.snd.play('golpe_susto', { g: 0.95, rate: 0.7, t: s });
        this.snd.play('grito_' + k, { at: this.rel(b.x, 1.8, b.z).map((v) => v * 0.45), g: 1.25, t: s });
        setTimeout(
          () =>
            this.E &&
            this.snd.play('risa_bruno', {
              at: this.rel(b.x, 1.6, b.z).map((v) => v * 0.5),
              g: 1.2,
              rate: { bruno: 0.8, tima: 1.35, otto: 0.65, tiko: 1.05 }[k],
            }),
          900,
        );
        this.snd.heart?.(1);
        navigator.vibrate?.([60, 40, 200]);
      }
      if (W.t > 1.25 || this.V.yo.fuera) this.visto = null;
    }
    if (V.yo.pr) tension = 1; // cogido: ni carteles ni marcador
    this.miedo = am(this.miedo, tension, 3, dt);
    this.hud?.el.classList.toggle('cazado', this.miedo > 0.5);
    if (tension > 0.2 && (this.lat = (this.lat || 0) - dt) < 0) {
      this.lat = 1.05 - tension * 0.6;
      this.snd.heart?.(0.5 + tension * 0.5);
    }
    this.objetos(dt);
    this.fx.paso(ld, (this.world.h * this.world.r.getPixelRatio()) / (2 * Math.tan((this.cam.fov * PI) / 360)));
    // apagón: parpadea, se va y cada cual alumbra adonde mira
    const ob = this.V.ap > 0 ? 1 : 0;
    this.apU = ob ? (this.apU || 0) + dt : 0;
    this.E.ap = ob && this.apU < 0.9 ? (sin(this.apU * 37) > 0 ? 0.9 : 0.1) : am(this.E.ap, ob, ob ? 9 : 4, dt);
    const li = this.E.linterna,
      yq = this.mio();
    if (yq) {
      li.position.set(yq.x + cos(this.cy) * -0.35, yq.y + 1.75, yq.z + sin(this.cy) * 0.35);
      li.target.position.set(yq.x + sin(this.cy) * 9, yq.y + 0.9 - this.cp * 5, yq.z + cos(this.cy) * 9);
      if (this.pp) {
        // en primera persona sale de la mano y apunta adonde se mira
        const c = this.cam;
        li.position.lerp(TV.set(0.2 * this.ancho(), -0.17, -0.72).applyQuaternion(c.quaternion).add(c.position), this.pp);
        li.target.position.lerp(TV.set(0, 0, -9).applyQuaternion(c.quaternion).add(c.position), this.pp);
      }
      const de = V.bi?.find((b) => b[4] === 3 && b[6] === this.yo);
      if (this.susto) {
        const c = this.cam.position,
          b = this.bi[this.susto.k];
        li.position.set(c.x + 0.25, c.y - 0.55, c.z);
        if (b) li.target.position.set(b.x, 1.9, b.z);
        this.E.adapta = 0.3;
      } else if (de) {
        // en sus manos, la linterna cae y le alumbra la cara desde abajo
        li.position.set(de[1] + sin(de[3]) * 1.5 + cos(de[3]) * 0.8, 0.5, de[2] + cos(de[3]) * 1.5 - sin(de[3]) * 0.8);
        li.target.position.set(de[1], 2.45, de[2]);
      }
      if (this.visto?.ya) {
        // el haz se te va solo a su cara
        const b = this.bi[this.visto.e.k];
        if (b) {
          li.position.set(this.cam.position.x, this.cam.position.y + 0.1, this.cam.position.z);
          li.target.position.set(b.x, 1.75, b.z);
          this.E.adapta = max(this.E.adapta ?? 1, 0.5);
        }
      }
      // foco de teatro sobre quien sale volando
      this.E.foco = !de ? this.koA || 0 : 0;
      if (this.E.foco > 0.01 && this.koP) {
        const a = this.cyS ?? this.cy;
        li.position.set(this.koP[0] - sin(a) * 4 + cos(a) * 2.5, 6.5, this.koP[1] - cos(a) * 4 - sin(a) * 2.5);
        li.target.position.set(this.koP[0], 1, this.koP[1]);
      }
      li.target.updateMatrixWorld();
    }
    if (this.E.sangre) this.E.sangre.visible = !!this.world.gore;
    this.stat = max(0, (this.stat || 0) - dt * 0.55);
    this.lente = max(0, (this.lente || 0) - dt * (this.V.yo.fuera ? 0.09 : 0.6));
    BRILLO.value += ((this.V.f === 'ronda' ? 0.4 : 1) - BRILLO.value) * min(1, dt * 2);
    this.E.malos = Object.values(this.bi).filter((b) => b.e < 4);
    // en la ronda los muñecos llevan contorno frío: es un número en su sombreador, ni una luz más
    const co = (this.world.uCo ||= { value: 0 });
    co.value = am(co.value, this.E.malos.some((b) => b.ronda) ? 0.28 : 0, 6, dt);
    // el ojo se adapta: a quien tienes cerca, la linterna no lo quema
    let dc = 9;
    for (const b of Object.values(this.bi)) {
      const x = b.x - this.me.x,
        z = b.z - this.me.z,
        l = hypot(x, z);
      if (l < dc && (sin(this.cy) * x + cos(this.cy) * z) / (l || 1) > 0.6) dc = l;
    }
    this.E.adapta = am(this.E.adapta ?? 1, this.visto?.ya ? 0.55 : max(0.15, min(1, dc / 12)), 5, dt);
    // con uno cazando cerca, la linterna empieza a fallar
    this.E.falla = !this.world.reduced && this.miedo > 0.55 && sin(this.t * 29) * sin(this.t * 6.3) > 0.45 ? 0.2 : 1;
    this.E.modo = this.V.f === 'ronda' || this.V.f === 'anuncio' ? this.V.m : null;
    this.E.alerta = am(this.E.alerta, this.world.reduced ? 0 : this.alarma(), 6, dt);
    // con algo cazando cerca, se apagan las lámparas de alrededor y se calla la megafonía
    const ronda = (V.bi || []).some((b) => (b[4] === 1 || b[4] === 3) && hypot(b[1] - this.me.x, b[2] - this.me.z) < 20);
    this.rondaT = ronda ? 3 : max(0, (this.rondaT || 0) - dt);
    this.cazando = this.rondaT > 0 && V.f !== 'podio';
    this.mega?.forEach((g) => g.gain.setTargetAtTime(this.cazando ? 0 : 1, this.snd.ctx.currentTime, 0.12));
    this.oscu = am(this.oscu || 0, this.cazando ? 1 : 0, this.cazando ? 3 : 1.2, dt);
    this.E.U.uCz.value.set(this.me.x, this.me.z, this.oscu);
    this.E.calma = this.world.reduced;
    this.enMano();
    this.E.paso(dt, this.cam, this.camS || this.me);
    this.sonidos(dt);
    this.hud.frame(dt);
    this.flash = max(0, this.flash - dt * 1.4);
    this.fade = min(1, (this.fade ?? 1) + dt * 1.6);
    this.hiela = max(0, (this.hiela || 0) - dt);
    this.world.pinta3d(this.s, this.cam, {
      exp: this.E.te.exp * (1 - 0.45 * this.E.ap) * (1 + 0.75 * (this.claro = am(this.claro || 0, this.pY ? 1 : 0, 6, dt))), // la caída propia, con luz
      vig: 0.62 + this.miedo * 0.4 + this.E.ap * 0.2 + (this.visto ? 0.25 * max(0, 1.25 - this.visto.t) : 0),
      fina: { moj: 0.55, haz: li.visible && li.intensity > 1 ? li : null, polvo: 0.014 },
      stat: 0.018 + this.stat,
      sangre: this.lente,
      ab: 0.3 + this.giba * 1.6 + this.miedo + abs(this.fovK) * 0.12,
      flash: min(0.6, this.flash + this.miedo * 0.06),
      fade: this.fade,
    });
  }
}
// distancia, altura, al hombro, campo de visión e inclinación
const CAMARA = {
    libre: [3.2, 1.66, 0.7, 62, 0],
    reparto: [2.6, 1.56, 0.66, 62, 0],
    careta: [2.35, 1.54, 0.62, 60, 0],
    escondite: [2.6, 1.56, 0.62, 58, 0],
    chatarra: [2.9, 1.7, 0.7, 62, 0.04],
    suelo: [5.2, 2.1, 0, 60, 0.34],
    carrera: [2.25, 1.45, 0.5, 66, 0],
    corona: [2.6, 1.56, 0.66, 62, 0],
    molinillo: [5.6, 2.2, 0, 60, 0.3],
    muneca: [2.3, 1.42, 0.62, 56, -0.02],
    oficina: [2.4, 1.56, 0.62, 60, 0],
    bolazo: [4.6, 2.1, 0.3, 60, 0.16],
  },
  V3 = V,
  LUZO = new THREE.Color(),
  PISA = { bruno: 0.55, tima: 1.15, otto: 0.85, tiko: 0.7 },
  TV = V(),
  TW = V(),
  QA = new THREE.Quaternion(),
  EU = new THREE.Euler(),
  M4 = new THREE.Matrix4(),
  CO = new THREE.Color(),
  QG = (() => {
    const s = new THREE.Shape();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * PI * 2,
        r = 1.15 + 0.16 * sin(a * 3 + 1) + 0.1 * sin(a * 5);
      s[i ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r);
    }
    return new THREE.ExtrudeGeometry(s, {
      depth: 0.03,
      bevelEnabled: true,
      bevelSize: 0.06,
      bevelThickness: 0.04,
      bevelSegments: 3,
    }).rotateX(-PI / 2);
  })();
export { MODOS, HAB };
