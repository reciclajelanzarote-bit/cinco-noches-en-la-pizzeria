// Los aspectos: qué lleva cada cuerpo, de qué está hecho y cómo son su cara y sus ojos.
import * as THREE from 'three';
export const ASPECTOS = {
  guardia: {
    n: 'Guardia de noche',
    est: 0,
    c: ['#24406e', '#1d3560', '#20242e', '#15161a', '#e9b48c', '#3a2a1c'],
    cab: '#e9b48c',
    ojos: [0.066, 1.6, 0.148, 0.047],
    boca: [1.508, 0.166],
    detalle: 'Uniforme, gorra y ninguna gana',
  },
  pizza: {
    n: 'Porción andante',
    est: 9,
    c: ['#f4efe4', '#f4efe4', '#c9281d', '#1c1c1c', '#f0b070', '#c9281d'],
    sin: 1,
    ojos: [0.072, 1.67, 0.082, 0.058],
    boca: [1.575, 0.1],
    detalle: 'Recién hecha y con mucha prisa',
  },
  astro: {
    n: 'Astroqueso',
    est: 7,
    c: ['#eef1f5', '#eef1f5', '#e3e7ee', '#ff7a1a', '#ff7a1a', '#ff7a1a'],
    sin: 1,
    ojos: [0.062, 1.64, 0.105, 0.04],
    boca: [1.55, 0.112],
    detalle: 'Una cuña de queso perdida en el espacio',
  },
  neon: {
    n: 'Hueso de neón',
    est: 1,
    c: ['#08080c', '#08080c', '#08080c', '#08080c', '#08080c', '#08080c'],
    sin: 1,
    cara: 'visor',
    detalle: 'Un esqueleto que cambia de color al compás',
  },
  lava: {
    n: 'Magma',
    est: 2,
    c: ['#1b1210', '#1b1210', '#1b1210', '#1b1210', '#1b1210', '#1b1210'],
    cab: '#1b1210',
    ojos: [0.066, 1.6, 0.15, 0.04, 'brasa'],
    detalle: 'Roca por fuera, volcán por dentro',
  },
  disco: {
    n: 'Bola de discoteca',
    est: 3,
    c: ['#ff2fa0', '#ff2fa0', '#7a35ff', '#f5f5f5', '#ffd9b8', '#f5f5f5'],
    sin: 1,
    detalle: 'Lentejuelas de los pies a la bola',
  },
  galaxia: {
    n: 'Galaxia',
    est: 4,
    c: ['#120a2e', '#120a2e', '#0a0a26', '#0a0a26', '#120a2e', '#120a2e'],
    cab: '#120a2e',
    ojos: [0.066, 1.6, 0.148, 0.044, 'estrella'],
    detalle: 'Lleva una nebulosa y un anillo de planeta',
  },
  samurai: {
    n: 'Samurái mecánico',
    est: 5,
    c: ['#8c9099', '#6f747d', '#5c616a', '#2a2c31', '#b9bec8', '#c8963a'],
    cab: '#26282d',
    ojos: [0.068, 1.598, 0.162, 0.036, 'rubi'],
    detalle: 'Laca roja, cuernos de oro y mal genio',
  },
  tiburon: {
    n: 'Tiburón de pijama',
    est: 6,
    c: ['#5d86a8', '#5d86a8', '#5d86a8', '#4b6f8d', '#5d86a8', '#e9eef0'],
    cab: '#e9b48c',
    ojos: [0.06, 1.585, 0.156, 0.044],
    boca: [1.51, 0.17],
    detalle: 'Muerde, pero de sueño',
  },
  calabaza: {
    n: 'Cabeza de calabaza',
    est: 0,
    c: ['#1e1a22', '#1e1a22', '#2e2233', '#0f0d10', '#d9762a', '#5b2a86'],
    sin: 1,
    detalle: 'Con una vela dentro que tiembla',
  },
  dragon: {
    n: 'Cría de dragón',
    est: 8,
    c: ['#6a2bd1', '#6a2bd1', '#6a2bd1', '#4a1c98', '#6a2bd1', '#ffb52e'],
    cab: '#e9b48c',
    ojos: [0.06, 1.585, 0.156, 0.044],
    boca: [1.51, 0.17],
    detalle: 'Alas de verdad: aletean al saltar',
  },
  gominola: {
    n: 'Osito de gominola',
    est: 10,
    c: ['#ff2d55', '#ff2d55', '#ff2d55', '#ff2d55', '#ff2d55', '#ff2d55'],
    sin: 1,
    ojos: [0.085, 1.66, 0.185, 0.03, 'boton'],
    detalle: 'Transparente, blandito y temblón',
  },
  rey: {
    n: 'Rey de oro',
    est: 11,
    c: ['#ffc23a', '#ffc23a', '#ffb01f', '#c8871a', '#ffd268', '#8a1020'],
    cab: '#ffc23a',
    ojos: [0.066, 1.6, 0.148, 0.047],
    boca: [1.508, 0.166],
    detalle: 'Oro macizo, corona y capa',
  },
  flamenco: {
    n: 'De vacaciones',
    est: 12,
    c: ['#19b8b0', '#19b8b0', '#ff8f3f', '#e9b48c', '#e9b48c', '#ff8f3f'],
    cab: '#e9b48c',
    boca: [1.508, 0.166],
    detalle: 'Flotador de flamenco. En invierno.',
  },
  conserje: {
    n: 'Conserje',
    base: 'guardia',
    est: 0,
    c: ['#4a5236', '#414830', '#353b28', '#1a1712', '#c99270', '#191410'],
    cab: '#c99270',
    ojos: [0.066, 1.6, 0.148, 0.047],
    boca: [1.508, 0.166],
    detalle: 'Friega de noche y no hace preguntas',
  },
  cocinero: {
    n: 'Cocinero de turno',
    base: 'guardia',
    est: 0,
    c: ['#c9c4b4', '#bdb8a8', '#2a2a2c', '#17171a', '#e0a982', '#5a3a22'],
    cab: '#e0a982',
    ojos: [0.066, 1.6, 0.148, 0.047],
    boca: [1.508, 0.166],
    detalle: 'Todavía con el delantal puesto',
  },
  tecnico: {
    n: 'Técnico de averías',
    base: 'guardia',
    est: 0,
    c: ['#56595e', '#8a4a1c', '#3a3d42', '#201a14', '#a97452', '#141110'],
    cab: '#a97452',
    ojos: [0.066, 1.6, 0.148, 0.047],
    boca: [1.508, 0.166],
    detalle: 'Sabe lo que llevan dentro los muñecos',
  },
};
export const LISTA_ASP = Object.keys(ASPECTOS);
const HSL = {},
  CL = new THREE.Color();
