/* 样板图用的页面脚本（由 test/anim.py 塞进游戏页面）：把内核的时间一拍一拍往前拨，等某只怪出某一招，
   在蓄势、出手、收招的几个时刻各截一格真实的战场画面，排成一行；一只怪的所有招排成一张图。 */
window.AB = (() => {
  const SC = 1.3, ROWS = []; let pin = null;
  const hold = () => { const G = __dbg.G; for (const u of G.party) { u.alive = true; u.hp = Math.max(u.hp, u.hpMax * .8) } };
  function draw() { if (pin) { const Z = VIEW.z, hw = LW / 2 / Z, hh = LH / 2 / (Z * KY); SCENE.lim = { x0: pin[0] - hw, x1: pin[0] + hw, y0: pin[1] - hh, y1: pin[1] + hh }; CAM.x = pin[0]; CAM.y = pin[1] } FX.shake = 0; FX.flash = 0; FX.texts.length = 0; FDT = TICK; NOW += TICK; render(__dbg.G, 1) }
  function step(o) { const G = __dbg.G; tickG(G); metaEvents(); drainEvents(G); if (!o || !o.mortal) hold(); draw() }
  function grab(w, h, dy) { const cv = document.createElement('canvas'); cv.width = Math.round(w * SC); cv.height = Math.round(h * SC); const sx = (LW / 2 - w / 2) * PXS, sy = (LH / 2 - h * (dy || .6)) * PXS; cv.getContext('2d').drawImage(CV, sx, sy, w * PXS, h * PXS, 0, 0, cv.width, cv.height); return cv }
  /* o: { mob, n 招式名或 'atk', title, sub, prep(e, G), each(e, G), w, h, dy, taus(W, R), focus(an, e), max, odd } */
  function move(o) {
    const G = __dbg.G, e = G.units.find(u => u.mob === o.mob && u.alive); if (!e) return '找不到 ' + o.mob;
    if (o.prep) o.prep(e, G);
    for (const ab of e.abil) if (ab.a.cd) ab.t = ab.a.n === o.n ? 0 : Math.max(ab.t, 40); e.lock = 0;
    const seen = RS.get(e.id) && RS.get(e.id).an; let an = null, n = 0;
    while (n++ < (o.max || 1500)) { if (o.each) o.each(e, G); if (!o.keepHp) e.hp = Math.max(e.hp, e.hpMax * (o.hp || .9)); step(o); const r = RS.get(e.id), a = r && r.an; if (a && a !== seen && (o.n === 'atk' ? a.atk && (o.odd === undefined || (a.n & 1) === o.odd) : o.k ? a.k === o.k : a.a && a.a.n === o.n)) { an = a; break } }
    if (!an) return '没等到 ' + o.mob + ' 的 ' + o.n;
    const W = an.W, R = an.R, ts = o.taus ? o.taus(W, R) : [W * .3, W * .75, W - .08, W, W + .1, W + Math.min(R * .6, .4)], fr = [];
    const fc = o.focus ? o.focus(an, e) : an.lx !== undefined ? [(an.x0 + an.lx) / 2, (an.y0 + an.ly) / 2] : an.tx !== undefined && an.D < 260 ? [(an.x0 * 2 + an.tx) / 3, (an.y0 * 2 + an.ty) / 3] : [an.x0 + Math.cos(an.ang) * 40, an.y0 + Math.sin(an.ang) * 40];
    if (o.fy) fc[1] += o.fy; pin = fc; draw();
    for (const t of ts) { let g = 0; while (G.t - an.t0 < t - 1e-4 && g++ < 400) { if (o.each) o.each(e, G); step(o) } const d = G.t - an.t0; fr.push({ cv: grab(o.w || 250, o.h || 180, o.dy), lab: d < W - 1e-4 ? '蓄势 ' + d.toFixed(2) + ' 秒' : d < W + .02 ? '出手（伤害这一拍）' : '收招 +' + (d - W).toFixed(2) + ' 秒' }) }
    pin = null; ROWS.push({ title: o.title || o.n, sub: (o.sub || '') + '〔' + an.k + '〕' + (W ? ' 蓄势 ' + W.toFixed(2) + ' 秒' : ''), fr });
    for (let i = 0; i < (o.after || 20); i++) step(o);
    return 'ok ' + o.n + ' → ' + an.k + ' W=' + W.toFixed(2);
  }
  /* 不是招式、是一种状态（披护羽、垂死、水幕、露破绽……）：等 when 成立，隔几拍截一格 */
  function still(o) {
    const G = __dbg.G, e = G.units.find(u => u.mob === o.mob && u.alive); if (!e) return '找不到 ' + o.mob; if (o.prep) o.prep(e, G); let n = 0;
    while (!o.when(e, G) && n++ < (o.max || 1500)) { if (o.each) o.each(e, G); step(o) } if (!o.when(e, G)) return '没等到 ' + (o.title || '');
    const fr = [], labs = o.labs || []; pin = [e.x, e.y + (o.fy || 0)]; draw();
    for (let i = 0; i < (o.frames || 4); i++) { for (let j = 0; j < (o.gap || 10); j++) { if (o.each) o.each(e, G); step(o) } fr.push({ cv: grab(o.w || 250, o.h || 180, o.dy), lab: labs[i] || '' }) }
    pin = null; ROWS.push({ title: o.title, sub: o.sub || '', fr }); return 'ok ' + o.title;
  }
  function sheet(name) {
    const TW = 150, fw = Math.max(...ROWS.map(r => r.fr[0].cv.width)), nmax = Math.max(...ROWS.map(r => r.fr.length)), W = TW + nmax * (fw + 4) + 8, H = 46 + ROWS.reduce((s, r) => s + r.fr[0].cv.height + 26, 0);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'); c.fillStyle = '#16130f'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#efe6d3'; c.font = '700 24px ' + FONTS; c.textBaseline = 'middle'; c.fillText(name, 12, 23); let y = 46;
    for (const r of ROWS) {
      const h = r.fr[0].cv.height; c.fillStyle = '#e0b040'; c.font = '700 20px ' + FONTS; c.fillText(r.title, 10, y + 22); c.fillStyle = '#b5a990'; c.font = '13px ' + FONT;
      const words = r.sub.split(' '); let ly = y + 48, line = ''; for (const w of words) { if (c.measureText(line + w).width > TW - 16) { c.fillText(line, 10, ly); ly += 18; line = '' } line += w + ' ' } c.fillText(line, 10, ly);
      r.fr.forEach((f, i) => { const x = TW + i * (fw + 4); c.drawImage(f.cv, x, y); c.strokeStyle = f.lab[0] === '出' ? '#b8392b' : '#3a342c'; c.lineWidth = f.lab[0] === '出' ? 3 : 1; c.strokeRect(x + .5, y + .5, f.cv.width - 1, h - 1); c.fillStyle = f.lab[0] === '出' ? '#ff8a70' : '#b5a990'; c.font = (f.lab[0] === '出' ? '700 ' : '') + '13px ' + FONT; c.fillText(f.lab, x + 4, y + h + 12) });
      y += h + 26;
    }
    let yy = 46; const geo = ROWS.map(r => { const g = [yy, r.fr[0].cv.height + 26, TW + r.fr.length * (fw + 4)]; yy += g[1]; return g }); ROWS.length = 0; return { url: cv.toDataURL('image/png'), geo, fw };
  }
  return { move, still, sheet, step, draw, rows: ROWS };
})();
