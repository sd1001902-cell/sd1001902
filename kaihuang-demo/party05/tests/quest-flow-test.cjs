'use strict';
// 据点任务一条龙：给的装备自动穿、满包不偷卖；章末两趟副本正好到级；全自动做完自己回去交、推过摇杆松手接着走；点一下真带过去；野外精英的地图标记、赤鬃狼保底；红圈的主人先倒下不报错。
const assert=require('node:assert/strict');
const lib=require('./posts-lib.cjs'),file=process.argv[2];
async function play(data,what){
  const settle=async()=>{for(let j=0;j<40;j++)await Promise.resolve()};
  const calm=async()=>{for(let n=0,g=G,all=0;n<5;n++){await settle();if(G!==g||KH_AUTO_BUSY){assert(all++<20000,'场景一直没搭好');g=G;n=-1}}};
  let click=null,frames=0;const fed=[],said=[];
  const epoch=1798500000000;Date.now=()=>epoch+Math.round(frames*TICK*1000);Math.random=MRND=mkRng(5);
  boot();SND_ON=false;FDT=TICK;for(const k of ['field','dg'])localStorage.setItem('kh_party05_tut_'+k,'1');
  const press=btns=>{click=(btns.find(b=>b.big)||btns[0]).fn};
  KhPlate.page=(t,o,h,btns)=>press(btns);popup=(t,h,btns)=>press(btns);
  const pop=async()=>{for(let n=0;click;n++){assert(n<40);const f=click;click=null;f();await settle()}};
  const feed0=feed;feed=(s,...a)=>{fed.push(String(s));return feed0(s,...a)};const toast0=toast;toast=(s,...a)=>{said.push(String(s));return toast0(s,...a)};
  const hero=(cls,lv,fac='seal')=>{
    const ch=newChar(fac,FAC[fac].races[0],cls,'初行');Object.assign(ch,{lv,gold:500,pot:9});
    for(const s of SLOTS){const id=greenFor(cls,s,Math.max(0,tierOf(lv)));if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[s]=id}
    for(const j of botTrees(cls,cls==='warrior'?1:0))for(const t of TREE[cls][j].t)for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
    if(lv>=6&&!khSpec(ch))khMainSet(ch,cls==='warrior'?1:0);eachSkillBar(ch,lvLearn);
    if(G?.pine)South.leave();G=null;SAVE.chars.length=0;CH=null;assert(addChar(ch));CH=ch;SAVE.cur=0;return ch
  };
  const wrap=['south','qing','youshan','zhuolu'],from={south:3,qing:12,youshan:22,zhuolu:32},to={south:'waste',qing:'marsh',youshan:'youshan',zhuolu:'zhuolu'};
  const go=async(chap,lv)=>{G=null;enterCity();await calm();await pop();assert(await Journey.warp(to[chap]),'去不了 '+chap);await calm();await pop();PAUSED=false};
  const step=async(secs,until)=>{
    for(let i=0;i<secs/TICK;i++){
      if(click){await pop();await calm();if(until?.())return true;continue}
      const g=G;if(!g)return false;
      frames++;NOW+=TICK;tickG(g);metaEvents();if(G===g)drainEvents(g);g.ev.length=0;if(!G)continue;
      if(!(g.tick%6))slowTick();
      if(g.pine?.pendingExit)PineField.finishRoute(g.pine);
      if(PEND&&(PEND.t-=TICK)<=0){const f=PEND.fn;PEND=null;f()}
      if(!(frames%60))await settle();
      if(until?.())return true
    }
    return !until
  };

  if(what==='gear')for(const chap of wrap){
    // 一轮做完去交：给的装备比身上的好就穿上，交差那行字写清楚
    const ch=hero('warrior',from[chap]),s=KhPosts.state(chap,ch);
    const list=KhPosts.chain(chap,ch);let found=null;
    for(let i=0;i<list.length&&!found;i++)for(let w=0;w<list[i].waves.length;w++){Object.assign(s,{i,w,on:1,route:1,n:{}});const v=KhPosts.view(chap,ch),it=v.phase!=='end'&&KhPosts.prize(v,ch).item;if(it&&ITEM[it].slot!=='trinket'&&ITEM[it].slot!=='ring'){found={i,w,it};break}}
    assert(found,chap+' 没有给装备的一轮');
    const slot=khEquipSlot(ch,ITEM[found.it]);
    const turn=async full=>{
      Object.assign(s,{i:found.i,w:found.w,on:1,route:1,n:{}});for(const j of KhPosts.view(chap,ch).jobs)s.n[j.id]=j.need;
      assert.equal(KhPosts.view(chap,ch).phase,'turnin');fed.length=0;said.length=0;
      const host={chap,save(){},after(){}};
      if(chap==='south')host.award=G.pine.quest.award;
      KhPosts.talk(host);const f=click;click=null;f();click=null;await settle()
    };
    await go(chap);
    const weak=Object.values(ITEM).filter(x=>x.slot===ITEM[found.it].slot&&x.q===1&&mayEquip(ch,x)).sort((a,b)=>a.il-b.il)[0]||null;
    const bare=()=>{if(weak)ch.eq[slot]=weak.id;else delete ch.eq[slot];delete ch.khGear;khGearEnsure(ch)};
    bare();ch.bag.length=0;delete ch.khGear;khGearEnsure(ch);
    await turn();assert.equal(ch.eq[slot],found.it,chap+' 没自动穿上');
    assert(fed.some(t=>t.includes(ITEM[found.it].n+' · 已穿上')),chap+' 没说穿上了：'+fed.join('|'));
    // 背包满了：进待领取，写清楚，一件杂物都不卖；点「换上更好的」才卖一件腾地方
    bare();const junk=weak?.id||Object.values(ITEM).find(x=>x.slot==='chest'&&x.q===1).id,cap=khBagCap(ch);
    ch.bag=Array(cap).fill(junk);delete ch.khGear;khGearEnsure(ch);delete ch.khStash;
    await turn();assert.equal(ch.bag.length,cap,'满包时偷偷卖了东西');assert.deepEqual(ch.khStash.map(r=>r.id),[found.it]);
    assert(fed.some(t=>t.includes('背包满了，在待领取')));
    assert(tabDot('bag')&&khAnyUp(ch));const log={},gold=ch.gold;
    assert(equipBest(ch,log)>=1);assert.equal(ch.eq[slot],found.it);assert.equal(log.sold,1);assert.equal(ch.gold,gold+log.gold);assert(!ch.khStash)
  }

  if(what==='ending')for(const chap of wrap){
    // 章末：每章两趟副本，交差正好升到本章的等级，不再催着补打。任务栏写还剩几趟
    const B=KhPosts.book(chap),ch=hero('mage',B.to-1),s=KhPosts.state(chap,ch),list=KhPosts.chain(chap,ch);ch.xp=Math.round(xpNeed(ch.lv)*.1);
    const last=list.at(-1),w=last.waves.findIndex(w=>w.jobs.some(j=>j.k==='dungeon')),dgs=last.waves[w].jobs.filter(j=>j.k==='dungeon');
    assert.equal(dgs.reduce((n,j)=>n+j.n,0),2,chap+' 不是两趟');
    Object.assign(s,{i:list.length-1,w,on:1,route:1,n:{}});
    const line=()=>KhPosts.lines(chap,ch).map(r=>r.txt).join('|');
    for(const j of dgs)assert(line().includes(j.t+'　还剩 '+j.n+' 趟'),line());
    fed.length=0;KhPosts.clear(dgs[0].dg);assert(fed[0].includes(dgs[0].n>1?'还剩 1 趟':'打完了'),fed[0]);
    if(dgs[0].n>1)assert(line().includes('还剩 1 趟'));
    KhPosts.clear(dgs.at(-1).dg);assert.equal(KhPosts.view(chap,ch).phase,'turnin');
    for(let n=0;KhPosts.view(chap,ch).phase!=='end';n++){
      assert(n<4,chap+' 交完还没到级');const v=KhPosts.view(chap,ch);if(v.phase==='offer')KhPosts.accept(chap,ch);
      for(const j of KhPosts.view(chap,ch).jobs){assert(n===0||j.k!=='dungeon');s.n[j.id]=j.need}
      gainXp(ch,KhPosts.turnin(chap,ch).xp)
    }
    assert.equal(ch.lv,B.to,chap+' 交完该是 '+B.to+' 级');assert(!KhPosts.view(chap,ch).again)
  }

  if(what.startsWith('auto:')){
    // 全自动：手头这一轮都做完了，自己走回去交差、接下一轮，还接着打
    const chap=what.slice(5),ch=hero('warrior',from[chap]+(chap==='south'?2:0));await go(chap);
    if(KhPosts.view(chap,ch).phase==='offer')KhPosts.accept(chap,ch);
    const s=KhPosts.state(chap,ch),was=s.i+'/'+s.w;
    for(const j of KhPosts.view(chap,ch).jobs)s.n[j.id]=j.need;assert.equal(KhPosts.view(chap,ch).phase,'turnin');
    const home=KhPosts.here();assert.equal(home.chap,chap);
    khSetMode(1);await step(1);khSetMode(2);
    assert(await step(420,()=>s.i+'/'+s.w!==was),chap+' 做完了没自己回去交');
    const kills=ch.kills;assert(await step(420,()=>ch.kills>kills+1),chap+' 交完没接着打');
    if(chap==='youshan'){
      // 推一下摇杆，松手以后接着办事
      await step(3);G.input.mx=1;await step(1);G.input.mx=0;const at=ch.kills;assert(await step(300,()=>ch.kills>at+1),'松开摇杆就停了')
    }
  }

  if(what==='jam'){
    // 幽都山的石缝：人和怪隔着石头，谁也打不着谁。全自动僵五秒就自己出来
    const ch=hero('mage',26);await go('youshan');khSetMode(2);
    const g=G,p=g.player,Q=Ridge.QGeo,e=g.units.find(u=>u.team===1&&u.alive&&u.mob&&!u.elite);
    const pin=()=>{p.x=p.px=1680.67;p.y=p.py=-2671.04;e.x=e.px=e.hx=1693;e.y=e.py=e.hy=-2643;e.combat=true;e.combatT=g.t;e.target=p.id;e.threat={[p.id]:50}};
    pin();assert(Q.free(p.x,p.y)&&!Q.landing(p.x,p.y)&&!Q.clear(p.x,p.y,e.x,e.y),'这处石缝变了，换一处');
    assert(await step(12,()=>Q.landing(p.x,p.y)||Q.clear(p.x,p.y,e.x,e.y)),'卡在石缝里出不来')
  }

  if(what==='leap')for(const [lv,chap,want] of [[20,'qing','youshan'],[30,'youshan','zhuolu'],[40,'south','bell'],[40,'youshan','bell'],[40,'zhuolu','bell']]){
    const ch=hero('mage',lv);ch.posts={v:1,[chap]:{i:KhPosts.chain(chap,ch).length,w:0,on:0,n:{}}};await go(chap);await step(1);
    let world=0;const open=WorldAtlas.open;WorldAtlas.open=()=>{world++};
    const h=KhPosts.here();if(lv===40)assert(KhPosts.lines(h.chap,ch)[0].txt.includes('满级了'));
    h.go();await calm();await step(1);WorldAtlas.open=open;
    assert.equal(world,0,lv+' 级在 '+chap+' 只弹了世界地图');assert.equal(G.ridge?zoneOf():G.pine?.zone,want,lv+' 级在 '+chap)
  }
  function zoneOf(){return G.zone.id}

  if(what==='elites'){
    const ch=hero('warrior',39);
    for(const [chap,lv,n] of [['zhuolu',39,3],['youshan',30,3],['qing',22,3],['south',12,3]]){
      ch.lv=lv;ch.posts={v:1,[chap]:{i:KhPosts.chain(chap,ch).length,w:0,on:0,n:{}}};await go(chap);await step(2);
      const L=KhElites.list(G);assert.equal(L.length,n,chap+' 该标 '+n+' 只，实际 '+L.map(a=>a.n));
      for(const a of L){assert(a.n&&a.lv>0&&Number.isFinite(a.x+a.y)&&a.left===0);assert.match(KhElites.label(a),/^\S+ \d+$/)}
      // 打倒一只：灰掉，写还有几分钟
      const mob=L[0].mob;
      if(G.ridge)Ridge.QL.state.eliteNext={[mob]:Date.now()+25*60000};
      else if(G.ql){const i=G.spawns.findIndex(s=>s.mob===mob),u=G.units.find(u=>u.spawnI===i);if(u)u.alive=false;G.respawn.push({i,t:240})}
      else{const area={greymane:'wolves',hook:'pit',shardmom:'crystal'}[mob];G.pine.state.eliteNext={[area]:(G.pine.state.seconds??G.pine.t)+150};for(const u of G.units)if(u.mob===mob)u.alive=false}
      if(!G.pine){
        for(const u of G.units)if(u.mob===mob)u.alive=false;
        const a=KhElites.list(G).find(a=>a.mob===mob);assert(a.left>200);assert.match(KhElites.label(a),G.ridge?/ 25 分钟后$/:/ 4 分钟后$/)
      }
      RegionAtlas.open();assert.equal(SCREEN,'region');const html=document.querySelector('#s-region').innerHTML;
      for(const a of L)assert(html.includes('data-site="elite-'+a.mob+'"'),chap+' 右栏没有 '+a.n);assert(html.includes('ra-elite'));
      RegionAtlas.close()
    }
    assert.equal(KhElites.wait(59),'1 分钟内');assert.equal(KhElites.wait(61),'2 分钟后');
    // 赤鬃狼：第 60 只必给，只给一次
    delete ch.mounts;ch.khEliteKills={greymane:30,hook:28};G=null;MRND=()=>.9999;
    onKill(ch,{mob:'greymane',lv:5,elite:1},false);assert(!khMountOwned(ch,'wolf'));assert.equal(khEliteTotal(ch),59);
    onKill(ch,{mob:'leisi',lv:39,elite:1},false);assert(khMountOwned(ch,'wolf'),'第 60 只没给');assert(!khWolfDue(ch));
    // 有更好的没穿，提醒一次
    const low=hero('warrior',4);low.bag.push(greenFor('warrior','chest',3));delete low.eq.chest;G=null;South.enter('waste');await calm();await pop();PAUSED=false;
    const q=G.pine.quest;q.guide(true);let seen=0,on=false;
    await step(30,()=>{const h=q.info().hint||'',now=h.includes('换上更好的');if(now&&!on)seen++;on=now;return false});assert.equal(seen,1,'该提醒一次，实际 '+seen)
  }

  if(what==='zones'){
    // 一个红圈炸开时，放圈的怪正好被反伤打死，它的其余红圈跟着没掉
    const ch=hero('warrior',5),g=G=baseG('field',7,{auto:false}),p=mkHero(g,charStats(ch),0,0,true),e=mkMob(g,'wolf',5,400,0,{});
    for(let i=0;i<3;i++)g.zones.push({s:e.id,t:.01,x:900,y:900,r:20,dmg:1,kind:'c'});
    const ev0=ev;ev=(G,o)=>{if(o.k==='boom')g.zones.length=0;return ev0(G,o)};
    try{tickG(g)}finally{ev=ev0}
    assert.equal(g.zones.length,0);assert(p.alive);G=null
  }
  return 1
}
(async()=>{
  const only=process.argv[3],L=['gear','ending','auto:south','auto:qing','auto:youshan','auto:zhuolu','jam','leap','elites','zones'];
  for(const k of only?[only]:L){await lib(file).run(play,{},k);console.log('通过 · '+k)}
})().catch(e=>{console.error(String(e.stack).slice(0,1500));process.exitCode=1});
