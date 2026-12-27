// 结算用整趟累计量，和可清零的伤害表分开。死亡重试、跨厅都不重置。没有逐帧日志。
function ksReview(g){
  return g.ks.review ||= {time:[],kick:0,miss:0,leaks:{},avoidable:0,area:0,pool:0,fire:0,tank:0,heals:0,over:0,byUnit:{}};
}
function ksReviewCast(g,name,success){
  const r=ksReview(g);
  if(success)r.kick++;
  else {r.miss++;r.leaks[name]=(r.leaks[name]||0)+1}
}
function ksReviewHurt(g,u,d,o,src,hp=u.hp){
  const k=g.ks;
  if(!k.go||k.done||d<=0||u.team!==0||!(o.av||o.ksAff)||!g.party.includes(u))return;
  // 毕方自身灼烧和九婴全屏伤害不算个人走位失误。
  const part=o.av?'area':src?'':o.ksAff&&k.has.xiangliu?'pool':
    o.ksAff&&k.has.bifang&&k.fire&&k.fire.u!==u.id?'fire':'';
  if(!part)return;
  const r=ksReview(g),loss=Math.min(hp,d);
  r[part]+=loss;r.avoidable+=loss;
  const row=r.byUnit[u.id]||(r.byUnit[u.id]={name:u.name,damage:0,times:0,last:-100,stage:-1});
  row.damage+=loss;
  const stage=g.tw?.where??g.stageI;
  if(g.t-row.last>1.5||stage!==row.stage||part!==row.part)row.times++;
  row.stage=stage;row.last=g.t;row.part=part;
  if(u===g.tank)r.tank+=loss;
}
function ksDebrief(g){
  const k=g.ks,r=ksReview(g),jy=k.reviewCasts||{},miss=r.miss+(jy.miss||0),kick=r.kick+(jy.kick||0);
  const leaks={...r.leaks};if(jy.miss)leaks['九婴啼']=jy.miss;
  const main=Object.keys(leaks).sort((a,b)=>leaks[b]-leaks[a])[0];
  const stages=r.time.map((s,i)=>{
    const stage=g.dg.stages[i];
    return {name:r.names?.[i]||MOB[stage?.boss]?.n||stage?.n||g.dg.n,s};
  }).filter(Boolean).sort((a,b)=>b.s-a.s);
  const defs=k.miss?.xingtian?.bad||0;
  const losses=[['预警区',r.area],['毒池',r.pool],['毕方误伤',r.fire]].sort((a,b)=>b[1]-a[1]);
  const hint=miss?'「'+main+'」漏断 '+leaks[main]+' 次，留好打断，优先拦下这次读条。':
    k.kunBack>=2?'小鲲回去了 '+k.kunBack+' 只，给首领补了血。小鲲一出来就先转过去打。':
    defs?'狂怒时有 '+defs+' 次没开减伤。首领剩三成血之前把坦克的减伤留好。':
    r.avoidable>0?({毒池:'离开毒池，给近战留出落脚的位置。',毕方误伤:'被毕方点燃后四秒内离开队友，别炸到人。',预警区:'走位损血主要来自地面预警。按提示进金圈或避开危险区，站稳再读条。'})[losses[0][0]]:
    k.deaths?'下一趟优先保命，每少倒下一次就省 '+KS_DEATH_S+' 秒罚时。':
    k.res&&!k.res.inTime?'没人倒下，试着把爆发留给耗时最长的战斗。':'继续保持，优先挑战五本中分数最低的一座。';
  return {miss,kick,stages,defs,hint,over:r.heals?Math.round(100*r.over/r.heals):null,losses};
}
// 直接读五本个人最高分。不依赖新增领取标记，既有成绩也可用，没有重复发奖或占包。
const KS_MEDALS=[
  [700,'trail','称号','踏破五关'],[1000,'cape','披风','星河垂野'],[1200,'stag','坐骑','逐月灵鹿'],
  [1400,'glint','武器光效','流星照刃'],[1700,'peak','称号与刻名','山海问鼎'],
  [1900,'sea','称号','横绝四海'],[2200,'lord','称号','山海共主']
];
// 五本 17 层、20 层限时的两个称号另记在 ch.ksHonor，ksDress.title 仍写 peak。没刷新的旧版只认得 peak，照样读得进，显示「山海问鼎」。
const KS_HONORS=['sea','lord'];
const ksTitleKey=ch=>{
  const id=ch?.ksDress?.title||'';
  return id==='peak'&&KS_HONORS.includes(ch.ksHonor)?ch.ksHonor:id;
};
function ksHonorTitle(ch){
  const id=ksTitleKey(ch);
  return id&&KS_MEDALS.find(([n,k])=>k===id&&ksScore(ch)>=n)?.[3]||'';
}
function ksShows(ch,k){
  const d=ch?.ksDress;
  return k==='stag'?khRideOf(ch)==='starstag':k==='cape'||k==='glint'?!!d?.[k]:ksTitleKey(ch)===k;
}
function ksWear(ch,k,save){
  const row=KS_MEDALS.find(a=>a[1]===k);
  if(!row||(k==='stag'?!khMountOwned(ch,'starstag'):ksScore(ch)<row[0]))return false;
  const was=ch.ksDress,ride=ch.khMounted,honor=ch.ksHonor;
  const d=ch.ksDress={...was};
  if(k==='stag'){if(khRideOf(ch)==='starstag')ch.khMounted=0;else khMountChoose(ch,'starstag')}
  else if(k==='cape'||k==='glint')d[k]=!d[k];
  else {
    const off=ksTitleKey({ksDress:was,ksHonor:honor})===k,high=KS_HONORS.includes(k);
    d.title=off?'':high?'peak':k;
    if(high&&!off)ch.ksHonor=k;else delete ch.ksHonor;
  }
  try{if(save())return true}catch(_){}
  if(was)ch.ksDress=was;else delete ch.ksDress;
  if(ride!==undefined)ch.khMounted=ride;else delete ch.khMounted;
  if(honor!==undefined)ch.ksHonor=honor;else delete ch.ksHonor;
  return false;
}
const ksRegaliaCache=new WeakMap();
function ksRegalia(base,u){
  const d=u.gear?.ksDress||u.ksDress;
  if(!d||!d.cape&&!d.glint)return base;
  const old=ksRegaliaCache.get(d);
  if(old?.base===base)return old.look;
  const score=u.gear?.ksPoints??ksScore(u);
  const look={...base,ksCape:!!d.cape&&score>=1000,ksGlint:!!d.glint&&score>=1400};
  ksRegaliaCache.set(d,{base,look});
  return look;
}
function ksWeakest(ch){
  return KS_DG.map(dg=>({dg,n:ksDgScore(ch.ksBest?.[dg],dg)})).sort((a,b)=>a.n-b.n)[0];
}
// 固定对手不受上线下线影响。用本周起始分作追赶目标，只有自己刷新纪录才可宣布反超。
function ksRivalPick(ch,W,score,t){
  let id=-1,best=Infinity;
  for(const p of W.P){
    if(!p||p.f!==ch.fac||p.n===ch.name)continue;
    const s=ksPeep(W,p,t)?.score;
    if(s>score&&s<best){id=p.i;best=s}
  }
  return {id,score:id<0?0:best};
}
function ksRivalSync(ch,W,t=socNow(),out=null){
  if(!ksOpen(ch)||!W?.P)return false;
  const week=ksWeekN(t),before=out?.score0??ksScore(ch),after=out?.score1??before;
  let r=ch.ksRival,dirty=false;
  const match=i=>W.P[i]?.f===ch.fac&&W.P[i].n!==ch.name;
  function say(p,x){
    if(r.lines>=2||ch!==CH)return;
    SOC.q.push({t:t+2000,chn:'w',f:p.f,s:p.i,x:()=>x,force:1});
    r.lines++;
  }
  if(!r||r.week<week||r.id>=0&&!match(r.id)){
    const last=r?.last??-1,prev=last>=0&&match(last)?W.P[last]:null;
    const next=ksRivalPick(ch,W,before,t);
    r=ch.ksRival={week,...next,last:-1,lines:0};
    dirty=true;
    if(prev){
      const peep=ksPeep(W,prev,t);
      if(peep?.score>before){
        say(prev,'上周你赢了，这周我打到 '+peep.score+' 分，又领先了！');
        if(ch===CH)khRelChange(ch,prev,[0,0,1],'event','秘境分再度领先你，打到了 '+peep.score+' 分。',t);
      }
      // 有合适的位置才约队，沿用好友消息的在线条件、每日上限与冷却。
      if(ch===CH&&peep&&r.lines<2&&ksNeedRoles().includes(ksRoleP(prev))&&
         !ksKickedNow(ksSocOf(ch,t),prev.i,week)&&khPalMaySend(ch,prev,t)){
        const dg=ksWeakest(ch).dg,lv=Math.max(2,Math.min(peep.best,Math.max(3,Math.floor(before/100))));
        const m=khPalPost(ch,prev,'上周跟你拼分挺过瘾。一起打 +'+lv+' '+ksDgN(dg)+'？','invite',dg,t);
        if(m){m.ks={dg,lv,own:false};r.lines++}
      }
    }
  }
  if(r.week!==week)return dirty;
  if(!out&&r.id>=0&&before>r.score){
    Object.assign(r,ksRivalPick(ch,W,before,t));dirty=true;
  }
  if(out&&r.id>=0&&after>r.score&&before<=r.score&&after>before){
    const p=W.P[r.id];
    r.last=r.id;out.rival=p.n;dirty=true;
    say(p,'这趟算你快，'+after+' 分！下次我来带路。');
    if(ch===CH)khRelChange(ch,p,[1,0,2],'event','你刷新了'+ksDgN(out.dg)+'的纪录，以 '+after+' 分反超了我。',t);
    Object.assign(r,ksRivalPick(ch,W,after,t));
  }
  return dirty;
}
