/* ================= 电脑队友的水平：会犯错的电脑（帮手「子」，2026-12-15） =================
   玩家原话：「电脑 ai 玩家不可能完全不犯错嘛，也有偶尔犯错，经常犯错的我就给他踢出去，组新的人。」
   - 每个电脑队友可以带一个水平 u.skill：一个 0–1 的数（1 最稳；癸的模拟玩家给的就是这个数），或者一个档名（'steady' / 'ok' / 'sloppy'），
     或者一张表（字段见 SK_ASPECT，0 = 一点不犯错，1 = 老犯错；可以只写一部分，再写一个 k 当综合）。
     **不设 u.skill 的人跟原来一模一样**：下面的钩子都先看 u.skill，不设就不多调一次 G.rnd，原有副本、天赋、练级的指纹一位不差。
   - 犯错全用 G.rnd（内核的种子）：同一个种子、同一队人，错得一模一样。
   - 失误统计 u.mis = { hit 吃机制, intr 漏打断, die 倒下, gap 发呆 } 在所有副本里都记（只数数，不改战斗，不调随机数）。
   挂进旧流程的地方（20_sim.js，每处单独一行，注释里带「子」）：
     botAI 开头        skillAI     发呆（输出断档、治疗慢半拍、坦克走神）、开怪前乱跑去拉怪、新招来的人从入口跑进来
     botAI 躲红圈      skillReact  反应慢的多站一会儿才走
     botAI 站位以后    skillPos    站错地方：输出站到首领正面、坦克把首领的脸转向大家
     botAct 开头       skillHold   发呆的时候不出手（也不打断、不嘲讽）
     wantIntr          skillIntr   打断归一个人：他可能晚了、漏了；别人偶尔在最后关头补
     mechDuty 开头     skillDuty   机制反应慢、整个漏掉、点名了还往人堆里跑
     tickG             skillTick   失误统计；电脑犯了错报一个 oops 事件（头顶冒一句话用，67_party.js）
   换人：crewSet 把场上一个电脑队友整个换成另一个人（同一个单位对象，id 和在队里的位置不变），crewEnter 让他从入口跑进来。 */
