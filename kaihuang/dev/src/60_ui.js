/* ================= 页面：选角色、建角色、主城、角色面板、对话、掷点（网页元素，叠在画布上面） =================
   规矩：能画出来的不写字。人有立绘，怪有画像，装备、技能、天赋、属性都有图标；说明文字只在点了以后出现在底下那一条里。 */
const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
let UI_T = 0, SCREEN = 'title', SEL = 0, MENU_TAB = 'char', ITEM_SEL = null, SK_SEL = 0, TAL_SEL = '', Q_SEL = '', NPC_ON = null, DEL_ARM = 0;
const NEW = { fac: 'seal', race: 'human', cls: 'warrior' };
function uiShow(id) { for (const e of $$('.scr')) e.classList.toggle('on', e.id === 's-' + id); if ((id || 'play') !== SCREEN) UI_T = performance.now(); SCREEN = id || 'play' }
const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const num = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
function flushLights(c) { c.globalCompositeOperation = 'lighter'; for (const l of LIGHTS) { c.globalAlpha = Math.min(1, l.a); c.drawImage(GLOW[l.c] || GLOW.white, l.x - l.r, l.y - l.r, l.r * 2, l.r * 2) } c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; LIGHTS.length = 0 }
/* 立绘：不带 bust 是全身（种族的高矮看得出来），bust 是半身 */
function paintLook(cv, L, bust, a, glow) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, B = L.B, top = FIG.top(L); c.clearRect(0, 0, W, H);
  if (glow) { const g = c.createRadialGradient(W / 2, H * .5, 10, W / 2, H * .5, H * .7); g.addColorStop(0, 'rgba(78,70,58,.9)'); g.addColorStop(1, 'rgba(20,18,16,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H) }
  if (bust) {      // 头像：头顶的东西（尖帽、盔缨、狐耳）留出来，往下到肩
    const u = Math.min(W / (B.hd * 3.3), H / (top + B.hd * 1.5)), hy = (H - (top + B.hd * 1.5) * u) / 2 + top * u;
    FIG.draw(c, W / 2 - B.hd * .12 * u, hy + (B.leg + B.torso + B.hd * .76) * u, L, { t: 1.2, s: u, dir: 1, noShadow: 1 });
  } else {         // 全身：所有种族用同一个比例，夸父就是比矮人高一大截
    const u = Math.min(H * .88 / (L.cls === 'plain' ? 76 : 88), W / 46); FIG.draw(c, W / 2 - 2 * u, H * .94, L, { t: 1.2, s: u, dir: 1 });
  }
}
function paintPortrait(cv, L) { paintLook(cv, L, false, undefined, true) }
/* 怪的画像 */
function paintMob(cv, id) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, art = MOB[id].art, k = art[0]; c.clearRect(0, 0, W, H); LIGHTS.length = 0;
  const g = c.createRadialGradient(W / 2, H * .6, 4, W / 2, H * .6, H * .8); g.addColorStop(0, 'rgba(84,70,56,.85)'); g.addColorStop(1, 'rgba(20,18,16,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(W / 2, H * .86, W * .3, H * .07, 0, 0, TAU); c.fill();
  if (k === 'dy') { const bb = dySprite(art[1]).bb, u = Math.min(W * .78 / bb[2], H * .7 / bb[3]) / DY_K; drawDy(c, W / 2, H * .86, art[1], { s: u, dir: 1, t: 1 }) }
  else if (k === 'dyb') { const bb = dyBossBox(art[1]), u = Math.min(W * .84 / bb[2], H * .74 / bb[3]) / DY_K; drawDyBoss(c, W / 2, H * .88, art[1], { s: u, dir: 1, t: 1.2 }) }
  else if (k === 'beast') drawBeast(c, W * .47, H * .84, art[1], { s: Math.min(W / 60, H / 46), a: .42, t: 1, walk: .6, mv: 0 });
  else if (k === 'shard') drawShard(c, W / 2, H * .86, { s: Math.min(W / 46, H / 50), t: 1, idx: 1 });
  else if (k === 'golem') drawGolem(c, W / 2, H * .94, { s: H * .9 / 165, a: PI / 2 - .3, t: 1, act: '', at: 9 });
  else { const L = LOOK[art[1]], u = Math.min(H * .8 / (FIG.height(L.B) + FIG.top(L) - L.B.hd), W / 44); FIG.draw(c, W / 2 - 2 * u, H * .88, L, { t: 1, s: u, dir: 1, noShadow: 1 }) }
  flushLights(c);
}
/* 装备图标：每件装备一张小图（画法在 33_icon.js 的 ICO.item；it 是整件装备的数据）。调用方式没变 */
function drawItemIcon(c, it, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); ICO.item(c, it); c.restore() }
/* 界面上的小图标：属性、按钮、提示 */
const UI_COL = { hp: '#d85a4a', pow: '#e0b860', arm: '#9fb2c6', crit: '#f0d060', il: '#58c060', gold: '#e8c860', xp: '#a882f0', day: '#f0a050', pot: '#e06a58', gate: '#e8d8ac', dg: '#8fe2ff', shop: '#e8c860', mark: '#ffd766', zone: '#ff6040' };
function drawUiIcon(c, k, x, y, s, col) {
  if (ICO.hasUi(k)) { c.save(); c.translate(x, y); c.scale(s, s); ICO.ui(c, k, col || UI_COL[k], !!ICON_DIM[col]); c.restore(); return }      /* 画成跟技能图标一套的小图（33_icon.js 的 UIP）；下面的线条记号留着当兜底 */
  c.save(); c.translate(x, y); c.scale(s, s); col = col || UI_COL[k] || '#d8cfbd'; c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2; c.lineCap = 'round'; c.lineJoin = 'round';
  const L = (...p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke() }, soft = f => { c.globalAlpha *= .3; f(); c.fill(); c.globalAlpha /= .3; f(); c.stroke() };
  switch (k) {
    case 'hp': soft(() => { c.beginPath(); c.moveTo(0, 10); c.bezierCurveTo(-14, 0, -10, -12, 0, -4); c.bezierCurveTo(10, -12, 14, 0, 0, 10); c.closePath() }); break;
    case 'pow': c.lineWidth = 2.4; L(-9, 9, 8, -8); L(9, 9, -8, -8); c.lineWidth = 1.8; L(-10, 3, -4, 9); L(10, 3, 4, 9); break;
    case 'arm': soft(() => { c.beginPath(); c.moveTo(-9, -9); c.lineTo(9, -9); c.lineTo(9, 1); c.quadraticCurveTo(8, 8, 0, 12); c.quadraticCurveTo(-8, 8, -9, 1); c.closePath() }); break;
    case 'crit': c.beginPath(); c.moveTo(0, -12); c.quadraticCurveTo(1.6, -1.6, 12, 0); c.quadraticCurveTo(1.6, 1.6, 0, 12); c.quadraticCurveTo(-1.6, 1.6, -12, 0); c.quadraticCurveTo(-1.6, -1.6, 0, -12); c.fill(); break;
    case 'il': soft(() => { c.beginPath(); c.moveTo(-11, -5); c.lineTo(8, -5); c.lineTo(11, -1); c.lineTo(3, 1); c.lineTo(3, 6); c.lineTo(8, 10); c.lineTo(-8, 10); c.lineTo(-3, 6); c.lineTo(-3, 1); c.lineTo(-11, -1); c.closePath() }); break;
    case 'gold': case 'shop': soft(() => { c.beginPath(); c.arc(0, 0, 10, 0, TAU) }); c.lineWidth = 1.6; c.strokeRect(-3.2, -3.2, 6.4, 6.4); break;
    case 'xp': soft(() => { c.beginPath(); c.moveTo(0, -11); c.lineTo(10, 1); c.lineTo(4, 1); c.lineTo(4, 10); c.lineTo(-4, 10); c.lineTo(-4, 1); c.lineTo(-10, 1); c.closePath() }); break;
    case 'day': c.beginPath(); c.arc(0, 0, 5, 0, TAU); c.fill(); for (let i = 0; i < 8; i++) { const a = i * PI / 4; L(Math.cos(a) * 8, Math.sin(a) * 8, Math.cos(a) * 11.5, Math.sin(a) * 11.5) } break;
    case 'char': c.beginPath(); c.arc(0, -6, 4.6, 0, TAU); c.fill(); soft(() => { c.beginPath(); c.moveTo(-9, 11); c.quadraticCurveTo(-9, 0, 0, 0); c.quadraticCurveTo(9, 0, 9, 11); c.closePath() }); break;
    case 'bag': soft(() => { c.beginPath(); c.moveTo(-9, -3); c.lineTo(9, -3); c.lineTo(10, 10); c.lineTo(-10, 10); c.closePath() }); c.beginPath(); c.arc(0, -3, 5.5, PI, TAU); c.stroke(); L(-3, 3, 3, 3); break;
    case 'skill': soft(() => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? 5 : 11.5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r) } c.closePath() }); break;
    case 'tal': L(0, 11, 0, 0); L(0, 0, -8, -6); L(0, 0, 8, -6); for (const [px, py] of [[0, 11], [-8, -7], [8, -7], [0, -1]]) { c.beginPath(); c.arc(px, py, 2.8, 0, TAU); c.fill() } break;
    case 'quest': soft(() => { c.beginPath(); c.moveTo(-7, -11); c.lineTo(7, -11); c.lineTo(7, 9); c.quadraticCurveTo(4, 12, 0, 9); c.quadraticCurveTo(-4, 6, -7, 9); c.closePath() }); c.lineWidth = 1.5; L(-3.5, -5, 3.5, -5); L(-3.5, -1, 3.5, -1); L(-3.5, 3, 1, 3); break;
    case 'set': c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 6, 0, TAU); c.stroke(); c.lineWidth = 2.6; for (let i = 0; i < 8; i++) { const a = i * PI / 4; L(Math.cos(a) * 8.5, Math.sin(a) * 8.5, Math.cos(a) * 11.5, Math.sin(a) * 11.5) } break;
    case 'gate': soft(() => { c.beginPath(); c.moveTo(-9, 11); c.lineTo(-9, -3); c.quadraticCurveTo(0, -14, 9, -3); c.lineTo(9, 11); c.closePath() }); c.lineWidth = 1.5; L(0, -8, 0, 11); L(-4.5, -6, -4.5, 11); L(4.5, -6, 4.5, 11); break;
    case 'dg': soft(() => { c.beginPath(); c.moveTo(-10, 11); c.lineTo(-8, -6); c.lineTo(-3, -11); c.lineTo(4, -11); c.lineTo(9, -5); c.lineTo(10, 11); c.closePath() }); c.beginPath(); c.moveTo(-3.5, 11); c.lineTo(-3.5, 1); c.quadraticCurveTo(0, -4, 3.5, 1); c.lineTo(3.5, 11); c.closePath(); c.fill(); break;
    case 'joy': c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.stroke(); c.beginPath(); c.arc(3, -3, 5, 0, TAU); c.fill(); break;
    case 'btn': c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.stroke(); L(-5, 5, 5, -5); L(2, -5, 5, -5, 5, -2); break;
    case 'cast': c.strokeRect(-11, -4, 22, 8); c.fillRect(-11, -4, 13, 8); break;
    case 'mark': c.lineWidth = 3.4; L(0, -11, 0, 3); c.beginPath(); c.arc(0, 9, 2.2, 0, TAU); c.fill(); break;
    case 'zone': c.globalAlpha *= .35; c.beginPath(); c.ellipse(0, 2, 11, 7, 0, 0, TAU); c.fill(); c.globalAlpha /= .35; c.beginPath(); c.ellipse(0, 2, 11, 7, 0, 0, TAU); c.stroke(); L(0, -11, 0, -3); L(-3, -6, 0, -3, 3, -6); break;
    case 'five': for (const [px, py, r] of [[0, -5, 4], [-8, 1, 3.2], [8, 1, 3.2]]) { c.beginPath(); c.arc(px, py, r, 0, TAU); c.fill() } c.beginPath(); c.moveTo(-6, 11); c.quadraticCurveTo(-6, 2, 0, 2); c.quadraticCurveTo(6, 2, 6, 11); c.closePath(); c.fill(); break;
    case 'dice': c.strokeRect(-9, -9, 18, 18); for (const [px, py] of [[-4, -4], [4, 4], [0, 0], [4, -4], [-4, 4]]) { c.beginPath(); c.arc(px, py, 1.7, 0, TAU); c.fill() } break;
    case 'skull': soft(() => { c.beginPath(); c.arc(0, -2, 9, PI * .85, PI * 2.15); c.lineTo(5, 10); c.lineTo(-5, 10); c.closePath() }); c.beginPath(); c.arc(-3.5, -2, 2.2, 0, TAU); c.arc(3.5, -2, 2.2, 0, TAU); c.fill(); break;
    case 'time': soft(() => { c.beginPath(); c.moveTo(-7, -11); c.lineTo(7, -11); c.lineTo(0, 0); c.lineTo(7, 11); c.lineTo(-7, 11); c.lineTo(0, 0); c.closePath() }); break;
    case 'auto': c.beginPath(); c.arc(0, 0, 9, .5, PI * .9); c.stroke(); c.beginPath(); c.arc(0, 0, 9, PI + .5, PI * 1.9); c.stroke(); L(-8, 5, -9, 9, -4, 8); L(8, -5, 9, -9, 4, -8); break;
    case 'pot': drawIcon(c, 'potion', 0, 0, 1, col); break;
  }
  c.restore();
}
function paintIcons(root) {
  for (const cv of root.querySelectorAll('canvas[data-it]')) { const it = ITEM[cv.dataset.it]; if (it) { const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); drawItemIcon(c, it, cv.width / 2, cv.height / 2, cv.width / 28) } }
  for (const cv of root.querySelectorAll('canvas[data-sk]')) { const sk = SK[cv.dataset.sk], c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); drawIcon(c, sk.ic, cv.width / 2, cv.height / 2, cv.width / 28, cv.dataset.col || sk.col) }
  for (const cv of root.querySelectorAll('canvas[data-ic]')) { const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); drawIcon(c, cv.dataset.ic, cv.width / 2, cv.height / 2, cv.width / 28, cv.dataset.col || '#e8d8ac') }
  for (const cv of root.querySelectorAll('canvas[data-ui]')) { const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); drawUiIcon(c, cv.dataset.ui, cv.width / 2, cv.height / 2, cv.width / 30, cv.dataset.col) }
  for (const cv of root.querySelectorAll('canvas[data-mob]')) paintMob(cv, cv.dataset.mob);
  /* data-look="职业|种族|阵营" 后面可以再跟一段：|me 是玩家自己（按身上的装备画）；|b等级:名字 是电脑队友（按等级配的那一身，跟场上一个样） */
  for (const cv of root.querySelectorAll('canvas[data-look]')) { const [k, r, f, w] = cv.dataset.look.split('|'), L = w === 'me' && CH ? heroLook(CH) : w && w[0] === 'b' ? heroLook({ cls: k, race: r, fac: f, lv: parseInt(w.slice(1)) || 1, name: w.slice(w.indexOf(':') + 1) }) : mkLook(k, r, f); paintLook(cv, L, cv.dataset.bust === '1', undefined, cv.dataset.glow === '1') }
  /* data-wear="装备 id"：玩家换上这一件的样子（掉落牌上用） */
  for (const cv of root.querySelectorAll('canvas[data-wear]')) { const it = ITEM[cv.dataset.wear]; if (!it || !CH) continue; const eq = Object.assign({}, CH.eq); eq[it.slot] = it.id; const L = WEAR.look(CH.cls, CH.race, CH.fac, eq), B = L.B; if (it.slot === 'head') paintLook(cv, L, true); else { const g = cv.getContext('2d'), u = Math.min(cv.height * .9 / (B.leg + B.torso + B.hd * .76 + FIG.top(L)), cv.width / 44); g.clearRect(0, 0, cv.width, cv.height); FIG.draw(g, cv.width / 2 - 2 * u, cv.height * .96, L, { t: 1.2, s: u, dir: 1 }) } }
  for (const cv of root.querySelectorAll('canvas[data-city]')) paintCityThumb(cv, cv.dataset.city);
  for (const cv of root.querySelectorAll('canvas[data-spr]')) { const c = cv.getContext('2d'), sp = cv.dataset.spr === 'gate' ? spr('gate', () => bakeGate(1.6)) : PIC_SPR[cv.dataset.spr] ? spr('pic_' + cv.dataset.spr, PIC_SPR[cv.dataset.spr]) : spr('relic', () => bakeRelic(2)), k = Math.min(cv.width / sp.cv.width, cv.height / sp.cv.height) * .92; const g = c.createRadialGradient(cv.width / 2, cv.height * .6, 4, cv.width / 2, cv.height * .6, cv.height * .8); g.addColorStop(0, 'rgba(84,70,56,.85)'); g.addColorStop(1, 'rgba(20,18,16,0)'); c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height); c.drawImage(sp.cv, (cv.width - sp.cv.width * k) / 2, (cv.height - sp.cv.height * k) / 2, sp.cv.width * k, sp.cv.height * k) }
}
const cvs = (attr, w, h, cls) => '<canvas ' + attr + ' width="' + w * 2 + '" height="' + (h || w) * 2 + '" style="width:' + w + 'px;height:' + (h || w) + 'px"' + (cls ? ' class="' + cls + '"' : '') + '></canvas>';
const tile = (ui, label, val, cls) => '<div class="tile' + (cls ? ' ' + cls : '') + '">' + cvs('data-ui="' + ui + '"', 20) + '<span><small>' + label + '</small><b>' + val + '</b></span></div>';
const itName = id => '<span class="q' + ITEM[id].q + '">' + ITEM[id].n + '</span>';
function itStats(it) { const a = []; if (it.pow) a.push('强度 +' + it.pow); if (it.sta) a.push('耐力 +' + it.sta); if (it.arm) a.push('护甲 +' + it.arm + '%'); if (it.crit) a.push('暴击 +' + it.crit + '%'); return a.join('　') }
function itDesc(it) { return '<b class="q' + it.q + '" style="font:700 14px var(--serif);letter-spacing:1px">' + it.n + '</b>　' + QN[it.q] + ' · ' + SLOT_N[it.slot] + (it.at ? ' · ' + AT_N[it.at] : it.wt ? ' · ' + WT_N[it.wt] : '') + ' · 装等 ' + it.il + '<br>' + itStats(it) + (it.d ? '<br><span class="dim">' + it.d + '</span>' : '') }
const itTile = (id, sm) => '<span class="rw q' + ITEM[id].q + '">' + cvs('data-it="' + id + '"', sm ? 20 : 26) + ITEM[id].n + '</span>';
/* —— 选角色 —— */
function buildTitle() {
  const box = $('#slots'); box.innerHTML = ''; if (SEL >= SAVE.chars.length) SEL = Math.max(0, SAVE.chars.length - 1); DEL_ARM = 0;
  for (let i = 0; i < CHAR_MAX; i++) {
    const ch = SAVE.chars[i], d = document.createElement('button');
    if (ch) { d.className = 'card' + (i === SEL ? ' sel' : ''); d.innerHTML = '<canvas class="pt" width="260" height="380"></canvas><div class="cn">' + esc(ch.name) + '</div><div class="cs">' + ch.lv + ' 级 ' + RACE[ch.race].n + clsN(ch.cls, ch.fac) + '<br><span style="color:' + FAC[ch.fac].col2 + '">' + FAC[ch.fac].n + '</span>' + (ch.test ? ' · 试玩' : '') + '</div>'; d.onclick = () => { sndInit(); sfx('click'); SEL = i; buildTitle() } }
    else { d.className = 'card empty'; d.innerHTML = '<i>+</i>新建角色'; d.onclick = () => { sndInit(); sfx('click'); openCreate() } }
    box.appendChild(d); if (ch) paintPortrait(d.querySelector('.pt'), heroLook(ch));
  }
  const ch = SAVE.chars[SEL]; $('#tgo').disabled = !ch; $('#tdel').style.display = ch ? '' : 'none'; $('#tdel').textContent = '删掉这个角色';
  $('#tnote').innerHTML = ch ? '存档在这台设备的浏览器里。最多 ' + CHAR_MAX + ' 个角色。' : '先建一个角色。想直接试高等级，建角色时点「试玩」后面的等级牌子。';
}
const NAMES = ['阿烈', '苍石', '白鸦', '铁眉', '青禾', '北辰', '霜刃', '乌云', '赤焰', '寒川', '灰羽', '石心', '长风', '夜雨', '星野', '荒牙', '木槿', '断河', '云起', '孤山'];
function openCreate() { NEW.fac = NEW.fac || 'seal'; $('#cname').value = NAMES[Math.floor(Math.random() * NAMES.length)]; NEW.tlv = 0; buildCreate(); uiShow('create') }
/* 建角色右边那张：现在的样子站前面，后面站着以后穿上精良装、高阶装的样子 */
function paintCreate(cv) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, u = H * .8 / 86; c.clearRect(0, 0, W, H);
  const g = c.createRadialGradient(W / 2, H * .5, 10, W / 2, H * .5, H * .7); g.addColorStop(0, 'rgba(78,70,58,.9)'); g.addColorStop(1, 'rgba(20,18,16,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  /* 前面：新角色穿的那身白装；后面两个小的：十级、二十级打完副本能穿成什么样 */
  for (const [t, x, y, k] of [[1, .8, .43, .5], [2, .8, .9, .5], [0, .34, .93, 1]]) FIG.draw(c, W * x, H * y, WEAR.look(NEW.cls, NEW.race, NEW.fac, t === 0 ? (NEW.tlv ? testEq(NEW.cls, NEW.tlv) : WEAR.setEq(NEW.cls, 0)) : t === 1 ? WEAR.setEq(NEW.cls, 2, 14) : WEAR.setEq(NEW.cls, 2, 24)), { t: 1.2, s: u * k, dir: 1 });
  c.textAlign = 'center'; c.font = '600 ' + Math.round(H * .04) + 'px ' + FONT; c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.7)'; for (const [s2, y, col] of [['十级', .49, 'rgba(232,216,172,.95)'], ['二十级', .965, '#ffd766']]) { c.strokeText(s2, W * .8, H * y); c.fillStyle = col; c.fillText(s2, W * .8, H * y) }
}
function buildCreate() {
  const F = FAC[NEW.fac]; if (F.races.indexOf(NEW.race) < 0) NEW.race = F.races[0];
  $('#cfac').innerHTML = Object.keys(FAC).map(k => '<button class="opt fc' + (k === NEW.fac ? ' on' : '') + '" data-k="' + k + '">' + cvs('data-city="' + k + '"', 150, 54) + '<b style="color:' + FAC[k].col2 + '">' + FAC[k].n + '<small>' + FAC[k].city + '</small></b><span>' + FAC[k].d + '</span></button>').join('');
  $('#crace').innerHTML = F.races.map(k => '<button class="opt pc' + (k === NEW.race ? ' on' : '') + '" data-k="' + k + '">' + cvs('data-look="plain|' + k + '|' + NEW.fac + '"', 64, 62) + '<b>' + RACE[k].n + '</b><i class="trait">' + RACE[k].trait + '</i></button>').join('');
  $('#ccls').innerHTML = CLS_LIST.map(k => '<button class="opt pc' + (k === NEW.cls ? ' on' : '') + '" data-k="' + k + '">' + cvs('data-look="' + k + '|' + NEW.race + '|' + NEW.fac + '"', 50, 62) + '<b>' + clsN(k, NEW.fac) + '</b><i class="role r-' + CLS[k].role + '">' + CLS[k].roleN + '</i></button>').join('');
  for (const [id, key] of [['#cfac', 'fac'], ['#crace', 'race'], ['#ccls', 'cls']]) for (const b of $$(id + ' .opt')) b.onclick = () => { sfx('click'); NEW[key] = b.dataset.k; buildCreate() };
  buildTestLv();      /* 试玩牌子（75_zone3.js） */
  const C = CLS[NEW.cls]; paintCreate($('#cport'));
  $('#cinfo').innerHTML = '<div class="cnm"><b>' + RACE[NEW.race].n + clsN(NEW.cls, NEW.fac) + '</b><span>' + AT_N[C.at] + ' · ' + C.roleN + '</span></div><div class="ctr"><b>' + RACE[NEW.race].trait + '</b>' + RACE[NEW.race].td + '</div><div class="csk">' + C.sk.map(id => '<span>' + cvs('data-sk="' + id + '"', 26) + '<i>' + SK[id].n + '</i></span>').join('') + '</div><p>' + C.intro + '</p>';
  paintIcons($('#s-create'));
}
/* —— 主城 —— */
function hasDot() { return CH && (talLeft(CH) > 0 || CH.bag.some(id => isUp(CH, id))) }
function dgOpen() { return CH && (CH.qd.q11 || CH.test) && CH.lv >= 8 }
const TABS = [['char', '角色'], ['bag', '背包'], ['skill', '技能'], ['tal', '天赋'], ['quest', '任务'], ['set', '设置']];
function tabDot(k) { return k === 'tal' ? talLeft(CH) > 0 : k === 'bag' ? CH.bag.some(id => isUp(CH, id)) : false }
function buildCity() {
  const F = FAC[CH.fac], S = CITY_SPOT[CH.fac], cap = CH.lv >= LV_CAP;
  $('#ctop').innerHTML = '<b>' + esc(CH.name) + '</b><span>' + CH.lv + ' 级 ' + RACE[CH.race].n + clsN(CH.cls, CH.fac) + '</span>' + (cap ? '<span class="dim">已满级（这一版到 ' + LV_CAP + ' 级）</span>' : '<span class="xp"><i style="width:' + (CH.xp / xpNeed(CH.lv) * 100).toFixed(1) + '%"></i></span><span class="dim">' + num(CH.xp) + ' / ' + num(xpNeed(CH.lv)) + '</span>') + '<span class="rw gold">' + cvs('data-ui="gold"', 16) + num(CH.gold) + '</span><span id="cname2" style="color:' + F.col2 + '">' + F.n + ' · ' + F.city + '</span>';
  const pos = (id, p) => { const e = $(id); e.style.left = (p[0] * 100) + '%'; e.style.top = (p[1] * 100) + '%' };
  pos('#sp-gate', S.gate); pos('#sp-dg', S.dg); pos('#sp-shop', S.shop);
  $('#sp-gate').innerHTML = cvs('data-ui="gate"', 26) + '<span>出城<small>' + gateLabel(CH) + '</small></span>';
  const open = dgOpen(); $('#sp-dg').className = 'spot' + (open ? '' : ' lock'); $('#sp-dg').innerHTML = cvs('data-ui="dg"' + (open ? '' : ' data-col="#8a8272"'), 26) + '<span>副本<small>' + (open ? '五人 · ' + DG_LIST.filter(id => !dgWhy(id)).map(id => DUNGEON[id].n).join(' / ') : CH.qd.q11 ? '8 级以后能进' : '还没找到入口') + '</small></span>';      // 点开是选副本的牌（openDgPick）
  $('#sp-shop').innerHTML = cvs('data-ui="shop"', 26) + '<span>商人<small>药水 · 卖东西</small></span>';
  $('#cbar').innerHTML = TABS.map(([k, n]) => '<button class="btn cb' + (tabDot(k) ? ' dot' : '') + '" data-k="' + k + '">' + cvs('data-ui="' + k + '"', 22) + n + '</button>').join('');
  for (const b of $$('#cbar .btn')) b.onclick = () => { sfx('click'); openMenu(b.dataset.k) };
  arenaSpot();      // 竞技场的热点（65_arena.js）
  socialCity();      /* 聊天、公会两个键，最新消息那一条（66_social.js） */
  paintIcons($('#s-city'));
}
/* —— 面板：角色、背包、技能、天赋、任务、设置 —— */
function openMenu(tab) { if (tab) MENU_TAB = tab; ITEM_SEL = null; if (G) { PAUSED = true; JOY.on = false; G.input.mx = G.input.my = 0; G.input.hold.fill(0) } buildMenu(); uiShow('menu') }
function closeMenu() { saveGame(); if (G) { syncHero(); PAUSED = false; ACC = 0; uiShow('') } else { buildCity(); uiShow('city') } }
const TAL_IC = { arm: 'st_arm', crit: 'st_crit', thr: 'st_thr', spd: 'st_spd', regen: 'st_regen', rage: 'st_rage', pet: 'paw', exec: 'slash', lifecrit: 'mend', bigground: 'ground', wardheal: 'ward', hotstreak: 'flame', boomtrap: 'trap', venom: 'poison' };
const talIc = t => t.stat === 'pet' ? 'paw' : t.ic || (t.learn ? SK[t.learn].ic : t.sk && SK[t.sk] ? SK[t.sk].ic : TAL_IC[t.stat || t.flag] || 'gem'), talCol = t => t.learn ? SK[t.learn].col : t.sk && SK[t.sk] ? SK[t.sk].col : '#e8d8ac';      // 技能名写错的天赋不至于把整页弄崩
function qPic(Q, w, h) { const o = Q.obj, n = NPC[CH.fac].find(x => x.id === Q.npc); return o.k === 'relic' ? cvs('data-spr="' + (o.spr || 'relic') + '"', w, h) : o.k === 'reach' ? cvs('data-spr="' + (o.spr || 'gate') + '"', w, h) : o.k === 'talk' ? cvs('data-look="' + n.look + '|' + n.race + '|' + CH.fac + '" data-bust="1" data-glow="1"', w, h) : cvs('data-mob="' + (o.mob || o.mobs[0]) + '"', w, h) }
function qObj(Q) { const o = Q.obj, nm = id => MOB[id].n.split(' · ').pop(); return o.k === 'kill' ? '杀 ' + o.n + ' 只' + o.mobs.map(nm).join('、') : o.k === 'collect' ? '收集 ' + o.n + ' ' + (o.u || '张') + o.item : o.k === 'relic' ? '捡 ' + o.n + ' ' + (o.u || '件') + o.item : o.k === 'elite' ? '打倒精英「' + nm(o.mob) + '」' : o.k === 'reach' ? o.txt || '找到遗迹的入口' : o.k === 'boss' ? '进副本打倒「' + nm(o.mob) + '」' : '去报个到' }
function rewardHtml(Q) { const r = Q.rew, it = qRewardItem(CH, Q); return '<div class="rws">' + (r.xp ? '<span class="rw">' + cvs('data-ui="xp"', 18) + num(r.xp) + '</span>' : '') + (r.gold ? '<span class="rw gold">' + cvs('data-ui="gold"', 18) + r.gold + '</span>' : '') + (r.pot ? '<span class="rw">' + cvs('data-ui="pot"', 18) + '×' + r.pot + '</span>' : '') + (it ? itTile(it, 1) : '') + '</div>' }
function buildMenu() {
  $('#mtabs').innerHTML = TABS.map(([k, n]) => '<button class="tab' + (k === MENU_TAB ? ' on' : '') + (tabDot(k) ? ' dot' : '') + '" data-k="' + k + '">' + cvs('data-ui="' + k + '"' + (k === MENU_TAB ? ' data-col="#f0e4c4"' : ' data-col="#8a8272"'), 18) + n + '</button>').join('');
  for (const b of $$('#mtabs .tab')) b.onclick = () => { sfx('click'); MENU_TAB = b.dataset.k; ITEM_SEL = null; buildMenu() };
  const B = $('#mbody'), C = CLS[CH.cls], st = charStats(CH), up = CH.bag.some(id => isUp(CH, id)); let h = '';
  if (MENU_TAB === 'char') {
    const cap = CH.lv >= LV_CAP, thin = CH.day.k === dayKey(Date.now()) ? CH.day.xp : 0, eq = s => { const id = CH.eq[s], it = ITEM[id]; return '<button class="eq' + (ITEM_SEL === 'e:' + s ? ' on' : '') + (it ? '' : ' e') + '" data-s="' + s + '"' + (it ? ' style="border-color:' + QCOL[it.q] + '88"' : '') + '>' + (it ? cvs('data-it="' + id + '"', 34) + '<span class="q' + it.q + '">' + it.n + '</span>' : '<i>' + SLOT_N[s] + '</i>') + '</button>' };
    h = '<div class="doll"><div class="eqc">' + ['head', 'chest', 'hands', 'legs'].map(eq).join('') + '</div><div class="stage"><canvas id="mport" width="320" height="480"></canvas><div class="plate"><b>' + esc(CH.name) + '</b><span>' + CH.lv + ' 级 ' + RACE[CH.race].n + clsN(CH.cls, CH.fac) + '</span></div></div><div class="eqc">' + ['weapon', 'feet', 'ring', 'trinket'].map(eq).join('') + '</div>' +
      '<div class="tiles">' + tile('hp', '生命', num(st.hpMax)) + tile('pow', '强度', st.power + '%') + tile('arm', '护甲', Math.round(st.armor * 100) + '%') + tile('crit', '暴击', (st.crit * 100).toFixed(1) + '%') + tile('il', '装等', st.il) + tile('gold', '金币', num(CH.gold)) + tile('xp', '经验', cap ? '满级' : Math.floor(CH.xp / xpNeed(CH.lv) * 100) + '%') + tile('day', '今日打怪经验', Math.floor(Math.min(1, thin / dayXp(CH.lv)) * 100) + '%', thin >= dayXp(CH.lv) ? 'bad' : '') + '</div></div>' +
      '<div id="idet"><div class="tx">' + (ITEM_SEL && ITEM_SEL[0] === 'e' && ITEM[CH.eq[ITEM_SEL.slice(2)]] ? itDesc(ITEM[CH.eq[ITEM_SEL.slice(2)]]) : '<span class="dim">点一件装备看属性。强度管伤害和治疗，护甲只减物理伤害。打怪每天有 ' + num(dayXp(CH.lv)) + ' 点足额经验，超过只给一成；任务经验不限。</span>') + '</div></div>';
  } else if (MENU_TAB === 'bag') {
    const sel = ITEM_SEL && ITEM_SEL[0] === 'b' ? +ITEM_SEL.slice(2) : -1, id = CH.bag[sel], it = ITEM[id], junk = CH.bag.filter(x => !isUp(CH, x)), jg = junk.reduce((a, x) => a + ITEM[x].price, 0);
    h = '<div class="bagtop"><span class="rw gold">' + cvs('data-ui="gold"', 18) + num(CH.gold) + '</span><span class="rw">' + cvs('data-ui="pot"', 18) + '×' + CH.pot + '</span><span class="dim">' + CH.bag.length + ' / ' + BAG_MAX + '</span><span style="flex:1"></span><button class="btn sm" id="bbest"' + (up ? '' : ' disabled') + '>换上更好的</button><button class="btn sm" id="bjunk"' + (junk.length ? '' : ' disabled') + '>卖掉用不上的' + (junk.length ? '（+' + jg + '）' : '') + '</button></div><div class="bag">';
    for (let i = 0; i < BAG_MAX; i++) { const x = CH.bag[i]; h += x ? '<button class="it' + (i === sel ? ' on' : '') + '" data-i="' + i + '" style="border-color:' + (i === sel ? '' : QCOL[ITEM[x].q] + '66') + '"><canvas width="92" height="92" data-it="' + x + '"></canvas>' + (isUp(CH, x) ? '<u>↑</u>' : '') + '<em>' + ITEM[x].il + '</em></button>' : '<div class="it e"></div>' }
    let cmp = ''; if (it) { const cur = ITEM[CH.eq[it.slot]]; cmp = !canUse(CH.cls, it) ? '<span class="bad">你的职业用不了</span>' : cur ? '身上是 ' + itName(CH.eq[it.slot]) + '（' + itStats(cur) + '）' + (isUp(CH, id) ? ' <span class="ok">↑ 这件更好</span>' : '') : '<span class="ok">这个部位还空着</span>' }
    h += '</div><div id="idet"><div class="tx">' + (it ? itDesc(it) + '<br>' + cmp : '<span class="dim">点一件看属性。带 ↑ 的比身上的好。野外的怪掉绿装，蓝装要打精英和副本。</span>') + '</div>' + (it ? (canUse(CH.cls, it) ? '<button class="btn" id="beq">装备</button>' : '') + '<button class="btn" id="bsell">卖 ' + it.price + ' 金币</button>' : '') + '</div>';
  } else if (MENU_TAB === 'skill') {
    const spare = knownSkills(CH).filter(x => CH.bar.indexOf(x) < 0), BAR = CH.bar.concat(spare, CLS[CH.cls].buff ? [CLS[CH.cls].buff] : []), nb = CH.bar.length, id = BAR[SK_SEL] || BAR[0], sk = SK[id], ok = sk.lv <= CH.lv, ct = skv(st, id, 'cast'), cd = skv(st, id, 'cd'), co = skv(st, id, 'cost'), isSpare = spare.indexOf(id) >= 0;
    h = '<div class="skbar">' + BAR.map((x, i) => { const s = SK[x], on = s.lv <= CH.lv, sp = i >= nb && !s.buff; return '<button class="skb' + (i === SK_SEL ? ' on' : '') + (on ? '' : ' lock') + (sp ? ' spare' : '') + '" data-i="' + i + '">' + cvs('data-sk="' + x + '"' + (on ? '' : ' data-col="#6a645a"'), 40) + '<b>' + s.n + '</b><i>' + (s.buff ? (on ? '增益' : s.lv + ' 级学') : sp ? '没带上' : s.tal ? '天赋' : on ? '已学会' : s.lv + ' 级学') + '</i></button>' }).join('') + '</div>' +
      '<div class="skd">' + cvs('data-sk="' + id + '"', 64) + '<div><h4>' + sk.n + (ok ? '' : '<em>' + sk.lv + ' 级学会</em>') + '</h4><div class="rws">' + '<span class="rw">' + cvs('data-ui="cast"', 18) + (ct ? '读条 ' + +ct.toFixed(1) + ' 秒' : '瞬发') + '</span>' + (cd ? '<span class="rw">' + cvs('data-ui="time"', 18) + '冷却 ' + +cd.toFixed(1) + ' 秒</span>' : '') + (co ? '<span class="rw">' + cvs('data-ui="pot" data-col="' + C.res.col + '"', 18) + co + ' ' + C.res.n + '</span>' : '') + (sk.intr ? '<span class="rw gold">' + cvs('data-ic="counter" data-col="#ffd766"', 18) + '能打断</span>' : '') + '</div><p>' + sk.d + '</p>' +
      (isSpare ? '<div class="swp"><span>换上去，顶掉：</span>' + CH.bar.map((x, i) => '<button class="btn sm" data-swap="' + i + '">' + SK[x].n + '</button>').join('') + '</div>' : spare.length && SK_SEL < nb ? '<p class="dim">技能键只有六个。点上面写着「没带上」的技能，可以把它换上来。</p>' : '') + '</div></div>';
  } else if (MENU_TAB === 'tal') {
    const left = talLeft(CH), spent = talSpent(CH), T = TAL[TAL_SEL] && TAL[TAL_SEL].cls === CH.cls ? TAL[TAL_SEL] : null;
    const node = t => { const n = CH.tal[t.id] || 0; return '<button class="tn' + (talCan(CH, t.id) ? ' can' : '') + (n ? ' has' : '') + (n >= t.max ? ' max' : '') + (T === t ? ' on' : '') + '" data-id="' + t.id + '"><span class="ring">' + cvs('data-ic="' + talIc(t) + '" data-col="' + (n || talCan(CH, t.id) ? talCol(t) : '#6a645a') + '"', 44) + '<i>' + n + '/' + t.max + '</i></span><b>' + t.n + '</b></button>' };
    h = '<div class="bagtop"><span>' + (CH.lv < 2 ? '<span class="dim">2 级开始，每升一级给一点天赋</span>' : '<span class="rw gold">' + cvs('data-ui="tal" data-col="#e8c860"', 18) + '能用的点：<b style="font:700 15px var(--num)">' + left + '</b></span>') + (TREE[CH.cls].some(t => t.role) ? '<span class="rw" style="margin-left:14px">进副本的位置：<b class="role r-' + roleOfChar(CH) + '" style="font-style:normal;font-size:11px;padding:1px 6px">' + ROLE_N[roleOfChar(CH)] + '</b><span class="dim" style="margin-left:6px">哪一系点得多就按哪一系</span></span>' : '') + '</span><span style="flex:1"></span><button class="btn sm" id="treset"' + (spent && CH.gold >= respecCost(CH) ? '' : ' disabled') + '>全部重置（' + respecCost(CH) + ' 金币）</button></div><div class="trees">' +
      TREE[CH.cls].map((tr, ti) => '<div class="tree"><h4>' + tr.n + '<small>' + tr.d + '</small><em>' + talSpent(CH, ti) + '</em></h4><div class="trow">' + tr.t.filter(t => !t.row).map(node).join('') + '</div><div class="tlink' + (talSpent(CH, ti) >= 3 ? ' on' : '') + '"></div><div class="trow">' + tr.t.filter(t => t.row).map(node).join('') + '</div></div>').join('') + '</div>' +
      '<div id="idet"><div class="tx">' + (T ? '<b style="font:700 14px var(--serif);letter-spacing:1px;color:#f0e4c4">' + T.n + '</b>　' + (CH.tal[T.id] || 0) + ' / ' + T.max + (T.row ? '　<span class="dim">这一系先投 ' + talNeed(T) + ' 点才能点</span>' : '') + '<br>' + T.d + (T.max > 1 ? '（每点）' : '') : '<span class="dim">点一个天赋看它是干什么的，再点「加一点」。每系下面一排：左边那个要这一系先投 3 点，是这一系的打法；右边那个要 5 点，是一个新技能。</span>') + '</div>' + (T ? '<button class="big" id="tadd"' + (talCan(CH, T.id) ? '' : ' disabled') + '>加一点</button>' : '') + '</div>';
  } else if (MENU_TAB === 'quest') {
    const act = Object.keys(CH.q).map(id => QBY[id]), av = QUEST.filter(Q => qState(CH, Q) === 'avail'), dn = Object.keys(CH.qd).length, all = act.concat(av), S = QBY[Q_SEL] && all.indexOf(QBY[Q_SEL]) >= 0 ? QBY[Q_SEL] : all[0];
    h = '<div class="qcs scroll">' + (all.length ? all.map(Q => { const s = CH.q[Q.id], nd = qNeed(Q), done = s && s.n >= nd; return '<button class="qc' + (Q === S ? ' on' : '') + (s ? '' : ' av') + '" data-id="' + Q.id + '">' + qPic(Q, 132, 78) + '<b>' + Q.n + '</b><span>' + qObj(Q) + '</span>' + (s ? '<div class="pb' + (done ? ' ok' : '') + '"><i style="width:' + (s.n / nd * 100) + '%"></i><u>' + (done ? '回去交' : nd > 1 ? s.n + ' / ' + nd : '进行中') + '</u></div>' : '<div class="pb new"><u>去营地接</u></div>') + '</button>' }).join('') : '<div class="dim" style="margin:auto">手上没有任务' + (dn >= QUEST.length ? '，这一版的任务做完了' : '。出城就是营地，头上有「！」的人有任务') + '</div>') + '</div>' +
      '<div id="idet"><div class="tx">' + (S ? '<b style="font:700 14px var(--serif);letter-spacing:1px;color:#f0e4c4">' + S.n + '</b>　<span class="dim">' + NPC[CH.fac].find(n => n.id === S.npc).n + '</span><br>' + (CH.fac === 'seal' ? S.s : S.t) + rewardHtml(S) : '<span class="dim">已完成 ' + dn + ' / ' + QUEST.length + ' 个任务</span>') + '</div></div>';
  } else {
    h = '<div class="set"><div class="ln"><button class="btn" id="ssnd">声音：' + (SND_ON ? '开' : '关') + '</button><button class="btn" id="slow">画质：' + (FX.low ? '省电' : '正常') + '</button><button class="btn" id="stut">操作说明</button></div><div class="ln">' +
      (G ? '<button class="btn" id="sback">' + (G.kind === 'dungeon' ? '离开副本，回主城' : '回主城') + '</button>' : '<button class="btn" id="sswitch">换角色</button>') + '</div>' +
      '<div class="dim" style="line-height:1.6">存档在这台设备的浏览器里，自动存。清浏览器数据会丢档。<br>右下角的「自动」是自动战斗的开关：开着的时候电脑替你出手，动摇杆随时接手。<br>离线的时候角色会自己挂机：每小时顶 ' + IDLE_PER_H + ' 只同级怪的经验和金币，偶尔捡到绿装，最多攒 ' + IDLE_MAX_H + ' 小时。</div></div>';
  }
  B.innerHTML = h; paintIcons($('#s-menu')); const P0 = $('#mport'); if (P0) paintLook(P0, heroLook(CH), false);
  for (const b of B.querySelectorAll('.eq')) b.onclick = () => { sfx('click'); ITEM_SEL = 'e:' + b.dataset.s; buildMenu() };
  for (const b of B.querySelectorAll('.it[data-i]')) b.onclick = () => { sfx('click'); ITEM_SEL = 'b:' + b.dataset.i; buildMenu() };
  for (const b of B.querySelectorAll('.skb')) b.onclick = () => { sfx('click'); SK_SEL = +b.dataset.i; buildMenu() };
  for (const b of B.querySelectorAll('[data-swap]')) b.onclick = () => { const sp = knownSkills(CH).filter(x => CH.bar.indexOf(x) < 0), id = CH.bar.concat(sp)[SK_SEL]; if (!id) return; barSwap(CH, +b.dataset.swap, id); SK_SEL = +b.dataset.swap; sfx('quest', .6); saveGame(); if (G) syncHero(); buildMenu() };
  for (const b of B.querySelectorAll('.tn')) b.onclick = () => { sfx('click'); TAL_SEL = b.dataset.id; buildMenu() };
  for (const b of B.querySelectorAll('.qc')) b.onclick = () => { sfx('click'); Q_SEL = b.dataset.id; buildMenu() };
  const on = (id, f) => { const e = $(id); if (e) e.onclick = f };
  on('#bbest', () => { equipBest(CH); sfx('loot'); ITEM_SEL = null; buildMenu() }); on('#bjunk', () => { sellJunk(CH); sfx('coin'); ITEM_SEL = null; buildMenu() });
  on('#beq', () => { equip(CH, +ITEM_SEL.slice(2)); sfx('loot'); ITEM_SEL = null; buildMenu() }); on('#bsell', () => { sellAt(CH, +ITEM_SEL.slice(2)); sfx('coin'); ITEM_SEL = null; buildMenu() });
  on('#tadd', () => { if (talAdd(CH, TAL_SEL)) { sfx('quest'); saveGame(); if (G) syncHero(); buildMenu() } else sfx('fail', .6) });
  on('#treset', () => { if (talReset(CH)) { sfx('coin'); saveGame(); if (G) syncHero(); buildMenu() } });
  on('#ssnd', () => { SND_ON = !SND_ON; SAVE.set.snd = SND_ON ? 1 : 0; sfx('click'); buildMenu() }); on('#slow', () => { FX.low = !FX.low; SAVE.set.low = FX.low ? 1 : 0; resize(); buildMenu() });
  on('#stut', () => showTut(G && G.kind === 'dungeon' ? 'dg' : 'field', () => { buildMenu(); uiShow('menu') }));
  on('#sback', () => { if (G.kind === 'field' && G.calm < 4 && G.player.alive) { $('#sback').textContent = '还在打，脱战了再回'; sfx('fail'); return } sfx('click'); enterCity() }); on('#sswitch', () => { sfx('click'); saveGame(); toTitle() });
}
/* —— 通用弹窗 —— */
function popup(title, html, btns, cls) {
  $('#ptitle').textContent = title; $('#ptitle').className = cls || ''; $('#ptitle').style.display = title ? '' : 'none'; $('#pbody').innerHTML = html; paintIcons($('#pbody'));
  const B = $('#pbtns'); B.innerHTML = ''; for (const b of btns) { const e = document.createElement('button'); e.className = b.big ? 'big' : 'btn'; e.textContent = b.t; e.onclick = () => { sfx('click'); b.fn() }; B.appendChild(e) }
  uiShow('pop');
}
function showTut(kind, done) {
  // 一格一张图，下面只留一句话；点哪格，底下才出那一格的细说明
  const C = CLS[CH.cls], rows = kind === 'dg' ? [
    ['five', '五人', '四个电脑队友', '你加四个电脑队友：一个坦克、一个治疗、三个输出。你的位置按你的职业来。'],
    ['zone', '红圈', '圈满前走出去', '地上的红色范围到点就炸，圈满之前走出去。首领各有各的招：金圈要大家站进去，被盯上要跑，被瞄着躲柱子，水晶要踩——出招时屏幕中间有大字告诉你。'],
    C.role === 'tank' ? ['arm', '坦克', '你先开怪', '你先开怪。首领面前是扇形横扫，把它的脸转开别对着队友；小怪出来用群体技能和嘲讽拉住。'] : C.role === 'heal' ? ['hp', '治疗', '盯左上血条', '盯着左上的血条。点一下血条能指定加给谁，再点一下取消；不点就自动加给血最少的。'] : ['cast', '打断', '亮了就按', '怪读条时技能键会亮「打断！」，按你的打断技能。首领的大招一半归你断，一半归队友断。'],
    ['dice', '掷点', '点大的拿装备', '首领倒了会掉蓝装，用得上的人掷点，点数大的拿走。没掷到，下次你的点数 +10。'],
    ['skull', '团灭', '从这一关重来', '全倒了可以从这一关重来，不用从头打。'],
    ['auto', '自动', '电脑替你打', '右下角「自动」是开关。开着时电脑按你的职业替你打；动摇杆随时接手，松手它再接着打。'],
  ] : [
    ['joy', '左手', '拖动走路', '按住屏幕左半边拖动，就是走路；松手就停。'],
    ['btn', '右手', '按下就放', '右下角是技能键，按下就放，按住不放会接着放。点一下怪能选它当目标。'],
    ['cast', '读条', '站着别动', '要读条的技能得站着不动，一走就断。'],
    ['mark', '任务', '找头上有「！」的人', '营地里头上有「！」的人有任务，走过去点「对话」。右上的小地图上黄点是任务要去的地方。'],
    ['zone', '红线', '走出去', '怪要放大招时地上会出红色范围，走出去就打不着你。血少了点药水，脱战几秒会自己回血。'],
    ['auto', '自动', '电脑替你打', '右下角「自动」是自动战斗的开关。开着时电脑替你出手，只在你打开它的那一片打；动摇杆随时接手。近战按技能够不着时，人会自己跑过去打。3 级学会职业的全队增益，在「自动」上面那个小圆键。'],
  ];
  popup(kind === 'dg' ? '副本怎么打' : '怎么玩', '<div class="tgrid">' + rows.map((r, i) => '<button class="tg' + (i ? '' : ' on') + '" data-i="' + i + '">' + cvs('data-ui="' + r[0] + '"', 40) + '<b>' + r[1] + '</b><span>' + r[2] + '</span></button>').join('') + '</div><div class="tdesc" id="tdesc">' + rows[0][3] + '</div>', [{ t: '知道了', big: 1, fn: () => { try { localStorage.setItem('kh_tut_' + kind, '2') } catch (e) { } done() } }]);
  for (const b of $$('#pbody .tg')) b.onclick = () => { sfx('click'); for (const o of $$('#pbody .tg')) o.classList.toggle('on', o === b); $('#tdesc').textContent = rows[+b.dataset.i][3] };
}
/* —— 营地里的人：任务、买卖 —— */
function openNpc(n) { NPC_ON = n; PAUSED = true; JOY.on = false; G.input.mx = G.input.my = 0; G.input.hold.fill(0); buildNpc(''); uiShow('npc'); sfx('open') }
function closeNpc() { NPC_ON = null; saveGame(); if (G) { syncHero(); PAUSED = false; ACC = 0; uiShow('') } else { buildCity(); uiShow('city') } }
function buildNpc(msg) {
  const n = NPC_ON, vend = n.id === 'vendor', qs = vend ? [] : qAt(CH, n.id), seal = CH.fac === 'seal', D = NPC[CH.fac].find(x => x.id === (vend ? 'shop' : n.id));
  let h = '<div class="nport">' + cvs('data-look="' + D.look + '|' + D.race + '|' + CH.fac + '" data-bust="1" data-glow="1"', 118, 150) + '<b>' + n.n + '</b></div><div class="nqs">';
  if (msg) h += '<div class="nq ok">' + msg + '</div>';
  for (const { Q, st } of qs) {
    const s = CH.q[Q.id], nd = qNeed(Q);
    h += '<div class="nq">' + qPic(Q, 66, 66) + '<div><h4>' + Q.n + '<em' + (st === 'on' ? '' : ' class="y"') + '>' + (st === 'ready' ? '可以交了' : st === 'avail' ? '新任务' : nd > 1 ? s.n + ' / ' + nd : '进行中') + '</em><span>' + qObj(Q) + '</span></h4><p>' + (st === 'ready' ? '办妥了？好。' : seal ? Q.s : Q.t) + '</p><div class="act">' + rewardHtml(Q) +
      (st === 'ready' ? '<button class="big" data-turn="' + Q.id + '">交任务</button>' : st === 'avail' ? '<button class="big" data-acc="' + Q.id + '">接下</button>' : '') + '</div></div></div>';
  }
  if (n.id === 'shop' || D.shop || vend) {
    const junk = CH.bag.filter(x => !isUp(CH, x)), jg = junk.reduce((a, x) => a + ITEM[x].price, 0), room = POT_MAX - CH.pot;
    h += '<div class="nq">' + cvs('data-ui="pot"', 66) + '<div><h4>治疗药水<span>恢复三成半生命，45 秒能喝一瓶</span></h4><div class="rws"><span class="rw gold">' + cvs('data-ui="gold"', 18) + POT_PRICE + ' 一瓶</span><span class="rw">' + cvs('data-ui="pot"', 18) + '你有 ' + CH.pot + ' / ' + POT_MAX + '</span><span class="rw gold">' + cvs('data-ui="gold"', 18) + '你有 ' + num(CH.gold) + '</span></div><div class="act"><button class="btn" data-buy="1"' + (room >= 1 && CH.gold >= POT_PRICE ? '' : ' disabled') + '>买 1 瓶</button><button class="btn" data-buy="5"' + (room >= 5 && CH.gold >= POT_PRICE * 5 ? '' : ' disabled') + '>买 5 瓶</button><button class="btn" data-sell="1"' + (junk.length ? '' : ' disabled') + '>卖掉背包里用不上的' + (junk.length ? '（' + junk.length + ' 件，+' + jg + '）' : '') + '</button></div></div></div>';
  }
  if (!qs.length && n.id !== 'shop' && !D.shop && !vend) { const nx = QUEST.find(Q => Q.npc === n.id && !CH.qd[Q.id] && qState(CH, Q) === 'locked'); h += '<div class="nq dim">' + (nx && (!nx.pre || CH.qd[nx.pre]) ? '你还得再练练。' + nx.lv + ' 级再来找我。' : nx ? '先把手上的事办完。' : '这边没事了。往北看看吧。') + '</div>' }
  const B = $('#nbody'); B.innerHTML = h + '</div>'; paintIcons(B);
  for (const b of B.querySelectorAll('[data-acc]')) b.onclick = () => { const id = b.dataset.acc, Q = QBY[id]; qAccept(CH, id); sfx('quest'); if (Q.obj.k === 'talk') { const r = qTurnIn(CH, id); afterTurnIn(Q, r); buildNpc(turnMsg(Q, r)) } else buildNpc('接下了：' + Q.n) };
  for (const b of B.querySelectorAll('[data-turn]')) b.onclick = () => { const id = b.dataset.turn, Q = QBY[id], r = qTurnIn(CH, id); if (r) { afterTurnIn(Q, r); buildNpc(turnMsg(Q, r)) } };
  for (const b of B.querySelectorAll('[data-buy]')) b.onclick = () => { if (buyPot(CH, +b.dataset.buy)) sfx('coin'); buildNpc('') };
  for (const b of B.querySelectorAll('[data-sell]')) b.onclick = () => { const r = sellJunk(CH); sfx('coin'); buildNpc('卖了 ' + r.n + ' 件，得 ' + r.g + ' 金币。') };
}
function turnMsg(Q, r) { return '<div class="rws"><span>交了「' + Q.n + '」</span>' + (r.xp ? '<span class="rw">' + cvs('data-ui="xp"', 18) + '+' + num(r.xp) + '</span>' : '') + (r.gold ? '<span class="rw gold">' + cvs('data-ui="gold"', 18) + '+' + r.gold + '</span>' : '') + (r.pot ? '<span class="rw">' + cvs('data-ui="pot"', 18) + '+' + r.pot + '</span>' : '') + (r.item ? itTile(r.item, 1) + (r.worn ? '<span>比身上的好，已换上</span>' : '') : '') + '</div>' + (r.up ? '<b class="gold">升到 ' + CH.lv + ' 级！</b>' + levelNote() : '') }
function levelNote() { const sk = CH.bar.concat(CLS[CH.cls].buff ? [CLS[CH.cls].buff] : []).filter(id => SK[id].lv === CH.lv).map(id => SK[id].n); return (sk.length ? '学会新技能：' + sk.join('、') + '。' : '') + (CH.lv >= 2 ? '得到 1 点天赋。' : '') }
function afterTurnIn(Q, r) { sfx(r.up ? 'levelup' : 'loot'); if (r.up && G) { syncHero(); G.player.hp = G.player.hpMax } }
/* —— 副本：掷点、通关、团灭 —— */
function statChips(it) { const a = []; for (const [k, ic, suf] of [['pow', 'pow', ''], ['sta', 'hp', ''], ['arm', 'arm', '%'], ['crit', 'crit', '%']]) if (it[k]) a.push('<span class="rw">' + cvs('data-ui="' + ic + '"', 16) + '+' + it[k] + suf + '</span>'); return a.join('') }
// 掉落：一件一张牌——大图标、属性小图标、掷点的人一排头像，赢的那个金圈
function rollHtml(rolls, boss) {
  return '<div class="loot' + (rolls.length > 2 ? ' raid' : '') + '">' + (boss && rolls.length < 3 ? '<div class="lboss">' + cvs('data-mob="' + boss + '"', 92, 84) + '</div>' : '') + rolls.map(r => { const it = ITEM[r.id], tag = r.won ? (r.worn ? '已换上' : '进背包了') : r.win >= 0 ? r.rolls[r.win].n + ' 拿走' : '没人要';
    return '<div class="lc q' + it.q + (r.won ? ' won' : '') + '"><div class="lct">' + cvs('data-it="' + r.id + '"', 46) + '<div><b class="q' + it.q + '">' + it.n + '</b><span class="dim">' + SLOT_N[it.slot] + (it.at ? ' · ' + AT_N[it.at] : it.wt ? ' · ' + WT_N[it.wt] : '') + '</span><div class="rws">' + statChips(it) + '</div></div></div><div class="lrs">' +
      r.rolls.map((x, i) => '<span class="lr' + (i === r.win ? ' w' : x.pass ? ' p' : '') + '">' + cvs('data-look="' + x.cls + '|' + x.race + '|' + x.fac + (x.me ? '|me' : '|b' + CH.lv + ':' + x.n) + '" data-bust="1"', 30, 28) + '<b>' + (x.pass ? '让' : x.v) + '</b><i>' + (x.me ? '你' : x.n) + (x.bonus ? ' +' + x.bonus : '') + '</i></span>').join('') +
      /* 你用得上、穿在身上看得见的：牌的右下角站一个「你换上这一件」的样子 */ (canUse(CH.cls, it) && 'weapon head chest hands legs feet'.indexOf(it.slot) >= 0 ? cvs('data-wear="' + r.id + '"', 50, 62, 'lwear') : '') + '</div><div class="ltag ' + (r.won ? 'ok' : 'dim') + '">' + (r.greed ? '没人用得上，都掷 · ' : '') + tag + '</div></div>' }).join('') + '</div>';
}
function showRoll(boss, done) {
  const rolls = rollLoot(CH, boss, G.party); for (const r of rolls) if (r.won && r.up) { const i = CH.bag.lastIndexOf(r.id); if (i >= 0 && equip(CH, i)) r.worn = 1 }
  socialLoot(rolls, boss);      /* 记下公会成员拿了什么，打完在公会频道里说（26_social.js） */
  PAUSED = true; sfx('dice'); saveGame(); const lost = rolls.some(r => !r.won && r.rolls.some(x => x.me && x.v > 0) && !r.greed);
  popup((G.stage.boss === boss && G.stage.bn || MOB[boss].n.split(' · ').pop()) + ' 的掉落', rollHtml(rolls, boss) + (lost && CH.pity ? '<div class="note dim">这次没掷到。下次用得上的装备，你的点数 +' + CH.pity + '。</div>' : ''), [{ t: '继续', big: 1, fn: () => { syncHero(); done() } }]);
  return rolls;
}
function showResult() {
  crewAfterRun(G);      /* 子：记住每个队友这趟打得怎么样（67_party.js） */
  const P = G.player, t = G.t, mm = Math.floor(t / 60) + ' 分 ' + Math.floor(t % 60) + ' 秒', md = Math.max(1, ...G.party.map(u => u.dmg)), mh = Math.max(1, ...G.party.map(u => u.heal));
  const rows = '<div class="rh"><span></span><span>队员</span><span>每秒伤害</span><span>每秒治疗</span><span style="text-align:right">挨的伤害</span></div>' + G.party.map(u => '<div class="rr' + (u === P ? ' me' : '') + '">' + cvs('data-look="' + u.cls + '|' + u.race + '|' + u.fac + (u === P ? '|me' : '|b' + u.lv + ':' + u.name) + '" data-bust="1"', 26, 24) + '<span class="nm">' + (u === P ? '你' : u.name) + ' · ' + clsN(u.cls, u.fac) + '</span><span class="bar"><b class="d" style="width:' + (u.dmg / md * 100).toFixed(1) + '%"></b><u>' + Math.round(u.dmg / Math.max(1, t)) + '</u></span><span class="bar"><b class="h" style="width:' + (u.heal / mh * 100).toFixed(1) + '%"></b><u>' + (u.heal > 0 ? Math.round(u.heal / Math.max(1, t)) : '') + '</u></span><span class="tk">' + num(u.taken) + '</span></div>').join('');
  const q = G.dgId === 'ruins' && CH.q.q12 && CH.q.q12.n >= 1; CH.gold += 40; saveGame(); sfx('win');
  popup(G.dg.n + ' · 打通了', '<div class="rws" style="justify-content:center;margin:-2px 0 8px"><span class="rw">' + cvs('data-ui="time"', 18) + mm + '</span><span class="rw">' + cvs('data-ui="skull"', 18) + (G.st.deaths ? '倒了 ' + G.st.deaths + ' 人次' : '没人倒下') + '</span><span class="rw gold">' + cvs('data-ui="gold"', 18) + '+40</span><span class="rw">' + cvs('data-ui="zone"', 18) + (G.st.hitZone ? '你吃了 ' + G.st.hitZone + ' 次红圈' : '红圈一次没吃') + '</span></div>' + (G.party.length > 5 ? raidResultRows(G) : '<div style="min-width:560px">' + rows + '</div>') + (q ? '<div class="note ok">任务「看守者」做完了，回营地找队长交。</div>' : ''), G.dg.raid ? [{ t: '回主城', big: 1, fn: enterCity }] : [{ t: '回主城', big: 1, fn: enterCity }, { t: '再打一趟', fn: () => enterDungeon(G.dgId) }], 'win');
}
function showWipe() { if (G.big) return showRaidWipe();      /* 团本大地图：在复活点站起来 */
  PAUSED = true; sfx('lose'); popup('团灭', '<div class="lhead">' + cvs('data-ui="skull" data-col="#d86a58"', 54) + '</div><div class="note">倒在了「' + G.stage.n + '」。可以从这一关重新来，前面打过的不用再打。</div>', [{ t: '再打这一关', big: 1, fn: () => { retryStage(G); G.ev.length = 0; afterStage(); PAUSED = false; ACC = 0; uiShow('') } }, { t: '离开副本', fn: enterCity }], 'lose') }
