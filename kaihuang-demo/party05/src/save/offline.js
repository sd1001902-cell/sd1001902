/* —— 离线缓存（sw.js，由 build.cjs 生成）：联网打开过一次以后断网也能打开，去过的图、听过的音乐随用随存，整包下载由玩家手动发起。
   这里管注册、「存档与换机」最下面「离线」一栏（存了多少、下载全部、进度条）和首页的两个小提示。
   新版：缓存里已经换成新版、这一页还是旧的（手机加到主屏幕后一直没关），首页亮「换上新版」，点一下重新打开。 —— */
const KH_SW = { reg: null, s: null, err: '', checked: 0 };
function khVer() { try { return document.querySelector('meta[name="kh-ver"]').content || '' } catch { return '' } }      // 这一页的版本，网页开头写着
function khOfflineStale(s, ver) { return !!(s && ver && s.pv && s.pv === s.v && s.v !== ver) }      // 新版已经装好存好，这一页还是旧的
function khOfflineText() {
  const s = KH_SW.s, P = KH_PACK, mb = khMB(P.have) + ' / ' + khMB(P.all) + ' MB';
  if (KH_SW.err) return KH_SW.err;
  if (!s) return '正在准备离线缓存…';
  if (P.on) return (P.all ? '正在下载 ' + khPackPct() + '% · ' + mb : '正在看还差多少') + ' · 别锁屏';
  const mine = khVer(), ver = ' · 版本 ' + String(mine || s.v).slice(0, 6) + (khOfflineStale(s, mine) ? '，新版 ' + String(s.v).slice(0, 6) + ' 已下好，回首页点「换上」' : '');
  const say = P.note || (P.all && P.have >= P.all ? '全部下好了，断网随便玩' : s.page ? '去过的地方断网也能玩' : '联网打开过一次以后，断网也能打开');
  return say + (P.all && P.have < P.all ? ' · 已存 ' + mb : '') + ver;
}
function khOfflineRender() {
  const at = id => document.getElementById(id), P = KH_PACK, need = P.all - P.have, mark = khPackMark();
  const e = at('khOffline'); if (e) e.textContent = khOfflineText();
  const all = at('khPackAll');
  if (all) {
    all.hidden = !KH_SW.s || !P.on && !(need > 0);
    all.disabled = !P.on && navigator.onLine === false;
    all.textContent = P.on ? '暂停' : mark === '2' ? '补下更新（' + khMB(need) + ' MB）' : mark ? '接着下（还差 ' + khMB(need) + ' MB）' : '下载全部（约 ' + khMB(need) + ' MB，连 Wi-Fi）';
  }
  const bar = at('khPackBar');
  if (bar) { bar.hidden = !(P.on || /[13]/.test(mark) && need > 0); const i = bar.firstElementChild; if (i) i.style.width = khPackPct() + '%' }
  const b = at('khUpdate'); if (b) b.hidden = !khOfflineStale(KH_SW.s, khVer());
  const tip = at('khPackTip');      // 首页：正在下就报进度；半路断了、更新后又差几张就提醒一句。自己点的暂停不提醒
  if (tip) {
    tip.hidden = !!b && !b.hidden || !(P.on || /[12]/.test(mark) && need > 0);
    tip.textContent = P.on ? '离线下载 ' + khPackPct() + '%' : mark === '2' ? '离线包有更新 · ' + khMB(need) + ' MB' : '离线下载停在 ' + khPackPct() + '%';
  }
}
/* —— 整包下载：图和音乐一次存到手机，以后断网哪里都能去。一共多大、还差哪些由 sw.js 算，网页一张一张地要
   （一件事做太久，手机系统会把 sw.js 停掉），随时能停，断在哪下次从哪接着；更新以后只差变了的那几张。 —— */
