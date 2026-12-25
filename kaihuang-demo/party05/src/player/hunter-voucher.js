// 兑换角色由本地装备模板生成。每份存档各限领一次，不导入其他角色、财物或副本进度。
const KH_MID_WARRIOR_GIFT={prefix:'ZP',digest:'CZFW0KXJlYTxuDnBFUcBO9vnSG_wxw7awbLtotMDRWI'};
const KH_HUNTER_GIFT={prefix:'LR',digest:'tg0zRXHS5gg0iH28U1hFDQKIcWyGRytvT4kShJ0S-yo'};
const KH_LOW_HUNTER_GIFT={prefix:'DL',digest:'kQ4fmnuKK5wHZSc3sy3Q-O0K-We2TY2xzUB09EbkdjA'};

const KH_PALADIN_GIFT={prefix:'QS',digest:'fL1_0ydvSCy8PvFK1V8RoSsOW1RgBOnis2uNtlJk7JQ'};
// 低配骑士与中配骑士独立领取，共用三系训练和换装。
const KH_LOW_PALADIN_GIFT={prefix:'DQ',digest:'jjZn6ulx9iMmWzvyAdjLn-QnYAZ-01boyXhTsaQaHgI'};

const KH_ROGUE_GIFT={prefix:'CK',digest:'Gl-KjjHL9J57uw80_EVa40NAqFJte6D6INd0gO4lzAs'};

// 三阶双橙角色各自记录领取资格。职业预设标记只负责训练、换装和集合石。
const KH_RAID_WARRIOR_GIFT={prefix:'SZ',digest:'kq8RJn0BG1WpWpg2atd-QhD3NzJBjzEUV-Hm8txU5ew',cls:'warrior',label:'战士',flag:'khRaidWarriorGift',trial:'khWarriorTrial'};
const KH_RAID_ROGUE_GIFT={prefix:'SC',digest:'PoUsFbpUfQ2Cl6FK74UjkNwMNiMLMIu9GnWlmM3bmug',cls:'rogue',label:'刺客',flag:'khRaidRogueGift',trial:'khRogueTrial'};
const KH_RAID_PRIEST_GIFT={prefix:'SM',digest:'GfU8D1hvbe3BoRywPQ9qpm2gkZkXdWLU83YqGZ08n4A',cls:'priest',label:'牧师',flag:'khRaidPriestGift',trial:'khPriestTrial'};
const KH_RAID_CHAR_GIFTS=[KH_RAID_WARRIOR_GIFT,KH_RAID_ROGUE_GIFT,KH_RAID_PRIEST_GIFT];

function khHunterTrain(ch,ti){
  if(ch?.khHunterTrial!==1||ch.cls!=='hunter'||ch.lv!==LV_CAP||![0,1,2].includes(ti))return false;
  const c={cls:'hunter',lv:ch.lv,tal:{},bar:CLS.hunter.sk.concat(''),barSet:0};
  lvLearn(c);
  for(const branch of botTrees('hunter',ti)){
    for(const t of TREE.hunter[branch].t)while(talAdd(c,t.id)){}
  }
  if(talLeft(c)!==0||!khMainSet(c,ti)||khSpec(c)?.ti!==ti)return false;
  khMainBarRefresh(c);
  const core=[INTR_SK.hunter,...khMainSkills(c,khSpec(c))];
  if(!khBurstId(c)||c.bar.includes('')||new Set(c.bar).size!==SK_SLOTS||!core.every(id=>c.bar.includes(id)))return false;
  // 分别复制两套技能栏，之后玩家可独立调整。校验完才更改当前角色。
  Object.assign(ch,{tal:c.tal,khMain:ti,tv:TAL_VER,barSet:0,otherBar:skillBarCopy(c)},skillBarCopy(c));
  return true;
}

