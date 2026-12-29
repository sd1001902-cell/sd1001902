'use strict';
// node tests/court-pressure-test.cjs [index.html]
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
  const scene=(id,heroic=true,dg='night')=>{
    disk.clear();reseed(455);G=null;loadGame();
    team(dg,{gear:'H3',crewGear:'H3',cls:'hunter',ti:0,heroic,skill:.82});
    const g=startRaid(dg,id,45119,{heroic,master:11,crown:true}),b=toBoss(g,id);
    pull(g,b);for(let k=0;k<240&&!b.combat;k++)tickG(g);
    assert.equal(g.bp.id,id);
    for(let i=0;i<30;i++)tickG(g);
    for(const u of g.party){u.hp=u.hpMax;u.shield=u.hpMax*30}

    const n=g.night,s=n.court,t=g.tanks[0],o=g.tanks[1];
    assert.equal(n.type,id);assert(s);
    b.target=t.id;g.ev.length=0;return {g,b,n,s,t,o}
  };
  const hit=(g,b,u,k,name)=>{if(u?.alive)raidHit(g,b,u,k/b.khRaidTune[2],name)};
  function arm(c){
    const {g,b,n,s,t,o}=c;
    g.t+=16;b.hp=b.hpMax*.22;
    n.cast=n.chase=n.head=null;if(n.manor)n.manor.drops=[];
    g.khDuty.wave=null;b.stun=0;n.next=g.t+15;
    ntCourtSetup(g,b,n,s);const q=s.trial;
    assert(q&&q.u===t&&q.off===o);assert.equal(s.clock.queue.length,2);
    return q
  }
  function impact(c,q){
    const {g,b,n,s}=c;
    for(const delta of [-1.75,-.92,-.55,0,.58,.9,1.75,2.12,2.8]){
      g.t=q.at+delta+.001;ntCourtPressure(g,b,n,s,hit)
    }
  }
  for(const id of Object.keys(NT_BREAKER)){
    const norm=scene(id,false);assert(!norm.s.clock);
    const c=scene(id),{g,b,n,s,t,o}=c;
    const q=arm(c);
    g.t=q.at-1;
    assert(ntCourtHeal(g,b,t,100)<100);
    assert.equal(ntCourtHeal(g,b,o,100),100);
    if(q.mode==='swap'){
      const sk=TANK_TAUNT[o.cls];o.x=b.x+55;o.y=b.y;
      const player=g.player;g.player=o;g.manual=true;g.auto=false;
      mech3Tick(g,TICK);assert(g.r3.tauntMe&&g.ev.some(e=>e.k==='tauntMe'&&e.relay===q.name));
      assert.equal(b.target,t.id,'手动提示不应自动换坦');
      o.stun=o.gcd=0;o.dash=o.kb=o.cast=null;rmBuff(b,'taunt');
      o.cds[sk]=1;ntCourtAide(g,b,n,s,o);assert.equal(b.target,t.id,'冷却中不得嘲讽');
      delete o.cds[sk];g.player=player;g.manual=false;
      ntCourtAide(g,b,n,s,o);assert.equal(b.target,o.id,id+' 应由副坦接手')
    }else if(q.mode==='pair'||q.mode==='split'){
      o.x=t.x+(q.mode==='pair'?113:109);o.y=t.y;assert(!ntCourtCheck(g,b,n,q));
      o.x=t.x+(q.mode==='pair'?112:110);assert(ntCourtCheck(g,b,n,q))
    }else{
      t.hp=t.hpMax*.49;assert(!ntCourtCheck(g,b,n,q));t.hp=t.hpMax*.51;assert(ntCourtCheck(g,b,n,q));t.hp=t.hpMax
    }
    impact(c,q);
    assert.equal(s.stats.covered,1,id);
    assert(!s.trial);assert.equal(ntCourtHeal(g,b,t,100),100);
    assert(g.ev.some(e=>e.k==='dmg'&&e.t===t.id&&e.n===q.name+'重击'));
    console.log('接手通过',id)
  }
  {
    const c=scene('nt_king'),{g,b,n,s,t,o}=c;
    const q=arm(c);impact(c,q);assert(q.failed&&s.stats.breach===1);
    kill(g,o,b);
    const list=g.party.filter(v=>!isTank(g,v));list.forEach((v,i)=>{v.x=t.x+(i<2?72:90);v.y=t.y});
    ntCourtPressure(g,b,n,s,hit);assert(s.trial);
    list[2].x=t.x+72;ntCourtPressure(g,b,n,s,hit);
    assert(s.trial&&!s.stats.saved);g.t+=1.01;ntCourtPressure(g,b,n,s,hit);
    assert.equal(q.cover.waves,1);
    // 第二震允许换班，但不能用上一震的人数替后两次判定。
    list[2].x=t.x+100;list[3].x=t.x+65;
    g.t+=1.06;ntCourtPressure(g,b,n,s,hit);
    assert.equal(q.cover.waves,2);g.t+=1.06;ntCourtPressure(g,b,n,s,hit);
    assert(!s.trial&&s.stats.saved===1&&s.stats.backups===1);
    kill(g,t,b);ntCourtPressure(g,b,n,s,hit);assert(s.ramp);
    g.t=s.ramp.at;ntCourtPressure(g,b,n,s,hit);assert.equal(s.ramp.step,1)
  }
  {
    const c=scene('nt_king'),{g,b,n,s,t,o}=c;
    const q=arm(c);impact(c,q);kill(g,o,b);
    const list=g.party.filter(v=>!isTank(g,v));
    list.forEach((v,i)=>{v.x=t.x+(i<3?65:100);v.y=t.y});
    ntCourtPressure(g,b,n,s,hit);g.t+=1.01;ntCourtPressure(g,b,n,s,hit);
    assert.equal(q.cover.waves,1);
    list[1].x=t.x+100;g.t+=1.06;ntCourtPressure(g,b,n,s,hit);
    assert(!s.trial&&!s.stats.saved&&s.stats.unresolved===1);
    assert(g.ev.some(e=>e.k==='dmg'&&e.n===q.name+'破阵'&&e.t===t.id))
  }
  {
    const c=scene('nt_count'),{g,b,n,s,t}=c;
    const q=arm(c);impact(c,q);assert(q.failed);
    for(let i=0;i<3;i++){g.t=q.next;ntCourtPressure(g,b,n,s,hit)}
    assert(!s.trial&&s.stats.unresolved===1);
    t.hp=t.hpMax*.79;const e=n.manor.energy=0;
    s.support={kind:'blood',at:g.t,ids:[t.id]};ntCourtSupport(g,b,n,s,hit);
    assert.equal(n.manor.energy,e+12)
  }
  console.log('王庭前七王接手、单坦替挡、无坦横扫、追击压血与普通隔离验证通过')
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
