/* ================= 角色：面板、经验、任务、掉落、掷点、挂机、存档 =================
   这一层不在战斗内核里：内核报「杀了什么」，这里算给多少经验、掉什么、任务走到哪。 */
const SAVE_KEY = 'kh_save_v2', BAG_MAX = 24, POT_MAX = 20, POT_PRICE = 8, CHAR_MAX = 4;
const DAY_XP = 12000;                 // 1–9 级每天打怪能拿的足额经验；超过以后只给一成（任务经验不算在里面）
const dayXp = lv => lv < 10 ? DAY_XP : (lv < 20 ? 100 : 100 + 2 * (lv - 20)) * (45 + 12 * lv);      // 10 级起：每天足额 = 100 只同级怪的经验（10 级 16,500，19 级 27,300）；20 级起每级多 2 只，正好是升一级要的量（20 级 28,500，29 级 46,374）
const IDLE_PER_H = 4, IDLE_MAX_H = 12;      // 离线挂机：每小时顶 4 只同级怪，最多攒 12 小时
let SAVE = { v: 1, chars: [], cur: -1, set: { snd: 1, low: 0 }, cid: '' }, CH = null, MRND = Math.random;
/* 升一级要的经验。1–9 级是原来那条二次曲线；10 级起改成平缓的：每级 = 同级怪 80 只起、每级多 2 只（原来那条到 19 级要 312 只，太陡） */
const xpNeed = L => Math.round((45 + 12 * L) * (L < 10 ? 3 + 2 * L + .75 * L * L : 80 + 2 * (L - 10)));
const mobXp = (m, L) => { const d = m - L; return Math.round((45 + 12 * m) * (d <= -5 ? .1 : d <= -3 ? .5 : d >= 3 ? 1.2 : 1)) };
const tierOf = lv => clamp(Math.floor((lv - 1) / 2), 0, TIER_MAX);      // 绿装的档：每两级一档，0–9
function dayKey(t) { const d = new Date(t); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate() }
function newChar(fac, race, cls, name) {
  const C = CLS[cls];
  return { id: Date.now().toString(36) + Math.floor(MRND() * 1e6).toString(36), fac, race, cls, name, lv: 1, xp: 0, gold: 0, pot: 0, eq: { weapon: 'w_' + C.wt, chest: 'w_' + C.at + '_chest', legs: 'w_' + C.at + '_legs', feet: 'w_' + C.at + '_feet' }, bag: [], tal: {}, bar: C.sk.slice(), tv: TAL_VER,
    q: {}, qd: {}, day: { k: 0, xp: 0 }, last: Date.now(), dg: {}, pity: 0, kills: 0, seen: {} };
}
/* 试玩角色：直接 10 级、一身绿装、天赋点没用，能马上进副本 */
function testChar(fac, race, cls) {
  const ch = newChar(fac, race, cls, '试玩' + clsN(cls, fac)); ch.lv = 10; ch.gold = 200; ch.pot = 10; ch.test = 1;
  for (const s of SLOTS) ch.eq[s] = s === 'trinket' ? 'g_trk_2' : greenFor(cls, s, 4);
  for (const Q of QUEST) if (Q.id !== 'q12' && (Q.zone || 'wastes') === 'wastes') ch.qd[Q.id] = 1;      /* 只算陨星荒原（1–10 级）的任务做完；以前写成「全部」，加了青岚泽以后 10–20 级的任务也被标成做完了 */
  ch.qfix = 1; return ch;
}
/* —— 面板：把等级、装备、天赋算成内核要的一张表 —— */
function talSpent(ch, tree) { let n = 0; for (const id in ch.tal) if (TAL[id] && TAL[id].cls === ch.cls && (tree === undefined || TAL[id].tree === tree)) n += ch.tal[id]; return n }
/* 哪一系点得最多，进副本就按那一系的位置；一点没点按职业默认 */
function roleOfChar(ch) { const C = CLS[ch.cls], trs = TREE[ch.cls]; let best = -1, bn = 0; trs.forEach((t, i) => { const n = talSpent(ch, i); if (n > bn) { bn = n; best = i } }); return best >= 0 && trs[best].role ? trs[best].role : C.role }
const ROLE_N = { tank: '坦克', heal: '治疗', dps: '输出' };
function charStats(ch) {
  const C = CLS[ch.cls]; let pw = 16 + 5 * ch.lv, sta = 30 + 5 * ch.lv, arm = C.arm0 * 100, crit = 5, il = 0, tier = 0;
  for (const s of SLOTS) { const it = ITEM[ch.eq[s]]; if (!it) continue; pw += it.pow; sta += it.sta; arm += it.arm; crit += it.crit; il += it.il; if (s === 'chest') tier = it.q >= 2 ? 5 : (it.tier || 0) }
  /* 外观档次：看头、胸、武器三件。两件蓝装以上 = 高阶；一件蓝装或胸甲是三档以上的绿装 = 精良；其余普通 */
  let blue = 0; for (const k of ['head', 'chest', 'weapon']) { const it = ITEM[ch.eq[k]]; if (it && it.q >= 2) blue++ }
  const lookT = blue >= 2 ? 2 : blue >= 1 || tier >= 3 ? 1 : 0, R = RACE[ch.race] || {};
  const o = { cls: ch.cls, name: ch.name, lv: ch.lv, race: ch.race, fac: ch.fac, mods: {}, flags: {}, thrK: 0, dmgK: 0, petK: 0, spdK: R.spd || 0, regenK: R.regen || 0, rageK: R.regen || 0, pot: ch.pot, gear: { tier, look: lookT, wq: ITEM[ch.eq.weapon] ? ITEM[ch.eq.weapon].q : 0, head: !!ch.eq.head, eq: { weapon: ch.eq.weapon, head: ch.eq.head, chest: ch.eq.chest, hands: ch.eq.hands, legs: ch.eq.legs, feet: ch.eq.feet } } };      // eq：身上看得见的六件，人物按这个一件件画（29b_wear.js）
  pw = pw * (1 + (R.pw || 0)); sta = sta * (1 + (R.sta || 0)); arm += R.arm || 0; crit += R.crit || 0;
  if (R.moveCd) for (const id of C.sk) if (MOVE_SK[id]) (o.mods[id] || (o.mods[id] = {})).cd = -SK[id].cd * R.moveCd;
  for (const id in ch.tal) {
    const t = TAL[id], n = ch.tal[id]; if (!t || !n) continue;
    if (t.stat === 'arm') arm += t.v * n * 100; else if (t.stat === 'crit') crit += t.v * n * 100; else if (t.stat) o[t.stat + 'K'] += t.v * n;
    if (t.flag) o.flags[t.flag] = (o.flags[t.flag] || 0) + n;      // 多点的 flag：值就是点了几点（0.6 的都是 1 点，照旧是 1）
    if (t.sk) { const m = o.mods[t.sk] || (o.mods[t.sk] = {}); for (const k of ['dmg', 'cd', 'cost', 'cast', 'dur']) if (t[k]) m[k] = (m[k] || 0) + t[k] * n; if (t.cdSet !== undefined) m.cdSet = t.cdSet }
  }
  o.role = roleOfChar(ch); o.dmgP = (1 + o.dmgK) * (o.role === 'dps' && C.role !== 'dps' ? OFF_DPS[ch.cls] || 1 : 1); o.healP = o.role === 'heal' && C.role !== 'heal' ? OFF_HEAL[ch.cls] || 1 : 1;
  if (o.role === 'dps' && C.role !== 'dps') o.dmgP *= offLvK(ch.cls, ch.lv);      /* 输出战士的补偿按等级打折（13_talents.js） */
  o.pet = ch.cls === 'hunter' && talSpent(ch, 1) > 0 ? 1 + o.petK : 0;
  pw = Math.round(pw); sta = Math.round(sta); o.power = pw; o.sta = sta; o.pow = pw / 100; o.hpMax = Math.round(C.hp * sta / 100); o.armor = Math.min(.6, arm / 100); o.crit = crit / 100; o.il = Math.round(il / SLOTS.length * 10) / 10;
  o.sk = ch.bar.map(id => SK[id].lv <= ch.lv ? id : ''); o.sk.push(C.buff && SK[C.buff].lv <= ch.lv ? C.buff : '');      // 第七个：职业的增益技能
  return o;
}
/* —— 经验 —— */
function gainXp(ch, v, src) {
  if (ch.lv >= LV_CAP || v <= 0) return { v: 0, up: 0, thin: 0 }; let thin = 0;
  if (src === 'kill') { const k = dayKey(Date.now()); if (ch.day.k !== k) ch.day = { k, xp: 0 }; const left = Math.max(0, dayXp(ch.lv) - ch.day.xp), full = Math.min(v, left); ch.day.xp += v; if (full < v) { thin = 1; v = full + Math.round((v - full) * .1) } }
  ch.xp += v; let up = 0; while (ch.lv < LV_CAP && ch.xp >= xpNeed(ch.lv)) { ch.xp -= xpNeed(ch.lv); ch.lv++; up++ }
  if (up) lvLearn(ch);      /* 升了级学到等级技能：输出位置的战士放上技能栏（13_talents.js） */
  if (ch.lv >= LV_CAP) ch.xp = 0; return { v, up, thin };
}
/* —— 背包、装备 —— */
const itemScore = it => it ? it.pow * 1.5 + it.sta + it.arm * 1.2 + it.crit * 2 + it.il * .01 : -1;
const isUp = (ch, id) => { const it = ITEM[id]; return canUse(ch.cls, it) && itemScore(it) > itemScore(ITEM[ch.eq[it.slot]]) + .001 };
const hasItem = (ch, id) => ch.bag.indexOf(id) >= 0 || SLOTS.some(s => ch.eq[s] === id);
function addItem2(ch, id) { if (ch.bag.length >= BAG_MAX) { ch.gold += ITEM[id].price; return 'sold' } ch.bag.push(id); return 'bag' }
function equip(ch, bi) { const id = ch.bag[bi], it = ITEM[id]; if (!it || !canUse(ch.cls, it)) return false; const old = ch.eq[it.slot]; ch.eq[it.slot] = id; if (old) ch.bag[bi] = old; else ch.bag.splice(bi, 1); return true }
function equipBest(ch) { let n = 0; for (let go = true; go;) { go = false; for (let i = 0; i < ch.bag.length; i++) if (isUp(ch, ch.bag[i])) { equip(ch, i); n++; go = true; break } } return n }
function sellAt(ch, bi) { const it = ITEM[ch.bag[bi]]; if (!it) return 0; ch.bag.splice(bi, 1); ch.gold += it.price; return it.price }
function sellJunk(ch) { let g = 0, n = 0; for (let i = ch.bag.length - 1; i >= 0; i--) if (!isUp(ch, ch.bag[i])) { g += sellAt(ch, i); n++ } return { g, n } }
function buyPot(ch, n) { n = Math.min(n, POT_MAX - ch.pot, Math.floor(ch.gold / POT_PRICE)); if (n <= 0) return 0; ch.pot += n; ch.gold -= n * POT_PRICE; return n }
/* —— 天赋 —— */
const talLeft = ch => talPoints(ch.lv) - talSpent(ch);
const talNeed = t => TAL_NEED[t.row || 0];      // 这一系要先投几点才能点它（3 / 5 / 10 / 15 / 20，表在 13_talents.js）
function talCan(ch, id) { const t = TAL[id]; if (!t || t.cls !== ch.cls || talLeft(ch) <= 0 || (ch.tal[id] || 0) >= t.max) return false; return talSpent(ch, t.tree) >= talNeed(t) }
function talAdd(ch, id) {
  if (!talCan(ch, id)) return false; ch.tal[id] = (ch.tal[id] || 0) + 1; const t = TAL[id];
  if (t.learn && ch.bar.indexOf(t.learn) < 0) { let i = ch.bar.indexOf(t.rep); if (i >= 0 && tankKeeps(ch, t.rep)) i = tankSlot(ch); else if (i < 0) i = talRepSlot(ch, t); if (i >= 0) ch.bar[i] = t.learn }      // 新学的技能先顶掉一个，技能页里可以自己换；坦克位置不顶挑衅（13_talents.js 的 tankSlot）
  lvLearn(ch);      /* 点成了输出位置：等级技能放上技能栏 */
  tankTaunt(ch);      /* 点成了坦克位置：被天赋技能顶掉的挑衅放回来（乙） */
  return true;
}
/* 现在会的主动技能：职业的六个 + 天赋学到的 */
function knownSkills(ch) { const a = CLS[ch.cls].sk.concat(lvSkills(ch)); for (const id in ch.tal) if (ch.tal[id] > 0 && TAL[id] && TAL[id].cls === ch.cls && TAL[id].learn) a.push(TAL[id].learn); return a }
function barSwap(ch, slot, id) { lvMark(ch, slot, id); tkMark(ch, slot, id); const j = ch.bar.indexOf(id); if (j >= 0) { ch.bar[j] = ch.bar[slot]; ch.bar[slot] = id } else ch.bar[slot] = id }
function talFix(ch) { if (ch.tv !== TAL_VER) { ch.tal = {}; ch.bar = CLS[ch.cls].sk.slice(); ch.tv = TAL_VER } const k = knownSkills(ch); ch.bar = ch.bar.map((id, i) => k.indexOf(id) >= 0 ? id : CLS[ch.cls].sk[i]); lvLearn(ch); return ch }
const respecCost = ch => 10 * ch.lv;
function talReset(ch) { if (!talSpent(ch) || ch.gold < respecCost(ch)) return false; ch.gold -= respecCost(ch); ch.tal = {}; ch.bar = CLS[ch.cls].sk.slice(); delete ch.tkOff; lvLearn(ch); return true }
/* —— 任务 —— */
const QBY = {}; for (const Q of QUEST) QBY[Q.id] = Q;
const qNeed = Q => Q.obj.n || 1;
function qState(ch, Q) { if (ch.qd[Q.id]) return 'done'; const s = ch.q[Q.id]; if (s) return s.n >= qNeed(Q) ? 'ready' : 'on'; if ((Q.pre && !ch.qd[Q.pre]) || ch.lv < Q.lv) return 'locked'; return 'avail' }
function qAt(ch, npc) { const out = []; for (const Q of QUEST) if (Q.npc === npc) { const st = qState(ch, Q); if (st === 'avail' || st === 'on' || st === 'ready') out.push({ Q, st }) } const w = { ready: 0, avail: 1, on: 2 }; out.sort((a, b) => w[a.st] - w[b.st]); return out }
function qAccept(ch, id) { const Q = QBY[id]; if (qState(ch, Q) !== 'avail') return false; ch.q[id] = { n: Q.obj.k === 'talk' ? 1 : 0, got: [] }; return true }
function qRewardItem(ch, Q) { const r = Q.rew; return r.q5 ? 'b_q5_' + CLS[ch.cls].wt : r.bw ? r.bw + CLS[ch.cls].wt : r.trk ? r.trk : r.slot ? greenFor(ch.cls, r.slot, r.t) : '' }
function qTurnIn(ch, id) {
  const Q = QBY[id]; if (qState(ch, Q) !== 'ready') return null; delete ch.q[id]; ch.qd[id] = 1; const r = Q.rew, it = qRewardItem(ch, Q), out = { xp: 0, up: 0, gold: r.gold || 0, item: it, pot: r.pot || 0, worn: 0 };
  ch.gold += out.gold; if (r.pot) ch.pot = Math.min(POT_MAX, ch.pot + r.pot);
  if (it) { addItem2(ch, it); if (isUp(ch, it)) { equip(ch, ch.bag.lastIndexOf(it)); out.worn = 1 } }      // 任务给的装备比身上好就直接换上
  const g = gainXp(ch, r.xp, 'quest'); out.xp = g.v; out.up = g.up; return out;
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
function lootGreen(ch, lv) { const s = ['weapon', 'head', 'chest', 'hands', 'legs', 'feet', 'ring'][Math.floor(MRND() * 7)]; return greenFor(ch.cls, s, tierOf(lv)) }
const ELITE_DROP = { greymane: 'b_greymane', hook: 'b_hook', shardmom: 'b_shardmom' };
function onKill(ch, e, inDg) {
  const out = { xp: 0, up: 0, thin: 0, gold: 0, items: [], q: [] }; ch.kills++;
  if (!inDg) { const g = gainXp(ch, Math.round(mobXp(e.lv, ch.lv) * (e.elite ? 4 : 1) * (e.sum ? .3 : 1)), 'kill'); out.xp = g.v; out.up = g.up; out.thin = g.thin }
  out.gold = Math.max(1, Math.round((1 + e.lv * .5) * (e.elite ? 6 : e.boss ? 10 : 1) * (e.sum ? .3 : 1) * (.7 + MRND() * .6))); ch.gold += out.gold;
  if (!inDg && !e.sum) {
    if (e.elite) { const b = ELITE_DROP[e.mob] || MOB[e.mob].drop; out.items.push(b && !hasItem(ch, b) ? b : lootGreen(ch, e.lv)) }
    else if (MRND() < .11) out.items.push(lootGreen(ch, e.lv));
    for (const id of out.items) addItem2(ch, id);
  }
  out.q = qOnKill(ch, e.mob); return out;
}
/* —— 副本掷点：谁的职业用得上谁掷，没人用得上就都掷；点数最大的拿走 —— */
function rollLoot(ch, boss, party) {
  const tab = DROP[boss], mine = tab.filter(o => canUse(ch.cls, o)), first = !ch.dg[boss], picks = [];
  if (mine.length) picks.push(mine[Math.floor(MRND() * mine.length)]);
  const rest = tab.filter(o => picks.indexOf(o) < 0); picks.push(rest[Math.floor(MRND() * rest.length)]);
  const N3 = DROP_N[boss]; if (N3) while (picks.length < N3) { const r3 = tab.filter(o => picks.indexOf(o) < 0); if (!r3.length) break; picks.push(r3[Math.floor(MRND() * r3.length)]) }      /* 团本的首领掉三件 */
  ch.dg[boss] = (ch.dg[boss] || 0) + 1;
  if (N3) raidMark(ch, boss);      /* 团本：记进这一周的进度 */
  return picks.map((it, pi) => {
    const need = party.filter(p => canUse(p.cls, it)), greed = !need.length, pool = greed ? party : need, rolls = [];
    for (const p of pool) {
      const me = p.kind === 'pc';
      if (me && hasItem(ch, it.id)) { rolls.push({ n: p.name, cls: p.cls, race: p.race, fac: p.fac, me: 1, v: 0, pass: '已经有了' }); continue }
      if (!me && !greed && (MRND() < .4 || (first && pi === 0 && canUse(ch.cls, it)))) { rolls.push({ n: p.name, cls: p.cls, race: p.race, fac: p.fac, me: 0, v: 0, pass: first && pi === 0 ? '让给你' : '用不上，放弃' }); continue }
      const base = 1 + Math.floor(MRND() * 100), bonus = me && !greed ? ch.pity : 0; rolls.push({ n: p.name, cls: p.cls, race: p.race, fac: p.fac, me: me ? 1 : 0, v: base + bonus, base, bonus });
    }
    let win = -1, bv = 0; rolls.forEach((r, i) => { if (r.v > bv || (r.v === bv && r.v > 0 && r.me)) { bv = r.v; win = i } });
    const meR = rolls.find(r => r.me), won = win >= 0 && rolls[win].me === 1;
    if (won) { addItem2(ch, it.id); if (!greed) ch.pity = 0 } else if (meR && meR.v > 0 && !greed) ch.pity = Math.min(40, ch.pity + 10);
    return { id: it.id, greed, rolls, win, won, up: won && isUp(ch, it.id) };
  });
}
/* —— 离线挂机 —— */
function idleCalc(ch, now) {
  const h = Math.min(IDLE_MAX_H, (now - ch.last) / 3600e3); if (!(h >= .15)) return null;
  const k = h * IDLE_PER_H, out = { h, xp: 0, up: 0, gold: Math.round(k * (1 + ch.lv * .5) * 1.5), items: [] }; ch.gold += out.gold;
  const g = gainXp(ch, Math.round(k * (45 + 12 * ch.lv)), 'idle'); out.xp = g.v; out.up = g.up;
  const n = Math.floor(k / 12 + MRND() * .999); for (let i = 0; i < n; i++) { const id = lootGreen(ch, ch.lv); out.items.push(id); addItem2(ch, id) }
  ch.last = now; return out;
}
/* —— 存档 —— */
function saveGame() { try { if (CH) CH.last = Date.now(); SAVE.t = Date.now(); localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); return true } catch (e) { return false } }
function loadGame() { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (s && s.v === 1 && Array.isArray(s.chars)) { SAVE = s; if (!SAVE.set) SAVE.set = { snd: 1, low: 0 } } } catch (e) { } for (const c of SAVE.chars) { talFix(c); qFixTest(c); tkFix(c) } CH = SAVE.chars[SAVE.cur] || null; return SAVE }
/* 修 0.7–0.8 建的试玩角色：那时把青岚泽的任务也标成了做完，接不到任务没法升级。试玩角色不可能真做过这些（标成做完就接不了），全部还原成没做 */
function qFixTest(c) { if (!c.test || c.qfix) return; for (const Q of QUEST) if ((Q.zone || 'wastes') !== 'wastes' && c.qd[Q.id]) delete c.qd[Q.id]; c.qfix = 1 }
/* 1.0.2 以前的坦克：点了副系的断岳、狂暴、普照、审判，挑衅被顶掉了。读档时放回来一次（13_talents.js 的 tankTaunt：放进坦克用不上的格子，没有这种格子就不动；记 tkFix，以后不再管） */
function tkFix(c) { if (c.tkFix) return; tankTaunt(c); c.tkFix = 1 }
function pickChar(i) { SAVE.cur = i; CH = SAVE.chars[i] || null; return CH }
function addChar(ch) { if (SAVE.chars.length >= CHAR_MAX) return false; lvLearn(ch); SAVE.chars.push(ch); pickChar(SAVE.chars.length - 1); saveGame(); return true }
function delChar(i) { SAVE.chars.splice(i, 1); SAVE.cur = -1; CH = null; saveGame() }
/* —— 团本的每周进度：每周一（本地时间）重置；打倒的首领记在角色身上 ch.raid = { wk: 这周一的日期数, done: [首领键…] }（老存档没有这个字段，读的时候补） —— */
function weekKey(t) { const d = new Date(t); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return dayKey(d.getTime()) }
function raidWeek(ch) { const wk = weekKey(Date.now()); if (!ch.raid || ch.raid.wk !== wk || !Array.isArray(ch.raid.done)) ch.raid = { wk, done: [] }; return ch.raid }
function raidMark(ch, boss) { const r = raidWeek(ch); if (r.done.indexOf(boss) < 0) r.done.push(boss) }
function raidBosses(id) { const out = []; for (const S of DUNGEON[id].stages) if (S.boss) out.push(S.boss); return out }
/* 进团本从第几关开始：这周一个没打从头来；打过的直接到下一个没打的首领那一关；全打完了返回 -1 */
function raidFrom(ch, id) {
  const D = DUNGEON[id]; if (!D || !D.raid) return 0; const done = raidWeek(ch).done; if (!done.length) return 0;
  for (let i = 0; i < D.stages.length; i++) { const b = D.stages[i].boss; if (b && done.indexOf(b) < 0) return i } return -1;
}
