'use strict';
// node tests/keystone-save-test.cjs [index.html]。山海秘境的存档：老存档照常读，新字段能存能读、坏数据拦下，换周掉层和周宝箱，路人记录清理时保住秘境熟练。只用内存存档和临时角色。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');

function trial(){
  const monday=new Date(2027,0,4).getTime();
  loadGame();
  KS_ON=true;
  CH=newChar('star','zhong','warrior','存档镇石');
  CH.lv=LV_CAP;CH.qd.q11=1;
  const old=newChar('seal','human','mage','老存档');old.lv=LV_CAP;
  SAVE.chars=[CH,old];SAVE.cur=0;
  // 老存档：没有任何秘境字段，照常校验、存、读
  check.ok(saveGame());
  khCheckImport(JSON.parse(khReadDisk()));
  loadGame();
  check.equal(CH.name,'存档镇石');
  check.equal(CH.keystone,undefined);check.equal(ksScore(CH),0);
  // 新字段：存进去再读出来一样
  const wk=weekKey(Date.now());
  CH.keystone={dg:'liubo',lv:7,wk};
  CH.ksBest={liubo:{lv:7,time:640,inTime:true},ruins:{lv:3,time:1200,inTime:false}};
  CH.ksWeekBest={wk,lv:7};CH.ksChest=null;CH.ksScore=ksScore(CH);
  CH.crewMem={'路人甲':{k:'x',n:3,b:0,g:1,ksm:{liubo_bifang:4}}};
  check.ok(saveGame());
  const disk=JSON.parse(khReadDisk());
  khCheckImport(disk);
  loadGame();
  check.deepEqual(CH.keystone,{dg:'liubo',lv:7,wk});
  check.deepEqual(CH.ksBest.liubo,{lv:7,time:640,inTime:true});
  check.equal(CH.ksScore,ksDgScore(CH.ksBest.liubo,'liubo')+ksDgScore(CH.ksBest.ruins,'ruins'));
  check.ok(ksDgScore(CH.ksBest.ruins,'ruins')<ksDgScore({lv:3,time:1,inTime:true},'ruins'),'超时的成绩要比限时内低');
  check.equal(CH.crewMem['路人甲'].ksm.liubo_bifang,4);
  // 坏数据拦下，提示能看懂
  const bad=[
    c=>{c.keystone={dg:'youdu',lv:5,wk}},
    c=>{c.keystone={dg:'ruins',lv:1,wk}},
    c=>{c.keystone={dg:'ruins',lv:KS_TOP+1,wk}},
    c=>{c.keystone={dg:'ruins',lv:5}},
    c=>{c.ksBest={night:{lv:5,time:1,inTime:true}}},
    c=>{c.ksBest={ruins:{lv:5,time:-1,inTime:true}}},
    c=>{c.ksBest={ruins:{lv:5,time:10,inTime:1}}},
    c=>{c.ksWeekBest={wk,lv:'7'}},
    c=>{c.ksChest={lv:0,wk}},
    c=>{c.ksScore=-3},
    c=>{c.ksChest={lv:8,wk,waiting:[{lv:8,wk}]}},
    c=>{c.ksChest={lv:8,wk,waiting:[{lv:3,wk:1},{lv:3,wk:2},{lv:3,wk:3}]}},
    c=>{c.ksCrown=1},
  ];
  for(const f of bad){
    const s=JSON.parse(JSON.stringify(disk));f(s.chars[0]);
    check.throws(()=>khCheckImport(s),/镇石|秘境/);
  }
  // 换周：镇石掉一层，最低两层；上周最好的一层变成本周宝箱
  check.equal(Date.now(),monday-1);
  clock.now=monday+3600e3;
  ksSync(CH);
  check.deepEqual(CH.keystone,{dg:'liubo',lv:6,wk:weekKey(Date.now())});
  check.deepEqual(CH.ksChest,{lv:7,wk});
  check.equal(CH.ksWeekBest,null);
  ksSync(CH);check.equal(CH.keystone.lv,6,'同一周只掉一次');
  // 宝箱自己挑部位，装等按那一层，开完就没了
  const bag=CH.bag.length;
  check.equal(ksChestOpen(CH,'nope'),null);
  const got=ksChestOpen(CH,'hands');
  check.ok(got && ITEM[got.id].ks && khSlotBase(ITEM[got.id].slot)==='hands' && ITEM[got.id].il===ksIl(7));
  check.equal(CH.bag.length,bag+1);check.equal(CH.ksChest,null);
  check.equal(ksChestOpen(CH,'hands'),null);
  // 老格式与新箱共存，先领较早的，满三只才淘汰。
  CH.ksChest={lv:9,wk:weekKey(monday-1)};CH.ksWeekBest={wk:weekKey(Date.now()),lv:4};
  clock.now=monday+7*864e5+3600e3;ksSync(CH);
  check.deepEqual(ksChests(CH).map(c=>c.lv),[9,4]);
  const prior=CH.bag.slice(),gold=CH.gold;
  CH.bag=Array(BAG_MAX).fill(got.id);
  const blue=ksLootPick(CH,'ruins',3);
  check.equal(ksGive(CH,blue,'ruins'),'hold');
  check.equal(CH.khStash.at(-1).id,blue);
  check.equal(ksChestOpen(CH,'hands').got,'hold');
  check.equal(ksChestOpen(CH,'hands').got,'hold');
  check.equal(CH.gold,gold);check.equal(CH.ksChest,null);
  for(let n=0;n<4;n++){
    CH.ksWeekBest={wk:weekKey(clock.now),lv:n+2};
    clock.now+=7*864e5;ksSync(CH);
  }
  check.deepEqual(ksChests(CH).map(c=>c.lv),[3,4,5]);
  CH.bag=prior;
  // 身上两件橙装跟着这几趟结算一起推进试炼。通用不看主修，核心没有点天赋就不算
  CH.eq.neck='khor_common_warrior';CH.eq.wrist='khor_warrior_1';
  const worn=charStats(CH).flags;check.equal(worn.khOrCom,'warrior');check.equal(worn.khOrange,undefined);
  for(const lv of [16,20,20]){
    const g={ks:{res:{inTime:true,time:60,up:1},lv,dg:'ruins',aff:[],orCom:'warrior'},party:[],player:{flags:worn}};
    const prior=CH.ksCrown;
    const o=ksApply(CH,g,()=>.99);
    check.equal(o.shard,1);check.equal(!!o.crown,!prior&&lv===20);
    check.equal(ksApply(CH,g),null);
  }
  check.deepEqual(CH.khOrTry,{khor_common_warrior:{lv:20,boss:0}});
  check.equal(CH.khOrWeek.n,2);check.equal(CH.khShards,5,'原高层三枚加每周两枚');check.ok(CH.ksCrown);
  CH.keystone.lv=2;clock.now+=7*864e5+3600e3;ksSync(CH);check.equal(CH.keystone.lv,KS_MIN);
  // 镇石装备：背包、身上都能通过校验
  CH.eq.hands=got.id;
  check.ok(saveGame());khCheckImport(JSON.parse(khReadDisk()));loadGame();
  check.equal(CH.eq.hands,got.id);
  check.equal(CH.eq.neck,'khor_common_warrior');check.equal(CH.eq.wrist,'khor_warrior_1');check.deepEqual(CH.khOrTry,{khor_common_warrior:{lv:20,boss:0}});
  // 路人记录超过 160 条时先清没经验的，带秘境熟练的留下
  CH.crewMem={};
  for(let i=0;i<180;i++)CH.crewMem['路人'+i]={k:'x',n:1,b:0,g:0,...(i<30?{ksm:{ruins_taotie:3}}:{})};
  const g=G=newDungeon(charStats(CH),'ruins',3,{auto:true,ks:{lv:2,aff:['taotie']}});
  g.result='win';
  crewAfterRun(g);
  check.ok(Object.keys(CH.crewMem).length<=160+g.party.length);
  for(let i=0;i<30;i++)check.ok(CH.crewMem['路人'+i],'带秘境熟练的路人被清掉了');
  // 不借会长的装备，沿正常收人流程建档。已出现绿装回退的旧会员也按部位补回。
  G=null;
  const W=socWorld(),club=guildNew(CH,'秘境同伴',0,0);
  const veterans=W.P.filter(p=>p.f===CH.fac&&!socInMyGuilds(p.i));
  for(const p of veterans)Object.assign(p,{L:40,g:0});
  KS_SOC.peep.clear();
  const aces=veterans.filter(p=>ksPeep(W,p).score>=1100).sort((a,b)=>socIl(b,40)-socIl(a,40)).slice(0,4);
  check.equal(aces.length,4);
  const initial=aces.map(p=>socIl(p,40));
  for(const p of aces){
    const before=socEq(p,40);
    check.ok(khInviteAccept(CH,p.i));
    check.deepEqual(p.kit.eq,before);
    check.deepEqual(socEq(p,40),before);
    const id='set1_'+p.c+'_hands';
    const kit=p.kit={eq:{...khGuildStarter(p,40),hands:id},log:[{id,slot:'hands',by:'roll'}],seen:[id]};
    const recovered=khBotProfile(CH,p.i,p.n,p.c,p.r,40);
    check.equal(recovered.kit.log.length,1);
    check.equal(recovered.kit.eq.hands,id);
    for(const s of SLOTS.filter(k=>k!=='hands'))check.equal(recovered.kit.eq[s],before[s]);
    check.ok(kit===p.kit,'浏览不写回');
    check.deepEqual(khGuildKit(p,40).eq,recovered.kit.eq);
    const ks=ksPeep(W,p),old=ks.practice;
    ks.practice=2;check.deepEqual(socEq(p,40),recovered.kit.eq,'跨周实绩下降不能脱装');
    ks.practice=old;
  }
  // 四位旅人从借装起步，40 把真实入场和结算（不模拟耗时战斗）。含坐车与重读。
  const members=[null,['青藤','priest'],['小卯','mage'],['黄钟','hunter'],['点墨','rogue']];
  CH.meetStone={pickKS:0,ks_0:members.map(row=>row&&{...crewPerson(...row),sp:botTree(row[1],row[0])})};
  // 借装只在秘境有效。无掉落仍记录跟队、限时与保底，个人初装和旧套装都不能被临时装备覆盖。
  {
    const previous=CH.khCrewGear;CH.khCrewGear={};
    const run=G=newDungeon(charStats(CH),'ruins',10,{ks:{lv:8}});
    check.ok(meetApply(run));
    const team=run.party.slice(1),personal=u=>khBotProfile(CH,u.soc,u.name,u.cls,u.race,40);
    const initial=team.map(u=>personal(u).kit.eq);
    for(const [i,u] of team.entries()){
      check.ok(u.ksLoan&&u.soc===undefined);
      check.ok(u.il>=46&&khGuildIl(initial[i])<46)
    }
    for(let n=1;n<=3;n++){
      check.equal(ksCrewDrops(CH,run,8,true,()=>.99).length,0);
      for(const [i,u] of team.entries()){
        const {kit}=personal(u);
        check.deepEqual(kit.eq,initial[i]);check.equal(kit.log.length,0);
        check.equal(kit.path.runs,n);check.equal(kit.path.dry,n);check.equal(kit.path.best,8);
        check.deepEqual(khGuildOutfit(CH.meetStone.ks_0[i+1],40).eq,initial[i])
      }
    }
    const awards=ksCrewDrops(CH,run,8,true,()=>.99);check.ok(awards.length>0);
    for(const x of awards){
      const i=team.findIndex(u=>u.name===x.name),{kit}=personal(team[i]);
      check.ok(x.pity);check.equal(kit.path.dry,0);check.equal(kit.log.length,1);
      check.equal(kit.log[0].old,initial[i][x.slot]);
      check.deepEqual(kit.eq,{...initial[i],[x.slot]:x.id})
    }
    // 旧装备平均已过 46，但仍有低装等的格子。第一格新饰品与第二格借装同名，另一格应补不同款。
    const mage=team[1],{key}=personal(mage),borrow=heroEq(mage);
    const old={...borrow,hands:'set1_mage_hands',chest:'set1_mage_chest',
      weapon:borrow.weapon.replace(/_ks46$/,'_ks59'),trinket:borrow.trinket2.replace(/_ks46$/,'_ks48'),trinket2:initial[1].trinket2};
    check.ok(khGuildIl(old)>46);CH.khCrewGear[key]={lv:40,eq:{...old},log:[]};
    const temp=khBotProfile(CH,undefined,mage.name,mage.cls,mage.race,40,null,true).kit.eq;
    check.deepEqual(temp,{...old,trinket2:borrow.trinket});
    check.equal(ksCrewDrops(CH,{ks:run.ks,party:[mage]},8,true,()=>.99).length,0);
    check.deepEqual(personal(mage).kit.eq,old);
    if(previous)CH.khCrewGear=previous;else delete CH.khCrewGear;
    G=null;
  }
  const rolls=mkRng(921),beforeSize=khSerialize(SAVE).length;
  let gear,grants=0;const progression=[];
  for(let i=0;i<40;i++){
    const dg=KS_DG[i%KS_DG.length],lv=4+Math.floor(i/3),own=i%2===0;
    const run=G=newDungeon(charStats(CH),dg,10+i,{ks:{lv}});
    check.ok(meetApply(run));
    const team=run.party.slice(1),after=team.map(u=>u.il);
    check.equal(team.length,4);
    if(i%20===0)progression.push(after);
    for(const [j,u] of team.entries()){
      if(gear)check.ok(u.il>=gear[j]);
      check.deepEqual(heroEq(u),khGuildOutfit(CH.meetStone.ks_0[j+1],40,true).eq);
    }
    run.ks.own=own;run.ks.res={inTime:true,time:120,up:1};
    const out=ksApply(CH,run,rolls);
    check.equal(out.crew.length,new Set(out.crew.map(x=>x.name)).size);
    check.equal(ksApply(CH,run),null);
    for(const x of out.crew){
      check.ok(x.il>x.old);
      check.equal(x.il,ksIl(ksLootLv(lv,false)));
      check.equal(ITEM[x.id].ks,dg);
    }
    grants+=out.crew.length;
    gear=team.map((u,j)=>{
      const kit=khBotProfile(CH,u.soc,u.name,u.cls,u.race,40,null,true).kit;
      const p=CH.meetStone.ks_0[j+1],role=roleOf(u);
      const il=khGuildOutfit(p,40,true).il;
      // 原装和实穿橙装分别对比。换下的个人装备仍可升级，不能被临时橙装写回。
      check.ok(il>=after[j]&&kit.log.length<=6);
      check.ok(khGuildIl(kit.eq)>=khGuildIl(u.gear.guildBase.eq));
      check.ok(!Object.values(kit.eq).some(khIsOrange));
      const score=eq=>khGuildEffect(p,40,eq,role,p.sp).score;
      check.ok(score(kit.eq)+1e-8>=score(u.gear.guildBase.eq),'借装后职责评分倒退 '+u.name+' 第 '+(i+1)+' 趟');
      return il;
    });
    check.ok(saveGame());khCheckImport(JSON.parse(khReadDisk()));
    if(i%10===9){G=null;loadGame()}
  }
  progression.push(gear);
  check.ok(grants>30&&gear.every(il=>il>46));
  const growth=khSerialize(SAVE).length-beforeSize;
  check.ok(growth<35000,'存档不应按局累积');
  const snap=JSON.parse(khReadDisk()),member=Object.values(snap.chars[snap.cur].khCrewGear)[0];
  member.log[0].layer=30;check.throws(()=>khCheckImport(snap),/伙伴秘境/);
  console.log('入会前后',initial,'固定队0/20/40把',progression,'收获',grants,'整档增量',growth);
  // 别的角色不受影响
  check.equal(SAVE.chars[1].keystone,undefined);
}

const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到 05 程序');
const disk=new Map([['kh_party05_tut_raid','1'],['kh_party05_tut_night','4']]);
const clock={now:new Date(2027,0,4).getTime()-1};
const math=Object.create(Math);
let seed=83;
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={
  check:assert,clock,console,Math:math,
  Date:class extends Date{
    constructor(...args){super(...(args.length?args:[clock.now]))}
    static now(){return clock.now}
  },
  performance:{now:()=>0},window:{addEventListener(){}},setInterval(){},
  document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}}},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}
};
new Script(js.replace('/* party05-end */',()=>'('+trial.toString()+')();'),{filename:file})
  .runInNewContext(env,{timeout:60000});
console.log('通过 · 山海秘境存档：老档照读、新字段存读、坏数据拦截、换周掉层与周宝箱、路人清理保留秘境熟练');
