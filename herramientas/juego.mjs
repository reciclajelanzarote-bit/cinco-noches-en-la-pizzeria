// Fotos del juego con salas simuladas. Uso, desde esta carpeta: node juego.mjs re.mjs bruno,tiko 0.5,1.3   (las fotos van a /tmp/ver)
import {createRequire} from 'node:module';import {readFileSync} from 'node:fs';import {createServer} from 'node:http';import {mkdirSync} from 'node:fs';import {resolve} from 'node:path';
const AQUI=import.meta.dirname,RAIZ=resolve(AQUI,'..');mkdirSync('/tmp/ver',{recursive:true});
const Q=createRequire(RAIZ+'/package.json');const {build}=Q('esbuild');let pw;try{pw=Q('playwright')}catch{pw=Q('@playwright/test')}const {chromium}=pw;
const T0=Date.now();const G=await import(resolve(process.argv[2]));const W=G.W||1120,H=G.H||630;const web=RAIZ+'/web';
const fk=`/tmp/ver/f${process.pid}.js`;await build({entryPoints:[AQUI+'/falso.js'],bundle:true,format:'iife',outfile:fk,logLevel:'error'});
const T={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',mp3:'audio/mpeg',woff2:'font/woff2',glb:'model/gltf-binary',jpg:'image/jpeg'};
const srv=createServer((q,s)=>{const u=q.url.split('?')[0];if(u==='/api/hola'){s.setHeader('content-type','application/json');return s.end('{"salas":true,"wifi":[],"seguro":[]}')}try{const f=u==='/'?'/index.html':u;s.setHeader('content-type',T[f.split('.').pop()]||'application/octet-stream');s.end(readFileSync(web+f))}catch{s.statusCode=404;s.end()}}).listen(0);
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
const cx=await b.newContext({viewport:{width:W,height:H},hasTouch:!!G.tac,isMobile:!!G.tac});const p=await cx.newPage();
p.on('pageerror',e=>console.log('ERR',e.stack?.slice(0,600)));p.on('console',m=>m.type()==='error'&&!m.text().includes('404')&&console.log('C',m.text().slice(0,900)));
await p.addInitScript({path:fk});await p.addInitScript(`window.__S.seed=${G.seed||5};try{localStorage.setItem('noche_aspecto','${G.skin??0}')}catch{}`);
if(G.save)await p.addInitScript(`window.__pie=true;window.__semilla=7;try{localStorage.setItem('noche_sistema_v2','${JSON.stringify(G.save)}')}catch{}`);
await p.goto('http://localhost:'+srv.address().port+'/#prueba');
await p.waitForFunction('window.__noche?.ready',null,{timeout:45000});console.log('listo',((Date.now()-T0)/1e3).toFixed(1));await p.evaluate(()=>{window.__cada=4000;__noche.world.setQuality(1)});await p.evaluate(()=>document.getElementById('boot-go').click());await p.waitForTimeout(500);
try{await G.default({p,shot:async(n)=>{await p.screenshot({path:'/tmp/ver/'+n+'.png',timeout:120000});console.log(n,((Date.now()-T0)/1e3).toFixed(1))},
 sala:async(bots=3)=>{await p.evaluate(()=>document.getElementById('m-multi').click());await p.waitForTimeout(400);await p.fill('.mf input','Lara');await p.evaluate(()=>[...document.querySelectorAll('#mp button')].find(b=>/crear sala/i.test(b.textContent)).click());await p.waitForFunction('window.__S.sala?.p.length',null,{timeout:6000});await p.waitForTimeout(300);await p.evaluate((n)=>{for(let i=0;i<n;i++)__S.sala.addBot()},bots);},
 juega:async(j,pre)=>{await p.evaluate(([j])=>{const s=__S.sala,h=s.host;s.message(h,{t:'elige',j});s.message(h,{t:'empieza'});s.message(h,{t:'listo'});s.message(h,{t:'ya'});s.t=0;s.tick(.01);window.iv=setInterval(()=>s.tick(.07),70)},[j]);await p.waitForFunction('window.__noche.M?.dbg?.mundo?.V',null,{timeout:60000}).catch(async e=>{console.log(await p.evaluate(()=>JSON.stringify([__S.sala.fase,Object.keys(__noche),__noche.M?.dbg?.fase])));throw e});await p.evaluate(()=>{__noche.frozen=true;clearInterval(iv);__S.sync=true;__S.manual();const W=window;W.g=__S.sala.g;W.C=__noche.M.dbg.mundo;W.yo=C.yo;
  // f(n): n fotogramas de 1/30; sólo dibuja el último
  W.f=(n,cada)=>{for(let i=0;i<n;i++){__S.avanza(1000/30);__S.sala.tick(1/30);cada?.(i);const o=C.world.pinta3d;if(i<n-1)C.world.pinta3d=()=>{};C.frame(1/30);C.world.pinta3d=o;}}; W.solo=()=>{g.bot=()=>{}};});}
 });}catch(e){console.log('FALLO',e.message);await p.screenshot({path:'/tmp/ver/fallo.png'})}
await b.close();srv.close();
