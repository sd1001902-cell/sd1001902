/* 公会装备跟随社交角色编号。只在入会、组队、结算和查阅时计算，帧循环不读装备表。 */
function khGuildOwn(ch,p) {
  return !!(ch?.guild && p && p.f===ch.fac && ch.guild.mem.some(m=>m.i===p.i));
}
function khGuildStarter(p,lv){
  const eq={};
  for(const slot of SLOTS){
    const id=greenFor(p.c,slot,tierOf(lv));
    eq[slot]=ITEM[id]&&khCanSlot({cls:p.c,lv,eq},ITEM[id],slot)?id:'';
  }
  return eq;
}
function khGuildKit(p,lv){
  if(!p||!CLS[p.c]||SAVE.soc?.P?.[p.i]!==p)return null;
  if(!p.kit){
    if(!khGuildOwn(CH,p)&&!socInMyGuilds(p.i))return null;
    p.kit={eq:{...khWorldEq(p,lv)},log:[]};
  }else if(p.kit.lv){
    // 入会时先补齐普通初装，此后沿用公会的离线练级和分装。
    const kit=khCrewGrowth(p,p.kit,lv);
    if(!socInMyGuilds(p.i))return kit;
    p.kit={...kit};delete p.kit.lv;
  }
  // 入会、训练、分装时落实离线成长。旧会员丢掉的初装逐件找回，保留原来的换装记录。
  const eq=khWorldEq(p,lv,p.kit);
  if(eq!==p.kit.eq)p.kit={...p.kit,eq};
  return p.kit;
}
function khGuildPerson(id,n,c){
  if(!Number.isInteger(id))return null;
  const p=SAVE.soc?.P?.[id];
  return p && p.i===id && p.n===n && p.c===c && p.f===CH?.fac ? p : null;
}
function khGuildIl(eq){
  return Math.round(SLOTS.reduce((a,s)=>a+(ITEM[eq[s]]?.il||0),0)*10/SLOTS.length)/10;
}
// 旧档仍保留满级 50 装等资格。五人本实穿已解锁的橙装，团本沿用原效果。
const KH_BOT_ORANGE_IL=50;
function khBotOrange(cls,lv,eq,ti,path){
  return eq&&TREE[cls]?.[ti]&&khCrewProgress({eq,path},lv).core?khOrangeId(cls,ti):'';
}
function khBotOrangeTag(m,lv){
  if(!m||!m.self&&!m.eq)return '';
  const ti=m.self?null:Number.isInteger(m.sp)?m.sp:botTree(m.c,m.n);
  const rank=khCrewProgress(m,lv);
  const ids=m.self?[khOrActive(CH),khOrActive(CH,true)]:[khBotOrange(m.c,lv,m.eq,ti,m.path),rank.common?khOrangeComId(m.c):''];
  return ids.map((id,i)=>ITEM[id]?' · <span style="color:'+QCOL[4]+'">'+esc(ITEM[id].n)+(m.self?'':' '+(i?rank.common:rank.core)+'阶')+'</span>':'').join('');
}
// 满级居民未登记的装备按实绩推算。看名单不建档，实际参战结算、入会才保留提升。
const KH_WORLD_SETS=new Map();
function khWorldEq(p,lv,personal,source,loan=false){
  const world=Number.isInteger(p.i)&&SAVE.soc?.P[p.i]===p&&!p.khHost;
  const practice=lv===LV_CAP&&world&&KS_ON?ksPeep(SAVE.soc,p)?.practice:null;
  const old=personal?.eq;
  if(practice==null&&!loan)return old||khBotStarter(p,lv,source).eq;
  // 借装按部位补齐。拿到一两件高装等掉落使均值跨过 46 时，其余部位仍可借用。
  const layer=clamp(practice||KS_MIN,KS_MIN,KS_LOOT_TOP),key=p.c+':'+layer;
  if(!KH_WORLD_SETS.has(key)){
    const eq={},pool=Object.values(KS_BASE).flat().map(id=>ITEM[ksItemId(id,layer)]).filter(it=>canUse(p.c,it));
    const who={cls:p.c,lv:LV_CAP,eq};
    for(const slot of SLOTS){
      const it=pool.filter(it=>khCanSlot(who,it,slot)).sort((a,b)=>itemScore(b,who)-itemScore(a,who))[0];
      eq[slot]=it?.id||greenFor(p.c,slot,tierOf(LV_CAP));
    }
    KH_WORLD_SETS.set(key,eq);
  }
  const base=KH_WORLD_SETS.get(key);
  if(!old)return {...base};
  // 从原装出发，保住套装、橙装与两枚戒指/饰品的唯一性。跨周实绩回落时不降档。
  const eq={...old},who={cls:p.c,lv:LV_CAP,eq};
  let changed=false;
  for(const slot of SLOTS){
    let it=ITEM[base[slot]];
    const prev=ITEM[eq[slot]],s=khSlotBase(slot);
    // 已拿到高层同款时，另一格借不同款，防止双戒指或双饰品有一格从借装掉回初装。
    if(loan&&(s==='ring'||s==='trinket')&&it&&!khCanSlot(who,it,slot))it=ITEM[base[slot===s?s+'2':s]];
    if(!it||prev&&(prev.legend||prev.setTier||prev.q===4||prev.il>=it.il))continue;
    if(!khCanSlot(who,it,slot)||itemScore(it,who)<=itemScore(prev,who))continue;
    eq[slot]=it.id;changed=true;
  }
  return changed?eq:old;
}
function khGuildOutfit(m,L,ks=false){
  // 候选名单与实战都按十四个部位取值。旧名单身份失效时不借用同名者的装备。
  const newcomer=khNewRaidRecruit(m,L);
  const profile=!newcomer&&khBotProfile(CH,m.id,m.n,m.c,m.r,L,null,ks&&m.id===undefined);
  const kit=khFitKit(profile?.p||m,L,profile?.kit||(newcomer?{eq:khRaidRecruitEq(m)}:khBotStarter(m,L)));
  const ti=TREE[m.c]?.[m.sp]?m.sp:botTree(m.c,m.n);
  const role=TREE[m.c]?.[ti]?.role||'dps';
  let eq=L>=LV_CAP?khCrewDress(profile?.p||m,kit,role,ti):kit.eq;
  // 新旅人要到实际入场才登记初装。先模拟同一次借装，避免候选和战斗的装等不同。
  if(newcomer&&ks)eq=khWorldEq(m,L,{eq},null,true);
  // 秘境预览只在临时角色换装。保留个人原装和进阶记录，避免重复打开时累加属性。
  if(ks)eq=khPartyEquip({cls:m.c,lv:L},ti,{...kit,eq},profile?.lv??L).eq;
  return {eq:{...eq},il:khGuildIl(eq),path:kit.path};
}
// 实战和集合石跟随这一次上场的主修。旧掷点记录只有职责，用同名队员的惯用主修补足。
function khGuildSpecIndex(p,role,u){
  const trees=TREE[p?.c];
  if(!trees)return 0;
  const branch=u?.flags?.khBranch;
  if(Number.isInteger(branch)&&trees[branch-1])return branch-1;
  if(Number.isInteger(u?.tree)&&trees[u.tree])return u.tree;
  const fallback=khChatSpec(p,role||CLS[p.c].role);
  return fallback>=0?fallback:0;
}
/* 沿用自动队友的等级、天赋及种族基准。以同等级普通绿装为零点，
   折算装备本身的主属性、绿字与护甲差；不把玩家的传说武器特效或整套倍率复制给九名队友。
   核心橙装另算：达标的队友在 khGuildBind 里带上当场主修那件的效果（khBotOrange）。 */
