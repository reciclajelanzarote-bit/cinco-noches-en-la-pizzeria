// Los espejos de los baños reflejan de verdad. Y a veces reflejan a alguien que no está en la sala.
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { Piezas, T } from '../abierto/escena.js';
const { sin, min, max, random } = Math;
const X = -15.855,
  Z = 6;
const SHADER = {
  name: 'espejo',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } },
  vertexShader:
    'uniform mat4 textureMatrix;varying vec4 v;varying vec3 w;void main(){v=textureMatrix*vec4(position,1.);w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  // azogue picado por los bordes, vaho, chorretones y una raja
  fragmentShader: `uniform vec3 color;uniform sampler2D tDiffuse;varying vec4 v;varying vec3 w;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=w.xy;float k=floor((p.x+2.25)/1.5);vec2 q=vec2(mod(p.x+2.25,1.5)-.75,p.y);
float b=min(.6-abs(q.x),.63-abs(q.y)),m=n(p*9.)*.6+n(p*23.)*.4;
float r=abs(q.y+.1+q.x*.7+.06*n(p*14.))-.002;float raja=(k>1.5)?smoothstep(.006,.0,r):0.;
vec4 u=v;u.xy+=((k>1.5&&q.y+.1+q.x*.7>0.)?vec2(.02,.012):vec2(0.))*u.w+(m-.5)*.006*u.w;
vec3 c=texture2DProj(tDiffuse,u).rgb*vec3(1.02,1.2,1.12);
float picado=smoothstep(.11,.0,b+(m-.5)*.12),vaho=smoothstep(.45,.8,n(p*3.1+7.))*.35,ch=smoothstep(.7,.95,n(vec2(p.x*34.,p.y*1.6)))*.35;
c=mix(c,vec3(.02,.024,.02),picado);c*=1.-vaho*.6-ch;c+=vec3(.012,.018,.016)*vaho;c=mix(c,vec3(.001),raja);
gl_FragColor=vec4(c,1.);}`,
};
export class Espejos {
  constructor(s, mat, sabana, calidad = 2) {
    const gs = [-1, 0, 1].map((i) => new THREE.PlaneGeometry(1.2, 1.26).translate(i * 1.5, 0, 0)),
      g = new THREE.BufferGeometry(),
      P = [],
      N = [],
      U = [],
      I = [];
    gs.forEach((q, k) => {
      P.push(...q.attributes.position.array);
      N.push(...q.attributes.normal.array);
      U.push(...q.attributes.uv.array);
      I.push(...[...q.index.array].map((i) => i + k * 4));
      q.dispose();
    });
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    g.setIndex(I);
    this.o = new Reflector(g, {
      textureWidth: 512 * calidad,
      textureHeight: 256 * calidad,
      clipBias: 0.003,
      multisample: 0,
      shader: SHADER,
    });
    this.o.position.set(X, 1.88, Z);
    this.o.rotation.y = Math.PI / 2;
    // la figura solo está mientras se pinta el reflejo: al volverte no hay nadie
    const pinta = this.o.onBeforeRender;
    this.o.onBeforeRender = (...a) => {
      this.f.visible = this.hay;
      pinta.apply(this.o, a);
      this.f.visible = false;
    };
    this.hay = false;
    this.o.userData.ajeno = true;
    this.o.visible = false;
    s.add(this.o);
    // quien solo existe al otro lado
    const Q = new Piezas();
    sabana(Q, random, { h: 1.95, c: '#b0a890' });
    for (const a of [-1, 1]) Q.esf(a * 0.052, 1.76, 0.165, 0.016, T.luz, '#ffb060', { ex: 2.2, n: 8, n2: 6 });
    this.f = new THREE.Group();
    this.f.add(...[Q.malla(mat)].flat().filter(Boolean));
    this.f.traverse((o) => ((o.userData.ajeno = true), (o.castShadow = false)));
    this.f.visible = false;
    s.add(this.f);
    this.n = 0;
    this.vio = 0;
    this.esp = 2.5;
  }
  // p: quien juega; cy: hacia dónde mira. Devuelve algo cuando pasa algo que se oye
  frame(dt, p, cy) {
    const dx = p.x - X,
      dz = p.z - Z,
      cerca = dx > 0.2 && dx < 7.8 && Math.abs(dz) < 3.9;
    // detrás de la pared o de espaldas no se dibuja
    this.o.visible = cerca && sin(cy) < 0.72;
    if (!cerca) return ((this.hay = false), (this.esp = max(this.esp, 1)), null);
    const mira = sin(cy) < -0.45 && dx < 5.5;
    if (this.n > 3) return null;
    if (!mira) {
      // cada vez que apartas la vista, está un paso más cerca
      if (this.hay) {
        this.hay = false;
        this.n++;
        this.esp = this.n > 3 ? 1e9 : 0.5;
        if (this.n > 3) return 'fin';
      }
      this.esp -= dt;
      return null;
    }
    if (!this.hay) {
      if ((this.esp -= dt) > 0) return null;
      const d = [2.5, 1.7, 1.05, 0.6][this.n],
        x = min(-8.7, p.x + d),
        // al espejo que miras, y dentro del marco
        zv = p.z - (Math.cos(cy) / sin(cy)) * dx,
        zm = max(4.5, min(7.5, 4.5 + 1.5 * Math.round((zv - 4.5) / 1.5))) + (this.n % 2 ? -0.05 : -0.2),
        z = p.z + ((zm - p.z) * (dx + x - X)) / dx;
      this.f.position.set(x, 0, max(2.6, min(9.4, z)));
      this.f.rotation.y = Math.atan2(X - x, Z - this.f.position.z);
      this.hay = true;
      this.vio = 0;
      return this.n ? 'cerca' : 'primera';
    }
    this.vio += dt;
    this.f.rotation.z = sin(this.vio * 0.8) * 0.02;
    return null;
  }
  quita() {
    this.o.removeFromParent();
    this.o.dispose();
    this.o.geometry.dispose();
    this.f.removeFromParent();
    this.f.traverse((o) => o.geometry?.dispose());
  }
}
