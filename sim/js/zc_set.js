/* 接 h.js。套装开关、首领系数试算。ARG={gear,specs,seeds,n,kd} */
const A=JSON.parse(ARG||'{}'),av=a=>a.reduce((x,y)=>x+y,0)/a.length;const S0=khApplySets;let OFF=0;khApplySets=function(o,ch,c){if(OFF===9)return;return S0(o,ch,OFF?c.map((v,i)=>Math.min(v,OFF===1?3:OFF===2?5:v)):c)};
for(const c in A.kd||{})A.kd[c].forEach((v,i)=>{if(v!=null)KH_DAMAGE[c][i]=v});
function wear(cls,ti,gear,core,com){const ch=dress(cls,ti,{gear,core,com});if(gear==='T3'||gear==='H3'){const id='set3_'+cls+'_weapon';ch.eq.weapon=gear==='H3'?khHeroItemId(id):id}return ch}
for(const gear of A.gear)for(const key of A.specs){const cls=key.slice(0,-1),ti=+key.slice(-1),o1=gear==='T0'||gear==='T1'?0:1,role=TREE[cls][ti].role||'dps',r={key,gear};
  for(const [nm,off] of [['six',0],['none',9],['two',1],['four',2]]){OFF=off;const st=charStats(wear(cls,ti,gear,o1,o1));OFF=0;r[nm]=[];
    for(const n of A.n||[1,3]){const v=[],h=[];for(let s=0;s<(A.seeds||8);s++){const oo={secs:A.secs||150,seed:45119+1911*s,stats:st,drive:'best',n};if(role==='tank'){oo.hurt=st.hpMax*.42/n;oo.hook=(g,p,b,i)=>{if(i%30===0&&p.hp<p.hpMax)p.hp=Math.min(p.hpMax,p.hp+Math.round(p.hpMax*.05))}}if(role==='heal')oo.party=1.7;const R=feel({cls},oo);v.push(R.dps);h.push(role==='tank'?R.taken/R.secs:R.heal)}r[nm].push(Math.round(av(v)),Math.round(av(h)))}}
  out(JSON.stringify(r))}
