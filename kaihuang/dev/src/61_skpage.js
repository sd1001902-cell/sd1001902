/* ================= 技能页（帮手「庚」第四轮，2026-12-15） =================
   玩家：「可以让我直接进行技能的选择，可以安排放在相应位置的那种。现在调整，我都不知道技能放在哪个格子。」
   左边画一个跟战斗里一模一样的轮盘（位置照 50_hud.js 的 hudLayout：HUD.btn 六格、HUD.buff 增益那一小格，按比例缩小），每格是现在放的技能；
   右边是会的技能：「轮盘上」（小轮盘标着在哪格）、「没带上」、「没学会」（灰的，写几级学 / 天赋哪一系第几层）。下面一条是选中技能的说明。
   操作：点右边一个技能 → 轮盘上的格子亮起来 → 点一格放进去（原来那格的退回「没带上」；本来就在轮盘另一格就两格对调）；
   先点轮盘上的格子、再点右边的技能，也是换进这一格；也能拖：右边拖到格子上，轮盘里格子之间拖着对调。增益那一格固定，不参与换。
   换技能都走 25_char.js 的 barSwap（自己换下的裂锋、挑衅记 lvOff / tkOff，自动上栏的规矩不受影响）。 */
let SKP = { sel: null, t: 0, last: -1 };      // sel：{ k: 'list', id } 选了右边一个技能；{ k: 'slot', i } 选了轮盘一格；{ k: 'buff' } 选了增益。t：刚拖完的时间（拖完松手时浏览器还会补一个点击，这一下不算）。last：刚放进去的那一格（只亮一下、说明写它，不算选中——免得接着点右边又把它换掉）
const skpW = () => (typeof CSSW !== 'undefined' && CSSW) || 844, skpK = () => skpW() >= 800 ? 1 : skpW() >= 700 ? .86 : .74;      // 轮盘缩多少（按屏幕的 CSS 宽）：844 宽跟战斗里一样大，667 宽缩到七成多，右边一排才放得下六个
/* 轮盘每一格相对主键的位置和半径：直接拿战斗里的 HUD.btn（还没排过就照 hudLayout 的数） */
function skpWheel() {
  const B = HUD.btn && HUD.btn.length === 6 ? HUD.btn : null, x0 = B ? B[0].x : 0, y0 = B ? B[0].y : 0;
  const cells = B ? B.map(b => ({ x: b.x - x0, y: b.y - y0, r: b.r })) : [[0, 0, 33], [-80, 8, 25], [-60, -58, 25], [2, -86, 25], [-138, -34, 23], [-108, -104, 23]].map(([x, y, r]) => ({ x, y, r }));
  const buff = HUD.buff && B ? { x: HUD.buff.x - x0, y: HUD.buff.y - y0, r: HUD.buff.r } : { x: -220, y: -20, r: 16 };
  return { cells, buff };
}
/* 小轮盘：右边「轮盘上」的技能角上标着它在哪一格 */
function skpMini(i) {
  const { cells } = skpWheel(), k = .085, ox = 22, oy = 13;
  return '<svg class="skm" viewBox="0 0 26 18" width="31" height="21">' + cells.map((c, j) => '<circle cx="' + (ox + c.x * k).toFixed(1) + '" cy="' + (oy + c.y * k).toFixed(1) + '" r="' + (c.r * k * (j === i ? 1.25 : 1)).toFixed(1) + '" fill="' + (j === i ? '#ffd766' : 'rgba(232,216,172,.28)') + '"' + (j === i ? ' stroke="#3a2a10" stroke-width=".6"' : '') + '/>').join('') + '</svg>';
}
/* 还没学会的写什么：基础技能、等级技能写几级；天赋技能写哪一系第几层（主修规矩锁着的加一把锁） */
function skpNotYet(id) {
  const t = TAL_LEARN[CH.cls + ':' + id];
  if (t) { const ly = t.row === 5 ? '招牌' : '第' + TAL_LAYER_N[t.row || 0] + '层'; return { s: TREE[CH.cls][t.tree].n + ' ' + ly.replace('第', ''), l: '天赋：' + TREE[CH.cls][t.tree].n + ' ' + ly, lock: (typeof talRuleLock === 'function' ? talRuleLock : () => false)(CH, t) } }
  return { s: SK[id].lv + ' 级', l: SK[id].lv + ' 级学会' };
}
function skpLists() {
  const C = CLS[CH.cls], known = knownSkills(CH).filter(id => SK[id].lv <= CH.lv), onBar = CH.bar.slice();
  const spare = known.filter(id => onBar.indexOf(id) < 0);
  const all = C.sk.concat(LV_SK[CH.cls] || []); for (const id in TAL) { const t = TAL[id]; if (t.cls === CH.cls && t.learn && all.indexOf(t.learn) < 0) all.push(t.learn) }
  const no = all.filter(id => known.indexOf(id) < 0);
  return { onBar, spare, no, known };
}
/* 说明那一条：读条、冷却、耗多少、能不能打断，再一句话；最后一行是现在能干什么 */
function skpDesc(id, st, note, hint) {
  const C = CLS[CH.cls], sk = SK[id]; if (!sk) return '';
  const ct = skv(st, id, 'cast'), cd = skv(st, id, 'cd'), co = skv(st, id, 'cost');
  return '<div class="skd skpd">' + cvs('data-sk="' + id + '"' + (note ? ' data-col="#6a645a"' : ''), 52) + '<div><h4>' + sk.n + (note ? '<em>' + note + '</em>' : '') + '</h4><div class="rws">' +
    '<span class="rw">' + cvs('data-ui="cast"', 16) + (ct ? '读条 ' + +ct.toFixed(1) + ' 秒' : '瞬发') + '</span>' + (cd ? '<span class="rw">' + cvs('data-ui="time"', 16) + '冷却 ' + +cd.toFixed(1) + ' 秒</span>' : '') +
    (co ? '<span class="rw">' + cvs('data-ui="pot" data-col="' + C.res.col + '"', 16) + co + ' ' + C.res.n + '</span>' : '') + (sk.intr ? '<span class="rw gold">' + cvs('data-ic="counter" data-col="#ffd766"', 16) + '能打断</span>' : '') +
    (hint ? '<span class="skph">' + hint + '</span>' : '') + '</div><p>' + sk.d + '</p></div></div>';
}
function skPageHtml(st) {
  const C = CLS[CH.cls], { cells, buff } = skpWheel(), L = skpLists(), S = SKP.sel, k = skpK();
  if (S && S.k === 'list' && !SK[S.id]) SKP.sel = null;
  const pickId = S && S.k === 'list' && L.known.indexOf(S.id) >= 0 && !SK[S.id].buff ? S.id : '', slotSel = S && S.k === 'slot' ? S.i : -1;
  /* 轮盘：外框按六格加增益算出来 */
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const c of cells.concat([buff])) { x0 = Math.min(x0, c.x - c.r); x1 = Math.max(x1, c.x + c.r); y0 = Math.min(y0, c.y - c.r); y1 = Math.max(y1, c.y + c.r) }
  const pad = 8, W = (x1 - x0) * k + pad * 2, H = (y1 - y0) * k + pad * 2 + 6, px = c => (c.x - x0) * k + pad, py = c => (c.y - y0) * k + pad;
  const cell = (c, i) => { const id = CH.bar[i], sk = SK[id], d = c.r * 2 * k, on = sk && sk.lv <= CH.lv, tgt = pickId && CH.bar[i] !== pickId;
    return '<button class="whc' + (i === 0 ? ' big' : '') + (slotSel === i ? ' on' : '') + (tgt ? ' tgt' : '') + (pickId && CH.bar[i] === pickId ? ' cur' : '') + (!S && SKP.last === i ? ' just' : '') + '" data-slot="' + i + '" style="left:' + (px(c) - d / 2) + 'px;top:' + (py(c) - d / 2) + 'px;width:' + d + 'px;height:' + d + 'px">' +
      (sk ? cvs('data-sk="' + id + '"' + (on ? '' : ' data-col="#6a645a"'), Math.round(d)) + '<b>' + sk.n + '</b>' + (on ? '' : '<i>' + sk.lv + '级</i>') : '') + '</button>' };
  const bid = C.buff, bd = buff.r * 2 * k;
  const wheel = '<div class="whl" style="width:' + W + 'px;height:' + H + 'px">' + cells.map(cell).join('') +
    (bid ? '<button class="whc fix' + (S && S.k === 'buff' ? ' on' : '') + '" data-buff="1" style="left:' + (px(buff) - bd / 2) + 'px;top:' + (py(buff) - bd / 2) + 'px;width:' + bd + 'px;height:' + bd + 'px">' + cvs('data-sk="' + bid + '"' + (SK[bid].lv <= CH.lv ? '' : ' data-col="#6a645a"'), Math.round(bd)) + '<b>' + SK[bid].n + '</b></button>' : '') + '</div>';
  const tile = (id, kind) => { const sk = SK[id], ny = kind === 'no' ? skpNotYet(id) : null, i = CH.bar.indexOf(id);
    return '<button class="skt ' + kind + (pickId === id || (S && S.k === 'list' && S.id === id) ? ' on' : '') + '" data-id="' + id + '"' + (kind !== 'no' ? ' data-drag="1"' : '') + '>' + cvs('data-sk="' + id + '"' + (kind === 'no' ? ' data-col="#6a645a"' : ''), 34) + '<b>' + sk.n + '</b>' +
      (kind === 'on' ? skpMini(i) : kind === 'spare' ? '<i>没带上</i>' : '<i>' + (ny.lock ? cvs('data-ui="lock"', 10) : '') + ny.s + '</i>') + '</button>' };
  const grp = (n, ids, kind) => ids.length ? '<div class="skg ' + kind + '"><h6>' + n + '</h6><div class="skl">' + ids.map(id => tile(id, kind)).join('') + '</div></div>' : '';
  const list = '<div class="skr">' + grp('轮盘上', L.onBar.filter(id => SK[id] && SK[id].lv <= CH.lv), 'on') + grp('没带上', L.spare, 'spare') + grp('没学会', L.no.filter(id => CH.bar.indexOf(id) < 0 || SK[id].lv > CH.lv).filter((id, j, a) => a.indexOf(id) === j), 'no') + '</div>';
  /* 说明：选了什么就说什么；什么都没选就说主键 */
  let did = CH.bar[0], note = '', hint = '';
  if (S && S.k === 'list' && SK[S.id]) { did = S.id; if (L.known.indexOf(did) < 0) note = skpNotYet(did).l; else hint = '点轮盘上亮的格子放进去，或者直接拖过去' }
  else if (slotSel >= 0) { did = CH.bar[slotSel]; hint = '点右边的技能，换进这一格'; if (SK[did] && SK[did].lv > CH.lv) note = SK[did].lv + ' 级学会' }
  else if (S && S.k === 'buff') { did = C.buff; hint = '增益固定在这一格' }
  else if (SKP.last >= 0 && SK[CH.bar[SKP.last]]) { did = CH.bar[SKP.last]; hint = '放好了。接着点右边的技能再点格子，或者直接拖' }
  else hint = '点右边的技能再点格子，或者直接拖过去';
  return '<div class="skp' + (skpW() < 760 ? ' narrow' : '') + '"><div class="skw">' + wheel + '</div>' + list + '</div>' + skpDesc(did, st, note, hint);
}
/* 放进去：id 放到第 i 格（本来在轮盘另一格就两格对调），存档、同步到战斗里，选中那一格 */
function skpPut(i, id) {
  if (!SK[id] || SK[id].buff || i < 0 || i >= CH.bar.length) return false;
  if (CH.bar[i] === id) { SKP.sel = null; SKP.last = i; buildMenu(); return false }
  barSwap(CH, i, id); sfx('quest', .6); saveGame(); if (G) syncHero(); SKP.sel = null; SKP.last = i; buildMenu(); return true;
}
function skPageBind(B) {
  if (MENU_TAB !== 'skill') return;
  const fresh = () => performance.now() - SKP.t > 200;
  for (const b of B.querySelectorAll('.whc[data-slot]')) b.onclick = () => { if (!fresh()) return; const i = +b.dataset.slot, S = SKP.sel;
    if (S && S.k === 'list' && SK[S.id] && knownSkills(CH).indexOf(S.id) >= 0 && SK[S.id].lv <= CH.lv && !SK[S.id].buff) { skpPut(i, S.id); return }
    sfx('click'); SKP.last = -1; SKP.sel = S && S.k === 'slot' && S.i === i ? null : { k: 'slot', i }; buildMenu() };
  for (const b of B.querySelectorAll('.whc[data-buff]')) b.onclick = () => { if (!fresh()) return; sfx('click'); SKP.last = -1; SKP.sel = { k: 'buff' }; buildMenu() };
  for (const b of B.querySelectorAll('.skt')) b.onclick = () => { if (!fresh()) return; const id = b.dataset.id, S = SKP.sel;
    if (S && S.k === 'slot' && b.dataset.drag) { skpPut(S.i, id); return }
    sfx('click'); SKP.last = -1; SKP.sel = S && S.k === 'list' && S.id === id ? null : { k: 'list', id }; buildMenu() };
  for (const b of B.querySelectorAll('.skt[data-drag], .whc[data-slot]')) b.onpointerdown = e => skpDragStart(e, b);
}
/* —— 拖：按下记起点，挪开 8 像素以上才算拖；拖着的图跟着手指（竖屏时整块转了 90 度，换成 #app 里的坐标），松手在哪一格就放哪一格 —— */
let SKD = null;
const skpLocal = e => ROT ? { x: e.clientY, y: window.innerWidth - e.clientX } : { x: e.clientX, y: e.clientY };
function skpDragStart(e, b) {
  if (SKD || (e.button !== undefined && e.button > 0)) return;
  const slot = b.dataset.slot !== undefined ? +b.dataset.slot : -1, id = slot >= 0 ? CH.bar[slot] : b.dataset.id; if (!SK[id]) return;
  SKD = { pid: e.pointerId, x: e.clientX, y: e.clientY, slot, id, on: false, ghost: null, over: -1 };
  window.addEventListener('pointermove', skpDragMove); window.addEventListener('pointerup', skpDragEnd); window.addEventListener('pointercancel', skpDragEnd);
}
function skpOver(e) { const el = document.elementFromPoint(e.clientX, e.clientY), c = el && el.closest ? el.closest('.whc[data-slot]') : null; return c ? +c.dataset.slot : -1 }
function skpDragMove(e) {
  const D = SKD; if (!D || e.pointerId !== D.pid) return;
  if (!D.on) { if (Math.hypot(e.clientX - D.x, e.clientY - D.y) < 8) return; D.on = true;
    const g = document.createElement('div'); g.className = 'skghost'; g.innerHTML = cvs('data-sk="' + D.id + '"', 46) + '<b>' + SK[D.id].n + '</b>'; paintIcons(g); $('#app').appendChild(g); D.ghost = g;
    const W = $('.whl'); if (W) { W.classList.add('drag'); for (const c of W.querySelectorAll('.whc[data-slot]')) if (+c.dataset.slot !== D.slot) c.classList.add('tgt') } }
  e.preventDefault(); const p = skpLocal(e); D.ghost.style.left = p.x + 'px'; D.ghost.style.top = p.y + 'px';
  const o = skpOver(e); if (o !== D.over) { for (const c of document.querySelectorAll('.whc.hov')) c.classList.remove('hov'); const c = o >= 0 ? document.querySelector('.whc[data-slot="' + o + '"]') : null; if (c && o !== D.slot) c.classList.add('hov'); D.over = o }
}
function skpDragEnd(e) {
  const D = SKD; if (!D || e.pointerId !== D.pid) return; SKD = null;
  window.removeEventListener('pointermove', skpDragMove); window.removeEventListener('pointerup', skpDragEnd); window.removeEventListener('pointercancel', skpDragEnd);
  if (!D.on) return;
  SKP.t = performance.now(); if (D.ghost) D.ghost.remove();
  const o = e.type === 'pointerup' ? skpOver(e) : -1;
  if (o >= 0 && o !== D.slot && SK[D.id].lv <= CH.lv) skpPut(o, D.id); else buildMenu();
}
if (typeof document !== 'undefined') document.head.insertAdjacentHTML('beforeend', '<style id="skpcss">' +
  '.skp{flex:1;min-height:0;display:flex;gap:10px}' +
  '.skw{flex:0 0 auto;display:flex;align-items:center;justify-content:center;border:1px solid #3a342c;border-radius:3px;background:radial-gradient(ellipse at 70% 70%,rgba(184,154,85,.1),rgba(10,9,8,.45) 70%);padding:0 6px}' +
  '.whl{position:relative}.whl .whc{position:absolute;padding:0;border:0;background:none;border-radius:50%;touch-action:none;-webkit-user-select:none;user-select:none}' +
  '.whc canvas{display:block;border-radius:50%;pointer-events:none}.whc b{position:absolute;left:50%;bottom:-2px;transform:translateX(-50%);white-space:nowrap;font:700 10.5px var(--serif);color:#fff6dc;text-shadow:0 0 2px #000,0 0 3px #000,0 1px 2px #000;pointer-events:none}.whc.big b{font-size:12px;bottom:0}' +
  '.whc i{position:absolute;left:0;right:0;top:36%;text-align:center;font:700 10px var(--num);font-style:normal;color:#d8cdb4;text-shadow:0 0 3px #000;pointer-events:none}' +
  '.whc[data-slot]::after{content:"";position:absolute;inset:-6px;border-radius:50%}' +      /* 点的范围比圆大一圈，小屏上不难点 */
  '.whc.fix{opacity:.8}.whc.fix::after{content:"";position:absolute;inset:-3px;border-radius:50%;border:1px dashed rgba(232,216,172,.35)}' +
  '.whc.on::before{content:"";position:absolute;inset:-4px;border-radius:50%;border:2px solid #ffd766;box-shadow:0 0 10px rgba(255,214,102,.6)}' +
  '.whc.tgt::before{content:"";position:absolute;inset:-5px;border-radius:50%;border:2px solid rgba(255,214,102,.85);box-shadow:0 0 12px rgba(255,214,102,.55);animation:skpu 1s ease-in-out infinite}' +
  '.whc.cur::before{content:"";position:absolute;inset:-4px;border-radius:50%;border:2px dashed #b89a55}' +
  '.whc.hov::before{inset:-7px;border-color:#fff3b8;box-shadow:0 0 18px rgba(255,236,160,.95);animation:none}' +
  '.whc.just::before{content:"";position:absolute;inset:-4px;border-radius:50%;border:2px solid rgba(160,230,140,.9);box-shadow:0 0 12px rgba(160,230,140,.55);animation:skpj 1.2s ease-out forwards}@keyframes skpj{0%{transform:scale(1.25);opacity:1}100%{transform:scale(1);opacity:.35}}' +
  '@keyframes skpu{0%,100%{opacity:.55}50%{opacity:1}}' +
  '.skr{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px;overflow-y:auto;overflow-x:hidden}' +
  '.skg{display:flex;align-items:stretch;gap:5px}.skg h6{flex:0 0 14px;margin:0;writing-mode:vertical-rl;font:600 10.5px var(--serif);letter-spacing:2px;color:#8a8272;text-align:center;border-right:1px solid #3a342c;padding-right:2px}' +
  '.skg.on h6{color:#d8b464}.skl{flex:1;display:flex;flex-wrap:wrap;gap:4px}' +
  '.skt{position:relative;width:54px;height:64px;padding:4px 0 0;display:flex;flex-direction:column;align-items:center;gap:1px;border:1px solid #3a342c;border-radius:3px;background:rgba(10,9,8,.45);color:#e8d8ac;font:inherit;touch-action:none;-webkit-user-select:none;user-select:none}' +
  '.skt canvas{pointer-events:none}.skt b{font:600 11px var(--serif);white-space:nowrap;pointer-events:none}.skt i{font-size:9.5px;font-style:normal;color:#8a8272;white-space:nowrap;display:flex;align-items:center;gap:1px;pointer-events:none}' +
  '.skt.spare{border-style:dashed}.skt.spare i{color:#d8b464}.skt.no{opacity:.7}.skt.no b{color:#8a8272}' +
  '.skp.narrow .skt{width:49px}.skp.narrow .skg h6{flex-basis:12px;font-size:10px}.skp.narrow .skl{gap:3px}' +
  '.skt.on{border-color:#ffd766;background:rgba(60,48,20,.7);box-shadow:0 0 8px rgba(255,214,102,.4)}' +
  '.skt .skm{position:absolute;right:1px;top:1px;pointer-events:none}' +
  '.skpd{flex:0 0 auto;margin-top:6px;padding:6px 12px;gap:12px;font-size:12px}.skpd h4{font-size:16px;margin-bottom:3px}.skpd p{margin:4px 0 0;line-height:1.45}.skph{margin-left:auto;color:#d8b464;font-size:11.5px}' +
  '.skghost{position:absolute;z-index:99;pointer-events:none;transform:translate(-50%,-60%);display:flex;flex-direction:column;align-items:center;filter:drop-shadow(0 4px 8px rgba(0,0,0,.7))}.skghost canvas{border-radius:50%;box-shadow:0 0 0 2px #ffd766}.skghost b{font:700 11px var(--serif);color:#fff6dc;text-shadow:0 0 3px #000}' +
  '.whl.drag .whc.tgt::before{animation-duration:.6s}' +
  '</style>');
