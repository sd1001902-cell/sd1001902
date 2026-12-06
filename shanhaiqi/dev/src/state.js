/* ================= 存档、主角等级、挂机、抽卡、觉醒、技能（纯逻辑） ================= */
const SAVE_KEY = 'shq_v2';
const DAY = 86400000, HOUR = 3600000;
const dayIdx = t => Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / DAY);
const NUM = {
  rate: [0.77, 0.20, 0.03], pity10: 10, pity60: 60,
  soulCost: [20, 60, 200], awCost: [15, 30, 50],
  maxLv: 120, exp0: 25, expG: 1.12,       // 升级经验：25×1.12^(L-1)
  stExp0: 34, stExpG: 1.105,              // 主线首通经验
  idleExpHr: 1.5,                         // 挂机1小时 ≈ 1.5关首通经验
  idleFuHr: .25, idleMatHr: 1.2, idleCap: 12,
  freeCap: 3, tryDay: 10, tryCap: 30,
};
const lvExp = L => Math.round(NUM.exp0 * Math.pow(NUM.expG, L - 1));
const stageExp = i => Math.round(NUM.stExp0 * Math.pow(NUM.stExpG, Math.max(0, i - 1)));
const mainFu = i => mainInfo(i).kind === 'boss' ? 3 : mainInfo(i).kind === 'elite' ? 2 : 1;

function newState(now) {
  return {
    v: 2, created: now, lv: 1, exp: 0, fu: 10, soul: 0, mats: { fire: 0, ice: 0, thunder: 0, wind: 0 },
    owned: { lili: { aw: 0, sl: 1, ul: 1, at: now }, xingxing: { aw: 0, sl: 1, ul: 1, at: now }, lushu: { aw: 0, sl: 1, ul: 1, at: now } },
    team: ['lili', null, 'xingxing', 'lushu', null], pend: {},
    main: 0, tower: 0, land: { fire: 0, ice: 0, thunder: 0, wind: 0 },
    p10: 0, p60: 0, pulls: 0, gods: 0, firstTen: false,
    idleT: now, fuFrac: 0, matFrac: 0, freeN: 1, freeDay: dayIdx(now), tries: NUM.tryDay, tryDay: dayIdx(now),
    seen: {}, tut: {}, wins: 0, story: {},
    set: { spd: 1, sfx: 1, bgm: 1, vol: .5, manual: 0, fast: 0 },
  };
}

/* ---------- 队伍 ---------- */
function ownSpec(S, k) { const o = S.owned[k]; return { k, lv: S.lv, aw: !!o.aw, sl: o.sl, ul: o.ul }; }
function teamSpecs(S, team = S.team) { return team.map(k => k ? ownSpec(S, k) : null); }
function teamPower(S, team = S.team) { let p = 0; for (const k of team) if (k) p += power(unitStats(ownSpec(S, k))); return p; }
function teamPowerOf(specs) { let p = 0; for (const s of specs) if (s) p += power(unitStats(s)); return p; }
function beastPower(S, k) { return power(unitStats(ownSpec(S, k))); }
// 一键上阵：挑最强的5只；最多两只坦、一只治疗不嫌多；坦站前排
function autoTeam(S) {
  const ks = Object.keys(S.owned).sort((a, b) => beastPower(S, b) - beastPower(S, a)), out = [];
  let tanks = 0, heal = 0;
  for (const k of ks) { const r = BK[k].role; if (r === '坦' && tanks >= 2) continue; if (r === '治疗' && heal >= 1) continue; out.push(k); if (r === '坦') tanks++; if (r === '治疗') heal++; if (out.length === 5) break; }
  for (const k of ks) { if (out.length >= 5) break; if (!out.includes(k)) out.push(k); }
  return arrange(out);
}
function arrange(ks) {
  const front = ks.filter(k => BK[k].role === '坦').concat(ks.filter(k => BK[k].role === '控制'), ks.filter(k => BK[k].role === '输出'), ks.filter(k => BK[k].role === '辅助'), ks.filter(k => BK[k].role === '治疗'));
  return [front[0] || null, front[1] || null, front[2] || null, front[3] || null, front[4] || null];
}

