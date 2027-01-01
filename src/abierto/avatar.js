// Un personaje jugable: esqueleto propio, brazos y piernas con cinemática inversa, cara viva y accesorios.
// Las poses dicen dónde van manos, pies, cadera y cabeza; de aquí sale el resto.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { ASPECTOS, BRILLO, tejido, materialDe, apaga } from './aspectos.js';
import { Piezas, T } from './escena.js';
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
    const parte = o.name.split('__');
    if (o.name === 'cuerpo') adelgaza(geo, s, o.geometry, H);
    else if (o.name === 'cabeza') esculpe(geo);
    else if (['hips', 'spine', 'chest'].includes(parte[1])) for (let i = 0; i < n; i++) talle(v.fromArray(P, i * 3)).toArray(P, i * 3);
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
const paso = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
// torso de persona: cintura recogida y menos barril
function talle(v) {
  v.x *= 1.02 - 0.13 * Math.exp(-(((v.y - 1.01) / 0.1) ** 2)) - 0.06 * paso(1.0, 0.86, v.y);
  v.z = -0.008 + (v.z + 0.008) * 0.88;
  return v;
}
// brazos, piernas y manos más finos, cada vértice alrededor de los huesos que lo mueven
const GRUESO = { arm: [0.76, 'fore'], fore: [0.76, 'hand'], hand: [0.82], leg: [0.85, 'shin'], shin: [0.83, 'foot'], foot: [0.9] };
function adelgaza(geo, sk, src, H) {
  const P = geo.attributes.position,
    I = src.attributes.skinIndex,
    W = src.attributes.skinWeight,
    p = new V3(),
    q = new V3(),
    d = new V3(),
    o = new V3();
  for (let i = 0; i < P.count; i++) {
    p.fromBufferAttribute(P, i);
    o.set(0, 0, 0);
    let suma = 0;
    for (let k = 0; k < 4; k++) {
      const w = W.getComponent(i, k);
      if (!w) continue;
      const nom = sk.bones[I.getComponent(i, k)].name,
        lado = nom.slice(-1),
        g = GRUESO[nom.slice(0, -1)];
      if (g) {
        const a = H[nom];
        q.copy(a);
        if (g[1]) {
          q.copy(H[g[1] + lado]).sub(a);
          const t = Math.max(0, Math.min(1, d.copy(p).sub(a).dot(q) / q.lengthSq()));
          q.multiplyScalar(t).add(a);
        }
        q.lerp(p, g[0]);
      } else if (nom === 'neck') q.set(p.x * 0.9, p.y, -0.012 + (p.z + 0.012) * 0.9);
      else if (nom === 'hips' || nom === 'spine' || nom === 'chest') talle(q.copy(p));
      else q.copy(p);
      o.addScaledVector(q, w);
      suma += w;
    }
    if (suma) P.setXYZ(i, o.x / suma, o.y / suma, o.z / suma);
  }
  geo.computeVertexNormals();
}
// una cara con huesos: puente de la nariz, ceja, cuencas, mejillas hundidas y mentón
function esculpe(geo) {
  const P = geo.attributes.position,
    b = (d, r) => Math.exp(-((d / r) ** 2));
  for (let i = 0; i < P.count; i++) {
    let x = P.getX(i),
      y = P.getY(i),
      z = P.getZ(i);
    const f = paso(0.04, 0.13, z),
      ax = Math.abs(x);
    z += f * (0.026 * b(x, 0.017) * b(y - 1.572, 0.028) + 0.012 * b(x, 0.035) * b(y - 1.552, 0.014)); // nariz
    z += f * 0.013 * b(y - 1.634, 0.014) * b(ax - 0.055, 0.055); // ceja
    z -= f * 0.02 * b(Math.hypot(ax - 0.066, (y - 1.6) * 1.4), 0.03); // cuencas
    z -= f * 0.018 * b(Math.hypot(ax - 0.11, y - 1.522), 0.035); // mejillas
    z += f * 0.012 * b(Math.hypot(ax - 0.11, y - 1.57), 0.025); // pómulos
    z += f * 0.014 * b(x, 0.05) * b(y - 1.462, 0.022); // mentón
    x *= 1 - 0.14 * paso(1.57, 1.46, y) * f; // la cara se estrecha hacia la barbilla
    P.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
}
// lo que sobresale la piel en un punto de la cara
function piel(geo, x, y) {
  const P = geo.attributes.position;
  let s = 0,
    r = 0;
  for (let i = 0; i < P.count; i++) {
    const z = P.getZ(i);
    if (z < 0.08) continue;
    const w = Math.exp(-((P.getX(i) - x) ** 2 + (P.getY(i) - y) ** 2) / 0.0001);
    s += w;
    r += w * z;
  }
  return s ? r / s : 0.16;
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
// ojos de persona: pequeños, hundidos, con el párpado caído; los de brasa, rubí y estrella siguen brillando
const ANCHO = 0.78,
  ALTO = 0.52;
function matOjo(tipo, parpado) {
  const C = { brasa: '#ffb020', estrella: '#dfe6ff', rubi: '#ff2a10' }[tipo];
  return new THREE.ShaderMaterial({
    uniforms: {
      m: { value: new THREE.Vector4() },
      col: { value: new THREE.Color(C || '#fff') },
      luz: { value: new THREE.Color('#fff') },
      par: { value: new THREE.Color(parpado) },
      g: { value: C ? 1 : tipo === 'boton' ? 2 : 0 },
    },
    vertexShader:
      'varying vec3 n,w;void main(){n=position;w=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 n,w;uniform vec4 m;uniform vec3 col,luz,par;uniform float g;
void main(){vec2 u=n.xy-m.xy*.3;float d=length(u*vec2(1.5,1.));float lid=.74-m.z*1.6-.22*n.x*n.x;float up=n.y+n.x*m.w*.55;
if(g>.5&&g<1.5){float l=smoothstep(lid+.08,lid-.04,up);float p=smoothstep(.55,.12,d);gl_FragColor=vec4(mix(vec3(.015),col*(.2+2.6*p),l*smoothstep(.95,.3,d)),1.);return;}
vec3 c=vec3(.66,.6,.54);if(g>1.5)c=vec3(.012);else{c=mix(c,vec3(.26,.07,.06),smoothstep(.45,1.,abs(n.x))*.45);c=mix(c,vec3(.085,.06,.045),smoothstep(.56,.49,d));c=mix(c,vec3(.004),smoothstep(.27,.21,d));c*=1.-.5*smoothstep(lid-.5,lid,up);}
float s=smoothstep(.12,.05,length((n.xy-m.xy*.3)*vec2(1.5,1.)-vec2(.18,.16)))*.55;float k=.42+.6*clamp(dot(w,normalize(vec3(.3,.5,.8))),0.,1.);
float cu=smoothstep(lid-.04,lid+.06,up),ab=smoothstep(-.7,-.9,n.y);if(g<1.5){c=mix(c,par*.62,max(cu,ab));c=mix(c,par*.16,smoothstep(.13,.04,abs(up-lid))*.85);s*=1.-max(cu,ab);}
gl_FragColor=vec4((c*k+s*.35)*luz,1.);}`,
  });
}
const matBoca = (labio) =>
  new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    uniforms: {
      b: { value: new THREE.Vector2(0.05, 0) },
      luz: { value: new THREE.Color('#fff') },
      lab: { value: new THREE.Color(labio) },
    },
    vertexShader:
      'varying vec2 u;void main(){u=position.xy;vec3 p=position;p.z=-p.x*p.x*.32;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader: `varying vec2 u;uniform vec2 b;uniform vec3 luz,lab;void main(){float x=u.x/.68,k=1.-x*x;if(k<0.)discard;float mid=b.y*(x*x-.4)*.3+.012*cos(x*9.)*k,h=b.x*k;
float a=mid+h*.1,z=mid-h*.6;float in_=smoothstep(-.008,.012,min(a-u.y,u.y-z));
float sup=smoothstep(.02,0.,u.y-a-(.075+.018*cos(x*7.))*sqrt(k))*step(a,u.y),inf=smoothstep(.025,0.,z-u.y-.1*k)*step(u.y,z);
vec3 c=lab*(sup>0.?.6:.82)*(.9+.2*fract(sin(floor(u.x*70.)*9.1)*43.));
vec3 bo=vec3(.035,.004,.004);bo=mix(bo,vec3(.3,.25,.17),step(a-u.y,.05)*step(.2,b.x)*step(.2,fract(u.x*9.5)));c=mix(c,bo,in_);
float li=smoothstep(.02,.004,abs(u.y-mid))*(1.-in_);c=mix(c,lab*.18,li);
float al=max(max(in_,li),max(sup,inf)*.92)*smoothstep(0.,.25,k);if(al<.01)discard;gl_FragColor=vec4(c*(.2+.6*luz),al);}`,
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
    this.h.head.position.y += 0.004;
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
      persona = !A.sin,
      tez = apaga(A.cab || A.c[4], 0.62, 0.86),
      c = A.c.map((v, i) => (i === 4 && persona && /^#[c-f]|^#a9/.test(v) ? tez : apaga(v, 0.66, 0.7))); // ropa gastada, no de juguete
    // cabeza de adulto: estrecha y pequeña; las de disfraz, algo más grandes
    this.h.head.scale.set(...(persona ? [0.625, 0.74, 0.67] : [0.74, 0.76, 0.74]));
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
                ? tejido(A.est, [apaga(A.cab, 0.75, 0.75)], true)
                : A.est === 5
                  ? new THREE.MeshStandardMaterial({ color: A.cab, roughness: 0.3, metalness: 0.9 })
                  : tejido(14, [tez], true))
            : (cache[q.mt] ||= materialDe(q.mt === 'tela' || q.mt === 'pelo' ? k : A.base || k, q.mt)),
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
      const [x, y, z, r, t] = A.ojos,
        cara = cab.find((q) => q.mt === 'cabeza'),
        // apenas asoman de la cuenca
        grosor = persona && cara ? 0.32 : 0.54,
        hondo = persona && cara ? piel(cara.geo, x - H.x, y - H.y) + 0.007 - r * grosor : z - H.z,
        parp = persona ? tez : apaga({ pizza: '#c07a20', astro: '#b08a28' }[k] || A.c[0], 0.7, 0.7);
      this.ojoM = matOjo(t, parp);
      this.ojos = [1, -1].map((s) => {
        const o = new THREE.Mesh(ojoGeo, this.ojoM);
        o.position.set(s * x - H.x, y - H.y, hondo);
        o.scale.set(r * 0.76 * ANCHO, r * 0.78 * ALTO, r * grosor);
        o.userData.z = z - H.z;
        o.rotation.y = s * 0.2;
        if (s < 0) o.userData.espejo = 1;
        this.h.head.add(o);
        this.piezas.push(o);
        return o;
      });
    }
    if (A.boca) {
      this.bocaM = matBoca(apaga(persona ? A.cab || A.c[4] : '#7a3a30', persona ? 0.62 : 0.6, persona ? 0.66 : 0.6));
      this.boca = new THREE.Mesh(bocaGeo, this.bocaM);
      const cara = persona && cab.find((q) => q.mt === 'cabeza');
      this.boca.position.set(0, A.boca[0] - H.y, cara ? piel(cara.geo, 0, A.boca[0] - H.y) + 0.0045 : A.boca[1] - H.z);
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
      for (const o of this.ojos) {
        o.rotation.z = (o.userData.espejo ? 1 : -1) * p.oj[3];
        // el doble le cambia el material: ahí los ojos vuelven a ser dos huecos grandes
        if (o.material !== this.ojoM && !o.userData.hueco) {
          o.userData.hueco = 1;
          o.scale.x /= ANCHO;
          o.scale.y /= ALTO;
          o.position.z = o.userData.z - 0.014;
        }
      }
    }
    if (this.boca) {
      // como mucho media sonrisa apagada
      this.bocaM.uniforms.b.value.set(p.bo[0] * 0.7, Math.min(0.12, p.bo[1] > 0 ? p.bo[1] * (1 - sr) - 0.4 * sr : p.bo[1]));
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

// ---------- lo que se lleva en las manos: la linterna en la derecha, el bate en la izquierda ----------
const sinSombra = (m) => ((m.castShadow = false), m);
const hecho = (mat, f) => {
  const P = new Piezas();
  f(P);
  return sinSombra(P.malla(mat));
};
// colores de la mano y de la manga según el aspecto
function tonos(k) {
  const A = ASPECTOS[k] || ASPECTOS.guardia;
  return [apaga(A.cab || A.c[4], 0.7, 0.85), apaga(A.c[0], 0.75, 0.8)];
}
// linterna a lo largo de +z, agarrada por el origen; la lente queda en z = LENTE
export const LENTE = 0.15;
export const linterna = (mat) =>
  hecho(mat, (P) => {
    const t = { rx: Math.PI / 2, n: 14 };
    P.cil(0, -0.1, 0, 0.024, 0.2, T.metal, '#4a4e55', t);
    P.cil(0, -0.035, 0.117, 0.028, 0.07, T.metal, '#6a6e75', { ...t, r2: 0.043 });
    P.cil(0, -0.006, -0.1, 0.028, 0.012, T.metal, '#222428', t);
    // el aro de la lente y el botón se ven también desde atrás, a oscuras
    P.toro(0, 0, LENTE - 0.006, 0.043, 0.0025, T.luz, '#ffd89a', { ex: 0.3, n: 20 });
    P.esf(0, 0.028, 0.02, 0.007, T.luz, '#ff5a30', { ex: 1.2, n: 8, n2: 6 });
    P.esf(0, 0, LENTE - 0.002, 0.034, T.luz, '#ffe6b8', { ex: 1.1, n: 14, n2: 8, s: [1, 1, 0.2] });
  });
// mugre y grano pintados en los vértices: van pegados a la pieza (el dibujo del material va por el mundo y resbalaría)
const azar = (x, y, z) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
function ruido(x, y, z) {
  const i = Math.floor(x),
    j = Math.floor(y),
    k = Math.floor(z),
    u = paso(0, 1, x - i),
    v = paso(0, 1, y - j),
    w = paso(0, 1, z - k),
    l = (a, b, t) => a + (b - a) * t,
    c = (b, d) => l(azar(i, j + b, k + d), azar(i + 1, j + b, k + d), u);
  return l(l(c(0, 0), c(1, 0), v), l(c(0, 1), c(1, 1), v), w);
}
function mugre(m, mancha = 0.6, grano = 0.35, f = [70, 70, 70], tinte = [0.5, 0.36, 0.24]) {
  const P = m.geometry.attributes.position,
    C = m.geometry.attributes.aC;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i) * f[0],
      y = P.getY(i) * f[1],
      z = P.getZ(i) * f[2],
      s = mancha * paso(0.42, 0.68, ruido(x, y, z)),
      g = 1 + grano * (ruido(x * 4.3 + 9, y * 4.3, z * 4.3) - 0.5) * 2;
    C.setXYZ(i, ...[C.getX(i), C.getY(i), C.getZ(i)].map((c, k) => c * g * (1 - s * (1 - tinte[k]))));
  }
  return m;
}
// un hueso de dedo (o un tramo de cualquier cosa) entre dos puntos
const ARRIBA = new V3(0, 1, 0);
function tramo(P, a, b, r1, r2, col) {
  const d = new V3().subVectors(b, a),
    L = d.length(),
    e = new THREE.Euler().setFromQuaternion(new Q4().setFromUnitVectors(ARRIBA, d.normalize()), 'YXZ'),
    m = new V3().addVectors(a, b).multiplyScalar(0.5);
  P.mete(new THREE.CylinderGeometry(r2, r1, L, 12, 5, true), m.x, m.y, m.z, T.liso, col, { rx: e.x, ry: e.y, rz: e.z });
  P.esf(a.x, a.y, a.z, r1, T.liso, col, { n: 12, n2: 8 });
  P.esf(b.x, b.y, b.z, r2, T.liso, col, { n: 12, n2: 8 });
}
const oscurece = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
// Puño enguantado (mitones de faena, las puntas al aire) alrededor de un mango de radio R que va por z
const puno = (mat, tez, R) =>
  mugre(
    hecho(mat, (P) => {
      const cuero = '#4a3626',
        borde = '#1c140e',
        piel = oscurece(tez, 0.72),
        una = oscurece(tez, 0.34),
        en = (g, r, z) => new V3(Math.cos((g * Math.PI) / 180) * r, Math.sin((g * Math.PI) / 180) * r, z),
        muneca = new V3(-R - 0.024, -0.004, -0.008);
      for (let i = 0; i < 4; i++) {
        const z = -0.031 + i * 0.0208,
          f = i === 0 ? 0.88 : i === 3 ? 0.96 : 1, // el meñique, más fino; el índice, algo menos
          r = R + 0.0085,
          q = [en(208, r + 0.004, z), en(262, r + 0.002, z), en(318, r, z * 1.02), en(366 - (i === 0 ? 14 : 0), r - 0.001, z * 1.03)];
        tramo(P, muneca, q[0], 0.015, 0.0105 * f, cuero); // cada dedo arranca de su tendón
        P.esf(q[0].x, q[0].y, q[0].z, 0.0115 * f, T.liso, cuero, { n: 12, n2: 8 });
        tramo(P, q[0], q[1], 0.0102 * f, 0.0096 * f, cuero);
        const m = q[1].clone().lerp(q[2], 0.16);
        tramo(P, q[1], m, 0.0106 * f, 0.0104 * f, borde); // el dobladillo del mitón
        tramo(P, m, q[2], 0.0089 * f, 0.0087 * f, piel);
        tramo(P, q[2], q[3], 0.0087 * f, 0.0073 * f, piel);
        const u = q[2].clone().lerp(q[3], 0.68),
          fuera = new V3(u.x, u.y, 0).normalize();
        u.addScaledVector(fuera, 0.0056 * f);
        P.esf(u.x, u.y, u.z, 0.0052 * f, T.liso, una, { n: 10, n2: 8, s: [1, 1, 1.1] });
      }
      // el pulgar, cerrando por arriba
      const t = [muneca.clone().add(new V3(0.004, 0.008, -0.012)), en(138, R + 0.018, 0.012), en(96, R + 0.011, 0.034), en(62, R + 0.008, 0.052)];
      tramo(P, t[0], t[1], 0.018, 0.0135, cuero);
      tramo(P, t[1], t[2], 0.0128, 0.0112, cuero);
      const m = t[2].clone().lerp(t[3], 0.2);
      tramo(P, t[2], m, 0.012, 0.0115, borde);
      tramo(P, m, t[3], 0.0098, 0.008, piel);
      const u = t[2].clone().lerp(t[3], 0.72);
      P.esf(u.x - 0.003, u.y + 0.0062, u.z, 0.0056, T.liso, una, { n: 10, n2: 8 });
      // correa en la muñeca
      tramo(P, muneca.clone().add(new V3(0.002, 0, -0.018)), muneca.clone().add(new V3(0.002, 0, 0.018)), 0.0165, 0.0165, borde);
    }),
    0.55,
    0.28,
    [95, 95, 95],
  );
// antebrazo con su manga arrugada, de la muñeca al codo
function antebrazo(mat, [, manga], desde, hasta) {
  const d = new V3(...hasta).sub(new V3(...desde)),
    L = d.length(),
    ropa = oscurece(manga, 0.6),
    m = hecho(mat, (P) => {
      P.cil(0, -0.012, 0, 0.021, 0.07, T.liso, '#4a3626', { r2: 0.025, n: 16 });
      const p = [[0.025, 0.045]];
      for (let i = 0; i <= 44; i++) {
        const t = i / 44,
          y = 0.05 + t * (L - 0.05);
        p.push([0.033 + t * 0.018 + (i < 5 ? 0.004 : 0.0045 * Math.sin(t * 38 + 2 * Math.sin(t * 11))), y]);
      }
      P.mete(new THREE.LatheGeometry(p.map((v) => new THREE.Vector2(...v)), 28), 0, 0, 0, T.liso, ropa);
      P.toro(0, 0.052, 0, 0.034, 0.0045, T.liso, oscurece(ropa, 0.55), { rx: Math.PI / 2, n: 24 });
    });
  mugre(m, 0.7, 0.3, [38, 38, 38]);
  m.position.set(...desde);
  m.quaternion.setFromUnitVectors(ARRIBA, d.normalize());
  return m;
}
// el bate de cerca: madera oscura y veteada, cinta negra sucia, clavos roñosos y sangre seca
const PALO_R = 0.0135;
const bateMano = (mat) => {
  const perfil = [
    [0, -0.07],
    [0.019, -0.068],
    [0.019, -0.056],
    [PALO_R, -0.045],
  ];
  for (let i = 1; i <= 30; i++) {
    const y = -0.045 + i * 0.0138;
    perfil.push([PALO_R + 0.0155 * paso(0.06, 0.3, y), y]);
  }
  perfil.push([0.025, 0.378], [0, 0.382]);
  const madera = mugre(
    hecho(mat, (P) =>
      P.mete(new THREE.LatheGeometry(perfil.map((v) => new THREE.Vector2(...v)), 32), 0, 0, 0, T.liso, '#5c3418'),
    ),
    0.85,
    0.55,
    [120, 9, 120], // la veta, a lo largo
    [0.3, 0.14, 0.1],
  );
  const resto = mugre(
    hecho(mat, (P) => {
      P.cil(0, -0.046, 0, PALO_R + 0.0012, 0.125, T.liso, '#1c1815', { n: 18, ab: true });
      for (let i = 0; i < 8; i++) P.toro(0, -0.04 + i * 0.016, 0, PALO_R + 0.0012, 0.0017, T.liso, '#2e2721', { rx: Math.PI / 2 + 0.16, n: 20 });
      for (let i = 0; i < 6; i++) {
        const a = i * 2.4,
          y = 0.25 + i * 0.019;
        P.mete(new THREE.ConeGeometry(0.0038, 0.032, 6), Math.sin(a) * 0.04, y, Math.cos(a) * 0.04, T.metal, '#6d5a4c', {
          rx: Math.PI / 2,
          ry: a,
        });
      }
    }),
    0.6,
    0.3,
    [110, 110, 110],
  );
  const g = new THREE.Group();
  g.add(madera, resto);
  return g;
};
// van pegadas a la cara, donde no llega ninguna luz de la sala: su luz propia sigue al color y a la forma
// (un relleno parejo las dejaba lisas y color crema)
const PROPIA = new WeakMap();
function materialMano(base) {
  let m = PROPIA.get(base);
  if (m) return m;
  PROPIA.set(base, (m = base.clone()));
  m.emissive.setRGB(0, 0, 0);
  m.userData.luz = { value: 0.9 };
  m.customProgramCacheKey = () => 'mano' + base.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => {
    base.onBeforeCompile(s, r);
    s.uniforms.uMano = m.userData.luz;
    s.fragmentShader = 'uniform float uMano;\n' + s.fragmentShader.replace(
      'totalEmissiveRadiance+=gE;',
      'totalEmissiveRadiance+=gE;{float cl=max(dot(normal,normalize(vec3(-.25,.8,.55))),0.),bo=pow(1.-abs(normal.z),3.);totalEmissiveRadiance+=uMano*(diffuseColor.rgb*(.12+cl*cl)+vec3(.012,.01,.009)*bo);}',
    );
  };
  return m;
}
// primera persona: dos manos en el espacio de la cámara
export function manos(k, base) {
  const mat = materialMano(base),
    col = tonos(k),
    g = new THREE.Group(),
    der = new THREE.Group(),
    izq = new THREE.Group(),
    foco = new THREE.Group(),
    agarre = puno(mat, col[0], PALO_R);
  const mano = puno(mat, col[0], 0.024);
  mano.position.z = -0.055; // agarrada por detrás: asoman el cuerpo y la cabeza de la linterna
  foco.add(linterna(mat), mano);
  foco.rotation.set(0.04, Math.PI + 0.42, 0, 'YXZ');
  der.add(foco, antebrazo(mat, col, [0.054, -0.012, 0.042], [0.2, -0.24, 0.3]));
  agarre.rotation.x = -Math.PI / 2;
  const giro = new THREE.Group();
  giro.add(bateMano(mat), agarre);
  izq.add(giro, antebrazo(mat, col, [-0.038, -0.01, 0.01], [-0.2, -0.26, 0.28]));
  g.add(der, izq);
  g.userData = { der, izq, giro, mat };
  return g;
}
// el cuerpo de un jugador: el bate pasa a la mano izquierda y la derecha sostiene la linterna por delante
export function conLinterna(p) {
  return {
    ...p,
    hL: [-p.hR[0], p.hR[1], p.hR[2]],
    eL: [-p.eR[0], p.eR[1], p.eR[2]],
    wL: p.wR,
    hR: [-0.27, 1.12 + (p.hip[1] - 0.83) * 0.5, 0.3],
    eR: [-0.8, -1, -0.2],
    wR: [0, 0, 0],
  };
}
