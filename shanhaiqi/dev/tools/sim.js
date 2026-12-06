// 整局模拟：按真实上线节奏推关、抽卡、升级，看多久能打到哪
// 用法：node tools/sim.js [人数] [打印详情]
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = {}; vm.createContext(ctx);
for (const f of ['core.js', 'data.js', 'battle.js', 'state.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../src', f), 'utf8') + '\n;Object.assign(globalThis,{' + '});', ctx, { filename: f });
const G = k => vm.runInContext(k, ctx);
if (process.env.NUM) vm.runInContext('Object.assign(NUM,' + process.env.NUM + ')', ctx);
const N = +process.argv[2] || 20, VERB = process.argv[3] === 'v';
const { newState, autoTeam, pull, claimIdle, useFree, levelUp, stageBattle, winStage, teamPower, enemyPower, rng, MAX_STAGE, BK, stageInfo } = {
  newState: G('newState'), autoTeam: G('autoTeam'), pull: G('pull'), claimIdle: G('claimIdle'), useFree: G('useFree'), levelUp: G('levelUp'),
  stageBattle: G('stageBattle'), winStage: G('winStage'), teamPower: G('teamPower'), enemyPower: G('enemyPower'), rng: G('rng'), MAX_STAGE: G('MAX_STAGE'), BK: G('BK'), stageInfo: G('stageInfo') };
const H = 3600000;
// 上线节奏：第一次连玩60分钟；之后每天 8、12、16、20、23 点各上线一次
function* checkins(start) {
  let t = start; yield { t, active: 60 };
  const d0 = new Date(start); d0.setHours(0, 0, 0, 0);
  for (let day = 0; day < 30; day++) for (const h of [8, 12, 16, 20, 23]) { const tt = d0.getTime() + day * 24 * H + h * H; if (tt > start + 70 * 60000) yield { t: tt, active: 6 }; }
}
const res = [];
for (let p = 0; p < N; p++) {
  const R = rng(1000 + p * 77);
  const start = new Date(2026, 11, 7, 19, 0).getTime();
  const S = newState(start);
  const mark = {}; let fights = 0, losses = 0, lossStreak = {};
  for (const ci of checkins(start)) {
    let now = ci.t; const end = now + ci.active * 60000;
    claimIdle(S, now); while (useFree(S, R, now)) { }
    while (true) {
      levelUp(S, true);
      while (S.fu >= 10) pull(S, 10, R, now); while (S.fu >= 1) pull(S, 1, R, now);
      S.team = autoTeam(S);
      if (S.cleared >= MAX_STAGE) break;
      const B = stageBattle(S, { seed: Math.floor(R() * 1e9) }); fights++;
      const win = B.run(); now += 40000; (globalThis.DUR = globalThis.DUR || []).push([B.t, win]);
      if (win) { const r = winStage(S); if (!mark[r.s]) mark[r.s] = { t: (now - start) / H, lv: S.lv, pulls: S.pulls, gods: S.gods, n: Object.keys(S.owned).length }; }
      else { losses++; lossStreak[S.cleared + 1] = (lossStreak[S.cleared + 1] || 0) + 1; if (now > end || lossStreak[S.cleared + 1] % 3 === 0) break; }
      if (now > end + 10 * 60000) break;
    }
    if (S.cleared >= MAX_STAGE) break;
  }
  res.push({ mark, S, fights, losses });
  if (VERB) {
    console.log(`玩家${p}: 打了${fights}场 输${losses}场`);
    for (const s of [5, 10, 15, 19, 20, 25, 30, 35, 39, 40]) { const m = mark[s]; if (m) console.log(`  第${s}关 ${m.t.toFixed(1)}小时 Lv${m.lv} 抽${m.pulls} 神${m.gods} 收集${m.n}`); }
    const stars = Object.entries(S.owned).map(([k, o]) => BK[k].n + o.star + '★').join(' ');
    console.log('  ' + stars + ' 兽魂' + S.soul);
  }
}
const q = (arr, f) => { const a = arr.slice().sort((x, y) => x - y); return a[Math.floor(f * (a.length - 1))]; };
{ const d = (globalThis.DUR || []).filter(x => x[1]).map(x => x[0]).sort((a, b) => a - b); const l = (globalThis.DUR || []).filter(x => !x[1]).map(x => x[0]).sort((a, b) => a - b); console.log(`赢的战斗时长 中位${d[d.length >> 1].toFixed(1)}秒 10%:${d[Math.floor(d.length * .1)].toFixed(1)} 90%:${d[Math.floor(d.length * .9)].toFixed(1)}；输的 中位${l.length ? l[l.length >> 1].toFixed(1) : '-'}秒 超时${l.filter(x => x >= 79).length}/${l.length}`); }
console.log('关卡   中位时间(小时)  10%-90%     等级  抽数  神兽');
for (const s of [3, 5, 8, 10, 12, 15, 18, 19, 20, 22, 25, 28, 30, 33, 35, 38, 39, 40]) {
  const ts = res.map(r => r.mark[s] ? r.mark[s].t : 999);
  const ok = res.filter(r => r.mark[s]);
  if (!ok.length) { console.log(`第${s}关  没人打过`); continue; }
  const lv = q(ok.map(r => r.mark[s].lv), .5), pu = q(ok.map(r => r.mark[s].pulls), .5), go = q(ok.map(r => r.mark[s].gods), .5);
  console.log(`第${String(s).padStart(2)}关  ${q(ts, .5).toFixed(1).padStart(6)}      ${q(ts, .1).toFixed(1)}-${q(ts, .9).toFixed(1)}   Lv${lv}  ${pu}  ${go}  (${ok.length}/${res.length})`);
}
