'use strict';
// node tests/keystone-districts-test.cjs [index.html] [--auto] [副本 ID]
// 默认验证每条分支、首通联动、复活、折返、守卫、碰撞、嘲讽和镇压度。
// --auto 额外让同装等五人队从入口打到结算，走每一种路线组合。
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const page=process.argv[2]||'index.html';
const js=readFileSync(page,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(js);
const fixture=readFileSync(require('node:path').join(__dirname,'heroic-gear-sim.cjs'),'utf8');
const suit=fixture.slice(fixture.indexOf('  function outfit('),fixture.indexOf('  function fight('));
assert(suit.includes('function outfit('));
function tests(){
  loadGame();socWorld();
  const hero=outfit('T2','mage',0);
  addChar(hero);CH=hero;
  const make=(id,auto=false,aff=['taotie'])=>{
    CH.crewMem={};CH.khCrewGear={};
    return G=newDungeon(charStats(hero),id,991,{auto,ks:{lv:2,aff}});
  };
  const patrol=g=>g.units.filter(e=>e.team===1&&e.alive);
  const step=g=>{tickG(g);g.ev.length=0};
  function defeat(g,list){
    assert(list.length);
    engage(g,list[0],g.tank);
    for(const e of list)kill(g,e,g.tank);
    step(g);
  }
  function clearLane(g,l){
    const {lanes,wall}=g.stage.fork;
    if(wall&&l===1){
      const boar=patrol(g).find(e=>e.starRam);
      ksStarCrash(g,boar,{ab:{len:420},ang:-PI/2});assert(g.ks.star.open);
    }
    lanes[l].packs.forEach((pack,p)=>{
      assert(ksStarOrder(g,g.stageI,l));
      const list=patrol(g).filter(e=>e.starLane===l&&e.starPack===p);
      assert.equal(list.length,pack.length);
      defeat(g,list);
    });
    assert(ksStarPassed(g.ks,g.stageI,l));
    assert(!g.cleared);
    assert(ksStarSelect(g).ksWave);
  }
  function inspect(g,i){
    const f=g.stage.fork;
    assert.equal(f.lanes.length,i===0?3:2);
    for(const e of patrol(g))assert(!ksStarBlocked(f.blocks,e,e,e.r),e.mob+' 被卡在地形里');
    for(const [x0,y0,x1,y1] of f.blocks){
      const p={px:x0-30,x:x1+30,py:(y0+y1)/2,y:(y0+y1)/2,r:15};
      ksStarClamp(g,p);assert(p.x<=x0-p.r,'位移穿墙');
    }
  }
  function taunt(g){
    const t=g.tank,target=patrol(g).find(e=>e.ksWave),idle=patrol(g).find(e=>e.starLane!=null);
    Object.assign(t,{x:target.x,y:target.y});
    Object.assign(idle,{x:target.x+16,y:target.y});
    engage(g,target,t);
    const hp=idle.hp;
    for(const [skill,flag] of [['w_bash','t_bashaoe'],['w_taunt','t_throwtaunt'],['pl_taunt','t_masstaunt']]){
      t.flags[flag]=1;assert(tal2Do(g,t,skill,target,1));
      assert(!idle.combat&&idle.hp===hp&&!hasBuff(idle,'taunt'),skill+' 误拉相邻分区');
      assert(hasBuff(target,'taunt'),skill+' 未嘲讽守卫');
    }
  }
  function verifyLink(g,id,a){
    const link=ksStarRelay(g.ks,2),stage=g.stage;
    assert.equal(g.ks.star.relay,a);
    assert.equal(link,KS_RELAY[id][a]);
    const live=patrol(g);
    if(link.cut){
      assert.equal(ksStarGuards(g.ks,2).length,4);
      assert.equal(g.ks.req['2:w4'],undefined);
    }else{
      const expected=stage.fork.lanes.flatMap(b=>b.packs.flat());
      assert(expected.includes(link.mob));
      if(link.swap){
        assert(!live.some(e=>e.mob===link.mob));
        assert.equal(live.filter(e=>e.mob===link.swap).length,expected.filter(m=>m===link.swap||m===link.mob).length);
      }else for(const e of live.filter(e=>e.mob===link.mob)){
        if(link.burst)assert(MOB[e.mob].burst&&!e.def.burst);
        if(link.stop){
          const match=s=>s.k===link.stop||s.eff===link.stop;
          assert(MOB[e.mob].abil.some(match)&&!e.abil.some(s=>match(s.a)));
        }
        assert(!e.def.noauto||e.abil.length,'联动清空了怪物的全部攻击');
      }
    }
  }
  function simulated(id,a,b){
    const g=make(id,true,[KS_WEEK[(a*2+b)%KS_WEEK.length]]);
    for(const u of g.party)if(u.kind==='bot'){
      const profile=khBotProfile(CH,u.soc,u.name,u.cls,u.race,LV_CAP);
      const kit={eq:outfit('T2',u.cls,u.tree|0).eq,lv:LV_CAP,log:[],seen:[]};
      if(profile.key)CH.khCrewGear[profile.key]=kit;else profile.p.kit=kit;
      khGuildBind(u,true);
      const m=crewMem(u.name).ksm={};
      for(const aff of Object.keys(KS_AFF))m[id+'_'+aff]=KH_MASTERY_CAP;
      u.ksName=null;
    }
    assert(ksStarOrder(g,0,a)&&ksStarOrder(g,2,b));
    for(let n=0;n<60000&&!g.result;n++){step(g);if(g.state==='wipe')retryStage(g)}
    const msg=id+' '+a+'→'+b;
    assert.equal(g.result,'win',msg);
    assert.equal(g.ks.sup,10000,msg+' 误拉或漏怪');
    assert(ksStarPassed(g.ks,0,a)&&ksStarPassed(g.ks,2,b),msg);
    assert.equal(g.ks.star.relay,a);
    assert.equal(g.ks.res.inTime,g.ks.res.time<=g.ks.limit);
    console.log(msg,g.ks.aff.join(','),Math.round(g.ks.res.time)+'/'+g.ks.limit+'s');
  }
  let cases=0;
  for(const id of KS_DG){
    if(only&&id!==only)continue;
    const normal=DUNGEON[id],dg=ksDungeonDef(id);
    assert(!normal.star&&!normal.stages.some(s=>s.fork));
    for(const i of [1,3,4])assert.equal(dg.stages[i],normal.stages[i]);
    assert.equal(new Set(dg.stages.flatMap(s=>[s.n,...(s.fork?.lanes||[]).map(a=>a.n)])).size,10);
    for(const a of [0,1,2])for(const b of [0,1]){
      const g=make(id),k=g.ks;
      assert.equal(k.star.relay,null);assert(ksStarOrder(g,2,b));assert(!g.pull);
      inspect(g,0);clearLane(g,a);assert.equal(k.sup,3000);
      assert.equal(k.star.relay,a);taunt(g);
      defeat(g,patrol(g).filter(e=>e.ksWave));assert(g.cleared&&k.sup===5000);
      g.five.done=2;setupStage(g,2);
      inspect(g,2);verifyLink(g,id,a);
      g.player.y=g.five.gap/2+10;khFiveTravel(g);assert.equal(g.stageI,1);
      g.player.y=-g.five.gap/2-10;khFiveTravel(g);assert.equal(g.stageI,2);
      verifyLink(g,id,a);retryStage(g);verifyLink(g,id,a);
      clearLane(g,b);assert.equal(k.sup,8000);
      const guards=patrol(g).filter(e=>e.ksWave);
      assert.equal(guards.length,ksStarGuards(k,2).length);
      for(const e of guards)if(e.mob==='tg_feiyi')assert(e.m6fl,'援军翻鳞未初始化');
      defeat(g,guards);assert(g.cleared&&k.sup===10000);
      assert(Object.keys(k.req).every(key=>k.dead[key]));
      if(run)simulated(id,a,b);
      cases++;
    }
  }
  assert(cases>0);
  console.log('通过 · 秘境分区、跨区联动、群嘲隔离、折返与镇压度',cases,'组');
}
const disk=new Map(),math=Object.create(Math);
let seed=4091;
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={run:process.argv[3]==='--auto',only:process.argv[4],assert,console,Math:math,
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)},
  performance:{now:()=>0},window:{addEventListener(){}},setInterval(){},
  document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
new Script(js.replace('/* party05-end */',()=>'(()=>{'+suit+'('+tests.toString()+')()})()'),{filename:page}).runInNewContext(env,{timeout:300000});
