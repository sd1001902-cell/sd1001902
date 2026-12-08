/* ================= 九宫格回合制 =================
   站位：两排三列。row 0 前排 / 1 后排；col 0 左 / 1 中 / 2 右。双方同一列正对着。
   这个文件不碰画面：只管算，把发生的事一条条记进 B.ev，画面和模拟脚本各自去读。 */
const TYPES = { dun: ['盾', '前排盾', '#8a6a2a'], zhan: ['战', '近战', '#b8321f'], she: ['射', '远程', '#1f6480'], xi: ['袭', '突袭', '#5b3f86'], kong: ['控', '控制', '#2f7f6a'], fu: ['辅', '治疗辅助', '#c0851c'] };
const ST3 = {
  burn: ['灼', '#e0672c', '灼烧：每次轮到它先掉一口血（血越厚掉得越多；祝融在的时候能叠层，几层就烧几倍上下）', 0], frz: ['冰', '#4b9fbd', '冰冻：出手变慢', 0], brk: ['破', '#b08a4a', '破甲：防御少四成', 0],
  psn: ['疫', '#7a9a3a', '染疫：每次轮到它先掉一口血', 0], stun: ['晕', '#d8b23a', '眩晕：跳过一次出手', 0], charm: ['魅', '#d06a9a', '魅惑：下一次出手打自己人', 0], down: ['衰', '#7a7468', '攻击降低', 0],
  taunt: ['嘲', '#c9a24b', '嘲讽：敌人的单体招式只能打它', 1], up: ['奋', '#de5d3e', '攻击提高', 1], thorn: ['刺', '#8a6a2a', '反伤：谁打它谁挨三成', 1],
  du: ['鸩', '#8a4ab0', '鸩毒：每次轮到它先掉一口血，少掉的气血越多掉得越多；能叠层。身上又有火的，火和毒都多烧五成', 0],
  storm: ['雷', '#7a66d0', '雷暴：雷兽还手的雷重三倍，出手那只左右挨着的也一起劈', 1],
};
const SHAPES = { one: '正对一列最前', row: '横扫一排', col: '贯穿一列', back: '后排一只', backrow: '后排全体', low: '血最少的', all: '敌方全体', atk: '攻击最高的', rand: '随机多下', self: '自己', allies: '我方全队', rowA: '我方一排' };
const ALLY_SH = { self: 1, allies: 1, rowA: 1 };
const TYPE_BASE = { dun: { hp: 4000, atk: 190, def: 270 }, zhan: { hp: 2650, atk: 310, def: 160 }, she: { hp: 2150, atk: 330, def: 120 }, xi: { hp: 2200, atk: 330, def: 120 }, kong: { hp: 2400, atk: 260, def: 140 }, fu: { hp: 2450, atk: 240, def: 140 } };
const LVG = 1.02, MUL_ATK = .6, MUL_DEF = .5;   // 每升一级三围涨百分之二（原来是百分之六点五，等级一高就碾压）。成长主要靠御魂
const RARM = [1, 1.32, 1.75, 2];   // 凡、灵、仙、神。神品原来是 2.5（比仙品高 43%），用户 12-07 说太高了：神品该是技能厉害，不是基础属性高。降到 2（高 14%），差的挪进各自的招式和羁绊里
const GODK = {};   // 调数值的时候临时用：某一只的伤害整体乘几（tools 里用环境变量塞进来），调完把数写回招式里，这里留空
// 一招里有什么是跟着技能等级涨的：伤害、治疗、护盾（每级 +8%）。一样都没有的（只加状态、只推条）返回空
function mvKind(m) { if (!m._k) { const s = m.fx ? String(m.fx) : ''; m._k = [m.mul != null || /\.hit\(/.test(s) ? '伤害' : '', /\.heal\(/.test(s) ? '治疗' : '', /\.shield\(/.test(s) ? '护盾' : ''].filter(Boolean); } return m._k; }
function gridStats(sp) { const kit = KITS[sp.k], tb = TYPE_BASE[kit.ty], g = sp.gear || {}, x = sp.mul || 1, m = RARM[BK[sp.k].r] * Math.pow(LVG, (sp.lv || 20) - 1) * Math.pow(1.12, sp.adv || 0);   // gear：御魂加起来的百分比；mul：这一关妖物的倍数；atkx、spdx：归墟的天象用
  // 妖物的倍数：气血全吃，攻击只吃六成，防御只吃一半。攻击全吃的话后期妖物一下一个，只有带奶带控的阵容活得下来；
  // 防御全吃的话伤害按攻击的平方掉，除了神品谁都打不动
  return { hp: Math.round(tb.hp * m * x * (sp.hpx || 1) * (1 + (g.hp || 0)) * (1 + (sp.bhp || 0)) * (1 + (sp.fan || 0))), atk: tb.atk * m * Math.pow(x, MUL_ATK) * (sp.atkx || 1) * (1 + (g.atk || 0)) * (1 + (sp.batk || 0)) * (1 + (sp.fan || 0)), def: tb.def * m * Math.pow(x, MUL_DEF) * (1 + (g.def || 0)), spd: Math.round(kit.spd * (sp.spdx || 1) * (1 + (g.spd || 0))), crit: .1 + (g.crit || 0), cdmg: 1.5 + (g.cdmg || 0) + (g.s4 === 'wenyu' ? .4 : 0), s4: g.s4 || null }; }   // 文玉四件：暴击伤害多四成（以前只写在说明里，战斗里没算）

function makeGrid(teamA, teamB, opt = {}) {
  const R = opt.rnd || Math.random, B = { units: [], ev: [], turn: 0, over: false, win: null, manual: !!opt.manual, wait: null, cur: -1 };
  const E = e => { B.ev.push(e); };
  // env：秘境炼狱四处各一条规矩。fire 妖物打中谁谁灼烧两回合、我方身上的火烧得加倍；ice 开场我方全体冰冻两回合；thunder 妖物暴击多三成；wind 妖物出手快三成
  const env = opt.env || '';
  const add = (sp, side) => { const kit = KITS[sp.k], s = gridStats(sp); if (side === 1 && env === 'thunder') s.crit = (s.crit || .1) + .3; if (side === 1 && env === 'wind') s.spd *= 1.3;
    B.units.push({ id: B.units.length, k: sp.k, name: BK[sp.k].n, r: BK[sp.k].r, kit, ty: kit.ty, side, row: sp.row, col: sp.col, adv: sp.adv || 0, sl: sp.sl || [0, 0, 0], bond: sp.bondN || 0, boss: !!sp.boss, raid: !!sp.raid, aw: (sp.adv || 0) >= 5, maxhp: s.hp, hp: sp.hp0 != null ? Math.max(1, Math.round(s.hp * sp.hp0)) : s.hp, atk: s.atk, def: s.def, spd: s.spd, crit: s.crit, cdmg: s.cdmg, s4: s.s4,
      rage: 100, keep: Math.min(70, ((sp.adv || 0) >= 4 ? 30 : 0) + (sp.rage || 0) + (s.s4 === 'jiaguo' ? 30 : 0)), cd: 2,   // 开场怒气是满的，第一次出手就能放大招；keep：每次放完大招留多少怒气（四阶、嘉果四件、山海游的加持、归墟的天象）
      av: 1000 / s.spd * (.92 + R() * .08) * (s.s4 === 'duheng' ? .3 : 1), shield: Math.round(s.hp * ((s.s4 === 'jinyu' ? .2 : 0) + (sp.sh0 || 0))), st: {}, alive: true, dealt: 0, taken: 0, healed: 0, turns: 0, f: s.s4 === 'migu' ? { immune: 3 } : s.s4 === 'duheng' ? { dh: 1 } : {} }); };
  // 羁绊：一边的阵上有神品、又有它那一套流派的队友，神品的攻击、气血按在场的队友数加（more.js 的 BONDS）。两边都算
  const bd = L => typeof BONDS === 'undefined' ? L : bondTeam(L);
  bd(teamA).forEach(s => add(s, 0)); bd(teamB).forEach(s => add(s, 1));
  const foes = u => B.units.filter(v => v.alive && v.side !== u.side), pals = u => B.units.filter(v => v.alive && v.side === u.side), dead = u => B.units.filter(v => !v.alive && v.side === u.side);
  const ATK = a => a.atk * (a.st.up ? 1.25 : 1) * (a.st.down ? .75 : 1), DEF = d => d.def * (d.st.brk ? .6 : 1);
  const lowOf = L => L.length ? L.reduce((a, b) => a.hp / a.maxhp <= b.hp / b.maxhp ? a : b) : null, lowPal = u => lowOf(pals(u));
  // 单体招式打谁：有人嘲讽就打嘲讽的；不然打正对面那一列最前面的；那一列空了就找旁边的列
  function one(u, L = foes(u)) {
    const tn = L.filter(v => v.st.taunt); if (tn.length) return tn.sort((a, b) => a.row - b.row || Math.abs(a.col - u.col) - Math.abs(b.col - u.col))[0];
    for (const dc of [0, 1, 2]) { const cs = dc ? [u.col - dc, u.col + dc].filter(x => x >= 0 && x <= 2) : [u.col]; let best = null;
      for (const cc of cs) { let f = null; for (const v of L) if (v.col === cc && (!f || v.row < f.row)) f = v; if (f && (!best || f.row < best.row)) best = f; }
      if (best) return best; }
    return null;
  }
  // 手动时能点谁
  function legal(u, mi) { const sh = u.kit.mv[mi].sh, L = foes(u); if (ALLY_SH[sh] || !L.length) return [];
    const tn = L.filter(v => v.st.taunt); if (tn.length && (sh === 'one' || sh === 'row' || sh === 'col')) return tn;
    if (sh === 'one' || sh === 'row' || sh === 'col') return [0, 1, 2].map(cc => L.filter(v => v.col === cc).sort((a, b) => a.row - b.row)[0]).filter(Boolean);
    if (sh === 'back') { const mr = Math.max(...L.map(v => v.row)); return L.filter(v => v.row === mr); }
    return []; }
  function targets(u, sh, main) {
    if (sh === 'self') return [u]; if (sh === 'allies') return pals(u);
    if (sh === 'rowA') { const p = lowPal(u); return pals(u).filter(v => v.row === p.row); }
    const L = foes(u); if (!L.length) return [];
    if (main && (!main.alive || main.side === u.side)) main = null;
    switch (sh) {
      case 'one': return [main || one(u)];
      case 'row': { const m = main || one(u); return L.filter(v => v.row === m.row); }
      case 'col': { const m = main || one(u); let t = L.filter(v => v.col === m.col).sort((a, b) => a.row - b.row); const blk = t.findIndex(v => v.kit.tal.block); if (blk >= 0) t = t.slice(0, blk + 1); return t; }
      case 'backrow': { const mr = Math.max(...L.map(v => v.row)); return L.filter(v => v.row === mr); }
      case 'back': { const mr = Math.max(...L.map(v => v.row)), t = L.filter(v => v.row === mr); return [main && t.includes(main) ? main : t.sort((a, b) => Math.abs(a.col - u.col) - Math.abs(b.col - u.col) || a.hp / a.maxhp - b.hp / b.maxhp)[0]]; }
      case 'low': return [lowOf(L)];
      case 'atk': return [L.reduce((a, b) => ATK(a) >= ATK(b) ? a : b)];
      case 'all': case 'rand': return L;
    }
    return [];
  }
  const amp = a => a === B.actor ? (1 + .08 * (a.sl[B.mi] || 0)) * (B.mi === 1 && a.adv >= 2 ? 1.25 : 1) * (B.mi === 2 && a.adv >= 5 ? 1.3 : 1) : 1;
  const NOBODY = { id: -1, side: -1, dealt: 0, kit: { tal: {} }, st: {}, f: {} };
  function take(a, d, v, o = {}) {
    v = Math.max(1, Math.round(v)); let ab = 0; if (d.shield > 0) { ab = Math.min(d.shield, v); d.shield -= ab; }
    d.hp -= v - ab; a.dealt += v; d.taken += v; if (d.rage < 100) d.rage = Math.min(100, d.rage + 8);
    E({ e: 'hit', a: a.id, d: d.id, v, ab, crit: !!o.crit, k: o.k || '', ult: !!o.ult, hp: Math.max(0, d.hp), sh: d.shield, rage: d.rage });
    if (d.hp <= 0) die(d, a);
    else { if (d.kit.tal.struck && a.id >= 0 && a.side !== d.side) d.kit.tal.struck(X, d, a);   // struck：每挨一下
      if (d.st.thorn && a.id >= 0 && a.alive && a.side !== d.side && !o.k) take(d, a, v * .3, { k: 'thorn' }); }
  }
  function hit(a, d, mul, o = {}) {
    if (!d || !d.alive || !a.alive) return 0;
    const A = ATK(a), tal = a.kit.tal, crit = !!o.crit || (tal.crit && tal.crit(a, d)) || R() < (a.crit || .1);
    let v = 4 * A * mul * A / (A + DEF(d) * (crit && a.s4 === 'dili' ? .6 : 1)) * (.94 + R() * .12) * (crit ? a.cdmg || 1.5 : 1) * (B.turn > 90 ? 1 + (B.turn - 90) * .04 : 1);
    v *= amp(a); if (GODK[a.k]) v *= GODK[a.k]; if (tal.dmg) v *= tal.dmg(a, d); if (d.kit.tal.hurt) v *= d.kit.tal.hurt(d, a);
    if (a.s4 === 'dansu' && d.hp / d.maxhp > .7) v *= 1.3; else if (a.s4 === 'yanhuo' && d.st.burn) v *= 1.2; else if (a.s4 === 'shuiyu' && d.st.frz) v *= 1.25; else if (a.s4 === 'xionghuang' && d.hp / d.maxhp < .4) v *= 1.4; if (a.f.dh) v *= 1.3; if (d.s4 === 'jinyu') v *= .85;   // 御魂四件套   // hurt：挨打的一方按是谁打的增减
    for (const p of pals(d)) if (p.kit.tal.aura) v *= p.kit.tal.aura(p, d);
    const g = pals(d).find(p => p !== d && p.kit.tal.guard && p.kit.tal.guard(p, d));
    if (g) { const part = v * g.kit.tal.share; v -= part; E({ e: 'guard', g: g.id, d: d.id }); take(a, g, part * .7, { k: 'guard' }); }
    take(a, d, v, { crit, ult: o.ult }); if (a.s4 === 'kuigu' && a === B.actor && B.mi === 0 && d.alive && R() < .2) addSt(a, d, 'stun', 1); if (env === 'fire' && a.side === 1 && d.side === 0 && d.alive) addSt(a, d, 'burn', 2); return v;
  }
  function die(d, a) {
    if (d.raid) { d.f.lives = (d.f.lives || 0) + 1; d.maxhp = Math.round(d.maxhp * 1.08); d.hp = d.maxhp; d.st = {}; d.atk *= 1.1; E({ e: 'talent', u: d.id, n: '第' + (d.f.lives + 1) + '条命' }); E({ e: 'revive', u: d.id, hp: d.hp }); return; }   // 讨伐的凶神打不死：打空一条命，再来一条，下手更重
    if (d.kit.tal.undying && !d.f.und) { d.f.und = 1; d.hp = Math.round(d.maxhp * d.kit.tal.undying); d.atk *= 1.3; E({ e: 'talent', u: d.id, n: d.kit.tal.n }); E({ e: 'revive', u: d.id, hp: d.hp }); return; }
    if (d.f.dying === 1) return; if (d.kit.tal.death && !d.f.dying) { d.f.dying = 1; E({ e: 'talent', u: d.id, n: d.kit.tal.n }); d.kit.tal.death(X, d, a); d.f.dying = 2; }   // death：倒下的那一刻还能做一件事
    const burning = d.st.burn; d.alive = false; d.hp = 0; d.st = {}; d.shield = 0; E({ e: 'die', u: d.id });
    if (a.id >= 0 && a.alive) { a.kills = (a.kills || 0) + 1; addRage(a, 15); if (a.kit.tal.kill) a.kit.tal.kill(X, a); }
    if (burning) { const sp = foes(d).find(v => v.kit.tal.spread); if (sp) { const L = pals(d).filter(v => v.row === d.row); if (L.length) { E({ e: 'talent', u: sp.id, n: sp.kit.tal.n }); for (const v of L) addSt(sp, v, 'burn', 2); } } }
    if (!pals(d).length) { B.over = true; B.win = d.side === 1; }
  }
  function heal(a, d, v) { if (!d || !d.alive) return; v = Math.round(Math.min(d.maxhp - d.hp, v * amp(a) * (a.s4 === 'zhuyu' ? 1.2 : 1))); if (v <= 0) return; d.hp += v; a.healed += v; E({ e: 'heal', a: a.id, d: d.id, v, hp: d.hp }); }
  function shield(a, d, v) { if (!d || !d.alive) return; d.shield = Math.round(Math.min(d.maxhp * .5, d.shield + v * amp(a))); E({ e: 'shield', d: d.id, sh: d.shield }); }
  function addSt(a, d, k, n) {
    if (!d || !d.alive) return;
    if ((k === 'stun' || k === 'charm' || k === 'frz') && d.f.immune > 0) { d.f.immune--; E({ e: 'resist', u: d.id }); return; }
    if (a.s4 === 'yanhuo' && k === 'burn' || a.s4 === 'shuiyu' && k === 'frz') n++;
    if (!ST3[k][3]) for (const p of pals(d)) if (p.kit.tal.ward && p.kit.tal.ward(p, d, k)) { E({ e: 'resist', u: d.id }); return; }   // ward：队友替它挡掉某种坏状态
    const had = !!d.st[k]; d.st[k] = Math.max(d.st[k] || 0, n); if (k === 'burn') { d.f.burnP = Math.max(d.f.burnP || 0, ATK(a) * .9); const zr = TUNE.bsk ? B.units.find(v => v.alive && v.side === a.side && v.kit.tal.burnStack) : null, cap = zr ? Math.min(TUNE.bmax, TUNE.b0 + Math.floor((zr.adv || 0) * TUNE.badv)) : 1; if (zr) d.f.burnG = cap; else if (!had) d.f.burnG = 0; d.f.burnN = zr ? Math.min(cap, (had ? d.f.burnN || 1 : 0) + (had ? TUNE.bhit : 1)) : had ? d.f.burnN || 1 : 1; } if (k === 'psn') d.f.psnP = Math.max(d.f.psnP || 0, ATK(a) * .45); if (k === 'du') { d.f.duP = Math.max(d.f.duP || 0, ATK(a) * (a.kit.tal.duX ? a.kit.tal.duX(a) : 1)); const cap = Math.min(5, 3 + Math.floor((a.adv || 0) / 2)); d.f.duN = Math.min(cap, (had ? d.f.duN || 1 : 0) + 1); } if (k === 'frz' && !had) d.av += 1000 / d.spd * .4;   // 冰冻把出手往后推：只在刚冻上的那一下推。原来已经冻着的再挨一次冰又推一次，三四只带冰的轮着打能把对面锁到出不了手（冰封那一套比别的强出一大截就是因为这个）
    E({ e: 'st', u: d.id, k, on: 1, n: k === 'burn' ? d.f.burnN || 1 : k === 'du' ? d.f.duN || 1 : 1 });
  }
  function clearBad(d) { for (const k in d.st) if (!ST3[k][3]) { delete d.st[k]; E({ e: 'st', u: d.id, k, on: 0 }); } }
  function addRage(u, n) { if (!u.alive) return; u.rage = Math.min(100, u.rage + n); E({ e: 'rage', u: u.id, v: u.rage }); }
  function pull(u, f) { u.av *= 1 - f; E({ e: 'pull', u: u.id, av: u.av }); }
  function push(u, f) { const k = u.f.pn || 0; u.av += 1000 / u.spd * f * Math.pow(.5, k); u.f.pn = k + 1; E({ e: 'push', u: u.id, av: u.av }); }   // 推后不能一直叠：同一只在它下一次出手之前，第二次被推只算一半，第三次四分之一（帝江加夫诸两只都推全场，原来能把对面推到出不了手）
  function revive(d, f) { d.alive = true; d.hp = Math.round(d.maxhp * f); d.st = {}; d.rage = 0; d.av = 1000 / d.spd; E({ e: 'revive', u: d.id, hp: d.hp, av: d.av }); }
  const X = { B, R, E, hit, take, ATK, heal, shield, addSt, clearBad, addRage, pull, push, revive, foes, pals, dead, one, lowPal, lowFoe: u => lowOf(foes(u)), burnTick, duTick };   // take：不算防御直接掉血（祝融引爆火用）
  for (const u of B.units) if (u.kit.tal.start) u.kit.tal.start(X, u);
  if (env === 'ice') for (const u of B.units) if (u.side === 0) addSt(NOBODY, u, 'frz', 2);

  function ai(u) { const mv = u.kit.mv; if (u.rage >= 100 && (!mv[2].ok || mv[2].ok(X, u))) return 2; if (u.cd <= 0 && (!mv[1].ok || mv[1].ok(X, u))) return 1; return 0; }
  // 火、鸩毒每回合烧一口：火按点火那只的攻击和自己的气血上限、乘层数；鸩毒按鸩的攻击、加「已经少掉的气血」的五分、乘层数（TUNE.zdC 是「少掉的那一份」一层最多几倍鸩攻击，量下来不封顶才磨得动首领，留着 99）。火和毒都在身上，两样都多烧五成（鸩的天赋「毒火」）
  const dotX = u => u.st.burn && u.st.du ? TUNE.zdx : 1;
  function burnTick(u) { take(NOBODY, u, ((u.f.burnP || 10) * (1 + ((u.f.burnN || 1) - 1) * TUNE.bsk) + u.maxhp * TUNE.bh * (1 + ((u.f.burnN || 1) - 1) * TUNE.bsk * TUNE.bhs)) * (env === 'fire' && u.side === 0 ? 2 : 1) * dotX(u), { k: 'burn' }); }
  function duTick(u) { const P = u.f.duP || 10; take(NOBODY, u, (u.f.duN || 1) * (P * TUNE.zdP + Math.min(P * TUNE.zdC, (u.maxhp - u.hp) * TUNE.zdL)) * dotX(u), { k: 'du' }); }
  function endTurn(u) {
    B.actor = null; u.f.dh = 0;   // 杜衡四件：只管头一次出手
    if (u.alive) { for (const k in u.st) if (k !== 'stun' && k !== 'charm' && --u.st[k] <= 0) { delete u.st[k]; if (k === 'du') u.f.duN = 0; E({ e: 'st', u: u.id, k, on: 0 }); }
      u.av = u.f.again ? 0 : 1000 / (u.spd * (u.st.frz ? .7 : 1)); u.f.again = 0; }
    if (!B.over && B.turn >= (opt.maxTurn || 160)) { const left = sd => { const L = B.units.filter(u => u.side === sd); return L.reduce((x, u) => x + (u.alive ? u.hp : 0), 0) / L.reduce((x, u) => x + u.maxhp, 0); }; B.over = true; B.win = !!opt.raid || (left(1) < .5 && left(0) > left(1)); }   // 打满了手数：对面合起来剩不到一半的血、我方剩得比它多，算赢。讨伐是打满就算完，看打掉几条命
    if (B.over) E({ e: 'end', win: B.win });
  }
  function act(u, mi, main) {
    const m = u.kit.mv[mi];
    if (u.st.charm) { // 被魅惑：这一下打自己人
      delete u.st.charm; E({ e: 'st', u: u.id, k: 'charm', on: 0 }); const L = pals(u).filter(p => p !== u);
      if (L.length) { const d = L[Math.floor(R() * L.length)]; E({ e: 'act', a: u.id, m: 0, n: '被魅惑', sh: 'one', ts: [d.id], charm: 1 }); take(u, d, 4 * ATK(u) * ATK(u) / (ATK(u) + DEF(d)), { k: 'charm' }); }
      return endTurn(u);
    }
    const ts = targets(u, m.sh, main); if (!ts.length || !ts[0]) return endTurn(u);   // 没有可打的了（比如天赋先把最后一个打倒了）
    B.actor = u; B.mi = mi; B.lastTs = ts;   // lastTs：这一招打的是谁（金乌补刀要用）
    const xr = mvKind(m).length ? 0 : 5 * (u.sl[mi] || 0);   // 只加状态的招，伤害治疗没得升：每升一级，放完多攒五点怒气
    if (mi === 2) u.rage = Math.min(100, (u.keep || 0) + xr); else u.rage = Math.min(100, u.rage + 28 + xr);   // 普攻、技能各攒二十八；挨一下攒八
    if (mi === 1) u.cd = m.cd;
    E({ e: 'act', a: u.id, m: mi, n: m.n, sh: m.sh, ts: ts.map(v => v.id), ally: !!ALLY_SH[m.sh], rage: u.rage });
    const o = { ult: mi === 2 }; if (u.f.dive) { o.crit = true; u.f.dive = 0; }
    if (m.pre) for (const d of ts) for (const k in m.pre) addSt(u, d, k, m.pre[k]);
    if (m.fx) m.fx(X, u, ts, o); else for (const d of ts) hit(u, d, m.mul, o);
    if (m.add) for (const d of ts) for (const k in m.add) addSt(u, d, k, m.add[k]);
    if (m.self) for (const k in m.self) addSt(u, u, k, m.self[k]);
    if (mvKind(m).includes('伤害') && ts.some(d => d.side !== u.side)) for (const p of foes(u)) if (p.kit.tal.foeAct) p.kit.tal.foeAct(X, p, u);   // foeAct：对面出手打了我方（雷兽：雷劈回出手的那只）
    for (const p of pals(u)) if (p.kit.tal.pal) p.kit.tal.pal(X, p, u);   // pal：我方（连自己）每出完一次手（金乌：天上多一个太阳）
    endTurn(u);
  }
  function step() {
    if (B.over || B.wait != null) return;
    const al = B.units.filter(u => u.alive), u = al.reduce((a, b) => a.av <= b.av ? a : b), dt = u.av; for (const v of al) v.av -= dt;
    B.turn++; u.turns++; B.cur = u.id; u.f.pn = 0; if (u.cd > 0) u.cd--; E({ e: 'turn', u: u.id, n: B.turn, av: B.units.map(x => x.alive ? Math.round(x.av * 10) / 10 : -1) });   // av：这时每只离出手还差多少（行动条照这个画）
    if (u.st.burn) { burnTick(u); if (!u.alive) return endTurn(u); if (u.f.burnG && TUNE.bgrow) u.f.burnN = Math.min(u.f.burnG, (u.f.burnN || 1) + TUNE.bgrow); }   // 炎狱：我方身上的火烧得加倍（丹穴的妖物本来多半就带火，光是「打中就点着」差别不大）
    if (u.st.psn) { take(NOBODY, u, u.f.psnP || 10, { k: 'psn' }); if (!u.alive) return endTurn(u); }
    if (u.st.du) { duTick(u); if (!u.alive) return endTurn(u); }
    if (u.s4 === 'zhuyu' && u.hp < u.maxhp) heal(u, u, u.maxhp * .06);
    if (u.raid) u.atk *= 1.05;   // 凶神每出一次手，攻击涨半成：拖得越久越难顶
    if (u.kit.tal.turn) u.kit.tal.turn(X, u);
    if (u.st.stun) { delete u.st.stun; E({ e: 'skip', u: u.id }); E({ e: 'st', u: u.id, k: 'stun', on: 0 }); return endTurn(u); }
    if (B.manual && u.side === 0 && !u.st.charm) { B.wait = u.id; E({ e: 'ask', u: u.id }); return; }
    act(u, ai(u));
  }
  function input(mi, tid) { if (B.wait == null) return; const u = B.units[B.wait]; B.wait = null; act(u, mi, tid != null ? B.units[tid] : null); }
  function order(n = 8) { return B.units.filter(u => u.alive).sort((a, b) => a.av - b.av).slice(0, n).map(u => u.id); }
  function canUse(u, mi) { return mi === 0 || (mi === 1 ? u.cd <= 0 : u.rage >= 100); }
  function run() { let g = 0; while (!B.over && g++ < 2000) step(); return B; }
  return Object.assign(B, { step, input, order, run, ai, legal, canUse, targets, X });
}
