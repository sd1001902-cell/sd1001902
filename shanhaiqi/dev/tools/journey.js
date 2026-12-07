// 从新号开始，照「每天上线一次」的玩法自动玩下去，看每一章是第几天打完的、打完时手里是什么水平。node tools/journey.js [天数] [种子]
// 每天：领十二小时挂机 → 抽卡 → 配队配御魂、强化、进阶、升技能 → 推主线推到卡住 → 悬赏、讨伐、演武、山海游、相柳之渊、秘境 → 再推一次
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['core.js', 'data.js', 'grid.js', 'kits.js', 'foes.js', 'more.js', 'game.js', 'modes.js'].map(f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8')).join('\n');
let seed = +process.argv[3] || 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const M2 = Object.create(Math); M2.random = rnd; for (const k of Object.getOwnPropertyNames(Math)) if (k !== 'random') M2[k] = Math[k];
const ctx = { console, Math: M2, localStorage: { getItem() { return null; }, setItem() { } } }; vm.createContext(ctx);
vm.runInContext(src + `\nthis.API={get S(){return S},init(){S=newState();daily3();},makeGrid,rng,mainStage,MAIN_N,G3,spec3,bestTeam,pull3,canAdv,doAdv,canSkill,doSkill,buyYin,advNeed,soulAuto,soulUp,soulCost,soulBreak,soulScore,winMain,soulStage,winSoul,soulOpenAt,SOUL_OPEN,SOUL_FN,soulGift,landStage,winLand,hellStage,winHell,HELL_N,HELL_ON,mainHellStage,winMainH,towerStage,winTower,TOWER_N,abyssStage,winAbyss,bountyStage,winBounty,raidStage,raidScore,winRaid,RAID_OPEN,RAID_TRY,arenaFoe,endArena,ARENA_OPEN,ARENA_TRY,arenaTier,ARENA_N,rogueNew,rogueStage,rogueSpec,endRogue,roguePick,ROGUE_OPEN,rogueAlive,idleRate,addExp,addMats,KITS,BK,MAT_K,gearOf,power3,CH3};`, ctx);
const A = ctx.API, DAYS = +process.argv[2] || 40; A.init(); const S = A.S;
const foeOf = st => st.team.map(s => ({ ...s, lv: st.lv, mul: st.mul, hpx: (s.hpx || 1) * (st.hpx || 1) }));
const battle = (st, team, opt) => A.makeGrid((team || S.team).map(A.spec3), foeOf(st), Object.assign({ rnd: A.rng(Math.floor(rnd() * 1e9)), env: st.env }, opt)).run();
// 秘境这一次打哪一处：开了炼狱的先紧着「精」少的；没开的看材料少的
const landPick = () => A.MAT_K.slice().sort((a, b) => (A.HELL_ON && S.land[a] >= 10 ? S.rare[a] * 6 : S.mats[a]) - (A.HELL_ON && S.land[b] >= 10 ? S.rare[b] * 6 : S.mats[b]))[0];
function prep() {   // 抽卡、配队、御魂、进阶、技能
  while (S.free > 0) A.pull3(1, true); while (S.fu >= 10) A.pull3(10);
  for (let g = 0; g < 3; g++) for (const k of Object.keys(S.own)) { while (A.canAdv(k)) A.doAdv(k); }
  S.team = A.bestTeam();
  for (const t of S.team) { const n = A.advNeed(t.k); if (n && S.own[t.k].yin < n.yin && S.hun >= n.hun * 2) A.buyYin(t.k); while (A.canAdv(t.k)) A.doAdv(t.k); }
  for (const t of S.team) for (const i of [2, 1, 0]) while (A.canSkill(t.k, i) && S.own[t.k].sl[i] < S.own[t.k].adv + 2) A.doSkill(t.k, i);
  if (S.main >= A.SOUL_OPEN) { if (!S.soulGift) A.soulGift(); for (const t of S.team.slice().sort((x, y) => A.power3(y.k) - A.power3(x.k))) A.soulAuto(t.k);
    for (let g = 0; g < 400; g++) { const L = S.souls.filter(p => p.on && S.team.some(t => t.k === p.on) && p.lv < 15).sort((a, b) => a.lv - b.lv || b.star - a.star); if (!L.length || S.yu < A.soulCost(L[0])) break; A.soulUp(L[0].id); }
    const top = Math.max(1, ...S.souls.map(p => p.star)); A.soulBreak(S.souls.filter(p => !p.on && (p.lv || p.star <= top - 2)).map(p => p.id)); if (S.souls.length > 200) A.soulBreak(S.souls.filter(p => !p.on).slice(0, 80).map(p => p.id));
    for (let g = 0; g < 400; g++) { const L = S.souls.filter(p => p.on && S.team.some(t => t.k === p.on) && p.lv < 15).sort((a, b) => a.lv - b.lv || b.star - a.star); if (!L.length || S.yu < A.soulCost(L[0])) break; A.soulUp(L[0].id); } } }
function push() { let fail = 0; while (S.main < A.MAIN_N && fail < 3) { const st = A.mainStage(S.main); if (battle(st).win) { A.winMain(S.main); fail = 0; if (S.main % 5 === 0) prep(); } else fail++; }
  if (S.main >= A.MAIN_N) { fail = 0; while (S.mainH < A.MAIN_N && fail < 3) { if (battle(A.mainHellStage(S.mainH)).win) { A.winMainH(S.mainH); fail = 0; if (S.mainH % 5 === 0) prep(); } else fail++; } } }   // 主线打完接着推炼狱
function side() {
  if (S.main >= 10) { for (let i = 0; i < 3; i++) if (!S.bounty[i]) for (let q = 0; q < 2; q++) if (battle(A.bountyStage(i)).win) { A.winBounty(i); break; } let f = 0; while (S.tower < A.TOWER_N && f < 2) { if (battle(A.towerStage(S.tower)).win) A.winTower(S.tower); else f++; } }
  if (S.main >= 30) { let f = 0; while (f < 2) { if (battle(A.abyssStage(S.abyss)).win) A.winAbyss(S.abyss); else f++; } }
  if (S.main >= A.RAID_OPEN) while (S.raid.left > 0) { const st = A.raidStage(); A.winRaid(A.raidScore(battle(st, null, { maxTurn: st.maxTurn, raid: 1 }))); }
  if (S.main >= A.ARENA_OPEN) while (S.arena.left > 0) { const i = rnd() < .5 ? 1 : 2, st = A.arenaFoe(i); A.endArena(i, battle(st).win); }
  if (S.main >= A.ROGUE_OPEN) { A.rogueNew(); const G = S.rogue; let g = 0; while (!G.over && g++ < 40) { if (!G.team.length) G.team = A.bestTeam(A.rogueAlive); if (!G.team.length) break; const st = A.rogueStage(G.node), B = A.makeGrid(G.team.map(A.rogueSpec), foeOf(st), { rnd: A.rng(Math.floor(rnd() * 1e9)) }).run(); A.endRogue(B.win, B); if (G.pick) A.roguePick(['rev', 'heal', 'atk', 'regen', 'hp', 'crit', 'def', 'cdmg', 'spd', 'sh', 'rage'].find(k => G.pick.includes(k))); } }
  // 次数：开了御魂以后大半给相柳之渊，剩下的打秘境
  if (S.main >= A.SOUL_OPEN) { let f = 0; while (S.stry > 0 && S.soulF < A.SOUL_FN && S.main >= A.soulOpenAt(S.soulF) && f < 2) { if (battle(A.soulStage(S.soulF)).win) A.winSoul(S.soulF); else { f++; S.stry--; } } S.soulWant = ['dansu', 'jinyu', 'zhuyu', 'wenyu', 'jiaguo'][Math.floor(rnd() * 5)]; while (S.stry > 0 && S.soulF > 0) A.winSoul(S.soulF - 1); }
  const hf = {};   // 今天这一处的炼狱下一层试过、没打过
  if (S.main >= 4) while (S.tries > 0) { const mk = landPick(), L = Math.min(9, S.land[mk]);
    if (A.HELL_ON && S.land[mk] >= 10) { const n = S.hell[mk]; if (n < A.HELL_N && !hf[mk] && (battle(A.hellStage(mk, n)).win || battle(A.hellStage(mk, n)).win)) A.winHell(mk, n); else { hf[mk] = 1; if (n > 0) A.winHell(mk, n - 1); else A.winLand(mk, 9); } }
    else if (L < 10 && S.land[mk] < 10 && battle(A.landStage(mk, L)).win) A.winLand(mk, L); else if (S.land[mk] > 0) A.winLand(mk, Math.min(9, S.land[mk] - 1)); else S.tries--; } }
const PACEMODE = process.argv[4] === 'pace';
// 进度表：第几天结束时打完第几章
const PACE = [0, 3, 4, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 10, 11, 11, 11, 12, 12, 12, 13, 13, 13, 14, 14, 14, 14, 15];
const qOf = d => d < PACE.length ? PACE[d] : Math.min(16, 15 + (d - 28) / 12), towerAt = q => Math.min(A.TOWER_N, Math.round(q <= 3 ? Math.max(0, 15 * (q - 1)) : 30 + (q - 3) / 13 * 270)), abyssAt = q => Math.max(0, Math.round((q - 3) * 7));
const snaps = {};
function sidePace(d) { const q = qOf(d);
  if (S.main >= 10) { for (let i = 0; i < 3; i++) if (!S.bounty[i]) A.winBounty(i); while (S.tower < towerAt(q)) A.winTower(S.tower); }
  if (S.main >= 30) while (S.abyss < abyssAt(q)) A.winAbyss(S.abyss);
  if (S.main >= A.RAID_OPEN) while (S.raid.left > 0) { const st = A.raidStage(); A.winRaid(A.raidScore(battle(st, null, { maxTurn: st.maxTurn, raid: 1 }))); }
  if (S.main >= A.ARENA_OPEN) while (S.arena.left > 0) { const i = rnd() < .5 ? 1 : 2, st = A.arenaFoe(i); A.endArena(i, battle(st).win); }
  if (S.main >= A.ROGUE_OPEN) { A.rogueNew(); const G = S.rogue; let g = 0; while (!G.over && g++ < 40) { if (!G.team.length) G.team = A.bestTeam(A.rogueAlive); if (!G.team.length) break; const st = A.rogueStage(G.node), B = A.makeGrid(G.team.map(A.rogueSpec), foeOf(st), { rnd: A.rng(Math.floor(rnd() * 1e9)) }).run(); A.endRogue(B.win, B); if (G.pick) A.roguePick(['rev', 'heal', 'atk', 'regen', 'hp', 'crit', 'def', 'cdmg', 'spd', 'sh', 'rage'].find(k => G.pick.includes(k))); } }
  if (S.main >= A.SOUL_OPEN) { while (S.stry > 0 && S.soulF < A.SOUL_FN && S.main >= A.soulOpenAt(S.soulF)) A.winSoul(S.soulF); S.soulWant = ['dansu', 'jinyu', 'zhuyu', 'wenyu', 'jiaguo'][Math.floor(rnd() * 5)]; while (S.stry > 0 && S.soulF > 0) A.winSoul(S.soulF - 1); }
  if (S.main >= 4) while (S.tries > 0) { const mk = landPick(); if (S.land[mk] < 10 && S.main >= 4 + S.land[mk] * 6) A.winLand(mk, S.land[mk]); else if (A.HELL_ON && S.land[mk] >= 10 && S.hell[mk] < A.HELL_N && q >= 7 + S.hell[mk] * .9) A.winHell(mk, S.hell[mk]); else if (A.HELL_ON && S.hell[mk] > 0) A.winHell(mk, S.hell[mk] - 1); else if (S.land[mk] > 0) A.winLand(mk, Math.min(9, S.land[mk] - 1)); else S.tries--; } }   // 照进度：打完第七章进炼狱，往后每多大半章下一层
function dayPace(d) { prep(); const cap = Math.min(15, Math.floor(qOf(d))); let did = 0;
  for (let c = Math.floor(S.main / 10); c < cap; c++) { if (c === cap - 1) { sidePace(d); prep(); did = 1; } snaps[c] = S.team.map(A.spec3); for (let j = 0; j < 10; j++) { A.winMain(S.main); if (j === 4) prep(); } prep(); }
  if (!did) { sidePace(d); prep(); } if (d === 34) snaps[15] = S.team.map(A.spec3); if (d === 40) snaps[16] = S.team.map(A.spec3); }
let lastCh = 0, DONE = 0; console.log('天 | 主线 级 | 塔 墟 渊 | 演武 讨伐 游 | 队伍（阶）｜御魂（平均星 +强化）｜ 符 玉屑 魂');
for (let d = 1; d <= DAYS; d++) {
  if (d > 1) { S.free = Math.min(A.G3.freeCap, S.free + 1); S.tries = Math.min(A.G3.tryCap, S.tries + A.G3.tryDay); S.stry = Math.min(A.G3.soulCap, S.stry + A.G3.soulDay); S.fu += A.G3.signFu; S.bounty = [0, 0, 0]; S.raid = { best: 0, got: 0, left: A.RAID_TRY }; S.arena.left = A.ARENA_TRY; if (S.main >= A.ARENA_OPEN) { const t = A.arenaTier(S.arena.r); S.fu += 1 + Math.floor(t / 2); S.yu += 30 + 20 * t; }
    const r = A.idleRate(); S.fu += Math.floor(12 * r.fu); S.yu += Math.floor(12 * r.yu); A.addMats(Math.floor(12 * r.mat)); A.addExp(Math.floor(12 * r.exp)); }
  if (PACEMODE) dayPace(d); else { prep(); push(); side(); prep(); push(); }
  const ws = S.souls.filter(p => p.on && S.team.some(t => t.k === p.on)), st = ws.length ? (ws.reduce((a, p) => a + p.star, 0) / ws.length).toFixed(1) : '-', sl = ws.length ? (ws.reduce((a, p) => a + p.lv, 0) / ws.length).toFixed(1) : '-';
  const ch = Math.floor(S.main / 10); if (!process.argv[5] && (!PACEMODE || d < 5 || d % 3 === 0 || d === DAYS)) { lastCh = ch; console.log(String(d).padStart(2), '|', (Math.floor(S.main / 10) + 1) + '之' + (S.main % 10 + 1), S.lv, '|', S.tower, S.abyss, S.soulF, '|', S.arena.r, (S.raid.best || 0).toFixed(1), S.rogue ? S.rogue.node : '-', '|', S.team.map(t => A.BK[t.k].n + S.own[t.k].adv).join(' '), '｜', st + '★', '+' + sl, '(' + ws.length + '件)', '｜', S.fu, S.yu, S.hun, ' 抽了', S.pulls, A.HELL_ON ? '｜主线炼狱 ' + (S.main >= A.MAIN_N ? (Math.floor(S.mainH / 10) + 1) + '之' + (S.mainH % 10 + 1) : '-') + ' 秘境炼狱 ' + A.MAT_K.map(k => S.hell[k]).join(' ') + ' 技能 ' + S.team.map(t => S.own[t.k].sl.join('')).join(' ') : ''); }
  if (S.main >= A.MAIN_N && !PACEMODE && !DONE) { DONE = 1; console.log('第', d, '天主线通关'); } }

if (PACEMODE) { const f = path.join(__dirname, '..', 'out', 'snap_' + (process.argv[3] || 7) + '.json'); fs.writeFileSync(f, JSON.stringify(snaps)); console.log('存了', f); }