const KH_PACK = { on: false, run: 0, all: 0, have: 0, note: '', keep: null, lock: null, at: 0, wait: new Set() };
function khMB(n) { return n > 0 ? Math.max(1, Math.round(n / 1e6)) : 0 }
function khPackPct() { const P = KH_PACK; return P.all ? Math.min(P.have < P.all ? 99 : 100, Math.floor(100 * P.have / P.all)) : 0 }
function khPackMark(v) { try { if (v) localStorage.setItem('kh_party05_pack', v); return localStorage.getItem('kh_party05_pack') || '' } catch { return '' } }      // 1 下到一半，2 下全过，3 自己点了暂停
function khSwCall(msg, ms) {      // 问 sw.js 一句，等它回话。切走再回来时那边可能已经被系统停了，wake 让它重问
  return new Promise((ok, no) => {
    const w = khOfflineWorker(); if (!w || typeof MessageChannel !== 'function') return no(Error('off'));
    const { port1, port2 } = new MessageChannel();
    const end = (f, v) => { clearTimeout(t); KH_PACK.wait.delete(wake); port1.onmessage = null; port1.close(); f(v) };
    const wake = () => end(no, Error('wake')), t = setTimeout(() => end(no, Error('late')), ms);
    KH_PACK.wait.add(wake); port1.onmessage = e => end(ok, e.data); w.postMessage(msg, [port2]);
  });
}
async function khPackLook() {      // 打开存档页、装好新版时看一眼存了多少，不下载
  const P = KH_PACK; if (P.on) return;
  try { const p = await khSwCall({ k: 'pack', brief: 1 }, 15000); if (P.on || !p.all) return; P.all = p.all; P.have = p.have; if (p.have >= p.all) khPackMark('2') } catch { }
  khOfflineRender();
}
async function khKeep() {      // 请系统别自动清掉存档和存好的图。批不批由系统定，从主屏幕图标打开的更容易批
  try { const s = navigator.storage; if (s && s.persist) KH_PACK.keep = await s.persisted() || await s.persist() } catch { }
}
async function khPackAwake() {      // 下载时屏幕别自己灭；切走再回来要重新申请
  const P = KH_PACK;
  try {
    if (P.on && !P.lock && !document.hidden && navigator.wakeLock) {
      const l = await navigator.wakeLock.request('screen'); if (!P.on) return l.release();
      P.lock = l; l.addEventListener('release', () => { if (P.lock === l) P.lock = null });
    } else if (!P.on && P.lock) { const l = P.lock; P.lock = null; await l.release() }
  } catch { }
}
function khPackStop(note) {
  const P = KH_PACK; P.on = false; P.run++; P.note = note;
  for (const f of [...P.wait]) f();
  khPackAwake(); khOfflineRender(); if (note && SCREEN === 'play') toast('离线下载停了 · ' + note);
}
async function khPackGo() {
  const P = KH_PACK, rest = ms => new Promise(ok => setTimeout(ok, ms));
  if (P.on) { if (khPackMark() !== '2') khPackMark('3'); return khPackStop('已暂停') }
  if (navigator.onLine === false) return khPackStop('现在没网，连上再下');
  const run = ++P.run, live = () => P.on && P.run === run;
  P.on = true; P.note = ''; if (khPackMark() !== '2') khPackMark('1');
  khPackAwake(); khKeep(); khOfflineRender();
  let miss = 0;
  try {
    let p = await khSwCall({ k: 'pack' }, 30000);
    for (let round = 0; live(); round++) {
      if (!p.all) return khPackStop('离线缓存还没准备好，过会儿再点');
      P.all = p.all; P.have = p.have; khOfflineRender();
      if (!p.left.length) { khPackMark('2'); khPackStop(''); return toast('全部下好了，断网也能玩') }
      if (round > 2) return khPackStop('还有几张没下成，再点一次');
      const need = p.all - p.have, room = await khPackRoom(); if (!live()) return;
      if (room < need) return khPackStop('手机空间不够，先腾出 ' + khMB(need - room) + ' MB');
      const todo = p.left;
      await Promise.all([0, 1, 2, 3].map(async lane => {
        while (todo.length && live()) {
          if (lane > 1 && SCREEN === 'play') { await rest(1000); continue }      // 边玩边下只开两路，不抢画面
          const it = todo.shift(); let r;
          try { r = await khSwCall({ k: 'grab', u: it[0] }, 180000) } catch (e) { r = e.message === 'wake' ? { again: 1 } : { net: 1 } }
          if (!live()) return;
          if (r.ok || r.gone) { miss = 0; if (r.ok) P.have += it[1]; if (Date.now() - P.at > 200) { P.at = Date.now(); khOfflineRender() } }
          else if (r.again) todo.unshift(it);
          else if (r.full) return khPackStop('手机空间不够，腾出一些再点');
          else if (++miss > 5 || navigator.onLine === false) return khPackStop(r.bad ? '服务器忙，过会儿再点' : '网断了，停在这里');
          else await rest(r.bad === 429 ? 4000 : 700);
        }
      }));
      if (live()) p = await khSwCall({ k: 'pack' }, 30000);      // 重新对一遍账，漏的再补
    }
  } catch { if (live()) khPackStop('停了一下，再点接着下') }
}
async function khPackRoom() { try { const e = await navigator.storage.estimate(); return e.quota - e.usage } catch { return Infinity } }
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
  n.addEventListener('controllerchange', () => { khOfflineAsk(); if (khPackMark() || SCREEN === 'transfer') khPackLook() });
  n.register('./sw.js').then(reg => {
    KH_SW.reg = reg; khOfflineCheck(true);
    const w = reg.installing || reg.waiting; if (w) w.addEventListener('statechange', () => khOfflineAsk());
    reg.addEventListener('updatefound', () => { const n = reg.installing; if (n) n.addEventListener('statechange', () => khOfflineAsk()) });
    khOfflineAsk(); if (khPackMark()) khPackLook();
  }).catch(() => { KH_SW.err = '离线缓存没开成，联网时重新打开再试'; khOfflineRender() });
  setInterval(() => { if (khOfflineVisible()) { khOfflineAsk(); if (Date.now() - KH_SW.checked > 600000) khOfflineCheck(true) } }, 15000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) return; khOfflineCheck(); khOfflineAsk(); if (KH_PACK.on) { for (const f of [...KH_PACK.wait]) f(); khPackAwake() } });
  window.addEventListener('online', () => { khOfflineCheck(true); khOfflineAsk(); if (!KH_PACK.on) KH_PACK.note = ''; khOfflineRender() });
  window.addEventListener('offline',khOfflineRender);
  const all = document.getElementById('khPackAll'); if (all) all.onclick = khPackGo;
  const tip = document.getElementById('khPackTip'); if (tip) tip.onclick = khPortalOpen;
  if (!/Firefox\//.test(navigator.userAgent || '')) khKeep();      // 火狐会弹窗问，留到点下载时再请
  const b = document.getElementById('khUpdate'); if (b) b.addEventListener('click', () => { b.disabled = true; b.textContent = '正在换上新版…'; location.reload() });
  khOfflineRender();
}
window.addEventListener('load', khOfflineInit);
