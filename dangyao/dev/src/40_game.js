/* ================= 一局的内核（不碰画面；画面和声音从 HOOK 接出去，模拟脚本直接跑） ================= */
let G = null;
const VIEW = { w: 400, h: 860 };
const HOOK = { sfx() { }, shake() { }, banner() { }, onLevel() { }, onChest() { }, onEnd() { }, onFeat() { } };
const PR = 8;                      // 人物受击半径
const CAP = [24, 34, 46, 60, 76, 96, 118, 142, 168, 196, 224, 250];   // 每分钟场上妖物上限
const BOSS_HP = [2200, 11000, 52000], BOSS_STAGE = [1, 1.12, 1.25, 1.4, 1.55];
const MILE = [100, 500, 1000, 2000, 5000, 10000, 20000, 30000], MILE_N = ['百斩', '五百斩', '千斩', '两千斩', '五千斩', '万斩', '两万斩', '三万斩'];
function xpNeed(l) { return Math.floor(5 + (l - 1) * 9 + Math.pow(l - 1, 3) * 0.07) }
const HPM = [1, 1.4, 2, 3, 4.3, 6, 8, 10.5, 13.5, 17, 21, 26, 32, 40];   // 妖物气血按分钟的倍数
function tMul(m) { const i = Math.min(12, Math.floor(m)), u = Math.min(1, m - i); return HPM[i] + (HPM[i + 1] - HPM[i]) * u }

function newRun(heroId, stageIdx, diff, avatarId, pool) {
  const H = HEROES[heroId], ST = STAGES[stageIdx];
  G = {
    t: 0, hero: heroId, H, stageIdx, ST, diff, D: DIFFS[diff], avatar: avatarId || 'bo', pool: pool || W_KEYS,
    px: 0, py: 0, face: 1, moving: false, aim: 0, input: { x: 0, y: 0 }, stillT: 0,
    hp: H.hp, mhp: H.hp, lvl: 1, xp: 0, need: xpNeed(1), kills: 0, inv: 0,
    weapons: [], relics: [], sig: { lv: 1, t: 0, st: {} }, syn: {}, synN: 0, S: null,
    enemies: [], shots: [], zones: [], minions: [], gems: [], picks: [], eb: [], ez: [], booms: [],
    bolts: [], parts: [], texts: [], decals: [], rings: [], slashes: [],
    boss: null, bossIdx: 0, spawnAcc: 0, eliteT: 45, evT: 38, dotT: 0, synT: { thunder: 3, wind: 4 }, sid: 1,
    ult: { c: 0, need: 200, on: 0, uses: 0, st: {} }, rerolls: 3, revUsed: false, mightBonus: 0,
    dmgBy: {}, mile: 0, state: 'play', pend: 0, choices: null, chest: null, endT: 0, finalDead: false, nofx: false,
    run: { kills: 0, lvl: 1, bossKills: 0, evos: 0, maxSyn: 0, maxTier: 0, cleanBoss: 0, time: 0, win: false, seen: {} },
  };
  recalc();
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + rnd(), d = 120 + rnd() * 70; spawnEnemy(ST.roster[0], Math.cos(a) * d, Math.sin(a) * d) }   // 开局身边就有几只，不用干等
  return G;
}

