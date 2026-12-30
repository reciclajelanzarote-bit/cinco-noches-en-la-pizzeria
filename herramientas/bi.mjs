export const W=960,H=720;
export default async({p,shot})=>{p.on('pageerror',e=>console.log('PE',e.message));
await p.evaluate(()=>{window.__cada=0;__noche.world.setQuality(2)});await p.waitForTimeout(3500);await shot('bi_menu');
await p.addStyleTag({content:'.screen,#menu{visibility:hidden!important}'});
await p.evaluate(()=>{const w=__noche.world;for(const c of Object.values(w.chars))c.root.visible=false});
for(const k of ['bruno','tima','otto','tiko']){await p.evaluate(async k=>{const w=__noche.world;if(!w.chars[k])await w.loadChar(k);w.showOne(k)},k);await p.waitForTimeout(1800);await shot('bi_'+k)}};
