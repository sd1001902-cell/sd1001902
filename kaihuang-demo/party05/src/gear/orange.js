/* 天赋橙装：每个天赋一件，部位只在项链、披风、护腕、戒指、饰品里选（不占套装和武器）。
   满级角色击杀同级首领（北极天柜、山海秘境任意层、三个团本）时额外判定：1%，连续 150 次没出第 151 次必出，掉主修那一系的。
   已有主修那件就给另外两系里没有的，三件都有了给 3 枚晨星碎片。同时只能穿一件；只在主修是这一系、40 级、野外和副本里生效。
   掉落只归玩家（个人掉落，不进需求贪婪），电脑队友和公会伙伴不参与掉落。效果写在 combat/orange.js。
   电脑队友不靠掉落：满级、装等 50 就自带当场主修那件的一阶效果，不占部位（guild/equipment.js 的 khBotOrange，2026-12-24）。 */
const KH_ORANGE_RATE=.01, KH_ORANGE_PITY=150, KH_ORANGE_IL=60, KH_ORANGE_SHARDS=3;
const KH_ORANGE_PLACES=['tiangui','youdu','tianqing','night'];
// [名字, 部位, 绿字, 典故, 效果说明, 四色]
const KH_ORANGE_DEF={
 warrior:[
  ['玄武背甲','back','parry vers','北海的老龟驮着碑走了三千年，背上每一道裂纹都挡过一次潮水。',
   '每挨一次打，背后浮起一片龟甲（最多 10 片）。盾击把龟甲全部压进盾里：每片让你 6 秒内少挨 1.5% 伤害，盾击每片多打 20%、仇恨翻倍。','3d5a4a 1f2e27 d8c27a 7fd1b0'],
  ['刑天战纹','wrist','crit pen','无首之人仍执干戚而舞，腕上刻着他不肯倒下的那一天。',
   '每 4 次断岳，第 4 次化为「开天」，伤害翻倍，身前扇形内的其他敌人各受一半。若目标同时带有你施加的撕裂和重伤，斩杀额外造成本击 10% 的伤害。','7a3b2c 3a1c16 e8b55c ff8a4a'],
  ['蚩尤血环','ring','crit haste','涿鹿的血渗进铜里，戴久了，指节会跟着战鼓一起跳。',
   '血刃和斩杀命中时化出血浪，穿过前方已交战的敌人。每层血怒使血浪额外造成血刃本击 6% 或斩杀本击 2% 的伤害。','8a1f22 3c0e10 e6b25e ff4d3a']
 ],
 paladin:[
  ['圣誓护腕','wrist','block vers','誓言念过一万遍，铁也会发光。',
   '灼地每烧到一个敌人一次，护腕金纹亮一格；亮满 30 格时自动给自己套一层圣光护盾，挡生命上限 12% 的伤害（每 15 秒最多一次）。护盾被打碎时在脚下炸开一圈圣火，伤害等于挡下的量。','c9b27a 6a5530 fff1b8 ffd25a'],
  ['金乌之卵','trinket','haste mastery','扶桑枝头落下的一枚，摸着还有余温。',
   '圣疗加满溢出的部分，一半存进金乌；存够你生命上限的 60% 时金乌飞起，3 秒内在血最少的 3 个队友之间来回落下，把存下的量当治疗分给他们。','e29a3a 7a3f14 fff0b0 ffcf4a'],
  ['金甲神将令','trinket','crit mastery','令牌一亮，天兵自来。',
   '审判引爆 3 层圣印时，召出一名金甲神将站在你身边 8 秒（只有一名，再触发就续时间），每 3 秒挥锤砸你的目标一下，伤害是你一次裁决的 70%。','d4a640 6a4a14 fff4c8 ffb34a']
 ],
 hunter:[
  ['鹰羽臂鞲','wrist','crit haste','三根白羽，一根比一根快。',
   '每发瞄射命中，弓上插一支鹰羽（最多 3 支），存下这发瞄射伤害的 20%。下一次速射把鹰羽一起扇形射出，各自打出存下的伤害。','8a6a3c 3e2c18 f3dca0 9fd8ff'],
  ['兽王项圈','neck','haste mastery','山里的狼认得这枚铜铃。',
   '扑咬每次命中，召一只灵狼幼崽跟着契兽一起咬 10 秒（最多 3 只）；契兽每咬一口，每只幼崽跟着咬一口，各是这一口的 30%。','6a4a2c 2e1e12 e8c27a ffb040'],
  ['蛇母毒囊','trinket','pen haste','蛇母死后，毒还活着。',
   '爆裂陷阱炸完，原地留下一片毒沼 6 秒（最多 3 片），沼里的敌人每秒受到这次陷阱伤害的 15%（共 90%）。','4a7a3a 1e3418 d8e88a b0e060']
 ],
 rogue:[
  ['三影无踪','trinket','crit pen','你回头时，身后从来不止一个人。',
   '在目标背后用满 5 个连击点处决，身后留一道影印；攒满 3 道时，三道影子从三个方向同时扑上去，各打出这次处决伤害的 15%。','4a3a6a 1c1430 e0d0ff b58cf0'],
  ['金蚕蛊','ring','mastery haste','养蛊三年，蛊认主。',
   '淬毒每跳一次，把伤害的 20% 存进目标身上的蛊卵；你下一次处决打中它，蛊卵破开一次打出。','5a8a30 203812 f0d060 90d060'],
  ['夜行影衣','back','haste crit','穿上它的人，影子会比人先到。',
   '影步时在身边留下一个影分身，6 秒不影步就散，再影步就刷新（只有一个）。分身照你的普攻、撕裂、处决跟着打，伤害是你的 10%。','2e2a44 110f1c c8b8f0 8a6cff']
 ],
 priest:[
  ['青莲坠','neck','mana mastery','一池春水，只开一朵。',
   '抚慰完整跳完的那一刻，目标脚下开一朵青莲，1.5 秒后绽放，治疗身边 150 码内的队友（最多 4 人），每人是这次抚慰总量的 35%。','3e8a7a 173a34 e8f0c0 7fe0b0'],
  ['金钟残片','trinket','haste mana','钟碎了，声音还在。',
   '庇护被打碎或到时间时，它挡下的量的 30% 化成一朵金莲，飞到身边血最少的另一个队友身上，变成一层新护盾（8 秒）。','c8a44a 5a4418 fff0c0 ffd766'],
  ['魂灯','neck','crit mastery','灯里烧的不是油。',
   '灼痕、灼魂每跳一次，往目标头顶的魂灯添一缕魂火；满 20 缕时魂灯炸开，打出这 20 跳伤害总和的 26%，并给附近敌人挂上灼痕。','5a3a7a 20122e e8c8ff c090ff']
 ],
 mage:[
  ['朱雀翎羽','back','crit haste','南方七宿落下的一根羽毛，扇一扇，就是一场火。',
   '炎爆命中时在目标身上燃起凤火（6 秒，不续）。凤火燃着时，你每发炎弹打中它，凤火吸走这发伤害的 50%；6 秒到了凤火炸开，一只火凤冲天，打出吸走的全部伤害，附近敌人各一半。','b8401c 4a160a ffd27a ff8040'],
  ['玄冥寒髓','neck','crit mastery','北冥最深处的五颗冰珠，从没化过。',
   '冰刺照常打满，另外把伤害的 10% 存进项链（5 颗冰珠，每两根冰刺亮一颗）；存满 10 根自动射出一根巨型冰刺，伤害是存下总和的 1.5 倍，穿透一条直线，路上其他敌人各挨一半，打中的小怪冻住 2 秒。','2c5a8a 10243e d8f4ff 8fd0f0'],
  ['九霄雷环','ring','haste mastery','雷龙睡在环里，一敲就醒。',
   '每 7 次技能命中主目标，召一条雷龙，在目标和附近最多 3 个敌人之间劈 3 下，每下是这 7 次命中伤害总和的 3.4%。','4a3a8a 1a1438 e0d0ff d0b0ff']
 ]
};
const KH_ORANGE=Object.create(null);      // 'warrior:0' → 物品 id
for(const cls of CLS_LIST)KH_ORANGE_DEF[cls].forEach(([n,slot,affix,lore,text,pal],ti)=>{
  const id='khor_'+cls+'_'+ti, spec=TREE[cls][ti].n, effect=text+'（主修'+spec+'、40 级时生效，仅野外及副本）';
  addItem({id,n,q:4,il:KH_ORANGE_IL,lv:40,slot,setCls:cls,khOrange:{cls,ti},d:lore,lore,affix:affix.split(' '),
    effect,source:'满级同级首领 · 天赋橙装（主修'+spec+'）',look:{pal:pal.split(' ').map(x=>'#'+x)}});
  KH_ORANGE[cls+':'+ti]=id;
});
const khOrangeId=(cls,ti)=>KH_ORANGE[cls+':'+ti]||'';
const khIsOrange=it=>!!(it&&(typeof it==='string'?ITEM[it]:it)?.khOrange);
// 身上穿着的那件天赋橙装（只会有一件）
function khOrangeWorn(ch){
  for(const s of SLOTS){const it=ITEM[ch?.eq?.[s]];if(it?.khOrange)return it}
  return null
}
function khOrangeEquip(ch,o){
  const it=khOrangeWorn(ch);if(!it||ch.lv<40||it.khOrange.cls!==ch.cls)return;
  const sp=typeof khSpec==='function'?khSpec(ch):null;
  if(sp&&sp.ti===it.khOrange.ti){
    o.flags.khOrange=ch.cls+it.khOrange.ti;
    o.flags.khOrT=khOrTier(ch,it.id);
  }
}
// 首领能不能判定天赋橙装：满级，北极天柜、三个团本，或者秘境里的任意五人本首领
function khOrangeEligible(ch,boss,ks){
  const rule=KH_LOOT_RULE[boss];
  if(!ch||ch.lv<40||!rule||rule.kind==='elite')return false;
  if(KH_ORANGE_PLACES.includes(rule.place))return true;
  return !!ks&&(rule.kind==='party'||rule.kind==='partyEnd');
}
function khOrangeHave(ch,id){return !!(ch.khFinds?.[id]||hasItem(ch,id)||ch.khStash?.some(r=>r.id===id))}
// 掉哪一件：主修那件；已有就挑另外两系里没有的；都有了返回空（换碎片）
function khOrangePick(ch){
  const sp=typeof khSpec==='function'?khSpec(ch):null;
  const main=sp&&sp.ti>=0?sp.ti:0, order=[main,0,1,2].filter((t,i,a)=>a.indexOf(t)===i);
  for(const ti of order){const id=khOrangeId(ch.cls,ti);if(id&&!khOrangeHave(ch,id))return id}
  return '';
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
// 山海秘境：首领不走整箱掉落（奖励在结算时给），每打倒一个首领只判定一次天赋橙装，直接放进背包（满了进待领取）
function khOrangeKsClear(ch,g,boss,random=MRND){
  const K=g?.ks;if(!ch||!K||!boss)return null;
  const paid=K.khOr||(K.khOr={});if(paid[boss])return null;paid[boss]=1;
  const got=khOrangeRoll(ch,boss,true,random);if(!got)return null;
  const kills=(ch.dg?.[boss]||0)+1;
  if(got.id){
    if(addItem2(ch,got.id,{boss,kills,source:'山海秘境 · 天赋橙装'})!=='bag')khStashPut(ch,{id:got.id,boss,kills});
    if(typeof feed==='function')feed('天赋橙装 · '+ITEM[got.id].n+(ch.bag.includes(got.id)?' · 已放进背包':' · 背包满了，在待领取里'),'#ffae4a');
  }else if(typeof feed==='function')feed('天赋橙装三件都有了 · 晨星碎片 +'+got.shards,'#ffae4a');
  if(typeof khChime==='function')khChime('relic',4);
  if(typeof saveGame==='function')saveGame();
  return got;
}

// 升阶记在藏品编号上，不克隆新物品。未开放的系和老存档永远从一阶开始。
const KH_ORANGE_UP=Object.create(null);
for(const [ti,rows] of [
  [['续火','炎弹暴击续火 1 秒，最长 10 秒。再次炎爆可引爆已蓄能的凤火并续上新火，余焰最多传给两名敌人。'],
   ['不灭','引爆后朱雀跟随 8 秒，炎弹命中时俯冲，原目标死亡后可转火。']],
  [['凝霜','巨型冰刺留下 6 秒冰面，最多两条。冰面上可移动施法，读条与公共冷却加速 10%。'],
   ['小鲲','巨型冰刺发射后，小鲲沿原路补刺。凛冬降临期间攒 6 根冰刺就射。']],
  [['引雷','满充连环电在目标身边布下雷桩，最多两根。雷龙可引动雷桩，瞬步能将最早一根移到落点。'],
   ['龙醒','每第三条雷龙觉醒 6 秒，每秒追击主目标一次，前三个需要读条的技能瞬发。']]
].entries()){
  const id=khOrangeId('mage',ti);
  KH_ORANGE_UP[id]=[
    {n:ITEM[id].n,d:['炎爆点燃凤火，6 秒后引爆。','每 2 根冰刺点亮 1 颗冰珠，攒满 10 根自动射出巨型冰刺。','每 7 次技能命中主目标召唤雷龙。'][ti],cost:0,lv:0},
    {n:rows[0][0],d:rows[0][1],cost:10,lv:8},
    {n:rows[1][0],d:rows[1][1],cost:24,lv:10,boss:1}
  ];
}
const khOrTier=(ch,id)=>KH_ORANGE_UP[id]?.[ch.khOrT?.[id]-1]?ch.khOrT[id]:1;
function khOrActive(ch){
  const it=khOrangeWorn(ch);
  return it&&ch.lv>=40&&it.setCls===ch.cls&&khSpec(ch)?.ti===it.khOrange.ti&&KH_ORANGE_UP[it.id]?it.id:'';
}
function khOrPassed(ch,id,step){
  const t=ch.khOrTry?.[id];
  return !!step&&t?.lv>=step.lv&&(!step.boss||t.boss===1);
}
function khOrTrial(ch,lv,boss,flags){
  const id=khOrActive(ch);
  if(!id||flags?.khOrange!=='mage'+ITEM[id].khOrange.ti||khOrTier(ch,id)===3)return '';
  const previous=ch.khOrTry?.[id]||{lv:0,boss:0},rows=KH_ORANGE_UP[id];
  const done=rows.map(step=>khOrPassed(ch,id,step));
  const t={lv:Math.max(previous.lv,lv),boss:boss?1:previous.boss};
  if(previous.lv===t.lv&&previous.boss===t.boss)return '';
  (ch.khOrTry||(ch.khOrTry={}))[id]=t;
  const label=rows.slice(1).flatMap((step,i)=>!done[i+1]&&khOrPassed(ch,id,step)?[i?'三阶':'二阶']:[]);
  return ITEM[id].n+' · '+(label.length?label.join('、')+'试炼完成，去衣橱升阶':boss?'已击败英雄尾王':'已限时完成 '+lv+' 层');
}
// 结算锁 ksApply 负责幂等。整趟第一场战斗至尾王保持主修与橙装，搭车同样计算。
function khOrKeystone(ch,g,out,wk){
  if(!out.inTime||out.lv<8)return;
  const last=ch.khOrWeek,n=out.lv>=10?2:1;
  const before=last&&!khWeekChanged(last.wk,wk)?last.n:0;
  if(n>before){
    out.weekShards=n-before;
    ch.khShards=(ch.khShards||0)+out.weekShards;
    ch.khOrWeek={wk:before?Math.max(last.wk,wk):wk,n};
  }
  if(g.ks.orKey&&g.ks.orKey===g.player?.flags?.khOrange)
    out.orTrial=khOrTrial(ch,out.lv,false,g.player.flags);
}
function khOrAscend(ch,id,from,save){
  const step=KH_ORANGE_UP[id]?.[from];
  if(!step||khOrActive(ch)!==id||khOrTier(ch,id)!==from||!khOrPassed(ch,id,step)||khGearLocked(ch)||
     !Number.isSafeInteger(ch.khShards)||ch.khShards<step.cost||typeof save!=='function')return false;
  const was=ch.khOrT,shards=ch.khShards;
  ch.khOrT={...was,[id]:from+1};ch.khShards-=step.cost;
  try{if(save())return true}catch(_){}
  if(was)ch.khOrT=was;else delete ch.khOrT;
  ch.khShards=shards;
  return false;
}
