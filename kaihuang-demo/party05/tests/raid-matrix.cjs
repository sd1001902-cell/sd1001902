'use strict';
// 逐首领模拟，绕开沿途小怪和跑路。每场独立、只用内存存档，走集合石、角色配装、首领战、战术指挥的实际逻辑。
// RAID=night BANDS=normal,heroic,max PICKS=nt_king,nt_dragon SEEDS=45119,46192 TEAMS=guard,mage node tests/raid-matrix.cjs index.html
// 普通 low/normal 分别穿上代与本代普通套。英雄 entry/heroic/next 为本代普通、本代英雄、下一代普通，王庭 next 用双满阶。
// TALENT=0.62 XP=0 PLAN=skip 测低熟练度且不点战术指挥。未指定时复用标准团队 0.82、11 次击杀、手动指挥。
process.env.TZ='UTC';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const meetOpen=require('./meet-fill.cjs');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const part=(file,a,b)=>{const s=fs.readFileSync(path.join(__dirname,file+'.cjs'),'utf8');assert(s.indexOf(a)>=0&&s.indexOf(b)>s.indexOf(a));return s.slice(s.indexOf(a),s.indexOf(b))};
const base=part('land-route','  function equip(cls,spec){','  const baseline=new Map();')
 .replace('m.x=.82;','m.x=crew.skill;').replace('u.khCrewXP[id]=11','u.khCrewXP[id]=crew.xp')
 .replace('assert.equal(khSetCount(unit,tier),6);','if(tier)assert.equal(khSetCount(unit,tier),6);')
 .replace("equip('hunter',0)",'equip(cls,spec)').replace('khPartyEquip(ch,0,','khPartyEquip(ch,spec,')
 .replace('MEET.fill(q);','form(q,slots);')
 .replace('const g=G=open(ch),p=g.player;', 'const g=G=newDungeon(charStats(ch),dg,seed,{...options(ch),courtOwner:ch,courtPace:pace,from:idx,done:order.slice(0,idx)}),p=g.player;')
 .replace('assert.equal(g.landPace,pace);','')
 .replace('assert(g.landForces&&g.landProgress);',"assert(dg==='night'?g.crown&&g.rideDemo:g.landForces&&g.landProgress);")
 .replace('assert.equal(g.bossU.length,8);','assert.equal(g.bossU.length,8-idx);');
const support=part('heroic-gear-sim','  function outfit(','  function fight(')+
  part('parity-route','const lists=','const roster=')+part('parity-route','  function form(q,list){','  function audit(list,lead)');
