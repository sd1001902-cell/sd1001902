'use strict';
// node tests/suit-v2-melee-test.cjs [index.html]
// 固定种子、零面板暴击和护甲。通过实际技能与伤害入口测试，含副目标、队友及混搭。橙武封存和打开各跑一遍。
const {readFileSync}=require('node:fs'),{Script}=require('node:vm'),check=require('node:assert/strict');
const legend=require('./legend-switch.cjs');
function run(){
  loadGame();SND_ON=false;
  const eq=check.equal,ok=check.ok;
  function room(key,tier,bot=false){
    const g=baseG('dungeon',123,{});g.pull=true;g.calm=0;g.rnd=()=>.99;
    const cls=key.slice(0,-1),ti=+key.at(-1),c=Array.isArray(tier)?tier:[0,0,0,0];
    if(!Array.isArray(tier))c[tier]=6;
    const flags={khBranch:ti+1};
    khApplySets({flags},{},c);
    const ally=mkUnit(g,{cls:'priest',kind:bot?'pc':'bot',hp:10000,hpMax:10000,sk:[],x:-55});
    const u=mkUnit(g,{kind:bot?'bot':'pc',cls,role:key==='warrior0'?'tank':'dps',lv:40,sk:Object.keys(SK),
      hp:10000,hpMax:10000,resMax:100,flags,face:0});
    g.player=bot?ally:u;g.party.push(u,ally);
    const foe=x=>mkUnit(g,{kind:'mob',team:1,hp:1e8,hpMax:1e8,combat:true,face:0,x,threat:{}});
    const t=foe(38),v=foe(66);
    g.boss=t;u.target=t.id;
    if(ti===1&&cls==='warrior')Object.assign(flags,{sunder:1,t_shatter:1,t_sweep:1,t_sunder5:2});
    if(ti===1&&cls==='rogue')flags.t_poisonstack=2;
    if(ti===2&&cls==='rogue')flags.t_windblade=1;
    tal2Init(g,u,{});khSuTick(g,u);
    const s=u.khSu;
    const cast=(id,target=t)=>{doSkill(g,u,id,target);khOrFlush(g)};
    const time=dt=>{g.t+=dt;khSuTick(g,u);khOrFlush(g)};
    const hurt=(n,target=u)=>dealDmg(g,t,target,n,{raw:1});
    const auto=()=>dealDmg(g,u,t,100,{melee:1,phys:1,khFrom:'auto',khAuto:1});
    const exec=n=>{u.cp=n;cast('r_exec')};
    const bonus=n=>g.led.m[u.id]?.d['khsu'+n]||0;
    eq(s.key,key);
    return {g,u,s,ally,t,v,cast,time,hurt,auto,exec,bonus}
  }
  function finish({g,u,t},target=t){
    // 一次真实按键。每组按需预置怒气与目标，返回独立战报中的斩杀直伤。
    u.target=target.id;target.hp=target.hpMax*.25;
    const direct=()=>g.led.m[u.id]?.d.w_execute||0,prior=direct();
    g.tick+=30;g.t+=1;u.gcd=0;u.res=50;
    eq(castSk(g,u,'w_rend',true),'ok');eq(u.actId,'w_execute');khOrFlush(g);
    ok(direct()>prior);return direct()-prior
  }
  {
    const {g,u,t,s,cast,hurt,bonus}=room('warrior0',1);
    cast('w_slash');eq(u.res,14);eq(t.threat[u.id],180*1.5*1.25);
    hurt(700);hurt(500);eq(s.gate,2);cast('w_slash');eq(u.hp,9100);
    cast('w_slash');eq(bonus(6),0);
    cast('w_slash');eq(khSuVeilNow(g,u),600);eq(bonus(6),306)
  }
  {
    const {u,s,t,cast,time,hurt,bonus}=room('warrior0',2);
    for(let i=0;i<3;i++)cast('w_slash');
    hurt(100);eq(s.plates[0],305);hurt(1000);eq(u.hp,9355);eq(s.plates.length,2);
    hurt(1000);hurt(1000);eq(s.wall,6);
    hurt(1000);eq(s.saved,152);ok(Math.abs(t.threat[u.id]-3*180*1.5*1.35)<1e-7);
    time(6);eq(bonus(6),2*Math.round(152*.6))
  }
  {
    const {s,u,ally,cast,hurt,g}=room('warrior0',3,true);
    cast('w_slash');cast('w_slash');hurt(2000);eq(u.hp,10000-1196);
    for(let i=0;i<3;i++)cast('w_slash');
    ally.hp=5500;hurt(1000,ally);eq(ally.hp,5500);eq(khSuVeilNow(g,ally),600);
    hurt(1500,ally);eq(ally.hp,4750);ok(s.rescued)
  }
  {
    const {s,u,g,t,cast,bonus}=room('warrior1',1);
    eq(khSkillCost(g,u,'w_rend'),skv(u,'w_rend','cost')-5);
    eq(khSkillCost(g,u,'w_tear'),10);
    addBuff(t,'sunder',12,{by:u.id,n:5});cast('w_cleave');cast('w_slash');
    eq(hasBuff(t,'sunder',u.id).n,4);eq(u.res,16);eq(bonus(6),Math.round(s.slash*1.5))
  }
  {
    const {s,u,t,v,cast,bonus}=room('warrior1',2);
    addBuff(t,'sunder',12,{by:u.id,n:5});cast('w_slash');u.crit=1;cast('w_cleave');
    const hit=s.rifts[t.id].hit;ok(Math.abs(hit-270*1.4*1.10*1.20)<1e-6);
    eq(bonus(4),Math.round(.45*hit));
    cast('w_slash',v);eq(bonus(6),0);
    t.x=250;cast('w_slash');eq(bonus(6),Math.round(hit*1.8))
  }
  {
    const {s,u,t,cast,bonus}=room('warrior1',3);
    cast('w_cleave');eq(s.swords,1);const d=s.giant;
    addBuff(t,'sunder',12,{by:u.id,n:5});cast('w_slash');eq(s.swords,1);
    eq(bonus(6),Math.round(d*3.2)+Math.round(d*1.6));
    cast('w_cleave');cast('w_cleave');eq(s.giant,0);cast('w_cleave');ok(s.giant)
  }
  {
    const {g,u,t,cast,auto,bonus}=room('warrior2',1);
    cast('w_slash');for(let i=0;i<4;i++)auto();
    g.led.at(u.id,'auto');warOverflow(g,u,t);cast('w_bloodblade');eq(bonus(6),0);
    auto();u.res=0;cast('w_bloodblade');eq(bonus(4),60);eq(bonus(6),111);eq(u.res,8)
  }
  {
    const {s,t,cast,auto,time,bonus}=room('warrior2',2,true);
    cast('w_bloodblade');time(2);eq(s.wounds[t.id].left,4);
    for(let i=0;i<4;i++)auto();
    eq(s.wounds[t.id].left,4);eq(bonus(6),4*21+207+104);
    cast('w_bloodblade');eq(bonus(4),42+83)
  }
  {
    const {g,s,u,auto,time,bonus}=room('warrior2',3);
    u.crit=1;for(let i=0;i<6;i++)auto();
    eq(s.until,8);eq(s.furyCrit,3);eq(KH_V2_MELEE.speed(g,u,s),1.4);
    auto();eq(s.blood,0);const d=bonus(6);ok(d>0);time(8);ok(bonus(6)>d)
  }
  {
    const a=room('warrior1',1),{s,t,cast}=a;
    cast('w_cleave');ok(s.follow);finish(a);
    ok(s.follow,'斩杀不消耗破阵连斩的重斩强化');
    cast('w_slash');ok(!s.follow);ok(hasBuff(t,'sunder',a.u.id))
  }
  {
    const a=room('warrior1',2),{s,t,u,v,cast,bonus}=a;
    t.hp=t.hpMax*.25;addBuff(t,'sunder',12,{by:u.id,n:5});
    cast('w_slash');cast('w_cleave');
    const hit=s.rifts[t.id].hit;ok(Math.abs(hit-270*1.4*1.10*1.20*1.15)<1e-6);
    finish(a,v);eq(bonus(6),0);ok(s.rifts[t.id]);
    finish(a);ok(!s.rifts[t.id]);
    const dmg=Math.round(hit*1.8)+Math.round(hit*.9);
    eq(bonus(6),dmg);cast('w_slash');eq(bonus(6),dmg,'裂隙只结算一次')
  }
  {
    const a=room('warrior1',3),{s,u,t,cast,bonus}=a;
    cast('w_cleave');const hit=s.giant;
    eq(khSuMul(a.g,u,t,{khFrom:'w_execute'}),1.18);
    finish(a);eq(s.giant,0);
    const dmg=Math.round(hit*3.2)+Math.round(hit*1.6)+Math.round(hit*.8);
    eq(bonus(6),dmg);eq(s.cleaves,1);cast('w_slash');eq(bonus(6),dmg)
  }
  {
    const a=room('warrior2',1),{s,auto,bonus}=a;
    finish(a);finish(a);eq(s.twin,2);ok(!s.swings);
    auto();auto();auto();eq(s.twin,0);eq(bonus(4),60);eq(s.swings,3)
  }
  {
    const a=room('warrior2',2),{s,t,v,cast,auto,bonus}=a;
    cast('w_bloodblade');finish(a,v);eq(bonus(6),0);
    auto();auto();auto();finish(a);
    eq(s.wounds[t.id].left,6);eq(bonus(6),4*21+207+104);
    eq(s.torn,0,'斩杀触发第四跳喷发后不再递归')
  }
  {
    const a=room('warrior2',3),{u,s,cast}=a;
    u.crit=1;finish(a);eq(s.furyCrit,1);eq(s.blood,1);
    cast('w_bloodblade');eq(s.furyCrit,0)
  }
  // 实际出招同时携带套装、橙装和橙武。只以主目标直伤计算，追加伤害不得继续催发。
  {
    const a=room('warrior1',3),{g,u,t,v,cast,bonus}=a;
    Object.assign(u.flags,{khOrange:'warrior1',khLegend:'warrior',khForm:'warrior1',khWeapon:KH_LEGEND.warrior});
    const damage=id=>g.led.m[u.id]?.d[id]||0,orange=()=>damage(khOrangeId('warrior',1));
    const weapon=()=>damage(u.flags.khWeapon);
    cast('w_cleave');cast('w_cleave');cast('w_cleave');ok(u.khOr.ready);
    addBuff(t,'sunder',12,{by:u.id,n:3});
    addBuff(t,'w_tear',15,{by:u.id,n:1});addBuff(t,'w_deep',6,{by:v.id,n:3});
    finish(a);eq(orange(),0,'别人的重伤不能触发刑天战纹');ok(bonus(6)>0);
    addBuff(t,'w_deep',6,{by:u.id,n:3});
    const old=weapon(),hit=finish(a);eq(orange(),Math.round(hit*.1));
    eq(weapon()-old,KH_LEGEND_ON?Math.round(hit*.3)+Math.round(hit*.15):0,'封存时带着标记也没有追加伤害');
    ok(u.khOr.ready,'斩杀保留已就绪的开天');
    g.tick++;cast('w_cleave');ok(!u.khOr.ready);eq(u.khOr.n,0);
    const after=orange();ok(after>Math.round(hit*.1));
    g.tick++;dealDmg(g,u,t,200,{melee:1,phys:1,khFrom:'w_execute',khPeriodic:'w_deep'});
    khOrFlush(g);eq(orange(),after,'持续伤害不触发刑天战纹')
  }
  {
    const a=room('warrior2',1),{g,u,t,bonus,auto}=a;
    u.flags.khOrange='warrior2';u.stk={id:'fury',n:8,t:8};
    u.flags.t_critdmg=1;u.khSuddenUntil=g.t+8;
    const hit=finish(a);eq(u.res,50);
    // 直线穿透主目标和前方的另一名交战敌人。斩杀只刷新 T1 双刃，不算普攻。
    eq(g.led.m[u.id].d[khOrangeId('warrior',2)],2*Math.round(hit*.16));
    eq(bonus(4),0);const first=auto(),second=auto();auto();eq(bonus(4),Math.round(first*.3)+Math.round(second*.3));
    eq(g.ev.filter(e=>e.k==='khOr'&&e.kind==='wave'&&e.t===t.id).length,1)
  }
  {
    const {g,s,u,t,cast,time,exec,bonus}=room('rogue0',1);
    eq(khSkillCost(g,u,'r_cut'),skv(u,'r_cut','cost')-4);
    cast('r_cut');time(1);exec(3);eq(u.res,6);eq(s.wounds[t.id],undefined);
    ok(bonus(4)>0&&bonus(6)>0)
  }
  {
    const {s,u,cast,exec,bonus}=room('rogue0',2);
    cast('r_cut');cast('r_cut');exec(5);eq(u.res,10);eq(bonus(4),139);
    exec(5);eq(s.spent8,2);eq(bonus(4),139);ok(bonus(6)>0)
  }
  {
    const {s,u,cast,exec,bonus}=room('rogue0',3);
    cast('r_phantom');eq(s.open,1);eq(bonus(4),2*166);
    exec(5);exec(3);eq(s.open,0);eq(u.res,16);ok(bonus(6)>3*249)
  }
  {
    const {g,s,u,t,cast,bonus}=room('rogue1',1);
    addBuff(t,'poison',10,{n:1,by:45,dps:80});cast('r_cut');eq(u.res,0);
    cast('r_poison');eq(u.res,0);cast('r_cut');cast('r_poison');cast('r_cut');
    eq(s.stings,0);eq(u.res,9);eq(bonus(6),Math.round(60*1.3*1.12*3));
    eq(hasBuff(t,'poison',u.id).n,2);eq(khSkillCost(g,u,'r_poison'),skv(u,'r_poison','cost')-4)
  }
  {
    const {u,cast,exec,bonus}=room('rogue1',2);
    u.cds.r_cloud=30;cast('r_cloud');eq(u.cds.r_cloud,28);
    cast('r_poison');exec(1);eq(bonus(4),42);eq(bonus(6),3*44)
  }
  {
    const {g,s,u,t,cast,exec,bonus,time}=room('rogue1',3);
    addBuff(t,'poison',18,{n:1,by:u.id,dps:60,acc:0});cast('r_poison');
    const b=hasBuff(t,'poison',u.id);eq(b.t,18);eq(b.n,3);
    for(let i=0;i<2;i++)dealDmg(g,u,t,b.dps,{raw:1,khPoison:1});ok(!s.fangs);
    for(let i=0;i<2;i++)dealDmg(g,u,t,b.dps,{raw:1,khPoison:1,khPeriodic:'poison'});
    eq(s.fangs,1);time(6);eq(s.raven.left,4);time(2);eq(s.raven.left,3);
    exec(1);eq(s.fangs,0);eq(s.raven,null);eq(bonus(6),4*(230+115));
    time(5);ok(!s.raven);time(1);ok(s.raven)
  }
  {
    const {s,cast,exec,bonus}=room('rogue2',1);
    cast('r_step');for(let i=0;i<3;i++)cast('r_cut');
    eq(s.storm,1);eq(bonus(4),3*28);exec(2);eq(s.wind,3);ok(bonus(6)>0)
  }
  {
    const {s,cast,exec,bonus}=room('rogue2',2);
    exec(5);cast('r_cut');cast('r_cut');cast('r_cut');eq(bonus(4),2*52);
    exec(4);eq(s.spent8,1);eq(bonus(6),2*(208+104))
  }
  {
    const {s,u,cast,exec,time,bonus}=room('rogue2',3,true);
    cast('r_flurry',null);eq(s.feathers,2);exec(5);eq(s.cells,2);eq(s.feathers,0);
    eq(bonus(6),4*(191+95));cast('r_cut');eq(u.cp,2);
    exec(1);eq(s.feathers,1);rmBuff(u,'flurry');time(.05);eq(bonus(6),5*(191+95))
  }
  // 四件可以留裂隙和追加断岳，只有六件才能在下一记重斩时落柱。
  for(const counts of [[0,0,4,0],[0,2,4,0],[0,0,4,2],[0,0,5,1]]){
    const {u,t,s,cast,bonus}=room('warrior1',counts);
    addBuff(t,'sunder',12,{by:u.id,n:5});cast('w_slash');cast('w_cleave');
    ok(s.rifts?.[t.id]);ok(bonus(4)>0);
    cast('w_slash');eq(bonus(6),0,'未集齐 T2 六件不能引爆裂隙')
  }
  // 六个近战主修、全部 4+2 组合，连续打出本系核心技能，不应结算六件收益。
  for(const key of ['warrior0','warrior1','warrior2','rogue0','rogue1','rogue2']){
    for(const four of [1,2,3])for(const two of [1,2,3]){
      if(four===two)continue;
      const counts=[0,0,0,0];counts[four]=4;counts[two]=2;
      const {u,t,cast,auto,hurt,time,exec,bonus,s}=room(key,counts);
      for(let i=0;i<8;i++){
        switch(key){
          case 'warrior0':cast('w_slash');hurt(450);break;
          case 'warrior1':addBuff(t,'sunder',12,{by:u.id,n:5});cast('w_slash');cast('w_cleave');break;
          case 'warrior2':cast('w_slash');cast('w_bloodblade');auto();auto();break;
          case 'rogue0':cast('r_phantom');cast('r_cut');exec(5);break;
          case 'rogue1':cast('r_cloud');cast('r_poison');cast('r_cut');exec(5);break;
          case 'rogue2':cast('r_flurry',null);cast('r_step');cast('r_cut');exec(5);break
        }
        time(1)
      }
      time(10);
      eq(bonus(6),0,key+' 混穿 '+counts.join('/'));
      ok(!s.mountain&&!s.wall&&!s.until&&!s.raven)
    }
  }
  {
    const {g,u,s,cast,exec,bonus}=room('rogue2',[0,2,4,0]);
    eq(KH_V2_MELEE.speed(g,u,s),1.1);exec(5);cast('r_cut');exec(5);
    ok(bonus(4)>0);eq(bonus(6),0);eq(s.wind,undefined)
  }
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(js,'未找到游戏入口');
const context={check,console,window:{addEventListener(){}},performance:{now:()=>0},setInterval(){},requestAnimationFrame(){},
  document:{head:{insertAdjacentHTML(){}},querySelector:()=>({querySelectorAll(){return []},classList:{add(){},remove(){},toggle(){}}}),querySelectorAll:()=>[]},
  localStorage:{getItem:()=>null,setItem(){},removeItem(){}}};
for(const on of [false,true])new Script(legend(js,on).replace('/* party05-end */',()=> '('+run.toString()+')();'),{filename:file}).runInNewContext(context,{timeout:60000});
console.log('通过 · 战士和刺客 18 套触发、伤害、资源、减伤与混穿');
