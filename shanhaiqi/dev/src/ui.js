/* ================= 界面 ================= */
const $ = s => document.querySelector(s);
const now = () => Date.now();
let S = null, TAB = 'home', SEL_SLOT = -1;

/* ---------- 存档 ---------- */
function load() {
  try { const raw = localStorage.getItem(SAVE_KEY); if (raw) { const o = JSON.parse(raw); if (o && o.v === 1) { S = Object.assign(newState(now()), o); S.set = Object.assign(newState(0).set, o.set || {}); return true; } } } catch (e) { }
  S = newState(now()); return false;
}
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { } }
function exportCode() { return btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }
function importCode(code) { try { const o = JSON.parse(decodeURIComponent(escape(atob(code.trim())))); if (o && o.v === 1 && o.owned) { S = Object.assign(newState(now()), o); save(); return true; } } catch (e) { } return false; }

/* ---------- 小工具 ---------- */
function toast(html, ms = 2200) { const d = document.createElement('div'); d.innerHTML = html; $('#toast').appendChild(d); setTimeout(() => d.remove(), ms); }
function img(k, star, cls = '') { return `<img src="${cardURL(k, star)}" alt="${BK[k].n}" class="${cls}" draggable="false">`; }
function stageTitle(s) { const i = stageInfo(Math.min(s, MAX_STAGE)); return { ch: i.ch.n, n: `第${cnNum(i.j)}关`, hill: i.hill, kind: i.kind }; }
function inTeam(k) { return S.team.indexOf(k); }
function openSheet(html) { $('#sheetIn').innerHTML = `<button class="close" data-a="close" aria-label="关闭">×</button>` + html; $('#sheet').classList.add('on'); }
function closeSheet() { $('#sheet').classList.remove('on'); }

/* ---------- 顶栏、页签 ---------- */
function renderTop() {
  $('#top').innerHTML = `<div class="lv"><span class="num">Lv${S.lv}</span><small>契约等级</small></div>
    <span class="res" title="灵气：升契约等级"><i class="q">气</i>${fmt(S.lq)}</span>
    <span class="res" title="灵符：抽卡"><i class="f">符</i>${S.fu}</span>
    <span class="res" title="兽魂：兑换指定异兽"><i class="s">魂</i>${S.soul}</span>`;
}
function renderTabs() {
  refreshFree(S, now());
  const idle = idlePending(S, now());
  const dots = { home: canLevel(S) || idle.full, beast: false, gacha: S.freeN > 0 || S.fu >= 10, set: false };
  const T = [['home', '征', '出征'], ['beast', '兽', '异兽'], ['gacha', '召', '召唤'], ['set', '设', '设置']];
  $('#tabs').innerHTML = T.map(([k, c, n]) => `<button data-tab="${k}" class="${TAB === k ? 'on' : ''}" aria-label="${n}"><b>${c}</b>${n}${dots[k] && TAB !== k ? '<span class="dot"></span>' : ''}</button>`).join('');
}
function render() {
  renderTop(); renderTabs();
  const m = $('#main');
  if (TAB === 'home') m.innerHTML = pageHome();
  else if (TAB === 'beast') m.innerHTML = pageBeast();
  else if (TAB === 'gacha') m.innerHTML = pageGacha();
  else m.innerHTML = pageSet();
  if (TAB === 'home') drawBanner();
  if (TAB === 'gacha') ALTAR.start(); else ALTAR.stop();
  save();
}

