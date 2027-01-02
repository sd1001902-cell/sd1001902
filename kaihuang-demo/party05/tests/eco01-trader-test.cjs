'use strict'
// node tests/eco01-trader-test.cjs index.html [--from=0ee93f71的独立旧入口] [--journal-from=耗用上线前入口] [--six]
// 与 world-sandbox 共用离线环境。只在测试内存中读取订单簿局部变量，不向游戏增加调试接口。
process.env.TZ='UTC'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const source=fs.readFileSync(path.join(__dirname,'world-journey.cjs'),'utf8')
const file=path.resolve(process.argv[2]||'index.html'),from=process.argv.find(k=>k.startsWith('--from='))?.slice(7)
async function oldSave(arg){
  Date.now=()=>Date.UTC(2026,11,29,21);Math.random=MRND=mkRng(51273)
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK
  assert(addChar(newChar('seal','human','mage','行商甲')));CH.gold=9999;socWorld()
  const m=khEco.get('market')
  assert(await m.prepare());assert(m.validWorld(SAVE))
  assert(!SAVE.khMarket.people.some(p=>p.basis||p.recent))
  arg.disk=khReadDisk()
}
async function journalSeed(arg){
  Date.now=()=>Date.UTC(2026,11,29,21);Math.random=MRND=mkRng(51273)
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK
  assert(addChar(newChar('seal','human','mage','耗用甲')));CH.gold=500000;socWorld()
  const m=khEco.get('market')
  assert(await m.prepare());assert(m.validWorld(SAVE))
  assert(!SAVE.khMarket.journal.some(r=>'consumed' in r))
  arg.disk=khReadDisk()
}
async function journalCases(arg){
  let t=Date.UTC(2026,11,29,21)
  const period=21600000,clone=x=>JSON.parse(JSON.stringify(x))
  Date.now=()=>t;Math.random=MRND=mkRng(51273)
  if(arg.disk)localStorage.setItem(SAVE_KEY,arg.disk)
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK
  const m=khEco.get('market'),f=globalThis.tradeProbe
  if(arg.disk)loadGame()
  else {
    assert(addChar(newChar('seal','human','mage','耗用甲')));CH.gold=500000;socWorld()
    assert(await m.prepare())
    for(const r of SAVE.khMarket.journal)delete r.consumed
    assert(saveGame())
  }
  const history=()=>SAVE.khMarket.journal,seen=()=>history().filter(r=>Object.hasOwn(r,'consumed'))
  const initial=khReadDisk()
  assert(m.validWorld(SAVE));assert(khCheckImport(JSON.parse(initial)))
  assert(await m.prepare());assert.equal(khReadDisk(),initial);assert.equal(seen().length,0)
  const sample=clone(SAVE),rows=sample.khMarket.journal
  const latest=rows.at(-1)
  latest.consumed={};assert(m.validWorld(sample))
  rows.at(-29).consumed={};assert(!m.validWorld(sample));delete rows.at(-29).consumed
  for(const invalid of [[],null,'',0,{mine1:1},{'plan-grip2':1},{grip2:1},{fake:1},
      ...[0,-1,1.2,'1',NaN,Infinity,9999*230+1].map(n=>({box3:n}))]){
    latest.consumed=invalid
    assert(!m.validWorld(sample),JSON.stringify(invalid))
  }
  latest.consumed={box3:1};assert(m.validWorld(sample))
  const b=sample.khMarket
  f.workPeriod(b,{...sample.soc,P:[]},(b.tick+1)*period,sample.chars)
  assert.equal(b.journal.at(-1).active,0);assert.deepEqual(b.journal.at(-1).consumed,{})
  // 直接观察排程形成的额度，用空出勤切断随机生产和消费。
  const probe=({wish={},stock={},kits=[],gold=50000,history=[],orders=[]}={})=>{
    const book={...clone(SAVE.khMarket),journal:history,orders,shelf:[],
      people:[{wish,stock:{},kits,gold,reserve:1000},{wish:{},stock,kits:[]}]}
    f.workPeriod(book,{...SAVE.soc,P:[]},(book.tick+1)*period,SAVE.chars)
    return globalThis.planned
  }
  const idle=Array.from({length:28},()=>({consumed:{}}))
  assert.equal(probe().box3,0)
  assert.equal(probe({wish:{box3:1}}).box3,1)
  assert.equal(probe({wish:{box3:1},stock:{box3:1}}).box3,0)
  assert.equal(probe({wish:{box3:1},kits:['box3']}).box3,0)
  assert.equal(probe({wish:{box3:1},gold:1000}).box3,0)
  for(const leader of [null,0]){
    const orders=[{owner:1,mat:'box3',qty:1,leader}]
    assert.equal(probe({wish:{box3:1},orders}).box3,0)
  }
  const stock={frame2:50}
  assert.equal(probe({stock,history:[{},...idle.slice(1)]}).frame2,undefined)
  assert.equal(probe({stock,history:idle}).frame2,0)
  assert.equal(probe({stock,history:[...idle.slice(1),{consumed:{frame2:60}}]}).frame2,undefined)
  if(khEco.get('craft').recipes.repairkit3?.repairMode){
    assert.equal(probe().repairkit3,0)
    assert.equal(probe({history:[{consumed:{repairkit3:1}}]}).repairkit3,6)
    assert.equal(probe({history:[{consumed:{repairkit3:28}}],stock:{repairkit3:5}}).repairkit3,7)
    assert.equal(probe({wish:{repairbot4:1},stock:{repairbot4:4}}).repairbot4,0)
  }
  console.log('按需排程通过 · 未装且付得起才备货，托管与在途抵扣，半成品按投料，缺历史分开处理')
  const lot=m.orders().find(o=>!o.gear)
  assert(m.trade(CH,{kind:'buy',id:lot.id}).ok);assert.equal(seen().length,0)
  const draft=clone(SAVE)
  assert(m.adjustResident(draft,0,{stock:{box3:1}}));assert(m.adjustResident(draft,0,{stock:{box3:-1}}))
  assert(!draft.khMarket.journal.some(r=>'consumed' in r))
  t+=period;assert(await m.prepare());assert.equal(seen().length,1)
  const first=clone(seen()[0])
  t+=27*period;assert(await m.prepare());assert.equal(seen().length,28)
  assert.deepEqual(history().at(-28),first);assert(seen().some(r=>Object.keys(r.consumed).length))
  const disk=khReadDisk(),before=JSON.stringify(SAVE.khMarket),write=khWriteDisk
  t+=period
  try{khWriteDisk=()=>false;assert(!await m.prepare())}finally{khWriteDisk=write}
  assert.equal(khReadDisk(),disk);assert.equal(JSON.stringify(SAVE.khMarket),before)
  assert(await m.prepare());assert.equal(seen().length,28)
  assert.equal(history().at(-29).at,first.at);assert(!('consumed' in history().at(-29)))
  assert.equal(history().at(-1).at,first.at+28*period)
  const after=khReadDisk()
  assert(m.validWorld(SAVE));assert(khCheckImport(JSON.parse(after)))
  loadGame();assert(await m.prepare());assert.equal(khReadDisk(),after)
  assert.deepEqual(seen(),JSON.parse(after).khMarket.journal.slice(-28))
  console.log('近七日耗用通过 · v1 缺字段、零耗用、成交和外部转移排除、坏值、跨第29期、断写重试与重读')
}
async function check(arg){
  let t=Date.UTC(2026,11,29,21)
  Date.now=()=>t;Math.random=MRND=mkRng(51273)
  if(arg.disk)localStorage.setItem(SAVE_KEY,arg.disk)
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK
  if(arg.disk)loadGame()
  else {assert(addChar(newChar('seal','human','mage','行商甲')));CH.gold=9999;socWorld()}
  const m=khEco.get('market'),f=globalThis.tradeProbe,id='mine4',period=21600000
  const clone=x=>JSON.parse(JSON.stringify(x))
  const run=a=>{const r=m.trade(CH,a);assert(r.ok,r.error);assert(m.validWorld(SAVE))}
  const cash=b=>b.people.reduce((s,p)=>s+p.gold+p.held,0)
  const startXP=SAVE.khMarket?.people.map(p=>p.xp)||[]
  if(arg.disk){
    const before=JSON.stringify(SAVE.khMarket)
    assert(m.validWorld(SAVE));assert(await m.prepare());assert.equal(JSON.stringify(SAVE.khMarket),before)
    run({kind:'refresh'})
    const lot=m.orders().find(o=>!o.gear&&Number.isInteger(o.owner))
    const owner=SAVE.khMarket.people[lot.owner],gold=owner.gold,profit=owner.profit
    run({kind:'buy',id:lot.id})
    const p=SAVE.khMarket.people[lot.owner]
    assert.equal(p.gold,gold+lot.buy-m.fee(lot.buy));assert.equal(p.profit,profit)
    assert.equal(p.recent[0][4],null)
    console.log('旧账迁入通过 · 未知进价不追认利润，旧寄售只入账一次')
  }else assert(await m.prepare())
  assert.equal(m.base(id),32)
  const person=()=>({stock:{},gold:1000,held:0,profit:0,pieces:[]})
  const people=[person(),person(),person()]
  const x={b:{people,orders:[],shelf:[],flow:f.newFlow(),seq:0,tax:0,turn:0,volume:0,sales:{}},me:CH,chars:[CH],now:t,w:SAVE.soc}
  const list=(i,n,price)=>f.startOrder(x,i,0,t,id,n,1,price)
  assert(f.alter(people[0],id,1))
  assert.equal(f.settle(x,list(0,1,40),t,1,true),'')
  const merchant=people[1]
  assert.equal(merchant.gold,960);assert.deepEqual(merchant.basis[id],[1,40])
  const unfilled=list(1,1,38)
  assert.equal(merchant.stock[id],undefined);assert.deepEqual(unfilled.basis,[1,40])
  assert.equal(f.settle(x,unfilled,t),'' );assert.deepEqual(merchant.basis[id],[1,40])
  assert.equal(merchant.gold,960);assert.equal(merchant.profit,0)
  assert.equal(f.experienceOf(merchant,id,t).risk,1)
  assert.equal(f.settle(x,list(1,1,38),t,2,true),'')
  assert.equal(merchant.gold,994);assert.equal(merchant.profit,-6);assert.equal(merchant.stock[id],undefined)
  assert.equal(x.b.tax,8);assert.equal(cash(x.b)+x.b.tax,3000)
  assert.deepEqual(merchant.recent[0],[t,id,1,34,-6]);assert.equal(f.experienceOf(merchant,id,t).risk,2)
  assert.equal(f.experienceOf(merchant,id,t+28*period).risk,0)
  assert.deepEqual(people[2].basis[id],[1,38])
  assert(f.alter(merchant,id,2,[2,81]));assert(f.alter(merchant,id,1,[1,30]))
  assert.deepEqual(f.takeStock(merchant,id,2),[2,74]);assert.deepEqual(f.takeStock(merchant,id,1),[1,37])
  assert(f.alter(merchant,id,3,[3,100]));assert.deepEqual(f.takeStock(merchant,id,1),[1,33])
  assert.deepEqual(f.takeStock(merchant,id,2),[2,67]);assert(!merchant.basis[id])
  const inventory=person()
  assert(f.alter(inventory,id,1,[1,40]));f.remember(inventory,t,id,-1,40)
  assert.equal(f.experienceOf(inventory,id,t+4*period).risk,1)
  assert.equal(f.experienceOf(inventory,id,t+28*period).risk,0)
  const unknown={stock:{mine4:2}}
  assert(f.alter(unknown,id,1,[1,40]));assert.deepEqual(f.takeStock(unknown,id,2),[0,0]);assert.deepEqual(f.takeStock(unknown,id,1),[1,40])
  console.log('实物寄售通过 · 40买入，流拍退回后38卖出扣4，余额1000→960→994，记亏6，余数随存货结清')
  const budget={left:50}
  assert.equal(f.budgetOrder(budget,40,8,9999),1)
  assert.equal(f.budgetOrder(budget,6,8,9999),1)
  assert.equal(f.budgetOrder(budget,3,8,0),0)
  assert.equal(f.budgetOrder(budget,5,8,8),0);assert.equal(budget.left,4)
  const peers={life:{kin:{edges:[{a:1,b:2,k:'friend',d:5},{a:1,b:3,k:'rift',d:5}]},events:[{i:3,t,kind:'loss'}]}}
  const signals=f.socialSignals(peers,[{guild:{mem:[{i:0,trust:45},{i:1,trust:80}]}}],t,5)
  assert.equal(signals.mood.get(0),-1);assert.equal(signals.mood.get(1),1);assert.equal(signals.mood.get(3),-1)
  const asks=[{owner:3,buy:10,qty:1},{owner:2,buy:11,qty:1}]
  f.preferPeer(asks,0,signals.friends.get(1));assert.equal(asks[0].owner,3)
  asks[0].buy=11;f.preferPeer(asks,0,signals.friends.get(1));assert.equal(asks[0].owner,2)
  const draft=clone(SAVE),member=draft.khMarket.people.findIndex(p=>p.basis||Object.keys(p.stock).length)
  const before=JSON.stringify(draft.khMarket)
  assert(!m.adjustResident(draft,member,{stock:{mine1:1,fish1:10000}}))
  assert.equal(JSON.stringify(draft.khMarket),before)
  for(const bad of [{basis:{mine4:[10000,1]}},{recent:[[t,id,1,8,9]]},{pieceCost:{'g-missing':9}}]){
    const broken=clone(SAVE)
    Object.assign(broken.khMarket.people[0],bad);assert.equal(m.validWorld(broken),false)
  }
  // 本时段已扣、还没记进流水的手续费要补回来再核对。
  const books=b=>cash(b)+b.flow.tax,oldCash=books(SAVE.khMarket)
  t+=3*86400000;assert(await m.prepare());assert(m.validWorld(SAVE));assert(khCheckImport(JSON.parse(khReadDisk())))
  const net=SAVE.khMarket.journal.slice(-12).reduce((a,r)=>a+r.earned-r.repair-r.wash-r.kit-r.other-r.tax,0)
  assert.equal(books(SAVE.khMarket)-oldCash,net)
  assert(globalThis.audited>0&&globalThis.salesChecked>0)
  assert(globalThis.jobsChecked>0&&globalThis.batchesChecked>0)
  for(const [i,p] of SAVE.khMarket.people.entries()){
    assert.equal(p.xp,Math.min(1000,(startXP[i]||0)+(globalThis.skillEarned[i]||0)))
  }
  console.log('生产排程通过 · 本职、等级、学图、材料、工时、工费与逐批熟练度',globalThis.jobsChecked,'个活动时段，完成',globalThis.batchesChecked,'批')
  console.log('居民间成交通过 · 全部来自货架，且至少先摆过一刻钟，逐单核对实付实收、卖方净利、买方存货成本，核对成交',globalThis.salesChecked)
  console.log('跨商品预算通过 · 50金先买40再买6，余4；同价熟人优先、心情、七日记忆、旧库存、坏账与三日余额通过；核对实际出价',globalThis.audited)
}
// 六个固定世界用于排程回归。额外跑 6×30 天，单独开启，日常回归仍只核对一轮。
async function productionSample(arg){
  Date.now=()=>Date.UTC(2026,11,29,0)+arg.offset;Math.random=MRND=mkRng(50136)
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK
  assert(addChar(newChar('seal','human','mage','独立观察')))
  const w=socWorld(),m=khEco.get('market')
  assert(await m.prepare());assert(m.validWorld(SAVE))
  const b=SAVE.khMarket
  assert.equal(b.people.length,230);assert.equal(b.journal.length,120)
  assert.equal(b.people.reduce((s,p)=>s+p.gold+p.held,0)+b.flow.tax,
    b.journal.reduce((s,r)=>s+r.earned-r.repair-r.wash-r.kit-r.other-r.tax,0))
  for(const [i,p] of b.people.entries())assert.equal(p.xp,Math.min(1000,globalThis.skillEarned[i]||0))
  arg.seed=w.seed
}
async function main(){
  const arg={}
  if(from)await require('./world-sandbox.cjs')(oldSave,arg,path.resolve(from))
  const stop=source.indexOf('async function run(){')
  const makeWorld=()=>new Function('require','__dirname','process',source.slice(0,stop)+'\nreturn {src,env,vm}')(require,__dirname,{argv:[process.execPath,__filename,file]})
  const {src,env,vm}=makeWorld()
  const expose="return {valid,open,trade,",entry='function consume(p,id,n){',audit='const plan={};\nif(make.length)'
  const before='if(buyer.gold<total-paid)return',sold='if(!hero(k))remember(buyer,t,o.mat,-o.qty,total);'
  const plan='report.active++',craft='let cost=extra*batch,known=true;',done='p.xp=Math.min(1000,p.xp+batch*r.xp)'
  for(const key of [expose,entry,audit,before,sold,plan,craft,done,'if(cost>gross-fee(gross))continue;','make.push([r,extra,n]);','finish(p,i);\n','groupRuns(w,b,crew);'])
    assert.equal(src.split(key).length,2,'探针位置变了 '+key)
  // 只有货架一条路。旧的私下撮合入口不能再出现。
  assert(!/gearExchange|gearStalls|function populate\(x\)/.test(src))
  const program=src.replace(expose,()=>'globalThis.tradeProbe={workPeriod,newFlow,settle,startOrder,alter,takeStock,remember,experienceOf,budgetOrder,socialSignals,preferPeer};'+expose)
    .replace(entry,key=>`globalThis.planned={...capacity};
      const usedCheck={}
      function tally(p,sign){
        for(const [id,n] of Object.entries(p.stock))
          if(!goods[id].legacy&&['made','part'].includes(goods[id].kind))usedCheck[id]=(usedCheck[id]||0)+sign*n
      }
    `+key)
    .replace('if(cost>gross-fee(gross))continue;',entry=>`{
      const copy={stock:{...p.stock},basis:{...p.basis}}
      let actual=0
      for(const [key,qty] of r.input){
        const part=takeStock(copy,key,qty)
        if(!part){actual=Infinity;break}
        actual+=part[1]+(qty-part[0])*reference(key,b)
      }
      assert.equal(cost,actual)
      globalThis.costChecks++
    }`+entry)
    .replace('make.push([r,extra,n]);',entry=>`{
      if(covered)assert(r.part&&n===1&&unfilled[r.id]>(spare[r.id]||0))
      if(r.repairMode||fixedTools.has(r.id))assert(quota>0&&n*r.out<quota+r.out)
    }`+entry)
    .replace(plan,()=>`{
      let time=0
      for(const [r,extra,n] of make){
        assert.equal(r.job,p.job)
        assert(r.t<=tier&&r.need<=p.xp&&(r.t===1||p.learned.includes(r.id)))
        assert.equal(extra,fixedTools.has(r.id)?base(r.id)/2:0)
        assert(Number.isInteger(n)&&n>0)
        time+=n*1.5
      }
      assert(time<=minutes-battle-gather)
      globalThis.jobsChecked++
    }`+plan)
    .replace('finish(p,i);\n',()=>'tally(p,1);finish(p,i);tally(p,-1);\n')
    .replace('groupRuns(w,b,crew);',key=>`
      for(const id in usedCheck)if(!usedCheck[id])delete usedCheck[id]
      assert.deepEqual(report.consumed,usedCheck)
      globalThis.usageChecked++
    `+key)
    .replace(craft,()=>`const wasGold=p.gold,wasXp=p.xp,output=countStock(p,r.id)
      const inputs=r.input.map(([id])=>countStock(p,id))
      assert(batch>0&&batch<=n&&batch*extra<=wasGold)
      `+craft)
    .replace(done,()=>done+`;
      assert.equal(p.gold,wasGold-extra*batch)
      assert.equal(p.xp,Math.min(1000,wasXp+batch*r.xp))
      assert.equal(countStock(p,r.id),output+batch*r.out)
      r.input.forEach(([id,q],j)=>assert.equal(countStock(p,id),inputs[j]-batch*q))
      globalThis.skillEarned[i]=(globalThis.skillEarned[i]||0)+batch*r.xp
      usedCheck[r.id]=(usedCheck[r.id]||0)+batch*r.out
      globalThis.outputByItem[r.id]=(globalThis.outputByItem[r.id]||0)+batch*r.out
      globalThis.batchesChecked+=batch;`)
    .replace(before,key=>`const watch=!hero(k)&&!hero(owner)&&!o.gear&&b.journal?{buyer:buyer.gold,seller:seller.gold,prior:seller.profit,had:(buyer.basis?.[o.mat]||[0,0]).slice()}:null;
      `+key)
    .replace(sold,()=>sold+`if(watch){
      const n=o.qty,basis=o.basis
      assert(o.from<t&&o.from%900000===0&&t%900000===0,'居民之间绕过了货架')
      assert.equal(buyer.gold,watch.buyer-total)
      assert.equal(seller.gold,watch.seller+total-cost)
      assert.deepEqual(buyer.basis[o.mat],[watch.had[0]+n,watch.had[1]+total])
      const margin=basis[0]?Math.floor((total-cost)*basis[0]/n)-basis[1]:null
      assert.equal(seller.recent[0][4],margin)
      assert.equal(seller.profit,Math.max(-100000,Math.min(100000,watch.prior+(margin??0))))
      globalThis.salesChecked++
    }`)
    .replace(audit,()=>`{
      let cost=0
      for(const id in caps){
        const n=p.wish[id]-countStock(p,id)-(pending[id]||0)
        assert(n>0);cost+=n*caps[id];globalThis.audited++
      }
      assert(cost<=Math.max(0,p.gold-reserve))
    }`+audit)
  async function trial(context,test,state){
    Object.assign(context,{costChecks:0,usageChecked:0,skillEarned:[],outputByItem:{},jobsChecked:0,batchesChecked:0,audited:0,salesChecked:0})
    const script=program.replace('/* party05-end */',()=>';globalThis.sample=('+test.toString()+');')
    vm.runInNewContext(script,context,{timeout:35000,filename:'eco01-trader'})
    await context.sample(state)
  }
  await trial(env,check,arg)
  assert(env.usageChecked>=12)
  const journalFrom=process.argv.find(k=>k.startsWith('--journal-from='))?.split('=')[1]
  const old={}
  if(journalFrom)await require('./world-sandbox.cjs')(journalSeed,old,path.resolve(journalFrom))
  await trial(makeWorld().env,journalCases,old)
  if(process.argv.includes('--six')){
    const keys=['roast3','steam3','box3','cold4','soup4','banquet4']
    const seeds=new Set(),sums=keys.map(()=>0)
    let costChecks=0
    for(const offset of [0,7139,16831,31837,57839,87719]){
      // 每轮重建环境，保留同一组初始条件，不写档给下一个世界。
      const next=makeWorld().env,row={offset}
      await trial(next,productionSample,row)
      assert.equal(next.usageChecked,120);costChecks+=next.costChecks
      assert(!seeds.has(row.seed));seeds.add(row.seed)
      keys.forEach((id,j)=>{sums[j]+=next.outputByItem[id]||0})
    }
    assert(costChecks>0,'未覆盖缺料时的半成品实耗成本复核')
    console.log('半成品短缺时对照真实库存扣料成本',costChecks,'次')
    for(const [j,id] of keys.entries())assert(sums[j]>0,id+' 六个世界均未制作')
    console.log('六世界各 30 天资金与熟练度核对通过，烹饪产量',keys.map((id,j)=>id+' '+sums[j]).join('，'))
  }
}
main().catch(e=>{console.error(e.stack.slice(0,750));process.exitCode=1})
