'use strict';
// node tests/crew-mend-test.cjs index.html。队友进本前、团灭后自费修满装备，耐久到处看得到。每次创建独立内存角色。
const sandbox=require('./world-sandbox.cjs');
async function run(){
  Math.random=MRND=mkRng(2702);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;paintLook=()=>{};
  const ch=newChar('seal','human','mage','修甲');
  ch.lv=40;ch.gold=5000;assert(addChar(ch));
  const r=khGearRepair,market=khEco.get('market');
  socWorld();assert(await market.prepare(),'集市账本');
  // 补位换成世界居民，和集合石招来的人一样走社交编号。
  const person=u=>SAVE.soc.P[u.soc],seat=socialParty;
  socialParty=g=>{
    seat(g);const used=new Set();
    for(const u of g.party){
      if(u.kind!=='bot')continue;
      const i=SAVE.soc.P.findIndex((p,k)=>p.c===u.cls&&!used.has(k)&&khGuildPerson(k,p.n,p.c)===p&&socLv(SAVE.soc,p,socNow())>=LV_CAP);
      if(i<0)continue;
      used.add(i);const p=SAVE.soc.P[i];u.soc=i;u.name=p.n;u.race=p.r;khGuildBind(u)
    }
  };
  const shown=()=>$('#pbody').innerHTML;
  enterDungeon('ruins');
  assert.equal(G.kind,'dungeon');
  const bots=G.party.filter(u=>u.kind==='bot');
  assert.equal(bots.length,4);
  const known=bots.filter(u=>person(u));
  assert(known.length>=2,'队里要有世界居民');
  // 连灭十七次的样子：每死一次全身掉六点，直到归零，绿字全没。
  const before=new Map(known.map(u=>[u,{crit:u.crit,sec:JSON.stringify(u.sec.rating)}]));
  for(let i=0;i<17;i++)for(const u of known){u.alive=true;u.hp=u.hpMax;kill(G,u,null)}
  for(const u of known){
    const w=r.crewWear(u);
    assert.equal(w.min,0,u.name);assert(w.off>0);
<<<<<<< HEAD
    assert(u.crit<before.get(u).crit,'归零后暴击要掉');
    u.alive=true;u.hp=u.hpMax
  }
=======
    u.alive=true;u.hp=u.hpMax
  }
  assert(known.some(u=>u.crit<before.get(u).crit||JSON.stringify(u.sec.rating)!==before.get(u).sec),'归零后绿字要失效');
>>>>>>> origin/main
  // 看得到：队友卡、装备页、全队耐久。
  const broke=known[0];
  openCrewCard(broke);assert(shown().includes('耐久<b>0</b>'),shown().slice(0,900));
  openCrewGear(broke);assert(shown().includes('耐久 0 · 绿字失效'));
  let back=0;assert(khTeamWear(()=>back++));
  assert(shown().includes(esc(broke.name))&&/\d+ 件归零/.test(shown())&&shown().includes('（你）'));
  $('#pbtns').children[0].onclick();assert.equal(back,1);
  crewResume();
  // 团灭：每人自己付钱，付不起的也修好，绝不扣成负数。
  const ledger=()=>SAVE.khMarket?.people;
  const purse=u=>ledger()?.[person(u).i]?.gold;
  if(ledger()){
    const poor=known[1],i=person(poor).i;
    SAVE.khMarket={...SAVE.khMarket,people:SAVE.khMarket.people.map((p,k)=>k===i?{...p,gold:7}:k===person(broke).i?{...p,gold:9000}:p)}
  }
  const cash=new Map(known.map(u=>[u,purse(u)])),mine=ch.gold;
  const due=new Map(known.map(u=>[u,r.quoteResident(person(u).i).cost]));
  for(const u of G.party)u.alive=false;
  G.state='wipe';G.ev=[{k:'wipe'}];metaEvents();G.ev=[];
  assert.equal(G.khMend?.n,known.length);assert.equal(G.khMend.off,known.length);assert.equal(G.khMend.low,0);
  let paid=0;
  for(const u of known){
    assert.equal(r.crewWear(u).min,100,u.name);
    assert.equal(JSON.stringify(u.sec.rating),before.get(u).sec,'绿字要回来');assert.equal(u.crit,before.get(u).crit);
    if(cash.get(u)!==undefined){
      const fee=Math.min(cash.get(u),due.get(u));paid+=fee;
      assert.equal(purse(u),cash.get(u)-fee,u.name)
    }
  }
  assert.equal(G.khMend.cost,paid);assert.equal(ch.gold,mine,'不动真人的钱');
  assert(khMendLine(G).includes(known.length+' 人'));assert.equal(khMendLine({}),'');
  assert(r.validWorld(SAVE));
  assert.equal(r.mendParty(G),null,'修满以后不再收费');
  assert.equal(r.mendParty({...G}),null,'旧场景不收费');
  // 老存档里已经坏掉的：下次一进门就修好。
  for(const u of known)for(let i=0;i<17;i++){u.alive=true;G.state='play';kill(G,u,null)}
  const names=known.map(u=>person(u));
  assert(names.every(p=>Object.values(p.khWear).some(a=>!a.dur)));
  PEND=null;enterDungeon('ruins');
  for(const u of G.party.filter(u=>u.kind==='bot'&&person(u)))assert.equal(r.crewWear(u).min,100,u.name+' 进门要修满');
  // 手动撤退重来不报团灭，也要修。
  const hurt=()=>{for(const u of G.party)if(u.kind==='bot'&&person(u))for(let i=0;i<17;i++){u.alive=true;u.hp=u.hpMax;G.state='play';kill(G,u,null)}for(const u of G.party){u.alive=true;u.hp=u.hpMax}};
  hurt();assert(G.party.some(u=>u.kind==='bot'&&r.crewWear(u).min===0));
  khRegroup();
  for(const u of G.party.filter(u=>u.kind==='bot'))assert.equal(r.crewWear(u).min,100,'撤退重来也要修');
  // 中途换进来的人，带着坏装备也先修好再开打，别人的不动。
  hurt();const swap=G.party.find(u=>u.kind==='bot'&&person(u)),mate=G.party.find(u=>u!==swap&&u.kind==='bot'&&person(u));
  const spot=SAVE.soc.P.findIndex((p,k)=>p.c===swap.cls&&!G.party.some(u=>u.soc===k)&&khGuildPerson(k,p.n,p.c)===p&&socLv(SAVE.soc,p,socNow())>=LV_CAP);
  if(spot>=0){
    const p=SAVE.soc.P[spot],eq=socEq(p,LV_CAP);p.khWear=Object.fromEntries(Object.entries(eq).filter(([,id])=>id).map(([k,id])=>[k,{id,dur:0,wearMs:0}]));
    crewJoin(G,swap,{m:{id:p.i,n:p.n,c:p.c,r:p.r,x:.5}});
    assert.equal(r.crewWear(swap).min,100,'换进来的人要修满');assert.equal(r.crewWear(mate).min,0,'别人的等团灭或机器人')
  }
  // 秘境进场走同一个口子。
  assert(ksLaunch.toString().includes('khGearRepair.mendParty(G)'));
  console.log('通过 · 队友 '+known.length+' 人归零后团灭自修、进门自修、钱不够不扣负、绿字复原，队友卡、装备页和全队耐久都看得到，账本'+(ledger()?'已联测':'未建'))
}
sandbox(run).catch(e=>{console.error(e);process.exitCode=1});
