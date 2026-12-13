/* ================= 一局的内核（土豆兄弟式：一波一波打，波间开匣子、加属性、逛集市）。不碰画面，画面和声音从 HOOK 接出去 ================= */
let G = null;
const VIEW = { w: 270, h: 585 };
const ARENA = { hw: 310, hh: 410 };        // 擂台半宽半高
const HOOK = { sfx() { }, shake() { }, banner() { }, onStep() { }, onEnd() { }, onBoss() { }, onWarn() { }, onWave() { } };
const PR = 8, SPD_K = 1.25, WAVES = 15;
const WAVE_T = [20, 25, 30, 30, 35, 35, 40, 40, 45, 45, 50, 50, 55, 60, 0];   // 每波多少秒；最后一波打死山主为止
const BOSS_W = { 5: 0, 10: 1, 15: 2 };
// 无尽：第 15 波之后每波 60 秒，每五波来一只凶兽路过（三只轮着来）
function waveTime(w) { return w <= WAVES ? WAVE_T[w - 1] : 60 }
function bossAt(w) { return w <= WAVES ? BOSS_W[w] : w % 5 === 0 ? (w / 5 - 1) % 3 : undefined }
const BOSS_K = [340, 340, 420], BOSS_DMG = [12, 16, 20], BOSS_STAGE = [1, 1.12, 1.25, 1.4, 1.55, 1.65, 1.75, 1.85, 1.95, 2.1];
const ROST_W = [1, 2, 3, 5, 7, 9], ROST_WT = [10, 6, 6, 4, 4, 1.6];
function xpNeed(l) { return (l + 3) * (l + 3) }
let HP_G = 1.55, HP_G2 = 1.3;        // 每波血量的倍率；HP_G2 是无尽（第 15 波之后）的
function endN(w) { const n = Math.max(0, w - WAVES); return n + Math.max(0, n - 8) }      // 无尽的深度：过了第 23 波，每波按两波算，越往后越陡
function waveHp(w) { return w <= WAVES ? Math.pow(HP_G, w - 1) : Math.pow(HP_G, WAVES - 1) * Math.pow(HP_G2, endN(w)) }
let DMG_K = 1.5, AFF_P = .5;       // AFF_P：一波带词条的几率
let DMG_G2 = 1.22;                   // 无尽里妖物下手每波再重两成多、还越跑越快、越来越不吃控制：堆再多护甲、跑得再快也总有撑不住的时候
function waveDmg(w) { const x = Math.min(w, WAVES) - 1; return (1 + DMG_K * (.2 * x + .012 * x * x)) * (w > WAVES ? Math.pow(DMG_G2, endN(w)) : 1) }
function waveRate(w) { return 3.2 + .5 * w + .1 * w * w }
function waveCap(w) { return Math.min(230, 26 + 12 * w + .5 * w * w) }

function sigTier(l) { let t = 0; for (let i = 1; i < 4; i++) if (l >= SIG_LV[i]) t = i; return t }
function mkW(id, tier) { return { id, tier, evo: tier === 3, t: rr(.1, .5), st: {}, ph: 0 } }
function newRun(heroId, stageIdx, diff, avatarId, pool, startW) {
  const H = HEROES[heroId], ST = STAGES[stageIdx];
  G = {
    t: 0, wt: 0, wave: 1, waveT: WAVE_T[0], hero: heroId, H, stageIdx, ST, diff, D: DIFFS[diff], avatar: avatarId || 'bo', pool: pool || W_KEYS,
    px: 0, py: 0, face: 1, moving: false, aim: 0, input: { x: 0, y: 0 },
    hp: H.hp, mhp: H.hp, lvl: 1, xp: 0, need: xpNeed(1), gold: 0, kills: 0, inv: 0,
    weapons: [], sig: { tier: 0, t: .4, n: 0, atk: 0, face: 1, aim: 0, st: {}, ups: [], m: null }, sigQ: [], sigNew: 0, ccK: 1, aff: null, nextAff: null, affGold: 0, endless: false, gemC: 0, gemT: -9, items: {}, itemN: 0, up: {}, hpB: 0, harvB: 0, attr: null, S: null, syn: {}, synC: {}, synN: 0, slots: 6,
    enemies: [], shots: [], zones: [], minions: [], gems: [], picks: [], eb: [], ez: [], booms: [], marks: [],
    bolts: [], parts: [], texts: [], decals: [], rings: [], slashes: [],
    boss: null, spawnAcc: 0, eliteQ: [], evAt: -1, dotT: 0, synT: { thunder: 3, wind: 4 }, itT: { jw: 2.5, qn: 5 }, sid: 1, dropP: 1, waveCrates: 0,
    ult: { c: 0, need: 80, on: 0, uses: 0, st: {} }, leechB: 10,
    crateQ: [], crate: null, pend: 0, choices: null, shop: null, rerollN: 0, upRe: 0, freeRe: 0,
    revUsed: false, nvwaUsed: false, dmgBy: {}, state: 'play', endT: 0, finalDead: false, nofx: false,
    run: { kills: 0, wave: 0, lvl: 1, bossKills: 0, passKills: 0, cleanBoss: 0, maxSyn: 0, maxTier: 0, gods: 0, maxCrit: 0, maxGold: 0, goldTot: 0, maxHp: 0, maxSpd: 0, items: 0, same: 0, sig: 0, time: 0, win: false, endless: false, seen: {} },
  };
  const sw = startW && WEAPONS[startW] ? startW : H.start.find(id => G.pool.includes(id)) || G.pool[0];
  G.startW = sw;
  G.weapons.push(mkW(sw, 0));
  if (heroId === 'huangdi') G.weapons.push(mkW(pick(G.pool), 0));
  recalc(); G.hp = G.mhp; beginWave();
  return G;
}

