'use strict';
// 原有档位、交付、防重奖与路径。只使用 sandbox 内存角色。
const sandbox=require('./world-sandbox.cjs');
async function run({fac}){
  Date.now=()=>1798500000000;Math.random=MRND=mkRng(5019);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  const ch=newChar(fac,FAC[fac].races[0],'mage','接船');ch.lv=9;ch.xp=0;ch.khRestXp=100;
  lvLearn(ch);assert(addChar(ch));
  const W='waste',points=DT.maps[W].points,rim=Hollow.rim();
  let d,reply;
  popup=(title,body,buttons)=>{reply=buttons};
  function use(id){
    const q=d.controls().find(q=>q.id===id);assert(q,id+' '+d.controls().map(a=>a.id));reply=null;q.act()
  }
  function go(z,at){
    South.enter(z,at);d=G.pine;
    assert.equal(d.zone,z);assert(DT.free(z,d.p.x,d.p.y));
  }
  function select(txt){
    const b=reply?.find(b=>b.t===txt);
    assert(b,txt+' '+reply?.map(x=>x.t));b.fn()
  }
  go(W,rim);
  const s=d.state.story;
  Object.assign(s,{i:11,part:1,track:''});
  assert(!d.story.track('fishLamp')&&!d.story.track('starShell'));
  assert(!d.story.interact('fishLamp'));assert(!d.story.interact('starShell'));
  s.i=12;s.part=0;
  use('rumorWell');select('沙上的第二条船');assert.equal(s.track,'fishLamp');
  assert(!d.story.info().label&&!d.story.interact('fishLamp'));d.stop();
  // 全自动抵达操作点后，不能为了追一只未交战的普通怪而离开。
  function waitAt(goal){
    khSetMode(2);
    for(let j=0;j<6/TICK;j++){
      NOW+=TICK;tickG(G);metaEvents();drainEvents(G);G.ev.length=0;
      if(!(G.tick%6))slowTick();
      assert(dDist(goal,d.p)<1,'交互前自行追怪 '+d.story.info().title)
    }
  }
  waitAt(rim);assert(G.auto);
  const snake=G.units.find(u=>u.alive&&u.mob==='huashe')?.pineActor;
  assert(snake&&d.fight.pick(snake.x,snake.y-10));
  NOW+=TICK;tickG(G);
  assert(G.player.target===snake.id||G.player.pick===snake.id,'候在交接点仍可点选敌人');
  go(W,rim);

  assert(!d.story.interact('fishLamp'));
  // 旧档可以先放船、先击败守兽，随时换追踪，再回到本人未交的信物。
  ch.southV1.hollow={seen:1,boat:1,boss:1,mirror:1,hunts:3};
  go('hollow',DT.maps.hollow.points.port);assert.equal(d.story.info().action,'basket');
  use('basket');assert.equal(d.story.info().action,'gift');use('gift');
  assert.equal(d.story.info().action,'ascend');assert(d.story.track('starShell'));
  assert.equal(d.story.info().action,'chart');assert(d.story.track('main'));assert.equal(d.story.info().at,'well');
  assert.equal(s.track,'starShell');go('hollow',DT.maps.hollow.points.court);
  assert.equal(d.story.info().action,'chart');use('chart');
  assert.equal(d.story.info().action,'ascend');
  assert.equal(ch.xp,0);assert.equal(s.i,12);
  go(W,points.camp);
  assert(!d.story.interact('starShell')&&!d.story.interact('fishLamp'),'远程交付');
  go(W,rim);
  for(const [id,total] of [['starShell',1800],['fishLamp',3300]]){
    use(id);select('完成委托');
    assert.equal(ch.xp,total);assert.equal(s.book8.side,total);
    assert(!d.story.interact(id)&&!d.story.track(id));assert.equal(s.steps[id],1);
    assert.equal(ch.khRestXp,100);assert.equal(s.i,12);assert.equal(s.book8.main,0)
  }
  assert(!d.story.track('beacon')&&!d.story.track('firstSail'));
  assert(!d.story.track('northRun')); // 收家书前没有复航线路
  s.i=21;s.part=0;s.track='';
  go(W,points.north);assert(d.story.choose());select('帮忙复航');assert.equal(s.track,'rope');d.stop();
  assert(d.story.track('main'));assert(!s.convoy&&!d.story.choose());
  Object.assign(s.steps,{rope:4,pillar:4,northBoat:4});
  assert(d.story.track('northRun'));assert.equal(s.track,'beacon');
  assert.equal(d.story.log().find(a=>a.id==='northRun').title,'北河复航 · 4/5');
  assert(!d.story.track('firstSail')&&!d.story.interact('firstSail'));
  const dock=d.story.info().at;go(W,dock);waitAt(dock);assert(d.controls().some(a=>a.id==='beacon'));
  const path=(zone,from,to)=>{
    const nodes=DT.path(zone,from,to);assert(nodes.length);
    for(const n of nodes){assert(DT.free(zone,n.x,n.y));assert(DT.clear(zone,from,n));from=n}
    assert(dDist(from,to)<.01)
  };
  let from=d.p;
  for(const id of ['beacon','firstSail']){
    assert(d.story.track('northRun'));assert.equal(s.track,id);
    const k='field-'+id;
    for(let n=-1;n<5;n++){
      s.steps[id]=n<0?0:1;s.basin8.done[k]=Math.max(0,n);
      const q=d.story.info();assert.equal(q.id,id);
      path(W,from,q.at);from=q.at
    }
    go(W,from);use(id);select('完成委托');
    const paid=ch.xp;
    assert(!d.story.track(id)&&!d.story.interact(id));assert.equal(ch.xp,paid)
  }
  assert(!s.convoy&&!d.story.track('northRun'));assert.equal(s.book8.side,7300);
  assert.equal(ch.khRestXp,100);
  for(const [id,at,mob,count] of [['millHunt','wolves','wolf',6],['pitHunt','pit','robber',8],['archHunt','arch','xingxing',10],['fordHunt','north','shengyu',12]]){
    go(W,points[at]);s.kills[mob]=count-1;
    use('ask-'+id);select('标出猎物');assert.equal(s.track,id);d.stop();
    assert(!d.story.interact(id),'少杀不能交');
    d.story.event('kill',{mob,sum:true});assert(!d.story.interact(id),'召唤物不能计数');
    d.story.event('kill',{mob});use(id);select('完成委托');assert(!d.story.interact(id))
  }
  assert(!KH_FAULT.open);
  console.log(fac,'两份井下见闻、回程、委托回收、复航续接、切换、路径、四处巡猎与防重奖通过')
}
(async()=>{for(const fac of ['seal','star'])await sandbox(run,{fac})})().catch(e=>{console.error(e.stack);process.exitCode=1});
