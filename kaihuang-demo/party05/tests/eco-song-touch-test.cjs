'use strict';
// 松风村，画布上还显示上帧按钮，本帧只更新章节追踪。全程使用隔离的内存角色。
const sandbox=require('./world-sandbox.cjs');
async function suite(){
  Math.random=mkRng(2908);Date.now=()=>1798500000000;
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=newChar('seal','human','hunter','听松');ch.lv=8;eachSkillBar(ch,lvLearn);
  assert(addChar(ch));assert(khMountGrant(ch,'horse')&&khMountChoose(ch,'horse'));
  assert(khEco.tx(ch,d=>{d.gather.skills=['wood','fish'];return true}));
  South.enter('pine',{x:348,y:820});khSetMode(0);FX.low=true;
  const g=G,d=g.pine,p=g.player,mod=khEco.get('gather'),site=khEco.nodes(g).find(n=>n.id==='field14pine02');
  assert(site&&live()&&!d.trip);assert.equal(g.khRide,'horse');
  const draw=()=>{CAM.x=p.x;CAM.y=p.y;mod.draw(CX,g)};
  const refresh=()=>d.ui.tracker();
  const advance=n=>{for(let i=0;i<n;i++)mod.tick(g,TICK)};
  const inventory=()=>{
    const b=khEco.read(ch);
    return [b.mats.wood1||0,b.gather.xp?.wood||0,!!b.gather.ready?.[site.id]]
  };
  const tap=(x,y)=>{
    const k=CSSH/LH;
    const e={pointerId:36,clientX:ROT?window.innerWidth-y*k:x*k,clientY:ROT?x*k:y*k,preventDefault(){}};
    onDown(e);onUp({...e,type:'pointerup'})
  };
  const button=()=>{const r=HUD.ctx;tap(r.x+r.w/2,r.y+r.h/2)};
  const visible=()=>{
    refresh();draw();assert.equal(HUD.ctxOn?.s,'伐木 · 松木');
    hudCtxLayout(90);return HUD.ctxOn
  };
  const first=visible();
  refresh();button();
  assert(!d.trip,'章节刷新后、画面未重绘，原伐木按钮中心触发了寻路');
  advance(6);draw();assert.equal(mod.motion(g)?.skill,'wood');
  assert(khEcoScene.tap(g,...W2S(site.x,site.y)));advance(72);
  assert.deepEqual(inventory(),[0,0,false]);assert(!mod.motion(g));
  for(let i=0;i<12;i++){
    const a=visible();refresh();refresh();
    assert.equal(HUD.ctxOn,a);button();advance(6);draw();
    assert.equal(mod.motion(g)?.skill,'wood');assert(!d.trip);
    assert(khEcoScene.tap(g,...W2S(site.x,site.y)));advance(2)
  }
  console.log('通过 · 未重画帧点按钮、重复取消再点与点树桩');
  const controls=d.controls;
  let tasks=0;
  const old=visible();d.controls=()=>[{id:'near',label:'章节动作',act:()=>tasks++}];
  refresh();assert.equal(HUD.ctxOn.s,'章节动作');old.fn();button();assert.equal(tasks,1);
  d.controls=controls;refresh();assert(!HUD.ctxOn);advance(72);
  for(const [obj,key,value] of [[p,'combat',true],[d.fight,'battle',()=>true],[g.input,'mx',1],[p,'moving',1],
    [p,'alive',false],[p,'x',site.x+140],[d,'voyage',{}],[HUD,'mapBig',true]]){
    const a=visible(),was=obj[key];obj[key]=value;refresh();assert(!HUD.ctxOn,key);
    obj[key]=was;a.fn();advance(75);assert.deepEqual(inventory(),[0,0,false])
  }
  const stale=visible();uiShow('menu');uiShow('');refresh();assert(!HUD.ctxOn);
  stale.fn();advance(72);assert.deepEqual(inventory(),[0,0,false]);
  visible();refresh();button();advance(5);g.input.mx=1;advance(1);g.input.mx=0;advance(72);
  assert.deepEqual(inventory(),[0,0,false]);
  const edge=visible(),r=HUD.ctx;tap(r.x+r.w+7,r.y+r.h/2);assert(d.trip,'按钮外仍须能点地走路');
  d.stop();refresh();assert(!mod.motion(g));assert(!d.trip);
  console.log('通过 · 章节优先、战斗、移动中断、失效上下文和按钮外点地');
  const last=visible();refresh();first.fn();assert.equal(HUD.ctxOn,last);
  button();last.fn();advance(90);refresh();draw();assert(!HUD.ctxOn);
  assert.deepEqual(inventory(),[1,1,true]);
  last.fn();edge.fn();advance(90);assert.deepEqual(inventory(),[1,1,true]);
  assert(!khEcoScene.tap(g,...W2S(site.x,site.y)));khCheckImport(JSON.parse(khReadDisk()));
  console.log('通过 · 旧按钮失效、单次结算、冷却与读档');
  const pond=khEco.nodes(g).find(n=>n.skill==='fish');
  p.x=pond.x;p.y=pond.y;d.p.x=p.x/d.K;d.p.y=p.y/d.KY;
  refresh();draw();refresh();assert.match(HUD.ctxOn.s,/钓鱼/);
  button();advance(27);draw();refresh();
  const reel=HUD.ctxOn;assert.match(reel.s,/等漂/);button();assert(!mod.fishing(g));
  draw();refresh();button();
  for(let i=0;i<500&&mod.fishing(g)?.phase!=='bite';i++)advance(1);
  draw();refresh();assert.match(HUD.ctxOn.s,/提竿/);
  reel.fn();assert.equal(mod.fishing(g)?.phase,'bite');
  const hook=HUD.ctxOn;button();hook.fn();assert.equal(khEco.read(ch).mats.fish1,1);
  South.enter('pine',{x:348,y:820});assert.notEqual(G,g);
  hook.fn();last.fn();mod.tick(G,3);assert.deepEqual(inventory(),[1,1,true]);
  assert.equal(khEco.read(ch).mats.fish1,1);assert(!G.pine.trip);
  console.log('通过 · 等漂与提竿、过期回调和重新进场');
}
sandbox(suite).catch(e=>{console.error(e.stack);process.exitCode=1});
