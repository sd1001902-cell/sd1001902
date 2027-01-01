'use strict';
// node tests/posts01-23-test.cjs index.html [--combined] [--walk] [--class=mage]
// --combined 要求整合版的旧轮兼容。--walk 从章节入口全自动实跑，副本只模拟通关计数。
// 换成旧入口加 --before --walk 输出原有的发现情况，不要求旧版走遍。
const args=process.argv.slice(3),before=args.includes('--before');
const game=()=>require('./posts-lib.cjs')(process.argv[2]);

function roster(chap,combined){
  const book=KhPosts.book(chap),list=book.posts;
  const lengths=chap==='qing'?[4,4,4,5,2]:[3,4,4,4,1];
  assert.deepEqual(list.map(p=>p.waves.length),lengths);
  const added=[],ids=new Set();
  let xp=0;
  for(const [i,p] of list.entries())for(const [w,wave] of p.waves.entries()){
    const jobs=wave.jobs,extra=jobs.filter(j=>j.route);
    assert(jobs.length<=3);
    for(const j of jobs){assert(!ids.has(j.id));ids.add(j.id)}
    if(!extra.length)continue;
    assert.equal(extra.length,1);
    const j=extra[0];
    assert.equal(j.route,1);assert.equal(j,jobs.at(-1));
    added.push(j);xp+=KhPosts.worth(chap,j,p);
    const ch=newChar('star','zhong','hunter','验路');
    ch.lv=Math.floor(p.lv[0]);
    const state={i,w,on:0,n:{}};
    ch.posts={v:1,[chap]:state};
    const v=()=>KhPosts.view(chap,ch);
    assert.equal(v().phase,'offer');assert(KhPosts.accept(chap,ch));
    const accepted=v().jobs;
    assert.equal(accepted.at(-1).id,j.id);
    if(combined)assert.equal(state.route,1);
    const old=accepted.slice(0,-1);
    for(const a of old)state.n[a.id]=a.need;
    assert.equal(v().phase,'work');assert.equal(v().at.id,j.id);
    assert(KhPosts.check(JSON.parse(JSON.stringify(ch.posts))));
    if(state.route===1){
      // 旧档里原轮已做完未交。只结原条件，不能补领新项的经验。
      delete state.route;
      assert.equal(v().phase,'turnin');
      const reward=KhPosts.turnin(chap,ch);
      assert.equal(reward.xp,old.reduce((n,a)=>n+a.worth,0));
      assert.equal(KhPosts.turnin(chap,ch),null)
    }
  }
  assert.equal(added.length,5);
  assert(added.filter(j=>['kill','boss'].includes(j.k)).length>=3);
  const sites=added.map(j=>j.at[0]);
  for(const id of chap==='qing'?['seal','deer','east']:['s06','s10','s18'])assert(sites.includes(id),id);
  const total=Array.from({length:10},(_,i)=>xpNeed(book.from+i)).reduce((a,b)=>a+b,0);
  assert(xp<total*.04,'额外任务经验过高');
  console.log(book.n+' '+(ids.size-added.length)+' → '+ids.size+'，新增任务经验 '+xp+'，目标区域 '+sites.join('、'))
}

