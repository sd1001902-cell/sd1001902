'use strict';
// node tests/raid-lands-sim.cjs index.html
// 真实集合石阵容连续走完全图、实战清小怪。每位首领验证拉怪与封场 3.4 秒后模拟击杀。
// 天倾墟普通做支线，英雄直接清场。幽都狱前三处由击杀自动触发，普通额外断粮。两条路线各加跑一次每位首领开场强制灭团、复活、原路重开。
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const meetOpen=require('./meet-fill.cjs');
const js=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
const kits=fs.readFileSync(path.join(__dirname,'heroic-gear-sim.cjs'),'utf8');
const suit=kits.slice(kits.indexOf('  function outfit('),kits.indexOf('  function fight('));
function run(id,heroic,wipe){
  const gear=id==='youdu'?'T1':'T2',seed=heroic?47030:45119;
  loadGame();
  const ch=outfit(gear,'mage',0);
  SAVE.chars.length=0;addChar(ch);socWorld();
  const q={drafts:{},preferred:{},faces:new Map(),heroic};
  MEET.roster(q,id,0);MEET.fill(q);
  for(const m of q.B)if(!m.self){
    m.x=.62;
    const profile=khBotProfile(CH,m.id,m.n,m.c,m.r,40);
    const kit={eq:outfit(gear,m.c,m.sp).eq,lv:40,log:[],seen:[]};
    if(profile.key)(CH.khCrewGear||={})[profile.key]=kit;else profile.p.kit=kit;
  }
  CH.meetStone={'10_0':q.B,pick10:0};CH.crewMem={};reseed(seed);
  const g=newDungeon(charStats(ch),id,seed,{heroic,from:0,done:[]}),p=g.player;
  assert(meetApply(g));
  for(const u of g.party)if(u!==p)for(const k of raidBosses(id))u.khCrewXP[k]=8;
  // 地图只存放初始蓝图。开局后精英、增援与推进事件都有独立编队和击杀键。
  const posts=g.landForces.post;
  assert.deepEqual(['pack','elite','event'].map(k=>posts.filter(pk=>pk.forceKind===k).length),[16,6,3]);
  const removed=g.map.spots.map(s=>s.withdraw);
  const planned=posts.filter(pk=>heroic||!removed.includes(pk.o)).flatMap(pk=>pk.team.map(u=>u.landKey));
  assert.equal(planned.length,heroic?74:65,'普通四条支线共撤走九名守军');
  assert.equal(new Set(planned).size,planned.length);
  const gate=posts.find(pk=>pk.forceId==='event3').team[0];
  let peak=0,kills=0,clears=0,restarts=0,side=0;
  function frame(walk=false){
    assert.equal(g.state,'play');
    if(!walk)g.input.mx=g.input.my=0;
    if(!raidFighting(g))p.ai.goal=null;
    else if(p.alive){
      // 先集火正在呼援的哨兵，沿用玩家可以点击的指令。
      const call=g.khLand.calls.find(c=>c.leader.alive&&c.time>0);
      if(call&&g.khOrder?.focus?.id!==call.leader.id)khRaidOrder(g,'focus',call.leader.id);
      botAI(g,p,TICK);
      // 跟幽都全清路线一样，法师风筝时用摇杆回靠队友，不把整团甩在桥头。
      if(!g.seal){
        let rear=null,gap=565;
        for(const u of g.party)if(u.alive&&dist(p,u)>gap){gap=dist(p,u);rear=u}
        const idle=g.units.find(e=>e.pk&&e.alive&&!e.combat&&dist(p,e)<e.aggro+55);
        // 天河闸从桥口进场，避开未接战的闸卫，接战后贴近领队参与截流。
        if(gate.alive&&gate.combat&&dist(p,gate)>135)navTo(g,p,gate.x,gate.y,95);
        else if(gate.alive&&!gate.combat&&dist(p,gate)<300)moveTo(p,gate.x,gate.y-335,30);
        else if(rear)navTo(g,p,rear.x,rear.y,80);
        else if(idle)moveTo(p,2*p.x-idle.x,2*p.y-idle.y,1);
      }
      g.input.mx=p.mx;g.input.my=p.my;
      if(g.tick%30===0&&!(p.cds[p.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS);
    }
    tickG(g);
    if(g.ev.length&&g.state==='play')crewEvents(g);
    for(const e of g.ev){
      if(e.k==='clear')clears++;
      if(e.k==='kill'&&!e.boss&&!e.sum)kills++;
    }
    g.ev.length=0;
    for(const u of g.party)peak=Math.max(peak,dist(p,u));
    assert(peak<770,'队友掉队 '+g.stage.n);
  }
  function sweep(){
    const until=g.t+110;
    while(raidFighting(g)&&g.t<until)frame();
    assert(!raidFighting(g),'杂兵战斗超时 '+g.stage.n);
  }
  function advance(target,stop,pk){
    const until=g.t+110;
    while(g.t<until){
      if(raidFighting(g)){
        const reached=pk?.team.some(u=>u.alive&&u.combat);
        sweep();
        // 已接战才算抵达。若有守军越过追击线回营，交回 guards 的下一次寻路，
        // 仍须在原定七次内逐个击杀，不能把脱战当作清场。
        if(reached)return;
        continue;
      }
      if(pk){
        target=pk.team.filter(u=>u.alive).sort((a,b)=>dist(p,a)-dist(p,b))[0];
        if(!target)return;
        const e=raidPullTarget(g);
        if(e?.pk===pk&&dist(p,e)<164){g.input.pull=1;g.input.ntPullId=e.id;frame();continue}
      }
      p.mx=p.my=0;
      if(navTo(g,p,target.x,target.y,stop)){g.input.mx=g.input.my=0;return}
      g.input.mx=p.mx;g.input.my=p.my;frame(true);
    }
    throw Error('寻路超时 '+g.stage.n+' '+[target.x,target.y]);
  }
  function guards(pk){
    const team=g.khLand.groups[pk.o];
    if(!team)return;
    for(let k=0;k<7&&team.some(e=>e.alive);k++){
      advance(null,45,pk);
    }
    assert(!team.some(e=>e.alive),'漏怪 '+pk.o);
  }
  function fight(z){
    const b=g.bossU.find(e=>e.mob===z.boss);
    let retried=false;
    for(let i=0;i<12&&b.alive;i++){
      if(dist(p,b)<=490&&raidPullTarget(g)===b){
        g.input.pull=1;g.input.ntPullId=b.id;frame();assert(b.combat);
        if(wipe&&!retried){
          for(let j=0;j<20;j++)frame();
          for(const m of g.party.filter(u=>u.alive))kill(g,m,b);
          assert.equal(g.state,'wipe');g.ev.length=0;retryStage(g);
          for(let j=0;j<45;j++)frame();
          assert(!raidFighting(g)&&g.party.every(u=>u.alive));
          retried=true;restarts++;continue;
        }
        for(let j=0;j<102;j++)frame();
        assert(g.seal?.closed&&g.party.every(u=>u.sealIn),'封场掉人 '+b.mob);
        // 三祝在另两位祝祭尚存时会复生。保持首领原来的联动击杀条件。
        for(const e of g.units.filter(u=>u.alive&&u.m7main===b.id))kill(g,e,p);
        kill(g,b,p);frame();continue;
      }
      assert(!ntAtlasLock(g,z));
      if(ntAtlasStart(g,z)){
        const until=g.t+85;
        while(g.ntRoute&&g.t<until)frame();
        assert(!g.ntRoute);
      }else advance(b,205);
      if(raidPullTarget(g)?.pk){g.input.pull=1;frame();sweep()}
    }
    assert(!b.alive,'首领无法到达 '+b.mob);
  }
  for(const z of g.map.zones){
    if(z.boss){fight(z);continue}
    const s=z.spot,packs=posts.filter(pk=>pk.land===z.id);
    if(s&&!heroic){
      for(const pk of packs)if(s.guards.includes(pk.o))guards(pk);
      advance(s,108);
      assert(khLandAction(g)?.run(),s.label);
      assert(khLandFlags(g)[s.key]);side++;
    }
    for(const pk of packs)guards(pk);
  }
  assert.equal(g.result,'win');assert.equal(clears,8);assert.equal(side,heroic?0:4);
  assert.equal(restarts,wipe?8:0);assert.equal(g.st.deaths,restarts*10);
  assert.equal(kills,planned.length);
  assert.deepEqual([...g.landProgress.dead].sort(),planned.sort());
  assert.equal(g.landProgress.elite.size,6);
  return {id,heroic,restarts,kills,side,clears,peak:Math.round(peak)};
}
const body=js.replace('return {open,apply,replace,chatSlots};',()=>meetOpen('roster,fill'))
  .replace('/* party05-end */',()=>suit+';globalThis.run='+run+';');
// 幽都狱走连续地形与正式集合石入口，保留两种难度的守军全清和八次强制重整。
require('node:child_process').execFileSync(process.execPath,
  [path.join(__dirname,'youdu-release-test.cjs'),process.argv[2]||'index.html','route','wipe','heroic-route','heroic-wipe'],{stdio:'inherit'});
for(const id of ['tianqing'])for(const heroic of [false,true])for(const wipe of [false,true]){
  const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
  let seed=455;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const env={assert,Math:math,reseed:s=>{seed=s>>>0},Date:class extends Date{static now(){return Date.parse('2026-12-18T12:00:00+07:00')}},
    window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
    document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
    localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
  vm.runInNewContext(body,env);
  console.log(JSON.stringify(env.run(id,heroic,wipe)));
}
