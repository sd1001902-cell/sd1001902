'use strict';
// node tests/suit-v2-melee-test.cjs [index.html]
// 固定种子、零面板暴击和护甲。通过实际技能与伤害入口测试，含副目标、队友及混搭。橙武封存和打开各跑一遍。
// 期望值写满力度的数，再乘 khSuitK 取到的力度 k，改力度表不用改这里。
const {readFileSync}=require('node:fs'),{Script}=require('node:vm'),check=require('node:assert/strict');
const legend=require('./legend-switch.cjs');
function run(){
  loadGame();SND_ON=false;
  const eq=check.equal,ok=check.ok,near=(a,b)=>ok(Math.abs(a-b)<1e-6,a+' != '+b);
  const R=Math.round,both=(n,k)=>R(n*k)+R(n*.5*k);   // 主目标一份、旁边一人半份，各自取整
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
    const k=Array.isArray(tier)?0:khSuitK(key,tier),up=v=>1+v*k;
    return {g,u,s,ally,t,v,cast,time,hurt,auto,exec,bonus,k,up}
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
    const {g,u,t,s,cast,hurt,bonus,k}=room('warrior0',1);
    cast('w_slash');eq(u.res,14);eq(t.threat[u.id],180*1.5*1.25);
    hurt(700);hurt(500);eq(s.gate,2);cast('w_slash');eq(u.hp,8800+R(300*k));
    cast('w_slash');eq(bonus(6),0);
    cast('w_slash');eq(khSuVeilNow(g,u),R(600*k));eq(bonus(6),2*R(180*.85*k))
  }
  {
    const {u,s,t,cast,time,hurt,bonus,k,up}=room('warrior0',2);
    const plate=R(400*k),small=R(100*up(-.05)),big=R(1000*up(-.05)),saved=big-R(big*up(-.16));
    for(let i=0;i<3;i++)cast('w_slash');
    hurt(100);eq(s.plates[0],plate-small);hurt(1000);eq(u.hp,10000-(big-(plate-small)));eq(s.plates.length,2);
    hurt(1000);hurt(1000);eq(s.wall,6);
    hurt(1000);eq(s.saved,saved);ok(Math.abs(t.threat[u.id]-3*180*1.5*1.35)<1e-7,'仇恨不受力度影响');
    time(6);eq(bonus(6),2*R(saved*.6*k))
  }
  {
    const {s,u,ally,cast,hurt,g,k,up}=room('warrior0',3,true);
    cast('w_slash');cast('w_slash');hurt(2000);eq(u.hp,10000-R(2000*up(-.08)*up(-.35)));
    for(let i=0;i<3;i++)cast('w_slash');
    // 第一击不破盾，第二击用完余下的盾再扣血。
    const left=R(1500*k)-R(600*up(-.1));ok(left>0);
    ally.hp=5500;hurt(600,ally);eq(ally.hp,5500);eq(khSuVeilNow(g,ally),left);
    hurt(1500,ally);eq(ally.hp,5500-(R(1500*up(-.1))-left));ok(s.rescued)
  }
  {
    const {s,u,g,t,cast,bonus,k}=room('warrior1',1);
    eq(khSkillCost(g,u,'w_rend'),skv(u,'w_rend','cost')-5);
    eq(khSkillCost(g,u,'w_tear'),10);
    addBuff(t,'sunder',12,{by:u.id,n:5});cast('w_cleave');cast('w_slash');
    eq(hasBuff(t,'sunder',u.id).n,4);eq(u.res,16);eq(bonus(6),R(s.slash*1.5*k));
    for(const n of [2,3]){
      addBuff(t,'sunder',12,{by:u.id,n:5});cast('w_slash');
      eq(hasBuff(t,'sunder',u.id).n,n,'每隔一次崩甲补一层')
    }
  }
  {
    const {s,u,t,v,cast,bonus,k,up}=room('warrior1',2);
    addBuff(t,'sunder',12,{by:u.id,n:5});cast('w_slash');u.crit=1;cast('w_cleave');
    const hit=s.rifts[t.id].hit;near(hit,270*1.4*1.10*up(.2));
    eq(bonus(4),R(hit*1.05*k));
    cast('w_slash',v);eq(bonus(6),0);
    t.x=250;cast('w_slash');eq(bonus(6),R(hit*1.2*k))
  }
  {
    const {s,u,t,cast,bonus,k}=room('warrior1',3);
    cast('w_cleave');eq(s.swords,1);const d=s.giant;
    addBuff(t,'sunder',12,{by:u.id,n:5});cast('w_slash');eq(s.swords,1);
    eq(bonus(6),both(d*2.35,k));
    cast('w_cleave');cast('w_cleave');eq(s.giant,0);cast('w_cleave');ok(s.giant)
  }
  {
    const {g,u,t,cast,auto,bonus,k}=room('warrior2',1);
    const blade=()=>g.led.m[u.id]?.d.w_bloodblade||0;
    cast('w_slash');for(let i=0;i<4;i++)auto();
    g.led.at(u.id,'auto');warOverflow(g,u,t);cast('w_bloodblade');eq(bonus(6),0);
    auto();u.res=0;const had=blade();cast('w_bloodblade');eq(bonus(4),2*R(30*k));eq(bonus(6),R((blade()-had)*.65*k));eq(u.res,8)
  }
  {
    const {g,u,s,t,cast,auto,time,bonus,k,up}=room('warrior2',2,true);
    near(khSuMul(g,u,t,{khSkill:'w_bloodblade'}),up(.22));
    cast('w_bloodblade');time(2);eq(s.wounds[t.id].left,4);
    const w=s.wounds[t.id].tick;near(w,g.led.m[u.id].d.w_bloodblade*.1);
    for(let i=0;i<4;i++)auto();
    eq(s.wounds[t.id].left,4);eq(bonus(6),4*R(w*k)+both(w*10,k));
    cast('w_bloodblade');eq(bonus(4),2*R(w*k)+R(w*4*k))
  }
  {
    const {g,s,u,auto,time,bonus,up}=room('warrior2',3);
    u.crit=1;for(let i=0;i<6;i++)auto();
    eq(s.until,8);eq(s.furyCrit,3);near(KH_V2_MELEE.speed(g,u,s),up(.3));
    auto();eq(s.blood,0);const d=bonus(6);ok(d>0);time(8);ok(bonus(6)>d)
  }
  {
    const a=room('warrior1',1),{s,t,cast}=a;
    cast('w_cleave');ok(s.follow);finish(a);
    ok(s.follow,'斩杀不消耗破阵连斩的重斩强化');
    cast('w_slash');ok(!s.follow);ok(hasBuff(t,'sunder',a.u.id))
  }
  {
    const a=room('warrior1',2),{s,t,u,v,cast,bonus,k,up}=a;
    t.hp=t.hpMax*.25;addBuff(t,'sunder',12,{by:u.id,n:5});
    cast('w_slash');cast('w_cleave');
    const hit=s.rifts[t.id].hit;near(hit,270*1.4*1.10*up(.2)*1.15);
    finish(a,v);eq(bonus(6),0);ok(s.rifts[t.id]);
    finish(a);ok(!s.rifts[t.id]);
    const dmg=both(hit*1.2,k);
    eq(bonus(6),dmg);cast('w_slash');eq(bonus(6),dmg,'裂隙只结算一次')
  }
  {
    const a=room('warrior1',3),{s,u,t,cast,bonus,k,up}=a;
    cast('w_cleave');const hit=s.giant;
    near(khSuMul(a.g,u,t,{khFrom:'w_execute'}),up(.18));
    finish(a);eq(s.giant,0);
    const dmg=both(hit*2.35,k)+R(hit*.6*k);
    eq(bonus(6),dmg);eq(s.cleaves,1);cast('w_slash');eq(bonus(6),dmg)
  }
  {
    const a=room('warrior2',1),{s,auto,bonus,k}=a;
    finish(a);finish(a);eq(s.twin,2);ok(!s.swings);
    auto();auto();auto();eq(s.twin,0);eq(bonus(4),2*R(30*k));eq(s.swings,3)
  }
  {
    const a=room('warrior2',2),{s,t,v,cast,auto,bonus,k}=a;
    cast('w_bloodblade');const w=s.wounds[t.id].tick;finish(a,v);eq(bonus(6),0);
    auto();auto();auto();finish(a);
    eq(s.wounds[t.id].left,6);eq(bonus(6),4*R(w*k)+both(w*10,k));
    eq(s.torn,0,'斩杀触发第四跳喷发后不再递归')
  }
  {
    const a=room('warrior2',3),{u,s,cast}=a;
    u.crit=1;finish(a);eq(s.furyCrit,1);eq(s.blood,1);
    cast('w_bloodblade');eq(s.furyCrit,0)
  }
  // 下面两段断言的是旧橙装和橙武的效果，已由新总线取代，等新橙装的用例接手。段内纯套装的部分移到段后照跑。
  const oldOrange=false;
  // 实际出招同时携带套装、橙装和橙武。只以主目标直伤计算，追加伤害不得继续催发。
  if(oldOrange){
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
  if(oldOrange){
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
    // 猝死斩杀不算普攻，只刷新双刃，追加按每次普攻自己的伤害算。
    const a=room('warrior2',1),{g,u,bonus,auto,k}=a;
    u.stk={id:'fury',n:8,t:8};u.flags.t_critdmg=1;u.khSuddenUntil=g.t+8;
    finish(a);eq(u.res,50);
    eq(bonus(4),0);const first=auto(),second=auto();auto();eq(bonus(4),R(first*.3*k)+R(second*.3*k))
  }
  {
    const {g,s,u,t,cast,time,exec,bonus}=room('rogue0',1);
    eq(khSkillCost(g,u,'r_cut'),skv(u,'r_cut','cost')-4);
    cast('r_cut');time(1);exec(3);eq(u.res,6);eq(s.wounds[t.id],undefined);
    ok(bonus(4)>0&&bonus(6)>0)
  }
  {
    const {s,u,cast,exec,bonus,k,up}=room('rogue0',2),four=R(235*up(.18)*.1*5*k);
    cast('r_cut');cast('r_cut');exec(5);eq(u.res,10);eq(bonus(4),four);
    exec(5);eq(s.spent8,2);eq(bonus(4),four);ok(bonus(6)>0)
  }
  {
    const {s,u,cast,exec,bonus,k,up}=room('rogue0',3),stab=235*up(.18);
    cast('r_phantom');eq(s.open,1);eq(bonus(4),2*R(stab*.6*k));
    exec(5);exec(3);eq(s.open,0);eq(u.res,16);ok(bonus(6)>3*R(stab*.9*k))
  }
  {
    const {g,s,u,t,cast,bonus,k,up}=room('rogue1',1);
    addBuff(t,'poison',10,{n:1,by:45,dps:80});cast('r_cut');eq(u.res,0);
    cast('r_poison');eq(u.res,0);cast('r_cut');cast('r_poison');cast('r_cut');
    eq(s.stings,0);eq(u.res,9);eq(bonus(6),R(60*1.3*up(.12)*3*k));
    eq(hasBuff(t,'poison',u.id).n,2);eq(khSkillCost(g,u,'r_poison'),skv(u,'r_poison','cost')-4)
  }
  {
    const {u,cast,exec,bonus,k,up}=room('rogue1',2);
    u.cds.r_cloud=30;cast('r_cloud');eq(u.cds.r_cloud,28);
    cast('r_poison');exec(1);eq(bonus(4),R(60*up(.16)*.6*k));eq(bonus(6),3*R(98*.45*k))
  }
  {
    const {g,s,u,t,cast,exec,bonus,time,k,up}=room('rogue1',3);
    addBuff(t,'poison',18,{n:1,by:u.id,dps:60,acc:0});cast('r_poison');
    const b=hasBuff(t,'poison',u.id);eq(b.t,18);eq(b.n,3);
    for(let i=0;i<2;i++)dealDmg(g,u,t,b.dps,{raw:1,khPoison:1});ok(!s.fangs);
    for(let i=0;i<2;i++)dealDmg(g,u,t,b.dps,{raw:1,khPoison:1,khPeriodic:'poison'});
    eq(s.fangs,1);time(6);eq(s.raven.left,4);time(2);eq(s.raven.left,3);
    exec(1);eq(s.fangs,0);eq(s.raven,null);eq(bonus(6),4*both(60*1.6*up(.2)*2,k));
    time(5);ok(!s.raven);time(1);ok(s.raven)
  }
  {
    const {s,cast,exec,bonus,k,up}=room('rogue2',1);
    cast('r_step');for(let i=0;i<3;i++)cast('r_cut');
    eq(s.storm,1);eq(bonus(4),3*R(R(98*up(.12))*.25*k));exec(2);eq(s.wind,3);ok(bonus(6)>0)
  }
  {
    const {s,cast,exec,bonus,k,up}=room('rogue2',2);
    exec(5);cast('r_cut');cast('r_cut');cast('r_cut');eq(bonus(4),2*R(R(98*up(.18))*.45*k));
    exec(4);eq(s.spent8,1);eq(bonus(6),2*both(98*up(.18)*1.8,k))
  }
  {
    const {s,u,cast,exec,time,bonus,k,up}=room('rogue2',3,true),wing=both(98*up(.18)*1.65,k);
    cast('r_flurry',null);eq(s.feathers,2);exec(5);eq(s.cells,2);eq(s.feathers,0);
    eq(bonus(6),4*wing);cast('r_cut');eq(u.cp,2);
    exec(1);eq(s.feathers,1);rmBuff(u,'flurry');time(.05);eq(bonus(6),5*wing)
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
    near(KH_V2_MELEE.speed(g,u,s),1+.1*khSuitK('rogue2',1));exec(5);cast('r_cut');exec(5);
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
