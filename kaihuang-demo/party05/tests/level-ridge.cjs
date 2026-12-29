'use strict';
// node tests/level-ridge.cjs index.html INPUT.json OUTPUT.json
// node tests/level-ridge.cjs index.html --zhuolu [hunter|warrior|mage]
// 单章模式从 30 级同档绿装、零进度的内存角色起步。正常练到 40 级，完成含全部围猎的 42 项，不读写存档文件。
// 读取前章同一角色。以游戏 TICK 计时，地图导航、滑翔、职业自动战斗、装备及奖励均使用发行包。
// 不计真人阅读、背包操作及网络耗时。没有休息加成，默认不招同伴，RIDGE_MATE=hunter 则与猎人结伴，不靠另发经验或预设装备。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
async function level(data){
 const {cls,tree,seed,segments,solo}=data;
 const ch=data.ch||{};
 let frames=0,totalKills=0,totalDowns=0,stage='walk',lastEq=-1,lastLv=0;
 const epoch=ch.last||1798500000000;
 Date.now=()=>epoch+Math.round(frames*TICK*1000);
 Math.random=MRND=mkRng(seed||50203);
 const settle=async()=>{for(let i=0;i<36;i++)await Promise.resolve()};
 boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
 localStorage.setItem('kh_party05_tut_field','1');
 if(solo){
  Object.assign(ch,newChar('seal','human',cls,'秋猎'));
  ch.lv=30;ch.gold=400;ch.pot=20;
  for(const slot of SLOTS){
   const id=greenFor(cls,slot,tierOf(ch.lv));
   if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[slot]=id
  }
  eachSkillBar(ch,lvLearn)
 }else assert(ch.cls===cls&&ch.lv===20,'必须接续20级角色');
 const origin=ch.id;assert(addChar(ch));enterCity();await settle();
 assert.equal(CH.id,origin);assert.equal(CH.lv,solo?30:20);
 const {QL:L,Journey:J,Flight:F,Beast:B,QPts:M}=Ridge;
 const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const xpBalance=()=>{let xp=CH.xp;for(let i=20;i<CH.lv;i++)xp+=xpNeed(i);return xp};
 const seconds=()=>Math.round(frames*TICK);
 const mark=()=>({who:cls,sec:seconds(),lv:CH.lv,xp:CH.xp,kills:totalKills,downs:totalDowns,site:G.ridge?.id,at:[~~G.player.x,~~G.player.y],task:J.target()?.key,kind:J.target()?.kind,hint:J.target()?.desc,alive:G.player.alive,mode:khMode(G)});
 const fail=msg=>{throw Error(msg+' '+JSON.stringify(mark()))};
 let block,start;
 const mode=n=>{if(khMode(G)!==n)khSetMode(n)};
 function equip(){
  if(L.locked()||B.form)return;
  if(CH.lv===lastLv&&totalKills-lastEq<6)return;
  let changed=false;
  if(lastLv!==CH.lv){
   for(const j of botTrees(cls,tree))for(const t of TREE[cls][j].t)for(let i=0;i<t.max;i++)if(talAdd(CH,t.id))changed=true;else break;
   if(khMainSet(CH,tree))changed=true;
  }
  if(equipBest(CH))changed=true;
  if(CH.bag.length>khBagCap(CH)-6)sellJunk(CH);
  if(changed)syncHero();
  lastLv=CH.lv;lastEq=totalKills
 }
 function tick(){
  const g=G;
  const x=g.player.x,y=g.player.y,alive=g.player.alive;
  frames++;NOW+=TICK;tickG(g);
  if(solo&&alive&&g.player.alive&&Math.hypot(x-g.player.x,y-g.player.y)>100&&!g.ev.some(e=>e.k==='blink'))fail('单帧异常位移');
  for(const e of g.ev){
   if(e.k==='kill'){totalKills++;block[stage].kills++}
   if(e.k==='die'&&e.u===g.player.id)totalDowns++;
  }
  const old=CH.lv;
  metaEvents();drainEvents(g);g.ev.length=0;
  block[stage].ticks++;
  if(g.tick%6===0)slowTick();
  if(CH.lv!==old)console.log('LEVEL',JSON.stringify(mark()));
  if(g!==G||!g.ridge||g.state!=='play'||KH_FAULT.open)fail('场景异常');
  if(seconds()-start.sec>24000||totalDowns>35)fail('升级超时或死亡次数异常')
 }
 function wait(n){while(n-->0)tick()}
 function fight(){
  const stop=frames+30*200;
  while(L.locked()&&!F.active){mode(2);tick();if(frames>stop)fail('未能脱战')}
  equip()
 }
 function go(to,r=32){
  stage='walk';fight();mode(1);
  if(gap(G.player,to)<r)return;
  L.nav(to,'赶路',Math.min(26,r*.68));
  for(let i=0;i<4800;i++){
   if(L.locked())fight();
   mode(1);
   if(gap(G.player,to)<r){L.cancel();return}
   if(!G.ridge.road)L.nav(to,'继续',Math.min(26,r*.68));
   tick();
  }
  fail('未能到达 '+JSON.stringify([to.x,to.y]))
 }
 function fly(t){
  L.launch(t.id);if(!F.active)fail('不能滑翔');
  for(let i=0;i<850&&F.active;i++){
   const a=F.data.aim;
   if(F.data.flown&&!F.data.brake&&gap(G.player,a)<18)F.touchDown();
   tick();
  }
  if(F.active)fail('未降落')
 }
 function train(when,site,label){
  if(!when())return;
  if(B.form)B.leave();
  const p=M[site];
  go(p,38);stage=label;
  const g=G;
  let last=totalKills,at=frames;
  function pick(){
   const foes=g.units.filter(e=>e.wildPoint&&e.alive&&!e.reset&&!e.elite&&e.zoneId===site&&!e.wildPoint.road);
   foes.sort((a,b)=>gap(g.player,a)-gap(g.player,b));
   return foes.find(e=>e.lv<=CH.lv+2)
  }
  let next=pick();
  if(next)go(next,95);
  stage=label;mode(2);
  while(when()){
   tick();
   if(g.tick%10)continue;
   if(last!==totalKills){last=totalKills;at=frames}
   if(frames-at>3600)fail('两分钟没有击杀 '+site);
   if(!L.locked())equip();
   if(!L.locked()&&frames-at>600){
    next=pick();
    if(next){go(next,110);stage=label;mode(2);g.input.target=next.id}
   }
  }
  fight();mode(1)
 }
 function step(key){
  const t=J.target();
  if(!t||t.key!==key)fail('目标跳转 '+key);
  if(t.kind==='train'){train(()=>CH.lv<t.lv,t.id,'farm');return}
  if(t.kind==='hunt'){train(()=>J.target()?.kind==='hunt'&&J.target()?.key===key,t.id,key.endsWith('hunt')?'extra':'hunt');return}
  if(B.form&&t.kind!=='power')B.leave();
  go(t,Math.min(t.r-6,50));stage='quest';
  if(J.has(key)||J.target()?.part!==t.part)return;
  if(t.kind==='go'){tick();return}
  if(t.kind==='flight'){fly(t);return}
  if(t.kind==='power'){
   if(B.form!==t.form)B.enter(t.form);
   if(B.press(1))for(let i=0;i<100&&B.busy();i++)tick();
   else wait(15);
   return
  }
  if(t.kind==='talk'){
   if(!J.activate())fail('没有交互');
   $('#answer').onclick();tick();return
  }
  if(t.kind==='battle'){
   mode(2);
   if(!J.activate()){
    // 涿鹿的巡逻目标会在赶路时移动。和操作栏一样，用新坐标判断能否迎战。
    const now=J.target();
    if(!now||now.key!==key||now.part!==t.part||now.kind!=='battle'||J.inReach(now,G,3))fail('没有战斗目标');
    console.log('REACQUIRE',JSON.stringify({key,part:t.part,shift:Math.round(gap(t,now)),distance:Math.round(gap(G.player,now)),sec:seconds()}));
    // 仍走游戏寻路、战斗与计时，保留 go 的导航上限和 finish 的 24 步上限。
    mode(1);go(now,24);return
   }
   tick();fight();mode(1);return
  }
  fail('不识别的目标')
 }
 function finish(key){
  if(J.has(key))return;
  if(!J.track(key.startsWith('m')?'':key))fail('无法追踪 '+key);
  for(let n=0;n<24&&!J.has(key);n++)step(key);
  if(!J.has(key))fail('任务未完成 '+key);
  equip();if(data.verbose)console.log('TASK',key,JSON.stringify(mark()))
 }
 for(const [z,zone,from] of [['s','youshan',20],['g','zhuolu',30]]){
  if(solo&&z==='s')continue;
  start={sec:seconds(),kills:totalKills,downs:totalDowns,xp:xpBalance()};
  probe.mainXP=probe.sideXP=probe.exploreXP=0;
  block=Object.fromEntries(['walk','farm','quest','hunt','extra'].map(k=>[k,{ticks:0,kills:0}]));
  assert(await Journey.warp(zone));await settle();assert(G.ridge);
  if(probe.mate&&!G.ridge.ally){
   L.panel('hero');
   await $('#s-ql').onclick({target:{closest:()=>({dataset:{op:'mate',val:probe.mate}})}});
   await settle();L.close();
  }
  assert.equal(!!G.ridge.ally,!!probe.mate);
  const startIndex=z==='s'?0:20;
  const route=z==='s'?[
   ['m00','m01','s00','s01','m02','m03'],
   ['s02','m04','m05','s03','m06','m07'],
   ['m08','s04','m09','m10','s05','m11'],
   ['m12','m13','s06','m14','m15','s07'],
   ['m16','m17','m18','m19','s08','s09']
  ]:[
   ['m20','g00','m21','g01','m22','m23'],
   ['m24','g02','m25','m26','g03','m27'],
   ['m28','g04','m29','m30','m31','g05'],
   ['m32','g06','m33','m34','g07','m35'],
   ['m36','g08','m37','m38','g09','m39']
  ];
  const sites=z==='s'?['s02','s05','s07','s11','s14']:['g03','g06','g08','g13','g17'];
  for(let i=0;i<5;i++){
   for(const key of route[i]){
    finish(key);
    // 沿途挑选大部分可选围猎，保留少数跳过的场景，验证没有悬赏也能走完整条主线。
    for(const h of J.hunts().filter(h=>!h.done&&(solo||!['s03','s15','g01','g16'].includes(h.id)))){
     finish(h.key);
     assert(!J.track(h.key),'围猎只能完成一次')
    }
   }
   assert.equal(L.state.main,startIndex+4*(i+1));
   train(()=>CH.lv<from+2*(i+1),sites[i],'farm');
   console.log('CHAPTER',z,i+1,JSON.stringify(mark()));
  }
  assert.equal(CH.lv,from+10);
  const breakdown=Object.fromEntries(Object.entries(block).map(([k,v])=>[k,{seconds:Math.round(v.ticks*TICK),kills:v.kills}]));
  const xp=xpBalance()-start.xp,{mainXP,sideXP,exploreXP}=probe,killXP=xp-mainXP-sideXP-exploreXP;
  assert(mainXP>0&&sideXP>0&&exploreXP>0&&killXP>0);
  const optional=J.hunts().filter(h=>h.done).length;assert.equal(optional,solo?12:z==='s'?8:10);
  if(solo){
   assert.equal(CH.id,origin);assert.equal(CH.khRestXp||0,0);
   for(const id of Object.keys(M).filter(k=>k.startsWith('g')))assert(L.state.visits[id],'未实走到 '+id);
   for(const k of [...route.flat(),...J.hunts().map(h=>h.key)])assert(J.has(k)&&L.state.rewards[k]===1,'未结算 '+k);
   assert.equal(Object.keys(L.state.rewards).length,42);
   assert.equal(J.items().join(),'彩布披肩扣');assert.equal(J.forms().length,3);
   assert(J.summary().includes('万蹄归谷'));assert.equal(J.target(),null)
  }
  const result={optional,xp,mainXP,sideXP,exploreXP,killXP,mate:probe.mate,from,to:from+10,seconds:seconds()-start.sec,kills:totalKills-start.kills,deaths:totalDowns-start.downs,breakdown};
  segments.push(result);console.log('SEGMENT',JSON.stringify(result));assert(L.save());assert(khCheckImport(JSON.parse(localStorage.getItem('kh_party05_save_v2'))))
 }
 data.ch=JSON.parse(JSON.stringify(CH));
}
async function run(){
 const [html,input,output]=process.argv.slice(2),solo=input==='--zhuolu',cls=output||'hunter';
 if(solo)assert(['hunter','mage','warrior'].includes(cls));
 const data=solo?{cls,tree:cls==='warrior'?1:0,seed:5019,solo,segments:[]}:JSON.parse(fs.readFileSync(input,'utf8'));
 const js=fs.readFileSync(path.join(__dirname,'world-journey.cjs'),'utf8').replace("'#mport'","'#mport','#rg-you'");
 const {src,env,vm}=new Function('require','__dirname','process',js.slice(0,js.indexOf('async function run(){'))+'\nreturn {src,env,vm}')(require,__dirname,{argv:['node',__filename,html]});
 env.Math=Object.create(Math);env.Date=class extends Date{};
 env.probe={mate:process.env.RIDGE_MATE||''};
 // 只读取正式包结算数据。满级溢出不计入实得击杀经验。
 const task="const up=gainXp(CH,xp);if(up.up)onLevelUp();",explore="reward=got.v";
 assert.equal(src.split(task).length,2);assert.equal(src.split(explore).length,2);
 const trace=src.replace(task,()=>task+"probe[side?'sideXP':'mainXP']+=up.v;").replace(explore,()=>explore+";probe.exploreXP+=got.v");
 vm.compileFunction(trace.replace('/* party05-end */',()=>';probe.play=('+level.toString()+');/* party05-end */'),Object.keys(env))(...Object.values(env));
 data.verbose=Boolean(process.env.VERBOSE);
 await env.probe.play(data);
 delete data.verbose;if(!solo)fs.writeFileSync(output,JSON.stringify(data))
}
run().catch(e=>{console.error(e.stack);process.exitCode=1});
