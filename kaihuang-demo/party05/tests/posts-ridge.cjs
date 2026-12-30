'use strict';
// node tests/posts-ridge.cjs [index.html] [youshan|zhuolu] [职业] [种子]
// 无画面自动把一章的据点从头跑到副本门口：真战斗时钟、真寻路，弹窗自动点大按钮。再查老角色按等级对号入座。
const {run}=require('./posts-lib.cjs')(process.argv[2]);
const arg=process.argv.slice(3),chap=arg.includes('zhuolu')?'zhuolu':'youshan',cls=arg.find(a=>['warrior','hunter','mage','priest','rogue','paladin','warlock'].includes(a))||'hunter';
run(async(chap,cls,verbose,seed)=>{
  const settle=async()=>{for(let i=0;i<40;i++)await Promise.resolve()};
  const from=chap==='youshan'?20:30,z=chap==='youshan'?'s':'g',Q=Ridge.QL;
  let frames=0,kills=0,downs=0;
  Date.now=()=>1798500000000+Math.round(frames*TICK*1000);
  Math.random=MRND=mkRng(seed);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const make=(lv,extra={})=>{
    const ch=newChar('seal','human',cls,'甲');Object.assign(ch,{lv,gold:400,pot:20,...extra});
    for(const s of SLOTS){const id=greenFor(cls,s,tierOf(lv));if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[s]=id}
    eachSkillBar(ch,lvLearn);return ch
  };
  // 弹窗换成自动点大按钮。
  let asked=0;
  KhPlate.page=(t,p,html,btns)=>{asked++;const b=btns.find(b=>b.big)||btns[0];queueMicrotask(()=>b.fn())};
  const enter=async ch=>{SAVE.chars.length=0;G=null;assert(addChar(ch));enterCity();await settle();assert(await Journey.warp(chap));await settle();assert.equal(G.ridge.id[0],z)};
  const fit=()=>{
    for(const j of botTrees(cls,0))for(const t of TREE[cls][j].t)for(let i=0;i<t.max;i++)if(!talAdd(CH,t.id))break;
    equipBest(CH);if(CH.bag.length>khBagCap(CH)-6)sellJunk(CH);syncHero()
  };
  function tick(){
    const g=G,alive=g.player.alive;frames++;NOW+=TICK;tickG(g);
    for(const e of g.ev){if(e.k==='kill')kills++;if(e.k==='die'&&e.u===g.player.id){downs++;if(verbose)console.log('倒下 '+v().at?.id+' '+CH.lv+'级 '+sec()+'秒 '+G.ridge.id+' '+g.units.filter(u=>u.team===1&&u.combat).map(u=>u.name+u.lv+(u.elite?'精':'')))}}
    metaEvents();drainEvents(g);g.ev.length=0;
    if(g.tick%6===0)slowTick()
  }
  /* —— 一、整章跑通 —— */
  await enter(make(from));fit();
  const v=()=>KhPosts.view(chap,CH),sec=()=>Math.round(frames*TICK);
  const where=()=>JSON.stringify({sec:sec(),lv:CH.lv,xp:Math.round(CH.xp/xpNeed(CH.lv)*100)/100,post:v().post?.id,phase:v().phase,at:v().at?.id,have:v().at?.have,site:G.ridge.id,xy:[~~G.player.x,~~G.player.y],hp:~~G.player.hp,near:['kill','boss'].includes(v().at?.k)?Ridge.Posts.targets(v().at).length:0,road:G.ridge.road?.length,run:Ridge.Posts.run,kills,downs});
  khSetMode(2);KhPosts.here().go();
  let mark='',since=0,post='',t0=0,k0=0,lv=CH.lv;const rows=[],trips={};
  let gates=0;
  const report=()=>{
    console.log(chap+' '+cls+' 据点做完 '+where()+' 弹窗 '+asked);console.table(rows);
    const total=[];for(let l=from;l<from+10;l++)total.push(xpNeed(l));
    const got=total.slice(0,CH.lv-from).reduce((a,b)=>a+b,0)+(CH.lv<from+10?CH.xp:0);
    console.log('占本章经验 '+Math.round(got/total.reduce((a,b)=>a+b,0)*1000)/10+'%　用时 '+Math.round(sec()/6)/10+' 分钟')
  };
  while(true){
    if(CH.lv!==lv){lv=CH.lv;fit();if(khMode(G)!==2)khSetMode(2)}
    const x=v();
    if(x.post&&x.post.id!==post){
      if(post)rows.push({据点:post,分钟:Math.round((sec()-t0)/6)/10,打怪:kills-k0,做完等级:CH.lv+Math.round(CH.xp/xpNeed(CH.lv)*100)/100});
      post=x.post.id;t0=sec();k0=kills
    }
    if(x.phase==='end')break;
    // 走到副本门口就算打通几趟；末尾有两座副本的，一座一座走过去。
    if(x.phase==='work'&&x.at.k==='dungeon'&&HUD.ctxOn?.s==='进入'+DUNGEON[x.at.dg].n){
      if(!gates){gates=1;report()}
      console.log('走到了'+DUNGEON[x.at.dg].n+'门口');
      for(let i=x.at.have;i<x.at.need;i++)KhPosts.clear(x.at.dg);
      if(v().phase==='turnin')break;
      KhPosts.here().go();continue
    }
    const now=[x.post.id,x.phase,x.jobs.map(j=>j.have)].join();
    if(now!==mark){mark=now;since=frames;if(verbose)console.log(where())}
    if((frames-since)*TICK>240)throw Error('四分钟没有进展 '+where());
    if((frames-since)*TICK>20&&(frames-since)%150===0&&!Ridge.Posts.run)KhPosts.here().go();
    tick();
    if(PAUSED)await settle();
    if(sec()>9000)throw Error('太久 '+where());
    if(frames%3000===0)await settle()
  }
  assert.equal(v().phase,'turnin');
  /* —— 二、老角色 —— */
  for(const main of [0,9,19,25,40])for(const L of [20,25,30,34,40]){
    if(L<from)continue;
    const old={main,mode:1,clock:9,visits:{s01:true,s03:true},last:{s:{id:'s03',x:0,y:0}},track:'s02',sides:{s00:true},hunts:{m01:7},rewards:{s00:1},cloud:{active:true,letter:2,herbs:1,visits:1},journey:{parts:{m05:1},map:'s',maps:{s:{main:Math.min(20,main),track:''},g:{main:Math.max(20,main),track:''}}}};
    for(let i=0;i<main;i++)old.rewards['m'+String(i).padStart(2,'0')]=1;
    // 第 3 项做完了没领到，应当补一次，只补一次。
    const due=main>3;if(due)delete old.rewards.m03;
    const ch=make(L,{ridgeV1:JSON.parse(JSON.stringify(old))});
    const before=JSON.stringify([ch.eq,ch.name]),gold=ch.gold,xp=ch.xp;
    await enter(ch);
    const s=CH.posts[chap],list=KhPosts.chain(chap,CH),want=KhPosts.seat(chap,make(L));
    assert.equal(s.i,want,'对号入座 '+main+'/'+L);
    assert(want===list.length||L>=list[want].lv[0]-1&&L<=list[want].lv[1]);
    assert.equal(JSON.stringify([CH.eq,CH.name]),before);assert(CH.lv>=L);
    assert.equal(CH.gold,gold+(due?52:0));if(due&&L<LV_CAP)assert(CH.xp>xp||CH.lv>L);
    assert.equal(CH.ridgeV1.main,main);assert.equal(CH.ridgeV1.hunts.m01,7);assert.equal(CH.ridgeV1.visits.s03,true);
    assert.equal(CH.ridgeV1.cloud.letter,2);assert.equal(CH.ridgeV1.cloud.active,false);
    const g=CH.gold;await enter(CH);assert.equal(CH.gold,g,'只补一次');
    assert(khCheckImport(JSON.parse(localStorage.getItem('kh_party05_save_v2'))),'存档过不了校验');
    for(let i=0;i<60;i++)tick()
  }
  console.log('老角色对号入座通过')
},chap,cls,!!process.env.VERBOSE,Number(arg.find(a=>/^\d+$/.test(a)))||50207).catch(e=>{console.error(e.stack||e);process.exitCode=1});
