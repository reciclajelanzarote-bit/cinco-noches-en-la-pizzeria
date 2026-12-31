// Los objetos del modo historia: dibujos de Nela, cintas, piezas de Bruno, terminales y el decorado propio de cada año.
import * as THREE from 'three';
import { Piezas, T } from '../abierto/escena.js';
import { seededRng } from '../engine.js';
const { sin, cos, PI } = Math;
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
const hoja = (t, w, h, o = {}) =>
  new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.92, side: THREE.DoubleSide, ...o }));
const en = (m, x, y, z, rx = 0, ry = 0, rz = 0) => {
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz, 'YXZ');
  return m;
};
// ---------- los dibujos de Nela, a cera ----------
function dibujo(k) {
  return lienzo(384, 480, (g, w, h) => {
    const R = seededRng({ bruno: 3, tima: 7, otto: 11, tiko: 19 }[k]);
    g.fillStyle = '#f2ead2';
    g.fillRect(0, 0, w, h);
    g.lineCap = g.lineJoin = 'round';
    // cada raya va dos veces y tiembla un poco
    const li = (c, a, ...p) => {
        for (let n = 0; n < 2; n++) {
          g.strokeStyle = c;
          g.lineWidth = a * (0.8 + R() * 0.4);
          g.globalAlpha = 0.8;
          g.beginPath();
          p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x + (R() - 0.5) * 5, y + (R() - 0.5) * 5));
          g.stroke();
        }
        g.globalAlpha = 1;
      },
      ov = (c, a, x, y, rx, ry = rx) => li(c, a, ...Array.from({ length: 20 }, (_, i) => [x + sin(i * 0.34) * rx, y + cos(i * 0.34) * ry])),
      pinta = (c, x, y, rx, ry) => {
        for (let i = -ry; i < ry; i += 7) {
          const q = Math.sqrt(Math.max(0, 1 - (i / ry) ** 2)) * rx;
          li(c, 7, [x - q, y + i], [x + q, y + i + 4]);
        }
      };
    const C = { bruno: '#8a4a2a', tima: '#c8a878', otto: '#6a5a9a', tiko: '#4a86a8' }[k];
    pinta(C, 192, 300, 62, 78);
    ov('#2a2018', 5, 192, 300, 66, 82);
    pinta(C, 192, 176, 52, 46);
    ov('#2a2018', 5, 192, 176, 56, 50);
    for (const s of [-1, 1]) {
      ov('#1a1410', 5, 192 + s * 20, 168, 7);
      li('#2a2018', 6, [192 + s * 60, 270], [192 + s * 108, k === 'bruno' ? 210 : 320]);
      li('#2a2018', 6, [192 + s * 28, 380], [192 + s * 32, 424]);
    }
    li('#c8281c', 5, [170, 196], [180, 206], [204, 206], [214, 196]); // todos sonríen
    if (k === 'bruno') {
      for (const s of [-1, 1]) li('#e8dcb8', 11, [192 + s * 44, 142], [192 + s * 76, 124], [192 + s * 72, 100]);
      li('#ffffff', 14, [160, 126], [160, 96], [224, 96], [224, 126]);
      ov('#e0a030', 9, 300, 196, 30, 12);
    } else if (k === 'tima') {
      for (const s of [-1, 1]) li('#7a6a50', 9, [192 + s * 24, 134], [192 + s * 40, 92]);
      li('#a06a2a', 12, [150, 330], [262, 256]);
      ov('#a06a2a', 10, 150, 332, 22, 16);
    } else if (k === 'otto') {
      for (const s of [-1, 1]) {
        ov('#e0b040', 7, 192 + s * 21, 168, 19);
        li('#6a5a9a', 9, [192 + s * 38, 136], [192 + s * 52, 104]);
      }
      ov('#c8281c', 9, 290, 380, 42, 18);
    } else {
      li('#4a86a8', 13, [166, 136], [192, 78], [218, 136]);
      li('#ffffff', 6, [166, 200], [174, 212], [182, 200], [192, 212], [202, 200], [210, 212], [218, 200]);
      for (let i = 0; i < 4; i++) li('#3a9ac0', 5, [20 + i * 92, 446], [50 + i * 92, 430], [80 + i * 92, 446]);
    }
    // el sol, la luna de queso y el nombre
    ov('#e8c020', 9, 60, 66, 24);
    g.fillStyle = '#c8281c';
    g.font = 'bold 46px "Comic Sans MS","Chalkboard SE",sans-serif';
    g.save();
    g.translate(214, 52);
    g.rotate(0.05);
    g.fillText(k.toUpperCase(), 0, 0);
    g.restore();
    g.font = 'bold 24px "Comic Sans MS","Chalkboard SE",sans-serif';
    g.fillStyle = '#3a5a9a';
    g.fillText('por Nela', 252, 466);
  });
}
const cinta = (mat, x, y, z, ry = 0.4) => {
  const P = new Piezas();
  P.caja(0, 0, 0, 0.2, 0.028, 0.13, T.liso, '#1c1c20');
  P.caja(0, 0.028, -0.012, 0.16, 0.002, 0.07, T.liso, '#efe6cc', { r: 0 });
  for (const a of [-1, 1]) P.cil(a * 0.04, 0.03, -0.01, 0.016, 0.003, T.liso, '#c8281c', { n: 12 });
  return en(P.malla(mat), x, y, z, 0, ry);
};
const caballete = (mat, k, x, z, ry) => {
  const g = new THREE.Group(),
    P = new Piezas();
  P.caja(0, 0, -0.02, 0.5, 0.05, 0.16, T.tablas, '#6b4326');
  P.caja(0, 0.05, -0.05, 0.46, 0.58, 0.03, T.tablas, '#6b4326');
  g.add(P.malla(mat), en(hoja(dibujo(k), 0.42, 0.52), 0, 0.34, -0.01, -0.04));
  return en(g, x, 0, z, 0, ry);
};
const terminal = (mat, x, y, z, ry) => {
  const g = new THREE.Group(),
    P = new Piezas();
  P.caja(0, 0, 0, 0.62, 0.5, 0.34, T.liso, '#c9c2ac');
  P.caja(0, 0.06, 0.17, 0.5, 0.36, 0.02, T.liso, '#0a0f0c', { r: 0 });
  P.caja(0, -0.05, 0.1, 0.66, 0.05, 0.5, T.liso, '#a8a08a');
  const t = lienzo(320, 230, (q) => {
    q.fillStyle = '#04140a';
    q.fillRect(0, 0, 320, 230);
    q.fillStyle = '#6dffa0';
    q.font = '24px monospace';
    ['EL SISTEMA', '', '> escuchando', '> voces: 4', '> salidas: 0', '> _'].forEach((s, i) => q.fillText(s, 18, 38 + i * 34));
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.47, 0.34), new THREE.MeshBasicMaterial({ map: t, fog: false }));
  m.position.set(0, 0.24, 0.183);
  g.add(P.malla(mat), m);
  return en(g, x, y, z, 0, ry);
};
// objeto del guion -> malla ya colocada
const OBJETO = {
  d_bruno: () => en(hoja(dibujo('bruno'), 0.36, 0.45), 13.6, 0.985, 8.5, -PI / 2, PI + 0.2),
  d_tima: () => en(hoja(dibujo('tima'), 0.36, 0.45), 3.4, 0.835, -1.35, -PI / 2, -0.15),
  d_otto: () => en(hoja(dibujo('otto'), 0.36, 0.45), -7.02, 1.36, 10, -0.05, PI / 2, 0.06),
  d_tiko: () => en(hoja(dibujo('tiko'), 0.36, 0.45), -18.75, 0.9, 0.86, -PI / 2, 0.5),
  h_cuchara: (m) => {
    const P = new Piezas();
    P.cil(0, 0, 0, 0.011, 0.3, T.tablas, '#a87a48', { n: 10 });
    P.esf(0, 0.33, 0, 0.036, T.tablas, '#a87a48', { s: [1, 1.35, 0.35] });
    return en(P.malla(m), 9, 0.965, -10.68, PI / 2, 0.5);
  },
  h_cuerda: (m) => {
    const P = new Piezas();
    for (let i = 0; i < 6; i++) P.toro(0, 0.004 + i * 0.004, 0, 0.062 + (i % 3) * 0.006, 0.0022, T.metal, '#e0c070', { rx: PI / 2 });
    P.caja(0.07, 0.01, 0, 0.012, 0.02, 0.06, T.tela, '#c8281c', { r: 0 });
    return en(P.malla(m), 9.7, 0.955, -10.7);
  },
  h_cascabel: (m) => {
    const P = new Piezas();
    P.esf(0, 0.05, 0, 0.05, T.metal, '#e8b030', { n: 22, n2: 16 });
    P.toro(0, 0.05, 0, 0.05, 0.005, T.metal, '#a87818', { rx: PI / 2 });
    P.toro(0, 0.108, 0, 0.012, 0.004, T.metal, '#e8b030');
    P.caja(0, 0.1, 0, 0.13, 0.03, 0.008, T.tela, '#5a8ac8', { rz: 0.2, r: 0 });
    return en(P.malla(m), 10.4, 0.955, -10.7, 0, 0.3);
  },
  h_oregano: (m) => {
    const P = new Piezas();
    P.cil(0, 0, 0, 0.045, 0.1, T.liso, '#5a7a3a', { n: 20 });
    P.cil(0, 0.02, 0, 0.0465, 0.055, T.liso, '#efe6cc', { n: 20 });
    P.cil(0, 0.1, 0, 0.047, 0.03, T.liso, '#c8281c', { n: 20 });
    return en(P.malla(m), 11.1, 0.955, -10.7);
  },
  p_bruno: (m) => caballete(m, 'bruno', -1.35, -12.1, 0.1),
  p_tima: (m) => caballete(m, 'tima', 2.6, -12.1, -0.05),
  p_otto: (m) => caballete(m, 'otto', 0.4, -13.5, 0.05),
  p_tiko: (m) => caballete(m, 'tiko', -12.1, -3.9, 1.2),
  cabeza: (m) => cabeza(m, -10.9, 1.02, -10.6, PI + 0.3),
  cabeza2: (m) => cabeza(m, 9.3, 0.95, -10.65, PI - 0.2),
  piston: (m) => {
    const P = new Piezas();
    P.cil(0, 0, 0, 0.055, 0.42, T.metal, '#7a7e84');
    P.cil(0, 0.42, 0, 0.026, 0.26, T.metal, '#c8ccd0');
    P.cil(0, 0.66, 0, 0.05, 0.05, T.metal, '#8a3a1a');
    P.toro(0, 0.42, 0, 0.056, 0.012, T.goma, '#111', { rx: PI / 2 });
    return en(P.malla(m), 10.9, 1.01, -10.6, 0, 0.3, PI / 2);
  },
  c1: (m) => cinta(m, -15.3, 0.93, 3.9),
  c2: (m) => cinta(m, 18.9, 1.72, -13.9, 1),
  c3: (m) => cinta(m, 12.2, 0.97, 2.95),
  t1: (m) => cinta(m, -10.4, 1.02, -10.7),
  t2: (m) => cinta(m, -18.6, 0.84, 0.75, 1.1),
  t3: (m) => cinta(m, 13.6, 0.97, 8.45),
  tiras: (m) => {
    // los trozos cortados, todos iguales
    const P = new Piezas(),
      R = seededRng(4);
    for (let i = 0; i < 26; i++)
      P.caja(9.2 + R() * 1.8, 0.955 + i * 0.0006, -10.72 + R() * 0.34, 0.09, 0.001, 0.012, T.liso, '#3a1a10', { ry: R() * 6, r: 0 });
    for (let i = 0; i < 40; i++)
      P.caja(9.1 + R() * 2, 0.004 + i * 0.0004, -11.9 + R() * 0.9, 0.1, 0.001, 0.014, T.liso, '#3a1a10', { ry: R() * 6, r: 0 });
    return P.malla(m);
  },
  cintas: (m) => {
    const g = new THREE.Group(),
      P = new Piezas();
    for (const a of [-1, 1]) {
      P.caja(a * 0.24, 0, 0, 0.02, 0.2, 0.36, T.carton ?? T.tablas, '#8a6a44', { r: 0 });
      P.caja(0, 0, a * 0.17, 0.5, 0.2, 0.02, T.carton ?? T.tablas, '#8a6a44', { r: 0 });
    }
    P.caja(0, 0, 0, 0.48, 0.02, 0.34, T.tablas, '#7a5a38', { r: 0 });
    g.add(P.malla(m));
    for (let i = 0; i < 7; i++)
      g.add(cinta(m, -0.12 + (i % 2) * 0.22, 0.03 + Math.floor(i / 2) * 0.034, ((i % 3) - 1) * 0.07, (i * 1.3) % 1));
    return en(g, 10, 0.95, -10.65);
  },
  pant1: (m) => terminal(m, -1.35, 0.86, 15.15, PI),
  pant2: (m) => terminal(m, 1.05, 1.0, 8.05, PI),
  pant3: (m) => terminal(m, 5.4, 1.12, -14.95, 0),
  muro: (m) => muro(m),
};
function cabeza(m, x, y, z, ry) {
  // una cabeza de toro sin funda: hierro, dos cuernos y un ojo puesto
  const P = new Piezas();
  P.esf(0, 0.2, 0, 0.19, T.metal, '#6a6e74', { s: [1, 1, 0.95] });
  P.esf(0, 0.13, 0.16, 0.12, T.tela, '#7a4028', { s: [1.15, 0.8, 0.9] });
  for (const a of [-1, 1]) {
    P.esf(a * 0.08, 0.25, 0.15, 0.045, T.liso, a > 0 ? '#f0e8d8' : '#0a0606');
    if (a > 0) P.esf(a * 0.08, 0.25, 0.19, 0.02, T.liso, '#2a1408');
    P.cil(a * 0.2, 0.27, 0, 0.035, 0.2, T.liso, '#d8ccae', { r2: 0.008, rz: -a * 0.9 });
  }
  return en(P.malla(m), x, y, z, 0, ry);
}
// ---------- lo que solo hay ese año ----------
const ANO = {
  // 1987: globos, guirnaldas y mesas puestas
  1(m, g) {
    const R = seededRng(87),
      P = new Piezas(),
      col = ['#d8322a', '#f0b82a', '#2a78c8', '#3aa05a', '#e87aa0'];
    for (const [x, z] of [
      [-6.6, -6.6],
      [-6.6, -1.6],
      [-1.8, -7],
      [-1.8, -2.2],
      [3.2, -6.4],
      [3.4, -1.8],
      [8.4, -7.2],
    ]) {
      // un ramo de globos en cada mesa y un gorro de cartón por silla
      const bx = x - 0.45,
        bz = z - 0.35;
      for (let i = 0; i < 3; i++) {
        const a = i * 2.1 + R() * 0.8,
          y = 1.95 + R() * 0.35;
        P.esf(bx + sin(a) * 0.2, y, bz + cos(a) * 0.2, 0.17, T.liso, col[Math.floor(R() * 5)], { s: [1, 1.18, 1], n: 18, n2: 14 });
        P.cil(bx + sin(a) * 0.1, 0.8, bz + cos(a) * 0.1, 0.004, y - 0.98, T.liso, '#e8e0d0', { n: 4 });
      }
      for (let i = 0; i < 3; i++)
        P.cil(x + sin(i * 2 + 1) * 0.55, 0.8, z + cos(i * 2 + 1) * 0.55, 0.085, 0.2, T.liso, col[(i + Math.floor(R() * 5)) % 5], {
          r2: 0.004,
          n: 16,
        });
    }
    // banderines de pared a pared
    for (const z of [-6.2, -3.2, -0.2])
      for (let i = 0; i < 40; i++) {
        const u = i / 39,
          x = -9.6 + u * 21.2,
          y = 3.02 - 0.42 * sin(((u * 4) % 1) * PI);
        P.cil(x, y - 0.24, z, 0.004, 0.24, T.liso, col[i % 5], { r2: 0.12, n: 3, ry: PI / 6, s: [1, 1, 0.16] });
      }
    g.add(P.malla(m));
    const t = lienzo(1024, 200, (q) => {
      q.fillStyle = '#f6ecd0';
      q.fillRect(0, 0, 1024, 200);
      q.fillStyle = '#c8281c';
      q.font = 'bold 104px Georgia, serif';
      q.textAlign = 'center';
      q.fillText('¡BIENVENIDOS!', 512, 138, 960);
    });
    g.add(en(hoja(t, 4.9, 0.96), 1, 2.78, -9.7));
  },
  // 1989: el magnetófono con la voz de Nela, en el banco
  2(m, g) {
    const P = new Piezas();
    // el magnetófono
    P.caja(10.15, 0.95, -10.75, 0.5, 0.14, 0.34, T.liso, '#3a3632');
    for (const a of [-1, 1]) P.cil(10.15 + a * 0.12, 1.09, -10.78, 0.095, 0.02, T.liso, a > 0 ? '#8a2018' : '#b8b0a0', { n: 24 });
    g.add(P.malla(m));
  },
  // 1991: una mesa puesta para una persona que no viene, y días contados en la pared
  3(m, g) {
    const P = new Piezas(),
      R = seededRng(91);
    P.cil(3.4, 0.8, -1.55, 0.17, 0.02, T.liso, '#e8e2d2', { n: 28 });
    P.cil(3.4, 0.82, -1.55, 0.13, 0.018, T.tela, '#4a3a20', { n: 24 });
    P.cil(3.05, 0.8, -1.7, 0.045, 0.12, T.liso, '#c8281c', { n: 16 });
    P.cil(3.72, 0.8, -1.72, 0.085, 0.2, T.liso, '#f0b82a', { r2: 0.004, n: 16 });
    P.caja(3.4, 0.42, -0.72, 0.42, 0.05, 0.42, T.tablas, '#a8382a');
    P.caja(3.4, 0.47, -0.53, 0.42, 0.5, 0.05, T.tablas, '#a8382a');
    for (const a of [-1, 1]) for (const b of [-1, 1]) P.cil(3.4 + a * 0.17, 0, -0.72 + b * 0.17, 0.02, 0.42, T.metal, '#555');
    // cartas sin abrir bajo la puerta
    for (let i = 0; i < 34; i++)
      P.caja(18.2 + R() * 1.4, 0.003 + i * 0.002, -18.8 + R() * 1.7, 0.22, 0.003, 0.12, T.liso, i % 5 ? '#d8d0ba' : '#c8a0a0', {
        ry: R() * 6,
        r: 0,
      });
    g.add(P.malla(m));
    const t = lienzo(1024, 420, (q) => {
      q.strokeStyle = 'rgba(225,218,200,.85)';
      q.lineWidth = 3;
      for (let i = 0; i < 420; i++) {
        const c = i % 60,
          f = Math.floor(i / 60),
          x = 14 + c * 16.6 + Math.floor(c / 5) * 1.5,
          y = 20 + f * 57;
        q.beginPath();
        if (i % 5 === 4) {
          q.moveTo(x - 64, y + 38);
          q.lineTo(x - 6, y + 4);
        } else {
          q.moveTo(x + R() * 3, y + R() * 5);
          q.lineTo(x + R() * 3, y + 40 + R() * 5);
        }
        q.stroke();
      }
    });
    g.add(en(hoja(t, 3.4, 1.4, { transparent: true, depthWrite: false }), -9.4, 1.5, -16.17, 0, PI));
  },
  // 2017: cables del instalador
  5(m, g) {
    const P = new Piezas();
    for (let i = 0; i < 60; i++) P.esf(-1.35 + i * 0.045, 0.02, 14.4 - sin(i * 0.4) * 0.12, 0.018, T.goma, '#111', { n: 6, n2: 4 });
    P.caja(1.9, 0, 12, 0.5, 0.26, 0.3, T.liso, '#c8501c');
    P.caja(1.9, 0.26, 12, 0.24, 0.05, 0.04, T.metal, '#444');
    g.add(P.malla(m));
  },
};
// la puerta de atrás, tapiada por el lado de dentro
function muro(m) {
  const P = new Piezas(),
    R = seededRng(93);
  for (let f = 0; f < 11; f++)
    for (let c = 0; c < 5; c++) {
      const z = -18.62 + c * 0.31 + (f % 2 ? 0.14 : 0);
      P.caja(19.62 + R() * 0.03, f * 0.215, z, 0.12, 0.195, 0.285, T.ladrillo, ['#7a4636', '#6a3a2c', '#84503c'][Math.floor(R() * 3)], {
        ry: (R() - 0.5) * 0.06,
        r: 0.01,
      });
      P.caja(19.59, f * 0.215 + 0.19, z, 0.1, 0.035, 0.31, T.hormigon, '#8a8680', { r: 0 });
    }
  return P.malla(m);
}
export class Utileria {
  constructor(E, cap, T0) {
    this.E = E;
    this.g = new THREE.Group();
    E.s.add(this.g);
    ANO[cap]?.(E.mat, this.g);
    if (cap < 5) {
      // la silla del taller, todavía sin nadie sentado; a partir de 1989, con la manta de quien duerme en ella
      const P = new Piezas();
      P.caja(11.1, 0, -15.1, 0.7, 0.45, 0.6, T.tablas, '#4a3626');
      P.caja(11.1, 0.45, -15.38, 0.7, 0.75, 0.08, T.tablas, '#4a3626');
      if (cap > 1) {
        P.caja(11.1, 0.45, -15.05, 0.62, 0.08, 0.52, T.tela, '#5a6a58');
        P.caja(11.28, 0.12, -14.76, 0.3, 0.4, 0.03, T.tela, '#4e5e4c', { rx: 0.08 });
      }
      this.g.add(P.malla(E.mat));
    }
    // los papeles que se pueden leer, en el suelo
    const t = lienzo(128, 170, (q) => {
      q.fillStyle = '#efe6cc';
      q.fillRect(0, 0, 128, 170);
      q.strokeStyle = '#4a4038';
      q.lineWidth = 3;
      for (let i = 0; i < 10; i++) {
        q.beginPath();
        q.moveTo(14, 24 + i * 14);
        q.lineTo(i % 4 === 3 ? 70 : 112, 24 + i * 14 + sin(i * 9) * 2);
        q.stroke();
      }
    });
    this.pa = T0.notas.map((n, i) => {
      const m = en(
        hoja(t, 0.24, 0.32, { emissive: '#fff0cc', emissiveMap: t, emissiveIntensity: 0.16 }),
        n.x,
        0.014,
        n.z,
        -PI / 2,
        i * 2.3 + 0.4,
      );
      this.g.add(m);
      return m;
    });
    this.o = {};
    this.ve(T0);
  }
  ve(T0) {
    for (const k of T0.ob)
      if (!this.o[k] && OBJETO[k]) {
        const m = (this.o[k] = OBJETO[k](this.E.mat));
        m.traverse((q) => q.isMesh && !q.material.transparent && (q.castShadow = q.receiveShadow = true));
        this.g.add(m);
      }
    for (const k in this.o) this.o[k].visible = T0.ob.has(k);
    T0.notas.forEach((n, i) => (this.pa[i].visible = !n.leida));
  }
}
