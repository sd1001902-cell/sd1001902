/* ================= 基础工具（不碰画面，模拟脚本也用） ================= */
const TAU = Math.PI * 2;
let _seed = (Date.now() ^ 0x9e3779b9) >>> 0;
function seed(s) { _seed = s >>> 0 }
function rnd() { _seed = (_seed + 0x6D2B79F5) | 0; let t = Math.imul(_seed ^ (_seed >>> 15), 1 | _seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
function rr(a, b) { return a + (b - a) * rnd() }
function ri(a, b) { return a + Math.floor(rnd() * (b - a + 1)) }
function pick(a) { return a[Math.floor(rnd() * a.length)] }
function chance(p) { return rnd() < p }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v }
function lerp(a, b, u) { return a + (b - a) * u }
function dist2(ax, ay, bx, by) { const dx = ax - bx, dy = ay - by; return dx * dx + dy * dy }
function wpick(items, wf) { let s = 0; for (const it of items) s += wf(it); let r = rnd() * s; for (const it of items) { r -= wf(it); if (r <= 0) return it } return items[items.length - 1] }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t } return a }
function fmtTime(t) { t = Math.max(0, Math.floor(t)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0') }
function fmtNum(n) { n = Math.round(n); return n >= 1e8 ? (n / 1e8).toFixed(1) + '亿' : n >= 1e4 ? (n / 1e4).toFixed(1) + '万' : String(n) }

/* 空间格子：每帧把妖物放进格子，招式按范围查 */
const CELL = 40;
const GR = { m: new Map(), used: [], n: 0 };
function grClear() { for (const a of GR.used) a.length = 0; GR.used.length = 0; if (++GR.n > 600) { GR.m.clear(); GR.n = 0 } }
function grKey(cx, cy) { return (cx + 4096) * 8192 + (cy + 4096) }
function grAdd(e) { const k = grKey(Math.floor(e.x / CELL), Math.floor(e.y / CELL)); let a = GR.m.get(k); if (!a) { a = []; GR.m.set(k, a) } if (!a.length) GR.used.push(a); a.push(e) }
// 对范围内每只活着的妖物调用 fn(e, 距离平方)
function forNear(x, y, r, fn) {
  const x0 = Math.floor((x - r - 30) / CELL), x1 = Math.floor((x + r + 30) / CELL), y0 = Math.floor((y - r - 30) / CELL), y1 = Math.floor((y + r + 30) / CELL);
  for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) {
    const a = GR.m.get(grKey(cx, cy)); if (!a) continue;
    for (let i = 0; i < a.length; i++) { const e = a[i]; if (e.dead) continue; const dx = e.x - x, dy = e.y - y, rr2 = r + e.r, d2 = dx * dx + dy * dy; if (d2 <= rr2 * rr2) fn(e, d2) }
  }
}
function nearest(x, y, r, skip) { let best = null, bd = 1e18; forNear(x, y, r, (e, d2) => { if (d2 < bd && e !== skip && !(skip && skip.has && skip.has(e))) { bd = d2; best = e } }); return best }
function randNear(x, y, r) { let c = 0, got = null; forNear(x, y, r, e => { c++; if (rnd() * c < 1) got = e }); return got }
function countNear(x, y, r) { let c = 0; forNear(x, y, r, () => c++); return c }
// 找妖物最密的一处（抽样几只，数它周围的）
function densest(x, y, r, rr0 = 60) { let best = null, bc = -1; for (let i = 0; i < 6; i++) { const e = randNear(x, y, r); if (!e) break; const c = countNear(e.x, e.y, rr0); if (c > bc) { bc = c; best = e } } return best }
