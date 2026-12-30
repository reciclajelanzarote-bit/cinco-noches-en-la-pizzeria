// El recinto en 3D: una malla por zona con todos los materiales en un solo dibujo, cielo, luz, lluvia, nieve y lámparas.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { seededRng } from '../engine.js';
import { LADO, PASO, libre } from '../red/mapa.js';
const { PI, sin, cos } = Math;
// Siempre es noche cerrada: lo que se ve, se ve por las farolas y por la linterna de cada cual
export const TEMA = {
  luna: {
    cielo: ['#02040b', '#0a1428', '#1b2844'],
    niebla: '#060a15',
    fd: 0.024,
    sol: '#8fb0ff',
    si: 0.95,
    dir: [-0.5, 0.75, 0.42],
    hemi: ['#5f7fd0', '#0c1018', 0.4],
    est: 1,
    exp: 1.4,
    suelo: ['#2f4a34', '#3d4650'],
    mojado: 0.3,
  },
  lluvia: {
    cielo: ['#030507', '#0b1118', '#18212a'],
    niebla: '#070b10',
    fd: 0.03,
    sol: '#8fa8c6',
    si: 0.55,
    dir: [0.4, 0.8, 0.3],
    hemi: ['#6d89a8', '#0b0e12', 0.42],
    est: 0,
    exp: 1.5,
    suelo: ['#26392c', '#30363c'],
    mojado: 1,
  },
  niebla: {
    cielo: ['#040807', '#101c18', '#26352a'],
    niebla: '#101a16',
    fd: 0.044,
    sol: '#d8e8c0',
    si: 0.5,
    dir: [0.2, 0.7, -0.6],
    hemi: ['#8aa896', '#12120e', 0.46],
    est: 0,
    exp: 1.4,
    suelo: ['#3d5230', '#4c4a44'],
    mojado: 0.6,
  },
  nieve: {
    cielo: ['#04060e', '#111a30', '#28344e'],
    niebla: '#141b2c',
    fd: 0.027,
    sol: '#b8ccff',
    si: 0.45,
    dir: [-0.35, 0.7, -0.5],
    hemi: ['#8fa6e0', '#2a3046', 0.4],
    est: 0.3,
    exp: 1.15,
    suelo: ['#8f9db8', '#74829c'],
    mojado: 0,
    nieve: 1,
  },
  atardecer: {
    cielo: ['#030102', '#100406', '#2e0807'],
    niebla: '#0b0304',
    fd: 0.026,
    sol: '#ff6a50',
    si: 0.8,
    dir: [0.55, 0.42, 0.6],
    hemi: ['#8a5a62', '#0c0608', 0.4],
    est: 0.25,
    exp: 1.4,
    suelo: ['#46442c', '#4a4040'],
    mojado: 0.45,
  },
  neon: {
    cielo: ['#020208', '#0e0820', '#26102e'],
    niebla: '#0a0514',
    fd: 0.026,
    sol: '#b8a8ff',
    si: 0.7,
    dir: [-0.6, 0.65, -0.35],
    hemi: ['#7d6cc0', '#0e0e1a', 0.4],
    est: 0.5,
    exp: 1.45,
    suelo: ['#26324a', '#2d2d42'],
    mojado: 0.85,
  },
};
const RUIDO = `
float h2(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float f2(vec2 p){return n2(p)*.53+n2(p*2.13+7.)*.29+n2(p*4.37+3.)*.18;}
`;
// Tipos de superficie. u: metros sobre la cara; s: semilla de cada pieza
export const T = {
  liso: 0,
  ladrillo: 1,
  tablas: 2,
  chapa: 3,
  tejas: 4,
  hormigon: 5,
  hoja: 6,
  corteza: 7,
  luz: 8,
  paja: 9,
  pintura: 10,
  fachada: 11,
  ajedrez: 12,
  piedra: 13,
  metal: 14,
  rayas: 15,
  goma: 16,
  seto: 17,
  moqueta: 18,
  // dentro del restaurante
  azulejo: 19,
  papel: 20,
  placa: 21,
  tela: 22,
  felpa: 23,
  vacio: 24, // negro del todo: ni brilla
};
const PATRON = `
vec3 c=vC;float ro=.85,me=0.,al=0.;vec3 em=vec3(0.);float ty=floor(vT.x+.5),s=vT.y;vec3 an_=abs(vN);vec2 u=an_.y>.7?vW.xz:an_.x>an_.z?vW.zy:vW.xy;u+=s*13.7;
float g=f2(u*.7+s*5.),d=f2(u*6.);
if(ty<.5){ro=.6;c*=.9+.15*d;}
else if(ty<1.5){vec2 b=u*vec2(3.4,8.2);b.x+=.5*mod(floor(b.y),2.);vec2 f=abs(fract(b)-.5);float m=smoothstep(.43,.48,max(f.x+.03,f.y-.0));float r=h2(floor(b));vec3 la=mix(c*(.62+.5*r),vec3(.42,.39,.35)*.55,m);al=-m*1.2+d*.3;if(vT.z>.5&&an_.y<.5){float y=vW.y,ro2=smoothstep(.66,.69,g*.8+d*.28+.1*smoothstep(1.7,1.2,y));vec3 en=vec3(.70,.56,.36)*(.82+.22*d);en*=1.-.35*smoothstep(.55,.8,n2(u*vec2(7.,.5)))*smoothstep(.8,3.4,y);vec2 az=u*vec2(3.2,3.2);az.y=y*3.2;vec2 fa=abs(fract(az)-.5);float ju=smoothstep(.45,.485,max(fa.x,fa.y)),aj=mod(floor(az.x)+floor(az.y),2.);vec3 zo=mix(mix(vec3(.62,.56,.45),vec3(.42,.035,.03),aj)*(.85+.25*h2(floor(az))),vec3(.12),ju);float za=step(y,1.25),fr=step(abs(y-1.31),.06);c=mix(en,la,ro2);al=mix(d*.4,al-1.5,ro2);c=mix(c,zo,za);al=mix(al,-ju*2.,za);ro=mix(.88,.3,za);c=mix(c,vec3(.05,.2,.09),fr);al+=fr*2.;c*=1.-.5*smoothstep(.25,0.,y);}else{float ye=smoothstep(.66,.7,g*.85+.2*d);c=mix(la,la*.6+vec3(.09,.08,.07),ye);}c*=.55+.6*smoothstep(-.3,2.2,vW.y);}
else if(ty<2.5){float b=(an_.y>.7?u.x:u.y)*4.6;float f=abs(fract(b)-.5),m=smoothstep(.44,.49,f),r=h2(vec2(floor(b),s));float v=n2(vec2(floor(b)*7.+(an_.y>.7?u.y:u.x)*1.3,b*7.));c*=.6+.42*r+.3*(v-.5);c*=1.-.72*m;al=-m*2.+v*.8;ro=.82;}
else if(ty<3.5){float w=an_.y>.7?u.x:u.x;float o=sin(w*24.);al=o*2.2;c*=.8+.16*o;float ox=smoothstep(.55,.75,g*.75+.35*d);c=mix(c,vec3(.29,.12,.05)*(.6+.8*d),ox);ro=mix(.42,.95,ox);me=.35*(1.-ox);c*=.75+.35*smoothstep(0.,1.6,vW.y);}
else if(ty<4.5){vec2 b=u*vec2(3.2,3.4);b.x+=.5*mod(floor(b.y),2.);vec2 f=fract(b);float r=h2(floor(b));al=(1.-f.y)*2.+sin(f.x*3.14)*1.2;c*=(.55+.5*r)*(.55+.55*f.y);ro=.7;}
else if(ty<5.5){c*=.72+.4*g;c*=1.-.3*smoothstep(.62,.7,n2(u*vec2(9.,.7)));vec2 j=abs(fract(u/2.4)-.5);float m=smoothstep(.485,.497,max(j.x,j.y));c*=1.-.5*m;al=d*.5-m*1.5;ro=.9;}
else if(ty<6.5){float n=n2(u*7.),m=n2(u*19.);c*=.42+.6*n+.35*m;al=(n+m)*2.;ro=.9;c+=vec3(.06,.09,.02)*m;}
else if(ty<7.5){float n=n2(vec2(atan(vN.x,vN.z)*5.,vW.y*1.6));float m=n2(vec2(atan(vN.x,vN.z)*17.,vW.y*4.));c*=.45+.6*n+.25*m;al=(n+m*.5)*3.;ro=.95;}
else if(ty<8.5){em=c*(vT.z);ro=.4;c*=.3;}
else if(ty<9.5){float n=n2(u*vec2(4.,40.)),m=n2(u*vec2(50.,6.));c*=.55+.35*n+.35*m;al=(n+m)*1.5;float b=smoothstep(.03,.015,abs(abs(fract(u.x*.5)-.5)-.2));c=mix(c,vec3(.5,.2,.1),b*.8);ro=1.;}
else if(ty<10.5){float ox=smoothstep(.6,.72,g*.7+.4*d);ro=mix(.18,.9,ox);me=.45*(1.-ox);c=mix(c,vec3(.25,.11,.05)*(.6+.7*d),ox);}
else if(ty<11.5){float y=vW.y;c*=.75+.35*g;c*=1.-.4*smoothstep(.55,.72,n2(u*vec2(5.,.6)));al=d*.5;if(an_.y<.5){float zo=smoothstep(.55,.5,y);c=mix(c,vec3(.2,.19,.18),zo);vec2 w=vec2(u.x/2.3,(y-1.05)/2.5);vec2 f=fract(w);float r=h2(floor(w)+floor(s*50.));vec2 q=abs(f-vec2(.5,.3))-vec2(.21,.2);float in_=step(max(q.x,q.y),0.),ma=step(max(q.x,q.y),.045)-in_;float cr=step(min(abs(q.x+.21),abs(q.y+.2)),.017);if(in_>.5&&y>.6&&y<vT.z-.55){float on=step(.55,r);vec3 lu=mix(vec3(1.,.62,.22),vec3(.35,.85,1.),step(.93,r));c=vec3(.03,.04,.06);ro=.06;em=lu*on*(.75+.5*n2(w*9.))*(1.-cr)*.9;c=mix(c,vec3(.2),cr);if(on<.5)me=.6;}else if(ma>.5&&y>.5&&y<vT.z-.3){c=vec3(.6,.55,.47)*.8;al=2.;}}}
else if(ty<12.5){vec2 b=floor(u*1.25);float k=mod(b.x+b.y,2.);c=mix(vec3(.62,.58,.5),vec3(.42,.05,.04),k)*(.7+.35*g);if(vT.z>1.){c=mix(vec3(.4,.37,.31),vec3(.17,.02,.018),k)*(.45+.6*g);c*=1.-.6*smoothstep(.42,.75,g*.6+.45*d);}vec2 f=abs(fract(u*1.25)-.5);c*=1.-.5*smoothstep(.47,.495,max(f.x,f.y));ro=.28+.4*g;}
else if(ty<13.5){vec2 b=u*vec2(1.7,2.3);b.x+=.5*mod(floor(b.y),2.)+.12*n2(u*3.);vec2 f=abs(fract(b)-.5);float m=smoothstep(.4,.49,max(f.x,f.y));c*=.5+.4*h2(floor(b))+.25*d;c*=1.-.55*m;c=mix(c,vec3(.16,.24,.1),smoothstep(.55,.72,g)*.7);al=-m*2.+d;ro=.93;}
else if(ty<14.5){ro=.35+.3*d;me=.85;c*=.8+.3*g;}
else if(ty<15.5){float k=step(.5,fract(u.x*1.05));c=mix(c,vec3(.86,.82,.74),k)*(.75+.3*g);al=d*.3;ro=.9;}
else if(ty<16.5){float o=sin(vW.y*34.);al=o*1.6;c*=.8+.25*o;ro=.95;}
else if(ty<17.5){float n=n2(u*5.),m=n2(u*16.);c*=.35+.65*n+.5*m;al=(n+m)*3.2;ro=.92;c=mix(c,vec3(.95,.25,.45)*.7,step(.965,h2(floor(u*5.)))*step(.45,m));}
else if(ty<18.5){vec2 b=fract(u*1.6)-.5;float r=length(b);c=mix(c,vec3(.95,.6,.12)*.7,smoothstep(.3,.27,r)*(.5+.5*d));c*=.75+.4*n2(u*60.);ro=1.;}
else if(ty<19.5){vec2 b=u*(vT.z>0.?vT.z:4.);vec2 f=abs(fract(b)-.5);float ju=smoothstep(.45,.485,max(f.x,f.y)),r=h2(floor(b)+3.);c*=.72+.34*r*r+.1*d;float su=smoothstep(.45,.8,g*.75+.3*d);c*=1.-.5*su;c=mix(c,vec3(.06,.05,.045),ju);float ro2=step(.955,h2(floor(b)+31.));c=mix(c,vec3(.16,.14,.12)*(.6+.6*d),ro2);if(an_.y<.5){float y=vW.y;c*=.6+.4*smoothstep(0.,.9,y);c=mix(c,vec3(.13,.09,.05),.55*smoothstep(.6,.82,n2(u*vec2(6.,.5)))*smoothstep(.2,2.4,y));}al=-ju*2.2-ro2;ro=mix(mix(.16,.5,su),.95,max(ju,ro2));}
else if(ty<20.5){float y=vW.y,ti=floor(u.x*.8),tx=fract(u.x*.8),jr=(n2(u*vec2(9.,5.))-.5)*.3+(n2(u*31.)-.5)*.08,h1=h2(vec2(ti,3.7)),hh=h2(vec2(ti,9.1));float de=h1>.62?min(y-(1.5+1.5*hh)+jr*1.6-abs(tx-.5)*.5,(.5-abs(tx-.5)*1.05)*1.2+jr*.35):-1.;de=max(de,(g*.8+.24*d+.1*smoothstep(2.4,3.4,y)-.685)*2.2);float p=smoothstep(0.,.018,de),rv=smoothstep(-.07,-.015,de)*(1.-p),so=smoothstep(.14,0.,de)*p;float k=step(.5,fract(u.x*1.6)),fi=smoothstep(.06,.03,length(vec2(fract(u.x*1.6+.25)-.5,(fract(y*1.6)-.5))));vec3 pa=c*(.62+.3*k)*(.8+.3*d);pa=mix(pa,c*1.5+.06,fi*.5);vec3 ye=vec3(.34,.31,.27)*(.6+.5*d);ye=mix(ye,vec3(.2,.13,.08),.55*smoothstep(.45,.75,n2(u*2.3+5.)));ye*=1.-.55*so;pa=mix(pa,vec3(.5,.43,.33)*(.7+.3*d),rv*.85);c=mix(pa,ye,p);c=mix(c,vec3(.1,.07,.04),.5*smoothstep(.6,.85,n2(u*vec2(4.,.45)))*smoothstep(.6,3.2,y));al=(1.-p)*1.6+d*.3;ro=.86;if(y<1.05){float t=abs(fract(u.x*1.9)-.5);float m=smoothstep(.45,.49,t);c=vec3(.17,.075,.045)*(.6+.6*n2(vec2(u.x*22.,y*2.)));c*=1.-.7*m;al=-m*2.;ro=.5;}if(abs(y-1.07)<.05){c=vec3(.22,.1,.06);al=2.;ro=.45;}c*=.55+.45*smoothstep(0.,.7,y);}
else if(ty<21.5){vec2 b=u/1.2;vec2 f=abs(fract(b)-.5);float m=smoothstep(.47,.488,max(f.x,f.y)),r=h2(floor(b)+s);c*=(.7+.25*r)*(.85+.2*n2(u*40.));float ma=smoothstep(.6,.78,f2(u*.55+3.));c=mix(c,vec3(.2,.12,.05),ma*.75);c=mix(c,vec3(.02),step(.93,h2(floor(b)+9.)));c=mix(c,vec3(.3),m);al=-n2(u*40.)*.6+m*2.;ro=.95;}
else if(ty>23.5){c=vec3(0.);me=1.;ro=1.;}
else if(ty>22.5){float n=n2(vec2(u.x*150.,u.y*34.)),m=n2(u*22.+s),q=f2(u*3.1+s*3.);c*=.3+.75*n+.5*m;c*=.55+.7*f2(u*9.);
float cal=smoothstep(.56,.63,q),tr=.5+.5*sin(u.x*420.)*sin(u.y*420.);c=mix(c,vec3(.17,.13,.085)*(.45+.7*tr),cal);c*=1.-.6*smoothstep(.05,0.,abs(q-.565));
float ma=smoothstep(.52,.68,f2(u*2.3+21.+s));c=mix(c,vec3(.045,.008,.005)*(.5+n),ma*.85);al=(n*1.3+m*1.2)*(1.-cal*.7);ro=mix(1.,.55,ma*.6);}
else {float qx=an_.x>an_.z?vW.z:vW.x,gr=n2(vec2(qx*1.3+s*7.,3.)),fa=qx*(15.+9.*gr)+(n2(vec2(qx*2.1,vW.y*.55+s))-.5)*3.4;float f=1.-pow(abs(sin(fa*.5)),.55)*1.5;f=f*.75+.25*sin(fa*2.3+vW.y*.9)*n2(vec2(qx*3.,vW.y*1.3));f*=.65+.5*gr;al=f*2.2+n2(u*170.)*.35;c*=.5+.27*f+.16*d;c*=1.-.45*smoothstep(.55,.8,g);ro=.95;}
`;
// el mismo local recién estrenado: sin óxido, sin papel arrancado y con todos los azulejos (k de 0 a 1)
const estrena = (k) =>
  [
    ['smoothstep(.55,.75,g*.75+.35*d)', `smoothstep(${(0.55 + k).toFixed(2)},${(0.75 + k).toFixed(2)},g*.75+.35*d)`],
    ['smoothstep(.6,.72,g*.7+.4*d)', `smoothstep(${(0.6 + k).toFixed(2)},${(0.72 + k).toFixed(2)},g*.7+.4*d)`],
    ['smoothstep(.45,.8,g*.75+.3*d)', `smoothstep(${(0.45 + k * 0.6).toFixed(2)},${(0.8 + k).toFixed(2)},g*.75+.3*d)`],
    ['step(.955,h2(floor(b)+31.))', `step(${(0.955 + k * 0.05).toFixed(3)},h2(floor(b)+31.))`],
    ['float p=smoothstep(0.,.018,de)', `de-=${(k * 1.6).toFixed(2)};float p=smoothstep(0.,.018,de)`],
    ['smoothstep(.6,.78,f2(u*.55+3.))', `smoothstep(${(0.6 + k).toFixed(2)},${(0.78 + k).toFixed(2)},f2(u*.55+3.))`],
    ['step(.93,h2(floor(b)+9.))', `step(${(0.93 + k * 0.1).toFixed(3)},h2(floor(b)+9.))`],
  ].reduce((s, [a, b]) => s.replace(a, b), PATRON);
