/* 橙装：每个主修一件核心橙装，每个职业一件通用橙装，部位只在项链、披风、护腕、戒指、饰品里选（不占套装和武器）。
   同时最多穿一件核心加一件通用，两个戒指、两个饰品的格子也算在内。换上同类的另一件，旧的自动换下（khOrangePlan）。
   核心只在主修是这一系时生效，通用三系都生效。都要 40 级，只在野外和副本里生效。
   核心靠掉落：满级角色击杀同级首领（北极天柜、山海秘境任意层、三个团本）时额外判定：1%，连续 150 次没出第 151 次必出，掉主修那一系的。
   已有主修那件就给另外两系里没有的，三件都有了给 3 枚晨星碎片。只归玩家（个人掉落，不进需求贪婪），电脑队友和公会伙伴不参与掉落。
   通用不掉落：满级、拥有过任意一件本职业核心，就自动得到一件（khOrangeGrant），每个角色只给一次。
   27 件都能升到三阶（术士两系，两件核心加一件通用），阶位、试炼按物品编号记在角色身上，两件各记各的。效果写在 combat/orange.js。
   电脑队友照同一套规矩，只是不掷点，手气按人固定，碎片按周隔开，见 guild/progression.js 的 khCrewLuck。五人本、秘境和团本均占用真实部位。 */
