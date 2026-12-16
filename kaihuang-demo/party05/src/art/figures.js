/* 开荒 · 人物画法（0.4 起替掉原来的三维骨架小人；样板在 kaihuang/yangban）
   三头身、侧身四分之三朝右（朝左就翻过来）。先勾墨线再平涂，脸看得清。
   一个人 = 身量（种族）+ 行头（职业 × 阵营 × 档次）+ 动作（站、走、劈、射、施法）。
   FIG.draw(ctx, x, y, look, pose)：x,y 是脚底；pose = { t, dir, s, mv, ph, act:{k,p} } */
const FIG = (() => {
/* @include art/figures/body.js */
/* @include art/figures/details.js */
  return { draw, trialKind, mountLeg:L=>trialKind(L)?14:brush?body4(L).leg:L.B.leg, look, top, BUILD, OUTFIT, height: B => B.leg + B.torso + B.hd * 1.76, wear: null, h: { slashFx, castRing, castFx, swapBrush(g) { const old = c; c = g; return old }, fs, poly, ell, limb, glow, sh, hex, lerp, cl, ease, sleeveCuff, weapon, shield } };
})();

