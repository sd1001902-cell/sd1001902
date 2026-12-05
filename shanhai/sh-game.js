// ============ 吞山海 · 游戏逻辑 ============
// 纯逻辑：不碰页面。页面（sh-ui.js）和整局模拟（tools/sim.js）都调它。
// 一回合 = 你动一下（走一步 / 咬一口 / 放一个本事 / 歇一下），然后所有妖物各动一下。
'use strict';
var GAME = (function () {
  let S = null;              // 当前这一局
  const DIR8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

  // ---------- 随机数（种子存进存档，读档接着同一串） ----------
  function R() { let a = S.rs | 0; a = a + 0x6D2B79F5 | 0; S.rs = a; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  const RI = (a, b) => a + Math.floor(R() * (b - a + 1));
  const PICK = arr => arr[Math.floor(R() * arr.length)];
  function gauss() { let u = 0, v = 0; while (u === 0) u = R(); while (v === 0) v = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // ---------- 地图 ----------
  // 格子：0 地，1 障碍，2 水，3 灵泉，4 旧巢（上一蜕的地图，缩成了这一格）
  const T_FLOOR = 0, T_WALL = 1, T_WATER = 2, T_SPRING = 3, T_NEST = 4;
  const st = () => STAGES[S.stage - 1];
  const idx = (x, y) => y * S.n + x;
  const inb = (x, y) => x >= 0 && y >= 0 && x < S.n && y < S.n;
  const tile = (x, y) => inb(x, y) ? S.tiles[idx(x, y)] : T_WALL;
  function zoneAt(x, y, n) {
    n = n || S.n; const c = (n - 1) / 2, dx = x - c, dy = y - c, r = Math.sqrt(dx * dx + dy * dy) / (n / 2);
    if (r < 0.3) return '土';
    if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? '木' : '金';
    return dy > 0 ? '火' : '水';
  }
  function genMap() {
    const n = st().n, N = n * n, c = Math.floor(n / 2);
    S.n = n; S.tiles = new Array(N).fill(T_FLOOR); S.deco = new Array(N).fill(0); S.seen = new Array(N).fill(0);
    const set = (x, y, t) => { if (inb(x, y)) S.tiles[idx(x, y)] = t; };
    // 边：第五蜕是海，其余是一圈障碍
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const e = Math.min(x, y, n - 1 - x, n - 1 - y);
      if (S.stage === 5 ? e < 2 : e < 1) set(x, y, S.stage === 5 ? T_WATER : T_WALL);
    }
    // 水：北边多几个水塘
    const ponds = Math.round(n / 7);
    for (let i = 0; i < ponds + 3; i++) {
      let px, py, tries = 0;
      do { px = RI(3, n - 4); py = RI(3, n - 4); tries++; } while (tries < 50 && ((i < ponds ? zoneAt(px, py) !== '水' : zoneAt(px, py) === '水') || Math.abs(px - c) + Math.abs(py - c) < 4));
      const rad = i < ponds ? 1.4 + R() * 1.8 : 0.9 + R() * 0.9;
      for (let y = Math.floor(py - rad - 1); y <= py + rad + 1; y++) for (let x = Math.floor(px - rad - 1); x <= px + rad + 1; x++) {
        const d = Math.hypot(x - px, y - py) + (R() - 0.5) * 0.7; if (d <= rad) set(x, y, T_WATER);
      }
    }
    // 障碍：一簇一簇随手撒
    const clusters = Math.round(N * 0.02);
    for (let i = 0; i < clusters; i++) {
      let x = RI(1, n - 2), y = RI(1, n - 2); const len = RI(2, 7);
      for (let k = 0; k < len; k++) {
        if (Math.abs(x - c) > 1 || Math.abs(y - c) > 1) { if (tile(x, y) === T_FLOOR) set(x, y, T_WALL); }
        const d = PICK(DIR8.slice(0, 4)); x = clamp(x + d[0], 1, n - 2); y = clamp(y + d[1], 1, n - 2);
      }
    }
    // 中间留空
    for (let y = c - 1; y <= c + 1; y++) for (let x = c - 1; x <= c + 1; x++) set(x, y, T_FLOOR);
    if (S.stage > 1) set(c, c, T_NEST);
    S.nest = { x: c, y: c };
    // 连通：从中间灌水，灌不到的地变成障碍
    const reach = flood(c, c, t => t !== T_WALL && t !== T_WATER);
    for (let i = 0; i < N; i++) if ((S.tiles[i] === T_FLOOR) && !reach[i]) S.tiles[i] = T_WALL;
    // 灵泉两眼
    S.springs = [];
    for (let k = 0; k < 2; k++) {
      for (let t = 0; t < 200; t++) {
        const x = RI(3, n - 4), y = RI(3, n - 4);
        if (tile(x, y) === T_FLOOR && Math.hypot(x - c, y - c) > n * 0.22 && S.springs.every(s => Math.hypot(s.x - x, s.y - y) > n * 0.4)) { set(x, y, T_SPRING); S.springs.push({ x, y, cd: 0 }); break; }
      }
    }
    // 障碍用哪张图
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = idx(x, y); if (S.tiles[i] !== T_WALL) continue;
      const list = TERRAIN[S.stage][zoneAt(x, y)]; S.deco[i] = Math.floor(R() * list.length);
    }
  }
  function flood(sx, sy, ok) {
    const N = S.n * S.n, seen = new Uint8Array(N), q = [idx(sx, sy)]; seen[q[0]] = 1;
    while (q.length) {
      const i = q.pop(), x = i % S.n, y = (i / S.n) | 0;
      for (const [dx, dy] of DIR8.slice(0, 4)) { const nx = x + dx, ny = y + dy; if (!inb(nx, ny)) continue; const j = idx(nx, ny); if (seen[j] || !ok(S.tiles[j])) continue; seen[j] = 1; q.push(j); }
    }
    return seen;
  }

  // ---------- 数值 ----------
  const expOf = s => 6 * Math.pow(1.13, s);
  const needOf = lv => Math.round(expOf(lv) * (lv >= 40 ? 3.2 : 4.8) * Math.min(1, 0.5 + lv * 0.1));
  const pot = lvl => 1 + 0.3 * ((lvl || 1) - 1);
  function skLv(id) { const k = S.P.sk.find(q => q.id === id); return k ? k.lv : 0; }
  function form() { return FORMS[S.P.form]; }
  // 你的三项，连来源一起给（界面上要写清楚数字从哪来）
  function pstat() {
    const P = S.P, f = form(), lv = P.lv;
    const base = { hp: 24 + 9 * lv, atk: 5 + 2 * lv, def: 2 + lv };
    const out = { hp: base.hp * f.hp, atk: base.atk * f.atk, def: base.def * f.def, src: { hp: [], atk: [], def: [] } };
    out.src.hp.push(['体型 ' + lv, base.hp], [f.n, '×' + f.hp]);
    out.src.atk.push(['体型 ' + lv, base.atk], [f.n, '×' + f.atk]);
    out.src.def.push(['体型 ' + lv, base.def], [f.n, '×' + f.def]);
    const yk = skLv('yingke'); if (yk) { const m = 1 + 0.3 * pot(yk); out.def *= m; out.src.def.push(['硬壳', '×' + m.toFixed(2)]); }
    if (skLv('ganqi') && P.hp < out.hp * 0.3) { out.atk *= 1.6; out.src.atk.push(['干戚（气血不到三成）', '×1.6']); }
    out.hp = Math.round(out.hp); out.atk = Math.round(out.atk); out.def = Math.round(out.def);
    return out;
  }
  function mstat(m) {
    const sp = spOf(m), mm = (!m.boss && sp && sp.m) || {}, b = m.boss ? (m.boss === 2 ? GREAT_M : BOSSES[m.bst || S.stage].m) : {};
    const k = q => (mm[q] || 1) * (b[q] || 1);
    return { hp: Math.round((10 + 5.5 * m.s) * k('hp')), atk: Math.round((3.5 + 1.7 * m.s) * k('atk')), def: Math.round((1.5 + 0.9 * m.s) * k('def')) };
  }
  function spOf(m) {
    if (m.boss === 1) return BOSSES[m.bst || S.stage];
    if (m.boss === 2) return FORMS[m.sp];
    return SPECIES[m.sp];
  }
  function mname(m) {
    const sp = spOf(m); if (m.boss) return sp.n;
    return sp.tint ? EL_SE[m.el] + sp.n : sp.n;
  }
  function relOf(m) { return m.s - S.P.lv; }
  // 一口吞：比你小 4 以上，而且不是霸主
  const gulpable = m => !m.boss && m.s <= S.P.lv - 4;
  function dmgCalc(atk, def, aEl, dEl) {
    let d = atk * (0.9 + R() * 0.2) * 1.2 / (1.2 + def / Math.max(1, atk));
    let ke = 0;
    if (aEl && dEl && KE[aEl] === dEl) { d *= 1.2; ke = 1; } else if (aEl && dEl && KE[dEl] === aEl) { d *= 0.9; ke = -1; }
    const crit = R() < 0.06; if (crit) d *= 1.5;
    return { d: Math.max(1, Math.round(d)), crit, ke };
  }

  // ---------- 新开一局 ----------
  function newRun(seed) {
    seed = (seed >>> 0) || ((Math.random() * 4294967295) >>> 0);
    S = { v: 1, seed, rs: seed, turn: 0, stage: 1, P: null, mons: [], items: [], nid: 1, log: [],
      stats: { kills: 0, gulps: 0, deaths: 0, playMs: 0, route: ['chong'], eaten: {}, great: [], bosses: 0, stTurns: [] },
      won: false, dead: null, ready: false, bossDone: false, offer: null };
    S.P = { x: 0, y: 0, form: 'chong', lv: 1, exp: 0, hp: 1, ling: { 金: 0, 木: 0, 水: 0, 火: 0, 土: 0 }, sk: [], inn: null, st: {}, hid: 0, revived: 0, lastFight: -99, face: 1 };
    enterStage(1);
    S.P.hp = pstat().hp;
    return S;
  }
  function enterStage(k) {
    S.stage = k; genMap();
    const c = Math.floor(S.n / 2); S.P.x = c; S.P.y = c;
    S.mons = []; S.items = []; S.bossDone = false; S.bossSeen = 0; S.ready = false; S.stageStart = S.turn;
    // 霸主 / 四方凶兽
    if (k < 5) placeBoss();
    else {
      placeGreat();
      // 第五蜕：你占自己那一方（饕餮占中间），巢也挪过去
      const own = form().el;
      if (own !== '土') { const p = lairFor(own); if (p) { S.tiles[idx(c, c)] = T_FLOOR; S.tiles[idx(p.x, p.y)] = T_NEST; S.nest = { x: p.x, y: p.y }; } }
    }
    placeAtNest();
    const target = popTarget();
    for (let i = 0; i < target * 4 && S.mons.length < target; i++) spawn(true);
    for (let i = 0; i < itemTarget(); i++) spawnItem(true);
    updateSeen();
  }
  // 站到巢边上（巢那一格本身也能站，但站旁边看得见自己的壳）
  function placeAtNest() {
    const P = S.P, nx = S.nest.x, ny = S.nest.y;
    P.x = nx; P.y = ny;
    if (S.stage === 1) return;
    for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1]]) { const x = nx + dx, y = ny + dy; if (tile(x, y) === T_FLOOR && !monAt(x, y)) { P.x = x; P.y = y; return; } }
  }
  const popTarget = () => Math.round(S.n * S.n * [0.075, 0.065, 0.055, 0.05, 0.05][S.stage - 1]);
  const itemTarget = () => Math.max(3, Math.round(S.n * S.n * 0.008));
  function freeTile(test, tries) {
    for (let t = 0; t < (tries || 400); t++) {
      const x = RI(1, S.n - 2), y = RI(1, S.n - 2);
      if (tile(x, y) !== T_FLOOR || monAt(x, y) || (S.P.x === x && S.P.y === y)) continue;
      if (test && !test(x, y)) continue;
      return { x, y };
    }
    return null;
  }
  function lairFor(el) {
    // 这一方离中间远一点的一块空地
    const n = S.n, c = (n - 1) / 2, dir = { 金: [-1, 0], 木: [1, 0], 水: [0, -1], 火: [0, 1], 土: [0, 0] }[el];
    const rr = el === '土' ? 0 : n * 0.42;
    let best = null, bd = 1e9;
    for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
      if (tile(x, y) !== T_FLOOR || zoneAt(x, y) !== el) continue;
      const tx = c + dir[0] * rr, ty = c + dir[1] * rr, d = Math.hypot(x - tx, y - ty) + (el === '土' ? (Math.hypot(x - c, y - c) < 3 ? 50 : 0) : 0);
      if (d < bd) { bd = d; best = { x, y }; }
    }
    return best;
  }
  function placeBoss() {
    const B = BOSSES[S.stage], el = PICK(['金', '木', '水', '火']), p = lairFor(el);
    if (!p) return;
    const m = mkMon('boss', el, B.s, p.x, p.y); m.boss = 1; m.bst = S.stage; m.beh = 'guard'; m.home = { x: p.x, y: p.y }; fillHp(m);
    S.mons.push(m); S.bossAt = { x: p.x, y: p.y, el, s: B.s };
  }
  function placeGreat() {
    S.greatLeft = [];
    for (const el of EL) {
      const fid = GREAT[el]; if (fid === S.P.form) continue;
      const p = lairFor(el); if (!p) continue;
      const m = mkMon(fid, el, GREAT_SIZE + GREAT_UP * S.stats.great.length, p.x, p.y);
      m.boss = 2; m.beh = 'guard'; m.home = { x: p.x, y: p.y }; m.revived = 0; m.tick = 0; fillHp(m);
      S.mons.push(m); S.greatLeft.push(fid);
    }
  }
  function mkMon(sp, el, s, x, y) {
    const spd = SPECIES[sp] ? SPECIES[sp].spd : 1, beh = SPECIES[sp] ? SPECIES[sp].beh : 'guard';
    return { id: S.nid++, sp, el, s, x, y, hp: 1, beh, spd, st: {}, ang: 0, home: { x, y }, boss: 0, face: R() < 0.5 ? 1 : -1 };
  }
  function fillHp(m) { const t = mstat(m); m.hp = t.hp; }
  function spawn(init) {
    const P = S.P, sg = st();
    const lo = Math.max(1, sg.lv[0] - 6), hi = sg.lv[1] + (S.stage === 5 ? 0 : 5);
    const away = sg.sight + 3;
    const lairs = S.mons.filter(m => m.boss);
    // 开局铺的：小东西可以就在身边（看得见才有得吃），大的离远点
    const near = init ? 2.5 : away;
    const p = freeTile((x, y) => Math.hypot(x - P.x, y - P.y) > near && lairs.every(b => Math.hypot(b.home.x - x, b.home.y - y) > 5));
    if (!p) return;
    const el = zoneAt(p.x, p.y);
    // 体型：六成比你小（能吃），两成半差不多，一成多比你大（要躲）
    const base = P.lv, u = R();
    const big = [0.06, 0.1, 0.1, 0.12, 0.13][S.stage - 1];
    const off = u < 0.62 ? -RI(1, 7) : u < 1 - big ? RI(-1, 2) : RI(3, 8);
    let s = clamp(base + off, lo, hi);
    if (s >= P.lv + 3 && Math.hypot(p.x - P.x, p.y - P.y) < away + 3) return;
    if (init && s > P.lv && Math.hypot(p.x - P.x, p.y - P.y) < away) return;
    const cand = [];
    for (const k in SPECIES) {
      const sp = SPECIES[k];
      if (sp.named && sp.el !== el) continue;
      if (s < sp.s[0] || s > sp.s[1]) continue;
      cand.push([k, sp.named ? 1.6 : 1]);
    }
    let key;
    if (cand.length) { let tot = cand.reduce((a, c) => a + c[1], 0), r = R() * tot; for (const [k, w] of cand) { r -= w; if (r <= 0) { key = k; break; } } key = key || cand[0][0]; }
    else {   // 没有正好的，找最近的一种，把体型夹进它的范围
      let bd = 1e9; for (const k in SPECIES) { const sp = SPECIES[k]; if (sp.named) continue; const d = s < sp.s[0] ? sp.s[0] - s : s > sp.s[1] ? s - sp.s[1] : 0; if (d < bd) { bd = d; key = k; } }
      s = clamp(s, SPECIES[key].s[0], SPECIES[key].s[1]);
    }
    const sp = SPECIES[key], mel = sp.named ? sp.el : el;
    if (!sp.fly && !sp.swim && tile(p.x, p.y) !== T_FLOOR) return;
    const m = mkMon(key, mel, s, p.x, p.y); fillHp(m); S.mons.push(m);
    // 成群的再带一两只
    if (sp.pack && R() < 0.55) for (let i = 0; i < RI(1, sp.pack); i++) {
      for (const [dx, dy] of DIR8) { const x = p.x + dx, y = p.y + dy; if (tile(x, y) === T_FLOOR && !monAt(x, y)) { const q = mkMon(key, mel, clamp(s + RI(-2, 1), sp.s[0], sp.s[1]), x, y); fillHp(q); S.mons.push(q); break; } }
    }
  }
  function spawnItem(init) {
    const P = S.P, p = freeTile((x, y) => !S.items.some(it => it.x === x && it.y === y) && (init || Math.hypot(x - P.x, y - P.y) > st().sight + 1));
    if (p) S.items.push({ x: p.x, y: p.y, el: zoneAt(p.x, p.y) });
  }
  function monAt(x, y) { for (const m of S.mons) if (m.x === x && m.y === y && m.hp > 0) return m; return null; }

  // ---------- 能不能走 ----------
  function pCanWalk(t) { const f = form(); if (t === T_WALL) return false; if (t === T_WATER) return f.el === '水' || ['bifang', 'feiyi', 'dijiang'].includes(S.P.form); return true; }
  function mCanWalk(m, t) { if (t === T_WALL) return false; if (t === T_WATER) { const sp = spOf(m); return !!(sp.fly || sp.swim || m.el === '水' && m.boss === 2); } return t !== T_NEST || true; }

  // ---------- 视野 ----------
  function sight() { return st().sight; }
  function updateSeen() {
    const r = sight(), P = S.P;
    for (let y = P.y - r; y <= P.y + r; y++) for (let x = P.x - r; x <= P.x + r; x++) if (inb(x, y) && Math.hypot(x - P.x, y - P.y) <= r + 0.5) S.seen[idx(x, y)] = 1;
  }
  const visible = (x, y) => Math.hypot(x - S.P.x, y - S.P.y) <= sight() + 0.5;
  const cheb = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

  // ---------- 一回合 ----------
  let EV = [];
  const ev = e => EV.push(e);
  // act: {t:'move',dx,dy} | {t:'rest'} | {t:'skill',id,target} | {t:'evolve',form} | {t:'offer',slot}
  function step(act) {
    EV = [];
    if (!S || S.dead || S.won) return EV;
    const P = S.P;
    let used = false;
    if (act.t === 'move') used = pMove(act.dx, act.dy);
    else if (act.t === 'rest') { used = true; ev({ t: 'rest' }); }
    else if (act.t === 'skill') used = useSkill(act.id, act.target);
    if (!used) return EV;
    // 妖物动
    const order = S.mons.filter(m => m.hp > 0).sort((a, b) => cheb(a, P) - cheb(b, P));
    for (const m of order) { if (m.hp <= 0 || S.dead) continue; monTurn(m); }
    // 烧、毒
    tickStatus();
    if (P.hp <= 0) pDie();
    // 冷却、隐身、回血、灵泉
    for (const k of P.sk) if (k.cd > 0) k.cd--;
    if (P.hid > 0) P.hid--;
    if (P.st.stun > 0) P.st.stun--;
    regen();
    for (const s of S.springs) if (s.cd > 0) s.cd--;
    // 补妖物、补灵果
    if (S.mons.length < popTarget() && R() < 0.35) spawn(false);
    if (S.items.length < itemTarget() && R() < 0.06) spawnItem(false);
    // 太远的小东西慢慢换掉，让周围的体型跟着你长
    if (S.turn % 9 === 0) cull();
    S.turn++;
    updateSeen();
    if (!S.ready && S.stage < 5 && P.lv >= st().lv[1]) { S.ready = true; ev({ t: 'ready' }); }
    return EV;
  }
  function cull() {
    const P = S.P;
    for (const m of S.mons) {
      if (m.boss || m.hp <= 0) continue;
      if (m.s <= P.lv - 9 && !visible(m.x, m.y) && R() < 0.3) m.hp = 0, m.gone = 1;
    }
    S.mons = S.mons.filter(m => m.hp > 0);
  }
  function regen() {
    const P = S.P, mx = pstat().hp; let h = 0;
    if (S.turn - P.lastFight >= 3) h += mx * 0.012;
    const z = skLv('zaisheng'); if (z) h += mx * 0.01 * pot(z);
    if (h > 0 && P.hp < mx) { P.hp = Math.min(mx, P.hp + h); }
  }
  function pMove(dx, dy) {
    const P = S.P; if (P.st.stun > 0) { ev({ t: 'msg', s: '你被震住了，动不了。' }); return true; }
    const nx = P.x + dx, ny = P.y + dy;
    if (dx) P.face = dx > 0 ? 1 : -1;
    const m = monAt(nx, ny);
    if (m) { pBite(m); return true; }
    if (!pCanWalk(tile(nx, ny))) return false;
    ev({ t: 'move', who: 0, fx: P.x, fy: P.y, x: nx, y: ny });
    P.x = nx; P.y = ny;
    // 踩到灵果
    const ii = S.items.findIndex(it => it.x === nx && it.y === ny);
    if (ii >= 0) eatItem(ii);
    if (tile(nx, ny) === T_SPRING) {
      const sp = S.springs.find(s => s.x === nx && s.y === ny);
      if (sp && sp.cd <= 0) { P.hp = pstat().hp; sp.cd = 80; ev({ t: 'spring', x: nx, y: ny }); ev({ t: 'msg', s: '灵泉里泡了一下，气血满了。泉水要八十回合才回来。' }); }
    }
    return true;
  }
  function eatItem(i) {
    const P = S.P, it = S.items[i]; S.items.splice(i, 1);
    const g = Math.round(expOf(P.lv - 3) * 0.6), heal = Math.round(pstat().hp * 0.12);
    P.hp = Math.min(pstat().hp, P.hp + heal); P.ling[it.el] += 1;
    ev({ t: 'item', x: it.x, y: it.y, el: it.el });
    gainExp(g);
  }
  // 你咬一口
  function pBite(m) {
    const P = S.P;
    if (P.hid > 0) P.hid = 0;
    P.lastFight = S.turn;
    if (m.x !== P.x) P.face = m.x > P.x ? 1 : -1;
    if (gulpable(m)) { devour(m, 'gulp'); return; }
    const ps = pstat(), ms = mstat(m);
    const targets = [m];
    const js = skLv('jiushou');
    if (js) for (const q of S.mons) if (q !== m && q.hp > 0 && cheb(q, P) === 1 && isHostile(q)) targets.push(q);
    for (const t of targets) {
      const a = t === m ? ps.atk : ps.atk * 0.5 * pot(js);
      const r = dmgCalc(a, mstat(t).def, form().el, t.el);
      hurtMon(t, r.d, { crit: r.crit, ke: r.ke, by: 'bite' });
      const dy = skLv('duya') || js; if (dy && t.hp > 0) t.st.poison = { n: 3, d: Math.max(1, Math.round(ps.atk * 0.2 * pot(dy))) };
      if (t.hp > 0) t.ang = 8;
    }
    void ms;
  }
  function hurtMon(m, d, info) {
    const P = S.P; info = info || {};
    m.hp -= d; m.lastHit = S.turn; ev({ t: 'hit', id: m.id, x: m.x, y: m.y, d, crit: info.crit, ke: info.ke, by: info.by || 'bite' });
    const xx = skLv('xixue'); if (xx && (info.by === 'bite' || info.by === 'skill')) P.hp = Math.min(pstat().hp, P.hp + d * 0.2 * pot(xx));
    m.ang = Math.max(m.ang, 8);
    if (m.hp <= 0) {
      if (m.boss === 2 && m.sp === 'xingtian' && !m.revived) { m.revived = 1; m.hp = Math.round(mstat(m).hp * 0.3); ev({ t: 'msg', s: '刑天倒下了——又站了起来！以乳为目，以脐为口。' }); ev({ t: 'revive', id: m.id }); return; }
      devour(m, 'kill');
    }
  }
  function devour(m, how) {
    const P = S.P, r = relOf(m), sp = spOf(m);
    m.hp = 0;
    S.mons = S.mons.filter(q => q !== m);
    // 体型经验
    let g = expOf(m.s);
    if (r < -4) g *= Math.pow(0.7, (-r - 4) / 2);
    if (r > 0) g *= 1 + 0.12 * r;
    if (m.boss === 1) g *= 6; if (m.boss === 2) g *= 4;
    const lw = skLv('lingwei'); if (lw) g *= 1 + 0.2 * pot(lw);
    // 灵
    let ling = 1 + (r >= 0 ? 1 : 0) + (sp.named ? 3 : 0) + (m.boss === 1 ? 8 : 0) + (m.boss === 2 ? 10 : 0);
    P.ling[m.el] += ling;
    // 回血
    const ms = mstat(m), mx = pstat().hp;
    let heal = ms.hp * 0.15 * (lw ? 1.5 : 1) + mx * 0.03;
    if (how === 'gulp') heal = ms.hp * 0.3 * (lw ? 1.5 : 1);
    P.hp = Math.min(mx, P.hp + heal);
    S.stats.kills++; if (how === 'gulp') S.stats.gulps++;
    const key = m.boss === 2 ? m.sp : m.boss === 1 ? BOSSES[m.bst].id : m.sp;
    S.stats.eaten[key] = (S.stats.eaten[key] || 0) + 1;
    ev({ t: 'eat', id: m.id, x: m.x, y: m.y, how, name: mname(m), el: m.el, ling, s: m.s, boss: m.boss });
    gainExp(Math.round(g));
    // 本事
    if (m.boss === 1) { S.bossDone = true; S.stats.bosses++; offerSkills(3, m); }
    else if (m.boss === 2) {
      S.stats.great.push(m.sp); S.greatLeft = S.greatLeft.filter(f => f !== m.sp);
      // 剩下的凶兽闻到血腥味，长大一圈
      for (const q of S.mons) if (q.boss === 2) { const before = mstat(q).hp, ratio = q.hp / before; q.s += GREAT_UP; q.hp = Math.round(mstat(q).hp * ratio); }
      const gs = FORMS[m.sp].skill; giveSkill(gs, true);
      if (!S.greatLeft.length) { S.won = true; ev({ t: 'won' }); }
    }
    else if (sp.sk && r >= -2 && R() < (sp.named ? 0.35 : 0.1)) giveSkill(sp.sk, false, mname(m));
  }
  function gainExp(g) {
    const P = S.P, cap = st().lv[1];
    P.exp += g;
    while (P.exp >= needOf(P.lv)) {
      if (P.lv >= cap) { const over = P.exp - needOf(P.lv); P.exp = needOf(P.lv); if (over > 0) P.hp = Math.min(pstat().hp, P.hp + over); break; }
      P.exp -= needOf(P.lv); const before = pstat().hp; P.lv++;
      const after = pstat().hp; P.hp = Math.min(after, P.hp + (after - before) + after * 0.15);
      ev({ t: 'lvl', lv: P.lv });
    }
  }
  // 本事：新学 / 升一重 / 满了要换
  function giveSkill(id, sure, from) {
    const P = S.P, has = P.sk.find(k => k.id === id);
    if (has) {
      if (has.lv >= 3) return;
      has.lv++; ev({ t: 'skill', id, lv: has.lv, from, up: 1 }); return;
    }
    if (P.sk.length < SKILL_SLOTS) { P.sk.push({ id, lv: 1, cd: 0 }); ev({ t: 'skill', id, lv: 1, from }); return; }
    S.offer = { list: [id], from, pick: 1 }; ev({ t: 'offer' });
    void sure;
  }
  function offerSkills(n, m) {
    const P = S.P, pool = SKILL_POOL.filter(id => { const k = P.sk.find(q => q.id === id); return !k || k.lv < 3; });
    const list = []; while (list.length < n && pool.length) list.push(pool.splice(Math.floor(R() * pool.length), 1)[0]);
    if (list.length) { S.offer = { list, from: mname(m), pick: 1, boss: 1 }; ev({ t: 'offer' }); }
  }
  // 挑本事：pick = list 里第几个；drop = 换掉身上第几个（-1 不换，放弃）
  function takeOffer(pick, drop) {
    const P = S.P, o = S.offer; if (!o) return;
    S.offer = null;
    if (pick < 0) return;
    const id = o.list[pick], has = P.sk.find(k => k.id === id);
    if (has) { if (has.lv < 3) has.lv++; return; }
    if (P.sk.length < SKILL_SLOTS) { P.sk.push({ id, lv: 1, cd: 0 }); return; }
    if (drop >= 0 && drop < P.sk.length && P.sk[drop].id !== P.inn) P.sk[drop] = { id, lv: 1, cd: 0 };
  }

  // ---------- 妖物的回合 ----------
  function isHostile(m) {
    if (m.st.conf > 0) return false;
    const P = S.P, r = relOf(m);
    if (m.ang > 0) return true;
    if (m.boss) return cheb(m, P) <= (m.boss === 2 ? 2 : 1) && Math.hypot(P.x - m.home.x, P.y - m.home.y) <= 5;
    if (P.hid > 0 || m.bored > 0) return false;
    if (m.beh === 'hunt') return r >= -1;
    if (m.beh === 'wander') return r >= 4;
    return false;
  }
  function msight(m) { return m.boss ? 3 : relOf(m) >= 3 ? 4 : 5; }
  function monTurn(m) {
    const P = S.P;
    if (m.ang > 0) m.ang--;
    if (m.bored > 0) m.bored--;
    // 霸主、凶兽：你走开三回合以上，它就慢慢养伤
    if (m.boss && cheb(m, P) > 1 && S.turn - (m.lastHit || -99) > 3) { const mx = mstat(m).hp; if (m.hp < mx) m.hp = Math.min(mx, m.hp + Math.ceil(mx * 0.02)); }
    if (m.st.stun > 0) { m.st.stun--; return; }
    if (m.boss === 2) greatSkill(m);
    if (S.dead) return;
    let moves = m.spd === 0.5 ? ((S.turn + m.id) % 2 ? 1 : 0) : m.spd === 1.5 ? (R() < 0.5 ? 2 : 1) : 1;
    if (m.st.bind > 0) { m.st.bind--; moves = 0; }
    const d0 = cheb(m, P);
    if (d0 > 16 && !m.boss) { if (R() < 0.15) wander(m); return; }
    let bit = false;
    for (let i = 0; i < Math.max(1, moves); i++) {
      const d = cheb(m, P), sees = Math.hypot(m.x - P.x, m.y - P.y) <= msight(m) && (P.hid <= 0 || m.ang > 0);
      if (m.st.conf > 0) { m.st.conf--; if (moves) wander(m, true); return; }
      if (m.st.fear > 0) { m.st.fear--; if (moves) flee(m); return; }
      const host = isHostile(m) && (sees || m.ang > 0);
      if (host && d === 1) { if (!bit) { mBite(m); bit = true; } break; }
      if (!moves) break;
      // 自顾自的大家伙：挨着了才咬，不会追着你跑
      if (host && m.beh === 'wander' && m.ang <= 0) { if (R() < 0.35) wander(m); break; }
      if (host) {
        if (m.boss && Math.hypot(m.x - m.home.x, m.y - m.home.y) > 5) { m.ang = 0; toward(m, m.home); break; }
        // 追一阵追不上就没兴趣了
        m.chase = (m.chase || 0) + 1;
        if (!m.boss && m.chase > 8 && m.ang <= 0) { m.chase = 0; m.bored = 12; break; }
        toward(m, P);
        if (m.spd > 1 && i === 0 && d > 2) break;   // 快的追你时只走一步：跑得掉
        continue;
      }
      m.chase = 0;
      const r = relOf(m);
      if (sees && r <= -2 && m.beh !== 'hunt' && !m.boss) {
        const pf = m.beh === 'timid' ? 0.75 : (d <= 2 ? 0.4 : 0.1);
        if (R() < pf) { flee(m); continue; }
      }
      if (m.boss) { if (Math.hypot(m.x - m.home.x, m.y - m.home.y) > 2) toward(m, m.home); else if (R() < 0.2) wander(m); break; }
      if (R() < 0.35) wander(m);
      break;
    }
  }
  function canStep(m, x, y) { return inb(x, y) && mCanWalk(m, tile(x, y)) && !monAt(x, y) && !(S.P.x === x && S.P.y === y); }
  function moveMon(m, x, y) { ev({ t: 'move', who: m.id, fx: m.x, fy: m.y, x, y }); if (x !== m.x) m.face = x > m.x ? 1 : -1; m.x = x; m.y = y; }
  function toward(m, t) {
    let best = null, bd = Math.hypot(m.x - t.x, m.y - t.y);
    for (const [dx, dy] of DIR8) { const x = m.x + dx, y = m.y + dy; if (!canStep(m, x, y)) continue; const d = Math.hypot(x - t.x, y - t.y); if (d < bd - 0.01) { bd = d; best = [x, y]; } }
    if (!best) {   // 被挡住了：找条路
      const p = pathFrom(m.x, m.y, t.x, t.y, (x, y) => canStep(m, x, y) || (x === t.x && y === t.y), 12);
      if (p) best = p;
    }
    if (best) moveMon(m, best[0], best[1]);
  }
  function flee(m) {
    const P = S.P; let best = null, bd = Math.hypot(m.x - P.x, m.y - P.y);
    for (const [dx, dy] of DIR8) { const x = m.x + dx, y = m.y + dy; if (!canStep(m, x, y)) continue; const d = Math.hypot(x - P.x, y - P.y); if (d > bd) { bd = d; best = [x, y]; } }
    if (best) moveMon(m, best[0], best[1]);
  }
  function wander(m, any) {
    const opts = [];
    for (const [dx, dy] of DIR8) {
      const x = m.x + dx, y = m.y + dy; if (!canStep(m, x, y)) continue;
      if (!any && !m.boss && zoneAt(x, y) !== zoneAt(m.x, m.y) && R() < 0.8) continue;   // 多半待在自己那一方
      if (m.boss && Math.hypot(x - m.home.x, y - m.home.y) > 3) continue;
      opts.push([x, y]);
    }
    if (opts.length) { const o = PICK(opts); moveMon(m, o[0], o[1]); }
  }
  function mBite(m) {
    const P = S.P, ps = pstat(), ms = mstat(m);
    P.lastFight = S.turn;
    let mult = 1;
    if (m.boss === 1) { m.tick = (m.tick || 0) + 1; if (m.tick % 4 === 0) { mult = 1.5; ev({ t: 'msg', s: mname(m) + '蓄足了力气，狠狠一口！' }); } }
    const r = dmgCalc(ms.atk * mult, ps.def, m.el, form().el);
    P.hp -= r.d;
    ev({ t: 'bit', id: m.id, x: P.x, y: P.y, d: r.d, crit: r.crit, ke: r.ke });
    const sp = spOf(m);
    if ((sp.sk === 'duya' || m.sp === 'xiangliu') && R() < 0.35) P.st.poison = { n: 3, d: Math.max(1, Math.round(ms.atk * 0.15)) };
    if (m.sp === 'taotie' && P.hp > 0 && P.hp < ps.hp * 0.12 && !S.dead) { ev({ t: 'msg', s: '饕餮张开大口——' }); P.hp = 0; S.killer = mname(m) + '（吞天）'; }
    if (P.hp <= 0 && !S.killer) S.killer = mname(m);
    if (P.hp <= 0) pDie();
  }
  // 四方凶兽各自的本事
  function greatSkill(m) {
    const P = S.P, d = cheb(m, P); m.tick = (m.tick || 0) + 1;
    if (m.sp === 'kui' && m.tick % 5 === 0 && d <= 3) {
      const r = dmgCalc(mstat(m).atk * 0.8, pstat().def, '木', form().el); P.hp -= r.d; P.st.stun = 1;
      ev({ t: 'msg', s: '夔一跺脚，雷声滚过来——你被震住了。' }); ev({ t: 'bit', id: m.id, x: P.x, y: P.y, d: r.d, aoe: 1 });
      if (P.hp <= 0) { S.killer = '夔（雷鼓）'; pDie(); }
    }
    if (m.sp === 'dijiang' && m.tick % 6 === 0 && d <= 3) { P.st.stun = 1; ev({ t: 'msg', s: '帝江扇起翅膀，你脑子里一团浑沌，愣了一回合。' }); }
  }
  function tickStatus() {
    const P = S.P;
    for (const m of S.mons.slice()) {
      if (m.hp <= 0) continue;
      for (const k of ['burn', 'poison']) {
        const s = m.st[k]; if (!s) continue;
        s.n--; if (s.n <= 0) delete m.st[k];
        hurtMon(m, s.d, { by: k });
        if (m.hp <= 0) break;
      }
    }
    const po = P.st.poison; if (po) { P.hp -= po.d; po.n--; if (po.n <= 0) delete P.st.poison; ev({ t: 'bit', x: P.x, y: P.y, d: po.d, poison: 1 }); if (P.hp <= 0 && !S.killer) S.killer = '毒'; }
  }
  function pDie() {
    const P = S.P; if (S.dead) return;
    if (P.hp > 0) return;
    if (skLv('ganqi') && !P.revived) { P.revived = 1; P.hp = Math.round(pstat().hp * 0.3); ev({ t: 'msg', s: '你倒下了——又站了起来。没有头，照样打。' }); ev({ t: 'revive', id: 0 }); return; }
    S.dead = { by: S.killer || '妖物', turn: S.turn }; ev({ t: 'dead' });
  }

  // ---------- 本事 ----------
  function skillTargets(id) {
    const k = SKILLS[id], P = S.P; if (!k || k.t !== 'act' || !k.r) return [];
    return S.mons.filter(m => m.hp > 0 && visible(m.x, m.y) && cheb(m, P) <= k.r && (id !== 'tuntian' || m.hp <= mstat(m).hp * 0.4));
  }
  function landNear(m) {   // 扑、冲：落在目标身边离你最近的空格
    const P = S.P; let best = null, bd = 1e9;
    for (const [dx, dy] of DIR8) { const x = m.x + dx, y = m.y + dy; if (!(x === P.x && y === P.y) && (!inb(x, y) || !pCanWalk(tile(x, y)) || monAt(x, y))) continue; const d = Math.hypot(x - P.x, y - P.y); if (d < bd) { bd = d; best = [x, y]; } }
    return best;
  }
  function useSkill(id, tid) {
    const P = S.P, k = P.sk.find(q => q.id === id), def = SKILLS[id];
    if (!k || def.t !== 'act' || k.cd > 0 || P.st.stun > 0) return false;
    const ps = pstat(), po = pot(k.lv), m = tid ? S.mons.find(q => q.id === tid && q.hp > 0) : null;
    if (def.r && (!m || cheb(m, P) > def.r || !visible(m.x, m.y))) return false;
    if (P.hid > 0 && id !== 'yin') P.hid = 0;
    P.lastFight = S.turn;
    if (m && m.x !== P.x) P.face = m.x > P.x ? 1 : -1;
    ev({ t: 'cast', id, tx: m && m.x, ty: m && m.y });
    const hit = (t, mul, extra) => { const r = dmgCalc(ps.atk * mul * po, mstat(t).def, def.el, t.el); hurtMon(t, r.d, { crit: r.crit, ke: r.ke, by: 'skill', ...(extra || {}) }); };
    switch (id) {
      case 'tuhuo': hit(m, 1.4); if (m.hp > 0) m.st.burn = { n: 3, d: Math.max(1, Math.round(ps.atk * 0.25 * po)) }; break;
      case 'shuijian': { hit(m, 1.25); if (m.hp > 0 && !m.boss) { const dx = Math.sign(m.x - P.x), dy = Math.sign(m.y - P.y); if (canStep(m, m.x + dx, m.y + dy)) moveMon(m, m.x + dx, m.y + dy); } break; }
      case 'tusi': hit(m, 0.5); if (m.hp > 0) m.st.bind = (m.boss ? 1 : 3) + (k.lv - 1); break;
      case 'pu': case 'chong': {
        const L = landNear(m); if (!L) return false;
        if (L[0] !== P.x || L[1] !== P.y) { ev({ t: 'move', who: 0, fx: P.x, fy: P.y, x: L[0], y: L[1], dash: 1 }); P.x = L[0]; P.y = L[1]; }
        if (gulpable(m)) { devour(m, 'gulp'); break; }
        hit(m, id === 'pu' ? 1.6 : 1.4); if (id === 'chong' && m.hp > 0 && (!m.boss || R() < 0.5)) m.st.stun = 1; break;
      }
      case 'hou': for (const q of S.mons) { if (q.hp <= 0 || cheb(q, P) > 2) continue; if (!q.boss || R() < 0.5) q.st.stun = 1; if (q.s <= P.lv && !q.boss) q.st.fear = 4; } ev({ t: 'aoe', r: 2 }); break;
      case 'yin': P.hid = 6 + (k.lv - 1) * 2; for (const q of S.mons) if (!q.boss) q.ang = 0; break;
      case 'leigu': for (const q of S.mons.slice()) { if (q.hp <= 0 || cheb(q, P) > 3) continue; hit(q, 1.0); if (q.hp > 0 && (!q.boss || R() < 0.5)) q.st.stun = 1; } ev({ t: 'aoe', r: 3 }); break;
      case 'hundun': for (const q of S.mons) { if (q.hp <= 0 || cheb(q, P) > 4) continue; q.st.conf = q.boss ? 2 : 4; if (!q.boss) q.ang = 0; } ev({ t: 'aoe', r: 4 }); break;
      case 'tuntian': if (cheb(m, P) > 1 || m.hp > mstat(m).hp * 0.4) return false; devour(m, 'gulp'); break;
    }
    k.cd = Math.max(2, def.cd - (k.lv - 1));
    return true;
  }

  // ---------- 蜕变 ----------
  function evoOptions() {
    const P = S.P, next = S.stage + 1; if (next > 5) return [];
    const order = EL.slice().sort((a, b) => P.ling[b] - P.ling[a] || EL.indexOf(a) - EL.indexOf(b));
    const opts = [FORM_BY[next][order[0]], FORM_BY[next][order[1]]];
    if (next === 5 && !opts.includes('taotie')) {
      const v = EL.map(e => P.ling[e]), mx = Math.max(...v), mn = Math.min(...v);
      if (mx > 0 && mn >= mx * 0.5) opts.push('taotie');
    }
    return opts;
  }
  function evolve(fid) {
    const P = S.P;
    if (!S.ready || !evoOptions().includes(fid)) return false;
    const oldInn = P.inn;
    S.stats.stTurns.push(S.turn - (S.stageStart || 0));
    P.form = fid; S.stats.route.push(fid);
    // 天生的本事：换成新形态的；原来那个有空位就留下
    const f = FORMS[fid], innId = f.skill;
    if (oldInn && oldInn !== innId) { const k = P.sk.find(q => q.id === oldInn); if (k) k.innate = 0; }
    const has = P.sk.find(q => q.id === innId);
    if (has) { if (has.lv < 3) has.lv++; }
    else {
      if (P.sk.length >= SKILL_SLOTS) { const i = P.sk.findIndex(q => q.id === oldInn); if (i >= 0) P.sk.splice(i, 1); else P.sk.pop(); }
      P.sk.push({ id: innId, lv: 1, cd: 0 });
    }
    P.inn = innId;
    for (const e of EL) P.ling[e] = Math.floor(P.ling[e] * 0.25);
    P.st = {}; P.hid = 0; P.revived = 0;
    enterStage(S.stage + 1);
    P.hp = pstat().hp;
    return true;
  }
  // 照现在的五行，下一蜕最可能变成什么
  function leaning() { const o = evoOptions(); return o.length ? o[0] : null; }

  // ---------- 找路（你点了远处，或者盯着一只追） ----------
  function pathFrom(sx, sy, tx, ty, ok, maxR) {
    const n = S.n, prev = new Int32Array(n * n).fill(-1), q = [idx(sx, sy)]; prev[q[0]] = q[0];
    let head = 0, found = -1;
    while (head < q.length) {
      const i = q[head++], x = i % n, y = (i / n) | 0;
      if (x === tx && y === ty) { found = i; break; }
      if (maxR && Math.max(Math.abs(x - sx), Math.abs(y - sy)) > maxR) continue;
      for (const [dx, dy] of DIR8) {
        const nx = x + dx, ny = y + dy; if (!inb(nx, ny)) continue; const j = idx(nx, ny); if (prev[j] >= 0) continue;
        if (!ok(nx, ny)) continue;
        // 斜着走不许贴着两块障碍的缝挤过去
        if (dx && dy && !ok(x + dx, y) && !ok(x, y + dy)) continue;
        prev[j] = i; q.push(j);
      }
    }
    if (found < 0) return null;
    let i = found, p = prev[i]; while (p !== idx(sx, sy)) { i = p; p = prev[i]; }
    return [i % n, (i / n) | 0];
  }
  // 你往 (tx,ty) 走的下一步；走不到就往最近的能到的地方走
  // 自动走的时候绕开大家伙身边那一圈（目标本身除外）
  function dangerMap(tx, ty) {
    const n = S.n, P = S.P, bad = new Uint8Array(n * n);
    for (const m of S.mons) {
      if (m.hp <= 0 || !visible(m.x, m.y) || (m.x === tx && m.y === ty)) continue;
      if (relOf(m) < 3 && !m.boss) continue;
      for (const [dx, dy] of DIR8) { const x = m.x + dx, y = m.y + dy; if (inb(x, y) && !(x === P.x && y === P.y)) bad[idx(x, y)] = 1; }
    }
    return bad;
  }
  function nextStep(tx, ty) {
    const P = S.P, bad = dangerMap(tx, ty);
    const ok0 = (x, y) => (x === tx && y === ty) || (pCanWalk(tile(x, y)) && !monAt(x, y));
    let ok = (x, y) => ok0(x, y) && (!bad[idx(x, y)] || (x === tx && y === ty));
    if (!pathFrom(P.x, P.y, tx, ty, ok)) ok = ok0;   // 绕不开就算了
    let p = pathFrom(P.x, P.y, tx, ty, ok);
    if (!p) {   // 目标本身走不到：找离它最近的能站的格子
      let best = null, bd = 1e9;
      for (let y = Math.max(0, ty - 4); y <= Math.min(S.n - 1, ty + 4); y++) for (let x = Math.max(0, tx - 4); x <= Math.min(S.n - 1, tx + 4); x++) {
        if (!pCanWalk(tile(x, y)) || monAt(x, y)) continue; const d = Math.hypot(x - tx, y - ty); if (d < bd) { bd = d; best = [x, y]; }
      }
      if (best && !(best[0] === P.x && best[1] === P.y)) p = pathFrom(P.x, P.y, best[0], best[1], ok);
    }
    if (!p) {   // 被别的妖物堵住了：不算它们再找一次，第一步就被堵着的话原地等一回合
      const ok2 = (x, y) => (x === tx && y === ty) || pCanWalk(tile(x, y));
      const q = pathFrom(P.x, P.y, tx, ty, ok2);
      if (q) return monAt(q[0], q[1]) && !(q[0] === tx && q[1] === ty) ? [0, 0] : [q[0] - P.x, q[1] - P.y];
    }
    return p ? [p[0] - P.x, p[1] - P.y] : null;
  }

  // ---------- 存档 ----------
  function dump() { return JSON.stringify(S); }
  function load(str) { try { const o = typeof str === 'string' ? JSON.parse(str) : str; if (!o || o.v !== 1) return false; S = o; return true; } catch (e) { return false; } }
  // 被吃了：蜕下一层皮，回到这一蜕的巢里，体型掉一级，经验清零。地图、吃过的都不变
  function revive() {
    if (!S || !S.dead) return false;
    const P = S.P, lo = st().lv[0];
    S.stats.deaths++;
    if (P.lv > lo) P.lv--;
    P.exp = 0; P.st = {}; P.hid = 0; P.revived = 0;
    for (const m of S.mons) if (m.x === S.nest.x && m.y === S.nest.y) m.hp = 0;
    S.mons = S.mons.filter(m => m.hp > 0);
    placeAtNest();
    P.hp = pstat().hp; P.lastFight = -99;
    for (const m of S.mons) { m.ang = 0; m.chase = 0; m.st = {}; }
    // 巢边上的妖物挪走
    S.mons = S.mons.filter(m => m.boss || cheb(m, P) > 5);
    P.hid = 4;   // 刚蜕完皮，先藏几回合
    S.dead = null; S.killer = null; S.ready = S.stage < 5 && P.lv >= st().lv[1];
    updateSeen();
    return true;
  }

  return {
    get S() { return S; }, set S(v) { S = v; },
    newRun, step, evolve, evoOptions, leaning, takeOffer, skillTargets, nextStep, dump, load, revive,
    pstat, mstat, mname, spOf, relOf, gulpable, isHostile, zoneAt, tile, idx, visible, cheb, expOf, needOf, skLv, form, monAt, st,
    T_FLOOR, T_WALL, T_WATER, T_SPRING, T_NEST, sight, popTarget,
  };
})();
if (typeof module !== 'undefined') module.exports = GAME;
