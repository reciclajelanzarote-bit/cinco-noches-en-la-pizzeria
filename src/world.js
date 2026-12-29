// Gráficos. Los decorados son panoramas renderizados con Blender y proyectados sobre geometría real:
// calidad de película con el coste de una sola textura. Los personajes son 3D en tiempo real.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const rad = THREE.MathUtils.degToRad;
const lerp = THREE.MathUtils.lerp, clamp = THREE.MathUtils.clamp;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const DEF = { y: 0, lon: 75, lat: [-62, 26] };

// Cámara y luces de cada sala. Coordenadas de juego: x derecha, y arriba, -z hacia delante.
const V = {
  office: { h: 1.5, lon: 105, lat: [-50, 46], fov: 60, pitch: -3, amb: ['#5a5264', 0.5], key: [[0, 2.5, -1.2], '#ffc58a', 9], rim: [[0, 2.2, 1], '#6f86c8', 3] },
  stage: { h: 2.35, fov: 52, pitch: -12, amb: ['#4a3c66', 0.7], key: [[0.4, 3.4, -1.9], '#ffb877', 30], rim: [[-2.6, 3.2, -5], '#8a5cff', 34] },
  dining: { h: 2.5, fov: 54, pitch: -17, amb: ['#3c4468', 0.7], key: [[-0.6, 2.7, -2.4], '#ffb56a', 16], rim: [[1.5, 2.5, -6.5], '#7a8dff', 22] },
  reef: { h: 2.35, fov: 52, pitch: -13, amb: ['#23465e', 0.8], key: [[0.3, 2.9, -1.4], '#6fd2ff', 20], rim: [[-1.6, 2.2, -4.2], '#2f8bff', 14] },
  hallL: { h: 2.35, y: 1, fov: 52, pitch: -15, amb: ['#3c4a52', 0.5], key: [[0, 2.6, -4.6], '#c9e6d8', 17], rim: [[0, 2.3, -8], '#24ff70', 16] },
  cornerL: { h: 2.2, fov: 58, pitch: -17, amb: ['#443c34', 0.6], key: [[0.1, 2.0, -2.0], '#ffc07a', 9], rim: [[-1, 2.4, -4], '#6a86c8', 8] },
  hallR: { h: 2.35, y: 1, fov: 52, pitch: -14, amb: ['#3a2a66', 0.9], key: [[1.1, 1.5, -2.4], '#ff5a3a', 9], rim: [[-1.1, 1.6, -5.4], '#4a8aff', 22] },
  kitchen: { h: 2.35, fov: 54, pitch: -15, amb: ['#3c4c50', 0.7], key: [[0.6, 2.8, -2.4], '#cfeae2', 15], rim: [[-1.5, 1.3, -4.4], '#ff5a14', 26] }
};
// Dónde y cómo se coloca cada personaje: [x, z, giro, postura]
const SPOT = {
  stage: { bruno: [0, -3.75, 0, 'show', 0.45], tima: [-1.45, -3.7, 0.25, 'show', 0.45], otto: [1.32, -3.45, -0.25, 'show', 0.45] },
  dining: { bruno: [0.1, -2.7, 0, 'loom'], tima: [-1.05, -3.5, 0.3, 'tilt'], otto: [1.35, -4.3, -0.3, 'reach'] },
  kitchen: { bruno: [-1.5, -3.75, 0.3, 'loom'], otto: [1.45, -4.35, -0.35, 'tilt'], tima: [0.9, -3.9, -0.2, 'tilt'] },
  hallL: { tima: [0.35, -3.7, -0.1, 'tilt'], bruno: [-0.45, -5.2, 0.1, 'loom'], otto: [0.6, -6.2, -0.1, 'reach'] },
  cornerL: { tima: [0.3, -1.95, -0.15, 'reach'], bruno: [-0.5, -2.6, 0.2, 'loom'], otto: [0.7, -2.9, -0.2, 'tilt'] },
  hallR: { bruno: [0.25, -3.1, -0.05, 'loom'], otto: [-0.5, -4.2, 0.15, 'reach'], tima: [0.4, -5.3, -0.1, 'tilt'] },
  reef: { tima: [-1.55, -2.7, 0.4, 'tilt'], otto: [1.3, -2.6, -0.4, 'reach'], bruno: [0.9, -2.4, -0.3, 'loom'] }
};
const REEF = [[0, -5.05, 0, 'show', 0.3], [0.18, -4.12, 0.12, 'tilt', 0.3], [0.05, -2.75, -0.05, 'reach', 0]];
const DOOR = { L: [-3.02, -2.42, 0.9, 'door'], R: [3.02, -2.42, -0.9, 'door'] };
const POSE = { // giros de cabeza, mandíbula y brazos
  show: { lean: 0, head: [0, 0, 0], jaw: 0.05, armL: [-0.12, 0, 0.06], armR: [-0.12, 0, -0.06], foreL: [-0.35, 0, 0], foreR: [-0.35, 0, 0] },
  loom: { lean: 0.09, head: [0.16, 0, 0.05], jaw: 0.16, armL: [0.06, 0, 0.12], armR: [0.02, 0, -0.14], foreL: [-0.15, 0, 0], foreR: [-0.2, 0, 0] },
  tilt: { lean: 0.03, head: [0.05, 0, 0.36], jaw: 0.24, armL: [0.1, 0, 0.05], armR: [-0.3, 0, -0.05], foreL: [-0.1, 0, 0], foreR: [-0.8, 0, 0] },
  reach: { lean: 0.12, head: [0.02, 0, -0.18], jaw: 0.38, armL: [-1.15, 0, 0.1], armR: [-0.15, 0, -0.1], foreL: [-0.45, 0, 0], foreR: [-0.2, 0, 0] },
  door: { lean: 0.1, head: [0.08, 0, 0.12], jaw: 0.3, armL: [-0.2, 0, 0.08], armR: [-0.35, 0, -0.08], foreL: [-0.5, 0, 0], foreR: [-0.6, 0, 0] },
  lunge: { lean: 0.32, head: [-0.12, 0, 0], jaw: 0.72, armL: [-1.75, 0.1, 0.45], armR: [-1.75, -0.1, -0.45], foreL: [-0.5, 0, 0], foreR: [-0.5, 0, 0] }
};
export const JUMP = 1.5; // lo que dura el ataque, después de la espera a oscuras
const EYE = { bruno: ['#ff5a14', 0.33], tima: ['#ffcf1f', 0.32], otto: ['#9ff2ff', 0.36], tiko: ['#ff2020', 0.34] };

const PANO_VERT = `varying vec3 vP; void main(){ vec4 w = modelMatrix*vec4(position,1.); vP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`;
const PANO_FRAG = `
precision highp float; varying vec3 vP;
uniform sampler2D tA; uniform vec3 uC; uniform vec4 uR; uniform vec3 uK; uniform float uShift; uniform float uGlow; uniform vec3 uLamp;
#ifdef OFFICE
uniform sampler2D tL; uniform sampler2D tR; uniform sampler2D tD; uniform float kL; uniform float kR; uniform float uDoor; uniform vec2 uShut;
#endif
void main(){
  vec3 d = vP - uC; d.y += uShift; float r = length(d);
  vec2 uv = vec2((atan(d.x,-d.z)-uR.x)/uR.y, (asin(clamp(d.y/r,-1.,1.))-uR.z)/uR.w);
  if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.) { gl_FragColor=vec4(0.,0.,0.,1.); return; }
  #ifdef OFFICE
    vec3 c;
    if(uDoor>.5) c = texture2D(tD,uv).rgb*uK*1.6;
    else { // con la puerta cerrada, la luz del pasillo solo entra por la mirilla
      float sL = vP.x<-2.3 ? 1. : 1.-.92*uShut.x, sR = vP.x>2.3 ? 1. : 1.-.92*uShut.y;
      c = texture2D(tA,uv).rgb*uK + texture2D(tL,uv).rgb*kL*sL + texture2D(tR,uv).rgb*kR*sR;
    }
  #else
    vec3 c = texture2D(tA,uv).rgb*uK;
  #endif
  c += c*c*uGlow; // las luces fuertes vuelven a brillar por encima de 1
  gl_FragColor = vec4(c,1.);
}`;
const POST_FRAG = `
precision highp float; varying vec2 vUv; uniform sampler2D tS; uniform sampler2D tB; uniform float uT,uCam,uStat,uVig,uAb,uFlash,uFade,uExp,uGrain,uBloom; uniform vec2 uRes; uniform vec3 uTint; uniform sampler2D tBl; uniform float uBl,uBt; uniform vec4 uBf;
float h(vec2 p){ p=fract(p*vec2(443.897,441.423)); p+=dot(p,p.yx+19.19); return fract((p.x+p.y)*p.x); }
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){
  vec4 bl=texture2D(tBl,(vUv-.5)*uBf.xy+.5+uBf.zw); float bm=uBl*smoothstep(.12,.75,bl.r)*smoothstep(bl.g,bl.g+.05,uBt); vec2 bn=vec2(dFdx(bl.b),dFdy(bl.b));
  vec2 uv=vUv+bn*bm*.12, q=uv-.5; float r2=dot(q,q);
  uv = .5+q*(1.+uCam*(.10*r2+.10*r2*r2)-uCam*.035);
  float tear = step(.985-uStat*.25,h(vec2(floor(uv.y*38.),floor(uT*17.))))*(uStat*.09+uCam*.0025);
  uv.x += (h(vec2(floor(uv.y*90.),floor(uT*24.)))-.5)*tear*2. + uStat*.012*sin(uv.y*9.+uT*31.);
  float a = uAb*(.0012+.006*r2);
  vec3 c = vec3(texture2D(tS,uv+vec2(a,0.)).r, texture2D(tS,uv).g, texture2D(tS,uv-vec2(a,0.)).b);
  c += texture2D(tB,uv).rgb*uBloom;
  c = aces(c*uExp);
  c = pow(c,vec3(1./2.2));
  if(uCam>.01){
    float l=dot(c,vec3(.3,.59,.11)); c = mix(c, mix(vec3(l),c,.52)*uTint, uCam);
    c *= 1.-uCam*(.10+.06*sin(uv.y*uRes.y*1.6)); c += uCam*.028*smoothstep(.94,1.,sin(uv.y*3.2-uT*.9));
    vec2 e=smoothstep(vec2(0.),vec2(.012),uv)*smoothstep(vec2(0.),vec2(.012),1.-uv); c*=mix(1.,e.x*e.y,uCam);
  }
  float n=h(uv*uRes*.5+fract(uT)*91.7); c += (n-.5)*(uGrain+uCam*.05);
  c = mix(c, vec3(h(floor(uv*uRes*.4)+fract(uT*1.3)*57.))*(.25+.55*h(vec2(floor(uv.y*60.),floor(uT*30.)))), clamp(uStat,0.,1.)*.86);
  c *= 1.-uVig*smoothstep(.12,.72,r2*1.55);
  c = mix(c, vec3(.75,.02,.01)*(c.r+.25), uFlash);
  if(bm>.003) c = mix(c, c*mix(vec3(.85,.10,.07),vec3(.35,.01,.01),bl.b)+mix(vec3(.10,.002,.001),vec3(.035,.0,.0),bl.b)+vec3(.5,.35,.33)*pow(clamp(.5+bn.y*9.,0.,1.),14.)*.5, clamp(bm*1.15,0.,.96)); // sangre en la lente: tiñe, dobla la imagen y brilla
  gl_FragColor=vec4(c*uFade,1.);
}`;
const BLUR_FRAG = `precision highp float; varying vec2 vUv; uniform sampler2D tS; uniform vec2 uD; uniform float uTh;
void main(){ vec3 c=vec3(0.); float w=0.; for(int i=-4;i<=4;i++){ float k=exp(-float(i*i)/9.); vec3 s=min(texture2D(tS,vUv+uD*float(i)).rgb,vec3(6.)); if(uTh>0.){ float l=max(s.r,max(s.g,s.b)); s*=smoothstep(uTh*.6,uTh*1.7,l);} c+=s*k; w+=k;} gl_FragColor=vec4(c/w,1.); }`;
const FS_VERT = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;

