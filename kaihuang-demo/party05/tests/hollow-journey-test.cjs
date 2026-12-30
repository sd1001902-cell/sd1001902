'use strict';
// 构建后的正式脚本、独立内存角色。仅指定初始进度与测试落点，不改战斗或移动判定。
const sandbox=require('./world-sandbox.cjs');
async function suite({fac}){
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=newChar(fac,FAC[fac].races[0],'warrior','照井试行');assert(addChar(ch));
  ch.lv=6;ch.xp=0;
  const step=()=>{NOW+=TICK;tickG(G);metaEvents();drainEvents(G);G.ev.length=0};
  const locate=(zone,at)=>{South.enter(zone,at);assert.equal(G.pine.zone,zone);return G.pine};
  const actions=()=>G.pine.controls();
  const act=async id=>{
    const a=actions().find(o=>o.id===id);assert(a,id+' '+actions().map(a=>a.label));
    await a.act();for(let i=0;i<6;i++)await Promise.resolve();
  };
  popup=(_title,_body,choices)=>choices[0].fn();
  let d=locate('waste',Hollow.rim());
  // 井口只看等级：6 级没有按键，7 级可以下。
  assert(!actions().some(a=>a.id==='descend'));
  ch.lv=8;const xp=ch.xp,before=ch.gold,posts=JSON.stringify(KhPosts.state('south',ch));
  assert.deepEqual([...DORDER],['bell','pine','waste','peach','sun']);
  assert(actions().some(a=>a.id==='descend'),'7 级后井沿应可下去');
  const oldBattle=d.fight.battle,st=d.fight.info;
  d.fight.battle=()=>true;d.fight.info=()=>({...st(),battle:true});
  assert(!actions().some(a=>a.id==='descend'));d.fight.info=st;d.fight.battle=oldBattle;
  await act('descend');assert.equal(d.zone,'hollow');
  assert(!DT.free('hollow',775,550));assert(!d.trip);
  const h=d.state.hollow,pts=DT.maps.hollow.points;
  for(let i=0;i<12;i++)step();
  Journey.localMap();assert.equal(SCREEN,'region');RegionAtlas.close();
  assert.equal(d.quest.goals().length,2);assert(d.ui.questHTML().includes(d.quest.goals()[0].title));
  const visit=p=>{d=locate('hollow',p);assert(DT.free(d.zone,d.p.x,d.p.y))};
  const hike=at=>{
    const target=typeof at==='string'?pts[at]:at;
    assert(d.walk('hollow',at));
    for(let i=0;d.trip&&i<55/TICK;i++){
      step();assert(!d.fight.battle(),'途经遭遇被迫开怪');
      assert(DT.free('hollow',d.p.x,d.p.y),'寻路越出桥面')
    }
    assert(!d.trip&&dDist(d.p,target)<1,JSON.stringify([d.p,target]))
  };
  for(const k of ['bones','port','court','salt','bay','well'])hike(k);
  assert(!h.bridge&&!h.basket&&!h.boat&&!h.mirror,'第一次环行触发了机关');
  visit(pts.salt);await act('mirror');assert.equal(h.mirror,1);
  visit(pts.bones);await act('bridge');assert.equal(h.bridge,1);
  hike({x:762,y:472});hike(Hollow.winch);
  visit(pts.port);await act('basket');assert.equal(h.basket,1);
  visit(pts.bay);await act('rope');await act('slack');assert.equal(d.rope,0);
  await act('rope');await act('rope');await act('launch');assert.equal(h.boat,1);
  visit(pts.bay);await act('sail');assert(d.voyage);
  for(let i=0;i<10;i++)step();Journey.sync();
  assert.equal(ch.khWayBack.id,'waste');assert.equal(ch.khWayBack.layer,'hollow');
  assert(DT.free('hollow',ch.khWayBack.x,ch.khWayBack.y));
  await act('land');assert(!d.voyage);assert(dDist(d.p,pts.port)<1);assert.equal(h.arrived,1);
  await act('sail');
  for(let i=0;i<9/TICK&&d.voyage;i++){
    step();Journey.sync();
    assert(DT.free('hollow',ch.khWayBack.x,ch.khWayBack.y));
    assert(Math.min(dDist(d.p,pts.port),dDist(d.p,pts.bay))<1)
  }
  assert(!d.voyage&&dDist(d.p,pts.bay)<1);
  const last={x:d.p.x,y:d.p.y};Journey.home();assert(Capital.active());
  assert(Journey.previous().includes('倒悬星河'));await Journey.warp('resume');d=G.pine;
  assert.equal(d.zone,'hollow');assert(dDist(d.p,last)<1);
  visit(pts.well);await act('ascend');assert.equal(d.zone,'waste');
  assert(dDist(d.p,Hollow.rim())<15);assert.equal(ch.xp,xp);assert.equal(ch.gold,before);
  assert.equal(ch.southV1.hollow.boat,1);
  await act('descend');assert.equal(d.zone,'hollow');
  assert.equal(d.state.hollow.bridge,1);assert(d.quest.info().title);await act('ascend');
  // 下井一趟，地面上的据点任务原样不动。
  assert.equal(JSON.stringify(KhPosts.state('south',ch)),posts);assert.equal(d.zone,'waste');assert.equal(ch.xp,xp);
  // 井下的小事做完当场结算，只发一次，重进、重下都不再发。
  await act('descend');visit(pts.port);const purse=ch.gold;await act('gift');
  for(let i=0;i<6;i++)step();assert(ch.gold>purse&&d.quest.goals().find(q=>q.id==='fishLamp').done,'放回银鱼小船没有结算');
  const paid=[ch.gold,ch.xp,ch.lv].join();visit(pts.bay);visit(pts.port);for(let i=0;i<30;i++)step();
  assert(!actions().some(a=>a.id==='gift'));assert.equal([ch.gold,ch.xp,ch.lv].join(),paid);
  // 据点主线派下井时：任务栏和箭头归主线，怪重新出现，两件小事仍能从任务页点名去做。
  const held=JSON.stringify(ch.posts.south),chain=KhPosts.chain('south',ch),I=chain.findIndex(p=>p.id==='arch'),K=chain[I].waves.findIndex(w=>w.jobs.some(j=>j.trip==='well'));
  Object.assign(h,{hunts:3,boss:1});delete h.starShell;delete h.chart;ch.posts.south={i:I,w:K,on:1,n:{}};
  visit(pts.well);assert(d.quest.below());assert.deepEqual(d.quest.lines('').map(r=>r.id),['head',...chain[I].waves[K].jobs.map(j=>j.id)]);
  assert(G.units.some(u=>u.alive&&u.mob==='hollow_fox')&&G.units.some(u=>u.alive&&u.mob==='hollow_shell'),'打过的怪没有重新出现');
  assert.equal(G.units.filter(u=>u.alive&&u.mob==='hollow_fox').length,1);
  assert(d.ui.questHTML().includes('data-goal="starShell"')&&d.ui.questHTML().includes('打退拾光玄狐'));
  d.quest.go('starShell');assert.equal(d.quest.info().id,'starShell');assert.equal(d.quest.lines('')[1].id,'arch6');
  d.quest.go('arch8');assert.equal(d.quest.info().id,'arch8');d.stop();
  visit({x:240,y:600});assert(!d.fight.battle());await act('strike');assert(G.units.find(u=>u.mob==='hollow_fox').combat,'点了开打没打起来');
  ch.posts.south={i:I,w:K,on:1,n:{arch6:1,arch7:1,arch8:1}};visit(pts.well);
  assert.equal(actions()[0].label,'沿井梯上去');assert.equal(d.quest.info().at,pts.well);
  ch.posts.south=JSON.parse(held);h.starShell=1;
  visit(pts.well);await act('ascend');
  ch.mounts={horse:true};ch.khSaddle='horse';ch.khMounted=1;ch.lv=10;
  d=locate('waste',Hollow.rim());assert(G.khRide,'地面坐骑丢失');
  await act('descend');assert.equal(d.zone,'hollow');assert(!G.khRide,'井下应步行');
  await act('ascend');assert(G.khRide,'回地面应恢复坐骑');
  toTitle();
  const stranger=newChar(fac,FAC[fac].races[0],'hunter','第二个旅人');assert(addChar(stranger));
  d=locate('waste',Hollow.rim());stranger.lv=8;await act('descend');
  assert(!d.state.hollow.bridge&&!d.state.hollow.boat&&!DT.free('hollow',762,472),'另一名角色继承了旧桥');
  assert.equal(ch.southV1.hollow.bridge,1);
  assert(!KH_FAULT.open);console.log(fac,'井沿、双层、地图、骨桥、灯船、主城续行和旧进度正常');
}
(async()=>{for(const fac of ['seal','star'])await sandbox(suite,{fac})})().catch(e=>{console.error(e.stack);process.exitCode=1});
