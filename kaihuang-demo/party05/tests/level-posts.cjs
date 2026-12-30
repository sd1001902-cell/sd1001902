'use strict';
// 自动升级测速：照据点任务把一章从头做到升满，四章共用。分章脚本 level-south / level-qing / level-ridge 只是换参数。
//   单独跑一章（同级绿装、零进度起步）：node tests/level-posts.cjs index.html qing [hunter|mage|warrior…] [种子] [seal|star]
//   加 --fake：不进地图，用名册记账代替走路打怪（副本仍真打），核对流程和经验，几秒钟出结果。
//   加 --k=1.8：临时改本章任务经验的总倍率，试快慢用，不改名册。VERBOSE=1 打出每一步。
// 只用各章登记的统一接口 KhPosts.here()：接交任务走到面前开口，做任务时没在赶路没在打就 go()，弹窗点大按钮。
// 真实战斗时钟、自动战斗、寻路、掉落和换装，不发经验、不改攻击力。不计读字、翻背包和网络的时间，没有休息经验。
const fs=require('node:fs');
const CHAPS=['south','qing','youshan','zhuolu'];

async function play(data,opt){
  const {cls,tree,seed,fac}=data,{chap,solo,fake,verbose}=opt;
  const settle=async()=>{for(let j=0;j<40;j++)await Promise.resolve()};
  // 主城和野外是异步搭起来的，都等完再往下走
  const calm=async()=>{for(let n=0,g=G,all=0;n<5;n++){await settle();if(G!==g||KH_AUTO_BUSY){assert(all++<20000,'场景一直没搭好');g=G;n=-1}}};
  let frames=0,kills=0,deaths=0,asked=0,click=null,xpKill=0,xpDg=0,inDg=false,lastFit=[0,-99];
  const B=KhPosts.book(chap);if(opt.k)B.k=opt.k;
  const epoch=data.ch?.last||1798500000000,sec=()=>Math.round(frames*TICK);
  Date.now=()=>epoch+Math.round(frames*TICK*1000);Math.random=MRND=mkRng(seed);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  for(const k of ['field','dg'])localStorage.setItem('kh_party05_tut_'+k,'1');
  // 弹窗记下大按钮，下一拍前点掉
  const press=btns=>{asked++;click=(btns.find(b=>b.big)||btns[0]).fn};
  KhPlate.page=(t,o,h,btns)=>press(btns);popup=(t,h,btns)=>press(btns);
  const pop=async()=>{for(let n=0;click;n++){assert(n<40,'弹窗没完没了');const f=click;click=null;f();await settle()}};
  const hints=[],shout=toast;toast=(...a)=>{const t=sec()+'s '+a[0];if(hints.at(-1)?.split('s ')[1]!==String(a[0]))hints.push(t);if(hints.length>6)hints.shift();return shout(...a)};
  const paid=gainKillXp;gainKillXp=(ch,n)=>{const r=paid(ch,n);if(ch===CH)if(inDg)xpDg+=r.v;else xpKill+=r.v;return r};
  const total=()=>{let n=CH.xp;for(let i=B.from;i<CH.lv;i++)n+=xpNeed(i);return n};
  const lvl=()=>Math.round((CH.lv+(CH.lv<LV_CAP?CH.xp/xpNeed(CH.lv):0))*100)/100;

  let ch=data.ch;
  if(!ch){
    ch=newChar(fac,FAC[fac].races[0],cls,'初行');
    if(solo&&B.from>1){
      Object.assign(ch,{lv:B.from,gold:B.from*20,pot:12});
      for(const s of SLOTS){const id=greenFor(cls,s,tierOf(ch.lv));if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[s]=id}
      eachSkillBar(ch,lvLearn)
    }
  }
  assert(ch.cls===cls&&ch.fac===fac&&ch.lv===B.from,'要接着 '+B.from+' 级的同一个角色');
  // 上一章整份存档接着读，好友、公会和世界名单都是同一份
  if(data.save){localStorage.setItem(SAVE_KEY,data.save);loadGame();ch=pickChar(0);assert(ch&&ch.lv===B.from)}
  else assert(addChar(ch));

  // 野外的玩家没有交战标记，看有没有怪正盯着打
  const fighting=()=>!fake&&!!G?.units.some(e=>e.team===1&&e.alive&&e.combat&&!e.reset);
  function fit(){
    if(CH.lv===lastFit[0]&&kills-lastFit[1]<6)return;
    let n=0;
    if(CH.lv!==lastFit[0]){
      for(const j of botTrees(cls,tree))for(const t of TREE[cls][j].t)for(let i=0;i<t.max;i++)if(talAdd(CH,t.id))n++;else break;
      if(CH.lv>=6&&!khSpec(CH))khMainSet(CH,tree)
    }
    n+=equipBest(CH);
    if(CH.bag.length>khBagCap(CH)-6)sellJunk(CH);
    if(n){eachSkillBar(CH,lvLearn);if(G&&!fake){syncHero();G.pine?.fight?.stats?.()}}
    lastFit=[CH.lv,kills]
  }
  function tick(){
    const g=G;frames++;NOW+=TICK;tickG(g);
    for(const e of g.ev){if(e.k==='kill'&&!e.sum&&!inDg)kills++;if(e.k==='die'&&e.u===g.player.id)deaths++}
    metaEvents();if(G===g)drainEvents(g);g.ev.length=0;
    if(!G)return;
    if(!(g.tick%6))slowTick();
    if(g.pine?.pendingExit)PineField.finishRoute(g.pine);
    if(PEND&&(PEND.t-=TICK)<=0){const f=PEND.fn;PEND=null;f()}
    assert(!KH_FAULT.open,'游戏报错 '+JSON.stringify(KH_FAULT.rows?.slice(-1)))
  }

  // —— 记账用的假接口：路上 15 秒，一只怪 6 秒，精英 25 秒，捡一个 4 秒 ——
  let walk=0,spot='',wait=0;
  const key=v=>v.phase==='work'?v.at.id:v.post?.npc.name;
  const stub={chap,on:()=>true,near:()=>walk<=0&&spot===key(KhPosts.view(chap,CH)),talk(){return KhPosts.talk(this)},stop(){},save(){},after(){},
    go(){const k=key(KhPosts.view(chap,CH));if(spot!==k){spot=k;walk=15}}};
  function dry(){
    frames++;if(walk>0){walk-=TICK;return}
    const v=KhPosts.view(chap,CH);if(v.phase!=='work'||spot!==v.at.id||(wait+=TICK)<{kill:6,boss:25,pick:4,look:1}[v.at.k])return;
    wait=0;const j=v.at,lv=j.lv||v.post.lv[0];
    if(j.k==='kill'||j.k==='boss'){kills++;if(gainKillXp(CH,fieldKillXp({lv,elite:j.k==='boss'},CH.lv)).up)eachSkillBar(CH,lvLearn)}
    if(j.k==='kill')KhPosts.kill(chap,CH,j.mobs[0]);else KhPosts.hit(chap,CH,j.id)
  }
  const host=()=>fake?stub:KhPosts.here();

  // 到本章的野外。第一章从出生的村子走出去，其余三章按世界地图传送。
  async function arrive(first){
    click=null;PAUSED=false;
    if(fake){if(first){enterCity();await settle();click=null;PAUSED=false}return}
    if(first&&chap==='south')South.enter(fac==='seal'?'pine':'peach');
    else if(first||KhPosts.here()?.chap!==chap){
      if(first){enterCity();await settle();await pop()}
      assert(await Journey.warp({south:'waste',qing:'marsh'}[chap]||chap),'去不了 '+B.n)
    }
    await calm();await pop();
    assert.equal(KhPosts.here()?.chap,chap,B.n+' 没有登记 KhPosts.attach，或 on() 不成立');
    fit();khSetMode(2)
  }
  const mark=()=>{
    const v=KhPosts.view(chap,CH),g=G,h=host();
    return JSON.stringify({sec:sec(),lv:lvl(),kills,deaths,post:v.post?.id,phase:v.phase,job:v.at?.id,n:v.at&&v.at.have+'/'+v.at.need,near:h?.near(),screen:SCREEN,mode:g&&khMode(g),alive:g?.player.alive,combat:fighting(),xy:g&&[~~g.player.x,~~g.player.y]})
  };
  const say=(...a)=>{if(verbose)console.log(...a,mark())};

  // 真打一趟五人本，队友自动配，团灭点「本区重试」，打通点「回主城」
  const runs=[];
  async function dungeon(id,extra){
    // 有的章接完任务会自己走到门口、弹出「进去」，点了就已经在里面，接着打就行
    const inside=G?.kind==='dungeon';id=inside?G.dgId:id;
    const why=dgWhy(id);assert(!why,DUNGEON[id].n+' 还进不去：'+why+' '+mark());
    if(G&&!inside){host()?.stop?.();enterCity();await calm();await pop();await calm()}
    lastFit[1]=-99;fit();inDg=true;
    const at=frames,x0=xpDg,d0=deaths,lv0=lvl();let wipes=0,wiped=false;
    for(let n=0;n<3&&G?.kind!=='dungeon';n++){enterDungeon(id);await calm()}
    assert.equal(G?.kind,'dungeon','进不去 '+DUNGEON[id].n+' '+mark());await pop();khSetMode(2);
    while(G?.kind==='dungeon'){
      if(click){await pop();if(G?.kind==='dungeon'&&khMode(G)!==2)khSetMode(2);continue}
      const g=G;tick();
      if(G!==g)continue;
      if(g.state==='wipe'){if(!wiped)wipes++;wiped=true}else wiped=false;
      if(g.state==='done'&&!PEND&&!click)showRoll(g.stage.boss,showResult);
      if(!(frames%300))await settle();
      if((frames-at)*TICK>3600||wipes>12)throw Error(DUNGEON[id].n+' 打不通：团灭 '+wipes+' 次 '+mark()+' '+JSON.stringify([g.state,g.stage?.n,g.tw?.where]))
    }
    await calm();await pop();inDg=false;
    const row={副本:DUNGEON[id].n,进:lv0,出:lvl(),分钟:Math.round((frames-at)*TICK/6)/10,秒:Math.round((frames-at)*TICK),团灭:wipes,倒下:deaths-d0,经验:xpDg-x0,补打:!!extra};
    runs.push(row);say('副本打通 '+JSON.stringify(row));return row
  }

  const rows=[];let cur=null;
  const open=(id,n)=>{cur={id,n,lv:lvl(),t:sec(),k:kills,d:deaths,x:total(),xk:xpKill,xd:xpDg}};
  const shut=()=>{if(cur){const r=cur;cur=null;rows.push({据点:r.n,进:r.lv,出:lvl(),分钟:Math.round((sec()-r.t)/6)/10,打怪:kills-r.k,倒下:deaths-r.d,打怪经验:xpKill-r.xk,副本经验:xpDg-r.xd,任务经验:total()-r.x-(xpKill-r.xk)-(xpDg-r.xd)})}};
  await arrive(true);
  const startXp=total(),last=KhPosts.chain(chap,CH).flatMap(p=>p.waves).flatMap(w=>w.jobs).filter(j=>j.k==='dungeon').pop();
  let since=0,seen='',px=0,py=0,still=0,early='',before=0,full=0;
  for(;;){
    const v=KhPosts.view(chap,CH);
    if(CH.lv>=B.to&&!full){full=sec();if(v.phase!=='end'&&v.phase!=='turnin'&&!v.jobs.every(j=>j.k==='dungeon'))early=v.post.name+' 第 '+(KhPosts.state(chap,CH).w+1)+' 轮'}
    if(CH.lv>=B.to&&v.phase!=='turnin')break;
    if(G?.kind==='dungeon'&&!inDg){before||=lvl();await dungeon(G.dgId);await arrive();since=frames;continue}
    if(v.phase==='end'){
      shut();open('extra','补打副本');before||=lvl();
      if(runs.filter(r=>r.补打).length>=6)throw Error('据点做完后打了六趟副本还没升满 '+mark());
      await dungeon(last?.dg||{south:'ruins',qing:'xiong',youshan:'xuangong',zhuolu:'liubo'}[chap],true);continue
    }
    if(cur?.id!==v.post.id){shut();open(v.post.id,v.post.name);say('据点 '+v.post.name)}
<<<<<<< HEAD
    // 门没到级：同一轮有别的本能进就先打那座，没有就跟着带路在门外刷怪，经验在涨就算有进展
    const shutDoor=v.phase==='work'&&v.at.k==='dungeon'&&dgWhy(v.at.dg),other=shutDoor&&v.post.waves.flatMap(w=>w.jobs).find(j=>j.k==='dungeon'&&!dgWhy(j.dg));
    if(v.phase==='work'&&v.at.k==='dungeon'&&(!shutDoor||other)){before||=lvl();await dungeon(shutDoor?other.dg:v.at.dg,!!shutDoor);await arrive();since=frames;continue}
    const now=[v.post.id,v.phase,KhPosts.state(chap,CH).w,...v.jobs.map(j=>j.have),shutDoor?CH.lv+'.'+Math.floor(CH.xp/1000):''].join();
=======
    if(v.phase==='work'&&v.at.k==='dungeon'){before||=lvl();await dungeon(v.at.dg);await arrive();since=frames;continue}
    const now=[v.post.id,v.phase,KhPosts.state(chap,CH).w,...v.jobs.map(j=>j.have)].join();
>>>>>>> origin/main
    if(now!==seen){seen=now;since=frames;say('进度 '+now)}
    if((frames-since)*TICK>300)throw Error('五分钟没有进展 '+mark()+'\n最近的提示：'+hints.join(' ｜ '));
    if(sec()>5*3600)throw Error('五小时还没做完 '+mark());
    if(click){await pop();continue}
    const h=host();if(!h||h.chap!==chap){await arrive();continue}
    if(frames%15===0){
      const p=G?.player;
      if(fake||p.alive){
        // 跑起来半秒至少四五十个单位。原地来回抖几下不算在赶路
        const war=fighting();
        still=fake||Math.hypot(p.x-px,p.y-py)<12&&!war?still+15*TICK:0;if(p){px=p.x;py=p.y}
        if(v.phase!=='work'&&h.near()&&!war){h.talk();await settle();if(click)continue}
        else if(still>=(v.phase==='work'?2.5:.5)){still=0;if(!fake&&khMode(G)!==2)khSetMode(2);h.go();await settle();if(click)continue}
        if(!war)fit()
      }
    }
    if(fake)dry();else tick();
    if(!(frames%120))await settle()
  }
  shut();
  assert(CH.lv===B.to&&kills>0&&!CH.khRestXp);assert(KhPosts.check(CH.posts));
  if(!fake)host()?.save?.();
  assert(saveGame());data.save=khReadDisk();khCheckImport(JSON.parse(data.save));
  const need=[];for(let l=B.from;l<B.to;l++)need.push(xpNeed(l));
  const all=need.reduce((a,b)=>a+b,0),pct=n=>Math.round(n/all*100),dgSec=runs.reduce((n,r)=>n+r.秒,0);
  const seg={chap,from:B.from,to:B.to,seconds:sec(),kills,deaths,posts:rows,dungeons:runs,dungeonSeconds:dgSec,early,beforeDungeon:before,asked,
    share:{打怪:pct(xpKill),任务:pct(total()-startXp-xpKill-xpDg),副本:pct(xpDg)},fake:!!fake};
  data.ch=JSON.parse(JSON.stringify(CH));data.segments.push(seg);
  return JSON.stringify(data)
}

