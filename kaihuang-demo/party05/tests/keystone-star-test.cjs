'use strict';
// node tests/keystone-star-test.cjs [index.html]。仅临时角色，直接使用编译出的战斗引擎。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');
process.env.TZ='Asia/Ho_Chi_Minh';

function exercise(){
  loadGame();
  const make=(name,cls='mage')=>{
    const ch=newChar('star','zhong',cls,name);
    ch.lv=LV_CAP; ch.qd.q11=1; ch.eq={weapon:KH_LEGEND[cls]};
    for(const part of KH_WEAVE_PARTS.filter(Boolean)) ch.eq[part]='set'+KH_TIERS.at(-1)+'_'+cls+'_'+part;
    return ch;
  };
  CH=make('镇石试跑');SAVE.chars=[CH];SAVE.cur=0;
  const ps=charStats(CH);


  const monday=Date.parse('2026-12-28T00:00:00+07:00');
  check.deepEqual(ksAffixes(5,monday-1),['xingtian','jiuying']);
  check.deepEqual(ksAffixes(5,monday),['bifang','jiuying']);
  for(const id of KS_DG){
    // 普通五人本和秘境共用长图，只有带镇石的才有层数和词缀。
    const plain=newDungeon(ps,id,991,{}),stone=newDungeon(ps,id,991,{ks:{lv:2}});
    check.ok(plain.tw&&!plain.ks);check.ok(stone.tw&&stone.ks.lv===2);
  }
  const tick=g=>{tickG(g);g.ev.length=0};
  // 仅在机制单测设置检查点，整条路线在后面用真实开局逐帧跑完。
  function fresh(zone,mode=2,cls='hunter',ti=2,a=5){
    const g=G=newDungeon(ps,'ruins',45119,{auto:mode===2,ks:{lv:2,aff:[],trail:[a,zone===10?10:9]}});
    const q=g.tw;q.next=groups.findIndex(r=>rooms[r[0]].zone===zone);
    check.ok(q.next>=0);q.beaten=groups.map((r,i)=>i<q.next);
    g.ks.sup=groups.slice(0,q.next).filter(s=>!s.extra).reduce((sum,p)=>sum+p[3],0);
    setupStage(g,0);g.ev.length=0;return g;
  }
 const enemy=(g,k)=>g.units.filter(e=>e.alive&&e.mob===k);
 function boundaries(){
  for(const a of [3,4,5]){
   let g=fresh(11,2,'hunter',2,a);
   check.equal(enemy(g,'zealot').length,a===4?2:3);
   check.equal(enemy(g,'shard').length,4);
   for(const e of enemy(g,'zealot'))check.equal(e.abil.some(at=>at.a.k==='frenzy'),a!==5);
   for(const e of enemy(g,'shard'))check.equal(!!e.def.burst,a!==3);
  }
  let g=fresh(10,0);
  const patrol=g.units.filter(e=>e.twPatrol);
  check.equal(patrol.length,4);
  const p0=patrol.map(e=>e.y);
  for(let i=0;i<75;i++)tick(g);
  check(patrol.every((e,i)=>Math.abs(e.y-p0[i])>100&&Math.abs(e.x)<65));
  g=fresh(9,0);
  const boar=enemy(g,'cboar')[0],w=g.tw.wall;
  twRamCrash(g,boar,{ang:0,ab:boar.twRam.a});
  check(!w.open,'水平冲刺不应撞开北墙');
  // 仅故障注入用例使用 kill，确认提前击杀并封时不会卡关。
  for(const e of g.units)if(e.team===1&&e.alive)kill(g,e,g.player);
  for(let i=0;i<170;i++)tick(g);
  check(!w.open&&g.ks.sup===4500,'引信计时结束前不能开门');
  for(let i=0;i<18;i++)tick(g);
  check(w.open&&w.by==='blast'&&g.ks.sup===6000);
  g=fresh(12);
  check.equal(g.ks.sup,7400);
  check.deepEqual(g.units.filter(e=>e.team===1).map(e=>e.mob),['tusk']);
  check.equal(g.boss.mob,'tusk');
  check(!twCanSkip(g)&&twRoomGoal(g,8)<0,'诸怀未死不能上长阶');
  g=fresh(15);check(g.pads.length===4&&g.boss.mob==='golem');
  for(let i=0;i<30*28&&!g.pads.some(p=>p.on);i++)tick(g);
  check(g.pads.some(p=>p.on));
  const before=g.ks.deaths;
  for(const u of g.party)if(u.alive)kill(g,u,null);
  check(g.state==='wipe'&&g.ks.deaths===before+5&&g.ks.sup===10000);
  const elapsed=ksTime(g),oldBoss=g.boss;retryStage(g);
  check(g.state==='play'&&g.party.every(p=>p.alive&&p.hp===p.hpMax));
  check(g.boss!==oldBoss&&g.boss.mob==='golem'&&g.boss.hp===g.boss.hpMax);
  check.equal(g.pads.length,4);check(g.pads.every(p=>!p.on&&!p.p&&!p.by));
  check(!g.beam&&!g.zones.length&&!g.proj.length&&ksTime(g)===elapsed);
  console.log('通过：三种暗河效果、四怪巡逻、侧向冲锋、提前击杀后的爆破、终战团灭重新集结');
 }

  boundaries();
  const g=fresh(9,0),ram=enemy(g,'cboar')[0],w=g.tw.wall;
  twRamCrash(g,ram,{ang:-PI/2,ab:ram.twRam.a});
  check(w.open&&w.by==='charge','冲撞应能提前破墙');
  twRamCrash(g,ram,{ang:-PI/2,ab:ram.twRam.a});
  check.equal(g.ev.filter(e=>e.k==='twBreach').length,1);
}
const file=process.argv[2]||'index.html';
const js=require('./linear-trail.cjs')(file).match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到 05 程序');
const disk=new Map(), localStorage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)};
const math=Object.create(Math);
let seed=611;
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={check:assert,console,Math:math,localStorage,performance:{now:()=>0},
  window:{addEventListener(){}},setInterval(){},document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
new Script(js.replace('/* party05-end */',()=>'('+exercise.toString()+')();'),{filename:file}).runInNewContext(env,{timeout:300000});

const routeCases=[3,4,5].flatMap(a=>[9,10].map(b=>({id:'ruins',a,b,lv:8,wk:2})));
const runs=require('node:child_process').execFileSync(process.execPath,[require.resolve('./ks-trail-runs.cjs'),JSON.stringify(routeCases)],{env:{...process.env,QA_HTML:file,QA_LINEAR:'1'},encoding:'utf8'}).trim().split('\n').map(s=>JSON.parse(s));
assert.equal(runs.length,6);
for(const r of runs){
  assert.equal(r.status,'win');assert.equal(r.sup,10000);
  assert.equal(r.events.twBreach||0,r.b===9?1:0);
  assert.ok(r.events.soaked&&r.events.padOk&&r.events.beam);
  assert.deepEqual(r.clears,[[1,'badger',0],[3,'tusk',0],[4,'golem',1]]);
  console.log('星陨遗迹',r.a,r.b,r.time,'秒',r.deaths,'次倒地');
}
