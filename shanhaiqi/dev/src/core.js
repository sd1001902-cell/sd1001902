// 画好的图转成 blob: 短地址，不把几十 KB 的 base64 塞进 HTML（整页重画快很多，手机上不卡）
function cvURL(cv, type, q) {
  const d = cv.toDataURL(type || 'image/png', q);
  if (typeof URL === 'undefined' || !URL.createObjectURL || typeof Blob === 'undefined' || typeof atob === 'undefined') return d;
  try { const i = d.indexOf(','), b = atob(d.slice(i + 1)), a = new Uint8Array(b.length); for (let j = 0; j < b.length; j++) a[j] = b.charCodeAt(j); return URL.createObjectURL(new Blob([a], { type: d.slice(5, d.indexOf(';')) })); } catch (e) { return d; }
}
/* ================= 基础工具 ================= */
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// 大数字：一万以上用“万”，一亿以上用“亿”
function fmt(n) {
  n = Math.round(n);
  if (n >= 1e8) return (n / 1e8).toFixed(n >= 1e9 ? 1 : 2).replace(/\.?0+$/, '') + '亿';
  if (n >= 1e4) return (n / 1e4).toFixed(n >= 1e5 ? 1 : 2).replace(/\.?0+$/, '') + '万';
  return String(n);
}
const CN_NUM = '零一二三四五六七八九十';
function cnNum(n) { if (n <= 10) return CN_NUM[n]; if (n < 20) return '十' + (n % 10 ? CN_NUM[n % 10] : ''); if (n >= 1000) return String(n); if (n >= 100) { const h = Math.floor(n / 100), r = n % 100; return CN_NUM[h] + '百' + (r === 0 ? '' : r < 10 ? '零' + CN_NUM[r] : CN_NUM[Math.floor(r / 10)] + '十' + (r % 10 ? CN_NUM[r % 10] : '')); } const t = Math.floor(n / 10), o = n % 10; return CN_NUM[t] + '十' + (o ? CN_NUM[o] : ''); }
function fmtDur(sec) { sec = Math.max(0, Math.floor(sec)); const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60); return h ? `${h}小时${m}分` : m ? `${m}分钟` : `${sec % 60}秒`; }
