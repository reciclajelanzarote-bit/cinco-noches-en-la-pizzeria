export const W=960,H=540,save={v:2,unlocked:6,beaten:[1,2,3,4,5],endings:['off'],quality:'1'};
const ks=(process.argv[3]||'bruno,tima,otto,tiko').split(',');const ts=(process.argv[4]||'0.3,0.8,1.2,1.6,2.0,2.35,2.8,3.2').split(',').map(Number);
export default async({p,shot})=>{
await p.evaluate(()=>document.querySelectorAll('#m-nights button')[4].click());await p.waitForFunction('window.__noche.pie',null,{timeout:40000});
await p.evaluate(()=>{__noche.frozen=true;window.L=__noche.pie;window.T=L.T;L.fase='juega';T.p.x=0;window.F=(n)=>{for(let i=0;i<n;i++){const o=L.world.pinta3d;if(i<n-1)L.world.pinta3d=()=>{};L.frame(1/30);L.world.pinta3d=o}};L.pierde=()=>{};F(20);window.P0=[T.p.x,T.p.z]});
for(const k of ks){await p.evaluate((k)=>{for(const b of T.bi){b.sale=null;b.pose=null;if(L.bi[b.k])L.bi[b.k].c.root.visible=false}const b=T.bi.find(b=>b.k===k);Object.assign(b,{sale:0,e:'caza',x:T.p.x,z:T.p.z-1.2});L.eventos([]);L.fase='juega';window.tp=0;window.PRE=0;window.__chispa=0;L.muerde(k,false);T.tick=()=>{};},k);const pre=await p.evaluate(()=>L.ag.pre);let t=-pre;for(const u of ts){const n=Math.round((u-t)*30);t=u;await p.evaluate((n)=>F(n),n);await shot('re_'+k+'_'+ts.indexOf(u));}
await p.evaluate(()=>{L.ag=null;L.el.classList.remove('agarra');L.fase='juega';L.sg=0})}};
