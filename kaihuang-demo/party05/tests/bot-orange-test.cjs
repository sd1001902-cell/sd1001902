'use strict';
// node tests/bot-orange-test.cjs [index.html]。电脑队友的核心橙装：资格、绑定、战斗触发、同主修互不相扰。只读本地入口，全部用临时角色。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const check=require('node:assert/strict');

function run(){
  loadGame();SND_ON=false;
  const ch=newChar('seal','human','mage','测试队长');ch.lv=40;lvLearn(ch);addChar(ch);CH=ch;
  const armor=c=>({cloth:0,leather:1,plate:2})[CLS[c].at];
  // 整身普通 T2：九件套装加五件天倾墟散件，装等 50 以上；T1 套装配满级绿装的散件到不了 50。
  function gear(c,tier){
    const p={c,n:'样板'+c,r:'human',f:'seal'},eq=khGuildStarter(p,40),who={cls:c,lv:40,eq};
    const extra=tier===2?{wrist:'k6_tq_chiyou_wrist_'+armor(c),neck:'k6_tq_gonggong_neck_0',back:'k6_tq_chiyou_back_0',ring2:'q8_ring',trinket2:'q8_trk'}:{};
    for(const slot of SLOTS){
      const id=extra[slot]||'set'+tier+'_'+c+'_'+slot;
      if(ITEM[id]&&khCanSlot(who,ITEM[id],slot))eq[slot]=id;
    }
    return eq;
  }

  // 一、资格：满级、记着核心橙，按上场主修给那一系的橙装。没有、不满级都不给。旧版只记了五趟的照给一件。
  const path={core:1,n:60};check.equal(khCrewProgress({path:{runs:5,n:15}}).core,0);check.equal(khCrewProgress({path:{runs:5}}).core,1);check.equal(khCrewProgress({path}).core,1);
  let specs=0;
  for(const c of CLS_ALL){
    const high=gear(c,2),low=gear(c,1),green=khGuildStarter({c,n:'样板'+c,r:'human',f:'seal'},40);
    check.ok(khGuildIl(high)>=50,c+' 整身 T2 应到 50，实际 '+khGuildIl(high));
    check.ok(khGuildIl(low)<50&&khGuildIl(green)<50,c+' T1、绿装应低于 50');
    for(let ti=0;ti<TREE[c].length;ti++){
      const id=khBotOrange(c,40,high,ti,path);check.equal(khBotOrange(c,40,high,ti),'');check.equal(khBotOrange(c,40,low,ti,path),id);
      check.equal(id,khOrangeId(c,ti));check.deepEqual(ITEM[id].khOrange,{cls:c,ti});
      check.equal(khBotOrange(c,39,high,ti,path),'');
      check.equal(khBotOrange(c,40,low,ti),'');check.equal(khBotOrange(c,40,green,ti),'');
      check.equal(khBotOrange(c,40,null,ti),'');check.equal(khBotOrange(c,40,high,3,path),'');
      specs++;
    }
    // 名单上的橙色小字：队友不到线不标，到线写这一系核心橙装的名字。自己按身上正在生效的写，没穿就不写。
    const tag=khBotOrangeTag({n:'样板'+c,c,r:'human',eq:high,path,sp:1},40);
    check.ok(tag.includes(ITEM[khOrangeId(c,1)].n)&&tag.includes(QCOL[4])&&!tag.includes('<b'));
    check.equal(khBotOrangeTag({n:'样板'+c,c,r:'human',eq:low,sp:1},40),'');
    check.equal(khBotOrangeTag({self:true,c,eq:high,path,sp:1},40),'');
  }
  check.equal(specs,20);
  {
    // 自己列出核心、通用两件，队友只有核心
    const me=newChar('seal','human','mage','双橙');me.lv=40;
    for(const t of TREE.mage[2].t)while(talSpent(me,2)<5&&talAdd(me,t.id)){}
    check.ok(khMainSet(me,2));me.eq={ring:'khor_mage_2',wrist:'khor_common_mage'};CH=me;
    const tag=khBotOrangeTag({self:true,c:'mage'},40);
    check.ok(tag.includes(ITEM.khor_mage_2.n)&&tag.includes(ITEM.khor_common_mage.n));
    delete me.eq.ring;check.ok(!khBotOrangeTag({self:true,c:'mage'},40).includes(ITEM.khor_mage_2.n));
    CH=ch;
  }

  // 二、绑定：只加标记，不动装备记录、装等和面板；换主修换成另一件；装备掉到线下就摘掉。
  {
    const p={c:'warrior',n:'先锋',r:'human',f:'seal'},eq=gear('warrior',2);
    const key=khCrewKey(p.n,p.c,p.r),kit={lv:40,eq,path,log:[],seen:[]};
    (CH.khCrewGear||={})[key]=kit;
    const u={kind:'bot',name:p.n,cls:p.c,race:p.r,fac:p.f,lv:40,tree:2,flags:{khBranch:3},
      role:'dps',alive:true,hp:400,hpMax:800,crit:.1,armor:.2,gear:{eq}};
    const saved=JSON.stringify(kit);
    khGuildBind(u);
    check.equal(u.flags.khOrange,'warrior2');check.equal(u.flags.khOrT,1);check.ok(!('khOrCom' in u.flags),'队友没有通用橙装');
    check.equal(u.il,khGuildIl(u.gear.eq));check.deepEqual(u.gear.guildBase.eq,eq);check.equal(JSON.stringify(kit),saved);
    check.deepEqual(Object.values(u.gear.eq).filter(id=>ITEM[id]?.khOrange),[khOrangeId('warrior',2)],'橙装必须实穿且只占一格');
    const stats=[u.pow,u.hpMax,u.crit,u.armor];
    u.tree=1;u.flags.khBranch=2;khGuildBind(u,true);
    check.equal(u.flags.khOrange,'warrior1');
    u.tree=0;u.flags.khBranch=1;u.role='tank';khGuildBind(u,true);
    check.equal(u.flags.khOrange,'warrior0');
    u.tree=2;u.flags.khBranch=3;u.role='dps';khGuildBind(u,true);
    check.deepEqual([u.pow,u.hpMax,u.crit,u.armor],stats);
    CH.khCrewGear[key]={lv:40,eq:gear('warrior',1),log:[],seen:[]};
    khGuildBind(u,true);
    check.ok(!('khOrange' in u.flags)&&!('khOrT' in u.flags),'未达通关门槛应摘掉橙装标记');
    // 不满级的队友即使借到高装等也没有。
    CH.khCrewGear[key]=kit;u.lv=39;khGuildBind(u,true);
    check.ok(!u.flags.khOrange);
    u.lv=40;
  }

  // 三、战斗：队友自己触发、自己记账，玩家和队友、两名同主修的队友互不相扰。
  G=baseG('dungeon',77,{});
  const me=mkHero(G,{...charStats(CH),flags:{...charStats(CH).flags,khOrange:'mage1',khOrT:1}},0,0,true);
  const mate=(cls,ti,x)=>{
    const c=newChar('seal','human',cls,'友'+cls+ti+x);c.lv=40;lvLearn(c);
    const st=charStats(c);st.flags={...st.flags,khOrange:cls+ti,khOrT:1};
    return mkHero(G,st,x,0,false);
  };
  const boss=mkMob(G,'bibi',40,108,15);boss.combat=true;boss.hp=boss.hpMax=1e8;
  const book=u=>ledOf(G.led,u.id).d,hit=(u,k,v,o)=>ledRun(G,u,k,dealDmg,null,[G,u,boss,v,o||{}],0);
  const roll=sec=>{for(let i=0;i<sec*10;i++){G.t+=.1;khOrTick(G)}};
  check.ok(khOrReady(G,me));
  // 放一招：先问出手倍数，打一下（可不打），再报放完。每件效果的细节在 orange2-<职业>-test.cjs。
  const flat={raw:1,nocrit:1};      // 不吃护甲、不暴击，好核对比例
  const act=(u,id,v=0,o={},t=boss)=>{
    const k=khOrBefore(G,u,id,t);
    if(v)hit(u,id,v,{...flat,khFrom:id,khSkill:id,...o});
    khOrCall(G,u,'after',id,t);khOrFlush(G);return k
  };

  // 猎人：精准的瞄射只让自己的贯日早好，游猎的游击冷却减半，都不动玩家。
  const h0=mate('hunter',0,-40),h2=mate('hunter',2,-50);
  check.equal(h0.kind,'bot');check.ok(khOrReady(G,h0));
  h0.cds.h_focus=h2.cds.h_focus=30;act(h0,'h_aim',1000);
  check.deepEqual([h0.cds.h_focus,h2.cds.h_focus],[28,30]);
  check.equal(khOrCd(G,h2,'h_gale'),skv(h2,'h_gale','cd')/2);check.equal(khOrCd(G,h0,'h_gale'),skv(h0,'h_gale','cd'));

  // 奇袭：两名刺客，谁影步谁的处决更疼，用掉就没有。
  const r1=mate('rogue',0,-60),r2=mate('rogue',0,-80);
  act(r1,'r_step');check.deepEqual([act(r2,'r_exec'),act(r1,'r_exec'),act(r1,'r_exec')],[1,1.5,1]);

  // 咒：两名牧师的焚魄次数分开数。
  const p1=mate('priest',2,-100),p2=mate('priest',2,-120);
  roll(.1);check.deepEqual([p1.khOr.n,p2.khOr.n],[2,2]);
  act(p1,'p_soulburn');check.deepEqual([p1.khOr.n,p2.khOr.n],[1,2]);

  // 铁壁：盾击打中，队友自己的铁壁早 3 秒好。
  const tank=mate('warrior',0,40);
  tank.cds.w_wall=30;me.cds.w_wall=30;act(tank,'w_bash',800,{raw:0,melee:1});
  check.deepEqual([tank.cds.w_wall,me.cds.w_wall],[27,30]);delete me.cds.w_wall;

  // 惩戒：审判之后的神圣风暴更疼。
  const pal=mate('paladin',2,-140);
  check.deepEqual([act(pal,'pl_judge',900),act(pal,'pl_storm',900)],[1,1.5]);

  // 圣疗：裁决打中后自己的治疗变多，别人的不变。
  const holy=mate('paladin',1,-160),ward=mate('priest',1,-180);
  const cure=u=>{tank.hp=1;ledRun(G,u,'pl_light',healU,null,[G,u,tank,400],0);return tank.hp-1};
  const base=cure(holy),other=cure(ward);
  act(holy,'pl_strike',500);
  check.ok(Math.abs(cure(holy)/base-1.25)<.02);check.equal(cure(ward),other);

  // 护佑：给谁挂过庇护，圣击打中时谁回血，记在牧师的橙装名下。
  khOrBefore(G,ward,'p_ward',tank);
  Object.assign(tank,{shield:600,shieldT:8,shU:ward.id,shK:'p_ward'});khOrCall(G,ward,'after','p_ward',tank);
  tank.hp=h0.hp=1;act(ward,'p_smite',1000);
  check.ok(tank.hp>300&&h0.hp===1);check.ok(ledOf(G.led,ward.id).h.khor_priest_1>0);
  tank.shield=0;

  // 玩家自己的寒髓照常攒，队友的进度不混进来，队友的橙装也没记到玩家头上。
  for(let i=0;i<4;i++)act(me,'m_ice');
  check.equal(me.khOr.key,'mage1');check.equal(me.khOr.n,4);
  check.ok(!Object.keys(book(me)).some(k=>k.startsWith('khor_')));

  // 资格之外：倒地的、敌方的、竞技场里的都不生效；团灭清掉所有人的进度。
  const foe=mate('mage',2,200);foe.team=1;
  check.ok(!khOrReady(G,foe));
  tank.alive=false;check.ok(!khOrReady(G,tank));tank.alive=true;
  const kind=G.kind;G.kind='arena';check.ok(!khOrReady(G,h0)&&!khOrReady(G,me));G.kind=kind;
  ev(G,{k:'wipe'});
  check.ok(G.party.every(u=>!u.khOr));

  // 队友攒层数不报事件；触发那一下才报，画面只留一小团光。
  G.ev.length=0;
  khOrPulse(G,h0,boss,'charge',2);check.equal(G.ev.length,0);
  khOrPulse(G,me,me,'charge',2);check.equal(G.ev.length,1);
  khOrPulse(G,h0,boss,'howl');check.equal(G.ev[1].u,h0.id);

  console.log('通过 · 20 主修队友橙装资格与名单标记、绑定不改装备记录、换主修与掉档、七种效果由队友触发并各自记账、同主修互不相扰、敌方与竞技场不生效');
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(js,'未找到游戏入口');
const disk=new Map(),context={
  check,console,window:{addEventListener(){}},document:{head:{insertAdjacentHTML(){}},querySelectorAll:()=>[]},setInterval(){},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}
};
new Script(js.replace('/* party05-end */',()=>'('+run.toString()+')();'),{filename:file}).runInNewContext(context,{timeout:20000});
