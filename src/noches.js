// La oficina no es la misma cada noche: alguien va dejando cosas en la pared, el rótulo se funde y la luz cambia.
import * as THREE from 'three';
import { dibujo } from './recuerdos.js';
const TINTA = [null, [1.14, 1.02, 0.86], [1, 1, 1], [0.86, 1, 1.08], [0.86, 1.1, 0.84], [0.72, 0.9, 1.25], [1.3, 0.76, 0.74], [1, 1, 1]];
const lienzo = (w, h, f) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'));
  return c;
};
// palotes de tiza, de cinco en cinco, y siempre le falta uno al último
const palotes = (grupos) =>
  lienzo(512, 256, (g) => {
    g.strokeStyle = '#e9e2cf';
    g.lineCap = 'round';
    for (let n = 0; n < grupos; n++) {
      const x = 24 + (n % 5) * 98,
        y = 20 + Math.floor(n / 5) * 80;
      for (let i = 0; i < 4; i++)
        for (let k = 0; k < 3; k++) {
          g.globalAlpha = 0.5;
          g.lineWidth = 3 + Math.random() * 3;
          g.beginPath();
          g.moveTo(x + i * 16 + Math.random() * 3, y + Math.random() * 5);
          g.lineTo(x + i * 16 - 4 + Math.random() * 3, y + 54 + Math.random() * 6);
          g.stroke();
        }
      if (n < grupos - 1) {
        g.globalAlpha = 0.8;
        g.lineWidth = 5;
        g.beginPath();
        g.moveTo(x - 12, y + 46);
        g.lineTo(x + 62, y + 10);
        g.stroke();
      }
    }
  });
// escrito con el dedo: cada letra, sus trazos en una cuadrícula de 4x6
const LETRA = {
  F: [[4, 0, 0, 0, 0, 6], [0, 3, 3, 3]], A: [[0, 6, 2, 0, 4, 6], [1, 4, 3, 4]], L: [[0, 0, 0, 6, 4, 6]], T: [[0, 0, 4, 0], [2, 0, 2, 6]],
  U: [[0, 0, 0, 5, 2, 6, 4, 5, 4, 0]], N: [[0, 6, 0, 0, 4, 6, 4, 0]], O: [[2, 0, 0, 2, 0, 4, 2, 6, 4, 4, 4, 2, 2, 0]],
};
const escrito = (t, col) =>
  lienzo(640, 150, (g) => {
    g.strokeStyle = col;
    g.lineCap = g.lineJoin = 'round';
    [...t].forEach((l, n) => {
      const r = () => (Math.random() - 0.5) * 7,
        y0 = 22 + r();
      for (const L of LETRA[l] || [])
        for (let k = 0; k < 3; k++) {
          g.globalAlpha = 0.6;
          g.lineWidth = 7 + Math.random() * 6;
          g.beginPath();
          for (let i = 0; i < L.length; i += 2) g.lineTo(20 + n * 68 + L[i] * 11 + r(), y0 + L[i + 1] * 14 + r());
          g.stroke();
        }
      // chorretones
      if (n % 2) {
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(30 + n * 68, y0 + 84);
        g.lineTo(30 + n * 68, y0 + 100 + Math.random() * 26);
        g.stroke();
      }
    });
  });
