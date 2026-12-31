'use strict';
// node tests/live-youdu-test.cjs [index.html]
// 正式入口和真实存档读写逻辑。云上山街不要任何旧主线进度，到云上以后全程寻路、御风、交互，回到雪山仍是据点任务。
const fs=require('node:fs'),path=require('node:path');
const fixture=fs.readFileSync(path.join(__dirname,'world-journey.cjs'),'utf8').split('async function run(){')[0]
 .replace('canvas:o,globalAlpha:1','canvas:o,getTransform:()=>({a:1,d:1}),globalAlpha:1');
const {src,env,vm}=new Function('require','__dirname','process',fixture+'\nreturn {src,env,vm}')(require,__dirname,process);
env.DOMMatrix=class{};
async function run(){
 const flush=async()=>{for(let i=0;i<96;i++)await Promise.resolve()};
 const snap=c=>JSON.stringify([c.id,c.name,c.lv,c.xp,c.gold,c.cls,c.fac,c.kills,c.eq,c.bag,c.khStash,c.ridgeV1.rewards,c.ridgeV1.last.s]);
 const disk=()=>{
   const data=JSON.parse(localStorage.getItem('kh_party05_save_v2'));assert(khCheckImport(data));return data.chars[data.cur]
 };
 function tick(){
   NOW+=TICK;tickG(G);metaEvents();drainEvents(G);G.ev.length=0;
   if(G.tick%6===0)slowTick();
   assert(!KH_FAULT.open&&!KH_FAULT.n)
 }
 function paint(){
   render(G,1);drawHud(CX,G);drawChatHud(CX,G);
   assert(!KH_FAULT.open&&!KH_FAULT.n)
 }
 const key=k=>Ridge.QL.key(k,{preventDefault(){}});
 const status=()=>Ridge.QL.inspect();
 async function arrive(id,zone){
   const a=[...G.npcs,...Ridge.QL.gates()].find(x=>x.id===id);assert(a,id);
   if(status().offer!==id)Ridge.QL.walkTo(a);
   for(let i=0;i<1200&&G.ridge.road;i++)tick();
   Ridge.QL.status();
   assert.equal(status().offer,id,'无法靠近 '+id);
   assert(status().free);assert(!status().route);
   assert(HUD.ctxOn);HUD.ctxOn.fn();await flush();
   if(zone){
     assert.equal(G.ridge.id,zone);assert(!G.ridge.passing);assert.equal(disk().ridgeV1.cloud.id,zone);paint()
   }else{
     assert.equal(SCREEN,'ql');$('#answer').onclick();assert.equal(SCREEN,'play')
   }
 }
 async function flight(id){
   key('f');      // 湖边不能起飞，先带到山口
   if(!Ridge.Flight.active){assert(G.ridge.road,'没带去山口');for(let i=0;i<3000&&G.ridge.road;i++)tick();key('f')}
   assert(Ridge.Flight.active);assert(!await Ridge.cross());
   assert(Journey.canWarp('zhuolu'));assert(Journey.canWarp('youshan'));
   for(let i=0;i<1600&&Ridge.Flight.data?.auto;i++){tick();if(i===75){paint();assert(saveGame())}}
   assert(status().canLand);key(' ');
   for(let i=0;i<60&&Ridge.Flight.active;i++)tick();
   assert(!Ridge.Flight.active);assert.equal(G.ridge.id,id);assert.equal(disk().ridgeV1.cloud.id,id);paint()
 }
 async function reload(){
   assert(saveGame());
   const old=disk(),cloud=old.ridgeV1.cloud;
   assert(Journey.home());await flush();assert(Capital.active());assert.equal(Journey.previous(),'幽都山 · 云上回信');
   toTitle();loadGame();enterCity();await flush();
   assert.equal(snap(CH),snap(old));assert.equal(CH.khWayBack.id,'youshan');
   assert(await Journey.warp('resume'));await flush();assert(G.ridge.cloud);
   assert.equal(JSON.stringify(disk().ridgeV1.cloud),JSON.stringify(cloud));
   assert.equal(snap(CH),snap(old));paint()
 }
 Math.random=mkRng(32854);boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
 localStorage.setItem('kh_party05_tut_field','1');
 $('#answer').after=()=>{};
 const ch=newChar('star','zhong','hunter','云霜');
 ch.lv=27;ch.xp=54;ch.gold=900;ch.khWayBack={id:'youshan'};ch.zone='youshan';lvLearn(ch);
 ch.ridgeV1={main:11,last:{s:{id:'s10'}},mode:0,mates:true,mateClass:'warrior',visits:{s10:true},rewards:Object.fromEntries([...Array(11).keys()].map(i=>['m'+String(i).padStart(2,'0'),1]).concat([['s00',1]])),sides:{s00:1},hunts:{m11:13}};
 assert(addChar(ch));assert(saveGame());toTitle();loadGame();enterCity();await flush();
 assert(await Journey.warp('resume'));const post=()=>{const v=KhPosts.view('youshan',CH);return v.post.id+v.phase};
 assert.equal(KhPosts.here().chap,'youshan');const at=post();assert.equal(at,'xueyioffer');
 assert(!CH.ridgeV1.cloud);assert.equal(Ridge.QFerry.gates.s09,'xuangong');
 assert(Ridge.QL.region(G).sites.every(s=>s.seen||!s.fast),'未探索的分区不应开放传送');
 paint();
 const enemy=G.units.find(m=>m.alive&&m.wildPoint&&!m.elite&&m.zoneId==='s10'&&!m.wildPoint.road);
 const kills=CH.kills;
 assert(enemy);dealDmg(G,G.player,enemy,1e7,{phys:1,melee:1,khFrom:'auto'});
 metaEvents();drainEvents(G);G.ev.length=0;
 assert.equal(disk().ridgeV1.hunts.m11,13);assert.equal(CH.kills,kills+1);
 // 落地的金币还未入钱包，切区时只能补领一次。
 const drop=disk().khCorpses.rows;
 assert.equal(drop.length,1);assert(drop[0].gold>0);
 assert.equal(CH.gold,900);
 const gold=CH.gold+drop[0].gold;
 for(let n=0;n<2;n++){Ridge.QL.setup('s10');Ridge.QL.status()}
 assert.equal(CH.gold,gold);assert.equal(disk().khCorpses.rows.length,0);
 khEcoScene.tick(G,76);assert.equal(CH.gold,gold,'切区后不能再次发放战利品');
 assert.equal(CH.ridgeV1.main,11);assert(CH.ridgeV1.sides.s00);assert(CH.ridgeV1.rewards.m10);
 const refs=snap(CH),ground=G;
 const img=Image;
 const el=$('#qloading');el.replaceChildren=(...args)=>{el.children.splice(0,el.children.length,...args)};
 Image=class{set src(v){this.path=v}};
 const pending=Ridge.cross();await flush();assert(ChapterArt.loading);el.children[1].onclick();
 assert(!await pending);Image=img;
 assert.equal(G,ground);assert(!PAUSED);assert(!CH.ridgeV1.cloud);
 assert(await Ridge.cross());assert(G.ridge.cloud);assert.equal(CH.id,ch.id);assert.equal(G.player.cls,'hunter');
 assert.equal(KhPosts.here().chap,'youshan');assert.equal(HUD.track[0].id,'head','云上任务栏也只写主线');assert.equal(G.ridge.ally.cls,'warrior');assert.equal(CH.ridgeV1.main,11);paint();
 await arrive('five');assert.equal(disk().ridgeV1.cloud.letter,1);
 assert(await Ridge.cross());assert.equal(G,ground);assert.equal(snap(CH),refs);assert(!disk().ridgeV1.cloud.active);
 assert(await Ridge.cross());assert.equal(status().letter,1);
 await flight('s13');await arrive('wright');await arrive('sort');assert.equal(disk().ridgeV1.cloud.letter,2);
 await arrive('gateStreet','street');await reload();await arrive('mother');assert.equal(disk().ridgeV1.cloud.letter,3);
 await arrive('gateSlope','wharf');await arrive('aunt');await reload();assert.equal(status().herbs,1);
 await arrive('post');await arrive('shortDeck','s13');await flight('s10');
 await arrive('gateForge','forge');await arrive('five');await reload();
 assert(status().mittens&&status().oiled);assert(disk().ridgeV1.cloud.seenMittens);
 assert.equal(disk().ridgeV1.cloud.herbs,2);assert.equal(snap(CH),refs);
 assert(await Ridge.cross());assert.equal(G.ridge.id,'s10');assert.equal(CH.ridgeV1.main,11);
 assert.equal(post(),at);assert(HUD.track[0].id==='head','回到雪山任务栏还是据点任务');assert(!disk().ridgeV1.cloud.active);paint();
 assert(await Ridge.cross());assert(status().mittens);assert.equal(G.ridge.id,'forge');
 assert(Journey.canWarp('zhuolu'));
 gainXp(CH,xpNeed(27)+xpNeed(28)+xpNeed(29));onLevelUp();
 assert(await Journey.warp('zhuolu'));assert.equal(G.zone.id,'zhuolu');assert(!G.ridge.cloud);
 assert(await Journey.warp('youshan'));assert.equal(G.ridge.id,'s10');assert.equal(CH.ridgeV1.main,11);
 assert.equal(Ridge.QFerry.gates.s09,'xuangong');assert.equal(CH.ridgeV1.cloud.letter,3);
 assert(Journey.home());await flush();assert(Capital.active());
 const other=newChar('seal','human','mage','松岚');
 other.lv=32;other.ridgeV1={main:20,id:'s18',last:{s:{id:'s18'}},mode:1};
 assert(addChar(other));assert(await Journey.warp('youshan'));assert(await Ridge.cross());
 assert(!status().letter&&!status().herbs&&!status().visits&&!status().oiled);
 assert.equal(disk().id,other.id);assert.equal(G.player.cls,'mage');
 // 主线派上来打飞禽：真画一遍雪坡上的怪、任务栏、小地图和区域地图，再画滑翔去蜂崖。
 CH.lv=28;syncHero();CH.posts.youshan={i:3,w:3,on:1,n:{}};assert(await Ridge.cross());assert(await Ridge.cross('quest'));
 khSetMode(2);KhPosts.here().go();for(let i=0;i<2400&&!G.units.some(e=>e.mob==='min'&&e.combat);i++){tick();if(i%30===0)await flush()}
 assert(G.units.some(e=>e.mob==='min'&&e.combat),'没打起来');assert.equal(G.ridge.id,'wharf');paint();assert(HUD.track.some(r=>r.id==='xueyi7'&&r.on));
 assert(Ridge.QL.region(G).goal);for(let i=0;i<60;i++)tick();paint();assert(disk().ridgeV1.cloud.active);
 for(const e of G.units)if(e.combat)mobReset(G,e);G.auto=false;for(let i=0;i<150&&Ridge.QL.locked();i++)tick();
 assert(await Ridge.cross());CH.posts.youshan={i:1,w:3,on:1,n:{}};Ridge.QL.setup('s11');Object.assign(G.player,Ridge.QXY('s11',...Ridge.Flight.pads.s11));KhPosts.here().go();
 assert(Ridge.Flight.active);for(let i=0;i<60;i++)tick();paint();
 console.log('通过 · 正式幽都山旧档直接上云、据点任务不受影响、战利品只发一次、断网取消、猎人与同伴、云上取信和双向御风、风轮接信街药花回访、三次回城读档、涿鹿黑水门衔接和法师存档隔离')
}
const marker='/* party05-end */';
vm.runInNewContext(src.replace(marker,()=>';globalThis.done=('+run.toString()+')();'+marker),env,{timeout:90000,filename:'party05'});
env.done.catch(e=>{console.error(e.stack);process.exitCode=1});
