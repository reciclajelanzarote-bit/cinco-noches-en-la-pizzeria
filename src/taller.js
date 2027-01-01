// Partes y Servicio visto por la cámara 8. No es un panorama renderizado como las demás salas:
// se arma por piezas, como el restaurante a pie, con Remiendo sentado en su silla en medio.
import * as THREE from 'three';
import { Piezas, T, materialEscena } from './abierto/escena.js';
import { HACE } from './turno/muebles.js';
import { quinto } from './turno/quinto.js';
import { seededRng, POCA_CUERDA } from './engine.js';
const { PI, sin, cos } = Math;
// por debajo de esta cuerda empieza a mover los dedos
const MEDIA = 0.66;
const liso = (x) => ((x = Math.max(0, Math.min(1, x))), x * x * (3 - 2 * x));

// dónde está la silla y de dónde cuelga la bombilla
export const SILLA = [-0.05, -2.95];
export const BOMBILLA = [0.3, 2.75, -2.25];
// la silla va ladeada: de frente no se le verían las piernas dobladas y parecería de pie
const GIRO = 0.55;

const PELOS = ['#5e3a20', '#8a7a58', '#6a5a3a', '#33505a'];

// una cabeza de repuesto: funda, hocico, cuencas vacías y el hierro del cuello
function cabeza(P, x, y, z, ry, i, tuerta) {
  const c = PELOS[i % 4];
  P.en(x, y, z, ry, () => {
    P.esf(0, 0.17, 0, 0.17, T.felpa, c, { s: [1.05, 0.95, 0.9] });
    P.esf(0, 0.11, 0.13, 0.09, T.felpa, '#9a8a6a', { s: [1.15, 0.75, 1] });
    P.esf(0, 0.14, 0.22, 0.028, T.goma, '#120c0a');
    P.caja(0, 0.045, 0.15, 0.13, 0.015, 0.05, T.vacio, '#000', { r: 0 });
    for (const a of [-1, 1]) {
      P.esf(a * 0.065, 0.21, 0.135, 0.042, T.vacio, '#000');
      for (let k = 0; k < 3; k++) P.caja(a * (0.02 + k * 0.022), 0.052, 0.195, 0.012, 0.025, 0.012, T.liso, '#c9b98f', { r: 0 });
      // cuernos, orejas, penachos o aletas, según de quién sobró
      if (i % 4 < 2) P.cil(a * 0.15, 0.27, 0, 0.035, 0.17, T.liso, '#b8a880', { r2: 0.006, rz: -a * 0.7, n: 8 });
      else P.esf(a * 0.11, 0.32, -0.02, 0.055, T.felpa, c, { s: [0.7, 1.5, 0.5], rz: -a * 0.4 });
    }
    P.cil(0, -0.04, -0.02, 0.05, 0.07, T.metal, '#4a3a30', { n: 8 });
  });
  if (tuerta) return [x + sin(ry) * 0.165 + cos(ry) * 0.065, y + 0.21, z + cos(ry) * 0.165 - sin(ry) * 0.065];
}

// cadena desde el techo y, colgando, un brazo o una pierna
function colgado(P, x, z, y, pierna, i) {
  for (let k = y; k < 3.3; k += 0.055) P.toro(x, k, z, 0.024, 0.006, T.metal, '#57504a', { n: 8, ry: (k * 57) % 2 > 1 ? PI / 2 : 0 });
  const largo = pierna ? 0.42 : 0.34,
    c = PELOS[i % 4];
  P.cil(x, y - largo, z, pierna ? 0.085 : 0.065, largo, T.felpa, c, { r2: pierna ? 0.1 : 0.075, n: 12 });
  P.esf(x, y - largo - 0.03, z, 0.045, T.metal, '#6a3a22');
  P.cil(x, y - largo - 0.36, z, 0.025, 0.33, T.metal, '#56504a', { n: 8, rz: 0.06 });
  if (pierna) P.caja(x, y - largo - 0.45, z + 0.05, 0.16, 0.09, 0.26, T.felpa, c);
  else
    for (let d = -1; d < 2; d++) P.cil(x + d * 0.035, y - largo - 0.48, z, 0.012, 0.13, T.metal, '#8a8076', { rz: d * 0.3, n: 6 });
}

