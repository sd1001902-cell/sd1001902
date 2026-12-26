'use strict';
// node tests/keystone-thunder-test.cjs [index.html]。同一队招募一名同种族、同天赋、同装的雷法。
// QA_SWEEP=1 覆盖五图 T1 八层与 T3 十八层，QA_GEAR=T3 只跑 T3，QA_PILOT=1 切到模拟手按。QA_BASE=1 只采旧包对照数据。
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const file=process.argv[2]||path.join(__dirname,'../index.html');
const js=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const gear=fs.readFileSync(path.join(__dirname,'heroic-gear-sim.cjs'),'utf8');
const suit=gear.slice(gear.indexOf('  function outfit('),gear.indexOf('  function fight('));
const pilot=process.env.QA_PILOT==='1',base=process.env.QA_BASE==='1',sweep=process.env.QA_SWEEP==='1';
const code=suit+require('./ks-pilot.cjs').toString()+';'+probe.toString()+';('+run.toString()+')()';
const script=new vm.Script('(function({Math,window,localStorage,document,setInterval,Date,performance,assert,opt}){const globalThis=window;'+
  js.replace('/* party05-end */',()=>';(function(){'+code+'})();')+'})',{filename:file}).runInNewContext({});
function simulate(id,gear,lv,check=false){
  const disk=new Map(),now=Date.UTC(2027,0,6,5),math=Object.create(Math);
  const opt={id,gear,lv,pilot,check,base,seed:45119};
  let seed=opt.seed;
  math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  script({assert,opt,Math:math,performance:{now:()=>0},window:{addEventListener(){}},setInterval(){},
    Date:class extends Date{constructor(...a){super(...(a.length?a:[now]))}static now(){return now}},
    document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}}},
    localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}});
  if(!check)console.log(JSON.stringify(opt));
}
if(!base)simulate('ruins','T1',8,true);
const sets=[['T1',8],['T3',18]];
const trials=process.env.QA_GEAR?sets.filter(([key])=>key===process.env.QA_GEAR):sweep?sets:sets.slice(0,1);
assert(trials.length,'雷法对照支持 QA_GEAR=T1 或 T3');
for(const [gear,lv] of trials)
  for(const id of sweep?['ruins','xiong','xuangong','liubo','tiangui']:['ruins'])simulate(id,gear,lv);

