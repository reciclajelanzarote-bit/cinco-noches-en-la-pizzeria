import { Sala, atiende } from '../src/red/sala.js';
import { seededRng } from '../src/engine.js';
const R=performance.now.bind(performance);let man=false,vt=0;performance.now=()=>man?vt:R();
const S=window.__S={salas:{},manual(){vt=R();man=true},avanza(ms){vt+=ms}};
window.WebSocket=class{static OPEN=1;constructor(u){const c=u.split('/').pop().split('?')[0];this.readyState=0;const sala=S.sala=S.salas[c]||=new Sala(c,{rng:seededRng(S.seed||5)});this.a=atiende(sala,(m)=>{const t=JSON.stringify(m);if(S.sync)this.onmessage?.({data:t});else setTimeout(()=>this.onmessage?.({data:t}),5)},{crea:true});setTimeout(()=>{this.readyState=1;this.onopen?.()},10)}send(t){this.a.recibe(t)}close(){this.readyState=3;this.a.cierra();setTimeout(()=>this.onclose?.({}),0)}addEventListener(){}};
