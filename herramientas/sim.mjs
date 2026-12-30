import {noche} from '../test/turno.bot.mjs';
const n=+process.argv[2],N=+process.argv[3];let g=0,s=0,r=0,m={};const sab=new Set();
for(let i=0;i<N;i++){const T=noche(n,i+1);g+=T.result==='win';s+=T.stats.sustos;for(const k of T.me.sabe)m[k]=(m[k]||0)+1;for(const v of T.me.toque.values())r+=v>1}
console.log('noche',n,'gana',g+'/'+N,'vistos',(s/N).toFixed(1),'rotos',(r/N).toFixed(2),JSON.stringify(m))
