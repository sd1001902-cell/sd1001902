'use strict';
// node tests/sky-relay-test.cjs [index.html]
// 默认在内存中展开源码。使用真实开怪、技能、分摊和伤害结算，快进到机制边界。
// 大额护盾仅用来隔离死亡，便于连续观察多个追击与强制团灭分支。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const expand=f=>read('src/'+f).replace(/^\/\* @include ([a-z0-9._/-]+) \*\/$/gm,(_,sub)=>expand(sub));
const html=process.argv.slice(2).find(x=>!x.startsWith('--'));
const raw=html?fs.readFileSync(html,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1]:expand('game.js');
const gear=read('tests/heroic-gear-sim.cjs');
const helpers=gear.slice(gear.indexOf('  function outfit('),gear.indexOf('  function fight('))+read('tests/boss-sim.js').split('loadGame();')[0];
function verify(){
  const scene=(id,heroic=true,dg='tianqing')=>{
    disk.clear();reseed(455);G=null;loadGame();
    team(dg,{gear:'T2',crewGear:'T2',cls:'hunter',ti:0,heroic,skill:.82});
    const g=startRaid(dg,id,45119,{heroic,master:11}),b=toBoss(g,id);
    pull(g,b);for(let k=0;k<60&&!b.combat;k++)tickG(g);
    assert.equal(g.bp.id,id);
    for(let i=0;i<30;i++)tickG(g);
    for(const u of g.party){u.hp=u.hpMax;u.shield=u.hpMax*30}
    const s=g.bp,a=s.landPlan,t=g.tank,o=g.tanks.find(u=>u!==t);
    b.target=t.id;g.ev.length=0;
    return {g,b,s,a,t,o,stats:a.stats}
  };
  const hurt=(g,b,u,k,n)=>raidHit(g,b,u,k/(b.khRaidTune?.[2]||1),n);
  const hits=(g,n)=>g.ev.filter(e=>e.k==='dmg'&&e.n===n);
  const at=(u,p,d=0)=>{u.x=p.x+d;u.y=p.y};
  function arm(c){
    const {g,b,s,a,t}=c;
    s.cd=22;s.linkCd=22;
    if(s.clocks)s.clocks.tq_chao=16;
    if(s.all)for(const p of s.all)p.target=t.id;
    g.t+=15;g.khDuty.bolt=null;b.stun=0;
    const step=when=>{g.t=when;return tqRelayTick(g,b,s,a,.18,hurt)};
    s.fog={};step(g.t);assert(!a.sky.job);delete s.fog;
    assert.deepEqual(a.sky.queue,[0,1,2]);
    step(g.t+1);assert(a.sky.job,s.id);
    assert.deepEqual(a.sky.queue,[1,2]);
    return {step,q:a.sky.job}
  }
  assert.deepEqual(Object.keys(TQ_RELAY).sort(),raidBosses('tianqing').slice().sort());
  for(const id of raidBosses('tianqing')){
    const normal=scene(id,false);assert(!normal.a.sky);
    const c=scene(id),{g,b,s,a,t,o,stats}=c;
    const {q,step}=arm(c);
    assert.equal(q.tank,t);assert.equal(q.off,o);
    if(q.mode==='swap')q.boss.target=o.id;
    if(q.mode==='pair')at(o,t,119);
    if(q.mode==='apart')at(o,t,145);
    step(q.strike-.4);assert.equal(tqRelayHeal(g,s,t,100),100*q.rate);
    assert.equal(tqRelayHeal(g,s,o,100),100);
    step(q.strike);assert.equal(hits(g,KH_LAND_BEATS[id][2])[0].t,t.id);
    step(q.check);assert.equal(stats.covered,1,id);assert(!a.sky.job);assert.equal(stats.crush,1);
    assert.equal(tqRelayHeal(g,s,t,100),100);
    step(q.check+5);assert(!a.sky.job);
    step(a.sky.notBefore+.1);assert(a.sky.job);
    assert.equal(stats.relay,2);assert.equal(a.sky.queue.length,1)
  }
  {
    const c=scene('tq_xiqu'),{g,b,s,a,t,o,stats}=c;
    const {q,step}=arm(c);
    step(q.check);assert.equal(stats.breach,1);assert(q.broken);
    step(q.next);assert.equal(hits(g,q.name+'追击').length,1);
    at(o,b,65);o.cds[TANK_TAUNT[o.cls]]=0;rmBuff(b,'taunt');
    Object.assign(o,{gcd:0,cast:null,dash:null,kb:null,stun:0});tqRelayAI(g,b,s,o);
    assert.equal(b.target,o.id);
    step(g.t+.1);assert.equal(stats.saved,1);assert(!a.sky.job)
  }
  {
    const c=scene('tq_ge'),{g,b,s,a,t,o,stats}=c;
    const {q,step}=arm(c);
    at(o,t,120);step(q.check);assert(q.broken);kill(g,o,b);
    const allies=liveP(g).filter(v=>!isTank(g,v));
    allies.forEach((v,i)=>at(v,t,i<2?70:134));
    step(g.t+.1);assert(a.sky.job);
    at(allies[2],t,76);step(g.t+.1);step(g.t+.6);assert(!stats.backups);
    at(allies[2],t,85);step(g.t+.1);assert.equal(q.cover.since,undefined);
    at(allies[2],t,76);step(g.t+.1);step(g.t+1.01);assert(a.sky.job);
    step(g.t+1.06);assert(a.sky.job);step(g.t+1.06);assert.equal(stats.backups,1);
    assert.equal(hits(g,q.name+'替挡').length,9);assert(!a.sky.job);
    kill(g,t,b);step(g.t+.1);assert(a.loose);
    step(a.loose.next);assert.equal(hits(g,'失控横扫').length,8)
  }
  {
    const c=scene('tq_zhurong'),{g,b,s,a,t,o,stats}=c;
    const {q,step}=arm(c);
    t.hp=t.hpMax*.32;step(q.check);assert(q.broken);
    t.hp=t.hpMax*.69;step(g.t+.1);assert(a.sky.job);
    t.hp=t.hpMax*.70;step(g.t+.1);assert.equal(stats.saved,1)
  }
  {
    const c=scene('tq_gonggong'),{g,b,s,a,t,o,stats}=c;
    const {q,step}=arm(c);
    at(o,t,166);step(q.check);
    for(let i=0;i<3;i++)step(q.next);
    step(q.until);assert.equal(stats.unresolved,1);assert.equal(s.strikes,1);
    assert.equal(hits(g,'倒卷天河追击').length,3)
  }
  console.log('通过 · 天倾墟八王英雄独立排队、锁坦与减疗、嘲讽、合接与分站、残血补救、三人替挡、失控及普通隔离')
}
const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
let seed=455;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={ARG:'',disk,console,Math:math,assert:require('node:assert/strict'),reseed:s=>{seed=s>>>0},
  window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now(){return 0}},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
const body=raw.replace('return {open,apply,replace,chatSlots};',()=>require('./meet-fill.cjs')('roster,fill'))
 .replace('/* party05-end */',()=>'(function(){'+helpers+';globalThis.run='+verify+';})();');
vm.runInNewContext(body,env);env.run();
