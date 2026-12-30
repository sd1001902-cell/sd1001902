/* ================= 竞技场的画面和页面：主城的入口、对阵页、斗场、战斗里多出来的记号、结算 =================
   内核那一半在 22_arena.js。这里的东西都挂在几个小入口上（别的文件里各加一行）：
     60_ui.js   buildCity → arenaSpot()                      主城里的热点
     70_main.js onDown → arenaDown(p)；metaEvents → arenaMeta()；syncHero → arenaRefresh(...)
     40_render.js render → drawArena()（地面）、drawArenaTop()（人头顶）
     50_hud.js  drawHud → drawArenaHud()（原来画小地图的地方）
   热点的按钮、对阵页、样式都是这里用代码加进页面的，没动 index.tpl.html（几个人同时改那几行容易撞）。 */
const ARENA_UI = { foe: null, sel: '', css: false, pt: null };
const ARENA_SPOT = { seal: [.5, .47], star: [.4, .44] };      // 主城画面上「竞技场」热点的位置（按画面宽高的比例）
const ARENA_E = 560;                                          // 斗场那张地皮画多大（世界坐标的半边长）
function arenaCss() {
  if (ARENA_UI.css) return; ARENA_UI.css = true; const st = document.createElement('style');
  st.textContent = `
#s-arena.on{flex-direction:column}
.av{display:flex;gap:10px;flex:1;min-height:0;padding:9px 0 0;align-items:stretch}
.avp{flex:1 1 0;min-width:0;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;border:1px solid #4a4136;border-radius:4px;background:radial-gradient(ellipse at 50% 58%,rgba(74,66,54,.96) 0,rgba(34,31,27,.96) 62%,rgba(20,19,17,.96) 100%);overflow:hidden}
.avp.foe{border-color:#6a3a30}
.avp canvas.pt{width:200px;height:250px;flex:0 0 auto;margin-bottom:-4px}
.avp .plate{position:static;align-self:stretch;padding:3px 0 4px}
.avsk{display:flex;gap:4px;justify-content:center;align-self:stretch;padding:4px 6px 5px;background:rgba(10,9,8,.72);border-top:1px solid rgba(90,79,60,.4)}
.avsk canvas{max-width:100%;height:auto!important}.avsk button{min-width:0;width:34px;aspect-ratio:1;padding:0;border:1px solid #3a342c;border-radius:50%;background:#141311;display:flex;align-items:center;justify-content:center}
.avsk button.on{border-color:#c8a86a;box-shadow:0 0 0 1px #c8a86a}.avsk button.tal{border-color:#8f7d58}
.avtag{position:absolute;left:8px;top:6px;font:600 11px var(--serif);letter-spacing:2px;color:#b89a55}
.avp.foe .avtag{color:#d88a70}
.avmid{flex:0 0 226px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:2px 0 0}
.avmid h3{margin:0;font:700 22px var(--serif);letter-spacing:8px;color:#e8d8ac;text-shadow:0 2px 0 #000}
.avtier{display:flex;align-items:center;gap:3px;font:600 13px var(--serif);letter-spacing:2px;color:#f0c890;text-shadow:0 1px 3px #000}
.avtier b{margin-left:6px}
.avtiles{display:grid;grid-template-columns:1fr 1fr;gap:5px;align-self:stretch}
.avtiles .tile{background:rgba(10,9,8,.72)}
.avbtn{display:flex;gap:8px}
.avmid .big{padding:9px 44px 10px 47px;font-size:19px}
#avdet{flex:0 0 auto;min-height:34px;display:flex;align-items:center;gap:8px;padding:4px 2px 7px;font-size:12px;line-height:1.45;color:#cfc6b2;text-shadow:0 1px 3px #000}
#avdet b{color:#f0e4c4;font-family:var(--serif);letter-spacing:1px;margin-right:6px}
#avhelp{flex:0 0 auto;width:24px;height:24px;border:1px solid #5a4f3c;border-radius:50%;background:rgba(20,18,16,.85);color:#b89a55;font:700 14px var(--serif)}
#s-pop .pop:has(.ares){width:min(640px,100%)}
.ares{display:flex;gap:12px;align-items:stretch;justify-content:center}
.arc{position:relative;flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:3px;padding:6px 10px 8px;border:1px solid #7a5c38;border-radius:4px;background-size:cover;background-position:50% 20%;font-size:13px;color:#d6c8ad;overflow:hidden;isolation:isolate}
.arc:before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(#0b08064d,#0b080626 40%,#0b0806f2 78%)}
.arc.w{border-color:#ffd27c;box-shadow:0 0 0 1px #d99a3f inset,0 0 18px #e0a04a66}
.arc.w:before{background:radial-gradient(ellipse at 50% 44%,#ffcf6a85,transparent 58%),linear-gradient(transparent 45%,#0b0806f2 78%)}
.arc.l{filter:saturate(.45)}.arc.l:before{background:linear-gradient(#0b0806a6,#0b080680 40%,#0b0806f5 78%)}
.arc .ktSeal{right:9px;top:8px;width:32px;height:32px;padding:0;font-size:17px}.arc.l .ktSeal{background:#57504a;box-shadow:inset 0 0 0 1.5px #57504a,inset 0 0 0 2.5px #cfc6b2aa}
.arc canvas.apt{margin-bottom:-2px;filter:drop-shadow(0 3px 4px #0009)}.arc.l canvas.apt{filter:grayscale(.75) brightness(.7)}
.arc>b{font:700 17px var(--serif);letter-spacing:2px;color:#ffe9bd;text-shadow:0 1px 3px #000}
.arc .bar{align-self:stretch;height:16px}.arc .bar u{font-size:12px;top:0}.arc .rw{font-size:14px;color:#f0dfb8}.arc .bar b.g{background:linear-gradient(#5aa856,#3a7a38)}.arc .bar b.r{background:linear-gradient(#b8503c,#8a3426)}
.arm{flex:0 0 118px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px}
.arm .rw{font:600 15px var(--serif);color:#ecdcb8}
@container pop (max-width:690px){.ares{gap:7px}.arm{flex-basis:92px}.arc canvas.apt{width:112px!important;height:98px!important}}`;
  document.head.appendChild(st);
}
/* —— 主城里的热点（buildCity 每次都叫一下）—— */
function arenaSpot() {
  arenaCss(); let e = $('#sp-arena');
  if (!e) { e = document.createElement('button'); e.id = 'sp-arena'; e.className = 'spot'; $('#s-city').insertBefore(e, $('#cbar')); e.onclick = () => { if (arenaOpen(CH)) { sfx('click'); openArena() } else { sfx('fail'); e.querySelector('small').textContent = ARENA.minLv + ' 级以后能进（你现在 ' + CH.lv + ' 级）' } } }
  const p = ARENA_SPOT[CH.fac], open = arenaOpen(CH), rec = arenaRec(CH); e.style.left = p[0] * 100 + '%'; e.style.top = p[1] * 100 + '%'; e.className = 'spot' + (open ? '' : ' lock');
  e.innerHTML = cvs('data-ui="pow"' + (open ? ' data-col="#f0c890"' : ' data-col="#8a8272"'), 26) + '<span>竞技场<small>' + (open ? '一对一 · ' + (rec.w ? rec.w + ' 胜' + (rec.s > 1 ? ' · ' + rec.s + ' 连胜' : '') : '还没打过') : ARENA.minLv + ' 级以后能进') + '</small></span>';
}
/* —— 对阵页：左边你，右边对手，中间「开打」—— */
function arenaPaint(cv, L, dir) {      // 全身立绘，dir = -1 朝左
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, u = KH_FUSION.frame(L,W,H,false).s; c.clearRect(0, 0, W, H);
  c.fillStyle = 'rgba(0,0,0,.42)'; c.beginPath(); c.ellipse(W / 2, H * .94, 15 * u, 4.5 * u, 0, 0, TAU); c.fill();
  FIG.draw(c,W/2,H*.94,L,{t:1.2,portrait:true,s:u,dir,noShadow:true});
}
function arenaTreeN(ch) { const t = arenaTreeOf(ch); return t >= 0 ? TREE[ch.cls][t].n : '' }
function arenaNewFoe() { let f = null; for (let i = 0; i < 4; i++) { f = arenaFoe(CH, MRND); if (!ARENA_UI.foe || f.ch.cls !== ARENA_UI.foe.ch.cls || f.tree !== ARENA_UI.foe.tree) break } ARENA_UI.foe = f; ARENA_UI.sel = ''; return f }      // 换对手时别换出个一模一样的
function openArena() {
  arenaCss();
  if (!$('#s-arena')) { const d = document.createElement('div'); d.className = 'scr'; d.id = 's-arena'; $('#ui').appendChild(d) }
  const foe=ARENA_UI.foe;
  if (!foe || foe.ch.fac===CH.fac || foe.ch.lv!==CH.lv || foe.tier!==arenaTier(CH)) arenaNewFoe();
  // 在主城换装备后返回同一对手，按当前面板重算，避免脱装匹配后再穿回。
  else foe.ps=arenaFoeStats(charStats(CH,true),foe.ch,foe.tier,arenaRec(CH).s);
  buildArena(); uiShow('arena'); sfx('open');
}
function buildArena() {
  const F = ARENA_UI.foe, o = F.ch, rec = arenaRec(CH), tier = F.tier, D = ARENA_AI[tier], sel = ARENA_UI.sel, mt = arenaTreeN(CH), ot = arenaTreeN(o);
  const card = (cls, ch, tag, tn, sk) => '<div class="avp ' + cls + '"><span class="avtag">' + tag + '</span><canvas class="pt" width="400" height="500"></canvas><div class="plate"><b>' + esc(ch.name) + '</b><span>' + ch.lv + ' 级 ' + khSexLabel(ch) + clsN(ch.cls, ch.fac) + (tn ? ' · ' + tn : '') + '</span></div>' + (sk || '') + '</div>';
  const skRow = sk => '<div class="avsk">' + sk.filter(id => id).map(id => '<button data-sk="' + id + '" class="' + (id === sel ? 'on' : '') + (SK[id].tal ? ' tal' : '') + '">' + cvs('data-sk="' + id + '"', 24) + '</button>').join('') + '</div>';
  const pips = ARENA_AI.map((_,i) => cvs('data-ui="skull" data-col="' + (i <= tier ? '#f0c890' : '#4a443a') + '"', 16)).join('');
  $('#s-arena').innerHTML = '<div class="av">' + card('me', CH, FAC[CH.fac].n.split(' · ')[1] + ' · 你', mt, skRow(arenaStats(CH).sk.slice(0, SK_SLOTS))) +
    '<div class="avmid"><h3>竞技场</h3>' + cvs('data-ui="pow" data-col="#f0c890"', 46) + '<div class="avtier">' + pips + '<b>' + D.n + '</b></div>' +
    '<div class="avtiles">' + tile('crit', '胜场', rec.w) + tile('day', '连胜', rec.s) + tile('il', '最高连胜', rec.b) + tile('gold', '赢了得', '+' + arenaGold(CH, tier)) + '</div>' +
    '<button class="big" id="avgo">开打</button><div class="avbtn"><button class="btn sm" id="avback">回主城</button><button class="btn sm" id="avnew">换个对手</button></div></div>' +
    card('foe', o, FAC[o.fac].n.split(' · ')[1] + ' · 对手', ot, skRow(F.ps.sk.slice(0, SK_SLOTS))) + '</div>' +
    '<div id="avdet"><button id="avhelp">？</button><span>' + (sel === '?' ? '两分钟一场：先倒下的输；到时间按剩下的血量百分比判。两边生命是平时的两倍半、治疗打折（越拖越低），不能喝药，全队增益和主修爆发停用。读条被打断会锁 3 秒；眩晕、定身刚解开的几秒不会再中。' :
      sel && SK[sel] ? '<b>' + SK[sel].n + '</b>' + SK[sel].d : '点技能图标看说明。' + (tier === 0 ? '赢满 3 场，对手升为老手。' : tier === 1 ? '老手会打断和走位，累计 8 胜进入高手档。' : tier === 2 ? '连胜会增强对手，累计 20 胜进入宗师档。' : '宗师的暴击、急速、全能取你当前面板的九成。')) + '</span></div>';
  paintIcons($('#s-arena')); const ps = $$('#s-arena canvas.pt'); arenaPaint(ps[0], heroLook(CH), 1); arenaPaint(ps[1], mkLook(o.cls, o.race, o.fac, F.ps.gear.look), -1);
  $('#avgo').onclick = () => { sfx('click'); enterArena() }; $('#avback').onclick = () => { sfx('click'); buildCity(); uiShow('city') }; $('#avnew').onclick = () => { sfx('click'); arenaNewFoe(); buildArena() };
  $('#avhelp').onclick = () => { sfx('click'); ARENA_UI.sel = sel === '?' ? '' : '?'; buildArena() };
  for (const b of $$('#s-arena .avsk button')) b.onclick = () => { sfx('click'); ARENA_UI.sel = b.dataset.sk; buildArena() };
}
/* —— 斗场：一块圆沙地，一圈石沿，外面是看台的石阶和看热闹的人；左右两边各插自己阵营的旗 —— */
function bakeArenaGround(BS, fac) {
  const E = ARENA_E, r = ARENA.r, cv = mkCv(2 * E * BS, 2 * E * KY * BS), c = cv.getContext('2d'), R = mkRng(133), foeFac = fac === 'seal' ? 'star' : 'seal';
  c.setTransform(BS, 0, 0, BS * KY, E * BS, E * KY * BS);
  let g = c.createRadialGradient(0, 0, r, 0, 0, E); g.addColorStop(0, '#26221d'); g.addColorStop(1, '#131210'); c.fillStyle = g; c.fillRect(-E, -E, 2 * E, 2 * E);
  // 看台：三圈石阶，一格一格的
  const rings = [r + 14, r + 58, r + 104, r + 152];
  for (let i = 0; i < rings.length - 1; i++) {
    const r0 = rings[i], r1 = rings[i + 1], n = Math.round(TAU * (r0 + r1) / 2 / 92), off = R() * TAU;
    for (let j = 0; j < n; j++) {
      const a0 = off + j / n * TAU, a1 = off + (j + 1) / n * TAU, k = 40 + R() * 12 - i * 6 | 0;
      c.beginPath(); c.arc(0, 0, r1, a0, a1); c.arc(0, 0, r0, a1, a0, true); c.closePath(); c.fillStyle = 'rgb(' + (k + 5) + ',' + (k + 2) + ',' + (k - 4) + ')'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = '#0e0d0c'; c.stroke();
      c.strokeStyle = 'rgba(255,244,220,.06)'; c.lineWidth = 1.3; c.beginPath(); c.arc(0, 0, r0 + 3.4, a0 + .012, a1 - .012); c.stroke();
    }
  }
  // 沙地：暖一点的土色，耙过的一圈圈痕迹，踩出来的坑
  g = c.createRadialGradient(0, 0, 30, 0, 0, r); g.addColorStop(0, '#6b5b45'); g.addColorStop(.7, '#5a4c3a'); g.addColorStop(1, '#463b2e'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
  c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
  for (let i = 0; i < 520; i++) { const a = R() * TAU, d = Math.sqrt(R()) * r, rr = 6 + R() * 34; c.fillStyle = ['rgba(120,100,72,.1)', 'rgba(28,22,16,.13)', 'rgba(150,128,92,.07)', 'rgba(40,32,24,.1)'][i & 3]; c.beginPath(); c.ellipse(Math.cos(a) * d, Math.sin(a) * d, rr, rr * (.4 + R() * .5), R() * PI, 0, TAU); c.fill() }
  c.strokeStyle = 'rgba(20,15,10,.13)'; c.lineWidth = 1.4; for (let rr = 42; rr < r; rr += 17 + R() * 9) { const a0 = R() * TAU; c.beginPath(); c.arc((R() - .5) * 8, (R() - .5) * 8, rr, a0, a0 + 1.4 + R() * 4); c.stroke() }
  for (let i = 0; i < 240; i++) { const a = R() * TAU, d = Math.sqrt(R()) * (r - 8), x = Math.cos(a) * d, y = Math.sin(a) * d, rr = 1 + R() * 2.6; c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x + 1, y + 1.4, rr * 1.2, rr * .9, 0, 0, TAU); c.fill(); c.fillStyle = i % 4 ? '#857560' : '#3e3a34'; c.beginPath(); c.ellipse(x, y, rr, rr * .8, R(), 0, TAU); c.fill() }
  for (let i = 0; i < 9; i++) { const a = R() * TAU, d = 60 + R() * (r - 110), rr = 16 + R() * 26; c.fillStyle = 'rgba(48,16,10,.16)'; c.beginPath(); c.ellipse(Math.cos(a) * d, Math.sin(a) * d, rr, rr * (.5 + R() * .4), R() * PI, 0, TAU); c.fill() }      // 旧的血迹
  // 正中：两把交叉的兵器刻在一块圆石上
  c.fillStyle = 'rgba(58,54,48,.9)'; c.beginPath(); c.arc(0, 0, 50, 0, TAU); c.fill(); c.lineWidth = 2.6; c.strokeStyle = '#0e0d0c'; c.stroke(); c.strokeStyle = 'rgba(190,176,140,.38)'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, 41, 0, TAU); c.stroke();
  c.lineCap = 'round'; c.strokeStyle = 'rgba(206,190,150,.5)'; c.lineWidth = 3.4; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-26 * s, 26); c.lineTo(24 * s, -24); c.stroke(); c.beginPath(); c.moveTo(-28 * s, 12); c.lineTo(-14 * s, 26); c.stroke() }
  // 两边出场的位置：一边一个半圈，各用各阵营的颜色
  for (const [sx, f] of [[-1, fac], [1, foeFac]]) { c.strokeStyle = FAC[f].col; c.globalAlpha = .7; c.lineWidth = 4; c.beginPath(); c.arc(sx * ARENA.gap, 0, 30, 0, TAU); c.stroke(); c.globalAlpha = .16; c.fillStyle = FAC[f].col; c.fill(); c.globalAlpha = 1 }
  c.restore();
  // 石沿：一圈石墩
  { const n = 44; for (let j = 0; j < n; j++) { const a0 = j / n * TAU + .01, a1 = (j + 1) / n * TAU - .01, k = 70 + R() * 16 | 0; c.beginPath(); c.arc(0, 0, r + 14, a0, a1); c.arc(0, 0, r, a1, a0, true); c.closePath(); c.fillStyle = 'rgb(' + (k + 6) + ',' + (k + 2) + ',' + (k - 8) + ')'; c.fill(); c.lineWidth = 2.2; c.strokeStyle = '#0e0d0c'; c.stroke() }
    c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, r - 4, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(255,244,220,.1)'; c.lineWidth = 1.4; c.beginPath(); c.arc(0, 0, r + 11, 0, TAU); c.stroke() }
  // 火盆的暖光
  c.globalCompositeOperation = 'lighter';
  for (const b of ARENA_BRAZ) { g = c.createRadialGradient(b.x, b.y, 0, b.x, b.y, 230); g.addColorStop(0, 'rgba(255,140,50,.28)'); g.addColorStop(.4, 'rgba(255,120,40,.09)'); g.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = g; c.fillRect(b.x - 230, b.y - 230, 460, 460) }
  c.globalCompositeOperation = 'source-over';
  // 看热闹的人：站在石阶上，暗一点，左半边是你这边的，右半边是对面的
  c.setTransform(1, 0, 0, 1, 0, 0);
  const tmp = mkCv(60 * BS, 100 * BS), tc = tmp.getContext('2d'), seats = [];
  for (let i = 0; i < 46; i++) { const a = -PI + (i + .5) / 46 * TAU + (R() - .5) * .07, d = r + 44 + (i % 3) * 38 + R() * 8; if (Math.abs(Math.sin(a)) < .2 && i % 3 === 0) continue; seats.push([Math.cos(a) * d, Math.sin(a) * d]) }
  seats.sort((p, q) => p[1] - q[1]);
  for (const [x, y] of seats) {
    const f = x < 0 ? fac : foeFac, L = mkLook('plain', FAC[f].races[Math.floor(R() * 3)], f), s = BS * (.74 + R() * .08);
    tc.setTransform(1, 0, 0, 1, 0, 0); tc.globalCompositeOperation = 'source-over'; tc.clearRect(0, 0, tmp.width, tmp.height); FIG.draw(tc, tmp.width / 2, tmp.height - 8 * BS, L, { t: R() * 6, s, dir: x < 0 ? 1 : -1, noShadow: 1 });
    tc.setTransform(1, 0, 0, 1, 0, 0); tc.globalCompositeOperation = 'source-atop'; tc.fillStyle = y > 0 ? 'rgba(10,9,8,.62)' : 'rgba(10,9,8,.5)'; tc.fillRect(0, 0, tmp.width, tmp.height);
    c.drawImage(tmp, (E + x) * BS - tmp.width / 2, (E + y) * KY * BS - tmp.height + 8 * BS);
  }
  c.setTransform(BS, 0, 0, BS * KY, E * BS, E * KY * BS);
  g = c.createRadialGradient(0, 0, r + 60, 0, 0, E); g.addColorStop(0, 'rgba(6,6,8,0)'); g.addColorStop(.5, 'rgba(6,6,8,.6)'); g.addColorStop(1, '#060607'); c.fillStyle = g; c.fillRect(-E, -E, 2 * E, 2 * E);
  return cv;
}
const ARENA_BRAZ = [-.62, .62, PI - .62, PI + .62].map(a => ({ x: Math.cos(a) * (ARENA.r + 32), y: Math.sin(a) * (ARENA.r + 32) }));
function sceneArena(fac) {
  const key = 'arena_' + fac; if (SCENE.key === key) return; const [BS, SB] = sceneBS(), R = mkRng(21), r = ARENA.r, foeFac = fac === 'seal' ? 'star' : 'seal';
  SCENE.kind = 'room'; SCENE.key = key; SCENE.g = spr('g_' + key, () => ({ cv: bakeArenaGround(BS, fac), ox: ARENA_E, oy: ARENA_E, bs: BS })); SCENE.props = []; SCENE.lim = { x0: -480, x1: 480, y0: -372, y1: 372 };
  const bz = spr('braz', () => bakeBrazier(SB)); for (const b of ARENA_BRAZ) SCENE.props.push({ k: 'brazier', x: b.x, y: b.y, sp: bz, ph: R() * 9 });
  const ban = f => spr('ban_' + f, () => bakeBanner(f === 'seal' ? '#3e5278' : '#7a3a2c', f === 'seal' ? '#d8c070' : '#f0c890', SB));
  for (const [sx, f] of [[-1, fac], [1, foeFac]]) for (const a of [-.24, .24]) SCENE.props.push({ k: 'p', x: sx * Math.cos(a) * (r + 30), y: Math.sin(a) * (r + 30), sp: ban(f) });
  for (let i = 0; i < 6; i++) { const a = [-PI / 2 - .5, -PI / 2, -PI / 2 + .5, PI / 2 - .5, PI / 2, PI / 2 + .5][i]; SCENE.props.push({ k: 'pillar', x: Math.cos(a) * (r + 24), y: Math.sin(a) * (r + 24), sp: spr('ap' + i, () => bakePillar(i === 1 || i === 4 ? 64 : 40, 24, false, 700 + i, SB)) }) }
  SCENE.props.sort((a, b) => a.y - b.y);
}
/* —— 进场 —— */
function enterArena() {
  sndInit(); resetPlay(); const F = ARENA_UI.foe || arenaNewFoe();
  G = newArena(arenaStats(CH), F.ps, Date.now() & 0xfffffff, { lvl: F.tier }); G.bar = CH.bar; G.ev.length = 0; const O = G.arena.b;
  LOOK.duel = heroLook(O); ARENA_UI.pt = null; sceneArena(CH.fac); CAM.x = 0; CAM.y = 0; hudMeta(); HUD.joyTip = 0; hudLayout(); khBeginControls(); uiShow('');
  banner(O.name + ' · ' + RACE[O.race].n + clsN(O.cls, O.fac), '#f0c890', 2.6);
}
/* 升级、换装、改天赋以后（开过面板回来）：场上的人换成新面板，还是竞技场的算法 */
function arenaSync() { arenaRefresh(G, arenaStats(CH)) }
/* 竞技场里的点击：右上角的菜单键改成「认输」；药水键不能用。返回 true = 这一下已经处理了 */
function arenaDown(p) {
  const hit = (b, m) => Math.hypot(p.x - b.x, p.y - b.y) <= b.r + m;
  if (hit(HUD.menu, 10)) { sfx('click'); if (G.state === 'play') arenaAskQuit(); return true }
  if (hit(HUD.pot, 6)) { toast('竞技场里不能喝药', 'pot'); return true }
  return false;
}
function arenaAskQuit() {
  PAUSED = true; JOY.on = false; G.input.mx = G.input.my = 0; G.input.hold.fill(0); const O = G.arena.b;
  KhPlate.page('要认输吗', { view: 1, cap: '对阵 ' + O.name, seal: '认输' }, '<div class="note">认输算输一场，连胜清零。</div>', [{ t: '接着打', big: 1, fn: () => { PAUSED = false; ACC = 0; uiShow('') } }, { t: '认输，回主城', fn: () => { arenaDone(CH, 'lose', G.arena.lvl); ARENA_UI.foe = null; saveGame(); enterCity() } }]);
}
/* 内核报上来的事（代替 metaEvents）：倒计时、开打、控制、打完 */
function arenaMeta() {
  const A = G.arena, P = A.a;
  for (const e of G.ev) switch (e.k) {
    case 'aCount': sfx('warn', .5); break;
    case 'aGo': sfx('pull', 1); banner('开打', '#f0e6d0', 1); break;
    case 'aCc': { const u = G.byId[e.t]; if (!u) break; const me = u === P; if (e.cc === 'imm') ftext(u.x, u.y, 78, '免疫', '#c0d0e0', 13, { vx: 0 }); else if (me) sfx('fail', .6); else ftext(u.x, u.y, 78, e.cc === 'stun' ? '眩晕' : '定身', '#ffd766', 15, { vx: 0, life: 1.2 }) } break;
    case 'intr': if (e.t === P.id) { toast('读条被打断了：要读条的技能锁 ' + ARENA.lock + ' 秒', 'lock'); FX.shake = Math.max(FX.shake, 3) } else if (e.by === P.id) toast('断得好：对面的读条技能锁 ' + ARENA.lock + ' 秒', 'lock'); break;
    case 'aEnd': banner(e.res === 'win' ? '赢了' : e.res === 'lose' ? (e.why === 'time' ? '时间到 · 输了' : '输了') : '时间到 · 平局', e.res === 'win' ? '#ffd766' : e.res === 'lose' ? '#ff5a48' : '#d8cfbd', 2.4); if (e.why === 'time') sfx('alarm', .7); PEND = { t: 1.9, fn: showArenaResult }; break;
  }
}
/* —— 结算：两边的头像、剩多少血、打了多少；赢了给金币 —— */
function showArenaResult() {
  const A = G.arena, P = A.a, O = A.b, res = G.result, tier = A.lvl, r = arenaDone(CH, res, tier), t = A.t, mm = Math.floor(t / 60) + ':' + ('0' + Math.floor(t % 60)).slice(-2), nt = arenaTier(CH);
  PAUSED = true; ARENA_UI.foe = null; saveGame(); sfx(res === 'win' ? 'win' : 'lose'); if (r.gold) sfx('coin', .8);
  const side = (u, me, cls) => { const fr = Math.max(0, u.hp / u.hpMax); return '<div class="arc plPic pl-stage ' + cls + '">' + (cls ? '<i class="ktSeal">' + (cls === 'w' ? '胜' : '负') + '</i>' : '') + '<canvas class="apt" width="300" height="264" style="width:150px;height:132px"></canvas><b>' + (me ? '你' : esc(u.name)) + '</b><span>' + khSexLabel(u) + clsN(u.cls, u.fac) + '</span><span class="bar"><b class="' + (fr > 0 ? 'g' : 'r') + '" style="width:' + (fr * 100).toFixed(1) + '%"></b><u>' + Math.ceil(fr * 100) + '%</u></span><div class="rws" style="justify-content:center"><span class="rw">' + cvs('data-ui="pow"', 15) + num(u.dmg) + '</span>' + (u.heal > 0 ? '<span class="rw">' + cvs('data-ui="hp" data-col="#7fe08a"', 15) + num(u.heal) + '</span>' : '') + '</div></div>' };
  const html = '<div class="ares">' + side(P, 1, res === 'win' ? 'w' : res === 'lose' ? 'l' : '') +
    '<div class="arm"><span class="rw">' + cvs('data-ui="time"', 18) + mm + '</span>' + (r.gold ? '<span class="rw gold">' + cvs('data-ui="gold"', 18) + '+' + r.gold + '</span>' : '') + '<span class="rw">' + cvs('data-ui="crit"', 18) + r.rec.w + ' 胜</span><span class="rw">' + cvs('data-ui="day"', 18) + r.rec.s + ' 连胜</span></div>' +
    side(O, 0, res === 'lose' ? 'w' : res === 'win' ? 'l' : '') + '</div>' +
    (A.why === 'time' ? '<div class="note dim">到时间了，按剩下的血量百分比判。</div>' : '') + (r.up ? '<div class="note ok">下一场开始，对手是「' + ARENA_AI[nt].n + '」了。</div>' : '');
  popup(res === 'win' ? '赢了' : res === 'lose' ? '输了' : '平局', html, [{ t: '再来一场', big: 1, fn: () => { arenaNewFoe(); enterArena() } }, { t: '回主城', fn: enterCity }], res === 'win' ? 'win' : res === 'lose' ? 'lose' : '');
  const cs = $$('#pbody canvas.apt'); arenaPaint(cs[0], heroLook(P), 1); arenaPaint(cs[1], heroLook(O), -1);
}
/* —— 战斗画面里多出来的：地面上（对手铺的东西描红）、头顶（对手的护盾和状态、倒计时）、界面上（时间、对手的读条） —— */
function drawArena(c, G, t) {
  const A = G.arena, O = A.b, Z = VIEW.z, pu = .5 + .5 * Math.sin(t * 10);
  const ell = (x, y, r) => { const [X, Y] = W2S(x, y); c.beginPath(); c.ellipse(X, Y, r * Z, r * Z * KY, 0, 0, TAU) };
  for (const f of G.fz) if (f.by === O.id) { ell(f.x, f.y, f.r); c.fillStyle = 'rgba(215,36,20,' + (.1 + .04 * pu) + ')'; c.fill(); c.strokeStyle = 'rgba(255,110,70,.9)'; c.lineWidth = 2.2; c.setLineDash([8, 6]); c.stroke(); c.setLineDash([]) }      // 对手的灼地、箭雨、毒雾：红圈，站在里面要挨打
  for (const tr of G.traps) if (tr.by === O.id) { ell(tr.x, tr.y, tr.r); c.strokeStyle = 'rgba(255,110,70,' + (.6 + .3 * pu) + ')'; c.lineWidth = 1.6; c.stroke() }
  for (const p of G.proj) if (p.k === 'meteor') { const mine = p.s !== O.id; ell(p.x, p.y, 95); if (!mine) { c.fillStyle = 'rgba(215,36,20,' + (.2 + .08 * pu) + ')'; c.fill() } c.strokeStyle = mine ? 'rgba(255,200,120,.5)' : 'rgba(255,120,70,.96)'; c.lineWidth = mine ? 1.4 : 2.6; c.stroke() }      // 爆裂陷阱、坠焰要落的地方
}
function drawArenaTop(c, G, t, al) {
  const A = G.arena, P = A.a, O = A.b, Z = VIEW.z;
  if (O.alive) {
    const [X, Y] = W2S(lerp(O.px, O.x, al), lerp(O.py, O.y, al));
    if (O.pet) { const p = O.pet, [PX, PY] = W2S(lerp(p.px, p.x, al), lerp(p.py, p.y, al)); c.strokeStyle = 'rgba(255,110,70,.7)'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(PX, PY, 13 * Z, 13 * Z * KY, 0, 0, TAU); c.stroke(); drawDy(c, PX, PY, 'tiangou', { s: Z * .82, dir: Math.cos(p.face) >= 0 ? 1 : -1, t, walk: p.walk, mv: p.mv, act: p.act, at: p.actT }) }
    if (O.shield > 0) { c.strokeStyle = 'rgba(255,236,170,.6)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(X, Y - 33 * Z, 21 * Z, 40 * Z, 0, 0, TAU); c.stroke(); c.fillStyle = 'rgba(255,236,170,.08)'; c.fill() }
    if (hasBuff(O, 'wall') || hasBuff(O, 'reflect') || hasBuff(O, 'immune') || hasBuff(O, 'bell')) { c.strokeStyle = hasBuff(O, 'immune') ? 'rgba(255,240,170,.95)' : 'rgba(190,210,235,.8)'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(X, Y - 33 * Z, 24 * Z, 43 * Z, 0, 0, TAU); c.stroke() }
    let s = ''; for (const [id, n] of [['immune', '圣盾 · 打不动'], ['evade', '闪避 · 近战打不中'], ['reflect', '盾反 · 近战会弹回来'], ['wall', '铁壁'], ['bell', '金钟'], ['berserk', '狂暴'], ['flurry', '疾风'], ['root', '定身']]) if (hasBuff(O, id)) { s = n; break }
    if (s) txt(c, s, X, Y - (utop(O) + 20) * Z, '700 11.5px ' + FONT, '#ffd766', 'center', 3);
    if (A.cd > 0) txt(c, O.name, X, Y - (utop(O) + 20) * Z, '600 12px ' + FONTS, '#f0c890', 'center', 3);
  }
  if (A.cd > 0 && G.state === 'play') { const n = Math.ceil(A.cd), k = A.cd - Math.floor(A.cd), sc = 1 + k * .35; c.globalAlpha = Math.min(1, .35 + k); txt(c, String(n), LW / 2, LH / 2 - 8, '700 ' + (62 * sc).toFixed(0) + 'px ' + FONTN, '#ffd766', 'center', 6); c.globalAlpha = 1 }
}
function drawArenaHud(c, G, t) {
  const A = G.arena, O = A.b, P = A.a, R = LW - SAFE.r, w = 190, x = LW / 2 - w / 2;
  // 对手的头像（在目标血条左边）、档次
  if (!ARENA_UI.pt) { ARENA_UI.pt = mkCv(72, 68); paintLook(ARENA_UI.pt, heroLook(O), true) }
  { const px = x - 40, py = 5; c.beginPath(); c.arc(px + 17, py + 16, 17.5, 0, TAU); c.fillStyle = 'rgba(14,13,12,.86)'; c.fill(); c.strokeStyle = '#8a4a3a'; c.lineWidth = 1.4; c.stroke(); c.save(); c.beginPath(); c.arc(px + 17, py + 16, 16, 0, TAU); c.clip(); c.drawImage(ARENA_UI.pt, px - 1, py - 1, 36, 34); c.restore(); txt(c, ARENA_AI[A.lvl].n, px + 17, py + 43, '600 9.5px ' + FONT, '#f0c890', 'center', 2.4) }
  // 时间（在目标血条右边）：剩 20 秒变红
  { const left = Math.max(0, ARENA.time - A.t), s = Math.floor(left / 60) + ':' + ('0' + Math.floor(left % 60)).slice(-2); txt(c, s, x + w + 12, 22, '700 15px ' + FONTN, left <= 20 ? '#ff8a70' : '#f4ead4', 'left', 3); const k = arenaHealK(G, null) / ARENA.healK; if (k < .999) txt(c, '治疗 ' + Math.round(k * 100) + '%', x + w + 12, 35, '9.5px ' + FONT, '#d8a090', 'left', 2.4) }
  // 对手的能量；对手在读什么（能打断）
  if (O.alive) {
    if (O.resMax) { c.fillStyle = 'rgba(0,0,0,.75)'; c.fillRect(x, 26.5, w, 4); c.fillStyle = CLS[O.cls].res.col; c.fillRect(x, 27, w * O.res / O.resMax, 3) }
    if (O.shield > 0) { c.fillStyle = 'rgba(255,240,190,.9)'; c.fillRect(x, 8, w * Math.min(1, O.shield / O.hpMax), 2.5) }
    if (O.cast) { const p = khCastFrac(O.cast), yy = 34, can = !!INTR_SK[P.cls] && P.sk.indexOf(INTR_SK[P.cls]) >= 0; rr(c, x + 14, yy, w - 28, 14, 3); c.fillStyle = 'rgba(14,13,12,.9)'; c.fill(); c.strokeStyle = can ? '#ffd766' : '#5a5650'; c.lineWidth = can ? 1.6 : 1; c.stroke(); c.fillStyle = '#7a56c8'; c.fillRect(x + 15, yy + 1, (w - 30) * p, 12); txt(c, O.cast.sk.n + (can ? '（可打断）' : ''), LW / 2, yy + 11, '600 10.5px ' + FONT, '#fff', 'center', 2.5) }
    else if (O.stun > 0) txt(c, '晕住了 ' + O.stun.toFixed(1), LW / 2, 45, '600 11px ' + FONT, '#ffd766', 'center', 2.5);
  }
  if (P.alive) { const rb = hasBuff(P, 'root'), s = P.stun > 0 ? '被晕住 ' + P.stun.toFixed(1) : rb ? '被定住 ' + rb.t.toFixed(1) : hasBuff(P, 'slow') ? '被减速' : '', cx = HUD.vitals.x + HUD.vitals.w/2; if (s) txt(c, s, cx, HUD.vitals.y - (P.cast ? 28 : 9), '700 13px ' + FONT, '#ff8a70', 'center', 3) }      // 自己被控住：写在自己的血条上面
  // 右上角菜单键底下：写明这个键在这里是「认输」
  txt(c, '认输', HUD.menu.x, HUD.menu.y + 30, '9.5px ' + FONT, 'rgba(216,160,144,.9)', 'center', 2.4);
}

