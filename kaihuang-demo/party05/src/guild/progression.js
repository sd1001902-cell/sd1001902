// 伙伴成长只记在个人 kit 上。三个团本各占一个字节，低位从第一名首领起。
// 同一周普通与英雄共享一次补缺，但掉落、周锁、英雄击杀记录分别计算。
const KH_CREW_RAIDS=['youdu','tianqing','night'];
function khCrewCount(mask){
  let n=0;
  for(;mask;mask&=mask-1)n++;
  return n;
}
// 队友的橙装照玩家的规矩走：打倒首领碰运气得核心橙，升阶攒碎片。不另外掷点，每个人的手气按职业、种族、名字固定，
// 同一个人什么时候算都一样，全队也不会同一周一起满。first 是打倒第几个首领时到手，shard 是到手以后每个首领攒几枚碎片。
// 按一周打五十来个首领算：第二周末三成人有核心橙，没有三阶，第四周末六成有、一成三阶，双橙三阶要两三个月。
function khCrewLuck(p){
  const R=mkRng(skHash('orange|'+khCrewKey(p.khOriginal||p.n,p.c,p.r)));
  return {first:1+Math.floor(R()*260),shard:.05+R()*.5};
}
// 先升核心再升通用。need 是累计碎片，价钱和玩家一样每件 10 枚、24 枚。玩家的碎片每周有限，
// 队友就按周隔开：升二阶离上一步至少一周，升三阶至少两周。
const KH_CREW_STEPS=[
  {kind:'core',to:2,need:10,wait:1,pass:s=>s.clears[1]===8},
  {kind:'core',to:3,need:34,wait:2,pass:s=>s.hero>=4},
  {kind:'common',to:2,need:44,wait:1,pass:s=>s.best>=12||s.hero>=8},
  {kind:'common',to:3,need:68,wait:2,pass:s=>s.best>=15&&s.hero>=8}
];
// n 是打倒过的首领总数，五人本和秘境一趟算三个。旧档没有这个数，按留下的记录折一个，已有的阶位一起封好。
function khCrewOpen(h){
  if(h.n!==undefined)return h;
  const {core}=khCrewProgress({path:h});
  return {...h,...(core?{core}:{}),n:3*(h.runs||0)+khCrewCount(h.normal)+khCrewCount(h.heroic)};
}
// 只认已保存的阶位。更换装备、调整装等或临时借装都不能解锁或升阶，到手的也不收回。
function khCrewProgress(kit,lv=LV_CAP){
  const h=kit?.path||{},runs=h.runs||0,all=h.normal|h.heroic,cap=lv>=LV_CAP;
  // 旧版有几天只记了趟数，没记阶位。当时说好五趟给一件，照给。
  const core=h.core??(h.n===undefined&&runs>=5?1:0);
  return {core:cap?core:0,common:cap&&h.common||0,runs,best:h.best||0,dry:h.dry||0,
    clears:KH_CREW_RAIDS.map((_,i)=>khCrewCount(all>>8*i&255)),hero:khCrewCount(h.heroic)};
}
function khCrewPromote(p,kit,t){
  const h=kit.path,now=khCrewProgress(kit),wk=ksWeekN(t),{first,shard}=khCrewLuck(p);
  let {core,common}=now,{up}=h;
  if(!core){
    if(h.n<first)return kit;
    core=1;up=wk;
  }else{
    const next=KH_CREW_STEPS.find(x=>now[x.kind]<x.to);
    if(next&&(next.kind==='core'||common)&&(h.n-first)*shard>=next.need&&wk-(up||0)>=next.wait&&next.pass(now)){
      up=wk;
      if(next.kind==='core')core=next.to;else common=next.to;
    }
  }
  if(now.clears[2]===8)common=Math.max(common,1);
  if(core===h.core&&common===(h.common||0))return kit;
  return {...kit,path:{...h,core,common,...(up?{up}:{})}};
}
// 世界居民自己打的和跟玩家打的算同一份履历，两边取多的那份。每周补缺、连续未提升仍各记各的。
function khCrewCareer(p,path){
  let own=khEco.get('market')?.career?.(p);
  if(!own)return path;
  own=khCrewOpen(own);
  const out={...khCrewOpen(path||{})};
  let more=false;
  for(const k of ['n','runs','best','core','common','up','normal','heroic']){
    const a=out[k]||0,b=own[k]||0,v=k==='normal'||k==='heroic'?a|b:Math.max(a,b);
    if(v!==a){out[k]=v;more=true}
  }
  return more?out:path;
}

