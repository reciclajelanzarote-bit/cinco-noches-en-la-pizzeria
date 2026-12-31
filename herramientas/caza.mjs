export const W=960,H=540;
export default async({p,shot,sala,juega})=>{p.on('pageerror',e=>console.log('PE',e.message));await sala(3);await juega('noche');await p.evaluate(()=>__noche.world.setQuality(2));
await p.evaluate(()=>{g.cola=Array(7).fill('oficina');g.fase='libre';g.t=0;f(3);f(12);g.t=0;f(20);window.b0||=g.bot.bind(g)});
await p.evaluate(()=>{const c=g.c[yo],b=g.bichos.find(b=>b.k==='bruno')||g.bichos[0];window.bb=b;let a=C.cy;for(let j=0;j<16;j++){let ok=1;for(let q=-3;q<=7;q+=.5)if(C.dentro(c.x+Math.sin(j*.4)*q,1.2,c.z+Math.cos(j*.4)*q))ok=0;if(ok){a=j*.4;break}}
window.cl=(n)=>f(n,()=>{g.aceT=99;g.asT=99;C.cp=.04;for(const q of Object.values(g.c))if(q!==c)Object.assign(q,{x:-14,z:14});window.DD=window.E1?Math.max(2.2,(window.DD||6)-.11):6;Object.assign(b,{x:c.x+Math.sin(a)*DD,z:c.z+Math.cos(a)*DD,r:a+Math.PI,e:window.E1||0,va:yo,des:0,ace:null,hielo:0})});C.cy=a+.7;for(const k in g.c)if(k!==String(yo))g.c[k].x=c.x-Math.sin(a)*3;cl(20);window.E1=1;b.t=0;g.emit(null,'caza',{k:b.k,p:yo,x:b.x,z:b.z})});
for(const [i,n] of [3,6,5,6,8,12].entries()){await p.evaluate(n=>cl(n),n);console.log(await p.evaluate(()=>[C.visto?.t,C.fovK]));await shot('ca_'+i)}
await p.evaluate(()=>{__noche.world.newBlood();C.lente=1;const o=__noche.world.pinta3d;__noche.world.pinta3d=function(s,c,q){return o.call(this,s,c,{...q,sangre:1})};cl(2)});await shot('ca_s');}
