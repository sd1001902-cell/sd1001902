/* 四档打法加木桩手感：每个主修、每档装备一行 JSON。ARG={gear:[档],specs:[主修],core,com,seeds,secs,modes} */
const A=JSON.parse(ARG||'{}');
if(typeof khKeyLive==='function'){      // 新版：按不动的键只剩一圈细线，不算亮
  const old=glowMap;glowMap=function(g,p){const m=old(g,p),sw=khOrKeys(g,p).swap;
    for(const [id,k] of m)if(k!=='爆发'&&!khKeyLive(g,p,id==='w_rend'&&khWarExecute(g,p,g.byId[p.target])?'w_execute':id,g.khProc&&khReady(g,id),sw[id]))m.delete(id);return m}}
for(const gear of A.gear)for(const key of A.specs){const cls=key.slice(0,-1),ti=+key.slice(-1),role=TREE[cls][ti].role||'dps';
  const st=charStats(dress(cls,ti,{gear,core:A.core??1,com:A.com??1}));
  for(const [dn,n] of A.modes||[['none',1],['glow',1],['ready',1],['best',1],['auto',1],['best',3]]){const L=[],v=[],h=[];let dead=0,taken=0;
    for(let s=0;s<(A.seeds||4);s++){const oo={secs:A.secs||150,seed:45119+1911*s,stats:st,drive:dn,n};
      if(role==='tank'){oo.hurt=st.hpMax*.42/n;oo.hook=(g,p,b,i)=>{if(i%30===0&&p.hp<p.hpMax)p.hp=Math.min(p.hpMax,p.hp+Math.round(p.hpMax*.05))}}if(role==='heal')oo.party=1.7;
      const R=feel({cls},oo),d=digest({cls},R,cls);d.stuck=0;for(const k of ['deadCd','deadRes'])for(const j in R[k])d.stuck+=R[k][j]/R.ticks;d.taken=R.taken/R.secs;d.orb=(R.or.orb||0)/R.secs*60;d.spike=R.pr.filter(e=>e.big).length;L.push(d);v.push(R.dps);h.push(R.heal);dead+=R.dead}
    const q=avgO(L),av=a=>a.reduce((x,y)=>x+y,0)/a.length,m=av(v),c=(x,k=0)=>+x.toFixed(k);
    const top=o=>Object.entries(o||{}).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,x])=>[k,c(x*60/(A.secs||150),1)]);
    out(JSON.stringify({key,gear,n,dn,dps:c(m),sd:c(Math.sqrt(av(v.map(x=>(x-m)**2)))/m*100,1),heal:c(av(h)),apm:c(q.apm),mpm:c(q.mpm),edge:c(q.edge,1),lit:c(q.anyLit*100),stuck:c(q.stuck*100),idle:c(q.idle*100),lo:c(q.lo*100),hi:c(q.hi*100),taken:c(q.taken),dead,orb:c(q.orb,1),keys:top(q.keys)}))}}
