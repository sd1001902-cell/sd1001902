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
function khWorkPieceText(p){
  return (p.bound?'已绑定':'未绑定')+(khGearDual(ITEM[p.id])?' · 绿字 '+p.roll.join('% / ')+'%':'')+(p.dur?'':' · 已损坏');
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
function khWorkshop(tab='tidy',tier=1){
  const ch=CH,cap=khBagCap(ch),ess=ch.khEssence||0;
  if(khGearLocked(ch))return khFitNotice('脱战后再整理装备。');
  const gear=khGearEnsure(ch),rows=tab==='tidy'?khSpareRows(ch):[],upgrades=[],back=()=>khWorkshop(tab,tier);
  const go=(msg,fn,ok)=>{
    let pending=true;
    popup('确认操作','<div class="note">'+msg+'</div>',[{t:'取消',fn:back},{t:'确认',big:true,fn:()=>{
      if(!pending||CH!==ch)return;pending=false;
      if(!khShopWrite(ch,fn))return khFitNotice('未完成。请检查金币、精粹、背包和本机存储空间。',back);
      ITEM_SEL=null;back();toast(typeof ok==='function'?ok():ok);
    }}]);
  };
  const btn=(k,v,dis=false,on=false)=>'<button class="btn sm" style="margin:3px;min-height:32px;'+(on?'color:#ffe2a0;border-color:#dda854':'')+'" data-forge="'+k+'"'+(dis?' disabled':'')+'>'+v+'</button>';
  const h='<div class="khWork"><div class="row" style="gap:2px">'+[['tidy','整理紫装'],['reforge','洗练'],['set','兑换套装'],['hero','升英雄'],['buy','扩容与其他']].map(([k,v])=>btn(k,v,false,k===tab)).join('')+'</div>'+
    '<div class="note" style="padding:5px">'+(tab==='hero'?'晨星碎片 '+(ch.khShards||0):'山海精粹 '+ess)+'　金币 '+num(ch.gold)+'　背包 '+ch.bag.length+'/'+cap+'</div>';
  let body='',actions=[{t:'返回背包',fn:khFitBack}];
  if(ch.khEco?.gather?.work)actions.push({t:'随身制品',fn:()=>{
    if(ch===CH)khEco.get('craft').open(back,{bag:true})
  }});
  if(tab==='tidy'){
    body='<div class="dim">自用旧套装、未绑定或损坏的紫装默认不勾。换装方案、心愿和待确认洗练的装备不列入。</div>'+
      rows.map(x=>'<label style="display:flex;align-items:center;gap:8px;min-height:42px;border-bottom:1px solid #453b31"><input type="checkbox" style="width:18px;height:18px" data-scrap="'+x.i+'"'+(x.own?'':' checked')+'><span>'+itName(x.id)+' · '+ITEM[x.id].il+' 级<br><small class="dim">背包 '+(x.i+1)+' · '+khWorkPieceText(gear.bag[x.i])+'</small></span><span style="margin-left:auto">'+x.value+' 精粹 / '+ITEM[x.id].price+' 金</span></label>').join('');
    if(!rows.length)body+='<div class="note">没有可以批量处理的紫装。</div>';
    else for(const sell of [true,false])actions.push({t:sell?'批量出售':'分解',big:!sell,fn:()=>{
      const selected=new Set(Array.from($$('#pbody [data-scrap]')).filter(b=>b.checked).map(b=>+b.dataset.scrap));
      const parts=rows.filter(x=>selected.has(x.i));if(!parts.length)return toast('先选择装备');
      const gain=parts.reduce((s,x)=>s+(sell?ITEM[x.id].price:x.value),0)+(sell?' 金币':' 山海精粹');
      go((sell?'出售':'分解')+'已选的 '+parts.length+' 件装备，获得 '+gain+'？操作后无法找回。',()=>khSalvage(ch,parts,sell),'获得 '+gain);
    }});
  }else if(tab==='set'){
    body='<div class="row">'+KH_TIERS.map(t=>btn('tier'+t,'T'+t+' · '+(t*30+30)+' 精粹',false,t===tier)).join('')+'</div><div class="note">40 级可换本职业普通套装，自选部位。</div>'+
      KH_WEAVE_PARTS.filter(Boolean).map(s=>{
        const id='set'+tier+'_'+ch.cls+'_'+s;
        return btn(id,SLOT_N[s]+' · '+ITEM[id].n+(hasItem(ch,id)?'（已有）':''),!mayEquip(ch,ITEM[id])||ess<tier*30+30||ch.bag.length>=cap);
      }).join('');
  }else if(tab==='hero'){
    body='<div class="note">普通 T3 花 '+KH_HERO_UP_COST+' 枚晨星碎片升成英雄款，每周一件。保留该件的绿字品质、绑定和耐久。</div>'+
      KH_WEAVE_PARTS.filter(Boolean).map(s=>{
        const id='set3_'+ch.cls+'_'+s,copies=khHeroCopies(ch,id),name=SLOT_N[s]+' · '+ITEM[id].n;
        if(!copies.length)return btn('none',name+'（'+khHeroUpWhy(ch,id)+'）',true);
        return copies.map(({p,i})=>{
          const why=khHeroUpWhy(ch,id,p.uid),label=(i===undefined?'已穿戴':'背包 '+(i+1))+' · '+khWorkPieceText(p);
          const index=upgrades.push({id,uid:p.uid,label})-1;
          return btn('up '+index,name+(why?'（'+why+'）':'')+'<br><small>'+label+'</small>',!!why);
        }).join('');
      }).join('');
  }else{
    const base=khBaseBag(ch),price=base===48?20000:80000;
    body=btn('bag',base>=96?'背包已满级':'扩到 '+(cap+24)+' 格 · '+num(price)+' 金',base>=96||ch.gold<price)+
      btn('dawn',ch.khDawn?'已解锁曙金染色':'曙金染色 · 30,000 金',ch.khDawn||ch.gold<30000)+
      btn('stone','镇石随机换本 · 5,000 金',khTownBusy(G)||!ch.keystone||ch.gold<5000)+
      '<div class="note">染色在角色的幻化页使用。回城后可将镇石换到另一个随机秘境，层数不变。'+(ch.keystone?'当前 '+esc(ksDgN(ch.keystone.dg))+' +'+ch.keystone.lv:'')+'</div>';
  }
  popup('行囊整理',h+'<div class="scroll" style="max-height:min(158px,38vh);touch-action:pan-x pan-y">'+body+'</div></div>',actions);
  for(const b of $$('#pbody [data-forge]'))b.onclick=()=>{
    const k=b.dataset.forge;
    if(b.disabled||CH!==ch)return;
    if(k==='reforge')return khReforgeOpen(ch,null,back);
    if(['tidy','set','hero','buy'].includes(k))return khWorkshop(k,tier);
    if(k.startsWith('tier'))return khWorkshop('set',+k.slice(4));
    if(k==='bag')go('花费 '+(khBaseBag(ch)===48?'20,000':'80,000')+' 金扩到 '+(cap+24)+' 格？',()=>khUtility(ch,'bag',cap),'背包已扩容');
    else if(k==='dawn')go('花费 30,000 金解锁曙金染色？',()=>khUtility(ch,k),'已解锁曙金');
    else if(k==='stone'){
      const id=ch.keystone.dg;
      go('花费 5,000 金，把 '+esc(ksDgN(id))+' 镇石换到其他随机秘境？',()=>khUtility(ch,k,id),()=> '已换成 '+ksDgN(ch.keystone.dg));
    }else if(k.startsWith('up ')){
      const {id,uid,label}=upgrades[+k.slice(3)],next=ITEM[khHeroItemId(id)];
      go('花费 '+KH_HERO_UP_COST+' 枚晨星碎片，把 '+itName(id)+' 升成 '+itName(next.id)+'？<br>'+label+'<br>装等 '+ITEM[id].il+' → '+next.il+'。',()=>khHeroUp(ch,id,uid),
        ()=>{khChime('relic',4);if(G)syncHero();return '已升成 '+next.n});
    }else if(ITEM[k])go('花费 '+(tier*30+30)+' 山海精粹兑换 '+itName(k)+'？',()=>khForge(ch,k),'已收入背包');
  };
}
