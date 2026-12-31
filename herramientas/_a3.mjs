export const W=640,H=360,save={v:2,unlocked:6,beaten:[1,2,3,4,5],endings:['off'],quality:'2'};
export default async({p,shot})=>{p.on('pageerror',e=>console.log('PE',e.message));
await p.evaluate(()=>document.querySelectorAll('#m-nights button')[1].click());await p.waitForFunction('window.__noche.pie',null,{timeout:60000});await p.waitForTimeout(2000);
await p.addStyleTag({content:'#turno *{visibility:hidden!important}'});
for(const v of [0,1,2]){console.log(await p.evaluate((v)=>{__noche.frozen=true;const L=window.L=__noche.pie,T=L.T;L.fase='juega';T.tick=()=>{};for(const b of T.bi){b.x=40;b.z=40;b.sale=1e9}L.E.ente.visible=false;const R=Math.random;
for(const [x,z,a] of [[1,1,3.14],[0,15,3.14],[1,8,3.14],[-6,15,1.57],[-6,15,4.71]]){T.p.x=x;T.p.z=z;L.cy=a;L.apT=0;L.apAviso=true;L.apUlt=null;L.apForce=v;Math.random=()=>v/3+0.1;for(let i=0;i<8;i++){L.frame(.04);if(L.E.ente.visible)break}Math.random=R;if(L.E.ente.visible){L.E.corte=0;L.stat=0;for(let i=0;i<22;i++){L.frame(.04);L.E.corte=0;L.stat=0}const o=L.E.ente;let n=0,h=0;o.traverse(m=>{if(m.isMesh||m.isSprite){m.visible?n++:h++}});return 'v'+v+' y='+o.position.y+' rz='+o.rotation.z+' vis='+n+' oc='+h+' apV='+L.apV+' on='+o.visible}}return 'no'},v));
await shot('ap_'+v)}};
