export const W=1280,H=720,save={v:2,unlocked:6,beaten:[1,2,3,4,5],endings:['off'],quality:'1',mejoras:['pila']};
export default async({p,shot})=>{
await p.evaluate(()=>document.querySelectorAll('#m-nights button')[2].click());await p.waitForFunction('window.__noche.pie',null,{timeout:40000});
await p.evaluate(()=>{const L=__noche.pie;console.log([...L.T.mj]);L.gana(L.T)});await p.waitForTimeout(3500);await shot('taq0');
await p.setViewportSize({width:844,height:390});await p.waitForTimeout(500);await shot('taq1');await p.setViewportSize({width:390,height:844});await p.waitForTimeout(500);await shot('taq2');await p.setViewportSize({width:1280,height:720});
await p.click('#w-l button:nth-child(2)');await p.waitForTimeout(600);await shot('taq3');console.log(await p.evaluate(()=>[__noche.save.mejoras.join(),document.activeElement.id].join(' ')));};
