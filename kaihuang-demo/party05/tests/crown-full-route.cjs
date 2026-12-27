'use strict';
// node tests/crown-full-route.cjs [index.html] [--heroic] [--preview]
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
  const key=heroic?'H3':'T3',ch=outfit(key,'hunter',0),order=raidBosses('night');
  SAVE.chars.length=0;addChar(ch);socWorld();
  const q={drafts:{},preferred:{},faces:new Map(),heroic};
  MEET.roster(q,'night',0);MEET.fill(q);
  for(const m of q.B)if(!m.self){
    m.x=.82;
    const p=khBotProfile(CH,m.id,m.n,m.c,m.r,40),gear={eq:outfit(key,m.c,m.sp).eq,lv:40,log:[],seen:[]};
    if(p.key)(CH.khCrewGear||={})[p.key]=gear;else p.p.kit=gear
  }
  CH.meetStone={'10_0':q.B,pick10:0};
  const seed=seed0;
  const options=c=>({heroic,from:raidFrom(c,'night',heroic),done:raidWeek(c,heroic).done.slice(),ntVisit:raidWeek(c,heroic).ntVisit,...(preview?{crown:true}:{})});
  const open=c=>newDungeon(charStats(c),'night',seed,options(c));
  reseed(seed);
  const g=G=open(ch),p=g.player;
  assert(g.crown&&g.rideDemo);assert(meetApply(g));
  g.bar=CH.bar;g.khPartyAt=socNow();khRelEnter(g);
  assert(g.party.length===10&&g.tanks.length===2&&g.heals.length===2);
  for(const u of g.party)if(u!==p)for(const id of order)u.khCrewXP[id]=11;
  assert.equal(g.bossU.length,8);
  console.log(key,seed,'入口',p.x,p.y,'十人',g.party.map(u=>u.name).join(' '));
  const visited=new Set(),pulls=new Set(),drops=[],phases=new Set(),stages=new Set(),groups=new Set();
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
    tries=0;
  }
  const num=n=>Math.round(n);
  function report(reason){
    return [reason,+g.t.toFixed(2),g.state,order[drops.length],num(p.x),num(p.y),g.district,g.region.id,g.night?.goal,g.night?.reason,p.alive,raidPullTarget(g)?.mob,g.units.filter(v=>v.alive&&v.combat&&v.team===1).map(v=>[v.mob,num(v.x),num(v.y),num(v.hp/v.hpMax*100)])];
  }
  const dragon=g.bossU.find(b=>b.mob==='nt_dragon');
  function step(){
    tickG(g);
    if(dragon.alive&&!dragon.combat){
      assert.equal(dragon.x,dragon.arena.x,'待战黑龙被前序战场错位吸入');
      assert.equal(dragon.y,dragon.arena.y-230,'待战黑龙龙颚偏移');
    }
    if(g.ev.length&&g.state==='play')crewEvents(g);
    ntDistrictRecord(g,ch);
    for(const e of g.ev.slice())if(e.k==='clear')clear(e);
    g.ev.length=0;
    visited.add(g.district);
    if(g.rideQuest)phases.add(g.rideQuest.phase);
    if(g.night?.type==='nt_dragon')stages.add(g.night.stage);
    if(g.state==='wipe'){
      wipes++;console.log('重整',JSON.stringify(report('wipe')));
      assert(++tries<=4,'重试仍未通过 '+order[drops.length]);
      retryStage(g);
      assert.equal(g.state,'play');
      assert.equal(g.bossU.filter(u=>!u.alive).length,drops.length);
    }
    if(trace&&g.tick%300===0)console.log('巡检',JSON.stringify(report('')));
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
  while(g.state==='play'&&++limit<30*6000){
    const b=g.bossU.find(b=>b.alive);
    if(b)instruction(b);
    step();
  }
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
  console.log(key,'17 区、八场击杀、八次存档与周进度、渡船和升降台、黑龙四阶段通过，重整次数',wipes,'小怪组', [...groups].join('/'));
}
const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
let seed=455;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={assert,console,Math:math,reseed:s=>{seed=s>>>0},Date:class extends Date{static now(){return Date.parse('2026-12-18T12:00:00+07:00')}},
  heroic:opts.includes('--heroic'),preview:opts.includes('--preview'),seed0:Number(process.env.SEED||45119),trace:!!process.env.TRACE,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
const body=raw.replace('return {open,apply,replace,chatSlots};',()=>meetOpen('roster,fill'))
  .replace('/* party05-end */',()=>kit+';globalThis.run='+run+';');
vm.runInNewContext(body,env);env.run();
