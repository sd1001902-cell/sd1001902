'use strict';
// node tests/eco31-continuity-test.cjs index.html。所有存储和时间均限于临时游戏实例。
const sandbox=require('./world-sandbox.cjs');
const codecs={crypto:require('node:crypto').webcrypto,TextEncoder,TextDecoder,btoa,atob};
async function check({codecs,archives=false}){
  Object.assign(globalThis,codecs);
  let t=Date.UTC(2027,0,1,13);Date.now=()=>t;Math.random=MRND=mkRng(50136);
  const memory=new Map();
  globalThis.localStorage={get length(){return memory.size},key(i){return [...memory.keys()][i]},getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,String(v)),removeItem:k=>memory.delete(k)};
  boot();SND_ON=false;SAVE.set.snd=0;
  const m=khEco.get('market'),p=khEco.get('plans'),clone=x=>JSON.parse(JSON.stringify(x));
  const add=(name,gold)=>{const ch=newChar('seal','human','mage',name);ch.gold=gold;ch.sex='female';assert(addChar(ch));return ch};
  const trade=(a)=>{const r=m.trade(CH,a);assert(r.ok,r.error)};
  const assertDisk=()=>{
    assert.equal(khReadDisk(),localStorage.getItem(KH_GUARD_KEY));
    assert(khCheckImport(disk(),true));
    if(m.validWorld)assert(m.validWorld(SAVE));
  };
  const fail=async work=>{
    const old=localStorage.setItem,raw=khReadDisk(),guard=localStorage.getItem(KH_GUARD_KEY);
    let n=0;
    localStorage.setItem=(k,v)=>{if(k===SAVE_KEY){n++;throw Error('模拟空间不足')}old(k,v)};
    try{await work()}finally{localStorage.setItem=old}
    assert(n>0);assert.equal(khReadDisk(),raw);assert.equal(localStorage.getItem(KH_GUARD_KEY),guard);
  };
  const disk=()=>JSON.parse(khReadDisk());
  // 只接管测试时钟中的长按计时，仍走正式的 UI、归档和落盘函数。
  const erase=async index=>{
    CH=null;SEL=index;SCREEN='title';let confirm;
    const timer=setTimeout;const parent=$('#pbtns');
    Object.defineProperty(parent,'lastElementChild',{configurable:true,get(){return parent.lastChild}});
    try{
      setTimeout=(f,ms)=>{if(ms===1500){confirm=f;return 1}return timer(f,ms)};
      khAskDelete();
      parent.lastChild.onpointerdown({button:0,isPrimary:true,preventDefault(){}});
      assert(confirm);await confirm();
    }finally{setTimeout=timer}
  };
  const restore=async()=>{
    CH=null;SCREEN='title';await khRestoreButton();
    const btn=$('#khRecoverChar');if(btn.hidden)return 'hidden';
    const pop=popup;let go;
    try{popup=(title,desc,btns)=>{go=btns[0].fn};btn.onclick();if(!go)return 'no callback';
      const n=SAVE.chars.length;await go();return SAVE.chars.length===n+1?'restored':'blocked';
    }finally{popup=pop}
  };
  if(archives){
    add('青禾',111);const other=disk();assert(delChar(0));
    const a=add('流苏',10000);
    socWorld();if(m.prepare)assert(await m.prepare());trade();
    const b=add('画楼',700),legacy=clone(b);
    assert(delChar(1));
    const id=Object.values(ITEM).find(i=>i.id&&i.slot).id;
    const unowned={path:'elsewhere.bag',id},unknown={id:'unknown_old_item'};
    SAVE.khLost=[unowned,{path:b.id+'.bag',id}];assert(saveGame());
    legacy.khStash=[unknown];
    await khArchivePut('deleted:'+b.id,legacy);
    const old=clone(SAVE.khLost);
    await fail(async()=>assert.equal(await restore(),'blocked'));
    assert.deepEqual(SAVE.khLost,old);
    assert.equal(await restore(),'restored');assertDisk();
    const checkItems=()=>{
      assert.deepEqual(SAVE.chars[1].khStash.map(r=>r.id),[id]);
      assert.deepEqual(SAVE.khLost,[unowned,{path:b.id+'.khStash',id:unknown.id,data:unknown}]);
    };
    checkItems();loadGame();checkItems();assert(saveGame());loadGame();checkItems();
    await erase(1);await erase(0);assert.equal(SAVE.chars.length,0);
    const list=async()=>{await khArchiveMenu();return $('#khArchivesList').children.filter(btn=>btn.textContent.includes('末位角色删除前'))};
    assert.equal((await list()).length,0);
    await fail(async()=>assert.equal(await restore(),'blocked'));
    assert.equal($('#khRescueFile').hidden,true);
    assert(await khInstallSave(other));assert.equal(await restore(),'hidden');
    assert.equal(SAVE.chars[0].gold,111);
    // 本机找回记录损坏时必须仍能预览完整备份，禁止将角色合入坏档。
    const saved=khReadDisk(),damaged=JSON.stringify({...disk(),khDeleted:{}});
    for(const k of [SAVE_KEY,KH_GUARD_KEY])localStorage.setItem(k,damaged);
    loadGame();assert(khBadEconomy.has(SAVE));assert.equal(await restore(),'hidden');
    assert.equal((await list()).length,1);assert.equal(khReadDisk(),damaged);
    for(const k of [SAVE_KEY,KH_GUARD_KEY])localStorage.setItem(k,saved);
    loadGame();assert(!khBadEconomy.has(SAVE));
    const buttons=await list();assert.equal(buttons.length,1);
    SCREEN='transfer';await buttons[0].onclick();
    assert(khDraft);assert.match($('#khWarnings').textContent,/角色不会合并/);
    assert.equal(SAVE.chars[0].gold,111);
    assert(await khInstallSave(khDraft.save));khDraft=null;
    assert.equal(SAVE.chars.length,1);assert.equal(SAVE.chars[0].id,a.id);
    assert.equal((await khArchiveRead(KH_PRIOR)).chars[0].gold,111);
    assert.equal(await restore(),'restored');checkItems();assertDisk();
    assert.deepEqual(SAVE.chars.map(c=>c.gold),[10000,700]);
    await erase(1);await erase(0);assert.equal(await restore(),'restored');
    assert.equal(SAVE.chars[0].id,a.id);
    t+=7*86400000;assert.equal(await restore(),'hidden');assert.equal((await khArchiveList('deleted:')).length,0);
    console.log('通过 · 遗失装备找回与重读不重发，末角换档仅整档预览与替换，前档可撤回，同档单角找回，七天过期');
    return
  }
  const a=add('流苏',10000);
  socWorld();
  if(m.prepare)assert(await m.prepare());
  trade();assertDisk();
  const root=await khUnpackSave(await khPackSave(SAVE));
  const b=add('画楼',0);
  pickChar(0);
  if(m.transfer)assert(m.transfer(a,b.id,{gold:700}).ok);
  else{a.gold-=700;b.gold+=700;assert(saveGame())}
  const sum=()=>SAVE.chars.reduce((n,c)=>n+c.gold,0);
  assert.equal(sum(),10000);
  await fail(()=>erase(1));
  assert.equal(SAVE.chars.length,2);assert(!SAVE.khDeleted);
  assert.equal((await khArchiveList('deleted:')).length,0);
  await erase(1);assert.equal(SAVE.chars.length,1);assertDisk();
  const after=await khUnpackSave(await khPackSave(SAVE));
  const bad=clone(after);bad.khDeleted.push(clone(bad.khDeleted[0]));
  assert.throws(()=>khInstallSave(bad),/找回/);
  assert(await khInstallSave(root));assert.equal(await restore(),'hidden');
  assert.equal(sum(),10000);assert.equal(SAVE.chars.length,1);assertDisk();
  assert(await khInstallSave(after));assert.equal(sum(),9300);
  await fail(async()=>assert.equal(await restore(),'blocked'));
  assert.equal(sum(),9300);assert.deepEqual(SAVE.khDeleted,after.khDeleted);
  assert.equal(await restore(),'restored');assert.equal(sum(),10000);
  assert.equal(SAVE.chars[1].id,b.id);assert.equal(SAVE.chars[1].gold,700);
  assert(!SAVE.khDeleted);assert.equal(await restore(),'hidden');assertDisk();

  // 同一个角色第二次删除后，第一次删除时的备份也不能认领新归档。
  pickChar(1);trade();
  const stale=clone(CH.khEco.market);
  await erase(1);
  const second=disk();
  assert.notEqual(second.khDeleted[0].k,after.khDeleted[0].k);
  assert(await khInstallSave(after));assert.equal(await restore(),'hidden');
  assert(await khInstallSave(second));
  t+=1000;pickChar(0);trade();
  if(m.validWorld){
    assert(khEco.tx(CH,d=>khEco.change(d,'wood1',2,CH)));
    trade({kind:'sell',mat:'wood1',qty:1,start:330,buy:360,seq:m.snapshot(CH).seq});
  }
  const other=clone(SAVE.chars[0].khEco.market);
  assert.equal(await restore(),'restored');assert.equal(sum(),10000);assertDisk();
  const returned=SAVE.chars[1].khEco.market;
  assert.equal(returned.seq,stale.seq);assert.deepEqual(returned.log,stale.log);
  assert.deepEqual(clone(SAVE.chars[0].khEco.market),other);
  if(m.validWorld){
    assert.equal(returned.at,SAVE.khMarket.at);
    const own=other.orders.find(o=>!o.seller);
    assert(returned.orders.some(o=>o.shared===own.shared&&o.seller===a.name));
    pickChar(0);trade({kind:'cancel',id:own.id});
  }
  // 兼容老版本的纯角色备份，保留七天自动失效行为。
  const legacy=clone(SAVE.chars[1]);assert(delChar(1));
  await khArchivePut('deleted:'+legacy.id,legacy);
  assert.equal(await restore(),'restored');assert.equal(sum(),10000);assertDisk();
  console.log('通过 · 删角与找回写失败、早档与同角色两次删除隔离、正确档及无标记旧归档、另一角色刷新后找回');
  if(!m.validWorld){
    console.log('独立版未装共享市场，跨角竞拍与离线交付须在联合入口复跑。');
    return
  }
  const third=add('山雪',10000),sheet='plan-hook3';
  const reenter=async index=>{
    const old=SAVE;loadGame();assert.notEqual(SAVE,old);assert(!khBadEconomy.has(SAVE));
    pickChar(index);assert(await m.prepare());assertDisk();
  };
  const bid=(id,limit)=>trade({kind:'bid',id,limit});
  const slots=()=>SAVE.chars;
  const due=()=>SAVE.khMarket.orders.find(o=>o.owner===a.id&&o.mat===sheet);
  const count=()=>p.count(slots()[2].khEco,sheet);
  pickChar(0);trade();
  assert(khEco.tx(CH,d=>p.change(d,sheet,1,CH)));
  trade({kind:'sell',mat:sheet,qty:1,start:800,buy:950,seq:m.snapshot(CH).seq});
  const id=due().id;
  assert.equal(m.snapshot(CH).orders.find(o=>o.shared===id).end,t+43200000,'新单应挂 12 小时');
  pickChar(2);trade();bid(id,900);
  assert.equal(CH.gold,9100);assert.equal(due().leader,third.id);
  assert(khEco.tx(CH,d=>p.change(d,sheet,9999,CH)));
  assert(!delChar(0)&&!delChar(2));
  const before=slots()[0].gold;
  t+=31*60000;
  await reenter(1);assert(due());assert.equal(count(),9999);
  assert.equal(slots()[0].gold,before);assert.equal(slots()[2].gold,9100);
  const backlog=khReadDisk();
  for(const i of [0,1,2])await reenter(i);
  assert.equal(khReadDisk(),backlog,'满仓未腾位，重复上线不写空交易');
  assert(khEco.tx(CH,d=>p.change(d,sheet,-1,CH)));assert.equal(count(),9998);
  pickChar(1);
  await fail(async()=>assert.equal(await m.prepare(),false));
  assert(due());assert.equal(count(),9998);assert.equal(slots()[0].gold,before);
  await reenter(1);assert(!due());assert.equal(count(),9999);
  const settled=()=>[slots()[0].gold,slots()[2].gold,count(),slots()[2].khEco.market.log.filter(r=>r.kind==='won'&&r.id===id).length];
  const expected=[before+720,9200,9999,1];
  assert.deepEqual(settled(),expected);
  for(const i of [2,0,1]){await reenter(i);trade();assert.deepEqual(settled(),expected)}
  assert(!m.trade(slots()[2],{kind:'buy',id}).ok,'旧角色的回调不可操作');
  console.log('通过 · 跨角出价 900，满仓保留，重登失败后重试，成交 800、退 100、卖方收 720，仅交付 1 张');

  // 实物交易与退货必须沿用同一个实物编号、洗练和磨损。
  const g=khEco.get('gearTrade'),gear=(kind,uid,price)=>m.gearTrade(CH,{kind,uid,price,seq:m.gearSnapshot(CH).seq});
  const create=c=>g.create(c,greenFor(c.cls,'chest',tierOf(20)),{gearSource:'wild'});
  const fill=c=>{
    g.ensure(c);
    while(c.bag.length<khBagCap(c))assert(g.put(c,create(c)));
    assert(saveGame());
  };
  const free=c=>{assert(g.take(c,c.khGear.bag.at(-1).uid));assert(saveGame())};
  const copies=uid=>slots().reduce((n,c)=>n+(g.find(c,uid)?1:0),0)+SAVE.khMarket.orders.filter(o=>o.gear?.uid===uid).length;
  pickChar(0);assert(gear('refresh').ok);
  const piece=create(CH);piece.dur=63;piece.wearMs=12345;assert(g.put(CH,piece));
  assert(gear('sell',piece.uid,321).ok);assert.equal(copies(piece.uid),1);
  const seller=CH.gold;
  pickChar(2);assert(gear('refresh').ok);fill(CH);
  const max=khBagCap(CH),buyer=CH.gold;
  assert.equal(CH.bag.length,max);
  const full=khReadDisk();assert(!gear('buy',piece.uid).ok);assert.equal(khReadDisk(),full);
  assert.equal(CH.gold,buyer);assert.equal(slots()[0].gold,seller);assert.equal(copies(piece.uid),1);
  free(CH);await fail(async()=>assert(!gear('buy',piece.uid).ok));
  assert.equal(CH.gold,buyer);assert.equal(slots()[0].gold,seller);assert.equal(copies(piece.uid),1);
  assert(gear('buy',piece.uid).ok);assert(!gear('buy',piece.uid).ok);
  await reenter(1);await reenter(2);assert.equal(CH.gold,buyer-321);
  assert.equal(slots()[0].gold,seller+288);assert.deepEqual(g.find(CH,piece.uid),piece);assert.equal(copies(piece.uid),1);
  assert(gear('sell',piece.uid,900000).ok);fill(CH);assert(!gear('cancel',piece.uid).ok);
  t+=31*60000;await reenter(1);assert(m.gearSnapshot(slots()[2]).orders[0].end>t);
  t+=12*3600000;await reenter(1);assert.equal(copies(piece.uid),1);assert(!g.find(slots()[2],piece.uid));
  assert(!delChar(2));pickChar(2);free(CH);
  await reenter(0);await reenter(1);assert.equal(copies(piece.uid),1);
  assert.deepEqual(g.find(slots()[2],piece.uid),piece);assert.equal(slots()[2].bag.length,max);
  console.log('通过 · '+max+' 格实物背包全满拒买、腾位写盘失败、重试 321 金、再卖流拍、离线自动退回同一件装备');

  const state=()=>JSON.stringify([slots().map(c=>[c.id,c.gold,c.khEco.mats,c.bag,c.khGear]),SAVE.khMarket.orders.filter(o=>typeof o.owner==='string')]);
  const stable=state();
  const time=t;t-=86400000;await reenter(1);assert.equal(state(),stable);
  t=time+9*86400000;
  const progress=SAVE.khMarket.tick,write=localStorage.setItem;
  let writes=0;
  localStorage.setItem=(k,v)=>{if(k===SAVE_KEY&&++writes>=2)throw Error('中途断写');return write(k,v)};
  try{assert.equal(await m.prepare(),false)}finally{localStorage.setItem=write}
  assert(writes>=2&&SAVE.khMarket.tick>progress);assert.equal(disk().khMarket.tick,SAVE.khMarket.tick);
  await reenter(2);assert.equal(SAVE.khMarket.tick,progress+36);assert.equal(state(),stable);
  const saved=khReadDisk();await reenter(1);assert.equal(khReadDisk(),saved);
  console.log('通过 · 时间回拨一天，离线九天中途写失败，断点续算共 36 段，重登不重放');
}
async function last(){
  boot();SND_ON=false;assert(addChar(newChar('seal','human','mage','鹿野')));
  const ch=CH,before=khReadDisk(),write=localStorage.setItem;
  KC.active=true;KC.meta={base:1};KC.block=false;
  localStorage.setItem=(k,v)=>{if(k===SAVE_KEY)throw Error('无空间');return write(k,v)};
  try{assert(!delChar(0))}finally{localStorage.setItem=write}
  await Promise.resolve();
  assert.equal(CH,ch);assert.equal(SAVE.chars.length,1);assert.equal(khReadDisk(),before);
  assert.equal($('#khRescueFile').hidden,false);
  assert(!KC.block);assert(saveGame());assert(!KC.block);assert(KC.timer);
  assert(delChar(0));assert(KC.block);
  console.log('通过 · 最后一人删除写失败后不阻断同步，成功删除仍保护云档');
}
process.exitCode=1;
sandbox(last).then(()=>sandbox(check,{codecs,archives:true})).then(()=>sandbox(check,{codecs}))
  .then(()=>{process.exitCode=0}).catch(e=>console.error(e.stack?.slice(0,1200)));
