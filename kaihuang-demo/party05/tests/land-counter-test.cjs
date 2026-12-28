'use strict';
// node tests/land-counter-test.cjs [index.html]。内存角色，只推进前哨和追招的判定时点。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const expand=name=>fs.readFileSync(path.join(__dirname,'../src',name),'utf8')
  .replace(/^\/\* @include ([a-z0-9._/-]+) \*\/$/gm,(_,sub)=>expand(sub));
const raw=process.argv[2]?fs.readFileSync(process.argv[2],'utf8')
  .match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1]:expand('game.js');
function verify(){
  const ch=newChar('seal','human','mage','行军检查');ch.lv=40;
  const ps=charStats(ch);
  const put=(p,u,dx=0)=>{p.x=p.px=u.x+dx;p.y=p.py=u.y};
  const tag=(g,il)=>{for(const u of g.party){u.il=il;u.gear={...u.gear,il}}};
  function post(id,{pace='bold',heroic=true,il=58.1,change,stop}={}){
    const g=newDungeon(ps,id,45119,{heroic,landPace:pace}),a=g.landForces;
    const first=a.post.find(pk=>pk.forceId==='guard01'),[e,untouched]=first.team;
    const bystander=a.post.find(pk=>pk.forceId==='elite1').team[0];
    for(const p of g.party){put(p,e);p.hp=p.hpMax;p.res=p.resMax}
    tag(g,il);
    engage(g,e,g.tank);
    assert(e.combat&&untouched.combat&&!bystander.combat);
    // 只给一名入战者制造伤口。旁边同样受伤但未入战的精英不能被偷打。
    e.hp--;bystander.hp--;put(bystander,e);put(untouched,e);
    const hp=e.hp,idle=bystander.hp,full=untouched.hp;
    const account=g.party.map(p=>[p.dmg,p.heal]);
    khCrossfire(g,a,[first]);
    if(change)g.landPace=change;
    if(stop)stop(g,e);
    assert.equal(e.hp,hp,'刚接战不能立即结算');
    g.t=a.column?.next??60;
    khCrossfire(g,a,[first]);
    const lost=hp-e.hp;
    khCrossfire(g,a,[first]);
    assert.equal(hp-e.hp,lost,'同一时点只结算一次');
    assert.equal(untouched.hp,full);assert.equal(bystander.hp,idle);assert(!bystander.combat);
    assert.deepEqual(g.party.map(p=>[p.dmg,p.heal]),account,'交火不能计入角色个人伤害或治疗');
    khCrossfire(g,a,[]);
    assert(!a.column,'脱战后清除旧策略和交火计时');
    return lost
  }
  for(const id of ['youdu','tianqing']){
    const amount=post(id);
    assert(amount>0,id+' 双坦稳住后应实际损伤守军');
    for(const il of [1,99])assert.equal(post(id,{il}),amount);
    assert.equal(post(id,{heroic:false}),0);
    for(const pace of ['standard','careful']){
      assert.equal(post(id,{pace}),0);
      assert.equal(post(id,{pace,change:'bold'}),0,'中途改成激进不能立刻获得交火');
    }
    assert.equal(post(id,{change:'standard'}),amount,'本次接战锁定开怪时选择');
    for(const stop of [
      g=>{g.tanks[0].hp=1},g=>{g.tanks[1].hp=1},
      g=>{g.heals[0].alive=false},g=>{g.tanks[0].alive=false},
      (g,e)=>{e.reset=true},(g,e)=>{e.combat=false},
      (g,e)=>{for(const p of g.tanks)put(p,e,2000)}
    ])assert.equal(post(id,{stop}),0,id+' 危险、重置、离战和超距时均应停火');
  }
  // 用真实守军核对两轮命中、落空、脱战、坦克血线及天倾墟的独立计时。
  function chain(id,il,interrupt){
    const g=newDungeon(ps,id,45119,{heroic:true,landPace:'bold'}),a=g.landForces;
    const pk=a.post.find(v=>v.forceId==='guard01'),e=pk.team[0];
    for(const u of g.party){put(u,e);u.hp=u.hpMax}
    tag(g,il);engage(g,e,g.tank);e.hp--;
    const start=g.t,fire=()=>khCrossfire(g,a,[pk]);
    const pulse=(elapsed,count,wait)=>{
      g.t=start+elapsed-.01;
      const prev=e.hp;fire();assert.equal(prev,e.hp,'未到齐射时点');
      g.t=start+elapsed;fire();assert.equal(a.column.shots,count);
      assert.equal(a.column.next-g.t,wait);
      const hp=e.hp;fire();assert.equal(hp,e.hp,'同帧不能重复结算');
      return prev-hp;
    };
    fire();assert.equal(a.column.next-start,10);
    const result=[pulse(10,1,8),pulse(18,2,id==='youdu'?4:8)];
    assert(result[0]>0&&result[1]>result[0]);
    if(id==='youdu'&&interrupt){
      if(interrupt==='range')for(const v of g.tanks)put(v,e,500);
      else g.tanks[1].hp=g.tanks[1].hpMax*.45;
      assert.equal(pulse(22,0,8),0);
      for(const v of g.tanks){put(v,e);v.hp=v.hpMax}
      assert.equal(pulse(30,1,8),result[0]);
    }else{
      const fast=id==='youdu';
      result.push(pulse(fast?22:26,3,fast?4:8));
      assert(result[2]>result[1]);
    }
    khCrossfire(g,a,[]);assert(!a.column);
    fire();assert.equal(a.column.shots,0);assert.equal(a.column.next-g.t,10);
    return result;
  }
  for(const id of ['youdu','tianqing']){
    const base=chain(id,58.1);
    for(const il of [1,99])assert.deepEqual(chain(id,il),base);
  }
  chain('youdu',58.1,'range');chain('youdu',58.1,'tank');
  const court=newDungeon(ps,'night',45119,{heroic:true,landPace:'bold'});
  assert(!court.landForces,'王庭保持独立的行军系统');
  // 共工的倒灌用真实追招调度，按原本的分摊人数摆位。护盾仅隔离其他伤害。
  function gate(heroic,pace){
    const dg='tianqing',id='tq_gonggong',done=raidBosses(dg).slice(0,-1);
    const g=newDungeon(ps,dg,45119,{heroic,landPace:pace,done});
    const b=g.bossU.find(e=>e.mob===id);
    b.combat=true;b.target=g.tank.id;g.t=1;
    for(const u of g.party){put(u,b);u.hp=u.hpMax;u.shield=u.hpMax*30}
    bpBegin(g,b);
    const s=g.bp,a=s.landPlan;
    const hit=(u,target=b,opt={})=>s.plan.damage(g,b,s,u,target,100,opt);
    const beat=good=>{
      s.cd=60;a.swing=Infinity;a.rest=a.next=0;
      s.plan.tick(g,b,s,TICK);
      const q=a.event;
      assert.equal(q.name,'倒灌');
      g.party.forEach((u,i)=>put(u,q.points[0],i<q.need-(good?0:1)?0:q.r+2));
      g.t=q.at;s.plan.tick(g,b,s,TICK);
      assert(!a.event);
    };
    const active=heroic&&pace==='bold';
    assert.equal(!!a.counter,active);
    g.landPace=active?'standard':'bold';
    const p=g.player,ai=g.party.find(u=>u!==p&&roleOf(u)==='dps');
    for(let i=0;i<3;i++){assert.equal(hit(p),100);beat(true)}
    if(!active){assert.equal(hit(p),100);return}
    const value=hit(p);assert.equal(value,130);assert.equal(Math.round(a.counter.until-g.t),15);assert.equal(hit(ai),value);
    for(const il of [1,99,58.1]){tag(g,il);assert.equal(hit(p),value);assert.equal(hit(ai),value)}
    assert.equal(hit(p,b,{khEcho:1}),100);
    assert.equal(hit(p,g.landForces.post[0].team[0]),100);
    assert.equal(hit(b,p),100);
    beat(false);assert.equal(hit(p),100,'分摊缺人要中止窗口并重算连续次数');
    for(let i=0;i<3;i++){assert.equal(hit(p),100);beat(true)}
    assert.equal(hit(p),value);
    beat(true);assert.equal(Math.round(a.counter.until-g.t),20);assert.equal(hit(ai),value);
    beat(true);assert.equal(Math.round(a.counter.until-g.t),25);assert.equal(hit(p),value);
    beat(true);assert.equal(Math.round(a.counter.until-g.t),25);
    g.t=a.counter.until;assert.equal(hit(p),100,'窗口结束后恢复常规伤害');
    bpEnd(g,false);bpBegin(g,b);assert(!g.bp.landPlan.counter,'重开取新策略');
  }
  // 用蜚的真实追招结算，隔离其余场地调度。只在满足连续次数和首领状态时反击。
  function prison(il,stop){
    const g=newDungeon(ps,'youdu',45119,{heroic:true,landPace:'bold'});
    const b=g.bossU.find(e=>e.mob==='t_fei');
    b.combat=true;b.target=g.tank.id;g.t=1;
    for(const u of g.party){put(u,b);u.hp=u.hpMax;u.shield=u.hpMax*30}
    tag(g,il);bpBegin(g,b);
    const s=g.bp,a=s.landPlan;
    a.swing=a.rest=a.next=Infinity;a.cadence=null;
    const beat=(bad=0)=>{
      g.t+=.1;
      a.event={name:'孢潮',start:g.t-2.8,at:g.t,points:[{x:b.x+200,y:b.y}],r:100,avoid:true,jobs:new Map()};
      g.party.forEach((u,i)=>put(u,b,i<bad?200:0));
      s.plan.tick(g,b,s,TICK);
      assert(!a.event)
    };
    beat(2);assert.equal(a.counter.n,1);
    beat(3);assert.equal(a.counter.n,0);
    const n=5,initial=b.hp;
    for(let i=1;i<n;i++)beat();
    assert.equal(a.counter.n,n-1);
    assert.equal(b.hp,initial);
    if(stop)stop(b,s);
    const old=b.hp,meters=g.party.map(p=>p.dmg);
    beat();
    assert.deepEqual(g.party.map(p=>p.dmg),meters);
    if(stop){assert.equal(b.hp,old);assert(!a.stats.recoils);return}
    const amount=old-b.hp;
    assert.equal(amount,Math.round(b.hpMax*.08));assert.equal(a.stats.recoils,1);
    beat();assert.equal(a.stats.recoils,2);
    return amount
  }
  const strike=prison(58.1);
  assert.equal(prison(1),strike);assert.equal(prison(99),strike);
  prison(58.1,b=>b.hp=Math.floor(b.hpMax*.15));
  prison(58.1,b=>{b.vulnT=3;b.vulnK=1.25});
  gate(false,'bold');gate(true,'standard');gate(true,'bold');
}
const env={assert,window:{addEventListener(){}},setInterval(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> '('+verify+')()'),env,{timeout:60000});
console.log('通过 · 两地交火、连续命中与回退、双坦与治疗状态、范围和节流、开战策略、破势失误与到期、狱阵逆转、装等标签及王庭隔离');
