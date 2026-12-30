'use strict';
// node tests/posts-ridge-trips.cjs [index.html]
// 第三章派到特色地方的三轮：滑翔、云上送信、云上打飞禽。三种战斗模式各走一遍，再查落错地方、以前做过、倒下、存读档、载入失败重试、自己上去逛。
const {run}=require('./posts-lib.cjs')(process.argv[2]);
run(async()=>{
  const settle=async()=>{for(let i=0;i<60;i++)await Promise.resolve()};
  Math.random=MRND=mkRng(4711);boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;localStorage.setItem('kh_party05_tut_field','1');
  const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),v=()=>KhPosts.view('youshan',CH),Q=()=>Ridge.QL,P=Ridge.Posts,host=()=>KhPosts.here();
  const TRIP={fly:[1,3],mail:[2,3],bird:[3,3]},NEED={fly:23,mail:25,bird:27};
  const said=[];{const T=toast;toast=(...a)=>{said.push(a[0]);return T(...a)}}
  // 任务窗口自动点大按钮。云上乡亲的对话框由 tick 点掉。
  let plates=0,talks=0;
  KhPlate.page=(t,p,html,btns)=>{plates++;const b=btns.find(b=>b.big)||btns[0];queueMicrotask(()=>b.fn())};
  const seat=(trip,on=1)=>{CH.posts||(CH.posts={v:1});CH.posts.youshan={i:TRIP[trip][0],w:TRIP[trip][1],on,n:{}}};
  async function hero(cls,trip,mode,cloud){
    SAVE.chars.length=0;SAVE.cur=0;G=null;const ch=newChar(cls==='mage'?'star':'seal',cls==='mage'?'zhong':'human',cls,'甲');
    Object.assign(ch,{lv:NEED[trip],gold:100,pot:20});for(const s of SLOTS){const id=greenFor(cls,s,tierOf(ch.lv));if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[s]=id}
    for(const j of botTrees(cls,0))for(const t of TREE[cls][j].t)for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
    eachSkillBar(ch,lvLearn);assert(addChar(ch));if(cloud)ch.ridgeV1={cloud};
    enterCity();await settle();seat(trip,0);
    assert(await Journey.warp('youshan'));await settle();
    const at=P.at(v().post.npc.at);Q().setup(v().post.npc.at[0],Ridge.QGeo.snap(at.x+52,at.y+44));khSetMode(mode);assert(host().near(),'没站在接任务的人跟前')
  }
  async function step(n=1){
    for(let i=0;i<n;i++){
      NOW+=TICK;if(!PAUSED)tickG(G);metaEvents();drainEvents(G);G.ev.length=0;if(G.tick%6===0)slowTick();
      assert(!KH_FAULT.open,JSON.stringify(KH_FAULT.rows?.slice(-1)));
      if(SCREEN==='ql'){talks++;$('#answer').onclick()}
      if(PAUSED||i%30===0)await settle()
    }
  }
  const where=()=>JSON.stringify({job:v().at?.id,have:v().at?.have,phase:v().phase,id:G.ridge.id,cloud:!!G.ridge.cloud,run:P.run,mode:khMode(G),fly:Ridge.Flight.active,xy:[~~G.player.x,~~G.player.y],hp:~~G.player.hp,said:said.slice(-3)});
  async function until(ok,sec,why,each){for(let i=0;i<sec*30;i++){if(ok())return;each?.(i);await step()}throw Error(why+' '+where())}
  // 点任务栏上的一行。假浏览器不画界面，直接告诉它点中了哪行。画面在 live-youdu-test 里查。
  let row=null;khTrackHit=()=>row;
  const tap=async id=>{Q().status();row=HUD.track.find(r=>r.id===id);assert(row,'任务栏上没有 '+id+' '+where());Q().tap({clientX:CSSW/2,clientY:CSSH/2,preventDefault(){}});row=null;await settle()};
  const disk=()=>{assert(saveGame());const d=JSON.parse(localStorage.getItem(SAVE_KEY));assert(khCheckImport(d));return d.chars[d.cur]};

  /* —— 一、全自动：接下就不用管，自己做完回来交 —— */
  for(const [trip,cls] of [['fly','priest'],['mail','mage'],['bird','warlock'],['bird','warrior']]){
    await hero(cls,trip,2);const next=JSON.stringify([TRIP[trip][0]+1,0]);
    host().talk();await settle();
    await until(()=>JSON.stringify([CH.posts.youshan.i,CH.posts.youshan.w])===next,420,'全自动没做完 '+trip);
    assert(!G.ridge.cloud,'交差要回到雪山');assert.equal(khMode(G),2,'上去下来都还是全自动');assert(v().phase==='offer');
    const it=CH.bag.concat(Object.values(CH.eq)).map(x=>x?.id||x);assert(it.length);disk();console.log('全自动 '+trip+' '+cls+' 通过')
  }

  /* —— 二、滑翔：手动。点任务栏自己走到起飞台、自己飞；落错地方再点一下从脚下接着飞 —— */
  await hero('hunter','fly',0);host().talk();await settle();await until(()=>Ridge.Flight.active,60,'没走到起飞台');
  assert.equal(Ridge.Flight.data.aim.quest,'fenglu7');
  await step(45);G.input.mx=1;await step(20);G.input.mx=0;await step(5);assert(!Ridge.Flight.data.auto,'推了摇杆就该归玩家');
  const F=Ridge.Flight;for(let i=0;i<400&&F.active;i++){if(i%20===0)F.touchDown();await step()}
  assert(!F.active);assert.equal(v().at.id,'fenglu7','落错了不该算');assert(/再飞一次/.test(said.at(-1)),said.at(-1));
  const from={x:G.player.x,y:G.player.y};await tap('fenglu7');assert(F.active&&gap(G.player,from)<30,'该从脚下再起飞');
  await until(()=>v().at.id==='fenglu8',60,'没飞到蜂崖');assert(gap(G.player,P.at(['s12',440,226]))<60);
  await until(()=>v().phase==='turnin',90,'采草和飞回没走完');assert.equal(G.ridge.id,'s08');
  // 自己走过去不算滑翔
  seat('fly');Q().status();Object.assign(G.player,P.at(['s12',440,226]));P.halt();await step(20);assert.equal(v().at.id,'fenglu7');
  console.log('滑翔 手动、落错再飞 通过');

  /* —— 三、云上送信：手动。对话框要玩家点，任务栏、指向和标记跟着变 —— */
  await hero('paladin','mail',0);host().talk();await settle();
  assert(G.ridge.cloud,'村里的人该直接送上云');assert.equal(host()?.chap,'youshan');assert.equal(HUD.track[0].txt.replace('赶路 · ',''),'云梯村');
  assert.equal(khMode(G),0);talks=0;await until(()=>v().at?.id==='yunti8',120,'没找到木匠');assert(CloudRunOf().oiled&&talks>0,'手动该弹对话框');
  assert(disk().ridgeV1.cloud.active);const goal=Q().region(G).goal;assert(goal,'地图上没有目标');
  // 走到一半推摇杆就停，点任务栏接着走
  G.input.mx=1;await step(3);G.input.mx=0;await step(60);assert(!P.run&&!G.ridge.road);assert.equal(v().at.id,'yunti8');await tap('yunti8');
  await until(()=>v().at?.id==='yunti9',60,'没找到分信人');assert.equal(CloudRunOf().letter,2);
  // 存盘回城再回来，人和进度都在
  await until(()=>G.ridge.id==='street',60,'没进接信街');P.halt();const kept=JSON.stringify(disk().posts);
  assert(Journey.home());await settle();toTitle();loadGame();enterCity();await settle();assert(await Journey.warp('resume'));await settle();
  assert(G.ridge.cloud&&G.ridge.id==='street');assert.equal(JSON.stringify(CH.posts),kept);assert(!P.run);
  await tap('yunti9');await until(()=>v().phase==='turnin',60,'没见到老五的娘');assert.equal(CloudRunOf().letter,3);
  assert.equal(HUD.track.at(-1).mark,'?');await until(()=>HUD.ctxOn?.s==='回去交差',5,'没有交差的按钮');
  const gold=CH.gold;HUD.ctxOn.fn();await settle();assert(!G.ridge.cloud&&G.ridge.id==='s13');assert.equal(CH.gold,gold+120);assert.equal(CH.posts.youshan.i,3);
  console.log('云上送信 手动、读档、交差 通过');
  function CloudRunOf(){return Q().inspect()}

  /* —— 四、以前在云上都做过的，照样能做完 —— */
  const old={active:false,id:'forge',x:28/.85,y:1045/.527,letter:3,herbs:2,visits:9,metMother:true,inTown:true,reported:true,oiled:true,seenMittens:true};
  for(const [trip,n] of [['mail',3],['bird',4]]){
    await hero('rogue',trip,2,{...old});host().talk();await settle();assert(G.ridge.cloud);assert.equal(G.ridge.id,'s13','人留在镇上的，这回直接送到接篮台');
    await until(()=>CH.posts.youshan.i===n,300,'做过的人卡住了 '+trip)
  }
  console.log('以前做过的 通过');

  /* —— 五、打飞禽：没接不来，走了就没；倒下就近起来；基础自动能打 —— */
  await hero('mage','bird',1,{...old});seat('bird',1);const birds=()=>G.units.filter(e=>e.team===1&&e.alive);
  assert(await Ridge.cross('quest'));await tap('xueyi7');await until(()=>birds().length>4&&birds().some(e=>gap(e,G.player)<330),60,'没走到鸟窝');
  assert(birds().every(e=>e.mob==='min'));assert(birds().every(e=>G.npcs.every(n=>gap(n,e)>78)),'鸟窝压着人');
  await until(()=>v().at.have>1,90,'基础自动打不动',i=>{if(i%30===0&&!Q().locked()){const e=birds().sort((a,b)=>gap(a,G.player)-gap(b,G.player))[0];if(e)G.input.target=e.id}});
  G.input.target=0;const p=G.player,die={x:p.x,y:p.y};p.hp=1;const foe=birds()[0];dealDmg(G,foe,p,1e7,{phys:1});assert(!p.alive);await step(150);
  assert(G.player.alive&&G.ridge.id==='wharf','没在近处起来');assert(birds().every(e=>gap(e,G.player)>120),'起来就在鸟窝里');assert(gap(G.player,die)<900);
  P.halt();const have=v().at.have;for(const e of birds())if(e.combat)mobReset(G,e);await step(120);
  const g0=G;assert(await Ridge.cross());assert(!G.ridge.cloud&&G!==g0);await step(90);assert.equal(v().at.have,have);assert(!G.ridge.cloud,'自己下来的，不该又被拽上去');
  // 山下的同名鴖不算数
  assert.equal(KhPosts.kill('youshan',CH,'min'),null);
  assert(await Ridge.cross('quest'));khSetMode(2);host().go();await until(()=>v().at?.id==='xueyi8',240,'小的没清完');await until(()=>birds().some(e=>e.elite&&e.name==='剪云'),20,'领头的没来');
  await until(()=>v().at?.id==='xueyi9',240,'领头的打不倒');await until(()=>v().phase==='turnin'||!G.ridge.cloud,90,'药花没送');
  console.log('打飞禽 基础自动、倒下、换场 通过');

  /* —— 六、没有云上的差事时，自己上去逛 —— */
  await hero('hunter','bird',2,{...old});CH.posts.youshan={i:3,w:0,on:1,n:{}};Q().status();host().go();await step(30);assert(P.run);
  assert(await Ridge.cross());await step(120);assert(G.ridge.cloud,'逛着呢，不该被任务拽走');assert(!birds().length,'没接云上的活就没有怪');
  assert.equal(HUD.track[0].id,'head');await tap('xueyi1');await step(30);assert(!G.ridge.cloud,'点了山下的任务就该下山去做');assert(P.run&&G.ridge.road);
  console.log('自己上去逛 通过');

  /* —— 七、载入失败：留在原地，还能再点 —— */
  await hero('priest','mail',2);const ground=G,Img=Image;
  Image=class{set src(x){queueMicrotask(()=>this.onerror?.(Error('断网')))}};
  host().talk();await settle();await settle();
  assert.equal(G,ground);assert(!PAUSED&&!P.run,'失败后该停下等玩家再点');assert(said.some(s=>/重试/.test(s)),said.slice(-3).join());
  Image=Img;await tap('yunti7');await until(()=>G.ridge.cloud,5,'重试没上去');console.log('载入失败再试 通过')
}).catch(e=>{console.error(e.stack||e);process.exitCode=1});