function cartel(txt, w, h, { tinta = '#d8cfae', fondo = null, giro = 0 } = {}) {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = Math.round((768 * h) / w);
  const g = c.getContext('2d');
  if (fondo) {
    g.fillStyle = fondo;
    g.fillRect(0, 0, c.width, c.height);
  }
  g.fillStyle = tinta;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  let s = c.height * 0.72;
  do g.font = `${--s}px Bungee, Impact, sans-serif`;
  while (g.measureText(txt).width > c.width - 40);
  g.fillText(txt, c.width / 2, c.height / 2);
  // la pintura está vieja: se le saltan trozos
  const R = seededRng(txt.length);
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 500; i++) g.fillRect(R() * c.width, R() * c.height, 1 + R() * 7, 1 + R() * 4);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.9 }));
  m.rotation.z = giro;
  return m;
}

export function salaTaller() {
  const mat = materialEscena({ uT: { value: 0 }, uV: { value: 0 }, uNieve: { value: 0 }, uMojado: { value: 0.18 } }),
    group = new THREE.Group(),
    P = new Piezas(),
    R = seededRng(8),
    brasas = [];
  // suelo, paredes y techo
  P.caja(0, -0.1, -2.6, 6.4, 0.1, 6, T.hormigon, '#4a463e', { r: 0 });
  P.caja(0, 0, -4.75, 6.4, 3.4, 0.1, T.ladrillo, '#4e4038', { r: 0 });
  for (const a of [-1, 1]) P.caja(a * 2.9, 0, -2.4, 0.1, 3.4, 5.4, T.chapa, '#3a423e', { r: 0, k: 0.8 });
  P.caja(0, 3.35, -2.6, 6.4, 0.1, 6, T.hormigon, '#1c1a18', { r: 0 });
  // tuberías
  for (const [y, r] of [
    [2.62, 0.06],
    [2.82, 0.035],
  ])
    P.cil(0, y - 3, -4.6, r, 6, T.metal, '#4a3628', { rz: PI / 2, n: 10 });
  P.cil(2.5, 0, -4.55, 0.07, 3.3, T.metal, '#4a3628', { n: 10 });

  // el banco de reparación, con un muñeco a medio abrir
  P.en(-1.55, 0, -4.2, 0.12, () => HACE.banco(P, 2.2, 0.75, 0.92));
  P.en(1.75, 0, -4.25, -0.1, () => {
    P.caja(0, 0.86, 0, 1.7, 0.08, 0.66, T.metal, '#5c6064', { r: 0.01 });
    for (const a of [-1, 1]) for (const b of [-1, 1]) P.caja(a * 0.78, 0, b * 0.27, 0.07, 0.86, 0.07, T.metal, '#3a3e42', { r: 0 });
    // un torso vacío tumbado, con las costillas de hierro fuera
    P.esf(-0.2, 1.08, 0, 0.19, T.felpa, '#5e3a20', { s: [1.7, 0.8, 1.1] });
    for (let i = 0; i < 5; i++) P.toro(-0.34 + i * 0.09, 1.12, 0, 0.14, 0.012, T.metal, '#8a7a6a', { ry: PI / 2, arc: PI });
    P.cil(0.35, 0.95, 0.1, 0.03, 0.55, T.metal, '#56504a', { rz: PI / 2 - 0.2, n: 8 });
    P.cil(0.5, 0.97, -0.14, 0.11, 0.05, T.metal, '#8a5a3a', { n: 14 });
    for (let i = 0; i < 9; i++) P.cil(-0.75 + R() * 1.5, 0.94, -0.28 + R() * 0.56, 0.01, 0.12 + R() * 0.12, T.metal, '#9aa0a4', { rz: PI / 2, ry: R() * 3, n: 6 });
  });
  // estantería con cabezas de repuesto
  for (const y of [1.55, 2.12]) P.caja(1.55, y, -4.55, 2.3, 0.05, 0.38, T.tablas, '#4a3424', { r: 0 });
  for (const x of [0.45, 2.65]) P.caja(x, 1.3, -4.7, 0.05, 1.4, 0.05, T.metal, '#33363a', { r: 0 });
  [
    [0.75, 1.6, 0.25, 0],
    [1.3, 1.6, -0.1, 3],
    [1.9, 1.6, -0.35, 1],
    [2.42, 1.6, -0.6, 2],
    [1.05, 2.17, 0.3, 2],
    [1.68, 2.17, -0.25, 1],
    [2.3, 2.17, -0.4, 0],
  ].forEach(([x, y, ry, i], n) => {
    const o = cabeza(P, x, y, -4.5, ry, i, n === 2 || n === 4);
    if (o) brasas.push(o);
  });
  cabeza(P, -0.95, 0.92, -3.98, 0.5, 2);
  cabeza(P, -1.62, 0.02, -3.15, 0.95, 0);
  // piezas colgadas
  colgado(P, -1.12, -3.35, 2.25, false, 1);
  colgado(P, -0.78, -4.1, 2.55, false, 0);
  colgado(P, 0.92, -3.6, 2.4, true, 3);
  colgado(P, -1.9, -2.8, 2.45, true, 2);
  colgado(P, 1.9, -3.1, 2.35, false, 2);
  // armario de piezas entreabierto, a la izquierda
  P.caja(-2.55, 0, -3.3, 0.55, 2.1, 0.9, T.pintura, '#3d5048', { k: 0.8, r: 0.02 });
  P.caja(-2.26, 0.06, -3.1, 0.03, 1.96, 0.42, T.vacio, '#000', { r: 0 });
  brasas.push([-2.23, 1.62, -3.0], [-2.23, 1.62, -3.11]);
  // cajas, latas, cables y restos por el suelo
  P.caja(1.55, 0, -2.75, 0.6, 0.42, 0.5, T.tablas, '#5a4028', { ry: 0.4 });
  P.cil(2.15, 0, -2.4, 0.22, 0.55, T.metal, '#5a2a1a', { n: 16 });
  for (let i = 0; i < 40; i++) {
    const x = -2.4 + R() * 4.8,
      z = -4.2 + R() * 3;
    if (Math.abs(x - SILLA[0]) < 0.55 && Math.abs(z - SILLA[1]) < 0.55) continue;
    if (i % 3 === 0) P.toro(x, 0.012, z, 0.05 + R() * 0.1, 0.01, T.goma, '#15100e', { rx: PI / 2, n: 14, arc: 2 + R() * 4 });
    else if (i % 3 === 1) P.cil(x, 0.015, z, 0.012, 0.08 + R() * 0.22, T.metal, '#6a645c', { rz: PI / 2, ry: R() * 3, n: 6 });
    else P.caja(x, 0, z, 0.04 + R() * 0.08, 0.02, 0.03 + R() * 0.06, T.metal, '#6a3a24', { ry: R() * 3, r: 0 });
  }
  // la silla, con brazos y respaldo alto: vacía se tiene que reconocer de un vistazo, con las correas rotas
  P.en(SILLA[0], 0, SILLA[1], GIRO, () => {
    HACE.traje(P);
    P.caja(0, 1.2, -0.3, 0.74, 0.12, 0.08, T.tablas, '#8a623c', { r: 0.03 });
    for (const x of [-0.14, 0.14]) P.caja(x, 0.6, -0.29, 0.09, 0.6, 0.03, T.tablas, '#7a5636', { r: 0 });
    for (const a of [-1, 1]) {
      P.caja(a * 0.36, 0.68, -0.02, 0.09, 0.05, 0.6, T.tablas, '#8a623c', { r: 0.015 });
      P.caja(a * 0.36, 0.44, 0.24, 0.05, 0.25, 0.05, T.tablas, '#5a3e28', { r: 0 });
      P.caja(a * 0.36, 0.73, 0.14, 0.11, 0.02, 0.09, T.goma, '#160c0a', { r: 0 });
      P.caja(a * 0.43, 0.42, 0.14, 0.02, 0.3, 0.07, T.goma, '#160c0a', { rz: a * 0.2, r: 0 });
    }
    P.caja(0, 0.462, 0.02, 0.5, 0.012, 0.42, T.tela, '#5a1a14', { r: 0 });
  });
  group.add(P.malla(mat));

  for (const p of brasas) {
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.12, 0.04) }));
    o.position.set(...p);
    group.add(o);
  }
  // charcos de aceite (o de otra cosa) bajo la silla y el banco
  for (const [x, z, r, c] of [
    [SILLA[0] + 0.12, SILLA[1] + 0.35, 0.42, '#160604'],
    [1.5, -3.5, 0.3, '#0c0806'],
    [-1.3, -3.4, 0.22, '#160604'],
  ]) {
    const o = new THREE.Mesh(new THREE.CircleGeometry(r, 24), new THREE.MeshStandardMaterial({ color: c, roughness: 0.15, metalness: 0.2 }));
    o.rotation.x = -PI / 2;
    o.scale.set(1.3, 0.8, 1);
    o.position.set(x, 0.004, z);
    group.add(o);
  }
  const rotulo = cartel('PARTES Y SERVICIO', 1.55, 0.24, { tinta: '#1a1208', fondo: '#a8905a', giro: -0.015 });
  rotulo.position.set(-0.05, 2.32, -4.68);
  const aviso = cartel('NO LO DESPIERTES', 1.1, 0.2, { tinta: '#8a1208', giro: 0.06 });
  aviso.position.set(-0.1, 1.86, -4.68);
  group.add(rotulo, aviso);

  // la bombilla: cable, casquillo y vidrio. Cuelga de un grupo para que se balancee
  const lampara = new THREE.Group();
  lampara.position.set(BOMBILLA[0], 3.35, BOMBILLA[2]);
  const largo = 3.35 - BOMBILLA[1],
    negro = new THREE.MeshStandardMaterial({ color: '#0a0a0a', roughness: 0.6 });
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, largo, 6), negro);
  cable.position.y = -largo / 2;
  const casquillo = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.07, 10), negro);
  casquillo.position.y = -largo + 0.04;
  const vidrio = new THREE.Mesh(new THREE.SphereGeometry(0.048, 14, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3.6, 1.7) }));
  vidrio.position.y = -largo - 0.035;
  vidrio.scale.y = 1.25;
  lampara.add(cable, casquillo, vidrio);
  group.add(lampara);

  // Remiendo, en su silla. Según se gasta la cajita se va despertando
  const s = quinto(mat),
    { g, H } = s;
  g.scale.setScalar(1.17);
  group.add(g);
  const garras = ['I', 'D'].map((a) => dedos(H['brazo' + a], a === 'I' ? -1 : 1));

  // lo que se ha ido despertando, suavizado: 0 dormido, 1 del todo
  const E = { dedos: 0, cabeza: 0, pie: 0, t: -9 };
  const despierta = (q, t) => {
    // sin cajita (noches 1 a 4) sigue dormido. cuenta: los segundos que le quedan con ella parada
    const c = q ? q.cuerda : 1,
      meta = {
        dedos: c < MEDIA ? 1 : 0,
        cabeza: liso((POCA_CUERDA - c) / 0.18 + (c < POCA_CUERDA ? 0.35 : 0)),
        pie: q && q.cuenta != null ? liso((4.5 - q.cuenta) / 3.2) : 0,
      },
      dt = t - E.t;
    E.t = t;
    // si se acaba de abrir la cámara, se le ve ya como está
    const k = dt < 0 || dt > 0.5 ? 1 : 1 - Math.exp(-6 * dt);
    for (const p in meta) E[p] += (meta[p] - E[p]) * k;

    const u = E.pie,
      alza = E.cabeza,
      tiembla = sin(t * 47) * sin(t * 31) * alza,
      mez = (sentado, depie) => sentado + (depie - sentado) * u;
    // al levantarse sale de la silla hacia la cámara y se pone de frente
    g.position.set(SILLA[0] + 0.12 * u, -0.51 * (1 - u), SILLA[1] + 0.55 * u);
    g.rotation.y = GIRO * (1 - u);
    H.tronco.rotation.set(mez(0.12, 0.2), 0, mez(-0.05, 0) + tiembla * 0.012);
    for (const a of ['I', 'D']) {
      const l = a === 'I' ? -1 : 1;
      H['muslo' + a].rotation.set(mez(-1.42, 0), 0, mez(0.1 * l + (a === 'D' ? 0.02 : 0), 0));
      H['pierna' + a].rotation.x = mez(1.36, 0.05);
      // sentado, las garras apoyadas en los brazos de la silla
      H['brazo' + a].rotation.set(mez(-1.0, -0.2), 0, mez(0.04 * l, 0.14 * l));
    }
    H.faldon.rotation.x = mez(-0.5, 0);
    const cab = (dormido, alzado) => dormido + (alzado - dormido) * alza;
    H.cabeza.rotation.set(cab(0.46, -0.18) + tiembla * 0.06, cab(-0.12, -GIRO * (1 - u)) + tiembla * 0.08, cab(0.36, 0.2 - 0.45 * u));
    H.mandibula.rotation.x = 0.06 + alza * 0.12 + u * (0.75 + tiembla * 0.2);
    // ojos: apagados dormido, una brasa a medias y encendidos con la cabeza en alto
    const parpadeo = sin(t * 0.7) > 0.93 && sin(t * 31) > 0 ? 0.1 : 1;
    s.brilla((0.08 + 0.5 * E.dedos * (0.6 + 0.4 * sin(t * 2.1)) + 3.4 * alza + 3 * u) * (u > 0.5 ? 1 : parpadeo));
    const fuerza = E.dedos * (1 - 0.5 * u);
    for (const m of garras) m(t, fuerza, u);
  };
  return { group, sentado: g, despierta, lampara, vidrio };
}

