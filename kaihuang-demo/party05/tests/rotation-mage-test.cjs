'use strict';
// 连续走战斗时钟，不直接结算伤害。单独检查正式全自动、模拟操作以及手动边界。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
function test(){
  const {equal:eq,ok}=assert;
  function scene(ti,auto=true){
    const ch=newChar('seal','human','mage','试法');ch.lv=40;
    for(const j of botTrees('mage',ti))for(const t of TREE.mage[j].t)while(talCan(ch,t.id))ok(talAdd(ch,t.id));
    ok(khMainSet(ch,ti));
    const g=baseG('field',352,{auto}),u=mkHero(g,charStats(ch),-250,0,true),b=mkMob(g,'t_fei',40,0,0);
    g.khBasic=false;g.calm=0;g.boss=b;b.combat=true;b.hpMax=b.hp=1e8;u.target=b.id;
    return {g,u,b,act:(still=true)=>botAct(g,u,b,[b],still)};
  }
  mobAI=()=>{};
  // 追焰保留单体追击（两成），分击（七成半）仅限野外和副本；未交战、脱战、远处目标不受伤。
  for(const kind of ['field','dungeon','arena','bg']){
    const {g,u,b}=scene(0,false);g.kind=kind;
    const mobs=Array.from({length:9},(_,i)=>{
      const e=mkMob(g,'tq_panzu',40,i===0?350:30,0);
      e.combat=i!==1;e.hp=e.hpMax=1e6;return e;
    });
    const p={khFrom:'m_pyro',dmg:1000,t2hs:1,khLanded:true};
    tal2Proj(g,u,b,p,1000);
    const pve=kind==='field'||kind==='dungeon';
    eq(g.proj.length,pve?7:1);eq(g.proj.filter(q=>q.tid===b.id).length,1);
    ok(g.proj.every(q=>q.dmg===(q.tid===b.id?200:750)&&!q.t2hs&&q.tid!==mobs[0].id&&q.tid!==mobs[1].id));
    if(kind==='field'){
      mobs[2].combat=false;
      for(let i=0;i<18;i++)tickG(g);
      eq(mobs[2].hp,mobs[2].hpMax);ok(!mobs[2].combat);
      eq(mobs.filter(e=>e.hp<e.hpMax).length,5);
    }
    g.proj.length=0;tal2Proj(g,u,b,{...p,khLanded:false},0);eq(g.proj.length,0);
    tal2Proj(g,u,b,{...p,t2hs:0},1000);eq(g.proj.length,0);
  }
  {
    const {g,u,act}=scene(0);
    ok(khArcFire(g,u,1));
    const path=khPath(g,u);
    eq(path.owner,u.id);eq(path.ti,0);eq(path.active.m_pyro,khReady(g,'m_pyro'));
    const need=khSkillCost(g,u,'m_pyro');eq(need,Math.round(72*KH_PYRO_PROC_COST),'焰心炎爆只收四成法力');
    u.res=need-1;act();
    eq(u.res,need-1,'缺一点蓝时不能让副系消耗焰心需要的法力');
    ok(!u.cast&&khReady(g,'m_pyro'));
    u.res=need;u.mx=1;act(false);eq(u.res,0);ok(!u.cast&&!khReady(g,'m_pyro'));eq(u.mx,1);
    eq(g.ev.filter(e=>e.k==='khProcUse'&&e.id==='m_pyro').length,1);
  }
  {
    const {g,u,b,act}=scene(0,false);
    u.cds.m_ring=u.cds.m_phoenix=10;act();
    eq(u.cast?.id,'m_bolt','单体优先炎弹，不硬读未强化的炎爆或打副系连环电');
    const saved=u.cast;ok(khArcFire(g,u,1));act();eq(u.cast,saved);ok(khReady(g,'m_pyro'));
    cancelCast(g,u);u.gcd=0;
    b.fly=true;act();ok(khReady(g,'m_pyro'));b.fly=false;
    u.res=khSkillCost(g,u,'m_pyro')-2;g.khProc.until=g.t+.08;act();eq(u.cast?.id,'m_bolt','剩余时间来不及回蓝，不能一直空等');
  }
  {
    const {g,u,b}=scene(0);let spent=0,bolts=0,hard=0;
    for(let i=0;i<2700;i++){
      tickG(g);
      for(const e of g.ev)if(e.u===u.id){
        if(e.k==='khProcUse'&&e.id==='m_pyro')spent++;
        if(e.k==='sk'&&e.id==='m_bolt')bolts++;
        if(e.k==='cast'&&e.id==='m_pyro')hard++;
      }
      g.ev.length=0;
    }
    ok(spent>=4&&bolts>15&&b.taken===u.dmg);eq(hard,0);
  }
  {
    const {g,u,act}=scene(1,false);ok(u.sk.includes('m_ice'));
    const p=khPath(g,u);khArcIce(g,u,p);khArcIce(g,u,p);act();
    eq(khReady(g,'m_ice')?.stacks,1);u.gcd=0;act(false);
    ok(!khReady(g,'m_ice'));eq(g.ev.filter(e=>e.k==='khProcUse').length,2);
  }
  // 雷系主修：手动和全自动的炎弹都是七成，连环电第一下 2.1 倍，弹到和放电溅到旁边的六成。对战不分。
  {
    const {g,u,b}=scene(2,false),side=mkMob(g,'tq_panzu',40,60,0),list=[[b,{khFrom:'m_bolt'},.7],[b,{khThunder:true},2.1],[side,{khThunder:false},.6],[b,{khSkill:'m_discharge'},1],[side,{khSkill:'m_discharge'},.6]];
    const k=(t,o)=>heroMul(g,u,t,o)/heroMul(g,u,t,{khFrom:'m_ring'});
    for(const [t,o,v] of list)ok(Math.abs(k(t,o)-v)<1e-9,JSON.stringify(o));
    // 自动系数作用于全部技能，不会改变同一主修下的技能相对倍率。
    const base=heroMul(g,u,b,{khFrom:'m_ring'});g.auto=true;
    ok(Math.abs(heroMul(g,u,b,{khFrom:'m_ring'})/base-.955)<1e-9);
    for(const [t,o,v] of list)ok(Math.abs(k(t,o)-v)<1e-9,JSON.stringify(o));
    g.auto=false;
    for(const kind of ['arena','bg']){g.kind=kind;for(const [t,o] of list)eq(k(t,o),1)}
  }
  // 过载的连环电沿原路线再跳一次，每个目标再挨一份弹跳伤害。
  {
    const {g,u,b}=scene(2,false),side=mkMob(g,'t_fei',40,80,0);side.combat=true;side.hpMax=side.hp=1e8;g.rnd=()=>.999;
    khArcOverload(g,u,b,khPath(g,u));g.ev.length=0;eq(castSk(g,u,'m_chain'),'ok');
    const [first,hop,...echo]=g.ev.filter(e=>e.k==='dmg').map(e=>e.v);
    ok(hop/first<.3&&hop/first>.27);eq(echo.length,2);for(const v of echo)ok(Math.abs(v-hop)<=1);
  }
  {
    const {g,u,act}=scene(2,false);ok(khOffer(g,u,{reset:true,data:{echo:true}}));act();
    ok(!khReady(g,'m_chain'));ok(u.cds.m_chain>0);ok(!u.cds.m_counter,'没有打断需求时留断咒');
  }
  {
    const {g,u,act}=scene(2);
    u.res=khSkillCost(g,u,'m_pyro')+khSkillCost(g,u,'m_chain')-1;
    act();eq(u.cast?.id,'m_bolt');
    cancelCast(g,u);u.gcd=0;u.my=1;act(false);
    ok(!u.cast && u.cds.m_chain>0 && !u.cds.m_counter && u.my===1);
  }
  for(const ti of [0,1,2]){
    const {g,u}=scene(ti,false);g.khBasic=true;
    for(let i=0;i<150;i++)tickG(g);
    ok(g.ev.some(e=>e.k==='sk'&&e.id==='m_bolt'));
    ok(!g.ev.some(e=>e.u===u.id&&(e.k==='khBurst'||e.k==='khProcUse'||(e.k==='sk'&&e.id!=='m_bolt'))));
  }
}
const file=process.argv[2]||'index.html';
const raw=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
vm.runInNewContext(raw.replace('/* party05-end */',()=>';('+test.toString()+')()'),{
  assert,window:{addEventListener(){}},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}},setInterval(){}
},{timeout:20000});
console.log('通过 · 焰心法力与时限、移动瞬发、冰指双层、雷电过载、基础自动边界');
