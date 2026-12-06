/* ================= 存档、养成、抽卡、挂机（纯逻辑） ================= */
const SAVE_KEY = 'shq_v1';
const DAY = 86400000, HOUR = 3600000;
const dayIdx = t => Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / DAY);

function newState(now) {
  return {
    v: 1, created: now, lv: 1, lq: 0, fu: 10, soul: 0, cleared: 0,
    owned: { lili: { star: 1, cp: 0, at: now }, xingxing: { star: 1, cp: 0, at: now }, lushu: { star: 1, cp: 0, at: now } },
    team: ['lili', null, 'xingxing', 'lushu', null],
    p10: 0, p60: 0, wish: null, pulls: 0, firstTen: false,
    idleT: now, fuFrac: 0, freeN: 1, freeDay: dayIdx(now),
    ms: {}, tut: {}, fight: 0, wins: 0, gods: 0,
    set: { spd: 1, sfx: 1, bgm: 1, fast: 0 },
  };
}

/* ---------- 卡池 ---------- */
function poolKeys(S) {
  const a = CH[0].pool.slice();
  if (S.cleared >= PER_CH) { a.push(CH[0].boss); a.push(...CH[1].pool); }
  if (S.cleared >= PER_CH * 2) a.push(CH[1].boss);
  return a;
}
// 打赢这一关之后卡池会多出谁
function poolGain(before, after) { const s0 = new Set(poolKeys({ cleared: before })); return poolKeys({ cleared: after }).filter(k => !s0.has(k)); }

/* ---------- 加成 ---------- */
function dexBonus(S) { let s = 0; for (const k in S.owned) s += NUM.dex[BK[k].r]; return s; }
function bondOf(team) {
  const c = {}; for (const k of team) if (k) { const j = BK[k].jing; c[j] = (c[j] || 0) + 1; }
  let best = 0, bj = null; for (const j in c) if (c[j] > best) { best = c[j]; bj = j; }
  const v = best >= 5 ? NUM.bondB : best >= 3 ? NUM.bondA : 0;
  return { j: bj, n: best, v };
}
function teamSpecs(S, team = S.team) {
  return team.map(k => k ? { k, lv: S.lv, star: S.owned[k].star } : null);
}
function teamBonus(S, team = S.team) {
  const d = dexBonus(S), bd = bondOf(team);
  return team.map(k => k ? { hp: d + bd.v, atk: d + bd.v, def: d } : null);
}
function teamPower(S, team = S.team) {
  const sp = teamSpecs(S, team), bo = teamBonus(S, team); let p = 0;
  sp.forEach((s, i) => { if (s) p += power(unitStats(s, bo[i])); }); return p;
}
function beastPower(S, k) { const o = S.owned[k]; return power(unitStats({ k, lv: S.lv, star: o ? o.star : 1 }, { hp: dexBonus(S), atk: dexBonus(S), def: dexBonus(S) })); }
// 一键上阵：挑最强的5只，守在前排
function autoTeam(S) {
  const ks = Object.keys(S.owned).sort((a, b) => beastPower(S, b) - beastPower(S, a));
  let pick = ks.slice(0, 5);
  // 试试凑同一经的羁绊，凑上了更强就用
  for (const j of Object.keys(JING)) {
    const same = ks.filter(k => BK[k].jing === j), other = ks.filter(k => BK[k].jing !== j);
    for (const n of [5, 3]) {
      if (same.length < n) continue;
      const alt = same.slice(0, n).concat(other.slice(0, 5 - n));
      if (teamPower(S, arrange(alt)) > teamPower(S, arrange(pick)) * 1.001) pick = alt;
    }
  }
  return arrange(pick);
}
function arrange(ks) {
  const sc = k => (BK[k].role === '守' ? 1e9 : 0) + unitStats({ k, lv: 1, star: 1 }, {}).hp;
  const s = ks.slice().sort((a, b) => sc(b) - sc(a));
  const t = [s[0] || null, s[1] || null, s[2] || null, s[3] || null, s[4] || null];
  return t;
}

