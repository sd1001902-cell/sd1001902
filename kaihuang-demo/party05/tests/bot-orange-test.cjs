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

  // 一、资格：满级、平均装等到 50，按上场主修给那一系的橙装。不到线、不满级都没有。
  check.equal(KH_BOT_ORANGE_IL,50);
  let specs=0;
  for(const c of CLS_LIST){
    const high=gear(c,2),low=gear(c,1),green=khGuildStarter({c,n:'样板'+c,r:'human',f:'seal'},40);
    check.ok(khGuildIl(high)>=50,c+' 整身 T2 应到 50，实际 '+khGuildIl(high));
    check.ok(khGuildIl(low)<50&&khGuildIl(green)<50,c+' T1、绿装应低于 50');
    for(let ti=0;ti<3;ti++){
      const id=khBotOrange(c,40,high,ti);
      check.equal(id,khOrangeId(c,ti));check.deepEqual(ITEM[id].khOrange,{cls:c,ti});
      check.equal(khBotOrange(c,39,high,ti),'');
      check.equal(khBotOrange(c,40,low,ti),'');check.equal(khBotOrange(c,40,green,ti),'');
      check.equal(khBotOrange(c,40,null,ti),'');check.equal(khBotOrange(c,40,high,3),'');
      specs++;
    }
    // 名单上的橙色小字：队友不到线不标，到线写这一系核心橙装的名字。自己按身上正在生效的写，没穿就不写。
    const tag=khBotOrangeTag({n:'样板'+c,c,r:'human',eq:high,sp:1},40);
    check.ok(tag.includes(ITEM[khOrangeId(c,1)].n)&&tag.includes(QCOL[4])&&!tag.includes('<b'));
    check.equal(khBotOrangeTag({n:'样板'+c,c,r:'human',eq:low,sp:1},40),'');
    check.equal(khBotOrangeTag({self:true,c,eq:high,sp:1},40),'');
  }
  check.equal(specs,18);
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
    const key=khCrewKey(p.n,p.c,p.r),kit={lv:40,eq,log:[],seen:[]};
    (CH.khCrewGear||={})[key]=kit;
    const u={kind:'bot',name:p.n,cls:p.c,race:p.r,fac:p.f,lv:40,tree:2,flags:{khBranch:3},
      role:'dps',alive:true,hp:400,hpMax:800,crit:.1,armor:.2,gear:{eq}};
    const saved=JSON.stringify(kit);
    khGuildBind(u);
    check.equal(u.flags.khOrange,'warrior2');check.equal(u.flags.khOrT,1);check.ok(!('khOrCom' in u.flags),'队友没有通用橙装');
    check.equal(u.il,khGuildIl(eq));check.equal(JSON.stringify(kit),saved);
    check.ok(!Object.values(u.gear.eq).some(id=>ITEM[id]?.khOrange),'橙装不占队友的部位');
    const stats=[u.pow,u.hpMax,u.crit,u.armor];
    u.tree=1;u.flags.khBranch=2;khGuildBind(u,true);
    check.equal(u.flags.khOrange,'warrior1');
    u.tree=0;u.flags.khBranch=1;u.role='tank';khGuildBind(u,true);
    check.equal(u.flags.khOrange,'warrior0');
    u.tree=2;u.flags.khBranch=3;u.role='dps';khGuildBind(u,true);
    check.deepEqual([u.pow,u.hpMax,u.crit,u.armor],stats);
    CH.khCrewGear[key]={lv:40,eq:gear('warrior',1),log:[],seen:[]};
    khGuildBind(u,true);
    check.ok(!('khOrange' in u.flags)&&!('khOrT' in u.flags),'装等不到 50 应摘掉橙装标记');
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

  // 游猎·蛇母毒囊：陷阱留毒沼，按秒跳伤害，记在队友自己的橙装名下。
  const hunter=mate('hunter',2,-40);
  check.equal(hunter.kind,'bot');check.ok(khOrReady(G,hunter));
  hit(hunter,'h_bomb',1000);
  check.equal(hunter.khOr.list.length,1);
  roll(4);
  check.ok(book(hunter).khor_hunter_2>0,'队友的毒沼没有伤害');
  check.ok(!book(me).khor_hunter_2&&!book(me).khor_mage_1,'队友的橙装伤害记到了玩家头上');

  // 淬毒·金蚕蛊：两名刺客各攒各的蛊卵，一个人处决只破自己的。
  const r1=mate('rogue',1,-60),r2=mate('rogue',1,-80);
  const flat={raw:1,nocrit:1};      // 不吃护甲、不暴击，好核对比例
  hit(r1,'r_poison',400,{...flat,khPoison:1});hit(r2,'r_poison',1000,{...flat,khPoison:1});
  const egg1=khOrEgg(boss,r1),egg2=khOrEgg(boss,r2);
  check.ok(egg1>0&&Math.abs(egg2/egg1-2.5)<1e-6,'两名刺客的蛊卵应分开存');
  hit(r1,'r_exec',500,{...flat,melee:1});
  check.equal(khOrEgg(boss,r1),0);check.equal(khOrEgg(boss,r2),egg2);
  check.ok(Math.abs(book(r1).khor_rogue_1-egg1)<=1&&!book(r2).khor_rogue_1);

  // 咒·魂灯：两名牧师的魂火分开数，满 20 缕各炸各的。
  const p1=mate('priest',2,-100),p2=mate('priest',2,-120);
  for(let i=0;i<19;i++)hit(p1,'p_sear',100,{...flat,khPeriodic:'sear'});
  for(let i=0;i<7;i++)hit(p2,'p_sear',100,{...flat,khPeriodic:'sear'});
  check.equal(khOrLamp(boss,p1),19);check.equal(khOrLamp(boss,p2),7);
  const lit=boss.khOrLamps[p1.id].sum;
  hit(p1,'p_sear',100,{...flat,khPeriodic:'sear'});
  check.equal(khOrLamp(boss,p1),0);check.equal(khOrLamp(boss,p2),7);
  check.ok(Math.abs(book(p1).khor_priest_2-lit/19*20*.26)<=1&&!book(p2).khor_priest_2);

  // 铁壁·玄武背甲：挨打的是队友，龟甲浮在队友身上，不算到玩家身上。
  const tank=mate('warrior',0,40);
  dealDmg(G,boss,tank,50,{});dealDmg(G,boss,tank,50,{});
  check.equal(tank.khOr.n,2);check.ok(!me.khOr||me.khOr.key==='mage1');

  // 惩戒·金甲神将令：三印审判召神将，每三秒砸一下。
  const pal=mate('paladin',2,-140);
  addBuff(boss,'seal',10,{n:3,by:pal.id});
  hit(pal,'pl_strike',600,{melee:1});hit(pal,'pl_judge',900);
  check.ok(pal.khOr.guard?.until>G.t);
  roll(4);
  check.ok(book(pal).khor_paladin_2>0,'队友的神将没有出手');

  // 圣疗·金乌之卵：队友的溢出治疗也存进自己的金乌。
  const holy=mate('paladin',1,-160);
  ledRun(G,holy,'pl_light',healU,null,[G,holy,tank,5000,1],0);      // raw 的治疗不存
  check.ok(!(holy.khOr?.sum>0));
  tank.hp=tank.hpMax-10;
  ledRun(G,holy,'pl_light',healU,null,[G,holy,tank,400],0);
  check.ok(holy.khOr.sum>0,'队友圣疗的溢出没有存进金乌');

  // 护佑·金钟残片：队友挂的庇护结束，三成化成金莲飞给另一个人。
  const ward=mate('priest',1,-180);
  tank.shield=600;tank.hp=tank.hpMax;hunter.hp=1;
  ev(G,{k:'sk',u:ward.id,id:'p_ward',t:tank.id});
  check.equal(tank.khOrWBy,ward.id);
  tank.shield=100;wardEnd(G,tank);
  const got=G.party.find(v=>v.khOrShBy===ward.id&&v.khOrSh>0);
  check.ok(got&&got!==tank&&got.khOrSh===150,'金莲应为挡下 500 的三成');

  // 玩家自己的寒髓照常攒，队友的进度不混进来。
  for(let i=0;i<4;i++)hit(me,'m_ice',1000,{...flat,khFrom:'m_ice'});
  check.equal(me.khOr.key,'mage1');check.equal(me.khOr.n,4);check.ok(me.khOr.sum>0);

  // 资格之外：倒地的、敌方的、竞技场里的都不生效；团灭清掉所有人的进度。
  const foe=mate('mage',2,200);foe.team=1;
  check.ok(!khOrReady(G,foe));
  tank.alive=false;check.ok(!khOrReady(G,tank));tank.alive=true;
  const kind=G.kind;G.kind='arena';check.ok(!khOrReady(G,hunter)&&!khOrReady(G,me));G.kind=kind;
  ev(G,{k:'wipe'});
  check.ok(G.party.every(u=>!u.khOr));

  // 队友攒层数不报事件；触发那一下才报，画面只留一小团光。
  G.ev.length=0;
  khOrPulse(G,hunter,boss,'charge',2);check.equal(G.ev.length,0);
  khOrPulse(G,me,me,'charge',2);check.equal(G.ev.length,1);
  khOrPulse(G,hunter,boss,'swamp');check.equal(G.ev[1].u,hunter.id);

  console.log('通过 · 18 主修队友橙装资格与名单标记、绑定不改装备记录、换主修与掉档、八种效果由队友触发并各自记账、同主修互不相扰、敌方与竞技场不生效');
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(js,'未找到游戏入口');
const disk=new Map(),context={
  check,console,window:{addEventListener(){}},document:{head:{insertAdjacentHTML(){}},querySelectorAll:()=>[]},setInterval(){},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}
};
new Script(js.replace('/* party05-end */',()=>'('+run.toString()+')();'),{filename:file}).runInNewContext(context,{timeout:20000});
