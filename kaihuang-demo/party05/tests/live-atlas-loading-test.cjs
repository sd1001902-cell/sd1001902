'use strict';
// node tests/live-atlas-loading-test.cjs index.html
// 在正式地图注入首屏失败、弱网缺块、超时和迟到的图片回调。只读写隔离的内存档。
const run=require('./live-atlas-test.cjs');
function environment(env){
  const state=env.probe={count:0,mode:'fail'};
  env.Path2D=class{rect(){} moveTo(){} lineTo(){} closePath(){} addPath(){} arc(){} bezierCurveTo(){} quadraticCurveTo(){}};
  env.HTMLCanvasElement=class{getContext(){return {translate(){},fill(){},stroke(){},createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})}}};
  const element=env.document.createElement;
  env.document.createElement=name=>name==='canvas'?new env.HTMLCanvasElement():element(name);
  env.Image=class{
    set src(value){
      this.url=value;this.naturalWidth=this.naturalHeight=64;this.complete=true;this.onload?.()
    }
    decode(){
      if(!this.url?.startsWith('art/atlas/'))return Promise.resolve();
      state.count++;
      if(state.mode==='fail')return Promise.reject(Error('模拟地图读取失败'));
      if(state.mode==='pending')return state.pending;
      return Promise.resolve();
    }
  };
  env.setTimeout=(fn,ms,...args)=>{
    if(ms===30000){state.timeout=fn;return {atlas:fn}}
    return setTimeout(fn,ms,...args)
  };
  env.clearTimeout=token=>{
    if(!token?.atlas)return clearTimeout(token);
    if(state.timeout===token.atlas)state.timeout=null;
  };
}
async function exercise(){
  const flush=async()=>{for(let i=0;i<32;i++)await Promise.resolve()};
  // 首屏之后移入新区域。缺失的高清块用底图同一块区域填充，五秒内不能每帧重发请求。
  const clock=Date.now,base=clock();
  try{
    let elapsed=0;
    Date.now=()=>base+elapsed;
    const plan={naturalWidth:1920,naturalHeight:1280},calls=[];
    const ctx={drawImage:(...args)=>calls.push(args)};
    const tile=khAtlasTiles(['art/atlas/xuangong/29.webp']);
    const paint=()=>khAtlasGround(ctx,tile.tiles[0],plan,12,8,5,2,32,45,240,240);
    probe.mode='fail';probe.count=0;
    await assert.rejects(tile.near(0),/模拟地图读取失败/);
    paint();
    assert.deepEqual(calls.pop(),[plan,800,320,160,160,32,45,240,240],'缺块应使用底图的对应区域');
    probe.mode='ok';
    for(elapsed=0;elapsed<5000;elapsed+=40)tile.near(0);
    assert.equal(probe.count,1,'五秒退避期不应反复请求失败地块');
    await tile.near(0);
    const hd=tile.tiles[0];
    assert.ok(hd?.naturalWidth);assert.equal(probe.count,2);
    hd.complete=false;paint();
    assert.equal(calls.pop()[0],plan,'尚未完成加载的高清块应继续显示底图');
    hd.complete=true;paint();
    assert.deepEqual(calls.pop(),[hd,32,45,240,240],'恢复后应原位切回高清块');
    tile.near(0);assert.equal(probe.count,2,'已恢复的地块应复用缓存');
  }finally{Date.now=clock}
  console.log('弱网地块使用对应底图、五秒后重试、恢复高清并复用缓存通过');
  loadGame();SND_ON=false;LW=CSSW=844;LH=CSSH=390;
  sceneFiveMap=buildCity=paintLook=()=>{};
  const ch=outfit('T3','hunter',0);
  ch.sex='male';ch.qd.q11=1;
  assert.ok(addChar(ch));
  const saved=()=>khCheckImport(JSON.parse(khReadDisk())).chars[0];
  const wk=weekKey(Date.now());
  // 离开地图后，战斗、输入和绘图原方法都必须恢复，避免跨图污染。
  const hooks=()=>[twBind,twRoom,twFind,twGenerate,twTick,twGuide,twContext,twGround,twScene,twMini,twMapTap,
    engage,dealDmg,ksTarget,ksKill,khFiveInput,onUp,setAuto,khRideSpeed,khMountAvailable,ksHud,drawPillar,
    khBestiary.unit,khBeastMotion.unit];
  const original=hooks();
  function launch(id,lv,mode='fail'){
    if(Capital.active())Capital.service('dungeon');
    CH.keystone={dg:id,lv,wk};
    probe.mode=mode;probe.count=0;
    assert.ok(ksStart());
    assert.equal(saved().keystone.lv,Math.max(lv-1,KS_MIN));
    assert.ok(khAtlas(G).loading&&!G.ks.go&&probe.count>0,'未请求地图首屏 '+id);
    return G;
  }
  function refunded(g,key){
    assert.ok(Capital.active()&&!khAtlas(g),'资源不可用应回城并释放地图');
    assert.deepEqual(hooks(),original,'离场后仍在调用秘境方法');
    assert.deepEqual(CH.keystone,key);assert.deepEqual(saved().keystone,key);
    assert.ok(!ksRunBook().run);
    assert.equal(ksRunBook().n,1,'素材失败不得消耗本周断线补偿');
    assert.ok(!CH.ksBest&&!CH.ksScore&&!CH.bag.length&&!g.ks.out);
  }
  ksRunNote(wk,1);
  for(const id of KS_DG){
    const g=launch(id,6);
    await flush();refunded(g,{dg:id,lv:6,wk});
  }
  const floor=launch('ruins',KS_MIN);
  await flush();refunded(floor,{dg:'ruins',lv:KS_MIN,wk});
  const key={dg:'ruins',lv:14,wk};
  Capital.service('dungeon');CH.keystone={...key};assert.ok(saveGame());
  ksLaunch('liubo',6,{aff:ksAffixes(6),own:false,host:'同伴'});
  const guest=G;assert.ok(khAtlas(guest).loading);
  await flush();refunded(guest,key);
  let late;
  probe.pending=new Promise((resolve,reject)=>{late=reject});
  const timed=launch('xiong',9,'pending');
  probe.timeout();await flush();refunded(timed,{dg:'xiong',lv:9,wk});
  // 在另一张图开始后才返回的旧图加载失败，不能带走当前队伍或补回错误的镇石。
  const stale=launch('tiangui',8,'pending');
  enterCity();assert.ok(!khAtlas(stale));
  const active=launch('xuangong',5,'ok');
  late(Error('迟到的旧地图请求'));
  await flush();
  assert.equal(G,active);assert.ok(!khAtlas(active).loading);
  assert.deepEqual(saved().keystone,{dg:'xuangong',lv:4,wk});
  assert.equal(ksRunBook().run.dg,'xuangong');
  enterCity();assert.deepEqual(hooks(),original);assert.equal(saved().keystone.lv,4,'主动退出应保留预扣');
  // 连中断记录都不可写时不能直接清理预扣。恢复写盘后，重复点重试仅退回一层。
  const set=localStorage.setItem;
  const waiting=launch('tiangui',7);
  let retry;
  const open=popup;
  popup=(title,body,buttons)=>{retry=buttons.find(b=>b.t==='重试保存')?.fn};
  localStorage.setItem=(key,value)=>{
    if(key===SAVE_KEY||key===KS_RUN)throw Error('模拟主档和中断记录同时不可写');
    return set(key,value)
  };
  try{await flush()}finally{localStorage.setItem=set;popup=open}
  assert.equal(typeof retry,'function','无法持久化退款时必须保留重试入口');
  assert.equal(saved().keystone.lv,6);assert.ok(ksRunBook().run&&!waiting.ks.go);
  retry();retry();await flush();refunded(waiting,{dg:'tiangui',lv:7,wk});

  // 首屏失败的同时主存档不可写，用户关页后仍应能恢复。即使断线名额已耗尽也应退层。
  ksRunNote(wk,KS_BACK_MAX);
  const broken=launch('liubo',8);
  let blocked=0;
  localStorage.setItem=(key,value)=>{
    if(key===SAVE_KEY){blocked++;throw Error('模拟无法保存首屏退款')}
    return set(key,value)
  };
  try{await flush()}finally{localStorage.setItem=set}
  assert.ok(blocked>0&&!broken.ks.go,'战斗开始前应尝试恢复预扣');
  assert.equal(saved().keystone.lv,7,'主存档仍然只有预扣状态');
  G=null;resetPlay();loadGame();
  const recovered=pickChar(0);
  ksRunBack(recovered);ksRunBack(recovered);
  assert.equal(recovered.keystone.lv,8,'首屏失败又无法写盘，重新登录仍须退回本局镇石');
  assert.deepEqual(saved().keystone,{dg:'liubo',lv:8,wk});
  assert.equal(ksRunBook().n,KS_BACK_MAX);assert.ok(!ksRunBook().run);
  assert.ok(!recovered.ksBest&&!recovered.ksScore&&!recovered.bag.length&&!broken.ks.out);
  console.log('正式五图首屏失败、退款写盘失败恢复、超时、迟到回调、自己与他人镇石、最低层、断线次数和公共方法还原通过');
}
run(process.argv[2]||'index.html',exercise,environment).catch(e=>{
  console.error(e.stack.split('\n').slice(0,12).map(line=>line.slice(0,220)).join('\n'));process.exitCode=1
});
