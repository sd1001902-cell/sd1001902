// 灼烧流派细看：一场里伤害从哪来（直接打的、火每回合烧的、祝融引爆的），首领身上着火的时间占几成，首领死前还剩几回合火。
// node tools/burn22.js [场数]   环境变量 WILD=1 带三只通用；TUNE、GODK 同 core18
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['core.js', 'data.js', 'grid.js', 'kits.js', 'foes.js', 'more.js', 'game.js', 'modes.js'].map(f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8')).join('\n');
const ctx = { console, Math, localStorage: { getItem() { return null; }, setItem() { } } }; vm.createContext(ctx);
vm.runInContext(src + '\nthis.API={PRESETS,stdGear,makeGrid,rng,mainHellStage,BK,presetTeam};', ctx);
if (process.env.TUNE) vm.runInContext('Object.assign(TUNE, ' + process.env.TUNE + ')', ctx);
const A = ctx.API, N = +process.argv[2] || 30, WILD = !!process.env.WILD, GOD = process.env.GOD || 'zhurong';
const p = A.PRESETS.find(q => q.god === GOD), base = WILD ? A.presetTeam(p, () => true)[0] : p.team;
const T = base.map(t => ({ ...t, lv: 100, adv: 5, sl: [5, 5, 5], gear: A.stdGear(t.k, 6, 15) }));
for (const [nm, si, mul] of [['一群', 106, +process.env.M1 || (WILD ? 22 : 16)], ['首领', 109, +process.env.M2 || (WILD ? 12 : 7)]]) {
  const st = A.mainHellStage(si); let win = 0; const by = {}, kind = { 直接: 0, 火烧: 0, 引爆: 0, 别的: 0 }; let all = 0, bossT = 0, bossBurnT = 0;
  for (let i = 0; i < N; i++) { const B = A.makeGrid(T, st.team.map(s => ({ ...s, lv: st.lv, mul, hpx: (s.hpx || 1) * (st.hpx || 1) })), { rnd: A.rng(i * 13 + 5) }); B.run(); if (B.win) win++;
    const boss = B.units.find(u => u.side === 1 && u.boss) || B.units.filter(u => u.side === 1).sort((a, b) => b.maxhp - a.maxhp)[0];
    for (const e of B.ev) { if (e.e === 'turn' && B.units[e.u] === boss) bossT++; if (e.e === 'hit' && e.k === 'burn' && B.units[e.d] === boss) bossBurnT++;
      if (e.e !== 'hit') continue; const d = B.units[e.d]; if (!d || d.side !== 1) continue; const a = B.units[e.a]; all += e.v;
      const k = e.k === 'burn' ? '火烧' : e.k === 'boom' ? '引爆' : a && a.side === 0 ? '直接' : '别的'; kind[k] += e.v; const n = a ? a.name : '（火）'; by[n] = (by[n] || 0) + e.v; } }
  console.log(`${nm}（第${si + 1}关，妖物倍数 ${mul}）胜 ${(win / N * 100).toFixed(0)}%`, Object.entries(kind).map(([k, v]) => `${k} ${(v / all * 100).toFixed(0)}%`).join('  '), `｜最肥那只出手 ${(bossT / N).toFixed(1)} 回、着火的回合 ${(bossBurnT / Math.max(1, bossT) * 100).toFixed(0)}%`, '｜', Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([n, v]) => `${n} ${(v / all * 100).toFixed(0)}%`).join(' '));
}
