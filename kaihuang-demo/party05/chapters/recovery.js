// 只处理当前已校验角色，按原任务的完成标志幂等补发。第一章的在进南境时补发，见 south/posts.js 的 southSettle。
function khMakeGood(ch){
  const note=[];
  let n=0,items=0;
  for(const [id,[lv,k]] of Object.entries(khPastTasks)){
    if(ch.khPastDue?.[id]!==1||ch.qd[id])continue;
    const r=khPastGifts[id],it=r.bw?r.bw+CLS[ch.cls].wt:r.trk||(r.slot?greenFor(ch.cls,r.slot,r.t):'');
    if(it&&!Object.hasOwn(ITEM,it))continue;
    const share=({talk:.10,boss:.40,elite:.30,reach:.20,relic:.20})[k]||.19;
    const xp=r.xp||0;
    gainXp(ch,ch.khPastOriginal?.[id]?xp:Math.min(xp,Math.round(xpNeed(lv)*share/50)*50));
    ch.gold+=r.gold||0;
    if(r.pot)ch.pot=Math.min(POT_MAX,ch.pot+r.pot);
    if(it){khStashPut(ch,{id:it});khRemember(ch,it,{source:'旧任务补给'});items++}
    ch.qd[id]=1;delete ch.khPastDue[id];if(ch.khPastOriginal)delete ch.khPastOriginal[id];n++;
  }
  if(ch.khPastDue&&!Object.keys(ch.khPastDue).length)delete ch.khPastDue;
  if(n)note.push('补发旧任务 '+n+' 项');
  if(items||ch.khRestored)note.push((items+(ch.khRestored||0))+' 件装备已放入待领取');
  delete ch.khRestored;
  const q=ch.qlV1,r=ch.ridgeV1;
  const trail=ch.khTrail||(ch.khTrail={});
  if(ch.southV1?.story?.visits?.waste)trail.wastes=1;
  if(q&&(q.main>0||q.part>0||Object.values(q.visits||{}).some(Boolean)))trail.marsh=1;
  if(r?.last?.s?.id)trail.youshan=1;
  if(r?.last?.g?.id)trail.zhuolu=1;
  if(khMountClaimable(ch,'deer')&&khMountGrant(ch,'deer',{source:'山泽行迹 · 四野尽览'}))note.push('获得灵角鹿');
  if(note.length)ch.khReturnNote=note.join('，');
}
function khQuestStore(ch,id,source){
  const result=addItem2(ch,id,{source,hold:true});
  if(result==='full'){
    khStashPut(ch,{id});khRemember(ch,id,{source});
    toast('背包已满，'+ITEM[id].n+'已放入待领取')
  }
  return result
}
// 交任务给的装备：比身上的好就直接穿上。方案里收着的、要成套换的不动，背包满了也不替他卖东西。
// 返回 worn 穿上了、bag 在背包、full 在待领取
function khQuestWear(ch,id,source){
  const put=khQuestStore(ch,id,source),at=ch.bag.lastIndexOf(id);
  return put==='bag'&&khSingleUp(ch,id,at)&&!khFitProtected(ch,ch.eq[khEquipSlot(ch,ITEM[id])])&&equip(ch,at)?'worn':put
}