/* —— 属性汇总：人物 + 灵物 + 羁绊 —— */
function relicLv(id) { const r = G.relics.find(r => r.id === id); return r ? r.lv : 0 }
function relicV(id) { const l = relicLv(id); return l ? RELICS[id].v[l - 1] / 100 : 0 }
function recalc() {
  const H = G.H, S = { might: 1 + G.mightBonus, cd: 1, area: 1, spd: H.spd, magnet: 50, armor: 0, regen: 0, crit: .05, xp: 1, el: { fire: 1, thunder: 1, poison: 1, wind: 1, phys: 1 }, fm: { proj: 1, orbit: 1, summon: 1, zone: 1 }, projAdd: 0, pierceAdd: 0, summonAdd: 0, orbitSpd: 1, orbitArea: 1, zoneArea: 1, zoneSlow: 0, kb: 1, burnMul: 1, thCrit: 0 };
  if (G.hero === 'houyi') S.fm.proj *= 1.2; if (G.hero === 'nvba') S.el.fire *= 1.25; if (G.hero === 'jingwei') S.fm.summon *= 1.25; if (G.hero === 'shennong') { S.el.poison *= 1.25; S.regen += .6 }
  S.el.fire += relicV('huojing'); S.el.thunder += relicV('leizhu'); S.el.poison += relicV('zhangyu'); S.el.wind += relicV('fengling');
  S.might += relicV('yugao'); S.cd *= 1 - relicV('pincao'); const mh = 1 + relicV('zhuyu'); S.regen += relicLv('zhuyu') * .35;
  S.magnet *= 1 + relicV('migu'); S.xp += relicLv('migu') * .06; S.armor += relicV('jinyu'); S.spd *= 1 + relicV('shatang'); S.area *= 1 + relicV('jianmu'); S.crit += relicV('ditaiqi');
  // 羁绊
  const c = {}; for (const k of EL_KEYS) c[k] = 0; for (const k of FORM_KEYS) c[k] = 0;
  for (const w of G.weapons) { c[WEAPONS[w.id].el]++; c[WEAPONS[w.id].form]++ } c[H.sig.form]++;
  const syn = {}; let n = 0, mt = 0; for (const k in c) { syn[k] = c[k] >= 4 ? 2 : c[k] >= 3 ? 1 : 0; if (syn[k]) n++; mt = Math.max(mt, syn[k]) }
  G.syn = syn; G.synC = c; G.synN = n; G.run.maxSyn = Math.max(G.run.maxSyn, n); G.run.maxTier = Math.max(G.run.maxTier, mt);
  if (syn.fire >= 2) S.burnMul = 1.6; if (syn.thunder >= 2) S.thCrit = .25; if (syn.wind >= 1) S.spd *= 1.15; if (syn.wind >= 2) S.kb = 1.6;
  if (syn.proj >= 1) S.projAdd = 1; if (syn.proj >= 2) { S.projAdd = 2; S.pierceAdd = 1 }
  if (syn.orbit >= 1) { S.orbitSpd = 1.3; S.armor += .15 } if (syn.orbit >= 2) { S.orbitArea = 1.25; S.armor += .15 }
  if (syn.summon >= 1) S.summonAdd = 1; if (syn.summon >= 2) S.fm.summon *= 1.5;
  if (syn.zone >= 1) S.zoneArea = 1.25; if (syn.zone >= 2) S.zoneSlow = .35;
  S.armor = Math.min(.7, S.armor);
  const nm = Math.round(H.hp * mh); if (nm !== G.mhp) { G.hp += Math.max(0, nm - G.mhp); G.mhp = nm; G.hp = Math.min(G.hp, G.mhp) }
  G.S = S;
}
function heroDyn() { return G.hero === 'xingtian' ? 1 + .5 * (1 - G.hp / G.mhp) : 1 }

/* —— 画面用的零碎（模拟时 nofx 直接跳过） —— */
function fxPart(kind, x, y, n, col, sp = 90) { if (G.nofx || G.parts.length > 260) return; for (let i = 0; i < n; i++) { const a = rnd() * TAU, v = sp * (.3 + rnd() * .9); G.parts.push({ k: kind, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, life: .25 + rnd() * .35, ml: .6, s: 1.5 + rnd() * 2.5, col }) } }
function fxText(e, d, crit) { if (G.nofx) return; if (e.tx && e.tx.life > .25) { e.tx.v += d; e.tx.life = .6; e.tx.crit = e.tx.crit || crit; return } if (G.texts.length > 46 && !crit) return; const t = { x: e.x + rr(-5, 5), y: e.y - e.r - 4, v: d, life: .6, crit }; e.tx = t; G.texts.push(t) }
function fxBolt(x0, y0, x1, y1, col, w = 2) { if (G.nofx || G.bolts.length > 60) return; const p = [x0, y0], n = Math.max(2, Math.floor(Math.hypot(x1 - x0, y1 - y0) / 16)); for (let i = 1; i < n; i++) { const u = i / n; p.push(lerp(x0, x1, u) + rr(-7, 7), lerp(y0, y1, u) + rr(-7, 7)) } p.push(x1, y1); G.bolts.push({ p, life: .16, ml: .16, col, w }) }
function fxRing(x, y, r0, r1, col, life = .35, w = 3) { if (G.nofx || G.rings.length > 50) return; G.rings.push({ x, y, r0, r1, col, life, ml: life, w }) }
function fxDecal(x, y, r, col) { if (G.nofx) return; if (G.decals.length > 70) G.decals.shift(); G.decals.push({ x, y, r, col, life: 5, rot: rnd() * TAU, sd: rnd() }) }
function fxSlash(x, y, a, r, half, col, life = .18) { if (G.nofx) return; G.slashes.push({ x, y, a, r, half, col, life, ml: life }) }