/* ---------- 出征页 ---------- */
function guideLine() {
  if (!S.firstTen) return `<div class="guide" data-tab="gacha">一 <span>先去<b>召唤</b>：送你十张灵符，来一次十连</span></div>`;
  if (!S.tut.team) return `<div class="guide" data-tab="beast">二 <span>去<b>异兽</b>页点「一键上阵」，把新来的异兽排进阵容</span></div>`;
  if (!S.wins) return `<div class="guide">三 <span>点最下面的<b>出征</b>，打第一关</span></div>`;
  return '';
}
function idleHTML() {
  const p = idlePending(S, now());
  const fuLeft = (1 - (p.fuF % 1)) * NUM.idleFuHr * HOUR / (S.set.fast ? 30 : 1);
  return `<svg class="ico" viewBox="0 0 46 52" aria-hidden="true"><path d="M8 40h30l-3 9H11z" fill="#3a2e24"/><rect x="5" y="36" width="36" height="5" rx="2" fill="#5a4636"/>
    ${[14, 23, 32].map((x, i) => `<line x1="${x}" y1="36" x2="${x}" y2="${12 + i * 3}" stroke="#8a3a2a" stroke-width="1.6"/><circle cx="${x}" cy="${12 + i * 3}" r="1.6" fill="#e8862e"/><path d="M${x} ${10 + i * 3}c-3-4 3-6 0-10" stroke="rgba(28,25,21,.3)" fill="none" stroke-width="1"><animate attributeName="d" dur="${3 + i}s" repeatCount="indefinite" values="M${x} ${10 + i * 3}c-3-4 3-6 0-10;M${x} ${10 + i * 3}c3-4 -3-6 0-10;M${x} ${10 + i * 3}c-3-4 3-6 0-10"/></path>`).join('')}</svg>
    <div class="txt"><b>挂机</b> <span class="sub">已攒 ${fmtDur(p.h * 3600)}${p.full ? '（满了）' : ''} / 最多12小时</span><br>
    灵气 <b class="ok num">+${fmt(p.lq)}</b>　灵符 <b class="num ${p.fu ? 'ok' : ''}">+${p.fu}</b> <span class="sub">${p.fu ? '' : '（下一张 ' + fmtDur(fuLeft / 1000) + '）'}</span><br>
    <span class="sub">每小时 ${fmt(idleRate(S))} 灵气，每2小时 1 张灵符</span></div>
    <button class="btn sm ${p.lq + p.fu > 0 ? 'pri' : ''}" data-a="claim" ${p.lq + p.fu > 0 ? '' : 'disabled'}>收取</button>`;
}
function pageHome() {
  const done = S.cleared >= MAX_STAGE, s = Math.min(S.cleared + 1, MAX_STAGE), T = stageTitle(s), info = stageInfo(s);
  const tp = teamPower(S), ep = enemyPower(s), ratio = tp / ep;
  const cls = ratio >= 1.1 ? 'ok' : ratio >= .85 ? 'warn' : 'bad', word = ratio >= 1.1 ? '稳' : ratio >= .85 ? '有点悬' : '很难';
  const track = Array.from({ length: PER_CH }, (_, i) => { const st = info.ci * PER_CH + i + 1, k = stageInfo(st).kind; return `<i class="${st <= S.cleared ? 'done' : st === s && !done ? 'now' : ''} ${k === 'boss' ? 'b' : k === 'elite' ? 'e' : ''}"></i>`; }).join('');
  const col = slots => slots.map(i => S.team[i] ? `<div class="mini">${img(S.team[i], S.owned[S.team[i]].star)}</div>` : `<div class="mini empty"></div>`).join('');
  const cost = lvCost(S.lv), pct = Math.min(100, S.lq / cost * 100);
  return `${guideLine()}
  <div class="banner"><canvas id="bn"></canvas><div class="ttl">${done ? `<b>${T.ch}</b><small>已经走完</small>` : `<b>${T.hill}</b><small>${T.ch} · ${T.n}</small>`}</div>
    ${!done && info.kind !== 'norm' ? `<div class="seal">${info.kind === 'boss' ? '首领' : '精英'}</div>` : ''}<div class="track">${track}</div></div>
  <div class="panel idle" id="idle">${idleHTML()}</div>
  <div class="panel"><div class="row"><span class="h">阵容</span><span class="sub grow">前排挨打，后排输出</span><button class="btn sm" data-tab="beast">换阵容</button></div>
    <div class="team5" style="margin-top:4px"><div class="col" data-l="后排">${col([2, 3, 4])}</div><div class="col" data-l="前排">${col([0, 1])}</div></div>
    <div class="pw"><span>我方战力 <b class="num">${fmt(tp)}</b></span>${done ? '' : `<span>本关敌方 <b class="num">${fmt(ep)}</b> <span class="${cls}">· ${word}</span></span>`}</div></div>
  <div class="panel"><div class="row"><span class="h">契约等级</span><span class="num grow" style="font-size:17px">Lv${S.lv}</span>
    <button class="btn sm ${canLevel(S) ? 'pri' : ''}" data-a="lv1" ${canLevel(S) ? '' : 'disabled'}>升一级</button><button class="btn sm" data-a="lvmax" ${canLevel(S) ? '' : 'disabled'}>升满</button></div>
    <div class="row" style="margin-top:6px"><div class="bar grow"><i style="width:${pct}%"></i></div><span class="sub">灵气 ${fmt(S.lq)} / ${fmt(cost)}　全队一起升</span></div></div>
  <button class="big-go" data-a="fight" ${done ? 'disabled' : ''}><span class="paper"></span><span>${done ? '敬请期待' : '出征'}</span>${done ? '' : `<em>${T.n}</em>`}</button>`;
}
function drawBanner() {
  const cv = $('#bn'); if (!cv) return; const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = r.width * dpr; cv.height = r.height * dpr; const g = cv.getContext('2d'); g.scale(dpr, dpr);
  const s = Math.min(S.cleared + 1, MAX_STAGE), info = stageInfo(s), kind = info.kind === 'boss' ? 'boss' : info.ch.scene;
  g.drawImage(sceneCanvas(kind, 360, 150), 0, 0, r.width, r.width * 150 / 360);
  // 下一关领头的妖物，淡淡地画在雾里
  const lead = enemyTeam(s)[0]; const oc = c; c = g; g.save(); g.globalAlpha = .55; g.translate(r.width * .7, 98); g.scale(-.75 * (lead.boss ? 1.25 : 1), .75 * (lead.boss ? 1.25 : 1)); ART[lead.k]({}, 1.2); g.restore(); c = oc;
}

