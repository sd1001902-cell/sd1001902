'use strict';
// node tests/youdu-relay-test.cjs [index.html]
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
  const scene=(id,heroic=true,dg='youdu')=>{
    disk.clear();reseed(455);G=null;loadGame();
    team(dg,{gear:'T1',crewGear:'T1',cls:'hunter',ti:0,heroic,skill:.82});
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
  function arm(c,phase=1){
    const {g,b,s,a,t}=c;
    const q={tank:t,phase,at:g.t+3.8,strike:g.t+4.7};
    if(a.cadence)a.cadence.job=q;
    ydRelayArm(g,b,s,a,q);
    return q
  }
  function resolve(c,q){
    const {g,b,s,a}=c;
    g.t=q.strike-.55;ydRelayTick(g,b,s,a,q,hurt);
    q.struck=true;
    for(const d of [.85,1.75,2.75]){
      g.t=q.strike+d;ydRelayTick(g,b,s,a,q,hurt)
    }
    assert(q.relay.done);
    a.cadence.job=null
  }
  function fallout(c){
    const {g,b,s,a}=c;
    for(let i=0;i<3&&a.rupture;i++){
      g.t=a.rupture.next;ydRelayFallout(g,b,s,a,hurt)
    }
    for(let i=0;i<3&&a.rupture;i++){
      g.t=a.rupture.at;ydRelayFallout(g,b,s,a,hurt)
    }
    assert(!a.rupture)
  }
  for(const [id,h,dg] of [['t_tuo',false,'youdu'],['tq_xiqu',true,'tianqing']]){
    const c=scene(id,h,dg);
    assert(!c.a.cadence&&!arm(c).relay&&!c.g.r3.swap);
    assert.equal(c.s.plan.heal(c.g,c.b,c.s,c.o,c.t,100),100)
  }
  {
    const c=scene('t_fei');assert(!arm(c,0).relay&&!arm(c,1).relay);assert(arm(c,2).relay);
    assert(!arm(scene('t_taotie'),2).relay)
  }
  for(const timing of ['及时','补嘲','未接']){
    const c=scene('t_tuo'),{g,b,s,a,t,o,stats}=c;
    const sk=TANK_TAUNT[o.cls];
    Object.assign(o,{stun:0,kb:null,dash:null,gcd:0,cast:null});
    at(o,b,65);o.cds[sk]=0;rmBuff(b,'taunt');
    const q=arm(c),r=q.relay;
    assert.equal(g.r3.swap,r.request);assert.equal(r.other,o);
    assert.equal(r.request.relay,r.name);assert(g.ev.some(e=>e.k==='swapNeed'&&e.relay===r.name));
    g.t=r.request.at-.1;ydRelayAI(g,o);assert.equal(b.target,t.id);
    g.t=r.request.at;
    assert.equal(s.plan.heal(g,b,s,o,t,100),50);
    assert.equal(s.plan.heal(g,b,s,o,o,100),100);
    if(timing==='及时')ydRelayAI(g,o);
    else {o.cds[sk]=9;ydRelayAI(g,o);assert.equal(b.target,t.id)}
    resolve(c,q);
    assert.equal(hits(g,r.name+'破甲')[0].t,t.id);
    assert.equal(hits(g,r.name+'裂伤')[0].t,t.id);
    assert.equal(s.plan.heal(g,b,s,o,t,100),100);
    if(timing==='及时'){
      assert.equal(stats.covered,1);assert.equal(hits(g,r.name+'接手')[0].t,o.id);
      assert(!a.rupture&&!g.r3.swap);continue
    }
    assert.equal(stats.breach,1);assert(a.rupture);
    if(timing==='补嘲'){
      g.t=a.rupture.next;ydRelayFallout(g,b,s,a,hurt);
      assert.equal(hits(g,r.name+'追创').length,1);
      o.cds[sk]=0;ydRelayAI(g,o);assert.equal(b.target,o.id);
      ydRelayFallout(g,b,s,a,hurt);
      assert.equal(stats.saved,1);assert(!hits(g,r.name+'冲击').length)
    }else{
      fallout(c);assert.equal(stats.unresolved,1);
      assert.equal(hits(g,r.name+'追创').length,3);
      assert.equal(hits(g,r.name+'冲击').length,3*g.party.length);
      assert.equal(stats.drumBreaches,1);assert.deepEqual(bpStrikes(g),{n:1,cap:2});assert.equal(g.state,'play');assert(!g.bpWhy);
      resolve(c,arm(c));fallout(c);
      assert.equal(stats.drumBreaches,2);assert.match(g.bpWhy,/三震无人护鼓/);assert.equal(g.state,'wipe')
    }
    assert(!a.rupture&&!g.r3.swap)
  }
  {
    const c=scene('t_tuo'),{g,b,s,a,t,o,stats}=c;
    kill(g,o,b);resolve(c,arm(c));assert(a.rupture);
    const allies=liveP(g).filter(v=>!isTank(g,v)).sort((u,v)=>+g.heals.includes(v)-g.heals.includes(u));
    allies.forEach((v,i)=>at(v,t,i>=2&&i<=5?45:119));
    ydRelayFallout(g,b,s,a,hurt);assert(a.rupture&&a.rupture.hold==null);
    allies.forEach((v,i)=>at(v,t,i<3?45:119));
    ydRelayFallout(g,b,s,a,hurt);assert(a.rupture);
    at(allies[3],t,65);ydRelayFallout(g,b,s,a,hurt);
    assert(a.rupture);assert(!hits(g,'护鼓替挡').length);
    g.t+=1.22;ydRelayFallout(g,b,s,a,hurt);
    assert.equal(hits(g,'护鼓替挡').length,4);
    assert(!a.rupture&&stats.saved===1&&stats.backups===1)
  }
  {
    const c=scene('t_hundun'),{g,b,s,a,t,o,stats}=c;
    kill(g,o,b);resolve(c,arm(c));assert(a.rupture);
    const allies=liveP(g).filter(v=>!isTank(g,v));
    allies.forEach((u,i)=>at(u,t,i<2?42:99));
    ydRelayFallout(g,b,s,a,hurt);assert(a.rupture);
    at(allies[2],t,42);ydRelayFallout(g,b,s,a,hurt);
    assert.equal(stats.backups,1);assert(!a.rupture);
  }
  {
    const c=scene('t_taotie'),{g,b,s,a,t,o}=c;
    kill(g,o,b);t.swal=4;t.belly=true;
    ydUnguarded(g,b,s,a,hurt);assert(!a.loose);
    t.swal=0;t.belly=false;kill(g,t,b);
    ydUnguarded(g,b,s,a,hurt);assert(a.loose);
    g.t+=4;ydUnguarded(g,b,s,a,hurt);assert.equal(hits(g,'失控横扫').length,0);
    g.t=a.loose.next;ydUnguarded(g,b,s,a,hurt);assert.equal(hits(g,'失控横扫').length,8);
    g.t=a.loose.next;ydUnguarded(g,b,s,a,hurt);assert.equal(hits(g,'失控横扫').length,16);
    t.alive=true;t.hp=t.hpMax;ydUnguarded(g,b,s,a,hurt);assert(!a.loose)
  }
  {
    const {g,b,s,t,o}=scene('t_taowu');
    addBuff(t,'gnaw',24,{n:3});ydLockPass(g,b,s);
    assert(s.pass);const f=(u)=>Math.round(s.plan.heal(g,b,s,o,u,100));
    for(const n of [100,100,80,60,40,20,20]){
      b.stun=0;g.t=s.pass.at;ydLockPass(g,b,s);
      assert.equal(f(t),n);assert.equal(f(o),100)
    }
    b.target=o.id;assert.equal(f(t),100);
    ydLockPass(g,b,s);assert(!s.pass)
  }
  {
    const c=scene('t_hundun'),{g,b,s,t,o,stats}=c;
    assert(!s.open.eye);
    const q=arm(c);assert(q.relay.blind&&!g.r3.swap);
    at(t,b,140);at(o,b,47);pickTarget(g,b);
    resolve(c,q);assert.equal(stats.covered,1)
  }
  {
    const c=scene('t_taowu'),{g,b,s,a,t,stats}=c,q=arm(c);
    assert(!q.relay.swap&&!g.r3.swap);
    t.hp=.39*t.hpMax;resolve(c,q);assert(a.rupture);
    t.hp=.69*t.hpMax;ydRelayFallout(g,b,s,a,hurt);assert(a.rupture);
    t.hp=.70*t.hpMax;ydRelayFallout(g,b,s,a,hurt);assert(!a.rupture&&stats.saved===1)
  }
  {
    const c=scene('t_lei'),{g,b,s,a,t,o,stats}=c;
    at(o,t,115);resolve(c,arm(c));
    assert.equal(hits(g,'交剪合接').length,2);
    at(o,t,116);resolve(c,arm(c));assert(a.rupture);
    kill(g,o,b);
    const allies=liveP(g).filter(u=>!isTank(g,u));
    allies.forEach((v,i)=>at(v,t,i<2?55:121));
    ydRelayFallout(g,b,s,a,hurt);assert(a.rupture);
    at(allies[2],t,65);ydRelayFallout(g,b,s,a,hurt);
    assert.equal(hits(g,'交剪替挡').length,3);
    assert(!a.rupture&&!s.wingFault&&stats.saved===1&&stats.backups===1)
  }
  {
    const c=scene('t_lei'),{g,b,s,t,o}=c;
    const w=ydWindBegin(g,b,s,1);
    for(const u of g.party)at(u,w.seats[g.player.id]);
    g.t=w.at;ydWindTick(g,b,s);g.t=w.end;ydWindTick(g,b,s);
    assert.equal(s.wingFault,1);
    ydWingFault(g,b,s,'同轮不重复');assert.equal(s.wingFault,1);
    at(o,t,185);resolve(c,arm(c));fallout(c);
    assert.equal(s.wingFault,2);assert.match(g.bpWhy,/羽阵两次失守/);
    assert.equal(liveP(g).length,0)
  }
  for(const heroic of [false,true]){
    const {g,b,s}=scene('t_taowu',heroic);
    const spread=n=>{
      g.t+=6;g.r3.spread={s:b.id,t:1};
      ydLockSpread(g,b,s);
      for(const u of liveP(g).filter(u=>!isTank(g,u)).slice(0,n))u.x+=85;
      g.r3.spread.t=TICK;s.plan.tick(g,b,s,TICK);g.r3.spread=null
    };
    spread(3);
    if(!heroic){spread(0);assert(!s.sealed&&!g.bpWhy);continue}
    assert.equal(s.sealed,1);spread(4);assert.equal(s.sealed,0);
    spread(3);assert(!g.bpWhy);spread(3);
    assert.match(g.bpWhy,/凶顽连续两轮/);assert.equal(liveP(g).length,0)
  }
  {
    const {g,b,s}=scene('t_yong',false);
    ydWaterWave(g,b,s);g.t+=22;ydSpringCheck(g,b,s);
    assert(!s.arid&&!s.drought&&!s.wave.fresh)
  }
  {
    const {g,b,s,t}=scene('t_yong');
    const p=g.player;
    function dose(u,v){
      at(u,v);u.stun=0;
      const c=s.carry[u.id]={until:g.t+10};
      ydWaterCarry(g,b,s,u,c);assert(!s.carry[u.id])
    }
    for(const expected of [1,2,0]){
      ydWaterWave(g,b,s);
      for(const u of g.party){at(u,b,195);u.thirst=0}
      t.thirst=5;dose(s.wave.feeder,t);t.thirst=3;dose(s.wave.feeder,t);
      assert.equal(ydSpringScore(s.wave),1,'重复喂同一个人不加份数');
      for(const u of g.party.filter(u=>u!==t&&u!==p).slice(0,5)){
        u.thirst=2;dose(p,u)
      }
      assert.equal(ydSpringScore(s.wave),6);
      if(!expected){dose(p,b);assert.equal(ydSpringScore(s.wave),7)}
      g.t+=22;ydSpringCheck(g,b,s);
      assert.equal(s.drought,expected);
      if(expected){
        const n=hits(g,'蒸干').length;
        for(let i=0;i<3;i++){g.t=s.arid.next;ydSpringCheck(g,b,s)}
        assert.equal(hits(g,'蒸干').length-n,3*g.party.length);
        assert(!s.arid)
      }
      g.t=s.wave.at+30
    }
    assert.equal(s.depthStats.flows,1);assert.equal(s.depthStats.shortage,2)
  }
  console.log('幽都狱交接与补位回归通过，含非英雄隔离、补嘲、双坦合接、替挡、失印、失羽与端水。')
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