// el mismo tono, con menos color y menos luz
export function apaga(v, s = 0.66, l = 0.75) {
  CL.set(v).getHSL(HSL, THREE.SRGBColorSpace);
  return '#' + CL.setHSL(HSL.h, HSL.s * s, HSL.l * l, THREE.SRGBColorSpace).getHexString();
}
const RUIDO = `
float ah(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float an(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(ah(i),ah(i+vec3(1,0,0)),f.x),mix(ah(i+vec3(0,1,0)),ah(i+vec3(1,1,0)),f.x),f.y),mix(mix(ah(i+vec3(0,0,1)),ah(i+vec3(1,0,1)),f.x),mix(ah(i+vec3(0,1,1)),ah(i+vec3(1,1,1)),f.x),f.y),f.z);}
float af(vec3 p){return an(p)*.55+an(p*2.1+3.)*.28+an(p*4.3+7.)*.17;}
vec2 cel(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z),o=vec3(ah(i+g),ah(i+g+31.),ah(i+g+57.));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b);}
float seg(vec3 p,vec3 a,vec3 b){vec3 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
vec3 hsv(float h){return clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);}
`;
// p: punto del cuerpo en reposo. Escribe color, brillo propio, rugosidad, metal y relieve
const EST = [
  // 0 tela con costuras y desgaste
  `float t=an(p*vec3(260.,260.,260.));al=t*.5;c*=.86+.22*af(p*9.);c*=mix(.72,1.,smoothstep(.0,.35,p.y));ro=.88;
   if(re==1.){float cz=smoothstep(.0035,.0015,abs(abs(p.x)-.001))*step(0.,p.z);c*=1.-.6*cz;al-=cz*2.;} if(re==4.){ro=.4;c+=.02;} if(re==0.)ro=.55;`,
  // 1 huesos de neón
  `ro=.42;vec3 q=vec3(abs(p.x),p.yz);float d=9.;
   if(p.z>-.04){ for(int i=0;i<5;i++){float y=1.3-float(i)*.052;float w=.13-.012*float(i);d=min(d,abs(length(vec2(q.x/w,(p.y-y+q.x*q.x*2.6)/.055))-0.)>1.?9.:abs(p.y-y+q.x*q.x*2.6)-.004);} d=min(d,max(abs(q.x)-.007,abs(p.y-1.19)-.16)); d=min(d,abs(length(vec2(q.x/.115,(p.y-.93)/.05))-1.)*.05-.004);}
   d=min(d,seg(q,vec3(.19,1.3,p.z),vec3(.375,1.115,p.z))-.0075);d=min(d,seg(q,vec3(.395,1.095,p.z),vec3(.545,.945,p.z))-.0075);d=min(d,seg(q,vec3(.105,.8,p.z),vec3(.11,.51,p.z))-.0085);d=min(d,seg(q,vec3(.112,.44,p.z),vec3(.112,.14,p.z))-.0085);
   float g=smoothstep(.003,0.,d)+.32*exp(-max(d,0.)*46.);em=hsv(p.y*.32-uT*.16+uA*.25)*g*(1.6+uA);`,
  // 2 lava agrietada
  `vec2 k=cel(p*8.5+vec3(0.,-uT*.02,0.));float g=smoothstep(.13,.0,k.y-k.x),h=af(p*6.-vec3(0.,uT*.35,0.));c*=.7+.8*an(p*40.);ro=.93;al=-g*3.+an(p*60.)*.6;em=mix(vec3(1.,.09,.0),vec3(1.,.62,.12),smoothstep(.35,.75,h)*g)*g*(1.3+h*2.2+uA*1.4);`,
  // 3 lentejuelas
  `vec3 q=p*95.;vec2 u=vec2(atan(p.x,p.z)*22.,p.y*95.);if(re==2.)u=vec2(atan(p.z,p.y-1.)*20.,p.x*95.);u.x+=step(1.,mod(u.y,2.))*.5;vec2 f=fract(u)-.5;float r=ah(vec3(floor(u),3.));if(re>0.&&re<4.){ro=.16+.2*r;me=.85;al=-dot(f,f)*2.2+r*1.6;c*=.55+r*.9;em=c*pow(max(0.,sin(r*40.+uT*3.+p.y*6.)),24.)*2.;}else{ro=.35;}`,
  // 4 galaxia
  `vec3 q=vP*1.3+vec3(uT*.03,0.,0.);float n=af(q*3.+af(q*5.+uT*.05)*1.6),m=af(q*4.7+9.);em=mix(vec3(.05,.01,.22),vec3(.85,.12,.75),smoothstep(.45,.72,n))+vec3(.05,.45,.95)*smoothstep(.52,.78,m)*.8;em*=.75;vec3 s=vP*34.;float st=ah(floor(s));vec3 sf=fract(s)-.5;em+=step(.972,st)*smoothstep(.22,.0,length(sf))*(2.+2.*sin(uT*4.+st*90.));ro=.3;fr=vec3(.5,.35,1.)*1.5;`,
  // 5 placas de metal
  `float a=0.;vec2 u=re==2.?vec2(ar*22.,1.):vec2(p.y*20.,1.);a=smoothstep(.09,.03,abs(fract(u.x)-.5)-.0);a=smoothstep(.46,.5,abs(fract(u.x)-.5));c*=1.-.75*a;al=-a*3.+an(p*120.)*.15;me=.92;ro=.3+.25*an(p*18.);if(re==5.){ro=.25;}em=vec3(1.,.08,.03)*smoothstep(.012,.004,abs(length(vec2(p.x,p.y-1.2))-.03))*step(0.,p.z)*2.;`,
  // 6 peluche
  `float n=an(p*vec3(210.,120.,210.));al=n*1.4;ro=1.;c*=.75+.4*n;if(re==1.||re==5.){float b=smoothstep(.085,.07,length(vec2(p.x,(p.y-1.12)*.55)))*step(0.,p.z);c=mix(c,vec3(.8,.85,.87)*(.8+.3*n),b);}fr=c*.5;`,
  // 7 traje espacial
  `float a=smoothstep(.45,.5,abs(fract((re==2.?ar:p.y)*13.)-.5));al=-a*2.4;c*=1.-.35*a;ro=.62;c*=.9+.14*af(p*7.);if(re==2.&&abs(ar-.12)<.022){c=vec3(1.,.2,.02);}if(re==1.){float b=smoothstep(.004,.0,abs(abs(p.x)-.1));c=mix(c,vec3(1.,.2,.02),b*.9);}`,
  // 8 escamas
  `vec2 u=vec2(atan(p.x,p.z)*9.,p.y*30.);if(re==2.)u=vec2(atan(p.z,abs(p.x)-ar*.7-.19)*3.,ar*34.);if(re==3.)u=vec2(atan(abs(p.x)-.11,p.z)*3.2,p.y*30.);u.x+=step(1.,mod(floor(u.y),2.))*.5;vec2 f=fract(u)-.5;float e=smoothstep(.62,.3,length(vec2(f.x,f.y-.28)));al=e*2.6;c*=.42+.85*e;ro=.38;if(re==1.||re==5.){float b=smoothstep(.095,.085,abs(p.x))*step(0.,p.z);float r=abs(fract(p.y*17.)-.5);c=mix(c,vec3(1.,.62,.13)*(.55+.9*r),b);al=mix(al,r*4.,b);}fr=vec3(.5,.1,1.)*.7;`,
  // 9 chaqueta de cocina
  `ro=.85;al=an(p*230.)*.4;c*=.9+.15*af(p*8.);if(re==1.){vec2 b=vec2(abs(abs(p.x)-.055),fract(p.y*13.)-.5);c=mix(c,vec3(.75,.05,.03),smoothstep(.013,.010,length(vec2(b.x,b.y/13.)))*step(0.,p.z));c*=1.-.35*smoothstep(.004,.001,abs(p.x-.085))*step(0.,p.z);}if(re==3.){vec2 k=step(.5,fract(vec2(atan(abs(p.x)-.11,p.z)*2.6,p.y*15.)));c=mix(vec3(.72,.03,.02),vec3(.9,.87,.8),abs(k.x-k.y));}`,
  // 10 gelatina
  `ro=.08;float n=af(p*7.+uT*.05);c*=.55+.5*n;em=c*(.18+.25*n);fr=vec3(1.,.45,.5)*1.3;vec3 s=p*30.;em+=vec3(1.,.5,.5)*smoothstep(.18,.08,length(fract(s)-.5))*step(.93,ah(floor(s)))*.5;`,
  // 11 oro
  `me=1.;ro=.16+.2*af(p*14.);al=an(p*30.)*.35;float a=smoothstep(.46,.5,abs(fract((re==2.?ar:p.y)*9.)-.5));al-=a*2.;c*=1.-.35*a;fr=vec3(1.,.6,.1)*.4;`,
  // 12 camisa de flores
  `ro=.85;al=an(p*230.)*.4;if(re==1.||re==2.){vec3 q=p*11.;vec2 k=cel(q);vec3 i=floor(q);float an_=atan(fract(q.x)-.5,fract(q.y)-.5);float fl=smoothstep(.42+.1*sin(an_*5.),.34+.1*sin(an_*5.),k.x);vec3 w=mix(vec3(1.,.25,.4),vec3(1.,.85,.2),step(.5,ah(i+5.)));c=mix(c,w,fl);c=mix(c,vec3(1.),smoothstep(.12,.08,k.x));}if(re==2.&&ar>.2){c=vec3(.8,.46,.27);ro=.5;}if(re==3.&&p.y<.44){c=vec3(.8,.46,.27);ro=.5;}`,
];
// Ropa de verdad: pliegues donde dobla el cuerpo, costuras con su hilo, un bolsillo y sangre seca que ha chorreado
const ROPA = [0, 6, 7, 9, 12];
const TELA = `{float w=an(p*21.)*7.,pl=0.;
if(re==2.)pl=exp(-pow((ar-.26)/.06,2.))*sin(ar*140.+w)+.7*exp(-pow((ar-.46)/.04,2.))*sin(ar*170.+w)+.5*exp(-pow((ar-.08)/.03,2.))*sin(ar*150.+w);
else if(re==3.)pl=exp(-pow((p.y-.47)/.07,2.))*sin(p.y*135.+w)+.9*exp(-pow((p.y-.18)/.05,2.))*sin(p.y*150.+w)+.6*exp(-pow((p.y-.84)/.05,2.))*sin(p.y*90.+abs(p.x)*80.+w);
else if(re==1.)pl=exp(-pow((p.y-1.)/.07,2.))*sin(p.y*115.+abs(p.x)*34.+w)+.55*smoothstep(1.05,1.25,p.y)*sin((p.y+abs(p.x)*1.3)*62.+w);
al+=pl*2.6;c*=1.+.2*pl;
float se=9.,ta=p.y;if(re==1.){se=min(abs(p.z+.01),abs(p.y-1.262+p.x*p.x*.8)+step(0.,p.z));ta=se==abs(p.z+.01)?p.y:p.x;vec2 b=abs(vec2(p.x-.075,p.y-1.17))-vec2(.036,.04);float d=max(b.x,b.y);if(p.z>0.){se=min(se,abs(d));if(d<0.)c*=.9;if(abs(d)<.02)ta=b.x>b.y?p.y:p.x;}}
else if(re==3.){se=min(abs(p.z+.005)+step(abs(p.x),.12)*9.,abs(p.y-.145));ta=p.y;}else if(re==2.){se=min(abs(ar-.075),abs(ar-.485));ta=p.z;}
float li=smoothstep(.0032,.0012,se);al-=li*2.4;c*=1.-.55*li;c=mix(c,c*1.9+.05,smoothstep(.0014,.0006,abs(se-.0065))*step(.45,fract(ta*62.))*.7);
float su=1.-smoothstep(.45,1.,uLz),sa=af(vec3(p.x*11.,p.y*2.6,p.z*11.)+vec3(11.,3.,5.)+uS*23.);sa=smoothstep(.668,.715,sa+.05*an(p*60.))*su;c=mix(c,vec3(.085,.007,.005)*(.7+.6*an(p*30.)),sa*.9);ro=mix(ro,.42,sa);}`;
const cuerpoFrag = (est, plano) => `
vec3 c=diffuseColor.rgb,em=vec3(0.),fr=vec3(0.);float ro=roughness,me=metalness,al=0.;vec3 p=vR;float ar=dot(vec2(abs(p.x)-.19,1.3-p.y),vec2(.7071)),re=-1.;
${
  plano
    ? ''
    : `re=1.;if(ar>.052&&abs(p.x)>.196)re=2.;if(re==2.&&ar>.505)re=0.;if(re==1.&&p.y<.905)re=3.;if(re==1.&&p.y<.962)re=5.;if(re==3.&&p.y<.13)re=4.;if(re==1.&&p.y>1.402&&abs(p.x)<.1)re=0.;