/* —— 属性汇总：人物 + 升级 + 灵物 + 羁绊。G.attr 是十六项的数，G.S 是算好的倍率 —— */
function recalc() {
  const H = G.H, A = {}, it = G.items; for (const k of S_KEYS) A[k] = (H.m[k] || 0) + (G.up[k] || 0);
  A.crit += 3;
  for (const id in it) { const n = it[id], m = ITEMS[id].m; for (const k in m) A[k] += m[k] * n }
  const sm = { dmg: 1, cd: 1, rad: 1, num: 0, pierce: 0, crit: 0, cmul: 0, burn: 0, frz: 0, stun: 0, vul: 0, exec: 0, lh: 0, kboom: 0, beast: 0, f: {} };
  for (const u of G.sig.ups) { const m = SIG_UP[G.hero][u.t - 1][u.c].m; for (const k in m) { const v = m[k]; if (k === 'a') { for (const s in v) A[s] += v[s] } else if (k === 'f') sm.f[v] = 1; else if (k === 'cd' || k === 'rad') sm[k] *= v; else sm[k] += v } }
  G.sig.m = sm;
  const c = {}; for (const k of SYN_KEYS) c[k] = 0; const seen = {}; let gods = 0, same = 0; G.dkEvo = G.chEvo = false;
  for (const w of G.weapons) { const W = WEAPONS[w.id]; c[W.el]++; c[W.form]++; w.ph = (seen[w.id] || 0) * 2.399; seen[w.id] = (seen[w.id] || 0) + 1; same = Math.max(same, seen[w.id]); if (w.tier === 3) { gods++; if (w.id === 'xuanwu') A.armor += 5; if (w.id === 'dangkang') G.dkEvo = true; if (w.id === 'chenghuang') G.chEvo = true } }
  c[H.sig.form]++; if (ELS[H.sig.el]) c[H.sig.el]++;
  const syn = {}; let n = 0, mt = 0; for (const k in c) { syn[k] = c[k] >= 6 ? 3 : c[k] >= 4 ? 2 : c[k] >= 2 ? 1 : 0; if (syn[k]) n++; mt = Math.max(mt, syn[k]) }
  G.syn = syn; G.synC = c; G.synN = n;
  if (syn.wind >= 1) A.spd += 10; if (syn.earth >= 1) A.armor += 3; if (syn.odd >= 1) A.luck += 20; if (syn.odd >= 2) A.harvest += 12; if (syn.odd >= 3) { A.wu += 6; A.she += 6; A.fa += 6; A.yu += 6 }
  A.harvest += G.harvB;
  A.mhp = Math.max(10, Math.round(H.hp + (G.lvl - 1) * 3 + G.hpB + A.mhp));
  const S = {
    dmg: Math.max(.1, 1 + A.dmg / 100), cd: 100 / (100 + Math.max(-60, A.aspd)), area: Math.max(.5, 1 + A.range / 100), spd: H.spd * Math.max(.4, 1 + A.spd / 100), magnet: 54 * (1 + .8 * (it.cishi || 0)),
    armorK: A.armor >= 0 ? 15 / (15 + A.armor) : (15 - 2 * A.armor) / (15 - A.armor), dodge: Math.min(G.hero === 'change' ? 75 : 60, Math.max(0, A.dodge)) / 100,
    crit: Math.max(0, A.crit) / 100, critMul: G.hero === 'xiwangmu' ? 2.6 : 2, regen: Math.max(0, A.regen) * .25, leech: Math.max(0, A.leech) / 100, luck: A.luck,
    el: { fire: 1, thunder: 1, poison: 1, wind: 1, ice: 1, earth: 1, odd: 1, phys: 1 }, fm: { proj: 1, orbit: 1, summon: 1, zone: 1 },
    beast: 1 + sm.beast, projAdd: 0, pierceAdd: 0, summonAdd: 0, orbitSpd: 1, orbitArea: 1, zoneArea: 1, zoneSlow: 0, zoneDur: 1, kb: 1, burnMul: 1, thCrit: 0, projCrit: 0, psnMax: 0, takeMul: 1, slowB: 0,
  };
  if (G.hero === 'houyi') S.pierceAdd += 1; if (G.hero === 'nvba') S.el.fire *= 1.3; if (G.hero === 'shennong') S.el.poison *= 1.3; if (G.hero === 'dayu') S.el.ice *= 1.3;
  if (G.hero === 'jingwei') { S.summonAdd += 1; S.fm.proj *= .7; S.fm.orbit *= .7; S.fm.zone *= .7 }
  if (G.hero === 'kuafu') S.dmg += Math.max(0, A.spd) * .005;
  if (syn.fire >= 1) S.burnMul = 1.3; if (syn.fire >= 3) S.burnMul = 1.95; if (sm.f.blaze) S.burnMul *= 1.5;
  if (syn.thunder >= 1) S.thCrit = .1; if (syn.poison >= 1) S.psnMax = 3; if (syn.wind >= 3) S.kb = 2; if (syn.ice >= 1) S.slowB = .15;
  if (syn.earth >= 3) S.dmg += Math.floor(A.mhp / 20) * .01;
  if (syn.proj >= 1) S.pierceAdd += 1; if (syn.proj >= 2) S.projAdd += 1; if (syn.proj >= 3) { S.projAdd += 1; S.projCrit = .15 }
  if (syn.orbit >= 1) S.orbitSpd = 1.25; if (syn.orbit >= 2) S.takeMul *= .85; if (syn.orbit >= 3) { S.orbitArea = 1.3; S.takeMul *= .85 }
  if (syn.summon >= 1) S.fm.summon *= 1.2; if (syn.summon >= 2) S.summonAdd += 1; if (syn.summon >= 3) S.summonAdd += 1;
  if (syn.zone >= 1) S.zoneArea = 1.15; if (syn.zone >= 2) S.zoneSlow = .3; if (syn.zone >= 3) S.zoneDur = 1.5;
  G.slots = (H.slots || 6) + (it.kunlunyu ? 1 : 0);
  if (A.mhp !== G.mhp) { if (A.mhp > G.mhp) G.hp += A.mhp - G.mhp; G.mhp = A.mhp; G.hp = Math.min(G.hp, G.mhp) }
  G.attr = A; G.S = S;
  const r = G.run; r.maxSyn = Math.max(r.maxSyn, n); r.maxTier = Math.max(r.maxTier, mt); r.gods = Math.max(r.gods, gods); r.maxCrit = Math.max(r.maxCrit, A.crit); r.maxHp = Math.max(r.maxHp, A.mhp); r.maxSpd = Math.max(r.maxSpd, A.spd); r.items = Math.max(r.items, G.itemN); r.same = same;
}
function heroDyn() { return G.hero === 'xingtian' ? 1 + (G.sig.m.f.rage2 ? 1 : .5) * (1 - G.hp / G.mhp) : 1 }
// 改了阵容之后：重算，并报出新凑成的羁绊
function rebuild() { const old = G.syn; recalc(); for (const k in G.syn) if (G.syn[k] > (old[k] || 0)) { HOOK.banner('羁绊 · ' + SYN[k].n + ['', '', ' · 四', ' · 六'][G.syn[k]], 1); HOOK.sfx('evo') } }
function heal(v) { G.hp = Math.min(G.mhp, G.hp + v) }