// [desde qué noche, hasta cuál, dibujo, x, y, ancho, alto, giro]
const COSAS = [
  [2, 9, () => dibujo(0), 1.66, 2.06, 0.36, 0.28, 0.07],
  [3, 9, () => dibujo(1), -2.08, 1.62, 0.34, 0.26, -0.09],
  [4, 4, () => palotes(6), -1.66, 1.14, 0.44, 0.22, 0.02],
  [5, 9, () => palotes(14), -1.66, 1.14, 0.5, 0.26, -0.02],
  [5, 9, () => dibujo(2), 1.6, 1.3, 0.32, 0.25, 0.1],
  [6, 9, () => escrito('FALTA UNO', '#a3120e'), 1.74, 1.7, 0.66, 0.155, 0.06],
];
// Cosas de bulto: cada noche alguien ha estado aquí antes que tú
const MAT = (color, mas = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, ...mas });
const pieza = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  return m;
};
function globo(color, x, y, z, k = 1) {
  const g = new THREE.Group(),
    b = pieza(new THREE.SphereGeometry(0.13 * k, 28, 22), MAT(color, { roughness: 0.22 }), 0, 0, 0);
  b.scale.y = 1.2;
  const P = [0, 1, 2, 3].map((i) => new THREE.Vector3(Math.sin(i * 1.7) * 0.03, -0.17 * k - i * 0.24, 0));
  g.add(b, pieza(new THREE.ConeGeometry(0.022 * k, 0.035 * k, 10), b.material, 0, -0.168 * k, 0), new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 20, 0.0025, 5), MAT('#d8cfb8')));
  g.position.set(x, y, z);
  g.userData.vive = (t) => {
    g.position.y = y + 0.025 * Math.sin(t * 0.8 + x * 5);
    g.rotation.z = 0.07 * Math.sin(t * 0.6 + x * 3);
  };
  return g;
}
// un fluorescente medio descolgado: una punta sigue en su cable corto y la otra cuelga del largo. A ratos da un chispazo
function lampara(x, y, z) {
  const g = new THREE.Group(),
    L = new THREE.Group(),
    luz = new THREE.MeshBasicMaterial({ color: '#7fa39a' }),
    caja = MAT('#c9cdc4', { metalness: 0.2, roughness: 0.5 }),
    negro = MAT('#15171a');
  L.add(pieza(new THREE.BoxGeometry(1.1, 0.05, 0.2), caja, 0, 0.03, 0)); // chapa blanca
  for (const s of [-1, 1]) {
    L.add(pieza(new THREE.BoxGeometry(0.05, 0.1, 0.2), caja, s * 0.53, -0.005, 0)); // portalámparas
    L.add(pieza(new THREE.CylinderGeometry(0.02, 0.02, 0.98, 12), luz, 0, -0.025, s * 0.05, 0, 0, Math.PI / 2)); // los dos tubos
    L.add(pieza(new THREE.CylinderGeometry(0.008, 0.008, 1.2, 6), negro, s * 0.45, 0.63, 0)); // cables hasta el techo
  }
  g.add(L);
  g.position.set(x, y, z);
  L.rotation.z = -0.13;
  g.userData.vive = (t, quieto) => {
    L.rotation.z = -0.13 + (quieto ? 0 : 0.025 * Math.sin(t * 1.1));
    const q = !quieto && Math.sin(t * 0.9) > 0.55 && Math.sin(t * 37) * Math.sin(t * 23) > 0.1;
    luz.color.set(q ? '#eafff8' : '#3d524c');
  };
  return g;
}
// banderines de cumpleaños, rotos por un lado
function banderines(x0, x1, y, z, rota) {
  const g = new THREE.Group(),
    N = 13,
    C = ['#b8433a', '#d9a13a', '#3f8a86', '#7a5a9a'].map((c) => MAT(c, { side: THREE.DoubleSide, roughness: 0.9 })),
    pt = (u) => new THREE.Vector3(x0 + (x1 - x0) * u * (rota ? 0.78 : 1), y - 0.17 * Math.sin(Math.PI * Math.min(1, u * 1.02)) - (rota ? 0.95 * Math.max(0, u - 0.62) ** 1.2 * 2.2 : 0), z),
    tri = new THREE.Shape([new THREE.Vector2(-0.055, 0), new THREE.Vector2(0.055, 0), new THREE.Vector2(0, -0.14)]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 14 }, (_, i) => pt(i / 13))), 60, 0.004, 5), MAT('#cfc4a8')));
  for (let i = 0; i < N; i++) {
    if (rota && i % 5 === 3) continue;
    const a = pt((i + 0.5) / N),
      b = pt((i + 0.6) / N),
      m = new THREE.Mesh(new THREE.ShapeGeometry(tri), C[i % 4]);
    m.position.copy(a);
    m.rotation.set(0.1, 0.2 * Math.sin(i * 2), Math.atan2(b.y - a.y, b.x - a.x));
    g.add(m);
  }
  return g;
}
// la cabeza de uno de los viejos, dejada encima de la mesa. Cada hora mira a otro lado
function cabeza(world, k, x, y, z, talla, giro) {
  const c = world.chars[k];
  if (!c?.bones?.head) return null;
  const g = new THREE.Group(),
    h = c.bones.head.clone(true),
    caja = new THREE.Box3();
  h.position.set(0, 0, 0);
  h.rotation.set(0, 0, 0);
  g.add(h);
  g.updateMatrixWorld(true);
  caja.setFromObject(h);
  h.position.set(-(caja.min.x + caja.max.x) / 2, -caja.min.y, -(caja.min.z + caja.max.z) / 2);
  g.userData.prestada = true;
  g.position.set(x, y, z);
  g.scale.setScalar(talla / (caja.max.y - caja.min.y));
  g.rotation.set(0.05, giro, 0.12);
  g.userData.vive = (t) => (g.rotation.y = giro + [0, 0.5, -0.35, 0.8, 0.15][Math.floor(t / 45) % 5]);
  return g;
}
function atrezo(world, n, G) {
  const L = [];
  if (n === 2) L.push(globo('#b8332e', -1.18, 1.95, -3.1));
  if (n === 3) L.push(lampara(-0.5, 2.2, -4.1), globo('#b8332e', 1.02, 1.1, -3.05, 0.8));
  if (n === 4) L.push(banderines(-1.5, 1.5, 2.43, -3.15, false), globo('#3f8a86', -1.2, 1.9, -3.1), globo('#d9a13a', -0.98, 2.05, -3.2, 0.9));
  if (n === 5) L.push(banderines(-1.5, 1.5, 2.43, -3.15, true), lampara(0.55, 2.2, -4.1), cabeza(world, 'viejo_tima', -0.4, 0.8, -1.5, 0.28, 0.25));
  if (n === 6) L.push(lampara(-0.5, 2.2, -4.1), ...[[-1.25, 1.9], [-1.02, 2.06], [1.2, 1.95], [1.0, 1.75], [-1.1, 1.55]].map(([x, y], i) => globo(i === 2 ? '#c22a22' : '#17151c', x, y, -3.1 - 0.05 * i, 0.9 + 0.1 * (i % 3))), cabeza(world, 'viejo_tima', -0.4, 0.8, -1.5, 0.28, 0.25), cabeza(world, 'viejo_otto', 1.0, 1.1, -1.75, 0.27, -0.1));
  const vivos = L.filter(Boolean);
  if (vivos.length) G.add(...vivos);
  world.atrezoVive = (t) => vivos.forEach((o) => o.userData.vive?.(t, world.reduced));
}
export function visteNoche(world, n) {
  const room = world.rooms?.office;
  world.tintaNoche = TINTA[n] || null;
  world.alVestir = world.atrezoVive = null;
  if (!room) return;
  if (room.cosas) {
    room.cosas.removeFromParent();
    room.cosas.children.filter((o) => o.userData.prestada).forEach((o) => o.removeFromParent()); // las cabezas comparten piezas con su dueño
    room.cosas.traverse((m) => m.material && (m.material.map?.dispose(), m.material.dispose(), m.geometry.dispose()));
  }
  const G = (room.cosas = new THREE.Group());
  for (const [de, a, f, x, y, w, h, r] of COSAS) {
    if (n < de || n > a || n === 7) continue;
    const q = f(),
      t = q.isTexture ? q : new THREE.CanvasTexture(q);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
    m.position.set(x, y, -3.285);
    m.rotation.z = r;
    m.onBeforeRender = () => {
      const k = room.uni?.uK.value;
      if (k) m.material.color.setRGB(k.x * 0.34, k.y * 0.33, k.z * 0.34);
    };
    G.add(m);
  }
  room.group.add(G);
  atrezo(world, n, G);
  // el rótulo: en la 4 se funde una letra, en la 5 dos y parpadea, y en la 6 a ratos dice otra cosa
  const N = room.neon;
  if (!N) return;
  const fundidas = { 4: [8], 5: [2, 8] }[n] || [];
  N.k = 1;
  N.pinta(N.txt, n === 6 ? '#ff5a5a' : N.c, fundidas);
  let dice = 0;
  if (n === 5) world.alVestir = (t) => (N.k = world.reduced || Math.sin(t * 1.3) < 0.93 ? 1 : 0.35 + 0.65 * Math.abs(Math.sin(t * 31)));
  if (n === 6)
    world.alVestir = (t) => {
      const q = t % 23 > 20.4 ? 1 : 0;
      if (q !== dice) N.pinta((dice = q) ? 'FALTA UNO' : N.txt, '#ff5a5a');
    };
}