/* —— 伤害与状态 —— */
function hurt(e, d, src, o) {
  if (e.dead || d <= 0) return 0;
  let crit = false; if (!o || !o.dot) { if (rnd() < G.S.crit + (o && o.el === 'thunder' ? G.S.thCrit : 0)) { d *= 2; crit = true } }
  if (e.psn > 0 && G.syn.poison >= 2) d *= 1.3;
  if (e.hp < d) d = Math.max(1, e.hp);
  e.hp -= d; e.flash = .1; G.dmgBy[src] = (G.dmgBy[src] || 0) + d;
  if (!o || !o.dot || d > 30) fxText(e, d, crit);
  if (e.hp <= 0) kill(e, src);
  return d;
}
function knock(e, ax, ay, f) { if (e.boss) return; if (e.elite) f *= .3; f *= G.S.kb; e.kx += ax * f; e.ky += ay * f }
function burn(e, dps, src) { e.burn = 3; const v = dps * G.S.burnMul; if (v > e.burnD) e.burnD = v; e.burnS = src }
function poison(e, dps, src, max = 5, n = 1) { e.psn = Math.min(max, e.psn + n); e.psnT = 4; if (dps > e.psnD) e.psnD = dps; e.psnS = src }
function stun(e, t) { if (!e.boss && t > e.stun) e.stun = e.elite ? t * .4 : t }
function slow(e, f, t) { if (e.boss) f *= .4; if (f >= e.slowF || e.slowT <= 0) { e.slowF = f; e.slowT = t } }
// 一下子打一圈
function boom(x, y, r, d, src, el, o) { forNear(x, y, r, e => { hurt(e, d, src, { el }); if (e.dead) return; if (o) { if (o.burn) burn(e, o.burn, src); if (o.psn) poison(e, o.psn, src, o.pmax || 5); if (o.kb) { const dx = e.x - x, dy = e.y - y, l = Math.hypot(dx, dy) || 1; knock(e, dx / l, dy / l, o.kb) } if (o.stun) stun(e, o.stun); if (o.plague) e.plague = 1.5 } }) }

function kill(e, src) {
  e.dead = true; G.kills++; G.run.kills = G.kills; const T = e.T; if (G.kills === MILE[G.mile]) { HOOK.banner(MILE_N[G.mile], 0); HOOK.sfx('level'); G.mile++ }
  if (G.ult.on <= 0) { const c0 = G.ult.c; G.ult.c = Math.min(G.ult.need, c0 + (e.boss ? 60 : e.elite ? 15 : 1)); if (c0 < G.ult.need && G.ult.c >= G.ult.need) { HOOK.sfx('level'); if (G.ult.uses < 2) HOOK.banner('化身攒满了 · 点右下角', 0) } }
  else if (G.avatar === 'qiongqi' && G.ult.st.ext < 5) { G.ult.on += .03; G.ult.st.ext += .03 }
  // 羁绊：死后的连锁（排到下一帧，免得一路递归）
  if (G.syn.fire >= 1 && e.burn > 0) G.booms.push({ x: e.x, y: e.y, r: G.syn.fire >= 2 ? 60 : 42, d: (6 + G.lvl * .6) * G.S.might * G.S.el.fire, src: 'syn_fire', el: 'fire', t: .1, k: 'fire' });
  if (G.syn.poison >= 1 && e.psn > 0) { const st = e.psn, pd = e.psnD, ps = e.psnS; forNear(e.x, e.y, 54, o => { if (o !== e) poison(o, pd, ps, 10, Math.ceil(st / 2)) }); fxRing(e.x, e.y, 8, 54, '#4f8f4a', .3, 2) }
  if (e.plague > 0 && G.plagueD) G.booms.push({ x: e.x, y: e.y, r: G.plagueR, d: G.plagueD, src: 'qizhong', el: 'poison', t: .12, plague: 1, psn: G.plagueD * .15, k: 'poison' });
  if (T.split && G.enemies.length < 330) for (let i = 0; i < 3; i++) spawnEnemy(T.split, e.x + rr(-10, 10), e.y + rr(-10, 10));
  // 掉落
  if (e.boss) bossDown(e);
  else {
    dropGem(e.x, e.y, e.xp);
    if (e.elite) { G.picks.push({ k: 'chest', x: e.x, y: e.y, t: 0, n: 0 }); if (chance(.35)) G.picks.push({ k: 'heal', x: e.x + 14, y: e.y, t: 0 }) }
    else { const r = rnd(), f = G.t < 240 ? 2.2 : 1; if (r < .0016 * f) G.picks.push({ k: 'heal', x: e.x, y: e.y, t: 0 }); else if (r < .0023 * f) G.picks.push({ k: 'vac', x: e.x, y: e.y, t: 0 }); else if (r < .0026 * f) G.picks.push({ k: 'nuke', x: e.x, y: e.y, t: 0 }) }
  }
  G.run.seen[e.id] = (G.run.seen[e.id] || 0) + 1;
  if (!G.nofx) { fxPart('ink', e.x, e.y, e.elite ? 12 : e.boss ? 40 : 4, '#1c1915', e.elite ? 150 : 100); fxDecal(e.x, e.y, e.r * (e.elite ? 2.2 : 1.3), 0); HOOK.sfx(e.boss ? 'bossdie' : e.elite ? 'elite' : 'kill') }
}
function dropGem(x, y, v) { if (G.gems.length > 240) { const g = G.gems[Math.floor(rnd() * G.gems.length)]; g.v += v; return } G.gems.push({ x: x + rr(-4, 4), y: y + rr(-4, 4), v, pull: false, t: 0 }) }

