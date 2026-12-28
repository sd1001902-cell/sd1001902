/* 接在 h.js 后。ARG={cells:[[key,gear,core,com,drive,n]],seeds,secs} */
const A=JSON.parse(ARG||'{}');
if(typeof khKeyLive==='function'){const old=glowMap;glowMap=function(g,p){const m=old(g,p),sw=khOrKeys(g,p).swap;
  for(const [id,k] of m)if(k!=='爆发'&&!khKeyLive(g,p,id==='w_rend'&&khWarExecute(g,p,g.byId[p.target])?'w_execute':id,g.khProc&&khReady(g,id),sw[id]))m.delete(id);return m}}
function wear(cls,ti,gear,core,com){const ch=dress(cls,ti,{gear,core,com});
  if(gear==='T3'||gear==='H3'){const id='set3_'+cls+'_weapon';ch.eq.weapon=gear==='H3'?khHeroItemId(id):id}return ch}
if(typeof ZEV==='undefined'&&A.ev)eval(A.ev);
const av=a=>a.reduce((x,y)=>x+y,0)/a.length;
for(const [key,gear,core,com,dn,n] of A.cells){const cls=key.slice(0,-1),ti=+key.slice(-1),role=TREE[cls][ti].role||'dps';
  const ch=wear(cls,ti,gear,core,com),st=charStats(ch),secs=A.secs||120,F=Math.round(secs/TICK),v=[],lo=[],hi=[],h=[],tk=[];let lit=0,apm=0,lowr=0;
  for(let s=0;s<(A.seeds||4);s++){let d80=0;const cut=Math.floor(F*.8);
    const oo={secs,seed:45119+1911*s,stats:st,drive:dn,n,hook:(g,p,b,i)=>{if(i===cut)d80=p.dmg;if(role==='tank'&&i%30===0&&p.hp<p.hpMax)p.hp=Math.min(p.hpMax,p.hp+Math.round(p.hpMax*.05))}};
    if(role==='tank')oo.hurt=st.hpMax*.42/n;if(role==='heal')oo.party=1.7;
    const R=feel({cls},oo),tot=R.p.dmg;v.push(tot/R.secs);hi.push(d80/(secs*.8));lo.push((tot-d80)/(secs*.2));h.push(R.heal);tk.push(R.taken/R.secs);apm+=R.pr.length/(R.secs/60)/(A.seeds||4);lit+=R.anyLit/R.ticks/(A.seeds||4);lowr+=R.lo/R.ticks/(A.seeds||4)}
  const m=av(v);out(JSON.stringify({key,gear,o:core+''+com,dn,n,il:st.gear?.il??st.il,hp:st.hpMax,pow:+st.pow.toFixed(3),dps:Math.round(m),sd:+(Math.sqrt(av(v.map(x=>(x-m)**2)))/m*100).toFixed(1),hi:Math.round(av(hi)),lo:Math.round(av(lo)),heal:Math.round(av(h)),taken:Math.round(av(tk)),apm:Math.round(apm),lit:Math.round(lit*100),low:Math.round(lowr*100)}))}
