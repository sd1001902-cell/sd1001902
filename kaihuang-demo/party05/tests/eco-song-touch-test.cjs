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

// 青岚泽长桥、幽都山松雪驿。上一帧已画出按钮，章节追踪更新两次，点击前不再重画。
async function chapterGatherGap(fish){
  Math.random=mkRng(4714);Date.now=()=>1798500000000;
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=newChar('star','zhong','hunter','踏雪');
  ch.lv=fish?30:22;ch.zone=fish?'marsh':'youshan';eachSkillBar(ch,lvLearn);
  ch.qlV1={main:19,part:0,mode:0,mates:false,extras:{w_zhenyuan:1},depths:{}};
  ch.ridgeV1={main:12,id:'s01',visits:{s10:true},last:{s:{id:'s01'}},mode:0,rewards:{m11:1},mates:false,sides:{}};
  assert(addChar(ch));enterCity();
  assert(khEco.tx(ch,d=>{d.gather.skills=['fish','wood'];return true}));
  const api=fish?QL:Ridge.QL;
  assert(await api.enter(fish?'bridge':'youshan'));khSetMode(0);
  const g=G,p=g.player,mod=khEco.get('gather'),id=fish?'field23_marsh_bridge_fish':'field23_snow_s01_wood';
  const n=khEco.nodes(g).find(a=>a.id===id);assert(n&&live(),id);
  CAM.x=p.x=p.px=n.x;CAM.y=p.y=p.py=n.y;
  const draw=()=>mod.draw(CX,g),advance=k=>{for(let i=0;i<k;i++)mod.tick(g,TICK)};
  const inventory=()=>{
    const d=khEco.read(ch);
    return [d.mats[n.skill+n.tier]||0,d.gather.xp?.[n.skill]||0,!!d.gather.ready?.[id]]
  };
  const button=()=>{
    const b=HUD.ctx,k=CSSH/LH,x=(b.x+b.w/2)*k,y=(b.y+b.h/2)*k;
    const e={pointerId:36,clientX:ROT?window.innerWidth-y:x,clientY:ROT?x:y,preventDefault(){}};
    onDown(e);onUp({...e,type:'pointerup'});
    assert(!(g.ql||g.ridge).road&&!g.input.target,id+' 按钮点击误触寻路或选敌')
  };
  const shown=re=>{
    api.status();draw();hudCtxLayout(100);
    const a=HUD.ctxOn;assert.equal(a?.node,n);assert.match(a.s,re);return a
  };
  const kept=re=>{
    const a=shown(re);api.status();api.status();
    assert(HUD.ctxOn===a,id+' '+a.s+' 章节刷新后操作失效');return a
  };
  const re=fish?/钓鱼/:/伐木/;
  // 在同一站位临时放入章节交互，采集仍在距离内，旧按钮回调也得让位。
  const old=shown(re),guide=fish?null:g.npcs.find(a=>a.post===KhPosts.view('youshan',ch).post.id),spot=guide&&{x:guide.x,y:guide.y};
  if(fish)g.npcs.push({x:p.x,y:p.y,n:'旅人',recruit:'warrior'});
  else{assert(guide,'当前据点的人没站出来');guide.x=p.x+40;guide.y=p.y}
  try{
    api.status();const a=HUD.ctxOn;
    assert.equal(a?.s,fish?'邀请 · 旅人':'和'+KhPosts.view('youshan',ch).post.npc.name+'说话');
    old.fn();draw();assert(HUD.ctxOn===a);advance(72);assert.deepEqual(inventory(),[0,0,false]);
    assert(!mod.fishing(g)&&!mod.motion(g))
  }finally{if(fish)g.npcs.pop();else Object.assign(guide,spot)}
  api.status();assert(!HUD.ctxOn);
  const stale=shown(re);g.input.mx=1;api.status();assert(!HUD.ctxOn);g.input.mx=0;
  stale.fn();advance(72);assert(!mod.fishing(g));assert.deepEqual(inventory(),[0,0,false]);
  const first=kept(re);button();
  if(fish){
    advance(30);assert.equal(mod.fishing(g)?.phase,'wait');
    const wait=kept(/等漂/);button();assert(!mod.fishing(g));assert.deepEqual(inventory(),[0,0,false]);
    kept(re);button();
    for(let i=0;i<450&&mod.fishing(g)?.phase!=='bite';i++)advance(1);
    assert.equal(mod.fishing(g)?.phase,'bite');
    const hook=kept(/提竿/);wait.fn();assert.equal(mod.fishing(g)?.phase,'bite');
    button();hook.fn();assert(!mod.fishing(g))
  }else{
    advance(6);draw();assert.equal(mod.motion(g)?.skill,'wood');
    assert(khEcoScene.tap(g,...W2S(n.x+n.dx,n.y+n.dy)));advance(72);
    assert.deepEqual(inventory(),[0,0,false]);kept(re);button();advance(72)
  }
  first.fn();advance(72);api.status();draw();assert(!HUD.ctxOn);
  assert.deepEqual(inventory(),[1,1,true]);
  console.log('通过 · '+(fish?'南境长桥抛竿、等漂、提竿':'松雪驿伐木、取消与再采')+'刷新续接、章节优先、移动失效、单次结算')
}
for(const fish of [true,false])sandbox(chapterGatherGap,fish).catch(e=>{console.error(e.stack);process.exitCode=1});