// 套装效果按同阶独立计数，普通与英雄可拼。分装时和单件面板加在一起比，不重复叠进实战面板。
const khCrewBonus=(counts,key)=>khSuitWorth(key,counts)/100;
// 每个部位保存各阶最佳件和一件散装。只收已经得到的装备，旧日志不作为库存。
function khCrewKeep(p,kit,eq,id){
  const who={cls:p.c,lv:LV_CAP,eq}, pool=new Map();
  for(const k of [...Object.values(kit.eq),...(kit.reserve||[]),id]){
    const it=ITEM[k],slot=it?.slot;
    if(!KH_CREW_PIECES.includes(slot)||it.q===4||!khCanSlot(who,it,slot))continue;
    const tier=it.setTier||0,key=slot+tier,live=ITEM[eq[slot]];
    if((live?.setTier||0)===tier)continue;
    if(!pool.has(key)||itemScore(it,who)>itemScore(pool.get(key),who))pool.set(key,it);
  }
  return Array.from(pool.values(),it=>it.id);
}
// 身上的和备用的一起配，算法和玩家的「换上更好的」是同一个 khSuitBest。
// 仅在配装、查看、换装时计算，不进战斗帧。无备装时直接沿用当前穿戴。
function khCrewDress(p,kit,role,ti,extra){
  const eq=kit.eq;
  if(!(kit.reserve?.length||extra))return eq;
  ti=khGuildSpecIndex(p,role,{tree:ti});
  role=role||TREE[p.c][ti].role||'dps';
  const who={cls:p.c,lv:LV_CAP,eq,role,tree:ti,flags:{khBranch:ti+1}};
  const other=[...(kit.reserve||[]),extra].map(id=>ITEM[id]).filter(Boolean);
  const rows=KH_CREW_PIECES.map(s=>{
    const live=ITEM[eq[s]],row=[live];
    if(live?.q!==4)for(const it of other)if(it.slot===s&&it.id!==live?.id&&khCanSlot(who,it,s))row.push(it);
    return row.map(it=>({id:it?.id,v:it?itemScore(it,who):0,t:it?.setTier||0}))
  });
  const out={...eq};
  khSuitBest(p.c+ti,rows).pick.forEach((x,i)=>{if(x.id)out[KH_CREW_PIECES[i]]=x.id});
  return out;
}
// 所有活动复用同一奖励口。秘境由整本结算调用，自主训练不能累积或消耗跟队保底。
// passed 是当前箱中尚未掷点的物品；补缺避免影响已产生的正常掉落。
function khCrewAdvance(p,kit,{layer,timed,improved,solo,boss,heroic,t=socNow(),role,ti,passed=[]}){
  const h={...khCrewOpen(kit.path||{})},k={...kit,path:h},rule=KH_LOOT_RULE[boss];
  if(layer||rule?.kind==='partyEnd'&&DUNGEON[rule.place]?.lv===LV_CAP){
    h.runs=Math.min(999999,(h.runs||0)+1);h.n+=3;
    if(layer){
      if(timed)h.best=Math.max(h.best||0,layer);
      if(!solo)h.dry=improved?0:Math.min(3,(h.dry||0)+1);
    }
    return khCrewPromote(p,k,t);
  }
  const tier=KH_CREW_RAIDS.indexOf(rule?.place);
  if(tier<0)return kit;
  const order=socBosses(rule.place),index=order.indexOf(boss);
  if(index<0)return kit;
  const bit=1<<(8*tier+index),wk=weekKey(t),field=heroic?'heroic':'normal';
  h[field]=(h[field]||0)|bit;h.n++;
  if(khWeekChanged(h.wk,wk)){h.wk=wk;h.kills=0;h.gifts=0}
  h.kills|=bit;
  const mask=h.kills>>8*tier&255;
  if(khCrewCount(mask)>=4&&!(h.gifts&1<<tier)){
    // 仅补普通件。尾王未击杀不会给胸甲，已获英雄同款的部位跳过。
    const options=[];
    for(let i=0;i<order.length;i++)if(mask&1<<i){
      const id=khSetDrop(order[i],p.c),it=ITEM[id];
      if(!it||passed.includes(id)||passed.includes(khHeroItemId(id))||khKitKnown(p,k,khHeroItemId(id)))continue;
      const v=khBotImprovement({p,lv:LV_CAP,kit:k},it,role,ti);
      if(v)options.push({v,id,source:order[i]});
    }
    options.sort((a,b)=>b.v.gain-a.v.gain);
    if(options.length){
      h.gifts|=1<<tier;
      const {v,id,source}=options[0];
      return khCrewPromote(p,khNextKit(p,k,v.eq,{id,slot:v.slot,old:v.old,boss:source,t,by:'pity'}),t);
    }
  }
  return khCrewPromote(p,k,t);
}
function khCrewCredit(ch,g,boss,heroic=false,t=socNow(),rolls=[]){
  const rule=KH_LOOT_RULE[boss];
  if(!rule||g.ks||!DROP_N[boss]&&(rule.kind!=='partyEnd'||DUNGEON[rule.place]?.lv!==LV_CAP))return;
  const passed=rolls.map(r=>r.id);
  for(const [i,u] of g.party.entries()){
    if(u.kind!=='bot'||u.lv!==LV_CAP||rolls[0]?.rolls?.[i]?.khLocked)continue;
    const profile=khBotProfile(ch,u.soc,u.name,u.cls,u.race,u.lv,u.gear?.guildBase?.eq||heroEq(u));
    if(!profile||profile.lv!==LV_CAP)continue;
    const {p,key,kit,lv}=profile,role=roleOf(u),ti=khGuildSpecIndex(p,role,u);
    const next=khCrewAdvance(p,kit,{boss,heroic,t,role,ti,passed});
    if(key)(ch.khCrewGear||={})[key]={...next,lv};
    else p.kit=socInMyGuilds(p.i)?next:{...next,lv};
    const before=khCrewProgress(kit),after=khCrewProgress(next);
    if(next.log!==kit.log||before.core!==after.core||before.common!==after.common)khGuildBind(u);
  }
}
