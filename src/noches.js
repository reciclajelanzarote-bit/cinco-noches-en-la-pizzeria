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
// ---- El fondo del pasillo es lo que más miras: cada noche hay algo distinto, y cambia con las horas ----
// luz que se suma sobre lo pintado: un charco en el suelo, un halo en la pared
function halo(color, w, h, x, y, z, suelo, fuerza = 1) {
  const t = new THREE.CanvasTexture(
    lienzo(128, 128, (g) => {
      const r = g.createRadialGradient(64, 64, 2, 64, 64, 63);
      for (let i = 0; i <= 12; i++) {
        const c = Math.round(255 * Math.max(0, Math.exp(-5.5 * (i / 12) ** 2) - 0.004) ** 0.5); // suave hasta el borde
        r.addColorStop(i / 12, `rgb(${c},${c},${c})`);
      }
      g.fillStyle = r;
      g.fillRect(0, 0, 128, 128);
    }),
  );
  t.colorSpace = THREE.SRGBColorSpace;
  const m = pieza(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(color).multiplyScalar(0.34), transparent: true, opacity: fuerza, blending: THREE.AdditiveBlending, depthWrite: false }), x, y, z, suelo ? -Math.PI / 2 : 0);
  m.userData.f = fuerza;
  return m;
}
// las cosas del fondo no reciben la luz de la mesa: llevan la suya
const LUCE = (color, k = 0.25, mas = {}) => MAT(color, { emissive: color, emissiveIntensity: k * 0.16, ...mas });
const caja = (w, h, d, mat, x, y, z, ry = 0, rz = 0) => pieza(new THREE.BoxGeometry(w, h, d), mat, x, y, z, 0, ry, rz);
const palo = (r, h, mat, x, y, z, rx = 0, rz = 0) => pieza(new THREE.CylinderGeometry(r, r, h, 12), mat, x, y, z, rx, 0, rz);
function silla(mat, x, z, ry, k = 0.62) {
  const g = new THREE.Group();
  g.add(caja(0.42, 0.04, 0.42, mat, 0, 0.45, 0), caja(0.42, 0.14, 0.03, mat, 0, 0.88, -0.2), caja(0.42, 0.08, 0.03, mat, 0, 0.68, -0.2));
  for (const a of [-0.19, 0.19]) g.add(caja(0.035, 0.45, 0.035, mat, a, 0.225, 0.19), caja(0.035, 0.94, 0.035, mat, a, 0.47, -0.2));
  g.position.set(x, 0, z);
  g.rotation.y = ry;
  g.scale.setScalar(k);
  return g;
}
const gorro = (color, x, y, z, k = 1) => {
  const g = new THREE.Group();
  g.add(pieza(new THREE.ConeGeometry(0.085 * k, 0.25 * k, 20), LUCE(color, 0.35, { roughness: 0.8 }), 0, 0.125 * k, 0), pieza(new THREE.SphereGeometry(0.025 * k, 10, 8), LUCE('#f2e6c4', 0.4), 0, 0.26 * k, 0));
  g.position.set(x, y, z);
  return g;
};
const PASILLO = {
  // 1: alguien se ha dejado la luz del almacén encendida, y el carro de limpiar. A las tres, la luz ya no está
  1(g, H) {
    const gris = LUCE('#39424a', 0.16),
      am = LUCE('#8a6412', 0.2),
      puerta = caja(0.5, 1.5, 0.02, new THREE.MeshBasicMaterial({ color: '#ffcf86' }), 0.62, 0.78, -9.4),
      luz = [halo('#ffae55', 2.6, 3.2, 0.62, 0.9, -9.2, false, 0.5), halo('#ffae55', 1.5, 5.5, 0.35, 0.02, -7, true, 0.55)],
      cubo = new THREE.Group();
    cubo.add(pieza(new THREE.CylinderGeometry(0.19, 0.15, 0.3, 26), am, 0, 0.27, 0), pieza(new THREE.TorusGeometry(0.19, 0.013, 8, 28), gris, 0, 0.42, 0, Math.PI / 2), caja(0.34, 0.035, 0.26, gris, 0, 0.1, 0), palo(0.05, 0.05, gris, -0.15, 0.06, 0.1, Math.PI / 2), palo(0.05, 0.05, gris, 0.15, 0.06, 0.1, Math.PI / 2), palo(0.014, 1.35, LUCE('#6e5a38', 0.2), 0.1, 0.95, -0.05, 0, -0.16), caja(0.2, 0.12, 0.12, LUCE('#8d887b', 0.2), -0.01, 0.47, -0.02));
    cubo.position.set(-0.82, 0, -4.9);
    cubo.rotation.y = 0.5;
    const aviso = new THREE.Group(); // el caballete de suelo mojado
    for (const s of [-1, 1]) aviso.add(pieza(new THREE.BoxGeometry(0.28, 0.6, 0.015), am, 0, 0.29, s * 0.09, s * -0.3));
    aviso.position.set(0.7, 0, -5.3);
    aviso.rotation.y = -0.5;
    aviso.scale.setScalar(0.85);
    g.add(puerta, ...luz, cubo, aviso);
    return (t, quieto) => {
      const v = H() < 3 ? 1 : 0;
      puerta.visible = !!v;
      luz.forEach((l) => (l.material.opacity = l.userData.f * v * (quieto ? 1 : 0.94 + 0.06 * Math.sin(t * 13))));
      aviso.rotation.x = H() >= 4 ? -Math.PI / 2 + 0.3 : 0; // y el caballete, en el suelo
    };
  },
  // 2: huellas mojadas que vienen hacia ti. Cada hora hay más
  2(g, H) {
    const P = [];
    const tex = new THREE.CanvasTexture(
      lienzo(64, 128, (c) => {
        c.fillStyle = '#fff';
        c.filter = 'blur(2px)';
        c.beginPath();
        c.ellipse(32, 84, 15, 30, 0, 0, 7);
        c.ellipse(32, 46, 21, 20, 0, 0, 7);
        c.fill();
        for (const [x, y] of [[14, 20], [32, 13], [50, 20]]) (c.beginPath(), c.ellipse(x, y, 8, 11, 0, 0, 7), c.fill());
      }),
    );
    for (let i = 0; i < 16; i++) {
      const s = i % 2 ? 1 : -1,
        m = pieza(new THREE.PlaneGeometry(0.2, 0.4), new THREE.MeshBasicMaterial({ map: tex, color: '#8fd0d8', transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }), s * 0.15 + 0.16 * Math.sin(i * 0.5), 0.012, -10 + i * 0.44, -Math.PI / 2, 0, Math.PI + s * 0.12);
      P.push(m);
      g.add(m);
    }
    const luz = halo('#8fe8ff', 2.4, 3.4, 0, 0.02, -7.2, true, 0.5);
    g.add(luz);
    return (t, quieto) => {
      const q = quieto ? 0.8 : Math.sin(t * 1.7) > 0.86 ? Math.abs(Math.sin(t * 29)) : 1;
      luz.material.opacity = 0.5 * q;
      const n = 5 + H() * 2.2;
      P.forEach((m, i) => ((m.visible = i < n), (m.material.opacity = 0.16 + 0.34 * q * (i / 16))));
    };
  },
  // 3: un perchero con un abrigo y una gorra. De lejos parece otra cosa. Cada hora está un poco más cerca
  3(g, H) {
    const p = new THREE.Group(),
      mad = LUCE('#4a3423', 0.1),
      tela = LUCE('#26303a', 0.14, { roughness: 0.95, side: THREE.DoubleSide });
    const abrigo = new THREE.Mesh(new THREE.LatheGeometry([[0.05, 1.62], [0.13, 1.57], [0.25, 1.46], [0.24, 1.1], [0.27, 0.75], [0.33, 0.42]].map(([r, y]) => new THREE.Vector2(r, y)), 30), tela),
      a = abrigo.geometry.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const an = Math.atan2(a.getZ(i), a.getX(i)),
        k = 1 + 0.09 * Math.sin(an * 9 + 1) * Math.max(0, (1.5 - a.getY(i)) / 1.1);
      a.setXYZ(i, a.getX(i) * k, a.getY(i) + 0.03 * Math.sin(an * 3), a.getZ(i) * k * 0.62);
    }
    abrigo.geometry.computeVertexNormals();
    p.add(palo(0.025, 1.85, mad, 0, 0.92, 0), abrigo);
    for (const s of [-1, 1]) p.add(pieza(new THREE.CapsuleGeometry(0.075, 0.55, 6, 14), tela, s * 0.3, 1.12, 0.02, 0, 0, s * 0.1)); // mangas
    for (let i = 0; i < 3; i++) p.add(palo(0.018, 0.34, mad, 0.13 * Math.cos(i * 2.1), 0.05, 0.13 * Math.sin(i * 2.1), Math.sin(i * 2.1) * 1.2, -Math.cos(i * 2.1) * 1.2));
    const go = pieza(new THREE.SphereGeometry(0.15, 24, 14, 0, 6.3, 0, 1.6), tela, 0, 1.76, 0);
    go.scale.y = 0.75;
    p.add(go, pieza(new THREE.CylinderGeometry(0.16, 0.17, 0.02, 24), tela, 0, 1.76, 0.07));
    const luz = [halo('#9fd6c8', 1.9, 2.8, 0, 1.15, -10.4, false, 0.55), halo('#9fd6c8', 1.7, 4.6, 0, 0.02, -8.4, true, 0.4)];
    g.add(p, ...luz);
    return () => {
      p.position.set(0.3, 0, -8.6 + 0.55 * H());
      p.rotation.y = 0.12 * H();
    };
  },
  // 4: una mesa de cumpleaños puesta para cinco. Cada hora se apaga una vela
  4(g, H) {
    const m = new THREE.Group(),
      mantel = LUCE('#6e2422', 0.2, { roughness: 0.9 }),
      cera = LUCE('#f3ead2', 0.4),
      V = [];
    m.add(caja(1.25, 0.05, 0.6, mantel, 0, 0.7, 0), caja(1.25, 0.26, 0.02, mantel, 0, 0.58, 0.3));
    for (const x of [-0.56, 0.56]) m.add(palo(0.025, 0.7, LUCE('#6d6a66', 0.15), x, 0.35, 0.2), palo(0.025, 0.7, LUCE('#6d6a66', 0.15), x, 0.35, -0.2));
    m.add(pieza(new THREE.CylinderGeometry(0.19, 0.2, 0.15, 30), LUCE('#e9b7a6', 0.3), 0, 0.8, 0), pieza(new THREE.TorusGeometry(0.19, 0.02, 10, 30), LUCE('#fff2dc', 0.4), 0, 0.87, 0, Math.PI / 2));
    for (let i = 0; i < 5; i++) {
      const a = -1.2 + i * 0.6,
        x = 0.14 * Math.sin(a),
        z = 0.1 * Math.cos(a),
        f = pieza(new THREE.SphereGeometry(0.017, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd88a' }), x, 0.995, z);
      f.scale.y = 1.9;
      m.add(palo(0.009, 0.09, cera, x, 0.92, z), f, pieza(new THREE.CylinderGeometry(0.075, 0.075, 0.008, 20), cera, -0.5 + i * 0.25, 0.73, 0.2));
      V.push(f);
      m.add(gorro(['#d9a13a', '#3f8a86', '#7a5a9a', '#c8553a', '#4d78b8'][i], -0.5 + i * 0.25, 0.73, -0.17, 0.8));
    }
    m.position.set(-0.42, 0, -5.2);
    m.rotation.y = 0.12;
    const luz = [halo('#ff9a3c', 2.2, 1.9, -0.42, 1.0, -5.05, false, 0.55), halo('#ff9a3c', 2.6, 3, -0.42, 0.02, -5.1, true, 0.35)];
    g.add(m, ...luz);
    return (t, quieto) => {
      const n = Math.max(0, 5 - H());
      V.forEach((f, i) => ((f.visible = i < n), (f.scale.y = 1.9 + (quieto ? 0 : 0.35 * Math.sin(t * 11 + i * 2)))));
      luz.forEach((l) => (l.material.opacity = l.userData.f * (n / 5) * (quieto ? 1 : 0.9 + 0.1 * Math.sin(t * 9) * Math.sin(t * 5.3))));
    };
  },
  // 5: se ha ido la luz buena: gira la de emergencia, roja, y del techo cuelgan los cables
  5(g, H) {
    const roja = pieza(new THREE.SphereGeometry(0.09, 18, 12), new THREE.MeshBasicMaterial({ color: '#ff3020' }), -0.95, 2.05, -6.2),
      luz = [halo('#ff2a18', 2.4, 2.4, -0.95, 1.95, -6.1, false, 0.7), halo('#ff2a18', 1.6, 3.4, 0, 1.2, -7.5, false, 0.35), halo('#ff2a18', 2.8, 4.5, 0, 0.02, -6, true, 0.45)],
      C = [];
    for (let i = 0; i < 5; i++) {
      const la = 0.5 + 0.28 * ((i * 7) % 4),
        c = new THREE.Group(),
        P = [0, 1, 2, 3, 4].map((k) => new THREE.Vector3(0.05 * Math.sin(k * 2 + i), -la * (k / 4), 0.03 * Math.cos(k + i)));
      c.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 24, 0.012, 7), LUCE(i % 2 ? '#1b1d22' : '#5c1f1a', 0.12)), pieza(new THREE.SphereGeometry(0.016, 8, 6), LUCE('#c98a4a', 0.5), P[4].x, P[4].y, P[4].z));
      c.position.set(-0.1 + i * 0.2, 2.45, -5.2 - 0.5 * (i % 3));
      C.push(c);
      g.add(c);
    }
    g.add(roja, ...luz);
    return (t, quieto) => {
      const w = quieto ? 0.6 : Math.max(0, Math.sin(t * 2.6)) ** 2,
        x = quieto ? 0 : Math.sin(t * 2.6);
      roja.material.color.setRGB(0.35 + 0.65 * w, 0.04 + 0.12 * w, 0.03 + 0.08 * w);
      luz[0].material.opacity = 0.15 + 0.6 * w;
      luz[1].position.x = luz[2].position.x = -0.9 * x;
      luz[1].material.opacity = 0.1 + 0.3 * w;
      luz[2].material.opacity = 0.12 + 0.35 * w;
      if (!quieto) C.forEach((c, i) => (c.rotation.z = 0.07 * Math.sin(t * 0.9 + i)));
    };
  },
  // 6: cinco sillas de niño puestas de cara a ti, con su gorro. Una está vacía. Cada hora se acercan
  6(g, H) {
    const S = [],
      mad = LUCE('#7c5a3a', 0.2);
    for (let i = 0; i < 5; i++) {
      const s = new THREE.Group(),
        ch = silla(mad, 0, 0, 0);
      s.add(ch);
      if (i !== 2) s.add(gorro(['#d9a13a', '#3f8a86', '', '#7a5a9a', '#c8553a'][i], 0, 0.3, 0.02, 1.15));
      s.userData.x = -0.96 + i * 0.48;
      S.push(s);
      g.add(s);
    }
    const luz = [halo('#ffe2b0', 3.1, 1.9, 0, 0.02, -6.4, true, 0.55), halo('#ffe2b0', 2.3, 3.4, 0, 1.5, -6.9, false, 0.2)];
    g.add(...luz);
    return () => {
      const z = -6.9 + 0.33 * H();
      S.forEach((s, i) => (s.position.set(s.userData.x, 0, z + (i === 2 ? 0.28 : 0) - 0.05 * Math.abs(i - 2)), (s.rotation.y = -0.16 * (i - 2))));
      luz[0].position.z = z + 0.1;
      luz[1].position.z = z - 0.4;
    };
  },
};
function atrezo(world, n, G) {
  const L = [];
  if (PASILLO[n]) {
    const g = new THREE.Group();
    g.userData.vive = PASILLO[n](g, () => world.hora || 0);
    L.push(g);
  }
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
