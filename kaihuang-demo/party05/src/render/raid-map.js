/* ================= 团本大地图的画面（帮手「乙」）：地皮、墙和门、首领场地、景物、小地图 =================
   地皮像野外那样一块块无缝的小图铺（每个区域一种：祭坛的石板、古木的苔地、星骸的黑石、熔岩的玄武岩），景物用丙在 34_stage.js 里画好的零件（朱柱、青铜灯、鼎、老根、菌子、星骸碎块、黑曜石）。
   墙、门、首领场地的圈每帧现画（几条线和椭圆，很省）。只画镜头附近的。小地图在右上角，点一下放大：路线、首领（倒了的灰掉）、门开没开、复活点、小怪、队友。 */
const RM_TW = 320;
const RM_THEME = {
  jitan: { base: [44, 46, 42], seam: 'rgba(14,13,11,.75)', hi: 'rgba(110,112,100,.16)', spot: ['70,74,64', '10,10,8'], ring: '95,150,124', wall: ['#3a3630', '#5a544c', '#211e1a'], mini: '#4a564c', door: ['#9a3a26', '#c4523a', '#6a2418'] },
  gumu: { base: [38, 42, 30], seam: 'rgba(12,14,8,.55)', hi: 'rgba(110,140,80,.14)', spot: ['70,100,50', '8,10,6'], ring: '120,200,120', wall: ['#3e2e20', '#5a4430', '#241a10'], mini: '#3e4a30', door: ['#6a4a2a', '#8a6a40', '#3e2a16'] },
  xinghai: { base: [28, 30, 42], seam: 'rgba(8,8,14,.8)', hi: 'rgba(120,140,200,.12)', spot: ['60,70,120', '4,4,8'], ring: '140,200,255', wall: ['#2a2c3a', '#40445a', '#171822'], mini: '#363a52', door: ['#2c3454', '#4a5a8a', '#1a2036'] },
  rongyan: { base: [36, 33, 36], seam: 'rgba(10,6,6,.8)', hi: 'rgba(120,110,120,.12)', spot: ['120,40,14', '10,4,2'], ring: '255,140,70', wall: ['#2a2426', '#423a3c', '#160f10'], mini: '#4a3030', door: ['#5a2a1a', '#8a3a20', '#3a1a10'] },
};
/* 一块无缝的地皮（世界坐标画，竖直方向压 KY） */
function bakeRaidTile(th, BS) {
  const T = RM_TW, D = RM_THEME[th], cv = mkCv(T * BS, T * KY * BS), c = cv.getContext('2d'), R = mkRng(th.length * 131 + 7), [r0, g0, b0] = D.base; c.setTransform(BS, 0, 0, BS * KY, 0, 0);
  c.fillStyle = 'rgb(' + r0 + ',' + g0 + ',' + b0 + ')'; c.fillRect(0, 0, T, T);
  const wrap = f => { for (const ox of [-T, 0, T]) for (const oy of [-T, 0, T]) f(ox, oy) };
  const blob = (x, y, r, rgb, a) => wrap((ox, oy) => { const g = c.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); c.fillStyle = g; c.fillRect(x + ox - r, y + oy - r, r * 2, r * 2) });
  const slab = (x, y, w, h) => { const v = R() * 14 - 7 | 0; c.fillStyle = 'rgb(' + (r0 + v) + ',' + (g0 + v) + ',' + (b0 + v) + ')'; c.fillRect(x + 1.5, y + 1.5, w - 3, h - 3); c.fillStyle = D.hi; c.fillRect(x + 1.5, y + 1.5, w - 3, 3); c.fillRect(x + 1.5, y + 1.5, 3, h - 3); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(x + 1.5, y + h - 4.5, w - 3, 3); c.strokeStyle = D.seam; c.lineWidth = 2; c.strokeRect(x + .5, y + .5, w - 1, h - 1) };
  if (th === 'jitan') { for (let y = 0; y < T; y += 80) for (let x = 0; x < T; x += 80) slab(x, y, 80, 80); for (let i = 0; i < 10; i++) blob(R() * T, R() * T, 20 + R() * 40, D.spot[i % 2], .14) }
  else if (th === 'xinghai') { for (let y = 0; y < T; y += 160) for (let x = 0; x < T; x += 160) slab(x, y, 160, 160); c.fillStyle = 'rgba(180,205,255,.5)'; for (let i = 0; i < 40; i++) { const x = R() * T, y = R() * T; c.fillRect(x, y, 1.2 + R(), 1.2) } c.strokeStyle = 'rgba(220,190,120,.12)'; c.lineWidth = 1; for (let i = 0; i < 4; i++) { const x = 20 + R() * (T - 40), y = 20 + R() * (T - 40); c.beginPath(); c.moveTo(x, y); c.lineTo(x + (R() - .5) * 60, y + (R() - .5) * 60); c.lineTo(x + (R() - .5) * 90, y + (R() - .5) * 90); c.stroke() } }
  else if (th === 'rongyan') { for (let y = 0; y < T; y += 64) for (let x = (y / 64 % 2) * 32 - 32; x < T; x += 64) { slab(x, y, 64, 64); if (x < 0) slab(x + T, y, 64, 64) } c.strokeStyle = 'rgba(255,110,40,.28)'; c.lineWidth = 1.6; for (let i = 0; i < 6; i++) { const x = (R() * 5 | 0) * 64, y = (R() * 5 | 0) * 64; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 64, y); c.stroke() } blob(R() * T, R() * T, 50, '255,120,40', .06) }
  else { for (let i = 0; i < 30; i++) blob(R() * T, R() * T, 16 + R() * 40, i % 3 ? '70,100,50' : '20,24,14', .2); c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const x0 = R() * T, y0 = R() * T, pts = [[x0, y0]]; for (let j = 0; j < 3; j++) pts.push([pts[j][0] + (R() - .5) * 70, pts[j][1] + (R() - .5) * 70]); wrap((ox, oy) => { c.strokeStyle = '#17110d'; c.lineWidth = 5; c.beginPath(); pts.forEach((p, j) => j ? c.lineTo(p[0] + ox, p[1] + oy) : c.moveTo(p[0] + ox, p[1] + oy)); c.stroke(); c.strokeStyle = '#4a3626'; c.lineWidth = 3; c.stroke() }) } for (let i = 0; i < 16; i++) { const x = R() * T, y = R() * T; c.fillStyle = ['#8a5a2a', '#6a8a4a', '#a8743a'][i % 3]; c.beginPath(); c.arc(x, y, 1.6 + R() * 2, 0, TAU); c.fill() } }
  return cv;
}
/* 换到大地图：烤四种地皮、摆景物（只在进团本时做一次） */
function sceneRaidMap(G) {
  if(G.ydRaid)return ydScene(G);
  if(G.dgId==='night')return ntScene(G);
  if(G.khLand)return khLandscapeStart(G);
  const M = G.map, [BS] = sceneBS(), key = 'big_' + G.dgId + '_' + BS; if (SCENE.key === key) return;
  SCENE.kind = 'big'; SCENE.key = key; SCENE.g = null; SCENE.tint = null; SCENE.lim = { x0: -M.w / 2 - 150, x1: M.w / 2 + 150, y0: -M.h / 2 - 260, y1: M.h / 2 + 160 };
  SCENE.tiles = {}; for (const th in RM_THEME) SCENE.tiles[th] = bakeRaidTile(th, BS);
  const P = [], R = mkRng(97), add = (k, x, y, sp, o) => P.push(Object.assign({ k, x, y, sp }, o || {}));
  const kit = {
    jitan: () => ({ big: stSpr('jt_c', 80, 280, 40, 266, k => stColumn(k, 220), 611), small: stSpr('jt_l', 40, 60, 20, 52, k => stLamp(k), 612), k: 'tree', sk: 'p', glow: ['fire', 40, 34, .4] }),
    gumu: () => ({ big: stSpr('gm_r0', 160, 190, 80, 176, k => stRootArch(k, 1), 901), small: stSpr('gm_m0', 50, 44, 25, 36, k => stMushroom(k, 1), 911), k: 'tree', sk: 'p', glow: ['green', 14, 40, .42] }),
    xinghai: () => ({ big: stSpr('xh_s1', 70, 150, 35, 140, k => stStarShard(k, 1.05), 802), small: stSpr('xh_s0', 70, 150, 35, 140, k => stStarShard(k, .8), 801), k: 'p', sk: 'p', glow: ['cyan', 80, 60, .45] }),
    rongyan: () => ({ big: stSpr('ry_o1', 90, 130, 45, 120, k => stObsidian(k, 100), 702), small: stSpr('ry_v', 60, 40, 30, 30, k => { stRock(k, .7, ['#2a2628', '#423c40', '#171416'], 6); k.ell(0, -12, 7, 2.6, '#e8642a', 1.2) }, 711), k: 'p', sk: 'p', glow: ['fire', 14, 40, .45] }),
  };
  for (const r of M.regions) {
    const K = kit[r.scene](), near = (x, y, m) => M.arenas.some(a => len2(x - a.x, y - a.y) < a.r + m) || M.packs.some(p => { const q = p.at || p.pat[0]; return len2(x - q[0], y - q[1]) < 140 }) || M.route.some(q => len2(x - q[0], y - q[1]) < 150) || M.walls.some(W => W.gate && (W.a === 'h' ? len2(x - W.gate.c, y - W.at) : len2(x - W.at, y - W.gate.c)) < W.gate.w / 2 + 130) || M.regions.some(q => len2(x - q.cp[0], y - q.cp[1]) < 230);      // 路、门口、复活点都空着
    for (let x = r.x0 + 90; x < r.x1 - 60; x += 300) for (const y of [r.y0 + 70, r.y1 - 40]) if (!near(x, y, 30)) add(K.k, x + (R() - .5) * 40, y, K.big);      // 区域的北边、南边一排
    for (let y = r.y0 + 160; y < r.y1 - 60; y += 300) for (const x of [r.x0 + 60, r.x1 - 60]) if (!near(x, y, 30)) add(K.k, x, y + (R() - .5) * 40, K.big);      // 东边、西边一排
    for (const a of M.arenas) if (a.reg === r.id) for (let i = 0; i < 10; i++) { const an = i * TAU / 10 + .3, x = a.x + dcos(an) * (a.r + 46), y = a.y + dsin(an) * (a.r + 46); if (x > r.x0 + 30 && x < r.x1 - 30 && y > r.y0 + 30 && y < r.y1 - 30) add(i % 2 ? K.sk : K.k, x, y, i % 2 ? K.small : K.big, i % 2 ? { glow: K.glow, ph: i } : null) }      // 首领场地一圈
    add('p', r.cp[0] - 90, r.cp[1], kit.jitan().small, { glow: ['fire', 40, 34, .45], ph: r.id }); add('p', r.cp[0] + 90, r.cp[1], kit.jitan().small, { glow: ['fire', 40, 34, .45], ph: r.id + 2 });      // 复活点两盏灯
  }
  SCENE.props = P.sort((a, b) => a.y - b.y);
}
/* 地皮、路、首领场地的圈、墙和门、复活点（画在人和怪下面） */
/* @include render/land-ambience.js */
function drawBigGround(c, hw, hh) {
  if(G.ydRaid){ydGround(c,G,hw,hh);return khLandAmbience(c,G,hw,hh)}
  if(G.map.cragWays)return khVistaGround(c,G,hw,hh);
  if(G.dgId==='night')return ntGround(c,G,hw,hh);
  const M = G.map, Z = VIEW.z, TW = RM_TW, t = NOW;
  if(G.khLand)khLandscapeGround(c,G,hw,hh);else{
  { const a = W2S(-M.w / 2, -M.h / 2), b = W2S(M.w / 2, M.h / 2); c.save(); c.beginPath(); c.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); c.clip();
    const x0 = Math.floor((CAM.x - hw - 10) / TW), x1 = Math.floor((CAM.x + hw + 10) / TW), y0 = Math.floor((CAM.y - hh - 10) / TW), y1 = Math.floor((CAM.y + hh + 10) / TW), w = TW * Z + .6, h = TW * Z * KY + .6;
    for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) { const r = regionAt(M, (i + .5) * TW, (j + .5) * TW); if (!r) continue; const [X, Y] = W2S(i * TW, j * TW); c.drawImage(SCENE.tiles[r.scene], X, Y, w, h) }
    c.strokeStyle = 'rgba(210,190,150,.06)'; c.lineWidth = 140 * Z; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); M.route.forEach((q, i) => { const [X, Y] = W2S(q[0], q[1]); i ? c.lineTo(X, Y) : c.moveTo(X, Y) }); c.stroke();      // 主路：淡淡亮一点
    c.restore() }
  for (const a of M.arenas) {      // 首领场地：两道圈、一圈回纹；首领还在的亮一点
    if (Math.abs(a.x - CAM.x) > hw + a.r || Math.abs(a.y - CAM.y) > hh + a.r) continue; const th = RM_THEME[regionAt(M, a.x, a.y).scene], [X, Y] = W2S(a.x, a.y), live = G.bossU.some(b => b.arena === a && b.alive);
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(X, Y, a.r * Z, a.r * Z * KY, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(23,17,13,.85)'; c.lineWidth = 3; for (const k of [1, .92]) { c.beginPath(); c.ellipse(X, Y, a.r * Z * k, a.r * Z * KY * k, 0, 0, TAU); c.stroke() }
    c.strokeStyle = 'rgba(' + th.ring + ',' + (live ? .45 : .2) + ')'; c.lineWidth = 1.6; const n = Math.round(a.r / 14); for (let i = 0; i < n; i++) { const an = i / n * TAU, rm = a.r * .96; c.beginPath(); c.ellipse(X + Math.cos(an) * rm * Z, Y + Math.sin(an) * rm * Z * KY, 5 * Z, 5 * Z * KY, 0, 0, TAU); c.stroke() }
    c.beginPath(); c.ellipse(X, Y, a.r * .35 * Z, a.r * .35 * Z * KY, 0, 0, TAU); c.stroke();
  }
  }
  if (!M.edges) { const hw2 = M.w / 2, hh2 = M.h / 2; M.edges = [{ a: 'h', at: -hh2, from: -hw2, to: 0 }, { a: 'h', at: -hh2, from: 0, to: hw2 }, { a: 'h', at: hh2, from: -hw2, to: 0 }, { a: 'h', at: hh2, from: 0, to: hw2 }, { a: 'v', at: -hw2, from: -hh2, to: 0 }, { a: 'v', at: -hw2, from: 0, to: hh2 }, { a: 'v', at: hw2, from: -hh2, to: 0 }, { a: 'v', at: hw2, from: 0, to: hh2 }] }      // 地图外沿也是一道墙
  for (const W of M.walls.concat(M.edges)) {      // 墙：一道矮石墙（顶面亮、侧面暗）；门：开了的两扇往两边撇，关着的两扇朱门带一道封印
    const v = W.a === 'h', th = RM_THEME[(regionAt(M, clamp(v ? (W.from + W.to) / 2 : W.at - 10, -M.w / 2 + 1, M.w / 2 - 1), clamp(v ? W.at + 10 : (W.from + W.to) / 2, -M.h / 2 + 1, M.h / 2 - 1)) || M.regions[0]).scene], g = W.gate, open = g && G.gates[g.r];
    const seg = (s0, s1) => { if (s1 <= s0) return; const p0 = v ? W2S(s0, W.at - 18) : W2S(W.at - 18, s0), p1 = v ? W2S(s1, W.at + 18) : W2S(W.at + 18, s1); if (p1[0] < -40 || p0[0] > LW + 40 || p1[1] < -60 || p0[1] > LH + 40) return; const hgt = 34 * Z;
      c.fillStyle = th.wall[2]; c.fillRect(p0[0], p1[1] - hgt * .2, p1[0] - p0[0], hgt * .9); c.fillStyle = th.wall[0]; c.fillRect(p0[0], p0[1] - hgt, p1[0] - p0[0], p1[1] - p0[1]); c.fillStyle = th.wall[1]; c.fillRect(p0[0], p0[1] - hgt, p1[0] - p0[0], 3); c.strokeStyle = ST_INK; c.lineWidth = 1.6; c.strokeRect(p0[0], p0[1] - hgt, p1[0] - p0[0], p1[1] - p0[1] + hgt * .7) };
    if (g) { seg(W.from, g.c - g.w / 2); seg(g.c + g.w / 2, W.to) } else seg(W.from, W.to);
    if (g) { const [X, Y] = v ? W2S(g.c, W.at) : W2S(W.at, g.c), hw2 = g.w / 2 * Z * (v ? 1 : KY), dw = th.door;
      if (open) { c.fillStyle = 'rgba(150,240,150,.08)'; if (v) c.fillRect(X - hw2, Y - 14, hw2 * 2, 28); else c.fillRect(X - 14, Y - hw2, 28, hw2 * 2) }
      else { const pu = .5 + .5 * Math.sin(t * 3); if (v) { for (const sx of [-1, 1]) { c.fillStyle = dw[0]; c.fillRect(X + (sx < 0 ? -hw2 : 0), Y - 46 * Z, hw2, 52 * Z); c.strokeStyle = ST_INK; c.lineWidth = 1.8; c.strokeRect(X + (sx < 0 ? -hw2 : 0), Y - 46 * Z, hw2, 52 * Z) } c.fillStyle = 'rgba(255,200,120,' + (.5 + .4 * pu) + ')'; c.beginPath(); c.arc(X, Y - 20 * Z, 9 * Z, 0, TAU); c.fill() }
        else { c.fillStyle = dw[0]; c.fillRect(X - 10, Y - hw2 - 30 * Z, 20, hw2 * 2 + 30 * Z); c.strokeStyle = ST_INK; c.lineWidth = 1.8; c.strokeRect(X - 10, Y - hw2 - 30 * Z, 20, hw2 * 2 + 30 * Z); c.fillStyle = 'rgba(255,200,120,' + (.5 + .4 * pu) + ')'; c.beginPath(); c.arc(X, Y - 20 * Z, 9 * Z, 0, TAU); c.fill() } }
    }
  }
  if(G.khLand)return khLandSigns(c,G);
  for (const r of M.regions) { const [X, Y] = W2S(r.cp[0], r.cp[1]); if (X < -60 || X > LW + 60 || Y < -60 || Y > LH + 60) continue; c.strokeStyle = 'rgba(255,214,120,.5)'; c.lineWidth = 2; c.setLineDash([6, 6]); c.beginPath(); c.ellipse(X, Y, 70 * Z, 70 * Z * KY, 0, 0, TAU); c.stroke(); c.setLineDash([]) }      // 复活点
}
/* 首领屋子的边：平时不画。快贴到边上才亮出身边一小段，免得撞上看不见的墙。 */
const SEAL_NEAR = 70;
function sealGap(S, p) {      // 离边还有多远
  if (!S.court) return S.r - p.r - len2(p.x - S.x, p.y - S.y);
  if (S.court.concave) return ntRiderGap(S.court,p.x,p.y)-p.r;
  let gap = Infinity; for (const e of S.court.edges) gap = Math.min(gap, e.h - p.r - e.nx * (p.x - S.x) - e.ny * (p.y - S.y));
  return gap;
}
function arenaPath(c, F, inset = 0) {      // F 是 fightBox：屋子四边，或圆场
  const [X, Y] = W2S(F.cx, F.cy), Z = VIEW.z, k = Z * (1 - inset / F.r);
  c.beginPath(); if (F.court) ntArenaPath(c, F.court, X, Y, k, k * KY); else c.ellipse(X, Y, F.r * k, F.r * k * KY, 0, 0, TAU);
}
function drawSeal(c, G) {
  if(G.crown||G.seal?.rqOpen||G.rideQuest)return;
  const S = G.seal, P = G.player; if (!S?.closed || !P.alive || P.swal > 0) return;
  const gap = sealGap(S, P); if (gap >= SEAL_NEAR) return;
  const [x, y] = W2S(P.x, P.y), Z = VIEW.z, k = .7 * (1 - clamp(gap / SEAL_NEAR, 0, 1)), g = c.createRadialGradient(x, y, 0, x, y, 170 * Z);
  g.addColorStop(0, 'rgba(255,190,120,' + k + ')'); g.addColorStop(.45, 'rgba(255,190,120,' + k * .8 + ')'); g.addColorStop(1, 'rgba(255,190,120,0)');
  c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = g; c.lineWidth = 4; arenaPath(c, fightBox(G)); c.stroke(); c.restore();
}
/* @include render/raid-atlas.js */
/* @include render/raid-mini.js */
/* @include render/prison-trip.js */
/* @include render/cloud-trip.js */
/* 小地图：区域、墙和门、主路、首领场地（倒了灰掉）、小怪、复活点、队友、自己 */
function drawRaidMap(c, G, m, big, t) {
  if(big&&khDistrict.active(G))return khDistrict.draw(c,G);
  if(G.crownTransfer&&!big){
    const {kind}=G.crownTransfer;
    if(kind==='prison')return prisonTripMap(c,G,m);
    if(kind==='cloud')return cloudTripMap(c,G,m);
    return crownTransitMap(c,G,m);
  }
  if(!big&&(G.ydRaid||khAtlasSheet(G))&&(!G.rideDemo||G.crown))return khRaidFieldMap(c,G,m);
  if(G.rideDemo&&!big&&rqHere(G))return rqMap(c,G,m);
  if(G.ydRaid)return ydAtlasDraw(c,G,m,big,t);
  if(khHasAtlas(G))return ntAtlasDraw(c,G,m,big);
  const M = G.map, P = G.player, kx = m.w / M.w, ky = m.h / M.h, mp = (x, y) => [m.x + (x + M.w / 2) * kx, m.y + (y + M.h / 2) * ky], k = big ? 1.7 : 1;
  if (big) { c.fillStyle = 'rgba(6,5,4,.6)'; c.fillRect(0, 0, LW, LH) }
  rr(c, m.x - 2, m.y - 2, m.w + 4, m.h + 4, 4); c.fillStyle = 'rgba(14,13,12,.94)'; c.fill(); c.strokeStyle = big ? '#b89a5a' : '#5a4f3c'; c.lineWidth = big ? 1.6 : 1; c.stroke();
  for (const r of M.regions) { const [x0, y0] = mp(r.x0, r.y0), [x1, y1] = mp(r.x1, r.y1), open = r.id === 1 || G.gates[r.id - 1]; c.fillStyle = RM_THEME[r.scene].mini; c.globalAlpha = open ? .9 : .4; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.globalAlpha = 1;
    if (big) { txt(c, r.n, (x0 + x1) / 2, y0 + 18, '700 13px ' + FONTS, open ? '#f0e4c4' : '#8a8272', 'center', 2.6); if (G.gates[r.id]) txt(c, '已清', (x0 + x1) / 2, y0 + 33, '600 10.5px ' + FONT, '#9fe08a', 'center', 2.4) } }
  for (const W of M.walls) { const v = W.a === 'h', a = v ? mp(W.from, W.at) : mp(W.at, W.from), b = v ? mp(W.to, W.at) : mp(W.at, W.to); c.strokeStyle = '#17110d'; c.lineWidth = 2 * k; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
    if (W.gate) { const g = W.gate, [x, y] = v ? mp(g.c, W.at) : mp(W.at, g.c); c.fillStyle = G.gates[g.r] ? '#7fe08a' : '#d86a58'; c.fillRect(x - 3 * k, y - 3 * k, 6 * k, 6 * k) } }
  c.strokeStyle = 'rgba(255,214,120,.55)'; c.lineWidth = 1.2 * k; c.setLineDash([3 * k, 3 * k]); c.beginPath(); M.route.forEach((q, i) => { const [x, y] = mp(q[0], q[1]); i ? c.lineTo(x, y) : c.moveTo(x, y) }); c.stroke(); c.setLineDash([]);
  for (const e of G.units) if (e.team === 1 && e.alive && !e.arena) { const [x, y] = mp(e.x, e.y); c.fillStyle = e.combat ? '#ff6a48' : '#c0503a'; c.fillRect(x - 1 * k, y - 1 * k, 2 * k, 2 * k) }
  for (const a of M.arenas) { const [x, y] = mp(a.x, a.y), b = G.bossU.find(u => u.arena === a), live = b && b.alive; c.strokeStyle = live ? '#e06a58' : '#6a645a'; c.lineWidth = 1.4 * k; c.beginPath(); c.arc(x, y, a.r * kx, 0, TAU); c.stroke();
    c.fillStyle = live ? '#ff7050' : '#6a645a'; c.beginPath(); c.moveTo(x, y - 4 * k); c.lineTo(x + 4 * k, y); c.lineTo(x, y + 4 * k); c.lineTo(x - 4 * k, y); c.closePath(); c.fill(); if (big) txt(c, MOB[a.boss].n.split(' · ').pop() + (live ? '' : ' ✓'), x, y + 18, '600 11px ' + FONT, live ? '#ffb0a0' : '#9a9488', 'center', 2.4) }
  for (const r of M.regions) { const [x, y] = mp(r.cp[0], r.cp[1]); c.fillStyle = '#ffd766'; c.beginPath(); c.moveTo(x - 3 * k, y + 3 * k); c.lineTo(x, y - 4 * k); c.lineTo(x + 3 * k, y + 3 * k); c.closePath(); c.fill(); if (big) txt(c, '复活点', x, y + 14, '9.5px ' + FONT, '#e8d8ac', 'center', 2.2) }
  for (const u of G.party) if (u !== P && u.alive) { const [x, y] = mp(u.x, u.y); c.fillStyle = '#7fe08a'; c.beginPath(); c.arc(x, y, 1.6 * k, 0, TAU); c.fill() }
  { const [x, y] = mp(P.x, P.y), a = Math.atan2(Math.sin(P.face) * KY, Math.cos(P.face)); c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 1; c.beginPath(); c.moveTo(5, 0); c.lineTo(-3.5, 3.5); c.lineTo(-1.5, 0); c.lineTo(-3.5, -3.5); c.closePath(); c.fill(); c.stroke(); c.restore(); if (big) txt(c, '你', x, y - 10, '600 10.5px ' + FONT, '#fff', 'center', 2.6) }
  const prefix=G.heroic?'英雄 · ':'';
  if (big) { txt(c, prefix+G.dg.n, m.x + 12, m.y + m.h - 12, '700 15px ' + FONTS, '#f0e4c4', 'left', 3); txt(c, '点一下收起', m.x + m.w - 10, m.y + m.h - 9, '10px ' + FONT, 'rgba(232,216,172,.7)', 'right', 2.4) }
  else txt(c, prefix+(G.region ? G.region.n : G.dg.n), m.x + m.w / 2, m.y + m.h - 4, G.heroic?'700 10px '+FONT:'9.5px '+FONTS, G.heroic?'#ffd38a':'rgba(232,216,172,.8)', 'center', 2.4);
}
function raidBigMapRect() { const M = G.map, bh = Math.min(LH - 60, (LW - 40) * M.h / M.w), bw = bh * M.w / M.h; return { x: LW / 2 - bw / 2, y: LH / 2 - bh / 2, w: bw, h: bh } }
/* 进团本、团灭站起来以后：换场景、镜头对到自己 */
function raidAfterStage() {
  HUD.mBase = {}; for (const u of G.party) HUD.mBase[u.id] = u.dmg;
  sceneRaidMap(G); fxReset(); CAM.x = G.player.x; CAM.y = G.player.y - 60; HUD.ctxOn = null;
  const place=khHasAtlas(G)?G.stage.n:G.region.n;
  banner((G.heroic?'英雄 · ':'') + G.dg.n + ' · ' + place, '#f0e6d0', 2.4);
}
/* 所有职业都可按键开怪。按钮与实际拉怪共用同一视野、区域和距离检查。 */
function raidCtx() {
  if(G?.crownTransfer){HUD.ctxOn=null;return}
  if(G?.rideQuest&&['break','fall','crypt'].includes(G.rideQuest.phase)){HUD.ctxOn=null;return}
  if (G.state !== 'play') return;
  const body=khEco.get('corpse').offer(G);
  if(body!==undefined){HUD.ctxOn=body;return}
  const g=G, ward=g.khLand?khLandAction(g):g.dgId==='night'&&ntWardAction(g);
  if(ward){
    HUD.ctxOn={s:ward.label,fn:()=>{
      if(g!==G)return;
      const current=g.khLand?khLandAction(g):ntWardAction(g);
      if(!current||current.label!==ward.label)return;
      const prev=g.region;ntAtlasStop(g);HUD.ctxOn=null;current.run();
      if(g.khLand&&prev!==g.region){CAM.x=g.player.x;CAM.y=g.player.y-60;fxReset();sfx('open')}
    }};
    return;
  }
  const info={},best=raidPullTarget(g,info),guard=info.guard;
  if(guard&&!best?.arena){
    HUD.ctxOn={s:'先击败 · '+guard.name,fn:()=>{
      if(g!==G)return;
      const now={},target=raidPullTarget(g,now);
      if(target?.arena||now.guard!==guard)return;
      if(g.ntRoute)ntAtlasStop(g);
      g.input.target=guard.id;
      if(!guard.combat&&target?.pk===guard.pk){
        g.input.ntPullId=target.id;g.input.pull=1;
      }else{
        const dx=guard.x-g.player.x,dy=guard.y-g.player.y;
        const dir=(Math.abs(dx)>Math.abs(dy)*.5?(dx<0?'左':'右'):'')+(Math.abs(dy)>Math.abs(dx)*.5?(dy<0?'上':'下'):'');
        toast(guard.name+(dist(g.player,guard)>320?' 在'+dir+'方':' 已选中'));
      }
    }};
    return;
  }
  if(best){
    HUD.ctxOn={s:best.arena?'开打 · '+best.name.split(' · ').pop():'开怪',fn:()=>{
      if(g!==G)return;
      // 不把过期的「开怪」点击转成「开打」，也不让过期的首领按钮拉到旁边的小怪。
      SLOWT=0;
      if(raidPullTarget(g)!==best)return;
      g.input.ntPullId=best.id;
      if(g.ntRoute)ntAtlasStop(g);
      g.input.pull=1;sfx('click');
    }};
    return;
  }
  if(g.ydRaid){
   const available=()=>g===G&&g.state==='play'&&g.player.alive&&!g.seal&&!raidFighting(g)&&!raidPullTarget(g);
   const action=available()&&ydAction(g);
   if(action)HUD.ctxOn={s:action.label,fn:()=>{
    const current=available()&&ydAction(g);
    if(!current||current.label!==action.label)return;
    HUD.ctxOn=null;current.run()
   }};
   return
  }
  const jump=ntShortcut(g);
  if(jump&&g.party.every(u=>u.alive)){
    HUD.ctxOn={s:(g.crown?(jump.id===4?'升降台':'登船'):'走近路')+' · '+['','','西翼','东翼','王宫'][jump.id],fn:()=>{
      if(g===G&&!raidPullTarget(g)&&!ntWardAction(g)&&ntTravel(g,jump)){
        HUD.ctxOn=null;if(!g.crownTransfer){CAM.x=g.player.x;CAM.y=g.player.y-80}sfx('open');
      }
    }};
  }
}

