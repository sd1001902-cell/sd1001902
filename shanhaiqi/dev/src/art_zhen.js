/* ================= 鸩：第九只神品的立绘 =================
   《中山经》女几之山「其鸟多鸩」；郭璞注：鸩大如雕，紫绿色，长颈赤喙，食蝮蛇头。
   画成一只张开双翼的大鸟：翅膀从玄紫过到孔雀绿、羽梢泛白；脖子长，红嘴里叼着一条蝮蛇，蛇身垂下来；
   冠上三根翎，尾羽长；脚下一圈淡淡的紫绿毒雾，几滴毒从蛇口落下（动得很慢）。 */
ART.zhen = birdRig2({
  c: ['#a888d8', '#5a3a8a', '#1c1238'], headC: '#3aa07e', bellyC: '#24164a',
  wing: [[0, '#120a26'], [.32, '#46287a'], [.58, '#2a8a6c'], [.84, '#9ad8b4'], [1, '#f2fff0']],
  wingA: [-.62, -2.25], wingS: [-1.02, -1.18], wingL: 1.28, pitch: -.04,
  neck: 1.3, beakL: 1.35, beak: '#d0281a', eye: '#f2e44a', eyeRing: '#160c22', legC: '#3a2618', legL: 1.15,
  tail: 'long', tailC: ['#120a26', '#46287a', '#2a8a6c', '#8a4ab0', '#2a8a6c'],
  crest: ['#2a8a6c', '#b070e0', '#2a8a6c'], crestL: 11, k: 1.04, mk: 'rgba(190,244,214,.9)',
  extra(s, t, a, hx, hy) {
    // 红嘴里叼着的蝮蛇：头被叼住，身子垂下来慢慢晃
    const bx = hx + 5 + 9.5 * 1.35, by = hy + 1.5 - a, sw = Math.sin(t * 1.8) * 2.4;
    const P = cPts(bx - 1, by + 1, bx + 9 + sw * .4, by + 12, bx - 6 + sw, by + 24, bx + 4 + sw * 1.4, by + 40, 20);
    brushP(P, u => 6.2 - u * 3.8, '#16220c'); brushP(P, u => 4.8 - u * 3.1, lgrad(bx, by, bx, by + 40, [[0, '#a8b84a'], [.6, '#6a8a2a'], [1, '#3a5218']]));
    c.fillStyle = 'rgba(28,36,12,.85)'; for (let i = 2; i < 18; i += 2) { const [x, y] = P[i], w = 2.2 - i * .08; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x, y - w * .8); c.lineTo(x + w, y); c.lineTo(x, y + w * .8); c.fill(); }
    // 蛇口往下滴的毒：一滴一滴，慢
    for (let i = 0; i < 2; i++) { const ph = (t * .35 + i * .5) % 1, [x, y] = P[P.length - 1]; c.globalAlpha = (1 - ph) * .85; c.fillStyle = '#9ae0a8'; c.beginPath(); c.ellipse(x, y + 3 + ph * 16, 1.4, 2, 0, 0, TAU); c.fill(); } c.globalAlpha = 1;
  },
});
// 脚下的毒雾画在身子后面：包一层
{ const body = ART.zhen; ART.zhen = (s, t) => { const a = s.atk || 0; c.save(); c.globalAlpha = .55; for (let i = 0; i < 4; i++) { const x = -26 + i * 18 + Math.sin(t * .8 + i) * 3; glow(x, 26, 20, i % 2 ? 'rgba(120,70,170,.45)' : 'rgba(60,160,120,.45)'); } c.restore(); body(s, t); }; }
Object.assign(ART_FRAME, { zhen: [5, -16, .82] });
