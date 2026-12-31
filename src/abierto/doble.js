// El que no es de los vuestros: algo toma el aspecto y el nombre de una amistad y se queda quieto, mirándote.
// Solo lo ve quien lo sufre, así que en la llamada nadie más sabe de qué le hablas. No hace daño ni cambia el juego.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Avatar } from './avatar.js';
import { ASPECTOS } from './aspectos.js';
import { quieto, empujon } from './poses.js';
import { suelo } from '../red/mapa.js';
const { abs, sin, cos, min, max, hypot, atan2, exp, floor, PI, random } = Math;
const CERCA = 4.2,
  NO = ['suelo', 'molinillo', 'escondite'];
const azar = (n) => ((n = sin(n * 127.1 + 3.7) * 43758.5453), n - floor(n)),
  liso = (a, b, x) => ((x = max(0, min(1, (x - a) / (b - a)))), x * x * (3 - 2 * x)),
  bulto = (d, r) => exp(-((d / r) ** 2)),
  V = (p) => new THREE.Vector3(...p);
// hasta dónde llega la cara prestada: de ahí hacia atrás ya no hay piel
const BORDE = (a) => 1.02 + 0.1 * cos(2 * a) + 0.05 * sin(a * 5 + 1) + (cos(a) > 0 ? 0 : 0.22 * cos(a) ** 2),
  giro = (x, y) => atan2(x, y - 0.15);
