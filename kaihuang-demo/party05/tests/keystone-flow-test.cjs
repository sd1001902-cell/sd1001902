'use strict';
// node tests/keystone-flow-test.cjs [index.html]。山海秘境第一期：开关、掉镇石、词缀轮换、层数缩放、镇压度、封门、团灭不刷怪、结算。只用内存存档和临时角色。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');

function exercise(){
  loadGame();
  const make=(name,cls='mage')=>{
    const ch=newChar('star','zhong',cls,name);
    ch.lv=LV_CAP; ch.qd.q11=1; ch.eq={weapon:KH_LEGEND[cls]};
    for(const part of KH_WEAVE_PARTS.filter(Boolean)) ch.eq[part]='set'+KH_TIERS.at(-1)+'_'+cls+'_'+part;
    return ch;
  };
  CH=make('镇石试跑');SAVE.chars=[CH];SAVE.cur=0;
  const ps=charStats(CH);

  // 开关：线上默认开；用 ?ks=0 关掉以后满级通关也不掉镇石
  check.equal(KS_ON,true,'线上默认打开');KS_ON=false;
  const fake={kind:'dungeon',dgId:'ruins',result:'win'};
  check.equal(ksAfterNormal(CH,fake),null);
  check.equal(CH.keystone,undefined);
  KS_ON=true;
  const low=newChar('star','zhong','mage','未满级');low.lv=LV_CAP-1;
  check.equal(ksAfterNormal(low,fake),null);
  check.equal(ksAfterNormal(CH,{...fake,ks:{}}),null,'带镇石的本不另掉');
  check.equal(ksAfterNormal(CH,{...fake,raid:1}),null);
  const key=ksAfterNormal(CH,fake);
  check.ok(key && KS_DG.includes(key.dg) && key.lv===KS_MIN && key.wk===weekKey(Date.now()));
  check.equal(ksAfterNormal(CH,fake),null,'一人只有一块');

  // 词缀：两层起一个本周词缀，五层起加一个难词缀，十层的赛季词缀第一期留空
  const seen=new Set(), hard=new Set();
  for(let w=0;w<8;w++){
    const t=Date.UTC(2027,0,4)+w*6048e5;
    const a2=ksAffixes(2,t), a5=ksAffixes(5,t), a12=ksAffixes(12,t);
    check.equal(a2.length,1);check.ok(KS_WEEK.includes(a2[0]));
    check.equal(a5.length,2);check.equal(a5[0],a2[0]);check.ok(KS_HARD.includes(a5[1]));
    check.deepEqual(a12,a5);
    seen.add(a2[0]);hard.add(a5[1]);
  }
  check.equal(seen.size,4);check.equal(hard.size,2);
  check.equal(ksSeason(ksWeekN()),null);

  // 层数缩放：血量每层按 twLevelHp 涨、伤害每层乘 grow，五个本各自有限时
  const g2=newDungeon(ps,'xiong',7,{auto:true,ks:{lv:2}}), g6=newDungeon(ps,'xiong',7,{auto:true,ks:{lv:6}}), hg=twLevelHp(KS_MIN+1)/twLevelHp(KS_MIN),ratio=1.069**3*1.05;
  check.ok(hg>1&&hg<=KH_KEYSTONE.grow,'血量每层涨得不比伤害快');
  check.ok(Math.abs(g6.hpT/g2.hpT-ratio)<1e-9);
  check.ok(Math.abs(g6.ks.dmgK/g2.ks.dmgK-KH_KEYSTONE.grow**4)<1e-9);
  check.ok(Math.abs(g6.ks.sc-ratio)<1e-9&&Math.abs(ksNeedK(g6)-1/Math.sqrt(ratio))<1e-9,'打够多少血的门槛按层数开根号涨');
  check.equal(ksNeedK(newDungeon(ps,'xiong',7,{})),1,'普通本门槛不变');
  const hp=g=>g.units.filter(u=>u.team===1).map(u=>u.hpMax);
  // 6 层小怪在原曲线上叠加 5 至 10 层的第一档插值，2 层不变。
  const [lo,hi]=[5,10].map(lv=>TW_PRESSURE.find(row=>row[0]===lv)[1]),extra=lo+(hi-lo)/5;
  check.ok(lo>=1&&hi>lo);check.equal(twPressure(2)[1],1);
  check.ok(Math.abs(twPressure(6)[1]-extra)<1e-9);
  hp(g6).forEach((v,i)=>check.ok(Math.abs(v/hp(g2)[i]-ratio*extra)<.001,'第 '+i+' 只怪血量没按层数涨'));
  check.equal(g2.dg.lv,LV_CAP);check.ok(!DUNGEON.xiong.ks,'不改原来的五人本');
  for(const id of KS_DG)check.ok(ksLimit(id)>0);

  // 五个本两层各跑一次：镇压度满了才进最后一区，通关结算
  KS_DG.forEach((id,i)=>{
    const g=G=newDungeon(ps,id,991,{auto:true,ks:{lv:2,aff:[KS_WEEK[i%4]]}}), K=g.ks, q=g.tw;
    check.ok(q&&rooms.length===11,id+" 未启用十一分区长图");
    let wipes=0, deaths=0, entered=-1;
    const clears=[],visited=new Set();
    for(let n=0;n<120000 && !g.result;n++){
      tickG(g);
      visited.add(q.where);
      if(q.front===10 && entered<0)entered=K.sup;
      for(const e of g.ev){if(e.k==='ksDeath')deaths++;if(e.k==='clear')clears.push(e.boss)}
      if(g.state==='wipe'){wipes++;retryStage(g)}
      if(n%60===0)check.ok(g.units.every(u=>[u.x,u.y,u.hp].every(Number.isFinite)),id+' 数值异常');
      g.ev.length=0;
    }
    check.equal(g.result,'win',id+' 两层没打通');
    check.ok(K.done && K.res,id+' 没出结算');
    check.ok(entered>=KS_NEED,id+' 镇压度不够就进了最后一区');
    check.equal(K.sup,KS_NEED);
    check.equal(visited.size,rooms.length,id+' 漏掉分区');
    const score=groups.reduce((n,s,i)=>n+(q.beaten[i]?s[3]:0),0);
    check.equal(Math.min(score,KS_NEED),K.sup,id+' 按已击杀怪组结算镇压');
    check.equal(!!q.beaten[groups.length-1],true,id+' 击败尾王才通关');
    check.equal(K.deaths,deaths);
    check.ok(Math.abs(K.res.time-(g.t-K.t0+KS_DEATH_S*K.deaths))<.5,id+' 计时没算上倒地加时');
    check.equal(K.res.inTime,K.res.time<=K.limit);
    check.equal(K.res.up,ksUp(K.res.time,K.limit));
    check.deepEqual(clears,[1,3,4].map(i=>DUNGEON[id].stages[i].boss),id+' 每位首领恰好结算一次');
    console.log(id,'两层',Math.round(K.res.time),'/',K.limit,'秒','镇压度',K.sup,'倒地',K.deaths,'团灭',wipes,'分区',visited.size,'词缀',K.aff.join(','));
  });

  // 即使镇压已满，首领一、破墙和首领二也必须依次通过。
  for(const id of KS_DG){
    const g=G=newDungeon(ps,id,5,{auto:true,ks:{lv:2}}), q=g.tw;
    check.ok(twChoose(g,5,id==='ruins'?9:10));
    check.equal(groups.filter(s=>!s.extra).reduce((n,s)=>n+s[3],0),KS_NEED,id+' 主路镇压');
    check.equal(groups.filter(s=>s.extra).reduce((n,s)=>n+s[3],0),2000,id+' 可选镇压');
    for(const room of [3,7,10]){
      const i=groups.findIndex(s=>s[0]===room);
      check.ok(i>=0&&twRequired(i)&&!groups[i][3]&&!groups[i].extra,id+' 首领应必打且不提供镇压');
      check.equal(groups.filter(s=>s[0]===room).length,1,id+' 首领区无额外怪组');
    }
    const closed=()=>{
      check.equal(twRoomGoal(g,10),-1);
      check.equal(twFind(g,...rooms[10].at),-1);
    };
    g.ks.sup=KS_NEED;twOpenRoad(g);
    check.equal(q.front,3);closed();
    q.beaten[groups.findIndex(s=>s[0]===3)]=true;
    if(id==='ruins'){
      twOpenRoad(g);
      check.equal(q.front,5);closed();
      q.beaten[groups.findIndex(s=>s[0]===5&&s.pack===1)]=true;
    }
    twOpenRoad(g);
    check.equal(q.front,7);closed();
    check.equal(twRoomGoal(g,8),-1);
    check.equal(twFind(g,...rooms[8].at),-1);
    check.equal(twNextPack(g),groups.findIndex(s=>s[0]===7));
    q.beaten[groups.findIndex(s=>s[0]===7)]=true;
    g.ks.sup=KS_NEED-1;twOpenRoad(g);
    check.equal(q.front,9);closed();
    g.ks.sup++;twOpenRoad(g);
    check.equal(q.front,10);
    check.ok(twRoomGoal(g,10)>=0&&twFind(g,...rooms[10].at)>=0);
  }

  // 团灭：回本区入口，计时不停，已打掉的小怪不再刷，首领照常回满
  {
    const g=G=newDungeon(ps,'xiong',33,{auto:true,ks:{lv:2}}), K=g.ks;
    let n=0;
    while(n++<40000 && !Object.keys(K.dead).length)tickG(g),g.ev.length=0;
    const dead=Object.keys(K.dead), t=g.t, d0=K.deaths;
    check.ok(dead.length);
    for(const u of g.party)if(u.alive)kill(g,u,null);
    for(let i=0;i<300 && g.state!=='wipe';i++)tickG(g),g.ev.length=0;
    check.equal(g.state,'wipe');
    check.equal(K.deaths,d0+g.party.filter(u=>!u.alive).length);
    retryStage(g);
    check.ok(g.t>=t,'计时被重置');
    check.ok(!g.units.some(u=>u.team===1 && u.alive && dead.includes(u.ksKey)),'打掉的小怪又刷出来了');
    check.equal(g.state,'play');
  }

  // 结算写存档：成绩、秘境分、镇石升层换本、给一件镇石装备、队友熟练
  {
    const ch=make('结算试跑');SAVE.chars.push(ch);
    const prev=CH;CH=ch;
    ch.keystone={dg:'ruins',lv:4,wk:weekKey(Date.now())};
    const g=G=newDungeon(charStats(ch),'ruins',9,{auto:true,ks:{lv:4}});
    g.ks.done=true;g.ks.res={time:g.ks.limit*.5,inTime:true,up:3,limit:g.ks.limit,deaths:0,sup:KS_NEED};
    const bag=ch.bag.length, out=ksApply(ch,g);
    check.ok(out && out.best && out.score1>out.score0 && ch.ksScore===out.score1);
    check.equal(ch.keystone.lv,7);check.ok(KS_DG.includes(ch.keystone.dg));
    check.deepEqual(ch.ksWeekBest,{wk:weekKey(Date.now()),lv:4});
    check.ok(out.item && ITEM[out.item].ks==='ruins' && ITEM[out.item].il===ksIl(4) && ch.bag.length===bag+1);
    check.ok(canUse(ch.cls,ITEM[out.item]));
    check.ok(out.learn>0);
    const bot=g.party.find(u=>u.kind==='bot');
    check.equal(ch.crewMem[bot.name].ksm['ruins_'+g.ks.aff[0]],2);
    check.equal(ksApply(ch,g),null,'同一趟只结算一次');
    // 超时：掉一层，奖励低一档，成绩只在更好时覆盖
    const g2=G=newDungeon(charStats(ch),ch.keystone.dg,9,{auto:true,ks:{lv:7}});
    g2.ks.done=true;g2.ks.res={time:g2.ks.limit*1.2,inTime:false,up:-1,limit:g2.ks.limit,deaths:3,sup:KS_NEED};
    const o2=ksApply(ch,g2);
    check.equal(ch.keystone.lv,6);
    check.equal(ITEM[o2.item].il,ksIl(6));
    // 放弃：自己的镇石掉一层，最低两层
    const g3=G=newDungeon(charStats(ch),ch.keystone.dg,9,{auto:true,ks:{lv:6}});
    check.equal(ksAbandon(ch,g3),true);check.equal(ch.keystone.lv,5);
    check.equal(ksAbandon(ch,g3),false,'放弃只算一次');
    ch.keystone.lv=2;
    const g4=G=newDungeon(charStats(ch),ch.keystone.dg,9,{auto:true,ks:{lv:2}});
    ksAbandon(ch,g4);check.equal(ch.keystone.lv,KS_MIN);
    // 跟别人的队：自己的镇石不变
    const before={...ch.keystone};
    const g5=G=newDungeon(charStats(ch),'tiangui',9,{auto:true,ks:{lv:9,own:false}});
    g5.ks.done=true;g5.ks.res={time:100,inTime:true,up:3,limit:g5.ks.limit,deaths:0,sup:KS_NEED};
    ksApply(ch,g5);check.deepEqual(ch.keystone,before);
    check.equal(ch.ksBest.tiangui.lv,9);
    CH=prev;
  }

  // 奖励档位：15 层封顶，超时低一档，两到四层蓝色，五层起紫色
  check.equal(ksLootLv(20,false),15);check.equal(ksLootLv(15,true),14);check.equal(ksLootLv(2,true),2);
  for(const dg of KS_DG)for(const base of KS_BASE[dg]){
    check.equal(ITEM[ksItemId(base,2)].q,2);check.equal(ITEM[ksItemId(base,10)].q,3);
    check.ok(ITEM[ksItemId(base,15)].il>ITEM[base].il);
    check.ok(!ITEM[ksItemId(base,15)].setTier && !ITEM[ksItemId(base,15)].legend);
  }
  // 秘境里坦克对小怪仇恨加五成（首领不加、别人不加）；普通五人本不加
  {
    const g=newDungeon(ps,'xiong',5,{auto:true,ks:{lv:2,aff:['taotie']}}), t=g.tank, m=g.units.find(e=>e.team===1&&e.kind==='mob'), o=g.party.find(u=>roleOf(u)!=='tank');
    check.ok(t&&m&&o);check.equal(ksThrK(g,t,m),KS_TANK.thr);check.equal(ksThrK(g,t,{kind:'boss'}),1);check.equal(ksThrK(g,o,m),1);
    const n=newDungeon(ps,'xiong',5,{auto:true}), nm=n.units.find(e=>e.team===1&&e.kind==='mob');
    engage(g,m,t);engage(n,nm,n.tank);m.threat={};nm.threat={};
    // 两边坦克不是同一个人，先除掉各自的实际伤害和仇恨系数再比。
    const a=dealDmg(g,t,m,100,{raw:1,nocrit:1}),b=dealDmg(n,n.tank,nm,100,{raw:1,nocrit:1});check.ok(a>0&&b>0);
    check.ok(Math.abs(m.threat[t.id]/a/t.thr/(nm.threat[n.tank.id]/b/n.tank.thr)-KS_TANK.thr)<.02,'秘境坦克同样伤害仇恨多五成');
    G=null;
  }
  // 镇石装备不进图鉴散件、不进路人随机外观
  check.ok(!Object.values(ITEM).some(it=>it.ks && (it.heroic || it.khRare)));
}

const file=process.argv[2]||'index.html';
const js=require('./linear-trail.cjs')(file).match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到 05 程序');
const disk=new Map(), localStorage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)};
const math=Object.create(Math);
let seed=611;
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={check:assert,console,Math:math,localStorage,performance:{now:()=>0},
  window:{addEventListener(){}},setInterval(){},document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
new Script(js.replace('/* party05-end */',()=>'('+exercise.toString()+')();'),{filename:file}).runInNewContext(env,{timeout:300000});
console.log('通过 · 山海秘境：开关、掉镇石、词缀轮换、层数缩放、五个本通关、镇压度封门、团灭不刷怪、结算与奖励、坦克对小怪仇恨加成');
