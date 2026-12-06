/* ================= 界面 ================= */
const $ = s => document.querySelector(s);
const now = () => Date.now();
let S = null, TAB = 'home', CH_VIEW = 0, SEL_MAIN = 0, SEL_LAND = { fire: 0, ice: 0, thunder: 0, wind: 0 };

/* ---------- 存档 ---------- */
function load() {
  try { const raw = localStorage.getItem(SAVE_KEY); if (raw) { const o = JSON.parse(raw); if (o && o.v === 2) { const base = newState(now()); S = Object.assign(base, o); S.set = Object.assign(base.set, o.set || {}); S.mats = Object.assign({ fire: 0, ice: 0, thunder: 0, wind: 0 }, o.mats || {}); S.land = Object.assign({ fire: 0, ice: 0, thunder: 0, wind: 0 }, o.land || {}); return true; } } } catch (e) { }
  S = newState(now()); return false;
}
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { } }
function exportCode() { return btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }
function importCode(code) { try { const o = JSON.parse(decodeURIComponent(escape(atob(code.trim())))); if (o && o.v === 2 && o.owned) { S = Object.assign(newState(now()), o); save(); return true; } } catch (e) { } return false; }

/* ---------- 小工具 ---------- */
function toast(html, ms = 2200) { const d = document.createElement('div'); d.innerHTML = html; $('#toast').appendChild(d); setTimeout(() => d.remove(), ms); }
function img(k, cls = '') { const o = S.owned[k]; return `<img src="${cardURL(k, { aw: o && o.aw })}" alt="${BK[k].n}" class="${cls}" draggable="false">`; }
function openSheet(html) { $('#sheetIn').innerHTML = `<button class="close" data-a="close" aria-label="关闭">×</button>` + html; $('#sheet').classList.add('on'); $('#sheetIn').scrollTop = 0; }
function closeSheet() { $('#sheet').classList.remove('on'); }
function matChip(m, n) { return `<span><i style="background:${MATS[m].col}"></i>${MATS[m].n} ${n}</span>`; }
function matsHTML() { return `<div class="mats">${MAT_KEYS.map(m => matChip(m, S.mats[m])).join('')}</div>`; }
// 小头像：把异兽或首领画进一个小圆里
const TOK = {};
function tokenURL(spec) {
  const key = (spec.boss || spec.k) + ':' + (spec.aw ? 1 : 0) + ':' + (spec.king ? 1 : 0) + ':' + (spec.phase || 1);
  if (TOK[key]) return TOK[key];
  const cv = document.createElement('canvas'); cv.width = cv.height = 112; const g = cv.getContext('2d');
  g.fillStyle = spec.boss ? '#ead8c4' : '#efe6d3'; g.fillRect(0, 0, 112, 112);
  const oc = c; c = g; g.save();
  if (spec.boss) { g.translate(56, 74); g.scale(-.72, .72); ARTB[spec.boss]({ phase: spec.phase || 1 }, 1); }
  else { const f = ART_FRAME[spec.k] || [0, 0, 1.2], sc = f[2] * .72; g.translate(56 - f[0] * sc * -1, 66 - f[1] * sc); g.scale(-sc, sc); drawUnitArt({ ...spec, king: false }, {}, 1); }
  g.restore(); c = oc;
  TOK[key] = cv.toDataURL(); return TOK[key];
}
function tokHTML(spec) { return `<div class="tok ${spec.boss ? 'boss' : ''} ${spec.aw ? 'aw' : ''}"><img src="${tokenURL(spec)}" alt="">${specName(spec)}<br><span class="sub">Lv${spec.lv}</span></div>`; }
function fmtPow(p) { return fmt(p); }

/* ---------- 顶栏、页签 ---------- */
function renderTop() {
  const need = lvExp(S.lv), pct = Math.min(100, S.exp / need * 100);
  $('#top').innerHTML = `<div class="lvb"><b>Lv${S.lv} <small>主角等级</small></b><div class="bar"><i style="width:${pct}%"></i></div></div>
    <span class="res" title="灵符：抽卡"><i class="f">符</i>${S.fu}</span>
    <span class="res" title="兽魂：兑换指定异兽"><i class="s">魂</i>${S.soul}</span>
    <button class="gear" data-a="set" aria-label="设置">设</button>`;
}
function pendTotal() { return Object.values(S.pend).reduce((a, b) => a + b, 0); }
function renderTabs() {
  refreshDaily(S, now());
  const idle = idlePending(S, now()), anyAw = Object.keys(S.owned).some(k => canAwaken(S, k));
  const dots = { home: idle.full || idle.fu > 0, beast: pendTotal() > 0 || anyAw, gacha: S.freeN > 0 || S.fu >= 10, main: false, chal: (landOpen(S) && S.tries >= 10) };
  const T = [['home', '居', '山居'], ['beast', '兽', '异兽'], ['gacha', '召', '召唤'], ['main', '征', '主线'], ['chal', '塔', '挑战']];
  $('#tabs').innerHTML = T.map(([k, ch, n]) => `<button data-tab="${k}" class="${TAB === k ? 'on' : ''}" aria-label="${n}"><b>${ch}</b>${n}${dots[k] && TAB !== k ? '<span class="dot"></span>' : ''}</button>`).join('');
}
function render() {
  renderTop(); renderTabs();
  const m = $('#main');
  if (TAB === 'home') m.innerHTML = pageHome();
  else if (TAB === 'beast') m.innerHTML = pageBeast();
  else if (TAB === 'gacha') m.innerHTML = pageGacha();
  else if (TAB === 'main') m.innerHTML = pageMain();
  else m.innerHTML = pageChal();
  if (TAB === 'home') HOME.start(); else HOME.stop();
  if (TAB === 'gacha') ALTAR.start(); else ALTAR.stop();
  if (TAB === 'main') drawScroll();
  save();
}

