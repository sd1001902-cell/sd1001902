'use strict';
// node tests/crown-siege-test.cjs [index.html] [--heroic]
// 模拟吊桥进场、10 人与契兽、攀城和四种出招。只读取游戏源码或构建，不连接外部服务。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const meetOpen=require('./meet-fill.cjs');
const args=process.argv.slice(2),file=args.find(v=>!v.startsWith('--'));
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
function expand(name){return read('src/'+name).replace(/^\/\* @include ([a-z0-9._/-]+) \*\/$/gm,(_,sub)=>expand(sub))}
const raw=file?fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1]:expand('game.js');
const src=read('tests/heroic-gear-sim.cjs'),kit=src.slice(src.indexOf('  function outfit('),src.indexOf('  function fight('));
function run(){
  const seed=45119,eps=.001;
  const key=heroic?'H3':'T3',dragon='nt_dragon';
  const done=raidBosses('night').slice(0,7),pets=new Set();
  let frames=0,lowest=Infinity;
  loadGame();
  const ch=outfit(key,'hunter',0);
  SAVE.chars.length=0;addChar(ch);socWorld();
  const q={drafts:{},preferred:{},faces:new Map(),heroic};
  MEET.roster(q,'night',0);MEET.fill(q);
  for(const m of q.B)if(!m.self){
    m.x=.82;
    const p=khBotProfile(CH,m.id,m.n,m.c,m.r,40),gear={eq:outfit(key,m.c,m.sp).eq,lv:40,log:[],seen:[]};
    if(p.key)(CH.khCrewGear||={})[p.key]=gear;else p.p.kit=gear
  }
  CH.meetStone={'10_0':q.B,pick10:0};
  function setup(x,y,crown=true){
    CH.crewMem={};delete CH.khReview;reseed(seed);
    const g=newDungeon(charStats(ch),'night',seed,{crown,heroic,done});
    assert(meetApply(g));assert.equal(g.party.length,10);
    for(const u of g.units)if(u.team===1&&u.kind!=='boss')u.alive=false;
    for(const u of g.party)if(u!==g.player)u.khCrewXP[dragon]=11;
    ntMoveParty(g,g.map.regions[3],[x,y]);ntDistrictTick(g,0,true);
    g.ev.length=0;
    return {g,p:g.player,b:g.bossU.find(u=>u.mob===dragon)}
  }
  const base=setup(5850,-850,false);
  assert.equal(base.b.y,-960);assert(!base.g.crownClimb);
  const {g,b,p}=setup(3990,-920);
  assert.equal(b.x,5850);assert.equal(b.y,-1190);assert.equal(g.crownClimb.phase,'waiting');
  assert.equal(raidPullTarget(g),null);
  const atrium=g.map.zones.find(z=>z.boss===dragon);
  function foot(q,r,who){
    if(q.x<4620){
      assert(Math.abs(q.y+960)+r<=210+eps,who+' 离开吊桥');
      return;
    }
    const edge=g.seal?.closed?CROWN_LEDGE:CROWN_LANDING;
    const gap=ntRiderGap(edge,q.x,q.y)-r;
    assert(gap>=-eps,who+' 脚点越过悬崖 '+[q.x,q.y,g.t,gap]);
    lowest=Math.min(lowest,gap);
    assert(len2(q.x-5850,q.y+1190)>=52+r-eps,who+' 踩上龙颚');
    for(const sign of [-1,1]){
      const claw=len2(q.x-5850-sign*295,q.y+1190);
      assert(claw>=75+r-eps,who+' 踩上龙爪');
      const column=g.night?.pillars?.find(v=>v.side===sign);
      if(!column?.broken){
        assert(len2(q.x-5850-sign*250,q.y+940)>=32+r-eps,who+' 穿过石柱');
      }
    }
  }
  const actions=[],hits=new Set(),both=new Set();
  let strikes=0;
  function frame(){
    tickG(g);frames++;
    if(g.ev.length&&g.state==='play')crewEvents(g);
    g.ev.length=0;
    const n=g.night,s=n?.strike;
    if(n?.stage>=2)return;
    if(g.crownClimb.phase!=='ready'){
      assert(!b.combat&&!g.seal&&!n,'攀城结束前提前开战');
      assert.equal(b.hp,b.hpMax);
      assert.equal(raidCanPull(g,b,p),false);
    }
    for(const u of g.party)if(u.alive){
      foot(u,u.r,u.name);
      if(u.pet){pets.add(u.id);foot(u.pet,8,u.name+'契兽')}
    }
    if(!s)return;
    if(actions.at(-1)!==s){
      if(actions.length)assert(s.t0+eps>=actions.at(-1).end,'上一动作尚未收回');
      actions.push(s);
      assert(s.t0<s.hit&&s.hit<s.end);
      assert(Number.isFinite(s.x+s.y));
      if(s.kind==='bite')assert(g.tanks.some(u=>u.id===s.target));
      if(s.kind==='sweep')both.add(s.side);
      if(s.kind==='smash')assert(!n.pillars.find(v=>v.side===s.side).broken);
      if(s.kind==='breath'){
        assert(n.cast?.walls.length>0,'没有可用掩体');
        for(const m of n.cast.walls)assert(n.pillars.some(c=>c.x===m.x&&m.y>c.y&&(!c.broken||m.damaged)),'完整柱子可掩护，断柱只能削减龙息');
      }
    }
    if(s.zone)assert.equal(g.zones.includes(s.zone),g.t<s.hit-eps,'伤害与动作时点错位');
    if(!hits.has(s)&&s.resolved){
      assert(g.t-s.hit>=-eps&&g.t-s.hit<TICK+eps,s.kind+' 命中时间漂移');
      if(s.kind==='smash'){
        const c=n.pillars.find(v=>v.side===s.side);
        assert.equal(s.clips,dist(c,s)<s.r+32);assert.equal(c.broken,s.clips?g.t:0);strikes++;
      }
      hits.add(s);
    }
  }
  assert(ntAtlasStart(g,atrium),'不能导航过桥');
  for(let i=0;i<620&&g.ntRoute;i++)frame();
  assert(!g.ntRoute&&raidPullTarget(g)===b,'桥口不可达');
  for(let i=0;i<20;i++)frame();
  // 走过、冲锋、快速闪现共享脚圈。当终点在柱子背后时也必须挡下。
  for(let i=0;i<100;i++){
    const x=5850-480+960*i/99;
    const q={x,y:-1580,px:x,py:-660,r:14,team:0,dash:{}};
    clampMap(g,q);
    foot(q,q.r,'位移');
    assert(!q.dash&&q.y>-1190);
    if(Math.abs(Math.abs(x-5850)-250)<43)assert(q.y>-940,'直接越过石柱');
  }
  const stamp=g.t;
  g.input.pull=1;g.input.ntPullId=b.id;
  for(let i=0;i<200&&!b.combat;i++)frame();
  assert(b.combat&&g.crownClimb.phase==='ready');
  assert(Math.abs(g.t-stamp-5.8)<eps,'攀城时长和接战时刻不符');
  while(g.t<135&&g.state==='play'&&!(g.night?.stage>=2)){
    if(p.alive){
      botAI(g,p,TICK);
      if(g.tick%30===0)g.input.press.push(0);
      if(g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0)&&b.hp>b.hpMax*.86)g.input.press.push(SK_SLOTS);
      g.input.mx=p.mx;g.input.my=p.my;
    }
    frame();
  }
  assert.equal(g.night?.stage,2,'未完成首阶段');
  assert.equal(b.y,-1190);assert(!g.crownClimb.dome,'升空时不能切换平台');
  assert(pets.size>0);assert.equal(strikes,2);assert.equal(both.size,2);
  for(const k of ['bite','sweep','smash','breath']){
    assert([...hits].filter(v=>v.kind===k).length>=2,k+' 未完成两轮');
  }
  raidRespawn(g);
  assert.equal(g.crownClimb.phase,'waiting');
  assert.equal(g.crownClimb.time,0);
  assert.equal(b.y,-1190);assert(!g.crownClimb.dome);
  assert.equal(g.map.decks[1].x1,4950);
  console.log(heroic?'英雄':'普通',frames,'帧，100 条位移轨迹，最小脚圈边距',lowest.toFixed(3),'出招',actions.map(v=>v.kind).join(' / '),'接战与重整通过');
}
const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
let seed=455;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={assert,console,Math:math,reseed:s=>{seed=s>>>0},Date:class extends Date{static now(){return Date.parse('2026-12-18T12:00:00+07:00')}},
  heroic:args.includes('--heroic'),window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
const body=raw.replace('return {open,apply,replace,chatSlots};',()=>meetOpen('roster,fill'))
  .replace('/* party05-end */',()=>kit+';globalThis.run='+run+';');
vm.runInNewContext(body,env);env.run();
