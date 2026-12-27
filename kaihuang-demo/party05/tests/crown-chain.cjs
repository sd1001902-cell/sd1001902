'use strict';
// SEED=184 node tests/crown-chain.cjs [index.html] [--heroic]
// 验证断桥、双翼、坠城和尾战的逐帧行走范围以及重整。只读取游戏源码或构建，不连接外部服务。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const meetOpen=require('./meet-fill.cjs');
const args=process.argv.slice(2),file=args.find(v=>!v.startsWith('--'));
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
function expand(name){return read('src/'+name).replace(/^\/\* @include ([a-z0-9._/-]+) \*\/$/gm,(_,sub)=>expand(sub))}
const raw=file?fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1]:expand('game.js');
const src=read('tests/heroic-gear-sim.cjs'),kit=src.slice(src.indexOf('  function outfit('),src.indexOf('  function fight('));
function run(){
  const seed=runseed,eps=.001;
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
  const a=CROWN_BROKEN,{g,p,b}=setup(5850,-850);
  const seen=new Set(),prev=new Map();
  let maxMove=0,maxPet=0,minJaw=Infinity,minWing=Infinity,moving=0;
  // 从两侧各冲一次，目标与起点均在地面内，不能只校验终点。
  function checks(){
    const z=crownBreach(g);
    assert(z.breakAt&&!z.hitAt);
    const probe={...p,id:-2,mx:1,my:0,px:a.x+295,py:a.y+310,x:a.x+295,y:a.y+310};
    g.byId[-2]=probe;
    khRollSafe(g,probe,b,false);
    assert(!g.night.crownRush?.[probe.id],'试探一次翻滚就让真身移动');
    delete g.byId[-2];
    for(const side of [-1,1]){
      const sx=a.x+side*430,tx=a.x-side*430;
      const shoulder={team:0,sealIn:1,r:16,px:a.x+side*540,py:a.y-83,x:a.x+side*275,y:a.y-83,dash:{}};
      clampMap(g,shoulder);
      assert(!shoulder.dash&&Math.abs(shoulder.x-a.x)>=370+CROWN_JOINT_R+16-eps,'冲锋穿过翼根');
      for(let i=0;i<=90;i++){
        const y=a.y-117+i*3;
        const u={team:0,sealIn:1,r:16,px:sx,py:y,x:tx,y,dash:{}};
        assert(ntRoomHas(a,tx,y,u.r)&&ntRoomHas(a,sx,y,u.r));
        clampMap(g,u);
        assert(!u.dash&&(u.x-a.x)*side>0&&ntRoomHas(a,u.x,u.y,u.r),'冲锋跨过断口');
      }
      // 反向绕一遍，验证玩家、近战和宠物都可以从后廊支援另一队。
      for(const r of [8,14,18]){
        const u={team:0,kind:'bot',sealIn:1,r,x:sx,y:a.y-83};
        let around=false;
        for(let i=0;i<340&&!navTo(g,u,tx,a.y-83,6);i++){
          u.px=u.x;u.py=u.y;u.x+=u.mx*5.7;u.y+=u.my*5.7;
          clampMap(g,u);
          if(Math.abs(u.x-a.x)<12&&u.y>a.y+185+r)around=true;
          assert(ntRoomHas(a,u.x,u.y,r),'绕路时越界');
        }
        assert(around&&len2(u.x-tx,u.y-(a.y-83))<=6,'无法通过后廊'+[r,around,u.x,u.y,tx,a.y-83]);
      }
    }
    // 手动技能先记目标，再逐拍移动。脚点不能直接跳到另一端。
    const u={team:0,id:-1,sealIn:1,r:14,px:a.x-424,py:a.y+55,x:a.x+424,y:a.y+55,walk:0};
    g.byId[-1]=u;
    clampMap(g,u);assert.equal(u.x,u.px);
    let steps=0;
    while(crownRushStep(g,u,TICK)){
      clampMap(g,u);
      assert(u.x<a.x&&u.x>u.px&&u.x-u.px<=CROWN_RUSH*TICK+eps);
      assert(ntRoomHas(a,u.x,u.y,u.r));
      u.px=u.x;u.py=u.y;assert(++steps<15);
    }
    assert(steps>=4);delete g.byId[-1];
  }
  function feet(u,r,label,pet=false){
    const v=prev.get(u),z=crownBreach(g);
    prev.set(u,[u.x,u.y]);
    if(!v||!g.night&&!z)return;
    const floor=crownWalkable(g),gap=ntRiderGap(floor,u.x,u.y)-r;
    const d=len2(v[0]-u.x,v[1]-u.y);
    assert(gap>=-eps,label+' 越界 '+[g.t,u.x,u.y,gap]);
    lowest=Math.min(lowest,gap);
    assert(d<=(pet?215:CROWN_RUSH)*TICK+eps,label+' 瞬移 '+[g.t,v,u.x,u.y,d]);
    if(d>eps){
      moving++;
      if(z?.breakAt&&z.breakAt<g.t){
        assert(ntRiderClear(floor,v[0],v[1],u.x,u.y,r-.01),label+' 两帧之间横穿断口 '+g.t);
      }
    }
    if(pet)maxPet=Math.max(maxPet,d);else maxMove=Math.max(maxMove,d);
    if(z?.landAt){
      const jaw=dist(u,b)-r;
      assert(jaw>=52-eps,label+' 踩上龙颚 '+[g.t,u.x,u.y,jaw]);
      minJaw=Math.min(minJaw,jaw);
    }
    if(z?.hitAt&&!z.fallAt){
      for(const sign of [-1,1]){
        if(z.broken[sign<0?0:1])continue;
        const wing=len2(u.x-a.x-sign*370,u.y-a.y+83)-r;
        minWing=Math.min(wing,minWing);
      }
    }
  }
  let wingFail=null;
  let bridge=false,lastY=b.y;
  function frame(){
    tickG(g);frames++;
    if(g.ev.length&&g.state==='play')crewEvents(g);
    g.ev.length=0;
    const n=g.night,z=crownBreach(g);
    if(n?.stage)seen.add(n.stage);
    if(n?.stage>=2){
      assert(z&&z.start,'坠城后断桥丢失 '+n.stage);
      assert(!g.crownClimb.dome);
      if(!z.hitAt){
        assert.equal(n.split[1].length,5);
        assert.equal(n.split[2].length,5);
        assert.equal(new Set([...n.split[1],...n.split[2]]).size,10);
      }
      if(z.breakAt&&!bridge){
        assert(crownBreachReady(g));checks();bridge=true;
      }
      assert(b.y>=lastY-eps&&b.y-lastY<10,'龙颚跳变 '+[g.t,lastY,b.y]);
      if(z.landAt)assert(Math.abs(b.y-a.y-125)<eps);
      lastY=b.y;
    }
    for(const u of g.party)if(u.alive){
      feet(u,u.r,u.name);
      if(u.pet){pets.add(u.id);feet(u.pet,8,u.name+'契兽',true)}
    }
  }
  g.input.pull=1;g.input.ntPullId=b.id;
  for(let i=0;i<200&&!b.combat;i++)frame();
  assert(b.combat&&g.crownClimb.phase==='ready');
  while(g.t<300&&g.state==='play'){
    if(p.alive){
      botAI(g,p,TICK);
      if(g.tick%30===0)g.input.press.push(0);
      if(g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0)&&b.hp>b.hpMax*.86)g.input.press.push(SK_SLOTS);
      g.input.mx=p.mx;g.input.my=p.my;
    }
    frame();
    const zz=crownBreach(g);
    if(zz?.landAt)break;
    // 跳过AI的拉链指令。站进圆内的角色仍然能触发，伤害和计时照常判定。
    if(zz?.hitAt&&zz.chain&&skip)zz.chain.by=0;
    if(zz?.punish&&!wingFail)wingFail=g.party.map(u=>Math.round(u.hp/u.hpMax*100));
    if(zz?.hitAt&&!zz.chain&&g.t-zz.hitAt<.1){
      for(const side of [1,2]){
        const squad=zz.teams[side].map(i=>g.byId[i]);
        assert.equal(squad.filter(u=>roleOf(u)==='tank').length,1);
        assert.equal(squad.filter(u=>roleOf(u)==='heal').length,1);
        assert.equal(squad.filter(u=>roleOf(u)==='dps').length,3);
      }
    }
  }
  const z=crownBreach(g);
  assert(z?.landAt&&z.broken.every(Boolean)&&bridge);
  console.log(JSON.stringify({runseed,heroic,skip,time:+(z.landAt-z.start).toFixed(2),gap:+Math.abs(z.broken[0]-z.broken[1]).toFixed(2),
    chain:!!z.chain.latched,punish:z.punish||0,hpWhenHit:wingFail}));
}
const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
let seed=455;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={runseed:+process.env.SEED||45119,skip:!!process.env.SKIP,assert,console,Math:math,reseed:s=>{seed=s>>>0},Date:class extends Date{static now(){return Date.parse('2026-12-18T12:00:00+07:00')}},
  heroic:args.includes('--heroic'),window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
const body=raw.replace('return {open,apply,replace,chatSlots};',()=>meetOpen('roster,fill'))
  .replace('/* party05-end */',()=>kit+';globalThis.run='+run+';');
vm.runInNewContext(body,env);env.run();
