'use strict';
// Node 22+。隔离浏览器存储和异步对象仓库，压缩、导入、自救、回滚和角色修复走游戏实现。
const {Script}=require('node:vm');
const {readFileSync}=require('node:fs');
const assert=require('node:assert/strict');
const source=readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const rows=new Map(),disk=new Map();
const localStorage={
  get length(){return disk.size},key:i=>Array.from(disk.keys())[i],
  getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),
  setItem(k,v){
    const used=[...disk].reduce((n,[key,s])=>n+(key===k?0:s.length),0);
    if(used+v.length>this.cap)throw Error('模拟主档配额不足');
    disk.set(k,v);
  }
};
// 每次打开得到一条新连接。断开的连接再用，和苹果系统一样报 InvalidStateError。
const links=[],timers=new Map();
const indexedDB={
  open(name,v){
    assert.equal(name,'kh05-backup');assert.equal(v,1);
    const link={closed:!!this.broken,createObjectStore(){},close(){link.closed=true},transaction(){
      if(link.closed)throw Object.assign(Error('The database connection is closing.'),{name:'InvalidStateError'});
      return transaction();
    }};
    const request={result:link};
    links.push(Object.assign(link,{request}));
    if(!this.silent)queueMicrotask(()=>{request.onupgradeneeded();request.onsuccess()});
    return request;
  }
};
function transaction(){
  const tx={objectStore(){
    const q={},finish=()=>queueMicrotask(()=>tx.oncomplete());
    return {
      get(k){q.result=structuredClone(rows.get(k));finish();return q},
      put(r){
        if(indexedDB.fail)queueMicrotask(()=>tx.onabort());
        else{
          rows.set(r.k,structuredClone(r));q.result=r.k;
          if(indexedDB.onPut){const cb=indexedDB.onPut;indexedDB.onPut=null;cb()}
          finish();
        }
        return q;
      },
      delete(k){rows.delete(k);finish();return q},
      openCursor(){
        const values=[...rows.values()];
        const next=()=>queueMicrotask(()=>{
          const v=values.shift();
          q.result=v?{value:v,continue:next,delete:()=>rows.delete(v.k)}:null;
          q.onsuccess();
          if(!v)finish();
        });
        next();return q;
      }
    };
  }};
  return tx;
}
async function run(){
  loadGame();await khMigrateArchives();
  const c=newChar('star','zhong','mage',khPlain('<VIP>'));
  addChar(c);c.lv=LV_CAP;
  guildNew(c,'<love>',0,0);khFitSave(c,0,'<PVP>');
  socSay(SAVE.soc,c.fac,-1,'<T>缺人');
  assert.equal(c.name,'＜VIP＞');assert.equal(c.guild.n,'＜love＞');
  assert.equal(c.khFits[0].name,'＜PVP＞');assert.equal(SAVE.soc.log.star.at(-1).x,'＜T＞缺人');
  assert.ok(saveGame());
  const raw=khReadDisk(),keys=khArchiveKeys();
  for(const k of keys)localStorage.setItem(k,raw);
  indexedDB.fail=true;
  await khMigrateArchives();
  for(const k of keys)assert.equal(localStorage.getItem(k),raw);
  await assert.rejects(khInstallSave(JSON.parse(raw)),/备份/);
  assert.equal(khReadDisk(),raw);
  indexedDB.fail=false;
  const changed=JSON.parse(raw);changed.chars[0].gold=517;
  indexedDB.onPut=()=>localStorage.setItem(keys[0],JSON.stringify(changed));
  await khMigrateArchives();
  assert.equal(localStorage.getItem(keys[0]),JSON.stringify(changed));
  await khMigrateArchives();
  for(const k of keys){
    assert.equal(localStorage.getItem(k),null);
    const r=await khArchiveTx(s=>s.get(k));
    assert.equal(r.gz[0],31);assert.equal(r.gz[1],139);
    assert.ok(r.gz.length<raw.length);
    assert.equal((await khArchiveRead(k)).chars[0].name,'＜VIP＞');
  }
  assert.equal((await khArchiveList('legacy:')).length,1);
  // 清空四份过时副本后只余主档和保护副本。一份写不下时最后才释放 guard。
  localStorage.cap=raw.length*2;
  c.gold=83880;
  assert.ok(saveGame());assert.equal(khReadDisk(),localStorage.getItem(SAVE_KEY));
  assert.equal(localStorage.getItem(KH_GUARD_KEY),null);
  localStorage.cap=Infinity;
  assert.ok(saveGame());
  await khArchivePut('deleted:'+c.id,c);
  assert.equal((await khArchiveRead('deleted:'+c.id)).gold,83880);
  await khArchiveRemove('deleted:'+c.id);
  assert.equal((await khArchiveList('deleted:')).length,0);
  indexedDB.onPut=()=>{c.gold+=1;saveGame()};
  await assert.rejects(khInstallSave(changed,null,true),/有变化/);
  assert.equal(CH.gold,83881);
  await khInstallSave(changed,null,true);
  assert.equal(SAVE.chars[0].gold,517);
  const prior=await khArchiveList('auto:');
  assert.ok((await Promise.all(prior.map(r=>khArchiveRead(r.k)))).some(s=>s.chars[0].gold===83881));
  console.log('通过 · 模拟 IndexedDB 提交失败、迁移期旧页写入、压缩读回、配额自救、七日角色备份、替换时再次保存');
  const original=JSON.parse(raw),hero=original.chars[0];
  const talent=TREE[hero.cls][0].t[0];
  hero.tal[talent.id]=talent.max+2;
  hero.bag.push('retired_blade','retired_blade');
  hero.eq.feet='retired_boots';
  hero.khRel={v:0};hero.ksSoc={fav:[]};hero.guild.aff={v:0};original.soc.life={v:0};
  const clean=await khUnpackSave(await khPackSave(original));
  const restored=clean.chars[0];
  assert.equal(restored.tal[talent.id],talent.max);
  assert.equal(talSpent(restored),talent.max);
  assert.equal(clean.khLost.filter(r=>r.id==='retired_blade').length,2);
  assert.equal(clean.khLost.filter(r=>r.id==='retired_boots').length,1);
  assert.equal(hero.bag.length,2,'导出不能改写内存原件');
  assert.equal(restored.guild.n,'＜love＞');
  assert.equal(restored.khRel,undefined);assert.equal(restored.guild.aff,undefined);
  assert.equal(restored.ksSoc,undefined);assert.equal(clean.soc.life,undefined);
  assert.ok(khCheckImport(clean));
  // 表中旧项失效时自有存档仍能打包。外部文件继续拦截异常文本和非法财物。
  for(const mutate of [
    s=>{s.chars[0].dg.retired_boss=1},
    s=>{s.chars[0].zone='retired_zone'},
    s=>{s.chars[0].q.retired_quest={n:0}},
    s=>{s.chars[0].mounts={retired_mount:true}},
    s=>{s.soc.P[0].p=1000000},
    s=>{s.soc.P[0].s=1000000},
    s=>{s.chars[0].ksBest={old_dungeon:{lv:3,time:200,inTime:true}}},
    s=>{s.chars[0].gold=-12},
    s=>{s.extra='<script>bad'}
  ]){
    const s=JSON.parse(raw);mutate(s);
    const pack=await khPackSave(s);
    assert.ok(pack.startsWith('KH05.'));
    await assert.rejects(khUnpackSave(pack));
  }
  console.log('通过 · 四种输入、天赋退款、未知物品逐件隔离、四处独立修复、内容表变动能打包、外部异常文件拒绝');
}
// 存档忽长忽短，副本会停在上一份。主档是最新时它也要让位，不然从此再也存不进去。
async function quota(){
  const main=()=>localStorage.getItem(SAVE_KEY),copy=()=>localStorage.getItem(KH_GUARD_KEY);
  const grow=n=>{SAVE.khTest='存'.repeat(n);return saveGame()};
  localStorage.cap=Infinity;assert.ok(grow(0));
  localStorage.cap=main().length*2+600;
  assert.ok(grow(400));assert.ok(copy()&&copy()!==main(),'副本写不下，停在上一份');
  assert.ok(grow(900),'旧副本应给主档让位');
  assert.equal(copy(),null);assert.ok(!khDiskFailed);
  assert.equal(JSON.parse(main()).khTest.length,900);
  // 主档被旧页写坏、副本才是最新一份时，写不下也不能删它。
  localStorage.cap=Infinity;assert.ok(grow(0));
  const newest=main(),old=JSON.parse(newest);old.khRev--;
  localStorage.setItem(SAVE_KEY,JSON.stringify(old));loadGame();
  assert.equal(khDiskRaw,newest);
  localStorage.cap=main().length+newest.length+600;
  assert.equal(grow(900),false);
  assert.equal(copy(),newest);assert.equal(khReadDisk(),newest);
  localStorage.cap=Infinity;delete SAVE.khTest;assert.ok(saveGame());
  console.log('通过 · 存档过半后旧副本给主档让位，主档落后时保住唯一的新副本');
}
// 手机切后台太久，备份库的连接会被掐断，或者一直不回话。
async function reconnect(){
  const ask=()=>khArchiveList('auto:'),before=(await ask()).length;
  assert.ok(before>0);
  let n=links.length;
  links.at(-1).closed=true;
  assert.equal((await ask()).length,before,'断了没通知，重连一次读到同样的备份');
  assert.equal(links.length,++n);
  links.at(-1).closed=true;links.at(-1).onclose();
  await khArchivePut('manual:test',{v:1});
  assert.equal(links.length,++n);assert.equal((await khArchiveRead('manual:test')).v,1);
  await khArchiveRemove('manual:test');
  links.at(-1).closed=true;indexedDB.broken=true;
  await assert.rejects(ask());assert.equal(links.length,++n,'只重连一次');
  indexedDB.broken=false;indexedDB.silent=true;links.at(-1).onclose();
  const wait=ask();await Promise.resolve();
  const [[id,gate]]=timers;assert.equal(gate.ms,6000);assert.equal(timers.size,1);
  timers.delete(id);gate.fn();
  await assert.rejects(wait,/没有回应/);
  const late=links.at(-1);late.request.onsuccess();assert.ok(late.closed,'超时后才打开的连接要关掉');
  indexedDB.silent=false;
  assert.equal((await ask()).length,before);assert.equal(timers.size,0);
  console.log('通过 · 备份库断开后重连一次、一直不回话 6 秒放弃并能再试');
}
let timer=0;
const env={links,timers,setTimeout(fn,ms){timers.set(++timer,{fn,ms});return timer},clearTimeout(id){timers.delete(id)},
  indexedDB,localStorage,assert,console,crypto,TextEncoder,TextDecoder,atob,btoa,Blob,CompressionStream,DecompressionStream,
  window:{addEventListener(){}},document:{head:{insertAdjacentHTML(){}},hidden:false},setInterval(){}};
new Script(source.replace('/* party05-end */',()=>`globalThis.test=async()=>{await (${run})();await (${quota})();await (${reconnect})()};`)).runInNewContext(env,{timeout:5000});
process.exitCode=1;
env.test().then(()=>process.exitCode=0).catch(e=>console.error(e.stack?.slice(0,1200)||e.message));