const KH_ORANGE_RATE=.01, KH_ORANGE_PITY=150, KH_ORANGE_IL=60, KH_ORANGE_SHARDS=3;
const KH_ORANGE_PLACES=['tiangui','youdu','tianqing','night'];
// 每件：[名字, 部位, 绿字, 典故, 四色, 一阶效果, [二阶名,二阶效果], [三阶名,三阶效果]]
// 核心橙照军团再临的毕业橙装定玩法，原来的名字、部位、绿字、编号都不变，只换效果。
const KH_ORANGE_DEF={
 warrior:[
  ['玄武背甲','back','parry vers','北海的老龟驮着碑走了三千年，背上每一道裂纹都挡过一次潮水。','3d5a4a 1f2e27 d8c27a 7fd1b0',
   '每次盾击命中，铁壁的冷却缩短 3 秒。',
   ['蓄甲','重斩命中使下一次盾击伤害提高 20%，并多回 4 点怒气，最多叠 3 层。'],['玄武','盾击改为缩短铁壁 4 秒，铁壁多持续 1 秒。']],
  ['刑天战纹','wrist','crit pen','无首之人仍执干戚而舞，腕上刻着他不肯倒下的那一天。','7a3b2c 3a1c16 e8b55c ff8a4a',
   '近战每直接命中 14 下，必定亮起一次猝死：下一记斩杀不花怒气，也不看目标血量。普攻和技能都算。',
   ['舞戚','断岳命中返还 8 点怒气，并多劈出一道斧影，再打一成的伤害。'],['断首','改为每 12 下。']],
  ['蚩尤血环','ring','crit haste','涿鹿的血渗进铜里，戴久了，指节会跟着战鼓一起跳。','8a1f22 3c0e10 e6b25e ff4d3a',
   '血刃暴击回 6 点怒气。斩杀暴击后，下一记血刃立刻就绪、不花怒气，伤害提高 140%，并扫到身前其他敌人，各受六成。',
   ['鼓血','开启狂暴时回 40 点怒气，血怒直接叠满。那一记血刃砍完，血环多转一圈，身边的敌人再挨 12%。'],['兵主','那一记血刃改为伤害提高 180%。']]
 ],
 paladin:[
  ['圣誓护腕','wrist','block vers','誓言念过一万遍，铁也会发光。','c9b27a 6a5530 fff1b8 ffd25a',
   '每打出 4 次裁决，制裁立刻就绪。制裁会在 3 个敌人之间弹跳，每打中一个，圣盾的冷却缩短 3 秒。',
   ['回响','制裁多弹 2 个敌人，伤害提高 50%。'],['守土','站在自己的灼地里，受到的伤害再降低 5%。']],
  ['金乌之卵','trinket','haste mastery','扶桑枝头落下的一枚，摸着还有余温。','e29a3a 7a3f14 fff0b0 ffcf4a',
   '裁决命中后 6 秒内，你的治疗量提高 25%。主修圣疗时，裁决能打到 360 码外。',
   ['余温','裁决命中时，给生命比例最低的队友回一口，量为圣疗的 30%。'],['日升','治疗量改为提高 35%，持续 8 秒。']],
  ['金甲神将令','trinket','crit mastery','令牌一亮，天兵自来。','d4a640 6a4a14 fff4c8 ffb34a',
   '审判和神圣风暴互相加力。放出其中一个后 4 秒内，放另一个伤害提高 50%。',
   ['点将','终末宣判期间，每 3 秒给目标补 1 层圣印。'],['天兵','改为提高 65%。']]
 ],
 hunter:[
  ['鹰羽臂鞲','wrist','crit haste','三根白羽，一根比一根快。','8a6a3c 3e2c18 f3dca0 9fd8ff',
   '瞄射每命中一次，鹰眼贯日的冷却缩短 2 秒。鹰眼贯日期间，瞄射伤害再提高 12%。',
   ['连羽','穿云箭每打中一个敌人，下一发瞄射伤害提高 10%，最多 50%。'],['落日','冷却改为缩短 3 秒。']],
  ['兽王项圈','neck','haste mastery','山里的狼认得这枚铜铃。','6a4a2c 2e1e12 e8c27a ffb040',
   '速射命中叠一层兽鸣，持续 8 秒，最多 4 层。每层让你和契兽的伤害提高 3.5%。',
   ['同啸','兽群奔袭期间，扑咬不耗专注。'],['群王','每层改为提高 4%。']],
  ['蛇母毒囊','trinket','pen haste','蛇母死后，毒还活着。','4a7a3a 1e3418 d8e88a b0e060',
   '逐风游击的冷却减半，持续时间多 6 秒。',
   ['蛇瞳','被你的爆裂陷阱炸中的敌人，8 秒内被你打出暴击的几率提高 5 个百分点。'],['不息','爆裂陷阱每次炸中主目标，回 3 点专注。']]
 ],
 rogue:[
  ['三影无踪','trinket','crit pen','你回头时，身后从来不止一个人。','4a3a6a 1c1430 e0d0ff b58cf0',
   '影步后 3 秒内，第一下撕裂或背刺直接攒满连击点。影步后 6 秒内，下一次处决伤害提高 50%。',
   ['藏息','攒满的那一下回 10 点能量。处决改为提高 60%。'],['三影','处决改为提高 70%。']],
  ['金蚕蛊','ring','mastery haste','养蛊三年，蛊认主。','5a8a30 203812 f0d060 90d060',
   '目标生命低于 35% 时，淬毒每跳、毒发、毒雾和处决结算的毒伤都提高 70%。',
   ['养蛊','每花 100 点能量，万毒噬心的冷却缩短 1 秒。'],['蛊成','毒伤改为提高 80%。']],
  ['夜行影衣','back','haste crit','穿上它的人，影子会比人先到。','2e2a44 110f1c c8b8f0 8a6cff',
   '疾风期间，处决伤害提高 35%，每花 1 个连击点让疾风多持续 0.2 秒。',
   ['无痕','疾风结束时，影步立刻就绪。处决改为提高 42%。'],['长夜','处决改为提高 50%。']]
 ],
 priest:[
  ['青莲坠','neck','mana mastery','一池春水，只开一朵。','3e8a7a 173a34 e8f0c0 7fe0b0',
   '倒下时化成灵体 10 秒，不受伤害、不耗法力，照常治疗。期间治疗量攒够自己一条命，灵体散去时至少带 40% 生命站起来。每场战斗一次。',
   ['长生','抚慰多持续 4 秒。'],['并蒂','攒够六成就能站起来，至少带 60% 生命。']],
  ['金钟残片','trinket','haste mana','钟碎了，声音还在。','c8a44a 5a4418 fff0c0 ffd766',
   '圣击打中敌人时，15 秒内被你套过庇护的队友，各回复这一击伤害 40% 的生命。',
   ['余音','每放一次庇护，金钟的冷却缩短 2 秒。'],['长鸣','改为回复 60%。']],
  ['魂灯','neck','crit mastery','灯里烧的不是油。','5a3a7a 20122e e8c8ff c090ff',
   '焚魄能存 2 次，烧出的伤害改为两倍，引爆后灼痕和灼魂不会消失。',
   ['添油','灼痕、灼魂每跳一次，下一次焚魄伤害提高 2%，最多 10 层。'],['长明','焚魄改为每 17 秒回 1 次。']]
 ],
 mage:[
  ['朱雀翎羽','back','crit haste','南方七宿落下的一根羽毛，扇一扇，就是一场火。','b8401c 4a160a ffd27a ff8040',
   '每打出 8 发瞬发炎爆，攒成一根凤羽，留 16 秒。有凤羽时炎爆变成焚天炎爆：读条 2 秒，不耗法力，伤害是瞬发炎爆的 4 倍。读条被打断，凤羽还在。',
   ['续火','攒羽改为 7 发，凤羽留 24 秒。'],['不灭','焚天炎爆命中时，向最多 2 名近处敌人各溅射两成，并让朱雀跟着你飞 8 秒，每秒啄目标一下。']],
  ['玄冥寒髓','neck','crit mastery','北冥最深处的五颗冰珠，从没化过。','2c5a8a 10243e d8f4ff 8fd0f0',
   '玄霜最多存 5 层，能留 15 秒。连着放冰刺，每一发比上一发多打 10%，最多四成，放别的技能就断。每放出 15 发冰刺，寒弹变成巨型冰刺：读条 1.6 秒，伤害是普通冰刺的 8 倍，穿透一条直线，其他敌人各受四成。',
   ['凝霜','巨型冰刺留下 6 秒冰面，最多两条。站在冰面上可以边走边读条，读条快 10%。冰面到时间就炸开，上面的敌人再挨两成半。'],['小鲲','巨型冰刺飞出后，小鲲沿原路补刺，打出两成的伤害。凛冬降临期间攒 9 发就亮。']],
  ['九霄雷环','ring','haste mastery','雷龙睡在环里，一敲就醒。','4a3a8a 1a1438 e0d0ff d0b0ff',
   '每放电 6 次攒满一颗雷球，连环电变成雷球：不看冷却，不耗法力，伤害是满层放电的 4.8 倍，穿透一条直线，其他敌人各受四成。',
   ['引雷','雷球伤害改为 5.4 倍。甩出后，接下来 2 发炎弹瞬发。'],['龙醒','改为每 5 次放电攒满，雷球伤害改为 6 倍。']]
 ],
 warlock:[
  ['忘川骨笛','trinket','haste mastery','吹给过河的人听，听完了，就不肯走。','d8cfc0 3a2c4a f4ecdc c9a6ff',
   '当前目标身上的诅咒每跳一次，有 4% 几率让万咒噬身的冷却缩短 2 秒。',
   ['听潮','触发时，目标身上的三种诅咒立刻一起再跳一次。'],['不归','万咒噬身期间触发，还会让它多持续 0.5 秒，一次最多延长 2 秒。']],
  ['禹鼎残耳','ring','mastery haste','鼎上铸过百兽。断下来的这一只耳，贴近了还能听见它们喘气。','5c7a5a 24321f d8b26a ffc46b',
   '穷奇、狰、毕方都在场时下兽王号令，返还 2 魄。',
   ['铸形','返魄之后 5 秒内，异兽攻速提高 10%。'],['镇鼎','三兽合击的最后一砸再落一次，伤害为两成。']]
 ]
};
// 职业通用橙，每个职业一件，三系都能带，和核心橙各占一个名额。部位和本职业三件核心都不撞。
const KH_ORANGE_COMMON={
 warrior:['战神之心','neck','haste vers','铁匠说，这块铁自己会跳。','8a2a22 3a1210 e8b86a ff7a4a',
  '每花 10 点怒气，回复自身 1% 生命。铁壁还怒的免费震地，首波命中也算 10 点，每次施放只计一次。',
  ['沸血','生命低于 35% 时，回复量翻倍。'],['不竭','满血时多出来的回复变成护盾，最多 8% 生命，持续 10 秒。']],
 paladin:['曙光行者','back','haste vers','走在天亮前面的人，背上先有光。','d8b050 6a4818 fff6d0 ffd070',
  '挨到会死的一击时不倒，留下 1 点生命，并套上 30% 生命的护盾，持续 6 秒。每 180 秒一次。',
  ['晨曦','触发时，附近队友也各得一层 10% 生命的护盾。'],['破晓','冷却缩短到 120 秒，自己的护盾提高到 40%。']],
 mage:['时空行者护腕','wrist','haste vers','戴上它的人，总比自己早到一步。','4a5ac0 181c4a d8e0ff 8aa8ff',
  '读条时也能瞬步，读条不会断。落地后 3 秒内，一次读条可以边走边放。',
  ['错时','窗口延长到 5 秒，这次读条放出后回 12 点法力。'],['两世','放出后 6 秒内，还能再边走边放一次。']],
 hunter:['追风猎氅','back','haste vers','风替他把箭送回来。','5a6a4a 262e20 e8e0b0 a8d8c0',
  '主动速射后 1.8 秒内再按一次速射，射出一支折返箭，伤害为速射的 70%。不占公共冷却，读条时也能放，不耗专注，每 8 秒一次。',
  ['回风','折返箭命中回 5 点专注。原目标已倒下时，自动找最近的敌人。'],['逐日','伤害改为 90%。窗口内翻滚，机会留到翻滚后 2 秒。']],
 rogue:['青丘藏锋','wrist','haste vers','狐狸把刀藏在笑里。','6a3a4a 2a141e f0d0c0 e89ab0',
  '能多存 1 个连击点，处决后补回来。花满 5 点处决得到一枚飞刃：10 秒内，下一次处决能在 220 码内放出，主目标伤害提高 6%。隔远放的不算近战和背击。',
  ['藏锋','能多存 2 个连击点，飞刃留 14 秒。'],['狐影','主目标伤害改为提高 10%，射程 320 码。']],
 priest:['白泽祷腕','wrist','haste vers','白泽听过一万种祷词，只记得最慢的那一句。','b8c8c0 4a5a54 fffff0 c0f0e0',
  '每完整读完 5 次条，得到 1 次静心：15 秒内，下一个读条技能瞬发。',
  ['安神','静心留 20 秒，用掉时回 10 点法力。'],['通明','用掉静心后，下一次读条多算 1 次。']],
 warlock:['鬼市腰牌','wrist','haste vers','鬼市只认牌，不认人。','3a3230 151110 c8a868 9fe0b0',
  '放出魂魄护体后 8 秒内，可以边走边抽魂、边走边放摄魂弹。',
  ['夜行','魂魄护体的冷却缩短 8 秒。'],['无阻','改为 11 秒。']]
};
const KH_ORANGE=Object.create(null);      // 'warrior:0' → 物品 id
const KH_ORANGE_UP=Object.create(null);      // 每件三阶：[一阶, 二阶, 三阶] 的 {n 名字, d 效果, cost 碎片, lv 秘境层数, boss 要不要英雄尾王}
function khOrangeAdd(id,row,extra,where,from){
  const [n,slot,affix,lore,pal,text,two,three]=row;
  addItem({id,n,q:4,il:KH_ORANGE_IL,lv:40,slot,d:lore,lore,affix:affix.split(' '),
    effect:text+where,source:from,look:{pal:pal.split(' ').map(x=>'#'+x)},...extra});
  KH_ORANGE_UP[id]=[{n,d:text,cost:0,lv:0},{n:two[0],d:two[1],cost:10,lv:8},{n:three[0],d:three[1],cost:24,lv:10,boss:1}];
}
const khTreesN=cls=>['','一','两','三'][TREE[cls].length];
function khOrangeMake(cls){
  KH_ORANGE_DEF[cls].forEach((row,ti)=>{
    const id='khor_'+cls+'_'+ti, spec=TREE[cls][ti].n;
    khOrangeAdd(id,row,{setCls:cls,khOrange:{cls,ti}},'（主修'+spec+'、40 级时生效，仅野外及副本）','满级同级首领 · 核心橙装（主修'+spec+'）');
    KH_ORANGE[cls+':'+ti]=id;
  });
  const id='khor_common_'+cls;
  khOrangeAdd(id,KH_ORANGE_COMMON[cls],{setCls:cls,khOrange:{cls,common:1}},'（'+CLS[cls].n+khTreesN(cls)+'系通用、40 级时生效，仅野外及副本）','拥有本职业任意一件核心橙装后自动获得');
  KH_ORANGE[cls+':C']=id;
}
for(const cls of CLS_LIST)khOrangeMake(cls);
khOrangeMake('warlock');      // 术士两系，两件核心加一件通用。排在最后，老职业的物品顺序不变
const khOrangeComId=cls=>KH_ORANGE[cls+':C']||'';
const khOrangeId=(cls,ti)=>KH_ORANGE[cls+':'+ti]||'';
const khIsOrange=it=>!!(it&&(typeof it==='string'?ITEM[it]:it)?.khOrange);
// 界面上的叫法：哪一类、给谁用、第几阶
const KH_ORANGE_STEP=['一阶','二阶','三阶'];
const khOrangeKind=it=>it?.khOrange?it.khOrange.common?'通用橙装':'核心橙装':'';
const khOrangeUser=it=>it.khOrange.common?clsN(it.khOrange.cls)+khTreesN(it.khOrange.cls)+'系通用':'主修'+TREE[it.khOrange.cls][it.khOrange.ti].n;
// 身上穿着的橙装：核心、通用各最多一件。common 为真时找通用那件
function khOrangeWorn(ch,common=false){
  for(const s of SLOTS){const it=ITEM[ch?.eq?.[s]];if(it?.khOrange&&!!it.khOrange.common===!!common)return it}
  return null
}
// 穿上能不能生效：核心要是当前主修那件，通用只看职业
const khOrangeFits=(ch,it)=>!!it?.khOrange&&it.khOrange.cls===ch.cls&&(!!it.khOrange.common||khSpec(ch)?.ti===it.khOrange.ti);
// 核心、通用各占一个名额：除了 slot 这一格，哪一格已经穿着同一类橙装，没有就是空
function khOrangeClash(ch,it,slot){
  if(!it?.khOrange)return '';
  return SLOTS.find(s=>{const o=s!==slot&&ITEM[ch?.eq?.[s]]?.khOrange;return o&&!o.common===!it.khOrange.common})||'';
}
/* 换上一件橙装以后的装备和背包，只算不改。bi 是它在背包第几格，还没进背包的战利品写 -1。
   穿在别的格子里的同类旧橙装退回背包，空出的那一格用背包里评分最高的补上。穿不上、背包放不下都返回空。 */
