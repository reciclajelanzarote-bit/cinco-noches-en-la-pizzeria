// Luz de contacto, suelos que reflejan y haz de linterna con polvo. Se calcula a media resolución con la profundidad de la escena
// y la pasada final la suma. rgb: luz añadida; a: cuánto se oscurecen los rincones.
import * as THREE from 'three';
const VERT = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const FRAG = `
precision highp float; varying vec2 vUv; uniform sampler2D tS; uniform highp sampler2D tZ; uniform mat4 uP,uI,uW; uniform vec2 uR; uniform float uT,uMoj,uAo,uHaz,uCo,uSuelo; uniform vec3 uL,uD;
float h1(vec2 p){ p=fract(p*vec2(443.897,441.423)); p+=dot(p,p.yx+19.19); return fract((p.x+p.y)*p.x); }
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 pos(vec2 u){ float z=texture2D(tZ,u).r; vec4 q=uI*vec4(vec3(u,z)*2.-1.,1.); return q.xyz/q.w; }
void main(){
  vec3 p=pos(vUv); vec2 e=1./uR; float far=-p.z;
  if(far>60.){ gl_FragColor=vec4(0.,0.,0.,1.); return; }
  // normal con el vecino más próximo en profundidad: sin halos en los bordes
  vec3 a=pos(vUv+vec2(e.x,0.))-p,b=p-pos(vUv-vec2(e.x,0.)),c=pos(vUv+vec2(0.,e.y))-p,d=p-pos(vUv-vec2(0.,e.y));
  vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d)), v=normalize(p);
  float r0=h1(gl_FragCoord.xy*.731+.17), ao=0.; bool mano=far<.62;
  // rincones y contacto
  float R=.62, k=R*uP[1][1]*.5/max(.25,far);
  for(int i=0;i<20;i++){
    float f=(float(i)+r0)/20., t=(f*4.+r0)*6.2832; vec2 u=vUv+vec2(cos(t)*uR.y/uR.x,sin(t))*k*f;
    vec3 q=pos(u)-p; float l=dot(q,q); ao+=max(0.,dot(q,n)-.012-far*.0012)/(l+.02)*step(l,R*R*2.4);
  }
  ao=mano?1.:pow(max(0.,1.-ao*uAo*.036),1.55);
  vec3 s=vec3(0.);
  // suelos húmedos: charcos donde la mancha lo dice, con el reflejo temblando
  vec3 nw=(uW*vec4(n,0.)).xyz, w=(uW*vec4(p,1.)).xyz;
  if(uMoj>0.&&nw.y>.92&&w.y<uSuelo&&far<16.){
    float m=n3(vec3(w.xz*.55,3.))*.6+n3(vec3(w.xz*1.9,7.))*.4, ch=smoothstep(.42,.62,m);
    vec3 rn=normalize(n+(vec3(h1(gl_FragCoord.xy+.3),h1(gl_FragCoord.xy+5.7),h1(gl_FragCoord.xy+9.1))-.5)*mix(.13,.018,ch)), rd=reflect(v,rn);
    float st=.16, t=st*(.4+r0); vec3 g=vec3(0.); float ok=0.;
    for(int i=0;i<22;i++){
      vec3 q=p+rd*t; vec4 z=uP*vec4(q,1.); vec2 u=z.xy/z.w*.5+.5; if(u.x<0.||u.x>1.||u.y<0.||u.y>1.||q.z>-.05) break;
      float dz=pos(u).z-q.z; if(dz>.0&&dz<st*1.8+.12){ g=min(texture2D(tS,u).rgb,vec3(1.1)); vec2 bo=smoothstep(vec2(0.),vec2(.1),u)*smoothstep(vec2(0.),vec2(.1),1.-u); ok=bo.x*bo.y; break; }
      st*=1.13; t+=st;
    }
    float fr=.05+.75*pow(1.-max(0.,dot(-v,n)),3.2); s+=g*ok*fr*mix(.35,1.25,ch)*uMoj;
  }
  // haz con polvo en suspensión
  if(uHaz>.001){
    float L=min(far/max(.2,-v.z),9.), dt=L/9., t=dt*r0, su=0.;
    for(int i=0;i<9;i++){ vec3 q=v*t, o=q-uL; float l=length(o), cs=dot(o/l,uD); vec3 y=(uW*vec4(q,1.)).xyz;
      su+=pow(max(0.,(cs-uCo)/(1.-uCo)),1.8)/(1.+l*l*.35)*(.35+1.1*n3(y*2.3+vec3(uT*.07,-uT*.05,uT*.04)))*dt; t+=dt; }
    s+=vec3(1.,.93,.8)*su*uHaz;
  }
  gl_FragColor=vec4(s,ao);
}`;
// alisa el grano sin saltarse los bordes
const LISO = `
precision highp float; varying vec2 vUv; uniform sampler2D tF; uniform highp sampler2D tZ; uniform mat4 uI; uniform vec2 uR,uD;
float z(vec2 u){ vec4 q=uI*vec4(0.,0.,texture2D(tZ,u).r*2.-1.,1.); return -q.z/q.w; }
void main(){ float c=z(vUv),w=0.; vec4 s=vec4(0.); for(int i=-3;i<=3;i++){ vec2 u=vUv+uD*float(i)/uR; float k=exp(-float(i*i)/7.)*exp(-abs(z(u)-c)*14./(1.+c*.4)); s+=texture2D(tF,u)*k; w+=k; } gl_FragColor=s/max(w,1e-4); }`;
export class LuzFina {
  constructor() {
    const U = (o) => Object.fromEntries(Object.entries(o).map(([k, value]) => [k, { value }]));
    this.m = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      depthTest: false,
      depthWrite: false,
      uniforms: U({
        tS: null,
        tZ: null,
        uP: new THREE.Matrix4(),
        uI: new THREE.Matrix4(),
        uW: new THREE.Matrix4(),
        uR: new THREE.Vector2(),
        uT: 0,
        uMoj: 0,
        uAo: 1,
        uHaz: 0,
        uCo: 0.85,
        uSuelo: 0.25,
        uL: new THREE.Vector3(),
        uD: new THREE.Vector3(0, 0, -1),
      }),
    });
    this.l = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: LISO,
      depthTest: false,
      depthWrite: false,
      uniforms: U({ tF: null, tZ: null, uI: new THREE.Matrix4(), uR: new THREE.Vector2(), uD: new THREE.Vector2() }),
    });
    this.a = this.b = null;
    this.v = new THREE.Vector3();
  }
  tam(W, H) {
    this.a?.dispose();
    this.b?.dispose();
    const o = { type: THREE.HalfFloatType, depthBuffer: false };
    this.a = new THREE.WebGLRenderTarget(Math.max(1, W >> 1), Math.max(1, H >> 1), o);
    this.b = new THREE.WebGLRenderTarget(Math.max(1, W >> 1), Math.max(1, H >> 1), o);
  }
  // o: { moj: suelos que reflejan, ao, haz: foco de la linterna, polvo, suelo }
  pinta(pass, rt, cam, t, { moj = 0, ao = 1, haz = null, polvo = 0.05, suelo = 0.25 } = {}) {
    const u = this.m.uniforms,
      q = this.l.uniforms;
    u.tS.value = rt.texture;
    u.tZ.value = q.tZ.value = rt.depthTexture;
    u.uP.value.copy(cam.projectionMatrix);
    u.uI.value.copy(cam.projectionMatrixInverse);
    q.uI.value.copy(cam.projectionMatrixInverse);
    u.uW.value.copy(cam.matrixWorld);
    u.uR.value.set(this.a.width, this.a.height);
    q.uR.value.copy(u.uR.value);
    u.uT.value = t;
    u.uMoj.value = moj;
    u.uAo.value = ao;
    u.uSuelo.value = suelo;
    u.uHaz.value = haz && haz.intensity > 0.5 ? (polvo * haz.intensity) / 74 : 0;
    if (haz) {
      u.uL.value.copy(haz.position).applyMatrix4(cam.matrixWorldInverse);
      this.v.copy(haz.target.position).applyMatrix4(cam.matrixWorldInverse);
      u.uD.value.copy(this.v).sub(u.uL.value).normalize();
      u.uCo.value = Math.cos(haz.angle * 0.9);
    }
    pass(this.m, this.a);
    q.tF.value = this.a.texture;
    q.uD.value.set(1, 0);
    pass(this.l, this.b);
    q.tF.value = this.b.texture;
    q.uD.value.set(0, 1);
    pass(this.l, this.a);
    return this.a.texture;
  }
}
