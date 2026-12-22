/* 开荒 05 · 离线缓存。build.cjs 从 src/sw.js.in 生成 sw.js，版本号和音乐清单按这次构建填进去，别直接改 sw.js。
   网页：有网时先取新版（最多等 4 秒），取到就换掉缓存里的旧版；断网、出错或太慢就用缓存里的。有网打开总是新版，没网也打得开。
   音乐：按文件内容的指纹存，缓存里有就直接用；换了音乐（指纹变了）才重新下载。页面打开一会儿后，后台把还没存的音乐一首一首存下来。
   新版：网页开头 <meta name="kh-ver"> 写着版本，和这里的 V 是同一个。装新的 sw.js 时先取网页核对版本，对不上（服务器还没全换完）就这次不装，下次再来。
   缓存里那份网页的版本记在 pageVer，页面看到「缓存里已是新版、自己还是旧的」，就在首页亮「换上新版」（手机加到主屏幕后一直不关，也能换）。
   别的页面（atlas.html）、云存档和换机这些跨站请求一概不经手。 */
const V = '009cea9b7211', AUDIO = {"arena.mp3":"a0fd885ea5a9","badger.mp3":"4bcb8094bbc0","bg.mp3":"ac009f47ba21","bifang.mp3":"bcdb55567d13","daxie.mp3":"53a8fc250574","foley.mp3":"8dfc29abfb9c","golem.mp3":"67882ddab48a","gudiao.mp3":"02c379a3058f","jiuweihu.mp3":"a5ea19e3519f","jiuying.mp3":"99c61fe7c7b0","kui.mp3":"123ccd8f63e8","kun.mp3":"66e271cf5db4","liubo.mp3":"3e544008b00b","marsh.mp3":"8366ce282c24","qinpi.mp3":"fbc370015f96","ruins.mp3":"ad6b2818e9b3","seal.mp3":"c3b707f793b4","star.mp3":"6b33cac7cc9a","t_fei.mp3":"43f449e13267","t_hundun.mp3":"580b816d1474","t_lei.mp3":"f43cb09c6d6a","t_qiongqi.mp3":"609335e6daa2","t_taotie.mp3":"86e400ef7e56","t_taotie_chant.mp3":"5c531496fe85","t_taotie_surge.mp3":"06a0e1bfc17f","t_taowu.mp3":"acfacd8169d9","t_tuo.mp3":"cd3057691ec8","t_yong.mp3":"f7529e866f0a","tg_dashe.mp3":"c2438b1239a0","tg_jiufeng.mp3":"1d921fbbb6ee","tg_longchi.mp3":"61d1d1806cd8","tiangui.mp3":"bc7824aa1dbf","tianqing.mp3":"b92c1c0f90fc","title.mp3":"235e12c70100","tq_chen.mp3":"d5821ff29ef6","tq_chiyou.mp3":"e34ca09a2b6a","tq_ge.mp3":"7dbd82016113","tq_gonggong.mp3":"d46766ee4efc","tq_gonggong_chant.mp3":"5c9b6f0f408d","tq_gonggong_surge.mp3":"a31916471d04","tq_kunpeng.mp3":"f4507905293d","tq_xiangliu.mp3":"ff46dcadeec1","tq_xiqu.mp3":"701ea01e3a2f","tq_zhurong.mp3":"48240a1c5471","tusk.mp3":"88a1e291b7b8","wastes.mp3":"9bf7020a10c2","xiong.mp3":"450a4f5bf413","xuangong.mp3":"3ff6e8b50d4c","yayu.mp3":"25b333576072","youdu.mp3":"d84bf84c224a","youshan.mp3":"15b4758f872c","zhuolu.mp3":"0dc71cfac2cb"};
const PAGE = 'kh05-page', MUSIC = 'kh05-audio', WAIT = 4000;
const BASE = new URL('./', self.location).href, INDEX = BASE + 'index.html';
const served = new Map();      // 每个页面这次是联网拿的（net）还是缓存里的（cache），存档页的「离线」一栏显示
const audioKey = name => BASE + 'audio/' + name + '?v=' + AUDIO[name];
let pageVer = null;            // 缓存里那份网页的版本；null 是还没看过
async function verOf(r) {      // 只读网页开头一小段，找 <meta name="kh-ver">
  const rd = r.body.getReader(), dec = new TextDecoder(); let t = '';
  try { while (t.length < 4096) { const { value, done } = await rd.read(); if (done) break; t += dec.decode(value, { stream: true }) } }
  finally { rd.cancel().catch(() => null) }
  return (/<meta name="kh-ver" content="([0-9a-f]{12})">/.exec(t) || [])[1] || '';
}
async function putPage(c, r) { const v = await verOf(r.clone()); await c.put(INDEX, r); pageVer = v }

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil((async () => {
    const r = await fetch(INDEX, { cache: 'reload' });
    if (!r.ok || await verOf(r.clone()) !== V) throw Error('网页和 sw.js 不是同一版，这次不装');      // 服务器还在换版本，下次再装
    await putPage(await caches.open(PAGE), r);
  })());
});
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== PAGE && k !== MUSIC) await caches.delete(k);
  const c = await caches.open(MUSIC), want = new Set(Object.keys(AUDIO).map(audioKey));
  for (const r of await c.keys()) if (!want.has(r.url)) await c.delete(r);      // 换掉的音乐、删掉的音乐不留着占地方
  await self.clients.claim();
})()));