/* ---------- 山居 ---------- */
function idleHTML() {
  const p = idlePending(S, now()), r = idleRate(S);
  return `<div class="row"><span class="h">挂机</span><span class="sub grow">已攒 ${fmtDur(p.h * 3600)}${p.full ? '（满了）' : ''}，最多12小时</span><button class="btn sm ${p.exp + p.fu + p.mat > 0 ? 'pri' : ''}" data-a="claim" ${p.exp + p.fu + p.mat > 0 ? '' : 'disabled'}>收取</button></div>
    <div class="row" style="margin-top:5px;gap:12px;font-size:13.5px"><span>经验 <b class="num ok">+${fmt(p.exp)}</b></span><span>灵符 <b class="num ok">+${p.fu}</b></span><span>觉醒材料 <b class="num ok">+${p.mat}</b></span></div>
    <div class="sub" style="margin-top:3px">主线推得越远给得越多：现在每小时经验 ${fmt(r.exp)}、灵符 ${r.fu.toFixed(1)}、材料 ${r.mat.toFixed(1)}</div>`;
}
function guideLine() {
  if (!S.firstTen) return `<div class="guide" data-tab="gacha">一 <span>先去<b>召唤</b>：送你十张灵符，来一次十连</span></div>`;
  if (!S.main) return `<div class="guide" data-a="gomain">二 <span>去<b>主线</b>打 1-1。出战前可以排阵，也可以一键上阵</span></div>`;
  if (S.main < 3 && !S.tut.manual) return `<div class="guide">三 <span>战斗里右上角可以切<b>手动</b>：轮到你时自己选招、点敌人换目标</span></div>`;
  return '';
}
function pageHome() {
  refreshDaily(S, now());
  const nx = Math.min(S.main + 1, MAIN_N), info = mainInfo(nx), done = S.main >= MAIN_N;
  return `${guideLine()}
  <div class="home" id="home"><canvas id="homecv"></canvas><div class="ttl">山居</div><div class="hint">点一只异兽看看</div></div>
  <div class="panel" id="idle">${idleHTML()}</div>
  <div class="quick">
    <button data-tab="gacha"><i>召</i><span><b>每日免费抽</b><small>${S.freeN > 0 ? '还有 ' + S.freeN + ' 次' : '明天再来，会攒着'}</small></span></button>
    <button data-a="gochal" ${landOpen(S) ? '' : 'disabled'}><i style="background:var(--jade)">秘</i><span><b>秘境</b><small>${landOpen(S) ? '次数 ' + S.tries + ' / ' + NUM.tryCap : '主线 1-6 后开'}</small></span></button>
  </div>
  <div class="panel"><div class="row"><span class="h">觉醒材料</span><span class="grow"></span></div>${matsHTML()}</div>
  <button class="big-go" data-a="gomain" ${done ? 'disabled' : ''}><span class="paper"></span><span>${done ? '敬请期待' : '主线'}</span>${done ? '' : `<em><span class="num" style="font-size:12px">${info.code}</span> ${info.hill}</em>`}</button>`;
}
// 山居图：几只异兽在山居里走来走去
const HOME = (() => {
  let raf = 0, bg = null, bgW = 0, walkers = [];
  function paintBg(W, H) {
    const cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2; const g = cv.getContext('2d'); g.scale(2, 2);
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#ece6d4'); sky.addColorStop(1, '#e2d9c0'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    g.fillStyle = paperPattern(g); g.fillRect(0, 0, W, H);
    hills(g, W, H * .05, H * .3, 'rgba(90,120,110,.18)', 11, 1); hills(g, W, H * .18, H * .26, 'rgba(70,100,90,.26)', 12, .9);
    const gr = g.createLinearGradient(0, H * .38, 0, H * .46); gr.addColorStop(0, 'rgba(239,230,211,0)'); gr.addColorStop(.5, 'rgba(239,230,211,.7)'); gr.addColorStop(1, 'rgba(239,230,211,0)'); g.fillStyle = gr; g.fillRect(0, H * .38, W, H * .08);
    // 地
    g.fillStyle = '#d6ccb0'; g.fillRect(0, H * .5, W, H * .5); g.fillStyle = paperPattern(g); g.fillRect(0, H * .5, W, H * .5);
    // 溪水
    g.strokeStyle = 'rgba(79,140,160,.35)'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(W * .62, H * .5); g.bezierCurveTo(W * .7, H * .62, W * .55, H * .74, W * .7, H); g.stroke();
    // 亭子
    const px = W * .78, py = H * .52; g.fillStyle = '#3a2e24'; g.fillRect(px - 20, py - 26, 3, 26); g.fillRect(px + 17, py - 26, 3, 26); g.fillStyle = '#5a3a24'; g.fillRect(px - 24, py - 2, 48, 4);
    g.fillStyle = '#2a2420'; g.beginPath(); g.moveTo(px - 34, py - 24); g.quadraticCurveTo(px, py - 34, px + 34, py - 24); g.lineTo(px + 24, py - 40); g.quadraticCurveTo(px, py - 48, px - 24, py - 40); g.closePath(); g.fill(); g.fillRect(px - 1, py - 56, 2, 10);
    // 松
    const pine = (x, y, s) => { g.strokeStyle = '#3a2e24'; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 6 * s, y - 30 * s, x + 4 * s, y - 60 * s); g.stroke(); for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(40,70,55,${.75 - i * .08})`; g.beginPath(); g.ellipse(x + (i % 2 ? 10 : -8) * s, y - (20 + i * 10) * s, (16 - i) * s, 5 * s, (i % 2 ? .2 : -.2), 0, TAU); g.fill(); } };
    pine(W * .1, H * .62, 1); pine(W * .2, H * .55, .7);
    for (let i = 0; i < 30; i++) { const x = (i * 37 % W), y = H * .55 + (i * 23 % (H * .42)); g.strokeStyle = 'rgba(40,35,28,.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 2, y - 4, x + 1, y - 7); g.stroke(); }
    return cv;
  }
  function setup(W, H) {
    const ks = Object.keys(S.owned).sort((a, b) => BK[b].r - BK[a].r || (S.owned[b].at - S.owned[a].at)).slice(0, 7);
    walkers = ks.map((k, i) => ({ k, x: 30 + (i * 53) % (W - 60), y: H * .62 + (i % 3) * H * .12, v: (i % 2 ? 1 : -1) * (8 + (i * 7) % 10), face: i % 2 ? 1 : -1, pause: 0, t0: i * .7 }));
  }
  function frame(ts) {
    const cv = $('#homecv'); if (!cv) { raf = 0; return; }
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), W = r.width, H = r.height;
    if (cv.width !== Math.round(W * dpr)) { cv.width = W * dpr; cv.height = H * dpr; bg = null; }
    if (!bg || bgW !== W) { bg = paintBg(W, H); bgW = W; setup(W, H); }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.drawImage(bg, 0, 0, W, H);
    const t = ts / 1000, dt = 1 / 60;
    for (const w of walkers) { if (w.pause > 0) w.pause -= dt; else { w.x += w.v * dt; if (Math.random() < .004) w.pause = 1 + Math.random() * 2; if (w.x < 24 || w.x > W - 24) { w.v = -w.v; } w.face = w.v > 0 ? 1 : -1; } }
    const oc = c; c = g;
    for (const w of walkers.slice().sort((a, b) => a.y - b.y)) { g.save(); g.translate(w.x, w.y); const sc = .34 * (ART_SCALE[w.k] || 1); g.scale(w.face * sc, sc); drawBeast(w.k, { aw: S.owned[w.k] && S.owned[w.k].aw }, t + w.t0); g.restore(); }
    c = oc;
    raf = requestAnimationFrame(frame);
  }
  function pick(x, y) { let best = null, bd = 40; for (const w of walkers) { const d = Math.hypot(w.x - x, w.y - 12 - y); if (d < bd) { bd = d; best = w; } } return best && best.k; }
  return { start() { if (!raf) raf = requestAnimationFrame(frame); }, stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }, pick, reset() { bg = null; } };
})();

/* ---------- 异兽 ---------- */
function pageBeast() {
  const owned = Object.keys(S.owned).length;
  const list = BEASTS.slice().sort((a, b) => (!!S.owned[b.k] - !!S.owned[a.k]) || b.r - a.r || a.i - b.i);
  const grid = list.map(b => {
    const o = S.owned[b.k];
    if (o) { const p = S.pend[b.k] || 0, aw = canAwaken(S, b.k); return `<button class="card" data-card="${b.k}">${img(b.k)}${S.team.includes(b.k) ? '<span class="on">阵中</span>' : ''}${p ? `<span class="cp">升技能 ×${p}</span>` : aw ? '<span class="cp" style="background:var(--gold)">可觉醒</span>' : ''}</button>`; }
    return `<button class="card lock" data-card="${b.k}"><img src="${cardURL(b.k, { dim: 1 })}" alt=""><span class="nm">${b.n}</span></button>`;
  }).join('');
  return `<div class="panel"><div class="row"><span class="h">异兽</span><span class="sub grow">已收 ${owned} / ${BEASTS.length}。全队共用主角等级，新收的马上能上阵</span></div>
    <div class="sub" style="margin-top:4px">点一只看招式、觉醒、升技能。重复抽到的卡用来升技能。</div></div>
  <div class="panel"><div class="row"><span class="h">觉醒材料</span><span class="sub grow">秘境和挂机掉</span></div>${matsHTML()}</div>
  <div class="grid">${grid}</div>`;
}
function moveHTML(b, mi, lv, aw) {
  const m = b.mv[mi], lab = ['普攻', '技能', '绝招'][mi];
  const tags = (m.op ? `<span class="tg op">起手·${STA[m.op].n}</span>` : '') + (m.fin ? `<span class="tg fin">收招·${STA[m.fin].n}</span>` : '');
  const ex = mi === 1 ? `冷却${m.cd}回合` : mi === 2 ? '怒气满100' : '';
  return `<div class="mv"><b>${m.n}</b><span class="sub">${lab}${ex ? ' · ' + ex : ''}</span>${mi ? `<span class="lv">Lv${lv}</span>` : ''}${tags}<p>${m.d}${mi && lv > 1 ? `<span class="sub">（现在效果+${(lv - 1) * 10}%）</span>` : ''}${mi === 1 && lv >= 5 ? '<span class="sub">（满级：冷却-1）</span>' : ''}${mi === 2 && lv >= 5 ? '<span class="sub">（满级：放完留30怒气）</span>' : ''}</p></div>`;
}
function beastDetail(k) {
  const b = BK[k], o = S.owned[k];
  const st = unitStats({ k, lv: S.lv, aw: o && o.aw });
  const p = S.pend[k] || 0, cost = NUM.awCost[b.r], have = S.mats[b.mat];
  openSheet(`<div class="detail"><div class="card">${o ? img(k) : `<img src="${cardURL(k, { dim: 1 })}">`}</div><div class="info">
    <div class="nm">${b.n}</div><div class="py">${b.py}</div>
    <div style="margin-top:6px;display:flex;gap:4px;flex-wrap:wrap"><span class="tag">${RAR[b.r].n}</span><span class="tag">${b.role}</span><span class="tag">${JING[b.jing]}</span><span class="tag">速度 ${b.spd}</span></div>
    ${o ? '' : '<div class="sub" style="margin-top:6px">还没收到，召唤里能抽到。</div>'}
  </div></div>
  <div class="stats"><div><b>${fmt(st.hp)}</b>生命</div><div><b>${fmt(st.atk)}</b>攻击</div><div><b>${fmt(st.def)}</b>防御</div><div><b>${st.spd}</b>速度</div></div>
  ${moveHTML(b, 0, 1)}${moveHTML(b, 1, o ? o.sl : 1)}${moveHTML(b, 2, o ? o.ul : 1)}
  ${o && p ? `<div class="awbox" style="border-color:var(--red);background:rgba(179,57,43,.06)"><div class="row"><b style="font:18px var(--T)">升技能</b><span class="sub grow">有 ${p} 张重复卡，每张升一级，升哪个你定</span></div>
    <div class="row" style="margin-top:6px"><button class="btn grow" data-a="upsl" data-k="${k}" ${o.sl >= 5 ? 'disabled' : ''}>升${b.mv[1].n}（Lv${o.sl}）</button><button class="btn red grow" data-a="upul" data-k="${k}" ${o.ul >= 5 ? 'disabled' : ''}>升${b.mv[2].n}（Lv${o.ul}）</button></div></div>` : ''}
  <div class="awbox"><div class="row"><b style="font:18px var(--T)">觉醒</b><span class="sub grow">${o && o.aw ? '已觉醒' : `要 ${cost} 个${MATS[b.mat].n}（有 ${have}），${MATS[b.mat].land}秘境里掉`}</span>
    ${o && !o.aw ? `<button class="btn sm ${canAwaken(S, k) ? 'pri' : ''}" data-a="awaken" data-k="${k}" ${canAwaken(S, k) ? '' : 'disabled'}>觉醒</button>` : ''}</div>
    <div class="sub" style="margin-top:4px">觉醒后生命、攻击、防御+20%，换觉醒形象，还有：${b.aw}</div></div>
  <div class="yuan">${b.yuan}</div>`);
}

/* ---------- 召唤 ---------- */
function pageGacha() {
  refreshDaily(S, now());
  const left60 = NUM.pity60 - S.p60, left10 = NUM.pity10 - S.p10, byR = r => BEASTS.filter(b => b.r === r).length;
  const ex = BEASTS.filter(b => !S.owned[b.k] || skillRoom(S, b.k) > 0).sort((a, b) => b.r - a.r);
  return `<div class="altar"><canvas id="altar"></canvas>
    <div class="pool"><b>山海图录</b><br>${BEASTS.length} 只：神${byR(2)} 灵${byR(1)} 凡${byR(0)}<br>神兽 3% · 灵兽 20% · 凡兽 77%</div>
    <div class="pity">再抽 <b>${left60}</b> 次必得神兽<br>${left10 <= 1 ? '下一抽必得灵兽以上' : '十抽之内必得灵兽'}</div></div>
  ${S.freeN > 0 ? `<button class="btn red free" data-a="free">每日免费一抽 <small>还有 ${S.freeN} 次</small></button>` : `<button class="btn free" disabled>每日免费一抽 <small>明天再来，不来也会攒着（最多3次）</small></button>`}
  <div class="pulls"><button class="btn" data-a="p1" ${S.fu >= 1 ? '' : 'disabled'}>单抽<small>1 张灵符</small></button><button class="btn pri" data-a="p10" ${S.fu >= 10 ? '' : 'disabled'}>十连<small>10 张灵符</small></button></div>
  <div class="panel"><div class="sub">抽到重复的：用来升技能（技能、绝招各升到5级）。都升满了再抽到，变成兽魂：凡兽5、灵兽15、神兽50。</div></div>
  <div class="panel"><div class="row"><span class="h">兽魂兑换</span><span class="sub grow">有 <b>${S.soul}</b> 兽魂</span></div>
    ${S.soul <= 0 ? '<div class="sub" style="margin-top:4px">攒够了可以换指定的异兽：凡兽20、灵兽60、神兽200。</div>' : `<div class="soul">${ex.slice(0, 10).map(b => { const cst = NUM.soulCost[b.r]; return `<button data-a="soul" data-k="${b.k}" ${S.soul >= cst ? '' : 'disabled'}><span class="card ${S.owned[b.k] ? '' : 'lock'}">${S.owned[b.k] ? img(b.k) : `<img src="${cardURL(b.k, { dim: 1 })}">`}</span>${cst} 魂</button>`; }).join('')}</div>`}</div>`;
}
const ALTAR = (() => {
  let raf = 0;
  function frame(ts) {
    const cv = $('#altar'); if (!cv) { raf = 0; return; }
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== Math.round(r.width * dpr)) { cv.width = r.width * dpr; cv.height = r.height * dpr; }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); const W = r.width, H = r.height, t = ts / 1000;
    g.fillStyle = '#2a241e'; g.fillRect(0, 0, W, H);
    const gr = g.createRadialGradient(W / 2, H * .45, 10, W / 2, H * .45, H * .7); gr.addColorStop(0, 'rgba(195,154,58,.35)'); gr.addColorStop(1, 'rgba(195,154,58,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.save(); g.globalAlpha = .5; hills(g, W, H * .62, H * .3, 'rgba(120,100,70,.35)', 5, .9); g.restore();
    drawFu(g, W / 2, H * .4 + Math.sin(t * 1.6) * 4, .82, Math.sin(t * .9) * .04, t);
    for (let i = 0; i < 14; i++) { const ph = (t * .25 + i * .137) % 1, x = W / 2 + Math.sin(i * 7.3 + t) * 60 * (1 - ph), y = H * .78 - ph * H * .7; g.fillStyle = `rgba(242,200,121,${(1 - ph) * .7})`; g.beginPath(); g.arc(x, y, 1.4, 0, TAU); g.fill(); }
    raf = requestAnimationFrame(frame);
  }
  return { start() { if (!raf) raf = requestAnimationFrame(frame); }, stop() { if (raf) cancelAnimationFrame(raf); raf = 0; } };
})();
function drawFu(g, x, y, sc, rot, t, burn = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc);
  const W = 54, H = 150;
  if (burn > 0) { g.beginPath(); g.rect(-W, -H / 2 - 20, W * 2, H * (1 - burn) + 20); g.clip(); }
  g.shadowColor = 'rgba(242,200,121,.7)'; g.shadowBlur = 18; g.fillStyle = '#e8c96a'; g.fillRect(-W / 2, -H / 2, W, H); g.shadowBlur = 0;
  g.fillStyle = 'rgba(160,110,30,.18)'; for (let i = 0; i < 30; i++) g.fillRect(-W / 2 + (i * 17 % W), -H / 2 + (i * 31 % H), 1.2, 6);
  g.strokeStyle = '#a3241a'; g.lineWidth = 1.5; g.strokeRect(-W / 2 + 4, -H / 2 + 4, W - 8, H - 8);
  g.fillStyle = '#a3241a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '30px ' + FONT_T;
  g.fillText('山', 0, -H / 2 + 30); g.fillText('海', 0, -H / 2 + 62); g.fillText('契', 0, -H / 2 + 94);
  g.strokeStyle = '#a3241a'; g.lineWidth = 1.4; g.beginPath(); for (let i = 0; i < 3; i++) { g.moveTo(-14, H / 2 - 36 + i * 4); g.quadraticCurveTo(0, H / 2 - 42 + i * 4, 14, H / 2 - 36 + i * 4); } g.stroke();
  g.fillStyle = '#a3241a'; g.fillRect(-9, H / 2 - 26, 18, 18); g.fillStyle = '#e8c96a'; g.font = '11px ' + FONT_T; g.fillText('敕', 0, H / 2 - 17);
  if (burn > 0) { const ey = -H / 2 + H * (1 - burn); const gr = g.createLinearGradient(0, ey - 8, 0, ey + 2); gr.addColorStop(0, 'rgba(40,20,10,0)'); gr.addColorStop(1, 'rgba(40,20,10,.9)'); g.fillStyle = gr; g.fillRect(-W / 2, ey - 8, W, 10); for (let i = 0; i < 8; i++) { const fx = -W / 2 + i * W / 7, fh = 8 + Math.sin(t * 20 + i * 2) * 5; g.fillStyle = i % 2 ? 'rgba(232,134,46,.9)' : 'rgba(200,64,42,.9)'; g.beginPath(); g.moveTo(fx - 5, ey); g.quadraticCurveTo(fx, ey + fh, fx + 5, ey); g.fill(); } }
  g.restore();
}

/* ---------- 主线 ---------- */
const NODE_DX = 86;
function nodePos(j) { return [50 + (j - 1) * NODE_DX, 96 + Math.sin(j * 1.3) * 42]; }
function pageMain() {
  const curCh = Math.min(Math.floor(S.main / PER_CH), CHAPTERS.length - 1);
  if (CH_VIEW > curCh) CH_VIEW = curCh;
  const ch = CHAPTERS[CH_VIEW], base = CH_VIEW * PER_CH;
  const next = S.main + 1;
  if (!SEL_MAIN || SEL_MAIN > next || Math.floor((SEL_MAIN - 1) / PER_CH) !== CH_VIEW) SEL_MAIN = Math.min(next, base + PER_CH);
  const nodes = Array.from({ length: PER_CH }, (_, x) => {
    const i = base + x + 1, info = mainInfo(i), [px, py] = nodePos(x + 1);
    const cls = i <= S.main ? 'done' : i === next ? 'now' : 'lock';
    return `<button class="node ${cls} ${info.kind === 'boss' ? 'b' : info.kind === 'elite' ? 'e' : ''} ${i === SEL_MAIN ? 'sel' : ''}" style="left:${px}px;top:${py}px" data-main="${i}" ${i > next ? 'disabled' : ''}>${info.kind === 'boss' ? '首' : info.kind === 'elite' ? '精' : info.j}<small>${info.hill}</small></button>`;
  }).join('');
  const W = 50 + (PER_CH - 1) * NODE_DX + 60;
  const sel = SEL_MAIN, si = mainInfo(sel), team = mainTeam(sel), ep = teamPowerOf(team), tp = teamPower(S), ratio = tp / ep;
  const word = ratio >= 1.15 ? ['稳', 'ok'] : ratio >= .9 ? ['有点悬', 'warn'] : ['很难', 'bad'];
  const done = sel <= S.main;
  return `<div class="chtabs">${CHAPTERS.map((c2, i) => `<button class="${i === CH_VIEW ? 'on' : ''}" data-ch="${i}" ${i > curCh ? 'disabled' : ''}>${['一', '二', '三'][i]} · ${c2.n}</button>`).join('')}</div>
  <div class="scroll" id="scroll"><div class="in" style="width:${W}px"><canvas id="scv" style="width:${W}px"></canvas>${nodes}</div></div>
  <div class="panel"><div class="row"><span class="h"><span class="num" style="font-size:18px">${si.code}</span> ${si.hill}</span><span class="sub grow">${si.kind === 'boss' ? '首领' : si.kind === 'elite' ? '精英' : ''}${done ? ' · 已通过' : ''}</span><span class="sub">敌方战力 <b class="num">${fmt(ep)}</b></span></div>
    <div class="enemy">${team.map(tokHTML).join('')}</div>
    ${mainTip(sel) ? `<div class="tip">${mainTip(sel)}</div>` : ''}
    <div class="row" style="margin-top:6px"><span class="sub grow">我方战力 <b class="num">${fmt(tp)}</b> <span class="${word[1]}">· ${word[0]}</span></span>
    ${done ? '<span class="sub">已经打过了</span>' : `<button class="btn red" data-a="bz" data-mode="main">布阵出战</button>`}</div>
    ${done ? '' : `<div class="sub" style="margin-top:4px">首通奖励：经验 ${fmt(stageExp(sel))}、灵符 ${mainFu(sel)}${si.kind === 'boss' ? '，另送10张灵符和一只' + BK[si.ch.gift].n : ''}</div>`}</div>`;
}
const SCROLL_CACHE = {};
function drawScroll() {
  const cv = $('#scv'); if (!cv) return; const W = parseInt(cv.style.width), H = 190, key = CH_VIEW + ':' + W;
  if (!SCROLL_CACHE[key]) {
    const p = document.createElement('canvas'); p.width = W * 2; p.height = H * 2; const g = p.getContext('2d'); g.scale(2, 2);
    const S2 = SCENE_COL[CHAPTERS[CH_VIEW].scene];
    g.fillStyle = '#ebe3cc'; g.fillRect(0, 0, W, H); g.fillStyle = paperPattern(g); g.fillRect(0, 0, W, H);
    hills(g, W, 0, 70, S2.far, CH_VIEW * 7 + 1, 1); hills(g, W, 30, 60, S2.mid, CH_VIEW * 7 + 2, .8); hills(g, W, 110, 60, S2.near.replace(/[\d.]+\)$/, '.18)'), CH_VIEW * 7 + 3, .6);
    // 路：一条淡墨小径连起节点
    g.strokeStyle = 'rgba(90,70,50,.35)'; g.lineWidth = 4; g.setLineDash([2, 6]); g.lineCap = 'round'; g.beginPath();
    for (let j = 1; j <= PER_CH; j++) { const [x, y] = nodePos(j); if (j === 1) g.moveTo(x, y); else { const [x0, y0] = nodePos(j - 1); g.quadraticCurveTo((x0 + x) / 2, (y0 + y) / 2 + 20, x, y); } } g.stroke(); g.setLineDash([]);
    g.strokeStyle = 'rgba(90,70,50,.6)'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, H); g.moveTo(W, 0); g.lineTo(W, H); g.stroke();
    SCROLL_CACHE[key] = p;
  }
  cv.width = W * 2; cv.height = H * 2; cv.getContext('2d').drawImage(SCROLL_CACHE[key], 0, 0);
  const sc = $('#scroll'), [nx] = nodePos(((SEL_MAIN - 1) % PER_CH) + 1); sc.scrollLeft = Math.max(0, nx - sc.clientWidth / 2);
}

/* ---------- 挑战：不周山、秘境 ---------- */
function pageChal() {
  refreshDaily(S, now());
  const tOpen = towerOpen(S), f = Math.min(S.tower + 1, TOWER_N), tt = towerTeam(f), tdone = S.tower >= TOWER_N;
  const tower = `<div class="panel"><div class="row"><span class="h">不周山</span><span class="sub grow">${tOpen ? `第 ${S.tower} / ${TOWER_N} 层` : '打完主线第一章后开放'}</span></div>
    ${tOpen ? `${tdone ? '<div class="sub" style="margin-top:6px">山顶到了。更高的地方，以后再开。</div>' : `<div class="row" style="margin-top:6px"><span>第 <b class="num">${f}</b> 层${TOWER_BOSS[f] ? ' · 首领' : ''}</span><span class="sub grow" style="text-align:right">敌方战力 <b class="num">${fmt(teamPowerOf(tt))}</b>　我方 <b class="num">${fmt(teamPower(S))}</b></span></div>
      <div class="enemy">${tt.map(tokHTML).join('')}</div><div class="tip">${towerTip(f)}</div>
      <div class="row"><span class="sub grow">首通：灵符 ${TOWER_BOSS[f] ? 10 : 1}${TOWER_BOSS[f] ? '，另有10个觉醒材料' : ''}</span><button class="btn red" data-a="bz" data-mode="tower">布阵挑战</button></div>`}` : ''}</div>`;
  const lands = LANDS.map((L, li) => {
    const cl = S.land[L.k], sel = SEL_LAND[L.k] || Math.min(cl + 1, LAND_N);
    return `<div class="land"><h4><i style="background:${MATS[L.mat].col}"></i>${L.n}<span class="sub" style="font:12px var(--B)">掉${MATS[L.mat].n}</span></h4>
      <div class="sub">已到第 ${cl} 层 · 选：第${sel}层（Lv${landLv(sel)}，掉${landDrop(sel)}个）</div>
      <div class="lvl">${Array.from({ length: LAND_N }, (_, x) => `<button class="${x + 1 <= cl ? 'done' : ''} ${x + 1 === sel ? 'sel' : ''}" data-land="${li}" data-l="${x + 1}" ${x + 1 > cl + 1 ? 'disabled' : ''}>${x + 1}</button>`).join('')}</div>
      <div class="row" style="margin-top:6px"><button class="btn" data-a="sweep" data-li="${li}" ${cl && S.tries > 0 ? '' : 'disabled'}>扫荡</button><button class="btn pri" data-a="bz" data-mode="land" data-li="${li}" data-l="${sel}" ${S.tries > 0 ? '' : 'disabled'}>挑战</button></div></div>`;
  }).join('');
  return `${tower}
  <div class="panel"><div class="row"><span class="h">秘境</span><span class="sub grow">${landOpen(S) ? `次数 <b>${S.tries}</b> / ${NUM.tryCap}，每天+${NUM.tryDay}，不上线会攒着` : '主线 1-6 之后开放'}</span></div>
    ${landOpen(S) ? `<div class="sub" style="margin-top:3px">打过的层可以扫荡，一点就拿奖励，扣一次次数。守在里面的是秘境之主。</div>` : ''}</div>
  ${landOpen(S) ? `<div class="lands">${lands}</div>` : ''}`;
}

/* ---------- 布阵（出战前） ---------- */
let BZ = null;
function openBZ(mode, li, L) {
  let enemy, title;
  if (mode === 'main') { enemy = mainTeam(SEL_MAIN); title = mainInfo(SEL_MAIN).code + ' ' + mainInfo(SEL_MAIN).hill; }
  else if (mode === 'tower') { enemy = towerTeam(S.tower + 1); title = '不周山 第' + (S.tower + 1) + '层'; }
  else { enemy = landTeam(li, L); title = LANDS[li].n + ' 第' + L + '层'; }
  BZ = { mode, li, L, enemy, title, sel: BZ && BZ.mode === mode ? BZ.sel : -1 };
  renderBZ();
}
function renderBZ() {
  const lbl = ['前排', '前排', '后排', '后排', '后排'];
  const slots = S.team.map((k, i) => `<button class="slot ${k ? '' : 'empty'} ${BZ.sel === i ? 'sel' : ''}" data-bzslot="${i}" aria-label="${lbl[i]}">${k ? img(k) : '<span class="lb">空</span>'}</button>`).join('');
  const ks = Object.keys(S.owned).sort((a, b) => beastPower(S, b) - beastPower(S, a));
  const row = ks.map(k => `<button class="card ${S.team.includes(k) ? 'in' : ''}" data-bzcard="${k}">${img(k)}</button>`).join('');
  const tp = teamPower(S), ep = teamPowerOf(BZ.enemy);
  openSheet(`<div class="h" style="margin-bottom:4px">${BZ.title.replace(/^(\d+-\d+)/, '<span class="num" style="font-size:18px">$1</span>')}</div>
    <div class="sub">敌阵</div><div class="enemy">${BZ.enemy.map(tokHTML).join('')}</div>
    <div class="row"><span class="h" style="font-size:20px">我方阵容</span><span class="sub grow">${BZ.sel >= 0 ? '点下面一只放进这一格；再点这一格就空出来' : '点一格，再点下面的异兽'}</span><button class="btn sm" data-a="bzauto">一键上阵</button></div>
    <div class="slotl"><span>前排</span><span>前排</span><span>后排</span><span>后排</span><span>后排</span></div><div class="bz-team">${slots}</div>
    <div class="bz-row">${row}</div>
    <div class="row" style="margin-top:4px"><span class="sub grow">战力 我方 <b class="num">${fmt(tp)}</b> · 敌方 <b class="num">${fmt(ep)}</b></span>
      <div class="mode"><button class="${S.set.manual ? '' : 'on'}" data-a="mode" data-v="0">自动</button><button class="${S.set.manual ? 'on' : ''}" data-a="mode" data-v="1">手动</button></div></div>
    <button class="btn red" style="width:100%;margin-top:10px;min-height:52px;font-size:24px" data-a="go">开战</button>`);
}

/* ---------- 设置 ---------- */
function openSettings() {
  const sw = (k, on) => `<button class="sw ${on ? 'on' : ''}" data-a="sw" data-k="${k}" role="switch" aria-checked="${!!on}"></button>`;
  openSheet(`<div class="h" style="margin-bottom:6px">设置</div>
    <div class="setrow"><label>音效</label>${sw('sfx', S.set.sfx)}</div>
    <div class="setrow"><label>配乐<small>五声音阶即兴，山居、战斗、首领各一种</small></label>${sw('bgm', S.set.bgm)}</div>
    <div class="setrow"><label>音量</label><input type="range" min="0" max="1" step=".05" value="${S.set.vol ?? .5}" data-a="vol"></div>
    <div class="setrow"><label>挂机加速 ×30<small>试玩用：1分钟当半小时。正式玩请关掉</small></label>${sw('fast', S.set.fast)}</div>
    <div class="setrow"><label>存档码<small>换手机或清缓存前先复制下来</small></label><button class="btn sm" data-a="exp">复制</button><button class="btn sm" data-a="imp">粘贴</button></div>
    <div class="setrow"><label>从头再来</label><button class="btn sm" data-a="reset" style="color:var(--red)">清空</button></div>
    <div class="sub" style="font-size:13px;line-height:1.75;margin-top:8px">· 主线一关一关推，推得越远，挂机给得越多。<br>· 全队共用主角等级，挂机和打关都涨。<br>· 战斗按速度轮流出手。普攻随时用，技能有冷却，绝招要攒满怒气。<br>· 先「起手」挂状态，再用「收招」吃掉换大伤害：灼烧引燃、冰冻碎冰、中毒毒发、破甲和眩晕必暴击。<br>· 重复的卡升技能；秘境刷材料觉醒。</div>
    <div class="sub" style="text-align:center;margin:8px 0">山海契 · 第二版试玩</div>`);
}
