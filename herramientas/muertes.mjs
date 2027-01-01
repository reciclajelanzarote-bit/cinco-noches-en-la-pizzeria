// Mueres por cada muñeco y comprueba que sale la pantalla de derrota. Uso: node juego.mjs muertes.mjs risco,viejo_bruno
export const W=480,H=270,save={v:2,unlocked:6,beaten:[1],quality:'0',how:true,guia:true,sustos:['risco0']};
export default async({p})=>{p.on('pageerror',e=>console.log('ERR',e.message));
await p.evaluate(()=>{window.__cada=0;__noche.world.compone=()=>{}});
for(const w of process.argv[3].split(',')){await p.evaluate(()=>document.querySelectorAll('#m-nights button')[3].click());await p.waitForFunction("__noche.phase==='play'",null,{timeout:30000});
await p.evaluate(w=>{const g=__noche.game;if(w==='viejo_tiko'){g.tib.dentro=true;g.tib.wait=.1}else if(w==='risco'){g.c.risco.at='DF';g.c.risco.wait=.1}else if(w.startsWith('viejo')){g.c.viejo.who=w.slice(6);g.c.viejo.at='DF';g.c.viejo.wait=.1}else{g.c[w].at='DF';g.c[w].wait=.1}},w);
const ok=await p.waitForFunction(()=>!document.getElementById('lost').hidden,null,{timeout:30000}).then(()=>1,()=>0);console.log(w,ok,await p.evaluate(()=>__noche.phase+' '+document.getElementById('lost-why').textContent+' '+document.getElementById('lost-tip').textContent));if(!ok)return;await p.evaluate(()=>document.getElementById('l-menu').click());await p.waitForTimeout(900)}};
