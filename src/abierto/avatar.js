// Un personaje jugable: esqueleto propio, brazos y piernas con cinemática inversa, cara viva y accesorios.
// Las poses dicen dónde van manos, pies, cadera y cabeza; de aquí sale el resto.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { ASPECTOS, BRILLO, tejido, materialDe } from './aspectos.js';
const V3 = THREE.Vector3,
  Q4 = THREE.Quaternion;
let BASE = null;
export async function cargaCuerpo(url = 'assets/jugador.glb') {
  if (BASE) return BASE;
  const g = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url);
  g.scene.updateMatrixWorld(true);
  const H = {},
    B = { huesos: H, padre: {}, mallas: {}, acc: {} };
  let piel = null;
  g.scene.traverse((o) => {
    if (o.isBone) {
      H[o.name] = new V3().setFromMatrixPosition(o.matrixWorld);
      B.padre[o.name] = o.parent?.isBone ? o.parent.name : null;
    }
    if (o.isSkinnedMesh && !piel) piel = o;
  });
  const m4 = new THREE.Matrix4();
  g.scene.traverse((o) => {
    if (!o.isMesh) return;
    // a coordenadas del cuerpo en reposo, sin compresión
    const s = o.skeleton,
      geo = new THREE.BufferGeometry(),
      n = o.geometry.attributes.position.count,
      P = new Float32Array(n * 3),
      N = new Float32Array(n * 3),
      v = new V3();
    o.geometry.attributes.skinIndex &&
      m4
        .multiplyMatrices(
          s.bones[o.geometry.attributes.skinIndex.getX(0)].matrixWorld,
          s.boneInverses[o.geometry.attributes.skinIndex.getX(0)],
        )
        .multiply(o.bindMatrix);
    const nm = new THREE.Matrix3().getNormalMatrix(m4);
    for (let i = 0; i < n; i++) {
      v.fromBufferAttribute(o.geometry.attributes.position, i)
        .applyMatrix4(m4)
        .toArray(P, i * 3);
      v.fromBufferAttribute(o.geometry.attributes.normal, i)
        .applyMatrix3(nm)
        .normalize()
        .toArray(N, i * 3);
    }
    geo.setIndex(o.geometry.index);
    geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    geo.setAttribute('reposo', new THREE.BufferAttribute(P.slice(), 3));
    if (o.name === 'cuerpo') {
      const I = new Uint16Array(n * 4),
        W = new Float32Array(n * 4);
      for (let i = 0; i < n; i++)
        for (let k = 0; k < 4; k++) {
          I[i * 4 + k] = ORDEN.indexOf(s.bones[o.geometry.attributes.skinIndex.getComponent(i, k)].name);
          W[i * 4 + k] = o.geometry.attributes.skinWeight.getComponent(i, k);
        }
      geo.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4));
      geo.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4));
      B.cuerpo = geo;
    } else {
      const [sk, h, mt] = o.name === 'cabeza' ? ['cabeza', 'head', 'cabeza'] : o.name.split('__'),
        p = H[h];
      geo.translate(-p.x, -p.y, -p.z);
      (B.acc[sk] ||= []).push({ h, mt, geo });
    }
  });
  return (BASE = B);
}
const ORDEN = [
  'hips',
  'spine',
  'chest',
  'neck',
  'head',
  'armL',
  'foreL',
  'handL',
  'armR',
  'foreR',
  'handR',
  'legL',
  'shinL',
  'footL',
  'legR',
  'shinR',
  'footR',
  'alaL',
  'alaR',
];
// --- poses ---
export const NEUTRA = () => ({
  hip: [0, 0.85, 0],
  hr: [0, 0, 0],
  sp: [0, 0, 0],
  ch: [0, 0, 0],
  hd: [0, 0, 0],
  hL: [0.34, 0.86, 0.08],
  hR: [-0.34, 0.86, 0.08],
  eL: [0.5, -0.4, -1],
  eR: [-0.5, -0.4, -1],
  wL: [0, 0, 0],
  wR: [0, 0, 0],
  fL: [0.13, 0.1, 0, 0, 0.12],
  fR: [-0.13, 0.1, -0.02, 0, -0.12],
  kn: [0.12, 0.12],
  g: [0, 0, 0, 0, 0, 0],
  bo: [0.05, 0.6],
  oj: [0, 0, 0, 0],
});
export const mezcla = (a, b, w) => {
  if (w >= 1) return b;
  if (w <= 0) return a;
  const o = {};
  for (const k in a) o[k] = a[k].map((v, i) => v + ((b[k][i] ?? 0) - v) * w);
  return o;
};
const M4 = THREE.Matrix4,
  ojoGeo = new THREE.SphereGeometry(1, 24, 18),
  bocaGeo = new THREE.PlaneGeometry(2, 2, 12, 1);
