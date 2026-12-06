/* ================= 样板的外壳：页签、首页、异兽、卡详情、布阵 ================= */
const S = { set: { sfx: 1, bgm: 0, vol: .5, spd: 1, manual: 0 } };
let TAB = 'home', TEAM = DEMO_TEAM.map(s => ({ ...s })), FOE_I = 0, SEL = null;
const $ = s => document.querySelector(s);
function loadYB() { try { const d = JSON.parse(localStorage.getItem('shq_yb3') || 'null'); if (d && Array.isArray(d.team)) { TEAM = d.team.filter(s => KITS[s.k] && s.row < 2); FOE_I = d.foe ? 1 : 0; Object.assign(S.set, d.set || {}); } } catch (e) { } }
function saveYB() { try { localStorage.setItem('shq_yb3', JSON.stringify({ team: TEAM, foe: FOE_I, set: S.set })); } catch (e) { } }
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 1900); }
const LATER = '样板只做了首页、异兽、布阵和战斗；这里等样子定了再接回来';

function renderTop() { $('#top').innerHTML = `<div class="lv"><span class="seal">契</span><div><b>契主</b> <small>二十级</small><div class="bar"><i style="width:62%"></i></div></div></div><span class="res"><i class="f">符</i>250</span><span class="res"><i class="s">魂</i>205</span><button class="gear" data-a="later" aria-label="设置">设</button>`; }
function renderTabs() { $('#tabs').innerHTML = [['home', '居', '山海图'], ['beast', '兽', '异兽'], ['gacha', '召', '召唤'], ['main', '征', '主线'], ['chal', '塔', '挑战']].map(([k, ch, n]) => `<button data-tab="${k}" class="${TAB === k ? 'on' : ''}"><b>${ch}</b>${n}</button>`).join(''); }
function render() { renderTop(); renderTabs(); const m = $('#main'); if (TAB === 'home') pageHome(m); else if (TAB === 'beast') pageBeast(m); else pageBZ(m); }

function pageHome(m) {
  m.innerHTML = `<div class="home"><div class="scene"><canvas id="homeCv"></canvas><div class="hint">点一只异兽看看</div></div>
    <div class="dock"><button class="tile" data-a="later"><img src="${iconURL('ding')}" alt=""><span><b>挂机</b><small>攒了三个时辰</small></span><i class="dot"></i></button>
    <button class="tile" data-a="later"><img src="${iconURL('fu')}" alt=""><span><b>免费抽</b><small>今天还有一次</small></span><i class="dot"></i></button>
    <button class="tile" data-a="later"><img src="${iconURL('men')}" alt=""><span><b>秘境</b><small>还剩十次</small></span></button></div>
    <button class="go" data-tab="main"><b>主线</b><span>一之一 · 招摇之山</span></button></div>`;
  HOME3.mount($('#homeCv'), TEAM.map(s => s.k), openCard);
}
function pageBeast(m) { m.innerHTML = `<div class="page"><div class="h1">异兽 <small>样板先放十只</small></div><div class="cards">${ROSTER.map(k => `<button class="card r${BK[k].r}" data-card="${k}" style="background-image:url(${cardURL3(k)})" aria-label="${BK[k].n}"></button>`).join('')}</div></div>`; }
function openCard(k) {
  const b = BK[k], kit = KITS[k], ty = TYPES[kit.ty], st = gridStats({ k });
  $('#sheet').innerHTML = `<div class="sh"><div class="hd"><div class="card r${b.r}" style="background-image:url(${cardURL3(k)})"></div><div class="inf"><h2>${b.n}</h2><div class="py">${b.py}</div>
    <div class="tags"><span style="background:${ty[2]}">${ty[1]}</span><span class="rr${b.r}">${RAR_N[b.r]}品</span><span>${JING[b.jing] || b.jing}</span></div><div class="jw">${b.yuan}</div></div></div>
    <div class="bd"><div class="st3"><span>气血<b>${st.hp}</b></span><span>攻击<b>${Math.round(st.atk)}</b></span><span>防御<b>${Math.round(st.def)}</b></span><span>速度<b>${st.spd}</b></span></div>
    <div class="mv"><i class="tl">天赋</i><div><b>${kit.tal.n}</b><p>${kit.tal.d}</p></div></div>
    ${kit.mv.map((m, i) => `<div class="mv">${shapeHTML(m.sh)}<div><b>${m.n}</b> <small>${['普攻', '技能 · 冷却 ' + m.cd + ' 回合', '大招 · 怒气满了放'][i]} · ${SHAPES[m.sh]}</small><p>${m.d}</p></div></div>`).join('')}</div>
    <button class="x" data-a="close">合上</button></div>`;
  $('#sheet').classList.add('on');
}
function closeSheet() { $('#sheet').classList.remove('on'); $('#sheet').innerHTML = ''; }