const SK_ASPECT = { re: '躲红圈的反应', me: '机制（分摊、点名、躲柱子……）', it: '打断', dp: '输出手法（断档）', hl: '治疗手快手慢', tk: '坦克（走神丢仇恨、脸没转开）', wd: '乱跑（开怪前去拉怪、站错位置）' };
/* 三种人：综合水平 k（1 最稳）落在哪一段。招人时按「大多数偶尔犯错、少数经常犯错、极少数很稳」来抽（SK_MIX） */
const SK_TIER = { steady: { n: '很稳', lo: .86, hi: .98 }, ok: { n: '偶尔犯错', lo: .45, hi: .8 }, sloppy: { n: '经常犯错', lo: .12, hi: .38 } };
const SK_MIX = [['steady', .08], ['ok', .72], ['sloppy', .2]];
/* 犯错的总力度：1 = 现在这样；调大整体更容易出事（发呆、站错、机制漏掉的几率和反应慢的秒数都乘它），调小更稳。改了要跑 test/skill.js */
const SK_HARD = 1;
const skTier = x => x >= .84 ? 'steady' : x >= .42 ? 'ok' : 'sloppy';
function skHash(s) { let h = 0x811c9dc5; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193); return h >>> 0 }
/* 把 u.skill 摊成各项的「犯错倾向」（0–1）。一个数的时候：每项 = 1 − 水平，再按名字加一点固定的偏差（有人打断好、躲圈差），每次算出来一样 */
function skillOf(u) {
  const src = u.skill; let P = u.skp; if (P && P.src === src && P.nm === u.name) return P;
  P = { src, nm: u.name };
  if (src && typeof src === 'object') { P.k = src.k !== undefined ? clamp(src.k, 0, 1) : .6; for (const a in SK_ASPECT) P[a] = src[a] !== undefined ? clamp(src[a], 0, 1) : 1 - P.k }
  else { const T = SK_TIER[src], x = T ? (T.lo + T.hi) / 2 : clamp(+src || 0, 0, 1), R = mkRng(skHash(u.name || u.id)); P.k = x; for (const a in SK_ASPECT) P[a] = clamp(1 - x + (R() - .5) * .2, 0, 1) }
  P.tier = skTier(P.k); u.skp = P; return P;
}
const skState = u => u.ai.sk || (u.ai.sk = { idle: 0, pos: 0, acc: 0, stg: -1, wan: -1, d: null });
const skIsTank = (G, u) => u === G.tank || (!!G.tanks && G.tanks.indexOf(u) >= 0);
const skFight = G => { for (const e of G.units) if (e.team === 1 && e.alive && e.combat) return true; return false };
/* botAI 开头：返回 true = 这一拍就到这儿（在赶路），false = 照常往下走 */
function skillAI(G, u, dt) {
  const S = skillOf(u), k = skState(u), ai = u.ai;
  if (k.idle > 0) k.idle -= dt; if (k.pos > 0) k.pos -= dt;
  const fight = skFight(G);
  if (ai.walkIn) { if (fight) ai.walkIn = null; else { if (moveTo(u, ai.walkIn.x, ai.walkIn.y, 12)) ai.walkIn = null; return true } }      // 新招来的人：从入口跑到队伍边上
  if (fight) { k.acc += dt; if (k.acc >= 1) { k.acc -= 1; skRoll(G, u, S, k) } return false }
  k.idle = 0; k.pos = 0;
  if (G.cleared || G.pull) return false;
  if (u === G.tank && G.party.some(p => p.alive && p.ai && p.ai.walkIn)) return true;      // 坦克等新来的人跑到了再开怪
  if (k.stg !== G.stageT) { k.stg = G.stageT; k.wanN = 0; k.wan = u !== G.tank && G.rnd() < S.wd * S.wd * .25 ? .3 + G.rnd() * 1.2 : -1 }
  if (k.wan >= 0 && G.t - G.stageT >= k.wan) {      // 乱跑：坦克还没开怪，自己先冲上去打（拉到怪）
    const e = nearestEnemy(G, u); if (!e || dist(u, e) > 900) { k.wan = -1; return false }
    if (!k.wanN) { k.wanN = 1; skMis(G, u, 'pull') }
    u.target = e.id; const A = CLS[u.cls].auto, rg = A && A.melee ? u.r + 30 : (CLS[u.cls].rng || 400) - 40;
    if (dist(u, e) - e.r > rg) moveTo(u, e.x, e.y, 4); else botAct(G, u, e, [e], true);
    return true;
  }
  return false;
}
/* 打着的时候每秒掷一次：要不要发呆（输出断档、治疗慢半拍、坦克走神），要不要站错地方 */
function skRoll(G, u, S, k) {
  const role = roleOf(u);
  if (k.idle <= 0) {
    const e = role === 'heal' ? S.hl : role === 'tank' ? S.tk : S.dp, rate = role === 'heal' ? .08 : role === 'tank' ? .04 : .06;
    if (G.rnd() < e * e * rate * SK_HARD) { k.idle = (role === 'heal' ? (1.2 + G.rnd() * 2.5) * (.5 + e) : (1 + G.rnd() * 2.2) * (.6 + e)); skMis(G, u, 'gap') }
  }
  if (k.pos <= 0 && role !== 'heal') {
    const e = role === 'tank' ? S.tk : S.wd, rate = role === 'tank' ? .03 : .025;
    if (G.rnd() < e * e * rate * SK_HARD && G.boss && G.boss.alive && G.boss.combat) k.pos = 2.5 + G.rnd() * 2;
  }
}
/* botAct 开头：发呆的时候这一拍不出手。治疗还有「慢半拍」：有人血掉下来（不到六成）以后，要过一会儿才反应过来去加（水平越差越慢）；血回到七成以上算这一下过去了 */
function skillHold(G, u) {
  const k = u.ai.sk; if (!k) return false; if (k.idle > 0) return true;
  if (roleOf(u) !== 'heal') return false;
  let low = 1; for (const p of G.party) if (p.alive && !(p.swal > 0)) low = Math.min(low, p.hp / p.hpMax);
  if (low >= .7) { k.hd = 0; return false } if (low >= .6 && !k.hd) return false;
  if (!k.hd) { const e = skillOf(u).hl; k.hd = G.t + e * e * (1.5 + G.rnd() * 4.5) * SK_HARD }
  return G.t < k.hd;
}
/* 躲红圈：第一次发现脚下有圈时多算的反应时间（秒） */
function skillReact(G, u) { const e = skillOf(u).re; return SK_HARD * (e * e * (.5 + G.rnd() * 1.2) + (G.rnd() < e * e * .5 ? .6 + G.rnd() * .8 : 0)) }
/* 站位以后：站错地方的那几秒——坦克站到大家那一边（首领的脸就冲着大家），输出站到首领正面 */
function skillPos(G, u, tg, A, still) {
  const k = u.ai.sk; if (!k || !(k.pos > 0)) return still;
  const B = A && A.kind === 'boss' && A.alive ? A : null; if (!B) return still;
  const g = { x: 0, y: 0, r: u.r };
  if (u === G.tank) { let cx = 0, cy = 0, n = 0; for (const p of G.party) if (p.alive && p !== u) { cx += p.x; cy += p.y; n++ } if (!n) return still; const dx = cx / n - B.x, dy = cy / n - B.y, l = len2(dx, dy) || 1; g.x = B.x + dx / l * (B.r + u.r + 8); g.y = B.y + dy / l * (B.r + u.r + 8) }
  else { const d = CLS[u.cls].auto && CLS[u.cls].auto.melee ? B.r + u.r + 10 : 190; g.x = B.x + dcos(B.face) * d; g.y = B.y + dsin(B.face) * d }
  clampB(G, g); u.mx = u.my = 0; u.ai.goal = null; return moveTo(u, g.x, g.y, 10);
}
/* 打断：这一下归谁断（在会打断、技能好了的电脑里挑一个），他会晚多少、漏不漏；别人只在最后关头偶尔补一下。玩家的那一下照旧 */
function skillIntr(G, u, I, e, fr) {
  if (I.who !== 'bots') return I.backup > 0 && fr >= I.backup ? e : null;
  if (I.skW === undefined) {
    const ok = p => p.alive && p.kind === 'bot' && p.skill !== undefined && INTR_SK[p.cls] && p.sk.indexOf(INTR_SK[p.cls]) >= 0 && !(p.cds[INTR_SK[p.cls]] > 0);
    const c = G.party.filter(ok), w = c.length ? c[Math.floor(G.rnd() * c.length)] : null; I.skW = w ? w.id : 0; I.skB = {};
    if (w) { const s = skillOf(w); I.skAt = I.at + s.it * (.1 + G.rnd() * .5); I.skMiss = G.rnd() < (.02 + Math.pow(s.it, 1.5) * .5) * SK_HARD }
  }
  if (u.id === I.skW) return !I.skMiss && fr >= I.skAt ? e : null;
  let b = I.skB[u.id]; if (b === undefined) b = I.skB[u.id] = G.rnd() < .55 * (1 - skillOf(u).it) ? .86 + G.rnd() * .08 : 2;
  return fr >= b ? e : null;
}
/* 机制：mechDuty 照常算出该干什么，再看这个人反应过来没有。一个「活」从出现到消失（中间断开 0.6 秒以内算同一个）只掷一次：
   大多时候晚一点（水平越差越晚），少数时候这一下整个没反应过来（最多 12 秒），其中一半是做反了——身上点了名还往人堆里跑 */