function khOrangePlan(ch,id,slot,bi=ch.bag.indexOf(id)){
  const it=ITEM[id],from=khOrangeClash(ch,it,slot),eq={...ch.eq},bag=ch.bag.slice(),old=eq[slot],out=from?eq[from]:'';
  const gear=ch.khGear,pieces=gear?.bag.slice();
  if(!Number.isInteger(bi)||bi< -1||bi>=0&&(bag[bi]!==id||pieces?.[bi]?.pending))return null;
  if(gear?.eq[slot]?.pending||from&&gear?.eq[from]?.pending)return null;
  if(from)delete eq[from];
  if(!it||old===id||!khCanSlot({...ch,eq},it,slot))return null;
  if(bi>=0)bag.splice(bi,1,...(old?[old]:[]));else if(old)bag.push(old);
  if(bi>=0)pieces?.splice(bi,1,...(old?[gear.eq[slot]]:[]));else if(old)pieces?.push(gear.eq[slot]);
  eq[slot]=id;
  let fill='',fillAt=-1;
  if(from){
    const who={...ch,eq};let best=-Infinity;
    bag.forEach((x,i)=>{
      const v=ITEM[x],p=pieces?.[i];
      if(!v||v.khOrange||p?.pending||!khCanSlot(who,v,from))return;
      const score=itemScore(p?.id===x?khGearPieceView(ch,p):v,ch);
      if(score>best){best=score;fillAt=i}
    });
    if(fillAt<0)bag.push(out);
    else{fill=bag[fillAt];bag[fillAt]=out;eq[from]=fill}
  }
  if(bag.length>ch.bag.length&&bag.length>khBagCap(ch))return null;
  return {eq,bag,from,out,fill,fillAt};
}
// 照上面的结果换上。返回那份结果，换不了返回空，角色不变
function khOrangeWear(ch,id,slot,bi=ch.bag.indexOf(id),info={source:'首领战利品'}){
  const p=khOrangePlan(ch,id,slot,bi);
  if(!p)return null;
  // 公会队友只做临时试穿，不生成单件。玩家按原始格号和补位格号移动，保留所有单件数据。
  if(!ch.id&&!ch.khGear){ch.eq=p.eq;ch.bag=p.bag;return p}
  const draft=khGearDraft(ch),{eq,bag}=draft.khGear,old=eq[slot],{from,fillAt}=p;
  const item=bi>=0?bag.splice(bi,1,...(old?[old]:[]))[0]:khGearCreate(draft,id,info);
  if(bi<0&&old)bag.push(old);
  item.bound=true;eq[slot]=item;
  if(from){
    const out=eq[from];
    if(fillAt<0){bag.push(out);delete eq[from]}
    else{eq[from]=bag[fillAt];eq[from].bound=true;bag[fillAt]=out}
  }
  draft.eq=p.eq;draft.bag=p.bag;
  khGearAdopt(ch,draft);
  return p;
}
// 正在生效的同类橙装会被一件不生效的换下时，给一句提醒，没有这回事返回空
function khOrangeCaution(ch,it){
  const worn=it?.khOrange&&khOrangeWorn(ch,it.khOrange.common);
  return worn&&worn.id!==it.id&&khOrangeFits(ch,worn)&&!khOrangeFits(ch,it)?
    '「'+worn.n+'」正在生效，「'+it.n+'」要'+khOrangeUser(it)+'才生效。':'';
}
// 换主修以后叫一次：身上的核心对不上新主修、背包里有对得上的就换过去，通用不动。
// 换了返回 {id}，背包放不下返回 {id,full:1} 并保持原样，不用换返回空。身上本来没穿核心的不代穿
function khOrangeFollow(ch){
  const worn=khOrangeWorn(ch),id=khOrangeId(ch.cls,khSpec(ch)?.ti);
  if(!id||!worn||khOrangeFits(ch,worn)||khGearLocked(ch))return null;
  const bi=ch.bag.indexOf(id);
  return bi<0?null:equip(ch,bi)?{id}:{id,full:1};
}
function khOrangeEquip(ch,o){
  if(ch.lv<40)return;
  const core=khOrangeWorn(ch),com=khOrangeWorn(ch,true),sp=typeof khSpec==='function'?khSpec(ch):null;
  if(core&&core.khOrange.cls===ch.cls&&sp&&sp.ti===core.khOrange.ti){
    o.flags.khOrange=ch.cls+core.khOrange.ti;
    o.flags.khOrT=khOrTier(ch,core.id);
  }
  if(com&&com.khOrange.cls===ch.cls){
    o.flags.khOrCom=ch.cls;
    o.flags.khOrComT=khOrTier(ch,com.id);
  }
}
// 首领能不能判定核心橙装：满级，北极天柜、三个团本，或者秘境里的任意五人本首领
function khOrangeEligible(ch,boss,ks){
  const rule=KH_LOOT_RULE[boss];
  if(!ch||ch.lv<40||!rule||rule.kind==='elite')return false;
  if(KH_ORANGE_PLACES.includes(rule.place))return true;
  return !!ks&&(rule.kind==='party'||rule.kind==='partyEnd');
}
function khOrangeHave(ch,id){return !!(ch.khFinds?.[id]||hasItem(ch,id)||ch.khStash?.some(r=>r.id===id))}
// 现在手上真有的。橙装已经不能卖，以前卖掉过的还能再得到
const khOrangeHold=(ch,id)=>hasItem(ch,id)||!!ch.khStash?.some(r=>r.id===id);
// 掉哪一件核心：主修那件；已有就挑另外两系里没有的；都有了返回空（换碎片）。通用橙装不在里面
function khOrangePick(ch){
  const sp=typeof khSpec==='function'?khSpec(ch):null;
  const main=sp&&sp.ti>=0?sp.ti:0, order=[main,...TREE[ch.cls].keys()].filter((t,i,a)=>a.indexOf(t)===i);
  for(const ti of order){const id=khOrangeId(ch.cls,ti);if(id&&!khOrangeHold(ch,id))return id}
  return '';
}
// 到手时的那句提示：是哪一类、叫什么、在哪
const khOrangeGot=(ch,id)=>khOrangeKind(ITEM[id])+' · '+ITEM[id].n+(ch.bag.includes(id)?' · 已放进背包':' · 背包满了，在待领取里');
// 通用橙装：满级、拥有过任意一件本职业核心（首获记录、背包、身上、待领取都算）就给一件，放进背包，满了进待领取。
// 手上有就不再给。只管给，返回新给的编号，没给返回空，提示由叫它的地方说
function khOrangeGrant(ch){
  const id=khOrangeComId(ch?.cls);
  if(!id||!(ch.lv>=LV_CAP)||!ch.eq||!Array.isArray(ch.bag)||khOrangeHold(ch,id)||
    !TREE[ch.cls].some((_,ti)=>khOrangeHave(ch,khOrangeId(ch.cls,ti))))return '';
  const source='拥有核心橙装后自动获得';
  if(addItem2(ch,id,{source,hold:true})!=='bag'){khStashPut(ch,{id});khRemember(ch,id,{source})}
  return id;
}
// 进城时叫：补一次检查。读档补发的记着 khOrNew，等进了城看得见再说，只说一次
function khOrangeNews(ch){
  const id=khOrangeGrant(ch)||ch?.khOrNew&&khOrangeComId(ch.cls);
  if(!id)return '';
  delete ch.khOrNew;
  return khOrangeGot(ch,id);
}
// 每次有效击杀调一次。返回 {id} 或 {shards}，没出返回 null；计数写在 ch.khOrPity
function khOrangeRoll(ch,boss,ks,random=MRND){
  if(!khOrangeEligible(ch,boss,ks))return null;
  const n=(ch.khOrPity||0)+1;
  if(n<=KH_ORANGE_PITY&&!(random()<KH_ORANGE_RATE)){ch.khOrPity=n;return null}
  delete ch.khOrPity;
  if(ch===CH)kcUrgent();
  const id=khOrangePick(ch);
  if(!id){ch.khShards=(ch.khShards||0)+KH_ORANGE_SHARDS;return {shards:KH_ORANGE_SHARDS}}
  return {id};
}
// 个人掉落的一行：只有自己，已经定了归属，不用掷点
function khOrangeRow(ch,id,boss,kills){
  return {id,boss,kills,rolls:[{n:ch.name,cls:ch.cls,race:ch.race,fac:ch.fac,me:1,choice:'need',v:0,dice:[]}],
    win:0,won:true,decided:true,personal:true,khOrange:true};
}
// 山海秘境：首领不走整箱掉落（奖励在结算时给），每打倒一个首领只判定一次核心橙装，直接放进背包（满了进待领取）
function khOrangeKsClear(ch,g,boss,random=MRND){
  const K=g?.ks;if(!ch||!K||!boss)return null;
  const paid=K.khOr||(K.khOr={});if(paid[boss])return null;paid[boss]=1;
  const got=khOrangeRoll(ch,boss,true,random);if(!got)return null;
  const kills=(ch.dg?.[boss]||0)+1;
  if(got.id){
    if(addItem2(ch,got.id,{boss,kills,source:'山海秘境 · 核心橙装'})!=='bag')khStashPut(ch,{id:got.id,boss,kills});
    const extra=khOrangeGrant(ch);
    if(typeof feed==='function')for(const id of [got.id,extra])if(id)feed(khOrangeGot(ch,id),'#ffae4a');
  }else if(typeof feed==='function')feed('核心橙装'+khTreesN(ch.cls)+'件都有了 · 晨星碎片 +'+got.shards,'#ffae4a');
  if(typeof khChime==='function')khChime('relic',4);
  if(typeof saveGame==='function')saveGame();
  return got;
}

