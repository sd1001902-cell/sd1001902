/* 全自动时橙装、套装、天赋各触发几次。ARG={gear,specs,secs,seeds} */
const A=JSON.parse(ARG||'{}');const ALLS=[];for(const c of CLS_LIST)for(let i=0;i<3;i++)ALLS.push(c+i);
let CNT=null;{const f=ev;ev=function(g,e){if(CNT&&e&&(e.k==='khSu'||e.k==='khOr'||e.k==='khProc'||e.k==='t2')&&(e.u===undefined||e.u===g.player?.id||e.s===g.player?.id)){const k=e.k+':'+(e.k==='khOr'?e.kind:e.k==='t2'?e.e:e.k==='khProc'?e.name:e.fx||e.title||e.kind||'');CNT[k]=(CNT[k]||0)+1}return f.apply(this,arguments)}}
for(const key of A.specs||ALLS){const cls=key.slice(0,-1),ti=+key.slice(-1),role=TREE[cls][ti].role||'dps';
  const st=charStats(dress(cls,ti,{gear:A.gear||'T1',core:1,com:1})),row={};
  for(const dn of ['best','auto']){const c={},N=A.seeds||2,secs=A.secs||90;
    for(let s=0;s<N;s++){const oo={secs,seed:45119+1911*s,stats:st,drive:dn,n:1};
      if(role==='tank'){oo.hurt=st.hpMax*.42;oo.hook=(g,p,b,i)=>{if(i%30===0&&p.hp<p.hpMax)p.hp=Math.min(p.hpMax,p.hp+Math.round(p.hpMax*.05))}}if(role==='heal')oo.party=1.7;
      CNT={};feel({cls},oo);for(const k in CNT)c[k]=(c[k]||0)+CNT[k]*60/secs/N;CNT=null}
    row[dn]=c}
  out(JSON.stringify({key,v:[...new Set([...Object.keys(row.best),...Object.keys(row.auto)])].sort().map(k=>[k,+(row.best[k]||0).toFixed(1),+(row.auto[k]||0).toFixed(1)])}))}