function skillDuty(G, u) {
  G.skD = 1; const md = mechDuty(G, u); G.skD = 0;
  const S = skillOf(u), k = skState(u), d = k.d || (k.d = { on: 0, t0: 0, last: -9, late: 0, wrong: 0, forgot: 0 });
  if (!md) { if (d.on && G.t - d.last > .6) d.on = 0; return 0 }
  d.last = G.t;
  if (!d.on) { d.on = 1; d.t0 = G.t; const e = S.me; if (G.rnd() < (.01 + e * e * .75) * SK_HARD) { d.late = 12; d.wrong = G.rnd() < .5 ? 1 : 0; d.forgot = 1 } else { d.late = e * e * (.6 + G.rnd() * 3) * SK_HARD; d.wrong = 0; d.forgot = 0 } }
  if (G.t - d.t0 >= d.late) return md;
  u.mx = u.my = 0;      // 还没反应过来：照平常打
  if (d.wrong && skMarked(G, u)) { let cx = 0, cy = 0, n = 0; for (const p of G.party) if (p.alive && p !== u) { cx += p.x; cy += p.y; n++ } if (n && !moveTo(u, cx / n, cy / n, 24)) return 1 }
  return 0;
}
const skLate = (G, u) => { const k = u.ai && u.ai.sk, d = k && k.d; return !!d && d.on && G.t - d.t0 < d.late };
/* 身上有点名：火引、火婴追着、噬义、坍缩、桎梏、潜渊、喷泥 */
function skMarked(G, u) {
  if (G.marks && G.marks.some(m => m.id === u.id)) return true;
  const R = G.r3; if (R && ((R.splits || []).some(m => m.id === u.id) || (R.gather && R.gather.id === u.id))) return true;
  const M4 = G.m4; if (M4 && ((M4.chain && (M4.chain.a === u.id || M4.chain.b === u.id)) || (M4.dive && M4.dive.v === u.id))) return true;      /* 黑水玄宫：桎梏、潜渊 */
  const M7 = G.m7; if (M7 && (M7.teth.some(T => T.a === u.id || T.b === u.id) || (M7.gore && M7.gore.c === u.id))) return true;      /* 天倾墟：连着羽线、被派去接抵角 */
  const Y = G.yd; if (Y && Y.sludge && Y.sludge.id === u.id) return true;      /* 幽都狱（乙）：喷泥点了名 */
  for (const w of G.units) if (w.alive && w.def && w.def.orb && w.orbT === u.id) return true;
  return false;
}
/* 记一次失误；有水平的电脑犯了错报一个 oops 事件（画面上头顶冒一句） */
function skMis(G, u, why) { const m = u.mis || (u.mis = { hit: 0, intr: 0, die: 0, gap: 0, pull: 0 }); m[why] = (m[why] || 0) + 1; if (u.skill !== undefined && u.kind === 'bot' && why !== 'gap') ev(G, { k: 'oops', u: u.id, why }) }
function skLateMis(G) { for (const u of G.party) if (u.alive && u.skill !== undefined && skLate(G, u)) skMis(G, u, 'hit') }
/* 每拍最后：漏了的打断记在该断的人头上；吃了机制、倒下的记一笔。只数数 */
function skillTick(G, dt) {
  const I = G.intr;
  if (I && !I.done && !I.skR) { const e = G.byId[I.eid];
    if (!e || !e.alive) I.skR = 1;
    else if (e.bc && e.bc.intr) { I.skP = e.bc.t / e.bc.dur; I.skDur = e.bc.dur }
    else { I.skR = 1; if ((I.skP || 0) + TICK / (I.skDur || 1) >= .995) { const w = I.who === 'player' ? G.player : I.skW ? G.byId[I.skW] : null; if (w) skMis(G, w, 'intr') } } }      // 读到头了还没人断（被晕掉、它死了都不算）
  if (G.opts.noev) return;
  let kind = '';
  for (let i = 0, n = G.ev.length; i < n; i++) {
    const e = G.ev[i]; if (e.sk) continue; e.sk = 1;
    switch (e.k) {
      case 'boom': kind = e.kind || ''; break;
      case 'dmg': if (e.av) { const t = G.byId[e.t]; if (t && t.team === 0 && !(kind === 'cone' && skIsTank(G, t))) skMis(G, t, 'hit') } break;      // 坦克吃首领正面的扇形是本分，不算
      case 'losHit': case 'halfHit': case 'beamHit': case 'galeHit': case 'danceHit': case 'inhaleHit': { const t = G.byId[e.t]; if (t && t.team === 0) skMis(G, t, 'hit') } break;
      case 'brandBoom': if (e.n) { const t = G.byId[e.u]; if (t) skMis(G, t, 'hit') } break;      // 带着火没跑开，炸到了旁人
      case 'orbBoom': if (e.hit) { let b = null, bd = 1e9; for (const p of G.party) if (p.alive) { const d = len2(p.x - e.x, p.y - e.y); if (d < bd) { bd = d; b = p } } if (b) skMis(G, b, 'hit') } break;      // 火婴撞到人
      case 'spreadBoom': if (e.bad) skLateMis(G); break;
      case 'splitBoom': if (e.n < e.need) skLateMis(G); break;
      case 'gatherBoom': if (e.n < 7) skLateMis(G); break;
      case 'soaked': if (e.n < 3) skLateMis(G); break;
      case 'padBoom': skLateMis(G); break;
      case 'die': { const t = G.byId[e.u]; if (t && t.team === 0) skMis(G, t, 'die') } break;
      /* 黑水玄宫（23_mech4.js）：羽刺、潜渊是地上的圈，上面已经数了；这里是它自己的几样 */
      case 'm4spike': kind = ''; break;
      case 'm4shackleHit': for (const id of e.ids || []) { const t = G.byId[id]; if (t) skMis(G, t, 'hit') } break;      // 锁在一起没拉开
      case 'm4leak': { const b = G.m4 && G.m4.beam; if (b && !b.skB) { b.skB = 1; const t = G.byId[b.by]; if (t) skMis(G, t, 'hit') } } break;      // 药光没人挡：记在派去挡的人头上（一次药光只记一次）
      case 'm4drain': case 'm4pounce': skLateMis(G); break;      // 被迷住的人没人拉、幻身没找到真身：记在正「没反应过来」的人头上
      case 'm7hit': { const t = G.byId[e.t]; if (t && t.team === 0) skMis(G, t, 'hit') } break;      /* 天倾墟（23_mech7.js）：抵角冲到了不是坦克的人、站在冲的路上、坠海时没出来、线没做对 */
      /* 幽都狱第二步（乙，23_raid2.js）：撞墙、没躲到羽毛后、脸朝着四目、自号时在读条记在本人头上；喷泥线上人不够、双首齐啄副坦没过来、小鼍爬到了记在正「没反应过来」的人头上 */
      case 'ydWall': case 'ydBurn': case 'ydGazeHit': case 'ydScreamHit': { const t = G.byId[e.t]; if (t && t.team === 0) skMis(G, t, 'hit') } break;
      case 'ydSludgeBoom': if (e.n < e.need) skLateMis(G); break;
      case 'ydTwinHit': if (e.tk < 2) skLateMis(G); break;
      case 'ydEat': skLateMis(G); break;
    }
  }
}
/* ---------- 换人 ---------- */
/* 把场上一个电脑队友整个换成另一个人。s 是 botSheet 那样的一张表，可以多带：skill（水平）、gear（{look, eq} 一身装备）、soc（癸的模拟玩家序号）、il（装等，只给界面看）。
   同一个单位对象：id、在 G.party 里的位置、HUD 的格子、G.tank / G.tanks / G.heals 里的引用都不变 */
