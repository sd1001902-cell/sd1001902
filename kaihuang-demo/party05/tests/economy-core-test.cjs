'use strict';
// 只开内存存档。交易、采集、持久化和切角必须共享同一份金币与材料。
const sandbox=require('./world-sandbox.cjs');
sandbox(function economyCore(){
  boot();SND_ON=false;SAVE.set.snd=0;
  const a=newChar('seal','human','mage','临川'),b=newChar('star','zhong','hunter','青岩');
  assert(addChar(a));assert.equal(khEco.read(a).v,1);assert.equal(a.khEco,undefined);
  const skus=Object.keys(khEco.catalog);
  assert.equal(skus.length,20);assert.equal(new Set(skus).size,20);
  const snapshot=()=>JSON.stringify([a.gold,a.pot,a.khEco,a.bag,a.eq]);
  const old=JSON.parse(khSerialize(SAVE));
  assert(khCheckImport(old,true));assert.equal(old.chars[0].khEco,undefined);
  const start=snapshot();
  for(const id of ['__proto__','constructor','fish5','mine0'])assert.equal(khEco.tx(a,d=>khEco.change(d,id,1)),false);
  for(const n of [0.5,1e6,-1,Infinity,NaN])assert.equal(khEco.tx(a,d=>khEco.change(d,'fish1',n)),false);
  for(const gold of [-1,1.5,Number.MAX_SAFE_INTEGER+1])assert(!khEco.tx(a,(_,w)=>{w.gold=gold;return true}));
  assert(!khEco.tx(a,(d,w)=>{w.pot=POT_MAX+1;return true}));
  assert(!khEco.tx(a,d=>{d.mats.fish1=5;throw Error('取消')}));assert.equal(snapshot(),start);
  assert(khEco.tx(a,(d,w)=>{
    for(const id of skus)assert(khEco.change(d,id,2));
    w.gold+=32;
    assert(!khEco.tx(a,()=>true));
    return true;
  }));
  assert.equal(a.gold,32);assert.equal(a.khEco.mats.fish1,2);
  const saved=snapshot(),write=saveGame;
  try{
    saveGame=()=>false;
    assert(!khEco.tx(a,(d,w)=>{w.gold--;return khEco.change(d,'mine4',-2)}));
    assert.equal(snapshot(),saved);
    saveGame=()=>{throw Error('虚拟写盘失败')};
    assert(!khEco.tx(a,(d,w)=>{w.pot=3;return khEco.change(d,'wood2',-2)}));
    assert.equal(snapshot(),saved);
  }finally{saveGame=write}
  assert(khEco.tx(a,d=>khEco.change(d,'fish1',-2)));assert(!Object.hasOwn(a.khEco.mats,'fish1'));
  assert(addChar(b));assert(!khEco.tx(a,()=>true));assert(!b.khEco);
  const raw=khSerialize(SAVE),c=khCheckImport(JSON.parse(raw),true);
  assert.equal(c.chars[0].khEco.mats.herb3,2);assert.equal(c.chars[1].khEco,undefined);
  for(const invalid of [{v:2}, {mats:{mine1:-1}}, {mats:{bad:1}}, {mats:{wood1:1.5}}, {mats:{herb2:1000000}}, {market:null}, {gather:[]}]){
    const bad=JSON.parse(raw);
    Object.assign(bad.chars[0].khEco,invalid);
    assert.throws(()=>khCheckImport(bad,true));
  }
  assert.equal(khEco.nodes({kind:'dungeon',ks:{}}).length,0);
  assert.equal(khEco.nodes({pine:{zone:'sun'}}).length,0);
  console.log('PASS 20 种材料、旧档、角色隔离、写盘失败、事务重入、边界与整档校验');
}).catch(e=>{console.error(e.stack?.slice(0,600));process.exitCode=1});
