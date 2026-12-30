'use strict';
// node tests/offline-sw-test.cjs。离线缓存 sw.js（build.cjs 生成）：装好就存网页；有网先取新版并换掉缓存；断网、出错、太慢用缓存；
// 带 kh-offline-test 当没网；别的页面不经手；音乐按指纹存、断网直接用、换了指纹的旧音乐清掉；后台存音乐断网就停；状态消息；
// 整包下载：报得出一共多大、还差哪些，一张一张存，断网、大小不对、存不下各有说法，更新以后只差变了的；
// 发新版：网页和 sw.js 版本对不上不装，装好以后缓存是新版，旧页面（手机主屏幕一直没关）看得出该换上新版。
// 不联网：假的缓存、假的服务器，浏览器的 Request / Response / URL 用 Node 自带的。
const {readFileSync}=require('node:fs');
const path=require('node:path');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');

const src=readFileSync(path.join(__dirname,'..','sw.js'),'utf8');
const AUDIO=JSON.parse(src.match(/AUDIO = (\{.*?\});/)[1]), names=Object.keys(AUDIO);
assert.ok(names.length>10,'sw.js 里有音乐清单');
const BASE='https://kh.test/sd/kaihuang-demo/party05/', INDEX=BASE+'index.html';
const V=src.match(/const V = '([0-9a-f]{12})'/)[1];
const ICON=BASE+src.match(/apple-touch-icon\.png\?v=[0-9a-f]{8}/)[0];      // 图标网址带内容指纹，换了图就是新网址
const pageOf=v=>'<!DOCTYPE html>\n<html lang="zh-CN">\n<head>\n<meta name="kh-ver" content="'+v+'">\n'+'x'.repeat(9000)+'\n页面 '+v+'</html>';      // 版本写在开头，后面很长
const P1=pageOf(V), P2=pageOf('bbbbbbbbbbbb');

function setup(code=src,store=new Map()){      // store：缓存名 → Map(url → 内容)，传进来就是同一个浏览器换了新的 sw.js
  const server={net:true,slow:false,page:P1,hits:{}};
  const cacheOf=name=>{
    if(!store.has(name))store.set(name,new Map());
    const m=store.get(name),key=r=>typeof r==='string'?r:r.url;
    return {async put(r,res){const t=await res.clone().text();if(server.full)throw Object.assign(new Error('满了'),{name:'QuotaExceededError'});m.set(key(r),t)},async match(r){const t=m.get(key(r));return t===undefined?undefined:new Response(t)},
      async keys(){return [...m.keys()].map(url=>({url}))},async delete(r){return m.delete(key(r))}};
  };
  const caches={async open(n){return cacheOf(n)},async keys(){return [...store.keys()]},async delete(n){return store.delete(n)}};
  const fetch=(url,o)=>{
    url=typeof url==='string'?url:url.url;server.hits[url]=(server.hits[url]||0)+1;
    if(!server.net)return Promise.reject(new TypeError('Failed to fetch'));
    if(server.slow&&url===BASE+'ver.txt')return new Promise(()=>{});
    if(url===BASE+'ver.txt')return Promise.resolve(new Response(server.want||server.page.match(/content="(\w+)"/)[1]));
    if(url===ICON)return Promise.resolve(new Response('icon',{headers:{'content-type':'image/png'}}));
    if(server.cut&&url===server.cut)return Promise.resolve(new Response('im',{headers:{'content-type':'image/webp'}}));
    if(server.busy)return Promise.resolve(new Response('',{status:429}));
    if(url.startsWith(BASE+'maps/')||url.startsWith(BASE+'art/')||url.startsWith(BASE+'preview/'))return Promise.resolve(new Response('image',{headers:{'content-type':url.includes('.png?')?'image/png':'image/webp'}}));
    if(url===INDEX&&server.body)return Promise.resolve({ok:true,status:200,arrayBuffer:server.body});
    if(url===INDEX)return Promise.resolve(server.err?new Response('坏了',{status:502}):new Response(server.page,{status:200}));
    if(url.startsWith(BASE+'audio/'))return Promise.resolve(new Response('mp3:'+url.slice(url.lastIndexOf('/')+1),{status:200}));
    return Promise.resolve(new Response('别的页面 '+url,{status:200}));
  };
  const on={},self={location:new URL(BASE+'sw.js'),addEventListener:(t,f)=>{on[t]=f},skipWaiting(){},clients:{claim:async()=>{}}};
  new Script(code,{filename:'sw.js'}).runInNewContext({self,caches,fetch,Response,URL,Headers,TextDecoder,Blob,AbortController,setTimeout,clearTimeout,console});
  const fire=async(type,o={})=>{const waits=[];let res=null,took=false;const e={...o,waitUntil:p=>waits.push(p),respondWith:p=>{took=true;res=p}};on[type](e);const r=took?await res:null;await Promise.race([Promise.all(waits),new Promise(ok=>setTimeout(ok,300))]);return {took,r}};      // 太慢那一项后台还在等新版，不死等
  const nav=async(url,id='c1')=>fire('fetch',{request:{method:'GET',url,mode:'navigate',headers:new Headers()},resultingClientId:id});
  const get=async url=>fire('fetch',{request:{method:'GET',url,mode:'cors',headers:new Headers()}});
  const ask=async(k,id='c1')=>{let got=null;await fire('message',{data:{k},source:{id,postMessage:m=>{got=m}}});return got};
  let turn=0;const call=async data=>{const id=++turn;let got=null;await fire('message',{data:{...data,id},source:{id:'c1',postMessage:m=>{assert.equal(m.k,'kh-pack');assert.equal(m.id,id);got=m.r}}});return got};      // 整包下载一问一答
  return {server,store,fire,nav,get,ask,call};
}

