// 整局模拟：第一次连玩60分钟，之后每天 8、13、20 点各上线一次（每次10分钟）
// 用法：node tools/sim.js [人数] [v]
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = {}; vm.createContext(ctx);
for (const f of ['core.js', 'data.js', 'battle.js', 'stages.js', 'state.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../src', f), 'utf8'), ctx, { filename: f });
if (process.env.NUM) vm.runInContext('Object.assign(NUM,' + process.env.NUM + ')', ctx);
const G = k => vm.runInContext(k, ctx);
const N = +process.argv[2] || 20, VERB = process.argv[3] === 'v';
const { newState, autoTeam, pull, claimIdle, useFree, refreshDaily, upSkill, awaken, canAwaken, mainBattle, winMain, towerBattle, winTower, landBattle, winLand, sweepLand, landOpen, towerOpen, rng, BK, LANDS, MAIN_N, TOWER_N, LAND_N, mainInfo, teamPower } =
  Object.fromEntries(['newState', 'autoTeam', 'pull', 'claimIdle', 'useFree', 'refreshDaily', 'upSkill', 'awaken', 'canAwaken', 'mainBattle', 'winMain', 'towerBattle', 'winTower', 'landBattle', 'winLand', 'sweepLand', 'landOpen', 'towerOpen', 'rng', 'BK', 'LANDS', 'MAIN_N', 'TOWER_N', 'LAND_N', 'mainInfo', 'teamPower'].map(k => [k, G(k)]));
const H = 3600000;
function* checkins(start) {
  yield { t: start, active: 60 };
  const d0 = new Date(start); d0.setHours(0, 0, 0, 0);
  for (let day = 0; day < 40; day++) for (const h of [8, 13, 20]) { const tt = d0.getTime() + day * 24 * H + h * H; if (tt > start + 70 * 60000) yield { t: tt, active: 10 }; }
}
const res = [], durs = [];
for (let p = 0; p < N; p++) {
  const R = rng(1000 + p * 77), start = new Date(2026, 11, 7, 19, 0).getTime(), S = newState(start);
  const mark = {}, tmark = {}; let fights = 0;
  const prep = now => {
    while (S.fu >= 10) pull(S, 10, R, now); while (S.fu >= 1) pull(S, 1, R, now);
    for (const k in S.pend) while (S.pend[k] > 0) { const o = S.owned[k]; if (!upSkill(S, k, o.ul <= o.sl ? 'ul' : 'sl')) break; }
    const ks = Object.keys(S.owned).sort((a, b) => BK[b].r - BK[a].r); for (const k of ks) awaken(S, k);
    S.team = autoTeam(S);
  };
  for (const ci of checkins(start)) {
    let now = ci.t; const end = now + ci.active * 60000;
    refreshDaily(S, now); claimIdle(S, now, R); while (useFree(S, R, now)) { } prep(now);
    // 主线
    let loss = 0;
    while (S.main < MAIN_N && loss < 2 && now < end + 5 * 60000) {
      const B = mainBattle(S, { seed: Math.floor(R() * 1e9) }); fights++; const w = B.run(); durs.push([B.turn, w]); now += 35000;
      if (w) { winMain(S, now, R); loss = 0; prep(now); if (!mark[S.main]) mark[S.main] = { t: (now - start) / H, lv: S.lv, pulls: S.pulls, aw: Object.values(S.owned).filter(o => o.aw).length }; } else loss++;
    }
    // 不周山
    loss = 0;
    while (towerOpen(S) && S.tower < TOWER_N && loss < 2) { const B = towerBattle(S, { seed: Math.floor(R() * 1e9) }); const w = B.run(); now += 35000; if (w) { winTower(S, R); prep(now); if (!tmark[S.tower]) tmark[S.tower] = { t: (now - start) / H, lv: S.lv }; } else loss++; }
    // 秘境：缺什么材料刷什么，能打下一层就打，打不过就扫荡
    if (landOpen(S)) {
      while (S.tries > 0) {
        const need = Object.keys(S.owned).filter(k => !S.owned[k].aw).sort((a, b) => BK[b].r - BK[a].r)[0];
        const mat = need ? BK[need].mat : ['fire', 'ice', 'thunder', 'wind'][Math.floor(R() * 4)];
        const li = LANDS.findIndex(l => l.mat === mat), L = S.land[mat];
        if (L < LAND_N) { const B = landBattle(S, li, L + 1, { seed: Math.floor(R() * 1e9) }); if (B.run()) { winLand(S, li, L + 1, R); prep(now); continue; } }
        if (L > 0) { sweepLand(S, li, R); prep(now); } else break;
      }
    }
  }
  res.push({ mark, tmark, S, fights });
  if (VERB) { console.log(`玩家${p}: Lv${S.lv} 主线${S.main} 塔${S.tower} 抽${S.pulls} 神${S.gods} 觉醒${Object.values(S.owned).filter(o => o.aw).length} 收集${Object.keys(S.owned).length}`); }
}
const q = (arr, f) => { const a = arr.slice().sort((x, y) => x - y); return a[Math.floor(f * (a.length - 1))]; };
{ const w = durs.filter(x => x[1]).map(x => x[0]); console.log(`赢的一场平均总出手 ${(w.reduce((a, b) => a + b, 0) / w.length).toFixed(1)}，中位 ${q(w, .5)}，90% ${q(w, .9)}`); }
console.log('主线   中位(小时)  10%-90%     等级  抽数  觉醒');
for (const s of (process.env.PTS ? process.env.PTS.split(',').map(Number) : [3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36])) {
  const ok = res.filter(r => r.mark[s]); if (!ok.length) { console.log(`${mainInfo(s).code}  没人打过`); continue; }
  const ts = res.map(r => r.mark[s] ? r.mark[s].t : 999);
  console.log(`${mainInfo(s).code.padEnd(5)} ${q(ts, .5).toFixed(1).padStart(6)}   ${q(ts, .1).toFixed(1)}-${q(ts, .9).toFixed(1)}   Lv${q(ok.map(r => r.mark[s].lv), .5)}  ${q(ok.map(r => r.mark[s].pulls), .5)}  ${q(ok.map(r => r.mark[s].aw), .5)}  (${ok.length}/${res.length})`);
}
console.log('不周山');
for (const f of [5, 10, 15, 20, 25, 30]) { const ok = res.filter(r => r.tmark[f]); if (!ok.length) { console.log(`第${f}层 没人打过`); continue; } const ts = res.map(r => r.tmark[f] ? r.tmark[f].t : 999); console.log(`第${f}层 ${q(ts, .5).toFixed(1)}小时 (${ok.length}/${res.length}) Lv${q(ok.map(r => r.tmark[f].lv), .5)}`); }