function hurtPlayer(d, from) {
  if (G.inv > 0 || G.ult.on > 0 || G.state !== 'play') return;
  d *= 1 - G.S.armor; G.hp -= d; G.inv = .6; { const k = from ? (from.boss ? 'B:' + from.id : from.fb ? 'b:' + (from.kind || 'zone') : from.id ? (from.elite ? 'E:' : '') + from.id : from.kind || '?') : '?'; G.hitBy = G.hitBy || {}; G.hitBy[k] = (G.hitBy[k] || 0) + d; G.lastHit = k } HOOK.shake(6); HOOK.sfx('hurt'); if (G.boss && from && (from.boss || from.fb)) G.boss.hitP = true;
  if (!G.nofx) fxPart('ink', G.px, G.py, 6, '#b3392b', 120);
  if (G.hp <= 0) {
    const fh = G.weapons.find(w => w.id === 'fenghuang' && w.evo);
    if (fh && !G.revUsed) { G.revUsed = true; G.hp = G.mhp * .5; G.inv = 2.5; boom(G.px, G.py, 220, 200 * G.S.might, 'fenghuang', 'fire', { burn: 30, kb: 300 }); fxRing(G.px, G.py, 10, 220, '#e0752d', .6, 6); HOOK.banner('浴火重生', 1); HOOK.sfx('evo'); return }
    G.hp = 0; G.state = 'dead'; G.run.time = G.t; G.run.lvl = G.lvl; HOOK.sfx('dead'); HOOK.onEnd(false);
  }
}