const isPage = url => url.href.split(/[?#]/)[0] === BASE || url.href.split(/[?#]/)[0] === INDEX;
async function page(e, url) {
  const c = await caches.open(PAGE), test = url.searchParams.has('kh-offline-test');      // 测试用：带这个参数就当没网
  const mark = how => { if (e.resultingClientId) served.set(e.resultingClientId, how) };
  if (!test) {
    const net = fetch(INDEX, { cache: 'no-store' }).then(r => { if (r.ok && r.status === 200) putPage(c, r.clone()).catch(() => null); return r });
    const r = await Promise.race([net.catch(() => null), new Promise(ok => setTimeout(() => ok('slow'), WAIT))]);
    if (r && r !== 'slow' && r.ok) { mark('net'); return r }
    if (r === 'slow') {
      const hit = await c.match(INDEX);
      if (hit) { mark('cache'); e.waitUntil(net.catch(() => null)); return hit }      // 太慢先用旧的，新版下完存进去，下次打开就是新版
      const late = await net.catch(() => null);
      if (late && late.ok) { mark('net'); return late }
    }
  }
  const hit = await c.match(INDEX);
  if (hit) { mark('cache'); return hit }
  if (test) return new Response('还没有离线缓存', { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  return fetch(e.request);
}
async function music(e, name) {
  const c = await caches.open(MUSIC), key = audioKey(name), hit = await c.match(key);
  if (hit) return hit;
  const r = await fetch(BASE + 'audio/' + name);
  if (r.ok && r.status === 200) e.waitUntil(c.put(key, r.clone()));
  return r;
}
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); if (url.origin !== self.location.origin) return;
  if (isPage(url)) return e.respondWith(page(e, url));
  const m = url.href.startsWith(BASE + 'audio/') && !req.headers.has('range') && /\/audio\/([a-z0-9_]+\.mp3)$/.exec(url.pathname);
  if (m && AUDIO[m[1]]) e.respondWith(music(e, m[1]));
});

async function status(id) {
  const p = await (await caches.open(PAGE)).match(INDEX), have = new Set((await (await caches.open(MUSIC)).keys()).map(r => r.url));
  const names = Object.keys(AUDIO);
  if (pageVer === null) pageVer = p ? await verOf(p) : '';
  return { k: 'kh-offline', v: V, pv: p ? pageVer : '', page: !!p, music: names.filter(n => have.has(audioKey(n))).length, total: names.length, served: served.get(id) || '', warming: !!warming };
}
let warming = null;
function warm() {
  return warming || (warming = (async () => {
    const c = await caches.open(MUSIC);
    for (const n of Object.keys(AUDIO)) {
      const k = audioKey(n); if (await c.match(k)) continue;
      try { const r = await fetch(BASE + 'audio/' + n); if (r.ok && r.status === 200) await c.put(k, r) } catch { break }      // 断网了就停，下次联网再接着存
    }
  })().finally(() => { warming = null }));
}
self.addEventListener('message', e => {
  const d = e.data || {}, src = e.source;
  if (d.k === 'status') e.waitUntil(status(src && src.id).then(s => src && src.postMessage(s)));
  if (d.k === 'warm') e.waitUntil(warm().then(() => status(src && src.id)).then(s => src && src.postMessage(s)));
});