function khGuildEffect(p,lv,eq,role,ti){
  ti=khGuildSpecIndex(p,role,{tree:ti});
  function values(kit){
    let force=0,life=0,armor=0,crit=0;
    for(const slot of SLOTS){
      const it=ITEM[kit[slot]];if(!it)continue;
      if(it.setTier&&(p.c!==it.setCls||slot!==it.slot||lv<(it.minLv||it.lv)))continue;
      // 只换本次折算所用的绿字，不回写装备，也不再叠一份玩家的 sec。
      const x=(it.setTier?khSuitFormView(it,ti):it).green||{};
      force+=it.pow+.32*((x.haste||0)+(x.vers||0)+(x.mastery||0)+(role==='heal'?(x.mana||0):(x.pen||0)));
      life+=it.sta+.32*((x.leech||0)+(x.dodge||0)+(x.parry||0)+(x.block||0));
      armor+=it.arm;crit+=x.crit||0;
    }
    return {force,life,armor,crit};
  }
  const a=values(khGuildStarter(p,lv)), b=values(eq);
  const blend=(v,k)=>k*Math.tanh(v/k);
  // 以同级绿装为基准，按主属性和对应绿字的实际差额折算。装等只用于展示和入场。
  const counts=khSuitCounts({cls:p.c,lv,eq}),two=khSuitRank(counts,2),four=khSuitRank(counts,4),six=khSuitRank(counts,6);
  // 两件效果已进入职业循环，面板只用装备本身的数值。
  let pow=(b.force-a.force)/(16+lv*5+a.force);
  let hp=(b.life-a.life)/(30+lv*5+a.life);
  const armor=blend(.32*(b.armor-a.armor)/(1200+20*lv+a.armor),.022);
  const crit=blend(.00033*(b.crit-a.crit),.022);
  const score=pow+crit*.7+(role==='tank'?1.35:.65)*(hp+armor);
  return {pow,hp,armor,crit,score,two,four,six,counts};
}
// 五人本和秘境用临时配装穿上本人已解锁的橙装。占用真实部位，替换规则与玩家一致。
// 双戒、双饰品中已经穿上的那件保留原位，不能把模拟换装写回公会仓库。
function khPartyChar(u,ti,kit,lv=u.lv){
  const ch=botTalChar(u.cls,u.lv,null,u.fac,u.race);
  ch.name=u.name;ch.barSet=0;
  // 先设定标准玩家技能栏，再按主副系投入点数，避免给输出和治疗强塞嘲讽。
  if(BOT_TAL_ON&&ti!=null){
    while(ch.bar.length<SK_SLOTS)ch.bar.push('');
    for(const i of botTrees(ch.cls,ti))for(const t of TREE[ch.cls][i].t){
      for(let n=0;n<t.max;n++)if(!talAdd(ch,t.id))break;
    }
    khMainSet(ch,ti);
    khMainBarRefresh(ch);
  }
  return khPartyEquip(ch,ti,kit,lv);
}
function khPartyEquip(ch,ti,kit,lv){
  ch.eq={...kit.eq};
  const {core,common}=khCrewProgress(kit,Math.min(ch.lv,lv));
  if(core||common){
    ch.khOrT={};
    ch.bag=(kit.reserve||[]).slice();
    for(const [id,tier] of [[khOrangeId(ch.cls,ti),core],[khOrangeComId(ch.cls),common]]){
      if(!tier||!ITEM[id])continue;
      const slot=khEquipSlot(ch,ITEM[id]);
      if(ch.eq[slot]===id||khOrangeWear(ch,id,slot,-1))ch.khOrT[id]=tier;
    }
  }
  return ch;
}
function khPartyBind(u,kit,ti,lv,member,p){
  const ch=khPartyChar(u,ti,khFitKit(p,u.lv,kit),lv), ps=charStats(ch);
  const old=u.gear?.guildBase, changed=!old||old.member!==member||old.ti!==ti;
  // 换人沿用席位和单位编号，不能沿用前一人的特效、强化技能、契兽或放在地上的法术。
  if(changed){
    khResetPaths(null,u);
    u.khPyroIcd=u.cp=u.hot=u.steady=0;
    u.queue=null;
    u.khBurst=u.stk=u.pet=u.t2s=u.t2c=u.t2z=null;
    u.khSuVeils=u.khWardSource=u.khPathWall=null;
  }
  const flags=u.flags||{}, different=k=>flags[k]!==ps.flags[k];
  if(changed||String(flags.khSuC)!==String(ps.flags.khSuC))u.khSu=null;
  if(changed||['khOrange','khOrT','khOrCom','khOrComT'].some(different)){
    u.khOr=u.khOrC=null;
    u.khOrK=u.khOrKeep=u.khOrSh=0;
  }
  if(changed||['khLegend','khForm','khWeapon'].some(different)){
    u.khSoul=null;
    u.khShell=u.khUntil=u.khCaster=0;
  }
  // charStats 给外观只保留可见部位。队友资料页要展示全身，重绑则从换装前的个人装备开始。
  u.tree=ti;
  u.il=ps.il;
  ps.gear.eq=ch.eq;
  ps.gear.guildBase={member,ti,eq:{...kit.eq}};
  khApplyHeroStats({kind:'dungeon'},u,ps);
}
function khGuildBind(u,refresh=false){
  if(u.kind!=='bot')return;
  const party=u.khFive&&!u.khRaidId, loan=u.ksLoan&&u.soc===undefined;
  const source=party&&u.gear?.guildBase?.eq||heroEq(u);
  let profile=khBotProfile(CH,u.soc,u.name,u.cls,u.race,u.lv,source,loan);
  if(!profile&&party){
    // 无存档的临时队伍或已失效的社交编号不借用同名居民的个人档。
    const p={n:u.name,c:u.cls,r:u.race}, lv=u.lv;
    profile={p,lv,key:khCrewKey(p.n,p.c,p.r),kit:{eq:khWorldEq(p,lv,null,source,loan)}};
  }
  if(!profile)return;
  const {p,lv,key}=profile,member=key??p.i;
  const role=roleOf(u),ti=khGuildSpecIndex(p,role,u);
  const kit=lv>=LV_CAP?{...profile.kit,eq:khCrewDress(p,profile.kit,role,ti)}:profile.kit;
  if(p.wing){u.khSteed='emberwing';u.khSteedName=u.name}
  if(party)return khPartyBind(u,kit,ti,lv,member,p);
  // 重算与入会只读取未穿装的基准。换人时 crewSet 会替换掉前一人的 gear。
  const old=u.gear?.guildBase, race=RACE[u.race]||{};
  const base=old && (refresh||old.member===member)?{...old,member}:{
    member,pow:lvK(u.lv)*(1+(race.pw||0)),
    hp:Math.round(CLS[u.cls].hp*lvK(u.lv)*(1+(race.sta||0))),crit:u.crit,armor:u.armor};
  const effect=khGuildEffect(p,lv,kit.eq,role,ti);
  const ratio=u.hp/Math.max(1,u.hpMax);
  // 重新绑定不改天赋模板，装备升级掉档只重置这名成员的计数。
  const flags={...u.flags};
  if(String(flags.khSuC||'')!==String(effect.two?effect.counts:''))u.khSu=null;
  if(effect.two){flags.khSu2=effect.two;if(String(flags.khSuC)!==String(effect.counts))flags.khSuC=effect.counts.slice()}
  else{delete flags.khSu2;delete flags.khSuC}
  if(effect.four)flags.khSu4=effect.four;else delete flags.khSu4;
  if(effect.six)flags.khSu6=effect.six;else delete flags.khSu6;
  // 核心橙装跟着这一场的主修走。资格掉了或换了主修，旧进度在 khOrState 里自动作废。
  const {core,common}=khCrewProgress(kit,Math.min(u.lv,lv));
  if(core){flags.khOrange=u.cls+ti;flags.khOrT=core}
  else{delete flags.khOrange;delete flags.khOrT}
  if(common){flags.khOrCom=u.cls;flags.khOrComT=common}
  else{delete flags.khOrCom;delete flags.khOrComT}
  u.flags=flags;
  u.il=khGuildIl(kit.eq);
  u.pow=base.pow*(1+effect.pow)*khGearK(u.il,'bot');      // 队友有自己的装等曲线（gear/stats.js）
  if(u.khRaidId)khRaidEquip(u,u.il);
  u.hpMax=Math.round(base.hp*(1+effect.hp));
  u.hp=u.alive?clamp(Math.round(u.hpMax*ratio),1,u.hpMax):0;
  u.crit=clamp(base.crit+effect.crit,0,1);u.armor=clamp(base.armor+effect.armor,0,.6);
  u.gear={look:0,eq:{...kit.eq},guildBase:base};
}
function khGuildTag(ch,party,rows){
  if(!ch.guild)return;
  party.forEach((u,index)=>{
    if(u.kind!=='bot')return;
    const p=u.soc===undefined?khCrewHost(ch,u.name,u.cls,u.race):khGuildPerson(u.soc,u.name,u.cls);
    if(!khGuildOwn(ch,p)||u.race!==p.r)return;
    for(const row of rows){
      const x=row.rolls?.[index];
      if(x&&x.khBot!==undefined&&!x.me&&x.n===p.n&&x.cls===p.c){
        x.guildId=p.i;x.khBot=p.i;x.guildRole=roleOf(u);x.khTi=khGuildSpecIndex(p,x.guildRole,u);
        if(DROP_N[row.boss]&&khAutoDone(p.autoLoot||{},socNow(),ITEM[row.id]?.heroic).includes(row.boss)){x.choice='pass';x.khLocked=true}
      }
    }
  });
}
function khGuildUpgrade(ch,r,x){
  if(!x||x.khLocked||x.me||!Number.isInteger(x.guildId))return null;
  const p=khGuildPerson(x.guildId,x.n,x.cls), it=ITEM[r.id];
  if(!it||!khGuildOwn(ch,p))return null;
  const lv=socLv(SAVE.soc,p,socNow()), kit=khGuildKit(p,lv);
  if(!kit)return null;
  return khBotImprovement({p,lv,kit},it,x.guildRole||CLS[p.c].role,x.khTi);
}
function khGuildGrant(ch,q,r,x,gift){
  // 身份、出勤、掷点归属、队列游标及未领取状态一并校验。旧存档没有出勤编号就不猜人名。
  if(!ch||ch!==CH||ch.khLoot?.[0]!==q||q.rolls[q.index]!==r||r.claim||r.guildAward||r.khBotAward||!r.decided||!r.rolls?.includes(x))return false;
  const winner=r.rolls[r.win];
  if(!winner||winner.choice==='pass'||(gift?(!r.won||!winner.me||khSealed(r.id)):(r.won||winner!==x)))return false;
  const info=gift?khGuildUpgrade(ch,r,x):khRollUpgrade(ch,q,r,x);
  if(!info||gift&&info.stored)return false;
  const {p,kit,slot,old,eq,key,lv}=info;
  const record={id:r.id,slot,old,boss:q.boss,kills:r.kills,by:gift?'gift':'roll',t:socNow()};
  if(gift)record.giver=ch.id;
  const before=key?ch.khCrewGear:p.kit, next=khNextKit(p,kit,eq,record);
  if(key)ch.khCrewGear={...before,[key]:{...next,lv}};
  else p.kit=socInMyGuilds(p.i)?next:{...next,lv};
  // 非会员共享装备结算，不触发会员分装、忠诚度或公会日志。
  const member=Number.isInteger(x.guildId);
  if(member)r.guildAward={i:p.i,n:p.n,slot,old,gift:!!gift};
  else r.khBotAward=true;
  if(gift)r.claim='guild';
  if(info.stored)r.khStored=true;
  const undoLife=member&&!info.stored&&khLifeGrant(ch,p,ITEM[r.id],gift,info.gain);
  const undoSaga=!key&&khSagaUndo(SAVE.soc,[p]);
  if(!key)khSagaGear(SAVE.soc,p,record.t,r.id);
  if(!saveGame()){
    if(undoSaga)undoSaga();
    if(undoLife)undoLife();
    if(key){if(before)ch.khCrewGear=before;else delete ch.khCrewGear}
    else if(before)p.kit=before;else delete p.kit;
    delete r.guildAward;delete r.khBotAward;delete r.khStored;if(gift)delete r.claim;
    toast('存档失败，未分配装备');return false;
  }
  if(G?.kind==='dungeon'){
    const live=G.party.find(u=>u.kind==='bot'&&u.name===x.n&&u.cls===p.c&&u.race===p.r&&
      (u.soc===p.i||(u.soc===undefined&&ch.id&&p.khHost===ch.id)));
    if(live)khGuildBind(live,true);
  }
  return true;
}
function khGuildChanges(b,a={pow:0,hp:0,crit:0,armor:0}){
  const out=[];
  for(const [k,n] of [['pow','强度'],['hp','生命'],['armor','物减'],['crit','暴击']]){
    const d=(b[k]-a[k])*100;
    if(Math.abs(d)>=.005)out.push('<span class="'+(d>0?'ok':'bad')+'">'+n+(d>0?'+':'')+d.toFixed(2)+(k==='pow'||k==='hp'?'%':' 点')+'</span>');
  }
  return out.join('　')||'同级常规装备水平';
}
function khGuildChoices(ch,r){
  return r.rolls.map(x=>({x,v:khGuildUpgrade(ch,r,x)})).filter(t=>t.v&&!t.v.stored).sort((a,b)=>b.v.gain-a.v.gain);
}
function khGuildGivePanel(q,r,panel,back,next){
  const choices=khGuildChoices(CH,r), it=ITEM[r.id];
  if(!choices.length){toast('已没有能提升的在场会员');back();return}
  const rows=choices.map(({v},i)=>'<div class="khl-sell">'+cvs('data-it="'+(v.old||it.id)+'"',33)+'<div><b>'+esc(v.p.n)+'</b>　'+ROLE_N[v.role]+'　'+SLOT_N[v.slot]+' · '+(v.old?itName(v.old):'空位')+'<br>'+khGuildChanges(v.b,v.a)+'</div><button class="btn sm" data-give="'+i+'">选择</button></div>').join('');
  const intro=khLootStyle()+'<div class="khl"><div class="khl-itemhead">'+cvs('data-it="'+it.id+'"',40)+'<div>'+itName(it.id)+'　装等 '+it.il+'<br>只列出本次参战且换上后能提升的公会成员。</div></div>';
  const guard=panel(intro+rows+'</div>',[{t:'返回战利品',fn:back}]);
  for(const el of $('#pbody').querySelectorAll('[data-give]'))el.onclick=guard(()=>{
    const {v,x}=choices[+el.dataset.give], renew=()=>khGuildGivePanel(q,r,panel,back,next);
    panel(intro+'<div class="note">赠予 '+esc(v.p.n)+' 后将立即替换'+(v.old?'「'+esc(ITEM[v.old].n)+'」':'该部位')+'，无法撤回。<br>'+khGuildChanges(v.b,v.a)+'</div></div>',[
      {t:'重新选择',fn:renew},
      {t:'确认赠予',big:1,fn:()=>{
        if(!khGuildGrant(CH,q,r,x,true)){back();return}
        sfx('loot');toast(v.p.n+' 已换上 '+it.n);next();
      }}
    ]);
  });
}
function khGuildCard(el,p,lv){
  const kit={...p.kit,eq:socEq(p,lv),log:p.kit?.log||[]}, pc=el.querySelector('.pc');
  if(!kit||!pc)return;
  const hero=pc.querySelector('canvas[data-look]');
  if(hero)paintLook(hero,KH_FUSION.companion(WEAR.look(p.c,p.r,p.f,kit.eq),p.n),false);
  const b=document.createElement('button');b.className='btn sm';b.textContent='看装备';
  b.style.cssText='margin-top:9px;min-height:32px';pc.lastElementChild.appendChild(b);
  b.onclick=()=>{
    const live=G?.party?.find(u=>u.kind==='bot'&&u.soc===p.i&&u.cls===p.c);
    const role=live?roleOf(live):TREE[p.c][botTree(p.c,p.n)].role||'dps',ti=khGuildSpecIndex(p,role,live);
    if(lv>=LV_CAP){
      const eq=khCrewDress(p,kit,role,ti);
      if(eq!==kit.eq){kit.reserve=khCrewKeep(p,kit,eq);kit.eq=eq}
    }
    const row=SLOTS.map(s=>{
      const it=ITEM[kit.eq[s]];
      return '<div style="display:flex;gap:6px;align-items:center;padding:3px;border-bottom:1px solid #493d2e;font-size:12px">'+(it?cvs('data-it="'+it.id+'"',27):'')+'<div><small class="dim">'+SLOT_N[s]+(it?' · '+it.il:'')+'</small><br>'+(it?itName(it.id):'空位')+'</div></div>';
    }).join('');
    const log=kit.log.concat((p.train?.gear||[]).map(a=>({...a,by:'solo'}))).sort((a,b)=>b.t-a.t).map(v=>'<div style="font-size:12px;line-height:1.8">'+esc((MOB[v.boss]?.n||(v.by==='solo'?'野外':'副本')).split('·').pop())+(v.kills?' · 第 '+v.kills+' 次':'')+'　'+(v.by==='pity'?'本周套装补缺':v.by==='gift'?'队长赠予':v.by==='solo'?'自行刷取':v.by==='auto'?'公会出团':v.by==='ks'?'秘境 '+v.layer+' 层':'掷点获得')+'　'+itName(v.id)+(v.stored?' · 存为备用':'')+'</div>').join('');
    const effect=khGuildEffect(p,lv,kit.eq,role,ti),suit=khSuitActive(effect.counts);
    const {core,common,runs,best,hero,clears}=khCrewProgress(kit,lv);
    const kitLine=(id,rank)=>rank?'<div style="font-size:12px;color:'+QCOL[4]+'">'+esc(ITEM[id].n)+' · '+rank+' 阶</div><div class="dim" style="font-size:11px;line-height:1.5;margin-bottom:4px">'+esc(KH_ORANGE_UP[id][rank-1].d)+'</div>':'';
    const journey=lv<LV_CAP?'':'<div class="dim">满级五人及秘境 '+runs+' 次 · 最高限时 '+best+' 层<br>团本击杀 '+clears.join(' / ')+' · 英雄 '+hero+' 位</div>'+
      kitLine(khOrangeId(p.c,ti),core)+kitLine(khOrangeComId(p.c),common)+
      '<details><summary>橙装成长与备用装备 · '+(kit.reserve?.length||0)+' 件</summary><div class="dim">核心随主修生效。48 装等通关 5 次满级五人本或秘境，或达到 50 装等可激活。52 装等打完天倾八王升二阶，再到 56 装等击败 4 位英雄首领升三阶。<br>54 装等击败王庭八王解锁通用。限时 12 层或击败 8 位英雄首领升二阶，限时 15 层且击败 8 位英雄首领升三阶。<br>每周每团本击败至少 4 位不同首领，可从已击败首领处补 1 件普通套装。</div>'+
      (kit.reserve||[]).map(id=>'<div>'+itName(id)+'</div>').join('')+'</details>';
    el.innerHTML='<div class="pc" style="box-sizing:border-box;display:block;max-height:94%;width:min(510px,94%);min-width:0;overflow:auto"><button class="x">×</button><h3>'+esc(p.n)+' · 装备</h3><div style="margin:4px 0;font-size:12px">装等 '+khGuildIl(kit.eq)+'　相对同级绿装　'+khGuildChanges(effect)+'</div>'+(suit?'<div class="gold" style="font-size:12px">套装　'+suit+'　按上场主修生效</div>':'')+journey+'<div style="display:grid;grid-template-columns:1fr 1fr;column-gap:10px">'+row+'</div><div style="margin-top:10px;font-size:13px;color:#e9c57b">近期换装</div>'+(log||'<div class="dim">尚未从副本换装</div>')+'<button class="btn sm" style="margin-top:9px" data-goback>返回成员资料</button></div>';
    paintIcons(el);el.querySelector('[data-goback]').onclick=()=>socCard(p.i);
  };
}

