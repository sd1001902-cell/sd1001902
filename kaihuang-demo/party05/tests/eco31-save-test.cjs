'use strict';
// 只用内存档和本机 WebCrypto，不访问任何中转站。可选模块的契约替身仅存在于独立用例中。
const sandbox=require('./world-sandbox.cjs');
const codecs={crypto:require('node:crypto').webcrypto,TextEncoder,TextDecoder,btoa,atob};
const streams={Blob,CompressionStream,DecompressionStream};
async function check({codecs,streams}){
  Object.assign(globalThis,codecs);
  boot();SND_ON=false;SAVE.set.snd=0;
  const openings={mine:[2,5,11,32],herb:[3,6,14,40],skin:[2,6,9,28],wood:[2,6,10,32],fish:[3,7,16,40]};
  for(const [id,r] of Object.entries(khEco.catalog)){
    assert.equal(r.marketPrice,openings[r.skill][r.tier-1],id+' 开市参考价');
    assert.equal(r.price,[2,5,11,23][r.tier-1],id+' 原成本');
  }
  assert.equal(Object.keys(khEco.catalog).length,20);
  assert.equal(khEco.get('repair'),khGearRepair);assert.equal(khEco.get('gearTrade'),khGearTrade);
  if(typeof khAid!=='undefined')assert.equal(khEco.get('aid'),khAid);
  const a=newChar('seal','human','hunter','竹南'),b=newChar('star','zhong','mage','鹤北');
  assert(addChar(a));assert(addChar(b));assert.notEqual(a.id,b.id);
  assert(!addChar({...b}),'重复角色编号');
  const clone=v=>JSON.parse(JSON.stringify(v)),disk=()=>localStorage.getItem(SAVE_KEY);
  const legacy=JSON.parse(disk());
  assert(!('khMarket' in legacy));assert(khCheckImport(legacy,true));
  assert(!khEco.tx(a,()=>true),'切角后不可提交旧回调');
  // 留在原界面的过时事务不能写入别的存档或新选中的角色。
  assert(!khEco.tx(b,()=>{pickChar(0);return true}));assert.strictEqual(CH,a);pickChar(1);
  const home=SAVE;
  try{assert(!khEco.tx(b,()=>{SAVE={...home};return true}))}finally{SAVE=home}
  const rec=khEco.read(a);assert(khEco.change(rec,'mine2',3,a));assert.equal(rec.mats.mine2,3);
  assert(!a.khEco&&!b.khEco,'草稿不得写回本人或当前角色');
  const before=khSerialize(SAVE),prev=disk(),guard=localStorage.getItem(KH_GUARD_KEY);
  const fail=async work=>{
    const write=localStorage.setItem;
    localStorage.setItem=(k,v)=>{if(k===SAVE_KEY)throw Error('模拟无空间');return write(k,v)};
    try{await work()}finally{localStorage.setItem=write}
  };
  await fail(async()=>{
    assert(!khEco.tx(b,(d,w)=>{w.gold+=12;w.pot=1;return khEco.change(d,'mine1',1,b)}));
    assert(!addChar(newChar('star','zhong','mage','雪野')));
    assert(!delChar(0));assert.equal(CH,b);assert.equal(SAVE.cur,1);
    assert.equal(khSerialize(SAVE),before);assert.equal(disk(),prev);
    assert.equal(localStorage.getItem(KH_GUARD_KEY),guard);
  });
  assert(saveGame());
  assert(khEco.tx(b,(d,w)=>{w.gold+=12;return khEco.change(d,'mine1',2,b)}));
  assert(!a.khEco);assert.equal(b.khEco.mats.mine1,2);
  const craft=khEco.get('craft'),plans=khEco.get('plans');
  const recipe=Object.keys(craft.recipes).find(id=>!craft.recipes[id].legacy);
  const plan=Object.keys(plans.catalog).find(id=>!plans.catalog[id].legacy);
  const gift=clone(b.khEco);
  assert(craft.changeStock(gift,recipe,2));assert(plans.change(gift,plan,1,b));
  gift.aidBound={mine1:1,[recipe]:2,[plan]:1};
  assert(khEco.valid(gift),'原料、制品和图纸共用一份受限数量');
  for(const aidBound of [null,[],{},{mine1:3},{mine1:0},{mine1:1.1},{mine1:'1'},{mine1:-1},
    {[recipe]:3},{[plan]:2},{unknown:1},{constructor:1}]){
    assert(!khEco.valid({...gift,aidBound}),'受限数量必须在现有库存内')
  }
  assert(khEco.tx(b,d=>{d.aidBound={mine1:2};return true}));
  const protectedStock=disk();
  assert(!khEco.tx(b,d=>khEco.change(d,'mine1',-1,b)));
  assert.equal(disk(),protectedStock);
  const use=(d)=>{const aid=khEco.get('aid');
    if(aid?.consume){if(!aid.consume(b,'mine1',1,d))return false}else d.aidBound.mine1--;
    return khEco.change(d,'mine1',-1,b)};
  await fail(async()=>assert(!khEco.tx(b,use)));
  assert.equal(disk(),protectedStock);assert.equal(b.khEco.aidBound.mine1,2);
  assert(khEco.tx(b,use));assert.equal(b.khEco.aidBound.mine1,1);
  assert(khEco.tx(b,d=>khEco.change(d,'mine1',1,b)));
  for(const n of [-1,20,1.1,'1',null,0,19]){
    const s=JSON.parse(disk());s.chars[0].khKillCarry=n;
    if(n===0||n===19)assert(khCheckImport(s));else assert.throws(()=>khCheckImport(s),/击杀金币/);
  }
  const badStock=JSON.parse(disk());badStock.chars[1].khEco.aidBound.mine1=3;
  assert.throws(()=>khInstallSave(badStock));assert.equal(b.khEco.mats.mine1,2);
  // 旧版尚未迁移的卖单、担保和单件装备，未进入共享账本也要挡住删角。
  for(const o of [{seller:'',hold:0},{seller:'旧卖家',hold:1}]){
    a.khEco={...khEco.read(a),market:{orders:[o]}};assert(!delChar(0));delete a.khEco;
  }
  a.khGearMarket={orders:[{}]};assert(!delChar(0));delete a.khGearMarket;
  const realPack=await khUnpackSave(await khPackSave(SAVE));
  assert.equal(realPack.chars[1].khEco.aidBound.mine1,1);
  // 社交作息不进入云进度比较。仅换磨损归属或未满 120 秒的进度也必须被检测到。
  const w0=kcProgressText(realPack),p={i:3,n:'小竹'},cloud={...realPack,soc:{P:[p]}};
  assert.equal(kcProgressText(cloud),w0);
  p.khWear={weapon:{id:b.eq.weapon,dur:100,wearMs:0}};
  assert.equal(kcProgressText(cloud),w0);
  p.khWear.weapon.wearMs=1;
  const w1=kcProgressText(cloud);assert.notEqual(w1,w0);
  p.n='小桥';assert.equal(kcProgressText(cloud),w1);
  p.i++;assert.notEqual(kcProgressText(cloud),w1);
  p.i--;p.khWear.weapon={id:b.eq.weapon,dur:99,wearMs:0};
  assert.notEqual(kcProgressText(cloud),w1);assert.notEqual(kcProgressText(cloud),w0);
  console.log('PASS 20 原料双价、角色归属、原料制品图纸限售、建删角与扣货写失败、击杀余数、居民磨损云进度');

  // 联合版直接生成真实账本、寄售和担保。所有校验保持正式实现，只旁听 prepare 调用次数。
  const m=khEco.get('market');
  if(m.validWorld){
    assert(m.prepare&&m.canDelete&&m.trade&&m.snapshot);
    const prepare=m.prepare;
    let time=Date.now(),job,started=0;
    khEco.now=()=>time;
    m.prepare=()=>{started++;return job=prepare()};
    const run=action=>{const r=m.trade(CH,action);assert(r.ok,r.error);assert(m.validWorld(SAVE))};
    const sample=(s=SAVE)=>s.khMarket.orders.find(o=>o.owner===b.id);
    const income=()=>SAVE.chars[1].gold;
    a.gold=1000;a.khKillCarry=19;assert(saveGame());
    khPrepareEconomy(10);assert.equal(started,0);
    socWorld();SCREEN='transfer';khFrame(20);SCREEN='home';khFrame(30);
    assert.equal(started,0);
    SCREEN='city';khFrame(100);assert.equal(started,1);
    pickChar(0);assert.equal(await job,false);assert(!SAVE.khMarket);
    pickChar(1);khFrame(60100);assert(await job);assert.equal(started,2);
    assert(m.validWorld(SAVE));assert.equal(SAVE.khMarket.people.length,SAVE.soc.P.length);
    khFrame(120099);assert.equal(started,2);khFrame(120100);assert.equal(started,3);assert(await job);
    if(khEco.get('repair')?.validWorld)SAVE.soc.P[0].khWear={weapon:{id:b.eq.weapon,dur:83,wearMs:119999}};
    if(khEco.get('aid')?.validWorld)SAVE.khAid={v:1,seq:1,rows:[{k:'item',i:0,j:null,ch:b.id,t:time,id:'heal1',n:1}]};
    const sell=qty=>({kind:'sell',mat:'mine1',start:600,buy:1000,qty,seq:m.snapshot(CH).seq});
    if(khEco.get('aid'))assert(!m.trade(CH,sell(2)).ok,'不可转售受限份额');
    const paid=income();run(sell(1));assert(!khCanDeleteChar(b));
    assert.equal(b.khEco.mats.mine1,1);assert.equal(b.khEco.aidBound.mine1,1);
    pickChar(0);khFrame(120110);assert.equal(started,4);assert(await job);
    run();const bid={kind:'bid',id:sample().id,limit:700};
    const beforeBid=disk();
    await fail(async()=>assert(!m.trade(CH,bid).ok));
    assert.equal(disk(),beforeBid);assert.equal(a.gold,1000);assert.equal(sample().leader,null);
    run(bid);assert.equal(a.gold,300);assert.equal(sample().leader,a.id);assert.equal(sample().top,700);
    assert(!delChar(0)&&!delChar(1));assert(!m.canDelete(a)&&!m.canDelete(b));
    const stored=JSON.parse(disk());assert(khCheckImport(stored,true));
    const wrong=clone(stored);sample(wrong).owner='missing';
    assert.throws(()=>khInstallSave(wrong));
    if(stored.soc.P[0].khWear){
      const broken=clone(stored);broken.soc.P[0].khWear.weapon.wearMs=120000;
      assert.throws(()=>khCheckImport(broken),/维修/);
    }
    if(stored.khAid){
      const broken=clone(stored);broken.khAid.rows[0].id='gold';assert.throws(()=>khCheckImport(broken));
    }
    const gear=clone(stored),piece=khGearTrade.create(b,b.eq.weapon,{gearSource:'wild'});
    assert(piece&&khGearTrade.valid(piece));
    gear.khMarket.people[0].pieces=[piece];gear.khMarket.people[1].pieces=[clone(piece)];
    assert(!m.validGearSave(gear));assert.throws(()=>khCheckImport(gear),/装备交易归属/);
    // 无流压缩时也能用本地文件。换机中转有独立的容量上限，超过上限必须在发送前拒绝。
    const raw=await khPackSave(stored),key=await khKeys(khNewCode());
    assert(raw.startsWith('KH05.1.J.'));
    assert.deepEqual((await khUnpackSave(raw)).khMarket,stored.khMarket);
    const plainBox=await khSealSave(raw,key);
    if(plainBox.length<=1500000){
      assert.deepEqual((await khUnpackSave(await khOpenBox(plainBox,key))).khMarket,stored.khMarket);
    }else{
      await assert.rejects(khPost('put',key,plainBox),/存档太大/);
      await assert.rejects(khOpenBox(plainBox,key),/解密失败/);
    }
    // 现代浏览器实际走压缩换机。对同一份完整账本继续执行全套写失败和恢复断言。
    Object.assign(globalThis,streams);
    const pack=await khPackSave(stored),box=await khSealSave(pack,key);
    assert(pack.startsWith('KH05.1.G.'));assert(box.length<=1500000);
    console.log('换机包字符数 · 未压缩',plainBox.length,'压缩',box.length);
    const moved=await khUnpackSave(await khOpenBox(box,key));
    assert.deepEqual(moved.khMarket,stored.khMarket);assert.deepEqual(moved.khAid,stored.khAid);
    assert.deepEqual(moved.soc.P[0].khWear,stored.soc.P[0].khWear);
    assert.equal(moved.chars[0].khKillCarry,19);
    const home=SAVE,prior=disk();
    await fail(async()=>{assert.throws(()=>khInstallSave(moved));assert.strictEqual(SAVE,home);assert.equal(CH,a);assert.equal(disk(),prior)});
    assert(await khInstallSave(moved));assert.equal(started,4);assert(!CH);
    pickChar(1);khFrame(120120);assert.equal(started,5);assert(await job);
    assert(!delChar(0)&&!delChar(1));time+=31*60000;
    run();assert(!sample());assert.equal(SAVE.chars[0].khEco.mats.mine1,1);
    assert.equal(SAVE.chars[0].gold,400);assert.equal(income(),paid+540);
    assert.equal(CH.khEco.aidBound.mine1,1);assert(khCanDeleteChar(SAVE.chars[0])&&khCanDeleteChar(CH));
    const settled=JSON.stringify(SAVE.khMarket);
    time-=86400000;loadGame();assert.equal(started,5);khFrame(120130);assert(await job);
    assert.equal(started,6);assert.equal(JSON.stringify(SAVE.khMarket),settled);assert.equal(income(),paid+540);
    const clean=JSON.parse(disk()),corrupt=clone(clean);corrupt.khMarket.people[0].held++;
    const damaged=JSON.stringify(corrupt);localStorage.setItem(SAVE_KEY,damaged);loadGame();
    assert(!CH&&!saveGame()&&!delChar(0));assert.equal(disk(),damaged);
    assert(await khInstallSave(clean));assert(saveGame());assert(khCheckImport(JSON.parse(disk())));
    m.prepare=prepare;
    console.log('PASS 联合版真实账本、跨角竞拍与删角拦截、重复实物拒绝、加密换机、离线收货、回拨与坏账恢复');
    return
  }
  // 仅替身负责尚未合入的跨组字段和调用计数，仍走正式打包、换机、校验和落盘入口。
  const get=khEco.get,market=get('market'),calls=[],worlds=[],chars=[],blocked=new Set([a.id]);
  const testMarket={
    ...market,
    canDelete(ch){calls.push(['delete',ch.id]);return !blocked.has(ch.id)},
    prepare(){calls.push(['prepare',SAVE,CH]);return false},
    validWorld(save){worlds.push(['market',save]);return !save.khMarket||save.chars.some(ch=>ch.id===save.khMarket.owner)}
  };
  const adapters=Object.fromEntries(['gearTrade','repair','aid'].map(k=>[k,{
    ...get(k),
    validWorld(s){
      worlds.push([k,s]);
      if(k==='repair'&&s.soc?.P?.some(p=>p.khWear?.weapon?.dur>100))return false;
      return s.invalidWorld!==k
    },
    validChar(ch){chars.push([k,ch]);return ch.invalidChar!==k&&(k!=='gearTrade'||get(k).validChar(ch))}
  }]));
  khEco.get=k=>k==='market'?testMarket:adapters[k]||get(k);
  assert(!delChar(0));assert.equal(calls[0][1],a.id);assert.equal(SAVE.chars[0],a);
  assert(!khCanDeleteChar(a));assert(khCanDeleteChar(b));
  const pop=popup;
  let why='';
  try{
    SEL=0;popup=(title,desc)=>{why=desc};khAskDelete();
    assert.match(why,/冻结款/);assert.match(why,/plHero/);assert(why.includes(a.name)&&!why.includes(b.name));
  }
  finally{popup=pop}
  assert.equal(typeof khRepair,'function','保留原来的旧档迁移');
  const valid=JSON.parse(disk());
  valid.chars[0].khKillCarry=19;
  valid.khMarket={owner:a.id,seq:8,held:37,history:[{who:b.id,kind:'test'}]};
  valid.khAid={test:1};
  const raw=JSON.stringify(valid);
  assert.strictEqual(khCheckImport(valid),valid);assert.equal(JSON.stringify(valid),raw);
  for(const k of ['market',...Object.keys(adapters)])assert(worlds.some(([key,s])=>key===k&&s===valid));
  for(const k of Object.keys(adapters)){
    for(const x of valid.chars)assert(chars.some(([key,c])=>key===k&&x===c));
    const bad=clone(valid);bad.chars[0].invalidChar=k;assert.throws(()=>khCheckImport(bad));
    assert.throws(()=>khCheckImport({...valid,invalidWorld:k}))
  }
  const bad=clone(valid);bad.khMarket.owner='missing';assert.throws(()=>khInstallSave(bad));
  const box=await khPackSave(valid),key=await khKeys(khNewCode());
  const moved=await khUnpackSave(await khOpenBox(await khSealSave(box,key),key));
  assert.deepEqual(moved.khMarket,valid.khMarket);assert.deepEqual(moved.khAid,valid.khAid);
  assert.equal(moved.chars[0].khKillCarry,19);
  assert.equal(moved.chars[1].khEco.mats.mine1,2);
  assert.equal(moved.chars[1].khEco.aidBound.mine1,1);
  const original=SAVE,was=disk();
  await fail(async()=>{assert.throws(()=>khInstallSave(moved));assert.strictEqual(SAVE,original);assert.equal(CH,b);assert.equal(disk(),was)});
  assert(await khInstallSave(moved));assert(!CH);assert.equal(SAVE.khMarket.held,37);
  const runs=()=>calls.filter(r=>r[0]==='prepare').length;
  assert.equal(runs(),0,'校验、写盘与换机不可启动市场');
  const a2=pickChar(0);assert.equal(a2.id,a.id);
  khPrepareEconomy(0);assert.equal(runs(),0);
  socWorld();assert(SAVE.soc.P.length);const w=SAVE.khMarket;
  SAVE.soc.P[0].khWear={weapon:{id:b.eq.weapon,dur:83,wearMs:119999}};
  const checkWear=JSON.parse(khSerialize(SAVE));
  checkWear.soc.P[0].khWear.weapon.dur=101;
  assert.throws(()=>khCheckImport(checkWear,true),/维修/);
  const wearPack=await khUnpackSave(await khPackSave(SAVE));
  assert.deepEqual(wearPack.soc.P[0].khWear,SAVE.soc.P[0].khWear);
  khWorking=true;khPrepareEconomy(10);khWorking=false;
  KC.applying=true;khPrepareEconomy(20);KC.applying=false;
  SCREEN='transfer';khFrame(30);SCREEN='home';khFrame(40);
  assert.equal(runs(),0);
  SCREEN='city';khFrame(100);assert.equal(runs(),1);
  const clock=Date.now,back=clock()-86400000;
  try{
    Date.now=()=>back;assert(khEco.clockHint(back+86400000));
    for(let t=101;t<60100;t+=17)khPrepareEconomy(t);
    khPrepareEconomy(60099);assert.equal(runs(),1);
    khFrame(60100);assert.equal(runs(),2);
    khPrepareEconomy(60101);assert.equal(runs(),2);
    assert.equal(SAVE.khMarket.seq,8);assert.equal(SAVE.khMarket.held,37);
  }finally{Date.now=clock}
  pickChar(1);khFrame(60110);assert.equal(runs(),3);
  assert.equal(calls.at(-1)[2].id,b.id);assert.equal(calls.at(-1)[1],SAVE);
  assert.equal(SAVE.khMarket,w);assert(saveGame());
  const oldWorld=SAVE;loadGame();assert.notEqual(SAVE,oldWorld);assert.equal(CH.id,b.id);
  assert.deepEqual(SAVE.khMarket,w);assert.equal(runs(),3);
  khFrame(60120);assert.equal(calls.at(-1)[1],SAVE);assert.equal(runs(),4);
  assert(!delChar(0));assert(delChar(1));assert.equal(SAVE.chars[0].id,a.id);
  assert.equal(SAVE.khMarket.held,37);assert(khCheckImport(JSON.parse(disk()),true));
  const clean=JSON.parse(disk()),corrupt=clone(clean);corrupt.khMarket.owner='missing';
  const broken=JSON.stringify(corrupt);
  localStorage.setItem(SAVE_KEY,broken);loadGame();
  assert(!CH);assert(!saveGame());assert(!delChar(0));assert.equal(disk(),broken);
  assert(!addChar(newChar('seal','human','mage','测试')));
  assert(await khInstallSave(clean));assert(saveGame());assert.equal(JSON.parse(disk()).khMarket.owner,a.id);
  assert.equal(runs(),4);
  khEco.get=get;
  console.log('PASS 模块契约、删角提示与兜底、整档校验、文件与加密换机、坏账隔离与恢复、首次及 60 秒、切角重载、时钟回拨');
}
// 两个正式云存档实例共享内存服务。本地原档失效不能顶掉已传好的进度。
async function cloudRecovery(){
  const assert=require('node:assert/strict'),{fixture,page,key}=require('./cloud-test.cjs');
  const {a,b,server,code}=await fixture(),store=a.store;
  const old=JSON.parse(store.getItem(key)),bad=JSON.parse(store.getItem(key));
  bad.chars[0].khKillCarry=20;
  const raw=JSON.stringify(bad),n=server.rows.length;
  store.setItem(key,raw);
  const isolated=page(server,store,true);
  await isolated.calm();
  assert(isolated.KC.block&&isolated.KC.active);assert(!isolated.KC.busy&&!isolated.KC.timer);
  assert.equal(store.getItem(key),raw);
  isolated.fire('pagehide');await isolated.sync();await isolated.calm();
  assert.equal(server.rows.length,n);assert.equal(store.getItem(key),raw);
  await isolated.preview(code);
  assert(isolated.node('#kcLocal').hidden);
  await assert.rejects(isolated.kcChoose(true),/本机交易/);
  assert.equal(server.rows.length,n);assert.equal(store.getItem(key),raw);
  await isolated.kcChoose(false);assert.equal(isolated.reloads(),1);
  assert.deepEqual(JSON.parse(store.getItem(key)).chars,old.chars);
  const clean=page(server,store,true);await clean.calm();
  assert(!clean.KC.block);assert(clean.change(873));await clean.sync();await b.sync();
  assert.equal(b.reopen().gold,873);
  console.log('PASS 模拟双端云档、坏档启动与切后台停传、禁止选用本机、取回正常云档、恢复后再次同步');
}
process.exitCode=1;
sandbox(check,{codecs,streams}).then(cloudRecovery).then(()=>{process.exitCode=0}).catch(e=>console.error(e.stack?.slice(0,1000)));
