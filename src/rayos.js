// Arcos eléctricos: un tronco quebrado con ramas que salen de él, un golpe de luz y dos o tres réplicas que se apagan.
import * as THREE from 'three';
// interruptor de las muertes y averías con electricidad
export const CORRIENTE = true;
const SEG = 28,
  { random, min, sin } = Math;
const A = new THREE.Vector3(),
  B = new THREE.Vector3(),
  D = new THREE.Vector3(),
  P = new THREE.Vector3(),
  Q = new THREE.Vector3(),
  LADO = new THREE.Vector3();
export class Rayos {
  constructor(s, n = 12) {
    this.n = n;
    this.k = Array.from({ length: n }, () => ({ t: 0, a: 0 }));
    n *= 3; // cada rayo, dos ramas
    const nv = n * (SEG + 1) * 2,
      g = (this.g = new THREE.BufferGeometry()),
      ix = [];
    this.p = new Float32Array(nv * 3);
    this.u = new Float32Array(nv * 2);
    for (let r = 0; r < n; r++)
      for (let i = 0; i <= SEG; i++) {
        const k = (r * (SEG + 1) + i) * 2;
        this.u[k * 2] = -1;
        this.u[k * 2 + 2] = 1;
        if (i < SEG) ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      }
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('q', new THREE.BufferAttribute(this.u, 2).setUsage(THREE.DynamicDrawUsage));
    g.setIndex(ix);
    this.m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { c: { value: new THREE.Color('#5a9cff') } },
      vertexShader: 'attribute vec2 q;varying vec2 v;void main(){v=q;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'uniform vec3 c;varying vec2 v;void main(){float d=abs(v.x),n=smoothstep(.2,.05,d),h=pow(max(0.,1.-d),2.6);gl_FragColor=vec4((vec3(1.,1.05,1.2)*n*3.4+c*h*1.5)*v.y,1.);}',
    });
    this.o = new THREE.Mesh(g, this.m);
    this.o.frustumCulled = false;
    this.o.renderOrder = 6;
    this.o.visible = false;
    this.o.userData.ajeno = true;
    s.add(this.o);
  }
  // L: [[ax, ay, az, bx, by, bz, grosor, fuerza]]
  frame(dt, cam, L) {
    this.o.visible = L.length > 0;
    if (!L.length) return;
    for (let r = 0; r < this.n; r++) {
      const q = L[r],
        k = this.k[r];
      if ((k.t -= dt) < 0) {
        // golpe nuevo: otro camino, a plena luz
        k.t = 0.09 + random() * 0.13;
        k.a = q && random() > 0.12 ? (q[7] ?? 1) * (0.75 + 0.45 * random()) : 0;
        if (k.a) this.traza(r, q, cam.position);
      } else k.a *= Math.exp(-13 * dt) * (random() < dt * 9 ? 1.9 : 1); // se apaga, con réplicas por el mismo camino
      const f = q ? min(1.3, k.a) : 0;
      for (let m = 0; m < 3; m++) {
        const base = (r + m * this.n) * (SEG + 1) * 2;
        for (let i = 0; i <= SEG; i++) {
          const b = (base + i * 2) * 2;
          this.u[b + 1] = this.u[b + 3] = m ? f * 0.6 * (1 - i / SEG) : f;
        }
      }
    }
    this.g.attributes.position.needsUpdate = this.g.attributes.q.needsUpdate = true;
  }
  traza(r, q, C) {
    A.set(q[0], q[1], q[2]);
    B.set(q[3], q[4], q[5]);
    this.cinta(r, C, (q[6] || 0.05) * 0.8);
    const tr = r * (SEG + 1) * 2,
      l = D.length();
    for (let m = 1; m < 3; m++) {
      // la rama nace en un punto del tronco y se abre hacia delante
      const k = (tr + Math.floor(SEG * (0.15 + 0.55 * random())) * 2) * 3;
      A.set((this.p[k] + this.p[k + 3]) / 2, (this.p[k + 1] + this.p[k + 4]) / 2, (this.p[k + 2] + this.p[k + 5]) / 2);
      D.set(q[3] - q[0], q[4] - q[1], q[5] - q[2]);
      B.copy(A).addScaledVector(D, 0.2 + 0.25 * random());
      const a = () => (random() - 0.5) * l * 0.55;
      B.set(B.x + a(), B.y + a(), B.z + a());
      this.cinta(r + m * this.n, C, (q[6] || 0.05) * 0.42);
    }
  }
  // de A a B: se parte por la mitad una y otra vez y cada mitad se desvía menos
  cinta(n, C, g) {
    D.copy(B).sub(A);
    const l = D.length(),
      base = n * (SEG + 1) * 2,
      am = min(0.3, 0.03 + l * 0.14);
    const N = [8, 16, SEG + 1].map((c, o) => {
      const e = am / 2 ** o;
      return Array.from({ length: (o < 2 ? c / 2 : c) + 1 }, () => [
        (random() - 0.5) * 2 * e,
        (random() - 0.5) * 2 * e,
        (random() - 0.5) * 2 * e,
      ]);
    });
    for (let i = 0; i <= SEG; i++) {
      const u = i / SEG,
        libre = sin(u * Math.PI) ** 0.5,
        k = (base + i * 2) * 3;
      Q.set(0, 0, 0);
      for (const c of N) {
        const x = u * (c.length - 1),
          a = min(c.length - 2, Math.floor(x)),
          h = x - a;
        Q.x += c[a][0] * (1 - h) + c[a + 1][0] * h;
        Q.y += c[a][1] * (1 - h) + c[a + 1][1] * h;
        Q.z += c[a][2] * (1 - h) + c[a + 1][2] * h;
      }
      P.copy(A).addScaledVector(D, u).addScaledVector(Q, libre);
      LADO.copy(P)
        .sub(C)
        .cross(D)
        .normalize()
        .multiplyScalar(g * (1.1 - 0.6 * u));
      this.p.set([P.x - LADO.x, P.y - LADO.y, P.z - LADO.z, P.x + LADO.x, P.y + LADO.y, P.z + LADO.z], k);
    }
  }
  quita() {
    this.o.removeFromParent();
    this.g.dispose();
    this.m.dispose();
  }
}
// Arcos que recorren un cuerpo, de hueso en hueso
const V = new THREE.Vector3(),
  W = new THREE.Vector3();
