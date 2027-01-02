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
export function visteNoche(world, n) {
  const room = world.rooms?.office;
  world.tintaNoche = TINTA[n] || null;
  world.alVestir = null;
  if (!room) return;
  if (room.cosas) {
    room.cosas.removeFromParent();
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
