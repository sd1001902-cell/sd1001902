'use strict'
// node tests/eco31-market-test.cjs index.html。使用实际装备模块和隔离临时角色。
process.env.TZ='UTC'
const file=require('node:path').resolve(process.argv[2]||'index.html')
async function run(){
  let now=Date.UTC(2026,11,29,21)
  Date.now=()=>now;Math.random=MRND=mkRng(51273);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  const m=khEco.get('market'),g=khEco.get('gearTrade')||(typeof khGearTrade!=='undefined'&&khGearTrade)
  assert(m.validGear({})&&m.validGearSave(SAVE))
  assert(addChar(newChar('seal','human','mage','临时装备甲')))
  CH.lv=40;CH.gold=15000;socWorld()
  if(!g){
    assert(!m.gearTrade(CH).ok&&!CH.khGearMarket)
    console.log('独立市场版未接装备模块，入口安全关闭。实物专项须用组合版运行。')
    return
  }
  const copy=x=>JSON.parse(JSON.stringify(x)),book=()=>CH.khGearMarket
  const call=(kind='refresh',uid,price)=>m.gearTrade(CH,{kind,uid,price,seq:book()?.seq})
  const ok=(...args)=>{const r=call(...args);assert(r.ok,JSON.stringify([args,r]));assert(m.validGearSave(SAVE));assert(g.validChar(CH))}
  const reload=()=>{assert(khCheckImport(JSON.parse(khReadDisk())));loadGame();assert(m.validGearSave(SAVE));ok()}
  const reject=(...args)=>{
    const before=JSON.stringify(SAVE),disk=khReadDisk()
    assert(!call(...args).ok);assert.equal(JSON.stringify(SAVE),before);assert.equal(khReadDisk(),disk)
  }
  const fail=(...args)=>{
    const old=khWriteDisk;khWriteDisk=()=>false
    try{reject(...args)}finally{khWriteDisk=old}
  }
  ok();assert(book().offers.length>0)
  const lot=copy(book().offers[0]),uid=lot.piece.uid,prior=CH.gold
  fail('buy',uid);CH.gold=0;reject('buy',uid);CH.gold=prior
  ok('buy',uid);assert.equal(CH.gold,prior-lot.price);reject('buy',uid)
  reload();assert.deepEqual(g.find(CH,uid),lot.piece);assert(!book().offers.some(o=>o.piece.uid===uid))
  const bound=g.equipped(CH)[0];reject('sell',bound.uid,1)
  const same=g.create(CH,lot.piece.id,{gearSource:'wild'})
  same.dur=73;same.wearMs=12781;assert(g.put(CH,same))
  const id=same.uid;reject('sell',id,0);fail('sell',id,900000)
  ok('sell',id,900000);assert(!g.find(CH,id));assert(g.find(CH,uid));reload()
  const bad=copy(CH);bad.khGearMarket.orders[0].piece.bound=true;assert(!m.validGear(bad))
  const dupe=copy(CH);dupe.khGearMarket.orders[0].piece=copy(lot.piece);assert(!m.validGear(dupe))
  fail('cancel',id);ok('cancel',id);reject('cancel',id);assert.deepEqual(g.find(CH,id),same)
  ok('sell',id,900000)
  while(CH.bag.length<khBagCap(CH))assert(g.put(CH,g.create(CH,lot.piece.id,{gearSource:'wild'})))
  now+=31*60000;ok();reload();assert(book().orders.some(o=>o.piece.uid===id))
  assert(g.take(CH,uid));fail('refresh');ok();reload()
  assert.deepEqual(g.find(CH,id),same);assert.equal(book().orders.length,0)
  assert.equal(book().log.filter(o=>o.kind==='expire').length,1)
  const before=CH.gold,price=Math.min(21,Math.max(1,Math.floor(g.info(same).price*.6)))
  ok('sell',id,price)
  assert(book().orders[0].deal>now,'该时间段需有真实可用的模拟买家')
  now+=31*60000;fail('refresh');ok();reload()
  assert.equal(CH.gold,before+price-Math.min(price-1,Math.ceil(price/20)))
  assert.equal(book().log.filter(o=>o.kind==='sold').length,1);assert(!g.find(CH,id))
  const settled=JSON.stringify([CH.gold,book()])
  now-=86400000;ok();assert.equal(JSON.stringify([CH.gold,book()]),settled)
  console.log('装备行实物通过',ITEM[lot.piece.id].n,'购入',lot.price,'成交',price,'实收',CH.gold-before,'款物、重进、失败回滚、同款、绑定、满包退回、回拨均通过')
}
require('./world-sandbox.cjs')(run,{},file).catch(e=>{console.error(e.stack.slice(0,650));process.exitCode=1})
