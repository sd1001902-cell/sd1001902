/* 坐骑和行迹。物品、角色、首领的资料均来自本副本。坐骑不占装备栏，不写入任何战斗属性。 */
const KH_KUN_COST=6;
const KH_MOUNTS = {
  horse: {n:'青骢马',q:1,source:'驿站来信 · 8 级即可领取',d:'晨雾里一声短哨，青骢踏着碎霜赶来。',voice:'hoof',pace:1.02},
  wolf: {n:'赤鬃狼',q:2,source:'四处野外的精英妖兽',d:'跑起来时，背上的赤鬃像一簇火。',voice:'paw',pace:1.14},
  boar: {n:'玄甲野猪',q:2,source:'星陨遗迹 · 碎星巨像 / 凶水泽 · 九婴',d:'石甲虽厚，踏过山涧却像一阵风。',voice:'tusk',pace:1.06},
  deer: {n:'灵角鹿',q:2,source:'山泽行迹 · 探索四处野外',d:'一路追着泉水，才在林间见到了它。',voice:'deer',pace:1.18},
  baize: {n:'白泽',q:3,source:'黑水玄宫、流波海墟、北极天柜尾王 / 天倾墟部分首领',d:'白毛生辉，一路识尽山川草木。',voice:'deer',pace:.88},
  fox: {n:'青丘灵狐',q:3,source:'黑水玄宫 · 九尾狐',d:'凉风过林，九条长尾各自摇曳。',voice:'paw',pace:1.24},
  kui: {n:'雷兽·夔',q:3,source:'流波海墟 · 夔',d:'海上云低，独足落地如闷雷。',voice:'thunder',pace:.84},
  nightwolf: {n:'幽冥战狼',q:3,source:'幽都狱 · 除穷奇、饕餮外的首领',d:'循着冥火穿过石狱，足下悄然无声。',voice:'paw',pace:.90},
  qiongqi: {n:'穷奇',q:4,source:'幽都狱 · 穷奇',d:'收翅伏身，也压不住一身凶气。',voice:'wing',pace:1.12},
  kunpeng: {n:'鲲鹏',q:4,source:'天倾墟 · 鲲鹏',d:'风托起双翼，背上仿佛多了一片海。',voice:'wing',pace:.79},
  dragon: {n:'黑水玄龙',q:4,source:'天倾墟 · 共工',d:'角尖还挂着不周山倾倒那天的雨。',voice:'wave',pace:.92},
  emberwing: {n:'烬翼幼龙',q:4,team:1,source:'永夜王庭 · 永夜黑龙 · 全团掷点',d:'断桥的灰烬中，一双琥珀色的眼睛睁开了。',voice:'wing',pace:.93},
  taotie: {n:'饕餮幼兽',q:4,source:'幽都狱 · 饕餮',d:'出发前要喂饱，不然行囊就要遭殃。',voice:'tusk',pace:.86},
  // 只在末尾追加。已存的 NPC 坐骑位图依赖前面 13 项的顺序。
  jukun: {n:'巨鲲',q:5,source:'天倾墟 · 集齐 '+KH_KUN_COST+' 枚巨鲲碎片在驿站兑换',d:'鳍尖掠过城楼，满街都听见了潮声。',voice:'wave',pace:.68},
  starstag:{n:'逐月灵鹿',q:4,source:'秘境分达到 1200',d:'五关踏遍，鹿角托着的一轮新月照亮归途。',voice:'deer',pace:1.18}
};
const KH_MOUNT_IDS=Object.keys(KH_MOUNTS);
const KH_MOUNT_HUNT={
  nt_dragon:'emberwing',golem:'boar',jiuying:'boar',jiuweihu:'fox',yayu:'baize',kui:'kui',kun:'baize',tg_jiufeng:'baize',
  t_qiongqi:'qiongqi',t_taotie:'taotie',tq_kunpeng:'kunpeng',tq_gonggong:'dragon'
};
function khMountDrop(boss){
  if(!boss)return '';
  if(Object.hasOwn(KH_MOUNT_HUNT,boss))return KH_MOUNT_HUNT[boss];
  if(boss.startsWith('nt_'))return '';
  if(DROP_N[boss])return boss.startsWith('tq_')?'baize':'nightwolf';
  return MOB[boss]?.elite&&!MOB[boss].boss?'wolf':''
}
// 五只团本坐骑每次 2%。同一个首领打倒 25 次还没有，下一次必给，幼龙也直接归你，不再掷点。
// 次数读角色身上原有的累计击杀，旧档接着算，不加新字段。
const KH_MOUNT_PITY=25, KH_MOUNT_RAID=['t_qiongqi','t_taotie','tq_kunpeng','tq_gonggong','nt_dragon'];
function khMountDue(ch,boss){
  return !!ch&&KH_MOUNT_RAID.includes(boss)&&ch.dg?.[boss]>=KH_MOUNT_PITY&&!khMountOwned(ch,khMountDrop(boss))
}
// 赤鬃狼不挑首领，野外精英累计倒下 60 只还没有，第 60 只倒下就给。次数读各只精英的累计击杀，旧档接着算
const KH_WOLF_PITY=60;
const khEliteTotal=ch=>Object.entries(ch?.khEliteKills||{}).reduce((n,[id,k])=>n+(MOB[id]?.elite&&!MOB[id].boss&&k>0?k:0),0);
const khWolfDue=ch=>!!ch&&khEliteTotal(ch)>=KH_WOLF_PITY&&!khMountOwned(ch,'wolf');
function khMountChance(boss,ch){
  if(!khMountDrop(boss))return 0;
  if(KH_MOUNT_RAID.includes(boss))return khMountDue(ch,boss)?1:.02;
  return DROP_N[boss] ? .003 : MOB[boss]?.elite&&!MOB[boss].boss ? .001 : .005
}
// 旧档直接读取同一存档下的角色收藏。只有移除角色时才另存其解锁记录，查询不改存档。
function khPersonalMount(ch,id){
  return id==='starstag'?!!ch&&ksScore(ch)>=1200:ch?.mounts?.[id]
}
function khSaveHasMount(save,id){
  return !!save.khStable?.[id]||save.chars.some(c=>khPersonalMount(c,id))
}
function khMountOwned(ch,id){
  if(!ch||!Object.hasOwn(KH_MOUNTS,id))return false;
  // 校验草稿、独立模拟和外部角色不能借用当前存档的收藏。
  return SAVE.chars.includes(ch)?khSaveHasMount(SAVE,id):!!khPersonalMount(ch,id)
}
// 仅用于图鉴和删除时的归档。取最早有时间的来源，旧版布尔记录不虚构时间。
function khMountRecord(save,id){
  let best=save.khStable?.[id];
  for(const c of save.chars){
    const m=khPersonalMount(c,id);
    if(!m)continue;
    const f=c.khFinds?.[id],at=m.time||f?.at;
    const time=Number.isFinite(at)&&at>0&&at<=8640000000000000?at:0;
    if(best&&(!time||best.time&&best.time<=time))continue;
    best={time};
    for(const key of ['source','boss','kills','roll','partySize','contestants']){
      const v=m[key]??f?.[key];
      if(key==='source'||key==='boss'){
        if(typeof v==='string')best[key]=v.slice(0,256);
      }else if(Number.isSafeInteger(v)&&v>=0)best[key]=v;
    }
  }
  return best
}
function khRetireMounts(save,ch){
  const kept={...save.khStable};
  for(const id of KH_MOUNT_IDS)if(khPersonalMount(ch,id))kept[id]=khMountRecord(save,id);
  if(Object.keys(kept).length)save.khStable=kept
}
function khSelectedRide(ch){
  if(!ch)return '';
  if(ch.ksDress?.stag&&khMountOwned(ch,'starstag'))return 'starstag';
  if(ch.khSaddle)return ch.khSaddle;
  // 新角色直接使用第一匹已有坐骑。只有主动上马才记录选择。
  return KH_MOUNT_IDS.find(id=>khMountOwned(ch,id))||''
}
function khMountGrant(ch,id,meta={}){
  if(id==='starstag'||!ch||!Object.hasOwn(KH_MOUNTS,id)||khMountOwned(ch,id))return false;
  const boss=meta.boss||'',source=meta.source||MOB[boss]?.n||KH_MOUNTS[id].source;
  const m={source,boss,time:meta.time||Date.now()};
  if(meta.roll)m.roll=meta.roll;
  if(meta.contestants!=null)m.contestants=meta.contestants;
  if(meta.partySize)m.partySize=meta.partySize;
  if(meta.kills!=null)m.kills=meta.kills;
  else if(boss&&ch.dg?.[boss])m.kills=ch.dg[boss];
  if(!ch.mounts)ch.mounts={};
  ch.mounts[id]=m;
  if(!ch.khSaddle&&!ch.ksDress?.stag)ch.khSaddle=id;
  if(typeof khRemember==='function')khRemember(ch,id,m);
  return true
}
// 在设备上核对驿站赠礼。公开程序只保存摘要，领取标记随整份存档同步。
const KH_KUNPENG_DIGEST='h54dxNyEIu5szUkiRha2hUQCg285_TOmNudjJBFHbfk';
const KH_JUKUN_DIGEST='rrVHyWaWLmRLKVT_NoF772M6CbRiJAFOO4rJnQHJSjQ';
const KH_GOLD_GIFT={prefix:'JB',digest:'YxydsZTpD5Kx3ci75ZcCYX-VxS1cjndsVNW53ft3eZs',amount:20000};
const KH_RAID_GIFT={prefix:'RR',digest:'285cZN7-LkRt8ZDlmynTQd_WkBysU8vwya1w7gMMvFE'};
// 第二张团本重置码：每份存档可用 5 次，次数记在 khRaidResetGift2。
const KH_RAID_GIFT2={prefix:'RS',digest:'uWXFfzY24jVVnO43DizipzUeUC9UGMz7uAz_46Czmjc',flag:'khRaidResetGift2',max:5};
const KH_STABLE_GIFTS={
  kunpeng:{prefix:'KP',digest:KH_KUNPENG_DIGEST,flag:'khKunpengGift'},
  jukun:{prefix:'JK',digest:KH_JUKUN_DIGEST,flag:'khJukunGift'}
};
// 法师英雄传说武器赠礼：只发「英雄·共工·覆海」，整份存档限领一次，须在法师角色上领取。
const KH_LEGEND_GIFT={prefix:'LM',digest:'AvMikaAzn97IiRgWvAXCG2to99fRPAyDjiBHFdUu-oc',flag:'khLegendMageGift',cls:'mage',item:'khlegend_mage_hero'};
const KH_SUIT_GIFT={prefix:'TZ',digest:'AvEXlkcWMozO14Dt40JbkgBerwkWTNJ2oNTN3ldbaiY',source:'驿站赠礼·王庭六件'};
// 法师三系的赠礼独立记录。冰系保留原来源，兼容已经领取的存档。
const KH_FIRE_GIFT={prefix:'ZQ',digest:'bJoWoYqlMv-0pFw5l-z-5qS_rS6XgmTl8L9Sv1No_T0',source:'驿站赠礼·朱雀翎羽',ti:0};
const KH_ICE_GIFT={prefix:'XM',digest:'ukPkSvokfZNpPWmNrI85Kq7NXC9F4h3STzBV3ztdhoo',source:'驿站赠礼·玄冥寒髓',ti:1};
const KH_THUNDER_GIFT={prefix:'JL',digest:'YIfSxdpFvbOQRrMbuH0f2AKimi9BH2zlfizfyenZcOY',source:'驿站赠礼·九霄雷环',ti:2};
// 折磨术士的核心橙装，到手就是二阶。已经有这件的只升阶，不多发一件。
const KH_FLUTE_GIFT={prefix:'GD',digest:'3uvs_taP8HjMcCcqL1E2ftTQnXXGCCv-PhGB8vKQ7XY',source:'驿站赠礼·忘川骨笛',cls:'warlock',ti:0,tier:2};
const khNormalizeGift=raw=>raw.normalize('NFKC').toUpperCase().replace(/[\s‐‑–—-]/g,'');
// 原有礼码共用摘要校验。战士码区分大小写，单独验签。
async function khRedeemGift(raw,stillOpen){
  const signed=raw.normalize('NFKC').replace(/[\s\u200b\ufeff]/g,'').replace(/[‐‑–—]/g,'-');
  if(/^(?:TY1-|ZY)/i.test(signed))return khRedeemPeach(signed,stillOpen);
  if(/^ZS1-/i.test(signed))return khRedeemWarrior(signed,stillOpen);
  const code=khNormalizeGift(signed);
  const trial=[KH_MID_WARRIOR_GIFT,KH_HUNTER_GIFT,KH_LOW_HUNTER_GIFT,KH_PALADIN_GIFT,KH_LOW_PALADIN_GIFT,KH_ROGUE_GIFT,...KH_RAID_CHAR_GIFTS].find(gift=>code.startsWith(gift.prefix));
  if(trial)return khRedeemTrial(trial,code,stillOpen);
  if(code.startsWith(KH_GOLD_GIFT.prefix))return khRedeemGold(code,stillOpen);
  if(code.startsWith(KH_RAID_GIFT.prefix)){
    const save=SAVE,ch=CH,wk=weekKey(Date.now());
    const error=await khGiftCheck(KH_RAID_GIFT,code);
    if(error)return {error};
    return khRaidResetPreview(save,ch,wk,stillOpen);
  }
  if(code.startsWith(KH_RAID_GIFT2.prefix)){
    const save=SAVE,ch=CH,wk=weekKey(Date.now());
    const error=await khGiftCheck(KH_RAID_GIFT2,code);
    if(error)return {error};
    return khRaidResetPreview(save,ch,wk,stillOpen,KH_RAID_GIFT2);
  }
  const gearGift=[KH_SUIT_GIFT,KH_FIRE_GIFT,KH_ICE_GIFT,KH_THUNDER_GIFT,KH_FLUTE_GIFT].find(gift=>code.startsWith(gift.prefix));
  if(gearGift){
    const save=SAVE,ch=CH,error=await khGiftCheck(gearGift,code);
    if(error)return {error};
    if(!stillOpen()||!ch||save!==SAVE||ch!==CH||save.chars[save.cur]!==ch||G)return {error:'请回到主城，重新打开兑换码页面。'};
    return khEquipmentGift(save,ch,gearGift)
  }
  if(code.startsWith(KH_LEGEND_GIFT.prefix)){
    const save=SAVE,ch=CH,error=await khGiftCheck(KH_LEGEND_GIFT,code);
    if(error)return {error};
    if(!stillOpen())return {error:'请重新打开设置中的兑换码页面。'};
    const e2=khLegendClaim(save,ch,KH_LEGEND_GIFT);
    return e2?{error:e2}:{message:'「'+ITEM[KH_LEGEND_GIFT.item].n+'」已放进背包。'};
  }
  const id=Object.keys(KH_STABLE_GIFTS).find(k=>code.startsWith(KH_STABLE_GIFTS[k].prefix));
  const error=await khRedeemMount(id,code,stillOpen);
  return error?{error}:{message:'已领取并骑乘「'+KH_MOUNTS[id].n+'」。'}
}
// 金币发给打开窗口的角色。与整档领取标记一次写入，落盘失败同时撤回。
async function khRedeemGold(code,stillOpen){
  const save=SAVE,ch=CH;
  const active=()=>ch&&stillOpen()&&SCREEN==='pop'&&!G&&save===SAVE&&ch===CH&&save.chars[save.cur]===ch;
  const invalid={error:'请用领取金币的角色回到主城，重新打开兑换码页面。'};
  if(!active())return invalid;
  const error=await khGiftCheck(KH_GOLD_GIFT,code);
  if(error)return {error};
  if(!active())return invalid;
  try{
    if(KC.busy)await KC.busy;
    if(!active())return invalid;
    if(KC.active)kcValid();
    if(khOtherSave()||KC.block||KC.review||KC.leaving||KC.checking||KC.meta&&!KC.active)throw Error()
  }catch{return {error:'请先处理存档同步提示，兑换码未使用。'}}
  if(save.khGoldGift)return {error:'本存档已领取过这份金币。'};
  const prior=ch.gold,amount=KH_GOLD_GIFT.amount;
  if(!Number.isSafeInteger(prior)||prior<0||!Number.isSafeInteger(prior+amount))return {error:'金币余额异常，兑换码未使用。'};
  ch.gold=prior+amount;save.khGoldGift=1;
  let written=false;
  try{written=saveGame()}catch{}
  if(!written){
    ch.gold=prior;delete save.khGoldGift;
    return {error:'保存失败，金币未变，兑换码未使用。'}
  }
  return {message:'获得 '+amount+' 金币，当前余额 '+ch.gold+' 金币。'}
}
// 一次发完，满包转待领取。用图鉴来源区分两份赠礼，换装或取走待领物品不重复发放。
function khEquipmentGift(save,ch,gift){
  const {source,ti,cls='mage',tier=1}=gift;
  const orange=Number.isInteger(ti),id=orange?khOrangeId(cls,ti):null;
  if(orange&&!ITEM[id]?.khOrange)return {error:'领取失败，请刷新页面后重试。'};
  const name=orange?ITEM[id].n:'王庭套装';
  if(save.chars.some(c=>c&&Object.values(c.khFinds||{}).some(r=>typeof r?.source==='string'&&r.source.includes(source))))
    return {error:'这份存档已领取过'+name+'。'};
  let ids;
  if(orange){
    if(ch.cls!==cls)return {error:'请切换到'+CLS[cls].n+'角色后再领取，兑换码未使用。'};
    const held=hasItem(ch,id)||ch.khStash?.some(r=>r.id===id);
    if(held&&khOrTier(ch,id)>=tier)return {error:'当前角色已有'+(tier>1?KH_ORANGE_STEP[tier-1]+'的':'')+name+'，请查看装备、背包或待领取。兑换码未使用。'};
    ids=held?[]:[id];
  }else{
    ids=KH_WEAVE_PARTS.filter(Boolean).map(k=>'set3_'+ch.cls+'_'+k);
    if(ids.length!==6||ids.some(id=>ITEM[id]?.setTier!==3||ITEM[id].heroic))return {error:'无此职业的套装，兑换码未使用。'};
  }
  // 单件记录也在副本里改。存盘失败时一起退回，不留下没领到的那件。
  const fields=['bag','khStash','khFinds','khGear','khOrT'],old=fields.map(k=>ch[k]);
  const draft=Object.assign(khGearDraft(ch),{khFinds:{...ch.khFinds}});
  if(ch.khStash)draft.khStash=ch.khStash.slice();
  let bag=0;
  for(const id of ids){
    if(draft.khFinds[id])draft.khFinds[id]={...draft.khFinds[id]};
    if(addItem2(draft,id,{source,hold:true})==='bag')bag++;
    else {khStashPut(draft,{id});khRemember(draft,id,{source})}
  }
  if(orange&&khOrTier(ch,id)<tier)draft.khOrT={...ch.khOrT,[id]:tier};
  const extra=orange?khOrangeGrant(draft):'';      // 第一件核心橙装连着送通用橙装，和礼物同一次写盘
  // 已收藏过所有部位时，保留首获来源、日期与掷点，另记一次获赠。
  if(!ids.some(id=>draft.khFinds[id]?.source===source)){
    const key=ids[0]||id,row=draft.khFinds[key]={...draft.khFinds[key]};
    row.source=[row.source,source].filter(Boolean).join(' · ');
  }
  for(const k of fields)if(draft[k])ch[k]=draft[k];
  if(!saveGame()){
    fields.forEach((k,i)=>{if(old[i]===undefined)delete ch[k];else ch[k]=old[i]});
    return {error:'未能保存，兑换码未使用。请处理存档提示后重试。'}
  }
  if(orange)return {message:(ids.length?'已领取'+(tier>1?KH_ORANGE_STEP[tier-1]:'')+'「'+name+'」，已放入'+(bag?'背包':'待领取'):'「'+name+'」已升到'+KH_ORANGE_STEP[tier-1])+'。40 级'+CLS[cls].n+'主修'+TREE[cls][ti].n+'并穿戴后生效。'+(extra?'通用橙装「'+ITEM[extra].n+'」一并送到，':'')+'核心、通用可以各穿一件。'};
  return {message:'已领取普通 T3「'+KH_PATTERN[ch.cls][2][0]+'」六件套。背包 '+bag+' 件'+(bag<6?'，待领取 '+(6-bag)+' 件':'')+'。'}
}
function khLegendClaim(save,ch,gift){
  if(!ch||CH!==ch||SAVE!==save||save.chars[save.cur]!==ch||G)return '请回主城，在设置中重新打开兑换码页面。';
  const it=ITEM[gift.item];
  if(!it)return '领取失败，请刷新页面后重试。';
  if(save[gift.flag])return '这份存档已领取过'+it.n+'。';
  if(khSealed(it))return '橙色武器本赛季封存，兑换机会给你留着。';
  if(ch.cls!==gift.cls)return '请切换到法师角色后再领取，兑换码未使用。';
  if(hasItem(ch,gift.item))return '当前角色已有'+it.n+'，兑换码未使用。';
  if(ch.bag.length>=khBagCap(ch))return '背包已满，请先整理背包，兑换码未使用。';
  const bag=ch.bag.slice(),finds=ch.khFinds?{...ch.khFinds}:undefined;
  if(addItem2(ch,gift.item,{source:'驿站赠礼'})!=='bag'){ch.bag=bag;return '领取失败，请重试。'}
  save[gift.flag]=1;
  if(saveGame())return '';
  delete save[gift.flag];ch.bag=bag;
  if(finds)ch.khFinds=finds;else delete ch.khFinds;
  return '未能保存，兑换码未使用。请处理存档提示后重试。';
}
function khRedeemKunpeng(raw,stillOpen){return khRedeemMount('kunpeng',raw,stillOpen)}
async function khRedeemMount(id,raw,stillOpen){
  const save=SAVE,ch=CH,gift=KH_STABLE_GIFTS[id];
  const error=await khGiftCheck(gift,khNormalizeGift(raw));
  if(error)return error;
  if(!stillOpen())return '请重新打开设置中的兑换码页面。';
  return khStableClaim(save,ch,id,gift.flag)
}
async function khGiftCheck(gift,code){
  const invalid='兑换码不正确，请检查后重试。';
  if(!gift||!code.startsWith(gift.prefix)||!/^[A-Z]{2}[A-Z2-9]{16}$/.test(code))return invalid;
  let digest;
  try{
    digest=kh64(new Uint8Array(await crypto.subtle.digest('SHA-256',khBytes(code))));
  }catch{return '请用浏览器打开游戏的 HTTPS 链接后再试。'}
  return digest===gift.digest?'':invalid;
}
// 两种礼码各限整份存档一次。碎片归角色，只在主动兑换时消耗。
const KH_KUN_BOSSES=['tq_kunpeng','tq_gonggong'];
function khKunReady(ch){return ch?.khKunScales===KH_KUN_COST&&!khMountOwned(ch,'jukun')}
function khTradeKun(save,ch){return khStableClaim(save,ch,'jukun','')}
function khStableClaim(save,ch,id,flag){
  if(!ch||CH!==ch||SAVE!==save||save.chars[save.cur]!==ch||(flag?G:khTownBusy(G)))return flag?'请回主城，在设置中重新打开兑换码页面。':'请重新打开坐骑页。';
  const name=KH_MOUNTS[id].n;
  if(flag&&save[flag])return '这份存档已领取过'+name+'。';
  if(khMountOwned(ch,id))return '本存档已有'+name+'，'+(flag?'兑换码未使用。':'碎片已保留。');
  if(!flag&&ch.khKunScales!==KH_KUN_COST)return '巨鲲碎片不足。';
  const draft={mounts:{...ch.mounts},khFinds:{...ch.khFinds}};
  if(ch.ksDress)draft.ksDress={...ch.ksDress};
  if(draft.khFinds[id])draft.khFinds[id]={...draft.khFinds[id]};
  const source=flag?'驿站赠礼':'北冥回响 · 巨鲲碎片兑换';
  if(!khMountGrant(draft,id,{source})||!khMountChoose(draft,id))return '领取失败，请重试。';
  if(!flag)draft.khKunScales=ch.khKunScales-KH_KUN_COST;
  const before={};
  for(const k of Object.keys(draft))if(Object.hasOwn(ch,k))before[k]=ch[k];
  Object.assign(ch,draft);
  if(flag)save[flag]=1;
  if(saveGame())return '';
  if(flag)delete save[flag];
  for(const k of Object.keys(draft)){
    if(Object.hasOwn(before,k))ch[k]=before[k];else delete ch[k];
  }
  return '未能保存，'+(flag?'兑换码未使用。':'碎片已保留。')+'请处理存档提示后重试。';
}

