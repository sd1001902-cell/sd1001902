'use strict'
// node tests/eco-one-market-test.cjs index.html [--from=换成单一市场前的入口]。只用临时角色和内存存档。
// 居民和真人共用一个货架：单一来源、扫货涨价、甩货跌价、先摆好装备、12 小时退回、旧档接续、离线补算、封顶。
process.env.TZ='Asia/Ho_Chi_Minh'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const source=fs.readFileSync(path.join(__dirname,'world-journey.cjs'),'utf8'),stop=source.indexOf('async function run(){')
const file=path.resolve(process.argv[2]&&!process.argv[2].startsWith('--')?process.argv[2]:'index.html')
const from=process.argv.find(s=>s.startsWith('--from='))?.slice(7)
// 游戏不留调试接口。只在测试内存里把几个内部函数露出来，并旁听每一笔结算。
async function play(entry,test,arg={},probe=true){
  const {src,env,vm}=new Function('require','__dirname','process',source.slice(0,stop)+'\nreturn {src,env,vm}')(require,__dirname,{argv:[process.execPath,__filename,entry]})
  let code=src
  if(probe){
    const open='return {valid,open,trade,',pay='if(buyer.gold<total-paid)return'
    for(const key of [open,pay])assert.equal(code.split(key).length,2,'探针位置变了 '+key)
    code=code.replace(open,()=>'globalThis.qa={lots,openBook,closeBook,closeDue,marketStep,rackFor,endOf,unitOf,reference};'+open)
      .replace(pay,()=>'globalThis.deals?.push({at:t,from:o.from,id:o.id,mat:o.mat,qty:o.qty,total,seller:owner,buyer:k,cap:hero(k)?0:buyer.plan?.c?.[o.mat]||0,instant});'+pay)
  }
  vm.runInNewContext(code.replace('/* party05-end */',()=>';globalThis.test=('+test.toString()+');'),env,{timeout:60000,filename:'eco-one-market'})
  await env.test(arg)
}
async function world(arg){
  let now=new Date(2027,0,4,20,0).getTime()
  Date.now=()=>now;Math.random=MRND=mkRng(61831)
  if(arg.disk)localStorage.setItem(SAVE_KEY,arg.disk)
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK
  const clone=x=>JSON.parse(JSON.stringify(x)),m=khEco.get('market'),g=khGearTrade
  for(const n of ['银杏甲','银杏乙']){const ch=newChar('seal','human','mage',n);assert(addChar(ch));ch.lv=40;ch.gold=50000}
  socWorld();pickChar(0);assert(await m.prepare())
  const run=(a={kind:'refresh'})=>{const r=m.trade(CH,a);assert(r.ok,JSON.stringify([a,r]));assert(m.validWorld(SAVE));return r}
  const shelf=id=>m.snapshot(CH).orders.filter(o=>o.seller&&(!id||o.mat===id)),step=900000,hour=3600000
  const go=async ms=>{now+=ms;assert(await m.prepare());run()}
  run()

  // 1 单一市场：居民买到的每一件都先在架上摆过，价格不超过他自己的上限。没有任何一笔绕过订单。
  globalThis.deals=[]
  const before=new Map(m.orders().map(o=>[o.id,o])),turn=SAVE.khMarket.volume
  await go(24*hour)
  const bought=deals.filter(d=>typeof d.buyer==='number'&&typeof d.seller==='number')
  assert(bought.length>150,'一天的成交太少 '+bought.length)
  for(const d of bought){
    assert(d.at>d.from&&(d.at-d.from)%step===0&&d.at-d.from<=12*hour)
    if(d.mat!=='@gear')assert(d.total/d.qty<=d.cap+.5/d.qty+1e-9,JSON.stringify(d))
  }
  assert.equal(SAVE.khMarket.volume-turn,deals.length);globalThis.deals=null
  const hours=new Set(bought.map(d=>Math.floor(d.at/step)))
  assert(hours.size>40,'成交仍挤在少数时刻 '+hours.size)
  console.log('通过 · 单一市场，一天',bought.length,'笔全部来自货架，分布在',hours.size,'个刻钟')

  // 2 同款从最便宜的买起，每人每种只挂一组，封顶和夜间存量。
  const limit={raw:[9,20],part:[6,10],made:[6,10],plan:[2,1]},kinds=Object.fromEntries(m.items.map(i=>[i.id,i.kind]))
  const hold=[]
  for(let k=0;k<8;k++){
    await go(3*hour)
    const all=m.orders(),by={},pair=new Set(),gear=all.filter(o=>o.gear)
    assert(all.length<=600,'货架超过 600 单');hold.push([new Date(now).getHours(),all.length])
    for(const o of all){
      assert(qa.endOf(o)>now&&qa.endOf(o)-o.from<=12*hour)
      const key=o.owner+':'+o.mat;assert(!pair.has(key),'同一人同一种挂了两组');pair.add(key)
      if(o.gear)continue
      by[o.mat]=(by[o.mat]||0)+1;assert(o.qty<=limit[kinds[o.mat]][1])
    }
    for(const [id,n] of Object.entries(by))assert(n<=limit[kinds[id]][0],id+' 摆了 '+n+' 组')
    assert(gear.length<=100&&gear.filter(o=>ITEM[o.gear.id].q===1).length<=50)
  }
  const quiet=hold.filter(([h])=>h<8)
  assert(quiet.length&&quiet.every(([,n])=>n>=150),'夜里空架 '+JSON.stringify(hold))
  console.log('通过 · 各时段在架单数',hold.map(r=>r.join('点 ')).join('，'))

  // 3 装备先摆好的：这一刻刚上架的，不能比他手里留着的差。
  let checked=0
  for(let k=0;k<12;k++){
    await go(step)
    for(const o of m.orders())if(o.gear&&o.from===now){
      const rank=v=>ITEM[v.id].q*1000+(ITEM[v.id].il||0)
      for(const v of SAVE.khMarket.people[o.owner].pieces)assert(rank(v)<=rank(o.gear),'手里还有更好的没拿出来')
      checked++
    }
  }
  assert(checked>=5,'没有新装备上架')
  assert(m.gearSnapshot(CH).offers.filter(o=>ITEM[o.piece.id].q>=2).length>=10)

  // 4 扫货涨、甩货跌。三份相同的世界只差真人做了什么，其余排班和随机数都一样。
  const base=khReadDisk(),clock=now
  const pick=['mine2','herb2','wood2','mine3','herb3'].map(id=>[id,shelf(id).reduce((n,o)=>n+o.qty,0)]).sort((a,b)=>b[1]-a[1])[0][0]
  async function after(action){
    localStorage.setItem(SAVE_KEY,base);localStorage.setItem(KH_GUARD_KEY,base);loadGame();pickChar(0);now=clock;run()
    const list=[m.reference(pick)]
    for(let k=0;k<4;k++){action(k);await go(6*hour);list.push(m.reference(pick))}
    return list
  }
  const calm=await after(()=>{})
  let spent=0
  const sweep=await after(()=>{for(const o of shelf(pick)){run({kind:'buy',id:o.id});spent+=o.buy}assert.equal(shelf(pick).length,0)})
  const dump=await after(k=>{
    if(k)return
    assert(khEco.tx(CH,d=>khEco.change(d,pick,200,CH)))
    for(let i=0;i<8;i++){const buy=Math.round(m.reference(pick)*25*.8);run({kind:'sell',mat:pick,qty:25,start:buy-1,buy,seq:m.snapshot(CH).seq})}
  })
  for(const list of [calm,sweep,dump])for(let k=1;k<list.length;k++)assert(Math.abs(list[k]-list[k-1])<=list[k-1]*.06+.0051,'原料六小时涨跌超过 6%')
  console.log('走势 ·',pick,'不动',calm.join('→'),'｜连扫四次花',spent,'金',sweep.join('→'),'｜甩 200 件',dump.join('→'))
  // 平时行情自己也会小幅上下，所以和同一时刻没人插手的那份世界比。
  assert(sweep.every((v,k)=>v>=calm[k])&&sweep.at(-1)>calm.at(-1)*1.05&&sweep.at(-1)>sweep[0],'扫货没有涨价')
  assert(dump[1]<calm[1]&&dump[2]<calm[2]&&dump[1]<dump[0],'甩货没有跌价')
  console.log('通过 · 扫货涨价、甩货跌价，每六小时都不超过 6%')

  // 5 挂 12 小时，卖不掉退回原主。真人的原料、装备只退一次；居民的实物始终只有一份。
  localStorage.setItem(SAVE_KEY,base);localStorage.setItem(KH_GUARD_KEY,base);loadGame();pickChar(0);now=clock;run()
  assert(khEco.tx(CH,d=>khEco.change(d,'mine4',30,CH)))
  const ore=CH.khEco.mats.mine4,coin=CH.gold
  run({kind:'sell',mat:'mine4',qty:30,start:900000,buy:950000,seq:m.snapshot(CH).seq})
  g.ensure(CH);const piece=g.create(CH,'rare6_e_mafu',{gearSource:'wild'});assert(g.put(CH,piece))
  assert(m.gearTrade(CH,{kind:'sell',uid:piece.uid,price:999999,seq:m.gearSnapshot(CH).seq}).ok)
  const own=()=>m.snapshot(CH).orders.filter(o=>!o.seller),pieces=()=>{
    const count=new Map(),add=v=>count.set(v.uid,(count.get(v.uid)||0)+1)
    for(const p of SAVE.khMarket.people){p.pieces.forEach(add);Object.values(p.worn||{}).forEach(add)}
    for(const o of m.orders())if(o.gear)add(o.gear)
    for(const c of SAVE.chars)for(const v of [...Object.values(c.khGear?.eq||{}),...(c.khGear?.bag||[])])if(v)add(v)
    return count
  }
  assert.equal(own()[0].end,now+12*hour);assert.equal(CH.khEco.mats.mine4||0,ore-30)
  await go(11.75*hour);assert.equal(own().length,1);assert(!g.find(CH,piece.uid));assert.equal(pieces().get(piece.uid),1)
  await go(.5*hour)
  const back=()=>{
    assert.equal(own().length,0);assert.equal(m.gearSnapshot(CH).orders.length,0)
    assert.equal(CH.khEco.mats.mine4,ore);assert.equal(CH.gold,coin);assert(g.find(CH,piece.uid));assert.equal(pieces().get(piece.uid),1)
    assert.equal(CH.khEco.market.log.filter(r=>r.kind==='expire'&&r.mat==='mine4').length,1)
    assert([...pieces().values()].every(n=>n===1),'实物重复')
  }
  back();loadGame();run();back();await go(6*hour);back()
  // 居民单独核对一次到点：架上加库存，每一种的总数前后相同，钱一分不动。
  {
    const b=qa.openBook(SAVE.khMarket),x={b,w:SAVE.soc,chars:SAVE.chars,me:CH,now,events:[]}
    const sum=()=>{const r={gold:0};for(const p of b.people){r.gold+=p.gold+p.held;for(const [id,n] of Object.entries(p.stock))r[id]=(r[id]||0)+n;r['@gear']=(r['@gear']||0)+p.pieces.length}
      for(const o of b.orders)r[o.mat]=(r[o.mat]||0)+o.qty;return r}
    const old=sum(),n=b.orders.length;assert(n>100)
    qa.closeDue(x,now+13*hour,true);assert.equal(b.orders.length,0);assert.deepEqual(Object.entries(sum()).sort(),Object.entries(old).sort())
  }
  console.log('通过 · 真人原料和装备挂满 12 小时各退回一次，居民流拍后存货、实物、金币总数不变')

  // 6 竞拍只冻半小时。出价后最多 30 分钟落槌，期间被人超过或一口价买走都全额退。
  {
    const lot=shelf().filter(o=>o.end>now+2*hour&&o.buy-o.start>3).sort((a,b)=>b.buy-a.buy).find(o=>o.start<20000),cash=CH.gold
    run({kind:'bid',id:lot.id,limit:lot.start})
    const row=()=>m.snapshot(CH).orders.find(o=>o.id===lot.id)
    assert.equal(CH.gold,cash-lot.start);assert.equal(row().end,now+30*60000);assert.equal(row().hold,lot.start)
    const have=()=>lot.mat.startsWith('plan-')?khEco.get('plans').count(khEco.read(CH),lot.mat):khEco.catalog[lot.mat]?CH.khEco.mats[lot.mat]||0:khEco.read(CH).gather.work?.stock[lot.mat]||0
    const had=have();await go(31*60000)
    assert(!row());const log=CH.khEco.market.log.filter(r=>r.id===lot.id);assert.equal(log.length,1)
    if(log[0].kind==='won'){assert.equal(CH.gold,cash-log[0].amount);assert.equal(have(),had+lot.qty)}
    else {assert.equal(log[0].kind,'out');assert.equal(CH.gold,cash);assert.equal(have(),had)}
  }

  // 7 离线补算：一次算完和每小时看一眼，账本逐字相同。离线 1 天、30 天都走同一套规则，重复打开不重放。
  {
    assert(saveGame());const disk=khReadDisk(),at=now
    const reset=()=>{localStorage.setItem(SAVE_KEY,disk);localStorage.setItem(KH_GUARD_KEY,disk);loadGame();pickChar(0);now=at;run()}
    // 新掉落实物的编号每次随机生成，只按出现次序比较。
    const plain=()=>{const ids=new Map();return JSON.stringify(SAVE.khMarket).replace(/"g-[^"]+"/g,u=>{if(!ids.has(u))ids.set(u,ids.size);return '#'+ids.get(u)})}
    reset();now=at+12*hour;assert(await m.prepare());run();const once=plain()
    reset();for(let k=0;k<12;k++){now+=hour;assert(await m.prepare());run()}
    const split=plain();let same=0;while(same<once.length&&once[same]===split[same])same++
    assert(split===once,'分次推进和一次补算不一致：'+once.slice(Math.max(0,same-160),same+60)+' ←→ '+split.slice(same,same+60))
    for(const days of [1,30]){
      reset();const tick=SAVE.khMarket.tick;now=at+days*86400000;socWorld()
      const t0=performance.now();assert(await m.prepare());const ms=performance.now()-t0;run()
      const b=SAVE.khMarket
      assert.equal(b.tick,tick+days*4);assert.equal(b.slot,Math.floor(now/step));assert(m.orders().length>150&&m.orders().length<=600)
      assert(khCheckImport(JSON.parse(khReadDisk())))
      const settled=JSON.stringify(b);run();assert(await m.prepare());assert.equal(JSON.stringify(SAVE.khMarket),settled)
      now-=86400000;run();assert.equal(JSON.stringify(SAVE.khMarket),settled);now+=86400000
      console.log('通过 · 离线',days,'天补算',Math.round(ms),'毫秒（测试机）')
    }
  }
  // 8 存档只写自己的单。货架压成一行一单，读回后和原来一致。
  const saved=JSON.parse(khReadDisk())
  for(const c of saved.chars)assert((c.khEco?.market?.orders||[]).every(o=>!o.seller||o.hold),'角色里存了别人的单')
  const rows=saved.khMarket.shelf
  assert(rows.length>150&&JSON.stringify(rows.filter(r=>r[2]!=='@gear')).length/rows.length<64)
  const seen=JSON.stringify(m.snapshot(CH));loadGame();run();assert.equal(JSON.stringify(m.snapshot(CH)),seen)
  const t0=performance.now();for(let k=0;k<20;k++)m.snapshot(CH);assert((performance.now()-t0)/20<30,'读取货架太慢')
  for(const spoil of [s=>s.khMarket.shelf[0][3]=0,s=>s.khMarket.shelf[0][1]=9999,s=>s.khMarket.shelf[0].push(0),s=>s.khMarket.shelf.push(s.khMarket.shelf[0]),
    s=>s.khMarket.flow.trades=-1,s=>delete s.khMarket.flow,s=>s.khMarket.people.find(p=>p.plan).plan={},s=>s.khMarket.people[0].plan={c:{none:3}}]){
    const bad=clone(saved);spoil(bad);assert(!m.validWorld(bad));assert.throws(()=>khCheckImport(bad))
  }
  arg.save=khReadDisk();arg.now=now
}
// 旧版存档：半小时一单，每个角色都抄了一份公开报价。用新档还原成旧格式，或由 --from 指定的真旧版直接产生。
async function makeOld(arg){
  let now=new Date(2027,0,4,21,0).getTime()
  Date.now=()=>now;Math.random=MRND=mkRng(7719)
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK
  const m=khEco.get('market'),g=khGearTrade,modern=()=>SAVE.khMarket.shelf!==undefined
  for(const n of ['青禾甲','青禾乙']){const ch=newChar('seal','human','mage',n);assert(addChar(ch));ch.lv=40;ch.gold=20000}
  socWorld();pickChar(1);assert(await m.prepare());assert(m.trade(CH).ok);pickChar(0);assert(m.trade(CH).ok)
  const run=a=>{const r=m.trade(CH,a);assert(r.ok,JSON.stringify([a,r]))}
  assert(khEco.tx(CH,d=>khEco.change(d,'mine1',20,CH)))
  run({kind:'sell',mat:'mine1',qty:5,start:900,buy:990,seq:m.snapshot(CH).seq})
  g.ensure(CH);const piece=g.create(CH,'rare6_e_mafu',{gearSource:'wild'});assert(g.put(CH,piece))
  assert(m.gearTrade(CH,{kind:'sell',uid:piece.uid,price:999999,seq:m.gearSnapshot(CH).seq}).ok)
  const lot=m.snapshot(CH).orders.filter(o=>o.seller&&o.from===now&&o.buy-o.start>2).sort((a,b)=>b.buy-a.buy).find(o=>o.start<3000)
  run({kind:'bid',id:lot.id,limit:lot.start})
  assert(saveGame());const save=JSON.parse(khReadDisk())
  if(modern()){
    // 倒回旧格式：没有 shelf、flow、plan 和 end，架上只留一百单以内。
    const b=save.khMarket,all=m.orders(),hero=o=>typeof o.owner==='string'||o.leader!==null
    const keep=all.filter(hero).concat(all.filter(o=>!hero(o)&&o.from>now-1800000).slice(0,80))
    for(const o of all)if(!keep.includes(o)){
      const p=b.people[o.owner]
      if(o.gear){if(p.pieces.length<6)p.pieces.push(o.gear)}
      else p.stock[o.mat]=(p.stock[o.mat]||0)+o.qty
    }
    b.orders=keep.map(({end,...o})=>o);delete b.shelf;delete b.flow
    for(const p of b.people)delete p.plan
    const names=k=>typeof k==='string'?save.chars.find(c=>c.id===k).name:b.people[k].who
    for(const c of save.chars)c.khEco.market.orders=b.orders.filter(o=>!o.gear).map(o=>{const mine=o.owner===c.id
      return {id:mine?-o.seq:o.id,shared:o.id,from:o.from,mat:o.mat,qty:o.qty,start:o.start,buy:o.buy,seller:mine?'':names(o.owner),
        by:o.leader===null?null:names(o.leader),top:o.top,second:o.second,hold:o.leader===c.id?o.top:0}})
  }
  arg.disk=JSON.stringify(save);arg.now=now;arg.uid=piece.uid;arg.lot=lot;arg.gold=CH.gold
}
async function takeOver(arg){
  let now=arg.now;Date.now=()=>now;Math.random=MRND=mkRng(3)
  localStorage.setItem(SAVE_KEY,arg.disk);boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK
  const old=JSON.parse(arg.disk),m=khEco.get('market'),g=khGearTrade
  assert(!old.khMarket.shelf&&old.chars[0].khEco.market.orders.some(o=>o.seller&&!o.hold))
  assert(m.validWorld(old)&&khCheckImport(JSON.parse(arg.disk)),'旧档要能直接读')
  loadGame();pickChar(0);assert(m.gearSnapshot(CH).orders.some(o=>o.piece.uid===arg.uid))
  const broken=JSON.parse(arg.disk);broken.chars[0].khEco.market.orders.find(o=>o.seller&&!o.hold).buy++
  assert(!m.validWorld(broken),'旧档的公开报价仍要和总账一致')
  const run=a=>{const r=m.trade(CH,a);assert(r.ok,JSON.stringify(r));assert(m.validWorld(SAVE))}
  const wealth=b=>b.people.reduce((n,p)=>n+p.gold+p.held,0)
  // 写盘失败时旧档一个字都不动，重试后才换成新账本。
  const disk=khReadDisk(),write=khWriteDisk
  khWriteDisk=()=>false;try{assert(!m.trade(CH).ok)}finally{khWriteDisk=write}
  assert.equal(khReadDisk(),disk);assert(!SAVE.khMarket.shelf)
  const cash=wealth(SAVE.khMarket),tax=SAVE.khMarket.tax,pieces=new Map()
  run();const b=SAVE.khMarket
  assert(b.shelf.length>100,'更新后第一次打开就应有货');assert.equal(b.tick,old.khMarket.tick);assert.equal(b.journal.length,old.khMarket.journal.length)
  // 居民手快的时候，我竞拍的那单接续当场就被人加价，订金要原样退回
  const lost=CH.khEco.market.log.find(r=>r.id===arg.lot.id&&r.kind==='out');if(lost)assert.equal(lost.refund,arg.lot.start)
  assert.equal(CH.gold,arg.gold+(lost?.refund||0));assert.equal(wealth(b)+b.tax-tax,cash,'接续时居民的钱对不上')
  for(const c of JSON.parse(khReadDisk()).chars)assert(c.khEco.market.orders.every(o=>!o.seller||o.hold))
  const mine=()=>m.snapshot(CH).orders.filter(o=>!o.seller||o.hold)
  for(const o of mine())assert.equal(o.end,o.from+1800000,'旧单仍按半小时')
  assert.equal(mine().length,lost?1:2);assert.equal(m.gearSnapshot(CH).orders[0].end,arg.now+1800000)
  for(const o of m.orders()){pieces.set(o.gear?.uid,(pieces.get(o.gear?.uid)||0)+1)}
  for(const [uid,n] of pieces)if(uid)assert.equal(n,1)
  const ore=CH.khEco.mats.mine1;now+=31*60000;run()
  const settled=()=>{
    assert.equal(mine().length,0);assert.equal(CH.khEco.mats.mine1,ore+5);assert(g.find(CH,arg.uid));assert.equal(m.gearSnapshot(CH).orders.length,0)
    const row=CH.khEco.market.log.filter(r=>r.id===arg.lot.id);assert.equal(row.length,1)
    assert.equal(CH.gold,arg.gold+arg.lot.start-(row[0].kind==='won'?row[0].amount:0))
  }
  settled();loadGame();pickChar(0);run();settled();now+=86400000;assert(await m.prepare());run();settled()
  assert(khCheckImport(JSON.parse(khReadDisk())))
  console.log('通过 ·',arg.real?'真旧版入口':'旧格式','存档直接接续，旧单半小时结清，钱货各一次，货架立刻有',b.shelf.length,'单')
}
async function main(){
  await play(file,world)
  const arg={};await play(file,makeOld,arg);await play(file,takeOver,arg)
  if(from){const real={real:true};await play(path.resolve(from),makeOld,real,false);await play(file,takeOver,real)}
}
main().catch(e=>{console.error(e.stack.slice(0,900));process.exitCode=1})
