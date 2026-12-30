/* 十人团本 · 山海衣冠。首领只决定部位，职业决定形制。装备和套装进度均由角色原有的 eq、bag 派生。 */
const KH_WARDROBE = {
  3:{dg:'night',il:KH_NIGHT_IL},
  1:{dg:'youdu',il:[46,46,46,47,47,47,48,48]},
  2:{dg:'tianqing',il:[50,50,51,51,52,52,53,53]}
};
const KH_WEAVE_PARTS = ['hands','feet','shoulder','legs','head',null,null,'chest'];
const KH_PATTERN = {
  warrior: [
    ['狱门守','玄铁沉如山，钟鸣不动。','65544d 282330 d29a58 f18b36','斩枷'],
    ['不周柱','天柱虽折，持盾者犹立。','60697b 252b3f c99759 94dfcd','擎天']
  ],
  paladin: [
    ['照幽','灯照重泉，引迷途者归。','534452 2b2232 e3ac5e ffb43b','引魂'],
    ['扶桑曙','扶桑初晞，金乌振羽。','b48345 5f3139 ffdf89 f6a237','曜灵']
  ],
  hunter: [
    ['穷奇翼','风卷狱门，远听弦鸣。','65613a 393027 dea359 d97548','破风'],
    ['垂天羽','长云为羽，乘风九万里。','35616b 1c293d d0b471 74c6b5','逐云']
  ],
  rogue: [
    ['无面','来时无影，去时无声。','31505e 171b2a c79a61 83cdbd','隐月'],
    ['九曲鳞','九首同游，曲水藏锋。','504563 221f35 cdb98c 67c99d','流毒']
  ],
  priest: [
    ['还魂歌','白泽衔芝，叩开幽关。','87ad92 415756 f6e2ae b4e8c7','招魂'],
    ['甘霖','渊底一滴，洒向人间。','5b89a8 283e60 f7d693 8be7f1','润泽']
  ],
  mage: [
    ['双烛','鸓鸟衔火，明灭成双。','733044 2e1b31 e9ae59 ff9145','焚星'],
    ['共工潮','水叩天门，霜华落地。','5082ad 283452 eac488 a2eee6','回澜']
  ]
};
const KH_TIERS=DUNGEON.night?[1,2,3]:[1,2];
const KH_DAWN={
  warrior:['守夜誓约','旧桥已断，最后一人仍在守望。','3d4058 201f32 e4b875 cb3943','残阳重剑'],
  paladin:['白银烛台','只要还有人举着火，黑夜终将过去。','cfd5ec 454560 f2cd86 ffd069','黎明之锤'],
  hunter:['逐月猎手','听风辨翼，追猎至月落。','454969 24243b b7c7e3 73c5f2','弦月长弓'],
  rogue:['鸦羽密约','没有一只渡鸦会出卖同伴。','3f394f 17182c b29380 e94e4c','鸦喙'],
  priest:['晨祷颂歌','黎明之前，总有人为归人歌唱。','eab9ae 773755 fdd888 f482a7','圣坛烛火'],
  mage:['星火余烬','燃尽群星，换回清晨第一缕微光。','524586 211d41 ecc980 f9b24d','暮星之杖']
};
for(const cls of CLS_LIST)KH_PATTERN[cls].push(KH_DAWN[cls]);
const KH_SET_BOSS = {};
for (const tier of KH_TIERS) {
  const data = KH_WARDROBE[tier], stages = DUNGEON[data.dg].stages;
  data.slots=KH_WEAVE_PARTS.slice();
  stages.forEach(({boss,bn},i) => {
    const slot = data.slots[i], source = bn || MOB[boss].n.split(' · ').pop();
    if(!slot)return;
    const by = KH_SET_BOSS[boss] = {};
    for (const cls of CLS_LIST) {
      const c = CLS[cls], [name,poem,colors] = KH_PATTERN[cls][tier-1], id = 'set'+tier+'_'+cls+'_'+slot;
      const pal = colors.split(' ').map(s => '#'+s), at = c.at, sub = {cloth:'',leather:'2',plate:'3'}[at];
      const shape = tier===1 ? {head:'r0',hands:'r1',feet:'r1',legs:'r2',chest:'r4'} : {head:'q7',hands:'q4',feet:'q1',legs:'q2',chest:'q8'};
      const model = shape[slot] ? shape[slot]+'_'+slot+sub : '';
      const suffix = {head:at==='plate'?'盔':'冠',hands:'护手',feet:'履',legs:'护腿',chest:at==='cloth'?'袍':'甲',shoulder:at==='cloth'?'肩帛':'肩甲'}[slot];
      const it = {id,n:name+'·'+suffix,q:3,il:data.il[i],lv:40,slot,at,from:boss,d:poem,source,setTier:tier,setCls:cls,look:{pal,u:model}};
      addItem(it); by[cls]=id;
    }
  });
  // 旧存档中的武器、戒指与饰品保留原 id 和形制。改为独立职业散件，不再占用套装部位。
  for(const cls of CLS_LIST){
    const c=CLS[cls], [name,poem,colors,weapon]=KH_PATTERN[cls][tier-1];
    const arms=tier===1?{sword:'r4',mace:'r4',bow:'r2',dagger:'r2',staff:cls==='priest'?'r3':'r6'}:{sword:'q6',mace:'q7',bow:'q7',dagger:'q7',staff:cls==='priest'?'q3':'q5'};
    for(const [slot,i,n] of [['ring',tier===3?6:1,name+(tier===3?'·王冠戒指':'遗戒')],['trinket',tier===3?5:4,name+(tier===3?'·回声饰品':'玉佩')],['weapon',cls==='priest'||cls==='mage'?5:cls==='paladin'||cls==='warrior'?7:6,weapon]]){
      const {boss,bn}=stages[i], id='set'+tier+'_'+cls+'_'+slot, pal=colors.split(' ').map(s=>'#'+s);
      const it={id,n,q:3,il:data.il[i],lv:40,slot,from:boss,source:bn||MOB[boss].n.split(' · ').pop(),d:poem,
        legacyWeave:tier,setCls:cls,look:{pal,u:slot==='weapon'?arms[c.wt]+'_'+c.wt:''}};
      if(slot==='weapon')it.wt=c.wt;
      if(slot==='trinket')it.crit=tier===1?5:6;
      addItem(it); DROP[boss].push(it)
    }
  }
}
function khSetDrop(boss,cls,heroic=false) {
  const id=KH_SET_BOSS[boss]?.[cls] || '';
  return heroic?khHeroItemId(id):id;
}
function khSetCount(ch,tier,cls=ch.cls) {return khSuitCounts(ch,cls)[tier]||0}
// 换代只用身上和背包里真实可穿的同阶六个部位。掷点时可额外预览当前这件。
// 同阶普通、英雄可以混穿，每个部位优先保留英雄件。英雄 T2 和普通 T3 可能同装等。
function khFullSetUpgrade(ch,tier,extra){
  if(ch.lv<40||!(tier>1))return null;
  const parts=KH_WEAVE_PARTS.filter(Boolean),best={};
  if(!parts.some(s=>ITEM[ch.eq[s]]?.setTier<tier))return null;
  for(const s of parts){
    const old=ITEM[ch.eq[s]];
    if(old?.setTier>tier)return null;
    if(old?.setTier===tier)best[s]=old;
  }
  for(const id of [...ch.bag,extra]){
    const it=ITEM[id];
    if(it?.setTier!==tier||!khCanSlot(ch,it,it.slot))continue;
    if(!best[it.slot]||it.il>best[it.slot].il)best[it.slot]=it;
  }
  const changes=[];
  for(const s of parts){
    const it=best[s],old=ITEM[ch.eq[s]];
    if(!it)return null;
    if(it===old)continue;
    // 散件仍按单件规则保护特殊装备。只豁免跨代换套时的单件掉档与同装等限制。
    if(old?.setTier?it.il<old.il:!khSingleUp(ch,it.id))return null;
    changes.push(it.id);
  }
  return changes.length?changes:null;
}
function khSetUp(ch,id){
  const tier=ITEM[id]?.setTier;
  return tier>1&&!!khFullSetUpgrade(ch,tier,id)?.includes(id);
}
// 换上 it 以后的件数
function khSuitAfter(ch,it) {
  const c=khSuitCounts(ch),old=ITEM[ch.eq[it.slot]];
  if(old?.setTier&&old.setCls===ch.cls&&khSlotBase(it.slot)===old.slot)c[old.setTier]--;
  if(it.setTier&&it.setCls===ch.cls)c[it.setTier]++;
  return c;
}
function khSetInfo(ch,it) {
  if (typeof it==='string') it=ITEM[it];
  if (!it?.setTier) return null;
  const tier=it.setTier, cls=it.setCls, mine=ch.cls===cls && ch.lv>=40;
  const now=khSuitCounts(ch,cls), then=mine?khSuitAfter(ch,it):now, spec=mine?khSpec(ch):null;
  return {tier,name:KH_PATTERN[cls][tier-1][0],count:now[tier],next:then[tier],source:it.source,
    bonuses:[2,4,6].map((n,i)=>{
      const on=now[tier]>=n?tier:0, to=then[tier]>=n?tier:0;
      return {on,to,...khSuitLines(cls,it.khSuitTi??spec?.ti,tier)[i]};
    })};
}
// 换下套装件会掉效果或掉档时，说清楚掉了什么
function khSetLoss(ch,it) {
  if (typeof it==='string') it=ITEM[it];
  if (!it || ch.lv<40 || !canUse(ch.cls,it) || !ITEM[ch.eq[it.slot]]?.setTier) return '';
  const now=khSuitCounts(ch), then=khSuitAfter(ch,it), ti=khSpec(ch)?.ti;
  const tier=ITEM[ch.eq[it.slot]].setTier;
  for(const n of [6,4,2])if(now[tier]>=n&&then[tier]<n){
    const b=khSuitLines(ch.cls,ti,tier)[n/2-1];
    return '换下将失去 T'+tier+' 套装 '+n+' 件效果 · '+b.name+' · '+b.text;
  }
  return '';
}
function khSetTip(ch,it) {
  const a=khSetInfo(ch,it); if (!a) return '';
  const b=a.bonuses.find(v=>v.to>v.on)||a.bonuses.find(v=>!v.on)||a.bonuses[2];
  return '<span class="gold">T'+a.tier+' 套装 '+a.count+(a.next>a.count?' → '+a.next:'')+'/6</span>　<span class="'+(b.to?'ok':'dim')+'">'+b.n+' 件 · '+b.name+(b.on&&b.to>b.on?' 升到 T'+b.to:'')+' · '+b.text+'</span>';
}
function khApplySets(o,ch,counts) {
  const two=khSuitRank(counts,2),four=khSuitRank(counts,4),six=khSuitRank(counts,6);
  if(two){o.flags.khSuC=counts.slice();o.flags.khSu2=two}
  if(four)o.flags.khSu4=four;
  if(six)o.flags.khSu6=six;
}
/* 图鉴展示全套试穿，不写入角色的装备槽。点击部件可看掉落首领、装等、属性和持有状态。 */
function khSetSummary(ch) {
  const c=khSuitCounts(ch), n=khSuitTotal(c); if(!n)return '';
  const top=c[3]?3:c[2]?2:1;
  return '<button class="khSetLink" data-goset="'+top+'"><b class="gold">已穿 '+n+' 件</b>　<span class="'+(khSuitRank(c,2)?'ok':'dim')+'">'+khSuitActive(c)+'</span>　图鉴 ›</button>';
}
function khSetDesc(ch,it) {
  it=khGearView(it,ch);
  const a=khSetInfo(ch,it);
  return '<b class="q3">'+it.n+'</b>　'+SLOT_N[it.slot]+' · 装等 '+it.il+' · 40 级　'+khItemLines(it,ch)+'<br>'+
    '<button class="khSetLink" data-slotname="'+it.slot+'" data-goset="'+a.tier+'">'+khSetTip(ch,it)+'　<span class="gold">图鉴 ›</span></button>';
}
function khSetsPage(back,tier=1,cls=CH.cls,pick=-1,heroic=!!G?.heroic,ti=khSuitTree(CH,cls)) {
  const data=KH_WARDROBE[tier], dg=DUNGEON[data.dg], list=dg.stages.map(s=>ITEM[khSetDrop(s.boss,cls,heroic)]).filter(Boolean);
  const a=khSetInfo(CH,list[0]), eq={}, worn=it=>CH.eq[it.slot]===it.id;
  if (CH.cls===cls) Object.assign(eq,CH.eq);for (const it of list) eq[it.slot]=it.id;
  if (typeof pick==='string') pick=list.findIndex(it=>it.slot===pick);
  if (!Number.isInteger(pick) || !list[pick]) { pick=list.findIndex(it=>!hasItem(CH,it.id)); if(pick<0)pick=list.length-1 }
  const item=khSuitFormView(list[pick],ti), mine=CH.cls===cls;
  const totals={};
  for(const part of list)for(const [key,n] of Object.entries(khSuitFormView(part,ti).green))totals[key]=(totals[key]||0)+n;
  const attrs=Object.entries(totals).sort((a,b)=>b[1]-a[1]).map(([k,n])=>KH_GREEN_N[k]+' +'+n).join('　');
  const w=Math.max(410,Math.min(640,LW-SAFE.l-SAFE.r-82));
  const tabs=(KH_TIERS.map(t=>'<button class="'+(tier===t?'sel':'')+'" data-khtier="'+t+'">T'+t+'</button>').join('')+
    CLS_ALL.map(k=>'<button class="'+(k===cls?'sel':'')+'" data-khclass="'+k+'">'+clsN(k,CH.fac)+'</button>').join('')+
    '<button data-khsetmode aria-label="切换团本难度" aria-pressed="'+heroic+'" class="'+(heroic?'sel':'')+'">'+(heroic?'英雄':'普通')+' ⇄</button>');
  const counts=khSuitCounts(CH), specs='<div class="khSSpec">'+TREE[cls].map((t,i)=>'<button class="'+(i===ti?'sel':'')+'" data-khti="'+i+'">'+t.n+'</button>').join('')+'</div>';
  const bonus=specs+khSuitLines(cls,ti,tier).map(b=>'<div class="khSB'+(mine&&ti===khSuitTree(CH,cls)&&counts[tier]>=b.n?' active':'')+'"><b>'+b.n+' 件</b><span><i>'+b.name+'</i>'+b.text+'</span></div>').join('');
  const grid=list.map((it,i)=>{
    const status=worn(it)?'已穿':CH.bag.includes(it.id)?'背包':'';
    return '<button class="khSC'+(pick===i?' sel':'')+'" data-khpiece="'+i+'">'+cvs('data-it="'+it.id+'"',34)+
      '<span><b>'+SLOT_N[it.slot]+(status?'<small class="ok">'+status+'</small>':'')+'</b><em>'+it.source+'</em></span></button>';
  }).join('');
  popup('', '<div class="khSets" style="width:'+w+'px"><div class="khSTabs">'+tabs+'</div>'+
    '<div class="khSBody"><button class="khSOpen plPic pl-'+KhPlate.side('stage')+'" data-khpreview>'+cvs('id="khSetModel"',122,122)+'<span>外观预览 ›</span></button><div class="khSStats"><div class="khSName"><b>'+a.name+'</b> <span>'+dg.n+' · 40 级</span><span class="gold">'+(mine?'已穿 '+a.count+'/6':'试穿')+'</span></div>'+
      bonus+'<div class="khSuitTotal"><b>'+TREE[cls][ti].n+' · 同阶普英通算，跨阶独立 · 六件绿字</b>　'+attrs+'</div></div></div><div class="khSGrid">'+grid+'</div>'+
    '<div class="khSDetails"><b class="q3">'+item.n+'</b> · '+item.source+'掉落　<span>'+SLOT_N[item.slot]+' · 装等 '+item.il+'</span>　'+khItemLines(item,CH)+'</div></div>',
    [{t:'返回',fn:back||openDgPick}]);
  const portrait=$('#khSetModel'); if (portrait?.getContext) paintLook(portrait, WEAR.look(cls,CH.race,CH.fac,eq,{...khLegendFormView(ITEM[eq.weapon],ti),sex:CH.sex}),false);
  const choose=(t,c,i,s=c===cls?ti:undefined)=>{sfx('click');khSetsPage(back,t,c,i,heroic,s)};
  for (const b of $$('#pbody [data-khti]')) b.onclick=()=>choose(tier,cls,pick,+b.dataset.khti);
  const mode=$('#pbody [data-khsetmode]');
  if(mode)mode.onclick=()=>{sfx('click');khSetsPage(back,tier,cls,pick,!heroic,ti)};
  const preview=$('#pbody [data-khpreview]');
  if(preview)preview.onclick=()=>{sfx('click');khSetPreview(()=>khSetsPage(back,tier,cls,pick,heroic,ti),tier,cls,6,heroic)};
  for (const b of $$('#pbody [data-khtier]')) b.onclick=()=>choose(+b.dataset.khtier,cls,-1);
  for (const b of $$('#pbody [data-khclass]')) b.onclick=()=>choose(tier,b.dataset.khclass,-1);
  for (const b of $$('#pbody [data-khpiece]')) b.onclick=()=>choose(tier,cls,+b.dataset.khpiece);
}
// 预览与实战共用动作入口。放招期间为挥砍、拉弓、举杖暂时留出空间。
const khExamples={
  warrior:['w_slash','w_bash','w_quake'], paladin:['pl_strike','pl_light','pl_ward'],
  rogue:['r_cut','r_poison','r_exec'], hunter:['h_aim','h_quick','h_rain'],
  mage:['m_bolt','m_ice','m_meteor'], priest:['p_smite','p_mend','p_prayer'],
  warlock:['wl_rot','wl_drain','wl_bolt']
};
function khDemoFrame(c,look,cls,skill,p){
  const {x,y,s}=KH_FUSION.frame(look,288,280,false);
  const plate=cls==='warrior'||cls==='paladin';
  const reserve=plate?.77:cls==='priest'?.85:cls==='rogue'?.90:cls==='mage'?.90:.92;
  const shift=plate?26:cls==='priest'?10:cls==='rogue'?11:0;
  const q=Math.max(0,Math.min(1,p/.22,(1-p)/.20)),ease=q*q*(3-2*q);
  const zoom=s*(.93+(reserve-.93)*ease);
  const act=p?{k:khGestureKind(cls,skill),p,skill,preview:true}:null;
  c.clearRect(0,0,288,280);
  FIG.draw(c,x-shift*ease,y-24-(plate?8*ease:0),look,{t:1.2+p,portrait:true,s:zoom,dir:1,act});
}
// 独立的纸娃娃。只组合白装和指定阶的外观，角色、背包及所选图鉴条目都不改变。
function khSetPreview(back,tier,cls,count=6,heroic=false) {
  const {race,fac}=CH, eq=WEAR.setEq(cls,0,0), prefix='set'+tier+'_'+cls+'_';
  const parts=KH_WEAVE_PARTS.filter(Boolean);
  const piece=slot=>heroic?khHeroItemId(prefix+slot):prefix+slot;
  for(const slot of parts.slice(0,count))eq[slot]=piece(slot);
  if(count)eq.weapon=piece('weapon');
  const look=WEAR.look(cls,race,fac,eq,{sex:CH.sex});
  const examples=khExamples[cls];
  const stage=['初装','2 件','4 件','6 件'];
  const notes=['初装 · 白色装备','2 件 · 纹扣','4 件 · 纹扣与肩饰','6 件 · 职业徽纹与招式特效'];
  const group=(key,options,current,label)=>'<div class="khPicks">'+options.map(v=>
    '<button data-khp'+key+'="'+v+'" aria-pressed="'+(current===v)+'" class="'+(current===v?'sel':'')+'">'+label(v)+'</button>').join('')+'</div>';
  let frame=0;
  function stop(){if(frame)cancelAnimationFrame(frame);frame=0}
  const w=Math.max(436,Math.min(636,LW-SAFE.l-SAFE.r-82));
  popup('', '<div class="khSets khPreview" style="width:'+w+'px">'+
    '<div class="khPStage plPic pl-'+KhPlate.side('stage')+'">'+cvs('id="khPModel"',288,280)+'<span>'+notes[count/2]+'</span></div>'+
    '<div class="khPControls"><div class="khPTitle"><b>'+KH_PATTERN[cls][tier-1][0]+'</b><span>'+khSexLabel(CH)+' · 外观预览</span></div>'+
      group('class',CLS_ALL,cls,c=>clsN(c,fac))+group('tier',KH_TIERS,tier,t=>'T'+t)+group('count',[0,2,4,6],count,n=>stage[n/2])+
      '<div class="khPNote">'+ITEM[eq.weapon].n+' · 武器不计套装件数</div>'+
      '<div class="khPShow"><span>演示招式</span>'+examples.map(id=>'<button class="khPDemo" data-khplay="'+id+'">'+SK[id].n+'</button>').join('')+'</div></div></div>',
      [{t:'返回图鉴',fn:()=>{stop();back()}}]);
  const cv=$('#khPModel'), c=cv.getContext('2d');
  c.scale(2,2);
  const plays=$$('#pbody [data-khplay]');
  function change(t,r,n){stop();sfx('click');khSetPreview(back,t,r,n,heroic)}
  for(const b of $$('#pbody [data-khpclass]'))b.onclick=()=>change(tier,b.dataset.khpclass,count);
  for(const b of $$('#pbody [data-khptier]'))b.onclick=()=>change(+b.dataset.khptier,cls,count);
  for(const b of $$('#pbody [data-khpcount]'))b.onclick=()=>change(tier,cls,+b.dataset.khpcount);
  for(const play of plays)play.onclick=()=>{
    const id=play.dataset.khplay;
    for(const b of plays)b.classList.toggle('playing',b===play)
    stop();sfx('click');
    const start=performance.now();
    function step(now){
      frame=0;
      if(SCREEN!=='pop'||!cv.isConnected)return;
      const p=Math.max(0,(now-start)/(khPoseQuick.has(id)?780:khPoseHeavy.has(id)?1230:1050));
      if(p>=1){play.classList.remove('playing');khDemoFrame(c,look,cls,id,0);return}
      khDemoFrame(c,look,cls,id,p);frame=requestAnimationFrame(step)
    }
    frame=requestAnimationFrame(step)
  };
  khDemoFrame(c,look,cls,examples[0],0)
}
if (typeof document!=='undefined') document.head.insertAdjacentHTML('beforeend', `<style>
.khSOpen{position:relative;display:grid;place-items:end center;flex:none;width:128px;overflow:hidden;border:1px solid #b58c54;border-radius:4px;background-size:cover;background-position:50% 30%}
.khSOpen canvas{position:relative;margin-bottom:22px;filter:drop-shadow(0 4px 5px #000a)}
.khSOpen span{position:absolute;left:0;right:0;bottom:0;padding:7px 0 3px;color:#ffe2a4;font:600 13px/1.3 var(--serif);text-shadow:0 1px 2px #000;background:linear-gradient(transparent,#140c07e6 60%)}
.khSOpen:active,.khPreview button:active{filter:brightness(1.35)}
.khPreview{display:grid;grid-template-columns:minmax(0,1fr) minmax(238px,51%);gap:12px;align-items:stretch}
.khPStage{position:relative;display:grid;place-items:center;min-width:0;overflow:hidden;border:1px solid #b58c54;border-radius:4px;background-color:#1a1410;background-size:cover;background-position:50% 40%}
.khPStage:before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 52%,#ffd98c2e,transparent 62%),linear-gradient(#0b070544,transparent 40%,#0b070599)}
.khPStage canvas{position:relative;width:288px;max-width:100%;height:auto!important;display:block}
.khPStage span{position:absolute;bottom:5px;color:#ffe2a4;font:600 13px var(--serif);text-align:center;text-shadow:0 1px 2px #000}
.khPControls{display:grid;align-content:space-between;gap:7px;min-width:0}
.khPTitle{display:flex;align-items:center;justify-content:space-between;color:#cdb98f;font-size:13px}
.khPTitle b{font:700 20px var(--serif);color:#f2dcad;letter-spacing:2px}
.khPicks{display:grid;gap:5px;grid-template-columns:repeat(3,1fr)}
.khPicks:nth-child(2),.khPicks:nth-child(4){grid-template-columns:repeat(4,1fr)}
.khPicks button,.khPDemo{height:36px;border-radius:4px;font:600 14px var(--serif);touch-action:manipulation}
.khPNote{font-size:13px;text-align:center;color:#c9b793}
.khPShow{display:grid;align-items:center;grid-template-columns:auto 1fr 1fr 1fr;gap:6px;font-size:13px;color:#d8bf92}
.khPDemo.playing{border-color:#ffd985;color:#fff6c5;box-shadow:inset 0 0 8px #ffc75c55}
.khPDemo{height:39px;background:var(--kt-lacquer);color:#ffe9b8;border:1px solid #d9a45a;letter-spacing:1px;box-shadow:0 2px 0 #1a0a08,inset 0 1px #ffe0a04d}
.khSetLink{line-height:18px;text-align:left;font-size:11px;border-bottom:1px dotted #887149}
.khSets{container-type:inline-size;max-width:100%;font-size:13px;line-height:1.4}
.khSTabs{display:flex;gap:4px;margin-bottom:6px}
#ui :is(.khSTabs,.khSSpec,.khPicks) button{min-height:34px;padding:3px 0;font:600 14px/1.2 var(--serif);color:#ebdab9;background:var(--kt-plank);border:1px solid #796044;border-radius:4px}
.khSTabs button{flex:1}
.khSTabs button:nth-child(3){margin-right:6px}
#ui .khSTabs button[data-khsetmode]{flex:0 0 58px;font-size:13px}
#ui .khSets .sel{color:#ffe7af;border-color:#dea85b;background:var(--kt-lacquer)}
.khSBody{display:flex;align-items:stretch;gap:11px}
.khSStats{position:relative;flex:1;min-width:0;padding:5px 11px 6px;border:1px solid #7a5c38;border-radius:4px;background:var(--kt-silk);box-shadow:inset 0 0 14px #0009}
.khSName{display:flex;align-items:center;gap:10px;color:#cdb98f}
.khSName b{font:700 18px var(--serif);letter-spacing:3px;color:#ffe2a4}
.khSName span:last-child{margin-left:auto}
.khSB{display:flex;gap:9px;line-height:1.36;color:#c4b596;align-items:baseline}
.khSB b{font:600 13px var(--serif);color:#c9a970;flex:0 0 auto}
.khSB.active,.khSB.active b{color:#a5dc8c}
.khSB i{font:600 13px var(--serif);color:#ffe2a4;margin-right:6px}
.khSSpec{position:absolute;right:88px;top:4px;display:flex;gap:4px}
#ui .khSSpec button{width:62px;min-height:28px}
.khSName{min-height:30px}
.khSGrid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px;margin:7px 0 6px}
#ui .khSGrid .khSC{display:flex;align-items:center;gap:5px;min-width:0;min-height:44px;padding:3px 4px;text-align:left;color:#ebdab9;border:1px solid #7a5c38;border-radius:4px;background:var(--kt-silk)}
#ui .khSGrid .khSC.sel{border-color:#f0cc82;background:linear-gradient(100deg,#6a3a1d,#3a2215);box-shadow:0 0 0 1px #a8763a}
.khSC canvas{flex:none;border-radius:3px;background:#140f0b;box-shadow:inset 0 0 0 1px #8967417a}
.khSC span{flex:1;min-width:0}
.khSC b{display:flex;align-items:center;justify-content:space-between;white-space:nowrap;font:600 14px var(--serif)}
.khSC small{font:12px var(--serif)}
.khSC em{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#bfae8d;font:12px/1.35 var(--serif)}
.khSuitTotal{line-height:1.45;color:#a9e0b2;border-top:1px solid #5b452c;margin-top:4px;padding-top:3px}.khSuitTotal b{font-weight:600;color:#f0d49a}
.khSDetails{line-height:1.45;color:#d6c8ab}
.khSDetails b{font:700 14px var(--serif)}
@container (max-width:636px){.khSets .khSC{gap:4px;padding:3px}.khSC canvas{width:30px!important;height:30px!important}.khSC b{font-size:13px}.khSC small{font-size:11.5px}}
@container (max-width:560px){.khSSpec{position:static;margin:3px 0}.khSGrid{grid-template-columns:repeat(3,minmax(0,1fr))}#ui .khSTabs button{font-size:13px}#ui .khSTabs button[data-khsetmode]{flex-basis:52px}}
</style>`);

