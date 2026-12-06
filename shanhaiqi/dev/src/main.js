/* ================= 启动、点击 ================= */
function doPull(n, free) {
  const out = free ? useFree(S, Math.random, now()) : pull(S, n, Math.random, now());
  if (!out) { toast('灵符不够了'); return; }
  GACHA.start(out, free ? 1 : n); afterPull(out);
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-tab],[data-a],[data-slot],[data-card],[data-f],[data-g],.gcard');
  if (!t) { if (e.target.closest('#show')) SHOW.close(); else if (e.target.id === 'sheet') closeSheet(); return; }
  if (t.closest('#show')) { SHOW.close(); return; }
  if (t.dataset.f) { FIGHT.act(t.dataset.f); return; }
  if (t.dataset.g) { GACHA.act(t.dataset.g); return; }
  if (t.classList.contains('gcard')) { GACHA.act('card', +t.dataset.i); return; }
  if (t.dataset.tab) { SND.play('tap'); TAB = t.dataset.tab; SEL_SLOT = -1; closeSheet(); render(); $('#main').scrollTop = 0; return; }
  if (t.dataset.slot != null) {
    SND.play('tap'); const i = +t.dataset.slot;
    if (SEL_SLOT === i) { if (S.team[i] && S.team.filter(Boolean).length > 1) S.team[i] = null; SEL_SLOT = -1; }
    else SEL_SLOT = i;
    render(); return;
  }
  if (t.dataset.card) {
    const k = t.dataset.card; SND.play('tap');
    if (SEL_SLOT >= 0 && S.owned[k]) { placeInSlot(k, SEL_SLOT); SEL_SLOT = -1; render(); return; }
    beastDetail(k); return;
  }
  const a = t.dataset.a, k = t.dataset.k;
  if (a === 'close') { closeSheet(); return; }
  SND.play('tap');
  if (a === 'claim') { const p = claimIdle(S, now()); SND.play('coin'); toast(`收到灵气 <b>+${fmt(p.lq)}</b>${p.fu ? '，灵符 <b>+' + p.fu + '</b>' : ''}`); render(); }
  else if (a === 'lv1' || a === 'lvmax') { const n = levelUp(S, a === 'lvmax'); if (n) { SND.play('lv'); toast(`契约等级 <b>Lv${S.lv}</b>，全队变强了`); } render(); }
  else if (a === 'fight') { if (!S.team.some(Boolean)) { toast('先排个阵容'); return; } FIGHT.open(S.cleared + 1); }
  else if (a === 'auto') { S.team = autoTeam(S); S.tut.team = 1; SEL_SLOT = -1; toast('最强的五只上阵了'); render(); }
  else if (a === 'setin') { setIn(k); closeSheet(); render(); }
  else if (a === 'unset') { if (S.team.filter(Boolean).length > 1) { S.team[S.team.indexOf(k)] = null; } else toast('阵上至少要有一只'); closeSheet(); render(); }
  else if (a === 'p1') doPull(1);
  else if (a === 'p10') doPull(10);
  else if (a === 'free') doPull(1, true);
  else if (a === 'wish') { S.wish = S.wish === k ? null : k; render(); }
  else if (a === 'soul') {
    const cst = NUM.soulCost[BK[k].r];
    openSheet(`<div class="h">用 ${cst} 兽魂换一张${BK[k].n}？</div><div class="sub" style="margin:6px 0 12px">${S.owned[k] ? '会算作一张重复卡，拿去升星' : '还没有它，换来就收进图鉴'}</div><div class="row"><button class="btn grow" data-a="close">算了</button><button class="btn pri grow" data-a="soulok" data-k="${k}">换</button></div>`);
  }
  else if (a === 'soulok') { const r = exchange(S, k, now()); closeSheet(); if (r) { const out = [r]; out.ms = checkMilestones(S); GACHA.start(out, 1); afterPull(out); } }
  else if (a === 'sw') { S.set[k] = S.set[k] ? 0 : 1; if (k === 'bgm') SND.music(S.set.bgm ? 'home' : null); if (k === 'fast') { claimIdleSilently(); } render(); }
  else if (a === 'exp') { const code = exportCode(); openSheet(`<div class="h">存档码</div><div class="sub" style="margin:4px 0">整段复制下来，存到备忘录或者发给自己。</div><textarea readonly>${code}</textarea><button class="btn pri" data-a="copy" style="width:100%;margin-top:8px">复制</button>`); }
  else if (a === 'copy') { const ta = $('#sheetIn textarea'); ta.select(); try { navigator.clipboard.writeText(ta.value).then(() => toast('复制好了'), () => { document.execCommand('copy'); toast('复制好了'); }); } catch (e) { document.execCommand('copy'); toast('复制好了'); } }
  else if (a === 'imp') { openSheet(`<div class="h">粘贴存档码</div><div class="sub" style="margin:4px 0">会覆盖现在的进度。</div><textarea id="impta"></textarea><button class="btn pri" data-a="impok" style="width:100%;margin-top:8px">读取</button>`); }
  else if (a === 'impok') { if (importCode($('#impta').value)) { closeSheet(); toast('读取成功'); render(); } else toast('这段存档码不对'); }
  else if (a === 'reset') { openSheet(`<div class="h">从头再来？</div><div class="sub" style="margin:6px 0 12px">所有异兽、等级、进度都会清空，不能撤回。</div><div class="row"><button class="btn grow" data-a="close">算了</button><button class="btn red grow" data-a="resetok">清空重来</button></div>`); }
  else if (a === 'resetok') { localStorage.removeItem(SAVE_KEY); S = newState(now()); closeSheet(); TAB = 'home'; render(); showIntro(); }
  else if (a === 'enter') { $('#intro').classList.remove('on'); S.tut.intro = 1; save(); SND.music('home'); render(); }
});
// 加速开关切换时，先按旧倍数把已经攒的结一下，免得算错
function claimIdleSilently() { const p = idlePending(S, now()); S.lq += p.lq; S.fu += p.fu; S.fuFrac = p.fuF - p.fu; S.idleT = now(); }
document.addEventListener('input', e => { if (e.target.dataset.a === 'vol') { S.set.vol = +e.target.value; SND.vol(S.set.vol); save(); } });
function showIntro() {
  const el = $('#intro'); el.classList.add('on');
  el.innerHTML = `<div class="row" style="align-items:flex-start;gap:10px"><div class="logo">山海契</div><div class="seal2">山海经异兽录</div></div>
    <p>山海之间，异兽各守一山。<br>你得了一叠契符，<br>可以和它们立契。<br>先往南山去。</p>
    <button class="btn pri" data-a="enter" style="min-width:160px;min-height:52px;font-size:24px">入山</button>`;
}
// 每秒刷新挂机数字（只在出征页）
setInterval(() => {
  if (!S) return;
  if (TAB === 'home' && $('#idle') && !$('#bt').classList.contains('on')) $('#idle').innerHTML = idleHTML();
}, 1000);
setInterval(() => { if (S) { renderTabs(); save(); } }, 15000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S && !$('#bt').classList.contains('on') && !$('#gc').classList.contains('on')) render(); else if (S) save(); });
window.addEventListener('resize', () => { FIGHT.resize(); if (TAB === 'home') drawBanner(); });
(function boot() {
  const grain = document.createElement('canvas'); grain.width = grain.height = 160; const gg = grain.getContext('2d'); gg.drawImage((() => { const p = document.createElement('canvas'); p.width = p.height = 160; const q = p.getContext('2d'); q.fillStyle = paperPattern(q); q.fillRect(0, 0, 160, 160); return p; })(), 0, 0);
  document.documentElement.style.setProperty('--grain', `url(${grain.toDataURL()})`);
  const had = load();
  if (!had || !S.tut.intro) showIntro();
  render();
  const reFont = () => { window.FONT_OK = 1; for (const key in CARD_CACHE) delete CARD_CACHE[key]; BACK_URL = null; render(); };
  if (document.fonts && document.fonts.load) document.fonts.load('20px "Ma Shan Zheng"').then(f => { if (f && f.length) reFont(); }).catch(() => { });
  document.addEventListener('pointerdown', function first() { if (S.tut.intro) SND.music('home'); document.removeEventListener('pointerdown', first); }, { once: true });
})();
