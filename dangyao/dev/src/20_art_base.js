/* ================= 画像公共部分：当前画布 c、配色 ================= */
let c = null;                       // 所有画法都往 c 上画；用 withCtx 换画布
const INK = '#1c1915', RED = '#b3392b', GOLD = '#c39a3a', PAPER = '#efe6d3';
let boss = null;                    // 老画法里用到的占位
function withCtx(g, fn) { const o = c; c = g; try { fn() } finally { c = o } }
function rng(s) { return () => { s = (Math.imul(s, 1664525) + 1013904223) | 0; return (s >>> 0) / 4294967296 } }   // 老画法里画电光用的小随机数
