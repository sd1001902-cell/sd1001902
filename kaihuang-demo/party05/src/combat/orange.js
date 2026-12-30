/* 橙装的战斗总线。每个角色最多两件：本系核心（键是 职业+系，如 'mage0'）和本职业通用（键是 职业+'C'，如 'mageC'）。
   每件的效果写在 combat/orange-<职业>.js，用 khOrDefine(键, 方法表) 登记，这里只负责在固定的几个时刻去问它们。
   玩家和队友均可触发核心与通用橙装。队友的资格与阶位由 guild/progression.js 提供。
   只在野外和副本里生效，竞技场、战场不生效。每个人各记各的进度：核心记在 u.khOr，通用记在 u.khOrC。
   橙装自己另打出的伤害、治疗带 khOr，不再触发任何橙装、套装和主修强化。伤害统计记在橙装名下（ledger 的键就是物品 id）。
   追加伤害先排队，等这次伤害结算完（含击杀）再打出去，免得一下打死两次。

   方法表（都可以不写，第一、二、三个参数固定是 g 这一场、u 主人、s 这件的进度，s.tier 是阶位 1–3）：
   before(id,tg,emp)        放技能前一刻。返回一个倍数，这次出手（含射出去的弹道）的伤害都乘它
   release(id,tg,emp)       技能真正放出的那一刻。返回 true 表示自己放了，原来的效果不再放（变招用）
   after(id,tg,emp)         放完技能
   spend(id,cost)           实际扣掉的怒气、能量、专注、法力（免费的是 0，不会报）
   mul(x,t,o,k)             打出每一下伤害前，x 是当前数值，返回新数值。k 是哪一招（技能 id），o.khPoison、o.khPeriodic 是持续伤害
   crit(x,t,o,k)            这一下的暴击率，返回新数值
   hit(t,v,crit,o,k)        打出一下之后
   taken(x,src,o)           挨打时减免之前，返回新数值
   hurt(src,d,o)            挨完一下之后（人还活着）
   lethal(src,d,o)          挨到会死的一下（生命已经 ≤0）。自己把血改回来并返回 true 就不死
   healMul(x,t,raw,periodic,k)   治疗前，返回新数值
   heal(t,v,full,raw,periodic,k) 治疗后，v 是实际加上的，full 是本来要加的
   cost(x,id) ct(x,id,tg) cd(x,id)   改耗费、读条时间、冷却，返回新数值（爆发的冷却也走 cd）
   read(id,tg)              变招自己的读条秒数。返回大于 0 的数就按它读，原技能的减读条、瞬发都不算，只吃急速
   start(id,cast)           开始读条那一刻。cast 就是 u.cast，可以在上面留记号，放出时 cast.t≥cast.dur
   range(x,id) dur(x,id)    改射程（近战技能的 x 已经是换算好的距离）、改爆发持续时间，返回新数值
   use(id,loud)             要放技能时最先问。自己处理掉就返回 castSk 的结果（'ok'、'cd'、'moving' 等），不管就别返回
   skip(id)                 自动出招（不是玩家手按）想放这一招时问，返回 true 就先不放
   basic(id,tg)             基础自动想补基础技时问，返回 false 就先不放
   want(tg,foes,still)      自动出招每一拍先问（玩家全自动、代打、电脑队友都走这里），自己出了手就返回 true
   move(id)                 能不能边走边读条，返回 true 就能
   tick()                   每一拍
   hud()                    状态条：{label,value,fraction,steps,tip,hue,t,hot:[要发亮的技能 id]}，没东西可显示就返回空 */
