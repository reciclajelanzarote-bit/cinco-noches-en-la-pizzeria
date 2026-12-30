// Los carteles de las paredes: anuncios de la pizzería que alguien ha ido tachando, rasgando y rellenando a mano
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const W = 384,
  H = 512,
  PI = Math.PI;
const azar = (n) => {
  const x = Math.sin(n * 91.7 + 3.1) * 43758.5;
  return x - Math.floor(x);
};
function papel(g, c, s) {
  g.fillStyle = c;
  g.fillRect(0, 0, W, H);
  // humedad que baja, dobleces y polvo
  for (let i = 0; i < 26; i++) {
    const x = azar(s + i) * W,
      y = azar(s + i * 2.3) * H,
      r = 30 + azar(s + i * 5.1) * 110,
      q = g.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, 'rgba(40,22,8,.2)');
    q.addColorStop(0.8, 'rgba(40,22,8,.12)');
    q.addColorStop(1, 'rgba(40,22,8,0)');
    g.fillStyle = q;
    g.fillRect(0, 0, W, H);
  }
  g.fillStyle = 'rgba(0,0,0,.18)';
  g.fillRect(0, H / 2 - 1, W, 3);
  g.fillRect(W / 2 - 1, 0, 2, H);
}
const txt = (g, t, y, f, c = '#1c1210', x = W / 2) => {
  g.font = f;
  g.textAlign = 'center';
  g.fillStyle = c;
  g.fillText(t, x, y, W - 40);
};
const raya = (g, x, y, l, a, c, w) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 6, y + Math.sin(a) * l * 0.5 - 5, x + Math.cos(a) * l, y + Math.sin(a) * l);
  g.stroke();
};
function cara(g, x, y, r, tacha) {
  // foto de carné: hombros, cuello y cabeza, sin facciones claras
  g.fillStyle = '#2b2622';
  g.beginPath();
  g.ellipse(x, y + r * 2.1, r * 1.7, r * 1.1, 0, PI, 0);
  g.fill();
  g.fillStyle = '#8f8272';
  g.fillRect(x - r * 0.3, y + r * 0.6, r * 0.6, r * 0.7);
  g.beginPath();
  g.ellipse(x, y, r * 0.78, r, 0, 0, 7);
  g.fill();
  g.fillStyle = '#231c18';
  g.beginPath();
  g.ellipse(x, y - r * 0.55, r * 0.86, r * 0.6, 0, PI, 0);
  g.fill();
  for (const a of [-1, 1]) {
    g.fillStyle = 'rgba(20,12,10,.75)';
    g.beginPath();
    g.ellipse(x + a * r * 0.32, y - r * 0.05, r * 0.16, r * 0.1, 0, 0, 7);
    g.fill();
  }
  raya(g, x - r * 0.2, y + r * 0.48, r * 0.4, 0, 'rgba(50,20,16,.8)', 3);
  if (tacha)
    for (let i = 0; i < 9; i++) raya(g, x - r * 0.62, y - r * 0.2 + i * r * 0.05, r * 1.2, (azar(i + r) - 0.5) * 0.5, '#0c0807', 5);
}
const DIBUJA = [
  (g) => {
    papel(g, '#c9bb98', 1);
    txt(g, 'DESAPARECIDO', 62, '700 50px Barlow, sans-serif', '#8c140e');
    g.fillStyle = '#a8997c';
    g.fillRect(82, 86, 220, 250);
    cara(g, 192, 188, 62, true);
    txt(g, 'Vigilante de noche', 376, '600 27px Barlow, sans-serif');
    txt(g, 'Entró a las 12. No fichó la salida.', 410, '500 22px Barlow, sans-serif');
    txt(g, 'SIGUE DENTRO', 474, '700 44px "Comic Sans MS", cursive', '#7a0c08');
  },
  (g) => {
    papel(g, '#5a1512', 2);
    // el oso de la casa, de frente, con la cara arañada
    g.fillStyle = '#d8b46a';
    txt(g, '¡TE ESPERAMOS!', 62, '700 44px Barlow, sans-serif', '#e6c880');
    g.fillStyle = '#1a0a08';
    for (const a of [-1, 1]) {
      g.beginPath();
      g.arc(192 + a * 86, 160, 40, 0, 7);
      g.fill();
    }
    g.beginPath();
    g.ellipse(192, 250, 124, 132, 0, 0, 7);
    g.fill();
    for (const a of [-1, 1]) {
      g.fillStyle = '#ffd8a0';
      g.beginPath();
      g.arc(192 + a * 48, 226, 13, 0, 7);
      g.fill();
      g.fillStyle = '#d02010';
      g.beginPath();
      g.arc(192 + a * 48, 226, 6, 0, 7);
      g.fill();
    }
    g.fillStyle = '#d8c8a0';
    for (let i = -5; i <= 5; i++) {
      const y = 316 - Math.abs(i) * 5;
      g.beginPath();
      g.moveTo(192 + i * 16 - 7, y);
      g.lineTo(192 + i * 16 + 7, y);
      g.lineTo(192 + i * 16, y + 26);
      g.fill();
    }
    for (let i = 0; i < 4; i++) raya(g, 120 + i * 34, 128 + i * 6, 250, 1.25, '#cbb894', 8 - i);
    txt(g, 'Todas las noches', 452, '600 32px Barlow, sans-serif', '#e6c880');
  },
  (g) => {
    papel(g, '#d2cbb4', 3);
    g.fillStyle = '#20303a';
    g.fillRect(0, 0, W, 76);
    txt(g, 'NORMAS DEL TURNO', 52, '700 38px Barlow, sans-serif', '#e8e2cc');
    ['1. No corra.', '2. No hable alto.', '3. No los mire a los ojos.', '4. No abra si llaman.', '5. No'].forEach((t, i) => {
      g.textAlign = 'left';
      g.font = '600 30px Barlow, sans-serif';
      g.fillStyle = '#1c1816';
      g.fillText(t, 34, 136 + i * 54, 320);
    });
    raya(g, 90, 344, 250, 0.42, '#5a0806', 16);
    raya(g, 104, 340, 230, 0.55, '#5a0806', 10);
    txt(g, 'NO SIRVE', 480, '700 46px "Comic Sans MS", cursive', '#7a0c08');
  },
  (g) => {
    papel(g, '#b9a988', 4);
    txt(g, 'EMPLEADOS DEL MES', 54, '700 36px Barlow, sans-serif');
    [
      [104, 134, 2018],
      [280, 134, 2019],
      [104, 326, 2021],
      [280, 326, 2024],
    ].forEach(([x, y, n], i) => {
      g.fillStyle = '#978868';
      g.fillRect(x - 74, y - 58, 148, 156);
      cara(g, x, y, 38, i < 3);
      txt(g, String(n), y + 124, '600 24px Barlow, sans-serif', '#1c1210', x);
    });
    g.strokeStyle = '#8c140e';
    g.lineWidth = 7;
    g.beginPath();
    g.ellipse(280, 340, 92, 96, 0.1, 0, 6.6);
    g.stroke();
  },
];
// L: [x, y, z, giro, cuál]
export function carteles(L) {
  if (!L.length) return null;
  const c = document.createElement('canvas'),
    n = DIBUJA.length;
  c.width = W * n;
  c.height = H;
  const g = c.getContext('2d');
  DIBUJA.forEach((f, i) => {
    g.save();
    g.translate(i * W, 0);
    g.beginPath();
    g.rect(0, 0, W, H);
    g.clip();
    f(g);
    // una esquina arrancada
    g.globalCompositeOperation = 'destination-out';
    g.beginPath();
    const e = i % 2 ? W : 0,
      s = i % 2 ? -1 : 1;
    g.moveTo(e, H);
    for (let k = 0; k <= 6; k++) g.lineTo(e + s * (90 - k * 14 + azar(i * 9 + k) * 14), H - k * 13);
    g.lineTo(e, H - 84);
    g.fill();
    g.restore();
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  const P = L.map(([x, y, z, ry, k]) => {
    const o = new THREE.PlaneGeometry(0.96, 1.28),
      u = o.attributes.uv,
      tor = (azar(x * 3 + z) - 0.5) * 0.14;
    for (let j = 0; j < 4; j++) u.setX(j, (k + u.getX(j)) / n);
    return o.rotateZ(tor).rotateY(ry).translate(x, y, z);
  });
  const m = new THREE.Mesh(
    mergeGeometries(P),
    new THREE.MeshStandardMaterial({ map: t, color: '#b8b0a4', roughness: 0.95, alphaTest: 0.5, envMapIntensity: 0.3 }),
  );
  m.receiveShadow = true;
  return m;
}
