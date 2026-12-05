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
  const T_FLOOR = 0, T_WALL = 1, T_WATER = 2, T_SPRING = 3, T_NEST = 4, T_DEEP = 5, T_FLOOD = 6, T_DRY = 7;   // DEEP：五蜕四周的大海，不会水的过不去；FLOOD：大水漫上来的地；DRY：大旱干了的池底
  const isWet = t => t === T_WATER || t === T_FLOOD || t === 10;   // 10 = 河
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
  // ---------- 第七版：五蜕五种场景 ----------
  // 新地形：芦苇、林子（藏身）、河（有水流）、冰（滑）、赤水（烫）、流沙／烂泥（慢）、断崖（只能往下跳）
  const T_REED = 8, T_WOOD = 9, T_RIVER = 10, T_ICE = 11, T_LAVA = 12, T_SAND = 13, T_CLIFF = 14;
  const isLandT = t => t === T_FLOOR || t === T_REED || t === T_WOOD || t === T_SAND || t === T_ICE;
  const isCover = t => t === T_REED || t === T_WOOD;
  // 一张粗格子的随机数，插值成一片一片的（林子、冰原用）
  function noiseField(n, cell) {
    const g = Math.ceil(n / cell) + 2, v = []; for (let i = 0; i < g * g; i++) v.push(R());
    const sm = t => t * t * (3 - 2 * t);
    return (x, y) => { const fx = x / cell, fy = y / cell, xi = Math.floor(fx), yi = Math.floor(fy), tx = sm(fx - xi), ty = sm(fy - yi), a = v[yi * g + xi], b = v[yi * g + xi + 1], c2 = v[(yi + 1) * g + xi], d = v[(yi + 1) * g + xi + 1]; return a + (b - a) * tx + (c2 - a) * ty + (a - b - c2 + d) * tx * ty; };
  }
  const DIRI = (dx, dy) => { let bi = 0, bd = -9; const k = Math.hypot(dx, dy) || 1; DIR8.forEach(([ax, ay], i) => { const d = (ax * dx + ay * dy) / (k * Math.hypot(ax, ay)); if (d > bd) { bd = d; bi = i; } }); return bi + 1; };
  function genMap() {
    const n = st().n, N = n * n, c = Math.floor(n / 2), K = S.stage;
    S.n = n; S.tiles = new Array(N).fill(K === 5 ? T_DEEP : T_FLOOR); S.deco = new Array(N).fill(0); S.seen = new Array(N).fill(0); S.flow = new Array(N).fill(0);
    const set = (x, y, t) => { if (inb(x, y)) S.tiles[idx(x, y)] = t; };
    const on = (x, y, ok) => inb(x, y) && ok(S.tiles[idx(x, y)]);
    const blob = (px, py, rad, t, ok) => { for (let y = Math.floor(py - rad - 1); y <= py + rad + 1; y++) for (let x = Math.floor(px - rad - 1); x <= px + rad + 1; x++) { const d = Math.hypot(x - px, y - py) + (R() - 0.5) * 0.7; if (d <= rad && (!ok || on(x, y, ok))) set(x, y, t); } };
    const line = (x0, y0, x1, y1, w, t, ok) => { const L = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2)); for (let i = 0; i <= L; i++) { const x = x0 + (x1 - x0) * i / L, y = y0 + (y1 - y0) * i / L; for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) { const tx = Math.round(x - (w - 1) / 2 + dx), ty = Math.round(y - (w - 1) / 2 + dy); if (!ok || on(tx, ty, ok)) set(tx, ty, t); } } };
    const far = (x, y, r) => Math.hypot(x - c, y - c) >= r;
    const isF = t => t === T_FLOOR, notWall = t => t !== T_WALL;
    // 边：一圈山（五蜕是海）
    if (K < 5) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (Math.min(x, y, n - 1 - x, n - 1 - y) < 1) set(x, y, T_WALL);
    const rocks = (k, ok) => { for (let i = 0; i < k; i++) { let x = RI(1, n - 2), y = RI(1, n - 2); const len = RI(2, 4); for (let j = 0; j < len; j++) { if (far(x, y, 2.5) && on(x, y, ok || isF)) set(x, y, T_WALL); const d = PICK(DIR4); x = clamp(x + d[0], 1, n - 2); y = clamp(y + d[1], 1, n - 2); } } };
    // 河：从 (x0,y0) 一路往 (dir) 走，蜿蜒，宽 w，每一格记下水往哪流
    const river = (x0, y0, dx0, dy0, len, w, stopAt) => {
      let x = x0, y = y0; const pts = [];
      for (let i = 0; i < len; i++) {
        pts.push([x, y]);
        if (stopAt && stopAt(x, y)) break;
        if (dy0) { y += dy0; if (R() < 0.35) x += R() < 0.5 ? -1 : 1; x = clamp(x, 2, n - 3 - w); if (Math.abs(x - c) < 4 && Math.abs(y - c) < 5) x += x < c ? -1 : 1; }
        else { x += dx0; if (R() < 0.35) y += R() < 0.5 ? -1 : 1; y = clamp(y, 2, n - 3); }
        if (!inb(x, y)) break;
      }
      for (let i = 0; i < pts.length; i++) {
        const [px, py] = pts[i], nx = pts[Math.min(pts.length - 1, i + 1)], dr = DIRI(nx[0] - px || dx0 * 0.01, nx[1] - py || dy0 + 0.01);
        for (let k = 0; k < w; k++) { const tx = dy0 ? px + k : px, ty = dy0 ? py : py + k; if (!inb(tx, ty)) continue; if (S.tiles[idx(tx, ty)] !== T_DEEP) { set(tx, ty, T_RIVER); S.flow[idx(tx, ty)] = dr; } }
      }
      return pts;
    };
    const ponds = (k, r0, r1, ok) => { for (let i = 0; i < k; i++) { let px, py, t = 0; do { px = RI(3, n - 4); py = RI(3, n - 4); t++; } while (t < 40 && !far(px, py, 4.5)); blob(px, py, r0 + R() * (r1 - r0), T_WATER, ok || isF); } };
    const nearWater = (x, y, r) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (!inb(x + dx, y + dy)) continue; const t = S.tiles[idx(x + dx, y + dy)]; if ((t === T_WATER || t === T_RIVER) && dx * dx + dy * dy <= r * r + 0.5) return true; } return false; };
    if (K === 1) {   // 草泽：七八个小水塘用水沟连成一片水网，水边一圈芦苇，几块烂泥
      const P = [];
      for (let i = 0; i < 8; i++) { let px, py, t = 0; do { px = RI(3, n - 4); py = RI(3, n - 4); t++; } while (t < 60 && (!far(px, py, 4.5) || P.some(q => Math.hypot(q[0] - px, q[1] - py) < 4.2))); P.push([px, py]); blob(px, py, 0.9 + R() * 0.9, T_WATER, isF); }
      for (let i = 1; i < P.length; i++) { let j = 0, bd = 1e9; for (let k = 0; k < i; k++) { const d = Math.hypot(P[k][0] - P[i][0], P[k][1] - P[i][1]); if (d < bd) { bd = d; j = k; } } const mx = (P[i][0] + P[j][0]) / 2 + (R() - 0.5) * 2, my = (P[i][1] + P[j][1]) / 2 + (R() - 0.5) * 2; if (!far(mx, my, 3.5)) continue; line(P[i][0], P[i][1], mx, my, 1, T_WATER, isF); line(mx, my, P[j][0], P[j][1], 1, T_WATER, isF); }
      for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) if (S.tiles[idx(x, y)] === T_FLOOR && far(x, y, 2.5) && nearWater(x, y, 1) && R() < 0.62) set(x, y, T_REED);
      for (let i = 0; i < 4; i++) { const x = RI(3, n - 4), y = RI(3, n - 4); if (far(x, y, 4)) blob(x, y, 1.4 + R() * 1, T_REED, isF); }
      for (let i = 0; i < 3; i++) { const x = RI(3, n - 4), y = RI(3, n - 4); if (far(x, y, 4)) blob(x, y, 1 + R() * 0.7, T_SAND, isF); }
      rocks(Math.round(N * 0.004));
    } else if (K === 2) {   // 山涧：一条大河北到南，一道山脊横过去（河在那儿是瀑布），三座独木桥，东边几片林子
      const x0 = R() < 0.5 ? RI(4, c - 5) : RI(c + 4, n - 6), main = river(x0, 0, 0, 1, n, 2);
      const side = x0 < c ? 1 : -1, ty0 = RI(Math.round(n * 0.55), Math.round(n * 0.72));
      river(side > 0 ? n - 1 : 0, ty0, -side, 0, n, 1, (x, y) => S.tiles[idx(x, y)] === T_RIVER && Math.abs(x - x0) < 4);
      const yr = Math.round(n * 0.3), gaps = [];
      for (let t = 0; t < 200 && gaps.length < 3; t++) { const g = RI(2, n - 4); if (gaps.every(q => Math.abs(q - g) > 5)) gaps.push(g); }
      const cliffs = []; for (let t = 0; t < 200 && cliffs.length < 2; t++) { const g = RI(2, n - 6); if (gaps.every(q => Math.abs(q - g) > 3) && cliffs.every(q => Math.abs(q - g) > 5)) cliffs.push(g); }
      for (let x = 1; x < n - 1; x++) {
        const t = S.tiles[idx(x, yr)];
        if (t === T_RIVER) { S.deco[idx(x, yr)] = 1; S.deco[idx(x, yr + 1)] = S.tiles[idx(x, yr + 1)] === T_RIVER ? 1 : 0; continue; }   // 瀑布
        if (gaps.some(g => x >= g && x < g + 2)) continue;
        set(x, yr, cliffs.some(g => x >= g && x < g + 4) ? T_CLIFF : T_WALL);
        if (R() < 0.45 && S.tiles[idx(x, yr - 1)] === T_FLOOR) set(x, yr - 1, T_WALL);
      }
      let made = 0;
      for (let y = yr + 3; y < n - 2 && made < 3; y += RI(5, 7)) {
        const row = []; for (let x = 1; x < n - 1; x++) if (S.tiles[idx(x, y)] === T_RIVER) row.push(x);
        if (row.length && row.length <= 3) { for (const x of row) { set(x, y, T_FLOOR); S.deco[idx(x, y)] = 20; } made++; }
      }
      for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) if (S.tiles[idx(x, y)] === T_FLOOR && far(x, y, 2.5) && S.deco[idx(x, y)] !== 20 && nearWater(x, y, 1)) { const r = R(); if (r < 0.1) set(x, y, T_WALL); else if (r < 0.32) set(x, y, T_REED); }
      for (let i = 0; i < 3; i++) { let x, y, t = 0; do { x = RI(3, n - 4); y = RI(3, n - 4); t++; } while (t < 40 && (zoneAt(x, y) !== '木' || !far(x, y, 4))); blob(x, y, 1.8 + R() * 1.1, T_WOOD, isF); }
      ponds(2, 0.9, 1.4); rocks(Math.round(N * 0.004));
    } else if (K === 3) {   // 青山：大片林子、空地、古树；西边北边是山，山坡上几道断崖；一条小溪
      const nf = noiseField(n, 5);
      for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) if (far(x, y, 3.6) && nf(x, y) > 0.56) set(x, y, T_WOOD);
      for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) if (S.tiles[idx(x, y)] === T_WOOD && R() < 0.035) { set(x, y, T_WALL); S.deco[idx(x, y)] = 30; }   // 古树
      for (let i = 0; i < Math.round(N * 0.008); i++) { let x, y, t = 0; do { x = RI(2, n - 3); y = RI(2, n - 3); t++; } while (t < 30 && !(zoneAt(x, y) === '金' || zoneAt(x, y) === '水')); let len = RI(2, 5); while (len-- > 0) { if (far(x, y, 3)) set(x, y, T_WALL); const d = PICK(DIR4); x = clamp(x + d[0], 1, n - 2); y = clamp(y + d[1], 1, n - 2); } }
      for (let i = 0; i < 4; i++) { const x = RI(3, n - 8), y = RI(4, n - 5); if (!far(x, y, 5)) continue; for (let k = 0; k < RI(3, 5); k++) if (S.tiles[idx(x + k, y)] !== T_RIVER) { set(x + k, y, T_CLIFF); if (S.tiles[idx(x + k, y + 1)] === T_WALL) set(x + k, y + 1, T_FLOOR); } }
      const sx = RI(4, n - 6), pts = river(sx, 0, 0, 1, Math.round(n * 0.55), 1);
      const end = pts[pts.length - 1]; blob(end[0], end[1] + 1, 1.5, T_WATER, notWall);
      ponds(2, 0.9, 1.5, t => t === T_FLOOR || t === T_WOOD);
    } else if (K === 4) {   // 群山：几道长山脊（有山口、有断崖），五方五种地貌
      for (let i = 0; i < 4; i++) {
        const horiz = i % 2 === 0; let x = horiz ? RI(2, 6) : RI(4, n - 5), y = horiz ? RI(5, n - 6) : RI(2, 6);
        if (i >= 2) { if (horiz) x = RI(n - 8, n - 4); else y = RI(n - 8, n - 4); }
        const dx = horiz ? (x < c ? 1 : -1) : 0, dy = horiz ? 0 : (y < c ? 1 : -1), len = Math.round(n * (0.45 + R() * 0.2));
        for (let k = 0; k < len; k++) {
          if (inb(x, y) && far(x, y, 4.5) && k % 7 !== 3 && k % 7 !== 4) set(x, y, horiz && k % 9 >= 6 ? T_CLIFF : T_WALL);
          x += dx; y += dy; if (R() < 0.3) { if (horiz) y += R() < 0.5 ? -1 : 1; else x += R() < 0.5 ? -1 : 1; } x = clamp(x, 1, n - 2); y = clamp(y, 1, n - 2);
        }
      }
      rocks(Math.round(N * 0.012));   // 群山：山多
      const nf = noiseField(n, 4), zoneBlob = (el, k, r0, r1, t, ok) => { for (let i = 0; i < k; i++) { let x, y, q = 0; do { x = RI(2, n - 3); y = RI(2, n - 3); q++; } while (q < 50 && (zoneAt(x, y) !== el || !far(x, y, 5))); if (q < 50) blob(x, y, r0 + R() * (r1 - r0), t, ok || isF); } };
      zoneBlob('金', 6, 1.4, 2.6, T_ICE); zoneBlob('金', 3, 0.8, 1.4, T_WALL);
      zoneBlob('火', 3, 0.9, 1.6, T_LAVA); { let x, y, q = 0; do { x = RI(3, n - 4); y = RI(c + 4, n - 4); q++; } while (q < 30 && zoneAt(x, y) !== '火'); line(x - 3, y - 1, x + 4, y + 2, 1, T_LAVA, isF); }
      zoneBlob('水', 4, 1.1, 1.9, T_WATER); for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) { const i = idx(x, y); if (zoneAt(x, y) === '水' && S.tiles[i] === T_WATER) S.deco[i] = 2; if (zoneAt(x, y) === '水' && S.tiles[i] === T_FLOOR && nearWater(x, y, 1) && R() < 0.5) set(x, y, T_REED); }
      for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) if (zoneAt(x, y) === '木' && S.tiles[idx(x, y)] === T_FLOOR && far(x, y, 4) && nf(x, y) > 0.45) set(x, y, T_WOOD);
      for (let i = 0; i < 5; i++) { const a = R() * 6.283, d = 4.5 + R() * 4; blob(c + Math.cos(a) * d, c + Math.sin(a) * d, 1.1 + R() * 0.9, T_SAND, isF); }
    } else {   // 山海：一片海，中间一座大岛，四方各一座，几座小岛；浅滩（能蹚）连着
      const isD = t => t === T_DEEP, isl = [[c, c, 5.2]];
      blob(c, c, 5.2, T_FLOOR, isD);
      for (const el of ['金', '木', '水', '火']) { const [dx, dy] = { 金: [-1, 0], 木: [1, 0], 水: [0, -1], 火: [0, 1] }[el], x = c + dx * n * 0.36, y = c + dy * n * 0.36; blob(x, y, 4.6, T_FLOOR, isD); isl.push([x, y, 4.6]); line(c + dx * 4.5, c + dy * 4.5, x - dx * 3.8, y - dy * 3.8, 2, T_WATER, isD); }
      for (let i = 0; i < 7; i++) { let x, y, q = 0; do { x = RI(4, n - 5); y = RI(4, n - 5); q++; } while (q < 60 && isl.some(([ix, iy, ir]) => Math.hypot(ix - x, iy - y) < ir + 4)); const r = 1.4 + R() * 1.2; blob(x, y, r, T_FLOOR, isD); isl.push([x, y, r]); if (i < 4) { let bj = 0, bd = 1e9; for (let j = 0; j < 5; j++) { const d = Math.hypot(isl[j][0] - x, isl[j][1] - y); if (d < bd) { bd = d; bj = j; } } line(x, y, isl[bj][0], isl[bj][1], 1, T_WATER, isD); } }
      const nf = noiseField(n, 4);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (S.tiles[idx(x, y)] !== T_FLOOR || !far(x, y, 3)) continue; const z = zoneAt(x, y), v = nf(x, y); if (z === '木' && v > 0.45) set(x, y, T_WOOD); else if (z === '金' && v > 0.55) set(x, y, T_ICE); else if (z === '火' && v > 0.7) set(x, y, T_LAVA); else if (z === '水' && v > 0.55) set(x, y, T_REED); else if (z === '土' && v > 0.66) set(x, y, T_SAND); }
      rocks(Math.round(N * 0.003));
    }
    for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) if (S.tiles[idx(x, y)] === T_CLIFF && S.tiles[idx(x, y + 1)] === T_WALL) set(x, y + 1, T_FLOOR);   // 断崖底下得落得了脚
    for (let y = c - 1; y <= c + 1; y++) for (let x = c - 1; x <= c + 1; x++) set(x, y, T_FLOOR);
    if (S.stage > 1) set(c, c, T_NEST);
    S.nest = { x: c, y: c };
    placeMarks();
    const pass = t => t !== T_WALL && t !== T_DEEP && t !== T_CLIFF;
    let reach = flood(c, c, pass);
    if (K < 5) for (let i = 0; i < N; i++) if (isLandT(S.tiles[i]) && !reach[i]) S.tiles[i] = T_WALL;
    for (const mk of S.marks) {   // 名山得走得到：走不到就往中间开一条路
      let x = Math.floor(mk.x), y = Math.floor(mk.y), g = 0;
      while (!reach[idx(x, y)] && g++ < n) { if (S.tiles[idx(x, y)] === T_WALL || S.tiles[idx(x, y)] === T_CLIFF || (K < 5 && S.tiles[idx(x, y)] === T_DEEP)) set(x, y, T_FLOOR); else if (K === 5 && S.tiles[idx(x, y)] === T_DEEP) set(x, y, T_WATER); x += Math.sign(c - x); y += Math.sign(c - y); }
      if (g) reach = flood(c, c, pass);
    }
    S.springs = [];
    for (let k = 0; k < 2; k++) for (let t = 0; t < 300; t++) {
      const x = RI(3, n - 4), y = RI(3, n - 4);
      if (tile(x, y) === T_FLOOR && reach[idx(x, y)] && Math.hypot(x - c, y - c) > n * 0.22 && S.springs.every(s => Math.hypot(s.x - x, s.y - y) > n * 0.4) && S.marks.every(m => Math.hypot(m.x - x, m.y - y) > 3)) { set(x, y, T_SPRING); S.springs.push({ x, y, cd: 0 }); break; }
    }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = idx(x, y); if (S.tiles[i] === T_WALL && !S.deco[i]) S.deco[i] = Math.floor(R() * 8); }
  }
  // 名山大川：这一蜕的两处，各自在自己那一方，离巢三成图远；地方按它是什么开出来
  function placeMarks() {
    const n = S.n, c = Math.floor(n / 2), K = S.stage; S.marks = [];
    for (const id in MARKS) {
      const M = MARKS[id]; if (M.st !== K) continue;
      const dir = { 金: [-1, 0], 木: [1, 0], 水: [0, -1], 火: [0, 1], 土: [0.75, -0.6] }[M.el];
      let r = n * (id === 'penglai' ? 0.3 : id === 'dahe' ? 0.2 : 0.29), ang = 0;
      if (id === 'penglai') ang = 0.8; if (id === 'dahe') ang = -0.75;   // 蓬莱在东北边的海上，大壑在东边偏北的海里
      const ca = Math.cos(ang), sa = Math.sin(ang), dx = dir[0] * ca - dir[1] * sa, dy = dir[0] * sa + dir[1] * ca;
      const x = clamp(Math.round(c + dx * r), 3, n - 4), y = clamp(Math.round(c + dy * r), 3, n - 4);
      const set = (tx, ty, t) => { if (inb(tx, ty) && Math.min(tx, ty, n - 1 - tx, n - 1 - ty) >= 1) S.tiles[idx(tx, ty)] = t; };
      const ring = (rad, t) => { for (let ty = y - 3; ty <= y + 3; ty++) for (let tx = x - 3; tx <= x + 3; tx++) if (Math.hypot(tx - x, ty - y) <= rad) set(tx, ty, t); };
      const mk = { id, k: M.k, x: x + 0.5, y: y + 0.5, r: 1.3, done: 0, cd: 0 };
      if (id === 'dahe') { ring(1.6, T_WATER); for (let ty = y - 1; ty <= y + 1; ty++) for (let tx = x - 1; tx <= x + 1; tx++) S.deco[idx(tx, ty)] = 4; let tx = x, ty = y; while (Math.hypot(tx - c, ty - c) > 5) { tx += Math.sign(c - tx); ty += Math.sign(c - ty); if (S.tiles[idx(tx, ty)] === T_DEEP) set(tx, ty, T_WATER); } mk.r = 1.0; }
      else if (id === 'penglai') { ring(2.3, T_FLOOR); let tx = x, ty = y; while (Math.hypot(tx - c, ty - c) > 5) { tx += Math.sign(c - tx); ty += Math.sign(c - ty); if (S.tiles[idx(tx, ty)] === T_DEEP) set(tx, ty, T_WATER); } }
      else if (id === 'tanggu') { ring(2.4, T_FLOOR); ring(1.2, T_WATER); for (let ty = y - 1; ty <= y + 1; ty++) for (let tx = x - 1; tx <= x + 1; tx++) if (S.tiles[idx(tx, ty)] === T_WATER) S.deco[idx(tx, ty)] = 3; mk.r = 1.4; }
      else if (id === 'kunlun') {   // 一圈城墙，朝巢那一面开一道门，门口站开明兽
        ring(3.2, T_FLOOR);
        for (let ty = y - 2; ty <= y + 2; ty++) for (let tx = x - 2; tx <= x + 2; tx++) if (Math.max(Math.abs(tx - x), Math.abs(ty - y)) === 2) { set(tx, ty, T_WALL); S.deco[idx(tx, ty)] = 40; }
        const gx = x + 2, gy = y; set(gx, gy, T_FLOOR); S.deco[idx(gx, gy)] = 41; mk.gate = { x: gx + 0.5, y: gy + 0.5 }; mk.r = 1.1;
      }
      else if (id === 'qingqiu') { ring(2.6, T_FLOOR); mk.r = 2.4; }
      else ring(1.8, T_FLOOR);
      S.marks.push(mk);
    }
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
  const needOf = lv => Math.round(expOf(lv) * (lv >= 40 ? 34 : 53) * Math.min(1, 0.2 + lv * 0.08));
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
    if (P.boons) {
      const hk = 0.1 * bon('pi') + (jing('水') ? 0.08 : 0); if (hk) { out.hp *= 1 + hk; out.src.hp.push(['吞噬之力 / 五经通', '×' + (1 + hk).toFixed(2)]); }
      const ak = 0.08 * bon('ya'); if (ak) { out.atk *= 1 + ak; out.src.atk.push(['牙利', '×' + (1 + ak).toFixed(2)]); }
    }
    out.hp = Math.round(out.hp); out.atk = Math.round(out.atk); out.def = Math.round(out.def);
    return out;
  }
  const DF = () => DIFFS[(S && S.diff) | 0] || DIFFS[0];
  function spOf(m) { if (m.boss === 1) return BOSSES[m.bst]; if (m.boss === 2) return FORMS[m.sp]; return SPECIES[m.sp]; }
  function mstat(m) {
    const sp = spOf(m), mm = (!m.boss && sp && sp.m) || {}, b = m.boss ? (m.boss === 2 ? GREAT_M : BOSSES[m.bst].m) : {};
    const k = q => (mm[q] || 1) * (b[q] || 1);
    const sick = S.omen && S.omen.k === 'yi' && !m.boss && !m.omen ? 0.65 : 1;   // 大疫：异兽全病了
    return { hp: Math.round((10 + 5.5 * m.s) * k('hp') * DF().foeHp * sick), atk: Math.round((3.5 + 1.7 * m.s) * k('atk')), def: Math.round((1.5 + 0.9 * m.s) * k('def')) };
  }
  function mname(m) { const sp = spOf(m); if (m.boss) return sp.n; return sp.tint ? EL_SE[m.el] + sp.n : sp.n; }
  const relOf = m => m.s - S.P.lv;
  const MON_KEYS = Object.keys(SPECIES).filter(k => !SPECIES[k].food), FOOD_KEYS = Object.keys(SPECIES).filter(k => SPECIES[k].food);
  // 一口吞：比你小 2 以上的碰到就吞；差不多大或更大的才进战斗
  const gulpable = m => !m.boss && !m.hunter && !m.stay && m.s <= S.P.lv - 1;   // 第八版：比你小就能一扑吞下
  // ---------- 第五版：异变（吞什么长什么）、吞噬之力（三选一）、五经通（局外） ----------
  const partLv = id => { const P = S.P; if (!P.parts || P.parts.indexOf(id) < 0) return 0; const v = P.pp[id] || 0; return v >= PART_LV[2] ? 3 : v >= PART_LV[1] ? 2 : 1; };
  const bon = id => (S.P.boons && S.P.boons[id]) || 0;
  const jing = el => !!(S.meta && S.meta.jing && S.meta.jing.indexOf(el) >= 0);
  function addRage(x) { const P = S.P; P.rage = Math.min(100, P.rage + x * (1 + 0.25 * partLv('face') + 0.2 * bon('xiong'))); }
  // 吞下一只：它身上的部件各攒几分；够了就长出来（身上满三样就问你换不换）
  function addPart(key, kind) {
    const P = S.P, src = PART_SRC[key]; if (!src) return;
    const add = PART_PT[kind] * (1 + 0.25 * bon('yi')) * DF().partK;
    for (const id of src) {
      const before = P.pp[id] || 0, after = before + add; P.pp[id] = after;
      const has = P.parts.indexOf(id) >= 0;
      if (has) { for (let k = 1; k < 3; k++) if (before < PART_LV[k] && after >= PART_LV[k]) ev({ t: 'part', id, lv: k + 1 }); continue; }
      const need = P.pDecl[id] != null ? P.pDecl[id] + 40 : P.parts.length < PART_SLOTS ? PART_LV[0] : PART_LV[0] * 2;   // 身上满了，要攒两倍才来问你换不换
      if (before < need && after >= need) {
        if (P.parts.length < PART_SLOTS) { P.parts.push(id); ev({ t: 'part', id, lv: partLv(id), grow: 1 }); }
        else if (!S.partOffer) { S.partOffer = id; ev({ t: 'partOffer', id }); }
      }
    }
  }
  // 身上满了：换掉第 i 样（-1 不要）
  function takePart(i) {
    const P = S.P, id = S.partOffer; S.partOffer = null; if (!id) return;
    if (i < 0 || i >= P.parts.length) { P.pDecl[id] = P.pp[id] || 0; return; }
    const old = P.parts[i]; P.pDecl[old] = P.pp[old] || 0; P.parts[i] = id; delete P.pDecl[id];
    ev({ t: 'part', id, lv: partLv(id), grow: 1, swap: old });
  }
  // 山海经体自我描述：其状如虫而鸟翼、三尾，其音如鸳鸯，名曰小虫
  function selfDesc() {
    const P = S.P, f = FORMS[P.form], ps = P.parts.map(id => PARTS[id].ph[partLv(id) - 1]);
    const top = P.parts.slice().sort((a, b) => (P.pp[b] || 0) - (P.pp[a] || 0))[0];
    return `其状如${FORM_RU[P.form] || '兽'}${ps.length ? '而' + ps.join('、') : ''}，${top ? PARTS[top].snd : '其鸣自叫'}，名曰${f.n}。`;
  }
  // 吞噬之力：攒着的次数，回到地图上一样一样挑
  function boonOffer() {
    if (S.boonOff) return S.boonOff;
    if (!(S.boonQ > 0)) return null;
    const pool = Object.keys(BOONS).filter(k => bon(k) < BOONS[k].max && !(k === 'tang' && (partLv('wing') || partLv('fin')))), list = [];
    while (list.length < DF().boonN && pool.length) list.push(pool.splice(Math.floor(R() * pool.length), 1)[0]);
    if (!list.length) { S.boonQ = 0; return null; }
    S.boonOff = list; return list;
  }
  function takeBoon(i) {
    const P = S.P, l = S.boonOff; if (!l) return; S.boonOff = null; S.boonQ = Math.max(0, (S.boonQ || 0) - 1);
    const id = l[i] || l[0]; P.boons[id] = (P.boons[id] || 0) + 1;
    if (id === 'pi') P.hp = Math.min(pstat().hp, P.hp + pstat().hp * 0.1);
  }
  const comboWin = () => 2.5 + 0.6 * bon('lian') + (jing('土') ? 0.5 : 0);
  const spdK = () => 1 + 0.06 * partLv('wing') + 0.08 * partLv('hoof') + 0.06 * bon('tui') + (jing('木') ? 0.05 : 0);
  const DASH_CD = 4, SUCK_CD = 10;
  const dashCd = () => DASH_CD * (1 - 0.12 * partLv('hoof')) * (1 - 0.15 * bon('chong'));
  function dmgCalc(atk, def, aEl, dEl) {
    let d = atk * (0.9 + R() * 0.2) * 1.2 / (1.2 + def / Math.max(1, atk)), ke = 0;
    if (aEl && dEl && KE[aEl] === dEl) { d *= 1.2; ke = 1; } else if (aEl && dEl && KE[dEl] === aEl) { d *= 0.9; ke = -1; }
    const crit = R() < 0.06; if (crit) d *= 1.5;
    return { d: Math.max(1, Math.round(d)), crit, ke };
  }
  // 体型在这一蜕里长到哪儿了（0–1）：管你画多大、镜头拉多远、走多快
  function prog() { const [a, b] = st().lv, P = S.P; return clamp((P.lv + Math.min(1, P.exp / needOf(P.lv)) - a) / (b - a), 0, 1); }
  // 你画多大（格）：按占屏幕多宽来定——一蜕之内从 F0 长到 F0+0.13，每一蜕开头都比上一蜕开头大一点。
  // 镜头拉远得比你长得慢，所以吃着吃着在屏幕上明显变大；数值上的「吸多远」还按以前的尺子（gSize）算，不变。
  const F0 = [0.13, 0.145, 0.16, 0.175, 0.19];
  const pSize = () => { const s = st(), p = prog(); return (F0[S.stage - 1] + 0.13 * p) * (s.cols + (s.cols2 - s.cols) * p) * (form().big || 1); };
  const gSize = () => (1 + 0.6 * prog()) * (form().big || 1);
  function mSize(m) {
    if (m.boss === 2) return pSize() * 1.35;
    if (m.boss === 1) return pSize() * clamp(Math.pow(m.s / S.P.lv, 0.55), 0.8, 1.4) * (BOSSES[m.bst].big || 1.3) * 0.85;
    return pSize() * relScale(m.s);
  }
  function relScale(s) {
    const lv = Math.max(1, S.P.lv), ra = Math.pow(Math.max(1, s) / lv, 0.55), r = s - lv;
    return r <= 0 ? clamp(Math.min(ra, Math.pow(1.1, r)), 0.26, 1) : clamp(Math.max(ra, 1 + 0.07 * r), 1, 1.6);
  }
  const fSize = q => pSize() * relScale(q.s);
  // 吸：嘴边这一圈里比你小的，全往你嘴里飞
  function suckR() {
    const P = S.P; let k = 1 + 0.15 * partLv('tails') + 0.12 * bon('xi') + (jing('金') ? 0.1 : 0);
    if (partLv('fin') && tileAt(P.x, P.y) === T_WATER) k *= 1.2;
    if (P.bigT > 0) k *= 2.2 + 0.1 * bon('daxi');
    if (P.dashT > 0) k *= 1.5;
    return Math.max(0.45 + gSize() * 1.2, pSize() * 0.8) * k;
  }
  const viewCols = () => st().cols + (st().cols2 - st().cols) * prog();
  const baseSpd = () => 0.42 * viewCols();   // 格/秒：两秒多走过一屏宽（异兽、小东西的速度都按这个算）
  const pSpeed = () => baseSpd() * spdK();

  // ---------- 新开一局 ----------
  function newRun(seed, meta) {
    seed = (seed >>> 0) || ((Math.random() * 4294967295) >>> 0);
    S = { v: 2, seed, rs: seed, time: 0, stage: 1, P: null, mons: [], items: [], fry: [], flocks: [], nid: 1,
      stats: { kills: 0, gulps: 0, tuns: 0, battles: 0, deaths: 0, maxCombo: 0, cuts: 0, goals: 0, events: 0, escapes: 0, playMs: 0, btime: 0, route: ['chong'], eaten: {}, great: [], bosses: 0, stTime: [], fry: 0 },
      won: false, dead: null, ready: false, bossDone: false, offer: null, B: null, tm: { spawn: 0, item: 0, cull: 0, seen: 0, hunter: 0, ev: 0, omen: 0 }, events: [], goals: [], hunter: 0, meta: meta || {}, boonQ: 0,
      diff: clamp((meta && meta.diff) | 0, 0, 2), tut: meta && meta.tut ? 1 : 0, clock: 0, night: false, omen: null };
    S.P = { x: 0, y: 0, form: 'chong', lv: 3 + ((meta && meta.jing || []).indexOf('火') >= 0 ? 1 : 0), exp: 0, cN: 0, cT: -9, hp: 1, ling: { 金: 0, 木: 0, 水: 0, 火: 0, 土: 0 }, sk: [], book: {}, inn: null, rage: 0, face: 1, inv: 0, still: 0, lastFight: -99, path: null, chase: 0,
      parts: [], pp: {}, pDecl: {}, boons: {}, cdDash: 0, cdSuck: 0, dashT: 0, bigT: 0, ch: 3, chT: 0, hun: 100, pc: null, swal: null, stunT: 0 };
    enterStage(1);
    S.P.hp = pstat().hp;
    if (DF().freeBoon) S.boonQ = 1;
    return S;
  }
  function enterStage(k) {
    S.stage = k; genMap();
    S.mons = []; S.items = []; S.fry = []; S.flocks = []; S.bossDone = false; S.bossSeen = 0; S.ready = false; S.stageStart = S.time; S.B = null;
    S.events = []; S.hunter = 0; S.tm.hunter = 0; S.tm.ev = 20; S.tm.omen = 0; S.omen = null; makeGoals();
    if (k < 5) placeBoss();
    else {
      placeGreat();
      const own = form().el;
      if (own !== '土') { const p = lairFor(own); if (p) { const c = Math.floor(S.n / 2); S.tiles[idx(c, c)] = T_FLOOR; S.tiles[idx(p.x, p.y)] = T_NEST; S.nest = { x: p.x, y: p.y }; } }
    }
    placeAtNest();
    S.peace = 0;
    const kl = (S.marks || []).find(m => m.id === 'kunlun');
    if (kl && kl.gate) { const g = mkMon('kaiming', '金', st().lv[0] + 6, kl.gate.x, kl.gate.y); g.stay = 1; g.beh = 'guard'; fillHp(g); S.mons.push(g); kl.guard = g.id; }
    placeCaches();
    const target = popTarget();
    for (let i = 0; i < target * 4 && S.mons.length < target; i++) spawn(true);
    for (let i = 0; i < itemTarget(); i++) spawnItem(true);
    fillFry(true);
    updateSeen();
  }
  function placeAtNest() {
    const P = S.P, nx = S.nest.x, ny = S.nest.y;
    P.x = nx + 0.5; P.y = ny + 0.5; P.path = null; P.chase = 0;
    if (S.stage === 1) return;
    for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1]]) { const x = nx + dx, y = ny + dy; if (tile(x, y) === T_FLOOR) { P.x = x + 0.5; P.y = y + 0.5; return; } }
  }
  // 异兽多少按陆地算（五蜕大半是海）
  const landN = () => { if (S.landSt !== S.stage || S.landN == null) { S.landSt = S.stage; S.landN = 0; for (const t of S.tiles) if (isLandT(t)) S.landN++; } return S.landN; };
  const popTarget = () => Math.round(landN() * [0.12, 0.1, 0.09, 0.085, 0.11][S.stage - 1]);
  const fryTarget = () => Math.min(S.omen && S.omen.k === 'rang' ? 560 : 380, Math.round(S.n * S.n * [0.22, 0.19, 0.17, 0.15, 0.13][S.stage - 1] * (S.omen && S.omen.k === 'rang' ? 1.6 : 1) * (1 + 0.15 * nightK())));
  const itemTarget = () => Math.max(3, Math.round(S.n * S.n * (S.stage === 1 ? 0.016 : 0.008)));
  function freeTile(test) {
    for (let t = 0; t < 400; t++) {
      const x = RI(1, S.n - 2), y = RI(1, S.n - 2);
      if (!isLandT(tile(x, y))) continue;
      if (test && !test(x + 0.5, y + 0.5)) continue;
      return { x: x + 0.3 + R() * 0.4, y: y + 0.3 + R() * 0.4 };
    }
    return null;
  }
  function lairFor(el) {
    const n = S.n, c = (n - 1) / 2, dir = { 金: [-1, 0], 木: [1, 0], 水: [0, -1], 火: [0, 1], 土: [0, 0] }[el];
    const rr = el === '土' ? 0 : n * 0.42; let best = null, bd = 1e9;
    for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
      if (tile(x, y) !== T_FLOOR || zoneAt(x, y) !== el || (S.marks || []).some(m => Math.hypot(m.x - x - 0.5, m.y - y - 0.5) < 4.5)) continue;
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
    const m = mkMon('boss', el, B.s, p.x + 0.5, p.y + 0.5); m.boss = 1; m.bst = S.stage; m.sleep = 1; fillHp(m);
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
    const el = zoneAt(p.x, p.y);
    // 大小看地方，不看你：巢边小，越往外越大。你长大了，原来追你的就成了口粮
    // 第八版：按你现在多大来配——一半比你小（口粮）、三成和你差不多（对手）、两成比你大（躲着）；越往边上大的越多
    const tE = clamp(Math.hypot(p.x - S.nest.x - 0.5, p.y - S.nest.y - 0.5) / (S.n * 0.52), 0, 1), u = R();
    const pBig = 0.08 + 0.22 * tE, pRiv = 0.3;
    let s = u < pBig ? P.lv + RI(3, S.stage === 1 ? 4 : 6) : u < pBig + pRiv ? P.lv + RI(0, 2) : P.lv - RI(1, 5);
    s = clamp(s, lo, hi);
    const d = Math.hypot(p.x - P.x, p.y - P.y);
    if (s >= P.lv + 3 && d < away + 1) return;
    if (init && s > P.lv + 1 && d < 3.5) return;
    const cand = [];
    for (const k of MON_KEYS) { const sp = SPECIES[k]; if (sp.only || (sp.named && sp.el !== el)) continue; if (s < sp.s[0] || s > sp.s[1]) continue; cand.push([k, (sp.named ? 1.6 : 1) * (sp.home === el ? 3 : 1) * (sp.beh === 'hunt' && s >= P.lv + 3 ? 0.15 : 1)]); }
    let key;
    if (cand.length) { const tot = cand.reduce((a, c) => a + c[1], 0); let r = R() * tot; for (const [k, w] of cand) { r -= w; if (r <= 0) { key = k; break; } } key = key || cand[0][0]; }
    else { let bd = 1e9; for (const k of MON_KEYS) { const sp = SPECIES[k]; if (sp.named || sp.only) continue; const dd = s < sp.s[0] ? sp.s[0] - s : s > sp.s[1] ? s - sp.s[1] : 0; if (dd < bd) { bd = dd; key = k; } } s = clamp(s, SPECIES[key].s[0], SPECIES[key].s[1]); }
    const sp = SPECIES[key], m = mkMon(key, sp.named ? sp.el : el, s, p.x, p.y); fillHp(m); S.mons.push(m);
    if (isNight() && sp.beh !== 'hunt' && R() < 0.4) m.sleep = 1;
    // 比你小的成群出现（一路吞过去才爽）；本来就成群的照旧
    const herd = s <= P.lv - 2 && sp.beh !== 'hunt' ? RI(2, 5) : (sp.pack && R() < 0.55 ? RI(1, sp.pack) : 0);
    if (herd) for (let i = 0; i < herd; i++) {
      const q = mkMon(key, m.el, clamp(s + RI(-2, 1), sp.s[0], sp.s[1]), p.x + (R() - 0.5) * 2, p.y + (R() - 0.5) * 2);
      if (tileAt(q.x, q.y) === T_FLOOR) { fillHp(q); S.mons.push(q); }
    }
  }
  // ---------- 成群的小东西：文鳐、灌灌、赤鱬……一群一群地游，你一靠近整群受惊乱跑 ----------
  function fOk(sp, t) { return sp.swim ? (t === T_WATER || t === T_DEEP || t === T_FLOOD || t === T_RIVER) : sp.fly ? t !== T_WALL : (t !== T_WALL && t !== T_WATER && t !== T_DEEP && t !== T_RIVER && t !== T_LAVA && t !== T_CLIFF); }
  // 吃得动吗：比你小 2 以上；搁浅的鱼比你小就行
  const fryEd = q => q.s <= S.P.lv - 1 || (q.beach && q.s <= S.P.lv + 1);
  const OKF = {}; const okf = k => OKF[k] || (OKF[k] = t => fOk(SPECIES[k], t));
  // 离你远（屏幕外好几格）的先不动，省电；走近了接着动
  const farR = () => viewCols() * 0.75 + 4;
  // 这一蜕里一处地方该多大：巢边是这一蜕最小的，越往外越大，到边上比这一蜕顶还大一截
  function worldSize(x, y) {
    const sg = st(), lo = sg.lv[0] - 1, hi = sg.lv[1] + [1, 4, 4, 4, 2][S.stage - 1];
    const t = clamp(Math.hypot(x - S.nest.x - 0.5, y - S.nest.y - 0.5) / (S.n * 0.52), 0, 1);
    return lo + (hi - lo) * Math.pow(t, 1.2);
  }
  function spawnFlock(init, ww) {
    const P = S.P, away = init ? 3 : viewCols() * 0.62 + 1.5;
    if (S.nWater == null || S.nWaterSt !== S.stage) { S.nWaterSt = S.stage; S.nWater = 0; for (let i = 0; i < S.tiles.length; i++) if (isWet(S.tiles[i]) || S.tiles[i] === T_DEEP) S.nWater++; }
    const swimOk = S.flocks.filter(f => SPECIES[f.sp].swim).length < Math.floor(S.nWater / 9);
    let p = null, key = null, want = 1;
    for (let t = 0; t < 80 && !p; t++) {
      const x = RI(1, S.n - 2), y = RI(1, S.n - 2), tt = tile(x, y);
      if (tt === T_WALL || tt === T_NEST || tt === T_SPRING || tt === T_LAVA || tt === T_CLIFF) continue;
      const wet = isWet(tt) || tt === T_DEEP; if (ww && !wet) continue; if (wet && !swimOk && !ww) continue;
      if (Math.hypot(x + 0.5 - P.x, y + 0.5 - P.y) < away) continue;
      if (t < 60 && S.flocks.some(f => Math.hypot(f.x - x - 0.5, f.y - y - 0.5) < 3.2)) continue;   // 群和群隔开，不挤成一堆
      // 四群里三群是你现在就吃得动的；一群按这块地方的大小来，可能还吃不动（长大了回来吃）
      want = Math.max(1, R() < 0.8 ? P.lv - RI(2, 6) : clamp(Math.round(worldSize(x + 0.5, y + 0.5)) - RI(0, 3), P.lv - 9, P.lv + 4));
      const z = zoneAt(x, y), cand = [];
      for (const k of FOOD_KEYS) { const sp = SPECIES[k]; if (!!sp.swim !== wet || want < sp.s[0] - 1 || want > sp.s[1] + 2) continue; cand.push([k, (sp.home === z ? 3 : 1) * (k === 'wenyao' && isNight() ? 5 : 1)]); }
      if (!cand.length) continue;
      let r = R() * cand.reduce((a, c) => a + c[1], 0); for (const [k, w] of cand) { r -= w; if (r <= 0) { key = k; break; } } key = key || cand[0][0];
      p = { x: x + 0.5, y: y + 0.5 };
    }
    if (!p) return 0;
    const sp = SPECIES[key];
    const f = { id: S.nid++, sp: key, s: want, x: p.x, y: p.y, tx: p.x, ty: p.y, t: 0, scare: 0, el: zoneAt(p.x, p.y) };
    S.flocks.push(f);
    const n = RI(sp.flock[0], sp.flock[1]), rad = 0.35 + Math.sqrt(n) * 0.22;
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.283 + R() * 0.6, rr = rad * (0.4 + R() * 0.6);
      S.fry.push({ id: S.nid++, f: f.id, sp: key, el: f.el, s: want <= P.lv - 2 ? clamp(want + RI(-1, 1), 1, P.lv - 2) : want + RI(-1, 1), x: p.x + Math.cos(a) * rr * 0.5, y: p.y + Math.sin(a) * rr * 0.5, a, rr, w: (R() < 0.5 ? -1 : 1) * (0.3 + R() * 0.4), face: R() < 0.5 ? 1 : -1, suck: 0 });
    }
    return n;
  }
  function fillFry(init) { for (let k = 0; k < 200 && S.fry.length < fryTarget(); k++) if (!spawnFlock(init) && k > 40) break; }
  function fryUpdate(dt) {
    const P = S.P, ps = baseSpd(), R0 = suckR(), pr = pSize() * 0.32 + 0.08, scareR = (2.2 + gSize() * 1.1 + pSize() * 0.3) * (1 - 0.2 * partLv('face')) * (P.dashT > 0 ? 1.6 : 1) * (P.hide ? 0.55 : 1), far = farR();
    const byId = {};
    for (const f of S.flocks) {
      byId[f.id] = f; f.n = 0;
      const sp = SPECIES[f.sp], dP = Math.hypot(f.x - P.x, f.y - P.y);
      if (dP > far) continue;
      f.t -= dt;
      if (f.beach) continue;
      if (dP < scareR && !S.B && f.s <= P.lv - 1) {   // 受惊：整群往你反方向跑
        const k = dP || 1; f.tx = f.x + (f.x - P.x) / k * 3; f.ty = f.y + (f.y - P.y) / k * 3; f.t = 1.2; f.scare = 1;
      } else if (dP < scareR * 0.9 && !S.B && f.s > P.lv - 1) {   // 比你大的群不怕你，慢慢让开，不和你挤在一起
        const k = dP || 1; f.tx = f.x + (f.x - P.x) / k * 2; f.ty = f.y + (f.y - P.y) / k * 2; f.t = 1; f.scare = 0; f.calm = 1;
      } else if (f.t <= 0 || Math.hypot(f.tx - f.x, f.ty - f.y) < 0.3) {
        f.scare = 0; f.t = 2.5 + R() * 4;
        for (let k = 0; k < 8; k++) { const x = f.x + (R() - 0.5) * 8, y = f.y + (R() - 0.5) * 8; if (fOk(sp, tileAt(x, y))) { f.tx = x; f.ty = y; break; } }
      }
      const dx = f.tx - f.x, dy = f.ty - f.y, dd = Math.hypot(dx, dy);
      if (dd > 0.05) { const v = Math.min(dd, ps * (f.scare ? sp.fs : f.calm ? 0.4 : 0.18) * dt); if (!moveBy(f, dx / dd * v, dy / dd * v, okf(f.sp))) f.t = 0; }
      f.calm = 0; f.sc = clamp(relScale(f.s) * 1.25, 0.8, 2);
    }
    let ate = 0;
    for (const q of S.fry) {
      const d = Math.hypot(q.x - P.x, q.y - P.y);
      if (d > far + 1.5) continue;
      if (q.bt != null) { q.bt -= dt; if (q.bt <= 0) { q.dead = 1; ate++; continue; } }
      if (false) {   // 第八版：不再自己吸进嘴，要扑
        q.suck += dt;
        const v = (2 + 9 * (1 - d / R0)) * (0.5 + Math.min(1, q.suck * 2.5)) * ps / 3 * (P.bigT > 0 ? 1.8 : 1);
        const k = d || 1; q.x += (P.x - q.x) / k * Math.min(d, v * dt); q.y += (P.y - q.y) / k * Math.min(d, v * dt);
        q.face = P.x > q.x ? 1 : -1;
        if (Math.hypot(q.x - P.x, q.y - P.y) < pr) { eatFry(q); ate++; }
        continue;
      }
      q.suck = 0;
      if (q.beach) { q.a += dt * 9; continue; }   // 搁浅：在泥上扑腾
      if (!fryEd(q)) {   // 吃不动的：你走过去，它们往两边让开，不和你叠在一起
        const sep = pSize() * 0.4 + relScale(q.s) * pSize() * 0.32;
        if (d < sep && d > 0.001) { q.x += (q.x - P.x) / d * (sep - d) * Math.min(1, dt * 10); q.y += (q.y - P.y) / d * (sep - d) * Math.min(1, dt * 10); }
      }
      const f = byId[q.f]; if (!f) continue; f.n++;
      const sp = SPECIES[q.sp];
      q.a += q.w * dt;
      const sc = f.sc || 1, tx = f.x + Math.cos(q.a) * q.rr * sc, ty = f.y + Math.sin(q.a) * q.rr * 0.7 * sc, dx = tx - q.x, dy = ty - q.y, dd = Math.hypot(dx, dy);
      if (dd > 0.03) {
        const v = Math.min(dd * 3, ps * (f.scare ? sp.fs * 1.15 : 0.35)) * dt;
        moveBy(q, dx / dd * v, dy / dd * v, okf(q.sp));
        if (Math.abs(dx) > 0.05) q.face = dx > 0 ? 1 : -1;
      }
    }
    if (ate) S.fry = S.fry.filter(q => !q.dead);
  }
  function eatFry(q) {
    const P = S.P;
    q.dead = 1;
    let g = fryExp(q) * XK[S.stage - 1];
    if (S.marks && S.marks.some(mk => mk.k === 'feast' && Math.hypot(mk.x - P.x, mk.y - P.y) < mk.r + 0.8)) g *= 2;   // 青丘
    combo(); g *= comboK();
    P.hp = Math.min(pstat().hp, P.hp + pstat().hp * 0.008); feed(2.6);
    if (R() < 0.3 + 0.15 * bon('ling')) P.ling[q.el] += 1;
    S.stats.fry++; addPart(q.sp, 'fry');
    const first = !S.stats.eaten[q.sp];
    S.stats.eaten[q.sp] = (S.stats.eaten[q.sp] || 0) + 1;
    ev({ t: 'eat', fry: 1, id: q.id, x: q.x, y: q.y, how: 'gulp', name: SPECIES[q.sp].n, el: q.el, s: q.s, key: q.sp, first, sp: q.sp });
    S.stats.xf = (S.stats.xf || 0) + g;
    P.expF = (P.expF || 0) + g; const w = Math.floor(P.expF); P.expF -= w; if (w) gainExp(w);
  }
  // 连吞：两秒半里接着吞，越吞越多（最多多一半）
  function combo() {
    const P = S.P;
    if (S.time - P.cT < comboWin()) P.cN++; else P.cN = 1;
    P.cT = S.time; addRage(0.6);
    S.stats.maxCombo = Math.max(S.stats.maxCombo, P.cN);
    if (P.cN === 10 || P.cN === 20 || P.cN === 30 || (P.cN >= 50 && P.cN % 25 === 0)) ev({ t: 'combo', n: P.cN, x: P.x, y: P.y });
    goalHit('combo', P.cN);
  }
  const comboK = () => 1 + Math.min(0.3, 0.01 * (S.P.cN - 1));
  // 一只小东西值多少：按你现在这一级要多少来算——前面十几只长一级，越往后要吃得越多
  var FOOD_K = [0.3, 0.23, 0.2, 0.19, 0.18];
  var XK = [0.45, 1.2, 1.2, 1.3, 1.4];   // 第八版：一扑吞一串，吃得快，按蜕压一压（一蜕三分钟上下）
  const fryExp = q => needOf(S.P.lv) / (12 + S.P.lv * 1.2) * clamp(1 + (q.s - S.P.lv + 2) * 0.08, 0.5, q.beach ? 1.3 : 1) * FOOD_K[S.stage - 1] * (S.omen && S.omen.k === 'rang' ? 1.25 : 1);
  function spawnItem(init) {
    const P = S.P, p = freeTile((x, y) => S.items.every(it => Math.hypot(it.x - x, it.y - y) > 2) && (init || Math.hypot(x - P.x, y - P.y) > viewCols() * 0.6));
    if (p) S.items.push({ x: p.x, y: p.y, el: zoneAt(p.x, p.y) });
  }

  // ---------- 走路、碰撞 ----------
  const natSwim = () => form().el === '水' || ['bifang', 'feiyi', 'dijiang'].includes(S.P.form);
  function pCanWalk(t) { if (t === T_WALL || t === T_CLIFF) return false; if (t === T_DEEP) return natSwim() || !!partLv('wing') || !!partLv('fin'); return true; }
  const pCanDown = t => t === T_CLIFF || pCanWalk(t);   // 往下走的时候断崖算能走（跳下去）
  const pPathOk = t => pCanWalk(t) && t !== T_LAVA;     // 自己找路不走赤水
  function mCanWalk(m, t) { if (t === T_WALL || t === T_CLIFF) return false; const sp = spOf(m); if (t === T_WATER || t === T_DEEP || t === T_RIVER) return !!(sp.fly || sp.swim || (m.el === '水' && m.boss === 2)); if (t === T_LAVA) return !!(sp.fly || m.el === '火'); return true; }
  const mWade = m => { const t = tileAt(m.x, m.y), sp = spOf(m); if (sp.fly) return 1; if (t === T_FLOOD) return sp.swim ? 1 : 0.6; if (t === T_SAND) return 0.6; if (isCover(t)) return 0.9; return 1; };
  // 地形让你走多快：芦苇林子慢一点，流沙烂泥慢一半，赤水里也慢
  const terrK = t => isCover(t) ? 0.85 : t === T_SAND ? 0.6 : t === T_LAVA ? 0.85 : 1;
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
  const sight = () => (viewCols() * 0.62 + (S.P ? 0.8 * partLv('eye') + 0.6 * bon('yan') : 0)) * (1 - 0.3 * nightK());
  // ---------- 烛龙昼夜：烛龙睁眼是昼，闭眼是夜 ----------
  function nightK() {
    if (!S || S.tut) return 0;
    const Z = ZHULONG, c = Z.day + Z.night, t = (S.clock || 0) % c;
    if (t < Z.day - Z.fade) return 0; if (t < Z.day) return (t - (Z.day - Z.fade)) / Z.fade;
    if (t < c - Z.fade) return 1; return (c - t) / Z.fade;
  }
  const isNight = () => nightK() > 0.5;
  function clockTick(dt) {
    if (S.tut) return;
    S.clock = (S.clock || 0) + dt;
    const n = isNight();
    if (n !== !!S.night) {
      S.night = n;
      if (n) { let k = 0; for (const m of S.mons) if (!m.boss && !m.hunter && !m.omen && m.beh !== 'hunt' && R() < 0.55) { m.sleep = 1; k++; } S.stats.nights = (S.stats.nights || 0) + 1; ev({ t: 'night', n: k }); }
      else { for (const m of S.mons) m.sleep = 0; ev({ t: 'day' }); }
    }
  }
  function updateSeen() {
    const r = sight(), P = S.P;
    for (let y = Math.floor(P.y - r); y <= P.y + r; y++) for (let x = Math.floor(P.x - r); x <= P.x + r; x++) if (inb(x, y) && Math.hypot(x + 0.5 - P.x, y + 0.5 - P.y) <= r) S.seen[idx(x, y)] = 1;
  }
  const visible = (x, y) => Math.hypot(x - S.P.x, y - S.P.y) <= sight();
  // 芦苇、林子里的异兽：离远了看不见（霸主、凶兽、兆兽除外）
  const monVis = m => { const d = Math.hypot(m.x - S.P.x, m.y - S.P.y); if (d > sight()) return false; if (m.boss || m.omen || m.hunter || d < sight() * 0.68) return true; return !isCover(tileAt(m.x, m.y)); };

  // ---------- 天敌：隔一阵来一只比你大一截的，一路追你，甩掉它或者被它拖进硬仗 ----------
  function spawnHunter() {
    const P = S.P, want = P.lv + RI(6, 8) + DF().hunterUp;
    let key = null, bd = 1e9;
    for (const k of MON_KEYS) { const sp = SPECIES[k]; if (sp.named || sp.beh !== 'hunt' || sp.fly) continue; const d = want < sp.s[0] ? sp.s[0] - want : want > sp.s[1] ? want - sp.s[1] : 0; if (d < bd) { bd = d; key = k; } }
    if (!key) return;
    const r0 = sight() + 2, p = freeTile((x, y) => { const d = Math.hypot(x - P.x, y - P.y); return d > r0 && d < r0 + 5; });
    if (!p) return;
    const m = mkMon(key, zoneAt(p.x, p.y), want, p.x, p.y); m.hunter = 1; m.life = 40; m.beh = 'hunt'; fillHp(m);
    S.mons.push(m); S.hunter = m.id;
    ev({ t: 'hunter', id: m.id, name: mname(m), s: m.s, x: m.x, y: m.y });
  }
  function hunterTick(dt) {
    const P = S.P;
    if (S.tut || S.peace > 0) return;
    if (!S.hunter) { S.tm.hunter += dt * (isNight() ? 1.35 : 1); if (S.tm.hunter > (S.stage === 1 ? 110 : 80) * DF().hunterT && !S.B) { S.tm.hunter = -R() * 40 * DF().hunterT; spawnHunter(); } return; }
    const m = S.mons.find(q => q.id === S.hunter);
    if (!m) { S.hunter = 0; return; }
    m.life -= dt;
    if (m.life <= 0 || dist(m, P) > sight() + 9) {
      S.mons = S.mons.filter(q => q !== m); S.hunter = 0;
      if (m.hp > 0) { S.stats.escapes++; ev({ t: 'escaped', name: mname(m) }); goalHit('escape', 1); gainExp(Math.round(expOf(P.lv) * 1.5)); }
    }
  }
  // ---------- 奇遇：隔一阵地图上冒出一处 ----------
  const EVK = { mai: '灵脉', nest: '兽巢', hurt: '受伤的大家伙', rain: '灵果雨' };
  function spawnEvent() {
    const P = S.P, k = PICK(['mai', 'mai', 'nest', 'hurt', 'rain']);
    const p = freeTile((x, y) => { const d = Math.hypot(x - P.x, y - P.y); return d > sight() * 0.8 && d < sight() * 2.4 && S.mons.filter(m => m.boss).every(b => Math.hypot(b.x - x, b.y - y) > 5); });
    if (!p) return;
    const e = { id: S.nid++, k, x: p.x, y: p.y, el: zoneAt(p.x, p.y), life: 75 };
    if (k === 'nest') { for (let i = 0; i < 3; i++) S.items.push({ x: p.x + (i - 1) * 0.55, y: p.y + (i % 2) * 0.3, el: e.el, egg: e.id }); }
    if (k === 'rain') { for (let i = 0; i < 6; i++) { const x = p.x + (R() - 0.5) * 4, y = p.y + (R() - 0.5) * 4; if (tileAt(x, y) === T_FLOOR) S.items.push({ x, y, el: zoneAt(x, y), rain: e.id }); } e.life = 40; }
    if (k === 'hurt') {
      const want = P.lv + RI(4, 6); let key = null, bd = 1e9;
      for (const kk of MON_KEYS) { const sp = SPECIES[kk]; if (sp.named || sp.fly) continue; const d = want < sp.s[0] ? sp.s[0] - want : want > sp.s[1] ? want - sp.s[1] : 0; if (d < bd) { bd = d; key = kk; } }
      const m = mkMon(key, e.el, want, p.x, p.y); fillHp(m); m.hp = Math.round(m.hp * 0.32); m.beh = 'wander'; m.spd = 0.5; m.hurt = 1; S.mons.push(m); e.mid = m.id;
    }
    S.events.push(e);
    ev({ t: 'event', k, x: e.x, y: e.y, name: EVK[k] });
  }
  function eventTick(dt) {
    const P = S.P;
    S.tm.ev += dt;
    if (S.tm.ev > 55 && S.events.length < 2 && !S.B) { S.tm.ev = -R() * 25; spawnEvent(); }
    for (const e of S.events.slice()) {
      e.life -= dt;
      if (e.k === 'mai') {
        if (Math.hypot(e.x - P.x, e.y - P.y) < 1.3) {
          if (!e.on) { e.on = 15; e.acc = 0; ev({ t: 'mai' }); }
          e.acc += dt;
          if (e.acc >= 1) { e.acc -= 1; P.ling[e.el] += 1; P.hp = Math.min(pstat().hp, P.hp + pstat().hp * 0.05); gainExp(Math.round(expOf(P.lv) * 0.35)); ev({ t: 'maitick', x: P.x, y: P.y, el: e.el }); }
        }
        if (e.on) { e.on -= dt; if (e.on <= 0) { endEvent(e, true); continue; } }
      }
      if (e.k === 'hurt' && !S.mons.find(m => m.id === e.mid)) { endEvent(e, false); continue; }
      if ((e.k === 'nest' || e.k === 'rain') && !S.items.some(it => it.egg === e.id || it.rain === e.id)) { endEvent(e, true); continue; }
      if (e.life <= 0) { if (e.k === 'hurt') { const m = S.mons.find(q => q.id === e.mid); if (m && !visible(m.x, m.y)) S.mons = S.mons.filter(q => q !== m); } if (e.k === 'rain' || e.k === 'nest') S.items = S.items.filter(it => it.egg !== e.id && it.rain !== e.id); endEvent(e, false); }
    }
  }
  function endEvent(e, got) {
    S.events = S.events.filter(q => q !== e);
    if (got) { S.stats.events++; goalHit('event', 1); ev({ t: 'evdone', k: e.k, name: EVK[e.k] }); }
  }
  // ---------- 每一蜕三个小目标 ----------
  const GOALS = {
    combo:  { d: n => `一口气连吞 ${n} 只`, n: [20, 25, 30, 35, 40] },
    tun:    { d: n => `用「吞」字收尾 ${n} 次`, n: [3, 4, 5, 5, 6] },
    big:    { d: () => '吞下一只比你大 2 以上的', n: [1, 1, 1, 1, 1] },
    cut:    { d: n => `打断对面蓄力 ${n} 次`, n: [2, 3, 3, 4, 4] },
    escape: { d: () => '甩掉一次天敌', n: [1, 1, 1, 1, 1] },
    event:  { d: n => `拿下 ${n} 处奇遇`, n: [1, 2, 2, 2, 2] },
    omen:   { d: () => '吞下一只兆兽', n: [1, 1, 1, 1, 1] },
  };
  function makeGoals() {
    const keys = Object.keys(GOALS), pick = [];
    while (pick.length < 3) { const k = PICK(keys); if (!pick.includes(k)) pick.push(k); }
    S.goals = pick.map(k => ({ k, need: GOALS[k].n[S.stage - 1], n: 0, done: 0 }));
  }
  function goalHit() { return; }
  function goalHitOld(k, v) {
    for (const g of S.goals || []) {
      if (g.k !== k || g.done) continue;
      g.n = k === 'combo' ? Math.max(g.n, v) : g.n + v;
      if (g.n >= g.need) {
        g.n = g.need; g.done = 1; S.stats.goals++;
        const P = S.P; P.rage = Math.min(100, P.rage + 40);
        const eq = [P.inn, ...P.sk].filter(Boolean), pick = eq.length ? PICK(eq) : null;
        ev({ t: 'goal', d: goalText(g) });
        gainExp(Math.round(expOf(P.lv) * 4));
        if (pick) learn(pick, 2, '目标');
      }
    }
  }
  const goalText = g => GOALS[g.k].d(g.need);

  // ---------- 地图上的一帧 ----------
  let EV = [];
  const ev = e => EV.push(e);
  // inp: { jx, jy }（摇杆，-1..1）、{ goto:[x,y] }（点了地面）、{ chase:id }（点了一只）
  // ================= 第八版 · 扑咬：一个手势——按住瞄准，松手扑出去 =================
  // 一路上比你小的全吞；撞上差不多大的咬一口；撞上大的被它顶回来挨一口（它扑空了在喘、睡着了、被咬晕了除外）。
  // 扑劲三格：扑一次用一格，吞到一只回一格，不吞的时候慢慢回。肚子一直在饿。
  const pcMax = () => 3 + bon('chong');
  const pcRegen = () => 0.85 * (1 - 0.12 * partLv('hoof')) * (1 - 0.2 * bon('huijin'));
  function pRange() {
    const P = S.P, t = tileAt(P.x, P.y); let k = 1 + 0.12 * partLv('wing') + 0.15 * bon('yuan') + (jing('木') ? 0.05 : 0);
    if (partLv('fin') && isWet(t)) k *= 1 + 0.25 * partLv('fin');
    if (t === T_SAND) k *= 0.6;
    if (isWet(t) && !natSwim() && !partLv('wing') && !partLv('fin') && !bon('tang')) k *= 0.75;
    return viewCols() * 0.42 * k;
  }
  const mouthR = () => (pSize() * 0.4 + 0.25) * (1 + 0.15 * partLv('tails') + 0.15 * bon('kou') + (jing('金') ? 0.1 : 0));
  const isPrey = m => !m.boss && !m.stay && m.s <= S.P.lv - 1;
  const HUN = { max: 100 };
  const hunDrain = () => (1.4 + 0.3 * S.stage) * (1 - 0.12 * partLv('face')) * (1 - 0.2 * bon('nai'));
  const feed = v => { const P = S.P; P.hun = Math.min(HUN.max, (P.hun || 0) + v); };
  const gainCh = () => { const P = S.P; P.ch = Math.min(pcMax(), (P.ch || 0) + 1); };
  // 这一蜕的三段：长到第二段、第三段各挑一样吞噬之力；长满了霸主醒来
  const tiers = () => { const [a, b] = st().lv; return [a, Math.round(a + (b - a) / 3), Math.round(a + 2 * (b - a) / 3), b]; };
  function startPounce(tx, ty) {
    const P = S.P; if (P.pc || P.stunT > 0 || P.swal) return false;
    if ((P.ch || 0) < 1) { ev({ t: 'noch', x: P.x, y: P.y }); return false; }
    let dx = tx - P.x, dy = ty - P.y; const d = Math.hypot(dx, dy);
    if (d < 0.05) { dx = P.face; dy = 0; } else { dx /= d; dy /= d; }
    const R0 = pRange(), L = clamp(d, 0.6, R0);
    P.ch -= 1;
    P.pc = { t: 0, T: 0.08 + 0.17 * L / R0, sx: P.x, sy: P.y, ux: dx, uy: dy, L, ate: 0, amb: P.wasHid && S.time - (P.lastCover == null ? -9 : P.lastCover) < 0.6 ? 1 : 0 };
    P.inv = Math.max(P.inv, P.pc.T + 0.12 + 0.2 * bon('shen'));
    if (Math.abs(dx) > 0.15) P.face = dx > 0 ? 1 : -1;
    for (const m of S.mons) if (m.sleep && !m.boss && dist(m, P) < 1.2 && R() < 0.3) { m.sleep = 0; ev({ t: 'wake', id: m.id, x: m.x, y: m.y }); }
    S.stats.leapN = (S.stats.leapN || 0) + 1;
    ev({ t: 'pounce', ux: dx, uy: dy, L });
    return true;
  }
  function endPounce(wall) {
    const P = S.P, pc = P.pc; if (!pc) return; P.pc = null;
    const v = pc.L / pc.T * 0.16; P.vx = pc.ux * v; P.vy = pc.uy * v;
    if (pc.ate >= 3) { S.stats.multi = Math.max(S.stats.multi || 0, pc.ate); ev({ t: 'multi', n: pc.ate, x: P.x, y: P.y }); }
    if (wall) ev({ t: 'thud', x: P.x, y: P.y });
  }
  function pounceTick(dt) {
    const P = S.P, pc = P.pc; pc.t += dt;
    const k = Math.min(1, pc.t / pc.T), e = 1 - (1 - k) * (1 - k);
    const tx = pc.sx + pc.ux * pc.L * e, ty = pc.sy + pc.uy * pc.L * e, ok = pc.uy > 0.3 ? pCanDown : pCanWalk;
    const mx = moveBy(P, tx - P.x, 0, ok), my = moveBy(P, 0, ty - P.y, ok);
    if (!mx && !my && Math.hypot(tx - P.x, ty - P.y) > 0.04) { endPounce(1); return; }
    if (tileAt(P.x, P.y) === T_CLIFF && !(P.leapT > 0) && pc.uy > 0.3) { P.leapT = 0.3; S.stats.leaps = (S.stats.leaps || 0) + 1; ev({ t: 'leap', x: P.x, y: P.y }); }
    const R0 = mouthR();
    for (const q of S.fry) { if (q.dead || !fryEd(q)) continue; if (Math.hypot(q.x - P.x, q.y - P.y) < R0 + fSize(q) * 0.25) { eatFry(q); S._fd = 1; pc.ate++; gainCh(); } }
    for (const m of S.mons) {
      if (m.hp <= 0) continue;
      if (dist(m, P) > R0 + mSize(m) * 0.3) continue;
      if (isPrey(m)) { devour(m, 'gulp'); pc.ate++; gainCh(); continue; }
      if ((m.x - P.x) * pc.ux + (m.y - P.y) * pc.uy <= 0.05) continue;   // 背着它跳开：不算撞上
      biteMon(m, pc); endPounce(0); return;
    }
    if (k >= 1) endPounce(0);
  }
  // 咬一口：咬掉它几成气血看它比你大多少；它扑空了在喘、睡着、被你从草里扑出来，咬得狠
  function biteMon(m, pc) {
    const P = S.P, r = m.s - P.lv, soft = m.tired > 0 || m.sleep || m.stun > 0.2 || m.hp < mstat(m).hp * 0.3;
    const kx = pc ? pc.ux : (m.x - P.x), ky = pc ? pc.uy : (m.y - P.y), kk = Math.hypot(kx, ky) || 1;
    if (r >= 3 && !soft && !m.boss) {   // 太大了：咬不动，被它顶回来
      moveBy(P, -kx / kk * 0.7, -ky / kk * 0.7, pCanWalk); m.angry = 4; P.inv = 0;
      ev({ t: 'bounce', id: m.id, x: m.x, y: m.y }); hurtP(m, 0.5); P.inv = 0.6; return;
    }
    let pct = clamp(0.34 - 0.05 * r, 0.08, 0.6) * (1 + 0.12 * partLv('fang') + 0.15 * bon('ya')) * (form().atk || 1);
    let tag = '';
    if (m.sleep) { pct *= 2.5; m.sneak = 1; tag = 'sneak'; } else if (pc && pc.amb) { pct *= 2; tag = 'amb'; S.stats.ambush = (S.stats.ambush || 0) + 1; } else if (m.tired > 0) { pct *= 1.6; tag = 'tired'; }
    if (form().el && KE[form().el] === m.el) pct *= 1.2;
    // 霸主皮糙：它没喘、没晕的时候咬上去只掉一点，也打不断它；等它扑空了喘着再咬
    const open = !m.boss || m.tired > 0 || m.stun > 0.2;
    if (m.boss) { pct = (open ? (m.boss === 2 ? 0.055 : 0.065) : 0.018) * (1 + 0.12 * partLv('fang') + 0.15 * bon('ya')) * (form().atk || 1) * (tag === 'amb' ? 1.5 : 1); if (!open) tag = 'armor'; }
    if (m.stay) pct *= 0.5;
    const mx = mstat(m).hp, d = Math.max(1, Math.round(mx * pct));
    m.hp -= d; m.sleep = 0; m.angry = 9;
    if (open) m.stun = Math.max(m.stun || 0, (m.boss ? 0.3 : 0.45) + 0.35 * partLv('horn'));
    let cut = 0; if (open && m.atk && m.atk.ph === 'tele') { m.atk = null; m.cd = 1.4; cut = 1; S.stats.cuts++; }
    const sn = partLv('snake'); if (sn) m.pois = { n: 3, d: Math.max(1, Math.round(mx * 0.02 * sn)), acc: 0 };
    moveBy(m, kx / kk * 0.35, ky / kk * 0.35, t => mCanWalk(m, t)); moveBy(P, -kx / kk * 0.22, -ky / kk * 0.22, pCanWalk);
    P.lastFight = S.time; S.stats.bites = (S.stats.bites || 0) + 1;
    ev({ t: 'bite', id: m.id, x: m.x, y: m.y, d, pct, tag, cut, kill: m.hp <= 0 ? 1 : 0, boss: m.boss || 0 });
    if (m.hp <= 0) { m.hp = 1; devour(m, 'pounce'); gainCh(); gainCh(); }
  }
  // 你挨一口：掉几成看它比你大多少
  function hurtP(m, k) {
    const P = S.P; if (P.inv > 0 || S.dead) return 0;
    const r = m.s - P.lv; let pct = (m.boss ? (m.boss === 2 ? 0.22 : 0.2) : clamp(0.08 + 0.022 * r, 0.05, 0.3)) * k * DF().foeDmg * (m.hunter && isNight() ? 1.1 : 1);
    pct *= (1 - 0.1 * partLv('shell')) * (1 - 0.08 * bon('pi')) / (form().def || 1);
    const mx = pstat().hp, d = Math.max(1, Math.round(mx * pct));
    P.hp -= d; P.lastFight = S.time; P.inv = 0.7; S.stats.hitsTaken = (S.stats.hitsTaken || 0) + 1;
    ev({ t: 'hurt', d, x: P.x, y: P.y, id: m.id });
    if (P.hp <= 0) { P.hp = 0; S.dead = { by: mname(m), t: S.time }; ev({ t: 'dead' }); }
    return d;
  }
  function update(dt, inp) {
    EV = [];
    if (!S || S.dead || S.won) return EV;
    dt = Math.min(dt, 0.1);
    S.time += dt;
    const P = S.P; inp = inp || {};
    if (P.ch == null) { P.ch = pcMax(); P.hun = HUN.max; }
    // 被吞进肚子：连点挣出来
    if (P.swal) { mapSwalTick(dt, inp); if (S.dead) return EV; }
    else if (inp.pounce) { if (startPounce(inp.pounce[0], inp.pounce[1])) P.goto = null; else if (!P.pc && !(P.stunT > 0)) P.goto = { x: inp.pounce[0], y: inp.pounce[1] }; }   // 没扑劲：走过去
    if (P.stunT > 0) P.stunT -= dt;
    // 扑劲慢慢回
    if (P.ch < pcMax() && !P.pc) { P.chT = (P.chT || 0) + dt; if (P.chT >= pcRegen()) { P.chT = 0; P.ch++; } } else P.chT = 0;
    const tw = tileAt(P.x, P.y);
    P.wade = isWet(tw) && !natSwim() && !partLv('wing') && !partLv('fin') && !bon('tang') ? 1 : 0;
    if (P.pc) pounceTick(dt);
    else if (!P.swal) {   // 扑完滑一小段；冰上滑得远
      const ice = tw === T_ICE, fr = ice ? 0.9 : 7;
      P.vx = (P.vx || 0) * Math.exp(-fr * dt); P.vy = (P.vy || 0) * Math.exp(-fr * dt);
      if (Math.hypot(P.vx, P.vy) > 0.03) { const ax = moveBy(P, P.vx * dt, 0, pCanWalk), ay = moveBy(P, 0, P.vy * dt, P.vy > 0 ? pCanDown : pCanWalk); if (!ax) P.vx *= -0.3; if (!ay) P.vy *= -0.3; }
      P.slide = ice && Math.hypot(P.vx, P.vy) > 0.4 ? 1 : 0;
      if (P.goto && !(P.stunT > 0)) {
        const dx = P.goto.x - P.x, dy = P.goto.y - P.y, dd = Math.hypot(dx, dy);
        if (dd < 0.12) P.goto = null;
        else { const v = Math.min(dd, pSpeed() * 0.7 * terrK(tw) * (P.wade ? 0.6 : 1) * dt); const ax = moveBy(P, dx / dd * v, 0, pCanWalk), ay = moveBy(P, 0, dy / dd * v, dy > 0 ? pCanDown : pCanWalk); if (!ax && !ay) P.goto = null; if (Math.abs(dx) > 0.1) P.face = dx > 0 ? 1 : -1; P.walk = 1; }
      }
    }
    if (P.leapT > 0) { P.leapT -= dt; moveBy(P, 0, baseSpd() * 3 * dt, pCanDown); if (P.leapT <= 0 && tileAt(P.x, P.y) === T_CLIFF) P.leapT = 0.05; }
    P.moving = P.pc || P.goto ? 1 : 0; if (!P.moving) P.still = (P.still || 0) + dt; else P.still = 0;
    terrainTick(dt, tw, P.moving);
    if (P.inv > 0) P.inv -= dt;
    // 灵果、灵泉
    for (let i = S.items.length - 1; i >= 0; i--) { const it = S.items[i]; if (Math.hypot(it.x - P.x, it.y - P.y) < 0.45 + pSize() * 0.2) eatItem(i); }
    const tt = tileAt(P.x, P.y);
    if (tt === T_SPRING) { const s2 = S.springs.find(q => q.x === Math.floor(P.x) && q.y === Math.floor(P.y)); if (s2 && s2.cd <= 0 && P.hp < pstat().hp) { P.hp = pstat().hp; s2.cd = 80; ev({ t: 'spring', x: s2.x + 0.5, y: s2.y + 0.5 }); } }
    for (const s2 of S.springs) if (s2.cd > 0) s2.cd -= dt;
    // 妖物
    fryUpdate(dt);
    for (const m of S.mons) monUpdate(m, dt);
    if (S._fd) { S._fd = 0; S.fry = S.fry.filter(q => !q.dead); }
    if (S.mons.some(m => m.hp <= 0)) S.mons = S.mons.filter(m => m.hp > 0);
    if (S.dead) return EV;
    // 饿：一直往下掉，吃东西补；饿空了掉血（掉到两成就不掉了）
    const mx = pstat().hp;
    P.hun = Math.max(0, (P.hun == null ? HUN.max : P.hun) - hunDrain() * dt);
    if (P.hun <= 0) { if (P.hp > mx * 0.2) P.hp = Math.max(mx * 0.2, P.hp - mx * 0.03 * dt); P.starve = (P.starve || 0) + dt; if (P.starve > 2) { P.starve = 0; ev({ t: 'starve', x: P.x, y: P.y }); } }
    else if (S.time - P.lastFight > 2 && P.hun > 35) P.hp = Math.min(mx, P.hp + mx * 0.025 * (1 + 0.5 * bon('hui')) * (S.omen && S.omen.k === 'han' ? 0.5 : 1) * dt);
    // 补妖物、补灵果、换掉太小的
    S.tm.spawn += dt; if (S.tm.spawn > 1.1) { S.tm.spawn = 0; if (S.mons.length < popTarget()) spawn(false); }
    S.tm.fry = (S.tm.fry || 0) + dt; if (S.tm.fry > (S.omen && S.omen.k === 'rang' ? 0.25 : 0.55)) { S.tm.fry = 0; if (S.fry.length < fryTarget()) spawnFlock(false, S.omen && S.omen.k === 'shui' && R() < 0.5); }
    S.tm.item += dt; if (S.tm.item > 6) { S.tm.item = 0; if (S.items.length < itemTarget()) spawnItem(false); }
    S.tm.cull += dt; if (S.tm.cull > 3) { S.tm.cull = 0; for (const m of S.mons) if (!m.boss && ((m.s <= P.lv - 9 && R() < 0.3) || m.leave) && !visible(m.x, m.y)) m.hp = 0; S.mons = S.mons.filter(m => m.hp > 0);
      for (const q of S.fry) if (q.s <= P.lv - 10 && !visible(q.x, q.y) && R() < 0.4) q.dead = 1; S.fry = S.fry.filter(q => !q.dead);
      const live = {}; for (const q of S.fry) live[q.f] = 1; S.flocks = S.flocks.filter(f => live[f.id]); }
    S.tm.seen += dt; if (S.tm.seen > 0.2) { S.tm.seen = 0; updateSeen(); }
    hunterTick(dt); eventTick(dt); clockTick(dt); omenTick(dt); markTick(dt); cacheTick();
    if (P.cN && S.time - P.cT > comboWin()) P.cN = 0;
    // 长满了：这一蜕的霸主醒了（五蜕的凶兽一直醒着）
    if (!S.ready && S.stage < 5 && P.lv >= st().lv[1]) { S.ready = true; S.readyT = S.time; const b = S.mons.find(m => m.boss === 1); if (b) { b.sleep = 0; b.awake = 1; } ev({ t: 'bossAwake', x: b ? b.x : P.x, y: b ? b.y : P.y }); }
    return EV;
  }
  // 被巴蛇、饕餮吞进肚子：三秒多里连点十来下挣出来，挣出来它晕、喘；挣不出来掉一大口
  function mapSwalTick(dt, inp) {
    const P = S.P, w = P.swal, m = S.mons.find(q => q.id === w.id);
    if (!m) { P.swal = null; return; }
    P.x = m.x; P.y = m.y - 0.1;
    if (inp.mash || inp.pounce) { w.n++; ev({ t: 'mash', n: w.n, need: w.need }); }
    if (inp.automash) { w.ac = (w.ac || 0) + dt; while (w.ac > 1 / 5) { w.ac -= 1 / 5; w.n++; } }
    w.t -= dt; const mx = pstat().hp;
    P.hp -= mx * (m.boss === 2 ? 0.06 : 0.045) * dt; P.lastFight = S.time;
    if (P.hp <= 0) { P.hp = 0; S.dead = { by: mname(m), t: S.time }; P.swal = null; ev({ t: 'dead' }); return; }
    if (w.n >= w.need) { P.swal = null; m.stun = 2; m.tired = 2.5; m.atk = null; m.cd = 2; P.inv = 1; const a = R() * 6.28; moveBy(P, Math.cos(a) * 1.2, Math.sin(a) * 1.2, pCanWalk); S.stats.bursts = (S.stats.bursts || 0) + 1; ev({ t: 'burst', id: m.id, x: m.x, y: m.y, name: mname(m) }); }
    else if (w.t <= 0) { P.swal = null; P.inv = 0; hurtP(m, 2.4); P.inv = 1.2; moveBy(P, 1.2, 0.3, pCanWalk); ev({ t: 'spat', id: m.id, x: m.x, y: m.y, name: mname(m) }); }
  }
  // ---------- 地形的玩法 ----------
  function terrainTick(dt, tw, jm) {
    const P = S.P, mx = pstat().hp;
    // 藏身：在芦苇、林子里待过 0.3 秒，凶的看不见你（贴脸了还是看得见）；刚从里面出来那一下扑出去算伏击
    if (isCover(tw)) { P.hideT = (P.hideT || 0) + dt; P.lastCover = S.time; } else P.hideT = 0;
    P.hide = isCover(tw) && P.hideT > 0.3 ? 1 : 0;
    if (P.hide) P.wasHid = 1; else if (S.time - (P.lastCover == null ? -9 : P.lastCover) > 0.6) P.wasHid = 0;
    // 河：水往下游推你（瀑布那一段推得猛）；会水的推得轻
    if (tw === T_RIVER && !P.brawl) {
      const i = idx(Math.floor(P.x), Math.floor(P.y)), f = S.flow && S.flow[i];
      if (f) { const [fx, fy] = DIR8[f - 1], k = Math.hypot(fx, fy), push = baseSpd() * 0.32 * (S.deco[i] === 1 ? 2.6 : 1) * (natSwim() || partLv('fin') ? 0.5 : 1) * dt; moveBy(P, fx / k * push, 0, pCanWalk); moveBy(P, 0, fy / k * push, pCanWalk); }
    }
    // 赤水：烫，每秒掉 3%（掉到一成就不掉了），火的形态不怕；站在里面攒火灵
    if (tw === T_LAVA) {
      if (form().el !== '火' && P.hp > mx * 0.1) { P.hp = Math.max(mx * 0.1, P.hp - mx * 0.03 * dt); P.lastFight = S.time; }
      P.lavaT = (P.lavaT || 0) + dt; if (P.lavaT > 1.2) { P.lavaT = 0; P.ling['火'] += 1; ev({ t: 'lava', x: P.x, y: P.y, hurt: form().el !== '火' ? 1 : 0 }); }
    }
    // 流沙（四蜕）：站着不动就往下陷，陷住了掉血；动起来慢慢拔出来
    if (tw === T_SAND && S.stage === 4 && !P.brawl) {
      if (jm < 0.05) P.sinkT = (P.sinkT || 0) + dt; else P.sinkT = Math.max(0, (P.sinkT || 0) - dt * 2);
      if (P.sinkT > 1.2 && P.hp > mx * 0.2) { P.hp = Math.max(mx * 0.2, P.hp - mx * 0.02 * dt); P.sinkAcc = (P.sinkAcc || 0) + dt; if (P.sinkAcc > 1) { P.sinkAcc = 0; ev({ t: 'sink', x: P.x, y: P.y }); } }
    } else P.sinkT = 0;
  }
  // ---------- 名山大川 ----------
  function reveal() { S.seen.fill(1); ev({ t: 'reveal' }); }
  function spawnFlockAt(x, y, key, want) {
    const P = S.P, sp = SPECIES[key], f = { id: S.nid++, sp: key, s: want, x, y, tx: x, ty: y, t: 0, scare: 0, el: zoneAt(x, y) };
    S.flocks.push(f); const n = RI(sp.flock[0], sp.flock[1]), rad = 0.35 + Math.sqrt(n) * 0.22;
    for (let i = 0; i < n; i++) { const a = i / n * 6.283 + R() * 0.6, rr = rad * (0.4 + R() * 0.6); S.fry.push({ id: S.nid++, f: f.id, sp: key, el: f.el, s: clamp(want + RI(-1, 1), 1, Math.max(1, P.lv - 2)), x: x + Math.cos(a) * rr * 0.5, y: y + Math.sin(a) * rr * 0.5, a, rr, w: (R() < 0.5 ? -1 : 1) * (0.3 + R() * 0.4), face: R() < 0.5 ? 1 : -1, suck: 0 }); }
  }
  function markTick(dt) {
    const P = S.P; if (!S.marks) return;
    if (S.peace > 0) S.peace -= dt;
    const mx = pstat().hp;
    for (const mk of S.marks) {
      if (mk.cd > 0) mk.cd -= dt;
      if (!mk.seen && visible(mk.x, mk.y)) { mk.seen = 1; ev({ t: 'markSeen', id: mk.id, x: mk.x, y: mk.y }); }
      if (mk.k === 'feast') {   // 青丘：灌灌老往这儿扎堆
        mk.acc = (mk.acc || 0) + dt;
        if (mk.acc > 5) { mk.acc = 0; let k = 0; for (const q of S.fry) if (Math.hypot(q.x - mk.x, q.y - mk.y) < 3) k++; if (k < 10) spawnFlockAt(mk.x + (R() - 0.5) * 2, mk.y + (R() - 0.5) * 2, 'guanguan', Math.max(1, P.lv - RI(2, 4))); }
      }
      const inside = Math.hypot(mk.x - P.x, mk.y - P.y) < mk.r + pSize() * 0.15 && !P.brawl;
      if (mk.k === 'bath' && inside) {   // 汤谷：泡着回血、攒木灵
        P.hp = Math.min(mx, P.hp + mx * 0.06 * dt); mk.acc = (mk.acc || 0) + dt;
        if (mk.acc > 2 && (mk.ling || 0) < 12) { mk.acc = 0; mk.ling = (mk.ling || 0) + 1; P.ling['木'] += 1; ev({ t: 'maitick', x: P.x, y: P.y, el: '木' }); }
      }
      if (!inside) { mk.in = 0; continue; }
      if (mk.in) continue; mk.in = 1;
      const first = !mk.done; let did = first;
      switch (mk.k) {
        case 'zhaoyao': if (first) reveal(); if (!(mk.cd > 0)) { P.hp = mx; mk.cd = 90; did = 1; } break;
        case 'peace': if (first) { S.peace = 90; const h = S.mons.find(q => q.id === S.hunter); if (h) h.life = Math.min(h.life, 0.1); for (const m of S.mons) { m.chase = 0; } } break;
        case 'climb': if (first) { gainExp(Math.round(needOf(P.lv) * 0.4)); reveal(); } break;
        case 'clock': if (!(mk.cd > 0)) { const Z = ZHULONG, c = Z.day + Z.night, t = (S.clock || 0) % c; S.clock += isNight() ? c - t : Z.day - t; mk.cd = 100; did = 1; } break;
        case 'undying': if (first) P.undying = S.stage; break;
        case 'eggs': if (first) { P.hp = mx; for (let i = 0; i < 3; i++) S.items.push({ x: mk.x + (i - 1) * 0.6, y: mk.y + 0.5 + (i % 2) * 0.3, el: zoneAt(mk.x, mk.y), egg: -1 }); } break;
        case 'whirl': if (!(mk.cd > 0)) {   // 大壑：冲到最远、凶兽还在的那座岛
          const gs = S.mons.filter(m => m.boss === 2).sort((a, b) => dist(b, P) - dist(a, P)), g = gs[0];
          const tgt = g ? { x: g.home.x + (S.n / 2 - g.home.x) * 0.25, y: g.home.y + (S.n / 2 - g.home.y) * 0.25 } : { x: S.n / 2, y: S.n / 2 };
          const p = nearTile(tgt.x, tgt.y, t => isLandT(t)); if (p) { const ox = P.x, oy = P.y; P.x = p.x; P.y = p.y; P.inv = Math.max(P.inv, 1.5); P.path = null; P.chase = 0; mk.cd = 4; mk.in = 0; ev({ t: 'whirl', ox, oy, x: P.x, y: P.y }); updateSeen(); }
          did = 1; } break;
      }
      if (first) { mk.done = 1; S.stats.marks = (S.stats.marks || 0) + 1; }
      ev({ t: 'mark', id: mk.id, k: mk.k, first: first ? 1 : 0, did: did ? 1 : 0, x: mk.x, y: mk.y });
      if (first) atlasCheck();
    }
  }
  // ---------- 云底下的东西：残卷、宝穴、骸骨 ----------
  function placeCaches() {
    S.caches = []; S.atlasDone = 0;
    const n = S.n, c = Math.floor(n / 2), reach = flood(c, c, t => t !== T_WALL && t !== T_DEEP && t !== T_CLIFF);
    for (const k of ['scroll', 'scroll', 'scroll', 'cave', 'cave', 'bones', 'bones']) for (let t = 0; t < 400; t++) {
      const p = freeTile(); if (!p) break;
      if (!reach[idx(Math.floor(p.x), Math.floor(p.y))] || Math.hypot(p.x - c, p.y - c) < n * 0.24) continue;
      if (S.caches.some(q => Math.hypot(q.x - p.x, q.y - p.y) < 4.5) || (S.marks || []).some(m => Math.hypot(m.x - p.x, m.y - p.y) < 3)) continue;
      S.caches.push({ id: S.nid++, k, x: p.x, y: p.y, got: 0 }); break;
    }
  }
  function bumpPart(id, add) {
    const P = S.P, before = P.pp[id] || 0, after = before + add; P.pp[id] = after;
    if (P.parts.indexOf(id) >= 0) { for (let k = 1; k < 3; k++) if (before < PART_LV[k] && after >= PART_LV[k]) ev({ t: 'part', id, lv: k + 1 }); return; }
    const need = P.pDecl[id] != null ? P.pDecl[id] + 40 : P.parts.length < PART_SLOTS ? PART_LV[0] : PART_LV[0] * 2;
    if (before < need && after >= need) { if (P.parts.length < PART_SLOTS) { P.parts.push(id); ev({ t: 'part', id, lv: partLv(id), grow: 1 }); } else if (!S.partOffer) { S.partOffer = id; ev({ t: 'partOffer', id }); } }
  }
  function cacheTick() {
    const P = S.P; if (!S.caches) return;
    for (const q of S.caches) {
      if (q.got || Math.hypot(q.x - P.x, q.y - P.y) > 0.5 + pSize() * 0.2) continue;
      q.got = 1; S.stats.caches = (S.stats.caches || 0) + 1;
      let part = null;
      if (q.k === 'cave') { for (let i = 0; i < 3; i++) { const x = q.x + (R() - 0.5) * 1.6, y = q.y + (R() - 0.5) * 1.6; if (isLandT(tileAt(x, y))) S.items.push({ x, y, el: zoneAt(x, y) }); } P.ling[zoneAt(q.x, q.y)] += 3; P.hp = Math.min(pstat().hp, P.hp + pstat().hp * 0.2); }
      if (q.k === 'bones') { part = P.parts.length ? PICK(P.parts) : PICK(Object.keys(PARTS)); bumpPart(part, 25); }
      const n = S.caches.filter(c => c.k === 'scroll' && c.got).length;
      ev({ t: 'cache', k: q.k, x: q.x, y: q.y, n, part });
      if (q.k === 'scroll') atlasCheck();
    }
  }
  // 这一蜕的两处名山都走到了、三张残卷都捡齐了：这一蜕的山海图全了
  function atlasCheck() {
    if (S.atlasDone || !S.marks || !S.marks.length || !S.caches) return;
    if (!S.marks.every(m => m.done) || S.caches.filter(c => c.k === 'scroll' && c.got).length < 3) return;
    S.atlasDone = S.stage; S.stats.atlas = (S.stats.atlas || 0) + 1;
    S.boonQ = (S.boonQ || 0) + 1; gainExp(Math.round(needOf(S.P.lv) * 0.35));
    ev({ t: 'atlas', st: S.stage }); ev({ t: 'boon' });
  }
  function eatItem(i) {
    const P = S.P, it = S.items[i]; S.items.splice(i, 1);
    if (it.egg) {   // 兽巢的蛋：大补，第一颗吞下去母兽就回来了
      P.ling[it.el] += 2; P.hp = Math.min(pstat().hp, P.hp + pstat().hp * 0.15);
      ev({ t: 'egg', x: it.x, y: it.y, el: it.el });
      gainExp(Math.round(expOf(P.lv) * 1.6));
      const e = S.events.find(q => q.id === it.egg);
      if (e && !e.mother) { e.mother = 1; const want = P.lv + 3; let key = null, bd = 1e9; for (const k of MON_KEYS) { const sp = SPECIES[k]; if (sp.named || sp.beh !== 'hunt') continue; const d = want < sp.s[0] ? sp.s[0] - want : want > sp.s[1] ? want - sp.s[1] : 0; if (d < bd) { bd = d; key = k; } } const p = freeTile((x, y) => { const d = Math.hypot(x - e.x, y - e.y); return d > 3 && d < 6; }); if (key && p) { const m = mkMon(key, e.el, want, p.x, p.y); m.hunter = 1; m.life = 25; m.beh = 'hunt'; fillHp(m); S.mons.push(m); if (!S.hunter) S.hunter = m.id; ev({ t: 'mother', name: mname(m), s: m.s, x: m.x, y: m.y }); } }
      return;
    }
    P.hp = Math.min(pstat().hp, P.hp + pstat().hp * 0.12); P.ling[it.el] += 1;
    ev({ t: 'item', x: it.x, y: it.y, el: it.el });
    gainExp(Math.round(expOf(P.lv - 3) * (it.rain ? 1 : 0.6)));
  }
  // ---------- 妖物在地图上 ----------
  function isHostile(m) {
    const P = S.P, r = relOf(m);
    if (m.boss) return dist(m, P) <= 2.2 && Math.hypot(P.x - m.home.x, P.y - m.home.y) <= 5;
    if (S.peace > 0) return false;
    if (m.stay) return !m.sleep && dist(m, P) < 1.8;
    if (m.hunter) return P.inv <= 0;
    if (m.hurt || m.sleep || m.leave || m.brawled) return false;
    if (m.bored > 0) return false;
    if (m.beh === 'hunt') return r >= -1;
    return false;
  }
  // ---------- 食物链：异兽不追你的时候，也吃比它小的；吃多了会长、会撑 ----------
  function findPrey(m, dt) {
    if (m.full > 0) return null;
    let q = m.prey ? (m.prey.k === 'f' ? S.fry.find(x => x.id === m.prey.id && !x.dead) : S.mons.find(x => x.id === m.prey.id && x.hp > 0)) : null;
    if (q && Math.hypot(q.x - m.x, q.y - m.y) > 4) q = null;
    if (q) return q;
    m.prey = null; m.ft = (m.ft == null ? R() * 2.5 : m.ft) - dt; if (m.ft > 0) return null; m.ft = 2.5;
    if (m.hungry == null) m.hungry = R() < 0.5 ? 1 : 0; if (!m.hungry) return null;
    let best = null, bd = 3;
    for (const f of S.flocks) {
      if (Math.hypot(f.x - m.x, f.y - m.y) > 4 || f.s > m.s - 2) continue;
      for (const x of S.fry) if (x.f === f.id && !x.dead && !x.suck) { const dd = Math.hypot(x.x - m.x, x.y - m.y); if (dd < bd) { bd = dd; best = x; } }
    }
    if (best) { m.prey = { k: 'f', id: best.id }; return best; }
    if (m.beh === 'hunt' && R() < 0.3) for (const x of S.mons) {
      if (x === m || x.boss || x.hunter || x.s > m.s - 3 || x.hp <= 0) continue;
      const dd = Math.hypot(x.x - m.x, x.y - m.y); if (dd < 2.5 && dd < bd) { bd = dd; best = x; }
    }
    if (best) { m.prey = { k: 'm', id: best.id }; return best; }
    return null;
  }
  function monEat(m, q) {
    m.prey = null; m.fed = (m.fed || 0) + 1;
    let nm;
    if (q.f !== undefined) { q.dead = 1; S._fd = 1; nm = SPECIES[q.sp].n; }
    else { q.hp = 0; nm = mname(q); m.fed += 2; }
    const cap = Math.min((spOf(m).s ? spOf(m).s[1] : m.s) + 4, st().lv[1] + 6);
    let grew = 0; if (m.fed >= 3 * ((m.grew || 0) + 1) && m.s < cap) { m.s++; m.grew = (m.grew || 0) + 1; grew = 1; m.hp = mstat(m).hp; }
    if (m.fed >= 6 && !(m.full > 0) && !m.wasFull) { m.full = 12; m.wasFull = 1; }
    if (visible(m.x, m.y)) ev({ t: 'meat', id: m.id, x: m.x, y: m.y, name: mname(m), prey: nm, grew, full: m.full > 0 ? 1 : 0 });
  }
  // ---------- 异兽打你：先蹲下发红光（锁定你的位置），再扑过去；扑空了喘一下（这时候咬它最狠）----------
  // 霸主还会：震（脚下一圈）、各自的绝活（老蟾舌卷、枭阳大笑、巴蛇和饕餮吞你、夔落雷、刑天连扑）
  const SIGK = { sheju: 'tongue', xiao: 'roar', tunxiang: 'swallow', yingti: 'lunge', xingtian: 'triple', kui: 'thunder', xiangliu: 'slam', dijiang: 'roar', taotie: 'swallow' };
  function canAttack(m) {
    const P = S.P;
    if (m.sleep || isPrey(m) || P.swal) return false;
    if (S.peace > 0 && !m.boss) return false;
    if (m.boss === 1) return !!(m.awake || m.angry);
    if (m.boss === 2) return Math.hypot(P.x - m.home.x, P.y - m.home.y) < 7 || !!m.angry;
    if (m.stay) return dist(m, P) < 2.4;
    if (m.hunter || m.angry) return true;
    if (m.beh === 'wander' && m.s >= P.lv + 1 && dist(m, P) < 2.2) return true;   // 你凑太近了：比你大的会护食
    return m.beh === 'hunt';
  }
  const atkRange = m => 1.3 + mSize(m) * 0.45 + (m.boss ? 1.4 : 0);
  function startAtk(m) {
    const P = S.P; let k = 'lunge';
    if (m.boss) { const sig = SIGK[m.boss === 1 ? BOSS_SIG[m.bst] : m.sp] || 'lunge', r = R(); k = r < 0.4 ? 'lunge' : r < 0.68 ? 'slam' : sig; }
    const boss = !!m.boss, T = { lunge: boss ? 0.8 : 0.65, slam: 0.95, tongue: 0.85, roar: 0.9, swallow: 0.85, thunder: 0.75, triple: 0.55 }[k] * (m.hunter && isNight() ? 0.9 : 1);
    m.atk = { k, ph: 'tele', t: T, T, tx: P.x, ty: P.y, r: k === 'slam' ? 1.6 + mSize(m) * 0.35 : k === 'roar' ? 2.6 + mSize(m) * 0.3 : 1.1, n: k === 'thunder' || k === 'triple' ? 3 : 1 };
    if (Math.abs(P.x - m.x) > 0.05) m.face = P.x > m.x ? 1 : -1;
    ev({ t: 'tele', id: m.id, k, x: m.x, y: m.y, boss: m.boss || 0 });
  }
  function atkDone(m, missed) {
    m.atk = null; m.cd = m.boss ? 1.6 + R() * 1.0 : 2.2 + R() * 1.2;
    if (missed) { m.tired = m.boss ? 1.4 : 1.1; if (dist(m, S.P) < 4) S.stats.dodge2 = (S.stats.dodge2 || 0) + 1; ev({ t: 'tired', id: m.id, x: m.x, y: m.y }); }
    if (m.boss === 1 && m.bst === 4 && m.hp < mstat(m).hp) { const h = Math.round(mstat(m).hp * 0.06); m.hp = Math.min(mstat(m).hp, m.hp + h); ev({ t: 'fheal', id: m.id, x: m.x, y: m.y, d: h }); }   // 窫窳婴啼：回一点
  }
  function atkTick(m, dt, d) {
    const P = S.P, a = m.atk;
    if (a.ph === 'tele') {
      a.t -= dt; if (Math.abs(P.x - m.x) > 0.05) m.face = P.x > m.x ? 1 : -1;
      if (a.k === 'thunder') { if (a.t > a.T * 0.35) { a.tx = P.x; a.ty = P.y; } }   // 落雷：最后三分之一秒才定下来
      if (a.t > 0) return;
      if (a.k === 'lunge' || a.k === 'swallow' || a.k === 'triple') {
        const dx = a.tx - m.x, dy = a.ty - m.y, dd = Math.hypot(dx, dy) || 1;
        a.ph = 'go'; a.ux = dx / dd; a.uy = dy / dd; a.L = Math.min(dd + 0.9, 2.6 + mSize(m) * 0.8); a.g = 0; a.v = a.L / 0.24; return;
      }
      if (a.k === 'slam') { const hit = d < a.r + pSize() * 0.25; ev({ t: 'slam', id: m.id, x: m.x, y: m.y, r: a.r, hit: hit ? 1 : 0 }); if (hit) hurtP(m, 0.9); atkDone(m, !hit); return; }
      if (a.k === 'roar') { const hit = d < a.r; ev({ t: 'roar', id: m.id, x: m.x, y: m.y, r: a.r, hit: hit && P.inv <= 0 ? 1 : 0 }); if (hit && P.inv <= 0) { P.stunT = 1.1; hurtP(m, 0.3); } atkDone(m, !hit); return; }
      if (a.k === 'tongue') {
        const dx = a.tx - m.x, dy = a.ty - m.y, dd = Math.hypot(dx, dy) || 1, ux = dx / dd, uy = dy / dd, L = 4.2, px = P.x - m.x, py = P.y - m.y, along = px * ux + py * uy, off = Math.abs(px * uy - py * ux);
        const hit = along > 0 && along < L && off < 0.55 + pSize() * 0.3 && P.inv <= 0;
        ev({ t: hit ? 'tongued' : 'tonguemiss', id: m.id, x: m.x, y: m.y, ux, uy });
        if (hit) { const nx = m.x + ux * (mSize(m) * 0.35 + 0.3), ny = m.y + uy * (mSize(m) * 0.35 + 0.3); if (!blocked(nx, ny, 0.28, pCanWalk)) { P.x = nx; P.y = ny; } P.pc = null; P.stunT = 0.6; hurtP(m, 0.8); }
        atkDone(m, !hit); return;
      }
      if (a.k === 'thunder') { const hit = Math.hypot(P.x - a.tx, P.y - a.ty) < a.r + pSize() * 0.2; ev({ t: 'thunder', id: m.id, x: a.tx, y: a.ty, r: a.r, hit: hit && P.inv <= 0 ? 1 : 0 }); if (hit) hurtP(m, 0.7); a.n--; if (a.n > 0) { a.t = a.T = 0.6; a.tx = P.x; a.ty = P.y; return; } atkDone(m, true); return; }
    }
    if (a.ph === 'go') {
      const step = Math.min(a.v * dt, a.L - a.g); a.g += step;
      const mv = moveBy(m, a.ux * step, 0, t => mCanWalk(m, t)) + moveBy(m, 0, a.uy * step, t => mCanWalk(m, t));
      if (Math.abs(a.ux) > 0.2) m.face = a.ux > 0 ? 1 : -1;
      if (dist(m, P) < mSize(m) * 0.32 + pSize() * 0.3 && P.inv <= 0 && !P.swal) {
        if (a.k === 'swallow') { P.swal = { id: m.id, t: 3.2, n: 0, need: m.sp === 'taotie' ? 13 : 10 }; P.pc = null; S.stats.swallowed = (S.stats.swallowed || 0) + 1; ev({ t: 'swallowed', id: m.id, name: mname(m), need: P.swal.need }); atkDone(m, false); m.cd = 4; return; }
        hurtP(m, 1); const k = dist(m, P) || 1; moveBy(P, (P.x - m.x) / k * 0.6, (P.y - m.y) / k * 0.6, pCanWalk);
        atkDone(m, false); return;
      }
      if (a.g >= a.L - 0.01 || !mv) {
        if (a.k === 'triple' && --a.n > 0) { a.ph = 'tele'; a.t = a.T = 0.45; a.tx = P.x; a.ty = P.y; return; }
        atkDone(m, true);
      }
    }
  }
  function monUpdate(m, dt) {
    const P = S.P, d = dist(m, P);
    if (m.pois) { m.pois.acc += dt; if (m.pois.acc >= 1) { m.pois.acc -= 1; m.pois.n--; m.hp -= m.pois.d; ev({ t: 'pois', id: m.id, x: m.x, y: m.y, d: m.pois.d }); if (m.pois.n <= 0) m.pois = null; if (m.hp <= 0) { m.hp = 1; devour(m, 'pounce'); return; } } }
    if (m.bored > 0) m.bored -= dt;
    if (m.full > 0) m.full -= dt;
    if (m.angry > 0 && m.boss !== 2) { m.angry -= dt * (d > 7 ? 3 : 1); if (m.angry <= 0) { m.angry = 0; if (m.boss === 1 && !S.ready) { m.sleep = 1; m.x = m.home.x; m.y = m.home.y; m.hp = mstat(m).hp; } } }
    if (m.stun > 0) { m.stun -= dt; return; }
    if (m.atk) { atkTick(m, dt, d); return; }
    if (m.tired > 0) { m.tired -= dt; return; }
    if (m.cd > 0) m.cd -= dt;
    if (m.sleep) return;   // 睡着了：一动不动
    if (m.stay) { m.face = P.x > m.x ? 1 : -1; if (canAttack(m) && !(m.cd > 0)) startAtk(m); return; }   // 开明兽：守着门不挪窝
    if (d > farR() + 2 && !m.boss && !m.hunter && !m.omen) return;
    const base = baseSpd() * mWade(m) * (S.omen && S.omen.k === 'yi' && !m.omen ? 0.75 : 1) * (m.beh === 'hunt' && isNight() ? 1.08 : 1);
    let tx = null, ty = null, spd = 0;
    const sees = (P.hide && d > 1.4) ? false : m.hunter ? d <= sight() + 8 : m.boss ? d <= (m.awake || m.boss === 2 || m.angry ? 6 : 3) : d <= (relOf(m) >= 3 ? 4 : 5) * (viewCols() / 8) * (m.beh === 'hunt' && isNight() ? 1.25 : 1) * (m.omen ? 1.4 : 1);
    const agg = sees && canAttack(m) && !(m.bored > 0);
    if (agg && d < atkRange(m) && !(m.cd > 0)) { startAtk(m); return; }
    if (agg) {
      if (m.boss && Math.hypot(m.x - m.home.x, m.y - m.home.y) > 5) { tx = m.home.x; ty = m.home.y; spd = 0.5; }
      else {
        m.chase += dt;
        if (!m.boss && !m.hunter && !m.angry && m.chase > (relOf(m) >= 3 ? 5 : 7)) { m.chase = 0; m.bored = 6; }
        tx = P.x; ty = P.y; spd = m.hunter ? 0.86 : m.boss ? 0.5 : { 0.5: 0.55, 1: 0.78, 1.5: 0.9 }[m.spd] || 0.78;
        if (d < atkRange(m) * 0.8) spd *= 0.3;   // 够近了：转着圈等扑劲回来
      }
    } else {
      m.chase = 0;
      const prey = m.boss || m.hunter || m.beh === 'timid' ? null : findPrey(m, dt);
      if (sees && isPrey(m) && d < 3.4) {   // 比你小的：见你就跑
        const k = Math.max(0.1, d); tx = m.x + (m.x - P.x) / k * 2; ty = m.y + (m.y - P.y) / k * 2; spd = { 0.5: 0.45, 1: 0.68, 1.5: 0.82 }[m.spd] || 0.68;
      } else if (prey) { tx = prey.x; ty = prey.y; spd = m.full > 0 ? 0.2 : 0.5; if (Math.hypot(prey.x - m.x, prey.y - m.y) < 0.45) monEat(m, prey); }
      else {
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
    const v = base * spd * dt * (m.full > 0 ? 0.5 : 1), ok = t => mCanWalk(m, t);
    let [ux, uy] = spd > 0.4 && dd > 1.5 ? dirTo(m, tx, ty, ok) : [dx / dd, dy / dd];
    const mv = moveBy(m, ux * Math.min(v, dd), uy * Math.min(v, dd), ok);
    if (!mv) m.ai.t = 0;
    if (Math.abs(ux) > 0.2) m.face = ux > 0 ? 1 : -1;
  }


  // ---------- 扑咬：明显打得过的，不进战斗，在地图上扑上去咬两三口就吞了 ----------
  const KF = (a, b) => a && b && KE[a] === b ? 1.2 : a && b && KE[b] === a ? 0.9 : 1;
  const ED = (atk, def) => atk * 1.2 / (1.2 + def / Math.max(1, atk));
  // 估一场：几秒咬死它、这几秒挨多少
  function fightEst(m) {
    const ps = pstat(), ms = mstat(m), pe = form().el;
    const my = ED(ps.atk * BAT.K * (1 + 0.12 * partLv('fang')), ms.def) * KF(pe, m.el) * 1.3 / BAT.pIv;
    const th = ED(ms.atk * BAT.K * fK(), ps.def) * KF(m.el, pe) * (1 - 0.1 * partLv('shell')) / (BAT.foeIv[m.spd] || 1.4);
    const t = Math.min(m.hp, ms.hp) / Math.max(0.1, my);
    return { t, cost: t * th };
  }
  // 比你大不到三级的（睡着的、打残了的再宽一级），又不是霸主、天敌：在地图上扑上去咬。气血不到三成就老老实实进战斗
  const brawlR = m => relOf(m) - (m.sleep ? 1 : 0) - (m.hp < mstat(m).hp * 0.5 ? 1 : 0);
  function canBrawl(m) {
    if (m.boss || m.hunter || (m.omen && m.beh === 'hunt')) return false;
    return brawlR(m) <= 2 && S.P.hp > pstat().hp * 0.3;
  }
  function startBrawl(m, first) {
    if (m.sleep) { m.sneak = 1; }
    const amb = !m.sleep && S.P.dashT <= 0 && S.P.wasHid && S.time - (S.P.lastCover == null ? -9 : S.P.lastCover) < 0.6;
    const P = S.P, e = fightEst(m), r = brawlR(m), n = clamp(2 + Math.max(0, r + 1) - (first ? 1 : 0), 2, 5);
    P.brawl = { id: m.id, n, k: 0, t: 0.1, hurt: e.cost * BAT.brawlK * (first ? 0.6 : 1), first: first ? 1 : 0, hp0: Math.min(m.hp, mstat(m).hp) };
    m.brawled = 1; m.chase = 0; m.sleep = 0; P.path = null; P.chase = 0; P.dashT = 0;
    if (Math.abs(m.x - P.x) > 0.05) P.face = m.x > P.x ? 1 : -1;
    S.stats.brawls = (S.stats.brawls || 0) + 1;
    ev({ t: 'brawl', id: m.id, x: m.x, y: m.y, first: P.brawl.first, n, name: mname(m), amb: amb ? 1 : 0 });
  }
  function brawlTick(dt) {
    const P = S.P, b = P.brawl, m = S.mons.find(q => q.id === b.id);
    if (!m || m.hp <= 0) { P.brawl = null; return; }
    b.t -= dt; if (b.t > 0) return;
    b.k++; b.t = 0.19;
    addRage(4);
    if (b.k === Math.ceil(b.n / 2) && b.hurt >= 1) { const h = Math.max(1, Math.round(b.hurt)); P.hp = Math.max(1, P.hp - h); P.lastFight = S.time; ev({ t: 'brawlhurt', d: h, x: P.x, y: P.y }); }
    if (b.k >= b.n) { P.brawl = null; m.brawled = 0; P.inv = Math.max(P.inv, 0.3); devour(m, 'pounce'); return; }
    const d = Math.max(1, Math.round(b.hp0 / b.n * (0.85 + R() * 0.3)));
    m.hp = Math.max(1, m.hp - d);
    ev({ t: 'bbite', id: m.id, x: m.x, y: m.y, d, k: b.k, n: b.n, first: b.first && b.k === 1 });
  }

  // ---------- 异兽现世，天下有变 ----------
  function nearTile(x, y, ok) {   // 离 (x,y) 最近的、ok 的格子中心
    const n = S.n; let best = null, bd = 1e9;
    for (let r = 0; r < 6 && !best; r++) for (let ty = Math.floor(y) - r; ty <= Math.floor(y) + r; ty++) for (let tx = Math.floor(x) - r; tx <= Math.floor(x) + r; tx++) {
      if (!inb(tx, ty) || !ok(tile(tx, ty))) continue; const d = Math.hypot(tx + 0.5 - x, ty + 0.5 - y); if (d < bd) { bd = d; best = { x: tx + 0.5, y: ty + 0.5 }; }
    }
    return best;
  }
  function countWater() { let k = 0; for (let i = 0; i < S.tiles.length; i++) if (S.tiles[i] === T_WATER || S.tiles[i] === T_RIVER) k++; return k; }
  function startOmen() {
    const P = S.P, wat = countWater(), lairs = S.mons.filter(m => m.boss);
    const keys = Object.keys(OMENS).filter(k => k !== S.omenLast && (wat >= 8 || (k !== 'shui' && k !== 'han')));
    const k = PICK(keys), O = OMENS[k];
    const p = freeTile((x, y) => { const d = Math.hypot(x - P.x, y - P.y); return d > sight() * 0.75 && d < sight() * 1.7 && lairs.every(b => Math.hypot(b.home.x - x, b.home.y - y) > 4); }) || freeTile();
    if (!p) return;
    const m = mkMon(O.sp, zoneAt(p.x, p.y), Math.max(2, P.lv + Math.max(0, O.up - (S.stage === 1 ? 2 : 0))), p.x, p.y);
    m.omen = k; m.beh = O.beh; m.spd = O.spd; fillHp(m); S.mons.push(m);
    const om = S.omen = { k, t: OMEN_DUR, T: OMEN_DUR, id: m.id, tiles: [], wt: 0 };
    S.omenLast = k; S.stats.omens = (S.stats.omens || 0) + 1;
    if (k === 'shui') {   // 池塘往外漫两格
      const n = S.n, near = new Uint8Array(n * n);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (S.tiles[idx(x, y)] === T_WATER || S.tiles[idx(x, y)] === T_RIVER) for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 5 && inb(x + dx, y + dy)) near[idx(x + dx, y + dy)] = 1;
      for (let i = 0; i < n * n; i++) if (near[i] && S.tiles[i] === T_FLOOR) { S.tiles[i] = T_FLOOD; om.tiles.push(i); }
      S.nWaterSt = -1; for (let i = 0; i < 6; i++) spawnFlock(false, 1);
    }
    if (k === 'han') {   // 水干了
      for (let i = 0; i < S.tiles.length; i++) if (S.tiles[i] === T_WATER || S.tiles[i] === T_RIVER) { om.orig = om.orig || {}; om.orig[i] = S.tiles[i]; S.tiles[i] = T_DRY; om.tiles.push(i); }
      S.nWaterSt = -1;
      for (const q of S.fry) if (SPECIES[q.sp].swim && !isWet(tileAt(q.x, q.y))) q.beach = 1;
    }
    if (k === 'yi') {   // 疫气：几团毒雾四处飘，一团跟着蜚
      om.clouds = [{ x: m.x, y: m.y, r: 1.8, fol: 1 }];
      for (let i = 0; i < 4; i++) { const a = R() * 6.28, d = 2 + R() * sight() * 1.2; om.clouds.push({ x: clamp(P.x + Math.cos(a) * d, 2, S.n - 2), y: clamp(P.y + Math.sin(a) * d, 2, S.n - 2), r: 1.4 + R() * 1.2, vx: (R() - 0.5) * 0.5, vy: (R() - 0.5) * 0.5 }); }
    }
    if (k === 'rang') {   // 大丰收：灵果下一场
      for (let i = 0; i < 10; i++) { const a = R() * 6.28, d = 1.5 + R() * sight(); const x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d; if (tileAt(x, y) === T_FLOOR) S.items.push({ x, y, el: zoneAt(x, y) }); }
    }
    ev({ t: 'omen', k, x: m.x, y: m.y, id: m.id });
  }
  function endOmen(got) {
    const om = S.omen; if (!om) return; S.omen = null;
    const k = om.k;
    if (k === 'shui') {   // 水退了：漫上来的地变回来，没游回去的鱼搁浅
      for (const i of om.tiles) if (S.tiles[i] === T_FLOOD) S.tiles[i] = T_FLOOR;
      for (const q of S.fry) if (SPECIES[q.sp].swim && !isWet(tileAt(q.x, q.y)) && tileAt(q.x, q.y) !== T_DEEP) { q.beach = 1; q.bt = 30; }
    }
    if (k === 'han') {
      for (const i of om.tiles) if (S.tiles[i] === T_DRY) S.tiles[i] = (om.orig && om.orig[i]) || T_WATER;
      for (const q of S.fry) { const t = tileAt(q.x, q.y); if (SPECIES[q.sp].swim) { if (isWet(t)) q.beach = 0; else q.bt = 25; } else if (isWet(t) && !SPECIES[q.sp].fly) { q.beach = 1; q.bt = 20; } }
      for (const m of S.mons) if (!mCanWalk(m, tileAt(m.x, m.y))) { const p = nearTile(m.x, m.y, t => mCanWalk(m, t)); if (p) { m.x = p.x; m.y = p.y; } }
    }
    S.nWaterSt = -1;
    const m = S.mons.find(q => q.id === om.id);
    if (m) { if (!visible(m.x, m.y)) m.hp = 0; else { m.omen = 0; m.leave = 1; m.beh = 'timid'; } S.mons = S.mons.filter(q => q.hp > 0); }
    ev({ t: 'omenEnd', k, got: got ? 1 : 0 });
  }
  function omenTick(dt) {
    if (S.tut) return;
    const P = S.P, om = S.omen;
    if (!om) {
      S.tm.omen = (S.tm.omen || 0) + dt;
      if (S.tm.omen > (S.stats.omens ? 150 : 70) && !S.B) { S.tm.omen = -R() * 60; startOmen(); }
      return;
    }
    om.t -= dt;
    const m = S.mons.find(q => q.id === om.id);
    if (om.k === 'yi') {   // 疫气飘：站在里面掉血（掉到两成五就不掉了）
      let inC = 0;
      for (const c of om.clouds) {
        if (c.fol && m) { c.x += (m.x - c.x) * Math.min(1, dt * 2); c.y += (m.y - c.y) * Math.min(1, dt * 2); }
        else { c.x += c.vx * dt; c.y += c.vy * dt; if (c.x < 2 || c.x > S.n - 2) c.vx *= -1; if (c.y < 2 || c.y > S.n - 2) c.vy *= -1; }
        if (Math.hypot(c.x - P.x, c.y - P.y) < c.r) inC = 1;
      }
      const mx = pstat().hp;
      if (inC && P.hp > mx * 0.25) { P.hp = Math.max(mx * 0.25, P.hp - mx * 0.012 * dt); P.lastFight = S.time; om.acc = (om.acc || 0) + dt; if (om.acc > 1) { om.acc = 0; ev({ t: 'miasma', x: P.x, y: P.y }); } }
    }
    if (om.k === 'bing') {   // 大兵：附近的异兽两两厮杀
      om.wt -= dt;
      if (om.wt <= 0) {
        om.wt = 1.1;
        const far = farR(), cand = S.mons.filter(q => !q.boss && !q.hunter && !q.omen && !q.brawled && q.hp > 0 && dist(q, P) < far);
        for (let tries = 0; tries < 8 && cand.length > 1; tries++) {
          const a = PICK(cand), b = cand.filter(q => q !== a && Math.hypot(q.x - a.x, q.y - a.y) < 3.5).sort((u, v) => Math.hypot(u.x - a.x, u.y - a.y) - Math.hypot(v.x - a.x, v.y - a.y))[0];
          if (!b) continue;
          const big = a.s >= b.s ? a : b, sm = big === a ? b : a, gap = big.s - sm.s;
          sm.hp -= mstat(sm).hp * clamp(0.45 + 0.1 * gap, 0.3, 1.1);
          big.hp = Math.max(1, big.hp - mstat(big).hp * clamp(0.35 - 0.05 * gap, 0.1, 0.5));
          big.war = sm.war = S.time; big.chase = 0; big.bored = 3;
          if (sm.hp <= 0) { sm.hp = 1; monEat(big, sm); }
          ev({ t: 'war', x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, vis: visible(a.x, a.y) ? 1 : 0 });
          break;
        }
      }
    }
    if (om.t <= 0) endOmen(false);
  }

  // ---------- 吞 ----------
  function devour(m, how) {
    const P = S.P, r = relOf(m), sp = spOf(m);
    m.hp = 0; S.mons = S.mons.filter(q => q !== m);
    let g = expOf(m.s);
    if (r < -4) g *= Math.pow(0.7, (-r - 4) / 2);
    if (r > 0) g *= 1 + 0.12 * r;
    if (!m.boss) g *= XK[S.stage - 1];
    if (m.boss === 1) g *= 6; if (m.boss === 2) g *= 4;
    if (how === 'tun') g *= 1.3;
    if (m.hunter) g *= 2;
    if (how === 'gulp' || how === 'pounce') { combo(); g *= comboK(); addRage(1.5); }
    if (m.omen && S.omen && S.omen.id === m.id) { g *= 3; S.stats.omenGot = (S.stats.omenGot || 0) + 1; goalHit('omen', 1); }
    if (m.sneak) { g *= 1.5; S.stats.sneaks = (S.stats.sneaks || 0) + 1; }
    if (m.fed >= 2) { g *= 1 + 0.1 * Math.min(5, m.fed); S.stats.steals = (S.stats.steals || 0) + 1; ev({ t: 'steal', x: m.x, y: m.y, n: m.fed }); }
    if (how === 'tun') goalHit('tun', 1);
    if (r >= 2) goalHit('big', 1);
    if (m.id === S.hunter) { S.hunter = 0; }
    const lw = skLv('lingwei'); if (lw) g *= 1 + 0.2 * potOf(lw);
    const ling = 1 + (r >= 0 ? 1 : 0) + (sp.named ? 3 : 0) + (m.boss === 1 ? 8 : 0) + (m.boss === 2 ? 10 : 0) + (how === 'tun' ? 1 : 0) + (m.omen ? 4 : 0);
    P.ling[m.el] += ling;
    const ms = mstat(m), mx = pstat().hp;
    const heal = (how === 'gulp' ? ms.hp * 0.3 : how === 'tun' ? ms.hp * 0.25 + mx * 0.05 : how === 'pounce' ? ms.hp * 0.1 + mx * 0.01 : ms.hp * 0.12 + mx * 0.02) * (lw ? 1.5 : 1);
    P.hp = Math.min(mx, P.hp + heal + (how === 'pounce' ? mx * 0.04 * partLv('arms') : 0));
    feed(m.boss ? 70 : how === 'pounce' ? 16 : 6 + Math.max(0, 4 + r));
    S.stats.kills++; if (how === 'gulp') S.stats.gulps++; if (how === 'tun') S.stats.tuns++; if (how === 'pounce') S.stats.pounces = (S.stats.pounces || 0) + 1;
    const key = m.boss === 2 ? m.sp : m.boss === 1 ? BOSSES[m.bst].id : m.sp;
    const first = !S.stats.eaten[key]; S.stats.eaten[key] = (S.stats.eaten[key] || 0) + 1;
    ev({ t: 'eat', id: m.id, x: m.x, y: m.y, how, name: mname(m), el: m.el, ling, s: m.s, boss: m.boss, key, first, sp: m.boss ? null : m.sp, omen: m.omen || 0, sneak: m.sneak || 0 });
    if (m.omen && S.omen && S.omen.id === m.id) { if (m.omen === 'rang') { S.boonQ = (S.boonQ || 0) + 1; ev({ t: 'boon' }); } endOmen(true); }
    if (m.boss !== 2) addPart(key, m.boss === 1 ? 'boss' : how);
    S.stats['x' + (m.boss ? 'b' : how)] = (S.stats['x' + (m.boss ? 'b' : how)] || 0) + g;
    gainExp(Math.round(g));
    if (m.boss === 1) { S.bossDone = true; S.ready = true; S.stats.bosses++; S.stats.bossT = (S.stats.bossT || 0) + (S.time - (S.readyT || S.time)); ev({ t: 'bossDown', name: mname(m) }); }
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
      const ti = tiers().indexOf(P.lv); if (ti === 1 || ti === 2) { S.boonQ = (S.boonQ || 0) + 1; ev({ t: 'tier', n: ti + 1 }); ev({ t: 'boon' }); }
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
  function startBattle(m, first) {
    const P = S.P, foes = [m];
    if (!m.boss) for (const q of S.mons) {
      if (foes.length >= (S.stage === 1 ? 2 : BAT.maxFoes)) break;
      if (q === m || q.boss || q.hp <= 0 || gulpable(q) || q.sleep || q.brawled) continue;
      if ((q.sp === m.sp && dist(q, m) < 3) || (isHostile(q) && dist(q, P) < 2.2)) foes.push(q);
    }
    S.B = { t: 0, foes: foes.map(mkFoe), pt: 0.5, target: m.id, tun: null, tunT: 0, end: null, st: {}, auto: !!S.autoSk, cast: 0, cd: {}, first: first > 0 ? 1 : 0, ambush: 0, dodgeT: 0, dodgeCd: 0, swal: null };
    m.sleep = 0;
    if (first === 2) { const f0 = S.B.foes[0]; f0.st.stun = 2.5; f0.st.weak = 5; f0.t += 1; S.B.pt = 0.15; S.B.firstMul = 2.5; S.B.sneak = 1; }   // 偷袭睡着的
    else if (first === 3) { const f0 = S.B.foes[0]; f0.st.stun = 1.1; f0.st.weak = 2.5; f0.t += 0.4; S.B.pt = 0.15; S.B.firstMul = 1.9; S.B.ambush = 1; S.stats.ambush = (S.stats.ambush || 0) + 1; }   // 伏击
    else if (first === -1) { const f0 = S.B.foes[0]; f0.t = 0.25; S.B.pt = 1.3; S.B.first = 0; S.B.foeFirst = 1; }   // 被舌头卷过去：它先咬
    else if (first) { const f0 = S.B.foes[0]; f0.st.stun = 0.8 + 0.5 * partLv('horn'); f0.t += 0.5; S.B.pt = 0.15; S.B.firstMul = 2; }
    for (const id of [P.inn, ...P.sk]) if (id && SKILLS[id].t === 'act') S.B.cd[id] = SKILLS[id].cd * (0.4 + R() * 0.2);
    S.stats.battles++;
    P.path = null; P.chase = 0; P.lastFight = S.time;
    ev({ t: 'battle', ids: foes.map(f => f.id), sneak: first === 2 ? 1 : 0, foeFirst: first === -1 ? 1 : 0, ambush: first === 3 ? 1 : 0 });
  }
  function mkFoe(m) {
    const ms = mstat(m), sp = spOf(m);
    const act = m.boss === 2 ? m.sp : m.boss === 1 ? (BOSS_SIG[m.bst] || 'boss') : (sp.sk && SKILLS[sp.sk].t === 'act' ? sp.sk : null);
    const pas = !m.boss && sp.sk && SKILLS[sp.sk].t === 'pas' ? sp.sk : null;
    const hk = hpK();
    const o = { id: m.id, m, hp: Math.min(m.hp, ms.hp) * hk, mhp: ms.hp * hk, atk: ms.atk, def: ms.def * (pas === 'yingke' ? 1.3 : 1), el: m.el, name: mname(m), s: m.s, boss: m.boss,
      iv: BAT.foeIv[m.spd] || 1.4, t: 0.8 + R() * 0.8, act, act2: m.boss === 1 ? 'boss' : null, pas, cd: 1.5 + R() * 2.5, ch: null, st: {}, dead: 0, hunter: m.hunter };
    if (m.full > 0) { o.st.weak = 5; o.st.slow = 5; o.full = 1; }   // 刚吃撑了：动作慢、露破绽
    return o;
  }
  const alive = () => S.B.foes.filter(f => !f.dead);
  const hpK = () => BAT.hpK[S.stage - 1];   // 战斗里对面的气血按地图上的几倍算（真打起来的才是硬仗）
  const fK = () => BAT.fK[S.stage - 1] * DF().foeDmg;   // 对面咬人的力道：草泽轻一点；难度往上乘
  function targetFoe(bite) {
    const B = S.B; let f = B.foes.find(q => q.id === B.target && !q.dead);
    if (bite && f && f.st.limp > 0) f = alive().find(q => !(q.st.limp > 0)) || null;   // 瘫在那儿等你吞的，不去咬死它
    if (!f && !bite) { f = alive()[0]; if (f) B.target = f.id; }
    if (!f && bite) return null;
    if (f && !bite) B.target = f.id;
    return f;
  }
  function bhit(f, mul, info) {   // 你打它
    const P = S.P, ps = pstat(), B = S.B; info = info || {};
    let a = ps.atk * BAT.K * mul * (B.st.buff > 0 ? 1.25 : 1);
    if (info.by === 'bite') { a *= 1 + 0.12 * partLv('fang') + 0.06 * partLv('horn'); if (B.firstMul) { a *= B.firstMul; B.firstMul = 0; info.first = 1; } }
    if (f.st.armor > 0) a *= 1.4;
    if (f.st.weak > 0) a *= 1.5;
    const r = dmgCalc(a, f.def, info.el === undefined ? form().el : info.el, f.el);
    f.hp -= r.d; ev({ t: 'bhit', id: f.id, d: r.d, crit: r.crit, ke: r.ke, by: info.by || 'bite', first: info.first });
    const sn = partLv('snake'); if (sn && info.by === 'bite' && f.hp > 0) { const pd = Math.max(1, Math.round(f.mhp * 0.02 * sn)); if (!f.st.poison || f.st.poison.d <= pd) f.st.poison = { n: 3, d: pd }; }
    const xx = skLv('xixue'); if (xx && !info.dot) P.hp = Math.min(ps.hp, P.hp + r.d * 0.2 * potOf(xx));
    if (!info.dot) addRage(info.by === 'bite' ? 6 : 3);
    if (f.hp <= 0) foeDown(f);
    return r.d;
  }
  function foeDown(f) {
    if (f.dead) return;
    if (f.boss === 2 && f.m.sp === 'xingtian' && !f.m.revived) { f.m.revived = 1; f.hp = Math.round(f.mhp * 0.3); f.ch = null; ev({ t: 'bmsg', s: '刑天倒下了——又站了起来！以乳为目，以脐为口。' }); return; }
    f.dead = 1; f.m.hp = 0;
    devour(f.m, 'kill');
  }
  // 打断蓄力：它愣一下、露出破绽（挨打多五成），你凶性 +15
  function cut(f) { if (f.ch) { f.ch = null; f.t = f.iv; f.st.stun = Math.max(f.st.stun || 0, 1.2); f.st.weak = 4; addRage(15); S.stats.cuts++; goalHit('cut', 1); ev({ t: 'cut', id: f.id }); } }
  // 躲开这一下吗：隐身 / 钻地 / 刚按了「闪」
  function avoid(f, big) {
    const B = S.B;
    if (B.st.dodge > 0 || B.st.dig > 0) { ev({ t: 'miss', id: f && f.id }); return true; }
    // 闪：按下后半秒里挨的这一下躲开，反咬一口；躲的是蓄力大招，它还露破绽
    if (B.dodgeT > 0 && f) {
      B.dodgeT = 0; S.stats.dodges = (S.stats.dodges || 0) + 1;
      ev({ t: 'dodged', id: f.id, big });
      if (big) { f.st.weak = Math.max(f.st.weak || 0, 3); f.st.stun = Math.max(f.st.stun || 0, 0.8); addRage(10); goalHit('cut', 1); }
      if (!f.dead) bhit(f, big ? 2 : 1.3, { by: 'counter' });
      return true;
    }
    return false;
  }
  function phurt(d, f, info) {   // 你挨打
    const P = S.P, B = S.B; info = info || {};
    if (!info.dot && avoid(f, info.big)) return 0;
    if (B.st.half > 0) d = Math.round(d * 0.5);
    d = Math.max(1, Math.round(d * (1 - 0.1 * partLv('shell'))));
    P.hp -= d; P.lastFight = S.time;
    ev({ t: 'phit', id: f && f.id, d, crit: info.crit, dot: info.dot });
    if (!info.dot) addRage(4);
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
    const r = dmgCalc(f.atk * BAT.K * fK() * (f.hunter && isNight() ? 1.1 : 1), ps.def, f.el, form().el);
    ev({ t: 'fbite', id: f.id });
    const d = phurt(r.d, f, { crit: r.crit });
    if (d && f.pas === 'duya' && R() < 0.5) S.B.st.poison = { n: 3, d: Math.max(1, Math.round(f.atk * BAT.K * 0.25)) };
    if (d && f.pas === 'xixue') f.hp = Math.min(f.mhp, f.hp + d * 0.2);
    if (d && f.m.sp === 'xiangliu' && R() < 0.4) S.B.st.poison = { n: 3, d: Math.max(1, Math.round(f.atk * BAT.K * 0.3)) };
  }
  // 对面放招（蓄力完了那一下）
  function foeRelease(f) {
    const P = S.P, B = S.B, k = f.ch.k, ps = pstat(); f.ch = null;
    const hit = mul => { const r = dmgCalc(f.atk * BAT.K * fK() * mul, ps.def, f.el, form().el); return phurt(r.d, f, { crit: r.crit, big: 1 }); };
    ev({ t: 'fcast', id: f.id, k, n: (FOE_ULT[k] || SKILLS[k] || {}).n });
    switch (k) {
      case 'boss': hit(1.8); break;
      case 'xingtian': hit(0.9); hit(0.9); hit(0.9); break;
      case 'kui': hit(1.2); if (!(B.st.dodge > 0)) B.st.stun = 1.5; break;
      case 'xiangliu': hit(1.0); B.st.poison = { n: 5, d: Math.max(1, Math.round(f.atk * BAT.K * 0.35)) }; break;
      case 'dijiang': if (!(B.st.dodge > 0)) { B.st.stun = 2; ev({ t: 'bmsg', s: '帝江扇动四翼——你脑子里一团浑沌。' }); } break;
      case 'taotie': if (!avoid(f, 1)) swallow(f); break;
      case 'tunxiang': if (!avoid(f, 1)) swallow(f); break;
      case 'sheju': if (hit(1.0)) { B.st.slow = 3; ev({ t: 'bmsg', s: '老蟾的舌头缠住了你——咬得慢了。' }); } break;
      case 'xiao': if (!avoid(f, 1)) { B.st.stun = 2; ev({ t: 'bmsg', s: '枭阳一笑——你也跟着笑了起来，愣在原地。' }); } break;
      case 'yingti': { if (hit(0.8)) B.st.slow = 3; const h = Math.round(f.mhp * 0.2); f.hp = Math.min(f.mhp, f.hp + h); ev({ t: 'fheal', id: f.id, d: h }); ev({ t: 'bmsg', s: '窫窳啼哭，声音像个婴儿——它的伤口在合拢。' }); break; }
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
  // 被吞进肚子：连按挣出来。挣出来它晕两秒、露破绽；挣不出来掉三成气血吐出来（饕餮：你不到三成五就被消化了）
  function swallow(f) {
    const B = S.B, tt = f.m.sp === 'taotie';
    B.swal = { id: f.id, t: 4, T: 4, n: 0, need: tt ? 16 : 12, ac: 0, dt: 0 };
    for (const k of ['stun', 'slow', 'dodge']) B.st[k] = 0; B.dodgeT = 0;
    S.stats.swallowed = (S.stats.swallowed || 0) + 1;
    ev({ t: 'swallowed', id: f.id, name: f.name, need: B.swal.need });
  }
  function swalTick(dt, cmd) {
    const B = S.B, P = S.P, w = B.swal, f = B.foes.find(q => q.id === w.id);
    if (!f || f.dead) { B.swal = null; return; }
    if (cmd && (cmd.k === 'mash' || cmd.k === 'dodge' || cmd.k === 'tun')) { w.n++; ev({ t: 'mash', n: w.n, need: w.need }); }
    if (B.auto) { w.ac += dt; while (w.ac >= 1 / 4.5) { w.ac -= 1 / 4.5; w.n++; ev({ t: 'mash', n: w.n, need: w.need, auto: 1 }); } }
    w.t -= dt; w.dt += dt;
    const mx = pstat().hp;
    if (w.dt >= 0.5) { w.dt -= 0.5; phurt(Math.max(1, Math.round(mx * (f.boss === 2 ? 0.035 : 0.025))), null, { dot: 1 }); if (B.end) return; }
    if (w.n >= w.need) {
      B.swal = null; f.ch = null; f.st.stun = 2; f.st.weak = 5; S.stats.bursts = (S.stats.bursts || 0) + 1;
      ev({ t: 'burst', id: f.id, name: f.name }); addRage(20); bhit(f, 2.5, { by: 'burst' });
    } else if (w.t <= 0) {
      B.swal = null;
      if (f.m.sp === 'taotie' && P.hp < mx * 0.35) { ev({ t: 'bmsg', s: '饕餮把你消化了。' }); P.hp = 0; pDown(f); return; }
      ev({ t: 'spat', id: f.id, name: f.name }); phurt(Math.round(mx * 0.3), f, { dot: 1 });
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
    const ch = clamp(0.55 + 0.05 * (P.lv - mx) - (al.some(f => f.boss) ? 0.2 : 0) - (al.some(f => f.hunter) ? 0.1 : 0), 0.15, 0.9);
    if (R() < ch) { B.end = 'flee'; ev({ t: 'fled' }); return true; }
    ev({ t: 'bmsg', s: '没逃掉！' });
    for (const f of al) if (!f.st.stun) foeBite(f);
    return false;
  }
  // 自动出招：有招就放；对面蓄力时先用能打断的；残血亮「吞」字半秒后自己吞。凶性大招不自动放
  function autoAct() {
    const B = S.B, P = S.P; if (B.st.stun > 0) return;
    if (B.tun && B.tunT > 0.5) { tun(); return; }
    const soon = alive().find(f => f.ch && f.ch.t <= 0.35), cdx = B.cd || {};
    if (soon && !(B.dodgeCd > 0) && !(B.dodgeT > 0) && ![P.inn, ...P.sk].some(id => id && SKILLS[id].ctl && skLv(id) && !((cdx[id] || 0) > 0))) { B.dodgeT = 0.5 + 0.15 * bon('shan'); B.dodgeCd = 2.5; ev({ t: 'dodge' }); return; }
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
    if (B.swal) { swalTick(dt, cmd); if (!B.end && !alive().length) { B.end = 'win'; ev({ t: 'win' }); } return EV; }   // 在它肚子里：别的都停
    if (cmd) {
      if (cmd.k === 'skill') cast(cmd.id);
      else if (cmd.k === 'tun') tun();
      else if (cmd.k === 'ult') ult();
      else if (cmd.k === 'flee') flee();
      else if (cmd.k === 'target' && B.foes.find(f => f.id === cmd.id && !f.dead)) B.target = cmd.id;
      else if (cmd.k === 'auto') B.auto = !B.auto;
      else if (cmd.k === 'dodge' && !(B.dodgeCd > 0)) { B.dodgeT = 0.5 + 0.15 * bon('shan'); B.dodgeCd = 2.5; ev({ t: 'dodge' }); }
    }
    if (B.end) return EV;
    // 你身上的状态
    for (const k of ['stun', 'slow', 'dodge', 'buff', 'half']) if (B.st[k] > 0) B.st[k] -= dt;
    if (B.dodgeT > 0) B.dodgeT -= dt; if (B.dodgeCd > 0) B.dodgeCd -= dt;
    if (B.st.dig > 0) { B.st.dig -= dt; if (B.st.dig <= 0) { const t = targetFoe(); if (t) bhit(t, B.digMul || 1.8, { by: 'skill', el: '土' }); } }
    for (const k of ['burn', 'poison']) { const s = B.st[k]; if (!s) continue; s.acc = (s.acc || 0) + dt; if (s.acc >= 1) { s.acc -= 1; s.n--; phurt(s.d, null, { dot: 1 }); if (s.n <= 0) delete B.st[k]; if (B.end) return EV; } }
    const z = skLv('zaisheng'); if (z) P.hp = Math.min(ps.hp, P.hp + ps.hp * 0.015 * potOf(z) * dt);
    for (const id in (B.cd || {})) if (B.cd[id] > 0) B.cd[id] -= dt;
    // 你咬
    B.pt -= dt * (B.st.slow > 0 ? 0.6 : 1);
    if (B.pt <= 0 && !(B.st.stun > 0) && !(B.st.dig > 0)) {
      B.pt = BAT.pIv;
      const f = targetFoe(true);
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
      for (const k of ['stun', 'bind', 'slow', 'dodge', 'armor', 'conf', 'weak', 'limp']) if (f.st[k] > 0) f.st[k] -= dt;
      if (f.st.limp > 0) { f.ch = null; continue; }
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
      if (f.act && f.cd <= 0 && R() < (f.boss ? 0.8 : 0.7)) {
        const ak = f.act2 && R() < 0.35 ? f.act2 : f.act;
        const ct = ak === 'boss' || FOE_ULT[ak] ? (FOE_ULT[ak] || FOE_ULT.boss).t : BAT.charge;
        f.ch = { k: ak, t: ct, T: ct }; f.cd = f.boss ? 6 + R() * 3 : 5 + R() * 3;
        ev({ t: 'charge', id: f.id, n: (FOE_ULT[ak] || SKILLS[ak]).n, k: ak });
        continue;
      }
      foeBite(f);
      if (B.end) return EV;
    }
    // 残血的亮「吞」字
    if (!B.end) {
      const th = f => BAT.tunAt[f.boss || 0] + 0.04 * partLv('arms') + 0.03 * bon('tun');
      for (const f of alive()) if (!f.limped && f.hp <= f.mhp * th(f)) { f.limped = 1; f.st.limp = f.boss === 2 ? 3 : 2.5; f.ch = null; ev({ t: 'limp', id: f.id }); }
      const c = alive().filter(f => f.hp <= f.mhp * th(f)).sort((a, b) => (b.st.limp > 0) - (a.st.limp > 0) || a.hp / a.mhp - b.hp / b.mhp)[0];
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
    for (const f of B.foes) if (!f.dead) { f.m.hp = Math.max(1, Math.round(f.hp / hpK())); f.m.bored = 6; f.m.chase = 0; const k = Math.max(0.1, dist(f.m, P)); f.m.x += (f.m.x - P.x) / k * 0.6; f.m.y += (f.m.y - P.y) / k * 0.6; if (!mCanWalk(f.m, tileAt(f.m.x, f.m.y))) { f.m.x -= (f.m.x - P.x) / k * 0.6; f.m.y -= (f.m.y - P.y) / k * 0.6; } }
    S.B = null; P.inv = 2.5; P.lastFight = S.time;
    const hm = S.mons.find(q => q.id === S.hunter); if (hm) hm.life = Math.min(hm.life, 0.1);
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
    const P = S.P; if (!S.ready || !S.bossDone || !evoOptions().includes(fid)) return false;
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
    if (S.B) { for (const f of S.B.foes) if (!f.dead) { f.m.hp = Math.max(1, Math.round(f.hp / hpK())); f.m.bored = 8; } S.B = null; }
    // 第八版：死了退回这一段的开头（长满了的话还是满的，霸主回满血回窝）
    const tp = tiers(); let cp = lo; for (const t of tp) if (t <= P.lv) cp = t;
    if (P.undying === S.stage) { P.undying = 0; S.stats.undying = (S.stats.undying || 0) + 1; } else if (P.lv < st().lv[1]) { P.lv = cp; P.exp = 0; }
    P.rage = 0; P.hun = 70; P.ch = pcMax(); P.pc = null; P.swal = null; P.stunT = 0; P.vx = P.vy = 0;
    for (const m of S.mons) if (m.boss) { m.hp = mstat(m).hp; m.atk = null; m.tired = 0; m.x = m.home.x; m.y = m.home.y; m.angry = 0; }
    for (const m of S.mons) { m.chase = 0; }
    placeAtNest();
    S.mons = S.mons.filter(m => m.boss || (dist(m, P) > 5 && !m.hunter)); S.hunter = 0; S.tm.hunter = -30;
    P.hp = pstat().hp; P.inv = 4; P.lastFight = -99; P.cN = 0;
    S.dead = null;
    updateSeen();
    return true;
  }

  // ---------- 存档 ----------
  function dump() { return JSON.stringify(Object.assign({}, S, { fry: [], flocks: [] })); }
  function load(str) {
    try {
      const o = typeof str === 'string' ? JSON.parse(str) : str; if (!o || o.v !== 2) return false;
      S = o; S.fry = []; S.flocks = []; if (S.stats.fry == null) S.stats.fry = 0;
      const P = S.P; P.parts = P.parts || []; P.pp = P.pp || {}; P.pDecl = P.pDecl || {}; P.boons = P.boons || {}; P.dashT = 0; P.bigT = 0; S.meta = S.meta || {}; S.boonQ = S.boonQ || 0; S.boonOff = null; S.partOffer = null;
      P.brawl = null; P.leapT = 0; P.vx = P.vy = 0; P.pc = null; P.swal = null; P.stunT = 0; if (P.ch == null) { P.ch = 3; P.hun = 100; } S.B = null; for (const m of S.mons) { m.atk = null; m.angry = 0; if (m.boss === 1) { if (!S.ready) m.sleep = 1; else if (!S.bossDone) { m.sleep = 0; m.awake = 1; } } } S.offer = null; S.marks = S.marks || []; S.caches = S.caches || []; for (const m of S.mons) { m.brawled = 0; m.tongue = 0; } S.diff = S.diff | 0; S.clock = S.clock || 0; S.tm.omen = S.tm.omen || 0;
      if (S.omen) endOmen(false);   // 读档时正赶上大水、大旱：先把地形还原，地图才画得对
      if (S.B) { for (const f of S.B.foes) { const m = S.mons.find(q => q.id === f.id); if (m && !f.dead) m.hp = Math.max(1, Math.round(f.hp / hpK())); } S.B = null; S.P.inv = 2; }
      fillFry(true);
      return true;
    } catch (e) { return false; }
  }

  return {
    get S() { return S; }, set S(v) { S = v; }, goalText, EVK,
    newRun, update, battleTick, leaveBattle, evolve, evoOptions, leaning, takeOffer, equip, revive, dump, load,
    partLv, bon, jing, selfDesc, takePart, boonOffer, takeBoon, comboWin, dashCd, SUCK_CD,
    nightK, isNight, canBrawl, fightEst, brawlR, hpK, isCover, isLandT, terrK, reveal, pRange, mouthR, isPrey, pcMax, pcRegen, tiers, startPounce, hunDrain, canAttack, atkRange, pCanDown, fryEd, isWet, DF, endTut: () => { if (S) S.tut = 0; }, startOmen, endOmen,
    pstat, mstat, mname, spOf, relOf, gulpable, isHostile, zoneAt, tile, tileAt, idx, visible, expOf, needOf, skLv, bookLv, potOf, form, st,
    monVis, pSize, gSize, mSize, fSize, fryExp, worldSize, suckR, relScale, viewCols, pSpeed, sight, dirTo, pCanWalk, ultKey, alive: () => S.B ? alive() : [],
    T_FLOOR, T_WALL, T_WATER, T_SPRING, T_NEST, T_DEEP, T_FLOOD, T_DRY, T_REED, T_WOOD, T_RIVER, T_ICE, T_LAVA, T_SAND, T_CLIFF, popTarget,
  };
})();
if (typeof module !== 'undefined') module.exports = GAME;
