/* 十人团本 · 山海衣冠。首领只决定部位，职业决定形制。装备和套装进度均由角色原有的 eq、bag 派生。 */
const KH_WARDROBE = {
  3:{dg:'night',il:KH_NIGHT_IL},
  1:{dg:'youdu',il:[46,46,46,47,47,47,48,48]},
  2:{dg:'tianqing',il:[50,50,51,51,52,52,53,53]}
};
const KH_WEAVE_PARTS = ['hands','feet','shoulder','legs','head',null,null,'chest'];
const KH_PATTERN = {
  warrior: [
    ['狱门守','玄铁沉如山，钟鸣不动。','716861 332f35 f1bd6a d55733','斩枷'],
    ['不周柱','天柱虽折，持盾者犹立。','3e637d 192e48 f8dc8d 72d8ee','擎天']
  ],
  paladin: [
    ['照幽','灯照重泉，引迷途者归。','947240 503636 ffdf93 76ddbe','引魂'],
    ['扶桑曙','扶桑初晞，金乌振羽。','ae5332 502138 fcd776 ffa342','曜灵']
  ],
  hunter: [
    ['穷奇翼','风卷狱门，远听弦鸣。','6f7650 31382b e7d18b e77843','破风'],
    ['垂天羽','长云为羽，乘风九万里。','337679 1c3450 e0efc1 61dcec','逐云']
  ],
  rogue: [
    ['无面','来时无影，去时无声。','6c5576 251e36 c5afdb b6df6d','隐月'],
    ['九曲鳞','九首同游，曲水藏锋。','325d6b 192033 b5e7c8 5ad3a4','流毒']
  ],
  priest: [
    ['还魂歌','白泽衔芝，叩开幽关。','5f8276 273943 fff2cc 97e5c4','招魂'],
    ['甘霖','渊底一滴，洒向人间。','6594ab 354b72 fdebc7 90edeb','润泽']
  ],
  mage: [
    ['双烛','鸓鸟衔火，明灭成双。','854352 351e39 f2b869 ed6448','焚星'],
    ['共工潮','水叩天门，霜华落地。','4b689a 22233f 9ad6ee 70ecff','回澜']
  ]
};
/* 2 件提供基础属性，4 件修改技能冷却或消耗，6 件在成功施法时结算回馈。 */
const KH_WEAVE = {
  warrior: [
    [['耐力提高 3%', 'sta', .03], ['盾击冷却缩短 1 秒','cd','w_bash',-1],  ['施放重斩时额外获得 3 点怒气']],
    [['暴击率提高 2 个百分点','crit',.02], ['震地少耗 5 点怒气','cost','w_quake',-.125],  ['每次震地使铁壁和盾反剩余冷却缩短 3 秒']]
  ],
  paladin: [
    [['耐力提高 3%','sta',.03], ['圣疗消耗降低 10%','cost','pl_light',-.10],  ['每次裁决回复 8 点法力']],
    [['法力回复提高 5%','regenK',.05], ['制裁冷却缩短 1 秒','cd','pl_hammer',-1],  ['每次裁决使灼地和普照剩余冷却缩短 1 秒']]
  ],
  hunter: [
    [['暴击率提高 1 个百分点','crit',.01], ['翻滚冷却缩短 1 秒','cd','h_roll',-1],  ['每次速射回复 5 点专注']],
    [['专注回复提高 5%','regenK',.05], ['震箭冷却缩短 1 秒','cd','h_conc',-1],  ['每次瞄射使箭雨和飞蝗剩余冷却缩短 1 秒']]
  ],
  rogue: [
    [['移动速度提高 3%','spdK',.03], ['闪避冷却缩短 2 秒','cd','r_evade',-2],  ['每次处决回复 6 点能量']],
    [['暴击率提高 2 个百分点','crit',.02], ['影步冷却缩短 2 秒','cd','r_step',-2],  ['敌人中毒时，处决额外保留 1 个连击点']]
  ],
  priest: [
    [['法力回复提高 4%','regenK',.04], ['净化冷却缩短 1 秒','cd','p_purify',-1],  ['每次愈合或圣击回复 3 点法力']],
    [['耐力提高 4%','sta',.04], ['群愈消耗降低 10%','cost','p_prayer',-.1],  ['每次抚慰使群愈和回春剩余冷却缩短 1 秒']]
  ],
  mage: [
    [['法力回复提高 4%','regenK',.04], ['瞬步冷却缩短 1 秒','cd','m_blink',-1],  ['每次炎弹回复 4 点法力']],
    [['暴击率提高 2 个百分点','crit',.02], ['断咒冷却缩短 1 秒','cd','m_counter',-1],  ['每次炎弹使坠焰、朱雀、北冥和九霄剩余冷却缩短 1 秒']]
  ]
};
const KH_TIERS=DUNGEON.night?[1,2,3]:[1,2];
const KH_DAWN={
  warrior:['守夜誓约','旧桥已断，最后一人仍在守望。','49577a 1b213e f7c467 e35c3f','残阳重剑',
    ['复仇获得 5% 最大生命的护盾，持续 8 秒','破绽返还 15 点怒气','嗜血额外恢复 3% 最大生命']],
  paladin:['白银烛台','只要还有人举着火，黑夜终将过去。','947044 39253a ffe59b 92e3ff','黎明之锤',
    ['圣光壁垒使制裁冷却缩短 3 秒','圣辉为圣疗目标追加 5% 最大生命的治疗','神圣裁决使灼地冷却缩短 3 秒']],
  hunter:['逐月猎手','听风辨翼，追猎至月落。','486366 182f3a d5bf84 89e79e','弦月长弓',
    ['连射或弱点洞察返还 12 点专注','野性呼唤使扑咬冷却缩短 2 秒','狩猎本能使箭雨或飞蝗冷却缩短 3 秒']],
  rogue:['鸦羽密约','没有一只渡鸦会出卖同伴。','59506c 201833 d5b783 b177fb','鸦喙',
    ['绝影额外保留 1 个连击点','剧毒渗透返还 10 点能量','影返使闪避冷却缩短 4 秒']],
  priest:['晨祷颂歌','黎明之前，总有人为归人歌唱。','688399 2c344a f3db9b 99f1dc','圣坛烛火',
    ['回响额外治疗低血队友 5% 最大生命','圣盾回响使庇护冷却缩短 2 秒','灵魂共鸣恢复 4% 最大法力']],
  mage:['星火余烬','燃尽群星，换回清晨第一缕微光。','5f4778 241b38 e8b575 fe8664','暮星之杖',
    ['焰心炎爆追加本次直接伤害 15% 的余烬','寒冰指使瞬步冷却缩短 3 秒','雷电过载恢复 4% 最大法力']]
};
for(const cls of CLS_LIST){
  KH_PATTERN[cls].push(KH_DAWN[cls].slice(0,4));
  KH_WEAVE[cls].push([['主属性提高 2%'],['可储存的强化延长 1 秒，影返改回 5% 能量上限'],['强化技能获得主系联动，每 12 秒一次']]);
}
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
function khSetCount(ch,tier,cls=ch.cls) {
  if (cls!==ch.cls || ch.lv<40) return 0;
  let n=0; for (const s of SLOTS) { const it=ITEM[ch.eq[s]]; if (it?.setTier===tier && it.setCls===cls && it.slot===s) n++ }
  return n;
}
function khSetInfo(ch,it) {
  if (typeof it==='string') it=ITEM[it];
  if (!it?.setTier) return null;
  const tier=it.setTier, cls=it.setCls, count=khSetCount(ch,tier,cls);
  const worn=ITEM[ch.eq[it.slot]], same=worn?.setTier===tier && worn.setCls===cls;
  const next=count+(ch.cls===cls && ch.lv>=40 && !same?1:0);
  const branch=tier===3&&ch.cls===cls?khSpec(ch):null;
  return {tier,name:KH_PATTERN[cls][tier-1][0],count,next,source:it.source,
    bonuses:KH_WEAVE[cls][tier-1].map(([text],i)=>({n:2*i+2,text:i===2&&branch?KH_DAWN[cls][4][branch.ti]+'（12 秒）':text}))};
}
function khSetLoss(ch,it) {
  if (typeof it==='string') it=ITEM[it];
  const prev=it&&ITEM[ch.eq[it.slot]];
  if (!prev?.setTier || prev.setTier===it.setTier || !canUse(ch.cls,it)) return '';
  const a=khSetInfo(ch,prev), b=a.bonuses.find(v=>v.n===a.count);
  return b?'换下将失去「'+a.name+'」'+b.n+' 件效果 · '+b.text:'';
}
function khSetTip(ch,it) {
  const a=khSetInfo(ch,it); if (!a) return '';
  const b=a.bonuses.find(v=>v.n>a.count)||a.bonuses[2];
  return '<span class="gold">T'+a.tier+' · '+a.name+' '+a.count+(a.next>a.count?' → '+a.next:'')+'/6</span>　<span class="'+(a.next>=b.n?'ok':'dim')+'">'+b.n+' 件 · '+b.text+'</span>';
}
function khApplySets(o,ch,counts) {
  for (const tier of KH_TIERS) {
    const count=counts[tier]; if (count<2) continue;
    if(tier===3){
      o.power=Math.round(o.power*1.02);o.pow=o.power/100;
      if(count>=4)o.flags.khDawn=count;
      continue;
    }
    const list=KH_WEAVE[ch.cls][tier-1];
    for(let i=0;i<2 && count>=2*i+2;i++){
      const [,key,target,value]=list[i];
      if(i===0){if (key==='sta') { o.sta=Math.round(o.sta*(1+target)); o.hpMax=Math.round(CLS[ch.cls].hp*o.sta/100) } else o[key]+=target}
      else for(const id of target.split(' ')){const m=o.mods[id]||(o.mods[id]={}); m[key]=(m[key]||0)+value}
    }
    if(count===6)o.flags.khWeave=tier;
  }
}
// 六件联动只从已消费的强化进入。弹道沿用本次强化的数据，命中时再取实际伤害。
function khDawnUse(g,u,p,id,t,a){
  if(a.bypass&&id==='r_step')gainRes(u,u.resMax*.05);
  if(u.flags.khDawn!==6 || g.t<(p.s.dawnAt||0) || id!==p.d.id&&id!=='h_pierce')return;
  p.s.dawnAt=g.t+12;
  const cut=(k,n)=>{if(u.cds[k]>0)u.cds[k]=Math.max(0,u.cds[k]-n)};
  const heal=(who,k)=>{
    if(!who?.alive)return;
    const busy=p.healing;
    p.healing=true;
    try{healU(g,u,who,who.hpMax*k,1)}finally{p.healing=busy}
  };
  switch(id){
    case 'w_quake': khPathShield(g,u,p,u.hpMax*.05,8,'守夜誓约');break;
    case 'w_cleave': gainRes(u,15);break;
    case 'w_bloodblade': heal(u,.03);break;
    case 'pl_light': if(p.ti===0)cut('pl_hammer',3);else heal(t,.05);break;
    case 'pl_judge': cut('pl_ground',3);break;
    case 'h_quick':case 'h_pierce':gainRes(u,12);break;
    case 'h_bite': cut('h_bite',2);break;
    case 'h_bomb': cut('h_rain',3);cut('h_locust',3);break;
    case 'r_exec': u.cp=Math.min(5,(u.cp||0)+1);break;
    case 'r_poison': gainRes(u,10);break;
    case 'r_step': cut('r_evade',4);break;
    case 'p_prayer': heal(khHolyLow(g,u,u),.05);break;
    case 'p_ward': cut('p_ward',2);break;
    case 'p_drain':case 'm_chain':gainRes(u,u.resMax*.04);break;
    case 'm_pyro': a.data.dawn=true;break;
    case 'm_ice': cut('m_blink',3);break;
  }
  ev(g,{k:'khDawn',u:u.id,name:KH_DAWN[u.cls][0],text:KH_DAWN[u.cls][4][p.ti]});
}
function khDawnEmber(g,u,t,r){
  const amount=(r<0?-r-1:r)*.15;
  if(t.alive&&amount>0)dealDmg(g,u,t,amount,{nocrit:1,raw:1,khExtra:1,khEcho:1});
}
const KH_WEAVE_REFUND = {w_slash:3,pl_strike:8,h_quick:5,r_exec:6,p_mend:3,p_smite:3,m_bolt:4};
// 成功施法时结算一次，不额外跑逐帧或寻敌循环。两个团本的六件效果互斥。
function khSetAfter(u,id,tg) {
  if (u.flags.khWeave===1) {
    const refund=KH_WEAVE_REFUND[id];
    if (refund) gainRes(u,refund);
    return;
  }
  const cut=(k,n=1)=>{if(u.cds[k]>0)u.cds[k]=Math.max(0,u.cds[k]-n)};
  switch(id) {
    case 'w_quake': cut('w_wall',3);cut('w_reflect',3);break;
    case 'pl_strike': cut('pl_ground');cut('pl_dawn');break;
    case 'h_aim': cut('h_rain');cut('h_locust');break;
    case 'r_exec': if(tg && hasBuff(tg,'poison',u.id))u.cp=Math.min(5,(u.cp||0)+1);break;
    case 'p_hot': cut('p_prayer');cut('p_bloom');break;
    case 'm_bolt': cut('m_meteor');cut('m_phoenix');cut('m_abyss');cut('m_storm');break;
  }
}
/* 图鉴展示全套试穿，不写入角色的装备槽。点击部件可看掉落首领、装等、属性和持有状态。 */
function khSetSummary(ch) {
  const buttons=[];
  for (const tier of KH_TIERS) {
    const count=khSetCount(ch,tier); if (!count) continue;
    const name=KH_PATTERN[ch.cls][tier-1][0], active=Math.floor(count/2);
    buttons.push('<button class="khSetLink" data-goset="'+tier+'"><b class="gold">T'+tier+' · '+name+' '+count+'/6</b>　<span class="'+(active?'ok':'dim')+'">'+(active?'已激活 '+active+' 项':'再穿 1 件激活')+'</span>　图鉴 ›</button>');
  }
  return buttons.join('　　 ');
}
function khSetDesc(ch,it) {
  const a=khSetInfo(ch,it);
  return '<b class="q3">'+it.n+'</b>　'+SLOT_N[it.slot]+' · 装等 '+it.il+' · 40 级　'+itStats(it)+'<br>'+
    '<button class="khSetLink" data-slotname="'+it.slot+'" data-goset="'+a.tier+'">'+khSetTip(ch,it)+'　<span class="gold">图鉴 ›</span></button>';
}
function khSetsPage(back,tier=1,cls=CH.cls,pick=-1,heroic=!!G?.heroic) {
  const data=KH_WARDROBE[tier], dg=DUNGEON[data.dg], list=dg.stages.map(s=>ITEM[khSetDrop(s.boss,cls,heroic)]).filter(Boolean);
  const a=khSetInfo(CH,list[0]), eq={}, worn=it=>CH.eq[it.slot]===it.id;
  if (CH.cls===cls) Object.assign(eq,CH.eq);for (const it of list) eq[it.slot]=it.id;
  if (typeof pick==='string') pick=list.findIndex(it=>it.slot===pick);
  if (!Number.isInteger(pick) || !list[pick]) { pick=list.findIndex(it=>!hasItem(CH,it.id)); if(pick<0)pick=list.length-1 }
  const item=list[pick], mine=CH.cls===cls;
  const w=Math.max(410,Math.min(640,LW-SAFE.l-SAFE.r-82));
  const tabs=(KH_TIERS.map(t=>'<button class="'+(tier===t?'sel':'')+'" data-khtier="'+t+'">T'+t+'</button>').join('')+
    CLS_LIST.map(k=>'<button class="'+(k===cls?'sel':'')+'" data-khclass="'+k+'">'+clsN(k,CH.fac)+'</button>').join('')+
    '<button data-khsetmode aria-label="切换团本难度" aria-pressed="'+heroic+'" class="'+(heroic?'sel':'')+'">'+(heroic?'英雄':'普通')+' ⇄</button>');
  const bonus=a.bonuses.map(b=>'<div class="khSB'+(b.n<=a.count?' active':'')+'"><b>'+b.n+' 件</b><span>'+b.text+'</span></div>').join('');
  const grid=list.map((it,i)=>{
    const status=worn(it)?'已穿':CH.bag.includes(it.id)?'背包':'';
    return '<button class="khSC'+(pick===i?' sel':'')+'" data-khpiece="'+i+'">'+cvs('data-it="'+it.id+'"',32)+
      '<span><b>'+SLOT_N[it.slot]+(status?'<small class="ok">'+status+'</small>':'')+'</b><em>'+it.source+'</em></span></button>';
  }).join('');
  popup('', '<div class="khSets" style="width:'+w+'px"><div class="khSTabs">'+tabs+'</div>'+
    '<div class="khSBody"><button class="khSOpen" data-khpreview>'+cvs('id="khSetModel"',104,98)+'<span>外观预览 ›</span></button><div class="khSStats"><div class="khSName"><b>'+a.name+'</b> <span>'+dg.n+' · 40 级</span><span class="gold">'+(mine?'已穿 '+a.count+'/6':'试穿')+'</span></div>'+
      '<div class="dim">'+item.d+'</div>'+bonus+'</div></div><div class="khSGrid">'+grid+'</div>'+
    '<div class="khSDetails"><b class="q3">'+item.n+'</b> · '+item.source+'掉落　<span>'+SLOT_N[item.slot]+' · 装等 '+item.il+'</span>　'+itStats(item)+'</div></div>',
    [{t:'返回',fn:back||openDgPick}]);
  const portrait=$('#khSetModel'); if (portrait?.getContext) paintLook(portrait, WEAR.look(cls,CH.race,CH.fac,eq),false);
  const choose=(t,c,i)=>{sfx('click');khSetsPage(back,t,c,i,heroic)};
  const mode=$('#pbody [data-khsetmode]');
  if(mode)mode.onclick=()=>{sfx('click');khSetsPage(back,tier,cls,pick,!heroic)};
  const preview=$('#pbody [data-khpreview]');
  if(preview)preview.onclick=()=>{sfx('click');khSetPreview(()=>khSetsPage(back,tier,cls,pick,heroic),tier,cls,6,heroic)};
  for (const b of $$('#pbody [data-khtier]')) b.onclick=()=>choose(+b.dataset.khtier,cls,-1);
  for (const b of $$('#pbody [data-khclass]')) b.onclick=()=>choose(tier,b.dataset.khclass,-1);
  for (const b of $$('#pbody [data-khpiece]')) b.onclick=()=>choose(tier,cls,+b.dataset.khpiece);
}
// 预览与实战共用动作入口。放招期间为挥砍、拉弓、举杖暂时留出空间。
const khExamples={
  warrior:['w_slash','w_bash','w_quake'], paladin:['pl_strike','pl_light','pl_ward'],
  rogue:['r_cut','r_poison','r_exec'], hunter:['h_aim','h_quick','h_rain'],
  mage:['m_bolt','m_ice','m_meteor'], priest:['p_smite','p_mend','p_prayer']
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
  const look=WEAR.look(cls,race,fac,eq);
  const examples=khExamples[cls];
  const stage=['初装','2 件','4 件','6 件'];
  const notes=['初装 · 白色装备','2 件 · 纹扣','4 件 · 纹扣与肩饰','6 件 · 职业徽纹与招式特效'];
  const group=(key,options,current,label)=>'<div class="khPicks">'+options.map(v=>
    '<button data-khp'+key+'="'+v+'" aria-pressed="'+(current===v)+'" class="'+(current===v?'sel':'')+'">'+label(v)+'</button>').join('')+'</div>';
  let frame=0;
  function stop(){if(frame)cancelAnimationFrame(frame);frame=0}
  const w=Math.max(436,Math.min(636,LW-SAFE.l-SAFE.r-82));
  popup('', '<div class="khSets khPreview" style="width:'+w+'px">'+
    '<div class="khPStage">'+cvs('id="khPModel"',288,280)+'<span>'+notes[count/2]+'</span></div>'+
    '<div class="khPControls"><div class="khPTitle"><b>'+KH_PATTERN[cls][tier-1][0]+'</b><span>'+RACE[race].n+' · 外观预览</span></div>'+
      group('class',CLS_LIST,cls,c=>clsN(c,fac))+group('tier',KH_TIERS,tier,t=>'T'+t)+group('count',[0,2,4,6],count,n=>stage[n/2])+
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
.khSOpen{display:grid;justify-items:center;flex:none;border-radius:3px}
.khSOpen span{display:block;width:94px;line-height:18px;background:#282016;border:1px solid #836844;border-radius:3px;color:#eed39a;font-size:12px}
.khSOpen:active,.khPreview button:active{filter:brightness(1.35)}
.khPreview{display:grid;grid-template-columns:minmax(0,1fr) minmax(238px,51%);gap:12px;align-items:stretch}
.khPStage{position:relative;display:grid;place-items:center;min-width:0;border:1px solid #594b38;border-radius:4px;background:radial-gradient(ellipse at 50% 40%,#625040,#33281f 54%,#171310)}
.khPStage canvas{width:288px;max-width:100%;height:auto!important;display:block}
.khPStage span{position:absolute;bottom:5px;color:#f0cd85;font:600 13px var(--serif);text-align:center}
.khPControls{display:grid;align-content:space-between;gap:7px;min-width:0}
.khPTitle{display:flex;align-items:center;justify-content:space-between;color:#c5b697;font-size:12px}
.khPTitle b{font:700 20px var(--serif);color:#f2dcad;letter-spacing:2px}
.khPicks{display:grid;gap:5px;grid-template-columns:repeat(3,1fr)}
.khPicks:nth-child(4){grid-template-columns:repeat(4,1fr)}
.khPicks button,.khPDemo{color:#d4c6ac;background:linear-gradient(#2b251f,#191613);border:1px solid #564938;border-radius:3px;font:600 14px var(--serif);height:36px;touch-action:manipulation}
.khPNote{font-size:12px;text-align:center;color:#b4a68e}
.khPShow{display:grid;align-items:center;grid-template-columns:auto 1fr 1fr 1fr;gap:6px;font-size:13px;color:#d8bf92}
.khPDemo.playing{border-color:#ffd985;color:#fff6c5;box-shadow:inset 0 0 8px #ffc75c55}
.khPDemo{height:39px;background:linear-gradient(#833526,#581d17);color:#fce7bf;border-color:#b08a51;letter-spacing:1px}
.khSetLink{line-height:18px;text-align:left;font-size:11px;border-bottom:1px dotted #887149}
.khSets{max-width:100%;font-size:12px;line-height:1.35}
.khSTabs{display:flex;gap:4px;margin-bottom:5px}
.khSTabs button{flex:1;padding:5px 0;font:600 13px var(--serif);color:#c3b695;background:#1b1714;border:1px solid #4e4438;border-radius:3px}
.khSTabs button:nth-child(3){margin-right:6px}
.khSTabs button[data-khsetmode]{flex:0 0 50px;font-size:12px}
.khSets .sel{background:#403021;color:#f9dc8c;border-color:#bd995f}
.khSBody{display:flex;align-items:center;gap:10px;padding:2px 5px;background:radial-gradient(ellipse 78px 72px at 57px 54%,#514034,#251f18 92%,#181511);border:1px solid #453b2d;border-radius:3px}
.khSStats{flex:1;font-size:11.5px}
.khSName{display:flex;align-items:center;gap:12px;color:#b3a68f}
.khSName b{font:700 18px var(--serif);letter-spacing:3px;color:#f2dcad}
.khSName span:last-child{margin-left:auto}
.khSStats>.dim{margin:2px 0 4px;color:#a89f8d;letter-spacing:1px}
.khSB{display:flex;gap:9px;color:#b3a898;min-height:17px;align-items:baseline}
.khSB b{font:600 11.5px var(--serif);color:#b59d75;flex:0 0 auto}
.khSB.active,.khSB.active b{color:#9ed183}
.khSGrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin:5px 0}
.khSC{display:flex;align-items:center;gap:5px;border:1px solid #483c30;background:#171411;text-align:left;min-width:0;padding:3px 4px;border-radius:3px}
.khSC span{flex:1;min-width:0}
.khSC b{display:flex;align-items:center;justify-content:space-between;font:600 12px var(--serif)}
.khSC small{font:10px system-ui}
.khSC em{display:block;color:#b0a18b;font-size:11px;font-style:normal}
.khSDetails{line-height:17px;color:#ccc2ad;font-size:11px}
.khSDetails b{font:700 13px var(--serif)}
</style>`);