// 阵上有空位，就把还没上阵的最强的补上
function fillTeam(S) {
  for (let i = 0; i < 5; i++) if (!S.team[i]) { const c = Object.keys(S.owned).filter(k => !S.team.includes(k)).sort((a, b) => beastPower(S, b) - beastPower(S, a))[0]; if (c) S.team[i] = c; }
  S.team = arrange(S.team.filter(Boolean));
}
/* ---------- 主角等级 ---------- */
function addExp(S, v) { S.exp += v; let n = 0; while (S.lv < NUM.maxLv && S.exp >= lvExp(S.lv)) { S.exp -= lvExp(S.lv); S.lv++; n++; } return n; }

/* ---------- 挂机（按主线进度） ---------- */
function idleRate(S) { const p = Math.max(1, S.main); return { exp: NUM.idleExpHr * stageExp(p), fu: NUM.idleFuHr * (1 + S.main / 36), mat: NUM.idleMatHr * (1 + S.main / 24) }; }
function idlePending(S, now) {
  const mul = S.set.fast ? 30 : 1, h = Math.min(NUM.idleCap, Math.max(0, (now - S.idleT) / HOUR * mul)), r = idleRate(S);
  const fuF = S.fuFrac + h * r.fu, matF = S.matFrac + h * r.mat;
  return { h, exp: Math.floor(h * r.exp), fu: Math.floor(fuF), fuF, mat: Math.floor(matF), matF, full: h >= NUM.idleCap };
}
function claimIdle(S, now, R = Math.random) {
  const p = idlePending(S, now), up = addExp(S, p.exp);
  S.fu += p.fu; S.fuFrac = p.fuF - p.fu; S.matFrac = p.matF - p.mat; S.idleT = now;
  const got = { fire: 0, ice: 0, thunder: 0, wind: 0 };
  for (let i = 0; i < p.mat; i++) { const m = MAT_KEYS[Math.floor(R() * 4)]; S.mats[m]++; got[m]++; }
  return { ...p, up, got };
}

/* ---------- 每日：免费抽、秘境次数 ---------- */
function refreshDaily(S, now) {
  const d = dayIdx(now);
  if (d > S.freeDay) { S.freeN = Math.min(NUM.freeCap, S.freeN + (d - S.freeDay)); S.freeDay = d; }
  if (d > S.tryDay) { S.tries = Math.min(NUM.tryCap, S.tries + (d - S.tryDay) * NUM.tryDay); S.tryDay = d; }
}

/* ---------- 抽卡 ---------- */
function rollOne(S, R) {
  S.p10++; S.p60++; S.pulls++;
  let r;
  if (S.p60 >= NUM.pity60) r = 2;
  else { const x = R(); r = x < NUM.rate[2] ? 2 : x < NUM.rate[2] + NUM.rate[1] ? 1 : 0; if (r === 0 && S.p10 >= NUM.pity10) r = 1; }
  const ks = BEASTS.filter(b => b.r === r).map(b => b.k);
  const k = ks[Math.floor(R() * ks.length)];
  if (r >= 1) S.p10 = 0; if (r === 2) { S.p60 = 0; S.gods++; }
  return k;
}
// 拿到一张卡：新的收进图鉴；重复的变成「待升技能」，满了变兽魂
function grant(S, k, now) {
  const o = S.owned[k], b = BK[k];
  if (!o) { S.owned[k] = { aw: 0, sl: 1, ul: 1, at: now }; return { k, t: 'new' }; }
  if (skillRoom(S, k) > 0) { S.pend[k] = (S.pend[k] || 0) + 1; return { k, t: 'dup' }; }
  S.soul += RAR[b.r].soul; return { k, t: 'soul', v: RAR[b.r].soul };
}
// 还能升几级（技能+绝招，扣掉已经攒着没用的重复卡）
function skillRoom(S, k) { const o = S.owned[k]; return (5 - o.sl) + (5 - o.ul) - (S.pend[k] || 0); }
function pull(S, n, R, now) {
  if (S.fu < n) return null;
  S.fu -= n; const out = [];
  for (let i = 0; i < n; i++) out.push(grant(S, rollOne(S, R), now));
  return out;
}
function exchange(S, k, now) {
  const c = NUM.soulCost[BK[k].r]; if (S.soul < c) return null;
  if (S.owned[k] && skillRoom(S, k) <= 0) return null;
  S.soul -= c; return grant(S, k, now);
}
function useFree(S, R, now) { refreshDaily(S, now); if (S.freeN < 1) return null; S.freeN--; S.fu += 1; return pull(S, 1, R, now); }