function khLowHunterPreset(fac){return khHunterPreset(fac,true)}
function khHunterPreset(fac,low=false){
  const bad=()=>{throw Error('猎人配装与当前版本不兼容，未领取。')};
  const base=low?'追风':TREE.hunter[0].t.find(t=>t.row===5)?.n||'穿杨';
  const name=khTrialName(base);
  if(!name)throw Error('猎人角色名已被占用，原角色已保留。');
  const hero=newChar(fac,BOT_RACE[fac].hunter,'hunter',name);
  hero.lv=LV_CAP;hero.khHunterTrial=1;
  if(low)hero.khLowHunterTrial=1;
  const tier=low?1:3;
  // 低配三套都保留普通天倾墟的两枚戒指和天倾之石。核心只替换英雄幽都的腕、颈或第二饰品。
  const common=low?{
    weapon:KH_LEGEND.hunter,back:khOrangeComId('hunter'),
    neck:khHeroItemId('k6_t_taotie_neck_0'),wrist:khHeroItemId('k6_t_yong_wrist_1'),
    ring:'q1_ring',ring2:'q3_ring',trinket:'q8_trk',trinket2:khHeroItemId('r3_trk')
  }:{
    weapon:KH_LEGEND.hunter,neck:'nt_dragon_neck',back:'rare6_nt_dragon',wrist:'nt_dragon_wristleather',
    ring:'rare6_nt_king',ring2:'set3_hunter_ring',trinket:'nt_dragon_trinket',trinket2:'nt_king_trinket'
  };
  for(const s of KH_WEAVE_PARTS)if(s){
    const id='set'+tier+'_hunter_'+s;
    common[s]=low?khHeroItemId(id):id;
  }
  // 三套共用一把原始橙弓，随主修切换形态，封存规则与其他角色一致。
  const owned=new Set();
  for(const [i,part] of ['wrist','neck','trinket2'].entries()){
    const eq={...common,[part]:khOrangeId('hunter',i)};
    hero.eq={};
    for(const slot of SLOTS){
      const id=eq[slot],it=ITEM[id];
      if(!it||!khCanSlot(hero,it,slot))bad();
      if(low&&!it.khOrange&&slot!=='weapon'){
        const heroic=slot!=='ring'&&slot!=='ring2'&&slot!=='trinket';
        if(!!it.heroic!==heroic||!raidBosses(heroic?'youdu':'tianqing').includes(it.from))bad();
      }else if(it.heroic)bad();
      hero.eq[slot]=id;owned.add(id);
    }
    if(!khHunterTrain(hero,i)||!khFitSave(hero,i,TREE.hunter[i].n))bad();
    hero.khFits[i].khHunter=i+1;
    const st=charStats(hero),f=st.flags;
    if(khLegendWorn(hero)!=='hunter'+i||f.khOrange!=='hunter'+i||f.khOrT!==1||
       f.khSu6!==tier||ITEM[hero.eq.weapon].il!==53||khSetCount(hero,tier)!==6)bad();
    if(low&&(f.khOrCom!=='hunter'||f.khOrComT!==1))bad();
  }
  if(owned.size!==17||!khHunterTrain(hero,0))bad();
  hero.eq={...hero.khFits[0].eq};
  const worn=new Set(Object.values(hero.eq));
  hero.bag=[...owned].filter(id=>!worn.has(id));
  for(const id of owned)khRemember(hero,id,{source:'猎人兑换装备'});
  return hero;
}