// 读入上一章的结果接着跑，写出这一章的结果
async function chapter(html,chap,input,opt={}){
  const {run}=require('./posts-lib.cjs')(html);
  const data=typeof input==='string'?JSON.parse(fs.readFileSync(input,'utf8')):{segments:[],...input};
  data.tree??=data.cls==='warrior'?1:0;
  const out=JSON.parse(await run(play,data,{chap,verbose:!!process.env.VERBOSE,k:+(process.argv.find(s=>s.startsWith('--k='))||'').slice(4),...opt})),s=out.segments.at(-1);
  console.log('\n'+chap+'　'+out.cls+' '+(out.fac==='seal'?'东':'西')+'　'+s.from+'→'+s.to+' 级　'+(s.seconds/60).toFixed(1)+' 分钟（其中副本 '+(s.dungeonSeconds/60).toFixed(1)+'）　打怪 '+s.kills+'　倒下 '+s.deaths+
    '　进副本前 '+(s.beforeDungeon||'没到副本')+' 级　经验占比 % '+JSON.stringify(s.share)+(s.fake?'　【记账，不是实测】':''));
  console.table(s.posts);if(s.dungeons.length)console.table(s.dungeons.map(({秒,...r})=>r));
  if(s.early)console.log('没做完据点就升满了，停在 '+s.early);
  return out
}
const fail=e=>{console.error(e.stack||e);process.exitCode=1};
module.exports={chapter,fail,CHAPS};
if(require.main===module){
  const [html,chap='south',cls='hunter',seed='5019',fac='seal']=process.argv.slice(2).filter(s=>!s.startsWith('--')),fake=process.argv.includes('--fake');
  if(!CHAPS.includes(chap))throw Error('章名要是 '+CHAPS.join(' / '));
  chapter(html,chap,{cls,seed:+seed,fac},{solo:true,fake}).catch(fail)
}
