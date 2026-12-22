'use strict';
// Node 22+。真实游戏闭包，独立内存盘和模拟时钟，无网络、无玩家数据。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const marker='/* party05-end */';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js);
const script=new Script(js.replace(marker,()=>`globalThis.test=(${scenario.toString()});`),{filename:file});
function page(){
  const disk=new Map(),localStorage={
    getItem(k){return disk.get(k)??null},
    setItem(k,v){
      if(this.full&&k==='kh_party05_save_v2')throw Error('模拟空间不足');
      disk.set(k,v);
    },
    removeItem(k){disk.delete(k)}
  };
  const env={assert,localStorage,crypto,TextEncoder,TextDecoder,atob,btoa,Blob,CompressionStream,DecompressionStream,
    window:{addEventListener(){}},document:{head:{insertAdjacentHTML(){}}},setInterval(){}};
  script.runInNewContext(env,{timeout:5000});
  return env.test;
}
async function scenario(pack){
  let now=new Date(2026,11,16,20).getTime();
  Date.now=()=>now;
  Math.random=mkRng(1234);
  loadGame();
  const copy=v=>JSON.parse(JSON.stringify(v)),json=JSON.stringify;
  if(pack){
    const data=await khUnpackSave(pack);
    assert.ok(khInstallSave(data));CH=SAVE.chars[0];
    // 模拟同一时刻换设备。先对齐新机时钟，再调用会处理时钟回拨的 socWorld。
    now=SAVE.soc.life.until;
    const W=socWorld(),serial=W.life.serial;
    khSagaTick(W,now);
    assert.equal(W.life.serial,serial);
    assert.ok(khCheckImport(SAVE));
    return json(W.life);
  }
  addChar(newChar('seal','human','warrior','试客'));
  CH.lv=40;CH.qd.q11=1;
  const W=socWorld(),d=socDayN(now),before=json(SAVE);
  assert.equal(new Set(W.P.map(p=>khAimProfile(W,p,now).type)).size,10);
  assert.equal(json(SAVE),before); // 查看目标不会写入旧档
  assert.ok(khSagaValid(W));
  G={kind:'arena'};
  assert.equal(khSagaTick(W,now),false);assert.equal(W.life,undefined);
  G=null;
  assert.ok(khSagaTick(W,now));
  const l=W.life;
  assert.equal(khSagaTick(W,now),false);
  assert.ok(l.events.length>0&&l.events.every(e=>e.t===now&&e.kind==='goal'));
  const p=W.P[2],q=W.P[1],old=json(l);
  assert.ok(!khSagaEvent(W,p,now-1,'goal','以前的计划'));
  khSagaMilestone(W,{i:p.i,k:'cap',lv:40,t:now-1});
  assert.equal(json(l),old);
  assert.ok(khSagaBrief(W,CH));
  const other=newChar('star','human','warrior','访客');
  khSagaRead(W,other);assert.equal(other.khSagaSeen,undefined);
  khSagaRead(W,CH);assert.equal(khSagaBrief(W,CH),'');
  assert.ok(khSagaEvent(W,q,now,'meet','同阵营可见'));
  assert.equal(khSagaBrief(W,CH),'');
  assert.ok(!khSagaEvent(W,q,now,'meet','同阵营可见'));
  assert.ok(!khSagaNews(W,CH,'person',q.i).length);
  assert.ok(khSagaNews(W,CH).every(e=>W.P[e.i].f===CH.fac));
  const undo=khSagaUndo(W,[p]),beforeUndo=json(l);
  khSagaResult(W,p,now,'loss','tq_kunpeng');
  assert.match(khAimProfile(W,p,now).goal,/复盘/);
  assert.ok(khAimDay(W,p,d,now));assert.ok(!khAimDay(W,p,d,now));
  khSagaResult(W,p,now,'win','nt_dragon');
  assert.equal(l.actors[p.i].b,'tq_kunpeng');
  khSagaResult(W,p,now,'win','tq_kunpeng');
  assert.ok(!l.actors[p.i].b);
  assert.ok(l.events.some(e=>e.kind==='recover'&&e.i===p.i));
  undo();assert.equal(json(l),beforeUndo);
  now+=6e4;khSagaTick(W,now);
  assert.ok(l.kin.edges?.length);
  const startHero=copy(CH);
  for(let day=1;day<=120;day++){
    now+=864e5;
    socDays(W,d+day);khSagaTick(W,now);
    assert.ok(khCheckImport(SAVE));
    assert.ok(l.events.every(e=>e.t<=now&&e.t>=l.start));
    assert.equal(khSagaTick(W,now),false);
  }
  assert.equal(json(startHero),json(CH));
  assert.equal(l.events.length,144);
  assert.equal(l.keeps.length,96);
  assert.ok(l.kin.groups.length>0);
  assert.ok(l.kin.edges.length<=144);
  const edited=copy(W);edited.life.actors[2]={r:'unknown'};
  assert.ok(!khSagaValid(edited));
  const dup=copy(W);dup.life.events[1].n=dup.life.events[0].n;
  assert.ok(!khSagaValid(dup));
  const bad=copy(W);bad.life.events[0].kind='bogus';
  assert.ok(!khSagaValid(bad));
  // 同一次旧档离线补算，逐日让帧与整段推进必须一致。
  const paused=copy(SAVE);
  now+=120*864e5;
  const end=socDayN(now);
  socDays(W,end);
  khSagaTick(W,now);
  SAVE=paused;CH=SAVE.chars[0];
  const sliced=SAVE.soc;
  while(sliced.d<end)socDays(sliced,end,sliced.d+1);
  khSagaTick(sliced,now);
  assert.ok(json(W.life)===json(sliced.life),'分帧日程不一致');
  assert.ok(khCheckImport(SAVE));
  return {pack:await khPackSave(SAVE),life:json(sliced.life)};
}
(async()=>{
  const result=await page()();
  assert.ok(await page()(result.pack)===result.life,'换机后不应重复或丢失事件');
  console.log('通过 · 十类目标、战斗隔离、阵营与已读、失利复盘、回滚、120 日逐日校验、离线补算、换机去重。');
})().catch(e=>{console.error(e);process.exitCode=1});