async function khRedeemTrial(gift,code,stillOpen){
  const raid=KH_RAID_CHAR_GIFTS.includes(gift);
  const offer=raid?{...gift,tier:'三阶双橙',make:fac=>khRaidPreset(fac,gift.cls)}:
    gift===KH_MID_WARRIOR_GIFT?{label:'战士',tier:'中配',flag:'khMidWarriorGift',trial:'khMidWarriorTrial',make:khMidWarriorPreset}:
    gift===KH_ROGUE_GIFT?{label:'刺客',tier:'低配',flag:'khRogueGift',trial:'khRogueTrial',make:khRoguePreset}:
    gift===KH_LOW_HUNTER_GIFT?{label:'猎人',tier:'低配',flag:'khLowHunterGift',trial:'khLowHunterTrial',make:khLowHunterPreset}:
    gift===KH_LOW_PALADIN_GIFT?{label:'骑士',tier:'低配',flag:'khLowPaladinGift',trial:'khLowPaladinTrial',make:khLowPaladinPreset}:
    gift===KH_PALADIN_GIFT?{label:'骑士',tier:'中配',flag:'khPaladinGift',trial:'khPaladinTrial',make:khPaladinPreset}:
    gift===KH_HUNTER_GIFT?{label:'猎人',tier:'中配',flag:'khHunterGift',trial:'khHunterTrial',make:khHunterPreset}:null;
  if(!offer)return {error:'兑换码不正确，请检查后重试。'};
  const {label,tier,flag,trial,make}=offer;
  const ch=CH,save=SAVE,rev=save.khRev;
  const valid=()=>ch&&stillOpen()&&SCREEN==='pop'&&!G&&SAVE===save&&CH===ch&&save.chars[save.cur]===ch&&save.khRev===rev;
  const stale={error:'请回到主城，重新打开兑换码页面。'};
  if(!valid())return stale;
  const error=await khGiftCheck(gift,code);
  if(error)return {error};
  try{
    if(KC.busy)await KC.busy;
    if(!valid())return stale;
    if(KC.active)kcValid();
    if(khOtherSave()||KC.block||KC.review||KC.leaving||KC.checking||KC.meta&&!KC.active)
      return {error:'请先完成存档同步，再领取'+label+'。'};
    // 同职业可以领取不同配装。三阶双橙和旧版领取记录互不占用。
    const sameTier=c=>raid?c.khRaidTrial===1&&c.cls===gift.cls:
      !c.khRaidTrial&&c[trial]&&!(gift===KH_PALADIN_GIFT&&c.khLowPaladinTrial)&&!(gift===KH_HUNTER_GIFT&&c.khLowHunterTrial);
    if(save[flag]||save.chars.some(sameTier))return {error:'本存档已领取过'+tier+label+'。'};
    if(!khFreeCharSlots(save.chars))return {error:'角色栏已满，未替换任何角色，兑换码未使用。'};
    const hero=make(ch.fac),rank=KH_LEGEND_ON?'橙武和橙装均未升阶':'橙装未升阶，橙武本赛季封存';
    khAppendTrial(hero,flag);
    if(raid){
      const weapon=KH_LEGEND_ON?'原始橙武':'原始橙武特效已封印';
      return {[gift.cls]:hero,message:'已新增 40 级'+label+'「'+hero.name+'」。英雄 T1 六件套、普通 T2 散件 3 件，核心橙和通用橙均为三阶，'+weapon+'。可在角色页切换三系预设。'}
    }
    if(gift===KH_MID_WARRIOR_GIFT)return {warrior:hero,message:'已新增 40 级战士「'+hero.name+'」，装等 '+charStats(hero).il+'。普通王庭 T3 六件套，'+rank+'。角色页点「破阵 ▾」可切换铁壁或狂澜。'};
    if(gift===KH_ROGUE_GIFT)return {rogue:hero,message:'已新增 40 级刺客「'+hero.name+'」，装等 '+charStats(hero).il+'。英雄 T1 无面六件套，'+rank+'。角色页点「奇袭 ▾」可切换淬毒或影遁。'};
    if(gift===KH_PALADIN_GIFT||gift===KH_LOW_PALADIN_GIFT)return {paladin:hero,message:'已新增 40 级圣骑士「'+hero.name+'」，装等 '+charStats(hero).il+'。'+(hero.khLowPaladinTrial?'英雄 T1 照幽':'普通 T3 ')+'六件套，'+rank+'。回城后在角色页点「惩戒 ▾」可切换守誓或圣疗。'};
    const set=hero.khLowHunterTrial?'英雄 T1 穷奇翼六件套、普通 T2 天倾墟散件 3 件、双橙已装备':'普通逐月猎手六件套';
    return {hunter:hero,message:'已新增 40 级猎人「'+hero.name+'」，装等 '+charStats(hero).il+'。'+set+'，'+rank+'。角色页点「精准 ▾」可切换驭兽或游猎。'};
  }catch(e){return {error:/[\u3400-\u9fff]/.test(e?.message||'')?e.message:'未能添加'+label+'，请检查存档后重试。'}}
}