export function materialEscena(U, nuevo = 0) {
  const PIEL = nuevo ? estrena(nuevo) : PATRON;
  const m = new THREE.MeshStandardMaterial({ roughness: 0.8 });
  m.customProgramCacheKey = () => 'escena' + nuevo;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aT,aC;varying vec3 vT,vC,vW,vN;uniform float uT,uV;')
      .replace(
        '#include <begin_vertex>',
        `vec3 transformed=position;vT=aT;vC=aC;vW=position;vN=normal;if(aT.x>5.5&&aT.x<6.5){float k=uV*.06*clamp(position.y*.25,0.,1.6);transformed.x+=sin(uT*1.7+position.x*.35+position.z*.2)*k;transformed.z+=cos(uT*1.3+position.z*.4)*k;}`,
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying vec3 vT,vC,vW,vN;uniform float uT,uNieve,uMojado;vec3 gE;float gR,gM,gA;${RUIDO}`,
      )
      .replace(
        '#include <map_fragment>',
        `{${PIEL}
float nv=uNieve*smoothstep(.55,.8,vN.y+.25*(d-.5))*step(.06,vW.y)*(ty>11.5&&ty<12.5||ty>17.5?0.:1.);c=mix(c,vec3(.78,.84,.95)*(.85+.2*d),nv);ro=mix(ro,.75,nv);al=mix(al,g*3.,nv);me*=1.-nv;ro=mix(ro,ro*.45,uMojado*(.4+.6*smoothstep(.3,.9,vN.y)));c*=1.-.22*uMojado;
diffuseColor.rgb=c;gE=em;gR=clamp(ro,.05,1.);gM=me;gA=al;}`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=gM;')
      .replace('#include <normal_fragment_maps>', RELIEVE('.012'))
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=gE;');
  };
  return m;
}
// Copas: hojas sueltas a dos caras sobre el bulto, con la normal hacia fuera para que la luz las trate como un volumen
const malla = (P, N) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  return g;
};
const doble = (P, N, a, b, c, d, n) => {
  for (const v of [a, b, c, a, c, d, c, b, a, d, c, a]) {
    P.push(v.x, v.y, v.z);
    N.push(n.x, n.y, n.z);
  }
};
function hojas(r, n, k) {
  const R = seededRng(Math.floor(Math.abs(k) * 9973) + 1),
    P = [],
    N = [];
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n,
      f = i * 2.39996 + R() * 0.5,
      l = Math.sqrt(1 - y * y),
      o = new THREE.Vector3(cos(f) * l, y, sin(f) * l),
      c = o.clone().multiplyScalar(r * (0.86 + R() * 0.12)),
      t = new THREE.Vector3(R() - 0.5, R() - 0.8, R() - 0.5).cross(o).normalize(),
      w = t
        .clone()
        .cross(o)
        .multiplyScalar(0.13 + R() * 0.09),
      e = t.multiplyScalar(0.24 + R() * 0.16).addScaledVector(o, 0.16 + R() * 0.16);
    doble(P, N, c.clone().sub(e), c.clone().add(w), c.clone().add(e), c.clone().sub(w), o);
  }
  return malla(P, N);
}
// Hoja larga que sale hacia +z, sube y se dobla por su peso
function lamina(l, a, cae) {
  const P = [],
    N = [],
    n = 4,
    q = (i) => {
      const u = i / n;
      return [u * l * 0.75, l * (0.75 * u - cae * u * u * 1.15), a * (1 - u * u) * (0.45 + 1.5 * u * (1 - u) + (i ? 0 : -0.1))];
    },
    V = (x, y, z) => new THREE.Vector3(x, y, z),
    o = V(0, 0.9, 0.4);
  for (let i = 0; i < n; i++) {
    const [z0, y0, a0] = q(i),
      [z1, y1, a1] = q(i + 1);
    doble(P, N, V(-a0, y0, z0), V(a0, y0, z0), V(a1, y1, z1), V(-a1, y1, z1), o);
  }
  return malla(P, N);
}
// Hojas sueltas sobre las caras de un seto
function hojasCaja(w, h, d, k) {
  const R = seededRng(Math.floor(Math.abs(k) * 8123) + 1),
    P = [],
    N = [],
    V = (x, y, z) => new THREE.Vector3(x, y, z),
    caras = [
      [w * h, () => [V((R() - 0.5) * w, R() * h, d / 2), V(0, 0.25, 1)]],
      [w * h, () => [V((R() - 0.5) * w, R() * h, -d / 2), V(0, 0.25, -1)]],
      [d * h, () => [V(w / 2, R() * h, (R() - 0.5) * d), V(1, 0.25, 0)]],
      [d * h, () => [V(-w / 2, R() * h, (R() - 0.5) * d), V(-1, 0.25, 0)]],
      [w * d, () => [V((R() - 0.5) * w, h, (R() - 0.5) * d), V(0, 1, 0)]],
    ];
  for (const [m, f] of caras)
    for (let i = 0; i < Math.min(260, m * 9); i++) {
      const [c, o] = f(),
        t = V(R() - 0.5, R() - 0.3, R() - 0.5)
          .cross(o)
          .normalize(),
        b = t
          .clone()
          .cross(o)
          .normalize()
          .multiplyScalar(0.07 + R() * 0.05),
        e = t.multiplyScalar(0.13 + R() * 0.1).addScaledVector(o, 0.1 + R() * 0.09);
      doble(P, N, c.clone(), c.clone().addScaledVector(e, 0.5).add(b), c.clone().add(e), c.clone().addScaledVector(e, 0.5).sub(b), o);
    }
  return malla(P, N);
}
// Matas de hierba repartidas por una zona
function hierba(M, z, R, n) {
  const P = [],
    N = [],
    V = (x, y, zz) => new THREE.Vector3(x, y, zz),
    o = V(0, 1, 0.15);
  for (let i = 0; i < n; i++) {
    const x = z.x + (R() - 0.5) * 38,
      y = z.z + (R() - 0.5) * 38;
    if (!libre(M, x, y) || M.agua.some((a) => Math.hypot(a.x - x, a.z - y) < a.r + 0.3)) continue;
    for (let j = 0; j < 4; j++) {
      const a = R() * 6.3,
        h = 0.16 + R() * 0.3,
        r = 0.05 + R() * 0.13,
        w = 0.022 + R() * 0.02,
        c = V(x + sin(a) * r, 0, y + cos(a) * r),
        l = V(sin(a) * h * 0.45, h, cos(a) * h * 0.45),
        b = V(cos(a) * w, 0, -sin(a) * w);
      doble(P, N, c.clone().sub(b), c.clone().add(b), c.clone().add(l), c.clone().addScaledVector(l, 0.55).sub(b), o);
    }
  }
  return P.length ? malla(P, N) : null;
}
function ramasPino(h, r, k) {
  const R = seededRng(Math.floor(Math.abs(k) * 7919) + 1),
    P = [],
    N = [],
    V = (x, y, z) => new THREE.Vector3(x, y, z);
  for (let j = 0; j < 9; j++) {
    const u = j / 9,
      l = r * (1 - u * 0.86),
      n = 13 - j,
      y = h * u + 0.5;
    for (let i = 0; i < n; i++) {
      const f = ((i + (j % 2) / 2 + R() * 0.3) / n) * PI * 2,
        L = l * (0.82 + R() * 0.3),
        an = L * 0.3,
        X = sin(f),
        Z = cos(f);
      doble(
        P,
        N,
        V(0, y + L * 0.42, 0),
        V(X * L * 0.6 + Z * an, y - 0.02, Z * L * 0.6 - X * an),
        V(X * L, y - L * 0.2, Z * L),
        V(X * L * 0.6 - Z * an, y - 0.02, Z * L * 0.6 + X * an),
        V(X * 0.8, 0.6, Z * 0.8),
      );
    }
  }
  return malla(P, N);
}
// Silueta vista de lado (largo, alto) con grosor a lo ancho y cantos redondeados
function perfil(p, ancho, bisel = 0.08) {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(p.map(([a, b]) => new THREE.Vector2(a, b))), {
    depth: ancho - bisel * 2,
    bevelEnabled: true,
    bevelSize: bisel,
    bevelThickness: bisel,
    bevelSegments: 3,
  });
  g.translate(0, 0, -(ancho - bisel * 2) / 2);
  g.rotateY(-PI / 2);
  return g;
}
const RELIEVE = (k) =>
  `{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);float hx=dFdx(gA)*${k},hy=dFdy(gA)*${k};vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);if(abs(dt)>1e-9){vec3 g=sign(dt)*(hx*r1+hy*r2);float lim=abs(dt)*.85;g*=clamp(1.2-length(fwidth(vW))*24.,0.,1.)*min(1.,lim/max(length(g),1e-9));normal=normalize(abs(dt)*normal-g);}}`;
// --- constructor de piezas ---
export class Piezas {
  constructor() {
    this.g = [];
    this.m = new THREE.Matrix4();
    this.q = new THREE.Quaternion();
    this.e = new THREE.Euler();
    this.dx = this.dz = this.dy = this.ry = 0;
  }
  mete(geo, x, y, z, t, col, { rx = 0, ry = 0, rz = 0, s = null, ex = 0, k = 0 } = {}) {
    if (!geo.index) geo.setIndex([...Array(geo.attributes.position.count).keys()]);
    for (const a of Object.keys(geo.attributes)) if (a !== 'position' && a !== 'normal') geo.deleteAttribute(a);
    this.q.setFromEuler(this.e.set(rx, ry, rz, 'YXZ'));
    geo.applyMatrix4(this.m.compose(new THREE.Vector3(x, y, z), this.q, s ? new THREE.Vector3(...s) : new THREE.Vector3(1, 1, 1)));
    if (this.ry || this.dx || this.dz || this.dy)
      geo.applyMatrix4(new THREE.Matrix4().makeRotationY(this.ry).setPosition(this.dx, this.dy, this.dz));
    const n = geo.attributes.position.count,
      A = new Float32Array(n * 3),
      C = new Float32Array(n * 3),
      c = new THREE.Color(col);
    for (let i = 0; i < n; i++) {
      A[i * 3] = t;
      A[i * 3 + 1] = k;
      A[i * 3 + 2] = ex;
      c.toArray(C, i * 3);
    }
    geo.setAttribute('aT', new THREE.BufferAttribute(A, 3));
    geo.setAttribute('aC', new THREE.BufferAttribute(C, 3));
    this.g.push(geo);
    return this;
  }
  en(x, y, z, ry, f) {
    [this.dx, this.dy, this.dz, this.ry] = [x, y, z, ry];
    f(this);
    this.dx = this.dy = this.dz = this.ry = 0;
  }
  caja(x, y, z, w, h, d, t, c, o = {}) {
    // y: base
    const r = o.r ?? Math.min(0.06, w * 0.2, h * 0.2, d * 0.2);
    return this.mete(r > 0.015 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d), x, y + h / 2, z, t, c, o);
  }
  cil(x, y, z, r, h, t, c, o = {}) {
    return this.mete(new THREE.CylinderGeometry(o.r2 ?? r, r, h, o.n || 20, o.hs || 1, !!o.ab), x, y + h / 2, z, t, c, o);
  }
  esf(x, y, z, r, t, c, o = {}) {
    return this.mete(o.ico ? bulto(r, o.k || 0, o.ico) : new THREE.SphereGeometry(r, o.n || 16, o.n2 || 12), x, y, z, t, c, o);
  }
  toro(x, y, z, R, r, t, c, o = {}) {
    return this.mete(new THREE.TorusGeometry(R, r, 8, o.n || 28, o.arc || PI * 2), x, y, z, t, c, o);
  }
  malla(mat) {
    if (!this.g.length) return null;
    const m = new THREE.Mesh(mergeGeometries(this.g), mat);
    for (const g of this.g) g.dispose();
    m.castShadow = m.receiveShadow = true;
    return m;
  }
}
// Cornisa, pilastras y carteles de la pizzería, por las dos caras
const CARTEL = [
  ['#7a1420', '#ffd24a', '#fff2d8'],
  ['#123a5a', '#ff8a3a', '#e8f4ff'],
  ['#14502c', '#fff2d8', '#ff5a4a'],
  ['#3a1650', '#7affd0', '#ffd24a'],
];
function adorna(P, x, y, z, w, h, d) {
  const lar = w > d,
    L = lar ? w : d,
    e = lar ? d : w,
    pon = (a, b, yy, ww, hh, dd, t, c, o) =>
      lar ? P.caja(x + a, y + yy, z + b, ww, hh, dd, t, c, o) : P.caja(x + b, y + yy, z + a, dd, hh, ww, t, c, o);
  if (L < 1.4 || h < 2) return;
  pon(0, 0, h - 0.22, L, 0.22, e + 0.22, T.liso, '#5a1c16');
  const n = Math.max(1, Math.round(L / 3.4));
  for (let i = 0; i <= n; i++) pon(-L / 2 + 0.16 + (i * (L - 0.32)) / n, 0, 0, 0.3, h - 0.2, e + 0.12, T.liso, '#6e5640');
  for (let i = 0; i < n; i++)
    for (const s of [-1, 1]) {
      const a = -L / 2 + 0.16 + ((i + 0.5) * (L - 0.32)) / n,
        k = Math.abs(Math.round(x * 3 + z * 5 + i * 7 + s)) % 6,
        c = CARTEL[k % 4],
        b = s * (e / 2 + 0.02);
      if (k > 4) continue;
      pon(a, b, 1.52, 0.98, 1.32, 0.05, T.tablas, '#2a1a12');
      pon(a, b + s * 0.02, 1.58, 0.86, 1.2, 0.05, T.liso, c[0], { r: 0 });
      // una pizza, un ojo o una cara con cuernos, con cuatro formas
      const f = (da, yy, r, col, r2) =>
        P.cil(lar ? x + a + da : x + b + s * 0.05, y + yy - 0.02, lar ? z + b + s * 0.05 : z + a + da, r, 0.03, T.liso, col, {
          [lar ? 'rx' : 'rz']: PI / 2,
          r2,
          n: k % 2 ? 24 : 3,
        });
      f(0, 2.25, 0.27, c[1]);
      if (k % 2)
        for (const [u, v] of [
          [-0.09, 0.07],
          [0.1, 0.03],
          [-0.02, -0.12],
        ])
          f(u, 2.25 + v, 0.05, '#a01a14');
      pon(a, b + s * 0.05, 1.68, 0.62, 0.09, 0.02, T.liso, c[2], { r: 0 });
      pon(a, b + s * 0.05, 1.83, 0.42, 0.06, 0.02, T.liso, c[2], { r: 0 });
    }
}
function bulto(r, k, d) {
  // copa irregular
  const g = new THREE.IcosahedronGeometry(r, d),
    p = g.attributes.position,
    v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const q = v.clone().multiplyScalar(2.2 / r),
      n = sin(q.x * 1.7 + k * 9) * sin(q.y * 1.9 + k * 5) * sin(q.z * 1.6 + k * 3);
    v.multiplyScalar(1 + 0.24 * n + 0.05 * sin(q.x * 6 + k) * cos(q.z * 5));
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}
const COL = {
  cont: ['#c2412c', '#2c6fae', '#d59a2a', '#3c8d5a', '#7d4aa8'],
  casa: ['#b8664a', '#6f8a9e', '#c7a55a', '#8a6a9a'],
  coche: ['#b7322a', '#2f6fa8', '#d6b13a', '#4e8f68'],
  cas: ['#d8362f', '#2f7fd0', '#e0a52a', '#3fa46a'],
};
// Cómo se construye cada obstáculo del mapa
function pieza(P, o, R, L, N) {
  const { x, z, w, d, h, y, t, c } = o,
    s = R();
  const C = (tt, col, e = {}) => P.caja(x, y, z, w, h, d, tt, col, { k: s, ex: h, ...e });
  switch (t) {
    case 'pared':
      C(T.ladrillo, '#8f3a2a', { r: 0, ex: 1 });
      adorna(P, x, y, z, w, h, d);
      P.caja(x, y + h - 0.25, z, w + 0.16, 0.25, d + 0.16, T.liso, '#d9c8a2');
      P.caja(x, y, z, w + 0.1, 0.35, d + 0.1, T.hormigon, '#5c5752');
      break;
    case 'dintel':
      C(T.liso, '#b22a22');
      break;
    case 'techo':
      C(T.hormigon, '#4b4a50', { r: 0 });
      P.caja(0, y + h, 9.35, 27.3, 0.35, 0.35, T.liso, '#d9c8a2');
      P.caja(0, y + h, -9.35, 27.3, 0.35, 0.35, T.liso, '#d9c8a2');
      P.caja(13.45, y + h, -6, 0.35, 0.35, 6.6, T.liso, '#d9c8a2');
      P.caja(-13.45, y + h, 0, 0.35, 0.35, 18.4, T.liso, '#d9c8a2');
      break;
    case 'mesa':
      P.caja(x, y + h - 0.1, z, w, 0.1, d, T.rayas, '#b3221c', { k: s, r: 0.04 });
      P.caja(x, y, z, w * 0.5, h - 0.1, d * 0.35, T.tablas, '#5a3a22', { k: s });
      break;
    case 'horno':
      C(T.ladrillo, '#a14a30');
      P.mete(new THREE.SphereGeometry(1.5, 24, 12, 0, PI * 2, 0, PI / 2), x, y + h, z, T.piedra, '#a8553a', {
        s: [1.35, 0.75, 0.85],
        k: s,
      });
      P.cil(x, y + 0.75, z + d / 2 + 0.03, 0.75, 0.12, T.luz, '#ff7a1e', { rx: PI / 2, ex: 2.6, n: 28 });
      P.toro(x, y + 0.8, z + d / 2 + 0.06, 0.82, 0.13, T.piedra, '#7a5a48', { k: s });
      L.push({ x, y: 1.2, z: z + d / 2 + 0.9, c: '#ff8a2e', i: 26, f: 1 });
      break;
    case 'barra':
      C(T.tablas, '#8a4a26');
      P.caja(x, y + h, z, w + 0.15, 0.08, d + 0.2, T.liso, '#e2d3ae');
      break;
    case 'tarima':
      C(T.tablas, '#7a4b2c');
      P.caja(x, y, z + d / 2 + 0.02, w, h * 0.8, 0.06, T.rayas, '#a1201c', { r: 0 });
      for (let i = 0; i < 7; i++)
        P.esf(x - w / 2 + (i + 0.5) * (w / 7), y + h, z + d / 2 + 0.06, 0.08, T.luz, ['#ffd76a', '#ff5a4a', '#5fe0ff'][i % 3], {
          ex: 3,
          n: 8,
          n2: 6,
        });
      break;
    case 'madera':
      C(T.tablas, '#9a6a3a', { r: 0.04 });
      for (const a of [-1, 1]) {
        P.caja(x + (a * w) / 2.25, y + 0.01, z, 0.12, h, d + 0.06, T.tablas, '#6f4824', { k: s, r: 0.02 });
        P.caja(x, y + (a > 0 ? h - 0.14 : 0.02), z, w + 0.06, 0.12, d + 0.07, T.tablas, '#6f4824', { k: s, r: 0.02 });
      }
      break;
    case 'chimenea':
      C(T.ladrillo, '#8a4534');
      break;
    case 'caseta':
      P.caja(x, y, z, w, h * 0.42, d, T.tablas, COL.cas[c % 4], { k: s });
      for (const a of [-1, 1])
        for (const b of [-1, 1]) P.caja(x + a * (w / 2 - 0.1), y, z + b * (d / 2 - 0.1), 0.18, h, 0.18, T.liso, '#efe2c0');
      P.caja(x, y + h * 0.42, z, w * 0.94, h * 0.5, d * 0.5, T.liso, '#241c2c');
      P.mete(new THREE.ConeGeometry(1, 1, 4, 1), x, y + h + 0.55, z, T.rayas, COL.cas[c % 4], {
        ry: PI / 4,
        s: [w * 0.82, 1.2, d * 0.95],
        k: 0,
      });
      for (let i = 0; i < 6; i++)
        P.esf(x - w / 2 + 0.3 + (i * (w - 0.6)) / 5, y + h - 0.12, z + d / 2 + 0.12, 0.07, T.luz, i % 2 ? '#ffd76a' : '#ff6adf', {
          ex: 3.4,
          n: 8,
          n2: 6,
        });
      L.push({ x, y: y + 2, z: z + d / 2 + 1, c: '#ffc56a', i: 12 });
      break;
    case 'camion': {
      const gi = w > d ? PI / 2 : 0,
        l = Math.max(w, d);
      P.en(x, y, z, gi, () => {
        P.caja(0, 0.65, -l * 0.12, 2.7, h - 0.75, l * 0.72, T.chapa, ['#d7d2c4', '#d8362f', '#d59a2a', '#4e8f68'][c % 4], { k: s });
        P.caja(0, 0.6, l * 0.39, 2.5, 1.75, l * 0.22, T.pintura, '#e2ddcf', { r: 0.25, k: s });
        P.caja(0, 1.45, l * 0.5, 2.1, 0.75, 0.12, T.metal, '#1a2633', { r: 0.05 });
        for (const a of [-1, 1]) {
          for (const b of [-0.32, 0.34]) P.cil(a * 1.15, 0.05, b * l, 0.5, 0.35, T.goma, '#17171a', { rz: PI / 2, n: 18 });
          P.esf(a * 0.85, 0.95, l * 0.505, 0.14, T.luz, '#fff0c0', { ex: 3, n: 10, n2: 8 });
        }
      });
      break;
    }
    case 'coche': {
      const gi = w > d ? PI / 2 : 0,
        l = Math.max(w, d),
        co = COL.coche[c % 4];
      P.en(x, y, z, gi, () => {
        // perfil de lado: morro, parabrisas, techo y maletero
        const f = l / 2,
          alto = s > 0.5 ? 0.06 : 0;
        P.mete(
          perfil(
            [
              [-f, 0.36],
              [-f, 0.86],
              [-f * 0.62, 0.95 + alto],
              [f * 0.34, 0.93],
              [f * 0.93, 0.8],
              [f, 0.62],
              [f, 0.36],
            ],
            1.86,
          ),
          0,
          0,
          0,
          T.pintura,
          co,
          { k: s },
        );
        const techo = [
          [-f * 0.66, 0.9],
          [-f * 0.5, 1.44 + alto],
          [f * 0.02, 1.47 + alto],
          [f * 0.38, 0.9],
        ];
        P.mete(perfil(techo, 1.42), 0, 0, 0, T.pintura, co, { k: s });
        const cris = (k) => techo.map(([u, v], i) => [u * k + (k < 1 ? -f * 0.014 : 0), v - (i === 1 || i === 2 ? 0.1 : 0)]);
        P.mete(perfil(cris(0.86), 1.5, 0.02), 0, 0, 0, T.metal, '#0d1620', {});
        P.mete(perfil(cris(1.03), 1.2, 0.02), 0, -0.0, 0, T.metal, '#0d1620', {});
        for (const a of [-1, 1]) {
          P.caja(a * 0.77, 0.92, -f * 0.13, 0.03, 0.5, 0.07, T.pintura, co, { r: 0 });
          P.caja(a * 0.985, 0.74, -f * 0.2, 0.03, 0.04, 0.2, T.metal, '#c8ccd2', { r: 0 });
          P.caja(a * 1.05, 0.98, f * 0.34, 0.16, 0.12, 0.08, T.pintura, co, { r: 0.03 });
          for (const b of [-0.31, 0.31]) P.cil(a * 0.9, 0.18, b * l, 0.45, 0.22, T.liso, '#08080a', { rz: PI / 2, n: 20 });
        }
        P.caja(0, 0.52, f + 0.02, 0.95, 0.2, 0.05, T.rayas, '#15171b', { r: 0 });
        P.caja(0, 0.5, -f - 0.05, 0.5, 0.14, 0.03, T.liso, '#e8e2c8', { r: 0 });
        P.caja(0, 0.34, l / 2, 1.9, 0.2, 0.14, T.metal, '#9aa0a8');
        P.caja(0, 0.34, -l / 2, 1.9, 0.2, 0.14, T.metal, '#9aa0a8');
        for (const a of [-1, 1]) {
          for (const b of [-0.31, 0.31]) {
            P.cil(a * 0.95, -0.02, b * l, 0.36, 0.26, T.goma, '#17171a', { rz: PI / 2, n: 18 });
            P.cil(a * 1.03, 0.16, b * l, 0.17, 0.14, T.metal, '#b8bcc4', { rz: PI / 2, n: 12 });
          }
          P.esf(a * 0.72, 0.68, l / 2 - 0.03, 0.15, T.luz, '#fff0c0', { ex: s > 0.6 ? 3.5 : 0.25, n: 10, n2: 8, s: [1, 0.8, 0.5] });
          P.caja(a * 0.72, 0.6, -l / 2, 0.32, 0.12, 0.06, T.luz, '#ff2a1e', { ex: s > 0.6 ? 2.4 : 0.3 });
        }
      });
      break;
    }
    case 'contenedor': {
      C(T.chapa, COL.cont[c % 5], { r: 0.03 });
      const q = '#2a2c30';
      for (const a of [-1, 1])
        for (const b of [-1, 1]) P.caja(x + a * (w / 2 - 0.05), y, z + b * (d / 2 - 0.05), 0.16, h, 0.16, T.metal, q);
      for (const v of [0, h - 0.14])
        for (const a of [-1, 1]) {
          P.caja(x, y + v, z + a * (d / 2), w, 0.14, 0.12, T.metal, q);
          P.caja(x + a * (w / 2), y + v, z, 0.12, 0.14, d, T.metal, q);
        }
      break;
    }
    case 'lapida':
      P.caja(x, y, z, w, h * 0.72, d, T.piedra, '#8b8f98', { k: s, r: 0.05 });
      P.cil(x, y + h * 0.72 - w / 2, z, w / 2, d, T.piedra, '#8b8f98', { rx: PI / 2, k: s, n: 24 });
      if (c === 0) P.caja(x, y + h * 0.35, z + d / 2, w * 0.5, 0.08, 0.04, T.liso, '#3a3c42');
      if (c === 1) for (const a of [-0.2, 0.2]) P.esf(x + a, y + h * 0.75, z + d / 2, 0.08, T.luz, '#ff3a20', { ex: 1.6, n: 8, n2: 6 });
      P.caja(x, 0, z + 1.1, w * 0.95, 0.1, 1.9, T.hoja, '#4a3a2a', { k: s, r: 0.05 });
      break;
    case 'cripta':
      C(T.piedra, '#8d8a86', { r: 0.05 });
      P.mete(new THREE.ConeGeometry(1, 1, 4, 1), x, y + h + 0.55, z, T.piedra, '#6f6c6a', {
        ry: PI / 4,
        s: [w * 0.74, 1.2, d * 0.74],
        k: s,
      });
      for (const a of [-1, 1]) P.cil(x + a * (w / 2 - 0.5), y, z - d / 2 - 0.05, 0.25, h, T.piedra, '#a5a29c', { k: s });
      L.push({ x, y: 1.5, z: z - d / 2 - 1.6, c: '#7dff9a', i: 14 });
      break;
    case 'piedra':
      C(T.piedra, '#8d8a86');
      break;
    case 'casa':
      C(T.fachada, COL.casa[c % 4], { r: 0 });
      P.caja(x, y, z + d / 2 + 0.04, 1.1, 2.1, 0.1, T.tablas, '#6a2e22', { k: s });
      P.caja(x, y, z - d / 2 - 0.04, 1.1, 2.1, 0.1, T.tablas, '#2e4a5a', { k: s });
      // esquinas, zócalo, cornisa, canalones y portal con tejadillo y farolillo
      for (const a of [-1, 1]) {
        for (const b of [-1, 1]) {
          P.caja(x + (a * w) / 2, y, z + (b * d) / 2, 0.24, h, 0.24, T.tablas, '#e2d8c0', { k: s, r: 0.02 });
          P.cil(x + a * (w / 2 - 0.3), y, z + b * (d / 2 + 0.1), 0.055, h, T.metal, '#6b6f76', { n: 8 });
        }
        P.caja(x, y, z + (a * d) / 2, w + 0.12, 0.42, 0.14, T.piedra, '#6d6a66', { k: s, r: 0.02 });
        P.caja(x + (a * w) / 2, y, z, 0.14, 0.42, d + 0.12, T.piedra, '#6d6a66', { k: s, r: 0.02 });
        P.caja(x, y + h - 0.24, z + (a * d) / 2, w + 0.3, 0.2, 0.22, T.tablas, '#e2d8c0', { r: 0.02 });
        P.caja(x + (a * w) / 2, y + h - 0.24, z, 0.22, 0.2, d + 0.3, T.tablas, '#e2d8c0', { r: 0.02 });
        const u = z + a * (d / 2 + 0.1);
        for (const b of [-0.68, 0.68]) P.caja(x + b, y, u, 0.16, 2.25, 0.16, T.tablas, '#e2d8c0', { r: 0.02 });
        P.caja(x, y + 2.2, u, 1.6, 0.18, 0.2, T.tablas, '#e2d8c0', { r: 0.02 });
        P.caja(x, y + 2.42, u + a * 0.35, 1.9, 0.1, 0.95, T.tejas, '#54433c', { rx: a * 0.3, r: 0.02 });
        P.esf(x + 0.42, y + 1.05, u + a * 0.03, 0.05, T.metal, '#d8b45a', { n: 8, n2: 6 });
        P.esf(x + 0.98, y + 1.95, u + a * 0.12, 0.11, T.luz, '#ffc56a', { ex: 4, n: 10, n2: 8 });
      }
      break;
    case 'alero':
      C(T.tejas, ['#8a3b2c', '#54433c', '#7a3f55', '#3f5560'][c % 4]);
      break;
    case 'tablon':
      C(T.tablas, '#b07c46', { r: 0.03 });
      break;
    case 'valla':
    case 'verja': {
      const e = Math.max(w, d),
        n = Math.round(e / 0.42),
        ho = w > d;
      for (let i = 0; i <= n; i++) {
        const q = -e / 2 + (e * i) / n;
        P.caja(
          x + (ho ? q : 0),
          y,
          z + (ho ? 0 : q),
          0.09,
          h - 0.08,
          0.09,
          t === 'verja' ? T.metal : T.tablas,
          t === 'verja' ? '#22242a' : '#d8cdb4',
          { k: s, r: 0 },
        );
        if (t === 'verja') P.mete(new THREE.ConeGeometry(0.07, 0.2, 4), x + (ho ? q : 0), y + h, z + (ho ? 0 : q), T.metal, '#22242a');
      }
      for (const v of [0.3, h - 0.35])
        P.caja(x, y + v, z, ho ? e : 0.07, 0.08, ho ? 0.07 : e, t === 'verja' ? T.metal : T.tablas, t === 'verja' ? '#22242a' : '#d8cdb4', {
          r: 0,
        });
      break;
    }
    case 'seto':
      P.caja(x, y, z, w - 0.1, h - 0.06, d - 0.1, T.seto, '#356a2c', { k: s, r: 0.2 });
      P.mete(hojasCaja(w, h, d, s), x, y, z, T.hoja, '#4a8a3a', { k: s });
      break;
    case 'viga':
      C(T.metal, '#c9592a', { r: 0.02 });
      break;
    case 'forjado':
      C(T.hormigon, '#8f8c86', { r: 0.02 });
      break;
    case 'bordillo':
      C(T.rayas, '#2a6fd0', { r: 0.12 });
      break;
    case 'poste':
      C(T.liso, '#f4f1e6', { r: 0.1 });
      break;
    case 'red': {
      const ho = w > d,
        e = Math.max(w, d);
      for (let i = 0; i <= 14; i++)
        P.caja(x + (ho ? -e / 2 + (e * i) / 14 : 0), y, z + (ho ? 0 : -e / 2 + (e * i) / 14), 0.03, h, 0.03, T.liso, '#e9eef2', { r: 0 });
      for (let i = 0; i <= 6; i++) P.caja(x, y + (h * i) / 6, z, ho ? e : 0.03, 0.03, ho ? 0.03 : e, T.liso, '#e9eef2', { r: 0 });
      break;
    }
    case 'grada':
      C(T.hormigon, '#7d8390');
      for (let i = 0; i < 9; i++) {
        const q = (i - 4) * 2.1;
        P.caja(x + (w > d ? q : 0), y + h, z + (w > d ? 0 : q), 0.8, 0.12, 0.8, T.liso, i % 2 ? '#d8362f' : '#e8c23a', { r: 0.05 });
      }
      break;
    case 'granero':
      C(T.tablas, '#a3281f', { r: 0 });
      for (const a of [-1, 1]) {
        P.caja(x, y, z + (a * d) / 2, 3.2, 3.2, 0.14, T.tablas, '#e9dfc8', { k: s });
        P.caja(x, y + 0.2, z + (a * d) / 2 + a * 0.09, 0.2, 4, 0.05, T.tablas, '#a3281f', { rz: 0.72 });
        P.caja(x, y + 0.2, z + (a * d) / 2 + a * 0.09, 0.2, 4, 0.05, T.tablas, '#a3281f', { rz: -0.72 });
      }
      break;
    case 'heno':
      C(T.paja, '#d9b256', { r: 0.12 });
      break;
    case 'tapia':
      C(T.ladrillo, '#5d4a58', { r: 0 });
      break;
    // cilindros
    case 'farola':
      P.cil(x, y, z, 0.16, 0.35, T.metal, '#23252b', { n: 10 });
      P.cil(x, y, z, 0.07, h - 0.4, T.metal, '#23252b', { n: 8 });
      P.toro(x, y + h - 0.45, z, 0.28, 0.035, T.metal, '#23252b', { arc: PI, n: 12 });
      P.cil(x, y + h - 0.6, z, 0.2, 0.34, T.luz, '#ffc56a', { r2: 0.27, ex: 5.5, n: 10 });
      P.mete(new THREE.ConeGeometry(0.38, 0.24, 10), x, y + h - 0.13, z, T.metal, '#23252b');
      L.push({ x, y: y + h - 0.6, z, c: '#ffb45a', i: 34, farola: 1 });
      break;
    case 'arbol': {
      const a = R() * 6;
      P.cil(x, y, z, o.r * 1.15, h * 0.62, T.corteza, '#6b4a34', { r2: o.r * 0.55, n: 12, k: s });
      for (let i = 0; i < 4; i++)
        P.cil(x + sin(a + i * 1.6) * o.r * 0.9, y - 0.1, z + cos(a + i * 1.6) * o.r * 0.9, o.r * 0.42, 0.7, T.corteza, '#5d402d', {
          r2: 0.05,
          rx: cos(a + i * 1.6) * -0.6,
          rz: sin(a + i * 1.6) * 0.6,
          n: 6,
        });
      if (c < 0.45) {
        const v = ['#2f6a3c', '#2b7a4a', '#3a7a3a'][Math.floor(c * 6)] || '#2f6a3c';
        P.mete(new THREE.ConeGeometry(1.15, h * 0.62 + 2.6, 9, 3), x, y + h * 0.55 + 1.1, z, T.hoja, '#1c4028', { k: s });
        P.mete(ramasPino(h * 0.62 + 2.9, 2.5, s), x, y + h * 0.24, z, T.hoja, v, { ry: a, k: s });
      } else
        for (let i = 0; i < 4; i++) {
          const v = c > 0.8 ? '#b0552a' : c > 0.65 ? '#7c8a2c' : '#3f7a34',
            r = 1.75 - i * 0.12,
            q = [
              x + sin(a + i * 2.1) * (i ? 1.05 : 0),
              y + h * 0.66 + (i ? 0 : 1.1) + (i % 2) * 0.4,
              z + cos(a + i * 2.1) * (i ? 1.05 : 0),
            ];
          P.esf(...q, r * 0.93, T.hoja, v, { ico: 3, k: s + i });
          P.mete(hojas(r, 110, s + i), ...q, T.hoja, v, { k: s + i });
        }
      break;
    }
    case 'arbolSeco':
      P.cil(x, y, z, 0.32, h, T.corteza, '#4b3d3a', { r2: 0.08, n: 9, k: s });
      for (let i = 0; i < 5; i++) {
        const a = i * 2.4 + s * 6,
          l = 1.7 - i * 0.2,
          v = h * (0.42 + i * 0.12);
        P.cil(x + sin(a) * l * 0.35, y + v - 0.1, z + cos(a) * l * 0.35, 0.1, l, T.corteza, '#4b3d3a', {
          r2: 0.02,
          rx: cos(a) * 0.95,
          rz: -sin(a) * 0.95,
          n: 6,
          k: s,
        });
      }
      break;
    case 'sauce':
      P.cil(x, y, z, 0.6, h * 0.7, T.corteza, '#6b5a40', { r2: 0.35, n: 12, k: s });
      P.esf(x, y + h, z, 2.6, T.hoja, '#5f9a4a', { ico: 3, k: s, s: [1.2, 0.8, 1.2] });
      for (let i = 0; i < 16; i++)
        P.mete(new THREE.ConeGeometry(0.34, 3, 6, 3), x + sin(i * 0.39) * 2.7, y + h - 1.5, z + cos(i * 0.39) * 2.7, T.hoja, '#6faa52', {
          rx: PI,
          k: s,
        });
      break;
    case 'roca':
      P.esf(x, y + h * 0.35, z, o.r * 1.08, T.piedra, '#7f8288', { ico: 2, k: s, s: [1, (h / o.r) * 0.62, 1] });
      break;
    case 'tocon':
      P.cil(x, y, z, o.r, h, T.corteza, '#6b4a34', { r2: o.r * 0.92, n: 24, k: s });
      P.cil(x, y + h - 0.02, z, o.r * 0.9, 0.05, T.tablas, '#c79a62', { n: 24 });
      break;
    case 'carrusel':
      P.cil(x, y, z, o.r, h, T.rayas, '#d8362f', { n: 40 });
      P.mete(new THREE.ConeGeometry(o.r + 0.3, 1.9, 24), x, y + 5.4, z, T.rayas, '#2f7fd0');
      for (let i = 0; i < 24; i++)
        P.esf(
          x + sin((i / 24) * PI * 2) * (o.r + 0.2),
          y + 4.5,
          z + cos((i / 24) * PI * 2) * (o.r + 0.2),
          0.09,
          T.luz,
          i % 2 ? '#ffd76a' : '#ff5a8a',
          { ex: 3.5, n: 8, n2: 6 },
        );
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * PI * 2;
        P.cil(x + sin(a) * 3.7, y + h, z + cos(a) * 3.7, 0.05, 3.9, T.metal, '#e8c23a', { n: 8 });
        P.en(x + sin(a) * 3.7, y + 1.4 + (i % 2) * 0.3, z + cos(a) * 3.7, a + PI / 2, () => {
          const q = ['#f2ead8', '#7fd0e8', '#f29ac0'][i % 3];
          P.esf(0, 0, 0, 0.42, T.liso, q, { s: [0.7, 0.75, 1.25] });
          P.cil(0, 0.1, 0.45, 0.17, 0.6, T.liso, q, { rx: 0.5, r2: 0.13 });
          P.esf(0, 0.72, 0.72, 0.2, T.liso, q, { s: [0.75, 0.8, 1.4] });
          P.caja(0, 0.28, 0, 0.5, 0.1, 0.5, T.liso, '#b3221c');
          for (const u of [-1, 1]) for (const v of [-1, 1]) P.cil(u * 0.17, -0.75, v * 0.35, 0.06, 0.55, T.liso, q, { rx: v * 0.35, n: 8 });
        });
      }
      L.push({ x, y: 3.6, z, c: '#ffcf7a', i: 30 });
      break;
    case 'mastil':
      P.cil(x, y, z, o.r, h, T.rayas, '#e0a52a', { n: 20 });
      break;
    case 'grua':
      for (const a of [-1, 1]) for (const b of [-1, 1]) P.caja(x + a * 0.55, y, z + b * 0.55, 0.16, h, 0.16, T.metal, '#e0a52a', { r: 0 });
      for (let i = 0; i < 9; i++)
        for (const a of [0, 1])
          P.caja(
            x + (a ? 0 : i % 2 ? 0.55 : -0.55),
            y + i * 1.4,
            z + (a ? (i % 2 ? 0.55 : -0.55) : 0),
            a ? 1.7 : 0.09,
            0.09,
            a ? 0.09 : 1.7,
            T.metal,
            '#e0a52a',
            { rz: a ? 0.75 : 0, rx: a ? 0 : 0.75, r: 0 },
          );
      break;
    case 'fuente':
      P.cil(x, y, z, o.r, 0.55, T.piedra, '#a39f97', { n: 32, k: s });
      P.toro(x, y + 0.62, z, o.r - 0.2, 0.2, T.piedra, '#b8b4aa', { rx: PI / 2, n: 32 });
      P.cil(x, y + 0.5, z, o.r - 0.35, 0.1, T.liso, '#2a0504', { n: 28 });
      P.cil(x, y + 0.5, z, 0.32, 1.1, T.piedra, '#a39f97', { r2: 0.22 });
      P.cil(x, y + 1.5, z, 0.3, 0.2, T.piedra, '#a39f97', { r2: 0.85, n: 24 });
      P.mete(new THREE.CylinderGeometry(0.7, 0.7, 0.2, 3), x, y + 2.1, z, T.liso, '#ffc637', { rx: PI / 2, ry: 0.4 });
      L.push({ x, y: 1.8, z, c: '#ff3a2a', i: 9 });
      break;
    case 'estatua':
      P.cil(x, y, z, 0.7, 0.7, T.piedra, '#a39f97', { n: 8, k: s });
      P.esf(x, y + 1.25, z, 0.5, T.piedra, '#a39f97', { s: [0.9, 1.25, 0.8], k: s });
      P.esf(x, y + 2.1, z, 0.42, T.piedra, '#a39f97', { k: s });
      for (const a of [-1, 1]) {
        P.esf(x + a * 0.33, y + 2.45, z, 0.16, T.piedra, '#a39f97');
        P.esf(x + a * 0.15, y + 2.15, z + 0.37, 0.07, T.luz, '#ff3a20', { ex: 2.6, n: 8, n2: 6 });
      }
      break;
    case 'isla':
      P.cil(x, y - 0.3, z, o.r, h + 0.3, T.piedra, '#6a7a4a', { r2: o.r * 0.94, n: 28, k: s });
      break;
    case 'nenufar':
      P.cil(x, y + h - 0.12, z, o.r, 0.12, T.hoja, '#4f9a4a', { n: 20, k: s });
      P.esf(x + 0.4, y + h + 0.08, z, 0.22, T.luz, '#ff8ad0', { ex: 0.8, n: 8, n2: 6, s: [1, 0.6, 1] });
      break;
    case 'tubo':
      P.cil(x, y, z, o.r, h, T.hormigon, '#9a968e', { n: 26, k: s });
      P.toro(x, y + h, z, o.r - 0.1, 0.12, T.hormigon, '#b5b1a8', { rx: PI / 2 });
      break;
    case 'silo':
      P.cil(x, y, z, o.r, h, T.chapa, '#b9bec6', { n: 32, k: s });
      P.mete(new THREE.SphereGeometry(o.r, 28, 10, 0, PI * 2, 0, PI / 2), x, y + h, z, T.metal, '#9aa0a8', { s: [1, 0.55, 1] });
      break;
    case 'neumaticos':
      for (let i = 0; i * 0.26 < h; i++)
        P.toro(x + sin(i * 5) * 0.05, y + 0.14 + i * 0.26, z, 0.42, 0.17, T.goma, '#1c1c20', { rx: PI / 2, n: 18 });
      break;
    default:
      if (o.r) P.cil(x, y, z, o.r, h, T.hormigon, '#888');
      else C(T.hormigon, '#888');
  }
  void N;
}
function adorno(P, o, R, L, A) {
  const { t, x, z, y, s, r } = o,
    k = R();
  P.en(x, y, z, r, () => {
    switch (t) {
      case 'mata':
        for (let i = 0; i < 5; i++)
          P.mete(new THREE.ConeGeometry(0.09, 0.8 * s, 4), sin(i * 2.5) * 0.2, 0.35 * s, cos(i * 2.5) * 0.2, T.hoja, '#5a8f3f', {
            rx: cos(i * 2.5) * 0.4,
            rz: -sin(i * 2.5) * 0.4,
            k,
          });
        if (k > 0.75)
          for (let i = 0; i < 3; i++)
            P.esf(sin(i * 2) * 0.25, 0.3, cos(i * 2) * 0.25, 0.09, T.luz, '#7affd0', { ex: 1.6, n: 8, n2: 6, s: [1, 0.6, 1] });
        break;
      case 'junco':
        for (let i = 0; i < 7; i++) {
          P.cil(sin(i * 2.4) * 0.3, 0, cos(i * 2.4) * 0.3, 0.025, 1.3 * s + (i % 3) * 0.2, T.hoja, '#7f9a4a', { n: 5, k });
          if (i % 2) P.cil(sin(i * 2.4) * 0.3, 1.15 * s, cos(i * 2.4) * 0.3, 0.055, 0.3, T.liso, '#5a3a22', { n: 7 });
        }
        break;
      case 'maiz':
        P.cil(0, 0, 0, 0.05, 2 * s, T.hoja, '#7f9a3a', { n: 5, k });
        for (let i = 0; i < 5; i++)
          P.mete(lamina(1.25, 0.1, 0.75), 0, 0.35 + i * 0.32, 0, T.hoja, i % 2 ? '#8aa83f' : '#7a9a38', { ry: i * 2.4 + k * 9, k });
        for (let i = 0; i < 5; i++) P.mete(lamina(0.45, 0.02, 0.2), 0, 1.95 * s, 0, T.hoja, '#d8b86a', { ry: i * 1.25, k });
        P.esf(0.1, 1.5, 0.08, 0.12, T.liso, '#f0c23a', { s: [0.8, 1.8, 0.8], n: 8 });
        break;
      case 'hoguera':
        for (let i = 0; i < 6; i++)
          P.cil(sin(i) * 0.3, 0.05, cos(i) * 0.3, 0.09, 0.9, T.corteza, '#3a2a20', { rx: cos(i) * 1.1, rz: -sin(i) * 1.1, n: 7 });
        for (let i = 0; i < 9; i++) P.esf(sin(i * 0.7) * 0.8, 0.12, cos(i * 0.7) * 0.8, 0.2, T.piedra, '#777', { n: 8, n2: 6, k });
        A.fuegos.push([x, y, z]);
        L.push({ x, y: 1, z, c: '#ff8a2e', i: 30, f: 1 });
        break;
      case 'globos':
        ['#ff4a5a', '#ffd23a', '#4fb8ff'].forEach((c, i) => {
          P.esf(sin(i * 2.1) * 0.35, 2.4 + i * 0.25, cos(i * 2.1) * 0.35, 0.34, T.pintura, c, { s: [1, 1.18, 1], k: 0.01 });
          P.cil(sin(i * 2.1) * 0.17, 0.2, cos(i * 2.1) * 0.17, 0.01, 2 + i * 0.25, T.liso, '#ddd', {
            n: 4,
            rx: cos(i * 2.1) * 0.08,
            rz: -sin(i * 2.1) * 0.08,
          });
        });
        P.caja(0, 0, 0, 0.3, 0.25, 0.3, T.metal, '#888');
        break;
      case 'cono':
        P.caja(0, 0, 0, 0.5, 0.06, 0.5, T.liso, '#e8641e');
        P.mete(new THREE.ConeGeometry(0.19, 0.7, 16), 0, 0.4, 0, T.liso, '#f2701e');
        P.cil(0, 0.3, 0, 0.135, 0.12, T.liso, '#fff', { r2: 0.1, n: 16 });
        break;
      case 'pizza':
        P.cil(0, 0, 0, 0.42, 0.05, T.liso, '#c98a3e', { n: 28 });
        P.cil(0, 0.03, 0, 0.37, 0.04, T.liso, '#f2b63a', { n: 28 });
        for (let i = 0; i < 6; i++) P.cil(sin(i) * 0.22, 0.06, cos(i) * 0.22, 0.06, 0.02, T.liso, '#b3271c', { n: 12 });
        break;
      case 'brazoMuneco':
        P.cil(0, -0.2, 0, 0.1, 0.65, T.liso, '#e8d8c4', { rx: 0.25, n: 10 });
        P.esf(0, 0.5, 0.12, 0.13, T.liso, '#e8d8c4', { n: 10, s: [1, 1.2, 0.6] });
        for (let i = 0; i < 4; i++) P.cil(-0.09 + i * 0.06, 0.55, 0.14, 0.024, 0.2, T.liso, '#e8d8c4', { n: 6, rx: 0.1 + 0.2 * k });
        break;
      case 'espantapajaros':
        P.cil(0, 0, 0, 0.07, 2.3, T.tablas, '#6f4824', { n: 8 });
        P.cil(0, 0.75, 0, 0.06, 2, T.tablas, '#6f4824', { rz: PI / 2, n: 8 });
        P.caja(0, 1.1, 0, 0.7, 0.9, 0.35, T.rayas, '#a3281f', { k });
        P.esf(0, 2.3, 0, 0.32, T.paja, '#d9b256', { k });
        P.mete(new THREE.ConeGeometry(0.42, 0.6, 14), 0, 2.75, 0, T.paja, '#8a6a34');
        for (const a of [-1, 1]) P.esf(a * 0.12, 2.36, 0.28, 0.05, T.luz, '#ff3a20', { ex: 3, n: 8, n2: 6 });
        break;
      case 'foco':
        P.cil(0, 0, 0, 0.12, 6.5, T.metal, '#3a3d44', { n: 8 });
        P.caja(0, 6.2, 0, 1.6, 0.7, 0.2, T.metal, '#2a2c30');
        for (const a of [-0.5, 0, 0.5]) P.esf(a, 6.55, 0.12, 0.2, T.luz, '#e8f4ff', { ex: 6, n: 10, n2: 8 });
        L.push({ x: x * 0.82 + 0, y: 6, z: z * 0.98, c: '#dcebff', i: 60 });
        break;
      case 'brazo':
        P.caja(4.5, 0, 0, 13, 0.4, 0.9, T.metal, '#e0a52a', { r: 0 });
        P.caja(-3.5, -0.6, 0, 1.6, 1.2, 1.4, T.hormigon, '#6a6a70');
        P.cil(9.5, -7, 0, 0.03, 7, T.metal, '#222', { n: 5 });
        P.toro(9.5, -7.2, 0, 0.35, 0.08, T.metal, '#444', { arc: 4.4 });
        break;
      case 'noria':
        for (const a of [-1, 1])
          for (const b of [-1, 1]) P.cil(a * 1.7, 0.6, b * 0.9, 0.14, 6.9, T.metal, '#d8dde6', { rz: a * 0.26, n: 8 });
        A.norias.push([x, y, z, r]);
        break;
      case 'rotulo':
        A.rotulos.push([x, y, z, r]);
        break;
    }
  });
}
// --- suelo ---
const SUELO_F = `
{vec2 p=vW.xz;float g=f2(p*.13),d=f2(p*3.1),e=n2(p*15.);vec3 hi=uS0,ce=uS1,c;float ro=.95,al=0.;
vec2 zi=floor(p/${PASO}.+.5);vec2 q=p-zi*${PASO}.;int id=int(zi.x+1.)*3+int(zi.y+1.);float zo=id>=0&&id<9?uZ[id]:0.;
float bl=smoothstep(.35,.7,n2(p*9.)*.6+d*.5);c=hi*(.6+.5*g+.35*d)*(.78+.34*bl);al=bl*1.6+d;
float ca=max(smoothstep(3.1,2.5,abs(abs(p.x)-22.)+d*.8),smoothstep(3.1,2.5,abs(abs(p.y)-22.)+d*.8));
vec2 a=p*vec2(1.5,1.5);a.x+=.5*mod(floor(a.y),2.);vec2 f=abs(fract(a)-.5);float ju=smoothstep(.41,.48,max(f.x,f.y));vec3 ad=ce*(.7+.45*h2(floor(a))+.2*d)*(1.-.5*ju);
float pl=0.;vec3 zc=c;
if(zo>.5&&zo<1.5){pl=1.;zc=ad*vec3(1.2,1.05,.95);}                                  // plaza
else if(zo>1.5&&zo<2.5){pl=1.;vec2 k=floor(p/1.1);zc=mix(vec3(.55,.3,.2),vec3(.6,.52,.4),mod(k.x+k.y,2.))*(.6+.4*d);} // feria
else if(zo>2.5&&zo<3.5){pl=1.;zc=vec3(.2,.21,.23)*(.75+.5*d);float li=smoothstep(.08,.05,abs(abs(q.x)-6.));zc=mix(zc,vec3(.8,.65,.15),li*.7);} // puerto
else if(zo>3.5&&zo<4.5){pl=.8;zc=vec3(.24,.19,.16)*(.6+.8*d);}                       // tierra
else if(zo>4.5&&zo<5.5){pl=1.;vec2 b=abs(q);float gi=uG.x;vec2 r_=gi>.5?q.yx:q;float ba=mod(floor((r_.x+17.)/3.4),2.);zc=mix(vec3(.13,.36,.15),vec3(.18,.45,.18),ba)*(.75+.35*e);b=abs(r_);float l=smoothstep(.09,.05,abs(b.x-16.4))*step(b.y,11.6)+smoothstep(.09,.05,abs(b.y-11.4))*step(b.x,16.6)+smoothstep(.09,.05,b.x)*step(b.y,11.4)+smoothstep(.09,.05,abs(length(q)-3.4));zc=mix(zc,vec3(.9),min(l,1.)*.85);}
else if(zo>5.5&&zo<6.5){pl=.85;zc=vec3(.38,.31,.18)*(.6+.6*d);}                      // granja
float en=smoothstep(20.5,19.2,max(abs(q.x),abs(q.y))+d*1.4);c=mix(c,zc,pl*en);c=mix(c,ad,ca);al=mix(al,-ju*2.+d,max(ca,zo>.5&&zo<1.5?en:0.));
c=mix(c,vec3(.8,.86,.97)*(.86+.2*g),uNieve*(1.-.72*ca*smoothstep(.35,.6,d)));al=mix(al,g*3.+d*.5,uNieve*.8);ro=mix(ro,.72,uNieve);
float ch=smoothstep(.52,.6,f2(p*.33+11.)+.12*ca)*uMojado*(1.-uNieve);ro=mix(ro,.05,ch);c=mix(c,c*.35,ch);al*=1.-ch;al+=ch*sin(length(fract(p*.8)-.5)*40.-uT*9.)*.05*uLl;
if(uLim.z>0.){float r=length(p-uLim.xy);float b=smoothstep(.5,0.,abs(r-uLim.z));gE=vec3(1.,.3,.12)*b*(1.4+sin(uT*4.)*.4);c*=1.-.35*step(uLim.z,r);}
diffuseColor.rgb=c;gR=ro;gM=0.;gA=al;}`;
const ZID = {
  pizzeria: 1,
  feria: 2,
  puerto: 3,
  deposito: 3,
  obra: 4,
  cementerio: 4,
  cancha: 5,
  granja: 6,
  barrio: 1,
  bosque: 0,
  laberinto: 0,
  estanque: 0,
};

const canvas = (w, h, f) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};
export const halo = canvas(128, 128, (g) => {
  const q = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  q.addColorStop(0, 'rgba(255,255,255,1)');
  q.addColorStop(0.25, 'rgba(255,255,255,.42)');
  q.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = q;
  g.fillRect(0, 0, 128, 128);
});
export class Escena {
  constructor(r, M, calidad = 2) {
    this.M = M;
    const te = (this.te = TEMA[M.tema]),
      s = (this.s = new THREE.Scene()),
      R = seededRng(M.seed * 7 + 3);
    this.t = 0;
    this.U = {
      uT: { value: 0 },
      uV: { value: M.tema === 'lluvia' ? 3 : 1.2 },
      uNieve: { value: te.nieve || 0 },
      uMojado: { value: te.mojado },
      uLim: { value: new THREE.Vector3() },
      uLl: { value: M.tema === 'lluvia' ? 1 : 0 },
    };
    s.fog = new THREE.FogExp2(te.niebla, te.fd);
    this.cielo(r);
    const hemi = new THREE.HemisphereLight(te.hemi[0], te.hemi[1], te.hemi[2]);
    const sol = (this.sol = new THREE.DirectionalLight(te.sol, te.si));
    this.dir = new THREE.Vector3(...te.dir).normalize();
    sol.castShadow = calidad > 0;
    sol.shadow.mapSize.set(calidad > 1 ? 2048 : 1024, calidad > 1 ? 2048 : 1024);
    Object.assign(sol.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 90 });
    sol.shadow.bias = -0.0006;
    sol.shadow.normalBias = 0.05;
    sol.shadow.radius = 2.5;
    s.add(hemi, sol, sol.target);
    this.hemi = hemi;
    // piezas por zona
    const mat = (this.mat = materialEscena(this.U)),
      L = (this.L = []),
      A = (this.A = { fuegos: [], norias: [], rotulos: [] }),
      Z = {};
    const zona = (x, z) =>
      (Z[`${Math.round(Math.max(-1.4, Math.min(1.4, x / PASO)))},${Math.round(Math.max(-1.4, Math.min(1.4, z / PASO)))}`] ||= new Piezas());
    for (const o of [...M.cajas, ...M.cils]) pieza(zona(o.x, o.z), o, R, L);
    for (const o of M.deco) adorno(zona(o.x, o.z), o, R, L, A);
    // suelo interior de la pizzería y tarima de la barra
    zona(0, 0).caja(0, 0.0, 0, 26, 0.03, 18, T.ajedrez, '#fff', { r: 0 });
    for (const m of M.muelles) {
      const P = zona(m.x, m.z);
      P.cil(m.x, m.y, m.z, 1.25, 0.16, T.goma, '#26262c', { n: 28 });
      P.toro(m.x, m.y + 0.17, m.z, 1.12, 0.1, T.luz, '#7dff5a', { rx: PI / 2, ex: 2.6 });
      P.cil(m.x, m.y + 0.14, m.z, 0.95, 0.06, T.rayas, '#3fae2a', { n: 24 });
    }
    for (const b of M.buzones) {
      const P = zona(b.x, b.z);
      P.cil(b.x + 1.1, b.y, b.z, 0.05, 1, T.metal, '#3a3d44', { n: 8 });
      P.caja(b.x + 1.1, b.y + 1, b.z, 0.34, 0.34, 0.55, T.pintura, '#c9281d', { r: 0.12 });
    }
    if (calidad > 0)
      for (const z of M.zonas) {
        const n = { bosque: 1300, laberinto: 900, estanque: 1200, granja: 700, cementerio: 800 }[z.k];
        const g = n && hierba(M, z, R, n * (calidad > 1 ? 1 : 0.5));
        if (g)
          zona(z.x, z.z).mete(g, 0, 0, 0, T.hoja, te.nieve ? '#a8b89a' : ['#5a8a3a', '#6b8a3a', '#4c7d3c'][Math.floor(R() * 3)], {
            k: 0.3,
          });
      }
    // horizonte: siluetas fuera de la tapia
    const H = new Piezas();
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * PI * 2 + R() * 0.08,
        r2 = 84 + R() * 26;
      const X = sin(a) * r2,
        ZZ = cos(a) * r2,
        q = R();
      if (i % 5 === 0) {
        // bloques de pisos con azotea: depósito, antenas y luz de aviso
        const w = 9 + R() * 6,
          h = 10 + R() * 15;
        H.caja(X, -1, ZZ, w, h, 9, T.fachada, '#4a4a5c', { k: q, ex: 30, ry: a, r: 0 });
        H.caja(X, h - 1.1, ZZ, w + 0.5, 0.5, 9.5, T.hormigon, '#3c3c48', { ry: a, r: 0 });
        H.cil(X + 1.5, h - 0.7, ZZ, 1.1, 2, T.tablas, '#4a3a30', { n: 12 });
        H.mete(new THREE.ConeGeometry(1.3, 0.9, 12), X + 1.5, h + 1.75, ZZ, T.chapa, '#3a3a40');
        H.cil(X - 2, h - 1, ZZ, 0.06, 5, T.metal, '#33343a', { n: 5 });
        H.esf(X - 2, h + 4.1, ZZ, 0.22, T.luz, '#ff2a1e', { ex: 5, n: 8, n2: 6 });
      } else if (i === 7) {
        // depósito de agua con el queso pintado
        for (const [u, v] of [
          [-2, -2],
          [2, -2],
          [-2, 2],
          [2, 2],
        ])
          H.cil(X + u, -1, ZZ + v, 0.22, 17, T.metal, '#3b3f46', { n: 6 });
        H.cil(X, 15, ZZ, 4, 6, T.chapa, '#b98a2a', { n: 24 });
        H.mete(new THREE.ConeGeometry(4.5, 2.6, 24), X, 22.2, ZZ, T.chapa, '#6a2a20');
        H.esf(X, 23.9, ZZ, 0.3, T.luz, '#ff2a1e', { ex: 5, n: 8, n2: 6 });
      } else if (i === 23 || i === 24 || i === 26) {
        // torres de alta tensión
        for (const v of [-1, 1]) H.cil(X + v * 1.3, -1, ZZ, 0.16, 24, T.metal, '#2c2f36', { n: 5, rz: v * 0.055 });
        for (const y of [6, 11, 16, 20]) H.caja(X, y, ZZ, 3.2 - y * 0.1, 0.14, 0.14, T.metal, '#2c2f36', { r: 0 });
        for (const y of [17, 21]) H.caja(X, y, ZZ, 9 - (y - 17), 0.2, 0.2, T.metal, '#2c2f36', { r: 0, ry: a });
      } else if (i === 38) {
        // iglesia con campanario
        H.caja(X, -1, ZZ, 9, 8, 12, T.piedra, '#4c4a52', { k: q, ry: a, r: 0 });
        H.caja(X, -1, ZZ, 4, 17, 4, T.piedra, '#54525c', { k: q, ry: a, r: 0 });
        H.mete(new THREE.ConeGeometry(3.2, 8, 4), X, 20, ZZ, T.tejas, '#2c2a38', { ry: a + PI / 4 });
        H.esf(X - sin(a) * 2.1, 12.5, ZZ - cos(a) * 2.1, 0.8, T.luz, '#ffb040', { ex: 2, n: 12, n2: 8 });
      } else {
        const h = 11 + R() * 9;
        H.mete(new THREE.ConeGeometry(h * 0.13, h, 7, 3), X, h * 0.45, ZZ, T.hoja, '#16281e', { k: q });
        H.mete(ramasPino(h, h * 0.3, q), X, -0.5, ZZ, T.hoja, q > 0.5 ? '#24402e' : '#1f3a34', { k: q });
      }
    }
    for (const P of [...Object.values(Z), H]) {
      const m = P.malla(mat);
      if (m) s.add(m);
    }
    this.suelo(M, te, r);
    if (M.agua.length) this.agua(M);
    for (const n of A.norias) this.noria(n);
    if (A.rotulos.length) this.rotulo(A.rotulos);
    for (const f of A.fuegos) this.fuego(...f);
    // halos de las luces, en un solo dibujo
    const g = new THREE.BufferGeometry(),
      F = L.filter((l) => l.farola).filter((l, i) => !(l.rota = i % 3 === 1)); // una de cada tres está rota
    g.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        F.flatMap((l) => [l.x, l.y + 0.15, l.z]),
        3,
      ),
    );
    this.halos = new THREE.Points(
      g,
      new THREE.PointsMaterial({
        map: halo,
        color: '#ffb45a',
        size: 4.2,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      }),
    );
    s.add(this.halos);
    // focos vivos: siempre los mismos, se mudan a las lámparas más cercanas
    this.pl = Array.from({ length: [3, 5, 7][calidad] }, () => {
      const p = new THREE.PointLight('#fff', 0, 17, 1.7);
      s.add(p);
      return p;
    });
    this.manchas(M, R);
    // la linterna de quien juega
    const li = (this.linterna = new THREE.SpotLight('#ffe9c4', 0, 40, 0.46, 0.65, 0.6));
    s.add(li, li.target);
    this.ap = 0;
    this.clima(M.tema);
  }
  // Rastros de sangre por el suelo: charcos, salpicones y arrastres que salen de la pizzería
  manchas(M, R) {
    const t = canvas(1024, 512, (g, w) => {
      g.clearRect(0, 0, w, 512);
      const gota = (x, y, r) => {
        g.beginPath();
        for (let i = 0; i <= 26; i++) {
          const a = (i / 26) * PI * 2,
            q = r * (0.8 + 0.2 * sin(a * 3 + x) + 0.13 * sin(a * 7 + y));
          g.lineTo(x + cos(a) * q, y + sin(a) * q);
        }
        g.fill();
      };
      g.fillStyle = '#fff';
      gota(256, 256, 120);
      for (let i = 0; i < 90; i++) {
        const a = R() * 6.3,
          d = 90 + R() * 145;
        gota(256 + cos(a) * d, 256 + sin(a) * d, 2 + R() ** 3 * 22);
      }
      // arrastre: cuatro dedos y un cuerpo
      for (let i = 0; i < 34; i++) {
        const y = 256 + (R() - 0.5) * 150,
          x0 = 540 + R() * 90,
          l = 150 + R() * 250;
        g.globalAlpha = 0.35 + R() * 0.5;
        g.lineWidth = 3 + R() * 13;
        g.strokeStyle = '#fff';
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(x0, y);
        g.quadraticCurveTo(x0 + l / 2, y + (R() - 0.5) * 40, Math.min(1000, x0 + l), y + (R() - 0.5) * 24);
        g.stroke();
      }
      g.globalAlpha = 1;
      gota(600, 256, 62);
    });
    const m = new THREE.MeshStandardMaterial({
        color: '#3a0504',
        alphaMap: null,
        map: t,
        transparent: true,
        roughness: 0.16,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -3,
      }),
      P = [],
      N = [],
      U = [],
      I = [];
    const pon = (x, z, w, l, r, u) => {
      const n = P.length / 3,
        c = cos(r),
        s = sin(r);
      for (const [a, b] of [
        [-0.5, -0.5],
        [0.5, -0.5],
        [0.5, 0.5],
        [-0.5, 0.5],
      ]) {
        P.push(x + a * l * c + b * w * s, 0.034, z - a * l * s + b * w * c);
        N.push(0, 1, 0);
        U.push(u * 0.5 + (a + 0.5) * 0.5, b + 0.5);
      }
      I.push(n, n + 2, n + 1, n, n + 3, n + 2);
    };
    for (const [x, z, r] of [
      [1, 11.6, -PI / 2],
      [-3, 4, 0.4],
      [6, -3, 1.2],
      [0, -11.5, PI / 2],
    ])
      pon(x, z, 1.9, 4.2, r, 1);
    for (const z of M.zonas)
      for (let i = 0; i < 6; i++) {
        const x = z.x + (R() - 0.5) * 32,
          y = z.z + (R() - 0.5) * 32;
        if (!libre(M, x, y) || M.agua.some((a) => Math.hypot(a.x - x, a.z - y) < a.r + 1.6)) continue;
        const u = R() < 0.55 ? 0 : 1,
          k = 1.3 + R() * 1.7;
        pon(x, y, k, u ? k * 2.1 : k, R() * 6.3, u);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    g.setIndex(I);
    this.sangre = new THREE.Mesh(g, m);
    this.sangre.receiveShadow = true;
    this.s.add(this.sangre);
  }
  cielo(r) {
    const te = this.te,
      m = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          a: { value: new THREE.Color(te.cielo[0]) },
          b: { value: new THREE.Color(te.cielo[1]) },
          c: { value: new THREE.Color(te.cielo[2]) },
          d: { value: new THREE.Vector3(...te.dir).normalize() },
          sc: { value: new THREE.Color(te.sol) },
          e: { value: te.est },
          uT: this.U.uT,
          ra: { value: 0 },
          os: { value: 1 },
          so: { value: this.M.tema === 'atardecer' ? 1 : 0 },
        },
        vertexShader:
          'varying vec3 v;void main(){v=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
        fragmentShader: `varying vec3 v;uniform vec3 a,b,c,d,sc;uniform float e,uT,ra,so,os;${RUIDO}