function showIdle(r, done) {
  const h = Math.floor(r.h), m = Math.round((r.h - h) * 60);
  popup('离线挂机', '<div class="idle">' + cvs('data-look="' + CH.cls + '|' + CH.race + '|' + CH.fac + '|me" data-glow="1"', 96, 140) + '<div><p>你不在的 <b>' + (h ? h + ' 小时 ' : '') + m + ' 分钟</b>里，' + esc(CH.name) + ' 在营地附近自己打怪' + (r.h >= IDLE_MAX_H ? '（攒满 ' + IDLE_MAX_H + ' 小时了）' : '') + '</p><div class="rws">' + (r.xp ? '<span class="rw">' + cvs('data-ui="xp"', 22) + '+' + num(r.xp) + '</span>' : '') + '<span class="rw gold">' + cvs('data-ui="gold"', 22) + '+' + r.gold + '</span>' + r.items.map(id => itTile(id)).join('') + '</div>' + (r.up ? '<p><b class="gold">升到 ' + CH.lv + ' 级！</b></p>' : '') + '</div></div>', [{ t: '收下', big: 1, fn: done }]);
  sfx(r.up ? 'levelup' : 'loot');
}

/* —— 选副本（主城的副本热点点开）：一个副本一张牌——最后那个首领的大画像、其余首领的小像、建议等级；没到等级的灰掉 —— */
function dgWhy(id) {      // 能进返回空串，不能进返回一句原因
  const D = DUNGEON[id]; if (CH.lv < D.min) return D.min + ' 级开放';
  if (id === 'ruins' && !(CH.qd.q11 || CH.test)) return '还没找到入口';
  if (D.raid && raidFrom(CH, id) < 0) return '本周打完了 · 周一重置';      /* 团本：每周一次 */
  return '';
}
function openDgPick() {
  const nD = DG_LIST.length, W = nD > 4 ? 136 : nD > 3 ? 140 : nD > 2 ? 186 : 216, H = Math.round(W * 118 / 216), fw = W < 180 ? 38 : 50, fh = W < 180 ? 32 : 42;      /* 三张牌以上缩小一点；四张再小；五张以上排两行（.dgs.two），一屏放得下 */
  const h = '<div class="dgs' + (nD > 3 ? ' sm' : '') + (nD > 4 ? ' two' : '') + '">' + DG_LIST.map(id => {
    const D = DUNGEON[id], f = dgFaces(id), last = f[f.length - 1], why = dgWhy(id), n = CH.dg[last] || 0, low = CH.lv < D.lv;
    return '<button class="dgc' + (why ? ' lock' : '') + '" data-id="' + id + '" style="width:' + (W + 16) + 'px"><div class="dgp" style="width:' + W + 'px;height:' + H + 'px">' + cvs('data-mob="' + last + '"', W, H) + '<div class="dgf">' + f.slice(0, -1).map(m => cvs('data-mob="' + m + '"', fw, fh)).join('') + '</div><i class="dgl' + (low && !why ? ' low' : '') + '">' + D.lv + '<small>级</small></i></div>' +
      '<b>' + D.n + '</b><span class="dgt' + (why ? ' bad' : n ? ' ok' : '') + '">' + (why || (D.raid ? raidTag(id) : n ? '打通 ' + n + ' 次' : low ? '建议 ' + D.lv + ' 级再来' : '五人 · 电脑补位')) + '</span></button>';
  }).join('') + '</div>';
  popup('副本', h, [{ t: '返回', fn: () => { buildCity(); uiShow('city') } }]);
  for (const b of $$('#pbody .dgc')) b.onclick = () => { const id = b.dataset.id, why = dgWhy(id); if (why) { sfx('fail'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return } sfx('click'); saveGame(); enterDungeon(id) };
}
/* —— 团本（幽都狱）：选副本牌上的「本周 2/4」、十个人的结算表（两列） —— */
function raidTag(id) { const all = raidBosses(id), done = raidWeek(CH).done.filter(b => all.indexOf(b) >= 0).length; return '十人 · 本周 ' + done + '/' + all.length }
function raidResultRows(G) {
  const P = G.player, t = Math.max(1, G.t), md = Math.max(1, ...G.party.map(u => u.dmg)), mh = Math.max(1, ...G.party.map(u => u.heal));
  return '<div class="rres">' + G.party.map(u => '<div class="rr2' + (u === P ? ' me' : '') + '">' + cvs('data-look="' + u.cls + '|' + u.race + '|' + u.fac + '" data-bust="1"', 22, 22) + '<span class="nm">' + (u === P ? '你' : u.name) + '</span>' +
    '<span class="bar"><b class="d" style="width:' + (u.dmg / md * 100).toFixed(1) + '%"></b><u>' + Math.round(u.dmg / t) + '</u></span><span class="bar"><b class="h" style="width:' + (u.heal / mh * 100).toFixed(1) + '%"></b><u>' + (u.heal > 0 ? Math.round(u.heal / t) : '') + '</u></span></div>').join('') + '</div>';
}
/* 团本大地图团灭：在这个区域的复活点站起来；打倒的首领、清掉的小怪不复活 */
function showRaidWipe() { PAUSED = true; sfx('lose'); popup('团灭', '<div class="lhead">' + cvs('data-ui="skull" data-col="#d86a58"', 54) + '</div><div class="note">倒在了「' + G.region.n + '」。在这个区域的复活点站起来再打；打倒的首领、清掉的小怪不会再出来。</div>', [{ t: '在复活点站起来', big: 1, fn: () => { retryStage(G); G.ev.length = 0; afterStage(); PAUSED = false; ACC = 0; uiShow('') } }, { t: '离开团本', fn: enterCity }], 'lose') }