// 圣骑士以惩戒开局。仅在所有天赋和技能栏校验通过后替换角色的两套技能栏。
function khPaladinTrain(ch,ti){
  if(ch?.khPaladinTrial!==1||ch.cls!=='paladin'||ch.lv!==LV_CAP||![0,1,2].includes(ti))return false;
  const c={cls:ch.cls,lv:ch.lv,tal:{},bar:CLS.paladin.sk.concat(''),barSet:0};
  lvLearn(c);
  for(const branch of botTrees(c.cls,ti)){
    for(const t of TREE.paladin[branch].t)while(talAdd(c,t.id)){}
  }
  if(talLeft(c)!==0||!khMainSet(c,ti)||khSpec(c)?.ti!==ti)return false;
  khMainBarRefresh(c);
  const core=[INTR_SK.paladin,['pl_taunt','pl_dawn','pl_judge'][ti],...khMainSkills(c,khSpec(c))];
  if(!khBurstId(c)||c.bar.includes('')||new Set(c.bar).size!==SK_SLOTS||!core.every(id=>c.bar.includes(id)))return false;
  Object.assign(ch,{tal:c.tal,khMain:ti,tv:TAL_VER,barSet:0,otherBar:skillBarCopy(c)},skillBarCopy(c));
  return true;
}

function khLowPaladinPreset(fac){return khPaladinPreset(fac,true)}
function khPaladinPreset(fac,low=false){
  const bad=()=>{throw Error('圣骑士配装与当前版本不兼容，未领取。')};
  const name=khTrialName(low?'曙光':'陨光');
  if(!name)throw Error('圣骑士角色名已被占用，原角色已保留。');
  const hero=newChar(fac,RAID_RACE[fac].paladin[0],'paladin',name);
  hero.lv=LV_CAP;hero.khPaladinTrial=1;
  if(low)hero.khLowPaladinTrial=1;
  const tier=low?1:3,bosses=low?raidBosses('youdu'):null;
  const common=low?{
    weapon:KH_LEGEND.paladin,neck:'k6_t_taotie_neck_0',back:'k6_t_yong_back_0',wrist:'k6_t_yong_wrist_2',
    ring:'rare6_t_hundun',ring2:'r4_ring',trinket:'r4_trk',trinket2:'k6_t_lei_trinket_0'
  }:{
    weapon:KH_LEGEND.paladin,neck:'nt_dragon_neck',back:'rare6_nt_dragon',wrist:'nt_dragon_wristplate',
    ring:'rare6_nt_king',ring2:'set3_paladin_ring',trinket:'nt_dragon_trinket',trinket2:'nt_king_trinket'
  };
  for(const s of KH_WEAVE_PARTS)if(s)common[s]='set'+tier+'_paladin_'+s;
  if(low)for(const s of SLOTS)if(s!=='weapon')common[s]=khHeroItemId(common[s]);
  // 锤盾、权杖和双手战锤共用原始橙武。圣疗与惩戒替换第二饰品。
  const owned=new Set();
  for(const [i,part] of ['wrist','trinket2','trinket2'].entries()){
    const eq={...common,[part]:khOrangeId('paladin',i)};
    hero.eq={};
    for(const slot of SLOTS){
      const id=eq[slot],it=ITEM[id];
      if(!it||!khCanSlot(hero,it,slot))bad();
      if(low&&slot!=='weapon'&&slot!==part ? !it.heroic||!bosses.includes(it.from) : it.heroic)bad();
      hero.eq[slot]=id;owned.add(id);
    }
    if(!khPaladinTrain(hero,i)||!khFitSave(hero,i,TREE.paladin[i].n))bad();
    hero.khFits[i].khPaladin=i+1;
    const f=charStats(hero).flags;
    if(khLegendWorn(hero)!=='paladin'+i||f.khOrange!=='paladin'+i||f.khOrT!==1||
      f.khSu6!==tier||ITEM[hero.eq.weapon].il!==53||khSetCount(hero,tier)!==6)bad();
  }
  if(owned.size!==17)bad();
  const worn=new Set(Object.values(hero.eq));
  hero.bag=[...owned].filter(id=>!worn.has(id));
  for(const id of owned)khRemember(hero,id,{source:'圣骑士兑换装备'});
  return hero;
}

