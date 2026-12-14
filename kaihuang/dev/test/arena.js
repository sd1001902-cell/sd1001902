// 竞技场的模拟：电脑对电脑。node test/arena.js [模式] [每组场数] ...
//   matrix [N=30] [档=2]  六个职业两两对打（两边都是电脑、同一档、数值一样；每场轮着换三系天赋），出胜率表
//   tier [N=40]           玩家（开自动，老手档）对三档对手，各职业的胜率——看三档的难度拉得开不
//   hash                  同一个种子跑两遍，指纹要一样
//   one 职业A 职业B [系A] [系B] [种子]   看一场的经过
const fs = require('fs'), path = require('path'), vm = require('vm');
const names = 'TICK,SK,CLS,CLS_LIST,TREE,TAL,ARENA,ARENA_AI,mkRng,tickG,fightHash,newChar,testChar,charStats,arenaStats,newArena,arenaFoe,arenaBuild,arenaRec,arenaTier,arenaDone,arenaGold,talPoints,hasBuff,SLOTS,greenFor,tierOf';
const src = ['00_util', '10_data', '11_items', '12_mobs', '13_talents', '14_dg2', '14_zone2', '20_sim', '21_tal2', '22_arena', '25_char'].map(f => fs.readFileSync(path.join(__dirname, '../src', f + '.js'), 'utf8')).join('\n') + '\nmodule.exports = {' + names + ', setRnd: f => { MRND = f } };';
const ctx = { module: { exports: {} }, console, process, localStorage: { getItem: () => null, setItem: () => { } } }; vm.createContext(ctx); vm.runInContext(src, ctx);
const K = ctx.module.exports, { CLS, CLS_LIST, TREE } = K;
const mode = process.argv[2] || 'matrix';
if (process.env.ARENA_SET) { const o = JSON.parse(process.env.ARENA_SET); for (const k in o) if (typeof o[k] === 'object') Object.assign(K.ARENA[k], o[k]); else K.ARENA[k] = o[k] }      // 试系数用：ARENA_SET='{"healK":.5,"heal":{"priest":1.3}}'
// 测试用的角色：lv 级、一身这个等级的绿装、主修 tree 这一系（点数全花掉：一系点到底、剩下的点下一系）。LV=10 / 20 / 30 / 40 指定等级；不指定就 10 级和 20 级各打一半
const LV = +process.env.LV || 0;
const hero = (cls, tree, fac, lv) => { const ch = K.testChar(fac || 'seal', fac === 'star' ? 'zhong' : 'human', cls); ch.lv = lv || LV || 10; for (const s of K.SLOTS) if (s !== 'trinket') ch.eq[s] = K.greenFor(cls, s, K.tierOf(ch.lv)); return K.arenaBuild(ch, tree, ch.lv - 1) };
function fight(pa, pb, seed, opts, log) {
  const G = K.newArena(pa, pb, seed, Object.assign({ auto: true }, opts)); let n = 0;
  while (G.state !== 'over' && n++ < 30 * 200) { K.tickG(G); if (log) for (const e of G.ev) log(G, e); G.ev.length = 0 }
  return G;
}
/* 六个职业两两对打一遍。返回每个职业、每套天赋的胜率（同一套天赋自己打自己不算） */
function matrix(N, lvl, seed0) {
  const W = {}, T = {}, M = {}, cw = {}, cn = {}, bw = {}, bn = {}, bm = {}; let tsum = 0, tn = 0, tout = 0, draws = 0;
  for (const a of CLS_LIST) for (const b of CLS_LIST) {
    if (a > b) continue; let wa = 0, wb = 0, ts = 0, ms = 0;
    for (let i = 0; i < N; i++) {
      const ta = i % 3, tb = Math.floor(i / 3) % 3, swap = Math.floor(i / 9) % 2 === 1, lv = LV || (Math.floor(i / 18) % 2 ? 20 : 10);      // 九种天赋搭配轮一遍，再换边站一遍（免得先后手有偏），再换个等级
      const A = K.arenaStats(hero(a, ta, 'seal', lv)), B = K.arenaStats(hero(b, tb, 'seal', lv)), G = swap ? fight(B, A, seed0 + i * 131, { lvl, lvlP: lvl }) : fight(A, B, seed0 + i * 131, { lvl, lvlP: lvl });
      const res = G.result, aw = swap ? res === 'lose' : res === 'win', bwin = swap ? res === 'win' : res === 'lose';
      const X = G.arena, mg = (X.a.hp / X.a.hpMax - X.b.hp / X.b.hpMax) * (swap ? -1 : 1); ms += mg;      // 打完甲方比乙方多剩多少血（百分比）：比胜率细，差一点点和碾压分得开
      if (aw) wa++; if (bwin) wb++; if (res === 'draw') draws++; ts += G.arena.t; tsum += G.arena.t; tn++; if (G.arena.why === 'time') tout++;
      if (a === b && ta === tb) continue;
      const ka = a + ta, kb = b + tb; bn[ka] = (bn[ka] || 0) + 1; bn[kb] = (bn[kb] || 0) + 1; bm[ka] = (bm[ka] || 0) + mg; bm[kb] = (bm[kb] || 0) - mg; if (aw) bw[ka] = (bw[ka] || 0) + 1; if (bwin) bw[kb] = (bw[kb] || 0) + 1;
      if (a !== b) { cn[a] = (cn[a] || 0) + 1; cn[b] = (cn[b] || 0) + 1; if (aw) cw[a] = (cw[a] || 0) + 1; if (bwin) cw[b] = (cw[b] || 0) + 1 }
    }
    W[a + '|' + b] = wa / N; W[b + '|' + a] = wb / N; T[a + '|' + b] = T[b + '|' + a] = ts / N; M[a + '|' + b] = ms / N; M[b + '|' + a] = -ms / N;
  }
  const cls = {}, build = {}, bmar = {}, cmar = {}; for (const c of CLS_LIST) { cls[c] = (cw[c] || 0) / cn[c]; build[c] = [0, 1, 2].map(t => (bw[c + t] || 0) / bn[c + t]); bmar[c] = [0, 1, 2].map(t => (bm[c + t] || 0) / bn[c + t]); cmar[c] = CLS_LIST.reduce((s, b) => s + (b === c ? 0 : M[c + '|' + b]), 0) / 5 }
  return { W, T, M, cls, build, bmar, cmar, avgT: tsum / tn, tout: tout / tn, draws };
}
const nm = c => CLS[c].n.padEnd(3, '　'), pc = v => (Math.round(v * 100) + '%').padStart(5, ' ');
function show(R, N, lvl) {
  console.log('胜率表（横着看：左边的职业打上面的职业赢了百分之几；同职业那一格是甲方的胜率）每格 ' + N + ' 场，两边都是「' + K.ARENA_AI[lvl].n + '」，' + (LV ? LV + ' 级' : '10 级和 20 级各一半'));
  console.log('　　　　' + CLS_LIST.map(nm).join(' ') + '  对别的职业合计');
  for (const a of CLS_LIST) console.log(nm(a) + '  ' + CLS_LIST.map(b => pc(R.W[a + '|' + b]) + ' ').join(' ') + '   ' + pc(R.cls[a]));
  console.log('平均一场 ' + R.avgT.toFixed(0) + ' 秒；打到时限的 ' + Math.round(R.tout * 100) + '%；平局 ' + R.draws + ' 场');
  console.log('打完多剩多少血（左边的职业比上面的职业平均多剩百分之几的血；正数 = 占上风）：'); for (const a of CLS_LIST) console.log(nm(a) + '  ' + CLS_LIST.map(b => String(Math.round(R.M[a + '|' + b] * 100)).padStart(5, ' ') + ' ').join(' ') + '   ' + String(Math.round(R.cmar[a] * 100)).padStart(5, ' '));
  console.log('每格平均秒数：'); for (const a of CLS_LIST) console.log(nm(a) + '  ' + CLS_LIST.map(b => String(Math.round(R.T[a + '|' + b])).padStart(5, ' ') + ' ').join(' '));
  console.log('十八套天赋各自的胜率：'); for (const c of CLS_LIST) console.log(nm(c) + '  ' + [0, 1, 2].map(t => TREE[c][t].n + pc(R.build[c][t])).join('　'));
}
if (mode === 'matrix') { const N = +process.argv[3] || 36, lvl = process.argv[4] === undefined ? 2 : +process.argv[4]; show(matrix(N, lvl, +process.env.SEED || 9000), N, lvl) }
/* 调系数：跑一遍 → 胜率高的职业生命调低、胜率高的那套天赋伤害调低 → 再跑。跑完把 ARENA.hp / ARENA.tree 打出来，抄回 22_arena.js */
if (mode === 'tune') {
  if (!K.ARENA.band[LV]) { console.log('要指定调哪一套：LV=10 / 20 / 30 / 40'); process.exit(1) }
  const N = +process.argv[3] || 36, IT = +process.argv[4] || 10, A = K.ARENA.band[LV], r2 = v => Math.round(v * 100) / 100, cl = (v, a, b) => Math.min(b, Math.max(a, v));
  for (const a of CLS_LIST) { A.vs[a] = A.vs[a] || {}; for (const b of CLS_LIST) if (a !== b && !A.vs[a][b]) A.vs[a][b] = 1 }
  for (let it = 0; it < IT; it++) {
    const R = matrix(N, 2, 20000 + it * 7717), step = (it < IT * .6 ? 1 : .6) * (+process.env.STEP || 1); let sd = 0, dn = 0, sh = 0, mx = 0;
    for (const c of CLS_LIST) {
      A.hp[c] = cl(A.hp[c] * Math.exp(-.25 * step * R.cmar[c]), .6, 1.6); sh += A.hp[c];
      if (LV === 20 && process.env.TWO) {      // 旧的：主修 t 的人点满了 t 和 t+1 两系，系数是这两系各一半（天赋每系 22 点以后不这么点了，TWO=1 才走）
        const T = A.tree[c], B = [0, 1, 2].map(t => (T[t] + T[(t + 1) % 3]) / 2 * Math.exp(-.5 * step * R.bmar[c][t]));
        T[0] = cl(B[0] - B[1] + B[2], .3, 2.8); T[1] = cl(B[0] + B[1] - B[2], .3, 2.8); T[2] = cl(-B[0] + B[1] + B[2], .3, 2.8); for (let t = 0; t < 3; t++) { sd += T[t]; dn++ }
      } else for (let t = 0; t < 3; t++) { A.tree[c][t] = cl(A.tree[c][t] * Math.exp(-.5 * step * R.bmar[c][t]), .5, 2.2); sd += A.tree[c][t]; dn++ }
      for (const b of CLS_LIST) if (b !== c) { const m = R.M[c + '|' + b]; mx = Math.max(mx, Math.abs(m)); A.vs[c][b] = r2(cl(A.vs[c][b] * Math.exp(-.45 * step * m), .7, 1.4)) }
    }
    const kd = 1.08 / (sd / dn), kh = 1.03 / (sh / 6); for (const c of CLS_LIST) { A.hp[c] = r2(A.hp[c] * kh); for (let t = 0; t < 3; t++) A.tree[c][t] = r2(A.tree[c][t] * kd) }      // 整体的平均数钉住，免得越调一场越长或越短
    const all = [].concat(...CLS_LIST.map(c => R.build[c])), pw = []; for (const a of CLS_LIST) for (const b of CLS_LIST) if (a !== b) pw.push(R.W[a + '|' + b]);
    console.log('第 ' + (it + 1) + ' 轮：职业 ' + CLS_LIST.map(c => CLS[c].n + pc(R.cls[c])).join(' ') + ' ｜十八套 ' + pc(Math.min(...all)) + '～' + pc(Math.max(...all)) + ' ｜两两对打 ' + pc(Math.min(...pw)) + '～' + pc(Math.max(...pw)) + '，血量差最大 ' + Math.round(mx * 100) + ' ｜一场 ' + R.avgT.toFixed(0) + ' 秒，到时限 ' + Math.round(R.tout * 100) + '%');
  }
  console.log("python3 test/arena_setk.py " + LV + " '" + JSON.stringify(A.hp) + "' '" + JSON.stringify(A.tree) + "' '" + JSON.stringify(A.vs) + "'");
}
if (mode === 'tier') {
  const N = +process.argv[3] || 40;
  console.log('玩家开自动（老手档的脑子）对三档对手的胜率，每格 ' + N + ' 场（对手职业、天赋随机）');
  for (const c of CLS_LIST) {
    const out = [];
    for (let tier = 0; tier < 3; tier++) {
      let w = 0, ts = 0; const R = K.mkRng(500 + tier * 77 + c.length);
      for (let i = 0; i < N; i++) { const me = hero(c, i % 3), foe = K.arenaFoe(me, R, { tier }), G = fight(K.arenaStats(me), foe.ps, 3000 + i * 97 + tier, { lvl: tier, lvlP: 1 }); if (G.result === 'win') w++; ts += G.arena.t }
      out.push(K.ARENA_AI[tier].n + ' ' + Math.round(w / N * 100) + '%（' + Math.round(ts / N) + ' 秒）');
    }
    console.log(CLS[c].n.padEnd(3, '　') + '  ' + out.join('　'));
  }
}
/* 低等级也跑一遍（5～9 级，职业、天赋、档次随机）：不报错、每场都有结果 */
if (mode === 'low') {
  const N = +process.argv[3] || 60, R = K.mkRng(77); let n = 0, tout = 0, ts = 0; const res = { win: 0, lose: 0, draw: 0 };
  for (let i = 0; i < N; i++) {
    const cls = CLS_LIST[Math.floor(R() * 6)], lv = 5 + Math.floor(R() * 5), me = K.newChar('seal', 'human', cls, 't'); me.lv = lv;
    for (const s of K.SLOTS) if (s !== 'trinket') me.eq[s] = K.greenFor(cls, s, K.tierOf(lv)); K.arenaBuild(me, Math.floor(R() * 3), lv - 1);
    const tier = Math.floor(R() * 3), foe = K.arenaFoe(me, R, { tier }), G = fight(K.arenaStats(me), foe.ps, 100 + i, { lvl: tier, lvlP: 1 });
    res[G.result]++; n++; ts += G.arena.t; if (G.arena.why === 'time') tout++;
  }
  console.log('低等级 ' + n + ' 场：赢 ' + res.win + ' 输 ' + res.lose + ' 平 ' + res.draw + '，平均 ' + (ts / n).toFixed(0) + ' 秒，到时限 ' + tout + ' 场');
}
if (mode === 'hash') {
  const run = () => { const G = fight(K.arenaStats(hero('mage', 1)), K.arenaStats(hero('rogue', 0, 'star')), 4242, { lvl: 2, lvlP: 2 }); return K.fightHash(G) + ':' + G.result + ':' + G.tick }; const a = run(), b = run(); console.log('竞技场同种子两遍', a, b, a === b ? '一致' : '不一致！');
}
if (mode === 'one') {
  const a = process.argv[3] || 'mage', b = process.argv[4] || 'warrior', ta = +process.argv[5] || 0, tb = +process.argv[6] || 0, seed = +process.argv[7] || 1, lvl = process.env.LVL === undefined ? 2 : +process.env.LVL;
  const G = fight(K.arenaStats(hero(a, ta)), K.arenaStats(hero(b, tb, 'star')), seed, { lvl, lvlP: lvl }, (G, e) => {
    const A = G.arena, who = id => id === A.a.id ? '甲' + CLS[A.a.cls].n : '乙' + CLS[A.b.cls].n, t = A.t.toFixed(1).padStart(5);
    if (e.k === 'sk') console.log(t, who(e.u), K.SK[e.id].n, '｜血', Math.round(A.a.hp / A.a.hpMax * 100) + '%', Math.round(A.b.hp / A.b.hpMax * 100) + '%', '距', Math.round(Math.hypot(A.a.x - A.b.x, A.a.y - A.b.y)));
    else if (e.k === 'intr') console.log(t, who(e.by), '打断了', e.n); else if (e.k === 'aCc') console.log(t, who(e.t), e.cc === 'imm' ? '免疫控制' : '被' + (e.cc === 'stun' ? '晕' : '定') + ' ' + e.d.toFixed(1) + ' 秒');
    else if (process.env.V && e.k === 'cast') console.log(t, who(e.u), '开始读', K.SK[e.id].n); else if (process.env.V && e.k === 'cancel') console.log(t, who(e.u), '读条断了（走动）');
    else if (e.k === 'miss') console.log(t, who(e.t), '躲开/免疫'); else if (e.k === 'aEnd') console.log(t, '结束', e.res, e.why);
  });
  const A = G.arena; console.log('结果', G.result, A.why, A.t.toFixed(1) + ' 秒', '甲', Math.round(A.a.hp / A.a.hpMax * 100) + '% 伤害 ' + A.a.dmg + ' 治疗 ' + A.a.heal, '乙', Math.round(A.b.hp / A.b.hpMax * 100) + '% 伤害 ' + A.b.dmg + ' 治疗 ' + A.b.heal);
}
