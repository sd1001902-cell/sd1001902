// 世界伙伴用社交编号，未登记的固定队员只在当前角色下按原名、职业和种族识别。
// 临时初装不写档。只有实际获得装备才为非会员建立记录，避免把候选名单存入存档。
function khCrewKey(n,c,r){return c+'|'+r+'|'+n}
function khBotStarter(p,lv,source){
  const eq=khGuildStarter(p,lv), who={cls:p.c,lv,eq};
  const old=source||WEAR.botEq(p.c,lv,p.n,0);
  for(const slot of SLOTS){
    const it=ITEM[old[slot]];
    if(it&&khCanSlot(who,it,slot)&&itemScore(it,who)>itemScore(ITEM[eq[slot]],who))eq[slot]=it.id;
  }
  return {eq,log:[]};
}
// 故交系统会在首次参战时登记旅人，但本场的 u.soc 仍为空。只认本角色确实登记过的人。
function khCrewHost(ch,n,c,r){
  return ch?.id&&SAVE.soc?.P.find(p=>p.khHost===ch.id&&p.f===ch.fac&&(p.khOriginal||p.n)===n&&p.c===c&&p.r===r);
}
function khCrewGrowth(p,kit,lv){
  if(!kit?.lv||kit.lv>=lv)return kit;
  // 升档只补齐未赢过的普通部位。低等级时拿到一件蓝装，不会把其余部位锁死。
  const eq={...kit.eq},base=khGuildStarter(p,lv),who={cls:p.c,lv,eq};
  for(const slot of SLOTS){
    const old=ITEM[eq[slot]],it=ITEM[base[slot]];
    if(it&&!kit.seen.includes(eq[slot])&&khCanSlot(who,it,slot)&&itemScore(it,who)>itemScore(old,who))eq[slot]=it.id;
  }
  return {...kit,lv,eq};
}
function khBotProfile(ch,id,n,c,r,level,source,storedOnly=false){
  if(!ch||!n||!CLS[c]||!RACE[r]||!Number.isInteger(level)||level<1||level>LV_CAP)return null;
  const owner=id===undefined?khCrewHost(ch,n,c,r):khGuildPerson(id,n,c);
  if(id!==undefined&&(!owner||owner.f!==ch.fac||owner.r!==r))return null;
  const p=owner||{n,c,r,f:ch.fac},key=owner?undefined:khCrewKey(n,c,r);
  let lv=owner?socLv(SAVE.soc,p,socNow()):level;
  const saved=owner?khGuildKit(p,lv):ch.khCrewGear?.[key];
  if(!saved&&storedOnly)return null;
  if(!owner||!socInMyGuilds(p.i)){
    if(owner&&ch.id&&p.khHost===ch.id)lv=Math.max(lv,level);
    lv=Math.max(lv,saved?.lv||0);
  }
  return {p,key,lv,kit:khCrewGrowth(p,saved,lv)||khBotStarter(p,lv,source)};
}
// 最近换装记录有条数上限。独立保存物品编号，兼容只有旧日志的会员。
function khKitKnown(p,kit,id){
  const match=v=>v.id===id||v.old===id;
  return Object.values(kit.eq).includes(id)||kit.seen?.includes(id)||kit.log.some(match)||!!p.train?.gear?.some(match);
}
function khNextKit(p,kit,eq,record){
  const seen=new Set(kit.seen||[]);
  for(const row of [...kit.log,...(p.train?.gear||[]),record]){
    if(ITEM[row.id])seen.add(row.id);
    if(ITEM[row.old])seen.add(row.old);
  }
  return {...kit,eq,seen:[...seen],log:record.by==='solo'?kit.log:[record,...kit.log].slice(0,16)};
}
// 与实际战斗采用同一套有上限的伙伴属性。兼顾职业、双戒指/饰品、主修、传说与套装。
function khBotImprovement(profile,it,role){
  if(!profile||!it)return null;
  const {p,kit,lv}=profile,who={cls:p.c,eq:kit.eq,lv,role};
  if(khKitKnown(p,kit,it.id))return null;
  const slot=khEquipSlot(who,it),old=kit.eq[slot]||'',prev=ITEM[old];
  if(!khCanSlot(who,it,slot)||prev?.legend)return null;
  if(prev?.setTier&&!(it.setTier>prev.setTier)&&khSetLoss(who,it))return null;
  const value=itemScore(it,who)-itemScore(prev,who);
  if(value<=.001)return null;
  const eq={...kit.eq,[slot]:it.id};
  const a=khGuildEffect(p,lv,kit.eq,role),b=khGuildEffect(p,lv,eq,role);
  if(b.score<=a.score+.00001)return null;
  return {...profile,role,slot,old,eq,a,b,gain:b.score-a.score,value};
}
function khBotIntent(x,profile,it){
  if(khBotImprovement(profile,it,x.guildRole))return 'need';
  if(profile&&khKitKnown(profile.p,profile.kit,it.id))x.khSkip='owned';
  else if(profile&&mayEquip({cls:x.cls,lv:profile.lv},it))x.khSkip='lower';
  return 'pass';
}
// 同箱里前一件可能刚换上。只撤销已失效的需求，保留让装、周锁和已投过的点数。
function khRecheckNeeds(ch,q,r){
  if(!r||r.decided||r.wing)return;
  r.rolls.forEach((x,i)=>{
    if(x.me||x.choice!=='need'||x.khBot===undefined)return;
    const profile=khBotProfile(ch,x.khBot===-1?undefined:x.khBot,x.n,x.cls,x.race,x.khLv,q.looks?.[i]?.eq);
    if(x.khLocked||x.khYield)x.choice='pass';
    else x.choice=khBotIntent(x,profile,ITEM[r.id]);
  });
}
function khRollUpgrade(ch,q,r,x){
  if(!x||x.me||x.khLocked||x.choice==='pass')return null;
  if(x.guildId!==undefined)return khGuildUpgrade(ch,r,x);
  if(!Number.isInteger(x.khBot)||x.choice!=='need')return null;
  const profile=khBotProfile(ch,x.khBot===-1?undefined:x.khBot,x.n,x.cls,x.race,x.khLv,q.looks?.[r.rolls.indexOf(x)]?.eq);
  return khBotImprovement(profile,ITEM[r.id],x.guildRole);
}
