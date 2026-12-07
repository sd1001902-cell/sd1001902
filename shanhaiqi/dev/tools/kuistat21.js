// 雷震最好的站位里，夔换不同的御魂：夔占全队多少伤害、多少是暴击、多少打在七成血以上的敌人身上。node tools/kuistat21.js（M1、M2：一群、首领那关的妖物倍数）
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['core.js', 'data.js', 'grid.js', 'kits.js', 'foes.js', 'more.js', 'game.js', 'modes.js'].map(f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8')).join('\n');
const ctx = { console, Math, localStorage: { getItem() { return null; }, setItem() { } } }; vm.createContext(ctx);
vm.runInContext(src + '\nthis.API={stdGear,makeGrid,rng,mainHellStage,BK,POOL3,S_MAIN,S_SUB,SOUL_LV,SUB_STEP,SOULS};', ctx);
const A = ctx.API, KEY = {}; for (const k of A.POOL3) KEY[A.BK[k].n] = k;
function gear(set, m4, star = 6, lv = 15) { const g = { atk: 0, hp: 0, def: 0, spd: 0, crit: 0, cdmg: 0, s4: null }, mv = st => A.S_MAIN[st] * (star / 6) * (.4 + .6 * lv / A.SOUL_LV), rolls = (2 + Math.floor(lv / A.SUB_STEP)) * 4 * .85 / 5;
  g.atk += mv('atk'); g.hp += mv('hp'); g.def += mv('def'); g[m4] += mv(m4); for (const st in A.S_SUB) g[st] += rolls * A.S_SUB[st] * star / 6; g[A.SOULS[set][3][0]] += A.SOULS[set][3][1]; g.s4 = set; return g; }
const team = kg => { const o = { kui: kg, dijiang: ['jiaguo', 'spd'], fenghuang: ['jiaguo', 'spd'] }; const [f, b] = '陆吾 夔 帝江 / 酸与 凤皇 九尾狐'.split('/').map(x => x.trim().split(/\s+/).map(n => KEY[n]));
  return f.map((k, i) => ({ k, row: 0, col: [1, 0, 2][i] })).concat(b.map((k, i) => ({ k, row: 1, col: [1, 0, 2][i] }))).map(t => ({ ...t, lv: 100, adv: 5, sl: [5, 5, 5], gear: o[t.k] ? gear(...o[t.k]) : A.stdGear(t.k, 6, 15) })); };
for (const [nm, si, mul] of [['一群', 106, +process.env.M1 || 33], ['首领', 109, +process.env.M2 || 30]]) { const st = A.mainHellStage(si);
  for (const kg of [['dansu', 'atk'], ['wenyu', 'atk'], ['dili', 'atk'], ['dansu', 'cdmg'], ['wenyu', 'cdmg']]) {
    let win = 0, kd = 0, td = 0, kc = 0, khi = 0, n = 60, kd1 = 0;
    for (let i = 0; i < n; i++) { const B = A.makeGrid(team(kg), st.team.map(s => ({ ...s, lv: st.lv, mul, hpx: (s.hpx || 1) * (st.hpx || 1) })), { rnd: A.rng(i * 13 + 5) }); B.run(); if (B.win) win++;
      const ku = B.units.find(u => u.k === 'kui' && u.side === 0);
      for (const e of B.ev) if (e.e === 'hit') { const a = B.units[e.a], d = B.units[e.d]; if (!a || !d || a.side !== 0) continue; td += e.v; if (a === ku) { kd += e.v; if (e.crit) kc += e.v; if ((e.hp + e.v) / d.maxhp > .7) khi += e.v; } } }
    console.log(nm, kg.join('/').padEnd(12), '胜', (win / n * 100).toFixed(0) + '%', ' 夔占全队伤害', (kd / td * 100).toFixed(0) + '%', ' 夔的伤害里暴击的', (kc / kd * 100).toFixed(0) + '%', ' 打七成血以上的', (khi / kd * 100).toFixed(0) + '%'); } }
