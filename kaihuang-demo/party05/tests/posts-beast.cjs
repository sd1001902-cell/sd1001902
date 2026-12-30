'use strict';
// node tests/posts-beast.cjs [index.html] [职业…]
// 涿鹿三处化身任务：全自动自己变、自己打、自己变回来交差；不变身打倒的不算；骑马、倒下、离图、读档都不卡。
const {run}=require('./posts-lib.cjs')(process.argv[2]);
const pick=process.argv.slice(3);
run(async(pick)=>{
  const settle=async()=>{for(let i=0;i<40;i++)await Promise.resolve()};
  const Q=Ridge.QL,B=Ridge.Beast,P=Ridge.Posts,book=KhPosts.book('zhuolu').posts;
  let frames=0,downs=0,most=0,mark=[];
  Date.now=()=>1798500000000+Math.round(frames*TICK*1000);Math.random=MRND=mkRng(50207);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;localStorage.setItem('kh_party05_tut_field','1');
  KhPlate.page=(t,p,h,b)=>{const x=b.find(b=>b.big)||b[0];queueMicrotask(()=>x.fn())};
  const v=()=>KhPosts.view('zhuolu',CH);
  async function tick(n=1){
    for(let i=0;i<n;i++){
      const g=G,was=v().jobs.reduce((a,j)=>a+j.have,0);frames++;NOW+=TICK;tickG(g);
      for(const e of g.ev)if(e.k==='die'&&e.u===g.player.id)downs++;
      metaEvents();drainEvents(g);g.ev.length=0;if(g.tick%6===0)slowTick();
      const now=v().jobs.reduce((a,j)=>a+j.have,0);if(now>was)mark.push([frames,now-was]);mark=mark.filter(m=>frames-m[0]<15);most=Math.max(most,mark.reduce((a,m)=>a+m[1],0));      // 半秒之内一起倒的算一下
      if(PAUSED)await settle()
    }
  }
  const make=(cls,lv)=>{
    const ch=newChar('seal','human',cls,'甲');Object.assign(ch,{lv,gold:400,pot:20});
    for(const s of SLOTS){const id=greenFor(cls,s,tierOf(lv));if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[s]=id}
    eachSkillBar(ch,lvLearn);return ch
  };
  async function start(cls,i,on=0,extra=0){
    const p=book[i],w=p.waves.length-1,ch=make(cls,p.waves[w].jobs[0].lv-1+extra);
    ch.posts={v:1,zhuolu:{i,w,on,n:{}}};SAVE.chars.length=0;G=null;assert(addChar(ch));enterCity();await settle();assert(await Journey.warp('zhuolu'));await settle();
    for(const j of botTrees(cls,0))for(const t of TREE[cls][j].t)for(let k=0;k<t.max;k++)if(!talAdd(CH,t.id))break;syncHero();
    const n=Q.smooth(...p.npc.at),me=G.player;me.x=me.px=n.x+50;me.y=me.py=n.y+40;await tick(5);
    return {p,w,jobs:p.waves[w].jobs}
  }
  const near=(id,dx=200)=>{const j=v().jobs.find(j=>j.id===id),q=Q.smooth(...j.at),me=G.player;me.x=me.px=q.x-dx;me.y=me.py=q.y;return j};
  /* —— 一、七个职业全自动 —— */
  const rows=[];
  for(const cls of pick.length?pick:['warrior','paladin','priest','mage','hunter','rogue','warlock'])for(const i of [0,1,2]){
    const {p,w,jobs}=await start(cls,i),trip=jobs[0].trip;let t0=frames,seen=0,low=1;downs=most=0;
    khSetMode(2);CH.khMounted=1;khMountSync(G,CH);P.go();
    while(true){
      await tick();if(B.form)seen=1;assert(!B.form||B.form===trip,'变错了');low=Math.min(low,G.player.hp/G.player.hpMax);
      if(CH.posts.zhuolu.i>i||frames-t0>30*300)break
    }
    assert(CH.posts.zhuolu.i===i+1,cls+' '+p.name+' 五分钟没做完 '+JSON.stringify([v().phase,v().at?.id,v().jobs.map(j=>j.have),B.form,P.run,~~G.player.x,~~G.player.y]));
    assert(seen);assert.equal(B.form,'','交差前要变回来');
    const gift=p.waves[w].gift.gear;assert(CH.bag.includes(gift)||Object.values(CH.eq).includes(gift),'奖励没到手');
    rows.push({职业:cls,据点:p.name,秒:Math.round((frames-t0)*TICK),一下最多倒:most,最低血:Math.round(low*100)+'%',倒下:downs})
  }
  console.table(rows);
  /* —— 二、按键、不变身不算、手动 —— */
  for(const mode of [0,1]){
    const {jobs}=await start('mage',0,1);khSetMode(mode);await tick(12);
    assert.equal(HUD.ctxOn?.s,'化身巨犀');assert(HUD.track.some(l=>l.txt==='化身巨犀打倒的才算'));assert.equal(HUD.track.length,3);
    near('zhushui7');await tick(40);
    const e=P.targets(v().at)[0];assert(e,'没有怪');
    dealDmg(G,G.player,e,1e6,{raw:1});await tick(3);assert.equal(v().jobs[0].have,0,'没变身也算了');assert.equal(B.form,'','手动不替玩家变');
    HUD.ctxOn.fn();assert.equal(B.form,'rhino');P.halt();await tick(12);assert(!HUD.track.some(l=>l.id==='shape'));assert(HUD.ctxOn?.s!=='化身巨犀');
    for(let k=0;k<30*90&&v().phase==='work';k++){const f=P.targets(v().at).sort((a,b)=>Math.hypot(a.x-G.player.x,a.y-G.player.y)-Math.hypot(b.x-G.player.x,b.y-G.player.y))[0];if(f&&k%40===0&&!G.ridge.road)P.go();if(k%6===0)Q.beastAction(1);await tick()}
    assert.equal(v().phase,'turnin','手动打不完');await tick(30*6);assert.equal(B.form,'','打完要变回来')
  }
  /* —— 三、精英没变身打倒：不算，过一会儿再来 —— */
  {await start('hunter',1,1);CH.posts.zhuolu.n={yinma8:12};khSetMode(0);near('yinma9');await tick(60);
   const j=v().at;let e=P.targets(j)[0];assert(e&&e.elite);dealDmg(G,G.player,e,1e7,{raw:1});await tick(30);assert.equal(v().at.have,0);assert.equal(P.targets(j).length,0);
   await tick(30*32);e=P.targets(j)[0];assert(e,'精英没回来');assert(B.enter('tiger'));dealDmg(G,G.player,e,1e7,{raw:1});await tick(3);assert.equal(v().phase,'turnin')}
  /* —— 四、骑马、倒下、离图、读档 —— */
  {await start('priest',2,1);khSetMode(2);CH.khMounted=1;khMountSync(G,CH);near('yuanqi8',420);P.go();
   for(let k=0;k<30*20&&B.form!=='ape';k++)await tick();assert.equal(B.form,'ape');assert(!khMountAvailable(G));assert.equal(khRideSpeed(G,G.player),1);
   Q.beastAction(1);await tick(3);downs=0;dealDmg(G,P.targets(v().at)[0]||G.units.find(u=>u.team===1),G.player,1e9,{raw:1});await tick(2);
   if(G.player.alive){G.player.hp=0;kill(G,G.player,null);await tick(2)}
   assert(!G.player.alive);assert.equal(B.form,'','倒下还是兽形');const had=v().jobs[0].have;
   for(let k=0;k<30*240&&v().phase==='work';k++)await tick();assert.equal(v().phase,'turnin','倒下以后没接着来');assert(v().jobs[0].have>=had);
   for(let k=0;k<30*90&&CH.posts.zhuolu.i===2;k++)await tick();assert.equal(CH.posts.zhuolu.i,3)}
  {await start('rogue',0,1);khSetMode(2);near('zhushui7',300);P.go();for(let k=0;k<30*20&&!v().jobs[0].have;k++)await tick();
   assert.equal(B.form,'rhino');Q.beastAction(1);const n=v().jobs[0].have;Q.save();assert(khCheckImport(JSON.parse(localStorage.getItem('kh_party05_save_v2'))),'存档过不了校验');
   assert(await Journey.warp('youshan'));await settle();assert.equal(G.ridge.id[0],'s');assert.equal(B.form,'','换了图还是兽形');await tick(30);assert(!HUD.track.some(l=>l.id==='shape'));
   assert(await Journey.warp('zhuolu'));await settle();await tick(12);assert.equal(B.form,'','回来还是兽形');assert(v().jobs[0].have>=n);assert.equal(HUD.ctxOn?.s,'化身巨犀');
   G.player.x=G.player.px=Q.spawn('g02').x;G.player.y=G.player.py=Q.spawn('g02').y;khSetMode(0);for(let k=0;k<900&&Q.locked();k++)await tick();
   assert(B.enter('rhino'));Q.travel('g05');await tick(12);assert.equal(G.ridge.id,'g05','没传走');assert.equal(B.form,'','传走以后还是兽形')}
  console.log('化身任务通过')
},pick).catch(e=>{console.error(e.stack||e);process.exitCode=1});
