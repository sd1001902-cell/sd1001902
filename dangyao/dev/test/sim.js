// 自动跑局：node test/sim.js [局数] [山0-4] [难度0-2] [人物|all] [策略 syn|rand|mono:fire...] [详情1]
const fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '..', 'src');
const code = ['00_util.js', '10_data.js', '40_game.js', '41_weapons.js', '42_enemies.js'].map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n') +
  '\n;globalThis.__api={newRun,update,choose,closeChest,useUlt,seed,get G(){return G},WEAPONS,RELICS,HEROES,STAGES,BOSSES,ENEMIES,forNear,W_KEYS,W_START,H_KEYS,VIEW,KEY_RELIC,HOOK,RUN_LEN};';
vm.runInThisContext(code);
const A = globalThis.__api;
const N = +process.argv[2] || 6, STG = +process.argv[3] || 0, DIFF = +process.argv[4] || 0, HERO = process.argv[5] || 'all', POL = process.argv[6] || 'syn', DET = +process.argv[7] || 0;
const SKILL = process.env.SKILL ? +process.env.SKILL : 1;   // 机器人走位水平：1 正常，0.5 半吊子
function policy(G, ch) {
  if (POL === 'rand') return Math.floor(Math.random() * ch.length);
  let best = 0, bs = -1e9;
  ch.forEach((c, i) => {
    let s = Math.random() * .5;
    if (c.k === 'evo') s += 100;
    if (c.k === 'w') { const W = A.WEAPONS[c.id]; if (c.nw) { s += G.weapons.length < 6 ? 3 : 0; if (POL.startsWith('mono:')) { const t = POL.slice(5); if (W.el === t || W.form === t) s += 6; else s -= 2 } else { s += (G.synC[W.el] || 0) * 1.2 + (G.synC[W.form] || 0) * 1.2 } } else { s += 2.5 + c.lv * .3 } }
    if (c.k === 'r') { const R = A.RELICS[c.id]; s += 1.5; if (R.key) s += G.weapons.some(w => A.WEAPONS[w.id].el === R.key) ? (c.nw ? 3.5 : 1) : -3; if (c.nw && G.relics.length >= 5 && !R.key) s -= 1 }
    if (s > bs) { bs = s; best = i }
  });
  return best;
}
function bot(G, st) {
  let fx = 0, fy = 0, near = 0;
  const AR = G.hp < G.mhp * .4 ? 120 : 82; A.forNear(G.px, G.py, AR, (e, d2) => { const d = Math.sqrt(d2) || 1, w = (e.boss ? 3 : e.elite ? 1.6 : 1) * Math.pow(Math.max(0, 1 - (d - e.r) / AR), 2) * 3; fx += (G.px - e.x) / d * w; fy += (G.py - e.y) / d * w; near++ });
  if (SKILL >= 1) for (const e of G.enemies) if (e.ai === 'charge' && e.ph === 1) { const dx = G.px - e.x, dy = G.py - e.y, d = Math.hypot(dx, dy); if (d < 220) { const px = -e.vy, py = e.vx, sgn = (dx * px + dy * py) > 0 ? 1 : -1; fx += px * sgn * 3; fy += py * sgn * 3 } }
  for (const b of G.eb) { const dx = G.px - b.x, dy = G.py - b.y, d = Math.hypot(dx, dy); if (d < 70) { const w = (1 - d / 70) * 5; const px = -b.vy, py = b.vx, pl = Math.hypot(px, py) || 1, sgn = (dx * px + dy * py) > 0 ? 1 : -1; fx += (px / pl * sgn * .8 + dx / d * .4) * w; fy += (py / pl * sgn * .8 + dy / d * .4) * w } }
  for (const z of G.ez) { const dx = G.px - z.x, dy = G.py - z.y, d = Math.hypot(dx, dy) || 1; if (d < z.r + 26) { fx += dx / d * 6; fy += dy / d * 6 } }
  const b = G.boss; if (b) { const dx = G.px - b.x, dy = G.py - b.y, d = Math.hypot(dx, dy) || 1; if (d < 150) { fx += dx / d * 2.5; fy += dy / d * 2.5 } if (b.tele && b.tele.k === 'line') { const px = -b.tele.dy, py = b.tele.dx, sgn = (dx * px + dy * py) > 0 ? 1 : -1; fx += px * sgn * 5; fy += py * sgn * 5 } if (b.beam) { fx += -dy / d * 3 * (st.sp || 1); fy += dx / d * 3 * (st.sp || 1) } }
  // 捡东西
  let gx = 0, gy = 0; for (const p of G.picks) { const dx = p.x - G.px, dy = p.y - G.py, d = Math.hypot(dx, dy) || 1; if (d < 260) { gx += dx / d * 3; gy += dy / d * 3 } }
  if (!gx && G.gems.length) { let bd = 1e9, bg = null; for (let i = 0; i < G.gems.length; i += 3) { const g = G.gems[i], d = (g.x - G.px) ** 2 + (g.y - G.py) ** 2; if (d < bd) { bd = d; bg = g } } if (bg) { const d = Math.sqrt(bd) || 1; gx = (bg.x - G.px) / d * 1.1; gy = (bg.y - G.py) / d * 1.1 } }
  st.a = (st.a || 0) + .004; fx += gx + Math.cos(st.a) * .3; fy += gy + Math.sin(st.a) * .3;
  const l = Math.hypot(fx, fy) || 1;
  // 走位水平：反应慢半拍 + 偶尔发呆
  st.ix = st.ix === undefined ? 0 : st.ix; st.iy = st.iy || 0; const k = SKILL >= 1 ? .5 : .12; st.ix += (fx / l - st.ix) * k; st.iy += (fy / l - st.iy) * k;
  G.input.x = st.ix; G.input.y = st.iy;
  if (G.ult.c >= G.ult.need && (near >= 10 || G.boss)) A.useUlt();
}
function runOne(hero, seed0) {
  const log = { lv: [], k: [], hp: [], boss: [], n: [] }; A.seed(seed0); const pool = process.env.FULL === '0' ? A.W_START : A.W_KEYS, av = process.env.AV || 'bo';
  const G = A.newRun(hero, STG, DIFF, av, pool); G.nofx = true;
  const CAPM = process.env.CAPM ? +process.env.CAPM : 0; if (CAPM) { G.D = { ...G.D, hp: G.D.hp * CAPM, dm: 0 }; G.need = 1e12 }
  const LT = [[0, 1], [60, 7], [240, 17], [480, 33], [720, 50], [900, 56]]; const lvAt = t => { for (let i = 1; i < LT.length; i++) if (t <= LT[i][0]) { const a = LT[i - 1], b = LT[i]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]) } return 56 };
  let lastD = 0; log.dps = []; log.xp = []; const st = {}, dt = 1 / 30; let bossStart = 0, hadBoss = null, maxE = 0, hits = 0, lastHp = G.hp;
  for (let step = 0; step < 30 * 60 * 16; step++) {
    if (G.state === 'levelup') { A.choose(policy(G, G.choices)); continue }
    if (G.state === 'chest') { A.closeChest(); continue }
    if (G.state !== 'play') break;
    if (CAPM && G.lvl < lvAt(G.t)) { G.lvl++; G.pend++; const sl = 1 + Math.min(4, Math.floor(G.lvl / 8)); if (sl > G.sig.lv) G.sig.lv = sl }
    bot(G, st); A.update(dt);
    if (G.hp < lastHp - .5) hits++; lastHp = G.hp;
    if (G.boss && !hadBoss) { hadBoss = G.boss; bossStart = G.t } if (hadBoss && hadBoss.dead) { log.boss.push((G.t - bossStart).toFixed(0)); hadBoss = null }
    maxE = Math.max(maxE, G.enemies.length); if (!log.ev1 && G.run.evos > 0) log.ev1 = (G.t / 60).toFixed(1); if (!log.w6 && G.weapons.length >= 6) log.w6 = (G.t / 60).toFixed(1);
    if (step % 1800 === 1799) { log.lv.push(G.lvl); log.k.push(G.kills); log.hp.push(Math.round(G.hp / G.mhp * 100)); log.n.push(G.enemies.length); (log.ev = log.ev || []).push(G.run.evos); const td = Object.values(G.dmgBy).reduce((a, b) => a + b, 0); log.dps.push(Math.round((td - lastD) / 60)); lastD = td; log.xp.push(Math.round(G.xpTot || 0)) }
  }
  const tot = Object.values(G.dmgBy).reduce((a, b) => a + b, 0) || 1;
  for (const k in G.dmgBy) { const own = k === 'sig' || k === 'ult' || k.startsWith('syn') || k === 'nuke' || G.weapons.find(w => w.id === k); if (!own) continue; const key = k === 'sig' ? 'sig_' + hero : k; (AGG[key] = AGG[key] || []).push(G.dmgBy[k] / tot) }
  return { win: G.state === 'win', t: G.t, lvl: G.lvl, kills: G.kills, log, hits, maxE, build: G.weapons.map(w => A.WEAPONS[w.id].n + w.lv + (w.evo ? '★' : '')).join(' '), rel: G.relics.map(r => A.RELICS[r.id].n + r.lv).join(' '), syn: Object.entries(G.syn).filter(e => e[1]).map(e => e[0] + e[1]).join(','), dmg: Object.entries(G.dmgBy).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([k, v]) => (A.WEAPONS[k] ? A.WEAPONS[k].n : k) + Math.round(v / tot * 100) + '%').join(' '), tot, bossAlive: G.boss ? Math.round(G.boss.hp / G.boss.mhp * 100) : -1, ult: G.ult.uses, last: G.lastHit, hitBy: Object.entries(G.hitBy || {}).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => k + ':' + Math.round(v)).join(' ') };
}
const AGG = {};
const heroes = HERO === 'all' ? A.H_KEYS : HERO.split(',');
const t0 = Date.now(); let wins = 0, n = 0;
for (const h of heroes) {
  let w = 0; const rs = [];
  for (let i = 0; i < N; i++) { const r = runOne(h, 1000 + i * 77 + STG * 13); rs.push(r); if (r.win) w++; n++; if (r.win) wins++ }
  const avg = f => (rs.reduce((a, r) => a + f(r), 0) / rs.length);
  console.log(`${A.HEROES[h].n} 山${STG} 难${DIFF} ${POL}: 通关 ${w}/${N}  平均时长 ${(avg(r => r.t) / 60).toFixed(1)}分  等级 ${avg(r => r.lvl).toFixed(0)}  击杀 ${avg(r => r.kills).toFixed(0)}  挨打 ${avg(r => r.hits).toFixed(0)}次  首领用时 ${rs.map(r => r.log.boss.join('/')).join(' | ')}`);
  if (DET) for (const r of rs) console.log(`   ${r.win ? '胜' : '败@' + (r.t / 60).toFixed(1)} lv:${r.log.lv.join(',')} k:${r.log.k.join(',')} hp%:${r.log.hp.join(',')} n:${r.log.n.join(',')} maxE:${r.maxE} 化身${r.ult}次 首次觉醒${r.log.ev1 || '无'}分 六只齐${r.log.w6 || '无'}分 觉醒数:${(r.log.ev || []).join(',')}\n     dps:${r.log.dps.join(',')} xp:${r.log.xp.join(',')}\n     ${r.build} | ${r.rel} | ${r.syn}\n     ${r.dmg}${r.bossAlive >= 0 ? ' 首领剩' + r.bossAlive + '%' : ''}\n     挨打来源: ${r.hitBy}  最后一下: ${r.last}`);
}
console.log(`共 ${n} 局，通关 ${wins}，用时 ${((Date.now() - t0) / 1000).toFixed(1)} 秒`);

if (process.env.AGG) { const rows = Object.entries(AGG).map(([k, v]) => [A.WEAPONS[k] ? A.WEAPONS[k].n + '(' + A.WEAPONS[k].el[0] + '/' + A.WEAPONS[k].form[0] + ')' : k, v.length, v.reduce((a, b) => a + b, 0) / v.length]).sort((a, b) => b[2] - a[2]); console.log(rows.map(r => `${r[0]} ×${r[1]} ${(r[2] * 100).toFixed(1)}%`).join('\n')) }
