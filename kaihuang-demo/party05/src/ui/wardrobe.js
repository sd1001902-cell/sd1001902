/* 角色衣架、背包、试穿和三套换装方案。只在打开面板或玩家主动选择时读取装备和重画图标。 */
// 橙装三阶的说明：已有的亮，没升到的暗，最后一行写下一阶要什么
function khOrangeSteps(ch,it){
  const n=khOrTier(ch,it.id),rows=KH_ORANGE_UP[it.id],next=rows[n];
  return rows.map((r,i)=>'<div class="khFEff'+(i<n?'':' off')+'"><b>'+KH_ORANGE_STEP[i]+'</b>　'+esc(r.d)+'</div>').join('')+
    '<div class="khFSource">只在野外和副本生效'+(next?'<br>升'+KH_ORANGE_STEP[n]+'　晨星碎片 '+next.cost+' · 限时秘境 '+next.lv+' 层'+(next.boss?' · 英雄尾王':''):' · 已升满')+'</div>';
}
// 换上这件橙装时别的格子跟着怎么动：替下哪件，那一格补上什么。不牵动别的格子返回空
function khOrangeSwapLine(ch,it,slot,bi){
  const from=khOrangeClash(ch,it,slot);if(!from)return '';
  const plan=khOrangePlan(ch,it.id,slot,bi),at=khFitLabel(from);
  return '替下'+khOrangeKind(it)+' '+itName(ch.eq[from])+'，'+(!plan?'背包要先腾一格':plan.fill?at+'补上 '+itName(plan.fill):at+'空出来');
}
// 身上两件橙装一行带过：名字、阶位，对不上主修的注明没生效
function khOrangeSummary(ch){
  if(ch.lv<LV_CAP)return '';
  const part=common=>{
    const it=khOrangeWorn(ch,common),on=khOrActive(ch,common);
    return it?'<span class="'+(on?'q4':'dim')+'">'+esc(it.n)+' '+KH_ORANGE_STEP[khOrTier(ch,it.id)-1]+(on?'':'（未生效）')+'</span>':
      '<span class="dim">'+(common?'通用':'核心')+'未穿</span>';
  };
  return '<button class="khSetLink" data-khf="orange"><b class="gold">橙装</b>　'+part(false)+' · '+part(true)+'　图鉴 ›</button>';
}
// 套装进度用图：六个部位一排，穿着的亮、缺的暗，正在看的这件描金边，点了去「套装」看全文。
// 已生效的几件套只打勾，这件能凑出来的或者下一档才写效果
function khSuitStrip(ch,it,set){
  const parts=KH_WEAVE_PARTS.filter(Boolean),on=s=>{const w=ITEM[ch.eq[s]];return w?.setTier===it.setTier&&w.setCls===it.setCls};
  const icons=parts.map(s=>'<i class="'+(on(s)?'on':'')+(s===it.slot?' me':'')+'">'+cvs('data-it="'+(on(s)?ch.eq[s]:'set'+it.setTier+'_'+it.setCls+'_'+s)+'"',22)+'</i>').join('');
  const same=set.bonuses.every(x=>x.name===set.bonuses[0].name),name=x=>x.n+' 件'+(same?'':' · '+x.name),done=set.bonuses.filter(x=>x.on);
  const todo=set.bonuses.filter(x=>!x.on),next=todo.filter(x=>x.to).concat(todo.filter(x=>!x.to).slice(0,1));
  return '<button class="khSuitRow" data-goset="'+it.setTier+'" data-setcls="'+it.setCls+'" data-slotname="'+it.slot+'" aria-label="套装全文"><b class="gold">T'+set.tier+'</b>'+icons+
    '<span>'+set.count+(set.next>set.count?' → '+set.next:'')+'/6 ›</span></button>'+
    (done.length?'<div class="ok">'+done.map(x=>'<nobr>✓ '+(same?x.n+' 件':x.name)+'</nobr>').join('　')+'</div>':'')+
    next.map(x=>'<div class="'+(x.to?'gold':'dim')+'"><b>'+name(x)+'</b>　'+x.text+'</div>').join('');
}
// 详情按真实槽位取件。图鉴、未领取箱子继续展示模板。
function khPieceNote(ch,p,preview=false){
  if(!p)return '';
  const usable=khGearCanRoll(ch,p),tone=p.dur===0?'bad':p.dur<=20?'gold':'ok';
  const btn=usable&&!preview?'<button class="btn sm" style="margin-left:auto;min-width:54px;padding:4px 8px" data-khf="piece" data-piece="'+esc(p.uid)+'">'+(p.pending?'去选结果 ›':'去洗练 ›')+'</button>':'';
  return '<div class="khFSource" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:5px 0">'+
    '<span>'+khGearBindFor(ch,p)+'</span><span class="'+tone+'">耐久 '+p.dur+'/100</span>'+btn+'</div>';
}
function khGearInfo(ch,it,opt={}) {
  if(!it)return '';
  it=opt.piece?khGearPieceView(ch,opt.piece,opt.formTi):khGearView(it,ch,opt.formTi);
  const set=khSetInfo(ch,it), tone=it.q>=4?'#ffac54':it.q===3?'#cc94fc':it.q===2?'#78b4ff':QCOL[it.q];
  const typ=it.shape||(it.wt?WT_N[it.wt]:it.at?AT_N[it.at]:'');
  const role=it.khOrange?khOrangeUser(it):it.setCls?clsN(it.setCls,ch.fac)+'专用':'';
  const slot=it.slot==='ring'?'戒指':it.slot==='trinket'?'饰品':SLOT_N[it.slot];
  const req=it.minLv||it.lv||0;
  const drop=it.source||(it.from&&MOB[it.from]?.n.split(' · ').pop())||'';
  // 图鉴页另有升阶一栏，ranks 为 false 时这里不重复三阶说明
  const extra=it.khOrange?opt.ranks===false?'':khOrangeSteps(ch,it):
    [...new Set([it.effect,it.legendText])].filter(v=>typeof v==='string'&&v.trim()).map(v=>'<div class="khFEff">'+esc(v)+'</div>').join('');
  const sub=[khOrangeKind(it)||QN[it.q],slot,typ,role,req?req+' 级':''].filter(Boolean).join(' · ');
  let h='<div class="khFDesc"><div class="khFHeading"><b style="color:'+tone+'">'+esc(it.n)+(it.khOrange?' · '+KH_ORANGE_STEP[khOrTier(ch,it.id)-1]:'')+'</b> <small>装等 '+it.il+'</small></div><div class="khFType">'+sub+'</div>';
  h+=khPieceNote(ch,opt.piece,opt.preview)+'<div class="khFMain">'+khItemLines(it,ch)+'</div>'+(opt.compare||'')+extra;
  if(it.khForm)h+='<div class="khFSource">'+TREE[it.setCls][it.formTi].n+'形态 · '+(khSealed(it)?'外观随主修切换':'随主修切换，三系共用升阶进度')+'</div>';
  if(set){
    if(opt.short)h+='<div class="khFSet">'+khSuitStrip(ch,it,set)+'</div>';
    else if(it.khSuitTi!=null)h+='<div class="khFSource">'+TREE[it.setCls][it.khSuitTi].n+' · 绿字和套装效果随主修切换 · 各阶独立计件</div>';
    if(opt.short);
    else if(opt.allSet){
      h+='<div class="khFSet"><b class="gold">T'+set.tier+' · '+set.name+'　'+set.count+(opt.compare&&set.next>set.count?' → '+set.next:'')+'/6</b>';
      h+=set.bonuses.map(x=>'<div class="'+(x.on?'ok':x.to?'gold':'dim')+'"><b>'+x.n+' 件 · '+x.name+'</b>　'+x.text+'</div>').join('')+'</div>';
    }else h+='<div class="khFSet">'+khSetTip(ch,it)+'</div>';
  }
  if(it.ks)h+='<div class="khFSource">秘境散件，不计入套装件数。</div>';
  if(drop)h+='<div class="khFSource">'+(it.khOrange?'来源　':'掉落　')+esc(drop)+'</div>';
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
  return '<div class="khFActions"><button class="btn sm" data-khf="fits" title="换装方案" aria-label="换装方案">'+khFitBadge(CH)+'</button><button class="btn sm" data-khf="sets">套装</button>'+(CH.lv>=LV_CAP?'<button class="btn sm" data-khf="orange">橙装</button>':'')+'<button class="btn sm" data-khf="book">图鉴</button><button class="btn sm" data-khf="mount">坐骑</button></div>'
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
  const worn=khSetSummary(CH)+khOrangeSummary(CH);
  if(worn)h+='<div class="khFActive">'+worn+'</div>';
  h+='<div class="khFStatus"><span class="gold">'+num(CH.gold)+' 金币</span>　'+(CH.lv>=LV_CAP?'已满级':num(CH.xp)+' / '+num(xpNeed(CH.lv))+' 经验'+
    (khRestLeft(CH)?'<br><span style="color:#7cd7ff">双倍经验剩余 '+num(khRestLeft(CH))+' · 击杀野怪及五人本首领生效</span>':''))+'</div>';

  return h
}
function khFitCharPage(st) {
  const slot=ITEM_SEL?.startsWith('e:')?ITEM_SEL.slice(2):'',it=ITEM[CH.eq[slot]],lock=khGearLocked(CH);
  let page='<div class="khFTop"><div class="khFDoll">'+
    '<div class="khFRack">'+KH_FIT_LEFT.map(khFitTile).join('')+'</div>'+
    '<div class="khFPortrait"><canvas id="mport" width="360" height="490"></canvas>'+
    '<div class="khStyleGate" role="group" aria-label="角色外观"><button data-khf="vanity">幻化</button><button data-khf="dress">时装</button></div>'+
    '<div class="khFPlate"><b>'+esc(CH.name)+'</b><span>'+CH.lv+' 级 '+khSexLabel(CH)+clsN(CH.cls,CH.fac)+'</span></div></div>'+
    '<div class="khFRack">'+KH_FIT_RIGHT.map(khFitTile).join('')+'</div></div>';
  if(it){
    const full=CH.bag.length>=khBagCap(CH);
    const actions='<button class="btn sm" data-khf="off"'+(lock||full?' disabled':'')+'>'+(lock?'战斗中':full?'背包已满':'卸下')+'</button>'+
      (it.khOrange?'<button class="btn sm" data-khf="orange">'+(khOrTier(CH,it.id)<3?'升阶':'橙装')+'</button>':'')+
      (it.legend?'<button class="btn sm" data-khf="legend">'+(khSealed(it)?'封存中':KH_ASCEND[it.id]?'升阶':'传说')+'</button>':'')+
      (it.setTier?'<button class="btn sm" data-goset="'+it.setTier+'" data-slotname="'+slot+'">套装</button>':'')+
      '<button class="btn sm" data-khf="reset">属性</button>';
    page+='<section class="khFSide"><div class="scroll">'+khGearInfo(CH,it,{short:true,piece:khGearTrade.equipped(CH,slot)})+
       (khFitProtected(CH,it.id)?'<span class="khFSeal">换装方案已收录</span>':'')+
       '</div><div class="khFActions">'+actions+'</div></section>';
  }else{
    page+='<section class="khFSide"><div class="scroll">'+(slot?'<div class="khFBar"><b>'+khFitLabel(slot)+' · 空位</b><button data-khf="toBag" class="gold">去背包 ›</button></div>':'')+khFitStats(st)+'</div>'+khFitActions()+'</section>'
  }
  return page+'</div>'
}
// 试穿估值和「换上更好的」是同一把尺子：单件分加套装效果的实测值，所以箭头亮着的不会写成变弱。
// 木桩核对：拆掉六件效果的散件 75 次，方向全对，一半误差在 0.6% 以内，所以只写整数。
// 坦克、治疗没有量过，橙装和稀有的特效、两阶套装混搭也估不准，这些不写数。piece 是换到 slot 上的那一件实物。
function khFitDamage(ch,eq,piece,slot){
  const key=ch.cls+khSpec(ch)?.ti;if(!KH_STAT_W[key])return '';
  const me={...ch,eq,...(piece&&ch.khGear?{khGear:{...ch.khGear,eq:{...ch.khGear.eq,[slot]:piece}}}:{})};
  const fx=id=>ITEM[id]?.effect&&!khSealed(ITEM[id]);
  if(SLOTS.some(s=>eq[s]!==ch.eq[s]&&(fx(eq[s])||fx(ch.eq[s]))))return '';
  const a=khSuitCounts(ch),b=khSuitCounts(me),mixed=c=>c[3]<4&&[1,2,3].filter(t=>c[t]>1).length>1;
  if([1,2,3].some(t=>a[t]>>1!==b[t]>>1)&&(mixed(a)||mixed(b)))return '';
  const sum=c=>SLOTS.reduce((n,s)=>n+(c.eq[s]?itemScore(khWornItem(c,s),c):0),0);
  const delta=(sum(me)-sum(ch))/KH_SUIT_PT+khSuitWorth(key,b)-khSuitWorth(key,a),n=Math.round(Math.abs(delta));
  if(!delta)return '';
  return '<div title="按木桩实测估算，连套装效果一起算" class="'+(!n?'dim':delta>0?'ok':'bad')+'">'+(n?'总伤害约 '+(delta>0?'+':'-')+n+'%':'总伤害差不到 1%')+'</div>'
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
// 换核心橙装会连带动两格，把换上的、换下的各自加总，对比的就是真正的变化
function khGearSum(ch,ids){
  const out={il:0,pow:0,sta:0,arm:0,green:{}};
  for(const id of ids){
    const it=khGearView(ITEM[id],ch);if(!it)continue;
    for(const k of ['il','pow','sta','arm'])out[k]+=it[k]||0;
    for(const [k,v] of Object.entries(it.green||{}))out.green[k]=(out.green[k]||0)+v;
  }
  return out;
}
function khFitSelected(){
  const [kind,n,choose,expected]=(ITEM_SEL||'').split(':'), i=kind==='b'&&(!expected||CH.bag[+n]===expected)?Number(n):-1;
  const id=CH.bag[i],it=ITEM[id],base=it&&khSlotBase(it.slot);
  const options=base==='ring'||base==='trinket'?[base,base+'2']:[base];
  const slot=it?(options.includes(choose)?choose:khEquipSlot(CH,it)):'';
  return {i,id,it,options,slot,old:ITEM[CH.eq[slot]]}
}
/* @include ui/bag.js */
function khFitBagPage(st,up){return khBag.page(up)}
function khFitBagDetails(){
  const {i,id,it,options,slot,old}=khFitSelected(),lock=khGearLocked(CH);
  let h='';
  if(!it){
    h+='<div class="scroll khFEmptyBag"><div class="kaJourney">'+khBagVignette()+
      '<b>行囊</b><strong>余 '+Math.max(0,khBagCap(CH)-CH.bag.length)+' 格</strong>'+
      '<i><u style="width:'+Math.min(100,100*CH.bag.length/khBagCap(CH))+'%"></u></i></div>'+
      '<p class="kaLegend" style="display:grid;grid-template-columns:repeat(2,20px minmax(0,1fr))">'+
      '<span class="ok">拍</span>可拍卖<span class="gold">拾</span>拾取绑定'+
      '<span class="gold">绑</span>已绑定<span class="gold">藏</span>方案保护'+
      '<span class="gold">待</span>洗练待选<span class="ok">↑</span>可提升</p>'+
      '<p>点装备看详情、试穿。仅标「拍」可上架。</p>'+
      '<p>换装保护指定装备，卖杂物保留紫装和橙装。</p></div>'+khFitActions();
  }else{
    // 同类橙装穿在别的格子：能替下来就算能穿，背包放不下另外写明
    const piece=khGearTrade.bagAt(CH,i),worn=khGearTrade.equipped(CH,slot);
    const from=khOrangeClash(CH,it,slot),plan=from?khOrangePlan(CH,id,slot,i):null;
    const use=mayEquip(CH,it),dupe=old?.id===id&&(!piece||piece.uid===worn?.uid),can=from?!!plan:khCanSlot(CH,it,slot),spare=khFitSpares(CH,id,i),protect=khFitProtected(CH,id)&&!spare;
    const tip=!canUse(CH.cls,it)?'职业不符':!use?(it.minLv||it.lv||40)+' 级可穿':dupe?'已穿同款':!can?from?'背包已满':'同款限一件':lock?'战斗中':from?'替换':'装备';
    const cmp=!can||dupe?'':plan?khFitDelta(CH,khGearSum(CH,[id,plan.fill]),khGearSum(CH,[old?.id,plan.out])):khFitDelta(CH,khBagItem(CH,i),khWornItem(CH,slot));
    const loss=khSetLoss(CH,it)||khOrangeCaution(CH,it);
    const suit=khSetUp(CH,id),wait=suit?0:khSetWait(CH,it);
    const together=suit?'<div class="ok">T'+it.setTier+' 攒到 '+suit+' 件，点「换上更好的」一次换好。</div>':wait?'<div class="gold">T'+it.setTier+' 再攒 '+wait+' 件就整套换上，先别分解。</div>':'';
    const sealed=khSealed(it);
    const compare=use?'<div class="khFCompare">'+
        (options.length>1?'<div class="khFToggle">'+options.map(s=>'<button data-khpair="'+s+'" class="'+(slot===s?'on':'')+'">'+khFitLabel(s)+'</button>').join('')+'</div>':'')+
        (old?'<div>对比　'+itName(old.id)+'</div><div class="khFSource">身上这件　'+khGearBindLabel(worn)+'</div>':'')+(from?'<div>'+khOrangeSwapLine(CH,it,slot,i)+'</div>':'')+together+(cmp?khFitDamage(CH,plan?.eq||{...CH.eq,[slot]:id},plan?null:piece,slot):'')+cmp+(loss?'<div class="bad">'+(suit?'只换这一件，':'')+loss+'</div>':'')+'</div>':'';
    h+='<div class="scroll kaEquip" style="--tone:'+QCOL[it.q]+'"><div class="kaItemIcon">'+cvs('data-it="'+id+'"',42)+'</div>'+khGearInfo(CH,it,{short:true,brief:true,compare,piece})+
      (sealed?'':it.khOrange?'<div class="khFSeal">每件橙装只给一次，不能卖也不能分解</div>':piece?.pending?'<div class="khFSeal">选定洗练结果后才能出售</div>':protect?'<div class="khFSeal">换装方案已保护这件装备，不能出售</div>':spare?'<div class="khFSeal">换装有同款可用，这件可卖给商人。</div>':'')+'</div>'+
      '<div class="khFActions">'+(use?'<button class="btn sm" data-khf="wear"'+(can&&!dupe&&!lock?'':' disabled')+'>'+tip+'</button>':'<span class="bad">'+tip+'</span>')+
      '<button class="btn sm" data-khf="try">试穿</button><button class="btn sm" data-khf="sell"'+(protect||sealed||it.khOrange||piece?.pending?' disabled':'')+'>'+(sealed?'封存中':it.khOrange?'橙装不能卖':'卖 '+it.price)+'</button></div>'
  }
  return h
}
function khFitBack(){
  buildMenu();uiShow('menu');
  const grid=$('.khFGrid'),selected=$('.khFItem.active');
  if(grid&&selected&&grid.offsetParent&&selected.offsetTop+selected.offsetHeight>grid.clientHeight)grid.scrollTop=Math.max(0,selected.offsetTop-grid.clientHeight*.45);
}
function khFitNotice(msg,back=khFitBack){
  KhPlate.page('换装',{bg:'wear',cap:'行头',seal:'提醒'},esc(msg),[{t:'返回',fn:back}])
}
function khFitPreview(wearer,it,slot){
  if(!mayEquip(CH,it)||!khCanSlot(wearer,it,slot))return '';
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
function khFitTry(it,slot,piece){
  // 试穿只在局部副本替换槽位，跨职业物品换用相符的纸娃娃。
  const mine=canUse(CH.cls,it),cls=mine?CH.cls:CLS_ALL.find(c=>canUse(c,it))||CH.cls;
  // 同类橙装穿在别的格子时，照真换上以后的样子算
  const from=mine&&khOrangeClash(CH,it,slot),plan=from&&khOrangePlan(CH,it.id,slot);
  const eq=mine?{...(plan||CH).eq}:{};
  if(from&&!plan)delete eq[from];
  eq[slot]=it.id;
  const wearer={...CH,eq,cls}, a=khSetInfo(wearer,it);
  const h=khPlateBeside(khPlateFig('stage',cvs('id="khTrialGear"',150,212),mine?'试穿':clsN(cls,CH.fac)+'试穿'),
    '<div class="ktSilk khFTry"><div class="khFTryIt" style="--tone:'+QCOL[it.q]+'">'+cvs('data-it="'+it.id+'"',44)+'</div>'+khGearInfo(CH,it,{allSet:true,piece,preview:true})+khFitPreview(wearer,it,slot)+
    '<div class="dim">'+(mine?'试穿不会更换身上装备':'试穿职业　'+clsN(cls,CH.fac))+'</div></div>');
  const buttons=[];
  if(a)buttons.push({t:'整套试穿',fn:()=>khSetsPage(()=>khFitTry(it,slot,piece),it.setTier,cls,it.slot,!!it.heroic)});
  if(typeof khCollectionPage==='function')buttons.push({t:'查看图鉴',fn:()=>khCollectionPage(()=>khFitTry(it,slot,piece),it.legend||it.khOrange?'legend':it.setTier?'set':'item',it.id)});
  buttons.push({t:'返回',fn:khFitBack});
  popup('试穿',h,buttons);
  const cv=$('#khTrialGear');if(cv?.getContext)khFitPortrait(cv,WEAR.look(cls,CH.race,CH.fac,eq,mine?CH:{sex:CH.sex}))
}
// 方案里那一身的样子
function khFitPlanLook(cv,i){
  const p=CH.khFits?.[i];
  if(p&&cv?.getContext)khFitPortrait(cv,khDressPreview(CH,WEAR.look(CH.cls,CH.race,CH.fac,p.eq,khFitBranch(p)?{...khLegendFormView(ITEM[p.eq.weapon],i),sex:CH.sex}:CH)));
}
function khFitChooser(msg=''){
  const locked=khGearLocked(CH);
  const rows=KH_FIT_NAMES.map((title,i)=>{
    const p=CH.khFits?.[i],same=khFitMatch(CH,p);
    const now=p&&SLOTS.filter(s=>p.eq[s]).length||0;
    const saved=p&&SLOTS.filter(s=>p.eq[s]&&hasItem(CH,p.eq[s])).length||0;
    const il=p?Math.round(SLOTS.reduce((n,s)=>n+(ITEM[p.eq[s]]?.il||0),0)/SLOTS.length*10)/10:0;
    const build=khFitBuild(CH,p),cost=build&&khFitTrain(CH,p)?.cost;
    return '<section class="khFPlan'+(same?' current':p?'':' empty')+'">'+khPlateFig('wear',p?cvs('id="khFitPortrait'+i+'"',120,116):'<i>＋</i>',p?build?'主修'+TREE[CH.cls][build.ti].n:'':'空方案')+
      (same?'<i class="ktSeal">身\n上</i>':'')+
      '<div class="khFPlanText"><b>'+esc(p?.name||title)+'</b><span>'+(p?'装等 '+il+' · '+(saved===now?now+' 件':'<span class="bad">缺 '+(now-saved)+' 件</span>'):'还没有记下搭配')+'</span>'+(cost?'<span>换主修 '+cost+' 金</span>':'')+'</div>'+
      '<div class="khFPlanDo">'+(p?'<button class="ktRed" data-khapply="'+i+'"'+(same&&khFitBars(CH,p)||locked?' disabled':'')+'>换上</button>':'')+
      '<button class="ktPlank" data-khedit="'+i+'">'+(p?'管理':'保存当前')+'</button></div></section>'
  }).join('');
  const linked=CH.khFits?.some(khFitBranch);
  const note=msg||(locked?'战斗中无法切换装备，可以保存当前搭配。':linked?
    (CH.khRogueTrial?'刺客预设会一起换上装备、天赋和两套默认技能栏。':
     CH.khPriestTrial?'牧师预设会一起换上装备、天赋和两套默认技能栏。切换职责请先回城。':
     CH.khPaladinTrial?'骑士预设会一起换上装备、天赋和两套默认技能栏。切换职责请先回城。':
     CH.khHunterTrial?'猎人预设会一起换上装备、天赋和两套默认技能栏。':'战士预设会一起换上装备、天赋和两套默认技能栏。切换坦克和输出职责请先回城。'):
    '换上时主修和技能栏一起换，换主修花一次洗点的钱。');
  popup('换装方案','<div class="khFPlans">'+rows+'</div><p class="khFPlanNote">'+esc(note)+'</p>',[{t:'返回',fn:khFitBack}]);
  for(let i=0;i<3;i++)khFitPlanLook($('#khFitPortrait'+i),i);
  for(const b of $$('#pbody [data-khapply]'))b.onclick=()=>{
    const i=+b.dataset.khapply,linked=khFitBranch(CH.khFits?.[i])||khFitBuild(CH,CH.khFits?.[i]);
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
    sfx('loot');khFitBack();
    if(r.off)toast('这套方案没存通用橙装，「'+ITEM[r.off].n+'」放回背包了')
  };
  for(const b of $$('#pbody [data-khedit]'))b.onclick=()=>khFitEdit(+b.dataset.khedit)
}
function khFitEdit(i){
  const saved=CH.khFits?.[i],eq=saved?saved.eq:CH.eq;
  const show=SLOTS.filter(s=>eq[s]&&ITEM[eq[s]]);
  const rows=show.map(s=>'<span style="--tone:'+QCOL[ITEM[eq[s]].q]+'">'+cvs('data-it="'+eq[s]+'"',24)+itName(eq[s])+'</span>').join('');
  const h=khPlateBeside(khPlateFig('wear',cvs('id="khFitSaved"',150,206),saved?saved.name:'身上这套'),'<label class="khFName">方案名<input id="khFitName" maxlength="8" value="'+esc(saved?.name||KH_FIT_NAMES[i])+'"></label>'+
    '<div class="khFPlanNote">'+(khFitBranch(saved)?clsN(CH.cls)+'预设。覆盖后改记你现在的装备、主修和技能栏。':(saved?'覆盖时记下现在的装备':'记下现在的 '+show.length+' 件装备')+'、主修和技能栏。')+'</div>'+
    '<div class="ktSilk khFSaved">'+(rows||'<span class="dim">空</span>')+'</div>');
  const back=()=>khFitChooser(),buttons=[];
  const name=()=>$('#khFitName').value.trim().slice(0,8)||KH_FIT_NAMES[i];
  if(saved){
    buttons.push({t:'改名',fn:()=>{saved.name=name();saveGame();back()}});
    buttons.push({t:'移除方案',fn:()=>{
      KhPlate.page('移除方案',{bg:'wear',cap:saved.name,seal:'移除'},khPlateOn(cvs('id="khFitGone"',150,176),'plHost')+
        '<div class="note">移除「'+esc(saved.name)+'」的搭配记录，保留全部装备。</div>',[
        {t:'确认移除',fn:()=>{CH.khFits[i]=null;saveGame();back()}},{t:'取消',fn:()=>khFitEdit(i)}]);
      khFitPlanLook($('#khFitGone'),i)
    }});
  }
  buttons[saved?'push':'unshift']({t:saved?'覆盖为当前':'保存',big:!saved,fn:()=>{
    if(!khFitSave(CH,i,name())){sfx('fail');khFitChooser('身上没有装备可以保存。');return}
    saveGame();sfx('loot');khFitChooser('已保存「'+CH.khFits[i].name+'」。')
  }},{t:'取消',fn:back});
  popup(saved?'管理方案':'保存方案',h,buttons);
  if(saved)khFitPlanLook($('#khFitSaved'),i);
  else{const cv=$('#khFitSaved');if(cv?.getContext)khFitPortrait(cv,heroLook(CH))}
}
function khFitBind(B,scope=B){
  const owner=CH,bag=MENU_TAB==='bag',scene=G;
  const active=b=>CH===owner&&scene===G&&b.isConnected&&!b.disabled&&(!bag||MENU_TAB==='bag'&&SCREEN==='menu');
  if(bag&&scope===B)khBag.bind(B);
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
    paintIcons(side);
    khFitBind(B,side)
  };
  const update=(sound='loot')=>{ITEM_SEL=null;saveGame();if(G)syncHero();sfx(sound);redraw()};
  for(const b of scope.querySelectorAll('[data-khslot]'))b.onclick=()=>{
    const val='e:'+b.dataset.khslot;
    ITEM_SEL=ITEM_SEL===val?null:val;sfx('click');redraw();
  };
  for(const b of scope.querySelectorAll('[data-khbag]'))b.onclick=()=>{
    if(!active(b))return;
    if(CH.bag[+b.dataset.khbag]!==b.dataset.gearId){ITEM_SEL=null;return redraw()}
    const val='b:'+b.dataset.khbag;
    ITEM_SEL=ITEM_SEL?.split(':').slice(0,2).join(':')===val?null:val+'::'+b.dataset.gearId;sfx('click');inspect();
  };
  for(const b of scope.querySelectorAll('[data-khpair]'))b.onclick=()=>{
    if(!active(b))return;
    const {i,id}=khFitSelected();if(!id)return redraw();
    ITEM_SEL='b:'+i+':'+b.dataset.khpair+':'+id;sfx('click');inspect();
  };
  for(const b of scope.querySelectorAll('[data-goset]'))b.onclick=()=>{
    const {goset,slotname,setcls}=b.dataset,it=khFitSelected().it||ITEM[CH.eq[slotname]];
    sfx('click');khSetsPage(khFitBack,+goset,setcls||CH.cls,slotname,!!it?.heroic);
  };
  for(const b of scope.querySelectorAll('[data-khf]'))b.onclick=()=>{
    if(bag&&!active(b))return;
    const {it,slot,i,id,old}=khFitSelected(),command=b.dataset.khf;
    if(['wear','try','sell'].includes(command)&&!it){ITEM_SEL=null;return redraw()}
    const take=()=>{
      if(CH!==owner||G!==scene)return;
      if(CH.bag[i]===id&&equip(CH,i,slot)){uiShow('menu');update()}
      else khFitNotice('当前无法换上这件装备。')
    };
    switch(command){
      case 'piece':{
        if(!active(b))return;
        const p=bag?khGearTrade.bagAt(CH,i):khGearTrade.equipped(CH,(ITEM_SEL||'').slice(2));
        if(!p||p.uid!==b.dataset.piece)return redraw();
        khWorkshopGuide('reforge',p.uid);break
      }
      case 'tidy':khWorkshop();break;
      case 'expand':khWorkshopGuide('shop');break;
      case 'fits':khFitChooser();break;
      case 'vanity':khVanityPage(khFitBack);break;
      case 'dress':khDressScreen(khFitBack);break;
      case 'book':khCollectionPage(khFitBack);break;
      case 'orange':{
        // 选中的是橙装就看它，没选就看身上的，都没穿看当前主修那件
        const cur=ITEM_SEL?.startsWith('e:')?ITEM[CH.eq[ITEM_SEL.slice(2)]]:it;
        khCollectionPage(khFitBack,'legend',(cur?.khOrange?cur:khOrangeWorn(CH)||khOrangeWorn(CH,true))?.id||khOrangeId(CH.cls,khSpec(CH)?.ti??0));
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
        if(current.legend&&!khSealed(current)||bonus)KhPlate.page('卸下装备',{bg:'wear',it:current.id,cap:SLOT_N[current.slot]||'行头',seal:'卸下'},'卸下 '+itName(current.id)+' 后，<span class="bad">'+
          (bonus?'「'+set.name+'」'+bonus.n+' 件效果将失效。':'传说特效将失效。')+'</span>',[
          {t:'确认卸下',big:1,fn:off},{t:'取消',fn:khFitBack}
        ]);else off();
        break
      }
      case 'stats':popup('详细属性',khStatSheet(CH),[{t:'返回',fn:khFitBack}]);break;
      case 'best':{
        const log={},n=equipBest(CH,log);
        if(n||log.sold)update();else sfx('fail');
        const say=[n?'换上 '+n+' 件':'',log.sold?'卖掉 '+log.sold+' 件杂物，得 '+num(log.gold)+' 金':'',log.left?'背包满了，还有更好的在待领取':''].filter(Boolean);
        if(say.length)toast(say.join('　'));
        break
      }
      case 'junk':{
        const junk=()=>CH.bag.filter(x=>isJunk(CH,x));
        const items=junk(),total=items.reduce((sum,x)=>sum+ITEM[x].price,0);
        if(!items.length)return redraw();
        let pending=true;
        KhPlate.page('卖掉杂物',{bg:'stone',it:items,cap:'一并卖掉',seal:'出售'},'<div class="note">出售 '+items.length+' 件杂物。换装方案保护的装备会保留，出售后无法买回。</div><div class="plLine">获得<em>'+num(total)+' 金币</em></div>',[
          {t:'确认出售',big:1,fn:()=>{
            if(!pending||CH!==owner||G!==scene||SCREEN!=='pop')return;
            pending=false;
            if(junk().join('|')!==items.join('|'))return khFitNotice('背包有变化，请重新检查杂物。');
            sellJunk(CH);uiShow('menu');update('coin')
          }},
          {t:'取消',fn:()=>{pending=false;khFitBack()}}
        ]);
        break
      }
      case 'try':khFitTry(khBagItem(CH,i),slot,khGearTrade.bagAt(CH,i));break;
      case 'sell':{
        let pending=true;
        const sell=()=>{
          if(!pending||CH!==owner||G!==scene)return;
          pending=false;
          if(CH.bag[i]!==id||khFitSelected().i!==i||!sellAt(CH,i,true))return khFitNotice('物品已变动或受保护。');
          uiShow('menu');update('coin')
        };
        if(it.q>=3||it.effect||it.khRare)KhPlate.page('出售装备',{bg:'shop',it:id,cap:'出售',seal:'出售'},'<div class="note">卖掉「'+itName(id)+'」？出售后无法买回。</div><div class="plLine">获得<em>'+num(it.price)+' 金币</em></div>',[
          {t:'确认出售',big:1,fn:sell},{t:'取消',fn:()=>{pending=false;khFitBack()}}
        ]);else sell();
        break
      }
      case 'wear':{
        const loss=khSetLoss(CH,it)||khOrangeCaution(CH,it);
        if(loss||old?.legend&&!khSealed(old))KhPlate.page('确认换装',{bg:'wear',it:old?[old.id,id]:id,cap:'换上',seal:'换装'},(old?'换下 '+itName(old.id)+'，':'')+'穿上 '+itName(id)+'。<br><span class="bad">'+(loss||'原传说装备的特效将失效。')+'</span>',[
          {t:'确认更换',big:true,fn:take},{t:'取消',fn:khFitBack}
        ]);else take();
        break
      }
    }
  }
}

/* 立绘只缓存最近一套外观。按非透明像素取边框，让长杖、弓梢和披风在窄屏也完整可见。 */
let khFitImage=null;
function khFitPortrait(cv,look){
  const pending=khDressRepaint(cv,look,()=>khFitPortrait(cv,look));
  if(!khFitImage||khFitImage.look!==look){
    const img=khFitImage?.img||document.createElement('canvas');
    const w=img.width=500,h=img.height=460;
    const src=img.getContext('2d',{willReadFrequently:true});
    const pose={t:1.2,portrait:true,s:4.2,dir:1};
    if(look.dress!==4||!khPeach.draw(src,232,414,pose.s,pose))FIG.draw(src,232,414,look,pose);
    const pixels=src.getImageData(0,0,w,h).data;
    let x0=w,x1=0,y0=h,y1=0;
    for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
      if(pixels[(y*w+x)*4+3]<8)continue;
      if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
    }
    khFitImage={look:pending?null:look,img,x:x0-3,y:y0-3,w:x1-x0+7,h:y1-y0+7}
  }
  const {img,x,y,w,h}=khFitImage,ctx=cv.getContext('2d'),s=Math.min(cv.width*.95/w,cv.height*.92/h);
  ctx.clearRect(0,0,cv.width,cv.height);
  ctx.drawImage(img,x,y,w,h,(cv.width-w*s)*.5,(cv.height-h*s)*.53,w*s,h*s)
}

