'use strict';
// node tests/land-fair-mechanics-test.cjs [index.html]
// 默认在内存中展开源码。使用真实开怪、技能、分摊和伤害结算，快进到机制边界。
// 护盾只用来隔离死亡，实际伤害加上吸收量，观察补位和追击流程。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const expand=f=>read('src/'+f).replace(/^\/\* @include ([a-z0-9._/-]+) \*\/$/gm,(_,sub)=>expand(sub));
const html=process.argv.slice(2).find(x=>!x.startsWith('--'));
const raw=html?fs.readFileSync(html,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1]:expand('game.js');
const gear=read('tests/heroic-gear-sim.cjs');
const helpers=gear.slice(gear.indexOf('  function outfit('),gear.indexOf('  function fight('))+read('tests/boss-sim.js').split('loadGame();')[0];
function verify(){
  const scene=(id,heroic=true,dg=id==='t_tuo'?'youdu':'tianqing')=>{
    disk.clear();reseed(455);G=null;loadGame();
    const kit=dg==='youdu'?'T1':'T2';
    team(dg,{gear:kit,crewGear:kit,cls:'hunter',ti:0,heroic,skill:.82});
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
  const at=(u,p,d=0)=>{u.x=p.x+d;u.y=p.y};
  const close=(v,w)=>assert(Math.abs(v-w)<1e-8,v+' ≠ '+w);
  // 观察机制原始伤害，同时保留职业减伤、盾吸收和生命上限等完整结算。
  // 只在当前局复制一份钩子，不污染其它首领或正常运行的方案。
  function observe({g,s,b}){
    const incoming=[],plan=s.plan;
    s.plan={...plan,damage(game,boss,state,src,tg,v,opt){
      if(src===b&&tg.team===0)incoming.push({id:tg.id,n:opt.khN,k:v/(tg.hpMax*b.dmgK)});
      return plan.damage?.(game,boss,state,src,tg,v,opt)??v
    }};
    return (u,n)=>incoming.filter(h=>h.id===u.id&&h.n===n).map(h=>h.k)
  }
  for(const heroic of [false,true]){
    const c=scene('t_tuo',heroic),{g,b,s}=c,log=observe(c);
    const p=g.player,m=g.party.find(u=>u!==p&&roleOf(u)==='dps');
    const other=g.party.find(u=>u!==m&&u!==p&&roleOf(u)==='dps');
    assert(m&&other);
    function cycle(bad){
      ydDrumBegin(g,b,s);
      const d=s.drum;
      assert.equal(d.seq.length,3);
      while(s.drum){
        g.t=d.at;
        const point=ydPolar(d,d.q*PI/2,120);
        for(const u of g.party)at(u,bad.includes(u)?d:point);
        ydDrumTick(g,b,s);
      }
      for(const u of [p,m,other]){
        const k=bad.includes(u)?1:heroic?1.15:1.1;
        close(s.plan.damage(g,b,s,u,b,100,{}),100*k);
        close(s.plan.heal(g,b,s,u,u,100,{}),100*k);
        assert.equal(!!s.offbeat[u.id],bad.includes(u));
      }
      g.t+=8;
      for(const u of [p,m,other]){
        close(s.plan.damage(g,b,s,u,b,100,{}),100);
        close(s.plan.heal(g,b,s,u,u,100,{}),100);
      }
    }
    cycle([p,m]);cycle([p,m]);cycle([other]);cycle([]);
    const expected=heroic?[.35,.57,.79,.35,.82,1.29]:Array(6).fill(.25);
    for(const u of [p,m]){
      const values=log(u,'错拍');
      assert.equal(values.length,expected.length);
      values.forEach((k,i)=>close(k,expected[i]));
    }
    assert.equal(log(other,'错拍').length,3)
  }
  for(const [heroic,offset,guard] of [[true,48,true],[true,49,false],[false,48,false]]){
    const c=scene('tq_xiangliu',heroic),{g,b,o,s}=c,log=observe(c);
    const h=s.heads.find(v=>v.bite),p=g.player;
    assert(h);
    for(const u of g.party)at(u,h,140);
    at(p,h,1);at(o,h,offset);
    h.biteIn=0;s.plan.tick(g,b,s,TICK);
    const victim=guard?o:p;
    assert.equal(h.target,victim.id);
    close(log(victim,'蛇噬')[0],guard?.12:heroic?.295:.35);
    assert.equal(log(guard?p:o,'蛇噬').length,0)
  }
  // 假设触柱原本只剩 7.2 秒，恰好会在 7.35 秒的合接窗口里起手。
  {
    const {g,b,t,o,s,a}=scene('tq_gonggong');
    g.t+=15;g.khDuty.bolt=null;b.stun=0;s.cd=7.2;
    at(o,t,90);
    tqRelayTick(g,b,s,a,.79,hurt);
    const q=a.sky.job;
    assert(q&&q.mode==='pair');
    assert(s.cd>=q.check-g.t+1.25-1e-6);
    for(let k=0;k<300&&!s.ram;k++){
      g.t+=TICK;s.plan.tick(g,b,s,TICK);
      if(g.t<q.check+1.25-1e-6)assert(!s.ram,'触柱抢在双坦归位前发动')
    }
    assert.equal(a.stats.covered,1);assert.equal(a.stats.breach,0);
    assert(!a.sky.job);assert(s.ram,'合接后应正常触柱');
  }
  // 触柱先到时，倒卷天河排队，不覆盖已有预警。
  {
    const {g,b,s,a}=scene('tq_gonggong');
    g.t+=15;g.khDuty.bolt=null;b.stun=0;s.cd=0;
    s.plan.tick(g,b,s,TICK);
    assert(s.ram);
    tqRelayTick(g,b,s,a,.79,hurt);
    assert(!a.sky.job);assert.deepEqual(a.sky.queue,[0]);
  }
  // 合接失误后允许补位。触柱不得截断这 4.3 秒补救时间。
  {
    const {g,b,t,o,s,a}=scene('tq_gonggong');
    g.t+=15;g.khDuty.bolt=null;b.stun=0;s.cd=7.2;
    at(o,t,160);
    tqRelayTick(g,b,s,a,.79,hurt);
    const q=a.sky.job;
    for(let k=0;k<420&&!s.ram;k++){
      if(q.broken&&g.t>=q.until-.3)at(o,t,90);
      g.t+=TICK;s.plan.tick(g,b,s,TICK);
      if(q.broken&&g.t<q.until-1e-6)assert(!s.ram,'补位中不应触柱')
    }
    assert.equal(a.stats.breach,1);assert.equal(a.stats.saved,1);
    assert(!a.sky.job);assert(s.ram)
  }
  // 决堤在重击当帧检查站位，随后才验收两坦合接。叔戈同为合接，不应继承共工的分担。
  function pair(id,offset,helpers=0){
    const {g,b,t,o,s,a}=scene(id),events=[];
    const watch=(game,boss,u,k,n)=>{events.push({u,k,n});hurt(game,boss,u,k,n)};
    const calls=(who,name)=>events.filter(e=>e.u===who&&e.n===name).map(e=>e.k);
    const step=time=>{g.t=time;tqRelayTick(g,b,s,a,.79,watch)};
    const gong=id==='tq_gonggong';
    g.khDuty.bolt=null;b.stun=0;s.cd=22;at(o,t,offset);
    step(g.t+15);
    const q=a.sky.job;
    assert(q&&q.mode==='pair'&&q.tank===t&&q.off===o);
    step(q.strike);
    const share=gong&&offset<=119?.20:0;
    close(calls(t,KH_LAND_BEATS[id][2])[0],.95-share);
    assert.deepEqual(calls(o,'决堤合挡'),share?[share]:[]);
    step(q.check);
    if(offset<=119){
      assert.equal(a.stats.covered,1);assert(!a.sky.job);
      return
    }
    assert(q.broken&&a.stats.breach===1);
    kill(g,o,b);
    const dps=g.party.filter(u=>u.alive&&roleOf(u)==='dps');
    assert.equal(dps.length,6);
    for(const u of g.party)if(u.alive&&u!==t)at(u,t,146);
    dps.forEach((u,i)=>at(u,t,i<2?70:77+i));
    step(g.t+.01);
    assert.equal(q.help.length,gong?5:3);
    assert(q.help.every(u=>dps.includes(u)));
    step(g.t+1.01);
    assert.equal(q.cover.n,2);assert.equal(q.cover.waves,0);assert.equal(q.cover.since,undefined);
    for(let i=2;i<helpers;i++)at(dps[i],t,76);
    step(g.t+.01);
    step(g.t+.99);
    assert.equal(q.cover.waves,0);
    step(g.t+.01);
    assert.equal(q.cover.waves,1);
    step(q.cover.next);step(q.cover.next);
    assert.equal(a.stats.backups,1);assert.equal(a.stats.saved,1);assert(!a.sky.job);
    for(const [i,u] of dps.entries()){
      const impacts=calls(u,q.name+'替挡');
      assert.equal(impacts.length,i<helpers?3:0);
      impacts.forEach((v,j)=>close(v,(3.2+.2*(j+1))/helpers*(gong?.55:1)));
    }
    const waves=calls(t,q.name+'余震');
    assert.equal(waves.length,3);
    waves.forEach((v,j)=>close(v,.62+.10*(j+1)))
  }
  for(const id of ['tq_gonggong','tq_ge']){
    pair(id,119);pair(id,120,3)
  }
  pair('tq_gonggong',120,5);
  // 英雄双坦同圈按本轮分工接柱。靠队伍顺序接撞的旧问题会让主坦一直叠伤。
  for(const mode of ['both','offMiss','nobody','lower','normal','stale','blue']){
    const {g,b,s,t,o}=scene('tq_gonggong',mode!=='normal');
    const old={until:g.t+(mode==='stale'?0:30),n:1};
    if(mode==='lower'||mode==='stale')s.bruise[o.id]=old;
    s.cd=0;b.stun=0;s.plan.tick(g,b,s,TICK);
    const r=s.ram;
    assert.equal(r.tank,mode==='lower'?t:o);
    at(t,r.gold,mode==='nobody'?62:10);
    at(o,r.gold,mode==='offMiss'||mode==='nobody'?62:61);
    if(mode==='blue')r.release=true;
    r.t=TICK;s.plan.tick(g,b,s,TICK);
    if(mode==='nobody'||mode==='blue'){
      assert.equal(s.count,1);assert.equal(s.blocked,0);
      continue
    }
    const target=['lower','normal','offMiss'].includes(mode)?t:o;
    assert.equal(s.blocked,1);assert.equal(s.count,0);
    assert.equal(s.bruise[target.id].n,1);
    assert.equal(g.ev.find(e=>e.k==='dmg'&&e.n==='撞伤').t,target.id)
  }
  // 同一对坦克，装等标签对合挡条件无效。伤害只能在仍然接住时转给另一坦。
  for(const [split,il] of [['both',1],['both',99],['drop',1],['late',99],['move',1]]){
    const {g,b,s,a,t,o}=scene('tq_gonggong');
    g.t+=15;g.khDuty.bolt=null;b.stun=0;s.cd=60;
    s.drained=g.t+10;t.il=il;o.il=100-il;
    const events=[],push=(g,b,u,k,n)=>{events.push({u,k,n});hurt(g,b,u,k,n)};
    const hits=(u,name)=>events.filter(x=>x.u===u&&x.n===name).map(x=>x.k);
    const tick=at=>{g.t=at;tqRelayTick(g,b,s,a,.79,push)};
    tick(g.t);const q=a.sky.job;assert(q.safe);
    at(o,t,split==='late'?120:119);
    tick(q.strike-.4);close(tqRelayHeal(g,s,t,100),split==='late'?27:100);
    tick(q.strike);close(hits(t,'决堤')[0],split==='late'?.95:.55);
    assert.deepEqual(hits(o,'决堤合挡'),split==='late'?[]:[.4]);
    at(o,t,split==='drop'?120:119);
    tick(q.strike+.7);close(tqRelayHeal(g,s,t,100),split==='drop'?27:100);
    const crack=split!=='drop'&&split!=='late';
    close(hits(t,'倒卷天河裂伤')[0],crack?.325:.65);
    assert.deepEqual(hits(o,'裂伤分担'),crack?[.325]:[]);
    at(o,t,split==='move'?120:119);
    tick(q.strike+1.7);
    const burst=crack&&split!=='move';
    close(hits(t,'倒卷天河迸裂')[0],burst?.255:.51);
    assert.deepEqual(hits(o,'迸裂分担'),burst?[.255]:[]);
  }
  {
    const {g,b,s}=scene('tq_gonggong');
    g.khDuty.bolt=null;b.stun=0;s.cd=12;s.ph=3;
    for(const [sec,wait] of [[2.94,true],[2.95,false],[3.78,false],[3.79,true]]){
      s.ramp=sec;assert.equal(tqRelayBusy(g,b,s),wait)
    }
  }
  // 走位分工不等于虚拟站圈。三人进圈仍算失败，正常触发下一次水压增长。
  for(const hero of [true,false]){
    const {g,b,s,a}=scene('tq_gonggong',hero);
    b.x=b.arena.x+330;b.y=b.arena.y;
    a.rest=a.next=0;s.cd=60;
    s.plan.tick(g,b,s,TICK);
    const e=a.event;
    assert(Math.abs(dist(e.points[0],b.arena)-(hero?140:0))<.001); // 坐标取整误差。
    assert.equal(e.need,hero?4:3);assert.equal(e.r,175);
    if(hero){
      assert.equal(e.shelter.length,5);assert(!e.shelter.includes(g.tank));
      const backup=g.party.find(v=>!e.shelter.includes(v)&&v!==g.tank);
      for(const v of g.party)at(v,e.points[0],195);
      assert.equal(s.plan.duty(g,b,s,backup),0);
      g.t=e.at-1;assert.equal(s.plan.duty(g,b,s,backup),1)
    }else assert.equal(e.shelter,undefined)
  }
  function flood(people){
    const c=scene('tq_gonggong'),{g,b,a,s}=c,log=observe(c);
    a.rest=a.next=0;s.cd=60;
    s.plan.tick(g,b,s,TICK);
    const event=a.event;
    assert.equal(event.name,'倒灌');assert.equal(event.need,4);
    g.party.forEach((u,i)=>at(u,event.points[0],i<people?0:event.r+1));
    g.t=event.at;s.plan.tick(g,b,s,TICK);
    assert.equal(a.stats.missed,people<4?1:0);
    if(people>=4)close(s.drained,g.t+17);else assert(!s.drained);
    s.ph=3;s.ramp=0;s.plan.tick(g,b,s,TICK);
    const first=s.pressure;close(first,people>=4?0:.008);
    g.t+=17;s.ramp=0;s.plan.tick(g,b,s,TICK);
    close(s.pressure,first+.008);
    const values=log(g.player,'洪荒');
    assert.equal(values.length,2);
    close(values[0],.145*(people>=4?.82:1));
    close(values[1],.145+first);
    const hit=g.ev.find(e=>e.k==='dmg'&&e.n==='洪荒'&&e.t===g.player.id);
    assert(hit);return hit.v+hit.abs;
  }
  const good=flood(4),bad=flood(3);
  assert(good>0&&good<bad,'倒灌成功应实际减轻洪荒');
  console.log('通过 · 鼍逐人错拍与节拍收益、相柳近身挡咬、共工同圈接柱、叠层轮换、候补进圈、合挡解压与分担边界、洪荒错峰、决堤分担、三震救援和叔戈隔离、倒灌及泄压失效',{good,bad})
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
