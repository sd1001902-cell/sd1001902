'use strict';
// node tests/trial-meeting-test.cjs [index.html]。内存存档，直接使用兑换后的角色模板，不需要礼码。
const {readFileSync}=require('node:fs');
const meetOpen=require('./meet-fill.cjs');
const {Script}=require('node:vm');
const check=require('node:assert/strict');

function trial(){
  loadGame();SND_ON=false;
  sceneFiveMap=sceneRaidMap=()=>{};
  const host=newChar('seal','human','mage','QA');
  host.lv=40;lvLearn(host);check.ok(addChar(host));
  const templates=[
    [khWarriorFromFits(khWarriorPreset(),CH).hero,'khWarriorImported'],
    [khHunterPreset(CH.fac),'khHunterGift'],
    [khLowHunterPreset(CH.fac),'khLowHunterGift'],
    [khPaladinPreset(CH.fac),'khPaladinGift'],
    [khRoguePreset(CH.fac),'khRogueGift']
  ];
  // 低配猎人已穿通用橙装，其余读档时补发。两种情况都不能重复发。
  const common=c=>[...Object.values(c.eq),...c.bag].filter(id=>id===khOrangeComId(c.cls)).length;
  const rewards=c=>JSON.stringify([c.q,c.qd,c.xp,c.gold,c.bag.filter(id=>id!==khOrangeComId(c.cls)),c.dg,c.khLoot,c.khShards]);
  const before=templates.map(([c])=>rewards(c));
  for(const [c,flag] of templates){
    check.equal(c.qd.q11,undefined);
    khAppendTrial(c,flag);
  }
  function start(id,heroic=false,block=null){
    const q={drafts:{},preferred:{},faces:new Map(),heroic,el:{}};
    MEET.roster(q,id,0);
    MEET.fill(q);
    check.ok(q.B.every(Boolean));
    const why=MEET.locked(id,heroic);
    MEET.run(q,false);
    if(block){
      check.match(why,block);
      check.ok(!G);
      return;
    }
    check.equal(why,'',CH.cls+' '+id+' '+why);
    check.equal(G.dgId,id);
    check.equal(G.meetTeam.key,q.key);
    check.equal(G.party.length,DUNGEON[id].raid?10:5);
    check.equal(!!G.heroic,heroic);
    check.equal(G.player.cls,CH.cls);
    check.deepEqual(G.party.map(u=>u.name),q.B.map(m=>m.self?CH.name:m.n));
    if(G.raid){
      // 跳过跑图，使用正常拉怪输入和战斗循环，确认组好的队伍可以开首领。
      const boss=G.bossU[0],p=G.player;
      p.x=p.px=boss.x;p.y=p.py=boss.y;
      check.equal(raidPullTarget(G)?.id,boss.id);
      p.target=G.input.ntPullId=boss.id;G.input.pull=1;
      tickG(G);
      check.ok(boss.combat);
    }else tickG(G);
    G=null;
  }
  for(const [i,[c]] of templates.entries()){
    loadGame();pickChar(i+1);socWorld();
    check.notEqual(CH,c);
    check.equal(CH.id,c.id);
    check.equal(rewards(CH),before[i]);check.equal(common(c),c.khLowHunterTrial?1:0);check.equal(common(CH),1);
    start('ruins');
    start('youdu');
    start('youdu',true);
    check.equal(rewards(CH),before[i]);
    for(const b of raidBosses('youdu'))raidMark(CH,b,false);
    start('youdu',false,/本周打完/);
    check.equal(MEET.locked('youdu',true),'');
    const eq=CH.eq;
    CH.eq={};
    start('night',true,/装等/);
    CH.eq=eq;
    CH.lv=39;
    check.match(MEET.locked('ruins'),/遗迹/);
    start('youdu',true,/40 级开放/);
    CH.lv=40;
    check.ok(saveGame());loadGame();
    check.equal(rewards(CH),before[i]);check.equal(common(CH),1);
    check.match(MEET.locked('youdu'),/本周打完/);
    check.equal(MEET.locked('youdu',true),'');
  }
  // 同存档有多个领取标记，普通满级角色仍须交任务。
  pickChar(0);socWorld();
  check.equal(CH.id,host.id);
  start('ruins',false,/遗迹/);
  start('youdu',true,/遗迹/);
  CH.khRogueTrial=1;
  check.match(MEET.locked('ruins'),/遗迹/);
  delete CH.khRogueTrial;
  CH.qd.q11=1;CH.lv=7;
  start('ruins',false,/级开放/);
  CH.lv=8;
  check.equal(MEET.locked('ruins'),'');
  CH.lv=40;
  start('youdu',true);
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(js);
const disk=new Map([['kh_party05_tut_raid','1'],['kh_party05_tut_dg','1']]);
let seed=441;
const math=Object.create(Math);
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={check,Math:math,Date:class extends Date{static now(){return Date.parse('2026-12-18T12:00:00+07:00')}},
  window:{addEventListener(){}},performance:{now:()=>0},setInterval(){},
  document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}}},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}};
new Script(js.replace('return {open,apply,replace,chatSlots};',()=>meetOpen('roster,fill,locked,run'))
  .replace('/* party05-end */',()=>'('+trial.toString()+')();'),{filename:file}).runInNewContext(env,{timeout:30000});
console.log('通过 · 战士、猎人、骑士、刺客重载与集合石手动出发，五人本、普通和英雄团本，任务奖励、同档普通角色、等级、装等和周进度。');