// 全团只出一只幼龙，独立于装备轮次，已收藏者自动放弃。
function khWingLot(ch,party,boss,kills){
  const rolls=party.map(u=>{
    const me=u.kind==='pc',p=!me&&typeof khGuildPerson==='function'&&khGuildPerson(u.soc,u.name,u.cls);
    return {n:u.name,cls:u.cls,race:u.race,fac:u.fac,me:+me,choice:me?'':p?.wing?'pass':'need',
      soc:p?.i,v:0,dice:[]};
  });
  return {id:'emberwing',wing:true,boss,kills,rolls,win:-1,won:false};
}
function khAwardWing(ch,r,choice,random=MRND){
  if(!r?.wing||r.id!=='emberwing'||!khDecideRoll(ch,r,choice,random))return false;
  const w=r.rolls[r.win];
  if(r.won){
    khMountGrant(ch,r.id,{boss:r.boss,kills:r.kills,roll:w.v,
      contestants:r.rolls.filter(x=>!x.me&&x.choice===choice).length,partySize:r.rolls.length});
  }else if(w&&typeof khGuildPerson==='function'){
    const p=khGuildPerson(w.soc,w.n,w.cls);
    if(p&&!p.wing){
      p.wing=1;
      khSagaEvent(SAVE.soc,p,socNow(),'ride',p.n+' 在永夜王庭的全团掷点中赢得了烬翼幼龙。');
    }
  }
  return true;
}
function khMountClaimable(ch,id){
  if(!ch||khMountOwned(ch,id))return false;
  if(id==='horse')return ch.lv>=8;
  if(id==='deer')return ZONE_LIST.every(k=>!!ch.khTrail?.[k]);
  return false
}
function khMountChoose(ch,id){
  if(!khMountOwned(ch,id))return false;
  if(id==='starstag')ch.ksDress={...ch.ksDress,stag:true};
  else {
    if(ch.ksDress?.stag)ch.ksDress={...ch.ksDress,stag:false};
    ch.khSaddle=id;
  }
  ch.khMounted=1;return true
}
function khRideOf(ch){
  if(!ch?.khMounted)return '';
  const id=khSelectedRide(ch);
  return id&&khMountOwned(ch,id)?id:''
}
/* 战场内核让所有玩家永远处于 combat。单独判定交锋，在身边有敌手或交手后四秒内收起坐骑。 */
function rqOnFoot(g){
  const q=g?.rideQuest;
  return !!q&&(q.phase==='crypt'||q.phase==='fall'||q.phase==='break'&&g.t-q.at>=.5)
}
function rqQuiet(g){
  const q=g.rideQuest;
  return !!q&&(q.phase==='fall'||q.phase==='break'&&g.t-q.at>1.29||q.phase==='crypt'&&g.t-q.at<.48)
}
/* 野外骑着赶路，怪在旁边、盯上来追都不减速。被怪打中，或自己出手打中怪，才恢复原速，三秒没再交手就重新跑起来。
   挂在身上的毒和流血、自己的宠物和异兽打的都不算，不然人跑开了还一直拖着。 */
