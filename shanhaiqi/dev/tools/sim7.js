// 御魂版数值。node tools/sim7.js cal [场数]：每章首领、精英要多大的倍数才让「参照队」胜七成；
// node tools/sim7.js tab [场数]：照现在的倍数，参照队、少一档御魂、没御魂、多一档各自的胜率
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['core.js', 'data.js', 'grid.js', 'kits.js', 'foes.js', 'more.js', 'game.js'].map(f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8')).join('\n');
const ctx = { console, Math, localStorage: { getItem() { return null; }, setItem() { } } }; vm.createContext(ctx);
vm.runInContext(src + '\nthis.API={makeGrid,autoPlace,rng,mainStage,towerStage,abyssStage,landStage,soulStage,bountyStage,G3,MAIN_N,stdGear,PRESETS,setS(o){S=Object.assign(newState(),o);}};', ctx);
const { makeGrid, autoPlace, rng, mainStage, towerStage, abyssStage, landStage, soulStage, bountyStage, G3, MAIN_N, stdGear, PRESETS, setS } = ctx.API, mode = process.argv[2] || 'tab', N = +process.argv[3] || 40;
const T = { fan: ['lili', 'tiangou', 'xingxing', 'guanguan', 'lushu', 'jufu'], ling: ['xuangui', 'zheng', 'bifang', 'jiuwei', 'qinggeng', 'mengji'], xian: ['xuangui', 'rushou', 'yinglong', 'jiuwei', 'qinggeng', 'yingzhao'], shen1: ['xuangui', 'qiongqi', 'yinglong', 'jiuwei', 'qinggeng', 'yingzhao'], shen: ['luwu', 'qiongqi', 'kui', 'zhulong', 'fenghuang', 'dijiang'] };
// 每章的参照：哪支队、几阶、御魂几星、强化到几
const REF = [['fan', 0, 0, 0], ['fan', 0, 0, 0], ['fan', 1, 0, 0], ['ling', 1, 1, 3], ['ling', 1, 2, 5], ['ling', 2, 2, 8], ['ling', 2, 3, 6], ['xian', 2, 3, 9], ['xian', 3, 4, 6], ['xian', 3, 4, 10], ['xian', 3, 5, 6], ['xian', 4, 5, 10], ['xian', 4, 5, 13], ['xian', 4, 6, 8], ['xian', 5, 6, 12]];
const lvAt = []; { let lv = 1, e = 0; for (let i = 0; i < MAIN_N; i++) { lvAt[i] = lv; e += mainStage(i).rew.exp; while (e >= G3.expNeed(lv)) { e -= G3.expNeed(lv); lv++; } } }
const mk = (ks, adv, lv, star, slv) => autoPlace(ks).map(t => ({ ...t, lv, adv, sl: [adv, adv, adv], gear: stdGear(t.k, star, slv) }));
function wr(team, st, mul) { let w = 0; for (let i = 0; i < N; i++) w += makeGrid(team, st.team.map(s => ({ ...s, lv: st.lv, mul: mul ?? st.mul, hpx: (s.hpx || 1) * (st.hpx || 1) })), { rnd: rng(i * 13 + 5) }).run().win ? 1 : 0; return w / N; }
function needMul(team, st, goal = .7) { let lo = .3, hi = 8; for (let q = 0; q < 12; q++) { const m = (lo + hi) / 2; if (wr(team, st, m) >= goal) lo = m; else hi = m; } return lo; }
const pc = x => String(Math.round(x * 100)).padStart(4);
if (mode === 'cal') { console.log('章 自然等级 妖物级 | 精英 首领 之三 之八 之九');
  for (let ci = 0; ci < 15; ci++) { const [tk, adv, star, slv] = REF[ci], out = [4, 9, 2, 7, 8].map(j => { const i = ci * 10 + j, st = mainStage(i); return needMul(mk(T[tk], adv, lvAt[i], star, slv), st).toFixed(2); }); console.log(String(ci + 1).padStart(2), String(lvAt[ci * 10 + 9]).padStart(4), String(mainStage(ci * 10 + 9).lv).padStart(4), ' |', out.join('   ')); } }
else if (mode === 'tab') { console.log('关      倍数 | 参照  少一档  没御魂  多一档 | 全神五阶同御魂');
  for (let ci = 0; ci < 15; ci++) for (const j of [2, 4, 7, 9]) { const i = ci * 10 + j, st = mainStage(i), [tk, adv, star, slv] = REF[ci], L = lvAt[i];
    console.log(st.code.padEnd(6), st.mul.toFixed(2), '|', pc(wr(mk(T[tk], adv, L, star, slv), st)), pc(wr(mk(T[tk], adv, L, Math.max(0, star - 1), slv), st)), pc(wr(mk(T[tk], adv, L, 0, 0), st)), pc(wr(mk(T[tk], adv, L, Math.min(6, star + 1), Math.min(15, slv + 3)), st)), '|', pc(wr(mk(T.shen, adv, L, star, slv), st))); } }
else if (mode === 'tower') { console.log('层  级 阶 倍数 | 仙灵五阶六星满  全神五阶六星满  全神五阶五星十');
  for (const f of [0, 9, 19, 29, 39, 59, 79, 99, 129, 159, 189, 219, 249, 279, 289, 299]) { const st = towerStage(f); console.log(String(f + 1).padStart(3), st.lv, st.team[0].adv || 0, st.mul.toFixed(2), '|', pc(wr(mk(T.xian, 5, 100, 6, 15), st)), pc(wr(mk(T.shen, 5, 100, 6, 15), st)), pc(wr(mk(T.shen, 5, 100, 5, 10), st))); }
  console.log('归墟 重 级 倍数 | 仙灵五阶六星满  全神五阶六星满');
  for (const d of [0, 9, 19, 39, 59, 79, 99, 119, 139, 159]) { const st = abyssStage(d); console.log(String(d + 1).padStart(3), st.lv, st.mul.toFixed(2), '|', pc(wr(mk(T.xian, 5, 100, 6, 15), st)), pc(wr(mk(T.shen, 5, 100, 6, 15), st))); } }
else if (mode === 'pre') { const ci = +process.argv[4] || 11, [, adv, star, slv] = REF[ci]; console.log(`各流派在第${ci + 1}章（${adv}阶、${star}星+${slv}）精英关／首领关胜率`);
  for (const p of PRESETS) { const row = [4, 9].map(j => { const i = ci * 10 + j, st = mainStage(i); return pc(wr(p.team.map(t => ({ ...t, lv: lvAt[i], adv, sl: [adv, adv, adv], gear: stdGear(t.k, star, slv) })), st)); }); console.log(p.n.padEnd(4), row.join(' ')); } }

// 各玩法的参照：REF 第 q 章的队（q 可以到 15：仙灵五阶六星满）
const REFX = REF.concat([['xian', 5, 6, 15]]), refTeam = q => { q = Math.max(0, Math.min(15, Math.floor(q))); const [tk, adv, star, slv] = REFX[q]; return mk(T[tk], adv, q >= 15 ? 100 : lvAt[q * 10 + 9], star, slv); };
if (mode === 'tcal') {   // 不周山：每三十层一段，取这一段里几层要的倍数里最小的
  const out = []; for (let b = 0; b <= 10; b++) { const fs2 = b === 10 ? [289, 294, 299] : [b * 30 + 4, b * 30 + 9, b * 30 + 14, b * 30 + 19, b * 30 + 27].map(f => Math.min(299, f)), q = b === 0 ? 0 : 3 + (b * 30 - 30) / 270 * 12; const ns = fs2.map(f => needMul(refTeam(b === 0 ? f / 10 : 3 + (f - 30) / 270 * 12), towerStage(f))); console.log('层', b * 30, '参照第', Math.floor(q) + 1, '章 |', ns.map(x => x.toFixed(2)).join(' ')); out.push(Math.min(...ns)); }
  console.log('TOWER_MUL 原始 =', JSON.stringify(out.map(x => +x.toFixed(2)))); }
if (mode === 'acal') { const out = []; for (let b = 0; b <= 8; b++) { const ds = [b * 12, b * 12 + 4, b * 12 + 7, b * 12 + 9], ns = ds.map(d => needMul(refTeam(3 + d / 8), abyssStage(d))); console.log('重', b * 12, '|', ns.map(x => x.toFixed(2)).join(' ')); out.push(Math.min(...ns)); } console.log('ABYSS_MUL 原始 =', JSON.stringify(out.map(x => +x.toFixed(2)))); }
if (mode === 'scal') { const Q = [2, 3, 4, 5, 7, 8, 9, 11, 12, 13]; console.log('SOUL_MUL 原始 =', JSON.stringify(Q.map((q, f) => +needMul(refTeam(q), soulStage(f), .8).toFixed(2))));
  const QL = [0, 0, 1, 1, 2, 3, 4, 4, 5, 5]; console.log('LAND_MUL 原始 =', JSON.stringify(QL.map((q, L) => +Math.min(...['fire', 'ice', 'thunder', 'wind'].map(k => needMul(refTeam(q), landStage(k, L), .8))).toFixed(2)))); }
if (mode === 'bcal') { for (const nc of [2, 4, 6, 8, 10, 12, 15]) { const row = [0, 1, 2].map(i => { let lo = 9; for (let day = 1; day <= 6; day++) { setS({ day, main: nc * 10, lv: lvAt[Math.min(149, nc * 10)] }); lo = Math.min(lo, needMul(refTeam(nc - 1), bountyStage(i), .8) / bountyStage(i).mul); } return lo.toFixed(2); }); console.log('打完第', nc, '章：三张榜还能再乘', row.join(' ')); } }

// 每章首领、精英、普通关：参照队和七个流派各自要多大的倍数（胜七成）。流派用的是它自己的名单，阶数、御魂照这一章的参照
if (mode === 'pcal') { for (let ci = +process.argv[4] || 5; ci < 15; ci++) { const [tk, adv, star, slv] = REF[ci]; console.log('第', ci + 1, '章（' + adv + '阶 ' + star + '星+' + slv + '）  参照 | ' + PRESETS.map(p => p.n).join(' ') + ' | 中位');
  for (const j of [4, 9, 7, 8]) { const i = ci * 10 + j, st = mainStage(i), L = lvAt[i], ref = needMul(mk(T[tk], adv, L, star, slv), st), ps = PRESETS.map(p => needMul(p.team.map(t => ({ ...t, lv: L, adv, sl: [adv, adv, adv], gear: stdGear(t.k, star, slv) })), st)), all = ps.concat([ref]).sort((a, b) => a - b);
    console.log('  ', st.code.padEnd(5), ref.toFixed(2), '|', ps.map(x => x.toFixed(2)).join(' '), '|', all[3].toFixed(2), all[4].toFixed(2)); } } }
// 主线整张表：前七章只看参照队；第八章起，参照队和七个流派里第四弱的那个，取小的。普通关再打九二折、精英九折
if (mode === 'mcal') { const out = []; for (let ci = 0; ci < 15; ci++) { const [tk, adv, star, slv] = REF[ci], need = j => { const i = ci * 10 + j, st = mainStage(i), L = lvAt[i], ref = needMul(mk(T[tk], adv, L, star, slv), st); if (ci < 7) return ref; const ps = PRESETS.map(p => needMul(p.team.map(t => ({ ...t, lv: L, adv, sl: [adv, adv, adv], gear: stdGear(t.k, star, slv) })), st)).sort((a, b) => a - b); return Math.min(ref, ps[3]); };
  const row = [Math.min(need(7), need(8)) * .92, need(4) * .9, need(9)].map(x => +x.toFixed(2)); out.push(row); console.log('第', ci + 1, '章', JSON.stringify(row)); } console.log('MAIN_MUL =', JSON.stringify(out)); }
if (mode === 'top') { for (const f of [249, 259, 269, 279, 284, 289, 294, 299]) { const st = towerStage(f); console.log('层', f + 1, '现在', st.mul.toFixed(2), '| 仙灵五阶六星满要', needMul(mk(T.xian, 5, 100, 6, 15), st).toFixed(2), ' 全神五阶六星满要', needMul(mk(T.shen, 5, 100, 6, 15), st).toFixed(2), ' 全神五星十要', needMul(mk(T.shen, 5, 100, 5, 10), st).toFixed(2)); } }
