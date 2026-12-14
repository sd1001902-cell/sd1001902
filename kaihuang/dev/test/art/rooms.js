// 副本场景全图（帮手「丙」）：每个场景整间缩小画（底图 + 景物 + 光），绿色虚线是能走的范围（检查景物有没有放进去）。
// 用法：python3 test/art.py test/art/rooms.js out/样板-场景全图.png 1280 2300 <网址>
window.__LIST = [['jiaolin'], ['huochao', { pillars: [[-230, -30], [230, -30], [-230, -280], [230, -280]] }], ['duanya'], ['shuangqin'], ['xiongtan'], ['qianting'], ['yuanchao'],
  ['jitan', {}, { hw: 800, hh: 550 }], ['rongyan', {}, { hw: 800, hh: 550 }], ['xinghai', {}, { hw: 600, hh: 600, round: 1 }], ['gumu', {}, { hw: 800, hh: 550 }]];
window.__SHOWB = 1; window.__K = .36; window.__CHH = 380;

const LIST = window.__LIST;
const COLS = window.__COLS || 2, CW = window.__CW || 640, k = window.__K || .42, SHOWB = window.__SHOWB;
const rows = Math.ceil(LIST.length / COLS), CH = window.__CHH || 330;
const c = ART_CV(COLS * CW, rows * CH, '#000');
LIST.forEach(([n, S, bd], i) => {
  const cx = (i % COLS) * CW + CW / 2, cy = Math.floor(i / COLS) * CH + CH / 2 + 18;
  const B = bd || { hw: 580, hh: 400, round: 0 }, g = bakeStage(n, B, 1.2, S || {}), P = [];
  STAGE_SCENE[n].props(null, (kk, x, y, sp, o) => P.push(Object.assign({ k: kk, x, y, sp }, o)), B, S || {}); P.sort((a, b) => a.y - b.y);
  c.save(); c.beginPath(); c.rect(cx - CW / 2 + 2, cy - CH / 2 - 16, CW - 4, CH - 4); c.clip(); c.translate(cx, cy);
  c.drawImage(g.cv, -g.ox * k, -g.oy * KY * k, g.cv.width / g.bs * k, g.cv.height / g.bs * k);
  if (S && S.pillars) for (const p of S.pillars) { c.fillStyle = '#8a8272'; c.beginPath(); c.ellipse(p[0] * k, p[1] * KY * k, 26 * k, 26 * k * KY, 0, 0, TAU); c.fill(); c.fillRect(p[0] * k - 9 * k, p[1] * KY * k - 90 * k, 18 * k, 90 * k) }
  for (const p of P) { const sp = p.sp, s = k * (p.sc || 1); c.drawImage(sp.cv, p.x * k - sp.ax * s, p.y * KY * k - sp.ay * s, sp.w * s, sp.h * s); if (p.glow) LIGHTS.push({ x: cx + p.x * k, y: cy + (p.y * KY - p.glow[1]) * k, r: p.glow[2] * k, c: p.glow[0], a: p.glow[3] || .45 }); if (p.k === 'brazier') LIGHTS.push({ x: cx + p.x * k, y: cy + (p.y * KY - 46) * k, r: 118 * k * (p.big ? 1.5 : 1), c: 'fire', a: .55 }) }
  if (SHOWB) { c.strokeStyle = 'rgba(0,255,120,.8)'; c.setLineDash([4, 4]); c.lineWidth = 1; if (B.round) { c.beginPath(); c.ellipse(0, 0, B.hw * k, B.hh * KY * k, 0, 0, TAU); c.stroke() } else c.strokeRect(-B.hw * k, -B.hh * KY * k, B.hw * 2 * k, B.hh * 2 * KY * k); c.setLineDash([]) }
  c.restore();
  c.font = '700 15px sans-serif'; c.fillStyle = '#f0e4c4'; c.fillText(STAGE_SCENE[n].n + '（' + n + '）', cx - CW / 2 + 10, cy - CH / 2 - 0);
});
ART_LIGHTS(c);
return 'ok';