/* ---------- 抽卡 ---------- */
function rollOne(S, R, forceJiuwei) {
  const pool = poolKeys(S);
  S.p10++; S.p60++; S.pulls++;
  let r;
  if (S.p60 >= NUM.pity60) r = 2;
  else { const x = R(); r = x < NUM.rate[2] ? 2 : x < NUM.rate[2] + NUM.rate[1] ? 1 : 0; if (r === 0 && S.p10 >= NUM.pity10) r = 1; }
  if (forceJiuwei) r = 1;
  let ks = pool.filter(k => BK[k].r === r); while (!ks.length && r > 0) { r--; ks = pool.filter(k => BK[k].r === r); }
  let k = ks[Math.floor(R() * ks.length)];
  if (forceJiuwei) k = 'jiuwei';
  if (r === 2 && S.wish && ks.includes(S.wish) && R() < NUM.wish) k = S.wish;
  if (r >= 1) S.p10 = 0; if (r === 2) { S.p60 = 0; S.gods++; }
  return k;
}
function grant(S, k, now) {
  const o = S.owned[k], b = BK[k];
  if (!o) { S.owned[k] = { star: 1, cp: 0, at: now }; return { k, t: 'new', star: 1 }; }
  if (o.star < 5) {
    o.cp++; const before = o.star;
    while (o.star < 5 && o.cp >= NUM.starNeed[o.star]) { o.cp -= NUM.starNeed[o.star]; o.star++; }
    return { k, t: o.star > before ? 'up' : 'cp', star: o.star, from: before, cp: o.cp, need: o.star < 5 ? NUM.starNeed[o.star] : 0 };
  }
  S.soul += RAR[b.r].soul; return { k, t: 'soul', v: RAR[b.r].soul, star: 5 };
}
function pull(S, n, R, now) {
  const cost = n; if (S.fu < cost) return null;
  S.fu -= cost; const out = [];
  let force = -1;
  if (n === 10 && !S.firstTen) { S.firstTen = true; if (!S.owned.jiuwei) force = 3 + Math.floor(R() * 6); }
  for (let i = 0; i < n; i++) { const k = rollOne(S, R, i === force); out.push(grant(S, k, now)); }
  out.ms = checkMilestones(S);
  return out;
}
function exchange(S, k, now) {
  const c = NUM.soulCost[BK[k].r]; if (S.soul < c) return null;
  const o = S.owned[k]; if (o && o.star >= 5) return null;
  S.soul -= c; return grant(S, k, now);
}
const MILESTONES = [5, 10, 15];
function checkMilestones(S) {
  const n = Object.keys(S.owned).length, got = [];
  for (const m of MILESTONES) if (n >= m && !S.ms['d' + m]) { S.ms['d' + m] = 1; S.fu += 10; got.push(m); }
  return got;
}
// 心愿：只能选卡池里已经出现的神兽
function wishOptions(S) { return poolKeys(S).filter(k => BK[k].r === 2); }

/* ---------- 契约等级 ---------- */
function canLevel(S) { return S.lv < NUM.maxLv && S.lq >= lvCost(S.lv); }
function levelUp(S, max) { let n = 0; while (canLevel(S) && (max || n < 1)) { S.lq -= lvCost(S.lv); S.lv++; n++; } return n; }

/* ---------- 挂机 ---------- */
function idleRate(S) { return NUM.idleHr * stageReward(Math.max(1, S.cleared)); } // 每小时灵气
function idlePending(S, now) {
  const mul = S.set.fast ? 30 : 1;
  const h = Math.min(NUM.idleCap, Math.max(0, (now - S.idleT) / HOUR * mul));
  const fuF = S.fuFrac + h / NUM.idleFuHr;
  return { h, lq: Math.floor(h * idleRate(S)), fu: Math.floor(fuF), fuF, full: h >= NUM.idleCap };
}
function claimIdle(S, now) {
  const p = idlePending(S, now); S.lq += p.lq; S.fu += p.fu; S.fuFrac = p.fuF - p.fu; S.idleT = now; return p;
}
/* ---------- 每日免费抽 ---------- */
function refreshFree(S, now) {
  const d = dayIdx(now);
  if (d > S.freeDay) { S.freeN = Math.min(NUM.freeCap, S.freeN + (d - S.freeDay)); S.freeDay = d; }
}
function useFree(S, R, now) {
  refreshFree(S, now); if (S.freeN < 1) return null;
  S.freeN--; S.fu += 1; return pull(S, 1, R, now);
}
/* ---------- 打关 ---------- */
function stageBattle(S, opt = {}) {
  const s = S.cleared + 1;
  return makeBattle(teamSpecs(S), enemyTeam(s), { bonusA: teamBonus(S), seed: opt.seed, limit: opt.limit });
}
function winStage(S) {
  const s = S.cleared + 1, before = S.cleared;
  S.cleared = s; S.lq += stageReward(s); S.fu += fuReward(s); S.wins++;
  return { s, lq: stageReward(s), fu: fuReward(s), gain: poolGain(before, s) };
}
function enemyPower(s) { const t = enemyTeam(s); let p = 0; for (const u of t) p += power(unitStats(u, {})); return p; }