export function cuerpo(c, n, grosor = 0.05, fuerza = 1) {
  const H = ['head', 'armL', 'armR', 'foreL', 'foreR', 'body'].map((k) => c.bones[k]).filter(Boolean),
    L = [];
  for (let i = 0; i < n; i++) {
    const a = H[Math.floor(random() * H.length)],
      b = H[Math.floor(random() * H.length)];
    a.getWorldPosition(V);
    b.getWorldPosition(W);
    const r = () => (random() - 0.5) * 0.7;
    L.push([V.x + r() * 0.6, V.y + r() * 0.6, V.z + r() * 0.6, W.x + r(), W.y + r(), W.z + r(), grosor, fuerza]);
  }
  return L;
}
// Humo de cable quemado: unas bocanadas que suben y se abren
let HUMO = null;
const bocanada = () => {
  if (HUMO) return HUMO;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  for (let i = 0; i < 26; i++) {
    const a = random() * 6.28,
      r = random() * 30,
      x = 64 + Math.cos(a) * r,
      y = 64 + sin(a) * r,
      R = 14 + random() * 18,
      q = g.createRadialGradient(x, y, 0, x, y, R);
    q.addColorStop(0, 'rgba(255,255,255,.16)');
    q.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = q;
    g.fillRect(0, 0, 128, 128);
  }
  return (HUMO = new THREE.CanvasTexture(c));
};
export class Humo {
  constructor(s, n = 9) {
    this.o = new THREE.Group();
    this.o.userData.ajeno = true;
    this.L = Array.from({ length: n }, (_, i) => {
      const p = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: bocanada(),
          color: '#8f98a8',
          transparent: true,
          opacity: 0,
          depthWrite: false,
          rotation: i * 1.7,
        }),
      );
      p.userData = { x: random() - 0.5, z: random() - 0.5 };
      this.o.add(p);
      return p;
    });
    s.add(this.o);
  }
  // u: segundos desde que empezó a salir; h: de dónde sale
  frame(u, h) {
    this.o.visible = u > 0;
    this.L.forEach((p, i) => {
      const t = u - i * 0.13,
        a = t > 0 ? min(1, t * 3) * Math.exp(-t * 0.9) : 0;
      p.position.set(h.x + p.userData.x * (0.2 + t * 0.35), h.y - 0.25 + t * 0.55, h.z + p.userData.z * (0.2 + t * 0.35));
      p.scale.setScalar(0.35 + max0(t) * 0.7);
      p.material.opacity = a * 0.5;
      p.material.rotation += 0.004;
    });
  }
  quita() {
    this.o.removeFromParent();
    for (const p of this.L) p.material.dispose();
  }
}
const max0 = (v) => (v > 0 ? v : 0);
