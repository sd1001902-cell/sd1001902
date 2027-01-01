// 只看当前角色。首获倾斜只改变职业分布，团队仍然掷点。
function khPersonalLegends(ch,info,kind){
  const own=info.legends.find(x=>ITEM[x.id].setCls===ch.cls);
  if(!own)return;
  const first=!Object.keys(ch.khFinds||{}).concat(ch.bag||[],[ch.eq?.weapon],(ch.khStash||[]).map(a=>a.id))
    .some(id=>ITEM[id]?.legend&&ITEM[id].setCls===ch.cls);
  if(kind==='raidEnd'&&ch.khLegPity>=40){
    info.legend=1;info.forced=true;
    for(const x of info.legends)x.p=+(x===own);
  }else if(first&&info.legends.length>1){
    info.bias=true;
    for(const x of info.legends)x.p=info.legend*(x===own?.6:.4/(info.legends.length-1));
  }
}
function khBaseBag(ch){return [72,96].includes(ch?.khBagCap)?ch.khBagCap:BAG_MAX}
function khBagCap(ch){
  const tier=ch?.khEco?.gather?.work?.bag;
  return khBaseBag(ch)+([1,2,3,4].includes(tier)?tier*2:0)
}
function khSpareScore(ch,piece,it){
  return itemScore(piece?.id===it.id?khGearPieceView(ch,piece):it,ch);
}
function khSafeSpare(ch,id,piece){
  const it=ITEM[id];
  if(!it||it.q>3||it.khOrange||it.legend||it.khRare||it.setTier||it.effect||it.legacyWeave||khFitProtected(ch,id)||khWished(ch,id))return false;
  if(!canUse(ch.cls,it))return true;
  if(!mayEquip(ch,it))return false;
  const slot=khEquipSlot(ch,it),old=ITEM[ch.eq[slot]];
  return !!old&&khSpareScore(ch,ch.khGear?.eq[slot],old)>=khSpareScore(ch,piece,it);
}
// 别的职业专用的普通紫装：套装，和同名的戒指、饰品、武器。稀有、传说、心愿和收进方案的不算
function khOtherSuit(ch,id){
  const it=ITEM[id];
  return !!(it?.setTier||it?.legacyWeave)&&it.q===3&&!canUse(ch.cls,it)&&!it.legend&&!it.khRare&&!khFitProtected(ch,id)&&!khWished(ch,id);
}
// 自己职业用旧了的专用紫装：身上那一格的更好，或者包里还有一件一样的
function khOldSuit(ch,id,piece){
  const it=ITEM[id],slot=it&&khEquipSlot(ch,it),on=slot&&ITEM[ch.eq[slot]];
  if(!(it?.setTier||it?.legacyWeave)||it.q!==3||!mayEquip(ch,it)||it.legend||it.khRare||khFitProtected(ch,id)||khWished(ch,id)||isUp(ch,id))return false;
  const weaker=!!on&&khSpareScore(ch,ch.khGear?.eq[slot],on)>=khSpareScore(ch,piece,it);
  if(on?.id===id||!it.setTier)return weaker;
  return on?.setTier>=it.setTier||ch.bag.indexOf(id)!==ch.bag.lastIndexOf(id);
}
function khMayPass(ch,row){
  return !row.decided&&!row.wing&&!row.mount&&!row.teamMount&&(khSafeSpare(ch,row.id)||khOtherSuit(ch,row.id));
}
// 职业不符的掷点时自动贪婪，不用问。套装有队友想要就留给玩家决定，没人要才自动
function khMayGreed(ch,row){
  const it=ITEM[row.id];
  return !!it&&!row.personal&&!row.wing&&!canUse(ch.cls,it)&&(khSafeSpare(ch,row.id)||khOtherSuit(ch,row.id))&&
    (!it.setTier||row.rolls.every(x=>x.me||x.choice==='pass'));
}
function khSalvageValue(id){return clamp(Math.floor((ITEM[id].il-30)/6)+1,1,5)}
const khScrapable=(ch,id,piece)=>ITEM[id]?.q===3&&!piece?.pending&&(khSafeSpare(ch,id,piece)||khOtherSuit(ch,id)||khOldSuit(ch,id,piece));
// 自用旧套装、可交易或已损坏的装备列出来但默认不勾。格号和单件编号一并核对，防止确认时误拆同款。
function khSpareRows(ch){
  return khGearEnsure(ch).bag.flatMap((p,i)=>{
    const {id,uid}=p;
    if(!khScrapable(ch,id,p))return [];
    const manual=!p.bound||!p.dur||khOldSuit(ch,id,p);
    return [{id,uid,i,value:khSalvageValue(id),...(manual?{own:1}:{})}];
  });
}
function khSalvage(ch,rows,sell){
  const gear=khGearEnsure(ch);
  if(!rows.length||new Set(rows.map(x=>x.i)).size!==rows.length||
    !rows.every(x=>Number.isInteger(x.i)&&ch.bag[x.i]===x.id&&gear.bag[x.i]?.uid===x.uid&&khScrapable(ch,x.id,gear.bag[x.i])))return false;
  for(const row of [...rows].sort((a,b)=>b.i-a.i))khGearRemoveAt(ch,row.i);
  if(sell)ch.gold+=rows.reduce((s,x)=>s+ITEM[x.id].price,0);
  else ch.khEssence=(ch.khEssence||0)+rows.reduce((s,x)=>s+khSalvageValue(x.id),0);
  return true;
}
function khForge(ch,id){
  const it=ITEM[id],cost=it?.setTier*30+30;
  if(!it||it.heroic||it.setCls!==ch.cls||!KH_TIERS.includes(it.setTier)||!mayEquip(ch,it)||
    (ch.khEssence||0)<cost||ch.bag.length>=khBagCap(ch)||it.id!==khSetDrop(it.from,ch.cls))return false;
  if(addItem2(ch,id,{source:'山海精粹兑换'})!=='bag')return false;
  ch.khEssence-=cost;return true;
}
// 晨星碎片的另一个去处：把已有的普通 T3 升成英雄同款，每周一件，要先打倒过掉它的英雄首领。
const KH_HERO_UP_COST=12;
function khHeroCopies(ch,id){
  const gear=khGearEnsure(ch),rows=[];
  for(const s of SLOTS)if(ch.eq[s]===id)rows.push({p:gear.eq[s],s});
  for(const [i,p] of gear.bag.entries())if(p.id===id)rows.push({p,i});
  return rows;
}
function khWorkPieceText(p,ch=CH){
  return khGearBindFor(ch,p)+(khGearDual(ITEM[p.id])?' · 绿字 '+p.roll.join('% / ')+'%':'')+(p.dur?'':' · 已损坏');
}
// 不能升的原因，能升返回空
function khHeroUpWhy(ch,id,uid){
  const it=ITEM[id],next=khHeroItemId(id);
  if(it?.setTier!==3||next===id||!mayEquip(ch,it))return '不能升';
  if(khOrangeHold(ch,next))return '已有英雄款';
  if(!hasItem(ch,id))return '还没有普通款';
  const copy=khHeroCopies(ch,id).find(x=>!uid||x.p.uid===uid);
  if(!copy)return '该装备已不在身上或背包';
  if(copy.p.pending)return '请先确认洗练结果';
  if(!ch.khHeroBook?.[it.from]?.wins&&!ch.khHeroWeek?.done?.includes(it.from))return '先打倒英雄'+it.source;
  if(ch.khHeroUpWk&&!khWeekChanged(ch.khHeroUpWk,weekKey(Date.now())))return '本周已升过一件';
  const lack=KH_HERO_UP_COST-(ch.khShards||0);
  return lack>0?'还差 '+lack+' 枚碎片':'';
}
// 只替换指定实物的模板，保留单件编号、绑定、耐久与洗练结果。旧调用优先取已穿的那件。
function khHeroUp(ch,id,uid){
  if(khHeroUpWhy(ch,id,uid))return false;
  const next=khHeroItemId(id),draft=khGearDraft(ch),{s,i,p}=khHeroCopies(draft,id).find(x=>!uid||x.p.uid===uid);
  p.id=next;
  if(s)draft.eq[s]=next;else draft.bag[i]=next;
  khGearAdopt(ch,draft);
  if(ch.khFits)ch.khFits=ch.khFits.map(fit=>{
    if(!fit?.eq)return fit;
    const eq={...fit.eq};
    for(const key of SLOTS)if(eq[key]===id&&(!khFitUid(fit,key)||khFitUid(fit,key)===p.uid))eq[key]=next;
    return {...fit,eq};
  });
  ch.khShards-=KH_HERO_UP_COST;ch.khHeroUpWk=weekKey(Date.now());
  khRemember(ch,next,{source:'晨星碎片 · 普通 T3 升英雄'});
  return true;
}
function khUtility(ch,kind,arg){
  if(kind==='dawn'&&!ch.khDawn&&ch.gold>=30000){ch.khDawn=1;ch.gold-=30000;return true}
  if(kind==='bag'&&khBagCap(ch)===arg&&khBaseBag(ch)<96){
    const cost=khBaseBag(ch)===48?20000:80000;if(ch.gold<cost)return false;
    ch.gold-=cost;ch.khBagCap=khBaseBag(ch)+24;return true;
  }
  if(kind==='stone'&&ksOpen(ch)&&ch.keystone?.dg===arg&&ch.gold>=5000&&!(typeof G!=='undefined'&&G&&khTownBusy(G))){
    const list=KS_DG.filter(d=>d!==arg);
    ch.keystone={...ch.keystone,dg:list[Math.floor(MRND()*list.length)]};ch.gold-=5000;return true;
  }
  return false;
}
// 操作保留原角色对象。背包采用写时复制，写盘失败可恢复首获、金额和镇石。
function khShopWrite(ch,fn){
  if(ch!==CH||khGearLocked(ch))return false;
  const keys=['gold','khEssence','khShards','khDawn','khBagCap','khHeroUpWk','bag','eq','khGear','khFits','khFinds','khWish','keystone'];
  const old=new Map(keys.filter(k=>Object.hasOwn(ch,k)).map(k=>[k,ch[k]]));
  khGearAdopt(ch,khGearDraft(ch));
  if(ch.khFinds)ch.khFinds={...ch.khFinds};
  if(ch.khWish)ch.khWish=ch.khWish.slice();
  let ok=false;
  try{ok=!!(fn()&&saveGame());return ok}
  finally{if(!ok)for(const k of keys){if(old.has(k))ch[k]=old.get(k);else delete ch[k]}}
}
/* @include gear/city-workshop.js */
