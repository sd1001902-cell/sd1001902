/* FIG 是外观数据、装备画笔和所有人物绘制的共用入口。
   FIG.draw(ctx, x, y, look, pose) 中 (x,y) 为脚底。 */
const FIG = (() => {
/* @include art/figures/body.js */
/* @include art/figures/details.js */
  return { draw:KH_FUSION.draw, mountLeg:KH_FUSION.mountLeg, look, top, BUILD, OUTFIT, height: B => B.leg + B.torso + B.hd * 1.76, wear: null, h: { slashFx, castRing, castFx, swapBrush(g) { const old = c; c = g; return old }, fs, poly, ell, limb, glow, sh, hex, lerp, cl, ease, sleeveCuff } };
})();