c=re==1.?uC[0]:re==2.?uC[1]:re==3.?uC[2]:re==4.?uC[3]:re==0.?uC[4]:uC[5];`
}
${EST[est]}
${!plano && ROPA.includes(est) ? 'if(re==0.)c*=.86*(.86+.28*af(p*26.));if(re==1.&&p.y>1.385&&abs(p.x)<.11)c*=.62;' : ''}
${!plano && ROPA.includes(est) ? TELA : ''}
{float su=mix(.55,1.,1.-smoothstep(.45,1.,uLz)),tl=step(.5,re)+step(re,-.5)*.5,pi=1.-.6*step(-.5,re)*step(re,.5);
float mu=smoothstep(.42,.78,af(p*3.4+2.)+.16*an(p*27.)-.08);mu=max(mu,.85*smoothstep(.5,.05,p.y)*step(re,4.)*step(-.5,re));
float go=smoothstep(.69,.77,af(vec3(p.x*12.,p.y*5.,p.z*12.)+5.)+.07*an(p*55.)-.035);
float roce=(exp(-pow((p.y-.48)/.06,2.))*step(0.,p.z)+exp(-pow((ar-.26)/.05,2.))*step(1.5,re)*step(re,2.5))*tl*step(-.5,re);
c=mix(c,vec3(dot(c,vec3(.3,.55,.15)))*1.3+.012,roce*.45*an(p*70.));
c*=1.-.14*tl*su*an(p*95.);c=mix(c,c*vec3(.5,.43,.36),mu*su*.7*pi);c=mix(c,vec3(.04,.028,.02),go*su*.6*pi);
ro=mix(ro,.95,mu*su*(1.-me));em*=1.-.5*su*mu;}
diffuseColor.rgb=c;
`;
// lo que brillan los aspectos: entero en la vitrina y el recreo, apagado durante los juegos para que no espante el miedo
export const BRILLO = { value: 1 };
export function tejido(est, col, plano, o = {}) {
  const u = { uLz: BRILLO, uS: { value: new THREE.Color(col[0]).r + new THREE.Color(col[0]).g * 3 }, uT: { value: 0 }, uA: { value: 0 }, uC: { value: col.map((x) => new THREE.Color(x)) } };
  const T = est === 10 ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial,
    m = new T({ color: plano ? col[0] : '#fff', roughness: 0.8, ...o });
  if (est === 10) Object.assign(m, { transparent: true, opacity: 0.86, clearcoat: 1, clearcoatRoughness: 0.05 });
  m.userData.u = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vR;varying vec3 vP;attribute vec3 reposo;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvR=reposo;vP=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying vec3 vR;varying vec3 vP;uniform float uT,uA,uLz,uS;uniform vec3 uC[6];${RUIDO}\nvec3 gE,gF;float gR,gM,gA;`,
      )
      .replace('#include <map_fragment>', `{${cuerpoFrag(est, plano)}gE=em;gF=fr;gR=ro;gM=me;gA=al;}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=gM;')
      .replace(
        '#include <normal_fragment_maps>',
        `{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);float hx=dFdx(gA)*.0016,hy=dFdy(gA)*.0016;vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);if(abs(dt)>1e-9){vec3 g=sign(dt)*(hx*r1+hy*r2);normal=normalize(abs(dt)*normal-clamp(g,-abs(dt)*.9,abs(dt)*.9));}}`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=uLz*gE+uLz*gF*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.)+vec3(.035,.042,.06)*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.4);',
      );
  };
  m.customProgramCacheKey = () => `asp${est}${plano ? 1 : 0}`;
  return m;
}
const std = (color, roughness = 0.6, metalness = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });
// Materiales de los accesorios. Los que laten al ritmo llevan su propio tejido
export function materialDe(k, mt) {
  const m = accesorio(k, mt);
  // nada de plástico de juguete: color apagado y brillo gastado
  if (!m.userData.u && !m.transparent) {
    m.color.set(apaga('#' + m.color.getHexString(), 0.68, 0.76));
    m.roughness = Math.min(1, m.roughness + (m.metalness > 0.6 ? 0.14 : 0.22));
  }
  return m;
}
function accesorio(k, mt) {
  const A = ASPECTOS[k];
  const E = {
    'lava roca': () => tejido(2, ['#241714'], true, { flatShading: true }),
    'galaxia anillo': () => std('#caa6ff', 0.3, 0.2, { emissive: '#9a5cff', emissiveIntensity: 1.1 }),
    'galaxia astro': () => std('#7fe9ff', 0.4, 0, { emissive: '#2ab8ff', emissiveIntensity: 0.9 }),
    'tiburon piel': () => tejido(6, ['#5d86a8'], true),
    'dragon escama': () => tejido(6, ['#6a2bd1'], true),
    'rey oro': () => std('#ffc23a', 0.18, 1),
    'samurai laca': () => std('#a3140f', 0.22, 0.25),
    'samurai acero': () => std('#3a3d44', 0.32, 0.95),
    'neon negro': () => std('#0a0a10', 0.16, 0.5),
    'astro blanco': () => std('#e9edf2', 0.45),
    'pizza queso': () => tejido(13, ['#ffbf3a'], true),
    'astro cuna': () => std('#ffc637', 0.5),
    'calabaza corteza': () => std('#f0731c', 0.42, 0, { emissive: '#ff5a00', emissiveIntensity: 0.12 }),
  }[`${k} ${mt}`];
  if (E) return E();
  const g = {
    tela: () => std(apaga(A.c[0], 0.8, 0.85), 0.85),
    visera: () => std('#0c0d10', 0.2),
    metal: () => std('#ffcf5a', 0.25, 1),
    pelo: () => std(A.n && A.cab ? A.c[5] : '#3b2418', 0.9),
    masa: () => std('#c9833a', 0.75),
    salami: () => std('#b3271c', 0.42),
    hoja: () => std('#3f8f2f', 0.6),
    servilleta: () => std('#d3231a', 0.9),
    cristal: () =>
      new THREE.MeshPhysicalMaterial({
        color: '#bfe6ff',
        roughness: 0.03,
        transparent: true,
        opacity: 0.2,
        clearcoat: 1,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    luz: () => std('#fff', 0.4, 0, { emissive: '#40ffd0', emissiveIntensity: 2.2 }),
    neon: () => std('#fff', 0.4, 0, { emissive: '#ff2fd0', emissiveIntensity: 2.4 }),
    espejo: () => std('#dfe6f5', 0.06, 1, { flatShading: true }),
    gafas: () => std(k === 'disco' ? '#ffcf30' : '#101014', 0.12, k === 'disco' ? 1 : 0.4),
    flecos: () => std('#fff', 0.5),
    diente: () => std('#f7f2e2', 0.35),
    ojo: () => std('#0a0a0c', 0.08),
    cuerno: () => std('#f0dfb4', 0.45),
    cresta: () => std('#ffb52e', 0.45, 0, { emissive: '#ff7a00', emissiveIntensity: 0.25 }),
    membrana: () => std('#ff8a2e', 0.6, 0, { side: THREE.DoubleSide, emissive: '#c22a00', emissiveIntensity: 0.35 }),
    gelatina: () => tejido(10, ['#ff2d55'], true),
    negro: () => std('#0a0a0c', 0.15),
    gema: () => std('#ff1f4a', 0.08, 0.2, { emissive: '#ff0030', emissiveIntensity: 0.7 }),
    armino: () => tejido(6, ['#f2ece0'], true),
    capa: () => std('#8a1020', 0.8, 0, { side: THREE.DoubleSide }),
    rosa: () => std('#ff5fa2', 0.28),
    paja: () => std('#e6c47a', 0.85),
    flor: () => std('#ff3f6e', 0.7),
    tallo: () => std('#4b6b2a', 0.8),
    brasa: () => std('#ffb347', 0.8, 0, { emissive: '#ff9a1f', emissiveIntensity: 3 }),
    laca: () => std('#a3140f', 0.25),
    oro: () => std('#ffc23a', 0.2, 1),
  };
  return (g[mt] || (() => std('#888')))();
}
// 13: queso fundido, para la porción
EST[13] = `float n=af(p*16.);ro=.32;al=n*2.2;c=mix(vec3(.95,.42,.05),vec3(1.,.72,.24),smoothstep(.3,.7,n));em=c*.1;`;
// 14: piel de alguien que lleva muchas noches sin dormir
EST[14] = `float n=af(p*26.);vec3 q=vec3(abs(p.x),p.y,p.z);float fr_=step(0.,p.z);al=an(p*330.)*.5+n*.5;ro=.5+.2*n;c*=.78+.34*n;
float oj=length((q.xy-vec2(.064,1.588))*vec2(1.,1.3));c=mix(c,c*vec3(.5,.36,.4),smoothstep(.07,.025,oj)*fr_*.85);
float ce=smoothstep(.009,.003,abs(p.y-1.635+(q.x-.062)*(q.x-.062)*3.-.004*an(p*260.)))*smoothstep(.022,.036,q.x)*smoothstep(.115,.09,q.x)*fr_;c=mix(c,vec3(.022,.015,.011),ce*(.55+.4*an(p*520.)));
c=mix(c,c*vec3(.35,.22,.2),smoothstep(.012,.004,length((q.xy-vec2(.017,1.545))*vec2(1.,1.8)))*fr_);c=mix(c,c*vec3(.72,.62,.6),smoothstep(.016,.004,abs(q.x-.03-(1.55-p.y)*.6))*step(1.5,p.y)*step(p.y,1.556)*fr_);
c=mix(c,c*vec3(1.1,.8,.76),smoothstep(.6,.8,af(p*17.+4.))*.6);
c=mix(c,c*vec3(1.,.62,.56),smoothstep(.05,.0,length(q.xy-vec2(.085,1.53)))*fr_*.5+smoothstep(.03,.0,length(q.xy-vec2(0.,1.55)))*fr_*.6);
float ba=smoothstep(1.535,1.495,p.y)*smoothstep(-.03,.05,p.z);c*=1.-ba*(.22+.3*step(.55,an(p*420.)));
float he=smoothstep(.004,.0012,abs(p.y-1.56+(p.x+.1)*.7+.004*sin(p.x*300.)))*step(abs(p.x+.1),.03)*fr_;c=mix(c,c*vec3(.62,.3,.3),he*.7);al-=he;
float su2=1.-smoothstep(.45,1.,uLz),sa=smoothstep(.66,.7,af(vec3(p.x*15.,p.y*4.,p.z*15.)+21.+uS*31.))*su2;c=mix(c,vec3(.12,.008,.006),sa*.8);ro=mix(ro,.35,sa);`;
