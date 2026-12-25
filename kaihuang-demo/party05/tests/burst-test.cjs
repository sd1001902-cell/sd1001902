'use strict';
// 只在本地 VM 用临时角色，验证第八键、被动、18 种实战效果与主动技相互作用。
const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
function exercise(){
  const eq=assert.equal,ok=assert.ok,close=(a,b)=>ok(Math.abs(a-b)<1e-6,a+' != '+b);
  const found=new Set(),tested=new Set();
  function hero(cls,ti,lv=40){
    const ch=newChar('seal','human',cls,'主修试炼');ch.lv=lv;
    if(ti!=null){
      for(const t of TREE[cls][ti].t)while(talCan(ch,t.id))ok(talAdd(ch,t.id));
      ok(khMainSet(ch,ti));
    }
    return ch;
  }
  for(const cls of CLS_LIST){
    const small=hero(cls,null,2),low=hero(cls,null,3);
    eq(charStats(small).sk[7],'');eq(charStats(low).sk[7],khBurstId(low,0));
    for(let ti=0;ti<3;ti++){
      const ch=hero(cls,ti),bar=JSON.stringify(ch),ps=charStats(ch),id=khBurstId(ch);
      ok(!found.has(id));found.add(id);
      eq(ps.sk.length,8);eq(ps.sk[7],id);eq(SK[id].ti,ti);
      ok(!ps.sk.includes(CLS[cls].buff));ok(!knownSkills(ch).includes(id));
      const g=newDungeon(ps,'ruins',21,{}),u=g.player;
      eq(g.auto,false);g.khBasic=true;g.input.press.push(7,7);
      tickG(g);eq(g.ev.filter(e=>e.k==='khBurst'&&e.u===u.id).length,1);
      close(khBurstLeft(g),SK[id].dur);ok(u.cds[id]>59&&u.gcd<=0);
      ok(g.pb[CLS[cls].buff]>599);
      eq(JSON.stringify(ch),bar,'战斗不能写入角色栏');
      for(const [bid] of KH_BURST[cls])close(u.cds[bid],u.cds[id]);
      g.t+=SK[id].dur;eq(khBurstLeft(g),0);eq(castSk(g,u,id),'cd');
      const alt=hero(cls,(ti+1)%3);refreshHero(g,charStats(alt));
      eq(khBurstLeft(g),0);eq(castSk(g,u,khBurstId(alt)),'cd');
    }
  }
  eq(found.size,18);
  // 把属性统一为白板，在真实伤害、治疗、技能和结算函数中测量每系的数值。
  for(const bot of [false,true]){
  tested.clear();
  function duel(cls,ti){
    const ps=charStats(hero(cls,ti)),g=baseG('dungeon',91,{}),u=mkHero(g,{...ps,tree:ti},0,0,!bot);
    if(bot){mkHero(g,ps,900,0,true);g.pullT=-2}
    const a=mkUnit(g,{kind:'bot',cls:'priest',x:25,y:0,hp:3000,hpMax:10000});
    const e=mkMob(g,Object.keys(MOB).find(k=>!MOB[k].boss),40,45,0);
    Object.assign(e,{hp:1e6,hpMax:1e6,armor:0,combat:true,dmgK:1,pow:1,face:0,stun:100});
    Object.assign(u,{hp:8000,hpMax:10000,pow:1,crit:0,dmgP:1,healP:1,sec:null,armor:0,
      target:e.id,ftarget:a.id,res:0,mods:{},flags:{},t2:false,thr:1,autoT:100});
    g.party.push(a);g.t2on=false;g.rnd=()=>.99;g.calm=0;
    const id=u.sk[7];tested.add(id);
    function cast(key){
      if(!u.sk.includes(key))u.sk[6]=key;
      u.res=u.resMax;u.gcd=0;
      eq(castSk(g,u,key),'ok',key);
    }
    eq(castSk(g,u,id),'ok');
    eq(khBurstLeft(g,u),SK[id].dur);
    if(bot)eq(khBurstLeft(g),0);
    return {u,g,a,e,cast,id,hit:(amt=100,o={})=>dealDmg(g,u,e,amt,{nocrit:1,...o})};
  }
  {
    const {u,g,e,hit}=duel('warrior',0);
    eq(dealDmg(g,e,u,100),65);ok(u.res>=12);hit();eq(e.threat[u.id],200);
  }
  {
    const {u,g,e,cast,hit}=duel('warrior',1);
    eq(u.res,60);cast('w_slash');eq(hasBuff(e,'sunder',u.id).n,2);eq(hit(),132);
  }
  {
    const {u,g,e}=duel('warrior',2);
    close(critChance(g,u,e,{}),.25);dealDmg(g,u,e,100,{crit:1});eq(u.res,8);
    u.autoT=0;unitUpdate(g,u,TICK);close(u.autoT,CLS.warrior.auto.iv/1.5);
  }
  {
    const {u,g,a,e}=duel('paladin',0);
    eq(dealDmg(g,e,u,100),70);eq(dealDmg(g,e,a,100),80);a.x=400;eq(dealDmg(g,e,a,100),100);
  }
  {
    const {u,g,a,cast}=duel('paladin',1);
    cast('pl_light');ok(!u.cast);eq(a.hp,3520);eq(u.hp,8234);eq(g.led.m[u.id].h.pl_beacon,234);
    healU(g,u,a,100,1,true);eq(u.hp,8234,'持续治疗不能循环分疗');
  }
  {
    const {u,e,cast}=duel('paladin',2);
    cast('pl_strike');eq(hasBuff(e,'seal').n,2);
    const hp=e.hp;cast('pl_judge');eq(hp-e.hp,713);eq(u.cds.pl_judge,4);
  }
  {
    const {u,g,a}=duel('priest',0);
    eq(a.hp,3600);eq(healU(g,u,a,100),135);eq(healU(g,u,a,100,1,true),135);
    g.t=2;khBurstTick(g,true);eq(a.hp,4470);
  }
  {
    const {u,g,a,e,cast}=duel('priest',1);
    cast('p_ward');eq(a.shield,1050);eq(u.cds.p_ward,2);
    dealDmg(g,e,a,100);eq(a.shield,970);
  }
  {
    const {a,hit}=duel('priest',2);
    eq(hit(),120);eq(hit(100,{khPeriodic:'drain'}),170);eq(a.hp,3058);
  }
  {
    const {u,g,e,hit}=duel('mage',0);
    eq(hit(),100);const burn=hasBuff(e,'khIgnite',u.id);eq(burn.pool,40);
    for(let i=0;i<30;i++){g.t+=TICK;unitUpdate(g,e,TICK)}
    eq(burn.pool,30);eq(u.dmg,110);
    hit(50);eq(burn.pool,50);hit(50,{khPeriodic:'pyro'});eq(burn.pool,50);
    // 窗口结束后余火仍结算完毕，不重复暴击、吃增伤、刷新自身或递归触发。
    g.t=15;eq(khBurstLeft(g),0);hit(50);eq(burn.pool,50);
    for(let i=0;i<135;i++){g.t+=TICK;unitUpdate(g,e,TICK)}
    eq(u.dmg,310);ok(!hasBuff(e,'khIgnite'));eq(g.led.m[u.id].d.m_ignite,60);
  }
  {
    const {u,g,e,cast}=duel('mage',1);
    // 队友照旧：冰刺冷却 1 秒、寒弹瞬发。玩家自己靠寒冰指，寒弹照常读条。
    cast('m_ice');eq(u.cds.m_ice,bot?1:2.5);ok(critChance(g,u,e,{khFrom:'m_ice'})>1);
    addBuff(e,'chill',4);
    if(bot){u.mx=1;cast('m_bolt');ok(!u.cast);eq(g.proj.length,2)}
    else{u.gcd=0;eq(castSk(g,u,'m_bolt'),'ok');ok(u.cast)}
  }
  {
    const {u,g,e,hit}=duel('mage',2);
    const other=mkMob(g,e.mob,40,140,0),idle=mkMob(g,e.mob,40,60,0);
    other.combat=true;hit();hit();hit();eq(e.taken,420);eq(other.taken,60);eq(idle.taken,0);
    eq((bot?u:g).khBurst.hits,0);eq(g.led.m[u.id].d.m_overload,180);
  }
  {
    const {u,e,cast,hit}=duel('hunter',0);
    cast('h_aim');close(u.cast.dur,.78);
    eq(hit(100,{khFrom:'h_aim'}),125);e.x=300;eq(hit(100,{khFrom:'h_aim'}),165);
  }
  {
    const {u,g,hit}=duel('hunter',1);
    u.pet.t=1;petTick(g,u,.1);close(u.pet.t,.8);eq(hit(),140);u.pet.tid=0;eq(hit(),100);
  }
  {
    const {u,cast,hit}=duel('hunter',2);u.mx=1;cast('h_aim');ok(!u.cast);eq(hit(),130);u.mx=0;eq(hit(),125,'站着也有加成');u.mx=1;
    cast('h_quick');eq(u.cds.h_quick,1);
  }
  {
    const {e,hit}=duel('rogue',0);eq(hit(100,{melee:1}),160);e.face=PI;eq(hit(100,{melee:1}),115);
  }
  {
    const {u,e,hit}=duel('rogue',1);
    const poison=addBuff(e,'poison',12,{by:u.id,dps:50,acc:0});eq(hit(100,{melee:1}),125);
    eq(poison.t,13);eq(hit(100,{khPoison:1}),200);
  }
  {
    const {u,cast}=duel('rogue',2);eq(u.res,100);cast('r_cut');eq(u.cp,2);cast('r_exec');eq(u.cp,2);eq(u.res,100);
  }
  assert.deepEqual([...tested].sort(),[...found].sort());
  }
  // 同一队伍只改当前首领熟练度，验证主动选招、独立归属和玩家手动控制。
  {
    const g=newDungeon(charStats(hero('mage',0)),'youdu',308,{from:0,done:[],heroic:true});
    const b=g.boss=g.bossU.find(e=>e.mob==='t_taotie');
    b.combat=true;b.combatT=10;g.t=12;g.pullT=10;
    const h=g.heals[0],tank=g.tank,d=g.party.find(u=>u.kind==='bot'&&u.cls==='hunter');
    for(const u of g.party){
      u.x=b.x+90;u.y=b.y;u.target=b.id;u.khCrewXP={t_yong:12,t_taotie:1};
    }
    for(const u of [h,d,tank])u.hp=u.hpMax*.6;
    for(const u of [h,d,tank]){
      khBotBurst(g,u,b,true);eq(khBurstLeft(g,u),0);
      u.khCrewXP.t_taotie=12;
      u.stun=2;khBotBurst(g,u,b,true);eq(khBurstLeft(g,u),0);u.stun=0;
      khBotBurst(g,u,b,true);ok(khBurstLeft(g,u)>0,u.name);
      eq(castSk(g,u,u.sk[7]),'cd');
    }
    eq(khBurstLeft(g),0);eq(castSk(g,g.player,'m_ignite'),'ok');
    for(const u of [h,d,tank,g.player])eq(khBurstKey(g,u),u.sk[7]);
    kill(g,h,b);eq(khBurstLeft(g,h),0);ok(khBurstLeft(g,d)>0);
    raidRespawn(g);
    for(const u of g.party)eq(khBurstLeft(g,u),0);
  }
  // 真实炎弹读条期间开爆发，保留读条、预按、连携，不抢占公共冷却。
  const mage=charStats(hero('mage',null)),g=newDungeon(mage,'ruins',93,{}),u=g.player;
  const e=g.units.find(e=>e.team);u.x=e.x;u.y=e.y+165;u.target=e.id;
  e.combat=true;e.hp=e.hpMax=1e6;g.khBasic=false;g.rnd=()=>.99;
  eq(castSk(g,u,'m_bolt'),'ok');const cast=u.cast,gcd=u.gcd,res=u.res;
  u.stun=1;eq(castSk(g,u,'m_ignite'),'stun');u.stun=0;
  eq(castSk(g,u,'m_ignite'),'ok');eq(u.cast,cast);eq(u.gcd,gcd);eq(u.res,res);
  botAI=mobAI=()=>{};
  for(let i=0;i<75;i++)tickG(g);
  ok(hasBuff(e,'khIgnite',u.id)?.pool>0);eq(g.ev.filter(o=>o.k==='khBurst').length,1);
  retryStage(g);eq(khBurstLeft(g),0);eq(g.khBurst,null);
  const field=newField(mage,'seal',25,{auto:true});
  field.autoOpt={hold:true};tickG(field);eq(khBurstLeft(field),0);
  field.units.find(t=>t.team).combat=true;tickG(field);ok(khBurstLeft(field)>0);
  const raid=newDungeon(mage,'night',17,{auto:true,from:0,done:[]});
  tickG(raid);eq(khBurstLeft(raid),0);
  for(const ps of [arenaSheet(mage),bgSheet(mage)])eq(ps.sk[7],'');
  return '玩家及队友 18 个主修实效、熟练度与多人独立爆发、六职业被动、旧档、真实炎弹、伤害统计、读条与冷却、重整、全自动与对战隔离';
}
const js=readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(js);
const env={assert,document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []}},window:{addEventListener(){}},setInterval(){}};
vm.runInNewContext(js.replace('/* party05-end */',()=> 'globalThis.exercise='+exercise),env,{timeout:30000});
console.log('通过 · '+env.exercise());