// 低配刺客从奇袭开始。更换预设时，先在临时角色上检查主修、打断、位移和爆发。
function khRogueTrain(ch,ti){
  if(ch?.khRogueTrial!==1||ch.cls!=='rogue'||ch.lv!==LV_CAP||![0,1,2].includes(ti))return false;
  const c={cls:ch.cls,lv:ch.lv,tal:{},bar:CLS.rogue.sk.concat(''),barSet:0};
  lvLearn(c);
  for(const branch of botTrees(c.cls,ti)){
    for(const t of TREE.rogue[branch].t)while(talAdd(c,t.id)){}
  }
  if(talLeft(c)!==0||!khMainSet(c,ti)||khSpec(c)?.ti!==ti)return false;
  khMainBarRefresh(c);
  const core=[INTR_SK.rogue,'r_cut','r_exec','r_step','r_poison',['r_stab','r_cloud','r_flurry'][ti],...khMainSkills(c,khSpec(c))];
  if(!khBurstId(c)||c.bar.includes('')||new Set(c.bar).size!==SK_SLOTS||!core.every(id=>c.bar.includes(id)))return false;
  Object.assign(ch,{tal:c.tal,khMain:ti,tv:TAL_VER,barSet:0,otherBar:skillBarCopy(c)},skillBarCopy(c));
  return true;
}

function khRoguePreset(fac){
  const bad=()=>{throw Error('刺客配装与当前版本不兼容，未领取。')};
  const name=khTrialName('夜刃');
  if(!name)throw Error('刺客角色名已被占用，原角色已保留。');
  const hero=newChar(fac,BOT_RACE[fac].rogue,'rogue',name);
  hero.lv=LV_CAP;hero.khRogueTrial=1;
  // 除原始橙武和本系橙装外，六件无面和全部散件均来自英雄幽都。
  const common={
    neck:'k6_t_taotie_neck_0',back:'k6_t_yong_back_0',wrist:'k6_t_yong_wrist_1',
    ring:'rare6_t_hundun',ring2:'r4_ring',trinket:'r4_trk',trinket2:'k6_t_lei_trinket_0'
  };
  for(const s of KH_WEAVE_PARTS)if(s)common[s]='set1_rogue_'+s;
  const bosses=raidBosses('youdu'),owned=new Set();
  for(const [i,part] of ['trinket2','ring2','back'].entries()){
    hero.eq={};
    for(const slot of SLOTS){
      const id=slot==='weapon'?KH_LEGEND.rogue:slot===part?khOrangeId('rogue',i):khHeroItemId(common[slot]);
      const it=ITEM[id];
      if(!it||!khCanSlot(hero,it,slot))bad();
      if(slot!=='weapon'&&slot!==part&&(!it.heroic||!bosses.includes(it.from)))bad();
      hero.eq[slot]=id;owned.add(id);
    }
    if(!khRogueTrain(hero,i)||!khFitSave(hero,i,TREE.rogue[i].n))bad();
    hero.khFits[i].khRogue=i+1;
    const f=charStats(hero).flags;
    if(khLegendWorn(hero)!=='rogue'+i||f.khOrange!=='rogue'+i||f.khOrT!==1||
       f.khSu6!==1||ITEM[hero.eq.weapon].il!==53||khSetCount(hero,1)!==6)bad();
  }
  if(owned.size!==17||!khRogueTrain(hero,0))bad();
  hero.eq={...hero.khFits[0].eq};
  const worn=new Set(Object.values(hero.eq));
  hero.bag=[...owned].filter(id=>!worn.has(id));
  for(const id of owned)khRemember(hero,id,{source:'刺客兑换装备'});
  return hero;
}

// 两个治疗主修保留驱散和群愈，咒系的群愈会变为咒焰。校验完成前不改原角色。
function khPriestTrain(ch,ti){
  if(ch?.khPriestTrial!==1||ch.khRaidTrial!==1||ch.cls!=='priest'||ch.lv!==LV_CAP||![0,1,2].includes(ti))return false;
  const c={cls:ch.cls,lv:ch.lv,tal:{},bar:CLS.priest.sk.concat(''),barSet:0};
  lvLearn(c);
  if(!khTalTop(c,ti)||talLeft(c)!==0||khSpec(c)?.ti!==ti)return false;
  const core=['p_smite','p_mend','p_hot','p_purify','p_prayer',ti===2?'p_drain':'p_ward',...khMainSkills(c,khSpec(c))];
  if(!khBurstId(c)||c.bar.includes('')||new Set(c.bar).size!==SK_SLOTS||!core.every(id=>c.bar.includes(id)))return false;
  Object.assign(ch,{tal:c.tal,khMain:ti,tv:TAL_VER,barSet:0,otherBar:skillBarCopy(c)},skillBarCopy(c));
  return true;
}

