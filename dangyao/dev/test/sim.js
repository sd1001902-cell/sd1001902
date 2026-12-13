// 自动跑局：node test/sim.js [局数] [山0-4] [难度0-2] [人物|all] [策略 syn|same|rand|mono:fire...] [详情1]
const fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '..', 'src');
const code = ['00_util.js', '10_data.js', '40_game.js', '41_weapons.js', '42_enemies.js'].map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n') +
  '\n;if(process.env.HPG)HP_G=+process.env.HPG;if(process.env.BK)BEAST_K=+process.env.BK;if(process.env.DK)DMG_K=+process.env.DK;if(process.env.AFFP)AFF_P=+process.env.AFFP;if(process.env.HPG2)HP_G2=+process.env.HPG2;if(process.env.DG2)DMG_G2=+process.env.DG2;if(process.env.HPOOL)HELL_POOL=+process.env.HPOOL;if(process.env.HRISE)HELL_RISE=+process.env.HRISE;globalThis.__api={sigPick,goEndless,SIG_UP,newRun,update,choose,crateTake,useUlt,seed,buy,canBuy,merge,canMerge,sell,rerollShop,rerollCost,nextWave,recalc,addMat,nextStep,get G(){return G},WEAPONS,ITEMS,HEROES,STAGES,BOSSES,ENEMIES,FORMS,forNear,W_KEYS,W_START,H_KEYS,VIEW,ARENA,HOOK,WAVES,STATS};';
