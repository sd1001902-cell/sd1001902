/* ============================================================
   山海秘境的界面：主城的「秘境碑」、面板、周宝箱、开本、
   战斗里右上角的计时条、地上的毒滩和火圈、结算和团灭弹窗。
   规则和数值在 raid/keystone.js；这里只管画和点。
   ============================================================ */
function ksCss() {
  if ($('#ks-css')) return;
  const st = document.createElement('style'); st.id = 'ks-css';
  st.textContent = `
#s-city.vista.lay:not(.tour) #sp-ks{display:none}
#s-city.vista.lay.expanded:not(.tour) #sp-ks{display:flex;z-index:3;position:absolute;left:auto!important;right:var(--way);top:228px!important;width:160px;height:43px;border-radius:5px;background:#11111bea;box-shadow:0 2px 8px #0c09166b;padding-left:8px}
.ksp{display:flex;flex-direction:column;gap:8px;min-width:0}
/* 弹窗是 flex 里的一项，里面写死宽度会把弹窗撑出屏幕（界面整体缩放过，vw 也不准）：宽度给弹窗本身，按界面宽度封顶 */
#s-pop .pop:has(.ksp){width:min(580px,calc(100% - 16px));min-width:0}
#s-pop .pop:has(.ksf){width:min(660px,calc(100% - 16px));min-width:0}
.ksk{display:flex;gap:12px;align-items:center;padding:6px 8px;border:1px solid #6d5a3a;border-radius:6px;background:linear-gradient(90deg,#2a2016e6,#15120ee6)}
.ksk .kst{display:flex;flex-direction:column;gap:1px}
.ksk .kst b{font:700 13px var(--serif);letter-spacing:2px;color:#e9c37d}
.ksk .kst big{font:700 26px var(--serif);color:#ffe9b0;line-height:1.1}
.ksk .kst span{color:#efe2c4;font-size:13px}.ksk .kst small{color:#a99b80;font-size:11.5px}
.ksk.none{justify-content:center;color:#a99b80;font-size:13px;min-height:58px}
.ksa{display:flex;flex-wrap:wrap;gap:6px}
.ksx{display:flex;align-items:center;gap:6px;flex:1 1 230px;padding:4px 8px 4px 4px;border-radius:5px;background:#16131ccc;border:1px solid #3b3446}
.ksx i{flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--c);color:#14100c;font:700 15px var(--serif);font-style:normal;box-shadow:0 0 6px var(--c)}
.ksx b{font:600 13px var(--serif);color:#f3e6c8;white-space:nowrap}.ksx em{font-style:normal;font-size:11.5px;color:#b8ad98;line-height:1.3}
.ksx.off{opacity:.55}.ksx.off b::after{content:' 5层起';font-size:10px;color:#9a8e78}
.ksd{display:flex;gap:6px;justify-content:space-between}
.ksd div{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;padding:3px 0;border-radius:5px;background:#100e0bb0;font-size:11.5px;color:#cfc3a8}
.ksd div b{font:700 13px var(--serif);color:#ffe2a0}.ksd div.no b{color:#6f675a}
.kss{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.kss button{height:38px;font:600 13px var(--serif)}
.ksres .big{font:700 28px var(--serif);color:#ffe9b0;text-align:center}
.ksres .ksit{display:flex;align-items:center;gap:8px;justify-content:center;margin:6px 0}
.ksres .ksit b,.ksres .ksit span{white-space:nowrap;writing-mode:horizontal-tb}   /* 别跟背包格子的 .it 撞名，不然装备名会竖着排 */
.ksf{display:flex;flex-direction:column;gap:6px;min-width:0}
.ksf-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px;color:#b8ad98}
.ksf-top b{font:700 14px var(--serif);color:#ffe2a0}
.ksl{max-height:min(54vh,300px);overflow:auto;display:flex;flex-direction:column;gap:5px;padding-right:2px}
.ksg{display:grid;grid-template-columns:40px minmax(0,1fr) auto;gap:8px;align-items:center;padding:4px 8px;border:1px solid #4a3e2c;border-radius:6px;background:#15120ecc}
.ksg.on{border-color:#c8a560;background:#2a2114e0}
.ksg canvas[data-sf]{border:1px solid #806844;border-radius:50%;background:radial-gradient(#655437,#241d13)}
.ksg-m{display:flex;flex-direction:column;gap:3px;min-width:0}
.ksg-m .t{display:flex;align-items:baseline;gap:6px;white-space:nowrap;overflow:hidden}
.ksg-m .t big{font:700 18px var(--serif);color:#ffe2a0}
.ksg-m .t b{font:600 13px var(--serif);color:#f0e2c0}
.ksg-m .t small{font-size:11px;color:#a99b80;overflow:hidden;text-overflow:ellipsis}
.ksg-r{display:flex;gap:4px;align-items:center;flex-wrap:wrap}
.ksg-b{display:flex;gap:4px}
.ksg-b button{min-width:56px;height:34px;padding:0 8px}.ksg-b button:disabled{opacity:.45}
.ksr{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;font:700 11px var(--serif);font-style:normal;color:#14100c;background:var(--c)}
.ksr.miss{background:transparent;color:var(--c);border:1.5px dashed var(--c)}
.ksr.me{box-shadow:0 0 0 2px #ffe9b0}
.kstag{font-size:10.5px;padding:0 5px;border-radius:8px;background:#3a3020;color:#f0d79a}
.kstag.new{background:#203a2a;color:#9fe0b0}.kstag.vet{background:#3a2420;color:#f0a890}.kstag.fav,.kstag.friend{background:#20304a;color:#a8c8f0}.kstag.sorry{background:#33284a;color:#c8b0f0}
.ksq{font-size:11.5px;color:#cfc3a8;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ksq.no{color:#f08a70}.ksq.ok{color:#9fe0a0}
.ksdots{display:inline-flex;gap:3px;vertical-align:middle}.ksdots i{width:12px;height:12px;border-radius:50%;background:var(--c);display:inline-block}`;
  document.head.appendChild(st);
}
const ksMMSS = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2) };