/* ---------- 技能升级、觉醒 ---------- */
function upSkill(S, k, which) {
  const o = S.owned[k]; if (!o || !(S.pend[k] > 0)) return false;
  if (which === 'sl' && o.sl < 5) o.sl++; else if (which === 'ul' && o.ul < 5) o.ul++; else return false;
  S.pend[k]--; if (!S.pend[k]) delete S.pend[k]; return true;
}
function canAwaken(S, k) { const o = S.owned[k], b = BK[k]; return o && !o.aw && S.mats[b.mat] >= NUM.awCost[b.r]; }
function awaken(S, k) { if (!canAwaken(S, k)) return false; const b = BK[k]; S.mats[b.mat] -= NUM.awCost[b.r]; S.owned[k].aw = 1; return true; }

/* ---------- 打关 ---------- */
function mainBattle(S, opt = {}) { return makeBattle(teamSpecs(S), mainTeam(S.main + 1), opt); }
function winMain(S, now, R = Math.random) {
  const i = S.main + 1, info = mainInfo(i); S.main = i; S.wins++;
  const exp = stageExp(i), fu = mainFu(i); addExp(S, exp); S.fu += fu;
  const mats = {};
  if (info.j % 3 === 0) { const m = MAT_KEYS[Math.floor(R() * 4)]; S.mats[m] += 3; mats[m] = 3; }
  let gift = null;
  if (info.kind === 'boss') { S.fu += 10; gift = grant(S, info.ch.gift, now); fillTeam(S); }
  return { i, exp, fu: fu + (info.kind === 'boss' ? 10 : 0), mats, gift };
}
function towerBattle(S, opt = {}) { return makeBattle(teamSpecs(S), towerTeam(S.tower + 1), opt); }
function winTower(S, R = Math.random) {
  const f = S.tower + 1; S.tower = f; S.wins++;
  let fu = 1; const mats = {};
  if (TOWER_BOSS[f]) { fu = 10; for (let i = 0; i < 10; i++) { const m = MAT_KEYS[Math.floor(R() * 4)]; S.mats[m]++; mats[m] = (mats[m] || 0) + 1; } }
  S.fu += fu; return { f, fu, mats };
}
function landOpen(S) { return S.main >= 6; }
function towerOpen(S) { return S.main >= PER_CH; }
function landBattle(S, li, L, opt = {}) { return makeBattle(teamSpecs(S), landTeam(li, L), opt); }
function winLand(S, li, L, R = Math.random) {
  const land = LANDS[li], n = landDrop(L);
  S.tries--; S.mats[land.mat] += n; if (L > S.land[land.k]) S.land[land.k] = L;
  let fu = 0; if (R() < .15) { fu = 1; S.fu++; }
  return { n, mat: land.mat, fu };
}
function sweepLand(S, li, R = Math.random) { const L = S.land[LANDS[li].k]; if (!L || S.tries < 1) return null; return winLand(S, li, L, R); }
