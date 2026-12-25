// v3 木桩：13 个输出主修，T3（或指定）加一阶双橙，代打。ARG={gear,secs:[..],n:[..],s:种子数,specs,mode,kd:{…}}
const D3=ARG?JSON.parse(ARG):{},L3=[['warrior',1,'破阵'],['warrior',2,'狂澜'],['paladin',2,'惩戒'],['hunter',0,'精准'],['hunter',1,'驭兽'],['hunter',2,'游猎'],['rogue',0,'奇袭'],['rogue',1,'淬毒'],['rogue',2,'影遁'],['priest',2,'咒'],['mage',0,'炎'],['mage',1,'冰'],['mage',2,'雷']];
for(const c in D3.kd||{})D3.kd[c].forEach((v,i)=>{if(v!=null)KH_DAMAGE[c][i]=v});
if(D3.shat!=null&&typeof KH_SHATTER!=='undefined')KH_SHATTER=D3.shat;
if(D3.ev)eval(D3.ev);
for(const g of D3.gear||['T3'])for(const secs of D3.secs||[180])for(const n of D3.n||[1,3]){
  const row=[];
  for(const [c,t,nm] of L3){
    if(D3.specs&&!D3.specs.includes(c+t))continue;
    const ch=makeChar(c,{tree:t,gear:g}),or=D3.or??(g==='T0'||g==='T1'?0:1);
    if(or){const a=khOrangeId(c,t),b=khOrangeComId(c);ch.eq[ITEM[a].slot]=a;ch.eq[ITEM[b].slot]=b;ch.khOrT={[a]:or,[b]:or}}
    let s=0,low=0,q=0,cr=0;const N=D3.s||4;for(let i=0;i<N;i++){const r=sim(ch,{secs,n,seed:88001+i*3571,mode:D3.mode||'manual',move:false,onTick:D3.chill?(G,p,b,i)=>{if(i%30===0)addBuff(b,'chill',2)}:undefined});if(r.err)throw r.err;s+=r.M.dps;q+=r.M.dps**2;low+=r.M.low/r.M.secs;cr+=r.M.crit/Math.max(1,r.M.hits)}
    row.push([c+t,nm,Math.round(s/N),Math.round(Math.sqrt(Math.max(0,q/N-(s/N)**2)/Math.max(1,N-1))),+(low/N).toFixed(2),+(cr/N).toFixed(2)]);
  }
  out(JSON.stringify({tag:D3.tag||'',gear:g,secs,n,row}));
}
