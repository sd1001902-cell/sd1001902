'use strict';
// 只构造指定战斗状态，随后沿用真实输入、契兽和队友逻辑。长程跑法见 auto-test.cjs。
const run=require('./engine.cjs');

run(function pets(){
  const g=start('hunter'),u=g.player,q=g.tw;
  CH.tal.h21=1;refreshHero(g,charStats(CH));check.ok(u.pet);
  khSetMode(2);
  // 上一轮射击动作未清，已点选遥远的九尾狐。指路期间不能先派契兽开怪。
  const fox=q.packs[q.bossGroups[12]][0];
  u.act='shoot';xiongTarget(fox);step();
  check.ok(!g.pull&&u.target===fox.id&&q.aim===fox.id&&dist(u,fox)>2000);
  for(let j=0;j<180;j++)petTick(g,u,TICK);
  check.ok(!u.pet.tid&&dist(u.pet,u)<100&&!fox.combat,'契兽抢跑');
  // 已进战后仍能正常追击。原目标脱战后，即便猎人在读条也必须跟回主人。
  const mob=q.packs[0][0];
  u.target=mob.id;engage(g,mob,u);check.ok(mob.combat);
  petTick(g,u,TICK);check.equal(u.pet.tid,mob.id);
  u.target=fox.id;u.cast={tid:fox.id};
  petTick(g,u,TICK);check.equal(u.pet.tid,0);
  check.equal(u.target,fox.id);
  console.log('猎宠留在主人身边，接战后追击，换远目标不抢跑')
});

run(function formation(){
  const g=start(),p=g.player,q=g.tw,b=q.bossGroups;
  khSetMode(0);
  const boss=q.packs[b[15]][0];
  q.beaten[b[7]]=q.beaten[b[12]]=true;
  for(const [i,u] of g.party.entries()){
    u.x=u.px=boss.x+(i-2)*44;u.y=u.py=boss.y+200
  }
  p.target=boss.id;engage(g,boss,p);check.equal(g.boss,boss);
  const elixir=boss.def.m4.find(a=>a.k==='elixir');
  check.ok(m4Fire(g,boss,elixir));
  const beam=g.m4.beam,by=g.byId[beam.by],x=p.x;
  check.ok(by&&by!==p);
  g.input.mx=1;
  step(8);g.input.mx=0;
  check.ok(g.manual&&p.x>x+10&&!q.destination,'摇杆优先');
  check.ok(!jadeHolding(g,by)&&!jadeCovering(g),'玩家躲圈不应收队');
  const until=q.cover.until;
  g.input.press.push(0);step();
  check.equal(q.cover.until,until,'按技能不能续期');
  xiongWalkTo(g,...plane({x:p.x-80,y:p.y}));
  step();check.ok(q.destination&&!jadeCovering(g),'首领战内点地不打断队友');
  step(90);
  check.ok(!q.destination&&p.x<x&&!p.mx&&beam.held>0,'听从点地且队友实际挡药');
  console.log('摇杆、施法与首领战点地不打断队友挡药')
});

run(function shelter(){
  const g=start(),p=g.player,q=g.tw;
  const guard=q.packs[1][1];
  const point=(x,y)=>unproj(...xiongXY(x,y));
  Object.assign(p,point(367,817));
  p.target=guard.id;engage(g,guard,p);check.ok(guard.combat);
  g.input.mx=-1;khFiveInput(g);
  check.ok(!jadeCovering(g),'视野内调整站位不收队');
  Object.assign(p,point(312,777));
  khFiveInput(g);g.input.mx=0;
  check.ok(!jadeSight(g,p,guard)&&jadeCovering(g)&&jadeHolding(g,g.tank),'退墙后应收队');
  const until=q.cover.until;
  g.t+=1;g.input.pot=1;khFiveInput(g);
  check.equal(q.cover.until,until,'喝药不能续期');
  g.t=until+TICK;g.input.pot=0;khFiveInput(g);
  check.ok(!jadeCovering(g)&&!q.cover);
  console.log('摇杆退墙仍收队，喝药不延长守角等待')
});
