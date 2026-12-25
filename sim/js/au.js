/* 全自动 vs 手动循环：每个主修每个技能每分钟放几下。ARG={gear,specs,core,com,secs,seeds,n} */
const A=JSON.parse(ARG||'{}');
const ALLS=[];for(const c of CLS_LIST)for(let i=0;i<3;i++)ALLS.push(c+i);
for(const key of A.specs||ALLS){const cls=key.slice(0,-1),ti=+key.slice(-1),role=TREE[cls][ti].role||'dps';
  const ch=dress(cls,ti,{gear:A.gear||'T1',core:A.core??1,com:A.com??1}),st=charStats(ch),row={};
  for(const dn of ['best','auto']){const c={};let dps=0,heal=0,emp=0;const N=A.seeds||3,secs=A.secs||120;
    for(let s=0;s<N;s++){const oo={secs,seed:45119+1911*s,stats:st,drive:dn,n:A.n||1};
      if(role==='tank'){oo.hurt=st.hpMax*.42;oo.hook=(g,p,b,i)=>{if(i%30===0&&p.hp<p.hpMax)p.hp=Math.min(p.hpMax,p.hp+Math.round(p.hpMax*.05))}}if(role==='heal')oo.party=1.7;
      const R=feel({cls},oo);dps+=R.dps/N;heal+=(R.hps||0)/N;for(const e of R.pr){c[e.id]=(c[e.id]||0)+60/secs/N;if(e.emp)emp+=60/secs/N}for(const b of R.burst||[])c['爆发']=(c['爆发']||0)+60/secs/N}
    row[dn]={dps,heal,c,emp}}
  const ids=[...new Set([...(st.sk||ch.bar||[]).filter(Boolean),...Object.keys(row.best.c),...Object.keys(row.auto.c)])];
  out(JSON.stringify({key,role,m:Math.round(row.best.dps),a:Math.round(row.auto.dps),hm:Math.round(row.best.heal),ha:Math.round(row.auto.heal),em:+row.best.emp.toFixed(1),ea:+row.auto.emp.toFixed(1),
    sk:ids.map(i=>[SK[i]?.n||i,+(row.best.c[i]||0).toFixed(1),+(row.auto.c[i]||0).toFixed(1),(st.sk||[]).includes(i)?1:0])}))}
