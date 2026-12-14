/* 样板图用的页面脚本（由 test/anim.py 塞进游戏页面）：把内核的时间一拍一拍往前拨，等某只怪出某一招，
   在蓄势、出手、收招的几个时刻各截一格真实的战场画面，排成一行；一只怪的所有招排成一张图。 */
window.AB = (() => {
  const SC = window.AB_SC || 2.2, ROWS = []; let pin = null;
  const hold = () => { const G = __dbg.G; for (const u of G.party) { u.alive = true; u.hp = Math.max(u.hp, u.hpMax * .8) } if (G.kind === 'field' && !G.auto) G.player.autoT = 9 };      /* 野外手动的那几行：自己别还手（怪被打会闪白，看不清动作） */
  function draw() { if (pin) { const Z = VIEW.z, hw = LW / 2 / Z, hh = LH / 2 / (Z * KY); SCENE.lim = { x0: pin[0] - hw, x1: pin[0] + hw, y0: pin[1] - hh, y1: pin[1] + hh }; CAM.x = pin[0]; CAM.y = pin[1] } FX.shake = 0; FX.flash = 0; FX.texts.length = 0; FDT = TICK; NOW += TICK; render(__dbg.G, 1) }
  /* 截图时把自己（坦克）钉在首领的右上方：首领朝右上方打，画在人前面，动作不被人挡住（只在样板里这么摆） */
  let pinT = null;
  function pinTank() { const G = __dbg.G, P = G.player, e = pinT && G.units.find(u => u.mob === pinT[0] && u.alive); if (!e || !P.alive || e.bc && (e.bc.id === 'pcharge' || e.bc.id === 'line')) return; const a = pinT[1] * PI / 180, d = e.r + P.r + (pinT[2] || 26); P.x = P.px = e.x + Math.cos(a) * d; P.y = P.py = e.y + Math.sin(a) * d; P.mx = P.my = 0 }
  function step(o) { const G = __dbg.G; if (pinT) pinTank(); tickG(G); metaEvents(); drainEvents(G); if (!o || !o.mortal) hold(); draw() }
  /* 野外：把自己摆到那只精英的右上方 d 码、角度 ang 度（负的朝上），并让它开打 */
  function place(e, d, ang) { const G = __dbg.G, P = G.player, a = (ang === undefined ? -28 : ang) * PI / 180; P.x = P.px = e.x + Math.cos(a) * (e.r + P.r + d); P.y = P.py = e.y + Math.sin(a) * (e.r + P.r + d); e.bc = null; for (let i = G.zones.length - 1; i >= 0; i--) if (G.zones[i].s === e.id) G.zones.splice(i, 1); e.combat = false; e.reset = false; engage(G, e, P) }
  function grab(w, h, dy) { const cv = document.createElement('canvas'); cv.width = Math.round(w * SC); cv.height = Math.round(h * SC); const sx = (LW / 2 - w / 2) * PXS, sy = (LH / 2 - h * (dy || .6)) * PXS; cv.getContext('2d').drawImage(CV, sx, sy, w * PXS, h * PXS, 0, 0, cv.width, cv.height); return cv }
  /* o: { mob, n 招式名或 'atk', title, sub, prep(e, G), each(e, G), w, h, dy, taus(W, R), focus(an, e), max, odd } */
  function move(o) {
    const G = __dbg.G, e = G.units.find(u => u.mob === o.mob && u.alive); if (!e) return '找不到 ' + o.mob;
    pinT = o.pin ? [o.mob].concat(o.pin) : null;
    if (o.place) place(e, o.place[0], o.place[1]);
    if (o.prep) o.prep(e, G);
    for (const ab of e.abil) if (ab.a.cd) ab.t = ab.a.n === o.n ? 0 : Math.max(ab.t, 40); e.lock = 0;
    const seen = RS.get(e.id) && RS.get(e.id).an; let an = null, n = 0;
    while (n++ < (o.max || 1500)) { if (o.each) o.each(e, G); if (!o.keepHp) e.hp = Math.max(e.hp, e.hpMax * (o.hp || .9)); step(o); const r = RS.get(e.id), a = r && r.an; if (a && a !== seen && (o.n === 'atk' ? a.atk && (o.odd === undefined || (a.n & 1) === o.odd) : o.k ? a.k === o.k : a.a && a.a.n === o.n)) { an = a; break } }
    if (!an) return '没等到 ' + o.mob + ' 的 ' + o.n;
    const W = an.W, R = an.R, ts = o.taus ? o.taus(W, R) : [W * .3, W * .75, W - .08, W, W + .1, W + Math.min(R * .6, .4)], fr = [];
    const fc = o.focus ? o.focus(an, e) : an.lx !== undefined ? [(an.x0 + an.lx) / 2, (an.y0 + an.ly) / 2] : an.tx !== undefined && an.D < 260 ? [(an.x0 * 2 + an.tx) / 3, (an.y0 * 2 + an.ty) / 3] : [an.x0 + Math.cos(an.ang) * 40, an.y0 + Math.sin(an.ang) * 40];
    if (o.fy) fc[1] += o.fy; pin = fc; draw();
    for (const t of ts) { let g = 0; while (G.t - an.t0 < t - 1e-4 && g++ < 400) { if (o.each) o.each(e, G); step(o) } const d = G.t - an.t0; fr.push({ cv: grab(o.w || 250, o.h || 180, o.dy), lab: d < W - 1e-4 ? '蓄势 ' + d.toFixed(2) + ' 秒' : d < W + .02 ? '出手（伤害这一拍）' : '收招 +' + (d - W).toFixed(2) + ' 秒' }) }
    pin = null; pinT = null; ROWS.push({ title: o.title || o.n, sub: (o.sub || '') + '〔' + an.k + '〕' + (W ? ' 蓄势 ' + W.toFixed(2) + ' 秒' : ''), fr });
    for (let i = 0; i < (o.after || 20); i++) step(o);
    return 'ok ' + o.n + ' → ' + an.k + ' W=' + W.toFixed(2);
  }
  /* 不是招式、是一种状态（披护羽、垂死、水幕、露破绽……）：等 when 成立，隔几拍截一格 */
  function still(o) {
    const G = __dbg.G, e = G.units.find(u => u.mob === o.mob && u.alive); if (!e) return '找不到 ' + o.mob; if (o.prep) o.prep(e, G); let n = 0;
    while (!o.when(e, G) && n++ < (o.max || 1500)) { if (o.each) o.each(e, G); step(o) } if (!o.when(e, G)) return '没等到 ' + (o.title || '');
    const fr = [], labs = o.labs || []; pin = [e.x, e.y + (o.fy || 0)]; draw();
    for (let i = 0; i < (o.frames || 4); i++) { for (let j = 0; j < (o.gap || 10); j++) { if (o.each) o.each(e, G); step(o) } fr.push({ cv: grab(o.w || 250, o.h || 180, o.dy), lab: labs[i] || '' }) }
    if (o.then) { let m = 0; while (!o.then(e, G) && m++ < 1500) { if (o.each) o.each(e, G); step(o) } for (let i = 0; i < (o.frames2 || 3); i++) { for (let j = 0; j < (o.gap2 || 5); j++) { if (o.each) o.each(e, G); step(o) } fr.push({ cv: grab(o.w || 250, o.h || 180, o.dy), lab: (o.labs2 || [])[i] || '' }) } }
    pin = null; ROWS.push({ title: o.title, sub: o.sub || '', fr }); return 'ok ' + o.title;
  }
  function sheet(name) {
    const K = SC / 1.3, TW = Math.round(150 * K), LH = Math.round(26 * K), TH = Math.round(46 * K), fw = Math.max(...ROWS.map(r => r.fr[0].cv.width)), nmax = Math.max(...ROWS.map(r => r.fr.length)), W = TW + nmax * (fw + 4) + 8, H = TH + ROWS.reduce((s, r) => s + r.fr[0].cv.height + LH, 0);      /* 字跟着截图的倍数放大 */
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'); c.fillStyle = '#16130f'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#efe6d3'; c.font = '700 ' + Math.round(24 * K) + 'px ' + FONTS; c.textBaseline = 'middle'; c.fillText(name, 12, TH / 2); let y = TH;
    for (const r of ROWS) {
      const h = r.fr[0].cv.height; c.fillStyle = '#e0b040'; c.font = '700 ' + Math.round(20 * K) + 'px ' + FONTS; c.fillText(r.title, 10, y + 22 * K); c.fillStyle = '#b5a990'; c.font = Math.round(13 * K) + 'px ' + FONT;
      const words = r.sub.split(' '); let ly = y + 48 * K, line = ''; for (const w of words) { if (c.measureText(line + w).width > TW - 16) { c.fillText(line, 10, ly); ly += 18 * K; line = '' } line += w + ' ' } c.fillText(line, 10, ly);
      r.fr.forEach((f, i) => { const x = TW + i * (fw + 4); c.drawImage(f.cv, x, y); c.strokeStyle = f.lab[0] === '出' ? '#b8392b' : '#3a342c'; c.lineWidth = f.lab[0] === '出' ? 3 * K : 1; c.strokeRect(x + .5, y + .5, f.cv.width - 1, h - 1); c.fillStyle = f.lab[0] === '出' ? '#ff8a70' : '#b5a990'; c.font = (f.lab[0] === '出' ? '700 ' : '') + Math.round(13 * K) + 'px ' + FONT; c.fillText(f.lab, x + 4, y + h + 12 * K) });
      y += h + LH;
    }
    let yy = TH; const geo = ROWS.map(r => { const g = [yy, r.fr[0].cv.height + LH, TW + r.fr.length * (fw + 4)]; yy += g[1]; return g }); ROWS.length = 0; return { url: cv.toDataURL('image/png'), geo, fw, tw: TW };
  }
  /* 野外：把旁边的小怪挪到远处去（只留要截的那只和它召出来的），画面干净些 */
  function solo(mob) { const G = __dbg.G, e = G.units.find(u => u.mob === mob && u.alive); let n = 0; for (let i = G.units.length - 1; i >= 0; i--) { const m = G.units[i]; if (m.team === 1 && m !== e && !(e && m.sumBy === e.id)) { G.units.splice(i, 1); delete G.byId[m.id]; n++ } } G.respawn.length = 0; for (let i = G.zones.length - 1; i >= 0; i--) if (G.zones[i].s !== (e && e.id)) G.zones.splice(i, 1); return n }
  return { move, still, sheet, step, draw, solo, rows: ROWS };
})();