/* —— 主城的秘境碑（buildCity 每次叫一下；没开放就拿掉）—— */
function ksSpot() {
  let e = $('#sp-ks');
  if (!ksOpen(CH)) { if (e) e.remove(); return }
  ksCss(); ksSync(CH);
  if (!e) { e = document.createElement('button'); e.id = 'sp-ks'; e.className = 'spot'; $('#s-city').insertBefore(e, $('#cbar')); e.onclick = () => { sfx('click'); ksPanel() } }
  const k = CH.keystone, S = CITY_SPOT[CH.fac], p = S.dg;
  e.style.left = p[0] * 100 + '%'; e.style.top = (p[1] * 100 + 14) + '%';
  e.innerHTML = cvs('data-ui="dg" data-col="#9fd8e0"', 26) + '<span>秘境碑<small>' + (k ? ksDgN(k.dg) + ' ' + k.lv + ' 层' : '还没有镇石') + '</small></span>';
  if (ksMail(CH)) saveGame();      // 秘境分高了有人私信求带（一天最多三封）
}

/* —— 秘境碑面板：镇石、本周词缀、本周最好、秘境分、周宝箱 —— */
function ksAffChip(a, on) { const A = KS_AFF[a]; return '<span class="ksx' + (on ? '' : ' off') + '" style="--c:' + A.col + '"><i>' + A.n[0] + '</i><span><b>' + A.n + '</b><br><em>' + A.d + '</em></span></span>' }
function ksPanel(back) {
  if (!CH || !ksOpen(CH)) return;
  ksCss(); ksSync(CH);
  back = back || (() => { buildCity(); uiShow('city') });
  const k = CH.keystone, wb = CH.ksWeekBest, chest = CH.ksChest, lv = k ? k.lv : KS_MIN, aff = ksAffixes(KS_TOP);
  const key = k ? '<div class="ksk">' + cvs('data-mob="' + ksLastBoss(k.dg) + '"', 132, 72) + '<div class="kst"><b>镇石</b><big>' + k.lv + ' 层</big><span>' + ksDgN(k.dg) + '</span><small>限时 ' + ksMMSS(ksLimit(k.dg)) + ' · 掉落装等 ' + ksIl(ksLootLv(k.lv, false)) + '</small></div></div>'
    : '<div class="ksk none">满级打通任意一个五人本，会掉一块 2 层的镇石</div>';
  const dgs = '<div class="ksd">' + KS_DG.map(d => { const r = CH.ksBest && CH.ksBest[d]; return '<div' + (r ? '' : ' class="no"') + '>' + cvs('data-mob="' + ksLastBoss(d) + '"', 44, 30) + '<b>' + (r ? r.lv + (r.inTime ? '' : '·') : '—') + '</b>' + ksDgN(d).slice(0, 4) + '</div>' }).join('') + '</div>';
  const html = '<div class="ksp">' + key + '<div class="ksa">' + aff.map(a => ksAffChip(a, ksAffixes(lv).includes(a))).join('') + '</div>' +
    '<div class="rws" style="justify-content:center"><span class="rw">' + cvs('data-ui="time"', 18) + '本周最好 ' + (wb ? wb.lv + ' 层' : '—') + '</span>' +
    '<span class="rw gold">' + cvs('data-ui="crit"', 18) + '秘境分 ' + ksScore(CH) + '</span>' +
    '<span class="rw">' + cvs('data-ui="il"', 18) + (chest ? '周宝箱可开 · 装等 ' + ksIl(ksLootLv(chest.lv, false)) : wb ? '下周宝箱 · 装等 ' + ksIl(ksLootLv(wb.lv, false)) : '本周还没打') + '</span></div>' + dgs +
    (CH.ksCarry ? '<div class="note">' + (CH.ksCarry >= KS_GUIDE_N ? '称号「' + KS_GUIDE + '」 · ' : '') + '带人通关 ' + CH.ksCarry + ' 次</div>' : '') +
    (k ? '<div class="note">进本时镇石先降一层；限时内打通按快慢升 1 到 3 层。</div>' : '') + '</div>';
  const btns = [];
  if (k) btns.push({ t: '开始 · ' + k.lv + ' 层', big: 1, fn: ksStart }, { t: '组人', fn: () => ksGroupPanel(back) });
  btns.push({ t: '找队伍', fn: () => ksFindPanel(back) });
  if (chest) btns.push({ t: '开周宝箱', fn: () => ksChestPick(back) });
  btns.push({ t: '返回', fn: back });
  popup('秘境碑', html, btns);
}
function ksChestPick(back) {
  const c = CH.ksChest; if (!c) return ksPanel(back);
  popup('周宝箱 · 挑一个部位', '<div class="note">上周最好 ' + c.lv + ' 层，装等 ' + ksIl(ksLootLv(c.lv, false)) + '，打开后本周宝箱就领完了。</div><div class="kss">' + KS_CHEST_SLOTS.map(s => '<button class="btn" data-slot="' + s + '">' + SLOT_N[s] + '</button>').join('') + '</div>', [{ t: '返回', fn: () => ksPanel(back) }]);
  for (const b of $$('#pbody [data-slot]')) b.onclick = () => {
    sfx('click'); const r = ksChestOpen(CH, b.dataset.slot); if (!r) { sfx('fail'); return }
    saveGame(); sfx('loot');
    popup('周宝箱', '<div class="ksres"><div class="ksit">' + cvs('data-it="' + r.id + '"', 34) + '<b style="color:' + QCOL[ITEM[r.id].q] + '">' + ITEM[r.id].n + '</b><span>装等 ' + ITEM[r.id].il + '</span></div>' + (r.got === 'hold' ? '<div class="note">背包满了，先放进了临时仓库。</div>' : '') + '</div>', [{ t: '好', big: 1, fn: () => ksPanel(back) }]);
  };
}