const KH_RIDE_HIT=3;
function khRideBump(g,src,tg,o){
  const mine=src===g.player&&tg.team===1;
  if(o.periodic||o.khPeriodic||o.khBeast||o.khFang){
    // 已经下马了，自己的毒、咒、宠物还在近处打着就不算收手。人跑远了不拖着
    if(mine&&g.khFoot>g.t&&dist(src,tg)<KH_FOOT_NEAR)khDismount(g);
    return
  }
  if(mine)khDismount(g);
  else if(tg!==g.player||src?.team!==1)return;
  else if(g.khFoot>g.t)khDismount(g);
  g.khRideHit=g.t+KH_RIDE_HIT
}
/* 打怪必须下马（用户 2026-12-31 定）。野外、五人本、秘境、团本都一样：一出手就下马，收手三秒后自动骑回去。
   副本里有人开打，全队一起下马，脱战四秒一起上马。骑着的时候普攻、宠物、异兽和野外同伴都不动手，不然就成了边骑边打。
   无头骑士的纵马追逐是首领自己的机制，坐骑是场地给的，在 boss/nt_rider.js 里另管。 */
const KH_FOOT=3,KH_FOOT_NEAR=520;
function khDismount(g){g.khFoot=g.t+KH_FOOT}
const khAfoot=g=>g.khFoot>g.t||g.kind!=='field'&&khRideInFight(g);
// 骑着的人不能动手。野外的同伴看主角：主角骑着路过，它也不去招惹
const khSaddled=(g,u)=>!!g.khRide&&u?.team===0&&!khAfoot(g)&&!g.night?.chase&&!g.rideQuest&&!!khRider(g,g.kind==='field'?g.player:u);
function khRideInFight(g){
  if(rqOnFoot(g))return true;
  if(!g)return false;
  if(g.kind==='arena')return true;
  if(g.kind==='field')return !!(g.khRideHit>g.t||g.boss?.alive&&g.boss.combat||g.player?.combat);
  if(g.kind!=='bg')return !!(g.calm<4||g.seal||g.boss?.alive&&g.boss.combat||g.player?.combat);
  const p=g.player;
  if(!p?.alive||p.cast||p.dash||p.stun>0||p.kb||g.khRideLock>g.t)return true;
  if(g.khNearTick===g.tick)return g.khNear;
  g.khNearTick=g.tick;g.khNear=false;
  const side=g.bg?.sides?.[1-p.side];
  if(side)for(const e of side)if(e.alive){
    const dx=e.x-p.x,dy=e.y-p.y;
    if(dx*dx+dy*dy<560*560){g.khNear=true;break}
  }
  return g.khNear
}
function khRideSpeed(g,u){
  if(!g.khRide||!u.alive||g.kind==='arena')return 1;
  if(u!==g.player&&(g.kind!=='dungeon'||u.team!==0||u.kind!=='bot'))return 1;
  if(khRideInFight(g)||g.khFoot>g.t)return 1;
  return g.kind==='field'?1.6*(1+(typeof khCraftBonus==='function'?khCraftBonus(g,u,'ride'):0)):1.35
}
/* 主角上马，副本里的队友一同上马；主角下马，一同下马。由角色名确定外观，不消费首领、掷点或队友的随机数。 */
const KH_RIDE_COMPANIONS=['horse','wolf','boar','deer','horse','baize','fox','nightwolf'];
function khRider(g,u){
  if(!g)return khRideOf(u);
  if(!u||!g.khRide||g.kind==='arena'||rqOnFoot(g))return '';
  if(khAfoot(g))return '';
  if(u===g.player)return g.khRide;
  if(g.kind!=='dungeon'||u.kind!=='bot'||u.team!==0)return '';
  if(!u.khSteed||u.khSteedName!==u.name){
    let hash=u.id||0;const n=u.name||'';
    for(let i=0;i<n.length;i++)hash=(hash*31+n.charCodeAt(i))>>>0;
    u.khSteedName=u.name;
    u.khSteed=KH_RIDE_COMPANIONS[hash%(u.lv>=35?8:u.lv>=20?5:3)]
  }
  return u.khSteed
}