/* —— 升级三选一 / 宝箱 —— */
function owned(id) { return G.weapons.find(w => w.id === id) }
function evoReady(w) { return w.lv >= WMAX && !w.evo && relicLv(KEY_RELIC[WEAPONS[w.id].el]) > 0 }
function candidates() {
  const c = [];
  for (const w of G.weapons) { if (evoReady(w)) c.push({ k: 'evo', id: w.id, wt: 99 }); else if (w.lv < WMAX) c.push({ k: 'w', id: w.id, lv: w.lv + 1, wt: 1 }) }
  if (G.weapons.length < SLOTS) for (const id of G.pool) if (!owned(id)) { const W = WEAPONS[id]; const kin = G.synC[W.el] > 0 || G.synC[W.form] > 0; c.push({ k: 'w', id, lv: 1, nw: 1, wt: (kin ? 1.5 : .8) * [3, 3, 1.3, .7, .45, .4][G.weapons.length] }) }
  for (const r of G.relics) if (r.lv < RMAX) c.push({ k: 'r', id: r.id, lv: r.lv + 1, wt: .8 });
  if (G.relics.length < SLOTS) for (const id of R_KEYS) if (!relicLv(id)) { const key = RELICS[id].key; c.push({ k: 'r', id, lv: 1, nw: 1, wt: key ? (G.synC[key] > 0 ? (G.weapons.some(w => WEAPONS[w.id].el === key && w.lv >= 4) ? 3 : 1.3) : .15) : .65 }) }
  return c;
}
function rollChoices(n = 3) {
  let c = candidates(); const out = [];
  if (!G.weapons.length) c = c.filter(x => x.k === 'w');
  const ev = c.filter(x => x.k === 'evo'); if (ev.length) { out.push(ev[0]); c = c.filter(x => x.k !== 'evo') }
  while (out.length < n && c.length) { const x = wpick(c, x => x.wt); out.push(x); c = c.filter(y => y !== x) }
  if (!out.length) out.push({ k: 'heal' }, { k: 'might' });
  return out;
}
function applyChoice(ch) {
  if (ch.k === 'w') { const w = owned(ch.id); if (w) w.lv++; else G.weapons.push({ id: ch.id, lv: 1, evo: false, t: 0, st: {} }) }
  else if (ch.k === 'evo') { const w = owned(ch.id); w.evo = true; w.st = {}; G.run.evos++; HOOK.banner(WEAPONS[ch.id].evo.n, 1); HOOK.sfx('evo') }
  else if (ch.k === 'r') { const r = G.relics.find(r => r.id === ch.id); if (r) r.lv++; else G.relics.push({ id: ch.id, lv: 1 }) }
  else if (ch.k === 'heal') G.hp = Math.min(G.mhp, G.hp + G.mhp * .3);
  else if (ch.k === 'might') G.mightBonus += .03;
  const old = G.syn; recalc(); for (const k in G.syn) if (G.syn[k] > (old[k] || 0)) { HOOK.banner('羁绊 · ' + SYN[k].n + (G.syn[k] > 1 ? ' · 极' : ''), 1); HOOK.sfx('evo') }
}
function addXp(v) {
  G.xp += v * G.S.xp; G.xpTot = (G.xpTot || 0) + v * G.S.xp;
  while (G.xp >= G.need) { G.xp -= G.need; G.lvl++; G.need = xpNeed(G.lvl); G.pend++; G.run.lvl = G.lvl; const sl = 1 + Math.min(4, Math.floor(G.lvl / 8)); if (sl > G.sig.lv) { G.sig.lv = sl; HOOK.banner(G.H.sig.n + ' 更强了', 0) } }
}
function checkLevel() { if (G.pend > 0 && G.state === 'play' && !G.finalDead) { G.state = 'levelup'; G.choices = rollChoices(); HOOK.sfx('level'); HOOK.onLevel(G.choices) } }
function choose(i) { if (G.state !== 'levelup') return; applyChoice(G.choices[i]); G.pend--; G.choices = null; G.state = 'play'; G.inv = Math.max(G.inv, .4); checkLevel() }
function reroll() { if (G.state !== 'levelup' || G.rerolls <= 0) return false; G.rerolls--; G.choices = rollChoices(); HOOK.onLevel(G.choices); return true }
function openChest(n) {
  if (!n) { const r = rnd(); n = r < .03 ? 5 : r < .18 ? 3 : 1 }
  const got = []; for (let i = 0; i < n; i++) { let c = candidates().filter(x => !x.nw || got.length === 0 && i === n - 1); if (!c.length) c = candidates(); const ev = c.find(x => x.k === 'evo'); const ch = ev || (c.length ? wpick(c, x => x.k === 'w' ? 2 : 1) : { k: 'heal' }); applyChoice(ch); got.push(ch) }
  G.state = 'chest'; G.chest = got; HOOK.sfx('chest'); HOOK.onChest(got);
}
function closeChest() { if (G.state === 'chest') { G.chest = null; G.state = 'play'; G.inv = Math.max(G.inv, .4); checkLevel() } }

