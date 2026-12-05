// ============ 吞山海 · 游戏逻辑（第二版：自由游动 + 实时战斗） ============
// 纯逻辑：不碰页面。页面（sh-ui.js）和整局模拟（tools/sim.js）都调它。
// 地图：坐标按格子算但可以停在格子中间（1 格 = 一块地）。比你小很多的碰到就一口吞；
// 其余的碰上就进战斗：上下对阵，自动咬，招手动按，打到残血亮「吞」字收尾。
'use strict';
var GAME = (function () {
  let S = null;
  const DIR4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const DIR8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

  // ---------- 随机数（种子存进存档） ----------
  function R() { let a = S.rs | 0; a = a + 0x6D2B79F5 | 0; S.rs = a; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  const RI = (a, b) => a + Math.floor(R() * (b - a + 1));
  const PICK = arr => arr[Math.floor(R() * arr.length)];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  // ---------- 地图（地形还是按格子生成，人和妖物可以停在格子之间） ----------
  const T_FLOOR = 0, T_WALL = 1, T_WATER = 2, T_SPRING = 3, T_NEST = 4;
  const st = () => STAGES[S.stage - 1];
  const idx = (x, y) => y * S.n + x;
  const inb = (x, y) => x >= 0 && y >= 0 && x < S.n && y < S.n;
  const tile = (x, y) => inb(x, y) ? S.tiles[idx(x, y)] : T_WALL;
  const tileAt = (x, y) => tile(Math.floor(x), Math.floor(y));
  function zoneAt(x, y, n) {
    n = n || S.n; const c = (n - 1) / 2, dx = Math.floor(x) - c, dy = Math.floor(y) - c, r = Math.sqrt(dx * dx + dy * dy) / (n / 2);
    if (r < 0.3) return '土';
    if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? '木' : '金';
    return dy > 0 ? '火' : '水';
  }
  function genMap() {
    const n = st().n, N = n * n, c = Math.floor(n / 2);
    S.n = n; S.tiles = new Array(N).fill(T_FLOOR); S.deco = new Array(N).fill(0); S.seen = new Array(N).fill(0);
    const set = (x, y, t) => { if (inb(x, y)) S.tiles[idx(x, y)] = t; };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const e = Math.min(x, y, n - 1 - x, n - 1 - y);
      if (S.stage === 5 ? e < 2 : e < 1) set(x, y, S.stage === 5 ? T_WATER : T_WALL);
    }
    const ponds = Math.round(n / 7);
    for (let i = 0; i < ponds + 3; i++) {
      let px, py, tries = 0;
      do { px = RI(3, n - 4); py = RI(3, n - 4); tries++; } while (tries < 50 && ((i < ponds ? zoneAt(px, py) !== '水' : zoneAt(px, py) === '水') || Math.abs(px - c) + Math.abs(py - c) < 4));
      const rad = i < ponds ? 1.4 + R() * 1.8 : 0.9 + R() * 0.9;
      for (let y = Math.floor(py - rad - 1); y <= py + rad + 1; y++) for (let x = Math.floor(px - rad - 1); x <= px + rad + 1; x++) {
        const d = Math.hypot(x - px, y - py) + (R() - 0.5) * 0.7; if (d <= rad) set(x, y, T_WATER);
      }
    }
    const clusters = Math.round(N * 0.018);
    for (let i = 0; i < clusters; i++) {
      let x = RI(1, n - 2), y = RI(1, n - 2); const len = RI(2, 6);
      for (let k = 0; k < len; k++) {
        if (Math.abs(x - c) > 1 || Math.abs(y - c) > 1) { if (tile(x, y) === T_FLOOR) set(x, y, T_WALL); }
        const d = PICK(DIR4); x = clamp(x + d[0], 1, n - 2); y = clamp(y + d[1], 1, n - 2);
      }
    }
    for (let y = c - 1; y <= c + 1; y++) for (let x = c - 1; x <= c + 1; x++) set(x, y, T_FLOOR);
    if (S.stage > 1) set(c, c, T_NEST);
    S.nest = { x: c, y: c };
    const reach = flood(c, c, t => t !== T_WALL && t !== T_WATER);
    for (let i = 0; i < N; i++) if (S.tiles[i] === T_FLOOR && !reach[i]) S.tiles[i] = T_WALL;
    S.springs = [];
    for (let k = 0; k < 2; k++) for (let t = 0; t < 200; t++) {
      const x = RI(3, n - 4), y = RI(3, n - 4);
      if (tile(x, y) === T_FLOOR && Math.hypot(x - c, y - c) > n * 0.22 && S.springs.every(s => Math.hypot(s.x - x, s.y - y) > n * 0.4)) { set(x, y, T_SPRING); S.springs.push({ x, y, cd: 0 }); break; }
    }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = idx(x, y); if (S.tiles[i] === T_WALL) S.deco[i] = Math.floor(R() * 8); }
  }
  function flood(sx, sy, ok) {
    const N = S.n * S.n, seen = new Uint8Array(N), q = [idx(sx, sy)]; seen[q[0]] = 1;
    while (q.length) {
      const i = q.pop(), x = i % S.n, y = (i / S.n) | 0;
      for (const [dx, dy] of DIR4) { const nx = x + dx, ny = y + dy; if (!inb(nx, ny)) continue; const j = idx(nx, ny); if (seen[j] || !ok(S.tiles[j])) continue; seen[j] = 1; q.push(j); }
    }
    return seen;
  }

  // ---------- 数值 ----------
  const expOf = s => 6 * Math.pow(1.13, s);
  const needOf = lv => Math.round(expOf(lv) * (lv >= 40 ? 7.5 : 11.5) * Math.min(1, 0.5 + lv * 0.1));
  const potOf = lvl => 1 + 0.3 * ((lvl || 1) - 1);
  function bookLv(id) { const c = (S.P.book || {})[id] || 0; return c >= SK_STEP[3] ? 3 : c >= SK_STEP[2] ? 2 : c >= SK_STEP[1] ? 1 : 0; }
  // 带在身上（上阵四招 + 天生一招）才算数
  function skLv(id) { const P = S.P; if (P.inn === id || P.sk.includes(id)) return Math.max(1, bookLv(id)); return 0; }
  function form() { return FORMS[S.P.form]; }
  function pstat() {
    const P = S.P, f = form(), lv = P.lv;
    const base = { hp: 24 + 9 * lv, atk: 5 + 2 * lv, def: 2 + lv };
    const out = { hp: base.hp * f.hp, atk: base.atk * f.atk, def: base.def * f.def, src: { hp: [], atk: [], def: [] } };
    out.src.hp.push(['体型 ' + lv, base.hp], [f.n, '×' + f.hp]);
    out.src.atk.push(['体型 ' + lv, base.atk], [f.n, '×' + f.atk]);
    out.src.def.push(['体型 ' + lv, base.def], [f.n, '×' + f.def]);
    const yk = skLv('yingke'); if (yk) { const m = 1 + 0.3 * potOf(yk); out.def *= m; out.src.def.push(['硬壳', '×' + m.toFixed(2)]); }
    if (skLv('ganqi') && P.hp < out.hp * 0.3) { out.atk *= 1.6; out.src.atk.push(['干戚（气血不到三成）', '×1.6']); }
    out.hp = Math.round(out.hp); out.atk = Math.round(out.atk); out.def = Math.round(out.def);
    return out;
  }
  function spOf(m) { if (m.boss === 1) return BOSSES[m.bst]; if (m.boss === 2) return FORMS[m.sp]; return SPECIES[m.sp]; }
  function mstat(m) {
    const sp = spOf(m), mm = (!m.boss && sp && sp.m) || {}, b = m.boss ? (m.boss === 2 ? GREAT_M : BOSSES[m.bst].m) : {};
    const k = q => (mm[q] || 1) * (b[q] || 1);
    return { hp: Math.round((10 + 5.5 * m.s) * k('hp')), atk: Math.round((3.5 + 1.7 * m.s) * k('atk')), def: Math.round((1.5 + 0.9 * m.s) * k('def')) };
  }
  function mname(m) { const sp = spOf(m); if (m.boss) return sp.n; return sp.tint ? EL_SE[m.el] + sp.n : sp.n; }
  const relOf = m => m.s - S.P.lv;
  // 一口吞：比你小 4 以上（草泽里小 2、山涧里小 3 就行，开头别全是硬仗）
  const gulpable = m => !m.boss && m.s <= S.P.lv - [2, 3, 4, 4, 4][S.stage - 1];
  function dmgCalc(atk, def, aEl, dEl) {
    let d = atk * (0.9 + R() * 0.2) * 1.2 / (1.2 + def / Math.max(1, atk)), ke = 0;
    if (aEl && dEl && KE[aEl] === dEl) { d *= 1.2; ke = 1; } else if (aEl && dEl && KE[dEl] === aEl) { d *= 0.9; ke = -1; }
    const crit = R() < 0.06; if (crit) d *= 1.5;
    return { d: Math.max(1, Math.round(d)), crit, ke };
  }
  // 体型在这一蜕里长到哪儿了（0–1）：管你画多大、镜头拉多远、走多快
  function prog() { const [a, b] = st().lv; return clamp((S.P.lv - a) / (b - a), 0, 1); }
  const pSize = () => (1 + 0.35 * prog()) * (form().big || 1);
  function mSize(m) {
    if (m.boss === 2) return pSize() * 1.35;
    if (m.boss === 1) return pSize() * clamp(Math.pow(m.s / S.P.lv, 0.55), 0.8, 1.4) * (BOSSES[m.bst].big || 1.3) * 0.85;
    return pSize() * clamp(Math.pow(m.s / Math.max(1, S.P.lv), 0.55), 0.42, 1.45);
  }
  const viewCols = () => st().cols + (st().cols2 - st().cols) * prog();
  const pSpeed = () => 0.42 * viewCols();   // 格/秒：两秒多走过一屏宽

  // ---------- 新开一局 ----------
  function newRun(seed) {
    seed = (seed >>> 0) || ((Math.random() * 4294967295) >>> 0);
    S = { v: 2, seed, rs: seed, time: 0, stage: 1, P: null, mons: [], items: [], nid: 1,
      stats: { kills: 0, gulps: 0, tuns: 0, battles: 0, deaths: 0, playMs: 0, btime: 0, route: ['chong'], eaten: {}, great: [], bosses: 0, stTime: [] },
      won: false, dead: null, ready: false, bossDone: false, offer: null, B: null, tm: { spawn: 0, item: 0, cull: 0, seen: 0 } };
    S.P = { x: 0, y: 0, form: 'chong', lv: 1, exp: 0, hp: 1, ling: { 金: 0, 木: 0, 水: 0, 火: 0, 土: 0 }, sk: [], book: {}, inn: null, rage: 0, face: 1, inv: 0, still: 0, lastFight: -99, path: null, chase: 0 };
    enterStage(1);
    S.P.hp = pstat().hp;
    return S;
  }
  function enterStage(k) {
    S.stage = k; genMap();
    S.mons = []; S.items = []; S.bossDone = false; S.bossSeen = 0; S.ready = false; S.stageStart = S.time; S.B = null;
    if (k < 5) placeBoss();
    else {
      placeGreat();
      const own = form().el;
      if (own !== '土') { const p = lairFor(own); if (p) { const c = Math.floor(S.n / 2); S.tiles[idx(c, c)] = T_FLOOR; S.tiles[idx(p.x, p.y)] = T_NEST; S.nest = { x: p.x, y: p.y }; } }
    }
    placeAtNest();
    const target = popTarget();
    for (let i = 0; i < target * 4 && S.mons.length < target; i++) spawn(true);
    for (let i = 0; i < itemTarget(); i++) spawnItem(true);
    updateSeen();
  }
  function placeAtNest() {
    const P = S.P, nx = S.nest.x, ny = S.nest.y;
    P.x = nx + 0.5; P.y = ny + 0.5; P.path = null; P.chase = 0;
    if (S.stage === 1) return;
    for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1]]) { const x = nx + dx, y = ny + dy; if (tile(x, y) === T_FLOOR) { P.x = x + 0.5; P.y = y + 0.5; return; } }
  }
  const popTarget = () => Math.round(S.n * S.n * [0.075, 0.065, 0.055, 0.05, 0.05][S.stage - 1]);
  const itemTarget = () => Math.max(3, Math.round(S.n * S.n * (S.stage === 1 ? 0.016 : 0.008)));
  function freeTile(test) {
    for (let t = 0; t < 400; t++) {
      const x = RI(1, S.n - 2), y = RI(1, S.n - 2);
      if (tile(x, y) !== T_FLOOR) continue;
      if (test && !test(x + 0.5, y + 0.5)) continue;
      return { x: x + 0.3 + R() * 0.4, y: y + 0.3 + R() * 0.4 };
    }
    return null;
  }
  function lairFor(el) {
    const n = S.n, c = (n - 1) / 2, dir = { 金: [-1, 0], 木: [1, 0], 水: [0, -1], 火: [0, 1], 土: [0, 0] }[el];
    const rr = el === '土' ? 0 : n * 0.42; let best = null, bd = 1e9;
    for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
      if (tile(x, y) !== T_FLOOR || zoneAt(x, y) !== el) continue;
      const d = Math.hypot(x - (c + dir[0] * rr), y - (c + dir[1] * rr)) + (el === '土' && Math.hypot(x - c, y - c) < 3 ? 50 : 0);
      if (d < bd) { bd = d; best = { x, y }; }
    }
    return best;
  }
  function mkMon(sp, el, s, x, y) {
    const SP = SPECIES[sp];
    return { id: S.nid++, sp, el, s, x, y, hp: 1, beh: SP ? SP.beh : 'guard', spd: SP ? SP.spd : 1, home: { x, y }, boss: 0, face: R() < 0.5 ? 1 : -1, ai: { t: 0, tx: x, ty: y }, chase: 0, bored: 0 };
  }
  const fillHp = m => { m.hp = mstat(m).hp; };
  function placeBoss() {
    const B = BOSSES[S.stage], el = PICK(['金', '木', '水', '火']), p = lairFor(el); if (!p) return;
    const m = mkMon('boss', el, B.s, p.x + 0.5, p.y + 0.5); m.boss = 1; m.bst = S.stage; fillHp(m);
    S.mons.push(m); S.bossAt = { x: p.x, y: p.y, el, s: B.s };
  }
  function placeGreat() {
    S.greatLeft = [];
    for (const el of EL) {
      const fid = GREAT[el]; if (fid === S.P.form) continue;
      const p = lairFor(el); if (!p) continue;
      const m = mkMon(fid, el, GREAT_SIZE + GREAT_UP * S.stats.great.length, p.x + 0.5, p.y + 0.5);
      m.boss = 2; m.revived = 0; fillHp(m); S.mons.push(m); S.greatLeft.push(fid);
    }
  }
  function spawn(init) {
    const P = S.P, sg = st();
    const lo = Math.max(1, sg.lv[0] - 6), hi = sg.lv[1] + (S.stage === 5 ? 0 : 5);
    const away = viewCols() * 0.6 + 1, lairs = S.mons.filter(m => m.boss);
    const p = freeTile((x, y) => Math.hypot(x - P.x, y - P.y) > (init ? 2.5 : away) && lairs.every(b => Math.hypot(b.home.x - x, b.home.y - y) > 5));
    if (!p) return;
    const el = zoneAt(p.x, p.y), big = [0.06, 0.1, 0.1, 0.12, 0.13][S.stage - 1], u = R();
    const off = u < 0.62 ? -RI(1, 7) : u < 1 - big ? RI(-1, 2) : RI(3, 8);
    let s = clamp(P.lv + off, lo, hi);
    const d = Math.hypot(p.x - P.x, p.y - P.y);
    if (s >= P.lv + 3 && d < away + 3) return;
    if (init && s > P.lv && d < away) return;
    const cand = [];
    for (const k in SPECIES) { const sp = SPECIES[k]; if (sp.named && sp.el !== el) continue; if (s < sp.s[0] || s > sp.s[1]) continue; cand.push([k, sp.named ? 1.6 : 1]); }
    let key;
    if (cand.length) { const tot = cand.reduce((a, c) => a + c[1], 0); let r = R() * tot; for (const [k, w] of cand) { r -= w; if (r <= 0) { key = k; break; } } key = key || cand[0][0]; }
    else { let bd = 1e9; for (const k in SPECIES) { const sp = SPECIES[k]; if (sp.named) continue; const dd = s < sp.s[0] ? sp.s[0] - s : s > sp.s[1] ? s - sp.s[1] : 0; if (dd < bd) { bd = dd; key = k; } } s = clamp(s, SPECIES[key].s[0], SPECIES[key].s[1]); }
    const sp = SPECIES[key], m = mkMon(key, sp.named ? sp.el : el, s, p.x, p.y); fillHp(m); S.mons.push(m);
    if (sp.pack && R() < 0.55) for (let i = 0; i < RI(1, sp.pack); i++) {
      const q = mkMon(key, m.el, clamp(s + RI(-2, 1), sp.s[0], sp.s[1]), p.x + (R() - 0.5) * 1.2, p.y + (R() - 0.5) * 1.2);
      if (tileAt(q.x, q.y) === T_FLOOR) { fillHp(q); S.mons.push(q); }
    }
  }
  function spawnItem(init) {
    const P = S.P, p = freeTile((x, y) => S.items.every(it => Math.hypot(it.x - x, it.y - y) > 2) && (init || Math.hypot(x - P.x, y - P.y) > viewCols() * 0.6));
    if (p) S.items.push({ x: p.x, y: p.y, el: zoneAt(p.x, p.y) });
  }

  // ---------- 走路、碰撞 ----------
  function pCanWalk(t) { if (t === T_WALL) return false; if (t === T_WATER) return form().el === '水' || ['bifang', 'feiyi', 'dijiang'].includes(S.P.form); return true; }
  function mCanWalk(m, t) { if (t === T_WALL) return false; if (t === T_WATER) { const sp = spOf(m); return !!(sp.fly || sp.swim || (m.el === '水' && m.boss === 2)); } return true; }
  function blocked(x, y, r, ok) {
    for (let ty = Math.floor(y - r); ty <= Math.floor(y + r); ty++) for (let tx = Math.floor(x - r); tx <= Math.floor(x + r); tx++) {
      if (ok(tile(tx, ty))) continue;
      const cx = clamp(x, tx, tx + 1), cy = clamp(y, ty, ty + 1);
      if ((x - cx) ** 2 + (y - cy) ** 2 < r * r) return true;
    }
    return false;
  }
  // 贴着墙也能滑过去：x、y 分开走
  function moveBy(o, dx, dy, ok) {
    const r = 0.28; let moved = 0;
    if (dx && !blocked(o.x + dx, o.y, r, ok)) { o.x += dx; moved++; }
    if (dy && !blocked(o.x, o.y + dy, r, ok)) { o.y += dy; moved++; }
    return moved;
  }
  // 往 (tx,ty) 走：直着走得通就直着走，被挡住就按格子找路
  function dirTo(o, tx, ty, ok) {
    const dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy); if (d < 0.05) return [0, 0];
    // 直线上有没有挡着
    let clear = true; const steps = Math.ceil(d * 4);
    for (let i = 1; i <= steps; i++) { const t = i / steps; if (blocked(o.x + dx * t, o.y + dy * t, 0.27, ok)) { clear = false; break; } }
    if (clear) return [dx / d, dy / d];
    const p = pathFrom(Math.floor(o.x), Math.floor(o.y), Math.floor(tx), Math.floor(ty), (x, y) => ok(tile(x, y)) || (x === Math.floor(tx) && y === Math.floor(ty)));
    if (!p) return [dx / d, dy / d];
    const nx = p[0] + 0.5 - o.x, ny = p[1] + 0.5 - o.y, nd = Math.hypot(nx, ny) || 1;
    return [nx / nd, ny / nd];
  }
  function pathFrom(sx, sy, tx, ty, ok, maxR) {
    const n = S.n; if (!inb(sx, sy)) return null;
    const prev = new Int32Array(n * n).fill(-1), q = [idx(sx, sy)]; prev[q[0]] = q[0];
    let head = 0, found = -1;
    while (head < q.length) {
      const i = q[head++], x = i % n, y = (i / n) | 0;
      if (x === tx && y === ty) { found = i; break; }
      if (maxR && Math.max(Math.abs(x - sx), Math.abs(y - sy)) > maxR) continue;
      for (const [dx, dy] of DIR8) {
        const nx = x + dx, ny = y + dy; if (!inb(nx, ny)) continue; const j = idx(nx, ny); if (prev[j] >= 0) continue;
        if (!ok(nx, ny)) continue;
        if (dx && dy && (!ok(x + dx, y) || !ok(x, y + dy))) continue;
        prev[j] = i; q.push(j);
      }
    }
    if (found < 0 || found === idx(sx, sy)) return null;
    let i = found, p = prev[i]; while (p !== idx(sx, sy)) { i = p; p = prev[i]; }
    return [i % n, (i / n) | 0];
  }

  // ---------- 视野 ----------
  const sight = () => viewCols() * 0.62;
  function updateSeen() {
    const r = sight(), P = S.P;
    for (let y = Math.floor(P.y - r); y <= P.y + r; y++) for (let x = Math.floor(P.x - r); x <= P.x + r; x++) if (inb(x, y) && Math.hypot(x + 0.5 - P.x, y + 0.5 - P.y) <= r) S.seen[idx(x, y)] = 1;
  }
  const visible = (x, y) => Math.hypot(x - S.P.x, y - S.P.y) <= sight();

  // ---------- 地图上的一帧 ----------
  let EV = [];
  const ev = e => EV.push(e);
  // inp: { jx, jy }（摇杆，-1..1）、{ goto:[x,y] }（点了地面）、{ chase:id }（点了一只）
  function update(dt, inp) {
    EV = [];
    if (!S || S.dead || S.won || S.B) return EV;
    dt = Math.min(dt, 0.1);
    S.time += dt;
    const P = S.P; inp = inp || {};
    if (inp.goto) { P.path = inp.goto; P.chase = 0; }
    if (inp.chase) { P.chase = inp.chase; P.path = null; }
    let jx = inp.jx || 0, jy = inp.jy || 0; const mag = Math.hypot(jx, jy);
    if (mag > 1) { jx /= mag; jy /= mag; }
    if (mag > 0.15) { P.path = null; P.chase = 0; }
    else if (P.chase) {
      const m = S.mons.find(q => q.id === P.chase);
      if (!m || !visible(m.x, m.y)) { P.chase = 0; ev({ t: 'lost' }); }
      else[jx, jy] = dirTo(P, m.x, m.y, pCanWalk);
    } else if (P.path) {
      const [tx, ty] = P.path;
      if (Math.hypot(tx - P.x, ty - P.y) < 0.2) { P.path = null; ev({ t: 'arrive' }); }
      else[jx, jy] = dirTo(P, tx, ty, pCanWalk);
    }
    const sp = pSpeed(), m2 = Math.hypot(jx, jy);
    if (m2 > 0.05) {
      const mv = moveBy(P, jx * sp * dt, jy * sp * dt, pCanWalk);
      if (Math.abs(jx) > 0.2) P.face = jx > 0 ? 1 : -1;
      P.still = 0; P.moving = 1;
      if (!mv && (P.path || P.chase)) { P.stuck = (P.stuck || 0) + dt; if (P.stuck > 1.2) { P.path = null; P.chase = 0; P.stuck = 0; ev({ t: 'stuck' }); } } else P.stuck = 0;
    } else { P.still += dt; P.moving = 0; }
    if (P.inv > 0) P.inv -= dt;
    // 灵果、灵泉
    for (let i = S.items.length - 1; i >= 0; i--) { const it = S.items[i]; if (Math.hypot(it.x - P.x, it.y - P.y) < 0.45 + pSize() * 0.2) eatItem(i); }
    const tt = tileAt(P.x, P.y);
    if (tt === T_SPRING) { const s = S.springs.find(q => q.x === Math.floor(P.x) && q.y === Math.floor(P.y)); if (s && s.cd <= 0 && P.hp < pstat().hp) { P.hp = pstat().hp; s.cd = 80; ev({ t: 'spring', x: s.x + 0.5, y: s.y + 0.5 }); } }
    for (const s of S.springs) if (s.cd > 0) s.cd -= dt;
    // 妖物
    for (const m of S.mons) monUpdate(m, dt);
    // 碰到了：小的一口吞，别的进战斗
    if (P.inv <= 0) {
      const pr = pSize() * 0.36;
      for (const m of S.mons) {
        if (m.hp <= 0) continue;
        if (dist(m, P) > pr + mSize(m) * 0.34) continue;
        if (gulpable(m)) { devour(m, 'gulp'); continue; }
        startBattle(m); break;
      }
    }
    // 回血：不打架三秒后每秒 1.5%，站着不动翻倍
    if (!S.B) {
      const mx = pstat().hp; let h = 0;
      if (S.time - P.lastFight > 3) h += mx * 0.015 * (P.still > 0.6 ? 2 : 1);
      const z = skLv('zaisheng'); if (z) h += mx * 0.01 * potOf(z);
      if (h > 0 && P.hp < mx) P.hp = Math.min(mx, P.hp + h * dt);
    }
    // 补妖物、补灵果、换掉太小的
    S.tm.spawn += dt; if (S.tm.spawn > 1.1) { S.tm.spawn = 0; if (S.mons.length < popTarget()) spawn(false); }
    S.tm.item += dt; if (S.tm.item > 6) { S.tm.item = 0; if (S.items.length < itemTarget()) spawnItem(false); }
    S.tm.cull += dt; if (S.tm.cull > 3) { S.tm.cull = 0; for (const m of S.mons) if (!m.boss && m.s <= P.lv - 9 && !visible(m.x, m.y) && R() < 0.3) m.hp = 0; S.mons = S.mons.filter(m => m.hp > 0); }
    S.tm.seen += dt; if (S.tm.seen > 0.2) { S.tm.seen = 0; updateSeen(); }
    if (!S.ready && S.stage < 5 && P.lv >= st().lv[1]) { S.ready = true; ev({ t: 'ready' }); }
    return EV;
  }
  function eatItem(i) {
    const P = S.P, it = S.items[i]; S.items.splice(i, 1);
    P.hp = Math.min(pstat().hp, P.hp + pstat().hp * 0.12); P.ling[it.el] += 1;
    ev({ t: 'item', x: it.x, y: it.y, el: it.el });
    gainExp(Math.round(expOf(P.lv - 3) * 0.6));
  }
  // ---------- 妖物在地图上 ----------
  function isHostile(m) {
    const P = S.P, r = relOf(m);
    if (m.boss) return dist(m, P) <= 2.2 && Math.hypot(P.x - m.home.x, P.y - m.home.y) <= 5;
    if (m.bored > 0) return false;
    if (m.beh === 'hunt') return r >= -1;
    return false;
  }
  function monUpdate(m, dt) {
    const P = S.P, d = dist(m, P);
    if (m.bored > 0) m.bored -= dt;
    if (d > 20 && !m.boss) return;
    const base = pSpeed();
    let tx = null, ty = null, spd = 0;
    const sees = d <= (m.boss ? 3 : relOf(m) >= 3 ? 4 : 5) * (viewCols() / 8);
    if (P.inv <= 0 && sees && isHostile(m)) {
      if (m.boss && Math.hypot(m.x - m.home.x, m.y - m.home.y) > 4.5) { tx = m.home.x; ty = m.home.y; spd = 0.5; }
      else {
        m.chase += dt;
        if (!m.boss && m.chase > 6) { m.chase = 0; m.bored = 8; }
        tx = P.x; ty = P.y; spd = m.boss ? 0.45 : { 0.5: 0.55, 1: 0.78, 1.5: 0.9 }[m.spd] || 0.78;
      }
    } else {
      m.chase = 0;
      const r = relOf(m);
      if (sees && !m.boss && r <= -2 && (m.beh === 'timid' || (m.beh === 'wander' && d < 2.2))) {
        const k = Math.max(0.1, d); tx = m.x + (m.x - P.x) / k * 2; ty = m.y + (m.y - P.y) / k * 2; spd = { 0.5: 0.45, 1: 0.68, 1.5: 0.82 }[m.spd] || 0.68;
      } else {
        m.ai.t -= dt;
        if (m.ai.t <= 0) {
          m.ai.t = 1.5 + R() * 3;
          const hx = m.boss ? m.home.x : m.x, hy = m.boss ? m.home.y : m.y, rr = m.boss ? 2 : 3;
          for (let k = 0; k < 6; k++) {
            const x = hx + (R() - 0.5) * 2 * rr, y = hy + (R() - 0.5) * 2 * rr;
            if (!mCanWalk(m, tileAt(x, y))) continue;
            if (!m.boss && zoneAt(x, y) !== zoneAt(m.x, m.y) && R() < 0.8) continue;
            m.ai.tx = x; m.ai.ty = y; break;
          }
          if (R() < 0.3) { m.ai.tx = m.x; m.ai.ty = m.y; }
        }
        tx = m.ai.tx; ty = m.ai.ty; spd = 0.22;
      }
    }
    if (tx == null) return;
    const dx = tx - m.x, dy = ty - m.y, dd = Math.hypot(dx, dy); if (dd < 0.08) return;
    const v = base * spd * dt, ok = t => mCanWalk(m, t);
    let [ux, uy] = spd > 0.4 && dd > 1.5 ? dirTo(m, tx, ty, ok) : [dx / dd, dy / dd];
    const mv = moveBy(m, ux * Math.min(v, dd), uy * Math.min(v, dd), ok);
    if (!mv) m.ai.t = 0;
    if (Math.abs(ux) > 0.2) m.face = ux > 0 ? 1 : -1;
  }

  // ---------- 吞 ----------
  function devour(m, how) {
    const P = S.P, r = relOf(m), sp = spOf(m);
    m.hp = 0; S.mons = S.mons.filter(q => q !== m);
    let g = expOf(m.s);
    if (r < -4) g *= Math.pow(0.7, (-r - 4) / 2);
    if (r > 0) g *= 1 + 0.12 * r;
    if (m.boss === 1) g *= 6; if (m.boss === 2) g *= 4;
    if (how === 'tun') g *= 1.3;
    const lw = skLv('lingwei'); if (lw) g *= 1 + 0.2 * potOf(lw);
    const ling = 1 + (r >= 0 ? 1 : 0) + (sp.named ? 3 : 0) + (m.boss === 1 ? 8 : 0) + (m.boss === 2 ? 10 : 0) + (how === 'tun' ? 1 : 0);
    P.ling[m.el] += ling;
    const ms = mstat(m), mx = pstat().hp;
    const heal = (how === 'gulp' ? ms.hp * 0.3 : how === 'tun' ? ms.hp * 0.25 + mx * 0.05 : ms.hp * 0.12 + mx * 0.02) * (lw ? 1.5 : 1);
    P.hp = Math.min(mx, P.hp + heal);
    S.stats.kills++; if (how === 'gulp') S.stats.gulps++; if (how === 'tun') S.stats.tuns++;
    const key = m.boss === 2 ? m.sp : m.boss === 1 ? BOSSES[m.bst].id : m.sp;
    S.stats.eaten[key] = (S.stats.eaten[key] || 0) + 1;
    ev({ t: 'eat', id: m.id, x: m.x, y: m.y, how, name: mname(m), el: m.el, ling, s: m.s, boss: m.boss, key });
    // 学招：每吞一只，它那一招多一份熟练（吞字收尾算两份）
    if (m.boss === 2) { learn(FORMS[m.sp].skill, 4, mname(m)); }
    else if (sp.sk) learn(sp.sk, how === 'tun' ? 2 : 1, mname(m));
    gainExp(Math.round(g));
    if (m.boss === 1) { S.bossDone = true; S.stats.bosses++; offerSkills(3, m); }
    if (m.boss === 2) {
      S.stats.great.push(m.sp); S.greatLeft = S.greatLeft.filter(f => f !== m.sp);
      for (const q of S.mons) if (q.boss === 2) { const ratio = q.hp / mstat(q).hp; q.s += GREAT_UP; q.hp = Math.round(mstat(q).hp * ratio); }
      if (!S.greatLeft.length) { S.won = true; ev({ t: 'won' }); }
    }
  }
  function learn(id, n, from) {
    const P = S.P; if (!id || !SKILLS[id]) return;
    const before = bookLv(id); P.book[id] = (P.book[id] || 0) + n; const after = bookLv(id);
    if (!before) {
      const auto = P.sk.length < SKILL_SLOTS && P.inn !== id;
      if (auto) P.sk.push(id);
      ev({ t: 'learn', id, from, equip: auto });
    } else if (after > before) ev({ t: 'sklv', id, lv: after });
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
  // 霸主：挑一样招（没学过的学会、学过的长一重）
  function offerSkills(n, m) {
    const pool = SKILL_POOL.filter(id => bookLv(id) < 3), list = [];
    while (list.length < n && pool.length) list.push(pool.splice(Math.floor(R() * pool.length), 1)[0]);
    if (list.length) { S.offer = { list, from: mname(m) }; ev({ t: 'offer' }); }
  }
  function takeOffer(pick) {
    const o = S.offer; S.offer = null; if (!o || pick < 0) return;
    const id = o.list[pick], c = S.P.book[id] || 0;
    const add = c >= SK_STEP[2] ? SK_STEP[3] - c : c >= SK_STEP[1] ? SK_STEP[2] - c : 1;
    learn(id, add, o.from);
  }
  // 换招：上阵四个位子
  function equip(id, slot) {
    const P = S.P; if (!bookLv(id) || id === P.inn) return false;
    const at = P.sk.indexOf(id);
    if (slot == null) { if (at >= 0) P.sk.splice(at, 1); else if (P.sk.length < SKILL_SLOTS) P.sk.push(id); else return false; return true; }
    if (at >= 0) P.sk.splice(at, 1);
    if (slot >= P.sk.length) P.sk.push(id); else P.sk[slot] = id;
    P.sk = P.sk.slice(0, SKILL_SLOTS);
    return true;
  }

  // ================= 战斗 =================
  // 上下对阵：你在下面，对面一到三只在上面。时间是实的（秒），dt 一步一步推。
  function startBattle(m) {
    const P = S.P, foes = [m];
    if (!m.boss) for (const q of S.mons) {
      if (foes.length >= (S.stage === 1 ? 2 : BAT.maxFoes)) break;
      if (q === m || q.boss || q.hp <= 0 || gulpable(q)) continue;
      if ((q.sp === m.sp && dist(q, m) < 3) || (isHostile(q) && dist(q, P) < 2.2)) foes.push(q);
    }
    S.B = { t: 0, foes: foes.map(mkFoe), pt: 0.5, target: m.id, tun: null, tunT: 0, end: null, st: {}, auto: !!S.autoSk, cast: 0 };
    S.stats.battles++;
    P.path = null; P.chase = 0; P.lastFight = S.time;
    ev({ t: 'battle', ids: foes.map(f => f.id) });
  }
  function mkFoe(m) {
    const ms = mstat(m), sp = spOf(m);
    const act = m.boss === 2 ? m.sp : m.boss === 1 ? 'boss' : (sp.sk && SKILLS[sp.sk].t === 'act' ? sp.sk : null);
    const pas = !m.boss && sp.sk && SKILLS[sp.sk].t === 'pas' ? sp.sk : null;
    return { id: m.id, m, hp: Math.min(m.hp, ms.hp), mhp: ms.hp, atk: ms.atk, def: ms.def * (pas === 'yingke' ? 1.3 : 1), el: m.el, name: mname(m), s: m.s, boss: m.boss,
      iv: BAT.foeIv[m.spd] || 1.6, t: 0.8 + R() * 0.8, act, pas, cd: 2 + R() * 3, ch: null, st: {}, dead: 0 };
  }
  const alive = () => S.B.foes.filter(f => !f.dead);
  const fK = () => BAT.fK[S.stage - 1];   // 对面咬人的力道：草泽轻一点
  function targetFoe() { const B = S.B; let f = B.foes.find(q => q.id === B.target && !q.dead); if (!f) { f = alive()[0]; if (f) B.target = f.id; } return f; }
  function bhit(f, mul, info) {   // 你打它
    const P = S.P, ps = pstat(), B = S.B; info = info || {};
    let a = ps.atk * BAT.K * mul * (B.st.buff > 0 ? 1.25 : 1);
    if (f.st.armor > 0) a *= 1.4;
    const r = dmgCalc(a, f.def, info.el === undefined ? form().el : info.el, f.el);
    f.hp -= r.d; ev({ t: 'bhit', id: f.id, d: r.d, crit: r.crit, ke: r.ke, by: info.by || 'bite' });
    const xx = skLv('xixue'); if (xx && !info.dot) P.hp = Math.min(ps.hp, P.hp + r.d * 0.2 * potOf(xx));
    if (!info.dot) S.P.rage = Math.min(100, S.P.rage + (info.by === 'bite' ? 6 : 3));
    if (f.hp <= 0) foeDown(f);
    return r.d;
  }
  function foeDown(f) {
    if (f.dead) return;
    if (f.boss === 2 && f.m.sp === 'xingtian' && !f.m.revived) { f.m.revived = 1; f.hp = Math.round(f.mhp * 0.3); f.ch = null; ev({ t: 'bmsg', s: '刑天倒下了——又站了起来！以乳为目，以脐为口。' }); return; }
    f.dead = 1; f.m.hp = 0;
    devour(f.m, 'kill');
  }
  function cut(f) { if (f.ch) { f.ch = null; f.t = f.iv; ev({ t: 'cut', id: f.id }); } }
  function phurt(d, f, info) {   // 你挨打
    const P = S.P, B = S.B; info = info || {};
    if (B.st.dodge > 0 || B.st.dig > 0) { ev({ t: 'miss', id: f && f.id }); return 0; }
    if (B.st.half > 0) d = Math.round(d * 0.5);
    P.hp -= d; P.lastFight = S.time;
    ev({ t: 'phit', id: f && f.id, d, crit: info.crit, dot: info.dot });
    if (!info.dot) P.rage = Math.min(100, P.rage + 4);
    const jc = skLv('jianci'); if (jc && f && !info.dot && !f.dead) { f.hp -= Math.round(d * 0.2 * potOf(jc)); ev({ t: 'bhit', id: f.id, d: Math.round(d * 0.2 * potOf(jc)), by: 'thorn' }); if (f.hp <= 0) foeDown(f); }
    if (P.hp <= 0) pDown(f);
    return d;
  }
  function pDown(f) {
    const P = S.P, B = S.B;
    if (skLv('ganqi') && !B.revived) { B.revived = 1; P.hp = Math.round(pstat().hp * 0.3); ev({ t: 'bmsg', s: '你倒下了——又站了起来。没有头，照样打。' }); return; }
    if (B.end) return;
    B.end = 'dead'; S.dead = { by: f ? f.name : '毒', t: S.time }; ev({ t: 'dead' });
  }
  function foeBite(f) {
    const P = S.P, ps = pstat();
    const r = dmgCalc(f.atk * BAT.K * fK(), ps.def, f.el, form().el);
    ev({ t: 'fbite', id: f.id });
    const d = phurt(r.d, f, { crit: r.crit });
    if (d && f.pas === 'duya' && R() < 0.5) S.B.st.poison = { n: 3, d: Math.max(1, Math.round(f.atk * BAT.K * 0.25)) };
    if (d && f.pas === 'xixue') f.hp = Math.min(f.mhp, f.hp + d * 0.2);
    if (d && f.m.sp === 'xiangliu' && R() < 0.4) S.B.st.poison = { n: 3, d: Math.max(1, Math.round(f.atk * BAT.K * 0.3)) };
  }
  // 对面放招（蓄力完了那一下）
  function foeRelease(f) {
    const P = S.P, B = S.B, k = f.ch.k, ps = pstat(); f.ch = null;
    const hit = mul => { const r = dmgCalc(f.atk * BAT.K * fK() * mul, ps.def, f.el, form().el); return phurt(r.d, f, { crit: r.crit }); };
    ev({ t: 'fcast', id: f.id, k, n: (FOE_ULT[k] || SKILLS[k] || {}).n });
    switch (k) {
      case 'boss': hit(1.8); break;
      case 'xingtian': hit(0.9); hit(0.9); hit(0.9); break;
      case 'kui': hit(1.2); if (!(B.st.dodge > 0)) B.st.stun = 1.5; break;
      case 'xiangliu': hit(1.0); B.st.poison = { n: 5, d: Math.max(1, Math.round(f.atk * BAT.K * 0.35)) }; break;
      case 'dijiang': if (!(B.st.dodge > 0)) { B.st.stun = 2; ev({ t: 'bmsg', s: '帝江扇动四翼——你脑子里一团浑沌。' }); } break;
      case 'taotie': if (!(B.st.dodge > 0) && P.hp < ps.hp * 0.35) { ev({ t: 'bmsg', s: '饕餮张开大口——' }); P.hp = 0; pDown(f); } else hit(2.0); break;
      case 'tusi': if (!(B.st.dodge > 0)) { B.st.slow = 3; ev({ t: 'bmsg', s: f.name + '吐丝缠住了你。' }); } break;
      case 'hou': if (!(B.st.dodge > 0)) B.st.stun = 1; break;
      case 'yin': f.st.dodge = 3; break;
      case 'tuhuo': hit(1.4); B.st.burn = { n: 3, d: Math.max(1, Math.round(f.atk * BAT.K * 0.3)) }; break;
      case 'sihe': hit(1.2); B.st.burn = { n: 4, d: Math.max(1, Math.round(f.atk * BAT.K * 0.2)) }; break;
      case 'chong': hit(1.3); if (!(B.st.dodge > 0) && R() < 0.5) B.st.stun = 1; break;
      case 'bingxi': hit(1.0); B.st.slow = 3; break;
      case 'chiji': hit(0.7); hit(0.7); hit(0.7); break;
      case 'zuandi': f.st.dodge = 2; hit(1.6); break;
      default: hit(1.4);
    }
  }
  // 你放招
  function cast(id) {
    const B = S.B, P = S.P, d = SKILLS[id]; if (!d || d.t !== 'act' || B.end) return false;
    const lv = skLv(id); if (!lv) return false;
    const cd = B.cd || (B.cd = {}); if ((cd[id] || 0) > 0 || B.st.stun > 0) return false;
    const f = targetFoe(); if (!f) return false;
    const po = potOf(lv), ps = pstat();
    ev({ t: 'cast', id, tid: f.id });
    const all = () => alive();
    switch (id) {
      case 'tuhuo': bhit(f, 1.6 * po, { by: 'skill', el: '火' }); if (!f.dead) f.st.burn = { n: 3, d: Math.max(1, Math.round(ps.atk * BAT.K * 0.3 * po)) }; break;
      case 'shuijian': bhit(f, 1.3 * po, { by: 'skill', el: '水' }); cut(f); break;
      case 'tusi': bhit(f, 0.4 * po, { by: 'skill', el: '金' }); f.st.bind = (f.boss ? 1.5 : 3); cut(f); break;
      case 'pu': bhit(f, 2.0 * po, { by: 'skill', el: '金' }); break;
      case 'chong': bhit(f, 1.4 * po, { by: 'skill', el: '土' }); if (!f.dead) { f.st.stun = f.boss ? 0.75 : 1.5; cut(f); } break;
      case 'hou': for (const q of all()) { q.st.stun = Math.max(q.st.stun || 0, q.boss ? 0.5 : 1); cut(q); } B.st.buff = 4; break;
      case 'yin': B.st.dodge = 3; break;
      case 'sihe': bhit(f, 1.2 * po, { by: 'skill', el: '火' }); if (!f.dead) f.st.bleed = { n: 4, d: Math.max(1, Math.round(ps.atk * BAT.K * 0.25 * po)) }; break;
      case 'qunyao': for (const q of all()) bhit(q, 1.0 * po, { by: 'skill', el: '土' }); break;
      case 'bingxi': bhit(f, 1.1 * po, { by: 'skill', el: '水' }); for (const q of all()) q.st.slow = 4; break;
      case 'leiming': for (const q of all()) { bhit(q, 1.0 * po, { by: 'skill', el: '木' }); if (!q.dead && R() < 0.5) { q.st.stun = 1; cut(q); } } break;
      case 'chiji': for (let i = 0; i < 3; i++) { const t = targetFoe(); if (t) bhit(t, 0.7 * po, { by: 'skill', el: '火' }); } break;
      case 'zuandi': B.st.dig = 2; B.digMul = 1.8 * po; break;
    }
    cd[id] = Math.max(2, d.cd - 0.5 * (lv - 1));
    B.cast++;
    return true;
  }
  function ultKey() { const f = form(); if (f.st === 5) return S.P.form; return f.el || 'none'; }
  function ult() {
    const B = S.B, P = S.P; if (B.end || P.rage < 100 || B.st.stun > 0) return false;
    P.rage = 0; const k = ultKey(), ps = pstat();
    ev({ t: 'ult', k, n: ULTS[k].n });
    const all = alive(), f = targetFoe();
    const burn = (q, m, n) => { q.st.burn = { n, d: Math.max(1, Math.round(ps.atk * BAT.K * m)) }; };
    switch (k) {
      case 'none': for (let i = 0; i < 5; i++) { const t = targetFoe(); if (t) bhit(t, 0.8, { by: 'ult' }); } break;
      case '金': for (let i = 0; i < 3; i++) { const t = targetFoe(); if (t) bhit(t, 1.3, { by: 'ult' }); } { const t = targetFoe(); if (t) t.st.armor = 5; } break;
      case '木': for (const q of all) { q.st.bind = 3; q.st.poison = { n: 4, d: Math.max(1, Math.round(ps.atk * BAT.K * 0.25)) }; cut(q); } break;
      case '水': for (const q of all) { bhit(q, 1.6, { by: 'ult' }); cut(q); } break;
      case '火': for (const q of all) { bhit(q, 1.4, { by: 'ult' }); if (!q.dead) burn(q, 0.35, 4); } break;
      case '土': for (const q of all) { bhit(q, 1.2, { by: 'ult' }); if (!q.dead) { q.st.stun = q.boss ? 1 : 2; cut(q); } } break;
      case 'xingtian': for (let i = 0; i < 6; i++) { const t = targetFoe(); if (t) bhit(t, 0.9, { by: 'ult' }); } B.st.half = 3; break;
      case 'kui': for (const q of all) { bhit(q, 1.5, { by: 'ult' }); if (!q.dead) { q.st.stun = q.boss ? 1 : 2; cut(q); } } break;
      case 'xiangliu': for (let i = 0; i < 9; i++) { const t = all.filter(q => !q.dead)[i % Math.max(1, all.filter(q => !q.dead).length)]; if (t) { bhit(t, 0.45, { by: 'ult' }); if (!t.dead) t.st.poison = { n: 4, d: Math.max(1, Math.round(ps.atk * BAT.K * 0.3)) }; } } break;
      case 'dijiang': for (const q of all) { q.st.conf = q.boss ? 2 : 4; cut(q); } break;
      case 'taotie': for (const q of all) { if (q.hp <= q.mhp * (q.boss === 2 ? 0.25 : 0.5)) { q.dead = 1; devour(q.m, 'tun'); } else bhit(q, 1.0, { by: 'ult' }); } break;
    }
    void f;
    return true;
  }
  function tun() {
    const B = S.B; if (!B || B.end || !B.tun) return false;
    const f = B.foes.find(q => q.id === B.tun && !q.dead); if (!f) return false;
    f.dead = 1; B.tun = null;
    devour(f.m, 'tun');
    return true;
  }
  function flee() {
    const B = S.B, P = S.P; if (!B || B.end) return false;
    const al = alive(), mx = Math.max(...al.map(f => f.s));
    const ch = clamp(0.55 + 0.05 * (P.lv - mx) - (al.some(f => f.boss) ? 0.2 : 0), 0.15, 0.9);
    if (R() < ch) { B.end = 'flee'; ev({ t: 'fled' }); return true; }
    ev({ t: 'bmsg', s: '没逃掉！' });
    for (const f of al) if (!f.st.stun) foeBite(f);
    return false;
  }
  // 自动出招：有招就放；对面蓄力时先用能打断的；残血亮「吞」字半秒后自己吞。凶性大招不自动放
  function autoAct() {
    const B = S.B, P = S.P; if (B.st.stun > 0) return;
    if (B.tun && B.tunT > 0.5) { tun(); return; }
    const cd = B.cd || {}, ready = id => skLv(id) && SKILLS[id].t === 'act' && !((cd[id] || 0) > 0);
    const acts = [P.inn, ...P.sk].filter(id => id && ready(id));
    if (!acts.length) return;
    const charging = alive().find(f => f.ch);
    if (charging) { const c = acts.find(id => SKILLS[id].ctl); if (c) { B.target = charging.id; cast(c); return; } }
    const hpF = P.hp / pstat().hp;
    if (hpF < 0.45) { const d = acts.find(id => id === 'yin' || id === 'zuandi'); if (d) { cast(d); return; } }
    const aoe = alive().length > 1 ? acts.find(id => ['qunyao', 'leiming', 'bingxi', 'hou'].includes(id)) : null;
    const pick = aoe || acts.find(id => !['yin', 'hou'].includes(id));
    if (pick) cast(pick);
  }
  // 推一步：dt 秒；cmd：{k:'skill',id} {k:'tun'} {k:'ult'} {k:'flee'} {k:'target',id}
  function battleTick(dt, cmd) {
    EV = [];
    const B = S.B; if (!B || B.end) return EV;
    dt = Math.min(dt, 0.1); B.t += dt; S.stats.btime += dt;
    const P = S.P, ps = pstat();
    if (cmd) {
      if (cmd.k === 'skill') cast(cmd.id);
      else if (cmd.k === 'tun') tun();
      else if (cmd.k === 'ult') ult();
      else if (cmd.k === 'flee') flee();
      else if (cmd.k === 'target' && B.foes.find(f => f.id === cmd.id && !f.dead)) B.target = cmd.id;
      else if (cmd.k === 'auto') B.auto = !B.auto;
    }
    if (B.end) return EV;
    // 你身上的状态
    for (const k of ['stun', 'slow', 'dodge', 'buff', 'half']) if (B.st[k] > 0) B.st[k] -= dt;
    if (B.st.dig > 0) { B.st.dig -= dt; if (B.st.dig <= 0) { const t = targetFoe(); if (t) bhit(t, B.digMul || 1.8, { by: 'skill', el: '土' }); } }
    for (const k of ['burn', 'poison']) { const s = B.st[k]; if (!s) continue; s.acc = (s.acc || 0) + dt; if (s.acc >= 1) { s.acc -= 1; s.n--; phurt(s.d, null, { dot: 1 }); if (s.n <= 0) delete B.st[k]; if (B.end) return EV; } }
    const z = skLv('zaisheng'); if (z) P.hp = Math.min(ps.hp, P.hp + ps.hp * 0.015 * potOf(z) * dt);
    for (const id in (B.cd || {})) if (B.cd[id] > 0) B.cd[id] -= dt;
    // 你咬
    B.pt -= dt * (B.st.slow > 0 ? 0.6 : 1);
    if (B.pt <= 0 && !(B.st.stun > 0) && !(B.st.dig > 0)) {
      B.pt = BAT.pIv;
      const f = targetFoe();
      if (f) {
        ev({ t: 'pbite', id: f.id });
        if (f.st.dodge > 0) ev({ t: 'miss', id: f.id, foe: 1 });
        else {
          bhit(f, 1, { by: 'bite' });
          const dy = skLv('duya'), js = skLv('jiushou');
          if ((dy || js) && !f.dead) f.st.poison = { n: 3, d: Math.max(1, Math.round(ps.atk * BAT.K * 0.25 * potOf(dy || js))) };
          if (js) for (const q of alive()) if (q !== f) { bhit(q, 0.5 * potOf(js), { by: 'bite' }); if (!q.dead) q.st.poison = { n: 3, d: Math.max(1, Math.round(ps.atk * BAT.K * 0.2)) }; }
        }
      }
    }
    // 对面
    for (const f of B.foes) {
      if (f.dead) continue;
      for (const k of ['burn', 'poison', 'bleed']) { const s = f.st[k]; if (!s) continue; s.acc = (s.acc || 0) + dt; if (s.acc >= 1) { s.acc -= 1; s.n--; f.hp -= s.d; ev({ t: 'bhit', id: f.id, d: s.d, by: k, dot: 1 }); if (s.n <= 0) delete f.st[k]; if (f.hp <= 0) { foeDown(f); break; } } }
      if (f.dead) continue;
      for (const k of ['stun', 'bind', 'slow', 'dodge', 'armor', 'conf']) if (f.st[k] > 0) f.st[k] -= dt;
      if (f.pas === 'zaisheng') f.hp = Math.min(f.mhp, f.hp + f.mhp * 0.01 * dt);
      if (f.st.stun > 0) continue;
      if (f.ch) { f.ch.t -= dt; if (f.ch.t <= 0) foeRelease(f); if (B.end) return EV; continue; }
      f.cd -= dt;
      f.t -= dt * (f.st.slow > 0 ? 0.6 : 1) * (f.st.bind > 0 ? 0.5 : 1);
      if (f.t > 0) continue;
      f.t = f.iv;
      if (f.st.conf > 0) {   // 浑沌：咬自己人
        const o = alive().filter(q => q !== f); if (o.length) { const q = PICK(o); q.hp -= Math.round(f.atk * BAT.K * 0.8); ev({ t: 'bhit', id: q.id, d: Math.round(f.atk * BAT.K * 0.8), by: 'conf' }); if (q.hp <= 0) foeDown(q); }
        continue;
      }
      if (f.act && f.cd <= 0 && R() < (f.boss ? 0.8 : 0.55)) {
        const ct = f.act === 'boss' || FOE_ULT[f.act] ? (FOE_ULT[f.act] || FOE_ULT.boss).t : BAT.charge;
        f.ch = { k: f.act, t: ct, T: ct }; f.cd = f.boss ? 6 + R() * 3 : 7 + R() * 4;
        ev({ t: 'charge', id: f.id, n: (FOE_ULT[f.act] || SKILLS[f.act]).n });
        continue;
      }
      foeBite(f);
      if (B.end) return EV;
    }
    // 残血的亮「吞」字
    if (!B.end) {
      const th = f => BAT.tunAt[f.boss || 0];
      const c = alive().filter(f => f.hp <= f.mhp * th(f)).sort((a, b) => a.hp / a.mhp - b.hp / b.mhp)[0];
      if (c) { if (B.tun !== c.id) { B.tun = c.id; B.tunT = 0; ev({ t: 'tunon', id: c.id }); } else B.tunT += dt; }
      else B.tun = null;
      if (B.auto) autoAct();
    }
    if (!B.end && !alive().length) { B.end = 'win'; ev({ t: 'win' }); }
    return EV;
  }
  // 打完回地图
  function leaveBattle() {
    const B = S.B, P = S.P; if (!B) return;
    for (const f of B.foes) if (!f.dead) { f.m.hp = Math.max(1, Math.round(f.hp)); f.m.bored = 6; f.m.chase = 0; const k = Math.max(0.1, dist(f.m, P)); f.m.x += (f.m.x - P.x) / k * 0.6; f.m.y += (f.m.y - P.y) / k * 0.6; if (!mCanWalk(f.m, tileAt(f.m.x, f.m.y))) { f.m.x -= (f.m.x - P.x) / k * 0.6; f.m.y -= (f.m.y - P.y) / k * 0.6; } }
    S.B = null; P.inv = 2.5; P.lastFight = S.time;
    if (!S.ready && S.stage < 5 && P.lv >= st().lv[1]) S.ready = true;
  }

  // ---------- 蜕变 ----------
  function evoOptions() {
    const P = S.P, next = S.stage + 1; if (next > 5) return [];
    const order = EL.slice().sort((a, b) => P.ling[b] - P.ling[a] || EL.indexOf(a) - EL.indexOf(b));
    const opts = [FORM_BY[next][order[0]], FORM_BY[next][order[1]]];
    if (next === 5 && !opts.includes('taotie')) { const v = EL.map(e => P.ling[e]), mx = Math.max(...v), mn = Math.min(...v); if (mx > 0 && mn >= mx * 0.5) opts.push('taotie'); }
    return opts;
  }
  function evolve(fid) {
    const P = S.P; if (!S.ready || !evoOptions().includes(fid)) return false;
    S.stats.stTime.push(S.time - (S.stageStart || 0));
    P.form = fid; S.stats.route.push(fid);
    const inn = FORMS[fid].skill;
    // 原来天生的那招不丢：进招谱
    if (P.inn && P.inn !== inn) { P.book[P.inn] = Math.max(P.book[P.inn] || 0, 1); if (P.sk.length < SKILL_SLOTS && !P.sk.includes(P.inn)) P.sk.push(P.inn); }
    P.inn = inn; P.book[inn] = Math.max((P.book[inn] || 0) + 1, 1);
    P.sk = P.sk.filter(id => id !== inn);
    for (const e of EL) P.ling[e] = Math.floor(P.ling[e] * 0.25);
    enterStage(S.stage + 1);
    P.hp = pstat().hp; P.inv = 2;
    return true;
  }
  const leaning = () => { const o = evoOptions(); return o.length ? o[0] : null; };

  // ---------- 死了：蜕一层皮回巢，体型掉一级 ----------
  function revive() {
    if (!S || !S.dead) return false;
    const P = S.P, lo = st().lv[0];
    S.stats.deaths++;
    if (S.B) { for (const f of S.B.foes) if (!f.dead) { f.m.hp = Math.max(1, Math.round(f.hp)); f.m.bored = 8; } S.B = null; }
    if (P.lv > lo) P.lv--;
    P.exp = 0; P.rage = 0;
    for (const m of S.mons) { m.chase = 0; }
    placeAtNest();
    S.mons = S.mons.filter(m => m.boss || dist(m, P) > 5);
    P.hp = pstat().hp; P.inv = 4; P.lastFight = -99;
    S.dead = null; S.ready = S.stage < 5 && P.lv >= st().lv[1];
    updateSeen();
    return true;
  }

  // ---------- 存档 ----------
  function dump() { return JSON.stringify(S); }
  function load(str) {
    try {
      const o = typeof str === 'string' ? JSON.parse(str) : str; if (!o || o.v !== 2) return false;
      S = o; if (S.B) { for (const f of S.B.foes) { const m = S.mons.find(q => q.id === f.id); if (m && !f.dead) m.hp = Math.max(1, Math.round(f.hp)); } S.B = null; S.P.inv = 2; }
      return true;
    } catch (e) { return false; }
  }

  return {
    get S() { return S; }, set S(v) { S = v; },
    newRun, update, battleTick, leaveBattle, evolve, evoOptions, leaning, takeOffer, equip, revive, dump, load,
    pstat, mstat, mname, spOf, relOf, gulpable, isHostile, zoneAt, tile, tileAt, idx, visible, expOf, needOf, skLv, bookLv, potOf, form, st,
    pSize, mSize, viewCols, pSpeed, sight, dirTo, pCanWalk, ultKey, alive: () => S.B ? alive() : [],
    T_FLOOR, T_WALL, T_WATER, T_SPRING, T_NEST, popTarget,
  };
})();
if (typeof module !== 'undefined') module.exports = GAME;
