/* ================= 云存档（帮手「寅」，2026-12-15） =================
   多台设备一起玩：存档自动传到云上，换设备时输入取回码取回。用九幽回廊现成的云存档函数（Supabase 项目 jiuyou 的 cs_put / cs_list / cs_get，不建新表、不改库），路子照九幽回廊 ui.js 那一套。
   - 取回码 16 位（字母去掉 I、O，数字 2–9），显示成 KH-XXXX-XXXX-XXXX-XXXX，发请求时去掉前缀和横线；库里只存哈希。云上每个码每台设备留最近 3 份、总共 8 份。
   - 本机记在 localStorage（不放进 SAVE）：kh_dev = 这台设备的随机号；kh_cloud = { code 取回码, at 最后一次上传成功的时刻, got 最后一次取回的时刻, last 最后传上去那份的 id,
     seen 这台已经对过 / 取过 / 选过的、库里最新那份的 id, sig 最后传上去或者取回来那份的进度指纹, told 弹过「已开启」 }。
   - 传的内容：SAVE 的 JSON → 浏览器自带的 deflate（CompressionStream）→ base64url，写成 'JY2.KH1.原长.校验.数据'；浏览器太旧没有 deflate 就写 'JY2.KH0.' + JSON。读的时候两种都认。
     开头必须是 JY2.：库里的检查只收 JY2. 开头的（别的开头回「bad data」或者违反 cs_data_check）。后面跟 KH1 / KH0，九幽回廊那边拿到这种码只会说「不完整」，不会当成自己的存档读。
   - 自动上传：每次 saveGame 排一次，最快 20 秒后、离上次上传至少 90 秒；切到后台 / 关页面补传一次（整个请求 64KB 以内才用 keepalive）。没进度的新档不传。
   - 进度指纹 csSig：角色那一层的 JSON 去掉 last（上次在线）、guild（公会里的模拟玩家自己会涨）、soc（活人感那边记的「看到你几级了」，进主城才补、隔两秒才跟上）、day（每天的计数）、raid（每周重置）再算校验。没真玩（只是进主城、开关面板、挂着看频道）指纹不变就不传：
     放着没动的旧设备关页面时，不会把旧档顶成云上「最新的」。
   - 「云上有更新的」怎么判断：库里的 id 全库递增，不看各台设备的钟——别的设备在这台上次对过之后又传过（id 比 seen 大），而且进度指纹跟这台现在的不一样 → 先问「用云上的 / 用这台的」，问完之前不上传。
     什么时候对：开游戏 2.5 秒后；在后台待过 20 秒以上切回来；平时每次上传之前（关页面那一下来不及对，只靠指纹）。没连上就过一会儿再对，对上之前一直不上传（免得旧设备的旧进度压在新进度上面）。
   - 只在网页版生效：claude.ai 的页面、file://、本机测试（localhost、127.x、局域网地址）都不连；无头测试在页面里设 window.CS_TEST = 1 才连，window.CS_FAST = 1 把等待缩成几秒。
   挂进旧流程：70_main.js boot 里一行 csInit()；saveGame、buildMenu 在这里包一层（存完档排上传；设置页插「云存档」那一块）。选角色页的「云存档」按钮是 csInit 插进去的。 */
