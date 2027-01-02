'use strict';
// 纯挂机：开全自动以后不碰屏幕（或只点弹窗），量一小时里在干什么
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const R=process.env.KH_ROOT,cfg=JSON.parse(process.argv[2]);
async function play(data,opt){
  const {chap,lv,cls,secs,touch,warp,fac}=opt;
  const settle=async()=>{for(let j=0;j<40;j++)await Promise.resolve()};
  const calm=async()=>{for(let n=0,g=G,all=0;n<5;n++){await settle();if(G!==g||KH_AUTO_BUSY){assert(all++<20000,'场景一直没搭好');g=G;n=-1}}};
  let this_stick=0,frames=0,click=null,pops=[],blocked=0;
  const epoch=data.ch?.last||1798500000000,sec=()=>Math.round(frames*TICK);
  Date.now=()=>epoch+Math.round(frames*TICK*1000);Math.random=MRND=mkRng(opt.seed||5);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  for(const k of ['field','dg'])localStorage.setItem('kh_party05_tut_'+k,'1');
  const seenPop={};
  const press=(t,btns)=>{seenPop[t]=(seenPop[t]||0)+1;click={t,fn:(btns.find(b=>b.big)||btns[0]).fn}};
  KhPlate.page=(t,o,h,btns)=>press(t,btns);popup=(t,h,btns)=>press(t,btns);
  const pop=async()=>{for(let n=0;click;n++){assert(n<40,'弹窗没完没了');const f=click;click=null;f.fn();await settle()}};
  const toasts={},shout=toast;toast=(...a)=>{const k=String(a[0]).replace(/[\d,.]+/g,'#').slice(0,60);toasts[k]=(toasts[k]||0)+1;return shout(...a)};
  const feeds={},fd=feed;feed=(...a)=>{const k=String(a[0]).replace(/[\d,.]+/g,'#').slice(0,50);feeds[k]=(feeds[k]||0)+1;return fd(...a)};
  let ch;
  if(data.save){localStorage.setItem(SAVE_KEY,data.save);loadGame();ch=pickChar(0)}
  else{
    ch=newChar(fac||'seal',FAC[fac||'seal'].races[0],cls,'初行');
    if(lv>1){Object.assign(ch,{lv,gold:lv*20,pot:12});for(const s of SLOTS){const id=greenFor(cls,s,tierOf(ch.lv));if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[s]=id}
      for(const j of botTrees(cls,cls==='warrior'?1:0))for(const t of TREE[cls][j].t)for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
      if(lv>=6&&!khSpec(ch))khMainSet(ch,cls==='warrior'?1:0);eachSkillBar(ch,lvLearn)}
    assert(addChar(ch));
  }
  if(opt.noauto)ch.khNoLoot=1;
  const start={lv:CH.lv,xp:CH.xp,gold:CH.gold,bag:CH.bag.length,cap:khBagCap(CH),pot:CH.pot};
  if(!data.save&&chap==='south'&&lv<3)South.enter((fac||'seal')==='seal'?'pine':'peach');
  else{enterCity();await settle();await pop();await calm();const ok=await Journey.warp(warp||{south:'waste',qing:'marsh'}[chap]||chap);if(!ok)return JSON.stringify({err:'去不了 '+chap})}
  await calm();await pop();
  if(opt.accept&&KhPosts.view(chap,CH).phase==='offer')KhPosts.accept(chap,CH);
  khSetMode(1);for(let i=0;i<60;i++){NOW+=TICK;G.ev.length=0;tickG(G)}await calm();await pop();      // 先站一秒，再像真人那样点开全自动
  khSetMode(2);
  // 像真人那样点一下任务，再把手机放下
  if(opt.tap){const h=KhPosts.here();if(h&&h.chap===chap){h.go();await settle()}}
  // 满级回老地图：自己走到最近的一窝怪旁边再挂
  if(opt.den){for(let i=0;i<90;i++){G.ev.length=0;tickG(G)}const p=G.player,w=G.ridge?.wild,L=w?[...(w.packs||[]),...(w.posts||[])].map(o=>o.home||o).filter(o=>Number.isFinite(o.x)):(G.spawns?.length?G.spawns:G.units.filter(e=>e.team===1)).filter(o=>Number.isFinite(o.x));
    const q=L.sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];if(q){const at=w?Ridge.QGeo.snap(q.x+60,q.y+60):{x:q.x+60,y:q.y+60};p.x=p.px=at.x;p.y=p.py=at.y;if(G.pine){G.pine.p.x=at.x/G.pine.K;G.pine.p.y=at.y/G.pine.KY}khSetMode(1);khSetMode(2)}start.den=q?[Math.round(q.x),Math.round(q.y),L.length]:0}
  let kills=0,deaths=0,idle=0,idleMax=0,idleRun=0,idleAt='',path=0,x0=G.player.x,y0=G.player.y,log=[],lastKey='',hist=[],hunt=0,walk=0,lastKill=0,dry=0,dryMax=0,elites=0,xpPrev=[CH.lv,CH.xp],scene='';
  const pos=[];let stopAt=null,stopWhy='';
  const view=()=>{const v=KhPosts.view(chap,CH);return (v.post?.name||'')+'/'+v.phase+'/'+(v.at?.t||v.end?.t||'')};
  const where=()=>G?(G.pine?'南'+G.pine.zone:G.ridge?'岭'+G.zone.id:G.ql?'泽':G.kind+(G.dgId||'')):SCREEN;
  while(sec()<secs){
    if(click){
      const t=click.t;
      if(!touch){stopAt??=sec();stopWhy='弹窗：'+t;break}
      await pop();await calm();if(G&&khMode(G)!==2&&!G.raid&&touch>1)khSetMode(2);continue}
    const g=G;
    if(!g){stopAt=sec();stopWhy='回到 '+SCREEN;if(touch){enterCity();await calm();await pop();await Journey.warp({south:'waste',qing:'marsh'}[chap]||chap);await calm();khSetMode(2);continue}break}
    frames++;NOW+=TICK;
    if(opt.stick&&g.input){const t=sec();if(t>=opt.stick&&t<opt.stick+1){g.input.mx=1;g.input.my=0;this_stick=1}else if(this_stick){this_stick=0;g.input.mx=g.input.my=0;log.push([t,'松开摇杆'])}}
    try{tickG(g)}catch(e){log.push([sec(),'报错',String(e.stack).slice(0,200)]);if(log.filter(x=>x[1]==='报错').length>20)break}
    for(const e of g.ev){if(e.k==='kill'&&!e.sum){kills++;lastKill=sec()}if(e.k==='die'&&e.u===g.player.id){deaths++;log.push([sec(),'倒下',view(),where(),Math.round(g.player.x)+','+Math.round(g.player.y),g.units.filter(u=>u.team===1&&u.alive&&u.combat).map(u=>(MOB[u.mob]?.n||u.mob)+u.lv+(u.elite?'精':'')).slice(0,5).join(' ')])}}
    metaEvents();if(G===g)drainEvents(g);g.ev.length=0;
    if(!G)continue;
    if(!(g.tick%6))slowTick();
    if(g.pine?.pendingExit)PineField.finishRoute(g.pine);
    if(PEND&&(PEND.t-=TICK)<=0){const f=PEND.fn;PEND=null;f()}
    if(!(frames%120))await settle();
    if(!(frames%60)){
      const p=G?.player;if(!p)continue;
      const war=G.units.some(e=>e.team===1&&e.alive&&e.combat&&!e.reset)&&sec()-lastKill<40,mv=Math.hypot(p.x-x0,p.y-y0);
      path+=mv;
      const now=mv<12&&!war&&p.alive;
      if(now){idle+=2;idleRun+=2;if(idleRun>idleMax){idleMax=idleRun;idleAt=view()+' @'+where()+' '+Math.round(p.x)+','+Math.round(p.y)+' '+sec()+'s'}}else idleRun=0;
      dryMax=Math.max(dryMax,sec()-lastKill);
      const k=view()+'|'+where();if(k!==lastKey){lastKey=k;if(log.length<160)log.push([sec(),CH.lv+'.'+String(Math.round(CH.xp/xpNeed(CH.lv)*100)||0).padStart(2,'0'),k])}
      if(!(frames%(60*300)))hist.push([sec(),CH.lv,CH.xp,CH.gold,kills,deaths,CH.bag.length,CH.khStash?.length||0,idle,where(),Math.round(p.x)+','+Math.round(p.y),CH.pot,khMode(G)]);
      x0=p.x;y0=p.y;
      if(!touch&&idleRun>=(opt.idleStop||900)){stopAt=sec()-idleRun;stopWhy='站着不动：'+view();break}
      if(touch>1&&idleRun>=8){const h=KhPosts.here();if(h&&h.chap===chap){idleRun=0;if(khMode(G)!==2)khSetMode(2);if(h.near()&&KhPosts.view(chap,CH).phase!=='work')h.talk();else h.go()}}
    }
  }
  const eq=Object.entries(CH.eq).filter(([,v])=>v).map(([s,v])=>s+':'+ITEM[v].n+'('+ITEM[v].q+'/'+ITEM[v].il+')');
  return JSON.stringify({chap,cls:CH.cls,start,end:{lv:CH.lv,xp:CH.xp,gold:CH.gold,bag:CH.bag.length,cap:khBagCap(CH),pot:CH.pot,loot:CH.khStash?.length||0},sec:sec(),stopAt,stopWhy,kills,deaths,idle,idleMax,idleAt,dryMax,path:Math.round(path),hist,log,pops:seenPop,toasts:Object.entries(toasts).sort((a,b)=>b[1]-a[1]).slice(0,25),feeds:Object.entries(feeds).sort((a,b)=>b[1]-a[1]).slice(0,25),il:charStats(CH).il,wear:typeof khWearOf==='function'?khWearOf(CH):null,mats:CH.khEco?.goods||null,eq})
}
(async()=>{
  const {run}=require(R+'/tests/posts-lib.cjs')(cfg.html||R+'/index.html');
  let data={};if(cfg.src){const f=path.join(__dirname,cfg.src);data=JSON.parse(fs.readFileSync(f,'utf8'))}
  console.log('RESULT '+await run(play,data,cfg))
})().catch(e=>{console.error(e.stack||e);process.exitCode=1});