/* —— 画面用的零碎（模拟时 nofx 直接跳过） —— */
function fxPart(kind, x, y, n, col, sp = 90) { if (G.nofx || G.parts.length > 260) return; for (let i = 0; i < n; i++) { const a = rnd() * TAU, v = sp * (.3 + rnd() * .9); G.parts.push({ k: kind, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, life: .25 + rnd() * .35, ml: .6, s: 1.5 + rnd() * 2.5, col }) } }
function fxText(e, d, crit) { if (G.nofx) return; if (e.tx && e.tx.life > .25) { e.tx.v += d; e.tx.life = .6; e.tx.crit = e.tx.crit || crit; return } if (G.texts.length > (crit ? 22 : 10)) return; const t = { x: e.x + rr(-5, 5), y: e.y - e.r - 4, v: d, life: .6, crit }; e.tx = t; G.texts.push(t) }
function fxWord(x, y, s, col) { if (G.nofx) return; G.texts.push({ x, y, s, col, life: .7 }) }
function fxBolt(x0, y0, x1, y1, col, w = 2) { if (G.nofx || G.bolts.length > 60) return; const p = [x0, y0], n = Math.max(2, Math.floor(Math.hypot(x1 - x0, y1 - y0) / 16)); for (let i = 1; i < n; i++) { const u = i / n; p.push(lerp(x0, x1, u) + rr(-7, 7), lerp(y0, y1, u) + rr(-7, 7)) } p.push(x1, y1); G.bolts.push({ p, life: .16, ml: .16, col, w }) }
function fxRing(x, y, r0, r1, col, life = .35, w = 3) { if (G.nofx || G.rings.length > 50) return; G.rings.push({ x, y, r0, r1, col, life, ml: life, w }) }
function fxDecal(x, y, r, col) { if (G.nofx) return; if (G.decals.length > 70) G.decals.shift(); G.decals.push({ x, y, r, col, life: 5, rot: rnd() * TAU, sd: rnd() }) }
function fxSlash(x, y, a, r, half, col, life = .18) { if (G.nofx) return; G.slashes.push({ x, y, a, r, half, col, life, ml: life }) }

/* —— 伤害与状态 —— */
function hurt(e, d, src, o) {
  if (e.dead || d <= 0 || e.down > 0) return 0;
  const S = G.S, dot = o && o.dot, sg = src === 'sig' ? G.sig.m : null; let crit = false;
  if (!dot) { let cc = S.crit; if (o) { if (o.el === 'thunder') cc += S.thCrit; if (o.proj) cc += S.projCrit } if (sg) cc += sg.crit; if (rnd() < cc) { d *= S.critMul + (sg ? sg.cmul : 0); crit = true } }
  if (e.vul > 0) d *= 1 + e.vulF;
  if (e.psn > 0 && G.syn.poison >= 3) d *= 1.3;
  if (G.syn.ice >= 2 && (e.slowT > 0 || e.frz > 0)) d *= 1.25;
  if (sg && sg.exec && !dot && !e.boss && !e.elite && e.hp - d < e.mhp * sg.exec) d = e.hp;       // 斩杀线
  if (e.hp < d) d = Math.max(1, e.hp);
  e.hp -= d; e.flash = .1; G.dmgBy[src] = (G.dmgBy[src] || 0) + d;
  if (S.leech > 0 && !dot && G.leechB >= 2 && G.hp < G.mhp && rnd() < S.leech) { G.leechB -= 2; heal(2) }
  if (!dot || d > 30) fxText(e, d, crit);
  if (src === 'sig' && !dot && !G.nofx) fxPart('spark', e.x, e.y - 2, crit ? 4 : 2, crit ? '#ffd24a' : '#fff3c8', 80);
  if (e.hp <= 0 && G.D.hell && !e.risen && !e.boss && !e.elite && rnd() < HELL_RISE) { e.risen = 1; e.down = 1.8; e.hp = e.mhp * .5; e.burn = e.psn = e.psnT = e.frz = e.stun = e.slowT = e.vul = 0; e.burnD = e.psnD = 0; e.kx = e.ky = 0; if (!G.nofx) fxPart('ink', e.x, e.y, 4, '#3f6a34', 90); return d }
  if (e.hp <= 0) kill(e, src);
  else if (sg && !dot) { if (sg.burn) burn(e, d * sg.burn, 'sig'); if (sg.frz && rnd() < sg.frz) freeze(e, 1); if (sg.stun && rnd() < sg.stun) stun(e, .6); if (sg.vul) { e.vul = 3; if (e.vulF < sg.vul) e.vulF = sg.vul } }
  return d;
}
function knock(e, ax, ay, f) { if (e.boss) return; if (e.elite) f *= .3; f *= G.S.kb * G.ccK; e.kx += ax * f; e.ky += ay * f }
function burn(e, dps, src) { e.burn = 3; const v = dps * G.S.burnMul; if (v > e.burnD) e.burnD = v; e.burnS = src }
function poison(e, dps, src, max = 5, n = 1) { e.psn = Math.min(max + G.S.psnMax, e.psn + n); e.psnT = 4; if (dps > e.psnD) e.psnD = dps; e.psnS = src }
function stun(e, t) { t *= G.ccK; if (!e.boss && t > e.stun) e.stun = e.elite ? t * .4 : t }
function slow(e, f, t) { f = Math.min(.85, f + G.S.slowB) * G.ccK; if (e.boss) f *= .4; if (f >= e.slowF || e.slowT <= 0) { e.slowF = f; e.slowT = t } }
function freeze(e, t) { if (e.boss) { slow(e, .7, t); return } t *= G.ccK; if (e.elite) t *= .4; if (t > e.frz) e.frz = t; if (t > e.stun) e.stun = t }
// 一下子打一圈
function boom(x, y, r, d, src, el, o) { forNear(x, y, r, e => { hurt(e, d, src, { el }); if (e.dead) return; if (o) { if (o.burn) burn(e, o.burn, src); if (o.psn) poison(e, o.psn, src, o.pmax || 5); if (o.kb) { const dx = e.x - x, dy = e.y - y, l = Math.hypot(dx, dy) || 1; knock(e, dx / l, dy / l, o.kb) } if (o.stun) stun(e, o.stun); if (o.slow) slow(e, o.slow, o.slowT || 1.2); if (o.frz) freeze(e, o.frz); if (o.vul) { e.vul = 3; if (e.vulF < o.vul) e.vulF = o.vul } if (o.plague) e.plague = 1.5 } }) }