/* ---------- 异兽页 ---------- */
function pageBeast() {
  const bd = bondOf(S.team), dx = dexBonus(S), owned = Object.keys(S.owned).length, pool = new Set(poolKeys(S));
  const lbl = ['前排', '前排', '后排', '后排', '后排'];
  const slots = S.team.map((k, i) => `<button class="slot ${k ? '' : 'empty'} ${SEL_SLOT === i ? 'sel' : ''}" data-slot="${i}" aria-label="${lbl[i]}${k ? '：' + BK[k].n : '：空'}">${k ? img(k, S.owned[k].star) : '<span class="lb">空</span>'}</button>`).join('');
  const list = BEASTS.slice().sort((a, b) => (!!S.owned[b.k] - !!S.owned[a.k]) || (pool.has(b.k) - pool.has(a.k)) || b.r - a.r || a.i - b.i);
  const grid = list.map(b => {
    const o = S.owned[b.k];
    if (o) { const need = o.star < 5 ? NUM.starNeed[o.star] : 0; return `<button class="card" data-card="${b.k}">${img(b.k, o.star)}${inTeam(b.k) >= 0 ? '<span class="on">阵中</span>' : ''}${need ? `<span class="cp">${o.cp}/${need}</span>` : ''}</button>`; }
    return `<button class="card lock" data-card="${b.k}"><img src="${cardURL(b.k, 1, { dim: 1 })}" alt=""><span class="nm">${pool.has(b.k) ? b.n : '未现世'}</span></button>`;
  }).join('');
  return `<div class="panel"><div class="row"><span class="h">阵容</span><span class="sub grow">${SEL_SLOT >= 0 ? '点下面一张卡放进去，再点一次这格就空出来' : '点一格，再点下面的卡'}</span><button class="btn sm pri" data-a="auto">一键上阵</button></div>
    <div class="slotl"><span>前排</span><span>前排</span><span>后排</span><span>后排</span><span>后排</span></div><div class="slots" style="margin-top:2px">${slots}</div>
    <div class="bonus"><span>图鉴 全队+${(dx * 100).toFixed(1).replace(/\.0$/, '')}%</span><span class="${bd.v ? '' : 'off'}">${bd.j ? JING[bd.j] : '同经'}×${bd.n} ${bd.v ? '生命攻击+' + bd.v * 100 + '%' : '（凑3只同一经有加成）'}</span><span>战力 ${fmt(teamPower(S))}</span></div></div>
  <div class="row" style="margin:2px 0 7px"><span class="h">图鉴</span><span class="sub grow">已收 ${owned} / ${BEASTS.length}　每收一只，全队永久变强一点</span></div>
  <div class="grid">${grid}</div>`;
}
function beastDetail(k) {
  const b = BK[k], o = S.owned[k], pool = poolKeys(S).includes(k);
  const st = unitStats({ k, lv: S.lv, star: o ? o.star : 1 }, { hp: dexBonus(S), atk: dexBonus(S), def: dexBonus(S) });
  const need = o && o.star < 5 ? NUM.starNeed[o.star] : 0, idx = inTeam(k);
  openSheet(`<div class="detail"><div class="card">${o ? img(k, o.star) : `<img src="${cardURL(k, 1, { dim: 1 })}">`}</div><div class="info">
    <div class="nm">${b.n}</div><div class="py">${b.py}</div>
    <div style="margin-top:6px;display:flex;gap:4px;flex-wrap:wrap"><span class="tag">${RAR[b.r].n}</span><span class="tag">${b.role}</span><span class="tag">${JING[b.jing]}</span></div>
    ${o ? `<div class="sub" style="margin-top:6px">${o.star >= 5 ? '已满星，再抽到会变成兽魂' : `${o.star}星 · 再得 <b>${need - o.cp}</b> 张升${o.star + 1}星`}</div>` : `<div class="sub" style="margin-top:6px">${pool ? '还没收到，召唤里能抽到' : b.boss ? '打赢它所在那一章的首领后，才会出现在卡池' : '走到它那一章后，才会出现在卡池'}</div>`}
  </div></div>
  <div class="stats"><div><b>${fmt(st.hp)}</b>生命</div><div><b>${fmt(st.atk)}</b>攻击</div><div><b>${fmt(st.def)}</b>防御</div><div><b>${st.spd.toFixed(2)}</b>速度</div></div>
  <div class="sk"><b>${b.pas[0]}</b>被动　${b.pas[1]}</div>
  <div class="sk"><b class="u">${b.ult[0]}</b>绝招　${b.ult[1]}<span class="sub">（怒气满了自动放）</span></div>
  <div class="yuan">${b.yuan}</div>
  ${o ? `<div class="row" style="margin-top:8px">${idx >= 0 ? `<button class="btn grow" data-a="unset" data-k="${k}">下阵</button>` : `<button class="btn pri grow" data-a="setin" data-k="${k}">上阵</button>`}</div>` : ''}`);
}
function placeInSlot(k, slot) {
  const cur = S.team.indexOf(k);
  if (cur >= 0) { S.team[cur] = S.team[slot]; }
  S.team[slot] = k; S.tut.team = 1;
}
function setIn(k) {
  if (inTeam(k) >= 0) return;
  let i = S.team.indexOf(null);
  if (i < 0) { // 满了：换掉最弱的
    let w = 0; for (let j = 1; j < 5; j++) if (beastPower(S, S.team[j]) < beastPower(S, S.team[w])) w = j; i = w;
  }
  S.team[i] = k; S.tut.team = 1;
}

