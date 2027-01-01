// El recinto en 3D: una malla por zona con todos los materiales en un solo dibujo, cielo, luz, lluvia, nieve y lámparas.
import { carteles } from './carteles.js';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { seededRng } from '../engine.js';
import { LADO, PASO, MURO, ALTO_S, ALTO_P, ZONA_N, libre } from '../red/mapa.js';
import { HACE } from '../turno/muebles.js';
import { esNavidad } from '../fecha.js';
import { decoraSalas } from '../navidad.js';
const { PI, sin, cos } = Math;
// Dentro no hay sol: «sol» es la poca luz que cae del techo. Casi todo se ve por las lámparas y por la linterna de cada cual
export const PENUMBRA = 0.42; // luz de relleno del multijugador: menos es más miedo
const TEMA = {
  guardia: {
    cielo: ['#0a0806', '#16100c', '#2a1c12'],
    niebla: '#080605',
    fd: 0.015,
    sol: '#ffd9b0',
    si: 0.3,
    dir: [0.12, 1, 0.08],
    hemi: ['#8a7868', '#1c1410', 0.42],
    est: 0,
    exp: 1.45,
    mojado: 0.25,
  },
  goteras: {
    cielo: ['#05080a', '#0c1418', '#182228'],
    niebla: '#060a0d',
    fd: 0.019,
    sol: '#a8c4dc',
    si: 0.3,
    dir: [0.12, 1, 0.08],
    hemi: ['#6d8a9c', '#0f1316', 0.42],
    est: 0,
    exp: 1.5,
    mojado: 1,
  },
  humo: {
    cielo: ['#060a07', '#121c15', '#223026'],
    niebla: '#121a15',
    fd: 0.033,
    sol: '#cfe6c0',
    si: 0.3,
    dir: [0.12, 1, 0.08],
    hemi: ['#86a48e', '#14140f', 0.46],
    est: 0,
    exp: 1.4,
    mojado: 0.6,
  },
  frio: {
    cielo: ['#070a12', '#121a2a', '#26324a'],
    niebla: '#121826',
    fd: 0.019,
    sol: '#c4d6ff',
    si: 0.34,
    dir: [0.12, 1, 0.08],
    hemi: ['#8fa6d8', '#1c2232', 0.44],
    est: 0,
    exp: 1.35,
    mojado: 0.3,
    nieve: 0.1,
  },
  alarma: {
    cielo: ['#0a0202', '#1c0605', '#3a0c08'],
    niebla: '#0e0404',
    fd: 0.017,
    sol: '#ff7a5a',
    si: 0.34,
    dir: [0.12, 1, 0.08],
    hemi: ['#a05a52', '#160808', 0.42],
    est: 0,
    exp: 1.45,
    mojado: 0.4,
  },
  neon: {
    cielo: ['#06040c', '#140a26', '#2c123a'],
    niebla: '#0a0614',
    fd: 0.017,
    sol: '#b8a0ff',
    si: 0.32,
    dir: [0.12, 1, 0.08],
    hemi: ['#7d6cc0', '#120e1c', 0.42],
    est: 0,
    exp: 1.45,
    mojado: 0.75,
  },
};
const RUIDO = `
float h2(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float f2(vec2 p){return n2(p)*.53+n2(p*2.13+7.)*.29+n2(p*4.37+3.)*.18;}
`;
// Luz de todas las lámparas del techo calculada en el propio dibujo: así se ve la sala entera y no solo lo que alcanzan los focos vivos.
// Las cuatro de cada sala están a 9 m de su centro y las de los pasillos, cada 44/3 m
const rotaL = (x, z) => ((Math.round(x + 200) * 7 + Math.round(z + 200) * 13) % 5) + 5 === 6;
const LAMPARAS = `
uniform vec3 uLC[10],uMa[4],uCz;uniform float uLu;
vec3 unaL(vec3 w,vec3 n,vec2 l,vec3 c){float id=mod(floor(l.x+200.5)*7.+floor(l.y+200.5)*13.,5.);float k=id>.5&&id<1.5?(sin(uT*31.+l.x)*sin(uT*7.3+l.y)*sin(uT*1.1+l.x)>.22?.7:.03):1.;vec3 d=vec3(l.x,4.5,l.y)-w;float q=dot(d,d);float a=max(dot(n,d)/sqrt(q),0.);float som=w.y>4.5?.3:1.;return c*k*som*(a*.85+.15)*27./(6.+q*.62)*exp(-q*.0035)+c*k*.05*smoothstep(7.4,8.5,w.y)*exp((7.5-w.y)*.09);}
vec3 lamparas(vec3 w,vec3 n){vec2 z=clamp(floor(w.xz/${PASO}.+.5),-1.,1.),q=w.xz-z*${PASO}.;float m=max(abs(q.x),abs(q.y));vec3 s=vec3(0.);
if(m<19.1){vec3 c=uLC[int(z.x+1.)*3+int(z.y+1.)];for(int i=0;i<4;i++)s+=unaL(w,n,z*${PASO}.+vec2(i<2?-9.:9.,i==0||i==2?-9.:9.),c);}
else{vec3 c=uLC[9];const float P=${(44 / 3).toFixed(5)};if(abs(q.x)>19.){float x=z.x*${PASO}.+sign(q.x)*22.,k=floor(w.z/P);for(int i=-1;i<2;i++)s+=unaL(w,n,vec2(x,(k+float(i)+.5)*P),c);}
if(abs(q.y)>19.&&abs(q.x)<=19.){float y=z.y*${PASO}.+sign(q.y)*22.,k=floor(w.x/P);for(int i=-1;i<2;i++)s+=unaL(w,n,vec2((k+float(i)+.5)*P,y),c);}}
// cada animatrónico lleva su oscuridad encima
for(int i=0;i<4;i++)s*=1.-uMa[i].z*smoothstep(12.,3.5,distance(w.xz,uMa[i].xy));
// con algo cazando cerca, las lámparas de alrededor se apagan (uCz: dónde y cuánto)
s*=1.-uCz.z*smoothstep(24.,14.,distance(w.xz,uCz.xy));
return s*uLu;}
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
  carton: 25,
};
const PATRON = `
vec3 c=vC;float ro=.85,me=0.,al=0.;vec3 em=vec3(0.);float ty=floor(vT.x+.5),s=vT.y;vec3 an_=abs(vN);vec2 u=an_.y>.7?vW.xz:an_.x>an_.z?vW.zy:vW.xy;u+=s*13.7;
float g=f2(u*.7+s*5.),d=f2(u*6.);
if(ty<.5){ro=.6;c*=.9+.15*d;}
else if(ty<1.5){vec2 b=u*vec2(4.1,12.2);b.y+=.1*n2(u*vec2(1.7,.9));b.x+=.5*mod(floor(b.y),2.)+.05*n2(u*vec2(3.,13.));vec2 f=abs(fract(b)-.5);float lj=1.-smoothstep(.25,.8,fwidth(b.y));float m=smoothstep(.435,.48,max(f.x+.03,f.y)+.06*(d-.5))*lj;float r=mix(.5,h2(floor(b)),.35+.65*lj);vec3 la=mix((vT.z>.5?vec3(.32,.13,.09):c)*(.62+.5*r),vec3(.42,.39,.35)*.55,m);al=-m*.7+d*.5;if(vT.z>.5&&an_.y<.5){float y=vW.y,ro2=smoothstep(.66,.69,g*.8+d*.28+.1*smoothstep(1.7,1.2,y));vec3 en=c*(.82+.22*d);en*=1.-.35*smoothstep(.55,.8,n2(u*vec2(7.,.5)))*smoothstep(.8,3.4,y);vec2 az=u*vec2(3.2,3.2);az.y=y*3.2;vec2 fa=abs(fract(az)-.5);float ju=smoothstep(.45,.485,max(fa.x,fa.y)),aj=mod(floor(az.x)+floor(az.y),2.);vec3 zo=mix(mix(vec3(.62,.56,.45),c*c*.9+vec3(.03,.01,.01),aj)*(.85+.25*h2(floor(az))),vec3(.12),ju);float za=step(y,1.25),fr=step(abs(y-1.31),.06);c=mix(en,la,ro2);al=mix(d*.4,al-1.5,ro2);c=mix(c,zo,za);al=mix(al,-ju*2.,za);ro=mix(.88,.3,za);c=mix(c,c*.28,fr);al+=fr*2.;c*=1.-.5*smoothstep(.25,0.,y);}else{float ye=smoothstep(.66,.7,g*.85+.2*d);c=mix(la,la*.6+vec3(.09,.08,.07),ye);if(vT.z<-.5&&an_.y<.5){float y=vW.y,bo=(n2(u*vec2(5.,5.))-.5)*.16+(n2(u*23.)-.5)*.05,pl=f2(u*.42+7.3)+bo*.5,p=smoothstep(.5,.512,pl),so=smoothstep(.47,.5,pl)*(1.-p);vec3 ye2=vec3(.36,.335,.29)*(.55+.45*d+.12*n2(u*30.));float gr=smoothstep(.007,.001,abs(f2(u*1.1+2.)-.5))*smoothstep(.4,.6,n2(u*.9+3.));ye2*=1.-.7*gr;c=mix(c*(1.-.55*so),ye2,p);al=mix(al,d*.5+1.4-gr*.7,p);float pi=step(y,1.32+bo*.08)*smoothstep(.585,.572,f2(u*.8+11.)+bo*.6);vec3 za=vT.z<-1.5?vec3(.17,.075,.055):vec3(.085,.13,.115);c=mix(c,za*(.7+.5*d),pi);ro=mix(ro,.42,pi);al+=pi*.8;c*=1.-.75*smoothstep(.035,.02,abs(y-1.35))*step(.35,n2(u*vec2(3.,1.)));float hu=smoothstep(.12,-.1,y-.55*n2(u*vec2(1.6,.2))-.1);c*=1.-.55*hu;ro=mix(ro,.35,hu*.7);c=mix(c,vec3(.05,.035,.02),.6*smoothstep(.62,.84,n2(u*vec2(5.,.4)))*smoothstep(.7,3.2,y));}}c*=.55+.6*smoothstep(-.3,2.2,vW.y);}
else if(ty<2.5){float b=(an_.y>.7?u.x:u.y)*4.6;float f=abs(fract(b)-.5),m=smoothstep(.44,.49,f),r=h2(vec2(floor(b),s));float v=n2(vec2(floor(b)*7.+(an_.y>.7?u.y:u.x)*1.3,b*7.));c*=.6+.42*r+.3*(v-.5);c*=1.-.72*m;al=-m*2.+v*.8;ro=.82;}
else if(ty<3.5){float w=an_.y>.7?u.x:u.x;float o=sin(w*24.);al=o*2.2;c*=.8+.16*o;float ox=smoothstep(.55,.75,g*.75+.35*d);c=mix(c,vec3(.29,.12,.05)*(.6+.8*d),ox);ro=mix(.42,.95,ox);me=.35*(1.-ox);c*=.75+.35*smoothstep(0.,1.6,vW.y);}
else if(ty<4.5){vec2 b=u*vec2(3.2,3.4);b.x+=.5*mod(floor(b.y),2.);vec2 f=fract(b);float r=h2(floor(b));al=(1.-f.y)*2.+sin(f.x*3.14)*1.2;c*=(.55+.5*r)*(.55+.55*f.y);ro=.7;}
else if(ty<5.5){c*=.72+.4*g;c*=1.-.3*smoothstep(.62,.7,n2(u*vec2(9.,.7)));vec2 j=abs(fract(u/2.4)-.5);float m=smoothstep(.485,.497,max(j.x,j.y));c*=1.-.5*m;al=d*.5-m*1.5;ro=.9;}
else if(ty<6.5){float n=n2(u*7.),m=n2(u*19.);c*=.42+.6*n+.35*m;al=(n+m)*2.;ro=.9;c+=vec3(.06,.09,.02)*m;}
else if(ty<7.5){float n=n2(vec2(atan(vN.x,vN.z)*5.,vW.y*1.6));float m=n2(vec2(atan(vN.x,vN.z)*17.,vW.y*4.));c*=.45+.6*n+.25*m;al=(n+m*.5)*3.;ro=.95;}
else if(ty<8.5){em=c*(vT.z);if(s>1.5){float q=uT*(.7+fract(s)*.6)+s*3.7;em*=.06+.94*step(.42,fract(q))*(1.-.7*step(.93,h2(vec2(floor(uT*14.),s))));}ro=.4;c*=.3;}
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
else if(ty<19.5){vec2 b=u*(vT.z>0.?vT.z:4.);vec2 f=abs(fract(b)-.5);float ju=smoothstep(.45,.485,max(f.x,f.y)),r=h2(floor(b)+3.);c*=.72+.34*r*r+.1*d;float su=smoothstep(.45,.8,g*.75+.3*d);c*=1.-.5*su;c=mix(c,vec3(.06,.05,.045),ju);float ro2=step(.955,h2(floor(b)+31.));c=mix(c,vec3(.16,.14,.12)*(.6+.6*d),ro2);if(an_.y<.5){float y=vW.y;c*=.6+.4*smoothstep(0.,.9,y);c=mix(c,vec3(.13,.09,.05),.55*smoothstep(.6,.82,n2(u*vec2(6.,.5)))*smoothstep(.2,2.4,y));}al=-ju*2.2-ro2;ro=mix(mix(.16,.5,su),.95,max(ju,ro2));
if(an_.y<.5&&vT.z>5.7){float y=vW.y,al1=vT.z>6.5?2.1:1.667,bo=(n2(u*4.)-.5)*.2+(n2(u*19.)-.5)*.07;vec2 q=floor(b);
float ca=step(.6,f2((q+.5)/b.x*u.x*.55+s*3.)+.16*(h2(q+5.)-.5)),lim=step(al1,y);
vec3 mo=vec3(.27,.245,.2)*(.55+.4*d+.25*n2(vec2(u.x*3.,y*60.)));c=mix(c,mo,ca);al=mix(al,-3.+n2(vec2(u.x*3.,y*60.)),ca);ro=mix(ro,.95,ca);
float fr=step(al1-.17,y)*(1.-lim)*(1.-ca);vec3 cen=vT.z>6.5?vec3(.05,.13,.12):vec3(.3,.045,.03);c=mix(c,cen*(.6+.5*r),fr*(1.-ju));
float g2=smoothstep(.35,.95,y/al1)*(1.-lim);c=mix(c,c*vec3(.62,.5,.3),.75*g2*smoothstep(.3,.7,g+.25*d));
float ps=smoothstep(.535,.55,f2(u*.7+17.)+bo*.5),hon=smoothstep(.45,.8,f2(u*1.6+4.)*.7+.45*smoothstep(2.2,3.4,y));vec3 pin=(vT.z>6.5?vec3(.3,.37,.33):vec3(.42,.36,.25))*(.6+.45*d);vec3 yb=vec3(.3,.27,.23)*(.5+.5*d);vec3 ar=mix(pin,yb,ps);ar*=1.-.7*hon*(.5+.5*n2(u*14.));ar=mix(ar,vec3(.07,.045,.025),.65*smoothstep(.55,.8,n2(u*vec2(5.,.35))));
c=mix(c,ar,lim);al=mix(al,(1.-ps)*1.5+d*.4,lim);ro=mix(ro,.9,lim);c*=1.-.6*smoothstep(.05,0.,abs(y-al1-.02));float zo=smoothstep(.13,.115,y);c=mix(c,vec3(.035,.03,.028),zo);ro=mix(ro,.4,zo);}}
else if(ty<20.5){float y=vW.y,ti=floor(u.x*.8),tx=fract(u.x*.8),jr=(n2(u*vec2(9.,5.))-.5)*.3+(n2(u*31.)-.5)*.08,h1=h2(vec2(ti,3.7)),hh=h2(vec2(ti,9.1));float de=h1>.62?min(y-(1.5+1.5*hh)+jr*1.6-abs(tx-.5)*.5,(.5-abs(tx-.5)*1.05)*1.2+jr*.35):-1.;de=max(de,(g*.8+.24*d+.1*smoothstep(2.4,3.4,y)-.685)*2.2);float p=smoothstep(0.,.018,de),rv=smoothstep(-.07,-.015,de)*(1.-p),so=smoothstep(.14,0.,de)*p;float k=step(.5,fract(u.x*1.6)),fi=smoothstep(.06,.03,length(vec2(fract(u.x*1.6+.25)-.5,(fract(y*1.6)-.5))));vec3 pa=c*(.62+.3*k)*(.8+.3*d);pa=mix(pa,c*1.5+.06,fi*.5);vec3 ye=vec3(.34,.31,.27)*(.6+.5*d);ye=mix(ye,vec3(.2,.13,.08),.55*smoothstep(.45,.75,n2(u*2.3+5.)));ye*=1.-.55*so;pa=mix(pa,vec3(.5,.43,.33)*(.7+.3*d),rv*.85);c=mix(pa,ye,p);c=mix(c,vec3(.1,.07,.04),.5*smoothstep(.6,.85,n2(u*vec2(4.,.45)))*smoothstep(.6,3.2,y));al=(1.-p)*1.6+d*.3;ro=.86;if(y<1.05){float t=abs(fract(u.x*1.9)-.5);float m=smoothstep(.45,.49,t);c=vec3(.17,.075,.045)*(.6+.6*n2(vec2(u.x*22.,y*2.)));c*=1.-.7*m;al=-m*2.;ro=.5;}if(abs(y-1.07)<.05){c=vec3(.22,.1,.06);al=2.;ro=.45;}c*=.55+.45*smoothstep(0.,.7,y);}
else if(ty<21.5){vec2 b=u/1.2;vec2 f=abs(fract(b)-.5);float m=smoothstep(.47,.488,max(f.x,f.y)),r=h2(floor(b)+s);c*=(.7+.25*r)*(.85+.2*n2(u*40.));float ma=smoothstep(.6,.78,f2(u*.55+3.));c=mix(c,vec3(.2,.12,.05),ma*.75);c=mix(c,vec3(.02),step(.93,h2(floor(b)+9.)));c=mix(c,vec3(.3),m);al=-n2(u*40.)*.6+m*2.;ro=.95;}
else if(ty>24.5){float fl=.5+.5*sin(u.x*300.);c*=.72+.3*n2(u*3.+s)+.07*n2(u*vec2(140.,60.));float hu=f2(u*1.7+s*5.);c=mix(c,c*vec3(.6,.52,.46),smoothstep(.46,.74,hu));c*=1.-.14*smoothstep(.03,.0,abs(hu-.56));al=n2(u*vec2(50.,9.))*.3+fl*.06;ro=.93;}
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
// ligero (móviles): una sola capa de ruido y sin relieve, que es lo que más pesa por punto de pantalla
export function materialEscena(U, nuevo = 0, ligero = false) {
  const PIEL = nuevo ? estrena(nuevo) : PATRON;
  const m = ligero ? new THREE.MeshLambertMaterial() : new THREE.MeshStandardMaterial({ roughness: 0.8 });
  const lam = !!U.uLC;
  m.customProgramCacheKey = () => 'escena' + nuevo + lam + ligero;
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
        `#include <common>\nvarying vec3 vT,vC,vW,vN;uniform float uT,uNieve,uMojado;vec3 gE;float gR,gM,gA;${ligero ? RUIDO.replace(/float f2\(vec2 p\)\{[^}]*\}/, 'float f2(vec2 p){return n2(p);}') : RUIDO}${lam ? LAMPARAS : ''}`,
      )
      .replace(
        '#include <map_fragment>',
        `{${PIEL}
float nv=uNieve*smoothstep(.55,.8,vN.y+.25*(d-.5))*step(.06,vW.y)*(ty>11.5&&ty<12.5||ty>17.5?0.:1.);c=mix(c,vec3(.78,.84,.95)*(.85+.2*d),nv);ro=mix(ro,.75,nv);al=mix(al,g*3.,nv);me*=1.-nv;ro=mix(ro,ro*.45,uMojado*(.4+.6*smoothstep(.3,.9,vN.y)));c*=1.-.22*uMojado;
diffuseColor.rgb=c;gE=em${lam ? '+c*(1.-me*.6)*lamparas(vW,normalize(vN))' : ''};gR=clamp(ro,.05,1.);gM=me;gA=al;}`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=gM;')
      .replace('#include <normal_fragment_maps>', ligero ? '' : RELIEVE('.018'))
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=gE;');
  };
  return m;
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
function adorna(P, x, y, z, w, h, d, A) {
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
        k = Math.abs(Math.round(x * 3 + z * 5 + i * 7 + s)) % 7,
        b = s * (e / 2 + 0.035);
      // cuatro carteles y, en los demás huecos, pared
      if (k > 3) continue;
      A?.carteles.push([lar ? x + a : x + b, y + 2.12, lar ? z + b : z + a, lar ? (s > 0 ? 0 : PI) : (s * PI) / 2, k]);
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
  fun: ['#c2412c', '#2c6fae', '#d59a2a', '#3c8d5a', '#5b4634'],
  cas: ['#d8362f', '#2f7fd0', '#e0a52a', '#3fa46a'],
};
// Pintura de las paredes y color de la luz de cada sala
// Juego: color que tinta las lámparas, cuánto tinta y cuánta luz queda
const LUZ = {
  reparto: ['#ff7a2a', 0.4, 0.62],
  careta: ['#ff6a4a', 0.36, 0.42],
  escondite: ['#8fb0ff', 0.6, 0.3],
  chatarra: ['#ff6a30', 0.35, 0.5],
  suelo: ['#ffb89a', 0.35, 0.55],
  carrera: ['#d8583c', 0.4, 0.38],
  corona: ['#ffb048', 0.5, 0.4],
  molinillo: ['#8fd0c0', 0.5, 0.6],
  muneca: ['#ffc0d0', 0.4, 0.42],
  oficina: ['#62e8a8', 0.4, 0.45],
  bolazo: ['#c8dcff', 0.6, 0.5],
};
// color, altura y fuerza de la luz que sube por el pozo
const FOSO = { suelo: ['#ff7038', 7.5, 40], molinillo: ['#7ad8c8', 21.5, 46] };
const ROJO = new THREE.Color('#ff1408'),
  TC = new THREE.Color();
