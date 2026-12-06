/* ================= 启动、点击 ================= */
function doPull(n, free) {
  const out = free ? useFree(S, Math.random, now()) : pull(S, n, Math.random, now());
  if (!out) { toast('灵符不够了'); return; }
  GACHA.start(out, free ? 1 : n); afterPull(out);
}
function goMain() { TAB = 'main'; CH_VIEW = Math.min(Math.floor(S.main / PER_CH), CHAPTERS.length - 1); SEL_MAIN = Math.min(S.main + 1, MAIN_N); render(); }
function startBZ(mode, li, L) {
  if (mode === 'main') {
    const info = mainInfo(SEL_MAIN);
    if (info.j === 1 && !S.story['ch' + info.ci]) return STORY.play('ch' + info.ci, () => openBZ('main'));
    if (info.kind === 'boss' && !S.story['before' + info.ci]) return STORY.play('before' + info.ci, () => openBZ('main'));
  }
  openBZ(mode, li, L);
}
function startFight() {
  if (!S.team.some(Boolean)) { toast('先排个阵容'); return; }
  let c0;
  if (BZ.mode === 'main') { const i = SEL_MAIN, info = mainInfo(i); c0 = { mode: 'main', i, title: `${info.code} ${info.hill}`, sub: info.ch.n + (info.kind === 'boss' ? ' · 首领' : info.kind === 'elite' ? ' · 精英' : '') }; }
  else if (BZ.mode === 'tower') { const f = S.tower + 1; c0 = { mode: 'tower', i: f, title: `不周山 第${f}层`, sub: TOWER_BOSS[f] ? '首领' : '' }; }
  else { if (S.tries < 1) { toast('秘境次数用完了，明天再来'); return; } c0 = { mode: 'land', li: BZ.li, L: BZ.L, title: `${LANDS[BZ.li].n} 第${BZ.L}层`, sub: '秘境 · 掉' + MATS[LANDS[BZ.li].mat].n }; }
  closeSheet(); FIGHT.open(c0);
}
document.addEventListener('click', e => {
  if (STORY.on) { if (e.target.closest('[data-s=skip]')) STORY.end(); else STORY.next(); return; }
  const t = e.target.closest('[data-tab],[data-a],[data-card],[data-f],[data-g],.gcard,[data-main],[data-ch],[data-land],[data-bzslot],[data-bzcard]');
  if (!t) { if (e.target.closest('#show')) SHOW.close(); else if (e.target.id === 'sheet') closeSheet(); else if (e.target.id === 'homecv') { const r = e.target.getBoundingClientRect(), k = HOME.pick(e.clientX - r.left, e.clientY - r.top); if (k) { SND.play('tap'); beastDetail(k); } } return; }
  if (t.closest('#show')) { SHOW.close(); return; }
  if (t.dataset.f) { FIGHT.act(t.dataset.f, t); return; }
  if (t.dataset.g) { GACHA.act(t.dataset.g); return; }
  if (t.classList.contains('gcard')) { GACHA.act('card', +t.dataset.i); return; }
  if (t.dataset.tab) {
    SND.play('tap'); TAB = t.dataset.tab; closeSheet(); render(); $('#main').scrollTop = 0;
    if (TAB === 'chal' && towerOpen(S) && !S.story.tower) STORY.play('tower');
    return;
  }
  if (t.dataset.main) { SND.play('tap'); SEL_MAIN = +t.dataset.main; const sl = $('#scroll').scrollLeft; render(); $('#scroll').scrollLeft = sl; return; }
  if (t.dataset.ch) { SND.play('tap'); CH_VIEW = +t.dataset.ch; SEL_MAIN = 0; render(); return; }
  if (t.dataset.land) { SND.play('tap'); SEL_LAND[LANDS[+t.dataset.land].k] = +t.dataset.l; render(); return; }
  if (t.dataset.bzslot != null) {
    SND.play('tap'); const i = +t.dataset.bzslot;
    if (BZ.sel === i) { if (S.team[i] && S.team.filter(Boolean).length > 1) S.team[i] = null; BZ.sel = -1; } else BZ.sel = i;
    renderBZ(); return;
  }
  if (t.dataset.bzcard) {
    SND.play('tap'); const k = t.dataset.bzcard, cur = S.team.indexOf(k);
    let i = BZ.sel; if (i < 0) { if (cur >= 0) { renderBZ(); return; } i = S.team.indexOf(null); if (i < 0) { toast('先点一格要换掉的'); return; } }
    if (cur >= 0) S.team[cur] = S.team[i]; S.team[i] = k; BZ.sel = -1; renderBZ(); save(); return;
  }
  if (t.dataset.card) { SND.play('tap'); beastDetail(t.dataset.card); return; }
  const a = t.dataset.a, k = t.dataset.k;
  if (a === 'close') { closeSheet(); return; }
  SND.play('tap');
  if (a === 'claim') { const p = claimIdle(S, now()); SND.play('coin'); const ms = MAT_KEYS.filter(m => p.got[m]).map(m => MATS[m].n + '+' + p.got[m]).join('，'); toast(`经验 <b>+${fmt(p.exp)}</b>${p.up ? '，主角升了 <b>' + p.up + '</b> 级' : ''}${p.fu ? '，灵符 <b>+' + p.fu + '</b>' : ''}${ms ? '<br>' + ms : ''}`, 3000); if (p.up) SND.play('lv'); render(); }
  else if (a === 'gomain') goMain();
  else if (a === 'gochal') { TAB = 'chal'; render(); }
  else if (a === 'set') openSettings();
  else if (a === 'upsl' || a === 'upul') { if (upSkill(S, k, a === 'upsl' ? 'sl' : 'ul')) { SND.play('lv'); toast(`${BK[k].n} 的${BK[k].mv[a === 'upsl' ? 1 : 2].n}升到 <b>Lv${S.owned[k][a === 'upsl' ? 'sl' : 'ul']}</b>`); } save(); beastDetail(k); render(); }
  else if (a === 'awaken') { if (awaken(S, k)) { for (const key in CARD_CACHE) if (key.includes(k)) delete CARD_CACHE[key]; for (const key in TOK) if (key.startsWith(k)) delete TOK[key]; SND.play('r2'); save(); closeSheet(); render(); SHOW.open(k, false, () => beastDetail(k)); } }
  else if (a === 'p1') doPull(1);
  else if (a === 'p10') doPull(10);
  else if (a === 'free') doPull(1, true);
  else if (a === 'soul') {
    const cst = NUM.soulCost[BK[k].r];
    openSheet(`<div class="h">用 ${cst} 兽魂换一张${BK[k].n}？</div><div class="sub" style="margin:6px 0 12px">${S.owned[k] ? '会算作一张重复卡，拿去升技能' : '还没有它，换来就收进图鉴'}</div><div class="row"><button class="btn grow" data-a="close">算了</button><button class="btn pri grow" data-a="soulok" data-k="${k}">换</button></div>`);
  }
  else if (a === 'soulok') { const r = exchange(S, k, now()); closeSheet(); if (r) { GACHA.start([r], 1); afterPull([r]); } }
  else if (a === 'bz') startBZ(t.dataset.mode, t.dataset.li != null ? +t.dataset.li : undefined, t.dataset.l != null ? +t.dataset.l : undefined);
  else if (a === 'bzauto') { S.team = autoTeam(S); BZ.sel = -1; save(); renderBZ(); }
  else if (a === 'mode') { S.set.manual = +t.dataset.v; S.tut.manual = S.tut.manual || S.set.manual; save(); renderBZ(); }
  else if (a === 'go') startFight();
  else if (a === 'sweep') { const li = +t.dataset.li, r = sweepLand(S, li); if (r) { SND.play('coin'); toast(`扫荡：${MATS[r.mat].n} <b>+${r.n}</b>${r.fu ? '，灵符 +1' : ''}`); } save(); render(); }
  else if (a === 'sw') { S.set[k] = S.set[k] ? 0 : 1; if (k === 'bgm') SND.music(S.set.bgm ? 'home' : null); if (k === 'fast') claimIdleSilently(); save(); openSettings(); render(); }
  else if (a === 'exp') { const code = exportCode(); openSheet(`<div class="h">存档码</div><div class="sub" style="margin:4px 0">整段复制下来，存到备忘录或者发给自己。</div><textarea readonly>${code}</textarea><button class="btn pri" data-a="copy" style="width:100%;margin-top:8px">复制</button>`); }
  else if (a === 'copy') { const ta = $('#sheetIn textarea'); ta.select(); try { navigator.clipboard.writeText(ta.value).then(() => toast('复制好了'), () => { document.execCommand('copy'); toast('复制好了'); }); } catch (err) { document.execCommand('copy'); toast('复制好了'); } }
  else if (a === 'imp') { openSheet(`<div class="h">粘贴存档码</div><div class="sub" style="margin:4px 0">会覆盖现在的进度。</div><textarea id="impta"></textarea><button class="btn pri" data-a="impok" style="width:100%;margin-top:8px">读取</button>`); }
  else if (a === 'impok') { if (importCode($('#impta').value)) { closeSheet(); toast('读取成功'); HOME.reset(); render(); } else toast('这段存档码不对'); }
  else if (a === 'reset') { openSheet(`<div class="h">从头再来？</div><div class="sub" style="margin:6px 0 12px">所有异兽、等级、进度都会清空，不能撤回。</div><div class="row"><button class="btn grow" data-a="close">算了</button><button class="btn red grow" data-a="resetok">清空重来</button></div>`); }
  else if (a === 'resetok') { localStorage.removeItem(SAVE_KEY); S = newState(now()); closeSheet(); TAB = 'home'; HOME.reset(); render(); showIntro(); }
  else if (a === 'enter') { $('#intro').classList.remove('on'); S.tut.intro = 1; save(); SND.music('home'); render(); }
});
function claimIdleSilently() { const mul = S.set.fast ? 1 : 30; const h = Math.min(NUM.idleCap, Math.max(0, (now() - S.idleT) / HOUR * mul)); const r = idleRate(S); addExp(S, Math.floor(h * r.exp)); S.idleT = now(); }
document.addEventListener('input', e => { if (e.target.dataset.a === 'vol') { S.set.vol = +e.target.value; SND.vol(S.set.vol); save(); } });
function showIntro() {
  const el = $('#intro'); el.classList.add('on');
  el.innerHTML = `<div class="row" style="align-items:flex-start;gap:10px"><div class="logo">山海契</div><div class="seal2">山海经异兽录</div></div>
    <p>山海图散了，<br>各山异兽失了约束。<br>伯益交给你一叠契符：<br>一山一山，去重新立契。</p>
    <button class="btn pri" data-a="enter" style="min-width:160px;min-height:52px;font-size:24px">入山</button>`;
}
setInterval(() => { if (!S) return; if (TAB === 'home' && $('#idle') && !$('#bt').classList.contains('on')) $('#idle').innerHTML = idleHTML(); }, 1000);
setInterval(() => { if (S) { renderTabs(); save(); } }, 15000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S && !$('#bt').classList.contains('on') && !$('#gc').classList.contains('on') && !STORY.on) render(); else if (S) save(); });
window.addEventListener('resize', () => { FIGHT.resize(); HOME.reset(); });
(function boot() {
  const grain = document.createElement('canvas'); grain.width = grain.height = 160; const gg = grain.getContext('2d'); gg.fillStyle = paperPattern(gg); gg.fillRect(0, 0, 160, 160);
  document.documentElement.style.setProperty('--grain', `url(${grain.toDataURL()})`);
  const had = load();
  if (!had || !S.tut.intro) showIntro();
  render();
  const reFont = () => { window.FONT_OK = 1; for (const key in CARD_CACHE) delete CARD_CACHE[key]; BACK_URL = null; if (!$('#bt').classList.contains('on')) render(); };
  if (document.fonts && document.fonts.load) document.fonts.load('20px "Ma Shan Zheng"').then(f => { if (f && f.length) reFont(); }).catch(() => { });
  document.addEventListener('pointerdown', function first() { if (S.tut.intro) SND.music('home'); }, { once: true });
})();
