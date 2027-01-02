'use strict';
// node tests/earned-orange-test.cjs index.html    或用 --source 直接读工作树，不生成入口。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
function expand(f){return read('src/'+f).replace(/^\/\* @include ([a-z0-9._/-]+) \*\/$/gm,(_,sub)=>expand(sub))}
const raw=process.argv[2]==='--source'?expand('game.js'):fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const src=read('tests/heroic-gear-sim.cjs');
const suit=src.slice(src.indexOf('  function outfit('),src.indexOf('  function fight('));
function check(){
  loadGame();
  const player=outfit('T3','hunter',0);
  addChar(player);socWorld();
  const member={n:'橙装试炼',c:'hunter',r:'human',f:'seal'};
  const starter=khGuildStarter(member,40);
  const heroic=ch=>Object.fromEntries(Object.entries(ch.eq).map(([slot,id])=>[slot,khHeroItemId(id)]));
  const high=heroic(player);
  assert(khGuildIl(high)>59&&khGuildIl(starter)<48);
  function verify(kit,core,common,level=40){
    const p=khCrewProgress(kit,level);
    assert.deepEqual([p.core,p.common],[core,common]);
    for(const eq of [starter,high])assert.deepEqual(khCrewProgress({...kit,eq},level),p);
  }
  // 手气固定，只查条件：第 15 个首领到手，碎片管够，每次推进都隔三周。
  khCrewLuck=()=>({first:15,shard:9});
  let kit={eq:high,log:[],seen:[]},at=Date.now();
  verify(kit,0,0);
  assert(!khBotOrange('hunter',40,high,0));
  const granted=khNextKit(member,{eq:starter,log:[]},high,{by:'gift',id:high.weapon,old:starter.weapon});
  verify(granted,0,0);
  assert.equal(granted.path,undefined);
  // 保留已记录的资格，临时降级不穿橙。一次换装不能更改原有的实绩。
  const old={eq:starter,path:{core:2,common:1},log:[]};
  const upgrade=khNextKit(member,old,high,{by:'gift',id:high.weapon,old:starter.weapon});
  assert.deepEqual(upgrade.path,old.path);verify(upgrade,2,1);verify(upgrade,0,0,39);
  verify({eq:high,path:{heroic:0xffffff,best:15,runs:4}},0,0);
  const timed=layer=>{kit=khCrewAdvance(member,kit,{layer,timed:true,t:at+=21*864e5})};
  const boss=(id,heroic=false)=>{kit=khCrewAdvance(member,kit,{boss:id,heroic,ti:0,role:'dps',t:at+=21*864e5})};
  for(let j=0;j<4;j++)timed(2);
  verify(kit,0,0);
  boss(socBosses('tiangui').at(-1));
  assert.equal(kit.path.runs,5);
  verify(kit,1,0);
  const first=socBosses('youdu'),second=socBosses('tianqing'),third=socBosses('night');
  for(const id of second.slice(0,7))boss(id);
  verify(kit,1,0);boss(second[7]);verify(kit,2,0);
  for(const id of first.slice(0,3))boss(id,true);
  boss(first[2],true);verify(kit,2,0);
  boss(first[3],true);verify(kit,3,0);
  for(const id of third.slice(0,7))boss(id);
  verify(kit,3,0);boss(third[7]);verify(kit,3,1);
  timed(12);verify(kit,3,2);
  for(const id of first.slice(4))boss(id,true);
  verify(kit,3,2);
  assert.equal(khCrewProgress(kit).hero,8);
  verify({...kit,path:{...kit.path,best:0,common:1}},3,1);      // 只认记下的阶位，看名单不补升
  timed(15);verify(kit,3,3);
  // 六职业十八主修，分别验证无橙、单核心和双满阶，以及从双橙换回无橙的重绑。
  const g=newDungeon(charStats(player),'night',45119,{heroic:true,from:0,done:[]});
  let bindings=0;
  for(const cls of CLS_ALL)for(let ti=0;ti<TREE[cls].length;ti++){
    const who={...member,c:cls},eq=heroic(outfit('T3',cls,ti));
    const u=mkHero(g,{...botSheet(cls,40,'seal',who.n),race:'human'},g.player.x,g.player.y,false);
    for(const [core,common] of [[0,0],[1,0],[3,3],[0,0]]){
      const setup={eq:{...eq},path:{core,common},log:[]};
      khPartyBind(u,setup,ti,40,'earned',who);
      const faced=outfit('T3',cls,ti);
      khPartyEquip(faced,ti,setup,40);
      const ps=charStats(faced),worn=Object.values(u.gear.eq).map(id=>ITEM[id]).filter(it=>it.khOrange);
      assert.equal(worn.length,Number(!!core)+Number(!!common));
      assert.deepEqual(u.gear.eq,faced.eq);
      assert.equal(khSetCount(faced,3),6);
      assert.deepEqual(setup.eq,eq);
      assert.equal(u.flags.khOrT||0,core);assert.equal(u.flags.khOrComT||0,common);
      if(core)assert(worn.some(it=>it.id===khOrangeId(cls,ti)));
      if(common)assert(worn.some(it=>it.id===khOrangeComId(cls)));
      for(const k of ['pow','hpMax','armor','crit'])assert.equal(u[k],ps[k]);
      assert.equal(khGuildIl(u.gear.eq),u.il);
      bindings++;
    }
  }
  assert.equal(bindings,80);
  console.log('通过 · 换装不赠橙、不升阶；旧进度、五人、秘境、三团及 80 组核心与通用橙装实穿对照');
}
const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
let seed=455;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={assert,console,Math:math,Date:class extends Date{static now(){return Date.parse('2026-12-18T12:00:00+07:00')}},
  window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
vm.runInNewContext(raw.replace('/* party05-end */',()=>suit+';globalThis.run='+check+';'),env);
env.run();
