// Chispas, polvo, confeti, explosiones y estelas. Todo en dos dibujos.
import * as THREE from 'three';
const N = 900;
export class Efectos {
  constructor(s) {
    this.s = s;
    const g = (this.g = new THREE.BufferGeometry());
    this.p = new Float32Array(N * 3).fill(-99);
    this.c = new Float32Array(N * 4);
    this.z = new Float32Array(N * 2);
    this.v = new Float32Array(N * 3);
    this.l = new Float32Array(N * 4); // vida, vida total, gravedad, roce
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('c', new THREE.BufferAttribute(this.c, 4).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('z', new THREE.BufferAttribute(this.z, 2).setUsage(THREE.DynamicDrawUsage));
    this.m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { h: { value: 700 } },
      vertexShader:
        'attribute vec4 c;attribute vec2 z;varying vec4 k;varying float q;uniform float h;void main(){k=c;q=z.y;vec4 m=modelViewMatrix*vec4(position,1.);k.a*=smoothstep(.8,4.5,-m.z);gl_Position=projectionMatrix*m;gl_PointSize=min(z.x*h/max(-m.z,.3),260.);}',
      fragmentShader: `varying vec4 k;varying float q;void main(){vec2 u=gl_PointCoord-.5;float r=length(u),a;if(q<.5)a=smoothstep(.5,.0,r);else if(q<1.5)a=smoothstep(.5,.1,r)*.55;else if(q<2.5){a=step(max(abs(u.x),abs(u.y)*1.6),.4);}else{float t=atan(u.y,u.x)-1.5708;float s=cos(floor(.5+t/1.2566)*1.2566-t)*r;a=smoothstep(.24,.2,s);}
if(a<.01)discard;gl_FragColor=vec4(k.rgb,k.a*a);}`,
    });
    this.o = new THREE.Points(g, this.m);
    this.o.frustumCulled = false;
    this.o.renderOrder = 4;
    s.add(this.o);
    this.i = 0;
    this.on = [];
    this.col = new THREE.Color();
  }
  // tipo: 0 brillo, 1 humo, 2 confeti, 3 estrella
  echa(
    x,
    y,
    z,
    n,
    { col = ['#ffd27a'], v = 4, up = 2, g = 9, vida = 0.7, tam = 0.12, tipo = 0, roce = 1.2, ancho = 0.2, luz = 1, a = 1 } = {},
  ) {
    for (let k = 0; k < n; k++) {
      const i = (this.i = (this.i + 1) % N),
        t = Math.random() * 6.283,
        u = Math.random() * 2 - 1,
        r = Math.sqrt(1 - u * u),
        s = v * (0.35 + Math.random() * 0.65);
      this.p.set([x + Math.cos(t) * r * ancho, y + u * ancho, z + Math.sin(t) * r * ancho], i * 3);
      this.v.set([Math.cos(t) * r * s, u * s * 0.6 + up * (0.5 + Math.random()), Math.sin(t) * r * s], i * 3);
      this.col.set(col[Math.floor(Math.random() * col.length)]).multiplyScalar(luz);
      this.c.set([this.col.r, this.col.g, this.col.b, a], i * 4);
      this.z.set([tam * (0.6 + Math.random() * 0.8), tipo], i * 2);
      const L = vida * (0.6 + Math.random() * 0.7);
      this.l.set([L, L, g, roce], i * 4);
    }
  }
  onda(x, y, z, R, color, vida = 0.5) {
    const o = new THREE.Mesh(
      new THREE.RingGeometry(0.9, 1, 56).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      }),
    );
    o.position.set(x, y + 0.1, z);
    this.s.add(o);
    this.on.push({ o, t: 0, vida, R });
  }
  paso(dt, h) {
    this.m.uniforms.h.value = h;
    for (let i = 0; i < N; i++) {
      const q = i * 4;
      if (this.l[q] <= 0) continue;
      this.l[q] -= dt;
      const k = i * 3;
      if (this.l[q] <= 0) {
        this.p[k + 1] = -99;
        continue;
      }
      const e = Math.exp(-this.l[q + 3] * dt);
      this.v[k] *= e;
      this.v[k + 2] *= e;
      this.v[k + 1] = this.v[k + 1] * e - this.l[q + 2] * dt;
      this.p[k] += this.v[k] * dt;
      this.p[k + 1] += this.v[k + 1] * dt;
      this.p[k + 2] += this.v[k + 2] * dt;
      if (this.p[k + 1] < 0.04 && this.l[q + 2] > 0) {
        this.p[k + 1] = 0.04;
        this.v[k + 1] *= -0.45;
      }
      const f = this.l[q] / this.l[q + 1];
      this.c[q + 3] = Math.min(1, f * 2);
      if (this.z[i * 2 + 1] === 1) this.z[i * 2] += dt * 1.3;
    }
    for (const a of ['position', 'c', 'z']) this.g.attributes[a].needsUpdate = true;
    for (const w of this.on) {
      w.t += dt;
      const u = w.t / w.vida,
        r = w.R * (1 - (1 - u) ** 3);
      w.o.scale.set(r, 1, r);
      w.o.material.opacity = 1 - u;
      if (u >= 1) {
        w.o.removeFromParent();
        w.o.geometry.dispose();
        w.o.material.dispose();
        w.fin = 1;
      }
    }
    this.on = this.on.filter((w) => !w.fin);
  }
}