/* 传说武器按职业绑定。普通攻击与绿字使用通用预算，效果在实际施法或格挡时结算。 */
// 橙色武器总开关。false 是本赛季封存：效果不触发，不掉落、不升阶、不单独兑换，不能分解出售，界面按史诗显示。
// 武器、换装方案、晨星碎片、保底次数和待分配的装备都原样留在存档里。改成 true 重新构建，全部恢复。
const KH_LEGEND_ON=false;
const KH_SEAL_NOTE='橙色武器本赛季封存，效果暂停，物品为你留着。';
const khSealed=it=>!KH_LEGEND_ON&&!!(typeof it==='string'?ITEM[it]:it)?.legend;
const KH_LEGEND={}, KH_STORIES={
 warrior:['不周山·镇天','不周倾覆的那一日，守门人将最后一块山石嵌在了盾上。','格挡积 1 层山岳，盾击每 8 秒也可积 1 层。满 3 层时施放铁壁或盾反，为近处全队提供 6 秒、各自生命上限 8% 的护盾。','block vers','62777a 283138 f3c47c 81ecd4'],
 paladin:['扶桑·曙光','扶桑最东的一枝，曾为彻夜守城的人留住一线晨光。','圣疗或普照治疗生命低于 35% 的队友后，额外恢复其生命上限的 14%，每 12 秒一次。','haste mastery','e9ad54 863c23 fff1b1 ffd15b'],
 hunter:['后羿·落日','弓弦上系着最后一缕暮色。引满时，天边又有一轮金乌。','瞄射或穿云箭积蓄日炎。每第 4 箭追加贯穿日矢，沿途最多命中 4 个交战目标，各造成 166% 强度伤害。直线上只有主目标时，伤害提高至 498% 强度。','crit haste','b94824 49221f ffd282 ffa53f'],
 rogue:['九尾·无相','月下不见刃，只见九道重叠的影子。','处决有 25% 几率唤出残影，追加一次相当于本次实际伤害 60% 的攻击。','crit pen','755074 24182f f7d8b3 f3a6db'],
 mage:['共工·覆海','不周山巅的雨，从未落尽。','连续施放 5 次攻击法术，间隔不超过 5 秒，在目标处引来洪流。4 秒内每秒造成 45% 强度伤害，最多波及 5 个交战目标。冰刺命中洪流中的敌人时，碎浪追加本击 10% 的伤害。','haste mastery','2c7594 132d52 a1e5fc 62ecd9'],
 priest:['女娲·补天','五色石最后的碎片，仍在替凡人缝合天隙。','施放群愈或回春后，附近队友每秒恢复各自生命上限的 1.5%，持续 6 秒，冷却 12 秒。','mastery mana','418978 1b4852 f6d796 91f4c8']
};
for(const cls in KH_STORIES){
 const [n,lore,legendText,affix,pal]=KH_STORIES[cls],id='khlegend_'+cls;
 KH_LEGEND[cls]=id;
 addItem({id,n,q:4,il:53,lv:40,wt:CLS[cls].wt,slot:'weapon',setCls:cls,legend:1,d:lore,lore,
  legendText:legendText+'（仅野外及副本）',effect:legendText+'（仅野外及副本）',
  affix:affix.split(' '),source:'五人尾王与十人首领 · 稀有战利品',look:{pal:pal.split(' ').map(x=>'#'+x),e:7}})
}
const KH_SHARDS={nt_siren:1,nt_king:1,nt_dragon:2};
const KH_ASCEND=Object.create(null);
// 升阶保留原武器的攻速、词缀和特效。只复制静态模板，不改写已掉落的旧物品。
for(const cls of CLS_LIST){
 const id=KH_LEGEND[cls],base=ITEM[id];
 let prev=base;
 for(const il of [55,57]){
  const cost=il===55?4:8,uid=id+'_'+il, scale=il/base.il;
  const green=Object.fromEntries(Object.entries(base.green).map(([k,v])=>[k,Math.round(v*scale)]));
  const it=addItem({...base,id:uid,n:base.n+(il===55?'·晨星':'·破晓'),il,green,pow:Math.round(base.pow*scale),
   wmin:Math.round(base.wmin*scale),wmax:Math.round(base.wmax*scale),
   source:'永夜王庭 · '+prev.n+' 消耗 '+cost+' 枚晨星碎片升阶'});
  KH_ASCEND[prev.id]={next:it.id,cost};
  prev=it;
 }
}
function khAscend(ch,id,save){
 const step=KH_ASCEND[id],it=ITEM[id];
 if(!KH_LEGEND_ON||!step||ch?.eq?.weapon!==id||ch.cls!==it.setCls||ch.lv<40||khGearLocked(ch)||!(ch.khShards>=step.cost))return false;
 const fits=ch.khFits?.filter(p=>p?.eq?.weapon===id)||[], next=step.next;
 const finds=ch.khFinds,record=finds?.[next];
 ch.khShards-=step.cost;ch.eq.weapon=next;
 for(const p of fits)p.eq.weapon=next;
 khRemember(ch,next,{source:'永夜王庭 · 晨星升阶'});
 if(save&&!save()){
  ch.khShards+=step.cost;ch.eq.weapon=id;
  for(const p of fits)p.eq.weapon=id;
  if(!finds)delete ch.khFinds;else if(!record)delete finds[next];
  return false;
 }
 return next;
}
function khLegendEquip(ch,o){
 const it=ITEM[ch.eq.weapon];
 if(!KH_LEGEND_ON||ch.lv<40||!it?.legend||it.setCls!==ch.cls)return;
 o.flags.khLegend=ch.cls;
 const form=khLegendView(it,ch).khForm;
 if(form){o.flags.khForm=form;o.flags.khWeapon=it.id}
}
function khLegendReady(g,u){
 return KH_LEGEND_ON&&!!u&&u===g.player&&u.alive&&u.flags?.khLegend&&g.state==='play'&&
   (g.kind==='field'||g.kind==='dungeon')&&!/^(arena|bg|pvp)$/i.test(g.mode)
}
function khLegendState(u){
 const key=u.flags.khForm||u.flags.khLegend;
 if(u.khSoul?.key!==key)u.khSoul={key,points:0,last:-30,cd:0,until:0};
 return u.khSoul
}
function khPulse(g,u,p,kind,pts){
 ev(g,{k:'khLegend',kind,key:u.flags.khForm||u.flags.khLegend,u:u.id,t:p?.id||u.id,x:p?.x??u.x,y:p?.y??u.y,pts:pts||0})
}
function khLegendBlock(g,u,src){
 if(!khLegendReady(g,u)||u.flags.khForm!=='warrior0'||!src||src.team===u.team)return;
 const s=khLegendState(u);
 if(s.points<3){s.points++;khPulse(g,u,u,'charge',s.points)}
}
function khPartyShell(g,u,rate){
 for(const v of g.party)if(v.alive&&dist(u,v)<=HEAL_RANGE){
  v.khShell=Math.round(v.hpMax*rate*khV2Shield(g,u,v));v.khUntil=g.t+6;v.khCaster=u.id
 }
 khPulse(g,u,u,'ward')
}
// 生命上限百分比治疗不再吃强度、暴击或主修增幅，保留禁疗、吸收与有效治疗统计。
function khLegendHeal(g,u,t,rate){
 if(!t.alive||t.hp>=t.hpMax)return;
 const args=[g,u,t,t.hpMax*rate,1,false,true];
 return g.led?ledRun(g,u,u.flags.khWeapon,healU,null,args,0):healU(...args)
}
function khAfterHeal(g,u,v,before,raw,add){
 if(!raw&&add>0&&before<.35&&u.flags.khForm==='paladin1'&&(u.actId==='pl_light'||u.actId==='pl_dawn')&&khLegendReady(g,u)){
  const s=khLegendState(u);if(s.cd>g.t||v.hp>=v.hpMax)return;
  s.cd=g.t+12;khLegendHeal(g,u,v,.14);khPulse(g,u,v,'dawn')
 }
}
// 追加伤害按已结算的命中取值，与套装共用出队时机，不再暴击或触发另一轮装备。
function khLegendEcho(g,u,t,amt){
 if(!(amt>=1)||!khOrFoe(t)||!t.combat||t.hp<=0)return;
 (g.khOrQ||(g.khOrQ=[])).push({u,t,amt:Math.round(amt),led:u.flags.khWeapon,weapon:1})
}
function khLegendHit(g,u,t,d,crit,o){
 if(!(d>0)||t.team===u.team||o.khOr||o.khExtra||o.khEcho||g.khOrBusy||!khLegendReady(g,u))return;
 const key=u.flags.khForm;
 if(key==='warrior1'||key==='paladin2'){
  const rift=key==='warrior1',rate=rift?o.khRift:(o.khVerdict ? .20 : 0);
  if(!rate)return;
  khLegendEcho(g,u,t,d*rate);
  for(const e of khOrFoes(g,t.x,t.y,130,t).slice(0,3))khLegendEcho(g,u,e,d*rate*.5);
  khPulse(g,u,t,rift?'rift':'verdict',Math.round(rate*100))
 }else if(key==='warrior2'&&o.melee&&!o.khPeriodic){
  const s=khLegendState(u);
  if(s.until>g.t){khLegendEcho(g,u,t,d*.1);return}
  if(!crit||s.cd>g.t)return;
  if(g.t-s.last>5)s.points=0;
  s.last=g.t;
  if(++s.points<3){khPulse(g,u,u,'charge',s.points);return}
  s.points=0;s.until=g.t+6;s.cd=g.t+14;khPulse(g,u,u,'frenzy')
 }else if(key==='mage0'&&(o.khFrom==='m_bolt'||o.khFrom==='m_pyro')&&!o.khPeriodic){
  const s=khLegendState(u);
  s.points+=o.khFrom==='m_pyro'?2:1;s.sum=(s.sum||0)+d;
  if(s.points<5){khPulse(g,u,u,'charge',s.points);return}
  const fire=s.sum*.12;
  s.points=s.sum=0;
  khLegendEcho(g,u,t,fire);
  for(const e of khOrFoes(g,t.x,t.y,120,t).slice(0,3))khLegendEcho(g,u,e,fire*.5);
  khPulse(g,u,t,'firebird')
 }else if(key==='mage1'&&(o.khFrom==='m_ice'||o.khFrom==='m_shatter')){
  const sea=u.khSoul?.surge;
  if(sea?.until>g.t&&dist(t,sea)<138+t.r){
   khLegendEcho(g,u,t,d*.10);khPulse(g,u,t,'icebreak')
  }
 }else if(key==='mage2'&&o.khThunder){
  const n=u.stk?.id==='charge'&&u.stk.n>=t2charge(u)?2:1;
  for(let i=0;i<n;i++)khLegendEcho(g,u,t,d*.65);
  khPulse(g,u,t,'thunder',n)
 }else if(key==='hunter1'&&(o.khFang||o.khFrom==='h_bite')&&u.pet&&!o.khPeriodic){
  const s=khLegendState(u);
  if(s.prey!==t.id){s.sum=s.points=0;s.prey=t.id}
  s.sum+=d;s.points+=o.khFang?1:2;
  if(s.points<4){khPulse(g,u,u,'charge',s.points);return}
  khLegendEcho(g,u,t,s.sum*.35);s.sum=s.points=0;khPulse(g,u,t,'fang')
 }else if(key==='rogue1'&&o.khPoison){
  const s=khLegendState(u);
  s.sum=(s.sum||0)+d;
  if(++s.points<6){khPulse(g,u,u,'charge',s.points);return}
  const poison=s.sum*.18;
  s.sum=s.points=0;khLegendEcho(g,u,t,poison);
  for(const e of khOrFoes(g,t.x,t.y,150,t).filter(e=>hasBuff(e,'poison',u.id)?.t>0).slice(0,2))khLegendEcho(g,u,e,poison*.5);
  khPulse(g,u,t,'viper')
 }else if(key==='rogue2'&&o.melee&&!o.khPeriodic&&u.khSoul?.until>g.t){
  khLegendEcho(g,u,t,d*.16);
  if(!(u.khSoul.fx>g.t)){u.khSoul.fx=g.t+.23;khPulse(g,u,t,'wheel')}
 }else if(key==='priest2'&&(o.khPeriodic==='sear'||o.khPeriodic==='drain')){
  const s=khLegendState(u);
  s.sum=(s.sum||0)+d;
  if(++s.points<8){khPulse(g,u,u,'charge',s.points);return}
  khLegendEcho(g,u,t,s.sum*.16);
  s.points=s.sum=0;khPulse(g,u,t,'devour')
 }
}
// 本次伤害完全结算后再启动领域。只计算实际扣血或本人的庇护吸收，其他盾不参与充能。
function khLegendField(g,t,loss,absorbed){
 const u=g.player,key=u?.flags?.khForm;
 if(key!=='paladin0'&&key!=='priest1'||!khLegendReady(g,u)||u.hp<=0||t.team!==u.team)return;
 const tank=key==='paladin0',amount=tank?(u===t?loss:0):(t.t2ward===u.id?absorbed:0);
 if(!(amount>0))return;
 const s=khLegendState(u);
 if(s.cd>g.t)return;
 s.sum=(s.sum||0)+amount;
 const need=u.hpMax*(tank ? .4 : .2);
 if(s.sum<need){s.points=Math.floor(100*s.sum/need);return}
 s.points=s.sum=0;s.until=g.t+6;s.cd=g.t+(tank?18:12);s.x=t.x;s.y=t.y;
 khPulse(g,u,t,tank?'bastion':'trigram')
}
function khLegendTaken(g,t){
 const u=g.player,s=u?.khSoul;
 if(!(s?.until>g.t)||!khLegendReady(g,u)||s.key!==u.flags.khForm||t.team!==u.team)return 1;
 if(s.key!=='paladin0'&&s.key!=='priest1'||dist(s,t)>160)return 1;
 return s.key==='priest1' ? .92 : (t===u ? .9 : .95)
}
function khLegendStrike(g,u,e,amount,phys,raw){
 if(!khOrFoe(e)||!e.combat||e.hp<=0||!khLegendReady(g,u))return;
 const args=[g,u,e,amount,{nocrit:1,phys,raw,khEcho:raw,khWeapon:1,khOr:1}];
 return g.led?ledRun(g,u,u.flags.khWeapon,dealDmg,null,args,0):dealDmg(...args)
}
function khLegendAct(g,u,id,tg){
 if(!khLegendReady(g,u))return;
 const s=khLegendState(u);
 switch(s.key){
  case 'warrior0':
   if(id==='w_bash'&&tg&&s.last+8<=g.t){s.last=g.t;khLegendBlock(g,u,tg)}
   if((id==='w_wall'||id==='w_reflect')&&s.points===3){s.points=0;khPartyShell(g,u,.08)}
   break;
  case 'priest0':
   if((id==='p_prayer'&&!u.flags.t_hexflame||id==='p_bloom')&&s.cd<=g.t){
    s.cd=g.t+12;s.until=g.t+6;s.next=g.t+1;s.left=6;khPulse(g,u,u,'spring')
   }
   break;
  case 'hunter2':{
   if((id!=='h_quick'&&id!=='h_bomb')||!khOrFoe(tg)||!tg.combat)return;
   s.points+=id==='h_bomb'?2:1;
   if(s.points<4){khPulse(g,u,u,'charge',s.points);return}
   s.points-=4;
   const poison=hasBuff(tg,'poison',u.id)?.t>0;
   for(let i=0;i<3;i++)khLegendStrike(g,u,tg,poison?95:65,1,0);
   khPulse(g,u,tg,'feathers',poison?1:0);break
  }
  case 'hunter0':{
   if(!(id==='h_aim'||id==='h_pierce')||!tg||tg.team!==1||tg.reset||tg.fly||tg.down)return;
   if(++s.points<4){khPulse(g,u,u,'charge',s.points);return}
   s.points=0;
   const line=khOrLine(g,u,tg,560,25,tg).slice(0,3);
   khLegendStrike(g,u,tg,line.length?166:498,1,0);
   for(const e of line)khLegendStrike(g,u,e,166,1,0);
   khPulse(g,u,tg,'sun',line.length+1);break
  }
  case 'rogue2':
   if((id==='r_step'||id==='r_phantom'||id==='r_flurry')&&s.cd<=g.t){
    s.until=g.t+4;s.cd=g.t+8;khPulse(g,u,u,'eclipse')
   }
   break;
  case 'rogue0':
   if(id==='r_exec'&&tg?.alive&&s.hit>0&&g.rnd()<.25){khLegendStrike(g,u,tg,Math.floor(s.hit*.6),0,1);khPulse(g,u,tg,'shade')}
   s.hit=0;break;
  case 'mage1':
   if(id==='m_counter'||!(SK[id]?.tg==='enemy'||id==='m_ring'||id==='m_freeze'))return;
   if(!tg&&!g.units.some(e=>e.team===1&&e.alive&&e.combat&&!e.reset&&dist(u,e)<=170+e.r))return;
   if(g.t-s.last>5)s.points=0;
   s.last=g.t;
   if(++s.points<5){khPulse(g,u,u,'charge',s.points);return}
   s.points=0;const pos=tg||u;
   s.surge={x:pos.x,y:pos.y,next:g.t+.25,n:4,until:g.t+4};
   khPulse(g,u,pos,'sea');break
 }
}
function khLegendTick(g,u){
 const s=u.khSoul;if(!s)return;
 if(!khLegendReady(g,u)){u.khSoul=null;return}
 if((s.key==='mage1'||s.key==='warrior2')&&g.t-s.last>5)s.points=0;
 if(s.key==='priest0'&&s.left>0&&g.t+1e-7>=s.next){
  s.next++;s.left--;
  for(const p of g.party)if(p.alive&&dist(p,u)<=HEAL_RANGE)khLegendHeal(g,u,p,.015)
 }
 const f=s.surge;if(!f)return;
 if(g.t>=f.until){s.surge=null;return}
 if(!f.n||g.t<f.next)return;
 f.n--;f.next+=1;
 let left=5;
 for(const e of g.units)if(khOrFoe(e)&&e.combat&&dist(e,f)<138+e.r){
  khLegendStrike(g,u,e,45,0,0);if(!--left)break
 }
}
function khLegendReset(g){
 g.khWeaponCrack=g.khWeaponTrails=null;
 for(const p of g.party){p.khShell=0;p.khUntil=0;p.khCaster=0;p.khSoul=null}
}