/* —— 开本：带自己的镇石进本；进本先降一层并存档，半路退出不会白捡 —— */
// team：组人挑好的人（世界玩家的序号）；不给就照原来的规则补人（集合石阵容、公会成员、固定队）
function ksStart(team) {
  if (!CH || !ksOpen(CH)) return; ksSync(CH);
  const k = CH.keystone; if (!k || !Object.hasOwn(DUNGEON, k.dg)) { toast('还没有镇石'); return }
  const lv = k.lv, dg = k.dg, aff = ksAffixes(lv);
  k.lv = Math.max(KS_MIN, lv - 1); saveGame();
  ksLaunch(dg, lv, { aff, own: true, pre: true }, Array.isArray(team) ? team : null);
}
function ksLaunch(dg, lv, ks, team) {
  sndInit(); resetPlay();
  G = newDungeon(charStats(CH), dg, Date.now() & 0xfffffff, { ks: Object.assign({ lv }, ks) });
  G.bar = CH.bar; khMountSync(G, CH); hudLayout(); G.ev.length = 0; afterStage(); hudMeta(); HUD.joyTip = 0; khBeginControls(); uiShow('');
  G.khPartyAt = socNow();
  if (!(team && team.length && ksTeamApply(G, team)) && !meetApply(G)) { socialParty(G); crewApply(G) }
  G.socDone = 1;      // 秘境打完的话由 ksSocialAfter 说，不走普通五人本的那套
  khRelEnter(G);
  banner(ksDgN(dg) + ' · ' + lv + ' 层' + (ks.host ? ' · ' + ks.host + '的车' : ''), '#9fe0e8', 2.6);
}
// 进别人的车：用队长的镇石，自己的镇石不动
function ksJoin(gr) {
  const W = socWorld(), L = W && W.P[gr.lead]; if (!CH || !ksOpen(CH) || !L) return;
  ksSync(CH); saveGame();
  ksLaunch(gr.dg, gr.lv, { aff: gr.aff, own: false, host: L.n }, ksGroupTeam(gr));
}

