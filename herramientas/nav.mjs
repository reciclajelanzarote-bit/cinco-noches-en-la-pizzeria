export const W=960,H=540,save={v:2,unlocked:6,beaten:[1,2,3,4,5],endings:['off'],quality:'2'};
export default async({p,shot})=>{
await p.evaluate(()=>document.querySelectorAll('#m-nights button')[3].click());await p.waitForFunction('window.__noche.pie',null,{timeout:40000});
await p.addStyleTag({content:'#turno *{visibility:hidden!important}'});
await p.evaluate(()=>{__noche.frozen=true;window.L=__noche.pie;window.T=L.T;T.tick=()=>{};L.B0=L.bichos;L.bichos=()=>[];L.fase='juega'});
for(const [n,x,z,a,cp] of JSON.parse(process.argv[3])){await p.evaluate(([x,z,a,cp])=>{T.p.x=x;T.p.z=z;L.cy=a;L.cp=cp??-.05;L.exp=1.6;for(let i=0;i<14;i++){const o=L.world.pinta3d;if(i<13)L.world.pinta3d=()=>{};L.frame(.05);L.world.pinta3d=o}},[x,z,a,cp]);await shot('na_'+n);}};