function eyeTexture(col, size) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d', { willReadFrequently: true }); const mk = (em) => {
    g.fillStyle = em ? '#000' : '#2a1f18'; g.fillRect(0, 0, 256, 256);
    if (!em) { g.globalAlpha = 0.6; for (let i = 0; i < 34; i++) { const a = Math.random() * 6.28; g.strokeStyle = '#8d1f14'; g.lineWidth = 0.8 + Math.random() * 1.6; g.beginPath(); g.moveTo(128 + 126 * Math.cos(a), 128 + 126 * Math.sin(a)); g.quadraticCurveTo(128 + 95 * Math.cos(a + 0.15), 128 + 95 * Math.sin(a + 0.15), 128 + 78 * Math.cos(a - 0.05), 128 + 78 * Math.sin(a - 0.05)); g.stroke(); } g.globalAlpha = 1; }
    const R = 128 * size, gr = g.createRadialGradient(128, 128, R * 0.2, 128, 128, R); gr.addColorStop(0, em ? '#ffffff' : col); gr.addColorStop(0.45, col); gr.addColorStop(0.92, em ? '#000' : '#120a06'); g.fillStyle = gr; g.beginPath(); g.arc(128, 128, R, 0, 7); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1.5; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; g.beginPath(); g.moveTo(128 + R * 0.42 * Math.cos(a), 128 + R * 0.42 * Math.sin(a)); g.lineTo(128 + R * 0.95 * Math.cos(a), 128 + R * 0.95 * Math.sin(a)); g.stroke(); }
    g.fillStyle = '#000'; g.beginPath(); g.arc(128, 128, R * 0.4, 0, 7); g.fill();
    const t = new THREE.Texture(g.getImageData(0, 0, 256, 256)); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
  };
  return [mk(false), mk(true)];
}

// Mugre, desgaste y aceite sobre los muñecos. Crece con las noches (uG) y se calcula en espacio del modelo en reposo.
const DECAY = `
float dh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float dn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(dh(i),dh(i+vec3(1,0,0)),f.x),mix(dh(i+vec3(0,1,0)),dh(i+vec3(1,1,0)),f.x),f.y),mix(mix(dh(i+vec3(0,0,1)),dh(i+vec3(1,0,1)),f.x),mix(dh(i+vec3(0,1,1)),dh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float wet=0.,torn=0.,edge=0.;
void decay(inout vec3 c){
  float g=uG,a=dn(vR*5.)*.55+dn(vR*13.)*.3+dn(vR*37.)*.15,l=dot(c,vec3(.3,.59,.11));
  c=mix(c,vec3(l)*vec3(1.02,.93,.78),.3*g);                                 // color comido por los años
  c*=mix(1.,.34+.8*smoothstep(.3,.6,a),.85*g);                                // roña
  float e=min(length((vR-uE[0])*vec3(1.,.8,1.)),length((vR-uE[1])*vec3(1.,.8,1.)));
  c*=mix(1.,smoothstep(uR*.95,uR*2.0,e+(a-.5)*.05),.92*g);                    // cuencas hundidas
  float dx=min(abs(vR.x-uE[0].x),abs(vR.x-uE[1].x)),y=uE[0].y-vR.y,st=dn(vec3(vR.x*46.,vR.y*2.2,vR.z*9.));
  float tear=smoothstep(uR*.75,uR*.1,dx+(st-.5)*.05)*smoothstep(-.02,.03,y)*smoothstep(.55,.08,y)*step(uE[0].z-.42,vR.z)*smoothstep(.25,.5,st);
  float drip=smoothstep(.66,.74,dn(vec3(vR.x*30.,vR.y*1.6,vR.z*30.)))*smoothstep(.36,.6,dn(vR*3.+4.));
  float mouth=uJ*smoothstep(.42,.6,dn(vR*vec3(18.,6.,18.)));
  // roturas de la funda: asoma el armazón de metal, con el borde deshilachado
  float q=dn(vR*7.3+2.7)*.72+dn(vR*31.)*.28, th=.735-.05*g; torn=smoothstep(th,th+.012,q)*step(uR*2.6,e)*(1.-uJ)*step(.02,g); edge=smoothstep(th-.045,th,q)*(1.-torn)*step(uR*2.6,e)*(1.-uJ);
  c=mix(c,c*1.5+.035,edge*g*.8);
  float rib=.5+.5*sin(vR.y*230.+dn(vR*20.)*3.),cab=smoothstep(.35,.5,abs(fract(vR.x*19.+vR.y*4.)-.5)*2.)*smoothstep(.2,.5,dn(vR*40.));
  c=mix(c,mix(vec3(.018,.017,.018),vec3(.16,.15,.15),rib*.7)+vec3(.13,.01,.005)*cab,torn);
  // costura central con puntadas
  float sx=abs(vR.x), seam=smoothstep(.0075,.002,sx)*step(.5,vR.y)*step(vR.y,uE[0].y-.32), sti=smoothstep(.030,.024,sx)*smoothstep(.62,.72,sin(vR.y*150.))*step(.5,vR.y)*step(vR.y,uE[0].y-.32);
  c*=1.-.85*seam*g; c=mix(c,vec3(.045,.038,.03),sti*.8*g);
  wet=clamp(max(max(tear,drip*.8),mouth*.75),0.,1.)*g; c=mix(c,mix(vec3(.012,.008,.006),vec3(.17,.004,.003),max(max(mouth,tear*.85),drip*.7*step(.5,g))),wet*.93);
}`;
const LEGS = `
uniform mat4 uRest;uniform mat4 uRestI;uniform vec4 uL;varying vec3 vR;
vec3 leg(vec3 p,inout vec3 n,vec3 q0){ // cadera y rodilla: solo la pieza del cuerpo, por debajo de la cadera
  float H=.74,K=.41,a=q0.x>0.?uL.x:uL.y,k=q0.x>0.?uL.z:uL.w;
  float wk=smoothstep(K+.05,K-.05,q0.y),wh=smoothstep(H+.05,H-.07,q0.y); float x=k*wk,c=cos(x),s=sin(x); p.yz=vec2(K,0.)+mat2(c,s,-s,c)*(p.yz-vec2(K,0.)); n.yz=mat2(c,s,-s,c)*n.yz;
  x=a*wh;c=cos(x);s=sin(x); p.yz=vec2(H,0.)+mat2(c,s,-s,c)*(p.yz-vec2(H,0.)); n.yz=mat2(c,s,-s,c)*n.yz; return p;
}`;
const STAIN = `precision highp float;varying vec2 vUv;uniform float a,k,sd;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+sd)*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f4(vec2 p){return n(p)*.5+n(p*2.1)*.27+n(p*4.3)*.15+n(p*9.1)*.08;}
float blob(vec2 p,float r){return smoothstep(r+.02,r-.03,length(p));}
void main(){vec2 u=vUv;float m=0.,e=smoothstep(0.,.08,u.x)*smoothstep(0.,.08,u.y)*smoothstep(0.,.08,1.-u.x)*smoothstep(0.,.08,1.-u.y);
if(k<.5){float d=length((u-.5)*2.);m=smoothstep(.05,-.05,d-.62+(f4(u*5.+sd)-.5)*1.1);m=max(m,step(.955,n(u*36.))*smoothstep(1.,.5,d));}
else if(k<1.5){float c=.5+(n(vec2(u.y*3.,sd))-.5)*.35;float w=.26+.1*n(vec2(u.y*7.,sd+4.));m=smoothstep(w,w-.06,abs(u.x-c))*smoothstep(.22,.66,n(vec2((u.x-c)*22.+sd,u.y*1.7))*.62+n(vec2((u.x-c)*47.,u.y*3.1+3.))*.3+f4(u*vec2(5.,16.))*.3)*smoothstep(0.,.12,u.y);}
else {vec2 p=(u-vec2(.5,.66))*vec2(1.,1.35);m=blob(p*vec2(1.,.9),.13);for(int i=0;i<4;i++){float t=float(i),x=-.105+t*.07;for(int j=0;j<5;j++)m=max(m,blob(p-vec2(x*(1.+float(j)*.07),.14+float(j)*(.036-.004*abs(t-1.5))),.03));}for(int j=0;j<4;j++)m=max(m,blob(p-vec2(.15+float(j)*.03,-.02+float(j)*.03),.032));m*=.55+.6*f4(u*14.);
float dr=smoothstep(.5,.72,n(vec2(u.x*26.,sd)))*smoothstep(.13,.1,abs(u.x-.5))*smoothstep(.62,.6,u.y)*smoothstep(.02+.4*n(vec2(u.x*26.,9.)),.3,u.y+.05);m=max(m,dr*.9);}
m*=e*a;gl_FragColor=vec4(mix(vec3(1.),mix(vec3(.42,.05,.04),vec3(.10,.008,.006),smoothstep(.3,1.,m)),clamp(m*1.2,0.,1.)),1.);}`;
const FL = -Math.PI / 2, STAINS = { // tipo (0 charco, 1 arrastre, 2 mano), sitio, giro, tamaño, desde qué noche, azar
  dining: [[1, [0.35, 0.012, -3.3], [FL, 0, 0.5], [0.8, 2.6], 0.25, 3], [0, [0.7, 0.014, -2.6], [FL, 0, 0], [1.2, 1.0], 0.5, 5]], kitchen: [[0, [0.35, 0.012, -2.75], [FL, 0, 0], [1.5, 1.1], 0.25, 8], [1, [-0.6, 0.014, -3.4], [FL, 0, 1.1], [0.7, 2.2], 0.5, 2]],
  hallL: [[1, [0.1, 0.012, -4.6], [FL, 0, 0.06], [0.95, 4.6], 0.25, 7], [0, [-0.1, 0.014, -2.5], [FL, 0, 0], [1.2, 1.1], 0.75, 4]], hallR: [[1, [0.05, 0.012, -4.2], [FL, 0, -0.08], [0.85, 3.8], 0.25, 9]], cornerL: [[0, [0.1, 0.012, -2.5], [FL, 0, 0], [1.6, 1.3], 0.25, 6]], reef: [[1, [0.1, 0.012, -3.1], [FL, 0, 0.12], [0.8, 2.4], 0.5, 1]],
  office: [[2, [-1.5, 1.6, -3.27], [0, 0, 0.18], [0.36, 0.64], 0.25, 2], [2, [0.75, 1.56, -3.27], [0, 0, -0.3], [0.28, 0.5], 0.5, 5], [2, [1.62, 1.12, -2.7], [0, 0, 0.3], [0.34, 0.6], 0.75, 9]] };