/* —— 化身 —— */
function useUlt() {
  const u = G.ult; if (G.state !== 'play' || u.on > 0 || u.c < u.need) return false;
  u.on = 8; u.c = 0; u.uses++; u.need = Math.min(2200, 200 + u.uses * 200); u.st = { t: 0, ext: 0, eaten: 0 };
  HOOK.banner('化身 · ' + AVATARS[G.avatar].n, 2); HOOK.sfx('ult'); HOOK.shake(10); fxRing(G.px, G.py, 10, 260, '#c39a3a', .6, 6);
  for (const b of G.eb) b.life = 0; return true;
}
function updUlt(dt) {
  const u = G.ult, st = u.st, base = (30 + G.lvl * 9) * G.S.might, px = G.px, py = G.py; u.on -= dt; st.t -= dt;
  const k = G.avatar;
  if (k === 'bo') { if (st.t <= 0) { st.t = .15; boom(px, py, 64, base * .7, 'ult', 'phys', { kb: 220 }) } }
  else if (k === 'jiuwei') { if (st.t <= 0) { st.t = .2; forNear(px, py, 145, e => { hurt(e, base * .5, 'ult'); if (!e.dead) slow(e, .85, 1) }) } }
  else if (k === 'qiongqi') { if (st.t <= 0) { st.t = .12; const a = G.aim; forNear(px, py, 150, e => { let da = Math.atan2(e.y - py, e.x - px) - a; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) < 1.15) hurt(e, base * .55, 'ult') }); fxSlash(px, py, a + rr(-.5, .5), 140, .9, '#b3392b', .14) } }
  else if (k === 'taotie') { const tick = st.t <= 0; if (tick) st.t = .2; forNear(px, py, 235, (e, d2) => { const d = Math.sqrt(d2) || 1; if (!e.boss) { const f = 280 * dt / d; e.x += (px - e.x) * f; e.y += (py - e.y) * f } if (d < 44 + e.r) { if (e.boss || e.elite) { if (tick) hurt(e, base * 1.3, 'ult') } else { hurt(e, e.hp + 1, 'ult'); st.eaten++; if (st.eaten % 8 === 0) G.hp = Math.min(G.mhp, G.hp + 1.5) } } }) }
  else if (k === 'kunpeng') { if (st.t <= 0) { st.t = .9; boom(px, py, 195, base * 2.4, 'ult', 'wind', { kb: 430 }); fxRing(px, py, 20, 195, '#2f6f8f', .45, 7); HOOK.shake(5) } }
  else if (k === 'hundun') { const tick = st.t <= 0; if (tick) st.t = .2; forNear(px, py, 430, (e, d2) => { const d = Math.sqrt(d2) || 1; if (!e.boss) { const f = 210 * dt / d; e.x += (px - e.x) * f; e.y += (py - e.y) * f } if (tick && d < 115) hurt(e, base * .75, 'ult') }); if (u.on <= 0) { boom(px, py, 270, base * 9, 'ult', 'phys', { kb: 300 }); fxRing(px, py, 20, 270, '#1c1915', .6, 10); HOOK.shake(14) } }
  for (const g of G.gems) if (!g.pull && dist2(g.x, g.y, px, py) < 150 * 150) g.pull = true;
  if (u.on <= 0) { u.on = 0; G.inv = Math.max(G.inv, 1) }
}