function kill(e, src) {
  e.dead = true; G.kills++; G.run.kills = G.kills; const T = e.T, S = G.S, w = G.wave, u = G.ult;
  if (u.on <= 0) { const c0 = u.c; u.c = Math.min(u.need, c0 + (e.boss ? 40 : e.elite ? 10 : 1)); if (c0 < u.need && u.c >= u.need) { HOOK.sfx('level'); if (u.uses < 2) HOOK.banner('化身攒满了 · 点右下角', 0) } }
  else if (G.avatar === 'qiongqi' && u.st.ext < 5) { u.on += .03; u.st.ext += .03 }
  // 死后的连锁（排到下一帧，免得一路递归）
  if (G.syn.fire >= 2 && e.burn > 0) G.booms.push({ x: e.x, y: e.y, r: G.syn.fire >= 3 ? 58 : 40, d: (5 + w * 2.2) * S.dmg * S.el.fire, src: 'syn_fire', el: 'fire', t: .1, k: 'fire' });
  if (G.syn.poison >= 2 && e.psn > 0) { const st = e.psn, pd = e.psnD, ps = e.psnS; forNear(e.x, e.y, 50, o => { if (o !== e) poison(o, pd, ps, 5, Math.ceil(st / 2)) }); fxRing(e.x, e.y, 8, 50, '#4f8f4a', .3, 2) }
  if (e.plague > 0 && G.plagueD) G.booms.push({ x: e.x, y: e.y, r: G.plagueR, d: G.plagueD, src: 'qizhong', el: 'poison', t: .12, plague: 1, psn: G.plagueD * .15, k: 'poison' });
  if (G.syn.ice >= 3 && (e.frz > 0 || e.slowT > 0)) G.booms.push({ x: e.x, y: e.y, r: 46, d: (6 + w * 2.5) * S.dmg * S.el.ice, src: 'syn_ice', el: 'ice', t: .08, k: 'ice', slow: .5 });
  const eh = G.items.ehuo; if (eh && !e.boss && rnd() < 1 - Math.pow(.8, eh)) G.booms.push({ x: e.x, y: e.y, r: 36, d: (6 + w * 2) * S.dmg, src: 'ehuo', el: 'fire', t: .1, k: 'fire' });
  if (!e.boss && G.ez.length < 18 && (T.puddle || (G.D.hell && (e.elite || rnd() < HELL_POOL)))) G.ez.push({ x: e.x, y: e.y, r: (e.elite ? 40 : 19) + e.r * .5, warn: 0, w0: 1, d: e.dmg * .55, kind: 'corpse', linger: e.elite ? 6 : 4.5, fb: 0, tt: .7, done: true });
  if (T.split && G.enemies.length < 260) for (let i = 0; i < 3; i++) spawnEnemy(T.split, e.x + rr(-10, 10), e.y + rr(-10, 10));
  if (src === 'sig') { const sg = G.sig.m; if (sg.lh && rnd() < sg.lh) heal(1); if (sg.kboom && !e.boss) { const el = G.H.sig.el, d = sdmg(sg.kboom); G.booms.push({ x: e.x, y: e.y, r: 44, d, src: 'sig', el, t: .1, k: el === 'poison' ? 'poison' : 'fire', burn: el === 'fire' ? d * .3 : 0, psn: el === 'poison' ? d * .3 : 0 }) } }
  if (src === 'chenghuang' && G.chEvo) { G.chK = (G.chK || 0) + 1; if (G.chK >= 10) { G.chK = 0; heal(2) } }
  // 掉落
  if (e.boss) bossDown(e);
  else {
    let v = e.xp; if (G.hero === 'rushou' && rnd() < .2) v++; if (src === 'dangkang' && G.dkEvo) v++; if (src === 'sig' && G.hero === 'rushou' && rnd() < (G.sig.tier === 3 ? .5 : .25)) v++;
    if (e.elite) { for (let i = 0; i < 6; i++) dropGem(e.x + rr(-16, 16), e.y + rr(-16, 16), 2 + Math.floor(w / 5)); G.picks.push({ k: 'chest', x: e.x, y: e.y, t: 0, n: 1 }) }
    else {
      if (rnd() < G.dropP) dropGem(e.x, e.y, v);
      const L = 1 + Math.max(-.5, S.luck / 100), r = rnd(); if (r < .016 * L) G.picks.push({ k: 'heal', x: e.x, y: e.y, t: 0 }); else if (r < .016 * L + .004 * L && G.waveCrates < 2) { G.waveCrates++; G.picks.push({ k: 'chest', x: e.x, y: e.y, t: 0, n: 0 }) }
    }
  }
  G.run.seen[e.id] = (G.run.seen[e.id] || 0) + 1;
  if (!G.nofx) { fxPart('ink', e.x, e.y, e.elite ? 14 : e.boss ? 40 : 6, '#1c1915', e.elite ? 160 : 120); fxDecal(e.x, e.y, e.r * (e.elite ? 2.2 : 1.3), 0); HOOK.sfx(e.boss ? 'bossdie' : e.elite ? 'elite' : 'kill') }
}
function dropGem(x, y, v) { if (G.gems.length > 280) { const g = G.gems[Math.floor(rnd() * G.gems.length)]; g.v += v; return } G.gems.push({ x: clamp(x + rr(-4, 4), -ARENA.hw + 6, ARENA.hw - 6), y: clamp(y + rr(-4, 4), -ARENA.hh + 6, ARENA.hh - 6), v, pull: false, t: 0 }) }
// 魂玉：既是钱也是经验
function addMat(v) {
  G.gold += v; G.run.goldTot += v; G.xp += v; let up = false;
  while (G.xp >= G.need) { G.xp -= G.need; G.lvl++; G.need = xpNeed(G.lvl); G.pend++; G.run.lvl = G.lvl; up = true }
  if (up) { const nt = sigTier(G.lvl), sg = G.sig; if (nt > sg.tier) { for (let t = sg.tier + 1; t <= nt; t++) G.sigQ.push(t); sg.tier = nt; sg.st = {}; G.sigNew = nt; G.run.sig = nt; if (G.state === 'play') { HOOK.banner(nt === 3 ? '本命觉醒 · ' + G.H.sig.evo.n : G.H.sig.n + ' · 升到' + TIERS[nt] + '阶', 1); HOOK.sfx('evo') } } recalc(); if (G.state === 'play') { HOOK.sfx('level'); fxWord(G.px, G.py - 22, '升级', '#c39a3a'); fxRing(G.px, G.py, 6, 44, '#c39a3a', .4, 3) } }
}

