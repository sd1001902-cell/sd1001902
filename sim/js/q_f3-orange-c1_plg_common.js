const A=JSON.parse(ARG||'{}');
const DPS15=[['warrior',1],['warrior',2],['paladin',2],['hunter',0],['hunter',1],['hunter',2],['rogue',0],['rogue',1],['rogue',2],['priest',2],['mage',0],['mage',1],['mage',2],['warlock',0],['warlock',1]];
const pick=k=>[k.slice(0,-1),+k.slice(-1)];
function or(ch,cls,ti,core,com){ch.khOrT={};if(core){const a=khOrangeId(cls,ti);ch.eq[ITEM[a].slot]=a;ch.khOrT[a]=core}if(com){const b=khOrangeComId(cls);ch.eq[ITEM[b].slot]=b;ch.khOrT[b]=com}return ch}
function gearUp(cls,ti,key,core=0,com=0){
  let ch;
  if(key==='G'){ch=makeChar(cls,{tree:ti,gear:'T0'});ch.eq={...khGuildStarter({c:cls},40)}}
  else if(/^T1_/.test(key)){const n=+key[3];ch=makeChar(cls,{tree:ti,gear:'T0'});const b=outfit('T1',cls,ti);['hands','feet','shoulder','legs','head','chest'].slice(0,n).forEach(s=>ch.eq[s]=b.eq[s]);CH=ch}
  else ch=makeChar(cls,{tree:ti,gear:key});
  delete ch.khGear;return or(ch,cls,ti,core,com)
}
const MEAN=a=>a.reduce((x,y)=>x+y,0)/a.length;
function dpsOf(cls,ti,st,o={}){const N=o.seeds||6,v=[],h=[],t=[];for(let s=0;s<N;s++){const R=feel({cls},{secs:o.secs||180,seed:45119+1911*(s+(o.s0||0)),stats:typeof st==='function'?st():st,drive:o.drive||'best',n:o.n||1,...(o.extra||{})});v.push(R.dps);h.push(R.heal);t.push(R.taken/R.secs)}const m=MEAN(v);return {m,se:Math.sqrt(MEAN(v.map(x=>(x-m)**2))/Math.max(1,N-1)),v,h:MEAN(h),t:MEAN(t)}}
// 成对比较：同种子
function cmp(a,b){const d=a.v.map((x,i)=>b.v[i]/x-1),m=MEAN(d);return [+(m*100).toFixed(2),+(Math.sqrt(MEAN(d.map(x=>(x-m)**2))/Math.max(1,d.length-1))*100).toFixed(2)]}
