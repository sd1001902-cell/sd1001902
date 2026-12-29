'use strict';
// node preview/tiangui/focus-test.cjs。构造同一个鲲化波次跨过九凤化茧与重生的时序。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),check=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const game=require('../../build.cjs').reference().match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(game,'未找到 05 入口');
const modules=['habitat','terrain','geometry','encounters','movement','focus'].map(name=>read(name+'.js')).join('\n');
const el=()=>({style:{setProperty(){}},classList:{toggle(){},add(){},remove(){},contains(){return false}},dataset:{},
  insertBefore(){},appendChild(){},replaceChildren(){},remove(){},querySelector(){return null},querySelectorAll(){return []},
  insertAdjacentHTML(){},getContext(){return null},addEventListener(){}});
const disk=new Map();
const env={check,console,Math:Object.create(Math),performance:{now:()=>0},setTimeout(){},clearTimeout(){},setInterval(){},requestAnimationFrame(){},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)},
  Image:class{set src(v){this.naturalWidth=this.naturalHeight=64;this.complete=true;this.onload?.()}},
  document:{hidden:true,head:el(),createElement:el,querySelector:el,querySelectorAll(){return []}},window:{addEventListener(){}}};
const init='Date.now=()=>Date.UTC(2026,11,29,8);let seed=371;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);\n';
const src=init+game.replace('/* party05-end */',()=>modules+'\n('+exercise.toString()+')();');
new vm.Script('((Math,Number)=>{'+src+'\n})(Math,Number)',{filename:'tiangui-focus.js'}).runInNewContext(env,{timeout:30000});

function exercise(){
  const week=Array.from({length:8},(_,i)=>Date.now()+i*6048e5).find(t=>ksAffixes(20,t).includes('kunhua'));
  check.ok(week);Date.now=()=>week;
  loadGame();
  const ch=newChar('star','zhong','hunter','试行');
  ch.lv=LV_CAP;ch.qd.q11=1;lvLearn(ch);addChar(ch);
  SND_ON=false;LW=CSSW=640;LH=CSSH=400;
  sceneFiveMap=buildCity=paintLook=()=>{};
  CH.keystone={dg:'tiangui',lv:20,wk:weekKey(Date.now())};
  check.ok(ksStart());khSetMode(2);
  const g=G,q=g.tw,k=g.ks,p=g.player;
  check.equal(k.limit,720);check.ok(k.has.kunhua);
  const boss=q.packs[q.bossGroups[15]][0];
  q.beaten[q.bossGroups[7]]=q.beaten[q.bossGroups[12]]=true;
  for(const u of g.party){u.x=u.px=boss.x;u.y=u.py=boss.y}
  engage(g,boss,p);check.ok(g.pull&&g.boss===boss);
  // 20 层双圈实战落点取整。躲落焰时踩入旧火，原有的最近离火点仍落在两圈交叠处。
  const mage=g.party.find(u=>u.cls==='mage');
  boss.x=-129;boss.y=342;mage.x=-27;mage.y=9;
  g.m6.fire.push({x:-32,y:-11,r:76,t:3.3});
  const before=m6FireOut(g,mage),zones=[[-105,94],[-82,70]].map(([x,y],i)=>
    addZone(g,{kind:'circle',x,y,r:62,t:.83+i*.12,s:boss.id,n:'落焰'}));
  const exit=m6FireOut(g,mage);
  check.ok(zones.every(z=>inZone(z,before.x,before.y,0)),'未覆盖旧火与落焰冲突');
  check.ok(exit&&!m6InFire(g.m6,exit.x,exit.y,mage.r)&&
    zones.every(z=>!inZone(z,exit.x,exit.y,16)),'离开旧火不应折回落焰');
  check.equal(g.m6.fire.length,1);check.equal(g.zones.length,2);
  g.zones.length=g.m6.fire.length=0;
  boss.x=boss.px;boss.y=boss.py;mage.x=mage.px;mage.y=mage.py;
  ksKun(g,30,boss);
  const fish=g.units.filter(e=>e.alive&&e.ksKun);
  check.equal(fish.length,2);
  const foes=[...fish,boss],dps=g.party.find(u=>u!==p&&roleOf(u)==='dps');
  check.ok(dps);
  for(const u of [p,dps]){
    u.ksKunW=k.kunW;u.ksKunAt=g.t;
    check.ok(fish.includes(ksTarget(g,u,boss,foes)),'常态应追击小鲲');
  }
  kill(g,boss,p);check.equal(boss.m6egg.t,15);
  for(const u of [p,dps]){
    check.equal(ksTarget(g,u,fish[0],foes)?.id,boss.id,'化茧后应从小鲲转回九凤');
    botAI(g,u,TICK);check.equal(u.target,boss.id);
  }
  g.input.target=fish[1].id;inputPick(g,p,g.input,true);botAI(g,p,TICK);
  check.equal(p.pick,fish[1].id);check.equal(p.target,fish[1].id,'玩家手动点选应优先');
  botAI(g,dps,TICK);check.equal(dps.target,boss.id,'单人切目标不应影响队友');
  // 火茧未破，十秒回流仍按原规则给九凤回血；错过十五秒窗口仍会重生。
  const hp=boss.hp;
  g.t+=10;m6Egg(g,10);ksKun(g,10,boss);
  check.ok(fish.every(e=>!e.alive)&&k.kunBack===2&&boss.hp>hp);
  g.t+=5;m6Egg(g,5);check.ok(!boss.m6egg&&boss.m6re===1);
  g.t+=15;ksKun(g,20,boss);
  const next=g.units.filter(e=>e.alive&&e.ksKun);
  check.equal(next.length,2);
  dps.ksKunW=k.kunW;dps.ksKunAt=g.t;
  check.ok(next.includes(ksTarget(g,dps,boss,[boss,...next])),'重生后应恢复处理小鲲');
  kill(g,boss,p);check.ok(boss.m6egg);
  check.equal(ksTarget(g,dps,next[0],[boss,...next])?.id,boss.id,'第二次化茧仍应集火');
  kill(g,boss,p);check.ok(!boss.alive&&next.every(e=>!e.alive),'破茧后仍有召唤残留');
  console.log('旧火与双圈避让、九凤化茧集火、玩家点选、队友独立选敌、重生后转回小鲲通过');
}
