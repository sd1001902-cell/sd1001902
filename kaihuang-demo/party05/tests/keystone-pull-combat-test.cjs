'use strict';
// node tests/keystone-pull-combat-test.cjs [index.html]。用内存队伍逐拍检查连拉时的出招，不模拟拉怪路线。
const {readFileSync}=require('node:fs'), {Script}=require('node:vm'), assert=require('node:assert/strict');
function exercise(){
  loadGame();KS_ON=true;
  CH=newChar('star','zhong','mage','连拉战斗验收');CH.lv=LV_CAP;CH.qd.q11=1;lvLearn(CH);addChar(CH);
  // 悬崖栈道桥口。契兽直追会卡在平台转角；必须绕到桥上，不能靠穿墙、闪现或隔墙攻击解围。
  {
    const g=G=newDungeon(charStats(CH),'ruins',45119,{auto:true,ks:{lv:8,trail:[5,10]}});
    twSetGoal(g,3);twVisit(g,1);
    const u=g.party.find(v=>v.cls==='hunter'),pet=u.pet,e=g.units.find(v=>v.twIdx===3&&v.mob==='hook');
    Object.assign(pet,unproj(2336,-144),{t:0});Object.assign(u,unproj(2623,-258));
    engage(g,e,g.tank);u.target=e.id;
    check.ok(!twFree(g,...plane(pet),...plane(e)));
    for(let i=0;i<180&&!u.dmg;i++){
      g.t+=TICK;const before={x:pet.x,y:pet.y};
      petTick(g,u,TICK);twClamp(g,pet);
      check.ok(twFind(g,...plane(pet))>=0&&dist(before,pet)<=215*TICK+.01,'契兽沿可走面正常奔跑');
    }
    check.ok(u.dmg>0&&dist(pet,e)<e.r+45,'契兽绕过桥角并追上目标');
  }
  const make=()=>{
    const g=G=newDungeon(charStats(CH),'liubo',107,{auto:true,ks:{lv:8,aff:['bifang']}});
    const e=g.units.find(v=>v.twIdx===0),p=g.player,u=g.party.find(v=>v.cls==='hunter');
    engage(g,e,g.tank);g.t=4;g.manual=false;
    const foes=g.units.filter(v=>v.team===1&&v.combat);
    for(const f of foes)f.target=g.tank.id;
    for(const a of g.party)Object.assign(a,{x:e.x+20,y:e.y,px:e.x+20,py:e.y,target:e.id});
    g.tw.chain={phase:'gather',at:g.t,ids:[0,1],count:1};
    return {g,e,p,u,foes};
  };
  {
    const {g,e,p,u,foes}=make();
    khBurstTick(g,false);for(const v of [p,u])khBotBurst(g,v,e,true);
    for(const v of [p,u]) {
      botAct(g,v,e,foes,true);
      check.equal(khBurstLeft(g,v),0,'聚怪时不自动开爆发');
      check.ok(!v.cast&&!v.gcd,'聚怪时不站桩读条或抢先输出');
    }
    Object.assign(u.pet,{x:e.x,y:e.y,t:0});
    unitUpdate(g,u,TICK);
    check.equal(u.pet.tid,0);check.equal(u.dmg,0);check.equal(g.proj.length,0,'契兽和自动射击都等坦克');
    e.bc={id:'cast',n:'危急读条',t:1.6,dur:2,intr:1};g.intr={who:'player',eid:e.id};
    botAct(g,p,e,foes,false);check.ok(g.intr.done,'留爆发时打断照常');
    g.tw.chain.phase='packed';e.combatT=g.t;
    khBurstTick(g,false);for(const v of [p,u])khBotBurst(g,v,e,true);
    check.ok(khBurstLeft(g,p)>0&&khBurstLeft(g,u)>0,'聚齐后可以对新接战的小怪直接爆发');
    unitUpdate(g,u,TICK);check.equal(u.pet.tid,e.id);check.ok(u.dmg>0,'契兽恢复随目标攻击');
  }
  {
    const {g,p,e,u,foes}=make(),tank=g.tank;
    p.mx=u.mx=1;e.threat[tank.id]=1e5;
    Object.assign(u.pet,{x:e.x,y:e.y,t:0});
    g.t+=1.5;
    unitUpdate(g,u,TICK);botAct(g,p,e,foes,false);
    check.ok(!u.dmg&&!p.gcd&&!g.proj.length,'前 1.5 秒让坦克建立仇恨');
    g.t+=TICK;e.threat[tank.id]=1;
    unitUpdate(g,u,TICK);botAct(g,p,e,foes,false);
    check.ok(!u.dmg&&!p.gcd&&!g.proj.length,'光有接敌仇恨仍不抢怪');
    e.threat[tank.id]=1e5;e.target=p.id;
    unitUpdate(g,u,TICK);botAct(g,p,e,foes,false);
    check.ok(!u.dmg&&!p.gcd&&!g.proj.length,'跑向队友的怪交给坦克');
    e.target=tank.id;
    unitUpdate(g,u,TICK);botAct(g,p,e,foes,false);
    check.ok(u.moving&&!u.autoT&&!g.proj.some(q=>q.k==='arrow'),'远程移动中仍不普攻');
    check.ok(u.dmg>0&&u.pet.tid===e.id,'契兽可以咬已拉稳的小怪');
    check.ok(!p.cast&&p.cds.m_ice>0&&g.proj.some(q=>q.k==='ice'&&q.tid===e.id),'法师只补单体瞬发');
    check.equal(khBurstLeft(g,p),0);
    check.ok(!g.units.some(v=>v.team===1&&v.combat&&v.twIdx!==0),'不提前拉下一组');
    u.autoT=0;g.tw.chain.joinedAt=g.t;
    unitUpdate(g,u,TICK);check.equal(u.autoT,0,'已经停拉，等怪聚拢');
  }
  {
    const {g,e,p,foes}=make(),tank=g.tank,heal=g.party.find(v=>roleOf(v)==='heal');
    tank.x=e.x+180;tank.hp=tank.hpMax*.25;e.target=p.id;
    botAct(g,tank,e,foes,false);
    check.equal(e.target,tank.id,'把跑去找输出的小怪嘲讽回来');
    check.ok(khBurstLeft(g,tank)>0,'坦克可提前开减伤');
    botAct(g,heal,e,foes,false);
    check.ok(khBurstLeft(g,heal)>0,'治疗仍能救急');
    // 没点镇岳的铁壁仍带冲锋，不能因第一组落后而冲回去。
    tank.sk[1]='w_charge';tank.cds.w_charge=0;botAct(g,tank,e,foes,false);
    check.ok(!tank.dash,'不回头冲锋');
  }
  {
    const {g,p}=make();
    g.auto=false;g.manual=true;g.khBasic=true;
    khBurstTick(g,true);check.equal(khBurstLeft(g,p),0);
    g.input.press.push(SK_SLOTS);applyInput(g,p,g.input);
    check.ok(khBurstLeft(g,p)>0,'玩家可以手动提前开爆发');
  }
  {
    const {g,p,e,u}=make();g.tw.chain=null;e.combatT=g.t;
    khBurstTick(g,false);for(const v of [p,u])khBotBurst(g,v,e,true);
    check.equal(khBurstLeft(g,p),0,'全自动也遵守相同的单拉起手延迟');
    check.equal(khBurstLeft(g,u),0,'单拉小怪仍遵守队友起手延迟');
    g.t+=4;for(const v of [p,u])botAct(g,v,e,g.units.filter(q=>q.team===1&&q.combat),true);
    check.ok(khBurstLeft(g,p)>0&&khBurstLeft(g,u)>0,'单拉起手结束后双方都走同一爆发调度');
  }
  console.log('秘境连拉战斗通过：留爆发、补断、普攻与契兽、保护和治疗、聚齐、手动及单拉');
}
const file=process.argv[2]||'index.html';
const js=require('./linear-trail.cjs')(file).match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到 05 程序');
const store=new Map(),localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
new Script(js.replace('/* party05-end */',()=>'('+exercise.toString()+')();'),{filename:file}).runInNewContext({
  check:assert,console,localStorage,performance:{now:()=>0},window:{addEventListener(){}},setInterval(){},
  document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}
},{timeout:30000});
