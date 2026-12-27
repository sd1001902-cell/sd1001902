/* 地图掉落只读预览。按当前队伍复用山海志，不开箱、不触发周进度刷新。 */
function khMapLootHtml(g,id){
  const ch=CH, k=g?.ks, raid=!!DROP_N[id], heroic=raid&&!!g?.heroic;
  if(!ch||!KH_LOOT_RULE[id])return '<div class="dim">暂无掉落记录</div>';
  const week=heroic?ch.khHeroWeek:ch.raid;
  const locked=raid&&week&&!khWeekChanged(week.wk,weekKey(Date.now()))&&week.done?.includes(id);
  const paid=locked||g.khCredited?.[id]||k?.khOr?.[id];
  const notes=[], personal=[];
  if(paid)notes.push(locked?'本周已结算，仅供预览':'本次已结算，仅供预览');
  if(khOrangeEligible(ch,id,!!k)){
    const item=khOrangePick(ch), p=ch.khOrPity>=KH_ORANGE_PITY?1:KH_ORANGE_RATE;
    if(item)personal.push({id:item,p,kind:'orange'});
    else notes.push('核心橙装已集齐，改掉晨星碎片 ×'+KH_ORANGE_SHARDS+'（'+khJournalRate({p})+'）');
  }
  if(KH_SHARDS[id])notes.push('本难度周首杀 · 晨星碎片 ×'+KH_SHARDS[id]);
  if(KH_KUN_BOSSES.includes(id)&&!khMountOwned(ch,'jukun')&&(ch.khKunScales||0)<KH_KUN_COST)
    notes.push('周首杀 · 巨鲲碎片 ×1'+(id==='tq_kunpeng'&&(ch.khKunScales||0)+1<KH_KUN_COST?'，挑战额外 +1':''));
  const mine=r=>!!khCatalogMount(r.id)||canUse(ch.cls,ITEM[r.id]);
  function card(r){
    const it=khCatalogItem(r.id), m=khCatalogMount(r.id);
    const view=mine(r)?ch:{...ch,cls:it.setCls||CLS_LIST.find(c=>canUse(c,it))||ch.cls,tal:{}};
    const icon=cvs((m?'data-kml-ride':'data-it')+'="'+esc(r.id)+'"',32);
    const slot=({ring:'戒指',trinket:'饰品'})[it.slot]||SLOT_N[it.slot];
    const type=m?(m.team&&r.p!==1?'全团掷点':'个人')+'坐骑':
      [it.khOrange?'个人橙装':it.setTier?'T'+it.setTier+' '+clsN(it.setCls,ch.fac):it.khRare?'稀有':'',slot,'装等 '+it.il].filter(Boolean).join(' · ');
    const label=khHeldState(ch,r.id)||(!m&&mine(r)&&!mayEquip(ch,it)?(it.minLv||it.lv)+' 级可穿':'');
    const detail=m?esc(m.d):khGearInfo(view,it,{allSet:true,brief:true});
    return '<details class="kml-card"><summary>'+icon+'<span><b class="q'+it.q+'">'+esc(khLegendView(it,ch).n)+'</b>'+
      '<small>'+esc(type)+(label?' · '+esc(label):'')+'</small></span><strong>'+khJournalRate(r)+'</strong></summary>'+
      '<div class="kml-info">'+detail+'</div></details>';
  }
  const grid=rows=>rows.length?'<div class="kml-grid">'+rows.map(card).join('')+'</div>':'';
  const heading=(title,hint)=>'<div class="kml-title"><b>'+title+'</b><span>'+hint+'</span></div>';
  let content;
  if(k){
    // ksApply 从全本职业池等概率抽取一件，单个首领只判定核心橙装。
    const over=k.res?!k.res.inTime:ksTime(g)>k.limit, L=ksLootLv(k.lv,over);
    const pool=(KS_BASE[k.dg]||[]).filter(base=>canUse(ch.cls,ITEM[base]));
    const hint=over?'已超时，装等 '+ksIl(L):'限时装等 '+ksIl(L)+' · 超时装等 '+ksIl(ksLootLv(k.lv,true));
    if(!over){
      const last=ch.khOrWeek,wk=Math.max(weekKey(Date.now()),ch.keystone?.wk||0,ch.ksWeekBest?.wk||0);
      const got=last&&!khWeekChanged(last.wk,wk)?last.n:0;
      const first=(k.lv>=10?2:k.lv>=8?1:0)-got;
      if(first>0)notes.push('本周限时首通可得晨星碎片 ×'+first);
      if(k.lv>=12)notes.push('限时额外碎片 ×1（'+(k.lv>KS_LOOT_TOP?'必得':'8%')+'）');
      if(k.lv===KS_TOP&&!ch.ksCrown)notes.push('首次限时称号「'+KS_CROWN+'」');
    }
    content=heading('首领个人掉落','镇石装备在通关时统一发放')+grid(personal)+
      heading('全本通关 · 随机 1 件',hint)+grid(pool.map(base=>({id:ksItemId(base,L),p:1/pool.length})));
  }else{
    const {rows}=khJournalLoot(ch,{boss:id,place:{field:false}},g.party,heroic);
    const rank={sets:0,legends:1,rares:2,mounts:3,base:4};
    rows.sort((a,b)=>rank[a.kind]-rank[b.kind]);
    const other=rows.filter(r=>!mine(r)), own=rows.filter(mine);
    content=heading(raid?(heroic?'英雄团本':'普通团本'):'五人副本','显示出现率，团队装备需掷点 · 点开看属性')+
      grid([...own.filter(r=>r.kind!=='base'),...personal,...own.filter(r=>r.kind==='base')])+
      (other.length?'<details class="kml-more"><summary>其他职业装备 · '+other.length+' 件</summary>'+grid(other)+'</details>':'');
  }
  return '<div class="kml-wrap">'+(notes.length?'<div class="kml-note">'+notes.join('　')+'</div>':'')+content+'</div>';
}
function khMapLootPaint(root){
  const wrap=root.querySelector('.kml-wrap');
  if(!wrap)return;
  paintIcons(wrap);
  for(const cv of wrap.querySelectorAll('canvas[data-kml-ride]'))
    khMountPortrait(cv.getContext('2d'),cv.dataset.kmlRide,cv.width*.5,cv.height*.5,cv.width*.92,1);
}
