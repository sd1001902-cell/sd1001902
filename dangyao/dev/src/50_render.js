/* ================= 战场绘制 ================= */
let CV = null, CX = null, DPR = 1, SC = 1, VIG = null, SHAKE = 0, HITFLASH = 0;
const OPT = { dmgText: true, shake: true, fxLow: false };
const HST = {};
const PERF = { ema: 16, q: 0, bad: 0 };          // 画质自动降档：0 满，1 省，2 最省
// 凶兽 / 化身 用哪个画法、放多大、往上提多少
const BART = {
  gudiao: [bGudiao, .95, 0], bifang: [bBifang, .62, 6], jiuweihu: [bFox, .82, -6], zhuyan: [bZhuyan, 1, 0], taowu: [bTaowu, .62, -4], qiongqiB: [bQiongqi, .78, 0],
  zhuhuai: [bZhuhuai, .95, 7], jiuying: [null, .5, 0], taotieB: [bTaotie, .6, 0], fei: [bFeiniu, .62, -4], kui: [bKui, .6, -4], kunpengB: [bKunpeng, .62, 4],
  gonggong: [bGonggong, .52, 2], chiyou: [bChiyou, .52, -6], hundunB: [bHundun, .8, 0],
};
function bBo(s, t) { c.save(); c.scale((s.face || 1) * 2.5, 2.5); c.translate(0, -3); mQuad({ head: 'horse', d: '#b8b0a0', m: '#f4ecd9', hd: '#efe6d3', horn: 1, hornc: '#d9a514', tail: 'horse', tc: '#141010', mane: '#141010', lg: 9.5, hoof: '#141010', fang: 1, hot: 1, L: 12, H: 6.6 }, t * 1.6); c.restore() }
const AART = { bo: [bBo, .95, 0], jiuwei: [bFox, .8, -6], qiongqi: [bQiongqi, .74, 0], taotie: [bTaotie, .5, 0], kunpeng: [bKunpeng, .56, 4], hundun: [bHundun, .7, 0] };
function drawJiuying(s, t) { yBody(0, 60, 1, t); for (let i = 0; i < 9; i++) { const a = -Math.PI + .25 + i * (Math.PI - .5) / 8, hx = Math.cos(a) * 90 * (1 + (i % 2) * .25), hy = 60 + Math.sin(a) * 120 * (1 + (i % 2) * .2) + Math.sin(t * 2 + i) * 6, k = i % 2 ? 'fire' : 'water'; yNeck((i - 4) * 5, 62, (i - 4) * 5 + hx * .1 + (i % 2 ? 8 : -8), 30, hx * .7, hy + (62 - hy) * .4, hx, hy, k, false); c.save(); c.translate(hx, hy); bHead({ kind: k, st: s.st === 'spit' && i < 5 ? 'spit' : 'idle', ang: Math.atan2(hy - (hy + (62 - hy) * .4), hx - hx * .7), flinch: s.flinch }, t); c.restore() } }
function drawBossArt(id, s, t, tbl) { const B = (tbl || BART)[id]; c.save(); c.translate(0, B[2]); c.scale(B[1], B[1]); if (id === 'jiuying') { c.translate(0, -30); drawJiuying(s, t) } else B[0](s, t); c.restore() }

function resizeCanvas() {
  const r = CV.getBoundingClientRect(); DPR = Math.min([2, 1.5, 1.15][PERF.q], window.devicePixelRatio || 1); CV.width = Math.round(r.width * DPR); CV.height = Math.round(r.height * DPR); SC = CV.width / VIEW.w; VIEW.h = CV.height / SC;
  VIG = mkCv(CV.width / 4, CV.height / 4); const g = VIG.getContext('2d'), w = VIG.width, h = VIG.height, gr = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .42, w / 2, h / 2, Math.hypot(w, h) * .56); gr.addColorStop(0, 'rgba(20,16,12,0)'); gr.addColorStop(1, 'rgba(20,16,12,.5)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
}
function dspr(g, sp, x, y, s = 1) { g.drawImage(sp.cv, x - sp.w * s / 2, y - sp.h * s / 2, sp.w * s, sp.h * s) }
function dsprR(g, sp, x, y, rot, sx = 1, sy = sx) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(sx, sy); g.drawImage(sp.cv, -sp.w / 2, -sp.h / 2, sp.w, sp.h); g.restore() }

