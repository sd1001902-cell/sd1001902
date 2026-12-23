'use strict';
// node tests/kun-hunt-test.cjs [index.html]，临时角色，真实入本、坠海、死亡、清场和读写。
// 仅控制血线、站位、掉落随机数与时间，跳过场景绘图和教程。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');

function hunt(){
  const bird='tq_kunpeng',last='tq_gonggong';
  sceneRaidMap=()=>{};
  loadGame();
  const blank=JSON.stringify(SAVE);
  let trial=0;
  function enter(start=0,owned=false){
    G=null;
    // 每条挑战路线使用一份新存档，避免上个用例已解锁的坐骑抑制碎片掉落。
    SAVE=JSON.parse(blank);
    CH=newChar('seal','human','mage','QA'+(++trial));
    CH.lv=40;CH.qd.q11=1;CH.dg.t_taotie=1;
    if(start)CH.khKunScales=start;
    if(owned)check.ok(khMountGrant(CH,'jukun'));
    SAVE.chars=[CH];SAVE.cur=0;
    pull();
  }
  function pull(){
    raidMark(CH,'tq_xiqu');
    enterDungeon('tianqing');
    const e=G.bossU[0];
    check.equal(e.mob,bird);
    e.combat=true;
    for(const p of G.party){p.x=e.arena.x;p.y=e.arena.y}
    dungeonTick(G,TICK);
    G.ev.length=0;
  }
  function wave(n,who){
    const b=G.bossU[0];
    b.hp=b.hpMax*(n===1?.69:.39);
    mech7Tick(G,TICK);
    const s=G.m7.sink;
    check.equal(s?.s,b.id,'血线未触发坠海');
    if(who){who.x=s.cx+200*Math.cos(s.a);who.y=s.cy+200*Math.sin(s.a)}
    m7SinkTick(G,s.t);
    const event=G.ev.at(-1);
    check.equal(event.k,'m7sunk');
    check.equal(event.n,who?1:0);
    mech7Events(G,event);
    G.ev.length=0;
  }
  function finish(id,expected,bonus=false){
    const b=G.bossU.find(x=>x.mob===id),before=CH.khKunScales||0;
    const rng=G.rnd,random=MRND;
    let calls=0;
    MRND=()=>{calls++;return 0}; // 强制同时命中原坐骑掉落。
    kill(G,b,G.tank);
    dungeonTick(G,TICK);
    check.ok(G.ev.some(e=>e.k==='clear'&&e.boss===id));
    G.rnd=()=>{throw Error('奖励消耗了战斗随机数')};
    metaEvents();
    G.rnd=rng;MRND=random;G.ev.length=0;
    const q=CH.khLoot.at(-1);
    check.equal(q.boss,id);
    check.equal(q.kunGain||0,expected);
    check.equal(!!q.kunEcho,bonus);
    check.equal(CH.khKunScales||0,before+expected);
    check.ok(khMountOwned(CH,id===bird?'kunpeng':'dragon'));
    const html=khLootHeader(q);
    check.equal(html.includes('北冥回响达成'),bonus);
    check.equal(html.includes('巨鲲碎片 +'+expected),expected>0);
    check.ok(raidWeek(CH).done.includes(id));
    khQueueLoot(id,false);
    check.equal(CH.khKunScales||0,before+expected);
    return calls;
  }
  enter();m7Init(G);
  for(const id of [bird,last]){
    const b=G.bossU.find(u=>u.mob===id),a=b.def.m7.find(a=>a.k==='collapse');
    const {x,y}=b.arena;
    G.party.forEach((u,i)=>{u.x=x+(u===G.player?-200:i<6?200:0);u.y=y+(u!==G.player&&i>=6?200:0)});
    m7Sink(G,b,a);
    check.equal(G.m7.sink.a,0,id+'第一次选人数最多的东区');check.equal(G.m7.sink.t,5);
    G.m7.sea.push(G.m7.sink);
    if(id===bird){
      m7Sink(G,b,a);check.equal(G.m7.sink.a,PI,'第二次选玩家所在的西区');
      G.player.x=x;m7Sink(G,b,a);check.equal(G.m7.sink.a,PI/2,'中心安全岛不塌');
    }
    G.m7.sea.length=0;G.m7.sink=null;
  }
  enter();wave(1,G.party.find(p=>p!==G.player));wave(2);
  const paid=finish(bird,2,true);
  check.ok(!khMountOwned(CH,'jukun'));
  check.ok(khLootHeader(CH.khLoot[0]).includes('鲲鹏'));
  khCheckImport(JSON.parse(khReadDisk()));
  loadGame();
  check.equal(CH.khKunScales,2);
  check.equal(CH.khLoot[0].kunGain,2);
  enterDungeon('tianqing');
  khQueueLoot(bird,false);
  check.equal(CH.khKunScales,2,'同周重进重复发奖');
  check.equal(CH.khLoot.length,1);
  finish(last,1);
  loadGame();
  check.equal(CH.khKunScales,3);
  clock.now+=7*864e5;
  pull();
  check.equal(CH.khKunScales,3,'跨周进度遗失');
  wave(1);wave(2);finish(bird,2,true);finish(last,1);
  G=null;loadGame();
  check.equal(CH.khKunScales,6);
  check.equal(khTradeKun(SAVE,CH),'');
  loadGame();
  check.equal(CH.khKunScales,0);
  check.equal(khRideOf(CH),'jukun');
  check.ok(khMountOwned(CH,'kunpeng'));
  check.ok(!SAVE.khJukunGift);
  khCheckImport(JSON.parse(khReadDisk()));
  enter();finish(bird,1);
  enter();wave(1,G.player);wave(2);finish(bird,1);
  enter();wave(1);wave(2,G.player);finish(bird,1);
  enter();wave(1);wave(2);kill(G,G.player,G.bossU[0]);G.calm=4;finish(bird,1);
  check.ok(G.player.alive,'需覆盖结算前自动复活');
  enter();wave(1);raidRespawn(G);G.bossU[0].combat=true;
  check.equal(G.m7.kunSteps,undefined,'团灭未清除挑战记录');
  wave(1);finish(bird,1);
  enter(5);wave(1);wave(2);finish(bird,1,true);
  check.ok(khLootHeader(CH.khLoot.at(-1)).includes('坐骑页兑换'));
  finish(last,0);
  check.equal(CH.khKunScales,KH_KUN_COST);
  enter(0,true);wave(1,G.party.find(p=>p!==G.player));wave(2);
  check.equal(finish(bird,0),paid,'挑战意外改变掉落随机数用量');
  finish(last,0);
  check.ok(!Object.hasOwn(CH,'khKunScales'));
  // 换到同档未自己获得巨鲲的角色。旧碎片保留，双首领和隐藏挑战都不再发放。
  G=null;
  const alt=newChar('seal','human','mage','QA'+(++trial));
  alt.lv=40;alt.qd.q11=1;alt.dg.t_taotie=1;alt.khKunScales=3;
  check.ok(addChar(alt));check.ok(khMountOwned(CH,'jukun'));
  pull();wave(1);wave(2);finish(bird,0);finish(last,0);
  check.equal(CH.khKunScales,3);
  enter();wave(1);wave(2);
  disk.fail=true;finish(bird,2,true);
  check.ok(khLootUnsaved.has(CH.khLoot[0]));
  disk.fail=false;
  check.ok(saveGame());
  loadGame();
  check.equal(CH.khKunScales,2);
  check.equal(CH.khLoot.length,1);
  khCheckImport(JSON.parse(khReadDisk()));
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到游戏程序');
const map=new Map([['kh_party05_tut_raid','1']]);
const disk={getItem:k=>map.get(k)??null,setItem(k,v){if(this.fail)throw Error('空间不足');map.set(k,v)},removeItem:k=>map.delete(k)};
const clock={now:new Date(2027,0,4,12).getTime()};
const math=Object.create(Math);
let seed=455;
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={
  check:assert,clock,disk,Math:math,localStorage:disk,
  Date:class extends Date{constructor(...args){super(...(args.length?args:[clock.now]))} static now(){return clock.now}},
  performance:{now:()=>0},window:{addEventListener(){}},setInterval(){},
  document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}
};
new Script(js.replace('/* party05-end */',()=>'('+hunt.toString()+')();'),{filename:file}).runInNewContext(env,{timeout:30000});
console.log('通过 · 北冥回响、队友坠海、击杀时存活、团灭重试、同周去重、跨周保留、封顶与已收藏、原坐骑同掉、存盘重试');
