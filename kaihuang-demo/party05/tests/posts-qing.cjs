'use strict';
// node tests/posts-qing.cjs [index.html] [职业,职业]
// 青岚泽据点任务整章走查，不开画面：10 级角色从长桥进来，用真的战斗、寻路和窗口把五个据点做到凶水泽门口，不给经验、不跳战斗。
// 第二个参数写 routes 只抽查带路：node tests/posts-qing.cjs index.html routes 500
// 模拟的操作只有三样：窗口点大按钮、停下来时点一下任务栏、每隔几秒换上更好的装备。
// 另外核对旧档：几种旧剧情进度对到该去的据点，金币装备和水下收藏一样不少，做到一半的补发一次。
const assert=require('node:assert/strict'),lib=()=>require('./posts-lib.cjs')(process.argv[2]);      // 每次开一份干净的
const classes=(process.argv[3]??'warrior,mage').split(',').filter(Boolean);

async function setup(){
 const flush=async()=>{for(let j=0;j<40;j++)await Promise.resolve()};
 let frames=0;const start=1798500000000;
 Date.now=()=>start+Math.round(frames*TICK*1000);
 MRND=mkRng(977);boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
 localStorage.setItem('kh_party05_tut_field','1');
 return {flush,step:()=>frames++,clock:()=>Math.round(frames*TICK)}
}
async function play(setupSrc,cls,half){
 const env=await eval('('+setupSrc+')()'),{flush}=env;
 const ch=newChar('seal',CLS[cls]&&cls==='warlock'?'human':'human',cls,'走查员');
 ch.lv=10;ch.gold=300;ch.pot=8;
 for(const s of SLOTS){const id=greenFor(cls,s,4);if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[s]=id}
 eachSkillBar(ch,lvLearn);
 assert(addChar(ch));enterCity();await flush();
 let win=null;const seen=[],fell=[];
 popup=(title,html,btns)=>{win={title,html,btns};SCREEN='pop'};
 assert(await Journey.warp('marsh'),'进不了青岚泽');await flush();
 assert(G.ql&&KhPosts.here(),'没有登记本章');
 const book=KhPosts.book('qing').posts,rows=[],kills={},host=KhPosts.here();
 let killed=0,deaths=0,taps=0,last=0,lastKey='',posts=KhPosts.state('qing',ch).i,row={t:0,k:0,d:0},worst=0,crowd=0,crowdAt='',gate=0;const dips={};
 const prep=()=>{
  for(const j of botTrees(cls,0))for(const t of TREE[cls][j].t)for(let n=0;n<t.max;n++)if(!talAdd(ch,t.id))break;
  equipBest(ch);if(ch.bag.length>=khBagCap(ch)-2)sellJunk(ch);if(ch.pot<5)ch.pot=G.player.pot=5;syncHero()
 };
 prep();
 const where=()=>{const v=KhPosts.view('qing',ch),p=G.player;return [cls,env.clock()+'s','lv'+ch.lv,v.phase,v.post?.name,v.at?.t,v.at&&v.at.have+'/'+v.at.need,G.ql.id,Math.round(p.x),Math.round(p.y),'hp'+Math.round(p.hp/p.hpMax*100),G.auto?'auto':'',G.ql.road?'road:'+G.ql.routeLabel:'',G.ql.chase?'chase':'',G.units.filter(e=>e.alive&&e.combat&&e.team===1).map(e=>e.name).join(',')].join(' ')};
 let prepAt=0,tide='',alive=true,under=0;
 for(;;){
  const v=KhPosts.view('qing',ch),s=KhPosts.state('qing',ch);
  if(s.i!==posts){
   rows.push({据点:book[posts].name,出:ch.lv+Math.round(ch.xp/xpNeed(ch.lv)*100)/100,秒:env.clock()-row.t,打怪:killed-row.k,倒下:deaths-row.d});
   row={t:env.clock(),k:killed,d:deaths};posts=s.i
  }
  // 副本在这儿不真打，算打过两趟，接着做门口的水下活
  if(posts===book.length-1&&v.phase==='work'&&win?.title.includes('凶水泽')){assert(ch.lv>=18,'到门口时只有 '+ch.lv+' 级');gate=env.clock();win=null;SCREEN='play';PAUSED=false;KhPosts.clear('xiong');KhPosts.clear('xiong');continue}
  if(v.phase==='end'||v.again)break;      // 没到 20 级，核心会指去再打一趟副本
  if(win){
   const w=win;win=null;SCREEN='pop';seen.push(w.title+'｜'+w.html.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim());
   const pots=G.player.pot,b=w.btns.find(b=>b.big)||w.btns[0];b.fn();await flush();
   if(b.t==='交任务')assert(G.player.pot===ch.pot&&ch.pot>=Math.min(POT_MAX,pots+2),'交任务的药水没到手');
   continue
  }
  if(!G.auto)khSetMode(2);
  if(!G.ql.road&&!G.ql.chase&&!QL.locked()&&!G.ql.pick&&G.player.alive&&env.clock()-last>=2){last=env.clock();taps++;host.go();await flush();continue}
  assert(SCREEN==='play'&&!KH_FAULT.open,'运行异常 '+SCREEN+' '+where());
  env.step();NOW+=TICK;tickG(G);
  for(const e of G.ev){if(e.k==='kill'&&!e.sum){killed++;kills[e.mob]=(kills[e.mob]||0)+1}if(e.k==='die'&&e.u===G.player.id){deaths++;fell.push(KhPosts.view('qing',ch).at?.t+'：'+G.units.filter(u=>u.team===1&&u.alive&&u.combat).map(u=>u.name).join('、'))}}
  const foe=QTide.active(G),sea=G.ql.sub;
  metaEvents();drainEvents(G);G.ev.length=0;
  if(foe){const d=dips[foe]||(dips[foe]={开打:0,倒下:0,秒:0});if(tide!==foe)d.开打++;d.秒+=TICK;if(!G.player.alive&&alive)d.倒下++}
  tide=foe;alive=G.player.alive;if(sea)under+=TICK;
  if(!(G.tick%6)){slowTick();await flush()}      // 下水、浮出要等场景铺好
  // 正在打的怪窝里同时有几只，隔一秒看一眼
  if(G.tick%30===0&&v.phase==='work'&&v.at?.k==='kill'){
   const n=G.units.filter(e=>e.alive&&G.spawns[e.spawnI]?.camp===v.at.id).length;crowd=crowd?Math.min(crowd,n):n
  }
  // 副本门没到级时只能打怪升级，经验在涨也算有进展
  const key=s.i+'.'+s.w+'.'+s.on+'.'+JSON.stringify(s.n)+(v.at?.k==='dungeon'?'.'+ch.lv+'.'+Math.floor(ch.xp/1000):'');
  if(key!==lastKey){lastKey=key;worst=Math.max(worst,env.clock()-(play.t||0));play.t=env.clock()}
  if(env.clock()-play.t>240)throw Error('四分钟没有进展 '+where());
  if(env.clock()>9000)throw Error('超时 '+where());
  if(env.clock()-prepAt>=20&&!QL.locked()){prepAt=env.clock();prep()}
 }
 const at=ch.lv+Math.round(ch.xp/xpNeed(ch.lv)*100)/100;
 for(const key of ['rescue','wreck','bell','pearl','escort','eel'])assert(ch.qlV1.extras['ql_'+key]&&dips[key],'没打到 '+key);
 for(let i=0;i<6;i++)assert(ch.qlV1.extras['find'+i],'没捡到旧物 '+i);
 for(const d of Object.values(dips))d.秒=Math.round(d.秒);
 return {cls,rows,level:at,seconds:env.clock(),killed,deaths,taps,worst,crowd,windows:seen.length,gate,under:Math.round(under),dips:JSON.stringify(dips),fell}
}
// 水下的活，一轮一轮单独走：站在发任务的人旁边接，全自动自己下水、打首领、捡旧物、浮上来、交掉。装备只给当时等级的绿装。
async function deep(setupSrc,{cls,seeds,only}){
 const env=await eval('('+setupSrc+')()'),{flush}=env,out=[];
 let win=null;popup=(title,html,btns)=>{win={title,html,btns};SCREEN='pop'};
 const LV=[11,13,15,16,17,19],waves=[];
 KhPosts.book('qing').posts.forEach((p,i)=>p.waves.forEach((w,k)=>{if(w.jobs.some(j=>j.trip))waves.push([i,k,w.jobs.find(j=>j.k==='boss'),p])}));
 assert.equal(waves.length,6);
 for(let seed=1;seed<=seeds;seed++)for(let n=0;n<6;n++){
  if(only&&only!==waves[n][2].key)continue;
  const [i,k,j,post]=waves[n],ch=newChar('seal','human',cls,'潜水员');ch.lv=LV[n];ch.pot=5;MRND=mkRng(seed*131+n);
  for(const s of SLOTS){const id=greenFor(cls,s,tierOf(ch.lv));if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[s]=id}
  eachSkillBar(ch,lvLearn);for(const t of botTrees(cls,0).flatMap(b=>TREE[cls][b].t))for(let m=0;m<t.max;m++)if(!talAdd(ch,t.id))break;
  SAVE.chars.length=0;assert(addChar(ch));enterCity();await flush();assert(await Journey.warp('marsh'));await flush();
  ch.posts.qing={i,w:k,on:0,n:{}};const c=QL.smooth(...post.npc.at);QL.setup(post.npc.at[0],{x:c.x+50,y:c.y});khSetMode(2);KhPosts.here().go();
  const row={key:j.key,seed,lv:ch.lv,倒下:0,别处倒下:0,秒:0,打:0,点:0};let alive=true,still=0;const t0=env.clock(),left=()=>ch.posts.qing.w===k&&ch.posts.qing.i===i;
  while(left()&&env.clock()-t0<900){
   if(win){const w=win;win=null;(w.btns.find(b=>b.big)||w.btns[0]).fn();await flush();continue}
   assert(SCREEN==='play'&&!KH_FAULT.open,'运行异常');
   env.step();NOW+=TICK;tickG(G);metaEvents();const foe=QTide.active(G);drainEvents(G);G.ev.length=0;if(!(G.tick%6))slowTick();
   if(foe){row.打+=TICK;row.血=Math.round(QTide.target(G,foe)?.hp/QTide.target(G,foe)?.hpMax*100)}
   if(alive&&!G.player.alive){if(row.血!==undefined&&ch.posts.qing.on&&!(ch.posts.qing.n[j.id]>0)&&G.ql.sub)row.倒下++;else row.别处倒下++}
   alive=G.player.alive;
   still=G.ql.road||G.ql.chase||QL.locked()?0:still+1;if(still>90){still=0;row.点++;KhPosts.here().go()}
   if(!(G.tick%6))await flush()
  }
  assert(!left(),cls+' 过不了 '+j.name+' '+JSON.stringify([row,ch.posts.qing,G.ql.id,G.player.hp]));
  row.秒=env.clock()-t0;row.打=Math.round(row.打);out.push(row);toTitle();await flush()
 }
 return out
}
// 水下的活，手动和基础自动：只靠点任务栏和大按键走完；另外核对旧角色、水下倒下、满级不催。
async function dip(setupSrc){
 const env=await eval('('+setupSrc+')()'),{flush}=env,out=[],said=[];
 let win=null;popup=(title,html,btns)=>{win={title,html,btns};SCREEN='pop'};const shout=toast;toast=(...a)=>{said.push(String(a[0]));return shout(...a)};
 const ch=newChar('star','zhong','warrior','潜水员');ch.lv=18;ch.pot=5;assert(addChar(ch));enterCity();await flush();assert(await Journey.warp('marsh'));await flush();
 const host=KhPosts.here(),book=KhPosts.book('qing').posts,waves=[];
 book.forEach((p,i)=>p.waves.forEach((w,k)=>{if(w.jobs.some(j=>j.trip))waves.push([i,k,w.jobs,p])}));
 const run=async(n,f)=>{for(let i=0;i<n&&!f?.();i++){env.step();NOW+=TICK;tickG(G);metaEvents();drainEvents(G);G.ev.length=0;if(!(G.tick%6)){slowTick();await flush()}}};
 const calm=()=>{for(const u of G.units)if(u.team===1&&!u.qt)u.aggro=0};
 const set=(i,w,on,n={})=>{ch.posts.qing={i,w,on,n};G.ql.view=null;G.ql.chase=G.ql.next=false;QL.status()};
 const press=async want=>{QL.status();assert.match(HUD.ctxOn?.s||'没有按键',want);HUD.ctxOn.fn();await flush()};
 const tapLine=async()=>{const i=HUD.track.findIndex(l=>l.on)+1?HUD.track.findIndex(l=>l.on):0,id=HUD.track[i].id;host.go(['npc','head','end','tide','stop'].includes(id)?undefined:id);await flush()};
 const text=()=>HUD.track.map(l=>l.txt).join('／');
 for(const mode of [0,1])for(const [i,k,[boss,look],post] of waves){
  ch.qlV1.extras={};win=null;SCREEN='play';PAUSED=false;
  const c=QL.smooth(...post.npc.at);QL.setup(post.npc.at[0],{x:c.x+50,y:c.y});khSetMode(mode);calm();set(i,k,0);assert.equal(khMode(G),mode);
  await press(/说话/);assert(win.html.includes(boss.t)&&/下去|潜口/.test(win.html));win.btns.find(b=>b.big).fn();await flush();
  win=null;assert(text().includes(boss.t),'任务栏没写 '+boss.t);
  const d=QDive.door(boss.room),seen=()=>HUD.ctxOn?.s||'';
  assert(aimClose(d),'小地图没指潜口');
  // 另外两档：带路带到潜口边上也不替他下水
  if(i===0){const e=QGeo.snap(d.x-60,d.y+30);G.player.x=G.player.px=e.x;G.player.y=G.player.py=e.y;G.ql.chase=G.ql.next=true;QL.cancel();G.calm=9;await run(90);assert(!G.ql.sub,'没按就自己下水了')}
  if(!G.ql.road&&!/^潜入/.test(seen()))await tapLine();G.calm=9;await run(9000,()=>/^潜入/.test(seen())&&!G.ql.road);await press(/^潜入/);
  assert(G.ql.sub&&QDive.room()===boss.room,'没有潜到该去的水域');calm();await run(12);
  assert(text().includes(QDeep.names[boss.room])&&text().includes(boss.t),'水下任务栏 '+text());assert(aimClose(QDive.foe(boss.key).pt()));
  if(!G.ql.road&&!/^开打/.test(seen()))await tapLine();await run(3000,()=>/^开打/.test(seen())&&!G.ql.road);
  assert(!QTide.active(G),'没按就自己开打了');await press(/^开打/);assert.equal(QTide.active(G),boss.key);assert(!win,'多弹了一个窗');
  assert.equal(QTide.target(G,boss.key).lv,boss.lv);kill(G,QTide.target(G,boss.key),G.player);await run(12);assert(!QTide.active(G)&&ch.posts.qing.n[boss.id]);
  G.units=G.units.filter(u=>u.team!==1);await run(180);if(!ch.posts.qing.n[look.id]){if(!G.ql.road)await tapLine();await run(3000,()=>ch.posts.qing.n[look.id])}
  assert(ch.posts.qing.n[look.id]&&ch.qlV1.extras['find'+look.room],'没捡到 '+look.t);await run(12);
  assert(/浮上去找/.test(text()),text());await press(/^浮出 · 回去交任务/);assert(!G.ql.sub);calm();G.calm=9;
  await run(12000,()=>win);assert(win?.html.includes(post.npc.name)||win?.title.includes(post.npc.name)||win?.btns.some(b=>b.t==='交任务'),'浮上来没有走回去交');
  win.btns.find(b=>b.big).fn();await flush();assert(ch.posts.qing.w!==k||ch.posts.qing.i!==i,'没交掉')
 }
 function aimClose(p){QL.status();const a=QPosts.aimAt()?.pt;return !!a&&Math.hypot(a.x-p.x,a.y-p.y)<40}
 out.push('手动和基础自动各六片');
 // 以前打过、捡过：旧物接了就算，首领要再打一遍；自己找它打的也算
 {const [i,k,[boss,look]]=waves[0];win=null;SCREEN='play';PAUSED=false;QL.setup('reed');khSetMode(1);ch.qlV1.extras={ql_rescue:true,find0:true};set(i,k,1);await run(12);
  assert(ch.posts.qing.n[look.id]&&!ch.posts.qing.n[boss.id],'以前捡过的没算');
  await QL.jump('sub',QDeep.point(0,110,0));await flush();const gold=ch.gold;QTide.start(G,'rescue');kill(G,QTide.target(G,'rescue'),G.player);await run(12);
  assert.equal(KhPosts.view('qing',ch).phase,'turnin');assert.equal(ch.gold,gold,'小礼给了两次');out.push('旧角色')}
 // 水下倒下：从那片的灯井接着来，全自动自己再去打
 {const [i,k,[boss]]=waves[3];ch.qlV1.extras={};QL.setup('sub',QDeep.point(boss.room,110,0));khSetMode(2);calm();set(i,k,1);host.go();await run(900,()=>QTide.active(G));assert(QTide.active(G),'全自动没有自己开打');
  kill(G,G.player,null);await run(300,()=>G.player.alive);assert(G.player.alive&&G.ql.sub&&QDive.room()===boss.room,'没从灯井起来');await run(1800,()=>QTide.active(G));assert(QTide.active(G)===boss.key,'起来以后没有再去');out.push('倒下接着打')}
 // 20 级：没接的水下活不催，走到跟前还能接；接过的照样能做完
 {QL.setup('altar');khSetMode(1);ch.lv=20;const [i,k]=waves[5];set(i,k,0);assert.match(HUD.track[0].txt,/幽都山/);assert(!QPosts.aimAt());
  const c=QL.smooth(...book[i].npc.at);G.player.x=G.player.px=c.x+40;G.player.y=G.player.py=c.y;await run(6);win=null;await press(/说话/);assert(win?.btns.some(b=>b.big));win.btns.find(b=>b.big).fn();await flush();assert.equal(ch.posts.qing.on,1);
  assert(text().includes('守闸鳗'));ch.lv=18;out.push('满级不催')}
 // 水里做着岸上的活：任务栏提醒浮上去，点一下就浮出来接着走
 {win=null;SCREEN='play';PAUSED=false;set(0,0,1);await QL.jump('sub',QDeep.point(0,-210,62));await flush();khSetMode(1);await run(12);assert(/浮出水面/.test(text())&&!/击败|捡/.test(text()),text());await tapLine();assert(!G.ql.sub);G.calm=9;calm();await run(60);assert(G.ql.road,'浮出来停在岸边了');out.push('浮出接着走')}
 assert(said.some(t=>/水里照样走/.test(t)),'头一次下水没有提示');toast=shout;return out
}
async function old(setupSrc,cases){
 const env=await eval('('+setupSrc+')()'),{flush}=env,out=[];
 popup=()=>{SCREEN='pop'};
 for(const {main,part,lv,want,flags,wild,extras,due} of cases){
  const ch=newChar('star','zhong','mage','旧档'+main);ch.lv=lv;ch.gold=1234;ch.pot=3;ch.xp=77;
  const ring=greenFor('mage','ring',5);ch.bag.push(ring);ch.eq.weapon=greenFor('mage','weapon',4);
  ch.qlV1={fac:'star',cls:'mage',id:'sub',done:{bridge:true},visits:{village:true,altar:main>=20},mates:false,mode:1,flags,main,part,wild,track:'hunt0',
   extras,depths:{0:true,2:true},xpSlots:['hunt0'],clock:3000,x:800,y:-900,ferry:main>=20?2:0,ferryTime:main>=20?90:0,eliteNext:{}};
  const kept=JSON.stringify(extras);
  assert(addChar(ch));enterCity();await flush();assert(await Journey.marsh());await flush();
  assert(G.ql,'旧档进不来');
  const v=KhPosts.view('qing',ch);
  assert.equal(v.phase==='end'?'end':v.post.id,want,'旧档 '+main+' 对错了据点');
  assert(ch.lv>=lv&&ch.eq.weapon===greenFor('mage','weapon',4)&&ch.bag.includes(ring),'旧档丢了装备');
  assert.equal(ch.gold,1234+40*due,'补发数不对');
  assert.equal(JSON.stringify(ch.qlV1.extras),kept);assert(ch.qlV1.depths[0]&&ch.qlV1.depths[2]&&ch.qlV1.visits.village);assert.equal(ch.qlV1.main,main);
  assert.equal(ch.qlV1.ferry||0,main>=20?2:0);
  const g=ch.gold;QL.sync();enterCity();await flush();assert(await Journey.marsh());await flush();
  assert.equal(ch.gold,g,'补发了两次');
  // 存一遍再读回来，进度不变
  assert(saveGame());const back=JSON.parse(JSON.stringify(ch));assert(KhPosts.check(back.posts));
  out.push('main '+main+'.'+part+' lv'+lv+' → '+want+(due?'，补发 '+due+' 份':''));
  toTitle();await flush()
 }
 return out
}
// 零碎规矩：精英离开再回来还在、做完就没；水底点任务会先浮出来；六个潜口都开着；水下奖励只给一次；做完停手；走完本章去哪。
async function rules(setupSrc){
 const env=await eval('('+setupSrc+')()'),{flush}=env,out=[];
 let win=null;popup=(title,html,btns)=>{win={title,html,btns};SCREEN='pop'};
 const ch=newChar('star','zhong','warrior','规矩员');ch.lv=12;
 assert(addChar(ch));enterCity();await flush();assert(await Journey.warp('marsh'));await flush();
 const set=(i,w,on,n)=>{ch.posts.qing={i,w,on,n};G.ql.view=null;QL.status()},host=KhPosts.here();
 const run=n=>{for(let i=0;i<n;i++){env.step();NOW+=TICK;tickG(G);metaEvents();drainEvents(G);G.ev.length=0;if(!(G.tick%6))slowTick()}};
 const boss=()=>G.units.filter(u=>u.mob==='panmu'&&u.alive).length,kill_=e=>kill(G,e,G.player);
 set(0,2,0,{});run(12);assert.equal(boss(),0,'没接任务精英就在了');
 set(0,2,1,{ferry6:10});run(12);assert.equal(boss(),1,'接了任务精英没出来');
 await QL.jump('village');await flush();await QL.jump('shoal');await flush();run(12);assert.equal(boss(),1,'离开再回来精英不见了');
 const e=G.units.find(u=>u.kpJob);G.player.x=G.player.px=e.x+60;G.player.y=G.player.py=e.y;kill(G,e,G.player);run(12);
 assert.equal(KhPosts.view('qing',ch).phase,'turnin');assert.equal(boss(),0);
 for(let k=0;k<6;k++){set(0,2,1,{ferry6:10});run(12);assert.equal(boss(),1);while(G.tick%6!==k)run(1);const e=G.units.find(u=>u.kpJob&&u.alive);kill(G,e,G.player);run(12);assert.equal(boss(),0,'精英刚倒又冒一只 '+k)}
 out.push('精英');
 khSetMode(2);assert(G.units.filter(u=>u.team===1&&u.alive).every(u=>QPosts.skip(u)),'做完了还在挑怪');out.push('做完停手');
 for(let i=0;i<6;i++){QL.setup(['reed','shoal','gate','bamboo','pool','altar'][i],QDive.doors[i]&&QL.smooth(...QDive.doors[i]));QL.status();assert(/^潜入/.test(HUD.ctxOn?.s),'潜口没开 '+i+HUD.ctxOn?.s)}
 out.push('六个潜口');
 await QL.jump('sub',QDeep.point(0,-210,62));await flush();assert(G.ql.sub);
 host.go();await flush();assert(!G.ql.sub&&G.ql.road,'水底点任务没有浮出来接着走');out.push('水底带路');
 khSetMode(1);await QL.jump('sub',QDeep.point(0,110,0));await flush();run(6);assert.equal(HUD.ctxOn?.s,'挑战 赤鱬');HUD.ctxOn.fn();win.btns[0].fn();
 let gold=ch.gold;for(const round of [0,1]){QTide.start(G,'rescue');assert.equal(QTide.active(G),'rescue');const t=QTide.target(G,'rescue');kill(G,t,G.player);run(3);if(!round)assert(ch.gold>=gold+40&&ch.qlV1.extras.ql_rescue)}
 assert.equal(KhPosts.view('qing',ch).phase,'turnin');out.push('水下首领');
 // 倒下后回到据点的人身边：离哪只怪都远，全自动自己接着去做
 for(let i=0;i<5;i++){
  ch.lv=[11,13,15,17,18][i];set(i,0,1,{});QL.setup('shoal');khSetMode(2);set(i,0,1,{});host.stop();
  const P=G.player,n=QL.smooth(...KhPosts.book('qing').posts[i].npc.at);kill(G,P,null);assert(!P.alive);run(130);
  assert(P.alive);const d=Math.min(...G.spawns.map(s=>Math.hypot(s.x-n.x,s.y-n.y)));assert(d>300,'复活的地方离怪只有 '+Math.round(d));
  if(i<4){assert(G.ql.road||Math.hypot(P.x-n.x,P.y-n.y)<400,'没有回到据点');assert(G.ql.chase,'复活后没有接着做任务')}else assert(Math.hypot(P.x-n.x,P.y-n.y)<90&&host.near(),'没有回到据点的人身边')
 }
 out.push('倒下回据点');
 // 锁着一只怪没打，数却由别的怪补满了：要松开它去采集，不能两头来回跑
 for(const [i,w,kill,pick] of [[3,0,'heishui1','heishui2'],[1,0,'rain1','rain2'],[0,1,'ferry3','ferry4']]){
  ch.lv=17;const jobs=KhPosts.book('qing').posts[i].waves[w].jobs,n=jobs.find(j=>j.id===kill).n,c=QL.smooth(...jobs.find(j=>j.id===kill).at);
  QL.setup('village');khSetMode(2);G.player.x=G.player.px=c.x;G.player.y=G.player.py=c.y;for(const u of G.units)if(u.team===1){u.aggro=0;u.dmg=0}
  set(i,w,1,{[kill]:n-1});host.go(kill);run(3);
  const e=G.units.filter(u=>u.alive&&G.spawns[u.spawnI]?.camp===kill).sort((a,b)=>Math.hypot(b.x-c.x,b.y-c.y)-Math.hypot(a.x-c.x,a.y-c.y));
  G.player.pick=e[0].id;G.ql.mine=e[0].id;kill_(e[1]);for(let t=0;t<900&&!ch.posts.qing.n[pick];t+=30)run(30);
  assert(ch.posts.qing.n[pick]>0,'锁着的怪没松开，两头跑，捡不到 '+pick)
 }
 out.push('换活就松开目标');
 await QL.jump('altar');await flush();ch.lv=19;set(5,0,0,{});assert.match(HUD.track[0].txt,/凶水泽/);
 win=null;host.go();for(let i=0;i<40&&!win;i++)run(15);assert.match(win?.title||'',/凶水泽/);win.btns[1].fn();
 ch.lv=20;QL.status();assert.match(HUD.track[0].txt,/幽都山/);out.push('走完去哪');
 return out
}
// 骑乘：陆地浅滩能骑、快六成，深水和水下自动收起、上岸接着骑，岸边不来回闪，同伴跟得上。
async function rides(setupSrc){
 const env=await eval('('+setupSrc+')()'),{flush}=env,out=[],said=[];
 popup=()=>{SCREEN='pop'};const shout=toast;toast=(...a)=>{said.push(String(a[0]));return shout(...a)};
 const ch=newChar('seal','human','mage','骑手');ch.lv=15;assert(addChar(ch));khMountGrant(ch,'horse',{source:'检查'});assert(khMountChoose(ch,'horse'));
 enterCity();await flush();assert(await Journey.warp('marsh'));await flush();
 const run=(n,f)=>{for(let i=0;i<n;i++){f?.(i);env.step();NOW+=TICK;tickG(G);metaEvents();G.ev.length=0;if(!(G.tick%6))slowTick()}};
 const bare=()=>{G.units=G.units.filter(u=>u.team!==1);G.respawn.length=0;G.calm=9};
 const put=(x,y)=>{for(const u of G.party){u.x=u.px=x+(u===G.player?0:-60);u.y=u.py=y+(u===G.player?0:30)}};
 bare();run(6);assert(khMountAvailable(G)&&khRider(G,G.player)==='horse','进图没有沿用骑乘');assert.equal(khRideSpeed(G,G.player),1.6);out.push('进图就骑着');
 // 同一段路，步行和骑马各走一遍
 const a=QXY('bridge',-477,441),b=QXY('bridge',-100,330),t=[];
 for(const on of [1,0]){ch.khMounted=on;khMountSync(G,ch);const s=QGeo.snap(a.x,a.y);put(s.x,s.y);G.calm=9;QL.nav(b,'走一段',9,null);let n=0;while(G.ql.road&&n<2000){run(1);n++}assert(Math.hypot(G.player.x-b.x,G.player.y-b.y)<16,'骑着没走到点上');t.push(n)}
 assert(t[1]/t[0]>1.5&&t[1]/t[0]<1.7,'骑马快了 '+t[1]/t[0]);out.push('快 '+Math.round((t[1]/t[0]-1)*100)+'%');
 ch.khMounted=1;khMountSync(G,ch);
 const deep={x:700,y:1000},land=QGeo.snap(3100,1500);assert.equal(QGeo.water(deep.x,deep.y),2);assert.equal(QGeo.water(land.x,land.y),0);
 put(deep.x,deep.y);run(12);assert(G.player.qfloat&&khRider(G,G.player)===''&&khRideSpeed(G,G.player)===1,'深水里还骑着');
 said.length=0;khMountToggle(G);assert(ch.khMounted===1&&/水里骑不了/.test(said[0]),'水里点按钮没有提示');
 put(land.x,land.y);run(30);assert.equal(khRider(G,G.player),'horse','上岸没有接着骑');out.push('入水收、上岸骑');
 khMountToggle(G);assert.equal(khRider(G,G.player),'');khMountToggle(G);assert.equal(khRider(G,G.player),'horse');
 const shoal=QL.smooth('shoal',470,215);assert.equal(QGeo.water(shoal.x,shoal.y),1);put(shoal.x,shoal.y);run(20);assert.equal(khRider(G,G.player),'horse');out.push('浅滩能骑');
 let flips=0,was=khRider(G,G.player);run(180,i=>{const p=i%6<3?deep:land;put(p.x,p.y);const now=khRider(G,G.player);if(now!==was){flips++;was=now}});assert(flips<=1,'岸边来回闪 '+flips);out.push('岸边不闪');
 put(land.x,land.y);run(30);G.calm=0;assert.equal(khRideSpeed(G,G.player),1.6,'怪盯上就减速了');G.khRideHit=G.t+3;assert.equal(khRideSpeed(G,G.player),1);G.khRideHit=0;G.calm=9;out.push('交手才回原速');
 await QL.jump('sub',QDeep.point(0,-210,62));await flush();run(3);assert(G.ql.sub&&khRider(G,G.player)==='');said.length=0;khMountToggle(G);assert(/水里/.test(said[0])&&ch.khMounted===1);
 await QL.jump('village');await flush();bare();run(3);assert.equal(khRider(G,G.player),'horse');out.push('水下收、浮出骑');
 // 同伴：骑着跑一长段，一直跟在身边，不靠瞬移
 QL.state.mates=true;QL.state.mateClass='priest';QL.setup('village');bare();run(6);const m=G.ql.ally;assert(m&&khRider(G,m)==='horse','同伴没有上马');
 const far=QGeo.snap(3100,1500);let gap=0,leap=0,mx=m.x,my=m.y;QL.nav(far,'走一段',9,null);for(let n=0;n<900&&G.ql.road;n++){run(1);bare();gap=Math.max(gap,Math.hypot(m.x-G.player.x,m.y-G.player.y));leap=Math.max(leap,Math.hypot(m.x-mx,m.y-my));mx=m.x;my=m.y}
 assert(gap<300&&leap<40,'同伴跟不上 '+[gap,leap]);out.push('同伴最远落后 '+Math.round(gap));
 toast=shout;return out
}
// 带路抽查：随机站在泽里任意能站的地方，用真的 go() 逐拍走到随机一处目标（发任务的人、怪窝里随机一只、采集、探路、精英、副本门），要真的开口、捡到、探到才算。
// 战斗中再点一次任务，打完也要接着走到。
async function routes(setupSrc,total){
 const env=await eval('('+setupSrc+')()'),{flush}=env,bad=[],kinds={};
 let pop='';popup=t=>{pop=t;SCREEN='pop'};
 const ch=newChar('seal','human','rogue','带路员');ch.lv=18;assert(addChar(ch));khMountGrant(ch,'horse',{source:'检查'});khMountChoose(ch,'horse');enterCity();await flush();assert(await Journey.warp('marsh'));await flush();
 const book=KhPosts.book('qing').posts,host=KhPosts.here(),rnd=mkRng(90210),goals=[];
 book.forEach((p,i)=>p.waves.forEach((w,k)=>{if(!k)goals.push([i,0,null]);for(const j of w.jobs)goals.push([i,k,j])}));
 const step=()=>{env.step();NOW+=TICK;tickG(G);metaEvents();G.ev.length=0;if(!(G.tick%6))slowTick()};
 let longest=0;
 for(let n=0;n<total;n++){
  const [i,k,j]=goals[n%goals.length];let x,y;
  do{x=(rnd()-.5)*(QW-80);y=(rnd()-.5)*(QH-80)}while(!QGeo.free(x,y));
  if(G.ql.sub)QL.setup('village');
  const P=G.player;G.units=G.units.filter(u=>u.team!==1);G.respawn.length=0;G.zones.length=0;G.ql.taken={};pop='';SCREEN='play';PAUSED=false;ch.qlV1.extras={};
  host.stop();P.x=P.px=x;P.y=P.py=y;P.hp=P.hpMax;P.combat=false;
  const others=j?Object.fromEntries(book[i].waves[k].jobs.filter(o=>o!==j).map(o=>[o.id,o.n||1])):{};
  ch.posts.qing={i,w:k,on:j?1:0,route:1,n:others};G.ql.view=null;
  const mode=n%2?2:1;if(khMode(G)!==mode)khSetMode(mode);G.ql.wasAuto=G.auto;
  ch.khMounted=n%4>1?1:0;khMountSync(G,ch);G.calm=9;P.qfloat=undefined;      // 一半骑着跑
  let foe=null;
  if(j?.k==='kill'){const den=G.spawns.filter(s=>s.camp===j.id),s=den[Math.floor(rnd()*den.length)];foe=mkMob(G,s.mob,s.lv,s.x,s.y,{});foe.aggro=0;foe.spd=0}
  host.go(j?.id);
  const v=KhPosts.view('qing',ch);let t=0,ok=false;const kind=j?.trip?'dip':j?j.k:'npc';
  for(;t<9000&&!ok;t++){
   if((kind==='dungeon'||kind==='dip')&&t%30===0)await flush();      // 传送、下水要等场景铺好
   step();const now=ch.posts.qing;
   if(kind==='boss'&&!foe){foe=G.units.find(u=>u.kpJob===j.id);if(foe){foe.aggro=0;foe.spd=0}}
   ok=kind==='dip'?mode===2?G.ql.sub&&QDive.room()===j.room:/^潜入/.test(HUD.ctxOn?.s)&&!G.ql.road:kind==='npc'?pop.includes(book[i].npc.name):kind==='dungeon'?pop.includes('凶水泽'):kind==='kill'||kind==='boss'?!!foe&&Math.hypot(foe.x-G.player.x,foe.y-G.player.y)<225:(now.n[j.id]|0)>0;
   if(t%30===0&&t>60&&!G.ql.road&&!G.ql.chase&&!QL.locked()&&!ok)break      // 放手了却没走到
  }
  kinds[kind]=(kinds[kind]||0)+1;longest=Math.max(longest,Math.round(t*TICK));
  if(!ok)bad.push([kind,j?.id||book[i].id,Math.round(x),Math.round(y),'停在',Math.round(G.player.x),Math.round(G.player.y),Math.round(t*TICK)+'秒',v.phase].join(' '))
 }
 // 水下：随机站在哪一片都行，要自己游到首领跟前开打（基础自动是出现「开打」），或者把旧物捡起来
 const wet=goals.filter(g=>g[2]?.trip);
 for(let n=0;n<total*.4;n++){
  const [i,k,j]=wet[n%wet.length],mode=n%4>1?2:1;let p;
  do p=QDeep.point(Math.floor(rnd()*6),(rnd()-.5)*1300,(rnd()-.5)*1100);while(!QGeo.free(p.x,p.y,true));
  pop='';SCREEN='play';PAUSED=false;QL.setup('sub',p);G.units=G.units.filter(u=>u.team!==1);G.respawn.length=0;ch.qlV1.extras={};
  ch.posts.qing={i,w:k,on:1,route:1,n:Object.fromEntries(book[i].waves[k].jobs.filter(o=>o!==j).map(o=>[o.id,1]))};G.ql.view=null;khSetMode(mode);G.ql.wasAuto=G.auto;
  host.go(j.id);let t=0,ok=false;
  for(;t<6000&&!ok;t++){step();ok=j.k==='look'?(ch.posts.qing.n[j.id]|0)>0:mode===2?QTide.active(G)===j.key:/^开打/.test(HUD.ctxOn?.s)&&!G.ql.road;if(t%30===0&&t>60&&!G.ql.road&&!G.ql.chase&&!ok)break}
  kinds.deep=(kinds.deep||0)+1;longest=Math.max(longest,Math.round(t*TICK));QTide.stop(G);
  if(!ok)bad.push(['水下',j.id,mode,Math.round(p.x),Math.round(p.y),'停在',Math.round(G.player.x),Math.round(G.player.y),Math.round(t*TICK)+'秒'].join(' '))
 }
 QL.setup('village');
 assert(!bad.length,bad.length+' 处走不到：\n'+bad.slice(0,30).join('\n'));
 // 站在采集物旁边：够得着就该原地转满，不能一直挪步。每个采集点四周各站一圈，三档模式都试，四秒内要捡到。
 let beside=0;const slow=[];
 const lots=goals.filter(g=>g[2]?.k==='pick').flatMap(([i,k,j])=>QPosts.spots(j).flatMap(s=>[6,14,18,22,25.5].flatMap(r=>[0,1,2,3,4,5,6,7].map(a=>[i,k,j,s.x+Math.cos(a*Math.PI/4+r)*r,s.y+Math.sin(a*Math.PI/4+r)*r]))));
 lots.push([3,0,book[3].waves[0].jobs[1],-972,-3132],[1,0,book[1].waves[0].jobs[1],2857,892]);
 if(!G.ql||G.ql.sub)await QL.jump('village');
 for(const [i,k,j,x,y] of lots)for(const mode of [2,1]){
  if(!QGeo.free(x,y))continue;
  const P=G.player;G.units=G.units.filter(u=>u.team!==1);G.respawn.length=0;G.zones.length=0;G.ql.taken={};pop='';SCREEN='play';PAUSED=false;
  host.stop();G.ql.pick=null;G.ql.leadAt=0;P.x=P.px=x;P.y=P.py=y;P.hp=P.hpMax;
  ch.posts.qing={i,w:k,on:1,route:1,n:Object.fromEntries(book[i].waves[k].jobs.filter(o=>o!==j).map(o=>[o.id,o.n||1]))};G.ql.view=null;
  if(khMode(G)!==mode)khSetMode(mode);G.ql.wasAuto=G.auto;host.go(j.id);
  let t=0;while(t<120&&!(ch.posts.qing.n[j.id]>0)){step();t++;if(t%9===0)host.go(j.id)}      // 中途不停地再点任务，圈也要转得满
  beside++;if(!(ch.posts.qing.n[j.id]>0))slow.push([j.id,Math.round(x),Math.round(y),mode,'停在',Math.round(P.x),Math.round(P.y),'离最近',Math.round(Math.min(...QPosts.spots(j).map(s=>Math.hypot(s.x-P.x,s.y-P.y))))].join(' '))
 }
 assert(!slow.length,slow.length+' / '+beside+' 次站在旁边捡不到：\n'+slow.slice(0,20).join('\n'));
 // 刺客 5019 那次：在水湾里挨打时又点了任务，路线断了就再也没走
 ch.khMounted=0;ch.lv=13;for(const s of SLOTS){const id=greenFor('rogue',s,5);if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[s]=id}
 for(const mode of [2,1]){
  ch.posts.qing={i:1,w:0,on:0,n:{}};pop='';SCREEN='play';PAUSED=false;QL.setup('village',{x:2415,y:1197});khSetMode(mode);host.go();
  let t=0,taps=0;for(;t<3600&&!pop;t++){step();if(QL.locked()){if(t%30===15){host.go();taps++}if(mode===1&&t%30===0)G.units.filter(e=>e.combat&&e.alive&&e.team===1).forEach(e=>dealDmg(G,G.player,e,e.hpMax*.4,{raw:1}))}}
  assert(taps&&pop.includes('阿蘅'),'战斗中点了任务，打完没有接着走 '+mode+' '+t)
 }
 return total+' 次全到，贴身采集 '+beside+' 次全成，最远一程 '+longest+' 秒，'+JSON.stringify(kinds)
}
(async()=>{
 const src=setup.toString();
 if(process.argv[3]==='routes'){console.log('带路 '+await lib().run(routes,src,+(process.argv[4]||500)));return}
 // node tests/posts-qing.cjs index.html deep 职业,职业 几轮 [只看哪只]
 if(process.argv[3]==='deep'){
  for(const cls of (process.argv[4]||'warrior,mage').split(','))for(const r of await lib().run(deep,src,{cls,seeds:+(process.argv[5]||1),only:process.argv[6]}))console.log(cls+' '+JSON.stringify(r));
  return
 }
 const E={hunt0:true,find0:true,find2:true,anchor:true};
 for(const s of await lib().run(old,src,[
  {main:0,part:0,lv:10,want:'ferry',flags:{},wild:{},extras:{},due:0},
  {main:7,part:1,lv:13,want:'rain',flags:{hunt1:5,huntB0:12},wild:{w_letter:{i:1}},extras:E,due:4},
  {main:14,part:0,lv:17,want:'heishui',flags:{hunt0:12},wild:{},extras:E,due:0},
  {main:20,part:0,lv:20,want:'end',flags:{},wild:{},extras:E,due:0}]))console.log('旧档 '+s);
 console.log('规矩：'+(await lib().run(rules,src)).join('、'));
 console.log('下水：'+(await lib().run(dip,src)).join('、'));
 console.log('骑乘：'+(await lib().run(rides,src)).join('、'));
 for(const cls of classes){
  const r=await lib().run(play,src,cls);
  console.table(r.rows);delete r.rows;console.log(JSON.stringify(r))
 }
 console.log('青岚泽据点走查通过')
})().catch(e=>{console.error(e.stack);process.exitCode=1});
