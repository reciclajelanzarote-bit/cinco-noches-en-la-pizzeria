var Hs=["12 AM","1 AM","2 AM","3 AM","4 AM","5 AM","6 AM"],bt=[{id:"CAM-01",room:"stage",name:"Escenario"},{id:"CAM-02",room:"dining",name:"Comedor"},{id:"CAM-03",room:"reef",name:"Rinc\xF3n Marino"},{id:"CAM-04",room:"hallL",name:"Pasillo izquierdo"},{id:"CAM-05",room:"cornerL",name:"Trastero izquierdo"},{id:"CAM-06",room:"hallR",name:"Pasillo derecho"},{id:"CAM-07",room:"kitchen",name:"Cocina"}],Nt={bruno:{name:"Bruno",role:"El toro pizzero"},tima:{name:"Tima",role:"La cabra del timple"},otto:{name:"Otto",role:"El b\xFAho bater\xEDa"},tiko:{name:"Tiko",role:"El tibur\xF3n marinero"}},wt=Object.keys(Nt),L0={bruno:{stage:["dining"],dining:["kitchen"],kitchen:["hallR"],hallR:["DR"],hallL:["dining"],cornerL:["hallL"],reef:["dining"]},tima:{stage:["dining"],dining:["hallL"],hallL:["cornerL"],cornerL:["DL"],kitchen:["dining"],hallR:["dining"],reef:["hallL"]},otto:{stage:["dining"],dining:["kitchen","hallR"],kitchen:["hallR"],hallR:["DR"],hallL:["dining"],cornerL:["hallL"],reef:["dining"]}},P0={stage:["dining"],dining:["stage","hallL","hallR","kitchen"],reef:["dining","hallL"],hallL:["dining","cornerL","reef","DL"],cornerL:["hallL","DL"],hallR:["dining","kitchen","DR"],kitchen:["dining","hallR"]},bf={1:{bruno:0,tima:4,otto:2,tiko:0},2:{bruno:1,tima:5,otto:3,tiko:2},3:{bruno:2,tima:5,otto:4,tiko:3},4:{bruno:3,tima:6,otto:5,tiko:5},5:{bruno:4,tima:7,otto:6,tiko:6},6:{bruno:7,tima:9,otto:9,tiko:8}},I0={3:{fault:!0},4:{heat:!0},5:{fault:!0,heat:!0,lies:!0},6:{fault:!0,heat:!0,lies:!0}},ds=13,D0=4.5,th=2.2,jr=12,N0=1.2,Qc=.05,eh=(s,e,t)=>Math.max(e,Math.min(t,s));function ih(s){let e=s>>>0;return()=>{e=e+1831565813>>>0;let t=e;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}}var fs=class{constructor({night:e=1,levels:t=null,rng:i=Math.random,rules:n=null,hourSeconds:r=45,drain:a=1}={}){this.night=e,this.rng=i;let o=t||bf[e]||bf[1];this.levels={};for(let l of wt)this.levels[l]=eh(Math.round(Number(o[l])||0),0,20);this.time=0,this.hour=0,this.power=100,this.door={L:!1,R:!1},this.light={L:!1,R:!1},this.camOpen=!1,this.cam=0,this.blackout=null,this.lureCd=0,this.lures=0,this.result=null,this.events=[],this.stats={repelled:0,lured:0,camTime:0,doorTime:0},this.acc=0,this.hourSeconds=r,this.length=r*6,this.drainK=a,this.rules=n||I0[e]||{},this.heat={L:0,R:0},this.jam={L:0,R:0},this.fault=null,this.hack=null,this.nextFault=this.rules.fault?this.between(22,34):1/0,this.nextLie=this.rules.lies?this.between(16,28):1/0,this.c={};for(let l of wt)this.c[l]={at:l==="tiko"?"reef":"stage",next:4+i()*3,wait:0,leave:0};Object.assign(this.c.tiko,{stage:0,seen:0,run:0,hits:0})}emit(e,t={}){this.events.push({type:e,...t})}drain(){let e=this.events;return this.events=[],e}between(e,t){return e+this.rng()*(t-e)}get usage(){return this.blackout?0:+this.door.L+ +this.door.R+ +this.light.L+ +this.light.R+ +this.camOpen}get dead(){return this.camOpen&&this.fault?.cam===this.cam}get room(){return this.camOpen&&!this.dead?bt[this.cam].room:null}watching(e){return this.room===e}get active(){return!this.result&&!this.blackout}level(e){let t=this.levels[e];return t===0?0:Math.min(20,t+(this.hour>=2?1:0)+(this.hour>=4?1:0))}toggleDoor(e){return this.active?this.jam[e]>0?(this.emit("stuck",{side:e}),!1):(this.door[e]=!this.door[e],this.emit("door",{side:e,closed:this.door[e]}),!0):!1}toggleLight(e){if(!this.active)return!1;let t=!this.light[e];return this.light.L=this.light.R=!1,this.light[e]=t,this.emit("light",{side:e,on:t}),t&&this.atDoor(e)&&this.emit("reveal",{side:e,who:this.atDoor(e)}),!0}setCam(e){return!this.active||this.camOpen===e?!1:(this.camOpen=e,this.fault&&(this.fault.fix=0),e&&(this.light.L=this.light.R=!1),this.emit("monitor",{open:e}),!0)}selectCam(e){return!this.active||!bt[e]?!1:(this.fault&&e!==this.cam&&(this.fault.fix=0),this.cam=e,this.emit("cam",{i:e}),!0)}repair(){return!this.active||!this.dead||this.fault.fix>0?!1:(this.fault.fix=.001,this.emit("fixing"),!0)}lureChance(){return eh(.95-this.lures*.05,.4,.95)}lure(){if(!this.active||!this.room||this.lureCd>0)return!1;let e=bt[this.cam].room,t=this.lureChance();this.lures+=1,this.lureCd=jr,this.power=Math.max(0,this.power-N0);let i=[];for(let n of["bruno","tima","otto"]){let r=this.c[n];this.levels[n]===0||!P0[e].includes(r.at)||this.rng()>t+(n==="tima"?.2:0)||(this.move(n,e),r.next=this.between(6,9),i.push(n))}return this.stats.lured+=i.length,this.emit("lure",{room:e,moved:i}),!0}atDoor(e){let t=e==="L"?"DL":"DR";return["bruno","tima","otto"].find(i=>this.c[i].at===t)||null}move(e,t){let i=this.c[e],n=i.at;i.at=t,(t==="DL"||t==="DR")&&(i.wait=this.between(6.5,9)-this.level(e)*.13+Math.max(0,3-this.night)*1.6,i.leave=this.between(4.5,8)),this.emit("move",{who:e,from:n,to:t})}attack(e){this.result||(this.result={type:"loss",by:e,hour:this.hour,blackout:!!this.blackout},this.camOpen=!1,this.emit("attack",{who:e}))}tick(e){for(this.acc+=eh(e,0,1);this.acc>=Qc&&!this.result;)this.acc-=Qc,this.step(Qc)}step(e){this.time+=e;let t=Math.min(6,Math.floor(this.time/this.hourSeconds+1e-9));if(t!==this.hour){if(this.hour=t,t>=6){this.result={type:"win",blackout:!!this.blackout,power:this.power},this.camOpen=!1,this.emit("win");return}this.emit("hour",{hour:t})}if(this.blackout)return this.stepBlackout(e);this.lureCd=Math.max(0,this.lureCd-e),this.camOpen&&(this.stats.camTime+=e),(this.door.L||this.door.R)&&(this.stats.doorTime+=e);let i=Math.min(6,this.night);if(this.power-=(.125+i*.01+this.usage*.165)*e*this.drainK,this.power<=0){this.power=0,this.door={L:!1,R:!1},this.light={L:!1,R:!1},this.camOpen=!1,this.blackout={t:0,stage:0,until:this.between(4,9)},this.emit("blackout");return}this.stepTricks(e);for(let n of["bruno","tima","otto"])if(this.stepWalker(n,e),this.result)return;this.stepRunner(e)}forceOpen(e){this.door[e]=!1,this.emit("door",{side:e,closed:!1})}stepTricks(e){let t=this.rules;if(t.heat)for(let i of["L","R"]){this.jam[i]=Math.max(0,this.jam[i]-e);let n=this.heat[i];this.heat[i]=this.door[i]?n+e:Math.max(0,n-e*1.6),n<ds*.6&&this.heat[i]>=ds*.6&&this.emit("hot",{side:i}),this.heat[i]>=ds&&(this.jam[i]=D0,this.heat[i]=ds*.5,this.forceOpen(i),this.emit("jam",{side:i}))}if(t.fault)if(this.fault){if(this.fault.fix>0&&(this.fault.fix+=e)>=th){let{cam:i}=this.fault;this.fault=null,this.nextFault=this.between(26,42),this.emit("fixed",{cam:i})}}else(this.nextFault-=e)<=0&&(this.fault={cam:this.levels.tiko>0&&this.rng()<.5?2:Math.floor(this.rng()*bt.length),fix:0},this.emit("fault",{cam:this.fault.cam}));if(t.lies){if(this.hack){if(this.hack.t-=e,this.hack.t<=0){let{side:i}=this.hack;this.hack=null,this.door[i]&&(this.forceOpen(i),this.emit("override",{side:i}))}}else if((this.nextLie-=e)<=0){this.nextLie=this.between(20,34);let i=["L","R"].filter(n=>this.door[n]);if(i.length&&this.rng()<.6){let n=i[Math.floor(this.rng()*i.length)];this.hack={side:n,t:1.6},this.emit("hack",{side:n})}else this.emit("lie",{side:this.rng()<.5?"L":"R"})}}}stepBlackout(e){let t=this.blackout;t.t+=e,!(t.t<t.until)&&(t.t=0,t.stage+=1,t.stage===1?(t.until=this.between(7,15)*(this.night>=5?.6:1),this.emit("eyes")):t.stage===2?(t.until=this.between(2,5),this.emit("dark")):this.attack("bruno"))}stepWalker(e,t){let i=this.c[e];if(this.levels[e]===0)return;if(i.at==="DL"||i.at==="DR"){let a=i.at==="DL"?"L":"R";this.door[a]?(i.leave-=t*(e==="otto"&&this.light[a]?2.5:1),i.leave<=0&&(this.stats.repelled+=1,this.emit("repelled",{who:e,side:a}),this.move(e,"dining"),i.next=this.between(5,9))):(i.wait-=t,i.wait<=0&&this.attack(e));return}if(e==="bruno"&&this.watching(i.at)){i.next=Math.max(i.next,1.2);return}if(i.next-=t,i.next>0||(i.next=this.between(4.4,5.6),this.rng()*20>=this.level(e)))return;let n=L0[e][i.at],r=n[Math.floor(this.rng()*n.length)];r==="DL"&&this.atDoor("L")||r==="DR"&&this.atDoor("R")||this.move(e,r)}stepRunner(e){let t=this.c.tiko;if(this.levels.tiko!==0){if(t.at==="hallL"){if(t.run-=e,t.run>0)return;if(this.door.L){let i=Math.min(8,2+t.hits*2);t.hits+=1,this.power=Math.max(.01,this.power-i),this.stats.repelled+=1,t.at="reef",t.stage=0,t.next=this.between(8,12),this.emit("bang",{drain:i})}else this.attack("tiko");return}if(this.watching("reef")){t.seen=5;return}t.seen=Math.max(0,t.seen-e),!(t.seen>0)&&(t.next-=e,!(t.next>0)&&(t.next=this.between(5,6.4),!(this.rng()*20>=this.level("tiko"))&&(t.stage+=1,t.stage>=3?(t.at="hallL",t.run=3.6,this.emit("run")):this.emit("stage",{stage:t.stage}))))}}};var gp=0,Kh=1,bp=2;var Ua=1,vp=2,Ar=3,cn=0,Qt=1,vi=2,Rs=0,Rr=1,Yh=2,Jh=3,$h=4,Cl=5;var Cs=100,xp=101,_p=102,yp=103,Mp=104,Ll=200,Sp=201,Pl=202,wp=203,Zh=204,Qh=205,Tp=206,Ep=207,Ap=208,Rp=209,Cp=210,Lp=211,Pp=212,Ip=213,Dp=214,Zo=0,Qo=1,el=2,rr=3,tl=4,il=5,nl=6,sl=7,Il=0,Np=1,kp=2,Oi=0,eu=1,tu=2,iu=3,nu=4,su=5,ru=6,au=7,Ih="attached",Op="detached",ou=300,Dn=301,ns=302,Ls=303,Ba=304,Yn=1e3,Ii=1001,ar=1002,yt=1003,Cr=1004;var za=1005;var Dt=1006,Dl=1007;var hn=1008;var Si=1009,lu=1010,cu=1011,Lr=1012,Nl=1013,Zi=1014,xi=1015,wi=1016,kl=1017,Ol=1018,Ps=1020,hu=35902,uu=35899,du=1021,fu=1022,Fi=1023,rn=1026,un=1027,Fl=1028,Ul=1029,ss=1030,Bl=1031;var zl=1033,Ga=33776,Ha=33777,Va=33778,Wa=33779,Gl=35840,Hl=35841,Vl=35842,Wl=35843,ql=36196,jl=37492,Xl=37496,Kl=37488,Yl=37489,qa=37490,Jl=37491,$l=37808,Zl=37809,Ql=37810,ec=37811,tc=37812,ic=37813,nc=37814,sc=37815,rc=37816,ac=37817,oc=37818,lc=37819,cc=37820,hc=37821,uc=36492,dc=36494,fc=36495,pc=36283,mc=36284,ja=36285,gc=36286;var xs=2300,_s=2301,Jo=2302,Dh=2303,Nh=2400,kh=2401,Oh=2402,Fp=2500;var pu=0,Xa=1,Pr=2,Up=3200;var Ka=0,Bp=1,Nn="",Tt="srgb",Jt="srgb-linear",la="linear",dt="srgb";var $o=7680;var zp=519,Gp=512,Hp=513,Vp=514,mu=515,Wp=516,qp=517,gu=518,bu=519,vu=35044,xu=35048;var _u="300 es",Di=2e3,or=2001;function k0(s){for(let e=s.length-1;e>=0;--e)if(s[e]>=65535)return!0;return!1}var O0={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(O0.Float16Array=Float16Array);function F0(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function lr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function jp(){let s=lr("canvas");return s.style.display="block",s}var vf={},cr=null;function ca(...s){let e="THREE."+s.shift();cr?cr("log",e,...s):console.log(e,...s)}function Xp(s){let e=s[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=s[1];t&&t.isStackTrace?s[0]+=" "+t.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function Ne(...s){s=Xp(s);let e="THREE."+s.shift();if(cr)cr("warn",e,...s);else{let t=s[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...s)}}function Ge(...s){s=Xp(s);let e="THREE."+s.shift();if(cr)cr("error",e,...s);else{let t=s[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...s)}}function Ni(...s){let e=s.join(" ");e in vf||(vf[e]=!0,Ne(...s))}function Kp(s,e,t){return new Promise(function(i,n){function r(){switch(s.clientWaitSync(e,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:n();break;case s.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}var Yp={[Zo]:Zo,[el]:nl,[tl]:tl,[rr]:il,[Qo]:Qo,[nl]:el,[sl]:sl,[il]:rr},an=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let n=i[e];if(n!==void 0){let r=n.indexOf(t);r!==-1&&n.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let n=i.slice(0);for(let r=0,a=n.length;r<a;r++)n[r].call(this,e);e.target=null}}},ri=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],xf=1234567,sa=Math.PI/180,ys=180/Math.PI;function Qi(){let s=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(ri[s&255]+ri[s>>8&255]+ri[s>>16&255]+ri[s>>24&255]+"-"+ri[e&255]+ri[e>>8&255]+"-"+ri[e>>16&15|64]+ri[e>>24&255]+"-"+ri[t&63|128]+ri[t>>8&255]+"-"+ri[t>>16&255]+ri[t>>24&255]+ri[i&255]+ri[i>>8&255]+ri[i>>16&255]+ri[i>>24&255]).toLowerCase()}function $e(s,e,t){return Math.max(e,Math.min(t,s))}function yu(s,e){return(s%e+e)%e}function U0(s,e,t,i,n){return i+(s-e)*(n-i)/(t-e)}function B0(s,e,t){return s!==e?(t-s)/(e-s):0}function ra(s,e,t){return(1-t)*s+t*e}function z0(s,e,t,i){return ra(s,e,1-Math.exp(-t*i))}function G0(s,e=1){return e-Math.abs(yu(s,e*2)-e)}function H0(s,e,t){return s<=e?0:s>=t?1:(s=(s-e)/(t-e),s*s*(3-2*s))}function V0(s,e,t){return s<=e?0:s>=t?1:(s=(s-e)/(t-e),s*s*s*(s*(s*6-15)+10))}function W0(s,e){return s+Math.floor(Math.random()*(e-s+1))}function q0(s,e){return s+Math.random()*(e-s)}function j0(s){return s*(.5-Math.random())}function X0(s){s!==void 0&&(xf=s);let e=xf+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function K0(s){return s*sa}function Y0(s){return s*ys}function J0(s){return s>0&&Number.isInteger(s)&&2**Math.round(Math.log2(s))===s}function $0(s){return Math.pow(2,Math.ceil(Math.log2(s)))}function Ya(s){return Math.pow(2,Math.floor(Math.log2(s)))}function Z0(s,e,t,i,n){let r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+i)/2),h=a((e+i)/2),u=r((e-i)/2),d=a((e-i)/2),f=r((i-e)/2),p=a((i-e)/2);switch(n){case"XYX":s.set(o*h,l*u,l*d,o*c);break;case"YZY":s.set(l*d,o*h,l*u,o*c);break;case"ZXZ":s.set(l*u,l*d,o*h,o*c);break;case"XZX":s.set(o*h,l*p,l*f,o*c);break;case"YXY":s.set(l*f,o*h,l*p,o*c);break;case"ZYZ":s.set(l*p,l*f,o*h,o*c);break;default:Ne("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+n)}}function bc(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Mu(s,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return s;let t=bc(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/t,-1)}function Su(s,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return s;let t=bc(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*t)}var kn={DEG2RAD:sa,RAD2DEG:ys,generateUUID:Qi,clamp:$e,euclideanModulo:yu,mapLinear:U0,inverseLerp:B0,lerp:ra,damp:z0,pingpong:G0,smoothstep:H0,smootherstep:V0,randInt:W0,randFloat:q0,randFloatSpread:j0,seededRandom:X0,degToRad:K0,radToDeg:Y0,isPowerOfTwo:J0,ceilPowerOfTwo:$0,floorPowerOfTwo:Ya,setQuaternionFromProperEuler:Z0,normalize:Su,denormalize:Mu},Cu=class Cu{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,n=e.elements;return this.x=n[0]*t+n[3]*i+n[6],this.y=n[1]*t+n[4]*i+n[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=$e(this.x,e.x,t.x),this.y=$e(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=$e(this.x,e,t),this.y=$e(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar($e(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos($e(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),n=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*n+e.x,this.y=r*n+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Cu.prototype.isVector2=!0;var we=Cu,oi=class{constructor(e=0,t=0,i=0,n=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=n}static slerpFlat(e,t,i,n,r,a,o){let l=i[n+0],c=i[n+1],h=i[n+2],u=i[n+3],d=r[a+0],f=r[a+1],p=r[a+2],_=r[a+3];if(u!==_||l!==d||c!==f||h!==p){let g=l*d+c*f+h*p+u*_;g<0&&(d=-d,f=-f,p=-p,_=-_,g=-g);let m=1-o;if(g<.9995){let y=Math.acos(g),M=Math.sin(y);m=Math.sin(m*y)/M,o=Math.sin(o*y)/M,l=l*m+d*o,c=c*m+f*o,h=h*m+p*o,u=u*m+_*o}else{l=l*m+d*o,c=c*m+f*o,h=h*m+p*o,u=u*m+_*o;let y=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=y,c*=y,h*=y,u*=y}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,i,n,r,a){let o=i[n],l=i[n+1],c=i[n+2],h=i[n+3],u=r[a],d=r[a+1],f=r[a+2],p=r[a+3];return e[t]=o*p+h*u+l*f-c*d,e[t+1]=l*p+h*d+c*u-o*f,e[t+2]=c*p+h*f+o*d-l*u,e[t+3]=h*p-o*u-l*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,n){return this._x=e,this._y=t,this._z=i,this._w=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,n=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(n/2),u=o(r/2),d=l(i/2),f=l(n/2),p=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"YXZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"ZXY":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"ZYX":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"YZX":this._x=d*h*u+c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u-d*f*p;break;case"XZY":this._x=d*h*u-c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u+d*f*p;break;default:Ne("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,n=Math.sin(i);return this._x=e.x*n,this._y=e.y*n,this._z=e.z*n,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],n=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],u=t[10],d=i+o+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-n)*f}else if(i>o&&i>u){let f=2*Math.sqrt(1+i-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(n+a)/f,this._z=(r+c)/f}else if(o>u){let f=2*Math.sqrt(1+o-i-u);this._w=(r-c)/f,this._x=(n+a)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-i-o);this._w=(a-n)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs($e(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let n=Math.min(1,t/i);return this.slerp(e,n),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,n=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=i*h+a*o+n*c-r*l,this._y=n*h+a*l+r*o-i*c,this._z=r*h+a*c+i*l-n*o,this._w=a*h-i*o-n*l-r*c,this._onChangeCallback(),this}slerp(e,t){let i=e._x,n=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(i=-i,n=-n,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+i*t,this._y=this._y*l+n*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+n*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),n=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(n*Math.sin(e),n*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Lu=class Lu{constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(_f.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(_f.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,n=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*n,this.y=r[1]*t+r[4]*i+r[7]*n,this.z=r[2]*t+r[5]*i+r[8]*n,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,n=this.z,r=e.elements,a=1/(r[3]*t+r[7]*i+r[11]*n+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*n+r[12])*a,this.y=(r[1]*t+r[5]*i+r[9]*n+r[13])*a,this.z=(r[2]*t+r[6]*i+r[10]*n+r[14])*a,this}applyQuaternion(e){let t=this.x,i=this.y,n=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*n-o*i),h=2*(o*t-r*n),u=2*(r*i-a*t);return this.x=t+l*c+a*u-o*h,this.y=i+l*h+o*c-r*u,this.z=n+l*u+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,n=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*n,this.y=r[1]*t+r[5]*i+r[9]*n,this.z=r[2]*t+r[6]*i+r[10]*n,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=$e(this.x,e.x,t.x),this.y=$e(this.y,e.y,t.y),this.z=$e(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=$e(this.x,e,t),this.y=$e(this.y,e,t),this.z=$e(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar($e(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,n=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=n*l-r*o,this.y=r*a-i*l,this.z=i*o-n*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return nh.copy(this).projectOnVector(e),this.sub(nh)}reflect(e){return this.sub(nh.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos($e(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,n=this.z-e.z;return t*t+i*i+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let n=Math.sin(t)*e;return this.x=n*Math.sin(i),this.y=Math.cos(t)*e,this.z=n*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),n=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=n,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Lu.prototype.isVector3=!0;var V=Lu,nh=new V,_f=new oi,Pu=class Pu{constructor(e,t,i,n,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,n,r,a,o,l,c)}set(e,t,i,n,r,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=n,h[2]=o,h[3]=t,h[4]=r,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,n=t.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],u=i[7],d=i[2],f=i[5],p=i[8],_=n[0],g=n[3],m=n[6],y=n[1],M=n[4],x=n[7],E=n[2],T=n[5],b=n[8];return r[0]=a*_+o*y+l*E,r[3]=a*g+o*M+l*T,r[6]=a*m+o*x+l*b,r[1]=c*_+h*y+u*E,r[4]=c*g+h*M+u*T,r[7]=c*m+h*x+u*b,r[2]=d*_+f*y+p*E,r[5]=d*g+f*M+p*T,r[8]=d*m+f*x+p*b,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],n=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-i*r*h+i*o*l+n*r*c-n*a*l}invert(){let e=this.elements,t=e[0],i=e[1],n=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=h*a-o*c,d=o*l-h*r,f=c*r-a*l,p=t*u+i*d+n*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/p;return e[0]=u*_,e[1]=(n*c-h*i)*_,e[2]=(o*i-n*a)*_,e[3]=d*_,e[4]=(h*t-n*l)*_,e[5]=(n*r-o*t)*_,e[6]=f*_,e[7]=(i*l-c*t)*_,e[8]=(a*t-i*r)*_,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,n,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-n*c,n*l,-n*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return Ni("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(sh.makeScale(e,t)),this}rotate(e){return Ni("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(sh.makeRotation(-e)),this}translate(e,t){return Ni("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(sh.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let n=0;n<9;n++)if(t[n]!==i[n])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Pu.prototype.isMatrix3=!0;var qe=Pu,sh=new qe,yf=new qe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Mf=new qe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Q0(){let s={enabled:!0,workingColorSpace:Jt,spaces:{},convert:function(n,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===dt&&(n.r=wn(n.r),n.g=wn(n.g),n.b=wn(n.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(n.applyMatrix3(this.spaces[r].toXYZ),n.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===dt&&(n.r=nr(n.r),n.g=nr(n.g),n.b=nr(n.b))),n},workingToColorSpace:function(n,r){return this.convert(n,this.workingColorSpace,r)},colorSpaceToWorking:function(n,r){return this.convert(n,r,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===Nn?la:this.spaces[n].transfer},getToneMappingMode:function(n){return this.spaces[n].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(n,r=this.workingColorSpace){return n.fromArray(this.spaces[r].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,r,a){return n.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return s.define({[Jt]:{primaries:e,whitePoint:i,transfer:la,toXYZ:yf,fromXYZ:Mf,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Tt},outputColorSpaceConfig:{drawingBufferColorSpace:Tt}},[Tt]:{primaries:e,whitePoint:i,transfer:dt,toXYZ:yf,fromXYZ:Mf,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Tt}}}),s}var et=Q0();function wn(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function nr(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var Vs,rl=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{Vs===void 0&&(Vs=lr("canvas")),Vs.width=e.width,Vs.height=e.height;let n=Vs.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),i=Vs}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=lr("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let n=i.getImageData(0,0,e.width,e.height),r=n.data;for(let a=0;a<r.length;a++)r[a]=wn(r[a]/255)*255;return i.putImageData(n,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(wn(t[i]/255)*255):t[i]=wn(t[i]);return{data:t,width:e.width,height:e.height}}else return Ne("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},eg=0,hr=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:eg++}),this.uuid=Qi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},n=this.data;if(n!==null){let r;if(Array.isArray(n)){r=[];for(let a=0,o=n.length;a<o;a++)n[a].isDataTexture?r.push(rh(n[a].image)):r.push(rh(n[a]))}else r=rh(n);i.url=r}return t||(e.images[this.uuid]=i),i}};function rh(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?rl.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(Ne("Texture: Unable to serialize Texture."),{})}var tg=0,ah=new V,kt=class s extends an{constructor(e=s.DEFAULT_IMAGE,t=s.DEFAULT_MAPPING,i=Ii,n=Ii,r=Dt,a=hn,o=Fi,l=Si,c=s.DEFAULT_ANISOTROPY,h=Nn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:tg++}),this.uuid=Qi(),this.name="",this.source=new hr(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=n,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new we(0,0),this.repeat=new we(1,1),this.center=new we(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new qe,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(ah).x}get height(){return this.source.getSize(ah).y}get depth(){return this.source.getSize(ah).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){Ne(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let n=this[t];if(n===void 0){Ne(`Texture.setValues(): property '${t}' does not exist.`);continue}n&&i&&n.isVector2&&i.isVector2||n&&i&&n.isVector3&&i.isVector3||n&&i&&n.isMatrix3&&i.isMatrix3?n.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==ou)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Yn:e.x=e.x-Math.floor(e.x);break;case Ii:e.x=e.x<0?0:1;break;case ar:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Yn:e.y=e.y-Math.floor(e.y);break;case Ii:e.y=e.y<0?0:1;break;case ar:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};kt.DEFAULT_IMAGE=null;kt.DEFAULT_MAPPING=ou;kt.DEFAULT_ANISOTROPY=1;var Iu=class Iu{constructor(e=0,t=0,i=0,n=1){this.x=e,this.y=t,this.z=i,this.w=n}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,n){return this.x=e,this.y=t,this.z=i,this.w=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,n=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*n+a[12]*r,this.y=a[1]*t+a[5]*i+a[9]*n+a[13]*r,this.z=a[2]*t+a[6]*i+a[10]*n+a[14]*r,this.w=a[3]*t+a[7]*i+a[11]*n+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=$e(e.w,-1,1);this.w=2*Math.acos(t);let i=Math.sqrt(1-t*t);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/i,this.y=e.y/i,this.z=e.z/i),this}setAxisAngleFromRotationMatrix(e){let t,i,n,r,l=e.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],p=l[9],_=l[2],g=l[6],m=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-_)<.01&&Math.abs(p-g)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+_)<.1&&Math.abs(p+g)<.1&&Math.abs(c+f+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let M=(c+1)/2,x=(f+1)/2,E=(m+1)/2,T=(h+d)/4,b=(u+_)/4,A=(p+g)/4;return M>x&&M>E?M<.01?(i=0,n=.707106781,r=.707106781):(i=Math.sqrt(M),n=T/i,r=b/i):x>E?x<.01?(i=.707106781,n=0,r=.707106781):(n=Math.sqrt(x),i=T/n,r=A/n):E<.01?(i=.707106781,n=.707106781,r=0):(r=Math.sqrt(E),i=b/r,n=A/r),this.set(i,n,r,t),this}let y=Math.sqrt((g-p)*(g-p)+(u-_)*(u-_)+(d-h)*(d-h));return Math.abs(y)<.001&&(y=1),this.x=(g-p)/y,this.y=(u-_)/y,this.z=(d-h)/y,this.w=Math.acos((c+f+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=$e(this.x,e.x,t.x),this.y=$e(this.y,e.y,t.y),this.z=$e(this.z,e.z,t.z),this.w=$e(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=$e(this.x,e,t),this.y=$e(this.y,e,t),this.z=$e(this.z,e,t),this.w=$e(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar($e(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Iu.prototype.isVector4=!0;var tt=Iu,al=class extends an{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Dt,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new tt(0,0,e,t),this.scissorTest=!1,this.viewport=new tt(0,0,e,t),this.textures=[];let n=i.count;for(let r=0;r<n;r++)this.textures[r]=new kt({width:e,height:t,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Dt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=e,l.height=t,l.depth=i,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}let n=this._depthTexture;this.textures.length===0&&n!==null&&n.renderTarget===this&&(n.image.width=e,n.image.height=t,n.image.depth=i),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new hr(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},$t=class extends al{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},ha=class extends kt{constructor(e=null,t=1,i=1,n=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:n},this.magFilter=yt,this.minFilter=yt,this.wrapR=Ii,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var ol=class extends kt{constructor(e=null,t=1,i=1,n=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:n},this.magFilter=yt,this.minFilter=yt,this.wrapR=Ii,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var Rl=class Rl{constructor(e,t,i,n,r,a,o,l,c,h,u,d,f,p,_,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,n,r,a,o,l,c,h,u,d,f,p,_,g)}set(e,t,i,n,r,a,o,l,c,h,u,d,f,p,_,g){let m=this.elements;return m[0]=e,m[4]=t,m[8]=i,m[12]=n,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=u,m[14]=d,m[3]=f,m[7]=p,m[11]=_,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Rl().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,i=e.elements,n=1/Ws.setFromMatrixColumn(e,0).length(),r=1/Ws.setFromMatrixColumn(e,1).length(),a=1/Ws.setFromMatrixColumn(e,2).length();return t[0]=i[0]*n,t[1]=i[1]*n,t[2]=i[2]*n,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,n=e.y,r=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(n),c=Math.sin(n),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let d=a*h,f=a*u,p=o*h,_=o*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=f+p*c,t[5]=d-_*c,t[9]=-o*l,t[2]=_-d*c,t[6]=p+f*c,t[10]=a*l}else if(e.order==="YXZ"){let d=l*h,f=l*u,p=c*h,_=c*u;t[0]=d+_*o,t[4]=p*o-f,t[8]=a*c,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=f*o-p,t[6]=_+d*o,t[10]=a*l}else if(e.order==="ZXY"){let d=l*h,f=l*u,p=c*h,_=c*u;t[0]=d-_*o,t[4]=-a*u,t[8]=p+f*o,t[1]=f+p*o,t[5]=a*h,t[9]=_-d*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let d=a*h,f=a*u,p=o*h,_=o*u;t[0]=l*h,t[4]=p*c-f,t[8]=d*c+_,t[1]=l*u,t[5]=_*c+d,t[9]=f*c-p,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let d=a*l,f=a*c,p=o*l,_=o*c;t[0]=l*h,t[4]=_-d*u,t[8]=p*u+f,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=f*u+p,t[10]=d-_*u}else if(e.order==="XZY"){let d=a*l,f=a*c,p=o*l,_=o*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=d*u+_,t[5]=a*h,t[9]=f*u-p,t[2]=p*u-f,t[6]=o*h,t[10]=_*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(ig,e,ng)}lookAt(e,t,i){let n=this.elements;return Ti.subVectors(e,t),Ti.lengthSq()===0&&(Ti.z=1),Ti.normalize(),Wn.crossVectors(i,Ti),Wn.lengthSq()===0&&(Math.abs(i.z)===1?Ti.x+=1e-4:Ti.z+=1e-4,Ti.normalize(),Wn.crossVectors(i,Ti)),Wn.normalize(),vo.crossVectors(Ti,Wn),n[0]=Wn.x,n[4]=vo.x,n[8]=Ti.x,n[1]=Wn.y,n[5]=vo.y,n[9]=Ti.y,n[2]=Wn.z,n[6]=vo.z,n[10]=Ti.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,n=t.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],u=i[5],d=i[9],f=i[13],p=i[2],_=i[6],g=i[10],m=i[14],y=i[3],M=i[7],x=i[11],E=i[15],T=n[0],b=n[4],A=n[8],G=n[12],C=n[1],P=n[5],K=n[9],U=n[13],X=n[2],Z=n[6],se=n[10],Y=n[14],ae=n[3],te=n[7],de=n[11],ye=n[15];return r[0]=a*T+o*C+l*X+c*ae,r[4]=a*b+o*P+l*Z+c*te,r[8]=a*A+o*K+l*se+c*de,r[12]=a*G+o*U+l*Y+c*ye,r[1]=h*T+u*C+d*X+f*ae,r[5]=h*b+u*P+d*Z+f*te,r[9]=h*A+u*K+d*se+f*de,r[13]=h*G+u*U+d*Y+f*ye,r[2]=p*T+_*C+g*X+m*ae,r[6]=p*b+_*P+g*Z+m*te,r[10]=p*A+_*K+g*se+m*de,r[14]=p*G+_*U+g*Y+m*ye,r[3]=y*T+M*C+x*X+E*ae,r[7]=y*b+M*P+x*Z+E*te,r[11]=y*A+M*K+x*se+E*de,r[15]=y*G+M*U+x*Y+E*ye,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],n=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],u=e[6],d=e[10],f=e[14],p=e[3],_=e[7],g=e[11],m=e[15],y=l*f-c*d,M=o*f-c*u,x=o*d-l*u,E=a*f-c*h,T=a*d-l*h,b=a*u-o*h;return t*(_*y-g*M+m*x)-i*(p*y-g*E+m*T)+n*(p*M-_*E+m*b)-r*(p*x-_*T+g*b)}determinantAffine(){let e=this.elements,t=e[0],i=e[4],n=e[8],r=e[1],a=e[5],o=e[9],l=e[2],c=e[6],h=e[10];return t*(a*h-o*c)-i*(r*h-o*l)+n*(r*c-a*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let n=this.elements;return e.isVector3?(n[12]=e.x,n[13]=e.y,n[14]=e.z):(n[12]=e,n[13]=t,n[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],n=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],u=e[9],d=e[10],f=e[11],p=e[12],_=e[13],g=e[14],m=e[15],y=t*o-i*a,M=t*l-n*a,x=t*c-r*a,E=i*l-n*o,T=i*c-r*o,b=n*c-r*l,A=h*_-u*p,G=h*g-d*p,C=h*m-f*p,P=u*g-d*_,K=u*m-f*_,U=d*m-f*g,X=y*U-M*K+x*P+E*C-T*G+b*A;if(X===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let Z=1/X;return e[0]=(o*U-l*K+c*P)*Z,e[1]=(n*K-i*U-r*P)*Z,e[2]=(_*b-g*T+m*E)*Z,e[3]=(d*T-u*b-f*E)*Z,e[4]=(l*C-a*U-c*G)*Z,e[5]=(t*U-n*C+r*G)*Z,e[6]=(g*x-p*b-m*M)*Z,e[7]=(h*b-d*x+f*M)*Z,e[8]=(a*K-o*C+c*A)*Z,e[9]=(i*C-t*K-r*A)*Z,e[10]=(p*T-_*x+m*y)*Z,e[11]=(u*x-h*T-f*y)*Z,e[12]=(o*G-a*P-l*A)*Z,e[13]=(t*P-i*G+n*A)*Z,e[14]=(_*M-p*E-g*y)*Z,e[15]=(h*E-u*M+d*y)*Z,this}scale(e){let t=this.elements,i=e.x,n=e.y,r=e.z;return t[0]*=i,t[4]*=n,t[8]*=r,t[1]*=i,t[5]*=n,t[9]*=r,t[2]*=i,t[6]*=n,t[10]*=r,t[3]*=i,t[7]*=n,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],n=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,n))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),n=Math.sin(t),r=1-i,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+i,c*o-n*l,c*l+n*o,0,c*o+n*l,h*o+i,h*l-n*a,0,c*l-n*o,h*l+n*a,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,n,r,a){return this.set(1,i,r,0,e,1,a,0,t,n,1,0,0,0,0,1),this}compose(e,t,i){let n=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,h=a+a,u=o+o,d=r*c,f=r*h,p=r*u,_=a*h,g=a*u,m=o*u,y=l*c,M=l*h,x=l*u,E=i.x,T=i.y,b=i.z;return n[0]=(1-(_+m))*E,n[1]=(f+x)*E,n[2]=(p-M)*E,n[3]=0,n[4]=(f-x)*T,n[5]=(1-(d+m))*T,n[6]=(g+y)*T,n[7]=0,n[8]=(p+M)*b,n[9]=(g-y)*b,n[10]=(1-(d+_))*b,n[11]=0,n[12]=e.x,n[13]=e.y,n[14]=e.z,n[15]=1,this}decompose(e,t,i){let n=this.elements;e.x=n[12],e.y=n[13],e.z=n[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),t.identity(),this;let a=Ws.set(n[0],n[1],n[2]).length(),o=Ws.set(n[4],n[5],n[6]).length(),l=Ws.set(n[8],n[9],n[10]).length();r<0&&(a=-a),qi.copy(this);let c=1/a,h=1/o,u=1/l;return qi.elements[0]*=c,qi.elements[1]*=c,qi.elements[2]*=c,qi.elements[4]*=h,qi.elements[5]*=h,qi.elements[6]*=h,qi.elements[8]*=u,qi.elements[9]*=u,qi.elements[10]*=u,t.setFromRotationMatrix(qi),i.x=a,i.y=o,i.z=l,this}makePerspective(e,t,i,n,r,a,o=Di,l=!1){let c=this.elements,h=2*r/(t-e),u=2*r/(i-n),d=(t+e)/(t-e),f=(i+n)/(i-n),p,_;if(l)p=r/(a-r),_=a*r/(a-r);else if(o===Di)p=-(a+r)/(a-r),_=-2*a*r/(a-r);else if(o===or)p=-a/(a-r),_=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=_,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,n,r,a,o=Di,l=!1){let c=this.elements,h=2/(t-e),u=2/(i-n),d=-(t+e)/(t-e),f=-(i+n)/(i-n),p,_;if(l)p=1/(a-r),_=a/(a-r);else if(o===Di)p=-2/(a-r),_=-(a+r)/(a-r);else if(o===or)p=-1/(a-r),_=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=_,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let n=0;n<16;n++)if(t[n]!==i[n])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}};Rl.prototype.isMatrix4=!0;var We=Rl,Ws=new V,qi=new We,ig=new V(0,0,0),ng=new V(1,1,1),Wn=new V,vo=new V,Ti=new V,Sf=new We,wf=new oi,ki=class s{constructor(e=0,t=0,i=0,n=s.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=n}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,n=this._order){return this._x=e,this._y=t,this._z=i,this._order=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let n=e.elements,r=n[0],a=n[4],o=n[8],l=n[1],c=n[5],h=n[9],u=n[2],d=n[6],f=n[10];switch(t){case"XYZ":this._y=Math.asin($e(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-$e(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin($e(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-$e(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin($e(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-$e(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Ne("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return Sf.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Sf,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return wf.setFromEuler(this),this.setFromQuaternion(wf,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};ki.DEFAULT_ORDER="XYZ";var ur=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},sg=0,Tf=new V,qs=new oi,vn=new We,xo=new V,Xr=new V,rg=new V,ag=new oi,Ef=new V(1,0,0),Af=new V(0,1,0),Rf=new V(0,0,1),Cf={type:"added"},og={type:"removed"},js={type:"childadded",child:null},oh={type:"childremoved",child:null},lh=!0,ch=!0,At=class s extends an{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:sg++}),this.uuid=Qi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let e=new V,t=new ki,i=new oi,n=new V(1,1,1);function r(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:n},modelViewMatrix:{value:new We},normalMatrix:{value:new qe}}),this.matrix=new We,this.matrixWorld=new We,this.matrixAutoUpdate=lh,this.matrixWorldAutoUpdate=ch,this.matrixWorldNeedsUpdate=!1,this.layers=new ur,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return qs.setFromAxisAngle(e,t),this.quaternion.multiply(qs),this}rotateOnWorldAxis(e,t){return qs.setFromAxisAngle(e,t),this.quaternion.premultiply(qs),this}rotateX(e){return this.rotateOnAxis(Ef,e)}rotateY(e){return this.rotateOnAxis(Af,e)}rotateZ(e){return this.rotateOnAxis(Rf,e)}translateOnAxis(e,t){return Tf.copy(e).applyQuaternion(this.quaternion),this.position.add(Tf.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Ef,e)}translateY(e){return this.translateOnAxis(Af,e)}translateZ(e){return this.translateOnAxis(Rf,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(vn.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?xo.copy(e):xo.set(e,t,i);let n=this.parent;this.updateWorldMatrix(!0,!1),Xr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?vn.lookAt(Xr,xo,this.up):vn.lookAt(xo,Xr,this.up),this.quaternion.setFromRotationMatrix(vn),n&&(vn.extractRotation(n.matrixWorld),qs.setFromRotationMatrix(vn),this.quaternion.premultiply(qs.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Ge("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Cf),js.child=e,this.dispatchEvent(js),js.child=null):Ge("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(og),oh.child=e,this.dispatchEvent(oh),oh.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),vn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),vn.multiply(e.parent.matrixWorld)),e.applyMatrix4(vn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Cf),js.child=e,this.dispatchEvent(js),js.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,n=this.children.length;i<n;i++){let a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let n=this.children;for(let r=0,a=n.length;r<a;r++)n[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Xr,e,rg),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Xr,ag,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let i=0,n=t.length;i<n;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,n=t.length;i<n;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,i=e.y,n=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*i-r[8]*n,r[13]+=i-r[1]*t-r[5]*i-r[9]*n,r[14]+=n-r[2]*t-r[6]*i-r[10]*n}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,n=t.length;i<n;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1)===!0&&(i=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,i)}return i}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let n={};n.uuid=this.uuid,n.type=this.type,n.name=this.name,n.castShadow=this.castShadow,n.receiveShadow=this.receiveShadow,n.visible=this.visible,n.frustumCulled=this.frustumCulled,n.renderOrder=this.renderOrder,n.static=this.static,n.matrixAutoUpdate=this.matrixAutoUpdate,n.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(n.userData=this.userData),n.layers=this.layers.mask,n.matrix=this.matrix.toArray(),n.up=this.up.toArray(),this.pivot!==null&&(n.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(n.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(n.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(n.count=this.count),this.isInstancedMesh&&(n.type="InstancedMesh",n.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(n.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(n.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(n.type="BatchedMesh",n.perObjectFrustumCulled=this.perObjectFrustumCulled,n.sortObjects=this.sortObjects,n.drawRanges=this._drawRanges,n.reservedRanges=this._reservedRanges,n.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),n.instanceInfo=this._instanceInfo.map(o=>({...o})),n.availableInstanceIds=this._availableInstanceIds.slice(),n.availableGeometryIds=this._availableGeometryIds.slice(),n.nextIndexStart=this._nextIndexStart,n.nextVertexStart=this._nextVertexStart,n.geometryCount=this._geometryCount,n.maxInstanceCount=this._maxInstanceCount,n.maxVertexCount=this._maxVertexCount,n.maxIndexCount=this._maxIndexCount,n.geometryInitialized=this._geometryInitialized,n.matricesTexture=this._matricesTexture.toJSON(e),n.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(n.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(n.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(n.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?n.background=this.background.toJSON():this.background.isTexture&&(n.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(n.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){n.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(n.bindMode=this.bindMode,n.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),n.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));n.material=o}else n.material=r(e.materials,this.material);if(this.children.length>0){n.children=[];for(let o=0;o<this.children.length;o++)n.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){n.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];n.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),u=a(e.shapes),d=a(e.skeletons),f=a(e.animations),p=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),d.length>0&&(i.skeletons=d),f.length>0&&(i.animations=f),p.length>0&&(i.nodes=p)}return i.object=n,i;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let n=e.children[i];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Ni('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),lh}static set DEFAULT_MATRIX_AUTO_UPDATE(e){Ni('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),lh=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Ni('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),ch}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){Ni('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),ch=e}};At.DEFAULT_UP=new V(0,1,0);var mi=class extends At{constructor(){super(),this.isGroup=!0,this.type="Group"}},lg={type:"move"},dr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new mi,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new mi,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new V,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new V),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new mi,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new V,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new V,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let n=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let _ of e.hand.values()){let g=t.getJointPose(_,i),m=this._getHandJoint(c,_);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,p=.005;c.inputState.pinching&&d>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(n=t.getPose(e.targetRaySpace,i),n===null&&r!==null&&(n=r),n!==null&&(o.matrix.fromArray(n.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,n.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(n.linearVelocity)):o.hasLinearVelocity=!1,n.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(n.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(lg)))}return o!==null&&(o.visible=n!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new mi;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}},Jp={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ji={h:0,s:0,l:0},ps={h:0,s:0,l:0};function hh(s,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?s+(e-s)*6*t:t<1/2?e:t<2/3?s+(e-s)*6*(2/3-t):s}var Ue=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let n=e;n&&n.isColor?this.copy(n):typeof n=="number"?this.setHex(n):typeof n=="string"&&this.setStyle(n)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Tt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,et.colorSpaceToWorking(this,t),this}setRGB(e,t,i,n=et.workingColorSpace){return this.r=e,this.g=t,this.b=i,et.colorSpaceToWorking(this,n),this}setHSL(e,t,i,n=et.workingColorSpace){if(e=yu(e,1),t=$e(t,0,1),i=$e(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,a=2*i-r;this.r=hh(a,r,e+1/3),this.g=hh(a,r,e),this.b=hh(a,r,e-1/3)}return et.colorSpaceToWorking(this,n),this}setStyle(e,t=Tt){function i(r){r!==void 0&&parseFloat(r)<1&&Ne("Color: Alpha component of "+e+" will be ignored.")}let n;if(n=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=n[1],o=n[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Ne("Color: Unknown color model "+e)}}else if(n=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=n[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);Ne("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Tt){let i=Jp[e.toLowerCase()];return i!==void 0?this.setHex(i,t):Ne("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=wn(e.r),this.g=wn(e.g),this.b=wn(e.b),this}copyLinearToSRGB(e){return this.r=nr(e.r),this.g=nr(e.g),this.b=nr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Tt){return et.workingToColorSpace(ai.copy(this),e),Math.round($e(ai.r*255,0,255))*65536+Math.round($e(ai.g*255,0,255))*256+Math.round($e(ai.b*255,0,255))}getHexString(e=Tt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=et.workingColorSpace){et.workingToColorSpace(ai.copy(this),t);let i=ai.r,n=ai.g,r=ai.b,a=Math.max(i,n,r),o=Math.min(i,n,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case i:l=(n-r)/u+(n<r?6:0);break;case n:l=(r-i)/u+2;break;case r:l=(i-n)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=et.workingColorSpace){return et.workingToColorSpace(ai.copy(this),t),e.r=ai.r,e.g=ai.g,e.b=ai.b,e}getStyle(e=Tt){et.workingToColorSpace(ai.copy(this),e);let t=ai.r,i=ai.g,n=ai.b;return e!==Tt?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${n.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(n*255)})`}offsetHSL(e,t,i){return this.getHSL(ji),this.setHSL(ji.h+e,ji.s+t,ji.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(ji),e.getHSL(ps),ji.s===0&&(ji.h=ps.h),ps.s===0&&(ps.h=ji.h);let i=ra(ji.h,ps.h,t),n=ra(ji.s,ps.s,t),r=ra(ji.l,ps.l,t);return this.setHSL(i,n,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,n=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*n,this.g=r[1]*t+r[4]*i+r[7]*n,this.b=r[2]*t+r[5]*i+r[8]*n,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ai=new Ue;Ue.NAMES=Jp;var Jn=class extends At{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ki,this.environmentIntensity=1,this.environmentRotation=new ki,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Xi=new V,xn=new V,uh=new V,_n=new V,Xs=new V,Ks=new V,Lf=new V,dh=new V,fh=new V,ph=new V,mh=new tt,gh=new tt,bh=new tt,ua=class s{constructor(e=new V,t=new V,i=new V){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,n){n.subVectors(i,t),Xi.subVectors(e,t),n.cross(Xi);let r=n.lengthSq();return r>0?n.multiplyScalar(1/Math.sqrt(r)):n.set(0,0,0)}static getBarycoord(e,t,i,n,r){Xi.subVectors(n,t),xn.subVectors(i,t),uh.subVectors(e,t);let a=Xi.dot(Xi),o=Xi.dot(xn),l=Xi.dot(uh),c=xn.dot(xn),h=xn.dot(uh),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(c*l-o*h)*d,p=(a*h-o*l)*d;return r.set(1-f-p,p,f)}static containsPoint(e,t,i,n){return this.getBarycoord(e,t,i,n,_n)===null?!1:_n.x>=0&&_n.y>=0&&_n.x+_n.y<=1}static getInterpolation(e,t,i,n,r,a,o,l){return this.getBarycoord(e,t,i,n,_n)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,_n.x),l.addScaledVector(a,_n.y),l.addScaledVector(o,_n.z),l)}static getInterpolatedAttribute(e,t,i,n,r,a){return mh.setScalar(0),gh.setScalar(0),bh.setScalar(0),mh.fromBufferAttribute(e,t),gh.fromBufferAttribute(e,i),bh.fromBufferAttribute(e,n),a.setScalar(0),a.addScaledVector(mh,r.x),a.addScaledVector(gh,r.y),a.addScaledVector(bh,r.z),a}static isFrontFacing(e,t,i,n){return Xi.subVectors(i,t),xn.subVectors(e,t),Xi.cross(xn).dot(n)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,n){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[n]),this}setFromAttributeAndIndices(e,t,i,n){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,n),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Xi.subVectors(this.c,this.b),xn.subVectors(this.a,this.b),Xi.cross(xn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return s.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return s.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,n,r){return s.getInterpolation(e,this.a,this.b,this.c,t,i,n,r)}containsPoint(e){return s.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return s.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,n=this.b,r=this.c,a,o;Xs.subVectors(n,i),Ks.subVectors(r,i),dh.subVectors(e,i);let l=Xs.dot(dh),c=Ks.dot(dh);if(l<=0&&c<=0)return t.copy(i);fh.subVectors(e,n);let h=Xs.dot(fh),u=Ks.dot(fh);if(h>=0&&u<=h)return t.copy(n);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),t.copy(i).addScaledVector(Xs,a);ph.subVectors(e,r);let f=Xs.dot(ph),p=Ks.dot(ph);if(p>=0&&f<=p)return t.copy(r);let _=f*c-l*p;if(_<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(i).addScaledVector(Ks,o);let g=h*p-f*u;if(g<=0&&u-h>=0&&f-p>=0)return Lf.subVectors(r,n),o=(u-h)/(u-h+(f-p)),t.copy(n).addScaledVector(Lf,o);let m=1/(g+_+d);return a=_*m,o=d*m,t.copy(i).addScaledVector(Xs,a).addScaledVector(Ks,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Ai=class{constructor(e=new V(1/0,1/0,1/0),t=new V(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(Ki.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(Ki.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=Ki.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Ki):Ki.fromBufferAttribute(r,a),Ki.applyMatrix4(e.matrixWorld),this.expandByPoint(Ki);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),_o.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),_o.copy(i.boundingBox)),_o.applyMatrix4(e.matrixWorld),this.union(_o)}let n=e.children;for(let r=0,a=n.length;r<a;r++)this.expandByObject(n[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,Ki),Ki.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(Kr),yo.subVectors(this.max,Kr),Ys.subVectors(e.a,Kr),Js.subVectors(e.b,Kr),$s.subVectors(e.c,Kr),!vh(cg,Ys,Js,$s,yo)))return!1;qn.subVectors(Js,Ys),jn.subVectors($s,Js),ms.subVectors(Ys,$s);let t=[0,-qn.z,qn.y,0,-jn.z,jn.y,0,-ms.z,ms.y,qn.z,0,-qn.x,jn.z,0,-jn.x,ms.z,0,-ms.x,-qn.y,qn.x,0,-jn.y,jn.x,0,-ms.y,ms.x,0];return vh(t,Ys,Js,$s,yo)?(Mo.crossVectors(qn,jn),t=[Mo.x,Mo.y,Mo.z],vh(t,Ys,Js,$s,yo)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Ki).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Ki).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(yn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),yn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),yn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),yn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),yn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),yn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),yn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),yn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(yn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},yn=[new V,new V,new V,new V,new V,new V,new V,new V],Ki=new V,_o=new Ai,Ys=new V,Js=new V,$s=new V,qn=new V,jn=new V,ms=new V,Kr=new V,yo=new V,Mo=new V,gs=new V,cg=[1,0,0,0,1,0,0,0,1];function vh(s,e,t,i,n){for(let r=0,a=s.length-3;r<=a;r+=3){gs.fromArray(s,r);let o=n.x*Math.abs(gs.x)+n.y*Math.abs(gs.y)+n.z*Math.abs(gs.z),l=e.dot(gs),c=t.dot(gs),h=i.dot(gs);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var Ut=new V,So=new we,hg=0,Yt=class extends an{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:hg++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=vu,this.updateRanges=[],this.gpuType=xi,this.version=0,this._normalizationScale=e!==void 0?bc(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let n=0,r=this.itemSize;n<r;n++)this.array[e+n]=t.array[i+n];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)So.fromBufferAttribute(this,t),So.applyMatrix3(e),this.setXY(t,So.x,So.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)Ut.fromBufferAttribute(this,t),Ut.applyMatrix3(e),this.setXYZ(t,Ut.x,Ut.y,Ut.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)Ut.fromBufferAttribute(this,t),Ut.applyMatrix4(e),this.setXYZ(t,Ut.x,Ut.y,Ut.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Ut.fromBufferAttribute(this,t),Ut.applyNormalMatrix(e),this.setXYZ(t,Ut.x,Ut.y,Ut.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Ut.fromBufferAttribute(this,t),Ut.transformDirection(e),this.setXYZ(t,Ut.x,Ut.y,Ut.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=n,this}setXYZW(e,t,i,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=n,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Mu(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Su(e,this.array)}};var fr=class extends Yt{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var pr=class extends Yt{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var Et=class extends Yt{constructor(e,t,i){super(new Float32Array(e),t,i)}},ug=new Ai,Yr=new V,xh=new V,_i=class{constructor(e=new V,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):ug.setFromPoints(e).getCenter(i);let n=0;for(let r=0,a=e.length;r<a;r++)n=Math.max(n,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(n),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Yr.subVectors(e,this.center);let t=Yr.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),n=(i-this.radius)*.5;this.center.addScaledVector(Yr,n/i),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(xh.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Yr.copy(e.center).add(xh)),this.expandByPoint(Yr.copy(e.center).sub(xh))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},dg=0,Pi=new We,_h=new At,Zs=new V,Ei=new Ai,Jr=new Ai,tn=new V,wo=new V,To=new V,Zt=class s extends an{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:dg++}),this.uuid=Qi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(k0(e)?pr:fr)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new qe().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let n=this.attributes.tangent;return n!==void 0&&(n.transformDirection(e),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Pi.makeRotationFromQuaternion(e),this.applyMatrix4(Pi),this}rotateX(e){return Pi.makeRotationX(e),this.applyMatrix4(Pi),this}rotateY(e){return Pi.makeRotationY(e),this.applyMatrix4(Pi),this}rotateZ(e){return Pi.makeRotationZ(e),this.applyMatrix4(Pi),this}translate(e,t,i){return Pi.makeTranslation(e,t,i),this.applyMatrix4(Pi),this}scale(e,t,i){return Pi.makeScale(e,t,i),this.applyMatrix4(Pi),this}lookAt(e){return _h.lookAt(e),_h.updateMatrix(),this.applyMatrix4(_h.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Zs).negate(),this.translate(Zs.x,Zs.y,Zs.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let n=0,r=e.length;n<r;n++){let a=e[n];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Et(i,3))}else{let i=Math.min(e.length,t.count);for(let n=0;n<i;n++){let r=e[n];t.setXYZ(n,r.x,r.y,r.z||0)}e.length>t.count&&Ne("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ai);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ge("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new V(-1/0,-1/0,-1/0),new V(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,n=t.length;i<n;i++){let r=t[i];Ei.setFromBufferAttribute(r),this.morphTargetsRelative?(wo.addVectors(this.boundingBox.min,Ei.min),To.addVectors(this.boundingBox.max,Ei.max),this.boundingBox.expandByPoint(wo),this.boundingBox.expandByPoint(To)):(this.boundingBox.expandByPoint(Ei.min),this.boundingBox.expandByPoint(Ei.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ge('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new _i);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ge("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new V,1/0);return}if(e){let i=this.boundingSphere.center;if(Ei.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Jr.setFromBufferAttribute(o),this.morphTargetsRelative?(wo.addVectors(Ei.min,Jr.min),To.addVectors(Ei.max,Jr.max),Ei.expandByPoint(wo),Ei.expandByPoint(To)):(Ei.expandByPoint(Jr.min),Ei.expandByPoint(Jr.max))}Ei.getCenter(i);let n=0;for(let r=0,a=e.count;r<a;r++)tn.fromBufferAttribute(e,r),n=Math.max(n,i.distanceToSquared(tn));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)tn.fromBufferAttribute(o,c),l&&(Zs.fromBufferAttribute(e,c),tn.add(Zs)),n=Math.max(n,i.distanceToSquared(tn))}this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&Ge('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Ge("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,n=t.normal,r=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new Yt(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(i.count);for(let G=0;G<i.count;G++)o[G]=new V,l[G]=new V;let h=new V,u=new V,d=new V,f=new we,p=new we,_=new we,g=new V,m=new V;function y(G,C,P){c[G]=c[C]=c[P]=1,h.fromBufferAttribute(i,G),u.fromBufferAttribute(i,C),d.fromBufferAttribute(i,P),f.fromBufferAttribute(r,G),p.fromBufferAttribute(r,C),_.fromBufferAttribute(r,P),u.sub(h),d.sub(h),p.sub(f),_.sub(f);let K=1/(p.x*_.y-_.x*p.y);isFinite(K)&&(g.copy(u).multiplyScalar(_.y).addScaledVector(d,-p.y).multiplyScalar(K),m.copy(d).multiplyScalar(p.x).addScaledVector(u,-_.x).multiplyScalar(K),o[G].add(g),o[C].add(g),o[P].add(g),l[G].add(m),l[C].add(m),l[P].add(m))}let M=this.groups;M.length===0&&(M=[{start:0,count:e.count}]);for(let G=0,C=M.length;G<C;++G){let P=M[G],K=P.start,U=P.count;for(let X=K,Z=Math.min(e.count,K+U);X<Z;X+=3)y(e.getX(X+0),e.getX(X+1),e.getX(X+2))}let x=new V,E=new V,T=new V,b=new V;function A(G){T.fromBufferAttribute(n,G),b.copy(T);let C=o[G];x.copy(C),x.sub(T.multiplyScalar(T.dot(C))).normalize(),x.lengthSq()===0&&(Math.abs(b.x)<.9?x.set(1,0,0):x.set(0,1,0),x.crossVectors(b,x).normalize()),E.crossVectors(b,C);let K=E.dot(l[G])<0?-1:1;a.setXYZW(G,x.x,x.y,x.z,K)}for(let G=0,C=i.count;G<C;++G)c[G]&&A(G);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new Yt(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let d=0,f=i.count;d<f;d++)i.setXYZ(d,0,0,0);let n=new V,r=new V,a=new V,o=new V,l=new V,c=new V,h=new V,u=new V;if(e)for(let d=0,f=e.count;d<f;d+=3){let p=e.getX(d+0),_=e.getX(d+1),g=e.getX(d+2);n.fromBufferAttribute(t,p),r.fromBufferAttribute(t,_),a.fromBufferAttribute(t,g),h.subVectors(a,r),u.subVectors(n,r),h.cross(u),o.fromBufferAttribute(i,p),l.fromBufferAttribute(i,_),c.fromBufferAttribute(i,g),o.add(h),l.add(h),c.add(h),i.setXYZ(p,o.x,o.y,o.z),i.setXYZ(_,l.x,l.y,l.z),i.setXYZ(g,c.x,c.y,c.z)}else for(let d=0,f=t.count;d<f;d+=3)n.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),h.subVectors(a,r),u.subVectors(n,r),h.cross(u),i.setXYZ(d+0,h.x,h.y,h.z),i.setXYZ(d+1,h.x,h.y,h.z),i.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)tn.fromBufferAttribute(e,t),tn.normalize(),e.setXYZ(t,tn.x,tn.y,tn.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h),f=0,p=0;for(let _=0,g=l.length;_<g;_++){o.isInterleavedBufferAttribute?f=l[_]*o.data.stride+o.offset:f=l[_]*h;for(let m=0;m<h;m++)d[p++]=c[f++]}return new Yt(d,h,u)}if(this.index===null)return Ne("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new s,i=this.index.array,n=this.attributes;for(let o in n){let l=n[o],c=e(l,i);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=e(d,i);l.push(f)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let n={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(e.data))}h.length>0&&(n[l]=h,r=!0)}r&&(e.data.morphAttributes=n,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let n=e.attributes;for(let c in n){let h=n[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},mr=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=vu,this.updateRanges=[],this.version=0,this.uuid=Qi()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,i){e*=this.stride,i*=t.stride;for(let n=0,r=this.stride;n<r;n++)this.array[e+n]=t.array[i+n];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Pf(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let i=new this.array.constructor(e.arrayBuffers[t]),n=new this.constructor(i,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Pf(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let i={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return i.usage=this.usage,i}};function Pf(s){return s.buffer._uuid===void 0&&(s.buffer._uuid=Qi()),s.byteOffset===0&&s.byteLength===s.buffer.byteLength?s.buffer._uuid:s.buffer._uuid+":"+s.byteOffset+":"+s.byteLength}var pi=new V,gr=class s{constructor(e,t,i,n=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=i,this.normalized=n,this._normalizationScale=e!==void 0?bc(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,i=this.data.count;t<i;t++)pi.fromBufferAttribute(this,t),pi.applyMatrix4(e),this.setXYZ(t,pi.x,pi.y,pi.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)pi.fromBufferAttribute(this,t),pi.applyNormalMatrix(e),this.setXYZ(t,pi.x,pi.y,pi.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)pi.fromBufferAttribute(this,t),pi.transformDirection(e),this.setXYZ(t,pi.x,pi.y,pi.z);return this}getComponent(e,t){let i=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.data.array[e*this.data.stride+this.offset+t]=i,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=i,this}setXYZ(e,t,i,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=n,this}setXYZW(e,t,i,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i),n=this._normalize(n),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=n,this.data.array[e+3]=r,this}clone(e){if(e===void 0){ca("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let n=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[n+r])}return new Yt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new s(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){ca("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let n=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[n+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Mu(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Su(e,this.data.array)}},yh=new V,fg=new V,pg=new qe,Yi=class{constructor(e=new V(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,n){return this.normal.set(e,t,i),this.constant=n,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let n=yh.subVectors(i,t).cross(fg.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(n,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){let n=e.delta(yh),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return i===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(n,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||pg.getNormalMatrix(e),n=this.coplanarPoint(yh).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-n.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},mg=0,gi=class extends an{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:mg++}),this.uuid=Qi(),this.name="",this.type="Material",this.blending=Rr,this.side=cn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Zh,this.blendDst=Qh,this.blendEquation=Cs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ue(0,0,0),this.blendAlpha=0,this.depthFunc=rr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=zp,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=$o,this.stencilZFail=$o,this.stencilZPass=$o,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){Ne(`Material: parameter '${t}' has value of undefined.`);continue}let n=this[t];if(n===void 0){Ne(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}n&&n.isColor?n.set(i):n&&n.isVector2&&i&&i.isVector2||n&&n.isEuler&&i&&i.isEuler||n&&n.isVector3&&i&&i.isVector3?n.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function n(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=n(e.textures),a=n(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Ue().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new Yi().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new we().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new we().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let n=t.length;i=new Array(n);for(let r=0;r!==n;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var Mn=new V,Mh=new V,Eo=new V,Ao=new V,$n=class{constructor(e=new V,t=new V(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Mn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Mn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Mn.copy(this.origin).addScaledVector(this.direction,t),Mn.distanceToSquared(e))}distanceSqToSegment(e,t,i,n){Mh.copy(e).add(t).multiplyScalar(.5),Eo.copy(t).sub(e).normalize(),Ao.copy(this.origin).sub(Mh);let r=e.distanceTo(t)*.5,a=-this.direction.dot(Eo),o=Ao.dot(this.direction),l=-Ao.dot(Eo),c=Ao.lengthSq(),h=Math.abs(1-a*a),u,d,f,p;if(h>0)if(u=a*l-o,d=a*o-l,p=r*h,u>=0)if(d>=-p)if(d<=p){let _=1/h;u*=_,d*=_,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-p?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=p?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),n&&n.copy(Mh).addScaledVector(Eo,d),f}intersectSphere(e,t){if(e.radius<0)return null;Mn.subVectors(e.center,this.origin);let i=Mn.dot(this.direction),n=Mn.dot(Mn)-i*i,r=e.radius*e.radius;if(n>r)return null;let a=Math.sqrt(r-n),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,n,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(i=(e.min.x-d.x)*c,n=(e.max.x-d.x)*c):(i=(e.max.x-d.x)*c,n=(e.min.x-d.x)*c),h>=0?(r=(e.min.y-d.y)*h,a=(e.max.y-d.y)*h):(r=(e.max.y-d.y)*h,a=(e.min.y-d.y)*h),i>a||r>n||((r>i||isNaN(i))&&(i=r),(a<n||isNaN(n))&&(n=a),u>=0?(o=(e.min.z-d.z)*u,l=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,l=(e.min.z-d.z)*u),i>l||o>n)||((o>i||i!==i)&&(i=o),(l<n||n!==n)&&(n=l),n<0)?null:this.at(i>=0?i:n,t)}intersectsBox(e){return this.intersectBox(e,Mn)!==null}intersectTriangle(e,t,i,n,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,_=t.y-a.y,g=t.z-a.z,m=i.x-a.x,y=i.y-a.y,M=i.z-a.z,x=Math.abs(l),E=Math.abs(c),T=Math.abs(h),b,A,G,C,P,K,U,X,Z,se,Y,ae;if(x>=E&&x>=T?(G=l,K=u,Z=p,ae=m,l>=0?(b=c,A=h,C=d,P=f,U=_,X=g,se=y,Y=M):(b=h,A=c,C=f,P=d,U=g,X=_,se=M,Y=y)):E>=T?(G=c,K=d,Z=_,ae=y,c>=0?(b=h,A=l,C=f,P=u,U=g,X=p,se=M,Y=m):(b=l,A=h,C=u,P=f,U=p,X=g,se=m,Y=M)):(G=h,K=f,Z=g,ae=M,h>=0?(b=l,A=c,C=u,P=d,U=p,X=_,se=m,Y=y):(b=c,A=l,C=d,P=u,U=_,X=p,se=y,Y=m)),G===0)return null;let te=b/G,de=A/G,ye=1/G,Re=C-te*K,Xe=P-de*K,oe=U-te*Z,ve=X-de*Z,Ce=se-te*ae,Oe=Y-de*ae,Me=Ce*ve-Oe*oe,je=Re*Oe-Xe*Ce,Lt=oe*Xe-ve*Re;if(n){if(Me<0||je<0||Lt<0)return null}else if((Me<0||je<0||Lt<0)&&(Me>0||je>0||Lt>0))return null;let Be=Me+je+Lt;if(Be===0)return null;let ht=ye*(Me*K+je*Z+Lt*ae);return(Be>0?ht<0:ht>0)?null:this.at(ht/Be,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ri=class extends gi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ue(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ki,this.combine=Il,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},If=new We,bs=new $n,Ro=new _i,Df=new V,Co=new V,Lo=new V,Po=new V,Nf=new V,kf=new V,Of=new V,Io=new we,Do=new we,No=new we,Sh=new tt,ko=new tt,Ff=new V,Oo=new V,ct=class extends At{constructor(e=new Zt,t=new Ri){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let n=t[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=n.length;r<a;r++){let o=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,i){let n=this.geometry,r=n.attributes[e],a=n.morphAttributes[e],o=n.morphTargetsRelative;i.fromBufferAttribute(r,t);let l=this.morphTargetInfluences;if(a&&l){ko.setScalar(0);for(let c=0,h=a.length;c<h;c++){let u=l[c];u!==0&&(Sh.fromBufferAttribute(a[c],t),o?ko.addScaledVector(Sh,u):ko.addScaledVector(Sh.sub(i),u))}i.add(ko)}return i}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,n=this.material,r=this.matrixWorld;n!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Ro.copy(i.boundingSphere),Ro.applyMatrix4(r),bs.copy(e.ray).recast(e.near),!(Ro.containsPoint(bs.origin)===!1&&(bs.intersectSphere(Ro,Df)===null||bs.origin.distanceToSquared(Df)>(e.far-e.near)**2))&&(If.copy(r).invert(),bs.copy(e.ray).applyMatrix4(If),!(i.boundingBox!==null&&bs.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,bs)))}_computeIntersections(e,t,i){let n,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,_=d.length;p<_;p++){let g=d[p],m=a[g.materialIndex],y=Math.max(g.start,f.start),M=Math.min(o.count,Math.min(g.start+g.count,f.start+f.count));for(let x=y,E=M;x<E;x+=3){let T=o.getX(x),b=o.getX(x+1),A=o.getX(x+2);n=Fo(this,m,e,i,c,h,u,T,b,A),n&&(n.faceIndex=Math.floor(x/3),n.face.materialIndex=g.materialIndex,t.push(n))}}else{let p=Math.max(0,f.start),_=Math.min(o.count,f.start+f.count);for(let g=p,m=_;g<m;g+=3){let y=o.getX(g),M=o.getX(g+1),x=o.getX(g+2);n=Fo(this,a,e,i,c,h,u,y,M,x),n&&(n.faceIndex=Math.floor(g/3),t.push(n))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,_=d.length;p<_;p++){let g=d[p],m=a[g.materialIndex],y=Math.max(g.start,f.start),M=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let x=y,E=M;x<E;x+=3){let T=x,b=x+1,A=x+2;n=Fo(this,m,e,i,c,h,u,T,b,A),n&&(n.faceIndex=Math.floor(x/3),n.face.materialIndex=g.materialIndex,t.push(n))}}else{let p=Math.max(0,f.start),_=Math.min(l.count,f.start+f.count);for(let g=p,m=_;g<m;g+=3){let y=g,M=g+1,x=g+2;n=Fo(this,a,e,i,c,h,u,y,M,x),n&&(n.faceIndex=Math.floor(g/3),t.push(n))}}}};function gg(s,e,t,i,n,r,a,o){let l;if(e.side===Qt?l=i.intersectTriangle(a,r,n,!0,o):l=i.intersectTriangle(n,r,a,e.side===cn,o),l===null)return null;Oo.copy(o),Oo.applyMatrix4(s.matrixWorld);let c=t.ray.origin.distanceTo(Oo);return c<t.near||c>t.far?null:{distance:c,point:Oo.clone(),object:s}}function Fo(s,e,t,i,n,r,a,o,l,c){s.getVertexAttribute("position",o,Co),s.getVertexAttribute("position",l,Lo),s.getVertexAttribute("position",c,Po);let h=gg(s,e,t,i,Co,Lo,Po,Ff);if(h){let u=new V;ua.getBarycoord(Ff,Co,Lo,Po,u),n&&(s.getVertexAttribute("uv",o,Io),s.getVertexAttribute("uv",l,Do),s.getVertexAttribute("uv",c,No),h.uv=new we().addScaledVector(Io,u.x).addScaledVector(Do,u.y).addScaledVector(No,u.z)),r&&(s.getVertexAttribute("uv1",o,Io),s.getVertexAttribute("uv1",l,Do),s.getVertexAttribute("uv1",c,No),h.uv1=new we().addScaledVector(Io,u.x).addScaledVector(Do,u.y).addScaledVector(No,u.z)),a&&(s.getVertexAttribute("normal",o,Nf),s.getVertexAttribute("normal",l,kf),s.getVertexAttribute("normal",c,Of),h.normal=new V().addScaledVector(Nf,u.x).addScaledVector(kf,u.y).addScaledVector(Of,u.z),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:l,c,normal:new V,materialIndex:0};ua.getNormal(Co,Lo,Po,d.normal),h.face=d,h.barycoord=u}return h}var $r=new tt,Uf=new tt,Bf=new tt,zf=new tt,Zr=new tt,Uo=new V,wh=new _i,Gf=new We,Th=new $n,da=class extends ct{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Ih,this.bindMatrix=new We,this.bindMatrixInverse=new We,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Ai),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let i=0;i<t.count;i++)this.getVertexPosition(i,Uo),this.boundingBox.expandByPoint(Uo)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new _i),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let i=0;i<t.count;i++)this.getVertexPosition(i,Uo),this.boundingSphere.expandByPoint(Uo)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}raycast(e,t){let i=this.material,n=this.matrixWorld;i!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),wh.copy(this.boundingSphere),wh.applyMatrix4(n),e.ray.intersectsSphere(wh)!==!1&&(Gf.copy(n).invert(),Th.copy(e.ray).applyMatrix4(Gf),!(this.boundingBox!==null&&Th.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,Th)))}getVertexAttribute(e,t,i){return super.getVertexAttribute(e,t,i),e==="position"?this.applyBoneTransform(t,i):(e==="normal"||e==="tangent")&&(Zr.set(i.x,i.y,i.z,0),this.applyBoneTransform(t,Zr),i.x=Zr.x,i.y=Zr.y,i.z=Zr.z),i}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new tt,t=this.geometry.attributes.skinWeight;for(let i=0,n=t.count;i<n;i++){e.fromBufferAttribute(t,i);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(i,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Ih?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Op?this.bindMatrixInverse.copy(this.bindMatrix).invert():Ne("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let i=this.skeleton,n=this.geometry;Uf.fromBufferAttribute(n.attributes.skinIndex,e),Bf.fromBufferAttribute(n.attributes.skinWeight,e),t.isVector4?($r.copy(t),t.set(0,0,0,0)):($r.set(t.x,t.y,t.z,1),t.set(0,0,0)),$r.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let a=Bf.getComponent(r);if(a!==0){let o=Uf.getComponent(r);zf.copy($r).applyMatrix4(i.boneInverses[o]).applyMatrix4(i.bones[o].matrixWorld),t.addScaledVector(zf,a)}}return t.isVector4&&(t.w=$r.w),t.applyMatrix4(this.bindMatrixInverse)}},br=class extends At{constructor(){super(),this.isBone=!0,this.type="Bone"}},Zn=class extends kt{constructor(e=null,t=1,i=1,n,r,a,o,l,c=yt,h=yt,u,d){super(null,a,o,l,c,h,n,r,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Hf=new We,bg=new We,fa=class s{constructor(e=[],t=[]){this.uuid=Qi(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){Ne("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let i=0,n=this.bones.length;i<n;i++)this.boneInverses.push(new We)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let i=new We;this.bones[e]&&i.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(i)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let i=this.bones[e];i&&i.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let i=this.bones[e];i&&(i.parent&&i.parent.isBone?(i.matrix.copy(i.parent.matrixWorld).invert(),i.matrix.multiply(i.matrixWorld)):i.matrix.copy(i.matrixWorld),i.matrix.decompose(i.position,i.quaternion,i.scale))}}update(){let e=this.bones,t=this.boneInverses,i=this.boneMatrices,n=this.boneTexture;for(let r=0,a=e.length;r<a;r++){let o=e[r]?e[r].matrixWorld:bg;Hf.multiplyMatrices(o,t[r]),Hf.toArray(i,r*16)}n!==null&&(n.needsUpdate=!0)}clone(){return new s(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let i=new Zn(t,e,e,Fi,xi);return i.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=i,this}getBoneByName(e){for(let t=0,i=this.bones.length;t<i;t++){let n=this.bones[t];if(n.name===e)return n}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let i=0,n=e.bones.length;i<n;i++){let r=e.bones[i],a=t[r];a===void 0&&(Ne("Skeleton: No bone found with UUID:",r),a=new br),this.bones.push(a),this.boneInverses.push(new We().fromArray(e.boneInverses[i]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,i=this.boneInverses;for(let n=0,r=t.length;n<r;n++){let a=t[n];e.bones.push(a.uuid);let o=i[n];e.boneInverses.push(o.toArray())}return e}},Tn=class extends Yt{constructor(e,t,i,n=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=n}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Qs=new We,Vf=new We,Bo=[],Wf=new Ai,vg=new We,Qr=new ct,ea=new _i,En=class extends ct{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Tn(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let n=0;n<i;n++)this.setMatrixAt(n,vg)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Ai),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Qs),Wf.copy(e.boundingBox).applyMatrix4(Qs),this.boundingBox.union(Wf)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new _i),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Qs),ea.copy(e.boundingSphere).applyMatrix4(Qs),this.boundingSphere.union(ea)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let i=t.morphTargetInfluences,n=this.morphTexture.source.data.data,r=i.length+1,a=e*r+1;for(let o=0;o<i.length;o++)i[o]=n[a+o]}raycast(e,t){let i=this.matrixWorld,n=this.count;if(Qr.geometry=this.geometry,Qr.material=this.material,Qr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ea.copy(this.boundingSphere),ea.applyMatrix4(i),e.ray.intersectsSphere(ea)!==!1))for(let r=0;r<n;r++){this.getMatrixAt(r,Qs),Vf.multiplyMatrices(i,Qs),Qr.matrixWorld=Vf,Qr.raycast(e,Bo);for(let a=0,o=Bo.length;a<o;a++){let l=Bo[a];l.instanceId=r,l.object=this,t.push(l)}Bo.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Tn(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let i=t.morphTargetInfluences,n=i.length+1;this.morphTexture===null&&(this.morphTexture=new Zn(new Float32Array(n*this.count),n,this.count,Fl,xi));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<i.length;c++)a+=i[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=n*e;return r[l]=o,r.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},vs=new _i,xg=new we(.5,.5),zo=new V,Qn=class{constructor(e=new Yi,t=new Yi,i=new Yi,n=new Yi,r=new Yi,a=new Yi){this.planes=[e,t,i,n,r,a]}set(e,t,i,n,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(n),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=Di,i=!1){let n=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],f=r[7],p=r[8],_=r[9],g=r[10],m=r[11],y=r[12],M=r[13],x=r[14],E=r[15];if(n[0].setComponents(c-a,f-h,m-p,E-y).normalize(),n[1].setComponents(c+a,f+h,m+p,E+y).normalize(),n[2].setComponents(c+o,f+u,m+_,E+M).normalize(),n[3].setComponents(c-o,f-u,m-_,E-M).normalize(),i)n[4].setComponents(l,d,g,x).normalize(),n[5].setComponents(c-l,f-d,m-g,E-x).normalize();else if(n[4].setComponents(c-l,f-d,m-g,E-x).normalize(),t===Di)n[5].setComponents(c+l,f+d,m+g,E+x).normalize();else if(t===or)n[5].setComponents(l,d,g,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),vs.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),vs.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(vs)}intersectsSprite(e){vs.center.set(0,0,0);let t=xg.distanceTo(e.center);return vs.radius=.7071067811865476+t,vs.applyMatrix4(e.matrixWorld),this.intersectsSphere(vs)}intersectsSphere(e){let t=this.planes,i=e.center,n=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<n)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let n=t[i];if(zo.x=n.normal.x>0?e.max.x:e.min.x,zo.y=n.normal.y>0?e.max.y:e.min.y,zo.z=n.normal.z>0?e.max.z:e.min.z,n.distanceToPoint(zo)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},qf=new We,ll=class s{constructor(){this.coordinateSystem=Di,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,i=this._frustums;for(let n=0;n<t.length;n++){let r=t[n];qf.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[n]===void 0&&(i[n]=new Qn),i[n].setFromProjectionMatrix(qf,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,i=e._frustums;for(let n=0;n<e._count;n++)t[n]===void 0&&(t[n]=new Qn),t[n].copy(i[n]);return this._count=e._count,this}clone(){return new s().copy(this)}};var vr=class extends gi{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ue(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},cl=new V,hl=new V,jf=new We,ta=new $n,Go=new _i,Eh=new V,Xf=new V,Ms=class extends At{constructor(e=new Zt,t=new vr){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[0];for(let n=1,r=t.count;n<r;n++)cl.fromBufferAttribute(t,n-1),hl.fromBufferAttribute(t,n),i[n]=i[n-1],i[n]+=cl.distanceTo(hl);e.setAttribute("lineDistance",new Et(i,1))}else Ne("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,n=this.matrixWorld,r=e.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Go.copy(i.boundingSphere),Go.applyMatrix4(n),Go.radius+=r,e.ray.intersectsSphere(Go)===!1)return;jf.copy(n).invert(),ta.copy(e.ray).applyMatrix4(jf);let o=r/n.getMaxScaleOnAxis(),l=o*o,c=this.isLineSegments?2:1,h=i.index,d=i.attributes.position;if(h!==null){let f=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let _=f,g=p-1;_<g;_+=c){let m=h.getX(_),y=h.getX(_+1),M=Ho(this,e,ta,l,m,y,_);M&&t.push(M)}if(this.isLineLoop){let _=h.getX(p-1),g=h.getX(f),m=Ho(this,e,ta,l,_,g,p-1);m&&t.push(m)}}else{let f=Math.max(0,a.start),p=Math.min(d.count,a.start+a.count);for(let _=f,g=p-1;_<g;_+=c){let m=Ho(this,e,ta,l,_,_+1,_);m&&t.push(m)}if(this.isLineLoop){let _=Ho(this,e,ta,l,p-1,f,p-1);_&&t.push(_)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let n=t[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=n.length;r<a;r++){let o=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Ho(s,e,t,i,n,r,a){let o=s.geometry.attributes.position;if(cl.fromBufferAttribute(o,n),hl.fromBufferAttribute(o,r),t.distanceSqToSegment(cl,hl,Eh,Xf)>i)return;Eh.applyMatrix4(s.matrixWorld);let c=e.ray.origin.distanceTo(Eh);if(!(c<e.near||c>e.far))return{distance:c,point:Xf.clone().applyMatrix4(s.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:s}}var Kf=new V,Yf=new V,pa=class extends Ms{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[];for(let n=0,r=t.count;n<r;n+=2)Kf.fromBufferAttribute(t,n),Yf.fromBufferAttribute(t,n+1),i[n]=n===0?0:i[n-1],i[n+1]=i[n]+Kf.distanceTo(Yf);e.setAttribute("lineDistance",new Et(i,1))}else Ne("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},ma=class extends Ms{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},xr=class extends gi{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ue(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Jf=new We,Fh=new $n,Vo=new _i,Wo=new V,ga=class extends At{constructor(e=new Zt,t=new xr){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,n=this.matrixWorld,r=e.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Vo.copy(i.boundingSphere),Vo.applyMatrix4(n),Vo.radius+=r,e.ray.intersectsSphere(Vo)===!1)return;Jf.copy(n).invert(),Fh.copy(e.ray).applyMatrix4(Jf);let o=r/n.getMaxScaleOnAxis(),l=o*o,c=i.index,u=i.attributes.position;if(c!==null){let d=Math.max(0,a.start),f=Math.min(c.count,a.start+a.count);for(let p=d,_=f;p<_;p++){let g=c.getX(p);Wo.fromBufferAttribute(u,g),$f(Wo,g,l,n,e,t,this)}}else{let d=Math.max(0,a.start),f=Math.min(u.count,a.start+a.count);for(let p=d,_=f;p<_;p++)Wo.fromBufferAttribute(u,p),$f(Wo,p,l,n,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let n=t[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=n.length;r<a;r++){let o=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function $f(s,e,t,i,n,r,a){let o=Fh.distanceSqToPoint(s);if(o<t){let l=new V;Fh.closestPointToPoint(s,l),l.applyMatrix4(i);let c=n.ray.origin.distanceTo(l);if(c<n.near||c>n.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var ba=class extends kt{constructor(e=[],t=Dn,i,n,r,a,o,l,c,h){super(e,t,i,n,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},es=class extends kt{constructor(e,t,i,n,r,a,o,l,c){super(e,t,i,n,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var An=class extends kt{constructor(e,t,i=Zi,n,r,a,o=yt,l=yt,c,h=rn,u=1){if(h!==rn&&h!==un)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:u};super(d,n,r,a,o,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new hr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},va=class extends An{constructor(e,t=Zi,i=Dn,n,r,a=yt,o=yt,l,c=rn){let h={width:e,height:e,depth:1},u=[h,h,h,h,h,h];super(e,e,t,i,n,r,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},xa=class extends kt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},ts=class s extends Zt{constructor(e=1,t=1,i=1,n=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:n,heightSegments:r,depthSegments:a};let o=this;n=Math.floor(n),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],d=0,f=0;p("z","y","x",-1,-1,i,t,e,a,r,0),p("z","y","x",1,-1,i,t,-e,a,r,1),p("x","z","y",1,1,e,i,t,n,a,2),p("x","z","y",1,-1,e,i,-t,n,a,3),p("x","y","z",1,-1,e,t,i,n,r,4),p("x","y","z",-1,-1,e,t,-i,n,r,5),this.setIndex(l),this.setAttribute("position",new Et(c,3)),this.setAttribute("normal",new Et(h,3)),this.setAttribute("uv",new Et(u,2));function p(_,g,m,y,M,x,E,T,b,A,G){let C=x/b,P=E/A,K=x/2,U=E/2,X=T/2,Z=b+1,se=A+1,Y=0,ae=0,te=new V;for(let de=0;de<se;de++){let ye=de*P-U;for(let Re=0;Re<Z;Re++){let Xe=Re*C-K;te[_]=Xe*y,te[g]=ye*M,te[m]=X,c.push(te.x,te.y,te.z),te[_]=0,te[g]=0,te[m]=T>0?1:-1,h.push(te.x,te.y,te.z),u.push(Re/b),u.push(1-de/A),Y+=1}}for(let de=0;de<A;de++)for(let ye=0;ye<b;ye++){let Re=d+ye+Z*de,Xe=d+ye+Z*(de+1),oe=d+(ye+1)+Z*(de+1),ve=d+(ye+1)+Z*de;l.push(Re,Xe,ve),l.push(Xe,oe,ve),ae+=6}o.addGroup(f,ae,G),f+=ae,d+=Y}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var _a=class s extends Zt{constructor(e=1,t=32,i=0,n=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:i,thetaLength:n},t=Math.max(3,t);let r=[],a=[],o=[],l=[],c=new V,h=new we;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=t;u++,d+=3){let f=i+u/t*n;c.x=e*Math.cos(f),c.y=e*Math.sin(f),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[d]/e+1)/2,h.y=(a[d+1]/e+1)/2,l.push(h.x,h.y)}for(let u=1;u<=t;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new Et(a,3)),this.setAttribute("normal",new Et(o,3)),this.setAttribute("uv",new Et(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radius,e.segments,e.thetaStart,e.thetaLength)}};var Ci=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Ne("Curve: .getPoint() not implemented.")}getPointAt(e,t){let i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],i,n=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)i=this.getPoint(a/e),r+=i.distanceTo(n),t.push(r),n=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let i=this.getLengths(),n=0,r=i.length,a;t?a=t:a=e*i[r-1];let o=0,l=r-1,c;for(;o<=l;)if(n=Math.floor(o+(l-o)/2),c=i[n]-a,c<0)o=n+1;else if(c>0)l=n-1;else{l=n;break}if(n=l,i[n]===a)return n/(r-1);let h=i[n],d=i[n+1]-h,f=(a-h)/d;return(n+f)/(r-1)}getTangent(e,t){let n=e-1e-4,r=e+1e-4;n<0&&(n=0),r>1&&(r=1);let a=this.getPoint(n),o=this.getPoint(r),l=t||(a.isVector2?new we:new V);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){let i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t=!1){let i=new V,n=[],r=[],a=[],o=new V,l=new We;for(let f=0;f<=e;f++){let p=f/e;n[f]=this.getTangentAt(p,new V)}r[0]=new V,a[0]=new V;let c=Number.MAX_VALUE,h=Math.abs(n[0].x),u=Math.abs(n[0].y),d=Math.abs(n[0].z);h<=c&&(c=h,i.set(1,0,0)),u<=c&&(c=u,i.set(0,1,0)),d<=c&&i.set(0,0,1),o.crossVectors(n[0],i).normalize(),r[0].crossVectors(n[0],o),a[0].crossVectors(n[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(n[f-1],n[f]),o.length()>Number.EPSILON){o.normalize();let p=Math.acos($e(n[f-1].dot(n[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,p))}a[f].crossVectors(n[f],r[f])}if(t===!0){let f=Math.acos($e(r[0].dot(r[e]),-1,1));f/=e,n[0].dot(o.crossVectors(r[0],r[e]))>0&&(f=-f);for(let p=1;p<=e;p++)r[p].applyMatrix4(l.makeRotationAxis(n[p],f*p)),a[p].crossVectors(n[p],r[p])}return{tangents:n,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},_r=class extends Ci{constructor(e=0,t=0,i=1,n=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=n,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new we){let i=t,n=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=n;for(;r>n;)r-=n;r<Number.EPSILON&&(a?r=0:r=n),this.aClockwise===!0&&!a&&(r===n?r=-n:r=r-n);let o=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return i.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},ul=class extends _r{constructor(e,t,i,n,r,a){super(e,t,i,i,n,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function wu(){let s=0,e=0,t=0,i=0;function n(r,a,o,l){s=r,e=o,t=-3*r+3*a-2*o-l,i=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){n(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let d=(a-r)/c-(o-r)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,f*=h,n(a,o,d,f)},calc:function(r){let a=r*r,o=a*r;return s+e*r+t*a+i*o}}}var Zf=new V,Qf=new V,Ah=new wu,Rh=new wu,Ch=new wu,dl=class extends Ci{constructor(e=[],t=!1,i="centripetal",n=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=n}getPoint(e,t=new V){let i=t,n=this.points,r=n.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=n[(o-1)%r]:(Qf.subVectors(n[0],n[1]).add(n[0]),c=Qf);let u=n[o%r],d=n[(o+1)%r];if(this.closed||o+2<r?h=n[(o+2)%r]:(Zf.subVectors(n[r-1],n[r-2]).add(n[r-1]),h=Zf),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,p=Math.pow(c.distanceToSquared(u),f),_=Math.pow(u.distanceToSquared(d),f),g=Math.pow(d.distanceToSquared(h),f);_<1e-4&&(_=1),p<1e-4&&(p=_),g<1e-4&&(g=_),Ah.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,p,_,g),Rh.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,p,_,g),Ch.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,p,_,g)}else this.curveType==="catmullrom"&&(Ah.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),Rh.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),Ch.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return i.set(Ah.calc(l),Rh.calc(l),Ch.calc(l)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let n=e.points[t];this.points.push(new V().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function ep(s,e,t,i,n){let r=(i-e)*.5,a=(n-t)*.5,o=s*s,l=s*o;return(2*t-2*i+r+a)*l+(-3*t+3*i-2*r-a)*o+r*s+t}function _g(s,e){let t=1-s;return t*t*e}function yg(s,e){return 2*(1-s)*s*e}function Mg(s,e){return s*s*e}function aa(s,e,t,i){return _g(s,e)+yg(s,t)+Mg(s,i)}function Sg(s,e){let t=1-s;return t*t*t*e}function wg(s,e){let t=1-s;return 3*t*t*s*e}function Tg(s,e){return 3*(1-s)*s*s*e}function Eg(s,e){return s*s*s*e}function oa(s,e,t,i,n){return Sg(s,e)+wg(s,t)+Tg(s,i)+Eg(s,n)}var ya=class extends Ci{constructor(e=new we,t=new we,i=new we,n=new we){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=n}getPoint(e,t=new we){let i=t,n=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(oa(e,n.x,r.x,a.x,o.x),oa(e,n.y,r.y,a.y,o.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},fl=class extends Ci{constructor(e=new V,t=new V,i=new V,n=new V){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=n}getPoint(e,t=new V){let i=t,n=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(oa(e,n.x,r.x,a.x,o.x),oa(e,n.y,r.y,a.y,o.y),oa(e,n.z,r.z,a.z,o.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ma=class extends Ci{constructor(e=new we,t=new we){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new we){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new we){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},pl=class extends Ci{constructor(e=new V,t=new V){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new V){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new V){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Sa=class extends Ci{constructor(e=new we,t=new we,i=new we){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new we){let i=t,n=this.v0,r=this.v1,a=this.v2;return i.set(aa(e,n.x,r.x,a.x),aa(e,n.y,r.y,a.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ml=class extends Ci{constructor(e=new V,t=new V,i=new V){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new V){let i=t,n=this.v0,r=this.v1,a=this.v2;return i.set(aa(e,n.x,r.x,a.x),aa(e,n.y,r.y,a.y),aa(e,n.z,r.z,a.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},wa=class extends Ci{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new we){let i=t,n=this.points,r=(n.length-1)*e,a=Math.floor(r),o=r-a,l=n[a===0?a:a-1],c=n[a],h=n[a>n.length-2?n.length-1:a+1],u=n[a>n.length-3?n.length-1:a+2];return i.set(ep(o,l.x,c.x,h.x,u.x),ep(o,l.y,c.y,h.y,u.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let n=e.points[t];this.points.push(new we().fromArray(n))}return this}},tp=Object.freeze({__proto__:null,ArcCurve:ul,CatmullRomCurve3:dl,CubicBezierCurve:ya,CubicBezierCurve3:fl,EllipseCurve:_r,LineCurve:Ma,LineCurve3:pl,QuadraticBezierCurve:Sa,QuadraticBezierCurve3:ml,SplineCurve:wa}),gl=class extends Ci{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let i=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new tp[i](t,e))}return this}getPoint(e,t){let i=e*this.getLength(),n=this.getCurveLengths(),r=0;for(;r<n.length;){if(n[r]>=i){let a=n[r]-i,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let i=0,n=this.curves.length;i<n;i++)t+=this.curves[i].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],i;for(let n=0,r=this.curves;n<r.length;n++){let a=r[n],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];i&&i.equals(h)||(t.push(h),i=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,i=this.curves.length;t<i;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let n=e.curves[t];this.curves.push(new tp[n.type]().fromJSON(n))}return this.cacheLengths=null,this}},Ta=class extends gl{constructor(e){super(),this.type="Path",this.currentPoint=new we,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,i=e.length;t<i;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let i=new Ma(this.currentPoint.clone(),new we(e,t));return this.curves.push(i),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,i,n){let r=new Sa(this.currentPoint.clone(),new we(e,t),new we(i,n));return this.curves.push(r),this.currentPoint.set(i,n),this}bezierCurveTo(e,t,i,n,r,a){let o=new ya(this.currentPoint.clone(),new we(e,t),new we(i,n),new we(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),i=new wa(t);return this.curves.push(i),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,i,n,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,i,n,r,a),this}absarc(e,t,i,n,r,a){return this.absellipse(e,t,i,i,n,r,a),this}ellipse(e,t,i,n,r,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+c,t+h,i,n,r,a,o,l),this}absellipse(e,t,i,n,r,a,o,l){let c=new _r(e,t,i,n,r,a,o,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},yr=class extends Ta{constructor(e){super(e),this.uuid=Qi(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let i=0,n=this.holes.length;i<n;i++)t[i]=this.holes[i].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,i=this.holes.length;t<i;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let n=e.holes[t];this.holes.push(new Ta().fromJSON(n))}return this}};function Ag(s,e,t=2){let i=e&&e.length,n=i?e[0]*t:s.length,r=$p(s,0,n,t,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(i&&(r=Ig(s,e,r,t)),s.length>80*t){o=s[0],l=s[1];let h=o,u=l;for(let d=t;d<n;d+=t){let f=s[d],p=s[d+1];f<o&&(o=f),p<l&&(l=p),f>h&&(h=f),p>u&&(u=p)}c=Math.max(h-o,u-l),c=c!==0?32767/c:0}return Ea(r,a,t,o,l,c,0),a}function $p(s,e,t,i,n){let r;if(n===Vg(s,e,t,i)>0)for(let a=e;a<t;a+=i)r=ip(a/i|0,s[a],s[a+1],r);else for(let a=t-i;a>=e;a-=i)r=ip(a/i|0,s[a],s[a+1],r);return r&&Mr(r,r.next)&&(Ra(r),r=r.next),r}function Ss(s,e){if(!s)return s;e||(e=s);let t=s,i;do if(i=!1,!t.steiner&&(Mr(t,t.next)||Rt(t.prev,t,t.next)===0)){if(Ra(t),t=e=t.prev,t===t.next)break;i=!0}else t=t.next;while(i||t!==e);return e}function Ea(s,e,t,i,n,r,a){if(!s)return;!a&&r&&Fg(s,i,n,r);let o=s;for(;s.prev!==s.next;){let l=s.prev,c=s.next;if(r?Cg(s,i,n,r):Rg(s)){e.push(l.i,s.i,c.i),Ra(s),s=c.next,o=c.next;continue}if(s=c,s===o){a?a===1?(s=Lg(Ss(s),e),Ea(s,e,t,i,n,r,2)):a===2&&Pg(s,e,t,i,n,r):Ea(Ss(s),e,t,i,n,r,1);break}}}function Rg(s){let e=s.prev,t=s,i=s.next;if(Rt(e,t,i)>=0)return!1;let n=e.x,r=t.x,a=i.x,o=e.y,l=t.y,c=i.y,h=Math.min(n,r,a),u=Math.min(o,l,c),d=Math.max(n,r,a),f=Math.max(o,l,c),p=i.next;for(;p!==e;){if(p.x>=h&&p.x<=d&&p.y>=u&&p.y<=f&&ia(n,o,r,l,a,c,p.x,p.y)&&Rt(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function Cg(s,e,t,i){let n=s.prev,r=s,a=s.next;if(Rt(n,r,a)>=0)return!1;let o=n.x,l=r.x,c=a.x,h=n.y,u=r.y,d=a.y,f=Math.min(o,l,c),p=Math.min(h,u,d),_=Math.max(o,l,c),g=Math.max(h,u,d),m=Uh(f,p,e,t,i),y=Uh(_,g,e,t,i),M=s.prevZ,x=s.nextZ;for(;M&&M.z>=m&&x&&x.z<=y;){if(M.x>=f&&M.x<=_&&M.y>=p&&M.y<=g&&M!==n&&M!==a&&ia(o,h,l,u,c,d,M.x,M.y)&&Rt(M.prev,M,M.next)>=0||(M=M.prevZ,x.x>=f&&x.x<=_&&x.y>=p&&x.y<=g&&x!==n&&x!==a&&ia(o,h,l,u,c,d,x.x,x.y)&&Rt(x.prev,x,x.next)>=0))return!1;x=x.nextZ}for(;M&&M.z>=m;){if(M.x>=f&&M.x<=_&&M.y>=p&&M.y<=g&&M!==n&&M!==a&&ia(o,h,l,u,c,d,M.x,M.y)&&Rt(M.prev,M,M.next)>=0)return!1;M=M.prevZ}for(;x&&x.z<=y;){if(x.x>=f&&x.x<=_&&x.y>=p&&x.y<=g&&x!==n&&x!==a&&ia(o,h,l,u,c,d,x.x,x.y)&&Rt(x.prev,x,x.next)>=0)return!1;x=x.nextZ}return!0}function Lg(s,e){let t=s;do{let i=t.prev,n=t.next.next;!Mr(i,n)&&Qp(i,t,t.next,n)&&Aa(i,n)&&Aa(n,i)&&(e.push(i.i,t.i,n.i),Ra(t),Ra(t.next),t=s=n),t=t.next}while(t!==s);return Ss(t)}function Pg(s,e,t,i,n,r){let a=s;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&zg(a,o)){let l=em(a,o);a=Ss(a,a.next),l=Ss(l,l.next),Ea(a,e,t,i,n,r,0),Ea(l,e,t,i,n,r,0);return}o=o.next}a=a.next}while(a!==s)}function Ig(s,e,t,i){let n=[];for(let r=0,a=e.length;r<a;r++){let o=e[r]*i,l=r<a-1?e[r+1]*i:s.length,c=$p(s,o,l,i,!1);c===c.next&&(c.steiner=!0),n.push(Bg(c))}n.sort(Dg);for(let r=0;r<n.length;r++)t=Ng(n[r],t);return t}function Dg(s,e){let t=s.x-e.x;if(t===0&&(t=s.y-e.y,t===0)){let i=(s.next.y-s.y)/(s.next.x-s.x),n=(e.next.y-e.y)/(e.next.x-e.x);t=i-n}return t}function Ng(s,e){let t=kg(s,e);if(!t)return e;let i=em(t,s);return Ss(i,i.next),Ss(t,t.next)}function kg(s,e){let t=e,i=s.x,n=s.y,r=-1/0,a;if(Mr(s,t))return t;do{if(Mr(s,t.next))return t.next;if(n<=t.y&&n>=t.next.y&&t.next.y!==t.y){let u=t.x+(n-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=i&&u>r&&(r=u,a=t.x<t.next.x?t:t.next,u===i))return a}t=t.next}while(t!==e);if(!a)return null;let o=a,l=a.x,c=a.y,h=1/0;t=a;do{if(i>=t.x&&t.x>=l&&i!==t.x&&Zp(n<c?i:r,n,l,c,n<c?r:i,n,t.x,t.y)){let u=Math.abs(n-t.y)/(i-t.x);Aa(t,s)&&(u<h||u===h&&(t.x>a.x||t.x===a.x&&Og(a,t)))&&(a=t,h=u)}t=t.next}while(t!==o);return a}function Og(s,e){return Rt(s.prev,s,e.prev)<0&&Rt(e.next,s,s.next)<0}function Fg(s,e,t,i){let n=s;do n.z===0&&(n.z=Uh(n.x,n.y,e,t,i)),n.prevZ=n.prev,n.nextZ=n.next,n=n.next;while(n!==s);n.prevZ.nextZ=null,n.prevZ=null,Ug(n)}function Ug(s){let e,t=1;do{let i=s,n;s=null;let r=null;for(e=0;i;){e++;let a=i,o=0;for(let c=0;c<t&&(o++,a=a.nextZ,!!a);c++);let l=t;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||i.z<=a.z)?(n=i,i=i.nextZ,o--):(n=a,a=a.nextZ,l--),r?r.nextZ=n:s=n,n.prevZ=r,r=n;i=a}r.nextZ=null,t*=2}while(e>1);return s}function Uh(s,e,t,i,n){return s=(s-t)*n|0,e=(e-i)*n|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,s|e<<1}function Bg(s){let e=s,t=s;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==s);return t}function Zp(s,e,t,i,n,r,a,o){return(n-a)*(e-o)>=(s-a)*(r-o)&&(s-a)*(i-o)>=(t-a)*(e-o)&&(t-a)*(r-o)>=(n-a)*(i-o)}function ia(s,e,t,i,n,r,a,o){return!(s===a&&e===o)&&Zp(s,e,t,i,n,r,a,o)}function zg(s,e){return s.next.i!==e.i&&s.prev.i!==e.i&&!Gg(s,e)&&(Aa(s,e)&&Aa(e,s)&&Hg(s,e)&&(Rt(s.prev,s,e.prev)||Rt(s,e.prev,e))||Mr(s,e)&&Rt(s.prev,s,s.next)>0&&Rt(e.prev,e,e.next)>0)}function Rt(s,e,t){return(e.y-s.y)*(t.x-e.x)-(e.x-s.x)*(t.y-e.y)}function Mr(s,e){return s.x===e.x&&s.y===e.y}function Qp(s,e,t,i){let n=jo(Rt(s,e,t)),r=jo(Rt(s,e,i)),a=jo(Rt(t,i,s)),o=jo(Rt(t,i,e));return!!(n!==r&&a!==o||n===0&&qo(s,t,e)||r===0&&qo(s,i,e)||a===0&&qo(t,s,i)||o===0&&qo(t,e,i))}function qo(s,e,t){return e.x<=Math.max(s.x,t.x)&&e.x>=Math.min(s.x,t.x)&&e.y<=Math.max(s.y,t.y)&&e.y>=Math.min(s.y,t.y)}function jo(s){return s>0?1:s<0?-1:0}function Gg(s,e){let t=s;do{if(t.i!==s.i&&t.next.i!==s.i&&t.i!==e.i&&t.next.i!==e.i&&Qp(t,t.next,s,e))return!0;t=t.next}while(t!==s);return!1}function Aa(s,e){return Rt(s.prev,s,s.next)<0?Rt(s,e,s.next)>=0&&Rt(s,s.prev,e)>=0:Rt(s,e,s.prev)<0||Rt(s,s.next,e)<0}function Hg(s,e){let t=s,i=!1,n=(s.x+e.x)/2,r=(s.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&n<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(i=!i),t=t.next;while(t!==s);return i}function em(s,e){let t=Bh(s.i,s.x,s.y),i=Bh(e.i,e.x,e.y),n=s.next,r=e.prev;return s.next=e,e.prev=s,t.next=n,n.prev=t,i.next=t,t.prev=i,r.next=i,i.prev=r,i}function ip(s,e,t,i){let n=Bh(s,e,t);return i?(n.next=i.next,n.prev=i,i.next.prev=n,i.next=n):(n.prev=n,n.next=n),n}function Ra(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function Bh(s,e,t){return{i:s,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Vg(s,e,t,i){let n=0;for(let r=e,a=t-i;r<t;r+=i)n+=(s[a]-s[r])*(s[r+1]+s[a+1]),a=r;return n}var zh=class{static triangulate(e,t,i=2){return Ag(e,t,i)}},sr=class s{static area(e){let t=e.length,i=0;for(let n=t-1,r=0;r<t;n=r++)i+=e[n].x*e[r].y-e[r].x*e[n].y;return i*.5}static isClockWise(e){return s.area(e)<0}static triangulateShape(e,t){let i=[],n=[],r=[];np(e),sp(i,e);let a=e.length;t.forEach(np);for(let l=0;l<t.length;l++)n.push(a),a+=t[l].length,sp(i,t[l]);let o=zh.triangulate(i,n);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function np(s){let e=s.length;e>2&&s[e-1].equals(s[0])&&s.pop()}function sp(s,e){for(let t=0;t<e.length;t++)s.push(e[t].x),s.push(e[t].y)}var Ji=class s extends Zt{constructor(e=1,t=1,i=1,n=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:n};let r=e/2,a=t/2,o=Math.floor(i),l=Math.floor(n),c=o+1,h=l+1,u=e/o,d=t/l,f=[],p=[],_=[],g=[];for(let m=0;m<h;m++){let y=m*d-a;for(let M=0;M<c;M++){let x=M*u-r;p.push(x,-y,0),_.push(0,0,1),g.push(M/o),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let y=0;y<o;y++){let M=y+c*m,x=y+c*(m+1),E=y+1+c*(m+1),T=y+1+c*m;f.push(M,x,T),f.push(x,E,T)}this.setIndex(f),this.setAttribute("position",new Et(p,3)),this.setAttribute("normal",new Et(_,3)),this.setAttribute("uv",new Et(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.width,e.height,e.widthSegments,e.heightSegments)}};var Ca=class s extends Zt{constructor(e=new yr([new we(0,.5),new we(-.5,-.5),new we(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};let i=[],n=[],r=[],a=[],o=0,l=0;if(Array.isArray(e)===!1)c(e);else for(let h=0;h<e.length;h++)c(e[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(i),this.setAttribute("position",new Et(n,3)),this.setAttribute("normal",new Et(r,3)),this.setAttribute("uv",new Et(a,2));function c(h){let u=n.length/3,d=h.extractPoints(t),f=d.shape,p=d.holes;sr.isClockWise(f)===!1&&(f=f.reverse());for(let g=0,m=p.length;g<m;g++){let y=p[g];sr.isClockWise(y)===!0&&(p[g]=y.reverse())}let _=sr.triangulateShape(f,p);for(let g=0,m=p.length;g<m;g++){let y=p[g];f=f.concat(y)}for(let g=0,m=f.length;g<m;g++){let y=f[g];n.push(y.x,y.y,0),r.push(0,0,1),a.push(y.x,y.y)}for(let g=0,m=_.length;g<m;g++){let y=_[g],M=y[0]+u,x=y[1]+u,E=y[2]+u;i.push(M,x,E),l+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return Wg(t,e)}static fromJSON(e,t){let i=[];for(let n=0,r=e.shapes.length;n<r;n++){let a=t[e.shapes[n]];i.push(a)}return new s(i,e.curveSegments)}};function Wg(s,e){if(e.shapes=[],Array.isArray(s))for(let t=0,i=s.length;t<i;t++){let n=s[t];e.shapes.push(n.uuid)}else e.shapes.push(s.uuid);return e}var Sr=class s extends Zt{constructor(e=1,t=32,i=16,n=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:n,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new V,d=new V,f=[],p=[],_=[],g=[];for(let m=0;m<=i;m++){let y=[],M=m/i,x=a+M*o,E=e*Math.cos(x),T=Math.sqrt(e*e-E*E),b=0;m===0&&a===0?b=.5/t:m===i&&l===Math.PI&&(b=-.5/t);for(let A=0;A<=t;A++){let G=A/t,C=n+G*r;u.x=-T*Math.cos(C),u.y=E,u.z=T*Math.sin(C),p.push(u.x,u.y,u.z),d.copy(u).normalize(),_.push(d.x,d.y,d.z),g.push(G+b,1-M),y.push(c++)}h.push(y)}for(let m=0;m<i;m++)for(let y=0;y<t;y++){let M=h[m][y+1],x=h[m][y],E=h[m+1][y],T=h[m+1][y+1];(m!==0||a>0)&&f.push(M,x,T),(m!==i-1||l<Math.PI)&&f.push(x,E,T)}this.setIndex(f),this.setAttribute("position",new Et(p,3)),this.setAttribute("normal",new Et(_,3)),this.setAttribute("uv",new Et(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};function Is(s){let e={};for(let t in s){e[t]={};for(let i in s[t]){let n=s[t][i];if(rp(n))n.isRenderTargetTexture?(Ne("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=n.clone();else if(Array.isArray(n))if(rp(n[0])){let r=[];for(let a=0,o=n.length;a<o;a++)r[a]=n[a].clone();e[t][i]=r}else e[t][i]=n.slice();else e[t][i]=n}}return e}function ci(s){let e={};for(let t=0;t<s.length;t++){let i=Is(s[t]);for(let n in i)e[n]=i[n]}return e}function rp(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function qg(s){let e=[];for(let t=0;t<s.length;t++)e.push(s[t].clone());return e}function Tu(s){let e=s.getRenderTarget();return e===null?s.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:et.workingColorSpace}var tm={clone:Is,merge:ci},jg=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Xg=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,li=class extends gi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=jg,this.fragmentShader=Xg,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Is(e.uniforms),this.uniformsGroups=qg(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let a=this.uniforms[n].value;a&&a.isTexture?t.uniforms[n]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[n]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[n]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[n]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[n]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[n]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[n]={type:"m4",value:a.toArray()}:t.uniforms[n]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let n in this.extensions)this.extensions[n]===!0&&(i[n]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let i in e.uniforms){let n=e.uniforms[i];switch(this.uniforms[i]={},n.type){case"t":this.uniforms[i].value=t[n.value]||null;break;case"c":this.uniforms[i].value=new Ue().setHex(n.value);break;case"v2":this.uniforms[i].value=new we().fromArray(n.value);break;case"v3":this.uniforms[i].value=new V().fromArray(n.value);break;case"v4":this.uniforms[i].value=new tt().fromArray(n.value);break;case"m3":this.uniforms[i].value=new qe().fromArray(n.value);break;case"m4":this.uniforms[i].value=new We().fromArray(n.value);break;default:this.uniforms[i].value=n.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},bl=class extends li{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},yi=class extends gi{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ue(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ue(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ka,this.normalScale=new we(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ki,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},bi=class extends yi{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new we(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new Ue(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Ue(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Ue(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get reflectivity(){return $e(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(e){this.ior=(1+.4*e)/(1-.4*e)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return Ni('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){Ni('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var La=class extends gi{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Ue(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ue(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ka,this.normalScale=new we(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ki,this.combine=Il,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},vl=class extends gi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Up,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},xl=class extends gi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Kn(s,e){return!s||s.constructor===e?s:typeof e.BYTES_PER_ELEMENT=="number"?new e(s):Array.prototype.slice.call(s)}function na(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}function Kg(s){function e(n,r){return s[n]-s[r]}let t=s.length,i=new Array(t);for(let n=0;n!==t;++n)i[n]=n;return i.sort(e),i}function ap(s,e,t){let i=s.length,n=new s.constructor(i);for(let r=0,a=0;a!==i;++r){let o=t[r]*e;for(let l=0;l!==e;++l)n[a++]=s[o+l]}return n}function Yg(s,e,t,i){let n=1,r=s[0];for(;r!==void 0&&r[i]===void 0;)r=s[n++];if(r===void 0)return;let a=r[i];if(a!==void 0)if(Array.isArray(a))do a=r[i],a!==void 0&&(e.push(r.time),t.push(...a)),r=s[n++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[i],a!==void 0&&(e.push(r.time),a.toArray(t,t.length)),r=s[n++];while(r!==void 0);else do a=r[i],a!==void 0&&(e.push(r.time),t.push(a)),r=s[n++];while(r!==void 0)}var on=class{constructor(e,t,i,n){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=n!==void 0?n:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,n=t[i],r=t[i-1];i:{e:{let a;t:{n:if(!(e<n)){for(let o=i+2;;){if(n===void 0){if(e<r)break n;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=n,n=t[++i],e<n)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(n=r,r=t[--i-1],e>=r)break e}a=i,i=0;break t}break i}for(;i<a;){let o=i+a>>>1;e<t[o]?a=o:i=o+1}if(n=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,n)}return this.interpolate_(i,r,e,n)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,n=this.valueSize,r=e*n;for(let a=0;a!==n;++a)t[a]=i[r+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},_l=class extends on{constructor(e,t,i,n){super(e,t,i,n),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Nh,endingEnd:Nh}}intervalChanged_(e,t,i){let n=this.parameterPositions,r=e-2,a=e+1,o=n[r],l=n[a];if(o===void 0)switch(this.getSettings_().endingStart){case kh:r=e,o=2*t-i;break;case Oh:r=n.length-2,o=t+n[r]-n[r+1];break;default:r=e,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case kh:a=e,l=2*i-t;break;case Oh:a=1,l=i+n[1]-n[0];break;default:a=e-1,l=t}let c=(i-t)*.5,h=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,i,n){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(i-t)/(n-t),_=p*p,g=_*p,m=-d*g+2*d*_-d*p,y=(1+d)*g+(-1.5-2*d)*_+(-.5+d)*p+1,M=(-1-f)*g+(1.5+f)*_+.5*p,x=f*g-f*_;for(let E=0;E!==o;++E)r[E]=m*a[h+E]+y*a[c+E]+M*a[l+E]+x*a[u+E];return r}},yl=class extends on{constructor(e,t,i,n){super(e,t,i,n)}interpolate_(e,t,i,n){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(i-t)/(n-t),u=1-h;for(let d=0;d!==o;++d)r[d]=a[c+d]*u+a[l+d]*h;return r}},Ml=class extends on{constructor(e,t,i,n){super(e,t,i,n)}interpolate_(e){return this.copySampleValue_(e-1)}},Sl=class extends on{interpolate_(e,t,i,n){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this.inTangents,u=this.outTangents;if(!h||!u){let p=(i-t)/(n-t),_=1-p;for(let g=0;g!==o;++g)r[g]=a[c+g]*_+a[l+g]*p;return r}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let _=a[c+p],g=a[l+p],m=f*d+p*2,y=u[m],M=u[m+1],x=e*d+p*2,E=h[x],T=h[x+1],b=$g(i,t,y,E,n);r[p]=im(b,_,M,T,g)}return r}};function im(s,e,t,i,n){let r=1-s;return r*r*r*e+3*r*r*s*t+3*r*s*s*i+s*s*s*n}function Jg(s,e,t,i,n){let r=1-s;return 3*r*r*(t-e)+6*r*s*(i-t)+3*s*s*(n-i)}function $g(s,e,t,i,n){let r=(s-e)/(n-e);for(let a=0;a<8;a++){let o=im(r,e,t,i,n)-s;if(Math.abs(o)<1e-10)break;let l=Jg(r,e,t,i,n);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var Mi=class{constructor(e,t,i,n){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Kn(t,this.TimeBufferType),this.values=Kn(i,this.ValueBufferType),this.setInterpolation(n||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:Kn(e.times,Array),values:Kn(e.values,Array)};let n=e.getInterpolation();n!==e.DefaultInterpolation&&(i.interpolation=n),na(e.settings)&&(i.settings={inTangents:Kn(e.settings.inTangents,Array),outTangents:Kn(e.settings.outTangents,Array)})}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Ml(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new yl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new _l(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Sl(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case xs:t=this.InterpolantFactoryMethodDiscrete;break;case _s:t=this.InterpolantFactoryMethodLinear;break;case Jo:t=this.InterpolantFactoryMethodSmooth;break;case Dh:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Ne("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return xs;case this.InterpolantFactoryMethodLinear:return _s;case this.InterpolantFactoryMethodSmooth:return Jo;case this.InterpolantFactoryMethodBezier:return Dh}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,n=t.length;i!==n;++i)t[i]+=e;na(this.settings)&&(op(this.settings.inTangents,e),op(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,n=t.length;i!==n;++i)t[i]*=e;na(this.settings)&&(lp(this.settings.inTangents,e),lp(this.settings.outTangents,e))}return this}trim(e,t){let i=this.times,n=i.length,r=0,a=n-1;for(;r!==n&&i[r]<e;)++r;for(;a!==-1&&i[a]>t;)--a;if(++a,r!==0||a!==n){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Ge("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,n=this.values,r=i.length;r===0&&(Ge("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){Ge("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){Ge("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(n!==void 0&&F0(n))for(let o=0,l=n.length;o!==l;++o){let c=n[o];if(isNaN(c)){Ge("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),n=this.getInterpolation()===Jo,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],h=e[o+1];if(c!==h&&(o!==1||c!==e[0]))if(n)l=!0;else{let u=o*i,d=u-i,f=u+i;for(let p=0;p!==i;++p){let _=t[u+p];if(_!==t[d+p]||_!==t[f+p]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let u=o*i,d=a*i;for(let f=0;f!==i;++f)t[d+f]=t[u+f]}++a}}if(r>0){e[a]=e[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,n=new i(this.name,e,t);return n.createInterpolant=this.createInterpolant,na(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function op(s,e){for(let t=0,i=s.length;t!==i;t+=2)s[t]+=e}function lp(s,e){for(let t=0,i=s.length;t!==i;t+=2)s[t]*=e}Mi.prototype.ValueTypeName="";Mi.prototype.TimeBufferType=Float32Array;Mi.prototype.ValueBufferType=Float32Array;Mi.prototype.DefaultInterpolation=_s;var Rn=class extends Mi{constructor(e,t,i){super(e,t,i)}};Rn.prototype.ValueTypeName="bool";Rn.prototype.ValueBufferType=Array;Rn.prototype.DefaultInterpolation=xs;Rn.prototype.InterpolantFactoryMethodLinear=void 0;Rn.prototype.InterpolantFactoryMethodSmooth=void 0;var Pa=class extends Mi{constructor(e,t,i,n){super(e,t,i,n)}};Pa.prototype.ValueTypeName="color";var Cn=class extends Mi{constructor(e,t,i,n){super(e,t,i,n)}};Cn.prototype.ValueTypeName="number";var wl=class extends on{constructor(e,t,i,n){super(e,t,i,n)}interpolate_(e,t,i,n){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-t)/(n-t),c=e*o;for(let h=c+o;c!==h;c+=4)oi.slerpFlat(r,0,a,c-o,a,c,l);return r}},Ln=class extends Mi{constructor(e,t,i,n){super(e,t,i,n)}InterpolantFactoryMethodLinear(e){return new wl(this.times,this.values,this.getValueSize(),e)}};Ln.prototype.ValueTypeName="quaternion";Ln.prototype.InterpolantFactoryMethodSmooth=void 0;var Pn=class extends Mi{constructor(e,t,i){super(e,t,i)}};Pn.prototype.ValueTypeName="string";Pn.prototype.ValueBufferType=Array;Pn.prototype.DefaultInterpolation=xs;Pn.prototype.InterpolantFactoryMethodLinear=void 0;Pn.prototype.InterpolantFactoryMethodSmooth=void 0;var is=class extends Mi{constructor(e,t,i,n){super(e,t,i,n)}};is.prototype.ValueTypeName="vector";var Ia=class{constructor(e="",t=-1,i=[],n=Fp){this.name=e,this.tracks=i,this.duration=t,this.blendMode=n,this.uuid=Qi(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],i=e.tracks,n=1/(e.fps||1);for(let a=0,o=i.length;a!==o;++a)t.push(Qg(i[a]).scale(n));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){let t=[],i=e.tracks,n={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,a=i.length;r!==a;++r)t.push(Mi.toJSON(i[r]));return n}static CreateFromMorphTargetSequence(e,t,i,n){let r=t.length,a=[];for(let o=0;o<r;o++){let l=[],c=[];l.push((o+r-1)%r,o,(o+1)%r),c.push(0,1,0);let h=Kg(l);l=ap(l,1,h),c=ap(c,1,h),!n&&l[0]===0&&(l.push(r),c.push(c[0])),a.push(new Cn(".morphTargetInfluences["+t[o].name+"]",l,c).scale(1/i))}return new this(e,-1,a)}static findByName(e,t){let i=e;if(!Array.isArray(e)){let n=e;i=n.geometry&&n.geometry.animations||n.animations}for(let n=0;n<i.length;n++)if(i[n].name===t)return i[n];return null}static CreateClipsFromMorphTargetSequences(e,t,i){let n={},r=/^([\w-]*?)([\d]+)$/;for(let o=0,l=e.length;o<l;o++){let c=e[o],h=c.name.match(r);if(h&&h.length>1){let u=h[1],d=n[u];d||(n[u]=d=[]),d.push(c)}}let a=[];for(let o in n)a.push(this.CreateFromMorphTargetSequence(o,n[o],t,i));return a}resetDuration(){let e=this.tracks,t=0;for(let i=0,n=e.length;i!==n;++i){let r=this.tracks[i];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let i=0;i<this.tracks.length;i++)e.push(this.tracks[i].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function Zg(s){switch(s.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Cn;case"vector":case"vector2":case"vector3":case"vector4":return is;case"color":return Pa;case"quaternion":return Ln;case"bool":case"boolean":return Rn;case"string":return Pn}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+s)}function Qg(s){if(s.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=Zg(s.type);if(s.times===void 0){let i=[],n=[];Yg(s.keys,i,n,"value"),s.times=i,s.values=n}let t;return e.parse!==void 0?t=e.parse(s):t=new e(s.name,s.times,s.values,s.interpolation),na(s.settings)&&(t.settings={inTangents:Kn(s.settings.inTangents,Float32Array),outTangents:Kn(s.settings.outTangents,Float32Array)}),t}var sn={enabled:!1,files:{},add:function(s,e){this.enabled!==!1&&(cp(s)||(this.files[s]=e))},get:function(s){if(this.enabled!==!1&&!cp(s))return this.files[s]},remove:function(s){delete this.files[s]},clear:function(){this.files={}}};function cp(s){try{let e=s.slice(s.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var Tl=class{constructor(e,t,i){let n=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(h){o++,r===!1&&n.onStart!==void 0&&n.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,n.onProgress!==void 0&&n.onProgress(h,a,o),a===o&&(r=!1,n.onLoad!==void 0&&n.onLoad())},this.itemError=function(h){n.onError!==void 0&&n.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],p=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},nm=new Tl,ln=class{constructor(e){this.manager=e!==void 0?e:nm,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let i=this;return new Promise(function(n,r){i.load(e,n,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};ln.DEFAULT_MATERIAL_NAME="__DEFAULT";var Sn={},Gh=class extends Error{constructor(e,t){super(e),this.response=t}},wr=class extends ln{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,i,n){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=sn.get(`file:${e}`);if(r!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0);return}if(Sn[e]!==void 0){Sn[e].push({onLoad:t,onProgress:i,onError:n});return}Sn[e]=[],Sn[e].push({onLoad:t,onProgress:i,onError:n});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&Ne("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let h=Sn[e],u=c.body.getReader(),d=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),f=d?parseInt(d):0,p=f!==0,_=0,g=new ReadableStream({start(m){y();function y(){u.read().then(({done:M,value:x})=>{if(M)m.close();else{_+=x.byteLength;let E=new ProgressEvent("progress",{lengthComputable:p,loaded:_,total:f});for(let T=0,b=h.length;T<b;T++){let A=h[T];A.onProgress&&A.onProgress(E)}m.enqueue(x),y()}},M=>{m.error(M)})}}});return new Response(g)}else throw new Gh(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return c.json();default:if(o==="")return c.text();{let u=/charset="?([^;"\s]*)"?/i.exec(o),d=u&&u[1]?u[1].toLowerCase():void 0,f=new TextDecoder(d);return c.arrayBuffer().then(p=>f.decode(p))}}}).then(c=>{sn.add(`file:${e}`,c);let h=Sn[e];delete Sn[e];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onLoad&&f.onLoad(c)}}).catch(c=>{let h=Sn[e];if(h===void 0)throw this.manager.itemError(e),c;delete Sn[e];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onError&&f.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var er=new WeakMap,El=class extends ln{constructor(e){super(e)}load(e,t,i,n){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=sn.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let u=er.get(a);u===void 0&&(u=[],er.set(a,u)),u.push({onLoad:t,onError:n})}return a}let o=lr("img");function l(){h(),t&&t(this);let u=er.get(this)||[];for(let d=0;d<u.length;d++){let f=u[d];f.onLoad&&f.onLoad(this)}er.delete(this),r.manager.itemEnd(e)}function c(u){h(),n&&n(u),sn.remove(`image:${e}`);let d=er.get(this)||[];for(let f=0;f<d.length;f++){let p=d[f];p.onError&&p.onError(u)}er.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),sn.add(`image:${e}`,o),r.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}};var ws=class extends ln{constructor(e){super(e)}load(e,t,i,n){let r=new kt,a=new El(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},i,n),r}},Ts=class extends At{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ue(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Da=class extends Ts{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(At.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ue(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Lh=new We,hp=new V,up=new V,Tr=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new we(512,512),this.mapType=Si,this.map=null,this.mapPass=null,this.matrix=new We,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Qn,this._frameExtents=new we(1,1),this._viewportCount=1,this._viewports=[new tt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;hp.setFromMatrixPosition(e.matrixWorld),t.position.copy(hp),up.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(up),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,i,n){Lh.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),i.setFromProjectionMatrix(Lh,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,a=n?n.z/r.x:1,o=n?n.w/r.y:1,l=n?n.x/r.x:0,c=n?n.y/r.y:0;e.coordinateSystem===or||e.reversedDepth?t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Lh)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Xo=new V,Ko=new oi,nn=new V,Es=class extends At{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new We,this.projectionMatrix=new We,this.projectionMatrixInverse=new We,this.coordinateSystem=Di,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Xo,Ko,nn),nn.x===1&&nn.y===1&&nn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Xo,Ko,nn.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){let n=super.updateWorldMatrix(e,t,i);return this.matrixWorld.decompose(Xo,Ko,nn),nn.x===1&&nn.y===1&&nn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Xo,Ko,nn.set(1,1,1)).invert(),n}clone(){return new this.constructor().copy(this)}},Xn=new V,dp=new we,fp=new we,Ht=class extends Es{constructor(e=50,t=1,i=.1,n=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=n,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=ys*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(sa*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ys*2*Math.atan(Math.tan(sa*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){Xn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Xn.x,Xn.y).multiplyScalar(-e/Xn.z),Xn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Xn.x,Xn.y).multiplyScalar(-e/Xn.z)}getViewSize(e,t){return this.getViewBounds(e,dp,fp),t.subVectors(fp,dp)}setViewOffset(e,t,i,n,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(sa*.5*this.fov)/this.zoom,i=2*t,n=this.aspect*i,r=-.5*n,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*n/l,t-=a.offsetY*i/c,n*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+n,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Hh=class extends Tr{constructor(){super(new Ht(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,i=ys*2*e.angle*this.focus,n=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(i!==t.fov||n!==t.aspect||r!==t.far)&&(t.fov=i,t.aspect=n,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},Na=class extends Ts{constructor(e,t,i=0,n=Math.PI/3,r=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(At.DEFAULT_UP),this.updateMatrix(),this.target=new At,this.distance=i,this.angle=n,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new Hh}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},Vh=class extends Tr{constructor(){super(new Ht(90,1,.5,500)),this.isPointLightShadow=!0}},$i=class extends Ts{constructor(e,t,i=0,n=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=n,this.shadow=new Vh}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},As=class extends Es{constructor(e=-1,t=1,i=1,n=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=n,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,n,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,n=(this.top+this.bottom)/2,r=i-e,a=i+e,o=n+t,l=n-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Wh=class extends Tr{constructor(){super(new As(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ka=class extends Ts{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(At.DEFAULT_UP),this.updateMatrix(),this.target=new At,this.shadow=new Wh}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var In=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var Ph=new WeakMap,Oa=class extends ln{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&Ne("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&Ne("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,i,n){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=sn.get(`image-bitmap:${e}`);if(a!==void 0){if(r.manager.itemStart(e),a.then){a.then(c=>{Ph.has(a)===!0?(n&&n(Ph.get(a)),r.manager.itemError(e),r.manager.itemEnd(e)):(t&&t(c),r.manager.itemEnd(e))});return}setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);return}let o={};o.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",o.headers=this.requestHeader,o.priority=this.priority,o.cache=this.cache,o.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(e,o).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(c){return sn.add(`image-bitmap:${e}`,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){n&&n(c),Ph.set(l,c),sn.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});sn.add(`image-bitmap:${e}`,l),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var tr=-90,ir=1,Er=class extends At{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let n=new Ht(tr,ir,e,t);n.layers=this.layers,this.add(n);let r=new Ht(tr,ir,e,t);r.layers=this.layers,this.add(r);let a=new Ht(tr,ir,e,t);a.layers=this.layers,this.add(a);let o=new Ht(tr,ir,e,t);o.layers=this.layers,this.add(o);let l=new Ht(tr,ir,e,t);l.layers=this.layers,this.add(l);let c=new Ht(tr,ir,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,n,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===Di)i.up.set(0,1,0),i.lookAt(1,0,0),n.up.set(0,1,0),n.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===or)i.up.set(0,-1,0),i.lookAt(-1,0,0),n.up.set(0,-1,0),n.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:n}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let _=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let g=!1;e.isWebGLRenderer===!0?g=e.state.buffers.depth.getReversed():g=e.reversedDepthBuffer,e.setRenderTarget(i,0,n),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(i,1,n),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(i,2,n),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,3,n),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,4,n),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),i.texture.mipmapsAutoUpdate=_,e.setRenderTarget(i,5,n),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(u,d,f),e.xr.enabled=p,i.texture.needsPMREMUpdate=!0}},Al=class extends Ht{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var Eu="\\[\\]\\.:\\/",eb=new RegExp("["+Eu+"]","g"),Au="[^"+Eu+"]",tb="[^"+Eu.replace("\\.","")+"]",ib=/((?:WC+[\/:])*)/.source.replace("WC",Au),nb=/(WCOD+)?/.source.replace("WCOD",tb),sb=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Au),rb=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Au),ab=new RegExp("^"+ib+nb+sb+rb+"$"),ob=["material","materials","bones","map"],Yo=["__proto__","constructor","prototype"],qh=class{constructor(e,t,i){let n=i||vt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,n)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,n=this._bindings[i];n!==void 0&&n.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let n=this._targetGroup.nCachedObjects_,r=i.length;n!==r;++n)i[n].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},vt=class s{constructor(e,t,i){this.path=t,this.parsedPath=i||s.parseTrackName(t),this.node=s.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new s.Composite(e,t,i):new s(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(eb,"")}static parseTrackName(e){let t=ab.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},n=i.nodeName&&i.nodeName.lastIndexOf(".");if(n!==void 0&&n!==-1){let r=i.nodeName.substring(n+1);ob.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,n),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=i(o.children);if(l)return l}return null},n=i(e.children);if(n)return n}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)e[t++]=i[n]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,n=t.propertyName,r=t.propertyIndex;if(e||(e=s.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Ne("PropertyBinding: No target node found for track: "+this.path+".");return}if(Yo.includes(i)||Yo.includes(t.objectIndex)||Yo.includes(n)||Yo.includes(r)){Ge("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){Ge("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Ge("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Ge("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Ge("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Ge("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){Ge("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){Ge("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[n];if(a===void 0){let c=t.nodeName;Ge("PropertyBinding: Trying to update property for track: "+c+"."+n+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(n==="morphTargetInfluences"){if(!e.geometry){Ge("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Ge("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}if(a[r]===void 0){Ge("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",e);return}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=n;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};vt.Composite=qh;vt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};vt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};vt.prototype.GetterByBindingType=[vt.prototype._getValue_direct,vt.prototype._getValue_array,vt.prototype._getValue_arrayElement,vt.prototype._getValue_toArray];vt.prototype.SetterByBindingTypeAndVersioning=[[vt.prototype._setValue_direct,vt.prototype._setValue_direct_setNeedsUpdate,vt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[vt.prototype._setValue_array,vt.prototype._setValue_array_setNeedsUpdate,vt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[vt.prototype._setValue_arrayElement,vt.prototype._setValue_arrayElement_setNeedsUpdate,vt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[vt.prototype._setValue_fromArray,vt.prototype._setValue_fromArray_setNeedsUpdate,vt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var YM=new Float32Array(1);var pp=new We,Fa=class{constructor(e,t,i=0,n=1/0){this.ray=new $n(e,t),this.near=i,this.far=n,this.camera=null,this.layers=new ur,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):Ge("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return pp.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(pp),this}intersectObject(e,t=!0,i=[]){return jh(e,this,i,t),i.sort(mp),i}intersectObjects(e,t=!0,i=[]){for(let n=0,r=e.length;n<r;n++)jh(e[n],this,i,t);return i.sort(mp),i}};function mp(s,e){return s.distance-e.distance}function jh(s,e,t,i){let n=!0;if(s.layers.test(e.layers)&&s.raycast(e,t)===!1&&(n=!1),n===!0&&i===!0){let r=s.children;for(let a=0,o=r.length;a<o;a++)jh(r[a],e,t,!0)}}var Du=class Du{constructor(e,t,i,n){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,i,n)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let i=0;i<4;i++)this.elements[i]=e[i+t];return this}set(e,t,i,n){let r=this.elements;return r[0]=e,r[2]=t,r[1]=i,r[3]=n,this}};Du.prototype.isMatrix2=!0;var Xh=Du;function Ru(s,e,t,i){let n=lb(i);switch(t){case du:return s*e;case Fl:return s*e/n.components*n.byteLength;case Ul:return s*e/n.components*n.byteLength;case ss:return s*e*2/n.components*n.byteLength;case Bl:return s*e*2/n.components*n.byteLength;case fu:return s*e*3/n.components*n.byteLength;case Fi:return s*e*4/n.components*n.byteLength;case zl:return s*e*4/n.components*n.byteLength;case Ga:case Ha:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case Va:case Wa:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case Hl:case Wl:return Math.max(s,16)*Math.max(e,8)/4;case Gl:case Vl:return Math.max(s,8)*Math.max(e,8)/2;case ql:case jl:case Kl:case Yl:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case Xl:case qa:case Jl:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case $l:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case Zl:return Math.floor((s+4)/5)*Math.floor((e+3)/4)*16;case Ql:return Math.floor((s+4)/5)*Math.floor((e+4)/5)*16;case ec:return Math.floor((s+5)/6)*Math.floor((e+4)/5)*16;case tc:return Math.floor((s+5)/6)*Math.floor((e+5)/6)*16;case ic:return Math.floor((s+7)/8)*Math.floor((e+4)/5)*16;case nc:return Math.floor((s+7)/8)*Math.floor((e+5)/6)*16;case sc:return Math.floor((s+7)/8)*Math.floor((e+7)/8)*16;case rc:return Math.floor((s+9)/10)*Math.floor((e+4)/5)*16;case ac:return Math.floor((s+9)/10)*Math.floor((e+5)/6)*16;case oc:return Math.floor((s+9)/10)*Math.floor((e+7)/8)*16;case lc:return Math.floor((s+9)/10)*Math.floor((e+9)/10)*16;case cc:return Math.floor((s+11)/12)*Math.floor((e+9)/10)*16;case hc:return Math.floor((s+11)/12)*Math.floor((e+11)/12)*16;case uc:case dc:case fc:return Math.ceil(s/4)*Math.ceil(e/4)*16;case pc:case mc:return Math.ceil(s/4)*Math.ceil(e/4)*8;case ja:case gc:return Math.ceil(s/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function lb(s){switch(s){case Si:case lu:return{byteLength:1,components:1};case Lr:case cu:case wi:return{byteLength:2,components:1};case kl:case Ol:return{byteLength:2,components:4};case Zi:case Nl:case xi:return{byteLength:4,components:1};case hu:case uu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Ne("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function Tm(){let s=null,e=!1,t=null,i=null;function n(r,a){i=s.requestAnimationFrame(n),t(r,a)}return{start:function(){e!==!0&&t!==null&&s!==null&&(i=s.requestAnimationFrame(n),e=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){s=r}}}function hb(s){let e=new WeakMap;function t(l,c){let h=l.array,u=l.usage,d=h.byteLength,f=s.createBuffer();s.bindBuffer(c,f),s.bufferData(c,h,u),l.onUploadCallback();let p;if(h instanceof Float32Array)p=s.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)p=s.HALF_FLOAT;else if(h instanceof Uint16Array)p=s.UNSIGNED_SHORT;else if(h instanceof Int16Array)p=s.SHORT;else if(h instanceof Uint32Array)p=s.UNSIGNED_INT;else if(h instanceof Int32Array)p=s.INT;else if(h instanceof Int8Array)p=s.BYTE;else if(h instanceof Uint8Array)p=s.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)p=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:f,type:p,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:d}}function i(l,c,h){let u=c.array,d=c.updateRanges;if(s.bindBuffer(h,l),d.length===0)s.bufferSubData(h,0,u);else{d.sort(n);let f=0;for(let p=1;p<d.length;p++){let _=d[f],g=d[p];g.start<=_.start+_.count+1?_.count=Math.max(_.count,g.start+g.count-_.start):(++f,d[f]=g)}d.length=f+1;for(let p=0,_=d.length;p<_;p++){let g=d[p];s.bufferSubData(h,g.start*u.BYTES_PER_ELEMENT,u,g.start,g.count)}c.clearUpdateRanges()}c.onUploadCallback()}function n(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),e.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=e.get(l);c&&(s.deleteBuffer(c.buffer),e.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let u=e.get(l);(!u||u.version<l.version)&&e.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=e.get(l);if(h===void 0)e.set(l,t(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(h.buffer,l,c),h.version=l.version}}return{get:r,remove:a,update:o}}var ub=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,db=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,fb=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,pb=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,mb=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,gb=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,bb=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,vb=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,xb=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,_b=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,yb=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Mb=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Sb=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,wb=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Tb=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Eb=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Ab=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Rb=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Cb=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Lb=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Pb=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Ib=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Db=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Nb=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,kb=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Ob=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Fb=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Ub=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Bb=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,zb="gl_FragColor = linearToOutputTexel( gl_FragColor );",Gb=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Hb=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Vb=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Wb=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,qb=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,jb=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Xb=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Kb=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Yb=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Jb=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,$b=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Zb=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Qb=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,ev=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,tv=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,iv=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,nv=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,sv=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,rv=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,av=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,ov=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lv=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,cv=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,hv=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,uv=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,dv=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,fv=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,pv=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,mv=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,gv=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,bv=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,vv=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,xv=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,_v=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,yv=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Mv=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Sv=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,wv=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Tv=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ev=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Av=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Rv=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Cv=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Lv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Pv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Iv=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Dv=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Nv=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,kv=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Ov=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Fv=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Uv=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Bv=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,zv=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Gv=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Hv=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Vv=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Wv=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,qv=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,jv=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Xv=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Kv=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Yv=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Jv=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,$v=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Zv=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Qv=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,ex=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,tx=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,ix=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,nx=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,sx=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,rx=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,ax=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,ox=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,lx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,cx=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,hx=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,ux=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,dx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,fx=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,px=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,mx=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,gx=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,bx=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,vx=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,xx=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,_x=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,yx=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Mx=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Sx=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,wx=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Tx=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ex=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ax=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Rx=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Cx=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Lx=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Px=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Ix=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Dx=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Nx=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,kx=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ox=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Fx=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ux=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Bx=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,zx=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Gx=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Hx=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Vx=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ze={alphahash_fragment:ub,alphahash_pars_fragment:db,alphamap_fragment:fb,alphamap_pars_fragment:pb,alphatest_fragment:mb,alphatest_pars_fragment:gb,aomap_fragment:bb,aomap_pars_fragment:vb,batching_pars_vertex:xb,batching_vertex:_b,begin_vertex:yb,beginnormal_vertex:Mb,bsdfs:Sb,iridescence_fragment:wb,bumpmap_pars_fragment:Tb,clipping_planes_fragment:Eb,clipping_planes_pars_fragment:Ab,clipping_planes_pars_vertex:Rb,clipping_planes_vertex:Cb,color_fragment:Lb,color_pars_fragment:Pb,color_pars_vertex:Ib,color_vertex:Db,common:Nb,defaultnormal_vertex:kb,displacementmap_pars_vertex:Ob,displacementmap_vertex:Fb,emissivemap_fragment:Ub,emissivemap_pars_fragment:Bb,colorspace_fragment:zb,colorspace_pars_fragment:Gb,envmap_fragment:Hb,envmap_common_pars_fragment:Vb,envmap_pars_fragment:Wb,envmap_pars_vertex:qb,envmap_physical_pars_fragment:iv,envmap_vertex:jb,fog_vertex:Xb,fog_pars_vertex:Kb,fog_fragment:Yb,fog_pars_fragment:Jb,gradientmap_pars_fragment:$b,lightmap_pars_fragment:Zb,lights_lambert_fragment:Qb,lights_lambert_pars_fragment:ev,lights_pars_begin:tv,lights_toon_fragment:nv,lights_toon_pars_fragment:sv,lights_phong_fragment:rv,lights_phong_pars_fragment:av,lights_physical_fragment:ov,lights_physical_pars_fragment:lv,lights_fragment_begin:cv,lights_fragment_maps:hv,lights_fragment_end:uv,lightprobes_pars_fragment:dv,logdepthbuf_fragment:fv,logdepthbuf_pars_fragment:pv,logdepthbuf_pars_vertex:mv,logdepthbuf_vertex:gv,map_fragment:bv,map_pars_fragment:vv,map_particle_fragment:xv,map_particle_pars_fragment:_v,metalnessmap_fragment:yv,metalnessmap_pars_fragment:Mv,morphinstance_vertex:Sv,morphcolor_vertex:wv,morphnormal_vertex:Tv,morphtarget_pars_vertex:Ev,morphtarget_vertex:Av,normal_fragment_begin:Rv,normal_fragment_maps:Cv,normal_pars_fragment:Lv,normal_pars_vertex:Pv,normal_vertex:Iv,normalmap_pars_fragment:Dv,clearcoat_normal_fragment_begin:Nv,clearcoat_normal_fragment_maps:kv,clearcoat_pars_fragment:Ov,iridescence_pars_fragment:Fv,opaque_fragment:Uv,packing:Bv,premultiplied_alpha_fragment:zv,project_vertex:Gv,dithering_fragment:Hv,dithering_pars_fragment:Vv,roughnessmap_fragment:Wv,roughnessmap_pars_fragment:qv,shadowmap_pars_fragment:jv,shadowmap_pars_vertex:Xv,shadowmap_vertex:Kv,shadowmask_pars_fragment:Yv,skinbase_vertex:Jv,skinning_pars_vertex:$v,skinning_vertex:Zv,skinnormal_vertex:Qv,specularmap_fragment:ex,specularmap_pars_fragment:tx,tonemapping_fragment:ix,tonemapping_pars_fragment:nx,transmission_fragment:sx,transmission_pars_fragment:rx,uv_pars_fragment:ax,uv_pars_vertex:ox,uv_vertex:lx,worldpos_vertex:cx,background_vert:hx,background_frag:ux,backgroundCube_vert:dx,backgroundCube_frag:fx,cube_vert:px,cube_frag:mx,depth_vert:gx,depth_frag:bx,distance_vert:vx,distance_frag:xx,equirect_vert:_x,equirect_frag:yx,linedashed_vert:Mx,linedashed_frag:Sx,meshbasic_vert:wx,meshbasic_frag:Tx,meshlambert_vert:Ex,meshlambert_frag:Ax,meshmatcap_vert:Rx,meshmatcap_frag:Cx,meshnormal_vert:Lx,meshnormal_frag:Px,meshphong_vert:Ix,meshphong_frag:Dx,meshphysical_vert:Nx,meshphysical_frag:kx,meshtoon_vert:Ox,meshtoon_frag:Fx,points_vert:Ux,points_frag:Bx,shadow_vert:zx,shadow_frag:Gx,sprite_vert:Hx,sprite_frag:Vx},Za=class extends $t{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},n=[i,i,i,i,i,i];this.texture=new ba(n),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},n=new ts(5,5,5),r=new li({name:"CubemapFromEquirect",uniforms:Is(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Qt,blending:Rs});r.uniforms.tEquirect.value=t;let a=new ct(n,r),o=t.minFilter;return t.minFilter===hn&&(t.minFilter=Dt),new Er(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,n=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,n);e.setRenderTarget(r)}},_c=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new Er(1,10,null),this._boxMesh=new ct(new ts(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let i;return e.mapping===Dn||e.mapping===ns?(this._cubemapMaterial===null&&(this._cubemapMaterial=rm(this._name)),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=sm(this._name)),i=this._equirectMaterial),i.uniforms.envMap.value=e,this.render(t,0,i),t}render(e,t,i){let n=this._boxMesh,r=this._cubeCamera;n.material=i,r.renderTarget=e,r.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,n),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=rm(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=sm(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function yc(s,e,t){return new Za(s,{minFilter:hn,generateMipmaps:e,type:wi,colorSpace:Jt,depthBuffer:t})}function Dr(s,e,t){return new li({name:s,uniforms:e,vertexShader:Ze.cube_vert,fragmentShader:t,side:Qt,blending:Rs,depthTest:!1,depthWrite:!1})}function sm(s){return Dr(s+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function rm(s){return Dr(s+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var Wx=256,am=256,qx=512,Ou=class{constructor(e){this._cubeMapGenerator=new _c(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,i=null){let n=t*9-1,r=(n<0?Math.max(n+1,0):Math.pow(2,n))/64,a=Math.min(Math.max(Ya(6/r),16),Wx),o=Math.min(2*a,am),l=2/o,c=2/a,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);i!==null&&i.width!==a&&(i.dispose(),i=null),i===null&&(i=yc(a,!1,!1),i.texture.minFilter=Dt);let u=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=jx());let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(h*h),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(i,0,this._blurMaterial),i}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,n=e.mapping===Dn||e.mapping===ns?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(Ya(n),am),qx);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=yc(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function jx(){return Dr("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var Ee={common:{diffuse:{value:new Ue(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new qe},alphaMap:{value:null},alphaMapTransform:{value:new qe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new qe}},envmap:{envMap:{value:null},envMapRotation:{value:new qe},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new qe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new qe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new qe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new qe},normalScale:{value:new we(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new qe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new qe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new qe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new qe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ue(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Ue(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new qe},alphaTest:{value:0},uvTransform:{value:new qe}},sprite:{diffuse:{value:new Ue(16777215)},opacity:{value:1},center:{value:new we(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new qe},alphaMap:{value:null},alphaMapTransform:{value:new qe},alphaTest:{value:0}}},fn={basic:{uniforms:ci([Ee.common,Ee.specularmap,Ee.envmap,Ee.aomap,Ee.lightmap,Ee.fog]),vertexShader:Ze.meshbasic_vert,fragmentShader:Ze.meshbasic_frag},lambert:{uniforms:ci([Ee.common,Ee.specularmap,Ee.envmap,Ee.aomap,Ee.lightmap,Ee.emissivemap,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,Ee.fog,Ee.lights,{emissive:{value:new Ue(0)},envMapIntensity:{value:1}}]),vertexShader:Ze.meshlambert_vert,fragmentShader:Ze.meshlambert_frag},phong:{uniforms:ci([Ee.common,Ee.specularmap,Ee.envmap,Ee.aomap,Ee.lightmap,Ee.emissivemap,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,Ee.fog,Ee.lights,{emissive:{value:new Ue(0)},specular:{value:new Ue(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Ze.meshphong_vert,fragmentShader:Ze.meshphong_frag},standard:{uniforms:ci([Ee.common,Ee.envmap,Ee.aomap,Ee.lightmap,Ee.emissivemap,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,Ee.roughnessmap,Ee.metalnessmap,Ee.fog,Ee.lights,{emissive:{value:new Ue(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ze.meshphysical_vert,fragmentShader:Ze.meshphysical_frag},toon:{uniforms:ci([Ee.common,Ee.aomap,Ee.lightmap,Ee.emissivemap,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,Ee.gradientmap,Ee.fog,Ee.lights,{emissive:{value:new Ue(0)}}]),vertexShader:Ze.meshtoon_vert,fragmentShader:Ze.meshtoon_frag},matcap:{uniforms:ci([Ee.common,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,Ee.fog,{matcap:{value:null}}]),vertexShader:Ze.meshmatcap_vert,fragmentShader:Ze.meshmatcap_frag},points:{uniforms:ci([Ee.points,Ee.fog]),vertexShader:Ze.points_vert,fragmentShader:Ze.points_frag},dashed:{uniforms:ci([Ee.common,Ee.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ze.linedashed_vert,fragmentShader:Ze.linedashed_frag},depth:{uniforms:ci([Ee.common,Ee.displacementmap]),vertexShader:Ze.depth_vert,fragmentShader:Ze.depth_frag},normal:{uniforms:ci([Ee.common,Ee.bumpmap,Ee.normalmap,Ee.displacementmap,{opacity:{value:1}}]),vertexShader:Ze.meshnormal_vert,fragmentShader:Ze.meshnormal_frag},sprite:{uniforms:ci([Ee.sprite,Ee.fog]),vertexShader:Ze.sprite_vert,fragmentShader:Ze.sprite_frag},background:{uniforms:{uvTransform:{value:new qe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ze.background_vert,fragmentShader:Ze.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new qe}},vertexShader:Ze.backgroundCube_vert,fragmentShader:Ze.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ze.cube_vert,fragmentShader:Ze.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ze.equirect_vert,fragmentShader:Ze.equirect_frag},distance:{uniforms:ci([Ee.common,Ee.displacementmap,{referencePosition:{value:new V},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ze.distance_vert,fragmentShader:Ze.distance_frag},shadow:{uniforms:ci([Ee.lights,Ee.fog,{color:{value:new Ue(0)},opacity:{value:1}}]),vertexShader:Ze.shadow_vert,fragmentShader:Ze.shadow_frag}};fn.physical={uniforms:ci([fn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new qe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new qe},clearcoatNormalScale:{value:new we(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new qe},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new qe},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new qe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new qe},sheen:{value:0},sheenColor:{value:new Ue(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new qe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new qe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new qe},transmissionSamplerSize:{value:new we},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new qe},attenuationDistance:{value:0},attenuationColor:{value:new Ue(0)},specularColor:{value:new Ue(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new qe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new qe},anisotropyVector:{value:new we},anisotropyMap:{value:null},anisotropyMapTransform:{value:new qe}}]),vertexShader:Ze.meshphysical_vert,fragmentShader:Ze.meshphysical_frag};var vc={r:0,b:0,g:0},Xx=new We,Em=new qe;Em.set(-1,0,0,0,1,0,0,0,1);function Kx(s,e,t,i,n,r){let a=new Ue(0),o=n===!0?0:1,l,c,h=null,u=0,d=null,f=new WeakMap,p=null;function _(E){let T=E.isScene===!0?E.background:null;if(T&&T.isTexture){let b=T.mapping;(b===Dn||b===ns||b===Ls||b===Ba)&&E.backgroundBlurriness>0&&T.isPMREMTexture===!1?T=g(E):T=e.get(T)}return T}function g(E){let T=E.background,b=f.get(E);b===void 0&&(b={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){b.texture.removeEventListener("dispose",b.onTextureDispose),b.texture=null,b.renderTarget.dispose(),b.renderTarget=null}},f.set(E,b));let A=E.backgroundBlurriness;if(b.texture!==T||b.version!==T.pmremVersion||b.blurriness!==A){let G=T.image;if(!(G&&(T.isCubeTexture===!0?G.length===6&&G.includes(void 0)===!1:G.height>0)))return null;p===null&&(p=new Ou(s)),b.renderTarget=p.fromTexture(T,A,b.renderTarget),b.texture!==T&&(b.texture!==null&&b.texture.removeEventListener("dispose",b.onTextureDispose),T.addEventListener("dispose",b.onTextureDispose),b.texture=T),b.version=T.pmremVersion,b.blurriness=A}return b.renderTarget.texture}function m(E){let T=!1,b=_(E);b===null?M(a,o):b&&b.isColor&&(M(b,1),T=!0);let A=s.xr.getEnvironmentBlendMode();A==="additive"?t.buffers.color.setClear(0,0,0,1,r):A==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(s.autoClear||T)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function y(E,T){let b=_(T);b&&b.isCubeTexture?(c===void 0&&(c=new ct(new ts(1,1,1),new li({name:"BackgroundCubeMaterial",uniforms:Is(fn.backgroundCube.uniforms),vertexShader:fn.backgroundCube.vertexShader,fragmentShader:fn.backgroundCube.fragmentShader,side:Qt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(A,G,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=b,c.material.uniforms.backgroundBlurriness.value=T.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Xx.makeRotationFromEuler(T.backgroundRotation)).transpose(),b.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Em),c.material.toneMapped=et.getTransfer(b.colorSpace)!==dt,(h!==b||u!==b.version||d!==s.toneMapping)&&(c.material.needsUpdate=!0,h=b,u=b.version,d=s.toneMapping),c.layers.enableAll(),E.unshift(c,c.geometry,c.material,0,0,null)):b&&b.isTexture&&(l===void 0&&(l=new ct(new Ji(2,2),new li({name:"BackgroundMaterial",uniforms:Is(fn.background.uniforms),vertexShader:fn.background.vertexShader,fragmentShader:fn.background.fragmentShader,side:cn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=b,l.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,l.material.toneMapped=et.getTransfer(b.colorSpace)!==dt,b.matrixAutoUpdate===!0&&b.updateMatrix(),l.material.uniforms.uvTransform.value.copy(b.matrix),(h!==b||u!==b.version||d!==s.toneMapping)&&(l.material.needsUpdate=!0,h=b,u=b.version,d=s.toneMapping),l.layers.enableAll(),E.unshift(l,l.geometry,l.material,0,0,null))}function M(E,T){E.getRGB(vc,Tu(s)),t.buffers.color.setClear(vc.r,vc.g,vc.b,T,r)}function x(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),f=new WeakMap,p!==null&&(p.dispose(),p=null)}return{getClearColor:function(){return a},setClearColor:function(E,T=1){a.set(E),o=T,M(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(E){o=E,M(a,o)},render:m,addToRenderList:y,dispose:x}}function Yx(s,e){let t=s.getParameter(s.MAX_VERTEX_ATTRIBS),i={},n=d(null),r=n,a=!1;function o(P,K,U,X,Z){let se=!1,Y=u(P,X,U,K);r!==Y&&(r=Y,c(r.object)),se=f(P,X,U,Z),se&&p(P,X,U,Z),Z!==null&&e.update(Z,s.ELEMENT_ARRAY_BUFFER),(se||a)&&(a=!1,x(P,K,U,X),Z!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,e.get(Z).buffer))}function l(){return s.createVertexArray()}function c(P){return s.bindVertexArray(P)}function h(P){return s.deleteVertexArray(P)}function u(P,K,U,X){let Z=X.wireframe===!0,se=i[K.id];se===void 0&&(se={},i[K.id]=se);let Y=P.isInstancedMesh===!0?P.id:0,ae=se[Y];ae===void 0&&(ae={},se[Y]=ae);let te=ae[U.id];te===void 0&&(te={},ae[U.id]=te);let de=te[Z];return de===void 0&&(de=d(l()),te[Z]=de),de}function d(P){let K=[],U=[],X=[];for(let Z=0;Z<t;Z++)K[Z]=0,U[Z]=0,X[Z]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:K,enabledAttributes:U,attributeDivisors:X,object:P,attributes:{},index:null}}function f(P,K,U,X){let Z=r.attributes,se=K.attributes,Y=0,ae=U.getAttributes();for(let te in ae)if(ae[te].location>=0){let ye=Z[te],Re=se[te];if(Re===void 0&&(te==="instanceMatrix"&&P.instanceMatrix&&(Re=P.instanceMatrix),te==="instanceColor"&&P.instanceColor&&(Re=P.instanceColor)),ye===void 0||ye.attribute!==Re||Re&&ye.data!==Re.data)return!0;Y++}return r.attributesNum!==Y||r.index!==X}function p(P,K,U,X){let Z={},se=K.attributes,Y=0,ae=U.getAttributes();for(let te in ae)if(ae[te].location>=0){let ye=se[te];ye===void 0&&(te==="instanceMatrix"&&P.instanceMatrix&&(ye=P.instanceMatrix),te==="instanceColor"&&P.instanceColor&&(ye=P.instanceColor));let Re={};Re.attribute=ye,ye&&ye.data&&(Re.data=ye.data),Z[te]=Re,Y++}r.attributes=Z,r.attributesNum=Y,r.index=X}function _(){let P=r.newAttributes;for(let K=0,U=P.length;K<U;K++)P[K]=0}function g(P){m(P,0)}function m(P,K){let U=r.newAttributes,X=r.enabledAttributes,Z=r.attributeDivisors;U[P]=1,X[P]===0&&(s.enableVertexAttribArray(P),X[P]=1),Z[P]!==K&&(s.vertexAttribDivisor(P,K),Z[P]=K)}function y(){let P=r.newAttributes,K=r.enabledAttributes;for(let U=0,X=K.length;U<X;U++)K[U]!==P[U]&&(s.disableVertexAttribArray(U),K[U]=0)}function M(P,K,U,X,Z,se,Y){Y===!0?s.vertexAttribIPointer(P,K,U,Z,se):s.vertexAttribPointer(P,K,U,X,Z,se)}function x(P,K,U,X){_();let Z=X.attributes,se=U.getAttributes(),Y=K.defaultAttributeValues;for(let ae in se){let te=se[ae];if(te.location>=0){let de=Z[ae];if(de===void 0&&(ae==="instanceMatrix"&&P.instanceMatrix&&(de=P.instanceMatrix),ae==="instanceColor"&&P.instanceColor&&(de=P.instanceColor)),de!==void 0){let ye=de.normalized,Re=de.itemSize,Xe=e.get(de);if(Xe===void 0)continue;let oe=Xe.buffer,ve=Xe.type,Ce=Xe.bytesPerElement,Oe=ve===s.INT||ve===s.UNSIGNED_INT||de.gpuType===Nl;if(de.isInterleavedBufferAttribute){let Me=de.data,je=Me.isInterleavedBuffer===!0?Me.stride:Me.itemSize,Lt=de.offset;if(Me.isInstancedInterleavedBuffer||Me.isInstancedBufferAttribute){for(let Be=0;Be<te.locationSize;Be++)m(te.location+Be,Me.meshPerAttribute);P.isInstancedMesh!==!0&&X._maxInstanceCount===void 0&&(X._maxInstanceCount=Me.meshPerAttribute*Me.count)}else for(let Be=0;Be<te.locationSize;Be++)g(te.location+Be);s.bindBuffer(s.ARRAY_BUFFER,oe);for(let Be=0;Be<te.locationSize;Be++)M(te.location+Be,Re/te.locationSize,ve,ye,je*Ce,(Lt+Re/te.locationSize*Be)*Ce,Oe)}else{if(de.isInstancedBufferAttribute){for(let Me=0;Me<te.locationSize;Me++)m(te.location+Me,de.meshPerAttribute);P.isInstancedMesh!==!0&&X._maxInstanceCount===void 0&&(X._maxInstanceCount=de.meshPerAttribute*de.count)}else for(let Me=0;Me<te.locationSize;Me++)g(te.location+Me);s.bindBuffer(s.ARRAY_BUFFER,oe);for(let Me=0;Me<te.locationSize;Me++)M(te.location+Me,Re/te.locationSize,ve,ye,Re*Ce,Re/te.locationSize*Me*Ce,Oe)}}else if(Y!==void 0){let ye=Y[ae];if(ye!==void 0)switch(ye.length){case 2:s.vertexAttrib2fv(te.location,ye);break;case 3:s.vertexAttrib3fv(te.location,ye);break;case 4:s.vertexAttrib4fv(te.location,ye);break;default:s.vertexAttrib1fv(te.location,ye)}}}}y()}function E(){G();for(let P in i){let K=i[P];for(let U in K){let X=K[U];for(let Z in X){let se=X[Z];for(let Y in se)h(se[Y].object),delete se[Y];delete X[Z]}}delete i[P]}}function T(P){if(i[P.id]===void 0)return;let K=i[P.id];for(let U in K){let X=K[U];for(let Z in X){let se=X[Z];for(let Y in se)h(se[Y].object),delete se[Y];delete X[Z]}}delete i[P.id]}function b(P){for(let K in i){let U=i[K];for(let X in U){let Z=U[X];if(Z[P.id]===void 0)continue;let se=Z[P.id];for(let Y in se)h(se[Y].object),delete se[Y];delete Z[P.id]}}}function A(P){for(let K in i){let U=i[K],X=P.isInstancedMesh===!0?P.id:0,Z=U[X];if(Z!==void 0){for(let se in Z){let Y=Z[se];for(let ae in Y)h(Y[ae].object),delete Y[ae];delete Z[se]}delete U[X],Object.keys(U).length===0&&delete i[K]}}}function G(){C(),a=!0,r!==n&&(r=n,c(r.object))}function C(){n.geometry=null,n.program=null,n.wireframe=!1}return{setup:o,reset:G,resetDefaultState:C,dispose:E,releaseStatesOfGeometry:T,releaseStatesOfObject:A,releaseStatesOfProgram:b,initAttributes:_,enableAttribute:g,disableUnusedAttributes:y}}function Jx(s,e,t){let i;function n(l){i=l}function r(l,c){s.drawArrays(i,l,c),t.update(c,i,1)}function a(l,c,h){h!==0&&(s.drawArraysInstanced(i,l,c,h),t.update(c,i,h))}function o(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let d=0;for(let f=0;f<h;f++)d+=c[f];t.update(d,i,1)}this.setMode=n,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function $x(s,e,t,i){let n;function r(){if(n!==void 0)return n;if(e.has("EXT_texture_filter_anisotropic")===!0){let b=e.get("EXT_texture_filter_anisotropic");n=s.getParameter(b.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function a(b){return!(b!==Fi&&i.convert(b)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(b){let A=b===wi&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(b!==Si&&b!==xi&&!A&&i.convert(b)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function l(b){if(b==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";b="mediump"}return b==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(Ne("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=t.logarithmicDepthBuffer===!0&&u===!1;t.reversedDepthBuffer===!0&&u===!1&&Ne("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&u===!0&&Ne("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),p=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=s.getParameter(s.MAX_TEXTURE_SIZE),g=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),m=s.getParameter(s.MAX_VERTEX_ATTRIBS),y=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),M=s.getParameter(s.MAX_VARYING_VECTORS),x=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),E=s.getParameter(s.MAX_SAMPLES),T=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:p,maxTextureSize:_,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:y,maxVaryings:M,maxFragmentUniforms:x,maxSamples:E,samples:T}}function Zx(s){let e=this,t=null,i=0,n=!1,r=!1,a=new Yi,o=new qe,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||i!==0||n;return n=d,i=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){t=h(u,d,0)},this.setState=function(u,d,f){let p=u.clippingPlanes,_=u.clipIntersection,g=u.clipShadows,m=s.get(u);if(!n||p===null||p.length===0||r&&!g)r?h(null):c();else{let y=r?0:i,M=y*4,x=m.clippingState||null;l.value=x,x=h(p,d,M,f);for(let E=0;E!==M;++E)x[E]=t[E];m.clippingState=x,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(u,d,f,p){let _=u!==null?u.length:0,g=null;if(_!==0){if(g=l.value,p!==!0||g===null){let m=f+_*4,y=d.matrixWorldInverse;o.getNormalMatrix(y),(g===null||g.length<m)&&(g=new Float32Array(m));for(let M=0,x=f;M!==_;++M,x+=4)a.copy(u[M]).applyMatrix4(y,o),a.normal.toArray(g,x),g[x+3]=a.constant}l.value=g,l.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,g}}var om=256,Qx=3,e_=20,Am=256,Rm=16,t_=3,i_=new V,n_=new Ue,Ds=class s{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new _c(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,i=.1,n=100,r={}){let{size:a=256,position:o=i_}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,d=l.autoClearColor,f=l.autoClearDepth,p=l.autoClearStencil,_=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,_===null&&(e.background=l.getClearColor(n_));let g=new Er(i,n,h);return g.position.copy(o),g.update(l,e),l.autoClear=u,l.autoClearColor=d,l.autoClearDepth=f,l.autoClearStencil=p,e.background=_,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(om,Ya(e))}_fromTexture(e,t){e.mapping===Dn||e.mapping===ns?this._setSize(e.image.length===0?om:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let i=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(i),i}_allocateTarget(){let e=this._cubeSize,t=yc(e,!1,!1),i=Math.log2(e)-Qx;for(let n=0;n<=i;n++)t.texture.mipmaps.push({width:e>>n,height:e>>n});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==t||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=yc(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=s_(),this._integrationMaterial=r_());let t=this._cubeSize,i=e.texture.mipmaps.length-1,n=this._ggxMaterial.uniforms;n.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/Rm);for(let a=0;a<=i;a++){let o=s.lodToRoughness(a,i);if(a>i-t_)r.roughness.value=o,this._cubeMapGenerator.render(e,a,this._integrationMaterial);else{let l=o>0?Math.log2(t)+.5*Math.log2(6/(Am*Math.pow(o,4)))+.5:0;n.roughness.value=o,n.lodBias.value=l,this._cubeMapGenerator.render(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=a_());let i=this._blurMaterial,n=i.uniforms,r=this._sourceTarget;n.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,n.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,i),n.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,i)}};function s_(){return Dr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Am}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function r_(){return Dr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Rm}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function a_(){return Dr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${e_}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function o_(s){let e=new WeakMap,t=new WeakMap,i=null;function n(d,f=!1){return d==null?null:f?a(d):r(d)}function r(d){if(d&&d.isTexture){let f=d.mapping;if(f===Ls||f===Ba)if(e.has(d)){let p=e.get(d).texture;return o(p,d.mapping)}else{let p=d.image;if(p&&p.height>0){let _=new Za(p.height);return _.fromEquirectangularTexture(s,d),e.set(d,_),d.addEventListener("dispose",c),o(_.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let f=d.mapping,p=f===Ls||f===Ba,_=f===Dn||f===ns;if(p||_){let g=t.get(d),m=g!==void 0?g.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==m)return i===null&&(i=new Ds(s)),g=p?i.fromEquirectangular(d,g):i.fromCubemap(d,g),g.texture.pmremVersion=d.pmremVersion,t.set(d,g),g.texture;if(g!==void 0)return g.texture;{let y=d.image;return p&&y&&y.height>0||_&&y&&l(y)?(i===null&&(i=new Ds(s)),g=p?i.fromEquirectangular(d):i.fromCubemap(d),g.texture.pmremVersion=d.pmremVersion,t.set(d,g),d.addEventListener("dispose",h),g.texture):null}}}return d}function o(d,f){return f===Ls?d.mapping=Dn:f===Ba&&(d.mapping=ns),d}function l(d){let f=0,p=6;for(let _=0;_<p;_++)d[_]!==void 0&&f++;return f===p}function c(d){let f=d.target;f.removeEventListener("dispose",c);let p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function h(d){let f=d.target;f.removeEventListener("dispose",h);let p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function u(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:n,dispose:u}}function l_(s){let e={};function t(i){if(e[i]!==void 0)return e[i];let n=s.getExtension(i);return e[i]=n,n}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let n=t(i);return n===null&&Ni("WebGLRenderer: "+i+" extension not supported."),n}}}function c_(s,e,t,i){let n={},r=new WeakMap,a=new FinalizationRegistry(p=>delete n[p]);function o(p){l(p.target)}function l(p){p.index!==null&&e.remove(p.index);for(let g in p.attributes)e.remove(p.attributes[g]);p.removeEventListener("dispose",o),delete n[p.id],a.unregister(p);let _=r.get(p);_&&(e.remove(_),r.delete(p)),i.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,t.memory.geometries--}function c(p,_){return n[_.id]!==void 0||(_.addEventListener("dispose",o),n[_.id]=new WeakRef(_),a.register(_,_.id,_),t.memory.geometries++),_}function h(p){let _=p.attributes;for(let g in _)e.update(_[g],s.ARRAY_BUFFER)}function u(p){let _=p.index,g=p.attributes.position,m=0;if(g===void 0)return;let y=_!==null?_.count:g.count-1,M=g.count>=65535?pr:fr,x=new M(Math.ceil(y/3)*6,1),E=x.array;if(_!==null){let b=_.array;m=_.version;for(let A=0,G=0;A<y;A+=3){let C=b[A+0],P=b[A+1],K=b[A+2];E[G++]=C,E[G++]=P,E[G++]=P,E[G++]=K,E[G++]=K,E[G++]=C}}else{m=g.version;for(let b=0,A=0;b<y;b+=3){let G=b+0,C=b+1,P=b+2;E[A++]=G,E[A++]=C,E[A++]=C,E[A++]=P,E[A++]=P,E[A++]=G}}x.version=m;let T=r.get(p);T&&e.remove(T),r.set(p,x)}function d(p){let _=r.get(p);if(_){let g=p.index;g!==null&&_.version<g.version&&u(p)}else u(p);return r.get(p)}function f(){for(let p in n){let _=n[p].deref();_!==void 0&&l(_)}}return{get:c,update:h,getWireframeAttribute:d,dispose:f}}function h_(s,e,t){let i;function n(u){i=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,d){s.drawElements(i,d,r,u*a),t.update(d,i,1)}function c(u,d,f){f!==0&&(s.drawElementsInstanced(i,d,r,u*a,f),t.update(d,i,f))}function h(u,d,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,r,u,0,f);let _=0;for(let g=0;g<f;g++)_+=d[g];t.update(_,i,1)}this.setMode=n,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function u_(s){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(t.calls++,a){case s.TRIANGLES:t.triangles+=o*(r/3);break;case s.LINES:t.lines+=o*(r/2);break;case s.LINE_STRIP:t.lines+=o*(r-1);break;case s.LINE_LOOP:t.lines+=o*r;break;case s.POINTS:t.points+=o*r;break;default:Ge("WebGLInfo: Unknown draw mode:",a);break}}function n(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:n,update:i}}function d_(s,e,t){let i=new WeakMap,n=new tt;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,d=i.get(o);if(d===void 0||d.count!==u){let G=function(){b.dispose(),i.delete(o),o.removeEventListener("dispose",G)};d!==void 0&&d.texture.dispose();let f=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,_=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],y=o.morphAttributes.color||[],M=0;f===!0&&(M=1),p===!0&&(M=2),_===!0&&(M=3);let x=o.attributes.position.count*M,E=1;x>e.maxTextureSize&&(E=Math.ceil(x/e.maxTextureSize),x=e.maxTextureSize);let T=new Float32Array(x*E*4*u),b=new ha(T,x,E,u);b.type=xi,b.needsUpdate=!0;let A=M*4;for(let C=0;C<u;C++){let P=g[C],K=m[C],U=y[C],X=x*E*4*C;for(let Z=0;Z<P.count;Z++){let se=Z*A;f===!0&&(n.fromBufferAttribute(P,Z),T[X+se+0]=n.x,T[X+se+1]=n.y,T[X+se+2]=n.z,T[X+se+3]=0),p===!0&&(n.fromBufferAttribute(K,Z),T[X+se+4]=n.x,T[X+se+5]=n.y,T[X+se+6]=n.z,T[X+se+7]=0),_===!0&&(n.fromBufferAttribute(U,Z),T[X+se+8]=n.x,T[X+se+9]=n.y,T[X+se+10]=n.z,T[X+se+11]=U.itemSize===4?n.w:1)}}d={count:u,texture:b,size:new we(x,E)},i.set(o,d),o.addEventListener("dispose",G)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,t);else{let f=0;for(let _=0;_<c.length;_++)f+=c[_];let p=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(s,"morphTargetBaseInfluence",p),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(s,"morphTargetsTextureSize",d.size)}return{update:r}}function f_(s,e,t,i,n){let r=new WeakMap;function a(c){let h=n.render.frame,u=c.geometry,d=e.get(c,u);if(r.get(d)!==h&&(e.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,s.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return d}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:a,dispose:o}}var p_={[eu]:"LINEAR_TONE_MAPPING",[tu]:"REINHARD_TONE_MAPPING",[iu]:"CINEON_TONE_MAPPING",[nu]:"ACES_FILMIC_TONE_MAPPING",[ru]:"AGX_TONE_MAPPING",[au]:"NEUTRAL_TONE_MAPPING",[su]:"CUSTOM_TONE_MAPPING"};function m_(s,e,t,i,n,r){let a=new $t(e,t,{type:s,depthBuffer:n,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new Zt;h.setAttribute("position",new Et([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Et([0,2,0,0,2,0],2));let u=new bl({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new ct(h,u),f=new As(-1,1,1,-1,0,1),p=null,_=null,g=!1,m,y=null,M=[],x=!1,E=performance.now();this.setSize=function(T,b){a.setSize(T,b),o!==null&&o.setSize(T,b),l!==null&&l.setSize(T,b);for(let A=0;A<M.length;A++){let G=M[A];G.setSize&&G.setSize(T,b)}},this.setEffects=function(T){M=T,x=M.length>0&&M[0].isRenderPass===!0;let b=a.width,A=a.height;M.length>0&&o===null&&(o=new $t(b,A,{type:wi,depthBuffer:!1,stencilBuffer:!1}),l=new $t(b,A,{type:wi,depthBuffer:!1,stencilBuffer:!1}));let G=n===!0&&M.some(C=>C.needsDepthTexture===!0);G!==(a.depthTexture!==null)&&(G===!0&&c===null&&(c=new An(b,A),r===!0&&(c.format=un,c.type=Ps)),a.dispose(),a.depthTexture=G?c:null,a.resolveDepthBuffer=G,a.storeMultisampledDepthBuffer=G);for(let C=0;C<M.length;C++){let P=M[C];P.setSize&&P.setSize(b,A),G&&P.needsDepthTexture===!0&&P.setDepthTexture&&P.setDepthTexture(c)}},this.begin=function(T,b){if(g||T.toneMapping===Oi&&M.length===0)return!1;if(y=b,b!==null){let A=b.width,G=b.height;(a.width!==A||a.height!==G)&&this.setSize(A,G)}return x===!1&&T.setRenderTarget(a),m=T.toneMapping,T.toneMapping=Oi,!0},this.hasRenderPass=function(){return x},this.end=function(T){T.toneMapping=m,g=!0;let b=performance.now(),A=(b-E)/1e3;E=b;let G=a,C=o;for(let P=0;P<M.length;P++){let K=M[P];K.enabled!==!1&&(K.render(T,C,G,A),K.needsSwap!==!1&&(G=C,C=C===o?l:o))}if(p!==T.outputColorSpace||_!==T.toneMapping){p=T.outputColorSpace,_=T.toneMapping,u.defines={},et.getTransfer(p)===dt&&(u.defines.SRGB_TRANSFER="");let P=p_[_];P&&(u.defines[P]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=G.texture,T.setRenderTarget(y),T.render(d,f),y=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),u.dispose()}}var Cm=new kt,Lm=new An(1,1),Pm=new va(1),Im=new ha,Dm=new ol,Nm=new ba,lm=[],cm=[],hm=new Float32Array(16),um=new Float32Array(9),dm=new Float32Array(4);function Nr(s,e,t){let i=s[0];if(i<=0||i>0)return s;let n=e*t,r=lm[n];if(r===void 0&&(r=new Float32Array(n),lm[n]=r),e!==0){i.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,s[a].toArray(r,o)}return r}function Vt(s,e){if(s.length!==e.length)return!1;for(let t=0,i=s.length;t<i;t++)if(s[t]!==e[t])return!1;return!0}function Wt(s,e){for(let t=0,i=e.length;t<i;t++)s[t]=e[t]}function Sc(s,e){let t=cm[e];t===void 0&&(t=new Int32Array(e),cm[e]=t);for(let i=0;i!==e;++i)t[i]=s.allocateTextureUnit();return t}function g_(s,e){let t=this.cache;t[0]!==e&&(s.uniform1f(this.addr,e),t[0]=e)}function b_(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Vt(t,e))return;s.uniform2fv(this.addr,e),Wt(t,e)}}function v_(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(s.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Vt(t,e))return;s.uniform3fv(this.addr,e),Wt(t,e)}}function x_(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Vt(t,e))return;s.uniform4fv(this.addr,e),Wt(t,e)}}function __(s,e){let t=this.cache,i=e.elements;if(i===void 0){if(Vt(t,e))return;s.uniformMatrix2fv(this.addr,!1,e),Wt(t,e)}else{if(Vt(t,i))return;dm.set(i),s.uniformMatrix2fv(this.addr,!1,dm),Wt(t,i)}}function y_(s,e){let t=this.cache,i=e.elements;if(i===void 0){if(Vt(t,e))return;s.uniformMatrix3fv(this.addr,!1,e),Wt(t,e)}else{if(Vt(t,i))return;um.set(i),s.uniformMatrix3fv(this.addr,!1,um),Wt(t,i)}}function M_(s,e){let t=this.cache,i=e.elements;if(i===void 0){if(Vt(t,e))return;s.uniformMatrix4fv(this.addr,!1,e),Wt(t,e)}else{if(Vt(t,i))return;hm.set(i),s.uniformMatrix4fv(this.addr,!1,hm),Wt(t,i)}}function S_(s,e){let t=this.cache;e=Number(e),t[0]!==e&&(s.uniform1i(this.addr,e),t[0]=e)}function w_(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Vt(t,e))return;s.uniform2iv(this.addr,e),Wt(t,e)}}function T_(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Vt(t,e))return;s.uniform3iv(this.addr,e),Wt(t,e)}}function E_(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Vt(t,e))return;s.uniform4iv(this.addr,e),Wt(t,e)}}function A_(s,e){let t=this.cache;t[0]!==e&&(s.uniform1ui(this.addr,e),t[0]=e)}function R_(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Vt(t,e))return;s.uniform2uiv(this.addr,e),Wt(t,e)}}function C_(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Vt(t,e))return;s.uniform3uiv(this.addr,e),Wt(t,e)}}function L_(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Vt(t,e))return;s.uniform4uiv(this.addr,e),Wt(t,e)}}function wc(s){return s.version===0&&(s.compareFunction=bu,s.needsUpdate=!0),s}function P_(s,e,t){let i=this.cache,n=t.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let r;this.type===s.SAMPLER_2D_SHADOW?r=wc(Lm):r=Cm,t.setTexture2D(e||r,n)}function I_(s,e,t){let i=this.cache,n=t.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),t.setTexture3D(e||Dm,n)}function D_(s,e,t){let i=this.cache,n=t.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=wc(Pm):r=Nm,t.setTextureCube(e||r,n)}function N_(s,e,t){let i=this.cache,n=t.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),t.setTexture2DArray(e||Im,n)}function k_(s){switch(s){case 5126:return g_;case 35664:return b_;case 35665:return v_;case 35666:return x_;case 35674:return __;case 35675:return y_;case 35676:return M_;case 5124:case 35670:return S_;case 35667:case 35671:return w_;case 35668:case 35672:return T_;case 35669:case 35673:return E_;case 5125:return A_;case 36294:return R_;case 36295:return C_;case 36296:return L_;case 35678:case 36198:case 36298:case 36306:case 35682:return P_;case 35679:case 36299:case 36307:return I_;case 35680:case 36300:case 36308:case 36293:return D_;case 36289:case 36303:case 36311:case 36292:return N_}}function O_(s,e){s.uniform1fv(this.addr,e)}function F_(s,e){let t=Nr(e,this.size,2);s.uniform2fv(this.addr,t)}function U_(s,e){let t=Nr(e,this.size,3);s.uniform3fv(this.addr,t)}function B_(s,e){let t=Nr(e,this.size,4);s.uniform4fv(this.addr,t)}function z_(s,e){let t=Nr(e,this.size,4);s.uniformMatrix2fv(this.addr,!1,t)}function G_(s,e){let t=Nr(e,this.size,9);s.uniformMatrix3fv(this.addr,!1,t)}function H_(s,e){let t=Nr(e,this.size,16);s.uniformMatrix4fv(this.addr,!1,t)}function V_(s,e){s.uniform1iv(this.addr,e)}function W_(s,e){s.uniform2iv(this.addr,e)}function q_(s,e){s.uniform3iv(this.addr,e)}function j_(s,e){s.uniform4iv(this.addr,e)}function X_(s,e){s.uniform1uiv(this.addr,e)}function K_(s,e){s.uniform2uiv(this.addr,e)}function Y_(s,e){s.uniform3uiv(this.addr,e)}function J_(s,e){s.uniform4uiv(this.addr,e)}function $_(s,e,t){let i=this.cache,n=e.length,r=Sc(t,n);Vt(i,r)||(s.uniform1iv(this.addr,r),Wt(i,r));let a;this.type===s.SAMPLER_2D_SHADOW?a=wc(Lm):a=Cm;for(let o=0;o!==n;++o)t.setTexture2D(e[o]||a,r[o])}function Z_(s,e,t){let i=this.cache,n=e.length,r=Sc(t,n);Vt(i,r)||(s.uniform1iv(this.addr,r),Wt(i,r));for(let a=0;a!==n;++a)t.setTexture3D(e[a]||Dm,r[a])}function Q_(s,e,t){let i=this.cache,n=e.length,r=Sc(t,n);Vt(i,r)||(s.uniform1iv(this.addr,r),Wt(i,r));let a;this.type===s.SAMPLER_CUBE_SHADOW?a=wc(Pm):a=Nm;for(let o=0;o!==n;++o)t.setTextureCube(e[o]||a,r[o])}function ey(s,e,t){let i=this.cache,n=e.length,r=Sc(t,n);Vt(i,r)||(s.uniform1iv(this.addr,r),Wt(i,r));for(let a=0;a!==n;++a)t.setTexture2DArray(e[a]||Im,r[a])}function ty(s){switch(s){case 5126:return O_;case 35664:return F_;case 35665:return U_;case 35666:return B_;case 35674:return z_;case 35675:return G_;case 35676:return H_;case 5124:case 35670:return V_;case 35667:case 35671:return W_;case 35668:case 35672:return q_;case 35669:case 35673:return j_;case 5125:return X_;case 36294:return K_;case 36295:return Y_;case 36296:return J_;case 35678:case 36198:case 36298:case 36306:case 35682:return $_;case 35679:case 36299:case 36307:return Z_;case 35680:case 36300:case 36308:case 36293:return Q_;case 36289:case 36303:case 36311:case 36292:return ey}}var Fu=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=k_(t.type)}},Uu=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=ty(t.type)}},Bu=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let n=this.seq;for(let r=0,a=n.length;r!==a;++r){let o=n[r];o.setValue(e,t[o.id],i)}}},Nu=/(\w+)(\])?(\[|\.)?/g;function fm(s,e){s.seq.push(e),s.map[e.id]=e}function iy(s,e,t){let i=s.name,n=i.length;for(Nu.lastIndex=0;;){let r=Nu.exec(i),a=Nu.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===n){fm(t,c===void 0?new Fu(o,s,e):new Uu(o,s,e));break}else{let u=t.map[o];u===void 0&&(u=new Bu(o),fm(t,u)),t=u}}}var Ir=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);iy(o,l,this)}let n=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?n.push(a):r.push(a);n.length>0&&(this.seq=n.concat(r))}setValue(e,t,i,n){let r=this.map[t];r!==void 0&&r.setValue(e,i,n)}setOptional(e,t,i){let n=t[i];n!==void 0&&this.setValue(e,i,n)}static upload(e,t,i,n){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,n)}}static seqWithValue(e,t){let i=[];for(let n=0,r=e.length;n!==r;++n){let a=e[n];a.id in t&&i.push(a)}return i}};function pm(s,e,t){let i=s.createShader(e);return s.shaderSource(i,t),s.compileShader(i),i}var ny=37297,sy=0;function ry(s,e){let t=s.split(`
`),i=[],n=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=n;a<r;a++){let o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}var mm=new qe;function ay(s){et._getMatrix(mm,et.workingColorSpace,s);let e=`mat3( ${mm.elements.map(t=>t.toFixed(4))} )`;switch(et.getTransfer(s)){case la:return[e,"LinearTransferOETF"];case dt:return[e,"sRGBTransferOETF"];default:return Ne("WebGLProgram: Unsupported color space: ",s),[e,"LinearTransferOETF"]}}function gm(s,e,t){let i=s.getShaderParameter(e,s.COMPILE_STATUS),r=(s.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+ry(s.getShaderSource(e),o)}else return r}function oy(s,e){let t=ay(e);return[`vec4 ${s}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var ly={[eu]:"Linear",[tu]:"Reinhard",[iu]:"Cineon",[nu]:"ACESFilmic",[ru]:"AgX",[au]:"Neutral",[su]:"Custom"};function cy(s,e){let t=ly[e];return t===void 0?(Ne("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var xc=new V;function hy(){et.getLuminanceCoefficients(xc);let s=xc.x.toFixed(4),e=xc.y.toFixed(4),t=xc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function uy(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter($a).join(`
`)}function dy(s){let e=[];for(let t in s){let i=s[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function fy(s,e){let t={},i=s.getProgramParameter(e,s.ACTIVE_ATTRIBUTES);for(let n=0;n<i;n++){let r=s.getActiveAttrib(e,n),a=r.name,o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:s.getAttribLocation(e,a),locationSize:o}}return t}function $a(s){return s!==""}function bm(s,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function vm(s,e){return s.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var py=/^[ \t]*#include +<([\w\d./]+)>/gm;function zu(s){return s.replace(py,my)}function my(s,e){let t=Ze[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return zu(t)}var gy=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function xm(s){return s.replace(gy,by)}function by(s,e,t,i){let n="";for(let r=parseInt(e);r<parseInt(t);r++)n+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return n}function _m(s){let e=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?e+=`
#define HIGH_PRECISION`:s.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var vy={[Ua]:"SHADOWMAP_TYPE_PCF",[Ar]:"SHADOWMAP_TYPE_VSM"};function xy(s){return vy[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var _y={[ns]:"ENVMAP_MODE_REFRACTION"};function yy(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":_y[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}var My={[Il]:"ENVMAP_BLENDING_MULTIPLY",[Np]:"ENVMAP_BLENDING_MIX",[kp]:"ENVMAP_BLENDING_ADD"};function Sy(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":My[s.combine]||"ENVMAP_BLENDING_NONE"}function wy(s,e,t,i){let n=s.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=xy(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=yy(t),u=Sy(t),d=uy(t),f=dy(r),p=n.createProgram(),_,g,m=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(_=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter($a).join(`
`),_.length>0&&(_+=`
`),g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter($a).join(`
`),g.length>0&&(g+=`
`)):(_=[_m(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter($a).join(`
`),g=[_m(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Oi?"#define TONE_MAPPING":"",t.toneMapping!==Oi?Ze.tonemapping_pars_fragment:"",t.toneMapping!==Oi?cy("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ze.colorspace_pars_fragment,oy("linearToOutputTexel",t.outputColorSpace),hy(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter($a).join(`
`)),a=zu(a),a=bm(a,t),a=vm(a,t),o=zu(o),o=bm(o,t),o=vm(o,t),a=xm(a),o=xm(o),t.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,_=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+_,g=["#define varying in",t.glslVersion===_u?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===_u?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let y=m+_+a,M=m+g+o,x=pm(n,n.VERTEX_SHADER,y),E=pm(n,n.FRAGMENT_SHADER,M);n.attachShader(p,x),n.attachShader(p,E),t.index0AttributeName!==void 0?n.bindAttribLocation(p,0,t.index0AttributeName):t.hasPositionAttribute===!0&&n.bindAttribLocation(p,0,"position"),n.linkProgram(p);function T(C){if(s.debug.checkShaderErrors){let P=n.getProgramInfoLog(p)||"",K=n.getShaderInfoLog(x)||"",U=n.getShaderInfoLog(E)||"",X=P.trim(),Z=K.trim(),se=U.trim(),Y=!0,ae=!0;if(n.getProgramParameter(p,n.LINK_STATUS)===!1)if(Y=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(n,p,x,E);else{let te=gm(n,x,"vertex"),de=gm(n,E,"fragment");Ge("WebGLProgram: Shader Error "+n.getError()+" - VALIDATE_STATUS "+n.getProgramParameter(p,n.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+X+`
`+te+`
`+de)}else X!==""?Ne("WebGLProgram: Program Info Log:",X):(Z===""||se==="")&&(ae=!1);ae&&(C.diagnostics={runnable:Y,programLog:X,vertexShader:{log:Z,prefix:_},fragmentShader:{log:se,prefix:g}})}n.deleteShader(x),n.deleteShader(E),b=new Ir(n,p),A=fy(n,p)}let b;this.getUniforms=function(){return b===void 0&&T(this),b};let A;this.getAttributes=function(){return A===void 0&&T(this),A};let G=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return G===!1&&(G=n.getProgramParameter(p,ny)),G},this.destroy=function(){i.releaseStatesOfProgram(this),n.deleteProgram(p),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=sy++,this.cacheKey=e,this.usedTimes=1,this.program=p,this.vertexShader=x,this.fragmentShader=E,this}var Ty=0,Gu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){let n=this._getShaderCacheForMaterial(e);return n.has(t)===!1&&(n.add(t),t.usedTimes++),n.has(i)===!1&&(n.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new Hu(e),t.set(e,i)),i}},Hu=class{constructor(e){this.id=Ty++,this.code=e,this.usedTimes=0}};function Ey(s){return s===ss||s===qa||s===ja}function Ay(s,e,t,i,n,r){let a=new ur,o=new Gu,l=new Set,c=[],h=new Map,u=i.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(b){return l.add(b),b===0?"uv":`uv${b}`}function p(b,A,G,C,P,K){let U=C.fog,X=P.geometry,Z=b.isMeshStandardMaterial||b.isMeshLambertMaterial||b.isMeshPhongMaterial?C.environment:null,se=b.isMeshStandardMaterial||b.isMeshLambertMaterial&&!b.envMap||b.isMeshPhongMaterial&&!b.envMap,Y=e.get(b.envMap||Z,se),ae=d[b.type],te=i.precision;b.precision!==null&&(te=i.getMaxPrecision(b.precision),te!==b.precision&&Ne("WebGLProgram.getParameters:",b.precision,"not supported, using",te,"instead."));let de=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,ye=de!==void 0?de.length:0,Re=0;X.morphAttributes.position!==void 0&&(Re=1),X.morphAttributes.normal!==void 0&&(Re=2),X.morphAttributes.color!==void 0&&(Re=3);let Xe,oe,ve,Ce;if(ae){let Se=fn[ae];Xe=Se.vertexShader,oe=Se.fragmentShader}else{Xe=b.vertexShader,oe=b.fragmentShader;let Se=o.getVertexShaderStage(b),Je=o.getFragmentShaderStage(b);o.update(b,Se,Je),ve=Se.id,Ce=Je.id}let Oe=s.getRenderTarget(),Me=s.state.buffers.depth.getReversed(),je=P.isInstancedMesh===!0,Lt=P.isBatchedMesh===!0,Be=!!b.map,ht=!!b.matcap,ot=!!Y,Qe=ot&&Y.isPMREMTexture===!0,Ot=!!b.aoMap,xt=!!b.lightMap,di=!!b.bumpMap&&b.wireframe===!1,pt=!!b.normalMap,st=!!b.displacementMap,Pt=!!b.emissiveMap,ti=!!b.metalnessMap,Kt=!!b.roughnessMap,zt=b.anisotropy>0,q=b.clearcoat>0,ii=b.diffuseRoughness>0,mt=b.dispersion>0,F=b.retroreflectivity>0,N=b.iridescence>0,le=b.sheen>0,re=b.transmission>0,ie=zt&&!!b.anisotropyMap,w=q&&!!b.clearcoatMap,v=q&&!!b.clearcoatNormalMap,L=q&&!!b.clearcoatRoughnessMap,I=ii&&!!b.diffuseRoughnessMap,O=N&&!!b.iridescenceMap,k=N&&!!b.iridescenceThicknessMap,W=le&&!!b.sheenColorMap,B=le&&!!b.sheenRoughnessMap,H=!!b.specularMap,he=!!b.specularColorMap,me=!!b.specularIntensityMap,D=re&&!!b.transmissionMap,ne=re&&!!b.thicknessMap,fe=!!b.gradientMap,ue=!!b.alphaMap,ge=b.alphaTest>0,be=!!b.alphaHash,ze=!!b.extensions,pe=Oi;b.toneMapped&&(Oe===null||Oe.isXRRenderTarget===!0)&&(pe=s.toneMapping);let Ke=Qe?Y.isCompressedCubeTexture?Y.image[0].mipmaps:Y.mipmaps:null,De={shaderID:ae,shaderType:b.type,shaderName:b.name,vertexShader:Xe,fragmentShader:oe,defines:b.defines,customVertexShaderID:ve,customFragmentShaderID:Ce,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:te,batching:Lt,batchingColor:Lt&&P._colorsTexture!==null,instancing:je,instancingColor:je&&P.instanceColor!==null,instancingMorph:je&&P.morphTexture!==null,outputColorSpace:Oe===null?s.outputColorSpace:Oe.isXRRenderTarget===!0?Oe.texture.colorSpace:et.workingColorSpace,alphaToCoverage:!!b.alphaToCoverage,map:Be,matcap:ht,envMap:ot,envMapMode:ot&&Y.mapping,envMapPMREM:Qe,envMapMaxLod:Qe?Ke.length-1:null,envMapSize:Qe?Ke[0].width:null,aoMap:Ot,lightMap:xt,bumpMap:di,normalMap:pt,displacementMap:st,emissiveMap:Pt,normalMapObjectSpace:pt&&b.normalMapType===Bp,normalMapTangentSpace:pt&&b.normalMapType===Ka,packedNormalMap:pt&&b.normalMapType===Ka&&Ey(b.normalMap.format),metalnessMap:ti,roughnessMap:Kt,anisotropy:zt,anisotropyMap:ie,clearcoat:q,clearcoatMap:w,clearcoatNormalMap:v,clearcoatRoughnessMap:L,diffuseRoughness:ii,diffuseRoughnessMap:I,dispersion:mt,retroreflection:F,iridescence:N,iridescenceMap:O,iridescenceThicknessMap:k,sheen:le,sheenColorMap:W,sheenRoughnessMap:B,specularMap:H,specularColorMap:he,specularIntensityMap:me,transmission:re,transmissionMap:D,thicknessMap:ne,gradientMap:fe,opaque:b.transparent===!1&&b.blending===Rr&&b.alphaToCoverage===!1,alphaMap:ue,alphaTest:ge,alphaHash:be,combine:b.combine,mapUv:Be&&f(b.map.channel),aoMapUv:Ot&&f(b.aoMap.channel),lightMapUv:xt&&f(b.lightMap.channel),bumpMapUv:di&&f(b.bumpMap.channel),normalMapUv:pt&&f(b.normalMap.channel),displacementMapUv:st&&f(b.displacementMap.channel),emissiveMapUv:Pt&&f(b.emissiveMap.channel),metalnessMapUv:ti&&f(b.metalnessMap.channel),roughnessMapUv:Kt&&f(b.roughnessMap.channel),anisotropyMapUv:ie&&f(b.anisotropyMap.channel),clearcoatMapUv:w&&f(b.clearcoatMap.channel),clearcoatNormalMapUv:v&&f(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:L&&f(b.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:I&&f(b.diffuseRoughnessMap.channel),iridescenceMapUv:O&&f(b.iridescenceMap.channel),iridescenceThicknessMapUv:k&&f(b.iridescenceThicknessMap.channel),sheenColorMapUv:W&&f(b.sheenColorMap.channel),sheenRoughnessMapUv:B&&f(b.sheenRoughnessMap.channel),specularMapUv:H&&f(b.specularMap.channel),specularColorMapUv:he&&f(b.specularColorMap.channel),specularIntensityMapUv:me&&f(b.specularIntensityMap.channel),transmissionMapUv:D&&f(b.transmissionMap.channel),thicknessMapUv:ne&&f(b.thicknessMap.channel),alphaMapUv:ue&&f(b.alphaMap.channel),vertexTangents:!!X.attributes.tangent&&(pt||zt),vertexNormals:!!X.attributes.normal,vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,pointsUvs:P.isPoints===!0&&!!X.attributes.uv&&(Be||ue),fog:!!U,useFog:b.fog===!0,fogExp2:!!U&&U.isFogExp2,flatShading:b.wireframe===!1&&(b.flatShading===!0||X.attributes.normal===void 0&&pt===!1&&(b.isMeshLambertMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isMeshPhysicalMaterial)),sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:Me,skinning:P.isSkinnedMesh===!0,hasPositionAttribute:X.attributes.position!==void 0,morphTargets:X.morphAttributes.position!==void 0,morphNormals:X.morphAttributes.normal!==void 0,morphColors:X.morphAttributes.color!==void 0,morphTargetsCount:ye,morphTextureStride:Re,numSunLights:A.sun.length,numDirLights:A.directional.length,numPointLights:A.point.length,numSpotLights:A.spot.length,numSpotLightMaps:A.spotLightMap.length,numRectAreaLights:A.rectArea.length,numHemiLights:A.hemi.length,numSunLightShadows:A.sunShadowMap.length,numDirLightShadows:A.directionalShadowMap.length,numPointLightShadows:A.pointShadowMap.length,numSpotLightShadows:A.spotShadowMap.length,numSpotLightShadowsWithMaps:A.numSpotLightShadowsWithMaps,numLightProbeGrids:K.filter(Se=>Se.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:b.dithering,shadowMapEnabled:s.shadowMap.enabled&&G.length>0,shadowMapType:s.shadowMap.type,toneMapping:pe,decodeVideoTexture:Be&&b.map.isVideoTexture===!0&&et.getTransfer(b.map.colorSpace)===dt,decodeVideoTextureEmissive:Pt&&b.emissiveMap.isVideoTexture===!0&&et.getTransfer(b.emissiveMap.colorSpace)===dt,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===vi,flipSided:b.side===Qt,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:ze&&b.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ze&&b.extensions.multiDraw===!0||Lt)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return De.vertexUv1s=l.has(1),De.vertexUv2s=l.has(2),De.vertexUv3s=l.has(3),l.clear(),De}function _(b){let A=[];if(b.shaderID?A.push(b.shaderID):(A.push(b.customVertexShaderID),A.push(b.customFragmentShaderID)),b.defines!==void 0)for(let G in b.defines)A.push(G),A.push(b.defines[G]);return b.isRawShaderMaterial===!1&&(g(A,b),m(A,b)),A.push(b.customProgramCacheKey),A.join()}function g(b,A){b.push(A.precision),b.push(A.outputColorSpace),b.push(A.envMapMode),b.push(A.envMapPMREM),b.push(A.envMapMaxLod),b.push(A.envMapSize),b.push(A.mapUv),b.push(A.alphaMapUv),b.push(A.lightMapUv),b.push(A.aoMapUv),b.push(A.bumpMapUv),b.push(A.normalMapUv),b.push(A.displacementMapUv),b.push(A.emissiveMapUv),b.push(A.metalnessMapUv),b.push(A.roughnessMapUv),b.push(A.anisotropyMapUv),b.push(A.clearcoatMapUv),b.push(A.clearcoatNormalMapUv),b.push(A.clearcoatRoughnessMapUv),b.push(A.diffuseRoughnessMapUv),b.push(A.iridescenceMapUv),b.push(A.iridescenceThicknessMapUv),b.push(A.sheenColorMapUv),b.push(A.sheenRoughnessMapUv),b.push(A.specularMapUv),b.push(A.specularColorMapUv),b.push(A.specularIntensityMapUv),b.push(A.transmissionMapUv),b.push(A.thicknessMapUv),b.push(A.combine),b.push(A.fogExp2),b.push(A.sizeAttenuation),b.push(A.morphTargetsCount),b.push(A.numSunLights),b.push(A.numDirLights),b.push(A.numPointLights),b.push(A.numSpotLights),b.push(A.numSpotLightMaps),b.push(A.numHemiLights),b.push(A.numRectAreaLights),b.push(A.numSunLightShadows),b.push(A.numDirLightShadows),b.push(A.numPointLightShadows),b.push(A.numSpotLightShadows),b.push(A.numSpotLightShadowsWithMaps),b.push(A.numLightProbeGrids),b.push(A.shadowMapType),b.push(A.toneMapping),b.push(A.numClippingPlanes),b.push(A.numClipIntersection),b.push(A.depthPacking)}function m(b,A){a.disableAll(),A.instancing&&a.enable(0),A.instancingColor&&a.enable(1),A.instancingMorph&&a.enable(2),A.matcap&&a.enable(3),A.envMap&&a.enable(4),A.normalMapObjectSpace&&a.enable(5),A.normalMapTangentSpace&&a.enable(6),A.clearcoat&&a.enable(7),A.iridescence&&a.enable(8),A.alphaTest&&a.enable(9),A.vertexColors&&a.enable(10),A.vertexAlphas&&a.enable(11),A.vertexUv1s&&a.enable(12),A.vertexUv2s&&a.enable(13),A.vertexUv3s&&a.enable(14),A.vertexTangents&&a.enable(15),A.anisotropy&&a.enable(16),A.alphaHash&&a.enable(17),A.batching&&a.enable(18),A.dispersion&&a.enable(19),A.retroreflection&&a.enable(24),A.diffuseRoughness&&a.enable(25),A.batchingColor&&a.enable(20),A.gradientMap&&a.enable(21),A.packedNormalMap&&a.enable(22),A.vertexNormals&&a.enable(23),b.push(a.mask),a.disableAll(),A.fog&&a.enable(0),A.useFog&&a.enable(1),A.flatShading&&a.enable(2),A.logarithmicDepthBuffer&&a.enable(3),A.reversedDepthBuffer&&a.enable(4),A.skinning&&a.enable(5),A.morphTargets&&a.enable(6),A.morphNormals&&a.enable(7),A.morphColors&&a.enable(8),A.premultipliedAlpha&&a.enable(9),A.shadowMapEnabled&&a.enable(10),A.doubleSided&&a.enable(11),A.flipSided&&a.enable(12),A.useDepthPacking&&a.enable(13),A.dithering&&a.enable(14),A.transmission&&a.enable(15),A.sheen&&a.enable(16),A.opaque&&a.enable(17),A.pointsUvs&&a.enable(18),A.decodeVideoTexture&&a.enable(19),A.decodeVideoTextureEmissive&&a.enable(20),A.alphaToCoverage&&a.enable(21),A.numLightProbeGrids>0&&a.enable(22),A.hasPositionAttribute&&a.enable(23),b.push(a.mask)}function y(b){let A=d[b.type],G;if(A){let C=fn[A];G=tm.clone(C.uniforms)}else G=b.uniforms;return G}function M(b,A){let G=h.get(A);return G!==void 0?++G.usedTimes:(G=new wy(s,A,b,n),c.push(G),h.set(A,G)),G}function x(b){if(--b.usedTimes===0){let A=c.indexOf(b);c[A]=c[c.length-1],c.pop(),h.delete(b.cacheKey),b.destroy()}}function E(b){o.remove(b)}function T(){o.dispose()}return{getParameters:p,getProgramCacheKey:_,getUniforms:y,acquireProgram:M,releaseProgram:x,releaseShaderCache:E,programs:c,dispose:T}}function Ry(){let s=new WeakMap;function e(a){return s.has(a)}function t(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function i(a){s.delete(a)}function n(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:e,get:t,remove:i,update:n,dispose:r}}function Cy(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.material.id!==e.material.id?s.material.id-e.material.id:s.materialVariant!==e.materialVariant?s.materialVariant-e.materialVariant:s.z!==e.z?s.z-e.z:s.id-e.id}function ym(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.z!==e.z?e.z-s.z:s.id-e.id}function Mm(){let s=[],e=0,t=[],i=[],n=[];function r(){e=0,t.length=0,i.length=0,n.length=0}function a(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function o(d,f,p,_,g,m){let y=s[e];return y===void 0?(y={id:d.id,object:d,geometry:f,material:p,materialVariant:a(d),groupOrder:_,renderOrder:d.renderOrder,z:g,group:m},s[e]=y):(y.id=d.id,y.object=d,y.geometry=f,y.material=p,y.materialVariant=a(d),y.groupOrder=_,y.renderOrder=d.renderOrder,y.z=g,y.group=m),e++,y}function l(d,f,p,_,g,m,y){y.reversedDepth===!0&&(g=-g);let M=o(d,f,p,_,g,m);p.transmission>0?i.push(M):p.transparent===!0?n.push(M):t.push(M)}function c(d,f,p,_,g,m){let y=o(d,f,p,_,g,m);p.transmission>0?i.unshift(y):p.transparent===!0?n.unshift(y):t.unshift(y)}function h(d,f){t.length>1&&t.sort(d||Cy),i.length>1&&i.sort(f||ym),n.length>1&&n.sort(f||ym)}function u(){for(let d=e,f=s.length;d<f;d++){let p=s[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:i,transparent:n,init:r,push:l,unshift:c,finish:u,sort:h}}function Ly(){let s=new WeakMap;function e(i,n){let r=s.get(i),a;return r===void 0?(a=new Mm,s.set(i,[a])):n>=r.length?(a=new Mm,r.push(a)):a=r[n],a}function t(){s=new WeakMap}return{get:e,dispose:t}}function Py(){let s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new V,color:new Ue};break;case"SpotLight":t={position:new V,direction:new V,color:new Ue,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new V,color:new Ue,distance:0,decay:0};break;case"HemisphereLight":t={direction:new V,skyColor:new Ue,groundColor:new Ue};break;case"RectAreaLight":t={color:new Ue,position:new V,halfWidth:new V,halfHeight:new V};break}return s[e.id]=t,t}}}function Iy(){let s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new we};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new we};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new we,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[e.id]=t,t}}}var Dy=0;function Ny(s,e){return(e.castShadow?2:0)-(s.castShadow?2:0)+(e.map?1:0)-(s.map?1:0)}function ky(s){let e=new Py,t=Iy(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},n=new V,r=new We,a=new We;function o(c){let h=0,u=0,d=0,f=0,p=0,_=0,g=0,m=0,y=0,M=0,x=0,E=0,T=0,b=0,A=0,G=0;c.sort(Ny);for(let P=0,K=c.length;P<K;P++){let U=c[P],X=U.color,Z=U.intensity,se=U.distance,Y=null;if(U.shadow&&U.shadow.map&&(U.shadow.map.texture.format===ss?Y=U.shadow.map.texture:Y=U.shadow.map.depthTexture||U.shadow.map.texture),U.isAmbientLight)h+=X.r*Z,u+=X.g*Z,d+=X.b*Z;else if(U.isSunLight){let ae=e.get(U);if(ae.color.copy(U.color).multiplyScalar(U.intensity),U.castShadow){let te=U.shadow,de=t.get(U);de.shadowIntensity=te.intensity,de.shadowBias=te.bias,de.shadowNormalBias=te.normalBias,de.shadowRadius=te.radius,de.shadowMapSize.copy(te.mapSize).multiply(te.getFrameExtents()),i.sunShadow[p]=de,i.sunShadowMap[p]=Y;let ye=te.getViewportCount();for(let Re=0;Re<ye;Re++)i.sunShadowMatrix[_+Re]=te.getMatrix(Re),i.sunShadowCascade[_+Re]=te._cascadeData[Re];_+=ye,p++}i.sun[f]=ae,f++}else if(U.isDirectionalLight){let ae=e.get(U);if(ae.color.copy(U.color).multiplyScalar(U.intensity),U.castShadow){let te=U.shadow,de=t.get(U);de.shadowIntensity=te.intensity,de.shadowBias=te.bias,de.shadowNormalBias=te.normalBias,de.shadowRadius=te.radius,de.shadowMapSize=te.mapSize,i.directionalShadow[g]=de,i.directionalShadowMap[g]=Y,i.directionalShadowMatrix[g]=U.shadow.matrix,E++}i.directional[g]=ae,g++}else if(U.isSpotLight){let ae=e.get(U);ae.position.setFromMatrixPosition(U.matrixWorld),ae.color.copy(X).multiplyScalar(Z),ae.distance=se,ae.coneCos=Math.cos(U.angle),ae.penumbraCos=Math.cos(U.angle*(1-U.penumbra)),ae.decay=U.decay,i.spot[y]=ae;let te=U.shadow;if(U.map&&(i.spotLightMap[A]=U.map,A++,te.updateMatrices(U),U.castShadow&&G++),i.spotLightMatrix[y]=te.matrix,U.castShadow){let de=t.get(U);de.shadowIntensity=te.intensity,de.shadowBias=te.bias,de.shadowNormalBias=te.normalBias,de.shadowRadius=te.radius,de.shadowMapSize=te.mapSize,i.spotShadow[y]=de,i.spotShadowMap[y]=Y,b++}y++}else if(U.isRectAreaLight){let ae=e.get(U);ae.color.copy(X).multiplyScalar(Z),ae.halfWidth.set(U.width*.5,0,0),ae.halfHeight.set(0,U.height*.5,0),i.rectArea[M]=ae,M++}else if(U.isPointLight){let ae=e.get(U);if(ae.color.copy(U.color).multiplyScalar(U.intensity),ae.distance=U.distance,ae.decay=U.decay,U.castShadow){let te=U.shadow,de=t.get(U);de.shadowIntensity=te.intensity,de.shadowBias=te.bias,de.shadowNormalBias=te.normalBias,de.shadowRadius=te.radius,de.shadowMapSize=te.mapSize,de.shadowCameraNear=te.camera.near,de.shadowCameraFar=te.camera.far,i.pointShadow[m]=de,i.pointShadowMap[m]=Y,i.pointShadowMatrix[m]=U.shadow.matrix,T++}i.point[m]=ae,m++}else if(U.isHemisphereLight){let ae=e.get(U);ae.skyColor.copy(U.color).multiplyScalar(Z),ae.groundColor.copy(U.groundColor).multiplyScalar(Z),i.hemi[x]=ae,x++}}M>0&&(s.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Ee.LTC_FLOAT_1,i.rectAreaLTC2=Ee.LTC_FLOAT_2):(i.rectAreaLTC1=Ee.LTC_HALF_1,i.rectAreaLTC2=Ee.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=d;let C=i.hash;(C.sunLength!==f||C.directionalLength!==g||C.pointLength!==m||C.spotLength!==y||C.rectAreaLength!==M||C.hemiLength!==x||C.numSunShadows!==p||C.numDirectionalShadows!==E||C.numPointShadows!==T||C.numSpotShadows!==b||C.numSpotMaps!==A)&&(i.sun.length=f,i.directional.length=g,i.spot.length=y,i.rectArea.length=M,i.point.length=m,i.hemi.length=x,i.sunShadow.length=p,i.sunShadowMap.length=p,i.sunShadowMatrix.length=_,i.sunShadowCascade.length=_,i.directionalShadow.length=E,i.directionalShadowMap.length=E,i.directionalShadowMatrix.length=E,i.pointShadow.length=T,i.pointShadowMap.length=T,i.pointShadowMatrix.length=T,i.spotShadow.length=b,i.spotShadowMap.length=b,i.spotLightMatrix.length=b+A-G,i.spotLightMap.length=A,i.numSpotLightShadowsWithMaps=G,C.sunLength=f,C.directionalLength=g,C.pointLength=m,C.spotLength=y,C.rectAreaLength=M,C.hemiLength=x,C.numSunShadows=p,C.numDirectionalShadows=E,C.numPointShadows=T,C.numSpotShadows=b,C.numSpotMaps=A,i.version=Dy++)}function l(c,h){let u=0,d=0,f=0,p=0,_=0,g=0,m=h.matrixWorldInverse;for(let y=0,M=c.length;y<M;y++){let x=c[y];if(x.isSunLight){let E=i.sun[u];E.direction.setFromMatrixPosition(x.matrixWorld),E.direction.transformDirection(m),u++}else if(x.isDirectionalLight){let E=i.directional[d];E.direction.setFromMatrixPosition(x.matrixWorld),n.setFromMatrixPosition(x.target.matrixWorld),E.direction.sub(n),E.direction.transformDirection(m),d++}else if(x.isSpotLight){let E=i.spot[p];E.position.setFromMatrixPosition(x.matrixWorld),E.position.applyMatrix4(m),E.direction.setFromMatrixPosition(x.matrixWorld),n.setFromMatrixPosition(x.target.matrixWorld),E.direction.sub(n),E.direction.transformDirection(m),p++}else if(x.isRectAreaLight){let E=i.rectArea[_];E.position.setFromMatrixPosition(x.matrixWorld),E.position.applyMatrix4(m),a.identity(),r.copy(x.matrixWorld),r.premultiply(m),a.extractRotation(r),E.halfWidth.set(x.width*.5,0,0),E.halfHeight.set(0,x.height*.5,0),E.halfWidth.applyMatrix4(a),E.halfHeight.applyMatrix4(a),_++}else if(x.isPointLight){let E=i.point[f];E.position.setFromMatrixPosition(x.matrixWorld),E.position.applyMatrix4(m),f++}else if(x.isHemisphereLight){let E=i.hemi[g];E.direction.setFromMatrixPosition(x.matrixWorld),E.direction.transformDirection(m),g++}}}return{setup:o,setupView:l,state:i}}function Sm(s){let e=new ky(s),t=[],i=[],n=[];function r(u){h.camera=u,t.length=0,i.length=0,n.length=0}function a(u){u.isLightProbeGrid?n.push(u):t.push(u)}function o(u){i.push(u)}function l(){e.setup(t),n.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){e.setupView(t,u)}let h={lightsArray:t,shadowsArray:i,lightProbeGridArray:n,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function Oy(s){let e=new WeakMap;function t(n,r=0){let a=e.get(n),o;return a===void 0?(o=new Sm(s),e.set(n,[o])):r>=a.length?(o=new Sm(s),a.push(o)):o=a[r],o}function i(){e=new WeakMap}return{get:t,dispose:i}}var Fy=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Uy=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,By=[new V(1,0,0),new V(-1,0,0),new V(0,1,0),new V(0,-1,0),new V(0,0,1),new V(0,0,-1)],zy=[new V(0,-1,0),new V(0,-1,0),new V(0,0,1),new V(0,0,-1),new V(0,-1,0),new V(0,-1,0)],wm=new We,Ja=new V,ku=new V;function Gy(s,e,t){let i=new Qn,n=new we,r=new we,a=new tt,o=new vl,l=new xl,c={},h=t.maxTextureSize,u={[cn]:Qt,[Qt]:cn,[vi]:vi},d=new li({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new we},radius:{value:4}},vertexShader:Fy,fragmentShader:Uy}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let p=new Zt;p.setAttribute("position",new Yt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new ct(p,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ua;let m=this.type;this.render=function(T,b,A){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||T.length===0)return;this.type===vp&&(Ne("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Ua);let G=s.getRenderTarget(),C=s.getActiveCubeFace(),P=s.getActiveMipmapLevel(),K=s.state;K.setBlending(Rs),K.buffers.depth.getReversed()===!0?K.buffers.color.setClear(0,0,0,0):K.buffers.color.setClear(1,1,1,1),K.buffers.depth.setTest(!0),K.setScissorTest(!1);let U=m!==this.type;U&&b.traverse(function(X){X.material&&(Array.isArray(X.material)?X.material.forEach(Z=>Z.needsUpdate=!0):X.material.needsUpdate=!0)});for(let X=0,Z=T.length;X<Z;X++){let se=T[X],Y=se.shadow;if(Y===void 0){Ne("WebGLShadowMap:",se,"has no shadow.");continue}if(Y.autoUpdate===!1&&Y.needsUpdate===!1)continue;n.copy(Y.mapSize);let ae=Y.getFrameExtents();n.multiply(ae),r.copy(Y.mapSize),(n.x>h||n.y>h)&&(n.x>h&&(r.x=Math.floor(h/ae.x),n.x=r.x*ae.x,Y.mapSize.x=r.x),n.y>h&&(r.y=Math.floor(h/ae.y),n.y=r.y*ae.y,Y.mapSize.y=r.y));let te=s.state.buffers.depth.getReversed();if(Y.camera._reversedDepth=te,Y.map===null||U===!0){if(Y.map!==null&&(Y.map.depthTexture!==null&&(Y.map.depthTexture.dispose(),Y.map.depthTexture=null),Y.map.dispose()),this.type===Ar){if(se.isPointLight){Ne("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}Y.map=new $t(n.x,n.y,{format:ss,type:wi,minFilter:Dt,magFilter:Dt,generateMipmaps:!1}),Y.map.texture.name=se.name+".shadowMap",Y.map.depthTexture=new An(n.x,n.y,xi),Y.map.depthTexture.name=se.name+".shadowMapDepth",Y.map.depthTexture.format=rn,Y.map.depthTexture.compareFunction=null,Y.map.depthTexture.minFilter=yt,Y.map.depthTexture.magFilter=yt}else se.isPointLight?(Y.map=new Za(n.x),Y.map.depthTexture=new va(n.x,Zi)):(Y.map=new $t(n.x,n.y),Y.map.depthTexture=new An(n.x,n.y,Zi)),Y.map.depthTexture.name=se.name+".shadowMap",Y.map.depthTexture.format=rn,this.type===Ua?(Y.map.depthTexture.compareFunction=te?gu:mu,Y.map.depthTexture.minFilter=Dt,Y.map.depthTexture.magFilter=Dt):(Y.map.depthTexture.compareFunction=null,Y.map.depthTexture.minFilter=yt,Y.map.depthTexture.magFilter=yt);Y.camera.updateProjectionMatrix()}Y.map.isWebGLCubeRenderTarget!==!0&&(Y.map.width!==n.x||Y.map.height!==n.y)&&Y.map.setSize(n.x,n.y);let de=Y.map.isWebGLCubeRenderTarget?6:Y.getViewportCount();se.isPointLight!==!0&&Y.updateMatrices(se,A);let ye=(Y.camera.layers.mask&4294967294)!==0?Y.camera.layers:A.layers;for(let Re=0;Re<de;Re++){let Xe=Y.getCamera(Re);if(se.isPointLight){let oe=Y.camera,ve=Y.matrix,Ce=se.distance||oe.far;Ce!==oe.far&&(oe.far=Ce,oe.updateProjectionMatrix()),Ja.setFromMatrixPosition(se.matrixWorld),oe.position.copy(Ja),ku.copy(oe.position),ku.add(By[Re]),oe.up.copy(zy[Re]),oe.lookAt(ku),oe.updateMatrixWorld(),ve.makeTranslation(-Ja.x,-Ja.y,-Ja.z),wm.multiplyMatrices(oe.projectionMatrix,oe.matrixWorldInverse),Y._frustum.setFromProjectionMatrix(wm,oe.coordinateSystem,oe.reversedDepth)}if(Y.map.isWebGLCubeRenderTarget)s.setRenderTarget(Y.map,Re),s.clear();else{Re===0&&(s.setRenderTarget(Y.map),s.clear());let oe=Y.getViewport(Re);a.set(r.x*oe.x,r.y*oe.y,r.x*oe.z,r.y*oe.w),K.viewport(a)}i=Y.getFrustum(Re),x(b,A,Xe,se,ye,this.type)}Y.isPointLightShadow!==!0&&this.type===Ar&&y(Y,A),Y.needsUpdate=!1}m=this.type,g.needsUpdate=!1,s.setRenderTarget(G,C,P)};function y(T,b){let A=e.update(_);d.defines.VSM_SAMPLES!==T.blurSamples&&(d.defines.VSM_SAMPLES=T.blurSamples,f.defines.VSM_SAMPLES=T.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),T.mapPass===null?T.mapPass=new $t(n.x,n.y,{format:ss,type:wi}):(T.mapPass.width!==T.map.width||T.mapPass.height!==T.map.height)&&T.mapPass.setSize(T.map.width,T.map.height),d.uniforms.shadow_pass.value=T.map.depthTexture,d.uniforms.resolution.value.set(T.map.width,T.map.height),d.uniforms.radius.value=T.radius,s.setRenderTarget(T.mapPass),s.clear(),s.renderBufferDirect(b,null,A,d,_,null),f.uniforms.shadow_pass.value=T.mapPass.texture,f.uniforms.resolution.value.set(T.map.width,T.map.height),f.uniforms.radius.value=T.radius,s.setRenderTarget(T.map),s.clear(),s.renderBufferDirect(b,null,A,f,_,null)}function M(T,b,A,G){let C=null,P=A.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(P!==void 0)C=P;else if(C=A.isPointLight===!0?l:o,s.localClippingEnabled&&b.clipShadows===!0&&Array.isArray(b.clippingPlanes)&&b.clippingPlanes.length!==0||b.displacementMap&&b.displacementScale!==0||b.alphaMap&&b.alphaTest>0||b.map&&b.alphaTest>0||b.alphaToCoverage===!0){let K=C.uuid,U=b.uuid,X=c[K];X===void 0&&(X={},c[K]=X);let Z=X[U];Z===void 0&&(Z=C.clone(),X[U]=Z,b.addEventListener("dispose",E)),C=Z}if(C.visible=b.visible,C.wireframe=b.wireframe,G===Ar?C.side=b.shadowSide!==null?b.shadowSide:b.side:C.side=b.shadowSide!==null?b.shadowSide:u[b.side],C.alphaMap=b.alphaMap,C.alphaTest=b.alphaToCoverage===!0?.5:b.alphaTest,C.map=b.map,C.clipShadows=b.clipShadows,C.clippingPlanes=b.clippingPlanes,C.clipIntersection=b.clipIntersection,C.displacementMap=b.displacementMap,C.displacementScale=b.displacementScale,C.displacementBias=b.displacementBias,C.wireframeLinewidth=b.wireframeLinewidth,C.linewidth=b.linewidth,A.isPointLight===!0&&C.isMeshDistanceMaterial===!0){let K=s.properties.get(C);K.light=A}return C}function x(T,b,A,G,C,P){if(T.visible===!1)return;if(T.layers.test(C)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&P===Ar)&&(!T.frustumCulled||T.intersectsFrustum(i))){T.modelViewMatrix.multiplyMatrices(A.matrixWorldInverse,T.matrixWorld);let X=e.update(T),Z=T.material;if(Array.isArray(Z)){let se=X.groups;for(let Y=0,ae=se.length;Y<ae;Y++){let te=se[Y],de=Z[te.materialIndex];if(de&&de.visible){let ye=M(T,de,G,P);T.onBeforeShadow(s,T,b,A,X,ye,te),s.renderBufferDirect(A,null,X,ye,T,te),T.onAfterShadow(s,T,b,A,X,ye,te)}}}else if(Z.visible){let se=M(T,Z,G,P);T.onBeforeShadow(s,T,b,A,X,se,null),s.renderBufferDirect(A,null,X,se,T,null),T.onAfterShadow(s,T,b,A,X,se,null)}}let U=T.children;for(let X=0,Z=U.length;X<Z;X++)x(U[X],b,A,G,C,P)}function E(T){T.target.removeEventListener("dispose",E);for(let A in c){let G=c[A],C=T.target.uuid;C in G&&(G[C].dispose(),delete G[C])}}}function Hy(s,e){function t(){let D=!1,ne=new tt,fe=null,ue=new tt(0,0,0,0);return{setMask:function(ge){fe!==ge&&!D&&(s.colorMask(ge,ge,ge,ge),fe=ge)},setLocked:function(ge){D=ge},setClear:function(ge,be,ze,pe,Ke){Ke===!0&&(ge*=pe,be*=pe,ze*=pe),ne.set(ge,be,ze,pe),ue.equals(ne)===!1&&(s.clearColor(ge,be,ze,pe),ue.copy(ne))},reset:function(){D=!1,fe=null,ue.set(-1,0,0,0)}}}function i(){let D=!1,ne=!1,fe=null,ue=null,ge=null;return{setReversed:function(be){if(ne!==be){let ze=e.get("EXT_clip_control");be?ze.clipControlEXT(ze.LOWER_LEFT_EXT,ze.ZERO_TO_ONE_EXT):ze.clipControlEXT(ze.LOWER_LEFT_EXT,ze.NEGATIVE_ONE_TO_ONE_EXT),ne=be;let pe=ge;ge=null,this.setClear(pe)}},getReversed:function(){return ne},setTest:function(be){be?Me(s.DEPTH_TEST):je(s.DEPTH_TEST)},setMask:function(be){fe!==be&&!D&&(s.depthMask(be),fe=be)},setFunc:function(be){if(ne&&(be=Yp[be]),ue!==be){switch(be){case Zo:s.depthFunc(s.NEVER);break;case Qo:s.depthFunc(s.ALWAYS);break;case el:s.depthFunc(s.LESS);break;case rr:s.depthFunc(s.LEQUAL);break;case tl:s.depthFunc(s.EQUAL);break;case il:s.depthFunc(s.GEQUAL);break;case nl:s.depthFunc(s.GREATER);break;case sl:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}ue=be}},setLocked:function(be){D=be},setClear:function(be){ge!==be&&(ge=be,ne&&(be=1-be),s.clearDepth(be))},reset:function(){D=!1,fe=null,ue=null,ge=null,ne=!1}}}function n(){let D=!1,ne=null,fe=null,ue=null,ge=null,be=null,ze=null,pe=null,Ke=null;return{setTest:function(De){D||(De?Me(s.STENCIL_TEST):je(s.STENCIL_TEST))},setMask:function(De){ne!==De&&!D&&(s.stencilMask(De),ne=De)},setFunc:function(De,Se,Je){(fe!==De||ue!==Se||ge!==Je)&&(s.stencilFunc(De,Se,Je),fe=De,ue=Se,ge=Je)},setOp:function(De,Se,Je){(be!==De||ze!==Se||pe!==Je)&&(s.stencilOp(De,Se,Je),be=De,ze=Se,pe=Je)},setLocked:function(De){D=De},setClear:function(De){Ke!==De&&(s.clearStencil(De),Ke=De)},reset:function(){D=!1,ne=null,fe=null,ue=null,ge=null,be=null,ze=null,pe=null,Ke=null}}}let r=new t,a=new i,o=new n,l={},c=new WeakMap,h={},u={},d={},f=new WeakMap,p=[],_=null,g=!1,m=null,y=null,M=null,x=null,E=null,T=null,b=null,A=new Ue(0,0,0),G=0,C=!1,P=null,K=null,U=null,X=null,Z=null,se=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),Y=!1,ae=0,te=s.getParameter(s.VERSION);te.indexOf("WebGL")!==-1?(ae=parseFloat(/^WebGL (\d)/.exec(te)[1]),Y=ae>=1):te.indexOf("OpenGL ES")!==-1&&(ae=parseFloat(/^OpenGL ES (\d)/.exec(te)[1]),Y=ae>=2);let de=null,ye={},Re=s.getParameter(s.SCISSOR_BOX),Xe=s.getParameter(s.VIEWPORT),oe=new tt().fromArray(Re),ve=new tt().fromArray(Xe);function Ce(D,ne,fe,ue){let ge=new Uint8Array(4),be=s.createTexture();s.bindTexture(D,be),s.texParameteri(D,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(D,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let ze=0;ze<fe;ze++)D===s.TEXTURE_3D||D===s.TEXTURE_2D_ARRAY?s.texImage3D(ne,0,s.RGBA,1,1,ue,0,s.RGBA,s.UNSIGNED_BYTE,ge):s.texImage2D(ne+ze,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,ge);return be}let Oe={};Oe[s.TEXTURE_2D]=Ce(s.TEXTURE_2D,s.TEXTURE_2D,1),Oe[s.TEXTURE_CUBE_MAP]=Ce(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Oe[s.TEXTURE_2D_ARRAY]=Ce(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Oe[s.TEXTURE_3D]=Ce(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),Me(s.DEPTH_TEST),a.setFunc(rr),pt(!1),st(Kh),Me(s.CULL_FACE),xt(Rs);function Me(D){h[D]!==!0&&(s.enable(D),h[D]=!0)}function je(D){h[D]!==!1&&(s.disable(D),h[D]=!1)}function Lt(D,ne){return D===s.FRAMEBUFFER?d[s.DRAW_FRAMEBUFFER]===ne&&d[s.READ_FRAMEBUFFER]===ne?!1:(s.bindFramebuffer(s.FRAMEBUFFER,ne),d[s.DRAW_FRAMEBUFFER]=ne,d[s.READ_FRAMEBUFFER]=ne,!0):d[D]===ne?!1:(s.bindFramebuffer(D,ne),d[D]=ne,!0)}function Be(D){return D===s.FRAMEBUFFER&&(D=s.DRAW_FRAMEBUFFER),d[D]||null}function ht(D,ne){let fe=p,ue=!1;if(D){fe=f.get(ne),fe===void 0&&(fe=[],f.set(ne,fe));let ge=D.textures;if(fe.length!==ge.length||fe[0]!==s.COLOR_ATTACHMENT0){for(let be=0,ze=ge.length;be<ze;be++)fe[be]=s.COLOR_ATTACHMENT0+be;fe.length=ge.length,ue=!0}}else fe[0]!==s.BACK&&(fe[0]=s.BACK,ue=!0);ue&&s.drawBuffers(fe)}function ot(D){return _!==D?(s.useProgram(D),_=D,!0):!1}let Qe={[Cs]:s.FUNC_ADD,[xp]:s.FUNC_SUBTRACT,[_p]:s.FUNC_REVERSE_SUBTRACT};Qe[yp]=s.MIN,Qe[Mp]=s.MAX;let Ot={[Ll]:s.ZERO,[Sp]:s.ONE,[Pl]:s.SRC_COLOR,[Zh]:s.SRC_ALPHA,[Cp]:s.SRC_ALPHA_SATURATE,[Ap]:s.DST_COLOR,[Tp]:s.DST_ALPHA,[wp]:s.ONE_MINUS_SRC_COLOR,[Qh]:s.ONE_MINUS_SRC_ALPHA,[Rp]:s.ONE_MINUS_DST_COLOR,[Ep]:s.ONE_MINUS_DST_ALPHA,[Lp]:s.CONSTANT_COLOR,[Pp]:s.ONE_MINUS_CONSTANT_COLOR,[Ip]:s.CONSTANT_ALPHA,[Dp]:s.ONE_MINUS_CONSTANT_ALPHA};function xt(D,ne,fe,ue,ge,be,ze,pe,Ke,De){if(D===Rs){g===!0&&(je(s.BLEND),g=!1);return}if(g===!1&&(Me(s.BLEND),g=!0),D!==Cl){if(D!==m||De!==C){if((y!==Cs||E!==Cs)&&(s.blendEquation(s.FUNC_ADD),y=Cs,E=Cs),De)switch(D){case Rr:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Yh:s.blendFunc(s.ONE,s.ONE);break;case Jh:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case $h:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:Ge("WebGLState: Invalid blending: ",D);break}else switch(D){case Rr:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Yh:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case Jh:Ge("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case $h:Ge("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ge("WebGLState: Invalid blending: ",D);break}M=null,x=null,T=null,b=null,A.set(0,0,0),G=0,m=D,C=De}return}ge=ge||ne,be=be||fe,ze=ze||ue,(ne!==y||ge!==E)&&(s.blendEquationSeparate(Qe[ne],Qe[ge]),y=ne,E=ge),(fe!==M||ue!==x||be!==T||ze!==b)&&(s.blendFuncSeparate(Ot[fe],Ot[ue],Ot[be],Ot[ze]),M=fe,x=ue,T=be,b=ze),(pe.equals(A)===!1||Ke!==G)&&(s.blendColor(pe.r,pe.g,pe.b,Ke),A.copy(pe),G=Ke),m=D,C=!1}function di(D,ne){D.side===vi?je(s.CULL_FACE):Me(s.CULL_FACE);let fe=D.side===Qt;ne&&(fe=!fe),pt(fe),D.blending===Rr&&D.transparent===!1?xt(Rs):xt(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),a.setFunc(D.depthFunc),a.setTest(D.depthTest),a.setMask(D.depthWrite),r.setMask(D.colorWrite);let ue=D.stencilWrite;o.setTest(ue),ue&&(o.setMask(D.stencilWriteMask),o.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),o.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),ti(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?Me(s.SAMPLE_ALPHA_TO_COVERAGE):je(s.SAMPLE_ALPHA_TO_COVERAGE)}function pt(D){P!==D&&(D?s.frontFace(s.CW):s.frontFace(s.CCW),P=D)}function st(D){D!==gp?(Me(s.CULL_FACE),D!==K&&(D===Kh?s.cullFace(s.BACK):D===bp?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):je(s.CULL_FACE),K=D}function Pt(D){D!==U&&(Y&&s.lineWidth(D),U=D)}function ti(D,ne,fe){D?(Me(s.POLYGON_OFFSET_FILL),(X!==ne||Z!==fe)&&(X=ne,Z=fe,a.getReversed()&&(ne=-ne,fe=-fe),s.polygonOffset(ne,fe))):je(s.POLYGON_OFFSET_FILL)}function Kt(D){D?Me(s.SCISSOR_TEST):je(s.SCISSOR_TEST)}function zt(D){D===void 0&&(D=s.TEXTURE0+se-1),de!==D&&(s.activeTexture(D),de=D)}function q(D,ne,fe){fe===void 0&&(de===null?fe=s.TEXTURE0+se-1:fe=de);let ue=ye[fe];ue===void 0&&(ue={type:void 0,texture:void 0},ye[fe]=ue),(ue.type!==D||ue.texture!==ne)&&(de!==fe&&(s.activeTexture(fe),de=fe),s.bindTexture(D,ne||Oe[D]),ue.type=D,ue.texture=ne)}function ii(){let D=ye[de];D!==void 0&&D.type!==void 0&&(s.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function mt(){try{s.compressedTexImage2D(...arguments)}catch(D){Ge("WebGLState:",D)}}function F(){try{s.compressedTexImage3D(...arguments)}catch(D){Ge("WebGLState:",D)}}function N(){try{s.texSubImage2D(...arguments)}catch(D){Ge("WebGLState:",D)}}function le(){try{s.texSubImage3D(...arguments)}catch(D){Ge("WebGLState:",D)}}function re(){try{s.compressedTexSubImage2D(...arguments)}catch(D){Ge("WebGLState:",D)}}function ie(){try{s.compressedTexSubImage3D(...arguments)}catch(D){Ge("WebGLState:",D)}}function w(){try{s.texStorage2D(...arguments)}catch(D){Ge("WebGLState:",D)}}function v(){try{s.texStorage3D(...arguments)}catch(D){Ge("WebGLState:",D)}}function L(){try{s.texImage2D(...arguments)}catch(D){Ge("WebGLState:",D)}}function I(){try{s.texImage3D(...arguments)}catch(D){Ge("WebGLState:",D)}}function O(D){return u[D]!==void 0?u[D]:s.getParameter(D)}function k(D,ne){u[D]!==ne&&(s.pixelStorei(D,ne),u[D]=ne)}function W(D){oe.equals(D)===!1&&(s.scissor(D.x,D.y,D.z,D.w),oe.copy(D))}function B(D){ve.equals(D)===!1&&(s.viewport(D.x,D.y,D.z,D.w),ve.copy(D))}function H(D,ne){let fe=c.get(ne);fe===void 0&&(fe=new WeakMap,c.set(ne,fe));let ue=fe.get(D);ue===void 0&&(ue=s.getUniformBlockIndex(ne,D.name),s.uniformBlockBinding(ne,ue,ue),fe.set(D,ue))}function he(D,ne,fe){let ge=c.get(ne).get(D);l[ge]!==fe&&(s.bindBufferBase(s.UNIFORM_BUFFER,ge,fe),l[ge]=fe)}function me(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),h={},u={},de=null,ye={},d={},l={},f=new WeakMap,p=[],_=null,g=!1,m=null,y=null,M=null,x=null,E=null,T=null,b=null,A=new Ue(0,0,0),G=0,C=!1,P=null,K=null,U=null,X=null,Z=null,oe.set(0,0,s.canvas.width,s.canvas.height),ve.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:Me,disable:je,bindFramebuffer:Lt,getBoundFramebuffer:Be,drawBuffers:ht,useProgram:ot,setBlending:xt,setMaterial:di,setFlipSided:pt,setCullFace:st,setLineWidth:Pt,setPolygonOffset:ti,setScissorTest:Kt,activeTexture:zt,bindTexture:q,unbindTexture:ii,compressedTexImage2D:mt,compressedTexImage3D:F,texImage2D:L,texImage3D:I,pixelStorei:k,getParameter:O,updateUBOMapping:H,uniformBlockBinding:he,texStorage2D:w,texStorage3D:v,texSubImage2D:N,texSubImage3D:le,compressedTexSubImage2D:re,compressedTexSubImage3D:ie,scissor:W,viewport:B,reset:me}}function Vy(s,e,t,i,n,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new we,h=new WeakMap,u=new Set,d,f=new WeakMap,p=new Set,_=new FinalizationRegistry(w=>p.delete(w)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(w,v){return g?new OffscreenCanvas(w,v):lr("canvas")}function y(w,v,L){let I=1,O=ie(w);if((O.width>L||O.height>L)&&(I=L/Math.max(O.width,O.height)),I<1)if(typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&w instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&w instanceof ImageBitmap||typeof VideoFrame<"u"&&w instanceof VideoFrame){let k=Math.floor(I*O.width),W=Math.floor(I*O.height);d===void 0&&(d=m(k,W));let B=v?m(k,W):d;return B.width=k,B.height=W,B.getContext("2d").drawImage(w,0,0,k,W),Ne("WebGLRenderer: Texture has been resized from ("+O.width+"x"+O.height+") to ("+k+"x"+W+")."),B}else return"data"in w&&Ne("WebGLRenderer: Image in DataTexture is too big ("+O.width+"x"+O.height+")."),w;return w}function M(w){return w.type===xi&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:w.generateMipmaps}function x(w){s.generateMipmap(w)}function E(w){return w.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:w.isWebGL3DRenderTarget?s.TEXTURE_3D:w.isWebGLArrayRenderTarget||w.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function T(w,v,L,I,O,k=!1){if(w!==null){if(s[w]!==void 0)return s[w];Ne("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+w+"'")}let W;I&&(W=e.get("EXT_texture_norm16"),W||Ne("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let B=v;if(v===s.RED&&(L===s.FLOAT&&(B=s.R32F),L===s.HALF_FLOAT&&(B=s.R16F),L===s.UNSIGNED_BYTE&&(B=s.R8),L===s.UNSIGNED_SHORT&&W&&(B=W.R16_EXT),L===s.SHORT&&W&&(B=W.R16_SNORM_EXT)),v===s.RED_INTEGER&&(L===s.UNSIGNED_BYTE&&(B=s.R8UI),L===s.UNSIGNED_SHORT&&(B=s.R16UI),L===s.UNSIGNED_INT&&(B=s.R32UI),L===s.BYTE&&(B=s.R8I),L===s.SHORT&&(B=s.R16I),L===s.INT&&(B=s.R32I)),v===s.RG&&(L===s.FLOAT&&(B=s.RG32F),L===s.HALF_FLOAT&&(B=s.RG16F),L===s.UNSIGNED_BYTE&&(B=s.RG8),L===s.UNSIGNED_SHORT&&W&&(B=W.RG16_EXT),L===s.SHORT&&W&&(B=W.RG16_SNORM_EXT)),v===s.RG_INTEGER&&(L===s.UNSIGNED_BYTE&&(B=s.RG8UI),L===s.UNSIGNED_SHORT&&(B=s.RG16UI),L===s.UNSIGNED_INT&&(B=s.RG32UI),L===s.BYTE&&(B=s.RG8I),L===s.SHORT&&(B=s.RG16I),L===s.INT&&(B=s.RG32I)),v===s.RGB_INTEGER&&(L===s.UNSIGNED_BYTE&&(B=s.RGB8UI),L===s.UNSIGNED_SHORT&&(B=s.RGB16UI),L===s.UNSIGNED_INT&&(B=s.RGB32UI),L===s.BYTE&&(B=s.RGB8I),L===s.SHORT&&(B=s.RGB16I),L===s.INT&&(B=s.RGB32I)),v===s.RGBA_INTEGER&&(L===s.UNSIGNED_BYTE&&(B=s.RGBA8UI),L===s.UNSIGNED_SHORT&&(B=s.RGBA16UI),L===s.UNSIGNED_INT&&(B=s.RGBA32UI),L===s.BYTE&&(B=s.RGBA8I),L===s.SHORT&&(B=s.RGBA16I),L===s.INT&&(B=s.RGBA32I)),v===s.RGB&&(L===s.UNSIGNED_SHORT&&W&&(B=W.RGB16_EXT),L===s.SHORT&&W&&(B=W.RGB16_SNORM_EXT),L===s.UNSIGNED_INT_5_9_9_9_REV&&(B=s.RGB9_E5),L===s.UNSIGNED_INT_10F_11F_11F_REV&&(B=s.R11F_G11F_B10F)),v===s.RGBA){let H=k?la:et.getTransfer(O);L===s.FLOAT&&(B=s.RGBA32F),L===s.HALF_FLOAT&&(B=s.RGBA16F),L===s.UNSIGNED_BYTE&&(B=H===dt?s.SRGB8_ALPHA8:s.RGBA8),L===s.UNSIGNED_SHORT&&W&&(B=W.RGBA16_EXT),L===s.SHORT&&W&&(B=W.RGBA16_SNORM_EXT),L===s.UNSIGNED_SHORT_4_4_4_4&&(B=s.RGBA4),L===s.UNSIGNED_SHORT_5_5_5_1&&(B=s.RGB5_A1)}return(B===s.R16F||B===s.R32F||B===s.RG16F||B===s.RG32F||B===s.RGBA16F||B===s.RGBA32F)&&e.get("EXT_color_buffer_float"),B}function b(w,v){let L;return w?v===null||v===Zi||v===Ps?L=s.DEPTH24_STENCIL8:v===xi?L=s.DEPTH32F_STENCIL8:v===Lr&&(L=s.DEPTH24_STENCIL8,Ne("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===Zi||v===Ps?L=s.DEPTH_COMPONENT24:v===xi?L=s.DEPTH_COMPONENT32F:v===Lr&&(L=s.DEPTH_COMPONENT16),L}function A(w,v){return M(w)===!0||w.isFramebufferTexture&&w.minFilter!==yt&&w.minFilter!==Dt?Math.log2(Math.max(v.width,v.height))+1:w.mipmaps.length>0?w.mipmaps.length:w.isCompressedTexture&&Array.isArray(w.image)?v.mipmaps.length:1}function G(w){let v=new WeakRef(w);i.get(w).__ref=v,p.add(v),_.register(w,v,v)}function C(w){let v=i.get(w).__ref;v!==void 0&&(p.delete(v),_.unregister(v))}function P(w){U(w.target)}function K(w){X(w.target)}function U(w){w.removeEventListener("dispose",P),C(w),se(w),w.isVideoTexture&&h.delete(w),w.isHTMLTexture&&u.delete(w)}function X(w){w.removeEventListener("dispose",K),C(w),ae(w)}function Z(){for(let w of p){let v=w.deref();v!==void 0&&(v.isRenderTarget===!0?X(v):U(v))}p.clear(),u.clear()}function se(w){let v=i.get(w);if(v.__webglInit===void 0)return;let L=w.source,I=f.get(L);if(I){let O=I[v.__cacheKey];O.usedTimes--,O.usedTimes===0&&Y(w),Object.keys(I).length===0&&f.delete(L)}i.remove(w)}function Y(w){let v=i.get(w);s.deleteTexture(v.__webglTexture);let L=w.source,I=f.get(L);delete I[v.__cacheKey],a.memory.textures--}function ae(w){let v=i.get(w);v.__depthDisposeCallback&&v.__depthDisposeCallback();let L=w.depthTexture;if(L&&L.renderTarget===w&&U(L),w.isWebGLCubeRenderTarget)for(let O=0;O<6;O++){if(Array.isArray(v.__webglFramebuffer[O]))for(let k=0;k<v.__webglFramebuffer[O].length;k++)s.deleteFramebuffer(v.__webglFramebuffer[O][k]);else s.deleteFramebuffer(v.__webglFramebuffer[O]);v.__webglDepthbuffer&&s.deleteRenderbuffer(v.__webglDepthbuffer[O])}else{if(Array.isArray(v.__webglFramebuffer))for(let O=0;O<v.__webglFramebuffer.length;O++)s.deleteFramebuffer(v.__webglFramebuffer[O]);else s.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&s.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&s.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let O=0;O<v.__webglColorRenderbuffer.length;O++)v.__webglColorRenderbuffer[O]&&s.deleteRenderbuffer(v.__webglColorRenderbuffer[O]);v.__webglDepthRenderbuffer&&s.deleteRenderbuffer(v.__webglDepthRenderbuffer)}let I=w.textures;for(let O=0,k=I.length;O<k;O++){let W=i.get(I[O]);W.__webglTexture&&(s.deleteTexture(W.__webglTexture),a.memory.textures--),i.remove(I[O])}i.remove(w)}let te=0;function de(){te=0}function ye(){return te}function Re(w){te=w}function Xe(){let w=te;return w>=n.maxTextures&&Ne("WebGLTextures: Trying to use "+(w+1)+" texture units while this GPU supports only "+n.maxTextures),te+=1,w}function oe(w){let v=[];return v.push(w.wrapS),v.push(w.wrapT),v.push(w.wrapR||0),v.push(w.magFilter),v.push(w.minFilter),v.push(w.anisotropy),v.push(w.internalFormat),v.push(w.format),v.push(w.type),v.push(w.generateMipmaps),v.push(w.mipmapsAutoUpdate),v.push(w.premultiplyAlpha),v.push(w.flipY),v.push(w.unpackAlignment),v.push(w.colorSpace),v.join()}function ve(w,v){let L=i.get(w);if(w.isVideoTexture&&le(w),w.isRenderTargetTexture===!1&&w.isExternalTexture!==!0&&w.version>0&&L.__version!==w.version){let I=w.image;if(I===null)Ne("WebGLRenderer: Texture marked for update but no image data found.");else if(I.complete===!1)Ne("WebGLRenderer: Texture marked for update but image is incomplete");else{xt(L,w,v);return}}else w.isExternalTexture&&(L.__webglTexture=w.sourceTexture?w.sourceTexture:null);t.bindTexture(s.TEXTURE_2D,L.__webglTexture,s.TEXTURE0+v)}function Ce(w,v){let L=i.get(w);if(w.isRenderTargetTexture===!1&&w.version>0&&L.__version!==w.version){xt(L,w,v);return}else w.isExternalTexture&&(L.__webglTexture=w.sourceTexture?w.sourceTexture:null);t.bindTexture(s.TEXTURE_2D_ARRAY,L.__webglTexture,s.TEXTURE0+v)}function Oe(w,v){let L=i.get(w);if(w.isRenderTargetTexture===!1&&w.version>0&&L.__version!==w.version){xt(L,w,v);return}t.bindTexture(s.TEXTURE_3D,L.__webglTexture,s.TEXTURE0+v)}function Me(w,v){let L=i.get(w);if(w.version>0&&L.__version!==w.version){di(L,w,v);return}t.bindTexture(s.TEXTURE_CUBE_MAP,L.__webglTexture,s.TEXTURE0+v)}let je={[Yn]:s.REPEAT,[Ii]:s.CLAMP_TO_EDGE,[ar]:s.MIRRORED_REPEAT},Lt={[yt]:s.NEAREST,[Cr]:s.NEAREST_MIPMAP_NEAREST,[za]:s.NEAREST_MIPMAP_LINEAR,[Dt]:s.LINEAR,[Dl]:s.LINEAR_MIPMAP_NEAREST,[hn]:s.LINEAR_MIPMAP_LINEAR},Be={[Gp]:s.NEVER,[bu]:s.ALWAYS,[Hp]:s.LESS,[mu]:s.LEQUAL,[Vp]:s.EQUAL,[gu]:s.GEQUAL,[Wp]:s.GREATER,[qp]:s.NOTEQUAL};function ht(w,v){let L=v.magFilter,I=v.minFilter;if(v.type===xi&&v.format!==rn&&v.format!==un&&e.has("OES_texture_float_linear")===!1&&((L!==yt||I!==yt&&I!==Cr)&&Ni("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),L=yt,I=I!==yt&&I!==Dt&&v.mipmaps.length>0?Cr:yt),s.texParameteri(w,s.TEXTURE_WRAP_S,je[v.wrapS]),s.texParameteri(w,s.TEXTURE_WRAP_T,je[v.wrapT]),(w===s.TEXTURE_3D||w===s.TEXTURE_2D_ARRAY)&&s.texParameteri(w,s.TEXTURE_WRAP_R,je[v.wrapR]),s.texParameteri(w,s.TEXTURE_MAG_FILTER,Lt[L]),s.texParameteri(w,s.TEXTURE_MIN_FILTER,Lt[I]),v.compareFunction&&(s.texParameteri(w,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(w,s.TEXTURE_COMPARE_FUNC,Be[v.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===yt||v.minFilter!==za&&v.minFilter!==hn||v.type===xi&&e.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||i.get(v).__currentAnisotropy){let O=e.get("EXT_texture_filter_anisotropic");s.texParameterf(w,O.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,n.getMaxAnisotropy())),i.get(v).__currentAnisotropy=v.anisotropy}}}function ot(w,v){let L=!1;w.__webglInit===void 0&&(w.__webglInit=!0,v.addEventListener("dispose",P),G(v));let I=v.source,O=f.get(I);O===void 0&&(O={},f.set(I,O));let k=oe(v);if(k!==w.__cacheKey){O[k]===void 0&&(O[k]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,L=!0),O[k].usedTimes++;let W=O[w.__cacheKey];W!==void 0&&(O[w.__cacheKey].usedTimes--,W.usedTimes===0&&Y(v)),w.__cacheKey=k,w.__webglTexture=O[k].texture}return L}function Qe(w,v,L){return Math.floor(Math.floor(w/L)/v)}function Ot(w,v,L,I){let k=w.updateRanges;if(k.length===0)t.texSubImage2D(s.TEXTURE_2D,0,0,0,v.width,v.height,L,I,v.data);else{k.sort((me,D)=>me.start-D.start);let W=0;for(let me=1;me<k.length;me++){let D=k[W],ne=k[me],fe=D.start+D.count,ue=Qe(ne.start,v.width,4),ge=Qe(D.start,v.width,4);ne.start<=fe+1&&ue===ge&&Qe(ne.start+ne.count-1,v.width,4)===ue?D.count=Math.max(D.count,ne.start+ne.count-D.start):(++W,k[W]=ne)}k.length=W+1;let B=t.getParameter(s.UNPACK_ROW_LENGTH),H=t.getParameter(s.UNPACK_SKIP_PIXELS),he=t.getParameter(s.UNPACK_SKIP_ROWS);t.pixelStorei(s.UNPACK_ROW_LENGTH,v.width);for(let me=0,D=k.length;me<D;me++){let ne=k[me],fe=Math.floor(ne.start/4),ue=Math.ceil(ne.count/4),ge=fe%v.width,be=Math.floor(fe/v.width),ze=ue,pe=1;t.pixelStorei(s.UNPACK_SKIP_PIXELS,ge),t.pixelStorei(s.UNPACK_SKIP_ROWS,be),t.texSubImage2D(s.TEXTURE_2D,0,ge,be,ze,pe,L,I,v.data)}w.clearUpdateRanges(),t.pixelStorei(s.UNPACK_ROW_LENGTH,B),t.pixelStorei(s.UNPACK_SKIP_PIXELS,H),t.pixelStorei(s.UNPACK_SKIP_ROWS,he)}}function xt(w,v,L){let I=s.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(I=s.TEXTURE_2D_ARRAY),v.isData3DTexture&&(I=s.TEXTURE_3D);let O=ot(w,v),k=v.source;t.bindTexture(I,w.__webglTexture,s.TEXTURE0+L);let W=i.get(k);if(k.version!==W.__version||O===!0){if(t.activeTexture(s.TEXTURE0+L),(typeof ImageBitmap<"u"&&v.image instanceof ImageBitmap)===!1){let pe=et.getPrimaries(et.workingColorSpace),Ke=v.colorSpace===Nn?null:et.getPrimaries(v.colorSpace),De=v.colorSpace===Nn||pe===Ke?s.NONE:s.BROWSER_DEFAULT_WEBGL;t.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,De)}t.pixelStorei(s.UNPACK_ALIGNMENT,v.unpackAlignment);let H=y(v.image,!1,n.maxTextureSize);H=re(v,H);let he=r.convert(v.format,v.colorSpace),me=r.convert(v.type),D=T(v.internalFormat,he,me,v.normalized,v.colorSpace,v.isVideoTexture);ht(I,v);let ne,fe=v.mipmaps,ue=v.isVideoTexture!==!0,ge=W.__version===void 0||O===!0,be=k.dataReady,ze=A(v,H);if(v.isDepthTexture)D=b(v.format===un,v.type),ge&&(ue?t.texStorage2D(s.TEXTURE_2D,1,D,H.width,H.height):t.texImage2D(s.TEXTURE_2D,0,D,H.width,H.height,0,he,me,null));else if(v.isDataTexture)if(fe.length>0){ue&&ge&&t.texStorage2D(s.TEXTURE_2D,ze,D,fe[0].width,fe[0].height);for(let pe=0,Ke=fe.length;pe<Ke;pe++)ne=fe[pe],ue?be&&t.texSubImage2D(s.TEXTURE_2D,pe,0,0,ne.width,ne.height,he,me,ne.data):t.texImage2D(s.TEXTURE_2D,pe,D,ne.width,ne.height,0,he,me,ne.data);v.generateMipmaps=!1}else ue?(ge&&t.texStorage2D(s.TEXTURE_2D,ze,D,H.width,H.height),be&&Ot(v,H,he,me)):t.texImage2D(s.TEXTURE_2D,0,D,H.width,H.height,0,he,me,H.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){ue&&ge&&t.texStorage3D(s.TEXTURE_2D_ARRAY,ze,D,fe[0].width,fe[0].height,H.depth);for(let pe=0,Ke=fe.length;pe<Ke;pe++)if(ne=fe[pe],v.format!==Fi)if(he!==null)if(ue){if(be)if(v.layerUpdates.size>0){let De=Ru(ne.width,ne.height,v.format,v.type);for(let Se of v.layerUpdates){let Je=ne.data.subarray(Se*De/ne.data.BYTES_PER_ELEMENT,(Se+1)*De/ne.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,pe,0,0,Se,ne.width,ne.height,1,he,Je)}}else t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,pe,0,0,0,ne.width,ne.height,H.depth,he,ne.data)}else t.compressedTexImage3D(s.TEXTURE_2D_ARRAY,pe,D,ne.width,ne.height,H.depth,0,ne.data,0,0);else Ne("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ue?be&&t.texSubImage3D(s.TEXTURE_2D_ARRAY,pe,0,0,0,ne.width,ne.height,H.depth,he,me,ne.data):t.texImage3D(s.TEXTURE_2D_ARRAY,pe,D,ne.width,ne.height,H.depth,0,he,me,ne.data);v.layerUpdates.size>0&&v.clearLayerUpdates()}else{ue&&ge&&t.texStorage2D(s.TEXTURE_2D,ze,D,fe[0].width,fe[0].height);for(let pe=0,Ke=fe.length;pe<Ke;pe++)ne=fe[pe],v.format!==Fi?he!==null?ue?be&&t.compressedTexSubImage2D(s.TEXTURE_2D,pe,0,0,ne.width,ne.height,he,ne.data):t.compressedTexImage2D(s.TEXTURE_2D,pe,D,ne.width,ne.height,0,ne.data):Ne("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ue?be&&t.texSubImage2D(s.TEXTURE_2D,pe,0,0,ne.width,ne.height,he,me,ne.data):t.texImage2D(s.TEXTURE_2D,pe,D,ne.width,ne.height,0,he,me,ne.data)}else if(v.isDataArrayTexture)if(ue){if(ge&&t.texStorage3D(s.TEXTURE_2D_ARRAY,ze,D,H.width,H.height,H.depth),be)if(v.layerUpdates.size>0){let pe=Ru(H.width,H.height,v.format,v.type);for(let Ke of v.layerUpdates){let De=H.data.subarray(Ke*pe/H.data.BYTES_PER_ELEMENT,(Ke+1)*pe/H.data.BYTES_PER_ELEMENT);t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,Ke,H.width,H.height,1,he,me,De)}v.clearLayerUpdates()}else t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,H.width,H.height,H.depth,he,me,H.data)}else t.texImage3D(s.TEXTURE_2D_ARRAY,0,D,H.width,H.height,H.depth,0,he,me,H.data);else if(v.isData3DTexture)ue?(ge&&t.texStorage3D(s.TEXTURE_3D,ze,D,H.width,H.height,H.depth),be&&t.texSubImage3D(s.TEXTURE_3D,0,0,0,0,H.width,H.height,H.depth,he,me,H.data)):t.texImage3D(s.TEXTURE_3D,0,D,H.width,H.height,H.depth,0,he,me,H.data);else if(v.isFramebufferTexture){if(ge)if(ue)t.texStorage2D(s.TEXTURE_2D,ze,D,H.width,H.height);else{let pe=H.width,Ke=H.height;for(let De=0;De<ze;De++)t.texImage2D(s.TEXTURE_2D,De,D,pe,Ke,0,he,me,null),pe>>=1,Ke>>=1}}else if(v.isHTMLTexture){if(typeof s.texElementSubImage2D=="function"){let pe=s.canvas;if(pe.getAttribute("content")!=="drawable"&&pe.setAttribute("content","drawable"),H.hasAttribute("drawable")||H.setAttribute("drawable",""),H.parentNode!==pe){pe.appendChild(H),u.add(v),pe.onpaint=Je=>{let Ft=Je.changedElements;for(let Vi of u)Ft.includes(Vi.image)&&(Vi.needsUpdate=!0)},pe.requestPaint();return}let Ke;try{Ke=pe.getElementImageDefaultSize(H)}catch(Je){if(Je.name!=="InvalidStateError")throw Je;pe.requestPaint();return}let De=Math.ceil(Ke.width),Se=Math.ceil(Ke.height);if(De===0||Se===0)return;(ge||w.__width!==De||w.__height!==Se)&&(t.texImage2D(s.TEXTURE_2D,0,s.RGBA8,De,Se,0,s.RGBA,s.UNSIGNED_BYTE,null),w.__width=De,w.__height=Se),s.texElementSubImage2D(s.TEXTURE_2D,0,0,0,H,{width:De,height:Se}),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(fe.length>0){if(ue&&ge){let pe=ie(fe[0]);t.texStorage2D(s.TEXTURE_2D,ze,D,pe.width,pe.height)}for(let pe=0,Ke=fe.length;pe<Ke;pe++)ne=fe[pe],ue?be&&t.texSubImage2D(s.TEXTURE_2D,pe,0,0,he,me,ne):t.texImage2D(s.TEXTURE_2D,pe,D,he,me,ne);v.generateMipmaps=!1}else if(ue){if(ge){let pe=ie(H);t.texStorage2D(s.TEXTURE_2D,ze,D,pe.width,pe.height)}be&&t.texSubImage2D(s.TEXTURE_2D,0,0,0,he,me,H)}else t.texImage2D(s.TEXTURE_2D,0,D,he,me,H);M(v)&&v.mipmapsAutoUpdate===!0&&x(I),W.__version=k.version,v.onUpdate&&v.onUpdate(v)}w.__version=v.version}function di(w,v,L){if(v.image.length!==6)return;let I=ot(w,v),O=v.source;t.bindTexture(s.TEXTURE_CUBE_MAP,w.__webglTexture,s.TEXTURE0+L);let k=i.get(O);if(O.version!==k.__version||I===!0){t.activeTexture(s.TEXTURE0+L);let W=et.getPrimaries(et.workingColorSpace),B=v.colorSpace===Nn?null:et.getPrimaries(v.colorSpace),H=v.colorSpace===Nn||W===B?s.NONE:s.BROWSER_DEFAULT_WEBGL;t.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(s.UNPACK_ALIGNMENT,v.unpackAlignment),t.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,H);let he=v.isCompressedTexture||v.image[0].isCompressedTexture,me=v.image[0]&&v.image[0].isDataTexture,D=[];for(let Se=0;Se<6;Se++)!he&&!me?D[Se]=y(v.image[Se],!0,n.maxCubemapSize):D[Se]=me?v.image[Se].image:v.image[Se],D[Se]=re(v,D[Se]);let ne=D[0],fe=r.convert(v.format,v.colorSpace),ue=r.convert(v.type),ge=T(v.internalFormat,fe,ue,v.normalized,v.colorSpace),be=v.isVideoTexture!==!0,ze=k.__version===void 0||I===!0,pe=O.dataReady,Ke=A(v,ne);ht(s.TEXTURE_CUBE_MAP,v);let De;if(v.isDepthTexture){if(ge=b(v.format===un,v.type),ze)if(be)t.texStorage2D(s.TEXTURE_CUBE_MAP,1,ge,ne.width,ne.height);else for(let Se=0;Se<6;Se++)t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Se,0,ge,ne.width,ne.height,0,fe,ue,null)}else if(he){be&&ze&&t.texStorage2D(s.TEXTURE_CUBE_MAP,Ke,ge,ne.width,ne.height);for(let Se=0;Se<6;Se++){De=D[Se].mipmaps;for(let Je=0;Je<De.length;Je++){let Ft=De[Je];v.format!==Fi?fe!==null?be?pe&&t.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Se,Je,0,0,Ft.width,Ft.height,fe,Ft.data):t.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Se,Je,ge,Ft.width,Ft.height,0,Ft.data):Ne("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):be?pe&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Se,Je,0,0,Ft.width,Ft.height,fe,ue,Ft.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Se,Je,ge,Ft.width,Ft.height,0,fe,ue,Ft.data)}}}else{if(De=v.mipmaps,be&&ze){De.length>0&&Ke++;let Se=ie(D[0]);t.texStorage2D(s.TEXTURE_CUBE_MAP,Ke,ge,Se.width,Se.height)}for(let Se=0;Se<6;Se++)if(me){be?pe&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Se,0,0,0,D[Se].width,D[Se].height,fe,ue,D[Se].data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Se,0,ge,D[Se].width,D[Se].height,0,fe,ue,D[Se].data);for(let Je=0;Je<De.length;Je++){let Vi=De[Je].image[Se].image;be?pe&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Se,Je+1,0,0,Vi.width,Vi.height,fe,ue,Vi.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Se,Je+1,ge,Vi.width,Vi.height,0,fe,ue,Vi.data)}}else{be?pe&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Se,0,0,0,fe,ue,D[Se]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Se,0,ge,fe,ue,D[Se]);for(let Je=0;Je<De.length;Je++){let Ft=De[Je];be?pe&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Se,Je+1,0,0,fe,ue,Ft.image[Se]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Se,Je+1,ge,fe,ue,Ft.image[Se])}}}M(v)&&v.mipmapsAutoUpdate===!0&&x(s.TEXTURE_CUBE_MAP),k.__version=O.version,v.onUpdate&&v.onUpdate(v)}w.__version=v.version}function pt(w,v,L,I,O,k){let W=r.convert(L.format,L.colorSpace),B=r.convert(L.type),H=T(L.internalFormat,W,B,L.normalized,L.colorSpace),he=i.get(v),me=i.get(L);if(me.__renderTarget=v,!he.__hasExternalTextures){let D=Math.max(1,v.width>>k),ne=Math.max(1,v.height>>k);O===s.TEXTURE_3D||O===s.TEXTURE_2D_ARRAY?t.texImage3D(O,k,H,D,ne,v.depth,0,W,B,null):t.texImage2D(O,k,H,D,ne,0,W,B,null)}t.bindFramebuffer(s.FRAMEBUFFER,w),N(v)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,I,O,me.__webglTexture,0,F(v)):(O===s.TEXTURE_2D||O>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&O<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,I,O,me.__webglTexture,k),t.bindFramebuffer(s.FRAMEBUFFER,null)}function st(w,v,L){if(s.bindRenderbuffer(s.RENDERBUFFER,w),v.depthBuffer){let I=v.depthTexture,O=I&&I.isDepthTexture?I.type:null,k=b(v.stencilBuffer,O),W=v.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;N(v)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,F(v),k,v.width,v.height):L?s.renderbufferStorageMultisample(s.RENDERBUFFER,F(v),k,v.width,v.height):s.renderbufferStorage(s.RENDERBUFFER,k,v.width,v.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,W,s.RENDERBUFFER,w)}else{let I=v.textures;for(let O=0;O<I.length;O++){let k=I[O],W=r.convert(k.format,k.colorSpace),B=r.convert(k.type),H=T(k.internalFormat,W,B,k.normalized,k.colorSpace);N(v)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,F(v),H,v.width,v.height):L?s.renderbufferStorageMultisample(s.RENDERBUFFER,F(v),H,v.width,v.height):s.renderbufferStorage(s.RENDERBUFFER,H,v.width,v.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Pt(w,v,L){let I=v.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(s.FRAMEBUFFER,w),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let O=i.get(v.depthTexture);O.__renderTarget=v;let k=I?v.depthTexture.image[0]:v.depthTexture.image;(!O.__webglTexture||k.width!==v.width||k.height!==v.height)&&(k.width=v.width,k.height=v.height,v.depthTexture.needsUpdate=!0),I?Me(v.depthTexture,0):ve(v.depthTexture,0);let W=O.__webglTexture,B=F(v),H=I?s.TEXTURE_CUBE_MAP_POSITIVE_X+L:s.TEXTURE_2D,he=v.depthTexture.format===un?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(v.depthTexture.format===rn)N(v)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,he,H,W,0,B):s.framebufferTexture2D(s.FRAMEBUFFER,he,H,W,0);else if(v.depthTexture.format===un)N(v)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,he,H,W,0,B):s.framebufferTexture2D(s.FRAMEBUFFER,he,H,W,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function ti(w){let v=i.get(w),L=w.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==w.depthTexture){let I=w.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),I){let O=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,I.removeEventListener("dispose",O)};I.addEventListener("dispose",O),v.__depthDisposeCallback=O}v.__boundDepthTexture=I}if(w.depthTexture&&!v.__autoAllocateDepthBuffer)if(L)for(let I=0;I<6;I++)Pt(v.__webglFramebuffer[I],w,I);else w.texture.mipmaps.length>0?Pt(v.__webglFramebuffer[0],w,0):Pt(v.__webglFramebuffer,w,0);else if(L){v.__webglDepthbuffer=[];for(let I=0;I<6;I++)if(t.bindFramebuffer(s.FRAMEBUFFER,v.__webglFramebuffer[I]),v.__webglDepthbuffer[I]===void 0)v.__webglDepthbuffer[I]=s.createRenderbuffer(),st(v.__webglDepthbuffer[I],w,!1);else{let O=w.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,k=v.__webglDepthbuffer[I];s.bindRenderbuffer(s.RENDERBUFFER,k),s.framebufferRenderbuffer(s.FRAMEBUFFER,O,s.RENDERBUFFER,k)}}else if(w.texture.mipmaps.length>0?t.bindFramebuffer(s.FRAMEBUFFER,v.__webglFramebuffer[0]):t.bindFramebuffer(s.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=s.createRenderbuffer(),st(v.__webglDepthbuffer,w,!1);else{let O=w.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,k=v.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,k),s.framebufferRenderbuffer(s.FRAMEBUFFER,O,s.RENDERBUFFER,k)}t.bindFramebuffer(s.FRAMEBUFFER,null)}function Kt(w,v,L){let I=i.get(w);v!==void 0&&pt(I.__webglFramebuffer,w,w.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),L!==void 0&&ti(w)}function zt(w){let v=w.texture,L=i.get(w),I=i.get(v);w.addEventListener("dispose",K),G(w);let O=w.textures,k=w.isWebGLCubeRenderTarget===!0,W=O.length>1;if(W||(I.__webglTexture===void 0&&(I.__webglTexture=s.createTexture()),I.__version=v.version,a.memory.textures++),k){L.__webglFramebuffer=[];for(let B=0;B<6;B++)if(v.mipmaps.length>0){L.__webglFramebuffer[B]=[];for(let H=0;H<v.mipmaps.length;H++)L.__webglFramebuffer[B][H]=s.createFramebuffer()}else L.__webglFramebuffer[B]=s.createFramebuffer()}else{if(v.mipmaps.length>0){L.__webglFramebuffer=[];for(let B=0;B<v.mipmaps.length;B++)L.__webglFramebuffer[B]=s.createFramebuffer()}else L.__webglFramebuffer=s.createFramebuffer();if(W)for(let B=0,H=O.length;B<H;B++){let he=i.get(O[B]);he.__webglTexture===void 0&&(he.__webglTexture=s.createTexture(),a.memory.textures++)}if(w.samples>0&&N(w)===!1){L.__webglMultisampledFramebuffer=s.createFramebuffer(),L.__webglColorRenderbuffer=[],t.bindFramebuffer(s.FRAMEBUFFER,L.__webglMultisampledFramebuffer);for(let B=0;B<O.length;B++){let H=O[B];L.__webglColorRenderbuffer[B]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,L.__webglColorRenderbuffer[B]);let he=r.convert(H.format,H.colorSpace),me=r.convert(H.type),D=T(H.internalFormat,he,me,H.normalized,H.colorSpace,w.isXRRenderTarget===!0),ne=F(w);s.renderbufferStorageMultisample(s.RENDERBUFFER,ne,D,w.width,w.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+B,s.RENDERBUFFER,L.__webglColorRenderbuffer[B])}s.bindRenderbuffer(s.RENDERBUFFER,null),w.depthBuffer&&(L.__webglDepthRenderbuffer=s.createRenderbuffer(),st(L.__webglDepthRenderbuffer,w,!0)),t.bindFramebuffer(s.FRAMEBUFFER,null)}}if(k){t.bindTexture(s.TEXTURE_CUBE_MAP,I.__webglTexture),ht(s.TEXTURE_CUBE_MAP,v);for(let B=0;B<6;B++)if(v.mipmaps.length>0)for(let H=0;H<v.mipmaps.length;H++)pt(L.__webglFramebuffer[B][H],w,v,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+B,H);else pt(L.__webglFramebuffer[B],w,v,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+B,0);M(v)?x(s.TEXTURE_CUBE_MAP):v.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,v.mipmaps.length-1),t.unbindTexture()}else if(W){for(let B=0,H=O.length;B<H;B++){let he=O[B],me=i.get(he),D=s.TEXTURE_2D;(w.isWebGL3DRenderTarget||w.isWebGLArrayRenderTarget)&&(D=w.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),t.bindTexture(D,me.__webglTexture),ht(D,he),pt(L.__webglFramebuffer,w,he,s.COLOR_ATTACHMENT0+B,D,0),M(he)&&x(D)}t.unbindTexture()}else{let B=s.TEXTURE_2D;if((w.isWebGL3DRenderTarget||w.isWebGLArrayRenderTarget)&&(B=w.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),t.bindTexture(B,I.__webglTexture),ht(B,v),v.mipmaps.length>0)for(let H=0;H<v.mipmaps.length;H++)pt(L.__webglFramebuffer[H],w,v,s.COLOR_ATTACHMENT0,B,H);else pt(L.__webglFramebuffer,w,v,s.COLOR_ATTACHMENT0,B,0);M(v)?x(B):v.mipmaps.length>0&&s.texParameteri(B,s.TEXTURE_MAX_LEVEL,v.mipmaps.length-1),t.unbindTexture()}w.depthBuffer&&ti(w)}function q(w){let v=w.textures;for(let L=0,I=v.length;L<I;L++){let O=v[L];if(M(O)&&O.mipmapsAutoUpdate===!0){let k=E(w),W=i.get(O).__webglTexture;t.bindTexture(k,W),x(k),t.unbindTexture()}}}let ii=[];function mt(w){if(w.samples>0){if(N(w)===!1){let v=w.textures,L=w.width,I=w.height,O=s.COLOR_BUFFER_BIT,k=w.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,W=i.get(w),B=v.length>1;if(B)for(let he=0;he<v.length;he++)t.bindFramebuffer(s.FRAMEBUFFER,W.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+he,s.RENDERBUFFER,null),t.bindFramebuffer(s.FRAMEBUFFER,W.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+he,s.TEXTURE_2D,null,0);t.bindFramebuffer(s.READ_FRAMEBUFFER,W.__webglMultisampledFramebuffer),w.texture.mipmaps.length>0?t.bindFramebuffer(s.DRAW_FRAMEBUFFER,W.__webglFramebuffer[0]):t.bindFramebuffer(s.DRAW_FRAMEBUFFER,W.__webglFramebuffer);for(let he=0;he<v.length;he++){if(w.resolveDepthBuffer&&(w.depthBuffer&&(O|=s.DEPTH_BUFFER_BIT),w.stencilBuffer&&w.resolveStencilBuffer&&(O|=s.STENCIL_BUFFER_BIT)),B){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,W.__webglColorRenderbuffer[he]);let me=i.get(v[he]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,me,0)}s.blitFramebuffer(0,0,L,I,0,0,L,I,O,s.NEAREST),l===!0&&(ii.length=0,ii.push(s.COLOR_ATTACHMENT0+he),w.depthBuffer&&w.storeMultisampledDepthBuffer===!1&&ii.push(k),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,ii))}if(t.bindFramebuffer(s.READ_FRAMEBUFFER,null),t.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),B)for(let he=0;he<v.length;he++){t.bindFramebuffer(s.FRAMEBUFFER,W.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+he,s.RENDERBUFFER,W.__webglColorRenderbuffer[he]);let me=i.get(v[he]).__webglTexture;t.bindFramebuffer(s.FRAMEBUFFER,W.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+he,s.TEXTURE_2D,me,0)}t.bindFramebuffer(s.DRAW_FRAMEBUFFER,W.__webglMultisampledFramebuffer)}else if(w.depthBuffer&&w.storeMultisampledDepthBuffer===!1&&l){let v=w.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[v])}}}function F(w){return Math.min(n.maxSamples,w.samples)}function N(w){let v=i.get(w);return w.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function le(w){let v=a.render.frame;h.get(w)!==v&&(h.set(w,v),w.update())}function re(w,v){let L=w.colorSpace,I=w.format,O=w.type;return w.isCompressedTexture===!0||w.isVideoTexture===!0||L!==Jt&&L!==Nn&&(et.getTransfer(L)===dt?(I!==Fi||O!==Si)&&Ne("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ge("WebGLTextures: Unsupported texture color space:",L)),v}function ie(w){return typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement?(c.width=w.naturalWidth||w.width,c.height=w.naturalHeight||w.height):typeof VideoFrame<"u"&&w instanceof VideoFrame?(c.width=w.displayWidth,c.height=w.displayHeight):(c.width=w.width,c.height=w.height),c}this.allocateTextureUnit=Xe,this.resetTextureUnits=de,this.getTextureUnits=ye,this.setTextureUnits=Re,this.setTexture2D=ve,this.setTexture2DArray=Ce,this.setTexture3D=Oe,this.setTextureCube=Me,this.rebindTextures=Kt,this.setupRenderTarget=zt,this.updateRenderTargetMipmap=q,this.updateMultisampleRenderTarget=mt,this.setupDepthRenderbuffer=ti,this.setupFrameBufferTexture=pt,this.useMultisampledRTT=N,this.dispose=Z}function Wy(s,e){function t(i,n=Nn){let r,a=et.getTransfer(n);if(i===Si)return s.UNSIGNED_BYTE;if(i===kl)return s.UNSIGNED_SHORT_4_4_4_4;if(i===Ol)return s.UNSIGNED_SHORT_5_5_5_1;if(i===hu)return s.UNSIGNED_INT_5_9_9_9_REV;if(i===uu)return s.UNSIGNED_INT_10F_11F_11F_REV;if(i===lu)return s.BYTE;if(i===cu)return s.SHORT;if(i===Lr)return s.UNSIGNED_SHORT;if(i===Nl)return s.INT;if(i===Zi)return s.UNSIGNED_INT;if(i===xi)return s.FLOAT;if(i===wi)return s.HALF_FLOAT;if(i===du)return s.ALPHA;if(i===fu)return s.RGB;if(i===Fi)return s.RGBA;if(i===rn)return s.DEPTH_COMPONENT;if(i===un)return s.DEPTH_STENCIL;if(i===Fl)return s.RED;if(i===Ul)return s.RED_INTEGER;if(i===ss)return s.RG;if(i===Bl)return s.RG_INTEGER;if(i===zl)return s.RGBA_INTEGER;if(i===Ga||i===Ha||i===Va||i===Wa)if(a===dt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===Ga)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Ha)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Va)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Wa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===Ga)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Ha)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Va)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Wa)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Gl||i===Hl||i===Vl||i===Wl)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Gl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Hl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Vl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Wl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===ql||i===jl||i===Xl||i===Kl||i===Yl||i===qa||i===Jl)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===ql||i===jl)return a===dt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Xl)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===Kl)return r.COMPRESSED_R11_EAC;if(i===Yl)return r.COMPRESSED_SIGNED_R11_EAC;if(i===qa)return r.COMPRESSED_RG11_EAC;if(i===Jl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===$l||i===Zl||i===Ql||i===ec||i===tc||i===ic||i===nc||i===sc||i===rc||i===ac||i===oc||i===lc||i===cc||i===hc)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===$l)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Zl)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Ql)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===ec)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===tc)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===ic)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===nc)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===sc)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===rc)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===ac)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===oc)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===lc)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===cc)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===hc)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===uc||i===dc||i===fc)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===uc)return a===dt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===dc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===fc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===pc||i===mc||i===ja||i===gc)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===pc)return r.COMPRESSED_RED_RGTC1_EXT;if(i===mc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===ja)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===gc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Ps?s.UNSIGNED_INT_24_8:s[i]!==void 0?s[i]:null}return{convert:t}}var qy=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,jy=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Vu=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new xa(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new li({vertexShader:qy,fragmentShader:jy,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new ct(new Ji(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Wu=class extends an{constructor(e,t){super();let i=this,n=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,p=null,_=typeof XRWebGLBinding<"u",g=new Vu,m={},y=t.getContextAttributes(),M=null,x=null,E=[],T=[],b=new we,A=null,G=null,C=new Ht;C.viewport=new tt;let P=new Ht;P.viewport=new tt;let K=[C,P],U=new Al,X=null,Z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(oe){let ve=E[oe];return ve===void 0&&(ve=new dr,E[oe]=ve),ve.getTargetRaySpace()},this.getControllerGrip=function(oe){let ve=E[oe];return ve===void 0&&(ve=new dr,E[oe]=ve),ve.getGripSpace()},this.getHand=function(oe){let ve=E[oe];return ve===void 0&&(ve=new dr,E[oe]=ve),ve.getHandSpace()};function se(oe){let ve=T.indexOf(oe.inputSource);if(ve===-1)return;let Ce=E[ve];Ce!==void 0&&(Ce.update(oe.inputSource,oe.frame,c||a),Ce.dispatchEvent({type:oe.type,data:oe.inputSource}))}function Y(){n.removeEventListener("select",se),n.removeEventListener("selectstart",se),n.removeEventListener("selectend",se),n.removeEventListener("squeeze",se),n.removeEventListener("squeezestart",se),n.removeEventListener("squeezeend",se),n.removeEventListener("end",Y),n.removeEventListener("inputsourceschange",ae);for(let oe=0;oe<E.length;oe++){let ve=T[oe];ve!==null&&(T[oe]=null,E[oe].disconnect(ve))}X=null,Z=null,g.reset();for(let oe in m)delete m[oe];if(e.setRenderTarget(M),f=null,d=null,u=null,n=null,x=null,Xe.stop(),i.isPresenting=!1,e.setPixelRatio(A),e.setSize(b.width,b.height,!1),G!==null){let oe=G.camera;oe.fov=G.fov,oe.zoom=G.zoom,oe.updateProjectionMatrix(),G=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(oe){r=oe,i.isPresenting===!0&&Ne("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(oe){o=oe,i.isPresenting===!0&&Ne("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(oe){c=oe},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&_&&(u=new XRWebGLBinding(n,t)),u},this.getFrame=function(){return p},this.getSession=function(){return n},this.setSession=async function(oe){if(n=oe,n!==null){if(M=e.getRenderTarget(),n.addEventListener("select",se),n.addEventListener("selectstart",se),n.addEventListener("selectend",se),n.addEventListener("squeeze",se),n.addEventListener("squeezestart",se),n.addEventListener("squeezeend",se),n.addEventListener("end",Y),n.addEventListener("inputsourceschange",ae),y.xrCompatible!==!0&&await t.makeXRCompatible(),A=e.getPixelRatio(),e.getSize(b),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let Ce=null,Oe=null,Me=null;y.depth&&(Me=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Ce=y.stencil?un:rn,Oe=y.stencil?Ps:Zi);let je={colorFormat:t.RGBA8,depthFormat:Me,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(je),n.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),x=new $t(d.textureWidth,d.textureHeight,{format:Fi,type:Si,depthTexture:new An(d.textureWidth,d.textureHeight,Oe,void 0,void 0,void 0,void 0,void 0,void 0,Ce),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let Ce={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(n,t,Ce),n.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),x=new $t(f.framebufferWidth,f.framebufferHeight,{format:Fi,type:Si,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await n.requestReferenceSpace(o),Xe.setContext(n),Xe.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(n!==null)return n.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function ae(oe){for(let ve=0;ve<oe.removed.length;ve++){let Ce=oe.removed[ve],Oe=T.indexOf(Ce);Oe>=0&&(T[Oe]=null,E[Oe].disconnect(Ce))}for(let ve=0;ve<oe.added.length;ve++){let Ce=oe.added[ve],Oe=T.indexOf(Ce);if(Oe===-1){for(let je=0;je<E.length;je++)if(je>=T.length){T.push(Ce),Oe=je;break}else if(T[je]===null){T[je]=Ce,Oe=je;break}if(Oe===-1)break}let Me=E[Oe];Me&&Me.connect(Ce)}}function te(oe,ve){ve===null?oe.matrixWorld.copy(oe.matrix):oe.matrixWorld.multiplyMatrices(ve.matrixWorld,oe.matrix),oe.matrixWorldInverse.copy(oe.matrixWorld).invert()}this.updateCamera=function(oe){if(n===null)return;let ve=oe.near,Ce=oe.far;g.texture!==null&&(g.depthNear>0&&(ve=g.depthNear),g.depthFar>0&&(Ce=g.depthFar)),U.near=P.near=C.near=ve,U.far=P.far=C.far=Ce,(X!==U.near||Z!==U.far)&&(n.updateRenderState({depthNear:U.near,depthFar:U.far}),X=U.near,Z=U.far),U.layers.mask=oe.layers.mask|6,C.layers.mask=U.layers.mask&-5,P.layers.mask=U.layers.mask&-3;let Oe=oe.parent,Me=U.cameras;te(U,Oe);for(let je=0;je<Me.length;je++)te(Me[je],Oe);U.projectionMatrix.copy(C.projectionMatrix),U.projectionMatrixInverse.copy(C.projectionMatrixInverse),G===null&&oe.isPerspectiveCamera&&(G={camera:oe,fov:oe.fov,zoom:oe.zoom}),de(oe,U,Oe)};function de(oe,ve,Ce){Ce===null?oe.matrix.copy(ve.matrixWorld):(oe.matrix.copy(Ce.matrixWorld),oe.matrix.invert(),oe.matrix.multiply(ve.matrixWorld)),oe.matrix.decompose(oe.position,oe.quaternion,oe.scale),oe.updateMatrixWorld(!0),oe.projectionMatrix.copy(ve.projectionMatrix),oe.projectionMatrixInverse.copy(ve.projectionMatrixInverse),oe.isPerspectiveCamera&&(oe.fov=ys*2*Math.atan(1/oe.projectionMatrix.elements[5]),oe.zoom=1)}this.getCamera=function(){return U},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(oe){l=oe,d!==null&&(d.fixedFoveation=oe),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=oe)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(U)},this.getCameraTexture=function(oe){return m[oe]};let ye=null;function Re(oe,ve){if(h=ve.getViewerPose(c||a),p=ve,h!==null){let Ce=h.views;f!==null&&(e.setRenderTargetFramebuffer(x,f.framebuffer),e.setRenderTarget(x));let Oe=!1;Ce.length!==U.cameras.length&&(U.cameras.length=0,Oe=!0);for(let Be=0;Be<Ce.length;Be++){let ht=Ce[Be],ot=null;if(f!==null)ot=f.getViewport(ht);else{let Ot=u.getViewSubImage(d,ht);ot=Ot.viewport,Be===0&&(e.setRenderTargetTextures(x,Ot.colorTexture,Ot.depthStencilTexture),e.setRenderTarget(x))}let Qe=K[Be];Qe===void 0&&(Qe=new Ht,Qe.layers.enable(Be),Qe.viewport=new tt,K[Be]=Qe),Qe.matrix.fromArray(ht.transform.matrix),Qe.matrix.decompose(Qe.position,Qe.quaternion,Qe.scale),Qe.projectionMatrix.fromArray(ht.projectionMatrix),Qe.projectionMatrixInverse.copy(Qe.projectionMatrix).invert(),Qe.viewport.set(ot.x,ot.y,ot.width,ot.height),Be===0&&(U.matrix.copy(Qe.matrix),U.matrix.decompose(U.position,U.quaternion,U.scale)),Oe===!0&&U.cameras.push(Qe)}let Me=n.enabledFeatures;if(Me&&Me.includes("depth-sensing")&&n.depthUsage=="gpu-optimized"&&_){u=i.getBinding();let Be=u.getDepthInformation(Ce[0]);Be&&Be.isValid&&Be.texture&&g.init(Be,n.renderState)}if(Me&&Me.includes("camera-access")&&_){e.state.unbindTexture(),u=i.getBinding();for(let Be=0;Be<Ce.length;Be++){let ht=Ce[Be].camera;if(ht){let ot=m[ht];ot||(ot=new xa,m[ht]=ot);let Qe=u.getCameraImage(ht);ot.sourceTexture=Qe}}}}for(let Ce=0;Ce<E.length;Ce++){let Oe=T[Ce],Me=E[Ce];Oe!==null&&Me!==void 0&&Me.update(Oe,ve,c||a)}ye&&ye(oe,ve),ve.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:ve}),p=null}let Xe=new Tm;Xe.setAnimationLoop(Re),this.setAnimationLoop=function(oe){ye=oe},this.dispose=function(){}}},Xy=new We,km=new qe;km.set(-1,0,0,0,1,0,0,0,1);function Ky(s,e){function t(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function i(g,m){m.color.getRGB(g.fogColor.value,Tu(s)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function n(g,m,y,M,x){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(g,m):m.isMeshLambertMaterial?(r(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(g,m),u(g,m)):m.isMeshPhongMaterial?(r(g,m),h(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(g,m),d(g,m),m.isMeshPhysicalMaterial&&f(g,m,x)):m.isMeshMatcapMaterial?(r(g,m),p(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),_(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(a(g,m),m.isLineDashedMaterial&&o(g,m)):m.isPointsMaterial?l(g,m,y,M):m.isSpriteMaterial?c(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,t(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===Qt&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,t(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===Qt&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,t(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,t(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let y=e.get(m),M=y.envMap,x=y.envMapRotation;M&&(g.envMap.value=M,g.envMapRotation.value.setFromMatrix4(Xy.makeRotationFromEuler(x)).transpose(),M.isCubeTexture&&M.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(km),g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,g.aoMapTransform))}function a(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform))}function o(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,y,M){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*y,g.scale.value=M*.5,m.map&&(g.map.value=m.map,t(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function c(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function h(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function u(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function d(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function f(g,m,y){g.ior.value=m.ior,m.diffuseRoughness>0&&(g.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=m.diffuseRoughnessMap,t(m.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===Qt&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.retroreflectivity>0&&(g.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=y.texture,g.transmissionSamplerSize.value.set(y.width,y.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function _(g,m){let y=e.get(m).light;g.referencePosition.value.setFromMatrixPosition(y.matrixWorld),g.nearDistance.value=y.shadow.camera.near,g.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:n}}function Yy(s,e,t,i){let n={},r={};function a(y,M){let x=M.program;i.uniformBlockBinding(y,x,n[y.id])}function o(y,M){let x=n[y.id];x===void 0&&(p(y),x=l(y),n[y.id]=x,y.addEventListener("dispose",g));let E=M.program;i.updateUBOMapping(y,E);let T=e.render.frame;r[y.id]!==T&&(c(y),r[y.id]=T)}function l(y){let M=s.createBuffer(),x=y.__size,E=y.usage;return s.bindBuffer(s.UNIFORM_BUFFER,M),s.bufferData(s.UNIFORM_BUFFER,x,E),s.bindBuffer(s.UNIFORM_BUFFER,null),M}function c(y){let M=n[y.id],x=y.uniforms,E=y.__cache;s.bindBuffer(s.UNIFORM_BUFFER,M);for(let T=0,b=x.length;T<b;T++){let A=x[T];if(Array.isArray(A))for(let G=0,C=A.length;G<C;G++)h(A[G],T,G,E);else h(A,T,0,E)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function h(y,M,x,E){if(d(y,M,x,E)===!0){let T=y.__offset,b=y.value;if(Array.isArray(b)){let A=0;for(let G=0;G<b.length;G++){let C=b[G],P=_(C,!0);u(C,y.__data,A),A+=P.storage/Float32Array.BYTES_PER_ELEMENT}}else u(b,y.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,T,y.__data)}}function u(y,M,x){typeof y=="number"||typeof y=="boolean"?M[x]=y:y.isMatrix3?(M[x]=y.elements[0],M[x+1]=y.elements[1],M[x+2]=y.elements[2],M[x+3]=0,M[x+4]=y.elements[3],M[x+5]=y.elements[4],M[x+6]=y.elements[5],M[x+7]=0,M[x+8]=y.elements[6],M[x+9]=y.elements[7],M[x+10]=y.elements[8],M[x+11]=0):ArrayBuffer.isView(y)?M.set(y.subarray(0,M.length-x),x):y.toArray(M,x)}function d(y,M,x,E){let T=y.value,b=M+"_"+x;if(Array.isArray(T)){E[b]===void 0&&(E[b]=[]);let A=E[b],G=!1;for(let C=0;C<T.length;C++)f(T[C],A,C)===!0&&(G=!0);return G}return f(T,E,b)}function f(y,M,x){if(M[x]===void 0)return typeof y=="number"||typeof y=="boolean"?M[x]=y:ArrayBuffer.isView(y)?M[x]=y.slice():M[x]=y.clone(),!0;{let E=M[x];if(typeof y=="number"||typeof y=="boolean"){if(E!==y)return M[x]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(E.equals(y)===!1)return E.copy(y),!0}}return!1}function p(y){let M=y.uniforms,x=0,E=16;for(let b=0,A=M.length;b<A;b++){let G=Array.isArray(M[b])?M[b]:[M[b]];for(let C=0,P=G.length;C<P;C++){let K=G[C],U=Array.isArray(K.value)?K.value:[K.value],X=Array.isArray(M[b])||Array.isArray(K.value),Z=x;for(let Y=0,ae=U.length;Y<ae;Y++){let te=U[Y],de=_(te,X),ye=x%E,Re=ye%de.boundary,Xe=ye+Re;x+=Re,Xe!==0&&E-Xe<de.storage&&(x+=E-Xe),Y===0&&(Z=x),x+=de.storage}let se=K.type==="int"?Int32Array:K.type==="uint"?Uint32Array:Float32Array;K.__data=new se((x-Z)/Float32Array.BYTES_PER_ELEMENT),K.__offset=Z}}let T=x%E;return T>0&&(x+=E-T),y.__size=x,y.__cache={},this}function _(y,M){let x={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(x.boundary=4,x.storage=4):y.isVector2?(x.boundary=8,x.storage=8):y.isVector3||y.isColor?(x.boundary=16,x.storage=12):y.isVector4?(x.boundary=16,x.storage=16):y.isMatrix3?(x.boundary=16,x.storage=48):y.isMatrix4?(x.boundary=16,x.storage=64):y.isTexture?Ne("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(x.boundary=16,x.storage=y.byteLength):Ne("WebGLRenderer: Unsupported uniform value type.",y),M===!0&&(x.boundary=16,x.storage=Math.ceil(x.storage/16)*16),x}function g(y){let M=y.target;M.removeEventListener("dispose",g),s.deleteBuffer(n[M.id]),delete n[M.id],delete r[M.id]}function m(){for(let y in n)s.deleteBuffer(n[y]);n={},r={}}return{bind:a,update:o,dispose:m}}var Jy=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),dn=null;function $y(){return dn===null&&(dn=new Zn(Jy,16,16,ss,wi),dn.name="DFG_LUT",dn.minFilter=Dt,dn.magFilter=Dt,dn.wrapS=Ii,dn.wrapT=Ii,dn.generateMipmaps=!1,dn.needsUpdate=!0),dn}var Mc=class{constructor(e={}){let{canvas:t=jp(),context:i=null,depth:n=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Si}=e;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=a;let _=f,g=new Set([zl,Bl,Ul]),m=new Set([Si,Zi,Lr,Ps,kl,Ol]),y=new Uint32Array(4),M=new Int32Array(4),x={textures:[],min:[],max:[],resolution:[],intensity:[]},E=null,T=null,b=[],A=[],G=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Oi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let C=this,P=!1,K=null,U=null,X=null,Z=null;this._outputColorSpace=Tt;let se=0,Y=0,ae=null,te=-1,de=null,ye=new tt,Re=new tt,Xe=null,oe=new Ue(0),ve=0,Ce=t.width,Oe=t.height,Me=1,je=null,Lt=null,Be=new tt(0,0,Ce,Oe),ht=new tt(0,0,Ce,Oe),ot=!1,Qe=new Qn,Ot=new ll,xt=!1,di=!1,pt=new We,st=new V,Pt=new tt,ti={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Kt=!1;function zt(){return ae===null?Me:1}let q=i;function ii(S,z){return t.getContext(S,z)}let mt,F,N,le,re,ie,w,v,L,I,O,k,W,B,H,he,me,D,ne,fe,ue,ge,be;try{let S={alpha:!0,depth:n,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"188"}`),t.addEventListener("webglcontextlost",Ke,!1),t.addEventListener("webglcontextrestored",De,!1),t.addEventListener("webglcontextcreationerror",Se,!1),q===null){let z="webgl2";if(q=ii(z,S),q===null)throw ii(z)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}ze()}catch(S){throw t.removeEventListener("webglcontextlost",Ke,!1),t.removeEventListener("webglcontextrestored",De,!1),t.removeEventListener("webglcontextcreationerror",Se,!1),Ge("WebGLRenderer: "+S.message),S}function ze(){mt=new l_(q),mt.init(),ue=new Wy(q,mt),F=new $x(q,mt,e,ue),N=new Hy(q,mt),F.reversedDepthBuffer&&d&&N.buffers.depth.setReversed(!0),U=q.createFramebuffer(),X=q.createFramebuffer(),Z=q.createFramebuffer(),le=new u_(q),re=new Ry,ie=new Vy(q,mt,N,re,F,ue,le),w=new o_(C),v=new hb(q),ge=new Yx(q,v),L=new c_(q,v,le,ge),I=new f_(q,L,v,ge,le),D=new d_(q,F,ie),H=new Zx(re),O=new Ay(C,w,mt,F,ge,H),k=new Ky(C,re),W=new Ly,B=new Oy(mt),me=new Kx(C,w,N,I,p,l),he=new Gy(C,I,F),be=new Yy(q,le,F,N),ne=new Jx(q,mt,le),fe=new h_(q,mt,le),le.programs=O.programs,C.capabilities=F,C.extensions=mt,C.properties=re,C.renderLists=W,C.shadowMap=he,C.state=N,C.info=le}_!==Si&&(G=new m_(_,t.width,t.height,o,n,r));let pe=new Wu(C,q);this.xr=pe,this.getContext=function(){return q},this.getContextAttributes=function(){return q.getContextAttributes()},this.forceContextLoss=function(){let S=mt.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){let S=mt.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return Me},this.setPixelRatio=function(S){S===void 0||S===Me||(Me=S,this.setSize(Ce,Oe,!1))},this.getSize=function(S){return S.set(Ce,Oe)},this.setSize=function(S,z,Q=!0){if(pe.isPresenting){Ne("WebGLRenderer: Can't change size while VR device is presenting.");return}Ce=S,Oe=z,t.width=Math.floor(S*Me),t.height=Math.floor(z*Me),Q===!0&&(t.style.width=S+"px",t.style.height=z+"px"),G!==null&&G.setSize(t.width,t.height),this.setViewport(0,0,S,z)},this.getDrawingBufferSize=function(S){return S.set(Ce*Me,Oe*Me).floor()},this.setDrawingBufferSize=function(S,z,Q){Ce=S,Oe=z,Me=Q,t.width=Math.floor(S*Q),t.height=Math.floor(z*Q),G!==null&&G.setSize(t.width,t.height),this.setViewport(0,0,S,z)},this.setEffects=function(S){if(_===Si){Ge("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(S){for(let z=0;z<S.length;z++)if(S[z].isOutputPass===!0){Ne("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}G.setEffects(S||[])},this.getCurrentViewport=function(S){return S.copy(ye)},this.getViewport=function(S){return S.copy(Be)},this.setViewport=function(S,z,Q,J){S.isVector4?Be.set(S.x,S.y,S.z,S.w):Be.set(S,z,Q,J),N.viewport(ye.copy(Be).multiplyScalar(zt()).round())},this.getScissor=function(S){return S.copy(ht)},this.setScissor=function(S,z,Q,J){S.isVector4?ht.set(S.x,S.y,S.z,S.w):ht.set(S,z,Q,J),N.scissor(Re.copy(ht).multiplyScalar(zt()).round())},this.getScissorTest=function(){return ot},this.setScissorTest=function(S){N.setScissorTest(ot=S)},this.setOpaqueSort=function(S){je=S},this.setTransparentSort=function(S){Lt=S},this.getClearColor=function(S){return S.copy(me.getClearColor())},this.setClearColor=function(){me.setClearColor(...arguments)},this.getClearAlpha=function(){return me.getClearAlpha()},this.setClearAlpha=function(){me.setClearAlpha(...arguments)},this.clear=function(S=!0,z=!0,Q=!0){let J=0;if(S){let $=!1;if(ae!==null){let xe=ae.texture.format;$=g.has(xe)}if($){let xe=ae.texture.type,Le=m.has(xe),_e=me.getClearColor(),Ae=me.getClearAlpha(),Fe=_e.r,He=_e.g,rt=_e.b;Le?(y[0]=Fe,y[1]=He,y[2]=rt,y[3]=Ae,q.clearBufferuiv(q.COLOR,0,y)):(M[0]=Fe,M[1]=He,M[2]=rt,M[3]=Ae,q.clearBufferiv(q.COLOR,0,M))}else J|=q.COLOR_BUFFER_BIT}z&&(J|=q.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Q&&(J|=q.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),J!==0&&q.clear(J)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(S){S.setRenderer(this),K=S},this.dispose=function(){t.removeEventListener("webglcontextlost",Ke,!1),t.removeEventListener("webglcontextrestored",De,!1),t.removeEventListener("webglcontextcreationerror",Se,!1),G!==null&&G.dispose(),me.dispose(),W.dispose(),B.dispose(),ie.dispose(),re.dispose(),w.dispose(),I.dispose(),L.dispose(),ge.dispose(),be.dispose(),O.dispose(),pe.dispose(),pe.removeEventListener("sessionstart",of),pe.removeEventListener("sessionend",lf),cs.stop()};function Ke(S){S.preventDefault(),ca("WebGLRenderer: Context Lost."),P=!0}function De(){ca("WebGLRenderer: Context Restored."),P=!1;let S=le.autoReset,z=he.enabled,Q=he.autoUpdate,J=he.needsUpdate,$=he.type;ze(),le.autoReset=S,he.enabled=z,he.autoUpdate=Q,he.needsUpdate=J,he.type=$}function Se(S){Ge("WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function Je(S){let z=S.target;z.removeEventListener("dispose",Je),Ft(z)}function Ft(S){Vi(S),re.remove(S)}function Vi(S){let z=re.get(S).programs;z!==void 0&&(z.forEach(function(Q){O.releaseProgram(Q)}),(S.isShaderMaterial||S.isNodeMaterial)&&O.releaseShaderCache(S))}this.renderBufferDirect=function(S,z,Q,J,$,xe){z===null&&(z=ti);let Le=$.isMesh&&$.matrixWorld.determinantAffine()<0,_e=A0(S,z,Q,J,$);N.setMaterial(J,Le);let Ae=Q.index,Fe=1;if(J.wireframe===!0){if(Ae=L.getWireframeAttribute(Q),Ae===void 0)return;Fe=2}let He=Q.drawRange,rt=Q.attributes.position,Ie=He.start*Fe,nt=(He.start+He.count)*Fe;xe!==null&&(Ie=Math.max(Ie,xe.start*Fe),nt=Math.min(nt,(xe.start+xe.count)*Fe)),Ae!==null?(Ie=Math.max(Ie,0),nt=Math.min(nt,Ae.count)):rt!=null&&(Ie=Math.max(Ie,0),nt=Math.min(nt,rt.count));let It=nt-Ie;if(It<0||It===1/0)return;ge.setup($,J,_e,Q,Ae);let _t,gt=ne;if(Ae!==null&&(_t=v.get(Ae),gt=fe,gt.setIndex(_t)),$.isMesh)J.wireframe===!0?(N.setLineWidth(J.wireframeLinewidth*zt()),gt.setMode(q.LINES)):gt.setMode(q.TRIANGLES);else if($.isLine){let ni=J.linewidth;ni===void 0&&(ni=1),N.setLineWidth(ni*zt()),$.isLineSegments?gt.setMode(q.LINES):$.isLineLoop?gt.setMode(q.LINE_LOOP):gt.setMode(q.LINE_STRIP)}else $.isPoints?gt.setMode(q.POINTS):$.isSprite&&gt.setMode(q.TRIANGLES);if($.isBatchedMesh)if(mt.get("WEBGL_multi_draw"))gt.renderMultiDraw($._multiDrawStarts,$._multiDrawCounts,$._multiDrawCount);else{let ni=$._multiDrawStarts,Pe=$._multiDrawCounts,fi=$._multiDrawCount,ut=Ae?v.get(Ae).bytesPerElement:1,hs=re.get(J).currentProgram.getUniforms();for(let si=0;si<fi;si++)hs.setValue(q,"_gl_DrawID",si),gt.render(ni[si]/ut,Pe[si])}else if($.isInstancedMesh)gt.renderInstances(Ie,It,$.count);else if(Q.isInstancedBufferGeometry){let ni=Q._maxInstanceCount!==void 0?Q._maxInstanceCount:1/0,Pe=Math.min(Q.instanceCount,ni);gt.renderInstances(Ie,It,Pe)}else gt.render(Ie,It)};function af(S,z,Q,J){K!==null&&S.isNodeMaterial&&K.setObject(J,S),xt===!0&&H.setState(S,Q,!1),S.transparent===!0&&S.side===vi&&S.forceSinglePass===!1?(S.side=Qt,S.needsUpdate=!0,qr(S,z,J),S.side=cn,S.needsUpdate=!0,qr(S,z,J),S.side=vi):qr(S,z,J)}this.compile=function(S,z,Q=null){Q===null&&(Q=S),K!==null&&K.renderStart(S,z,Q),T=B.get(Q),T.init(z),A.push(T),Q.traverseVisible(function($){$.isLight&&$.layers.test(z.layers)&&(T.pushLight($),$.castShadow&&T.pushShadow($))}),S!==Q&&S.traverseVisible(function($){$.isLight&&$.layers.test(z.layers)&&(T.pushLight($),$.castShadow&&T.pushShadow($))}),T.setupLights(),K!==null&&K.updateLights(T.state.lightsArray),di=this.localClippingEnabled,xt=H.init(this.clippingPlanes,di),xt===!0&&H.setGlobalState(this.clippingPlanes,z),K!==null&&he.render(T.state.shadowsArray,Q,z);let J=new Set;return S.traverse(function($){if(!($.isMesh||$.isPoints||$.isLine||$.isSprite))return;let xe=$.material;if(xe)if(Array.isArray(xe))for(let Le=0;Le<xe.length;Le++){let _e=xe[Le];af(_e,Q,z,$),J.add(_e)}else af(xe,Q,z,$),J.add(xe)}),T=A.pop(),K!==null&&K.renderEnd(),J},this.compileAsync=function(S,z,Q=null){let J=this.compile(S,z,Q);return new Promise($=>{function xe(){if(J.forEach(function(Le){let Ae=re.get(Le).currentProgram;(Ae===void 0||Ae.isReady())&&J.delete(Le)}),J.size===0){$(S);return}setTimeout(xe,10)}mt.get("KHR_parallel_shader_compile")!==null?xe():setTimeout(xe,10)})};let $c=null;function T0(S){$c&&$c(S)}function of(){cs.stop()}function lf(){cs.start()}let cs=new Tm;cs.setAnimationLoop(T0),typeof self<"u"&&cs.setContext(self),this.setAnimationLoop=function(S){$c=S,pe.setAnimationLoop(S),S===null?cs.stop():cs.start()},pe.addEventListener("sessionstart",of),pe.addEventListener("sessionend",lf),this.render=function(S,z){if(z!==void 0&&z.isCamera!==!0){Ge("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;K!==null&&K.renderStart(S,z);let Q=pe.enabled===!0&&pe.isPresenting===!0,J=G!==null&&(ae===null||Q)&&G.begin(C,ae);if(S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),z.parent===null&&z.matrixWorldAutoUpdate===!0&&z.updateMatrixWorld(),pe.enabled===!0&&pe.isPresenting===!0&&(G===null||G.isCompositing()===!1)&&(pe.cameraAutoUpdate===!0&&pe.updateCamera(z),z=pe.getCamera()),S.isScene===!0&&S.onBeforeRender(C,S,z,ae),T=B.get(S,A.length),T.init(z),T.state.textureUnits=ie.getTextureUnits(),A.push(T),pt.multiplyMatrices(z.projectionMatrix,z.matrixWorldInverse),z.isArrayCamera?Ot.setFromArrayCamera(z):Qe.setFromProjectionMatrix(pt,Di,z.reversedDepth),di=this.localClippingEnabled,xt=H.init(this.clippingPlanes,di),E=W.get(S,b.length),E.init(),b.push(E),this.info.render.frame++,pe.enabled===!0&&pe.isPresenting===!0){let Le=C.xr.getDepthSensingMesh();Le!==null&&Zc(Le,z,-1/0,C.sortObjects)}Zc(S,z,0,C.sortObjects),E.finish(),K!==null&&K.updateLights(T.state.lightsArray),C.sortObjects===!0&&E.sort(je,Lt),Kt=pe.enabled===!1||pe.isPresenting===!1||pe.hasDepthSensing()===!1,Kt&&me.addToRenderList(E,S),this.info.autoReset===!0&&this.info.reset(),xt===!0&&H.beginShadows();let $=T.state.shadowsArray;if(he.render($,S,z),xt===!0&&H.endShadows(),(J&&G.hasRenderPass())===!1){let Le=E.opaque,_e=E.transmissive;if(T.setupLights(),z.isArrayCamera){let Ae=z.cameras;if(_e.length>0)for(let Fe=0,He=Ae.length;Fe<He;Fe++){let rt=Ae[Fe];hf(Le,_e,S,rt)}Kt&&me.render(S);for(let Fe=0,He=Ae.length;Fe<He;Fe++){let rt=Ae[Fe];cf(E,S,rt,rt.viewport)}}else _e.length>0&&hf(Le,_e,S,z),Kt&&me.render(S),cf(E,S,z)}ae!==null&&Y===0&&(ie.updateMultisampleRenderTarget(ae),ie.updateRenderTargetMipmap(ae)),J&&G.end(C),S.isScene===!0&&S.onAfterRender(C,S,z),ge.resetDefaultState(),te=-1,de=null,A.pop(),A.length>0?(T=A[A.length-1],ie.setTextureUnits(T.state.textureUnits),xt===!0&&H.setGlobalState(C.clippingPlanes,T.state.camera)):T=null,b.pop(),b.length>0?E=b[b.length-1]:E=null,K!==null&&K.renderEnd()};function Zc(S,z,Q,J){if(S.visible===!1)return;if(S.layers.test(z.layers)){if(S.isGroup)Q=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(z);else if(S.isLight)T.pushLight(S),S.castShadow&&T.pushShadow(S);else if(S.isSprite){let Le=z.isArrayCamera?Ot:Qe;if(!S.frustumCulled||S.intersectsFrustum(Le)){J&&Pt.setFromMatrixPosition(S.matrixWorld).applyMatrix4(pt);let _e=I.update(S),Ae=S.material;Ae.visible&&E.push(S,_e,Ae,Q,Pt.z,null,z)}}else if(S.isMesh||S.isLine||S.isPoints){let Le=z.isArrayCamera?Ot:Qe;if(!S.frustumCulled||S.intersectsFrustum(Le)){let _e=I.update(S),Ae=S.material;if(J&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),Pt.copy(S.boundingSphere.center)):(_e.boundingSphere===null&&_e.computeBoundingSphere(),Pt.copy(_e.boundingSphere.center)),Pt.applyMatrix4(S.matrixWorld).applyMatrix4(pt)),Array.isArray(Ae)){let Fe=_e.groups;for(let He=0,rt=Fe.length;He<rt;He++){let Ie=Fe[He],nt=Ae[Ie.materialIndex];nt&&nt.visible&&E.push(S,_e,nt,Q,Pt.z,Ie,z)}}else Ae.visible&&E.push(S,_e,Ae,Q,Pt.z,null,z)}}}let xe=S.children;for(let Le=0,_e=xe.length;Le<_e;Le++)Zc(xe[Le],z,Q,J)}function cf(S,z,Q,J){let{opaque:$,transmissive:xe,transparent:Le}=S;T.setupLightsView(Q),xt===!0&&H.setGlobalState(C.clippingPlanes,Q),J&&N.viewport(ye.copy(J)),$.length>0&&go($,z,Q),xe.length>0&&go(xe,z,Q),Le.length>0&&go(Le,z,Q),N.buffers.depth.setTest(!0),N.buffers.depth.setMask(!0),N.buffers.color.setMask(!0),N.setPolygonOffset(!1)}function hf(S,z,Q,J){if((Q.isScene===!0?Q.overrideMaterial:null)!==null)return;if(T.state.transmissionRenderTarget[J.id]===void 0){let Ie=mt.has("EXT_color_buffer_half_float")||mt.has("EXT_color_buffer_float");T.state.transmissionRenderTarget[J.id]=new $t(1,1,{generateMipmaps:!0,type:Ie?wi:Si,minFilter:hn,samples:Math.max(4,F.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:et.workingColorSpace})}let xe=T.state.transmissionRenderTarget[J.id],Le=J.viewport||ye;xe.setSize(Le.z*C.transmissionResolutionScale,Le.w*C.transmissionResolutionScale);let _e=C.getRenderTarget(),Ae=C.getActiveCubeFace(),Fe=C.getActiveMipmapLevel();C.setRenderTarget(xe),C.getClearColor(oe),ve=C.getClearAlpha(),ve<1&&C.setClearColor(16777215,.5),C.clear(),Kt&&me.render(Q);let He=C.toneMapping;C.toneMapping=Oi;let rt=J.viewport;if(J.viewport!==void 0&&(J.viewport=void 0),T.setupLightsView(J),xt===!0&&H.setGlobalState(C.clippingPlanes,J),go(S,Q,J),ie.updateMultisampleRenderTarget(xe),ie.updateRenderTargetMipmap(xe),mt.has("WEBGL_multisampled_render_to_texture")===!1){let Ie=!1;for(let nt=0,It=z.length;nt<It;nt++){let _t=z[nt],{object:gt,geometry:ni,material:Pe,group:fi}=_t;if(Pe.side===vi&&gt.layers.test(J.layers)){let ut=Pe.side;Pe.side=Qt,Pe.needsUpdate=!0,uf(gt,Q,J,ni,Pe,fi),Pe.side=ut,Pe.needsUpdate=!0,Ie=!0}}Ie===!0&&(ie.updateMultisampleRenderTarget(xe),ie.updateRenderTargetMipmap(xe))}C.setRenderTarget(_e,Ae,Fe),C.setClearColor(oe,ve),rt!==void 0&&(J.viewport=rt),C.toneMapping=He}function go(S,z,Q){let J=z.isScene===!0?z.overrideMaterial:null;for(let $=0,xe=S.length;$<xe;$++){let Le=S[$],{object:_e,geometry:Ae,group:Fe}=Le,He=Le.material;He.allowOverride===!0&&J!==null&&(He=J),_e.layers.test(Q.layers)&&uf(_e,z,Q,Ae,He,Fe)}}function uf(S,z,Q,J,$,xe){K!==null&&$.isNodeMaterial&&K.setObject(S,$),S.onBeforeRender(C,z,Q,J,$,xe),S.modelViewMatrix.multiplyMatrices(Q.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),$.onBeforeRender(C,z,Q,J,S,xe),$.transparent===!0&&$.side===vi&&$.forceSinglePass===!1?($.side=Qt,$.needsUpdate=!0,C.renderBufferDirect(Q,z,J,$,S,xe),$.side=cn,$.needsUpdate=!0,C.renderBufferDirect(Q,z,J,$,S,xe),$.side=vi):C.renderBufferDirect(Q,z,J,$,S,xe),S.onAfterRender(C,z,Q,J,$,xe)}function df(S){let z=0;for(let Q of S)Q.texture!==null&&z++;return z}function qr(S,z,Q){z.isScene!==!0&&(z=ti);let J=re.get(S),$=T.state.lights,xe=T.state.shadowsArray,Le=$.state.version,_e=O.getParameters(S,$.state,xe,z,Q,T.state.lightProbeGridArray),Ae=O.getProgramCacheKey(_e),Fe=J.programs;J.environment=S.isMeshStandardMaterial||S.isMeshLambertMaterial||S.isMeshPhongMaterial?z.environment:null,J.fog=z.fog;let He=S.isMeshStandardMaterial||S.isMeshLambertMaterial&&!S.envMap||S.isMeshPhongMaterial&&!S.envMap;J.envMap=w.get(S.envMap||J.environment,He),J.envMapRotation=J.environment!==null&&S.envMap===null?z.environmentRotation:S.envMapRotation,Fe===void 0&&(S.addEventListener("dispose",Je),Fe=new Map,J.programs=Fe,J.programVariants=new Map);let rt=Fe.get(Ae);if(rt!==void 0){if(J.currentProgram===rt&&J.lightsStateVersion===Le)return pf(S,_e),rt}else _e.uniforms=O.getUniforms(S),K!==null&&S.isNodeMaterial&&K.build(S,Q,_e),S.onBeforeCompile(_e,C),rt=O.acquireProgram(_e,Ae),Fe.set(Ae,rt),J.uniforms=_e.uniforms;let Ie=J.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(Ie.clippingPlanes=H.uniform),pf(S,_e),J.needsLights=C0(S),J.lightsStateVersion=Le,J.needsLights&&(Ie.ambientLightColor.value=$.state.ambient,Ie.sunLights.value=$.state.sun,Ie.sunLightShadows.value=$.state.sunShadow,Ie.directionalLights.value=$.state.directional,Ie.directionalLightShadows.value=$.state.directionalShadow,Ie.spotLights.value=$.state.spot,Ie.spotLightShadows.value=$.state.spotShadow,Ie.rectAreaLights.value=$.state.rectArea,Ie.ltc_1.value=$.state.rectAreaLTC1,Ie.ltc_2.value=$.state.rectAreaLTC2,Ie.pointLights.value=$.state.point,Ie.pointLightShadows.value=$.state.pointShadow,Ie.hemisphereLights.value=$.state.hemi,Ie.sunShadowMatrix.value=$.state.sunShadowMatrix,Ie.sunShadowCascade.value=$.state.sunShadowCascade,Ie.directionalShadowMatrix.value=$.state.directionalShadowMatrix,Ie.spotLightMatrix.value=$.state.spotLightMatrix,Ie.spotLightMap.value=$.state.spotLightMap,Ie.pointShadowMatrix.value=$.state.pointShadowMatrix),J.numLightProbeGrids=df(T.state.lightProbeGridArray),J.currentProgram=rt,J.uniformsList=null,rt}function E0(S,z,Q,J,$){let xe=re.get(S),Le=xe.currentProgram.id+","+J+","+$,_e=xe.programVariants.get(Le);return _e===void 0?(_e=qr(S,z,Q),xe.programVariants.set(Le,_e)):(xe.currentProgram=_e,xe.uniformsList=null,xe.outputColorSpace=J,xe.toneMapping=$),_e}function ff(S){if(S.uniformsList===null){let z=S.currentProgram.getUniforms();S.uniformsList=Ir.seqWithValue(z.seq,S.uniforms)}return S.uniformsList}function pf(S,z){let Q=re.get(S);Q.outputColorSpace=z.outputColorSpace,Q.batching=z.batching,Q.batchingColor=z.batchingColor,Q.instancing=z.instancing,Q.instancingColor=z.instancingColor,Q.instancingMorph=z.instancingMorph,Q.skinning=z.skinning,Q.morphTargets=z.morphTargets,Q.morphNormals=z.morphNormals,Q.morphColors=z.morphColors,Q.morphTargetsCount=z.morphTargetsCount,Q.numClippingPlanes=z.numClippingPlanes,Q.numIntersection=z.numClipIntersection,Q.vertexAlphas=z.vertexAlphas,Q.vertexTangents=z.vertexTangents,Q.toneMapping=z.toneMapping}function A0(S,z,Q,J,$){z.isScene!==!0&&(z=ti),ie.resetTextureUnits();let xe=z.fog,Le=J.isMeshStandardMaterial||J.isMeshLambertMaterial||J.isMeshPhongMaterial?z.environment:null,_e=ae===null?C.outputColorSpace:ae.isXRRenderTarget===!0?ae.texture.colorSpace:et.workingColorSpace,Ae=J.isMeshStandardMaterial||J.isMeshLambertMaterial&&!J.envMap||J.isMeshPhongMaterial&&!J.envMap,Fe=w.get(J.envMap||Le,Ae),He=J.vertexColors===!0&&!!Q.attributes.color&&Q.attributes.color.itemSize===4,rt=!!Q.attributes.tangent&&(!!J.normalMap||J.anisotropy>0),Ie=!!Q.morphAttributes.position,nt=!!Q.morphAttributes.normal,It=!!Q.morphAttributes.color,_t=Oi;J.toneMapped&&(ae===null||ae.isXRRenderTarget===!0)&&(_t=C.toneMapping);let gt=Q.morphAttributes.position||Q.morphAttributes.normal||Q.morphAttributes.color,ni=gt!==void 0?gt.length:0,Pe=re.get(J),fi=T.state.lights;if(xt===!0&&(di===!0||S!==de)){let Mt=S===de&&J.id===te;H.setState(J,S,Mt)}let ut=!1,hs=!1;J.version===Pe.__version?Pe.needsLights&&Pe.lightsStateVersion!==fi.state.version||$.isBatchedMesh&&Pe.batching===!1||!$.isBatchedMesh&&Pe.batching===!0||$.isBatchedMesh&&Pe.batchingColor===!0&&$._colorsTexture===null||$.isBatchedMesh&&Pe.batchingColor===!1&&$._colorsTexture!==null||$.isInstancedMesh&&Pe.instancing===!1||!$.isInstancedMesh&&Pe.instancing===!0||$.isSkinnedMesh&&Pe.skinning===!1||!$.isSkinnedMesh&&Pe.skinning===!0||$.isInstancedMesh&&Pe.instancingColor===!0&&$.instanceColor===null||$.isInstancedMesh&&Pe.instancingColor===!1&&$.instanceColor!==null||$.isInstancedMesh&&Pe.instancingMorph===!0&&$.morphTexture===null||$.isInstancedMesh&&Pe.instancingMorph===!1&&$.morphTexture!==null||Pe.envMap!==Fe||J.fog===!0&&Pe.fog!==xe||Pe.numClippingPlanes!==void 0&&(Pe.numClippingPlanes!==H.numPlanes||Pe.numIntersection!==H.numIntersection)||Pe.vertexAlphas!==He||Pe.vertexTangents!==rt||Pe.morphTargets!==Ie||Pe.morphNormals!==nt||Pe.morphColors!==It||Pe.morphTargetsCount!==ni||Pe.numLightProbeGrids!==df(T.state.lightProbeGridArray)?ut=!0:(Pe.outputColorSpace!==_e||Pe.toneMapping!==_t)&&(hs=!0):(ut=!0,Pe.__version=J.version);let si=Pe.currentProgram;(ut===!0||hs===!0)&&(si=hs===!0?E0(J,z,$,_e,_t):qr(J,z,$),K&&J.isNodeMaterial&&K.onUpdateProgram(J,si,Pe));let bo=!1,Vn=!1,us=!1,lt=si.getUniforms(),qt=Pe.uniforms;if(N.useProgram(si.program)&&(bo=!0,Vn=!0,us=!0),J.id!==te&&(te=J.id,Vn=!0),bo||de!==S){N.buffers.depth.getReversed()&&S.reversedDepth!==!0&&(S._reversedDepth=!0,S.updateProjectionMatrix()),lt.setValue(q,"projectionMatrix",S.projectionMatrix),lt.setValue(q,"viewMatrix",S.matrixWorldInverse);let Gt=lt.map.cameraPosition;Gt!==void 0&&Gt.setValue(q,st.setFromMatrixPosition(S.matrixWorld)),F.logarithmicDepthBuffer&&lt.setValue(q,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(J.isMeshPhongMaterial||J.isMeshToonMaterial||J.isMeshLambertMaterial||J.isMeshBasicMaterial||J.isMeshStandardMaterial||J.isShaderMaterial)&&lt.setValue(q,"isOrthographic",S.isOrthographicCamera===!0),de!==S&&(de=S,Vn=!0,us=!0)}if(Pe.needsLights&&(fi.state.sunShadowMap.length>0&&lt.setValue(q,"sunShadowMap",fi.state.sunShadowMap,ie),fi.state.directionalShadowMap.length>0&&lt.setValue(q,"directionalShadowMap",fi.state.directionalShadowMap,ie),fi.state.spotShadowMap.length>0&&lt.setValue(q,"spotShadowMap",fi.state.spotShadowMap,ie),fi.state.pointShadowMap.length>0&&lt.setValue(q,"pointShadowMap",fi.state.pointShadowMap,ie)),$.isSkinnedMesh){lt.setOptional(q,$,"bindMatrix"),lt.setOptional(q,$,"bindMatrixInverse");let Mt=$.skeleton;Mt&&(Mt.boneTexture===null&&Mt.computeBoneTexture(),lt.setValue(q,"boneTexture",Mt.boneTexture,ie))}$.isBatchedMesh&&(lt.setOptional(q,$,"batchingTexture"),lt.setValue(q,"batchingTexture",$._matricesTexture,ie),lt.setOptional(q,$,"batchingIdTexture"),lt.setValue(q,"batchingIdTexture",$._indirectTexture,ie),lt.setOptional(q,$,"batchingColorTexture"),$._colorsTexture!==null&&lt.setValue(q,"batchingColorTexture",$._colorsTexture,ie));let Wi=Q.morphAttributes;if((Wi.position!==void 0||Wi.normal!==void 0||Wi.color!==void 0)&&D.update($,Q,si),(Vn||Pe.receiveShadow!==$.receiveShadow)&&(Pe.receiveShadow=$.receiveShadow,lt.setValue(q,"receiveShadow",$.receiveShadow)),(J.isMeshStandardMaterial||J.isMeshLambertMaterial||J.isMeshPhongMaterial)&&J.envMap===null&&z.environment!==null&&(qt.envMapIntensity.value=z.environmentIntensity),qt.dfgLUT!==void 0&&(qt.dfgLUT.value=$y()),Vn){if(lt.setValue(q,"toneMappingExposure",C.toneMappingExposure),Pe.needsLights&&R0(qt,us),xe&&J.fog===!0&&k.refreshFogUniforms(qt,xe),k.refreshMaterialUniforms(qt,J,Me,Oe,T.state.transmissionRenderTarget[S.id]),Pe.needsLights&&Pe.numLightProbeGrids>0){let Mt=x,Gt=0;for(let en of T.state.lightProbeGridArray)en.texture!==null&&(Mt.textures[Gt]=en.texture,Mt.min[Gt]=en.boundingBox.min,Mt.max[Gt]=en.boundingBox.max,Mt.resolution[Gt]=en.resolution,Mt.intensity[Gt]=en.intensity,Gt++);for(let en in Mt)Mt[en].length=Gt;qt.probesSH.value=Mt.textures,qt.probesMin.value=Mt.min,qt.probesMax.value=Mt.max,qt.probesResolution.value=Mt.resolution,qt.probesIntensity.value=Mt.intensity}Ir.upload(q,ff(Pe),qt,ie)}if(J.isShaderMaterial&&J.uniformsNeedUpdate===!0&&(Ir.upload(q,ff(Pe),qt,ie),J.uniformsNeedUpdate=!1),J.isSpriteMaterial&&lt.setValue(q,"center",$.center),lt.setValue(q,"modelViewMatrix",$.modelViewMatrix),lt.setValue(q,"normalMatrix",$.normalMatrix),lt.setValue(q,"modelMatrix",$.matrixWorld),J.uniformsGroups!==void 0){let Mt=J.uniformsGroups;for(let Gt=0,en=Mt.length;Gt<en;Gt++){let gf=Mt[Gt];be.update(gf,si),be.bind(gf,si)}}return si}function R0(S,z){S.ambientLightColor.needsUpdate=z,S.sunLights.needsUpdate=z,S.sunLightShadows.needsUpdate=z,S.directionalLights.needsUpdate=z,S.directionalLightShadows.needsUpdate=z,S.pointLights.needsUpdate=z,S.pointLightShadows.needsUpdate=z,S.spotLights.needsUpdate=z,S.spotLightShadows.needsUpdate=z,S.rectAreaLights.needsUpdate=z,S.hemisphereLights.needsUpdate=z}function C0(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return se},this.getActiveMipmapLevel=function(){return Y},this.getRenderTarget=function(){return ae},this.setRenderTargetTextures=function(S,z,Q){let J=re.get(S);J.__autoAllocateDepthBuffer=S.resolveDepthBuffer===!1,J.__autoAllocateDepthBuffer===!1&&(J.__useRenderToTexture=!1),re.get(S.texture).__webglTexture=z,re.get(S.depthTexture).__webglTexture=J.__autoAllocateDepthBuffer?void 0:Q,J.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(S,z){let Q=re.get(S);Q.__webglFramebuffer=z,Q.__useDefaultFramebuffer=z===void 0},this.setRenderTarget=function(S,z=0,Q=0){ae=S,se=z,Y=Q;let J=null,$=!1,xe=!1;if(S){let _e=re.get(S);if(_e.__useDefaultFramebuffer!==void 0){N.bindFramebuffer(q.FRAMEBUFFER,_e.__webglFramebuffer),ye.copy(S.viewport),Re.copy(S.scissor),Xe=S.scissorTest,N.viewport(ye),N.scissor(Re),N.setScissorTest(Xe),te=-1;return}else if(_e.__webglFramebuffer===void 0)ie.setupRenderTarget(S);else if(_e.__hasExternalTextures)ie.rebindTextures(S,re.get(S.texture).__webglTexture,re.get(S.depthTexture).__webglTexture);else if(S.depthBuffer){let He=S.depthTexture;if(_e.__boundDepthTexture!==He){if(He!==null&&re.has(He)&&(S.width!==He.image.width||S.height!==He.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");ie.setupDepthRenderbuffer(S)}}let Ae=S.texture;(Ae.isData3DTexture||Ae.isDataArrayTexture||Ae.isCompressedArrayTexture)&&(xe=!0);let Fe=re.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(Fe[z])?J=Fe[z][Q]:J=Fe[z],$=!0):S.samples>0&&ie.useMultisampledRTT(S)===!1?J=re.get(S).__webglMultisampledFramebuffer:Array.isArray(Fe)?J=Fe[Q]:J=Fe,ye.copy(S.viewport),Re.copy(S.scissor),Xe=S.scissorTest}else ye.copy(Be).multiplyScalar(Me).round(),Re.copy(ht).multiplyScalar(Me).round(),Xe=ot;if(Q!==0&&(J=U),N.bindFramebuffer(q.FRAMEBUFFER,J)&&N.drawBuffers(S,J),N.viewport(ye),N.scissor(Re),N.setScissorTest(Xe),$){let _e=re.get(S.texture);q.framebufferTexture2D(q.FRAMEBUFFER,q.COLOR_ATTACHMENT0,q.TEXTURE_CUBE_MAP_POSITIVE_X+z,_e.__webglTexture,Q)}else if(xe){let _e=z;for(let Ae=0;Ae<S.textures.length;Ae++){let Fe=re.get(S.textures[Ae]);q.framebufferTextureLayer(q.FRAMEBUFFER,q.COLOR_ATTACHMENT0+Ae,Fe.__webglTexture,Q,_e)}}else if(S!==null&&Q!==0){let _e=re.get(S.texture);q.framebufferTexture2D(q.FRAMEBUFFER,q.COLOR_ATTACHMENT0,q.TEXTURE_2D,_e.__webglTexture,Q)}te=-1};function mf(S){let z=re.get(S);return(z.__readFormat!==S.format||z.__readType!==S.type)&&(z.__readFormat=S.format,z.__readType=S.type,z.__formatReadable=F.textureFormatReadable(S.format),z.__typeReadable=F.textureTypeReadable(S.type)),z}this.readRenderTargetPixels=function(S,z,Q,J,$,xe,Le,_e=0){if(!(S&&S.isWebGLRenderTarget)){Ge("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ae=re.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&Le!==void 0&&(Ae=Ae[Le]),Array.isArray(Ae)&&(Ae=Ae[0]),Ae){let Fe=N.getBoundFramebuffer(q.READ_FRAMEBUFFER);N.bindFramebuffer(q.READ_FRAMEBUFFER,Ae);try{let He=S.textures[_e],rt=He.format,Ie=He.type;S.textures.length>1&&q.readBuffer(q.COLOR_ATTACHMENT0+_e);let nt=mf(He);if(nt.__formatReadable===!1){Ge("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(nt.__typeReadable===!1){Ge("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}z>=0&&z<=S.width-J&&Q>=0&&Q<=S.height-$&&q.readPixels(z,Q,J,$,ue.convert(rt),ue.convert(Ie),xe)}finally{N.bindFramebuffer(q.READ_FRAMEBUFFER,Fe)}}},this.readRenderTargetPixelsAsync=async function(S,z,Q,J,$,xe,Le,_e=0){if(!(S&&S.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ae=re.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&Le!==void 0&&(Ae=Ae[Le]),Array.isArray(Ae)&&(Ae=Ae[0]),Ae)if(z>=0&&z<=S.width-J&&Q>=0&&Q<=S.height-$){let Fe=N.getBoundFramebuffer(q.READ_FRAMEBUFFER);N.bindFramebuffer(q.READ_FRAMEBUFFER,Ae);let He=S.textures[_e],rt=He.format,Ie=He.type;S.textures.length>1&&q.readBuffer(q.COLOR_ATTACHMENT0+_e);let nt=mf(He);if(nt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(nt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let It=q.createBuffer();q.bindBuffer(q.PIXEL_PACK_BUFFER,It),q.bufferData(q.PIXEL_PACK_BUFFER,xe.byteLength,q.STREAM_READ),q.readPixels(z,Q,J,$,ue.convert(rt),ue.convert(Ie),0),q.bindBuffer(q.PIXEL_PACK_BUFFER,null),N.bindFramebuffer(q.READ_FRAMEBUFFER,Fe);let _t=q.fenceSync(q.SYNC_GPU_COMMANDS_COMPLETE,0);return q.flush(),await Kp(q,_t,4),q.bindBuffer(q.PIXEL_PACK_BUFFER,It),q.getBufferSubData(q.PIXEL_PACK_BUFFER,0,xe),q.bindBuffer(q.PIXEL_PACK_BUFFER,null),q.deleteBuffer(It),q.deleteSync(_t),xe}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(S,z=null,Q=0){let J=Math.pow(2,-Q),$=Math.floor(S.image.width*J),xe=Math.floor(S.image.height*J),Le=z!==null?z.x:0,_e=z!==null?z.y:0;ie.setTexture2D(S,0),N.activeTexture(q.TEXTURE0),q.copyTexSubImage2D(q.TEXTURE_2D,Q,0,0,Le,_e,$,xe),N.unbindTexture()},this.copyTextureToTexture=function(S,z,Q=null,J=null,$=0,xe=0){let Le,_e,Ae,Fe,He,rt,Ie,nt,It,_t=S.isCompressedTexture?S.mipmaps[xe]:S.image;if(Q!==null)Le=Q.max.x-Q.min.x,_e=Q.max.y-Q.min.y,Ae=Q.isBox3?Q.max.z-Q.min.z:1,Fe=Q.min.x,He=Q.min.y,rt=Q.isBox3?Q.min.z:0;else{let lt=Math.pow(2,-$);Le=Math.floor(S.width*lt),_e=Math.floor(S.height*lt),S.isDataArrayTexture?Ae=_t.depth:S.isData3DTexture?Ae=Math.floor(_t.depth*lt):Ae=1,Fe=0,He=0,rt=0}J!==null?(Ie=J.x,nt=J.y,It=J.z):(Ie=0,nt=0,It=0);let gt=ue.convert(z.format),ni=ue.convert(z.type),Pe;z.isData3DTexture?(ie.setTexture3D(z,0),Pe=q.TEXTURE_3D):z.isDataArrayTexture||z.isCompressedArrayTexture?(ie.setTexture2DArray(z,0),Pe=q.TEXTURE_2D_ARRAY):(ie.setTexture2D(z,0),Pe=q.TEXTURE_2D),N.activeTexture(q.TEXTURE0),N.pixelStorei(q.UNPACK_FLIP_Y_WEBGL,z.flipY),N.pixelStorei(q.UNPACK_PREMULTIPLY_ALPHA_WEBGL,z.premultiplyAlpha),N.pixelStorei(q.UNPACK_ALIGNMENT,z.unpackAlignment);let fi=N.getParameter(q.UNPACK_ROW_LENGTH),ut=N.getParameter(q.UNPACK_IMAGE_HEIGHT),hs=N.getParameter(q.UNPACK_SKIP_PIXELS),si=N.getParameter(q.UNPACK_SKIP_ROWS),bo=N.getParameter(q.UNPACK_SKIP_IMAGES);N.pixelStorei(q.UNPACK_ROW_LENGTH,_t.width),N.pixelStorei(q.UNPACK_IMAGE_HEIGHT,_t.height),N.pixelStorei(q.UNPACK_SKIP_PIXELS,Fe),N.pixelStorei(q.UNPACK_SKIP_ROWS,He),N.pixelStorei(q.UNPACK_SKIP_IMAGES,rt);let Vn=S.isDataArrayTexture||S.isData3DTexture,us=z.isDataArrayTexture||z.isData3DTexture;if(S.isDepthTexture){let lt=re.get(S),qt=re.get(z),Wi=re.get(lt.__renderTarget),Mt=re.get(qt.__renderTarget);N.bindFramebuffer(q.READ_FRAMEBUFFER,Wi.__webglFramebuffer),N.bindFramebuffer(q.DRAW_FRAMEBUFFER,Mt.__webglFramebuffer);for(let Gt=0;Gt<Ae;Gt++)Vn&&(q.framebufferTextureLayer(q.READ_FRAMEBUFFER,q.COLOR_ATTACHMENT0,re.get(S).__webglTexture,$,rt+Gt),q.framebufferTextureLayer(q.DRAW_FRAMEBUFFER,q.COLOR_ATTACHMENT0,re.get(z).__webglTexture,xe,It+Gt)),q.blitFramebuffer(Fe,He,Fe+Le,He+_e,Ie,nt,Ie+Le,nt+_e,q.DEPTH_BUFFER_BIT,q.NEAREST);N.bindFramebuffer(q.READ_FRAMEBUFFER,null),N.bindFramebuffer(q.DRAW_FRAMEBUFFER,null)}else if($!==0||S.isRenderTargetTexture||re.has(S)){let lt=re.get(S),qt=re.get(z);N.bindFramebuffer(q.READ_FRAMEBUFFER,X),N.bindFramebuffer(q.DRAW_FRAMEBUFFER,Z);for(let Wi=0;Wi<Ae;Wi++)Vn?q.framebufferTextureLayer(q.READ_FRAMEBUFFER,q.COLOR_ATTACHMENT0,lt.__webglTexture,$,rt+Wi):q.framebufferTexture2D(q.READ_FRAMEBUFFER,q.COLOR_ATTACHMENT0,q.TEXTURE_2D,lt.__webglTexture,$),us?q.framebufferTextureLayer(q.DRAW_FRAMEBUFFER,q.COLOR_ATTACHMENT0,qt.__webglTexture,xe,It+Wi):q.framebufferTexture2D(q.DRAW_FRAMEBUFFER,q.COLOR_ATTACHMENT0,q.TEXTURE_2D,qt.__webglTexture,xe),$!==0?q.blitFramebuffer(Fe,He,Fe+Le,He+_e,Ie,nt,Ie+Le,nt+_e,q.COLOR_BUFFER_BIT,q.NEAREST):us?q.copyTexSubImage3D(Pe,xe,Ie,nt,It+Wi,Fe,He,Le,_e):q.copyTexSubImage2D(Pe,xe,Ie,nt,Fe,He,Le,_e);N.bindFramebuffer(q.READ_FRAMEBUFFER,null),N.bindFramebuffer(q.DRAW_FRAMEBUFFER,null)}else us?S.isDataTexture||S.isData3DTexture?q.texSubImage3D(Pe,xe,Ie,nt,It,Le,_e,Ae,gt,ni,_t.data):z.isCompressedArrayTexture?q.compressedTexSubImage3D(Pe,xe,Ie,nt,It,_t.width,_t.height,Ae,gt,_t.data):q.texSubImage3D(Pe,xe,Ie,nt,It,Le,_e,Ae,gt,ni,_t):S.isDataTexture?q.texSubImage2D(q.TEXTURE_2D,xe,Ie,nt,Le,_e,gt,ni,_t.data):S.isCompressedTexture?q.compressedTexSubImage2D(q.TEXTURE_2D,xe,Ie,nt,_t.width,_t.height,gt,_t.data):q.texSubImage2D(q.TEXTURE_2D,xe,Ie,nt,Le,_e,gt,ni,_t);N.pixelStorei(q.UNPACK_ROW_LENGTH,fi),N.pixelStorei(q.UNPACK_IMAGE_HEIGHT,ut),N.pixelStorei(q.UNPACK_SKIP_PIXELS,hs),N.pixelStorei(q.UNPACK_SKIP_ROWS,si),N.pixelStorei(q.UNPACK_SKIP_IMAGES,bo),xe===0&&z.generateMipmaps===!0&&z.mipmapsAutoUpdate===!0&&q.generateMipmap(Pe),N.unbindTexture()},this.initRenderTarget=function(S){re.get(S).__webglFramebuffer===void 0&&ie.setupRenderTarget(S)},this.initTexture=function(S){S.isCubeTexture?ie.setTextureCube(S,0):S.isData3DTexture?ie.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?ie.setTexture2DArray(S,0):ie.setTexture2D(S,0),N.unbindTexture()},this.resetState=function(){se=0,Y=0,ae=null,N.reset(),ge.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Di}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=et._getDrawingBufferColorSpace(e),t.unpackColorSpace=et._getUnpackColorSpace()}};var Qy=new Float64Array(1),Fw=new Int32Array(Qy.buffer);function qu(s,e){if(e===pu)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),s;if(e===Pr||e===Xa){let t=s.getIndex();if(t===null){let r=[],a=s.getAttribute("position");if(a!==void 0){for(let o=0;o<a.count;o++)r.push(o);s.setIndex(r),t=s.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),s}let i=t.count-2,n=[];if(e===Pr)for(let r=1;r<=i;r++)n.push(t.getX(0)),n.push(t.getX(r)),n.push(t.getX(r+1));else for(let r=0;r<i;r++)r%2===0?(n.push(t.getX(r)),n.push(t.getX(r+1)),n.push(t.getX(r+2))):(n.push(t.getX(r+2)),n.push(t.getX(r+1)),n.push(t.getX(r)));return n.length/3!==i&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),s.setIndex(n),s.clearGroups(),s}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),s}function Om(s){let e=new Map,t=new Map,i=s.clone();return Fm(s,i,function(n,r){e.set(r,n),t.set(n,r)}),i.traverse(function(n){if(!n.isSkinnedMesh)return;let r=n,a=e.get(n),o=a.skeleton.bones;r.skeleton=a.skeleton.clone(),r.bindMatrix.copy(a.bindMatrix),r.skeleton.bones=o.map(function(l){return t.get(l)}),r.bind(r.skeleton,r.bindMatrix)}),i}function Fm(s,e,t){t(s,e);for(let i=0;i<s.children.length;i++)Fm(s.children[i],e.children[i],t)}var Tc=class extends ln{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new Zu(t)}),this.register(function(t){return new Qu(t)}),this.register(function(t){return new ed(t)}),this.register(function(t){return new cd(t)}),this.register(function(t){return new hd(t)}),this.register(function(t){return new ud(t)}),this.register(function(t){return new id(t)}),this.register(function(t){return new nd(t)}),this.register(function(t){return new sd(t)}),this.register(function(t){return new rd(t)}),this.register(function(t){return new $u(t)}),this.register(function(t){return new ad(t)}),this.register(function(t){return new td(t)}),this.register(function(t){return new ld(t)}),this.register(function(t){return new od(t)}),this.register(function(t){return new Yu(t)}),this.register(function(t){return new Ec(t,it.EXT_MESHOPT_COMPRESSION)}),this.register(function(t){return new Ec(t,it.KHR_MESHOPT_COMPRESSION)}),this.register(function(t){return new dd(t)})}load(e,t,i,n){let r=this,a;if(this.resourcePath!=="")a=this.resourcePath;else if(this.path!==""){let c=In.extractUrlBase(e);a=In.resolveURL(c,this.path)}else a=In.extractUrlBase(e);this.manager.itemStart(e);let o=function(c){n?n(c):console.error(c),r.manager.itemError(e),r.manager.itemEnd(e)},l=new wr(this.manager);l.setPriority(this.priority),l.setCache(this.cache),l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{r.parse(c,a,function(h){t(h),r.manager.itemEnd(e)},o)}catch(h){o(h)}},i,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,i,n){let r,a={},o={},l=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===Hm){try{a[it.KHR_BINARY_GLTF]=new fd(e)}catch(u){n&&n(u);return}r=JSON.parse(a[it.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){n&&n(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new _d(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let u=this.pluginCallbacks[h](c);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[u.name]=u,a[u.name]=!0}if(r.extensionsUsed)for(let h=0;h<r.extensionsUsed.length;++h){let u=r.extensionsUsed[h],d=r.extensionsRequired||[];switch(u){case it.KHR_MATERIALS_UNLIT:a[u]=new Ju;break;case it.KHR_DRACO_MESH_COMPRESSION:a[u]=new pd(r,this.dracoLoader);break;case it.KHR_TEXTURE_TRANSFORM:a[u]=new md;break;case it.KHR_MESH_QUANTIZATION:a[u]=new gd;break;default:d.indexOf(u)>=0&&o[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}c.setExtensions(a),c.setPlugins(o),c.parse(i,n)}parseAsync(e,t){let i=this;return new Promise(function(n,r){i.parse(e,t,n,r)})}};function eM(){let s={};return{get:function(e){return s[e]},add:function(e,t){s[e]=t},remove:function(e){delete s[e]},removeAll:function(){s={}}}}function Ct(s,e,t){let i=s.json.materials[e];return i.extensions&&i.extensions[t]?i.extensions[t]:null}var it={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},Yu=class{constructor(e){this.parser=e,this.name=it.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let i=0,n=t.length;i<n;i++){let r=t[i];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,i="light:"+e,n=t.cache.get(i);if(n)return n;let r=t.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],c,h=new Ue(16777215);l.color!==void 0&&h.setRGB(l.color[0],l.color[1],l.color[2],Jt);let u=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new ka(h),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new $i(h),c.distance=u;break;case"spot":c=new Na(h),c.distance=u,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),pn(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),n=Promise.resolve(c),t.cache.add(i,n),n}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,i=this.parser,r=i.json.nodes[e],o=(r.extensions&&r.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(l){return i._getNodeRef(t.cache,o,l)})}},Ju=class{constructor(){this.name=it.KHR_MATERIALS_UNLIT}getMaterialType(){return Ri}extendParams(e,t,i){let n=[];e.color=new Ue(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let a=r.baseColorFactor;e.color.setRGB(a[0],a[1],a[2],Jt),e.opacity=a[3]}r.baseColorTexture!==void 0&&n.push(i.assignTexture(e,"map",r.baseColorTexture,Tt))}return Promise.all(n)}},$u=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let i=Ct(this.parser,e,this.name);return i===null||i.emissiveStrength!==void 0&&(t.emissiveIntensity=i.emissiveStrength),Promise.resolve()}},Zu=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return Ct(this.parser,e,this.name)!==null?bi:null}extendMaterialParams(e,t){let i=Ct(this.parser,e,this.name);if(i===null)return Promise.resolve();let n=[];if(i.clearcoatFactor!==void 0&&(t.clearcoat=i.clearcoatFactor),i.clearcoatTexture!==void 0&&n.push(this.parser.assignTexture(t,"clearcoatMap",i.clearcoatTexture)),i.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=i.clearcoatRoughnessFactor),i.clearcoatRoughnessTexture!==void 0&&n.push(this.parser.assignTexture(t,"clearcoatRoughnessMap",i.clearcoatRoughnessTexture)),i.clearcoatNormalTexture!==void 0&&(n.push(this.parser.assignTexture(t,"clearcoatNormalMap",i.clearcoatNormalTexture)),i.clearcoatNormalTexture.scale!==void 0)){let r=i.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new we(r,r)}return Promise.all(n)}},Qu=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return Ct(this.parser,e,this.name)!==null?bi:null}extendMaterialParams(e,t){let i=Ct(this.parser,e,this.name);if(i===null)return Promise.resolve();let n=[];return t.diffuseRoughness=i.diffuseRoughnessFactor!==void 0?i.diffuseRoughnessFactor:0,i.diffuseRoughnessTexture!==void 0&&n.push(this.parser.assignTexture(t,"diffuseRoughnessMap",i.diffuseRoughnessTexture)),Promise.all(n)}},ed=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_DISPERSION}getMaterialType(e){return Ct(this.parser,e,this.name)!==null?bi:null}extendMaterialParams(e,t){let i=Ct(this.parser,e,this.name);return i===null||(t.dispersion=i.dispersion!==void 0?i.dispersion:0),Promise.resolve()}},td=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return Ct(this.parser,e,this.name)!==null?bi:null}extendMaterialParams(e,t){let i=Ct(this.parser,e,this.name);if(i===null)return Promise.resolve();let n=[];return i.iridescenceFactor!==void 0&&(t.iridescence=i.iridescenceFactor),i.iridescenceTexture!==void 0&&n.push(this.parser.assignTexture(t,"iridescenceMap",i.iridescenceTexture)),i.iridescenceIor!==void 0&&(t.iridescenceIOR=i.iridescenceIor),i.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=i.iridescenceThicknessMinimum),i.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=i.iridescenceThicknessMaximum),i.iridescenceThicknessTexture!==void 0&&n.push(this.parser.assignTexture(t,"iridescenceThicknessMap",i.iridescenceThicknessTexture)),Promise.all(n)}},id=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_SHEEN}getMaterialType(e){return Ct(this.parser,e,this.name)!==null?bi:null}extendMaterialParams(e,t){let i=Ct(this.parser,e,this.name);if(i===null)return Promise.resolve();let n=[];if(t.sheenColor=new Ue(0,0,0),t.sheenRoughness=0,t.sheen=1,i.sheenColorFactor!==void 0){let r=i.sheenColorFactor;t.sheenColor.setRGB(r[0],r[1],r[2],Jt)}return i.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=i.sheenRoughnessFactor),i.sheenColorTexture!==void 0&&n.push(this.parser.assignTexture(t,"sheenColorMap",i.sheenColorTexture,Tt)),i.sheenRoughnessTexture!==void 0&&n.push(this.parser.assignTexture(t,"sheenRoughnessMap",i.sheenRoughnessTexture)),Promise.all(n)}},nd=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return Ct(this.parser,e,this.name)!==null?bi:null}extendMaterialParams(e,t){let i=Ct(this.parser,e,this.name);if(i===null)return Promise.resolve();let n=[];return i.transmissionFactor!==void 0&&(t.transmission=i.transmissionFactor),i.transmissionTexture!==void 0&&n.push(this.parser.assignTexture(t,"transmissionMap",i.transmissionTexture)),Promise.all(n)}},sd=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_VOLUME}getMaterialType(e){return Ct(this.parser,e,this.name)!==null?bi:null}extendMaterialParams(e,t){let i=Ct(this.parser,e,this.name);if(i===null)return Promise.resolve();let n=[];t.thickness=i.thicknessFactor!==void 0?i.thicknessFactor:0,i.thicknessTexture!==void 0&&n.push(this.parser.assignTexture(t,"thicknessMap",i.thicknessTexture)),t.attenuationDistance=i.attenuationDistance||1/0;let r=i.attenuationColor||[1,1,1];return t.attenuationColor=new Ue().setRGB(r[0],r[1],r[2],Jt),Promise.all(n)}},rd=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_IOR}getMaterialType(e){return Ct(this.parser,e,this.name)!==null?bi:null}extendMaterialParams(e,t){let i=Ct(this.parser,e,this.name);return i===null||(t.ior=i.ior!==void 0?i.ior:1.5,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},ad=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_SPECULAR}getMaterialType(e){return Ct(this.parser,e,this.name)!==null?bi:null}extendMaterialParams(e,t){let i=Ct(this.parser,e,this.name);if(i===null)return Promise.resolve();let n=[];t.specularIntensity=i.specularFactor!==void 0?i.specularFactor:1,i.specularTexture!==void 0&&n.push(this.parser.assignTexture(t,"specularIntensityMap",i.specularTexture));let r=i.specularColorFactor||[1,1,1];return t.specularColor=new Ue().setRGB(r[0],r[1],r[2],Jt),i.specularColorTexture!==void 0&&n.push(this.parser.assignTexture(t,"specularColorMap",i.specularColorTexture,Tt)),Promise.all(n)}},od=class{constructor(e){this.parser=e,this.name=it.EXT_MATERIALS_BUMP}getMaterialType(e){return Ct(this.parser,e,this.name)!==null?bi:null}extendMaterialParams(e,t){let i=Ct(this.parser,e,this.name);if(i===null)return Promise.resolve();let n=[];return t.bumpScale=i.bumpFactor!==void 0?i.bumpFactor:1,i.bumpTexture!==void 0&&n.push(this.parser.assignTexture(t,"bumpMap",i.bumpTexture)),Promise.all(n)}},ld=class{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return Ct(this.parser,e,this.name)!==null?bi:null}extendMaterialParams(e,t){let i=Ct(this.parser,e,this.name);if(i===null)return Promise.resolve();let n=[];return i.anisotropyStrength!==void 0&&(t.anisotropy=i.anisotropyStrength),i.anisotropyRotation!==void 0&&(t.anisotropyRotation=i.anisotropyRotation),i.anisotropyTexture!==void 0&&n.push(this.parser.assignTexture(t,"anisotropyMap",i.anisotropyTexture)),Promise.all(n)}},cd=class{constructor(e){this.parser=e,this.name=it.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,i=t.json,n=i.textures[e];if(!n.extensions||!n.extensions[this.name])return null;let r=n.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(i.extensionsRequired&&i.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,a)}},hd=class{constructor(e){this.parser=e,this.name=it.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,i=this.parser,n=i.json,r=n.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=n.images[a.source],l=i.textureLoader;if(o.uri){let c=i.options.manager.getHandler(o.uri);c!==null&&(l=c)}return i.loadTextureImage(e,a.source,l)}},ud=class{constructor(e){this.parser=e,this.name=it.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,i=this.parser,n=i.json,r=n.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=n.images[a.source],l=i.textureLoader;if(o.uri){let c=i.options.manager.getHandler(o.uri);c!==null&&(l=c)}return i.loadTextureImage(e,a.source,l)}},Ec=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,i=t.bufferViews[e];if(i.extensions&&i.extensions[this.name]){let n=i.extensions[this.name],r=this.parser.getDependency("buffer",n.buffer),a=this.parser.options.meshoptDecoder;if(!a||!a.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(o){let l=n.byteOffset||0,c=n.byteLength||0,h=n.count,u=n.byteStride,d=new Uint8Array(o,l,c);return a.decodeGltfBufferAsync?a.decodeGltfBufferAsync(h,u,d,n.mode,n.filter).then(function(f){return f.buffer}):a.ready.then(function(){let f=new ArrayBuffer(h*u);return a.decodeGltfBuffer(new Uint8Array(f),h,u,d,n.mode,n.filter),f})})}else return null}},dd=class{constructor(e){this.name=it.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,i=t.nodes[e];if(!i.extensions||!i.extensions[this.name]||i.mesh===void 0)return null;let n=t.meshes[i.mesh];for(let c of n.primitives)if(c.mode!==Ui.TRIANGLES&&c.mode!==Ui.TRIANGLE_STRIP&&c.mode!==Ui.TRIANGLE_FAN&&c.mode!==void 0)return null;let a=i.extensions[this.name].attributes,o=[],l={};for(let c in a)o.push(this.parser.getDependency("accessor",a[c]).then(h=>(l[c]=h,l[c])));return o.length<1?null:(o.push(this.parser.createNodeMesh(e)),Promise.all(o).then(c=>{let h=c.pop(),u=h.isGroup?h.children:[h],d=c[0].count,f=[];for(let p of u){let _=new We,g=new V,m=new oi,y=new V(1,1,1),M=new En(p.geometry,p.material,d);for(let E=0;E<d;E++)l.TRANSLATION&&g.fromBufferAttribute(l.TRANSLATION,E),l.ROTATION&&m.fromBufferAttribute(l.ROTATION,E),l.SCALE&&y.fromBufferAttribute(l.SCALE,E),M.setMatrixAt(E,_.compose(g,m,y));let x=null;for(let E in l)if(E==="_COLOR_0"){let T=l[E];M.instanceColor=new Tn(T.array,T.itemSize,T.normalized)}else if(E!=="TRANSLATION"&&E!=="ROTATION"&&E!=="SCALE"){if(x===null){let b=M.geometry;x=new Zt,x.name=b.name;for(let A in b.attributes)x.setAttribute(A,b.attributes[A]);for(let A in b.morphAttributes)x.morphAttributes[A]=b.morphAttributes[A];b.index!==null&&x.setIndex(b.index),x.morphTargetsRelative=b.morphTargetsRelative;for(let A of b.groups)x.addGroup(A.start,A.count,A.materialIndex);b.boundingBox!==null&&(x.boundingBox=b.boundingBox.clone()),b.boundingSphere!==null&&(x.boundingSphere=b.boundingSphere.clone()),x.drawRange.start=b.drawRange.start,x.drawRange.count=b.drawRange.count,x.userData=Object.assign({},b.userData),M.geometry=x}let T=l[E];x.setAttribute(E,new Tn(T.array,T.itemSize,T.normalized))}At.prototype.copy.call(M,p),this.parser.assignFinalMaterial(M),f.push(M)}return h.isGroup?(h.clear(),h.add(...f),h):f[0]}))}},Hm="glTF",Qa=12,Um={JSON:1313821514,BIN:5130562},fd=class{constructor(e){this.name=it.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,Qa),i=new TextDecoder;if(this.header={magic:i.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==Hm)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let n=this.header.length-Qa,r=new DataView(e,Qa),a=0;for(;a<n;){let o=r.getUint32(a,!0);a+=4;let l=r.getUint32(a,!0);if(a+=4,l===Um.JSON){let c=new Uint8Array(e,Qa+a,o);this.content=i.decode(c)}else if(l===Um.BIN){let c=Qa+a;this.body=e.slice(c,c+o)}a+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},pd=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=it.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let i=this.json,n=this.dracoLoader,r=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},l={},c={};for(let h in a){let u=vd[h]||h.toLowerCase();o[u]=a[h]}for(let h in e.attributes){let u=vd[h]||h.toLowerCase();if(a[h]!==void 0){let d=i.accessors[e.attributes[h]],f=kr[d.componentType];c[u]=f.name,l[u]=d.normalized===!0}}return t.getDependency("bufferView",r).then(function(h){return new Promise(function(u,d){n.decodeDracoFile(h,function(f){for(let p in f.attributes){let _=f.attributes[p],g=l[p];g!==void 0&&(_.normalized=g)}u(f)},o,c,Jt,d)})})}},md=class{constructor(){this.name=it.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let i=Math.cos(e.rotation),n=Math.sin(e.rotation);e.matrix.set(e.repeat.x*i,e.repeat.y*n,e.offset.x,-e.repeat.x*n,e.repeat.y*i,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},gd=class{constructor(){this.name=it.KHR_MESH_QUANTIZATION}},Ac=class extends on{constructor(e,t,i,n){super(e,t,i,n)}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,n=this.valueSize,r=e*n*3+n;for(let a=0;a!==n;a++)t[a]=i[r+a];return t}interpolate_(e,t,i,n){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=o*2,c=o*3,h=n-t,u=(i-t)/h,d=u*u,f=d*u,p=e*c,_=p-c,g=-2*f+3*d,m=f-d,y=1-g,M=m-d+u;for(let x=0;x!==o;x++){let E=a[_+x+o],T=a[_+x+l]*h,b=a[p+x+o],A=a[p+x]*h;r[x]=y*E+M*T+g*b+m*A}return r}},tM=new oi,bd=class extends Ac{interpolate_(e,t,i,n){let r=super.interpolate_(e,t,i,n);return tM.fromArray(r).normalize().toArray(r),r}},Ui={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},kr={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Bm={9728:yt,9729:Dt,9984:Cr,9985:Dl,9986:za,9987:hn},zm={33071:Ii,33648:ar,10497:Yn},ju={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},vd={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},rs={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},iM={CUBICSPLINE:void 0,LINEAR:_s,STEP:xs},Xu={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function nM(s){return s.DefaultMaterial===void 0&&(s.DefaultMaterial=new yi({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:cn})),s.DefaultMaterial}function Ns(s,e,t){for(let i in t.extensions)s[i]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[i]=t.extensions[i])}function pn(s,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(s.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function sM(s,e,t){let i=!1,n=!1,r=!1;for(let c=0,h=e.length;c<h;c++){let u=e[c];if(u.POSITION!==void 0&&(i=!0),u.NORMAL!==void 0&&(n=!0),u.COLOR_0!==void 0&&(r=!0),i&&n&&r)break}if(!i&&!n&&!r)return Promise.resolve(s);let a=[],o=[],l=[];for(let c=0,h=e.length;c<h;c++){let u=e[c];if(i){let d=u.POSITION!==void 0?t.getDependency("accessor",u.POSITION):s.attributes.position;a.push(d)}if(n){let d=u.NORMAL!==void 0?t.getDependency("accessor",u.NORMAL):s.attributes.normal;o.push(d)}if(r){let d=u.COLOR_0!==void 0?t.getDependency("accessor",u.COLOR_0):s.attributes.color;l.push(d)}}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l)]).then(function(c){let h=c[0],u=c[1],d=c[2];return i&&(s.morphAttributes.position=h),n&&(s.morphAttributes.normal=u),r&&(s.morphAttributes.color=d),s.morphTargetsRelative=!0,s})}function rM(s,e){if(s.updateMorphTargets(),e.weights!==void 0)for(let t=0,i=e.weights.length;t<i;t++)s.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(s.morphTargetInfluences.length===t.length){s.morphTargetDictionary={};for(let i=0,n=t.length;i<n;i++)s.morphTargetDictionary[t[i]]=i}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function aM(s){let e,t=s.extensions&&s.extensions[it.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+Ku(t.attributes):e=s.indices+":"+Ku(s.attributes)+":"+s.mode,s.targets!==void 0)for(let i=0,n=s.targets.length;i<n;i++)e+=":"+Ku(s.targets[i]);return e}function Ku(s){let e="",t=Object.keys(s).sort();for(let i=0,n=t.length;i<n;i++)e+=t[i]+":"+s[t[i]]+";";return e}function xd(s){switch(s){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function oM(s){return s.search(/\.jpe?g($|\?)/i)>0||s.search(/^data\:image\/jpeg/)===0?"image/jpeg":s.search(/\.webp($|\?)/i)>0||s.search(/^data\:image\/webp/)===0?"image/webp":s.search(/\.ktx2($|\?)/i)>0||s.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var lM=new We,_d=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new eM,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed=new Map;let i=!1,n=-1,r=!1,a=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){let o=navigator.userAgent;i=/^((?!chrome|android).)*safari/i.test(o)===!0;let l=o.match(/Version\/(\d+)/);n=i&&l?parseInt(l[1],10):-1,r=o.indexOf("Firefox")>-1,a=r?o.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||i&&n<17||r&&a<98?(this.textureLoader=new ws(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new Oa(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new wr(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let i=this,n=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(a){return a._markDefs&&a._markDefs()}),Promise.all(this._invokeAll(function(a){return a.beforeRoot&&a.beforeRoot()})).then(function(){return Promise.all([i.getDependencies("scene"),i.getDependencies("animation"),i.getDependencies("camera")])}).then(function(a){let o={scene:a[0][n.scene||0],scenes:a[0],animations:a[1],cameras:a[2],asset:n.asset,parser:i,userData:{}};return Ns(r,o,n),pn(o,n),Promise.all(i._invokeAll(function(l){return l.afterRoot&&l.afterRoot(o)})).then(function(){for(let l of o.scenes)l.updateMatrixWorld();e(o)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],i=this.json.meshes||[];for(let n=0,r=t.length;n<r;n++){let a=t[n].joints;for(let o=0,l=a.length;o<l;o++)e[a[o]].isBone=!0}for(let n=0,r=e.length;n<r;n++){let a=e[n];a.mesh!==void 0&&(this._addNodeRef(this.meshCache,a.mesh),a.skin!==void 0&&(i[a.mesh].isSkinnedMesh=!0)),a.camera!==void 0&&this._addNodeRef(this.cameraCache,a.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,i){if(e.refs[t]<=1)return i;let n=i.clone(),r=(a,o)=>{let l=this.associations.get(a);l!=null&&this.associations.set(o,l);for(let[c,h]of a.children.entries())r(h,o.children[c])};return r(i,n),n.name+="_instance_"+e.uses[t]++,n}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let i=0;i<t.length;i++){let n=e(t[i]);if(n)return n}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let i=[];for(let n=0;n<t.length;n++){let r=e(t[n]);r&&i.push(r)}return i}getDependency(e,t){let i=e+":"+t,n=this.cache.get(i);if(!n){switch(e){case"scene":n=this.loadScene(t);break;case"node":n=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":n=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":n=this.loadAccessor(t);break;case"bufferView":n=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":n=this.loadBuffer(t);break;case"material":n=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":n=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":n=this.loadSkin(t);break;case"animation":n=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":n=this.loadCamera(t);break;default:if(n=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!n)throw new Error("Unknown type: "+e);break}this.cache.add(i,n)}return n}getDependencies(e){let t=this.cache.get(e);if(!t){let i=this,n=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(n.map(function(r,a){return i.getDependency(e,a)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],i=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[it.KHR_BINARY_GLTF].body);let n=this.options;return new Promise(function(r,a){i.load(In.resolveURL(t.uri,n.path),r,void 0,function(){a(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(i){let n=t.byteLength||0,r=t.byteOffset||0;return i.slice(r,r+n)})}loadAccessor(e){let t=this,i=this.json,n=this.json.accessors[e];if(n.bufferView===void 0&&n.sparse===void 0){let a=ju[n.type],o=kr[n.componentType],l=n.normalized===!0,c=new o(n.count*a);return Promise.resolve(new Yt(c,a,l))}let r=[];return n.bufferView!==void 0?r.push(this.getDependency("bufferView",n.bufferView)):r.push(null),n.sparse!==void 0&&(r.push(this.getDependency("bufferView",n.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",n.sparse.values.bufferView))),Promise.all(r).then(function(a){let o=a[0],l=ju[n.type],c=kr[n.componentType],h=c.BYTES_PER_ELEMENT,u=h*l,d=n.byteOffset||0,f=n.bufferView!==void 0?i.bufferViews[n.bufferView].byteStride:void 0,p=n.normalized===!0,_,g;if(f&&f!==u){let m=Math.floor(d/f),y="InterleavedBuffer:"+n.bufferView+":"+n.componentType+":"+m+":"+n.count,M=t.cache.get(y);M||(_=new c(o,m*f,n.count*f/h),M=new mr(_,f/h),t.cache.add(y,M)),g=new gr(M,l,d%f/h,p)}else o===null?_=new c(n.count*l):_=new c(o,d,n.count*l),g=new Yt(_,l,p);if(n.sparse!==void 0){let m=ju.SCALAR,y=kr[n.sparse.indices.componentType],M=n.sparse.indices.byteOffset||0,x=n.sparse.values.byteOffset||0,E=new y(a[1],M,n.sparse.count*m),T=new c(a[2],x,n.sparse.count*l);o!==null&&(g=new Yt(g.array.slice(),g.itemSize,g.normalized)),g.normalized=!1;for(let b=0,A=E.length;b<A;b++){let G=E[b];if(g.setX(G,T[b*l]),l>=2&&g.setY(G,T[b*l+1]),l>=3&&g.setZ(G,T[b*l+2]),l>=4&&g.setW(G,T[b*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}g.normalized=p}return g})}loadTexture(e){let t=this.json,i=this.options,r=t.textures[e].source,a=t.images[r],o=this.textureLoader;if(a.uri){let l=i.manager.getHandler(a.uri);l!==null&&(o=l)}return this.loadTextureImage(e,r,o)}loadTextureImage(e,t,i){let n=this,r=this.json,a=r.textures[e],o=r.images[t],l=(o.uri||o.bufferView)+":"+a.sampler;if(this.textureCache[l])return this.textureCache[l];let c=this.loadImageSource(t,i).then(function(h){h.flipY=!1,h.name=a.name||o.name||"",h.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(h.name=o.uri);let d=(r.samplers||{})[a.sampler]||{};return h.magFilter=Bm[d.magFilter]||Dt,h.minFilter=Bm[d.minFilter]||hn,h.wrapS=zm[d.wrapS]||Yn,h.wrapT=zm[d.wrapT]||Yn,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==yt&&h.minFilter!==Dt,n.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){let i=this,n=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(d=>d.clone());let a=n.images[e],o=self.URL||self.webkitURL,l=a.uri||"",c=!1,h;if(t.isKTX2Loader===!0&&a.bufferView!==void 0)h=i.getDependency("bufferView",a.bufferView).then(function(d){return new Promise(function(f,p){t.parse(d,f,p)})});else{if(a.bufferView!==void 0)l=i.getDependency("bufferView",a.bufferView).then(function(d){c=!0;let f=new Blob([d],{type:a.mimeType});return l=o.createObjectURL(f),l});else if(a.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");h=Promise.resolve(l).then(function(d){return new Promise(function(f,p){let _=f;t.isImageBitmapLoader===!0&&(_=function(g){let m=new kt(g);m.needsUpdate=!0,f(m)}),t.load(In.resolveURL(d,r.path),_,void 0,p)})})}let u=h.then(function(d){return c===!0&&o.revokeObjectURL(l),pn(d,a),d.userData.mimeType=a.mimeType||oM(a.uri),d}).catch(function(d){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),d});return this.sourceCache[e]=u,u}assignTexture(e,t,i,n){let r=this;return this.getDependency("texture",i.index).then(function(a){if(!a)return null;if(i.texCoord!==void 0&&i.texCoord>0&&(a=a.clone(),a.channel=i.texCoord),r.extensions[it.KHR_TEXTURE_TRANSFORM]){let o=i.extensions!==void 0?i.extensions[it.KHR_TEXTURE_TRANSFORM]:void 0;if(o){let l=r.associations.get(a);a=r.extensions[it.KHR_TEXTURE_TRANSFORM].extendTexture(a,o),r.associations.set(a,l)}}return n!==void 0&&(a.colorSpace=n),e[t]=a,a})}assignFinalMaterial(e){let t=e.geometry,i=e.material,n=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){let o="PointsMaterial:"+i.uuid,l=this.cache.get(o);l||(l=new xr,gi.prototype.copy.call(l,i),l.color.copy(i.color),l.map=i.map,l.sizeAttenuation=!1,this.cache.add(o,l)),i=l}else if(e.isLine){let o="LineBasicMaterial:"+i.uuid,l=this.cache.get(o);l||(l=new vr,gi.prototype.copy.call(l,i),l.color.copy(i.color),l.map=i.map,this.cache.add(o,l)),i=l}if(n||r||a){let o="ClonedMaterial:"+i.uuid+":";n&&(o+="derivative-tangents:"),r&&(o+="vertex-colors:"),a&&(o+="flat-shading:");let l=this.cache.get(o);l||(l=i.clone(),r&&(l.vertexColors=!0),a&&(l.flatShading=!0),n&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(o,l),this.associations.set(l,this.associations.get(i))),i=l}e.material=i}getMaterialType(){return yi}loadMaterial(e){let t=this,i=this.json,n=this.extensions,r=i.materials[e],a,o={},l=r.extensions||{},c=[];if(l[it.KHR_MATERIALS_UNLIT]){let u=n[it.KHR_MATERIALS_UNLIT];a=u.getMaterialType(),c.push(u.extendParams(o,r,t))}else{let u=r.pbrMetallicRoughness||{};if(o.color=new Ue(1,1,1),o.opacity=1,Array.isArray(u.baseColorFactor)){let d=u.baseColorFactor;o.color.setRGB(d[0],d[1],d[2],Jt),o.opacity=d[3]}u.baseColorTexture!==void 0&&c.push(t.assignTexture(o,"map",u.baseColorTexture,Tt)),o.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,o.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(o,"metalnessMap",u.metallicRoughnessTexture)),c.push(t.assignTexture(o,"roughnessMap",u.metallicRoughnessTexture))),a=this._invokeOne(function(d){return d.getMaterialType&&d.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(d){return d.extendMaterialParams&&d.extendMaterialParams(e,o)})))}r.doubleSided===!0&&(o.side=vi);let h=r.alphaMode||Xu.OPAQUE;if(h===Xu.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,h===Xu.MASK&&(o.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&a!==Ri&&(c.push(t.assignTexture(o,"normalMap",r.normalTexture)),o.normalScale=new we(1,1),r.normalTexture.scale!==void 0)){let u=r.normalTexture.scale;o.normalScale.set(u,u)}if(r.occlusionTexture!==void 0&&a!==Ri&&(c.push(t.assignTexture(o,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&a!==Ri){let u=r.emissiveFactor;o.emissive=new Ue().setRGB(u[0],u[1],u[2],Jt)}return r.emissiveTexture!==void 0&&a!==Ri&&c.push(t.assignTexture(o,"emissiveMap",r.emissiveTexture,Tt)),Promise.all(c).then(function(){let u=new a(o);return r.name&&(u.name=r.name),pn(u,r),t.associations.set(u,{materials:e}),r.extensions&&Ns(n,u,r),u})}createUniqueName(e){let t=vt.sanitizeNodeName(e||"");if(this.nodeNamesUsed.has(t)){let i=this.nodeNamesUsed.get(t)+1;return this.nodeNamesUsed.set(t,i),t+"_"+i}else return this.nodeNamesUsed.set(t,0),t}loadGeometries(e){let t=this,i=this.extensions,n=this.primitiveCache;function r(o){return i[it.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,t).then(function(l){return Gm(l,o,t)})}let a=[];for(let o=0,l=e.length;o<l;o++){let c=e[o],h=aM(c),u=n[h];if(u)a.push(u.promise);else{let d;c.extensions&&c.extensions[it.KHR_DRACO_MESH_COMPRESSION]?d=r(c):d=Gm(new Zt,c,t),c.mode===Ui.TRIANGLE_STRIP?d=d.then(f=>qu(f,Xa)):c.mode===Ui.TRIANGLE_FAN&&(d=d.then(f=>qu(f,Pr))),n[h]={primitive:c,promise:d},a.push(d)}}return Promise.all(a)}loadMesh(e){let t=this,i=this.json,n=this.extensions,r=i.meshes[e],a=r.primitives,o=[];for(let l=0,c=a.length;l<c;l++){let h=a[l].material===void 0?nM(this.cache):this.getDependency("material",a[l].material);o.push(h)}return o.push(t.loadGeometries(a)),Promise.all(o).then(async function(l){let c=l.slice(0,l.length-1),h=l[l.length-1],u=[];for(let f=0,p=h.length;f<p;f++){let _=h[f],g=a[f],m,y=c[f];if(g.mode===Ui.TRIANGLES||g.mode===Ui.TRIANGLE_STRIP||g.mode===Ui.TRIANGLE_FAN||g.mode===void 0){let M=r.isSkinnedMesh===!0,x=_.hasAttribute("skinIndex")&&_.hasAttribute("skinWeight");M&&x===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),m=M&&x?new da(_,y):new ct(_,y),m.isSkinnedMesh===!0&&m.normalizeSkinWeights()}else if(g.mode===Ui.LINES)m=new pa(_,y);else if(g.mode===Ui.LINE_STRIP)m=new Ms(_,y);else if(g.mode===Ui.LINE_LOOP)m=new ma(_,y);else if(g.mode===Ui.POINTS)m=new ga(_,y);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+g.mode);Object.keys(m.geometry.morphAttributes).length>0&&rM(m,r),m.name=t.createUniqueName(r.name||"mesh_"+e),pn(m,r),g.extensions&&Ns(n,m,g),t.assignFinalMaterial(m),u.push(m)}for(let f=0,p=u.length;f<p;f++)t.associations.set(u[f],{meshes:e,primitives:f});if(u.length===1)return r.extensions&&Ns(n,u[0],r),u[0];let d=new mi;r.extensions&&Ns(n,d,r),t.associations.set(d,{meshes:e});for(let f=0,p=u.length;f<p;f++)d.add(u[f]);return d})}loadCamera(e){let t,i=this.json.cameras[e],n=i[i.type];if(!n){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return i.type==="perspective"?t=new Ht(kn.radToDeg(n.yfov),n.aspectRatio||1,n.znear||1,n.zfar||2e6):i.type==="orthographic"&&(t=new As(-n.xmag,n.xmag,n.ymag,-n.ymag,n.znear,n.zfar)),i.name&&(t.name=this.createUniqueName(i.name)),pn(t,i),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],i=[];for(let n=0,r=t.joints.length;n<r;n++)i.push(this._loadNodeShallow(t.joints[n]));return t.inverseBindMatrices!==void 0?i.push(this.getDependency("accessor",t.inverseBindMatrices)):i.push(null),Promise.all(i).then(function(n){let r=n.pop(),a=n,o=[],l=[];for(let c=0,h=a.length;c<h;c++){let u=a[c];if(u){o.push(u);let d=new We;r!==null&&d.fromArray(r.array,c*16),l.push(d)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new fa(o,l)})}loadAnimation(e){let t=this.json,i=this,n=t.animations[e],r=n.name?n.name:"animation_"+e,a=[],o=[],l=[],c=[],h=[];for(let u=0,d=n.channels.length;u<d;u++){let f=n.channels[u],p=n.samplers[f.sampler],_=f.target,g=_.node,m=n.parameters!==void 0?n.parameters[p.input]:p.input,y=n.parameters!==void 0?n.parameters[p.output]:p.output;_.node!==void 0&&(a.push(this.getDependency("node",g)),o.push(this.getDependency("accessor",m)),l.push(this.getDependency("accessor",y)),c.push(p),h.push(_))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l),Promise.all(c),Promise.all(h)]).then(function(u){let d=u[0],f=u[1],p=u[2],_=u[3],g=u[4],m=[];for(let M=0,x=d.length;M<x;M++){let E=d[M],T=f[M],b=p[M],A=_[M],G=g[M];if(E===void 0)continue;E.updateMatrix&&E.updateMatrix();let C=i._createAnimationTracks(E,T,b,A,G);if(C)for(let P=0;P<C.length;P++)m.push(C[P])}let y=new Ia(r,void 0,m);return pn(y,n),y})}createNodeMesh(e){let t=this.json,i=this,n=t.nodes[e];return n.mesh===void 0?null:i.getDependency("mesh",n.mesh).then(function(r){let a=i._getNodeRef(i.meshCache,n.mesh,r);return n.weights!==void 0&&a.traverse(function(o){if(o.isMesh)for(let l=0,c=n.weights.length;l<c;l++)o.morphTargetInfluences[l]=n.weights[l]}),a})}loadNode(e){let t=this.json,i=this,n=t.nodes[e],r=i._loadNodeShallow(e),a=[],o=n.children||[];for(let c=0,h=o.length;c<h;c++)a.push(i.getDependency("node",o[c]));let l=n.skin===void 0?Promise.resolve(null):i.getDependency("skin",n.skin);return Promise.all([r,Promise.all(a),l]).then(function(c){let h=c[0],u=c[1],d=c[2];d!==null&&h.traverse(function(f){f.isSkinnedMesh&&f.bind(d,lM)});for(let f=0,p=u.length;f<p;f++)h.add(u[f]);if(h.userData.pivot!==void 0&&u.length>0){let f=h.userData.pivot,p=u[0];h.pivot=new V().fromArray(f),h.position.x-=f[0],h.position.y-=f[1],h.position.z-=f[2],p.position.set(0,0,0),delete h.userData.pivot}return h})}_loadNodeShallow(e){let t=this.json,i=this.extensions,n=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],a=r.name?n.createUniqueName(r.name):"",o=[],l=n._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&o.push(l),r.camera!==void 0&&o.push(n.getDependency("camera",r.camera).then(function(c){return n._getNodeRef(n.cameraCache,r.camera,c)})),n._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){o.push(c)}),this.nodeCache[e]=Promise.all(o).then(function(c){let h;if(r.isBone===!0?h=new br:c.length>1?h=new mi:c.length===1?h=c[0]:h=new At,h!==c[0])for(let u=0,d=c.length;u<d;u++)h.add(c[u]);if(r.name&&(h.userData.name=r.name,h.name=a),pn(h,r),r.extensions&&Ns(i,h,r),r.matrix!==void 0){let u=new We;u.fromArray(r.matrix),h.applyMatrix4(u)}else r.translation!==void 0&&h.position.fromArray(r.translation),r.rotation!==void 0&&h.quaternion.fromArray(r.rotation),r.scale!==void 0&&h.scale.fromArray(r.scale);if(!n.associations.has(h))n.associations.set(h,{});else if(r.mesh!==void 0&&n.meshCache.refs[r.mesh]>1){let u=n.associations.get(h);n.associations.set(h,{...u})}return n.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,i=this.json.scenes[e],n=this,r=new mi;i.name&&(r.name=n.createUniqueName(i.name)),pn(r,i),i.extensions&&Ns(t,r,i);let a=i.nodes||[],o=[];for(let l=0,c=a.length;l<c;l++)o.push(n.getDependency("node",a[l]));return Promise.all(o).then(function(l){for(let h=0,u=l.length;h<u;h++){let d=l[h];d.parent!==null?r.add(Om(d)):r.add(d)}let c=h=>{let u=new Map;for(let[d,f]of n.associations)(d instanceof gi||d instanceof kt)&&u.set(d,f);return h.traverse(d=>{let f=n.associations.get(d);f!=null&&u.set(d,f)}),u};return n.associations=c(r),r})}_createAnimationTracks(e,t,i,n,r){let a=[],o=e.name?e.name:e.uuid,l=[];function c(f){f.morphTargetInfluences&&l.push(f.name?f.name:f.uuid)}rs[r.path]===rs.weights?(c(e),e.isGroup&&e.children.forEach(c)):l.push(o);let h;switch(rs[r.path]){case rs.weights:h=Cn;break;case rs.rotation:h=Ln;break;case rs.translation:case rs.scale:h=is;break;default:i.itemSize===1?h=Cn:h=is;break}let u=n.interpolation!==void 0?iM[n.interpolation]:_s,d=this._getArrayFromAccessor(i);for(let f=0,p=l.length;f<p;f++){let _=new h(l[f]+"."+rs[r.path],t.array,d,u);n.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(_),a.push(_)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let i=xd(t.constructor),n=new Float32Array(t.length);for(let r=0,a=t.length;r<a;r++)n[r]=t[r]*i;t=n}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(i){let n=this instanceof Ln?bd:Ac;return new n(this.times,this.values,this.getValueSize()/3,i)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function cM(s,e,t){let i=e.attributes,n=new Ai;if(i.POSITION!==void 0){let o=t.json.accessors[i.POSITION],l=o.min,c=o.max;if(l!==void 0&&c!==void 0){if(n.set(new V(l[0],l[1],l[2]),new V(c[0],c[1],c[2])),o.normalized){let h=xd(kr[o.componentType]);n.min.multiplyScalar(h),n.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let o=new V,l=new V;for(let c=0,h=r.length;c<h;c++){let u=r[c];if(u.POSITION!==void 0){let d=t.json.accessors[u.POSITION],f=d.min,p=d.max;if(f!==void 0&&p!==void 0){if(l.setX(Math.max(Math.abs(f[0]),Math.abs(p[0]))),l.setY(Math.max(Math.abs(f[1]),Math.abs(p[1]))),l.setZ(Math.max(Math.abs(f[2]),Math.abs(p[2]))),d.normalized){let _=xd(kr[d.componentType]);l.multiplyScalar(_)}o.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}n.expandByVector(o)}s.boundingBox=n;let a=new _i;n.getCenter(a.center),a.radius=n.min.distanceTo(n.max)/2,s.boundingSphere=a}function Gm(s,e,t){let i=e.attributes,n=[];function r(a,o){return t.getDependency("accessor",a).then(function(l){s.setAttribute(o,l)})}for(let a in i){let o=vd[a]||a.toLowerCase();o in s.attributes||n.push(r(i[a],o))}if(e.indices!==void 0&&!s.index){let a=t.getDependency("accessor",e.indices).then(function(o){s.setIndex(o)});n.push(a)}return et.workingColorSpace!==Jt&&"COLOR_0"in i&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${et.workingColorSpace}" not supported.`),pn(s,e),cM(s,e,t),Promise.all(n).then(function(){return e.targets!==void 0?sM(s,e.targets,t):s})}var Vm=(function(){var s="b9H79Tebbbe8Fv9Gbb9Gvuuuuueu9Giuuub9Geueu9Giuuueuixkbeeeddddillviebeoweuecj:Gdkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbeY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVbdE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbiL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtblK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WboY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbrl79IV9Rbwq;X8:kdbk:kYi5ud9:du8Jjjjjbcjq9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaicefhxcj;abad9Uc;WFbGcjdadca0EhmaialfgPar9Rgoadfhsavaoadz:jjjjbgzceVhHcbhOdndninaeaO9nmeaPax9RaD6mdamaeaO9RaOamfgoae6EgAcsfglc9WGhCaAcethXaxaDfhiaOaeaoaeao6E9RhQalcl4cifcd4hLazcjdfaAfhKcbhYabaOad2fg8AhEaHh3incbh5dnawTmbaxaYcd4fRbbh5kcbh8Eazcjdfhqinaih8Fdndndndna5a8Ecet4ciGgoc9:fPdebdkaPa8F9RaA6mrazcjdfa8EaA2fa8FaAz:jjjjb8Aa8FaAfhixdkazcjdfa8EaA2fcbaAz:kjjjb8Aa8FhixekaPa8F9RaL6mva8FaLfhidnaCTmbaPai9RcK6mbaocdtc:q:G:cjbfcj:G:cjbawEhaczhrcbhlinargoc9Wfghaqfhrdndndndndndnaaa8Fahco4fRbbalcoG4ciGcdtfydbPDbedvivvvlvkar9cb83bwar9cb83bbxlkarcbaiRbdai8Xbb9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbaqaofgrcGfcbaicdfa8J9c8N1:NfghRbbag9cjjjjjw:dg8J9qE86bbarcVfcbaha8J9c8M1:NfghRbbag9cjjjjjl:dg8J9qE86bbarc7fcbaha8J9c8L1:NfghRbbag9cjjjjjd:dg8J9qE86bbarctfcbaha8J9c8K1:NfghRbbag9cjjjjje:dg8J9qE86bbarc91fcbaha8J9c8J1:NfghRbbag9cjjjj;ab:dg8J9qE86bbarc4fcbaha8J9cg1:NfghRbbag9cjjjja:dg8J9qE86bbarc93fcbaha8J9ch1:NfghRbbag9cjjjjz:dgg9qE86bbarc94fcbahag9ca1:NfghRbbai8Xbe9c:c:qj:bw9:9c:q;c1:I1e:d9c:b:c:e1z9:gg9cjjjjjz:dg8J9qE86bbarc95fcbaha8J9c8N1:NfgiRbbag9cjjjjjw:dg8J9qE86bbarc96fcbaia8J9c8M1:NfgiRbbag9cjjjjjl:dg8J9qE86bbarc97fcbaia8J9c8L1:NfgiRbbag9cjjjjjd:dg8J9qE86bbarc98fcbaia8J9c8K1:NfgiRbbag9cjjjjje:dg8J9qE86bbarc99fcbaia8J9c8J1:NfgiRbbag9cjjjj;ab:dg8J9qE86bbarc9:fcbaia8J9cg1:NfgiRbbag9cjjjja:dg8J9qE86bbarcufcbaia8J9ch1:NfgiRbbag9cjjjjz:dgg9qE86bbaiag9ca1:NfhixikaraiRblaiRbbghco4g8Ka8KciSg8KE86bbaqaofgrcGfaiclfa8Kfg8KRbbahcl4ciGg8La8LciSg8LE86bbarcVfa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc7fa8Ka8Lfg8KRbbahciGghahciSghE86bbarctfa8Kahfg8KRbbaiRbeghco4g8La8LciSg8LE86bbarc91fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc4fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc93fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc94fa8Kahfg8KRbbaiRbdghco4g8La8LciSg8LE86bbarc95fa8Ka8Lfg8KRbbahcl4ciGg8La8LciSg8LE86bbarc96fa8Ka8Lfg8KRbbahcd4ciGg8La8LciSg8LE86bbarc97fa8Ka8Lfg8KRbbahciGghahciSghE86bbarc98fa8KahfghRbbaiRbigico4g8Ka8KciSg8KE86bbarc99faha8KfghRbbaicl4ciGg8Ka8KciSg8KE86bbarc9:faha8KfghRbbaicd4ciGg8Ka8KciSg8KE86bbarcufaha8KfgrRbbaiciGgiaiciSgiE86bbaraifhixdkaraiRbwaiRbbghcl4g8Ka8KcsSg8KE86bbaqaofgrcGfaicwfa8Kfg8KRbbahcsGghahcsSghE86bbarcVfa8KahfghRbbaiRbeg8Kcl4g8La8LcsSg8LE86bbarc7faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarctfaha8KfghRbbaiRbdg8Kcl4g8La8LcsSg8LE86bbarc91faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc4faha8KfghRbbaiRbig8Kcl4g8La8LcsSg8LE86bbarc93faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc94faha8KfghRbbaiRblg8Kcl4g8La8LcsSg8LE86bbarc95faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc96faha8KfghRbbaiRbvg8Kcl4g8La8LcsSg8LE86bbarc97faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc98faha8KfghRbbaiRbog8Kcl4g8La8LcsSg8LE86bbarc99faha8LfghRbba8KcsGg8Ka8KcsSg8KE86bbarc9:faha8KfghRbbaiRbrgicl4g8Ka8KcsSg8KE86bbarcufaha8KfgrRbbaicsGgiaicsSgiE86bbaraifhixekarai8Pbw83bwarai8Pbb83bbaiczfhikdnaoaC9pmbalcdfhlaoczfhraPai9RcL0mekkaoaC6moaimexokaCmva8FTmvkaqaAfhqa8Ecefg8Ecl9hmbkdndndndnawTmbasaYcd4fRbbgociGPlbedrbkaATmdazaYfh8Fazcjdfhhcbh8EaEhaina8FRbbhraahocbhlinaoahalfRbbgqce4cbaqceG9R7arfgr86bbaoadfhoaAalcefgl9hmbkaacefhaa8Fcefh8FahaAfhha8Ecefg8Ecl9hmbxikkaATmeazaYfhaazcjdfhhcbhoceh8EaKh8FinaEaofhlaa8Vbbhrcbhoinala8FaofRbbcwtahaofRbbgqVc;:FiGce4cbaqceG9R7arfgr87bbaladfhlaQaocefgofmbka8FaXfh8FcdhoaacdfhaahaXfhha8EceGhlcbh8EalmbxdkkaATmbaocl4h8EazaYfRbbhqcwhoa3hlinalRbbaotaqVhqalcefhlaocwfgoca9hmbkcbhhaEh8FaKhainazcjdfahfRbbhrcwhoaahlinalRbbaotarVhralaAfhlaocwfgoca9hmbkara8E94aq7hqcbhoa8Fhlinalaqao486bbalcefhlaocwfgoca9hmbka8Fadfh8FaacefhaahcefghaA9hmbkkaEclfhEa3clfh3aYclfgYad6mbkaza8AaAcufad2fadz:jjjjb8AaAaOfhOaihxaimbkc9:hoxdkcbc99aPax9RakSEhoxekc9:hokavcjqf8Kjjjjbaok:bsesu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnalaeci9UgrcHf6mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecjez:kjjjb8Aav9cu83iUav9cu83i8Wav9cu83iyav9cu83iaav9cu83iKav9cu83izav9cu83iwav9cu83ibaialfc9WfhDaicefgiarfhqdndnaeci9pmbaqhexekcmcsawceSEhkcbhxcbhmaqhecbhlcbhoindndnaiRbbgrc;Ve0mbavc;abfaoarcu7gPcl4fcsGcitfgwydlhsawydbhzdndnarcsGgwak9pmbavalaPfcsGcdtfydbaxawEhraxawTgHfhxxekdnaeaD9nmbc9:hoxokdndnawcsSmbcehHamawcetfcWfhrxekaecefhrae8SbbgwcFeGhPdndnawcu9mmbarhexekaecvfheaPcFbGhPcrhwdninar8SbbgHcFbGawtaPVhPaHcu9kmearcefhrawcrfgwc8J9hmbxdkkarcefhekcehHaPce4cbaPceG9R7amfhrkarhmkavc;abfaocitfgwarBdbawasBdlavalcdtfarBdbavc;abfaocefcsGcitfgwazBdbawarBdlaocdfhoaHalfhldnadcd9hmbabar87elabas87edabaz87ebabcofhbxdkabarBdwabasBdlabazBdbabcxfhbxekdnarcpe0mbavalaDarcsGfRbbgwcl4gP9RcsGcdtfydbaxcefgsaPEhravalaw9RcsGcdtfydbasaPTgzfgsawcsGgPEhwaPThPdndnadcd9hmbabaw87elabar87edabax87ebcohHxekabawBdwabarBdlabaxBdbcxhHkavalcdtfaxBdbavc;abfaocitfgOarBdbaOaxBdlavalcefglcsGcdtfarBdbavc;abfaocefcsGcitfgOawBdbaOarBdlavalazfglcsGcdtfawBdbavc;abfaocdfcsGcitfgraxBdbarawBdlaocifhoabaHfhbalaPfhlasaPfhxxekdnaeaD9nmbc9:hoxlkaxcbaeRbbgwEgHarc;:eSgrfhsawcsGhOdndnawcl4gAmbascefhzxekashzavalaA9RcsGcdtfydbhskdndnaOmbazcefhxxekazhxavalaw9RcsGcdtfydbhzkdndnarTmbaecefhrxekaecdfhrae8SbegPcFeGhwdnaPcu9kmbaecofhHawcFbGhwcrhedninar8SbbgPcFbGaetawVhwaPcu9kmearcefhraecrfgec8J9hmbkaHhrxekarcefhrkawce4cbawceG9R7amfgmhHkdndnaAcsSmbarhwxekarcefhwar8SbbgecFeGhPdnaecu9kmbarcvfhsaPcFbGhPcrhedninaw8SbbgrcFbGaetaPVhParcu9kmeawcefhwaecrfgec8J9hmbkashwxekawcefhwkaPce4cbaPceG9R7amfgmhskdndnaOcsSmbawhexekawcefheaw8SbbgrcFeGhPdnarcu9kmbawcvfhzaPcFbGhPcrhrdninae8SbbgwcFbGartaPVhPawcu9kmeaecefhearcrfgrc8J9hmbkazhexekaecefhekaPce4cbaPceG9R7amfgmhzkdndnadcd9hmbabaz87elabas87edabaH87ebcohrxekabazBdwabasBdlabaHBdbcxhrkavc;abfaocitfgwasBdbawaHBdlavalcdtfaHBdbavc;abfaocefcsGcitfgwazBdbawasBdlavalcefglcsGcdtfasBdbavc;abfaocdfcsGcitfgwaHBdbawazBdlavalaATaAcsSVfglcsGcdtfazBdbalaOTaOcsSVfhlaocifhoabarfhbkaocsGhoalcsGhlaicefgiaq6mbkkcbc99aeaDSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnalaecvf9pmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk:Lvoeue99dud99eud99dndnadcl9hmbaeTmeindndnabcdfgd8Sbb:Yab8Sbbgi:Ygl:l:tabcefgv8Sbbgo:Ygr:l:tgwJbb;:9cawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai86bbdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad86bbdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad86bbabclfhbaecufgembxdkkaeTmbindndnabclfgd8Ueb:Yab8Uebgi:Ygl:l:tabcdfgv8Uebgo:Ygr:l:tgwJb;:FSawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai87ebdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad87ebdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad87ebabcwfhbaecufgembkkk:4ioiue99dud99dud99dnaeTmbcbhiabhlindndnal8Uebgv:YgoJ:ji:1Salcof8UebgrciVgw:Y:vgDNJbbbZJbbb:;avcu9kEMgq:lJbbb9p9DTmbaq:Ohkxekcjjjj94hkkalclf8Uebhvalcdf8UebhxalarcefciGcetfak87ebdndnax:YgqaDNJbbbZJbbb:;axcu9kEMgm:lJbbb9p9DTmbam:Ohxxekcjjjj94hxkabaiarciGgkfcd7cetfax87ebdndnav:YgmaDNJbbbZJbbb:;avcu9kEMgP:lJbbb9p9DTmbaP:Ohvxekcjjjj94hvkalarcufciGcetfav87ebdndnawaw2:ZgPaPMaoaoN:taqaqN:tamamN:tgoJbbbbaoJbbbb9GE:raDNJbbbZMgD:lJbbb9p9DTmbaD:Ohrxekcjjjj94hrkalakcetfar87ebalcwfhlaiclfhiaecufgembkkk9mbdnadcd4ae2gdTmbinababydbgecwtcw91:Yaece91cjjj98Gcjjj;8if::NUdbabclfhbadcufgdmbkkk:Tvirud99eudndnadcl9hmbaeTmeindndnabRbbgiabcefgl8Sbbgvabcdfgo8Sbbgrf9R:YJbbuJabcifgwRbbgdce4adVgDcd4aDVgDcl4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax86bbdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao86bbdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai86bbdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad86bbabclfhbaecufgembxdkkaeTmbindndnab8Vebgiabcdfgl8Uebgvabclfgo8Uebgrf9R:YJbFu9habcofgw8Vebgdce4adVgDcd4aDVgDcl4aDVgDcw4aDVgD:Z:vgqNJbbbZMgk:lJbbb9p9DTmbak:Ohxxekcjjjj94hxkaoax87ebdndnaraif:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohoxekcjjjj94hokalao87ebdndnavaifar9R:YaqNJbbbZMgk:lJbbb9p9DTmbak:Ohixekcjjjj94hikabai87ebdndnaDadcetGadceGV:ZaqNJbbbZMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkawad87ebabcwfhbaecufgembkkk9teiucbcbyd:K:G:cjbgeabcifc98GfgbBd:K:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabkk83dbcj:Gdk8Kbbbbdbbblbbbwbbbbbbbebbbdbbblbbbwbbbbc:K:Gdkl8W:qbb",e="b9H79TebbbeKl9Gbb9Gvuuuuueu9Giuuub9Geueuixkbbebeeddddilve9Weeeviebeoweuecj:Gdkr;Neqo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbdY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVblE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtboK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbrL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949WbwY9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVJ9V29VVbDl79IV9Rbqq:I9Dklbzik94evu8Jjjjjbcz9Rhbcbheincbhdcbhiinabcwfadfaicjuaead4ceGglE86bbaialfhiadcefgdcw9hmbkaeai86b:q:W:cjbaecitab8Piw83i:q:G:cjbaecefgecjd9hmbkk:SBlEud97dur978Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnalTmbcuhoaiRbbgrc;WeGc:Ge9hmbarcsGgwce0mbc9:hoalcufadcd4cbawEgDadfgrcKcaawEgqaraq0Egk6mbaialfgxar9RhodnadTgmmbavaoad;8qbbkaicefhPcj;abad9Uc;WFbGcjdadca0EhsdndndnadTmbaoadfhzcbhHinaeaH9nmdaxaP9RaD6miabaHad2fgOavcjdfasaeaH9RaHasfae6EgAaAcsfgoc9WGgCSEhXaPaDfhQaocl4cifcd4hLavcj;cbfaCcetfhKavcj;cbfaCci2fhYavcj;cbfaCfh8AcbhEaoc;ab6h3incbh5dnawTmbaPaEcd4fRbbh5kcbh8Eavcj;cbfh8Findndndndna5a8Ecet4ciGgoc9:fPdebdkaxaQ9RaC6mwdnaCTmbavcj;cbfa8EaC2faQaC;8qbbkaQaAfhQxdkaCTmeavcj;cbfa8EaC2fcbaC;8kbxekaxaQ9RaL6moaoclVcbawEhraQaLfhocbhidna3mbaxao9Rc;Gb6mbcbhlina8FalfhidndndndndndnaQalco4fRbbgqciGarfPDbedibledibkaipxbbbbbbbbbbbbbbbbpklbxlkaiaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaiaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaiaopbbbpklbaoczfhoxekaiaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqcd4ciGarfPDbedibledibkaiczfpxbbbbbbbbbbbbbbbbpklbxlkaiczfaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaiczfaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaiczfaopbbbpklbaoczfhoxekaiczfaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqcl4ciGarfPDbedibledibkaicafpxbbbbbbbbbbbbbbbbpklbxlkaicafaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaoclffa8JRb:q:W:cjbfhoxikaicafaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbagaocwffa8JRb:q:W:cjbfhoxdkaicafaopbbbpklbaoczfhoxekaicafaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbagaocdffa8JRb:q:W:cjbfhokdndndndndndnaqco4arfPDbedibledibkaic8Wfpxbbbbbbbbbbbbbbbbpklbxlkaic8Wfaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Ngicitpbi:q:G:cjbaiRb:q:W:cjbgipsaap5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbaiaoclffaqRb:q:W:cjbfhoxikaic8Wfaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Ngicitpbi:q:G:cjbaiRb:q:W:cjbgipsaap5e9cjF;8;4;W;G;ab9:9cU1:Ngqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spklbaiaocwffaqRb:q:W:cjbfhoxdkaic8Wfaopbbbpklbaoczfhoxekaic8WfaopbbdaoRbbgicitpbi:q:G:cjbaiRb:q:W:cjbgipsaoRbegqcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpklbaiaocdffaqRb:q:W:cjbfhokalc;abfhialcjefaC0meaihlaxao9Rc;Fb0mbkkdnaiaC9pmbaici4hlinaxao9RcK6mwa8FaifhqdndndndndndnaQaico4fRbbalcoG4ciGarfPDbedibledibkaqpxbbbbbbbbbbbbbbbbpkbbxlkaqaopbblaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLgacdp:meaapmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9oghpxiiiiiiiiiiiiiiiip8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spkbbagaoclffa8JRb:q:W:cjbfhoxikaqaopbbwaopbbbgaclp:meaapmbzeHdOiAlCvXoQrLpxssssssssssssssssp9oghpxssssssssssssssssp8Jgap5b9cjF;8;4;W;G;ab9:9cU1:Nggcitpbi:q:G:cjbagRb:q:W:cjbggpsaap5e9cjF;8;4;W;G;ab9:9cU1:Ng8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPahaap9spkbbagaocwffa8JRb:q:W:cjbfhoxdkaqaopbbbpkbbaoczfhoxekaqaopbbdaoRbbggcitpbi:q:G:cjbagRb:q:W:cjbggpsaoRbeg8Jcitpbi:q:G:cjbp9UpmbedilvorzHOACXQLpPpkbbagaocdffa8JRb:q:W:cjbfhokalcdfhlaiczfgiaC6mbkkaohQaoTmoka8FaCfh8Fa8Ecefg8Ecl9hmbkdndndndnawTmbazaEcd4fRbbglciGPlbedwbkaCTmdaXaEfhlavaEfpbdbh8Kcbhoinalavcj;cbfaofpblbg8La8Aaofpblbg8MpmbzeHdOiAlCvXoQrLg8NaKaofpblbgyaYaofpblbg8PpmbzeHdOiAlCvXoQrLgIpmbezHdiOAlvCXorQLgacep9Taapxeeeeeeeeeeeeeeeeghp9op9Hp9rgaa8Kp9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8NaIpmwDKYqk8AExm35Ps8E8Fgacep9Taaahp9op9Hp9rgap9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8La8MpmwKDYq8AkEx3m5P8Es8Fg8Laya8PpmwKDYq8AkEx3m5P8Es8Fg8MpmbezHdiOAlvCXorQLgacep9Taaahp9op9Hp9rgap9Ug8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp9Ug8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp9Ug8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9Abbbaladfgla8Ka8La8MpmwDKYqk8AExm35Ps8E8Fgacep9Taaahp9op9Hp9rgap9Ughp9Abbbaladfglahaaaapmlvorlvorlvorlvorp9Ughp9AbbbaladfglahaaaapmwDqkwDqkwDqkwDqkp9Ughp9AbbbaladfglahaaaapmxmPsxmPsxmPsxmPsp9Ug8Kp9AbbbaladfhlaoczfgoaC6mbxikkaCTmeaXaEfhlavaEfpbdbh8Kcbhoinalavcj;cbfaofpblbg8La8Aaofpblbg8MpmbzeHdOiAlCvXoQrLg8NaKaofpblbgyaYaofpblbg8PpmbzeHdOiAlCvXoQrLgIpmbezHdiOAlvCXorQLgacep:neaapxebebebebebebebebghp9op:bep9rgaa8Kp:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8NaIpmwDKYqk8AExm35Ps8E8Fgacep:neaaahp9op:bep9rgap:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8La8MpmwKDYq8AkEx3m5P8Es8Fg8Laya8PpmwKDYq8AkEx3m5P8Es8Fg8MpmbezHdiOAlvCXorQLgacep:neaaahp9op:bep9rgap:oeg8Kp9Abbbaladfgla8Kaaaapmlvorlvorlvorlvorp:oeg8Kp9Abbbaladfgla8KaaaapmwDqkwDqkwDqkwDqkp:oeg8Kp9Abbbaladfgla8KaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9Abbbaladfgla8Ka8La8MpmwDKYqk8AExm35Ps8E8Fgacep:neaaahp9op:bep9rgap:oeghp9Abbbaladfglahaaaapmlvorlvorlvorlvorp:oeghp9AbbbaladfglahaaaapmwDqkwDqkwDqkwDqkp:oeghp9AbbbaladfglahaaaapmxmPsxmPsxmPsxmPsp:oeg8Kp9AbbbaladfhlaoczfgoaC6mbxdkkaCTmbaXaEfhrcbhocbalcl4gl9Rc8FGhiavaEfpbdbhhinaravcj;cbfaofpblbg8Ka8Aaofpblbg8LpmbzeHdOiAlCvXoQrLg8MaKaofpblbg8NaYaofpblbgypmbzeHdOiAlCvXoQrLg8PpmbezHdiOAlvCXorQLgaaip:Reaaalp:Tep9qgaahp9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ma8PpmwDKYqk8AExm35Ps8E8Fgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ka8LpmwKDYq8AkEx3m5P8Es8Fg8Ka8NaypmwKDYq8AkEx3m5P8Es8Fg8LpmbezHdiOAlvCXorQLgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9Abbbaradfgraha8Ka8LpmwDKYqk8AExm35Ps8E8Fgaaip:Reaaalp:Tep9qgap9rghp9Abbbaradfgrahaaaapmlvorlvorlvorlvorp9rghp9AbbbaradfgrahaaaapmwDqkwDqkwDqkwDqkp9rghp9AbbbaradfgrahaaaapmxmPsxmPsxmPsxmPsp9rghp9AbbbaradfhraoczfgoaC6mbkkaEclfgEad6mbkdnaXavcjdf9hmbaAad2goTmbaOavcjdfao;8qbbkdnammbavaXaAcufad2fad;8qbbkaAaHfhHc9:hoaQhPaQmbxlkkaeTmbaDalfhrcbhocuhlinaralaD9RglfaD6mdasaeao9Raoasfae6Eaofgoae6mbkaial9RhPkcbc99axaP9RakSEhoxekc9:hokavcj;kbf8Kjjjjbaokwbz:bjjjbkpPesu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnalaeci9UgrcHf6mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecje;8kbav9cu83iUav9cu83i8Wav9cu83iyav9cu83iaav9cu83iKav9cu83izav9cu83iwav9cu83ibaialfc9WfhDaicefgiarfhqdndnaeci9pmbaqhexekcmcsawceSEhkcbhxcbhmaqhecbhlcbhoindndnaiRbbgrc;Ve0mbavc;abfaoarcu7gPcl4fcsGcitfgwydlhsawydbhzdndnarcsGgwak9pmbavalaPfcsGcdtfydbaxawEhraxawTgHfhxxekdnaeaD9nmbc9:hoxokdndnawcsSmbcehHamawcetfcWfhrxekaecefhrae8SbbgwcFeGhPdndnawcu9mmbarhexekaecvfheaPcFbGhPcrhwdninar8SbbgHcFbGawtaPVhPaHcu9kmearcefhrawcrfgwc8J9hmbxdkkarcefhekcehHaPce4cbaPceG9R7amfhrkarhmkavc;abfaocitfgwarBdbawasBdlavalcdtfarBdbavc;abfaocefcsGcitfgwazBdbawarBdlaocdfhoaHalfhldnadcd9hmbabar87elabas87edabaz87ebabcofhbxdkabarBdwabasBdlabazBdbabcxfhbxekdnarcpe0mbavalaDarcsGfRbbgwcl4gP9RcsGcdtfydbaxcefgsaPEhravalaw9RcsGcdtfydbasaPTgzfgsawcsGgPEhwaPThPdndnadcd9hmbabaw87elabar87edabax87ebcohHxekabawBdwabarBdlabaxBdbcxhHkavalcdtfaxBdbavc;abfaocitfgOarBdbaOaxBdlavalcefglcsGcdtfarBdbavc;abfaocefcsGcitfgOawBdbaOarBdlavalazfglcsGcdtfawBdbavc;abfaocdfcsGcitfgraxBdbarawBdlaocifhoabaHfhbalaPfhlasaPfhxxekdnaeaD9nmbc9:hoxlkaxcbaeRbbgwEgHarc;:eSgrfhsawcsGhOdndnawcl4gAmbascefhzxekashzavalaA9RcsGcdtfydbhskdndnaOmbazcefhxxekazhxavalaw9RcsGcdtfydbhzkdndnarTmbaecefhrxekaecdfhrae8SbegPcFeGhwdnaPcu9kmbaecofhHawcFbGhwcrhedninar8SbbgPcFbGaetawVhwaPcu9kmearcefhraecrfgec8J9hmbkaHhrxekarcefhrkawce4cbawceG9R7amfgmhHkdndnaAcsSmbarhwxekarcefhwar8SbbgecFeGhPdnaecu9kmbarcvfhsaPcFbGhPcrhedninaw8SbbgrcFbGaetaPVhParcu9kmeawcefhwaecrfgec8J9hmbkashwxekawcefhwkaPce4cbaPceG9R7amfgmhskdndnaOcsSmbawhexekawcefheaw8SbbgrcFeGhPdnarcu9kmbawcvfhzaPcFbGhPcrhrdninae8SbbgwcFbGartaPVhPawcu9kmeaecefhearcrfgrc8J9hmbkazhexekaecefhekaPce4cbaPceG9R7amfgmhzkdndnadcd9hmbabaz87elabas87edabaH87ebcohrxekabazBdwabasBdlabaHBdbcxhrkavc;abfaocitfgwasBdbawaHBdlavalcdtfaHBdbavc;abfaocefcsGcitfgwazBdbawasBdlavalcefglcsGcdtfasBdbavc;abfaocdfcsGcitfgwaHBdbawazBdlavalaATaAcsSVfglcsGcdtfazBdbalaOTaOcsSVfhlaocifhoabarfhbkaocsGhoalcsGhlaicefgiaq6mbkkcbc99aeaDSEhokavc;aef8Kjjjjbaok:clevu8Jjjjjbcz9Rhvdnalaecvf9pmbc9:skdnaiRbbc;:eGc;qeSmbcuskav9cb83iwaicefhoaialfc98fhrdnaeTmbdnadcdSmbcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcdtfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgiBdbalaiBdbawcefgwae9hmbxdkkcbhwindnaoar6mbc9:skaocefhlao8SbbgicFeGhddndnaicu9mmbalhoxekaocvfhoadcFbGhdcrhidninal8SbbgDcFbGaitadVhdaDcu9kmealcefhlaicrfgic8J9hmbxdkkalcefhokabawcetfadc8Etc8F91adcd47avcwfadceGcdtVglydbfgi87ebalaiBdbawcefgwae9hmbkkcbc99aoarSEk;Toio97eue97aec98Ghedndnadcl9hmbaeTmecbhdinababpbbbgicKp:RecKp:Sep;6eglaicwp:RecKp:Sep;6ealp;Geaiczp:RecKp:Sep;6egvp;Gep;Kep;Legopxbbbbbbbbbbbbbbbbp:2egralpxbbbjbbbjbbbjbbbjgwp9op9rp;Keglpxbb;:9cbb;:9cbb;:9cbb;:9calalp;Meaoaop;Meavaravawp9op9rp;Keglalp;Mep;Kep;Kep;Jep;Negvp;Mepxbbn0bbn0bbn0bbn0grp;KepxFbbbFbbbFbbbFbbbp9oaipxbbbFbbbFbbbFbbbFp9op9qalavp;Mearp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaoavp;Mearp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpkbbabczfhbadclfgdae6mbxdkkaeTmbcbhdinabczfgDaDpbbbgipxbbbbbbFFbbbbbbFFgwp9oabpbbbgoaipmbediwDqkzHOAKY8AEgvczp:Reczp:Sep;6eglaoaipmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eavczp:Sep;6egvp;Gealp;Gep;Kep;Legipxbbbbbbbbbbbbbbbbp:2egralpxbbbjbbbjbbbjbbbjgqp9op9rp;Keglpxb;:FSb;:FSb;:FSb;:FSalalp;Meaiaip;Meavaravaqp9op9rp;Keglalp;Mep;Kep;Kep;Jep;Negvp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbp9oaiavp;Mearp;Keczp:Rep9qgialavp;Mearp;KepxFFbbFFbbFFbbFFbbp9oglpmwDKYqk8AExm35Ps8E8Fp9qpkbbabaoawp9oaialpmbezHdiOAlvCXorQLp9qpkbbabcafhbadclfgdae6mbkkk;2ileue97euo97dnaec98GgiTmbcbheinabcKfpx:ji:1S:ji:1S:ji:1S:ji:1SabpbbbglabczfgvpbbbgopmlvorxmPsCXQL358E8Fgrczp:Segwpxibbbibbbibbbibbbp9qp;6egDp;NegqaDaDp;MegDaDp;KealaopmbediwDqkzHOAKY8AEgDczp:Reczp:Sep;6eglalp;MeaDczp:Sep;6egoaop;Mearczp:Reczp:Sep;6egrarp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jep;Mepxbbn0bbn0bbn0bbn0gDp;KepxFFbbFFbbFFbbFFbbgkp9oaqaop;MeaDp;Keczp:Rep9qgoaqalp;MeaDp;Keakp9oaqarp;MeaDp;Keczp:Rep9qgDpmwDKYqk8AExm35Ps8E8Fglp5eawclp:RegqpEi:T:j83ibavalp5baqpEd:T:j83ibabcwfaoaDpmbezHdiOAlvCXorQLgDp5eaqpEe:T:j83ibabaDp5baqpEb:T:j83ibabcafhbaeclfgeai6mbkkkuee97dnadcd4ae2c98GgeTmbcbhdinababpbbbgicwp:Recwp:Sep;6eaicep:SepxbbjFbbjFbbjFbbjFp9opxbbjZbbjZbbjZbbjZp:Uep;Mepkbbabczfhbadclfgdae6mbkkk:Sodw97euaec98Ghedndnadcl9hmbaeTmecbhdinabpxbbuJbbuJbbuJbbuJabpbbbgicKp:TeglaicYp:Tep9qgvcdp:Teavp9qgvclp:Teavp9qgop;6ep;Negvaicwp:RecKp:SegraipxFbbbFbbbFbbbFbbbgwp9ogDp:Uep;6ep;Mepxbbn0bbn0bbn0bbn0gqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9oavaDarp:Xeaiczp:RecKp:Segip:Uep;6ep;Meaqp;Keawp9op9qavaDaraip:Uep:Xep;6ep;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qavaoalcep:Rep9oalpxebbbebbbebbbebbbp9op9qp;6ep;Meaqp;KecKp:Rep9qpkbbabczfhbadclfgdae6mbxdkkaeTmbcbhdinabczfgkpxbFu9hbFu9hbFu9hbFu9habpbbbglakpbbbgrpmlvorxmPsCXQL358E8Fgvczp:TegqavcHp:Tep9qgicdp:Teaip9qgiclp:Teaip9qgicwp:Teaip9qgop;6ep;NegialarpmbediwDqkzHOAKY8AEgDpxFFbbFFbbFFbbFFbbglp9ograDczp:Segwp:Ueavczp:Reczp:SegDp:Xep;6ep;Mepxbbn0bbn0bbn0bbn0gvp;Kealp9oaiarawaDp:Uep:Xep;6ep;Meavp;Keczp:Rep9qgwaiaoaqcep:Rep9oaqpxebbbebbbebbbebbbp9op9qp;6ep;Meavp;Keczp:ReaiaDarp:Uep;6ep;Meavp;Kealp9op9qgipmwDKYqk8AExm35Ps8E8FpkbbabawaipmbezHdiOAlvCXorQLpkbbabcafhbadclfgdae6mbkkk9teiucbcbydj:G:cjbgeabcifc98GfgbBdj:G:cjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikkxebcj:Gdklz:zbb",t=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,3,2,0,0,5,3,1,0,1,12,1,0,10,22,2,12,0,65,0,65,0,65,0,252,10,0,0,11,7,0,65,0,253,15,26,11]),i=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var n=WebAssembly.validate(t)?o(e):o(s),r,a=WebAssembly.instantiate(n,{}).then(function(m){r=m.instance,r.exports.__wasm_call_ctors()});function o(m){for(var y=new Uint8Array(m.length),M=0;M<m.length;++M){var x=m.charCodeAt(M);y[M]=x>96?x-97:x>64?x-39:x+4}for(var E=0,M=0;M<m.length;++M)y[E++]=y[M]<60?i[y[M]]:(y[M]-60)*64+y[++M];return y.buffer.slice(0,E)}function l(m,y,M,x,E,T,b){var A=m.exports.sbrk,G=x+3&-4,C=A(G*E),P=A(T.length),K=new Uint8Array(m.exports.memory.buffer);K.set(T,P);var U=y(C,x,E,P,T.length);if(U==0&&b&&b(C,G,E),M.set(K.subarray(C,C+x*E)),A(C-A(0)),U!=0)throw new Error("Malformed buffer data: "+U)}var c={NONE:"",OCTAHEDRAL:"meshopt_decodeFilterOct",QUATERNION:"meshopt_decodeFilterQuat",EXPONENTIAL:"meshopt_decodeFilterExp",COLOR:"meshopt_decodeFilterColor"},h={ATTRIBUTES:"meshopt_decodeVertexBuffer",TRIANGLES:"meshopt_decodeIndexBuffer",INDICES:"meshopt_decodeIndexSequence"},u=[],d=0;function f(m){var y={object:new Worker(m),pending:0,requests:{}};return y.object.onmessage=function(M){var x=M.data;y.pending-=x.count,y.requests[x.id][x.action](x.value),delete y.requests[x.id]},y}function p(m){for(var y="self.ready = WebAssembly.instantiate(new Uint8Array(["+new Uint8Array(n)+"]), {}).then(function(result) { result.instance.exports.__wasm_call_ctors(); return result.instance; });self.onmessage = "+g.name+";"+l.toString()+g.toString(),M=new Blob([y],{type:"text/javascript"}),x=URL.createObjectURL(M),E=u.length;E<m;++E)u[E]=f(x);for(var E=m;E<u.length;++E)u[E].object.postMessage({});u.length=m,URL.revokeObjectURL(x)}function _(m,y,M,x,E){for(var T=u[0],b=1;b<u.length;++b)u[b].pending<T.pending&&(T=u[b]);return new Promise(function(A,G){var C=new Uint8Array(M),P=++d;T.pending+=m,T.requests[P]={resolve:A,reject:G},T.object.postMessage({id:P,count:m,size:y,source:C,mode:x,filter:E},[C.buffer])})}function g(m){var y=m.data;self.ready.then(function(M){if(!y.id)return self.close();try{var x=new Uint8Array(y.count*y.size);l(M,M.exports[y.mode],x,y.count,y.size,y.source,M.exports[y.filter]),self.postMessage({id:y.id,count:y.count,action:"resolve",value:x},[x.buffer])}catch(E){self.postMessage({id:y.id,count:y.count,action:"reject",value:E})}})}return{ready:a,supported:!0,useWorkers:function(m){p(m)},decodeVertexBuffer:function(m,y,M,x,E){l(r,r.exports.meshopt_decodeVertexBuffer,m,y,M,x,r.exports[c[E]])},decodeIndexBuffer:function(m,y,M,x){l(r,r.exports.meshopt_decodeIndexBuffer,m,y,M,x)},decodeIndexSequence:function(m,y,M,x){l(r,r.exports.meshopt_decodeIndexSequence,m,y,M,x)},decodeGltfBuffer:function(m,y,M,x,E,T){l(r,r.exports[h[E]],m,y,M,x,r.exports[c[T]])},decodeGltfBufferAsync:function(m,y,M,x,E){return u.length>0?_(m,y,M,h[x],c[E]):a.then(function(){var T=new Uint8Array(m*y);return l(r,r.exports[h[x]],T,m,y,M,r.exports[c[E]]),T})}}})();var hM={s:s=>s*s*(3-2*s),i:s=>s*s*s,o:s=>1-(1-s)**3,l:s=>s,h:()=>0};function Wm(s,e){if(e<=s[0][0])return s[0][1];for(let t=1;t<s.length;t++)if(e<s[t][0]){let[i,n]=s[t-1],[r,a,o="s"]=s[t],l=hM[o]((e-i)/(r-i));return Array.isArray(n)?n.map((c,h)=>c+(a[h]-c)*l):n+(a-n)*l}return s[s.length-1][1]}var qm={bruno:{hit:[[.42,1],[1.08,1.5],[1.5,.6]],p:[[0,[1.95,-.12,-2.75]],[.12,[1.8,-.24,-2.85]],[.42,[.06,-.14,-1.5],"i"],[.54,[0,-.06,-1.7],"o"],[.88,[-.03,.02,-1.86]],[1.08,[0,-.16,-1.44],"i"],[1.24,[0,-.1,-1.54],"o"],[1.5,[0,-.14,-1.42],"i"],[2.1,[0,-.12,-1.4]]],r:[[0,[0,-.85,.05]],[.12,[0,-.8,.12]],[.42,[0,0,-.05],"i"],[.88,[0,.12,.05]],[1.08,[0,0,-.04],"i"],[2.1,[0,0,.05]]],b:[[0,[.3,0,0]],[.12,[.52,0,0]],[.42,[.46,0,0]],[.54,[.1,0,0],"o"],[.88,[-.16,.1,0]],[1.08,[.4,0,0],"i"],[1.24,[.24,0,0],"o"],[1.5,[.36,0,0],"i"],[2.1,[.3,0,0]]],h:[[0,[.35,0,.1]],[.3,[.62,0,0]],[.42,[.5,0,0]],[.5,[-.5,0,.12],"o"],[.88,[-.42,-.1,-.12]],[1.08,[.2,0,0],"i"],[1.24,[-.22,.1,.18],"o"],[1.5,[.06,0,-.12],"i"],[1.8,[-.18,0,.22]],[2.1,[-.05,0,-.1]]],n:[[0,0],[.5,0],[.88,.05],[2.1,.06]],j:[[0,.1],[.45,.12],[.62,.95,"o"],[1,.98],[1.08,.2,"i"],[1.26,.85,"o"],[1.5,.14,"i"],[1.68,.9,"o"],[1.8,.16,"i"],[2.1,.7]],L:[[0,[.3,0,.15,-.5]],[.12,[.9,0,.3,-.7]],[.42,[-1.2,0,.35,-.6],"i"],[.88,[-2.75,.1,.5,-.5]],[1.08,[-1.45,0,.06,-.12],"i"],[2.1,[-1.5,0,.02,-.35]]],R:[[0,[-.6,0,-.15,-.9]],[.12,[.7,0,-.3,-.6]],[.42,[-1,0,-.35,-.8],"i"],[.94,[-2.6,-.1,-.55,-.4]],[1.1,[-1.5,0,-.06,-.1],"i"],[2.1,[-1.42,0,-.02,-.4]]],c:[[0,[0,0,0,0]],[.42,[0,0,0,0]],[.6,[.1,.05,.12,.04],"o"],[1.04,[.02,0,.04,.02]],[1.4,[.42,-.22,.2,.1],"o"],[2.1,[.52,-.3,.26,.16]]]},tima:{hit:[[.18,.5],[.44,.6],[1.28,1.4],[1.62,.7]],p:[[0,[.2,-1.3,-1.05]],[.18,[.18,-1.24,-1.05]],[.44,[.02,-1.16,-1.1]],[.8,[.03,-.3,-1.5]],[1.14,[0,-.2,-1.74]],[1.28,[0,-.16,-1.34],"i"],[1.42,[0,-.14,-1.46],"o"],[1.62,[0,-.17,-1.28],"i"],[2.1,[0,-.15,-1.26]]],r:[[0,[0,.25,.12]],[.44,[0,.1,.02]],[.62,[0,-.12,-.1]],[.8,[0,.08,.05]],[1.28,[0,0,0],"i"],[2.1,[0,0,.06]]],b:[[0,[-.12,0,0]],[.44,[-.06,0,0]],[.8,[.2,0,.06]],[1.14,[-.08,0,0]],[1.28,[.34,0,0],"i"],[2.1,[.28,0,0]]],h:[[0,[.4,0,1.7]],[.8,[.25,.15,1.75]],[.84,[.2,0,1.1],"o"],[.9,[.22,.1,1.35]],[.95,[.1,-.1,.55],"o"],[1.02,[.12,0,.8]],[1.07,[-.1,0,-.12],"o"],[1.14,[-.32,0,0]],[1.28,[.04,0,0],"i"],[1.42,[-.2,.15,-.3],"o"],[1.62,[0,0,.18],"i"],[2.1,[-.05,0,-.35]]],n:[[0,0],[.8,.04],[1.07,.16,"o"],[1.28,.1],[2.1,.12]],j:[[0,.25],[.8,.3],[1.07,.2],[1.2,1,"o"],[1.29,.2,"i"],[1.46,.95,"o"],[1.62,.15,"i"],[1.8,.9,"o"],[2.1,.8]],L:[[0,[-3.05,0,.25,-.1]],[.09,[-3.2,0,.3,-.5]],[.18,[-2.55,0,.12,-.35],"i"],[.44,[-2.35,0,.12,-.5]],[.8,[-1.1,0,.3,-.9]],[1.14,[-.75,0,.5,-1.3]],[1.28,[-1.5,0,-.04,-.15],"i"],[2.1,[-1.55,0,-.08,-.3]]],R:[[0,[-3,0,0,0]],[.3,[-3.25,0,-.35,-.6]],[.44,[-2.35,0,-.14,-.4],"i"],[.8,[-1,0,-.32,-1]],[1.14,[-.6,0,-.5,-1.4]],[1.3,[-1.48,0,.04,-.1],"i"],[2.1,[-1.5,0,.08,-.35]]],c:[[0,[0,0,-.1,0]],[.8,[0,0,0,0]],[1.26,[0,0,0,0]],[1.5,[-.2,.02,.04,.08],"o"],[1.7,[-.38,0,.06,.12],"o"],[2.1,[-.55,-.04,.05,.18]]]},otto:{hit:[[.66,1],[1.3,1.2],[1.52,.9],[1.74,1.1]],p:[[0,[.05,5.1,-1.5]],[.2,[.05,3.8,-1.45],"i"],[.28,[.02,3.92,-1.45],"o"],[.52,[-.03,3.86,-1.45]],[.66,[0,2.98,-1.4],"i"],[.78,[0,3.18,-1.42],"o"],[.92,[0,3.04,-1.42]],[1.2,[0,3.1,-1.6]],[1.3,[0,3.06,-1.2],"i"],[1.42,[0,3.1,-1.45],"o"],[1.52,[0,3.06,-1.18],"i"],[1.64,[0,3.1,-1.45],"o"],[1.74,[0,3.04,-1.12],"i"],[2.1,[0,3,-1.08]]],r:[[0,[0,0,3.05]],[.52,[0,.15,3.24]],[.66,[-.1,0,3.14],"i"],[.8,[-.16,0,3.05]],[1,[-.06,0,3.2]],[1.2,[-.12,0,3.14]],[2.1,[-.05,0,3.08]]],b:[[0,[0,0,0]],[1.2,[-.1,0,0]],[1.3,[.16,0,0],"i"],[1.42,[0,0,0],"o"],[1.52,[.16,0,0],"i"],[1.64,[0,0,0],"o"],[1.74,[.2,0,0],"i"],[2.1,[.2,0,0]]],h:[[0,[.1,0,0]],[.8,[.12,0,0]],[.86,[.1,1.1,.1],"o"],[.92,[.1,1,.1]],[1,[.1,3.3,-.1],"o"],[1.05,[.1,3.2,-.1]],[1.14,[.05,6.28,0],"o"],[1.2,[-.35,6.28,0]],[1.3,[.25,6.28,0],"i"],[1.42,[-.3,6.28,.2],"o"],[1.52,[.25,6.28,0],"i"],[1.64,[-.32,6.28,-.25],"o"],[1.74,[.28,6.28,0],"i"],[2.1,[.1,6.28,.3]]],n:[[0,0],[.66,.05],[2.1,.08]],j:[[0,.1],[.66,.1],[.78,.7,"o"],[1.2,.95],[1.3,.1,"i"],[1.42,.8,"o"],[1.52,.1,"i"],[1.64,.85,"o"],[1.74,.1,"i"],[2.1,.9]],L:[[0,[-3,0,.1,0]],[.2,[-3.1,0,.12,-.1]],[.3,[-2.7,0,.25,-.6]],[.66,[-2.9,0,.3,-.1],"i"],[.95,[-2,0,.7,-.5]],[1.2,[-1.4,0,.75,-.9]],[1.3,[-1.62,0,.12,-.2],"i"],[2.1,[-1.6,0,.05,-.35]]],R:[[0,[-2.9,0,-.1,-.2]],[.22,[-3.1,0,-.16,0]],[.4,[-2.6,0,-.2,-.8]],[.66,[-3,0,-.3,-.1],"i"],[.98,[-1.9,0,-.7,-.6]],[1.2,[-1.3,0,-.75,-1]],[1.32,[-1.6,0,-.1,-.2],"i"],[2.1,[-1.65,0,-.05,-.3]]],c:[[0,[0,0,.1,0]],[.66,[0,0,.02,0]],[1.28,[0,0,0,.04]],[1.74,[.08,-.04,.02,.1]],[2.1,[.14,-.1,-.04,.16]]]},tiko:{hit:[[.52,.5],[.94,1.6],[1.76,1]],p:[[0,[-2.7,0,-3.3]],[.34,[-.35,-.08,-2.15],"l"],[.52,[.62,-.2,-1.84],"o"],[.76,[.56,-.34,-1.95]],[.94,[0,-.1,-1.36],"i"],[1.5,[0,-.1,-1.4]],[1.62,[0,-.06,-1.52]],[1.8,[0,-.1,-.98],"i"],[2.1,[0,-.1,-.9]]],r:[[0,[0,.9,.1]],[.34,[0,.65,.2]],[.52,[0,.2,-.38],"o"],[.76,[.12,-.3,-.12]],[.94,[0,0,0],"i"],[2.1,[0,0,0]]],b:[[0,[.3,0,0]],[.52,[.1,.35,0]],[.76,[.34,.1,0]],[.94,[.32,0,0],"i"],[1.62,[.1,0,0]],[1.8,[.34,0,0],"i"],[2.1,[.34,0,0]]],h:[[0,[.1,0,0]],[.52,[.15,.7,.1]],[.66,[.2,-.45,.35]],[.76,[.05,-.2,.3]],[.88,[-.42,0,.1],"o"],[.94,[-.05,0,0],"i"],[1.5,[-.1,0,0]],[1.66,[-.45,0,0],"o"],[1.8,[-.2,0,0],"i"],[2.1,[-.2,0,0]]],n:[[0,0],[2.1,.04]],j:[[0,.3],[.52,.45],[.76,.2],[.89,1.12,"o"],[.95,.3,"i"],[1.5,.36],[1.68,1.15,"o"],[2.1,1.15]],L:[[0,[-.9,0,.1,-.9]],[.34,[.4,0,.2,-.9]],[.52,[-1.3,0,.9,-.3],"o"],[.76,[.3,0,.5,-.9]],[.94,[-1.5,0,.02,-.15],"i"],[2.1,[-1.5,0,-.06,-.3]]],R:[[0,[.5,0,-.1,-.9]],[.34,[-.9,0,-.2,-.9]],[.52,[-.7,0,-1.1,-.2],"o"],[.76,[.4,0,-.4,-1]],[.96,[-1.45,0,-.02,-.1],"i"],[2.1,[-1.5,0,.06,-.3]]],c:[[0,[0,0,0,0]],[.94,[0,0,0,0]],[1.1,[0,-.03,.05,.06],"o"],[1.62,[0,0,0,.04]],[1.8,[0,0,.05,.2],"i"],[2.1,[0,0,.05,.24]]]}},yd={bruno:{bob:.055,sway:.07,limp:.1,twist:.13,arm:.3,step:4.2},tima:{bob:.05,sway:.05,limp:.55,twist:.2,arm:.42,step:4.8},otto:{bob:.035,sway:.09,limp:.2,twist:.08,arm:.12,step:5.6},tiko:{bob:.06,sway:.04,limp:.35,twist:.22,arm:.5,step:4.6}};var Rc=class extends Jn{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;let e=new ts;e.deleteAttribute("uv");let t=new yi({side:Qt}),i=new yi,n=new $i(16777215,900,28,2);n.position.set(.418,16.199,.3),this.add(n);let r=new ct(e,t);r.position.set(-.757,13.219,.717),r.scale.set(31.713,28.305,28.591),this.add(r);let a=new En(e,i,6),o=new At;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);let l=new ct(e,Or(50));l.position.set(-16.116,14.37,8.208),l.scale.set(.1,2.428,2.739),this.add(l);let c=new ct(e,Or(50));c.position.set(-16.109,18.021,-8.207),c.scale.set(.1,2.425,2.751),this.add(c);let h=new ct(e,Or(17));h.position.set(14.904,12.198,-1.832),h.scale.set(.15,4.265,6.331),this.add(h);let u=new ct(e,Or(43));u.position.set(-.462,8.89,14.52),u.scale.set(4.38,5.441,.088),this.add(u);let d=new ct(e,Or(20));d.position.set(3.235,11.486,-12.541),d.scale.set(2.5,2,.1),this.add(d);let f=new ct(e,Or(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){super.dispose();let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function Or(s){return new La({color:0,emissive:16777215,emissiveIntensity:s})}var as=kn.degToRad,Md=kn.lerp,hi=kn.clamp,jt=(s,e,t,i)=>Md(s,e,1-Math.exp(-t*i)),uM={y:0,lon:75,lat:[-62,26]},dM={office:{h:1.5,lon:105,lat:[-50,46],fov:60,pitch:-3,amb:["#5a5264",.5],key:[[0,2.5,-1.2],"#ffc58a",9],rim:[[0,2.2,1],"#6f86c8",3]},stage:{h:2.35,fov:52,pitch:-12,amb:["#4a3c66",.7],key:[[.4,3.4,-1.9],"#ffb877",30],rim:[[-2.6,3.2,-5],"#8a5cff",34]},dining:{h:2.5,fov:54,pitch:-17,amb:["#3c4468",.7],key:[[-.6,2.7,-2.4],"#ffb56a",16],rim:[[1.5,2.5,-6.5],"#7a8dff",22]},reef:{h:2.35,fov:52,pitch:-13,amb:["#23465e",.8],key:[[.3,2.9,-1.4],"#6fd2ff",20],rim:[[-1.6,2.2,-4.2],"#2f8bff",14]},hallL:{h:2.35,y:1,fov:52,pitch:-15,amb:["#3c4a52",.5],key:[[0,2.6,-4.6],"#c9e6d8",17],rim:[[0,2.3,-8],"#24ff70",16]},cornerL:{h:2.2,fov:58,pitch:-17,amb:["#443c34",.6],key:[[.1,2,-2],"#ffc07a",9],rim:[[-1,2.4,-4],"#6a86c8",8]},hallR:{h:2.35,y:1,fov:52,pitch:-14,amb:["#3a2a66",.9],key:[[1.1,1.5,-2.4],"#ff5a3a",9],rim:[[-1.1,1.6,-5.4],"#4a8aff",22]},kitchen:{h:2.35,fov:54,pitch:-15,amb:["#3c4c50",.7],key:[[.6,2.8,-2.4],"#cfeae2",15],rim:[[-1.5,1.3,-4.4],"#ff5a14",26]}},eo={stage:{bruno:[0,-3.75,0,"show",.45],tima:[-1.45,-3.7,.25,"show",.45],otto:[1.32,-3.45,-.25,"show",.45]},dining:{bruno:[.1,-2.7,0,"loom"],tima:[-1.05,-3.5,.3,"tilt"],otto:[1.35,-4.3,-.3,"reach"]},kitchen:{bruno:[-1.5,-3.75,.3,"loom"],otto:[1.45,-4.35,-.35,"tilt"],tima:[.9,-3.9,-.2,"tilt"]},hallL:{tima:[.35,-3.7,-.1,"tilt"],bruno:[-.45,-5.2,.1,"loom"],otto:[.6,-6.2,-.1,"reach"]},cornerL:{tima:[.3,-1.95,-.15,"reach"],bruno:[-.5,-2.6,.2,"loom"],otto:[.7,-2.9,-.2,"tilt"]},hallR:{bruno:[.25,-3.1,-.05,"loom"],otto:[-.5,-4.2,.15,"reach"],tima:[.4,-5.3,-.1,"tilt"]},reef:{tima:[-1.55,-2.7,.4,"tilt"],otto:[1.3,-2.6,-.4,"reach"],bruno:[.9,-2.4,-.3,"loom"]}},jm=[[0,-5.05,0,"show",.3],[.18,-4.12,.12,"tilt",.3],[.05,-2.75,-.05,"reach",0]],Xm={hall:{tima:[-.62,-3.3,.12,"loom"],bruno:[.05,-5,0,"loom"],otto:[.72,-3.7,-.12,"loom"]},dining:{tima:[-1.35,-3.5,.3,"loom"],bruno:[.05,-3.9,0,"loom"],otto:[1.45,-3.7,-.3,"loom"]},kitchen:{bruno:[-1.5,-3.75,.3,"loom"],tima:[.1,-4.4,0,"loom"],otto:[1.5,-3.9,-.35,"loom"]},cornerL:{tima:[-.85,-2.5,.25,"loom"],bruno:[.02,-3,0,"loom"],otto:[.92,-2.5,-.25,"loom"]}},Cc={L:[-3.02,-2.42,.9,"door"],R:[3.02,-2.42,-.9,"door"]},fM={show:{lean:0,head:[0,0,0],jaw:.05,armL:[-.12,0,.06],armR:[-.12,0,-.06],foreL:[-.35,0,0],foreR:[-.35,0,0]},loom:{lean:.09,head:[.16,0,.05],jaw:.16,armL:[.06,0,.12],armR:[.02,0,-.14],foreL:[-.15,0,0],foreR:[-.2,0,0]},tilt:{lean:.03,head:[.05,0,.36],jaw:.24,armL:[.1,0,.05],armR:[-.3,0,-.05],foreL:[-.1,0,0],foreR:[-.8,0,0]},reach:{lean:.12,head:[.02,0,-.18],jaw:.38,armL:[-1.15,0,.1],armR:[-.15,0,-.1],foreL:[-.45,0,0],foreR:[-.2,0,0]},door:{lean:.1,head:[.08,0,.12],jaw:.3,armL:[-.2,0,.08],armR:[-.35,0,-.08],foreL:[-.5,0,0],foreR:[-.6,0,0]},lunge:{lean:.32,head:[-.12,0,0],jaw:.72,armL:[-1.75,.1,.45],armR:[-1.75,-.1,-.45],foreL:[-.5,0,0],foreR:[-.5,0,0]}},Sd=2,pM={bruno:["#ff5a14",.33],tima:["#ffcf1f",.32],otto:["#9ff2ff",.36],tiko:["#ff2020",.34]},mM="varying vec3 vP; void main(){ vec4 w = modelMatrix*vec4(position,1.); vP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }",gM=`
precision highp float; varying vec3 vP;
uniform sampler2D tA; uniform vec3 uC; uniform vec4 uR; uniform vec3 uK; uniform float uShift; uniform float uGlow; uniform vec3 uLamp;
#ifdef OFFICE
uniform sampler2D tL; uniform sampler2D tR; uniform sampler2D tD; uniform float kL; uniform float kR; uniform float uDoor; uniform vec2 uShut;
#endif
void main(){
  vec3 d = vP - uC; d.y += uShift; float r = length(d);
  vec2 uv = vec2((atan(d.x,-d.z)-uR.x)/uR.y, (asin(clamp(d.y/r,-1.,1.))-uR.z)/uR.w);
  if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.) { gl_FragColor=vec4(0.,0.,0.,1.); return; }
  #ifdef OFFICE
    vec3 c;
    if(uDoor>.5) c = texture2D(tD,uv).rgb*uK*1.6;
    else { // con la puerta cerrada, la luz del pasillo solo entra por la mirilla
      float sL = vP.x<-2.3 ? 1. : 1.-.92*uShut.x, sR = vP.x>2.3 ? 1. : 1.-.92*uShut.y;
      c = texture2D(tA,uv).rgb*uK + texture2D(tL,uv).rgb*kL*sL + texture2D(tR,uv).rgb*kR*sR;
    }
  #else
    vec3 c = texture2D(tA,uv).rgb*uK;
  #endif
  c += c*c*uGlow; // las luces fuertes vuelven a brillar por encima de 1
  gl_FragColor = vec4(c,1.);
}`,bM=`
precision highp float; varying vec2 vUv; uniform sampler2D tS; uniform sampler2D tB; uniform float uT,uCam,uStat,uVig,uAb,uFlash,uFade,uExp,uGrain,uBloom; uniform vec2 uRes; uniform vec3 uTint; uniform sampler2D tBl; uniform float uBl,uBt; uniform vec4 uBf;
float h(vec2 p){ p=fract(p*vec2(443.897,441.423)); p+=dot(p,p.yx+19.19); return fract((p.x+p.y)*p.x); }
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){
  vec4 bl=texture2D(tBl,(vUv-.5)*uBf.xy+.5+uBf.zw); float bm=uBl*smoothstep(.12,.75,bl.r)*smoothstep(bl.g,bl.g+.05,uBt); vec2 bn=vec2(dFdx(bl.b),dFdy(bl.b));
  vec2 uv=vUv+bn*bm*.12, q=uv-.5; float r2=dot(q,q);
  uv = .5+q*(1.+uCam*(.10*r2+.10*r2*r2)-uCam*.035);
  float tear = step(.985-uStat*.25,h(vec2(floor(uv.y*38.),floor(uT*17.))))*(uStat*.09+uCam*.0025);
  uv.x += (h(vec2(floor(uv.y*90.),floor(uT*24.)))-.5)*tear*2. + uStat*.012*sin(uv.y*9.+uT*31.);
  float a = uAb*(.0012+.006*r2);
  vec3 c = vec3(texture2D(tS,uv+vec2(a,0.)).r, texture2D(tS,uv).g, texture2D(tS,uv-vec2(a,0.)).b);
  c += texture2D(tB,uv).rgb*uBloom;
  c = aces(c*uExp);
  c = pow(c,vec3(1./2.2));
  if(uCam>.01){
    float l=dot(c,vec3(.3,.59,.11)); c = mix(c, mix(vec3(l),c,.52)*uTint, uCam);
    c *= 1.-uCam*(.10+.06*sin(uv.y*uRes.y*1.6)); c += uCam*.028*smoothstep(.94,1.,sin(uv.y*3.2-uT*.9));
    vec2 e=smoothstep(vec2(0.),vec2(.012),uv)*smoothstep(vec2(0.),vec2(.012),1.-uv); c*=mix(1.,e.x*e.y,uCam);
  }
  float n=h(uv*uRes*.5+fract(uT)*91.7); c += (n-.5)*(uGrain+uCam*.05);
  c = mix(c, vec3(h(floor(uv*uRes*.4)+fract(uT*1.3)*57.))*(.25+.55*h(vec2(floor(uv.y*60.),floor(uT*30.)))), clamp(uStat,0.,1.)*.86);
  c *= 1.-uVig*smoothstep(.12,.72,r2*1.55);
  c = mix(c, vec3(.75,.02,.01)*(c.r+.25), uFlash);
  if(bm>.003) c = mix(c, c*mix(vec3(.85,.10,.07),vec3(.35,.01,.01),bl.b)+mix(vec3(.10,.002,.001),vec3(.035,.0,.0),bl.b)+vec3(.5,.35,.33)*pow(clamp(.5+bn.y*9.,0.,1.),14.)*.5, clamp(bm*1.15,0.,.96)); // sangre en la lente: ti\xF1e, dobla la imagen y brilla
  gl_FragColor=vec4(c*uFade,1.);
}`,vM=`precision highp float; varying vec2 vUv; uniform sampler2D tS; uniform vec2 uD; uniform float uTh;
void main(){ vec3 c=vec3(0.); float w=0.; for(int i=-4;i<=4;i++){ float k=exp(-float(i*i)/9.); vec3 s=min(texture2D(tS,vUv+uD*float(i)).rgb,vec3(6.)); if(uTh>0.){ float l=max(s.r,max(s.g,s.b)); s*=smoothstep(uTh*.6,uTh*1.7,l);} c+=s*k; w+=k;} gl_FragColor=vec4(c/w,1.); }`,Km="varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }";function xM(s,e){let t=document.createElement("canvas");t.width=t.height=256;let i=t.getContext("2d",{willReadFrequently:!0}),n=r=>{if(i.fillStyle=r?"#000":"#2a1f18",i.fillRect(0,0,256,256),!r){i.globalAlpha=.6;for(let c=0;c<34;c++){let h=Math.random()*6.28;i.strokeStyle="#8d1f14",i.lineWidth=.8+Math.random()*1.6,i.beginPath(),i.moveTo(128+126*Math.cos(h),128+126*Math.sin(h)),i.quadraticCurveTo(128+95*Math.cos(h+.15),128+95*Math.sin(h+.15),128+78*Math.cos(h-.05),128+78*Math.sin(h-.05)),i.stroke()}i.globalAlpha=1}let a=128*e,o=i.createRadialGradient(128,128,a*.2,128,128,a);o.addColorStop(0,r?"#ffffff":s),o.addColorStop(.45,s),o.addColorStop(.92,r?"#000":"#120a06"),i.fillStyle=o,i.beginPath(),i.arc(128,128,a,0,7),i.fill(),i.strokeStyle="rgba(0,0,0,.45)",i.lineWidth=1.5;for(let c=0;c<40;c++){let h=c/40*6.283;i.beginPath(),i.moveTo(128+a*.42*Math.cos(h),128+a*.42*Math.sin(h)),i.lineTo(128+a*.95*Math.cos(h),128+a*.95*Math.sin(h)),i.stroke()}i.fillStyle="#000",i.beginPath(),i.arc(128,128,a*.4,0,7),i.fill();let l=new kt(i.getImageData(0,0,256,256));return l.colorSpace=Tt,l.needsUpdate=!0,l};return[n(!1),n(!0)]}var _M=`
float dh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float dn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(dh(i),dh(i+vec3(1,0,0)),f.x),mix(dh(i+vec3(0,1,0)),dh(i+vec3(1,1,0)),f.x),f.y),mix(mix(dh(i+vec3(0,0,1)),dh(i+vec3(1,0,1)),f.x),mix(dh(i+vec3(0,1,1)),dh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float wet=0.,torn=0.,edge=0.;
void decay(inout vec3 c){
  float g=uG,a=dn(vR*5.)*.55+dn(vR*13.)*.3+dn(vR*37.)*.15,l=dot(c,vec3(.3,.59,.11));
  c=mix(c,vec3(l)*vec3(1.02,.93,.78),.3*g);                                 // color comido por los a\xF1os
  c*=mix(1.,.34+.8*smoothstep(.3,.6,a),.85*g);                                // ro\xF1a
  float e=min(length((vR-uE[0])*vec3(1.,.8,1.)),length((vR-uE[1])*vec3(1.,.8,1.)));
  c*=mix(1.,smoothstep(uR*.95,uR*2.0,e+(a-.5)*.05),.92*g);                    // cuencas hundidas
  float dx=min(abs(vR.x-uE[0].x),abs(vR.x-uE[1].x)),y=uE[0].y-vR.y,st=dn(vec3(vR.x*46.,vR.y*2.2,vR.z*9.));
  float tear=smoothstep(uR*.75,uR*.1,dx+(st-.5)*.05)*smoothstep(-.02,.03,y)*smoothstep(.55,.08,y)*step(uE[0].z-.42,vR.z)*smoothstep(.25,.5,st);
  float drip=smoothstep(.66,.74,dn(vec3(vR.x*30.,vR.y*1.6,vR.z*30.)))*smoothstep(.36,.6,dn(vR*3.+4.));
  float mouth=uJ*smoothstep(.42,.6,dn(vR*vec3(18.,6.,18.)));
  // roturas de la funda: asoma el armaz\xF3n de metal, con el borde deshilachado
  float q=dn(vR*7.3+2.7)*.72+dn(vR*31.)*.28, th=.735-.05*g; torn=smoothstep(th,th+.012,q)*step(uR*2.6,e)*(1.-uJ)*step(.02,g); edge=smoothstep(th-.045,th,q)*(1.-torn)*step(uR*2.6,e)*(1.-uJ);
  c=mix(c,c*1.5+.035,edge*g*.8);
  float rib=.5+.5*sin(vR.y*230.+dn(vR*20.)*3.),cab=smoothstep(.35,.5,abs(fract(vR.x*19.+vR.y*4.)-.5)*2.)*smoothstep(.2,.5,dn(vR*40.));
  c=mix(c,mix(vec3(.018,.017,.018),vec3(.16,.15,.15),rib*.7)+vec3(.13,.01,.005)*cab,torn);
  // costura central con puntadas
  float sx=abs(vR.x), seam=smoothstep(.0075,.002,sx)*step(.5,vR.y)*step(vR.y,uE[0].y-.32), sti=smoothstep(.030,.024,sx)*smoothstep(.62,.72,sin(vR.y*150.))*step(.5,vR.y)*step(vR.y,uE[0].y-.32);
  c*=1.-.85*seam*g; c=mix(c,vec3(.045,.038,.03),sti*.8*g);
  wet=clamp(max(max(tear,drip*.8),mouth*.75),0.,1.)*g; c=mix(c,mix(vec3(.012,.008,.006),vec3(.17,.004,.003),max(max(mouth,tear*.85),drip*.7*step(.5,g))),wet*.93);
}`,yM=`
uniform mat4 uRest;uniform mat4 uRestI;uniform vec4 uL;varying vec3 vR;
vec3 leg(vec3 p,inout vec3 n,vec3 q0){ // cadera y rodilla: solo la pieza del cuerpo, por debajo de la cadera
  float H=.74,K=.41,a=q0.x>0.?uL.x:uL.y,k=q0.x>0.?uL.z:uL.w;
  float wk=smoothstep(K+.05,K-.05,q0.y),wh=smoothstep(H+.05,H-.07,q0.y); float x=k*wk,c=cos(x),s=sin(x); p.yz=vec2(K,0.)+mat2(c,s,-s,c)*(p.yz-vec2(K,0.)); n.yz=mat2(c,s,-s,c)*n.yz;
  x=a*wh;c=cos(x);s=sin(x); p.yz=vec2(H,0.)+mat2(c,s,-s,c)*(p.yz-vec2(H,0.)); n.yz=mat2(c,s,-s,c)*n.yz; return p;
}`,MM=`precision highp float;varying vec2 vUv;uniform float a,k,sd;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+sd)*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f4(vec2 p){return n(p)*.5+n(p*2.1)*.27+n(p*4.3)*.15+n(p*9.1)*.08;}
float blob(vec2 p,float r){return smoothstep(r+.02,r-.03,length(p));}
void main(){vec2 u=vUv;float m=0.,e=smoothstep(0.,.08,u.x)*smoothstep(0.,.08,u.y)*smoothstep(0.,.08,1.-u.x)*smoothstep(0.,.08,1.-u.y);
if(k<.5){float d=length((u-.5)*2.);m=smoothstep(.05,-.05,d-.62+(f4(u*5.+sd)-.5)*1.1);m=max(m,step(.955,n(u*36.))*smoothstep(1.,.5,d));}
else if(k<1.5){float c=.5+(n(vec2(u.y*3.,sd))-.5)*.35;float w=.26+.1*n(vec2(u.y*7.,sd+4.));m=smoothstep(w,w-.06,abs(u.x-c))*smoothstep(.22,.66,n(vec2((u.x-c)*22.+sd,u.y*1.7))*.62+n(vec2((u.x-c)*47.,u.y*3.1+3.))*.3+f4(u*vec2(5.,16.))*.3)*smoothstep(0.,.12,u.y);}
else {vec2 p=(u-vec2(.5,.66))*vec2(1.,1.35);m=blob(p*vec2(1.,.9),.13);for(int i=0;i<4;i++){float t=float(i),x=-.105+t*.07;for(int j=0;j<5;j++)m=max(m,blob(p-vec2(x*(1.+float(j)*.07),.14+float(j)*(.036-.004*abs(t-1.5))),.03));}for(int j=0;j<4;j++)m=max(m,blob(p-vec2(.15+float(j)*.03,-.02+float(j)*.03),.032));m*=.55+.6*f4(u*14.);
float dr=smoothstep(.5,.72,n(vec2(u.x*26.,sd)))*smoothstep(.13,.1,abs(u.x-.5))*smoothstep(.62,.6,u.y)*smoothstep(.02+.4*n(vec2(u.x*26.,9.)),.3,u.y+.05);m=max(m,dr*.9);}
m*=e*a;gl_FragColor=vec4(mix(vec3(1.),mix(vec3(.42,.05,.04),vec3(.10,.008,.006),smoothstep(.3,1.,m)),clamp(m*1.2,0.,1.)),1.);}`,On=-Math.PI/2,SM={dining:[[1,[.35,.012,-3.3],[On,0,.5],[.8,2.6],.25,3],[0,[.7,.014,-2.6],[On,0,0],[1.2,1],.5,5]],kitchen:[[0,[.35,.012,-2.75],[On,0,0],[1.5,1.1],.25,8],[1,[-.6,.014,-3.4],[On,0,1.1],[.7,2.2],.5,2]],hallL:[[1,[.1,.012,-4.6],[On,0,.06],[.95,4.6],.25,7],[0,[-.1,.014,-2.5],[On,0,0],[1.2,1.1],.75,4]],hallR:[[1,[.05,.012,-4.2],[On,0,-.08],[.85,3.8],.25,9]],cornerL:[[0,[.1,.012,-2.5],[On,0,0],[1.6,1.3],.25,6]],reef:[[1,[.1,.012,-3.1],[On,0,.12],[.8,2.4],.5,1]],office:[[2,[-1.5,1.6,-3.27],[0,0,.18],[.36,.64],.25,2],[2,[.75,1.56,-3.27],[0,0,-.3],[.28,.5],.5,5],[2,[1.62,1.12,-2.7],[0,0,.3],[.34,.6],.75,9]]},Lc=class{constructor(e,t="assets/"){this.canvas=e,this.base=t,this.t=0,this.rooms={},this.chars={},this.view=null,this.quality=2,this.scale=1,this.look={yaw:0,pitch:0,ty:0,tp:0},this.doors={L:0,R:0},this.lights={L:0,R:0},this.on={L:!1,R:!1},this.power=1,this.powerT=1,this.fx={stat:0,flash:0,fade:1,fadeT:1,shake:0},this.reduced=!1,this.bright=1,this.gore=!0,this.jump=null,this.eyesOnly=!1,this.zoom=1;let i=this.r=new Mc({canvas:e,antialias:!1,powerPreference:"high-performance",stencil:!1});i.toneMapping=Oi,i.outputColorSpace=Jt,i.autoClear=!1,i.info.autoReset=!1,this.scene=new Jn,this.cam=new Ht(60,1,.05,30);let n=new Ds(i);this.scene.environment=n.fromScene(new Rc,.04).texture,n.dispose(),this.scene.environmentIntensity=.1,this.amb=new Da("#fff","#0a0806",1),this.key=new $i("#fff",10,0,2),this.rim=new $i("#fff",10,0,2),this.fill=new $i("#fff",0,0,2),this.scene.add(this.amb,this.key,this.rim,this.fill),this.rt=null;let r=new Ji(2,2);this.fsScene=new Jn,this.fsCam=new Es,this.fsQuad=new ct(r),this.fsQuad.frustumCulled=!1,this.fsScene.add(this.fsQuad);let a=o=>Object.fromEntries(Object.entries(o).map(([l,c])=>[l,{value:c}]));this.post=new li({vertexShader:Km,fragmentShader:bM,depthTest:!1,depthWrite:!1,uniforms:a({tS:null,tB:null,uT:0,uCam:0,uStat:0,uVig:.75,uAb:1,uFlash:0,uFade:1,uExp:1.15,uGrain:.045,uBloom:.5,uRes:new we,uTint:new V(.88,1.04,.98),tBl:this.lensBlood(),uBl:0,uBt:0,uBf:new tt(1,1,0,0)})}),this.blur=new li({vertexShader:Km,fragmentShader:vM,depthTest:!1,depthWrite:!1,uniforms:a({tS:null,uD:new we,uTh:0})}),this.initBlood(),this.loader=new Tc().setMeshoptDecoder(Vm),this.shadowTex=(()=>{let o=document.createElement("canvas");o.width=o.height=128;let l=o.getContext("2d"),c=l.createRadialGradient(64,64,6,64,64,62);return c.addColorStop(0,"rgba(0,0,0,.92)"),c.addColorStop(.45,"rgba(0,0,0,.55)"),c.addColorStop(1,"rgba(0,0,0,0)"),l.fillStyle=c,l.fillRect(0,0,128,128),new es(o)})(),e.addEventListener("webglcontextlost",o=>{o.preventDefault(),this.lost=!0,this.onLost?.()}),e.addEventListener("webglcontextrestored",()=>{this.lost=!1,this.onRestored?.()}),this.resize()}lensBlood(){let i=new Uint8Array(1806336),n=new Float32Array(896*504),r=new Float32Array(896*504).fill(1),a=Math.random,o=(u,d,f,p,_=1,g=1,m=0)=>{let y=a()*6.3,M=a()*6.3,x=f>5?.24:.08,E=f*g*1.35,T=Math.cos(m),b=Math.sin(m);for(let A=Math.max(0,d-E|0);A<Math.min(504,d+E+1);A++)for(let G=Math.max(0,u-E|0);G<Math.min(896,u+E+1);G++){let C=((G-u)*T+(A-d)*b)/g,P=-(G-u)*b+(A-d)*T,K=Math.atan2(P,C),U=f*(1+x*(Math.sin(K*3+y)*.6+Math.sin(K*7+M)*.4)),X=1-(C*C+P*P)/(U*U);if(X>0){let Z=A*896+G,se=Math.sqrt(X)*_;se>n[Z]&&(n[Z]=se),p<r[Z]&&(r[Z]=p)}}};for(let u=0;u<46;u++){let d=a()*6.283,f=.55+a()*.5,p=896*(.5+Math.cos(d)*f*.5),_=504*(.5+Math.sin(d)*f*.52),g=2.5+a()**3.2*22,m=a()*.07;o(p,_,g,m,1,1+a()*.8,d);for(let y=0;y<11;y++){let M=g*(1+a()*3.6),x=d+(a()-.5)*.9,E=.7+a()*g*.2;o(p+Math.cos(x)*M,_+Math.sin(x)*M,E,m+.01,.9,1+M/g*.22,x)}if(g>8)for(let y=1+(a()*2.4|0);y--;){let M=p+(a()-.5)*g,x=1.6+a()*2.2,E=30+a()*210,T=0;for(let b=0;b<E;b+=1.2)T=T*.96+(a()-.5)*.09,M+=T,o(M,_-g*.5-b,x*(.8+.2*Math.sin(b*.09)),.1+.85*Math.pow(b/240,.7),.7);o(M,_-g*.5-E,x*1.6,.1+.85*Math.pow(E/240,.7),1,1.4,1.57)}}let l=(u,d)=>{let f=u.slice();for(let p=d;p<f.length-d;p++)u[p]=(f[p-d]+2*f[p]+f[p+d])/4},c=u=>{let d=r.slice();for(let f=u;f<d.length-u;f++)r[f]=Math.min(d[f-u],d[f],d[f+u])};for(let u=0;u<2;u++)l(n,1),l(n,896);for(let u=0;u<3;u++)c(1),c(896);for(let u=0;u<896*504;u++)i[u*4]=Math.min(1,n[u]*2.4)*255,i[u*4+1]=r[u]*255,i[u*4+2]=n[u]*255,i[u*4+3]=255;let h=new Zn(i,896,504);return h.minFilter=h.magFilter=Dt,h.needsUpdate=!0,h}initBlood(){let t=new En(new Sr(1,8,6),new yi({color:"#4a0302",roughness:.12,metalness:0}),150);t.frustumCulled=!1,t.visible=!1,t.instanceMatrix.setUsage(xu),this.scene.add(t),this.drops={m:t,n:150,next:0,p:new Float32Array(450),v:new Float32Array(450),r:new Float32Array(150),s:new Uint8Array(150)},this.wetL=this.lensT=0}bleed(e,t,i,n=3.2){if(!this.gore)return;let r=this.drops;r.m.visible=!0;for(let a=0;a<i;a++){let o=r.next;r.next=(o+1)%r.n;let l=n*(.35+Math.random()*.9);for(let c=0;c<3;c++)r.p[o*3+c]=e[c]+(Math.random()-.5)*.09,r.v[o*3+c]=(t[c]+(Math.random()-.5)*.95)*l;r.r[o]=.0025+Math.random()**3*.012,r.s[o]=1}}stepBlood(e){let t=this.drops;if(!t.m.visible)return;let i=this._m||=new We,n=this._q2||=new oi,r=this._p||=new V,a=this._s||=new V,o=this._u||=new V(0,0,1),l=this._w||=new V,c=Math.min(e,.05);for(let h=0;h<t.n;h++){let u=h*3,d=t.r[h];if(t.s[h]===1){let f=t.v[u],p=t.v[u+1],_=t.v[u+2],g=Math.hypot(f,p,_),m=Math.min(1,9e-4/d*g*c);t.v[u]-=f*m,t.v[u+1]-=p*m+9.81*c,t.v[u+2]-=_*m;for(let E=0;E<3;E++)t.p[u+E]+=t.v[u+E]*c;let[y,M,x]=[t.p[u],t.p[u+1],t.p[u+2]];if(x>-.12&&Math.abs(y)<.3&&Math.abs(M-1.5)<.25)t.s[h]=0,this.wetL=Math.min(1,this.wetL+.12);else if(x>.4)t.s[h]=0;else{let E=Math.abs(y)<1.25&&x>-1.76&&x<-.94?.787:.004;M<E&&(t.p[u+1]=E,t.s[h]=2,t.r[h]=d*(1.6+Math.min(2.6,g*.45)))}}if(r.set(t.p[u],t.p[u+1],t.p[u+2]),t.s[h]===1){l.set(t.v[u],t.v[u+1],t.v[u+2]);let f=l.length();n.setFromUnitVectors(o,l.normalize());let p=1+Math.min(3.5,f*.45);a.set(d/Math.sqrt(p),d/Math.sqrt(p),d*p)}else t.s[h]===2?(n.identity(),a.set(t.r[h],.0012,t.r[h])):a.setScalar(0);t.m.setMatrixAt(h,i.compose(r,n,a))}t.m.instanceMatrix.needsUpdate=!0}newBlood(){let e=this.bloods||=[this.post.uniforms.tBl.value];e.length<4&&e.push(this.lensBlood());let t=.72+Math.random()*.26,i=(1-t)*.5;this.post.uniforms.tBl.value=e[Math.floor(Math.random()*e.length)],this.post.uniforms.uBf.value.set(Math.random()<.5?t:-t,t,(Math.random()*2-1)*i,(Math.random()*2-1)*i)}clearBlood(){let e=this.drops;e.s.fill(0),e.m.visible=!1,this.wetL=this.lensT=0}stains(e){this.stain=this.gore?hi((e-1)/4,0,1):0;for(let t of Object.values(this.rooms))for(let i of t.stains||[])i.visible=this.stain>=i.userData.min,i.material.uniforms.a.value=Math.min(1,.45+this.stain*.6)}roomStains(e,t){if(t){e.stains=[];for(let[i,n,r,a,o,l]of t){let c=new ct(new Ji(...a),new li({transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3,blending:Cl,blendSrc:Ll,blendDst:Pl,uniforms:{a:{value:1},k:{value:i},sd:{value:l}},vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:MM}));c.position.set(...n),c.rotation.set(...r),c.userData.min=o,c.visible=!1,c.renderOrder=1,e.group.add(c),e.stains.push(c)}}}async load(e,t,i){let n=[],r=0,a=o=>{n.push(o.then(l=>(r++,i?.(r/n.length),l)))};for(let o of e)this.rooms[o]||a(this.loadRoom(o));for(let o of t)this.chars[o]||a(this.loadChar(o));await Promise.all(n)}async tex(e){let t=await new Promise((i,n)=>new ws().load(this.base+e,i,void 0,()=>n(new Error("No se pudo cargar "+e))));return t.colorSpace=Tt,t.generateMipmaps=!1,t.minFilter=Dt,t}async loadRoom(e){let t=e==="office",i=t?["office_base","office_L","office_R","office_cerrada"]:[e],[n,...r]=await Promise.all([this.loader.loadAsync(this.base+e+".glb"),...i.map(f=>this.tex(f+".webp"))]),a={...uM,...dM[e]},o=new mi;o.visible=!1;let l={tA:{value:r[0]},uC:{value:new V(0,a.h,-a.y)},uR:{value:new tt(as(-a.lon),as(a.lon*2),as(a.lat[0]),as(a.lat[1]-a.lat[0]))},uK:{value:new V(1,1,1)},uGlow:{value:1.2},uLamp:{value:new V}};t&&Object.assign(l,{tL:{value:r[1]},tR:{value:r[2]},tD:{value:r[3]},kL:{value:0},kR:{value:0},uShut:{value:new we}});let c=f=>new li({vertexShader:mM,fragmentShader:gM,side:vi,defines:t?{OFFICE:1}:{},uniforms:{...l,uShift:{value:0},...t?{uDoor:{value:0}}:{},...f}}),h=c(),u={group:o,uni:l,v:a};n.scene.updateMatrixWorld(!0);let d=[];n.scene.traverse(f=>f.isMesh&&d.push(f));for(let f of d){let p=new ct(f.geometry,h);p.applyMatrix4(f.matrixWorld),p.frustumCulled=!1;let _=f.name+(f.parent?.name||""),g=/door([LR])/.exec(_);g&&(p.material=c({uDoor:{value:1}}),p.userData.y0=p.position.y,u["door"+g[1]]=p),o.add(p)}this.roomStains(u,SM[e]),u.env=this.envOf(r[0].image,a),t&&this.officeExtras(u),this.scene.add(o),this.rooms[e]=u;for(let f of r)this.r.initTexture(f);return u}envOf(e,t){let r=document.createElement("canvas");r.width=256,r.height=128;let a=r.getContext("2d"),o=(.25-t.lon/360)*256,l=t.lon/180*256,c=(.5-t.lat[1]/180)*128,h=(t.lat[1]-t.lat[0])/180*128;a.fillStyle="#050506",a.fillRect(0,0,256,128),a.save(),a.scale(-1,1),a.globalAlpha=.5,a.drawImage(e,-(o+256/2+l),c,l,h),a.restore(),a.globalAlpha=1;for(let p of[0,256])a.drawImage(e,o+p,c,l,h);let u=new es(r);u.mapping=Ls,u.colorSpace=Tt;let d=this.pm||=new Ds(this.r),f=d.fromEquirectangular(u).texture;return u.dispose(),f}officeExtras(e){let t=new mi;t.position.set(1.02,1.085,-1.4);let i=new yi({color:"#4a5058",roughness:.4,metalness:.6,side:vi,transparent:!0,opacity:.55});for(let c=0;c<4;c++){let h=new yr;h.moveTo(.02,-.02),h.quadraticCurveTo(.1,-.075,.155,-.03),h.quadraticCurveTo(.165,.03,.12,.055),h.quadraticCurveTo(.06,.04,.02,.02);let u=new ct(new Ca(h,6),i);u.rotation.z=c*Math.PI/2,u.rotation.x=.25,t.add(u)}e.group.add(t),e.fan=t;let n=(c,h,u)=>{let d=document.createElement("canvas");d.width=c,d.height=h;let f=new es(d);f.colorSpace=Tt;let p=new Ri({map:f});return p.userData.draw=(..._)=>{u(d.getContext("2d"),..._),f.needsUpdate=!0},(e.lit||=[]).push(p),p};e.clock=n(256,256,(c,h)=>{c.fillStyle="#17120f",c.fillRect(0,0,256,256),c.fillStyle="#b9ae94",c.beginPath(),c.arc(128,128,112,0,7),c.fill(),c.strokeStyle="#1b1512";for(let u=0;u<12;u++){let d=u*Math.PI/6;c.lineWidth=u%3?4:9,c.beginPath(),c.moveTo(128+92*Math.sin(d),128-92*Math.cos(d)),c.lineTo(128+106*Math.sin(d),128-106*Math.cos(d)),c.stroke()}for(let[u,d,f]of[[h/12*2*Math.PI,54,12],[h%1*2*Math.PI,84,7]])c.lineWidth=f,c.beginPath(),c.moveTo(128,128),c.lineTo(128+d*Math.sin(u),128-d*Math.cos(u)),c.stroke()}),e.clock.userData.draw(0);let r=new ct(new _a(.172,40),e.clock);r.position.set(.38,2.2,-3.3),e.group.add(r),e.note=n(360,480,(c,h)=>{c.fillStyle="#cbbf9f",c.fillRect(0,0,360,480),c.fillStyle="rgba(70,40,15,.16)";for(let u=0;u<30;u++)c.fillRect(Math.random()*360,Math.random()*480,Math.random()*70,2);c.beginPath(),c.arc(270,390,52,0,7),c.lineWidth=9,c.strokeStyle="rgba(80,45,15,.3)",c.stroke(),c.fillStyle="#17110d",h.forEach(([u,d,f],p)=>{c.fillStyle=f||"#17110d",c.font=`${d}px Bungee, Impact, sans-serif`,c.textAlign="center",c.fillText(u,180,80+p*72,330)})});let a=new ct(new Ji(.3,.4),e.note);a.position.set(-.55,1.73,-3.3),a.rotation.z=.05,e.group.add(a),e.paper=a,e.note.userData.draw([["TURNO DE NOCHE",34],["12 A 6",60]]),e.screens=[];let o="varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",l=`precision highp float;varying vec2 vUv;uniform float t,k,e,g;uniform vec3 c;uniform vec4 w;uniform sampler2D m,lab;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
      void main(){vec2 p=(vUv-.5)*2.;p*=1.+.07*dot(p.yx,p.yx);vec2 q=abs(p);float ma=smoothstep(1.,.975,max(q.x,q.y));float ed=pow(max(q.x,q.y),6.);vec2 v=p*.5+.5;
      float n=h(floor(v*vec2(150.,104.))+floor(t*18.)),tr=step(.985,h(vec2(floor(v.y*22.),floor(t*6.))))*.05;v.x+=tr;
      float l=dot(pow(max(texture2D(m,w.xy+v*w.zw).rgb,0.),vec3(.62)),vec3(.35,.5,.15));float s=.72+.28*sin(v.y*330.),bar=smoothstep(.09,0.,abs(fract(v.y-t*.13)-.5));
      vec3 o=c*(l*1.5+.05+n*.09+bar*.06)*s;float tx=texture2D(lab,v).r*(.75+.25*step(.5,fract(t*.7))*step(v.y,.2)+.0);o+=c*tx*.9;
      vec2 z=(v-.5)*vec2(1.39,1.);float al=smoothstep(.03,0.,abs(z.y)-.30*(1.-pow(abs(z.x)/.62,2.)));vec2 i=z-vec2(g*.25,0.);float r=length(i);float ey=al*(.2+smoothstep(.24,.21,r)*1.2*(.55+.45*sin(atan(i.y,i.x)*31.+r*40.))-smoothstep(.1,.085,r)*3.);
      o=mix(o,vec3(1.,.08,.04)*max(ey,0.)*s+n*.06*vec3(1.,.2,.1),e);o*=1.-.75*ed;gl_FragColor=vec4(mix(vec3(.004),o*k,ma),1.);}`;for(let[c,h,u,d,f,p,_,g,m]of[[-.6,1.03,-1.392,.415,14,"#5fd6c4","CAM 04",[.32,.34,.36,.44],"hallL"],[0,1.1,-1.468,.495,0,"#7fe6d6","CAM 01",[.28,.42,.44,.46],"stage"],[.6,1.01,-1.397,.385,-14,"#ff6a54","SISTEMA",[.3,.38,.4,.44],"reef"]]){let y=document.createElement("canvas");y.width=256,y.height=184;let M=y.getContext("2d");M.fillStyle="#fff",M.font="20px Tech, monospace",M.fillText(_,18,32),M.fillText("REC",200,32),M.beginPath(),M.arc(188,26,6,0,7),M.fill(),M.font="15px Tech, monospace",M.fillText(m==="reef"?"TE VEO":"LA LUNA DE QUESO",18,168);let x=new ct(new Ji(d,d*.72),new li({vertexShader:o,uniforms:{t:{value:0},k:{value:1},e:{value:0},g:{value:0},c:{value:new Ue(p)},w:{value:new tt(...g)},m:{value:null},lab:{value:new es(y)}},fragmentShader:l}));x.userData.view=m,x.position.set(c,h,u),x.rotation.y=as(f),e.group.add(x),e.screens.push(x)}}async loadChar(e){let t=await this.loader.loadAsync(this.base+e+".glb"),i=new mi,n=(i.rotation.order="YXZ")&&{kind:e,root:i,bones:{},rest:{},eyes:[],pose:"show",cur:null,seed:Math.random()*100,twitch:0,nextTwitch:2};t.scene.traverse(u=>{if(u.isMesh){let f=u.material;f.envMapIntensity=1,f.normalScale?.set(1.25,1.25),f.aoMap=f.metalnessMap,f.aoMapIntensity=.85;for(let p of[f.map,f.normalMap,f.metalnessMap])p&&(p.anisotropy=4,this.r.initTexture(p));u.frustumCulled=!1,this.decay(u,n,t.scene)}let d=u.name.replace(/[._]?\d+$/,"");["body","head","jaw","armL","armR","foreL","foreR"].includes(d)&&!n.bones[d]&&(n.bones[d]=u,n.rest[d]=u.quaternion.clone(),d==="head"&&(n.headPos=u.position.clone()))});let[r,a]=xM(...pM[e]);n.eyeMat=new yi({map:r,emissiveMap:a,emissive:"#fff",emissiveIntensity:1.2,roughness:.08});let o=new Sr(1,28,20),l=o.attributes.uv,c=o.attributes.position;for(let u=0;u<l.count;u++)l.setXY(u,.5+c.getX(u)*.5,.5+c.getY(u)*.5);for(let u of["L","R"]){let d=t.scene.getObjectByName("eye"+u),f=new ct(o,n.eyeMat);d.add(f),f.frustumCulled=!1,n.eyes.push(f)}let h=new ct(new Ji(1.7,1.5),new Ri({map:this.shadowTex,transparent:!0,depthWrite:!1,color:"#000",polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));return h.rotation.x=-Math.PI/2,h.position.y=.006,n.shadow=h,i.add(h),n.model=t.scene,i.add(t.scene),i.visible=!1,this.scene.add(i),this.chars[e]=n,n}decay(e,t,i){t.uG||(i.updateMatrixWorld(!0),t.uG={value:.8},t.uL={value:new tt},t.uE={value:["L","R"].map(c=>i.getObjectByName("eye"+c).getWorldPosition(new V))},t.uR={value:i.getObjectByName("eyeL").getWorldScale(new V).x});let n=e.material=e.material.clone(),r={value:e.matrixWorld.clone()},a={value:e.matrixWorld.clone().invert()},o=0,l=!0;for(let c=e;c;c=c.parent)/^jaw/.test(c.name)&&(o=1),/^(jaw|head|arm|fore)/.test(c.name)&&(l=!1);n.onBeforeCompile=c=>{Object.assign(c.uniforms,{uG:t.uG,uE:t.uE,uR:t.uR,uRest:r,uRestI:a,uL:l?t.uL:{value:new tt},uJ:{value:o},uS:{value:{bruno:0,tima:0,otto:1,tiko:2}[t.kind]}}),c.vertexShader=c.vertexShader.replace("#include <common>","#include <common>"+yM).replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
vec3 q0=(uRest*vec4(position,1.)).xyz,q1=leg(q0,objectNormal,q0);`).replace("#include <begin_vertex>",`#include <begin_vertex>
vR=q0;transformed=(uRestI*vec4(q1,1.)).xyz;`),c.fragmentShader=c.fragmentShader.replace("#include <common>",`#include <common>
uniform float uG,uR,uJ,uS;uniform vec3 uE[2];varying vec3 vR;`+_M).replace("#include <map_fragment>",`#include <map_fragment>
decay(diffuseColor.rgb);`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor=mix(mix(roughnessFactor,.2,wet*.8),.38,torn);`).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
metalnessFactor=mix(metalnessFactor,.85,torn);`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
{float dd=1.-smoothstep(.0012,.0045,max(length(dFdx(vR)),length(dFdy(vR)))),hh=torn*-1.+edge*.5;if(dd>0.)hh+=dd*(1.-torn)*(uS<.5?dn(vR*vec3(300.,70.,300.)+dn(vR*22.)*6.)*.34+dn(vR*90.)*.16:uS<1.5?(.5+.5*sin(vR.y*120.+sin(atan(vR.x,vR.z+.02)*16.)*2.2))*.42+dn(vR*vec3(240.,60.,240.))*.2:dn(vR*vec3(26.,260.,26.))*.13+dn(vR*60.)*.12);vec3 dpx=dFdx(-vViewPosition),dpy=dFdy(-vViewPosition);vec3 r1=cross(dpy,normal),r2=cross(normal,dpx);float dt=dot(dpx,r1);vec3 gr=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2)*.012;normal=normalize(abs(dt)*normal-gr);}`).replace("#include <opaque_fragment>",`if(uS<1.5){float fz=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);outgoingLight+=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)*fz*1.6*(1.-torn)*(1.-wet);}
#include <opaque_fragment>`)},n.customProgramCacheKey=()=>"decay"}setDecay(e){this.decayG=e;for(let t of Object.values(this.chars))t.uG.value=e}async warm(){let e=Object.values(this.chars).map(t=>t.root.visible);for(let t of Object.values(this.chars))t.root.visible=!0;for(let t of Object.values(this.rooms))t.group.visible=!0;try{await this.r.compileAsync(this.scene,this.cam)}catch{}Object.values(this.chars).forEach((t,i)=>{t.root.visible=e[i]});for(let t of Object.values(this.rooms))t.group.visible=!1;this.view&&this.setView(this.view,!0)}resize(){let e=Math.max(1,window.innerWidth),t=Math.max(1,window.innerHeight),i=[1,1.35,2][this.quality],n=Math.min(window.devicePixelRatio||1,i)*this.scale;this.r.setPixelRatio(n),this.r.setSize(e,t,!1);let r=Math.max(2,Math.floor(e*n)),a=Math.max(2,Math.floor(t*n));this.rt?.dispose(),this.b1?.dispose(),this.b2?.dispose(),this.rt=new $t(r,a,{type:wi,samples:this.quality===0?0:4});let o={type:wi,depthBuffer:!1};this.b1=new $t(r>>2||1,a>>2||1,o),this.b2=new $t(r>>2||1,a>>2||1,o),this.post.uniforms.uRes.value.set(e,t),this.w=e,this.h=t,this.cam.aspect=e/t}setQuality(e){this.quality=this.maxQ=e,this.fails={},this.last=null,this.scale=1,this.resize()}recover(){let e=this.maxQ??2,t=`${this.quality}/${this.scale.toFixed(1)}`;return(this.fails?.[t]||0)>=2||this.scale>=1&&this.quality>=e?!1:(this.last=t,this.scale<1?this.scale=Math.min(1,this.scale+.1):(this.quality++,this.scale=.7),this.resize(),!0)}adapt(e){return this.last&&((this.fails||={})[this.last]=(this.fails[this.last]||0)+1,this.last=null),e<52&&this.scale>.5?(this.scale=Math.max(.5,this.scale-(e<35?.2:.1)),this.resize(),!0):e<45&&this.quality>0?(this.quality--,this.scale=.85,this.resize(),!0):!1}setView(e,t){if(!this.rooms[e]||this.view===e&&!t)return;this.view=e;for(let[n,r]of Object.entries(this.rooms))r.group.visible=n===e;let i=this.rooms[e].v;this.cam.position.set(0,i.h,-i.y),this.amb.color.set(i.amb[0]),this.amb.intensity=i.amb[1];for(let[n,r]of[[this.key,i.key],[this.rim,i.rim]])n.position.set(...r[0]),n.color.set(r[1]),n.intensity=r[2],n.userData.i=r[2];this.fill.intensity=0,this.scene.environment=this.rooms[e].env}hideAll(){for(let e of Object.values(this.chars))e.root.visible=!1}place(e,t,i=t[4]||0){let n=this.chars[e];n&&(n.root.visible=!0,n.root.position.set(t[0],i,t[1]),n.root.rotation.set(0,t[2],0),n.root.scale.setScalar(1),n.pose!==t[3]&&(n.pose=t[3],n.cur=null),n.look=1,n.near=0,n.over=null,n.spider=!1,n.legs=null,n.shadow.visible=!0)}distract(){for(let e of Object.values(this.chars))e.away=(Math.random()<.5?-1:1)*(.45+Math.random()*.25),e.yaw=e.away,e.stare=.7+Math.random()*2.2,e.arrive=0,e.snap=0,e.crane=Math.random()<.3?1:0}sync(e){if(this.hideAll(),this.eyesOnly=!1,this.dead&&this.view!=="office")return;if(this.view==="office"){for(let i of Object.values(this.chars))i.crane=0;for(let i of["L","R"]){let n=e.atDoor(i);if(n&&this.lights[i]>.02){let r=i==="L"?1:-1,a=this.chars[n],o=e.door[i]?.25:hi(1-e.c[n].wait/7,0,1);this.place(n,[Cc[i][0]+r*(.42*o-.16),Cc[i][1]+.3*o-.16,Cc[i][2]-r*.12*(1-o),"door"],0),a.root.rotation.z=-r*.13*(1-o),a.near=o}}e.c.tiko.at==="hallL"&&e.c.tiko.run<.7&&this.lights.L>.02&&this.place("tiko",e.atDoor("L")?[-3.75,-3.35,.95,"door"]:Cc.L,0),e.blackout?.stage===1&&(this.eyesOnly=!0,this.place("bruno",[2.62,-2.55,-.8,"door"],0),this.chars.bruno.shadow.visible=!1);return}for(let i of["bruno","tima","otto"])e.c[i].at===this.view&&!(e.levels[i]===0&&this.view!=="stage")&&(this.place(i,this.spot(i)),this.walkIn(this.chars[i]));let t=e.c.tiko;if(this.view==="reef"&&t.at==="reef"&&this.place("tiko",jm[Math.min(2,t.stage)]),this.view==="hallL"&&t.at==="hallL"){let i=hi(1-t.run/3.6,0,1);this.place("tiko",[.1*Math.sin(i*40),Md(-8.6,-.4,i),0,"lunge"]);let n=this.chars.tiko;(this.decayG||0)>.6&&e.c.tiko.hits%2===1?(n.running=!1,this.spider(n,!1,!0,hi(i*3-1,0,1))):n.running=!0}else this.chars.tiko&&(this.chars.tiko.running=!1)}spot(e){let t=eo[this.view][e],i=this.chars[e];if(!t||this.view==="stage")return t;let n=i?.where||[0,0,0];return[t[0]+n[0]*.35,t[1]-Math.max(0,n[1])*.8,n[2]>.72?t[2]+Math.PI*.86:t[2]+n[0]*.3,n[2]>.72?"loom":n[1]<-.3?"reach":t[3],t[4]]}arrive(e){let t=this.chars[e];t&&(t.crawlIn=this.view!=="stage"&&Math.random()<.22+(this.decayG||0)*.3,t.stay=Math.random()<.45,t.where=[Math.random()*2-1,Math.random()*2-1,Math.random()],t.arrive=t.crawlIn?2.6:1.7)}spider(e,t,i,n){let r=e.root.rotation.y,a=Math.floor(this.t*11)/11,o=i?(e.crawl??this.t*1.1)*8.5:a*.6,l=i?.42:.05,c=Math.sin(o),h=Math.cos(o);e.shadow.visible=!1,e.pose="show",e.spider=!0,e.look=0,e.root.rotation.set(t?Math.PI/2:-Math.PI/2,t?r:r+Math.PI,.1*c*l*2),e.root.position.y=t?(this.view==="office"?1.93:2.12)+.03*Math.abs(h):.6+.045*Math.abs(h)*(i?1:.2);let u=t?-1:1,d=Math.cos(r),f=Math.sin(r),p=t?.85:this.view==="dining"?1.6:this.view==="cornerL"?1.9:1.55;e.root.position.x-=f*p*1,e.root.position.z-=d*p*1;let _=Math.random()<.05?.25:0;e.over={head:[-1.45+.08*Math.sin(a*31),.12*Math.sin(a*17)+_,n*Math.PI+.1*Math.sin(a*13)],jaw:.35+.25*Math.abs(Math.sin(a*5)),neck:.05,arm:[1.5+l*c,1.5-l*c,.12+.25*Math.max(0,h)]},e.legs=[.45-l*c,.45+l*c,1.25+.3*l*h,1.25-.3*l*h]}walkIn(e){if(e.crawlIn&&(e.arrive>0||e.stay)){let n=e.root.rotation.y,r=Math.max(0,e.arrive)*(this.view==="dining"?.12:.85),a=Math.max(0,e.arrive)*2.3,o=a%1,l=(Math.floor(a)+hi((o-.3)/.5,0,1)**2*(3-2*hi((o-.3)/.5,0,1)))/2.3;e.crawl=l,r*=l/Math.max(.001,e.arrive>0?e.arrive:1),e.root.position.x-=Math.sin(n)*r,e.root.position.z-=Math.cos(n)*r,e.root.position.y=0,this.spider(e,e.kind==="otto",e.arrive>0,hi(1-Math.floor((e.arrive-.2)*6)/6,0,1));return}if(!(e.arrive>0)){e.walk=0;return}let t=e.arrive*.62,i=e.root.rotation.y;e.root.position.x-=Math.sin(i)*t,e.root.position.z-=Math.cos(i)*t,e.walk=1,e.stare=0}tableau(e,t,i,n=1,r){this.isMenu=!1,this.zoom=1,this.view!==e&&(this.setView(e),this.fx.stat=Math.max(this.fx.stat,.8)),this.hideAll(),this.dimT=n;for(let[a,o=0,l=0]of t){let c=r?(Xm[e]||Xm.hall)[a]:e==="reef"&&a==="tiko"?jm[2]:eo[e]?.[a]||eo[e]?.[{tiko:"tima",bruno:"otto",otto:"bruno",tima:"otto"}[a]]||eo.hallL.tima,h=this.chars[a];if(!h)continue;let u=this.rooms[e].v,d=l*.6;this.place(a,[c[0]*(1-d),c[1]+(-u.y-c[1])*d,c[2]+o,o&&Math.abs(o)>1.5?"loom":c[3],c[4]]),h.walk=0,h.arrive=0,h.running=!1,r&&(h.stare=0,h.crane=0)}}banda(e){this.isMenu=!0,this.zoom=1,this.setView("stage"),this.hideAll(),e.forEach(([t,i],n)=>{let r=[-2.2+n*1.16,-3.95+(n===0||n===3?.25:0),.3-n*.2,"show",.45];this.place(t,r);let a=this.chars[t];a&&(a.singing=i,a.crane=jt(a.crane||0,i?1.6:0,14,.016))})}showStage(e=["bruno","tima","otto"]){this.hideAll();for(let t of e)this.chars[t]&&this.place(t,eo.stage[t])}showOne(e){this.hideAll(),this.chars[e]&&(this.place(e,this.w>this.h*1.1?[-.32,-2.55,.12,"loom"]:[0,-3.1,0,"loom"],.12),this.chars[e].crane=0,this.solo=e)}jumpscare(e,t){this.ghost=null;let i=(t??Math.random())<.4;this.jump={kind:e,t:0,slow:i,pre:i?.95+Math.random()*.75:.22+Math.random()*.5,m:Math.random()<.5?-1:1,ceil:Math.random()<.55},this.clearBlood(),this.newBlood(),this.setView("office"),this.hideAll();let n=this.chars[e];n&&(n.root.visible=!1,n.cur=null,this.fx.stat=0,this.fx.fade=this.fx.fadeT=1,this.look.ty=this.look.yaw=0,this.look.tp=this.look.pitch=0,this.on={L:!1,R:!1})}endJump(){this.drops.s.fill(0),this.drops.m.visible=!1;for(let e of Object.values(this.chars))e.over=null,e.legs=null,e.spider=!1,e.root.rotation.set(0,0,0),e.running=!1;this.jump=null,this.punch=0,this.hideAll(),this.fx.flash=0,this.fill.intensity=0,this.setView(this.view,!0)}stepJump(e,t){let i=this.chars[e.kind],n=this.rooms.office?.uni;e.stop>0?(e.stop-=t,e.t+=t*.12):e.t+=t;let r=e.t-e.pre;if(!i)return;let a=()=>{this.key.intensity=this.rim.intensity=this.fill.intensity=this.amb.intensity=0,this.scene.environmentIntensity=0};if(r<0){if(n&&n.uK.value.multiplyScalar(e.t<.05?.4:.02),a(),!e.slow||e.t<.3)return;if(e.ceil){let C=hi((e.t-.3)/(e.pre-.3),0,1);this.place(e.kind,[.25*e.m*(1-C),Md(-3,-1.55,C),0,"show"],0),this.spider(i,!0,!0,C>.75?(C-.75)*8:0),this.fill.position.set(.2*e.m,1,-1.2),this.fill.color.set("#9fe0d8"),this.fill.intensity=1.1,this.look.tp=.2;return}e.seen||(e.seen=!0,this.place(e.kind,[.55*e.m,-2.75,-.2*e.m,"loom"],0),i.shadow.visible=!1,i.crane=1),i.over={head:[.1,-.18*e.m,e.t>e.pre-.3?-.5*e.m:.42*e.m],jaw:.1,neck:.03},this.fill.position.set(.2*e.m,.75,-1.75),this.fill.color.set("#8fd8d0"),this.fill.intensity=.32;return}e.hit||(e.hit=!0,this.look.tp=0,this.look.pitch*=.3,this.place(e.kind,[0,-1.6,0,"lunge"],0),i.shadow.visible=!1,i.look=0,i.yaw=0,i.crane=0,this.reduced||(this.fx.flash=.35));let o=qm[e.kind],l=e.m,c=i.root,h=e.k||={n:0,x:[0,0,0],v:[0,0,0]},u=Math.sin(r*47)*.6+Math.sin(r*31)*.4,d=Math.sin(r*29)*.6+Math.sin(r*71)*.4;for(;h.n<o.hit.length&&r>=o.hit[h.n][0];){let C=o.hit[h.n][1],P=h.n%2?-1:1;e.stop=.05*C,h.v[0]+=1.5*C*l*P,h.v[1]+=1.9*C,h.v[2]-=.55*C,h.n++,this.fx.shake=this.reduced?0:.03*C,C>=1&&this.bleed([0,1.42,-.8],[.25*l*P,.3,.9],Math.round(55*C),2.2+C)}for(let C=Math.min(t,.1);C>0;C-=.01){let P=Math.min(C,.01);for(let K=0;K<3;K++)h.v[K]+=(-210*h.x[K]-13*h.v[K])*P,h.x[K]+=h.v[K]*P}let f=C=>Wm(o[C],r),p=f("p"),_=f("r"),g=f("b"),m=f("h"),y=f("c"),M=Math.abs(_[2])>1.6,x=l>0?f("L"):f("R").map((C,P)=>P===1||P===2?-C:C),E=l>0?f("R"):f("L").map((C,P)=>P===1||P===2?-C:C),T=e.kind==="tiko"?hi((r-.98)/.06,0,1)*hi((1.6-r)/.12,0,1):0,b=Math.sin((r-.98)*19)*T;c.position.set(p[0]*l+.13*b,p[1],p[2]),c.rotation.set(_[0],_[1]*l,M?Math.PI+(_[2]-Math.PI)*l:_[2]*l),i.running=e.kind==="tiko"?r<.36:e.kind==="bruno"&&r<.4,i.over={body:[g[0],g[1]*l+.2*b,g[2]*l],head:[m[0]+.035*u,m[1]*l+.05*d+.3*b,m[2]*l+.03*u+.42*b],jaw:f("j")+.05*u,neck:f("n"),L:[x[0]+.05*u,x[1],x[2],x[3]+.06*d],R:[E[0]+.05*d,E[1],E[2],E[3]-.06*u]},e.cam=[y[0]*l+h.x[0]+.3*b,y[1],y[2]+h.x[1],h.x[2]*.6],this.punch=y[3],e.kind==="tiko"&&r>1.84&&(this.fx.fade=this.fx.fadeT=0),r>o.hit.find(C=>C[1]>=1)[0]&&(this.lensT+=t*.5);let A=this.reduced||r%.42<.34?1:.35,G=1+1.4*Math.exp(-r*7);this.fill.position.set(.22*l,.85,-.2),this.fill.color.set("#ffe9d6"),this.fill.intensity=3.6*A*G,this.rim.position.set(-1.1*l,2.3,-1.9),this.rim.color.set("#ff2a14"),this.rim.intensity=7,this.key.position.set(.5*l,1.9,-.1),this.key.color.set("#cfe0ff"),this.key.intensity=.9*A,this.amb.intensity=.2,this.scene.environmentIntensity=.3,i.uG.value=Math.max(i.uG.value,.95),n&&n.uK.value.multiplyScalar(.22*A),r>Sd-.12&&(this.fx.fadeT=0)}note(e){this.rooms.office?.note.userData.draw(e)}hitNote(e,t){if(this.view!=="office"||!this.rooms.office)return!1;let i=this.ray||=new Fa;return i.setFromCamera(new we(e,t),this.cam),i.intersectObject(this.rooms.office.paper).length>0}lens(e){let t=this.rooms[this.view]?.v;!this.chars[e]||!t||this.view==="office"||(this.ghost={kind:e,t:.42,lens:!0})}brown(e=.7){this.brownT=e}watch(e=1.6){this.watchT=e}phantom(e){!this.chars[e]||this.view!=="office"||(this.ghost={kind:e,t:.55})}animate(e,t){let i=fM[e.pose],n=this.t+e.seed,r=this.jump?.kind===e.kind,a=e.cur||={lean:i.lean,jaw:i.jaw,head:[...i.head],armL:[...i.armL],armR:[...i.armR],foreL:[...i.foreL],foreR:[...i.foreR]};e.nextTwitch-=t,e.nextTwitch<=0&&(e.nextTwitch=1.2+Math.random()*4.5,e.twitch=(Math.random()-.5)*(this.reduced?.15:.5),e.twitchAx=Math.floor(Math.random()*3)),e.twitch*=Math.exp(-9*t);let o=e.pose==="show"&&e.singing,l=Math.sin(n*1.1)*.012,c=o?Math.max(0,Math.sin(n*7.2))*.3:0,h=e.running?Math.sin(e.phase||0):0,u=(Y,ae)=>{let te=e.bones[Y];te&&(this._e||=new ki,this._q||=new oi,te.quaternion.copy(e.rest[Y]).multiply(this._q.setFromEuler(this._e.set(ae[0],ae[1],ae[2]))))};for(let Y of["head","armL","armR","foreL","foreR"])for(let ae=0;ae<3;ae++)a[Y][ae]=jt(a[Y][ae],i[Y][ae],6,t);a.jaw=jt(a.jaw,i.jaw+c+0,9,t),a.lean=jt(a.lean,i.lean,6,t);let d=0;if(e.look){let Y=this.cam.position.x-e.root.position.x,ae=this.cam.position.z-e.root.position.z;d=hi((Math.atan2(Y,ae)-e.root.rotation.y+Math.PI)%(Math.PI*2)-Math.PI,-.7,.7)}e.stare>0&&(e.stare-=t,d=e.away,e.stare<=0&&(e.snap=1,e.twitch=.5)),e.snap=jt(e.snap||0,0,2,t),e.yaw=jt(e.yaw||0,d,1.6+26*(e.snap||0),t);let f=e.over,p=e.near||0,_=yd[e.kind]||yd.bruno,g=e.spider||f?.body?0:e.gait||0,m=(e.phase||0)+_.limp*.7*Math.sin(e.phase||0),y=Math.sin(m)*_.twist*g,M=e.look&&!o?Math.sin(n*.43)*.022:0;f?.body?u("body",f.body):u("body",[a.lean+.05*g*(1+Math.cos(m*2))+p*.16+l*.4+(o?Math.sin(n*3.6)*.02:0),h*.12+y,(o?Math.sin(n*1.8)*.045:0)+h*.05+M-Math.cos(m)*_.sway*.7*g]);let x=e.iner||={p:e.root.position.clone(),vx:0,vz:0,x:0,z:0,dx:0,dz:0},E=Math.max(t,.004),T=(e.root.position.x-x.p.x)/E,b=(e.root.position.z-x.p.z)/E;if(Math.hypot(T,b)>16)x.vx=x.vz=0;else{let Y=Math.cos(e.root.rotation.y),ae=Math.sin(e.root.rotation.y),te=hi((T-x.vx)/E,-60,60),de=hi((b-x.vz)/E,-60,60),ye=te*ae+de*Y,Re=te*Y-de*ae;for(let Xe=0,oe=Math.ceil(E/.012),ve=E/oe;Xe<oe;Xe++)x.dx+=(ye*.55-95*x.x-5.5*x.dx)*ve,x.x+=x.dx*ve,x.dz+=(-Re*.45-95*x.z-5.5*x.dz)*ve,x.z+=x.dz*ve;x.x=hi(x.x,-.7,.7),x.z=hi(x.z,-.6,.6),x.vx=T,x.vz=b}x.p.copy(e.root.position);let G=a.head,C=[0,0,0];C[e.twitchAx||0]=e.twitch,u("head",f?[f.head[0]-x.x*.3,f.head[1],f.head[2]+x.z*.4]:[G[0]+l+C[0]-a.lean*.5,G[1]+e.yaw+C[1]-y,G[2]+C[2]-M+Math.cos(m)*_.sway*.9*g+Math.sin(n*.5)*.02+p*.55]),u("jaw",[f?f.jaw:a.jaw+p*.4,0,0]),e.bones.head.position.copy(e.headPos),e.bones.head.position.y+=f?f.neck:p*.07+(e.crane||0)*.16;let P=Math.sin(m-.35)*_.arm*g;if(f?.L)for(let[Y,ae,te]of[[f.L,"armL","foreL"],[f.R,"armR","foreR"]])a[ae][0]=Y[0],a[ae][1]=Y[1],a[ae][2]=Y[2],a[te][0]=Y[3];let K=f?.arm??null;K&&(a.armL[0]=K[0],a.armR[0]=K[1],a.foreL[0]=K[2],a.foreR[0]=K[2]),u("armL",[a.armL[0]+x.x+l*2+h*.4+P+(o?Math.sin(n*3.6)*.16:0),a.armL[1],a.armL[2]+x.z]),u("armR",[a.armR[0]+x.x*.85-l*2-h*.4-P-(o?Math.sin(n*3.6+1)*.16:0),a.armR[1],a.armR[2]+x.z-e.twitch*.3]),u("foreL",[a.foreL[0]+x.x*.8+l*3+(o?Math.sin(n*7.2)*.15:0),0,0]),u("foreR",[a.foreR[0]+x.x*.8+l*3-(o?Math.sin(n*7.2)*.15:0),0,0]),e.arrive>0&&(e.arrive-=t);let U=e.running?1:e.walk?.5:0,X=e.phase=(e.phase||0)+Math.min(16,Math.hypot(e.iner.vx,e.iner.vz))*t*(e.running?2.6:_.step),Z=e.uL.value;e.gait=jt(e.gait||0,U,10,t);let se=.95*e.gait;if(Z.set(-Math.sin(X)*se+(e.pose==="show"?0:-.1),Math.sin(X)*se+(e.pose==="loom"||e.pose==="reach"?.13:0),Math.max(0,Math.cos(X))*se*1.3+.08,Math.max(0,-Math.cos(X))*se*1.3+.08),e.walk&&!e.running&&!e.spider){let Y=e.root.rotation.y,ae=Math.sin(m)*_.sway;e.root.position.y+=Math.abs(Math.cos(m))*_.bob-Math.max(0,Math.sin(m))*_.limp*.05,e.root.position.x+=Math.cos(Y)*ae,e.root.position.z-=Math.sin(Y)*ae,e.root.rotation.z=-Math.sin(m)*.035-Math.max(0,Math.sin(m))*_.limp*.06}e.legs&&Z.set(...e.legs),e.running&&(e.root.position.y=Math.abs(h)*.06);for(let Y of e.eyes)Y.rotation.set(-.05+Math.sin(n*.7)*.05,hi(d-e.yaw,-.4,.4)+(Math.sin(n*2.3)>.97?.3:0),0)}render(e,t){if(this.lost)return;this.t+=e;let i=this.t,n=this.fx,r=this.rooms[this.view];if(!r){this.r.setRenderTarget(null),this.r.clear();return}let a=r.v,o=r.uni,l=this.view==="office";this.power=jt(this.power,this.powerT,this.powerT<this.power?9:4,e);for(let P of["L","R"])this.lights[P]=this.on[P]?this.reduced?1:jt(this.lights[P],1,16,e):jt(this.lights[P],0,26,e),this.lights[P]<.004&&(this.lights[P]=0);let c=this.look;c.yaw=jt(c.yaw,c.ty,9,e),c.pitch=jt(c.pitch,c.tp,9,e);let h=this.w/this.h,u=Math.sin(i*.32)*.11,d=a.fov,f=2*Math.atan(Math.tan(as(d)/2)*h),p=as(l?58:62);f<p&&(d=Math.min(l?84:78,kn.radToDeg(2*Math.atan(Math.tan(p/2)/h)))),d/=this.zoom*(1+(this.punch||0)),(Math.abs(this.cam.fov-d)>.01||this.cam.aspect!==h)&&(this.cam.fov=d,this.cam.aspect=h,this.cam.updateProjectionMatrix()),this.cam.rotation.order="YXZ";let _=as(a.pitch*(d>66&&!l?.9:1));this.cam.position.set(0,a.h,-a.y),l?(this.cam.rotation.set(_+c.pitch+Math.sin(i*.9)*.0025,-c.yaw,Math.sin(i*.45)*.002),this.cam.position.y+=Math.sin(i*1.15)*.004):this.cam.rotation.set(_+c.pitch*.5,(this.isMenu?h>1.1?.2:0:u-(h>1.1?.15:0))-c.yaw*.25,0);let g=1;!l&&this.view==="hallL"&&!this.reduced?g=Math.sin(i*1.7)+Math.sin(i*4.3)>1.55?.35:1:Math.random()<.006&&!this.reduced&&(this.flick=.09),this.flick>0&&(this.flick-=e,g*=.72),this.brownT>0&&(this.brownT-=e,g*=[.06,.6,.1,.35][Math.floor(this.t/.18)%4]),this.watchT>0&&(this.watchT-=e);let m=l?this.power:1,y=t&&t.power<20&&!t.blackout&&l?.8+.2*Math.sin(i*5.5):1,M=g*y*(.012+.988*m);if(o.uK.value.set(M,M*(.35+.65*m)+.004*(1-m),M*(.35+.65*m)+.01*(1-m)),this.key.intensity=this.key.userData.i*g*m,this.rim.intensity=this.rim.userData.i*g*m,this.amb.intensity=a.amb[1]*(.02+.98*m)*g,this.scene.environmentIntensity=(l?.5:1.1)*g*m,l){for(let X of["L","R"]){let Z=this.doors[X]=jt(this.doors[X],this.closed?.[X]?1:0,this.closed?.[X]?17:11,e),se=r["door"+X],Y=(1-Z)*2.3;se&&(se.position.y=se.userData.y0+Y,se.material.uniforms.uShift.value=-Y,se.visible=Z>.01),o["k"+X].value=this.lights[X],o.uShut.value[X==="L"?"x":"y"]=Z}let P=this.lights.L>this.lights.R?"L":"R",K=P==="L"?-1:1,U=this.lights[P];if(U>0&&!this.jump?(this.fill.position.set(K*2.62,2.35,-1.15),this.fill.color.set("#e2edff"),this.fill.intensity=13*U,this.rim.position.set(K*3.4,2.4,-3.5),this.rim.color.set("#a9c4ff"),this.rim.intensity=9*U,this.key.intensity=.4,this.amb.intensity=.25*U):this.jump||(this.fill.intensity=0),t&&t.hour!==void 0){let X=Math.floor(t.time/(t.length||270)*6*12)/12;X!==r.clockH&&(r.clockH=X,r.clock.userData.draw(X))}for(let X of r.lit)X.color.setRGB(o.uK.value.x*.2,o.uK.value.y*.085,o.uK.value.z*.075);r.fan.rotation.z-=e*21*Math.pow(m,2);for(let X of r.screens)X.material.uniforms.m.value||=this.rooms[X.userData.view]?.uni.tA.value||null,X.material.uniforms.t.value=i,X.material.uniforms.k.value=m>.5?this.brownT>0?.25:1:0,X.material.uniforms.e.value=jt(X.material.uniforms.e.value,this.watchT>0?1:0,14,e),X.material.uniforms.g.value=-c.yaw*.5}this.eyesOnly&&(this.amb.intensity=0,this.key.intensity=this.rim.intensity=0,this.scene.environmentIntensity=0,this.fill.position.set(2.25,1.35,-2),this.fill.color.set("#ff5a14"),this.fill.intensity=.05+.22*Math.max(0,Math.sin(i*3.1)));let x=this.jump,E=n.shake;if(!x&&this.wetL>0&&(this.lensT+=e*.35,this.wetL=Math.max(0,this.wetL-e*.07)),this.stepBlood(e),x&&(this.stepJump(x,e),E=x.t<x.pre?0:this.reduced?.004:.03*Math.max(.25,1.2-x.t+x.pre),n.flash=jt(n.flash,0,5,e)),this.ghost){let P=this.ghost;if(P.t-=e,P.t<=0&&P.lens&&(this.chars[P.kind].over=null,this.setView(this.view,!0)),P.t<=0||(P.lens?l:!l))this.chars[P.kind].root.visible=!1,this.ghost=null,n.stat=.8;else if(P.lens){this.hideAll();let K=h>1.1?.15:0;this.place(P.kind,[Math.sin(K)*-1.25-.1,-a.y-1.35,.05,"reach"],a.h-1.95);let U=this.chars[P.kind];U.shadow.visible=!1,U.over={head:[.05,Math.random()*.1,.25+Math.random()*.12],jaw:.75,neck:.05},this.key.position.set(0,a.h+.2,-a.y+.1),this.key.intensity=1.6,o.uK.value.multiplyScalar(.3),n.stat=Math.max(n.stat,.28),E=.02}else this.place(P.kind,[P.kind==="otto"?.95:-1.25,-2.55,P.kind==="otto"?-.3:.35,"reach"],0),this.key.position.set(P.kind==="otto"?.7:-.9,1,-1.3),this.key.intensity=2.6,this.amb.intensity=.12,o.uK.value.multiplyScalar(.45)}x?.cam&&!this.reduced&&(this.cam.rotation.z+=x.cam[0],this.cam.position.y+=x.cam[1],this.cam.rotation.x+=x.cam[2],this.cam.position.z-=x.cam[3]),E&&(this.cam.position.x+=(Math.random()-.5)*E,this.cam.position.y+=(Math.random()-.5)*E,this.cam.rotation.z+=(Math.random()-.5)*E*1.6),n.shake=jt(n.shake,0,7,e);for(let P of Object.values(this.chars))P.root.visible&&(P.eyeMat.emissiveIntensity=this.eyesOnly?Math.sin(i*3.1)>-.55?6:.2:x?3:this.isMenu?1.5:2.6,P.model.visible=!0,this.animate(P,e));this.dead&&t&&!l&&(n.stat=Math.max(n.stat,.82)),n.stat=jt(n.stat,0,5.5,e),n.fade=jt(n.fade,n.fadeT,7,e);let T=this.post.uniforms,b=!l&&!this.isMenu?1:0;T.uT.value=i%1e3,T.uCam.value=b,T.uStat.value=this.reduced?Math.min(.22,n.stat):n.stat,T.uFlash.value=n.flash,T.uFade.value=n.fade,T.uBl.value=this.wetL,T.uBt.value=Math.min(1.1,this.lensT),T.uAb.value=x&&x.t>x.pre?1+3.5*Math.exp(-(x.t-x.pre)*11):b?1.2:.8,T.uExp.value=(b?1.75:1.4)*this.bright,T.uVig.value=x?.95:.8;let A=this.r;A.info.reset(),A.setRenderTarget(this.rt),A.setClearColor("#000"),A.clear(),A.render(this.scene,this.cam);let G=(P,K)=>{this.fsQuad.material=P,A.setRenderTarget(K),A.render(this.fsScene,this.fsCam)},C=this.blur.uniforms;this.quality>0&&(C.tS.value=this.rt.texture,C.uTh.value=1.05,C.uD.value.set(1.6/this.b1.width,0),G(this.blur,this.b1),C.tS.value=this.b1.texture,C.uTh.value=0,C.uD.value.set(0,1.6/this.b1.height),G(this.blur,this.b2),C.tS.value=this.b2.texture,C.uD.value.set(3/this.b1.width,0),G(this.blur,this.b1),C.tS.value=this.b1.texture,C.uD.value.set(0,3/this.b1.height),G(this.blur,this.b2)),T.uBloom.value=this.quality>0?b?.24:.34:0,T.tS.value=this.rt.texture,T.tB.value=this.b2.texture,G(this.post,null)}};var wM=["ambiente","apagon","carne","carrera","crescendo","crujido0","crujido1","crujido2","golpe_susto","golpes","goteo","grito_bruno","grito_otto","grito_tiko","grito_tima","hora","interferencia","latido","nana","paso0","paso1","paso2","paso3","puerta_abre","puerta_cierra","respira","risa_bruno","risa_nina","senuelo","susurro0","susurro1","susurro2","tema_bruno","tema_otto","tema_tiko","tema_tima","toctoc","victoria"],wd=(s,e,t)=>Math.max(e,Math.min(t,s)),Pc=class{constructor(){this.ctx=null,this.volume=.7,this.muted=!1,this.loops={},this.raw={},this.buf={}}async fetch(e){this.base=e,await Promise.all(wM.map(async t=>{try{let i=await fetch(`${e}sfx/${t}.mp3`);i.ok&&(this.raw[t]=await i.arrayBuffer(),this.ctx&&await this.decode(t))}catch{}}))}async decode(e){let t=this.raw[e];if(t){delete this.raw[e];try{this.buf[e]=await this.ctx.decodeAudioData(t)}catch{return}(e==="ambiente"||e==="respira")&&this.bed(e),e.startsWith("tema_")&&this.theme(e)}}theme(e){this.loops[e]||!this.buf[e]||this.loop(e,(t,i,n)=>{let r=t.createBufferSource();r.buffer=this.buf[e],r.loop=!0;let a=this.panner(this.spot({bruno:.7,otto:.5,tima:-.6,tiko:-.8}[e.slice(5)],2));r.connect(i),n.disconnect(),n.connect(a),a.connect(this.master),a.connect(this.rev),r.start()})}bed(e){let t=this.loops[e==="ambiente"?"ambient":"breath"];if(!t||t.real)return;t.real=!0;for(let r of t.stops||[])try{r.disconnect()}catch{}let i=this.ctx.createBufferSource();i.buffer=this.buf[e],i.loop=!0;let n=this.ctx.createGain();n.gain.value=e==="ambiente"?.75:2.6,e==="respira"?(this.breathP=this.panner([0,0,.6]),i.connect(n).connect(this.breathP).connect(t.g)):i.connect(n).connect(t.g),i.start()}breathAt(e){let t=this.breathP,i=this.spot(e==="L"?-.8:.8,1.5),n=this.ctx?.currentTime;t?.positionX&&(t.positionX.setTargetAtTime(i[0],n,.1),t.positionZ.setTargetAtTime(i[2],n,.1))}spot(e,t=2.2){let i=wd(e,-1,1)*1.75;return[Math.sin(i)*t,0,-Math.cos(i)*t]}panner(e,t,i,n=0){let r=this.ctx,a=r.createPanner(),o=r.currentTime+n;return a.panningModel="HRTF",a.distanceModel="inverse",a.refDistance=1,a.rolloffFactor=.9,a.positionX?(["positionX","positionY","positionZ"].forEach((l,c)=>{a[l].setValueAtTime(e[c],o),t&&t.forEach((h,u)=>a[l].linearRampToValueAtTime(h[c],o+(u+1)/t.length*i))}),a):(a.setPosition(...e),a)}turn(e){this.yaw=e;let t=this.ctx;if(!t||Math.abs(e-(this._y??9))<.01)return;this._y=e;let i=t.listener,n=Math.sin(e),r=-Math.cos(e);i.forwardX?(i.forwardX.setTargetAtTime(n,t.currentTime,.03),i.forwardZ.setTargetAtTime(r,t.currentTime,.03)):i.setOrientation?.(n,0,r,0,1,0)}play(e,{g:t=1,pan:i=0,rate:n=1,t:r=0,lpf:a=0,at:o=null,path:l=null,dur:c=0}={}){if(!this.ctx||!this.buf[e])return!1;let h=this.ctx,u=h.createBufferSource(),d=h.createGain();u.buffer=this.buf[e],u.playbackRate.value=n,d.gain.value=t;let f=u;if(a){let p=h.createBiquadFilter();p.type="lowpass",p.frequency.value=a,f.connect(p),f=p}if(f.connect(d),f=d,i&&!o&&(o=this.spot(i),d.gain.value=t*1.9),o){let p=this.panner(o,l,c||this.buf[e].duration/n,r);f.connect(p),f=p}if(f.connect(this.fx),this.fxWet&&o){let p=h.createGain();p.gain.value=.16,f.connect(p).connect(this.fxWet)}return u.start(h.currentTime+r),u}start(){if(this.ctx){this.ctx.state==="suspended"&&!this.held&&this.ctx.resume().catch(()=>{});return}let e=window.AudioContext||window.webkitAudioContext;if(e)try{let t=this.ctx=new e;this.master=t.createGain();let i=t.createDynamicsCompressor(),n=t.createWaveShaper(),r=new Float32Array(1025);i.threshold.value=-6,i.knee.value=2,i.ratio.value=20,i.attack.value=.001,i.release.value=.14;for(let f=0;f<1025;f++)r[f]=.84*Math.tanh((f/512-1)/.84);n.curve=r;let a=t.createGain();a.gain.value=.72,this.master.connect(i).connect(a).connect(n).connect(t.destination);let o=t.sampleRate*2;this.noise=t.createBuffer(1,o,t.sampleRate);let l=this.noise.getChannelData(0);for(let f=0;f<o;f++)l[f]=Math.random()*2-1;let c=Math.floor(t.sampleRate*2.4),h=t.createBuffer(2,c,t.sampleRate);for(let f=0;f<2;f++){let p=h.getChannelData(f),_=0;for(let g=0;g<c;g++)_+=(Math.random()*2-1-_)*(.55-.45*(g/c)),p[g]=_*Math.pow(1-g/c,3.2)}this.rev=t.createConvolver(),this.rev.buffer=h;let u=t.createGain();u.gain.value=.9,this.rev.connect(u).connect(this.master),this.newBus();let d=new Float32Array(257);for(let f=0;f<257;f++){let p=f/128-1;d[f]=Math.tanh(p*5)}this.curve=d,this.apply();for(let f of Object.keys(this.raw))this.decode(f)}catch{this.ctx=null}}newBus(){this.fx=this.ctx.createGain(),this.fx.connect(this.master),this.fxWet=this.ctx.createGain(),this.fxWet.connect(this.rev)}cut(e=.05){if(this.ctx){for(let t of[this.fx,this.fxWet])t.gain.setTargetAtTime(0,this.ctx.currentTime,e),setTimeout(()=>t.disconnect(),1500);this.newBus()}}apply(){this.ctx&&this.master.gain.setTargetAtTime(this.muted?0:this.volume*this.volume*1.5,this.ctx.currentTime,.02)}set(e,t){this.volume=wd(e,0,1),this.muted=t,this.apply()}hold(e){this.held=e,this.ctx&&(e?this.ctx.suspend():this.ctx.resume()).catch(()=>{})}out(e,t=0,i=.25){let n=this.ctx,r=n.createGain();r.gain.value=e;let a=r;if(n.createStereoPanner){let o=n.createStereoPanner();o.pan.value=wd(t-(this.yaw||0)*.7,-1,1),r.connect(o),a=o}if(a.connect(this.fx),i){let o=n.createGain();o.gain.value=i,a.connect(o).connect(this.fxWet)}return r}env(e,t,i,n,r,a=1e-4){e.cancelScheduledValues(t),e.setValueAtTime(1e-4,t),e.exponentialRampToValueAtTime(Math.max(n,2e-4),t+i),e.exponentialRampToValueAtTime(a,t+i+r)}tone({f:e=220,to:t=null,type:i="sine",t:n=0,a:r=.005,d:a=.2,g:o=.2,pan:l=0,wet:c=.25,vib:h=0,vibF:u=6,dist:d=!1,lp:f=0}){if(!this.ctx)return;let p=this.ctx,_=p.currentTime+n,g=p.createOscillator(),m=p.createGain();if(g.type=i,g.frequency.setValueAtTime(e,_),t&&g.frequency.exponentialRampToValueAtTime(Math.max(1,t),_+r+a),h){let M=p.createOscillator(),x=p.createGain();M.frequency.value=u,x.gain.value=h,M.connect(x).connect(g.frequency),M.start(_),M.stop(_+r+a+.05)}this.env(m.gain,_,r,o,a);let y=g;if(d){let M=p.createWaveShaper();M.curve=this.curve,y.connect(M),y=M}if(f){let M=p.createBiquadFilter();M.type="lowpass",M.frequency.value=f,y.connect(M),y=M}y.connect(m).connect(this.out(1,l,c)),g.start(_),g.stop(_+r+a+.05)}hiss({t:e=0,a:t=.002,d:i=.15,g:n=.3,f:r=1e3,to:a=null,q:o=.8,type:l="bandpass",pan:c=0,wet:h=.25,rate:u=1}){if(!this.ctx)return;let d=this.ctx,f=d.currentTime+e,p=d.createBufferSource(),_=d.createBiquadFilter(),g=d.createGain();p.buffer=this.noise,p.loop=!0,p.playbackRate.value=u,_.type=l,_.Q.value=o,_.frequency.setValueAtTime(r,f),a&&_.frequency.exponentialRampToValueAtTime(a,f+t+i),this.env(g.gain,f,t,n,i),p.connect(_).connect(g).connect(this.out(1,c,h)),p.start(f,Math.random()),p.stop(f+t+i+.05)}loop(e,t){if(!this.ctx)return null;if(this.loops[e])return this.loops[e];let i=this.ctx.createGain();i.gain.value=0;let n=this.ctx.createGain();n.connect(i);let r=[n];return t(this.ctx,n,i),this.loops[e]={g:i,stops:r,v:0}}level(e,t,i=.3){let n=this.loops[e];!n||n.v===t||(n.v=t,n.g.gain.setTargetAtTime(t,this.ctx.currentTime,i))}ensureLoops(){if(!this.ctx||this.loops.ambient)return;let e=(t,i,n,r,a="bandpass",o=1)=>{let l=t.createBufferSource(),c=t.createBiquadFilter();return l.buffer=this.noise,l.loop=!0,l.playbackRate.value=o,c.type=a,c.frequency.value=n,c.Q.value=r,l.connect(c).connect(i),l.start(),c};this.loop("ambient",(t,i,n)=>{n.connect(this.master),n.connect(this.rev);for(let[a,o]of[[41,.5],[41.6,.45],[61.5,.18],[87.3,.07]]){let l=t.createOscillator(),c=t.createGain(),h=t.createOscillator(),u=t.createGain();l.type="sine",l.frequency.value=a,c.gain.value=o,h.frequency.value=.03+Math.random()*.06,u.gain.value=o*.5,h.connect(u).connect(c.gain),l.connect(c).connect(i),l.start(),h.start()}let r=t.createGain();r.gain.value=.16,r.connect(i),e(t,r,180,.4,"lowpass",.5)}),this.loop("fan",(t,i,n)=>{n.connect(this.master);let r=t.createGain();r.gain.value=.5;let a=t.createOscillator(),o=t.createGain();a.frequency.value=11,o.gain.value=.14,a.connect(o).connect(r.gain),a.start(),r.connect(i),e(t,r,420,.7);let l=t.createOscillator(),c=t.createGain();l.type="triangle",l.frequency.value=118,c.gain.value=.05,l.connect(c).connect(i),l.start()}),this.loop("buzz",(t,i,n)=>{n.connect(this.master);for(let r of[100,200,300,500]){let a=t.createOscillator(),o=t.createGain();a.type="sawtooth",a.frequency.value=r,o.gain.value=14/r,a.connect(o).connect(i),a.start()}}),this.loop("cam",(t,i,n)=>{n.connect(this.master),e(t,i,5200,.5);let r=t.createOscillator(),a=t.createGain();r.frequency.value=7800,a.gain.value=.04,r.connect(a).connect(i),r.start()}),this.loop("breath",(t,i,n)=>{n.connect(this.master),n.connect(this.rev);let r=t.createGain();r.gain.value=.45;let a=t.createOscillator(),o=t.createGain();a.frequency.value=.42,o.gain.value=.45,a.connect(o).connect(r.gain),a.start(),r.connect(i),e(t,r,620,2.2,"bandpass",.7)}),this.loop("dread",(t,i,n)=>{n.connect(this.rev),n.connect(this.master);for(let r of[233,247,262,277.5]){let a=t.createOscillator(),o=t.createGain(),l=t.createOscillator(),c=t.createGain();a.type="sawtooth",a.frequency.value=r,o.gain.value=.05,l.frequency.value=.2+Math.random()*.5,c.gain.value=4,l.connect(c).connect(a.frequency);let h=t.createBiquadFilter();h.type="lowpass",h.frequency.value=900,a.connect(h).connect(o).connect(i),a.start(),l.start()}});for(let t of["ambiente","respira"])this.buf[t]&&this.bed(t)}hush(e=.1){for(let t in this.loops)this.level(t,0,e)}click(){this.tone({f:1200,to:700,type:"square",d:.03,g:.05,wet:0})}hover(){this.tone({f:640,type:"triangle",d:.03,g:.03,wet:0})}denied(){this.tone({f:150,type:"square",d:.12,g:.08,lp:700}),this.tone({f:120,type:"square",t:.12,d:.14,g:.08,lp:700})}door(e,t){if(this.play(t?"puerta_cierra":"puerta_abre",{pan:e==="L"?-.75:.75,g:t?1.1:.6}))return;let i=e==="L"?-.75:.75;this.hiss({d:.24,g:.35,f:t?900:400,to:t?300:1100,pan:i,q:1.5}),this.tone({f:70,to:32,t:t?.2:.02,d:.35,g:t?.8:.3,pan:i}),this.hiss({t:t?.2:.22,d:.14,g:t?.8:.25,f:240,type:"lowpass",pan:i}),this.tone({f:410,to:380,type:"square",t:t?.2:.25,d:.18,g:.05,pan:i,wet:.5})}strain(e,t){let i=e==="L"?-.8:.8;this.play("crujido0",{pan:i,g:.7,rate:t?.7:1.5}),this.tone({f:t?190:120,to:t?48:210,type:"sawtooth",a:.05,d:t?.9:1.1,g:.09,pan:i,lp:1600,vib:9,vibF:24,wet:.4})}light(e,t){let i=e==="L"?-.6:.6;this.hiss({d:.02,g:.3,f:3e3,pan:i}),t&&this.tone({f:100,type:"sawtooth",d:.12,g:.09,pan:i,lp:1200})}steps(e,t=4,i=1,n=.42){if(this.buf.paso0){for(let r=0;r<t;r++)this.play("paso"+Math.floor(Math.random()*4),{pan:e,g:i*(.85+Math.random()*.3),rate:.9+Math.random()*.2,t:r*n+Math.random()*.05,lpf:i<.5?900:0});return}for(let r=0;r<t;r++){let a=r*n+Math.random()*.04;this.tone({f:68+Math.random()*10,to:34,t:a,d:.2,g:.55*i,pan:e,wet:.6}),this.hiss({t:a,d:.06,g:.2*i,f:330,type:"lowpass",pan:e,wet:.6}),this.tone({f:900+Math.random()*500,type:"triangle",t:a+.09,d:.07,g:.02*i,pan:e,wet:.7})}}run(){if(!this.play("carrera",{g:2.6,at:[-5.5,0,-6],path:[[-4,0,-3.5],[-2.6,0,-1.4],[-1.7,0,-.9]],dur:3.7}))for(let e=0;e<17;e++){let t=e/17,i=e*.205,n=-.95+.25*t;this.tone({f:95,to:40,t:i,d:.12,g:.15+.75*t,pan:n,wet:.5}),this.hiss({t:i,d:.05,g:.1+.4*t,f:700,pan:n,wet:.5})}}bang(e){if(!this.play("golpes",{pan:e==="R"?.75:-.75,g:1.25}))for(let t=0;t<4;t++){let i=t*.23;this.tone({f:88,to:30,t:i,d:.4,g:1,pan:-.8,wet:.6}),this.hiss({t:i,d:.18,g:.8,f:500,type:"lowpass",pan:-.8,wet:.6}),this.tone({f:233,to:190,type:"square",t:i,d:.3,g:.1,pan:-.8,wet:.6})}}monitor(e){this.hiss({d:.18,g:.2,f:e?700:2600,to:e?3600:500,wet:0}),this.tone({f:e?240:900,to:e?1500:120,type:"triangle",d:.14,g:.06,wet:0})}cam(){this.hiss({d:.09,g:.2,f:3800,wet:0}),this.tone({f:1760,type:"square",d:.03,g:.03,wet:0})}glitch(){if(!this.play("interferencia",{g:.45,rate:.8+Math.random()*.5})){for(let e=0;e<7;e++)this.hiss({t:e*.06+Math.random()*.03,d:.04,g:.28,f:800+Math.random()*5e3,q:3,wet:0});this.tone({f:90,type:"square",d:.4,g:.06,vib:60,vibF:27,wet:0})}}lure(e){if(this.play("senuelo",{g:.6})){e&&this.steps(.3,3,.35,.36);return}[659,784,988,784,1175].forEach((t,i)=>{this.tone({f:t,type:"square",t:i*.13,d:.16,g:.06,wet:.7,lp:2600}),this.tone({f:t*1.007,type:"triangle",t:i*.13,d:.3,g:.09,wet:.7})}),e&&this.steps(0,3,.35,.36)}laugh(e=0){this.play("risa_bruno",{pan:e,g:.7,rate:.9+Math.random()*.12})||[0,.2,.38,.55,.75].forEach((t,i)=>{this.tone({f:105-i*7,to:72-i*5,type:"sawtooth",t,a:.02,d:.14,g:.22,pan:e,wet:.9,lp:520,vib:9,vibF:30}),this.hiss({t,d:.12,g:.07,f:500,pan:e,wet:.9})})}creak(){if(this.play("crujido"+Math.floor(Math.random()*3),{pan:Math.random()*2-1,g:.35}))return;let e=Math.random()*2-1;Math.random()<.5?this.tone({f:170+Math.random()*90,to:120,type:"sawtooth",a:.15,d:.7,g:.025,pan:e,wet:1,vib:20,vibF:13,lp:1400}):this.steps(e,1,.25)}sting(){this.play("golpe_susto",{g:.95,rate:.95+Math.random()*.1})||([196,207.6,277.2,293.7].forEach(e=>this.tone({f:e*2,type:"sawtooth",a:.01,d:1.1,g:.09,wet:.8,lp:2600})),this.tone({f:60,to:40,d:.8,g:.7}))}heart(e=1){this.play("latido",{g:.9*e})||(this.tone({f:58,to:38,d:.13,g:.5*e,wet:0}),this.tone({f:52,to:34,t:.17,d:.16,g:.38*e,wet:0}))}powerDown(){if(this.buf.apagon){this.hush(.25),this.play("apagon",{g:1.1});return}this.hush(.25),this.tone({f:220,to:18,type:"sawtooth",d:2.6,g:.3,lp:900}),this.tone({f:60,to:22,d:1.6,g:.9}),this.hiss({d:.3,g:.6,f:300,type:"lowpass"})}musicBox(e=0){if(this.play("nana",{pan:.6,g:.8,t:e}))return;let t=[[587,0],[698,.5],[880,1],[831,1.75],[698,2.25],[587,2.75],[554,3.5],[659,4],[784,4.5],[698,5.25],[587,5.75],[440,6.25],[466,7],[587,7.5],[698,8],[659,8.75],[554,9.25],[587,10]];this.box=t.map(([i,n])=>this.tone({f:i*(1-n*.004),t:n*.92,d:1.5,g:.16,pan:.65,wet:.8,type:"triangle"})||this.tone({f:i*3.01,t:n*.92,d:.4,g:.03,pan:.65,wet:.8}))}scream(e){if(this.buf["grito_"+e]){this.hush(.02),this.cut(.01);let i={bruno:[1.8,0,-1.2],tima:[0,-1.2,-.8],otto:[0,1.8,-.4],tiko:[-2.4,0,-1.6]}[e];this.play("grito_"+e,{g:1,at:i,path:[[i[0]*.2,i[1]*.2,-.8],[0,0,-.7],[0,0,-.6]],dur:.6}),this.play("grito_"+e,{g:.32}),this.play("golpe_susto",{g:.55,rate:.8}),this.flesh(.42);return}this.hush(.02),this.cut(.01);let t={bruno:150,tima:420,otto:610,tiko:230}[e]||200;for(let[i,n,r]of[[1,.5,40],[1.51,.4,70],[2.13,.35,90],[.5,.5,20]])this.tone({f:t*i,to:t*i*.62,type:"sawtooth",a:.01,d:1.55,g:n,vib:r,vibF:31+i*7,dist:!0,wet:.2});if(this.hiss({a:.005,d:1.4,g:.9,f:2400,to:700,q:.4,wet:.2}),this.tone({f:48,to:30,d:1.2,g:1}),e==="tima")for(let i=0;i<12;i++)this.tone({f:540,to:400,type:"sawtooth",t:i*.09,d:.07,g:.35,dist:!0});e==="otto"&&this.tone({f:1900,to:900,type:"square",d:1.1,g:.2,vib:200,vibF:18})}hour(){this.play("hora",{g:.35})||[392,523].forEach((e,t)=>this.tone({f:e,t:t*.5,d:1.8,g:.09,wet:1}))}win(){this.play("victoria",{g:.8})||[[523,0],[659,.32],[784,.64],[1047,1.1],[784,1.6],[1047,1.95],[1319,2.4]].forEach(([e,t])=>{this.tone({f:e,t,d:1.7,g:.16,wet:.8}),this.tone({f:e*2.01,t,d:.7,g:.05,wet:.8})})}medal(){[880,1109,1319,1760].forEach((e,t)=>this.tone({f:e,type:"triangle",t:t*.08,d:.35,g:.09,wet:.5}))}voices(e,t){let i=t==="fin"?["fin_ask_0","fin_off_0","fin_stay_0"]:e[t].map((n,r)=>`${t}_${r}`);for(let n of i){let r="voz_"+n;this.buf[r]||this.raw[r]||fetch(`${this.base}sfx/${r}.mp3`).then(a=>a.ok?a.arrayBuffer():null).then(a=>{if(a&&(this.raw[r]=a,this.ctx))return this.decode(r)}).catch(()=>{})}}say(e){this.hangUp();let t=this.play(e,{g:.95,dry:!0});return t?(this.voice=t,this.buf[e].duration):0}hangUp(){try{this.voice?.stop()}catch{}this.voice=null}whisper(e=Math.random()-.5){let t=e<0?-1:1;this.play("susurro"+Math.floor(Math.random()*3),{g:.4,at:[.28*t,0,.1],path:[[.16*t,0,.3],[-.16*t,0,.3],[-.24*t,0,.02]]})}nape(){this.play("respira",{g:.75,rate:1.12,at:[.05,0,.32],path:[[.12,0,.2]]})}overhead(){for(let e=0;e<7;e++)this.play("paso"+e%4,{g:1.5,t:e*.5+(e>4?.5:0),rate:.85,lpf:1500,at:[-2.4+e*.75,2.2,-.6+e*.15]})}crawl(e){let t=this.spot(e,4),i=this.spot(e*.8,1.6);for(let n=0;n<11;n++){let r=n/10;this.play("crujido"+n%3,{g:.5,rate:2.2+Math.random()*.8,t:n*.17+Math.random()*.05,at:[t[0]+(i[0]-t[0])*r,-.8,t[2]+(i[2]-t[2])*r]})}}drip(e){this.play("goteo",{g:.7,at:this.spot(e,1.8)})}knock(e){this.play("toctoc",{g:1.4,at:this.spot(e,1.6)})}child(e){this.play("risa_nina",{g:.9,rate:.85+Math.random()*.1,at:this.spot(e,3),path:[[e*.5,0,1.2],this.spot(-e,3)]})}riser(){return this.play("crescendo",{g:.75})}flesh(e=0){this.play("carne",{g:.9,t:e,at:[0,-.1,-.5]})}blip(){this.tone({f:300+Math.random()*120,type:"square",d:.035,g:.022,wet:.05,lp:1500})}ring(){for(let e of[0,1.1])for(let t=0;t<9;t++)this.tone({f:t%2?480:620,type:"triangle",t:e+t*.06,d:.06,g:.07,wet:.4})}};var Fr=bt.map(s=>s.room),Ym=Object.fromEntries(bt.map(s=>[s.room,s.name])),ks=["bruno","tima","otto"],Ur=(s,e,t)=>Math.max(e,Math.min(t,s)),zi=s=>Math.round(s*10)/10,Fn=s=>Math.round(s*100)/100,Un={stage:["dining"],dining:["stage","reef","hallL","hallR","kitchen"],reef:["dining","hallL"],hallL:["dining","reef","cornerL"],cornerL:["hallL"],hallR:["dining","kitchen"],kitchen:["dining","hallR"]},Td={hallL:"DL",cornerL:"DL",hallR:"DR"},TM={DL:"hallL",DR:"hallR"},Li=class{constructor({ids:e,names:t={},rng:i=Math.random,round:n=0,opts:r={}}){this.ids=[...e],this.names=t,this.rng=i,this.round=n,this.opts=r,this.time=0,this.result=null,this.ev=Object.fromEntries(e.map(a=>[a,[]])),this.think=Object.fromEntries(e.map(a=>[a,1+i()])),this.mem=Object.fromEntries(e.map(a=>[a,{}]))}between(e,t){return e+this.rng()*(t-e)}pick(e){return e[Math.floor(this.rng()*e.length)]}shuffle(e){e=[...e];for(let t=e.length-1;t>0;t--){let i=Math.floor(this.rng()*(t+1));[e[t],e[i]]=[e[i],e[t]]}return e}others(e){return this.ids.filter(t=>t!==e)}emit(e,t,i={}){for(let n of e?[].concat(e):this.ids)this.ev[n]?.push({type:t,...i})}take(e){let t=this.ev[e];return this.ev[e]=[],t}name(e){return this.names[e]||e}end(e,t,i={}){this.result||(this.result={winners:e,text:t,...i})}ready(e,t,i){return(this.think[e]-=t)>0?!1:(this.think[e]=i*(.8+this.rng()*.4),!0)}pre(){}};function kc(s,{camOpen:e=!1,cam:t=0,can:i,hideP:n=!1,extra:r={}}){let a=e?bt[t].room:null,o={};for(let l of wt){let c=s.c[l],h=c.at===a||c.at==="DL"||c.at==="DR"||l==="tiko"&&c.at==="hallL";o[l]={at:h?c.at:"?",wait:Fn(c.wait||0),stage:c.stage||0,run:Fn(c.run||0),hits:c.hits||0}}return{time:zi(s.time),hour:s.hour,length:s.length,power:zi(s.power),hideP:n,door:{...s.door},light:{...s.light},camOpen:e,cam:t,c:o,levels:s.levels,lureCd:zi(s.lureCd),lures:s.lures,blackout:s.blackout?{stage:s.blackout.stage}:null,heat:s.heat||{L:0,R:0},jam:s.jam||{L:0,R:0},fault:s.fault||null,can:i,...r}}var zn={bruno:["Cornada","Golpea la puerta cerrada y le quita un 7 % de energ\xEDa.",15],tiko:["Mordisco al cable","Apaga la c\xE1mara que est\xE9 mirando durante 6 segundos.",16],tima:["Timple mudo","Durante 8 segundos andas sin ruido y el se\xF1uelo no te afecta.",18],otto:["Ojos fijos","Funde las luces de los pasillos durante 6 segundos.",18]},Ed=4,Rd=class extends Li{constructor(e){super(e);let t=this.ids.length;this.guard=this.ids[this.round%t],this.hunt=this.others(this.guard),this.who={},this.hunt.forEach((i,n)=>{this.who[i]=["bruno","tiko"][n]}),Object.assign(this,{power:100,door:{L:!1,R:!1},light:{L:!1,R:!1},camOpen:!1,cam:0,lureCd:0,lures:0,hour:0,length:150,blackout:null,dark:0,cut:0,levels:Object.fromEntries(wt.map(i=>[i,0]))}),this.build()}build(){this.c=Object.fromEntries(wt.map(e=>[e,{at:"fuera"}])),this.h={};for(let e of this.hunt){let t=this.who[e];this.h[e]={at:t==="tiko"?"reef":"stage",cd:7,pow:14,door:0,lit:0,mute:0},this.levels[t]=10,this.place(e)}}place(e){let t=this.h[e],i=this.who[e];this.c[i]={at:t.at,wait:t.door?Math.max(0,Ed-t.door):3,stage:0,run:9}}pre(e,t){t.a==="pj"&&this.who[e]&&zn[t.k]&&!Object.values(this.who).includes(t.k)&&(this.levels[this.who[e]]=0,this.who[e]=t.k,this.build())}atDoor(e){return this.hunt.find(t=>this.h[t].at==="D"+e)}get usage(){return this.blackout?0:+this.door.L+ +this.door.R+ +this.light.L+ +this.light.R+ +this.camOpen}get fault(){return this.cut>0?{cam:this.cutCam,fix:0}:null}seen(e){return this.camOpen&&!(this.cut>0&&this.cutCam===this.cam)&&bt[this.cam].room===this.h[e].at}input(e,t){if(this.result)return;if(e===this.guard){if(this.blackout)return;let n=t.s==="R"?"R":"L";if(t.a==="door")this.door[n]=!this.door[n],this.emit(null,"door",{side:n,closed:this.door[n]});else if(t.a==="light"){if(this.dark>0)return this.emit(e,"stuck",{side:n,luz:1});let r=!this.light[n];this.light={L:!1,R:!1,[n]:r},this.emit(e,"light",{side:n,on:r});let a=this.atDoor(n);r&&a&&(this.emit(e,"reveal",{side:n,who:this.who[a]}),this.emit(a,"visto"))}else if(t.a==="cam"&&!!t.on!==this.camOpen)this.camOpen=!!t.on,t.on&&(this.light={L:!1,R:!1}),this.emit(e,"monitor",{open:this.camOpen});else if(t.a==="pick"&&bt[t.i])this.cam=t.i,this.emit(e,"cam",{i:t.i});else if(t.a==="lure"&&this.camOpen&&!this.fault&&this.lureCd<=0){let r=bt[this.cam].room,a=[];this.lureCd=jr+2,this.power=Math.max(.1,this.power-1.5);for(let o of this.hunt){let l=this.h[o];l.mute<=0&&(Un[r].includes(l.at)||Td[r]===l.at)&&(this.go(o,r,5),this.emit(o,"arrastrado",{room:r}),a.push(this.who[o]))}this.emit(e,"lure",{room:r,moved:a})}return}let i=this.h[e];if(i){if(t.a==="go"&&i.cd<=0){if(!(i.at[0]==="D"&&i.at.length===2?[TM[i.at]]:[...Un[i.at],...Td[i.at]?[Td[i.at]]:[]]).includes(t.r))return;if(t.r.length===2&&this.atDoor(t.r[1]))return this.emit(e,"ocupada");this.go(e,t.r,this.who[e]==="tiko"?5:5.6)}else if(t.a==="in"&&i.at.length===2&&i.door>=Ed&&!this.door[i.at[1]])this.emit(null,"attack",{who:this.who[e]}),this.end(this.hunt,`${this.name(e)} ha entrado por la puerta ${i.at[1]==="L"?"izquierda":"derecha"}.`,{by:this.who[e],scare:[this.guard]});else if(t.a==="pow"&&i.pow<=0){let n=this.who[e];if(n==="bruno"){if(i.at.length!==2||!this.door[i.at[1]])return this.emit(e,"no",{txt:"Necesitas una puerta cerrada delante."});this.power=Math.max(.1,this.power-7),this.emit(this.guard,"bang",{drain:7,side:i.at[1]})}else n==="tiko"?(this.cut=6,this.cutCam=this.cam,this.emit(this.guard,"fault",{cam:this.cam})):n==="tima"?i.mute=8:(this.dark=6,this.light={L:!1,R:!1},this.emit(this.guard,"fundido"));i.pow=zn[n][2],this.emit(e,"poder",{k:n})}}}go(e,t,i){let n=this.h[e],r=this.who[e],a=n.at;if(n.at=t,n.cd=i,n.door=n.lit=0,this.place(e),this.emit(this.hunt,"mueve",{p:e,to:t}),n.mute>0)return;let o=this.camOpen&&[a,t].includes(bt[this.cam].room);(t.length===2||a.length===2||o)&&this.emit(this.guard,"move",{who:r,from:a,to:t})}tick(e){if(this.result)return;this.time+=e;let t=Math.min(6,Math.floor(this.time/(this.length/6)));if(t!==this.hour){if(this.hour=t,t>=6)return this.end([this.guard],`Son las 6. ${this.name(this.guard)} ha aguantado.`);this.emit(null,"hour",{hour:t})}this.lureCd=Math.max(0,this.lureCd-e),this.cut>0&&(this.cut-=e)<=0&&this.emit(this.guard,"fixed",{cam:this.cutCam}),this.dark=Math.max(0,this.dark-e),this.blackout||(this.power-=(.15+this.usage*.2)*e,this.power<=0&&(this.power=0,this.door={L:!1,R:!1},this.light={L:!1,R:!1},this.camOpen=!1,this.blackout={stage:0},this.emit(null,"blackout")));for(let i of this.hunt){let n=this.h[i];if(n.cd=Math.max(0,n.cd-e*(this.seen(i)?.4:1)),n.pow=Math.max(0,n.pow-e),n.mute=Math.max(0,n.mute-e),n.at.length===2){n.door+=e;let r=n.at[1],a=this.door[r];n.lit=a&&this.light[r]?n.lit+e:0,(n.lit>1||a&&n.door>13)&&(this.emit(i,"fuera"),this.go(i,"stage",6))}this.place(i)}}view(e){let t={rol:e===this.guard?"guardia":"muneco",guard:this.guard,who:this.who};if(e===this.guard)return{...t,noche:kc(this,{camOpen:this.camOpen,cam:this.cam,can:{door:1,light:1,cam:1,lure:1}})};let i=this.h[e];return{...t,yo:this.who[e],h:{at:i.at,cd:zi(i.cd),pow:zi(i.pow),mute:zi(i.mute),door:Fn(Math.min(1,i.door/Ed)),seen:this.seen(e),shut:i.at.length===2?this.door[i.at[1]]:null,lit:i.at.length===2&&this.light[i.at[1]]},socio:this.hunt.filter(n=>n!==e).map(n=>({p:n,k:this.who[n],at:this.h[n].at})),hour:this.hour,quedan:Math.ceil(this.length-this.time),power:Math.ceil(this.power),apagon:!!this.blackout}}bot(e,t){let i=this.mem[e];if(e===this.guard){for(let c of["L","R"]){if(!this.atDoor(c)){i[c]=null;continue}(i[c]===null||i[c]===void 0)&&(i[c]=this.rng()<.9?.7+this.rng()*1.1:99),i[c]-=t,i[c]<=0&&i[c]>-1&&(i[c]=-2,this.door[c]||this.input(e,{a:"door",s:c}),this.light[c]||this.input(e,{a:"light",s:c}))}if(!this.ready(e,t,.55))return;i.i=((i.i||0)+1)%7;let o=i.i<3?"L":"R",l=this.atDoor(o);if(i.i===6)return this.input(e,{a:"cam",on:!0}),this.input(e,{a:"pick",i:Math.floor(this.rng()*7)});this.camOpen&&this.input(e,{a:"cam",on:!1}),i.i%3===0?this.light[o]||this.input(e,{a:"light",s:o}):i.i%3===1?l&&!this.door[o]&&this.rng()<.85?this.input(e,{a:"door",s:o}):!l&&this.door[o]&&this.input(e,{a:"door",s:o}):this.light[o]&&!(l&&this.door[o])&&this.input(e,{a:"light",s:o});return}if(!this.ready(e,t,.7))return;let n=this.h[e],r=this.who[e];if(n.pow<=0&&(r!=="bruno"||n.at.length===2&&this.door[n.at[1]])&&this.input(e,{a:"pow"}),n.at.length===2){this.input(e,{a:"in"});return}if(n.cd>0)return;let a=r==="bruno"||r==="otto"?{stage:"dining",dining:"hallR",kitchen:"hallR",hallR:"DR",hallL:"cornerL",cornerL:"DL",reef:"dining"}:{stage:"dining",dining:"hallL",reef:"hallL",hallL:this.rng()<.5?"DL":"cornerL",cornerL:"DL",kitchen:"dining",hallR:"DR"};this.input(e,{a:"go",r:a[n.at]})}},Ic=class extends fs{constructor(e){super(e),this.eyes={}}watching(e){return Object.entries(this.eyes).some(([t,i])=>i!==null&&!this.blind?.(t,i)&&bt[i].room===e)}get cams(){return Object.values(this.eyes).filter(e=>e!==null).length}get usage(){return this.blackout?0:+this.door.L+ +this.door.R+ +this.light.L+ +this.light.R+Math.min(1,this.cams)}lureAt(e){this.camOpen=!0,this.cam=e;let t=this.fault;this.fault=null;let i=this.lure();return this.camOpen=!1,this.fault=t,i}},EM=4,Ud=(s,e)=>Array.from({length:e},()=>Math.floor(s.rng()*EM)),Oc={camaras:"Las c\xE1maras",puertas:"Las puertas",luces:"Las luces",senuelo:"El se\xF1uelo"},Dc=class extends Li{constructor(e){super(e);let t=Ur(Number(this.opts.nivel)||2,1,5);this.nivel=t,this.g=new Ic({night:7,levels:{1:{bruno:0,tima:5,otto:3,tiko:0},2:{bruno:2,tima:6,otto:4,tiko:3},3:{bruno:4,tima:8,otto:6,tiko:5},4:{bruno:6,tima:10,otto:8,tiko:7},5:{bruno:9,tima:13,otto:11,tiko:9}}[t],rng:this.rng,rules:{},hourSeconds:25,drain:2.1}),this.g.power=Ur(Number(this.opts.energia)||80,40,100);let i=this.ids.length;this.rol={},["vigia","puertas","ingeniero"].forEach((n,r)=>{this.rol[n]=this.ids[(r+this.round)%i]}),this.cam=0,this.open=!0,this.fallos=[],this.nextF=14,this.gen={t:0,z:.55,w:.2,v:.62,stall:0,combo:0},this.swap=this.opts.relevo?25:0,this.eyes(),this.g.blind=()=>this.has("camaras"),this.emit(this.rol.vigia,"monitor",{open:!0})}eyes(){this.g.eyes={[this.rol.vigia]:this.open?this.cam:null}}has(e){return this.fallos.some(t=>t.f===e)}roles(e){return Object.keys(this.rol).filter(t=>this.rol[t]===e)}needle(){let e=this.gen.t*this.gen.v%2;return e<1?e:2-e}input(e,t){if(this.result||!this.g.active)return;let i=this.roles(e),n=this.g,r=t.s==="R"?"R":"L";if(i.includes("vigia")&&(t.a==="pick"&&bt[t.i]&&(this.cam=t.i,this.eyes(),this.emit(e,"cam",{i:t.i})),t.a==="lure")){if(this.has("senuelo")||this.has("camaras")||n.lureCd>0)return this.emit(e,"no",{txt:"El se\xF1uelo no responde."});n.lureAt(this.cam)}if(i.includes("puertas")){if(t.a==="door"){if(this.has("puertas"))return this.emit(e,"stuck",{side:r});n.toggleDoor(r)}if(t.a==="light"){if(this.has("luces"))return this.emit(e,"stuck",{side:r,luz:1});n.toggleLight(r)}}if(i.includes("ingeniero")){let a=this.gen;if(t.a==="dar"&&a.stall<=0){let o=this.needle();Number.isFinite(t.x)&&Math.abs(t.x-o)<.3&&(o=Ur(t.x,0,1)),Math.abs(o-a.z)<=a.w/2+.01?(a.combo++,n.power=Math.min(100,n.power+3+Math.min(3,a.combo*.5)),a.z=this.between(.15,.85),a.w=Math.max(.1,.2-a.combo*.012),a.v=Math.min(1.25,.62+a.combo*.06),this.emit(e,"carga",{ok:1,combo:a.combo})):(a.combo=0,a.w=.2,a.v=.62,a.stall=1.4,n.power=Math.max(.5,n.power-1),this.emit(e,"carga",{ok:0}))}if(t.a==="tecla"){let o=this.fallos[0];if(!o)return;o.seq[o.i]===t.k?(o.i++,this.emit(e,"cable",{ok:1}),o.i>=o.seq.length&&(this.fallos.shift(),this.emit(null,"arreglado",{f:o.f}))):(o.i=0,this.emit(e,"cable",{ok:0}))}}}tick(e){if(this.result)return;this.time+=e;let t=this.g;if(t.tick(e),this.gen.stall=Math.max(0,this.gen.stall-e),this.gen.stall<=0&&(this.gen.t+=e),t.active){if((this.nextF-=e)<=0){this.nextF=this.between(19,28)-this.nivel*2;let i=Object.keys(Oc).filter(n=>!this.has(n));if(this.fallos.length<2){let n=this.pick(i);this.fallos.push({f:n,seq:Ud(this,4+Math.floor(this.nivel/2)),i:0}),this.emit(null,"falla",{f:n})}}if(this.swap&&(this.swap-=e)<=0){this.swap=25;let i=this.rol,n=["vigia","puertas","ingeniero"];this.rol={vigia:i.ingeniero,puertas:i.vigia,ingeniero:i.puertas},this.eyes(),this.gen.combo=0;for(let r of n)this.emit(this.rol[r],"relevo",{rol:r})}}this.pass(t.drain()),t.result&&(t.result.type==="win"?this.end(this.ids,"Son las 6. Hab\xE9is sobrevivido los tres."):this.end([],t.result.blackout?"Os quedasteis sin energ\xEDa y Bruno os encontr\xF3.":`${{bruno:"Bruno ha entrado por la derecha.",otto:"Otto ha entrado por la derecha.",tima:"Tima ha entrado por la izquierda.",tiko:"Tiko ha llegado corriendo por la izquierda."}[t.result.by]}`,{by:t.result.by,scare:this.ids}))}pass(e){for(let t of e){let{type:i,...n}=t;if(i!=="win")if(["light","reveal"].includes(i))this.emit(this.rol.puertas,i,n);else if(i==="move"){(n.to[0]==="D"&&n.to.length===2||n.from.length===2)&&this.emit([...new Set([this.rol.puertas,this.rol.ingeniero])],i,n);let r=bt[this.cam].room;(n.from===r||n.to===r)&&this.emit(this.rol.vigia,i,n)}else i==="stage"?this.emit(this.rol.vigia,i,n):i==="lure"?this.emit(this.rol.vigia,i,n):this.emit(null,i,n)}}view(e){let t=this.roles(e),i=this.g,n={rol:t[0],roles:t,quien:this.rol,fallos:this.fallos.map(o=>o.f),swap:this.swap?Math.ceil(this.swap):0};if(t.includes("ingeniero")&&t.length===1){let o=this.fallos[0],l=this.gen;return{...n,power:Math.ceil(i.power),hour:i.hour,usage:i.usage,gen:{x:Fn(this.needle()),t:Fn(l.t),v:Fn(l.v),z:Fn(l.z),w:Fn(l.w),stall:zi(l.stall),combo:l.combo},cable:o?{f:o.f,seq:o.seq,i:o.i}:null,apagon:!!i.blackout}}let r=t.includes("vigia"),a=r?{cam:1,lure:1,solo:1}:{door:1,light:1};return{...n,noche:kc(i,{camOpen:r&&!i.blackout&&!i.result,cam:this.cam,can:a,hideP:!0,extra:r&&this.has("camaras")?{fault:{cam:this.cam,fix:0,ajena:1}}:{}})}}bot(e,t){if(!this.ready(e,t,.42))return;let i=this.roles(e),n=this.g,r=this.mem[e];if(r.i=(r.i||0)+1,i.includes("puertas")){let a=r.i%6<3?"L":"R",o=n.atDoor(a)||(a==="L"&&n.c.tiko.at==="hallL"?"tiko":null);r.i%3===0?n.light[a]||this.input(e,{a:"light",s:a}):r.i%3===1?!!o!==n.door[a]&&this.rng()<.93&&this.input(e,{a:"door",s:a}):n.light[a]&&this.input(e,{a:"light",s:a})}if(i.includes("vigia")&&(r.i%4===0?this.input(e,{a:"pick",i:n.levels.tiko&&r.i%8===0?2:this.pick([0,1,3,4,5])}):this.rng()<.1&&this.input(e,{a:"lure"})),i.includes("ingeniero")){let a=this.fallos[0];a?this.input(e,{a:"tecla",k:this.rng()<.93?a.seq[a.i]:0}):this.rng()<.45&&this.input(e,{a:"dar",x:this.rng()<.75?Ur(this.gen.z,this.needle()-.29,this.needle()+.29):this.needle()})}}},Nc={luces:["Fundir las luces","Seis segundos sin luz en los pasillos.",16],fuga:["Fuga de energ\xEDa","Se pierde un 7 % sin que nadie sepa por qu\xE9.",14],musica:["Llamarlos","El mu\xF1eco m\xE1s cercano avanza una sala.",18]},Cd=class extends Li{constructor(e){super(e),this.malo=this.pick(this.ids),this.g=new Ic({night:7,levels:{bruno:1,tima:4,otto:3,tiko:1},rng:this.rng,rules:{},hourSeconds:25,drain:1.15}),this.cam={},this.ver={};for(let t of this.ids)this.cam[t]=0,this.g.eyes[t]=null,this.ver[t]="mesa",this.emit(t,"rol",{malo:t===this.malo});this.cd={luces:12,fuga:10,musica:14},this.dark=0,this.log=[],this.reu=null,this.botones=Object.fromEntries(this.ids.map(t=>[t,1])),this.wait=20}note(e){this.log.unshift({h:Hs[this.g.hour],txt:e}),this.log.length=Math.min(this.log.length,6)}input(e,t){if(this.result)return;let i=this.g,n=t.s==="R"?"R":"L";if(this.reu){t.a==="voto"&&this.reu.votos[e]===void 0&&(t.q===null||this.ids.includes(t.q))&&t.q!==e&&(this.reu.votos[e]=t.q);return}if(t.a==="reunion"&&this.botones[e]&&this.wait<=0&&i.active){this.botones[e]=0,this.reu={por:e,t:30,votos:{}},this.emit(null,"reunion",{por:e});return}if(i.active){if(t.a==="door")i.toggleDoor(n),this.note(`Alguien ${i.door[n]?"cierra":"abre"} la puerta ${n==="L"?"izquierda":"derecha"}`);else if(t.a==="light"){if(this.dark>0)return this.emit(e,"stuck",{side:n,luz:1});this.ver[e]=n==="L"?"puerta izquierda":"puerta derecha",i.toggleLight(n)}else if(t.a==="cam"){let r=!!t.on;if(i.eyes[e]!==null===r)return;i.eyes[e]=r?this.cam[e]:null,this.ver[e]=r?"camaras":"mesa",this.emit(e,"monitor",{open:r})}else if(t.a==="pick"&&bt[t.i]&&i.eyes[e]!==null)this.cam[e]=i.eyes[e]=t.i,this.emit(e,"cam",{i:t.i});else if(t.a==="lure"&&i.eyes[e]!==null&&i.lureCd<=0)this.quienLure=e,i.lureAt(i.eyes[e])&&this.note("Alguien usa el se\xF1uelo");else if(t.a==="sab"&&e===this.malo&&Nc[t.k]&&this.cd[t.k]<=0){let r=i.eyes[e]!==null?"desde las c\xE1maras":"desde la mesa";this.cd[t.k]=Nc[t.k][2];for(let a in this.cd)this.cd[a]=Math.max(this.cd[a],4);if(t.k==="luces")this.dark=6,i.light={L:!1,R:!1},this.emit(null,"fundido"),this.note(`Sabotaje en las luces, ${r}`);else if(t.k==="fuga")i.power=Math.max(.5,i.power-7),this.emit(null,"fuga"),this.note(`Fuga de energ\xEDa, ${r}`);else{let a=ks.map(o=>[o,{stage:0,reef:1,kitchen:1,dining:2,hallL:3,hallR:4,cornerL:4}[i.c[o].at]??-1]).sort((o,l)=>l[1]-o[1])[0];if(a[1]>=0){let o={stage:"dining",reef:"hallL",dining:a[0]==="tima"?"hallL":"hallR",kitchen:"hallR",hallL:"cornerL",hallR:"DR",cornerL:"DL"}[i.c[a[0]].at];o.length===2&&i.atDoor(o[1])||i.move(a[0],o)}this.emit(null,"llamada"),this.note(`Suena m\xFAsica lejos, ${r}`)}this.emit(e,"hecho",{k:t.k})}}}tick(e){if(this.result)return;this.time+=e;let t=this.g;if(this.reu){this.reu.t-=e;let i=this.reu.votos;if(this.reu.t<=0||Object.keys(i).length>=this.ids.length){let n={};for(let a of Object.values(i))a&&(n[a]=(n[a]||0)+1);let r=Object.keys(n).find(a=>n[a]>=2);this.reu=null,this.wait=22,this.emit(null,"votado",{out:r||null}),r?r===this.malo?this.end(this.others(r),`Era ${this.name(r)}. Despedido a tiempo.`,{malo:this.malo}):this.end([this.malo],`${this.name(r)} era inocente. El saboteador era ${this.name(this.malo)}.`,{malo:this.malo,by:"tiko",scare:this.others(this.malo)}):this.note("La votaci\xF3n queda en nada")}return}this.wait=Math.max(0,this.wait-e),this.dark=Math.max(0,this.dark-e);for(let i in this.cd)this.cd[i]=Math.max(0,this.cd[i]-e);t.tick(e);for(let i of t.drain()){let{type:n,...r}=i;if(n!=="win"){if(n==="attack"){this.emit(null,n,r);continue}if(n==="move")for(let a of this.ids){let o=t.eyes[a]===null?null:bt[t.eyes[a]].room;(r.to.length===2||r.from.length===2||r.from===o||r.to===o)&&this.emit(a,n,r)}else if(n==="lure")this.emit(this.quienLure,n,r);else if(n==="blackout"){for(let a of this.ids)t.eyes[a]=null;this.emit(null,n,r)}else this.emit(null,n,r)}}if(t.result){let i=this.others(this.malo);t.result.type==="win"?this.end(i,`Son las 6. El saboteador era ${this.name(this.malo)} y no lo ha conseguido.`,{malo:this.malo}):this.end([this.malo],`Os han pillado. El saboteador era ${this.name(this.malo)}.`,{malo:this.malo,by:t.result.by,scare:i})}}view(e){let t=this.g,i=t.eyes[e]!==null;return{rol:e===this.malo?"saboteador":"guardia",noche:kc(t,{camOpen:i,cam:this.cam[e],can:{door:1,light:1,cam:1,lure:1}}),log:this.log,ver:this.ver,cd:e===this.malo?Object.fromEntries(Object.entries(this.cd).map(([n,r])=>[n,Math.ceil(r)])):null,boton:this.botones[e],wait:Math.ceil(this.wait),reu:this.reu?{por:this.reu.por,t:Math.ceil(this.reu.t),votado:Object.keys(this.reu.votos),mio:this.reu.votos[e]}:null}}bot(e,t){if(!this.ready(e,t,.8))return;let i=this.g,n=this.mem[e];if(n.i=(n.i||0)+1,this.reu){this.reu.t<24&&this.input(e,{a:"voto",q:this.rng()<.4?null:this.pick(this.others(e))});return}if(e===this.malo){let o=Object.keys(this.cd).find(l=>this.cd[l]<=0);if(o&&this.rng()<.2&&this.input(e,{a:"sab",k:o}),this.rng()<.92)return}this.time>60&&this.wait<=0&&this.rng()<.004&&this.input(e,{a:"reunion"});let r=this.ids.indexOf(e)%2===(n.i%12<6?0:1)?"L":"R",a=i.atDoor(r)||r==="L"&&i.c.tiko.at==="hallL";n.i%3===0?i.light[r]||this.input(e,{a:"light",s:r}):!!a!==i.door[r]&&this.rng()<.8&&this.input(e,{a:"door",s:r})}},Ld=class extends Li{constructor(e){super(e),this.g={},this.cd={},this.vivo={},this.fin=[],this.lv=3,this.up=25;let t=Math.floor(this.rng()*1e9);for(let i of this.ids)this.g[i]=new fs({night:7,levels:{bruno:2,tima:5,otto:4,tiko:2},rng:ih(t),rules:{},hourSeconds:50,drain:1.15}),this.cd[i]=10,this.vivo[i]=!0}input(e,t){let i=this.g[e],n=t.s==="R"?"R":"L";if(!(this.result||!this.vivo[e])){if(t.a==="door")i.toggleDoor(n);else if(t.a==="light")i.toggleLight(n);else if(t.a==="cam")i.setCam(!!t.on);else if(t.a==="pick")i.selectCam(t.i);else if(t.a==="lure")i.lure();else if(t.a==="envia"&&this.cd[e]<=0&&i.active&&t.q!==e&&this.vivo[t.q]){let r=this.g[t.q];if(!r.active)return;let a={DL:9,DR:9,cornerL:6,hallR:5,hallL:4,kitchen:3,dining:2,stage:1,reef:1},o=ks.filter(l=>r.c[l].at.length!==2).sort((l,c)=>a[i.c[c].at]-a[i.c[l].at])[0];if(!o)return this.emit(e,"no",{txt:"Sus dos puertas ya est\xE1n ocupadas."});a[i.c[o].at]>1&&i.move(o,"stage"),i.c[o].next=8,i.power=Math.max(.5,i.power-3),this.cd[e]=13,r.move(o,o==="tima"?"cornerL":"hallR"),r.c[o].next=2.5,this.emit(t.q,"regalo",{de:e,who:o}),this.emit(e,"enviado",{a:t.q,who:o})}}}tick(e){if(this.result)return;if(this.time+=e,(this.up-=e)<=0){this.up=25,this.lv++;for(let i of Object.values(this.g))for(let n of wt)i.levels[n]=Math.min(20,i.levels[n]+2);this.emit(null,"sube",{lv:this.lv})}for(let i of this.ids){if(!this.vivo[i])continue;let n=this.g[i];this.cd[i]=Math.max(0,this.cd[i]-e),n.tick(e);for(let r of n.drain()){let{type:a,...o}=r;a!=="win"&&this.emit(i,a,o)}n.result?.type==="loss"&&(this.vivo[i]=!1,this.fin.unshift(i),this.emit(null,"cae",{p:i,by:n.result.by}))}let t=this.ids.filter(i=>this.vivo[i]);if(t.length<=1){let i=t[0]||this.fin[0];this.end([i],`${this.name(i)} es la \xFAltima persona en pie.`,{orden:[...new Set([i,...this.fin])]})}else if(t.some(i=>this.g[i].result)){let i=t.sort((n,r)=>this.g[r].power-this.g[n].power);this.end([i[0]],`Son las 6. Gana ${this.name(i[0])} por energ\xEDa.`,{orden:[...i,...this.fin]})}}view(e){let t=this.g[e];return{rol:this.vivo[e]?"corredor":"fuera",noche:this.vivo[e]?kc(t,{camOpen:t.camOpen,cam:t.cam,can:{door:1,light:1,cam:1,lure:1}}):null,cd:Math.ceil(this.cd[e]),rivales:this.others(e).map(i=>({p:i,vivo:this.vivo[i],power:Math.ceil(this.g[i].power),peligro:this.vivo[i]&&!!(this.g[i].atDoor("L")||this.g[i].atDoor("R"))})),hour:t.hour}}bot(e,t){let i=this.g[e];if(!this.vivo[e]||!this.ready(e,t,.5))return;let n=this.mem[e];n.i=(n.i||0)+1;let r=n.i%8<3?"L":"R",a=n.i%8;if(this.cd[e]<=0&&this.rng()<.3&&this.input(e,{a:"envia",q:this.pick(this.others(e).filter(l=>this.vivo[l]))}),a===6){i.setCam(!0),i.selectCam(2);return}if(a===7)return;i.camOpen&&i.setCam(!1);let o=i.atDoor(r)||r==="L"&&i.c.tiko.at==="hallL";a%3===0?i.light[r]||i.toggleLight(r):a%3===1?!!o!==i.door[r]&&this.rng()<.9&&i.toggleDoor(r):i.light[r]&&i.toggleLight(r)}},Pd=class extends Li{constructor(e){super(e),this.radar=this.ids[this.round%this.ids.length],this.ob=this.others(this.radar),this.left=70,this.f={cornerL:null,dining:null,hallR:null};for(let t in this.f)this.f[t]={seq:Ud(this,9),i:0,ok:!1};this.w=Object.fromEntries(this.ob.map(t=>[t,{at:"stage",go:null,t:0,hide:!1,out:0}])),this.m={k:this.pick(ks),at:"kitchen",next:"dining",t:4,grip:0},this.cd=5,this.caught=0}input(e,t){if(this.result)return;if(e===this.radar){t.a==="ruido"&&this.cd<=0&&Fr.includes(t.r)&&t.r!==this.m.at&&(this.cd=8,this.toward(t.r),this.emit(null,"ruido",{r:t.r}));return}let i=this.w[e];if(!(!i||i.out>0)){if(t.a==="go"&&!i.go&&!i.hide&&Un[i.at].includes(t.r))i.go=t.r,i.t=1.1,this.emit(e,"anda");else if(t.a==="hide"&&!i.go)i.hide=!i.hide,this.emit(e,"esconde",{on:i.hide});else if(t.a==="tecla"&&!i.go&&!i.hide){let n=this.f[i.at];if(!n||n.ok)return;n.seq[n.i]===t.k?(n.i++,this.emit(e,"cable",{ok:1}),n.i>=n.seq.length&&(n.ok=!0,this.emit(null,"arreglado",{r:i.at,p:e}))):(n.i=Math.max(0,n.i-1),this.emit(e,"cable",{ok:0}),this.toward(i.at),this.emit(this.radar,"chispa",{r:i.at}))}}}toward(e){let t=this.m;if(t.at===e)return;let i=[[t.at]],n=new Set([t.at]);for(;i.length;){let r=i.shift(),a=r.at(-1);if(a===e){t.next=r[1],t.t=Math.min(t.t,1.8);return}for(let o of Un[a])n.has(o)||(n.add(o),i.push([...r,o]))}}tick(e){if(this.result)return;this.time+=e,this.left-=e,this.cd=Math.max(0,this.cd-e);let t=this.m;for(let n of this.ob){let r=this.w[n];if(r.out>0){r.out-=e,r.out<=0&&(r.at="stage",r.hide=!1,this.emit(n,"vuelve"));continue}r.go&&(r.t-=e)<=0&&(r.at=r.go,r.go=null,this.emit(n,"llega",{r:r.at}))}if((t.t-=e)<=0){t.at=t.next,t.t=this.between(2.6,3.8),t.next=this.pick(Un[t.at]),t.grip=0,this.emit(this.radar,"bicho",{r:t.at});for(let n of this.ob)this.w[n].at===t.at&&this.emit(n,"cerca")}let i=this.ob.filter(n=>this.w[n].at===t.at&&!this.w[n].go&&!this.w[n].hide&&this.w[n].out<=0);if(t.grip=i.length?t.grip+e:0,t.grip>1.1){let n=i[0],r=this.w[n];if(t.grip=0,r.out=7,r.go=null,this.caught++,this.emit(n,"attack",{who:t.k}),this.emit(this.others(n),"pillado",{p:n}),this.caught>=3)return this.end([],"Os han pillado tres veces.",{by:t.k,scare:[]})}Object.values(this.f).every(n=>n.ok)?this.end(this.ids,`Todo arreglado con ${Math.ceil(this.left)} segundos de sobra.`):this.left<=0&&this.end([],"Se acab\xF3 el tiempo y quedan aver\xEDas.")}view(e){let t=Object.fromEntries(Object.entries(this.f).map(([a,o])=>[a,{ok:o.ok,i:o.i,n:o.seq.length}])),i={left:Math.ceil(this.left),f:t,caught:this.caught,k:this.m.k};if(e===this.radar)return{...i,rol:"radar",bicho:{at:this.m.at,next:this.m.next,t:zi(this.m.t)},cd:Math.ceil(this.cd),ob:this.ob.map(a=>({p:a,at:this.w[a].at,hide:this.w[a].hide,out:this.w[a].out>0}))};let n=this.w[e],r=this.f[n.at];return{...i,rol:"obrero",at:n.at,go:n.go,hide:n.hide,out:Math.ceil(n.out),aqui:this.m.at===n.at,cable:r&&!r.ok?{seq:r.seq,i:r.i}:null}}bot(e,t){if(!this.ready(e,t,e===this.radar?1:.55))return;let i=this.m;if(e===this.radar){let u=this.ob.find(d=>[i.at,i.next].includes(this.w[d].at));u&&this.cd<=0&&this.input(e,{a:"ruido",r:this.w[u].at==="kitchen"?"stage":"kitchen"});return}let n=this.w[e];if(n.out>0||n.go)return;if((i.at===n.at||i.next===n.at&&i.t<1.2)!==n.hide)return this.input(e,{a:"hide"});if(n.hide)return;let a=this.f[n.at];if(a&&!a.ok)return this.input(e,{a:"tecla",k:this.rng()<.94?a.seq[a.i]:(a.seq[a.i]+1)%4});let o=Object.keys(this.f).filter(u=>!this.f[u].ok),l=o[this.ob.indexOf(e)%o.length];if(!l)return;let c=[[n.at]],h=new Set([n.at]);for(;c.length;){let u=c.shift();if(u.at(-1)===l)return this.input(e,{a:"go",r:u[1]});for(let d of Un[u.at(-1)])h.has(d)||(h.add(d),c.push([...u,d]))}}},Id=class extends Li{constructor(e){super(e),this.st="espalda",this.t=3.5,this.p=Object.fromEntries(this.ids.map(t=>[t,{x:0,v:0,go:0,stun:0,cd:5,caught:0}])),this.left=100,this.grace=0}input(e,t){let i=this.p[e];if(!(this.result||!i)){if(t.a==="go")i.go=t.v===2?2:t.v===1?1:0;else if(t.a==="push"&&i.cd<=0&&i.stun<=0){let n=this.others(e).filter(r=>Math.abs(this.p[r].x-i.x)<14&&this.p[r].stun<=0).sort((r,a)=>Math.abs(this.p[r].x-i.x)-Math.abs(this.p[a].x-i.x))[0];if(!n)return this.emit(e,"no",{txt:"No hay nadie a tu alcance."});i.cd=9,this.p[n].v=11,this.emit(n,"empujon",{de:e}),this.emit(e,"empujas",{a:n})}}}tick(e){if(!this.result){this.time+=e,this.left-=e,(this.t-=e)<=0&&(this.st==="espalda"?(this.st="gira",this.t=Math.max(.38,.62-this.time*.003),this.emit(null,"gira")):this.st==="gira"?(this.st="mira",this.t=this.between(1.3,2.6),this.grace=.16,this.emit(null,"mira")):(this.st="espalda",this.t=this.between(1.4,4.2),this.emit(null,"espalda"))),this.grace=Math.max(0,this.grace-e);for(let t of this.ids){let i=this.p[t];if(i.cd=Math.max(0,i.cd-e),i.stun>0){i.stun-=e,i.v=0;continue}let n=[0,4.4,8.4][i.go],r=n>i.v?15:12;if(i.v+=Ur(n-i.v,-r*e,r*e),i.x=Math.min(100,i.x+i.v*e),this.st==="mira"&&this.grace<=0&&i.v>.9&&(i.x=Math.max(0,i.x-30),i.v=0,i.stun=1.8,i.caught++,this.emit(t,"pillado",{p:t}),this.emit(this.others(t),"otro",{p:t})),i.x>=100)return this.end([t],`${this.name(t)} ha llegado a la salida.`,{orden:this.rank(),by:"bruno",scare:this.others(t)})}if(this.left<=0){let t=this.rank();this.end([t[0]],`Se acab\xF3 el tiempo. ${this.name(t[0])} iba en cabeza.`,{orden:t,by:"bruno",scare:t.slice(1)})}}}rank(){return[...this.ids].sort((e,t)=>this.p[t].x-this.p[e].x)}view(e){return{rol:"corredor",st:this.st,t:Fn(this.t),left:Math.ceil(this.left),p:Object.fromEntries(this.ids.map(t=>{let i=this.p[t];return[t,{x:zi(i.x),v:zi(i.v),stun:i.stun>0}]})),cd:Math.ceil(this.p[e].cd)}}bot(e,t){let i=this.mem[e];if(this.st==="gira"){i.r=(i.r??.12+this.rng()*.36)-t,i.r<=0&&this.input(e,{a:"go",v:0});return}if(i.r=void 0,this.st==="mira")return this.input(e,{a:"go",v:0});this.ready(e,t,.7)&&(this.input(e,{a:"go",v:this.rng()<.3?2:1}),this.rng()<.1&&this.input(e,{a:"push"}))}},Dd=class extends Li{constructor(e){super(e),this.seq=Ud(this,3),this.lives=Object.fromEntries(this.ids.map(t=>[t,3])),this.r=0,this.next()}get in_(){return this.ids.filter(e=>this.lives[e]>0)}next(){this.r++,this.r>1&&this.seq.push(Math.floor(this.rng()*4)),this.rev=this.r>=4&&this.rng()<.4,this.step=Math.max(.3,.72-this.r*.035),this.st="oye",this.t=1.6+this.seq.length*this.step,this.a=Object.fromEntries(this.ids.map(e=>[e,{i:0,bad:!1,ok:!1,at:0}])),this.emit(null,"suena",{seq:this.seq,step:this.step,rev:this.rev})}input(e,t){if(this.result||this.st!=="repite"||t.a!=="nota"||this.lives[e]<=0)return;let i=this.a[e];if(i.bad||i.ok)return;let n=this.rev?this.seq[this.seq.length-1-i.i]:this.seq[i.i];t.k===n?(i.i++,i.i>=this.seq.length&&(i.ok=!0,i.at=this.time,this.emit(null,"clava",{p:e}))):(i.bad=!0,this.emit(null,"falla",{p:e,k:t.k}))}tick(e){if(this.result)return;this.time+=e,this.t-=e;let t=this.in_;if(this.st==="oye"&&this.t<=0)this.st="repite",this.t=2.5+this.seq.length*.85,this.emit(null,"repite");else if(this.st==="repite"&&(this.t<=0||t.every(i=>this.a[i].ok||this.a[i].bad))){this.st="cuenta",this.t=2.4;let i=t.filter(n=>!this.a[n].ok);if(i.length<t.length||this.r>12)for(let n of i)this.lives[n]--,this.emit(n,this.lives[n]?"vida":"fuera");else this.emit(null,"todos");if(!i.length&&this.r>6){let n=[...t].sort((r,a)=>this.a[a].at-this.a[r].at)[0];this.lives[n]--,this.emit(n,this.lives[n]?"lento":"fuera")}}else if(this.st==="cuenta"&&this.t<=0){let i=this.in_;i.length<=1?this.end(i.length?i:t,i.length?`${this.name(i[0])} se queda con la orquesta.`:"Hab\xE9is ca\xEDdo a la vez.",{by:"otto",scare:this.ids.filter(n=>!i.includes(n))}):this.next()}}view(e){return{rol:"musico",st:this.st,t:zi(this.t),n:this.seq.length,r:this.r,rev:this.rev,lives:this.lives,yo:this.a[e],a:Object.fromEntries(this.ids.map(t=>[t,{i:this.a[t].i,ok:this.a[t].ok,bad:this.a[t].bad}]))}}bot(e,t){if(this.st!=="repite"||!this.ready(e,t,.5))return;let i=this.a[e];if(i.ok||i.bad||this.lives[e]<=0)return;let n=this.rev?this.seq[this.seq.length-1-i.i]:this.seq[i.i];this.input(e,{a:"nota",k:this.rng()<.985-this.seq.length*.006?n:(n+1)%4})}},Nd=class extends Li{constructor(e){super(e),this.pts=Object.fromEntries(this.ids.map(t=>[t,0])),this.r=0,this.total=this.ids.length*2,this.next()}next(){this.r++,this.caza=this.ids[(this.r-1+this.round)%this.ids.length],this.st="esconde",this.t=14,this.sel={},this.busca=[];let e=this.shuffle([1,1,1,2,2,3,3]);this.val=Object.fromEntries(Fr.map((t,i)=>[t,e[i]])),this.k=this.pick(ks),this.emit(null,"ronda",{r:this.r,caza:this.caza})}input(e,t){this.result||!Fr.includes(t.r)||t.a!=="sala"||(this.st==="esconde"&&e!==this.caza?(this.sel[e]=t.r,this.emit(e,"elige")):this.st==="busca"&&e===this.caza&&!this.busca.includes(t.r)&&this.busca.length<2&&(this.busca.push(t.r),this.emit(e,"elige")))}tick(e){if(this.result)return;this.time+=e,this.t-=e;let t=this.others(this.caza);if(this.st==="esconde"&&(this.t<=0||t.every(i=>this.sel[i])&&this.t<11)){for(let r of t)this.sel[r]||=this.pick(Fr);let i=[...new Set(t.map(r=>this.sel[r]))],n=this.shuffle(Fr.filter(r=>!i.includes(r)));this.pistas=this.shuffle([...i,...n].slice(0,4)),this.st="busca",this.t=15,this.emit(null,"busca")}else if(this.st==="busca"&&(this.t<=0||this.busca.length>=2)){this.found=t.filter(i=>this.busca.includes(this.sel[i])),this.pts[this.caza]+=this.found.length*3;for(let i of t)this.found.includes(i)||(this.pts[i]+=this.val[this.sel[i]]);this.st="revela",this.t=5,this.emit(null,"revela");for(let i of this.found)this.emit(i,"attack",{who:this.k})}else if(this.st==="revela"&&this.t<=0)if(this.r>=this.total){let i=Math.max(...Object.values(this.pts)),n=this.ids.filter(r=>this.pts[r]===i);this.end(n,n.length>1?`Empate a ${i} puntos.`:`${this.name(n[0])} gana con ${i} puntos.`,{pts:this.pts})}else this.next()}view(e){let t=this.st==="revela";return{rol:e===this.caza?"cazador":"escondido",caza:this.caza,st:this.st,t:Math.ceil(this.t),r:this.r,total:this.total,val:this.val,mio:this.sel[e]||null,listos:Object.keys(this.sel),busca:t||e===this.caza?this.busca:[],pistas:this.st==="busca"&&e===this.caza?this.pistas:null,sel:t?this.sel:null,found:t?this.found:null,pts:this.pts,k:this.k}}bot(e,t){this.ready(e,t,1.6)&&(this.st==="esconde"&&e!==this.caza&&!this.sel[e]&&this.input(e,{a:"sala",r:this.pick(Fr)}),this.st==="busca"&&e===this.caza&&this.input(e,{a:"sala",r:this.pick(this.pistas.filter(i=>!this.busca.includes(i)))}))}},AM=["dining","hallL","cornerL","hallR","kitchen"],kd=class extends Li{constructor(e){super(e),this.pts=Object.fromEntries(this.ids.map(t=>[t,0])),this.r=0,this.total=9,this.next()}next(){this.r++;let e={kitchen:["bruno","otto","tima"]};this.room=this.pick(AM.filter(r=>r!==this.room));let t=this.shuffle(e[this.room]||ks),i=this.r<4?2:this.pick([1,2,3]);this.A=t.slice(0,i).map(r=>({k:r,g:0})),this.B=this.A.map(r=>({...r}));let n=this.rng()<.14?"nadie":this.pick(["falta","gira",...i<3?["nuevo"]:[]]);if(this.sol="nadie",n==="falta"){let r=Math.floor(this.rng()*i);this.sol=this.B[r].k,this.B.splice(r,1)}else if(n==="gira"){let r=Math.floor(this.rng()*i);this.sol=this.B[r].k,this.B[r].g=1}else n==="nuevo"&&(this.sol=t[i],this.B.push({k:this.sol,g:0}));this.kind=n,this.st="mira",this.t=Math.max(1.5,3.6-this.r*.22),this.ans={},this.emit(null,"foto")}input(e,t){if(this.result||this.st!=="responde"||t.a!=="es"||this.ans[e]||![...ks,"nadie"].includes(t.k))return;let i=t.k===this.sol,n=!Object.values(this.ans).some(r=>r.ok);this.ans[e]={k:t.k,ok:i,n:i?100+Math.round(Ur(this.t/6,0,1)*80)+(n?20:0):-60},this.pts[e]+=this.ans[e].n,this.emit(e,"marca",{ok:i})}tick(e){if(!this.result&&(this.time+=e,!((this.t-=e)>0&&!(this.st==="responde"&&Object.keys(this.ans).length===this.ids.length))))if(this.st==="mira")this.st="nieve",this.t=.9,this.emit(null,"nieve");else if(this.st==="nieve")this.st="responde",this.t=6,this.emit(null,"responde");else if(this.st==="responde")this.st="resuelve",this.t=2.8,this.emit(null,"resuelve");else if(this.r>=this.total){let t=Math.max(...Object.values(this.pts)),i=this.ids.filter(n=>this.pts[n]===t);this.end(i,`${i.map(n=>this.name(n)).join(" y ")} ${i.length>1?"empatan":"gana"} con ${t} puntos.`,{pts:this.pts})}else this.next()}view(e){let t=this.st==="resuelve";return{rol:"vigilante",st:this.st,t:zi(this.t),r:this.r,total:this.total,room:this.room,esc:this.st==="mira"?this.A:this.st==="nieve"?[]:this.B,mio:this.ans[e]?t?this.ans[e]:{k:this.ans[e].k}:null,listos:Object.keys(this.ans),sol:t?this.sol:null,kind:t?this.kind:null,ans:t?this.ans:null,pts:this.pts}}bot(e,t){this.st==="responde"&&!this.ans[e]&&this.ready(e,t,1.8)&&this.input(e,{a:"es",k:this.rng()<.7?this.sol:this.pick(ks)})}},St=5,Bi=4,Jm={I:[[0,2],[1,3],[0,2],[1,3]],L:[[0,1],[1,2],[2,3],[3,0]],T:[[0,1,2],[1,2,3],[2,3,0],[3,0,1]]};function Ad(s){let e=new Set,t=[],i=a=>Jm[s.t[a]][s.g[a]],n=s.in*St;for(i(n).includes(3)&&(e.add(n),t.push(n));t.length;){let a=t.pop(),o=a%St,l=a/St|0;for(let c of i(a)){let h=o+[0,1,0,-1][c],u=l+[-1,0,1,0][c],d=u*St+h;h<0||u<0||h>=St||u>=Bi||e.has(d)||!i(d).includes((c+2)%4)||(e.add(d),t.push(d))}}let r=s.out*St+St-1;return{on:[...e],ok:e.has(r)&&i(r).includes(1)}}var Od=class extends Li{constructor(e){super(e),this.meta=4,this.n=Object.fromEntries(this.ids.map(t=>[t,0])),this.dark=Object.fromEntries(this.ids.map(t=>[t,0])),this.b={},this.left=150,this.seeds=Array.from({length:6},()=>Math.floor(this.rng()*1e9));for(let t of this.ids)this.board(t)}board(e){let t=ih(this.seeds[this.n[e]]||7),i=p=>Math.floor(t()*p),n=0,r=i(Bi),a=r,o=[[n,r,3]],l=3,c={},h=new Set([r*St]);for(;;){let p=[];r>0&&l!==0&&!h.has((r-1)*St+n)&&p.push(0),r<Bi-1&&l!==2&&!h.has((r+1)*St+n)&&p.push(2),p.push(1,1);let _=p[i(p.length)];if(c[r*St+n]=[l,_],_===1&&n===St-1)break;n+=_===1?1:0,r+=_===0?-1:_===2?1:0,l=(_+2)%4,h.add(r*St+n),o.push([n,r])}let u=[],d=[];for(let p=0;p<St*Bi;p++){let _=c[p];u.push(_?(_[0]+2)%4===_[1]?"I":"L":"ILLT"[i(4)]),d.push(i(4))}let f={t:u,g:d,in:a,out:r};if(Ad(f).ok){let p=a*St;f.g[p]=(f.g[p]+1)%4}this.b[e]=f}input(e,t){if(this.result||t.a!=="gira"||!Number.isInteger(t.i)||t.i<0||t.i>=St*Bi)return;let i=this.b[e];if(i.g[t.i]=(i.g[t.i]+1)%4,this.emit(e,"clic"),Ad(i).ok){if(this.n[e]++,this.n[e]>=this.meta)return this.end([e],`${this.name(e)} ha dado la luz.`,{orden:this.rank(),by:"tiko",scare:this.others(e)});let n=this.others(e).sort((r,a)=>this.n[a]-this.n[r])[0];for(let r of this.others(e))this.dark[r]=r===n?4:2,this.emit(r,"corte",{de:e});this.emit(e,"arreglado"),this.board(e)}}rank(){return[...this.ids].sort((e,t)=>this.n[t]-this.n[e])}tick(e){if(!this.result){this.time+=e,this.left-=e;for(let t of this.ids)this.dark[t]=Math.max(0,this.dark[t]-e);if(this.left<=0){let t=this.rank(),i=t.filter(n=>this.n[n]===this.n[t[0]]);this.end(i,i.length>1?"Se acab\xF3 el tiempo. Empate.":`Se acab\xF3 el tiempo. Gana ${this.name(i[0])}.`,{orden:t})}}}view(e){let t=this.b[e],i=Ad(t);return{rol:"electricista",b:{t:t.t.join(""),g:t.g.join(""),in:t.in,out:t.out},on:i.on,dark:this.dark[e]>0,n:this.n,meta:this.meta,left:Math.ceil(this.left)}}bot(e,t){if(!this.ready(e,t,.75))return;let i=this.mem[e],n=this.b[e];i.n!==this.n[e]&&(i.n=this.n[e],i.w=this.solve(n));let r=i.w?.findIndex((a,o)=>a!==null&&!RM(n.t[o],a,n.g[o]));r>=0&&this.input(e,{a:"gira",i:r})}solve(e){let t=Array(St*Bi).fill(null),i=(n,r,a)=>{let o=r*St+n;if(n<0||r<0||n>=St||r>=Bi||t[o]!==null)return!1;for(let l=0;l<4;l++){let c=Jm[e.t[o]][l];if(c.includes(a)){t[o]=l;for(let h of c)if(h!==a){if(h===1&&n===St-1){if(r===e.out)return!0;continue}if(i(n+[0,1,0,-1][h],r+[-1,0,1,0][h],(h+2)%4))return!0}t[o]=null}}return!1};return i(0,e.in,3),t}},RM=(s,e,t)=>s==="I"?e%2===t%2:e===t,Bn=["Tomate","Queso","Champi\xF1\xF3n","Salami","Aceituna","Pi\xF1a","Cebolla","Gamba","Pimiento"],Fd=class extends Li{constructor(e){super(e),this.left=100,this.meta=9,this.ok=0,this.bad=0;let t=this.shuffle(Bn.map((i,n)=>n));this.has=Object.fromEntries(this.ids.map((i,n)=>[i,t.filter((r,a)=>a%this.ids.length===n)])),this.pz={};for(let i of this.ids)this.order(i);this.mix=30}order(e){let t=this.has[e],i=2+Math.min(2,Math.floor(this.ok/3)),n=this.shuffle(Bn.map((r,a)=>a).filter(r=>!t.includes(r))).slice(0,i);this.pz[e]={need:this.shuffle([...n,...this.rng()<.5?[this.pick(t)]:[]]),put:[],t:26}}input(e,t){if(!this.result){if(t.a==="pon"&&this.has[e].includes(t.i)&&this.ids.includes(t.q)){let i=this.pz[t.q];i.need.includes(t.i)&&!i.put.includes(t.i)?(i.put.push(t.i),this.emit([...new Set([e,t.q])],"pon",{i:t.i,de:e})):this.fail(t.q,`${this.name(e)} ha puesto ${Bn[t.i].toLowerCase()} donde no iba.`)}else if(t.a==="horno"){let i=this.pz[e];if(i.put.length===i.need.length){if(this.ok++,this.emit(null,"servida",{p:e}),this.ok>=this.meta)return this.end(this.ids,"Nueve pizzas servidas. Bruno est\xE1 contento.");this.order(e)}else this.emit(e,"no",{txt:"Todav\xEDa faltan ingredientes."})}}}fail(e,t){if(this.bad++,this.emit(null,"quemada",{p:e,txt:t}),this.bad>=5)return this.end([],"Cinco pizzas echadas a perder. Bruno sale de la cocina.",{by:"bruno",scare:this.ids});this.order(e)}tick(e){if(!this.result){this.time+=e,this.left-=e;for(let t of this.ids){let i=this.pz[t];if((i.t-=e)<=0&&this.fail(t,`La pizza de ${this.name(t)} se ha enfriado.`),this.result)return}if((this.mix-=e)<=0){this.mix=30;let t=this.shuffle(Bn.map((i,n)=>n));this.ids.forEach((i,n)=>{this.has[i]=t.filter((r,a)=>a%this.ids.length===n)}),this.emit(null,"cambio")}this.left<=0&&this.end([],`Se cierra la cocina con ${this.ok} de ${this.meta} pizzas.`,{by:"bruno",scare:this.ids})}}view(e){let t=this.pz[e];return{rol:"pizzero",left:Math.ceil(this.left),ok:this.ok,bad:this.bad,meta:this.meta,has:this.has[e],z:{need:t.need,put:t.put,t:Math.ceil(t.t)},mix:Math.ceil(this.mix)}}bot(e,t){if(!this.ready(e,t,1.5))return;let i=this.pz[e];if(i.put.length===i.need.length)return this.input(e,{a:"horno"});for(let n of this.ids)for(let r of this.pz[n].need)if(!this.pz[n].put.includes(r)&&this.has[e].includes(r)&&this.rng()<.6)return this.input(e,{a:"pon",i:r,q:n})}},os={caza:{n:"Un guardia contra dos mu\xF1ecos",tipo:"2 contra 1",min:2,hz:10,C:Rd,que:"Uno defiende la oficina. Los otros dos son los mu\xF1ecos.",como:["Guardia: aguanta de 12 a 6. Con la puerta cerrada y la luz encendida, el mu\xF1eco se va.","Mu\xF1ecos: id de sala en sala. Si la c\xE1mara os mira, tard\xE1is m\xE1s en moveros.","En una puerta abierta, esperad a que se llene la barra y pulsad \xABEntrar\xBB.","Atacad a la vez por los dos lados. Cada mu\xF1eco tiene un poder."]},control:{n:"Sala de control dividida",tipo:"Cooperativo",min:2,hz:10,C:Dc,que:"Tres puestos, tres pantallas y una sola oficina.",como:["Vig\xEDa: solo ve las c\xE1maras y el se\xF1uelo. Grita d\xF3nde est\xE1n.","Puertas: solo maneja puertas y luces. No ve las c\xE1maras.","Ingenier\xEDa: carga el generador y arregla lo que se rompe. Nadie m\xE1s ve la energ\xEDa."]},traidor:{n:"El saboteador",tipo:"Con traidor",min:3,hz:10,C:Cd,que:"Los tres sois guardias. Uno quiere que os pillen.",como:["Los tres manej\xE1is la misma oficina: puertas, luces y c\xE1maras.","Quien sabotea funde luces, gasta energ\xEDa y llama a los mu\xF1ecos sin que se sepa qui\xE9n ha sido.","El registro dice desde d\xF3nde se hizo cada sabotaje. Mirad qui\xE9n estaba all\xED.","Pulsad \xABReuni\xF3n\xBB para hablar y votar. Si ech\xE1is a un inocente, perd\xE9is."]},carrera:{n:"Carrera de se\xF1uelos",tipo:"Todos contra todos",min:2,hz:10,C:Ld,que:"Una oficina por persona. M\xE1ndale tus mu\xF1ecos a otro.",como:["Cada cual defiende su oficina. Todas empiezan igual.","\xABEnviar\xBB saca a un mu\xF1eco de la tuya y lo mete en la de otra persona.","Cada 25 segundos se vuelven m\xE1s r\xE1pidos. Gana quien quede en pie."]},mantenimiento:{n:"Mantenimiento a ciegas",tipo:"Cooperativo",min:2,hz:10,C:Pd,que:"Tres aver\xEDas, 70 segundos y algo que patrulla.",como:["Radar: ves d\xF3nde est\xE1 el mu\xF1eco y puedes hacer ruido para desviarlo. Gu\xEDa a los dem\xE1s.","Quien repara: ve al trastero, al comedor y al pasillo derecho, y repite los colores de los cables.","Si se acerca, esc\xF3ndete. Tres capturas y se acab\xF3."]},relevo:{n:"Relevo",tipo:"Cooperativo",min:3,hz:10,C:Dc,opts:{relevo:1},que:"La sala de control, pero cambi\xE1is de puesto cada 25 segundos.",como:["Mismas reglas que la sala de control.","Cada 25 segundos pas\xE1is al puesto siguiente. Contad qu\xE9 dej\xE1is a medias."]},quieto:{n:"No te muevas",tipo:"Todos contra todos",min:2,hz:15,C:Id,que:"Cruza el pasillo. Si Bruno se gira y te mueves, vuelves atr\xE1s.",como:["Mant\xE9n pulsado para andar o correr. Suelta para parar.","Corriendo tardas m\xE1s en frenar.","Cuando oigas el gru\xF1ido, se est\xE1 girando.","Puedes empujar a quien tengas cerca."]},orquesta:{n:"La orquesta",tipo:"Todos contra todos",min:2,hz:10,C:Dd,que:"Repite la melod\xEDa de los mu\xF1ecos. Cada ronda, una nota m\xE1s.",como:["Escucha y mira qui\xE9n toca.","Repite el orden. Si pone \xABal rev\xE9s\xBB, empieza por el final.","Tienes tres vidas. Desde la ronda 7, quien termina en \xFAltimo lugar tambi\xE9n pierde una."]},escondite:{n:"Escondite",tipo:"Todos contra todos",min:2,hz:10,C:Nd,que:"Dos se esconden y una persona busca. Luego cambi\xE1is.",como:["Elige sala para esconderte. Las mejores valen 3 puntos.","Quien busca recibe cuatro pistas y abre dos salas. Cada captura vale 3 puntos.","Todos busc\xE1is dos veces."]},ojo:{n:"Ojo a la c\xE1mara",tipo:"Todos contra todos",min:2,hz:10,C:kd,que:"La imagen se corta un segundo. \xBFQui\xE9n ha cambiado?",como:["Memoriza la c\xE1mara.","Al volver, alguien se ha ido, ha llegado o se ha girado. A veces, nadie.","Cuanto antes aciertes, m\xE1s puntos. Fallar resta."]},fusibles:{n:"Cuadro de fusibles",tipo:"Todos contra todos",min:2,hz:10,C:Od,que:"Lleva la corriente de un lado al otro antes que nadie.",como:["Pulsa una pieza para girarla y une la entrada con la salida.","Cada cuadro resuelto deja a oscuras a los dem\xE1s unos segundos.","Gana quien complete cuatro."]},comanda:{n:"Comanda maldita",tipo:"Cooperativo",min:2,hz:10,C:Fd,que:"Tu pizza lleva ingredientes que tienen los dem\xE1s. P\xEDdelos a gritos.",como:["Solo t\xFA ves lo que lleva tu pizza.","Pon tus ingredientes en la pizza de quien te los pida.","Cuando est\xE9 completa, al horno. Nueve pizzas en 100 segundos.","Cinco pizzas echadas a perder y sale Bruno."]}},Bd=Object.keys(os);var mn=["#ffbf3f","#67e0d0","#ff7f6e"];var ui=s=>document.getElementById(s),$m=(s,e,t)=>Math.max(e,Math.min(t,s));function R(s,e={},...t){let i=document.createElement(s);for(let[n,r]of Object.entries(e))r==null||r===!1||(n==="on"?i.addEventListener("click",r):n==="text"?i.textContent=r:n==="cls"?i.className=r:n==="style"?i.style.cssText=r:i.setAttribute(n,r===!0?"":r));return i.append(...t.flat().filter(n=>n!=null&&n!==!1)),i}var zd=[["\u25B2","Rojo","#ff6a55"],["\u25CF","Azul","#6cb8ff"],["\u25A0","Amarillo","#ffcf4a"],["\u25C6","Verde","#8fe07a"]],Gd=[["bruno",196],["tima",392],["otto",293.7],["tiko",523.3]],Zm=["\xA1Izquierda!","\xA1Derecha!","\xA1Cierra!","\xA1Ayuda!","\xA1Corre!","\xA1Bien hecho!"],gn={guardia:"Guardia",muneco:"Mu\xF1eco",vigia:"Vig\xEDa",puertas:"Puertas y luces",ingeniero:"Ingenier\xEDa",saboteador:"Saboteador",corredor:"En juego",fuera:"Eliminado",radar:"Radar",obrero:"Reparaciones",musico:"En juego",cazador:"Te toca buscar",escondido:"Te toca esconderte",vigilante:"En juego",electricista:"En juego",pizzero:"Cocina"},CM={guardia:"Defiende la oficina hasta las 6.",muneco:"Entra en la oficina antes de las 6.",vigia:"T\xFA ves las c\xE1maras. Cu\xE9ntales d\xF3nde est\xE1 cada mu\xF1eco.",puertas:"T\xFA manejas las puertas y las luces. Pregunta por d\xF3nde vienen.",ingeniero:"T\xFA cuidas la energ\xEDa y arreglas lo que se rompe.",saboteador:"Que los pillen antes de las 6, sin que te descubran.",radar:"T\xFA ves al mu\xF1eco. Avisa a quien repara.",obrero:"Repara las aver\xEDas y esc\xF3ndete cuando te avisen."},Gi={...Ym,DL:"Puerta izquierda",DR:"Puerta derecha"},LM={stage:"Escenario",dining:"Comedor",reef:"Rinc\xF3n",hallL:"Pasillo I",cornerL:"Trastero",hallR:"Pasillo D",kitchen:"Cocina",DL:"Puerta I",DR:"Puerta D"},Qm={stage:[50,13],dining:[50,39],reef:[13,32],hallL:[31,65],cornerL:[12,88],hallR:[69,65],kitchen:[87,39],DL:[38,90],DR:[69,90]};function Fc(s,e,t="OFICINA"){let i={},n=R("div",{cls:"map mmap",role:"group","aria-label":"Plano"});n.innerHTML=`<svg viewBox="0 0 200 150" aria-hidden="true"><path class="ln" d="M100 20v38M100 58h74M100 58L62 98M100 58L138 98M174 58L138 98M26 48L62 98M100 58L26 48M62 98L24 132${s.includes("DL")?"M24 132h60M62 98l14 36M138 98v36":""}"/></svg>`;for(let r of s){let a=R("small",{text:LM[r]}),o=R("b",{text:r.length===2?"":PM[r]}),l=R("span",{cls:"who"}),c=R("button",{type:"button","aria-label":Gi[r],on:()=>e?.(r)},o,a,l);c.style.left=Qm[r][0]+"%",c.style.top=Qm[r][1]+"%",i[r]=c,n.append(c)}return{el:n,b:i,set(r,a,o="",l=!1){let c=i[r],h=a||"";c.className!==h&&(c.className=h);let u=c.lastChild;u.textContent!==o&&(u.textContent=o,c.setAttribute("aria-label",Gi[r]+(o?", "+o:""))),c.disabled!==l&&(c.disabled=l)}}}var PM=Object.fromEntries(bt.map((s,e)=>[s.room,String(e+1)])),Hd=class{constructor(e){this.remote=!0,this.send=e,this.q=[],this.night=3,this.stats={repelled:0,lured:0,camTime:0,doorTime:0},this.power=100,this.c=Object.fromEntries(wt.map(t=>[t,{at:"?",wait:0,stage:0,run:0,hits:0}])),this.levels=Object.fromEntries(wt.map(t=>[t,10])),this.door={L:!1,R:!1},this.light={L:!1,R:!1},this.heat={L:0,R:0},this.jam={L:0,R:0},this.hour=0,this.time=0,this.length=150,this.cam=0,this.camOpen=!1,this.lureCd=0,this.can={},this.blackout=null,this.fault=null,this.vo=!1,this.vc=0,this.vb=!1}apply(e,t){Object.assign(this,e);for(let i of t)i.type==="monitor"&&(this.vo=i.open),i.type==="cam"&&(this.vc=i.i),i.type==="blackout"&&(this.vb=!0),this.q.push(i);this.blackout&&!this.vb&&(this.vb=!0,this.q.push({type:"blackout"})),this.camOpen!==this.vo&&!this.blackout?(this.vo=this.camOpen,this.vc=this.cam,this.q.push({type:"monitor",open:this.camOpen})):this.camOpen&&this.cam!==this.vc&&(this.vc=this.cam,this.q.push({type:"cam",i:this.cam})),this.q.length>60&&this.q.splice(0,this.q.length-30)}tick(e){this.time+=e,this.lureCd=Math.max(0,this.lureCd-e)}drain(){return this.q.splice(0)}emit(e,t){this.q.push({type:e,...t})}get dead(){return this.camOpen&&this.fault?.cam===this.cam}get room(){return this.camOpen&&!this.dead?bt[this.cam].room:null}get active(){return!this.blackout}get usage(){return this.blackout?0:+this.door.L+ +this.door.R+ +this.light.L+ +this.light.R+ +this.camOpen}atDoor(e){return wt.find(t=>this.c[t].at==="D"+e)||null}toggleDoor(e){return this.send({a:"door",s:e}),!0}toggleLight(e){return this.send({a:"light",s:e}),!0}setCam(e){return e===this.camOpen?!1:(this.send({a:"cam",on:e}),!0)}selectCam(e){return this.send({a:"pick",i:e}),!0}lure(){return this.lureCd>0||this.fault?!1:(this.send({a:"lure"}),!0)}repair(){return!1}};function e0(s){let{snd:e}=s,t=null,i=null,n=null,r=null,a=null,o=null,l=0,c=null,h=[],u=null,d=0,f=null,p="",_="",g=!1,m=!1,y=0,M=null,x=!1,E={on:!1},T=ui("mp"),b=ui("mpo"),A={get(F){try{return sessionStorage.getItem(F)}catch{return null}},set(F,N){try{sessionStorage.setItem(F,N)}catch{}}},G=A.get("noche_token");G||(G=[...crypto.getRandomValues(new Uint8Array(12))].map(F=>F.toString(16).padStart(2,"0")).join(""),A.set("noche_token",G));let C=F=>{t?.readyState===1&&t.send(JSON.stringify(F))},P=F=>C({t:"i",...F}),K=F=>n?.p.find(N=>N.id===F),U=F=>F===n?.yo?"T\xFA":K(F)?.name||"?",X=F=>mn[K(F)?.c??0],Z=()=>n&&n.jefe===n.yo,se=(F,N)=>R("span",{cls:"pj",style:`--c:${X(F)}`},R("i"),R("span",{text:U(F)}),N),Y=(F,N,le="btn",re)=>R("button",{type:"button",cls:le,on:ie=>{N(ie)}},R("span",{text:F}),re?R("kbd",{text:re}):null);E.code=()=>location.hash.match(/sala=([A-Z]{4})/i)?.[1].toUpperCase()||null,E.open=async()=>{E.on=!0,p="entrada",s.enter(),s.bg("stage"),b.hidden=!0;let F=E.code(),N=R("input",{id:"mp-n",maxlength:12,autocomplete:"off",placeholder:"Tu nombre"});N.value=s.save.nombre||"";let le=R("p",{cls:"mmsg",role:"status"}),re=R("input",{id:"mp-c",maxlength:4,autocomplete:"off",autocapitalize:"characters",spellcheck:"false",placeholder:"ABCD"});F&&(re.value=F);let ie=I=>{if(s.save.nombre=N.value.trim().slice(0,12),s.persist(),!s.save.nombre){le.textContent="Escribe tu nombre.",N.focus();return}let O=re.value.trim().toUpperCase();if(!I&&!/^[A-Z]{4}$/.test(O)){le.textContent="El c\xF3digo tiene cuatro letras.",re.focus();return}e.click(),le.textContent=I?"Creando la sala\u2026":"Entrando\u2026",te(I?null:O,le)},w=Y("Crear sala",()=>ie(!0),F?"btn":"btn main"),v=Y("Entrar",()=>ie(!1),F?"btn main":"btn"),L=R("div",{cls:"mbox"},R("h2",{text:"Jugar en compa\xF1\xEDa"}),R("p",{text:F?`Te han invitado a la sala ${F}. Pon tu nombre y entra.`:"De dos a tres personas, cada una en su ordenador. Crea una sala y pasa el enlace."}),R("label",{cls:"mf"},"Nombre",N),F?null:R("div",{cls:"acts"},w),R("label",{cls:"mf"},F?"C\xF3digo":"\xBFTe han pasado un c\xF3digo?",R("span",{cls:"mj"},re,v)),le,R("div",{cls:"acts"},R("button",{type:"button",cls:"link",text:"Volver al men\xFA",on:()=>E.leave()})));if(N.onkeydown=I=>{I.key==="Enter"&&ie(!E.code())},re.onkeydown=I=>{I.key==="Enter"&&ie(!1)},oe("entrada",L),(N.value&&F?v:N).focus({preventScroll:!0}),u===null)try{let I=await fetch("/api/hola",{cache:"no-store"}),O=I.ok?await I.json():null;u=!!O?.salas,h=O?.wifi||[]}catch{u=!1}!u&&p==="entrada"&&(w.disabled=v.disabled=!0,le.textContent="Esta copia de la web no tiene salas para jugar en compa\xF1\xEDa. Las noches de una persona s\xED funcionan.")};let ae=()=>Array.from(crypto.getRandomValues(new Uint8Array(4)),F=>"BCDFGHJKLMNPQRSTVWXZ"[F%20]).join("");function te(F,N,le=0){let re=!F;i=F||ae(),clearTimeout(c);let ie=new WebSocket(`${location.protocol==="https:"?"wss":"ws"}://${location.host}/api/sala/${i}${re?"?crea":""}`),w=!1;t=ie,ie.onopen=()=>{w=!0,l=0,d=performance.now(),ie.send(JSON.stringify({t:"hola",n:s.save.nombre,k:G})),clearInterval(f),f=setInterval(()=>{C({t:"p",n:Math.round(performance.now())}),performance.now()-d>13e3&&ie.close()},4e3)},ie.onmessage=v=>{d=performance.now();let L;try{L=JSON.parse(v.data)}catch{return}Xe(L)},ie.onclose=()=>{if(!(t!==ie||!E.on)){if(clearInterval(f),!w&&!n){if(re&&le<5)return te(null,N,le+1);N&&(N.textContent="No se ha podido conectar. Comprueba el c\xF3digo y la conexi\xF3n.");return}if(!g){if(l++>14)return ye("Se ha perdido la conexi\xF3n con la sala.");ui("mp-net").hidden=!1,ui("mp-net").textContent="Conexi\xF3n perdida. Volviendo a entrar\u2026",c=setTimeout(()=>te(i),Math.min(3e3,300*l))}}}}let de={llena:"La sala ya tiene tres personas.",empezada:"Hay una partida en marcha. Espera a que acabe y entra otra vez.",noexiste:"Esa sala no existe o ya se ha cerrado.",otra:"Has abierto esta sala en otra pesta\xF1a.",echado:"Te han sacado de la sala."};function ye(F){g=!0,t?.close(),Re(),n=r=null,E.open().then(()=>{let N=T.querySelector(".mmsg");N&&(N.textContent=F)}),g=!1}function Re(){clearTimeout(c),clearInterval(f),clearInterval(M),t=null,a=null,o=null,_="",b.hidden=!0,b.replaceChildren(),ui("mp-net").hidden=!0,delete document.body.dataset.mp,s.game(null)}E.leave=()=>{C({t:"salir"});let F=t;Re(),F?.close(),n=r=null,E.on=!1,p="",T.replaceChildren(),E.code()&&history.replaceState(null,"",location.pathname+(s.test?"#prueba":"")),s.toMenu()},E.menu=()=>{let F=ui("d-mpausa");F.open||!n||(ui("mq-lista").hidden=!Z()||n.fase==="sala",F.showModal())},ui("mq-op").onclick=()=>s.options(),ui("mq-lista").onclick=()=>{ui("d-mpausa").close(),C({t:"lista"})},ui("mq-salir").onclick=()=>{ui("d-mpausa").close(),E.leave()};function Xe(F){if(F.t==="p"){y=Math.round(performance.now()-F.n);return}if(F.t==="adios"){de[F.por]&&ye(de[F.por]);return}if(F.t==="aviso")return s.toast(F.txt);if(F.t==="gesto"){F.p!==n?.yo&&(e.click(),e.tone({f:880,type:"triangle",d:.12,g:.12}));let N=R("p",{cls:"gesto",style:`--c:${X(F.p)}`},R("b",{text:U(F.p)})," "+Zm[F.g]);ui("mp-gestos").append(N),setTimeout(()=>N.remove(),2800);return}if(F.t==="sala"){let N=n;if(n=F,ui("mp-net").hidden=!0,N||history.replaceState(null,"",`#sala=${n.code}${s.test?"&prueba":""}`),N)for(let le of n.p){let re=N.p.find(ie=>ie.id===le.id);re?.on&&!le.on&&!le.bot&&s.toast(`${le.name} ha perdido la conexi\xF3n. Juega el autom\xE1tico.`),re&&!re.on&&le.on&&!le.bot&&s.toast(`${le.name} ha vuelto.`),!re&&N.fase==="sala"&&le.id!==n.yo&&(e.knock(.3),s.toast(`${le.name} ha entrado.`))}ve();return}F.t==="v"&&(r=F.s,n&&["juego","final"].includes(n.fase)?Ot(F.ev):n?.fase==="reglas"&&o?.reglas?.(r))}function oe(F,...N){_=F,T.className="screen m-"+F,T.replaceChildren(...N),s.show("mp")}function ve(){if(n.fase==="juego"||n.fase==="final"&&!x&&p==="juego"){n.fase==="juego"?p!=="juego"&&ht():di();return}if(n.fase==="final"){p!=="final"?di():m||pt();return}if(x=!1,n.fase==="sala")return p!=="sala"&&(p="sala",Ce(),s.bg("stage"),e.level("ambient",.45)),je();if(n.fase==="reglas")return p!=="reglas"&&(p="reglas",Ce(),s.bg("stage"),r=null),Lt();n.fase==="cuenta"&&p!=="cuenta"&&(p="cuenta",Be())}function Ce(){clearInterval(M),a=null,o=null,m=!1,s.game(null),b.hidden=!0,b.replaceChildren(),delete document.body.dataset.mp,s.stopScare(),ui("mp-gestos").classList.remove("alto")}let Oe=()=>`${["localhost","127.0.0.1"].includes(location.hostname)&&h[0]||location.origin}${location.pathname}#sala=${n.code}`;async function Me(F){let N=Oe(),le=F.currentTarget,re=!1;try{await navigator.clipboard.writeText(N),re=!0}catch{let ie=ui("mp-link");ie.focus(),ie.select();try{re=document.execCommand("copy")}catch{}}le.textContent=re?"Copiado":"Selecci\xF3nalo y c\xF3pialo",setTimeout(()=>{le.isConnected&&(le.textContent="Copiar enlace")},2200)}function je(){let F=document.activeElement?.dataset?.f,N=T.querySelector(".mgrid")?.scrollTop||0,le=os[n.juego],re=n.p.length,ie=R("input",{id:"mp-link",readonly:!0,"aria-label":"Enlace de la sala"});ie.value=Oe(),ie.onfocus=()=>ie.select();let w=Math.max(0,...n.p.map(k=>k.pts)),v=R("ul",{cls:"mpl"},...n.p.map(k=>R("li",{style:`--c:${mn[k.c]}`},R("i"),R("span",{},R("b",{text:k.name}),R("small",{text:[k.id===n.yo?"t\xFA":null,k.id===n.jefe?"elige juego":null,k.bot?"autom\xE1tico":k.on?null:"sin conexi\xF3n"].filter(Boolean).join(", ")})),R("em",{text:`${k.pts} ${k.pts===1?"punto":"puntos"}`,cls:w&&k.pts===w?"top":""}),Z()&&k.id!==n.yo?R("button",{type:"button",cls:"mx","aria-label":`Quitar a ${k.name}`,text:"Quitar",on:()=>C(k.bot?{t:"bot",p:k.id}:{t:"echa",p:k.id})}):null)),...Array.from({length:3-re},()=>R("li",{cls:"vac"},R("i"),R("span",{text:"Sitio libre"}),Z()?R("button",{type:"button",cls:"mx",text:"Poner autom\xE1tico",on:()=>C({t:"bot"})}):null))),L=R("div",{cls:"mgrid",role:"group","aria-label":"Juegos"},...Bd.map(k=>{let W=os[k];return R("button",{type:"button","data-f":k,"aria-pressed":String(k===n.juego),disabled:!Z(),on:()=>{e.click(),C({t:"elige",j:k})}},R("b",{text:W.n}),R("span",{text:W.que}),R("small",{text:W.tipo+(W.min>re?". Hacen falta tres":n.jugadas[k]?`. Jugado ${n.jugadas[k]}`:"")}))})),I=["control","relevo"].includes(n.juego)&&Z()?R("label",{cls:"mniv"},"Dificultad",R("select",{"data-f":"niv"},...["Suave","Normal","Dura","Muy dura","Imposible"].map((k,W)=>R("option",{value:W+1,text:k,selected:n.nivel===W+1})))):null;I&&(I.querySelector("select").onchange=k=>C({t:"nivel",n:Number(k.target.value)}));let O=le.min>re;oe("sala",R("div",{cls:"mside"},R("p",{cls:"mcode"},"Sala ",R("b",{text:n.code})),R("div",{cls:"mlink"},ie,R("button",{type:"button",cls:"btn",text:"Copiar enlace",on:Me})),R("p",{cls:"mut",text:re<3?"Pasa el enlace. Quien lo abra entra aqu\xED.":"Ya est\xE1is los tres."}),v,R("button",{type:"button",cls:"link",text:"Salir de la sala",on:()=>E.leave()})),R("div",{cls:"mmain"},L,R("div",{cls:"mgo"},Z()?[R("button",{type:"button",cls:"btn main","data-f":"go",disabled:O,text:O?"Hacen falta tres":"Jugar",on:()=>{e.click(),C({t:"empieza"})}}),R("button",{type:"button",cls:"btn","data-f":"azar",disabled:re<2,text:"Al azar",on:()=>C({t:"azar"})}),R("button",{type:"button",cls:"btn","data-f":"camp",disabled:re<2,text:"Tres noches seguidas",title:"Sala de control, con mantenimiento entre noche y noche",on:()=>C({t:"campana"})}),I]:R("p",{cls:"mut",text:`Elige ${K(n.jefe)?.name||"otra persona"}. Ahora: ${le.n}.`})))),T.querySelector(".mgrid").scrollTop=N,F&&T.querySelector(`[data-f="${F}"]`)?.focus({preventScroll:!0})}function Lt(){let F=os[n.juego],N=K(n.yo),le=R("div",{cls:"mrol"}),re=R("div",{cls:"mready"},...n.p.map(v=>R("span",{cls:"pj"+(v.ok||!v.on?" ok":""),style:`--c:${mn[v.c]}`},R("i"),R("span",{text:v.name}),R("small",{text:v.ok||!v.on&&v.bot?"listo":"leyendo"})))),ie=R("button",{type:"button",cls:"btn main",disabled:N?.ok,text:N?.ok?"Esperando a los dem\xE1s":"Todo claro",on:()=>{e.click(),C({t:"listo"})}}),w=n.camp?`Tres noches seguidas, parte ${n.camp.i+1} de ${n.camp.n}`:F.tipo;oe("reglas",R("div",{cls:"mbox ancho"},R("p",{cls:"mtipo",text:w}),R("h2",{text:F.n}),R("p",{cls:"mque",text:F.que}),le,R("ul",{cls:"mcomo"},...F.como.map(v=>R("li",{text:v}))),re,R("div",{cls:"acts"},ie,Z()?R("button",{type:"button",cls:"link",text:"Empezar ya",on:()=>C({t:"ya"})}):null,Z()?R("button",{type:"button",cls:"link",text:"Cambiar de juego",on:()=>C({t:"lista"})}):null))),ie.focus({preventScroll:!0}),o={reglas(v){let L=v.roles?.length>1?v.roles.map(k=>gn[k]).join(" + "):v.yo&&v.rol==="muneco"?Nt[v.yo].name:gn[v.rol],I=v.roles?.length>1?"Sois dos: llevas dos puestos.":v.rol==="muneco"?`${zn[v.yo][0]}. ${zn[v.yo][1]}`:CM[v.rol],O=L+I+JSON.stringify(v.who||0);le.dataset.k!==O&&(le.dataset.k=O,le.replaceChildren(...I?[R("p",{},"Eres: ",R("b",{text:L})),R("p",{text:I})]:[]),v.rol==="muneco"&&le.append(R("div",{cls:"chips"},...wt.map(k=>{let W=Object.entries(v.who).find(([,B])=>B===k)?.[0];return R("button",{type:"button",cls:"chip","aria-pressed":String(v.yo===k),disabled:W&&W!==n.yo,text:Nt[k].name+(W&&W!==n.yo?` (${U(W)})`:""),on:()=>P({a:"pj",k})})}))))}},r&&o.reglas(r)}function Be(){let F=3,N=R("b",{text:"3","aria-live":"assertive"});oe("cuenta",R("p",{text:os[n.juego].n}),N),e.tone({f:330,type:"triangle",d:.2,g:.2}),e.heart(1),clearInterval(M),M=setInterval(()=>{if(--F<=0)return clearInterval(M);N.textContent=F,e.tone({f:330,type:"triangle",d:.2,g:.2}),e.heart(1)},1e3)}function ht(){clearInterval(M),p="juego",x=m=!1,a=null,o=null,b.replaceChildren(),e.sting()}let ot=(F,N)=>R("div",{cls:"mhead"},R("b",{text:F}),N||null),Qe=()=>{let F=R("div",{cls:"chips av",hidden:!0},...Zm.map((N,le)=>R("button",{type:"button",cls:"chip",text:N,on:()=>{C({t:"gesto",g:le}),F.hidden=!0}})));return R("div",{cls:"avw"},R("button",{type:"button",cls:"chip",text:"Avisar","aria-expanded":"false",on:N=>{F.hidden=!F.hidden,N.currentTarget.setAttribute("aria-expanded",String(!F.hidden))}}),F)};function Ot(F){if(x)return;let N=n.juego,le=r.noche?"noche":"panel",re=le+(r.roles?r.roles.join():r.rol);if(m){for(let ie of F)["attack"].includes(ie.type);return}if(N==="carrera"&&F.some(ie=>ie.type==="cae"&&ie.p===n.yo)){let ie=F.find(w=>w.type==="cae"&&w.p===n.yo);return xt(ie.by||"bruno")}if(le==="panel"&&F.some(ie=>ie.type==="attack"&&["mantenimiento","escondite"].includes(N)))return xt(F.find(ie=>ie.type==="attack").who);if(o?.key!==re&&(o=null,r.noche?(a||(a=new Hd(P),s.playRemote(a,N)),document.body.dataset.mp=[r.noche.can.door?"":"nodoor",r.noche.can.light?"":"nolight",r.noche.can.cam?"":"nocam",r.noche.can.solo?"solo":"",r.noche.hideP?"nopow":""].join(" ").trim(),o=ii[N]?.(r)||{},o.key=re,b.replaceChildren(...[o.el,o.roles?null:Qe()].filter(Boolean)),b.hidden=!1):(a=null,s.game(null),delete document.body.dataset.mp,b.hidden=!0,o=mt[N](r),o.key=re,oe("panel",o.el,R("div",{cls:"pie"},Qe(),R("button",{type:"button",cls:"chip",text:"Men\xFA",on:()=>E.menu()}))),T.classList.add("j-"+N))),r.noche)a.apply({...r.noche},F);else for(let ie of F)E.event(ie);o.up?.(r)}function xt(F,N){m=!0,a=null,s.game(null),b.hidden=!0,delete document.body.dataset.mp,s.susto(F,()=>{if(m=!1,o=null,N)return N();s.back(),n?.fase==="juego"&&r?Ot([]):n?.fase==="final"&&pt()})}function di(){x=!0,p="final";let F=n.fin,N=()=>{n?.fase==="final"&&pt(!0)};if(a=null,o=null,s.game(null),b.hidden=!0,delete document.body.dataset.mp,!m){if(F.by&&F.scare.includes(n.yo)&&n.juego!=="carrera")return xt(F.by,()=>{s.back(),N()});N()}}function pt(F){let N=n.fin,le=os[n.juego],re=N.winners.includes(n.yo),ie=le.tipo==="Cooperativo";(_!=="final"||F)&&(s.bg("stage",re?null:N.by),re?e.win():e.powerDown());let w=N.camp?.fin?"Las tres noches, superadas":ie?re?"Lo hab\xE9is conseguido":"Esta vez no":N.winners.length>1&&re&&n.juego!=="caza"&&n.juego!=="traidor"?"Empate":re?"Has ganado":"Has perdido",v=[...n.p].sort((L,I)=>I.pts-L.pts);oe("final",R("div",{cls:"mbox ancho"},R("p",{cls:"mtipo",text:le.n}),R("h2",{text:w}),R("p",{cls:"mque",text:N.text}),N.malo&&!N.text.includes(K(N.malo)?.name)?R("p",{},"Quien saboteaba: ",se(N.malo)):null,R("table",{cls:"mtab"},R("caption",{text:"Puntos de la tarde"}),...v.map((L,I)=>R("tr",{cls:N.winners.includes(L.id)?"win":""},R("td",{text:I+1}),R("td",{},se(L.id)),R("td",{text:N.pts?`${N.pts[L.id]} en esta partida`:N.suma[L.id]?`+${N.suma[L.id]}`:""}),R("td",{text:L.pts})))),R("div",{cls:"acts"},Z()?[R("button",{type:"button",cls:"btn main",text:n.camp?N.camp?.fin?"Volver a los juegos":N.gana||n.juego==="mantenimiento"?"Siguiente parte":"Repetir la noche":"Otra vez",on:()=>C({t:"otra"})}),R("button",{type:"button",cls:"btn",text:"Elegir otro juego",on:()=>C({t:"lista"})})]:R("p",{cls:"mut",text:`${K(n.jefe)?.name||"Otra persona"} elige qu\xE9 viene ahora.`})))),Z()&&T.querySelector(".btn.main").focus({preventScroll:!0})}let st=(F,N)=>{N=String(N),F.textContent!==N&&(F.textContent=N)},Pt=(F,N)=>{F.style.width=$m(N,0,1)*100+"%"},ti=F=>{let N=R("div",{cls:"seq"}),le=R("p",{cls:"mut"}),re=R("div",{cls:"cab"},...zd.map(([v,L,I],O)=>R("button",{type:"button",style:`--c:${I}`,"aria-label":L,on:()=>F(O)},R("b",{text:v}),R("span",{text:L}),R("kbd",{text:O+1})))),ie=R("div",{cls:"cable"},le,N,re),w="";return{el:ie,up(v,L){if(ie.hidden=!v,!v)return;st(le,L);let I=v.seq.join()+v.i;I!==w&&(w=I,N.replaceChildren(...v.seq.map((O,k)=>R("i",{cls:k<v.i?"ok":k===v.i?"now":"",style:`--c:${zd[O][2]}`,text:zd[O][0]}))))},shake(){ie.classList.remove("mal"),ie.offsetWidth,ie.classList.add("mal")}}},Kt=(F,N,le)=>{let re=R("em"),ie=R("span",{text:F}),w=R("button",{type:"button",cls:"ctrl cob",on:N},ie,le?R("kbd",{text:le}):null,re);return{el:w,up(v,L,I){w.disabled=v>0,re.style.width=v>0?(1-v/L)*100+"%":"0",I&&st(ie,I)}}},zt=()=>{let F=R("b"),N=R("span");return{el:R("div",{cls:"mrel"},F,N),up(le,re){st(F,le),st(N,re||""),F.classList.toggle("low",typeof le=="number"&&le<=15)}}},q=F=>`${Oc[F]} ${F==="senuelo"?"no funciona":"no funcionan"}`,ii={caza(F){return{el:R("div",{cls:"mcol"},ot("Guardia"),...Object.entries(F.who).map(([N,le])=>R("p",{},se(N),` es ${Nt[le].name}`)),R("p",{cls:"mut",text:"Puerta cerrada y luz encendida: el mu\xF1eco se va."}))}},control(F){let N=R("div",{cls:"mfal"}),le=R("p",{cls:"msw"}),re=R("div");return{el:R("div",{cls:"mcol"},ot(F.roles.map(ie=>gn[ie]).join(" + ")),re,le,N),k:"",up(ie){st(le,ie.swap?`Cambio de puesto en ${ie.swap}`:"");let w=JSON.stringify([ie.fallos,ie.quien]);w!==this.k&&(this.k=w,re.replaceChildren(...Object.entries(ie.quien).filter(([,v])=>v!==n.yo).map(([v,L])=>R("p",{},se(L)," "+gn[v].toLowerCase()))),N.replaceChildren(...ie.fallos.map(v=>R("p",{cls:"alerta",text:q(v)}))))}}},traidor(F){let N=R("ol",{cls:"mlog"}),le=R("div"),re=R("button",{type:"button",cls:"ctrl",on:()=>P({a:"reunion"})},R("span",{text:"Reuni\xF3n"})),ie=F.rol==="saboteador"?Object.entries(Nc).map(([v,[L,I,O]])=>{let k=Kt(L,()=>P({a:"sab",k:v}));return k.el.title=I,[v,k,O]}):[],w=R("div",{cls:"mvoto",role:"dialog","aria-label":"Votaci\xF3n",hidden:!0});return b.dataset.x="",{el:R("div",{cls:"mcol"},ot(gn[F.rol]),le,ie.length?R("div",{cls:"msab"},...ie.map(v=>v[1].el)):null,re,N,w),k:"",kv:"",up(v){for(let[I,O,k]of ie)O.up(v.cd[I],k);re.disabled=!v.boton||v.wait>0||!!v.reu||!!v.noche.blackout,st(re.firstChild,v.boton?v.wait>0?`Reuni\xF3n en ${v.wait}`:"Convocar reuni\xF3n":"Reuni\xF3n gastada");let L=JSON.stringify([v.log,v.ver]);if(L!==this.k&&(this.k=L,N.replaceChildren(...v.log.map(I=>R("li",{text:`${I.h.replace(" AM","")}: ${I.txt}`}))),le.replaceChildren(...n.p.filter(I=>I.id!==n.yo).map(I=>R("p",{},se(I.id),` ${{mesa:"en la mesa",camaras:"en las c\xE1maras"}[v.ver[I.id]]||"en la "+v.ver[I.id]}`)))),w.hidden=!v.reu,v.reu){let I=JSON.stringify([v.reu.votado,v.reu.mio===void 0]);if(I!==this.kv){this.kv=I;let O=v.reu.mio!==void 0;w.replaceChildren(R("h3",{text:"\xBFQui\xE9n sabotea?"}),R("p",{},se(v.reu.por)," ha convocado la reuni\xF3n. Hablad. Hacen falta dos votos."),R("div",{cls:"stack"},...n.p.filter(k=>k.id!==n.yo).map(k=>R("button",{type:"button",cls:"btn",disabled:O,on:()=>P({a:"voto",q:k.id})},se(k.id))),R("button",{type:"button",cls:"btn",disabled:O,text:"No echar a nadie",on:()=>P({a:"voto",q:null})})),R("p",{cls:"mut",id:"mv-t"}),R("p",{cls:"mut",text:`Han votado ${v.reu.votado.length} de ${n.p.length}.`}))}st(w.querySelector("#mv-t"),`Quedan ${v.reu.t} segundos.`)}else this.kv=""}}},carrera(){let F={};return{el:R("div",{cls:"mcol"},ot("Tus rivales"),...n.p.filter(N=>N.id!==n.yo).map(N=>{let le=Kt("Enviar mu\xF1eco",()=>P({a:"envia",q:N.id})),re=R("span",{cls:"est"});return F[N.id]={c:le,s:re},R("div",{cls:"mriv"},R("p",{},se(N.id)," ",re),le.el)})),up(N){for(let le of N.rivales){let re=F[le.p];st(re.s,le.vivo?`${le.power} %${le.peligro?", tiene algo en la puerta":""}`:"eliminado"),re.c.el.hidden=!le.vivo,re.c.up(N.cd,13,N.cd>0?`Enviar en ${N.cd}`:"Enviar mu\xF1eco")}}}}};ii.relevo=ii.control;let mt={caza(F){let N=["stage","dining","reef","hallL","cornerL","hallR","kitchen","DL","DR"],le=B=>P({a:"go",r:B}),re=Fc(N,le),ie=zt(),w=R("p",{cls:"mest",role:"status"}),v=R("div",{cls:"mbar"},R("i")),L=R("button",{type:"button",cls:"btn main",on:()=>P({a:"in"})},R("span",{text:"Entrar"}),R("kbd",{text:"Espacio"})),I=Kt(zn[F.yo][0],()=>P({a:"pow"}),"F"),O=R("div",{cls:"mbar cd"},R("i")),k=5.6,W=0;return{el:R("div",{cls:"pgrid"},R("div",{cls:"pizq"},ot(Nt[F.yo].name),ie.el,w,O,R("div",{cls:"pent"},L,v),I.el,R("p",{cls:"mut",text:zn[F.yo][1]})),re.el),bg:B=>{let H=r.h.at,he=H==="DL"?"cornerL":H==="DR"?"hallR":H;B.tableau(he,[[F.yo,0],...r.socio.filter(me=>me.at===H).map(me=>[me.k,0])],F.yo==="tiko")},key2:{" ":()=>P({a:"in"}),f:()=>P({a:"pow"})},up(B){let H=B.h,he=H.at.length===2,me=he?[H.at==="DL"?"hallL":"hallR"]:[...Un[H.at],...H.at==="hallL"||H.at==="cornerL"?["DL"]:H.at==="hallR"?["DR"]:[]];H.cd>W+1&&(k=H.cd),W=H.cd,ie.up(B.quedan,`segundos. Energ\xEDa del guardia: ${B.power} %`);for(let D of N){let ne=B.socio.find(fe=>fe.at===D);re.set(D,D===H.at?"yo":me.includes(D)&&H.cd<=0?"ir":"",D===H.at?Nt[B.yo].name:ne?Nt[ne.k].name:"",!(me.includes(D)&&H.cd<=0)&&D!==H.at)}st(w,B.apagon?"Se ha quedado sin energ\xEDa. \xA1Las puertas est\xE1n abiertas!":he?H.shut?H.lit?"Puerta cerrada y luz encima. \xA1Te est\xE1n echando!":"La puerta est\xE1 cerrada. Espera o vete.":H.door>=1?"\xA1Entra ahora!":"La puerta est\xE1 abierta. Prep\xE1rate\u2026":H.seen?"La c\xE1mara te est\xE1 mirando. Vas m\xE1s despacio.":H.cd>0?"Cogiendo impulso\u2026":"Elige una sala en el plano."),w.classList.toggle("alerta",!!(H.seen||H.lit)),Pt(O.firstChild,1-H.cd/k),O.style.visibility=he||H.cd<=0?"hidden":"visible",L.disabled=!(he&&H.door>=1&&!H.shut),Pt(v.firstChild,he?H.door:0),I.up(H.pow,zn[B.yo][2],H.mute>0?`En silencio, ${Math.ceil(H.mute)}`:zn[B.yo][0])}}},control(F){let N=R("div",{cls:"mfal"}),le=R("p",{cls:"msw"}),re=R("b",{cls:"pw"}),ie=R("span",{cls:"mut"}),w=R("i",{cls:"zona"}),v=R("i",{cls:"aguja"}),L=R("div",{cls:"gen",on:()=>fe()},w,v),I=R("p",{cls:"mut"}),O=R("button",{type:"button",cls:"btn main gr",on:()=>fe()},R("span",{text:"Dar corriente"}),R("kbd",{text:"Espacio"})),k=ti(ue=>P({a:"tecla",k:ue})),W=R("div"),B=F.gen,H=performance.now(),he=0,me=0,D="",ne=()=>{if(B.stall>0)return B.x;let ue=(B.t+(performance.now()-H)/1e3)*B.v%2;return ue<1?ue:2-ue},fe=()=>{performance.now()<me||(me=performance.now()+180,P({a:"dar",x:Math.round(ne()*1e3)/1e3}))};return{el:R("div",{cls:"pgrid ing"},R("div",{cls:"pizq"},ot(gn.ingeniero),R("p",{cls:"pwr"},re,ie),W,le,N),R("div",{cls:"pder"},R("div",{cls:"caja"},R("h3",{text:"Generador"}),L,O,I),R("div",{cls:"caja"},R("h3",{text:"Aver\xEDas"}),k.el,R("p",{cls:"mut nada",text:"Todo funciona."})))),bg:"office",key2:{" ":fe,1:()=>P({a:"tecla",k:0}),2:()=>P({a:"tecla",k:1}),3:()=>P({a:"tecla",k:2}),4:()=>P({a:"tecla",k:3})},ev(ue){ue.type==="carga"&&(L.classList.remove("bien","mal"),L.offsetWidth,L.classList.add(ue.ok?"bien":"mal"),ue.ok?e.tone({f:420+ue.combo*40,to:900,type:"triangle",d:.16,g:.2}):e.strain("R",!0)),ue.type==="cable"&&(ue.ok?e.click():(e.denied(),k.shake()))},frame(){he=ne(),v.style.left=he*100+"%"},up(ue){B=ue.gen,H=performance.now(),st(re,ue.power+" %"),re.classList.toggle("low",ue.power<=20),st(ie,`Consumo: ${ue.usage} de 5. Son las ${ue.hour||12}.`),w.style.left=(B.z-B.w/2)*100+"%",w.style.width=B.w*100+"%",O.disabled=B.stall>0,st(I,B.stall>0?"Se ha calado\u2026":B.combo?`${B.combo} seguidas`:"Pulsa cuando la aguja pase por la zona amarilla."),k.up(ue.cable,ue.cable?`${q(ue.cable.f)}. Repite los cables:`:""),k.el.nextSibling.hidden=!!ue.cable,st(le,ue.swap?`Cambio de puesto en ${ue.swap}`:"");let ge=JSON.stringify([ue.fallos,ue.quien]);ge!==D&&(D=ge,N.replaceChildren(...ue.fallos.slice(1).map(be=>R("p",{cls:"alerta",text:"Despu\xE9s: "+q(be).toLowerCase()}))),W.replaceChildren(...Object.entries(ue.quien).filter(([,be])=>be!==n.yo).map(([be,ze])=>R("p",{},se(ze)," "+gn[be].toLowerCase()))))}}},carrera(){let F=R("div");return{el:R("div",{cls:"pgrid solo"},R("div",{cls:"caja"},R("h2",{text:"Te han pillado"}),R("p",{text:"Mira c\xF3mo acaban los dem\xE1s."}),F)),bg:"stage",up(N){F.replaceChildren(...N.rivales.map(le=>R("p",{},se(le.p),` ${le.vivo?`${le.power} %${le.peligro?", con algo en la puerta":""}`:"eliminado"}`)))}}},mantenimiento(F){let N=zt(),le=R("ul",{cls:"mav"}),re=k=>le.replaceChildren(...Object.entries(k.f).map(([W,B])=>R("li",{cls:B.ok?"ok":""},R("b",{text:Gi[W]}),R("span",{text:B.ok?"arreglado":`${B.i} de ${B.n} cables`})))),ie=R("p",{cls:"mut"}),w=bt.map(k=>k.room);if(F.rol==="radar"){let k=Fc(w,H=>P({a:"ruido",r:H})),W=R("p",{cls:"mest"}),B=R("p",{cls:"mut"});return{el:R("div",{cls:"pgrid"},R("div",{cls:"pizq"},ot(gn.radar),N.el,W,B,le,ie),k.el),bg:H=>H.tableau(r.bicho.at,[[r.k,0]],r.k==="tiko"),up(H){N.up(H.left,"segundos"),re(H),st(ie,`Capturas: ${H.caught} de 3.`),st(W,`${Nt[H.k].name} est\xE1 en: ${Gi[H.bicho.at]}. Va hacia: ${Gi[H.bicho.next]}.`),st(B,H.cd>0?`Podr\xE1s hacer ruido en ${H.cd}.`:"Pulsa una sala para hacer ruido y atraerlo.");for(let he of w){let me=H.ob.filter(D=>D.at===he&&!D.out).map(D=>U(D.p)+(D.hide?" (escondite)":""));he===H.bicho.at&&me.unshift(Nt[H.k].name),k.set(he,he===H.bicho.at?"mal":he===H.bicho.next?"luego":me.length?"yo":H.cd<=0?"ir":"",me.join(", "),H.cd>0)}}}}let v=Fc(w,k=>P({a:"go",r:k})),L=R("p",{cls:"mest"}),I=ti(k=>P({a:"tecla",k})),O=R("button",{type:"button",cls:"btn",on:()=>P({a:"hide"})},R("span",{text:"Esconderse"}),R("kbd",{text:"Espacio"}));return{el:R("div",{cls:"pgrid"},R("div",{cls:"pizq"},ot(gn.obrero),N.el,L,O,I.el,le,ie),v.el),bg:k=>k.tableau(r.at,r.aqui?[[r.k,0]]:[],r.k==="tiko",r.hide?.25:1),key2:{" ":()=>P({a:"hide"}),1:()=>P({a:"tecla",k:0}),2:()=>P({a:"tecla",k:1}),3:()=>P({a:"tecla",k:2}),4:()=>P({a:"tecla",k:3})},ev(k){k.type==="cable"&&(k.ok?e.click():(e.denied(),I.shake()))},up(k){N.up(k.left,"segundos"),re(k),st(ie,`Capturas: ${k.caught} de 3.`),st(L,k.out>0?`Te ha pillado. Vuelves en ${k.out}.`:k.go?`Caminando hacia: ${Gi[k.go]}\u2026`:k.aqui?k.hide?"Est\xE1 aqu\xED. No te muevas.":"\xA1Est\xE1 aqu\xED! \xA1Esc\xF3ndete!":k.hide?"Te has escondido. \xBFSe ha ido ya?":`Est\xE1s en: ${Gi[k.at]}.`),L.classList.toggle("alerta",k.aqui),st(O.firstChild,k.hide?"Salir del escondite":"Esconderse"),O.disabled=k.out>0||!!k.go,I.up(k.out>0||k.go||k.hide?null:k.cable,"Repite los cables en orden:");for(let W of w){let B=Un[k.at].includes(W)&&!k.go&&!k.hide&&k.out<=0;v.set(W,W===k.at&&k.out<=0?"yo":B?"ir":k.f[W]&&!k.f[W].ok?"aver":"",W===k.at&&k.out<=0?"T\xFA":k.f[W]&&!k.f[W].ok?"aver\xEDa":"",!B&&W!==k.at)}}}},quieto(){let F=zt(),N=R("p",{cls:"mluz",role:"status"}),le={},re=R("div",{cls:"mpista"},...n.p.map(W=>{let B=R("i");return le[W.id]=B,R("div",{style:`--c:${mn[W.c]}`},R("span",{text:W.id===n.yo?"T\xFA":W.name}),R("div",{cls:"via"},B))})),ie=0,w=W=>{W!==ie&&(ie=W,P({a:"go",v:W}))},v=(W,B,H)=>{let he=R("button",{type:"button",cls:"btn hold"},R("span",{text:W}),R("kbd",{text:H}));return he.onpointerdown=me=>{try{he.setPointerCapture(me.pointerId)}catch{}w(B)},he.onpointerup=he.onpointercancel=he.onlostpointercapture=()=>w(0),he},L=Kt("Empujar",()=>P({a:"push"}),"F"),I=Math.PI,O=0,k="";return{el:R("div",{cls:"pfoto"},R("div",{cls:"ptop"},F.el,N),R("div",{cls:"pbajo"},re,R("div",{cls:"fila"},v("Andar",1,"\u2191"),v("Correr",2,"\u2192"),L.el))),bg:(W,B)=>{let H=r.st==="espalda"?Math.PI:0;I+=$m(H-I,-9*B,9*B);let he=r.p[n.yo].x/100;O+=(he-O)*Math.min(1,B*3),W.tableau("hallR",[["bruno",I,.04+O*.5]])},down:{arrowup:()=>w(1),w:()=>w(1),arrowright:()=>w(2),d:()=>w(2),f:()=>P({a:"push"})},upk:{arrowup:()=>w(0),w:()=>w(0),arrowright:()=>w(0),d:()=>w(0)},blur:()=>w(0),ev(W){W.type==="gira"?(e.laugh(.2),e.tone({f:90,to:60,type:"sawtooth",d:.5,g:.25,lp:400})):W.type==="mira"?e.sting():W.type==="pillado"?(e.glitch(),s.world().fx.shake=s.save.reduced?0:.05,s.world().fx.stat=1.2,s.caption("Te ha visto. Vuelves atr\xE1s.")):W.type==="empujon"?(e.bang(),s.caption(`${U(W.de)} te ha empujado.`)):W.type==="otro"&&s.caption(`Ha visto a ${U(W.p)}.`)},up(W){F.up(W.left,"segundos"),k!==W.st&&(k=W.st,st(N,{espalda:"De espaldas. Avanza",gira:"\xA1Se gira! \xA1Suelta!",mira:"Te mira. Ni respires"}[W.st]),N.dataset.s=W.st);for(let[B,H]of Object.entries(W.p))le[B].style.left=H.x+"%",le[B].classList.toggle("k",H.stun);L.up(W.cd,9)}}},orquesta(){let F=R("p",{cls:"mluz",role:"status"}),N=R("div",{cls:"mvid"}),le=Gd.map(([O],k)=>R("button",{type:"button",cls:"nota n"+k,on:()=>I(k)},R("b",{text:Nt[O].name}),R("kbd",{text:k+1}))),re=R("div",{cls:"mdots"}),ie=[],w={},v="",L=(O,k=.3)=>{let W=Gd[O][1];e.tone({f:W,type:"triangle",d:.45,g:k,wet:.5,vib:4}),e.tone({f:W*2.01,type:"sine",d:.3,g:k*.35,wet:.6}),w[O]=.32,le[O].classList.add("on"),setTimeout(()=>le[O].classList.remove("on"),280)},I=O=>{r.st!=="repite"||r.yo.bad||r.yo.ok||(L(O),P({a:"nota",k:O}))};return{el:R("div",{cls:"pfoto"},R("div",{cls:"ptop"},N,F,re),R("div",{cls:"pbajo"},R("div",{cls:"fila notas"},...le))),key2:{1:()=>I(0),2:()=>I(1),3:()=>I(2),4:()=>I(3)},bg:(O,k)=>{for(let W in w)w[W]-=k;O.banda(Gd.map(([W],B)=>[W,(w[B]||0)>0]))},ev(O){if(O.type==="suena"){let k=performance.now()+1100;ie=O.seq.map((W,B)=>[k+B*O.step*1e3,W])}else O.type==="falla"?(e.denied(),O.p===n.yo?(s.world().fx.stat=1.1,e.glitch()):s.caption(`${U(O.p)} ha fallado.`)):O.type==="vida"?(s.caption("Pierdes una vida."),e.laugh(0)):O.type==="lento"?s.caption("Has acabado en \xFAltimo lugar. Pierdes una vida."):O.type==="fuera"?s.caption("Te has quedado sin vidas."):O.type==="clava"&&O.p===n.yo?e.medal():O.type==="todos"&&s.caption("Hab\xE9is fallado a la vez. Nadie pierde vida.")},frame(){let O=performance.now();for(;ie.length&&ie[0][0]<=O;)L(ie.shift()[1])},up(O){let k=O.lives[n.yo]>0;st(F,k?O.st==="oye"?O.rev?"Escucha. Esta va al rev\xE9s":"Escucha":O.st==="repite"?O.yo.ok?"Bien. Espera a los dem\xE1s":O.yo.bad?"Esa no era":O.rev?"Repite al rev\xE9s":"Repite":`Ronda ${O.r} terminada`:"Te has quedado fuera"),F.dataset.s=O.st==="repite"&&!O.yo.bad?"espalda":O.yo.bad?"mira":"";let W=JSON.stringify([O.lives,O.a,O.n]);if(W!==v){v=W,N.replaceChildren(...n.p.map(B=>R("span",{cls:"pj",style:`--c:${mn[B.c]}`},R("i"),R("span",{text:U(B.id)}),R("em",{text:"\u2665".repeat(O.lives[B.id])||"fuera","aria-label":`${O.lives[B.id]} vidas`}),R("small",{text:O.a[B.id].bad?"ha fallado":O.a[B.id].ok?"hecho":""})))),re.replaceChildren(...Array.from({length:O.n},(B,H)=>R("i",{cls:H<O.yo.i?"on":""})));for(let B of le)B.disabled=!k||O.st!=="repite"||O.yo.bad||O.yo.ok}}}},escondite(){let F=bt.map(L=>L.room),N=Fc(F,L=>P({a:"sala",r:L})),le=zt(),re=R("p",{cls:"mest",role:"status"}),ie=R("div",{cls:"mvid"}),w=R("div"),v="";return{el:R("div",{cls:"pgrid"},R("div",{cls:"pizq"},le.el,re,w,ie),N.el),bg:L=>{let I=r;if(I.st==="revela"){let O=I.busca[Math.floor(performance.now()/2500)%Math.max(1,I.busca.length)]||"stage";L.tableau(O,[[I.k,0]])}else I.mio?L.tableau(I.mio,[]):L.tableau("stage",[["bruno",0],["tima",0],["otto",0]])},ev(L){L.type==="ronda"&&e.sting(),L.type==="elige"&&e.click(),L.type==="busca"&&e.steps(-.6,4,.8),L.type==="revela"&&e.door("L",!1)},up(L){le.up(L.t,`Ronda ${L.r} de ${L.total}`);let I=L.caza===n.yo;st(re,L.st==="esconde"?I?"Los dem\xE1s se esconden. Cierra los ojos.":L.mio?`Te escondes en: ${Gi[L.mio]}. Puedes cambiar.`:"Elige d\xF3nde esconderte. El n\xFAmero son los puntos.":L.st==="busca"?I?`Elige dos salas de las marcadas. Llevas ${L.busca.length}.`:`${U(L.caza)} te est\xE1 buscando\u2026`:"Se abren las puertas");for(let k of F){let W=L.sel?Object.entries(L.sel).filter(([,H])=>H===k).map(([H])=>U(H)):[],B=L.st==="esconde"&&!I||L.st==="busca"&&I&&L.pistas.includes(k)&&!L.busca.includes(k);N.set(k,L.st==="revela"?L.busca.includes(k)?"mal":W.length?"yo":"":k===L.mio?"yo":I&&L.busca.includes(k)?"mal":B?"ir":"",W.length?W.join(", "):`${L.val[k]} ${L.val[k]===1?"punto":"puntos"}`,!B)}let O=JSON.stringify([L.pts,L.found,L.caza]);O!==v&&(v=O,ie.replaceChildren(...n.p.map(k=>R("span",{cls:"pj",style:`--c:${mn[k.c]}`},R("i"),R("span",{text:U(k.id)}),R("em",{text:L.pts[k.id]}),R("small",{text:k.id===L.caza?"busca":""})))),w.replaceChildren(...L.found?[R("p",{cls:"mque",text:L.found.length?`Pillados: ${L.found.map(U).join(" y ")}.`:"Nadie ha ca\xEDdo."})]:[]))}}},ojo(){let F=R("p",{cls:"mluz",role:"status"}),N=R("div",{cls:"mvid"}),le=R("p",{cls:"mut"}),re=R("div",{cls:"mbar"},R("i")),ie=["bruno","tima","otto","nadie"],w=ie.map((I,O)=>R("button",{type:"button",cls:"btn",on:()=>P({a:"es",k:I})},R("span",{text:I==="nadie"?"Nadie":Nt[I].name}),R("kbd",{text:O+1}))),v="",L={mira:3.6,responde:6};return{el:R("div",{cls:"pfoto"},R("div",{cls:"ptop"},N,le,F),R("div",{cls:"pbajo"},re,R("div",{cls:"fila"},...w))),key2:Object.fromEntries(ie.map((I,O)=>[O+1,()=>P({a:"es",k:I})])),bg:I=>I.tableau(r.room,r.esc.map(O=>[O.k,O.g?Math.PI*.86:0]),!1,1,!0),ev(I){let O=s.world().fx;I.type==="foto"&&(O.stat=1,e.cam()),I.type==="nieve"&&(O.stat=1.6,e.glitch()),I.type==="responde"&&(O.stat=.9,e.cam()),I.type==="marca"&&(I.ok?e.medal():e.denied()),I.type==="resuelve"&&e.click()},frame(){r.st==="nieve"&&(s.world().fx.stat=1.5)},up(I){st(le,`C\xE1mara ${I.r} de ${I.total}`),st(F,I.st==="mira"?"Memoriza":I.st==="nieve"?"Se corta la se\xF1al\u2026":I.st==="responde"?I.mio?"Esperando a los dem\xE1s":"\xBFQui\xE9n ha cambiado?":`${I.sol==="nadie"?"No hab\xEDa cambiado nadie":Nt[I.sol].name+{falta:" se ha ido",gira:" se ha girado",nuevo:" acaba de llegar"}[I.kind]}. ${I.mio?.ok?"Acertaste":"Fallaste"}, ${I.mio?(I.mio.n>0?"+":"")+I.mio.n:0}`),F.dataset.s=I.st==="resuelve"?I.mio?.ok?"espalda":"mira":"",Pt(re.firstChild,L[I.st]?I.t/L[I.st]:0),w.forEach((k,W)=>{k.disabled=I.st!=="responde"||!!I.mio,k.classList.toggle("sel",I.mio?.k===ie[W]),k.classList.toggle("sol",I.sol===ie[W])});let O=JSON.stringify([I.pts,I.listos]);O!==v&&(v=O,N.replaceChildren(...n.p.map(k=>R("span",{cls:"pj",style:`--c:${mn[k.c]}`},R("i"),R("span",{text:U(k.id)}),R("em",{text:I.pts[k.id]}),R("small",{text:I.listos.includes(k.id)?"ha contestado":""})))))}}},fusibles(){let F={I:"M50 0V100",L:"M50 0V50H100",T:"M50 0V100M50 50H100"},N=zt(),le=R("div",{cls:"mvid"}),re=R("i",{cls:"ent"}),ie=R("i",{cls:"sal"}),w=Array.from({length:St*Bi},(W,B)=>{let H=R("button",{type:"button",on:()=>{v[B]++,H.firstChild.style.transform=`rotate(${v[B]*90}deg)`,e.click(),P({a:"gira",i:B})}});return H.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true"><path class="f"/><path class="c"/></svg>',H}),v=Array(St*Bi).fill(0),L=R("div",{cls:"fus"},re,...w,ie),I=R("p",{cls:"corte",text:"Te han cortado la luz"}),O="",k="";return{el:R("div",{cls:"pgrid fz"},R("div",{cls:"pizq"},N.el,le,R("p",{cls:"mut",text:"Une la entrada con la salida. Pulsa una pieza para girarla."})),R("div",{cls:"fusw"},L,I)),bg:"office",ev(W){W.type==="corte"&&(e.powerDown(),e.level("ambient",.5),s.caption(`${U(W.de)} ha completado un cuadro.`)),W.type==="arreglado"&&(e.monitor(!0),e.medal())},up(W){N.up(W.left,"segundos"),I.hidden=!W.dark,L.classList.toggle("dark",W.dark);let B=O!==W.b.t+W.b.in+W.b.out;O=W.b.t+W.b.in+W.b.out,re.style.top=(W.b.in+.5)/Bi*100+"%",ie.style.top=(W.b.out+.5)/Bi*100+"%",w.forEach((he,me)=>{let D=W.b.t[me],ne=Number(W.b.g[me]),fe=he.firstChild;if(B){for(let ue of fe.children)ue.setAttribute("d",F[D]);v[me]=ne,fe.style.transition="none",fe.style.transform=`rotate(${ne*90}deg)`,requestAnimationFrame(()=>{fe.style.transition=""})}else if((v[me]%4+4)%4!==ne&&performance.now()-(he.t0||0)>400){if(he.t1=(he.t1||0)+1,he.t1>4){for(;v[me]%4!==ne;)v[me]++;fe.style.transform=`rotate(${v[me]*90}deg)`,he.t1=0}}else he.t1=0;he.classList.toggle("on",W.on.includes(me)),he.setAttribute("aria-label",`Pieza ${{I:"recta",L:"curva",T:"en T"}[D]}, fila ${(me/St|0)+1}, columna ${me%St+1}, ${W.on.includes(me)?"con corriente":"sin corriente"}`)});let H=JSON.stringify(W.n);H!==k&&(k=H,le.replaceChildren(...n.p.map(he=>R("span",{cls:"pj",style:`--c:${mn[he.c]}`},R("i"),R("span",{text:U(he.id)}),R("em",{text:`${W.n[he.id]} de ${W.meta}`})))))}}},comanda(){let F=zt(),N=R("ul",{cls:"mped"}),le=R("div",{cls:"mbar"},R("i")),re=R("button",{type:"button",cls:"btn main",on:()=>P({a:"horno"})},R("span",{text:"Al horno"}),R("kbd",{text:"Espacio"})),ie=R("div",{cls:"ming"}),w=R("p",{cls:"mest"}),v="",L="";return{el:R("div",{cls:"pgrid ing"},R("div",{cls:"pizq"},F.el,w,R("div",{cls:"caja"},R("h3",{text:"Tu pizza lleva"}),N,le,re)),R("div",{cls:"pder"},R("div",{cls:"caja"},R("h3",{text:"Tus ingredientes"}),R("p",{cls:"mut",text:"Ponlos en la pizza de quien los pida."}),ie))),bg:I=>I.tableau("kitchen",[["bruno",r.bad>2?0:Math.PI,r.bad*.2]]),key2:{" ":()=>P({a:"horno"})},ev(I){I.type==="pon"&&(e.click(),I.de!==n.yo&&s.caption(`${U(I.de)} te pone: ${Bn[I.i].toLowerCase()}`)),I.type==="servida"&&(e.medal(),s.caption(I.p===n.yo?"Pizza servida.":`${U(I.p)} ha servido una pizza.`)),I.type==="quemada"&&(e.laugh(.4),e.sting(),s.world().fx.stat=.9,s.caption(I.txt)),I.type==="cambio"&&(e.glitch(),s.caption("Se han mezclado los ingredientes."))},up(I){F.up(I.left,"segundos"),st(w,`Servidas ${I.ok} de ${I.meta}. Perdidas ${I.bad} de 5.`),Pt(le.firstChild,I.z.t/26),re.disabled=I.z.put.length<I.z.need.length;let O=JSON.stringify(I.z.need)+I.z.put;O!==v&&(v=O,N.replaceChildren(...I.z.need.map(W=>R("li",{cls:I.z.put.includes(W)?"ok":""},R("b",{text:Bn[W]}),R("span",{text:I.z.put.includes(W)?"puesto":I.has.includes(W)?"lo tienes t\xFA":"p\xEDdelo"})))));let k=JSON.stringify(I.has);k!==L&&(L=k,ie.replaceChildren(...I.has.map(W=>R("div",{},R("b",{text:Bn[W]}),...n.p.map(B=>R("button",{type:"button",cls:"chip",style:`--c:${mn[B.c]}`,text:B.id===n.yo?"La m\xEDa":B.name,"aria-label":`Poner ${Bn[W]} en la pizza de ${B.name}`,on:()=>P({a:"pon",i:W,q:B.id})}))))))}}}};return mt.relevo=mt.control,E.event=F=>{o?.ev&&o.ev(F);let N=s.world();switch(F.type){case"falla":if(!F.f)break;e.powerDown(),e.level("ambient",.5),s.caption(`${q(F.f)}.`);break;case"arreglado":F.f&&(e.monitor(!0),s.caption(`${Oc[F.f]}: ${F.f==="senuelo"?"arreglado":"arregladas"}.`)),F.r&&(e.monitor(!0),s.caption(`${U(F.p)} ha arreglado: ${Gi[F.r]}.`));break;case"relevo":e.hour(),s.toast(`Tu puesto: ${gn[F.rol]}`);break;case"fuga":e.strain("R",!0),s.caption("Fuga de energ\xEDa.");break;case"fundido":N.on={L:!1,R:!1},e.glitch(),s.caption("Se han fundido las luces.");break;case"llamada":e.lure(0),s.caption("Alguien los est\xE1 llamando.");break;case"hecho":e.click();break;case"reunion":e.hour(),e.sting(),s.caption(`${U(F.por)} convoca una reuni\xF3n.`);break;case"votado":F.out||s.caption("No se echa a nadie.");break;case"regalo":e.laugh(F.who==="tima"?-.7:.7),s.toast(`${U(F.de)} te manda a ${Nt[F.who].name}`);break;case"enviado":e.lure(1),s.caption(`${Nt[F.who].name} va a por ${U(F.a)}.`);break;case"sube":e.riser(),s.caption("Se ponen m\xE1s r\xE1pidos.");break;case"cae":F.p!==n.yo&&(e.scream(F.by||"bruno"),s.toast(`${U(F.p)} ha ca\xEDdo`));break;case"no":e.denied(),s.caption(F.txt);break;case"ocupada":e.denied(),s.caption("Esa puerta ya est\xE1 ocupada.");break;case"visto":e.sting(),N.fx.stat=1,s.caption("Te han visto con la luz.");break;case"fuera":r?.rol==="muneco"&&(e.steps(0,4,.7),s.caption("Te han echado. Vuelves al escenario."));break;case"arrastrado":e.lure(1),s.caption(`El se\xF1uelo te arrastra a: ${Gi[F.room]}.`);break;case"poder":e.sting(),e.laugh(0);break;case"mueve":F.p===n.yo&&(e.steps(0,3,.7),N.fx.stat=.9);break;case"blackout":(r?.rol==="muneco"||r?.gen)&&(e.powerDown(),s.caption("Se ha ido la luz."));break;case"hour":a||e.hour();break;case"door":r?.rol==="muneco"&&e.door(F.side,F.closed);break;case"move":case"bang":!a&&r?.gen&&e.steps(F.to==="DL"||F.from==="DL"?-.8:.8,4,.6);break;case"bicho":e.steps({hallL:-.5,cornerL:-.8,reef:-.7,hallR:.6,kitchen:.7}[F.r]||0,3,.5);break;case"cerca":e.sting(),e.heart(1),e.vibra?.(),s.caption("Algo ha entrado en la sala.");break;case"anda":e.steps(0,3,.6),N.fx.stat=.5;break;case"llega":N.fx.stat=.8;break;case"ruido":e.knock(.4),s.caption(`Ruido en: ${Gi[F.r]}.`);break;case"chispa":e.glitch(),s.caption(`Una chispa lo atrae a: ${Gi[F.r]}.`);break;case"esconde":e.creak();break;case"vuelve":e.steps(0,2,.5);break;case"pillado":n.juego==="mantenimiento"&&(e.scream(r.k),s.caption(`Han pillado a ${U(F.p)}.`));break;default:}},E.frame=F=>{if(!E.on||m)return;let N=s.world();o?.frame&&o.frame(F);let le=p==="juego"&&o?.bg;typeof le=="function"&&r?le(N,F):le==="office"&&!a&&N.setView("office")},E.key=(F,N)=>{if(!E.on)return!1;if(["INPUT","SELECT"].includes(F.target.tagName))return!0;if(N==="escape")return E.menu(),!0;if(p!=="juego"||N>="1"&&N<="6"&&F.shiftKey||!o)return!1;let le=o.key2?.[N]||o.down?.[N];return le?(F.preventDefault(),F.repeat||le(),!0):!1},E.keyup=F=>{o?.upk?.[F]?.()},E.blur=()=>o?.blur?.(),s.test&&(E.dbg={get S(){return n},get V(){return r},get game(){return a},get fase(){return p},get panel(){return o?.key},get lat(){return y},send:C,act:P,corta(){t?.close()}}),E}var Vd={1:["Hola, soy Marga, de mantenimiento. Bienvenido a La Luna de Queso.","Los mu\xF1ecos se mueven de noche. Es normal. No dejes que entren en la oficina.","Mira a los lados. Enciende la luz de cada pasillo antes de fiarte.","Si ves a alguien, cierra esa puerta y espera a o\xEDr c\xF3mo se marcha. Luego \xE1brela, que gasta.","Y prueba el se\xF1uelo de las c\xE1maras: van hacia la m\xFAsica. Suerte."],2:["Soy Marga. Una noche entera, enhorabuena. El anterior no lleg\xF3.","Hoy se despierta Tiko, en el Rinc\xF3n Marino. M\xEDralo de vez en cuando por la c\xE1mara 3.","Si las cortinas est\xE1n vac\xEDas, ya viene corriendo. Cierra la puerta izquierda."],3:["Tercera noche. Bruno ya se atreve a salir.","Se queda quieto mientras lo miras. En cuanto apartas la c\xE1mara, avanza.","Y las c\xE1maras se caen. Si una se queda en nieve, rein\xEDciala y espera. A ciegas no vigilas a nadie."],4:["Marga otra vez. \xBFHas mirado la fecha de mi contrato en el corcho?","Qu\xE9 tonter\xEDa. Da igual. Hoy las puertas se calientan: si cierras mucho rato, se atascan abiertas.","Otto odia la luz: si lo iluminas con la puerta cerrada, se va antes."],5:["\xDAltima noche. Quer\xEDa decirte la verdad.","Marga dej\xF3 esta pizzer\xEDa hace nueve a\xF1os. Nadie arregla nada aqu\xED.","Llevo cinco noches usando su voz porque a ella s\xED la escuchabas.","Hoy imitar\xE9 pasos y abrir\xE9 tus puertas. F\xEDate solo de la luz. Aguanta hasta las 6 y hablamos."],6:["Me apagaste. Pero alguien ha vuelto a dar la luz.","Esta vez no voy a fingir que soy Marga."],"6b":["Firmaste. Y aun as\xED te sientas a vigilar, como si pudieras irte.","Esta vez no voy a fingir que soy Marga."],7:["Turno a medida. T\xFA lo has pedido."]},t0={bruno:"Hac\xEDa las pizzas delante de los ni\xF1os y nunca acept\xF3 un no. Es el jefe: avanza por la derecha, solo cuando no lo miras.",tima:"Tocaba el timple en todos los cumplea\xF1os. Llega por la izquierda, sin prisa y sin pausa. El se\xF1uelo la vuelve loca.",otto:"Baterista. Lo ve todo y lo oye todo. Viene por la derecha, a veces por la cocina. La luz en los ojos lo espanta.",tiko:"Lo retiraron cuando perdi\xF3 la funda del brazo. Se asoma en el Rinc\xF3n Marino y, si nadie lo vigila, corre a la puerta izquierda."},i0={bruno:"Derecha. Quieto si lo miras por c\xE1mara.",tima:"Izquierda. Constante.",otto:"Derecha. Iluminarlo con la puerta cerrada lo echa antes.",tiko:"Izquierda. Corre si no vigilas la c\xE1mara 3."},Wd={bruno:"Bruno ha entrado por la puerta derecha.",tima:"Tima ha entrado por la puerta izquierda.",otto:"Otto ha entrado por la puerta derecha.",tiko:"Tiko ha llegado corriendo por la izquierda.",dark:"Te quedaste sin energ\xEDa y Bruno te encontr\xF3 a oscuras."},qd={bruno:"M\xEDralo por las c\xE1maras: mientras lo ves, no se mueve.",tima:"Enciende la luz izquierda cada pocos segundos. Si la ves, cierra.",otto:"Oir\xE1s pasos a la derecha antes de que ataque. Ilumina y cierra.",tiko:"Pasa por la c\xE1mara 3 cada diez segundos y no saldr\xE1.",dark:"Abre las puertas en cuanto se vayan y no dejes la luz encendida."},Uc={primera:["Primer turno","Supera la noche 1"],contrato:["Contrato cumplido","Supera la noche 5"],pesadilla:["Pesadilla","Supera la noche 6"],apagon:["A oscuras","Llega a las 6 sin energ\xEDa"],ahorro:["Factura baja","Termina una noche con el 45 % o m\xE1s"],ciego:["De o\xEDdo","Supera una noche sin abrir las c\xE1maras"],timple:["Flautista","Desv\xEDa a diez con el se\xF1uelo en una noche"],maximo:["4 \xD7 20","Supera la noche personalizada al m\xE1ximo"],finales:["Las dos salidas","Descubre los dos finales"]},Bc={ask:["Son las 6. Las persianas se levantan solas y entra luz de la calle.","Los cuatro est\xE1n en la puerta de la oficina. No se mueven. Miran la pantalla central, igual que t\xFA.","\xABHas aguantado cinco noches. Nadie lo hab\xEDa hecho. Tengo tu contrato listo. Es indefinido.\xBB","Debajo de la mesa est\xE1 el interruptor general."],off:["Bajas el interruptor. El ventilador se para. La pantalla tarda un segundo de m\xE1s en apagarse.","\xABMarga tambi\xE9n lo hizo\xBB, dice el altavoz, cada vez m\xE1s bajo.","Sales a la calle. Huele a pan. Detr\xE1s de ti, muy flojo, suena un timple."],stay:["Firmas. La silla est\xE1 m\xE1s c\xF3moda que el primer d\xEDa.","El tel\xE9fono de la oficina marca solo. Contesta alguien joven, nervioso, en su primera noche.","\xABHola\xBB, dices, y te sale la voz de Marga. \xABSoy de mantenimiento. Bienvenido a La Luna de Queso.\xBB"],credits:["Noche en el Sistema","Una idea de Lestter Guillen.","Personajes, salas, sonido y c\xF3digo originales. Hecho con Blender y Three.js.","Se ha abierto la noche 6."]},to={1:[["TURNO DE NOCHE",34],["12 A 6",60],["",10],["PREGUNTA POR",28],["MARGA",54]],2:[["SE BUSCA",54,"#8f1d12"],["GUARDIA",44],["",10],["EL ANTERIOR",30],["NO SALI\xD3",44]],3:[["NO LO",56],["DEJES DE",50],["MIRAR",70,"#8f1d12"],["",10],["BRUNO",34]],4:[["CONTRATO",48],["MARGA R.",38],["12-3-2017",50,"#8f1d12"],["",10],["SIN BAJA",40]],5:[["CONTRATO",48],["TU NOMBRE",40,"#8f1d12"],["",10],["DURACI\xD3N",32],["SIEMPRE",58]],6:[["HAS VUELTO",46,"#8f1d12"],["",10],["HAS VUELTO",46,"#8f1d12"],["",10],["HAS VUELTO",46,"#8f1d12"]],"6b":[["EMPLEADO",46],["DEL MES",46],["",10],["T\xDA",90,"#8f1d12"],["",10]]};var ee=s=>document.getElementById(s),jc=matchMedia("(pointer:coarse)").matches,ho=(s,e,t)=>Math.max(e,Math.min(t,s)),u0="noche_sistema_v2",IM="noche_sistema_3d_v1",Gc=()=>({volume:.7,bright:1,muted:!1,quality:"auto",captions:!0,gore:!0,reduced:matchMedia("(prefers-reduced-motion:reduce)").matches,fps:!1,unlocked:1,beaten:[],custom:{bruno:4,tima:4,otto:4,tiko:4},medals:[],endings:[],deaths:0,wins:0,nombre:""});function n0(s){let e=Gc(),t=(r,a,o,l)=>typeof r=="number"&&Number.isFinite(r)?ho(r,a,o):l,i=(r,a)=>Array.isArray(r)?[...new Set(r.filter(a))]:[];if(!s||typeof s!="object")return e;let n={volume:t(s.volume,0,1,e.volume),bright:t(s.bright,.7,1.8,1),unlocked:Math.round(t(s.unlocked,1,6,1)),deaths:Math.round(t(s.deaths,0,1e6,0)),wins:Math.round(t(s.wins,0,1e6,0)),quality:["auto","0","1","2"].includes(s.quality)?s.quality:"auto",custom:{},beaten:i(s.beaten,r=>Number.isInteger(r)&&r>=1&&r<=6),medals:i(s.medals,r=>r in Uc),endings:i(s.endings,r=>r==="off"||r==="stay"),nombre:typeof s.nombre=="string"?s.nombre.slice(0,12):""};for(let r of["muted","captions","gore","reduced","fps"])n[r]=typeof s[r]=="boolean"?s[r]:e[r];for(let r of wt)n.custom[r]=Math.round(t(s.custom?.[r],0,20,4));return n}function DM(){try{let s=localStorage.getItem(u0);if(s)return n0(JSON.parse(s));let e=JSON.parse(localStorage.getItem(IM)||"null");if(e){let t=Gc(),i=ho(Math.floor(Number(e.bestNight)||1),1,6);t.unlocked=Math.min(5,i);for(let n=1;n<i;n++)t.beaten.push(n);if(i>5&&(t.unlocked=6),typeof e.volume=="number"&&(t.volume=e.volume),t.muted=!!e.muted,e.blackoutSurvived&&t.medals.push("apagon"),i>1&&t.medals.push("primera"),i>5&&t.medals.push("contrato"),typeof e.customAI=="number")for(let n of wt)t.custom[n]=e.customAI;return n0(t)}}catch{}return Gc()}var Te=DM(),ls=()=>{try{localStorage.setItem(u0,JSON.stringify(Te))}catch{}},ce=new Pc,j,ke=null,Ve="boot",Bt=!1,Ye=1,Xc=!1,d0=1,Us=null,io=0,NM="",ao=/\bprueba\b/.test(location.hash),Kc=(s,e)=>{clearTimeout(Us),Us=setTimeout(s,e)},kM=["boot","menu","intro","hud","cams","lost","won","ending","extras","mp"];function ei(...s){for(let e of kM)ee(e).hidden=!s.includes(e);ee("cap").classList.remove("on")}var ef=!1;addEventListener("keydown",()=>{ef=!0},!0);addEventListener("pointerdown",()=>{ef=!1},!0);var uo=s=>{ef&&ee(s).focus({preventScroll:!0})};function Yc(s,e){let t=ee(s);t.open||(t.showModal(),t.onclose=e||null,ce.click())}var Hc=()=>!!document.querySelector("dialog[open]"),s0;function ft(s){if(!Te.captions)return;let e=ee("cap");e.textContent=s,e.classList.add("on"),clearTimeout(s0),s0=setTimeout(()=>e.classList.remove("on"),2300)}var r0,no=[];function fo(s){no.push(s),no.length===1&&f0()}function f0(){let s=ee("toast");no.length&&(s.textContent=no[0],s.classList.add("on"),clearTimeout(r0),r0=setTimeout(()=>{s.classList.remove("on"),no.shift(),setTimeout(f0,350)},2600))}function Gn(s){Te.medals.includes(s)||(Te.medals.push(s),ls(),ce.medal(),fo("Logro: "+Uc[s][0]))}function p0(){ce.set(Te.volume,Te.muted),j.reduced=Te.reduced,j.bright=Te.bright,j.gore=Te.gore,ke&&j.stains(Ye),Te.gore||j.clearBlood(),ee("fps").hidden=!Te.fps;let s=Te.quality==="auto"?jc?1:2:Number(Te.quality);(s!==j.quality||Te.quality!=="auto")&&j.setQuality(s)}function Bs(){clearTimeout(Us),zr=null,Gr=null,zs(),ke=null,Ve="menu",Vr(!1),ce.cut(),ce.hush(.4),ce.level("ambient",.45),j.jump&&j.endJump(),j.on={L:!1,R:!1},j.closed={L:!1,R:!1},j.powerT=j.power=1,ce.hangUp(),ce.turn(0),j.clearBlood(),j.stains(1),j.isMenu=!0,j.zoom=1.12,j.setView("stage"),j.showStage();for(let t of Object.values(j.chars))t.singing=!1,t.crane=0;Object.assign(j.look,{ty:0,tp:0}),j.fx.fade=0,j.fx.fadeT=1,ee("hud").classList.remove("out");let s=Te.unlocked,e=Te.beaten.includes(5);ee("m-play").textContent=s===1&&!Te.beaten.length?"Empezar la noche 1":`Jugar la noche ${s}`,ee("m-nights").replaceChildren(...Array.from({length:e?6:5},(t,i)=>{let n=document.createElement("button");return n.textContent=i+1,n.disabled=i+1>Te.unlocked,n.className=Te.beaten.includes(i+1)?"done":"",n.setAttribute("aria-label",`Noche ${i+1}${n.disabled?", bloqueada":Te.beaten.includes(i+1)?", superada":""}`),n.onclick=()=>po(i+1),n})),ei("menu"),uo("m-play")}function tf(){ee("o-vol").value=Math.round(Te.volume*100),ee("o-volv").textContent=ee("o-vol").value,ee("o-mute").checked=Te.muted,ee("o-bri").value=Math.round(Te.bright*100),ee("o-q").value=Te.quality,ee("o-cap").checked=Te.captions,ee("o-red").checked=Te.reduced,ee("o-gore").checked=Te.gore,ee("o-fps").checked=Te.fps,ee("o-reset").hidden=Ve!=="menu"||Xt.on,Yc("d-options",()=>{Te.volume=Number(ee("o-vol").value)/100,Te.muted=ee("o-mute").checked,Te.bright=Number(ee("o-bri").value)/100,Te.quality=ee("o-q").value,Te.captions=ee("o-cap").checked,Te.reduced=ee("o-red").checked,Te.gore=ee("o-gore").checked,Te.fps=ee("o-fps").checked,ls(),p0()})}ee("o-vol").oninput=s=>{ee("o-volv").textContent=s.target.value,ce.set(s.target.value/100,ee("o-mute").checked)};ee("o-vol").onchange=()=>ce.click();ee("o-bri").oninput=s=>{j.bright=s.target.value/100};ee("o-mute").onchange=s=>ce.set(ee("o-vol").value/100,s.target.checked);ee("o-reset").onclick=()=>Yc("d-reset");ee("r-yes").onclick=()=>{let s=Te;Te=Gc();for(let e of["volume","bright","muted","quality","captions","gore","reduced","fps"])Te[e]=s[e];ls(),ee("d-reset").close(),ee("d-options").close(),Bs(),fo("Partida borrada")};ee("m-options").onclick=tf;ee("p-options").onclick=tf;ee("m-how").onclick=ee("p-how").onclick=()=>Yc("d-how");ee("m-play").onclick=()=>po(Te.unlocked);ee("how-cast").replaceChildren(...wt.flatMap(s=>{let e=document.createElement("dt"),t=document.createElement("dd");return e.textContent=Nt[s].name,t.textContent=i0[s],[e,t]}));ee("m-custom").onclick=()=>{ee("cu-list").replaceChildren(...wt.map(s=>{let e=document.createElement("label");e.className="row",e.innerHTML='<b></b><input type="range" min="0" max="20" step="1"><output></output>',e.firstChild.textContent=Nt[s].name;let t=e.querySelector("input"),i=e.querySelector("output");return t.dataset.k=s,t.value=Te.custom[s],i.textContent=t.value,t.oninput=()=>{i.textContent=t.value},e})),Yc("d-custom",m0)};function m0(){for(let s of ee("cu-list").querySelectorAll("input"))Te.custom[s.dataset.k]=Number(s.value);ls()}for(let s of document.querySelectorAll("#d-custom .chip"))s.onclick=()=>{for(let e of ee("cu-list").querySelectorAll("input"))e.value=s.dataset.p,e.oninput();ce.click()};ee("cu-go").onclick=()=>{m0(),ee("d-custom").close(),po(7)};var Kd="bruno";function nf(s="bruno"){if(!j.chars[s]){fo("A\xFAn se est\xE1 cargando");return}Kd=s,Ve="extras",j.isMenu=!0,j.zoom=1.35,j.setView("stage"),j.showOne(s),ee("x-name").textContent=Nt[s].name,ee("x-role").textContent=Nt[s].role,ee("x-bio").textContent=t0[s],ee("x-tabs").replaceChildren(...wt.map(e=>{let t=document.createElement("button");return t.textContent=Nt[e].name,t.setAttribute("aria-pressed",e===s),t.onclick=()=>{ce.click(),nf(e),ee("x-tabs").children[wt.indexOf(e)].focus()},t})),ee("x-med").replaceChildren(...Object.entries(Uc).map(([e,[t,i]])=>{let n=document.createElement("li"),r=document.createElement("b"),a=Te.medals.includes(e);return r.textContent=t,n.className=a?"ok":"",n.append(r,a?i+". Conseguido.":i),n})),ee("x-rec").textContent=`Noches superadas: ${Te.wins}. Sustos: ${Te.deaths}.`,ei("extras")}ee("m-extras").onclick=()=>{ce.click(),nf()};ee("x-back").onclick=()=>{ce.click(),Bs()};ee("x-scare").onclick=()=>{Ve="demo",ei(),j.isMenu=!1,j.zoom=1,sf(Kd,()=>{j.endJump(),j.fx.fadeT=1,ce.level("ambient",.45),nf(Kd),uo("x-scare")})};var zr=null,Gr=null;function sf(s,e){ce.hush(.02),ce.cut(.01),ce.tone({f:90,to:25,d:.3,g:.5}),Gr=s,zr=e,j.jumpscare(s)}function OM(){let s=j.jump;if(s&&(Gr&&s.t>=s.pre&&(ce.turn(0),ce.scream(Gr),Hn([250,40,400]),Gr=null),s.t>=s.pre+Sd&&zr)){let e=zr;zr=null,e()}}async function po(s){if(s===6&&!Te.endings.length&&Te.beaten.includes(5))return ei(),_0();Ve==="intro"||Ve==="play"||(ce.start(),ce.ensureLoops(),ce.click(),clearTimeout(Us),Ye=s,Ve="intro",ce.hush(.2),ce.cut(),jc&&document.documentElement.requestFullscreen&&!document.fullscreenElement&&document.documentElement.requestFullscreen({navigationUI:"hide"}).then(()=>screen.orientation?.lock?.("landscape")).catch(()=>{}),ee("intro-hour").textContent="12:00 AM",ee("intro-night").textContent=s===7?"Turno a medida":`Noche ${s}`,ei("intro"),ce.glitch(),Xc||(ee("intro-hour").textContent="Preparando las salas\u2026",await w0,ee("intro-hour").textContent="12:00 AM"),Kc(FM,ao?150:2300))}function FM(){ke=new fs({night:Ye,levels:Ye===7?Te.custom:null}),Ve="play",j.jump&&j.endJump(),j.isMenu=!1,j.zoom=1,j.on={L:!1,R:!1},j.closed={L:!1,R:!1},j.lights={L:0,R:0},j.doors={L:0,R:0},j.power=j.powerT=1,Object.assign(j.look,{yaw:0,pitch:0,ty:0,tp:0}),j.fx.fade=0,j.fx.fadeT=1,j.setView("office"),co={},NM="",qc=Ye===1?45:24,Br.clear(),lo.clear(),Zd=!1,j.clearBlood(),j.stains(Ye),j?.setDecay(Math.min(1,.45+Ye*.1)),ee("hud").classList.remove("out");for(let s of Object.values(j.chars))s.singing=!1;ei("hud"),ce.level("ambient",.5),ce.level("fan",.09),so=9,ro=0,UM(),j.note(to[Ye===6&&Te.endings.at(-1)==="stay"?"6b":Ye]||to[1]),rf(),document.hidden&&!Bt&&mo()}var at=null;function UM(){zs();let s=Ye===6&&Te.endings.at(-1)==="stay"?"6b":Ye,e=Vd[s];e&&(at={id:s,lines:e,i:0,c:0,hold:0,wait:2.2},ce.voices(Vd,s))}function zs(){at=null,ce.hangUp(),ee("phone").hidden=!0}ee("phone-skip").onclick=()=>{zs(),ce.click()};function BM(s){if(!at)return;if(at.wait>0){at.wait-=s,at.wait<=0&&(ee("phone").hidden=!1,ee("phone-txt").textContent="",ce.ring(),at.hold=1.6);return}if(at.hold>0){at.hold-=s,at.hold<=0&&at.c>=at.lines[at.i]?.length&&(at.i++,at.c=0,at.said=!1,at.i>=at.lines.length&&zs());return}let e=at.lines[at.i];at.said||(at.said=!0,at.dur=ce.say(`voz_${at.id}_${at.i}`),ee("phone-sr").textContent=e);let t=at.dur?e.length/Math.max(.6,at.dur-.25):34,i=Math.floor(at.c);at.c=Math.min(e.length,at.c+s*t);let n=Math.floor(at.c);n!==i&&(ee("phone-txt").textContent=e.slice(0,n),!at.dur&&n%3===0&&/\S/.test(e[n-1])&&ce.blip()),at.c>=e.length&&(at.hold=at.dur?.65:1.5+e.length*.028)}var Jc=s=>!ke?.can||!!ke.can[s];function Yd(s){Ve!=="play"||Bt||!Jc("door")||ke.blackout||(ke.camOpen&&Wr(!1),ke.toggleDoor(s),x0(s),Gs())}function Jd(s){Ve!=="play"||Bt||!Jc("light")||ke.blackout||(ke.camOpen&&Wr(!1),ke.toggleLight(s),ke.light[s]&&x0(s),Gs())}function Wr(s){Ve!=="play"||Bt||!Jc("cam")||ke.can?.solo||!ke.setCam(s)||Gs()}function g0(s){Ve!=="play"||Bt||!ke.camOpen||s===ke.cam||(ke.selectCam(s),Gs())}function b0(){if(!(Ve!=="play"||Bt||!ke.camOpen)&&Jc("lure")){if(!ke.lure()){ce.denied();return}Gs()}}function v0(){Ve==="play"&&!Bt&&ke.repair()&&Gs()}var Hr=()=>{let s=Math.atan(Math.tan(j.cam.fov*Math.PI/360)*j.cam.aspect);return ho(1.24-s,.34,.85)};function x0(s){j.look.ty=(s==="L"?-1:1)*Hr(),oo=1.1}var oo=0;for(let s of["L","R"])ee("b-d"+s).onclick=()=>Yd(s),ee("b-l"+s).onclick=()=>Jd(s);ee("b-cam").onclick=()=>Wr(!0);ee("b-close").onclick=()=>Wr(!1);ee("b-lure").onclick=b0;ee("b-fix").onclick=v0;var a0=[[50,13],[50,39],[13,32],[31,65],[12,88],[69,65],[87,39]];ee("map").append(...bt.map((s,e)=>{let t=document.createElement("button");return t.innerHTML=`${e+1}<small>${["Escenario","Comedor","Rinc\xF3n","Pasillo I","Trastero","Pasillo D","Cocina"][e]}</small>`,t.style.left=a0[e][0]+"%",t.style.top=a0[e][1]+"%",t.setAttribute("aria-label",`C\xE1mara ${e+1}, ${s.name}`),t.setAttribute("aria-pressed","false"),t.onclick=()=>g0(e),t}));var bn=s=>s==="L"?"izquierda":"derecha";function o0(){let s=bt[ke.cam];j.distract(),j.setView(s.room),ee("c-name").textContent=s.name,ee("c-id").textContent=s.id,[...ee("map").querySelectorAll("button")].forEach((e,t)=>e.setAttribute("aria-pressed",t===ke.cam))}function Gs(){if(!ke)return;let s=ke.drain();for(let e of s)switch(e.type){case"door":j.closed[e.side]=e.closed,ce.door(e.side,e.closed),j.fx.shake=Te.reduced?0:e.closed?.012:.004,Hn(e.closed?30:10);break;case"light":j.on={...ke.light},ce.light(e.side,e.on);break;case"reveal":lo.has(e.who+e.side)||(lo.add(e.who+e.side),ce.sting(),j.fx.shake=Te.reduced?0:.01,Hn([20,30,60])),ft(`[algo respira en la puerta ${bn(e.side)}]`);break;case"monitor":j.on={...ke.light},ce.monitor(e.open),e.open?(o0(),ei("hud","cams"),ee("hud").querySelector("#ctl").hidden=!0,j.fx.stat=.9):(j.setView("office"),ei("hud"),ee("ctl").hidden=!1,j.fx.stat=.35,Ye>1&&ke.hour>=1&&!ke.remote&&Math.random()<.07&&(j.phantom(["tima","otto","bruno"][Math.floor(Math.random()*3)]),ce.sting()));break;case"cam":o0(),ce.cam(),j.fx.stat=.75,ke.hour>=1&&Math.random()<.008+Ye*.006&&M0(Qd(["bruno","tima","otto"]));break;case"lure":ce.lure(e.moved.length),ft(e.moved.length?"[m\xFAsica y pasos que se acercan a la c\xE1mara]":"[m\xFAsica, nadie responde]"),e.moved.length&&(j.fx.stat=1),ke.stats.lured>=10&&Gn("timple");break;case"move":zM(e);break;case"stage":ke.room==="reef"?j.fx.stat=1:Math.random()<.6&&ce.steps(-.8,2,.3);break;case"run":ce.run(),ft("[pasos corriendo por la izquierda]"),Hn([40,80,40,80,40]),(ke.room==="reef"||ke.room==="hallL")&&(j.fx.stat=1);break;case"bang":ce.bang(e.side),ft(`[golpes en la puerta ${bn(e.side||"L")}, energ\xEDa \u2212${e.drain} %]`),Te.reduced||(j.fx.shake=.05),Hn([90,60,90]);break;case"repelled":break;case"stuck":ce.denied(),ce.creak(),ft(e.luz?`[la luz ${bn(e.side)} no responde]`:`[la puerta ${bn(e.side)} est\xE1 atascada]`),Hn(40);break;case"hot":ce.strain(e.side),ft(`[el motor de la puerta ${bn(e.side)} se calienta]`);break;case"jam":ce.strain(e.side,!0),ft(`[la puerta ${bn(e.side)} se atasca abierta]`),Hn([60,40,60]);break;case"fault":ce.glitch(),ft(`[se ha ca\xEDdo la c\xE1mara ${e.cam+1}]`),ke.camOpen&&ke.cam===e.cam&&(j.fx.stat=1.2);break;case"fixing":ce.cam();break;case"fixed":ce.monitor(!0),j.fx.stat=.8,ft(`[la c\xE1mara ${e.cam+1} vuelve]`);break;case"lie":ce.steps(e.side==="L"?-.85:.85,4,.95),ft(`[pasos cerca, a la ${bn(e.side)}]`);break;case"hack":ce.glitch(),ce.whisper(e.side==="L"?-.6:.6),j.watch(1.8),ft(`\xABVoy a abrir la ${bn(e.side)}.\xBB`);break;case"override":ce.laugh(e.side==="L"?-.5:.5);break;case"hour":ce.hour(),ft(`Son las ${Hs[e.hour].replace(" AM","")}`);break;case"blackout":j.on={L:!1,R:!1},j.closed={L:!1,R:!1},j.powerT=0,j.setView("office"),ei("hud"),ee("ctl").hidden=!1,zs(),ee("hud").classList.add("out"),ce.powerDown(),ft("[se va la luz]"),Hn(300);break;case"eyes":ce.steps(.7,3,.8),ce.musicBox(1.4),ft("[cajita de m\xFAsica a la derecha]");break;case"dark":ce.cut(.03);break;case"attack":if(ke.remote)break;GM(e.who);return;case"win":HM();return;default:ke.remote&&Xt.event(e)}}var lo=new Set;function zM(s){let e=t=>ke.room===t;if((e(s.from)||e(s.to))&&(j.fx.stat=1.1,ce.glitch()),j.arrive(s.who),e(s.to)&&ce.steps(.12,3,.7,.5),s.to==="DL"||s.to==="DR"){let t=s.to==="DL"?"L":"R";lo.delete(s.who+t),ce.steps(t==="L"?-.85:.85,4,.95),ft(`[pasos cerca, a la ${bn(t)}]`),s.who==="bruno"&&ce.laugh(.8),ke.light[t]&&ke.emit("reveal",{side:t,who:s.who})}else if(s.from==="DL"||s.from==="DR"){let t=s.from==="DL"?-.8:.8;ce.steps(t*.8,4,.55,.5),ft(`[pasos que se alejan por la ${bn(s.from==="DL"?"L":"R")}]`)}else s.who==="bruno"?ce.laugh(.3):Math.random()<.7&&ce.steps({hallL:-.6,cornerL:-.8,hallR:.6,kitchen:.7}[s.to]||0,2,.22)}var Hn=s=>{try{jc&&!Te.muted&&navigator.vibrate?.(s)}catch{}};function GM(s){Ve="scare";let e=!!ke.blackout,t=ke.hour;zs(),ei(),j.powerT=j.power=1,Te.deaths++,ls(),sf(s,()=>{Ve="lost",j.endJump(),j.fx.fadeT=1,j.isMenu=!0,j.zoom=1.3,j.setView("stage"),j.showOne(s),j.fx.stat=1.2,ce.glitch(),ce.level("ambient",.5),ee("lost-why").textContent=`${e?Wd.dark:Wd[s]} Eran las ${Hs[t].replace(" AM","")}.`,ee("lost-tip").textContent=e?qd.dark:qd[s],ei("lost"),uo("l-again")})}function HM(){Ve="won",zs(),ce.hush(.6),ce.cut(.1),Kc(()=>ce.win(),900),Te.wins++,!Te.beaten.includes(Ye)&&Ye<=6&&Te.beaten.push(Ye),Ye<5&&(Te.unlocked=Math.max(Te.unlocked,Ye+1)),Ye===5&&(Te.unlocked=6);let s=ke;ls(),Ye===1&&Gn("primera"),Ye===5&&Gn("contrato"),Ye===6&&Gn("pesadilla"),s.blackout&&Gn("apagon"),Ye<=6&&s.power>=45&&Gn("ahorro"),Ye<=6&&s.stats.camTime===0&&Gn("ciego"),wt.every(e=>s.levels[e]===20)&&Gn("maximo"),ee("won-t").textContent=s.blackout?"Son las 6. A oscuras, pero vivo.":"Son las 6. Has sobrevivido.",ee("won-s").textContent=`Energ\xEDa: ${Math.ceil(s.power)} %. Rechazados: ${s.stats.repelled}. Desviados con el se\xF1uelo: ${s.stats.lured}.`,ee("w-next").textContent=Ye===5?"Continuar":Ye<5?`Ir a la noche ${Ye+1}`:"Repetir la noche",ee("w-menu").hidden=Ye===5,ei("won"),j.fx.fadeT=.35,uo("w-next")}ee("l-again").onclick=()=>po(Ye);ee("l-menu").onclick=ee("w-menu").onclick=()=>{ce.click(),Bs()};ee("w-next").onclick=()=>Ye===5?_0():po(Ye<5?Ye+1:Ye);var $d=s=>ee("e-text").replaceChildren(...s.map((e,t)=>{let i=document.createElement("p");return i.textContent=e,i.style.animationDelay=t*(Te.reduced?0:1.3)+"s",i})),Vc=(s,e,t)=>{let i=document.createElement("button");return i.className=t?"btn main":"btn",i.textContent=s,i.onclick=()=>{ce.click(),e()},i};function _0(){Ve="ending",j.fx.fade=0,j.fx.fadeT=1,j.isMenu=!0,j.zoom=1.1,j.setView("stage"),j.showStage(),ce.level("ambient",.5),$d(Bc.ask),ce.voices(null,"fin"),Kc(()=>ce.say("voz_fin_ask_0"),Te.reduced?400:3e3),ee("e-acts").replaceChildren(Vc("Apagar el Sistema",()=>l0("off")),Vc("Firmar el contrato",()=>l0("stay"))),ei("ending")}function l0(s){if(Te.endings=[...Te.endings.filter(e=>e!==s),s],ls(),Te.endings.length===2&&Gn("finales"),$d(Bc[s]),clearTimeout(Us),ce.hangUp(),Kc(()=>ce.say(`voz_fin_${s}_0`),Te.reduced?400:s==="off"?1900:3e3),s==="off")ce.powerDown(),j.fx.fadeT=.12,j.hideAll();else{ce.level("ambient",.3),ce.musicBox();for(let e of Object.values(j.chars))e.singing=!0}ee("e-acts").replaceChildren(Vc("Seguir",()=>{j.fx.fadeT=.6,$d(Bc.credits),ee("e-acts").replaceChildren(Vc("Volver al men\xFA",Bs,!0)),ee("e-acts").firstChild.focus()},!0)),ee("e-acts").firstChild.focus()}function Vr(s){Bt!==s&&(Bt=s,ce.hold(s))}function mo(){if(Xt.on)return Xt.menu();Ve!=="play"||Bt||Hc()||(Vr(!0),ee("d-pause").showModal(),ee("d-pause").onclose=()=>{Ve==="play"&&(Vr(!1),io=performance.now(),rf())})}ee("b-pause").onclick=mo;ee("p-exit").onclick=()=>{Ve="leaving",ee("d-pause").close(),Vr(!1),Bs()};var c0=!1;function rf(){if(Xt.on)return;let s=ee("d-rotate"),e=jc&&innerHeight>innerWidth;e&&Ve==="play"&&!c0&&!Hc()?(Vr(!0),s.returnValue="",s.showModal(),s.onclose=()=>{innerHeight>innerWidth&&(c0=!0),Ve==="play"&&!ee("d-pause").open&&Vr(!1)}):!e&&s.open&&s.close()}addEventListener("resize",()=>{j?.resize(),rf()});document.addEventListener("visibilitychange",()=>{if(document.hidden){if(Xt.on)return Xt.blur();Ve==="play"?mo():ce.hold(!0)}else Bt||ce.hold(!1)});var VM=!!document.documentElement.requestFullscreen;ee("b-full").hidden=!VM;ee("b-full").onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})};var Wc=new Set;addEventListener("keydown",s=>{if(s.ctrlKey||s.metaKey||s.altKey)return;let e=s.key.toLowerCase();!Hc()&&Xt.key(s,e)||Ve!=="play"||Bt||Hc()||(e===" "&&s.preventDefault(),(e==="arrowleft"||e==="arrowright")&&(Wc.add(e),s.preventDefault()),!s.repeat&&(e==="escape"||e==="p"?(s.preventDefault(),mo()):e==="a"?Yd("L"):e==="d"?Yd("R"):e==="q"?Jd("L"):e==="e"?Jd("R"):e===" "||e==="c"?Wr(!ke.camOpen):e==="s"?b0():e==="r"?v0():e>="1"&&e<="7"&&ke.camOpen&&g0(Number(e)-1)))});addEventListener("blur",()=>Xt.blur());addEventListener("keyup",s=>{Xt.keyup(s.key.toLowerCase()),Wc.delete(s.key.toLowerCase()),s.key===" "&&Ve==="play"&&!Bt&&s.preventDefault()});var Fs=null;addEventListener("pointermove",s=>{if(!j)return;let e=j.look;if(s.pointerType==="mouse"&&!Fs){let t=s.clientX/innerWidth*2-1,i=s.clientY/innerHeight*2-1;Ve==="play"&&!Bt&&!ke.camOpen?(oo<=0&&(e.ty=Math.sign(t)*Math.pow(Math.abs(t),1.4)*Hr()),e.tp=-i*.09):(e.ty=t*.09,e.tp=-i*.03)}else Fs?.id===s.pointerId&&Ve==="play"&&(e.ty=ho(Fs.y-(s.clientX-Fs.x)*.0042,-Hr(),Hr()),oo=0)});ee("view").addEventListener("pointerdown",s=>{Ve==="play"&&!Bt&&!ke.blackout&&!ke.camOpen&&j.hitNote(s.clientX/innerWidth*2-1,1-s.clientY/innerHeight*2)&&(ce.click(),ft((to[Ye===6&&Te.endings.at(-1)==="stay"?"6b":Ye]||to[1]).map(e=>e[0]).filter(Boolean).join(" \xB7 "))),s.pointerType!=="mouse"&&(Fs={id:s.pointerId,x:s.clientX,y:j.look.ty})});for(let s of["pointerup","pointercancel"])addEventListener(s,e=>{Fs?.id===e.pointerId&&(Fs=null)});addEventListener("contextmenu",s=>{Ve==="play"&&s.preventDefault()});var co={},so=9,ro=0,jd=0,zc=0,Os=0,Hi=(s,e,t)=>{co[s]!==e&&(co[s]=e,t(e))};function WM(){let s=ke;Hi("t",s.hour,e=>{ee("h-time").textContent=Hs[e]}),Hi("n",s.remote?0:Ye,e=>{ee("h-night").textContent=e?e===7?"A medida":`Noche ${e}`:"En compa\xF1\xEDa"}),Hi("p",Math.ceil(s.power),e=>{ee("h-power").textContent=e+"%",ee("h-pow").classList.toggle("low",e<=20)}),Hi("u",s.usage,e=>{let t=ee("h-use");t.dataset.n=e,t.setAttribute("aria-label",`Consumo ${e} de 5`),[...t.children].forEach((i,n)=>i.classList.toggle("on",n<e))});for(let e of["L","R"])Hi("d"+e,s.door[e],t=>ee("b-d"+e).setAttribute("aria-pressed",t)),Hi("l"+e,s.light[e],t=>ee("b-l"+e).setAttribute("aria-pressed",t));for(let e of["L","R"])Hi("h"+e,Math.round(s.jam[e]>0?100:s.heat[e]/ds*100),t=>{ee("b-d"+e).querySelector(".heat").style.width=t+"%"}),Hi("j"+e,s.jam[e]>0?2:s.heat[e]>ds*.6?1:0,t=>{ee("b-d"+e).dataset.hot=t,ee("b-d"+e).querySelector("span").textContent=t===2?"Atascada":"Puerta"});Hi("ft",s.fault?s.fault.cam:-1,e=>[...ee("map").querySelectorAll("button")].forEach((t,i)=>{t.classList.toggle("bad",i===e),t.setAttribute("aria-label",`C\xE1mara ${i+1}, ${bt[i].name}${i===e?", averiada":""}`)})),Hi("fx",s.dead,e=>{ee("b-fix").hidden=!e,j.dead=e}),s.dead&&Hi("fp",Math.round(s.fault.fix/th*100),e=>{ee("fix-bar").style.width=e+"%",ee("b-fix").querySelector("span").textContent=e>0?"Reiniciando\u2026":"Reiniciar c\xE1mara"}),Hi("cd",Math.round((1-s.lureCd/jr)*100),e=>{ee("lure-cd").style.width=e>=100?"0":e+"%",ee("b-lure").disabled=e<100})}var Zd=!1,qc=26,h0="",Br=new Set,Qd=s=>s[Math.floor(Math.random()*s.length)];function y0(s){let e=ke,t=!e.camOpen,i=Math.random()<.5?-.85:.85,n={susurro:1,toctoc:1,risa:1,luz:t&&1,ojos:t&&1,figura:t&&1,lente:!t&&1,nuca:1,techo:1,gatea:1,cae:!t&&Ye>1&&1,falsa:Ye>2&&e.hour>1&&!Zd&&1,gotea:Te.gore&&Ye>1&&1};e.remote&&(n.cae=n.falsa=0);let r=s||Qd(Object.keys(n).filter(o=>n[o]&&o!==h0));h0=r;let a=Qd(["bruno","tima","otto"]);r==="cae"?(Wr(!1),ce.sting(),j.phantom(a),ft("[el monitor cae solo]")):r==="falsa"?(Zd=!0,ce.hour(),ee("h-time").textContent="6 AM",j.watchT=0,setTimeout(()=>{co.t=-1,Ve==="play"&&(ce.glitch(),ce.laugh(.6),Bt||(j.fx.stat=.8))},1900)):r==="nuca"?(ce.nape(),ft("[alguien respira en tu nuca]")):r==="techo"?(ce.overhead(),ft("[pasos en el techo]")):r==="gatea"?(ce.crawl(i),ft("[algo se arrastra]")):r==="gotea"?(ce.drip(i),ft("[algo gotea]")):r==="susurro"?(ce.whisper(i),ft("[susurros]")):r==="toctoc"?(ce.knock(i*.4),ft("[tres golpes en la pared]")):r==="risa"?(ce.child(i),ft("[una risa de ni\xF1a]")):r==="luz"?(Te.reduced||j.brown(.8),ce.glitch(),ce.whisper(i),ft("[la luz falla]")):r==="ojos"?(j.watch(1.8),ce.glitch(),ft("[los monitores te miran]")):r==="figura"?(j.phantom(a),ce.sting()):M0(a)}function M0(s){j.lens(s),ce.sting(),ce.glitch(),Te.reduced||Hn(60)}var qM={stage:0,reef:.35,dining:.35,kitchen:.5,hallL:.7,hallR:.7,cornerL:.85,DL:1,DR:1};function jM(s){let e=ke,t=!!e.blackout;ce.level("ambient",t?.12:.5+e.hour*.06,1),ce.level("fan",t||e.camOpen?0:.09),ce.level("cam",e.camOpen?.025:0,.05),ce.level("buzz",e.light.L||e.light.R?.035:0,.02);let i=e.atDoor("L")||e.atDoor("R");ce.level("breath",i&&!e.camOpen?.16:0,.8);let n=(i?.3:0)+(e.c.tiko.at==="hallL"?.5:0)+(e.power<15?.3:0);ce.level("dread",t?0:Math.min(.7,n)*.35,1.2),(n>.45||t)&&(ro-=s,ro<=0&&(ro=e.c.tiko.at==="hallL"?.5:.95,ce.heart(.7))),so-=s,so<=0&&(so=7+Math.random()*12,t||ce.creak()),ce.turn(e.camOpen?0:j.look.yaw),i&&ce.breathAt(e.atDoor("L")?"L":"R");for(let o of["L","R"]){let l=e.atDoor(o),c=l&&e.c[l];if(c&&!e.door[o]&&c.wait<3&&!Br.has(l)&&(Br.add(l),ce.riser(),ft("[un zumbido que crece]")),!c||e.door[o])for(let h of[...Br])e.c[h].at!=="DL"&&e.c[h].at!=="DR"&&Br.delete(h)}let r=null,a=0;for(let o of wt){let l=t||!e.levels[o]?0:o==="tiko"?e.c.tiko.at==="hallL"?1:e.c.tiko.stage*.3:qM[e.c[o].at]||0;l>a&&(a=l,r=o)}for(let o of wt)ce.level("tema_"+o,o===r?.05+a*a*.3:0,1.4);!t&&!at&&(qc-=s)<=0&&(qc=(34-e.hour*2.5-Math.min(6,Ye)*1.5)*(.5+Math.random()),y0())}function S0(s){if(requestAnimationFrame(S0),ao&&s-io<(window.__cada||0))return;let e=Math.min(1,(s-io)/1e3||0);if(io=s,!j||document.hidden||window.__noche?.frozen)return;let t=Math.min(e,.1);if(Ve==="play"&&!Bt&&(BM(e),ke.tick(e*d0),Gs(),oo>0&&(oo-=e),Wc.size&&(j.look.ty=ho(j.look.ty+(Wc.has("arrowright")?1:-1)*e*2.2,-Hr(),Hr())),Ve==="play"&&(WM(),jM(e),j.sync(ke))),Xt.frame(t),j.render(Bt?0:t,Ve==="play"?ke:null),(Ve==="scare"||Ve==="demo")&&OM(),jd++,zc+=e,zc>=1.5){let i=jd/zc;jd=zc=0,ee("fps").textContent=`${Math.round(i)} FPS \xB7 ${Math.round(j.scale*100)}%`,j.fps=i,Te.quality==="auto"&&Xc&&!Bt&&!ao&&(Os=i<52?Math.max(0,Os)+1:i>57?Math.min(0,Os)-1:0,Os>=2?(Os=0,j.adapt(i)):Os<=-8&&(Os=0,j.recover()))}}var Xt=e0({snd:ce,save:Te,persist:ls,toast:fo,caption:ft,show:ei,options:tf,test:ao,world:()=>j,toMenu:Bs,game(s){if(ke=s,!s&&Ve==="play"){Ve="multi",j.setView("office"),ee("hud").classList.remove("out"),ee("ctl").hidden=!1;for(let e of["fan","cam","buzz","breath","dread",...wt.map(t=>"tema_"+t)])ce.level(e,0);j.powerT=1,j.dead=!1,j.eyesOnly=!1}},enter(){ce.start(),ce.ensureLoops(),clearTimeout(Us),Ve="multi"},bg(s,e){Ve="multi",j.jump&&j.endJump(),j.dead=!1,j.isMenu=!0,j.zoom=e?1.3:1.12,j.power=j.powerT=1,j.fx.fadeT=1,j.setView(s),e?j.showOne(e):j.showStage()},back(){Ve="multi",j.isMenu=!1,j.zoom=1,j.fx.fadeT=1},stopScare(){zr=null,Gr=null,j.jump&&j.endJump(),j.fx.fadeT=1},susto(s,e){Ve="scare",ei(),j.isMenu=!1,j.zoom=1,j.powerT=j.power=1,sf(s,()=>{j.endJump(),j.fx.fadeT=1,j.fx.stat=1,e()})},async playRemote(s){Ye=3,ke=s,Ve="play",j.jump&&j.endJump(),j.isMenu=!1,j.zoom=1,j.on={L:!1,R:!1},j.closed={L:!1,R:!1},j.lights={L:0,R:0},j.doors={L:0,R:0},j.power=j.powerT=1,Object.assign(j.look,{yaw:0,pitch:0,ty:0,tp:0}),j.fx.fade=0,j.fx.fadeT=1,j.setView("office"),co={},qc=22,Br.clear(),lo.clear(),j.clearBlood(),j.stains(3),j.setDecay(.85),ee("hud").classList.remove("out"),ee("ctl").hidden=!1;for(let e of Object.values(j.chars))e.singing=!1;ei("hud"),ce.level("ambient",.5),so=9,ro=0}});ee("m-multi").onclick=()=>{ce.click(),Xt.open()};var w0;async function XM(){try{j=new Lc(ee("view"))}catch{return Xd("Este navegador no puede mostrar gr\xE1ficos 3D. Activa la aceleraci\xF3n por hardware o prueba con otro navegador.")}j.onLost=()=>{Ve==="play"&&mo(),fo("Se han reiniciado los gr\xE1ficos")},j.onRestored=()=>location.reload(),p0(),ce.fetch("assets/");let s=e=>{ee("boot-bar").style.width=e*100+"%",ee("boot-bar").parentNode.setAttribute("aria-valuenow",Math.round(e*100))};try{await j.load(["stage"],["bruno","tima","otto"],s)}catch{return Xd("No se han podido cargar las salas. Comprueba la conexi\xF3n.",!0)}w0=j.load(["office",...bt.map(e=>e.room)],wt).then(()=>j.warm()).then(()=>{Xc=!0}).catch(()=>(Xd("Se ha cortado la carga. Comprueba la conexi\xF3n.",!0),new Promise(()=>{}))),Ve==="boot"&&(ee("boot-msg").textContent=Xt.code()?`Te esperan en la sala ${Xt.code()}`:"Todo listo",Xt.code()&&(ee("boot-go").textContent="Entrar en la sala"),ee("boot-go").hidden=!1,uo("boot-go"),ee("boot-go").onclick=()=>{ce.start(),ce.set(Te.volume,Te.muted),ce.ensureLoops(),Bs(),ce.sting(),Xt.code()&&Xt.open()},io=performance.now(),requestAnimationFrame(S0))}function Xd(s,e){Ve="fail",clearTimeout(Us),ee("boot-msg").textContent=s,ei("boot");let t=ee("boot-go");t.hidden=!e,t.textContent="Reintentar",t.onclick=()=>location.reload()}ao&&(window.__noche={M:Xt,frozen:null,freeze(s,e,t=1){this.frozen=null,j.jump&&j.endJump(),j.fx.fade=j.fx.fadeT=1,j.isMenu=!1,j.zoom=1,j.jumpscare(s,t),j.jump.pre=.42,j.jump.m=1;for(let i=0;i<e;i+=.05)j.render(Math.min(.05,e-i),null);this.frozen=!0},get game(){return ke},get world(){return j},get phase(){return Ve},get save(){return Te},get paused(){return Bt},get ready(){return Xc},set speed(s){d0=s},snd:ce,spookAll(){let s=["susurro","toctoc","risa","luz","ojos","figura","lente","nuca","techo","gatea","gotea","cae","falsa"];return s.forEach(e=>y0(e)),s.length}});XM();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
