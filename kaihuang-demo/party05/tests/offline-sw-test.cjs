'use strict';
// node tests/offline-sw-test.cjs。离线缓存 sw.js（build.cjs 生成）：装好就存网页；有网先取新版并换掉缓存；断网、出错、太慢用缓存；
// 带 kh-offline-test 当没网；别的页面不经手；音乐按指纹存、断网直接用、换了指纹的旧音乐清掉；后台存音乐断网就停；状态消息。
// 不联网：假的缓存、假的服务器，浏览器的 Request / Response / URL 用 Node 自带的。
const {readFileSync}=require('node:fs');
const path=require('node:path');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');

const src=readFileSync(path.join(__dirname,'..','sw.js'),'utf8');
const AUDIO=JSON.parse(src.match(/AUDIO = (\{.*?\});/)[1]), names=Object.keys(AUDIO);
assert.ok(names.length>10,'sw.js 里有音乐清单');
const BASE='https://kh.test/sd/kaihuang-demo/party05/', INDEX=BASE+'index.html';

function setup(){
  const server={net:true,slow:false,page:'v1',hits:{}};
  const store=new Map();      // 缓存名 → Map(url → 内容)
  const cacheOf=name=>{
    if(!store.has(name))store.set(name,new Map());
    const m=store.get(name),key=r=>typeof r==='string'?r:r.url;
    return {async put(r,res){m.set(key(r),await res.clone().text())},async match(r){const t=m.get(key(r));return t===undefined?undefined:new Response(t)},
      async keys(){return [...m.keys()].map(url=>({url}))},async delete(r){return m.delete(key(r))}};
  };
  const caches={async open(n){return cacheOf(n)},async keys(){return [...store.keys()]},async delete(n){return store.delete(n)}};
  const fetch=(url,o)=>{
    url=typeof url==='string'?url:url.url;server.hits[url]=(server.hits[url]||0)+1;
    if(!server.net)return Promise.reject(new TypeError('Failed to fetch'));
    if(server.slow&&url===INDEX)return new Promise(()=>{});
    if(url===INDEX)return Promise.resolve(server.err?new Response('坏了',{status:502}):new Response(server.page,{status:200}));
    if(url.startsWith(BASE+'audio/'))return Promise.resolve(new Response('mp3:'+url.slice(url.lastIndexOf('/')+1),{status:200}));
    return Promise.resolve(new Response('别的页面 '+url,{status:200}));
  };
  const on={},self={location:new URL(BASE+'sw.js'),addEventListener:(t,f)=>{on[t]=f},skipWaiting(){},clients:{claim:async()=>{}}};
  new Script(src,{filename:'sw.js'}).runInNewContext({self,caches,fetch,Response,URL,Headers,setTimeout,console});
  const fire=async(type,o={})=>{const waits=[];let res=null,took=false;const e={...o,waitUntil:p=>waits.push(p),respondWith:p=>{took=true;res=p}};on[type](e);const r=took?await res:null;await Promise.race([Promise.all(waits),new Promise(ok=>setTimeout(ok,300))]);return {took,r}};      // 太慢那一项后台还在等新版，不死等
  const nav=async(url,id='c1')=>fire('fetch',{request:{method:'GET',url,mode:'navigate',headers:new Headers()},resultingClientId:id});
  const get=async url=>fire('fetch',{request:{method:'GET',url,mode:'cors',headers:new Headers()}});
  const ask=async(k,id='c1')=>{let got=null;await fire('message',{data:{k},source:{id,postMessage:m=>{got=m}}});return got};
  return {server,store,fire,nav,get,ask};
}

(async()=>{
  const t=setup(),{server,store}=t;
  // 装好就把网页存下来；启用时清掉不认识的缓存和换掉的音乐
  await t.fire('install');
  assert.equal(store.get('kh05-page').get(INDEX),'v1','装好以后网页已经存下来');
  store.set('old-cache',new Map([['x','y']]));
  const stale=BASE+'audio/'+names[0]+'?v=oldhash';store.set('kh05-audio',new Map([[stale,'old']]));
  await t.fire('activate');
  assert.ok(!store.has('old-cache'),'别的缓存清掉');assert.ok(!store.get('kh05-audio').has(stale),'换了指纹的旧音乐清掉');

  // 有网：先取新版，换掉缓存里的旧版
  server.page='v2';
  let r=await t.nav(BASE+'?v=abc');assert.ok(r.took);assert.equal(await r.r.text(),'v2','有网打开是新版');
  assert.equal(store.get('kh05-page').get(INDEX),'v2','新版存进缓存');
  assert.equal((await t.ask('status')).served,'net');
  r=await t.nav(INDEX);assert.equal(await r.r.text(),'v2');

  // 断网：用缓存里的；状态里写明这次是缓存打开的
  server.net=false;
  r=await t.nav(BASE,'c2');assert.equal(await r.r.text(),'v2','断网也能打开');
  let s=await t.ask('status','c2');assert.equal(s.served,'cache');assert.equal(s.page,true);
  // 服务器出错（不是 200）也用缓存
  server.net=true;server.err=true;r=await t.nav(BASE,'c5');assert.equal(await r.r.text(),'v2','服务器出错用缓存');server.err=false;
  // 测试参数：有网也当没网
  const before=server.hits[INDEX]||0;
  r=await t.nav(BASE+'?kh-offline-test=1','c3');assert.equal(await r.r.text(),'v2');assert.equal(server.hits[INDEX]||0,before,'测试参数不联网');
  assert.equal((await t.ask('status','c3')).served,'cache');

  // 太慢（4 秒还没回来）：先用缓存里的
  server.slow=true;const t0=Date.now();
  r=await t.nav(BASE,'c4');assert.equal(await r.r.text(),'v2');assert.ok(Date.now()-t0>=3900&&Date.now()-t0<6000,'等 4 秒左右就用缓存');
  server.slow=false;

  // 别的页面、跨站请求、POST 不经手
  assert.equal((await t.nav(BASE+'atlas.html')).took,false,'atlas.html 不经手');
  assert.equal((await t.get('https://cloud.example/rpc')).took,false,'跨站请求不经手');
  assert.equal((await t.fire('fetch',{request:{method:'POST',url:INDEX,mode:'cors',headers:new Headers()}})).took,false);

  // 音乐：有网下载并存下，断网直接用；不在清单里的不经手
  const a=names[1];
  r=await t.get(BASE+'audio/'+a);assert.ok(r.took);assert.equal(await r.r.text(),'mp3:'+a);
  assert.ok(store.get('kh05-audio').has(BASE+'audio/'+a+'?v='+AUDIO[a]),'按指纹存');
  server.net=false;r=await t.get(BASE+'audio/'+a);assert.equal(await r.r.text(),'mp3:'+a,'断网音乐照样有');
  assert.equal((await t.get(BASE+'audio/nope.mp3')).took,false);

  // 后台存音乐：断网就停，联网后存满；状态里数得对
  s=await t.ask('warm');assert.ok(s.music<s.total,'断网存不了');
  server.net=true;s=await t.ask('warm');assert.equal(s.music,s.total,'联网以后全部存下');assert.equal(s.total,names.length);
  assert.equal(s.v.length,12);

  global.__done=1;console.log('通过 · 离线缓存：装好存网页、有网换新版、断网和太慢用缓存、测试参数、别的页面不经手、音乐按指纹存和清旧、后台存音乐、状态消息（音乐 '+names.length+' 首）');
})().catch(e=>{console.error(e);process.exit(1)});
process.on('beforeExit',c=>{if(!process.exitCode&&!global.__done)process.exitCode=1});