/* —— 找队伍、组人用的小零件：位置圆点、词缀圆点 —— */
const KS_ROLE_C = { tank: '#7fa8e0', heal: '#8fe08a', dps: '#e09070' }, KS_ROLE_G = { tank: '坦', heal: '奶', dps: '输' };
const ksRoleChip = (r, cls) => '<i class="ksr' + (cls ? ' ' + cls : '') + '" style="--c:' + KS_ROLE_C[r] + '">' + KS_ROLE_G[r] + '</i>';
const ksAffDots = aff => '<span class="ksdots">' + aff.map(a => '<i style="--c:' + KS_AFF[a].col + '" title="' + KS_AFF[a].n + '"></i>').join('') + '</span>';

/* —— 集合石「找队伍」：电脑开的车，点申请看队长收不收 —— */
function ksFindPanel(back) {
  if (!CH || !ksOpen(CH)) return; ksCss(); ksSync(CH);
  back = back || (() => { buildCity(); uiShow('city') });
  const W = socWorld(), list = ksGroups(), role = roleOfChar(CH), s = ksScore(CH);
  const rows = list.map((gr, n) => {
    const L = W.P[gr.lead], a = KS_SOC.apl[gr.id], fit = gr.miss.includes(role);
    const roles = gr.mem.map(m => ksRoleChip(m.r)).join('') + gr.miss.map(r => ksRoleChip(r, 'miss' + (r === role ? ' me' : ''))).join('');
    const want = (gr.req ? '分 ' + gr.req + '+' : '不限分') + (gr.kick ? ' · 要会打断' : '');
    const btn = a ? (a.ok ? '<button class="btn" data-g="' + n + '">进本</button>' : '<button class="btn" disabled>没收</button>') : fit ? '<button class="big" data-g="' + n + '">申请</button>' : '<button class="btn" disabled>不缺' + ROLE_N[role] + '</button>';
    return '<div class="ksg' + (a && a.ok ? ' on' : '') + '">' + socFaceCv(L.i, LV_CAP, 38) + '<div class="ksg-m"><div class="t"><big>' + gr.lv + '</big><b>' + ksDgN(gr.dg) + '</b>' + ksAffDots(gr.aff) + '<small>' + esc(L.n) + ' · 分 ' + gr.score + ' · 装等 ' + gr.il + '</small></div>' +
      '<div class="ksg-r">' + roles + '<span class="ksq">' + want + '</span></div>' + (a ? '<div class="ksq ' + (a.ok ? 'ok' : 'no') + '">「' + esc(a.line) + '」</div>' : '') + '</div><div class="ksg-b">' + btn + '</div></div>';
  }).join('');
  const html = '<div class="ksf"><div class="ksf-top">' + ksRoleChip(role, 'me') + '<b>秘境分 ' + s + '</b><span>每十分钟换一批，晚上车多。用别人的镇石，你的镇石不变。</span></div>' +
    '<div class="ksl">' + (rows || '<div class="note">现在没人开车，晚上再来看看。</div>') + '</div></div>';
  const fb = [{ t: '刷新', fn: () => ksFindPanel(back) }];
  if (CH.keystone) fb.push({ t: '用我的镇石组人', fn: () => ksGroupPanel(back) });
  fb.push({ t: '返回', fn: () => ksPanel(back) });
  popup('找队伍', html, fb);
  if (typeof paintFaces === 'function') paintFaces($('#pbody'));
  for (const b of $$('#pbody [data-g]')) b.onclick = () => {
    sfx('click'); const gr = list[+b.dataset.g]; if (!gr) return;
    const a = ksApplyTo(gr);
    if (a.ok) ksJoinConfirm(gr, a, back); else { sfx('fail'); ksFindPanel(back) }
  };
}
function ksJoinConfirm(gr, a, back) {
  const W = socWorld(), L = W.P[gr.lead];
  const html = '<div class="ksp"><div class="ksk">' + socFaceCv(L.i, LV_CAP, 54) + '<div class="kst"><b>' + esc(L.n) + (a.fast ? ' · 秒收' : '') + '</b><span>「' + esc(a.line) + '」</span>' +
    '<big>' + gr.lv + ' 层</big><span>' + ksDgN(gr.dg) + '</span><small>限时 ' + ksMMSS(ksLimit(gr.dg)) + ' · 掉落装等 ' + ksIl(ksLootLv(gr.lv, false)) + '</small></div></div>' +
    '<div class="ksa">' + gr.aff.map(x => ksAffChip(x, true)).join('') + '</div>' +
    '<div class="note">用的是' + esc(L.n) + '的镇石，你的镇石不变；掉落和秘境分照常算你的。进去以后不能换人。</div></div>';
  popup(L.n + '的车', html, [{ t: '进本', big: 1, fn: () => ksJoin(gr) }, { t: '返回', fn: () => ksFindPanel(back) }]);
  if (typeof paintFaces === 'function') paintFaces($('#pbody'));
}