const CS_URL = 'https://ttmvtftgncavnocfvwrk.supabase.co/rest/v1/rpc/', CS_KEY = 'sb_publishable_Nbnc5vsX9YwHxRucF5Xo0A_sZxe7XvD';
const CS_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', CS_B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', CS_MAX = 600000, CS_KEEP = 63000;
const CS_TOLD = '云存档已开启：取回码在设置 → 云存档，截图存好';
let CS = { hold: true, busy: false, again: false, timer: 0, err: '', pend: null, found: null, pick: null, retry: 0, hidT: 0, leaving: false, checking: false, from: 'title', back: null }, CSC = null;
/* —— 打包：deflate + base64url，带原长和校验（跟九幽回廊的 JY2 一个做法，中间多一段 KH1） —— */
const csSum = u8 => { let a = 1, b = 0; for (let i = 0; i < u8.length; i++) { a = (a + u8[i]) % 65521; b = (b + a) % 65521 } return ((b << 16) | a) >>> 0 };
const csB64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 3) { const a = u8[i], b = i + 1 < u8.length ? u8[i + 1] : 0, c = i + 2 < u8.length ? u8[i + 2] : 0; s += CS_B64[a >> 2] + CS_B64[((a & 3) << 4) | (b >> 4)]; if (i + 1 < u8.length) s += CS_B64[((b & 15) << 2) | (c >> 6)]; if (i + 2 < u8.length) s += CS_B64[c & 63] } return s };
const csUnB64 = str => { const out = new Uint8Array(Math.floor(str.length * 3 / 4)); let acc = 0, bits = 0, j = 0; for (let i = 0; i < str.length; i++) { const v = CS_B64.indexOf(str[i]); if (v < 0) throw new Error('cut'); acc = ((acc << 6) | v) & 0xffff; bits += 6; if (bits >= 8) { bits -= 8; out[j++] = (acc >> bits) & 255 } } return out.subarray(0, j) };
const csCanZ = () => typeof CompressionStream === 'function' && typeof DecompressionStream === 'function' && typeof Response === 'function' && typeof TextEncoder === 'function';
async function csPipe(u8, st) { const w = st.writable.getWriter(); w.write(u8).catch(() => { }); w.close().catch(() => { }); return new Uint8Array(await new Response(st.readable).arrayBuffer()) }
async function csPack(obj) {
  const js = JSON.stringify(obj); if (!csCanZ()) return 'JY2.KH0.' + js;
  try { const raw = new TextEncoder().encode(js), z = await csPipe(raw, new CompressionStream('deflate')); return 'JY2.KH1.' + raw.length.toString(36) + '.' + csSum(raw).toString(36) + '.' + csB64(z) } catch (e) { return 'JY2.KH0.' + js }
}
/* 读回来：KH1（压过的）、KH0（直接的 JSON）都认；出错抛 'bad' 不是开荒的存档 / 'cut' 不完整 / 'old' 浏览器太旧解不开 */
async function csUnpack(str) {
  const s = String(str || '').trim(); let o;
  if (s.slice(0, 8) === 'JY2.KH0.') { try { o = JSON.parse(s.slice(8)) } catch (e) { throw new Error('cut') } }
  else {
    const m = s.match(/^JY2\.KH1\.([0-9a-z]+)\.([0-9a-z]+)\.([A-Za-z0-9_-]+)$/); if (!m) throw new Error('bad'); if (!csCanZ()) throw new Error('old');
    let raw; try { raw = await csPipe(csUnB64(m[3]), new DecompressionStream('deflate')) } catch (e) { throw new Error('cut') }
    if (raw.length !== parseInt(m[1], 36) || csSum(raw) !== parseInt(m[2], 36)) throw new Error('cut'); o = JSON.parse(new TextDecoder().decode(raw));
  }
  if (!o || o.v !== 1 || !Array.isArray(o.chars)) throw new Error('bad'); return o;
}
/* 有没有进度：打过怪、有经验、做过任务，或者不是试玩角色而且升过级。刚建好、什么都没干的新档不传 */
const csProg = S => !!S && Array.isArray(S.chars) && S.chars.some(c => (c.kills || 0) > 0 || (c.xp || 0) > 0 || Object.keys(c.qd || {}).length > 0 || (!c.test && (c.lv || 1) > 1));
/* 列表上显示的那一行：当前角色（在选角色页就是等级最高的），连身上的装备一起记下来，好画半身像 */
function csBrief(S) {
  const cs = (S && S.chars) || [], ch = cs[S.cur] || cs.slice().sort((a, b) => (b.lv || 0) - (a.lv || 0))[0] || {};
  return { game: 'kh', name: ch.name || '', cls: ch.cls || '', cn: ch.cls && typeof clsN === 'function' && CLS[ch.cls] ? clsN(ch.cls, ch.fac) : '', race: ch.race || '', fac: ch.fac || '', lv: ch.lv || 0, eq: ch.eq || {}, nc: cs.length, t: (S && S.t) || 0 };
}
/* —— 连库 —— */
async function csCall(fn, body, keep, ms) {
  const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null, to = setTimeout(() => { if (ctl) ctl.abort() }, ms || 15000);
  try { const r = await fetch(CS_URL + fn, { method: 'POST', headers: { apikey: CS_KEY, 'Content-Type': 'application/json' }, body: typeof body === 'string' ? body : JSON.stringify(body), signal: ctl ? ctl.signal : undefined, keepalive: !!keep });
    const j = await r.json().catch(() => null); if (!r.ok) throw new Error((j && j.message) || ('HTTP ' + r.status)); return j }
  finally { clearTimeout(to) }
}
const csFmt = c => 'KH-' + c.match(/.{4}/g).join('-');
const csNorm = v => { let c = String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length === 18 && c.slice(0, 2) === 'KH') c = c.slice(2); return /^[A-HJ-NP-Z2-9]{16}$/.test(c) ? c : null };
function csRand(n) { const a = new Uint8Array(n); try { crypto.getRandomValues(a) } catch (e) { for (let i = 0; i < n; i++) a[i] = Math.random() * 256 | 0 } return a }
const csStoreOK = () => { try { localStorage.setItem('kh_cs_probe', '1'); localStorage.removeItem('kh_cs_probe'); return true } catch (e) { return false } };
const csBlocked = () => typeof location !== 'undefined' && /claude/i.test(location.hostname);      /* claude.ai 里的页面连不了外网 */
const csLocal = () => typeof location === 'undefined' || location.protocol === 'file:' || !location.hostname || /^(localhost|127\.|0\.0\.0\.0|10\.|192\.168\.|\[::1\])/.test(location.hostname);
const csOn = () => typeof window !== 'undefined' && !csBlocked() && (!csLocal() || !!window.CS_TEST) && csStoreOK();
const csFast = () => typeof window !== 'undefined' && !!window.CS_FAST;
function csDev() { try { let d = localStorage.getItem('kh_dev'); if (!d) { d = 'd' + Array.from(csRand(10), x => CS_ABC[x & 31]).join(''); localStorage.setItem('kh_dev', d) } return d } catch (e) { return 'dnostore' } }
function csC() { if (!CSC) { try { CSC = JSON.parse(localStorage.getItem('kh_cloud') || 'null') } catch (e) { } if (!CSC || typeof CSC !== 'object') CSC = {} } return CSC }
function csKeep() { try { localStorage.setItem('kh_cloud', JSON.stringify(csC())) } catch (e) { } }
function csMe() { const C = csC(); if (!C.code) { C.code = Array.from(csRand(16), x => CS_ABC[x & 31]).join(''); csKeep() } return C }
/* 进度指纹：角色那一层去掉跟真玩没关系、自己会变的几样，算一个校验 */
function csSig(S) { const js = JSON.stringify((S && S.chars) || [], function (k, v) { return k === 'last' || k === 'guild' || k === 'soc' || k === 'day' || k === 'raid' ? undefined : v }), u8 = typeof TextEncoder === 'function' ? new TextEncoder().encode(js) : Array.from(js, x => x.charCodeAt(0) & 255); return csSum(u8).toString(36) + '.' + js.length.toString(36) }
/* 云上的列表里：别的设备在这台上次对过之后新传的、进度跟这台不一样的，取最新的一份；没有就是 null */
function csNewerIn(L) { const C = csC(), me = csDev(), sig = csSig(SAVE); let top = null; for (const r of Array.isArray(L) ? L : []) if (r && r.meta && r.meta.game === 'kh' && r.dev !== me && (r.id || 0) > (C.seen || 0) && r.meta.sig !== sig && (!top || r.id > top.id)) top = r; return top }
const csMaxId = L => (Array.isArray(L) ? L : []).reduce((m, r) => r && r.meta && r.meta.game === 'kh' ? Math.max(m, r.id || 0) : m, 0);
function csSeen(n) { const C = csC(); if (n > (C.seen || 0)) { C.seen = n; csKeep() } }
/* —— 上传。opt：force 进度没变也传；keep 切后台 / 关页面那一下（keepalive，来不及先对云上）；nocheck 不先对（刚选完「用这台的」） —— */
async function csUpload(opt) {
  opt = opt || {}; if (!csOn() || CS.hold || CS.leaving || !csProg(SAVE)) return false;
  if (CS.busy) { if (opt.keep) CS.again = true; return false }
  const C = csMe(); if (!opt.force && csSig(SAVE) === C.sig) return false;
  CS.busy = true;
  try {
    if (!opt.keep && !opt.nocheck) { const L = await csCall('cs_list', { p_code: C.code }, false, 12000), n = csNewerIn(L); if (n) { csAsk(n); return false } csSeen(csMaxId(L)) }
    if (CS.hold || CS.leaving) return false;
    const t = SAVE.t || Date.now(), sig = csSig(SAVE), data = await csPack(SAVE); if (data.length > CS_MAX) throw new Error('存档太大（' + Math.round(data.length / 1000) + 'k 字）');
    const body = JSON.stringify({ p_code: C.code, p_dev: csDev(), p_data: data, p_meta: Object.assign(csBrief(SAVE), { t, sig, sz: data.length }) });
    const r = await csCall('cs_put', body, opt.keep && body.length < CS_KEEP, 25000);
    C.sig = sig; C.at = Date.now(); C.last = (r && r.id) || C.last; CS.err = ''; const first = !C.told; C.told = 1; csKeep();
    if (first) { if (typeof document !== 'undefined' && document.hidden) CS.toldLater = true; else csNote(CS_TOLD, 7) } csRefresh(); return true;      /* 第一次是切后台时补传的：等切回来再说 */
  }
  catch (e) { CS.err = String(e && e.message || e); csRefresh(); return false }
  finally { CS.busy = false; if (CS.again) { CS.again = false; if (csSig(SAVE) !== csC().sig) setTimeout(() => csUpload({ keep: true }), 0) } }
}
/* 存一次档就排一次：最快 20 秒后，离上次上传至少 90 秒；已经排上了就不往后推 */
function csQueue() {
  if (!csOn() || CS.hold || CS.timer || CS.leaving) return;
  const w0 = csFast() ? 1500 : 20000, w1 = csFast() ? 4000 : 90000, wait = Math.max(w0, w1 - (Date.now() - (csC().at || 0)));
  CS.timer = setTimeout(() => { CS.timer = 0; csUpload() }, wait);
}
function csFlush() { if (!csOn() || CS.hold || CS.leaving) return; if (CS.timer) { clearTimeout(CS.timer); CS.timer = 0 } csUpload({ keep: true }) }      /* 切到后台、关页面：马上补传 */
function csStart() { CS.hold = false; CS.pend = null; csQueue(); csRefresh() }
function csAsk(n) { CS.hold = true; if (CS.timer) { clearTimeout(CS.timer); CS.timer = 0 } CS.pend = n; csRefresh(); csNewer() }
/* —— 对一下云上：有别的设备新传的，先问；问完之前不上传 —— */
async function csCheck() {
  if (!csOn() || CS.leaving || CS.checking || CS.pend) return;
  const C = csC(); if (!C.code) { csStart(); return }
  CS.hold = true; CS.checking = true; if (CS.timer) { clearTimeout(CS.timer); CS.timer = 0 } csRefresh();
  let L;
  try { L = await csCall('cs_list', { p_code: C.code }, false, 12000) }
  catch (e) { CS.err = String(e && e.message || e); CS.checking = false; CS.retry = Math.min(8, CS.retry + 1); setTimeout(csCheck, (csFast() ? 1500 : 15000) * CS.retry); csRefresh(); return }
  CS.checking = false; CS.retry = 0; CS.err = '';
  const n = csNewerIn(L); if (n) { csAsk(n); return }
  csSeen(csMaxId(L)); csStart();
}
async function csTake(code, id) { const d = await csCall('cs_get', { p_code: code, p_id: id }, false, 25000); if (!d) throw new Error('gone'); return csUnpack(typeof d === 'string' ? d : d.data || d.p_data || '') }
/* 换成云上那份：直接写进本机存档，记下取回码和对到哪一份了，重新载入。之后不再存这一页内存里的旧档（关页面时的 saveGame 也挡掉） */
function csApply(o, code, seen) {
  CS.leaving = true; if (CS.timer) { clearTimeout(CS.timer); CS.timer = 0 }
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(o)) } catch (e) { CS.leaving = false; csNote('写不进这台设备的存储，空间不够？'); return false }
  const old = csC(); CSC = { code, seen: Math.max(seen || 0, old.code === code ? old.seen || 0 : 0), sig: csSig(o), got: Date.now(), told: 1 }; csKeep(); csNote('已取回，正在重新载入……', 3); setTimeout(() => location.reload(), 500); return true;
}
/* ================= 界面 ================= */
const csAgo = t => { if (!t) return '—'; const s = (Date.now() - t) / 1000; if (s < 60) return '刚刚'; if (s < 3600) return Math.floor(s / 60) + ' 分钟前'; if (s < 86400) return Math.floor(s / 3600) + ' 小时前'; const d = new Date(t); return (d.getMonth() + 1) + '-' + d.getDate() + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) };
function csCss() {
  if (typeof document === 'undefined' || document.getElementById('cscss')) return;
  document.head.insertAdjacentHTML('beforeend', '<style id="cscss">' +
    '#csnote{position:absolute;left:50%;top:10px;transform:translateX(-50%);z-index:60;max-width:86%;padding:8px 18px 8px 12px;display:flex;align-items:center;gap:8px;border:1px solid #8a7444;border-radius:4px;background:linear-gradient(rgba(34,30,24,.97),rgba(18,16,13,.97));color:#f0e0b0;font:13px var(--serif);letter-spacing:1px;box-shadow:0 6px 24px rgba(0,0,0,.6);pointer-events:none;opacity:0;transition:opacity .3s;white-space:nowrap}#csnote.on{opacity:1}' +
    '.csbox{display:flex;gap:10px;align-items:center;align-self:stretch;padding:7px 10px;border:1px solid #4a4136;border-radius:4px;background:rgba(8,8,7,.35)}.csbox>canvas{flex:none}' +
    '.csm{display:flex;flex-direction:column;gap:5px;min-width:0;flex:1}.csl{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.csl>b{font:700 14px var(--serif);letter-spacing:2px;color:#e8d8ac}.csl .dim{font-size:12px}' +
    '.cscode{font:700 15px var(--num);letter-spacing:1.5px;color:#9fd8ff;padding:3px 9px;border:1px solid #3a4a58;border-radius:3px;background:rgba(10,20,30,.6);user-select:text;-webkit-user-select:text}' +
    '.csl input{width:176px;font:13px var(--num);letter-spacing:1px;text-transform:uppercase}.csl .cshint{flex:1 1 200px;min-width:0;font-size:11.5px;color:#8a8272;line-height:1.35}' +
    '.cscmp{display:flex;gap:12px;justify-content:center}.cscd{flex:1;min-width:190px;max-width:250px;display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 10px 9px;border:1px solid #4a4136;border-radius:4px;background:rgba(8,8,7,.4)}' +
    '.cscd.new{border-color:#c8a86a;box-shadow:0 0 12px rgba(200,168,106,.25) inset}.cscd .cslab{display:flex;align-items:center;gap:5px;white-space:nowrap;font:12px var(--serif);color:#a89f8c;letter-spacing:1px}.cscd b{font:700 15px var(--serif);color:#f0e4c4;letter-spacing:1px}.cscd .cslv{font-size:12px;color:#c8bfa8}.cscd .cswhen{font-size:12px;color:#a89f8c}.cscd.new .cswhen{color:#ffd766}' +
    '.cslst{display:flex;flex-direction:column;gap:5px}.csr{display:flex;align-items:center;gap:10px;padding:4px 10px 4px 4px;border:1px solid #4a4136;border-radius:4px;background:rgba(8,8,7,.4);text-align:left}.csr:active{filter:brightness(1.3)}' +
    '.csr .csci{flex:1;min-width:0;display:flex;flex-direction:column}.csr b{font:700 14px var(--serif);color:#f0e4c4;letter-spacing:1px}.csr .cslv{font-size:12px;color:#a89f8c}.csr .cswhen{font-size:12px;color:#c8bfa8;min-width:78px;text-align:right}' +
    '.cstag{display:inline-flex;align-items:center;gap:4px;font-size:11.5px;padding:1px 8px 1px 4px;border-radius:9px;border:1px solid #3a4a58;color:#9fd8ff;white-space:nowrap}.cstag.me{border-color:#3e5a3a;color:#9fe0a0}' +
    '.cstip{font-size:12px;color:#8a8272;text-align:center;margin-top:8px}' +
    '</style>');
}
/* 云、设备两个小图（跟界面上其他小图一个画法：淡填色 + 描边） */
function csIc(cv, k, col) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, s = Math.min(W, H) / 28; c.clearRect(0, 0, W, H); c.save(); c.translate(W / 2, H / 2); c.scale(s, s);
  c.strokeStyle = c.fillStyle = col || '#9fd8ff'; c.lineWidth = 1.9; c.lineJoin = c.lineCap = 'round';
  if (k === 'cloud') {
    c.beginPath(); c.arc(-6.5, 3.5, 5.5, PI * .5, PI * 1.5); c.arc(0, -1.5, 7.5, PI * 1.18, PI * 1.9); c.arc(7, 3.5, 5, PI * 1.45, PI * .5); c.closePath();
    c.globalAlpha = .25; c.fill(); c.globalAlpha = 1; c.stroke(); c.lineWidth = 2.1; c.beginPath(); c.moveTo(0, 7); c.lineTo(0, -1); c.moveTo(-3.2, 2); c.lineTo(0, -1.2); c.lineTo(3.2, 2); c.stroke();
  } else {
    c.globalAlpha = .25; c.fillRect(-6, -10, 12, 20); c.globalAlpha = 1; c.beginPath(); c.moveTo(-4, -10); c.lineTo(4, -10); c.quadraticCurveTo(6, -10, 6, -8); c.lineTo(6, 8); c.quadraticCurveTo(6, 10, 4, 10); c.lineTo(-4, 10); c.quadraticCurveTo(-6, 10, -6, 8); c.lineTo(-6, -8); c.quadraticCurveTo(-6, -10, -4, -10); c.stroke();
    c.beginPath(); c.arc(0, 7, 1.2, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-2.2, -7.6); c.lineTo(2.2, -7.6); c.stroke();
  }
  c.restore();
}
const csCv = (attr, w, h) => '<canvas ' + attr + ' width="' + w * 2 + '" height="' + (h || w) * 2 + '" style="width:' + w + 'px;height:' + (h || w) + 'px"></canvas>';
/* 画上面这些小图和半身像：data-csic="cloud|dev"，data-csme="json"（存档那一行的职业、种族、阵营、装备） */
function csPaint(root) {
  for (const cv of root.querySelectorAll('canvas[data-csic]')) csIc(cv, cv.dataset.csic, cv.dataset.col);
  for (const cv of root.querySelectorAll('canvas[data-csme]')) { try { const m = JSON.parse(cv.dataset.csme); if (CLS[m.cls]) paintLook(cv, heroLook({ cls: m.cls, race: m.race || 'human', fac: m.fac || 'seal', eq: m.eq || null, lv: m.lv || 1, name: m.name || '' }), true, undefined, true) } catch (e) { } }
}
const csLookAttr = m => 'data-csme="' + esc(JSON.stringify({ cls: m.cls, race: m.race, fac: m.fac, eq: m.eq, lv: m.lv, name: m.name })) + '"';
const csWho = m => (m.cn || (CLS[m.cls] ? clsN(m.cls, m.fac) : ''));
let CS_NOTE_T = 0;
function csNote(s, sec) {
  if (typeof document === 'undefined') return; let e = document.getElementById('csnote');
  if (!e) { e = document.createElement('div'); e.id = 'csnote'; ($('#ui') || document.body).appendChild(e) }
  e.innerHTML = csCv('data-csic="cloud"', 22) + '<span>' + esc(s) + '</span>'; csPaint(e); e.classList.add('on'); clearTimeout(CS_NOTE_T); CS_NOTE_T = setTimeout(() => e.classList.remove('on'), (sec || 2.6) * 1000);
}
function csNoteOff() { const e = typeof document !== 'undefined' && document.getElementById('csnote'); if (e) { e.classList.remove('on'); clearTimeout(CS_NOTE_T) } }
function csStatus() {
  if (csBlocked()) return '这个页面连不了外网（claude.ai 里打开的），用网页版玩才会自动上传';
  if (!csOn()) return '本机测试的页面，不连云存档';
  const C = csC();
  if (CS.pend) return '云上有别的设备新传的，先选用哪份';
  if (CS.checking) return '正在对云上的存档……';
  if (CS.hold && C.code) return CS.err ? '连不上云存档，过一会儿再对' : '正在对云上的存档……';
  if (CS.err && !C.at) return '上传没成功，过一会儿自动再试';
  if (C.got && !(C.at > C.got)) return '已取回（' + csAgo(C.got) + '），接着玩会自动传';
  if (C.at) return '自动上传中 · 上次 ' + csAgo(C.at) + (CS.err ? '（最近一次没传上）' : '');
  return csProg(SAVE) ? '还没传过，玩一会儿就自动传' : '开始玩以后自动传';
}
/* 设置页和选角色页共用的那一块：上次上传、取回码 + 复制、输入取回码取回 */
function csCard() {
  const on = csOn(), C = on ? csMe() : null;
  return '<div class="csbox" id="csbox">' + csCv('data-csic="cloud"', 40) + '<div class="csm"><div class="csl"><b>云存档</b><span class="dim" id="csst">' + esc(csStatus()) + '</span></div>' +
    (on ? '<div class="csl"><span class="dim">取回码</span><span class="cscode" id="cscode">' + csFmt(C.code) + '</span><button class="btn sm" id="cscopy">复制</button><button class="btn sm" id="csnow">现在传</button></div>' +
      '<div class="csl"><input id="csin" placeholder="别的设备的取回码" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="btn sm" id="csfind">取回</button><span class="cshint">换设备、清了数据，在新设备上输入取回码就能拿回来。截图存好，别给别人。</span></div>' : '') + '</div></div>';
}
function csBind(root) {
  csPaint(root); const q = s => root.querySelector(s);
  if (q('#cscopy')) q('#cscopy').onclick = () => { sfx('click'); const c = csFmt(csMe().code); const fb = () => { const i = document.createElement('textarea'); i.value = c; document.body.appendChild(i); i.select(); let ok = false; try { ok = document.execCommand('copy') } catch (e) { } i.remove(); csNote(ok ? '取回码已复制' : c, ok ? 2 : 6) }; try { navigator.clipboard.writeText(c).then(() => csNote('取回码已复制', 2), fb) } catch (e) { fb() } };
  if (q('#csnow')) q('#csnow').onclick = async () => { sfx('click'); if (CS.pend || CS.hold) return csNote('先等对完云上的存档'); if (!csProg(SAVE)) return csNote('还没有进度，不用传'); if (CS.busy) return csNote('正在传……'); saveGame(); if (CS.timer) { clearTimeout(CS.timer); CS.timer = 0 } csNote('上传中……', 8); const ok = await csUpload({ force: true }); if (!CS.pend) csNote(ok ? '传好了' : '没传上，检查一下网络（' + CS.err + '）', ok ? 2 : 4) };
  if (q('#csfind')) q('#csfind').onclick = () => { sfx('click'); csFind(q('#csin').value) };
  if (q('#csin')) q('#csin').onkeydown = e => { if (e.key === 'Enter') csFind(q('#csin').value) };
}
function csRefresh() { if (typeof document === 'undefined') return; const e = document.getElementById('csst'); if (e) e.textContent = csStatus() }
/* 设置页：插在按钮那两行后面 */
function csMountSet() {
  const S = $('#mbody .set'); if (!S || S.querySelector('#csbox')) return; const ln = S.querySelectorAll('.ln'), at = ln[ln.length - 1]; const d = document.createElement('div'); d.innerHTML = csCard(); const box = d.firstChild; if (at) at.after(box); else S.prepend(box); csBind(box);
  if (csOn()) for (const e of S.querySelectorAll('.dim')) if (e.innerHTML.indexOf('清浏览器数据会丢档。') >= 0) e.innerHTML = e.innerHTML.replace('清浏览器数据会丢档。', '有进度就自动传到云上（上面的取回码）。');      /* 设置页原来那句「清浏览器数据会丢档」：开了云存档就换个说法 */
}
/* 选角色页：「云存档」按钮 → 一页 */
function csHome() { if (CS.from === 'menu' && CH) { buildMenu(); uiShow('menu') } else { buildTitle(); uiShow('title') } }
function csOpenPanel() { CS.from = 'title'; popup('', csCard(), [{ t: '返回', fn: csHome }]); csBind($('#pbody')) }
const csBackList = () => { if (CS.from === 'title') csOpenPanel(); else csHome() };
async function csFind(v) {
  const code = csNorm(v); if (!code) return csNote('取回码不对：KH 后面 16 位，没有 I、O、0、1', 3.5);
  if (!csOn()) return csNote('这里连不了云存档');
  if (SCREEN === 'menu') CS.from = 'menu'; csNote('正在找……', 8);
  let L; try { L = await csCall('cs_list', { p_code: code }, false, 12000) } catch (e) { return csNote('连不上云存档，检查一下网络', 3) }
  L = (Array.isArray(L) ? L : []).filter(r => r && r.meta && r.meta.game === 'kh').sort((a, b) => (b.meta.t || 0) - (a.meta.t || 0));
  if (!L.length) return csNote('这个取回码下面还没有开荒的存档', 3);
  CS.found = { code, list: L }; csListPop();
}
/* 取回的列表：新的在上，标这台 / 其他设备，画半身像 */
function csListPop() {
  const F = CS.found, me = csDev(); csNoteOff();
  const rows = F.list.map((r, i) => { const m = r.meta || {}, mine = r.dev === me; return '<button class="csr" data-i="' + i + '">' + csCv(csLookAttr(m), 44) + '<span class="csci"><b>' + esc(m.name || '?') + '</b><span class="cslv">' + (m.lv || '?') + ' 级 ' + esc(csWho(m)) + (m.nc > 1 ? ' · 共 ' + m.nc + ' 个角色' : '') + '</span></span>' +
    '<span class="cstag' + (mine ? ' me' : '') + '">' + csCv('data-csic="' + (mine ? 'dev' : 'cloud') + '" data-col="' + (mine ? '#9fe0a0' : '#9fd8ff') + '"', 16) + (mine ? '这台' : '其他设备') + '</span><span class="cswhen">' + csAgo(m.t || Date.parse(r.t)) + '</span></button>' }).join('');
  popup('取回云存档', '<div class="cstip" style="margin:0 0 6px">' + csFmt(F.code) + ' · ' + F.list.length + ' 份，新的在上</div><div class="cslst">' + rows + '</div>', [{ t: '返回', fn: csBackList }]);
  const B = $('#pbody'); csPaint(B); for (const b of B.querySelectorAll('.csr')) b.onclick = () => { sfx('click'); CS.pick = F.list[+b.dataset.i]; csConfirm() };
}
/* 两张牌对比：左边云上那份、右边这台设备上的 */
function csCmp(m, lab, ic, isNew) {
  const L = csBrief(SAVE), loc = !m; if (loc) m = L;
  return '<div class="cscd' + (isNew ? ' new' : '') + '"><span class="cslab">' + csCv('data-csic="' + ic + '" data-col="' + (ic === 'dev' ? '#9fe0a0' : '#9fd8ff') + '"', 18) + lab + '</span>' +
    (m.cls ? csCv(csLookAttr(m), 92, 80) + '<b>' + esc(m.name) + '</b><span class="cslv">' + m.lv + ' 级 ' + esc(csWho(m)) + (m.nc > 1 ? ' · ' + m.nc + ' 个角色' : '') + '</span>' : '<b style="margin:30px 0">没有角色</b>') +
    '<span class="cswhen">' + (m.t ? csAgo(m.t) + ' 存的' : '没存过') + '</span></div>';
}
function csConfirm() {
  const P = CS.pick, m = P.meta || {}, mine = P.dev === csDev(); csNoteOff();
  const C = csC(), tip = !csProg(SAVE) ? '这台还没有进度，直接换过来。' : C.at && C.code === CS.found.code ? '这台现在的存档会被换掉；它在云上的几份还留着，以后还能取回。' : C.at ? '这台现在的存档会被换掉。它传在另一个取回码 ' + csFmt(C.code) + ' 下面，要留着先记下这个码。' : '这台现在的存档会被换掉，它还没传到云上过。';
  popup('用这份存档？', '<div class="cscmp">' + csCmp(m, mine ? '云上 · 这台传的' : '云上 · 其他设备', mine ? 'dev' : 'cloud', true) + csCmp(null, '这台现在的', 'dev', false) + '</div><div class="cstip">' + tip + '</div>',
    [{ t: '取回并重新载入', big: 1, fn: async () => { csNote('正在取回……', 10); try { const o = await csTake(CS.found.code, P.id); csApply(o, CS.found.code, Math.max(csMaxId(CS.found.list), P.id)) } catch (e) { csNote(e && e.message === 'old' ? '浏览器太旧，解不开这份存档' : '这份没拿到，检查网络或者换一份', 3) } } }, { t: '返回', fn: csListPop }]);
  csPaint($('#pbody'));
}
/* 发现别的设备新传了：先问。正开着别的弹窗就等它关了再问；在打的话先暂停 */
function csNewer() {
  if (SCREEN === 'pop' || SCREEN === 'loading') { setTimeout(csNewer, 600); return }
  const P = CS.pend; if (!P) return; const m = P.meta || {};
  CS.back = SCREEN; if (G && SCREEN === 'play') PAUSED = true; csNoteOff();
  popup('云上有更新的存档', '<div class="cscmp">' + csCmp(m, '云上 · 另一台设备', 'cloud', true) + csCmp(null, '这台设备', 'dev', false) + '</div><div class="cstip">选「用这台的」，云上那份还留着，在设置 → 云存档里输入取回码还能拿回来。</div>',
    [{ t: '用云上的', big: 1, fn: async () => { csNote('正在取回……', 10); try { const o = await csTake(csC().code, P.id); csApply(o, csC().code, P.id) } catch (e) { csNote('没拿到云上的存档，检查一下网络再点一次', 3) } } },
     { t: '用这台的', fn: () => { csSeen(P.id); CS.pend = null; csBackFrom(); csStart(); csUpload({ force: true, nocheck: true }) } }]);      /* 这台的传上去，id 比那台对过的大，那台下次开游戏会被问 */
  csPaint($('#pbody'));
}
function csBackFrom() { const b = CS.back || 'title'; CS.back = null; if (b === 'menu' && CH) { buildMenu(); uiShow('menu') } else if (b === 'play' && G) { PAUSED = false; ACC = 0; uiShow('') } else if (b === 'title') { buildTitle(); uiShow('title') } else if (b === 'city' && CH && !G) enterCity(); else uiShow(b === 'play' ? 'title' : b) }
/* —— 挂进旧流程 —— */
if (typeof saveGame === 'function') { const _csSave = saveGame; saveGame = function () { if (CS.leaving) return false; const r = _csSave.apply(this, arguments); if (r) csQueue(); return r } }
if (typeof buildMenu === 'function') { const _csMenu = buildMenu; buildMenu = function () { const r = _csMenu.apply(this, arguments); if (MENU_TAB === 'set') csMountSet(); return r } }
function csInit() {
  csCss();
  const tb = $('#tbot'); if (tb && !$('#tcloud')) { const b = document.createElement('button'); b.className = 'btn'; b.id = 'tcloud'; b.style.cssText = 'display:flex;align-items:center;gap:5px;padding:5px 12px 5px 8px'; b.innerHTML = csCv('data-csic="cloud"', 22) + '云存档'; b.onclick = () => { sndInit(); sfx('click'); csOpenPanel() }; tb.insertBefore(b, $('#tdel')); csPaint(b) }
  if (!csOn()) return;
  document.addEventListener('visibilitychange', () => { if (!document.hidden && CS.toldLater) { CS.toldLater = false; csNote(CS_TOLD, 7) } if (document.hidden) { CS.hidT = Date.now(); csFlush() } else if (CS.hidT && Date.now() - CS.hidT > (csFast() ? 1000 : 20000) && !CS.hold && !CS.leaving) csCheck() });      /* 排在 boot 那个后面：先 saveGame 再补传 */
  window.addEventListener('pagehide', () => csFlush());
  setTimeout(csCheck, csFast() ? 600 : 2500);
}
