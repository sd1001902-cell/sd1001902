// 旧版允许 6 人加三种指定兑换角色。只有读入整档时兼容这种九人名单，不能据此新增。
const KH_SAVED_CHAR_MAX=9;
function khSavedRosterFits(chars){
  if(chars.length<=CHAR_MAX)return true;
  return chars.length===KH_SAVED_CHAR_MAX&&chars.some(c=>c?.khRogueTrial===1&&!c.khRaidTrial)&&
    chars.some(c=>c?.khLowPaladinTrial===1)&&chars.some(c=>c?.khMidWarriorTrial===1);
}
// 仅查传入的名单和草稿。导入、找回、读本机档都不能创建账本或推进结算。
function khCheckEconomyChar(ch){
  if(!khEco.valid(ch.khEco))throw Error('市集或生活记录异常');
  if(ch.khKillCarry!==undefined&&(!Number.isSafeInteger(ch.khKillCarry)||ch.khKillCarry<0||ch.khKillCarry>19))
    throw Error('击杀金币余数异常');
  if(!khEco.get('gearTrade').validChar(ch))throw Error('单件装备记录异常');
  if(!khEco.get('market').validGear(ch))throw Error('装备拍卖记录异常');
  for(const key of ['repair','aid']){
    const mod=khEco.get(key);
    if(mod?.validChar&&!mod.validChar(ch))throw Error(key==='aid'?'角色互助记录异常':'角色维修记录异常');
  }
}
function khCheckEconomyWorld(save){
  if(save.khDeleted!==undefined){
    const removed=new Set();
    if(!Array.isArray(save.khDeleted)||!save.khDeleted.every(r=>{
      if(!r||typeof r.k!=='string'||Object.keys(r).length!==2||!Number.isSafeInteger(r.t)||r.t<0||r.t>8640000000000000)return false;
      const id=/^deleted:([a-zA-Z0-9_-]{1,128}):[a-zA-Z0-9_-]{1,48}$/.exec(r.k)?.[1];
      if(!id||id==='prototype'||Object.hasOwn(Object.prototype,id)||removed.has(id))return false;
      removed.add(id);return true
    })||save.chars.some(ch=>removed.has(ch.id)))throw Error('角色找回记录异常');
  }
  if(khEco.get('market').validGearSave?.(save)===false)throw Error('装备交易归属异常');
  for(const [key,label] of [['market','共享市场'],['gearTrade','装备归属'],['repair','居民维修'],['aid','共享互助']]){
    const mod=khEco.get(key);
    if(mod?.validWorld){
      if(!mod.validWorld(save))throw Error(label+'记录异常');
    }else if(key==='market'&&save.khMarket!==undefined||key==='aid'&&save.khAid!==undefined||
      key==='repair'&&save.soc?.P?.some(p=>p?.khWear!==undefined)){
      throw Error('此版本无法核对'+label+'记录，请更新后再导入');
    }
  }
}
// 外部档一律先校验 JSON 数据，再交给原有读档迁移。这里不改 SAVE、角色或传入对象。
// 伙伴备用装备能不能留：认得、不是橙装、这个职业能穿、没穿在身上。能留就给出部位和套装档，每档只留一件。
function khSpareKey(kit,cls,id){
  const it=typeof id==='string'&&Object.hasOwn(ITEM,id)&&ITEM[id];
  return it&&it.q!==4&&KH_CREW_PIECES.includes(it.slot)&&kit.eq?.[it.slot]!==id&&khCanSlot({cls,lv:LV_CAP,eq:kit.eq||{}},it,it.slot)?it.slot+':'+(it.setTier||0):''
}
function khCheckImport(save,repair=false){
  const need=(ok,why='存档数据损坏')=>{if(!ok)throw new Error(why)};
  const num=(v,lo=0,hi=Number.MAX_SAFE_INTEGER)=>Number.isFinite(v)&&v>=lo&&v<=hi;
  const int=(v,lo,hi)=>Number.isSafeInteger(v)&&num(v,lo,hi);
  const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  const own=(table,id)=>typeof id==='string'&&Object.hasOwn(table,id);
  const list=(v,max=50000)=>Array.isArray(v)&&v.length<=max;
  const str=(v,max=128)=>typeof v==='string'&&v.length<=max;
  const flag=v=>v===0||v===1||typeof v==='boolean';
  const time=t=>num(t,0,8640000000000000); // 聊天、排程时间可能带小数毫秒
  const reserved=k=>k==='prototype'||Object.hasOwn(Object.prototype,k);
  const name=n=>str(n,64)&&!!n.trim();
  const item=id=>own(ITEM,id);
  const boss=id=>own(MOB,id);
  const role=(fac,race,cls)=>own(CLS,cls)&&own(FAC,fac)&&FAC[fac].races.includes(race);
  const badText=/<\/?[a-z][a-z\d:-]*(?:[\s/][^<>]*)?>|<(?:!(?:--|doctype)|(?:script|iframe|img|svg|style|object|embed)\b)|["']\s*(?:on[a-z]+|src(?:doc)?|href|style|formaction)\s*=|^\s*(?:(?:javascript|vbscript)\s*:|data\s*:\s*text\/html)/i;
  // 扫描所有扩展字段。旧档中有昵称、自由聊天、战报，为文字保留引号、比较符和表情。
  let count=0;
  function scan(value,depth){
    need(++count<=500000&&depth<=32,'存档结构过大');
    if(value===null||typeof value==='boolean')return;
    if(typeof value==='number'){need(Number.isFinite(value),'存档数字异常');return}
    if(typeof value==='string'){
      need(value.length<=8192&&!badText.test(value)&&!value.includes('\0'),'存档含异常文本');return;
    }
    if(Array.isArray(value)){
      need(list(value),'存档列表过长');
      for(const x of value)scan(x,depth+1);
      return;
    }
    need(obj(value));
    const proto=Object.getPrototypeOf(value);
    need(!proto||Object.getPrototypeOf(proto)===null,'存档对象异常');
    for(const key of Object.keys(value)){
      need(!reserved(key)&&key.length<=256&&!badText.test(key)&&!key.includes('\0'),'存档字段异常');
      scan(value[key],depth+1);
    }
  }
  scan(save,0);
  need(obj(save)&&save.v===1,'不支持这个存档版本');
  need(list(save.chars,KH_SAVED_CHAR_MAX)&&save.chars.length>0&&khSavedRosterFits(save.chars),'存档角色数量异常');
  need(int(save.cur,-1,save.chars.length-1),'当前角色栏位异常');
  if(repair)khRepair(save); // 仅对通过全结构扫描的私有副本做兼容性迁移
  if(save.t!==undefined)need(time(save.t),'存档时间异常');
  if(save.khRev!==undefined)need(int(save.khRev,0,Number.MAX_SAFE_INTEGER-1),'存档版本号异常');
  if(save.khDresses!==undefined)need(obj(save.khDresses)&&Object.entries(save.khDresses).every(([id,v])=>/^[1-4]$/.test(id)&&v===1),'共享时装记录异常');
  if(save.khStable!==undefined){
    need(obj(save.khStable),'共享坐骑记录异常');
    for(const [id,r] of Object.entries(save.khStable)){
      need(own(KH_MOUNTS,id)&&obj(r)&&time(r.time),'共享坐骑来源异常');
      for(const [k,x] of Object.entries(r)){
        if(k==='time')continue;
        need(k==='source'||k==='boss'?str(x,256):['kills','roll','partySize','contestants'].includes(k)&&int(x),'共享坐骑详情异常');
      }
    }
  }
  if(save.khGoldGift!==undefined)need(save.khGoldGift===1,'金币赠礼记录异常');
  if(save.khKunpengGift!==undefined)need(save.khKunpengGift===1,'驿站赠礼记录异常');
  if(save.khJukunGift!==undefined)need(save.khJukunGift===1,'巨鲲赠礼记录异常');
  if(save.khRaidResetGift!==undefined)need(save.khRaidResetGift===1,'团本重置码记录异常');
  if(save.khRaidResetGift2!==undefined)need(int(save.khRaidResetGift2,1,5),'团本重置码记录异常');
  for(const {flag,cls,label} of KH_RAID_CHAR_GIFTS){
    if(save[flag]!==undefined)need(save[flag]===1,'三阶双橙'+label+'领取记录异常');
    need(save.chars.filter(ch=>ch?.khRaidTrial===1&&ch.cls===cls).length<=1,'三阶双橙'+label+'重复领取')
  }
  if(save.khWarriorImported!==undefined)need(save.khWarriorImported===1,'战士导入记录异常');
  if(save.khMidWarriorGift!==undefined)need(save.khMidWarriorGift===1,'中配战士兑换记录异常');
  need(save.chars.filter(ch=>ch?.khMidWarriorTrial===1).length<=1,'中配战士兑换记录重复');
  need(save.chars.filter(ch=>ch?.khWarriorTrial===1&&!ch.khMidWarriorTrial&&!ch.khRaidTrial).length<=1,'战士兑换记录重复');
  if(save.khHunterGift!==undefined)need(save.khHunterGift===1,'猎人兑换记录异常');
  if(save.khLowHunterGift!==undefined)need(save.khLowHunterGift===1,'低配猎人兑换记录异常');
  need(save.chars.filter(ch=>ch?.khLowHunterTrial===1).length<=1,'低配猎人兑换记录重复');
  need(save.chars.filter(ch=>ch?.khHunterTrial===1&&!ch.khLowHunterTrial).length<=1,'猎人兑换记录重复');
  need(save.chars.filter(ch=>ch?.khRogueTrial===1&&!ch.khRaidTrial).length<=1,'刺客兑换记录重复');
  need(save.chars.filter(ch=>ch?.khLowPaladinTrial===1).length<=1,'低配骑士兑换记录重复');
  need(save.chars.filter(ch=>ch?.khPaladinTrial===1&&!ch.khLowPaladinTrial).length<=1,'骑士兑换记录重复');
  if(save.khLowPaladinGift!==undefined)need(save.khLowPaladinGift===1,'低配骑士兑换记录异常');
  if(save.khPaladinGift!==undefined)need(save.khPaladinGift===1,'骑士兑换记录异常');
  if(save.khRogueGift!==undefined)need(save.khRogueGift===1,'刺客兑换记录异常');
  if(save.khLegendMageGift!==undefined)need(save.khLegendMageGift===1,'赠礼记录异常');
  if(save.set!==undefined){
    need(obj(save.set),'游戏设置损坏');
    if(save.set.quality!==undefined)need(int(save.set.quality,0,2),'画质设置异常');
    if(save.set.fps!==undefined)need(int(save.set.fps,0,1),'帧数显示设置异常');
    for(const k of ['snd','low','khBasic','impact','muteRiders'])if(k in save.set)need(flag(save.set[k]),'游戏开关异常');
    for(const k of ['music','wind','cue','fx'])if(k in save.set)need(num(save.set[k],0,100),'音量设置异常');
  }
  function equipment(eq,cls,lv){
    need(obj(eq),'装备栏损坏');
    for(const [slot,id] of Object.entries(eq)){
      need(SLOTS.includes(slot),'装备栏位异常');
      if(id==='')continue; // 会员配装保留空位
      need(item(id)&&khCanSlot({eq,cls,lv},ITEM[id],slot),'装备与栏位或职业不符');
    }
  }
  function kitHistory(kit,cls){
    if(kit.reserve!==undefined){
      const slots=new Set();
      need(list(kit.reserve,24)&&kit.reserve.every(id=>{
        const key=khSpareKey(kit,cls,id);
        return !!key&&!slots.has(key)&&!!slots.add(key)
      }),'伙伴备用装备异常');
    }
    if(kit.path!==undefined){
      const h=kit.path,max={core:3,common:3,runs:999999,n:9999999,up:99999,best:KS_TOP,dry:3,normal:0xffffff,heroic:0xffffff,wk:99999999,kills:0xffffff,gifts:7};
      need(obj(h)&&Object.entries(h).every(([k,v])=>own(max,k)&&int(v,0,max[k])),'伙伴成长记录异常');
      // 阶位可以跨换装保留。只核对永久首领记录，不按当前装等追溯。
      const cleared=h.normal|h.heroic,hero=khCrewCount(h.heroic);
      if(h.core>=2)need((cleared>>8&255)===255&&(h.core<3||hero>=4),'伙伴核心橙经历异常');
      if(h.common)need((cleared>>16&255)===255&&(h.common<2||h.best>=12||hero>=8)&&
        (h.common<3||h.best>=15&&hero>=8),'伙伴通用橙经历异常');
      need(!h.kills||h.wk&&!(h.kills&~(h.normal|h.heroic)),'伙伴出勤记录异常');
      for(let n=0;n<3;n++)if(h.gifts&1<<n)need(khCrewCount(h.kills>>(n*8)&255)>=4,'伙伴套装补缺记录异常');
    }
    if(kit.lv!==undefined)need(int(kit.lv,1,LV_CAP),'伙伴装备等级异常');
    if(kit.past!==undefined)need(list(kit.past)&&kit.past.every(item),"伙伴历史装备异常");
    if(kit.seen!==undefined)need(list(kit.seen)&&kit.seen.every(item)&&new Set(kit.seen).size===kit.seen.length,'伙伴已获装备记录异常');
    for(const row of kit.log){
      need(obj(row)&&item(row.id),'伙伴换装记录异常');
      if(row.by==='ks')need(int(row.layer,KS_MIN,KS_TOP)&&ITEM[row.id].ks&&SLOTS.includes(row.slot)&&time(row.t),'伙伴秘境掉落记录异常');
    }
  }
  function skills(ch){
    need(obj(ch.tal),'天赋记录损坏');
    const ranks=[];
    for(const [id,n] of Object.entries(ch.tal)){
      const t=TAL[id];
      need(own(TAL,id)&&t.cls===ch.cls&&int(n,1,t.max),'天赋等级或职业异常');
      ranks.push({tree:t.tree,points:n,min:talNeed(t)});
    }
    // 按各层门槛依次验证，避免高层天赋用自身的点数解锁自己。
    const spent=[0,0,0];
    for(const r of ranks.sort((a,b)=>a.min-b.min)){
      need(spent[r.tree]>=r.min,'天赋前置点数不足');
      spent[r.tree]+=r.points;
    }
    need(talSpent(ch)<=talPoints(ch.lv),'天赋点数超出角色等级');
    if(ch.cls==='warlock')need(TREE.warlock.every((_,i)=>khEnhSpent(ch,i)<=KH_ENH_MAX)&&ranks.filter(r=>r.min>=TAL_NEED[TAL_DEEP]).every((r,i,a)=>r.tree===a[0].tree),'术士强化或深层天赋超出上限');
    if(ch.khMain!==undefined)need(int(ch.khMain,0,2)&&spent[ch.khMain]>=5,'主修记录异常');
    if(ch.barSet!==undefined)need(ch.barSet===0||ch.barSet===1&&obj(ch.otherBar),'技能方案异常');
    const known=knownSkills(ch);
    function bar(b){
      need(list(b.bar,SK_SLOTS)&&b.bar.length>=6,'技能栏位数量异常');
      const used=new Set();
      for(const id of b.bar)if(id!==''){
        need(known.includes(id)&&!used.has(id),'技能栏有重复或未学会的技能');used.add(id);
      }
      if(b.tkOff!==undefined)need(flag(b.tkOff),'技能栏标记异常');
      if(b.tearSlot!==undefined)need(ch.cls==='warrior'&&(b.tearSlot===null||
        int(b.tearSlot,-1,SK_SLOTS-1)),'撕裂栏位标记异常');
      if(b.retSlots!==undefined){
        const a=b.retSlots;
        need(ch.cls==='paladin'&&(a===null||Array.isArray(a)&&a.length===2&&
          a.every(i=>int(i,-1,SK_SLOTS-1))&&(a[0]===-1||a[0]!==a[1])),'惩戒技能栏标记异常');
      }
      if(b.lvOff!==undefined){
        need(obj(b.lvOff),'技能栏记录损坏');
        for(const [id,n] of Object.entries(b.lvOff))need(LV_SK[ch.cls]?.includes(id)&&flag(n),'技能栏标记异常');
      }
    }
    bar(ch);
    if(ch.otherBar!==undefined){
      // 切换方案时游戏会将 otherBar 的字段复制到角色上。
      need(obj(ch.otherBar)&&Object.keys(ch.otherBar).every(k=>['bar','lvOff','tkOff','retSlots','tearSlot'].includes(k)),'备用技能栏异常');
      bar(ch.otherBar);
    }
  }
  function week(w){
    need(obj(w)&&int(w.wk)&&list(w.done)&&w.done.every(boss),'团本进度异常');
    if(w.khMarch!==undefined){
      need(obj(w.khMarch),'沿途进度异常');
      for(const [id,state] of Object.entries(w.khMarch)){
        need(own(KH_MARCH_ITEMS,id)&&obj(state),'守军记录异常');
        for(const [k,format,limit] of [['dead',/^(guard|reserve|elite|event)\d{1,2}-\d{1,2}$/,256],
            ['elite',/^[1-6]$/,6],['clear',/^(guard|reserve|elite|event)\d{1,2}$/,36]]){
          const a=state[k];
          need(list(a,limit)&&a.every(v=>typeof v==='string'&&format.test(v))&&new Set(a).size===a.length,'守军进度损坏')
        }
      }
    }
    if(w.khLandVisit!==undefined){
      need(obj(w.khLandVisit),'分区记录异常');
      for(const [id,v] of Object.entries(w.khLandVisit)){
        need((id==='youdu'||id==='tianqing')&&obj(v),'分区副本异常');
        for(const [key,value] of Object.entries(v))
          need(RAID_MAP[id].spots.some(s=>s.key===key)&&typeof value==='boolean','分区支线异常');
      }
    }
  }
  function heroWeek(w){
    week(w);
    need(w.done.every(id=>own(DROP_N,id))&&new Set(w.done).size===w.done.length,'英雄团本进度异常');
  }
  function roll(r,wing=false){
    need(obj(r)&&(wing?r.wing&&r.id==='emberwing':item(r.id))&&list(r.rolls,10)&&r.rolls.length,'战利品记录损坏');
    need(int(r.win,-1,r.rolls.length-1)&&r.rolls.filter(p=>p?.me).length===1,'掷点名单异常');
    for(const p of r.rolls){
      need(obj(p)&&name(p.n)&&own(CLS,p.cls)&&['','need','greed','pass'].includes(p.choice),'掷点成员异常');
      if(p.khBot!==undefined)need(!wing&&!p.me&&int(p.khBot,-1,4095)&&int(p.khLv,1,LV_CAP)&&own(RACE,p.race)&&(p.khTi===undefined||int(p.khTi,0,2))&&
        ['tank','heal','dps'].includes(p.guildRole)&&(p.guildId===undefined||p.guildId===p.khBot&&p.guildId>=0),'掷点伙伴身份异常');
      need(int(p.v,0,100)&&list(p.dice)&&p.dice.every(n=>int(n,1,100)),'掷点记录异常');
    }
    if(r.khBotAward!==undefined){
      const x=r.rolls[r.win];
      need(r.khBotAward===true&&r.decided&&!r.won&&!r.claim&&!r.guildAward&&x&&!x.me&&int(x.khBot,-1,4095)&&(x.choice==='need'||x.choice==='greed'&&ITEM[r.id].setTier),'队友获装记录异常');
    }
    if(r.khStored!==undefined)need(r.khStored===true&&(r.khBotAward||r.guildAward)&&!!ITEM[r.id].setTier,'备用套装记录异常');
    if(r.khGuildPending!==undefined){
      const x=r.rolls[r.win];
      need(!wing&&r.khGuildPending===true&&r.decided&&!r.won&&!r.claim&&!r.guildAward&&
        !r.khBotAward&&x&&!x.me&&x.choice!=='pass'&&(int(x.guildId)||int(x.khBot,-1,4095)),'待补发的队友装备记录异常');
    }
    if(r.mount)need(own(KH_MOUNTS,r.mount),'坐骑掉落异常');
    if(r.slot)need(SLOTS.includes(r.slot),'战利品栏位异常');
    if(!wing&&r.teamMount)roll(r.teamMount,true);
  }
  const W=save.soc,people=W?.P,joined=new Set();
  const member=i=>int(i)&&!!people?.[i];
  function chat(log){
    need(list(log),'频道记录异常');
    for(const m of log)need(obj(m)&&time(m.t)&&(m.s===-2||m.s===-1||member(m.s))&&str(m.x,2048),'频道消息损坏');
  }
  if(W!==undefined){
    // 邀请旅人会在自然增长上限之后继续添加编号。AI 等级在两次升级之间含小数。
    need(obj(W)&&W.v===1&&list(people,4096)&&people.length&&int(W.seed)&&int(W.d)&&int(W.d0),'世界记录异常');
    for(const [i,p] of people.entries()){
      need(obj(p)&&p.i===i&&name(p.n)&&!reserved(p.n)&&role(p.f,p.r,p.c)&&num(p.L,1,LV_CAP),'伙伴资料异常');
      need(int(p.p,0,SOC_PERS.length-1)&&int(p.s,0,SOC_SCHED.length-1)&&int(p.j)&&num(p.k)&&num(p.g)&&num(p.act),'伙伴活动记录异常');
      if(p.khEarly!==undefined){
        const a=p.khEarly;
        need(list(a,3)&&a.length===3&&int(a[0])&&int(a[1],0,15)&&int(a[2],1,5400000),'伙伴赴约时段异常');
      }
      if(p.kit!==undefined){
        need(obj(p.kit)&&list(p.kit.log),'伙伴装备记录异常');
        // 当天已穿上的装备可能高于跨日结算前的 p.L。
        equipment(p.kit.eq,p.c,LV_CAP);
        kitHistory(p.kit,p.c);
      }
      if(p.autoLoot!==undefined){
        week(p.autoLoot?.week);
        if(p.autoLoot.heroWeek!==undefined)heroWeek(p.autoLoot.heroWeek);
      }
      if(p.train?.ks!==undefined)need(KS_DG.includes(p.train.dg)&&int(p.train.ks,KS_MIN,16),'秘境训练异常');
      if(p.train?.result!==undefined)need(['限时','超时','未通过'].includes(p.train.result),'秘境训练结果异常');
      if(p.train!==undefined)need(obj(p.train)&&list(p.train.gear)&&p.train.gear.every(x=>item(x?.id)),'训练记录异常');
    }
    need(khSagaValid(W),'山海见闻或人物经历异常');
    need(obj(W.log)&&list(W.ev),'社交记录异常');
    chat(W.log.seal);chat(W.log.star);
    for(const e of W.ev)need(obj(e)&&member(e.i)&&time(e.t)&&(['kick','cap'].includes(e.k)||e.k==='fk'&&boss(e.b)),'世界事件异常');
  }
  function guild(g,fac){
    const same=i=>member(i)&&people[i].f===fac;
    need(W&&obj(g)&&name(g.n)&&int(g.e,0,EMB_N.length-1)&&int(g.c,0,EMB_COL.length-1),'公会资料损坏');
    need(int(g.pts)&&int(g.gd)&&int(g.d0)&&obj(g.rej)&&list(g.mem)&&list(g.ev),'公会记录异常');
    if(g.depart!==undefined)need(obj(g.depart)&&Object.entries(g.depart).every(([i,t])=>String(+i)===i&&same(+i)&&time(t)),'离会记录异常');
    chat(g.log);
    for(const m of g.mem){
      need(obj(m)&&same(m.i)&&!joined.has(m.i)&&int(m.j),'公会成员重复或无效');joined.add(m.i);
      if(m.office!==undefined)need(own(KH_AUTO_TITLES,m.office),'公会职位异常');
      if(m.trust!==undefined)need(num(m.trust,0,100),'会员忠诚度异常');
      if(m.practice!==undefined)need(obj(m.practice),'公会训练记录异常');
    }
    need(khAffValid(g,people),'公会议事记录异常');
    if(g.app!=null)need(list(g.app.list)&&g.app.list.every(m=>same(m?.i)&&str(m.m,512)),'入会申请异常');
    for(const e of g.ev)need(obj(e)&&same(e.i)&&time(e.t),'公会事件异常');
    if(g.chronicle!==undefined)need(list(g.chronicle)&&g.chronicle.every(r=>list(r?.ids)&&r.ids.every(member)&&str(r.x,512)),'公会日志损坏');
    if(g.khTrips!==undefined)need(list(g.khTrips?.ids)&&g.khTrips.ids.every(member),'公会出勤记录异常');
    if(g.khBonds!==undefined){
      need(obj(g.khBonds),'伙伴关系异常');
      for(const [k,a] of Object.entries(g.khBonds))need(/^\d+,\d+$/.test(k)&&list(a,3)&&a.length===3&&a.every(n=>int(n)),'伙伴关系异常');
    }
    if(g.auto==null)return; // 老公会首次读档时由 khAutoState 补充
    const a=g.auto;
    need(obj(a)&&time(a.from)&&KH_AUTO_RULES.includes(a.rule)&&list(a.pending)&&list(a.reports)&&list(a.cleared)&&a.cleared.every(boss),'自主出团记录异常');
    if(a.busy){
      need(obj(a.busy),'公会出勤时段异常');
      for(const [k,v] of Object.entries(a.busy))if(k!=='d')need(list(v)&&v.every(member),'公会出勤时段异常');
    }
    if(a.week)week(a.week);
    if(a.heroWeek)heroWeek(a.heroWeek);
    if(a.heroic!==undefined)need(typeof a.heroic==='boolean','公会英雄出团规则异常');
    if(a.heroCleared!==undefined)need(list(a.heroCleared,24)&&a.heroCleared.every(id=>own(DROP_N,id)),'公会英雄进度异常');
    for(const p of a.pending){
      need(obj(p)&&str(p.key)&&/^[a-z0-9-]+$/.test(p.key)&&item(p.id)&&ITEM[p.id].legend&&boss(p.boss),'公会待分配装备异常');
      need(list(p.ids,10)&&p.ids.every(same)&&list(p.roles,10)&&p.ids.length===p.roles.length,'公会分配名单异常');
    }
    for(const r of a.reports){
      need(obj(r)&&time(r.t)&&list(r.team,10)&&r.team.every(p=>same(p?.i))&&list(r.fights)&&(!r.fights.length||own(DUNGEON,r.dg)),'公会战报损坏');
      need(str(r.why,1024)&&(!r.highlights||list(r.highlights))&&r.team.every(p=>own(ROLE_N,p.role)&&int(p.tree,0,2)&&int(p.lv,1,LV_CAP)),'公会战报成员异常');
      chat(r.chat);
      for(const f of r.fights)need(obj(f)&&boss(f.boss)&&list(f.tries)&&f.tries.every(obj)&&list(f.loot)&&f.loot.every(x=>item(x?.id)&&(x.i==null||same(x.i))),'公会首领战报异常');
    }
  }
  const ids=new Set();
  for(const ch of save.chars){
    need(obj(ch)&&str(ch.id)&&/^[a-zA-Z0-9_-]+$/.test(ch.id)&&!reserved(ch.id)&&!ids.has(ch.id),'角色编号异常');ids.add(ch.id);
    need(name(ch.name)&&role(ch.fac,ch.race,ch.cls),'角色名称、阵营或职业异常');
    need(ch.sex===undefined||ch.sex==='male'||ch.sex==='female','角色性别异常');
    // 经验和休息额度按调整前的门槛放行：旧存档、没更新的另一台设备都可能超过现在的门槛，读档时由 khMigrateXp 结算。
    need(int(ch.lv,1,LV_CAP)&&int(ch.xp)&&(!ch.khXpV||ch.xp<khXpWas(ch.lv))&&int(ch.gold)&&int(ch.pot,0,POT_MAX)&&time(ch.last),'角色等级或财物异常');
    khCheckEconomyChar(ch);
    if(ch.khQuick!==undefined)need(khQuickUse.valid(ch.khQuick),'随身快捷栏记录异常');
    if(ch.khCorpses!==undefined)need(khEco.get('loot')?.valid?.(ch.khCorpses),'战利品记录异常');
    if(ch.khRestFence!==undefined)need(time(ch.khRestFence),'休息时间异常');
    if(ch.khRestXp!==undefined)need(int(ch.khRestXp,0,khRestWas(ch)),'休息经验异常');
    need(KhPosts.check(ch.posts),'据点任务进度异常');
    if(ch.khSagaSeen!==undefined)need(int(ch.khSagaSeen,0,W?.life?.serial??0),'见闻阅读位置异常');
    equipment(ch.eq,ch.cls,ch.lv);
    if(ch.khBagCap!==undefined)need([72,96].includes(ch.khBagCap),'背包容量异常');
    if(ch.khLegPity!==undefined)need(int(ch.khLegPity,0,40),'传说保底异常');
    if(ch.khEssence!==undefined)need(int(ch.khEssence,0,99999999),'山海精粹异常');
    if(ch.khDawn!==undefined)need(ch.khDawn===1,'特殊染色异常');
    need(list(ch.bag,khBagCap(ch))&&ch.bag.every(item),'背包物品异常');
    skills(ch);
    need(obj(ch.q)&&obj(ch.qd)&&obj(ch.dg)&&obj(ch.seen),'任务或副本记录损坏');
    for(const [id,q] of Object.entries(ch.q)){
      need(own(QBY,id)&&obj(q)&&int(q.n),'进行中的任务异常');
      if(QBY[id].obj.k==='relic')need(list(q.got)&&q.got.every(i=>int(i)),'任务采集进度异常');
    }
    for(const [id,n] of Object.entries(ch.dg))need(boss(id)&&int(n),'首领击杀记录异常');
    if(ch.zone)need(own(ZONES,ch.zone),'地图记录异常');
    if(ch.raid)week(ch.raid);
    if(ch.khMarch!==undefined)need(obj(ch.khMarch)&&Object.entries(ch.khMarch).every(([id,v])=>
      own(KH_MARCH_ITEMS,id)&&ntCourtPace(v)===v),'团本策略异常');
    if(ch.khHeroWeek!==undefined)heroWeek(ch.khHeroWeek);
    if(ch.soc!==undefined)need(obj(ch.soc)&&obj(ch.soc.dg)&&list(ch.soc.bl)&&ch.soc.bl.every(item),'角色动态记录异常');
    if(ch.khRaidTrial!==undefined){
      const gift=KH_RAID_CHAR_GIFTS.find(g=>g.cls===ch.cls);
      need(ch.khRaidTrial===1&&gift&&save[gift.flag]===1&&ch[gift.trial]===1&&!ch.khMidWarriorTrial,'三阶双橙角色记录异常')
    }
    if(ch.khWarriorTrial!==undefined)need(ch.khWarriorTrial===1&&ch.cls==='warrior'&&ch.lv===LV_CAP,'战士角色记录异常');
    if(ch.khMidWarriorTrial!==undefined)need(ch.khMidWarriorTrial===1&&ch.khWarriorTrial===1&&save.khMidWarriorGift===1,'中配战士角色记录异常');
    if(ch.khLowHunterTrial!==undefined)need(ch.khLowHunterTrial===1&&ch.khHunterTrial===1&&save.khLowHunterGift===1,'低配猎人角色记录异常');
    if(ch.khHunterTrial!==undefined)need(ch.khHunterTrial===1&&ch.cls==='hunter'&&ch.lv===LV_CAP&&(ch.khLowHunterTrial===1||save.khHunterGift===1),'猎人角色记录异常');
    if(ch.khLowPaladinTrial!==undefined)need(ch.khLowPaladinTrial===1&&ch.khPaladinTrial===1&&save.khLowPaladinGift===1,'低配骑士角色记录异常');
    if(ch.khPaladinTrial!==undefined)need(ch.khPaladinTrial===1&&ch.cls==='paladin'&&ch.lv===LV_CAP&&(ch.khLowPaladinTrial===1||save.khPaladinGift===1),'骑士角色记录异常');
    if(ch.khRogueTrial!==undefined)need(ch.khRogueTrial===1&&ch.cls==='rogue'&&ch.lv===LV_CAP&&(ch.khRaidTrial===1||save.khRogueGift===1),'刺客角色记录异常');
    if(ch.khPriestTrial!==undefined)need(ch.khPriestTrial===1&&ch.cls==='priest'&&ch.lv===LV_CAP&&ch.khRaidTrial===1,'牧师角色记录异常');
    if(ch.khFits!==undefined){
      need(list(ch.khFits,3),'换装方案损坏');
      for(const [index,p] of ch.khFits.entries())if(p!==null){
        need(obj(p)&&name(p.name),'换装方案损坏');equipment(p.eq,ch.cls,ch.lv);
        if(p.khWarrior!==undefined)need(ch.khWarriorTrial===1&&p.khWarrior===index+1,'战士换装方案异常');
        if(p.khHunter!==undefined)need(ch.khHunterTrial===1&&p.khHunter===index+1,'猎人换装方案异常');
        if(p.khPaladin!==undefined)need(ch.khPaladinTrial===1&&p.khPaladin===index+1,'骑士换装方案异常');
        if(p.khRogue!==undefined)need(ch.khRogueTrial===1&&p.khRogue===index+1,'刺客换装方案异常');
        if(p.khPriest!==undefined)need(ch.khPriestTrial===1&&p.khPriest===index+1,'牧师换装方案异常');
      }
    }
    if(ch.khWish!==undefined)need(list(ch.khWish)&&ch.khWish.every(id=>str(id)&&khCatalogItem(id)),'收藏心愿异常');
    if(ch.khFinds!==undefined){
      need(obj(ch.khFinds),'收藏记录损坏');
      for(const [id,row] of Object.entries(ch.khFinds))need(khCatalogItem(id)&&obj(row),'收藏物品异常');
    }
    if(ch.vanity!==undefined){
      const raw=ch.vanity;
      need(obj(raw)&&Object.keys(raw).length<=KH_VANITY_SLOTS.length,'幻化记录异常');
      const clean=khVanityClean(ch,raw);
      for(const [slot,row] of Object.entries(raw)){
        need(KH_VANITY_SLOTS.includes(slot)&&obj(row)&&clean?.[slot],'幻化部位异常');
        need(Object.keys(row).every(k=>k==='id'||k==='dye')&&row.id===clean[slot].id&&row.dye===clean[slot].dye,'幻化来源或染色异常');
      }
    }
    if(ch.mounts!==undefined)need(obj(ch.mounts)&&Object.keys(ch.mounts).every(id=>own(KH_MOUNTS,id)),'坐骑记录异常');
    if(ch.khKunScales!==undefined)need(int(ch.khKunScales,0,KH_KUN_COST),'巨鲲碎片数异常');
    if(ch.khShards!==undefined)need(int(ch.khShards),'晨星碎片异常');
    if(ch.khHeroUpWk!==undefined)need(int(ch.khHeroUpWk),'英雄套装升级记录异常');
    // 橙装阶位、试炼按物品编号记，本职业三件核心加一件通用都可以有（gear/orange.js）
    const orange=id=>own(KH_ORANGE_UP,id)&&ITEM[id].setCls===ch.cls;
    if(ch.khOrT!==undefined)
      need(obj(ch.khOrT)&&Object.entries(ch.khOrT).every(([id,n])=>orange(id)&&int(n,1,3)),'橙装阶位异常');
    if(ch.khOrTry!==undefined)
      need(obj(ch.khOrTry)&&Object.entries(ch.khOrTry).every(([id,r])=>orange(id)&&obj(r)&&int(r.lv,0,KS_TOP)&&int(r.boss,0,1)),'橙装试炼异常');
    if(ch.khOrWeek!==undefined)need(obj(ch.khOrWeek)&&int(ch.khOrWeek.wk)&&int(ch.khOrWeek.n,1,2),'秘境每周碎片异常');
    if(ch.khOrPity!==undefined)need(int(ch.khOrPity,1,KH_ORANGE_PITY),'核心橙装计数异常');
    if(ch.khOrNew!==undefined)need(ch.khOrNew===1,'通用橙装提示记录异常');
    if(ch.khSaddle)need(own(KH_MOUNTS,ch.khSaddle)&&khSaveHasMount(save,ch.khSaddle),'当前坐骑异常');
    if(ch.khDress!==undefined)need(int(ch.khDress,0,4)&&khDressAllowed(save,ch,ch.khDress),'穿戴时装异常');
    if(ch.khStash!==undefined)need(list(ch.khStash)&&ch.khStash.every(r=>item(r?.id)),'待领取物品异常');
    // 山海秘境（raid/keystone.js）：镇石一人一块，每个本只记最好一次，周记录和周宝箱各一份
    if(ch.keystone!=null)need(obj(ch.keystone)&&KS_DG.includes(ch.keystone.dg)&&int(ch.keystone.lv,KS_MIN,KS_TOP)&&int(ch.keystone.wk),'镇石记录异常');
    if(ch.ksBest!==undefined)need(obj(ch.ksBest)&&Object.entries(ch.ksBest).every(([d,r])=>KS_DG.includes(d)&&obj(r)&&int(r.lv,KS_MIN,KS_TOP)&&int(r.time,0,86400)&&typeof r.inTime==='boolean'),'秘境成绩异常');
    for(const k of ['ksWeekBest','ksChest'])if(ch[k]!=null)need(obj(ch[k])&&int(ch[k].lv,KS_MIN,KS_TOP)&&int(ch[k].wk),'秘境周记录异常');
    if(ch.ksScore!==undefined)need(int(ch.ksScore,0,100000),'秘境分异常');
    if(ch.ksChest?.waiting!==undefined){
      const q=ch.ksChest.waiting;
      need(list(q)&&q.length<=2&&q.every(x=>obj(x)&&int(x.lv,KS_MIN,KS_TOP)&&int(x.wk)&&!('waiting' in x))&&new Set([ch.ksChest.wk,...q.map(x=>x.wk)]).size===1+q.length,'秘境宝箱异常');
    }
    if(ch.ksRival!==undefined){
      const a=ch.ksRival;
      need(obj(a)&&int(a.week,0,1000000)&&int(a.id,-1,1000000)&&int(a.last,-1,1000000)&&
        int(a.score,0,2250)&&int(a.lines,0,2),'秘境对手记录异常');
    }
    if(ch.ksDress!==undefined){
      const a=ch.ksDress;
      need(obj(a)&&Object.entries(a).every(([key,v])=>key==='title'?['','trail','peak'].includes(v):
        ['cape','stag','glint','wish'].includes(key)&&typeof v==='boolean'),'秘境外观记录异常');
    }
    if(ch.ksHonor!==undefined)need(KS_HONORS.includes(ch.ksHonor),'秘境称号记录异常');
    if(ch.ksCrown!==undefined)need(typeof ch.ksCrown==='boolean','秘境称号异常');
    if(ch.ksCarry!==undefined)need(int(ch.ksCarry,0,1000000),'带人次数异常');
    if(ch.ksSoc!==undefined)need(ksSocValid(ch.ksSoc,W),'秘境社交记录异常');      // social/keystone.js：人情、踢过的人、私信求带的节流
    if(ch.khCrewGear!==undefined){
      need(obj(ch.khCrewGear),'固定队装备记录损坏');
      for(const [key,kit] of Object.entries(ch.khCrewGear)){
        const [cls,race,...parts]=key.split('|');
        need(own(CLS,cls)&&own(RACE,race)&&name(parts.join('|'))&&obj(kit)&&int(kit.lv,1,LV_CAP)&&list(kit.log,16),'固定队装备资料异常');
        equipment(kit.eq,cls,LV_CAP);kitHistory(kit,cls);
      }
    }
    if(ch.khLoot!==undefined){
      need(list(ch.khLoot),'战利品列表损坏');
      for(const q of ch.khLoot){
        need(obj(q)&&boss(q.boss)&&list(q.rolls)&&q.rolls.length&&int(q.index,0,q.rolls.length),'战利品进度异常');
        if(q.kunGain!==undefined)need(int(q.kunGain,1,2)&&KH_KUN_BOSSES.includes(q.boss),'巨鲲碎片结算异常');
        if(q.kunEcho!==undefined)need(q.kunEcho===1&&q.boss==='tq_kunpeng','北冥回响记录异常');
        if(q.looks!==undefined)need(list(q.looks,10)&&q.looks.every(u=>obj(u)&&own(CLS,u.cls)&&own(RACE,u.race)&&obj(u.eq)),'掷点队伍资料异常');
        if(q.heroic!==undefined)need(q.heroic===true&&own(DROP_N,q.boss),'战利品难度异常');
        if(q.plan!==undefined)need(khEco.get('loot')?.validBossPlan(q),'首领图纸来源或难度异常');
        for(const r of q.rolls){
          roll(r);
          need(!!ITEM[r.id].heroic===!!q.heroic||!!ITEM[r.id].khOrange&&r.personal===true,'装备与副本难度不符');      // 橙装没有英雄版，英雄团本里也掉同一件
        }
      }
    }
    if(ch.khCorpses?.rows?.length||ch.khLoot?.length)need(khEco.get('loot')?.validPlanTotals?.(ch)!==false,'持有与待领图纸超出上限');
    for(const k of ['crewMem','meetStone','khShared','khBook','khEliteKills','khTrail','arena','bg'])if(ch[k]!==undefined)need(obj(ch[k]),'角色记录损坏');
    if(ch.khReview!==undefined)need(obj(ch.khReview)&&list(ch.khReview.ready)&&list(ch.khReview.ids)&&list(ch.khReview.keys),'团本复盘记录损坏');
    if(ch.khHeroBook!==undefined)need(obj(ch.khHeroBook)&&Object.keys(ch.khHeroBook).every(id=>own(DROP_N,id)),'英雄开荒记录异常');
    for(const book of [ch.khBook,ch.khHeroBook])for(const r of Object.values(book||{})){
      need(obj(r),'开荒记录损坏');
      if(r.roster)need(list(r.roster,10)&&r.roster.every(a=>list(a)&&str(a[0])),'首杀阵容异常');
      if(r.last)need(list(r.last.rows)&&r.last.rows.every(a=>list(a)&&str(a[1],512)),'团灭记录异常');
    }
    const mate=m=>obj(m)&&name(m.n)&&!reserved(m.n)&&own(CLS,m.c)&&own(RACE,m.r)&&
      (m.early===undefined||m.src==='world'&&int(m.id,0,4095)&&list(m.early,2)&&m.early.length===2&&int(m.early[0])&&int(m.early[1],0,15))&&
      (!(m.raidTier>=3)||m.src==='gen'&&m.id===undefined&&int(m.raidTier,3,6)&&CLS_ALL.includes(m.c)&&FAC[ch.fac].races.includes(m.r));
    if(ch.crew!==undefined)need(list(ch.crew)&&ch.crew.every(mate),'固定队成员异常');
    if(ch.meetStone)for(const [k,a] of Object.entries(ch.meetStone))if(/^\d+_\d+$/.test(k))need(list(a,10)&&a.every(m=>m===null||mate(m)&&int(m.sp,0,TREE[m.c].length-1)),'集合石队伍异常');
    if(ch.meetStone){
      const a=ch.meetStone;
      need(a.pickKS===undefined||int(a.pickKS,0,1),'秘境阵容选择异常');
      for(const key of ['ks_0','ks_1'])if(a[key]!==undefined){
        const b=a[key];
        need(list(b,5)&&b.length===5&&b.every(m=>m===null||mate(m)&&int(m.sp,0,TREE[m.c].length-1)&&FAC[ch.fac].races.includes(m.r)
          &&(m.id===undefined||int(m.id,0,1000000))),'秘境固定队异常');
      }
    }
    if(ch.guild!=null)guild(ch.guild,ch.fac);
    need(khPalsValid(ch,W),'好友名单异常');
    if(ch.khRel!==undefined)need(khRelValid(ch,W),'故交记录异常');
  }
  khCheckEconomyWorld(save);
  return save;
}


function khPlain(s){return String(s).replace(/</g,'＜').replace(/>/g,'＞')}
// 写盘与上传用同一份精简格式。保留正在掷点的完整箱子，首获流水只存时间和来源。
function khSerialize(save){
  const light=kit=>{
    if(!kit||!Array.isArray(kit.log))return kit;
    const {seen,past,...data}=kit,log=kit.log.slice(0,6);
    // 仅保存已让出的物品中无法从实穿和换装记录还原的那部分，避免重进后再次需求。
    const known=new Set([...Object.values(data.eq||{}),...(data.reserve||[]),...log.flatMap(r=>[r?.id,r?.old])]);
    const older=(seen||past||[]).filter(id=>!known.has(id));
    return {...data,log,...(older.length?{past:older}:{})};
  };
  const copy={...save,chars:save.chars.map(c=>{
    const x={...c};
    // 旧预设、赠礼等入口仍可整批替换模板。仅对导出副本按原槽、同款顺序对齐，
    // 不碰事务中的角色引用。导入仍严格校验原始的单件编号、绑定与归属。
    if(x.khGear&&!khGearMatches(x,x.khGear))khGearEnsure(x);
    if(c.khFinds)x.khFinds=Object.fromEntries(Object.entries(c.khFinds).map(([id,r])=>
      [id,r&&{at:r.at,boss:r.boss,kills:r.kills,source:r.source}]));
    if(c.khCrewGear)x.khCrewGear=Object.fromEntries(Object.entries(c.khCrewGear).map(([k,v])=>[k,light(v)]));
    return x;
  })};
  if(Array.isArray(save.soc?.P))copy.soc={...save.soc,P:save.soc.P.map(p=>p?.kit?{...p,kit:light(p.kit)}:p)};
  return JSON.stringify(copy);
}
/* 术士的天赋读档时重新核对：每项不超上限，三项强化合计最多 8 点，第三层起只留一系，总点数不超等级。
   多出来的点退回去，由天赋页提示重点。技能栏跟着当前那一系原位对换。六个老职业不走这里。 */
function khWlRepair(c){
  const own=Object.entries(c.tal).filter(([id])=>TAL[id]?.cls==='warlock');
  if(Object.keys(c.tal).some(id=>TAL[id]&&TAL[id].cls!=='warlock'))c.tal=Object.fromEntries(Object.entries(c.tal).filter(([id])=>TAL[id]?.cls==='warlock'||!TAL[id]));
  const rows=own.map(([id,n])=>({id,t:TAL[id],n:Number.isSafeInteger(n)&&n>0?Math.min(n,TAL[id].max):0})).sort((a,b)=>talNeed(a.t)-talNeed(b.t));
  const deep=[0,0],spent=[0,0],enh=[0,0],tal={};
  for(const {t,n} of rows)if((t.row||0)>=TAL_DEEP)deep[t.tree]+=n;
  const keep=deep[0]&&deep[1]?([0,1].includes(c.khMain)?c.khMain:deep[1]>deep[0]?1:0):deep[1]?1:0;
  let left=Number.isSafeInteger(c.lv)?talPoints(clamp(c.lv,1,LV_CAP)):0;
  for(const {id,t,n} of rows){
    if((t.row||0)>=TAL_DEEP&&t.tree!==keep||spent[t.tree]<talNeed(t))continue;
    const k=Math.min(n,left,t.enh?KH_ENH_MAX-enh[t.tree]:n);
    if(k<1)continue;
    tal[id]=k;spent[t.tree]+=k;left-=k;if(t.enh)enh[t.tree]+=k;
  }
  if(own.length!==Object.keys(tal).length||own.some(([id,n])=>tal[id]!==n)){
    for(const [id,n] of Object.entries(c.tal))if(!TAL[id])tal[id]=n;      // 认不出的编号留给后面的通用步骤记进遗失物
    c.tal=tal;c.talBack=(Number(c.talBack)||0)+Math.max(0,own.reduce((s,[,n])=>s+(Number.isSafeInteger(n)&&n>0?n:0),0)-spent[0]-spent[1]);
    if(!c.talBack)delete c.talBack;
  }
  if(c.khMain!==undefined&&!(spent[c.khMain]>=5))delete c.khMain;
  if(c.otherBar!==undefined&&!Array.isArray(c.otherBar?.bar)){delete c.otherBar;c.barSet=0}
  eachSkillBar(c,khWlBar);
}
// 仅迁移已知旧字段，绝不替换角色身份、财物或猜测同名物品。丢失的内容连同原路径、数量保留。
function khRepair(save){
  const W=save.soc,arr=a=>Array.isArray(a)?a:[],map=x=>x&&typeof x==='object'&&!Array.isArray(x);
  const check=fn=>{try{return fn()}catch{return false}};
  const missing=id=>typeof id==='string'&&!!id&&!Object.hasOwn(ITEM,id);
  function lost(path,id,data){
    if(save.khLost===undefined)save.khLost=[];
    if(!Array.isArray(save.khLost))throw Error('遗失物记录异常');
    save.khLost.push(data===undefined?{path,id}:{path,id,data});
  }
  function gear(eq,path){
    if(!map(eq))return;
    for(const [slot,id] of Object.entries(eq))if(missing(id)){
      lost(path+'.'+slot,id);eq[slot]='';
    }
  }
  function filter(x,key,path,get=a=>a,unknown=missing){
    if(!Array.isArray(x?.[key]))return;
    x[key]=x[key].filter(r=>{
      const id=get(r);
      if(!unknown(id))return true;
      lost(path+'.'+key,id,r);return false;
    });
  }
  function kit(v,path,cls){
    if(!map(v))return;
    gear(v.eq,path+'.eq');filter(v,'reserve',path);
    // 换装、借装以后，备用那件可能已经穿在身上，或同一档留了两件。不理顺，云档和备份文件会整份读不回来（2027-01-02）。
    if(Array.isArray(v.reserve)&&map(v.eq)&&Object.hasOwn(CLS,cls)){
      const seen=new Set();
      v.reserve=v.reserve.filter(id=>{const key=khSpareKey(v,cls,id);return !!key&&!seen.has(key)&&!!seen.add(key)}).slice(0,24);
      if(!v.reserve.length)delete v.reserve
    }
    filter(v,'log',path,r=>r?.id);filter(v,'seen',path);filter(v,'past',path);
    if(Array.isArray(v.log)){
      const prior=[...arr(v.seen),...arr(v.past),...v.log.flatMap(r=>[r?.id,r?.old])];
      v.log=v.log.slice(0,6);
      const ids=new Set(prior.filter(id=>id&&Object.hasOwn(ITEM,id)));
      if(ids.size)v.seen=[...ids];
    }
  }
  function plain(x,k){if(typeof x?.[k]==='string')x[k]=khPlain(x[k])}
  function chat(log){for(const m of arr(log))plain(m,'x')}
  if(W?.life!==undefined&&!check(()=>khSagaValid(W))){
    delete W.life;
    for(const c of arr(save.chars))if(c)delete c.khSagaSeen;
  }
  // 旧版跨日出错时每秒重推一次，明天的事件会重复堆进来。世界还没走到的那天，事件全部作废，由新版重排。
  if(Array.isArray(W?.ev)&&Number.isInteger(W.d)&&W.ev.some(e=>e?.t>=socT(W.d+1,8))){
    W.ev=W.ev.filter(e=>!(e?.t>=socT(W.d+1,0)));
    for(const p of arr(W.P))if(p?.wk>W.d-W.d0+1)p.wk=1;       // 差评一天最多记一次，超过天数的是重推出来的
  }
  chat(W?.log?.seal);chat(W?.log?.star);
  for(const p of arr(W?.P)){
    kit(p?.kit,'soc.'+p?.i,p?.c);filter(p?.train,'gear','train.'+p?.i,r=>r?.id);
  }
  for(const c of arr(save.chars)){
    if(!map(c))continue;
    const path=c.id;
    plain(c,'name');plain(c.guild,'n');chat(c.guild?.log);
    const valid=map(c.tal)&&Object.hasOwn(CLS,c.cls);
    let adjusted=false;
    if(valid&&c.cls==='warlock')khWlRepair(c);
    if(valid)for(const [id,n] of Object.entries(c.tal)){
      if(!Number.isSafeInteger(n)||n<1)continue;
      if(!Object.hasOwn(TAL,id)){lost(path+'.tal',id,n);delete c.tal[id];adjusted=true}
      else if(TAL[id].cls===c.cls&&n>TAL[id].max){c.tal[id]=TAL[id].max;adjusted=true}
    }
    if(adjusted){
      const spent=[0,0,0];
      for(const id of Object.keys(c.tal).sort((a,b)=>talNeed(TAL[a])-talNeed(TAL[b]))){
        const t=TAL[id];
        if(spent[t.tree]<talNeed(t))delete c.tal[id];
        else spent[t.tree]+=c.tal[id];
      }
      if(c.khMain!==undefined&&spent[c.khMain]<5)delete c.khMain;
      if(Array.isArray(c.bar))eachSkillBar(c,repairSkillBar);
    }
    gear(c.eq,path+'.eq');filter(c,'bag',path);filter(c,'khStash',path,r=>r?.id);
    // 只认确属该角色的实物，图鉴、配装快照和同伴记录不能凭空变成物品。
    if(Array.isArray(save.khLost)&&path&&(!c.khStash||Array.isArray(c.khStash))&&valid){
      save.khLost=save.khLost.filter(r=>{
        if(!map(r)||typeof r.id!=='string'||!Object.hasOwn(ITEM,r.id))return true;
        if(r.path!==path+'.bag'&&r.path!==path+'.khStash'&&!Object.keys(c.eq||{}).some(k=>r.path===path+'.eq.'+k))return true;
        // 旧物没有掉落来源。只保留实际存在的字段，解包后再次预览也必须通过结构校验。
        (c.khStash||(c.khStash=[])).push({id:r.id});c.khRestored=(Number(c.khRestored)||0)+1;
        return false;
      });
    }
    filter(c.soc,'bl',path+'.soc');
    for(const [i,p] of arr(c.khFits).entries()){plain(p,'name');gear(p?.eq,path+'.fit.'+i)}
    for(const [id,v] of Object.entries(c.khCrewGear||{}))kit(v,path+'.crew.'+id,id.split('|')[0]);
    for(const [slot,r] of Object.entries(c.vanity||{}))if(missing(r?.id)){
      lost(path+'.vanity.'+slot,r.id,r);delete c.vanity[slot];
    }
    filter(c,'khWish',path,id=>typeof id==='string'&&!khCatalogItem(id));
    for(const [id,r] of Object.entries(c.khFinds||{}))if(!khCatalogItem(id)){
      lost(path+'.khFinds',id,r);delete c.khFinds[id];
    }
    for(const q of arr(c.khLoot)){
      if(!Array.isArray(q?.rolls))continue;
      let before=0;
      q.rolls=q.rolls.filter((r,i)=>{
        if(!missing(r?.id))return true;
        lost(path+'.khLoot.'+q.boss,r.id,r);
        if(i<q.index)before++;
        return false;
      });
      q.index-=before;
    }
    if(Array.isArray(c.khLoot))c.khLoot=c.khLoot.filter(q=>q?.rolls?.length!==0);
    const a=c.guild?.auto;
    if(Array.isArray(a?.reports)){
      filter(a,'pending',path+'.guild',r=>r?.id);
      a.reports=a.reports.slice(0,7);
      for(const r of a.reports)for(const f of arr(r?.fights))filter(f,'loot',path+'.report',r=>r?.id);
    }
    if(c.guild?.aff!==undefined&&!check(()=>khAffValid(c.guild,W?.P)))delete c.guild.aff;
    if(c.ksSoc!==undefined&&!check(()=>ksSocValid(c.ksSoc,W)))delete c.ksSoc;
    if(c.khRel!==undefined){
      if(!check(()=>khRelValid(c,W)))delete c.khRel;
      else for(const r of Object.values(c.khRel.people))if(r.mem.length>24)khTrimMem(r);
    }
  }
  khDressSync(save);
  return save;
}