const pilot=part('court-route','      if(!p.alive)return;\n      if([','      return;\n    }\n    if(!p.alive||g.crownTransfer');
function fight(dg,band,seed0,roster,testId){
  const order=raidBosses(dg),idx=order.indexOf(testId),level=['','youdu','tianqing','night'].indexOf(dg);
  assert(idx>=0&&level>0&&order.length===8);
  const heroic=['entry','heroic','next','max'].includes(band),pace='standard',gearOnly=false;
  const [tier,heroGear,core,common]={
    low:[level-1,false,level>1?1:0,0],lowerHeroic:[level-1,level>1,level>1?1:0,0],normal:[level,false,1,0],high:[3,true,3,3],
    entry:[level,false,1,0],heroic:[level,true,1,0],next:level===3?[3,true,3,3]:[level+1,false,1,0],max:[3,true,3,3]
  }[band];
  const key='T'+tier,path={core,common};
  const slots=lists[roster].map(s=>[s.slice(0,-1),+s.slice(-1)]),lead=roster==='guard'?0:roster==='healer'?2:4;
  const [cls,spec]=slots[lead];
  G=null;CH=null;localStorage.clear();reseed(455);loadGame();
  /* roster */
  assert.equal(g.party[lead],p);
  for(const [j,u] of g.party.entries()){
    if(u!==p){assert.equal(u.skill,crew.skill);assert.equal(u.khCrewXP[testId],crew.xp)}
    assert.equal(u.cls,slots[j][0]);assert.equal(roleOf(u),q.S[j].r);
    const eq=u===p?ch.eq:u.gear.eq;
    assert.equal(SLOTS.filter(s=>ITEM[eq[s]].khOrange).length,Number(!!core)+Number(!!common));
  }
  const b=g.bossU.find(u=>u.mob===testId);assert(b);
  for(const e of g.units)if(e.team===1&&e.kind!=='boss'&&!e.sumBy)e.alive=false;
  const a=b.arena,x=a.x+(b.mob==='nt_rider'?-275:0),y=b.mob==='nt_dragon'?-823:b.mob==='nt_rider'?905:a.y+120;
  g.party.forEach((u,j)=>{u.x=u.px=x+(j%5-2)*36;u.y=u.py=y+Math.floor(j/5)*50;});
  g.region=regionAt(g.map,p.x,p.y)||g.region;
  let pick,delay,deaths=0,downs=0,phase=0,calls=0;
  const flags=[];
  function instruction(){
    const i=g.input,n=g.night;
    i.mx=i.my=p.mx=p.my=0;
    if(!raidFighting(g)){if(!g.seal&&g.calm>=4.5){i.pull=1;i.ntPullId=b.id}return}
    /* pilot */
  }
  for(let frame=0;frame<30*1350;frame++){
    instruction();
    const option=crew.tactics&&g.khTips?.duty===g.khDuty&&g.khDuty?khTacticChoices(g)[0]:null;
    if(pick!==option?.ticket){pick=option?.ticket;delay=g.t+.43}
    if(pick&&g.t>=delay&&khTacticUse(g,option)){calls++;pick=null}
    tickG(g);
    if(g.ev.length&&g.state==='play')crewEvents(g);
    if(g.ydRaid)ydRecord(g,ch);else if(g.landForces)khLandRecord(g,ch);
    phase=Math.max(phase,g.night?.stage||0);
    for(const e of g.ev)if(['bpWipe','khHeroTimeout','khShockWarning','ntBrand','enrage'].includes(e.k))flags.push([Math.round(g.t),e.k,e.reason||e.key||e.why||'']);
    const kill=g.ev.some(e=>e.k==='clear'&&e.boss===b.mob);
    if(kill||g.state==='wipe'){
      assert(frame>60&&Number.isFinite(b.hp));for(const u of g.party)assert(Number.isFinite(u.x+u.y+u.hp));
      return {dg,id:testId,band,seed,roster,crew,kill,time:Math.round(g.t-b.combatT),left:+(b.hp/b.hpMax*100).toFixed(1),phase,deaths,downs,calls,why:kill?'':g.bpWhy||g.night?.reason||g.night?.failure||'',flags:flags.slice(-5)};
    }
    assert.equal(g.state,'play');
    if(!b.combat&&g.t>30&&phase===0)assert.fail(testId+' 未开战');
    deaths=Math.max(deaths,g.party.filter(u=>!u.alive).length);
    downs=Math.max(downs,g.tanks.filter(u=>!u.alive).length);
    g.ev.length=0;
  }
  assert.fail(testId+' 单王超时');
}
let seed=455;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
const crew={skill:Number(process.env.TALENT||'.82'),xp:Number(process.env.XP||'11'),tactics:process.env.PLAN!=='skip'};
assert(crew.skill>=0&&crew.skill<=1&&Number.isInteger(crew.xp)&&crew.xp>=0);
const env={crew,assert,console,Math:math,reseed:s=>{seed=s>>>0},Date:class extends Date{static now(){return Date.parse('2026-12-18T12:00:00+07:00')}},
  window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{clear:()=>disk.clear(),getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
const body=raw.replace('return {open,apply,replace,chatSlots};',()=>meetOpen('roster,fill'))
  .replace('/* party05-end */',()=>support+String(fight).replace('/* roster */',base).replace('/* pilot */',pilot)+';env.test={fight,raidBosses};');
vm.compileFunction(body,[...Object.keys(env),'env'])(...Object.values(env),env);
const list=(k,d)=>(process.env[k]||d).split(',');
for(const roster of list('TEAMS','mage'))for(const s of list('SEEDS','45119'))for(const dg of list('RAID','youdu,tianqing,night')){
  const order=env.test.raidBosses(dg);
  assert.equal(new Set(order).size,8);
  for(const band of list('BANDS','low,normal,entry,heroic,next'))for(const id of list('PICKS',order.join(','))){
    console.log(JSON.stringify(env.test.fight(dg,band,+s,roster,id)));
  }
}
