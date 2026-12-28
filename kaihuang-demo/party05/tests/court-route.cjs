'use strict';
// PROFILE=t2h0|t2h1|t3n1|t3h1|t3max SEED=45119 PACE=standard node tests/court-route.cjs [index.html] [--heroic]
// 只穿物品表里的实装。橙武不占两件橙装名额。一橙为一阶核心。双满阶为核心、通用各三阶。
// 逐帧按活跃敌人的种类计时，合拉不重复记。时间从入口到确认尾王击杀，包括失败尝试。
// 贯通回归。场外导航、场内操作、周进度记录均调用游戏函数，无瞬移、清怪或改血量。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const meetOpen=require('./meet-fill.cjs');
const opts=process.argv.slice(2),file=opts.find(v=>!v.startsWith('--'));
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
function expand(name){return read('src/'+name).replace(/^\/\* @include ([a-z0-9._/-]+) \*\/$/gm,(_,sub)=>expand(sub))}
const raw=file?fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1]:expand('game.js');
const src=read('tests/heroic-gear-sim.cjs'),kit=src.slice(src.indexOf('  function outfit('),src.indexOf('  function fight('));
function run(){
  loadGame();
  const [tier,heroGear,core,common]=profileFittings;
  const key='T'+tier,order=raidBosses('night');
  const path={core,common};
  function equip(cls,spec){
    const unit=outfit(key,cls,spec);
    for(const slot of SLOTS){
      const base=unit.eq[slot],id=heroGear?khHeroItemId(base):base;
      assert(ITEM[id]&&!id.includes('_trial')&&khCanSlot(unit,ITEM[id],slot),id);
      if(heroGear)assert.notEqual(id,base,'缺少在服英雄物品 '+base);
      unit.eq[slot]=id;
    }
    assert.equal(khSetCount(unit,tier),6);
    return unit;
  }
  const ch=equip('hunter',0);
  khPartyEquip(ch,0,{eq:{...ch.eq},path:{...path}},40);
  SAVE.chars.length=0;addChar(ch);socWorld();
  const q={drafts:{},preferred:{},faces:new Map(),heroic};
  MEET.roster(q,'night',0);MEET.fill(q);
  for(const m of q.B)if(!m.self){
    m.x=.82;
    const p=khBotProfile(CH,m.id,m.n,m.c,m.r,40),gear={eq:equip(m.c,m.sp).eq,path:{...path},lv:40,log:[],seen:[]};
    if(p.key)(CH.khCrewGear||={})[p.key]=gear;else p.p.kit=gear
  }
  CH.meetStone={'10_0':q.B,pick10:0};
  const seed=seed0;
  const options=c=>({heroic,courtOwner:c,courtPace:pace,from:raidFrom(c,'night',heroic),done:raidWeek(c,heroic).done.slice(),ntVisit:raidWeek(c,heroic).ntVisit,...(preview?{crown:true}:{})});
  const open=c=>newDungeon(charStats(c),'night',seed,options(c));
  reseed(seed);
  const g=G=open(ch),p=g.player;
  assert.equal(g.courtPace,pace);
  if(gearOnly)console.log('base',charStats(ch).il);
  assert(g.crown&&g.rideDemo);assert(meetApply(g));
  g.bar=CH.bar;g.khPartyAt=socNow();khRelEnter(g);
  assert(g.party.length===10&&g.tanks.length===2&&g.heals.length===2);
  for(const u of g.party)if(u!==p)for(const id of order)u.khCrewXP[id]=11;
  assert.equal(g.bossU.length,8);
  const baseline=new Map();
  function checkWear(u){
    const me=u===p,eq=me?ch.eq:u.gear.eq,ti=me?0:u.tree;
    const ids=SLOTS.map(s=>eq[s]);
    const oranges=ids.filter(id=>ITEM[id]?.khOrange);
    assert.equal(oranges.length,Number(!!core)+Number(!!common),u.cls+' 橙装总数');
    if(core)assert(oranges.includes(khOrangeId(u.cls,ti)));
    if(common)assert(oranges.includes(khOrangeComId(u.cls)));
    assert.equal(u.flags.khOrT||0,core,u.cls+' 核心阶数');
    assert.equal(u.flags.khOrComT||0,common,u.cls+' 通用阶数');
    assert.equal(khSetCount({cls:u.cls,lv:40,eq},tier),6);
    if(!baseline.has(u)){
      const expected=equip(u.cls,ti);
      for(const slot of SLOTS){
        const id=eq[slot];
        assert(ITEM[id]&&!id.includes('_trial'));
        if(!ITEM[id].khOrange)assert.equal(id,expected.eq[slot],u.cls+' '+slot);
      }
      baseline.set(u,ids);
    }else assert.deepEqual(ids,baseline.get(u),u.cls+' 装备在测试中发生变化');
    return {cls:u.cls,role:roleOf(u),tree:ti,il:khGuildIl(eq),power:u.pow,core,common,items:ids};
  }
  const team=g.party.map(checkWear);
  console.log('阵容',seed,heroic,profile,pace,team.map(u=>u.cls+':'+u.il).join(' '));
  if(gearOnly){console.log('GEAR '+JSON.stringify({profile,team}));return}
  const warnings={},stats={},timing={},waves=[],attempts=[],seenGroups=new Set(),bosses=[],wiped=[],deaths=[],districtTime={};
  let wave=null,active=null,nextLog=60,clearAt=0;
  const rnd=x=>+x.toFixed(2);

  function startFrame(){
    const heavy=g.bossU.find(v=>v.combat&&v.alive);
    const foes=heavy?[]:g.units.filter(v=>v.team===1&&v.alive&&v.combat);
    let name='转场';
    if(heavy){
      name=heavy.mob;
      if(!active||active.id!==name){
        g.party.forEach(checkWear);
        active={id:name,start:rnd(g.t),phases:[],end:0,kill:false};attempts.push(active)
      }
      const c=g.night?.court;
      if(c?.stats)stats[name]={...c.stats};
      active.lowTank=Math.min(active.lowTank??1,...g.tanks.map(u=>Math.max(0,rnd(u.hp/u.hpMax))));
      active.lowTeam=Math.min(active.lowTeam??1,rnd(g.party.reduce((v,u)=>v+Math.max(0,u.hp/u.hpMax),0)/g.party.length));
      const stage=g.night?.stage;
      if(stage&&active.phases.at(-1)?.[0]!==stage)active.phases.push([stage,rnd(g.t)]);
    }else active=null;
    if(foes.length){
      if(!wave){waves.push(wave={start:rnd(g.t),groups:[],mobs:{},hp:1,tank:1});}
      for(const e of foes){
        const key=e.pk?.life||e.mob;
        if(e.postJob&&!jobs.has(e.postJob)){
          jobs.add(e.postJob);warnings[key]=(warnings[key]||0)+1
        }
        if(!wave.groups.includes(key))wave.groups.push(key);
        if(e.pk?.life)seenGroups.add(key);
        if(!wave.mobs[e.id])wave.mobs[e.id]=e.name;
      }
      name=foes.some(e=>e.pk?.courtKind==='event')?'事件':foes.some(e=>e.pk?.courtKind==='elite')?'精英':'怪群';
      wave.hp=Math.min(wave.hp,...g.party.map(u=>Math.max(0,rnd(u.hp/u.hpMax))));
      wave.tank=Math.min(wave.tank,...g.tanks.map(u=>Math.max(0,rnd(u.hp/u.hpMax))));
      wave.end=rnd(g.t);wave.time=rnd(g.t-wave.start);
    }else if(wave){
      console.log('清场',wave.groups.join('+'),wave.time,'秒',rnd(g.t),'坦最低',wave.tank);
      wave=null;
    }
    return name;
  }
  function dump(){
    console.log('REPORT '+JSON.stringify({grade,heroic,seed,pace,team,profile,clearAt:rnd(clearAt||g.t),won:drops.length===8,wipes,
      timing:Object.fromEntries(Object.entries(timing).map(([k,v])=>[k,rnd(v)])),districtTime,attempts,bosses,waves,
      deaths,wiped,drops,visited:[...visited],pulls:[...pulls],groups:[...seenGroups],stages:[...stages],vessels,
      stats,warnings,posts:{elite:[...g.courtProgress.elite],clear:[...g.courtProgress.clear],dead:g.courtProgress.dead.size},interrupts:g.st.intr,elapsedMS:wallNow()-clockStart}));
  }
  const jobs=new WeakSet(),visited=new Set(),pulls=new Set(),drops=[],phases=new Set(),stages=new Set(),groups=new Set();
  let lastBoss=null,tries=0,limit=0,wipes=0;
  function clear(e){
    assert.equal(e.boss,order[drops.length]);assert(!drops.includes(e.boss));
    // 实际调用首领掉落和周锁，重复上报同一击杀也只能生成一箱战利品。
    khQueueLoot(e.boss,!!e.last);khQueueLoot(e.boss,!!e.last);
    drops.push(e.boss);
    assert.deepEqual(raidWeek(ch,heroic).done,drops);
    assert.equal(raidWeek(ch,!heroic).done.length,0);
    assert.equal(ch.dg[e.boss],1);
    // 另起地图检查每个中途存档，不替换正在从头贯通的对象。
    const snapshot=JSON.parse(khReadDisk()),saved=snapshot.chars[snapshot.cur];
    assert.deepEqual(raidWeek(saved,heroic).done,drops);
    assert.equal(saved.khLoot.length,drops.length);
    const rec=raidWeek(saved,heroic).ntCourt;
    assert.deepEqual(rec.elite,[...g.courtProgress.elite]);
    assert.deepEqual(rec.dead,[...g.courtProgress.dead]);
    const chest=saved.khLoot.at(-1);
    assert.equal(chest.boss,e.boss);
    assert.equal(!!chest.heroic,heroic);
    assert.equal(!!chest.last,drops.length===8);
    assert(chest.rolls.length>0);
    const next=raidFrom(saved,'night',heroic);
    if(drops.length<8){
      assert.equal(DUNGEON.night.stages[next].boss,order[drops.length]);
      const resume=open(saved);
      assert.deepEqual(resume.bossU.map(b=>b.mob),order.slice(drops.length));
      assert.equal(!!resume.gates[1],drops.length>=2);
      assert.equal(!!resume.gates[2],drops.length>=4);
      assert.equal(!!resume.gates[3],drops.length>=6);
      if(drops.length===7)assert(crownBridgeOpen(resume));
    }else assert.equal(next,-1);
    console.log('击杀',e.boss,'用时',+(g.t-lastBoss.combatT).toFixed(2),'总时间',+g.t.toFixed(2),'存活',g.party.filter(v=>v.alive).length,'进度',drops.length+'/8');
    if(active){active.end=rnd(g.t);active.kill=true}
    bosses.push({id:e.boss,seconds:rnd(g.t-lastBoss.combatT),at:rnd(g.t),alive:g.party.filter(v=>v.alive).length});
    if(drops.length===8)clearAt=g.t;
    tries=0;
  }
  const num=n=>Math.round(n);
  function report(reason){
    return [reason,+g.t.toFixed(2),g.state,order[drops.length],num(p.x),num(p.y),g.district,g.region.id,g.night?.goal,g.night?.reason,p.alive,raidPullTarget(g)?.mob,g.units.filter(v=>v.alive&&v.combat&&v.team===1).map(v=>[v.mob,num(v.x),num(v.y),num(v.hp/v.hpMax*100)])];
  }
  const dragon=g.bossU.find(b=>b.mob==='nt_dragon');
  const defeated=new Set();
  function step(){
    const clock=g.t,lane=startFrame(),zone=g.district;tickG(g);
    const dt=g.t-clock;
    timing[lane]=(timing[lane]||0)+dt;
    districtTime[zone]=(districtTime[zone]||0)+dt;
    for(const ev of g.ev)if(ev.k==='die'&&g.byId[ev.u]?.team===0)deaths.push([rnd(g.t),lane,ev.u,ev.n||'']);
    if(g.t>=nextLog){
      if(trace)console.log('时间',rnd(g.t),lane,zone,g.party.filter(u=>u.alive).length);
      nextLog+=60;
    }
    if(dragon.alive&&!dragon.combat){
      assert.equal(dragon.x,dragon.arena.x,'待战黑龙被前序战场错位吸入');
      assert.equal(dragon.y,dragon.arena.y-230,'待战黑龙龙颚偏移');
    }
    if(g.ev.length&&g.state==='play')crewEvents(g);
    for(const e of g.ev)if(e.courtKey)defeated.add(e.courtKey);
    ntDistrictRecord(g,ch);
    for(const e of g.ev.slice())if(e.k==='clear')clear(e);
    g.ev.length=0;
    visited.add(g.district);
    if(g.rideQuest)phases.add(g.rideQuest.phase);
    if(g.night?.type==='nt_dragon')stages.add(g.night.stage);
    if(g.state==='wipe'){
      wipes++;wiped.push(report('wipe'));if(active)active.end=rnd(g.t);
      console.log('重整',JSON.stringify(report('wipe')));active=null;wave=null;
      if(tries>=4)dump();
      assert(++tries<=4,'重试仍未通过 '+order[drops.length]);
      retryStage(g);
      assert.equal(g.state,'play');
      assert.equal(g.bossU.filter(u=>!u.alive).length,drops.length);
    }
    if(trace&&g.tick%1800===0)console.log('巡检',JSON.stringify(report('')));
    for(const u of g.party)assert(Number.isFinite(u.x+u.y+u.hp));
  }
  const vessels=[];
  function instruction(b){
    const i=g.input,n=g.night,a=b.arena;
    i.mx=i.my=p.mx=p.my=0;
    if(raidFighting(g)){
      if(b.combat){
        if(!pulls.has(b.mob)){console.log('开战',b.mob,num(g.t),num(p.x),num(p.y));pulls.add(b.mob)}
        lastBoss=b;
      }else{
        for(const v of g.units)if(v.alive&&v.team===1&&v.combat&&v.pk?.life)groups.add(v.pk.life);
      }
      if(!p.alive)return;
      if(['wolf','stone'].includes(n?.cast?.kind))dutyHold(p);
      botAI(g,p,TICK);
      if(n?.drake&&n.cast?.kind==='bell'&&!n.cast.pick&&g.t-n.cast.t0>1.36)assert(ntDawnPick(g,n.lights?'pierce':'ward'));
      if(g.tick%30===0&&(!n?.breach||n.breach.landAt||n.cast?.kind==='wing'&&g.byId[p.target]?.ntSide&&g.byId[p.target]?.alive))i.press.push(0);
      if(b.combat&&g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0)&&(b.mob!=='nt_dragon'||n?.stage===1&&b.hp>b.hpMax*.86||n?.stage===4))i.press.push(SK_SLOTS);
      if(g.rideQuest?.phase!=='run'){i.mx=p.mx;i.my=p.my}
      return;
    }
    if(!p.alive||g.crownTransfer||g.seal||g.calm<4.5||g.party.some(v=>!v.alive))return;
    if(g.region.id!==a.reg){
      const r=ntShortcut(g);
      if(r&&r.id===a.reg){
        vessels.push(g.region.id+'>'+r.id);assert(ntTravel(g,r));console.log('中转',vessels.at(-1));return;
      }
    }
    const tx=a.x+(b.mob==='nt_rider'?-275:0),ty=b.mob==='nt_dragon'?-823:b.mob==='nt_rider'?905:a.y+120;
    if(!navTo(g,p,tx,ty,12)){i.mx=p.mx;i.my=p.my;return}
    if(g.crownClimb?.phase==='climb'||g.crownKing?.phase==='walk')return;
    const tgt=raidPullTarget(g);
    assert(tgt,JSON.stringify(report('拉怪失败')));
    if(tgt.kind==='boss')assert.equal(tgt,b);
    i.pull=1;i.ntPullId=tgt.id;
  }
  while(g.state==='play'&&++limit<30*8500){
    const b=g.bossU.find(b=>b.alive);
    if(b)instruction(b);
    step();
  }
  dump();
  assert.equal(g.result,'win',JSON.stringify(report('超时')));
  for(let i=0;i<120&&g.state==='ending';i++)step();
  assert.equal(g.state,'done');assert.equal(drops.length,8);
  assert.deepEqual([...visited],Array.from({length:17},(_,i)=>i+1));
  assert.deepEqual([...pulls],order);
  assert.deepEqual(vessels,['2>3','3>4']);
  assert.deepEqual([...phases],['yard','run','grave','break','fall','crypt']);
  assert.deepEqual([...stages],[1,2,3,4]);
  assert(groups.has('bridge')&&groups.has('nest'));
  assert(g.gates[4]&&g.crownFallen);
  // 允许从普通守军和可选精英旁绕行。按实际击杀事件验证清场和精英记录。
  const elitePosts=g.courtMarch.post.filter(v=>v.courtKind==='elite');
  assert.equal(elitePosts.length,6);assert(g.courtProgress.elite.has('warden'));
  for(const pk of g.courtMarch.post){
    const keys=g.courtProgress.groups.get(pk.life);
    assert(keys?.length,pk.life);
    for(const member of keys)assert.equal(g.courtProgress.dead.has(member),defeated.has(member),member);
    if(pk.courtKind==='elite')assert.equal(g.courtProgress.elite.has(pk.life),defeated.has(pk.life+'-0'),pk.life);
    assert.equal(g.courtProgress.clear.has(pk.life),keys.every(k=>defeated.has(k)),pk.life);
  }
  console.log(key,'17 区、八场击杀、八次存档与周进度、渡船和升降台、黑龙四阶段通过，重整次数',wipes,'小怪组', [...groups].join('/'));
}
const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
let seed=455;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const grade=Number(process.env.GRADE||0),pace=process.env.PACE||'standard';
assert.equal(grade,0,'王庭不接受外推装备，请指定 PROFILE');
const profile=process.env.PROFILE||(opts.includes('--heroic')?'t3h1':'t3n1');
const fittings={t2h0:[2,true,0,0],t2h1:[2,true,1,0],t3n1:[3,false,1,0],t3h1:[3,true,1,0],t3max:[3,true,3,3]};
assert(Object.hasOwn(fittings,profile),'只允许真实的王庭装备组合');
assert(['careful','standard','bold'].includes(pace));
const env={assert,profile,profileFittings:fittings[profile],grade,pace,gearOnly:!!process.env.GEAR_ONLY,wallNow:()=>Date.now(),clockStart:Date.now(),console,Math:math,reseed:s=>{seed=s>>>0},Date:class extends Date{static now(){return Date.parse('2026-12-18T12:00:00+07:00')}},
  heroic:opts.includes('--heroic'),preview:opts.includes('--preview'),seed0:Number(process.env.SEED||45119),trace:!!process.env.TRACE,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
const body=raw.replace('return {open,apply,replace,chatSlots};',()=>meetOpen('roster,fill'))
  .replace('/* party05-end */',()=>kit+';globalThis.run='+run+';');
vm.runInNewContext(body,env);env.run();