function render(now) {
  const g = CX, t = G.t, W = CV.width, H = CV.height; let shx = 0, shy = 0; if (SHAKE > .3 && OPT.shake) { shx = (Math.random() - .5) * SHAKE; shy = (Math.random() - .5) * SHAKE }
  const cmx = Math.max(0, ARENA.hw + 24 - VIEW.w / 2), cmy = Math.max(0, ARENA.hh + 46 - VIEW.h / 2), cam0x = clamp(G.px, -cmx, cmx), cam0y = clamp(G.py, -cmy, cmy); G.camx = cam0x; G.camy = cam0y;
  const camx = cam0x + shx, camy = cam0y + shy, tx = W / 2 - camx * SC, ty = H / 2 - camy * SC, hw = VIEW.w / 2 + 40, hh = VIEW.h / 2 + 40;
  const vis = (x, y, m = 0) => Math.abs(x - camx) < hw + m && Math.abs(y - camy) < hh + m;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  // —— 地面 ——
  const gp = bakeGround(G.ST.id), ts = GT * SC, x0 = camx - VIEW.w / 2, y0 = camy - VIEW.h / 2, ox = -(((x0 % GT) + GT) % GT) * SC, oy = -(((y0 % GT) + GT) % GT) * SC;
  for (let y = oy; y < H; y += ts) for (let x = ox; x < W; x += ts) g.drawImage(gp.cv, Math.floor(x), Math.floor(y), Math.ceil(ts) + 1, Math.ceil(ts) + 1);
  g.setTransform(SC, 0, 0, SC, tx, ty);
  const DC = 84, P = GROUND[G.ST.id], cx0 = Math.floor((camx - hw) / DC), cx1 = Math.floor((camx + hw) / DC), cy0 = Math.floor((camy - hh) / DC), cy1 = Math.floor((camy + hh) / DC);
  for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) { const h1 = hash2(cx, cy); if (h1 > .62) continue; const k = P.deco[Math.floor(h1 / .62 * P.deco.length)], sp = gp.deco[k][Math.floor(h1 * 977) % 3]; dspr(g, sp, cx * DC + hash2(cx + 31, cy) * DC, cy * DC + hash2(cx, cy + 17) * DC, 1.25) }
  { const aw = ARENA.hw, ah = ARENA.hh, far = 420; g.fillStyle = 'rgba(24,20,16,.55)'; g.fillRect(-aw - far, -ah - far, far, ah * 2 + far * 2); g.fillRect(aw, -ah - far, far, ah * 2 + far * 2); g.fillRect(-aw, -ah - far, aw * 2, far); g.fillRect(-aw, ah, aw * 2, far); g.strokeStyle = 'rgba(28,25,21,.9)'; g.lineWidth = 3.4; g.strokeRect(-aw, -ah, aw * 2, ah * 2); g.strokeStyle = 'rgba(179,57,43,.55)'; g.lineWidth = 1; g.strokeRect(-aw + 5, -ah + 5, aw * 2 - 10, ah * 2 - 10) }
  // —— 墨渍 ——
  for (const d of G.decals) { if (!vis(d.x, d.y)) continue; g.globalAlpha = Math.min(1, d.life / 2) * .75; dspr(g, SPR.decal[Math.floor(d.sd * 4)], d.x, d.y, d.r / 12) } g.globalAlpha = 1;
  const F = SPR.fx;
  // —— 领域、灵气圈 ——
  for (const z of G.zones) { if (!vis(z.x, z.y, z.r)) continue; const a = Math.min(1, z.life * 3, (z.ml - z.life) * 5 + .2); g.globalAlpha = a * (z.kind === 'scorch' ? .72 : 1); if (z.kind === 'scorch') dspr(g, F.scorch, z.x, z.y, z.r / 50); else if (z.kind === 'pool') dspr(g, F.pool, z.x, z.y, z.r / 48); else if (z.kind === 'tornado') dsprR(g, F.tornado, z.x, z.y, t * 9, z.r / 46); else if (z.kind === 'gust') dsprR(g, F.tornado, z.x, z.y, t * 13, z.r / 46); else if (z.kind === 'frost') dspr(g, F.frost, z.x, z.y, z.r / 50); else dspr(g, F.ember, z.x, z.y, z.r / 20) } g.globalAlpha = 1;
  for (const w of G.weapons) { const st = w.st; if (w.id === 'qizhong' && st.r) dsprR(g, F.miasma, G.px, G.py, t * .5, st.r / 60); else if (w.id === 'jimeng' && st.r) { g.strokeStyle = 'rgba(58,79,160,.35)'; g.lineWidth = 1.5; g.setLineDash([6, 6]); g.beginPath(); g.arc(st.x, st.y, st.r, 0, TAU); g.stroke(); g.setLineDash([]); g.fillStyle = 'rgba(30,40,70,.10)'; g.beginPath(); g.arc(st.x, st.y, st.r, 0, TAU); g.fill() } else if (w.id === 'yuqiang' && w.evo && st.r) dsprR(g, F.tornado, st.x, st.y, t * 10, st.r / 46); else if (w.id === 'baize' && st.r) dsprR(g, F.aura, G.px, G.py, t * .4, st.r / 60); else if (w.id === 'xuanwu' && st.r) { g.globalAlpha = .28 + (st.q > 0 ? st.q * 1.6 : 0); dsprR(g, F.quake, G.px, G.py, .26, st.r / 58); g.globalAlpha = 1 } }
  if (G.hero === 'nvba' && G.sig.st.r) dsprR(g, F.heat, G.px, G.py, -t * .6, G.sig.st.r / 60);
  // 敌方落点预警
  for (const z of G.ez) { if (!vis(z.x, z.y, z.r)) continue; if (!z.done) { const u = 1 - z.warn / z.w0; g.fillStyle = 'rgba(179,57,43,.16)'; g.beginPath(); g.arc(z.x, z.y, z.r, 0, TAU); g.fill(); g.fillStyle = 'rgba(179,57,43,.34)'; g.beginPath(); g.arc(z.x, z.y, z.r * u, 0, TAU); g.fill(); g.strokeStyle = 'rgba(150,30,20,.9)'; g.lineWidth = 1.6; g.beginPath(); g.arc(z.x, z.y, z.r, 0, TAU); g.stroke() } else { g.globalAlpha = Math.min(1, z.linger); if (z.kind === 'poison') dspr(g, F.pool, z.x, z.y, z.r / 48); else if (z.kind === 'fire') dspr(g, F.scorch, z.x, z.y, z.r / 50); else { g.fillStyle = z.kind === 'water' ? 'rgba(47,111,143,.5)' : 'rgba(28,25,21,.5)'; g.beginPath(); g.arc(z.x, z.y, z.r, 0, TAU); g.fill() } g.globalAlpha = 1 } }
  { const ms = F.mark; for (const m of G.marks) { if (!vis(m.x, m.y, 40)) continue; const u = clamp(1 - m.t / m.w0, 0, 1), sz = m.boss ? 3.4 : m.big ? 2 : 1, k = sz * (.55 + .45 * u), mw = ms.w * k; g.globalAlpha = u < .5 ? .55 : 1; if (m.boss || m.big) { g.fillStyle = 'rgba(179,57,43,.14)'; g.beginPath(); g.arc(m.x, m.y, 15 * sz, 0, TAU); g.fill(); g.strokeStyle = 'rgba(179,57,43,.8)'; g.lineWidth = 1.6; g.beginPath(); g.arc(m.x, m.y, 15 * sz * (1.5 - u * .5), 0, TAU); g.stroke() } g.drawImage(ms.cv, m.x - mw / 2, m.y - mw / 2, mw, mw) } g.globalAlpha = 1 }
  // —— 魂玉、掉落 ——
  for (const m of G.gems) if (vis(m.x, m.y)) { const sp = SPR.gem[m.v >= 10 ? 2 : m.v >= 3 ? 1 : 0]; g.drawImage(sp.cv, m.x - 5, m.y - 6, 10, 12) }
  for (const p of G.picks) if (vis(p.x, p.y)) dspr(g, SPR.pick[p.k], p.x, p.y - 3 + Math.sin(p.t * 4) * 2, p.k === 'chest' ? 1.1 : .9);
  // —— 妖物 ——
  const es = G.enemies; g.fillStyle = 'rgba(30,24,18,.16)'; g.beginPath(); for (let i = 0; i < es.length; i++) { const e = es[i]; if (e.boss || !vis(e.x, e.y)) continue; g.moveTo(e.x + e.r, e.y + e.r * 1.25); g.ellipse(e.x, e.y + e.r * 1.25, e.r * .95, e.r * .32, 0, 0, TAU) } g.fill();
  for (let i = 0; i < es.length; i++) {
    const e = es[i]; if (e.boss || !vis(e.x, e.y, 20)) continue; const sp = bakeMonster(e.id); let s = e.elite ? 1.6 : 1, fr = e.flash > 0 ? sp.fl : sp.f[((e.t * 6.4) | 0) & 3];
    if (e.elite) { g.setTransform(SC, 0, 0, SC, tx, ty); g.fillStyle = 'rgba(179,57,43,.22)'; g.beginPath(); g.arc(e.x, e.y, e.r * 1.5 + Math.sin(t * 5) * 1.5, 0, TAU); g.fill(); g.strokeStyle = 'rgba(179,57,43,.75)'; g.lineWidth = 1.2; g.stroke() }
    if (e.ai === 'charge' && e.ph === 1) { g.setTransform(SC, 0, 0, SC, tx, ty); g.strokeStyle = 'rgba(179,57,43,.45)'; g.lineWidth = e.r * 1.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(e.x, e.y); g.lineTo(e.x + e.vx * 125, e.y + e.vy * 125); g.stroke(); s *= 1 + Math.sin(t * 40) * .06; if (Math.sin(t * 30) > 0) fr = sp.fl }
    if (e.ai === 'bomb' && e.ph === 1) { s *= 1.5 - e.pt; if (Math.sin(t * 50) > 0) fr = sp.fl }
    g.setTransform(SC * s * e.face, 0, 0, SC * s, tx + e.x * SC, ty + e.y * SC); g.drawImage(fr.cv, -sp.w / 2, -sp.h / 2, sp.w, sp.h);
  }
  g.setTransform(SC, 0, 0, SC, tx, ty);
  if (!OPT.fxLow) for (let i = 0; i < es.length; i++) { const e = es[i]; if (e.boss || !vis(e.x, e.y)) continue; if (e.burn > 0) dspr(g, F.fire, e.x + Math.sin(t * 20 + i) * 1.5, e.y - e.r - 3, .55 + Math.sin(t * 14 + i) * .08); if (e.psn > 0) g.drawImage(F.psn.cv, e.x - e.r, e.y - e.r - 4 + Math.sin(t * 6 + i) * 1.5, 6, 6); if (e.frz > 0) { g.fillStyle = 'rgba(170,215,240,.55)'; g.beginPath(); g.arc(e.x, e.y, e.r * 1.15, 0, TAU); g.fill(); g.strokeStyle = 'rgba(244,251,255,.9)'; g.lineWidth = .8; g.stroke() } else if (e.stun > 0) { g.fillStyle = GOLD; g.fillRect(e.x - 4 + Math.cos(t * 9) * 5, e.y - e.r - 6, 2, 2); g.fillRect(e.x - 4 - Math.cos(t * 9) * 5 + 8, e.y - e.r - 6, 2, 2) } if (e.vul > 0) { g.fillStyle = 'rgba(217,165,20,.9)'; g.fillRect(e.x - 1.5, e.y + e.r + 1, 3, 1.4) } }
  // —— 凶兽 ——
  const b = G.boss;
  if (b && !b.dead) {
    if (b.tele && b.tele.k === 'line') { const tl = b.tele; g.strokeStyle = `rgba(179,57,43,${.25 + tl.u * .35})`; g.lineWidth = b.r * 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x + tl.dx * tl.len, b.y + tl.dy * tl.len); g.stroke(); g.strokeStyle = 'rgba(120,20,14,.8)'; g.lineWidth = 1.2; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x + tl.dx * tl.len, b.y + tl.dy * tl.len); g.stroke(); g.setLineDash([]) }
    if (b.tele && b.tele.k === 'pull') { g.strokeStyle = 'rgba(28,25,21,.35)'; g.lineWidth = 1.4; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * 2, r1 = 230 - ((t * 140 + i * 37) % 190); g.beginPath(); g.arc(b.x, b.y, r1, a, a + .5); g.stroke() } }
    if (b.beam) { const bm = b.beam; for (let i = 0; i < bm.n; i++) { const a = bm.a + i * TAU / bm.n, ex = b.x + Math.cos(a) * bm.len, ey = b.y + Math.sin(a) * bm.len; if (bm.on) { g.strokeStyle = 'rgba(179,57,43,.35)'; g.lineWidth = 26; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(ex, ey); g.stroke(); g.strokeStyle = 'rgba(255,220,150,.95)'; g.lineWidth = 9 + Math.sin(t * 40) * 2; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(ex, ey); g.stroke() } else { g.strokeStyle = `rgba(179,57,43,${.2 + bm.u * .5})`; g.lineWidth = 2 + bm.u * 6; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(ex, ey); g.stroke() } } }
    const air = (b.air || 0) * 70; g.fillStyle = 'rgba(30,24,18,.22)'; g.beginPath(); g.ellipse(b.x, b.y + b.r * .9, b.r * (1.1 - (b.air || 0) * .4), b.r * .34, 0, 0, TAU); g.fill();
    g.save(); g.translate(b.x, b.y - air); withCtx(g, () => drawBossArt(b.id, { face: b.face, st: b.st === 'cast' ? 'spit' : b.st === 'sw' ? 'sw' : b.st, flinch: b.flash > 0 ? 1 : 0, t, key: b.id, b: { mouth: b.st === 'pull' ? 1 : b.st === 'cast' ? .7 : .25 + Math.sin(t * 2) * .1, armor: 4, hp: b.hp, mhp: b.mhp, heads: [] }, tails: 9 }, t)); g.restore();
    if (b.burn > 0) dspr(g, F.fire, b.x, b.y - b.r - 10, 1); if (b.psn > 0) for (let k = 0; k < 3; k++) g.drawImage(F.psn.cv, b.x - 12 + k * 10, b.y - b.r - 12 + Math.sin(t * 6 + k) * 2, 7, 7);
  }
  // —— 人物（或化身）——
  const blink = G.inv > 0 && G.ult.on <= 0 && Math.sin(now * .03) > 0;
  { const lg = g.createRadialGradient(G.px, G.py + 6, 4, G.px, G.py + 6, 34); lg.addColorStop(0, 'rgba(255,248,225,.5)'); lg.addColorStop(1, 'rgba(255,248,225,0)'); g.fillStyle = lg; g.beginPath(); g.arc(G.px, G.py + 6, 34, 0, TAU); g.fill() }
  g.fillStyle = 'rgba(30,24,18,.2)'; g.beginPath(); g.ellipse(G.px, G.py + 15, 9, 3.2, 0, 0, TAU); g.fill();
  if (G.ult.on > 0) {
    const u = G.ult.on, k = G.avatar; g.fillStyle = `rgba(195,154,58,${.12 + Math.sin(t * 8) * .05})`; g.beginPath(); g.arc(G.px, G.py, 58 + Math.sin(t * 6) * 4, 0, TAU); g.fill();
    if (k === 'jiuwei') for (let i = 0; i < 9; i++) { const a = t * 3.2 + i * TAU / 9; g.strokeStyle = 'rgba(90,58,106,.5)'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(G.px + Math.cos(a) * 30, G.py + Math.sin(a) * 30); g.quadraticCurveTo(G.px + Math.cos(a + .5) * 82, G.py + Math.sin(a + .5) * 82, G.px + Math.cos(a + .9) * 122, G.py + Math.sin(a + .9) * 122); g.stroke(); g.fillStyle = 'rgba(150,230,220,.8)'; g.beginPath(); g.arc(G.px + Math.cos(a + .9) * 122, G.py + Math.sin(a + .9) * 122, 4, 0, TAU); g.fill() }
    if (k === 'hundun' || k === 'taotie') { const R1 = k === 'hundun' ? 105 : 46; g.fillStyle = k === 'hundun' ? 'rgba(12,10,8,.5)' : 'rgba(60,10,8,.35)'; g.beginPath(); g.arc(G.px, G.py, R1, 0, TAU); g.fill(); g.strokeStyle = 'rgba(28,25,21,.4)'; g.lineWidth = 1.6; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU - t * 2.4, r1 = (k === 'hundun' ? 400 : 230) - ((t * 200 + i * 53) % (k === 'hundun' ? 300 : 190)); g.beginPath(); g.arc(G.px, G.py, r1, a, a + .45); g.stroke() } }
    g.save(); g.translate(G.px, G.py - 6); withCtx(g, () => drawBossArt(k, { face: G.face, st: k === 'qiongqi' || k === 'bo' ? 'sw' : 'idle', flinch: 0, t, b: { mouth: k === 'taotie' ? 1 : .3, armor: 4, heads: [] }, tails: 9 }, t, AART)); g.restore();
    if (u < 1.5 && Math.sin(t * 24) > 0) { g.fillStyle = 'rgba(255,246,225,.25)'; g.beginPath(); g.arc(G.px, G.py, 50, 0, TAU); g.fill() }
  } else {
    const sg = G.sig, ak = sg.atk > 0 ? sg.atk / .2 : 0, fc = ak > 0 ? sg.face : G.face, lx = ak > 0 ? Math.cos(sg.aim) * 3.4 * ak : 0, ly = ak > 0 ? Math.sin(sg.aim) * 3.4 * ak : 0;     // 出手时朝那边探一下身
    g.save(); g.translate(G.px + lx, G.py - 2 + ly); g.scale(fc * 1.12 * (1 + ak * .07), 1.12 * (1 - ak * .04)); if (blink) g.globalAlpha = .45; withCtx(g, () => HART[G.hero](t, G.moving, sg.st)); g.restore(); g.globalAlpha = 1;
    if (G.hero === 'shennong' && sg.st.wt > 0) { const st = sg.st, u = 1 - st.wt / .22, a = st.wa, L = st.wl * Math.min(1, u * 2.2), ca = Math.cos(a), sa = Math.sin(a), k = Math.sin(u * Math.PI) * 26; withCtx(g, () => { brushP(cPts(G.px, G.py - 4, G.px + ca * L * .3 - sa * k, G.py + sa * L * .3 + ca * k, G.px + ca * L * .7 + sa * k, G.py + sa * L * .7 - ca * k, G.px + ca * L, G.py + sa * L, 16), W_TAPER(6, 1.4), `rgba(168,64,45,${1 - u * .7})`) }) }
    else if (G.hero === 'xiwangmu' && sg.st.rv > 0) { const u = 1 - sg.st.rv / .45; g.strokeStyle = `rgba(195,154,58,${.8 - u * .7})`; g.lineWidth = 3; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(G.px, G.py - 8, Math.max(2, 16 + u * 90 - k * 12), -.9 + (G.face < 0 ? Math.PI : 0), .9 + (G.face < 0 ? Math.PI : 0)); g.stroke() } }
  }
  // 血条
  if (G.hp < G.mhp || G.inv > 0) { const w = 30, u = clamp(G.hp / G.mhp, 0, 1); g.fillStyle = 'rgba(28,25,21,.75)'; g.fillRect(G.px - w / 2 - 1, G.py + 20, w + 2, 5); g.fillStyle = u > .35 ? '#b3392b' : '#e0452d'; g.fillRect(G.px - w / 2, G.py + 21, w * u, 3) }
  // —— 契兽的环绕物、召唤物 ——
  for (const w of G.weapons) {
    const st = w.st, p = st.pos;
    if (w.id === 'jinwu' && p) for (let i = 0; i < p.length; i += 2) dspr(g, F.jinwu, p[i], p[i + 1], .62);
    else if (w.id === 'luan' && p) for (let i = 0; i < p.length; i += 3) dsprR(g, F.luan, p[i], p[i + 1], p[i + 2], .9);
    else if (w.id === 'yingzhao' && p) for (let i = 0; i < p.length; i += 3) { const f = -Math.sin(p[i + 2]) > 0 ? 1 : -1; g.save(); g.translate(p[i], p[i + 1]); g.scale(f * .72, .72); const sp = F.yz[((t * 8) | 0) & 3]; g.drawImage(sp.cv, -sp.w / 2, -sp.h / 2, sp.w, sp.h); g.restore(); if (!OPT.fxLow && ((t * 30) | 0) % 3 === 0) fxPart('spark', p[i], p[i + 1] + 8, 1, '#4a6fc0', 30) }
    else if (w.id === 'bashe' && p) { const n = p.length / 2; for (let i = n - 1; i >= 1; i--) dspr(g, F.snakeSeg, p[i * 2], p[i * 2 + 1], .5 + .5 * (1 - i / n)); dsprR(g, F.snakeHead, p[0], p[1], Math.atan2(p[1] - p[3], p[0] - p[2]), 1) }
    else if (w.id === 'yinglong' && w.evo && p) for (let i = 0; i < p.length; i += 3) { const a = p[i + 2], R = Math.hypot(p[i] - G.px, p[i + 1] - G.py); for (let k = 12; k >= 1; k--) { const aa = a - k * .12, r = 9 * (1 - k / 14); g.fillStyle = k % 2 ? '#d9a514' : '#8a6a18'; g.beginPath(); g.arc(G.px + Math.cos(aa) * R + Math.sin(t * 8 + k) * 2, G.py + Math.sin(aa) * R, r, 0, TAU); g.fill() } dsprR(g, F.dragonHead, p[i], p[i + 1], a + Math.PI / 2, 1) }
    else if (w.id === 'huodou' && st.m) for (const m of st.m) { const sp = F.hound[((t * 10) | 0) & 3]; g.save(); g.translate(m.x, m.y); g.scale(m.f * .82, .82); g.drawImage(sp.cv, -sp.w / 2, -sp.h / 2, sp.w, sp.h); g.restore() }
    else if (w.id === 'zhen' && st.m) for (const m of st.m) { const sp = F.zhen[((t * 12) | 0) & 3]; dspr(g, sp, m.x, m.y, .72) }
    else if (w.id === 'jimeng' && st.r) dspr(g, F.cloud, st.x, st.y - 54 + Math.sin(t * 2) * 3, 1);
    else if ((w.id === 'xuanniao' || w.id === 'chenghuang') && p) { const fr = w.id === 'xuanniao' ? F.xn : F.ch, sc = w.id === 'xuanniao' ? .7 : .66; for (let i = 0; i < p.length; i += 3) { const f = -Math.sin(p[i + 2]) > 0 ? 1 : -1, sp = fr[((t * 9) | 0) & 3]; g.save(); g.translate(p[i], p[i + 1]); g.scale(f * sc, sc); g.drawImage(sp.cv, -sp.w / 2, -sp.h / 2, sp.w, sp.h); g.restore() } }
    else if ((w.id === 'tianwu' || w.id === 'kaiming' || w.id === 'dangkang') && st.m) { const fr = w.id === 'tianwu' ? F.tw : w.id === 'kaiming' ? F.km : F.dk; for (const m of st.m) { const sp = fr[m.run ? ((t * 10) | 0) & 3 : 0]; g.save(); g.translate(m.x, m.y); g.scale(m.f * .76, .76); g.drawImage(sp.cv, -sp.w / 2, -sp.h / 2, sp.w, sp.h); g.restore() } }
    else if (w.id === 'zouwu' && st.wt > 0) { const u = 1 - st.wt / .28, ca = Math.cos(st.wa), sa = Math.sin(st.wa), k = Math.min(1, u * 1.5), hx = st.wx + ca * st.wl * k, hy = st.wy + sa * st.wl * k; g.globalAlpha = 1 - u * .8; g.lineCap = 'butt'; g.strokeStyle = 'rgba(244,236,214,.5)'; g.lineWidth = (w.evo ? 52 : 36) * (1 - u * .5); g.beginPath(); g.moveTo(st.wx, st.wy); g.lineTo(hx, hy); g.stroke(); g.strokeStyle = 'rgba(200,69,45,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(st.wx, st.wy); g.lineTo(hx, hy); g.stroke(); g.save(); g.translate(hx, hy); g.scale(ca >= 0 ? 1 : -1, 1); g.drawImage(F.zw.cv, -F.zw.w / 2, -F.zw.h / 2, F.zw.w, F.zw.h); g.restore(); g.globalAlpha = 1; g.lineCap = 'round' }
  }
  { const st = G.sig.st; if (G.hero === 'jingwei' && st.m) for (const m of st.m) dspr(g, F.jw[((t * 12) | 0) & 3], m.x, m.y, .85); else if (G.hero === 'change' && st.pos) for (let i = 0; i < st.pos.length; i += 3) dspr(g, F.moon, st.pos[i], st.pos[i + 1], .8) }
  for (const m of G.minions) {
    if (m.k === 'stone') { const u = 1 - m.t / m.T; g.strokeStyle = 'rgba(28,25,21,.4)'; g.lineWidth = 1; g.beginPath(); g.arc(m.x, m.y, m.r * u, 0, TAU); g.stroke(); dspr(g, F[m.spr] || F.stone, lerp(m.fx, m.x, u), lerp(m.fy, m.y, u) - Math.sin(u * Math.PI) * 30, m.big ? 3 : 1) }
    else if (m.k === 'wave') { g.globalAlpha = clamp((m.range - m.go) / 50 + .15, 0, 1); dsprR(g, F.wave, m.x, m.y, Math.atan2(m.dy, m.dx), m.w / 40, m.w / 44); g.globalAlpha = 1 }
    else if (m.k === 'beam') { const u = 1 - m.t / m.T, rr3 = m.r * (.45 + u * .55), w2 = m.r * .55 * (1 - u * .4); g.fillStyle = `rgba(223,234,246,${.2 + u * .4})`; g.beginPath(); g.ellipse(m.x, m.y, rr3, rr3 * .5, 0, 0, TAU); g.fill(); const lg = g.createLinearGradient(m.x - w2, 0, m.x + w2, 0); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(.5, `rgba(255,255,255,${.35 + u * .5})`); lg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = lg; g.fillRect(m.x - w2, m.y - 280, w2 * 2, 280) }
    else if (m.k === 'dive') { g.strokeStyle = 'rgba(79,143,74,.6)'; g.lineWidth = 2; g.beginPath(); g.arc(m.x, m.y, m.r * (1 - m.t / .16), 0, TAU); g.stroke() }
    else if (m.k === 'dragon') { const tr = m.tr, n = tr.length / 2; for (let i = 0; i < n; i += 1) { const r = 3 + 8 * (i / n); g.fillStyle = i % 2 ? '#d9a514' : '#8a6a18'; g.beginPath(); g.arc(tr[i * 2] + Math.sin(i * .8 + t * 10) * 3 * -m.dy, tr[i * 2 + 1] + Math.sin(i * .8 + t * 10) * 3 * m.dx, r, 0, TAU); g.fill() } dsprR(g, F.dragonHead, m.x, m.y, Math.atan2(m.dy, m.dx), 1.25) }
    else if (m.k === 'roc') { const sp = F.roc[((t * 9) | 0) & 3], a = Math.atan2(m.dy, m.dx); g.fillStyle = 'rgba(30,24,18,.16)'; g.beginPath(); g.ellipse(m.x, m.y + 30, m.w * .9, m.w * .3, 0, 0, TAU); g.fill(); g.save(); g.translate(m.x, m.y); g.rotate(a); g.scale(m.w / 60, (m.dx < 0 ? -1 : 1) * m.w / 60); g.drawImage(sp.cv, -sp.w / 2, -sp.h / 2, sp.w, sp.h); g.restore(); if (!OPT.fxLow) { g.strokeStyle = 'rgba(228,246,240,.5)'; g.lineWidth = 2; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(m.x - m.dx * (30 + k * 26) - m.dy * (k - 1) * 30, m.y - m.dy * (30 + k * 26) + m.dx * (k - 1) * 30); g.lineTo(m.x - m.dx * (70 + k * 26) - m.dy * (k - 1) * 30, m.y - m.dy * (70 + k * 26) + m.dx * (k - 1) * 30); g.stroke() } } }
  }
  // —— 弹道 ——
  for (const s of G.shots) { if (!vis(s.x, s.y, 20)) continue; if (s.spin) dsprR(g, F[s.kind] || F.blade, s.x, s.y, s.rot, s.kind === 'blade' || s.kind === 'axe' ? s.r / 15 : 1); else dsprR(g, F[s.kind] || F.arrow, s.x, s.y, Math.atan2(s.vy, s.vx), 1) }
  for (const s of G.eb) if (vis(s.x, s.y)) dspr(g, SPR.eb[s.kind] || SPR.eb.ink, s.x, s.y, s.r / 5.4);
  // —— 雷、圈、刀光、墨点 ——
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const bo of G.bolts) { const p = bo.p, a = bo.life / bo.ml; g.globalAlpha = a; g.strokeStyle = bo.col; g.lineWidth = bo.w + 2.5; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); g.strokeStyle = '#f4f8ff'; g.lineWidth = bo.w * .5; g.stroke() }
  for (const r of G.rings) { const u = 1 - r.life / r.ml; g.globalAlpha = (1 - u) * .9; g.strokeStyle = r.col; g.lineWidth = r.w * (1 - u * .6); g.beginPath(); g.arc(r.x, r.y, Math.max(1, lerp(r.r0, r.r1, Math.sqrt(u))), 0, TAU); g.stroke() }
  for (const s of G.slashes) { const u = 1 - s.life / s.ml; g.globalAlpha = 1 - u * u; const a0 = s.a - s.half, a1 = s.a - s.half + s.half * 2 * Math.min(1, u * 1.6 + .25); g.strokeStyle = s.col; g.lineWidth = s.r * .34 * (1 - u * .5); g.beginPath(); g.arc(s.x, s.y, s.r * .78, a0, a1); g.stroke(); g.strokeStyle = 'rgba(244,236,214,.8)'; g.lineWidth = s.r * .07; g.beginPath(); g.arc(s.x, s.y, s.r * .9, a0, a1); g.stroke() }
  g.globalAlpha = 1;
  for (const p of G.parts) { g.globalAlpha = Math.min(1, p.life * 4); g.fillStyle = p.k === 'fire' ? (p.life > .3 ? '#f0c060' : '#c8452d') : p.col; g.beginPath(); g.arc(p.x, p.y, p.s * (p.k === 'fire' ? 1.3 : 1), 0, TAU); g.fill() } g.globalAlpha = 1;
  // —— 伤害数字 ——
  if (OPT.dmgText) { g.textAlign = 'center'; g.lineWidth = 2.4; g.strokeStyle = 'rgba(24,20,16,.85)'; for (const x of G.texts) { if (x.s) { g.globalAlpha = Math.min(1, x.life * 3); g.font = 'bold 11px "Songti SC","Noto Serif SC",serif'; g.strokeText(x.s, x.x, x.y); g.fillStyle = x.col || '#fff6e0'; g.fillText(x.s, x.x, x.y); continue } const s = x.crit ? 13 : 9.5; g.globalAlpha = Math.min(1, x.life * 3); g.font = `bold ${s}px "Songti SC","Noto Serif SC",serif`; const tx1 = fmtNum(x.v); g.strokeText(tx1, x.x, x.y); g.fillStyle = x.crit ? '#ffd24a' : '#fff6e0'; g.fillText(tx1, x.x, x.y) } g.globalAlpha = 1 }
  // —— 罩层 ——
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(VIG, 0, 0, W, H);
  const arrow = (x, y, col, sz) => { const dx = x - cam0x, dy = y - cam0y, mx = VIEW.w / 2 - 16, my = VIEW.h / 2 - 16; if (Math.abs(dx) < mx && Math.abs(dy) < my) return; const k = Math.min(mx / Math.abs(dx || 1e-6), my / Math.abs(dy || 1e-6)), ax = W / 2 + dx * k * SC, ay = H / 2 + dy * k * SC, a = Math.atan2(dy, dx), s = sz * SC; g.save(); g.translate(ax, ay); g.rotate(a); g.fillStyle = col; g.strokeStyle = 'rgba(28,25,21,.85)'; g.lineWidth = 1.5 * SC; g.beginPath(); g.moveTo(s, 0); g.lineTo(-s * .7, -s * .75); g.lineTo(-s * .3, 0); g.lineTo(-s * .7, s * .75); g.closePath(); g.fill(); g.stroke(); g.restore() };
  if (b && !b.dead) arrow(b.x, b.y, '#d9452d', 9 + Math.sin(now * .01) * 1.5); for (const p of G.picks) if (p.k === 'chest') arrow(p.x, p.y, '#e8c860', 6.5);
  const lowhp = 1 - G.hp / G.mhp; if (lowhp > .6 || HITFLASH > 0) { const a = Math.max(HITFLASH * .5, lowhp > .6 ? (lowhp - .6) * 1.1 * (.7 + Math.sin(now * .008) * .3) : 0); const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.hypot(W, H) * .55); gr.addColorStop(0, 'rgba(179,57,43,0)'); gr.addColorStop(1, `rgba(179,57,43,${Math.min(.75, a)})`); g.fillStyle = gr; g.fillRect(0, 0, W, H) }
  if (SHAKE > 0) SHAKE *= .86; if (HITFLASH > 0) HITFLASH -= .06;
}
