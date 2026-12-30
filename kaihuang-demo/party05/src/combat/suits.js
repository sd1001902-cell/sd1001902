/* 各档独立计件。角色本身只带计数，出手、护盾和蓄力均为本场状态。 */
const khSuKey=u=>u.cls+(u.flags?.khBranch?u.flags.khBranch-1:u.tree??0);
function khV2(u,t,n){
  const f=u?.flags;
  return !!f&&(f.khSuC?f.khSuC[t]>=n:[2,4,6].some(i=>i>=n&&f['khSu'+i]===t))
}
function khSuOn(g,u){
  return !!u&&(u===g.player||u.kind==='bot'&&u.team===0&&g.byId?.[u.id]===u)&&u.alive&&
    !!(u.flags?.khSu2||u.flags?.khSu4||u.flags?.khSu6)&&g.state==='play'&&
    (g.kind==='field'||g.kind==='dungeon')&&!/^(arena|bg|pvp)$/i.test(g.mode)
}
function khSuState(u){
  const key=khSuKey(u);
  if(!u.khSu||u.khSu.key!==key||(u.khSu.counts!==u.flags.khSuC&&String(u.khSu.counts)!==String(u.flags.khSuC))){
    const c=u.flags.khSuC?.slice()||[0,0,0,0];
    if(!u.flags.khSuC)for(const n of [2,4,6]){const t=u.flags['khSu'+n];if(t)c[t]=n}
    u.khSu={key,c,counts:u.flags.khSuC}
  }else if(u.khSu.counts!==u.flags.khSuC)u.khSu.counts=u.flags.khSuC;
  return u.khSu
}
function khV2Call(g,u,method,...args){
  if(g.khOrBusy||!khSuOn(g,u))return;
  const impl=(u.cls==='warrior'||u.cls==='rogue')?KH_V2_MELEE:(u.cls==='mage'||u.cls==='hunter')?KH_V2_RANGED:u.cls==='warlock'?KH_V2_WARLOCK:KH_V2_HOLY;
  return impl[method]?.(g,u,khSuState(u),...args)
}
function khV2Cost(g,u,id,c,a){
  const next=khV2Call(g,u,'cost',id,c,a);
  return next==null||next===c?c:Math.max(0,Math.round(next))
}
// 菜单只预览无条件的减耗，不借用战斗目标或本场蓄力。
function khV2MenuCost(st,id,c){
  if(!st.flags?.khSu2)return c;
  const u={...st,alive:true};
  return khV2Cost({kind:'field',state:'play',player:u,byId:{}},u,id,c)
}
const khSuCast=(g,u,id,c)=>Math.max(0,khV2Call(g,u,'cast',id,c)??c);
const khV2Speed=(g,u)=>khV2Call(g,u,'speed')||1;
const khSuWardMul=(g,u,id)=>khV2Call(g,u,'wardMul',id)||1;
const khV2Shield=(g,u,t)=>u===t&&u?.cls==='warrior'&&khSuKey(u)==='warrior0'&&khV2(u,3,2)&&khSuOn(g,u)?1+.12*khSuitK('warrior0',3):1;
const khSuAct=(g,u,o)=>khV2Call(g,u,'act',o);
const khSuBlocked=(g,u)=>khV2Call(g,u,'blocked');
const khV2Direct=o=>!o.khOr&&!o.khEcho&&!o.khWeapon&&(!o.khExtra||o.khV2Trap);
function khV2Source(g,u,o){
  return o.khAuto?'auto':o.khFang?'pet':o.khSkill||o.khFrom||u.khV2Id||khOrSrc(g,u)
}
function khSuMul(g,u,t,o){
  return khV2Direct(o)?khV2Call(g,u,'mul',t,o,khV2Source(g,u,o))??1:1
}
function khV2Crit(g,u,t,o){
  return khV2Direct(o)?khV2Call(g,u,'crit',t,o,khV2Source(g,u,o))||0:0
}
function khSuHit(g,u,t,d,crit,o){
  // 套装按比例追加的伤害只看原来那一击，强化血刃的倍数不再放大一遍
  if(u.khOrK>1&&u.cls==='warrior'&&!o.khPeriodic&&!o.khPoison)d=Math.round(d/u.khOrK);
  if(t.team===1&&d>0&&khV2Direct(o))khV2Call(g,u,'hit',t,d,crit,o,khV2Source(g,u,o))
}
function khSuTick(g,u){
  if(!khSuOn(g,u)){if(u.khSu)khSuReset(g,u);return}
  khV2Call(g,u,'tick');khOrFlush(g)
}
function khV2Receive(g,method,src,t,d,o){
  if(t.team!==0||!(d>0)||g.khOrBusy)return d;
  for(const u of g.party||[]){
    if(!u.alive||!(u.flags?.khSu2||u.flags?.khSu4||u.flags?.khSu6))continue;
    if(u!==t&&u.cls!=='priest'&&u.cls!=='paladin'&&!(u.cls==='warrior'&&khSuKey(u)==='warrior0'))continue;
    const left=khV2Call(g,u,method,t,d,o,src);
    if(method!=='wounded'&&Number.isFinite(left))d=Math.max(0,Math.round(left));
    if(!d)break
  }
  return d
}
// 已经减免过的缓伤分期扣血，既不重算减伤，也不重复消耗盾。
function khSuDeferred(g,src,t,amt){
  const d=Math.round(amt);
  if(!t.alive||d<1||hasBuff(t,'immune')||g.state!=='play')return;
  t.hp-=d;t.taken+=d;t.hitT=.2;g.calm=0;
  if(src)src.dmg+=d;
  const o={raw:1,khPeriodic:'deferred',nocrit:1};
  if(g.ks)ksReviewHurt(g,t,d,o,src);
  ev(g,{k:'dmg',s:src?.id||0,t:t.id,v:d,abs:0,crit:false,av:0});
  if(g.t2on)tal2Hit(g,src,t,d,false,o,0);
  if(t.hp<=0&&khOrCall(g,t,'lethal',src,d,o)!==true)kill(g,t,src)
}
// 在统计与主修包装外捕获本次释放。弹道快照由对应的 after 写入，命中后才记奖励。
{
  const run=doSkill;
  doSkill=function(g,u,id,t,a){
    if(!khSuOn(g,u)||g.khOrBusy)return run.apply(this,arguments);
    const prev=u.khV2Id;u.khV2Id=id;
    try{
      khV2Call(g,u,'before',id,t,a);
      const result=run.apply(this,arguments);
      khV2Call(g,u,'after',id,t,a);
      khOrFlush(g);return result
    }finally{u.khV2Id=prev}
  }
}
// 最后一道门槛独立于职业触发和特效，混搭无法越级结算追加伤害、治疗或盾。
function khSuUnlocked(u,n){
  const tier=u.flags?.['khSu'+n];
  return !!tier&&khV2(u,tier,n)
}
// 力度（gear/suits.js 的 KH_SUIT_K）。各套传进来的都是满力度的量，追加的伤害、治疗和盾在下面三个入口统一乘。
// 取 n 件这一门槛生效的那一档。两件可以几档同时生效，不是最高档的两件要写明 tier。
const khSuScale=(u,amt,n,tier=u.flags?.['khSu'+n])=>amt*khSuitK(khSuKey(u),tier);
// 增伤、攻速、减伤这类倍数在各套里逐项乘，混穿时各按各档。v 是满力度的幅度，减伤写负数。
const khSuUp=(s,tier,v)=>1+v*khSuitK(s.key,tier);
function khSuQueue(g,u,t,amt,n,thr,tier){
  amt=khSuScale(u,amt,n,tier);
  if(!(amt>=1)||!khOrFoe(t)||!khSuUnlocked(u,n))return;
  // 淬毒系的套装追击包括毒刺、毒泉、毒牙和毒鸦。保留跳字类别，不改变追加伤害的结算。
  (g.khOrQ||(g.khOrQ=[])).push({u,t,amt:Math.round(amt),thr:thr||1,led:'khsu'+n,khPoisonText:u.khSu?.key==='rogue1'})
}
function khSuHealTo(g,u,v,amt,n){
  amt=khSuScale(u,amt,n);
  if(!v?.alive||!(amt>=1)||!khSuUnlocked(u,n))return 0;
  g.khOrBusy=(g.khOrBusy||0)+1;
  try{return g.led?ledRun(g,u,'khsu'+n,healU,null,[g,u,v,amt,1,false,true],0):healU(g,u,v,amt,1,false,true)}
  finally{g.khOrBusy--}
}
// 天幕、普通盾和橙装盾独立。每个牧师单独刷新，先到期先消耗，实际吸收才记为治疗。
function khSuVeil(g,P,t,amount,seconds=8,tag='v2',n=6){
  if(!khSuUnlocked(P,n))return;
  const left=Math.round(khSuScale(P,amount,n)*khV2Shield(g,P,t));
  if(!(left>0)||!t.alive)return;
  const layers=(t.khSuVeils||[]).filter(q=>q.until>g.t&&q.left>0&&(q.by!==P.id||q.tag!==tag));
  layers.push({by:P.id,tag,n,left,until:g.t+seconds});
  t.khSuVeils=layers.sort((a,b)=>a.until-b.until)
}
function khSuVeilNow(g,t){
  return t?.alive&&t.khSuVeils?t.khSuVeils.reduce((sum,q)=>sum+(q.until>g.t?q.left:0),0):0
}
function khSuAbsorb(g,t,d){
  for(const q of t.khSuVeils){
    if(d<=0)break;
    const owner=g.byId[q.by];
    if(q.until<=g.t||!owner||!(q.left>0))continue;
    const take=Math.min(q.left,d),L=g.led,cu=L?.cu,ck=L?.ck;
    q.left-=take;d-=take;owner.heal+=take;
    if(L)L.at(owner.id,'khsu'+q.n);
    try{ev(g,{k:'heal',s:owner.id,t:t.id,v:take,khAbsorb:1})}
    finally{if(L){L.cu=cu;L.ck=ck}}
  }
  t.khSuVeils=t.khSuVeils.filter(q=>q.left>0&&q.until>g.t);
  if(!t.khSuVeils.length)t.khSuVeils=null;
  return d
}
function khSuReset(g,who){
  if(who)who.khSu=null;
  else if(g.player){g.player.khSu=null;g.player.khSuVeils=null}
  for(const u of g.party||[]){
    if(!who){u.khSu=null;u.khSuVeils=null}
    else if(u.khSuVeils)u.khSuVeils=u.khSuVeils.filter(q=>q.by!==who.id)
  }
}
