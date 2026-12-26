/* PvE 的一次性强化。只挂在本局 G，不进人物存档、队友档案和跨图状态。
   普攻、装备追击、持续伤害、额外弹道没有 khFrom，不会递归触发。 */
const KH_PROCS = Object.freeze({
  mage:    {id:'m_pyro',   name:'焰心', color:'#ff9957', reset:true,  desc:'炎弹暴击后，炎爆立即就绪，每 8 秒最多一次。下一发炎爆瞬发，只耗四成法力，直接伤害提高 25%。'},
  warrior: {id:'w_quake',  name:'震怒', color:'#ffb665', reset:true,  desc:'重斩暴击后，震地立即就绪。下一次震地伤害提高 40%。'},
  paladin: {id:'pl_light', name:'圣辉', color:'#ffe484', reset:false, desc:'裁决暴击后，下一次圣疗瞬发，治疗量提高 30%。'},
  priest:  {id:'p_prayer', name:'回响', color:'#adf2d3', reset:false, desc:'愈合为生命不足一半的队友恢复生命后，下一次群愈瞬发，效果提高 25%。'},
  hunter:  {id:'h_quick',  name:'连射', color:'#beef80', reset:true,  desc:'瞄射暴击后，速射立即就绪。下一次速射对主目标追加一箭。'},
  rogue:   {id:'r_exec',   name:'绝影', color:'#dca6ff', reset:false, desc:'在背后打出撕裂暴击后，下一次处决的直接伤害提高 50%。'}
});
for (const x of Object.values(KH_PROCS)) { x.dur=8; x.instant=true; Object.freeze(x) }
function khProcInfo(cls) { return Object.hasOwn(KH_PROCS,cls) ? KH_PROCS[cls] : null }
function khProcActor(g,u) {
  return !!g && !!u && g.player===u && u.alive && g.state==='play' &&
    (g.kind==='field' || g.kind==='dungeon') && !/^(arena|bg|pvp)$/i.test(g.mode);
}
// 开怪第一击可能先于封场落地，首领 ID 在两者之间保持不变。
function khProcArena(g) {
  return g.seal?.b || (g.big && g.bossU?.find(b=>b.alive && b.combat && !b.reset)?.id) || 0;
}
// 树序与TREE完全相同。存档只记录玩家选定的主修，其余均由投入计算。
const KH_DAMAGE={warrior:[1,.60,.817],paladin:[1.8,1.5,1.13],hunter:[1.28,.98,1.36],rogue:[1.23,1.23,1.5],priest:[1,1,1.38],mage:[.93,.76,1.32]};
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
  let ti=deep>=0?deep:ch.khMain,pts=Number.isInteger(ti)&&ti>=0&&ti<3?talSpent(ch,ti):0;
  const manual=deep<0&&pts>=5;
  if(deep>=0&&pts>=5)return {ti,pts,rank:Math.min(4,Math.floor(pts/5)),d:khPathDef(ch.cls,ti),manual:false};
  if(!manual){
    ti=-1;pts=4;
    for(let i=0;i<3;i++){const n=talSpent(ch,i);if(n>pts){ti=i;pts=n}}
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
function khResetPaths(g){
  if(g.player?.cls==='warrior')g.player.khSuddenUntil=0;
  if(g.player?.queue?.khProc)g.player.queue=null;
  g.khProc=g.khPathState=g.khGlint=null;
}
/* 全自动照常触发和消耗主修强化，伤害按主修打个折：自己按要比挂机强一成，木桩上全自动约为手动循环的九成。
   原来就不止九成的主修保持原样。只折伤害，治疗和护盾不折。秘境雷法队友始终按自动算。 */
const KH_AUTO_DMG={warrior:[.99,.89,.905],paladin:[.99,.97,.9],hunter:[.92,.9,1],rogue:[.89,.97,.99],priest:[1,.9,.915],mage:[.925,.9,.955]};
function khSpecScale(g,u,key){
  const p=khPath(g,u);
  return p?p.power[key]*((g.auto||u!==g.player)&&key==='dmg'?KH_AUTO_DMG[p.cls][p.ti]:1):1
}
// 只让五人秘境的雷法队友沿用雷电过载的 before / after。强化状态跟着各自的天赋，
// 不占用玩家的提示、预按或强化栏。死亡由 t2EndEffects 清理，整队重试由 setupStage 清理。
function khKsThunder(g,u){
  return !!g?.tw && !!g.ks && !g.raid && g.kind==='dungeon' && g.state==='play' &&
    u?.kind==='bot' && u.team===0 && u.alive && u.cls==='mage' && u.flags?.khBranch===3 &&
    u.flags.khInvest>=5 && !!u.t2s && !/^(arena|bg|pvp)$/i.test(g.mode);
}
function khPath(g,u){
  if(!u?.flags?.khBranch)return null;
  const bot=khKsThunder(g,u);
  if(!bot && !khProcActor(g,u))return null;
  const ti=u.flags.khBranch-1,pts=u.flags.khInvest,d=khPathDef(u.cls,ti);
  if(!d||!(pts>=5))return null;
  const ar=khProcArena(g),p=bot?u.t2s.ksThunder:g.khPathState;
  if(p && p.owner===u.id && p.d===d && p.pts===pts && p.arena===ar && p.stage===g.stage)return p;
  if(!bot)khResetPaths(g);
  const path={owner:u.id,d,ti,cls:u.cls,pts,rank:Math.min(4,Math.floor(pts/5)),arena:ar,stage:g.stage,s:{},power:khPathPower(u,ti),active:Object.create(null)};
  if(bot)u.t2s.ksThunder=path;
  else g.khPathState=path;
  return path;
}
function khValid(g,a){
  return a && a.until-g.t>1e-7 && a.stage===g.stage && a.owner===g.player?.id &&
    khProcActor(g,g.player) && a.arena===khProcArena(g) && g.player.sk.includes(a.info.id);
}
function khReady(g,id,u=g?.player){
  if(u!==g?.player){
    const a=khKsThunder(g,u)&&khPath(g,u)?.active[id];
    return a && a.until-g.t>1e-7 && u.sk.includes(id)?a:null;
  }
  const a=g?.khPathState?.active[id]||g?.khProc;
  return a && a.info.id===id && khValid(g,a)?a:null;
}
function khProcCurrent(g){
  if(!g?.khProc)return null;
  if(khValid(g,g.khProc))return g.khProc;
  const bag=g.khPathState?.active;
  if(bag)for(const k in bag)if(khValid(g,bag[k]))return bag[k];
  return null;
}
function khClear(g,id){
  const bag=g.khPathState?.active;
  if(bag)delete bag[id];
  if(g.khProc?.info.id===id){
    g.khProc=null;
    if(bag)for(const k in bag)if(khValid(g,bag[k]))g.khProc=bag[k];
  }
}
function khProcView(g,id){
  const a=id?khReady(g,id):khProcCurrent(g);
  return a&&{...a.info,dur:a.dur,left:Math.min(a.dur,a.until-g.t),stacks:a.stacks};
}
function khProcEmit(g,u,d,k,refresh){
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
  if(u!==g.player)return a;
  g.khProc=a;
  khProcEmit(g,u,info,'khProc',!!prev);
  return a;
}
function khTickPaths(g,dt){
  const u=g.player;
  if(!khProcActor(g,u)){if(g.khProc||g.khPathState)khResetPaths(g);return}
  const p=khPath(g,u);
  if(p){
    if(g.khProc)for(const k in p.active)if(!khValid(g,p.active[k]))khClear(g,k);
    if(p.d.tick)p.d.tick(g,u,p,dt);
  }else if(g.khPathState||(g.khProc&&!khProcCurrent(g)))khResetPaths(g);
}
function khProcTake(g,u,a){
  if(u!==g.player){
    const p=khPath(g,u);
    if(p?.active[a.info.id]===a)delete p.active[a.info.id];
    return;
  }
  if(g.night)ntSteal(g,u,a);
  if(a.stacks>1){
    // 上一枚冰刺可能尚未命中。余下的层数独立保存，后续按键不能改写空中的弹道。
    const next={...a,data:{...a.data},stacks:a.stacks-1};
    g.khPathState.active[a.info.id]=next;
    if(g.khProc===a)g.khProc=next;
  }else khClear(g,a.info.id);
  if(u.queue?.khProc===a)u.queue=null;
  khProcEmit(g,u,a.info,'khProcUse');
}
function khHitPath(g,src,tg,n,crit,o){
  const u=g.player;
  if(!(src===u||tg===u)||!u?.flags?.khBranch||n<=0||o.khExtra||o.khEcho)return;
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
  const prev=khProcCurrent(g);
  if(d.reset)u.cds[d.id]=0;
  // 不给治疗无限重置群愈，若此前群愈仍在冷却，至少留出一秒操作。
  const dur=Math.max(d.dur,(u.cds[d.id]||0)+1), until=g.t+dur;
  if(prev){prev.until=until;prev.dur=dur}
  else g.khProc={legacy:true,stacks:1,info:d,owner:u.id,stage:g.stage,arena:khProcArena(g),dur,until};
  khProcEmit(g,u,d,'khProc',!!prev);
  return true;
}
function khProcDirect(g,u,target,key) {
  if(!key || u!==g.player)return;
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
// 对战双方沿用连珠的瞬发效果，不套用冒险中的增伤。副本队友保留自己的施法节奏。
function khOldStreak(g,u,shot){
  if(!u.alive)return;
  if(g.kind==='arena'||g.kind==='bg'){
    if(!u.sk.includes('m_pyro'))return;
  }else if(u===g.player)return;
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
  return u!==g.player && g.kind!=='arena' && g.kind!=='bg' && !(khV2Fire4(g,u)&&u.sk.includes('m_pyro'));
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

