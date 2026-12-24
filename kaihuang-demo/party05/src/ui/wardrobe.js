/* 角色衣架、背包、试穿和三套换装方案。只在打开面板或玩家主动选择时读取装备和重画图标。 */
function khGearInfo(ch,it,opt={}) {
  if(!it)return '';
  it=khGearView(it,ch,opt.formTi);
  const set=khSetInfo(ch,it), tone=it.q>=4?'#ffac54':it.q===3?'#cc94fc':it.q===2?'#78b4ff':QCOL[it.q];
  const typ=it.shape||(it.wt?WT_N[it.wt]:it.at?AT_N[it.at]:'');
  const role=it.setCls?clsN(it.setCls,ch.fac)+'专用':'';
  const slot=it.slot==='ring'?'戒指':it.slot==='trinket'?'饰品':SLOT_N[it.slot];
  const req=it.minLv||it.lv||0;
  const drop=it.source||(it.from&&MOB[it.from]?.n.split(' · ').pop())||'';
  const orTier=it.khOrange?khOrTier(ch,it.id):1;
  const orStep=orTier>1&&KH_ORANGE_UP[it.id][orTier-1];
  const desc=orStep?KH_ORANGE_UP[it.id].slice(0,orTier).map(r=>r.d).join('')+'（仅对应主修，野外与副本）':it.effect;
  const extra=[...new Set([desc,it.legendText])].filter(v=>typeof v==='string'&&v.trim()).map(v=>'<div class="khFEff">'+esc(v)+'</div>').join('');
  const sub=[QN[it.q],slot,typ,role,req?req+' 级':''].filter(Boolean).join(' · ');
  let h='<div class="khFDesc"><div class="khFHeading"><b style="color:'+tone+'">'+esc(it.n)+(orStep?' · '+orStep.n:'')+'</b> <small>装等 '+it.il+'</small></div><div class="khFType">'+sub+'</div>';
  h+='<div class="khFMain">'+khItemLines(it,ch)+'</div>'+(opt.compare||'')+extra;
  if(it.khForm)h+='<div class="khFSource">'+TREE[it.setCls][it.formTi].n+'形态 · '+(khSealed(it)?'外观随主修切换':'随主修切换，三系共用升阶进度')+'</div>';
  if(set){
    if(it.khSuitTi!=null)h+='<div class="khFSource">'+TREE[it.setCls][it.khSuitTi].n+' · 绿字和套装效果随主修切换 · 各阶独立计件</div>';
    if(opt.allSet){
      h+='<div class="khFSet"><b class="gold">T'+set.tier+' · '+set.name+'　'+set.count+(opt.compare&&set.next>set.count?' → '+set.next:'')+'/6</b>';
      h+=set.bonuses.map(x=>'<div class="'+(x.on?'ok':x.to?'gold':'dim')+'"><b>'+x.n+' 件 · '+x.name+'</b>　'+x.text+'</div>').join('')+'</div>';
    }else h+='<div class="khFSet">'+khSetTip(ch,it)+'</div>';
  }
  if(drop)h+='<div class="khFSource">掉落　'+esc(drop)+'</div>';
  if(!opt.brief&&(it.lore||it.d))h+='<div class="khFLore">'+esc(it.lore||it.d)+'</div>';
  return h+'</div>';
}
const KH_FIT_LEFT=['head','shoulder','chest','wrist','hands','legs','feet'];
const KH_FIT_RIGHT=['neck','back','ring','ring2','trinket','trinket2','weapon'];
function khFitLabel(s){return ({ring:'戒指 Ⅰ',ring2:'戒指 Ⅱ',trinket:'饰品 Ⅰ',trinket2:'饰品 Ⅱ'})[s]||SLOT_N[s]||s}
function khFitTile(slot) {
  const id=CH.eq[slot], it=khGearView(ITEM[id],CH), selected=ITEM_SEL==='e:'+slot;
  const label=khFitLabel(slot), title=label+'　'+(it?it.n+'　装等 '+it.il:'空位');
  return '<button class="khFSocket'+(it?'':' empty')+(selected?' active':'')+'" data-khslot="'+slot+'" title="'+esc(title)+'" aria-label="'+esc(title)+'">'+
    (it?'<span class="khFIcon" style="border-color:'+QCOL[it.q]+'99">'+cvs('data-it="'+id+'"',32)+'</span>':'<i>'+label+'</i>')+
    (it?'<span class="khFSlotName"><small><span>'+label+'</span><span class="khFIl">'+it.il+'</span></small><b class="q'+it.q+'">'+esc(it.n)+'</b></span>':'')+'</button>'
}
function khFitBadge(ch){
  const i=ch.khFits?.findIndex(p=>khFitMatch(ch,p))??-1;
  return i<0?'换装方案':esc(ch.khFits[i].name)+' ▾'
}
function khFitActions(){
  return '<div class="khFActions"><button class="btn sm" data-khf="fits" title="换装方案" aria-label="换装方案">'+khFitBadge(CH)+'</button><button class="btn sm" data-khf="sets">套装</button><button class="btn sm" data-khf="book">图鉴</button><button class="btn sm" data-khf="mount">坐骑</button></div>'
}
function khFitStats(st){
  const pct=khStatPct;
  const s=st.sec||{};
  const cell=(label,value,accent='')=>'<div class="khFStat"><span>'+label+'</span><b class="'+accent+'">'+value+'</b></div>';
  let h='<header class="khFBar"><b>'+ROLE_N[st.role]+'</b><span>平均装等 <strong class="gold">'+st.il+'</strong></span><button class="khSetLink" data-khf="stats">详细属性 ›</button></header>';
  h+='<div class="khFStats">'+cell('生命',num(st.hpMax))+cell('耐力',num(st.sta))+cell(s.primaryName||'强度',s.primary!=null?num(s.primary):st.power+'%')+cell('物理减伤',pct(st.armor));
  const sig=KH_GREEN_N;
  for(const k of ['crit','haste','mastery','vers','dodge','parry','block','leech','mana','pen']){
    if(!['crit','haste','mastery','vers'].includes(k)&&!s[k])continue;
    if(k==='mana'&&CLS[st.cls].res.n!=='法力')continue;
    h+=cell(sig[k]||k,pct(k==='crit'?st.crit:s[k]),'ok')
  }
  h+='</div>';
  if(s.masterName||s.masterDesc)h+='<div class="khFMaster"><b>'+esc(s.masterName||'精通')+'</b>　'+esc(s.masterDesc||'')+'</div>';
  if(khSuitTotal(khSuitCounts(CH)))h+='<div class="khFActive">'+khSetSummary(CH)+'</div>';
  h+='<div class="khFStatus"><span class="gold">'+num(CH.gold)+' 金币</span>　'+(CH.lv>=LV_CAP?'已满级':num(CH.xp)+' / '+num(xpNeed(CH.lv))+' 经验')+'</div>';

  return h
}
function khFitCharPage(st) {
  const slot=ITEM_SEL?.startsWith('e:')?ITEM_SEL.slice(2):'',it=ITEM[CH.eq[slot]],lock=khGearLocked(CH);
  let page='<div class="khFTop"><div class="khFDoll">'+
    '<div class="khFRack">'+KH_FIT_LEFT.map(khFitTile).join('')+'</div>'+
    '<div class="khFPortrait"><canvas id="mport" width="360" height="490"></canvas><button data-khf="vanity" class="khVanityGate">幻化</button><div class="khFPlate"><b>'+esc(CH.name)+'</b><span>'+CH.lv+' 级 '+RACE[CH.race].n+clsN(CH.cls,CH.fac)+'</span></div></div>'+
    '<div class="khFRack">'+KH_FIT_RIGHT.map(khFitTile).join('')+'</div></div>';
  if(it){
    const full=CH.bag.length>=khBagCap(CH);
    const actions='<button class="btn sm" data-khf="off"'+(lock||full?' disabled':'')+'>'+(lock?'战斗中':full?'背包已满':'卸下')+'</button>'+
      (it.khOrange?'<button class="btn sm" data-khf="orange">'+(KH_ORANGE_UP[it.id]&&khOrTier(CH,it.id)<3?'升阶':'橙装')+'</button>':'')+
      (it.legend?'<button class="btn sm" data-khf="legend">'+(khSealed(it)?'封存中':KH_ASCEND[it.id]?'升阶':'传说')+'</button>':'')+
      (it.setTier?'<button class="btn sm" data-goset="'+it.setTier+'" data-slotname="'+slot+'">套装</button>':'')+
      '<button class="btn sm" data-khf="reset">属性</button>';
    page+='<section class="khFSide"><div class="scroll">'+khGearInfo(CH,it,{allSet:true})+
       (khFitProtected(CH,it.id)?'<span class="khFSeal">换装方案已收录</span>':'')+
       '</div><div class="khFActions">'+actions+'</div></section>';
  }else{
    page+='<section class="khFSide"><div class="scroll">'+(slot?'<div class="khFBar"><b>'+khFitLabel(slot)+' · 空位</b><button data-khf="toBag" class="gold">去背包 ›</button></div>':'')+khFitStats(st)+'</div>'+khFitActions()+'</section>'
  }
  return page+'</div>'
}
function khFitDelta(ch,it,old){
  it=khGearView(it,ch);old=khGearView(old,ch);
  const empty=!old, diffs=[];
  if(empty){old={};diffs.push('<span class="ok">空位装备后</span>')}
  const put=(name,a,b,d=0)=>{
    const diff=Number(((+a||0)-(+b||0)).toFixed(d));
    if(!diff)return;
    diffs.push('<span class="'+(diff>0?'ok':'bad')+'">'+name+(diff>0?' +':' ')+diff+'</span>')
  };
  if(!empty)put('装等',it.il,old.il);
  put(khMainName(ch.cls,roleOfChar(ch)),it.pow,old.pow);
  put('耐力',it.sta,old.sta); put('护甲',it.arm,old.arm,1);
  if(it.wmax&&old.wmax)put('秒伤',(it.wmin+it.wmax)/2/it.wspd,(old.wmin+old.wmax)/2/old.wspd,1);
  const rating=charStats(ch).sec.rating;
  for(const k of Object.keys(KH_GREEN_N)){
    const delta=(it.green?.[k]||0)-(old.green?.[k]||0);
    if(!delta)continue;
    const before=rating[k]||0;
    const change=khRatingGain(k,before+delta)-khRatingGain(k,before);
    diffs.push('<span class="'+(delta>0?'ok':'bad')+'">'+khRatingLabel(k,delta,change)+'</span>')
  }
  return diffs.join('　')||'<span class="dim">数值相同</span>'
}
function khFitSelected(){
  const [kind,n,choose]=(ITEM_SEL||'').split(':'), i=kind==='b'?Number(n):-1;
  const id=CH.bag[i],it=ITEM[id],base=it&&khSlotBase(it.slot);
  const options=base==='ring'||base==='trinket'?[base,base+'2']:[base];
  const slot=it?(options.includes(choose)?choose:khEquipSlot(CH,it)):'';
  return {i,id,it,options,slot,old:ITEM[CH.eq[slot]]}
}
function khFitBagPage(st,up){
  const {i:sel}=khFitSelected(),lock=khGearLocked(CH);
  const junk=CH.bag.filter(x=>isJunk(CH,x)),jg=junk.reduce((a,x)=>a+ITEM[x].price,0);
  const label=lock?'脱战再换装':'换上更好的';
  let h='<div class="khFBTop"><span class="rw gold">'+cvs('data-ui="gold"',17)+num(CH.gold)+'</span><span class="rw">'+cvs('data-ui="pot"',17)+'× '+CH.pot+'</span><span>'+CH.bag.length+'/'+khBagCap(CH)+'</span>'+
    '<i></i><button class="btn sm" data-khf="tidy">整理</button>'+(CH.khStash?.length?'<button class="btn sm" data-khf="stash">待领取 '+CH.khStash.length+'</button>':'')+
    '<button class="btn sm" data-khf="best"'+(up&&!lock?'':' disabled')+'>'+label+'</button>'+
    '<button class="btn sm" data-khf="junk"'+(junk.length?'':' disabled')+'>卖掉杂物'+(junk.length?' +'+jg:'')+'</button></div>';
  h+='<div class="khFTop khFBWrap"><div class="khFGrid scroll">';
  for(let j=0;j<khBagCap(CH);j++){
    const x=CH.bag[j], item=khGearView(ITEM[x],CH);
    if(!item){h+='<div class="khFItem e"></div>';continue}
    const protect=khFitProtected(CH,x)&&!khFitSpares(CH,x);
    h+='<button class="khFItem'+(j===sel?' active':'')+'" aria-label="'+esc(item.n)+'" title="'+esc(item.n)+'" data-khbag="'+j+'" style="border-color:'+QCOL[item.q]+'88">'+
      cvs('data-it="'+x+'"',46)+(protect?'<span>藏</span>':'')+(isUp(CH,x)?'<u>↑</u>':'')+'<em>'+item.il+'</em></button>'
  }
  return h+'</div><section class="khFSide">'+khFitBagDetails()+'</section></div>'
}
function khFitBagDetails(){
  const {id,it,options,slot,old}=khFitSelected(),lock=khGearLocked(CH);
  let h='';
  if(!it){
    h+='<div class="scroll khFEmptyBag"><b>行囊</b><p>点选装备，查看属性和试穿效果。</p><p><span class="ok">↑</span>　可一键提升<br><span class="gold">藏</span>　换装方案已保护</p><p>换装方案会保留最后一件同款装备。卖掉杂物会保留史诗和传说装备。</p></div>'+khFitActions();
  }else{
    const use=mayEquip(CH,it),dupe=old?.id===id,can=khCanSlot(CH,it,slot),spare=khFitSpares(CH,id),protect=khFitProtected(CH,id)&&!spare;
    const sealed=khSealed(it);
    const tip=!canUse(CH.cls,it)?'职业不符':!use?(it.minLv||it.lv||40)+' 级可穿':dupe?'已穿同款':!can?'同款限一件':lock?'战斗中':'装备';
    const cmp=can&&!dupe?khFitDelta(CH,it,old):'';
    const loss=khSetLoss(CH,it);
    const compare=use?'<div class="khFCompare">'+
        (options.length>1?'<div class="khFToggle">'+options.map(s=>'<button data-khpair="'+s+'" class="'+(slot===s?'on':'')+'">'+khFitLabel(s)+'</button>').join('')+'</div>':'')+
        (old?'<div>对比　'+itName(old.id)+'</div>':'')+cmp+(loss?'<div class="bad">'+loss+'</div>':'')+'</div>':'';
    h+='<div class="scroll">'+khGearInfo(CH,it,{allSet:true,brief:true,compare})+
      (sealed?'':protect?'<div class="khFSeal">换装方案已保护最后一件，不能出售</div>':spare?'<div class="khFSeal">已有同款可供换装，能卖出这一件。</div>':'')+'</div>'+
      '<div class="khFActions">'+(use?'<button class="btn sm" data-khf="wear"'+(can&&!dupe&&!lock?'':' disabled')+'>'+tip+'</button>':'<span class="bad">'+tip+'</span>')+
      '<button class="btn sm" data-khf="try">试穿</button><button class="btn sm" data-khf="sell"'+(protect||sealed?' disabled':'')+'>'+(sealed?'封存中':'卖 '+it.price)+'</button></div>'
  }
  return h
}
function khFitBack(){
  buildMenu();uiShow('menu');
  const grid=$('.khFGrid'),selected=$('.khFItem.active');
  if(grid&&selected&&grid.offsetParent&&selected.offsetTop+selected.offsetHeight>grid.clientHeight)grid.scrollTop=Math.max(0,selected.offsetTop-grid.clientHeight*.45);
}
function khFitNotice(msg,back=khFitBack){
  popup('换装','<div class="note">'+esc(msg)+'</div>',[{t:'返回',fn:back}])
}
function khFitPreview(wearer,it,slot){
  if(!khCanSlot(CH,it,slot))return '';
  const before=charStats(CH),after=charStats(wearer);
  const percent=n=>+(n*100).toFixed(2)+'%';
  const diffs=[];
  const line=(n,a,b,p)=>{if(a!==b)diffs.push('<span>'+n+' '+(p?percent(a):num(a))+' → <b class="'+(b>a?'ok':'bad')+'">'+(p?percent(b):num(b))+'</b></span>')};
  line('生命',before.hpMax,after.hpMax);
  line(after.sec.primaryName,before.power,after.power);
  line('物理减伤',before.armor,after.armor,true);
  for(const k of Object.keys(KH_GREEN_N))line(KH_GREEN_N[k],before.sec[k],after.sec[k],true);
  return diffs.length?'<div class="khFPreview"><b>换上后</b>　'+diffs.join('　')+'</div>':''
}
function khFitTry(it,slot){
  // 试穿只在局部副本替换槽位，跨职业物品换用相符的纸娃娃。
  const mine=canUse(CH.cls,it),cls=mine?CH.cls:CLS_LIST.find(c=>canUse(c,it))||CH.cls;
  const eq=mine?{...CH.eq}:{};eq[slot]=it.id;
  const wearer={...CH,eq,cls}, a=khSetInfo(wearer,it);
  const h='<div class="khFTry">'+cvs('id="khTrialGear"',124,188)+
    '<div>'+khGearInfo(CH,it,{allSet:true})+khFitPreview(wearer,it,slot)+'<div class="dim">'+(mine?'试穿不会更换身上装备':'试穿职业　'+clsN(cls,CH.fac))+'</div></div></div>';
  const buttons=[];
  if(a)buttons.push({t:'整套试穿',fn:()=>khSetsPage(()=>khFitTry(it,slot),it.setTier,cls,it.slot,!!it.heroic)});
  if(typeof khCollectionPage==='function')buttons.push({t:'查看图鉴',fn:()=>khCollectionPage(()=>khFitTry(it,slot),it.legend||it.khOrange?'legend':it.setTier?'set':'item',it.id)});
  buttons.push({t:'返回',fn:khFitBack});
  popup('试穿',h,buttons);
  const cv=$('#khTrialGear');if(cv?.getContext)khFitPortrait(cv,WEAR.look(cls,CH.race,CH.fac,eq,mine?CH:null))
}
function khFitChooser(msg=''){
  const locked=khGearLocked(CH);
  const rows=KH_FIT_NAMES.map((title,i)=>{
    const p=CH.khFits?.[i],same=khFitMatch(CH,p);
    const now=p&&SLOTS.filter(s=>p.eq[s]).length||0;
    const saved=p&&SLOTS.filter(s=>p.eq[s]&&hasItem(CH,p.eq[s])).length||0;
    const il=p?Math.round(SLOTS.reduce((n,s)=>n+(ITEM[p.eq[s]]?.il||0),0)/SLOTS.length*10)/10:0;
    const icon=p?cvs('id="khFitPortrait'+i+'"',41,54):'<i>＋</i>';
    return '<div class="khFPlan'+(same?' current':'')+'">'+icon+'<div class="khFPlanText"><b>'+esc(p?.name||title)+(same?'　<em>身上</em>':'')+'</b>'+
      '<span>'+(p?'装等 '+il+'　'+(saved===now?now+' 件':'缺 '+(now-saved)+' 件'):'空方案')+'</span></div>'+
      (p?'<button class="btn sm" data-khapply="'+i+'"'+(same||locked?' disabled':'')+'>换上</button>':'')+
      '<button class="btn sm" data-khedit="'+i+'">'+(p?'管理':'保存当前')+'</button></div>'
  }).join('');
  const linked=CH.khFits?.some(khFitBranch);
  const note=msg||(locked?'战斗中无法切换装备，可以保存当前搭配。':linked?
    (CH.khRogueTrial?'刺客预设会一起换上装备、天赋和两套默认技能栏。':
     CH.khPaladinTrial?'骑士预设会一起换上装备、天赋和两套默认技能栏。切换职责请先回城。':
     CH.khHunterTrial?'猎人预设会一起换上装备、天赋和两套默认技能栏。':'战士预设会一起换上装备、天赋和两套默认技能栏。切换坦克和输出职责请先回城。'):
    '方案装备不会被自动替换。同款多件时，可手动出售多余的。');
  popup('换装方案','<div class="khFPlans">'+rows+'<p class="khFStatus">'+esc(note)+'</p></div>',[{t:'返回',fn:khFitBack}]);
  for(let i=0;i<3;i++){
    const p=CH.khFits?.[i],cv=$('#khFitPortrait'+i);
    if(p&&cv?.getContext)khFitPortrait(cv,WEAR.look(CH.cls,CH.race,CH.fac,p.eq,khFitBranch(p)?khLegendFormView(ITEM[p.eq.weapon],i):CH));
  }
  for(const b of $$('#pbody [data-khapply]'))b.onclick=()=>{
    const i=+b.dataset.khapply,linked=khFitBranch(CH.khFits?.[i]);
    const before=linked?{...CH}:null,r=khFitApply(CH,i);
    if(!r.ok){sfx('fail');khFitChooser(r.reason);return}
    if(!saveGame()&&before){
      for(const k of Object.keys(CH))if(!Object.hasOwn(before,k))delete CH[k];
      Object.assign(CH,before);sfx('fail');khFitChooser('无法保存，原方案已保留。');return
    }
    ITEM_SEL=null;
    if(G){
      if(linked){G.input.press.length=0;G.input.hold.fill(0)}
      syncHero()
    }
    sfx('loot');khFitBack()
  };
  for(const b of $$('#pbody [data-khedit]'))b.onclick=()=>khFitEdit(+b.dataset.khedit)
}
function khFitEdit(i){
  const saved=CH.khFits?.[i],eq=saved?saved.eq:CH.eq;
  const show=SLOTS.filter(s=>eq[s]&&ITEM[eq[s]]);
  const rows=show.map(s=>'<span>'+cvs('data-it="'+eq[s]+'"',22)+itName(eq[s])+'</span>').join('');
  const h='<div class="khFPlans"><label>方案名　<input id="khFitName" maxlength="8" value="'+esc(saved?.name||KH_FIT_NAMES[i])+'"></label>'+
    '<div class="khFStatus">'+(khFitBranch(saved)?clsN(CH.cls)+'预设。覆盖或移除后，此栏将不再联动天赋和技能。':saved?'已保存的装备。覆盖时使用当前身上的整套装备。':'将保存当前身上的 '+show.length+' 件装备。')+'</div>'+
    '<div class="khFSaved">'+(rows||'<span class="dim">空</span>')+'</div></div>';
  const back=()=>khFitChooser(),buttons=[{t:'取消',fn:back}];
  const name=()=>$('#khFitName').value.trim().slice(0,8)||KH_FIT_NAMES[i];
  if(saved){
    buttons.push({t:'改名',fn:()=>{saved.name=name();saveGame();back()}});
    buttons.push({t:'移除方案',fn:()=>popup('移除方案','<div class="note">移除「'+esc(saved.name)+'」的搭配记录，保留全部装备。</div>',[
      {t:'取消',fn:()=>khFitEdit(i)},{t:'确认移除',fn:()=>{CH.khFits[i]=null;saveGame();back()}}])});
  }
  buttons.push({t:saved?'覆盖为当前':'保存',big:!saved,fn:()=>{
    if(!khFitSave(CH,i,name())){sfx('fail');khFitChooser('身上没有装备可以保存。');return}
    saveGame();sfx('loot');khFitChooser('已保存「'+CH.khFits[i].name+'」。')
  }});
  popup(saved?'管理方案':'保存方案',h,buttons)
}
function khFitBind(B,scope=B){
  const redraw=()=>{
    const top=B.querySelector('.khFGrid')?.scrollTop||0;
    buildMenu();
    const grid=B.querySelector('.khFGrid');if(grid)grid.scrollTop=top;
  };
  // 选格和切换对比部位时保留网格及其 48 张画布，只换右侧说明。
  const inspect=()=>{
    const side=B.querySelector('.khFSide');
    const index=khFitSelected().i;
    for(const b of B.querySelectorAll('[data-khbag]'))b.classList.toggle('active',+b.dataset.khbag===index);
    side.innerHTML=khFitBagDetails();
    khFitBind(B,side)
  };
  const update=(sound='loot')=>{ITEM_SEL=null;saveGame();if(G)syncHero();sfx(sound);redraw()};
  for(const b of scope.querySelectorAll('[data-khslot]'))b.onclick=()=>{
    const val='e:'+b.dataset.khslot;
    ITEM_SEL=ITEM_SEL===val?null:val;sfx('click');redraw();
  };
  for(const b of scope.querySelectorAll('[data-khbag]'))b.onclick=()=>{
    const val='b:'+b.dataset.khbag;
    ITEM_SEL=ITEM_SEL?.split(':').slice(0,2).join(':')===val?null:val;sfx('click');inspect();
  };
  for(const b of scope.querySelectorAll('[data-khpair]'))b.onclick=()=>{
    const {i}=khFitSelected();ITEM_SEL='b:'+i+':'+b.dataset.khpair;sfx('click');inspect();
  };
  for(const b of scope.querySelectorAll('[data-khf]'))b.onclick=()=>{
    const {it,slot,i,id,old}=khFitSelected(),command=b.dataset.khf;
    const take=()=>{
      if(CH.bag[i]===id&&equip(CH,i,slot)){uiShow('menu');update()}
      else khFitNotice('当前无法换上这件装备。')
    };
    switch(command){
      case 'tidy':khWorkshop();break;
      case 'fits':khFitChooser();break;
      case 'vanity':khVanityPage(khFitBack);break;
      case 'book':khCollectionPage(khFitBack);break;
      case 'orange':{
        const worn=khOrangeWorn(CH);
        if(worn)khCollectionPage(khFitBack,'legend',worn.id);
        break;
      }
      case 'legend':khLegendBook(khFitBack);break;
      case 'mount':khMountPage(khFitBack);break;
      case 'stash':ITEM_SEL=null;khStashOpen(khFitBack);break;
      case 'sets':khSetsPage(khFitBack,KH_TIERS.reduce((a,b)=>khSetCount(CH,b)>khSetCount(CH,a)?b:a));break;
      case 'toBag':MENU_TAB='bag';ITEM_SEL=null;redraw();break;
      case 'reset':ITEM_SEL=null;redraw();break;
      case 'off':{
        const part=ITEM_SEL.slice(2),current=ITEM[CH.eq[part]],set=khSetInfo(CH,current);
        const bonus=set?.bonuses.find(a=>a.n===set.count);
        const off=()=>{
          if(CH.eq[part]===current.id&&khUnequip(CH,part)){uiShow('menu');update()}
          else khFitNotice('背包已满或尚未脱战。')
        };
        if(current.legend&&!khSealed(current)||bonus)popup('卸下装备','<div class="note">卸下 '+itName(current.id)+' 后，<span class="bad">'+
          (bonus?'「'+set.name+'」'+bonus.n+' 件效果将失效。':'传说特效将失效。')+'</span></div>',[
          {t:'取消',fn:khFitBack},{t:'确认卸下',fn:off}
        ]);else off();
        break
      }
      case 'stats':popup('详细属性',khStatSheet(CH),[{t:'返回',fn:khFitBack}]);break;
      case 'best':if(equipBest(CH))update();else sfx('fail');break;
      case 'junk':sellJunk(CH);update('coin');break;
      case 'try':khFitTry(it,slot);break;
      case 'sell':{
        const sell=()=>{if(CH.bag[i]!==id||!sellAt(CH,i,true))return khFitNotice('该物品已受保护。');uiShow('menu');update('coin')};
        if(it.q>=3||it.effect||it.khRare)popup('出售装备','<div class="note">确定以 '+it.price+' 金币出售「'+itName(id)+'」？出售后无法买回。</div>',[
          {t:'取消',fn:khFitBack},{t:'确认出售',fn:sell}
        ]);else sell();
        break
      }
      case 'wear':{
        const loss=khSetLoss(CH,it);
        if(loss||old?.legend&&!khSealed(old))popup('确认换装','<div class="note">换下 '+itName(old.id)+'，穿上 '+itName(id)+'。<br><span class="bad">'+(loss||'原传说装备的特效将失效。')+'</span></div>',[
          {t:'取消',fn:khFitBack},{t:'确认更换',big:true,fn:take}
        ]);else take();
        break
      }
    }
  }
}

/* 立绘只缓存最近一套外观。按非透明像素取边框，让长杖、弓梢和披风在窄屏也完整可见。 */
let khFitImage=null;
function khFitPortrait(cv,look){
  if(!khFitImage||khFitImage.look!==look){
    const img=khFitImage?.img||document.createElement('canvas');
    const w=img.width=500,h=img.height=460;
    const src=img.getContext('2d',{willReadFrequently:true});
    FIG.draw(src,232,414,look,{t:1.2,portrait:true,s:4.2,dir:1});
    const pixels=src.getImageData(0,0,w,h).data;
    let x0=w,x1=0,y0=h,y1=0;
    for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
      if(pixels[(y*w+x)*4+3]<8)continue;
      if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
    }
    khFitImage={look,img,x:x0-3,y:y0-3,w:x1-x0+7,h:y1-y0+7}
  }
  const {img,x,y,w,h}=khFitImage,ctx=cv.getContext('2d'),s=Math.min(cv.width*.95/w,cv.height*.92/h);
  ctx.clearRect(0,0,cv.width,cv.height);
  ctx.drawImage(img,x,y,w,h,(cv.width-w*s)*.5,(cv.height-h*s)*.53,w*s,h*s)
}

