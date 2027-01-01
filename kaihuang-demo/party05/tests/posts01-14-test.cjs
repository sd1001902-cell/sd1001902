'use strict';
// node tests/posts01-14-test.cjs index.html [--walk] [--linked]
// --walk 用正式寻路和战斗，经过两个副本门口时用 clear 模拟结算。--before 只在原版测量覆盖率。
// --linked 用于已接入新版 KhPosts 的整合入口，额外检查旧档已接轮不加项。
const {run}=require('./posts-lib.cjs')(process.argv[2]);
const flags=new Set(process.argv.slice(3));

function check(linked){
  boot();SND_ON=false;
  for(const [chap,fac] of [['south','seal'],['south','star'],['zhuolu','seal']]){
    const south=chap==='south',ch=newChar(fac,FAC[fac].races[0],'warrior','查');
    const B=KhPosts.book(chap),list=KhPosts.chain(chap,ch);
    const order=south?[[fac==='seal'?'pine':'peach',2,2],['camp',3,1],['river',3,2],['arch',2,2,1,3,1],['ruins',1]]:
      [['zhushui',2,2,2,1],['yinma',2,3,2,2],['yuanqi',2,3,2,2],['guimu',2,2,3],['duanji',2]];
    assert.equal(list.length,order.length);
    const extra=[],view=()=>KhPosts.view(chap,ch);
    let total=0,xp=0;
    for(let l=B.from;l<B.to;l++)total+=xpNeed(l);
    for(const [i,p] of list.entries()){
      const [id,...counts]=order[i];assert.equal(p.id,id);assert.equal(p.waves.length,counts.length);
      ch.lv=Math.floor(p.lv[0]);let seq=0;
      for(const [w,wave] of p.waves.entries()){
        const before=wave.jobs.slice(0,counts[w]),added=wave.jobs.slice(counts[w]);
        assert(wave.jobs.length<=3&&before.length===counts[w],id);
        for(const j of before){assert.equal(j.id,id+(++seq));assert(!j.route)}
        if(!added.length)continue;
        const old={};
        for(const j of before)old[j.id]=j.n||1;
        for(const j of added){
          assert.equal(j.route,1);assert(j.t.length<=12);assert(j.lv<=p.lv[1]+1);
          if(j.k==='kill')assert(j.packs.length>=6&&j.packs.length<=9&&j.n<=j.packs.length);
          if(j.k==='pick')assert(j.spots.length>j.n);
          xp+=KhPosts.worth(chap,j,p);extra.push(j)
        }
        if(linked){
          const active=before[0].id;
          ch.posts={v:1,[chap]:{i,w,on:1,n:{...old,[active]:old[active]-1},at:active}};
          assert.equal(view().at.id,active);
          assert(KhPosts.hit(chap,ch,active).all,id+' 旧进度补齐即可交差');
          const v=view();assert.equal(v.phase,'turnin',id+' 旧档待交');assert.equal(v.jobs.length,before.length);
          const due=KhPosts.turnin(chap,ch);
          assert.equal(due.xp,before.reduce((a,j)=>a+KhPosts.worth(chap,j,p),0));
          assert.equal(KhPosts.turnin(chap,ch),null)
        }
        ch.posts={v:1,[chap]:{i,w,on:0,n:{}}};
        assert(KhPosts.accept(chap,ch));
        Object.assign(ch.posts[chap].n,old);
        ch.posts=JSON.parse(JSON.stringify(ch.posts));
        assert.equal(view().phase,'work');assert.equal(view().at.id,added[0].id);
        for(const j of added)assert(KhPosts.focus(chap,ch,j.id))
      }
    }
    assert.equal(extra.length,south?5:9);assert(xp/total<(south ? .03 : .05));
    console.log(chap,fac,'旧目标按原序保留，新增',extra.length,'项，任务奖励增加',xp,'经验',linked?'旧档已接轮原样结算':'')
  }
}

