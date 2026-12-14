/* ================= 页面：选角色、建角色、主城、角色面板、对话、掷点（网页元素，叠在画布上面） ================= */
const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
let SCREEN = 'title', SEL = 0, MENU_TAB = 'char', ITEM_SEL = null, NPC_ON = null, DEL_ARM = 0;
const NEW = { fac: 'seal', race: 'human', cls: 'warrior' };
function uiShow(id) { for (const e of $$('.scr')) e.classList.toggle('on', e.id === 's-' + id); SCREEN = id || 'play' }
const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const num = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
function paintPortrait(cv, L, sc, a) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height; c.clearRect(0, 0, W, H);
  const g = c.createRadialGradient(W / 2, H * .5, 10, W / 2, H * .5, H * .7); g.addColorStop(0, 'rgba(70,64,54,.9)'); g.addColorStop(1, 'rgba(20,18,16,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(W / 2, H - 26, W * .24, H * .05, 0, 0, TAU); c.fill();
  LIGHTS.length = 0; drawHuman(c, W / 2, H - 28, L, { a: a === undefined ? PI / 2 - .45 : a, walk: 0, mv: 0, t: 1.2, s: sc / L.s * Math.min(1.12, Math.max(.84, L.s)) });
  c.globalCompositeOperation = 'lighter'; for (const l of LIGHTS) { c.globalAlpha = l.a; c.drawImage(GLOW[l.c] || GLOW.white, l.x - l.r, l.y - l.r, l.r * 2, l.r * 2) } c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; LIGHTS.length = 0;
}
/* 装备图标：按部位画个记号，颜色跟品质走 */
function drawItemIcon(c, it, x, y, s) {
  const col = QCOL[it.q]; c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2; c.lineCap = 'round'; c.lineJoin = 'round';
  const L = (...p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke() }, soft = f => { c.globalAlpha *= .3; f(); c.fill(); c.globalAlpha /= .3; f(); c.stroke() };
  switch (it.slot === 'weapon' ? it.wt : it.slot) {
    case 'sword': c.lineWidth = 2.6; L(-8, 9, 7, -8); c.lineWidth = 2; L(-9, 3, -3, 9); L(7, -8, 9, -10); break;
    case 'mace': L(-8, 9, 2, -2); soft(() => { c.beginPath(); c.arc(5, -5, 5.5, 0, TAU) }); break;
    case 'staff': c.lineWidth = 2.4; L(-7, 11, 5, -6); soft(() => { c.beginPath(); c.moveTo(6, -12); c.lineTo(10, -7); c.lineTo(6, -3); c.lineTo(2, -7); c.closePath() }); break;
    case 'bow': c.beginPath(); c.arc(-3, 0, 11, -1.15, 1.15); c.stroke(); c.lineWidth = 1.2; L(1.5, -10, 1.5, 10); c.lineWidth = 2; L(-9, 0, 10, 0); L(6, -3, 10, 0, 6, 3); break;
    case 'dagger': c.lineWidth = 2.4; L(-3, 9, 5, -9); L(-8, 1, 0, 5); c.lineWidth = 1.6; L(3, 10, 10, -5); break;
    case 'head': soft(() => { c.beginPath(); c.moveTo(-9, 7); c.lineTo(-9, -1); c.quadraticCurveTo(-8, -10, 0, -10); c.quadraticCurveTo(8, -10, 9, -1); c.lineTo(9, 7); c.lineTo(4, 7); c.lineTo(4, 0); c.lineTo(-4, 0); c.lineTo(-4, 7); c.closePath() }); break;
    case 'chest': soft(() => { c.beginPath(); c.moveTo(-10, -8); c.lineTo(-4, -10); c.quadraticCurveTo(0, -6, 4, -10); c.lineTo(10, -8); c.lineTo(8, -1); c.lineTo(7, 10); c.lineTo(-7, 10); c.lineTo(-8, -1); c.closePath() }); break;
    case 'hands': soft(() => { c.beginPath(); c.moveTo(-6, 10); c.lineTo(-6, -2); c.lineTo(-8, -6); c.lineTo(-5, -8); c.lineTo(-3, -4); c.lineTo(-2, -10); c.lineTo(1, -10); c.lineTo(2, -4); c.lineTo(4, -9); c.lineTo(7, -8); c.lineTo(6, 2); c.lineTo(6, 10); c.closePath() }); break;
    case 'legs': soft(() => { c.beginPath(); c.moveTo(-8, -10); c.lineTo(8, -10); c.lineTo(9, 10); c.lineTo(3, 10); c.lineTo(0, -2); c.lineTo(-3, 10); c.lineTo(-9, 10); c.closePath() }); break;
    case 'feet': soft(() => { c.beginPath(); c.moveTo(-6, -10); c.lineTo(1, -10); c.lineTo(1, 2); c.lineTo(9, 5); c.lineTo(9, 10); c.lineTo(-6, 10); c.closePath() }); break;
    case 'ring': c.lineWidth = 2.6; c.beginPath(); c.arc(0, 3, 7, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(0, -10); c.lineTo(4, -6); c.lineTo(0, -3); c.lineTo(-4, -6); c.closePath(); c.fill(); break;
    default: soft(() => { c.beginPath(); c.moveTo(0, -3); c.lineTo(5, 3); c.lineTo(0, 11); c.lineTo(-5, 3); c.closePath() }); c.lineWidth = 1.4; c.beginPath(); c.arc(0, -4, 8, PI * 1.1, PI * 1.9); c.stroke();
  }
  c.restore();
}
function paintIcons(root) {
  for (const cv of root.querySelectorAll('canvas[data-it]')) { const it = ITEM[cv.dataset.it]; if (it) { const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); drawItemIcon(c, it, cv.width / 2, cv.height / 2, cv.width / 30) } }
  for (const cv of root.querySelectorAll('canvas[data-sk]')) { const sk = SK[cv.dataset.sk], c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); drawIcon(c, sk.ic, cv.width / 2, cv.height / 2, cv.width / 34, sk.col) }
}
const itName = id => '<span class="q' + ITEM[id].q + '">' + ITEM[id].n + '</span>';
function itStats(it) { const a = []; if (it.pow) a.push('强度 +' + it.pow); if (it.sta) a.push('耐力 +' + it.sta); if (it.arm) a.push('护甲 +' + it.arm + '%'); if (it.crit) a.push('暴击 +' + it.crit + '%'); return a.join('　') }
function itDesc(it) { return '<b class="q' + it.q + '" style="font:700 14px var(--serif);letter-spacing:1px">' + it.n + '</b>　' + QN[it.q] + ' · ' + SLOT_N[it.slot] + (it.at ? ' · ' + AT_N[it.at] : it.wt ? ' · ' + WT_N[it.wt] : '') + ' · 装等 ' + it.il + '<br>' + itStats(it) + (it.d ? '<br><span class="dim">' + it.d + '</span>' : '') }
/* —— 选角色 —— */
function buildTitle() {
  const box = $('#slots'); box.innerHTML = ''; if (SEL >= SAVE.chars.length) SEL = Math.max(0, SAVE.chars.length - 1); DEL_ARM = 0;
  for (let i = 0; i < CHAR_MAX; i++) {
    const ch = SAVE.chars[i], d = document.createElement('button');
    if (ch) { d.className = 'card' + (i === SEL ? ' sel' : ''); d.innerHTML = '<canvas class="pt" width="232" height="340"></canvas><div class="cn">' + esc(ch.name) + '</div><div class="cs">' + ch.lv + ' 级 ' + RACE[ch.race].n + CLS[ch.cls].n + '<br><span style="color:' + FAC[ch.fac].col2 + '">' + FAC[ch.fac].n + '</span>' + (ch.test ? ' · 试玩' : '') + '</div>'; d.onclick = () => { sndInit(); sfx('click'); SEL = i; buildTitle() } }
    else { d.className = 'card empty'; d.innerHTML = '<i>+</i>新建角色'; d.onclick = () => { sndInit(); sfx('click'); openCreate() } }
    box.appendChild(d); if (ch) paintPortrait(d.querySelector('.pt'), mkLook(ch.cls, ch.race, ch.fac), 3.6);
  }
  const ch = SAVE.chars[SEL]; $('#tgo').disabled = !ch; $('#tdel').style.display = ch ? '' : 'none'; $('#tdel').textContent = '删掉这个角色';
  $('#tnote').innerHTML = ch ? '存档在这台设备的浏览器里。最多 ' + CHAR_MAX + ' 个角色。' : '先建一个角色。想直接看副本，建角色时勾上「直接 10 级试玩」。';
}
const NAMES = ['阿烈', '苍石', '白鸦', '铁眉', '青禾', '北辰', '霜刃', '乌云', '赤焰', '寒川', '灰羽', '石心', '长风', '夜雨', '星野', '荒牙', '木槿', '断河', '云起', '孤山'];
function openCreate() { NEW.fac = NEW.fac || 'seal'; $('#cname').value = NAMES[Math.floor(Math.random() * NAMES.length)]; $('#ctest').checked = false; buildCreate(); uiShow('create') }
function buildCreate() {
  const F = FAC[NEW.fac]; if (F.races.indexOf(NEW.race) < 0) NEW.race = F.races[0];
  $('#cfac').innerHTML = Object.keys(FAC).map(k => '<button class="opt' + (k === NEW.fac ? ' on' : '') + '" data-k="' + k + '"><b style="color:' + FAC[k].col2 + '">' + FAC[k].n + '</b>' + FAC[k].d + '</button>').join('');
  $('#crace').innerHTML = F.races.map(k => '<button class="opt s' + (k === NEW.race ? ' on' : '') + '" data-k="' + k + '"><b>' + RACE[k].n + '</b></button>').join('');
  $('#ccls').innerHTML = CLS_LIST.map(k => '<button class="opt s' + (k === NEW.cls ? ' on' : '') + '" data-k="' + k + '"><b>' + CLS[k].n + '</b><span class="role r-' + CLS[k].role + '">' + CLS[k].roleN + '</span></button>').join('');
  for (const [id, key] of [['#cfac', 'fac'], ['#crace', 'race'], ['#ccls', 'cls']]) for (const b of $$(id + ' .opt')) b.onclick = () => { sfx('click'); NEW[key] = b.dataset.k; buildCreate() };
  const C = CLS[NEW.cls]; paintPortrait($('#cport'), mkLook(NEW.cls, NEW.race, NEW.fac), 4.3);
  $('#cinfo').innerHTML = '<b>' + RACE[NEW.race].n + C.n + '</b>　' + C.intro + '<br><span class="dim">穿' + AT_N[C.at] + '，用' + WT_N[C.wt] + '。技能：</span>' + C.sk.map(id => SK[id].n + '<span class="dim">(' + SK[id].lv + ')</span>').join('、');
}
/* —— 主城 —— */
function hasDot() { return CH && (talLeft(CH) > 0 || CH.bag.some(id => isUp(CH, id))) }
function dgOpen() { return CH && (CH.qd.q11 || CH.test) && CH.lv >= 8 }
function buildCity() {
  const F = FAC[CH.fac], S = CITY_SPOT[CH.fac], cap = CH.lv >= LV_CAP;
  $('#ctop').innerHTML = '<b>' + esc(CH.name) + '</b><span>' + CH.lv + ' 级 ' + RACE[CH.race].n + CLS[CH.cls].n + '</span>' + (cap ? '<span class="dim">已满级（这一版到 10 级）</span>' : '<span class="xp"><i style="width:' + (CH.xp / xpNeed(CH.lv) * 100).toFixed(1) + '%"></i></span><span class="dim">经验 ' + num(CH.xp) + ' / ' + num(xpNeed(CH.lv)) + '</span>') + '<span class="gold">金币 ' + num(CH.gold) + '</span><span id="cname2" style="color:' + F.col2 + '">' + F.n + ' · ' + F.city + '</span>';
  const pos = (id, p) => { const e = $(id); e.style.left = (p[0] * 100) + '%'; e.style.top = (p[1] * 100) + '%' };
  pos('#sp-gate', S.gate); pos('#sp-dg', S.dg); pos('#sp-shop', S.shop);
  $('#sp-gate').innerHTML = '出城<small>陨星荒原 · 1–10 级</small>';
  const open = dgOpen(); $('#sp-dg').className = 'spot' + (open ? '' : ' lock'); $('#sp-dg').innerHTML = '星陨遗迹<small>' + (open ? '五人副本 · ' + (CH.lv < 10 ? '建议 10 级' : '电脑补位') : CH.qd.q11 ? '8 级以后能进' : '还没找到入口') + '</small>';
  $('#sp-shop').innerHTML = '商人<small>药水 · 卖东西</small>';
  const dot = hasDot(), tl = talLeft(CH) > 0, up = CH.bag.some(id => isUp(CH, id));
  $('#cbar').innerHTML = [['char', '角色', 0], ['bag', '背包', up], ['skill', '技能', 0], ['tal', '天赋', tl], ['quest', '任务', 0], ['set', '设置', 0]].map(([k, n, d]) => '<button class="btn' + (d ? ' dot' : '') + '" data-k="' + k + '">' + n + '</button>').join('');
  for (const b of $$('#cbar .btn')) b.onclick = () => { sfx('click'); openMenu(b.dataset.k) };
}
/* —— 面板：角色、背包、技能、天赋、任务、设置 —— */
function openMenu(tab) { if (tab) MENU_TAB = tab; ITEM_SEL = null; if (G) { PAUSED = true; JOY.on = false; G.input.mx = G.input.my = 0; G.input.hold.fill(0) } buildMenu(); uiShow('menu') }
function closeMenu() { saveGame(); if (G) { syncHero(); PAUSED = false; ACC = 0; uiShow('') } else { buildCity(); uiShow('city') } }
function buildMenu() {
  const tl = talLeft(CH) > 0, up = CH.bag.some(id => isUp(CH, id));
  $('#mtabs').innerHTML = [['char', '角色', 0], ['bag', '背包', up], ['skill', '技能', 0], ['tal', '天赋', tl], ['quest', '任务', 0], ['set', '设置', 0]].map(([k, n, d]) => '<button class="tab' + (k === MENU_TAB ? ' on' : '') + (d ? ' dot' : '') + '" data-k="' + k + '">' + n + '</button>').join('');
  for (const b of $$('#mtabs .tab')) b.onclick = () => { sfx('click'); MENU_TAB = b.dataset.k; ITEM_SEL = null; buildMenu() };
  const B = $('#mbody'), C = CLS[CH.cls], st = charStats(CH); let h = '';
  if (MENU_TAB === 'char') {
    const cap = CH.lv >= LV_CAP, thin = CH.day.k === dayKey(Date.now()) ? CH.day.xp : 0;
    h = '<div class="cols"><canvas class="port" id="mport" width="236" height="352"></canvas><div class="stats"><div class="hd">' + esc(CH.name) + '<span class="role r-' + C.role + '">' + C.roleN + '</span></div>' +
      '<div><span>' + FAC[CH.fac].n + ' · ' + RACE[CH.race].n + C.n + '</span><b>' + CH.lv + ' 级</b></div>' +
      '<div><span>经验</span><b>' + (cap ? '满级' : num(CH.xp) + ' / ' + num(xpNeed(CH.lv))) + '</b></div>' +
      '<div><span>今天打怪的足额经验</span><b' + (thin >= DAY_XP ? ' class="bad"' : '') + '>' + num(Math.min(thin, DAY_XP)) + ' / ' + num(DAY_XP) + '</b></div>' +
      '<div><span>生命</span><b>' + num(st.hpMax) + '</b></div><div><span>强度（伤害和治疗）</span><b>' + st.power + '%</b></div><div><span>护甲（减物理伤害）</span><b>' + Math.round(st.armor * 100) + '%</b></div><div><span>暴击</span><b>' + (st.crit * 100).toFixed(1) + '%</b></div><div><span>平均装等</span><b>' + st.il + '</b></div><div><span>金币</span><b class="gold">' + num(CH.gold) + '</b></div></div>' +
      '<div class="eqs">' + SLOTS.map(s => { const id = CH.eq[s], it = ITEM[id]; return '<button class="eq' + (ITEM_SEL === 'e:' + s ? ' on' : '') + '" data-s="' + s + '">' + (it ? '<canvas width="52" height="52" data-it="' + id + '"></canvas><span><small>' + SLOT_N[s] + '</small>' + itName(id) + '</span>' : '<span class="dim"><small>' + SLOT_N[s] + '</small>空着</span>') + '</button>' }).join('') + '</div></div>' +
      '<div id="idet"><div class="tx">' + (ITEM_SEL && ITEM_SEL[0] === 'e' && ITEM[CH.eq[ITEM_SEL.slice(2)]] ? itDesc(ITEM[CH.eq[ITEM_SEL.slice(2)]]) : '<span class="dim">点一件装备看属性。打怪每天有 ' + num(DAY_XP) + ' 点足额经验，超过以后只给一成；任务经验不受影响，离线挂机也照常攒（每小时顶 ' + IDLE_PER_H + ' 只同级怪，最多 ' + IDLE_MAX_H + ' 小时）。</span>') + '</div></div>';
  } else if (MENU_TAB === 'bag') {
    const sel = ITEM_SEL && ITEM_SEL[0] === 'b' ? +ITEM_SEL.slice(2) : -1, id = CH.bag[sel], it = ITEM[id], junk = CH.bag.filter(x => !isUp(CH, x)), jg = junk.reduce((a, x) => a + ITEM[x].price, 0);
    h = '<div class="bagtop"><span class="gold">金币 ' + num(CH.gold) + '</span><span>药水 ×' + CH.pot + '</span><span class="dim">背包 ' + CH.bag.length + ' / ' + BAG_MAX + '</span><span style="flex:1"></span><button class="btn sm" id="bbest"' + (up ? '' : ' disabled') + '>换上更好的</button><button class="btn sm" id="bjunk"' + (junk.length ? '' : ' disabled') + '>卖掉用不上的' + (junk.length ? '（+' + jg + ' 金币）' : '') + '</button></div><div class="bag">';
    for (let i = 0; i < BAG_MAX; i++) { const x = CH.bag[i]; h += x ? '<button class="it' + (i === sel ? ' on' : '') + '" data-i="' + i + '" style="border-color:' + (i === sel ? '' : QCOL[ITEM[x].q] + '66') + '"><canvas width="68" height="68" data-it="' + x + '"></canvas>' + (isUp(CH, x) ? '<u>↑</u>' : '') + '<em>' + ITEM[x].il + '</em></button>' : '<div class="it e"></div>' }
    let cmp = ''; if (it) { const cur = ITEM[CH.eq[it.slot]]; cmp = !canUse(CH.cls, it) ? '<span class="bad">你的职业用不了</span>' : cur ? '身上是 ' + itName(CH.eq[it.slot]) + '（' + itStats(cur) + '）' + (isUp(CH, id) ? ' <span class="ok">↑ 这件更好</span>' : '') : '<span class="ok">这个部位还空着</span>' }
    h += '</div><div id="idet"><div class="tx">' + (it ? itDesc(it) + '<br>' + cmp : '<span class="dim">点一件看属性。带 ↑ 的比身上的好。野外的怪掉绿装，蓝装要打精英和副本。</span>') + '</div>' + (it ? (canUse(CH.cls, it) ? '<button class="btn" id="beq">装备</button>' : '') + '<button class="btn" id="bsell">卖 ' + it.price + ' 金币</button>' : '') + '</div>';
  } else if (MENU_TAB === 'skill') {
    h = '<div class="scroll">' + CH.bar.map(id => { const sk = SK[id], ok = sk.lv <= CH.lv, ct = skv(st, id, 'cast'), cd = skv(st, id, 'cd'), co = skv(st, id, 'cost'); return '<div class="skr' + (ok ? '' : ' lock') + '"><canvas width="64" height="64" data-sk="' + id + '"></canvas><div><b>' + sk.n + '</b><span class="dim">' + (ok ? '' : sk.lv + ' 级学会　') + (ct ? '读条 ' + +ct.toFixed(1) + ' 秒' : '瞬发') + (cd ? ' · 冷却 ' + +cd.toFixed(1) + ' 秒' : '') + (co ? ' · 耗 ' + co + ' ' + C.res.n : '') + (sk.gcd ? '' : ' · 不占公共冷却') + '</span><br>' + sk.d + '</div></div>' }).join('') + '</div>';
  } else if (MENU_TAB === 'tal') {
    const left = talLeft(CH), spent = talSpent(CH);
    h = '<div class="bagtop"><span>' + (CH.lv < 5 ? '<span class="dim">5 级开始，每升一级给一点天赋。</span>' : '能用的天赋点：<b class="gold" style="font:700 15px var(--num)">' + left + '</b>') + '</span><span class="dim">每系第三个要这一系先投 3 点</span><span style="flex:1"></span><button class="btn sm" id="treset"' + (spent && CH.gold >= respecCost(CH) ? '' : ' disabled') + '>全部重置（' + respecCost(CH) + ' 金币）</button></div><div class="trees">' +
      TREE[CH.cls].map((tr, ti) => '<div class="tree"><h4>' + tr.n + '<small>' + tr.d + ' · 已投 ' + talSpent(CH, ti) + '</small></h4>' + tr.t.map(t => { const n = CH.tal[t.id] || 0; return '<button class="tal' + (talCan(CH, t.id) ? ' can' : '') + (n ? ' has' : '') + (n >= t.max ? ' max' : '') + (t.row ? ' cap' : '') + '" data-id="' + t.id + '"><i>' + n + ' / ' + t.max + '</i><b>' + t.n + '</b><br>' + t.d + (t.max > 1 ? '（每点）' : '') + '</button>' }).join('') + '</div>').join('') + '</div>';
  } else if (MENU_TAB === 'quest') {
    const act = Object.keys(CH.q).map(id => QBY[id]), av = QUEST.filter(Q => qState(CH, Q) === 'avail'), dn = Object.keys(CH.qd).length;
    h = '<div class="scroll">' + (act.length ? act.map(Q => { const s = CH.q[Q.id], nd = qNeed(Q), done = s.n >= nd, npc = NPC[CH.fac].find(n => n.id === Q.npc); return '<div class="qr"><b>' + Q.n + '</b>' + (done ? '<span class="ok">做完了，回营地找' + npc.n + '交</span>' : '<span class="gold">' + (nd > 1 ? s.n + ' / ' + nd : '进行中') + '</span>') + '<p>' + (CH.fac === 'seal' ? Q.s : Q.t) + '</p></div>' }).join('') : '<div class="qr dim">手上没有任务。</div>') +
      (av.length ? '<div class="qr"><span class="gold">营地里有新任务：</span>' + av.map(Q => Q.n + '（' + NPC[CH.fac].find(n => n.id === Q.npc).n + '）').join('、') + '</div>' : '') + '<div class="qr dim">已完成 ' + dn + ' / ' + QUEST.length + ' 个。' + (dn >= QUEST.length ? '这一版的任务做完了。' : '任务在野外营地接，出城就是营地。') + '</div></div>';
  } else {
    h = '<div class="set"><div class="ln"><button class="btn" id="ssnd">声音：' + (SND_ON ? '开' : '关') + '</button><button class="btn" id="slow">画质：' + (FX.low ? '省电' : '正常') + '</button><button class="btn" id="stut">操作说明</button></div><div class="ln">' +
      (G ? '<button class="btn" id="sback">' + (G.kind === 'dungeon' ? '离开副本，回主城' : '回主城') + '</button>' : '<button class="btn" id="sswitch">换角色</button>') + '</div>' +
      '<div class="dim" style="line-height:1.6">存档在这台设备的浏览器里，自动存。清浏览器数据会丢档。<br>这一版到 10 级：一张野外地图、12 个任务、3 个野外精英、一个五人副本（3 个首领）。<br>离线的时候角色会自己挂机：每小时顶 ' + IDLE_PER_H + ' 只同级怪的经验和金币，偶尔捡到绿装，最多攒 ' + IDLE_MAX_H + ' 小时。</div></div>';
  }
  B.innerHTML = h; paintIcons(B); const P0 = $('#mport'); if (P0) paintPortrait(P0, mkLook(CH.cls, CH.race, CH.fac), 3.7);
  for (const b of B.querySelectorAll('.eq')) b.onclick = () => { sfx('click'); ITEM_SEL = 'e:' + b.dataset.s; buildMenu() };
  for (const b of B.querySelectorAll('.it[data-i]')) b.onclick = () => { sfx('click'); ITEM_SEL = 'b:' + b.dataset.i; buildMenu() };
  const on = (id, f) => { const e = $(id); if (e) e.onclick = f };
  on('#bbest', () => { equipBest(CH); sfx('loot'); ITEM_SEL = null; buildMenu() }); on('#bjunk', () => { sellJunk(CH); sfx('coin'); ITEM_SEL = null; buildMenu() });
  on('#beq', () => { equip(CH, +ITEM_SEL.slice(2)); sfx('loot'); ITEM_SEL = null; buildMenu() }); on('#bsell', () => { sellAt(CH, +ITEM_SEL.slice(2)); sfx('coin'); ITEM_SEL = null; buildMenu() });
  for (const b of B.querySelectorAll('.tal')) b.onclick = () => { if (talAdd(CH, b.dataset.id)) { sfx('quest'); buildMenu() } else sfx('fail', .6) };
  on('#treset', () => { if (talReset(CH)) { sfx('coin'); buildMenu() } });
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
  const C = CLS[CH.cls], rows = kind === 'dg' ? [
    ['五人', '你加四个电脑队友：一个坦克、一个治疗、三个输出。你的位置按你的职业来。'],
    ['红圈', '地上的红色范围到点就炸，圈满之前走出去。连吃两个基本就倒了。'],
    C.role === 'tank' ? ['坦克', '你先开怪。首领面前是扇形横扫，把它的脸转开别对着队友；小怪出来用群体技能和嘲讽拉住。'] : C.role === 'heal' ? ['治疗', '盯着左上的血条。点一下血条能指定加给谁，再点一下取消；不点就自动加给血最少的。'] : ['打断', '怪读条时技能键会亮「打断！」，按你的打断技能。首领的大招一半归你断，一半归队友断。'],
    ['掷点', '首领倒了会掉蓝装，用得上的人掷点，点数大的拿走。没掷到，下次你的点数 +10。'],
    ['团灭', '全倒了可以从这一关重来，不用从头打。'],
  ] : [
    ['左手', '按住屏幕左半边拖动，就是走路；松手就停。'],
    ['右手', '右下角是技能键，按下就放，按住不放会接着放。点一下怪能选它当目标。'],
    ['读条', '要读条的技能得站着不动，一走就断。'],
    ['任务', '营地里头上有「！」的人有任务，走过去点「对话」。右上的小地图上黄点是任务要去的地方。'],
    ['红线', '怪要放大招时地上会出红色范围，走出去就打不着你。血少了点药水，脱战几秒会自己回血。'],
  ];
  popup(kind === 'dg' ? '副本怎么打' : '怎么玩', rows.map(r => '<div class="tr"><b>' + r[0] + '</b><span>' + r[1] + '</span></div>').join(''), [{ t: '知道了', big: 1, fn: () => { try { localStorage.setItem('kh_tut_' + kind, '1') } catch (e) { } done() } }]);
}
/* —— 营地里的人：任务、买卖 —— */
function rewardText(Q) { const r = Q.rew, it = qRewardItem(CH, Q), a = []; if (r.xp) a.push('经验 ' + num(r.xp)); if (r.gold) a.push('<span class="gold">金币 ' + r.gold + '</span>'); if (r.pot) a.push('药水 ×' + r.pot); if (it) a.push(itName(it) + '<span class="dim">（' + itStats(ITEM[it]) + '）</span>'); return a.join('　') }
function openNpc(n) { NPC_ON = n; PAUSED = true; JOY.on = false; G.input.mx = G.input.my = 0; G.input.hold.fill(0); buildNpc(''); uiShow('npc'); sfx('open') }
function closeNpc() { NPC_ON = null; saveGame(); if (G) { syncHero(); PAUSED = false; ACC = 0; uiShow('') } else { buildCity(); uiShow('city') } }
function buildNpc(msg) {
  const n = NPC_ON, qs = n.id === 'vendor' ? [] : qAt(CH, n.id), seal = CH.fac === 'seal'; let h = '<h2 style="text-align:left;margin-bottom:2px">' + n.n + '</h2>';
  if (msg) h += '<div class="nq ok">' + msg + '</div>';
  for (const { Q, st } of qs) {
    const s = CH.q[Q.id], nd = qNeed(Q);
    h += '<div class="nq"><h4>' + Q.n + '<em' + (st === 'on' ? '' : ' class="y"') + '>' + (st === 'ready' ? '可以交了' : st === 'avail' ? '新任务' : nd > 1 ? s.n + ' / ' + nd : '进行中') + '</em></h4>' + (st === 'ready' ? '办妥了？好。' : seal ? Q.s : Q.t) + '<div class="rw">报酬：' + rewardText(Q) + '</div>' +
      (st === 'ready' ? '<div class="act"><button class="big" data-turn="' + Q.id + '">交任务</button></div>' : st === 'avail' ? '<div class="act"><button class="big" data-acc="' + Q.id + '">接下</button></div>' : '') + '</div>';
  }
  if (n.id === 'shop' || n.id === 'vendor') {
    const junk = CH.bag.filter(x => !isUp(CH, x)), jg = junk.reduce((a, x) => a + ITEM[x].price, 0), room = POT_MAX - CH.pot;
    h += '<div class="nq"><h4>买卖</h4>治疗药水：恢复三成半生命，45 秒能喝一瓶。<span class="gold">' + POT_PRICE + ' 金币</span>一瓶，最多带 ' + POT_MAX + ' 瓶。你有 ' + CH.pot + ' 瓶，<span class="gold">' + num(CH.gold) + ' 金币</span>。<div class="act"><button class="btn" data-buy="1"' + (room >= 1 && CH.gold >= POT_PRICE ? '' : ' disabled') + '>买 1 瓶</button><button class="btn" data-buy="5"' + (room >= 5 && CH.gold >= POT_PRICE * 5 ? '' : ' disabled') + '>买 5 瓶</button><button class="btn" data-sell="1"' + (junk.length ? '' : ' disabled') + '>卖掉背包里用不上的' + (junk.length ? '（' + junk.length + ' 件，+' + jg + ' 金币）' : '') + '</button></div></div>';
  }
  if (!qs.length && n.id !== 'shop' && n.id !== 'vendor') { const nx = QUEST.find(Q => Q.npc === n.id && !CH.qd[Q.id] && qState(CH, Q) === 'locked'); h += '<div class="nq dim">' + (nx && (!nx.pre || CH.qd[nx.pre]) ? '你还得再练练。' + nx.lv + ' 级再来找我。' : nx ? '先把手上的事办完。' : '这边没事了。往北看看吧。') + '</div>' }
  const B = $('#nbody'); B.innerHTML = h;
  for (const b of B.querySelectorAll('[data-acc]')) b.onclick = () => { const id = b.dataset.acc, Q = QBY[id]; qAccept(CH, id); sfx('quest'); if (Q.obj.k === 'talk') { const r = qTurnIn(CH, id); afterTurnIn(Q, r); buildNpc(turnMsg(Q, r)) } else buildNpc('接下了：' + Q.n) };
  for (const b of B.querySelectorAll('[data-turn]')) b.onclick = () => { const id = b.dataset.turn, Q = QBY[id], r = qTurnIn(CH, id); if (r) { afterTurnIn(Q, r); buildNpc(turnMsg(Q, r)) } };
  for (const b of B.querySelectorAll('[data-buy]')) b.onclick = () => { if (buyPot(CH, +b.dataset.buy)) sfx('coin'); buildNpc('') };
  for (const b of B.querySelectorAll('[data-sell]')) b.onclick = () => { const r = sellJunk(CH); sfx('coin'); buildNpc('卖了 ' + r.n + ' 件，得 ' + r.g + ' 金币。') };
}
function turnMsg(Q, r) { return '交了「' + Q.n + '」：' + (r.xp ? '经验 +' + num(r.xp) + '　' : '') + (r.gold ? '金币 +' + r.gold + '　' : '') + (r.pot ? '药水 +' + r.pot + '　' : '') + (r.item ? '得到 ' + itName(r.item) + (r.worn ? '（比身上的好，已换上）' : '') : '') + (r.up ? '<br><b class="gold">升到 ' + CH.lv + ' 级！</b>' + levelNote() : '') }
function levelNote() { const sk = CH.bar.filter(id => SK[id].lv === CH.lv).map(id => SK[id].n); return (sk.length ? '学会新技能：' + sk.join('、') + '。' : '') + (CH.lv >= 5 ? '得到 1 点天赋。' : '') }
function afterTurnIn(Q, r) { sfx(r.up ? 'levelup' : 'loot'); if (r.up && G) { syncHero(); G.player.hp = G.player.hpMax } }
/* —— 副本：掷点、通关、团灭 —— */
function rollHtml(rolls) {
  return rolls.map(r => { const it = ITEM[r.id]; return '<div class="lt"><canvas width="72" height="72" data-it="' + r.id + '"></canvas><div class="nm"><b class="q' + it.q + '">' + it.n + '</b><br><span class="dim">' + SLOT_N[it.slot] + (it.at ? ' · ' + AT_N[it.at] : it.wt ? ' · ' + WT_N[it.wt] : '') + ' · 装等 ' + it.il + '</span><br>' + itStats(it) + '</div><div class="rs">' + (r.greed ? '<span class="dim" style="flex-basis:100%">队里没人用得上，大家都掷：</span>' : '') +
    r.rolls.map((x, i) => '<span class="' + (i === r.win ? 'w' : x.pass ? 'p' : '') + '">' + (x.me ? '你' : x.n) + (x.pass ? '：' + x.pass : '<b>' + x.v + '</b>' + (x.bonus ? '<span class="dim">（含 +' + x.bonus + '）</span>' : '')) + '</span>').join('') +
    '<span style="flex-basis:100%" class="' + (r.won ? 'ok' : 'dim') + '">' + (r.won ? '你拿到了' + (r.worn ? '，比身上的好，已换上' : '，放进背包了') : r.win >= 0 ? r.rolls[r.win].n + ' 拿走了' : '没人要') + '</span></div></div>' }).join('');
}
function showRoll(boss, done) {
  const rolls = rollLoot(CH, boss, G.party); for (const r of rolls) if (r.won && r.up) { const i = CH.bag.lastIndexOf(r.id); if (i >= 0 && equip(CH, i)) r.worn = 1 }
  PAUSED = true; sfx('dice'); saveGame(); const lost = rolls.some(r => !r.won && r.rolls.some(x => x.me && x.v > 0) && !r.greed);
  popup(MOB[boss].n.split(' · ').pop() + ' 的掉落', rollHtml(rolls) + (lost && CH.pity ? '<div class="note dim">这次没掷到。下次用得上的装备，你的点数 +' + CH.pity + '。</div>' : ''), [{ t: '继续', big: 1, fn: () => { syncHero(); done() } }]);
  return rolls;
}
function showResult() {
  const P = G.player, t = G.t, mm = Math.floor(t / 60) + ' 分 ' + Math.floor(t % 60) + ' 秒', md = Math.max(1, ...G.party.map(u => u.dmg)), mh = Math.max(1, ...G.party.map(u => u.heal));
  const rows = '<div class="rh"><span></span><span>队员</span><span>每秒伤害</span><span>每秒治疗</span><span style="text-align:right">挨的伤害</span></div>' + G.party.map(u => '<div class="rr' + (u === P ? ' me' : '') + '"><i class="pip r-' + CLS[u.cls].role + '"></i><span class="nm">' + (u === P ? '你' : u.name) + ' · ' + CLS[u.cls].n + '</span><span class="bar"><b class="d" style="width:' + (u.dmg / md * 100).toFixed(1) + '%"></b><u>' + Math.round(u.dmg / Math.max(1, t)) + '</u></span><span class="bar"><b class="h" style="width:' + (u.heal / mh * 100).toFixed(1) + '%"></b><u>' + (u.heal > 0 ? Math.round(u.heal / Math.max(1, t)) : '') + '</u></span><span class="tk">' + num(u.taken) + '</span></div>').join('');
  const q = CH.q.q12 && CH.q.q12.n >= 1; CH.gold += 40; saveGame(); sfx('win');
  popup('星陨遗迹 · 打通了', '<div class="note" style="margin:-2px 0 8px">用时 ' + mm + (G.st.deaths ? '，倒了 ' + G.st.deaths + ' 人次' : '，没人倒下') + ' · <span class="gold">金币 +40</span>' + (G.st.hitZone ? ' · 你吃了 ' + G.st.hitZone + ' 次红圈' : ' · 红圈你一次都没吃') + '</div><div style="min-width:560px">' + rows + '</div>' + (q ? '<div class="note ok">任务「看守者」做完了，回营地找队长交。</div>' : ''), [{ t: '回主城', big: 1, fn: enterCity }, { t: '再打一趟', fn: () => enterDungeon() }], 'win');
}
function showWipe() { PAUSED = true; sfx('lose'); popup('团灭', '<div class="note">倒在了「' + G.stage.n + '」。可以从这一关重新来，前面打过的不用再打。</div>', [{ t: '再打这一关', big: 1, fn: () => { retryStage(G); G.ev.length = 0; afterStage(); PAUSED = false; ACC = 0; uiShow('') } }, { t: '离开副本', fn: enterCity }], 'lose') }
function showIdle(r, done) {
  const h = Math.floor(r.h), m = Math.round((r.h - h) * 60);
  popup('离线挂机', '<div class="note" style="font-size:13px">你不在的 ' + (h ? h + ' 小时 ' : '') + m + ' 分钟里，' + esc(CH.name) + ' 在营地附近自己打怪' + (r.h >= IDLE_MAX_H ? '（攒满 ' + IDLE_MAX_H + ' 小时了）' : '') + '：<br>' + (r.xp ? '经验 +' + num(r.xp) + (r.up ? '，<b class="gold">升到 ' + CH.lv + ' 级</b>' : '') + '　' : '') + '<span class="gold">金币 +' + r.gold + '</span>' + (r.items.length ? '<br>捡到：' + r.items.map(itName).join('、') : '') + '</div>', [{ t: '收下', big: 1, fn: done }]);
  sfx(r.up ? 'levelup' : 'loot');
}
