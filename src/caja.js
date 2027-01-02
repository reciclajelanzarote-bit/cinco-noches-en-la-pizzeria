// La caja de música de Pingo. Cerrada mientras tenga cuerda; según se le acaba, la tapa sube y él va asomando sobre su plato.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const W = 1.72,
  H = 1.12,
  D = 1.3;
const c01 = (x) => Math.max(0, Math.min(1, x));
export const tapaAbre = (a) => 1.95 * c01(a) ** 1.15; // giro de la tapa
export const pingoSube = (a) => -1.5 + 1.5 * c01(a) ** 1.25 + 0.42 * c01((a - 0.5) * 2); // a qué altura va él, desde el suelo de la caja

function pinta(w, h, f) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
let semilla = 7;
const az = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
const estrella = (g, x, y, r, n = 5, d = 0.45) => {
  g.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = (i * Math.PI) / n - Math.PI / 2,
      q = i % 2 ? r * d : r;
    g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  g.closePath();
};
// laca roja gastada con filete dorado; «dibujo» pinta lo del centro
const lacado = (w, h, dibujo) =>
  pinta(w, h, (g) => {
    const f = g.createLinearGradient(0, 0, 0, h);
    f.addColorStop(0, '#8e1c22');
    f.addColorStop(0.55, '#6c1118');
    f.addColorStop(1, '#3a080c');
    g.fillStyle = f;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) {
      g.fillStyle = `rgba(${az() < 0.5 ? '20,4,4' : '190,70,50'},${az() * 0.06})`;
      const r = 8 + az() * 50;
      g.beginPath();
      g.ellipse(az() * w, az() * h, r, r * 0.4, az() * 3, 0, 7);
      g.fill();
    }
    g.strokeStyle = '#c99a3e';
    for (const [m, l] of [[26, 7], [42, 2.5]]) {
      g.lineWidth = l;
      g.strokeRect(m, m, w - m * 2, h - m * 2);
    }
    g.lineWidth = 4; // volutas en las esquinas
    for (const [x, y, sx, sy] of [[46, 46, 1, 1], [w - 46, 46, -1, 1], [46, h - 46, 1, -1], [w - 46, h - 46, -1, -1]]) {
      g.save();
      g.translate(x, y);
      g.scale(sx, sy);
      g.beginPath();
      for (let t = 0; t < 1; t += 0.02) g.lineTo(22 + 62 * t + 22 * (1 - t) * Math.cos(t * 9), 22 + 22 * (1 - t) * Math.sin(t * 9));
      for (let t = 0; t < 1; t += 0.02) g.moveTo(22, 22), g.lineTo(22 + 22 * (1 - t) * Math.sin(t * 9), 22 + 62 * t + 22 * (1 - t) * Math.cos(t * 9));
      g.stroke();
      g.restore();
    }
    dibujo?.(g, w, h);
    for (let i = 0; i < 90; i++) {
      // arañazos y desconchones
      g.strokeStyle = `rgba(${az() < 0.4 ? '214,180,140' : '18,4,4'},${0.1 + az() * 0.35})`;
      g.lineWidth = 0.6 + az() * 1.6;
      const x = az() * w,
        y = az() * h,
        a = az() * 7;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * 60 * az(), y + Math.sin(a) * 30 * az());
      g.stroke();
    }
    for (let i = 0; i < 46; i++) {
      const x = az() < 0.5 ? az() * 24 : w - az() * 24,
        y = az() * h;
      g.fillStyle = az() < 0.5 ? '#2a1710' : '#5d3a22';
      g.beginPath();
      g.ellipse(x, y, 3 + az() * 11, 2 + az() * 7, az() * 3, 0, 7);
      g.fill();
    }
  });
const medallon = (g, w, h) => {
  const x = w / 2,
    y = h / 2,
    r = h * 0.31,
    f = g.createRadialGradient(x, y - r * 0.3, 4, x, y, r);
  f.addColorStop(0, '#2c5f8e');
  f.addColorStop(1, '#0c1d3c');
  g.fillStyle = f;
  g.beginPath();
  g.ellipse(x, y, r * 1.25, r, 0, 0, 7);
  g.fill();
  g.strokeStyle = '#d9ab4c';
  g.lineWidth = 11;
  g.stroke();
  g.save();
  g.clip();
  g.fillStyle = '#e9f4fa';
  for (let i = 0; i < 26; i++) estrella(g, x + (az() - 0.5) * r * 2.3, y + (az() - 0.6) * r * 1.5, 2 + az() * 5, 4, 0.3), g.fill();
  g.beginPath();
  g.ellipse(x, y + r * 1.02, r * 1.4, r * 0.34, 0, 0, 7);
  g.fill();
  g.fillStyle = '#0b1120'; // un pingüino con pajarita, patinando
  g.beginPath();
  g.ellipse(x, y + r * 0.2, r * 0.33, r * 0.52, 0.06, 0, 7);
  g.ellipse(x + r * 0.03, y - r * 0.42, r * 0.24, r * 0.24, 0, 0, 7);
  g.fill();
  g.fillStyle = '#f1ead8';
  g.beginPath();
  g.ellipse(x + r * 0.06, y + r * 0.26, r * 0.2, r * 0.39, 0.06, 0, 7);
  g.fill();
  g.fillStyle = '#e0912c';
  g.beginPath();
  g.moveTo(x + r * 0.24, y - r * 0.47);
  g.lineTo(x + r * 0.5, y - r * 0.37);
  g.lineTo(x + r * 0.2, y - r * 0.33);
  g.fill();
  g.fillStyle = '#c22b2b';
  estrella(g, x + r * 0.05, y - r * 0.15, r * 0.13, 2, 0.2);
  g.fill();
  g.fillStyle = '#ffd75a';
  g.beginPath();
  g.arc(x + r * 0.1, y - r * 0.46, r * 0.045, 0, 7);
  g.fill();
  g.restore();
};

