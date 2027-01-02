/* 额外掉落。手册和实际发奖共用本表。概率均为每次有效击杀的绝对概率；
   稀世、传说、个人坐骑分别判定，既不替换常规战利品，也互不排斥。 */
const KH_RARE_BY_BOSS=Object.create(null);
const KH_LOOT_RULE=Object.create(null);
const KH_RELIC_TXT={
  stride:'移动速度提高 2%', life:'最大生命值提高 2%', flow:'资源回复和怒气获取提高 3%',
  edge:'暴击率提高 1 个百分点', aid:'治疗量提高 3%', tide:'伤害和治疗量提高 1.5%',
  hold:'最大生命值提高 3%，坦克额外提高 8% 仇恨', 
  step:'冲锋、影步、瞬步、翻滚的冷却缩短 1 秒',
  break:'盾击、制裁、封喉、断咒、震箭、净化的冷却缩短 1 秒',
  feast:'伤害和治疗提高 2%，最大生命值提高 1%',
  sky:'暴击率提高 2 个百分点，资源回复和怒气获取提高 4%'
};
{
  // 部位、绿字和典故由首领决定；同名物品始终相同。
  const rare={
    nt_gargoyle:['钟卫之心','neck','block parry','两尊石像共用一颗永不跳动的心。','hold'],
    nt_wolf:['月蚀之皮','back','haste dodge','银月下只听得见风。','step'],
    nt_count:['夜宴酒杯','trinket','leech mastery','酒早已干涸，杯底仍有暗潮。','tide'],
    nt_witch:['逆光之戒','ring','crit mastery','每道裂纹里都有一轮皎月。','edge'],
    nt_rider:['断誓号角','trinket','pen haste','号角声中，冲锋的骑士停下了脚步。','break'],
    nt_siren:['回声圣匣','trinket','mana haste','最后一个和弦从未止息。','aid'],
    nt_king:['王冠戒指','ring','crit haste','失落的星光，终于归于自由。','flow'],
    nt_dragon:['破晓龙鳞','back','haste crit','第一缕晨曦穿透了它的鳞甲。','sky'],
    greymane:['夜嚎骨哨','trinket','crit leech','夜半吹响，远山有应。'],
    hook:['缆绳铜结','neck','haste vers','当年系住渡舟的那一节。'],
    shardmom:['星胎石指环','ring','mastery crit','碎晶的裂隙里，仍有群星。'],
    panmu:['百年树衣','back','dodge vers','年轮内侧藏着一道雷痕。'],
    baisuo:['雨线钓钩','trinket','pen haste','蓑衣被风吹散，银钩犹在。'],
    zhenyuan:['锁潭璧','neck','block mastery','碧潭最深处打捞的锁眼。'],
    baishou:['霜翎指环','ring','crit haste','雪中一点猩红。'],
    wulie:['破阵獠牙','trinket','pen crit','牙锋上嵌着半枚断箭。'],
    fengjun:['百花蜜蜡','neck','mana mastery','封着千朵山花。'],
    e_shukui:['残垒战旗','back','parry vers','旧城早已陷落，旗上仍有守军的姓氏。'],
    e_heyu:['洪荒赤玉','ring','leech haste','用掌心温养，玉里就会生出血丝。'],
    e_mafu:['虎啸山川','back','mastery haste','风过山脊，如虎低吟。'],
    badger:['赤足之印','ring','haste crit','火星落在泥地上，烧出了赤足的形状。','stride'],
    tusk:['诸怀撞钟','trinket','vers block','角峰碰撞，远闻如钟。','life'],
    golem:['碎星余烬','neck','mastery haste','陨石的心还在微弱地跳动。','flow'],
    bifang:['独足焰羽','back','crit pen','离开火堆后反而更红。','edge'],
    qinpi:['合鸣双环','ring','haste mana','内外两圈，相错成歌。','aid'],
    jiuying:['九婴泪','trinket','leech vers','冷暖相交，泪珠不化。','tide'],
    gudiao:['招魂骨笛','trinket','mastery mana','山野哭声，竟出自一管细骨。','aid'],
    jiuweihu:['青丘步云纱','back','haste dodge','踏雪无痕，回眸有影。','step'],
    yayu:['幽泉引','neck','parry leech','浴过弱水的玄铁链。','hold'],
    kui:['雷泽余音','trinket','crit mastery','一响惊雷，万籁俱止。','break'],
    daxie:['沧海钳环','ring','block vers','一钳曾截断楼船的桅杆。','hold'],
    kun:['垂云大氅','back','haste mastery','海向天倾时，风可以托起山岳。','tide'],
    tg_dashe:['吞象牙坠','neck','pen crit','巨兽的最后一截牙尖。','edge'],
    tg_longchi:['冰川逆鳞','ring','mana haste','一片逆鳞抵得住千年长冬。','flow'],
    tg_jiufeng:['丹穴九羽','trinket','crit haste','羽上有九种颜色，却只投下一道影。','step'],
    t_fei:['涤疫之铃','trinket','mana haste','疫风过境，唯有这只小铃还能响。','break'],
    t_taowu:['负山锁','neck','block parry','把群峰锁在背上。','hold'],
    t_tuo:['鼓泽兽面','ring','haste leech','鼍皮封面，弹指有回音。','flow'],
    t_qiongqi:['逆风披帛','back','mastery pen','顺风不动，逆风便展开。','step'],
    t_lei:['双烛照夜','trinket','crit haste','灯芯一明一灭，如两首轮番啼鸣。','edge'],
    t_hundun:['无窍玉环','ring','vers mastery','闭上眼，便能听见天地开辟前的回声。','life'],
    t_yong:['旱海甘霖','neck','mana crit','焦土里剩下的第一滴水。','aid'],
    t_taotie:['万物归腹','trinket','leech mastery','一粒黑玉，映得进整座幽都。','feast'],
    tq_xiqu:['裂岳肩帛','back','vers dodge','山崖折断时，它仍纹丝不动。','hold'],
    tq_kunpeng:['扶摇九万里','neck','haste mastery','此去天南，乘风而已。','step'],
    tq_xiangliu:['九首蛇蜕','ring','pen leech','蜕下的九层皮合成一枚玉环。','flow'],
    tq_chen:['三祝合音','trinket','haste mana','三人低唱，一人听见。','aid'],
    tq_zhurong:['不灭火种','trinket','crit mastery','赤帝的余火，淋过天河也不熄。','tide'],
    tq_ge:['烬甲残扣','ring','parry block','火能烧穿甲胄，烧不断誓言。','life'],
    tq_chiyou:['逐鹿迷雾','back','pen crit','取一缕战场上的雾，织入经纬。','break'],
    tq_gonggong:['天河倒悬','trinket','haste crit','倒转此杯，星河如雨而下。','sky']
  };
  const palette={
    wastes:'8f6547 382b25 deb980 ea9256',marsh:'3d7470 21343a e2cc96 72deac',
    youshan:'6a5a7b 272132 d3b17a ce98e3',zhuolu:'813f35 3f2221 e0b470 f19a48',
    ruins:'504b7f 241f39 deb16c 94d6f8',xiong:'2c786c 122e2d e0af65 94ef8f',
    xuangong:'3b5380 192e4a caad82 8cd7f1',liubo:'2d6783 192c3c e4ca8f 60cfda',
    tiangui:'606693 2e3347 dbc194 96deed',youdu:'733f5d 311d36 daae71 f38966',
    night:'554874 1d1733 ecc476 f49676',tianqing:'425880 182646 e7c072 78e1de'
  };
  const build=(boss,place,lv,il,rareP,legP,kind,src)=>{
    const row=rare[boss]; if(!row)return;
    const [n,slot,greens,d,relic]=row, id='rare6_'+boss;
    const look={pal:palette[place].split(' ').map(x=>'#'+x)};
    addItem({id,n,slot,q:3,khRare:1,il,lv,from:boss,source:src,d,relic,look,
      affix:greens.split(' '),effect:KH_RELIC_TXT[relic]||''});
    KH_RARE_BY_BOSS[boss]=id;
    KH_LOOT_RULE[boss]={place,kind,rare:rareP,legend:legP};
  };
  for(const id of ZONE_LIST){
    const z=ZONES[id];
    for(const e of z.elites)build(e.mob,id,e.lv,({e_shukui:38,e_heyu:42,e_mafu:44})[e.mob]??e.lv+2,.01,0,'elite',z.n+' · '+MOB[e.mob].n);
  }
  for(const id of DG_LIST){
    const dg=DUNGEON[id],list=dg.stages.filter(x=>x.boss);
    list.forEach((s,i)=>{
      const boss=s.boss,last=i===list.length-1,raid=!!dg.raid;
      const il=raid?Math.max(...DROP[boss].map(it=>ITEM[it.id].il)):dg.lv+2;
      build(boss,id,dg.min,il,raid?(last?.30:.15):(last?.08:.03),raid?(last?.015:.0015):(last?.0005:0),
        raid?(last?'raidEnd':'raid'):(last?'partyEnd':'party'),dg.n+' · '+(s.bn||MOB[boss].n.split(' · ').pop()));
    });
  }
}
// 英雄装备保留同款词缀、攻速和原画。独立编号供存档与收藏使用，不往普通掉落池追加物品。
const KH_HERO_IL_BONUS=4;
function khHeroItemId(id) {
  const next=id+'_hero';
  return ITEM[next]?.heroic?next:id;
}
{
  const ids=new Set();
  for(const boss of Object.keys(DROP_N)){
    for(const it of DROP[boss])ids.add(it.id);
    for(const id of Object.values(KH_SET_BOSS[boss]||{}))ids.add(id);
    if(KH_RARE_BY_BOSS[boss])ids.add(KH_RARE_BY_BOSS[boss]);
    for(const id of KH_WL_DROP[boss]||[])ids.add(id);
  }
  for(const weapon of Object.values(KH_LEGEND)){
    for(let id=weapon;id;id=KH_ASCEND[id]?.next)ids.add(id);
  }
  for(const baseId of ids){
    const base=ITEM[baseId], id=baseId+'_hero', il=base.il+KH_HERO_IL_BONUS;
    // 小件的点数取整后也应有提升，原本没有的属性保持为零。
    const raise=n=>n?Math.max(n+1,Math.round(n*il/base.il*1.08)):0;
    const green=Object.fromEntries(Object.entries(base.green).map(([k,v])=>[k,raise(v)]));
    const source=base.legend?'英雄团本 · 首领额外掉落':'英雄 · '+(base.source||MOB[base.from].n.split(' · ').pop());
    addItem({...base,id,baseId,il,heroic:true,minLv:40,n:'英雄·'+base.n,source,
      pow:raise(base.pow),sta:raise(base.sta),arm:raise(base.arm),green,
      ...(base.wt?{wmin:raise(base.wmin),wmax:raise(base.wmax)}:{})});
    const step=KH_ASCEND[baseId];
    if(step)KH_ASCEND[id]={cost:step.cost,next:step.next+'_hero'};
  }
  for(const baseId of Object.values(KH_LEGEND)){
    let id=khHeroItemId(baseId);
    while(KH_ASCEND[id]){
      const {next,cost}=KH_ASCEND[id];
      ITEM[next].source=ITEM[id].n+' 消耗 '+cost+' 枚晨星碎片升阶';
      id=next;
    }
  }
}
// 只在生成角色面板时结算；战斗帧内不扫描背包和装备。
function khRelicEffects(ch,o){
  const mod=(ids,sec)=>{
    for(const id of ids){
      const m=o.mods[id]||(o.mods[id]={});m.cd=(m.cd||0)-sec;
    }
  };
  const resource=k=>{o.regenK=(o.regenK||0)+k;o.rageK=(o.rageK||0)+k};
  for(const s of ['back','neck','ring','ring2','trinket','trinket2']){
    const it=ITEM[ch.eq[s]];
    if(!it?.relic||!it.khRare||khSlotBase(s)!==it.slot||ch.lv<it.lv||(s!==it.slot&&khSameGear(ch.eq[it.slot],it)))continue;
    switch(it.relic){
      case 'stride':o.spdK=(o.spdK||0)+.02;break;
      case 'life':o.hpMax=Math.round(o.hpMax*1.02);break;
      case 'flow':resource(.03);break;
      case 'edge':o.crit+=.01;break;
      case 'aid':o.healP*=1.03;break;
      case 'tide':o.dmgP*=1.015;o.healP*=1.015;break;
      case 'hold':o.hpMax=Math.round(o.hpMax*1.03);if(o.role==='tank')o.thrK=(o.thrK||0)+.08;break;
      case 'step':mod(['w_charge','r_step','m_blink','h_roll'],1);break;
      case 'break':mod(['w_bash','pl_hammer','r_kick','m_counter','h_conc','p_purify'],1);break;
      case 'feast':o.dmgP*=1.02;o.healP*=1.02;o.hpMax=Math.round(o.hpMax*1.01);break;
      case 'sky':o.crit+=.02;resource(.04);break;
    }
  }
}
function khLootInfo(boss,party,cls,heroic=false,ch=null){
  const rule=KH_LOOT_RULE[boss],wild=rule?.kind==='elite';
  const count=rule&&!wild?(DROP_N[boss]||2):0;
  const classes=party?.length?[...new Set(party.map(p=>p.cls).filter(c=>CLS[c]))]:cls==='warlock'?CLS_ALL:CLS_LIST;
  const split=(ids,p)=>ids.map(id=>({id,p:p/ids.length}));
  const mountId=rule?khMountDrop(boss):'',mount=mountId?khMountChance(boss,ch):0;
  const setIds=DROP_N[boss]?classes.map(c=>khSetDrop(boss,c)).filter(id=>ITEM[id]):[];
  // 橙武封存时这一池为空：不掷点，不动保底次数，也不拿别的装备顶替。
  const legIds=KH_LEGEND_ON&&rule?.legend&&typeof KH_LEGEND!=='undefined'?classes.map(c=>KH_LEGEND[c]).filter(id=>ITEM[id]):[];
  const rare=rule?.rare||0,legend=legIds.length?rule.legend:0;
  const own=count&&classes.includes('warlock')&&KH_WL_DROP[boss]||[];      // 术士单独补的法杖，队里有术士才进池（gear/warlock.js）
  const base=(count?DROP[boss]||[]:[]).map(o=>ITEM[o.id]).concat(own.map(id=>ITEM[id])).filter(it=>!it.setTier&&!it.legend&&!it.khRare);
  const mine=base.filter(it=>cls&&canUse(cls,it));
  const size=Math.min(base.length,count-(setIds.length?1:0)),first=mine.length&&size>0;
  // 一件从适用池，余下从未抽到的全池不放回。计算首抽和后续抽取的总概率。
  const rem=first?(size-1)/Math.max(1,base.length-1):size/Math.max(1,base.length);
  const info={count,rare,legend,mount,
    sets:split(setIds,1),
    base:base.map(it=>{const p=first&&mine.includes(it)?1/mine.length:0;return {id:it.id,p:p+(1-p)*rem,favored:!!p}}),
    rares:rare?split([KH_RARE_BY_BOSS[boss]],rare):[],
    legends:split(legIds,legend),mounts:mount?split([mountId],mount):[]};
  if(heroic&&DROP_N[boss])for(const key of ['sets','base','rares','legends']){
    for(const row of info[key])row.id=khHeroItemId(row.id);
  }
  if(ch&&info.legend)khPersonalLegends(ch,info,rule.kind);
  return info;
}
function khDrawLoot(boss,party,cls,random=MRND,heroic=false,ch=null){
  const info=khLootInfo(boss,party,cls,heroic,ch),picks=[];
  const take=pool=>{if(pool.length)picks.push(ITEM[pool[Math.floor(random()*pool.length)].id])};
  take(info.sets);
  const rest=info.base.slice(),mine=rest.filter(x=>x.favored);
  if(mine.length&&picks.length<info.count)take(mine);
  while(picks.length<info.count){
    const next=rest.filter(a=>!picks.some(it=>it.id===a.id));if(!next.length)break;
    take(next);
  }
  if(info.rare&&random()<info.rare)take(info.rares);
  if(info.legend&&(info.forced||random()<info.legend)){
    if(info.bias||info.forced){
      let roll=random()*info.legend;
      const row=info.legends.find(r=>(roll-=r.p)<0)||info.legends.find(r=>r.p>0);
      if(row)picks.push(ITEM[row.id]);
    }else take(info.legends);
  }
  if(ch&&info.legend){
    if(picks.some(it=>it.legend&&it.setCls===ch.cls))delete ch.khLegPity;
    else if(KH_LOOT_RULE[boss].kind==='raidEnd')ch.khLegPity=Math.min(40,(ch.khLegPity||0)+1);
  }
  const ride=info.mount&&random()<info.mount?info.mounts[0].id:'';
  return {picks,ride};
}
function khExtraElite(ch,e,kills,out,random=MRND,drop=null){
  const {picks,ride:luck}=khDrawLoot(e.mob,null,ch.cls,random),ride=luck||(khWolfDue(ch)?'wolf':'');
  if(drop){
    if(picks[0])drop.items.push(picks[0].id);
    if(ride&&!khMountOwned(ch,ride)&&!ch.khCorpses?.rows?.some(r=>r.ride===ride))drop.ride=ride;
    return
  }
  const earned=ride&&khMountGrant(ch,ride,{boss:e.mob,kills}),it=picks[0];
  if(!it&&!earned)return;
  const found=out.khFind={mount:earned?ride:'',item:it?.id||'',held:false};
  if(!it)return;
  if(addItem2(ch,it.id,{boss:e.mob,kills,gearSource:'wild',tradeable:true})==='bag'){if(!ch.khEpic)ch.khEpic=it.id;out.items.push(it.id);return}
  found.held=true;
  khStashPut(ch,{id:it.id,boss:e.mob,kills});
}
// 满包时只保存归属凭据。领取直接移动这条记录，不再击杀、抽取或掷点。
function khStashPut(ch,r){
  const me=r.rolls?.find(u=>u.me);
  const row={id:r.id,boss:r.boss,kills:r.kills};
  if(me){
    row.roll=me.v;row.choice=me.choice;row.dice=me.dice.slice(-8);
    row.partySize=r.rolls.length;
    row.contestants=r.rolls.filter(u=>!u.me&&u.choice===me.choice).length;
  }
  (ch.khStash||(ch.khStash=[])).push(row);
}
// 用凭据上的击杀来源和掉落表复核，不按领取时所在的地图决定绑定。旧任务、补发及团本散件不能冒充野外装备。
function khStashSource(row){
  const {id,boss}=row;
  if(!boss)return 'reward';
  if(!row.roll&&Object.hasOwn(MOB,boss)&&!MOB[boss].boss&&
     (id.startsWith('g_')||KH_LOOT_RULE[boss]?.kind==='elite'&&
      (id===(ELITE_DROP[boss]||MOB[boss].drop)||id===KH_RARE_BY_BOSS[boss]||
       CLS_LIST.some(cls=>khFieldPrize(boss,cls)===id))))return 'wild';
  return 'dungeon'
}
function khStashTake(ch,row){
  const i=ch.khStash?.indexOf(row)??-1;
  if(i<0||!ITEM[row.id]||ch.bag.length>=khBagCap(ch))return false;
  const gearSource=khStashSource(row);
  const info={boss:row.boss,kills:row.kills,contestants:row.contestants,partySize:row.partySize,
    gearSource,tradeable:gearSource==='wild',hold:true};
  if(row.roll)info.roll={rolls:[{me:1,v:row.roll,choice:row.choice,dice:row.dice}]};
  if(addItem2(ch,row.id,info)!=='bag')return false;
  if(ITEM[row.id].q===3&&!ITEM[row.id].legend&&!ch.khEpic)ch.khEpic=row.id;
  ch.khStash.splice(i,1);
  if(!ch.khStash.length)delete ch.khStash;
  return true;
}

