// 拖着技能键选目标，照英雄联盟手游的拖法：按住键往外拖，自己身上拉出一条黄线，线头是准星，跟着拇指走。
// 准星挪到哪只怪身上，哪只就亮起来、脚下套金圈，松手就对它出招并锁住。没压在谁身上时算离准星最近的那只。
// 拇指挪一点，准星走一大截，手不用离开技能键。真把手指拖到怪身上松手也认。拖回键上松手就是不放了。
// 只打自己、只奶人的键不走这里。拇指走多远按屏幕上的实际大小算（khAimU），手机和平板手上的感觉一样。
const KH_AIM = { dead: 12, k1: 2.1, k2: .016, finger: 115, back: 100, peek: .16, tapT: .14, tapR: 22, slip: .07, keep: .12, roll: 5, near: 20, lit: .3 };
let khAim = null, khAimLock = null;
const khAimOn = () => SAVE.set.khAim !== 0;
const khAimK = () => HUD.btn[0].r / SK_WHEEL[0][2];
const khAimU = () => LH / CSSH;
const khAimTurn = (g, x, y) => { const a = bpAngle(g); if (!a) return [x, y]; const [dx, dy] = bpTurn(x - LW / 2, y - LH / 2, a); return [LW / 2 + dx, LH / 2 + dy] };
// 线从自己胸口出来
function khAimSelf(g) { const [X, Y] = W2S(g.player.x, g.player.y); return khAimTurn(g, X, Y - 30 * VIEW.z) }
// 看得见的怪，连同画在屏幕上的身子：脚底 X、Y，身子中心 x、y，半宽半高 hw、hh
function khAimFoes(g) {
  const out = [], z = VIEW.z;
  for (const u of g.units) {
    if (u.team !== 1 || !u.alive || u.reset || u.def?.sunk || u.fly || u.m7down || khFoeAway(g, u) || !u.combat && dist(g.player, u) > 620) continue;
    const boss = u.kind === 'boss', [X, Y] = W2S(u.x, u.y), d = anDim(u, z), top = boss ? khBossHeight(u) * z : Math.max(30, utop(u)) * z, w = boss ? khBossWidth(u, z) : d[0], h = boss ? top : clamp(d[1], 26 * z, top), [x, y] = khAimTurn(g, X, Y - top + h / 2);
    if (x < SAFE.l - 10 || x > LW - SAFE.r + 10 || y < -h * .3 || y > LH + 10) continue;
    out.push({ u, X, Y, x, y, hw: Math.max(16, w / 2), hh: Math.max(18, h / 2), boss, mx: x, my: y });
  }
  return out;
}
// 挤成一堆的怪，认的时候悄悄错开一点点（画面不动），每一只都留得出下手的地方。错开多少记着，下一帧接着用，不来回跳
function khAimSpread(list, off) {
  const s = list.filter(q => !q.boss), D = KH_AIM.near;
  for (const q of s) { const o = off.get(q.u.id); if (o) { q.mx += o[0] * .92; q.my += o[1] * .92 } }
  for (let n = off.size ? 5 : 24, moved = true; n && moved; n--) {
    moved = false;
    for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) {
      const p = s[i], q = s[j]; let dx = q.mx - p.mx, dy = q.my - p.my, l = Math.hypot(dx, dy); if (l >= D) continue;
      if (l < .5) { const t = p.u.id * 2.4 + q.u.id; dx = Math.cos(t); dy = Math.sin(t); l = 1 }
      const k = (D - l) / 2 / l; p.mx -= dx * k; p.my -= dy * k; q.mx += dx * k; q.my += dy * k; moved = true;
    }
  }
  off.clear();
  for (const q of s) { let x = q.mx - q.x, y = q.my - q.y; const l = Math.hypot(x, y); if (l > 18) { x *= 18 / l; y *= 18 / l; q.mx = q.x + x; q.my = q.y + y } if (l > .2) off.set(q.u.id, [x, y]) }
  return list;
}
// 准星离它多远。压在小怪身上最先算，再是压在首领身上（个头大，让着身边的小怪），都没压着就看谁离得近，没开打的往后排
function khAimScore(q, x, y) {
  const dx = Math.abs(x - q.x), dy = Math.abs(y - q.y), c = Math.hypot(x - q.mx, y - q.my);
  if (dx <= q.hw && dy <= q.hh) return q.boss ? 40 + 14 * Math.hypot(dx / q.hw, dy / q.hh) : Math.min(39, c);
  return 100 + Math.hypot(Math.max(0, dx - q.hw), Math.max(0, dy - q.hh)) + Math.min(60, c) * .25 + (q.u.combat ? 0 : 60);
}
// 这一格是不是冲着一只怪去的。炎环、咒焰点了天赋以后也要目标
function khAimSkill(g, i) {
  const id = g.bar[i], f = g.player.flags || {};
  return !SK[id] || !g.player.sk[i] ? null : id === 'm_ring' && f.t_firering ? T2_FIRE_RING : id === 'p_prayer' && f.t_hexflame ? T2_HEX : SK[id].tg === 'enemy' ? SK[id] : null;
}
function khAimRange(g, i) {
  const sk = i < 0 ? null : khAimSkill(g, i), p = g.player;
  return sk?.range ? khOrFold(g, p, 'range', sk.range === 'melee' ? p.r + MELEE_R : sk.range, g.bar[i]) : 0;
}
const khAimNear = (g, i, u) => { const r = khAimRange(g, i); return !r || dist(g.player, u) - u.r <= r };
// 眼前只有一只，没得挑，按下就放
const khAimable = (g, i) => khAimOn() && !khAim && g.state === 'play' && g.player.alive && (i < 0 || !!khAimSkill(g, i)) && khAimFoes(g).length > 1;
function khAimBegin(g, e, p, i) {
  khAim = { g, id: e.pointerId, i, x: p.x, y: p.y, px: p.x, py: p.y, qx: p.x, qy: p.y, qt: NOW, k: khAimK(), u: khAimU(), far: 0, list: [], off: new Map(), pick: 0, since: NOW, was: 0, wx: p.x, wy: p.y, held: 0, out: false, finger: false, t: NOW }; khAimLock = null;
  PT.set(e.pointerId, { role: 'aim', i });
  try { CV.setPointerCapture(e.pointerId) } catch { }
  khAimTick(g);
}
function khAimMove(p) {
  const a = khAim; if (!a) return; a.px = p.x; a.py = p.y; a.far = Math.max(a.far, Math.hypot(p.x - a.x, p.y - a.y) / a.u);
  if (a.far > KH_AIM.dead) a.out = true;
}
function khAimUp(g, e) {
  const a = khAim; if (!a || a.id !== e.pointerId) return;
  if (!g || a.g !== g || !live() || e.type !== 'pointerup') return void (khAim = null);
  // 快手点一下难免滑出去一点，这种还算轻点，不换人
  if (!a.out || NOW - a.t < KH_AIM.tapT && a.far < KH_AIM.tapR) { khAim = null; if (a.i >= 0) { press(a.i); g.input.hold[a.i] = 0 } else { g.input.cycle = 1; sfx('click', .6) } return }
  // 松手时手指没大动，亮着谁就是谁。还在往外甩，按手指最后停的地方算，不等准星慢慢跟上来
  if (!(a.pick && Math.hypot(a.px - a.fx, a.py - a.fy) < KH_AIM.roll * a.u) && !khAimTick(g, true)) return void (khAim = null);
  khAim = null;
  // 抬手那一下拇指会滚一点，准星跟着跳到旁边：刚换不到 0.07 秒、手指又几乎没动的，用前面稳稳亮着的那只
  let id = a.pick; if (id && NOW - a.since < KH_AIM.slip && a.held >= KH_AIM.keep && Math.hypot(a.px - a.wx, a.py - a.wy) < KH_AIM.roll * a.u && g.byId[a.was]?.alive) id = a.was;
  if (!id) return;
  g.input.target = id; HUD.lastPick = id; khAimLock = { g, id, t: NOW };
  if (a.i >= 0) { press(a.i); g.input.hold[a.i] = 0 } else sfx('click', .6);
}
// 拇指离开键多远，准星就离自己多远：近处走得慢，好对准；越往外越快，几下就到屏幕边
const khAimReach = t => t > 0 ? KH_AIM.k1 * t + KH_AIM.k2 * t * t : 0;
// 键离屏幕边太近、拇指没地方走的那一侧，走得快一点补上
function khAimFit(a, vx, vy) {
  const fit = (need, room) => clamp(need / Math.max(20, khAimReach((room - 2) / a.u - KH_AIM.dead)), 1, 2.2);
  return [vx > 0 ? fit(150, LW - a.x) : 1, vy > 0 ? fit(90, LH - a.y) : 1];
}
function khAimSpot(g, a, list) {
  const vx = a.px - a.x, vy = a.py - a.y, L = Math.hypot(vx, vy), l = L / a.u, D = KH_AIM.dead; [a.sx, a.sy] = khAimSelf(g);
  if (a.finger ? l < KH_AIM.back : l > KH_AIM.finger) a.finger = !a.finger;      // 手指已经离键很远，那就是要拖到怪身上去：准星直接跟着手指
  if (a.finger) return [a.px, a.py, true];
  if (l <= D) return [a.sx, a.sy, false];
  const [kx, ky] = khAimFit(a, vx, vy), far = Math.max(60, ...list.map(q => Math.hypot(q.x - a.sx, q.y - a.sy))) + 34, r = khAimReach(l - D);
  let dx = vx / L * r * kx, dy = vy / L * r * ky; const m = Math.min(1, far / Math.hypot(dx, dy)); dx *= m; dy *= m;
  return [clamp(a.sx + dx, SAFE.l + 6, LW - SAFE.r - 6), clamp(a.sy + dy, 12, LH - 12), true];
}
function khAimTick(g, now) {
  const a = khAim; if (!a) return null;
  if (a.g !== g || !live() || g.state !== 'play' || !g.player.alive) return khAim = null;
  const list = a.list = khAimSpread(khAimFoes(g), a.off), [tx, ty, on] = khAimSpot(g, a, list);
  const s = now || !on || a.cx === undefined ? 1 : clamp(.5 + Math.hypot(tx - a.cx, ty - a.cy) / 90, .5, 1); a.cx = s === 1 ? tx : a.cx + (tx - a.cx) * s; a.cy = s === 1 ? ty : a.cy + (ty - a.cy) * s;
  // 手指停稳了，亮着的那只就不乱换，除非它自己走开；手指还在挪，只留一点点黏性
  if (Math.hypot(a.px - a.qx, a.py - a.qy) > 1.2 * a.u) { a.qx = a.px; a.qy = a.py; a.qt = NOW }
  const hold = NOW - a.qt > .12 ? 22 : 3; let id = 0, bs = 1e9;
  if (on) for (const q of list) { const v = khAimScore(q, a.cx, a.cy) - (q.u.id === a.pick ? hold : 0); if (v < bs) { bs = v; id = q.u.id } }
  if (id !== a.pick) { a.was = a.pick; a.held = NOW - a.since; a.since = NOW; a.pick = id; if (id) sfx('click', .35) } else { a.wx = a.px; a.wy = a.py }
  a.fx = a.px; a.fy = a.py; return a;
}
// 选中的那只：身上亮一层，脚下一个圈。圈的后半边淡，像套在它脚上
function khAimMark(c, g, q, col, k, wide) {
  const [x, y] = khAimTurn(g, q.X, q.Y), rot = bpAngle(g) || 0, rx = clamp(q.hw * (q.boss ? 1 : .9) + 5, 22, 112) * wide, ry = Math.max(11, rx * KY), R = Math.max(q.hw, q.hh) * 1.55;
  c.globalCompositeOperation = 'lighter'; c.globalAlpha = k * (.34 + .1 * Math.sin(NOW * 9)); c.drawImage(GLOW.white, q.x - R, q.y - R, R * 2, R * 2); c.globalCompositeOperation = 'source-over';
  for (const [f, t, al] of [[PI, TAU, .38], [0, PI, 1]]) {
    c.globalAlpha = k * al; c.beginPath(); c.ellipse(x, y, rx, ry, rot, f, t);
    c.strokeStyle = 'rgba(24,16,4,.8)'; c.lineWidth = 6; c.stroke(); c.strokeStyle = col; c.lineWidth = 3; c.stroke();
  }
  c.globalAlpha = 1;
}
function khAimDraw(c, g) {
  // 松手锁住的一下：圈往里一收
  const L = khAimLock; if (L) { const k = (NOW - L.t) / KH_AIM.lit, q = L.g === g && k < 1 ? khAimFoes(g).find(q => q.u.id === L.id) : null; if (q) { c.save(); c.lineCap = 'butt'; khAimMark(c, g, q, '#ffe9a8', 1 - k * k, 1 + .7 * (1 - k) * (1 - k)); c.restore() } else khAimLock = null }
  const a = khAimTick(g); if (!a) return; if (a.i >= 0) HUD.down[a.i] = NOW;
  a.show = a.out || NOW - a.t >= KH_AIM.peek; if (!a.show) return;
  const s = Math.max(.8, a.k), hit = a.list.find(q => q.u.id === a.pick), near = !hit || khAimNear(g, a.i, hit.u), col = near ? '#ffd34d' : '#b9c4d0';
  c.save();
  // 够得着的圈
  const R = khAimRange(g, a.i) * VIEW.z; if (R && R < LW * .7) { const [X, Y] = W2S(g.player.x, g.player.y), [x, y] = khAimTurn(g, X, Y); c.beginPath(); c.ellipse(x, y, R, R * KY, bpAngle(g) || 0, 0, TAU); c.strokeStyle = 'rgba(255,221,130,.34)'; c.lineWidth = 1.5; c.stroke() }
  if (hit) khAimMark(c, g, hit, col, 1, 1);
  c.lineCap = 'round';
  const dx = a.cx - a.sx, dy = a.cy - a.sy, l = Math.hypot(dx, dy), r = 11 * s;
  if (hit && l > r + 12) {
    c.beginPath(); c.moveTo(a.sx + dx / l * 10, a.sy + dy / l * 10); c.lineTo(a.cx - dx / l * r, a.cy - dy / l * r);
    c.strokeStyle = 'rgba(24,16,4,.6)'; c.lineWidth = 5.5; c.stroke(); c.strokeStyle = col; c.lineWidth = 2.6; c.stroke();
  }
  if (hit) {
    c.beginPath(); c.arc(a.cx, a.cy, r, 0, TAU); c.strokeStyle = 'rgba(24,16,4,.75)'; c.lineWidth = 5.5; c.stroke(); c.strokeStyle = col; c.lineWidth = 2.8; c.stroke();
    c.beginPath(); c.arc(a.cx, a.cy, 2.8 * s, 0, TAU); c.fillStyle = col; c.fill();
    const idle = !hit.u.combat && a.list.some(q => q.u.combat), say = hit.u.name + (near ? idle ? ' · 没开打' : '' : ' · 够不着');
    // 名字写在那一堆血条上面，不盖住血条
    const bar = khFoeLast.get(hit.u.id); let top = Math.min(hit.y - hit.hh - 7, a.finger ? a.cy - 34 : 1e9);
    if (bar) for (const q of khFoeLast.values()) if (Math.abs(q.x - bar.x) < q.w / 2 + 36 && q.top <= bar.top && q.top > bar.top - 44) top = Math.min(top, q.top);
    txt(c, say, clamp(hit.x, SAFE.l + 56, LW - SAFE.r - 56), Math.max(12, top - 7), '700 12px ' + FONT, near ? '#ffe9b0' : '#d5dce5', 'center', 3);
  }
  const b = a.i < 0 ? HUD.cyc : HUD.btn[a.i], J = 54 * a.k, vx = a.px - a.x, vy = a.py - a.y, m = Math.min(1, J / (Math.hypot(vx, vy) || 1));
  c.beginPath(); c.arc(b.x, b.y, J + 6 * a.k, 0, TAU); c.fillStyle = 'rgba(12,10,8,.3)'; c.fill(); c.strokeStyle = 'rgba(255,215,102,.45)'; c.lineWidth = 1.5; c.stroke();
  c.beginPath(); c.arc(b.x + vx * m, b.y + vy * m, 14 * a.k, 0, TAU); c.fillStyle = a.pick || !a.out ? 'rgba(255,211,77,.88)' : 'rgba(210,205,195,.6)'; c.fill();
  if (a.out && !a.pick) { const y = b.y - J - 18 * a.k; rr(c, b.x - 38, y - 11, 76, 20, 6); c.fillStyle = 'rgba(28,18,14,.92)'; c.fill(); txt(c, '松手就取消', b.x, y + 4, '700 12px ' + FONT, '#ffb9a4', 'center', 0) }
  c.restore();
}