/* ---------- 布阵 ---------- */
function pageBZ(m) {
  const F = DEMO_FOES[FOE_I];
  const cell = (list, row, col, foe) => { const s = list.find(v => v.row === row && v.col === col), ty = s && TYPES[KITS[s.k].ty];
    return `<button class="cell${s ? ' has' : ''}${!foe && SEL && SEL.row === row && SEL.col === col ? ' sel' : ''}" ${foe ? (s ? `data-card="${s.k}"` : 'disabled') : `data-cell="${row},${col}"`} aria-label="${['前', '后'][row]}排第${col + 1}格${s ? BK[s.k].n : '空'}">${s ? `<img src="${tokenURL3(s.k, foe)}" alt=""><em style="background:${ty[2]}">${ty[0]}</em>` : ''}</button>`; };
  const rows = (list, order, foe) => order.map(r => `<span class="rl">${['前排', '后排'][r]}</span>${[0, 1, 2].map(cc => cell(list, r, cc, foe)).join('')}`).join('');
  m.innerHTML = `<div class="bz"><div class="bzh"><div><b>招摇之山 · ${F.n}</b><small>${F.d}。点敌人能看它的本事</small></div><button class="hb" data-a="foe">换敌阵</button></div>
    <div class="grid3 foe">${rows(F.team, [1, 0], 1)}</div><div class="line"><span>阵线</span></div><div class="grid3 me">${rows(TEAM, [0, 1], 0)}</div>
    <div class="tip">${SEL ? (SEL.k ? `选了${BK[SEL.k].n}：点一个格子放上去；再点它一下是下阵` : '点下面一只异兽放进这一格，或者点另一格换位置') : `点格子或者点异兽来排阵，最多五只（现在 ${TEAM.length} 只）`}</div>
    <div class="pre"><span>流派</span>${PRESETS.map((p, i) => `<button class="hb" data-a="pre" data-i="${i}">${p.n}</button>`).join('')}</div>
    <div class="bench">${ROSTER.map(k => { const on = TEAM.some(s => s.k === k), ty = TYPES[KITS[k].ty]; return `<button class="bn${on ? ' in' : ''}${SEL && SEL.k === k ? ' sel' : ''}" data-bench="${k}"><img src="${tokenURL3(k)}" alt=""><em style="background:${ty[2]}">${ty[0]}</em><small>${BK[k].n}</small></button>`; }).join('')}</div>
    <div class="acts"><button class="btn" data-a="auto">一键上阵</button><button class="btn" data-a="look">看本事</button><button class="btn red" data-a="fight">出战</button></div></div>`;
}
function place(k, row, col) {
  const occ = TEAM.find(s => s.row === row && s.col === col), me = TEAM.find(s => s.k === k);
  if (me) { if (occ && occ !== me) { occ.row = me.row; occ.col = me.col; } me.row = row; me.col = col; }
  else if (occ) occ.k = k; else if (TEAM.length < 5) TEAM.push({ k, row, col }); else return toast('已经上了五只，先点一只换下来');
  saveYB();
}
function clickCell(row, col) {
  if (SEL && SEL.k) { place(SEL.k, row, col); SEL = null; }
  else if (SEL) { if (SEL.row === row && SEL.col === col) SEL = null; else { const a = TEAM.find(s => s.row === SEL.row && s.col === SEL.col), b = TEAM.find(s => s.row === row && s.col === col); if (a) { a.row = row; a.col = col; } if (b) { b.row = SEL.row; b.col = SEL.col; } SEL = null; saveYB(); } }
  else SEL = { row, col };
}
function clickBench(k) {
  if (SEL && !SEL.k) { place(k, SEL.row, SEL.col); SEL = null; }
  else if (SEL && SEL.k === k) { const i = TEAM.findIndex(s => s.k === k); if (i >= 0) { TEAM.splice(i, 1); saveYB(); } SEL = null; }
  else SEL = { k };
}
document.addEventListener('click', e => {
  const el = e.target.closest('[data-tab],[data-a],[data-card],[data-cell],[data-bench],[data-f]'); if (!el) { if (e.target.id === 'sheet') closeSheet(); return; }
  if (el.dataset.f) return;   // 战斗里的按钮归 fight3.js 管
  SND.play('tap');
  if (el.dataset.tab) { const t = el.dataset.tab; if (t === 'gacha' || t === 'chal') return toast(LATER); TAB = t; SEL = null; return render(); }
  if (el.dataset.card) return openCard(el.dataset.card);
  if (el.dataset.cell) { const [r, cc] = el.dataset.cell.split(',').map(Number); clickCell(r, cc); return render(); }
  if (el.dataset.bench) { clickBench(el.dataset.bench); return render(); }
  const a = el.dataset.a;
  if (a === 'close') closeSheet();
  else if (a === 'later') toast(LATER);
  else if (a === 'foe') { FOE_I = 1 - FOE_I; saveYB(); render(); }
  else if (a === 'auto') { const ks = TEAM.length ? TEAM.map(s => s.k) : DEMO_TEAM.map(s => s.k); TEAM = autoPlace(ks); SEL = null; saveYB(); render(); toast('按类型站好了：盾和近战在前，其余在后'); }
  else if (a === 'pre') { const p = PRESETS[+el.dataset.i]; TEAM = p.team.map(s => ({ ...s })); SEL = null; saveYB(); render(); toast(p.n + '流：' + p.d); }
  else if (a === 'look') { if (SEL && SEL.k) openCard(SEL.k); else { const s = SEL && TEAM.find(v => v.row === SEL.row && v.col === SEL.col); if (s) openCard(s.k); else toast('先点一只异兽，再点「看本事」'); } }
  else if (a === 'fight') { if (!TEAM.length) return toast('先上阵至少一只'); FIGHT3.open(TEAM, DEMO_FOES[FOE_I]); }
});
let RZ = 0; window.addEventListener('resize', () => { clearTimeout(RZ); RZ = setTimeout(() => { if (TAB === 'home' && !$('#bt').classList.contains('on')) render(); }, 200); });
function boot() {
  installTextures(); loadYB(); if (new URLSearchParams(location.search).get('tab')) TAB = new URLSearchParams(location.search).get('tab'); render();
  const done = () => { if (window.FONT_OK) return; window.FONT_OK = 1; for (const k in CARD3) delete CARD3[k]; for (const k in CARDURL3) delete CARDURL3[k]; render(); window.READY = 1; };
  if (document.fonts && document.fonts.load) document.fonts.load(`20px "Ma Shan Zheng"`, '山海契九尾狐神灵凡').then(done, done); else done();
  setTimeout(done, 2500);
}
boot();
