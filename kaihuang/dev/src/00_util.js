'use strict';
/* ================= 工具：随机数、确定性三角函数 ================= */
const PI = Math.PI, TAU = PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
function mkRng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
/* 战斗内核只用下面这三个（只有加减乘除），不用 Math.sin / cos / atan2：各家手机浏览器算出来才会一位不差，以后联机靠这个 */
function dsin(x) {
  x = x - TAU * Math.floor((x + PI) / TAU);
  if (x > PI / 2) x = PI - x; else if (x < -PI / 2) x = -PI - x;
  const s = x * x;
  return x * (1 + s * (-0.16666666666666666 + s * (0.008333333333333333 + s * (-0.0001984126984126984 + s * (0.0000027557319223985893 + s * -2.505210838544172e-8)))));
}
const dcos = x => dsin(x + PI / 2);
function datan2(y, x) {
  if (x === 0 && y === 0) return 0;
  const ax = Math.abs(x), ay = Math.abs(y), a = Math.min(ax, ay) / Math.max(ax, ay), s = a * a;
  let r = ((-0.0464964749 * s + 0.15931422) * s - 0.327622764) * s * a + a;
  if (ay > ax) r = PI / 2 - r; if (x < 0) r = PI - r; if (y < 0) r = -r; return r;
}
const angDiff = (a, b) => { let d = b - a; d = d - TAU * Math.floor((d + PI) / TAU); return d };
const len2 = (x, y) => Math.sqrt(x * x + y * y);
