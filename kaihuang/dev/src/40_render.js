/* ================= 战场绘制 + 把内核的事件变成特效和声音 ================= */
let CV = null, CX = null, LW = 866, LH = 400, PXS = 2, NOW = 0, FDT = 1 / 60, VIG = null;
const VIEW = { z: .9 }, CAM = { x: 0, y: 200, sx: 0, sy: 0 };
const FX = { parts: [], texts: [], decals: [], rings: [], beams: [], shake: 0, flash: 0, flashC: '255,255,255', banner: null, toast: null, hint: {}, low: false };
const RS = new Map();
function rs(u) { let r = RS.get(u.id); if (!r) { r = { a: u.face, mv: 0, dead: 0 }; RS.set(u.id, r) } return r }
const W2S = (wx, wy) => [(wx - CAM.x) * VIEW.z + LW / 2 + CAM.sx, (wy - CAM.y) * VIEW.z * KY + LH / 2 + CAM.sy];
function fxReset() { FX.parts.length = FX.texts.length = FX.decals.length = FX.rings.length = FX.beams.length = 0; FX.shake = FX.flash = 0; FX.banner = FX.toast = null; FX.hint = {}; RS.clear(); LIGHTS.length = 0 }
function part(o) { if (FX.parts.length > (FX.low ? 160 : 420)) return; const p = Object.assign({ z: 0, vx: 0, vy: 0, vz: 0, g: 0, life: .5, r: 3, c: 'white', drag: 0 }, o); p.max = p.life; p.add = !!GLOW[p.c]; FX.parts.push(p) }
function burst(x, y, z, n, c, sp, r, life, up) { if (FX.low) n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (.35 + Math.random() * .65); part({ x, y, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7, vz: (up || 0) * (.4 + Math.random() * .8), g: up ? 260 : 0, life: life * (.6 + Math.random() * .6), r: r * (.6 + Math.random() * .7), c, drag: 2.2 }) } }
function ftext(x, y, z, s, col, size, o) { FX.texts.push(Object.assign({ x, y, z, s: String(s), col, size, t: 0, life: .95, vx: (Math.random() - .5) * 26, vz: 46 }, o)); if (FX.texts.length > 26) FX.texts.shift() }
function ring(x, y, r0, r1, life, col, w) { FX.rings.push({ x, y, r0, r1, t: 0, life, col, w: w || 3 }) }
function beam(a, b, col, life) { FX.beams.push({ a, b, col, t: 0, life: life || .3 }) }
function banner(s, col, life) { FX.banner = { s, col: col || '#f0e6d0', t: 0, life: life || 2.2 } }
function toast(s, key) { if (key) { if (FX.hint[key] && NOW - FX.hint[key] < 1.8) return; FX.hint[key] = NOW } FX.toast = { s, t: 0, life: 1.7 } }
function drainEvents(G) {
  const P = G.player, me = P.id;
  for (const e of G.ev) switch (e.k) {
    case 'dmg': {
      const t = G.byId[e.t]; if (!t) break; const big = t.kind === 'boss', z = big ? 85 : 34;
      if (e.s === me && e.v + e.abs > 0) ftext(t.x + (Math.random() - .5) * (big ? 56 : 16), t.y, z + 24, e.v + e.abs, e.crit ? '#ffd766' : '#f4efe4', e.crit ? 19 : 14);
      if (e.t === me) { if (e.v > 0) ftext(t.x, t.y, 60, '-' + e.v, '#ff5a48', e.av ? 21 : 15, { vx: 0 }); else if (e.abs > 0) ftext(t.x, t.y, 60, '挡 ' + e.abs, '#e0d8b0', 12); if (e.av && e.v > 0) { FX.flash = Math.max(FX.flash, .28); FX.flashC = '255,50,30'; FX.shake = Math.max(FX.shake, 5) } }
      if (e.v > 0 && e.s) burst(t.x, t.y, z, e.s === me || t === P ? 4 : 2, big ? 'cyan' : t.team === 0 ? 'red' : 'ice', 60, 3.5, .25, 0);
    } break;
    case 'heal': { const t = G.byId[e.t]; if (!t || e.v <= 0) break; if (e.s === me || e.t === me) ftext(t.x, t.y, 62, '+' + e.v, '#7fe08a', 14); for (let i = 0; i < 3; i++) part({ x: t.x + (Math.random() - .5) * 22, y: t.y + (Math.random() - .5) * 8, z: 8 + Math.random() * 30, vz: 40 + Math.random() * 30, life: .7, r: 4.5, c: 'green' }) } break;
    case 'sk': {
      const u = G.byId[e.u], t = G.byId[e.t], mine = e.u === me, v = mine ? 1 : .32; if (!u) break;
      switch (e.id) {
        case 'w_slash': case 'r_stab': sfx('swing', v); sfx('hit', v * .8); break;
        case 'w_bash': case 'r_kick': sfx('clang', v); break;
        case 'w_taunt': sfx('taunt', v); ring(u.x, u.y, 10, 130, .4, '216,88,60', 3); if (t) ftext(t.x, t.y, t.kind === 'boss' ? 160 : 62, '！', '#ff7050', 24, { vx: 0 }); break;
        case 'w_quake': sfx('quake', v); ring(u.x, u.y, 20, 135, .35, '200,150,90', 6); burst(u.x, u.y, 2, 16, 'gold', 150, 5, .5, 90); FX.shake = Math.max(FX.shake, mine ? 4.5 : 2); break;
        case 'w_wall': sfx('shield', v); ring(u.x, u.y, 34, 14, .3, '170,190,210', 3); break;
        case 'w_charge': sfx('swing', v); break;
        case 'm_bolt': sfx('fire', v); break; case 'm_ice': sfx('ice', v); break;
        case 'm_counter': sfx('intr', v * .6); if (t) beam([u.x, u.y, 42], [t.x, t.y, t.kind === 'boss' ? 95 : 20], '181,140,240', .22); break;
        case 'm_ring': sfx('ice', v); ring(u.x, u.y, 20, 150, .4, '150,215,245', 6); burst(u.x, u.y, 4, 16, 'ice', 180, 5, .45, 0); break;
        case 'm_meteor': sfx('fire', v); break;
        case 'p_mend': case 'p_grace': sfx(e.id === 'p_grace' ? 'holy' : 'heal', v); if (t) { beam([u.x, u.y, 44], [t.x, t.y, 34], '255,232,150', .3); burst(t.x, t.y, 30, e.id === 'p_grace' ? 16 : 6, 'gold', 55, 5, .5, 60) } break;
        case 'p_hot': sfx('heal', v * .7); if (t) burst(t.x, t.y, 20, 7, 'green', 40, 4.5, .6, 50); break;
        case 'p_ward': sfx('shield', v); if (t) ring(t.x, t.y, 44, 22, .3, '255,236,170', 3); break;
        case 'p_prayer': sfx('holy', v); ring(u.x, u.y, 30, 320, .6, '255,232,150', 4); break;
        case 'p_purify': sfx('holy', v * .7); if (t) burst(t.x, t.y, 30, 12, 'white', 70, 4, .5, 40); break;
        case 'h_pierce': sfx('bow', v); break;
      }
    } break;
    case 'swing': sfx('swing', e.u === me ? .7 : .22); break;
    case 'shoot': { const u = G.byId[e.u]; sfx(u && u.cls === 'hunter' ? 'bow' : 'holy', e.u === me ? .45 : .18) } break;
    case 'cast': if (e.u === me) sfx('cast', .8); break;
    case 'hit': { const t = G.byId[e.t]; if (!t) break; const z = t.kind === 'boss' ? 88 : 20; if (e.p === 'fire') { sfx('fireHit', .7); burst(t.x, t.y, z, 12, 'fire', 120, 7, .4, 30) } else if (e.p === 'ice') burst(t.x, t.y, z, 9, 'ice', 110, 4.5, .35, 0); else if (e.p === 'holy') burst(t.x, t.y, z, 5, 'gold', 70, 4, .3, 0); else sfx('hit', .18) } break;
    case 'boom':
      if (e.fire) { sfx('boom', .9); burst(e.x, e.y, 6, 26, 'fire', 220, 10, .6, 120); ring(e.x, e.y, 20, e.r, .35, '255,150,70', 5); FX.decals.push({ x: e.x, y: e.y, r: e.r * .8, t: 0, life: 7 }); FX.shake = Math.max(FX.shake, 3) }
      else if (e.cone) { sfx('smash', 1); FX.shake = Math.max(FX.shake, 5); FX.rings.push({ x: e.x, y: e.y, r0: e.r * .45, r1: e.r, t: 0, life: .3, col: '255,225,200', w: 10, a: e.a, half: e.half }); for (let i = 0; i < 14; i++) { const a = e.a + (Math.random() - .5) * 2 * e.half, d = e.r * (.4 + Math.random() * .6); part({ x: e.x + Math.cos(a) * d, y: e.y + Math.sin(a) * d, z: 4, vx: Math.cos(a) * 60, vy: Math.sin(a) * 40, vz: 50 + Math.random() * 50, g: 240, life: .55, r: 3.5, c: 'rgba(130,120,104,.75)' }) } }
      else { sfx('star', .9); burst(e.x, e.y, 6, 20, 'cyan', 190, 8, .55, 110); burst(e.x, e.y, 6, 8, 'violet', 120, 9, .5, 70); ring(e.x, e.y, 10, e.r, .3, '150,210,255', 5); FX.decals.push({ x: e.x, y: e.y, r: e.r * .75, t: 0, life: 6 }); FX.shake = Math.max(FX.shake, 2.5) } break;
    case 'smash': { sfx('smash', .7); const t = G.byId[e.t]; if (t) burst(t.x, t.y, 4, 8, 'rgba(130,120,104,.75)', 90, 3.5, .4, 60); FX.shake = Math.max(FX.shake, t === P ? 3 : 1.2) } break;
    case 'bcast':
      if (e.id === 'shock') { sfx('alarm', 1); const can = P.alive && (P.cls === 'warrior' || P.cls === 'mage'), duty = can && G.intr && G.intr.who === 'player'; banner(duty ? '星骸震荡——该你打断！' : can ? '星骸震荡——这次队友打断' : '星骸震荡——队友会打断', duty ? '#ffd766' : '#d8cfe8', 2.6) }
      else if (e.id === 'cleave') sfx('warn', .8);
      else if (e.id === 'star') { sfx('warn', .6); for (const z of G.zones) if (z.star && inZone(z, P.x, P.y, 0)) { toast('脚下有圈，走出去！', 'star'); break } }
      else if (e.id === 'shatter') { sfx('roar', 1); banner('巨像崩解——星骸裂片要爬出来了', '#9fd8ff', 2.6) } break;
    case 'intr': { const b = G.byId[e.t]; sfx('intr', 1); ftext(b.x, b.y, 175, '打断！', '#ffffff', 22, { life: 1.2, vx: 0 }); burst(b.x, b.y, 100, 14, 'white', 150, 5, .35, 0); if (e.by === me) banner('断得好', '#ffd766', 1.2); else if (FX.banner) FX.banner.life = Math.min(FX.banner.life, FX.banner.t + .35) } break;
    case 'shock': sfx('shock', 1); FX.flash = .5; FX.flashC = '150,190,255'; FX.shake = 7; ring(G.boss.x, G.boss.y, 40, 640, .7, '150,200,255', 10); banner('震荡放出来了——全队掉血，首领变强', '#ff8a70', 2.4); break;
    case 'adds': { const r = CLS[P.cls].role; banner(r === 'tank' ? '小怪出来了——震地、挑衅，把它们拉住' : r === 'heal' ? '小怪出来了——盯紧被咬的队友' : '小怪出来了——点它，先杀小怪', '#9fd8ff', 3); sfx('roar', .6); for (const a of G.units) if (a.kind === 'add') burst(a.x, a.y, 10, 12, 'cyan', 120, 6, .5, 80) } break;
    case 'dot': if (e.t === me) toast(P.cls === 'priest' ? '你中了「蚀星」，按净化' : '你中了「蚀星」，牧师会净化', 'dot'); else if (P.cls === 'priest') toast('有人中了「蚀星」，按净化', 'dot'); break;
    case 'die': {
      const u = G.byId[e.u]; if (!u) break;
      if (u.kind === 'boss') { sfx('boom', 1); FX.flash = .6; FX.flashC = '170,220,255'; FX.shake = 8; banner('碎星巨像倒下了', '#ffd766', 3) }
      else if (u.kind === 'add') { burst(u.x, u.y, 14, 16, 'cyan', 160, 6, .5, 90); sfx('ice', .7) }
      else { sfx('die', 1); if (u === P) banner('你倒下了', '#ff5a48', 3); else toast(u.name + '（' + CLS[u.cls].n + '）倒下了') }
    } break;
    case 'enrage': banner('首领狂暴了！', '#ff5a48', 3); sfx('roar', 1); break;
    case 'pull': sfx('pull', 1); banner('开打', '#f0e6d0', 1.1); break;
    case 'blink': { const u = G.byId[e.u]; sfx('blink', e.u === me ? 1 : .4); burst(e.ox, e.oy, 30, 12, 'violet', 80, 6, .4, 0); burst(u.x, u.y, 30, 12, 'violet', 80, 6, .4, 0) } break;
    case 'fail': { const m = { range: '太远了，靠近点', res: P.cls === 'warrior' ? '怒气不够' : '法力不够', moving: '读条要站定，先停下', nodot: '没有人中「蚀星」', notarget: '没有目标', close: '太近了，冲不起来' }[e.why]; if (m) { toast(m, e.why); sfx('fail', .7) } HUD.shake = { id: e.id, t: NOW } } break;
  }
  G.ev.length = 0;
}
function zonePath(c, z, k) {
  const [X, Y] = W2S(z.x, z.y), rx = z.r * VIEW.z * k, ry = rx * KY; c.beginPath();
  if (z.kind === 'circle') c.ellipse(X, Y, rx, ry, 0, 0, TAU); else { c.moveTo(X, Y); c.ellipse(X, Y, rx, ry, 0, z.a - z.half, z.a + z.half); c.closePath() }
}
function drawFlame(c, X, Y, s, t, ph) {
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) { const w = (9 - i * 2.4) * s, h = (24 - i * 5.5) * s * (1 + Math.sin(t * (9 + i * 3) + ph + i) * .13), sw = Math.sin(t * (6 + i * 2) + ph * 2 + i) * 3 * s; c.fillStyle = ['rgba(200,70,20,.8)', 'rgba(245,140,40,.8)', 'rgba(255,228,150,.85)'][i]; c.beginPath(); c.moveTo(X - w, Y); c.quadraticCurveTo(X - w * 1.1, Y - h * .5, X + sw, Y - h); c.quadraticCurveTo(X + w * 1.1, Y - h * .5, X + w, Y); c.quadraticCurveTo(X, Y + w * .5, X - w, Y); c.fill() }
  c.globalCompositeOperation = 'source-over';
}
function drawUnit(c, G, u, al, t, dt) {
  const r = rs(u), wx = lerp(u.px, u.x, al), wy = lerp(u.py, u.y, al), [X, Y] = W2S(wx, wy), Z = VIEW.z, P = G.player;
  r.a += angDiff(r.a, u.face) * (1 - Math.exp(-dt * (u.kind === 'boss' ? 30 : 15))); r.mv += ((u.moving ? 1 : 0) - r.mv) * (1 - Math.exp(-dt * 12));
  if (!u.alive) r.dead = Math.min(1, r.dead + dt / (u.kind === 'boss' ? 1.7 : .45));
  const at = u.actT + (G.state === 'fight' ? al * TICK : 0);
  if (u.kind === 'boss') {
    const hit = u.hitT > 0 ? 1 : 0; drawGolem(c, X + (hit ? (Math.random() - .5) * 1.5 : 0), Y, { s: Z, a: r.a, t, act: u.act, at, mv: r.mv, walk: u.walk, bc: u.bc, dead: r.dead, enr: u.enr });
    if (u.bc && u.bc.id === 'shock' && !FX.low) { const a = Math.random() * TAU, d = 110 + Math.random() * 60; part({ x: wx + Math.cos(a) * d, y: wy + Math.sin(a) * d, z: 40 + Math.random() * 90, vx: -Math.cos(a) * d * 1.6, vy: -Math.sin(a) * d * 1.6, life: .55, r: 5, c: 'violet' }) }
    return;
  }
  if (u.kind === 'add') { if (r.dead >= 1) return; c.globalAlpha = 1 - r.dead; drawShard(c, X, Y, { s: Z, t, mv: r.mv, walk: u.walk, idx: u.idx, stun: u.stun > 0 }); c.globalAlpha = 1; if (hasBuff(u, 'root') || hasBuff(u, 'slow')) { c.strokeStyle = 'rgba(160,225,255,.8)'; c.lineWidth = 2; c.beginPath(); c.ellipse(X, Y, 20 * Z, 20 * Z * KY, 0, 0, TAU); c.stroke() } return }
  const L = LOOK[u.cls], o = { s: Z, a: r.a, walk: u.walk, mv: r.mv, t, act: u.act, at, hit: u.hitT > 0 ? u.hitT / .2 * .3 : 0, glow: u.cast ? (u.cls === 'mage' ? (u.cast.id === 'm_meteor' ? 'fire' : 'fire') : 'gold') : 'gold' };
  if (!u.alive) { c.save(); c.translate(X, Y); c.rotate(r.dead * PI / 2 * (u.id % 2 ? 1 : -1)); c.globalAlpha = 1 - r.dead * .3; o.act = ''; o.mv = 0; drawHuman(c, 0, -2 * r.dead, L, o); c.restore(); LIGHTS.length = LIGHTS.length; return }
  drawHuman(c, X, Y, L, o);
  if (u.shield > 0) { c.strokeStyle = 'rgba(255,236,170,.55)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(X, Y - 33 * Z, 21 * Z, 40 * Z, 0, 0, TAU); c.stroke(); c.fillStyle = 'rgba(255,236,170,.07)'; c.fill() }
  if (hasBuff(u, 'wall')) { c.strokeStyle = 'rgba(190,210,235,.75)'; c.lineWidth = 2.2; c.beginPath(); c.ellipse(X, Y - 33 * Z, 23 * Z, 42 * Z, 0, 0, TAU); c.stroke() }
  if (hasBuff(u, 'dot')) { for (let i = 0; i < 2; i++) { const a = t * 3.2 + i * PI; LIGHTS.push({ x: X + Math.cos(a) * 15 * Z, y: Y - (26 + Math.sin(a) * 9) * Z, r: 11 * Z, c: 'violet', a: .9 }) } }
  if (hasBuff(u, 'hot') && Math.random() < dt * 5) part({ x: wx + (Math.random() - .5) * 20, y: wy, z: 6 + Math.random() * 20, vz: 36, life: .7, r: 3.5, c: 'green' });
  if (u.cast && u.cls === 'mage' && Math.random() < dt * 24) part({ x: wx + (Math.random() - .5) * 26, y: wy + (Math.random() - .5) * 10, z: 30 + Math.random() * 30, vz: 30, life: .4, r: 3.5, c: u.cast.id === 'm_meteor' ? 'fire' : 'fire' });
}
function render(G, al) {
  const c = CX, P = G.player, Z = VIEW.z, t = NOW, dt = FDT, B = G.boss;
  // 镜头：跟着自己，往目标那边偏一点，好让两边都在画面里
  const pxw = lerp(P.px, P.x, al), pyw = lerp(P.py, P.y, al), tg = G.byId[P.target]; let fx = pxw, fy = pyw;
  if (P.alive && tg && tg.alive) { fx += clamp((tg.x - pxw) * .42, -170, 170); fy += clamp((tg.y - pyw) * .42, -175, 175) } else if (!P.alive) { fx = B.x; fy = B.y + 70 }
  fy -= 16; const hw = LW / 2 / Z, hh = LH / 2 / (Z * KY), lim = ARENA_R + 160;
  fx = hw >= lim ? 0 : clamp(fx, -lim + hw, lim - hw); fy = hh >= lim ? 0 : clamp(fy, -lim + hh, lim - hh);
  const kf = 1 - Math.exp(-dt * 5); CAM.x += (fx - CAM.x) * kf; CAM.y += (fy - CAM.y) * kf;
  if (FX.shake > .15) { CAM.sx = (Math.random() - .5) * FX.shake; CAM.sy = (Math.random() - .5) * FX.shake; FX.shake *= Math.exp(-dt * 14) } else { CAM.sx = CAM.sy = 0; FX.shake = 0 }
  c.setTransform(PXS, 0, 0, PXS, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#060607'; c.fillRect(0, 0, LW, LH);
  // 地面
  { const bs = SCENE.bs, E = WORLD_E, g = SCENE.ground, gw = LW / Z * bs, gh = LH / Z * bs, gx = (CAM.x - hw + E) * bs - CAM.sx / Z * bs, gy = (CAM.y - hh + E) * KY * bs - CAM.sy / Z * bs;
    const x0 = Math.max(0, gx), y0 = Math.max(0, gy), x1 = Math.min(g.width, gx + gw), y1 = Math.min(g.height, gy + gh); if (x1 > x0 && y1 > y0) c.drawImage(g, x0, y0, x1 - x0, y1 - y0, (x0 - gx) / gw * LW, (y0 - gy) / gh * LH, (x1 - x0) / gw * LW, (y1 - y0) / gh * LH) }
  for (let i = FX.decals.length - 1; i >= 0; i--) { const d = FX.decals[i]; d.t += dt; if (d.t >= d.life) { FX.decals.splice(i, 1); continue } const [X, Y] = W2S(d.x, d.y); c.fillStyle = 'rgba(0,0,0,' + .42 * (1 - d.t / d.life) + ')'; c.beginPath(); c.ellipse(X, Y, d.r * Z, d.r * Z * KY, 0, 0, TAU); c.fill() }
  // 地上的危险区：全场最显眼的红
  let inDanger = false;
  for (const z of G.zones) {
    const p = 1 - z.t / z.dur, pulse = .5 + .5 * Math.sin(t * 14), hot = p > .72 ? 1 : 0; if (P.alive && inZone(z, pxw, pyw, 0)) inDanger = true;
    zonePath(c, z, 1); c.fillStyle = 'rgba(215,36,20,' + (.2 + .07 * pulse + hot * .1) + ')'; c.fill();
    zonePath(c, z, Math.max(.05, p)); c.fillStyle = 'rgba(255,84,40,' + (.3 + hot * .14) + ')'; c.fill();
    zonePath(c, z, 1); c.strokeStyle = 'rgba(255,' + (120 + hot * 90) + ',70,.96)'; c.lineWidth = 2.4 + hot * pulse * 1.4; c.stroke();
    if (z.star && z.t < .5) { const [X, Y] = W2S(z.x, z.y), h = z.t / .5 * 330 * Z; c.strokeStyle = 'rgba(170,225,255,.9)'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(X + h * .25, Y - h - 60 * Z); c.lineTo(X, Y - h); c.stroke(); LIGHTS.push({ x: X, y: Y - h, r: 46 * Z, c: 'cyan', a: 1 }); LIGHTS.push({ x: X, y: Y - h, r: 18 * Z, c: 'white', a: 1 }) }
  }
  // 地上的扩散圈
  for (let i = FX.rings.length - 1; i >= 0; i--) { const r = FX.rings[i]; r.t += dt; if (r.t >= r.life) { FX.rings.splice(i, 1); continue } const k = r.t / r.life, rr = lerp(r.r0, r.r1, 1 - (1 - k) * (1 - k)) * Z, [X, Y] = W2S(r.x, r.y); c.strokeStyle = 'rgba(' + r.col + ',' + (1 - k) * .85 + ')'; c.lineWidth = r.w * (1 - k * .6); c.beginPath(); if (r.half) c.ellipse(X, Y, rr, rr * KY, 0, r.a - r.half, r.a + r.half); else c.ellipse(X, Y, rr, rr * KY, 0, 0, TAU); c.stroke() }
  // 影子、脚下的圈
  for (const u of G.units) { if (!u.alive && u.kind !== 'boss') continue; const [X, Y] = W2S(lerp(u.px, u.x, al), lerp(u.py, u.y, al)), rr = (u.kind === 'boss' ? 62 : u.r + 4) * Z; c.fillStyle = 'rgba(0,0,0,.42)'; c.beginPath(); c.ellipse(X, Y + 1, rr, rr * KY, 0, 0, TAU); c.fill() }
  if (tg && tg.alive && P.alive) { const [X, Y] = W2S(lerp(tg.px, tg.x, al), lerp(tg.py, tg.y, al)), rr = (tg.r + 9) * Z; c.strokeStyle = 'rgba(255,86,62,.9)'; c.lineWidth = 2; c.setLineDash([9, 7]); c.lineDashOffset = -t * 22; c.beginPath(); c.ellipse(X, Y, rr, rr * KY, 0, 0, TAU); c.stroke(); c.setLineDash([]) }
  const ft = G.byId[P.ftarget]; if (ft && ft.alive) { const [X, Y] = W2S(lerp(ft.px, ft.x, al), lerp(ft.py, ft.y, al)), rr = (ft.r + 8) * Z; c.strokeStyle = 'rgba(127,224,138,.9)'; c.lineWidth = 2; c.beginPath(); c.ellipse(X, Y, rr, rr * KY, 0, 0, TAU); c.stroke() }
  if (P.alive) { const [X, Y] = W2S(pxw, pyw), rr = (P.r + 7) * Z, col = inDanger ? '255,70,50' : '255,214,120', pu = inDanger ? .5 + .5 * Math.sin(t * 18) : 0; c.fillStyle = 'rgba(' + col + ',' + (.14 + pu * .2) + ')'; c.beginPath(); c.ellipse(X, Y, rr, rr * KY, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(' + col + ',.98)'; c.lineWidth = 2.2 + pu * 1.5; c.stroke(); for (const u of G.party) if (hasBuff(u, 'burn') && u.alive) { const [x2, y2] = W2S(lerp(u.px, u.x, al), lerp(u.py, u.y, al)); c.strokeStyle = 'rgba(255,150,60,.7)'; c.lineWidth = 1.4; c.setLineDash([3, 4]); c.beginPath(); c.ellipse(x2, y2, (u.r + 2) * Z, (u.r + 2) * Z * KY, 0, 0, TAU); c.stroke(); c.setLineDash([]) } }
  // 按远近排着画：柱子、火盆、晶簇、人、怪、飞行物
  const list = []; for (const p of SCENE.props) list.push([p.y, 0, p]); for (const u of G.units) list.push([lerp(u.py, u.y, al) + (u.alive ? 0 : -6), 1, u]); for (const p of G.proj) list.push([p.y + 4, 2, p]);
  list.sort((a, b) => a[0] - b[0]);
  for (const [, k, o] of list) {
    if (k === 0) {
      const [X, Y] = W2S(o.x, o.y), sp = o.sp; if (X < -160 || X > LW + 160 || Y < -40 || Y > LH + 260) continue;
      c.drawImage(sp.cv, X - sp.ax * Z, Y - sp.ay * Z, sp.w * Z, sp.h * Z);
      if (o.k === 'brazier') { drawFlame(c, X, Y - 41 * Z, Z, t, o.ph); LIGHTS.push({ x: X, y: Y - 46 * Z, r: (118 + Math.sin(t * 11 + o.ph) * 8) * Z, c: 'fire', a: .55 }); if (!FX.low && Math.random() < dt * 5) part({ x: o.x + (Math.random() - .5) * 12, y: o.y, z: 52, vx: (Math.random() - .5) * 18, vz: 40 + Math.random() * 40, life: 1 + Math.random(), r: 2.2, c: 'fire' }) }
      else if (o.k === 'crystal') LIGHTS.push({ x: X, y: Y - o.sp.top * Z, r: 90 * o.s * Z, c: 'cyan', a: .42 + Math.sin(t * 1.4 + o.ph) * .1 });
    } else if (k === 1) drawUnit(c, G, o, al, t, dt);
    else {
      const p = o;
      if (p.k === 'meteor') { const [X, Y] = W2S(p.x, p.y), h = p.t / .5 * 300 * Z; c.fillStyle = '#ffe2a8'; c.beginPath(); c.arc(X + h * .2, Y - h, 9 * Z, 0, TAU); c.fill(); LIGHTS.push({ x: X + h * .2, y: Y - h, r: 60 * Z, c: 'fire', a: 1 }); if (!FX.low) part({ x: p.x + h * .2 / Z, y: p.y, z: h / Z, vz: 60, life: .35, r: 10, c: 'fire' }); continue }
      const wx = lerp(p.px, p.x, al), wy = lerp(p.py, p.y, al), [X, Y0] = W2S(wx, wy), tg2 = G.byId[p.tid], Y = Y0 - (tg2 && tg2.kind === 'boss' ? 60 : 34) * Z, ang = Math.atan2((p.y - p.py) * KY, p.x - p.px);
      if (p.k === 'fire') { c.fillStyle = '#ffe2a8'; c.beginPath(); c.arc(X, Y, 4.2 * Z, 0, TAU); c.fill(); LIGHTS.push({ x: X, y: Y, r: 30 * Z, c: 'fire', a: .95 }); if (!FX.low) part({ x: wx, y: wy, z: 34, vx: (Math.random() - .5) * 20, vz: (Math.random() - .5) * 20, life: .28, r: 6.5, c: 'fire' }) }
      else if (p.k === 'ice') { c.save(); c.translate(X, Y); c.rotate(ang); c.fillStyle = '#d8f4ff'; c.beginPath(); c.moveTo(9 * Z, 0); c.lineTo(0, 3.2 * Z); c.lineTo(-7 * Z, 0); c.lineTo(0, -3.2 * Z); c.closePath(); c.fill(); c.restore(); LIGHTS.push({ x: X, y: Y, r: 20 * Z, c: 'ice', a: .9 }) }
      else if (p.k === 'holy') { c.fillStyle = '#fff4c8'; c.beginPath(); c.arc(X, Y, 3 * Z, 0, TAU); c.fill(); LIGHTS.push({ x: X, y: Y, r: 20 * Z, c: 'gold', a: .85 }) }
      else { const l = (p.big ? 22 : 16) * Z, dx = Math.cos(ang), dy = Math.sin(ang); c.strokeStyle = '#0a0908'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(X - dx * l, Y - dy * l); c.lineTo(X, Y); c.stroke(); c.strokeStyle = '#d2c9b2'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(X - dx * l, Y - dy * l); c.lineTo(X, Y); c.stroke(); if (p.big) LIGHTS.push({ x: X, y: Y, r: 16 * Z, c: 'gold', a: .7 }) }
    }
  }
  // 自己站到首领身后被挡住了：在它身上再描一遍自己，不然找不到人
  if (P.alive && B.alive && pyw < B.y && B.y - pyw < 235 && Math.abs(pxw - B.x) < 82) { const r = rs(P), [X, Y] = W2S(pxw, pyw); c.globalAlpha = .62; drawHuman(c, X, Y, LOOK[P.cls], { s: Z, a: r.a, walk: P.walk, mv: r.mv, t, act: P.act, at: P.actT }); c.globalAlpha = 1; c.strokeStyle = 'rgba(255,214,120,.9)'; c.lineWidth = 2; c.beginPath(); c.ellipse(X, Y, (P.r + 7) * Z, (P.r + 7) * Z * KY, 0, 0, TAU); c.stroke() }
  // 治疗、打断的连线
  for (let i = FX.beams.length - 1; i >= 0; i--) { const b = FX.beams[i]; b.t += dt; if (b.t >= b.life) { FX.beams.splice(i, 1); continue } const k = 1 - b.t / b.life, p0 = W2S(b.a[0], b.a[1]), p1 = W2S(b.b[0], b.b[1]); c.strokeStyle = 'rgba(' + b.col + ',' + k * .8 + ')'; c.lineWidth = 3 * k + 1; c.beginPath(); c.moveTo(p0[0], p0[1] - b.a[2] * Z); c.quadraticCurveTo((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 - 70 * Z, p1[0], p1[1] - b.b[2] * Z); c.stroke() }
  // 光
  c.globalCompositeOperation = 'lighter';
  for (const L of LIGHTS) { const g = GLOW[L.c] || GLOW.white; c.globalAlpha = Math.min(1, Math.max(0, L.a)); c.drawImage(g, L.x - L.r, L.y - L.r, L.r * 2, L.r * 2) }
  LIGHTS.length = 0;
  for (let i = FX.parts.length - 1; i >= 0; i--) {
    const p = FX.parts[i]; p.life -= dt; if (p.life <= 0) { FX.parts[i] = FX.parts[FX.parts.length - 1]; FX.parts.pop(); continue }
    const dk = Math.exp(-p.drag * dt); p.vx *= dk; p.vy *= dk; p.x += p.vx * dt; p.y += p.vy * dt; p.vz -= p.g * dt; p.z += p.vz * dt; if (p.z < 0) { p.z = 0; p.vz *= -.3 }
    if (!p.add) continue; const [X, Y] = W2S(p.x, p.y), k = p.life / p.max, r = p.r * Z * (.5 + k * .5) * 2.2; c.globalAlpha = Math.min(1, k * 1.4); c.drawImage(GLOW[p.c], X - r, Y - p.z * Z - r, r * 2, r * 2);
  }
  c.globalCompositeOperation = 'source-over';
  for (const p of FX.parts) { if (p.add) continue; const [X, Y] = W2S(p.x, p.y), k = p.life / p.max; c.globalAlpha = Math.min(1, k * 1.5); c.fillStyle = p.c; c.beginPath(); c.arc(X, Y - p.z * Z, p.r * Z, 0, TAU); c.fill() }
  c.globalAlpha = 1;
  // 头顶：名字、小怪血条、自己的箭头
  c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  for (const u of G.units) {
    if (!u.alive) continue; const [X, Y] = W2S(lerp(u.px, u.x, al), lerp(u.py, u.y, al));
    if (u.kind === 'add') { const w = 34, yy = Y - 50 * Z; c.fillStyle = 'rgba(0,0,0,.7)'; c.fillRect(X - w / 2 - 1, yy - 1, w + 2, 6); c.fillStyle = '#c0402e'; c.fillRect(X - w / 2, yy, w * u.hp / u.hpMax, 4); if (u.stun > 0) { c.font = '600 10px ' + FONT; c.fillStyle = '#ffd766'; c.fillText('晕', X, yy - 4) } }
    else if (u === P) { const yy = Y - 80 * Z + Math.sin(t * 4) * 2; c.fillStyle = '#ffd766'; c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X - 5.5, yy - 7); c.lineTo(X + 5.5, yy - 7); c.lineTo(X, yy); c.closePath(); c.fill(); c.stroke() }
    else if (u.kind === 'bot') { c.font = '10px ' + FONT; c.lineWidth = 2.6; c.strokeStyle = 'rgba(0,0,0,.75)'; c.strokeText(u.name, X, Y - 76 * Z); c.fillStyle = 'rgba(226,218,200,.82)'; c.fillText(u.name, X, Y - 76 * Z); if (hasBuff(u, 'dot')) { c.fillStyle = '#b58cf0'; c.fillText('蚀星', X, Y - 88 * Z) } }
  }
  // 跳字：只有自己打出的、自己挨的、自己加的
  for (let i = FX.texts.length - 1; i >= 0; i--) {
    const f = FX.texts[i]; f.t += dt; if (f.t >= f.life) { FX.texts.splice(i, 1); continue } const k = f.t / f.life, [X, Y] = W2S(f.x + f.vx * f.t, f.y), pop = k < .12 ? .6 + k / .12 * .55 : 1.15 - Math.min(.15, (k - .12) * .6);
    c.globalAlpha = k > .7 ? (1 - k) / .3 : 1; c.font = '700 ' + (f.size * pop).toFixed(1) + 'px ' + FONTN; c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.85)'; const yy = Y - (f.z + f.vz * f.t) * Z; c.strokeText(f.s, X, yy); c.fillStyle = f.col; c.fillText(f.s, X, yy);
  }
  c.globalAlpha = 1;
  if (VIG) c.drawImage(VIG, 0, 0, LW, LH);
  if (P.alive && P.hp < P.hpMax * .3) { const a = (.3 - P.hp / P.hpMax) / .3 * (.25 + .12 * Math.sin(t * 6)); const g = c.createRadialGradient(LW / 2, LH / 2, LH * .35, LW / 2, LH / 2, LW * .6); g.addColorStop(0, 'rgba(160,0,0,0)'); g.addColorStop(1, 'rgba(160,0,0,' + a + ')'); c.fillStyle = g; c.fillRect(0, 0, LW, LH) }
  if (FX.flash > .01) { c.fillStyle = 'rgba(' + FX.flashC + ',' + FX.flash + ')'; c.fillRect(0, 0, LW, LH); FX.flash *= Math.exp(-dt * 7) }
}
function bakeVignette() { VIG = mkCv(256, 128); const g = VIG.getContext('2d'), gr = g.createRadialGradient(128, 60, 30, 128, 64, 150); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.55, 'rgba(0,0,0,.12)'); gr.addColorStop(1, 'rgba(0,0,0,.72)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128) }