function hurtPlayer(d, from) {
  if (G.inv > 0 || G.ult.on > 0 || G.state !== 'play') return;
  const S = G.S;
  if (S.dodge > 0 && rnd() < S.dodge) { G.inv = .35; fxWord(G.px, G.py - 20, '闪', '#3f9a98'); HOOK.sfx('dodge'); return }
  d = Math.max(1, Math.round(d * S.armorK * S.takeMul * (G.enrage || 1))); G.hp -= d; G.inv = .5;
  { const k = from ? (from.boss ? 'B:' + from.id : from.fb ? 'b:' + (from.kind || 'zone') : from.id ? (from.elite ? 'E:' : '') + from.id : from.kind || '?') : '?'; G.hitBy = G.hitBy || {}; G.hitBy[k] = (G.hitBy[k] || 0) + d; G.lastHit = k }
  HOOK.shake(9); HOOK.sfx('hurt'); if (G.boss && from && (from.boss || from.fb)) G.boss.hitP = true;
  forNear(G.px, G.py, 38, e => { if (!e.boss) { const dx = e.x - G.px, dy = e.y - G.py, l = Math.hypot(dx, dy) || 1; knock(e, dx / l, dy / l, 150) } }); fxRing(G.px, G.py, 8, 44, '#b3392b', .25, 3);
  if (!G.nofx) { fxPart('ink', G.px, G.py, 6, '#b3392b', 120); fxWord(G.px, G.py - 20, '-' + d, '#b3392b') }
  const w = G.wave;
  if (G.syn.earth >= 2) { boom(G.px, G.py, 80, (10 + w * 3) * S.dmg * S.el.earth, 'syn_earth', 'earth', { kb: 260, stun: .4 }); fxRing(G.px, G.py, 10, 80, '#9a7a3a', .35, 4) }
  const hc = G.items.haoci; if (hc) { boom(G.px, G.py, 70, (8 + w * 4) * hc * S.dmg, 'haoci', 'phys', { kb: 120 }); fxRing(G.px, G.py, 8, 70, '#efe6d3', .3, 3) }
  if (G.hp <= 0) {
    if (G.hero === 'nvwa' && !G.nvwaUsed) { G.nvwaUsed = true; G.hp = Math.ceil(G.mhp * .4); G.inv = 1.5; fxRing(G.px, G.py, 10, 120, '#c39a3a', .6, 6); HOOK.banner('炼石补天', 1); HOOK.sfx('evo'); return }
    if (G.items.busi && !G.revUsed) { G.revUsed = true; G.hp = Math.ceil(G.mhp * .5); G.inv = 2.5; boom(G.px, G.py, 160, (40 + w * 12) * S.dmg, 'busi', 'phys', { kb: 300 }); fxRing(G.px, G.py, 10, 160, '#f4ecd9', .6, 6); HOOK.banner('不死药 · 起死回生', 1); HOOK.sfx('evo'); return }
    G.hp = 0; G.state = 'dead'; G.run.time = G.t; G.run.lvl = G.lvl; HOOK.sfx('dead'); HOOK.onEnd(false);
  }
}

/* —— 一波的开始和结束 —— */
function beginWave() {
  const w = G.wave; G.wt = 0; G.waveT = waveTime(w); G.ccK = 1 / (1 + .08 * endN(w));      /* 无尽里妖物越来越不吃击退、眩晕、减速 */ const af = G.aff = G.nextAff ? AFFIX[G.nextAff] : null; G.affId = G.nextAff; G.nextAff = null; G.px = 0; G.py = 0; G.input.x = G.input.y = 0; G.inv = 1; G.nvwaUsed = false; G.waveCrates = 0; G.endT = 0;
  G.spawnAcc = 7; G.dropP = clamp(1.05 - .065 * w, .17, 1) * (af && af.drop || 1); G.boss = null;
  for (const x of G.weapons) { x.st = {}; x.t = rr(.1, .5) } G.sig.st = {}; G.sig.t = .35; G.sig.atk = 0;
  if (G.items.ditaiqi) { for (let i = 0; i < 3 * G.items.ditaiqi; i++) { const k = pick(['dmg', 'wu', 'she', 'fa', 'yu', 'aspd', 'crit', 'armor', 'spd', 'range']); G.up[k] = (G.up[k] || 0) + 2 } }
  recalc(); G.hp = G.mhp;
  G.eliteQ = []; G.evAt = -1; const bi = bossAt(w), fin = w === WAVES;
  if (bi !== undefined) { G.marks.push({ boss: G.ST.bosses[bi], x: 0, y: -ARENA.hh + 130, t: 2.2, w0: 2.2 }); HOOK.banner(fin ? '山主将至' : '凶兽将至', 0); HOOK.sfx('event'); if (HOOK.onWarn) HOOK.onWarn(fin ? 2 : 0) }
  else { if (af && af.elite) G.eliteQ.push(G.waveT * .15); if (w >= 3) G.eliteQ.push(G.waveT * .35); if (w >= 9) G.eliteQ.push(G.waveT * .65); G.eliteQ.sort((a, b) => a - b); if (w >= 4) G.evAt = G.waveT * rr(.4, .7) }
  G.state = 'play'; if (HOOK.onWave) HOOK.onWave(w);
}
function endWave() {
  G.state = 'waveEnd'; G.endT = 0; const b = G.boss;
  if (b && !b.dead) { HOOK.banner(b.B.n + ' 遁走了', 0); if (HOOK.onBoss) HOOK.onBoss(b, false); G.boss = null }
  for (const e of G.enemies) if (!e.dead) { e.dead = true; fxPart('ink', e.x, e.y, 3, '#1c1915', 100); fxDecal(e.x, e.y, e.r * 1.2, 0) }
  G.enemies.length = 0; G.eb.length = 0; G.ez.length = 0; G.marks.length = 0; G.shots.length = 0; G.zones.length = 0; G.minions.length = 0; G.booms.length = 0;
  for (const g of G.gems) g.pull = true; for (const p of G.picks) p.pull = true; G.ult.on = 0; G.input.x = G.input.y = 0; G.moving = false;
  HOOK.sfx('waveend'); HOOK.banner('第 ' + G.wave + ' 波 · 平', 2);
}
function finishWave() {
  for (const g of G.gems) addMat(g.v); G.gems.length = 0; for (const p of G.picks) if (p.k === 'chest') G.crateQ.push(p.n || 0); G.picks.length = 0;
  const hv = Math.max(0, Math.round(G.attr.harvest)); if (hv > 0) { addMat(hv); G.harvB += Math.ceil(hv * .05) }
  G.affGold = 0; const af = G.aff; if (af) { if (af.crate) G.crateQ.push(0); if (af.gold) { G.affGold = 10 + G.wave * 6; addMat(G.affGold) } }
  G.lastHarvest = hv; G.run.wave = G.wave; if (G.hero === 'nvwa') G.hpB += 10; rollAffix();
  recalc(); G.hp = G.mhp; G.shop = (G.shop || []).filter(g => g.lock && !g.sold); G.shopNew = true; G.rerollN = 0; G.upRe = 0; G.freeRe = G.items.shicao || 0;
  nextStep();
}
// 波间：先开匣子，再加属性，最后进集市
function nextStep() {
  if (G.sigQ.length) { G.state = 'sigup'; HOOK.onStep('sigup') }
  else if (G.crateQ.length || G.pend > 0) { G.state = 'loot'; if (G.crateQ.length && !G.crate) G.crate = rollItem(G.crateQ[0]); if (G.pend > 0 && !G.choices) G.choices = rollUps(); HOOK.onStep('loot') }
  else { G.state = 'shop'; if (G.shopNew) { rollShop(); G.shopNew = false } G.run.maxGold = Math.max(G.run.maxGold, G.gold); HOOK.onStep('shop') }
}
function nextWave() { if (G.state !== 'shop') return; G.wave++; beginWave() }
// 本命兵器升阶：两条路挑一条
function sigPick(c) { if (G.state !== 'sigup' || !G.sigQ.length) return; const t = G.sigQ.shift(); G.sig.ups.push({ t, c: c ? 1 : 0 }); recalc(); nextStep() }
// 下一波带不带词条
function rollAffix() { const w = G.wave + 1; G.nextAff = null; if (w < 3 || bossAt(w) !== undefined) return; if (w > WAVES || rnd() < AFF_P) G.nextAff = pick(AF_KEYS.filter(k => k !== G.affId)) }
// 通关之后接着打：无尽
function goEndless() { if (G.state !== 'win') return false; G.endless = G.run.endless = true; G.finalDead = false; G.boss = null; G.enrage = 1; G.endT = 0; G.eb.length = 0; G.ez.length = 0; G.marks.length = 0; G.shots.length = 0; G.zones.length = 0; G.minions.length = 0; G.booms.length = 0; G.enemies.length = 0; G.affId = null; G.aff = null; finishWave(); return true }