// Las garras vienen de una pieza con el brazo: se copia la malla (la de andar no se toca) y se doblan dedo a dedo
function dedos(brazo, lado) {
  const m = brazo.children.find((o) => o.isMesh);
  m.geometry = m.geometry.clone();
  const p = m.geometry.attributes.position,
    base = p.array.slice(),
    // la muñeca, en las medidas del modelo
    mx = lado * 0.41,
    de = [];
  for (let i = 0; i < p.count; i++)
    if (base[i * 3 + 1] < 0.625 && Math.abs(base[i * 3] - mx) < 0.18) de.push([i, Math.max(0, Math.min(4, Math.round((base[i * 3] - mx) / 0.055) + 2))]);
  let quieto = true;
  return (t, fuerza) => {
    if (fuerza < 0.01 && quieto) return;
    quieto = fuerza < 0.01;
    // cada dedo a su aire: se levanta despacio, se queda y cae de golpe
    const giro = [0, 1, 2, 3, 4].map((d) => {
      const f = (t * (0.55 + d * 0.07) + d * 0.37 + (lado > 0 ? 0.5 : 0)) % 1;
      return -0.85 * fuerza * (f < 0.5 ? liso(f * 2.5) : f < 0.62 ? 1 - (f - 0.5) / 0.12 : 0);
    });
    for (const [i, d] of de) {
      const y = base[i * 3 + 1] - 0.625,
        z = base[i * 3 + 2] - 0.22,
        c = cos(giro[d]),
        n = sin(giro[d]);
      p.array[i * 3 + 1] = 0.625 + y * c - z * n;
      p.array[i * 3 + 2] = 0.22 + y * n + z * c;
    }
    p.needsUpdate = true;
  };
}
