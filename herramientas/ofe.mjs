import fs from 'node:fs';
export const W=960,H=540,save={v:2,unlocked:6,beaten:[1,2,3,4,5],endings:['off'],quality:'1'};
export default async({p,shot})=>{await p.waitForTimeout(2500);for(const [k,t] of [['bruno',0.75],['bruno',1.5],['tima',1.2],['otto',1.4],['tiko',1.3],['tiko',1.7]]){const d=await p.evaluate(([k,t])=>{window.__chispa=1;__noche.freeze(k,t+.42);return __noche.world.r.domElement.toDataURL('image/png')},[k,t]);fs.writeFileSync('/tmp/ver/of_'+k+t*10+'.png',Buffer.from(d.split(',')[1],'base64'));console.log(k,t)}};