export function cajaPingo() {
  const g = new THREE.Group(),
    laca = (t) => new THREE.MeshStandardMaterial({ map: t, roughness: 0.34, metalness: 0.05, emissiveMap: t, emissive: '#2a2a2a' }),
    lado = lacado(700, 600, (c, w, h) => {
      c.fillStyle = '#c99a3e';
      estrella(c, w / 2, h / 2, 90);
      c.fill();
    }),
    frente = lacado(1000, 650, medallon),
    arriba = lacado(1000, 756, (c, w, h) => {
      c.fillStyle = '#d9ab4c';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = '150px Righteous, "Arial Black", sans-serif';
      c.fillText('PINGO', w / 2, h / 2);
      estrella(c, w / 2, h * 0.24, 34);
      c.fill();
      estrella(c, w / 2, h * 0.76, 34);
      c.fill();
    }),
    oro = new THREE.MeshStandardMaterial({ color: '#c8933a', metalness: 0.45, roughness: 0.3, emissive: '#3a2408' }),
    raso = new THREE.MeshStandardMaterial({
      side: THREE.DoubleSide,
      roughness: 0.8,
      emissive: '#20202c',
      map: pinta(640, 480, (c, w, h) => {
        c.fillStyle = '#1a2a66';
        c.fillRect(0, 0, w, h);
        for (let y = 0; y <= h; y += 60)
          for (let x = (y / 60) % 2 ? 0 : 40; x <= w; x += 80) {
            const f = c.createRadialGradient(x, y, 2, x, y, 46); // acolchado con botones
            f.addColorStop(0, '#060a1e');
            f.addColorStop(0.25, '#20337a');
            f.addColorStop(1, 'rgba(60,88,170,0)');
            c.fillStyle = f;
            c.fillRect(x - 46, y - 46, 92, 92);
            c.fillStyle = '#c99a3e';
            c.beginPath();
            c.arc(x, y, 4, 0, 7);
            c.fill();
          }
      }),
    }),
    M = (geo, mat, x = 0, y = 0, z = 0) => {
      const o = new THREE.Mesh(geo, mat);
      o.position.set(x, y, z);
      return o;
    },
    caja = (w, h, d, mat, x, y, z, r = 0.02) => M(new RoundedBoxGeometry(w, h, d, 3, r), mat, x, y, z),
    L = [laca(lado), laca(frente), laca(arriba)],
    e = 0.06;
  // cuatro paredes, forro, peana y patas
  g.add(M(new THREE.BoxGeometry(W, H, e), [L[0], L[0], L[0], L[0], L[1], raso], 0, H / 2, D / 2 - e / 2), M(new THREE.BoxGeometry(W, H, e), [L[0], L[0], L[0], L[0], raso, L[0]], 0, H / 2, -D / 2 + e / 2));
  for (const s of [1, -1]) g.add(M(new THREE.BoxGeometry(e, H, D), s > 0 ? [L[0], raso, L[0], L[0], L[0], L[0]] : [raso, L[0], L[0], L[0], L[0], L[0]], s * (W / 2 - e / 2), H / 2, 0));
  g.add(caja(W + 0.14, 0.1, D + 0.14, oro, 0, 0.05, 0, 0.03));
  for (const s of [1, -1]) {
    g.add(caja(W + 0.05, 0.055, 0.1, oro, 0, H, s * (D / 2 - 0.03)), caja(0.1, 0.055, D + 0.05, oro, s * (W / 2 - 0.03), H, 0));
    for (const z of [1, -1]) g.add(caja(0.075, H, 0.075, oro, s * (W / 2 - 0.01), H / 2, z * (D / 2 - 0.01)), M(new THREE.SphereGeometry(0.075, 20, 14), oro, s * (W / 2), 0.02, z * (D / 2)));
  }
  g.add(caja(0.16, 0.2, 0.05, oro, 0, H - 0.1, D / 2 + 0.01));
  // el plato que gira con él encima
  const plato = new THREE.Group();
  plato.add(M(new THREE.CylinderGeometry(0.55, 0.58, 0.07, 48), oro), M(new THREE.CylinderGeometry(0.09, 0.09, 1.2, 20), oro, 0, -0.62));
  g.add(plato);
  // la tapa, abombada, con la bisagra detrás
  const tapa = new THREE.Group(),
    N = 18,
    an = 1.05,
    R = D / 2 / Math.sin(an),
    lomo = new THREE.PlaneGeometry(W, D, 1, N); // se dobla en arco: así el letrero queda derecho
  {
    const p = lomo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const a = (-p.getY(i) / (D / 2)) * an;
      p.setXYZ(i, p.getX(i), Math.cos(a) * R, Math.sin(a) * R);
    }
    lomo.computeVertexNormals();
  }
  const dentro = lomo.clone().scale(0.985, 0.95, 0.95);
  const cen = R * Math.cos(an),
    gorro = (s) => {
      const f = new THREE.Shape();
      for (let i = 0; i <= N; i++) {
        const a = -an + (i / N) * an * 2;
        f.lineTo(Math.sin(a) * R, Math.cos(a) * R);
      }
      const q = M(new THREE.ShapeGeometry(f), L[0], s * (W / 2 - 0.002), 0, 0);
      q.material = new THREE.MeshStandardMaterial({ color: '#6c1118', roughness: 0.4, side: THREE.DoubleSide, emissive: '#1a0305' });
      q.rotation.y = Math.PI / 2;
      return q;
    };
  const cuerpo = new THREE.Group();
  const lam = M(lomo, L[2]),
    fo = M(dentro, raso);
  L[2].side = THREE.FrontSide;
  cuerpo.add(lam, fo, gorro(1), gorro(-1));
  cuerpo.position.set(0, -cen, D / 2);
  for (const s of [1, -1]) cuerpo.add(caja(0.07, 0.07, D + 0.04, oro, s * (W / 2 - 0.02), cen + 0.01, 0));
  cuerpo.add(caja(W + 0.04, 0.07, 0.07, oro, 0, cen + 0.01, D / 2 - 0.01), caja(W, 0.05, 0.06, oro, 0, cen + 0.01, -D / 2 + 0.02));
  tapa.add(cuerpo);
  tapa.position.set(0, H + 0.03, -D / 2);
  g.add(tapa);
  // manivela, a la derecha
  const mani = new THREE.Group();
  const tumba = (o) => ((o.rotation.z = Math.PI / 2), o);
  mani.add(tumba(M(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 20), oro, 0.06)), caja(0.035, 0.34, 0.05, oro, 0.13, 0.15, 0, 0.012), tumba(M(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 14), oro, 0.2, 0.3)), M(new THREE.SphereGeometry(0.055, 20, 14), new THREE.MeshStandardMaterial({ color: '#b3232b', roughness: 0.3, emissive: '#2a0507' }), 0.29, 0.3));
  mani.position.set(W / 2, H * 0.52, 0.1);
  g.add(M(new THREE.TorusGeometry(0.12, 0.022, 12, 40).rotateY(Math.PI / 2), oro, W / 2 + 0.01, H * 0.52, 0.1), mani);
  // la luz de dentro, que se escapa por la rendija
  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 1.7),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { k: { value: 0 } },
      vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 u;uniform float k;void main(){float d=max(0.,1.-length(u*vec2(1.,1.15)));gl_FragColor=vec4(vec3(1.,.62,.26)*d*d*k,1.);}',
    }),
  );
  halo.position.set(0, H + 0.12, -0.35);
  g.add(halo);
  g.userData = { tapa, mani, plato, halo, a: 0, giro: 0 };
  return g;
}

// a: lo abierta que está (0 a 1). vel: lo rápido que gira la manivela. Devuelve el giro del plato, para que él vaya encima
export function cajaMueve(g, a, dt, vel = 0) {
  const u = g.userData;
  u.a += (a - u.a) * Math.min(1, dt * (a < u.a ? 2.6 : 3.4));
  const t = (u.t = (u.t || 0) + dt),
    tiembla = u.a > 0.03 && u.a < 0.97 ? Math.sin(t * 2.3) * 0.012 + Math.max(0, Math.sin(t * 0.9) - 0.93) * 0.5 : 0; // a ratos pega un empujón desde dentro
  u.tapa.rotation.x = -tapaAbre(u.a) - tiembla;
  u.mani.rotation.x += dt * (vel ? 7 * vel : -0.5 * (1 - u.a));
  u.giro += dt * 0.9 * (1 - u.a) ** 1.5;
  u.plato.position.y = Math.max(0.1, pingoSube(u.a));
  u.plato.rotation.y = u.giro;
  u.halo.material.uniforms.k.value = 0.5 * Math.min(1, u.a * 5) * (0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 3.1));
  return u;
}
