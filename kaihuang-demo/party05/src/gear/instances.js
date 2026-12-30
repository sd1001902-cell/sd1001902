// 模板数组仍给旧接口使用。实物按装备槽和背包格一一对应，穿脱时移动同一件。
// 实物编号不参与掉落、保底或战斗随机序列。无 randomUUID 的离线浏览器使用本次会话流水。
let khPieceSeq=0;
function khGearUid(ch){
  if(typeof crypto!=='undefined'&&typeof crypto.randomUUID==='function')return 'g-'+crypto.randomUUID();
  return 'g-'+Date.now().toString(36)+'-'+(++khPieceSeq).toString(36)+'-'+String(ch?.id||'bot').replace(/[^a-z0-9_-]/gi,'').slice(0,32)
}
function khGearTransferable(it){
  return !!it&&!it.setTier&&!it.khOrange&&!it.legend&&!it.heroic&&!khSealed(it)
}
function khGearCreate(ch,id,info={}){
  const it=Object.hasOwn(ITEM,id)&&ITEM[id];if(!it)return null;
  const source=info?.gearSource||'reward';
  const free=(source==='wild'&&info.tradeable!==false||source==='craft'&&info.tradeable===true)&&khGearTransferable(it);
  return {uid:khGearUid(ch),id,q:it.q,source,bound:!free,...(free?{template:id}:{}),dur:100,wearMs:0,
    roll:source!=='legacy'&&khGearDual(it)?khGearRoll():[90,90]}
}
function khGearMatches(ch,d){
  return d?.v===1&&d.eq&&Array.isArray(d.bag)&&d.bag.length===(ch.bag?.length||0)&&
    SLOTS.every(s=>(d.eq[s]?.id||'')===(ch.eq?.[s]||''))&&d.bag.every((p,i)=>p?.id===ch.bag[i])
}
function khGearEnsure(ch){
  const prev=ch.khGear;
  if(khGearMatches(ch,prev))return prev;
  // 旧角色、兑换配装和只写模板的历史入口。先匹配原槽和原格，再保留其余同款实物；
  // 从来没有来源凭据的装备按已绑定、原值 90% 迁入，不能靠读档获得交易资格。
  const d={v:1,eq:{},bag:[]},oldEq=prev?.eq||{},oldBag=prev?.bag||[],used=new Set();
  const carry=(p,id,worn)=>{
    if(!p||!id||p.id!==id||used.has(p.uid))return;
    used.add(p.uid);return worn&&!p.bound?{...p,bound:true}:p
  };
  const slots=SLOTS.filter(s=>ch.eq?.[s]);
  for(const s of slots)d.eq[s]=carry(oldEq[s],ch.eq[s],true);
  d.bag=(ch.bag||[]).map((id,i)=>carry(oldBag[i],id,false));
  const rest=[...Object.values(oldEq),...oldBag].filter(p=>p&&!used.has(p.uid));
  const get=(id,worn)=>carry(rest.find(p=>p.id===id&&!used.has(p.uid)),id,worn)||khGearCreate(ch,id,{gearSource:'legacy'});
  for(const s of slots)if(!d.eq[s])d.eq[s]=get(ch.eq[s],true);
  for(let i=0;i<d.bag.length;i++)if(!d.bag[i])d.bag[i]=get(ch.bag[i],false);
  ch.khGear=d;
  return d
}
function khGearFind(ch,uid){
  if(!ch||!uid)return null;
  const d=khGearEnsure(ch);
  return d.bag.find(p=>p.uid===uid)||Object.values(d.eq).find(p=>p.uid===uid)||null
}
function khGearDraft(ch){
  const draft={...ch,eq:{...ch.eq},bag:ch.bag.slice()};
  if(ch.khGear)draft.khGear=JSON.parse(JSON.stringify(ch.khGear));
  khGearEnsure(draft);
  return draft
}
function khGearAdopt(ch,draft){
  ch.eq=draft.eq;ch.bag=draft.bag;ch.khGear=khGearEnsure(draft)
}
function khGearRemoveAt(ch,bi){
  if(!Number.isInteger(bi)||bi<0||bi>=ch.bag.length)return null;
  const d=khGearEnsure(ch);
  if(d.bag[bi].pending)return null;
  ch.bag.splice(bi,1);
  return d.bag.splice(bi,1)[0]
}
function khGearSwap(ch,bi,slot){
  if(!khCanSlot(ch,ITEM[ch.bag[bi]],slot))return false;
  const d=khGearEnsure(ch),p=d.bag[bi],old=d.eq[slot];
  if(!p||p.pending||old?.pending)return false;
  ch.eq[slot]=p.id;d.eq[slot]={...p,bound:true};
  if(old){ch.bag[bi]=old.id;d.bag[bi]=old}
  else {ch.bag.splice(bi,1);d.bag.splice(bi,1)}
  return true
}
// 试穿、天赋预览及模拟单位可只提供模板。它们不得反写角色的实例账。
function khWornItem(ch,slot){
  const id=ch.eq?.[slot],p=ch.khGear?.eq?.[slot];
  return id&&p?.id===id?khGearPieceView(ch,p):khGearView(ITEM[id],ch)
}
function khBagItem(ch,bi){
  const id=ch.bag?.[bi],p=ch.khGear?.bag?.[bi];
  return id&&p?.id===id?khGearPieceView(ch,p):khGearView(ITEM[id],ch)
}
