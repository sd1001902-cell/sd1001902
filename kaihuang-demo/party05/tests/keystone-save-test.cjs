'use strict';
// node tests/keystone-save-test.cjs [index.html]。山海秘境的存档：老存档照常读，新字段能存能读、坏数据拦下，换周掉层和周宝箱，路人记录清理时保住秘境熟练。只用内存存档和临时角色。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');

function trial(){
  const monday=new Date(2027,0,4).getTime();
  loadGame();
  KS_ON=true;
  CH=newChar('star','zhong','warrior','存档镇石');
  CH.lv=LV_CAP;CH.qd.q11=1;
  const old=newChar('seal','human','mage','老存档');old.lv=LV_CAP;
  SAVE.chars=[CH,old];SAVE.cur=0;
  // 老存档：没有任何秘境字段，照常校验、存、读
  check.ok(saveGame());
  khCheckImport(JSON.parse(khReadDisk()));
  loadGame();
  check.equal(CH.name,'存档镇石');
  check.equal(CH.keystone,undefined);check.equal(ksScore(CH),0);
  // 新字段：存进去再读出来一样
  const wk=weekKey(Date.now());
  CH.keystone={dg:'liubo',lv:7,wk};
  CH.ksBest={liubo:{lv:7,time:640,inTime:true},ruins:{lv:3,time:1200,inTime:false}};
  CH.ksWeekBest={wk,lv:7};CH.ksChest=null;CH.ksScore=ksScore(CH);
  CH.crewMem={'路人甲':{k:'x',n:3,b:0,g:1,ksm:{liubo_bifang:4}}};
  check.ok(saveGame());
  const disk=JSON.parse(khReadDisk());
  khCheckImport(disk);
  loadGame();
  check.deepEqual(CH.keystone,{dg:'liubo',lv:7,wk});
  check.deepEqual(CH.ksBest.liubo,{lv:7,time:640,inTime:true});
  check.equal(CH.ksScore,ksDgScore(CH.ksBest.liubo,'liubo')+ksDgScore(CH.ksBest.ruins,'ruins'));
  check.ok(ksDgScore(CH.ksBest.ruins,'ruins')<ksDgScore({lv:3,time:1,inTime:true},'ruins'),'超时的成绩要比限时内低');
  check.equal(CH.crewMem['路人甲'].ksm.liubo_bifang,4);
  // 坏数据拦下，提示能看懂
  const bad=[
    c=>{c.keystone={dg:'youdu',lv:5,wk}},
    c=>{c.keystone={dg:'ruins',lv:1,wk}},
    c=>{c.keystone={dg:'ruins',lv:KS_TOP+1,wk}},
    c=>{c.keystone={dg:'ruins',lv:5}},
    c=>{c.ksBest={night:{lv:5,time:1,inTime:true}}},
    c=>{c.ksBest={ruins:{lv:5,time:-1,inTime:true}}},
    c=>{c.ksBest={ruins:{lv:5,time:10,inTime:1}}},
    c=>{c.ksWeekBest={wk,lv:'7'}},
    c=>{c.ksChest={lv:0,wk}},
    c=>{c.ksScore=-3},
    c=>{c.ksChest={lv:8,wk,waiting:[{lv:8,wk}]}},
    c=>{c.ksChest={lv:8,wk,waiting:[{lv:3,wk:1},{lv:3,wk:2},{lv:3,wk:3}]}},
    c=>{c.ksCrown=1},
  ];
  for(const f of bad){
    const s=JSON.parse(JSON.stringify(disk));f(s.chars[0]);
    check.throws(()=>khCheckImport(s),/镇石|秘境/);
  }
  // 换周：镇石掉一层，最低两层；上周最好的一层变成本周宝箱
  check.equal(Date.now(),monday-1);
  clock.now=monday+3600e3;
  ksSync(CH);
  check.deepEqual(CH.keystone,{dg:'liubo',lv:6,wk:weekKey(Date.now())});
  check.deepEqual(CH.ksChest,{lv:7,wk});
  check.equal(CH.ksWeekBest,null);
  ksSync(CH);check.equal(CH.keystone.lv,6,'同一周只掉一次');
  // 宝箱自己挑部位，装等按那一层，开完就没了
  const bag=CH.bag.length;
  check.equal(ksChestOpen(CH,'nope'),null);
  const got=ksChestOpen(CH,'hands');
  check.ok(got && ITEM[got.id].ks && khSlotBase(ITEM[got.id].slot)==='hands' && ITEM[got.id].il===ksIl(7));
  check.equal(CH.bag.length,bag+1);check.equal(CH.ksChest,null);
  check.equal(ksChestOpen(CH,'hands'),null);
  // 老格式与新箱共存，先领较早的，满三只才淘汰。
  CH.ksChest={lv:9,wk:weekKey(monday-1)};CH.ksWeekBest={wk:weekKey(Date.now()),lv:4};
  clock.now=monday+7*864e5+3600e3;ksSync(CH);
  check.deepEqual(ksChests(CH).map(c=>c.lv),[9,4]);
  const prior=CH.bag.slice(),gold=CH.gold;
  CH.bag=Array(BAG_MAX).fill(got.id);
  const blue=ksLootPick(CH,'ruins',3);
  check.equal(ksGive(CH,blue,'ruins'),'hold');
  check.equal(CH.khStash.at(-1).id,blue);
  check.equal(ksChestOpen(CH,'hands').got,'hold');
  check.equal(ksChestOpen(CH,'hands').got,'hold');
  check.equal(CH.gold,gold);check.equal(CH.ksChest,null);
  for(let n=0;n<4;n++){
    CH.ksWeekBest={wk:weekKey(clock.now),lv:n+2};
    clock.now+=7*864e5;ksSync(CH);
  }
  check.deepEqual(ksChests(CH).map(c=>c.lv),[3,4,5]);
  CH.bag=prior;
  for(const lv of [16,20,20]){
    const g={ks:{res:{inTime:true,time:60,up:1},lv,dg:'ruins',aff:[]},party:[]};
    const prior=CH.ksCrown;
    const o=ksApply(CH,g,()=>.99);
    check.equal(o.shard,1);check.equal(!!o.crown,!prior&&lv===20);
    check.equal(ksApply(CH,g),null);
  }
  check.equal(CH.khShards,3);check.ok(CH.ksCrown);
  CH.keystone.lv=2;clock.now+=7*864e5+3600e3;ksSync(CH);check.equal(CH.keystone.lv,KS_MIN);
  // 镇石装备：背包、身上都能通过校验
  CH.eq.hands=got.id;
  check.ok(saveGame());khCheckImport(JSON.parse(khReadDisk()));loadGame();
  check.equal(CH.eq.hands,got.id);
  // 路人记录超过 160 条时先清没经验的，带秘境熟练的留下
  CH.crewMem={};
  for(let i=0;i<180;i++)CH.crewMem['路人'+i]={k:'x',n:1,b:0,g:0,...(i<30?{ksm:{ruins_taotie:3}}:{})};
  const g=G=newDungeon(charStats(CH),'ruins',3,{auto:true,ks:{lv:2,aff:['taotie']}});
  g.result='win';
  crewAfterRun(g);
  check.ok(Object.keys(CH.crewMem).length<=160+g.party.length);
  for(let i=0;i<30;i++)check.ok(CH.crewMem['路人'+i],'带秘境熟练的路人被清掉了');
  // 别的角色不受影响
  check.equal(SAVE.chars[1].keystone,undefined);
}

const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到 05 程序');
const disk=new Map([['kh_party05_tut_raid','1'],['kh_party05_tut_night','4']]);
const clock={now:new Date(2027,0,4).getTime()-1};
const math=Object.create(Math);
let seed=83;
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={
  check:assert,clock,Math:math,
  Date:class extends Date{
    constructor(...args){super(...(args.length?args:[clock.now]))}
    static now(){return clock.now}
  },
  performance:{now:()=>0},window:{addEventListener(){}},setInterval(){},
  document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}}},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}
};
new Script(js.replace('/* party05-end */',()=>'('+trial.toString()+')();'),{filename:file})
  .runInNewContext(env,{timeout:60000});
console.log('通过 · 山海秘境存档：老档照读、新字段存读、坏数据拦截、换周掉层与周宝箱、路人清理保留秘境熟练');
