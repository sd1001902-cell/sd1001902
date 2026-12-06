/* 异兽画像的公共部分：每只朝右画，脚踩在 y≈30；s = { fx: 挨打变色, st: 被定住, atk: 0..1 出手姿势 }，t = 秒。
   各只的画在 art_hi.js、art_hi2.js、art_hi3.js；首领在 art3.js；妖物在 foes.js。 */
const ART = {};
const FX = (s, a, b) => s.fx ? b : a;
