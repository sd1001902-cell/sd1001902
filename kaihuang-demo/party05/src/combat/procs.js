/* PvE 的一次性强化。只挂在本局的施法者身上，玩家沿用 G，不进人物存档、队友档案和跨图状态。
   普攻、装备追击、持续伤害、额外弹道没有 khFrom，不会递归触发。 */
const KH_PROCS = Object.freeze({
  mage:    {id:'m_pyro',   name:'焰心', color:'#ff9957', reset:true,  desc:'炎弹暴击后，炎爆立即就绪，每 8 秒最多一次。下一发炎爆瞬发，只耗四成法力，直接伤害提高 25%。'},
  warrior: {id:'w_quake',  name:'震怒', color:'#ffb665', reset:true,  desc:'重斩暴击后，震地立即就绪。下一次震地伤害提高 40%。'},
  paladin: {id:'pl_light', name:'圣辉', color:'#ffe484', reset:false, desc:'裁决暴击后，下一次圣疗瞬发，治疗量提高 30%。'},
  priest:  {id:'p_prayer', name:'回响', color:'#adf2d3', reset:false, desc:'愈合为生命不足一半的队友恢复生命后，下一次群愈瞬发，效果提高 25%。'},
  hunter:  {id:'h_quick',  name:'连射', color:'#beef80', reset:true,  desc:'瞄射暴击后，速射立即就绪。下一次速射对主目标追加一箭。'},
  warlock: {id:'wl_drain', name:'生魂', color:'#c9a6ff', reset:false, desc:'抽魂时满 7 魄自动剥下一道生魂，把目标受到的诅咒伤害反馈回去。'},
  rogue:   {id:'r_exec',   name:'绝影', color:'#dca6ff', reset:false, desc:'在背后打出撕裂暴击后，下一次处决的直接伤害提高 50%。'}
});
for (const x of Object.values(KH_PROCS)) { x.dur=8; x.instant=true; Object.freeze(x) }
function khProcInfo(cls) { return Object.hasOwn(KH_PROCS,cls) ? KH_PROCS[cls] : null }
function khProcActor(g,u) {
  return !!g && !!u && (g.player===u || khPartyUnit(g,u)) && u.alive && g.state==='play' &&
    (g.kind==='field' || g.kind==='dungeon') && !/^(arena|bg|pvp)$/i.test(g.mode);
}
// 开怪第一击可能先于封场落地，首领 ID 在两者之间保持不变。
function khProcArena(g) {
  return g.seal?.b || (g.big && g.bossU?.find(b=>b.alive && b.combat && !b.reset)?.id) || 0;
}
// 树序与TREE完全相同。存档只记录玩家选定的主修，其余均由投入计算。
const KH_DAMAGE={warrior:[1,.60,.817],paladin:[1.8,1.5,1.13],hunter:[1.28,.98,1.36],rogue:[1.23,1.23,1.5],priest:[1,1,1.38],mage:[.93,.76,1.32],warlock:[1.09,1.17]};
function khPathPower(u,ti){
  const k=Math.min(1,Math.max(0,((u.lv||1)-15)/25));
  const cls=u.cls;
  const d=KH_DAMAGE[cls][ti],h=cls==='priest'?[1.15,1.21,1][ti]:cls==='paladin'&&ti===1?.755:1;
  return {dmg:1+(d-1)*k,heal:1+(h-1)*k,ward:cls==='priest'&&ti===1?1+.28*k:1};
}
const KH_PATHS=Object.create(null);
function khRegister(cls,defs){
  defs.forEach((d,i)=>{d.cls=cls;d.ti=i});
  KH_PATHS[cls]=defs;
}
function khPathDef(cls,ti){return KH_PATHS[cls]?.[ti]||null}
function khSpec(ch){
  if(!ch?.tal||!KH_PATHS[ch.cls])return null;
  const deep=talDeepTree(ch);
  let ti=deep>=0?deep:ch.khMain,pts=Number.isInteger(ti)&&ti>=0&&ti<TREE[ch.cls].length?talSpent(ch,ti):0;
  const manual=deep<0&&pts>=5;
  if(deep>=0&&pts>=5)return {ti,pts,rank:Math.min(4,Math.floor(pts/5)),d:khPathDef(ch.cls,ti),manual:false};
  if(!manual){
    ti=-1;pts=4;
    for(let i=0;i<TREE[ch.cls].length;i++){const n=talSpent(ch,i);if(n>pts){ti=i;pts=n}}
  }
  const d=khPathDef(ch.cls,ti);
  return d?{ti,pts,rank:Math.min(4,Math.floor(pts/5)),d,manual}:null;
}
function khMainSet(ch,ti){
  if(!ch)return false;
  const before=khSpec(ch)?.ti;
  if(ti===-1)delete ch.khMain;
  else {
    if(!Number.isInteger(ti)||!khPathDef(ch.cls,ti)||talSpent(ch,ti)<5||talDeepTree(ch)>=0&&talDeepTree(ch)!==ti)return false;
    ch.khMain=ti;
  }
  if(ch.bar && khSpec(ch)?.ti!==before)khMainBarRefresh(ch);
  return true;
}
function khPveParty(g){
  return !!g && g.kind==='dungeon' && (!g.big || g.raid) && !/^(arena|bg|pvp)$/i.test(g.mode);
}
function khPartyUnit(g,u){
  return u?.kind==='bot' && u.team===0 && khPveParty(g) && g.byId?.[u.id]===u;
}
function khOwner(g,u){
  return u===g?.player?g:u;
}
function khResetPaths(g,u=g?.player){
  const owner=khOwner(g,u);
  if(u?.cls==='warrior')u.khSuddenUntil=0;
  if(u && khPveParty(g))u.khPyroIcd=0;
  if(u?.queue?.khProc)u.queue=null;
  if(owner)owner.khProc=owner.khPathState=owner.khGlint=null;
}
// 野外保留既有自动倍率。五人本、秘境和团本同一次出招只看主修与投入。
const KH_AUTO_DMG={warrior:[.99,.89,.905],paladin:[.99,.97,.9],hunter:[.92,.9,1],rogue:[.89,.97,.99],priest:[1,.9,.915],mage:[.925,.9,.955],warlock:[1,1]};
function khSpecScale(g,u,key){
  const p=khPath(g,u);
  if(!p)return 1;
  const scale=g.auto && !khPveParty(g) && key==='dmg'?KH_AUTO_DMG[p.cls][p.ti]:1;
  return p.power[key]*scale;
}
// 只读入口不会创建状态。重绑、切换主修、跨场和死亡时不允许延用旧的强化。
function khPathOf(g,u){
  if(!u?.flags?.khBranch || !khProcActor(g,u))return null;
  const p=khOwner(g,u).khPathState;
  return p && p.owner===u.id && p.cls===u.cls && p.ti===u.flags.khBranch-1 &&
    p.pts===u.flags.khInvest && p.stage===g.stage && p.arena===khProcArena(g)?p:null;
}
function khPath(g,u){
  if(!u?.flags?.khBranch||!khProcActor(g,u))return null;
  const found=khPathOf(g,u);
  if(found)return found;
  const ti=u.flags.khBranch-1,pts=u.flags.khInvest,d=khPathDef(u.cls,ti);
  if(!d||!(pts>=5))return null;
  khResetPaths(g,u);
  return khOwner(g,u).khPathState={owner:u.id,d,ti,cls:u.cls,pts,rank:Math.min(4,Math.floor(pts/5)),
    arena:khProcArena(g),stage:g.stage,s:{},power:khPathPower(u,ti),active:Object.create(null)};
}
function khValid(g,a,u=g?.player){
  return a && khProcActor(g,u) && a.until-g.t>1e-7 && a.stage===g.stage && a.owner===u.id &&
    a.arena===khProcArena(g) && u.sk.includes(a.info.id) && (a.legacy||khPathOf(g,u)?.active[a.info.id]===a);
}
function khReady(g,id,u=g?.player){
  const owner=khOwner(g,u);
  const a=owner?.khPathState?.active[id]||owner?.khProc;
  return a && a.info.id===id && khValid(g,a,u)?a:null;
}
function khProcCurrent(g,u=g?.player){
  const owner=khOwner(g,u);
  if(!owner?.khProc)return null;
  if(khValid(g,owner.khProc,u))return owner.khProc;
  const bag=owner.khPathState?.active;
  if(bag)for(const k in bag)if(khValid(g,bag[k],u))return bag[k];
  return null;
}
function khClear(g,id,u=g?.player){
  const owner=khOwner(g,u),bag=owner?.khPathState?.active;
  if(bag)delete bag[id];
  if(owner?.khProc?.info.id===id){
    owner.khProc=null;
    if(bag)for(const k in bag)if(khValid(g,bag[k],u))owner.khProc=bag[k];
  }
}
function khProcView(g,id){
  const a=id?khReady(g,id):khProcCurrent(g);
  return a&&{...a.info,dur:a.dur,left:Math.min(a.dur,a.until-g.t),stacks:a.stacks};
}
function khProcEmit(g,u,d,k,refresh){
  // 闪光和提示音只通知操作者。队友的强化留在本人状态，伤害与技能事件照常记录。
  if(u!==g.player)return;
  ev(g,{k,u:u.id,id:d.id,cls:u.cls,name:d.name,color:d.color,refresh:!!refresh});
  if(k==='khProc'&&!refresh)g.khGlint={id:d.id,color:d.color,t:g.t};
}
function khOffer(g,u,o={}){
  const p=khPath(g,u);if(!p)return null;
  const d=p.d,id=o.id||d.id;
  if(!u.sk.includes(id))return null;
  if(o.reset)u.cds[id]=0;
  const fixed=o.strict||o.bypass, dur=Math.max(o.dur||8,fixed?0:(u.cds[id]||0)+1);
  const info={id,name:o.name||d.name,color:o.color||d.color,desc:o.desc||d.steps.slice(0,p.rank).join('。'),dur,instant:o.instant!==false,reset:!!o.reset};
  const prev=khReady(g,id,u);
  const a=Object.assign(prev||{},{info,dur,until:g.t+dur,owner:u.id,stage:g.stage,arena:p.arena,
    self:!!o.self,bypass:!!o.bypass,data:o.data||{},mult:o.mult||1,stacks:o.stacks||1,free:!!o.free});
  p.active[id]=a;
  khOwner(g,u).khProc=a;
  khProcEmit(g,u,info,'khProc',!!prev);
  return a;
}
function khTickPaths(g,dt){
  khTickPath(g,g.player,dt);
  if(khPveParty(g))for(const u of g.party)if(khPartyUnit(g,u))khTickPath(g,u,dt);
}
function khTickPath(g,u,dt){
  const owner=khOwner(g,u);
  if(!khProcActor(g,u)){if(owner?.khProc||owner?.khPathState)khResetPaths(g,u);return}
  const p=khPath(g,u);
  if(p){
    for(const k in p.active)if(!khValid(g,p.active[k],u))khClear(g,k,u);
    if(p.d.tick)p.d.tick(g,u,p,dt);
  }else if(owner.khPathState||(owner.khProc&&!khProcCurrent(g,u)))khResetPaths(g,u);
}
function khProcTake(g,u,a){
  const owner=khOwner(g,u);
  if(!a||a.owner!==u.id)return;
  if(g.night)ntSteal(g,u,a);
  if(a.stacks>1){
    // 上一枚冰刺可能尚未命中。余下的层数独立保存，后续按键不能改写空中的弹道。
    const next={...a,data:{...a.data},stacks:a.stacks-1};
    owner.khPathState.active[a.info.id]=next;
    if(owner.khProc===a)owner.khProc=next;
  }else khClear(g,a.info.id,u);
  if(u.queue?.khProc===a)u.queue=null;
  khProcEmit(g,u,a.info,'khProcUse');
}
function khHitPath(g,src,tg,n,crit,o){
  if(n<=0||o.khExtra||o.khEcho)return;
  if(src?.flags?.khBranch)khHitFor(g,src,src,tg,n,crit,o);
  if(tg!==src&&tg?.flags?.khBranch)khHitFor(g,tg,src,tg,n,crit,o);
}
function khHitFor(g,u,src,tg,n,crit,o){
  const p=khPath(g,u);
  if(!p?.d.hit||p.busy)return;
  p.busy=true;
  try{p.d.hit(g,u,p,src,tg,n,crit,o)}finally{p.busy=false}
}
function khHealPath(g,u,tg,v,before,periodic){
  const p=khPath(g,u);
  if(!p?.d.heal||p.healing)return;
  p.healing=true;
  try{p.d.heal(g,u,p,tg,v,before,periodic,p.id,p.a)}finally{p.healing=false}
}
function doSkill(g,u,id,tg,a=false){
  // 开怪技能也要在本场的状态上执行，保留影步起点与首发充能。
  if(g.big && u===g.player && tg?.arena && !tg.combat && SK[id].tg==='enemy' && raidCanPull(g,tg,u))engage(g,tg,u);
  const p=khPath(g,u);
  if(!p)return khBodySkill(g,u,id,tg,a);
  const keep=p.id,old=p.a;
  p.id=id;p.a=a;
  try{
    if(p.d.before?.(g,u,p,id,tg,a)===true){
      ev(g,{k:'sk',u:u.id,id,t:tg?.id||0});
      return;
    }
    const out=khBodySkill(g,u,id,tg,a);
    p.d.after?.(g,u,p,id,tg,a);
    return out;
  }finally{p.id=keep;p.a=old}
}
function khProcOffer(g,u) {
  if(!khProcActor(g,u)||khPath(g,u))return false;
  const d=khProcInfo(u.cls);
  if(!d || !u.sk.includes(d.id))return false;
  const prev=khProcCurrent(g,u);
  if(d.reset)u.cds[d.id]=0;
  // 不给治疗无限重置群愈，若此前群愈仍在冷却，至少留出一秒操作。
  const dur=Math.max(d.dur,(u.cds[d.id]||0)+1), until=g.t+dur;
  if(prev){prev.until=until;prev.dur=dur}
  else khOwner(g,u).khProc={legacy:true,stacks:1,info:d,owner:u.id,stage:g.stage,arena:khProcArena(g),dur,until};
  khProcEmit(g,u,d,'khProc',!!prev);
  return true;
}
function khProcDirect(g,u,target,key) {
  if(!key || !khProcActor(g,u))return;
  if(u.cls==='mage' && key==='m_bolt'){
    // 炎弹暴击给焰心有间隔，高暴击时不会每发炎弹都接炎爆。
    if(g.t<(u.khPyroIcd||0))return;
    const a=khArcFire(g,u,1);
    if(a)u.khPyroIcd=g.t+(khV2Fire4(g,u)?KH_V2_FIRE_ICD:KH_PYRO_PROC_ICD);
    return a;
  }
  if((u.cls==='warrior' && key==='w_slash') || (u.cls==='paladin' && key==='pl_strike') ||
     (u.cls==='hunter' && key==='h_aim') ||
     (u.cls==='rogue' && key==='r_cut' && behind(u,target)))khProcOffer(g,u);
}
// 对战和原有十人战保留连珠。五人队友与玩家使用同一个焰心入口。
function khOldStreak(g,u,shot){
  if(!u.alive)return;
  if(g.kind==='arena'||g.kind==='bg'){
    if(!u.sk.includes('m_pyro'))return;
  }else if(u===g.player||khPartyUnit(g,u))return;
  if(khV2Fire4(g,u)&&u.sk.includes('m_pyro')){
    const s=khSuState(u);
    let chain=1;
    if(shot?.khFrom==='m_bolt'){
      if(g.t<(u.khPyroIcd||0))return;
      u.khPyroIcd=g.t+KH_V2_FIRE_ICD;
    }else if(shot?.khFrom==='m_pyro'){
      const prev=shot.khV2Shot?.chain;
      if(!prev||prev>=4||u.hot||g.rnd()>=.7)return;
      chain=prev+1;
    }
    s.hotChain=chain;
    u.cds.m_pyro=0;
  }
  u.hot=1;
  ev(g,{k:'proc',u:u.id});
}
function khBotStreak(g,u){
  return u!==g.player && !khPartyUnit(g,u) && g.kind!=='arena' && g.kind!=='bg' && !(khV2Fire4(g,u)&&u.sk.includes('m_pyro'));
}
function khProcQueue(g,u,id,use) {
  const q={id,t:.7};
  if(id==='w_execute'||id==='w_tear'){
    q.sudden=id==='w_execute'&&khWarSudden(g,u);
    q.tid=u.target;q.engaged=!!g.byId[q.tid]?.combat;q.khPre=true;
    if(!q.tid||!khPreValid(g,u,q))return;
  }
  if(use){
    q.khProc=use;
    if(!use.self&&SK[id].tg==='enemy'){
      if(!u.target)return;
      q.tid=u.target;q.engaged=!!g.byId[q.tid]?.combat;q.khPre=true;
      if(!khPreValid(g,u,q))return;
    }
  }
  u.queue=q;
}
function khProcScale(id) {
  return id==='w_quake'?1.4:id==='pl_light'?1.3:id==='p_prayer'?1.25:id==='r_exec'?1.5:1;
}