/* —— 品级、价钱 —— */
function rollTier(min = 0) { const w = G.wave, L = 1 + Math.max(-.5, G.S.luck / 100), p3 = clamp((w - 6) * .012, 0, .12) * L, p2 = clamp((w - 2) * .03, 0, .33) * L, p1 = clamp(w * .07, 0, .6) * L, r = rnd(); return Math.max(min, r < p3 ? 3 : r < p3 + p2 ? 2 : r < p3 + p2 + p1 ? 1 : 0) }
function priceK() { return (1 + .1 * G.wave) * (G.H.priceMul || 1) }
function priceOf(k, id, tier) { return Math.max(1, Math.round((k === 'w' ? WPRICE[tier] : ITEMS[id].p) * priceK())) }
function sellPrice(w) { return Math.max(1, Math.round(WPRICE[w.tier] * priceK() * .35)) }
function rollItem(min = 0) { let t = rollTier(min); for (; t >= 0; t--) { const c = I_KEYS.filter(id => ITEMS[id].t === t && (!ITEMS[id].max || (G.items[id] || 0) < ITEMS[id].max)); if (c.length) return pick(c) } return 'zhuyu' }
function addItem(id) { G.items[id] = (G.items[id] || 0) + 1; G.itemN++; recalc() }

/* —— 开匣子 —— */
function crateValue(id) { return Math.max(1, Math.round(ITEMS[id].p * priceK() * .25)) }
function crateTake(take) { if (G.state !== 'loot' || !G.crate) return; const id = G.crate; if (take) addItem(id); else { G.gold += crateValue(id) } G.crateQ.shift(); G.crate = null; nextStep() }

/* —— 升级：四项属性挑一项 —— */
function rollUps() { const ks = shuffle(S_KEYS.slice()).slice(0, 4); return ks.map(k => { const t = rollTier(); return { k, t, v: UPS[k][t] } }) }
function choose(i) { if (G.state !== 'loot' || !G.choices) return; const c = G.choices[i]; G.up[c.k] = (G.up[c.k] || 0) + c.v; G.pend--; G.choices = null; recalc(); nextStep() }
function upRerollCost() { return Math.max(1, Math.ceil((1 + G.wave) * .5 * (1 + .5 * G.upRe) * (G.hero === 'rushou' ? .5 : 1))) }
function rerollUps() { if (G.state !== 'loot' || !G.choices) return false; const c = upRerollCost(); if (G.gold < c) return false; G.gold -= c; G.upRe++; G.choices = rollUps(); return true }

/* —— 集市 —— */
function rollShopWeapon() {
  const own = G.weapons, r = rnd(); let id;
  if (own.length && r < .3) id = pick(own).id;
  else if (own.length && r < .55) { const o = WEAPONS[pick(own).id], c = G.pool.filter(k => WEAPONS[k].el === o.el || WEAPONS[k].form === o.form); id = pick(c) }
  else id = pick(G.pool);
  const tier = rollTier(); return { k: 'w', id, tier, price: priceOf('w', id, tier), sold: false, lock: false };
}
function rollShopItem() { const id = rollItem(); return { k: 'i', id, tier: ITEMS[id].t, price: priceOf('i', id), sold: false, lock: false } }
function rollShop() {
  const keep = (G.shop || []).filter(g => g.lock && !g.sold), out = keep.slice(), need = 4 - out.length; let nw = out.filter(g => g.k === 'w').length;
  const minW = G.wave <= 2 ? 2 : G.weapons.length < G.slots ? 1 : 0;
  for (let i = 0; i < need; i++) { const left = need - i, wantW = nw < minW && left <= minW - nw ? true : rnd() < .36; if (wantW) { out.push(rollShopWeapon()); nw++ } else out.push(rollShopItem()) }
  G.shop = out;
}
function mergeTarget(id, tier, skip) { if (tier >= 3) return null; return G.weapons.find(w => w !== skip && w.id === id && w.tier === tier) || null }
function canBuy(g) { if (g.sold || G.gold < g.price) return false; if (g.k === 'i') return true; return G.weapons.length < G.slots || !!mergeTarget(g.id, g.tier) }
function buy(i) {
  if (G.state !== 'shop') return false; const g = G.shop[i]; if (!g || !canBuy(g)) return false;
  G.gold -= g.price; g.sold = true; g.lock = false;
  if (g.k === 'i') { addItem(g.id); HOOK.sfx('buy'); return true }
  if (G.weapons.length < G.slots) G.weapons.push(mkW(g.id, g.tier)); else { const t = mergeTarget(g.id, g.tier); tierUp(t) }
  rebuild(); HOOK.sfx('buy'); return true;
}
function tierUp(w) { w.tier++; w.evo = w.tier === 3; w.st = {}; if (w.evo) { HOOK.banner(WEAPONS[w.id].evo.n, 1); HOOK.sfx('evo') } }
function canMerge(idx) { const w = G.weapons[idx]; return !!(w && mergeTarget(w.id, w.tier, w)) }
function merge(idx) { const w = G.weapons[idx], o = w && mergeTarget(w.id, w.tier, w); if (!o) return false; G.weapons.splice(G.weapons.indexOf(o), 1); tierUp(w); rebuild(); HOOK.sfx('merge'); return true }
function sell(idx) { if (G.state !== 'shop' || G.weapons.length <= 1) return false; const w = G.weapons[idx]; if (!w) return false; G.gold += sellPrice(w); G.weapons.splice(idx, 1); rebuild(); HOOK.sfx('buy'); return true }
function lockToggle(i) { const g = G.shop[i]; if (g && !g.sold) g.lock = !g.lock }
function rerollCost() { if (G.freeRe > 0) return 0; return Math.max(1, Math.ceil((1 + G.wave) * (1 + .5 * G.rerollN) * (G.hero === 'rushou' ? .5 : 1))) }
function rerollShop() { if (G.state !== 'shop') return false; const c = rerollCost(); if (G.gold < c) return false; G.gold -= c; if (G.freeRe > 0) G.freeRe--; else G.rerollN++; rollShop(); HOOK.sfx('reroll'); return true }