// 升阶记在藏品编号上，不克隆新物品。27 件都能升到三阶，没升过的从一阶开始。
const khOrTier=(ch,id)=>KH_ORANGE_UP[id]?.[ch.khOrT?.[id]-1]?ch.khOrT[id]:1;
// 身上正在生效的那件：核心要主修对得上，通用只看职业。common 为真时找通用那件，没有返回空
function khOrActive(ch,common=false){
  const it=khOrangeWorn(ch,common);
  return it&&ch.lv>=40&&khOrangeFits(ch,it)&&KH_ORANGE_UP[it.id]?it.id:'';
}
function khOrPassed(ch,id,step){
  const t=ch.khOrTry?.[id];
  return !!step&&t?.lv>=step.lv&&(!step.boss||t.boss===1);
}
// 试炼：身上两件各记各的，同一场一起推进。flags 是战斗里真正生效的标记，没生效的那件不记。
function khOrTrial(ch,lv,boss,flags){
  const news=new Map();
  for(const common of [false,true]){
    const id=khOrActive(ch,common);
    if(!id||khOrTier(ch,id)===3||(common?flags?.khOrCom!==ch.cls:flags?.khOrange!==ch.cls+ITEM[id].khOrange.ti))continue;
    const previous=ch.khOrTry?.[id]||{lv:0,boss:0},rows=KH_ORANGE_UP[id];
    const done=rows.map(step=>khOrPassed(ch,id,step));
    const t={lv:Math.max(previous.lv,lv),boss:boss?1:previous.boss};
    if(previous.lv===t.lv&&previous.boss===t.boss)continue;
    (ch.khOrTry||(ch.khOrTry={}))[id]=t;
    const label=rows.slice(1).flatMap((step,i)=>!done[i+1]&&khOrPassed(ch,id,step)?[KH_ORANGE_STEP[i+1]]:[]);
    const text=label.length?label.join('、')+'试炼完成，去衣橱升阶':boss?'已击败英雄尾王':'已限时完成 '+lv+' 层';
    news.set(text,[...(news.get(text)||[]),ITEM[id].n]);
  }
  return [...news].map(([text,names])=>names.join('、')+' · '+text).join('；');
}
// 结算锁 ksApply 负责幂等。整趟第一场战斗至尾王一直生效才算，搭车同样计算。中途换过的那件不算，另一件照算。
function khOrKeystone(ch,g,out,wk){
  if(!out.inTime||out.lv<8)return;
  const last=ch.khOrWeek,n=out.lv>=10?2:1;
  const before=last&&!khWeekChanged(last.wk,wk)?last.n:0;
  if(n>before){
    out.weekShards=n-before;
    ch.khShards=(ch.khShards||0)+out.weekShards;
    ch.khOrWeek={wk:before?Math.max(last.wk,wk):wk,n};
  }
  const f=g.player?.flags,{orKey,orCom}=g.ks;
  const kept={khOrange:orKey&&orKey===f?.khOrange?orKey:'',khOrCom:orCom&&orCom===f?.khOrCom?orCom:''};
  if(kept.khOrange||kept.khOrCom)out.orTrial=khOrTrial(ch,out.lv,false,kept);
}
function khOrAscend(ch,id,from,save){
  const step=KH_ORANGE_UP[id]?.[from];
  if(!step||khOrActive(ch,!!ITEM[id].khOrange.common)!==id||khOrTier(ch,id)!==from||!khOrPassed(ch,id,step)||khGearLocked(ch)||
     !Number.isSafeInteger(ch.khShards)||ch.khShards<step.cost||typeof save!=='function')return false;
  const was=ch.khOrT,shards=ch.khShards;
  ch.khOrT={...was,[id]:from+1};ch.khShards-=step.cost;
  try{if(save())return true}catch(_){}
  if(was)ch.khOrT=was;else delete ch.khOrT;
  ch.khShards=shards;
  return false;
}