// 会长点名招人。社交名册、集合石、固定队与现场角色都按同一个社交编号查找装备。
// 仅有名字的旅人到确认入会这一步才在世界名册末尾建档，查看、切换与取消都不生成角色。
function khInviteCleanup(i){
  for(const owner of SAVE.chars){
    const a=owner.guild?.app;
    if(a?.list.some(v=>v.i===i))a.list=a.list.filter(v=>v.i!==i);
  }
}
function khInviteAccept(ch,i){
  const g=ch?.guild,p=SAVE.soc?.P?.[i];
  if(!g||guildFull(g)||guildCooling(g,i,socNow())||!p||p.i!==i||p.f!==ch.fac||socInMyGuilds(i)||g.mem.some(m=>m.i===i))return false;
  guildDo(g,{k:'join',i,t:socNow()});
  if(!g.mem.some(m=>m.i===i))return false;
  g.pts+=2;
  return true;
}
function khInviteMine(m){
  return !!(CH?.guild&&m&&!m.self&&khGuildOwn(CH,khGuildPerson(m.id,m.n,m.c)));
}
function khInviteRef(p){return {id:p.i,n:p.n,c:p.c,r:p.r,f:p.f}}
function khInviteInfo(m){
  const W=SAVE.soc, g=CH?.guild;
  const bad={code:'stale',label:'资料有变',note:'这名队友的资料已更新，请重新选人。'};
  if(!CH||!m||m.self||!m.n||!CLS[m.c]||!RACE[m.r])return bad;
  if(m.f&&m.f!==CH.fac)return {code:'faction',label:'不同阵营',note:'只能邀请同阵营的伙伴。'};
  let p,alias;
  if(m.id!==undefined){
    p=khGuildPerson(m.id,m.n,m.c);
    if(!p||p.r!==m.r)return bad;
  }else{
    if(!FAC[CH.fac].races.includes(m.r))return bad;
    // 只有本角色亲自登记过的旅人可由旧的固定队卡片找回。切勿把同名的另一人拉进来。
    p=khCrewHost(CH,m.n,m.c,m.r);
    if(!p&&W?.P.some(x=>x.n===m.n&&x.f===CH.fac)){
      const names=new Set([...W.P,...khInviteRows()].map(x=>x.n));
      for(const name of Object.keys(CH.crewMem||{}))names.add(name);
      let k=2;do{alias=m.n+'·'+k++}while(names.has(alias)||alias===CH.name);
    }
  }
  if(!g&&p&&socGuildOf(p))return {code:'other',label:'已有公会',note:p.n+' 已有公会，不能直接邀请。',p};
  if(!g)return {code:'new',label:'先建公会',note:'创建公会后，就能邀请这名伙伴。'};
  if(p){
    const member=socGuildOf(p);
    if(member?.me)return {code:'mine',label:'本会成员',p};
    if(guildCooling(g,p.i,socNow()))return {code:'wait',label:'暂不入会',note:p.n+' 婉拒了邀请，离会满 14 天后再问问吧。',p};
    if(guildFull(g))return {code:'full',label:'公会已满',note:'当前公会最多 '+guildLimit(g)+' 人，包括会长。',p};
    if(!member?.ch&&g.app?.d===socDayN(socNow())&&g.app.list.some(a=>a.i===p.i))
      return {code:'apply',label:'通过申请',p};
    if(member)return {code:'other',label:'已有公会',note:p.n+' 已加入「'+member.n+'」，不能直接邀请。',p};
  }
  if(guildFull(g))return {code:'full',label:'公会已满',note:'当前公会最多 '+guildLimit(g)+' 人，包括会长。'};
  return {code:'invite',label:'邀请入会',p,alias};
}
function khInviteCreate(W,m,alias){
  const d=socDayN(socNow()),lv=clamp(Math.floor(m.lv||CH.lv),1,CH.lv);
  const p=socNew(W,W.P.length,d,lv,new Set());
  Object.assign(p,{n:m.n,c:m.c,r:m.r,f:CH.fac,khHost:CH.id,u:-1,a:1,lo:d});
  if(alias){p.n=alias;p.khOriginal=m.n}
  if(Number.isFinite(m.x))p.skill=clamp(m.x,0,1);
  // 选一个包含当前时段的作息。深夜的窗口可能从前一天开始。
  for(let h=0;h<SOC_SCHED.length;h++){
    p.s=(p.s+1)%SOC_SCHED.length;
    if(socOnline(W,p,socNow()))break;
    if(socHour(socNow())<7){
      p.ya=1;
      if(socOnline(W,p,socNow())){p.j=d-1;break}
      p.ya=0;
    }
  }
  W.P.push(p);return p;
}
function khInviteRows(q){
  const lists=[CH.crew,...Object.values(CH.meetStone||{})];
  if(q)lists.push(q.B,q.pool,q.rows,[q.pick],...Object.values(q.drafts));
  return [...new Set(lists.filter(Array.isArray).flat().filter(x=>x&&!x.self))];
}
function khInviteCommit(m,code,q){
  const status=khInviteInfo(m);
  if(status.code!==code||!['invite','apply'].includes(code))return {ok:false,note:status.note||'公会资料已更新，请重新查看。'};
  const W=socWorld(),g=CH.guild, oldSize=W.P.length, pending=SOC.q.length;
  // 复制将要写入的少数记录。存储空间不足时，连同成员编号、申请、欢迎消息和活跃度一起撤回。
  const undo=[];
  const remember=(obj,key)=>{
    const before=obj[key],had=Object.hasOwn(obj,key);
    undo.push(()=>{if(had)obj[key]=before;else delete obj[key]});
  };
  let p=status.p;const orig=m.n;
  try{
    if(!p)p=khInviteCreate(W,m,status.alias);
    for(const key of ['u','kit'])remember(p,key);
    for(const key of ['mem','log','pts'])remember(g,key);
    g.mem=g.mem.slice();g.log=g.log.slice();
    for(const c of SAVE.chars)if(c.guild?.app)remember(c.guild.app,'list');
    remember(SOC,'fresh');SOC.fresh={...SOC.fresh};remember(SOC,'introT');
    remember(SAVE,'t');remember(CH,'last');
    const key=khCrewKey(orig,m.c,m.r),prior=CH.id&&p.khHost===CH.id&&CH.khCrewGear?.[key];
    if(prior){
      // 旅人首次正式入会，沿用同一套换装历史。失败时连同原来的本地身份一并恢复。
      remember(CH.khCrewGear,key);
      p.kit=prior;
      delete CH.khCrewGear[key];
    }
    if(!khInviteAccept(CH,p.i))throw Error('stale');
    if(!prior&&!status.p&&m.eq&&m.lv<=CH.lv){
      // 保留旅人当下穿的可用装备。未显示的饰品等位置沿用公会入门装，旧成员不被重置。
      const kit=p.kit,who={cls:p.c,lv:p.L,eq:kit.eq};
      for(const slot of SLOTS){
        const it=ITEM[m.eq[slot]];
        if(it&&khCanSlot(who,it,slot))kit.eq[slot]=it.id;
      }
    }
    const rows=khInviteRows(q);
    if(status.alias&&CH.crewMem?.[orig]&&!rows.some(r=>r.n===orig&&r.id!==undefined)){
      remember(CH.crewMem,p.n);remember(CH.crewMem,orig);
      CH.crewMem[p.n]=CH.crewMem[orig];delete CH.crewMem[orig];
    }
    for(const row of rows){
      if(row.n!==orig||row.c!==p.c||row.r!==p.r)continue;
      if(row.id!==p.i&&(row.id!==undefined||p.khHost!==CH.id))continue;
      for(const key of ['id','src','guild','n'])remember(row,key);
      Object.assign(row,{n:p.n,id:p.i,src:'guild',guild:g.n});
    }
    if(!saveGame())throw Error('save');
  }catch(e){
    for(const revert of undo.reverse())revert();
    W.P.length=oldSize;SOC.q.length=pending;
    if(e.message!=='save')console.warn('入会未完成',e);
    return {ok:false,note:e.message==='save'?'存档空间不足，未加入公会。':'入会未完成，请重新查看资料。'};
  }
  if(G?.kind==='dungeon'){
    const u=G.party.find(x=>x.kind==='bot'&&x.name===orig&&x.cls===p.c&&x.race===p.r&&
      (x.soc===p.i||(x.soc===undefined&&p.khHost===CH.id)));
    if(u){
      u.soc=p.i;u.name=p.n;u.rep=socRep(p);
      khGuildBind(u,true);
      const run=SOC.run||(SOC.run={dg:G.dgId,ids:[],loot:{}});
      if(!run.ids.includes(p.i))run.ids.push(p.i);
    }
  }
  return {ok:true,p,note:p.n+' 已加入「'+g.n+'」'};
}
function khInviteApprove(i){
  const p=SAVE.soc?.P?.[i];if(!p)return false;
  const result=khInviteCommit(khInviteRef(p),'apply');
  if(!result.ok)toast(result.note);
  return result.ok;
}
if(typeof document!=='undefined')document.head.insertAdjacentHTML('beforeend',`<style>
#soc-card .pc{max-height:94%;max-width:94%;overflow:auto;touch-action:pan-x pan-y}
#soc-card .kh-invite-actions{display:flex;gap:5px;align-items:center;flex-wrap:wrap;margin-top:8px}
#soc-card .kh-invite-actions .btn{margin:0!important;min-height:32px;letter-spacing:.5px}
#soc-card .kh-invite-actions .join,#kh-invite .join{color:#ffde99;border-color:#937042;background:linear-gradient(#533c21,#322718)}
#kh-invite{position:absolute;z-index:45;inset:0;pointer-events:auto;background:#060607b8;display:grid;place-content:center;text-align:center}
#kh-invite>div{width:310px;border:1px solid #86673d;border-radius:5px;padding:16px;background:linear-gradient(#2e271e,#131110);box-shadow:0 8px 30px #0008}
#kh-invite b{font:700 18px var(--serif);letter-spacing:1px;color:#f4d49a}
#kh-invite p{margin:10px 0 16px;line-height:1.6;color:#e5d9c0}
#kh-invite .btn{min-width:106px;min-height:34px;margin:0 4px}
#s-meet .ms-record .kh-ms-join{margin-left:auto;flex:none;font:12px var(--serif);height:24px;min-width:64px;padding:0 5px;color:#ffdf9c;background:#372b1b;border:1px solid #785732;border-radius:3px}
</style>`);
function khInviteAsk(m,after,q){
  const status=khInviteInfo(m),ch=CH,g=ch?.guild;
  if(status.code==='mine'){socCard(status.p.i);return}
  const newGuild=status.code==='new', allowed=['invite','apply'].includes(status.code);
  const panel=document.createElement('div');panel.id='kh-invite';
  const prev=$('#kh-invite');if(prev)prev.remove();
  const box=document.createElement('div'),head=document.createElement('b'),body=document.createElement('p');
  const button=(text,fn,ok=false)=>{
    const b=document.createElement('button');b.type='button';b.className='btn'+(ok?' join':'');b.textContent=text;
    b.onclick=fn;box.appendChild(b);return b;
  };
  panel.appendChild(box);box.appendChild(head);box.appendChild(body);
  const close=()=>panel.remove();
  panel.onclick=e=>{if(e.target===panel)close()};
  head.textContent=m.n+' · '+clsN(m.c);
  body.textContent=status.note||(status.code==='apply'?'同意加入「'+g.n+'」？':'邀请这名伙伴加入「'+g.n+'」？')+(q?'队伍阵容不变。':'');
  if(status.alias)body.textContent+=' 有同名角色，入会后将显示为「'+status.alias+'」。';
  const cancel=button(allowed?'取消':'返回',close);
  if(newGuild&&(SCREEN==='city'||SCREEN==='soc')&&!G)button('创建公会',()=>{close();$('#soc-card')?.classList.remove('on');openSoc('g');SOCU.pendingMember={ch,m,after}},true);
  if(allowed){
    const accept=button(status.label,()=>{
      if(accept.disabled||CH!==ch||CH.guild!==g||$('#kh-invite')!==panel)return;
      if(khInviteInfo(m).alias!==status.alias){close();khInviteAsk(m,after,q);return}
      accept.disabled=true;
      const result=khInviteCommit(m,status.code,q);
      body.textContent=result.note;
      head.textContent=result.ok?'欢迎新成员':'未加入公会';
      accept.remove();cancel.textContent='知道了';
      sfx(result.ok?'quest':'fail');
      if(result.ok){
        after(result.p);
        button('查看成员',()=>{close();socCard(result.p.i)},true);
      }
    },true);
  }
  $('#ui').appendChild(panel);
}
function khInviteCard(e,p){
  const host=e.querySelector('.pc')?.lastElementChild;if(!host)return;
  const row=document.createElement('div');row.className='kh-invite-actions';
  const gear=host.querySelector('button.btn');if(gear)row.appendChild(gear);
  host.appendChild(row);
  const m=khInviteRef(p),status=khInviteInfo(m);
  if(status.code==='mine')return;
  const b=document.createElement('button');b.type='button';b.className='btn sm join';b.textContent=status.label;
  b.onclick=()=>khInviteAsk(m,member=>{
    if(SCREEN==='soc'&&SOCU.tab==='g')buildSoc();
    socCard(member.i);
  });
  row.appendChild(b);
}
function khInviteCrew(u){
  if(u.kind!=='bot'||G?.kind!=='dungeon')return [];
  const m={id:u.soc,n:u.name,c:u.cls,f:u.fac,r:u.race,lv:u.lv,x:u.skill,eq:u.gear?.eq};
  return [{t:khInviteInfo(m).label,fn:()=>khInviteAsk(m,()=>openCrewCard(u))}];
}
function khInviteMeetButton(m,n){
  if(m.self)return '';
  const a=khInviteInfo(m);
  return (n?'<span style="flex:none">同行 '+n+' 场</span>':'')+'<button type="button" class="kh-ms-join" data-ms-act="guild" title="同行 '+n+' 场 · '+a.label+'">'+a.label+'</button>';
}
function khInviteMeet(q,rerender){
  const t=q.pick||q.B[q.slot];if(!t||t.self)return;
  const m={...t,lv:q.D.lv};
  khInviteAsk(m,p=>{q.hint=p.n+' 已入会，队伍不变';q.faces.clear();rerender()},q);
}