/* —— 秘境碑「组人」：自己的镇石，挑申请的人；可以踢人 —— */
function ksGroupPanel(back) {
  if (!CH || !ksOpen(CH)) return; ksCss(); ksSync(CH);
  back = back || (() => { buildCity(); uiShow('city') });
  const k = CH.keystone; if (!k) return ksPanel(back);
  const W = socWorld(), apps = ksApplicants(), need = ksNeedRoles(), P = KS_SOC.pick, role = roleOfChar(CH);
  const picked = P.map(i => W.P[i]).filter(Boolean), slots = need.slice(), seat = [];
  for (const p of picked) { const j = slots.indexOf(ksRoleP(p)); if (j >= 0) { slots.splice(j, 1); seat.push(socFaceCv(p.i, LV_CAP, 26)) } }
  const top = '<div class="ksf-top">' + ksRoleChip(role, 'me') + seat.join('') + slots.map(r => ksRoleChip(r, 'miss')).join('') + '<b>' + ksDgN(k.dg) + ' ' + k.lv + ' 层</b>' + ksAffDots(ksAffixes(k.lv)) + '<span>' + (slots.length ? '空位进本时由系统队友补上' : '人齐了') + '</span></div>';
  const rows = apps.map(a => {
    const p = W.P[a.i], on = P.includes(a.i);
    return '<div class="ksg' + (on ? ' on' : '') + '">' + socFaceCv(p.i, LV_CAP, 38) + '<div class="ksg-m"><div class="t">' + ksRoleChip(a.r) + '<b>' + esc(p.n) + '</b><span class="kstag ' + a.tag + '">' + KS_APP_TAG[a.tag] + '</span><small>分 ' + a.score + ' · 装等 ' + a.il + ' · <span style="color:' + SOC_REP_COL[a.rep] + '">' + a.rep + '</span></small></div>' +
      '<div class="ksq">「' + esc(a.line) + '」</div></div><div class="ksg-b"><button class="' + (on ? 'btn' : 'big') + '" data-pick="' + a.i + '">' + (on ? '已收' : '收') + '</button><button class="btn" data-kick="' + a.i + '">踢</button></div></div>';
  }).join('');
  const html = '<div class="ksf">' + top + '<div class="ksl">' + (rows || '<div class="note">现在没人申请，晚上人多。</div>') + '</div></div>';
  popup('组人', html, [{ t: '开始 · ' + k.lv + ' 层', big: 1, fn: () => ksStart(KS_SOC.pick.slice()) }, { t: '找队伍', fn: () => ksFindPanel(back) }, { t: '返回', fn: () => ksPanel(back) }]);
  if (typeof paintFaces === 'function') paintFaces($('#pbody'));
  for (const b of $$('#pbody [data-pick]')) b.onclick = () => { sfx('click'); ksPickApp(+b.dataset.pick); ksGroupPanel(back) };
  for (const b of $$('#pbody [data-kick]')) b.onclick = () => { sfx('click'); ksKickApp(+b.dataset.kick); saveGame(); ksGroupPanel(back) };
}

