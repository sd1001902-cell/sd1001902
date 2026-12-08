// 主线炼狱每一章该多强：node tools/mainh15.js <第几份>/<共几份> [场数]
// 每章量四关（第五关精英、第八第九关普通、第十关首领），每关两个数：
//   低：照进度打完十一章的七个号（out/snap_*.json 第 11 格——量过，第 9、10 格的号已经打得过普通主线最后一关，第 11 格比刚通关的强一小截），七成胜率能扛的倍数，取第三弱的
//   高：六套流派把三只通用的神品都带上、养满（全五阶、技能五级、御魂六星强满），六成胜率，取第三强的
// 第一章用低的，第十五章用高的，中间按章数在两个数之间挪。普通关取两关里小的再打九二折，精英打九折，首领不打折（和普通主线一个规矩）
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['core.js', 'data.js', 'grid.js', 'kits.js', 'foes.js', 'more.js', 'game.js', 'modes.js'].map(f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8')).join('\n');
const ctx = { console, Math, localStorage: { getItem() { return null; }, setItem() { } } }; vm.createContext(ctx);
vm.runInContext(src + '\nthis.API={PRESETS,presetTeam,stdGear,makeGrid,rng,mainHellStage,BK};', ctx);
const A = ctx.API, [part, parts] = (process.argv[2] || '0/1').split('/').map(Number), N = +process.argv[3] || 10;
const dir = path.join(__dirname, '..', 'out'), SN = fs.readdirSync(dir).filter(f => /^snap_\d+\.json$/.test(f)).map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
function wr(team, st, mul) { let w = 0; const foe = st.team.map(s => ({ ...s, lv: st.lv, mul, hpx: (s.hpx || 1) * (st.hpx || 1) })); for (let i = 0; i < N; i++) w += A.makeGrid(team, foe, { rnd: A.rng(i * 13 + 5) }).run().win ? 1 : 0; return w / N; }
function needMul(team, st, goal) { let lo = .3, hi = 300; for (let q = 0; q < 12; q++) { const m = Math.sqrt(lo * hi); if (wr(team, st, m) >= goal) lo = m; else hi = m; } return lo; }
const inv = t => ({ ...t, lv: 100, adv: 5, sl: [5, 5, 5], gear: A.stdGear(t.k, 6, 15) }), tops = A.PRESETS.map(p => A.presetTeam(p, () => true)[0].map(inv)), lows = SN.map(sn => sn[16]);   // 12-08 升级放慢以后：第 16 格（主线打完又玩了几天、七十出头级）才是「比刚通关的强一小截」
const low = st => lows.map(t => needMul(t, st, .7)).sort((a, b) => a - b)[2], top = st => tops.map(t => needMul(t, st, .6)).sort((a, b) => b - a)[2], r2 = x => +x.toFixed(2), T0 = Date.now();
for (let ci = 0; ci < 15; ci++) { if (ci % parts !== part) continue; const w = ci / 14, at = j => { const st = A.mainHellStage(ci * 10 + j); return Math.pow(low(st), 1 - w) * Math.pow(top(st), w); };
  const row = [Math.min(at(7), at(8)) * .92, at(4) * .9, at(9)].map(r2); console.log(`${((Date.now() - T0) / 1000).toFixed(0)}s MAINH ${ci} ${JSON.stringify(row)}`); }