// 第一章没有分地标的发现表。每五帧按脚点与原图地标的距离测量，不计城门和跨图出口。
// 涿鹿以角色实际访问记录为准，不能用名册地名或地图箭头代替。
async function trek(fac,chap,before){
  const south=chap==='south',cls=south?'warrior':'hunter',P=KhPosts;
  const settle=async n=>{for(let i=0;i<n;i++)await Promise.resolve()};
  let frame=0;
  Date.now=()=>1798500000000+Math.round(frame*TICK*1000);
  Math.random=MRND=mkRng(south?5019:50207);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;localStorage.setItem('kh_party05_tut_field','1');
  const ch=newChar(fac,FAC[fac].races[0],cls,'巡路'),home=fac==='seal'?'pine':'peach';
  const press=b=>(b.find(o=>o.big)||b[0]).fn();
  const fit=()=>{
    const tree=south?1:0;
    for(const j of botTrees(cls,tree))for(const t of TREE[cls][j].t)for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
    if(south&&ch.lv>=6&&!khSpec(ch))khMainSet(ch,tree);
    equipBest(ch);if(ch.bag.length>(south?10:khBagCap(ch)-6))sellJunk(ch);
    if(south){eachSkillBar(ch,lvLearn);G.pine.fight.stats()}else syncHero()
  };
  const points=[],seen=new Set();
  if(south){
    for(const z of [home,'waste','hollow'])for(const [id,q] of Object.entries(DT.maps[z].points))
      if(!id.startsWith('to'))points.push({z,id,q});
    assert.equal(points.length,23);
    assert(addChar(ch));South.enter(home);popup=(title,body,b)=>press(b)
  }else{
    Object.assign(ch,{lv:30,gold:400,pot:20});
    for(const slot of SLOTS){const id=greenFor(cls,slot,tierOf(30));if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[slot]=id}
    eachSkillBar(ch,lvLearn);
    KhPlate.page=(title,plate,html,b)=>queueMicrotask(()=>press(b));
    assert(addChar(ch));enterCity();await settle(40);assert(await Journey.warp(chap));await settle(40);
    fit()
  }
  let lv=ch.lv,stand=0,last='',since=0;
  khSetMode(2);if(!south)P.here().go();
  for(;frame*TICK<9000;){
    const g=G,d=g.pine;
    if(!south&&ch.lv!==lv){lv=ch.lv;fit();if(khMode(G)!==2)khSetMode(2)}
    const v=P.view(chap,ch),j=v.at;
    if(south&&frame%5===0)for(const pt of points)
      if(pt.z===d.zone&&dDist(d.p,pt.q)<=100)seen.add(pt.q.n);
    const mark=[v.post.id,v.phase,v.jobs.map(x=>x.have)].join();
    if(last!==mark){last=mark;since=frame}
    assert((frame-since)*TICK<240,chap+' 无进展 '+mark+' '+j?.id);
    if(south&&frame%15===0){
      const busy=d.fight.info().battle;
      if(!busy&&frame%90===0&&g.player.alive)fit();
      stand=d.trip||busy||d.p.moving||!g.player.alive?0:stand+15*TICK;
      if(g.player.alive&&!d.trip&&!busy&&(v.phase!=='work'||j.k==='dungeon'||stand>6)){P.here().go();stand=0}
      if(j?.k==='dungeon'&&dDist(d.p,DT.maps.waste.points.ruins)<23){assert(d.controls().some(a=>a.id==='ruins'));break}
      if(!g.auto)khSetMode(2)
    }
    if(!south){
      if(j?.k==='dungeon'&&HUD.ctxOn?.s==='进入'+DUNGEON[j.dg].n){
        P.clear(j.dg);if(P.view(chap,ch).phase==='turnin')break;
        P.here().go();continue
      }
      if((frame-since)*TICK>20&&(frame-since)%150===0&&!Ridge.Posts.run)P.here().go();
      frame++
    }
    NOW+=TICK;tickG(g);metaEvents();drainEvents(g);g.ev.length=0;if(!(g.tick%6))slowTick();
    if(south){
      if(g.pine?.pendingExit)PineField.finishRoute(g.pine);
      if(frame%120===0)await settle(6);
      frame++
    }else if(PAUSED||frame%3000===0)await settle(40)
  }
  assert(frame*TICK<9000,'未走到副本门口');
  const all=south?points.map(p=>p.q.n):Object.keys(Ridge.QPts).filter(k=>k[0]==='g');
  const missed=all.filter(k=>south?!seen.has(k):!Ridge.QL.state.visits[k]);
  console.log(chap,fac,cls,all.length-missed.length+'/'+all.length,missed.length?'遗漏 '+missed.join('、'):'全覆盖');
  if(!before)assert(!missed.length)
}

(async()=>{
  const before=flags.has('--before');
  if(!before)run(check,flags.has('--linked'));
  if(flags.has('--walk')||before)
    for(const [fac,chap] of [['seal','south'],['star','south'],['seal','zhuolu']])await run(trek,fac,chap,before)
})().catch(e=>{console.error(e.stack);process.exitCode=1});