/* —— 人物、拾取 —— */
function updPlayer(dt) {
  const S = G.S, ix = G.input.x, iy = G.input.y, m = Math.hypot(ix, iy);
  G.moving = m > .08; if (G.moving) { const sp = S.spd * (G.ult.on > 0 ? (G.avatar === 'kunpeng' ? 1.7 : G.avatar === 'bo' ? 1.55 : 1.3) : 1) * Math.min(1, m); G.px += ix / m * sp * dt; G.py += iy / m * sp * dt; if (Math.abs(ix) > .05) G.face = ix > 0 ? 1 : -1; G.aim = Math.atan2(iy, ix); G.stillT = 0 } else G.stillT += dt;
  if (G.inv > 0) G.inv -= dt; if (S.regen > 0 && G.hp < G.mhp) G.hp = Math.min(G.mhp, G.hp + S.regen * dt);
  if (G.ult.on > 0) updUlt(dt);
}
function updGems(dt) {
  const px = G.px, py = G.py, mr = G.S.magnet, mr2 = mr * mr, gs = G.gems; let got = 0;
  for (let i = gs.length - 1; i >= 0; i--) {
    const g = gs[i], dx = px - g.x, dy = py - g.y, d2 = dx * dx + dy * dy;
    if (!g.pull && d2 < mr2) g.pull = true;
    if (g.pull) { g.t += dt; const d = Math.sqrt(d2) || 1, v = 260 + g.t * 700; g.x += dx / d * v * dt; g.y += dy / d * v * dt; if (d < 14) { got += g.v; gs[i] = gs[gs.length - 1]; gs.pop() } }
  }
  if (got) { addXp(got); HOOK.sfx('gem') }
  const ps = G.picks;
  for (let i = ps.length - 1; i >= 0; i--) {
    const p = ps[i]; if (!p) continue; p.t += dt; if (dist2(p.x, p.y, px, py) < 22 * 22) {
      ps.splice(i, 1);
      if (p.k === 'chest') openChest(p.n);
      else if (p.k === 'heal') { G.hp = Math.min(G.mhp, G.hp + G.mhp * .25); HOOK.sfx('heal'); fxRing(px, py, 6, 40, '#4f8f4a', .4, 3) }
      else if (p.k === 'vac') { for (const g of gs) g.pull = true; HOOK.sfx('vac'); fxRing(px, py, 300, 10, '#2f6f8f', .5, 3) }
      else if (p.k === 'nuke') { HOOK.sfx('nuke'); HOOK.shake(12); fxRing(px, py, 10, 460, '#c39a3a', .5, 8); for (const e of G.enemies) if (!e.dead && Math.abs(e.x - px) < VIEW.w * .6 && Math.abs(e.y - py) < VIEW.h * .6) { if (e.boss) hurt(e, e.mhp * .04, 'nuke'); else if (e.elite) hurt(e, e.mhp * .4, 'nuke'); else hurt(e, e.hp + 1, 'nuke') } }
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
  if (G.state !== 'play') return;
  G.t += dt; G.run.time = G.t;
  grClear(); const es = G.enemies; for (let i = 0; i < es.length; i++) if (!es[i].dead) grAdd(es[i]);
  updPlayer(dt); updWeapons(dt); updShots(dt); updZones(dt); updMinions(dt);
  director(dt); updEnemies(dt); updEnemyShots(dt);
  // 排队的连锁爆炸
  const bs = G.booms; for (let i = bs.length - 1; i >= 0; i--) { const b = bs[i]; b.t -= dt; if (b.t <= 0) { bs.splice(i, 1); boom(b.x, b.y, b.r, b.d, b.src, b.el, b); fxRing(b.x, b.y, 6, b.r, b.k === 'fire' ? '#e0752d' : '#4f8f4a', .28, 3); if (b.k === 'fire') fxPart('fire', b.x, b.y, 4, '#e0752d', 110) } } if (bs.length > 80) bs.length = 80;
  // 灼烧 / 中毒 / 羁绊定时
  G.dotT -= dt; if (G.dotT <= 0) { G.dotT = .3; for (let i = 0; i < es.length; i++) { const e = es[i]; if (e.dead) continue; if (e.burn > 0) { e.burn -= .3; hurt(e, e.burnD * .3, e.burnS, { dot: 1 }); if (e.burn <= 0) e.burnD = 0 } if (e.psnT > 0 && !e.dead) { e.psnT -= .3; hurt(e, e.psnD * e.psn * .3, e.psnS, { dot: 1 }); if (e.psnT <= 0) { e.psn = 0; e.psnD = 0 } } if (e.plague > 0) e.plague -= .3 } }
  if (G.syn.thunder >= 1) { G.synT.thunder -= dt; if (G.synT.thunder <= 0) { G.synT.thunder = 3; const n = G.syn.thunder >= 2 ? 6 : 3, d = (40 + G.lvl * 6) * G.S.might * G.S.el.thunder; for (let i = 0; i < n; i++) { const e = randNear(G.px, G.py, 270); if (e) { fxBolt(e.x + rr(-30, 30), e.y - 260, e.x, e.y, '#4a6fc0', 3); boom(e.x, e.y, 26, d, 'syn_thunder', 'thunder', { stun: .3 }); fxRing(e.x, e.y, 4, 26, '#4a6fc0', .25, 3) } } HOOK.sfx('thunder') } }
  if (G.syn.wind >= 1) { G.synT.wind -= dt; if (G.synT.wind <= 0) { G.synT.wind = G.syn.wind >= 2 ? 2.5 : 4; boom(G.px, G.py, 115, (20 + G.lvl * 4) * G.S.might * G.S.el.wind, 'syn_wind', 'wind', { kb: 270 }); fxRing(G.px, G.py, 14, 115, '#3f9a98', .35, 4) } }
  updGems(dt); updFx(dt);
  // 清掉倒下的
  let j = 0; for (let i = 0; i < es.length; i++) { const e = es[i]; if (!e.dead) es[j++] = e } es.length = j;
  if (G.state === 'play') checkLevel();
  if (G.finalDead && G.state === 'play') { G.endT += dt; if (G.endT > 2.2) { G.state = 'win'; G.run.win = true; HOOK.onEnd(true) } }
}
