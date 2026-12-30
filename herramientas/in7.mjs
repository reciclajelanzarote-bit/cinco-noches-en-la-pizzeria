const L=process.argv[3].split(',');export const W=960,H=540,seed=+process.argv[4],skin=+process.argv[5];
export default async({p,shot,sala,juega})=>{p.on('console',m=>{if(/error|ERROR/.test(m.text()))console.log('CE',m.text().slice(0,400))});p.on('pageerror',e=>console.log('PE',e.message));await sala(3);await juega('noche');
await p.evaluate(()=>__noche.world.setQuality(2));
for(const m of L){await p.evaluate((m)=>{g.cola=Array(7).fill(m);g.fase='libre';g.t=0;g.i=-1;f(3);f(12);g.t=0;f(2);window.b0||=g.bot.bind(g);g.apT=0;f(45,()=>b0(yo,1/30));
 const c=g.c[yo],b=g.bichos[0];let a=C.cy;for(let j=0;j<16;j++){let ok=1;for(let q=1;q<=11;q+=.5)if(C.dentro(c.x+Math.sin(C.cy+j*.4)*q,1.2,c.z+Math.cos(C.cy+j*.4)*q))ok=0;for(let q=1;q<=4;q+=.5)if(C.dentro(c.x-Math.sin(C.cy+j*.4)*q,1.6,c.z-Math.cos(C.cy+j*.4)*q))ok=0;if(ok){a=C.cy+j*.4;break}}
 window.po=(d)=>{f(16,()=>{C.cy=a;C.cp=.07;g.aceT=99;g.asT=99;if(b)Object.assign(b,{x:c.x+Math.sin(a-.16)*d,z:c.z+Math.cos(a-.16)*d,r:a+Math.PI,e:0,des:9,ace:null,hielo:0})})};po(9)},m);await shot('k_'+m+'_0');await p.evaluate(()=>po(4.2));await shot('k_'+m+'_1')}};
