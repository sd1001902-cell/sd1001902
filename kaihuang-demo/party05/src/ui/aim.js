// 拖着技能键选目标。轻点照旧；按住往外拖是选怪，松手才出招；拖回键上再松手就是不放了。
// 起点是现在打的那只，不是自己：怪常常挤在远处一小团，从自己拉线分不出哪只。
// 贴在一起的怪在选的时候先摊开，每只头上一个小牌，拖一点点就能换到旁边那只。
// 只有一只可打、只打自己、只奶人的键不走这里，按下立刻放。尺寸按手机写，平板跟技能盘一起缩。
const KH_AIM = { dead: 15, reach: 44, gap: 36, stick: 7, peek: .16, tapT: .14, tapR: 24 };
let khAim = null;
const khAimOn = () => SAVE.set.khAim !== 0;
const khAimK = () => HUD.btn[0].r / SK_WHEEL[0][2];
// 小牌的位置：怪在头顶，自己在胸口。画面有倾斜时跟着转
function khAimAt(g, u) {
  const [X, Y] = W2S(u.x, u.y), h = u.team === 1 ? Math.min(utop(u) * VIEW.z, 110) + 6 : 30 * VIEW.z, a = bpAngle(g);
  if (!a) return [X, Y - h];
  const [dx, dy] = bpTurn(X - LW / 2, Y - h - LH / 2, a); return [LW / 2 + dx, LH / 2 + dy];
}
// 正在打的时候只在打着的怪里选，拖歪了也不会把下一波拉过来
function khAimFoes(g) {
  const all = []; let on = 0;
  for (const u of g.units) {
    if (u.team !== 1 || !u.alive || u.reset || u.def?.sunk || u.fly || u.m7down || !u.combat && dist(g.player, u) > 560) continue;
    const [x, y] = khAimAt(g, u); if (x < SAFE.l - 6 || x > LW - SAFE.r + 6 || y < -20 || y > LH + 10) continue;
    all.push(u); if (u.combat) on++;
  }
  return on ? all.filter(u => u.combat) : all;
}
// 这一格是不是冲着一只怪去的。炎环、咒焰点了天赋以后也要目标
function khAimSkill(g, i) {
  const id = g.bar[i], f = g.player.flags || {};
  return !SK[id] || !g.player.sk[i] ? null : id === 'm_ring' && f.t_firering ? T2_FIRE_RING : id === 'p_prayer' && f.t_hexflame ? T2_HEX : SK[id].tg === 'enemy' ? SK[id] : null;
}
function khAimable(g, i) { return khAimOn() && !khAim && g.state === 'play' && g.player.alive && (i < 0 || !!khAimSkill(g, i)) && khAimFoes(g).length > 1 }
function khAimNear(g, i, u) {
  const sk = i < 0 ? null : khAimSkill(g, i), p = g.player; if (!sk?.range) return true;
  return dist(p, u) - u.r <= khOrFold(g, p, 'range', sk.range === 'melee' ? p.r + MELEE_R : sk.range, g.bar[i]);
}
function khAimBegin(g, e, p, i) {
  khAim = { g, id: e.pointerId, i, x: p.x, y: p.y, px: p.x, py: p.y, k: khAimK(), far: 0, off: {}, list: [], from: g.player.target, pick: 0, out: false, t: NOW };
  PT.set(e.pointerId, { role: 'aim', i });
  try { CV.setPointerCapture(e.pointerId) } catch { }
  khAimTick(g);
}
function khAimMove(p) {
  const a = khAim; if (!a) return; a.px = p.x; a.py = p.y; a.far = Math.max(a.far, Math.hypot(p.x - a.x, p.y - a.y));
  if (a.far > KH_AIM.dead * a.k) a.out = true;
}
function khAimUp(g, e) {
  const a = khAim; if (!a || a.id !== e.pointerId) return; khAim = null;
  if (!g || a.g !== g || !live() || e.type !== 'pointerup') return;
  // 快手点一下难免滑出去一点，这种还算轻点，不换人
  const tap = !a.out || NOW - a.t < KH_AIM.tapT && a.far < KH_AIM.tapR * a.k;
  if (!tap) { if (!a.pick) return; g.input.target = a.pick; HUD.lastPick = a.pick }
  if (a.i >= 0) { press(a.i); g.input.hold[a.i] = 0 } else if (tap) { g.input.cycle = 1; sfx('click', .6) }
}
// 每帧算一次：先摊开，再从起点按拇指的方向和幅度找离得最近的那只
function khAimTick(g) {
  const a = khAim; if (!a) return null;
  if (a.g !== g || !live() || g.state !== 'play' || !g.player.alive) return khAim = null;
  const gap = KH_AIM.gap * Math.max(.8, a.k), list = khAimFoes(g).map(u => { const [x, y] = khAimAt(g, u), o = a.off[u.id] || [0, 0]; return { u, x, y, X: x + o[0], Y: y + o[1] } });
  a.list = list; if (!list.length) { a.pick = 0; return a }
  for (let it = 0; it < 8; it++) for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const p = list[i], q = list[j]; let dx = q.X - p.X, dy = q.Y - p.Y, l = Math.hypot(dx, dy); if (l >= gap) continue;
    if (l < .5) { const w = p.u.id * 2.4 + q.u.id; dx = Math.cos(w); dy = Math.sin(w); l = 1 }
    const s = (gap - l) / 2 / l; p.X -= dx * s; p.Y -= dy * s; q.X += dx * s; q.Y += dy * s;
  }
  for (const q of list) a.off[q.u.id] = [(q.X - q.x) * .97, (q.Y - q.y) * .97];
  let from = list.find(q => q.u.id === a.from);
  if (!from && a.ax === undefined) { from = list.reduce((m, q) => dist(g.player, q.u) < dist(g.player, m.u) ? q : m); a.from = from.u.id }
  if (from) { a.ax = from.X; a.ay = from.Y }                      // 拖到一半起点那只死了：停在它倒下的地方，光标不跳
  const vx = a.px - a.x, vy = a.py - a.y, l = Math.hypot(vx, vy), R = KH_AIM.reach * a.k;
  const want = clamp(Math.max(...list.map(q => Math.hypot(q.X - a.ax, q.Y - a.ay))) / (R * .8), .9, 7); a.gain = a.gain ? a.gain + (want - a.gain) * .2 : want;
  if (l <= KH_AIM.dead * a.k) { a.pick = 0; return a }
  const m = Math.min(l, R) / l * a.gain, cx = a.ax + vx * m, cy = a.ay + vy * m;
  let best = null, bd = 1e9; for (const q of list) { const d = Math.hypot(q.X - cx, q.Y - cy) - (q.u.id === a.pick ? KH_AIM.stick : 0); if (d < bd) { bd = d; best = q } }
  if (best.u.id !== a.pick) { a.pick = best.u.id; sfx('click', .35) }
  return a;
}
function khAimDraw(c, g) {
  const a = khAimTick(g); if (!a) return; if (a.i >= 0) HUD.down[a.i] = NOW;
  a.show = a.out || NOW - a.t >= KH_AIM.peek; if (!a.show) return;
  const s = Math.max(.8, a.k), [sx, sy] = khAimAt(g, g.player), hit = a.list.find(q => q.u.id === (a.out ? a.pick : a.from));
  c.save(); c.lineCap = 'round';
  for (const q of a.list) if (q !== hit) {
    if (Math.hypot(q.X - q.x, q.Y - q.y) > 9) { c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.X, q.Y); c.strokeStyle = 'rgba(255,236,200,.4)'; c.lineWidth = 1; c.stroke() }
    khAimChip(c, q, (q.u.kind === 'boss' ? 12.5 : 10) * s, false, '');
  }
  if (hit) {
    const near = khAimNear(g, a.i, hit.u), col = near ? '#ffd766' : '#a9b4c2', l = Math.hypot(hit.X - sx, hit.Y - sy) || 1, ux = (hit.X - sx) / l, uy = (hit.Y - sy) / l, r = 14 * s;
    if (l > r + 18) {
      c.beginPath(); c.moveTo(sx + ux * 14, sy + uy * 14); c.lineTo(hit.X - ux * (r + 2), hit.Y - uy * (r + 2)); if (!near) c.setLineDash([7, 7]);
      c.strokeStyle = 'rgba(20,14,6,.7)'; c.lineWidth = 5.5; c.stroke(); c.strokeStyle = col; c.lineWidth = 2.4; c.stroke(); c.setLineDash([]);
    }
    khAimChip(c, hit, r, true, col);
    txt(c, near ? hit.u.name : hit.u.name + ' · 够不着', clamp(hit.X, SAFE.l + 50, LW - SAFE.r - 50), Math.max(12, hit.Y - r - 6), '700 12px ' + FONT, near ? '#ffe9b0' : '#d5dce5', 'center', 3);
  }
  const b = a.i < 0 ? HUD.cyc : HUD.btn[a.i], R = KH_AIM.reach * a.k, vx = a.px - a.x, vy = a.py - a.y, m = Math.min(1, R / (Math.hypot(vx, vy) || 1));
  c.beginPath(); c.arc(b.x, b.y, R + 8 * a.k, 0, TAU); c.fillStyle = 'rgba(12,10,8,.32)'; c.fill(); c.strokeStyle = 'rgba(255,215,102,.5)'; c.lineWidth = 1.5; c.stroke();
  c.beginPath(); c.arc(b.x + vx * m, b.y + vy * m, 13 * a.k, 0, TAU); c.fillStyle = a.pick || !a.out ? 'rgba(255,215,102,.88)' : 'rgba(210,205,195,.6)'; c.fill();
  if (a.out && !a.pick) { const y = b.y - R - 20 * a.k; rr(c, b.x - 38, y - 11, 76, 20, 6); c.fillStyle = 'rgba(28,18,14,.92)'; c.fill(); txt(c, '松手就取消', b.x, y + 4, '700 12px ' + FONT, '#ffb9a4', 'center', 0) }
  c.restore();
}
// 小牌：外圈和数字是血量，三成以下整块发红；正在读条的能打断发紫、不能打断发灰；精英和首领镶金边
function khAimChip(c, q, r, on, col) {
  const u = q.u, hp = clamp(u.hp / u.hpMax, 0, 1), low = hp < .3, cast = u.bc?.id === 'cast';
  c.beginPath(); c.arc(q.X, q.Y, r, 0, TAU); c.fillStyle = cast ? u.bc.intr ? '#5b35a8' : '#4c4844' : low ? '#8c1f14' : on ? '#4a2a14' : 'rgba(26,20,18,.88)'; c.fill();
  c.beginPath(); c.arc(q.X, q.Y, r - 1.5, -PI / 2, -PI / 2 + TAU * Math.max(.02, hp)); c.strokeStyle = low ? '#ffb45a' : on ? '#ff7a5c' : '#d0533f'; c.lineWidth = 3; c.stroke();
  c.beginPath(); c.arc(q.X, q.Y, r + 1, 0, TAU); c.strokeStyle = on ? col : u.elite || u.kind === 'boss' ? '#d8a030' : 'rgba(0,0,0,.6)'; c.lineWidth = on ? 2.6 : 1.4; c.stroke();
  txt(c, cast && u.bc.intr ? '断' : String(Math.max(1, Math.round(100 * hp))), q.X, q.Y + r * .34, '700 ' + (r * (cast && u.bc.intr ? .95 : .86)).toFixed(1) + 'px ' + (cast && u.bc.intr ? FONT : FONTN), low && !cast ? '#ffe28a' : '#fff4dc', 'center', 0);
}