/* —— 右上角小地图下面：倒计时、死亡、镇压度、词缀 —— */
function ksHud(c, G, m) {
  const K = G.ks; if (!K) return;
  const x = m.x, y = m.y + m.h + 6, w = Math.min(132, LW - SAFE.r - 6 - x), h = 52, left = K.limit - ksTime(G), over = left < 0;
  rr(c, x, y, w, h, 5); c.fillStyle = 'rgba(14,13,12,.84)'; c.fill(); c.strokeStyle = over ? '#b84a3a' : '#4f6f6a'; c.lineWidth = 1; c.stroke();
  txt(c, (over ? '+' : '') + ksMMSS(Math.abs(left)), x + 7, y + 17, '700 15px ' + FONTN, over ? '#ff8a70' : left < K.limit * .2 ? '#f0c060' : '#e8f4ec', 'left', 2);
  txt(c, K.lv + ' 层', x + w - 7, y + 15, '600 11px ' + FONTS, '#9fe0e8', 'right', 2);
  if (K.deaths) { txt(c, '倒 ' + K.deaths, x + w - 7, y + 27, '600 10px ' + FONT, '#e8907a', 'right', 2) }
  const fr = Math.min(1, K.sup / KS_NEED), bx = x + 7, by = y + 24, bw = w - (K.deaths ? 44 : 14);
  c.fillStyle = '#0a0a0a'; c.fillRect(bx, by, bw, 6); c.fillStyle = fr >= 1 ? '#e8c060' : '#5ab8a8'; c.fillRect(bx, by, bw * fr, 6);
  txt(c, K.go ? '镇压 ' + Math.min(100, Math.floor(K.sup / 100)) + '%' : '开怪后开始计时', bx, by + 17, '600 9.5px ' + FONT, fr >= 1 ? '#f0d488' : '#bfe0d8', 'left', 2);
  let ax = x + w - 10;
  for (let i = K.aff.length - 1; i >= 0; i--) { const A = KS_AFF[K.aff[i]]; c.beginPath(); c.arc(ax, by + 13, 7, 0, TAU); c.fillStyle = A.col; c.fill(); txt(c, A.n[0], ax, by + 16.5, '700 9px ' + FONT, '#140f0a', 'center'); ax -= 17 }
}

