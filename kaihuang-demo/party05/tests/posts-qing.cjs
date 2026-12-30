'use strict';
// node tests/posts-qing.cjs [index.html] [职业,职业]
// 青岚泽据点任务整章走查，不开画面：10 级角色从长桥进来，用真的战斗、寻路和窗口把五个据点做到凶水泽门口，不给经验、不跳战斗。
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
 let killed=0,deaths=0,taps=0,last=0,lastKey='',posts=KhPosts.state('qing',ch).i,row={t:0,k:0,d:0},worst=0,crowd=0,crowdAt='';
 const prep=()=>{
  for(const j of botTrees(cls,0))for(const t of TREE[cls][j].t)for(let n=0;n<t.max;n++)if(!talAdd(ch,t.id))break;
  equipBest(ch);if(ch.bag.length>=khBagCap(ch)-2)sellJunk(ch);if(ch.pot<5)ch.pot=G.player.pot=5;syncHero()
 };
 prep();
 const where=()=>{const v=KhPosts.view('qing',ch),p=G.player;return [cls,env.clock()+'s','lv'+ch.lv,v.phase,v.post?.name,v.at?.t,v.at&&v.at.have+'/'+v.at.need,G.ql.id,Math.round(p.x),Math.round(p.y),'hp'+Math.round(p.hp/p.hpMax*100),G.auto?'auto':'',G.ql.road?'road:'+G.ql.routeLabel:'',G.ql.chase?'chase':'',G.units.filter(e=>e.alive&&e.combat&&e.team===1).map(e=>e.name).join(',')].join(' ')};
 let prepAt=0;
 for(;;){
  const v=KhPosts.view('qing',ch),s=KhPosts.state('qing',ch);
  if(s.i!==posts){
   rows.push({据点:book[posts].name,出:ch.lv+Math.round(ch.xp/xpNeed(ch.lv)*100)/100,秒:env.clock()-row.t,打怪:killed-row.k,倒下:deaths-row.d});
   row={t:env.clock(),k:killed,d:deaths};posts=s.i
  }
  if(posts===book.length-1&&v.phase==='work'&&win?.title.includes('凶水泽'))break;
  if(v.phase==='end')break;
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
  metaEvents();drainEvents(G);G.ev.length=0;
  if(!(G.tick%6))slowTick();
  // 正在打的怪窝里同时有几只，隔一秒看一眼
  if(G.tick%30===0&&v.phase==='work'&&v.at?.k==='kill'){
   const n=G.units.filter(e=>e.alive&&G.spawns[e.spawnI]?.camp===v.at.id).length;crowd=crowd?Math.min(crowd,n):n
  }
  const key=s.i+'.'+s.w+'.'+s.on+'.'+JSON.stringify(s.n);
  if(key!==lastKey){lastKey=key;worst=Math.max(worst,env.clock()-(play.t||0));play.t=env.clock()}
  if(env.clock()-play.t>240)throw Error('四分钟没有进展 '+where());
  if(env.clock()>9000)throw Error('超时 '+where());
  if(env.clock()-prepAt>=20&&!QL.locked()){prepAt=env.clock();prep()}
 }
 const v=KhPosts.view('qing',ch);
 assert.equal(v.post?.id,'xiong');assert(ch.lv>=18,'到门口时只有 '+ch.lv+' 级');
 const at=ch.lv+Math.round(ch.xp/xpNeed(ch.lv)*100)/100;
 // 两趟副本以后这一章走完
 win=null;SCREEN='play';PAUSED=false;
 KhPosts.clear('xiong');KhPosts.clear('xiong');
 assert.equal(KhPosts.view('qing',ch).phase,'turnin');
 return {cls,rows,level:at,seconds:env.clock(),killed,deaths,taps,worst,crowd,windows:seen.length,fell}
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
 const boss=()=>G.units.filter(u=>u.mob==='panmu'&&u.alive).length;
 set(0,2,0,{});run(12);assert.equal(boss(),0,'没接任务精英就在了');
 set(0,2,1,{ferry6:10});run(12);assert.equal(boss(),1,'接了任务精英没出来');
 await QL.jump('village');await flush();await QL.jump('shoal');await flush();run(12);assert.equal(boss(),1,'离开再回来精英不见了');
 const e=G.units.find(u=>u.kpJob);G.player.x=G.player.px=e.x+60;G.player.y=G.player.py=e.y;kill(G,e,G.player);run(12);
 assert.equal(KhPosts.view('qing',ch).phase,'turnin');assert.equal(boss(),0);out.push('精英');
 khSetMode(2);assert(G.units.filter(u=>u.team===1&&u.alive).every(u=>QPosts.skip(u)),'做完了还在挑怪');out.push('做完停手');
 for(let i=0;i<6;i++){QL.setup(['reed','shoal','gate','bamboo','pool','altar'][i],QDive.doors[i]&&QL.smooth(...QDive.doors[i]));QL.status();assert(/^潜入/.test(HUD.ctxOn?.s),'潜口没开 '+i+HUD.ctxOn?.s)}
 out.push('六个潜口');
 await QL.jump('sub',QDeep.point(0,-210,62));await flush();assert(G.ql.sub);
 host.go();await flush();assert(!G.ql.sub&&G.ql.road,'水底点任务没有浮出来接着走');out.push('水底带路');
 khSetMode(1);await QL.jump('sub',QDeep.point(0,110,0));await flush();run(6);assert.equal(HUD.ctxOn?.s,'挑战 赤鱬');HUD.ctxOn.fn();win.btns[0].fn();
 let gold=ch.gold;for(const round of [0,1]){QTide.start(G,'rescue');assert.equal(QTide.active(G),'rescue');const t=QTide.target(G,'rescue');kill(G,t,G.player);run(3);if(!round)assert(ch.gold>=gold+40&&ch.qlV1.extras.ql_rescue)}
 assert.equal(KhPosts.view('qing',ch).phase,'turnin');out.push('水下首领');
 await QL.jump('altar');await flush();ch.lv=19;set(5,0,0,{});assert.match(HUD.track[0].txt,/凶水泽/);
 win=null;host.go();for(let i=0;i<40&&!win;i++)run(15);assert.match(win?.title||'',/凶水泽/);win.btns[1].fn();
 ch.lv=20;QL.status();assert.match(HUD.track[0].txt,/幽都山/);out.push('走完去哪');
 return out
}
(async()=>{
 const src=setup.toString();
 const E={hunt0:true,find0:true,find2:true,anchor:true};
 for(const s of await lib().run(old,src,[
  {main:0,part:0,lv:10,want:'ferry',flags:{},wild:{},extras:{},due:0},
  {main:7,part:1,lv:13,want:'rain',flags:{hunt1:5,huntB0:12},wild:{w_letter:{i:1}},extras:E,due:4},
  {main:14,part:0,lv:17,want:'heishui',flags:{hunt0:12},wild:{},extras:E,due:0},
  {main:20,part:0,lv:20,want:'end',flags:{},wild:{},extras:E,due:0}]))console.log('旧档 '+s);
 console.log('规矩：'+(await lib().run(rules,src)).join('、'));
 for(const cls of classes){
  const r=await lib().run(play,src,cls);
  console.table(r.rows);delete r.rows;console.log(JSON.stringify(r))
 }
 console.log('青岚泽据点走查通过')
})().catch(e=>{console.error(e.stack);process.exitCode=1});