function matOjo(tipo) {
  const C = { brasa: '#ffb020', estrella: '#ffffff', rubi: '#ff2a10' }[tipo];
  return new THREE.ShaderMaterial({
    uniforms: {
      m: { value: new THREE.Vector4() },
      col: { value: new THREE.Color(C || '#fff') },
      luz: { value: new THREE.Color('#fff') },
      g: { value: C ? 1 : tipo === 'boton' ? 2 : 0 },
    },
    vertexShader:
      'varying vec3 n,w;void main(){n=position;w=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 n,w;uniform vec4 m;uniform vec3 col,luz;uniform float g;
void main(){vec2 u=n.xy-m.xy*.42;float d=length(u);float lid=1.-m.z*2.1;float up=n.y+n.x*m.w*.55;
if(g>.5&&g<1.5){float l=smoothstep(lid+.05,lid,up)*smoothstep(-lid-.02,-lid+.05,n.y+.1);gl_FragColor=vec4(col*(.25+2.6*l*smoothstep(1.05,.2,length(n.xy))),1.);return;}
vec3 c=vec3(.95,.94,.9);if(g>1.5)c=vec3(.02);else{float ve=smoothstep(.55,1.,length(n.xy))*(.5+.5*sin(atan(n.y,n.x)*17.+4.*sin(length(n.xy)*9.)));c=mix(c,vec3(.62,.16,.12),ve*.5);c=mix(c,vec3(.19,.11,.06),smoothstep(.43,.4,d));c=mix(c,vec3(.01),smoothstep(.26,.23,d));}
float s=smoothstep(.17,.12,length(n.xy-m.xy*.42-vec2(.2,.24)));c=mix(c,vec3(1.),s);float k=.42+.58*clamp(dot(w,normalize(vec3(.3,.6,.8))),0.,1.);
if(up>lid&&g<1.5)c=vec3(.62,.4,.28)*.75;gl_FragColor=vec4((c*k+s*.35)*luz,1.);}`,
  });
}
const matBoca = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    uniforms: { b: { value: new THREE.Vector2(0.05, 0.6) }, luz: { value: new THREE.Color('#fff') } },
    vertexShader:
      'varying vec2 u;void main(){u=position.xy;vec3 p=position;p.z=-p.x*p.x*.32;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader: `varying vec2 u;uniform vec2 b;uniform vec3 luz;void main(){float x=u.x/.86,k=1.-x*x;if(k<0.)discard;float mid=b.y*(x*x-.45)*.62,a=mid+.05+b.x*.12*k,z=mid-.05-b.x*.85*k*sqrt(k);float e=min(a-u.y,u.y-z);float al=smoothstep(-.01,.03,e);if(al<.01)discard;vec3 c=vec3(.13,.01,.015);float t=smoothstep(.0,.03,.2*b.x+.02-(a-u.y))*step(.12,b.x);c=mix(c,vec3(.95,.93,.86),t);c=mix(c,vec3(.75,.16,.18),smoothstep(.02,.1,(z+b.x*.33*k)-u.y)*step(.25,b.x));gl_FragColor=vec4(c*(.35+.65*luz),al);}`,
  });
export class Avatar {
  constructor(aspecto = 'guardia', color = '#ffbf3f') {
    const B = BASE;
    this.root = new THREE.Group();
    this.giro = new THREE.Group(); // vueltas enteras alrededor del centro del cuerpo
    this.root.add(this.giro);
    this.h = {};
    this.huesos = ORDEN.map((n) => {
      const b = new THREE.Bone();
      b.name = n;
      this.h[n] = b;
      return b;
    });
    for (const n of ORDEN) {
      const p = B.padre[n],
        b = this.h[n];
      b.position.copy(B.huesos[n]);
      if (p) {
        b.position.sub(B.huesos[p]);
        this.h[p].add(b);
      } else this.giro.add(b);
    }
    this.inv = ORDEN.map((n) => new M4().makeTranslation(-B.huesos[n].x, -B.huesos[n].y, -B.huesos[n].z));
    this.sk = new THREE.Skeleton(this.huesos, this.inv);
    this.cuerpo = new THREE.SkinnedMesh(B.cuerpo, null);
    this.cuerpo.frustumCulled = false;
    this.cuerpo.castShadow = this.cuerpo.receiveShadow = true;
    this.cuerpo.bind(this.sk, new M4());
    this.giro.add(this.cuerpo);
    this.piezas = [];
    this.pose = NEUTRA();
    this.t = Math.random() * 9;
    this.late = 0;
    this.par = 2;
    this.capa = null;
    // medidas y ejes de reposo para la cinemática inversa
    this.ik = {};
    for (const s of ['L', 'R']) {
      this.ik['a' + s] = this.cadena('arm' + s, 'fore' + s, 'hand' + s, new V3(0, 0, -1));
      this.ik['p' + s] = this.cadena('leg' + s, 'shin' + s, 'foot' + s, new V3(0, 0, 1));
    }
    this.h.head.scale.setScalar(0.9); // proporciones de persona adulta
    this.viste(aspecto, color);
  }
  cadena(a, b, c, polo) {
    const H = BASE.huesos,
      d1 = H[b].clone().sub(H[a]),
      d2 = H[c].clone().sub(H[b]),
      base = (d) => {
        const x = d.clone().normalize(),
          n = x.clone().cross(polo).normalize();
        return new Q4().setFromRotationMatrix(new M4().makeBasis(x, n, x.clone().cross(n))).invert();
      };
    return { a: this.h[a], b: this.h[b], c: this.h[c], l1: d1.length(), l2: d2.length(), q1: base(d1), q2: base(d2) };
  }
  viste(k, color) {
    if (!ASPECTOS[k]) k = 'guardia';
    if (this.k === k && this.color === color) return;
    for (const m of this.piezas) m.removeFromParent();
    this.piezas = [];
    this.mats = [];
    this.k = k;
    this.color = color;
    const A = ASPECTOS[k],
      c = A.c.map((v) => '#' + new THREE.Color(v).multiplyScalar(0.62).getHexString()); // ropa gastada, no de juguete
    const m = tejido(A.est, c, false);
    this.cuerpo.material = m;
    this.mats.push(m);
    const cab = [...(BASE.acc[A.base || k] || [])];
    if (!A.sin) cab.push(...BASE.acc.cabeza);
    const cache = {};
    this.capa = null;
    for (const q of cab) {
      const mt =
          q.mt === 'cabeza'
            ? (cache.cabeza ||= [2, 4, 11].includes(A.est)
                ? tejido(A.est, [A.cab], true)
                : A.est === 5
                  ? new THREE.MeshStandardMaterial({ color: A.cab, roughness: 0.3, metalness: 0.9 })
                  : tejido(14, [A.cab], true))
            : (cache[q.mt] ||= materialDe(A.base || k, q.mt)),
        o = new THREE.Mesh(q.geo, mt);
      o.castShadow = !mt.transparent;
      o.receiveShadow = !mt.transparent;
      this.h[q.h].add(o);
      this.piezas.push(o);
      if (q.mt === 'capa') this.capa = o;
    }
    this.mats.push(...Object.values(cache));
    this.ojos = this.boca = this.visor = null;
    const H = BASE.huesos.head;
    if (A.ojos) {
      const [x, y, z, r, t] = A.ojos;
      this.ojoM = matOjo(t);
      this.ojos = [1, -1].map((s) => {
        const o = new THREE.Mesh(ojoGeo, this.ojoM);
        o.position.set(s * x - H.x, y - H.y, z - H.z);
        o.scale.set(r * 0.76, r * 0.78, r * 0.54);
        o.rotation.y = s * 0.2;
        if (s < 0) o.userData.espejo = 1;
        this.h.head.add(o);
        this.piezas.push(o);
        return o;
      });
    }
    if (A.boca) {
      this.bocaM = matBoca();
      this.boca = new THREE.Mesh(bocaGeo, this.bocaM);
      this.boca.position.set(0, A.boca[0] - H.y, A.boca[1] - H.z);
      this.boca.scale.set(0.062, 0.062, 0.062);
      this.h.head.add(this.boca);
      this.piezas.push(this.boca);
    }
    if (A.cara === 'visor') {
      this.visor = new THREE.Mesh(
        new THREE.SphereGeometry(0.2165, 40, 24, Math.PI * 0.18, Math.PI * 0.64, Math.PI * 0.36, Math.PI * 0.27),
        new THREE.ShaderMaterial({
          uniforms: { uT: { value: 0 }, uA: { value: 0 }, m: { value: new THREE.Vector4() } },
          vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader: `varying vec2 u;uniform float uT,uA;uniform vec4 m;vec3 h(float a){return clamp(abs(fract(a+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);}
void main(){vec2 p=(u-.5)*vec2(2.,1.1);p.x=abs(p.x);float d=9.;vec2 q=p-vec2(.38,.02);q-=m.xy*vec2(.05,.05);d=abs(length(q*vec2(1.,1.15-m.z*.5))-.17);if(q.y<-.02)d=9.;d=min(d,length(vec2(max(abs(p.x)-.12,0.),p.y+.3+p.x*p.x*-1.2-uA*.05)));float g=smoothstep(.045,.02,d)+.3*exp(-d*14.);vec3 c=h(uT*.1+u.x*.3)*g*2.+vec3(.012,.012,.02);c*=.85+.15*sin(u.y*160.);gl_FragColor=vec4(c,1.);}`,
        }),
      );
      this.visor.position.set(0, 1.62 - H.y, 0.012 - H.z);
      this.h.head.add(this.visor);
      this.piezas.push(this.visor);
    }
  }
  // coloca un hueso con orientación «del mundo del personaje»
  pon(b, q) {
    b.parent.getWorldQuaternion(QA).invert();
    b.quaternion.copy(QA.multiply(q));
    b.updateMatrixWorld(true);
  }
  tira(K, T, polo) {
    const A = VA.setFromMatrixPosition(K.a.matrixWorld),
      d = VB.copy(T).sub(A),
      L = Math.min(d.length(), (K.l1 + K.l2) * 0.999) || 1e-4;
    d.normalize();
    const n = VC.copy(d).cross(polo);
    if (n.lengthSq() < 1e-6) n.set(1, 0, 0);
    n.normalize();
    const up = VD.copy(n).cross(d), // hacia el polo
      c = Math.max(-1, Math.min(1, (K.l1 * K.l1 + L * L - K.l2 * K.l2) / (2 * K.l1 * L))),
      s = Math.sqrt(1 - c * c),
      codo = VE.copy(d)
        .multiplyScalar(c * K.l1)
        .addScaledVector(up, s * K.l1),
      d1 = VF.copy(codo).normalize(),
      d2 = VG.copy(d).multiplyScalar(L).sub(codo).normalize();
    MA.makeBasis(d1, n, VH.copy(d1).cross(n));
    this.pon(K.a, QB.setFromRotationMatrix(MA).multiply(K.q1));
    MA.makeBasis(d2, n, VH.copy(d2).cross(n));
    this.pon(K.b, QB.setFromRotationMatrix(MA).multiply(K.q2));
  }
  aplica(p) {
    this.pose = p;
    const h = this.h,
      R = this.root,
      s = R.scale.x;
    // el cálculo se hace con el personaje en el origen y luego se lleva a su sitio
    const px = R.position.clone(),
      pr = R.quaternion.clone();
    R.position.set(0, 0, 0);
    R.quaternion.identity();
    R.scale.set(1, 1, 1);
    const g = this.giro,
      cy = 0.92;
    g.quaternion.identity();
    g.position.set(0, 0, 0);
    R.updateMatrixWorld(true);
    h.hips.position.set(...p.hip);
    h.hips.rotation.set(p.hr[0], p.hr[1], p.hr[2], 'YXZ');
    h.spine.rotation.set(p.sp[0], p.sp[1], p.sp[2], 'YXZ');
    h.chest.rotation.set(p.ch[0], p.ch[1], p.ch[2], 'YXZ');
    h.neck.rotation.set(p.hd[0] * 0.4, p.hd[1] * 0.4, p.hd[2] * 0.4, 'YXZ');
    h.head.rotation.set(p.hd[0] * 0.6, p.hd[1] * 0.6, p.hd[2] * 0.6, 'YXZ');
    h.hips.updateMatrixWorld(true);
    for (const [k, q] of [
      ['L', 1],
      ['R', -1],
    ]) {
      const m = p['h' + k];
      this.tira(this.ik['a' + k], VT.set(m[0], m[1], m[2]), VP.set(...p['e' + k]).normalize());
      h['hand' + k].rotation.set(...p['w' + k]);
      const f = p['f' + k],
        yaw = f[4],
        kn = p.kn[q > 0 ? 0 : 1];
      this.tira(this.ik['p' + k], VT.set(f[0], f[1], f[2]), VP.set(Math.sin(yaw * 0.7) + q * kn, 0, Math.cos(yaw * 0.7)).normalize());
      this.pon(h['foot' + k], QB.setFromEuler(EA.set(f[3], yaw, 0, 'YXZ')));
    }
    if (p.g.some((v) => v)) {
      g.quaternion.setFromEuler(EA.set(p.g[3], p.g[4], p.g[5], 'YXZ'));
      g.position
        .set(0, cy, 0)
        .sub(VT.set(0, cy, 0).applyQuaternion(g.quaternion))
        .add(VP.set(p.g[0], p.g[1], p.g[2]));
    }
    R.position.copy(px);
    R.quaternion.copy(pr);
    R.scale.setScalar(s);
  }
  // cara, materiales y cosas que cuelgan
  vive(dt, { luz = null, late = 0, aleteo = 0, vel = 0 } = {}) {
    this.t += dt;
    this.par -= dt;
    if (this.par < -0.13) this.par = 1.5 + Math.random() * 3.5;
    const p = this.pose,
      ce = Math.max(p.oj[2], this.par < 0 ? 1 : 0, (1 - BRILLO.value) * 0.48), // de servicio, ojos cansados
      sr = Math.min(1, Math.max(0, (1 - BRILLO.value) * 1.7)); // y a nadie le da por sonreír
    this.late += (late - this.late) * (1 - Math.exp(-14 * dt));
    if (this.ojos) {
      const u = this.ojoM.uniforms;
      u.m.value.set(p.oj[0], p.oj[1], ce, 0);
      if (luz) u.luz.value.copy(luz);
      for (const o of this.ojos) o.rotation.z = (o.userData.espejo ? 1 : -1) * p.oj[3];
    }
    if (this.boca) {
      this.bocaM.uniforms.b.value.set(p.bo[0] + 0.05 * sr, p.bo[1] > 0 ? p.bo[1] * (1 - sr) - 0.4 * sr : p.bo[1]);
      if (luz) this.bocaM.uniforms.luz.value.copy(luz);
    }
    if (this.visor) {
      this.visor.material.uniforms.uT.value = this.t;
      this.visor.material.uniforms.uA.value = this.late;
      this.visor.material.uniforms.m.value.set(p.oj[0], p.oj[1], ce, 0);
    }
    for (const m of this.mats) {
      const u = m.userData.u;
      if (u) {
        u.uT.value = this.t % 600;
        u.uA.value = this.late;
      } else if (this.k === 'neon' && m.emissiveIntensity > 1) m.emissive.setHSL((this.t * 0.1) % 1, 1, 0.55);
      else if (this.k === 'calabaza' && m.emissiveIntensity > 1)
        m.emissiveIntensity = 2.4 + Math.sin(this.t * 17) * 0.4 + Math.sin(this.t * 31) * 0.3;
    }
    const a = 0.25 + Math.sin(this.t * (aleteo ? 26 : 2.4)) * (aleteo ? 0.75 : 0.12);
    this.h.alaL.rotation.y = -a;
    this.h.alaR.rotation.y = a;
    if (this.capa) this.capa.rotation.x = 0.06 + Math.min(1.0, vel * 0.1) + Math.sin(this.t * (3 + vel)) * 0.05;
  }
  quita() {
    this.root.removeFromParent();
    for (const m of this.mats) m.dispose();
    this.sk.dispose();
  }
}
const QA = new Q4(),
  QB = new Q4(),
  MA = new M4(),
  EA = new THREE.Euler(),
  [VA, VB, VC, VD, VE, VF, VG, VH, VT, VP] = Array.from({ length: 10 }, () => new V3());
