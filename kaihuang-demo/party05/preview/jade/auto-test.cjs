'use strict';
// node preview/jade/auto-test.cjs。内存角色、真实逐拍移动及施法，无改血、传送和脚本击杀。
const run=require('./engine.cjs');
const seed=Number(process.env.SEED||371);
run(function solo(){
  // ksLaunch 取 Date.now() 低 28 位作战斗种子，单独改 Math.random 不能覆盖战斗分支。
  const stamp=Date.now();
  for(const offset of [0,45119,132387])for(const cls of ['mage','warrior']){
    Date.now=()=>stamp+offset;
    const g=start(cls),q=g.tw,p=g.player;
    check.equal(g.seed,(stamp+offset)&0xfffffff);
    check.equal(khMode(g),1);
    setAuto(true);
    check.ok(g.auto&&!g.manual&&!g.khBasic&&khMode(g)===2);
    let last=0,total=0,engagements=0,walking=0;
    const defeated=new Set();
    while(g.state==='play'&&g.t<400&&g.t-last<100){
      const x=p.x,y=p.y,pulled=g.pull;
      step();
      check.equal(khMode(g),2);
      if(!pulled)walking+=Math.hypot(p.x-x,p.y-y);
      if(g.pull&&!pulled)engagements++;
      check.ok(twFind(g,...plane(p))>=0,'越过边界');
      check.ok(twFree(g,x+SX,y*KY+SY,...plane(p)),'穿过实心墙');
      for(const [i,pack] of q.packs.entries()){
        if(!q.beaten[i])continue;
        check.ok(pack.every(e=>!e.alive),'清组时仍有活怪');
        if(!defeated.has(i)){
          defeated.add(i);total+=pack.length;last=g.t;
        }
      }
    }
    console.log(cls,'全自动',g.state,g.result,'种子',g.seed,'秒',Math.round(g.t),'清组',[...defeated],
      '击杀',total,'接战',engagements,'非战步行',Math.round(walking),'倒地',g.ks.deaths);
    check.ok(engagements>0&&walking>0);
    check.ok(g.result==='win'&&q.beaten.every(Boolean)&&q.packs.flat().every(e=>!e.alive),'未完成全清');
  }
},{seed});

run(function takeover(){
  for(const cls of ['mage','warrior']){
    const g=start(cls),p=g.player,q=g.tw,pos={x:p.x,y:p.y};
    step(45);
    check.ok(!g.pull&&!q.aim&&!q.destination&&dist(p,pos)<1,'基础自动不可代开');
    const e=jadeBestTarget(g);
    check.ok(e&&xiongCanPull(g,e));
    // 进入全自动，点地覆盖择敌；摇杆取消点地；切回手动不应续走。
    khSetMode(2);step();
    check.ok(g.auto&&!g.khBasic);
    xiongWalkTo(g,...plane(e));
    check.ok(q.destination&&!q.aim);
    g.input.mx=-1;step();g.input.mx=0;
    check.ok(!q.aim&&!q.destination&&g.manual,'摇杆接管');
    khSetMode(0);step();
    const rest={x:p.x,y:p.y};step(45);
    check.ok(khMode(g)===0&&dist(p,rest)<1&&!g.pull,'手动停步');
    xiongTarget(e);
    check.equal(q.aim,e.id);
    while(g.state==='play'&&!g.pull&&g.t<35)step();
    check.ok(g.pull&&!g.auto,'手动点怪接战');
    khSetMode(2);
    xiongWalkTo(g,...plane(pos));
    check.ok(q.destination?.wasFighting&&q.cover);
    const t=g.t;
    while(g.state==='play'&&q.destination&&g.t-t<10)step();
    check.ok(!q.destination&&dist(p,pos)<16,'战中点地后撤');
    const until=q.cover.until;
    check.ok(until-g.t>=3&&Number.isFinite(until));
    while(g.t<until){
      const prior={x:p.x,y:p.y};
      step();
      if(g.t>=until)break;
      check.ok(g.pull&&q.cover&&!p.dash,'掩体等待期间不可自动突进');
      if(!p.ai.dz&&!p.kb)check.ok(dist(p,prior)<1,'只允许离开危险区，不可自动追出');
    }
    khSetMode(1);step();
    check.ok(khMode(g)===1&&!q.cover&&!q.destination&&!q.aim);
    console.log(cls,'基础自动、点地、摇杆、手动点怪、战中后撤与模式切换通过');
  }
},{seed});

run(function stopOpening(){
  const g=start('mage'),p=g.player,q=g.tw;
  khSetMode(2);
  while(g.t<5&&!p.cast&&!g.pull)step();
  check.ok(p.cast?.khAuto&&!g.pull,'全自动起手应真正开始施法');
  khSetMode(0);
  const rest={x:p.x,y:p.y};
  step(90);
  check.ok(!g.pull&&!p.cast&&!q.aim&&dist(p,rest)<1,'改手动须停止自动起手与寻路');
  console.log('法师起手读条切手动通过');
},{seed});

run(function corner(){
  const g=start('mage'),p=g.player,pos=plane(p),e=jadeBestTarget(g);
  check.ok(!jadeSight(g,p,e),'起点断墙应挡住最近一组');
  xiongTarget(e);
  while(g.t<10&&!g.pull&&!g.proj.some(a=>a.jadePull===e.id))step();
  check.ok(!g.pull&&jadeSight(g,p,e)&&g.proj.some(a=>a.jadePull===e.id),'绕至墙角取得视线再出手');
  xiongWalkTo(g,...pos);
  while(g.t<12&&!g.pull)step();
  check.ok(e.combat&&!jadeSight(g,p,e)&&g.tw.destination?.wasFighting,'首弹飞行时退墙后，仍应命中接战并继续后撤');
  console.log('法师墙角起手、首弹在途后撤通过');
},{seed});
