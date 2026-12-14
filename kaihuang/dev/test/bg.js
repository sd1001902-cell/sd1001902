// 战场的模拟：两边各 8 个，全交给电脑（玩家那一个也开着自动）。node test/bg.js [模式] [局数]
//   sim [N=40]      打 N 局：两边胜率（应该五五开）、一局多久、据点易手几次、击杀、各职业的击杀和死亡。LV=10 / 20 指定等级，不指定就 10 级和 20 级轮着来
//   hash            同一个种子跑两遍，指纹要一样
//   one [种子]      看一局的经过（占点、拔点、每分钟的比分）
//   pair [N=20]     成对打：同一个阵容打一局、两队对调再打一局，看「玩家那一边」「哪个阵营」本身占不占便宜
const fs = require('fs'), path = require('path'), vm = require('vm');
const names = 'TICK,SK,CLS,CLS_LIST,TREE,BG,BG_SLOT,BG_PICK,mkRng,tickG,fightHash,newBg,bgTeams,bgMate,FAC';
const src = ['00_util', '10_data', '11_items', '12_mobs', '13_talents', '14_dg2', '14_zone2', '14_dg3', '14_zone3', '15_raid', '16_anim', '14_dg4', '14_dg5', '14_zone4', '20_sim', '21_tal2', '21_raidmap', '21_skill', '22_arena', '23_mech4', '23_mech5', '23_mech6', '23_bg', '25_char'].map(f => fs.readFileSync(path.join(__dirname, '../src', f + '.js'), 'utf8')).join('\n') + '\nmodule.exports = {' + names + ', setRnd: f => { MRND = f } };';
const ctx = { module: { exports: {} }, console, process, localStorage: { getItem: () => null, setItem: () => { } } }; vm.createContext(ctx); vm.runInContext(src, ctx);
const K = ctx.module.exports, { CLS, CLS_LIST, TREE, BG } = K;
if (process.env.BG_SET) { const o = JSON.parse(process.env.BG_SET); for (const k in o) if (typeof o[k] === 'object' && !Array.isArray(o[k])) Object.assign(BG[k], o[k]); else BG[k] = o[k] }      // 试系数用：BG_SET='{"rate":1.6,"respawn":10}'
const LV = +process.env.LV || 0;
/* 一局：种子决定两边的阵容、玩家的职业和阵营 */
function game(seed, lv, log) {
  const R = K.mkRng(seed * 7 + 3); K.setRnd(R);
  const fac = R() < .5 ? 'seal' : 'star', slot = K.BG_SLOT[Math.floor(R() * 8)], pk = K.BG_PICK[slot][Math.floor(R() * K.BG_PICK[slot].length)], cls = pk[0], me = K.bgMate(fac, cls, pk[1], lv, '玩家', K.FAC[fac].races[Math.floor(R() * 3)]);      // 「玩家」也按电脑的那张表抽，两边才是一个分布
  const T = K.bgTeams({ lv, fac, name: '玩家', cls }, R, me), G = K.newBg(T.a, T.b, seed, { auto: true }); let n = 0;
  while (G.state !== 'over' && n++ < 30 * 720) { K.tickG(G); if (log) for (const e of G.ev) log(G, e); G.ev.length = 0 }
  return G;
}
const pc = v => (Math.round(v * 100) + '%').padStart(5, ' '), mm = s => Math.floor(s / 60) + ':' + ('0' + Math.floor(s % 60)).slice(-2);
const mode = process.argv[2] || 'sim';
if (mode === 'sim') {
  const N = +process.argv[3] || 40, seed0 = +process.env.SEED || 100; let w0 = 0, wSeal = 0, draws = 0, tsum = 0, tmin = 1e9, tmax = 0, byTime = 0, flips = 0, caps = 0, lost = 0, kills = 0, f0 = 0, midF = 0, lead = 0, close = 0; const t0 = Date.now();
  const C = {}, Rl = {}; for (const c of CLS_LIST) C[c] = { n: 0, kb: 0, hk: 0, dd: 0, caps: 0, dmg: 0, heal: 0 }; for (const r of ['tank', 'heal', 'dps']) Rl[r] = { n: 0, kb: 0, hk: 0, dd: 0, caps: 0, dmg: 0, heal: 0 };
  const dur = [];
  for (let i = 0; i < N; i++) {
    const lv = LV || (i % 2 ? 20 : 10); let mf = 0;
    const G = game(seed0 + i * 131, lv, (G, e) => { if (e.k === 'bgCap' && e.i === 1 && e.fl) mf++ }), S = G.bg;
    const res = G.result, sealSide = S.fac[0] === 'seal' ? 0 : 1, sealWin = (res === 'win' && sealSide === 0) || (res === 'lose' && sealSide === 1);
    if (res === 'win') w0++; if (res === 'draw') draws++; if (sealWin) wSeal++; tsum += S.t; dur.push(S.t); tmin = Math.min(tmin, S.t); tmax = Math.max(tmax, S.t); if (S.why === 'time') byTime++;
    flips += S.flips; caps += S.caps; lost += S.lost; kills += S.kills[0] + S.kills[1]; midF += mf; if (S.flips === 0) f0++; if (Math.abs(S.sc[0] - S.sc[1]) < 200) close++;
    for (const u of G.units) { const r = u.role || CLS[u.cls].role; for (const T of [C[u.cls], Rl[r]]) { T.n++; T.kb += u.kb; T.hk += u.hk; T.dd += u.dd; T.caps += u.caps; T.dmg += u.dmg; T.heal += u.heal } }
    if (process.env.V) console.log('第 ' + (i + 1) + ' 局 ' + lv + ' 级 ' + S.fac[0] + ' ' + res + ' ' + S.why + ' ' + mm(S.t) + ' 比分 ' + Math.round(S.sc[0]) + ':' + Math.round(S.sc[1]) + ' 占点 ' + S.caps + ' 易手 ' + S.flips + ' 击杀 ' + S.kills.join(':'));
  }
  dur.sort((a, b) => a - b);
  console.log('战场全电脑 ' + N + ' 局（' + (LV ? LV + ' 级' : '10 级、20 级轮着') + '），用时 ' + ((Date.now() - t0) / 1000).toFixed(0) + ' 秒');
  console.log('玩家那一边胜 ' + pc(w0 / N) + '，西陆（封星）胜 ' + pc(wSeal / N) + '，平局 ' + draws + ' 局；比分差不到 200 的 ' + close + ' 局');
  console.log('一局 平均 ' + mm(tsum / N) + '，最短 ' + mm(tmin) + '，中位 ' + mm(dur[Math.floor(N / 2)]) + '，最长 ' + mm(tmax) + '；打到时限的 ' + byTime + ' 局');
  console.log('每局：占点 ' + (caps / N).toFixed(1) + ' 次，据点易手（从一边到另一边）' + (flips / N).toFixed(1) + ' 次（其中正中 ' + (midF / N).toFixed(1) + '），拔点 ' + (lost / N).toFixed(1) + ' 次，一次都没易手的 ' + f0 + ' 局；击杀 ' + (kills / N).toFixed(1));
  const row = (n, T) => n.padEnd(4, '　') + ' 每局 致命一击 ' + (T.kb / T.n).toFixed(2) + '  参与击杀 ' + (T.hk / T.n).toFixed(2) + '  死 ' + (T.dd / T.n).toFixed(2) + '  占点 ' + (T.caps / T.n).toFixed(2) + '  伤害 ' + Math.round(T.dmg / T.n) + '  治疗 ' + Math.round(T.heal / T.n) + '（' + T.n + ' 人次）';
  console.log('各职业：'); for (const c of CLS_LIST) console.log(row(CLS[c].n, C[c]));
  console.log('各位置：'); for (const r of ['tank', 'heal', 'dps']) console.log(row({ tank: '坦克', heal: '治疗', dps: '输出' }[r], Rl[r]));
}
/* 成对打：同一个种子的两队，打一局，再把两队对调（连阵营一起换，原来对面的第一个人当「玩家」）再打一局。阵容好坏两局里抵消掉，剩下的才是「玩家那一边」「哪个阵营」本身占没占便宜 */
if (mode === 'pair') {
  const N = +process.argv[3] || 20, seed0 = +process.env.SEED || 500; let w0 = 0, wSeal = 0, n = 0, same = 0; const t0 = Date.now();
  for (let i = 0; i < N; i++) {
    const seed = seed0 + i * 97, lv = LV || (i % 2 ? 20 : 10), R = K.mkRng(seed * 7 + 3); K.setRnd(R);
    const fac = R() < .5 ? 'seal' : 'star', slot = K.BG_SLOT[Math.floor(R() * 8)], pk = K.BG_PICK[slot][Math.floor(R() * K.BG_PICK[slot].length)], me = K.bgMate(fac, pk[0], pk[1], lv, '玩家', K.FAC[fac].races[Math.floor(R() * 3)]), T = K.bgTeams({ lv, fac, name: '玩家', cls: pk[0] }, R, me);
    const rs = [];
    for (const [A, B] of [[T.a, T.b], [T.b, T.a]]) { const G = K.newBg(A, B, seed, { auto: true }); let k = 0; while (G.state !== 'over' && k++ < 30 * 720) { K.tickG(G); G.ev.length = 0 } const r = G.result; rs.push(r); n++; if (r === 'win') w0++; if ((r === 'win' && G.bg.fac[0] === 'seal') || (r === 'lose' && G.bg.fac[1] === 'seal')) wSeal++ }
    if (rs[0] !== rs[1]) same++;      // 两局是同一队赢（对调以后结果翻过来）
  }
  console.log('成对打 ' + N + ' 对（' + n + ' 局），用时 ' + ((Date.now() - t0) / 1000).toFixed(0) + ' 秒：「玩家那一边」胜 ' + pc(w0 / n) + '，西陆胜 ' + pc(wSeal / n) + '；两局都是同一队赢的 ' + same + ' 对（阵容定输赢的比例）');
}
if (mode === 'hash') { const run = () => { const G = game(4242, 10); return K.fightHash(G) + ':' + G.result + ':' + G.tick + ':' + Math.round(G.bg.sc[0]) + '-' + Math.round(G.bg.sc[1]) }; const a = run(), b = run(); console.log('战场同种子两遍', a, b, a === b ? '一致' : '不一致！') }
if (mode === 'one') {
  const seed = +process.argv[3] || 1, lv = LV || 10; let nextMin = 60;
  const G = game(seed, lv, (G, e) => {
    const S = G.bg, t = mm(S.t).padStart(5), nm = i => K.BG.pts[i].n, sd = s => s === 0 ? '甲（' + S.fac[0] + '）' : '乙（' + S.fac[1] + '）';
    if (e.k === 'bgCap') console.log(t, sd(e.s), '占下', nm(e.i), '（' + e.ids.length + ' 人在圈里）');
    else if (e.k === 'bgLost') console.log(t, sd(e.s), '的', nm(e.i), '被拔掉');
    else if (e.k === 'bgEnd') console.log(t, '结束', e.res, e.why, Math.round(S.sc[0]) + ':' + Math.round(S.sc[1]));
    if (S.t >= nextMin) { nextMin += 60; console.log(t, '比分', Math.round(S.sc[0]) + ':' + Math.round(S.sc[1]), '据点', S.pts.map(p => p.own < 0 ? '空' : p.own ? '乙' : '甲').join(''), '活着', S.sides.map(L => L.filter(u => u.alive).length).join(':'), '击杀', S.kills.join(':')) }
  });
  console.log('阵容 甲：' + G.bg.sides[0].map(u => CLS[u.cls].n + (u.role === 'heal' ? '(治)' : u.role === 'tank' ? '(坦)' : '')).join(' ') + '　乙：' + G.bg.sides[1].map(u => CLS[u.cls].n + (u.role === 'heal' ? '(治)' : u.role === 'tank' ? '(坦)' : '')).join(' '));
  for (const s of [0, 1]) console.log((s ? '乙' : '甲') + '：' + G.bg.sides[s].map(u => u.nm + ' ' + u.kb + '/' + u.hk + '/' + u.dd + ' 占' + u.caps).join('，'));
}
