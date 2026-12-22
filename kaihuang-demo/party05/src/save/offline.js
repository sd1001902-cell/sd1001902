/* —— 离线缓存（sw.js，由 build.cjs 生成）：联网打开过一次以后断网也能打开，听到的音乐随播随存，整包下载由玩家手动发起。
   这里只管注册和在「存档与换机」里显示「离线」一栏：网页存好了没有、音乐存了几首、这次是不是断网打开的。
   新版：缓存里已经换成新版、这一页还是旧的（手机加到主屏幕后一直没关），首页亮「换上新版」，点一下重新打开。 —— */
const KH_SW = { reg: null, s: null, err: '', checked: 0 };
function khVer() { try { return document.querySelector('meta[name="kh-ver"]').content || '' } catch { return '' } }      // 这一页的版本，网页开头写着
function khOfflineStale(s, ver) { return !!(s && ver && s.pv && s.pv === s.v && s.v !== ver) }      // 新版已经装好存好，这一页还是旧的
function khOfflineText() {
  const s = KH_SW.s;
  if (KH_SW.err) return KH_SW.err;
  if (!s) return '正在准备离线缓存…';
  const music = s.music >= s.total ? '音乐 ' + s.total + ' 首都已存' : '音乐已存 ' + s.music + '/' + s.total + (s.warming ? '，正在后台下载' : '，按需缓存');
  const mine = khVer(), ver = ' · 版本 ' + String(mine || s.v).slice(0, 6) + (khOfflineStale(s, mine) ? '，新版 ' + String(s.v).slice(0, 6) + ' 已下好，回首页点「换上」' : '');
  return (s.page ? '断网也能打开' : '联网打开过一次以后，断网也能打开') + ' · ' + music + (s.served === 'cache' ? ' · 这次是用离线缓存打开的' : '') + ver;
}
function khOfflineRender() {
  const e = document.getElementById('khOffline'); if (e) e.textContent = khOfflineText();
  const all=document.getElementById('khMusicAll'),s=KH_SW.s;
  if(all){
    all.hidden=!s||s.music>=s.total;
    all.disabled=!!s?.warming||navigator.onLine===false;
    all.textContent=s?.warming?'正在保存全部音乐…':'下载全部音乐（约 27 MB，建议连 Wi-Fi）';
  }
  const b = document.getElementById('khUpdate'); if (b) b.hidden = !khOfflineStale(KH_SW.s, khVer());
}
function khOfflineCheck(force) {      // 让浏览器看看 sw.js 有没有新版；回到前台、联网、每十分钟各看一次
  if (!KH_SW.reg || navigator.onLine === false || !force && Date.now() - KH_SW.checked < 60000) return;
  KH_SW.checked = Date.now(); KH_SW.reg.update().catch(() => null);
}
function khOfflineWorker() { const n = navigator.serviceWorker; return n.controller || KH_SW.reg && (KH_SW.reg.active || KH_SW.reg.waiting || KH_SW.reg.installing) }
function khOfflineVisible(){return !document.hidden&&(SCREEN==='home'||SCREEN==='transfer')}
function khOfflineAsk(k = 'status') { if(k==='status'&&!khOfflineVisible())return;const w = khOfflineWorker(); if (w && w.state !== 'redundant') w.postMessage({ k }) }
function khOfflineInit() {
  if (typeof navigator === 'undefined' || !navigator.serviceWorker) { KH_SW.err = '这个浏览器不支持离线缓存，断网时请别关页面'; return khOfflineRender() }
  if (location.protocol !== 'https:' && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
  const n = navigator.serviceWorker;
  n.addEventListener('message', e => { if (e.data && e.data.k === 'kh-offline') { KH_SW.s = e.data; KH_SW.err = ''; khOfflineRender() } });
  n.addEventListener('controllerchange', () => khOfflineAsk());
  n.register('./sw.js').then(reg => {
    KH_SW.reg = reg; khOfflineCheck(true);
    const w = reg.installing || reg.waiting; if (w) w.addEventListener('statechange', () => khOfflineAsk());
    reg.addEventListener('updatefound', () => { const n = reg.installing; if (n) n.addEventListener('statechange', () => khOfflineAsk()) });
    khOfflineAsk();
  }).catch(() => { KH_SW.err = '离线缓存没开成，联网时重新打开再试'; khOfflineRender() });
  setInterval(() => { if (khOfflineVisible()) { khOfflineAsk(); if (Date.now() - KH_SW.checked > 600000) khOfflineCheck(true) } }, 15000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { khOfflineCheck(); khOfflineAsk() } });
  window.addEventListener('online', () => { khOfflineCheck(true); khOfflineAsk();khOfflineRender() });
  window.addEventListener('offline',khOfflineRender);
  const all=document.getElementById('khMusicAll');
  if(all)all.onclick=()=>{
    if(all.disabled||!KH_SW.s||!khOfflineWorker()||navigator.onLine===false)return;
    KH_SW.s.warming=true;khOfflineRender();khOfflineAsk('warm');
  };
  const b = document.getElementById('khUpdate'); if (b) b.addEventListener('click', () => { b.disabled = true; b.textContent = '正在换上新版…'; location.reload() });
  khOfflineRender();
}
window.addEventListener('load', khOfflineInit);
