export const W=960,H=720,save={v:2,unlocked:6,beaten:[1,2,3,4,5],endings:['off'],quality:'2'};
export default async({p,shot})=>{
for(const k of ['bruno','tima','otto','tiko']){
await p.evaluate((k)=>{window.__noche.cinta(k);const G=__noche.C0.G;const m=G.metas[0];G.p.x=m.x;G.p.y=m.y;G.t=0;G.b.x=m.x+40;G.b.y=m.y+20;G.paso(.03,{x:0,y:0});G.obra.p=.6;const o=G.paso.bind(G);G.paso=()=>{}},k);await p.waitForTimeout(700);await shot('cb_'+k);
await p.evaluate(()=>__noche.C0.cierra());}
};
