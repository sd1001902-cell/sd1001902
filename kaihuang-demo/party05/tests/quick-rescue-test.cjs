'use strict';
// node tests/quick-rescue-test.cjs index.html
// 各例使用独立的真人和队员，主动施法经 botAct、castSk、finishCast 结算。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
function run(){
  function make(map='youdu'){
    const g=baseG('dungeon',45119,{});
    Object.assign(g,{raid:true,dgId:map,t:30,pull:true,pullT:1});
    function person(cls,role,me=false){
      const ch=newChar('seal','human',cls,'测试');
      ch.lv=40;lvLearn(ch);
      const p=mkHero(g,charStats(ch),10,15,me);
      p.role=role;p.hp=p.hpMax=12000;p.res=p.resMax;
      return p;
    }
    const p=person('hunter','dps',true),tank=person('warrior','tank'),off=person('paladin','tank');
    const priest=person('priest','heal'),pal=person('paladin','heal');
    g.tank=tank;g.tanks=[tank,off];g.heals=[priest,pal];
    pal.sk[0]='pl_dawn';priest.sk[0]='p_bell';
    const dps=Array.from({length:5},()=>person('hunter','dps'));
    const b=g.boss=mkMob(g,'t_fei',40,70,15);
    b.combat=true;b.target=tank.id;for(const u of g.party)u.target=b.id;
    const offers=()=>{const a=[];khQuickRescue(g,b,b.mob,o=>a.push(o));return a};
    const act=u=>botAct(g,u,b,[b],true);
    const cmd=key=>g.khOrder={rescue:{key,id:key==='tank'?tank.id:0,end:g.t+4.4}};
    return {g,p,tank,off,priest,pal,dps,b,offers,act,cmd}
  }
  for(const id of ['youdu','tianqing','night']){
    const {g,p,tank,off,priest,pal,dps,b,offers,act,cmd}=make(id);
    assert.equal(offers().length,0);
    tank.hp=2300;for(const u of dps.slice(0,3))u.hp=4100;
    const before=JSON.stringify(g);
    assert.equal(offers().map(x=>x.kind).join(','),'tank,heal');
    assert.equal(JSON.stringify(g),before);
    assert.equal(offers()[0].target,tank);
    g.khDuty={id:b.id,mob:b.mob};
    khTacticTick(g,true);
    g.t+=.25;khTacticTick(g,true); // 常规治疗有短暂反应时间，持续双危才给二选一。
    const choices=khTacticChoices(g);
    assert.equal(choices.map(x=>x.kind).join(','),'tank,heal');
    assert(khTacticUse(g,choices[0]));assert(!khTacticUse(g,choices[1]));
    assert.equal(g.khOrder.rescue.id,tank.id);
    assert.equal(g.khOrder.rescue.end,g.t+5);
    g.t+=.6;
    assert.equal(offers().length,0);
    assert.equal(khRescueAct(g,p,true),false);
    assert.equal(khRescueAct(g,dps[0],true),false);
    const mana=priest.res;
    priest.ftarget=p.id;act(priest);
    assert(hasBuff(tank,'bell')&&priest.res<mana&&priest.cds.p_bell>0);
    assert.equal(priest.ftarget,p.id);
    act(off);assert.equal(b.target,tank.id,'没有交接时副坦不能抢仇恨');
    g.r3={swap:{by:off.id,at:g.t,from:tank.id},splits:[]};
    act(off);assert.equal(b.target,off.id);
    assert(off.cds.pl_taunt>0);
    const saved=priest.cds.p_bell;
    khRaidOrder(g,'cancel');assert.equal(priest.cds.p_bell,saved);
    assert(!g.khOrder?.rescue);
    tank.hp=tank.hpMax;
    cmd('heal');
    const mp=pal.res;
    act(pal);assert(dps[0].hp>4100&&dps[2].hp>4100&&pal.cds.pl_dawn>0&&pal.res<mp);
    assert(!khBurstLeft(g,p));
    g.t+=5;assert.equal(khRescueAct(g,priest,true),false);
  }
  {
    const {g,p,b,tank,off,priest,pal,cmd,offers}=make('night');
    g.night={b:b.id,breach:{breakAt:1}};
    tank.hp=1300;tank.x=90;
    assert.equal(offers().length,0,'不跨岸救坦');
    tank.x=0;tank.belly={};assert.equal(offers().length,0,'不跨腹救坦');
    delete tank.belly;cmd('tank');
    assert.equal(khRescuePatient(g,priest),tank);
    priest.x=90;assert.equal(khRescueAct(g,priest,true),false);
    pal.stun=2;assert.equal(khRescueAct(g,pal,true),false);
    off.hp=1000;off.alive=false;tank.alive=false;
    assert.equal(khRescueAct(g,priest,true),false);
  }
  {
    const {g,tank,priest,pal,cmd,offers,act}=make('tianqing');
    tank.hp=2300;
    g.bp={id:'tq_chen',plan:{},red:{ids:new Set([tank.id]),late:new Set()}};
    cmd('tank');
    pal.cds.pl_ward=10;priest.cds.p_bell=10;priest.cds.p_ward=10;
    act(priest);act(pal);
    assert.notEqual(priest.cast?.id,'p_mend');assert.notEqual(pal.cast?.id,'pl_light');
    assert(hasBuff(tank,'hot'));
    assert(priest.cds.p_bell===10&&pal.cds.pl_ward===10);
    g.khOrder=null;g.bp=null;
    priest.gcd=0;priest.res=pal.res=0;
    for(const v of [tank,priest,pal])for(const id of v.sk)if(id)v.cds[id]=10;
    assert.equal(offers().length,0,'没有可用技能时不建议救场');
    cmd('tank');assert.equal(khRescueAct(g,priest,true),false);
    assert.equal(priest.res,0);
  }
  {
    const {g,tank,b,priest,pal,cmd,offers,act,dps}=make('night');
    tank.hp=tank.hpMax*.54;
    assert.equal(offers().length,0);
    g.night={court:{trial:{u:tank,at:g.t+2}},cast:{kind:'hush',go:g.t-1,until:g.t+5,parts:{[priest.id]:{num:3}}},quiet:[]};
    assert.equal(offers()[0].kind,'tank');
    assert(!khRescueCan(g,priest,'p_mend'));
    g.night.quiet.push({x:priest.x,y:priest.y,r:80,left:3});
    assert(khRescueCan(g,priest,'p_mend'));
    g.night=null;
    for(const v of dps)v.hp=v.hpMax*.4;
    priest.sk[SK_SLOTS]='p_tide';pal.sk[SK_SLOTS]='pl_beacon';
    cmd('heal');
    g.khOrder.rescue.end=g.t+5;
    assert.equal(khRescueAct(g,priest,true),false,'刚下指令时队友尚未反应');
    g.t+=.55;
    act(priest);assert(khBurstLeft(g,priest)>0);
    assert.equal(priest.cast?.id,'p_prayer');
    act(pal);assert.equal(khBurstLeft(g,pal),0,'同一指令不重复开治疗爆发');
    assert(pal.cds.pl_dawn>0);
  }
  {
    const {g,tank,priest,pal,cmd,act}=make();
    tank.hp=1700;cmd('tank');
    priest.cds.p_ward=10;priest.cds.p_bell=10;
    const mp=priest.res;
    act(priest);assert.equal(priest.cast?.tid,tank.id);
    assert.equal(priest.cast?.id,'p_mend');finishCast(g,priest);
    assert(priest.res<mp&&tank.hp>1700);
    g.t+=1;tank.hp=2000;act(tank);
    assert(hasBuff(tank,'wall')&&tank.cds.w_wall>0);
    pal.x=2000;assert.equal(khRescueAct(g,pal,true),false);
    g.raid=false;assert.equal(khRescueAct(g,tank,true),false);
  }
}
const js=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
vm.runInNewContext(js.replace('/* party05-end */',()=> '('+run.toString()+')()'),{
  assert,window:{addEventListener(){}},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}},setInterval(){}
},{timeout:30000});
console.log('通过 · 三本保坦、群抬、嘲讽交接、真实资源、撤令、染血和分区');