async function walk(chap,cls,before){
  const q=chap==='qing',lv=q?10:20,cloud=new Set(),deep=new Set(),done=new Set();
  const settle=async()=>{for(let i=0;i<40;i++)await Promise.resolve()};
  let ticks=0,flight=false,door=false,downs=0,last='',since=0,win;
  Date.now=()=>1798500000000+Math.round(ticks*TICK*1000);
  MRND=mkRng(q?977:50207);Math.random=MRND;
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=newChar('seal','human',cls,'验路');Object.assign(ch,{lv,gold:400,pot:q?8:20});
  for(const s of SLOTS){const id=greenFor(cls,s,q?4:tierOf(lv));if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[s]=id}
  eachSkillBar(ch,lvLearn);assert(addChar(ch));enterCity();await settle();
  if(q)popup=(title,html,btns)=>{win={title,btns};SCREEN='pop'};
  else KhPlate.page=(t,p,html,btns)=>queueMicrotask(()=>(btns.find(b=>b.big)||btns[0]).fn());
  assert(await Journey.warp(q?'marsh':'youshan'));await settle();
  const visited=()=>q?ch.qlV1.visits:ch.ridgeV1.visits;
  assert(Object.keys(visited()).length<=1,'入图时不应预先点亮各区');
  // 同一局的真实撒点。任务采集要留出点选空间，不能和副职资源、居民叠在一起。
  const geo=q?QGeo:Ridge.QGeo,map=q?QL:Ridge.QL,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const objects=[...G.npcs,...khEco.nodes(G)];
  for(const p of KhPosts.chain(chap,ch))for(const j of p.waves.flatMap(w=>w.jobs).filter(j=>j.route)){
    const at=map.smooth(...j.at);
    const pts=j.k==='kill'?(q?G.spawns.filter(s=>s.camp===j.id):Ridge.Posts.brood(j).map(o=>o.home)):
      j.k==='pick'?(q?QPosts.spots(j):Ridge.Posts.nodes(j)):[at];
    assert(pts.length>=(j.n||1),j.id+' 数量不足');
    for(const a of pts){
      assert(geo.free(a.x,a.y)&&(dist(a,at)<3||geo.path(a.x,a.y,at.x,at.y).length),j.id+' 落点不通');
      if(j.k==='pick')assert(objects.every(b=>dist(a,b)>100),j.id+' 采集点贴近其他触点')
    }
  }
  const fit=()=>{
    for(const j of botTrees(cls,0))for(const t of TREE[cls][j].t)for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
    equipBest(ch);if(ch.bag.length>khBagCap(ch)-6)sellJunk(ch);
    if(q&&ch.pot<5)G.player.pot=ch.pot=5;
    syncHero()
  };
  fit();khSetMode(2);KhPosts.here().go();await settle();
  let fitted=ch.lv;
  while(ticks*TICK<9000){
    const v=KhPosts.view(chap,ch);
    for(const j of v.jobs)if(j.ok&&j.route)done.add(j.id);
    if(v.phase==='end'||v.again)break;
    if(v.at?.k==='dungeon'&&(q?win?.title.includes('凶水泽'):HUD.ctxOn?.s==='进入黑水玄宫')){
      assert(!door);door=true;
      if(!q)break;
      win=null;SCREEN='play';PAUSED=false;
      KhPosts.clear('xiong');KhPosts.clear('xiong');continue
    }
    if(win){const b=win.btns;win=null;(b.find(t=>t.big)||b[0]).fn();await settle();continue}
    const mark=[v.post.id,v.phase,v.jobs.map(j=>j.id+'-'+j.have)].join();
    if(mark!==last){last=mark;since=ticks}
    assert((ticks-since)*TICK<240,chap+' 停滞 '+mark);
    if(q){
      if(G.ql.sub)deep.add(G.ql.room);
      if(!G.ql.road&&!G.ql.chase&&!QL.locked()&&!G.ql.pick&&G.player.alive&&ticks%60===0){KhPosts.here().go();await settle()}
    }else{
      if(G.ridge.cloud)cloud.add(G.ridge.id);
      if(Ridge.Flight.active)flight=true;
      if((ticks-since)*TICK>20&&ticks%150===0&&!Ridge.Posts.run)KhPosts.here().go()
    }
    if(!G.auto)khSetMode(2);
    ticks++;NOW+=TICK;tickG(G);
    for(const e of G.ev)if(e.k==='die'&&e.u===G.player.id)downs++;
    metaEvents();drainEvents(G);G.ev.length=0;
    if(!(G.tick%6))slowTick();
    if(PAUSED||(q?!(G.tick%6):!(ticks%3000)))await settle();
    if(q?!(ticks%600)&&!QL.locked():ch.lv!==fitted){fit();fitted=ch.lv}
  }
  assert(door&&ticks*TICK<9000,'没有走到副本门口');
  const all=q?QAll:Object.values(Ridge.QPts).filter(p=>p.id.startsWith('s'));
  const missing=all.filter(p=>!visited()[p.id]).map(p=>p.n);
  console.log(chap+' '+cls+' 地面 '+(all.length-missing.length)+'/'+all.length+' 缺 '+(missing.join('、')||'无')+
    (q?' 水下 '+deep.size:' 云上 '+[...cloud]+' 滑翔 '+flight)+' 倒下 '+downs+' 次，'+Math.round(ticks*TICK)+' 秒');
  if(!before){assert.deepEqual(missing,[]);assert.equal(done.size,5)}
  if(q){
    assert.equal(deep.size,6);
    for(let i=0;i<6;i++)assert(ch.qlV1.extras['find'+i])
  }else{
    assert(flight);
    for(const k of ['s10','s04','s13','street','wharf'])assert(cloud.has(k),k)
  }
}
(async()=>{
  for(const chap of ['qing','youshan']){
    if(!before)game().run(roster,chap,args.includes('--combined'));
    if(args.includes('--walk'))await game().run(walk,chap,args.find(a=>a.startsWith('--class='))?.slice(8)||(chap==='qing'?'warrior':'hunter'),before)
  }
})().catch(e=>{console.error(e);process.exitCode=1});