/* —— 地上：相柳的毒滩、毕方的火圈、刑天狂怒的红光 —— */
function ksDraw(c, G, t) {
  const K = G.ks; if (!K) return; const Z = VIEW.z;
  const ell = (wx, wy, r) => { const [X, Y] = W2S(wx, wy); c.beginPath(); c.ellipse(X, Y, r * Z, r * Z * KY, 0, 0, TAU) };
  for (const p of K.pools) { const a = Math.min(1, p.t / 1.2); ell(p.x, p.y, p.r); c.fillStyle = 'rgba(110,190,70,' + (.22 * a) + ')'; c.fill(); c.strokeStyle = 'rgba(150,230,90,' + (.55 * a) + ')'; c.lineWidth = 1.6; c.stroke() }
  const F = K.fire && G.byId[K.fire.u];
  if (F && F.alive) { ell(F.x, F.y, 100); c.fillStyle = 'rgba(255,130,40,' + (.1 + .05 * Math.sin(t * 9)) + ')'; c.fill(); c.setLineDash([8, 6]); c.strokeStyle = 'rgba(255,170,70,.9)'; c.lineWidth = 2; c.stroke(); c.setLineDash([]) }
  for (const e of G.units) if (e.ksRage && e.alive) { ell(e.x, e.y, e.r + 14); c.strokeStyle = 'rgba(255,70,50,' + (.5 + .3 * Math.sin(t * 7)) + ')'; c.lineWidth = 3; c.stroke() }
}

/* —— 战斗里的大字和播报 —— */
function ksEvents(G, e) {
  const P = G.player, u = e.u && G.byId[e.u], nm = u ? (u === P ? '你' : u.name) : '';
  switch (e.k) {
    case 'ksFull': banner('镇压度够了', '#9fe0c8', 2); sfx('quest'); break;
    case 'ksDeath': feed(nm + '倒下 · 计时加 ' + KS_DEATH_S + ' 秒', '#ff9a80'); break;
    case 'ksFire': if (u === P) toast('你被毕方点着了，离队友远一点！', 'ksfire'); else feed(nm + ' 被毕方点着了', '#f0a050'); sfx('warn', .5); break;
    case 'ksRage': feed(nm + ' 狂怒了', '#ff7060'); break;
    case 'ksKun': banner('小鲲出来了', '#7fb0f0', 1.6); sfx('warn', .6); break;
    case 'ksCast': toast('九婴啼：快打断！', 'ksjy'); break;
    case 'ksScream': feed('九婴啼没断住，全队掉血', '#c890f0'); break;
    case 'ksMiss': if (!FX.ksMissT || NOW - FX.ksMissT > 6) { FX.ksMissT = NOW; feed(nm + (e.a === 'jiuying' ? ' 没断住' : e.a === 'xingtian' ? ' 没开减伤' : ' 没躲开') + KS_AFF[e.a].n, '#d8b890') } break;
    case 'ksDone': banner(e.inTime ? '限时打通！' : '打通了，可惜超时', e.inTime ? '#ffd766' : '#e8b090', 2.6); break;
  }
}