void main(){vec3 n=normalize(v);float h=max(n.y,0.);vec3 k=mix(c,b,smoothstep(0.,.22,h));k=mix(k,a,smoothstep(.16,.75,h));
vec2 p=n.xz/(n.y+.22);float cl=f2(p*1.3+uT*.008),c2=f2(p*3.1-uT*.012+4.);float nu=smoothstep(.45,.8,cl*.72+c2*.33)*smoothstep(.02,.2,n.y);k=mix(k,mix(b*.8,c*1.15,c2),nu*.75);
vec3 q=n*190.;vec3 i=floor(q);float s=h2(i.xy+i.z*7.3);k+=vec3(.9,.95,1.)*step(.9975,s)*smoothstep(.55,.1,length(fract(q)-.5))*e*(1.-nu)*(1.2+sin(uT*3.+s*900.))*1.4;
float m=dot(n,d);float r=so>.5?.985:.9955;vec3 lu=sc*(so>.5?3.2:1.7);float di=smoothstep(r,r+.0012,m);vec3 cr=lu*(so>.5?1.:.72+.4*f2(n.xy*36.+n.z*20.));k=mix(k,cr,di*(1.-nu*.6));k+=sc*(pow(max(m,0.),so>.5?18.:90.)*.55+pow(max(m,0.),6.)*.12);
k+=vec3(.7,.8,1.)*ra*(.4+nu);gl_FragColor=vec4(k*os,1.);}`,
      });
    this.skyM = m;
    const o = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 20), m);
    o.frustumCulled = false;
    o.renderOrder = -5;
    const p = new THREE.PMREMGenerator(r),
      sc = new THREE.Scene();
    sc.add(o);
    this.env = p.fromScene(sc, 0.02, 0.1, 200);
    p.dispose();
    this.s.environment = this.env.texture;
    this.s.environmentIntensity = 0.5;
    this.s.add(o);
  }
  suelo(M, te) {
    const z = new Float32Array(9);
    let gi = 0;
    for (const q of M.zonas) {
      z[(q.x / PASO + 1) * 3 + (q.z / PASO + 1)] = ZID[q.k] || 0;
      if (q.k === 'cancha') gi = q.g % 2;
    }
    const m = new THREE.MeshStandardMaterial();
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.U, {
        uZ: { value: z },
        uG: { value: new THREE.Vector2(gi, 0) },
        uS0: { value: new THREE.Color(te.suelo[0]) },
        uS1: { value: new THREE.Color(te.suelo[1]).multiplyScalar(1.9) },
      });
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vW;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>\nvarying vec3 vW;uniform float uT,uNieve,uMojado,uLl,uZ[9];uniform vec2 uG;uniform vec3 uS0,uS1,uLim;vec3 gE=vec3(0.);float gR,gM,gA;${RUIDO}`,
        )
        .replace('#include <map_fragment>', SUELO_F)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=gM;')
        .replace('#include <normal_fragment_maps>', RELIEVE('.012'))
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=gE;');
    };
    // agujeros para el agua
    const f = new THREE.Shape([
      new THREE.Vector2(-LADO - 60, -LADO - 60),
      new THREE.Vector2(LADO + 60, -LADO - 60),
      new THREE.Vector2(LADO + 60, LADO + 60),
      new THREE.Vector2(-LADO - 60, LADO + 60),
    ]);
    for (const a of M.agua) f.holes.push(new THREE.Path().absarc(a.x, -a.z, a.r, 0, PI * 2, true));
    const g = new THREE.ShapeGeometry(f, 40);
    g.rotateX(-PI / 2);
    const o = new THREE.Mesh(g, m);
    o.receiveShadow = true;
    this.s.add(o);
  }
  agua(M) {
    const m = new THREE.MeshStandardMaterial({
      color: this.te.nieve ? '#9fc4e8' : '#0d3a48',
      roughness: this.te.nieve ? 0.25 : 0.04,
      metalness: 0.1,
      transparent: true,
      opacity: 0.88,
    });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.U);
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vW;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', `#include <common>\nvarying vec3 vW;uniform float uT,uNieve;float gA;${RUIDO}`)
        .replace('#include <normal_fragment_maps>', `gA=(f2(vW.xz*1.4+uT*.25)+f2(vW.xz*2.3-uT*.2))*2.2*(1.-uNieve*.8);${RELIEVE('.03')}`);
    };
    for (const a of M.agua) {
      const o = new THREE.Mesh(new THREE.CircleGeometry(a.r + 0.1, 48).rotateX(-PI / 2), m);
      o.position.set(a.x, -0.12, a.z);
      o.receiveShadow = true;
      this.s.add(o);
      const b = new Piezas();
      b.mete(new THREE.CylinderGeometry(a.r + 0.02, a.r - 1.2, 1.2, 48, 1, true).scale(-1, 1, 1), a.x, -0.6, a.z, T.piedra, '#5a5a4a');
      b.toro(a.x, 0.02, a.z, a.r + 0.1, 0.2, T.piedra, '#7d7a70', { rx: PI / 2, n: 60 });
      this.s.add(b.malla(this.mat));
    }
  }
  noria([x, y, z, r]) {
    const P = new Piezas(),
      g = new THREE.Group();
    for (const b of [-0.6, 0.6]) {
      P.toro(0, 0, b, 5, 0.1, T.metal, '#e6e9f2', { n: 48 });
      for (let i = 0; i < 12; i++)
        P.caja(sin((i / 12) * PI * 2) * 2.5, cos((i / 12) * PI * 2) * 2.5 - 2.5, b, 0.09, 5, 0.09, T.metal, '#cfd4e0', {
          rz: -(i / 12) * PI * 2,
          r: 0,
        });
    }
    for (let i = 0; i < 36; i++)
      P.esf(sin((i / 36) * PI * 2) * 5, cos((i / 36) * PI * 2) * 5, 0.72, 0.1, T.luz, ['#ff5a8a', '#ffd76a', '#5fe0ff'][i % 3], {
        ex: 3.6,
        n: 8,
        n2: 6,
      });
    P.cil(0, -0.8, 0, 0.3, 1.6, T.metal, '#d8362f', { rx: PI / 2 });
    g.add(P.malla(this.mat));
    g.position.set(x, y + 7.2, z);
    g.rotation.y = r;
    this.s.add(g);
    const cab = [];
    for (let i = 0; i < 8; i++) {
      const c = new Piezas();
      c.caja(0, -1.35, 0, 1.1, 0.55, 1, T.pintura, COL.cas[i % 4], { r: 0.15, k: 0.01 });
      c.caja(0, -0.35, 0, 1.2, 0.12, 1.1, T.rayas, COL.cas[i % 4]);
      for (const a of [-1, 1]) c.cil(a * 0.45, -0.9, 0, 0.03, 0.6, T.metal, '#ddd', { n: 6 });
      const m = c.malla(this.mat);
      this.s.add(m);
      cab.push(m);
    }
    (this.nor ||= []).push({ g, cab, x, y: y + 7.2, z, r });
  }
  rotulo(L) {
    const t = canvas(1024, 256, (g, w, h) => {
      g.fillStyle = '#2a0803';
      g.beginPath();
      g.roundRect(6, 6, w - 12, h - 12, 60);
      g.fill();
      g.strokeStyle = '#ffcf5a';
      g.lineWidth = 10;
      g.stroke();
      g.font = '96px Bungee, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.shadowColor = '#ff3a1e';
      g.shadowBlur = 34;
      g.fillStyle = '#ffe7b0';
      g.fillText('La Luna de Queso', w / 2, h / 2 + 6, w - 90);
    });
    this.rot = new THREE.MeshBasicMaterial({ map: t, transparent: true, fog: false });
    this.rot.color.setScalar(1.5);
    for (const [x, y, z, r] of L) {
      const o = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 2.4), this.rot);
      o.position.set(x, y, z + (z > 0 ? 0.12 : -0.12));
      o.rotation.y = z > 0 ? 0 : PI;
      void r;
      this.s.add(o);
    }
  }
  fuego(x, y, z) {
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { uT: this.U.uT },
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 u;uniform float uT;${RUIDO}void main(){vec2 p=vec2(u.x-.5,u.y);float n=f2(vec2(p.x*4.,p.y*3.-uT*2.4));float f=smoothstep(.5*(1.-p.y),0.,abs(p.x)*1.5+n*p.y*.75)*smoothstep(1.,.35,p.y+n*.45);gl_FragColor=vec4(mix(vec3(1.,.16,.02),vec3(1.,.85,.35),f)*f*2.6,f);}`,
    });
    for (let i = 0; i < 3; i++) {
      const o = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2), m);
      o.position.set(x, y + 0.95, z);
      o.rotation.y = (i * PI) / 3;
      this.s.add(o);
    }
  }
  clima(t) {
    const n = { lluvia: 2600, nieve: 1900, luna: 120, niebla: 160, atardecer: 170, neon: 160 }[t],
      ll = t === 'lluvia',
      g = new THREE.InstancedBufferGeometry(),
      b = new THREE.PlaneGeometry(1, 1);
    g.index = b.index;
    g.attributes.position = b.attributes.position;
    const s = new Float32Array(n * 4);
    for (let i = 0; i < s.length; i++) s[i] = Math.random();
    g.setAttribute('s', new THREE.InstancedBufferAttribute(s, 4));
    g.instanceCount = n;
    const tipo = ll ? 0 : t === 'nieve' ? 1 : 2,
      m = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: tipo === 1 ? THREE.NormalBlending : THREE.AdditiveBlending,
        uniforms: {
          uT: this.U.uT,
          c: { value: new THREE.Vector3() },
          col: {
            value: new THREE.Color(
              { luna: '#cfe85a', niebla: '#b8ff7a', atardecer: '#ff5a30', neon: '#ff5ae0', lluvia: '#b8d4f0', nieve: '#ffffff' }[t],
            ),
          },
        },
        vertexShader: `attribute vec4 s;uniform float uT;uniform vec3 c;varying vec2 u;varying float a;void main(){u=position.xy;vec3 B=vec3(${tipo === 2 ? '40.,7.,40.' : '34.,17.,34.'});vec3 v=${tipo === 0 ? 'vec3(1.5,-24.,.5)' : tipo === 1 ? 'vec3(1.1,-1.9,.4)' : 'vec3(.25,.12,.2)'};vec3 p=s.xyz*B+v*uT*(.75+s.w*.5);${tipo ? 'p.xz+=vec2(sin(uT*.9+s.w*40.),cos(uT*.7+s.x*40.))*' + (tipo === 1 ? '.5' : '1.2') + ';' : ''}vec3 o=c-B*.5;${tipo === 2 ? 'o.y=0.2;' : ''}p=mod(p-o,B)+o;
vec4 m=viewMatrix*vec4(p,1.);${tipo === 0 ? 'vec3 d=normalize((viewMatrix*vec4(v,0.)).xyz);vec3 r=normalize(cross(d,m.xyz));m.xyz+=d*position.y*.75+r*position.x*.014;' : 'm.xy+=position.xy*' + (tipo === 1 ? '(.05+.07*s.w)' : '.11') + ';'}a=${tipo === 2 ? '.5+.5*sin(uT*2.+s.w*60.)' : 'smoothstep(1.,3.,-m.z)'};gl_Position=projectionMatrix*m;}`,
        fragmentShader: `varying vec2 u;varying float a;uniform vec3 col;void main(){${tipo === 0 ? 'float k=(1.-abs(u.x)*2.)*(.5-u.y)*.42;' : 'float k=smoothstep(.5,.05,length(u))*' + (tipo === 1 ? '.85' : '1.3') + ';'}gl_FragColor=vec4(col*${tipo === 2 ? '1.6' : '.95'},k*a);}`,
      });
    this.part = new THREE.Mesh(g, m);
    this.part.frustumCulled = false;
    this.s.add(this.part);
  }
  paso(dt, cam, foco) {
    this.t += dt;
    const t = this.t;
    this.U.uT.value = t % 1000;
    this.part.material.uniforms.c.value.copy(cam.position);
    // la sombra sigue a quien juega, a saltos de texel para que no tiemble
    const k = 52 / this.sol.shadow.mapSize.x,
      X = Math.round(foco.x / k) * k,
      Z = Math.round(foco.z / k) * k;
    this.sol.target.position.set(X, foco.y > 9 ? foco.y : 0, Z);
    this.sol.position.copy(this.dir).multiplyScalar(45).add(this.sol.target.position);
    // rayos
    if (this.M.tema === 'lluvia') {
      this.ra = Math.max(0, (this.ra || 0) - dt * 3.4);
      if ((this.pr = (this.pr ?? 6) - dt) < 0) {
        this.pr = 7 + Math.random() * 12;
        this.ra = 1;
        this.trueno?.();
      }
      const f = this.ra > 0.02 ? this.ra * (0.6 + 0.4 * sin(t * 70)) : 0;
      this.skyM.uniforms.ra.value = f * 0.9;
      this.hemi.intensity = this.te.hemi[2] + f * 3.2;
    }
    // un corte breve: todo se apaga un instante
    this.corte = Math.max(0, (this.corte || 0) - dt);
    const luz = (1 - this.ap) * (this.corte > 0 && sin(t * 60) < 0.4 ? 0.15 : 1);
    this.sol.intensity = this.te.si * (0.12 + 0.88 * luz);
    if (this.M.tema !== 'lluvia' || !(this.ra > 0.02)) this.hemi.intensity = this.te.hemi[2] * (0.22 + 0.78 * luz);
    this.skyM.uniforms.os.value = 1 - 0.75 * this.ap;
    this.halos.visible = luz > 0.5;
    this.linterna.intensity = 24 + this.ap * 34 + (this.foco || 0) * 40;
    // focos a las lámparas más cercanas
    if ((this.tl = (this.tl || 0) - dt) <= 0) {
      this.tl = 0.35;
      const c = this.L.map((l) => ({ l, d: (l.x - foco.x) ** 2 + (l.z - foco.z) ** 2 - l.i * 3 }))
        .sort((a, b) => a.d - b.d)
        .slice(0, this.pl.length)
        .map((q) => q.l);
      const libres = this.pl.filter((p) => !c.includes(p.l) || !p.l);
      for (const l of c)
        if (!this.pl.some((p) => p.l === l)) {
          const p = libres.pop();
          if (p) ((p.sig = l), (p.l = l));
        }
    }
    for (const p of this.pl) {
      const l = p.l;
      if (!l) continue;
      if (p.sig) {
        // se apaga antes de mudarse
        p.intensity -= dt * 160;
        if (p.intensity > 0) continue;
        p.sig = null;
        p.position.set(l.x, l.y, l.z);
        p.color.set(l.c);
        p.intensity = 0;
      }
      // al paso de un animatrónico las lámparas fallan
      const fallo = this.malos?.some((b) => (b.x - l.x) ** 2 + (b.z - l.z) ** 2 < 50)
        ? sin(t * 47 + l.z) * sin(t * 13) > 0
          ? 1
          : 0.08
        : 1;
      const rota = l.rota ? (sin(t * 31 + l.x) * sin(t * 7.3 + l.z) * sin(t * 1.1 + l.x) > 0.22 ? 0.7 : 0.03) : 1;
      const q = rota * fallo * luz * l.i * (l.f ? 0.85 + 0.2 * sin(t * 11 + l.x) + 0.12 * sin(t * 23) : 1);
      p.intensity += (q - p.intensity) * Math.min(1, dt * 6);
    }
    for (const n of this.nor || []) {
      n.g.rotation.z = t * 0.12;
      n.cab.forEach((c, i) => {
        const a = (i / n.cab.length) * PI * 2 - t * 0.12;
        const x = sin(a) * 5;
        c.position.set(n.x + x * cos(n.r), n.y + cos(a) * 5, n.z - x * sin(n.r));
        c.rotation.y = n.r;
        c.rotation.z = sin(t * 1.3 + i) * 0.06;
      });
    }
    if (this.rot) this.rot.color.setScalar(sin(t * 37) > 0.97 || sin(t * 0.7) > 0.985 ? 0.5 : 1.5);
  }
  quita() {
    this.s.traverse((o) => {
      if (o.userData.ajeno) return;
      o.geometry?.dispose?.();
      if (o.material?.dispose) o.material.dispose();
    });
    this.env.dispose();
    this.sol.shadow.map?.dispose();
  }
}