/* —— 化身 —— */
function useUlt() {
  const u = G.ult; if (G.state !== 'play' || u.on > 0 || u.c < u.need) return false;
  u.on = 8; u.c = 0; u.uses++; u.need = Math.min(900, 80 + u.uses * 70); u.st = { t: 0, ext: 0, eaten: 0 };
  HOOK.banner('化身 · ' + AVATARS[G.avatar].n, 2); HOOK.sfx('ult'); HOOK.shake(10); fxRing(G.px, G.py, 10, 220, '#c39a3a', .6, 6);
  for (const b of G.eb) b.life = 0; return true;
}
function updUlt(dt) {
  const u = G.ult, st = u.st, base = (22 + G.wave * 11) * G.S.dmg, px = G.px, py = G.py; u.on -= dt; st.t -= dt;
  const k = G.avatar;
  if (k === 'bo') { if (st.t <= 0) { st.t = .15; boom(px, py, 58, base * .7, 'ult', 'phys', { kb: 220 }) } }
  else if (k === 'jiuwei') { if (st.t <= 0) { st.t = .2; forNear(px, py, 125, e => { hurt(e, base * .5, 'ult'); if (!e.dead) slow(e, .85, 1) }) } }
  else if (k === 'qiongqi') { if (st.t <= 0) { st.t = .12; const a = G.aim; forNear(px, py, 130, e => { let da = Math.atan2(e.y - py, e.x - px) - a; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) < 1.15) hurt(e, base * .55, 'ult') }); fxSlash(px, py, a + rr(-.5, .5), 120, .9, '#b3392b', .14) } }
  else if (k === 'taotie') { const tick = st.t <= 0; if (tick) st.t = .2; forNear(px, py, 200, (e, d2) => { const d = Math.sqrt(d2) || 1; if (!e.boss) { const f = 280 * dt / d; e.x += (px - e.x) * f; e.y += (py - e.y) * f } if (d < 44 + e.r) { if (e.boss || e.elite) { if (tick) hurt(e, base * 1.3, 'ult') } else { hurt(e, e.hp + 1, 'ult'); st.eaten++; if (st.eaten % 6 === 0) heal(1.5) } } }) }
  else if (k === 'kunpeng') { if (st.t <= 0) { st.t = .9; boom(px, py, 170, base * 2.4, 'ult', 'wind', { kb: 430 }); fxRing(px, py, 20, 170, '#2f6f8f', .45, 7); HOOK.shake(5) } }
  else if (k === 'hundun') { const tick = st.t <= 0; if (tick) st.t = .2; forNear(px, py, 330, (e, d2) => { const d = Math.sqrt(d2) || 1; if (!e.boss) { const f = 210 * dt / d; e.x += (px - e.x) * f; e.y += (py - e.y) * f } if (tick && d < 105) hurt(e, base * .75, 'ult') }); if (u.on <= 0) { boom(px, py, 230, base * 9, 'ult', 'phys', { kb: 300 }); fxRing(px, py, 20, 230, '#1c1915', .6, 10); HOOK.shake(14) } }
  for (const g of G.gems) if (!g.pull && dist2(g.x, g.y, px, py) < 130 * 130) g.pull = true;
  if (u.on <= 0) { u.on = 0; G.inv = Math.max(G.inv, 1) }
}

/* —— 人物、拾取 —— */
function updPlayer(dt) {
  const S = G.S, ix = G.input.x, iy = G.input.y, m = Math.hypot(ix, iy);
  G.moving = m > .08; if (G.moving) { const sp = S.spd * (G.ult.on > 0 ? (G.avatar === 'kunpeng' ? 1.6 : G.avatar === 'bo' ? 1.45 : 1.25) : 1) * Math.min(1, m); G.px += ix / m * sp * dt; G.py += iy / m * sp * dt; if (Math.abs(ix) > .05) G.face = ix > 0 ? 1 : -1; G.aim = Math.atan2(iy, ix) }
  G.px = clamp(G.px, -ARENA.hw + PR, ARENA.hw - PR); G.py = clamp(G.py, -ARENA.hh + PR, ARENA.hh - PR);
  if (G.inv > 0) G.inv -= dt; if (S.regen > 0 && G.hp < G.mhp) G.hp = Math.min(G.mhp, G.hp + S.regen * dt);
  if (G.leechB < 10) G.leechB = Math.min(10, G.leechB + 10 * dt);
  if (G.ult.on > 0) updUlt(dt);
}
function updGems(dt, fast) {
  const px = G.px, py = G.py, mr = G.S.magnet, mr2 = mr * mr, gs = G.gems; let got = 0;
  for (let i = gs.length - 1; i >= 0; i--) {
    const g = gs[i], dx = px - g.x, dy = py - g.y, d2 = dx * dx + dy * dy;
    if (!g.pull && d2 < mr2) g.pull = true;
    if (g.pull) { g.t += dt; const d = Math.sqrt(d2) || 1, v = (fast ? 520 : 260) + g.t * 900; g.x += dx / d * v * dt; g.y += dy / d * v * dt; if (d < 14 || v * dt > d) { got += g.v; gs[i] = gs[gs.length - 1]; gs.pop() } }
  }
  if (got) { addMat(got); G.gemC = G.t - G.gemT < .45 ? Math.min(14, G.gemC + 1) : 0; G.gemT = G.t; HOOK.sfx('gem', G.gemC) }
  const ps = G.picks;
  for (let i = ps.length - 1; i >= 0; i--) {
    const p = ps[i]; if (!p) continue; p.t += dt; let d2 = dist2(p.x, p.y, px, py);
    if (p.pull) { const d = Math.sqrt(d2) || 1, v = 600; p.x += (px - p.x) / d * Math.min(d, v * dt); p.y += (py - p.y) / d * Math.min(d, v * dt); d2 = dist2(p.x, p.y, px, py) }
    if (d2 < 22 * 22) {
      ps.splice(i, 1);
      if (p.k === 'chest') { G.crateQ.push(p.n || 0); HOOK.sfx('chest'); fxWord(px, py - 22, '灵物匣', '#c39a3a'); fxRing(px, py, 6, 40, '#c39a3a', .4, 3) }
      else if (p.k === 'heal' && G.state === 'play') { heal(12 + G.wave); HOOK.sfx('heal'); fxRing(px, py, 6, 40, '#4f8f4a', .4, 3) }
    }
  }
}