/* —— 结算：记录、镇石、一件装备 —— */
function ksShowResult() {
  crewAfterRun(G);
  const out = ksApply(CH, G), soc = out && ksSocialAfter(CH, G, out); saveGame();
  if (typeof SOC !== 'undefined') SOC.run = null;      // 这把的队友名单用完了（普通本由 socRunDone 收走）
  if (!out) return enterCity();
  sfx(out.inTime ? 'win' : 'lose');
  const up = out.own ? (out.inTime ? '镇石升 ' + out.up + ' 层' : '超时，镇石降一层') : '用的' + (G.ks.host || '别人') + '的镇石，你的不变';
  let html = '<div class="ksres"><div class="big">' + (out.inTime ? '限时打通' : '超时打通') + '</div>' +
    '<div class="rws" style="justify-content:center"><span class="rw">' + cvs('data-ui="time"', 18) + ksMMSS(out.time) + ' / ' + ksMMSS(out.limit) + '</span>' +
    '<span class="rw">' + cvs('data-ui="skull"', 18) + (out.deaths ? '倒 ' + out.deaths + ' 次 · +' + out.deaths * KS_DEATH_S + ' 秒' : '没人倒下') + '</span>' +
    '<span class="rw">' + cvs('data-ui="zone"', 18) + '镇压 ' + Math.min(100, Math.floor(out.sup / 100)) + '%</span></div>';
  if (out.item) html += '<div class="ksit">' + cvs('data-it="' + out.item + '"', 34) + '<b style="color:' + QCOL[ITEM[out.item].q] + '">' + ITEM[out.item].n + '</b><span>装等 ' + ITEM[out.item].il + '</span></div>' + (out.got === 'hold' ? '<div class="note">背包满了，先放进了临时仓库。</div>' : '');
  html += '<div class="rws" style="justify-content:center"><span class="rw">' + cvs('data-ui="dg" data-col="#9fd8e0"', 18) + up + (out.key ? ' · 现在 ' + ksDgN(out.key.dg) + ' ' + out.key.lv + ' 层' : '') + '</span>' +
    '<span class="rw gold">' + cvs('data-ui="crit"', 18) + '秘境分 ' + out.score0 + ' → ' + out.score1 + (out.best ? ' · 新纪录' : '') + '</span></div>';
  if (soc && soc.carry.length) html += '<div class="rws" style="justify-content:center"><span class="rw">' + cvs('data-ui="char"', 18) + '带人 ' + soc.carry.length + ' 位 · 共 ' + soc.n + ' 次</span>' +
    (soc.gold ? '<span class="rw gold">' + cvs('data-ui="gold"', 18) + '谢礼 ' + soc.gold + '</span>' : '') + (soc.fav.length ? '<span class="rw">' + esc(soc.fav.join('、')) + ' 欠你一个人情</span>' : '') + '</div>';
  if (soc && soc.title) html += '<div class="note ok">带人通关五十次，得到称号「' + soc.title + '」。</div>';
  if (out.shard) html += '<div class="note ok">额外得到一块晨星碎片。</div>';
  if (out.learn) html += '<div class="note">队友对这周的词缀更熟了，下次少犯错。</div>';
  popup(ksDgN(out.dg) + ' · ' + out.lv + ' 层', html + '</div>', [{ t: '回城', big: 1, fn: enterCity }], out.inTime ? 'win' : '');
}
// 普通五人本打通：满级第一次给镇石，在结算里提一句
function ksNormalNote(g) {
  const k = ksAfterNormal(CH, g); if (!k) return;
  saveGame();
  const b = $('#pbody'); if (!b) return;
  const h = '<div class="note ok">得到一块镇石：' + ksDgN(k.dg) + ' ' + k.lv + ' 层。去主城的秘境碑开启山海秘境。</div>';
  if (b.insertAdjacentHTML) b.insertAdjacentHTML('afterbegin', h); else b.innerHTML = h + (b.innerHTML || '');   // 测试里的假页面没有 insertAdjacentHTML
}
function ksWipe() {
  PAUSED = true; sfx('lose');
  popup('团灭', '<div class="lhead">' + cvs('data-ui="skull" data-col="#d86a58"', 54) + '</div><div class="note">倒在了「' + G.stage.n + '」。计时不停，已经清掉的怪不会回来。</div>', [{ t: '本区重来', big: 1, fn: khRegroup }, { t: '放弃秘境', fn: enterCity }], 'lose');
}