(async()=>{
  const t=setup(),{server,store}=t;
  // 装好就把网页存下来；启用时清掉不认识的缓存和换掉的音乐
  await t.fire('install');
  assert.equal(store.get('kh05-page').get(INDEX),P1,'装好以后网页已经存下来');
  assert.equal((await t.ask('status')).pv,V,'缓存里网页的版本认得出');
  store.set('other-app',new Map());store.set('kh05-old-cache',new Map([['x','y']]));
  const oldIcon=BASE+'apple-touch-icon.png';store.get('kh05-maps').set(oldIcon,'旧图标');
  const stale=BASE+'audio/'+names[0]+'?v=oldhash';store.set('kh05-audio',new Map([[stale,'old']]));
  await t.fire('activate');
  assert.ok(store.has('other-app')&&!store.has('kh05-old-cache'),'只清理自己的旧缓存');assert.ok(!store.get('kh05-audio').has(stale),'换了指纹的旧音乐清掉');
  assert.ok(!store.get('kh05-maps').has(oldIcon)&&store.get('kh05-maps').has(ICON),'换掉的旧图标不留在缓存里');
  assert.ok(readFileSync(path.join(__dirname,'..','index.html'),'utf8').slice(0,3000).includes('href="./'+ICON.slice(BASE.length)+'"'),'网页和 sw.js 用同一张图标');

  server.net=false;
  assert.equal(await (await t.get(ICON)).r.text(),'icon');
  server.net=true;
  const seen=server.hits[INDEX];
  await t.nav(BASE);assert.equal(server.hits[INDEX],seen);assert.equal(server.hits[BASE+'ver.txt'],1);
  const plates=JSON.parse(src.match(/PLATES = new Set\((\[.*?\])\.map/)[1]);
  const chapter=plates.filter(k=>k.startsWith('preview/')||k.startsWith('art/')&&!k.startsWith('art/ridge/'));
  const live=chapter.filter(k=>k.startsWith('art/atlas/'));
  // 地表立件可随地图重排，逐图核对真实资源、立件清单和离线清单。
  const livePaths=live.map(k=>k.split('?')[0]);
  assert.equal(new Set(livePaths).size,live.length,'同一地图资源不得重复缓存');
  const expected=[];
  for(const zone of ['liubo','ruins','tiangui','xiong','xuangong']){
    const folder=path.join(__dirname,'../art/atlas',zone);
    const files=require('node:fs').readdirSync(folder).filter(name=>name.endsWith('.webp'));
    if(zone==='ruins'||zone==='tiangui'){
      const stands=Object.values(JSON.parse(readFileSync(path.join(folder,'stands.json'),'utf8')));
      assert.deepEqual(files.filter(name=>name.startsWith('stand-')).sort(),
        stands.map(row=>row[3]+'.webp').sort(),zone+' 立件清单与资源不一致')
    }
    expected.push(...files.map(name=>'art/atlas/'+zone+'/'+name))
  }
  assert.deepEqual(livePaths.sort(),expected.sort(),'五座秘境的高清资源须全部进入离线缓存');
  assert.equal(chapter.filter(k=>k.startsWith('preview/youdu/art/')).length,12);
  const sample=['xiong','tiangui','xuangong','liubo','ruins'].map(id=>live.find(k=>k.startsWith('art/atlas/'+id+'/0.webp?')));
  assert(sample.every(Boolean));
  sample.push(chapter.find(k=>k.includes('wreck.png?')));
  assert(chapter.length>10&&chapter.every(k=>/\?v=[a-f0-9]{12}$/.test(k)));
  for(const k of chapter){
    const hash=require('node:crypto').createHash('sha256').update(readFileSync(path.join(__dirname,'..',k.split('?')[0]))).digest('hex').slice(0,12);
    assert(k.endsWith('?v='+hash),'地形指纹不匹配 '+k)
  }
  const cities=['seal','star'].map(fac=>{
    const bytes=readFileSync(path.join(__dirname,'../src/art/images/'+fac+'.webp'));
    const name='maps/'+require('node:crypto').createHash('sha256').update(bytes).digest('hex').slice(0,20)+'.webp';
    assert.ok(plates.includes(name),'离线清单缺少 '+fac);
    return name;
  });
  const terrain=plates.filter(k=>!cities.includes(k));
  assert(terrain.length>=99);
  for(const name of new Set([terrain[0],terrain.at(-1),chapter[0],chapter.at(-1),...cities,...sample])){
    const url=BASE+name;assert.equal(server.hits[url],undefined,'不预取 '+name);
    await t.get(url);server.net=false;
    assert.equal(await (await t.get(url)).r.text(),'image');assert.equal(server.hits[url],1);server.net=true;
  }
  // 有网：先取新版，换掉缓存里的旧版
  server.page=P2;
  let r=await t.nav(BASE+'?v=abc');assert.ok(r.took);assert.equal(await r.r.text(),P2,'有网打开是新版');
  assert.equal(store.get('kh05-page').get(INDEX),P2,'新版存进缓存');
  let s=await t.ask('status');assert.equal(s.served,'net');assert.equal(s.pv,'bbbbbbbbbbbb','缓存换成新版以后版本跟着变');
  r=await t.nav(INDEX);assert.equal(await r.r.text(),P2);

  // 断网：用缓存里的；状态里写明这次是缓存打开的
  server.net=false;
  r=await t.nav(BASE,'c2');assert.equal(await r.r.text(),P2,'断网也能打开');
  s=await t.ask('status','c2');assert.equal(s.served,'cache');assert.equal(s.page,true);
  // 服务器出错（不是 200）也用缓存
  server.net=true;server.err=true;r=await t.nav(BASE,'c5');assert.equal(await r.r.text(),P2,'服务器出错用缓存');server.err=false;
  // 测试参数：有网也当没网
  const before=server.hits[INDEX]||0;
  r=await t.nav(BASE+'?kh-offline-test=1','c3');assert.equal(await r.r.text(),P2);assert.equal(server.hits[INDEX]||0,before,'测试参数不联网');
  assert.equal((await t.ask('status','c3')).served,'cache');

  // 太慢（1.5 秒还没回来）：先用缓存里的
  server.slow=true;const t0=Date.now();
  r=await t.nav(BASE,'c4');assert.equal(await r.r.text(),P2);assert.ok(Date.now()-t0>=1400&&Date.now()-t0<3500,'等 1.5 秒左右就用缓存');
  server.slow=false;

  server.want='dddddddddddd';
  server.body=()=>Promise.reject(new Error('正文断流'));
  assert.equal(await (await t.nav(BASE)).r.text(),P2);
  server.body=async()=>new TextEncoder().encode(pageOf(server.want).slice(0,-8)).buffer;
  assert.equal(await (await t.nav(BASE)).r.text(),P2);
  let complete;server.body=()=>new Promise(resolve=>complete=resolve);
  assert.equal(await (await t.nav(BASE)).r.text(),P2);
  complete(new TextEncoder().encode(pageOf(server.want)).buffer);
  await new Promise(ok=>setTimeout(ok,40));
  assert.equal(store.get('kh05-page').get(INDEX),pageOf(server.want));
  server.body=null;server.want='';await t.nav(BASE);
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
  assert.equal(s.v,V);

  // 整包下载。清单里的大小和真文件一字节不差，先图后音乐
  const bytes=JSON.parse(src.match(/BYTES = (\[[\d,]*\])/)[1]),here=path.join(__dirname,'..'),{statSync}=require('node:fs');
  assert.equal(bytes.length,plates.length+names.length);
  plates.forEach((f,i)=>assert.equal(bytes[i],statSync(path.join(here,f.split('?')[0])).size,'大小不对 '+f));
  names.forEach((f,i)=>assert.equal(bytes[plates.length+i],statSync(path.join(here,'audio',f)).size,'大小不对 '+f));
  {
    const total=bytes.reduce((a,b)=>a+b,0),whole=await setup().call({k:'pack',brief:1});
    assert.deepEqual([whole.all,whole.have,whole.left,whole.v],[total,0,bytes.length,V],'新手机什么都没存');
    // 假服务器给的内容很短，把清单里的大小换成假内容的大小，整包真的下一遍
    const tiny=[...plates.map(()=>5),...names.map(f=>('mp3:'+f).length)],small=src.replace(/BYTES = \[[\d,]*\]/,'BYTES = '+JSON.stringify(tiny));
    const p=setup(small),sum=tiny.reduce((a,b)=>a+b,0);
    let k=await p.call({k:'pack'});assert.equal(k.left.length,tiny.length);assert.equal(k.all,sum);assert.ok(!k.left.some(([u])=>u===ICON),'图标不算在内');
    const [u0]=k.left[0];
    p.server.net=false;assert.equal((await p.call({k:'grab',u:u0})).net,1,'没网');
    p.server.net=true;p.server.cut=u0;assert.equal((await p.call({k:'grab',u:u0})).bad,'size','断在半路的不存');p.server.cut='';
    p.server.busy=true;assert.equal((await p.call({k:'grab',u:u0})).bad,429,'服务器忙');p.server.busy=false;
    p.server.full=true;assert.equal((await p.call({k:'grab',u:u0})).full,1,'手机存不下');p.server.full=false;
    assert.equal((await p.call({k:'grab',u:BASE+'art/没有这张.webp'})).gone,1,'清单里没有的不下');
    assert.equal((await p.call({k:'pack',brief:1})).have,0,'失败的一张都没算进去');
    const hits=p.server.hits[u0];const two=await Promise.all([p.call({k:'grab',u:u0}),p.call({k:'grab',u:u0})]);
    assert.ok(two.every(r=>r.ok));assert.equal(p.server.hits[u0],hits+1,'同一张同时要两次只下一次');
    assert.equal((await p.call({k:'grab',u:u0})).ok,1);assert.equal(p.server.hits[u0],hits+1,'存过的不再下');
    for(const [u] of k.left)assert.equal((await p.call({k:'grab',u})).ok,1,u);
    k=await p.call({k:'pack'});assert.deepEqual([k.have,k.left.length],[sum,0],'全部下好');
    p.server.net=false;      // 断网：没去过的图、没听过的音乐都在
    for(const f of [plates[0],plates.at(-1),plates[400]])assert.equal(await (await p.get(BASE+f)).r.text(),'image');
    assert.equal(await (await p.get(BASE+'audio/'+names.at(-1))).r.text(),'mp3:'+names.at(-1));
    // 发新版只换了一张图、一首音乐：只差这两样，别的不重下
    const next=small.replace(plates.at(-1),plates.at(-1).replace(/[0-9a-f]{12}$/,'0123456789ab')).replace('"'+names[0]+'":"'+AUDIO[names[0]]+'"','"'+names[0]+'":"0123456789ab"');
    const q=setup(next,p.store);await q.fire('activate');k=await q.call({k:'pack'});
    assert.equal(k.left.length,2,'更新以后只差变了的');assert.ok(k.left.every(([u])=>u.endsWith('?v=0123456789ab')));
  }

  // 发新版：服务器上网页还是旧的（还没换完）就不装新的 sw.js，缓存不动
  const VB='cccccccccccc',srcB=src.replace("const V = '"+V+"'","const V = '"+VB+"'"),PB=pageOf(VB);
  server.page=P1;await t.nav(BASE,'c6');
  const t2=setup(srcB,store);t2.server.page=P1;
  await assert.rejects(t2.fire('install'),/不是同一版/,'网页和 sw.js 版本对不上不装');
  assert.equal(store.get('kh05-page').get(INDEX),P1,'没装成，缓存还是原来的');
  // 换完了再装：缓存换成新版；旧页面一看：新版装好存好、自己是旧的 → 首页亮「换上新版」
  t2.server.page=PB;await t2.fire('install');await t2.fire('activate');
  assert.equal(store.get('kh05-page').get(INDEX),PB,'新版存进缓存');
  s=await t2.ask('status','c6');assert.equal(s.v,VB);assert.equal(s.pv,VB);
  const page={addEventListener(){}};const pg={window:page};new Script(readFileSync(path.join(__dirname,'..','src','save','offline.js'),'utf8')+';this.stale=khOfflineStale;this.ver=khVer()').runInNewContext(pg);
  assert.equal(pg.ver,'','测试里没有 document');
  assert.equal(pg.stale(s,V),true,'旧页面要换上新版');assert.equal(pg.stale(s,VB),false,'已是新版不亮');
  assert.equal(pg.stale({v:VB,pv:V},V),false,'缓存里还是旧网页（新版没存好）不亮，免得点了还是旧的');
  assert.equal(pg.stale({v:V,pv:VB},V),false,'网页比 sw.js 新（服务器换到一半）不亮');
  assert.equal(pg.stale({v:VB,pv:''},V),false);assert.equal(pg.stale(s,''),false);assert.equal(pg.stale(null,V),false);
  // sw.js 被浏览器停掉又醒来：缓存里网页的版本重新读出来
  const t3=setup(srcB,store);s=await t3.ask('status');assert.equal(s.pv,VB,'醒来以后重新认出缓存里的版本');
  // 断网打开：用的是新版缓存
  t3.server.net=false;r=await t3.nav(BASE,'c7');assert.equal(await r.r.text(),PB,'断网打开的是换上的新版');

  global.__done=1;console.log('通过 · 离线缓存：装好存网页、有网换新版、断网和太慢用缓存、测试参数、别的页面不经手、音乐按指纹存和清旧、后台存音乐、状态消息、整包下载、发新版不装半新不旧的、旧页面亮「换上新版」（音乐 '+names.length+' 首）');
})().catch(e=>{console.error(e);process.exit(1)});
process.on('beforeExit',c=>{if(!process.exitCode&&!global.__done)process.exitCode=1});
