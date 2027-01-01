'use strict';
// node tests/posts-ridge-ui.cjs [index.html]
// 幽都山、涿鹿据点的操作：点任务栏、点人、接交任务窗、采集、探路、精英、自动只挑任务怪、滑翔、变身、任务页、地图开放等级。
const {run}=require('./posts-lib.cjs')(process.argv[2]);
run(async()=>{
  const settle=async()=>{for(let i=0;i<40;i++)await Promise.resolve()};
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;localStorage.setItem('kh_party05_tut_field','1');
  const {QL:L,Posts:P,Flight:F,Beast:B}=Ridge,gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const make=lv=>{const ch=newChar('star','zhong','warrior','乙');ch.lv=lv;for(const s of SLOTS){const id=greenFor('warrior',s,tierOf(lv));if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[s]=id}eachSkillBar(ch,lvLearn);return ch};
  const enter=async(lv,zone)=>{SAVE.chars.length=0;G=null;addChar(make(lv));enterCity();await settle();const ok=await Journey.warp(zone);await settle();return ok};
  const tick=(n=1)=>{while(n-->0){NOW+=TICK;tickG(G);metaEvents();drainEvents(G);G.ev.length=0;if(G.tick%6===0)slowTick()}};
  const stand=p=>{Object.assign(G.player,{x:p.x,y:p.y,px:p.x,py:p.y});tick(8)};
  const ev=(p,id=7)=>({pointerId:id,clientX:p.x*CSSH/LH,clientY:p.y*CSSH/LH,button:0,type:'pointerup',preventDefault(){}});
  const kill=e=>{engage(G,e,G.player);dealDmg(G,G.player,e,1e9,{phys:1,raw:1});tick(2)};
  let page=null;KhPlate.page=(t,p,html,btns)=>{page={t,html,btns}};
  const press=async t=>{const b=page.btns.find(b=>b.t===t);assert(b,'没有按钮 '+t+'：'+page.btns.map(b=>b.t));page=null;b.fn();await settle()};
  // 地图只看等级
  assert.equal(await enter(19,'youshan'),false);assert.equal(await enter(29,'zhuolu'),false);
  for(const [zone,lv] of [['youshan',20],['zhuolu',30]]){
    assert(await enter(lv,zone),zone+' 进不去');
    if(!KhPosts.chain(zone,CH).length){console.log(zone+' 名册还是空的，跳过');continue}
    const view=()=>KhPosts.view(zone,CH),who=()=>view().post.npc.name;
    assert.equal(KhPosts.here(),P.host());assert.equal(HUD.ctxOn?.s.includes('说话')||false,P.near());
    // 站到远处点任务栏：开始走，再点一下停
    const n=P.guide();assert(n&&n.n.includes(who()));
    assert.equal(G.npcs.filter(a=>a.n.includes(who())).length,1,'同一个人站了两处');
    const names=G.npcs.map(a=>a.home+a.n);assert.equal(new Set(names).size,names.length);
    stand(Ridge.QGeo.snap(n.x-320,n.y+60));assert(gap(G.player,n)>90);
    assert.equal(HUD.track[1].id,'npc');
    const old=khTrackHit;let row=HUD.track[1];khTrackHit=()=>row;
    L.tap(ev({x:LW/2,y:LH/2}));assert(G.ridge.road&&P.run);assert(HUD.track[0].txt.startsWith('赶路'));
    L.tap(ev({x:LW/2,y:LH/2}));assert(!G.ridge.road&&!P.run);
    // 点人：走过去自动开口
    CAM.x=G.player.x;CAM.y=G.player.y;const [sx,sy]=W2S(n.x,n.y);
    L.point(ev({x:sx,y:sy-30}),{x:sx,y:sy-30});L.release(ev({x:sx,y:sy-30}));PT.clear();assert(G.ridge.road,'点人没走');
    for(let i=0;i<900&&!page;i++)tick();
    assert(page?.t.includes(who()),'走到了没开口');assert(PAUSED);
    await press('稍后');assert.equal(view().phase,'offer');assert(HUD.ctxOn.s==='和'+who()+'说话');
    HUD.ctxOn.fn();await press('接下');assert.equal(view().phase,'work');assert(P.run);
    // 逐项做：怪窝密度、只算该打的怪、采集、探路、精英
    for(let guard=0;view().phase!=='end'&&view().at?.k!=='dungeon'&&guard<60;guard++){
      const v=view();
      // 云上的一轮接下就被送上去了。真跑在 posts-ridge-trips.cjs，这里先下来接着查别的。
      if(G.ridge.cloud){assert(v.at?.trip==='cloud');assert(await Ridge.cross())}
      if(v.phase!=='work'){
        stand(P.guide());P.halt();if(page)page=null;P.talk();
        if(v.phase==='offer')await press('接下');else{await press('交任务');if(page)await press(page.btns[0].t)}
        P.halt();continue
      }
      const j=v.at;P.halt();
      if(j.trip in B.forms&&B.form!==j.trip){B.leave();assert(B.enter(j.trip));tick(2)}
      if(j.trip==='cloud'){KhPosts.hit(zone,CH,j.id,99);tick(2)}
      else if(j.k==='kill'){
        const nest=P.brood(j);assert(nest.length>=6&&nest.length<=(j.trip?24:9),j.id+' 怪窝 '+nest.length);
        const at=nest[0].home;stand(Ridge.QGeo.snap(at.x+30,at.y));tick(30);
        const live=P.targets(j).filter(e=>gap(e,at)<1100);assert(live.length>=Math.min(6,nest.length-2),j.id+' 只有 '+live.length+' 只');
        for(const e of live)assert(e.lv===j.lv||e.wildPoint.job!==j.id);
        assert(P.hunt().length&&P.hunt().every(m=>j.mobs.includes(m)),'挑怪不对');
        if(j.have===0)for(let i=0;i<6;i++){G.player.hp=G.player.hpMax;tick()}
        const e=P.targets(j)[0];assert(e);const was=view().jobs.find(a=>a.id===j.id).have;kill(e);assert(view().jobs.find(a=>a.id===j.id).have>was);
        KhPosts.hit(zone,CH,j.id,99);tick(2)
      }else if(j.k==='boss'){
        const at=P.at(j.at);stand(Ridge.QGeo.snap(at.x+260,at.y));tick(30);
        const e=G.units.find(e=>e.postJob===j.id);assert(e&&e.elite&&e.name===j.name,'精英没来 '+j.id);
        assert.equal(G.units.filter(u=>u.mob===j.mob&&u.elite&&u.alive).length,1);
        // 走远再回来还在
        const far=P.at(v.post.npc.at);if(gap(far,at)>2300){stand(far);tick(30);assert(!G.units.includes(e));stand(Ridge.QGeo.snap(at.x+260,at.y));tick(30)}
        const b=G.units.find(e=>e.postJob===j.id);assert(b);kill(b);assert(view().jobs.find(a=>a.id===j.id).ok,'精英没算')
      }else if(j.k==='pick'){
        const all=P.nodes(j),n0=all[0];assert(all.length>j.n);
        stand(n0);for(const e of G.units.filter(e=>e.team===1))Ridge.QWild.drop(G,e);G.ridge.wild.quiet=G.t+9;
        G.input.mx=G.input.my=0;for(let i=0;i<60&&!n0.till;i++)tick();
        assert.equal(view().jobs.find(a=>a.id===j.id).have,j.have+1,'没采到 '+j.id);assert(n0.till>G.t+20);
        KhPosts.hit(zone,CH,j.id,99);tick(2)
      }else if(j.trip==='fly'){
        stand(P.at(j.at));tick(4);assert(!view().jobs.find(a=>a.id===j.id).ok,'走过去不算滑翔');
        assert(F.pads[j.from],'没写从哪个台子起飞 '+j.id);stand(Ridge.QXY(j.from,...F.pads[j.from]));P.go(j.id);assert(F.active,'没起飞');
        for(let i=0;i<1500&&F.active;i++)tick();P.halt();assert(!F.active&&view().jobs.find(a=>a.id===j.id).ok,'飞到了没算 '+j.id)
      }else if(j.k==='look'){stand(P.at(j.at));tick(4);assert(view().jobs.find(a=>a.id===j.id).ok)}
      if(view().phase==='turnin'){L.status();assert.equal(P.hunt().length,0,'做完没停手');assert(HUD.track[1].mark==='?')}
    }
    assert.equal(view().at.k,'dungeon');
    // 副本门口
    const gate=Ridge.QPts[Object.keys(Ridge.QFerry.gates).find(k=>Ridge.QFerry.gates[k]===view().at.dg)];
    CH.lv=Math.max(CH.lv,view().post.lv[0]|0);stand(L.spawn(gate.id));assert(HUD.ctxOn.s.startsWith('进入'),HUD.ctxOn?.s);
    // 任务页
    assert(L.questHTML().includes('data-kp="go"')&&L.questHTML().includes('同伴'));
    // 地图窗要的数据
    const r=L.region(G);assert(r.goal&&r.sites.length===18);
    // 可去可不去的玩法
    for(const e of G.units)e.combat=false;
    if(zone==='youshan'){
      // 只有起飞台能起飞。别处点了是带路过去，不会当场飞起来
      for(const id of ['s01','s02','s05','s06','s08','s13','s15']){stand(L.spawn(id));tick(2);L.launch();assert(!F.active,id+' 没有台子也飞起来了');assert(G.ridge.road,id+' 没带去起飞台');L.cancel();assert(HUD.ctxOn?.s!=='起飞')}
      for(const id of Object.keys(F.pads)){const a=Ridge.QXY(id,...F.pads[id]);assert(Ridge.QGeo.free(a.x,a.y,false,6)&&Ridge.QGeo.landing(a.x,a.y),id+' 起飞台站不住');
        assert(Ridge.QGeo.path(...Object.values((({x,y})=>({x,y}))(L.spawn(id))),a.x,a.y)?.length,id+' 走不到起飞台')}
      stand(Ridge.QXY('s03',...F.pads.s03));tick(9);assert.equal(HUD.ctxOn?.s,'起飞');HUD.ctxOn.fn();assert(F.active,'不能起飞');tick(40);assert(F.data.z>.5);
      stand(L.spawn('s08'));F.touchDown();for(let i=0;i<60&&F.active;i++)tick();assert(!F.active,'没落地');assert.equal(G.ridge.id,'s08')
    }else for(const f of ['rhino','tiger','ape']){assert(B.enter(f),'变不了 '+f);tick(3);assert.equal(B.form,f);B.leave()}
    // 每个精英面前倒下一次：回到据点的人身边，三百步内没有怪，全自动歇好了自己再去
    const list=KhPosts.chain(zone,CH),near=()=>Math.min(9999,...G.units.filter(e=>e.team===1&&e.alive).map(e=>gap(e,G.player)));
    for(let i=0;i<list.length;i++)for(let w=0;w<list[i].waves.length;w++){
      const n=P.at(list[i].npc.at);
      for(const j of list[i].waves[w].jobs)if(j.k==='kill'&&j.trip!=='cloud')for(const o of P.brood(j))assert(gap(o.home,n)>300,list[i].id+' 的人离怪窝太近 '+j.id);
      const boss=list[i].waves[w].jobs.find(j=>j.k==='boss'&&j.trip!=='cloud');if(!boss)continue;
      CH.lv=list[i].lv[0]|0;syncHero();CH.posts[zone]={i,w,on:1,route:1,n:Object.fromEntries(list[i].waves[w].jobs.filter(j=>j!==boss).map(j=>[j.id,j.n||1]))};
      P.host().after();khSetMode(2);const at=P.at(boss.at);stand(Ridge.QGeo.snap(at.x+20,at.y));tick(20);assert(G.units.some(e=>e.postJob===boss.id));
      dealDmg(G,G.units.find(e=>e.postJob===boss.id),G.player,1e9,{raw:1});tick(1);assert(!G.player.alive);
      for(let t=0;t<200&&!G.player.alive;t++)tick();
      assert(G.player.alive&&gap(G.player,n)<110,boss.id+' 复活在 '+(gap(G.player,n)|0));assert(near()>300,'复活处有怪 '+near());
      for(let t=0;t<30*40&&!G.ridge.road;t++)tick();assert(P.run&&G.ridge.road,boss.id+' 复活后没接着去');P.halt()
    }
    // 本章做完了：就近找没有怪的地方
    CH.posts[zone]={i:list.length,w:0,on:0,n:{}};for(const id of zone==='youshan'?['s07','s12','s14']:['g05','g10','g17']){
      L.setup(id);tick(8);dealDmg(G,G.units.find(e=>e.team===1),G.player,1e9,{raw:1});for(let t=0;t<200&&(t<3||!G.player.alive);t++)tick();
      assert(G.player.alive&&near()>250,id+' 复活处有怪 '+near())
    }
    // 替玩家锁的那只，任务换了就松开；玩家亲手点的先打完
    { const i=list.findIndex(p=>p.waves.some(w=>w.jobs.some(j=>j.k==='boss')&&w.jobs.length>1)),w=list[i].waves.findIndex(w=>w.jobs.some(j=>j.k==='boss')),b=list[i].waves[w].jobs.find(j=>j.k==='boss'),o=list[i].waves[w].jobs.find(j=>j!==b);
      CH.lv=list[i].lv[1]|0;CH.xp=0;syncHero();CH.posts[zone]={i,w,on:1,route:1,n:{},at:b.id};khSetMode(2);const at=P.at(b.at);stand(Ridge.QGeo.snap(at.x+300,at.y));
      P.go();for(let t=0;t<200&&!G.player.pick;t++){G.player.hp=G.player.hpMax;tick()}
      assert.equal(G.byId[G.player.pick]?.postJob,b.id,'没锁上精英');
      assert.equal(P.hunt().length,0,'找精英的时候还在招惹旁边的怪');
      KhPosts.hit(zone,CH,b.id);tick(12);assert(!G.player.pick,'任务换了没松开');
      const e=G.units.find(e=>e.team===1&&e.alive&&!e.postJob&&gap(e,G.player)<800);
      if(e){P.halt();L.cancel();G.input.target=e.id;tick(1);assert.equal(G.player.pick,e.id);P.go();L.cancel();tick(12);assert(G.player.pick===e.id&&!G.ridge.road||!e.alive,'亲手点的怪被带路拽走')}
      P.halt();khSetMode(1) }
    assert(saveGame()&&khCheckImport(JSON.parse(localStorage.getItem('kh_party05_save_v2'))));
    khTrackHit=old;console.log(zone+' 操作通过')
  }
}).catch(e=>{console.error(e.stack||e);process.exitCode=1});
