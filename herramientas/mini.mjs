const L=process.argv[3].split(',');export const W=960,H=540,seed=+process.argv[4],skin=+process.argv[5];
export default async({p,shot,sala,juega})=>{await sala(3);await juega('noche');
await p.addStyleTag({content:'#mp-voz,.mp-voz{display:none!important}.w{visibility:hidden!important}.w *{visibility:hidden!important}'});
await p.evaluate(()=>__noche.world.setQuality(2));
for(const m of L){await p.evaluate((m)=>{g.cola=Array(7).fill(m);g.fase='libre';g.t=0;g.i=-1;f(3);f(12);g.t=0;f(2);window.PI2=Math.PI;window.b0||=g.bot.bind(g);g.apT=0;f(50,()=>b0(yo,1/30));},m);

 for(let k=0;k<2;k++){await p.evaluate((k)=>{const m=g.modo,c=g.c[yo];let b=g.bichos[k%Math.max(1,g.bichos.length)];
 const lib=(a,d)=>{for(let q=1;q<=d;q+=.5)if(C.dentro(c.x+Math.sin(a)*q,1.2,c.z+Math.cos(a)*q))return false;return true};
 if(b&&!['suelo','molinillo','bolazo'].includes(m)){let a=C.cy;if(m==='oficina'){const o=g.ofi;g.lleva(yo,o.x,0,o.z,0)}for(let j=0;j<16;j++)if(lib(C.cy+j*.4,6.5)&&lib(C.cy+j*.4+PI2,4)){a=C.cy+j*.4;break}
  f(12,()=>{C.cy=a;C.cp=.07;Object.assign(b,{x:c.x+Math.sin(a-.16)*4.2,z:c.z+Math.cos(a-.16)*4.2,r:a+Math.PI,e:0,des:9,ace:null,hielo:0});C.me.x=c.x;C.me.z=c.z})}
 else f(22,()=>{b0(yo,1/30);C.cp=.22;C.cy=Math.atan2(-C.me.x,-C.me.z)})},k);await shot('mi_'+m+'_'+k);}}
};