/* ---------- 召唤页 ---------- */
function pageGacha() {
  refreshFree(S, now());
  const pool = poolKeys(S), byR = r => pool.filter(k => BK[k].r === r).length;
  const gods = wishOptions(S), wish = S.wish && gods.includes(S.wish) ? S.wish : null;
  const left60 = NUM.pity60 - S.p60, left10 = NUM.pity10 - S.p10;
  const ex = pool.filter(k => !S.owned[k] || S.owned[k].star < 5).sort((a, b) => BK[b].r - BK[a].r);
  return `<div class="altar"><canvas id="altar"></canvas>
    <div class="pool"><b>${S.cleared >= PER_CH ? '南山经 · 西山经' : '南山经'}</b><br>卡池 ${pool.length} 只：神${byR(2)} 灵${byR(1)} 凡${byR(0)}<br>神兽 3% · 灵兽 22% · 凡兽 75%</div>
    <div class="pity">再抽 <b>${left60}</b> 次必得神兽<br>${left10 <= 1 ? '下一抽必得灵兽以上' : `十抽之内必得灵兽`}</div></div>
  ${S.freeN > 0 ? `<button class="btn red free" data-a="free">每日免费一抽 <small>还有 ${S.freeN} 次</small></button>` : `<button class="btn free" disabled>每日免费一抽 <small>明天再来，不来也会攒着（最多3次）</small></button>`}
  <div class="pulls"><button class="btn" data-a="p1" ${S.fu >= 1 ? '' : 'disabled'}>单抽<small>1 张灵符</small></button><button class="btn pri" data-a="p10" ${S.fu >= 10 ? '' : 'disabled'}>十连<small>10 张灵符</small></button></div>
  <div class="panel"><div class="row"><span class="h">心愿</span><span class="sub grow">出神兽时，一半是你选的这只</span></div>
    <div class="wishrow" style="margin-top:6px">${gods.map(k => `<button class="card ${wish === k ? '' : 'lock'}" data-a="wish" data-k="${k}" style="${wish === k ? 'box-shadow:0 0 0 3px var(--red)' : ''}">${img(k, S.owned[k] ? S.owned[k].star : 1)}</button>`).join('')}
    <span class="sub grow">${wish ? '心愿：<b>' + BK[wish].n + '</b>' : '点一只神兽设为心愿'}</span></div></div>
  <div class="panel"><div class="row"><span class="h">兽魂兑换</span><span class="sub grow">满星后再抽到的会变兽魂，有 <b>${S.soul}</b></span></div>
    ${S.soul <= 0 ? '<div class="sub" style="margin-top:4px">凡兽一张换5魂，灵兽15，神兽50。攒够了可以换指定的异兽：凡兽20、灵兽60、神兽200。</div>' : `<div class="soul">${ex.slice(0, 10).map(k => { const cst = NUM.soulCost[BK[k].r]; return `<button data-a="soul" data-k="${k}" ${S.soul >= cst ? '' : 'disabled'}><span class="card ${S.owned[k] ? '' : 'lock'}">${img(k, S.owned[k] ? S.owned[k].star : 1)}</span>${cst} 魂</button>`; }).join('')}</div>`}</div>`;
}
// 召唤台：一张漂着的符
const ALTAR = (() => {
  let raf = 0;
  function frame(ts) {
    const cv = $('#altar'); if (!cv) { raf = 0; return; }
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== Math.round(r.width * dpr)) { cv.width = r.width * dpr; cv.height = r.height * dpr; }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); const W = r.width, H = r.height, t = ts / 1000;
    g.fillStyle = '#2a241e'; g.fillRect(0, 0, W, H);
    g.fillStyle = rgradG(g, W / 2, H * .55, 10, H * .7, [[0, 'rgba(195,154,58,.35)'], [1, 'rgba(195,154,58,0)']]); g.fillRect(0, 0, W, H);
    // 远处淡淡的山
    g.save(); g.globalAlpha = .5; hills(g, W, H * .62, H * .3, 'rgba(120,100,70,.35)', 5, .9); g.restore();
    // 符
    drawFu(g, W / 2, H * .4 + Math.sin(t * 1.6) * 4, .82, Math.sin(t * .9) * .04, t);
    // 火星
    for (let i = 0; i < 14; i++) { const ph = (t * .25 + i * .137) % 1, x = W / 2 + Math.sin(i * 7.3 + t) * 60 * (1 - ph), y = H * .78 - ph * H * .7; g.fillStyle = `rgba(242,200,121,${(1 - ph) * .7})`; g.beginPath(); g.arc(x, y, 1.4, 0, TAU); g.fill(); }
    raf = requestAnimationFrame(frame);
  }
  return { start() { if (!raf) raf = requestAnimationFrame(frame); }, stop() { if (raf) cancelAnimationFrame(raf); raf = 0; } };
})();
function rgradG(g, x, y, r0, r1, stops) { const gr = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(s => gr.addColorStop(s[0], s[1])); return gr; }
// 画一张黄符：朱砂写「山海契」，下面一方印
function drawFu(g, x, y, sc, rot, t, burn = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc);
  const W = 54, H = 150;
  if (burn > 0) { g.beginPath(); g.rect(-W, -H / 2 - 20, W * 2, H * (1 - burn) + 20); g.clip(); }
  g.shadowColor = 'rgba(242,200,121,.7)'; g.shadowBlur = 18;
  g.fillStyle = '#e8c96a'; g.fillRect(-W / 2, -H / 2, W, H); g.shadowBlur = 0;
  g.fillStyle = 'rgba(160,110,30,.18)'; for (let i = 0; i < 30; i++) g.fillRect(-W / 2 + (i * 17 % W), -H / 2 + (i * 31 % H), 1.2, 6);
  g.strokeStyle = '#a3241a'; g.lineWidth = 1.5; g.strokeRect(-W / 2 + 4, -H / 2 + 4, W - 8, H - 8);
  g.fillStyle = '#a3241a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '30px ' + FONT_T;
  g.fillText('山', 0, -H / 2 + 30); g.fillText('海', 0, -H / 2 + 62); g.fillText('契', 0, -H / 2 + 94);
  g.strokeStyle = '#a3241a'; g.lineWidth = 1.4; g.beginPath(); for (let i = 0; i < 3; i++) { g.moveTo(-14, H / 2 - 36 + i * 4); g.quadraticCurveTo(0, H / 2 - 42 + i * 4, 14, H / 2 - 36 + i * 4); } g.stroke();
  g.fillStyle = '#a3241a'; g.fillRect(-9, H / 2 - 26, 18, 18); g.fillStyle = '#e8c96a'; g.font = '11px ' + FONT_T; g.fillText('敕', 0, H / 2 - 17);
  if (burn > 0) { const ey = -H / 2 + H * (1 - burn); const gr = g.createLinearGradient(0, ey - 8, 0, ey + 2); gr.addColorStop(0, 'rgba(40,20,10,0)'); gr.addColorStop(1, 'rgba(40,20,10,.9)'); g.fillStyle = gr; g.fillRect(-W / 2, ey - 8, W, 10); for (let i = 0; i < 8; i++) { const fx = -W / 2 + i * W / 7, fh = 8 + Math.sin(t * 20 + i * 2) * 5; g.fillStyle = i % 2 ? 'rgba(232,134,46,.9)' : 'rgba(200,64,42,.9)'; g.beginPath(); g.moveTo(fx - 5, ey); g.quadraticCurveTo(fx, ey + fh, fx + 5, ey); g.fill(); } }
  g.restore();
}