/* —— 每帧 —— */
function updFx(dt) {
  let a = G.parts; for (let i = a.length - 1; i >= 0; i--) { const p = a[i]; p.life -= dt; if (p.life <= 0) { a[i] = a[a.length - 1]; a.pop(); continue } p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .92; p.vy = p.vy * .92 + 160 * dt }
  a = G.texts; for (let i = a.length - 1; i >= 0; i--) { const p = a[i]; p.life -= dt; p.y -= 26 * dt; if (p.life <= 0) a.splice(i, 1) }
  a = G.bolts; for (let i = a.length - 1; i >= 0; i--) { a[i].life -= dt; if (a[i].life <= 0) a.splice(i, 1) }
  a = G.rings; for (let i = a.length - 1; i >= 0; i--) { a[i].life -= dt; if (a[i].life <= 0) a.splice(i, 1) }
  a = G.slashes; for (let i = a.length - 1; i >= 0; i--) { a[i].life -= dt; if (a[i].life <= 0) a.splice(i, 1) }
  a = G.decals; for (let i = a.length - 1; i >= 0; i--) { a[i].life -= dt; if (a[i].life <= 0) a.splice(i, 1) }
}
function update(dt) {
  if (G.state === 'waveEnd') { G.endT += dt; updGems(dt, true); updFx(dt); if ((G.endT > .9 && !G.gems.length && !G.picks.length) || G.endT > 2.2) finishWave(); return }
  if (G.state !== 'play') return;
  G.t += dt; G.wt += dt; G.run.time = G.t; const S = G.S, w = G.wave;
  grClear(); const es = G.enemies; for (let i = 0; i < es.length; i++) if (!es[i].dead && !(es[i].down > 0)) grAdd(es[i]);
  updPlayer(dt); updWeapons(dt); updShots(dt); updZones(dt); updMinions(dt);
  director(dt); updEnemies(dt); updEnemyShots(dt);
  // 排队的连锁爆炸
  const bs = G.booms; for (let i = bs.length - 1; i >= 0; i--) { const b = bs[i]; b.t -= dt; if (b.t <= 0) { bs.splice(i, 1); boom(b.x, b.y, b.r, b.d, b.src, b.el, b); const col = b.k === 'fire' ? '#e0752d' : b.k === 'ice' ? '#8ac4e0' : b.k === 'earth' ? '#9a7a3a' : b.k === 'gold' ? '#c39a3a' : '#4f8f4a'; fxRing(b.x, b.y, 6, b.r, col, .28, 3); if (b.k === 'fire') fxPart('fire', b.x, b.y, 4, '#e0752d', 110) } } if (bs.length > 80) bs.length = 80;
  // 灼烧 / 中毒
  G.dotT -= dt; if (G.dotT <= 0) { G.dotT = .3; for (let i = 0; i < es.length; i++) { const e = es[i]; if (e.dead) continue; if (e.burn > 0) { e.burn -= .3; hurt(e, e.burnD * .3, e.burnS, { dot: 1 }); if (e.burn <= 0) e.burnD = 0 } if (e.psnT > 0 && !e.dead) { e.psnT -= .3; hurt(e, e.psnD * e.psn * .3, e.psnS, { dot: 1 }); if (e.psnT <= 0) { e.psn = 0; e.psnD = 0 } } if (e.plague > 0) e.plague -= .3; if (e.vul > 0) e.vul -= .3 } }
  // 羁绊定时
  if (G.syn.thunder >= 2) { G.synT.thunder -= dt; if (G.synT.thunder <= 0) { G.synT.thunder = 3; const n = G.syn.thunder >= 3 ? 8 : 3, d = (14 + w * 5) * S.dmg * S.el.thunder; let any = false; for (let i = 0; i < n; i++) { const e = randNear(G.px, G.py, 200); if (e) { any = true; fxBolt(e.x + rr(-30, 30), e.y - 220, e.x, e.y, '#4a6fc0', 3); boom(e.x, e.y, 26, d, 'syn_thunder', 'thunder', { stun: G.syn.thunder >= 3 ? .6 : 0 }); fxRing(e.x, e.y, 4, 26, '#4a6fc0', .25, 3) } } if (any) HOOK.sfx('thunder') } }
  if (G.syn.wind >= 2) { G.synT.wind -= dt; if (G.synT.wind <= 0) { G.synT.wind = 4; boom(G.px, G.py, 100, (8 + w * 3) * S.dmg * S.el.wind, 'syn_wind', 'wind', { kb: 250 }); fxRing(G.px, G.py, 14, 100, '#3f9a98', .35, 4) } }
  // 灵物定时
  const it = G.items;
  if (it.jwshi) { G.itT.jw -= dt; if (G.itT.jw <= 0) { G.itT.jw = 2.5; for (let i = 0; i < it.jwshi; i++) { const e = densest(G.px, G.py, 200, 50); if (e) G.minions.push({ k: 'stone', x: e.x, y: e.y, t: .3, T: .3, fx: e.x, fy: e.y - 200, r: 36 * S.area, d: (16 + w * 6) * S.dmg, src: 'jwshi', el: 'phys', col: '#5a4a3a' }) } } }
  if (it.qingniao) { G.itT.qn -= dt; if (G.itT.qn <= 0) { G.itT.qn = 5; for (const g of G.gems) g.pull = true } }
  updGems(dt); updFx(dt);
  // 清掉倒下的
  let j = 0; for (let i = 0; i < es.length; i++) { const e = es[i]; if (!e.dead) es[j++] = e } es.length = j;
  if (G.state !== 'play') return;
  if (G.finalDead) { G.endT += dt; if (G.endT > 2.2) { G.state = 'win'; G.run.win = true; G.run.wave = WAVES; HOOK.onEnd(true) } }
  else if (G.waveT > 0 && G.wt >= G.waveT) endWave();
}
