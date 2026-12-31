// El restaurante en 3D: salas, muebles, dibujos, sangre y lámparas que fallan. Todo con piezas, sin archivos que descargar.
import * as THREE from 'three';
import { Piezas, T, materialEscena } from '../abierto/escena.js';
import { HACE } from './muebles.js';
import { paredes } from './paredes.js';
import { restos } from './restos.js';
import { quinto } from './quinto.js';
import { esculpe, une, quita, bola, hueso, dado } from './esculpe.js';
import { ALTO, SALAS, TRAMOS, HUECOS, MUEBLES, ENCARGOS, BOTELLAS, CAMARAS, sala } from './plano.js';
import { esNavidad } from '../fecha.js';
import { decora } from '../navidad.js';
import { AGUA } from './sucesos.js';
import { seededRng } from '../engine.js';
const { PI, sin, cos, max, min, abs, hypot } = Math;
// piel de cada sala: [suelo, color, pared, color, dato de la pared]
const PIEL = {
  oficina: [T.tablas, '#4a3222', T.papel, '#3c4a40', 0],
  pasI: [T.ajedrez, '#fff', T.papel, '#6a2620', 0],
  pasD: [T.ajedrez, '#fff', T.papel, '#28465a', 0],
  trastero: [T.hormigon, '#4a4844', T.ladrillo, '#6a4034', -1],
  banos: [T.azulejo, '#7c8a84', T.azulejo, '#9db0a4', 7],
  maquinas: [T.hormigon, '#3c3c40', T.hormigon, '#4c4e52', 0],
  cocina: [T.azulejo, '#6b6a66', T.azulejo, '#c2bfb2', 6],
  comedor: [T.moqueta, '#3a1030', T.papel, '#5c1e3c', 0],
  rincon: [T.tablas, '#3d4a50', T.papel, '#17414e', 0],
  escenario: [T.tablas, '#6a3a22', T.tela, '#5a0d12', 0],
  camerinos: [T.moqueta, '#2c1420', T.papel, '#5a4a26', 0],
  taller: [T.hormigon, '#38362f', T.chapa, '#4a4e4c', 0],
  almacen: [T.hormigon, '#46443f', T.ladrillo, '#6d5a4c', -2],
  trasero: [T.hormigon, '#3c3a38', T.ladrillo, '#5a4a44', -1],
};
// lámparas: x, z, color, fuerza y cómo falla (0 fija, 1 parpadea, 2 casi muerta)
const LUCES = [
  [0, 13, '#ffd9a0', 7, 0],
  [-6, 5, '#ff5a3a', 4.5, 1],
  [-6, 12, '#ffd2a0', 5, 2],
  [6, 5, '#a8c8ff', 5, 2],
  [6, 12.6, '#ffc890', 5, 1],
  [-12, 14, '#ffcf8a', 5, 1],
  [-12.4, 6, '#b8ffdc', 6, 1],
  [0, 6, '#ff3a20', 6, 0],
  [13.6, 9, '#e8f4ff', 7, 1],
  [17, 5, '#e8f4ff', 5, 2],
  [-4.2, -4.4, '#ff8a4a', 6, 1],
  [5.6, -4.2, '#ff5a78', 6, 2],
  [-15, -3.4, '#3fb8c8', 6, 1],
  [1, -13.4, '#ff2c20', 9, 0],
  [-10.5, -11.4, '#ffd9a0', 6, 1],
  [-17, -13, '#c89aff', 4, 2],
  [10, -12.6, '#dff0d0', 5, 1],
  [17.6, -8, '#ffd9a0', 5, 2],
  [13.8, -3, '#ffcf9a', 5, 1],
  [-14, -18, '#ff4a30', 4, 1],
  [2, -18, '#cfe0ff', 4, 2],
  [16, -18, '#5aff8a', 5, 0],
];
const lienzo = (w, h, f) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
};
const ROJO = new THREE.Color('#ff1a08');
// ondas del agua: relieve suave que se repite
function ondas() {
  const n = 128,
    d = new Uint8Array(n * n * 4),
    a = (2 * PI) / n;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const u = cos(x * a * 3 + sin(y * a * 2) * 1.5) + 0.6 * cos((x + y) * a * 5),
        v = cos(y * a * 4 + sin(x * a * 3) * 1.2) + 0.6 * cos((x - y) * a * 6),
        i = (y * n + x) * 4;
      d.set([128 + u * 34, 128 + v * 34, 235, 255], i);
    }
  const t = new THREE.DataTexture(d, n, n);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}
