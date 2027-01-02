/* ================= 角色：面板、经验、任务、掉落、掷点、休息、存档 =================
   这一层不在战斗内核里：内核报「杀了什么」，这里算给多少经验、掉什么、任务走到哪。 */
const SAVE_KEY = 'kh_party05_save_v2', BAG_MAX = 48, POT_MAX = 20, POT_PRICE = 8, CHAR_MAX = 8;
// 建角、兑换、单人导入和找回共用同一上限。旧档读入另行校验。
function khFreeCharSlots(chars){return Math.max(0,CHAR_MAX-chars.length)}
const KH_REST_MAX_H=24, KH_REST_HOURS_PER_LEVEL=16; // 以角色离线时的升级所需经验计，休息只积攒额外经验。
let SAVE = { v: 1, chars: [], cur: -1, set: { snd: 1, low: 0 }, cid: '' }, CH = null, MRND = Math.random;
// 按同级普通怪折算。前期较快，10、20 级各换一次斜率，后期逐级放缓。
// 2026-12-31 起全等级按原来的 85%（khXpV=2，当天先后用过 50%、75%，已经换算过的角色经验数不变）。khXpWas 是调整前的门槛，只给旧存档换算和校验用。
const khXpBase = L => (45 + 12 * L) * (L < 10 ? 4 + 1.4*L + .55*L*L : L < 20 ? 64 + 3.6*(L - 10) : 100 + 2.5*(L - 20));
const xpNeed = L => Math.round(khXpBase(L) * .85), khXpWas = L => Math.round(khXpBase(L));
const mobXp = (m, L) => { const d = m - L; return Math.round((45 + 12 * m) * (d <= -5 ? .1 : d <= -3 ? .5 : d >= 3 ? 1.2 : 1)) };
const tierOf = lv => clamp(Math.floor((lv - 1) / 2), 0, TIER_MAX);      // 绿装的档：每两级一档，0–9
function dayKey(t) { const d = new Date(t); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate() }
// 兑换角色与已有角色同名时，依次尝试带后缀的名字。
function khTrialName(base){
  return ['','一','二','三','四','五','六','七','八'].map(s=>base+s)
    .find(n=>n.length<=6&&SAVE.chars.every(c=>c.name!==n));
}
// 玩家用性别决定造型。race 留给旧版文件兼容、世界居民与电脑角色。
function khHasSex(ch){return ch?.sex==='male'||ch?.sex==='female'}
function khBodyRace(fac){return fac==='star'?'zhong':'human'}
function khSexLabel(ch){return khHasSex(ch)?(ch.sex==='female'?'女':'男'):(RACE[ch?.race]?.n||'')}
function newChar(fac, race, cls, name) {
  const C = CLS[cls];
  return { id: Date.now().toString(36) + Math.floor(MRND() * 1e6).toString(36), fac, race, cls, name, lv: 1, xp: 0, gold: 0, pot: 0, eq: { weapon: 'w_' + C.wt, chest: 'w_' + C.at + '_chest', legs: 'w_' + C.at + '_legs', feet: 'w_' + C.at + '_feet' }, bag: [], tal: {}, bar: khFreshBar(cls), barSet: 0, tv: TAL_VER,
    q: {}, qd: {}, khXpV: 2, day: { k: 0, xp: 0 }, last: Date.now(), dg: {}, pity: 0, kills: 0, seen: {} };
}
/* —— 面板：把等级、装备、天赋算成内核要的一张表 —— */
function talSpent(ch, tree) { let n = 0; for (const id in ch.tal) if (TAL[id] && TAL[id].cls === ch.cls && (tree === undefined || TAL[id].tree === tree)) n += ch.tal[id]; return n }
/* 哪一系点得最多，进副本就按那一系的位置；一点没点按职业默认 */
function roleOfChar(ch) { const C = CLS[ch.cls], trs = TREE[ch.cls]; const sp=typeof khSpec==="function"&&khSpec(ch); if(sp)return trs[sp.ti].role || C.role; let best = -1, bn = 0; trs.forEach((t, i) => { const n = talSpent(ch, i); if (n > bn) { bn = n; best = i } }); return best >= 0 && trs[best].role ? trs[best].role : C.role }
const ROLE_N = { tank: '坦克', heal: '治疗', dps: '输出' };
function charStats(ch,pvp=false) {
  const rating = {}; let armor=0;
  const C = CLS[ch.cls]; let pw = 16 + 5 * ch.lv, sta = 30 + 5 * ch.lv, arm = C.arm0 * 100, crit = 5, il = 0, tier = 0, sets = null;
  for (const s of SLOTS) { const it = khWornItem(ch,s);
    if (!it||!mayEquip(ch,it)||khSlotBase(s)!==it.slot||(s!==it.slot&&khSameGear(ch.eq[it.slot],it))) continue;
    if (it.setTier) {
      if (it.slot !== s || it.setCls !== ch.cls || ch.lv < it.lv) continue;
      if (!sets) sets = [0, 0, 0, 0]; sets[it.setTier]++;
    }
    pw += it.pow; sta += it.sta; armor += it.arm; for(const k in it.green)rating[k]=(rating[k]||0)+it.green[k]; il += it.il; if (s === 'chest') tier = it.q >= 2 ? 5 : (it.tier || 0) }
  /* 外观档次：看头、胸、武器三件。两件蓝装以上 = 高阶；一件蓝装或胸甲是三档以上的绿装 = 精良；其余普通 */
  let blue = 0; for (const k of ['head', 'chest', 'weapon']) { const it = ITEM[ch.eq[k]]; if (it && it.q >= 2) blue++ }
  const lookT = blue >= 2 ? 2 : blue >= 1 || tier >= 3 ? 1 : 0, R = khHasSex(ch) ? {} : RACE[ch.race] || {};
  const o = { cls: ch.cls, name: ch.name, lv: ch.lv, race: ch.race, fac: ch.fac, mods: {}, flags: {}, thrK: 0, dmgK: 0, petK: 0, spdK: R.spd || 0, regenK: R.regen || 0, rageK: R.regen || 0, pot: ch.pot, gear: { tier, look: lookT, wq: ITEM[ch.eq.weapon] ? ITEM[ch.eq.weapon].q : 0, head: !!ch.eq.head, eq: { weapon: ch.eq.weapon, head: ch.eq.head, shoulder: ch.eq.shoulder, back: ch.eq.back, chest: ch.eq.chest, hands: ch.eq.hands, legs: ch.eq.legs, feet: ch.eq.feet } } };      // eq：身上看得见的部位，人物按这个一件件画（29b_wear.js）
  if(khHasSex(ch)){
    o.sex=o.gear.sex=ch.sex;
    o.race=khBodyRace(ch.fac);
  }
  pw = pw * (1 + (R.pw || 0)); sta = sta * (1 + (R.sta || 0)); arm += R.arm || 0; crit += R.crit || 0;
  if (R.moveCd) for (const id of C.sk) if (MOVE_SK[id]) (o.mods[id] || (o.mods[id] = {})).cd = -SK[id].cd * R.moveCd;
  for (const id in ch.tal) {
    const t = TAL[id], n = ch.tal[id]; if (!t || !n) continue;
    if (t.stat === 'arm') arm += t.v * n * 100; else if (t.stat === 'crit') crit += t.v * n * 100; else if (t.stat) o[t.stat + 'K'] += t.v * n;
    if (t.flag) o.flags[t.flag] = (o.flags[t.flag] || 0) + n;      // 多点的 flag：值就是点了几点（0.6 的都是 1 点，照旧是 1）
    if (t.sk) { const m = o.mods[t.sk] || (o.mods[t.sk] = {}); for (const k of ['dmg', 'cd', 'cost', 'cast', 'dur']) if (t[k]) m[k] = (m[k] || 0) + t[k] * n; if (t.cdSet !== undefined) m.cdSet = t.cdSet }
  }
  if (ch.cls === 'warlock') { o.flags.wl_ti = khWlTi(ch) + 1; if (o.flags.wl_tough) sta *= 1 + .03 * o.flags.wl_tough }
  const sp=typeof khSpec==="function"&&khSpec(ch); if(sp){o.flags.khBranch=sp.ti+1;o.flags.khInvest=sp.pts}
  if (sp && pvp !== true && sp.ti === TAL_ALT_TI[ch.cls]) {      // 惩戒、咒主修：副系天赋另给的那一句（data/talents.js 的 alt）。对战不算
    const f = o.flags;
    for (const id in ch.tal) { const a = ch.tal[id] > 0 && TAL[id]?.alt; if (a) f[a[0]] = ch.tal[id] }
    if (f.t_a_hp) sta *= 1 + .02 * f.t_a_hp;
    if (f.t_a_calm) o.thrK -= .2 * f.t_a_calm;      // 原来每点 +10%，反过来每点 −10%
    if (f.t_a_mana) o.regenK += .1 * f.t_a_mana;
  }
  o.role = roleOfChar(ch); o.dmgP = (1 + o.dmgK) * (o.role === 'dps' && C.role !== 'dps' ? OFF_DPS[ch.cls] || 1 : 1); o.healP = o.role === 'heal' && C.role !== 'heal' ? OFF_HEAL[ch.cls] || 1 : 1;
  if (o.role === 'dps' && C.role !== 'dps') o.dmgP *= offLvK(ch.cls, ch.lv);      /* 输出战士的补偿按等级打折（13_talents.js） */
  o.pet = ch.cls === 'hunter' && talSpent(ch, 1) > 0 ? 1 + o.petK : 0;
  pw = Math.round(pw); sta = Math.round(sta); o.power = pw; o.sta = sta; o.pow = pw / 100; o.hpMax = Math.round(C.hp * sta / 100); o.armor = Math.min(.6, arm / 100); o.crit = crit / 100; o.il = Math.round(il / SLOTS.length * 10) / 10;
  o.gear.il = o.il;  // 装等来自所有有效装备，外观只取可见部位。
  // 只把外观带到渲染端。技能、装等和套装判定始终读取原 eq。
  if(ch.ksDress){o.gear.ksDress=ch.ksDress;o.gear.ksPoints=ksScore(ch)}
  if(ch.vanity)o.gear.vanity=khVanityClean(ch);
  if (sets && pvp!==true) khApplySets(o,ch,sets);
  khApplyStats(ch,o,arm/100,rating,armor);
  o.sk = Array(SK_SLOTS + 1).fill('');
  const wlKnown = ch.cls === 'warlock' ? khWlKnown(ch) : null;
  for (let i = 0; i < SK_SLOTS; i++) {
    const id = ch.bar[i];
    if (id === 'w_execute' || (id === 'w_tear' && (ch.cls !== 'warrior' || sp?.ti !== 1))) continue;
    if (KH_RET_SKILLS.includes(id) && (ch.cls !== 'paladin' || sp?.ti !== 2)) continue;
    if (ch.cls === 'warlock' && !wlKnown.includes(id)) continue;
    if (SK[id] && SK[id].lv <= ch.lv) o.sk[i] = id;
  }
  const burst=khBurstId(ch);
  if (burst && SK[burst].lv <= ch.lv) o.sk[SK_SLOTS] = burst;      // 固定爆发。团队增益自动续期。
  return o;
}
/* —— 经验 —— */
// 角色经验始终按本次奖励结算，兼容旧存档里仍有的 day 字段。
function gainXp(ch, v) {
  if (ch.lv >= LV_CAP || v <= 0) return { v: 0, up: 0 };
  ch.xp += v; let up = 0; while (ch.lv < LV_CAP && ch.xp >= xpNeed(ch.lv)) { ch.xp -= xpNeed(ch.lv); ch.lv++; up++ }
  if (up) eachSkillBar(ch, lvLearn);      /* 升了级学到等级技能：输出位置的战士放上技能栏（13_talents.js） */
  if (ch.lv >= LV_CAP) { ch.xp = 0; delete ch.khRestXp }
  return { v, up };
}
// 旧存档只迁一次，等级不倒退。khXpV：没有是最早的门槛，1 是调整前，2 是现在。
// 1→2 按新旧门槛同比例折，经验条和休息额度的长短不变。没有标记的先照当年的规矩换到 1，再折一次。
// 已经是 2 却超过门槛的，是另一台没更新的设备按旧门槛存回来的，照数升级，不扣经验。
function khMigrateXp(ch) {
  const v = ch.khXpV || 0;
  ch.khXpV = Math.max(2, v);
  if (!v) {
    for (const q of Object.values(ch.q || {})) q.oldReward = true;
    khXpFirst(ch);
  }
  const L = ch.lv, now = n => Math.round(n * xpNeed(L) / khXpWas(L));
  if (L >= LV_CAP) return;
  if (v < 2) {
    if (ch.xp > 0) ch.xp = Math.min(xpNeed(L) - 1, now(ch.xp));
    if (ch.khRestXp > 0) ch.khRestXp = now(ch.khRestXp);
  } else if (ch.xp >= xpNeed(L)) { const xp = ch.xp; ch.xp = 0; gainXp(ch, xp) }
  if (ch.khRestXp > khRestCap(ch)) ch.khRestXp = khRestCap(ch);
}
// 最早的门槛换到调整前的门槛：降低时保留原值并正常结算升级，升高时按原进度补足。
function khXpFirst(ch) {
  const L = ch.lv;
  if (L >= LV_CAP || !ch.xp) return;
  const old = Math.round((45 + 12 * L) * (L < 10 ? 3 + 2*L + .75*L*L : 80 + 2*(L - 10)));
  ch.xp = Math.max(ch.xp, Math.min(khXpWas(L) - 1, Math.ceil(ch.xp * khXpWas(L) / old)));
  while (ch.lv < LV_CAP && ch.xp >= khXpWas(ch.lv)) ch.xp -= khXpWas(ch.lv++);
  if (ch.lv > L) eachSkillBar(ch, lvLearn);
  if (ch.lv >= LV_CAP) { ch.xp = 0; delete ch.khRestXp }
}
// 休息额度按额外经验点数记账，普通升级不重新折算。只有原本有经验的击杀经过这里。
function khRestCap(ch){
  return ch.lv>=LV_CAP?0:Math.round(xpNeed(ch.lv)*KH_REST_MAX_H/KH_REST_HOURS_PER_LEVEL)
}
const khRestWas=ch=>ch.lv>=LV_CAP?0:Math.round(khXpWas(ch.lv)*KH_REST_MAX_H/KH_REST_HOURS_PER_LEVEL); // 调整前的上限，只用于校验
function khRestLeft(ch){
  return ch&&ch.lv<LV_CAP&&Number.isSafeInteger(ch.khRestXp)&&ch.khRestXp>0?Math.min(ch.khRestXp,khRestCap(ch)):0
}
function gainKillXp(ch,base){
  const left=khRestLeft(ch),bonus=Math.min(left,Math.max(0,base));
  if(bonus>0){
    if(left>bonus)ch.khRestXp=left-bonus;else delete ch.khRestXp
  }
  return {...gainXp(ch,base+bonus),bonus}
}
// 五人本随首领掉落统一结算，重试、召唤物和开箱不额外给经验。
// 每个首领折成 14 只同级怪，尾王 22 只，一趟约本章一成。第一章升级快，星陨遗迹按 3 只、6 只算，一趟约 1–10 级的 12%，几级来打都一样。
// 本章等级段内（26 级的黑水玄宫算到 29 级）按足额给，出了这一段再照怪的等级衰减。
function khBossXp(g, ch, boss, last) {
  if (g.kind !== 'dungeon' || g.raid || g.dg.size > 5 || !(g.tk?.lite ? twLevelBeaten(g,boss) : g.cleared && g.stage?.boss === boss)) return 0;
  const L = g.dg.lv, at = ch.lv < Math.ceil(L / 10) * 10 ? Math.min(ch.lv, L) : ch.lv;
  const {v, up, bonus} = gainKillXp(ch, mobXp(L, at) * (L > 10 ? last ? 22 : 14 : last ? 6 : 3));
  if (up) onLevelUp();
  if (v) feed((last ? '通关' : '击败首领') + '　经验 +' + v + (bonus?'（含休息 +'+bonus+'）':''), bonus?'#75d8ff':'#ffd766');
  return v;
}
// 打通一趟五人本，据点任务加一次。普通和秘境都算，团本、竞技场不算，一趟只算一回。
function khPostClear(g) {
  if (!g || g.khPosted || g.kind !== 'dungeon' || g.raid || g.dg.size > 5) return;
  g.khPosted = true;
  KhPosts.clear(g.dgId);
}
/* @include gear/instances.js */
/* @include gear/reforge.js */
/* @include gear/trade.js */
/* —— 背包、装备 —— */
/* 换装只动背包与装备栏。替换时把旧装备放回同一个背包格。 */
function khSlotBase(s){return s==='ring2'?'ring':s==='trinket2'?'trinket':s}
function khGearLocked(ch){
 if(typeof G==='undefined'||!G||!G.player||ch!==CH)return false;
 if(G.kind==='arena'||G.kind==='bg')return true;
 if(G.state==='done'||G.state==='ending'||G.cleared||CH.khLoot?.[0]?.boss&&G.khCredited?.[CH.khLoot[0].boss]&&!khEco.get('corpse').holds(G,CH.khLoot[0]))return false;
 return !!G.player.combat||!!G.boss?.combat&&!!G.boss?.alive||!!G.units?.some(e=>e.team===1&&e.alive&&e.combat&&!e.reset)
}
const mayEquip=(ch,it)=>!!it&&canUse(ch.cls,it)&&(!(it.setTier||it.legend||it.legacyWeave||it.khRare||it.khOrange||it.minLv)||ch.lv>=(it.minLv||it.lv||1));
// 英雄装备可替换普通同款，双戒指、双饰品不能借不同难度叠加同一特效。
function khSameGear(id,it){
 return !!id && !!it && (ITEM[id]?.baseId||id)===(it.baseId||it.id);
}
function khCanSlot(ch,it,slot){
 if(!mayEquip(ch,it)||!SLOTS.includes(slot)||khSlotBase(slot)!==khSlotBase(it.slot))return false;
 const s=khSlotBase(slot);
 // 核心橙装、通用橙装各占一个名额，双戒指、双饰品也一样（换下同一格的那件除外）。换上时替下旧的见 khOrangePlan
 if(khOrangeClash(ch,it,slot))return false;
 if(s==='ring'||s==='trinket')return !khSameGear(ch.eq?.[slot===s?s+'2':s],it);
 return true
}
// 玩家输出主修：一点绿字顶几分，顺序是暴击、急速、精通、全能、破甲。主属性一点算 1.5 分，装等不额外加分。
// 木桩逐项实测（单体六成、三目标四成，四档装备平均），重量用 kh-sim 分支的 sim/js/sw.js。电脑队友挑装备仍按下面的通用权重。
const KH_STAT_W={
  warrior1:[.52,.95,1.01,1.08,.9],  warrior2:[.74,1.08,1.17,1.08,1.03],  paladin2:[.42,.74,1,.99,.07],
  hunter0:[.25,.91,1.1,1.07,.94],  hunter1:[.4,.28,.85,1.07,.9],  hunter2:[.52,.18,.96,.93,.69],
  rogue0:[.37,.6,1.17,1.03,.85],  rogue1:[.48,.32,.96,1.01,.26],  rogue2:[.38,.8,1.12,1.07,.87],
  priest2:[.49,.2,1.09,.95,0],  mage0:[1.04,.55,1.15,1,0],  mage1:[.31,.85,1.04,1.02,0],
  mage2:[.5,1.15,1.16,1.01,0],
  warlock0:[.6,1.2,1,.95,0],  warlock1:[.64,1.15,1.2,1.02,0]
};
function itemScore(it,ch){
 if(!it)return -1; if(!it.khRolledGreen)it=khGearView(ITEM[it.id]||it,ch);
 const own=ch?.tal&&KH_STAT_W[ch.cls+khSpec(ch)?.ti];
 if(own){
  const a=it.green||{},[crit,haste,mastery,vers,pen]=own;
  return (it.pow||0)*1.5+(it.sta||0)*.74+Math.min(it.arm||0,it.il*4)*.009+(it.legend&&KH_LEGEND_ON?it.il*.29:0)
   +(a.crit||0)*crit+(a.haste||0)*haste+(a.mastery||0)*mastery+(a.vers||0)*vers+(a.pen||0)*pen
   +((a.dodge||0)+(a.parry||0)+(a.block||0))*.14+(a.leech||0)*.15+(a.mana||0)*.1
 }
 const role=ch?.tal?roleOfChar(ch):ch?.role||CLS[ch?.cls]?.role||'dps', tank=role==='tank',heal=role==='heal';
 const a=it.green||{};
 const value=(a.crit||0)*.48+(a.haste||0)*.49+(a.mastery||0)*.49+(a.vers||0)*.51
  +((a.dodge||0)+(a.parry||0)+(a.block||0))*(tank?.57:.14)+(a.mana||0)*(heal?.56:.12)
  +(a.leech||0)*.33+(a.pen||0)*(heal?.06:.47);
 return (it.pow||0)*1.5+(it.sta||0)*(tank?1.23:.74)+Math.min(it.arm||0,it.il*4)*(tank?.029:.009)+value+it.il*.19+(it.legend&&KH_LEGEND_ON?it.il*.29:0)
}
function khEquipSlot(ch,it){
 if(typeof it==='string')it=ITEM[it];if(!it)return '';
 const s=khSlotBase(it.slot);
 if(s!=='ring'&&s!=='trinket')return s;
 const alt=s+'2',a=ch.eq?.[s],b=ch.eq?.[alt];
 if(khSameGear(a,it))return s;
 if(khSameGear(b,it))return alt;
 // 同类橙装已经穿在其中一格，就直接换那一格
 if(it.khOrange){const at=khOrangeClash(ch,it,'');if(at===s||at===alt)return at}
 if(!a)return s;if(!b)return alt;
 return itemScore(khWornItem(ch,s),ch)<=itemScore(khWornItem(ch,alt),ch)?s:alt
}
const khProtectedPiece=(ch,it)=>!!it&&(it.q===4||it.setTier||it.khRare||it.effect||it.legend||typeof khFitProtected==='function'&&khFitProtected(ch,it.id));
// 收进换装方案只保护实物不被卖掉。换上新装备时原件退回背包，方案仍可还原。
const khSingleUp=(ch,id,bi)=>{
 const it=bi==null?ITEM[id]:khBagItem(ch,bi);if(!mayEquip(ch,it))return false;
 const slot=khEquipSlot(ch,it),old=khWornItem(ch,slot),same=it.khOrange&&khOrangeWorn(ch,it.khOrange.common);
 // 已经穿着同类橙装：只有身上那件对不上主修、这件对得上，才算提升
 if(same)return same.id!==id&&khOrangeFits(ch,it)&&!khOrangeFits(ch,same)&&!!khOrangePlan(ch,id,slot);
 if(!khCanSlot(ch,it,slot)||ch.khGear?.eq?.[slot]?.pending)return false;
 if(old?.id===id)return bi!=null&&itemScore(it,ch)>itemScore(old,ch)+.001;
 if(!old)return true;
 if(old.setTier&&khSetLoss(ch,it))return false;
 if(old.q===4||old.khRare||old.effect&&!khSealed(old))return false;
 if(old.setTier&&(!it.setTier||old.il>=it.il))return false;
 return itemScore(it,ch)>itemScore(old,ch)+.001
};
const isUp=(ch,id,bi)=>khSingleUp(ch,id,bi)||khSetUp(ch,id);
const isJunk=(ch,id,bi)=>{
 if(bi!=null&&ch.khGear?.bag?.[bi]?.pending)return false;
 const it=bi==null?ITEM[id]:khBagItem(ch,bi);if(!it||it.q>=3||khProtectedPiece(ch,it))return false;
 if(!mayEquip(ch,it))return !canUse(ch.cls,it);
 const old=khWornItem(ch,khEquipSlot(ch,it));
 if(!old||old.id===id&&it.q>=2)return false;
 return itemScore(it,ch)<=itemScore(old,ch)+.001&&it.il<=old.il
};
const hasItem=(ch,id)=>ch.bag.includes(id)||SLOTS.some(s=>ch.eq[s]===id);
function addItem2(ch,id,info){
 if(!ITEM[id])return false;
 if(ch.bag.length>=khBagCap(ch)){
  if(info?.hold||ITEM[id].q>=3)return 'full';
  ch.gold+=ITEM[id].price;return 'sold'
 }
 const d=khGearEnsure(ch),piece=khGearCreate(ch,id,info);
 if(!piece)return false;
 ch.bag.push(id);d.bag.push(piece);
 if(typeof khRemember==='function')khRemember(ch,id,info);
 return 'bag'
}
function equip(ch,bi,slot){
 if(khGearLocked(ch)||!Number.isInteger(bi)||bi<0)return false;
 const id=ch.bag[bi],it=ITEM[id];
 if(!mayEquip(ch,it))return false;
 slot=slot||khEquipSlot(ch,it);
 if(khOrangeClash(ch,it,slot))return !!khOrangeWear(ch,id,slot,bi);
 return khGearSwap(ch,bi,slot)
}
function khUnequip(ch,slot){
 if(khGearLocked(ch)||!SLOTS.includes(slot)||!ITEM[ch.eq[slot]]||ch.bag.length>=khBagCap(ch))return false;
 const d=khGearEnsure(ch);if(d.eq[slot].pending)return false;
 d.bag.push(d.eq[slot]);delete d.eq[slot];
 ch.bag.push(ch.eq[slot]);delete ch.eq[slot];return true
}
function equipBest(ch){
 if(khGearLocked(ch))return 0;
 let count=0;
 // 整套先试换，六个部位全部可用才落回原角色。未凑齐时仍按单件规则防止拆套。
 const set=khFullSetUpgrade(ch,3)||khFullSetUpgrade(ch,2);
 if(set){
  const next=khGearDraft(ch);
  for(const id of set)if(!equip(next,next.bag.indexOf(id)))return 0;
  khGearAdopt(ch,next);count=set.length;
 }
 for(let pass=0;pass<SLOTS.length;pass++){
  let best=-1,score=-1;
  for(let j=0;j<ch.bag.length;j++){
   const id=ch.bag[j];if(ch.khGear?.bag?.[j]?.pending||!khSingleUp(ch,id,j))continue;
   const s=itemScore(khBagItem(ch,j),ch);if(s>score){score=s;best=j}
  }
  if(best<0||!equip(ch,best))break;
  count++
 }
 return count
}
function sellAt(ch,bi,confirmed=false){
 const it=ITEM[ch.bag[bi]];
 if(!it||bi<0||!Number.isInteger(bi)||khSealed(it)||it.khOrange||(it.q===4&&!confirmed)||typeof khFitProtected==='function'&&khFitProtected(ch,it.id)&&!khFitSpares(ch,it.id,bi))return 0;
 if(!khGearRemoveAt(ch,bi))return 0;
 ch.gold+=it.price;return it.price
}
// 腾一格：只卖最便宜的那件杂物，返回卖了多少。没有可卖的返回 0，背包不动
function sellOneJunk(ch){
 let at=-1;
 ch.bag.forEach((id,i)=>{if(isJunk(ch,id,i)&&(at<0||ITEM[id].price<ITEM[ch.bag[at]].price))at=i});
 return at<0?0:sellAt(ch,at)
}
function sellJunk(ch){let g=0,n=0;for(let i=ch.bag.length-1;i>=0;i--)if(isJunk(ch,ch.bag[i],i)){const price=sellAt(ch,i);if(price){g+=price;n++}}return {g,n}}
function buyPot(ch, n) { n = Math.min(n, POT_MAX - ch.pot, Math.floor(ch.gold / POT_PRICE)); if (n <= 0) return 0; ch.pot += n; ch.gold -= n * POT_PRICE; return n }
/* —— 天赋 —— */
const talLeft = ch => talPoints(ch.lv) - talSpent(ch);
const talNeed = t => TAL_NEED[t.row || 0];      // 这一系要先投几点才能点它（3 / 5 / 10 / 15 / 20，表在 13_talents.js）
function talCan(ch, id) { const t = TAL[id]; if (!t || t.cls !== ch.cls || talLeft(ch) <= 0 || (ch.tal[id] || 0) >= t.max) return false; if (talRuleLock(ch, t)) return false; if (t.enh && khEnhSpent(ch, t.tree) >= KH_ENH_MAX) return false; return talSpent(ch, t.tree) >= talNeed(t) }
/* 术士第六层的三项强化共用 8 点上限 */
function khEnhSpent(ch, tree) { let n = 0; for (const id in ch.tal) if (TAL[id]?.enh && TAL[id].cls === ch.cls && TAL[id].tree === tree) n += ch.tal[id]; return n }
/* 一系点满、另外两系最多两层：第三层（row 2）起只能点一系 */
const TAL_DEEP = 2;
function talDeepTree(ch) { const sum = TREE[ch.cls].map(() => 0); for (const id in ch.tal) { const t = TAL[id]; if (t && t.cls === ch.cls && ch.tal[id] > 0 && (t.row || 0) >= TAL_DEEP) sum[t.tree] += ch.tal[id] } const best = sum.indexOf(Math.max(...sum)); return sum[best] > 0 ? best : -1 }
function talRuleLock(ch, t) { if ((t.row || 0) < TAL_DEEP) return false; const d = talDeepTree(ch); return d >= 0 && d !== t.tree }
/* 老存档：点了两系深层的，留主系（手选过就留手选的，否则留投得最多的），其余系第三层以上退点 */
function talRuleFix(ch) {
  const sum = TREE[ch.cls].map(() => 0); for (const id in ch.tal) { const t = TAL[id]; if (t && t.cls === ch.cls && (t.row || 0) >= TAL_DEEP) sum[t.tree] += ch.tal[id] }
  const deep = sum.map((_, j) => j).filter(j => sum[j] > 0); if (deep.length < 2) return 0;
  const keep = deep.includes(ch.khMain) ? ch.khMain : deep.sort((a, b) => talSpent(ch, b) - talSpent(ch, a))[0];
  let back = 0; for (const id of Object.keys(ch.tal)) { const t = TAL[id]; if (t && t.cls === ch.cls && t.tree !== keep && (t.row || 0) >= TAL_DEEP) { back += ch.tal[id]; delete ch.tal[id] } }
  if (ch.khMain !== undefined && talSpent(ch, ch.khMain) < 5) delete ch.khMain;
  ch.talBack = (ch.talBack || 0) + back; return back;
}
/* ch.bar 始终是当前方案，另一套只保存按键位置与手动换下的标记。两套共用等级、天赋和技能冷却。 */
function skillBarCopy(ch) {
  const b = { bar: ch.bar.slice(), lvOff: Object.assign({}, ch.lvOff), tkOff: ch.tkOff || 0 };
  if (ch.cls === 'paladin') b.retSlots = ch.retSlots?.slice() || null;
  if (ch.cls === 'warrior' || ch.tearSlot !== undefined) b.tearSlot = ch.tearSlot ?? null;
  return b;
}
function eachSkillBar(ch, fn) {
  fn(ch);
  if (ch.otherBar) {
    const other = Object.assign({ cls: ch.cls, lv: ch.lv, tal: ch.tal, khMain: ch.khMain }, ch.otherBar);
    fn(other); ch.otherBar = skillBarCopy(other);
  }
}
function selectSkillBar(ch, idx) {
  if ((idx !== 0 && idx !== 1) || idx === (ch.barSet || 0)) return false;
  const old = skillBarCopy(ch);
  if (ch.otherBar) Object.assign(ch, ch.otherBar);
  ch.otherBar = old; ch.barSet = idx; return true;
}
// 主修达到五点即学会。旧档两套栏分别判断，只换原样的默认排列，手动换回圣疗、圣佑后不再覆盖。
const KH_RET_SKILLS = ['pl_blade', 'pl_storm'];
function khRetBar(c,active) {
  if (!active) {
    if (c.bar.some(id => KH_RET_SKILLS.includes(id))) {
      c.retSlots = KH_RET_SKILLS.map(id => c.bar.indexOf(id));
      repairSkillBar(c);
    }
    return;
  }
  // 各自记住换系前的位置，-1 表示该招原先未装备。两招可以独立换下或换位。
  if (c.retSlots) {
    KH_RET_SKILLS.forEach((id,i) => {
      const slot = c.retSlots[i];
      if (slot >= 0 && !c.bar.includes(id)) c.bar[slot] = id;
    });
    return;
  }
  if (c.tkOff) return;
  const old = CLS.paladin.sk.concat(c.tal.l3b ? 'pl_ray' : '');
  if (c.tal.l34) old[4] = 'pl_judge';
  if (old.every((id,i) => c.bar[i] === id)) {
    c.bar[1] = 'pl_blade'; c.bar[5] = 'pl_storm';
  }
}
// 每栏独立。空标记只匹配旧默认栏，-1 为手动卸下，非负数记录换系前的位置。
function khWarBar(c,active) {
  const i=c.bar.indexOf('w_tear');
  if (!active) {
    if (i < 0) return;
    c.tearSlot=i;
    c.bar[i]=c.bar.includes('w_quake')?'':'w_quake';
    if (!c.bar[i]) repairSkillBar(c);
    return;
  }
  if (i >= 0 || c.tearSlot === -1) return;
  if (Number.isInteger(c.tearSlot) && c.tearSlot >= 0 && c.tearSlot < SK_SLOTS) {
    c.bar[c.tearSlot]='w_tear';
    return;
  }
  if (c.tkOff || c.lvOff?.w_rend) return;
  const old=['w_slash','w_charge','w_bash','w_rend','w_quake',c.tal.w2b?'w_army':'w_wall',c.tal.w24?'w_cleave':''];
  if (old.every((id,j)=>c.bar[j]===id)) c.bar[4]='w_tear';
}
// 与流派页共用一份关键技能清单。只有已点出的招牌才计入。
function khMainSkills(ch, main) {
  if (!main) return [];
  const ids = main.d.skills.slice(), cap = TREE[ch.cls][main.ti].t.find(t => t.row === 5);
  // 队友的临时加点表没有玩家的 barSet，沿用原有圣疗、圣佑配置。
  if (ch.cls === 'paladin' && main.ti === 2 && ch.barSet !== undefined) ids.push(...KH_RET_SKILLS);
  if (ch.cls === 'warrior' && main.ti > 0 && ch.barSet !== undefined) {
    ids.push('w_rend');
    if (main.ti === 1) ids.push('w_tear');
  }
  const extra = cap && (cap.learn || cap.on || (cap.id === 'w3b' && 'w_rage'));
  if (extra && SK[extra] && ch.tal[cap.id] && !ids.includes(extra)) ids.push(extra);
  return ids;
}
// 在副本和日常两套方案中独立计算。只拟定缺招的补位，不重排其他格子。
function khMainBarPlan(ch, main = khSpec(ch), auto = false) {
  if (!main || !ch.bar || ch.cls === 'warlock') return [];
  const {cls} = ch, ids = khMainSkills(ch, main), known = knownSkills(ch);
  const role = roleOfChar(ch);
  if (auto && role === 'heal' && cls === 'priest') ids.push('p_purify');
  const keep = new Set([...ids, ...TAL_CORE[cls], INTR_SK[cls]]);
  if (ids.includes('pl_blade')) { keep.delete('pl_light'); keep.add('pl_ground') }
  if (ch.tal.w28) keep.add('w_charge');
  if (main.d.id==='m_ice' && ch.tal.m22) keep.add('m_ring');
  if (role === 'tank') keep.add(TANK_TAUNT[cls]);
  if (role === 'heal') { keep.add('p_purify'); keep.add('p_prayer'); keep.add('pl_dawn') }
  const bar = ch.bar.slice(), plan = [], learn = id => TAL_LEARN[cls + ':' + id];
  for (const id of ids) {
    if (bar.includes(id) || SK[id].lv > ch.lv || !known.includes(id)) continue;
    const spare = x => !keep.has(x) && learn(x)?.tree !== main.ti;
    let slot = id === 'pl_blade' ? bar.indexOf('pl_light') : id === 'pl_storm' ? bar.indexOf('pl_ward') :
      id === 'w_tear' ? bar.indexOf('w_quake') : id === 'w_rend' ? bar.indexOf('w_taunt') : -1;
    if (slot < 0) slot = bar.indexOf('');
    // 优先收回被副系顶替的原位，再考虑副系、技能指定的替换位和其他可用格。
    if (slot < 0) slot = bar.findIndex(x => spare(x) && learn(x)?.rep === id);
    if (slot < 0) slot = bar.findLastIndex(x => spare(x) && learn(x));
    if (slot < 0) slot = bar.findIndex(x => spare(x) && x === learn(id)?.rep);
    if (slot < 0 && id==='m_ice' && main.ti===1 && spare('m_meteor')) slot=bar.indexOf('m_meteor');
    if (slot < 0) slot = bar.findLastIndex(spare);
    if (slot < 0) continue;
    bar[slot] = id; plan.push({slot,id});
  }
  return plan;
}
// 首次手调或切换方案都会生成 otherBar。已经分栏时保留两套配置，玩家可以主动补回。
function khMainBarRefresh(ch) {
  if (!ch.bar) return;
  if (ch.cls === 'warlock') return eachSkillBar(ch, khWlBar);
  if (ch.cls === 'warrior' && ch.barSet !== undefined) {
    const arms = khSpec(ch)?.ti === 1;
    eachSkillBar(ch,c=>{
      // 浅层主修切换时两套栏都先按职责补回裂锋，遵守玩家的手动卸下标记。
      if (ch.otherBar) lvLearn(c);
      khWarBar(c,arms);
    });
  }
  if (ch.cls === 'paladin' && ch.barSet !== undefined) {
    const ret = khSpec(ch)?.ti === 2;
    eachSkillBar(ch, c => khRetBar(c,ret));
    if (ret) return;
  }
  if (ch.otherBar) return;
  tankTaunt(ch); lvLearn(ch);
  for (const {slot,id} of khMainBarPlan(ch,khSpec(ch),true)) ch.bar[slot] = id;
}
function talAdd(ch, id) {
  if (!talCan(ch, id)) return false;
  if (ch.cls === 'warlock') { ch.tal[id] = (ch.tal[id] || 0) + 1; eachSkillBar(ch, khWlBar); return true }      // 两系各一套技能，原位对换
  const before = khSpec(ch)?.ti, t = TAL[id];
  ch.tal[id] = (ch.tal[id] || 0) + 1;
  const main = khSpec(ch), keep = t.learn && khMainSkills(ch, main);
  eachSkillBar(ch, c => {
    if (ch.cls === 'warrior' && before === 1 && main?.ti !== 1) khWarBar(c,false);
    // 点出另一系的深层技能可能同时切走惩戒。先撤下失效技能，避免圣盾、普照占用原本留给圣佑的格子。
    if (ch.cls === 'paladin' && before === 2 && main?.ti !== 2) khRetBar(c,false);
    if (t.learn && c.bar.indexOf(t.learn) < 0) {
      // 先填空格。输出和治疗仍优先换下挑衅，坦克保留挑衅。
      const empty = c.bar.indexOf(''); let i = c.bar.indexOf(t.rep);
      if (empty >= 0 && !(i >= 0 && t.rep === TANK_TAUNT[c.cls] && !tankKeeps(c, t.rep))) i = empty;
      // 治疗牧师优先留净化，七格满时将副系技能留在「没带上」。玩家可自行替换。
      else if (c.bar.length === SK_SLOTS && t.rep === 'p_purify' && i >= 0 && roleOfChar(c) === 'heal') i = -1;
      else if (i >= 0 && tankKeeps(c, t.rep)) i = tankSlot(c);
      else if (i < 0) i = talRepSlot(c, t);
      if (i >= 0 && !keep.includes(c.bar[i])) c.bar[i] = t.learn;
    }
    lvLearn(c); tankTaunt(c);
  });
  if (main?.ti !== before || t.learn || t.row === 5) khMainBarRefresh(ch);
  return true;
}
/* 职业基础技能 + 等级技能 + 天赋技能（不含固定增益） */
function knownSkills(ch) {
  if (ch.cls === 'warlock') return khWlKnown(ch);
  const a = CLS[ch.cls].sk.concat(lvSkills(ch));
  if (ch.cls === 'warrior' && khSpec(ch)?.ti === 1) a.push('w_tear');
  if (ch.cls === 'paladin' && khSpec(ch)?.ti === 2) a.push(...KH_RET_SKILLS);
  for (const id in ch.tal) if (ch.tal[id] > 0 && TAL[id] && TAL[id].cls === ch.cls && TAL[id].learn) a.push(TAL[id].learn);
  return a;
}
function barSwap(ch, slot, id) {
  if (!Number.isInteger(slot) || slot < 0 || slot >= SK_SLOTS || !SK[id] || SK[id].lv > ch.lv || !knownSkills(ch).includes(id)) return false;
  if (!ch.otherBar) ch.otherBar = skillBarCopy(ch);
  lvMark(ch, slot, id); tkMark(ch, slot, id);
  const out=ch.bar[slot], j = ch.bar.indexOf(id); if (j >= 0) ch.bar[j] = out; ch.bar[slot] = id;
  if (ch.cls === 'warrior') {
    if (id==='w_tear' || out==='w_tear') ch.tearSlot=ch.bar.indexOf('w_tear');
    else if (ch.tearSlot >= 0 && (ch.tearSlot === slot || ch.tearSlot === j)) ch.tearSlot=-1;
  }
  if (ch.cls === 'paladin') {
    if (khSpec(ch)?.ti === 2) ch.retSlots = KH_RET_SKILLS.map(key => ch.bar.indexOf(key));
    // 离开惩戒期间手动改过的位置，切回时也保留新的安排。
    else if (ch.retSlots) ch.retSlots = ch.retSlots.map(i => i === slot || i === j ? -1 : i);
  }
  return true;
}
function repairSkillBar(c) {
  if (c.cls === 'warlock') return void khWlBar(c);
  // 老存档原六格顺序不变，第七格留给玩家自己配。洗点后只补回空缺的基础技能。
  const before = Array.isArray(c.bar) ? c.bar : [], k = knownSkills(c), bar = Array(SK_SLOTS).fill('');
  for (let i = 0; i < bar.length; i++) if (k.includes(before[i]) && !bar.includes(before[i])) bar[i] = before[i];
  for (const id of CLS[c.cls].sk) {
    if (bar.includes(id) || c.tkOff && id === TANK_TAUNT[c.cls] || bar.filter(Boolean).length >= CLS[c.cls].sk.length) continue;
    const i = bar.indexOf(''); if (i >= 0) bar[i] = id;
  }
  c.bar = bar; lvLearn(c);
}
function talFix(ch) {
  if (ch.tv !== TAL_VER) { ch.tal = {}; ch.bar = []; ch.tv = TAL_VER; delete ch.tkOff; delete ch.otherBar }
  const back = talRuleFix(ch);
  if (!ch.otherBar || !Array.isArray(ch.otherBar.bar)) delete ch.otherBar;
  ch.barSet = ch.barSet === 1 && ch.otherBar ? 1 : 0;
  eachSkillBar(ch, repairSkillBar);
  if (ch.cls === 'warrior' && khSpec(ch)?.ti === 1) eachSkillBar(ch,c=>khWarBar(c,true));
  if (ch.cls === 'paladin' && khSpec(ch)?.ti === 2) eachSkillBar(ch, c => khRetBar(c,true));
  if (back) eachSkillBar(ch, c => { for (const id of CLS[c.cls].sk) { const i = c.bar.indexOf(''); if (i < 0) break; if (!c.bar.includes(id) && SK[id].lv <= c.lv) c.bar[i] = id } });      /* 退掉副系深层技能留下的空格，用没带上的基础技补上 */
  // 仅修正旧版冰系自动生成的原序单栏。曾分栏、换位或其他组合一律不猜。
  if (!ch.otherBar && ch.cls === 'mage' && khSpec(ch)?.ti === 1) {
    const [bolt,second,ring,blink,counter,meteor,freeze] = ch.bar;
    if (bolt==='m_bolt' && second==='m_ice' && ring==='m_abyss' && blink==='m_blink' &&
        counter==='m_counter' && meteor==='m_meteor' && freeze==='m_freeze' && ch.tal.m22) {
      ch.bar[2]='m_ring';ch.bar[5]='m_abyss';
    }
    if (bolt === 'm_bolt' && (second === 'm_chain' || second === 'm_pyro') &&
        (ring === 'm_ring' || ring === 'm_abyss') && blink === 'm_blink' &&
        counter === 'm_counter' && meteor === 'm_meteor' && freeze === 'm_freeze') ch.bar[1] = 'm_ice';
  }
  return ch;
}
const respecCost = ch => 10 * ch.lv;
function talReset(ch) {
  if (!talSpent(ch) || ch.gold < respecCost(ch)) return false;
  ch.gold -= respecCost(ch); delete ch.khMain; ch.tal = {};
  eachSkillBar(ch, c => { delete c.tkOff; delete c.retSlots; delete c.tearSlot; if (c.cls !== 'warlock') c.bar = c.bar.map(id => CLS[c.cls].sk.includes(id) ? id : ''); repairSkillBar(c) });
  return true;
}
/* 天赋和两套技能栏合在一起拷一份、放回去。一键点满、撤回、换装方案都用这一份。 */
const KH_TAL_KEYS = ['tal', 'khMain', 'bar', 'lvOff', 'tkOff', 'retSlots', 'tearSlot', 'barSet', 'otherBar'];
const khTalCopy = ch => JSON.parse(JSON.stringify(Object.fromEntries(KH_TAL_KEYS.map(k => [k, ch[k]]))));
function khTalPut(ch, kit) { for (const k of KH_TAL_KEYS) { if (kit[k] === undefined) delete ch[k]; else ch[k] = kit[k] } }
// 试算用的替身，只带加点和技能栏要看的几样，钱够洗一次
const khTalDraft = ch => ({ cls: ch.cls, lv: ch.lv, gold: respecCost(ch), ...khTalCopy(ch) });
// 主修那一系点满，另两系点到第二层，次序和队友的推荐加点一样，点数用完为止。主修技能补进两套技能栏
function khTalTop(ch, ti) {
  for (const b of botTrees(ch.cls, ti)) for (const t of TREE[ch.cls][b].t) while (talAdd(ch, t.id));
  if (!khMainSet(ch, ti)) return false;
  khMainBarRefresh(ch);
  eachSkillBar(ch, c => { for (const { slot, id } of khMainBarPlan(c, khSpec(c), true)) c.bar[slot] = id });
  return true;
}
// 点满 ti 系会变成什么样，只算不改。接着往下点就够的不用洗点，cost 是 0；点数还不够当主修时返回空
function khTalPlan(ch, ti) {
  if (!TREE[ch.cls]?.[ti]) return null;
  const keep = khTalDraft(ch), wash = khTalDraft(ch), cost = talSpent(ch) ? respecCost(ch) : 0;
  if (cost) talReset(wash);
  if (!khTalTop(wash, ti)) return null;
  return khTalTop(keep, ti) && talSpent(keep, ti) >= talSpent(wash, ti) ? { kit: khTalCopy(keep), cost: 0 } : { kit: khTalCopy(wash), cost };
}
// 减一点，只给刚点满、还没离开天赋页的时候用。后面几层会因此不够点数的不让减
function talDrop(ch, id) {
  const t = TAL[id], tal = { ...ch.tal }, sum = [0, 0, 0];
  if (!t || t.cls !== ch.cls || !tal[id]) return false;
  if (!--tal[id]) delete tal[id];
  for (const x of Object.keys(tal).map(k => TAL[k]).sort((a, b) => talNeed(a) - talNeed(b))) { if (sum[x.tree] < talNeed(x)) return false; sum[x.tree] += tal[x.id] }
  if (sum[khSpec(ch)?.ti ?? 0] < 5) return false;
  ch.tal = tal; eachSkillBar(ch, repairSkillBar);
  return true;
}
/* —— 任务 —— */
const QBY = {}; for (const Q of QUEST) QBY[Q.id] = Q;
const qNeed = Q => Q.obj.n || 1;
function qState(ch, Q) { if (ch.qd[Q.id]) return 'done'; const s = ch.q[Q.id]; if (s) return s.n >= qNeed(Q) ? 'ready' : 'on'; if ((Q.pre && !ch.qd[Q.pre]) || ch.lv < Q.lv) return 'locked'; return 'avail' }
function qAt(ch, npc) { const out = []; for (const Q of QUEST) if (Q.npc === npc) { const st = qState(ch, Q); if (st === 'avail' || st === 'on' || st === 'ready') out.push({ Q, st }) } const w = { ready: 0, avail: 1, on: 2 }; out.sort((a, b) => w[a.st] - w[b.st]); return out }
function qAccept(ch, id) { const Q = QBY[id]; if (qState(ch, Q) !== 'avail') return false; ch.q[id] = { n: Q.obj.k === 'talk' ? 1 : 0, got: [] }; return true }
function qRewardItem(ch, Q) { const r = Q.rew; return r.q5 ? 'b_q5_' + CLS[ch.cls].wt : r.bw ? r.bw + CLS[ch.cls].wt : r.trk ? r.trk : r.slot ? greenFor(ch.cls, r.slot, r.t) : '' }
// 每个任务按推荐等级确定奖励，交付时升过级也不会变。旧档已接任务仍兑现原奖励。
function khQuestXp(ch, q) {
  const xp = q.rew.xp || 0;
  if (q.lv < 10 || ch.q[q.id]?.oldReward) return xp;
  const share = ({talk:.10, boss:.4, elite:.30, reach:.20, relic:.20})[q.obj.k] || .19;
  return Math.min(xp, Math.round(xpNeed(q.lv) * share / 50) * 50);
}
function qTurnIn(ch, id) {
  const Q = QBY[id]; if (qState(ch, Q) !== 'ready') return null; const xp = khQuestXp(ch, Q); delete ch.q[id]; ch.qd[id] = 1; const r = Q.rew, it = qRewardItem(ch, Q), out = { xp: 0, up: 0, gold: r.gold || 0, item: it, pot: r.pot || 0, worn: 0 };
  ch.gold += out.gold; if (r.pot) ch.pot = Math.min(POT_MAX, ch.pot + r.pot);
  if(it){
    // 任务奖只给一次，不能当废品折价。满包先卖一件杂物腾位，没有可卖的就进待领取。
    const source='任务 · '+Q.n;
    if(ch.bag.length>=khBagCap(ch))out.sold=sellOneJunk(ch);
    const got=addItem2(ch,it,{source,hold:true});
    // 交任务没有主动点换装，沿用原来的方案保护，也不单穿需要成套替换的部件。
    if(got==='bag'&&khSingleUp(ch,it,ch.bag.lastIndexOf(it))&&!khFitProtected(ch,ch.eq[khEquipSlot(ch,it)])&&equip(ch,ch.bag.lastIndexOf(it)))out.worn=1;
    else if(got==='full'){khStashPut(ch,{id:it});khRemember(ch,it,{source});out.held=1}
  }
  const g = gainXp(ch, xp); out.xp = g.v; out.up = g.up; return out;
}
function qBump(ch, id, n) { const s = ch.q[id], Q = QBY[id]; if (!s || s.n >= qNeed(Q)) return null; s.n = Math.min(qNeed(Q), s.n + (n || 1)); return { Q, n: s.n, need: qNeed(Q), done: s.n >= qNeed(Q) } }
function qOnKill(ch, mob) {
  const out = [];
  for (const id in ch.q) { const o = QBY[id].obj; let r = null;
    if (o.k === 'kill' && o.mobs.indexOf(mob) >= 0) r = qBump(ch, id);
    else if (o.k === 'collect' && o.mobs.indexOf(mob) >= 0 && MRND() < o.p) r = qBump(ch, id);
    else if ((o.k === 'elite' || o.k === 'boss') && o.mob === mob) r = qBump(ch, id);
    if (r) out.push(r) }
  return out;
}
/* 任务要去的地方：正在做的指向目标，做完了指回营地 */
function qWhere(ch, Q) {
  const Z = ZONES[qZone(Q)], st = qState(ch, Q), camp = Z.camp[ch.fac]; if (st === 'ready' || st === 'avail') { const n = NPC[ch.fac].find(p => p.id === Q.npc); return [camp[0] + n.dx, camp[1] + n.dy] }      // 按任务所在的那张图找
  const at = Q.obj.at; if (at === 'gate' && Z.gate) return Z.gate; if (Z.spots && Z.spots[at]) return Z.spots[at]; const e = Z.elites.find(e => e.mob === at); if (e) return [e.x, e.y];
  let best = null, bd = 1e9; for (const A of Z.areas) if (A.id === at || A.id.indexOf(at) === 0) { const d = len2(A.x - camp[0], A.y - camp[1]); if (d < bd) { bd = d; best = A } }
  return best ? [best.x, best.y] : camp;
}
function qTrack(ch, zone) { const out = []; for (const id in ch.q) { const Q = QBY[id], s = ch.q[id], o = Q.obj, nd = qNeed(Q); if (zone && qZone(Q) !== zone) continue; out.push({ Q, done: s.n >= nd, txt: Q.n + (s.n >= nd ? '（回去交）' : o.k === 'kill' || o.k === 'collect' || o.k === 'relic' ? ' ' + s.n + '/' + nd : '') }) } return out }
/* —— 打死一只怪：经验、金币、掉落、任务 —— */
function lootGreen(ch, lv) {
  const s=SLOTS[Math.floor(MRND()*SLOTS.length)];
  return greenFor(ch.cls,s,tierOf(lv))
}
const ELITE_DROP = { greymane: 'b_greymane', hook: 'b_hook', shardmom: 'b_shardmom' };
// 各阶段的野外基础经验。保留角色升级门槛和已有进度，休息加成在实际结算时单独抵扣。
const khFieldRate = lv => lv < 9 ? .30 : lv < 10 ? .41 : lv < 20 ? .69 : lv < 30 ? .43 : .39;
const fieldKillXp = (e,lv) => Math.round(khFieldRate(lv)*mobXp(e.lv,lv)*(e.elite?4:1)*(e.sum?.3:1));
// 图鉴与结算共享来源标识。两只草原精英沿用原有击杀统计和掉落，不新增重复掉落池。
const khFieldSource={huier:'e_shukui',leisi:'e_mafu'};
const khFieldNames={e_shukui:'灰耳',e_mafu:'雷兕'};
function khFieldPrize(boss,cls){
  const ids={panmu:'g_trk_3',baisuo:'b_m9_',zhenyuan:'g_trk_4',baishou:'g_trk_5',wulie:'b_y8_',fengjun:'g_trk_6',e_shukui:'g_trk_7',e_heyu:'b_z9_',e_mafu:'g_trk_8'};
  const id=ids[boss];return id&&id.endsWith('_')?id+CLS[cls].wt:id
}
function onKill(ch, e, inDg, scene) {
  // 只有正式场景的归属方传 scene。模拟玩家、旧奖励和队友继续走原来的即时结算。
  const loot=khEco.get('loot'),drop=scene?loot.begin(ch,scene,e,inDg):null;
  if(drop===false)return null;
  if(!inDg&&e.elite&&!e.sum&&khFieldSource[e.mob])e={...e,mob:khFieldSource[e.mob]};
  const out = { xp: 0, up: 0, gold: 0, items: [], q: [] }; ch.kills++;
  if (!inDg && !e.quest) { const g = (e.sum?gainXp:gainKillXp)(ch, fieldKillXp(e,ch.lv)); out.xp = g.v; out.up = g.up; if(g.bonus)out.bonus=g.bonus }
  out.rawGold = Math.max(1, Math.round((1 + e.lv * .5) * (e.elite ? 6 : e.boss ? 10 : 1) * (e.sum ? .3 : 1) * (.7 + MRND() * .6)));
  out.gold=loot.killGold(out.rawGold,ch);
  if(drop){drop.mob=e.mob;drop.gold=out.gold}else ch.gold+=out.gold;
  if (!inDg && !e.sum) {
    const owned=id=>hasItem(ch,id)||drop&&(drop.items.includes(id)||ch.khCorpses?.rows?.some(r=>r.items.includes(id)));
    if (e.elite) { const b = ELITE_DROP[e.mob] || MOB[e.mob].drop; out.items.push(b && !owned(b) ? b : lootGreen(ch, e.lv)) }
    else if (MRND() < .11) out.items.push(lootGreen(ch, e.lv));
    const kills=e.elite?khRecordElite(ch,e.mob):undefined;
    if(drop){drop.items=out.items;drop.kills=kills||0;out.items=[]}
    else out.items=out.items.filter(id=>{
      const got=addItem2(ch,id,{boss:e.mob,kills,gearSource:'wild'});
      if(got==='sold')out.sold=(out.sold||0)+ITEM[id].price;
      return got==='bag'
    });
    if(e.elite){
      khExtraElite(ch,e,kills,out,MRND,drop);
      const extra=khFieldPrize(e.mob,ch.cls);
      if(extra&&ITEM[extra]&&!owned(extra)&&!ch.khStash?.some(x=>x.id===extra)&&MRND()<.15){
        if(drop)drop.items.push(extra);
        else{
          const r=addItem2(ch,extra,{boss:e.mob,kills,gearSource:'wild',hold:true});
          if(r==='bag')out.items.push(extra);
          if(r==='full'){khStashPut(ch,{id:extra,boss:e.mob,kills});khRemember(ch,extra,{boss:e.mob,kills})}
        }
      }
    }
  }
  out.q = qOnKill(ch, e.mob);
  if(drop)loot.leave(ch,scene,e,drop,out);
  return out;
}
/* —— 首领掉落逐件掷点。先决定物品和队友意向，玩家选择以后才投骰。 —— */
function khCanNeed(p,it) {
  // 低等级队也可能见到传说。能使用该武器的职业可先收藏，40 级才可穿戴。
  return it?.legend ? p.cls===it.setCls && canUse(p.cls,it) : mayEquip(p,it);
}
function rollLoot(ch,boss,party,random=MRND,heroic=false) {
  const due=khMountDue(ch,boss),{picks,ride}=khDrawLoot(boss,party,ch.cls,random,heroic,ch);
  ch.dg[boss]=(ch.dg[boss]||0)+1;
  const kills=ch.dg[boss];
  const shards=KH_SHARDS[boss]&&!raidWeek(ch,heroic).done.includes(boss)?KH_SHARDS[boss]:0;
  if(DROP_N[boss])raidMark(ch,boss,heroic);
  const profiles=party.map(u=>u.kind==='bot'?khBotProfile(ch,u.soc,u.name,u.cls,u.race,u.lv,heroEq(u)):null);
  const rows=picks.map(it=>{
    const rolls=party.map((p,i)=>{
      const me=p.kind==='pc',profile=profiles[i];
      const x={n:p.name,cls:p.cls,race:p.race,fac:p.fac,me:+me,choice:me?'':'pass',v:0,dice:[]};
      if(profile){
        x.khBot=p.soc??-1;x.khLv=profile.lv;x.guildRole=roleOf(p);x.khTi=khGuildSpecIndex(profile.p,x.guildRole,p);
        x.choice=khBotIntent(x,profile,it);
      }
      return x;
    });
    return {id:it.id,boss,kills,rolls,win:-1,won:false};
  });
  if(shards&&rows.length){ch.khShards=(ch.khShards||0)+shards;rows[0].shards=shards}
  if(ride&&rows.length){
    if(KH_MOUNTS[ride]?.team&&!due)rows[0].teamMount=khWingLot(ch,party,boss,kills);
    else if(khMountGrant(ch,ride,{boss,kills}))rows[0].mount=ride;
  }
  // 核心橙装：个人掉落，最后判定，不动前面的掷点顺序（gear/orange.js）
  const orange=typeof khOrangeRoll==='function'?khOrangeRoll(ch,boss,typeof G!=='undefined'&&!!G?.ks,random):null;
  if(orange?.id)rows.push(khOrangeRow(ch,orange.id,boss,kills));
  else if(orange?.shards&&rows.length)rows[0].shards=(rows[0].shards||0)+orange.shards;
  return rows;
}
function khDecideRoll(ch,r,choice,random=MRND) {
  const it = ITEM[r.id], me = r.rolls.find(x => x.me);
  if (!me || r.decided || !['need','greed','pass'].includes(choice) || (r.wing ? choice!=='pass'&&khMountOwned(ch,r.id) : choice==='need'&&!khCanNeed(ch,it))) return false;
  me.choice = choice;
  const toss = x => {
    // 注入固定序列的测试耗尽时仍能正常结束，实际游戏保留每次加掷。
    x.v=1+Math.floor((x.dice.length<128?random():Math.random())*100); x.dice.push(x.v)
  };
  for (const x of r.rolls) if (x.choice !== 'pass') toss(x);
  const rank = r.rolls.some(x=>x.choice==='need') ? 'need' : 'greed';
  let pool = r.rolls.filter(x=>x.choice===rank);
  while (pool.length>1) {
    const best = Math.max(...pool.map(x=>x.v));
    pool = pool.filter(x=>x.v===best);
    if (pool.length>1) pool.forEach(toss);
  }
  r.greed = rank==='greed'; r.win = pool.length ? r.rolls.indexOf(pool[0]) : -1;
  r.won = pool[0]===me; r.decided = true;
  return true;
}
/* —— 休息经验。进入游戏、从后台唤醒时结算，不调用升级、掉落或货币接口。 —— */
function idleCalc(ch, now) {
  if(!Number.isFinite(now)||!Number.isFinite(ch.last)||now<=ch.last)return null;
  // 远期误差纠正后再跳回旧时间，只算上次结算点以后的部分。
  let from=ch.last;
  if(now>=ch.khRestFence){
    from=Math.max(from,ch.khRestFence);delete ch.khRestFence;
  }
  const h=Math.min(KH_REST_MAX_H,(now-from)/3600e3);
  ch.last=now;
  if(ch.lv>=LV_CAP){delete ch.khRestXp;return null}
  const before=khRestLeft(ch),cap=khRestCap(ch);
  const total=Math.min(cap,before+Math.round(xpNeed(ch.lv)*h/KH_REST_HOURS_PER_LEVEL));
  if(total<=before)return null;
  ch.khRestXp=total;
  return {h,added:total-before,total,cap}
}