export const SALA_C = {
  pizzeria: ['#a8763e', '#ffcf8a'],
  recreativos: ['#4a2f72', '#b98aff'],
  escenario: ['#7a2a30', '#ff9a6a'],
  barco: ['#2f6a78', '#7fe0e8'],
  munecos: ['#6a7a52', '#d2f0a0'],
  cumples: ['#a8567a', '#ffb0c8'],
  tubos: ['#3a6aa0', '#9fd0ff'],
  bolas: ['#3f8a86', '#a0fff0'],
  reformas: ['#7c7468', '#ffb45a'],
  cancha: ['#5c7a4a', '#f0ffd8'],
  cocina: ['#8c9a94', '#e8f4ff'],
  almacen: ['#7a6248', '#ffca80'],
  oficina: ['#4a5c6a', '#a8d0ff'],
  pasillo: ['#7c4a30', '#ffb45a'],
};
const CRUZ = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
];
// Muebles propios de las salas grandes; se dibujan centrados y mirando hacia +z, como los de las noches
const MUEBLE = {
  ...HACE,
  mesaL(P, w, d, h, R) {
    P.caja(0, h - 0.06, 0, w, 0.06, d, T.rayas, '#8f1a16', { k: R(), r: 0.02 });
    P.caja(0, 0.12, 0, w - 0.06, h - 0.18, d - 0.06, T.tela, '#7a1814', { r: 0 });
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const x = a * w * 0.24;
        P.cil(x, 0, b * (d / 2 + 0.42), 0.2, 0.46, T.metal, '#5a5e62', { r2: 0.05, n: 12 });
        P.cil(x, 0.46, b * (d / 2 + 0.42), 0.2, 0.07, T.goma, '#5a1614', { n: 18 });
        P.cil(x, h, b * d * 0.28, 0.15, 0.012, T.liso, '#d8d0bc', { n: 18 });
      }
  },
  hornoG(P, w, d, h) {
    P.caja(0, 0, 0, w, h, d, T.ladrillo, '#a14a30', { r: 0.03 });
    P.mete(new THREE.SphereGeometry(1.5, 24, 12, 0, PI * 2, 0, PI / 2), 0, h, 0, T.piedra, '#a8553a', { s: [1.35, 0.75, 0.85] });
    P.cil(0, 0.75, d / 2 + 0.03, 0.75, 0.12, T.luz, '#ff7a1e', { rx: PI / 2, ex: 2.6, n: 28 });
    P.toro(0, 0.8, d / 2 + 0.06, 0.82, 0.13, T.piedra, '#7a5a48');
    P.cil(0, h + 0.9, 0, 0.42, 9, T.chapa, '#4a4640', { n: 18 });
  },
  tarima(P, w, d, h) {
    P.caja(0, 0, 0, w, h, d, T.tablas, '#7a4b2c');
    P.caja(0, 0, d / 2 + 0.02, w, h * 0.8, 0.06, T.tela, '#7a1218', { r: 0 });
    const n = Math.round(w);
    for (let i = 0; i < n; i++)
      P.esf(-w / 2 + (i + 0.5) * (w / n), h, d / 2 + 0.06, 0.07, T.luz, ['#ffd76a', '#ff5a4a', '#ffb040'][i % 3], {
        ex: i % 5 === 3 ? 0.05 : 2.4,
        n: 8,
        n2: 6,
      });
  },
  columna(P, w, d, h) {
    P.caja(0, 0, 0, w, h + 1.4, d, T.ladrillo, '#a8763e', { r: 0, ex: 1 });
    P.caja(0, 0, 0, w + 0.14, 0.32, d + 0.14, T.tablas, '#2a1a12');
    P.caja(0, h - 0.5, 0, w + 0.3, 0.3, d + 0.3, T.tablas, '#2a1a12');
  },
  madera(P, w, d, h, R) {
    const s = R();
    P.caja(0, 0, 0, w, h, d, T.tablas, '#8a6038', { k: s, r: 0.04 });
    for (const a of [-1, 1]) {
      P.caja((a * w) / 2.25, 0.01, 0, 0.12, h, d + 0.06, T.tablas, '#5f3e20', { k: s, r: 0.02 });
      P.caja(0, a > 0 ? h - 0.14 : 0.02, 0, w + 0.06, 0.12, d + 0.07, T.tablas, '#5f3e20', { k: s, r: 0.02 });
    }
  },
  recres(P, w, d, h, R) {
    const n = Math.max(1, Math.round(w / 1.02)),
      [x, y, z, r] = [P.dx, P.dy, P.dz, P.ry];
    for (let i = 0; i < n; i++) {
      const a = -w / 2 + ((i + 0.5) * w) / n;
      P.en(x + a * cos(r), y, z - a * sin(r), r, () => HACE.recreativa(P, 0.86, d, h, R));
    }
  },
  aire(P, w, d, h, R) {
    const c = COL.fun[Math.floor(R() * 5)];
    for (const [a, b] of CRUZ) P.caja(a * (w / 2 - 0.25), 0, b * (d / 2 - 0.2), 0.16, h - 0.2, 0.16, T.metal, '#5a5e62');
    P.caja(0, h - 0.3, 0, w, 0.22, d, T.pintura, c, { r: 0.06 });
    P.caja(0, h - 0.09, 0, w - 0.24, 0.02, d - 0.24, T.luz, '#cfe8ff', { ex: 0.28, r: 0 });
    P.caja(0, h - 0.075, 0, 0.03, 0.01, d - 0.24, T.luz, '#ff3a2a', { ex: 0.8, r: 0 });
    for (const a of [-1, 1]) {
      P.caja(a * (w / 2 - 0.05), h - 0.08, 0, 0.1, 0.1, d, T.metal, '#9aa0a6');
      P.caja(0, h - 0.08, a * (d / 2 - 0.05), w, 0.1, 0.1, T.metal, '#9aa0a6');
      P.cil(a * w * 0.3, h - 0.06, a * 0.2, 0.08, 0.05, T.liso, '#c8281c', { n: 16 });
    }
  },
  caseta(P, w, d, h, R, c, L) {
    P.caja(0, 0, 0, w, h * 0.4, d, T.tablas, COL.cas[c % 4], { k: R() });
    for (const [a, b] of CRUZ) P.caja(a * (w / 2 - 0.1), 0, b * (d / 2 - 0.1), 0.18, h, 0.18, T.liso, '#d8c8a2');
    P.caja(0, h * 0.4, -d * 0.3, w * 0.94, h * 0.55, d * 0.3, T.tela, '#241c2c');
    // premios colgados: peluches a los que les faltan ojos
    for (let i = 0; i < 5; i++) {
      const x = -w / 2 + 0.6 + (i * (w - 1.2)) / 4,
        y = h * 0.62 + (i % 2) * 0.25,
        q = ['#8a5a34', '#6a7a9a', '#a86a7a'][i % 3];
      P.esf(x, y, 0, 0.17, T.felpa, q, { n: 12, n2: 8 });
      P.esf(x, y + 0.24, 0.02, 0.13, T.felpa, q, { n: 12, n2: 8 });
      for (const a of [-1, 1]) P.esf(x + a * 0.1, y + 0.35, 0, 0.05, T.felpa, q, { n: 8, n2: 6 });
      P.esf(x + 0.05, y + 0.26, 0.13, 0.025, T.luz, i % 2 ? '#ff3a20' : '#201010', { ex: 1.6, n: 6, n2: 5 });
    }
    P.caja(0, h - 0.12, 0, w + 0.2, 0.14, d + 0.2, T.rayas, COL.cas[c % 4]);
    P.caja(0, h - 0.42, d / 2 + 0.06, w + 0.1, 0.34, 0.05, T.rayas, COL.cas[c % 4], { r: 0 });
    for (let i = 0; i < 7; i++)
      P.esf(-w / 2 + 0.25 + (i * (w - 0.5)) / 6, h - 0.5, d / 2 + 0.12, 0.06, T.luz, i % 2 ? '#ffd76a' : '#ff6adf', {
        ex: i === 4 ? 0.1 : 2.6,
        n: 8,
        n2: 6,
      });
    void L;
  },
  telon(P, w, d, h) {
    const n = Math.round(w * 3);
    for (let i = 0; i < n; i++)
      P.cil(-w / 2 + ((i + 0.5) * w) / n, 0, sin(i * 1.9) * 0.05, w / n / 1.5, h, T.tela, i % 2 ? '#7a1016' : '#680c12', { n: 10 });
    P.caja(0, h, 0, w + 0.4, 0.12, 0.2, T.metal, '#3a3a3e');
    void d;
  },
  butacas(P, w, d, h, R) {
    const n = Math.round(w / 0.82);
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + ((i + 0.5) * w) / n;
      P.caja(x, 0.36, 0.06, 0.6, 0.14, d * 0.62, T.tela, '#6a1418', { r: 0.05, rx: R() < 0.2 ? -0.9 : 0 });
      P.caja(x, 0.4, -d / 2 + 0.12, 0.62, h - 0.4, 0.16, T.tela, '#7a181c', { r: 0.07, k: R() });
      P.caja(x - w / n / 2 + 0.03, 0, 0, 0.09, 0.62, d * 0.75, T.tablas, '#2c1a12', { r: 0.02 });
    }
    P.caja(w / 2 - 0.03, 0, 0, 0.09, 0.62, d * 0.75, T.tablas, '#2c1a12', { r: 0.02 });
  },
  mesaT(P, w, d, h, R) {
    // mesa de reparar: un muñeco a medio montar, con el pecho abierto
    P.caja(0, h - 0.06, 0, w, 0.06, d, T.metal, '#8a9094', { r: 0.01 });
    for (const [a, b] of CRUZ) P.cil(a * (w / 2 - 0.1), 0, b * (d / 2 - 0.1), 0.035, h - 0.06, T.metal, '#5a5e62', { n: 8 });
    P.caja(0, 0.25, 0, w - 0.1, 0.03, d - 0.1, T.chapa, '#5a5e60', { r: 0 });
    const q = ['#6a4a34', '#5a6a86', '#8a7a4a'][Math.floor(R() * 3)];
    P.esf(0, h + 0.24, 0.05, 0.34, T.felpa, q, { s: [1, 0.75, 1.35] });
    P.caja(0, h + 0.4, 0.05, 0.3, 0.12, 0.5, T.liso, '#140808');
    for (let i = 0; i < 5; i++) P.toro(sin(i * 2.3) * 0.08, h + 0.5, -0.1 + i * 0.09, 0.05, 0.012, T.metal, '#b0803a', { rx: i, n: 10 });
    P.esf(0, h + 0.26, -0.8, 0.3, T.felpa, q);
    for (const a of [-1, 1]) {
      P.esf(a * 0.22, h + 0.3, -1.06, 0.1, T.felpa, q, { n: 10, n2: 8 });
      P.esf(a * 0.11, h + 0.5, -0.72, 0.05, T.luz, a > 0 ? '#ff3a20' : '#180808', { ex: 1.6, n: 8, n2: 6 });
      P.cil(a * 0.42, h + 0.12, -0.2, 0.09, 0.6, T.felpa, q, { rx: PI / 2 - 0.2, n: 10 });
      P.cil(a * 0.2, h + 0.12, 0.55, 0.11, 0.7, T.felpa, q, { rx: PI / 2, n: 10 });
    }
  },
  jaula(P, w, d, h, R) {
    // jaula con los que no quedaron bien
    P.caja(0, 0, 0, w, 0.1, d, T.chapa, '#3a3c3e');
    P.caja(0, h - 0.1, 0, w, 0.1, d, T.chapa, '#3a3c3e');
    for (let i = 0; i <= 20; i++)
      for (const b of [-1, 1]) P.cil(-w / 2 + (i * w) / 20, 0.1, (b * d) / 2, 0.025, h - 0.2, T.metal, '#6a6e72', { n: 6 });
    for (let i = 1; i < 14; i++)
      for (const a of [-1, 1]) P.cil((a * w) / 2, 0.1, -d / 2 + (i * d) / 14, 0.025, h - 0.2, T.metal, '#6a6e72', { n: 6 });
    for (let i = 0; i < 5; i++) {
      const x = -w / 2 + 0.8 + i * 1.1,
        z = (R() - 0.5) * 2,
        q = ['#5a4030', '#4a5a70', '#7a6a3a'][i % 3],
        y = 0.1 + (i % 2) * 0.55;
      P.esf(x, y + 0.4, z, 0.36, T.felpa, q, { s: [1, 1.15, 0.9] });
      P.esf(x, y + 1.0, z + 0.06, 0.28, T.felpa, q);
      for (const a of [-1, 1]) {
        P.esf(x + a * 0.2, y + 1.24, z, 0.09, T.felpa, q, { n: 8, n2: 6 });
        P.esf(x + a * 0.1, y + 1.05, z + 0.3, 0.035, T.luz, '#ff3a20', { ex: i === 2 ? 3 : 0.9, n: 8, n2: 6 });
      }
    }
  },
  traje(P, w, d, h, R, c, L) {
    HACE.traje(P);
    void (w + d + h + c + L);
  },
  tabique(P, w, d, h, R, c) {
    P.caja(0, 0, 0, w, h, d, T.papel, ['#8a3a5a', '#3a6a8a', '#8a6a2a', '#4a7a4a'][c % 4], { r: 0, k: R() });
    P.caja(0, h - 0.02, 0, w + 0.08, 0.1, d + 0.08, T.tablas, '#3a2418', { r: 0.02 });
  },
  regalos(P, w, d, h, R) {
    let y = 0;
    for (let i = 0; i < 3; i++) {
      const s = w * (1 - i * 0.24),
        a = h / 3,
        c = COL.fun[Math.floor(R() * 5)],
        r = R();
      P.caja(0, y, 0, s, a, s, T.pintura, c, { ry: r, k: R() });
      P.caja(0, y + 0.005, 0, s + 0.02, a, 0.1, T.tela, '#e0d0a0', { ry: r, r: 0 });
      P.caja(0, y + 0.005, 0, 0.1, a, s + 0.02, T.tela, '#e0d0a0', { ry: r, r: 0 });
      y += a;
    }
  },
  colchon(P, w, d, h, R, c) {
    const l = Math.max(w, d),
      lar = w >= d,
      n = Math.round(l / 1.1);
    for (let i = 0; i < n; i++) {
      const a = -l / 2 + ((i + 0.5) * l) / n,
        q = ['#b83a30', '#2a5fa0', '#c8962a', '#3a8a56'][(c + (i >> 1)) % 4];
      for (const y of [0, h / 2])
        P.caja(lar ? a : 0, y, lar ? 0 : a, lar ? l / n : w, h / 2, lar ? d : l / n, T.pintura, q, { k: 0.15 + R() * 0.3, r: 0.13 });
    }
  },
  tabOfi(P, w, d, h) {
    P.caja(0, 0, 0, w, h, d, T.papel, '#3c4a40', { r: 0 });
    P.caja(0, h - 0.02, 0, w + 0.08, 0.1, d + 0.08, T.metal, '#3a3e40', { r: 0.02 });
  },
  ventana(P, w, d, h) {
    // cristal blindado: abajo chapa, arriba vidrio con marcos
    P.caja(0, 0, 0, w, 1.05, d, T.papel, '#3c4a40', { r: 0 });
    P.caja(0, h - 0.3, 0, w, 0.3, d, T.metal, '#3a3e40');
    for (let i = 0; i <= 6; i++) P.caja(-w / 2 + (i * w) / 6, 1, 0, 0.09, h - 1.2, d * 0.6, T.metal, '#3a3e40', { r: 0 });
    P.caja(0, 1.03, 0, w, 0.07, d + 0.16, T.metal, '#5a6064');
  },
  consola(P, w, d, h, R) {
    // mesa de control: seis pantallas con las cámaras
    P.caja(0, 0, -0.1, w, h - 0.06, d - 0.3, T.pintura, '#33393c', { k: 0.3 });
    P.caja(0, h - 0.06, 0, w, 0.08, d, T.metal, '#5a6064');
    for (let i = 0; i < 6; i++) {
      const x = -w / 2 + 0.5 + (i * (w - 1)) / 5,
        y = h + 0.06 + (i % 2) * 0.04;
      P.caja(x, y, -0.2, 0.74, 0.58, 0.42, T.pintura, '#22262a', { k: 0.2 + R() * 0.3, r: 0.04 });
      P.caja(x, y + 0.07, 0.02, 0.62, 0.44, 0.02, T.luz, ['#5affa0', '#6ad0ff', '#5affa0', '#ff5a3a'][i % 4], { ex: 0.4, r: 0 });
      for (let j = 0; j < 7; j++)
        P.caja(x + (R() - 0.5) * 0.4, y + 0.1 + R() * 0.3, 0.035, 0.05 + R() * 0.2, 0.03 + R() * 0.08, 0.005, T.luz, '#d8ffe8', {
          ex: 0.25 + R() * 0.5,
          r: 0,
        });
    }
    for (let i = 0; i < 14; i++)
      P.caja(-w / 2 + 0.4 + i * 0.35, h + 0.01, 0.38, 0.12, 0.04, 0.12, T.luz, i % 4 ? '#8a8a80' : '#ff3a20', {
        ex: i % 4 ? 0.12 : 1.4,
        r: 0,
      });
  },
  generador(P, w, d, h) {
    P.caja(0, 0.1, 0, w, h - 0.1, d, T.chapa, '#a8781e', { k: 0.4, r: 0.04 });
    for (let i = 0; i < 6; i++) P.caja(-w * 0.2, 0.4 + i * 0.13, d / 2 + 0.01, w * 0.45, 0.05, 0.03, T.liso, '#0c0c0c', { r: 0 });
    P.cil(w * 0.28, h * 0.55, d / 2 + 0.02, 0.24, 0.05, T.liso, '#d8d2c0', { rx: PI / 2, n: 24 });
    P.caja(w * 0.28, h * 0.55, d / 2 + 0.06, 0.02, 0.2, 0.02, T.luz, '#ff3a20', { ex: 1.2, r: 0, rz: 0.6 });
    P.cil(-w * 0.35, h, 0, 0.09, 1, T.metal, '#4a4e50', { n: 12 });
    for (const a of [0, 1, 2])
      P.esf(w * 0.18 + a * 0.12, h * 0.25, d / 2 + 0.02, 0.035, T.luz, ['#5aff8a', '#5aff8a', '#ff3a20'][a], { ex: 2.4, n: 8, n2: 6 });
  },
  servidor(P, w, d, h, R) {
    const n = 4;
    for (let i = 0; i < n; i++) {
      const z = -d / 2 + ((i + 0.5) * d) / n;
      P.caja(0, 0, z, w, h, d / n - 0.04, T.pintura, '#1e2226', { k: 0.2 + R() * 0.3, r: 0.02 });
      for (let j = 0; j < 9; j++)
        for (const s of [-1, 1]) {
          P.caja((s * w) / 2, 0.2 + j * 0.23, z, 0.02, 0.17, d / n - 0.16, T.metal, '#33393e', { r: 0 });
          if (R() < 0.7)
            P.caja(
              s * (w / 2 + 0.015),
              0.27 + j * 0.23,
              z + (R() - 0.5) * 0.6,
              0.01,
              0.025,
              0.05,
              T.luz,
              R() < 0.8 ? '#5aff9a' : '#ff3a20',
              { ex: 1.6, r: 0 },
            );
        }
    }
  },
  bordillo: (P, w, d, h) => P.caja(0, 0, 0, w, h, d, T.pintura, '#2a5a9a', { r: 0.12, k: 0.3 }),
  poste: (P, w, d, h) => P.caja(0, 0, 0, w, h, d, T.liso, '#e4e0d2', { r: 0.1 }),
  red(P, w, d, h) {
    const ho = w > d,
      e = Math.max(w, d);
    for (let i = 0; i <= 14; i++)
      P.caja(ho ? -e / 2 + (e * i) / 14 : 0, 0, ho ? 0 : -e / 2 + (e * i) / 14, 0.03, h, 0.03, T.liso, '#e9eef2', { r: 0 });
    for (let i = 0; i <= 6; i++) P.caja(0, (h * i) / 6, 0, ho ? e : 0.03, 0.03, ho ? 0.03 : e, T.liso, '#e9eef2', { r: 0 });
  },
  grada(P, w, d, h, R) {
    P.caja(0, 0, 0, w, h, d, T.tablas, '#6a4a30', { k: R() });
    const n = 9;
    for (let i = 0; i < n; i++) {
      const q = (i - 4) * (Math.max(w, d) / 9.6);
      P.caja(w > d ? q : 0, h, w > d ? 0 : q, 0.8, 0.1, 0.8, T.goma, i % 2 ? '#a82a24' : '#b8902a', { r: 0.04 });
    }
  },
  viga: (P, w, d, h) => P.caja(0, 0, 0, w, h, d, T.metal, '#b8582a', { r: 0.02 }),
  forjado(P, w, d, h) {
    P.caja(0, 0, 0, w, h, d, T.hormigon, '#77746e', { r: 0.02 });
    for (let i = 0; i < 4; i++) P.caja(0, -0.16, -d / 2 + 0.6 + (i * (d - 1.2)) / 3, w, 0.16, 0.14, T.metal, '#8a4a28', { r: 0 });
  },
  tablon: (P, w, d, h, R) => P.caja(0, h - 0.18, 0, w, 0.18, d, T.tablas, '#a8763e', { k: R() }),
  roca(P, w, d, h, R) {
    P.esf(0, h * 0.35, 0, w * 0.52, T.piedra, '#5c6a68', { ico: 2, k: R(), s: [1, (h / w) * 1.25, d / w] });
  },
  frio(P, w, d, h) {
    // cámara frigorífica
    P.caja(0, 0, 0, w, h, d, T.metal, '#a4aeb4', { r: 0.03 });
    for (let i = 0; i < 7; i++) P.caja(-w / 2 + 0.7 + (i * (w - 1.4)) / 6, 0.1, -d / 2, 0.05, h - 0.2, 0.05, T.metal, '#7a848a', { r: 0 });
    P.caja(0.4, 0.05, -d / 2 - 0.06, 2, 2.5, 0.14, T.metal, '#c4ccd0', { r: 0.04 });
    P.caja(1.1, 1.1, -d / 2 - 0.18, 0.08, 0.6, 0.12, T.metal, '#2c3034');
    P.caja(0.4, 2.62, -d / 2 - 0.08, 0.5, 0.18, 0.1, T.luz, '#6ac8ff', { ex: 1.8 });
    P.esf(0.1, 1.5, -d / 2 - 0.14, 0.16, T.liso, '#5a0a08', { s: [1, 1.3, 0.1] });
  },
  palet(P, w, d, h, R, c) {
    // estantería de almacén cargada; arriba se puede andar
    const l = Math.max(w, d),
      f = Math.min(w, d),
      lar = w >= d,
      b = (a, y, q, sw, sh, sd, t, col, k) => (lar ? P.caja(a, y, q, sw, sh, sd, t, col, k) : P.caja(q, y, a, sd, sh, sw, t, col, k));
    for (const a of [-1, 0, 1])
      for (const q of [-1, 1]) b(a * (l / 2 - 0.08), 0, q * (f / 2 - 0.06), 0.12, h, 0.12, T.metal, '#2f5a9a', { r: 0 });
    for (const y of [0.08, h / 2, h - 0.12]) {
      b(0, y, 0, l, 0.1, f, T.chapa, y > h - 0.2 ? '#8a7a5a' : '#b8622a', { r: 0 });
      if (y > h - 0.2) continue;
      for (let a = -l / 2 + 0.7; a < l / 2 - 0.4; a += 1.05) {
        const sh = h / 2 - 0.3 - R() * 0.3;
        if (R() < 0.14) {
          // entre las cajas, alguien mira
          b(a, y + 0.1, 0, 0.6, 0.6, 0.6, T.felpa, '#4a3426', { r: 0.2 });
          for (const q of [-1, 1])
            for (const e of [-0.12, 0.12]) b(a + e, y + 0.42, q * 0.32, 0.06, 0.06, 0.04, T.luz, '#ff3a20', { ex: 1.8, r: 0 });
        } else
          b(a, y + 0.1, 0, 0.92, sh, f - 0.3, T.carton, ['#8a6a44', '#7a5c3a', '#94744c', COL.fun[c % 5]][Math.floor(R() * 4)], {
            k: R(),
            r: 0.02,
          });
      }
    }
  },
  montacargas(P, w, d) {
    P.caja(0, 0.25, -d * 0.12, w * 0.8, 0.75, d * 0.6, T.pintura, '#c8921e', { r: 0.1 });
    P.caja(0, 1, -d * 0.32, w * 0.75, 0.3, 0.5, T.pintura, '#2a2c30', { r: 0.08 });
    for (const [a, b] of CRUZ) {
      P.cil(a * w * 0.42, 0.28, b * d * 0.24 - 0.2, 0.28, 0.22, T.goma, '#17171a', { rz: PI / 2, n: 18 });
      P.caja(a * w * 0.36, 0.9, b * 0.5 - 0.3, 0.07, 1.25, 0.07, T.metal, '#2a2c30', { r: 0 });
    }
    P.caja(0, 2.08, -0.3, w * 0.8, 0.07, 1.2, T.chapa, '#c8921e');
    for (const a of [-1, 1]) {
      P.caja(a * 0.32, 0.1, d * 0.26, 0.12, 2, 0.1, T.metal, '#3a3c40');
      P.caja(a * 0.32, 0.12, d * 0.45, 0.14, 0.05, 0.9, T.metal, '#8a8e92');
    }
  },
  barriles: (P, w) => HACE.barriles(P, w, w, 0.9),
  mesa: (P, w, d, h, R) => HACE.mesa(P, w, d, h, R),
  caldera: (P, w, d, h, R) => HACE.caldera(P, w, d, h, R),
};
// Lámparas que cuelgan sobre algunos muebles
const BRILLA = {
  hornoG: [0, 1.2, 2.2, '#ff8a2e', 26, 1],
  horno: [0, 1.1, 1.6, '#ff7a2a', 14, 1],
  caseta: [0, 1.9, 2.2, '#ffc56a', 11, 0],
  recres: [0, 1.5, 1.3, '#9a7aff', 11, 0],
  frio: [0.4, 2.2, -4.6, '#8ad0ff', 10, 0],
  caldera: [0, 1, 2.2, '#ff5a1e', 14, 1],
  consola: [0, 1.7, 1.2, '#7affb8', 14, 1],
};
// Cómo se construye cada obstáculo del plano
function pieza(P, o, R, L, A, M) {
  const { x, z, h, y, t, c } = o;
  if (t === 'muro') return muro(P, o, A, M);
  if (o.r) return cilindro(P, o, R, L);
  const q = Math.abs(Math.round(o.ry / (PI / 2))) % 2,
    w = q ? o.d : o.w,
    d = q ? o.w : o.d;
  P.en(x, y, z, o.ry, () => (MUEBLE[t] || MUEBLE.madera)(P, w, d, h, R, c, L));
  const b = BRILLA[t];
  if (b) {
    const [a, yy, e, col, i, f] = b;
    L.push({ x: x + a * cos(o.ry) + e * sin(o.ry), y: y + yy, z: z - a * sin(o.ry) + e * cos(o.ry), c: col, i, f });
  }
}
// Pared con zócalo de azulejo, carteles y, en los arcos, el marco y el nombre de la sala
function muro(P, o, A, M) {
  const { x, y, z, w, h, d, c } = o,
    s = M.zonas[c],
    [pin, luz] = SALA_C[s?.k || 'pasillo'],
    lar = w > d,
    l = lar ? w : d,
    pon = (a, b, yy, ww, hh, dd, t, col, e) =>
      lar ? P.caja(x + a, yy, z + b, ww, hh, dd, t, col, e) : P.caja(x + b, yy, z + a, dd, hh, ww, t, col, e);
  P.caja(x, y, z, w, h, d, T.ladrillo, pin, { r: 0, ex: 1, k: ((x * 7 + z * 3) % 10) / 10 });
  if (!y) {
    if (l > 1.4 && l < 60) adorna(P, x, 0, z, w, 3.2, d, A);
    pon(0, 0, 0, l + 0.02, 0.24, 0.62, T.tablas, '#2a1a12', { r: 0.02 });
    if (l > 60) for (let i = -60; i <= 60; i += 7.5) pon(i, 0, 0, 0.5, h, 0.8, T.tablas, '#33211a', { r: 0.03 });
    return;
  }
  // marco del hueco
  pon(0, 0, y - 0.1, l + 0.3, 0.2, 0.7, T.tablas, '#33211a', { r: 0.02 });
  for (const a of [-1, 1]) pon(a * (l / 2 + 0.06), 0, 0, 0.2, y, 0.7, T.tablas, '#33211a', { r: 0.02 });
  if (l < 5 || !s) return;
  // hacia dónde queda el pasillo
  const f = lar ? Math.sign(z - s.z) : Math.sign(x - s.x);
  for (const a of [-1, 1]) pon(a * (l / 2 + 0.28), f * 0.3, 0.3, 0.06, y - 0.2, 0.06, T.luz, luz, { ex: 1.5, r: 0 });
  pon(0, f * 0.3, y + 0.2, l + 0.6, 0.06, 0.06, T.luz, luz, { ex: 1.5, r: 0 });
  if (s.k !== 'pizzeria' || Math.abs(lar ? x : z) < 1)
    A.letreros.push({
      x: x + (lar ? 0 : f * 0.34),
      y: y + 1.15,
      z: z + (lar ? f * 0.34 : 0),
      ry: lar ? (f > 0 ? 0 : PI) : (f * PI) / 2,
      k: s.k,
      c: luz,
    });
}
function cilindro(P, o, R, L) {
  const { x, y, z, r, h, t, c } = o,
    s = R();
  switch (t) {
    case 'mesa':
      P.en(x, y, z, 0, () => HACE.mesa(P, r * 2, r * 2, h, R));
      break;
    case 'barriles':
      P.en(x, y, z, s * 6, () => HACE.barriles(P, 1.4, 1.4, h));
      break;
    case 'palo':
      P.cil(x, y, z, r * 0.8, h, T.tablas, '#6a4a2c', { n: 14, r2: r * 0.6 });
      P.cil(x, y + h - 1.3, z, 0.09, 6, T.tablas, '#6a4a2c', { rz: PI / 2, n: 10 });
      P.mete(new THREE.PlaneGeometry(5.4, 2.6, 12, 6).rotateX(0.12), x, y + h - 2.5, z + 0.1, T.tela, '#8a8070');
      P.mete(new THREE.PlaneGeometry(5.4, 2.6).rotateY(PI).rotateX(-0.12), x, y + h - 2.5, z + 0.08, T.tela, '#8a8070');
      break;
    case 'carrusel':
      P.cil(x, y, z, o.r, h, T.tablas, '#8a2a24', { n: 40 });
      P.mete(new THREE.ConeGeometry(o.r + 0.3, 1.5, 24), x, y + 5.6, z, T.rayas, '#2f6fb0');
      for (let i = 0; i < 24; i++)
        P.esf(
          x + sin((i / 24) * PI * 2) * (o.r + 0.2),
          y + 4.85,
          z + cos((i / 24) * PI * 2) * (o.r + 0.2),
          0.09,
          T.luz,
          i % 2 ? '#ffd76a' : '#ff5a8a',
          { ex: i % 7 === 3 ? 0.1 : 3, n: 8, n2: 6 },
        );
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * PI * 2;
        P.cil(x + sin(a) * 3.7, y + h, z + cos(a) * 3.7, 0.05, 4.3, T.metal, '#c8a23a', { n: 8 });
        P.en(x + sin(a) * 3.7, y + 1.4 + (i % 2) * 0.3, z + cos(a) * 3.7, a + PI / 2, () => {
          const q = ['#b8b0a0', '#6a9aa8', '#a87a88'][i % 3];
          P.esf(0, 0, 0, 0.42, T.pintura, q, { s: [0.7, 0.75, 1.25], k: 0.3 });
          P.cil(0, 0.1, 0.45, 0.17, 0.6, T.pintura, q, { rx: 0.5, r2: 0.13, k: 0.3 });
          P.esf(0, 0.72, 0.72, 0.2, T.pintura, q, { s: [0.75, 0.8, 1.4], k: 0.3 });
          for (const u of [-1, 1]) P.esf(u * 0.13, 0.78, 0.78, 0.035, T.luz, '#ff3a20', { ex: 1.8, n: 6, n2: 5 });
          P.caja(0, 0.28, 0, 0.5, 0.1, 0.5, T.tela, '#8a1814');
          for (const [u, v] of CRUZ) P.cil(u * 0.17, -0.75, v * 0.35, 0.06, 0.55, T.pintura, q, { rx: v * 0.35, n: 8 });
        });
      }
      L.push({ x, y: 3.6, z, c: '#ffcf7a', i: 24 });
      break;
    case 'mastil':
      P.cil(x, y, z, r, h, T.pintura, '#c8922a', { n: 20 });
      break;
    case 'fuente':
      P.cil(x, y, z, r, 0.55, T.piedra, '#a39f97', { n: 32, k: s });
      P.toro(x, y + 0.62, z, r - 0.2, 0.2, T.piedra, '#b8b4aa', { rx: PI / 2, n: 32 });
      P.cil(x, y + 0.5, z, r - 0.35, 0.1, T.liso, '#2a0504', { n: 28 });
      P.cil(x, y + 0.5, z, 0.32, 1.1, T.piedra, '#a39f97', { r2: 0.22 });
      P.cil(x, y + 1.5, z, 0.3, 0.2, T.piedra, '#a39f97', { r2: 0.85, n: 24 });
      P.mete(new THREE.CylinderGeometry(0.7, 0.7, 0.2, 3), x, y + 2.1, z, T.liso, '#c8962a', { rx: PI / 2, ry: 0.4 });
      L.push({ x, y: 1.8, z, c: '#ff3a2a', i: 9 });
      break;
    case 'estatua':
      P.cil(x, y, z, 0.7, 0.7, T.piedra, '#8a867e', { n: 8, k: s });
      P.esf(x, y + 1.25, z, 0.5, T.felpa, '#5a4030', { s: [0.9, 1.25, 0.8], k: s });
      P.esf(x, y + 2.1, z, 0.42, T.felpa, '#5a4030', { k: s });
      for (const a of [-1, 1]) {
        P.esf(x + a * 0.33, y + 2.45, z, 0.16, T.felpa, '#5a4030');
        P.esf(x + a * 0.15, y + 2.15, z + 0.37, 0.07, T.luz, '#ff3a20', { ex: 2.6, n: 8, n2: 6 });
      }
      break;
    case 'isla':
      P.cil(x, y - 0.3, z, r, h + 0.3, T.pintura, '#2f6fa8', { r2: r * 0.97, n: 28, k: 0.3 });
      break;
    case 'flota':
      P.cil(x, y + h - 0.16, z, r, 0.16, T.pintura, COL.cas[c % 4], { n: 24, k: 0.2 });
      P.toro(x, y + h - 0.08, z, r - 0.05, 0.12, T.pintura, '#d8d0c0', { rx: PI / 2, k: 0.2 });
      break;
    case 'tuberia':
      P.cil(x, y, z, r, h, T.chapa, '#7a7670', { n: 26, k: s });
      P.toro(x, y + h, z, r - 0.1, 0.12, T.metal, '#5a5650', { rx: PI / 2 });
      break;
    default:
      P.cil(x, y, z, r, h, T.hormigon, '#888');
  }
}
function adorno(P, o, R, L, A, M) {
  const { t, x, z, y, s, r } = o,
    k = R();
  if (t === 'lampara') {
    const col = SALA_C[M.zonas[s - 1]?.k || 'pasillo'][1],
      Y = 4.7;
    P.cil(x, Y, z, 0.018, y - Y, T.metal, '#1a1a1c', { n: 5 });
    P.mete(new THREE.ConeGeometry(0.46, 0.3, 18, 1, true), x, Y, z, T.pintura, '#2c3a34', { k: 0.4 });
    P.esf(x, Y - 0.1, z, 0.13, T.luz, col, { ex: 5, n: 12, n2: 8 });
    L.push({ x, y: Y - 0.35, z, c: col, i: 9, farola: 1 });
    return;
  }
  P.en(x, y, z, r, () => {
    switch (t) {
      case 'globos':
        ['#c83a44', '#c8a22e', '#3a86b8'].forEach((c, i) => {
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
      case 'tarta':
        P.cil(0, 0, 0, 0.42, 0.24, T.liso, '#d8c8ac', { n: 28 });
        P.cil(0, 0.24, 0, 0.28, 0.2, T.liso, '#c86a7a', { n: 26 });
        P.cil(0, 0.44, 0, 0.27, 0.02, T.liso, '#5a0c0a', { n: 26 });
        for (let i = 0; i < 6; i++) {
          P.cil(sin(i * 1.05) * 0.18, 0.44, cos(i * 1.05) * 0.18, 0.014, 0.14, T.rayas, '#c83a2a', { n: 6 });
          P.esf(sin(i * 1.05) * 0.18, 0.61, cos(i * 1.05) * 0.18, 0.025, T.luz, '#ffb040', { ex: 4, n: 6, n2: 5 });
        }
        L.push({ x, y: y + 1, z, c: '#ffa040', i: 12, f: 1 });
        break;
      case 'gorro':
        P.mete(new THREE.ConeGeometry(0.11, 0.28, 16), 0, 0.14, 0, T.rayas, ['#c83a2a', '#2a6aa8', '#c8a02a'][Math.floor(k * 3)], {
          rz: k < 0.3 ? 1.4 : 0,
        });
        break;
      case 'brazoMuneco':
        P.cil(0, 0.08, -0.2, 0.09, 0.6, T.felpa, '#6a4a34', { rx: PI / 2, n: 10 });
        P.esf(0, 0.1, 0.2, 0.13, T.felpa, '#6a4a34', { n: 10, s: [1, 0.7, 1.2] });
        for (let i = 0; i < 3; i++) P.cil(-0.07 + i * 0.07, 0.05, 0.3, 0.03, 0.14, T.felpa, '#5a3a28', { n: 6, rx: PI / 2 });
        P.cil(0, 0.1, -0.24, 0.05, 0.12, T.metal, '#8a8e92', { rx: PI / 2, n: 8 });
        break;
      case 'colgado': {
        // muñeco sin acabar que cuelga del techo por la espalda
        const q = ['#5a4030', '#4a566a', '#6a5a34', '#5a2c30'][Math.floor(k * 4)],
          b = -4.1 - k * 0.7; // el techo queda en 0
        P.cil(0, b + 1.1, 0, 0.02, -b - 1.1, T.metal, '#2a2a2c', { n: 5 });
        P.toro(0, b + 1.05, 0, 0.09, 0.025, T.metal, '#7a7e82', { n: 12 });
        P.esf(0, b + 0.1, 0, 0.36, T.felpa, q, { s: [0.95, 1.3, 0.8], k });
        P.esf(0.05, b + 0.72, 0.16, 0.3, T.felpa, q, { k });
        for (const a of [-1, 1]) {
          P.esf(0.05 + a * 0.22, b + 0.98, 0.1, 0.1, T.felpa, q, { n: 10, n2: 8 });
          P.esf(0.05 + a * 0.11, b + 0.72, 0.43, 0.04, T.luz, k > 0.6 ? '#ff3a20' : '#3a1008', { ex: k > 0.6 ? 2.4 : 0.3, n: 8, n2: 6 });
          P.cil(a * 0.38, b - 0.6, 0.02, 0.085, 0.85, T.felpa, q, { rz: a * -0.1, n: 10 });
          if (a > 0 || k > 0.4) P.cil(a * 0.16, b - 1.2, 0, 0.11, 0.95, T.felpa, q, { n: 10 });
          else for (let i = 0; i < 4; i++) P.cil(a * 0.16 + (i - 1.5) * 0.05, b - 0.75, 0, 0.012, 0.35, T.metal, '#a87a34', { n: 5 });
        }
        break;
      }
      case 'gancho':
        P.cil(0, -3.6, 0, 0.02, 3.6, T.metal, '#5a5e62', { n: 5 });
        P.toro(0, -3.72, 0, 0.14, 0.025, T.metal, '#9aa0a4', { arc: 4.4, n: 14 });
        if (k > 0.35) {
          P.esf(0, -4.5, 0, 0.34, T.liso, '#7a2420', { s: [0.8, 1.9, 0.55], k });
          P.esf(0.05, -4.3, 0.1, 0.24, T.liso, '#c8a890', { s: [0.8, 1.7, 0.5], k });
        }
        break;
      case 'cable':
        for (let i = 0; i < 4; i++)
          P.cil(
            i * 0.1 - 0.15,
            -1.6 - ((i * 7) % 4) * 0.5,
            sin(i) * 0.1,
            0.02,
            1.6 + ((i * 7) % 4) * 0.5,
            T.goma,
            i % 2 ? '#1a1a1c' : '#5a1a14',
            { n: 5 },
          );
        P.esf(0.05, -2.7, 0, 0.05, T.luz, '#ffd070', { ex: 3, n: 6, n2: 5 });
        break;
      case 'cercha':
        for (const a of [-0.2, 0.2]) P.cil(0, a, 0, 0.04, 24, T.metal, '#3a3d42', { rz: PI / 2, n: 8 });
        for (let i = 0; i < 7; i++) {
          const a = -10.5 + i * 3.5;
          P.cil(a, 0.2, 0, 0.03, 1.1, T.metal, '#3a3d42', { n: 6 });
          P.cil(a, -0.62, 0.1, 0.2, 0.42, T.pintura, '#1c1e22', { rx: 0.4, n: 16 });
          P.cil(a, -0.64, 0.12, 0.16, 0.05, T.luz, ['#ff4a3a', '#ffb040', '#5a8aff'][i % 3], { rx: 0.4, ex: i % 3 === 2 ? 0.2 : 3, n: 16 });
        }
        L.push({ x, y: y - 1.2, z, c: '#ff8a5a', i: 26 });
        break;
      case 'tubo':
        // tubo de toboganes por el que nadie debería asomarse
        P.cil(0, 0, 0, 0.75, 11, T.pintura, '#b87a1e', { rz: PI / 2, n: 24, ab: 1, k: 0.3 });
        for (let i = 0; i < 6; i++) P.toro(-5 + i * 2, 5.5, 0, 0.76, 0.06, T.pintura, '#a8302a', { ry: PI / 2, n: 24, k: 0.2 });
        for (const a of [-4, 0, 4]) P.cil(a, 6.2, 0, 0.03, 3.1 - 1.4, T.metal, '#5a5e62', { n: 6 });
        break;
      case 'rotulo':
        A.rotulos.push([x, y, z, r]);
        break;
    }
  });
}
// --- suelo ---
// --- suelo: cada sala el suyo y moqueta en los pasillos ---
const SUELO_F = `
{vec2 p=vW.xz;float g=f2(p*.13),d=f2(p*3.1),e=n2(p*15.);vec3 c;float ro=.95,al=0.;
vec2 zi=floor(p/${PASO}.+.5);vec2 q=p-zi*${PASO}.;int id=int(zi.x+1.)*3+int(zi.y+1.);float zo=id>=0&&id<9?uZ[id]:0.;
float md=max(abs(q.x),abs(q.y)),de=step(md,19.);
float mu=smoothstep(.35,.75,f2(p*.55+4.));
// pasillos: moqueta con lunas y cenefa
vec2 l=fract(p/2.2+vec2(.5*mod(floor(p.y/2.2),2.),0.))-.5;float lu=smoothstep(.17,.15,length(l))*smoothstep(.13,.15,length(l-vec2(.07,.04)));
c=mix(vec3(.17,.03,.045),vec3(.5,.33,.1),lu*.7);float cd=md-19.;float ce=smoothstep(.06,.03,abs(cd-.75))+smoothstep(.06,.03,abs(cd-.55));c=mix(c,vec3(.52,.36,.12),min(ce,1.)*.8*step(0.,cd));c*=.55+.5*e+.25*d;al=e*1.4;
if(de>.5){
if(zo>.5&&zo<1.5){vec2 k=floor(p/1.3),f=abs(fract(p/1.3)-.5);c=mix(vec3(.5,.46,.38),vec3(.32,.04,.035),mod(k.x+k.y,2.))*(.72+.35*h2(k));float ju=smoothstep(.47,.49,max(f.x,f.y));c*=1.-.6*ju;al=-ju*2.;ro=.3+.4*g;}   // ajedrez
else if(zo<2.5){vec2 k=floor(p/1.6),f=fract(p/1.6)-.5;float h=h2(k);vec2 u=f+vec2(h-.5,h2(k+7.)-.5)*.5;float fo=h<.33?abs(length(u)-.2):h<.66?abs(max(abs(u.x),abs(u.y))-.17):abs(u.y-.12*sin(u.x*22.));float us=smoothstep(.42,.62,f2(p*.3+7.));float li=smoothstep(.045,.02,fo)*step(length(u),.36)*mix(.13,.8,us)*(.45+.55*d);c=vec3(.022,.016,.045)+li*(h2(k+3.)<.5?vec3(.55,.08,.42):vec3(.08,.36,.5));c*=.6+.7*e;c=mix(c,vec3(.05,.012,.01),mu*.6);al=e*1.4;gE=c*li*.3*us;}  // moqueta de recreativos
else if(zo<3.5){c=vec3(.21,.205,.195)*(.6+.7*d);float r=smoothstep(.03,.0,abs(n2(p*.8)-.5)-.004);c*=1.-.5*r;float b=smoothstep(.1,.05,abs(md-17.6));float ra=step(.5,fract((p.x+p.y)*.7));c=mix(c,mix(vec3(.04),vec3(.6,.42,.06),ra),b*.8);al=d*.7-r*2.;ro=.8;}  // cemento
else if(zo<4.5){vec2 k=p*2.2,f=abs(fract(k)-.5);float ju=smoothstep(.44,.48,max(f.x,f.y));c=vec3(.42,.43,.41)*(.75+.3*h2(floor(k)));c=mix(c,vec3(.07,.06,.05),ju);c*=1.-.45*mu;al=-ju*2.2;ro=mix(.22,.7,mu);}  // cocina
else if(zo<5.5){vec2 k=vec2(p.x*1.1,p.y*.12+.5*h2(vec2(floor(p.x*1.1),3.)));float f=smoothstep(.46,.49,abs(fract(k.x)-.5));c=vec3(.36,.2,.09)*(.6+.5*h2(floor(k))+.2*n2(p*vec2(20.,1.5)));c*=1.-.6*f;float gi=uG.x;vec2 b=gi>.5?abs(q.yx):abs(q);float ln=smoothstep(.09,.05,abs(b.x-16.4))*step(b.y,11.6)+smoothstep(.09,.05,abs(b.y-11.4))*step(b.x,16.6)+smoothstep(.09,.05,b.x)*step(b.y,11.4)+smoothstep(.09,.05,abs(length(q)-3.4));c=mix(c,vec3(.85,.8,.66),min(ln,1.)*.8);al=-f;ro=.28+.3*mu;}  // parqué
else if(zo<7.5){vec2 k=vec2(p.y*2.4,p.x*.22+.5*h2(vec2(floor(p.y*2.4),5.)));float f=smoothstep(.44,.49,abs(fract(k.x)-.5));c=(zo<6.5?vec3(.24,.12,.07):vec3(.13,.2,.21))*(.55+.6*h2(floor(k))+.35*n2(p.yx*vec2(28.,1.6)));c*=1.-.7*f;al=-f*2.;ro=.6;}  // tablas
else if(zo<8.5){vec2 k=floor(p*2.),f=fract(p*2.)-.5;float h=h2(k);c=vec3(.13,.05,.13);if(h>.55){float z=smoothstep(.2,.14,length(f+vec2(h2(k+2.)-.5,h2(k+5.)-.5)*.5));c=mix(c,h<.7?vec3(.6,.2,.1):h<.85?vec3(.1,.35,.5):vec3(.6,.48,.1),z*.8);}c*=.6+.6*e;al=e*1.3;}  // confeti
else if(zo<9.5){vec2 k=floor(p/1.5),f=abs(fract(p/1.5+.03*sin(p.yx*9.))-.5);float h=h2(k+2.);c=h<.25?vec3(.27,.06,.05):h<.5?vec3(.06,.12,.22):h<.75?vec3(.27,.2,.06):vec3(.07,.17,.1);c=mix(c,vec3(.06,.05,.04),mu*.55);c*=.55+.35*d+.2*e;float ju=smoothstep(.47,.49,max(f.x,f.y));c*=1.-.7*ju;al=-ju*2.;ro=.75;}  // goma de colores
else{vec2 k=p*1.25,f=abs(fract(k)-.5);float ju=smoothstep(.46,.485,max(f.x,f.y));c=vec3(.25,.29,.22)*(.6+.55*h2(floor(k)));c=mix(c,vec3(.05),ju);c*=1.-.5*mu;al=-ju*2.;ro=.4+.4*mu;}
}
c*=1.-.35*smoothstep(.5,.8,g+.25*d);
float bo=min(abs(md-19.),abs(max(abs(p.x),abs(p.y))-${LADO}.));c*=.5+.5*smoothstep(0.,1.3,bo);
c=mix(c,vec3(.62,.72,.86)*(.7+.3*g),uNieve*smoothstep(.35,.6,d+g*.4));ro=mix(ro,.5,uNieve);
float ch=smoothstep(.56,.64,f2(p*.33+11.))*uMojado*(1.-uNieve);ro=mix(ro,.05,ch);c=mix(c,c*.4,ch);al*=1.-ch;al+=ch*sin(length(fract(p*.8)-.5)*40.-uT*9.)*.05*uLl;
if(uLim.z>0.){float r=length(p-uLim.xy);float b=smoothstep(.5,0.,abs(r-uLim.z));gE+=vec3(1.,.3,.12)*b*(1.4+sin(uT*4.)*.4);c*=1.-.35*step(uLim.z,r);}
gE+=c*lamparas(vec3(p.x,0.,p.y),vec3(0.,1.,0.));
diffuseColor.rgb=c;gR=ro;gM=0.;gA=al;}`;
const ZID = {
  pizzeria: 1,
  recreativos: 2,
  almacen: 3,
  reformas: 3,
  cocina: 4,
  cancha: 5,
  escenario: 6,
  barco: 7,
  cumples: 8,
  tubos: 9,
  bolas: 9,
  munecos: 10,
  oficina: 10,
};

const canvas = (w, h, f) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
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
      uV: { value: M.tema === 'goteras' ? 3 : 1.2 },
      uNieve: { value: te.nieve || 0 }, // dentro del local no nieva
      uMojado: { value: te.mojado },
      uLim: { value: new THREE.Vector3() },
      uLl: { value: M.tema === 'goteras' ? 1 : 0 },
      uLu: { value: 1 },
      uLC: { value: this.colores(M) },
      uCz: { value: new THREE.Vector3() },
      uMa: { value: Array.from({ length: 4 }, () => new THREE.Vector3(0, 0, 0)) },
    };
    s.fog = new THREE.FogExp2(te.niebla, te.fd);
    s.background = new THREE.Color(te.niebla).multiplyScalar(0.4);
    this.cielo(r);
    const hemi = new THREE.HemisphereLight(te.hemi[0], te.hemi[1], te.hemi[2] * PENUMBRA);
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
      A = (this.A = { rotulos: [], letreros: [], carteles: [] }),
      Z = {};
    const zona = (x, z) =>
      (Z[`${Math.round(Math.max(-1.4, Math.min(1.4, x / PASO)))},${Math.round(Math.max(-1.4, Math.min(1.4, z / PASO)))}`] ||= new Piezas());
    for (const o of [...M.cajas, ...M.cils]) pieza(zona(o.x, o.z), o, R, L, A, M);
    for (const o of M.deco) adorno(zona(o.x, o.z), o, R, L, A, M);
    for (const m of M.muelles) {
      const P = zona(m.x, m.z);
      P.cil(m.x, m.y, m.z, 1.25, 0.16, T.goma, '#26262c', { n: 28 });
      P.toro(m.x, m.y + 0.17, m.z, 1.12, 0.1, T.luz, '#7dff5a', { rx: PI / 2, ex: 2.6 });
      P.cil(m.x, m.y + 0.14, m.z, 0.95, 0.06, T.rayas, '#3fae2a', { n: 24 });
    }
    for (const b of M.buzones) {
      if (b.k === 'pizzeria') continue;
      // cuadro eléctrico en un pie: lo que se avería en el turno de oficina
      const P = zona(b.x, b.z);
      P.cil(b.x + 0.8, b.y, b.z, 0.06, 0.9, T.metal, '#3a3d44', { n: 8 });
      P.caja(b.x + 0.8, b.y + 0.85, b.z, 0.26, 0.72, 0.56, T.pintura, '#8a7a2a', { k: 0.4, r: 0.03 });
      P.esf(b.x + 0.65, b.y + 1.42, b.z, 0.05, T.luz, '#5aff8a', { ex: 1.6, n: 8, n2: 6 });
    }
    for (const P of Object.values(Z)) {
      const m = P.malla(mat);
      if (m) s.add(m);
    }
    if (esNavidad()) {
      const P = new Piezas();
      decoraSalas(P, M.zonas, MURO, ALTO_S, ALTO_P, seededRng(M.seed + 24));
      const m = P.malla(mat);
      m.castShadow = false;
      s.add(m);
    }
    this.techos(M, mat, R);
    this.persianas(M, mat);
    if (A.letreros.length) this.letreros(A.letreros);
    this.suelo(M, te, r);
    if (M.agua.length) this.agua(M);
    if (A.rotulos.length) this.rotulo(A.rotulos);
    // halos de las luces, en un solo dibujo
    const g = new THREE.BufferGeometry(),
      F = L.filter((l) => l.farola).filter((l) => !(l.rota = rotaL(l.x, l.z))); // una de cada cinco está rota
    g.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        F.flatMap((l) => [l.x, l.y + 0.15, l.z]),
        3,
      ),
    );
    g.setAttribute(
      'color',
      new THREE.Float32BufferAttribute(
        F.flatMap((l) => new THREE.Color(l.c).toArray()),
        3,
      ),
    );
    this.halos = new THREE.Points(
      g,
      new THREE.PointsMaterial({
        map: halo,
        vertexColors: true,
        size: 1.5,
        transparent: true,
        opacity: 0.4,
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
    // luz de foso: sube desde abajo en los juegos de altura
    this.foso = new THREE.PointLight('#ff3010', 0, 34, 1.1);
    s.add(this.foso);
    this.manchas(M, R);
    const ca = carteles(A.carteles);
    if (ca) s.add(ca);
    // la linterna de quien juega
    const li = (this.linterna = new THREE.SpotLight('#ffe9c4', 0, 40, 0.46, 0.65, 0.6));
    s.add(li, li.target);
    this.ap = 0;
    this.lc0 = this.U.uLC.value.map((c) => c.clone());
    this.osc = 1;
    this.alerta = 0;
    this.clima(M.tema);
  }
  // Cada juego tinta el local a su manera; con el peligro encima las lámparas laten en rojo
  tinta(m, dt) {
    const [c, k, o] = LUZ[m] || ['#ffffff', 0, 0.85],
      v = Math.min(1, dt * 1.6),
      r = this.alerta * (0.55 + 0.45 * sin(this.t * 7));
    (this.tin ||= new THREE.Color('#ffffff')).lerp(TC.set(c), v);
    this.tik = (this.tik || 0) + (k - (this.tik || 0)) * v;
    this.osc += (o - this.osc) * v;
    this.rojo = r;
    const F = FOSO[m];
    if (F) (this.foso.color.set(F[0]), this.foso.position.set(0, F[1], 0));
    this.foso.intensity += ((F ? F[2] * (0.82 + 0.18 * sin(this.t * 5.3) * sin(this.t * 2.1)) : 0) - this.foso.intensity) * v;
    this.U.uLC.value.forEach((q, i) =>
      q
        .copy(this.lc0[i])
        .lerp(this.tin, this.tik)
        .lerp(ROJO, r * 0.6),
    );
  }
  // color de las lámparas de cada sala, teñido por cómo está el local esta noche
  colores(M) {
    const C = Array.from({ length: 10 }, () => new THREE.Color(SALA_C.pasillo[1])),
      t = { alarma: ['#ff6a48', 0.4], neon: ['#b060ff', 0.5], frio: ['#a8c8ff', 0.45], humo: ['#c0e0a0', 0.35] }[M.tema];
    for (const q of M.zonas) C[(q.x / PASO + 1) * 3 + (q.z / PASO + 1)].set(SALA_C[q.k][1]);
    if (t) for (const c of C) c.lerp(new THREE.Color(t[0]), t[1]);
    return C;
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
          so: { value: 0 },
        },
        vertexShader:
          'varying vec3 v;void main(){v=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
        fragmentShader: `varying vec3 v;uniform vec3 a,b,c,d,sc;uniform float e,uT,ra,so,os;${RUIDO}
void main(){vec3 n=normalize(v);float h=max(n.y,0.);vec3 k=mix(c,b,smoothstep(0.,.22,h));k=mix(k,a,smoothstep(.16,.75,h));
vec2 p=n.xz/(n.y+.22);float cl=f2(p*1.3+uT*.008),c2=f2(p*3.1-uT*.012+4.);float nu=smoothstep(.45,.8,cl*.72+c2*.33)*smoothstep(.02,.2,n.y);k=mix(k,mix(b*.8,c*1.15,c2),nu*.75);
vec3 q=n*190.;vec3 i=floor(q);float s=h2(i.xy+i.z*7.3);k+=vec3(.9,.95,1.)*step(.9975,s)*smoothstep(.55,.1,length(fract(q)-.5))*e*(1.-nu)*(1.2+sin(uT*3.+s*900.))*1.4;
k+=vec3(.7,.8,1.)*ra*(.4+nu);gl_FragColor=vec4(k*os,1.);}`,
      });
    const o = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 20), m);
    o.frustumCulled = false;
    o.renderOrder = -5;
    const p = new THREE.PMREMGenerator(r),
      sc = new THREE.Scene();
    sc.add(o);
    this.env = p.fromScene(sc, 0.02, 0.1, 200);
    p.dispose();
    this.s.environment = this.env.texture;
    this.s.environmentIntensity = 0.55;
    o.geometry.dispose();
    m.dispose();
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
      });
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vW;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>\nvarying vec3 vW;uniform float uT,uNieve,uMojado,uLl,uZ[9];uniform vec2 uG;uniform vec3 uLim;vec3 gE=vec3(0.);float gR,gM,gA;${RUIDO}${LAMPARAS}`,
        )
        .replace('#include <map_fragment>', SUELO_F)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=gM;')
        .replace('#include <normal_fragment_maps>', RELIEVE('.012'))
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=gE;');
    };
    const g = new THREE.PlaneGeometry(LADO * 2 + 2, LADO * 2 + 2);
    g.rotateX(-PI / 2);
    const o = new THREE.Mesh(g, m);
    o.receiveShadow = true;
    this.s.add(o);
  }
  // piscina de bolas: un solo plano con miles de bolas dibujadas, que se mueven donde pisa la gente
  agua(M) {
    const m = new THREE.MeshStandardMaterial({ roughness: 0.32 });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.U);
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vW;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>\nvarying vec3 vW;uniform float uT;uniform vec4 uP[4];float bA;vec3 bN,bC;${RUIDO}
void bolas(vec2 p){float b=9.;bN=vec3(0.,1.,0.);bC=vec3(.02);bA=0.;for(int k=0;k<2;k++){vec2 q=p*3.1+float(k)*vec2(.5,.62);q.x+=.5*mod(floor(q.y),2.);vec2 i=floor(q);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=i+vec2(x,y);vec2 o=vec2(h2(c+float(k)*17.),h2(c+31.))-.5;vec2 d=q-c-.5-o*.4;float r=length(d)/.62;if(r<1.){float z=sqrt(1.-r*r)*.62+h2(c+9.+float(k)*5.)*.45-float(k)*.12;if(z>bA){bA=z;bN=normalize(vec3(d.x/.62,sqrt(1.-r*r)+.12,d.y/.62));float h=h2(c+3.+float(k)*11.);bC=h<.25?vec3(.55,.05,.04):h<.5?vec3(.04,.16,.5):h<.72?vec3(.6,.4,.04):h<.94?vec3(.05,.38,.14):vec3(.5,.45,.4);bC*=.35+.75*z;}}}}}`,
        )
        .replace(
          '#include <map_fragment>',
          `vec2 pp=vW.xz;float hu=0.;for(int i=0;i<4;i++){vec2 e=pp-uP[i].xy;float l=length(e);float w=uP[i].z*exp(-l*l*.55);pp+=e/max(l,.01)*w*.28;hu+=w;}bolas(pp);diffuseColor.rgb=bC*(1.-.55*min(hu,1.));`,
        )
        .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(bN,0.)).xyz);');
    };
    this.U.uP ||= { value: Array.from({ length: 4 }, () => new THREE.Vector4()) };
    for (const a of M.agua) {
      const o = new THREE.Mesh(new THREE.CircleGeometry(a.r + 0.1, 48).rotateX(-PI / 2), m);
      o.position.set(a.x, 0.02, a.z);
      o.receiveShadow = true;
      this.s.add(o);
      const b = new Piezas(),
        n = 36;
      for (let i = 0; i < n; i++) {
        const u = (i / n) * PI * 2;
        b.mete(
          new THREE.CylinderGeometry(0.24, 0.24, (a.r * 2 * PI) / n + 0.05, 12),
          a.x + sin(u) * (a.r + 0.2),
          0.16,
          a.z + cos(u) * (a.r + 0.2),
          T.pintura,
          COL.cas[i % 4],
          {
            rz: PI / 2,
            ry: u,
            k: 0.2,
          },
        );
      }
      this.s.add(b.malla(this.mat));
    }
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
      const o = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 1.8), this.rot);
      o.position.set(x, y, z);
      o.rotation.y = r;
      this.s.add(o);
    }
  }
  // Techo bajo en salas y pasillos, y el pozo encima del salón. No dan sombra: la luz cenital los atraviesa
  techos(M, mat, R) {
    const P = new Piezas(),
      L = LADO + 0.5,
      a = (L + MURO) / 2,
      w = L - MURO,
      y = ALTO_S,
      pl = '#8a8478';
    for (const s of [-1, 1]) {
      P.caja(0, y, s * a, L * 2, 0.3, w, T.placa, pl, { r: 0 });
      P.caja(s * a, y, 0, w, 0.3, MURO * 2, T.placa, pl, { r: 0 });
    }
    // vigas y tuberías por los pasillos
    for (const v of [-24.2, -19.9, 19.9, 24.2])
      for (const f of [0, 1]) {
        const g = v % 2 > 0 ? 0.16 : 0.11;
        P.cil(f ? v : 0, y - 0.35, f ? 0 : v, g, L * 2, T.metal, f ? '#5a4030' : '#4a5054', { [f ? 'rx' : 'rz']: PI / 2, n: 10 });
      }
    for (const z of M.zonas) {
      if (z.k === 'pizzeria') continue;
      for (const u of [-12.7, 0, 12.7]) P.caja(z.x, y - 0.32, z.z + u, MURO * 2, 0.32, 0.4, T.tablas, '#2c1c14', { r: 0 });
      P.caja(z.x + 5, y - 0.75, z.z, 0.75, 0.5, MURO * 2, T.chapa, '#5a5e60', { r: 0 });
    }
    // el pozo: ladrillo viejo, pasarelas, ventanucos y cadenas
    const H = ALTO_P - y;
    for (const s of [-1, 1]) {
      P.caja(0, y, s * (MURO + 0.15), MURO * 2 + 0.6, H, 0.4, T.ladrillo, '#5a4236', { r: 0 });
      P.caja(s * (MURO + 0.15), y, 0, 0.4, H, MURO * 2 + 0.6, T.ladrillo, '#5a4236', { r: 0 });
      for (const h of [y + 0.1, y + 7, y + 14]) {
        P.caja(0, h, s * (MURO - 0.5), MURO * 2, 0.18, 1, T.chapa, '#4a4c4e', { r: 0 });
        P.caja(s * (MURO - 0.5), h, 0, 1, 0.18, MURO * 2, T.chapa, '#4a4c4e', { r: 0 });
        for (const q of [0.5, 1]) {
          P.cil(0, h + q + 0.1, s * (MURO - 1), 0.03, MURO * 2 - 2, T.metal, '#7a7e82', { rz: PI / 2, n: 6 });
          P.cil(s * (MURO - 1), h + q + 0.1, 0, 0.03, MURO * 2 - 2, T.metal, '#7a7e82', { rx: PI / 2, n: 6 });
        }
      }
      for (let i = 0; i < 5; i++)
        for (const h of [y + 3, y + 10]) {
          const q = -14 + i * 7,
            on = R();
          for (const f of [0, 1]) {
            // ventanuco con marco, barrotes y, a veces, luz y alguien de pie detrás
            const b = on > 0.8,
              pon = (u, v, k, an, al, fo, t, c, o = {}) =>
                P.caja(f ? s * (MURO - k) : q + u, h + v, f ? q + u : s * (MURO - k), f ? fo : an, al, f ? an : fo, t, c, { r: 0, ...o });
            pon(0, 0, 0.02, 1.5, 2.1, 0.06, T.luz, b ? '#7a4418' : '#06080a', { ex: b ? 0.45 : 0.1 });
            for (const e of [-1, 1]) pon(e * 0.82, -0.12, 0.08, 0.16, 2.34, 0.2, T.tablas, '#2e1e14');
            pon(0, -0.14, 0.12, 1.9, 0.14, 0.34, T.piedra, '#5a5048');
            pon(0, 2.08, 0.08, 1.8, 0.16, 0.2, T.tablas, '#2e1e14');
            for (const e of [-0.36, 0, 0.36]) pon(e, 0, 0.1, 0.045, 2.1, 0.05, T.metal, '#1a1614');
            pon(0, 1.05, 0.1, 1.5, 0.05, 0.05, T.metal, '#1a1614');
            if (b) {
              pon(0.1, 0, 0.055, 0.62, 1.15, 0.02, T.vacio, '#000');
              pon(0.1, 1.15, 0.055, 0.4, 0.42, 0.02, T.vacio, '#000');
              for (const e of [-1, 1]) pon(0.1 + e * 0.15, 1.55, 0.055, 0.09, 0.2, 0.02, T.vacio, '#000');
            }
          }
          if (on < 0.16)
            for (const e of [-0.14, 0.14]) P.esf(q + e, h + 1.3, s * (MURO - 0.14), 0.05, T.luz, '#ff3a20', { ex: 3, n: 8, n2: 6 }); // alguien mira
        }
      // el público: muñecos viejos apoyados en la barandilla de las pasarelas, unos con los ojos encendidos
      for (const h of [y + 0.28, y + 7.18])
        for (let i = 0; i < 5; i++)
          for (const f of [0, 1]) {
            const q = -13.5 + i * 6.6 + R() * 2.4,
              c = ['#3a2a1c', '#2c2a34', '#3c1c18', '#2a3230'][Math.floor(R() * 4)],
              w = s * (MURO - 0.72),
              cae = (R() - 0.5) * 0.5,
              pon = (u, v, k, r, t, col, o) => P.esf(f ? w - s * k : q + u, h + v, f ? q + u : w - s * k, r, t, col, o);
            pon(0, 0.62, 0, 0.34, T.felpa, c, { s: [0.9, 1.5, 0.9], k: R(), n: 12, n2: 9 });
            pon(cae * 0.5, 1.34, 0.12, 0.27, T.felpa, c, { k: R(), n: 14, n2: 10 });
            for (const e of [-1, 1]) {
              pon(cae * 0.5 + e * 0.2, 1.58, 0.1, 0.1, T.felpa, c, { s: [1, R() > 0.5 ? 1 : 2.6, 0.7], n: 8, n2: 6 });
              pon(e * 0.36, 0.86, 0.22, 0.09, T.felpa, c, { s: [1, 2.6, 1], n: 8, n2: 6 });
              pon(cae * 0.5 + e * 0.1, 1.39, 0.345, 0.045, i % 3 ? T.vacio : T.luz, i % 3 ? '#000' : '#ff7a3a', {
                ex: i % 3 ? 0 : 1.7,
                n: 8,
                n2: 6,
              });
            }
          }
    }
    for (const u of [-9, 0, 9]) {
      P.caja(u, ALTO_P - 1.6, 0, 0.5, 0.9, MURO * 2, T.metal, '#5a3a28', { r: 0 });
      P.caja(0, ALTO_P - 2.4, u, MURO * 2, 0.7, 0.4, T.metal, '#5a3a28', { r: 0 });
    }
    P.caja(0, ALTO_P, 0, MURO * 2 + 1, 0.3, MURO * 2 + 1, T.hormigon, '#3a3836', { r: 0 });
    for (let i = 0; i < 10; i++) P.cil((R() - 0.5) * 32, ALTO_P - 12 + R() * 6, (R() - 0.5) * 32, 0.035, 12, T.metal, '#4a4a4c', { n: 5 });
    const m = P.malla(mat);
    m.castShadow = false;
    this.s.add(m);
  }
  // Una por puerta; se ven solo mientras están echadas
  persianas(M, mat) {
    this.per = [...M.huecos, ...M.puertas].map((q) => {
      const P = new Piezas(),
        lar = q.w > q.d,
        l = lar ? q.w : q.d,
        ofi = q.t === 'puerta';
      const n = Math.ceil(q.h / 0.3);
      P.caja(0, 0, 0, lar ? l : 0.1, q.h, lar ? 0.1 : l, T.pintura, ofi ? '#4a5258' : '#3c3a36', { r: 0, k: 0.3 });
      for (let i = 0; i < n; i++)
        P.caja(0, i * 0.3, 0, lar ? l : 0.17, 0.17, lar ? 0.17 : l, T.liso, ofi ? '#6a7278' : '#6e6a60', { r: 0 });
      for (let i = 0; i < Math.round(l * 2); i++)
        P.caja(
          lar ? -l / 2 + 0.25 + i / 2 : 0,
          0.02,
          lar ? 0 : -l / 2 + 0.25 + i / 2,
          lar ? 0.25 : 0.19,
          0.17,
          lar ? 0.19 : 0.25,
          T.liso,
          i % 2 ? '#b8962a' : '#151515',
          { r: 0 },
        );
      const m = P.malla(mat);
      m.position.set(q.x, q.h, q.z);
      m.visible = false;
      this.s.add(m);
      return { m, q, y: 1, v: 0 };
    });
  }
  // qué persianas bajan ahora (las mismas cajas que estorban)
  echa(L) {
    for (const p of this.per) p.baja = L.includes(p.q);
  }
  // un golpe por fuera la abolla y la hace temblar; «rota» la levanta un momento
  golpea(x, z, f, rota) {
    const p = this.per.find((o) => Math.abs(o.q.x - x) < 0.3 && Math.abs(o.q.z - z) < 0.3);
    if (!p) return;
    p.tem = f;
    if (rota) p.sube = 2.4;
  }
  letreros(L) {
    const K = Object.keys(ZONA_N),
      n = K.length,
      t = canvas(1024, 128 * n, (g) => {
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        K.forEach((k, i) => {
          const y = i * 128,
            c = SALA_C[k][1];
          g.fillStyle = '#0c0807';
          g.fillRect(0, y, 1024, 128);
          g.strokeStyle = c;
          g.lineWidth = 7;
          g.strokeRect(14, y + 12, 996, 104);
          g.font = '70px Bungee, sans-serif';
          g.shadowColor = c;
          g.shadowBlur = 22;
          g.fillStyle = c;
          g.fillText(ZONA_N[k].toUpperCase(), 512, y + 68, 930);
          g.shadowBlur = 0;
        });
      }),
      P = [];
    for (const { x, y, z, ry, k } of L) {
      const o = new THREE.PlaneGeometry(6, 0.75),
        i = K.indexOf(k),
        u = o.attributes.uv;
      for (let j = 0; j < 4; j++) u.setY(j, 1 - (i + 1 - u.getY(j)) / n);
      o.rotateY(ry).translate(x, y, z);
      P.push(o);
    }
    this.let = new THREE.Mesh(mergeGeometries(P), new THREE.MeshBasicMaterial({ map: t }));
    this.s.add(this.let);
  }
  clima(t) {
    const n = { goteras: 420, frio: 300, humo: 420 }[t] || 260,
      ll = t === 'goteras',
      g = new THREE.InstancedBufferGeometry(),
      b = new THREE.PlaneGeometry(1, 1);
    g.index = b.index;
    g.attributes.position = b.attributes.position;
    const s = new Float32Array(n * 4);
    for (let i = 0; i < s.length; i++) s[i] = Math.random();
    g.setAttribute('s', new THREE.InstancedBufferAttribute(s, 4));
    g.instanceCount = n;
    const tipo = ll ? 0 : 2,
      m = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: tipo === 1 ? THREE.NormalBlending : THREE.AdditiveBlending,
        uniforms: {
          uT: this.U.uT,
          c: { value: new THREE.Vector3() },
          col: {
            value: new THREE.Color(
              { guardia: '#c8a888', humo: '#b8d0b0', alarma: '#ff7a5a', neon: '#b088ff', goteras: '#b8d4f0', frio: '#d8e6ff' }[t],
            ),
          },
        },
        vertexShader: `attribute vec4 s;uniform float uT;uniform vec3 c;varying vec2 u;varying float a;void main(){u=position.xy;vec3 B=vec3(${tipo === 2 ? '40.,7.,40.' : '34.,7.2,34.'});vec3 v=${tipo === 0 ? 'vec3(1.5,-24.,.5)' : tipo === 1 ? 'vec3(1.1,-1.9,.4)' : 'vec3(.25,.12,.2)'};vec3 p=s.xyz*B+v*uT*(.75+s.w*.5);${tipo ? 'p.xz+=vec2(sin(uT*.9+s.w*40.),cos(uT*.7+s.x*40.))*' + (tipo === 1 ? '.5' : '1.2') + ';' : ''}vec3 o=c-B*.5;o.y=.1;p=mod(p-o,B)+o;
vec4 m=viewMatrix*vec4(p,1.);${tipo === 0 ? 'vec3 d=normalize((viewMatrix*vec4(v,0.)).xyz);vec3 r=normalize(cross(d,m.xyz));m.xyz+=d*position.y*.75+r*position.x*.014;' : 'm.xy+=position.xy*' + (tipo === 1 ? '(.05+.07*s.w)' : '(.012+.02*s.w)') + ';'}a=${tipo === 2 ? '.5+.5*sin(uT*2.+s.w*60.)' : 'smoothstep(1.,3.,-m.z)'};gl_Position=projectionMatrix*m;}`,
        fragmentShader: `varying vec2 u;varying float a;uniform vec3 col;void main(){${tipo === 0 ? 'float k=(1.-abs(u.x)*2.)*(.5-u.y)*.42;' : 'float k=smoothstep(.5,.05,length(u))*' + (tipo === 1 ? '.85' : '1.3') + ';'}gl_FragColor=vec4(col*${tipo === 2 ? '.5' : '.8'},k*a);}`,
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
    if (this.M.tema === 'goteras') {
      this.ra = Math.max(0, (this.ra || 0) - dt * 3.4);
      if ((this.pr = (this.pr ?? 6) - dt) < 0) {
        this.pr = 7 + Math.random() * 12;
        this.ra = 1;
        this.trueno?.();
      }
      const f = this.ra > 0.02 ? this.ra * (0.6 + 0.4 * sin(t * 70)) : 0;
      this.hemi.intensity = this.te.hemi[2] * PENUMBRA + f * 3.2;
    }
    // un corte breve: todo se apaga un instante
    this.corte = Math.max(0, (this.corte || 0) - dt);
    this.tinta(this.modo, dt);
    const luz = (1 - this.ap) * (this.corte > 0 && sin(t * 60) < 0.4 ? 0.15 : 1);
    this.sol.intensity = this.te.si * (0.12 + 0.88 * luz) * this.osc;
    if (this.M.tema !== 'goteras' || !(this.ra > 0.02))
      this.hemi.intensity = this.te.hemi[2] * PENUMBRA * (0.22 + 0.78 * luz) * (0.35 + 0.65 * this.osc);
    const cz = this.U.uCz.value;
    this.hemi.intensity *= 1 - 0.3 * cz.z;
    this.halos.visible = luz > 0.5;
    this.halos.material.opacity = 0.4 * (1 - 0.9 * cz.z);
    this.U.uLu.value += (luz * this.osc - this.U.uLu.value) * Math.min(1, dt * 14);
    this.U.uMa.value.forEach((v, i) => {
      const b = this.malos?.[i],
        f = b ? (b.e === 1 && !this.calma ? (sin(t * 41 + i) * sin(t * 17) > -0.1 ? 0.9 : 0.35) : 0.82) : 0;
      if (b) ((v.x = b.x), (v.y = b.z));
      v.z += (f - v.z) * Math.min(1, dt * (b?.e === 1 ? 22 : 4));
    });
    this.linterna.intensity = (18 + (1 - this.osc) * 26 + this.ap * 34 + cz.z * 6 + (this.foco || 0) * 40) * (this.cerca ?? 1) * (this.adapta ?? 1) * (this.falla ?? 1);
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
        ? !this.calma && sin(t * 47 + l.z) * sin(t * 13) > 0
          ? 1
          : 0.08
        : 1;
      const rota = l.rota ? (sin(t * 31 + l.x) * sin(t * 7.3 + l.z) * sin(t * 1.1 + l.x) > 0.22 ? 0.7 : 0.03) : 1;
      p.color.set(l.c).lerp(this.tin, this.tik).lerp(ROJO, this.rojo);
      const q = 0.6 * (0.3 + 0.7 * this.osc) * rota * fallo * luz * l.i * (l.f ? 0.85 + 0.2 * sin(t * 11 + l.x) + 0.12 * sin(t * 23) : 1);
      const apaga = cz.z * Math.min(1, Math.max(0, (24 - Math.hypot(l.x - cz.x, l.z - cz.y)) / 10));
      p.intensity += (q * (1 - apaga) - p.intensity) * Math.min(1, dt * 6);
    }
    if (this.let) this.let.material.color.setScalar(luz > 0.5 ? 1.25 : 0.25);
    for (const p of this.per) {
      // caen de golpe y rebotan un poco; suben despacio
      p.sube = Math.max(0, (p.sube || 0) - dt);
      p.tem = Math.max(0, (p.tem || 0) - dt * 2.6);
      if (p.baja && !p.sube) {
        if (p.y > 0) {
          p.v += 5.5 * dt;
          p.y -= p.v * dt;
          if (p.y <= 0) {
            p.y = 0;
            p.v = 0;
          }
        }
      } else ((p.y = Math.min(p.sube ? 0.72 : 1, p.y + dt * (p.sube ? 5 : 0.9))), (p.v = 0));
      p.m.visible = p.y < 1;
      p.m.position.y = p.y * p.q.h;
      p.m.scale.y = 1 - p.y * 0.97;
      const bam = p.tem * sin(t * 70) * 0.16;
      p.m.position.x = p.q.x + (p.q.w > p.q.d ? 0 : bam);
      p.m.position.z = p.q.z + (p.q.w > p.q.d ? bam : 0);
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