const LETRERO = {
  oficina: 'OFICINA',
  trastero: 'TRASTERO',
  banos: 'BAÑOS',
  maquinas: 'MÁQUINAS',
  cocina: 'COCINA',
  comedor: 'COMEDOR',
  rincon: 'RINCÓN MARINO',
  camerinos: 'CAMERINOS',
  taller: 'TALLER',
  almacen: 'ALMACÉN',
  escenario: 'ESCENARIO',
  trasero: 'SOLO PERSONAL',
};
const cristal = () => {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d'),
    R = seededRng(12),
    r = g.createRadialGradient(256, 256, 0, 256, 256, 256);
  for (const [p, v] of [
    [0, 1],
    [0.13, 0.98],
    [0.24, 0.7],
    [0.36, 0.5],
    [0.44, 0.52],
    [0.52, 0.34],
    [0.68, 0.17],
    [0.86, 0.05],
    [1, 0],
  ])
    r.addColorStop(p, `rgb(${[255, 248, 232].map((k) => Math.round(k * v)).join()})`);
  g.fillStyle = r;
  g.fillRect(0, 0, 512, 512);
  g.globalCompositeOperation = 'multiply';
  for (let i = 0; i < 26; i++) {
    const a = R() * 6.28,
      d = R() * 190,
      x = 256 + cos(a) * d,
      y = 256 + sin(a) * d,
      q = g.createRadialGradient(x, y, 0, x, y, 14 + R() * 50);
    q.addColorStop(0, `rgba(120,110,95,${0.1 + R() * 0.2})`);
    q.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = q;
    g.fillRect(0, 0, 512, 512);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
export class Edificio {
  constructor(calidad, noche, gore, tono = null) {
    this.tono = tono; // el modo historia pone otra luz
    const tn = tono || {};
    const s = (this.s = new THREE.Scene());
    const R = seededRng(77 + noche);
    s.background = new THREE.Color(tn.fondo || '#010102');
    s.fog = new THREE.FogExp2(tn.fondo || '#020203', tn.niebla ?? 0.052);
    this.U = { uT: { value: 0 }, uV: { value: 0 }, uNieve: { value: 0 }, uMojado: { value: 0.12 } };
    this.sin = tn.sin;
    this.mat = materialEscena(this.U, tn.nuevo, calidad === 0);
    s.add((this.hemi = new THREE.HemisphereLight('#7f8fb0', tn.suelo || '#241a16', 0.2)));
    const Z = {},
      zona = (k) => (Z[k] ||= new Piezas());
    for (const k in SALAS) {
      const [x0, z0, x1, z1] = SALAS[k].r,
        [ts, cs] = PIEL[k],
        P = zona(k),
        w = x1 - x0,
        d = z1 - z0,
        x = (x0 + x1) / 2,
        z = (z0 + z1) / 2;
      P.caja(x, -0.1, z, w, 0.1, d, ts, cs, { r: 0, ex: k === 'cocina' ? 2.2 : 3.2 });
      P.caja(
        x,
        ALTO,
        z,
        w,
        0.1,
        d,
        k === 'maquinas' || k === 'trasero' || k === 'almacen' ? T.hormigon : T.placa,
        k === 'escenario' ? '#1a1416' : '#6a6862',
        { r: 0 },
      );
    }
    // paredes: cada cara con la piel de su sala
    const cara = (x, z, w, d, y, h) => {
      const zz = w > d; // a lo ancho
      for (const q of [-1, 1]) {
        const k = sala(x + (zz ? 0 : q * 0.3), z + (zz ? q * 0.3 : 0));
        if (!k) continue;
        const [, , tp, cp, ex] = PIEL[k];
        if (zz) zona(k).caja(x, y, z + q * 0.06, w, h, 0.12, tp, cp, { r: 0, ex });
        else zona(k).caja(x + q * 0.06, y, z, 0.12, h, d, tp, cp, { r: 0, ex });
        if (y < 0.1) {
          const o = [T.liso, '#120c0a', { r: 0 }];
          if (zz) zona(k).caja(x, 0, z + q * 0.13, w, 0.14, 0.03, ...o);
          else zona(k).caja(x + q * 0.13, 0, z, 0.03, 0.14, d, ...o);
        }
      }
    };
    for (const [x, z, w, d] of TRAMOS) {
      // se parte por salas para que cada tramo lleve su color
      const l = max(w, d),
        lar = w > d,
        cortes = new Set([-l / 2, l / 2]);
      for (const k in SALAS)
        for (const v of lar ? [SALAS[k].r[0], SALAS[k].r[2]] : [SALAS[k].r[1], SALAS[k].r[3]]) {
          const u = v - (lar ? x : z);
          if (abs(u) < l / 2 - 0.02) cortes.add(u);
        }
      const C = [...cortes].sort((a, b) => a - b);
      for (let i = 1; i < C.length; i++) {
        const m = (C[i] + C[i - 1]) / 2,
          q = C[i] - C[i - 1];
        cara(lar ? x + m : x, lar ? z : z + m, lar ? q : w, lar ? d : q, 0, ALTO);
      }
    }
    // dinteles y marcos
    const P0 = zona('marcos');
    for (const h of HUECOS) {
      const zz = h.e === 'z';
      cara(h.x, h.z, zz ? h.w : 0.24, zz ? 0.24 : h.w, 2.7, ALTO - 2.7);
      if (h.w > 8) continue;
      for (const a of [-1, 1])
        P0.caja(
          h.x + (zz ? (a * h.w) / 2 : 0),
          0,
          h.z + (zz ? 0 : (a * h.w) / 2),
          zz ? 0.12 : 0.34,
          2.72,
          zz ? 0.34 : 0.12,
          T.tablas,
          '#2a1a12',
          { r: 0.015 },
        );
      P0.caja(h.x, 2.62, h.z, zz ? h.w : 0.34, 0.12, zz ? 0.34 : h.w, T.tablas, '#2a1a12', { r: 0.015 });
    }
    // muebles
    for (const m of MUEBLES) {
      if (tn.sin?.includes(m.t) || !HACE[m.t]) continue; // el abeto y la nieve los pone navidad.js
      const P = zona(sala(m.x, m.z)),
        q = m.g % 2;
      // los largos (estantes, encimeras) ya vienen medidos en el mundo; el resto se gira
      const fijo = [
        'estante',
        'encimera',
        'lavabos',
        'barra',
        'barco',
        'mesa',
        'cajas',
        'barriles',
        'perchero',
        'carrito',
        'isla',
        'tubos',
      ].includes(m.t);
      P.en(m.x, 0, m.z, fijo ? 0 : [0, PI / 2, PI, -PI / 2][m.g], () =>
        HACE[m.t](P, !fijo && q ? m.d : m.w, !fijo && q ? m.w : m.d, m.h, R),
      );
    }
    this.extras(zona, R);
    if (!tn.sano) {
      restos(zona, seededRng(31 + noche));
      paredes(zona, seededRng(53 + noche));
    }
    if (esNavidad()) decora(this, zona, noche, !!tono);
    for (const k in Z) {
      const m = Z[k].malla(this.mat);
      if (!m) continue;
      m.name = k;
      s.add(m);
    }
    this.cortinas();
    this.pegatinas(R, noche, gore);
    this.puertas();
    this.lamparas(calidad);
    this.motas();
    // linterna de mano, con el dibujo del cristal
    const li = (this.li = new THREE.SpotLight('#ffeccb', 0, 24, 0.5, 0.75, 1.15));
    li.castShadow = calidad > 0;
    li.shadow.mapSize.setScalar(calidad > 1 ? 1024 : 512);
    li.shadow.camera.near = 0.15;
    li.shadow.bias = -0.0008;
    li.shadow.normalBias = 0.02;
    // cristal rayado: centro fuerte, un anillo y el borde que se deshace; nada de disco recortado
    li.map = cristal();
    li.angle = 0.6;
    li.penumbra = 1;
    s.add(li, li.target);
    if (calidad > 0) s.add((this.re = new THREE.PointLight('#fff', 0, 7, 1.6)));
    // lo que cambia: botellas y luces de encargo
    this.bot = BOTELLAS.map((b) => {
      const m = this.botella();
      const y = { '13,8.2': 0.95, '18.8,7': 0, '9.1,-4': 1.1, '2,15': 0 }[`${b.x},${b.z}`] || 0;
      m.position.set(b.x, y, b.z);
      s.add(m);
      return m;
    });
    this.av = (tn.enc || ENCARGOS.flatMap((e) => (e.lleva ? [e, e.lleva] : [e]))).map((e) => {
      const g = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), new THREE.MeshBasicMaterial({ color: '#ff3a1a', fog: false }));
      g.position.set(e.x, 1.5, e.z);
      const h = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: halo(), color: '#ff4a20', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }),
      );
      h.scale.setScalar(0.9);
      g.add(h);
      g.visible = false;
      s.add(g);
      return { k: e.k, g };
    });
    this.t = 0;
    this.ap = 0;
    this.sucesos();
  }
  // lo que hace falta para los sucesos de cada noche: agua, el traje de pie y la luz roja
  sucesos() {
    this.roja = 0;
    this.agua = AGUA.map((k) => {
      const [x0, z0, x1, z1] = SALAS[k].r,
        m = new THREE.Mesh(
          new THREE.PlaneGeometry(x1 - x0, z1 - z0, 1, 1),
          new THREE.MeshStandardMaterial({ color: '#0b1a1c', roughness: 0.04, metalness: 0.55, transparent: true, opacity: 0.72 }),
        );
      m.material.normalMap = ondas();
      m.material.normalMap.repeat.set((x1 - x0) / 3, (z1 - z0) / 3);
      m.material.normalScale.setScalar(0.5);
      m.rotation.x = -PI / 2;
      m.position.set((x0 + x1) / 2, 0.035, (z0 + z1) / 2);
      m.visible = false;
      this.s.add(m);
      return m;
    });
    // el quinto traje, sentado en el taller: gira la cabeza para mirar, y entonces se le encienden los ojos
    this.sentado = quinto(this.mat);
    const tr = MUEBLES.find((m) => m.t === 'traje'),
      { g: gs, H } = this.sentado;
    gs.position.set(tr.x, -0.51, tr.z);
    gs.scale.setScalar(1.17); // el mismo tamaño que cuando anda
    gs.rotation.y = (tr.g * PI) / 2;
    gs.visible = !this.sin?.includes('traje');
    H.tronco.rotation.set(0.12, 0, -0.05);
    for (const a of ['I', 'D']) {
      H['muslo' + a].rotation.set(-1.42, 0, a === 'I' ? -0.1 : 0.12);
      H['pierna' + a].rotation.x = 1.36;
      H['brazo' + a].rotation.set(-0.42, 0, a === 'I' ? -0.1 : 0.1);
    }
    H.faldon.rotation.x = -0.5;
    this.mira = new THREE.Group();
    for (const a of [-1, 1]) {
      const o = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff3a18' }));
      o.material.color.multiplyScalar(5);
      o.position.set(0.04 + a * 0.1, 0.34 - a * 0.025, 0.3);
      this.mira.add(o);
    }
    this.mira.visible = false;
    H.cabeza.add(this.mira);
    this.s.add(gs);
    this.muerto = quinto(this.mat).g;
    this.muerto.scale.setScalar(1.17);
    this.muerto.visible = false;
    this.s.add(this.muerto);
    // la aparición: el mismo traje, de pie, con los ojos encendidos. Sale donde estás mirando y se va con el parpadeo
    const ap = quinto(this.mat);
    this.ente = ap.g;
    this.ente.scale.setScalar(1.17);
    const ojos = this.mira.clone();
    ojos.visible = true;
    ojos.children.forEach((e) => e.scale.setScalar(2.2)); // tienen que verse desde la otra punta de la sala
    const brillo = new THREE.MeshBasicMaterial({ color: '#fff1c8', fog: false, toneMapped: false });
    ojos.traverse((o) => o.isMesh && ((o.material = brillo), (o.renderOrder = 2)));
    ap.H.cabeza.add(ojos);
    ap.H.cabeza.rotation.z = 0.42; // la cabeza ladeada, como nadie la pone
    this.ente.visible = false;
    this.s.add(this.ente);
    this.ojosEnte = ojos;
  }
  // el cuerpo entero, o nada más que los dos puntos de luz
  entero(si) {
    const ojos = new Set();
    this.ojosEnte.traverse((o) => ojos.add(o));
    this.ojosEnte.children.forEach((e) => e.scale.setScalar(si ? 2.2 : 3.8)); // solos, que se claven
    this.ente.traverse((o) => {
      if (o.isMesh || o.isSprite) if (!ojos.has(o)) o.visible = si;
    });
  }
  botella() {
    const P = new Piezas();
    P.cil(0, 0, 0, 0.055, 0.2, T.pintura, '#2c5a34', { n: 14 });
    P.cil(0, 0.2, 0, 0.055, 0.07, T.pintura, '#2c5a34', { r2: 0.02, n: 14 });
    P.cil(0, 0.27, 0, 0.02, 0.07, T.pintura, '#2c5a34', { n: 10 });
    P.cil(0, 0.05, 0, 0.057, 0.1, T.liso, '#d8c89a', { n: 14 });
    const m = P.malla(this.mat);
    m.castShadow = false;
    return m;
  }
  extras(zona, R) {
    // escenario: guirnalda de focos, lunas de cartón
    const E = zona('escenario');
    for (let i = 0; i < 11; i++)
      E.esf(-4.6 + i * 1.12, 0.08, -10.2, 0.07, T.luz, ['#ff5a3a', '#ffd06a'][i % 2], { ex: i % 3 ? 1.6 : 0.05, n: 10, n2: 8 });
    // la luna de queso: cartón con bombillas en el canto, cráteres, cara y puntal por detrás
    const luna = new THREE.Shape();
    luna.absarc(0, 0, 1.3, -0.55, PI + 0.55, false);
    E.mete(new THREE.ExtrudeGeometry(luna, { depth: 0.09, bevelEnabled: false, curveSegments: 40 }), 1, 0.7, -15.65, T.pintura, '#a8862c', {
      k: 0.4,
    });
    for (const [x, y, r] of [
      [-0.8, 0.45, 0.19],
      [0.85, 0.2, 0.15],
      [0.1, 1.0, 0.13],
      [-0.35, 0.95, 0.07],
      [0.75, 0.75, 0.09],
      [-0.95, -0.05, 0.1],
    ]) {
      E.cil(1 + x, 0.7 + y, -15.55, r, 0.012, T.liso, '#5e4612', { rx: PI / 2, n: 22 });
      E.toro(1 + x, 0.7 + y, -15.55, r, 0.018, T.liso, '#c8a448', { n: 22 });
    }
    for (const a of [-1, 1]) {
      E.esf(1 + a * 0.34, 1.15, -15.54, 0.15, T.liso, '#0a0605', { s: [0.8, 1.25, 0.25] });
      E.esf(1 + a * 0.34, 1.13, -15.5, 0.028, T.luz, '#ff2a14', { ex: a > 0 ? 2.6 : 0.05, n: 8, n2: 6 });
      E.caja(1 + a * 0.34, 0.45, -15.54, 0.05, 0.55, 0.012, T.liso, '#3a0806', { r: 0 });
    }
    for (let i = 0; i < 11; i++) {
      const q = (i - 5) / 5;
      E.caja(1 + q * 0.62, 0.5 + q * q * 0.2, -15.545, 0.1, 0.17 - 0.06 * q * q, 0.03, T.liso, i % 4 === 2 ? '#0a0605' : '#d2c49a', {
        rz: q * 0.5,
        r: 0,
      });
    }
    for (let i = 0; i < 15; i++) {
      const a = -0.35 + (i / 14) * (PI + 0.7);
      E.esf(1 + cos(a) * 1.3, 0.7 + sin(a) * 1.3, -15.58, 0.05, T.luz, '#ffc860', { ex: [2, 2, 0.03, 1.6, 0.4][i % 5], n: 8, n2: 6 });
    }
    E.caja(1, 3.1, -11.2, 11, 0.09, 0.09, T.metal, '#2a2a2c');
    for (let i = 0; i < 5; i++) E.cil(-3 + i * 2, 2.72, -11.2, 0.12, 0.34, T.liso, '#161618', { rx: 0.5, r2: 0.09 });
    // comedor: sillas, globos y banderines
    const C = zona('comedor');
    for (const m of MUEBLES.filter((q) => q.t === 'mesa'))
      for (let i = 0; i < 3; i++) {
        const a = i * 2.1 + m.x,
          x = m.x + sin(a) * 1.12,
          z = m.z + cos(a) * 1.12,
          caida = R() < 0.25;
        C.en(x, caida ? 0.2 : 0, z, a + PI, () => {
          const o = caida ? { rx: PI / 2 } : {};
          if (caida) return void C.caja(0, 0, 0, 0.42, 0.42, 0.06, T.tablas, '#5a3420', { ...o, rx: 0, ry: 0.4 });
          C.caja(0, 0.42, 0, 0.4, 0.05, 0.4, T.tablas, '#6a3a22');
          C.caja(0, 0.5, -0.18, 0.4, 0.45, 0.04, T.tablas, '#6a3a22');
          for (const u of [-1, 1]) for (const v of [-1, 1]) C.cil(u * 0.16, 0, v * 0.16, 0.02, 0.42, T.metal, '#555', { n: 6 });
        });
      }
    for (let i = 0; i < 34; i++) {
      if (i % 5 === 3 || i % 11 === 6) continue;
      const u = i / 33,
        x = -9.6 + u * 21.2,
        y = 3.1 - 0.35 * abs(sin(u * PI * 4));
      C.mete(new THREE.ConeGeometry(0.12, 0.26, 3), x, y, -4.2, T.liso, ['#451210', '#4c4018', '#14242e'][i % 3], {
        rx: PI,
        s: [1, 1, 0.12],
      });
    }
    for (let i = 0; i < 9; i++) {
      const x = -8.8 + R() * 19.5,
        z = -9.2 + R() * 10.4;
      C.esf(x, i % 3 ? 0.09 : 3.12, z, 0.17, T.pintura, ['#3a0c0a', '#0c1c2a', '#342808'][i % 3], { s: i % 3 ? [1.15, 0.45, 1] : [0.8, 1, 0.8] });
      C.cil(x, i % 3 ? 0.01 : 1.9 + R() * 0.4, z, 0.004, i % 3 ? 0.04 : 1, T.liso, '#555', { n: 4 });
    }
    // tubos por el techo de los pasillos y del cuarto de máquinas
    for (const [k, x, z, l, e] of [
      ['pasI', -4.4, 9, 14, 'z'],
      ['pasD', 4.4, 9, 14, 'z'],
      ['trasero', 0, -16.5, 40, 'x'],
      ['trasero', 0, -16.8, 40, 'x'],
      ['maquinas', -1, 6, 8, 'z'],
      ['almacen', 12.5, -7, 18, 'z'],
    ])
      zona(k).cil(x, 3.1 - l / 2, z, 0.07, l, T.metal, '#5a4a40', e === 'z' ? { rx: PI / 2, n: 10 } : { rz: PI / 2, n: 10 });
    // puerta de atrás, con su luz verde de salida
    const D = zona('trasero');
    D.caja(19.8, 0, -18, 0.1, 2.2, 1.2, T.chapa, '#4a5a50', { k: 0.2 });
    D.caja(19.7, 1.05, -18, 0.08, 0.08, 0.9, T.metal, '#b02a1a');
    D.caja(19.75, 2.35, -18, 0.08, 0.26, 0.7, T.luz, '#3aff7a', { ex: 1.6 });
    // cristalera tapiada del comedor
    const B = zona('oficina');
    B.caja(3.84, 1.2, 11.2, 0.06, 1, 1.1, T.carton, '#8a6a40', { r: 0 });
    B.cil(-1.9, 0.8, 15.2, 0.03, 0.35, T.metal, '#666', { n: 8 });
    B.mete(new THREE.ConeGeometry(0.14, 0.16, 18, 1, true), -1.55, 1.12, 15.1, T.luz, '#ffcf80', { ex: 1.4 });
    // dibujos de niños en la pared de la oficina: el toro, cada vez más grande y más negro
    for (let i = 0; i < 7; i++) {
      const x = [-3.55, -2.95, 1.75, 2.3, 2.85, 3.45, -3.25][i], // a los lados del corcho y el reloj
        y = i === 6 ? 2.35 : 1.3 + ((i * 5) % 3) * 0.3,
        g = 0.05 + i * 0.012,
        rz = ((i * 7) % 5) * 0.05 - 0.1;
      B.caja(x, y, 10.175, 0.46, 0.6, 0.008, T.liso, '#b9ae92', { rz, r: 0 });
      B.esf(x, y + 0.3, 10.188, g, T.liso, '#140c0a', { n: 10, n2: 8, s: [1, 1.2, 0.15] });
      for (const s of [-1, 1]) {
        B.cil(x + s * g, y + 0.3 + g * 0.6, 10.192, 0.012, g * 1.4, T.liso, '#140c0a', { rz: -s * 0.8, n: 5 });
        B.esf(x + s * g * 0.4, y + 0.33, 10.202, 0.012, T.luz, '#ff3a20', { ex: 0.7, n: 6, n2: 4 });
      }
    }
    // papeles pisados, trapos y manchas donde el suelo estaba desnudo
    for (const [s, x0, z0, ancho, fondo] of [
      ['trasero', -18, -19.5, 36, 3],
      ['rincon', -18.5, -8.5, 7, 9],
    ]) {
      const P = zona(s);
      for (let i = 0; i < 34; i++) {
        const u = (i * 0.618) % 1,
          v = (i * 0.417 + 0.23) % 1,
          x = x0 + u * ancho,
          z = z0 + v * fondo,
          ry = i * 2.1;
        if (i % 7 === 0) P.cil(x, 0.004, z, 0.18 + v * 0.3, 0.004, T.liso, '#2a0806', { n: 11 });
        else if (i % 5 === 0) P.caja(x, 0, z, 0.34, 0.06, 0.26, T.tela, '#3a2c22', { ry, r: 0.03 });
        else P.caja(x, 0, z, 0.2, 0.006, 0.28, T.liso, i % 3 ? '#8d846e' : '#6a5c48', { ry, r: 0 });
      }
    }
    // cadenas del trastero y ganchos de la cámara
    const A = zona('almacen');
    for (let i = 0; i < 5; i++) {
      const x = 17.4,
        z = -14 + i * 1.1;
      for (let j = 0; j < 9; j++) A.toro(x, 3.3 - j * 0.11, z, 0.045, 0.013, T.metal, '#6a625a', { ry: (j % 2) * 1.57, n: 10 });
      if (i % 2) A.caja(x, 1.35, z, 0.3, 0.95, 0.34, T.tela, '#5a3a2a', { r: 0.12, k: R() });
    }
  }
  cortinas() {
    // telones a los lados del escenario y lona del rincón, que se mueven un poco
    const P = new Piezas();
    for (const [x, w] of [
      [-4.6, 1.4],
      [6.6, 1.4],
    ])
      P.caja(x, 0, -10, w, 3.2, 0.16, T.tela, '#6a0f14', { r: 0.05 });
    P.caja(1, 2.62, -9.95, 11.2, 0.75, 0.14, T.tela, '#7a1218', { r: 0.05 });
    this.tel = P.malla(this.mat);
    this.s.add(this.tel);
  }
  pegatinas(R, noche, gore) {
    const N = 1024,
      t = lienzo(N * 2, N, (g) => {
        const en = (i, f) => {
          g.save();
          g.translate((i % 8) * 256, Math.floor(i / 8) * 256);
          g.beginPath();
          g.rect(0, 0, 256, 256);
          g.clip();
          f();
          g.restore();
        };
        // 0-5: dibujos infantiles que se van torciendo
        for (let i = 0; i < 6; i++)
          en(i, () => {
            g.fillStyle = ['#d8d0b8', '#cfc6a8', '#c8c0a4'][i % 3];
            g.fillRect(28, 16, 200, 224);
            g.lineWidth = 5;
            g.lineCap = 'round';
            const li = (c, ...p) => {
                g.strokeStyle = c;
                g.beginPath();
                p.forEach(([x, y], n) => g[n ? 'lineTo' : 'moveTo'](x + (R() - 0.5) * 5, y + (R() - 0.5) * 5));
                g.stroke();
              },
              cir = (c, x, y, r) => li(c, ...Array.from({ length: 15 }, (_, n) => [x + sin(n * 0.45) * r, y + cos(n * 0.45) * r]));
            const mu = (x, y, c, h) => {
              cir(c, x, y, 18 * h);
              li(c, [x, y + 18 * h], [x, y + 60 * h]);
              li(c, [x - 24 * h, y + 36 * h], [x, y + 28 * h], [x + 24 * h, y + 36 * h]);
              li(c, [x - 15 * h, y + 88 * h], [x, y + 60 * h], [x + 15 * h, y + 88 * h]);
            };
            mu(80, 120, '#2a4a9a', 0.9);
            mu(165, 92, ['#8a4a1a', '#a8801a', '#a02a1a', '#7a1a5a', '#1a5a3a', '#111'][i], 1.35);
            li('#a01008', [158, 88], [159, 89]);
            li('#a01008', [172, 88], [173, 89]);
            if (i > 1) for (let q = 0; q < 22; q++) li('#a01008', [70 + R() * 24, 130 + R() * 70], [70 + R() * 28, 140 + R() * 78]);
            g.fillStyle = '#222';
            g.font = '24px sans-serif';
            g.fillText(['MI CUMPLE', 'AMIGOS', 'NO DUERME', 'ESTÁ DENTRO', 'ME MIRA', 'CORRE'][i], 52, 48);
          });
        // 6-7: carteles
        for (const [i, a, b, c] of [
          [6, 'SONRÍE', 'te están viendo', '#6a1014'],
          [7, 'GUARDIA', 'se busca. Otra vez', '#1a2a3a'],
        ])
          en(i, () => {
            g.fillStyle = c;
            g.fillRect(36, 6, 184, 244);
            g.fillStyle = '#d8c89a';
            g.textAlign = 'center';
            g.font = 'bold 38px Bungee, sans-serif';
            g.fillText(a, 128, 60, 170);
            g.font = '20px sans-serif';
            g.fillText(b, 128, 232, 170);
            g.beginPath();
            g.arc(128, 140, 52, 0, 7);
            g.fill();
            g.fillStyle = '#120606';
            for (const q of [-1, 1]) {
              g.beginPath();
              g.arc(128 + q * 20, 128, 12, 0, 7);
              g.fill();
            }
            g.beginPath();
            g.arc(128, 150, 30, 0.1, PI - 0.1);
            g.fill();
          });
        // 8-11: sangre: charco, manos, chorretones, arrastre
        g.fillStyle = g.strokeStyle = '#fff';
        const gota = (x, y, r) => {
          g.beginPath();
          for (let i = 0; i <= 20; i++) {
            const a = (i / 20) * PI * 2,
              q = r * (0.8 + 0.2 * sin(a * 3 + x) + 0.12 * sin(a * 7 + y));
            g.lineTo(x + cos(a) * q, y + sin(a) * q);
          }
          g.fill();
        };
        g.fillStyle = g.strokeStyle = '#a80f08';
        en(8, () => {
          gota(128, 128, 62);
          for (let i = 0; i < 60; i++) {
            const a = R() * 6.3,
              d = 50 + R() * 68;
            gota(128 + cos(a) * d, 128 + sin(a) * d, 1 + R() ** 3 * 12);
          }
        });
        const mano = (x, y, e, a) => {
          g.save();
          g.translate(x, y);
          g.rotate(a);
          g.scale(e, e);
          g.globalAlpha = 0.85;
          gota(0, 0, 22);
          g.lineCap = 'round';
          for (const [q, l, w] of [
            [-0.62, 44, 10],
            [-0.22, 56, 10],
            [0.1, 58, 10],
            [0.42, 50, 9],
            [1.25, 36, 11],
          ]) {
            g.lineWidth = w;
            g.beginPath();
            g.moveTo(sin(q) * 16, -cos(q) * 16);
            g.lineTo(sin(q) * l, -cos(q) * l);
            g.stroke();
          }
          g.restore();
        };
        en(9, () => {
          mano(80, 100, 1.05, -0.2);
          mano(180, 130, 1, 0.25);
          g.globalAlpha = 0.55;
          for (let i = 0; i < 9; i++) {
            g.lineWidth = 2 + R() * 5;
            const x = 60 + R() * 145;
            g.beginPath();
            g.moveTo(x, 130);
            g.lineTo(x + (R() - 0.5) * 8, 160 + R() * 90);
            g.stroke();
          }
        });
        en(10, () => {
          gota(128, 40, 44);
          for (let i = 0; i < 16; i++) {
            g.lineWidth = 2 + R() * 7;
            const x = 84 + R() * 88,
              y = 60 + R() * 185;
            g.beginPath();
            g.moveTo(x, 40);
            g.lineTo(x + (R() - 0.5) * 4, y);
            g.stroke();
            gota(x, y, g.lineWidth * 0.8);
          }
        });
        en(11, () => {
          for (let i = 0; i < 30; i++) {
            g.globalAlpha = 0.25 + R() * 0.5;
            g.lineWidth = 2 + R() * 9;
            const y = 80 + R() * 96;
            g.beginPath();
            g.moveTo(R() * 30, y);
            g.quadraticCurveTo(128, y + (R() - 0.5) * 30, 200 + R() * 56, y + (R() - 0.5) * 20);
            g.stroke();
          }
        });
        // 12-15: pintadas
        for (const [i, a, b] of [
          [12, 'NO', 'MIRES'],
          [13, 'NOS', 'OYE'],
          [14, 'ESTÁ', 'DETRÁS'],
          [15, '5.º', 'ERES TÚ'],
        ])
          en(i, () => {
            g.textAlign = 'center';
            g.font = 'bold 74px sans-serif';
            for (let q = 0; q < 3; q++) {
              g.globalAlpha = 0.6;
              g.fillText(a, 128 + (R() - 0.5) * 5, 105 + (R() - 0.5) * 5, 230);
              g.fillText(b, 128 + (R() - 0.5) * 5, 185 + (R() - 0.5) * 5, 236);
            }
            g.lineWidth = 4;
            for (let q = 0; q < 7; q++) {
              const x = 40 + R() * 180;
              g.beginPath();
              g.moveTo(x, 180);
              g.lineTo(x, 200 + R() * 50);
              g.stroke();
            }
          });
        // 16-27: letreros de las puertas
        Object.values(LETRERO).forEach((n, i) =>
          en(16 + i, () => {
            g.fillStyle = '#1a1512';
            g.fillRect(0, 90, 256, 76);
            g.strokeStyle = '#a8884a';
            g.lineWidth = 4;
            g.strokeRect(6, 96, 244, 64);
            g.fillStyle = '#e8d8a8';
            g.textAlign = 'center';
            g.font = 'bold 34px sans-serif';
            g.fillText(n, 128, 140, 226);
          }),
        );
      });
    const L = { papel: [], sangre: [] };
    const pon = (cl, i, x, y, z, w, h, eje, sg, rot = 0) => L[cl].push([i, x, y, z, w, h, eje, sg, rot]);
    // en una pared cualquiera de la sala, lejos de los huecos y de los muebles altos
    const pared = (y, w) => {
      for (let q = 0; q < 60; q++) {
        const T0 = TRAMOS[Math.floor(R() * TRAMOS.length)],
          lar = T0[2] > T0[3],
          l = max(T0[2], T0[3]);
        if (l < w + 0.4) continue;
        const u = (R() - 0.5) * (l - w - 0.3),
          sg = R() < 0.5 ? -1 : 1,
          x = T0[0] + (lar ? u : sg * 0.135),
          z = T0[1] + (lar ? sg * 0.135 : u);
        if (!sala(x + (lar ? 0 : sg * 0.2), z + (lar ? sg * 0.2 : 0))) continue;
        if (MUEBLES.some((m) => m.h > y - 0.6 && abs(m.x - x) < m.w / 2 + w / 2 + 0.15 && abs(m.z - z) < m.d / 2 + w / 2 + 0.15)) continue;
        if (L.papel.concat(L.sangre).some((o) => hypot(o[1] - x, o[3] - z) < 1.1 && abs(o[2] - y) < 1)) continue;
        return [x, z, lar ? 'z' : 'x', sg];
      }
      return null;
    };
    for (let i = 0; i < 30; i++) {
      const p = pared(1.75, 0.6),
        cual = this.tono?.sano ? i % 2 : i % 7 === 6 ? 6 + (i % 2) : i % 6;
      // dos iguales no cuelgan a la vista el uno del otro
      if (p && (this.tono?.sano || !L.papel.some((o) => o[0] === cual && hypot(o[1] - p[0], o[3] - p[1]) < 7)))
        pon(
          'papel',
          cual,
          p[0],
          1.6 + R() * 0.35,
          p[1],
          0.62,
          0.62,
          p[2],
          p[3],
          (R() - 0.5) * 0.3,
        );
    }
    for (let i = 0; i < 14 + noche * 5; i++) {
      const c = i < 4 + noche ? 12 + (i % 4) : 9 + (i % 2),
        w = c > 11 ? 1.5 : 0.9 + R() * 0.5,
        p = pared(1.5, w);
      if (p) pon('sangre', c, p[0], c > 11 ? 1.95 : 1.35 + R() * 0.4, p[1], w, w, p[2], p[3], 0);
    }
    for (let i = 0; i < 16 + noche * 6; i++) {
      const k = Object.values(SALAS)[Math.floor(R() * 14)].r,
        x = k[0] + 0.8 + R() * (k[2] - k[0] - 1.6),
        z = k[1] + 0.8 + R() * (k[3] - k[1] - 1.6),
        w = 0.9 + R() * 1.5;
      if (MUEBLES.some((m) => abs(m.x - x) < m.w / 2 + 0.3 && abs(m.z - z) < m.d / 2 + 0.3)) continue;
      pon('sangre', i % 3 ? 8 : 11, x, 0.006 + i * 0.0002, z, w, w, 'y', 1, R() * 6);
    }
    // el nombre de la sala a la que lleva cada puerta
    for (const h of HUECOS) {
      if (h.w > 8) continue;
      for (const sg of [-1, 1]) {
        const zz = h.e === 'z',
          va = sala(h.x + (zz ? 0 : -sg * 0.5), h.z + (zz ? -sg * 0.5 : 0)),
          i = Object.keys(LETRERO).indexOf(va);
        if (i >= 0) pon('papel', 16 + i, h.x + (zz ? 0 : sg * 0.18), 3.02, h.z + (zz ? sg * 0.18 : 0), 1.25, 1.25, h.e, sg);
      }
    }
    for (const cl in L) {
      const P = [],
        N2 = [],
        U = [],
        I = [];
      for (const [i, x, y, z, w, h, eje, sg, rot] of L[cl]) {
        const n = P.length / 3,
          u0 = (i % 8) / 8,
          v0 = 1 - (Math.floor(i / 8) + 1) / 4;
        for (const [a, b] of [
          [-0.5, -0.5],
          [0.5, -0.5],
          [0.5, 0.5],
          [-0.5, 0.5],
        ]) {
          const A = (a * cos(rot) - b * sin(rot)) * w,
            B = (a * sin(rot) + b * cos(rot)) * h;
          if (eje === 'z') P.push(x + A * sg, y + B, z + sg * 0.004);
          else if (eje === 'x') P.push(x + sg * 0.004, y + B, z - A * sg);
          else P.push(x + A, y, z - B);
          N2.push(eje === 'x' ? sg : 0, eje === 'y' ? 1 : 0, eje === 'z' ? sg : 0);
          U.push(u0 + (a + 0.5) / 8, v0 + (b + 0.5) / 4);
        }
        I.push(n, n + 1, n + 2, n, n + 2, n + 3);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(N2, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
      g.setIndex(I);
      const m = new THREE.Mesh(
        g,
        new THREE.MeshStandardMaterial({
          map: t,
          transparent: true,
          roughness: cl === 'sangre' ? 0.5 : 0.9,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        }),
      );
      m.receiveShadow = true;
      if (cl === 'sangre') {
        m.material.color.set('#a8342c');
        this.sangre = m;
        m.visible = gore;
      }
      this.s.add(m);
    }
  }
  puertas() {
    this.pu = {};
    for (const [s, x] of [
      ['L', -4],
      ['R', 4],
    ]) {
      const P = new Piezas();
      P.caja(0, 0, 0, 0.1, 2.62, 1.8, T.pintura, '#5c625c', { k: 0.4, r: 0.01 });
      for (const y of [0.3, 1.1, 1.9]) P.caja(0, y, 0, 0.15, 0.08, 1.78, T.metal, '#3a3e3c');
      for (let i = 0; i < 6; i++) P.caja(0, 0.02, -0.75 + i * 0.3, 0.12, 0.16, 0.15, T.liso, i % 2 ? '#b8962a' : '#151515', { r: 0 });
      const m = P.malla(this.mat);
      m.position.set(x, 2.62, 13);
      this.s.add(m);
      this.pu[s] = { m, y: 2.62, v: 0 };
    }
  }
  lamparas(calidad) {
    // tubos y casquetes en el techo, cada uno con su material para poder apagarse solo
    this.L = LUCES.map(([x, z, c, i, f]) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.09, 18), new THREE.MeshBasicMaterial({ color: c, fog: false }));
      m.position.set(x, ALTO - 0.06, z);
      const h = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: halo(), color: c, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }),
      );
      h.scale.setScalar(2.4);
      h.position.y = -0.25;
      m.add(h);
      // columna de luz con polvo: se ve el aire entre la lámpara y el suelo
      const v = new THREE.Mesh(CONO(), haz(c));
      v.position.y = -(ALTO - 0.1) / 2;
      v.renderOrder = 3;
      m.add(v);
      this.s.add(m);
      return { v, x, z, c: new THREE.Color(c).lerp(new THREE.Color('#ffd8a0'), this.tono?.calor || 0), i, f, m, h, q: 0, sl: sala(x, z) };
    });
    this.pl = Array.from({ length: [2, 4, 5][calidad] }, () => {
      const p = new THREE.PointLight('#fff', 0, 9.5, 1.5);
      p.position.y = ALTO - 0.5;
      this.s.add(p);
      return p;
    });
  }
  motas() {
    const n = 260,
      P = new Float32Array(n * 3).map(() => Math.random());
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    this.mo = new THREE.Points(
      g,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uT: this.U.uT, c: { value: new THREE.Vector3() }, d: { value: new THREE.Vector3(0, 0, 1) }, l: { value: 1 } },
        vertexShader:
          'uniform float uT;uniform vec3 c,d;varying float a;void main(){vec3 B=vec3(7.,3.2,7.);vec3 p=position*B+vec3(sin(uT*.13+position.y*30.),-uT*.05,cos(uT*.11+position.x*30.))*.5;vec3 o=c-B*.5;p=mod(p-o,B)+o;vec3 e=p-c;float l=length(e);a=smoothstep(.86,.97,dot(e/l,d))*smoothstep(.3,.9,l)*smoothstep(3.5,1.5,l);vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=5./max(.4,-m.z);}',
        fragmentShader:
          'uniform float l;varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.93,.8)*.35*a*l*smoothstep(.5,.1,r),1.);}',
      }),
    );
    this.mo.frustumCulled = false;
    this.s.add(this.mo);
  }
  // T: turno; malos: [{x, z}] para que las lámparas fallen a su paso
  paso(dt, cam, T, malos) {
    this.t += dt;
    const t = this.t;
    this.U.uT.value = t % 1000;
    this.mo.material.uniforms.c.value.copy(cam.position);
    cam.getWorldDirection(this.mo.material.uniforms.d.value);
    this.mo.material.uniforms.l.value = this.li.intensity > 1 ? 1 : 0;
    this.corte = max(0, (this.corte || 0) - dt);
    this.ap += ((T.apagon ? 1 : 0) - this.ap) * min(1, dt * 6);
    const oscuro = 1 - 0.95 * (this.negro || 0),
      luz = (1 - this.ap) * oscuro;
    const tn = this.tono || {};
    this.hemi.intensity = (tn.hemi ?? 0.13) * (1 - 0.54 * this.ap) * oscuro;
    for (const l of this.L) {
      const f = tn.fijo
        ? 0.95
        : l.f === 0
          ? 0.92 + 0.08 * sin(t * 50)
          : l.f === 1
            ? sin(t * 9 + l.x * 3) * sin(t * 2.3 + l.z) * sin(t * 0.7 + l.x) > 0.42
              ? 0.15
              : 0.9
            : sin(t * 23 + l.x) * sin(t * 3.1 + l.z) * sin(t * 0.9 + l.z) > 0.18
              ? 0.8
              : 0.04;
      const cer = malos.some((b) => (b.x - l.x) ** 2 + (b.z - l.z) ** 2 < 20) ? (sin(t * 41 + l.z) * sin(t * 17) > 0.1 ? 0.7 : 0.05) : 1;
      const q = f * cer * luz * (this.corte > 0 ? 0.05 : 1);
      l.q += (q - l.q) * min(1, dt * 22);
      l.m.material.color.copy(l.c).multiplyScalar(0.05 + l.q * 1.5);
      l.h.material.opacity = l.q * 0.5;
      l.v.material.uniforms.q.value = l.q;
    }
    // los focos vivos van a las lámparas cercanas de esta sala y las de al lado
    const c = [...this.L]
      .sort((a, b) => hypot(a.x - cam.position.x, a.z - cam.position.z) - hypot(b.x - cam.position.x, b.z - cam.position.z))
      .slice(0, this.pl.length);
    const libres = this.pl.filter((p) => !c.includes(p.l));
    for (const l of c)
      if (!this.pl.some((p) => p.l === l)) {
        const p = libres.pop();
        p.l = l;
        p.g = 0;
        p.position.set(l.x, ALTO - 0.55, l.z);
        p.color.copy(l.c);
      }
    for (const p of this.pl) {
      p.g = min(1, (p.g || 0) + dt * 2.5);
      p.intensity = p.l.q * p.l.i * p.g * 1.05 * (tn.lamp ?? 1) * oscuro;
    }
    for (const s of ['L', 'R']) {
      const p = this.pu[s],
        y = T.door[s] ? 0 : 2.62;
      p.v += ((y < p.y ? -9 : 7) - p.v) * min(1, dt * 14);
      const a = p.y;
      p.y = y < p.y ? max(y, p.y + p.v * dt) : min(y, p.y + abs(p.v) * dt);
      if (a > 0 && p.y === 0) p.cae = true;
      p.m.position.y = p.y;
    }
    T.suelo.forEach((b, i) => (this.bot[i].visible = b.hay));
    for (const a of this.av) {
      const en = T.enc.find((e) => e.k === a.k);
      a.g.visible = !!en && !en.oculto;
      if (en?.va) a.g.position.set(en.x, 2.35, en.z);
      const q = 0.55 + 0.45 * sin(t * 4);
      if (tn.enc) {
        // en la historia, una brasa pequeña que no tape la escena
        a.g.material.color.setRGB(1.2 * q + 0.4, 0.8 * q + 0.2, 0.3 * q);
        a.g.children[0].material.color.set('#ffb040');
        a.g.children[0].material.opacity = 0.22 + 0.25 * q;
        // de cerca se encoge hasta desaparecer: ahí ya manda el objeto
        a.g.scale.setScalar(0.62 * max(0.001, min(1, (hypot(a.g.position.x - T.p.x, a.g.position.z - T.p.z) - 1.5) / 2.5)));
        continue;
      }
      a.g.material.color.setRGB(1.6 * q + 0.3, 0.25 * q, 0.1 * q);
      // de cerca se apaga: que no tape lo que estás tocando
      const ce = max(0, min(1, (hypot(a.g.position.x - T.p.x, a.g.position.z - T.p.z) - 1.3) / 2));
      a.g.scale.setScalar(max(0.001, ce));
      a.g.children[0].material.opacity = (0.35 + 0.5 * q) * ce;
    }
    const S = T.su;
    for (const m of this.agua) {
      m.visible = !!S.agua;
      m.material.normalMap.offset.set(sin(t * 0.13) * 0.2, t * 0.02);
    }
    this.muerto.visible = !!S.traje;
    // la silla queda vacía cuando aparece por las salas o cuando se levanta a andar
    const fuera = !!S.traje || T.bi.some((b) => b.k === 'quinto' && b.e !== 'casa');
    this.sentado.g.visible = !fuera && !this.sin?.includes('traje');
    if (this.sentado.g.visible) {
      const e = T.enc?.find((q) => q.juego === 'quieto'),
        ve = e && (e.mira > 0 || e.avisa > 0) ? 1 : 0,
        g = this.sentado.g,
        h = this.sentado.H.cabeza,
        a = Math.atan2(T.p.x - g.position.x, T.p.z - g.position.z) - g.rotation.y,
        k = 1 - Math.exp(-(e?.mira > 0 ? 22 : 5) * dt);
      this.mira.visible = e?.mira > 0;
      h.rotation.y += (ve * max(-1.3, min(1.3, Math.atan2(sin(a), cos(a)))) * (e?.mira > 0 ? 1 : 0.25) - h.rotation.y) * k;
      h.rotation.x += (ve ? -0.05 : 0.42) * k - h.rotation.x * k;
      h.rotation.z += (ve ? 0.05 : -0.24) * k - h.rotation.z * k;
    }
    if (S.traje) {
      this.muerto.position.set(S.traje.x, 0, S.traje.z);
      this.muerto.rotation.y = S.traje.r;
    }
    // en alerta roja todas las lámparas laten en rojo
    const roja = S.roja ? 1 : 0;
    this.roja += (roja - this.roja) * min(1, dt * 8);
    if (this.roja > 0.02) {
      const v = this.roja * (0.65 + 0.35 * sin(t * 7));
      this.hemi.intensity += v * 0.55;
      for (const p of this.pl) {
        p.color.copy(p.l.c).lerp(ROJO, this.roja);
        p.intensity = max(p.intensity, v * 9);
      }
      for (const l of this.L) l.m.material.color.lerp(ROJO, v);
    } else if (this.eraRoja) for (const p of this.pl) if (p.l) p.color.copy(p.l.c);
    this.eraRoja = this.roja > 0.02;
    this.hemi.color.set(this.eraRoja ? '#ff3020' : tn.cielo || '#7f8fb0');
    if (this.tel) this.tel.position.x = sin(t * 0.7) * 0.015;
  }
  quita() {
    this.s.traverse((o) => {
      if (o.userData.ajeno) return;
      o.geometry?.dispose?.();
      if (o.material) {
        o.material.map?.dispose?.();
        o.material.dispose();
      }
    });
    this.li.shadow.map?.dispose();
    this.li.map?.dispose();
    HALO = null;
  }
}
let HALO = null;
let CG = null;
const CONO = () => (CG ||= new THREE.CylinderGeometry(0.22, 1.55, ALTO - 0.1, 28, 1, true));
// luz que se ve en el aire: más densa de frente y arriba, se funde antes de llegar al suelo y no se nota si estás dentro
const haz = (c) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { c: { value: new THREE.Color(c) }, q: { value: 1 } },
    vertexShader:
      'varying vec3 n,v;varying float h,d;void main(){h=uv.y;vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);d=-m.z;gl_Position=projectionMatrix*m;}',
    fragmentShader:
      'uniform vec3 c;uniform float q;varying vec3 n,v;varying float h,d;void main(){float f=pow(abs(dot(normalize(n),normalize(v))),2.5);gl_FragColor=vec4(c,f*smoothstep(0.,.55,h)*smoothstep(.6,3.,d)*q*.085);}',
  });
function halo() {
  return (HALO ||= lienzo(64, 64, (g) => {
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)');
    r.addColorStop(0.25, 'rgba(255,255,255,.35)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
  }));
}
export { CAMARAS };