function crewSet(G, u, s) {
  const C = CLS[s.cls];
  Object.assign(u, { cls: s.cls, name: s.name, lv: s.lv, race: s.race || 'human', fac: s.fac || u.fac, gear: s.gear || null, r: C.r, spd: C.spd, hp: s.hpMax, hpMax: s.hpMax, armor: s.armor, crit: s.crit, pow: s.pow, thr: C.thr,
    res: C.res ? (C.res.n === '怒气' ? 0 : C.res.max) : 0, resMax: C.res ? C.res.max : 0, resRegen: C.res ? C.res.regen : 0, rageK: 1, sk: s.sk.slice(), mods: s.mods || {}, flags: s.flags || {}, pot: 0,
    cds: {}, gcd: 0, cast: null, queue: null, buffs: [], shield: 0, stk: null, cp: 0, hot: 0, steady: 0, dash: null, swing: null, stun: 0, act: '', actT: 9, target: 0, ftarget: 0, chase: null, pick: 0,
    dmg: 0, heal: 0, taken: 0, mis: null, skill: s.skill, skp: null, soc: s.soc, il: s.il, alive: true, deadT: 0 });
  heroExtra(G, u, s); u.ai.goal = null; u.ai.dz = 0; u.ai.sk = null; u.ai.walkIn = null; u.ai.flee = null;
  return u;
}
/* 入口：团本大地图以后可以在 G.door 写复活点 / 入口；没写就是场地南边正中 */
function crewDoor(G) { if (G.door) return G.door; const B = G.bounds; return B.t === 'c' ? { x: 0, y: B.r - 36 } : { x: 0, y: B.h / 2 - 36 } }
/* 新来的人从入口跑进来，跑到队伍边上（不在打的时候；打起来就直接上） */
function crewEnter(G, u) {
  const D = crewDoor(G); let cx = 0, cy = 0, n = 0; for (const p of G.party) if (p !== u && p.alive) { cx += p.x; cy += p.y; n++ }
  u.x = u.px = D.x; u.y = u.py = D.y; u.face = -PI / 2; clampB(G, u); u.px = u.x; u.py = u.y;
  if (n) { const g = { x: cx / n + (u.id % 3 - 1) * 40, y: cy / n + 46, r: u.r }; clampB(G, g); u.ai.walkIn = { x: g.x, y: g.y } }
  return u;
}