export class World {
  constructor(canvas, base = 'assets/') {
    this.canvas = canvas; this.base = base; this.t = 0; this.rooms = {}; this.chars = {}; this.view = null; this.quality = 2; this.scale = 1;
    this.look = { yaw: 0, pitch: 0, ty: 0, tp: 0 }; this.doors = { L: 0, R: 0 }; this.lights = { L: 0, R: 0 }; this.on = { L: false, R: false }; this.power = 1; this.powerT = 1;
    this.fx = { stat: 0, flash: 0, fade: 1, fadeT: 1, shake: 0 }; this.reduced = false; this.bright = 1; this.gore = true; this.jump = null; this.eyesOnly = false; this.zoom = 1;
    const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false }));
    r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; r.info.autoReset = false;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(60, 1, 0.05, 30);
    const pm = new THREE.PMREMGenerator(r); this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
    this.scene.environmentIntensity = 0.1;
    // Conjunto fijo de luces: se recolocan en cada sala, así nunca hay que recompilar shaders a mitad de partida.
    this.amb = new THREE.HemisphereLight('#fff', '#0a0806', 1); this.key = new THREE.PointLight('#fff', 10, 0, 2); this.rim = new THREE.PointLight('#fff', 10, 0, 2); this.fill = new THREE.PointLight('#fff', 0, 0, 2);
    this.scene.add(this.amb, this.key, this.rim, this.fill);
    this.rt = null; const quad = new THREE.PlaneGeometry(2, 2); this.fsScene = new THREE.Scene(); this.fsCam = new THREE.Camera(); this.fsQuad = new THREE.Mesh(quad); this.fsQuad.frustumCulled = false; this.fsScene.add(this.fsQuad);
    const U = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }]));
    this.post = new THREE.ShaderMaterial({ vertexShader: FS_VERT, fragmentShader: POST_FRAG, depthTest: false, depthWrite: false, uniforms: U({ tS: null, tB: null, uT: 0, uCam: 0, uStat: 0, uVig: 0.75, uAb: 1, uFlash: 0, uFade: 1, uExp: 1.15, uGrain: 0.045, uBloom: 0.5, uRes: new THREE.Vector2(), uTint: new THREE.Vector3(0.88, 1.04, 0.98), tBl: this.lensBlood(), uBl: 0, uBt: 0, uBf: new THREE.Vector4(1, 1, 0, 0) }) });
    this.blur = new THREE.ShaderMaterial({ vertexShader: FS_VERT, fragmentShader: BLUR_FRAG, depthTest: false, depthWrite: false, uniforms: U({ tS: null, uD: new THREE.Vector2(), uTh: 0 }) });
    this.initBlood(); this.loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    this.shadowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 6, 64, 64, 62); q.addColorStop(0, 'rgba(0,0,0,.92)'); q.addColorStop(0.45, 'rgba(0,0,0,.55)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; this.onLost?.(); });
    canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.onRestored?.(); });
    this.resize();
  }

  // --- sangre ---
  lensBlood() { // rojo: cuánta hay; verde: cuándo llega (primero salpica, luego escurre); azul: grosor
    const W = 896, H = 504, a = new Uint8Array(W * H * 4), th = new Float32Array(W * H), at = new Float32Array(W * H).fill(1), R = Math.random;
    const dab = (x, y, r, t, k = 1, st = 1, an = 0) => { const p1 = R() * 6.3, p2 = R() * 6.3, ir = r > 5 ? 0.24 : 0.08, e = r * st * 1.35, c = Math.cos(an), s = Math.sin(an); for (let j = Math.max(0, y - e | 0); j < Math.min(H, y + e + 1); j++) for (let i = Math.max(0, x - e | 0); i < Math.min(W, x + e + 1); i++) { const u = ((i - x) * c + (j - y) * s) / st, v = -(i - x) * s + (j - y) * c, g = Math.atan2(v, u), q = r * (1 + ir * (Math.sin(g * 3 + p1) * 0.6 + Math.sin(g * 7 + p2) * 0.4)), d = 1 - (u * u + v * v) / (q * q); if (d > 0) { const n = j * W + i, z = Math.sqrt(d) * k; if (z > th[n]) th[n] = z; if (t < at[n]) at[n] = t; } } };
    for (let s = 0; s < 46; s++) { const an = R() * 6.283, f = 0.55 + R() * 0.5, x = W * (0.5 + Math.cos(an) * f * 0.5), y = H * (0.5 + Math.sin(an) * f * 0.52), r = 2.5 + R() ** 3.2 * 22, t = R() * 0.07; dab(x, y, r, t, 1, 1 + R() * 0.8, an); for (let k = 0; k < 11; k++) { const q = r * (1 + R() * 3.6), b = an + (R() - 0.5) * 0.9, z = 0.7 + R() * r * 0.2; dab(x + Math.cos(b) * q, y + Math.sin(b) * q, z, t + 0.01, 0.9, 1 + q / r * 0.22, b); } // cada salpicadura se estira en la dirección del golpe
      if (r > 8) for (let n = 1 + (R() * 2.4 | 0); n--;) { let px = x + (R() - 0.5) * r, w = 1.6 + R() * 2.2, L = 30 + R() * 210, dr = 0; for (let d = 0; d < L; d += 1.2) { dr = dr * 0.96 + (R() - 0.5) * 0.09; px += dr; dab(px, y - r * 0.5 - d, w * (0.8 + 0.2 * Math.sin(d * 0.09)), 0.1 + 0.85 * Math.pow(d / 240, 0.7), 0.7); } dab(px, y - r * 0.5 - L, w * 1.6, 0.1 + 0.85 * Math.pow(L / 240, 0.7), 1, 1.4, 1.57); } }
    const box = (o, d) => { const c = o.slice(); for (let n = d; n < c.length - d; n++) o[n] = (c[n - d] + 2 * c[n] + c[n + d]) / 4; }, low = (d) => { const c = at.slice(); for (let n = d; n < c.length - d; n++) at[n] = Math.min(c[n - d], c[n], c[n + d]); }; for (let i = 0; i < 2; i++) { box(th, 1); box(th, W); } for (let i = 0; i < 3; i++) { low(1); low(W); } // bordes suaves
    for (let n = 0; n < W * H; n++) { a[n * 4] = Math.min(1, th[n] * 2.4) * 255; a[n * 4 + 1] = at[n] * 255; a[n * 4 + 2] = th[n] * 255; a[n * 4 + 3] = 255; } const t = new THREE.DataTexture(a, W, H); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
  }
  initBlood() { // gotas con gravedad, roce del aire y choque con mesa, suelo y lente
    const n = 150, m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ color: '#4a0302', roughness: 0.12, metalness: 0 }), n); m.frustumCulled = false; m.visible = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.scene.add(m); this.drops = { m, n, next: 0, p: new Float32Array(n * 3), v: new Float32Array(n * 3), r: new Float32Array(n), s: new Uint8Array(n) }; this.wetL = this.lensT = 0;
  }
  bleed(o, dir, count, speed = 3.2) { if (!this.gore) return; const D = this.drops; D.m.visible = true; for (let i = 0; i < count; i++) { const k = D.next; D.next = (k + 1) % D.n; const v = speed * (0.35 + Math.random() * 0.9); for (let a = 0; a < 3; a++) { D.p[k * 3 + a] = o[a] + (Math.random() - 0.5) * 0.09; D.v[k * 3 + a] = (dir[a] + (Math.random() - 0.5) * 0.95) * v; } D.r[k] = 0.0025 + Math.random() ** 3 * 0.012; D.s[k] = 1; } }
  stepBlood(dt) {
    const D = this.drops; if (!D.m.visible) return; const M = (this._m ||= new THREE.Matrix4()), Q = (this._q2 ||= new THREE.Quaternion()), P = (this._p ||= new THREE.Vector3()), S = (this._s ||= new THREE.Vector3()), U = (this._u ||= new THREE.Vector3(0, 0, 1)), W = (this._w ||= new THREE.Vector3()); const h = Math.min(dt, 0.05);
    for (let k = 0; k < D.n; k++) { const i = k * 3, r = D.r[k];
      if (D.s[k] === 1) { const vx = D.v[i], vy = D.v[i + 1], vz = D.v[i + 2], sp = Math.hypot(vx, vy, vz), drag = Math.min(1, (0.0009 / r) * sp * h); D.v[i] -= vx * drag; D.v[i + 1] -= vy * drag + 9.81 * h; D.v[i + 2] -= vz * drag; for (let a = 0; a < 3; a++) D.p[i + a] += D.v[i + a] * h; const [x, y, z] = [D.p[i], D.p[i + 1], D.p[i + 2]];
        if (z > -0.12 && Math.abs(x) < 0.3 && Math.abs(y - 1.5) < 0.25) { D.s[k] = 0; this.wetL = Math.min(1, this.wetL + 0.12); } else if (z > 0.4) D.s[k] = 0; else { const top = Math.abs(x) < 1.25 && z > -1.76 && z < -0.94 ? 0.787 : 0.004; if (y < top) { D.p[i + 1] = top; D.s[k] = 2; D.r[k] = r * (1.6 + Math.min(2.6, sp * 0.45)); } } }
      P.set(D.p[i], D.p[i + 1], D.p[i + 2]); if (D.s[k] === 1) { W.set(D.v[i], D.v[i + 1], D.v[i + 2]); const sp = W.length(); Q.setFromUnitVectors(U, W.normalize()); const st = 1 + Math.min(3.5, sp * 0.45); S.set(r / Math.sqrt(st), r / Math.sqrt(st), r * st); } else if (D.s[k] === 2) { Q.identity(); S.set(D.r[k], 0.0012, D.r[k]); } else S.setScalar(0); D.m.setMatrixAt(k, M.compose(P, Q, S)); }
    D.m.instanceMatrix.needsUpdate = true;
  }
  newBlood() { const L = (this.bloods ||= [this.post.uniforms.tBl.value]); if (L.length < 4) L.push(this.lensBlood()); const z = 0.72 + Math.random() * 0.26, o = (1 - z) * 0.5; this.post.uniforms.tBl.value = L[Math.floor(Math.random() * L.length)]; this.post.uniforms.uBf.value.set(Math.random() < 0.5 ? z : -z, z, (Math.random() * 2 - 1) * o, (Math.random() * 2 - 1) * o); }
  clearBlood() { const D = this.drops; D.s.fill(0); D.m.visible = false; this.wetL = this.lensT = 0; }
  stains(night) { this.stain = this.gore ? clamp((night - 1) / 4, 0, 1) : 0; for (const r of Object.values(this.rooms)) for (const d of r.stains || []) { d.visible = this.stain >= d.userData.min; d.material.uniforms.a.value = Math.min(1, 0.45 + this.stain * 0.6); } }
  roomStains(room, list) { // manchas del suelo y las paredes: multiplican la luz que ya hay, por eso encajan con la sala
    if (!list) return; room.stains = []; for (const [kind, p, rot, size, min, seed] of list) { const m = new THREE.Mesh(new THREE.PlaneGeometry(...size), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, uniforms: { a: { value: 1 }, k: { value: kind }, sd: { value: seed } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: STAIN })); m.position.set(...p); m.rotation.set(...rot); m.userData.min = min; m.visible = false; m.renderOrder = 1; room.group.add(m); room.stains.push(m); }
  }

  // --- carga ---
  async load(rooms, chars, progress) {
    const jobs = []; let done = 0; const step = (p) => { jobs.push(p.then((v) => { done++; progress?.(done / jobs.length); return v; })); };
    for (const k of rooms) if (!this.rooms[k]) step(this.loadRoom(k));
    for (const k of chars) if (!this.chars[k]) step(this.loadChar(k));
    await Promise.all(jobs);
  }
  async tex(name) {
    const t = await new Promise((ok, no) => new THREE.TextureLoader().load(this.base + name, ok, undefined, () => no(new Error('No se pudo cargar ' + name))));
    t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t;
  }
  async loadRoom(k) {
    const off = k === 'office', names = off ? ['office_base', 'office_L', 'office_R', 'office_cerrada'] : [k];
    const [g, ...tx] = await Promise.all([this.loader.loadAsync(this.base + k + '.glb'), ...names.map((n) => this.tex(n + '.webp'))]);
    const v = { ...DEF, ...V[k] }, group = new THREE.Group(); group.visible = false;
    const uni = { tA: { value: tx[0] }, uC: { value: new THREE.Vector3(0, v.h, -v.y) }, uR: { value: new THREE.Vector4(rad(-v.lon), rad(v.lon * 2), rad(v.lat[0]), rad(v.lat[1] - v.lat[0])) }, uK: { value: new THREE.Vector3(1, 1, 1) }, uGlow: { value: 1.2 }, uLamp: { value: new THREE.Vector3() } };
    if (off) Object.assign(uni, { tL: { value: tx[1] }, tR: { value: tx[2] }, tD: { value: tx[3] }, kL: { value: 0 }, kR: { value: 0 }, uShut: { value: new THREE.Vector2() } });
    const mk = (extra) => new THREE.ShaderMaterial({ vertexShader: PANO_VERT, fragmentShader: PANO_FRAG, side: THREE.DoubleSide, defines: off ? { OFFICE: 1 } : {}, uniforms: { ...uni, uShift: { value: 0 }, ...(off ? { uDoor: { value: 0 } } : {}), ...extra } });
    const shell = mk(), room = { group, uni, v };
    g.scene.updateMatrixWorld(true); const ms = []; g.scene.traverse((o) => o.isMesh && ms.push(o));
    for (const o of ms) {
      const m = new THREE.Mesh(o.geometry, shell); m.applyMatrix4(o.matrixWorld); m.frustumCulled = false; const nm = o.name + (o.parent?.name || '');
      const d = /door([LR])/.exec(nm); if (d) { m.material = mk({ uDoor: { value: 1 } }); m.userData.y0 = m.position.y; room['door' + d[1]] = m; } group.add(m);
    }
    this.roomStains(room, STAINS[k]); room.env = this.envOf(tx[0].image, v); if (off) this.officeExtras(room);
    this.scene.add(group); this.rooms[k] = room; for (const t of tx) this.r.initTexture(t); return room;
  }
  envOf(img, v) { // la propia sala ilumina y se refleja en los muñecos
    const W = 256, H = 128, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), x = (0.25 - v.lon / 360) * W, w = (v.lon / 180) * W, y = (0.5 - v.lat[1] / 180) * H, h = ((v.lat[1] - v.lat[0]) / 180) * H;
    g.fillStyle = '#050506'; g.fillRect(0, 0, W, H); g.save(); g.scale(-1, 1); g.globalAlpha = 0.5; g.drawImage(img, -(x + W / 2 + w), y, w, h); g.restore(); g.globalAlpha = 1; for (const o of [0, W]) g.drawImage(img, x + o, y, w, h);
    const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; const pm = (this.pm ||= new THREE.PMREMGenerator(this.r)), e = pm.fromEquirectangular(t).texture; t.dispose(); return e;
  }
  officeExtras(room) {
    const fan = new THREE.Group(); fan.position.set(1.02, 1.085, -1.4); const mat = new THREE.MeshStandardMaterial({ color: '#4a5058', roughness: 0.4, metalness: 0.6, side: THREE.DoubleSide, transparent: true, opacity: 0.55 });
    for (let i = 0; i < 4; i++) { const s = new THREE.Shape(); s.moveTo(0.02, -0.02); s.quadraticCurveTo(0.1, -0.075, 0.155, -0.03); s.quadraticCurveTo(0.165, 0.03, 0.12, 0.055); s.quadraticCurveTo(0.06, 0.04, 0.02, 0.02); const b = new THREE.Mesh(new THREE.ShapeGeometry(s, 6), mat); b.rotation.z = i * Math.PI / 2; b.rotation.x = 0.25; fan.add(b); }
    room.group.add(fan); room.fan = fan;
    const art = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.MeshBasicMaterial({ map: t }); m.userData.draw = (...a) => { f(c.getContext('2d'), ...a); t.needsUpdate = true; }; (room.lit ||= []).push(m); return m; };
    room.clock = art(256, 256, (g, h) => { g.fillStyle = '#17120f'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#b9ae94'; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fill(); g.strokeStyle = '#1b1512'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.lineWidth = i % 3 ? 4 : 9; g.beginPath(); g.moveTo(128 + 92 * Math.sin(a), 128 - 92 * Math.cos(a)); g.lineTo(128 + 106 * Math.sin(a), 128 - 106 * Math.cos(a)); g.stroke(); } for (const [a, l, w] of [[(h / 12) * 2 * Math.PI, 54, 12], [(h % 1) * 2 * Math.PI, 84, 7]]) { g.lineWidth = w; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + l * Math.sin(a), 128 - l * Math.cos(a)); g.stroke(); } }); room.clock.userData.draw(0);
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.172, 40), room.clock); face.position.set(0.38, 2.2, -3.3); room.group.add(face);
    room.note = art(360, 480, (g, L) => { g.fillStyle = '#cbbf9f'; g.fillRect(0, 0, 360, 480); g.fillStyle = 'rgba(70,40,15,.16)'; for (let i = 0; i < 30; i++) g.fillRect(Math.random() * 360, Math.random() * 480, Math.random() * 70, 2); g.beginPath(); g.arc(270, 390, 52, 0, 7); g.lineWidth = 9; g.strokeStyle = 'rgba(80,45,15,.3)'; g.stroke(); g.fillStyle = '#17110d'; L.forEach(([t, z, c], i) => { g.fillStyle = c || '#17110d'; g.font = `${z}px Bungee, Impact, sans-serif`; g.textAlign = 'center'; g.fillText(t, 180, 80 + i * 72, 330); }); });
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), room.note); paper.position.set(-0.55, 1.73, -3.3); paper.rotation.z = 0.05; room.group.add(paper); room.paper = paper;
    // pantallas vivas sobre los monitores renderizados
    // Los tres monitores enseñan las cámaras de verdad; a veces, un ojo
    room.screens = []; const vs = 'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fs = `precision highp float;varying vec2 vUv;uniform float t,k,e,g;uniform vec3 c;uniform vec4 w;uniform sampler2D m,lab;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
      void main(){vec2 p=(vUv-.5)*2.;p*=1.+.07*dot(p.yx,p.yx);vec2 q=abs(p);float ma=smoothstep(1.,.975,max(q.x,q.y));float ed=pow(max(q.x,q.y),6.);vec2 v=p*.5+.5;
      float n=h(floor(v*vec2(150.,104.))+floor(t*18.)),tr=step(.985,h(vec2(floor(v.y*22.),floor(t*6.))))*.05;v.x+=tr;
      float l=dot(pow(max(texture2D(m,w.xy+v*w.zw).rgb,0.),vec3(.62)),vec3(.35,.5,.15));float s=.72+.28*sin(v.y*330.),bar=smoothstep(.09,0.,abs(fract(v.y-t*.13)-.5));
      vec3 o=c*(l*1.5+.05+n*.09+bar*.06)*s;float tx=texture2D(lab,v).r*(.75+.25*step(.5,fract(t*.7))*step(v.y,.2)+.0);o+=c*tx*.9;
      vec2 z=(v-.5)*vec2(1.39,1.);float al=smoothstep(.03,0.,abs(z.y)-.30*(1.-pow(abs(z.x)/.62,2.)));vec2 i=z-vec2(g*.25,0.);float r=length(i);float ey=al*(.2+smoothstep(.24,.21,r)*1.2*(.55+.45*sin(atan(i.y,i.x)*31.+r*40.))-smoothstep(.1,.085,r)*3.);
      o=mix(o,vec3(1.,.08,.04)*max(ey,0.)*s+n*.06*vec3(1.,.2,.1),e);o*=1.-.75*ed;gl_FragColor=vec4(mix(vec3(.004),o*k,ma),1.);}`;
    for (const [x, y, z, w, ry, c, txt, win, view] of [[-0.6, 1.03, -1.392, 0.415, 14, '#5fd6c4', 'CAM 04', [0.32, 0.34, 0.36, 0.44], 'hallL'], [0, 1.1, -1.468, 0.495, 0, '#7fe6d6', 'CAM 01', [0.28, 0.42, 0.44, 0.46], 'stage'], [0.6, 1.01, -1.397, 0.385, -14, '#ff6a54', 'SISTEMA', [0.3, 0.38, 0.4, 0.44], 'reef']]) {
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 184; const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.font = '20px Tech, monospace'; g.fillText(txt, 18, 32); g.fillText('REC', 200, 32); g.beginPath(); g.arc(188, 26, 6, 0, 7); g.fill(); g.font = '15px Tech, monospace'; g.fillText(view === 'reef' ? 'TE VEO' : 'LA LUNA DE QUESO', 18, 168);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.72), new THREE.ShaderMaterial({ vertexShader: vs, uniforms: { t: { value: 0 }, k: { value: 1 }, e: { value: 0 }, g: { value: 0 }, c: { value: new THREE.Color(c) }, w: { value: new THREE.Vector4(...win) }, m: { value: null }, lab: { value: new THREE.CanvasTexture(cv) } }, fragmentShader: fs }));
      m.userData.view = view; m.position.set(x, y, z); m.rotation.y = rad(ry); room.group.add(m); room.screens.push(m);
    }
  }
  async loadChar(k) {
    const g = await this.loader.loadAsync(this.base + k + '.glb'), root = new THREE.Group(), c = (root.rotation.order = 'YXZ') && { kind: k, root, bones: {}, rest: {}, eyes: [], pose: 'show', cur: null, seed: Math.random() * 100, twitch: 0, nextTwitch: 2 };
    g.scene.traverse((o) => {
      if (o.isMesh) { const m = o.material; m.envMapIntensity = 1; m.normalScale?.set(1.25, 1.25); m.aoMap = m.metalnessMap; m.aoMapIntensity = 0.85; for (const t of [m.map, m.normalMap, m.metalnessMap]) if (t) { t.anisotropy = 4; this.r.initTexture(t); } o.frustumCulled = false; this.decay(o, c, g.scene); }
      const n = o.name.replace(/[._]?\d+$/, ''); if (['body', 'head', 'jaw', 'armL', 'armR', 'foreL', 'foreR'].includes(n) && !c.bones[n]) { c.bones[n] = o; c.rest[n] = o.quaternion.clone(); if (n === 'head') c.headPos = o.position.clone(); }
    });
    const [map, em] = eyeTexture(...EYE[k]); c.eyeMat = new THREE.MeshStandardMaterial({ map, emissiveMap: em, emissive: '#fff', emissiveIntensity: 1.2, roughness: 0.08 });
    const geo = new THREE.SphereGeometry(1, 28, 20); const uv = geo.attributes.uv, ps = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + ps.getX(i) * 0.5, 0.5 + ps.getY(i) * 0.5);
    for (const s of ['L', 'R']) { const a = g.scene.getObjectByName('eye' + s), e = new THREE.Mesh(geo, c.eyeMat); a.add(e); e.frustumCulled = false; c.eyes.push(e); }
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.5), new THREE.MeshBasicMaterial({ map: this.shadowTex, transparent: true, depthWrite: false, color: '#000', polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.006; c.shadow = sh; root.add(sh);
    c.model = g.scene; root.add(g.scene); root.visible = false; this.scene.add(root); this.chars[k] = c; return c;
  }
  decay(o, c, scene) {
    if (!c.uG) { scene.updateMatrixWorld(true); c.uG = { value: 0.8 }; c.uL = { value: new THREE.Vector4() }; c.uE = { value: ['L', 'R'].map((n) => scene.getObjectByName('eye' + n).getWorldPosition(new THREE.Vector3())) }; c.uR = { value: scene.getObjectByName('eyeL').getWorldScale(new THREE.Vector3()).x }; }
    const m = (o.material = o.material.clone()), rest = { value: o.matrixWorld.clone() }, resti = { value: o.matrixWorld.clone().invert() }; let jaw = 0, body = true; for (let p = o; p; p = p.parent) { if (/^jaw/.test(p.name)) jaw = 1; if (/^(jaw|head|arm|fore)/.test(p.name)) body = false; }
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uG: c.uG, uE: c.uE, uR: c.uR, uRest: rest, uRestI: resti, uL: body ? c.uL : { value: new THREE.Vector4() }, uJ: { value: jaw } });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + LEGS).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec3 q0=(uRest*vec4(position,1.)).xyz,q1=leg(q0,objectNormal,q0);').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=q0;transformed=(uRestI*vec4(q1,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uG,uR,uJ;uniform vec3 uE[2];varying vec3 vR;' + DECAY).replace('#include <map_fragment>', '#include <map_fragment>\ndecay(diffuseColor.rgb);').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,.2,wet*.8),.38,torn);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,.85,torn);').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{float hh=torn*-1.+edge*.5;vec3 dpx=dFdx(-vViewPosition),dpy=dFdy(-vViewPosition);vec3 r1=cross(dpy,normal),r2=cross(normal,dpx);float dt=dot(dpx,r1);vec3 gr=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2)*.012;normal=normalize(abs(dt)*normal-gr);}'); };
    m.customProgramCacheKey = () => 'decay';
  }
  setDecay(g) { this.decayG = g; for (const c of Object.values(this.chars)) c.uG.value = g; }
  async warm() { // compila shaders y sube texturas antes de jugar para que no haya tirones
    const vis = Object.values(this.chars).map((c) => c.root.visible); for (const c of Object.values(this.chars)) c.root.visible = true; for (const r of Object.values(this.rooms)) r.group.visible = true;
    try { await this.r.compileAsync(this.scene, this.cam); } catch { /* el primer fotograma compilará */ }
    Object.values(this.chars).forEach((c, i) => { c.root.visible = vis[i]; }); for (const r of Object.values(this.rooms)) r.group.visible = false; if (this.view) this.setView(this.view, true);
  }

  // --- tamaño y calidad adaptable ---
  resize() {
    const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight), cap = [1, 1.35, 2][this.quality], pr = Math.min(window.devicePixelRatio || 1, cap) * this.scale;
    this.r.setPixelRatio(pr); this.r.setSize(w, h, false); const W = Math.max(2, Math.floor(w * pr)), H = Math.max(2, Math.floor(h * pr)); this.rt?.dispose(); this.b1?.dispose(); this.b2?.dispose();
    this.rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: this.quality === 0 ? 0 : 4 }); const bo = { type: THREE.HalfFloatType, depthBuffer: false }; this.b1 = new THREE.WebGLRenderTarget(W >> 2 || 1, H >> 2 || 1, bo); this.b2 = new THREE.WebGLRenderTarget(W >> 2 || 1, H >> 2 || 1, bo);
    this.post.uniforms.uRes.value.set(w, h); this.w = w; this.h = h; this.cam.aspect = w / h;
  }
  setQuality(q) { this.quality = this.maxQ = q; this.fails = {}; this.last = null; this.scale = 1; this.resize(); }
  recover() { // va sobrado: recupera nitidez; si un nivel ya falló dos veces, no insiste
    const top = this.maxQ ?? 2, k = `${this.quality}/${this.scale.toFixed(1)}`; if ((this.fails?.[k] || 0) >= 2 || (this.scale >= 1 && this.quality >= top)) return false; this.last = k;
    if (this.scale < 1) this.scale = Math.min(1, this.scale + 0.1); else { this.quality++; this.scale = 0.7; } this.resize(); return true;
  }
  adapt(fps) { // si el aparato no llega, baja resolución antes que fluidez
    if (this.last) { (this.fails ||= {})[this.last] = (this.fails[this.last] || 0) + 1; this.last = null; }
    if (fps < 52 && this.scale > 0.5) { this.scale = Math.max(0.5, this.scale - (fps < 35 ? 0.2 : 0.1)); this.resize(); return true; }
    if (fps < 45 && this.quality > 0) { this.quality--; this.scale = 0.85; this.resize(); return true; } return false;
  }

  // --- vistas ---
  setView(name, force) {
    if (!this.rooms[name] || (this.view === name && !force)) return; this.view = name; for (const [k, r] of Object.entries(this.rooms)) r.group.visible = k === name;
    const v = this.rooms[name].v; this.cam.position.set(0, v.h, -v.y); this.amb.color.set(v.amb[0]); this.amb.intensity = v.amb[1]; for (const [L, d] of [[this.key, v.key], [this.rim, v.rim]]) { L.position.set(...d[0]); L.color.set(d[1]); L.intensity = d[2]; L.userData.i = d[2]; }
    this.fill.intensity = 0; this.scene.environment = this.rooms[name].env; 
  }
  hideAll() { for (const c of Object.values(this.chars)) c.root.visible = false; }
  place(k, s, y = s[4] || 0) {
    const c = this.chars[k]; if (!c) return; c.root.visible = true; c.root.position.set(s[0], y, s[1]); c.root.rotation.set(0, s[2], 0); c.root.scale.setScalar(1); if (c.pose !== s[3]) { c.pose = s[3]; c.cur = null; } c.look = 1; c.near = 0; c.over = null; c.spider = false; c.legs = null; c.shadow.visible = true;
  }
  // Al abrir una cámara, a veces no te miran todavía
  distract() { for (const c of Object.values(this.chars)) { c.away = (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.25); c.yaw = c.away; c.stare = 0.7 + Math.random() * 2.2; c.arrive = 0; c.snap = 0; c.crane = Math.random() < 0.3 ? 1 : 0; } }
  // Coloca a los personajes según el estado de la noche
  sync(game) {
    this.hideAll(); this.eyesOnly = false;
    if (this.view === 'office') {
      for (const c of Object.values(this.chars)) c.crane = 0;
      for (const S of ['L', 'R']) { const who = game.atDoor(S); if (who && this.lights[S] > 0.02) { const s = S === 'L' ? 1 : -1, c = this.chars[who], n = game.door[S] ? 0.25 : clamp(1 - game.c[who].wait / 7, 0, 1); this.place(who, [DOOR[S][0] + s * (0.42 * n - 0.16), DOOR[S][1] + 0.3 * n - 0.16, DOOR[S][2] - s * 0.12 * (1 - n), 'door'], 0); c.root.rotation.z = -s * 0.13 * (1 - n); c.near = n; } }
      if (game.c.tiko.at === 'hallL' && game.c.tiko.run < 0.7 && this.lights.L > 0.02) this.place('tiko', game.atDoor('L') ? [-3.75, -3.35, 0.95, 'door'] : DOOR.L, 0);
      if (game.blackout?.stage === 1) { this.eyesOnly = true; this.place('bruno', [2.62, -2.55, -0.8, 'door'], 0); this.chars.bruno.shadow.visible = false; }
      return;
    }
    for (const k of ['bruno', 'tima', 'otto']) if (game.c[k].at === this.view && !(game.levels[k] === 0 && this.view !== 'stage')) { this.place(k, this.spot(k)); this.walkIn(this.chars[k]); }
    const t = game.c.tiko; if (this.view === 'reef' && t.at === 'reef') this.place('tiko', REEF[Math.min(2, t.stage)]);
    if (this.view === 'hallL' && t.at === 'hallL') { const k = clamp(1 - t.run / 3.6, 0, 1); this.place('tiko', [0.1 * Math.sin(k * 40), lerp(-8.6, -0.4, k), 0, 'lunge']); const c = this.chars.tiko; if ((this.decayG || 0) > 0.6 && game.c.tiko.hits % 2 === 1) { c.running = false; this.spider(c, false, true, clamp(k * 3 - 1, 0, 1)); } else c.running = true; } else if (this.chars.tiko) this.chars.tiko.running = false;
  }
  // Cada noche y cada hora se colocan un poco distinto: cerca, lejos, de espaldas o ladeados
  spot(k) { const s = SPOT[this.view][k], c = this.chars[k]; if (!s || this.view === 'stage') return s; const r = c?.where || [0, 0, 0]; return [s[0] + r[0] * 0.35, s[1] - Math.max(0, r[1]) * 0.8, r[2] > 0.72 ? s[2] + Math.PI * 0.86 : s[2] + r[0] * 0.3, r[2] > 0.72 ? 'loom' : r[1] < -0.3 ? 'reach' : s[3], s[4]]; }
  arrive(k) { const c = this.chars[k]; if (!c) return; c.crawlIn = this.view !== 'stage' && Math.random() < 0.22 + (this.decayG || 0) * 0.3; c.stay = Math.random() < 0.45; c.where = [Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random()]; c.arrive = c.crawlIn ? 2.6 : 1.7; }
  // Puente invertido: barriga arriba, brazos y rodillas al revés, la cara colgando boca abajo hasta que el cuello da la vuelta. ceil: lo mismo por el techo.
  spider(c, ceil, moving, turned) { const y = c.root.rotation.y, q = Math.floor(this.t * 11) / 11, tt = moving ? this.t * 9 + Math.sin(this.t * 23) * 0.35 : q * 0.6, a = moving ? 0.42 : 0.05, s = Math.sin(tt), k = Math.cos(tt); c.shadow.visible = false; c.pose = 'show'; c.spider = true; c.look = 0;
    c.root.rotation.set(ceil ? Math.PI / 2 : -Math.PI / 2, ceil ? y : y + Math.PI, 0.1 * s * a * 2); c.root.position.y = ceil ? (this.view === 'office' ? 1.93 : 2.12) + 0.03 * Math.abs(k) : 0.6 + 0.045 * Math.abs(k) * (moving ? 1 : 0.2); const f = ceil ? -1 : 1, c1 = Math.cos(y), s1 = Math.sin(y), L = ceil ? 0.85 : this.view === 'dining' ? 1.6 : this.view === 'cornerL' ? 1.9 : 1.55; c.root.position.x -= s1 * L * 1; c.root.position.z -= c1 * L * 1;
    const sn = Math.random() < 0.05 ? 0.25 : 0; c.over = { head: [-1.45 + 0.08 * Math.sin(q * 31), 0.12 * Math.sin(q * 17) + sn, turned * Math.PI + 0.1 * Math.sin(q * 13)], jaw: 0.35 + 0.25 * Math.abs(Math.sin(q * 5)), neck: 0.05, arm: [1.5 + a * s, 1.5 - a * s, 0.12 + 0.25 * Math.max(0, k)] }; c.legs = [0.45 - a * s, 0.45 + a * s, 1.25 + 0.3 * a * k, 1.25 - 0.3 * a * k]; }
  walkIn(c) { if (c.crawlIn && (c.arrive > 0 || c.stay)) { const y = c.root.rotation.y, a = Math.max(0, c.arrive) * (this.view === 'dining' ? 0.12 : 0.85); c.root.position.x -= Math.sin(y) * a; c.root.position.z -= Math.cos(y) * a; c.root.position.y = 0; this.spider(c, c.kind === 'otto', c.arrive > 0, clamp(1 - Math.floor((c.arrive - 0.2) * 6) / 6, 0, 1)); return; } if (!(c.arrive > 0)) { c.walk = 0; return; } const a = c.arrive * 0.62, y = c.root.rotation.y; c.root.position.x -= Math.sin(y) * a; c.root.position.z -= Math.cos(y) * a; c.walk = 1; c.stare = 0; }
  showStage(list = ['bruno', 'tima', 'otto']) { this.hideAll(); for (const k of list) if (this.chars[k]) this.place(k, SPOT.stage[k]); }
  showOne(k) { this.hideAll(); if (!this.chars[k]) return; this.place(k, this.w > this.h * 1.1 ? [-0.32, -2.55, 0.12, 'loom'] : [0, -3.1, 0, 'loom'], 0.12); this.chars[k].crane = 0; this.solo = k; }

  jumpscare(kind, variant) {
    this.ghost = null; const slow = (variant ?? Math.random()) < 0.4; this.jump = { kind, t: 0, slow, pre: slow ? 0.95 + Math.random() * 0.75 : 0.22 + Math.random() * 0.5, m: Math.random() < 0.5 ? -1 : 1, ceil: Math.random() < 0.55 }; this.clearBlood(); this.newBlood(); this.setView('office'); this.hideAll(); const c = this.chars[kind]; if (!c) return; c.root.visible = false; c.cur = null; this.fx.stat = 0; this.fx.fade = this.fx.fadeT = 1; this.look.ty = this.look.yaw = 0; this.look.tp = this.look.pitch = 0; this.on = { L: false, R: false };
  }
  endJump() { this.drops.s.fill(0); this.drops.m.visible = false; for (const c of Object.values(this.chars)) { c.over = null; c.legs = null; c.spider = false; c.root.rotation.set(0, 0, 0); c.running = false; } this.jump = null; this.punch = 0; this.hideAll(); this.fx.flash = 0; this.fill.intensity = 0; this.setView(this.view, true); }

  // Cuatro sustos distintos. Primero se corta la luz un instante; después, cada uno ataca a su manera.
  stepJump(J, dt) {
    const c = this.chars[J.kind], u = this.rooms.office?.uni; J.t += dt; const T = J.t - J.pre; if (!c) return;
    const dark = () => { this.key.intensity = this.rim.intensity = this.fill.intensity = this.amb.intensity = 0; this.scene.environmentIntensity = 0; };
    if (T < 0) { // a veces solo hay oscuridad; otras ya está ahí, al fondo, mirándote
      if (u) u.uK.value.multiplyScalar(J.t < 0.05 ? 0.4 : 0.02); dark(); if (!J.slow || J.t < 0.3) return; if (J.ceil) { const k = clamp((J.t - 0.3) / (J.pre - 0.3), 0, 1); this.place(J.kind, [0.25 * J.m * (1 - k), lerp(-3.0, -1.55, k), 0, 'show'], 0); this.spider(c, true, true, k > 0.75 ? (k - 0.75) * 8 : 0); this.fill.position.set(0.2 * J.m, 1.0, -1.2); this.fill.color.set('#9fe0d8'); this.fill.intensity = 1.1; this.look.tp = 0.2; return; }
      if (!J.seen) { J.seen = true; this.place(J.kind, [0.55 * J.m, -2.75, -0.2 * J.m, 'loom'], 0); c.shadow.visible = false; c.crane = 1; }
      c.over = { head: [0.1, -0.18 * J.m, J.t > J.pre - 0.3 ? -0.5 * J.m : 0.42 * J.m], jaw: 0.1, neck: 0.03 }; this.fill.position.set(0.2 * J.m, 0.75, -1.75); this.fill.color.set('#8fd8d0'); this.fill.intensity = 0.32; return;
    }
    if (!J.hit) { J.hit = true; this.look.tp = 0; this.look.pitch *= 0.3; this.place(J.kind, [0, -1.6, 0, 'lunge'], 0); c.shadow.visible = false; c.look = 0; c.yaw = 0; c.crane = 0; if (!this.reduced) this.fx.flash = 0.35; }
    const k01 = (a, d) => clamp((T - a) / d, 0, 1), ease = (x) => 1 - Math.pow(1 - x, 3), back = (x) => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2), sh = Math.sin(T * 47), n2 = Math.sin(T * 29) * 0.6 + Math.sin(T * 71) * 0.4, m = J.m, r = c.root, o = (c.over = { head: [0, 0, 0], jaw: 0.75 + 0.14 * Math.sin(T * 41), neck: 0 });
    const q = J.slow ? 0.6 : 1, grab = k01(0.1 * q, 0.13), clamp2 = k01(0.95, 0.09), arm = lerp(-2.75, -1.5, ease(grab)) - 0.18 * clamp2; o.arm = [arm + 0.07 * sh, arm - 0.1 + 0.07 * n2, lerp(-0.2, -0.75, clamp2)];
    if (J.kind === 'bruno') { // entra por un lado con los cuernos, clava los pies y muerde dos veces
      const e = back(k01(0, 0.3 * q)), up = k01(0.16 * q, 0.14), bite = Math.abs(Math.sin(clamp(T - 0.42, 0, 9) * 9)); r.position.set(lerp(1.75 * m, 0, e), -0.12, lerp(-2.5, -1.6, e) + 0.15 * up + 0.12 * clamp2); r.rotation.set(0, lerp(-0.75 * m, 0, e), 0.03 * n2); o.head = [lerp(0.42, -0.2, up) + 0.05 * sh, 0.1 * n2, 0.09 * Math.sin(T * 23)]; o.jaw = up * (0.35 + 0.55 * bite); this.punch = up * 0.08 + 0.05 * bite;
    } else if (J.kind === 'tima') { // sube desde debajo de la mesa con el cuello partido y lo recoloca a tirones
      const e = back(k01(0, 0.26 * q)), k = [1.5, 0.9, 1.25, 0.5, 0.8, -0.3][Math.min(5, Math.floor(T / 0.075))] * m; r.position.set(0.03, lerp(-1.7, -0.2, e), -1.5 + 0.03 * sh + 0.18 * k01(0.45, 0.09) + 0.05 * clamp2); r.rotation.set(0, 0, 0.05 * n2); o.head = [-0.14 + 0.05 * sh, 0.12 * n2, k + 0.05 * sh]; o.neck = 0.1 * e; o.jaw = 0.3 + 0.6 * k01(0.42, 0.08) + 0.08 * sh; this.punch = 0.1 * k01(0.45, 0.08);
    } else if (J.kind === 'otto') { // cae del techo boca abajo, rebota y ladea la cabeza a golpes
      const e = k01(0, 0.2 * q), dr = Math.cos(k01(0.2 * q, 0.5) * 9) * Math.exp(-T * 5) * 0.16 * (e >= 1 ? 1 : 0), tw = [1.0, 0.45, -0.7, -0.15, 0.3, 0][Math.min(5, Math.floor(T / 0.09))] * m; r.position.set(0, lerp(4.6, 2.9, e * e) + dr, -1.62 + 0.14 * k01(0.55, 0.09)); r.rotation.set(-0.1, 0, Math.PI + 0.05 * Math.sin(T * 11)); o.head = [0.12 + 0.04 * sh, tw + 0.05 * sh, 0.05 * n2]; o.jaw = 0.2 + 0.7 * k01(0.5, 0.09); o.arm = [-2.5 + 0.12 * sh, -2.5 + 0.12 * n2, -0.35]; this.punch = 0.1 * k01(0.55, 0.08);
    } else { // corre desde el pasillo, resbala y se traga la cámara
      const e = k01(0, 0.4 * q), b = k01(0.98, 0.26); c.running = e < 1; r.position.set(lerp(-2.5, 0, ease(e)), -0.12 * e, lerp(-2.9, -1.52, e) + b * 0.62); r.rotation.set(0, lerp(0.8, 0, ease(e)), 0.14 * (1 - e) + 0.03 * n2); o.head = [lerp(0.1, -0.24, e) + 0.05 * sh - b * 0.18, 0.09 * n2, 0.08 * sh]; o.jaw = 0.25 + 0.5 * e + 0.12 * Math.sin(T * 37) + 0.25 * b; this.punch = b * 0.18; if (b >= 1) this.fx.fade = this.fx.fadeT = 0;
    }
    if (!J.bled && T > 0.42) { J.bled = 1; this.bleed([0, 1.42, -0.85], [0, 0.25, 0.9], 70); } if (J.bled === 1 && T > 0.8) { J.bled = 2; this.bleed([0, 1.4, -0.75], [0, 0.35, 0.75], 60, 2.4); } if (T > 0.42) this.lensT += dt * 0.55;
    const z = ease(k01(1.0, 0.3)), wob = Math.sin(T * 13) * Math.exp(-(T - 1) * 4) * z; if (J.kind === 'bruno') J.cam = [0.42 * m * z + 0.1 * wob, -0.2 * z, 0.22 * z]; else if (J.kind === 'tima') J.cam = [-0.4 * m * z, 0.03 * wob, 0.05 * z]; else if (J.kind === 'otto') J.cam = [0.3 * m * wob, -0.1 * z, 0.02 * z]; else J.cam = [0.12 * wob, 0, 0]; // embiste y tumba, tuerce, levanta o traga
    // luz de linterna desde abajo, con sombras duras: la cara se lee entera desde el primer fotograma
    const strobe = this.reduced ? 1 : T % 0.42 < 0.34 ? 1 : 0.35, hot = 1 + 1.4 * Math.exp(-T * 7); this.fill.position.set(0.22 * m, 0.85, -0.2); this.fill.color.set('#ffe9d6'); this.fill.intensity = 3.6 * strobe * hot; this.rim.position.set(-1.1 * m, 2.3, -1.9); this.rim.color.set('#ff2a14'); this.rim.intensity = 7; this.key.position.set(0.5 * m, 1.9, -0.1); this.key.color.set('#cfe0ff'); this.key.intensity = 0.9 * strobe; this.amb.intensity = 0.2; this.scene.environmentIntensity = 0.3; c.uG.value = Math.max(c.uG.value, 0.95); if (u) u.uK.value.multiplyScalar(0.22 * strobe); if (T > 1.4) this.fx.fadeT = 0;
  }
  note(lines) { this.rooms.office?.note.userData.draw(lines); }
  hitNote(x, y) { if (this.view !== 'office' || !this.rooms.office) return false; const r = (this.ray ||= new THREE.Raycaster()); r.setFromCamera(new THREE.Vector2(x, y), this.cam); return r.intersectObject(this.rooms.office.paper).length > 0; }
  // Aparición: alguien está en la oficina una fracción de segundo. No hace daño.
  lens(kind) { const v = this.rooms[this.view]?.v; if (!this.chars[kind] || !v || this.view === 'office') return; this.ghost = { kind, t: 0.42, lens: true }; }
  brown(t = 0.7) { this.brownT = t; }
  watch(t = 1.6) { this.watchT = t; }
  phantom(kind) { if (!this.chars[kind] || this.view !== 'office') return; this.ghost = { kind, t: 0.55 }; }

  // --- animación ---
  animate(c, dt) {
    const p = POSE[c.pose], t = this.t + c.seed, j = this.jump?.kind === c.kind, tr = (c.cur ||= { lean: p.lean, jaw: p.jaw, head: [...p.head], armL: [...p.armL], armR: [...p.armR], foreL: [...p.foreL], foreR: [...p.foreR] });
    c.nextTwitch -= dt; if (c.nextTwitch <= 0) { c.nextTwitch = 1.2 + Math.random() * 4.5; c.twitch = (Math.random() - 0.5) * (this.reduced ? 0.15 : 0.5); c.twitchAx = Math.floor(Math.random() * 3); } c.twitch *= Math.exp(-9 * dt);
    const show = c.pose === 'show' && c.singing, br = Math.sin(t * 1.1) * 0.012, sing = show ? Math.max(0, Math.sin(t * 7.2)) * 0.3 : 0, run = c.running ? Math.sin(c.phase || 0) : 0;
    const set = (n, e) => { const b = c.bones[n]; if (b) { this._e ||= new THREE.Euler(); this._q ||= new THREE.Quaternion(); b.quaternion.copy(c.rest[n]).multiply(this._q.setFromEuler(this._e.set(e[0], e[1], e[2]))); } };
    for (const n of ['head', 'armL', 'armR', 'foreL', 'foreR']) for (let i = 0; i < 3; i++) tr[n][i] = damp(tr[n][i], p[n][i], 6, dt);
    tr.jaw = damp(tr.jaw, p.jaw + sing + 0, 9, dt); tr.lean = damp(tr.lean, p.lean, 6, dt);
    // la cabeza sigue al jugador
    let yaw = 0; if (c.look) { const dx = this.cam.position.x - c.root.position.x, dz = this.cam.position.z - c.root.position.z; yaw = clamp(((Math.atan2(dx, dz) - c.root.rotation.y + Math.PI) % (Math.PI * 2)) - Math.PI, -0.7, 0.7); } if (c.stare > 0) { c.stare -= dt; yaw = c.away; if (c.stare <= 0) { c.snap = 1; c.twitch = 0.5; } } // mira a otro lado y, de golpe, te clava los ojos
    c.snap = damp(c.snap || 0, 0, 2, dt); c.yaw = damp(c.yaw || 0, yaw, 1.6 + 26 * (c.snap || 0), dt); const O = c.over, near = c.near || 0;
    set('body', [tr.lean + near * 0.16 + br * 0.4 + (show ? Math.sin(t * 3.6) * 0.02 : 0), run * 0.12, (show ? Math.sin(t * 1.8) * 0.045 : 0) + run * 0.05]);
    // brazos y cabeza pesan: al frenar o girar se quedan atrás, se pasan y rebotan (muelle amortiguado)
    const I = (c.iner ||= { p: c.root.position.clone(), vx: 0, vz: 0, x: 0, z: 0, dx: 0, dz: 0 }), hd = Math.max(dt, 0.004), nx = (c.root.position.x - I.p.x) / hd, nz = (c.root.position.z - I.p.z) / hd, jumpy = Math.hypot(nx, nz) > 16; if (jumpy) { I.vx = I.vz = 0; } else { const cy = Math.cos(c.root.rotation.y), sy = Math.sin(c.root.rotation.y), ax = clamp((nx - I.vx) / hd, -60, 60), az = clamp((nz - I.vz) / hd, -60, 60), fw = ax * sy + az * cy, sd = ax * cy - az * sy; for (let n = 0, m = Math.ceil(hd / 0.012), e = hd / m; n < m; n++) { I.dx += (fw * 0.55 - 95 * I.x - 5.5 * I.dx) * e; I.x += I.dx * e; I.dz += (-sd * 0.45 - 95 * I.z - 5.5 * I.dz) * e; I.z += I.dz * e; } I.x = clamp(I.x, -0.7, 0.7); I.z = clamp(I.z, -0.6, 0.6); I.vx = nx; I.vz = nz; } I.p.copy(c.root.position);
    const h = tr.head, w = [0, 0, 0]; w[c.twitchAx || 0] = c.twitch; set('head', O ? [O.head[0] - I.x * 0.3, O.head[1], O.head[2] + I.z * 0.4] : [h[0] + br + w[0] - tr.lean * 0.5, h[1] + c.yaw + w[1], h[2] + w[2] + Math.sin(t * 0.5) * 0.02 + near * 0.55]); set('jaw', [O ? O.jaw : tr.jaw + near * 0.4, 0, 0]); c.bones.head.position.copy(c.headPos); c.bones.head.position.y += O ? O.neck : near * 0.07 + (c.crane || 0) * 0.16;
    const AR = O?.arm ?? null; if (AR) { tr.armL[0] = AR[0]; tr.armR[0] = AR[1]; tr.foreL[0] = AR[2]; tr.foreR[0] = AR[2]; } set('armL', [tr.armL[0] + I.x + br * 2 + run * 0.4 + (show ? Math.sin(t * 3.6) * 0.16 : 0), tr.armL[1], tr.armL[2] + I.z]); set('armR', [tr.armR[0] + I.x * 0.85 - br * 2 - run * 0.4 - (show ? Math.sin(t * 3.6 + 1) * 0.16 : 0), tr.armR[1], tr.armR[2] + I.z - c.twitch * 0.3]);
    set('foreL', [tr.foreL[0] + I.x * 0.8 + br * 3 + (show ? Math.sin(t * 7.2) * 0.15 : 0), 0, 0]); set('foreR', [tr.foreR[0] + I.x * 0.8 + br * 3 - (show ? Math.sin(t * 7.2) * 0.15 : 0), 0, 0]);
    if (c.arrive > 0) c.arrive -= dt; const gait = c.running ? 1 : c.walk ? 0.5 : 0, ph = (c.phase = (c.phase || 0) + Math.min(16, Math.hypot(c.iner.vx, c.iner.vz)) * dt * (c.running ? 2.6 : 4.6)), L4 = c.uL.value; c.gait = damp(c.gait || 0, gait, 10, dt); const A = 0.95 * c.gait; // zancada
    L4.set(-Math.sin(ph) * A + (c.pose === 'show' ? 0 : -0.1), Math.sin(ph) * A + (c.pose === 'loom' || c.pose === 'reach' ? 0.13 : 0), Math.max(0, Math.cos(ph)) * A * 1.3 + 0.08, Math.max(0, -Math.cos(ph)) * A * 1.3 + 0.08); if (c.walk && !c.running) { c.root.position.y += Math.abs(Math.cos(ph)) * 0.035; c.root.rotation.z = Math.sin(ph) * 0.05; }
    if (c.legs) L4.set(...c.legs); if (c.running) c.root.position.y = Math.abs(run) * 0.06;
    for (const e of c.eyes) { e.rotation.set(-0.05 + Math.sin(t * 0.7) * 0.05, clamp(yaw - c.yaw, -0.4, 0.4) + (Math.sin(t * 2.3) > 0.97 ? 0.3 : 0), 0); }
  }

  render(dt, night) {
    if (this.lost) return; this.t += dt; const t = this.t, f = this.fx, room = this.rooms[this.view]; if (!room) { this.r.setRenderTarget(null); this.r.clear(); return; }
    const v = room.v, u = room.uni, office = this.view === 'office'; this.power = damp(this.power, this.powerT, this.powerT < this.power ? 9 : 4, dt);
    for (const S of ['L', 'R']) { this.lights[S] = this.on[S] ? (this.reduced ? 1 : damp(this.lights[S], 1, 16, dt)) : damp(this.lights[S], 0, 26, dt); if (this.lights[S] < 0.004) this.lights[S] = 0; }
    // cámara
    const L = this.look; L.yaw = damp(L.yaw, L.ty, 9, dt); L.pitch = damp(L.pitch, L.tp, 9, dt); const asp = this.w / this.h, sway = Math.sin(t * 0.32) * 0.11;
    let fov = v.fov; const hf = 2 * Math.atan(Math.tan(rad(fov) / 2) * asp); const minH = rad(office ? 58 : 62); if (hf < minH) fov = Math.min(office ? 84 : 78, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(minH / 2) / asp))); fov /= this.zoom * (1 + (this.punch || 0));
    if (Math.abs(this.cam.fov - fov) > 0.01 || this.cam.aspect !== asp) { this.cam.fov = fov; this.cam.aspect = asp; this.cam.updateProjectionMatrix(); }
    this.cam.rotation.order = 'YXZ'; const pit = rad(v.pitch * (fov > 66 && !office ? 0.9 : 1));
    this.cam.position.set(0, v.h, -v.y);
    if (office) { this.cam.rotation.set(pit + L.pitch + Math.sin(t * 0.9) * 0.0025, -L.yaw, Math.sin(t * 0.45) * 0.002); this.cam.position.y += Math.sin(t * 1.15) * 0.004; } else this.cam.rotation.set(pit + L.pitch * 0.5, (this.isMenu ? (asp > 1.1 ? 0.2 : 0) : sway - (asp > 1.1 ? 0.15 : 0)) - L.yaw * 0.25, 0);
    // iluminación de sala: parpadeos y apagón
    let k = 1; if (!office && this.view === 'hallL' && !this.reduced) k = Math.sin(t * 1.7) + Math.sin(t * 4.3) > 1.55 ? 0.35 : 1; else if (Math.random() < 0.006 && !this.reduced) this.flick = 0.09; if (this.flick > 0) { this.flick -= dt; k *= 0.72; }
    if (this.brownT > 0) { this.brownT -= dt; k *= [0.06, 0.6, 0.1, 0.35][Math.floor(this.t / 0.18) % 4]; } if (this.watchT > 0) this.watchT -= dt;
    const P = office ? this.power : 1, low = night && night.power < 20 && !night.blackout && office ? 0.8 + 0.2 * Math.sin(t * 5.5) : 1; const b = k * low * (0.012 + 0.988 * P); u.uK.value.set(b, b * (0.35 + 0.65 * P) + 0.004 * (1 - P), b * (0.35 + 0.65 * P) + 0.01 * (1 - P));
    this.key.intensity = this.key.userData.i * k * P; this.rim.intensity = this.rim.userData.i * k * P; this.amb.intensity = v.amb[1] * (0.02 + 0.98 * P) * k; this.scene.environmentIntensity = (office ? 0.5 : 1.1) * k * P;
    if (office) {
      for (const S of ['L', 'R']) { const D = (this.doors[S] = damp(this.doors[S], this.closed?.[S] ? 1 : 0, this.closed?.[S] ? 17 : 11, dt)); const m = room['door' + S], lift = (1 - D) * 2.3; if (m) { m.position.y = m.userData.y0 + lift; m.material.uniforms.uShift.value = -lift; m.visible = D > 0.01; } u['k' + S].value = this.lights[S]; u.uShut.value[S === 'L' ? 'x' : 'y'] = D; }
      const S = this.lights.L > this.lights.R ? 'L' : 'R', sx = S === 'L' ? -1 : 1, li = this.lights[S]; if (li > 0 && !this.jump) { this.fill.position.set(sx * 2.62, 2.35, -1.15); this.fill.color.set('#e2edff'); this.fill.intensity = 13 * li; this.rim.position.set(sx * 3.4, 2.4, -3.5); this.rim.color.set('#a9c4ff'); this.rim.intensity = 9 * li; this.key.intensity = 0.4; this.amb.intensity = 0.25 * li; } else if (!this.jump) this.fill.intensity = 0;
      if (night && night.hour !== undefined) { const h = Math.floor(((night.time / (night.length || 270)) * 6) * 12) / 12; if (h !== room.clockH) { room.clockH = h; room.clock.userData.draw(h); } } for (const m of room.lit) m.color.setRGB(u.uK.value.x * 0.2, u.uK.value.y * 0.085, u.uK.value.z * 0.075); room.fan.rotation.z -= dt * 21 * Math.pow(P, 2); for (const s of room.screens) { s.material.uniforms.m.value ||= this.rooms[s.userData.view]?.uni.tA.value || null; s.material.uniforms.t.value = t; s.material.uniforms.k.value = P > 0.5 ? (this.brownT > 0 ? 0.25 : 1) : 0; s.material.uniforms.e.value = damp(s.material.uniforms.e.value, this.watchT > 0 ? 1 : 0, 14, dt); s.material.uniforms.g.value = -L.yaw * 0.5; }
    }
    if (this.eyesOnly) { this.amb.intensity = 0; this.key.intensity = this.rim.intensity = 0; this.scene.environmentIntensity = 0; this.fill.position.set(2.25, 1.35, -2.0); this.fill.color.set('#ff5a14'); this.fill.intensity = 0.05 + 0.22 * Math.max(0, Math.sin(t * 3.1)); }
    const J = this.jump; let shake = f.shake; if (!J && this.wetL > 0) { this.lensT += dt * 0.35; this.wetL = Math.max(0, this.wetL - dt * 0.07); } this.stepBlood(dt); if (J) { this.stepJump(J, dt); shake = J.t < J.pre ? 0 : this.reduced ? 0.004 : 0.03 * Math.max(0.25, 1.2 - J.t + J.pre); f.flash = damp(f.flash, 0, 5, dt); }
    if (this.ghost) { const G = this.ghost; G.t -= dt; if (G.t <= 0 && G.lens) { this.chars[G.kind].over = null; this.setView(this.view, true); } if (G.t <= 0 || (G.lens ? office : !office)) { this.chars[G.kind].root.visible = false; this.ghost = null; f.stat = 0.8; } else if (G.lens) { this.hideAll(); const a = asp > 1.1 ? 0.15 : 0; this.place(G.kind, [Math.sin(a) * -1.25 - 0.1, -v.y - 1.35, 0.05, 'reach'], v.h - 1.95); const c = this.chars[G.kind]; c.shadow.visible = false; c.over = { head: [0.05, Math.random() * 0.1, 0.25 + Math.random() * 0.12], jaw: 0.75, neck: 0.05 }; this.key.position.set(0, v.h + 0.2, -v.y + 0.1); this.key.intensity = 1.6; u.uK.value.multiplyScalar(0.3); f.stat = Math.max(f.stat, 0.28); shake = 0.02; } else { this.place(G.kind, [G.kind === 'otto' ? 0.95 : -1.25, -2.55, G.kind === 'otto' ? -0.3 : 0.35, 'reach'], 0); this.key.position.set(G.kind === 'otto' ? 0.7 : -0.9, 1.0, -1.3); this.key.intensity = 2.6; this.amb.intensity = 0.12; u.uK.value.multiplyScalar(0.45); } }
    if (J?.cam && !this.reduced) { this.cam.rotation.z += J.cam[0]; this.cam.position.y += J.cam[1]; this.cam.rotation.x += J.cam[2]; }
    if (shake) { this.cam.position.x += (Math.random() - 0.5) * shake; this.cam.position.y += (Math.random() - 0.5) * shake; this.cam.rotation.z += (Math.random() - 0.5) * shake * 1.6; } f.shake = damp(f.shake, 0, 7, dt);
    for (const c of Object.values(this.chars)) if (c.root.visible) { c.eyeMat.emissiveIntensity = this.eyesOnly ? (Math.sin(t * 3.1) > -0.55 ? 6 : 0.2) : J ? 3 : this.isMenu ? 1.5 : 2.6; c.model.visible = true; this.animate(c, dt); }
    // pasada final
    f.stat = damp(f.stat, 0, 5.5, dt); f.fade = damp(f.fade, f.fadeT, 7, dt); const pu = this.post.uniforms, cam = !office && !this.isMenu ? 1 : 0; pu.uT.value = t % 1000; pu.uCam.value = cam; pu.uStat.value = this.reduced ? Math.min(0.22, f.stat) : f.stat; pu.uFlash.value = f.flash; pu.uFade.value = f.fade; pu.uBl.value = this.wetL; pu.uBt.value = Math.min(1.1, this.lensT); pu.uAb.value = J && J.t > J.pre ? 1 + 3.5 * Math.exp(-(J.t - J.pre) * 11) : cam ? 1.2 : 0.8; pu.uExp.value = (cam ? 1.75 : 1.4) * this.bright; pu.uVig.value = J ? 0.95 : 0.8;
    const r = this.r; r.info.reset(); r.setRenderTarget(this.rt); r.setClearColor('#000'); r.clear(); r.render(this.scene, this.cam);
    const pass = (mat, target) => { this.fsQuad.material = mat; r.setRenderTarget(target); r.render(this.fsScene, this.fsCam); }, bu = this.blur.uniforms;
    if (this.quality > 0) { bu.tS.value = this.rt.texture; bu.uTh.value = 1.05; bu.uD.value.set(1.6 / this.b1.width, 0); pass(this.blur, this.b1); bu.tS.value = this.b1.texture; bu.uTh.value = 0; bu.uD.value.set(0, 1.6 / this.b1.height); pass(this.blur, this.b2); bu.tS.value = this.b2.texture; bu.uD.value.set(3 / this.b1.width, 0); pass(this.blur, this.b1); bu.tS.value = this.b1.texture; bu.uD.value.set(0, 3 / this.b1.height); pass(this.blur, this.b2); }
    pu.uBloom.value = this.quality > 0 ? (cam ? 0.24 : 0.34) : 0; pu.tS.value = this.rt.texture; pu.tB.value = this.b2.texture; pass(this.post, null);
  }
}
