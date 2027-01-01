/* ================= 幽都狱第二步的画面（帮手「乙」，2026-12-15） =================
   drawYd：地上的提示（drawMech3 转过来）——泥潭、泥浆线、小鼍往哪爬、双首齐啄的圈、御火羽、振翅时发红的墙边、泉眼、首领身边的泥水 / 火星 / 热浪；
   drawYdTop：头顶的字（drawMechTop3 转过来）；ydEvents：出招的大字、声音、特效（mech3Events 认不得的转过来）；
   bossPose：放大了当首领的凶兽换个姿态（drawUnit 里 art[4]：tilt 抬头、lift 离地、bob 飘着上下浮）。 */
function bossPose(c, P, X, Y, dir, t) { const Z = VIEW.z, lift = (P.lift || 0) + (P.bob ? Math.sin(t * 2.2) * 4 : 0); c.save(); c.translate(X, Y - lift * Z); if (P.tilt) c.rotate(P.tilt * dir); c.translate(-X, -Y) }
const ydNear = u => Math.abs(u.x - CAM.x) < 900 && Math.abs(u.y - CAM.y) < 700;
/* 泥浆线：从它嘴里冲向被点的人，一直冲到场边（跟 23_raid2.js 结算时一样算） */
function sludgeLine(G, S) { const b = G.byId[S.s]; if (!b) return null; const an = datan2(S.y - b.y, S.x - b.x); return { b, an, L: boxReach(fightBox(G), b.x, b.y, an, 8) } }
const inSludge = (G, S, Ln, p) => { const dx = p.x - Ln.b.x, dy = p.y - Ln.b.y, c = dcos(Ln.an), s = dsin(Ln.an), al = dx * c + dy * s; return al >= 0 && al <= Ln.L + p.r && Math.abs(-dx * s + dy * c) <= S.w / 2 + p.r };
function drawYd(c, G, t) {
  const Y = G.yd; if (!Y) return; const Z = VIEW.z, pu = .5 + .5 * Math.sin(t * 9), P = G.player;
  // 首领身边：鼍一圈泥水、鸓火星、颙热浪
  for (const e of G.units) if (e.team === 1 && e.alive && e.kind === 'boss' && e.def.aura && e.def.aura !== 'plague' && ydNear(e)) {
    const [X, Y0] = W2S(e.x, e.y), A = e.def.aura;
    if (A === 'mud') { for (let i = 0; i < 3; i++) { const ph = (t * .5 + i / 3) % 1, r = (e.r + 20 + ph * 110) * Z; c.strokeStyle = 'rgba(150,120,70,' + (.45 * (1 - ph)) + ')'; c.lineWidth = 2; c.beginPath(); c.ellipse(X, Y0, r, r * KY, 0, 0, TAU); c.stroke() } }
    else { const g = c.createRadialGradient(X, Y0, 0, X, Y0, (e.r + 110) * Z), col = A === 'ember' ? '220,60,40' : '255,170,60'; g.addColorStop(0, 'rgba(' + col + ',.24)'); g.addColorStop(1, 'rgba(' + col + ',0)'); c.fillStyle = g; c.beginPath(); c.ellipse(X, Y0, (e.r + 110) * Z, (e.r + 110) * Z * KY, 0, 0, TAU); c.fill();
      if (!FX.low && Math.random() < .3) part({ x: e.x + (Math.random() - .5) * 140, y: e.y + (Math.random() - .5) * 70, z: 10 + Math.random() * 30, vz: 40 + Math.random() * 40, vx: (Math.random() - .5) * 20, life: 1, r: A === 'ember' ? 3.5 : 6, c: A === 'ember' ? (Math.random() < .5 ? 'red' : 'fire') : 'fire' }) }
  }
  // 泥潭：一片泥褐，冒泡；首领躺在里面时边上一圈亮
  for (const m of Y.mud) { const k = Math.min(1, m.t / 3), [X, Y0] = W2S(m.x, m.y), b = G.byId[m.s], on = b && b.mudIn && len2(b.x - m.x, b.y - m.y) <= m.r;
    c.globalAlpha = k; c.fillStyle = 'rgba(92,70,40,.62)'; c.beginPath(); c.ellipse(X, Y0, m.r * Z, m.r * Z * KY, 0, 0, TAU); c.fill(); c.strokeStyle = on ? 'rgba(255,200,110,' + (.6 + .35 * pu) + ')' : 'rgba(60,44,24,.85)'; c.lineWidth = on ? 3 : 2; c.stroke();
    c.fillStyle = 'rgba(150,120,80,.55)'; for (let i = 0; i < 5; i++) { const ph = (t * .7 + i * .37) % 1, a = i * 1.3 + m.x, rr = m.r * (.2 + .15 * i), bx = X + Math.cos(a) * rr * Z, by = Y0 + Math.sin(a) * rr * Z * KY; c.beginPath(); c.ellipse(bx, by, (3 + ph * 5) * Z, (2 + ph * 3) * Z, 0, 0, TAU); c.fill() } c.globalAlpha = 1 }
  // 小鼍往哪爬：一条虚线连着大鼍
  for (const e of G.units) if (e.team === 1 && e.alive && e.def.brood) { const b = G.byId[e.sumBy]; if (!b) continue; const a = W2S(e.x, e.y), q = W2S(b.x, b.y); c.setLineDash([6, 6]); c.lineDashOffset = t * 30; c.strokeStyle = 'rgba(200,160,90,.75)'; c.lineWidth = 2; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(q[0], q[1]); c.stroke(); c.setLineDash([]) }
  // 泥浆线：越来越实，写着线上几个人
  const S = Y.sludge; if (S) { const Ln = sludgeLine(G, S); if (Ln) { const k = 1 - S.t / S.dur, n = G.party.filter(p => p.alive && !(p.swal > 0) && inSludge(G, S, Ln, p)).length, ok = n >= S.need, cs = dcos(Ln.an), sn = dsin(Ln.an), hw = S.w / 2;
    const pts = [[-sn * hw, cs * hw], [cs * Ln.L - sn * hw, sn * Ln.L + cs * hw], [cs * Ln.L + sn * hw, sn * Ln.L - cs * hw], [sn * hw, -cs * hw]].map(([dx, dy]) => W2S(Ln.b.x + dx, Ln.b.y + dy));
    c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = 'rgba(140,105,55,' + (.16 + .3 * k + (k > .8 ? .1 * pu : 0)) + ')'; c.fill(); c.setLineDash([10, 7]); c.lineDashOffset = -t * 40; c.strokeStyle = ok ? 'rgba(170,240,150,.95)' : 'rgba(255,214,102,.95)'; c.lineWidth = 2.4; c.stroke(); c.setLineDash([]);
    const [mx, my] = W2S(Ln.b.x + cs * Ln.L * .55, Ln.b.y + sn * Ln.L * .55); txt(c, n + '/' + S.need + ' 人  ' + Math.ceil(S.t), mx, my, '700 14px ' + FONTN, ok ? '#b8ffb0' : '#ffd0a0', 'center', 3) } }
  // 双首齐啄：主坦脚下一圈，写着几个人一起挨
  const Tw = Y.twin; if (Tw) { const u = G.byId[Tw.id]; if (u && u.alive) { const n = G.party.filter(p => p.alive && len2(p.x - u.x, p.y - u.y) <= Tw.r + p.r).length, [X, Y0] = ringAt(c, u.x, u.y, Tw.r, 'rgba(230,60,40,' + (.12 + .08 * pu) + ')', n >= 2 ? 'rgba(170,240,150,.95)' : 'rgba(255,110,80,.95)', 2.6, [8, 5], t * 20); txt(c, n + ' 人', X, Y0 + 5, '700 14px ' + FONTN, n >= 2 ? '#b8ffb0' : '#ffb0a0', 'center', 3) } }
  // 焚风：三根御火羽，每根一圈，写着几个人（多过 4 个变黄）
  const Sh = Y.shel; if (Sh) {
    for (const f of Sh.fs) { const n = G.party.filter(p => p.alive && len2(p.x - f.x, p.y - f.y) <= Sh.r + p.r).length, full = n > Sh.cap, [X, Y0] = ringAt(c, f.x, f.y, Sh.r, 'rgba(120,230,160,' + (.1 + .06 * pu) + ')', full ? 'rgba(255,214,102,.95)' : 'rgba(160,245,170,.95)', 2.6);
      txt(c, n + '/' + Sh.cap, X, Y0 + 18 * Z, '700 13px ' + FONTN, full ? '#ffd0a0' : '#b8ffb0', 'center', 3) } }
  // 振翅：墙边一圈发红，地上一圈圈往外的箭头
  const Fl = Y.flap; if (Fl) { const b = G.byId[Fl.s], F = fightBox(G); if (b) { if (F.r) { arenaPath(c, F, 6); c.strokeStyle = 'rgba(255,70,50,' + (.5 + .4 * pu) + ')'; c.lineWidth = 4; c.stroke() } for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + t * .3, r0 = b.r + 40 + ((t * 1.5 + i * .1) % 1) * 160, [x0, y0] = W2S(b.x + dcos(a) * r0, b.y + dsin(a) * r0), [x1, y1] = W2S(b.x + dcos(a) * (r0 + 34), b.y + dsin(a) * (r0 + 34)); c.strokeStyle = 'rgba(255,190,150,.7)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke() } } }
  // 泉眼：一汪清水，几个小点是还剩几口
  for (const s of Y.springs) { const k = Math.min(1, s.t / 2.5), [X, Y0] = W2S(s.x, s.y); c.globalAlpha = k; ringAt(c, s.x, s.y, s.r, 'rgba(90,180,235,' + (.4 + .1 * pu) + ')', 'rgba(190,240,255,.95)', 2.4); for (let i = 0; i < 2; i++) { const ph = (t * .8 + i * .5) % 1; ringAt(c, s.x, s.y, s.r * (.3 + ph * .7), null, 'rgba(220,250,255,' + (.6 * (1 - ph)) + ')', 1.4) }
    for (let i = 0; i < s.max; i++) { c.fillStyle = i < s.sips ? '#bff0ff' : 'rgba(40,60,70,.7)'; c.beginPath(); c.arc(X + (i - (s.max - 1) / 2) * 11 * Z, Y0 - (s.r * KY + 12) * Z, 4 * Z, 0, TAU); c.fill() } c.globalAlpha = 1 }
}
function drawYdTop(c, G, t) {
  const Y = G.yd; if (!Y) return; const Z = VIEW.z, pu = .5 + .5 * Math.sin(t * 9), P = G.player;
  const mark = (u, s, col, big) => { const [X, Y0] = W2S(u.x, u.y), y = Y0 - (uz(u) + 86) * Z - pu * 3; c.fillStyle = col; c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(X, y + 13); c.lineTo(X - 9, y); c.lineTo(X + 9, y); c.closePath(); c.fill(); c.stroke(); txt(c, s, X, y - 5, '700 ' + (big ? 14 : 12) + 'px ' + FONT, col, 'center', 3) };
  const live = P.alive && !(P.swal > 0), B = G.boss;
  if (Y.sludge) { const u = G.byId[Y.sludge.id]; if (u && u.alive) mark(u, u === P ? '喷泥点了你 · 站到它背后 ' + Math.ceil(Y.sludge.t) : '喷泥 · 站进泥浆线 ' + Math.ceil(Y.sludge.t), '#e8c890', u === P) }
  if (Y.twin) { const u = G.byId[Y.twin.id]; if (u && u.alive) mark(u, u === P ? '双首齐啄 · 等副坦过来' : isTank(G, P) && live ? '站到主坦身边！' : '双首齐啄 · 别站这儿', '#ff9070', u === P || isTank(G, P)) }
  if (live && P.thirst > 0) { const [X, Y0] = W2S(P.x, P.y), n = P.thirst; txt(c, '焦渴 ×' + n, X + 25 * Z, Y0 - 66 * Z, '700 ' + (n >= 4 ? 14 : 12) + 'px ' + FONT, n >= 6 ? '#ff6a50' : n >= 4 ? '#ffb060' : '#f0d8a0', 'left', 3) }      /* 写在自己头侧：脚下会压住泉眼，还会被底部血条挡住 */
  if (Y.shel) for (const f of Y.shel.fs) { const [X, Y0] = W2S(f.x, f.y), h = 74 * Z, w = 15 * Z; c.save(); c.translate(X + 30 * Z, Y0 + 4 * Z); { const g = c.createRadialGradient(0, 0, 0, 0, 0, 26 * Z); g.addColorStop(0, 'rgba(255,120,60,.55)'); g.addColorStop(1, 'rgba(255,120,60,0)'); c.fillStyle = g; c.fillRect(-26 * Z, -26 * Z, 52 * Z, 52 * Z) }
    c.rotate(-.18 + Math.sin(t * 3 + f.x) * .05); c.fillStyle = '#17110e'; c.strokeStyle = 'rgba(255,120,70,.95)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -4 * Z); c.bezierCurveTo(-w * 1.3, -h * .35, -w * .7, -h * .8, 0, -h); c.bezierCurveTo(w * .9, -h * .75, w * 1.2, -h * .3, 0, -4 * Z); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,140,90,.75)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, 6 * Z); c.lineTo(0, -h + 4 * Z); for (let i = 1; i < 6; i++) { const y = -h * i / 6.5; c.moveTo(0, y); c.lineTo(-w * .75, y - 7 * Z); c.moveTo(0, y); c.lineTo(w * .75, y - 7 * Z) } c.stroke(); c.restore() }      // 御火羽：插在圈边上，画在人上面免得被挡住
  if (live && Y.shel && !Y.shel.fs.some(f => len2(P.x - f.x, P.y - f.y) <= Y.shel.r + P.r)) mark(P, '躲到御火羽旁！' + Math.ceil(Y.shel.t), '#ff5a48', 1);
  if (live && Y.flap) { const b = G.byId[Y.flap.s], F = fightBox(G); if (b) { const an = datan2(P.y - b.y, P.x - b.x), room = boxReach(F, b.x, b.y, an, P.r + 20) - Y.flap.push; mark(P, len2(P.x - b.x, P.y - b.y) > room ? '离它近一点！' : '站得住', len2(P.x - b.x, P.y - b.y) > room ? '#ff5a48' : '#9fe08a', 1) } }
  if (live && Y.gaze) { const b = G.byId[Y.gaze.s]; if (b) { const bad = Math.abs(angDiff(P.face, datan2(b.y - P.y, b.x - P.x))) < Y.gaze.half; mark(P, bad ? '背过身去！' + Math.max(0, Y.gaze.end - G.t).toFixed(1) : '背对着，好', bad ? '#ff5a48' : '#9fe08a', 1) } }
  if (live && Y.scream) mark(P, P.cast ? '停手！别读条' : '别读条 ' + Math.max(0, Y.scream.end - G.t).toFixed(1), P.cast ? '#ff5a48' : '#ffd766', 1);
  if (B && B.alive) { const [X, Y0] = W2S(B.x, B.y), top = Y0 - (B.r * 2 + 120) * Z;
    if (B.mudIn) txt(c, '躺在泥里 · 只挨四成五 · 拖出来', X, top, '700 13px ' + FONT, '#e8c890', 'center', 3);
    if (Y.gaze && Y.gaze.s === B.id) { for (let i = 0; i < 4; i++) { const ex = X + (i - 1.5) * 16 * Z, ey = top + 18 * Z + (i % 2) * 4 * Z; c.fillStyle = '#fff4c0'; c.beginPath(); c.ellipse(ex, ey, 6 * Z, (2 + 3 * pu) * Z, 0, 0, TAU); c.fill(); c.fillStyle = '#c0301c'; c.beginPath(); c.arc(ex, ey, 2.2 * Z, 0, TAU); c.fill() } }
    if (Y.scream && Y.scream.s === B.id) for (let i = 0; i < 3; i++) { const ph = (t * 1.6 + i / 3) % 1; c.strokeStyle = 'rgba(255,220,160,' + (.8 * (1 - ph)) + ')'; c.lineWidth = 2.2; c.beginPath(); c.arc(X, top + 30 * Z, (14 + ph * 60) * Z, -2.4, -.7); c.stroke() }
    const yo = G.units.filter(e => e.alive && e.team === 1 && e.def.brood).length; if (yo) txt(c, '小鼍 ' + yo + ' 只 · 先打', X, top + (B.mudIn ? 18 : 0), '700 13px ' + FONT, '#ffd0a0', 'center', 3) }
}
/* 事件 → 大字、声音、特效。认得的返回 true */
function ydEvents(G, e) {
  const P = G.player, Y = G.yd || {}, nm = id => { const u = G.byId[id]; return u ? (u === P ? '你' : u.name) : '' }, tank = isTank(G, P), heal = roleOf(P) === 'heal';
  switch (e.k) {
    case 'ydMire': banner(P === G.tank ? '沉泥——它躺进泥里了，把它拖出来！' : '沉泥——它躺在泥里只挨四成五、还回血，坦克会把它拖出来', '#e8c890', 3); sfx('quake', .7); burst(e.x, e.y, 4, 16, 'rgba(110,85,50,.8)', 160, 6, .6, 60); return true;
    case 'ydMudIn': if (P === G.tank) toast('它躺进泥里了——往干地上走', 'mud'); return true;
    case 'ydMudOut': return true;
    case 'ydSludge': banner(e.t === P.id ? '喷泥点了你——站到它背后，等大家站进泥浆线' : '喷泥——全队站进泥浆线一起分摊', '#e8c890', 3.4); sfx('warn', .9); return true;
    case 'ydSludgeBoom': { sfx('rush', 1); FX.shake = Math.max(FX.shake, 4); for (let i = 1; i <= 8; i++) { const d = e.len * i / 8; burst(e.x + dcos(e.a) * d, e.y + dsin(e.a) * d, 6, 5, 'rgba(120,90,50,.85)', 110, 6, .55, 50) } if (e.n < e.need) banner('泥浆线上人太少，挨得很疼', '#ff5a48', 2.2) } return true;
    case 'ydBrood': banner('鼍鼓——小鼍从场边爬过来，路上打死它们！', '#ffd0a0', 3.4); sfx('roar', .9); return true;
    case 'ydBeat': sfx('quake', .7); FX.shake = Math.max(FX.shake, 3); ring(e.x, e.y, 30, 520, .5, '170,130,80', 6); return true;
    case 'ydEat': banner('小鼍爬到了——它吃掉回血，更凶了', '#ff5a48', 2.4); sfx('growl', 1); burst(e.x, e.y, 20, 14, 'red', 120, 5, .5, 60); return true;
    case 'ydTwin': banner(e.t === P.id ? '双首齐啄瞄着你——等副坦站过来一起挨' : tank ? '双首齐啄——站到主坦身边一起挨！' : '双首齐啄——别站在主坦身边', '#ff9070', 3); sfx('growl', .8); return true;
    case 'ydTwinHit': { sfx('smash', 1); FX.shake = Math.max(FX.shake, 4); burst(e.x, e.y, 30, 18, 'red', 150, 5, .5, 70); if (e.tk < 2) banner('只有' + (e.n > 1 ? '一个坦克' : '一个人') + '挨了双首齐啄', '#ff5a48', 2.2) } return true;
    case 'ydShelter': banner('焚风——躲到御火羽旁边，每根只护得住四个人！', '#ff8a70', 3.4); sfx('alarm', 1); return true;
    case 'ydShelterBoom': sfx('boom', 1); FX.shake = 8; FX.flash = Math.max(FX.flash, .3); FX.flashC = '255,110,40'; if (e.n) banner(e.n + ' 个人没躲到羽毛旁，被烧了', '#ff5a48', 2.6); return true;
    case 'ydBurn': { const u = G.byId[e.t]; if (u) burst(u.x, u.y, 20, 12, 'fire', 120, 6, .6, 70); if (e.t === P.id) toast('被焚风烧到了', 'burn') } return true;
    case 'ydFlap': banner('振翅——往它身边靠，别被扇到墙上！', '#ffb090', 3); sfx('warn', .9); return true;
    case 'ydFlapGo': { const u = G.byId[e.u]; sfx('rush', 1); FX.shake = 6; if (u) ring(u.x, u.y, 40, 420, .5, '255,190,150', 8) } return true;
    case 'ydWall': sfx('smash', .7); burst(e.x, e.y, 30, 10, 'gold', 120, 5, .5, 60); if (e.t === P.id) toast('撞到墙上了，晕了', 'wall'); return true;
    case 'ydGaze': banner('四目——背过身去（往外走）！', '#fff0a0', 3); sfx('alarm', .9); return true;
    case 'ydGazeHit': { const u = G.byId[e.t]; if (u) burst(u.x, u.y, 60, 8, 'gold', 90, 4, .45, 40); if (e.t === P.id) toast('被四目盯住了', 'gaze') } return true;
    case 'ydGazeEnd': return true;
    case 'ydScream': banner(heal ? '自号——停手，读条的治疗会被打断！' : '自号——停手，别读条！', '#ffd766', 3); sfx('alarm', .9); return true;
    case 'ydScreamHit': { const u = G.byId[e.t]; if (u) burst(u.x, u.y, 60, 8, 'white', 90, 4, .45, 40); if (e.t === P.id) toast('读条被自号打断了', 'scream') } return true;
    case 'ydScreamEnd': { const u = G.byId[e.u]; sfx('shock', .8); if (u) ring(u.x, u.y, 30, 600, .6, '255,230,180', 6) } return true;
    case 'ydRage': toast('狂暴 · 全团震伤 ' + e.pct + '%', 'ydRage'); return true;
    case 'ydThirst': if (P.alive && P.thirst >= 4) toast('焦渴 ×' + P.thirst + '——去喝泉水', 'thirst'); return true;
    case 'ydSprings': toast('泉眼冒出来了——焦渴高的先去喝（每眼三口）', 'spring'); sfx('open', .5); return true;
    case 'ydDrink': burst(e.x, e.y, 6, 10, 'ice', 90, 5, .5, 50); if (e.t === P.id) toast('喝到了，焦渴清了', 'drink'); return true;
    case 'ydSpringGone': return true;
    case 'ydPhase': banner('饕餮：' + e.n + '！', '#ff5a48', 3.4); sfx('roar', 1); FX.shake = 8; return true;
    case 'ydPhaseOn': { const u = G.byId[e.u]; if (u) ring(u.x, u.y, 40, 520, .6, '255,80,60', 10); banner(e.ph === 2 ? '第二阶段 · 百凶反刍——碎骨换坦、疫潮跟喷泥一起来、振翅' : '第三阶段 · 饿疯了——吸完马上散开、四目、越来越疼', '#ffb090', 4.2) } return true;
  }
  return false;
}

/* ================= 天赋第二层以后的画面（2026-12-15，帮手「庚」） =================
   挂进 40_render.js 的只有四处，都是单独一行（或一个小改动）：
     drainEvents 开头 → tal2Events(G)        内核报的 {k:'t2', e:…} 事件和新技能的声音、特效、大字
     地上那一段（灼地、箭雨、兽夹之后）→ tal2Ground(c, G, t)   圣泉、灵木、北冥、火遁留下的火、毒爆的落点
     drawSys 之后 → tal2Draw(c, G, t)        朱雀、镇岳的山影、头顶的状态字、春芽
     drawSys 的层数字 → stkName(id)；契兽的大小 → p.sz（兽王长大一圈）
   画法照旧：深色墨线（#17110d）勾边、平涂、两三层明暗，点一点金和朱红；光用 LIGHTS。 */
const STK_N = { fury: '血怒', charge: '充能', glow: '光蕴', spring: '春意', bond: '同心' };
const stkName = id => STK_N[id] || '';
// 只留自己最近一刀的轨迹。位置跟随原命中目标，危险区的上层标记始终画在它之后。
function khWarCutDraw(c,g,al){
  const r=rs(g.player),q=r.warCut;
  if(!q)return;
  const age=g.t-q.start+(g.state==='play'?al*TICK:0);
  if(age<0||age>.36||g.stage!==q.stage){r.warCut=null;return}
  const [x,y,h]=khFxEndpoint(g,q.pin,al),[X,Y]=W2S(x,y),z=VIEW.z;
  const strong=q.execute,full=FX.impact&&!FX.low&&KH_DETAIL;
  // 重击与角色的接触帧一起短暂停住刀光，模拟时间、输入与移速不变。
  const at=FX.impact&&strong?Math.min(age,.108)+Math.max(0,age-.158):age;
  const p=Math.min(1,at/.155),size=z*(strong?.78+q.rage*.008:.75);
  c.save();c.translate(X,Y-h*z);c.scale(q.dir*size,size);
  c.globalAlpha*=Math.min(1,(.36-age)*6);
  function edge(dx,dy,angle,length,weight){
    c.save();c.translate(dx,dy);c.rotate(angle);
    const reach=length*p,tail=length*.45;
    c.beginPath();c.moveTo(-tail,0);
    c.quadraticCurveTo(reach*.4-tail,-weight*2,reach-tail,0);
    c.quadraticCurveTo(reach*.55-tail,-weight*.4,-tail,0);
    c.fillStyle='#e51d3a';c.fill();
    c.beginPath();c.moveTo(-tail,0);
    c.quadraticCurveTo(.44*reach-tail,-1.65*weight,reach-tail,0);
    c.quadraticCurveTo(.55*reach-tail,-1.08*weight,-tail,0);
    c.fillStyle=q.free?'#ffe680':'#fff1dc';c.fill();
    c.restore();
  }
  if(strong){
    edge(0,7,.95,119,16);
    if(full){
      edge(0,14,.97,91,3);
      if(q.crit)edge(1,3,-.6,72,6);
    }
  }else for(let i=-1;i<=1;i++)edge(6*i,5*i,-.92,70-12*Math.abs(i),5);
  c.restore();
}
const T2_BUFF_N = [['mount', '镇岳'], ['t_corona', '日冕'], ['t_army', '破军'], ['t_storm', '九霄'], ['t_locust', '飞蝗'], ['t_frenzy', '契兽狂咬'], ['t_glide', '掠影']];
// 私人技能提示不占用首领横幅。起手短字结束后，持续中的效果仍可在头顶查看。
const KH_TALENT_TITLE={
  army:['破军','#ffc581'],mount:['镇岳','#ffd766'],corona:['日冕','#fff4c8'],
  phoenix:['朱雀','#ffaf64'],storm:['九霄','#d0b0ff'],laststand:['不退','#e0eaf4']
};
function tal2Events(G) {
  const P = G.player, me = P.id;
  for (const e of G.ev) {
    if (e.k === 'sk' && (e.id === 'w_rend' || e.id === 'w_bloodblade')) { const t = G.byId[e.t], b = e.id === 'w_bloodblade'; if (t) burst(t.x, t.y, uz(t), b ? 12 : 7, 'red', b ? 150 : 110, 5, .3, 0); if (e.u === me) sfx('hit', .8) }      /* 裂锋、血刃：刀口迸红 */
    if (e.k === 'sk' && SK[e.id] && SK[e.id].t2) { const u = G.byId[e.u], v = e.u === me ? 1 : .35; if (u) { const s = { w_mount: 'shield', w_army: 'quake', pl_corona: 'holy', pl_ray: 'holy', h_locust: 'bow', r_phantom: 'blink', w_rend: 'swing', w_bloodblade: 'smash', p_soulburn: 'fire', m_phoenix: 'fire', m_abyss: 'ice', m_storm: 'shock' }[e.id]; if (s) sfx(s, v) } continue }
    if (e.k !== 't2') continue;
    const u = G.byId[e.u], mine = e.u === me, at = (x, y) => [x === undefined ? (u ? u.x : 0) : x, y === undefined ? (u ? u.y : 0) : y];
    if(mine&&KH_TALENT_TITLE[e.e]){
      const [name,col]=KH_TALENT_TITLE[e.e];
      ftext(...khFxAnchor(P,1,102),name,col,14,{title:true,vx:0,vz:23,life:1})
    }
    switch (e.e) {
      case 'warsudden':
        if(mine){
          ftext(e.x,e.y,94,'猝死 · 免费斩杀','#ffdb89',16,{vx:0,life:.92});
          if(FX.impact&&!FX.low)ring(e.x,e.y,41,15,.26,'255,109,60',3);
        }
        break;
      case 'warexec':case 'wartear':{
        if(!mine)break;
        const t=G.byId[e.t],pin=t?khFxLink(t):[e.x,e.y,28],execute=e.e==='warexec';
        rs(P).warCut={pin,start:G.t,stage:G.stage,execute,free:e.free,crit:e.crit,
          rage:e.free?50:e.rage||20,dir:e.x<e.fx?-1:1};
        if(!FX.impact)break;
        burst(pin[0],pin[1],pin[2],execute?9:5,'red',execute?144:85,4,.31,50);
        if(execute&&e.crit){
          FX.shake=Math.max(FX.shake,FX.low?1.6:3.5);
          if(!FX.low)burst(pin[0],pin[1],pin[2],5,'gold',182,3,.27,68);
        }
        break;
      }
      case 'shatter': { const t = G.byId[e.t]; if (t) { burst(t.x, t.y, uz(t), 16, 'red', 170, 6, .45, 30); ring(t.x, t.y, 10, 60 + t.r, .35, '255,120,80', 6); if (mine) ftext(t.x, t.y, utop(t) + 10, '崩甲 ×' + e.n, '#ff9a60', 17, { vx: 0 }) } sfx('smash', mine ? .8 : .3); FX.shake = Math.max(FX.shake, mine ? 3 : 1) } break;
      case 'ovf': { const t = G.byId[e.t]; if (t) { burst(t.x, t.y, uz(t), 6, 'fire', 100, 4, .25, 0); if (mine) ftext(t.x, t.y, utop(t) + 6, '怒溢', '#ff8a50', 13, { vx: 0 }) } sfx('hit', mine ? .6 : .15) } break;      /* 怒溢：怒气快满，普攻多砍一截 */
      case 'bblade': { const t = G.byId[e.t]; if (t) { ring(t.x, t.y, 10, 50 + t.r, .3, '255,60,40', 5); if (mine) ftext(t.x, t.y, utop(t) + 12, '血刃 ×' + e.n, '#ff5040', 16, { vx: 0 }) } if (mine) FX.shake = Math.max(FX.shake, 2) } break;      /* 血刃：血怒 5 层以上砍出去，报层数 */
      case 'wave': { const t = G.byId[e.t]; if (t) burst(t.x, t.y, uz(t), 8, 'red', 120, 5, .3, 0); sfx('swing', mine ? .7 : .2) } break;
      case 'bashring': if (u) { ring(u.x, u.y, 14, 120, .35, '224,184,96', 6); burst(u.x, u.y, 4, 12, 'rgba(130,120,104,.75)', 140, 4, .4, 60) } sfx('clang', mine ? 1 : .3); break;
      case 'khBind': if(u){      // 聚怪：几条锁链同时甩出去，地上一圈往里收
        const holy=e.cls==='paladin',col=holy?'255,222,130':'236,170,98';
        ring(u.x,u.y,Math.min(KH_BIND.r,330),46,.42,col,7);ring(u.x,u.y,210,30,.5,col,4);
        for(const id of e.ids){const b=G.byId[id];if(!b)continue;FX.beams.push({a:khFxLink(u,true,36),b:khFxLink(b),col,t:0,life:.62,chain:holy?2:1});burst(b.x,b.y,uz(b),5,holy?'gold':'fire',90,4,.3,0)}
        if(u===G.player||u===G.tank){ftext(u.x,u.y,utop(u)+14,KH_BIND_NAME[e.cls]||'聚怪',holy?'#ffe69a':'#ffc98a',20,{vx:0,life:1.1});FX.shake=Math.max(FX.shake,2.2)}
        sfx('clang',u===G.player||u===G.tank?1:.4);sfx('swing',.5)
      } break;
      case 'bounce': { let a = u; for (const id of e.ids) { const b = G.byId[id]; if (a && b) beam(khFxLink(a,a===u,36), khFxLink(b), '232,208,150', .35); if (b) burst(b.x, b.y, uz(b), 6, 'gold', 80, 4, .3, 0); a = b } sfx('clang', mine ? 1 : .3) } break;
      case 'quake': ring(e.x, e.y, 20, 135, .3, '240,120,80', 5); burst(e.x, e.y, 2, 10, 'rgba(130,120,104,.75)', 130, 4.5, .45, 80); sfx('quake', mine ? .8 : .25); FX.shake = Math.max(FX.shake, mine ? 2.5 : 1); break;
      case 'sweep': if (u) FX.rings.push({ x: u.x, y: u.y, r0: e.r * .4, r1: e.r, t: 0, life: .28, col: '255,190,130', w: 9, a: e.a, half: 1.05 }); break;
      case 'army': ring(e.x, e.y, 10, 150, .4, '240,160,96', 8); burst(e.x, e.y, 3, 22, 'rgba(130,120,104,.8)', 200, 6, .6, 120); burst(e.x, e.y, 10, 10, 'fire', 150, 6, .4, 60); FX.shake = Math.max(FX.shake, mine ? 6 : 2); break;
      case 'mount': if (u) ring(u.x, u.y, 20, 160, .6, '255,214,102', 6); break;
      case 'masstaunt': if (u) ring(u.x, u.y, 20, 220, .5, '216,88,60', 6); sfx('taunt', mine ? 1 : .3); break;
      case 'rlon': if (u) ring(u.x, u.y, 50, 20, .4, '255,240,176', 4); if (mine) toast('还光：圣盾里挨的伤害都记下来了', 'rl'); break;
      case 'rloff': if (u) { ring(u.x, u.y, 20, 300, .6, '255,232,150', 8); burst(u.x, u.y, 30, 24, 'gold', 220, 6, .7, 100); if (e.v > 0) ftext(u.x, u.y, 96, '还光 ' + e.v, '#ffe890', 18, { vx: 0 }) } sfx('holy', mine ? 1 : .3); break;
      case 'spring': ring(e.x, e.y, 10, 110, .5, '150,220,240', 5); burst(e.x, e.y, 4, 14, 'ice', 90, 5, .6, 80); sfx('heal', mine ? .7 : .2); break;
      case 'grove': ring(e.x, e.y, 10, 200, .6, '130,230,140', 5); burst(e.x, e.y, 10, 16, 'green', 100, 5, .8, 90); sfx('heal', mine ? .9 : .3); break;
      case 'glowburst': if (u) ring(u.x, u.y, 20, 470, .7, '255,232,150', 6); if (mine) ftext(u.x, u.y, 96, '光蕴 ×' + e.n, '#ffe890', 16, { vx: 0 }); break;
      case 'overflow': if (u && mine) ftext(u.x, u.y, 96, '满溢', '#fff4c8', 15, { vx: 0 }); break;
      case 'springburst': if (u) ring(u.x, u.y, 20, 470, .7, '150,230,150', 6); if (mine) ftext(u.x, u.y, 96, '春意 ×' + e.n, '#9fe08a', 16, { vx: 0 }); break;
      case 'sealburst': ring(e.x, e.y, 10, 130, .4, '255,214,102', 6); burst(e.x, e.y, 30, 16, 'gold', 160, 5, .45, 40); break;
      case 'corona': if (u) { ring(u.x, u.y, 60, 20, .5, '255,244,200', 5); burst(u.x, u.y, 60, 18, 'gold', 120, 5, .6, 80) } break;
      case 'sunblade': {
        const x=e.x+400*e.dx,y=e.y+400*e.dy;
        beam([e.x,e.y,20],[x,y,18],e.hammer?'255,166,65':'255,238,169',.19);
        if(!FX.low)for(const k of [-1,1])
          beam([e.x-14*k*e.dy,e.y+14*k*e.dx,18],[x,y,18],'255,199,87',.13);
        if(e.hammer){
          beam([e.tx,e.ty,130],[e.tx,e.ty,4],'255,174,61',.25);
          ring(e.tx,e.ty,4,54,.26,'255,188,72',5);
          if(mine&&e.refresh)ftext(e.tx,e.ty,84,'天罚重置','#ffe491',15,{vx:0});
        }
        burst(e.tx,e.ty,12,e.hammer?13:6,'gold',145,5,.32,35);
        break;
      }
      case 'sunstorm':
        ring(e.x,e.y,26,135,.32,'255,224,131',5);
        if(!FX.low)for(let i=0;i<6;i++){
          const a=i*Math.PI/3;
          beam([e.x+42*Math.cos(a),e.y+42*Math.sin(a),8],
            [e.x+122*Math.cos(a+.8),e.y+122*Math.sin(a+.8),16],'255,216,122',.21);
        }
        burst(e.x,e.y,6,14,'gold',235,5,.39,26);break;
      case 'ray': beam([e.x, e.y, 520], [e.x, e.y, 0], '255,236,160', .45); ring(e.x, e.y, 10, 110, .4, '255,236,160', 7); burst(e.x, e.y, 4, 20, 'gold', 200, 6, .6, 120); FX.shake = Math.max(FX.shake, mine ? 3 : 1); break;
      case 'hundred': if (mine) { ftext(P.x, P.y, 100, '穿杨', '#9fd8ff', 18, { vx: 0 }); FX.shake = Math.max(FX.shake, 2) } break;
      case 'frenzy': if (u && u.pet) ftext(u.pet.x, u.pet.y, 50, '狂咬', '#ffb040', 14, { vx: 0 }); break;
      case 'locust': if (mine) toast('飞蝗：边走边射', 'loc'); break;
      case 'volley': for (let i = 0; i < 10; i++) { const a = Math.random() * TAU, d = Math.random() * 190; part({ x: e.x + Math.cos(a) * d, y: e.y + Math.sin(a) * d, z: 90 + Math.random() * 40, vz: -260, g: 0, life: .35, r: 2.4, c: 'rgba(230,220,180,.9)' }) } sfx('bow', mine ? .5 : .15); break;
      case 'tox': ring(e.x, e.y, 10, 95, .4, '170,230,110', 6); burst(e.x, e.y, 6, 14 + e.n * 4, 'green', 160, 5, .5, 60); sfx('poison', mine ? 1 : .3); break;
      case 'spread': for (const id of e.ids) { const b = G.byId[id]; if (b) beam([e.x, e.y, 20], khFxLink(b), '150,220,90', .4) } break;
      case 'envenom': { const t = G.byId[e.t]; if (t) burst(t.x, t.y, uz(t), 12, 'green', 130, 5, .45, 20) } break;
      case 'chainkill': if (mine) ftext(P.x, P.y, 90, '连杀 +3', '#ff9a60', 14, { vx: 0 }); break;
      case 'phantom': if (u) burst(u.x, u.y, 30, 18, 'violet', 160, 6, .5, 40); break;
      case 'poisonstep': ring(e.x, e.y, 10, 120, .35, '150,220,90', 5); break;
      case 'hexflame': ring(e.x, e.y, 10, 150, .4, '192,144,255', 7); burst(e.x, e.y, 10, 22, 'violet', 180, 7, .55, 90); sfx('fire', mine ? .8 : .25); break;
      case 'massward': for (const p of G.party) if (p.alive && e.ids.includes(p.id)) ring(p.x, p.y, 44, 20, .35, '255,236,170', 3); sfx('shield', mine ? .8 : .3); break;
      case 'massbell': if (u) ring(u.x, u.y, 20, 200, .5, '255,214,102', 5); break;
      case 'soulburn': burst(e.x, e.y, 30, 26, 'violet', 220, 7, .6, 80); ring(e.x, e.y, 10, 160, .4, '208,144,255', 6); FX.shake = Math.max(FX.shake, mine ? 3 : 1); break;
      case 'firering': ring(e.x, e.y, 10, 150, .4, '255,150,70', 7); burst(e.x, e.y, 6, 20, 'fire', 190, 7, .5, 80); sfx('fire', mine ? .9 : .3); break;
      case 'thunder': case 'bolt': case 'discharge': beam([e.x + 30, e.y, 480], [e.x, e.y, 10], '210,180,255', .3); burst(e.x, e.y, 10, e.e === 'discharge' ? 22 : 12, 'violet', 180, 5, .4, 60); if (e.e === 'discharge') ring(e.x, e.y, 10, 120, .35, '200,170,255', 6); sfx('shock', mine ? .5 : .15); break;
      case 'storm': if (u) ring(u.x, u.y, 60, 20, .5, '208,176,255', 5); break;
      case 'abyss': ring(e.x, e.y, 10, 160, .5, '150,215,245', 6); sfx('ice', mine ? 1 : .3); break;
      case 'icesplit': burst(e.x, e.y, 20, 16, 'ice', 170, 5, .4, 20); ring(e.x, e.y, 10, 130, .3, '170,225,255', 5); break;
      case 'laststand': if (u) ring(u.x, u.y, 20, 90, .5, '200,215,230', 8); sfx('shield', 1); break;
      case 'autoward': case 'autobell': case 'vanish': if (u) ftext(u.x, u.y, 96, { autoward: '护持', autobell: '守身', vanish: '遁形' }[e.e], '#e0eaf4', 15, { vx: 0 }); if (mine) sfx('shield', .7); break;
      case 'sprout': if (u) { burst(u.x, u.y, 30, 14, 'green', 90, 5, .6, 70); ftext(u.x, u.y, 70, '春芽', '#9fe08a', 14, { vx: 0 }) } break;
      case 'wardbreak': if (u) burst(u.x, u.y, 30, 6, 'gold', 60, 4, .4, 40); break;
      case 'searproc': if (mine) toast('燎魂：下一发圣击不用读条', 'sear'); break;
      case 'plague': if (mine) toast('百毒：爆裂陷阱好了', 'plague'); break;
      case 'sea': ring(e.x, e.y, 20, 160, .45, '255,90,60', 8); burst(e.x, e.y, 10, 18, 'red', 200, 6, .5, 80); if (mine) ftext(P.x, P.y, 96, '怒海 ×' + e.n, '#ff7050', 17, { vx: 0 }); FX.shake = Math.max(FX.shake, mine ? 4 : 1); break;
    }
  }
}
/* 地上：圣泉（水）、灵木（树）、北冥（寒潮）、火遁的火、毒爆落点 */
function tal2Ground(c, G, t) {
  const Z = VIEW.z;
  for (const u of G.units) { if (!u.t2z || !u.t2z.length) continue;
    for (const z of u.t2z) {
      const [X, Y] = W2S(z.x, z.y), rx = z.r * Z, ry = rx * KY, fade = Math.min(1, z.t / .5, (z.dur - z.t) / .3 + .2);
      const ally=u!==G.player&&u.team===G.player.team;
      c.save(); c.globalAlpha = Math.max(0, fade)*(ally?.4:1);
      if (z.k === 'spring') {
        c.beginPath(); c.ellipse(X, Y, rx, ry, 0, 0, TAU); c.fillStyle = 'rgba(80,170,200,.22)'; c.fill(); c.strokeStyle = 'rgba(160,230,245,.8)'; c.lineWidth = 2; c.stroke();
        for (let i = 0; i < 3; i++) { const k = (t * .6 + i / 3) % 1; c.beginPath(); c.ellipse(X, Y, rx * k, ry * k, 0, 0, TAU); c.strokeStyle = 'rgba(200,245,255,' + (1 - k) * .6 + ')'; c.lineWidth = 1.4; c.stroke() }
        LIGHTS.push({ x: X, y: Y, r: rx, c: 'ice', a: ally?.1:.25 });
      } else if (z.k === 'grove') {
        c.beginPath(); c.ellipse(X, Y, rx, ry, 0, 0, TAU); c.fillStyle = 'rgba(90,170,90,.16)'; c.fill(); c.setLineDash([8, 6]); c.strokeStyle = 'rgba(150,230,140,.75)'; c.lineWidth = 2; c.stroke(); c.setLineDash([]);
        const s = Z * 1.1, sw = Math.sin(t * 1.6) * 2;      // 一棵灵木：墨线勾边、平涂两层绿、点几粒金
        c.lineJoin = 'round'; c.strokeStyle = '#17110d'; c.lineWidth = 2 * s;
        c.beginPath(); c.moveTo(X - 5 * s, Y); c.quadraticCurveTo(X - 3 * s, Y - 26 * s, X - 2 * s + sw * .3, Y - 46 * s); c.lineTo(X + 3 * s + sw * .3, Y - 46 * s); c.quadraticCurveTo(X + 4 * s, Y - 24 * s, X + 6 * s, Y); c.closePath(); c.fillStyle = '#6a4a30'; c.fill(); c.stroke();
        for (const [dx, dy, r, col] of [[-16, -54, 17, '#3f8a4a'], [15, -56, 16, '#3f8a4a'], [0, -70, 20, '#5aa85a'], [-6, -60, 12, '#78c070']]) { c.beginPath(); c.arc(X + (dx + sw) * s, Y + dy * s, r * s, 0, TAU); c.fillStyle = col; c.fill(); c.stroke() }
        c.fillStyle = '#ffd766'; for (const [dx, dy] of [[-10, -66], [8, -74], [14, -52]]) { c.beginPath(); c.arc(X + (dx + sw) * s, Y + dy * s, 1.8 * s, 0, TAU); c.fill() }
        LIGHTS.push({ x: X, y: Y - 50 * s, r: 70 * s, c: 'green', a: ally?.14:.35 });
        if (!FX.low && Math.random() < .25) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * z.r; part({ x: z.x + Math.cos(a) * d, y: z.y + Math.sin(a) * d, z: 4, vz: 40 + Math.random() * 30, life: .8, r: 3.5, c: 'green' }) }
      } else if (z.k === 'abyss') {
        c.beginPath(); c.ellipse(X, Y, rx, ry, 0, 0, TAU); c.fillStyle = 'rgba(40,80,130,.3)'; c.fill(); c.strokeStyle = 'rgba(170,225,255,.85)'; c.lineWidth = 2.2; c.stroke();
        for (let i = 0; i < 4; i++) { const a0 = t * 1.4 + i * PI / 2; c.beginPath(); c.ellipse(X, Y, rx * .7, ry * .7, 0, a0, a0 + 1.1); c.strokeStyle = 'rgba(220,245,255,.55)'; c.lineWidth = 2; c.stroke() }
        LIGHTS.push({ x: X, y: Y, r: rx, c: 'ice', a: .3 });
        if (!FX.low && Math.random() < .5) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * z.r; part({ x: z.x + Math.cos(a) * d, y: z.y + Math.sin(a) * d, z: 60, vz: -40, life: .9, r: 2.6, c: 'ice' }) }
      } else if (z.k === 'flame') {
        c.beginPath(); c.ellipse(X, Y, rx, ry, 0, 0, TAU); c.fillStyle = 'rgba(200,80,30,.22)'; c.fill(); c.strokeStyle = 'rgba(255,160,80,.7)'; c.lineWidth = 2; c.stroke();
        LIGHTS.push({ x: X, y: Y, r: rx, c: 'fire', a: .4 });
        if (!FX.low && Math.random() < .6) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * z.r; part({ x: z.x + Math.cos(a) * d, y: z.y + Math.sin(a) * d, z: 3, vz: 60 + Math.random() * 40, life: .45, r: 5, c: 'fire' }) }
      } else if (z.k === 'tox') {
        c.setLineDash([5, 5]); c.beginPath(); c.ellipse(X, Y, rx, ry, 0, 0, TAU); c.strokeStyle = 'rgba(170,230,110,.8)'; c.lineWidth = 2; c.stroke(); c.setLineDash([]);
      }
      c.restore();
    }
  }
}
/* 朱雀：一团火做的鸟，绕着法师飞（墨线勾边、平涂，翅膀扇） */
function drawPhoenix(c, x, y, a, t, s) {
  const fl = Math.sin(t * 13) * .5 + .5, dir = Math.cos(a + PI / 2) >= 0 ? 1 : -1, w = Math.sin(t * 2.3) * 2;
  c.save(); c.translate(x, y); c.scale(dir * s, s); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = '#17110d'; c.lineWidth = 1.5;
  for (const [dy, len, col] of [[3, 34, '#b3392b'], [-1, 30, '#e05a2a'], [6, 26, '#f0a050']]) { c.beginPath(); c.moveTo(-6, 0); c.bezierCurveTo(-16, dy + w, -24, dy + 8 - w, -6 - len, dy + 10 + w); c.bezierCurveTo(-22, dy + 2, -14, dy - 2, -6, -3); c.closePath(); c.fillStyle = col; c.fill(); c.stroke() }      // 三根尾羽
  c.beginPath(); c.moveTo(-3, -3); c.quadraticCurveTo(-14, -14 - fl * 10, -20, -24 - fl * 10); c.quadraticCurveTo(-6, -18 - fl * 4, 6, -6); c.closePath(); c.fillStyle = '#e05a2a'; c.fill(); c.stroke();      // 后翅
  c.beginPath(); c.ellipse(0, 0, 11, 6.5, -.25, 0, TAU); c.fillStyle = '#f08a3c'; c.fill(); c.stroke();      // 身子
  c.beginPath(); c.moveTo(0, -4); c.quadraticCurveTo(-8, -16 - fl * 12, -10, -28 - fl * 8); c.quadraticCurveTo(2, -20 - fl * 4, 9, -5); c.closePath(); c.fillStyle = '#ffb050'; c.fill(); c.stroke();      // 前翅
  c.beginPath(); c.moveTo(-4, -2); c.quadraticCurveTo(-6, -10 - fl * 6, -7, -16 - fl * 5); c.strokeStyle = '#ffd766'; c.lineWidth = 1.2; c.stroke(); c.strokeStyle = '#17110d'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(8, -6); c.quadraticCurveTo(14, -14, 16, -8); c.quadraticCurveTo(15, -3, 10, -2); c.closePath(); c.fillStyle = '#ffd766'; c.fill(); c.stroke();      // 头
  c.beginPath(); c.moveTo(11, -11); c.quadraticCurveTo(10, -20, 5, -21); c.moveTo(13, -12); c.quadraticCurveTo(15, -21, 11, -24); c.strokeStyle = '#d8452e'; c.lineWidth = 1.6; c.stroke(); c.strokeStyle = '#17110d'; c.lineWidth = 1.5;      // 冠羽
  c.beginPath(); c.moveTo(16, -9); c.lineTo(21, -7); c.lineTo(16, -5); c.closePath(); c.fillStyle = '#f0c040'; c.fill(); c.stroke();      // 喙
  c.fillStyle = '#17110d'; c.beginPath(); c.arc(13.5, -8.5, 1.1, 0, TAU); c.fill();
  c.restore();
}
function tal2Draw(c, G, t) {
  const Z = VIEW.z, P = G.player;
  for (const u of G.units) { if (!u.t2 || !u.alive) continue; const S = u.t2s;
    if (S.phx) { const B = S.phx, bx = u.x + Math.cos(B.a) * 42, by = u.y + Math.sin(B.a) * 26, [X, Y] = W2S(bx, by), h = (74 + Math.sin(t * 3) * 6) * Z; drawPhoenix(c, X, Y - h, B.a, t, Z * 1.6); LIGHTS.push({ x: X, y: Y - h, r: 60 * Z, c: 'fire', a: .9 }); if (!FX.low && Math.random() < .5) part({ x: bx, y: by, z: h / Z, vz: -10, life: .4, r: 5, c: 'fire' }) }
    if (hasBuff(u, 'mount')) { const [X, Y] = W2S(u.x, u.y); c.save(); c.setLineDash([10, 7]); c.strokeStyle = 'rgba(255,214,102,.55)'; c.lineWidth = 2; c.beginPath(); c.ellipse(X, Y, 160 * Z, 160 * Z * KY, 0, 0, TAU); c.stroke(); c.setLineDash([]);
      c.globalAlpha = .55; c.fillStyle = '#7a6a48'; c.strokeStyle = '#17110d'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X - 26 * Z, Y + 2); c.lineTo(X - 12 * Z, Y - 22 * Z); c.lineTo(X - 4 * Z, Y - 12 * Z); c.lineTo(X + 8 * Z, Y - 30 * Z); c.lineTo(X + 26 * Z, Y + 2); c.closePath(); c.fill(); c.stroke(); c.restore() }      // 脚下一座山影
  }
  for (const p of G.party) if (p.alive && hasBuff(p, 't_sprout')) { const [X, Y] = W2S(p.x, p.y); c.fillStyle = '#7fe08a'; c.strokeStyle = '#17110d'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(X - 9 * Z, Y - 2, 5 * Z, 2.4 * Z, -.5, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.ellipse(X - 3 * Z, Y - 4, 5 * Z, 2.4 * Z, .5, 0, TAU); c.fill(); c.stroke() }      // 春芽：脚下两片芽
  if (P.alive && P.t2) { for (const [id, s] of T2_BUFF_N) if (hasBuff(P, id)) {
    if (!FX.texts.some(f=>f.title&&f.s===s)) {
      const [X, Y] = W2S(P.x, P.y);
      txt(c, s, X, Y - (uz(P) + 100) * Z, '700 12px ' + FONT, '#ffd766', 'center', 3);
    }
    break
  } }
}