vm.runInThisContext(code);
const A = globalThis.__api;
const N = +process.argv[2] || 6, STG = +process.argv[3] || 0, DIFF = +process.argv[4] || 0, HERO = process.argv[5] || 'all', POL = process.argv[6] || 'syn', DET = +process.argv[7] || 0;
const SKILL = process.env.SKILL ? +process.env.SKILL : 1;   // 机器人走位水平：1 正常，0.5 半吊子
const START = process.env.START || '';
const SIGPICK = process.env.SIGPICK || 'r';   // 升阶二选一怎么挑：0 都挑第一条，1 都挑第二条，r 随机
const ENDLESS = !!process.env.ENDLESS;       // 通关后接着打无尽，看能撑到第几波
function mainStat(G) { let bf = 'proj', bc = -1; for (const f of ['proj', 'orbit', 'summon', 'zone']) if (G.synC[f] > bc) { bc = G.synC[f]; bf = f } return A.FORMS[bf].st }
function statW(G) {
  const ms = mainStat(G), w = G.wave, low = G._minHp < .35 ? 1.6 : 1;
  const W = { mhp: .045 * low, regen: .16 * low, leech: .16 * low, dmg: .13, wu: .12, she: .12, fa: .12, yu: .12, aspd: .11, crit: .07, range: .03, armor: .5 * low, dodge: .07 * low, spd: .03, luck: .012, harvest: w <= 5 ? .16 : w <= 9 ? .06 : 0 };
  W[ms] = .4; const ss = A.FORMS[G.H.sig.form].st; W[ss] = process.env.FOCUS ? 1.5 : ss === ms ? .6 : .5;      // FOCUS=1：像真人那样一门心思堆本命兵器吃的属性 for (const x of G.weapons) { if (x.id === 'dangkang') W.luck += .06; if (x.id === 'chenghuang') W.mhp += .03; if (x.id === 'zouwu') W.spd += .1 }
  return W;
}
function tagOK(W, G) { if (POL.startsWith('mono:')) { const t = POL.slice(5); return W.el === t || W.form === t } return true }
function scoreGood(G, g) {
  if (POL === 'rand') return Math.random() * 3 + .3;
  if (g.k === 'w') {
    const W = A.WEAPONS[g.id], full = G.weapons.length >= G.slots;
    if (POL === 'same') return g.id === G.weapons[0].id ? 20 + g.tier : 0;
    if (full) return tagOK(W, G) ? 9 + g.tier * 2 : 0;
    if (!tagOK(W, G)) return G.weapons.length < 2 ? 2 : 0;
    return 6 + g.tier * 2.5 + (G.synC[W.el] || 0) * 1.2 + (G.synC[W.form] || 0) * 1.2 + (G.weapons.some(x => x.id === g.id) ? 2 : 0);
  }
  const I = A.ITEMS[g.id], SW = statW(G); let v = I.fx ? 3 + I.t : 0; for (const k in I.m) v += SW[k] * I.m[k];
  return v / (I.p / 20) > .55 ? v / (I.p / 20) * 2.2 : 0;
}
function mergeAll(G) { let m = true; while (m) { m = false; for (let i = 0; i < G.weapons.length; i++) if (A.canMerge(i)) { A.merge(i); m = true; break } } }
function shopBot(G) {
  if (POL !== 'nomerge') mergeAll(G); let re = 0;
  for (let round = 0; round < 12; round++) {
    let best = -1, bs = 0; G.shop.forEach((g, i) => { if (!A.canBuy(g)) return; const s = scoreGood(G, g); if (s > bs) { bs = s; best = i } });
    if (best >= 0) { A.buy(best); mergeAll(G); continue }
    const c = A.rerollCost(); if (re < 4 && G.gold >= c + 22 * (1 + .1 * G.wave)) { A.rerollShop(); re++; continue }
    break;
  }
  // 清掉不合流派的散兽（满了之后）
  if (POL.startsWith('mono:') && G.weapons.length >= G.slots) for (let i = G.weapons.length - 1; i >= 0; i--) if (!tagOK(A.WEAPONS[G.weapons[i].id], G) && G.weapons.length > 1) A.sell(i);
}
function upBot(G) { if (POL === 'rand') return Math.floor(Math.random() * G.choices.length); const SW = statW(G); let b = 0, bs = -1e9; G.choices.forEach((c, i) => { const s = SW[c.k] * c.v + Math.random() * .01; if (s > bs) { bs = s; b = i } }); return b }
function bot(G, st) {
  let fx = 0, fy = 0, near = 0;
  const AR = G.hp < G.mhp * .4 ? 105 : 72; A.forNear(G.px, G.py, AR, (e, d2) => { const d = Math.sqrt(d2) || 1, w = (e.boss ? 3 : e.elite ? 1.6 : 1) * Math.pow(Math.max(0, 1 - (d - e.r) / AR), 2) * 3; fx += (G.px - e.x) / d * w; fy += (G.py - e.y) / d * w; near++ });
  if (SKILL >= 1) for (const e of G.enemies) if (e.ai === 'charge' && e.ph === 1) { const dx = G.px - e.x, dy = G.py - e.y, d = Math.hypot(dx, dy); if (d < 180) { const px = -e.vy, py = e.vx, sgn = (dx * px + dy * py) > 0 ? 1 : -1; fx += px * sgn * 3; fy += py * sgn * 3 } }
  for (const b of G.eb) { const dx = G.px - b.x, dy = G.py - b.y, d = Math.hypot(dx, dy); if (d < 70) { const w = (1 - d / 70) * 5; const px = -b.vy, py = b.vx, pl = Math.hypot(px, py) || 1, sgn = (dx * px + dy * py) > 0 ? 1 : -1; fx += (px / pl * sgn * .8 + dx / d * .4) * w; fy += (py / pl * sgn * .8 + dy / d * .4) * w } }
  for (const z of G.ez) { const dx = G.px - z.x, dy = G.py - z.y, d = Math.hypot(dx, dy) || 1; if (d < z.r + 26) { fx += dx / d * 6; fy += dy / d * 6 } }
  for (const m of G.marks) { const dx = G.px - m.x, dy = G.py - m.y, d = Math.hypot(dx, dy) || 1; if (d < 40 && m.t < .5) { fx += dx / d * 2; fy += dy / d * 2 } }
  const b = G.boss; if (b) { const dx = G.px - b.x, dy = G.py - b.y, d = Math.hypot(dx, dy) || 1; if (d < 130) { fx += dx / d * 2.5; fy += dy / d * 2.5 } if (b.tele && b.tele.k === 'line') { const px = -b.tele.dy, py = b.tele.dx, sgn = (dx * px + dy * py) > 0 ? 1 : -1; fx += px * sgn * 5; fy += py * sgn * 5 } if (b.beam) { fx += -dy / d * 3 * (st.sp || 1); fy += dx / d * 3 * (st.sp || 1) } }
  // 别被挤到墙角
  const ex = A.ARENA.hw - Math.abs(G.px), ey = A.ARENA.hh - Math.abs(G.py); if (ex < 70) fx -= Math.sign(G.px) * (1 - ex / 70) * 4; if (ey < 70) fy -= Math.sign(G.py) * (1 - ey / 70) * 4;
  // 捡东西
  let gx = 0, gy = 0; for (const p of G.picks) { const dx = p.x - G.px, dy = p.y - G.py, d = Math.hypot(dx, dy) || 1; if (d < 200) { gx += dx / d * 2.5; gy += dy / d * 2.5 } }
  if (!gx && G.gems.length) { let bd = 1e9, bg = null; for (let i = 0; i < G.gems.length; i += 2) { const g = G.gems[i], d = (g.x - G.px) ** 2 + (g.y - G.py) ** 2; if (d < bd) { bd = d; bg = g } } if (bg) { const d = Math.sqrt(bd) || 1; gx = (bg.x - G.px) / d * 1.1; gy = (bg.y - G.py) / d * 1.1 } }
  st.a = (st.a || 0) + .004; fx += gx + Math.cos(st.a) * .3; fy += gy + Math.sin(st.a) * .3;
  const l = Math.hypot(fx, fy) || 1;
  st.ix = st.ix === undefined ? 0 : st.ix; st.iy = st.iy || 0; const k = SKILL >= 1 ? .5 : .12; st.ix += (fx / l - st.ix) * k; st.iy += (fy / l - st.iy) * k;
  G.input.x = st.ix; G.input.y = st.iy;
  if (G.ult.c >= G.ult.need && (near >= 8 || G.boss)) A.useUlt();
}
const GRANT = process.env.GRANT ? process.env.GRANT.split(',').map(Number) : null;
function runOne(hero, seed0) {
  A.seed(seed0); const pool = process.env.FULL === '0' ? A.W_START : A.W_KEYS, av = process.env.AV || 'bo';
  const G = A.newRun(hero, STG, DIFF, av, pool, START || undefined); G.nofx = true; G._minHp = 1; if (process.env.HPX) G.D = { ...G.D, hp: G.D.hp * +process.env.HPX, dm: process.env.NODMG ? 0 : G.D.dm };
  const st = {}, dt = 1 / 30, log = { g: [], lv: [], k: [], mh: [], dps: [], n: [], boss: [], w: [] };
  let lastGold = 0, lastK = 0, lastD = 0, minHp = 1, maxE = 0, hits = 0, lastHp = G.hp, bossT = 0, hadBoss = null, wt0 = 0;
  for (let step = 0; step < 30 * 60 * 30; step++) {
    const s = G.state;
    if (s === 'shop' && GRANT && G._granted !== G.wave) { G._granted = G.wave; const t = GRANT[G.wave - 1] || 0; G.gold = 0; G.run.goldTot -= 0; A.addMat(t); if (G.pend > 0) { A.nextStep(); continue } }
    if (s === 'sigup') { A.sigPick(SIGPICK === 'r' ? (Math.random() < .5 ? 0 : 1) : +SIGPICK); continue }
    if (s === 'loot') { if (G.crate) A.crateTake(true); else A.choose(upBot(G)); continue }
    if (s === 'win' && ENDLESS && !G.endless) { A.goEndless(); continue }
    if (s === 'shop') {
      const td = Object.values(G.dmgBy).reduce((a, b) => a + b, 0);
      log.g.push(G.run.goldTot - lastGold); lastGold = G.run.goldTot; log.lv.push(G.lvl); log.k.push(G.kills - lastK); lastK = G.kills; log.mh.push(Math.round(minHp * 100)); log.dps.push(Math.round((td - lastD) / Math.max(1, G.t - wt0))); lastD = td; wt0 = G.t; log.n.push(maxE); maxE = 0; G._minHp = minHp; minHp = 1;
      shopBot(G); log.w.push(G.weapons.map(w => w.tier + 1).join('')); if (process.env.AFF && G.wave + 1 >= 3 && (G.wave + 1) % 5) G.nextAff = process.env.AFF; A.nextWave(); lastHp = G.hp; continue;
    }
    if (s !== 'play' && s !== 'waveEnd') break;
    if (s === 'play') bot(G, st); A.update(dt);
    if (G.hp < lastHp - .5) hits++; lastHp = G.hp; minHp = Math.min(minHp, G.hp / G.mhp); maxE = Math.max(maxE, G.enemies.length);
    if (G.boss && !hadBoss) { hadBoss = G.boss; bossT = G.t } if (hadBoss && hadBoss.dead) { log.boss.push((G.t - bossT).toFixed(0)); hadBoss = null } else if (hadBoss && !G.boss) { log.boss.push('跑' + Math.round(hadBoss.hp / hadBoss.mhp * 100) + '%'); hadBoss = null }
  }
  const tot = Object.values(G.dmgBy).reduce((a, b) => a + b, 0) || 1;
  SIGSH.push((G.dmgBy.sig || 0) / tot); for (const k in G.dmgBy) { if (!A.WEAPONS[k]) continue; const cnt = G.weapons.filter(w => w.id === k).length || 1; (AGG[k] = AGG[k] || []).push(G.dmgBy[k] / tot / cnt * G.weapons.length) }
  return { win: G.run.win, wave: G.state === 'win' ? 15 : G.wave, endW: G.run.wave, ups: G.sig.ups.map(u => A.SIG_UP[hero][u.t - 1][u.c].n).join('/'), affs: G._affs || '', t: G.t, lvl: G.lvl, kills: G.kills, gold: G.run.goldTot, log, hits, build: G.weapons.map(w => A.WEAPONS[w.id].n + '凡灵仙神'[w.tier]).join(' '), items: G.itemN, syn: Object.entries(G.syn).filter(e => e[1]).map(e => e[0] + e[1] * 2).join(','), dmg: Object.entries(G.dmgBy).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([k, v]) => (A.WEAPONS[k] ? A.WEAPONS[k].n : k === 'sig' ? '本命' + G.H.sig.n : k) + Math.round(v / tot * 100) + '%').join(' '), bossAlive: G.boss ? Math.round(G.boss.hp / G.boss.mhp * 100) : -1, ult: G.ult.uses, last: G.lastHit, hitBy: Object.entries(G.hitBy || {}).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => k + ':' + Math.round(v)).join(' '), attr: Object.entries(G.attr).filter(e => e[1]).map(e => A.STATS[e[0]].n + Math.round(e[1])).join(' ') };
}
const AGG = {}, SIGSH = [], ALLR = [];
const heroes = HERO === 'all' ? A.H_KEYS : HERO.split(',');
const t0 = Date.now(); let wins = 0, n = 0;
for (const h of heroes) {
  let w = 0; const rs = [];
  for (let i = 0; i < N; i++) { const r = runOne(h, 1000 + i * 77 + STG * 13); rs.push(r); ALLR.push(r); if (r.win) w++; n++; if (r.win) wins++ }
  const avg = f => (rs.reduce((a, r) => a + f(r), 0) / rs.length);
  const dw = {}; for (const r of rs) if (!r.win) dw[r.wave] = (dw[r.wave] || 0) + 1; const sgs = SIGSH.slice(-rs.length), sg = Math.round(sgs.reduce((a, b) => a + b, 0) / sgs.length * 100);
  console.log(`${A.HEROES[h].n} 山${STG} 难${DIFF} ${POL}: 通关 ${w}/${N}  平均打到第 ${avg(r => r.wave).toFixed(1)} 波  用时 ${(avg(r => r.t) / 60).toFixed(1)}分  等级 ${avg(r => r.lvl).toFixed(0)}  击杀 ${avg(r => r.kills).toFixed(0)}  魂玉 ${avg(r => r.gold).toFixed(0)}  挨打 ${avg(r => r.hits).toFixed(0)}次  本命 ${sg}%  倒在: ${Object.entries(dw).map(e => '第' + e[0] + '波×' + e[1]).join(' ') || '无'}`);
  if (DET) for (const r of rs) console.log(`   ${r.win ? '胜' : '败@第' + r.wave + '波'} 魂玉/波:${r.log.g.join(',')}\n     等级:${r.log.lv.join(',')} 击杀:${r.log.k.join(',')}\n     最低血%:${r.log.mh.join(',')} 场上最多:${r.log.n.join(',')}\n     秒伤:${r.log.dps.join(',')} 凶兽:${r.log.boss.join('/')} 化身${r.ult}次\n     阵容变化:${r.log.w.join(' ')}\n     ${r.build} | 灵物${r.items}件 | ${r.syn} | 升阶选了 ${r.ups}\n     ${r.attr}\n     ${r.dmg}${r.bossAlive >= 0 ? ' 首领剩' + r.bossAlive + '%' : ''}\n     挨打来源: ${r.hitBy}  最后一下: ${r.last}`);
}
if (ENDLESS) console.log('无尽：通关的那些局打完的波数 ' + ALLR.filter(r => r.win).map(r => r.endW).sort((a, b) => a - b).join(' '));
console.log(`共 ${n} 局，通关 ${wins}，本命兵器占输出 ${(SIGSH.reduce((a, b) => a + b, 0) / SIGSH.length * 100).toFixed(0)}%，用时 ${((Date.now() - t0) / 1000).toFixed(1)} 秒`);
if (process.env.AGG) { const rows = Object.entries(AGG).map(([k, v]) => [A.WEAPONS[k].n + '(' + A.WEAPONS[k].el[0] + '/' + A.WEAPONS[k].form[0] + ')', v.length, v.reduce((a, b) => a + b, 0) / v.length]).sort((a, b) => b[2] - a[2]); console.log(rows.map(r => `${r[0]} ×${r[1]} ${(r[2] * 100).toFixed(0)}%`).join('\n')) }
