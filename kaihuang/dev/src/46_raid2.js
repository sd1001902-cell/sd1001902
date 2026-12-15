/* ================= 幽都狱第二步的画面（帮手「乙」，2026-12-15） =================
   drawYd：地上的提示（drawMech3 转过来）——泥潭、泥浆线、小鼍往哪爬、双首齐啄的圈、御火羽、振翅时的封墙、泉眼、首领身边的泥水 / 火星 / 热浪；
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
  const Sh = Y.shel; if (Sh) { const k = 1 - Sh.t / Sh.dur, F = fightBox(G);
    if (F.r) ringAt(c, F.cx, F.cy, F.r - 6, null, 'rgba(255,90,40,' + (.35 + .4 * k * pu) + ')', 3, [14, 8], -t * 30);
    for (const f of Sh.fs) { const n = G.party.filter(p => p.alive && len2(p.x - f.x, p.y - f.y) <= Sh.r + p.r).length, full = n > Sh.cap, [X, Y0] = ringAt(c, f.x, f.y, Sh.r, 'rgba(120,230,160,' + (.1 + .06 * pu) + ')', full ? 'rgba(255,214,102,.95)' : 'rgba(160,245,170,.95)', 2.6);
      txt(c, n + '/' + Sh.cap, X, Y0 + 18 * Z, '700 13px ' + FONTN, full ? '#ffd0a0' : '#b8ffb0', 'center', 3) } }
  // 振翅：封墙一圈发红，地上一圈圈往外的箭头
  const Fl = Y.flap; if (Fl) { const b = G.byId[Fl.s], F = fightBox(G); if (b) { if (F.r) ringAt(c, F.cx, F.cy, F.r - 4, null, 'rgba(255,70,50,' + (.5 + .4 * pu) + ')', 4); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + t * .3, r0 = b.r + 40 + ((t * 1.5 + i * .1) % 1) * 160, [x0, y0] = W2S(b.x + dcos(a) * r0, b.y + dsin(a) * r0), [x1, y1] = W2S(b.x + dcos(a) * (r0 + 34), b.y + dsin(a) * (r0 + 34)); c.strokeStyle = 'rgba(255,190,150,.7)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke() } } }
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
  if (live && P.thirst > 0) { const [X, Y0] = W2S(P.x, P.y), n = P.thirst; txt(c, '焦渴 ×' + n + (n >= 4 && Y.springs.length ? '  去喝泉水！' : ''), X, Y0 + 22 * Z, '700 ' + (n >= 4 ? 14 : 12) + 'px ' + FONT, n >= 6 ? '#ff6a50' : n >= 4 ? '#ffb060' : '#f0d8a0', 'center', 3) }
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
    case 'ydSludge': banner(e.t === P.id ? '喷泥点了你——站到它背后，等大家站进泥浆线' : '喷泥——站进泥浆线一起分摊（要 5 个人）', '#e8c890', 3.4); sfx('warn', .9); return true;
    case 'ydSludgeBoom': { sfx('rush', 1); FX.shake = Math.max(FX.shake, 4); for (let i = 1; i <= 8; i++) { const d = e.len * i / 8; burst(e.x + dcos(e.a) * d, e.y + dsin(e.a) * d, 6, 5, 'rgba(120,90,50,.85)', 110, 6, .55, 50) } if (e.n < e.need) banner('泥浆线上人太少，挨得很疼', '#ff5a48', 2.2) } return true;
    case 'ydBrood': banner('鼍鼓——小鼍从场边爬过来，路上打死它们！', '#ffd0a0', 3.4); sfx('roar', .9); return true;
    case 'ydBeat': sfx('quake', .7); FX.shake = Math.max(FX.shake, 3); ring(e.x, e.y, 30, 520, .5, '170,130,80', 6); return true;
    case 'ydEat': banner('小鼍爬到了——它吃掉回血，更凶了', '#ff5a48', 2.4); sfx('growl', 1); burst(e.x, e.y, 20, 14, 'red', 120, 5, .5, 60); return true;
    case 'ydTwin': banner(e.t === P.id ? '双首齐啄瞄着你——等副坦站过来一起挨' : tank ? '双首齐啄——站到主坦身边一起挨！' : '双首齐啄——别站在主坦身边', '#ff9070', 3); sfx('growl', .8); return true;
    case 'ydTwinHit': { sfx('smash', 1); FX.shake = Math.max(FX.shake, 4); burst(e.x, e.y, 30, 18, 'red', 150, 5, .5, 70); if (e.tk < 2) banner('只有' + (e.n > 1 ? '一个坦克' : '一个人') + '挨了双首齐啄', '#ff5a48', 2.2) } return true;
    case 'ydShelter': banner('焚风——躲到御火羽旁边，每根只护得住四个人！', '#ff8a70', 3.4); sfx('alarm', 1); return true;
    case 'ydShelterBoom': sfx('boom', 1); FX.shake = 8; FX.flash = Math.max(FX.flash, .3); FX.flashC = '255,110,40'; if (e.n) banner(e.n + ' 个人没躲到羽毛旁，被烧了', '#ff5a48', 2.6); return true;
    case 'ydBurn': { const u = G.byId[e.t]; if (u) burst(u.x, u.y, 20, 12, 'fire', 120, 6, .6, 70); if (e.t === P.id) toast('被焚风烧到了', 'burn') } return true;
    case 'ydFlap': banner('振翅——往它身边靠，别被扇到封墙上！', '#ffb090', 3); sfx('warn', .9); return true;
    case 'ydFlapGo': { const u = G.byId[e.u]; sfx('rush', 1); FX.shake = 6; if (u) ring(u.x, u.y, 40, 420, .5, '255,190,150', 8) } return true;
    case 'ydWall': sfx('smash', .7); burst(e.x, e.y, 30, 10, 'gold', 120, 5, .5, 60); if (e.t === P.id) toast('撞到封墙上了，晕了', 'wall'); return true;
    case 'ydGaze': banner('四目——背过身去（往外走）！', '#fff0a0', 3); sfx('alarm', .9); return true;
    case 'ydGazeHit': { const u = G.byId[e.t]; if (u) burst(u.x, u.y, 60, 8, 'gold', 90, 4, .45, 40); if (e.t === P.id) toast('被四目盯住了', 'gaze') } return true;
    case 'ydGazeEnd': return true;
    case 'ydScream': banner(heal ? '自号——停手，读条的治疗会被打断！' : '自号——停手，别读条！', '#ffd766', 3); sfx('alarm', .9); return true;
    case 'ydScreamHit': { const u = G.byId[e.t]; if (u) burst(u.x, u.y, 60, 8, 'white', 90, 4, .45, 40); if (e.t === P.id) toast('读条被自号打断了', 'scream') } return true;
    case 'ydScreamEnd': { const u = G.byId[e.u]; sfx('shock', .8); if (u) ring(u.x, u.y, 30, 600, .6, '255,230,180', 6) } return true;
    case 'ydThirst': if (P.alive && P.thirst >= 4) toast('焦渴 ×' + P.thirst + '——去喝泉水', 'thirst'); return true;
    case 'ydSprings': toast('泉眼冒出来了——焦渴高的先去喝（每眼三口）', 'spring'); sfx('open', .5); return true;
    case 'ydDrink': burst(e.x, e.y, 6, 10, 'ice', 90, 5, .5, 50); if (e.t === P.id) toast('喝到了，焦渴清了', 'drink'); return true;
    case 'ydSpringGone': return true;
    case 'ydPhase': banner('饕餮：' + e.n + '！', '#ff5a48', 3.4); sfx('roar', 1); FX.shake = 8; return true;
    case 'ydPhaseOn': { const u = G.byId[e.u]; if (u) ring(u.x, u.y, 40, 520, .6, '255,80,60', 10); banner(e.ph === 2 ? '第二阶段 · 百凶反刍——碎骨换坦、疫潮跟喷泥一起来、振翅' : '第三阶段 · 饿疯了——吸完马上散开、四目、越来越疼', '#ffb090', 4.2) } return true;
  }
  return false;
}
