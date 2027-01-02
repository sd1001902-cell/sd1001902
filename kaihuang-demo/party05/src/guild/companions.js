// 世界伙伴用社交编号，未登记的固定队员只在当前角色下按原名、职业和种族识别。
// 浏览候选不写档。旅人实际带着团本装进场或赢得装备后，才建立装备记录。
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
// 高等级伙伴进低等级副本时，穿不上的部位换成同级初装。名单和实战共用，本人的装备档案不动。
function khFitKit(p,lv,kit){
  if(lv>=LV_CAP||!kit?.eq)return kit;
  const eq={...kit.eq},who={cls:p.c,lv,eq};
  const off=SLOTS.filter(s=>ITEM[eq[s]]&&!mayEquip(who,ITEM[eq[s]]));
  if(!off.length)return kit;
  for(const s of off)eq[s]='';
  const base=khBotStarter(p,lv).eq;
  for(const s of off){
    const b=khSlotBase(s),twin=s===b?b+'2':b;      // 双戒指、双饰品撞了同款就借另一格的
    eq[s]=[base[s],base[twin]].find(id=>khCanSlot(who,ITEM[id],s))||'';
  }
  return {...kit,eq};
}
// 团本新旅人的初装按身份固定，和玩家装等、目标副本、所选专精无关。
// 有世界身份或已换过装的人始终读原档，不能用初装覆盖后来的掉落。
function khNewRaidRecruit(m,lv){
  if(lv!==LV_CAP||!CH||CH.lv<LV_CAP||m.src!=='gen'||m.id!==undefined||![1,2,3,4,5,6].includes(m.raidTier))return;
  const key=khCrewKey(m.n,m.c,m.r);
  if(!CH.khCrewGear?.[key]&&!khCrewHost(CH,m.n,m.c,m.r))return key;
}
function khRaidRecruitEq(m){
  if(m.raidTier>=3)return khEco.get('market')?.travelerKit?.(m)||khBotStarter(m,LV_CAP).eq;
  const rng=mkRng(skHash('raid-kit|'+khCrewKey(m.n,m.c,m.r)));
  const armor={cloth:0,leather:1,plate:2}[CLS[m.c].at];
  const extra=[null,
    {wrist:'k6_t_yong_wrist_'+armor,neck:'k6_t_taotie_neck_0',back:'k6_t_yong_back_0',ring2:'r4_ring',trinket2:'r4_trk'},
    {wrist:'k6_tq_chiyou_wrist_'+armor,neck:'k6_tq_gonggong_neck_0',back:'k6_tq_chiyou_back_0',ring2:'q8_ring',trinket2:'q8_trk'}];
  // 中档从部分 T1 过渡到少量 T2，高档带 10–14 件 T2。只用普通掉落。
  const high=m.raidTier===2;
  const t2=high?10+Math.floor(rng()*5):Math.floor(rng()*7);
  const count=high?SLOTS.length:10+Math.floor(rng()*5);
  const slots=SLOTS.slice(),eq=khBotStarter(m,LV_CAP).eq,who={cls:m.c,lv:LV_CAP,eq};
  for(let i=0;i<count;i++){
    const slot=slots.splice(Math.floor(rng()*slots.length),1)[0];
    const tier=i<t2?2:1;
    const id=extra[tier][slot]||'set'+tier+'_'+m.c+'_'+slot;
    if(khCanSlot(who,ITEM[id],slot))eq[slot]=id;
  }
  return eq;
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
    if(it&&!kit.log.some(r=>r.id===eq[slot])&&khCanSlot(who,it,slot)&&itemScore(it,who)>itemScore(old,who))eq[slot]=it.id;
  }
  return {...kit,lv,eq};
}
// 系统替他换了身上的装备，备用清单跟着理一遍。不理的话，同一件会记在两处，换下来的那件也没了。
function khKitSwap(p,kit,eq){
  const next={...kit,eq};
  if(!kit.reserve||!kit.eq)return next;
  const reserve=khCrewKeep(p,kit,eq);
  if(reserve.length)next.reserve=reserve;else delete next.reserve;
  return next
}
function khBotProfile(ch,id,n,c,r,level,source,loan=false){
  if(!ch||!n||!CLS[c]||!RACE[r]||!Number.isInteger(level)||level<1||level>LV_CAP)return null;
  const owner=id===undefined?khCrewHost(ch,n,c,r):khGuildPerson(id,n,c);
  if(id!==undefined&&(!owner||owner.f!==ch.fac||owner.r!==r))return null;
  const p=owner||{n,c,r,f:ch.fac},key=owner?undefined:khCrewKey(n,c,r);
  let lv=owner?socLv(SAVE.soc,p,socNow()):level;
  const saved=owner?p.kit:ch.khCrewGear?.[key];
  if(!owner||!socInMyGuilds(p.i)){
    if(owner&&ch.id&&p.khHost===ch.id)lv=Math.max(lv,level);
    lv=Math.max(lv,saved?.lv||0);
  }
  const personal=khCrewGrowth(p,saved,lv);
  const eq=khWorldEq(p,lv,personal,source,loan);
  const kit=personal?.eq===eq?personal:khKitSwap(p,{log:[],...personal},eq),path=khCrewCareer(p,kit.path);
  return {p,key,lv,kit:path===kit.path?kit:{...kit,path}};
}
// 用实穿、最近换装和训练记录判断。旧版的 seen 只在迁移前读取。
function khKitKnown(p,kit,id){
  const match=v=>v.id===id||v.old===id;
  return Object.values(kit.eq).includes(id)||kit.reserve?.includes(id)||kit.past?.includes(id)||kit.seen?.includes(id)||kit.log.some(match)||!!p.train?.gear?.some(match);
}
function khNextKit(p,kit,eq,record){
  const seen=new Set(kit.seen||kit.past||[]);
  for(const row of [...kit.log,...(p.train?.gear||[]),record]){
    if(ITEM[row.id])seen.add(row.id);
    if(ITEM[row.old])seen.add(row.old);
  }
  const reserve=khCrewKeep(p,kit,eq,record.id);
  if(reserve.includes(record.id))record={...record,stored:true};
  const next={...kit,eq,seen:[...seen],log:record.by==='solo'?kit.log:[record,...kit.log].slice(0,6)};
  if(reserve.length)next.reserve=reserve;else delete next.reserve;
  // 分装与赠予只换实物，橙装进度由通关结算单独推进。
  return next;
}
// 与实际战斗采用同一套伙伴属性。兼顾职业、双戒指/饰品、主修、传说与套装。
function khBotImprovement(profile,it,role,ti){
  if(!profile||!it)return null;
  const {p,kit,lv}=profile;
  ti=khGuildSpecIndex(p,role,{tree:ti});
  const start=lv>=LV_CAP?khCrewDress(p,kit,role,ti):kit.eq;
  const who={cls:p.c,eq:start,lv,role,tree:ti,flags:{khBranch:ti+1}};
  if(khKitKnown(p,kit,it.id))return null;
  const slot=khEquipSlot(who,it),old=start[slot]||'',prev=ITEM[old];
  if(!khCanSlot(who,it,slot)||prev?.legend)return null;
  const value=itemScore(it,who)-itemScore(prev,who);
  const suit=!!(it.setTier||prev?.setTier);
  if(!it.setTier&&value<=.001)return null;
  const eq=suit?khCrewDress(p,kit,role,ti,it.id):{...start,[slot]:it.id};
  const a=khGuildEffect(p,lv,start,role,ti),b=khGuildEffect(p,lv,eq,role,ti);
  const bonus=khCrewBonus(b.counts,p.c+ti)-khCrewBonus(a.counts,p.c+ti),gain=b.score-a.score+bonus;
  if(eq[slot]===it.id&&gain>.00001)
    return {...profile,role,slot,old,eq,a,b,gain,value:Math.max(.001,value+bonus*1200)};
  // 还未凑套的低面板单件只走贪婪，不和任何人的需求竞争。
  if(it.setTier&&khCrewKeep(p,kit,start,it.id).includes(it.id))
    return {...profile,role,slot,old,eq:start,a,b:a,gain:0,value:.001,stored:true};
  return null;
}
function khBotIntent(x,profile,it){
  const v=khBotImprovement(profile,it,x.guildRole,x.khTi);
  if(v)return v.stored?'greed':'need';
  if(profile&&khKitKnown(profile.p,profile.kit,it.id))x.khSkip='owned';
  else if(profile&&mayEquip({cls:x.cls,lv:profile.lv},it))x.khSkip='lower';
  return 'pass';
}
// 同箱里前一件可能刚换上。只撤销已失效的需求，保留让装、周锁和已投过的点数。
function khRecheckNeeds(ch,q,r){
  if(!r||r.decided||r.wing)return;
  r.rolls.forEach((x,i)=>{
    if(x.me||x.choice==='pass'||x.khBot===undefined)return;
    const profile=khBotProfile(ch,x.khBot===-1?undefined:x.khBot,x.n,x.cls,x.race,x.khLv,q.looks?.[i]?.eq);
    if(x.khLocked||x.khYield)x.choice='pass';
    else{
      const choice=khBotIntent(x,profile,ITEM[r.id]);
      if(choice!=='need')x.choice=choice;
    }
  });
}
function khRollUpgrade(ch,q,r,x){
  if(!x||x.me||x.khLocked||x.choice==='pass')return null;
  if(x.guildId!==undefined)return khGuildUpgrade(ch,r,x);
  if(!Number.isInteger(x.khBot)||x.choice!=='need'&&!(x.choice==='greed'&&ITEM[r.id]?.setTier))return null;
  const profile=khBotProfile(ch,x.khBot===-1?undefined:x.khBot,x.n,x.cls,x.race,x.khLv,q.looks?.[r.rolls.indexOf(x)]?.eq);
  return khBotImprovement(profile,ITEM[r.id],x.guildRole,x.khTi);
}
