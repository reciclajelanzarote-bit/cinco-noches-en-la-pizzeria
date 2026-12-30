export const W=960,H=540,seed=5,skin=0;
export default async({p,shot,sala,juega})=>{p.on('pageerror',e=>console.log('PE',e.message));await sala(3);await juega('noche');
await p.evaluate(()=>{__noche.world.setQuality(2);g.cola=Array(7).fill('reparto');g.fase='libre';g.t=0;g.i=-1;f(3);f(12);g.t=0;f(2);window.b0||=g.bot.bind(g);g.apT=0;f(45,()=>b0(yo,1/30));
const c=g.c[yo],b=g.bichos[0];const a=C.cy;window.co=(n,o)=>f(n,()=>{C.cy=a;C.cp=.05;g.aceT=99;g.asT=99;Object.assign(b,{x:c.x+Math.sin(a-.2)*3.2,z:c.z+Math.cos(a-.2)*3.2,des:9,ace:null,hielo:0},o())});co(12,()=>({e:0}));window.BB=b;g.tumba(b,yo,a,'palo');});
for(const [i,n] of [[0,14],[1,24],[2,30],[3,30]]){await p.evaluate((n)=>{f(n);let k=0;while(k++<40&&!C.rayos.o.visible)f(1)},n);await shot('ko_'+i)}};