function probe(g,u){
  const p=g.player,e=g.units.find(v=>v.team===1&&v.alive);
  // 同一个人反复换装、重绑，不叠加强度或进攻绿字，也不拿玩家的面板补齐。
  const snap=()=>[u.pow,u.crit,u.resRegen,u.dmgP,u.sec?.speed,u.sec?.mastery,u.armor,u.hpMax];
  const original=snap(),npc=socWorld().P[u.soc],kit=npc.kit;
  const ordinary={...u,sec:null,ksTrail:false};
  khGuildBind(ordinary,true);
  assert(!ordinary.sec);assert.deepEqual([ordinary.armor,ordinary.hpMax],[u.armor,u.hpMax]);
  assert([u.sec.taken,u.sec.phys,u.sec.heal].every(x=>x===1));
  assert(!u.sec.dodge&&!u.sec.block&&!u.sec.leech&&!u.sec.weapon);
  khGuildBind(u,true);khGuildBind(u);assert.deepEqual(snap(),original);
  const other=outfit('T3','mage',2),st=charStats(other);
  npc.kit={...kit,eq:other.eq};
  khGuildBind(u,true);
  assert.equal(u.pow,st.pow*khGearK(st.il,'bot'));
  assert.equal(u.crit,st.crit);assert.equal(u.sec.speed,st.sec.speed);
  assert.notEqual(u.sec.speed,p.sec.speed);
  npc.kit=kit;khGuildBind(u,true);assert.deepEqual(snap(),original);
  const attack=()=>khSpecScale(g,u,'dmg');
  const k=khPathPower(u,2).dmg*KH_AUTO_DMG.mage[2];
  g.auto=false;assert.equal(attack(),k);
  g.auto=true;assert.equal(attack(),k);
  for(const o of [{tw:null},{ks:null},{raid:true},{kind:'field'},{kind:'arena'},{mode:'pvp'}])
    assert.equal(khPath({...g,...o},u),null);
  assert.equal(khPath(g,{...u,flags:{...u.flags,khBranch:2}}),null);
  e.combat=true;e.hp=e.hpMax=1e8;
  u.target=e.id;u.x=e.x-180;u.y=e.y;
  // 玩家先保留一枚强化。队友在九霄期间只差两层满充，靠实放冰刺触发过载。
  khArcOverload(g,p,e,khPath(g,p));
  const mine=g.khProc,glint=g.khGlint;
  assert.equal(castSk(g,u,'m_storm'),'ok');
  u.stk.n=t2charge(u)-2;u.cds.m_chain=5;
  assert.equal(castSk(g,u,'m_ice'),'ok');
  const ready=()=>khReady(g,'m_chain',u);
  assert.equal(ready()?.owner,u.id);
  assert.equal(u.cds.m_chain,0);
  const orb=khOrState(u);orb.n=KH_BALL.need[orb.tier-1];
  u.gcd=0;u.res=0;
  assert.equal(castSk(g,u,'m_chain'),'res');
  assert(ready()&&khBallLit(orb));
  u.res=u.resMax;u.mx=1;g.ev.length=0;
  botAct(g,u,e,[e],false);
  assert(!ready()&&khBallLit(orb),'先打过载，保留雷球');
  assert(g.ev.some(a=>a.k==='chain'&&a.echo&&a.u===u.id));
  assert(u.cds.m_chain>0,'玩家也有过载时不能让队友无限刷新');
  assert.equal(khReady(g,'m_chain'),mine);assert.equal(g.khGlint,glint);
  khArcOverload(g,u,e,khPath(g,u));assert(ready());
  t2EndEffects(u);assert(!ready());
  khArcOverload(g,u,e,khPath(g,u));g.t=ready().until;assert(!ready());
  khArcOverload(g,u,e,khPath(g,u));assert(ready());
  u.stk={id:'charge',n:t2charge(u),t:4};u.t2s.dis=1;
  retryStage(g);assert(!u.stk&&!u.t2s.dis&&!ready());assert.deepEqual(snap(),original);
  // 换人仍是同一个单位 ID，不能把上一名雷法的面板、过载和雷球留给别人。
  const next=socWorld().P.find(x=>x.f===CH.fac&&x.c==='rogue');
  khArcOverload(g,u,null,khPath(g,u));assert(ready());
  khOrState(u).n=3;
  assert.equal(ksTeamApply(g,[next.i]),1);assert.equal(u.soc,next.i);
  assert(!u.sec&&!u.t2s.ksThunder&&!u.khOr&&!ready());
  assert.equal(ksTeamApply(g,[npc.i]),1);assert.equal(u.soc,npc.i);
  assert.deepEqual(snap(),original);assert(!ready());
}
function run(){
  const {id,gear,lv,pilot,seed}=opt;
  loadGame();const world=socWorld();
  CH=outfit(gear,'mage',2);
  for(const key of [khOrangeId('mage',2),khOrangeComId('mage')])CH.eq[ITEM[key].slot]=key;
  lvLearn(CH);khMainBarRefresh(CH);CH.pot=3;
  SAVE.chars=[CH];SAVE.cur=0;CH.crewMem={};CH.khCrewGear={};
  CH.keystone={dg:id,lv,wk:weekKey(Date.now())};
  const g=G=newDungeon(charStats(CH),id,seed,{auto:!pilot,ks:{lv,trail:[5,10]}});
  g.bar=CH.bar;if(pilot)g.khBasic=false;
  const npc=world.P.find(p=>p.f===CH.fac&&p.c==='mage'&&p.r===CH.race&&botTree('mage',p.n)===2);
  assert.equal(ksTeamApply(g,[npc.i]),1);
  const p=g.player,m=g.party.find(u=>u.soc===npc.i);
  assert(m&&m.kind==='bot'&&m.tree===2);
  for(const u of g.party)if(u.kind==='bot'){
    const profile=khBotProfile(CH,u.soc,u.name,u.cls,u.race,LV_CAP);
    const kit={eq:outfit(gear,u.cls,u.tree|0).eq,lv:LV_CAP,log:[],seen:[]};
    if(u===m){kit.eq={...CH.eq};kit.path={core:1,common:1}}
    if(profile.key)CH.khCrewGear[profile.key]=kit;else profile.p.kit=kit;
    khGuildBind(u,true);
    const exp=crewMem(u.name).ksm={};
    for(const aff of g.ks.aff)exp[id+'_'+aff]=12;
    u.ksName=null;
    assert.equal(ksExperience(g,u),12);
  }
  assert.equal(m.lv,p.lv);assert.equal(m.race,p.race);assert.deepEqual(m.gear.eq,CH.eq);
  assert.deepEqual(m.sk,p.sk);assert.deepEqual(m.flags,p.flags);
  if(!opt.base){
    assert.equal(m.pow,charStats(CH).pow*khGearK(m.il,'bot'));
    assert.deepEqual([m.crit,m.dmgP,m.resRegen,m.sec.speed,m.sec.mastery],[p.crit,p.dmgP,p.resRegen,p.sec.speed,p.sec.mastery]);
    assert(g.party.every(u=>u===m||u===p||!u.sec?.ksMage));
  }
  if(opt.check)return probe(g,m);
  const team=[p,m],driver=pilot?ksPilot(g,{}):null;
  const stats=opt.stats=team.map(u=>({kind:u.kind,pow:u.pow,crit:u.crit,haste:u.sec?.haste||0,mastery:u.sec?.mastery||0,
    dmgP:u.dmgP,regen:u.resRegen,idle:0,move:0,bursts:0,chains:0,echoes:0,ice:0,bolts:0,discharges:0}));
  opt.wipes=0;opt.combat=0;
  for(let tick=0;tick<1800/TICK&&g.state!=='done';tick++){
    if(driver)driver.act();
    tickG(g);
    if(g.pull){
      opt.combat+=TICK;
      for(let i=0;i<2;i++){
        const u=team[i];if(!u.alive)continue;
        if(!u.cast&&u.gcd<=0)stats[i].idle+=TICK;
        if(u.mx||u.my)stats[i].move+=TICK;
      }
    }
    for(const e of g.ev){
      const s=e.u===p.id?stats[0]:e.u===m.id?stats[1]:null;
      if(!s)continue;
      if(e.k==='sk'&&e.id==='m_chain')s.chains++;
      if(e.k==='chain'&&e.echo)s.echoes++;
      if(e.k==='khBurst')s.bursts++;
      if(e.k==='sk'&&e.id==='m_ice')s.ice++;
      if(e.k==='sk'&&e.id==='m_bolt')s.bolts++;
      if(e.k==='t2'&&e.e==='discharge'&&e.n)s.discharges++;
    }
    g.ev.length=0;
    if(g.state==='wipe'){assert(++opt.wipes<6);retryStage(g)}
  }
  assert.equal(g.state,'done');assert(g.ks.done);
  opt.seconds=Math.round(g.t);opt.combat=Math.round(opt.combat);
  for(let i=0;i<2;i++){
    const s=stats[i];
    s.dps=Math.round(team[i].dmg/g.t);s.move=Math.round(s.move);s.idle=Math.round(s.idle);
    assert(s.chains&&s.bursts&&s.bolts&&s.discharges);
    if(!opt.base)assert(s.echoes>0&&s.ice<s.bolts/2,'过载未生效或被副系冰刺挤占');
  }
}
