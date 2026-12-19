/* —— 离线缓存（sw.js，由 build.cjs 生成）：联网打开过一次以后断网也能打开，音乐在后台存下来。
   这里只管注册和在「存档与换机」里显示「离线」一栏：网页存好了没有、音乐存了几首、这次是不是断网打开的。 —— */
const KH_SW = { reg: null, s: null, err: '' };
function khOfflineText() {
  const s = KH_SW.s;
  if (KH_SW.err) return KH_SW.err;
  if (!s) return '正在准备离线缓存…';
  const music = s.music >= s.total ? '音乐 ' + s.total + ' 首都已存' : '音乐已存 ' + s.music + '/' + s.total + (s.warming ? '，正在后台下载' : '，联网时会接着存');
  return (s.page ? '断网也能打开' : '联网打开过一次以后，断网也能打开') + ' · ' + music + (s.served === 'cache' ? ' · 这次是用离线缓存打开的' : '') + ' · 版本 ' + String(s.v).slice(0, 6);
}
function khOfflineRender() { const e = document.getElementById('khOffline'); if (e) e.textContent = khOfflineText() }
function khOfflineWorker() { const n = navigator.serviceWorker; return n.controller || KH_SW.reg && (KH_SW.reg.active || KH_SW.reg.waiting || KH_SW.reg.installing) }
function khOfflineAsk(k = 'status') { const w = khOfflineWorker(); if (w && w.state !== 'redundant') w.postMessage({ k }) }
function khOfflineInit() {
  if (typeof navigator === 'undefined' || !navigator.serviceWorker) { KH_SW.err = '这个浏览器不支持离线缓存，断网时请别关页面'; return khOfflineRender() }
  if (location.protocol !== 'https:' && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
  const n = navigator.serviceWorker;
  n.addEventListener('message', e => { if (e.data && e.data.k === 'kh-offline') { KH_SW.s = e.data; KH_SW.err = ''; khOfflineRender() } });
  n.addEventListener('controllerchange', () => khOfflineAsk());
  n.register('./sw.js').then(reg => {
    KH_SW.reg = reg; reg.update().catch(() => null);
    const w = reg.installing || reg.waiting; if (w) w.addEventListener('statechange', () => khOfflineAsk());
    khOfflineAsk();
    setTimeout(() => { if (navigator.onLine !== false) khOfflineAsk('warm') }, 15000);      // 打开一会儿以后后台把音乐存下来，不和开场抢网速
  }).catch(() => { KH_SW.err = '离线缓存没开成，联网时重新打开再试'; khOfflineRender() });
  setInterval(() => { if (!document.hidden) khOfflineAsk() }, 15000);
  window.addEventListener('online', () => khOfflineAsk('warm'));
  khOfflineRender();
}
window.addEventListener('load', khOfflineInit);
