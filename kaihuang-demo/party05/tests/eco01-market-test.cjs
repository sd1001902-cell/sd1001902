'use strict'
process.env.TZ='UTC'
const path=require('node:path'),assert=require('node:assert/strict')
const file=path.resolve(process.argv[2]||'index.html')
async function checkMarket(result){
  let t=Date.UTC(2026,11,29,21)
  Date.now=()=>t
  Math.random=MRND=mkRng(50136)
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK
  const m=khEco.get('market'),p=khEco.get('plans')
  const add=n=>{assert(addChar(newChar('seal','human','mage',n)));CH.gold=10000}
  add('银杏甲');add('银杏乙');add('银杏丙')
  const W=socWorld(),first=JSON.stringify(W)
  const run=(a={kind:'refresh'})=>{const r=m.trade(CH,a);assert(r.ok,JSON.stringify([r,a]));assert(m.validWorld(SAVE));return r}
  const snap=()=>m.snapshot(CH)
  const active=(index)=>{pickChar(index);run()}
  const sell=(mat,start,buy,qty=1)=>run({kind:'sell',mat,start,buy,qty,seq:snap().seq})
  const reload=()=>{const data=JSON.parse(khReadDisk());assert(khCheckImport(data));loadGame();run()}
  const fail=(fn)=>{
    const before=JSON.stringify(SAVE),disk=khReadDisk(),write=khWriteDisk
    khWriteDisk=()=>false
    try{assert(!fn().ok)}finally{khWriteDisk=write}
    assert.equal(JSON.stringify(SAVE),before);assert.equal(khReadDisk(),disk)
  }
  const tic=performance.now()
  pickChar(0)
  const interrupted=m.prepare();pickChar(1);assert.equal(await interrupted,false);assert(!SAVE.khMarket)
  pickChar(0)
  const init=m.prepare();assert.equal(m.prepare(),init);assert(await init);assert(m.validWorld(SAVE))
  result.initMs=Math.round(performance.now()-tic)
  result.size=JSON.stringify(SAVE.khMarket).length
  const per=21600000,copy=x=>JSON.parse(JSON.stringify(x)),sum=(a,fn)=>a.reduce((n,x)=>n+fn(x),0)
  // 手续费随成交当场扣掉，满六小时才记进流水。核对时把本时段还没入账的补回来。
  const balance=()=>sum(SAVE.khMarket.people,p=>p.gold+p.held)+SAVE.khMarket.flow.tax
  const report=()=>{
    const b=SAVE.khMarket,rows=b.journal
    assert.equal(rows.length,120)
    const counts=Object.fromEntries(['earned','repair','wash','kit','other','turn','tax','trades'].map(k=>[k,sum(rows,r=>r[k])]))
    const {earned,repair,wash,kit,other,tax}=counts
    return {...counts,net:earned-repair-wash-kit-other-tax,cash:balance(),updated:Object.keys(b.prices).length}
  }
  assert.equal(first,JSON.stringify(W))
  const b=SAVE.khMarket
  assert.equal(b.people.length,230)
  assert.deepEqual([0,1,2,3,4].map(i=>b.people.filter(p=>p.origin===i).length),[74,80,34,28,14])
  assert(result.opening&&Object.keys(result.opening).length===110)
  for(const [id,price] of Object.entries(result.opening))assert.equal(m.base(id),price,id)
  delete result.opening
  result.first30=report();assert.equal(balance(),result.first30.net);assert(b.volume>0&&b.tax>0&&result.first30.updated>0)
  const clean=copy(SAVE)
  for(const mutate of [b=>b.tick--,b=>b.people[0].held++,b=>b.people[1].gold=-1,b=>b.people[2].stock.mine1=10000,
    b=>b.shelf.push(b.shelf[0]),b=>b.journal.pop(),b=>b.prices.mine1=-1,b=>b.shelf[0][3]=100,b=>b.shelf[0][1]=999,
    b=>b.shelf[0][5]=Math.floor(b.at/900000)+1,b=>b.shelf[0].push(1),b=>b.flow.tax=-1,b=>b.people[3].plan={c:{bad:1}},b=>delete b.flow]){
    const tmp=copy(clean);mutate(tmp.khMarket);assert(!m.validWorld(tmp))
  }
  const sample=m.resident(0);sample.stock.mine4=10001;assert.notEqual(m.resident(0).stock.mine4,10001)
  const draftOnly=copy(SAVE),original=draftOnly.khMarket
  assert(!m.adjustResident(draftOnly,0,{gold:-sample.gold-1,stock:{mine1:1}}));assert.equal(draftOnly.khMarket,original)
  assert(!m.adjustResident(draftOnly,0,{gold:1,stock:{bad:1}}));assert.equal(draftOnly.khMarket,original)
  assert(m.adjustResident(draftOnly,0,{gold:-sample.gold}));assert.equal(m.resident(0,draftOnly).gold,0)
  assert(m.markCombat(draftOnly,0,t));assert(m.markCombat(draftOnly,0,t))
  assert.deepEqual(draftOnly.khMarket.people[0].actual,[Math.floor(t/per)])
  assert.equal(m.resident(0).gold,sample.gold);assert(m.validWorld(draftOnly))
  const pool=b.people.findIndex(p=>p.stock.mine1>0),to=(pool+1)%b.people.length
  const donated=m.resident(pool).stock.mine1,received=m.resident(to).stock.mine1||0
  assert(m.aid(pool,to,'mine1',1));assert.equal(m.resident(pool).stock.mine1||0,donated-1);assert.equal(m.resident(to).stock.mine1,received+1)
  assert.equal(balance(),result.first30.net)
  assert.equal(m.fee(40,{tax:5}),2);assert.equal(m.fee(40,{kind:'sold'}),2)
  assert.deepEqual([1,11,99].map(n=>n-m.fee(n)),[1,9,89])
  assert.equal(m.fee(1),0);assert.equal(m.fee(100),10);assert.equal(m.fee(11),2)
  assert.equal(m.base('mine4'),32)
  assert(khEco.tx(CH,d=>khEco.change(d,'mine1',12)))
  const ai=snap().orders.find(o=>o.seller&&o.from===t)
  assert(ai)
  run({kind:'buy',id:ai.id})
  const sellerGold=CH.gold
  const external=JSON.stringify([SAVE.khMarket.volume,SAVE.khMarket.sales,SAVE.khMarket.prices])
  sell('mine1',800,1000,2)
  assert(!m.canDelete(CH))
  active(1);assert(!snap().orders.some(o=>o.id===ai.id))
  const mine=()=>snap().orders.find(o=>o.seller==='银杏甲'&&o.mat==='mine1')
  const id=mine().id
  fail(()=>m.trade(CH,{kind:'buy',id}))
  run({kind:'buy',id});assert.equal(CH.gold,9000);assert.equal(CH.khEco.mats.mine1,2)
  assert.equal(SAVE.chars[0].gold,sellerGold+900)
  assert.equal(JSON.stringify([SAVE.khMarket.volume,SAVE.khMarket.sales,SAVE.khMarket.prices]),external)
  assert(!m.trade(CH,{kind:'buy',id}).ok)
  const archive=copy(CH)
  reload();active(0)
  assert(m.canDelete(CH));sell('mine1',600,1000)
  const inFlight=copy(CH)
  active(1);run({kind:'bid',id:mine().id,limit:700});assert.equal(CH.gold,8300)
  active(2);run({kind:'bid',id:mine().id,limit:700});assert.equal(CH.gold,10000)
  run({kind:'bid',id:mine().id,limit:800});assert.equal(CH.gold,9200);assert.equal(SAVE.chars[1].gold,9000)
  t+=31*60000;run();reload()
  assert.equal(CH.gold,9299);assert.equal(CH.khEco.mats.mine1,1)
  assert.equal(SAVE.chars[0].gold,sellerGold+900+630)
  // 角色删除期间行情已轮换。找回前后只替换公开报价，不复活旧担保或替任何人入账。
  {
    const desk=copy(SAVE),before=JSON.stringify(SAVE),disk=khReadDisk()
    desk.chars.splice(1,1)
    const archived=copy(archive),privateData=x=>JSON.stringify([x.gold,x.bag,x.khEco.mats,x.khEco.market.seq,x.khEco.market.log,x.khGearMarket])
    const world=JSON.stringify(desk),personal=privateData(archived)
    assert(!m.validWorld({...desk,chars:[...desk.chars,archived]}))
    assert(m.restoreView(archived,desk));assert.equal(JSON.stringify(desk),world)
    assert.equal(privateData(archived),personal);assert.equal(archived.khEco.market.at,desk.khMarket.at)
    desk.chars.splice(1,0,archived);assert(m.validWorld(desk));assert(khCheckImport(desk))
    const projected=JSON.stringify(desk);assert(m.restoreView(archived,desk));assert.equal(JSON.stringify(desk),projected)
    const stale=copy(archive),market=stale.khEco.market
    const local={id:market.at/900000*12+1,mat:'mine2',start:2,buy:40,from:market.at,qty:1,seller:'精简档',bids:[],limit:0,placed:0,hold:0}
    market.orders.unshift(local);desk.chars[1]=stale
    assert(m.restoreView(stale,desk));assert.equal(stale.khEco.market.legacyAt,market.at)
    assert.deepEqual(stale.khEco.market.orders.find(o=>!o.shared),local);assert(m.validWorld(desk))
    const bad=copy(stale);bad.khEco.market.log[0].amount=-1;desk.chars[1]=bad
    const initial=JSON.stringify(bad);assert.equal(m.restoreView(bad,desk),false);assert.equal(JSON.stringify(bad),initial)
    desk.chars[1]=archived;desk.chars[0]=inFlight
    assert.equal(m.restoreView(inFlight,desk),false);assert.equal(m.restoreView(CH,SAVE),false)
    assert.equal(JSON.stringify(SAVE),before);assert.equal(khReadDisk(),disk)
    console.log('找回草稿通过 · 新行情、旧单、序号与历史，拒绝坏记录、孤立托管及真实角色写入')
  }
  const plan='plan-hook3'
  active(0);assert(khEco.tx(CH,d=>p.change(d,plan,1)))
  sell(plan,8000,9000)
  active(2);const sheet=snap().orders.find(o=>o.seller==='银杏甲'&&o.mat===plan)
  run({kind:'bid',id:sheet.id,limit:8700})
  assert(khEco.tx(CH,d=>p.change(d,plan,9999)))
  active(1);const old=SAVE.chars[0].gold
  t+=31*60000;run();reload()
  assert.equal(SAVE.chars[2].gold,599);assert.equal(SAVE.chars[0].gold,old)
  {
    const write=khWriteDisk
    let attempts=0
    khWriteDisk=()=>{attempts++;return false}
    try{assert(await m.prepare());assert(await m.prepare());assert.equal(attempts,0)}finally{khWriteDisk=write}
    pickChar(2);assert(khEco.tx(CH,d=>p.change(d,plan,-1)))
    pickChar(1);loadGame()
    const original=JSON.stringify(SAVE),disk=khReadDisk()
    khWriteDisk=()=>{attempts++;return false}
    try{assert.equal(await m.prepare(),false);assert.equal(attempts,1)}finally{khWriteDisk=write}
    assert.equal(JSON.stringify(SAVE),original);assert.equal(khReadDisk(),disk)
    assert(await m.prepare());assert.equal(SAVE.chars[2].gold,1299);assert.equal(SAVE.chars[0].gold,old+7200)
    assert.equal(p.count(SAVE.chars[2].khEco,plan),9999)
    khWriteDisk=()=>{attempts++;return false}
    try{assert(await m.prepare());assert.equal(attempts,1)}finally{khWriteDisk=write}
    console.log('同段重登自动交割通过 · 满仓零空写，失败原账不动，599→1299、图纸9998→9999，卖家单收7200')
  }
  reload();assert.equal(SAVE.chars[0].gold,old+7200);assert.equal(p.count(SAVE.chars[2].khEco,plan),9999)
  result.end=SAVE.chars.map(c=>c.gold)
  active(0)
  const dest=SAVE.chars[1].id
  fail(()=>m.transfer(CH,dest,{gold:5,mat:'mine1',qty:1}))
  assert(!m.transfer(CH,CH.id,{gold:1}).ok)
  assert(m.transfer(CH,dest,{gold:5,mat:'mine1',qty:1}).ok)
  assert.equal(SAVE.chars[1].gold,9005);assert.equal(SAVE.chars[1].khEco.mats.mine1,3)
  const restricted={...khEco.read(CH),aidBound:{mine1:khEco.read(CH).mats.mine1}}
  assert.equal(m.available(CH,'mine1',restricted),0)
  const epoch=SAVE.khMarket.tick
  const pending=m.prepare();assert(await pending)
  // 长离线写盘中断后从最后成功的时段恢复。累计资金只差各阶段真实收入与回收。
  let checkpoint=balance()
  const write=khWriteDisk;let calls=0
  t+=30*86400000
  khWriteDisk=(...a)=>++calls===2?false:write(...a)
  try{assert.equal(await m.prepare(),false)}finally{khWriteDisk=write}
  assert(calls===2&&SAVE.khMarket.tick>epoch&&SAVE.khMarket.tick<epoch+120)
  assert(khCheckImport(JSON.parse(khReadDisk())));loadGame();assert(await m.prepare())
  assert.equal(SAVE.khMarket.tick,epoch+120);result.next30=report()
  assert.equal(balance()-checkpoint,result.next30.net)
  checkpoint=balance();t+=30*86400000
  assert(await m.prepare());result.last30=report()
  assert.equal(balance()-checkpoint,result.last30.net);assert.equal(SAVE.khMarket.tick,epoch+240)
  const once=JSON.stringify(SAVE.khMarket);t-=65*86400000
  assert(await m.prepare());run();assert.equal(JSON.stringify(SAVE.khMarket),once)
  result.finalChars=once.length
  // 极长离线不得走同步循环，启动分批后立刻换角，仍应原样保留已核账本。
  t+=3650*86400000
  const blocked=m.trade(CH)
  assert(!blocked.ok&&blocked.pending)
  const catchup=m.prepare()
  pickChar(1);assert.equal(await catchup,false)
  assert.equal(JSON.stringify(SAVE.khMarket),once)
}
// 可传 --from=精简版入口。只在进程内从真正的旧版建档，给固定对手报价以覆盖 5% 在途结算。
async function lite(a){
  let t=Date.UTC(2026,11,29,21);Date.now=()=>t;Math.random=MRND=mkRng(51273)
  const fresh=!a.disk
  if(!fresh)localStorage.setItem(SAVE_KEY,a.disk)
  boot();if(!fresh)loadGame()
  SND_ON=false;SAVE.set.snd=0;FDT=TICK
  const m=khEco.get('market'),g=khEco.get('gearTrade'),run=act=>{const r=m.trade(CH,act);assert(r.ok,r.error)}
  if(fresh){
    assert(!m.validWorld)
    assert(addChar(newChar('seal','human','mage','原档寄卖')));CH.lv=40;CH.gold=9000;socWorld();run()
    assert(khEco.tx(CH,d=>khEco.change(d,'mine1',3)))
    const state=()=>CH.khEco.market
    run({kind:'sell',mat:'mine1',qty:1,start:20,buy:40,seq:state().seq})
    state().orders.find(o=>!o.seller).bids=[{at:t+180000,by:'试客',cap:40}]
    const hold=state().orders.find(o=>o.seller&&o.from===t&&o.mat==='mine2')||state().orders.find(o=>o.seller&&o.from===t&&o.mat!=='mine1'&&khEco.catalog[o.mat])
    Object.assign(hold,{start:5,buy:40,bids:[]});run({kind:'bid',id:hold.id,limit:25})
    a.hold=hold;a.initial=CH.gold
    assert(m.gearTrade(CH).ok)
    const item=g.create(CH,CH.khGearMarket.offers[0].piece.id,{gearSource:'wild'})
    assert(g.put(CH,item));assert(m.gearTrade(CH,{kind:'sell',uid:item.uid,price:40,seq:CH.khGearMarket.seq}).ok)
    Object.assign(CH.khGearMarket.orders[0],{deal:t+6*60000,who:'试客'})
    assert(saveGame());a.disk=khReadDisk();assert(khCheckImport(JSON.parse(a.disk)));return
  }
  assert(m.validWorld(SAVE));assert(!m.canDelete(CH));assert.equal(CH.gold,a.initial)
  assert(await m.prepare());run();assert.equal(CH.gold,a.initial);assert.equal(CH.khGearMarket.orders.length,1)
  t+=31*60000;run();assert(m.validWorld(SAVE));assert(khCheckImport(JSON.parse(khReadDisk())))
  assert.equal(CH.gold,a.initial+38+38+20);assert.equal(CH.khEco.mats[a.hold.mat],a.hold.qty)
  assert.equal(CH.khGearMarket.orders.length,0)
  for(const log of [CH.khGearMarket.log,CH.khEco.market.log]){
    const row=log.find(v=>v.kind==='sold');assert.equal(m.fee(row.price||row.amount,row),2)
  }
  loadGame();run();assert.equal(CH.gold,a.initial+96);assert(m.canDelete(CH));delete a.disk
  console.log('原版整档通过 · 物品与装备旧单各 40 实收 38，担保 25 拍中 5 退 20，重读无重发')
}
const rows=require('node:fs').readFileSync(path.resolve(__dirname,'../../../docs/kaihuang/team/ECONOMY31.md'),'utf8')
const result={opening:Object.fromEntries([...rows.matchAll(/^\| [^|]+ \| ((?:plan-)?[a-z]+[1-4]) \| (\d+) \|/gm)].map(m=>[m[1],+m[2]]))}
const sandbox=require('./world-sandbox.cjs')
async function main(){
  const from=process.argv.find(a=>a.startsWith('--from='))?.slice(7)
  if(from){const state={};await sandbox(lite,state,path.resolve(from));await sandbox(lite,state,file)}
  await sandbox(checkMarket,result,file)
  console.log('ok',result)
}
main().catch(e=>{console.error(e.stack.slice(0,600));process.exitCode=1})