/* ---------- 设置页 ---------- */
function pageSet() {
  const sw = (k, on) => `<button class="sw ${on ? 'on' : ''}" data-a="sw" data-k="${k}" role="switch" aria-checked="${on}"></button>`;
  return `<div class="panel"><div class="h" style="margin-bottom:4px">声音</div>
    <div class="setrow"><label>音效</label>${sw('sfx', S.set.sfx)}</div>
    <div class="setrow"><label>配乐<small>在网页版里才有（借一刀斩的曲子）</small></label>${sw('bgm', S.set.bgm)}</div>
    <div class="setrow"><label>音量</label><input type="range" min="0" max="1" step=".05" value="${S.set.vol ?? .5}" data-a="vol"></div></div>
  <div class="panel"><div class="h" style="margin-bottom:4px">试玩</div>
    <div class="setrow"><label>挂机加速 ×30<small>试玩用：1分钟当半小时。正式玩请关掉</small></label>${sw('fast', S.set.fast)}</div></div>
  <div class="panel"><div class="h" style="margin-bottom:4px">存档</div>
    <div class="sub">存档在这台手机的浏览器里。换手机或清缓存前，先把存档码复制下来。</div>
    <div class="row" style="margin-top:6px"><button class="btn sm grow" data-a="exp">复制存档码</button><button class="btn sm grow" data-a="imp">粘贴存档码</button></div>
    <div class="row" style="margin-top:6px"><button class="btn sm grow" data-a="reset" style="color:var(--red)">从头再来</button></div></div>
  <div class="panel"><div class="h" style="margin-bottom:4px">怎么玩</div>
    <div class="sub" style="font-size:13px;line-height:1.75">· 召唤异兽，摆5只上阵（前排2、后排3），自动打。<br>· 打不过就收挂机、升契约等级、抽卡、换阵容，再来。<br>· 变强只有三条线：契约等级（全队一起升）、升星（重复卡自动升）、图鉴（每收一只全队+一点）。<br>· 打赢一章的首领，这只首领就进卡池。<br>· 没有体力，没有每日任务。几天不上线也不亏：挂机攒12小时，免费抽攒3次。</div></div>
  <div class="sub" style="text-align:center;margin:8px 0">山海契 · 第一版试玩</div>`;
}