const KH_ORX=Object.create(null);
function khOrDefine(key,table){KH_ORX[key]=table}
const khOrKeyId=k=>k.endsWith('C')?'khor_common_'+k.slice(0,-1):'khor_'+k.slice(0,-1)+'_'+k.slice(-1);
// 这一场里橙装能不能生效
function khOrReady(g,u){
  return !!u&&(u===g.player||u.kind==='bot'&&u.team===0)&&u.alive&&!!(u.flags?.khOrange||u.flags?.khOrCom)&&g.state==='play'&&(g.kind==='field'||g.kind==='dungeon')
}
// 五人副本的队友使用玩家的主修和自动循环，其余队友沿用原有的橙装补偿。
const khOrLegacyBot=(g,u)=>u.kind==='bot'&&u!==g.player&&!khPartyUnit(g,u);
function khOrFresh(key,tier){return {key,id:khOrKeyId(key),tier,n:0,sum:0,list:[]}}
function khOrState(u){
  const k=u.flags.khOrange,t=u.flags.khOrT||1;
  if(!u.khOr||u.khOr.key!==k||u.khOr.tier!==t)u.khOr=khOrFresh(k,t);
  return u.khOr
}
function khOrCState(u){
  const k=u.flags.khOrCom+'C',t=u.flags.khOrComT||1;
  if(!u.khOrC||u.khOrC.key!==k||u.khOrC.tier!==t)u.khOrC=khOrFresh(k,t);
  return u.khOrC
}
// 问一遍身上的橙装，先核心后通用。返回最后一个有内容的回答
function khOrCall(g,u,name,...a){
  const f=u?.flags;if(!f||!(f.khOrange||f.khOrCom)||g.khOrBusy||!khOrReady(g,u))return;
  let r;
  const core=f.khOrange&&KH_ORX[f.khOrange],com=f.khOrCom&&KH_ORX[f.khOrCom+'C'];
  if(core?.[name]){const v=core[name](g,u,khOrState(u),...a);if(v!==undefined)r=v}
  if(com?.[name]){const v=com[name](g,u,khOrCState(u),...a);if(v!==undefined)r=v}
  return r
}
// 依次改一个数：每件拿到当前值，返回新值
function khOrFold(g,u,name,x,...a){
  const f=u?.flags;if(!f||!(f.khOrange||f.khOrCom)||g.khOrBusy||!khOrReady(g,u))return x;
  const core=f.khOrange&&KH_ORX[f.khOrange],com=f.khOrCom&&KH_ORX[f.khOrCom+'C'];
  if(core?.[name]){const v=core[name](g,u,khOrState(u),x,...a);if(Number.isFinite(v))x=v}
  if(com?.[name]){const v=com[name](g,u,khOrCState(u),x,...a);if(Number.isFinite(v))x=v}
  return x
}
/* ---------- 固定的几个时刻，由引擎调用 ---------- */
const khOrHas=u=>!!(u?.flags&&(u.flags.khOrange||u.flags.khOrCom));
// 出手倍数：两件各给一个，乘在一起。放完恢复，读条技能在真正放出时才算
function khOrBefore(g,u,id,tg,emp){
  const f=u.flags;let k=1;
  if(!khOrReady(g,u)||g.khOrBusy)return 1;
  for(const [key,state] of [[f.khOrange,khOrState],[f.khOrCom&&f.khOrCom+'C',khOrCState]]){
    const h=key&&KH_ORX[key];if(!h?.before)continue;
    const v=h.before(g,u,state(u),id,tg,emp);if(Number.isFinite(v)&&v>0)k*=v
  }
  return k
}
function khOrAmount(g,u,t,amt,o){
  if(o.khOr||o.khEcho&&!o.khSkill||t.team===u.team)return amt;
  if(u.khOrK&&!o.khPeriodic&&!o.khPoison&&!o.khEcho)amt*=u.khOrK;      // khEcho 是照打出的伤害再抄一份，已经乘过
  return khOrFold(g,u,'mul',amt,t,o,khOrSkill(g,u,o))
}
function khOrHit(g,src,tg,v,crit,o){
  if(o.khOr||g.khOrBusy)return;
  if(khOrHas(tg)&&src&&src.team!==tg.team&&v>0&&tg.hp>0)khOrCall(g,tg,'hurt',src,v,o);
  if(khOrHas(src)&&tg!==src&&tg.team!==src.team&&v>0)khOrCall(g,src,'hit',tg,v,crit,o,khOrSkill(g,src,o))
}
function khOrHeal(g,P,tg,v,full,raw,periodic){
  if(g.khOrBusy)return;
  khOrCall(g,P,'heal',tg,v,full,raw,periodic,khOrSrc(g,P))
}
// 能边走边读条（冰面、瞬步后的那一下）
function khOrSkate(g,u,id){
  if(!khOrHas(u)||u.stun>0||u.kb||u.dash||u.swal>0)return false;
  return khOrCall(g,u,'move',id||u.cast?.id||'')===true
}
function khOrWant(g,u,tg,foes,still){
  if(u.cast||u.gcd>0||u.stun>0||u.dash||u.swal>0||!tg?.alive||tg.reset)return false;
  const f=u.flags;if(!khOrReady(g,u))return false;
  for(const [key,state] of [[f.khOrange,khOrState],[f.khOrCom&&f.khOrCom+'C',khOrCState]]){
    const h=key&&KH_ORX[key];
    if(h?.want?.(g,u,state(u),tg,foes,still)===true)return true
  }
  return false
}
/* ---------- 各职业共用的小工具 ---------- */
// 要等某个技能放出来才起作用的橙装，闲着时状态条写那个技能还有几秒好。格子一直在，位置不跳
function khOrIdle(g,u,id,label,hue){
  if(!u.sk.includes(id))return {label,value:'没带',fraction:0,steps:1,hue,tip:'技能栏上没有'+SK[id].n+'，这件橙装用不出来。'};
  const cd=u.cds[id]||0;
  return {label,value:cd?Math.ceil(cd)+'秒':'就绪',fraction:1-Math.min(1,cd/(khOrCd(g,u,id)||1)),steps:1,hue,tip:''}
}
// 这一下伤害、治疗算哪一招（伤害统计的记账，见 statistics.js）
function khOrSrc(g,u){const L=g.led;return L&&L.cu===u.id?L.ck||'':''}
function khOrSkill(g,u,o){return o.khAuto?'auto':o.khFang?'pet':o.khSkill||o.khFrom||khOrSrc(g,u)}
function khOrFoe(e){return !!e&&e.team===1&&e.alive&&!e.reset&&!e.fly&&!(e.down>0)}
function khOrFoes(g,x,y,r,skip){
  return g.units.filter(e=>e!==skip&&khOrFoe(e)&&e.combat&&len2(e.x-x,e.y-y)-e.r<=r)
}
// 画面事件。kind 见 ui/orange.js 的 KH_OR_FX。攒层数用 'charge'，只有玩家自己的会报
function khOrPulse(g,u,t,kind,pts,extra){
  if(u!==g.player&&kind==='charge')return;
  ev(g,Object.assign({k:'khOr',kind,key:u.flags.khOrange||u.flags.khOrCom+'C',u:u.id,t:t?.id||u.id,x:t?.x??u.x,y:t?.y??u.y,pts:pts||0},extra||null))
}
// 排一下追加伤害。amt 是最终数值，不再乘强度、不暴击。s 是哪件橙装的进度（记账用），不给就记在核心名下
function khOrQueue(g,u,t,amt,o){
  if(!(amt>=1)||!khOrFoe(t))return;
  (g.khOrQ||(g.khOrQ=[])).push({u,t,amt:Math.round(amt),thr:o?.thr||1,led:o?.s?.id||''});
}
function khOrFlush(g){
  if(g.khOrBusy||g.khOrDepth>0||!g.khOrQ?.length)return;
  g.khOrBusy=1;
  try{
    for(let i=0;i<g.khOrQ.length&&i<96;i++){
      const q=g.khOrQ[i],u=q.u,t=q.t;
      if(!khOrFoe(t)||g.state!=='play')continue;
      const args=[g,u,t,q.amt,{raw:1,nocrit:1,khEcho:1,khOr:1,thr:q.thr}];
      if(q.weapon)args[4].khWeapon=1;
      if(q.khPoisonText)args[4].khPoisonText=1;
      if(g.led)ledRun(g,u,q.led||u.khOr?.id||'other',dealDmg,null,args,0);else dealDmg.apply(null,args);
    }
  }finally{g.khOrQ.length=0;g.khOrBusy=0}
}
function khOrHealTo(g,u,v,amt,s){
  if(!v?.alive||!(amt>=1))return 0;
  g.khOrBusy=(g.khOrBusy||0)+1;
  try{return g.led?ledRun(g,u,s?.id||u.khOr?.id||'other',healU,null,[g,u,v,amt,1],0):healU(g,u,v,amt,1)}
  finally{g.khOrBusy--}
}
function khOrLow(g,n,from,r){
  return g.party.filter(v=>v.alive&&(!from||dist(from,v)<=r)).sort((a,b)=>a.hp/a.hpMax-b.hp/b.hpMax).slice(0,n)
}
// 直线上的敌人（从 a 往 b 的方向，长 len、半宽 w）
function khOrLine(g,a,b,len,w,skip){
  const d=Math.max(1,dist(a,b)),dx=(b.x-a.x)/d,dy=(b.y-a.y)/d;
  return g.units.filter(e=>{
    if(e===skip||!khOrFoe(e)||!e.combat)return false;
    const x=e.x-a.x,y=e.y-a.y,al=x*dx+y*dy;
    return al>0&&al<len&&Math.abs(x*dy-y*dx)<e.r+w
  })
}
// 橙装护盾：先于普通护盾挡伤害，挡下的算挂盾人的治疗。同一个人身上只留一层，新的更厚才换
function khOrShield(g,u,t,amount,dur,kind,s){
  if(!t?.alive||!(amount>=1))return;
  const other=khPveParty(g)&&t.khOrShBy!==u.id;
  if(t.khOrShT>g.t&&t.khOrSh>=amount&&(other||t.khOrShK!==kind))return;
  t.khOrSh=Math.round(amount);t.khOrShT=g.t+dur;t.khOrShK=kind;t.khOrShBy=u.id;t.khOrShAbs=0;t.khOrShId=s?.id||''
}
function khOrAbsorb(g,src,tg,d){
  if(!(tg.khOrShT>g.t)){tg.khOrSh=0;return d}
  const take=Math.min(d,tg.khOrSh),owner=g.byId[tg.khOrShBy];
  tg.khOrSh-=take;tg.khOrShAbs=(tg.khOrShAbs||0)+take;d-=take;
  if(owner&&take>0){
    owner.heal+=take;const L=g.led,cu=L?.cu,ck=L?.ck;
    if(L)L.at(owner.id,tg.khOrShId||owner.khOr?.id||'other');
    ev(g,{k:'heal',s:owner.id,t:tg.id,v:take,khAbsorb:1});
    if(L){L.cu=cu;L.ck=ck}
  }
  if(tg.khOrSh<=0)tg.khOrSh=0;
  return d
}
/* ---------- 每一拍、清场 ---------- */
function khOrTick(g){
  for(const u of g.party)if(u.khOrSh>0&&!(u.khOrShT>g.t))u.khOrSh=0;
  for(const u of g.party){
    if(!khOrHas(u)&&!u.khOr&&!u.khOrC)continue;
    if(!khOrReady(g,u)){if(!u.khOrKeep){u.khOr=null;u.khOrC=null}continue}
    if(!u.flags.khOrange)u.khOr=null;
    if(!u.flags.khOrCom)u.khOrC=null;
    if(!g.led&&typeof ledNew==='function')g.led=ledNew();
    khOrCall(g,u,'tick')
  }
  khOrFlush(g)
}
function khOrReset(g,who){
  // 副本换装或换人只清自己的进度、追击和给队友的盾。整队重试时全部清掉。
  if(!khPveParty(g))who=null;
  if(g.khOrQ){
    if(who)g.khOrQ=g.khOrQ.filter(q=>q.u!==who);
    else g.khOrQ.length=0;
  }
  for(const u of g.party){
    if(!who||u===who){u.khOr=null;u.khOrC=null;u.khOrK=0;u.khOrKeep=0}
    if(!who||u.khOrShBy===who.id)u.khOrSh=0;
  }
}
// 一次伤害结算完（含击杀）再打出排着的追加伤害
// 嵌套的伤害（溅射、反弹）里不打，等最外层那一下结算完再打。
if (typeof dealDmg === 'function') { const f = dealDmg; dealDmg = function (G) {
  G.khOrDepth=(G.khOrDepth||0)+1;
  let r;
  try{r=f.apply(this,arguments)}finally{G.khOrDepth--}
  if(!G.khOrDepth&&G.khOrQ?.length&&!G.khOrBusy)khOrFlush(G);
  return r } }
/* @include combat/orange-warrior.js */
/* @include combat/orange-paladin.js */
/* @include combat/orange-hunter.js */
/* @include combat/orange-rogue.js */
/* @include combat/orange-priest.js */
/* @include combat/orange-mage.js */
/* @include combat/orange-warlock.js */