// 三个独立的正式角色。每套方案都保留英雄幽都六件、三件普通天倾墟散件、两件英雄幽都散件。
// 橙武取原始物品，按赛季统一封存。三系核心和职业通用橙装各一件，物品和阶位随角色保存。
function khRaidPreset(fac,cls){
  const H=khHeroItemId,core=ti=>khOrangeId(cls,ti);
  const config={
    warrior:{base:'逐岳',key:'khWarrior',train:khWarriorTrain,start:1,parts:[
      {back:core(0),wrist:H('k6_t_fei_wrist_2'),ring2:'rare6_tq_ge',trinket2:H('k6_t_lei_trinket_0')},
      {wrist:core(1),trinket2:'q4_trk'},
      {ring2:core(2),wrist:'k6_tq_xiqu_wrist_2',trinket2:H('k6_t_lei_trinket_0')}
    ]},
    rogue:{base:'逐影',key:'khRogue',train:khRogueTrain,start:0,parts:[
      {trinket2:core(0)},{ring2:core(1)},{back:core(2)}
    ]},
    priest:{base:'清祈',key:'khPriest',train:khPriestTrain,start:0,parts:[
      {neck:core(0),trinket2:'rare6_tq_chen'},
      {neck:'k6_tq_gonggong_neck_0',trinket:'rare6_tq_chen',trinket2:core(1)},
      {neck:core(2),trinket2:'rare6_tq_zhurong'}
    ]}
  }[cls];
  const bad=()=>{throw Error('英雄 T1 预设与当前版本不兼容，未领取。')};
  if(!config||!BOT_RACE[fac]?.[cls])bad();
  const {base,key,train,start,parts}=config,name=khTrialName(base);
  if(!name)throw Error('角色名已被占用，原角色已保留。');
  const hero=newChar(fac,BOT_RACE[fac][cls],cls,name),common=khOrangeComId(cls),owned=new Set();
  hero.lv=LV_CAP;hero.khRaidTrial=1;hero[key+'Trial']=1;hero.khOrT={[common]:3};
  const gear={weapon:KH_LEGEND[cls],back:H('k6_t_yong_back_0'),ring:'q1_ring',ring2:H('r4_ring'),
    trinket:'q8_trk',[ITEM[common].slot]:common};
  if(cls==='rogue')Object.assign(gear,{neck:'k6_tq_gonggong_neck_0',trinket2:H('k6_t_lei_trinket_0')});
  for(const slot of KH_WEAVE_PARTS)if(slot)gear[slot]=H('set1_'+cls+'_'+slot);
  const first=raidBosses('youdu'),second=raidBosses('tianqing');
  for(const [i,part] of parts.entries()){
    if(!train(hero,i))bad();
    const eq={...gear,...part};
    hero.khOrT[core(i)]=3;hero.eq={};
    let t2=0;
    for(const slot of SLOTS){
      const id=eq[slot],it=ITEM[id];
      if(!it||!khCanSlot(hero,it,slot))bad();
      if(!it.khOrange&&slot!=='weapon'){
        if(!it.heroic&&second.includes(it.from))t2++;
        else if(!it.heroic||!first.includes(it.from))bad();
      }
      hero.eq[slot]=id;owned.add(id);
    }
    const f=charStats(hero).flags;
    if(t2!==3||f.khSu6!==1||khSetCount(hero,1)!==6||khLegendWorn(hero)!==cls+i||
       ITEM[hero.eq.weapon].il!==53||f.khOrange!==cls+i||f.khOrT!==3||f.khOrCom!==cls||f.khOrComT!==3||
       !khFitSave(hero,i,TREE[cls][i].n))bad();
    hero.khFits[i][key]=i+1;
  }
  if(!train(hero,start))bad();
  hero.eq={...hero.khFits[start].eq};
  const worn=new Set(Object.values(hero.eq));
  hero.bag=[...owned].filter(id=>!worn.has(id));
  for(const id of owned)khRemember(hero,id,{source:'英雄 T1 兑换装备'});
  return hero;
}