let CARAS = null; // la cabeza sana, la mala y lo que lleva cosido; se hacen una vez y valen para todos los aspectos
function caras(geo) {
  const sana = geo.clone(),
    mala = geo.clone(),
    p = mala.attributes.position,
    n = p.count,
    C = new Float32Array(n * 3);
  sana.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
  for (let i = 0; i < n; i++) {
    let x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const l = hypot(x, y - 0.17, z),
      cara = Math.acos(z / l) - BORDE(giro(x, y)), // menos de 0: cara; más: carne
      f = liso(0.02, 0.1, z),
      ax = abs(x),
      ojo = hypot(ax - 0.066, (y - 0.145) * 0.85),
      boca = hypot(x / 0.062, (y + 0.018) / 0.12);
    // mejillas chupadas, sienes hundidas, pómulos y cuencas; la barbilla cuelga
    const me = bulto(hypot(ax - 0.112, y - 0.062), 0.045) * f;
    x -= Math.sign(x) * 0.026 * me;
    z -= 0.03 * me;
    x -= Math.sign(x) * 0.018 * bulto(hypot(y - 0.235, z - 0.07), 0.06) * liso(0.1, 0.17, ax);
    z += 0.012 * bulto(hypot(ax - 0.1, y - 0.112), 0.024) * f;
    z -= 0.03 * bulto(ojo, 0.042) * f;
    z += 0.013 * bulto(y - 0.198 - ax * 0.25, 0.014) * bulto(ax - 0.06, 0.05) * f;
    y -= 0.085 * liso(0.075, -0.02, y) * liso(-0.04, 0.1, z);
    p.setXYZ(i, x, y, z);
    // color: piel de cera con moratones; alrededor de los ojos y de la boca, sangre vieja
    const mo = liso(0.35, 0.95, sin(x * 41 + 2) * sin(y * 37 + z * 23) * 0.5 + 0.5),
      su = 0.82 + 0.3 * azar(i),
      s = liso(0.066, 0.03, ojo) * f,
      b = liso(1.75, 0.95, boca) * f,
      h = [
        (1.02 - 0.34 * mo) * su,
        (0.93 - 0.5 * mo) * su,
        (0.8 - 0.3 * mo) * su,
      ],
      m = liso(-0.03, 0.03, cara),
      v = 0.55 + 0.75 * abs(sin(atan2(x, y - 0.2) * 23 + z * 31)); // fibras de músculo
    const c = [
      h[0] * (1 - s * 0.72) * (1 - b * 0.55),
      h[1] * (1 - s * 0.94) * (1 - b * 0.88),
      h[2] * (1 - s * 0.93) * (1 - b * 0.88),
    ];
    [0.25 * v, 0.04 * v, 0.034 * v].forEach((q, j) => (C[i * 3 + j] = c[j] + (q - c[j]) * m));
  }
  mala.setAttribute('color', new THREE.BufferAttribute(C, 3));
  mala.computeVertexNormals();
  // ---- lo cosido: todo en una sola malla con el color en los vértices ----
  const L = [],
    mete = (g, col) => {
      const c = new THREE.Color(),
        q = g.attributes.position,
        A = new Float32Array(q.count * 3);
      for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
      for (let i = 0; i < q.count; i++) c.set(typeof col === 'function' ? col(q.getX(i), q.getY(i), q.getZ(i), i) : col).toArray(A, i * 3);
      g.setAttribute('color', new THREE.BufferAttribute(A, 3));
      L.push(g);
    },
    tubo = (pts, r, col, k = 10, m = 4, punta = 1) => {
      const c = new THREE.CatmullRomCurve3(pts),
        g = new THREE.TubeGeometry(c, k, r, m),
        q = g.attributes.position;
      if (punta < 1)
        for (let i = 0; i < q.count; i++) {
          const t = floor(i / (m + 1)) / k,
            o = c.getPointAt(t),
            w = 1 - (1 - punta) * t * t;
          q.setXYZ(i, o.x + (q.getX(i) - o.x) * w, o.y + (q.getY(i) - o.y) * w, o.z + (q.getZ(i) - o.z) * w);
        }
      mete(g, col);
    },
    // punto de la piel en una dirección desde el centro de la cabeza
    piel = (x, y, z, o = 0) => {
      const d = new THREE.Vector3(x, y, z).normalize();
      let S = 1e-6,
        R = 0.19e-6;
      for (let i = 0; i < n; i++) {
        const a = p.getX(i),
          b = p.getY(i) - 0.17,
          c = p.getZ(i),
          l = hypot(a, b, c),
          k = (a * d.x + b * d.y + c * d.z) / l;
        if (k > 0.975) {
          const w = exp((k - 1) * 900);
          S += w;
          R += w * l;
        }
      }
      d.multiplyScalar(R / S + o);
      d.y += 0.17;
      return d;
    },
    enBorde = (a, k = 0, o = 0) => {
      const b = BORDE(a) + k;
      return piel(sin(b) * sin(a), sin(b) * cos(a) - 0.02, cos(b), o);
    };
  // la cara, cosida al resto: canto levantado y puntadas gordas
  const canto = [];
  for (let i = 0; i <= 44; i++) canto.push(enBorde((i / 44) * 2 * PI, -0.015, 0.003 + 0.007 * azar(i % 44)));
  tubo(canto, 0.0042, (x, y, z) => (azar(floor(x * 200) + floor(y * 200)) > 0.4 ? '#8d7a64' : '#4a120e'), 96, 5);
  for (let i = 0; i < 26; i++) {
    const a = ((i + 0.3 * azar(i)) / 26) * 2 * PI,
      t = 0.05 * (azar(i * 3) - 0.5);
    if (i % 9 === 4) continue; // alguna se ha soltado
    tubo([enBorde(a + t, -0.1, 0.001), enBorde(a, 0, 0.014), enBorde(a - t, 0.1, 0.001)], 0.0028, '#0a0706', 5, 4);
  }
  // un corte de la frente al pómulo, con grapas
  const tajo = [[-0.02, 0.6], [-0.1, 0.42], [-0.13, 0.2], [-0.42, 0.02], [-0.62, -0.18]].map(([x, y]) => piel(x, y, 0.8, 0.0015));
  tubo(tajo, 0.0036, '#3a0705', 20, 5);
  const cj = new THREE.CatmullRomCurve3(tajo);
  for (let i = 0; i < 9; i++) {
    const c = cj.getPoint((i + 0.5) / 9),
      d = cj.getTangent((i + 0.5) / 9).cross(new THREE.Vector3(0, 0, 1)).setLength(0.013 + 0.005 * azar(i));
    tubo([c.clone().add(d), c.clone().add(new THREE.Vector3(0, 0, 0.006)), c.clone().sub(d)], 0.002, '#77736c', 4, 4);
  }
  // cuencas: el borde en carne viva y lo negro que se le ha escurrido por la cara
  for (const a of [-1, 1]) {
    const cy = a > 0 ? 0.146 : 0.138,
      ry = a > 0 ? 0.054 : 0.066,
      r = [];
    for (let i = 0; i <= 18; i++) {
      const t = (i / 18) * 2 * PI,
        k = 1 + 0.07 * sin((i % 18) * 2.4);
      const q = piel(a * 0.066 + sin(t) * 0.045 * k, cy + cos(t) * ry * k - 0.17, 0.155);
      r.push(q);
    }
    tubo(r, 0.005, (x, y) => (azar(floor(x * 260) + floor(y * 190)) > 0.5 ? '#4e100c' : '#1f0605'), 34, 5);
    for (let i = 0; i < 4; i++) {
      const x = a * (0.045 + i * 0.016),
        l = 0.07 + 0.09 * azar(i + a * 3 + 5);
      tubo(
        [0, 0.35, 0.7, 1].map((k) => piel(x + 0.004 * sin(k * 7 + i), cy - ry * 0.85 - k * l - 0.17, 0.155, 0.001)),
        0.0035 + 0.002 * azar(i * 3 + a),
        '#090303',
        8,
        4,
        0.2,
      );
    }
    // venas negras hacia la sien
    for (let i = 0; i < 4; i++) {
      const t = 0.5 + i * 0.42;
      tubo(
        [0.055, 0.085, 0.11, 0.135].map((k, j) => piel(a * (0.066 + sin(t) * k), cy + cos(t) * k * 0.9 + 0.012 * sin(j * 3 + i) - 0.17, 0.155 - k * 0.45, 0.0003)),
        0.0018,
        '#2c1420',
        8,
        3,
        0.3,
      );
    }
  }
  // la boca se ha descolgado: hueco negro, encías, dientes de persona y tiras de piel que no acaban de romperse
  const by = -0.028,
    bz = 0.142,
    g = new THREE.SphereGeometry(1, 24, 18),
    q = g.attributes.position;
  for (let i = 0; i < q.count; i++) {
    const y = q.getY(i),
      k = 1 - 0.22 * max(0, -y) + 0.05 * sin(q.getX(i) * 9 + y * 5);
    q.setXYZ(i, q.getX(i) * k * 0.056 + 0.008 * max(0, -y) ** 2, by + y * 0.108, bz + q.getZ(i) * 0.036);
  }
  g.computeVertexNormals();
  const b0 = L.length;
  mete(g, '#020001');
  const labio = [];
  for (let i = 0; i <= 22; i++) {
    const t = (i / 22) * 2 * PI,
      y = cos(t);
    labio.push(new THREE.Vector3(sin(t) * 0.057 * (1 - 0.2 * max(0, -y)) + 0.008 * max(0, -y) ** 2, by + y * 0.108, bz + 0.026 - 0.012 * abs(sin(t)) + 0.003 * sin((i % 22) * 2.7)));
  }
  tubo(labio, 0.0062, (x, y) => (azar(floor(x * 220) + floor(y * 170) * 3) > 0.45 ? '#5a1510' : '#2a0806'), 44, 6);
  for (const s of [1, -1]) {
    const y0 = by + s * 0.074,
      an = s > 0 ? 0.042 : 0.034,
      N = s > 0 ? 9 : 8,
      dx = s > 0 ? 0 : 0.005,
      en = (u) => new THREE.Vector3(dx + sin(u * 1.4) * an, y0 + s * 0.012 * (1 - u * u), bz + 0.03 - 0.024 * u * u);
    tubo([-1, -0.5, 0, 0.5, 1].map(en), 0.0105, '#3d0f0d', 14, 6);
    for (let i = 0; i < N; i++) {
      if (i === (s > 0 ? 6 : 2)) continue;
      const u = ((i + 0.5) / N) * 2 - 1,
        l = (0.026 + 0.017 * azar(i * 5 + s)) * (abs(u) > 0.5 && abs(u) < 0.75 ? 1.35 : 1),
        d = new THREE.CylinderGeometry(0.0052, 0.0032, l, 6, 2),
        c = en(u);
      d.scale(1, 1, 0.65);
      if (s < 0) d.rotateX(PI);
      d.rotateZ((azar(i * 7 + s) - 0.5) * 0.42);
      d.translate(c.x, c.y - s * l * 0.55, c.z + 0.007);
      mete(d, (x, y) => new THREE.Color('#d6c69a').lerp(new THREE.Color('#4a2412'), liso(l * 0.75, 0, abs(y - c.y))));
    }
  }
  for (let i = 0; i < 5; i++) {
    const u = (i / 4 - 0.5) * 1.75;
    tubo(
      [
        new THREE.Vector3(u * 0.042, by + 0.088 - 0.03 * u * u, bz + 0.03),
        new THREE.Vector3(u * 0.034 + 0.005 * sin(i * 3), by, bz + 0.044 - 0.014 * u * u),
        new THREE.Vector3(u * 0.03 + 0.006, by - 0.092 + 0.03 * u * u, bz + 0.03),
      ],
      0.0016 + 0.0016 * azar(i * 3),
      (x, y) => (abs(y - by) > 0.05 ? '#5a1a14' : '#a07c66'),
      8,
      4,
    );
  }
  const fauces = mergeGeometries(L.slice(b0)); // sueltas, para los que llevan la cabeza entera de otra cosa
  // pelo de otra persona: mojado, a mechones, con calvas; por delante le tapa media cara
  for (let i = 0; i < 74; i++) {
    const a = azar(i * 1.3) * 2 * PI,
      e = 0.12 + 0.5 * azar(i * 2.1 + 1),
      del = cos(a) > 0.35,
      lado = sin(a);
    if (del && lado > -0.05 && lado < 0.5) continue; // deja un ojo al aire
    const lar = del ? 0.17 + 0.17 * azar(i * 5) : 0.3 + 0.22 * azar(i * 5),
      pts = [];
    for (let j = 0; j <= 6; j++) {
      const k = j / 6,
        b = e + k * (del ? 1.75 : 1.6),
        w = a + 0.1 * sin(k * 6 + i) + (del ? -0.1 * k : 0),
        c = piel(sin(min(b, 1.6)) * sin(w), cos(min(b, 1.6)), sin(min(b, 1.6)) * cos(w), 0.007 + 0.008 * azar(i + 9));
      if (b > 1.5) c.y -= (b - 1.5) * lar;
      pts.push(c);
    }
    tubo(pts, 0.0024 + 0.0024 * azar(i * 11), i % 5 ? '#0b0807' : '#1f1410', 11, 3, 0.15);
  }
  const cosido = mergeGeometries(L);
  for (const o of L) o.dispose();
  return { sana, mala, cosido, fauces };
}
// de cerca le da en la cara, desde abajo, la luz de tu linterna: sin ella solo se vería un bulto gris
const alumbra = (m, u) => {
  const antes = m.onBeforeCompile,
    clave = m.customProgramCacheKey?.call(m) || '';
  m.onBeforeCompile = function (s, r) {
    antes?.call(this, s, r);
    s.uniforms.uMu = u;
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uMu;')
      .replace(
        '#include <lights_physical_fragment>',
        `{float a=max(dot(normal,normalize(vec3(.25,-.35,.8))),0.);totalEmissiveRadiance=totalEmissiveRadiance*(1.-uMu)+diffuseColor.rgb*uMu*(.04+a*a*.9);}\n#include <lights_physical_fragment>`,
      );
  };
  m.customProgramCacheKey = () => 'doble' + clave;
};
export class Doble {
  constructor(C) {
    this.C = C;
    this.t = 24 + random() * 22;
    // la otra cara se esculpe mientras carga la partida, no a mitad de un juego
    if (!CARAS) {
      const uno = new Avatar('guardia');
      CARAS = caras(uno.piezas[uno.piezas.indexOf(uno.ojos[0]) - 1].geometry);
      uno.quita();
    }
  }
  libre(x, z, X, Z) {
    const C = this.C,
      l = hypot(X - x, Z - z);
    for (let u = 0.8; u < l + 0.8; u += 0.5) {
      const a = x + ((X - x) * u) / l,
        b = z + ((Z - z) * u) / l;
      if (C.dentro(a, 1.1, b) || C.dentro(a, 0.4, b)) return false;
    }
    return !C.dentro(X + 0.4, 1, Z) && !C.dentro(X - 0.4, 1, Z);
  }
  // de: a qué ángulo de la mirada sale; r: a qué distancia
  saca(de = null, r = 9 + random() * 4) {
    const C = this.C,
      yo = C.me,
      ids = Object.keys(C.ps).filter((i) => i !== C.yo && C.ps[i].s !== 5);
    if (!ids.length) return false;
    // quien está más lejos: así no se ven los dos a la vez
    const lejos = (i) => hypot(C.ps[i].x - yo.x, C.ps[i].z - yo.z),
      id = ids.sort((a, b) => lejos(b) - lejos(a))[0];
    if (de === null && lejos(id) < 7) return false;
    for (let i = 0; i < 14; i++) {
      const a = C.cy + (de ?? (i % 2 ? 1 : -1) * (0.75 + random() * 1.6)),
        x = yo.x + sin(a) * r,
        z = yo.z + cos(a) * r;
      if (!this.libre(yo.x, yo.z, x, z)) continue;
      const av = new Avatar(C.aspecto(id), C.color(id));
      C.s.add(av.root);
      const cara = this.viste(av);
      this.d = { id, av, x, z, y: suelo(C.M, x, z, 1), t: 0, visto: 0, r: a + PI, f: 0, ...cara };
      return true;
    }
    return false;
  }
  quita() {
    if (this.C.E) this.C.E.cerca = 1;
    this.d?.av.quita();
    this.d = null;
  }
  // al salir ya lleva preparada la otra cara, escondida: así el cambio no da un tirón
  viste(av) {
    const luz = { value: 0 },
      i = av.piezas.findIndex((m) => m === av.ojos?.[0] || m === av.boca || m === av.visor),
      cab = ASPECTOS[av.k]?.sin ? null : av.piezas[(i < 0 ? av.piezas.length : i) - 1];
    alumbra(av.cuerpo.material, luz);
    if (cab) {
      cab.geometry = CARAS.sana;
      cab.material.vertexColors = true;
      alumbra(cab.material, luz);
    }
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38 }),
      cosido = new THREE.Mesh(cab ? CARAS.cosido : CARAS.fauces, m);
    alumbra(m, luz);
    cosido.castShadow = true;
    if (!cab) {
      // sin cara humana debajo, la boca se le abre en lo que tenga: se busca hasta dónde sobresale
      const y = av.boca?.position.y ?? 0.12;
      let z = 0.1;
      for (const o of av.piezas) {
        const q = o.geometry.attributes.position;
        if (o.parent !== av.h.head || o === av.boca || o === av.visor || av.ojos?.includes(o)) continue;
        for (let k = 0; k < q.count; k++) if (abs(q.getX(k)) < 0.05 && abs(q.getY(k) - y) < 0.05) z = max(z, q.getZ(k));
      }
      cosido.position.set(0, y - 0.05, z - 0.155);
    }
    av.h.head.add(cosido);
    av.mats.push(m);
    cosido.visible = false;
    this.compila(av);
    return { luz, cab, cosido };
  }
  // no se enseña hasta que sus materiales están listos: así no se atasca un móvil
  compila(av) {
    const C = this.C,
      sale = () => (av.root.visible = true);
    try {
      const p = C.world.r.compileAsync(av.root, C.cam, C.s);
      av.root.visible = false;
      p.then(sale, sale);
    } catch {
      sale();
    }
  }
  // se le cae el disfraz: la cara era de otro y la lleva cosida
  muta() {
    const d = this.d;
    if (d.malo) return;
    d.malo = true;
    const N = new THREE.MeshBasicMaterial({ color: '#030102' }),
      P = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    P.color.multiplyScalar(2.2);
    // fuera la gorra: lo que da miedo es la cara
    const alto = (d.av.ojos?.[0]?.position.y ?? (d.cab ? 0.05 : 1e9)) + 0.05;
    for (const m of d.av.piezas) {
      if (m.parent !== d.av.h.head || m === d.cab) continue;
      m.geometry.computeBoundingBox();
      if ((m.geometry.boundingBox.min.y + m.geometry.boundingBox.max.y) / 2 + m.position.y > alto) m.visible = false;
    }
    // cuencas hundidas y un punto de luz al fondo, uno más bajo que el otro
    let ojos = d.av.ojos || [];
    if (d.cab && !ojos.length)
      ojos = [1, -1].map((s) => {
        const o = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), N);
        o.position.set(s * 0.066, 0.15, 0.148);
        o.scale.set(0.036, 0.037, 0.025);
        d.av.h.head.add(o);
        return o;
      });
    for (const [i, o] of ojos.entries()) {
      o.material = N;
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), P);
      p.position.set(0.12, i ? -0.2 : 0.1, 0.99);
      o.add(p);
      o.scale.x *= 1.15;
      o.scale.y *= i ? 1.75 : 1.4;
      o.position.y -= i ? 0.012 : 0.004;
      if (d.cab) o.position.z -= 0.014;
    }
    if (d.cab) {
      d.cab.geometry = CARAS.mala;
      d.cab.material.color.set('#b3a58c');
      d.cab.material.metalness = 0;
    }
    d.cosido.visible = true;
    for (const m of [d.av.boca, d.av.visor]) if (m) m.visible = false;
    // manos de muerto y ropa podrida
    for (const m of d.av.mats) {
      const c = m.userData.u?.uC?.value;
      if (c?.length === 6) c.forEach((q, i) => (i === 4 ? q.set('#8f8069') : q.lerp(new THREE.Color('#15110e'), 0.5)));
      else if (m !== d.cab?.material && m !== d.cosido?.material) m.color?.lerp?.(new THREE.Color('#1c1815'), 0.6);
    }
    d.av.mats.push(N, P);
  }
  paso(dt, tension) {
    const C = this.C,
      V = C.V,
      yo = C.me,
      d = this.d;
    if (V.f !== 'ronda' || NO.includes(V.m) || C.world.reduced || V.yo.fuera || (!d && tension > 0.15)) {
      if (d) this.quita();
      return;
    }
    if (!d) {
      if ((this.t -= dt) > 0) return;
      this.t = this.saca() ? 45 + random() * 40 : 1.5;
      return;
    }
    d.t += dt;
    const X = d.x - yo.x,
      Z = d.z - yo.z,
      l = hypot(X, Z),
      ve = (sin(C.cy) * X + cos(C.cy) * Z) / (l || 1) > 0.72;
    if (d.va) {
      // se te echa encima
      d.va += dt;
      const u = min(1, d.va / 0.34),
        q = u * u,
        c = C.cam.position,
        o = C.cam.rotation.y + PI;
      // acaba delante de la cámara, tapándolo todo, también tu propio cuerpo
      d.x = d.x0 + (c.x + sin(o) * 0.8 - d.x0) * q;
      d.z = d.z0 + (c.z + cos(o) * 0.8 - d.z0) * q;
      d.y = d.y0 + (c.y - 1.54 - d.y0) * q;
      C.E.cerca = 1 - 0.86 * q;
      d.luz.value = 0.9 * liso(0.25, 0.8, u) * (C.world.reduced || sin(d.va * 40) > -0.6 ? 1 : 0.45);
      if (u > 0.55) C.ps[C.yo].av.root.visible = false;
      if (d.va > 0.62) {
        C.E.corte = 0.9;
        C.stat = 0.2;
        C.fx.echa(d.x, 1.4, d.z, 30, { col: ['#0c0a0c', '#241c20'], tipo: 1, v: 1.6, tam: 1.5, g: -0.5, vida: 1.2 });
        C.snd.play('risa_nina', { at: [-X, 0, -Z], g: 0.7, rate: 0.7 });
        this.quita();
        return;
      }
    } else {
      if (ve && d.av.root.visible) d.visto += dt;
      if (d.visto > 1.6) this.muta();
      // la primera vez que lo pierdes de vista, está más cerca
      if (d.visto > 0.6 && !ve && !d.salto && l > 7) {
        const nx = yo.x + (X / l) * 5.6,
          nz = yo.z + (Z / l) * 5.6;
        if (this.libre(yo.x, yo.z, nx, nz)) Object.assign(d, { x: nx, z: nz, salto: true });
      }
      if (d.visto > 0.4 && !d.dicho) {
        d.dicho = true;
        C.snd.play('susurro' + ((random() * 3) | 0), { at: C.rel(d.x, 1.6, d.z), g: 1.1, rate: 0.8 });
        C.calla = max(C.calla || 0, 5);
      }
      if (l < CERCA && d.visto > 0.5) {
        this.muta();
        d.va = 0.001;
        Object.assign(d, { x0: d.x, y0: d.y, z0: d.z });
        C.snd.play('grito_tima', { at: C.rel(d.x, 1.6, d.z), g: 1.3, rate: 0.62 });
        C.snd.play('golpe_susto', { g: 0.8 });
        C.giba = max(C.giba, 0.5);
        C.fovK = -14;
      } else if (d.visto > 7 || d.t > 26 || l > 24) {
        // se apaga la luz y ya no está
        if (ve) ((C.E.corte = 0.5), C.snd.play('interferencia', { g: 0.4 }));
        this.quita();
        return;
      }
    }
    const a = d.av,
      f = min(1, d.visto / 4),
      p = d.va ? empujon(0.16, quieto(0)) : quieto(C.T * 0.12);
    const ha = d.va > 0.15 ? C.cam.position : yo;
    d.r = atan2(ha.x - d.x, ha.z - d.z);
    // la cabeza se va doblando de lado mientras lo miras
    p.hd = d.va ? [-0.12, 0, 0.3 + sin(C.T * 60) * 0.05] : [0.12, 0, 0.12 + f * 0.75];
    // cada poco, el cuello da un tirón que no es de persona
    const te = d.visto > 0.8 && !d.va && sin(C.T * 2.3) > 0.7 ? 1 : 0;
    p.hd = [p.hd[0] + te * 0.3 * sin(C.T * 71), te * 0.5 * sin(C.T * 53), p.hd[2] - te * 1.1];
    if (d.va) {
      // las manos, a los lados: vienen a por ti y no le tapan la boca
      const u = liso(0, 0.2, d.va);
      p.hL = [0.36 - 0.06 * u, 1.05 + 0.28 * u, 0.12 + 0.34 * u];
      p.hR = [-0.34 + 0.02 * u, 1.05 + 0.37 * u, 0.12 + 0.3 * u];
    }
    p.oj = [0, 0, 0, 0];
    p.bo = [0, 0];
    a.root.position.set(d.x, d.y, d.z);
    a.root.rotation.set(d.va ? 0.1 : 0.05 * f, d.r, te * 0.22 * sin(C.T * 47)); // se sacude entero
    a.root.scale.set(1, 1 + f * 0.07, 1);
    a.par = 9;
    a.aplica(p);
    a.vive(dt);
  }
  // su rótulo es el de quien imita, hasta que las letras se estropean
  rotulo() {
    const d = this.d;
    if (!d || d.va || !d.av.root.visible) return null;
    const n = this.C.name(d.id),
      k = min(n.length, ((d.visto - 0.8) * 1.6) | 0),
      t = [...n].map((c, i) => ((i * 7 + 3) % n.length < k ? '▒░▓?'[(((this.C.T * 9) | 0) + i * 5) % 4] : c)).join('');
    return { x: d.x, y: d.y + 2.25, z: d.z, c: this.C.color(d.id), t };
  }
}
