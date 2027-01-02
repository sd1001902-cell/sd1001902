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
  const copy=x=>JSON.parse(JSON.stringify(x)),book=()=>m.gearSnapshot(CH)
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
  // 居民先摆手里最好的，架上应当有成批的蓝装。取一件满级能穿的验证成交与税费。
  const grades=book().offers.map(o=>ITEM[o.piece.id].q)
  assert(grades.length>30&&grades.length<=100&&grades.filter(q=>q>1).length>=10,JSON.stringify(grades))
  for(const o of book().offers)assert(o.end>now&&o.end-o.at===43200000)
  const lot=copy(book().offers.filter(o=>ITEM[o.piece.id].q===2&&o.price<5000).sort((x,y)=>y.price-x.price)[0]),uid=lot.piece.uid,prior=CH.gold
  fail('buy',uid);CH.gold=0;reject('buy',uid);CH.gold=prior
  ok('buy',uid);assert.equal(CH.gold,prior-lot.price);reject('buy',uid)
  reload();assert.deepEqual(g.find(CH,uid),lot.piece);assert(!book().offers.some(o=>o.piece.uid===uid))
  const bound=g.equipped(CH)[0];reject('sell',bound.uid,1)
  const same=g.create(CH,lot.piece.id,{gearSource:'wild'})
  same.dur=73;same.wearMs=12781;assert(g.put(CH,same))
  const id=same.uid;reject('sell',id,0);fail('sell',id,900000)
  ok('sell',id,900000);assert(!g.find(CH,id));assert(g.find(CH,uid));reload()
  const bad=copy(SAVE);bad.khMarket.orders.find(o=>o.gear?.uid===id).gear.bound=true;assert(!m.validGearSave(bad))
  const dupe=copy(SAVE);dupe.khMarket.orders.find(o=>o.gear?.uid===id).gear=copy(lot.piece);assert(!m.validGearSave(dupe))
  fail('cancel',id);ok('cancel',id);reject('cancel',id);assert.deepEqual(g.find(CH,id),same)
  ok('sell',id,900000)
  while(CH.bag.length<khBagCap(CH))assert(g.put(CH,g.create(CH,lot.piece.id,{gearSource:'wild'})))
  now+=31*60000;ok();assert(book().orders[0].end>now,'新单不应半小时就流拍')
  now+=43200000;ok();reload();assert(book().orders.some(o=>o.piece.uid===id))
  const blocked=khReadDisk()
  assert(await m.prepare());assert.equal(khReadDisk(),blocked)
  assert(g.take(CH,uid));fail('refresh');assert(await m.prepare())
  assert.deepEqual(g.find(CH,id),same);assert.equal(book().orders.length,0)
  reload()
  assert.deepEqual(g.find(CH,id),same);assert.equal(book().orders.length,0)
  assert.equal(book().log.filter(o=>o.kind==='expire').length,1)
  // 居民只买自己用得上的。拿一件满级前后都想要的野外紫装来卖，半天内应当有人按一口价买走。
  const hot=g.create(CH,'rare6_e_mafu',{gearSource:'wild'}),before=CH.gold,price=300
  assert(g.take(CH,CH.khGear.bag.find(p=>p.uid!==id).uid));assert(g.put(CH,hot))
  ok('sell',hot.uid,price)
  assert(book().orders[0].shared,'新单由共享市场托管')
  now+=16*60000;fail('refresh');ok()
  for(let k=0;k<48&&book().orders.length;k++){now+=900000;ok()}
  reload()
  assert.equal(CH.gold,before+price-Math.min(price-1,Math.ceil(price/10)))
  assert.equal(book().log.filter(o=>o.kind==='sold').length,1);assert(!g.find(CH,hot.uid))
  const buyer=SAVE.khMarket.people.findIndex(p=>p.pieces.some(g=>g.uid===hot.uid)||Object.values(p.worn||{}).some(g=>g.uid===hot.uid)||m.orders().some(o=>o.gear?.uid===hot.uid&&o.owner===SAVE.khMarket.people.indexOf(p)))
  assert(buyer>=0);assert(SAVE.khMarket.people[buyer].recent.some(r=>r[1]==='@gear'&&r[2]===-1&&r[3]===price),'买家应按一口价付款')
  const settled=JSON.stringify([CH.gold,book()])
  now-=86400000;ok();assert.equal(JSON.stringify([CH.gold,book()]),settled)
  // 同档换角色买入只交付这件，旧确认、退款和改价均不能重放。
  now+=86400000;ok()
  const fresh=g.create(CH,lot.piece.id,{gearSource:'wild'});fresh.dur=57;fresh.wearMs=832
  assert(g.put(CH,fresh));const seller=CH,paid=seller.gold
  ok('sell',fresh.uid,99);assert(!m.canDelete(seller));reject('buy',fresh.uid)
  assert(addChar(newChar('seal','human','mage','临时装备乙')));CH.gold=1000;ok()
  assert(book().offers.some(o=>o.piece.uid===fresh.uid&&o.price===99))
  fail('buy',fresh.uid);ok('buy',fresh.uid);reject('buy',fresh.uid)
  assert.deepEqual(g.find(CH,fresh.uid),fresh);assert.equal(CH.gold,901);assert.equal(seller.gold,paid+89)
  assert(m.canDelete(seller));assert(!g.find(seller,fresh.uid))
  reload();assert.deepEqual(g.find(CH,fresh.uid),fresh)
  const other=SAVE.chars[0];assert(m.transfer(CH,other.id,{gear:fresh.uid}).ok)
  assert(!g.find(CH,fresh.uid));assert.deepEqual(g.find(other,fresh.uid),fresh)
  console.log('装备行实物通过',ITEM[lot.piece.id].n,'购入',lot.price,'成交',price ,'实收',paid-before,'款物、重进、失败回滚、同款、绑定、满包退回、回拨均通过')
}
// 加 --from=旧版入口 时加查旧档与隔日续算。只在测试 VM 内可见内部函数。
async function outfitCases(){
  const fs=require('node:fs'),path=require('node:path')
  const dir=__dirname
  const source=fs.readFileSync(path.join(dir,'world-journey.cjs'),'utf8')
  const stop=source.indexOf('async function run(){')
  async function run(file,fn,a,test=false){
   const {src,env,vm}=new Function('require','__dirname','process',source.slice(0,stop)+'\nreturn {src,env,vm}')(require,dir,{argv:[process.execPath,__filename,path.resolve(file)]})
   const mark='return {valid,open,trade,'
   const probe='globalThis.qa={offerGear,beginDay,washLimit,income,tuneResident,taskList,taste,reviewGoal,wearResidentGear,rollStat,wearing,natural,workPeriod,dualStats,callersFor};'
   if(!src.includes(mark))throw Error('未找到市场')
   const target=test?src.replace(mark,()=>probe+mark):src
   vm.runInNewContext(target.replace('/* party05-end */',()=>';globalThis.test=('+fn.toString()+');'),env,{timeout:35000})
   await env.test(a)
  }
  async function old(a){
   Date.now=()=>Date.UTC(2026,11,29,21);Math.random=MRND=mkRng(51273)
   boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK
   assert(addChar(newChar('seal','human','mage','旧档试衣')));CH.lv=40;socWorld()
   assert(await khEco.get('market').prepare())
   a.disk=khReadDisk()
  }
  async function migration(a){
   let t=Date.UTC(2026,11,29,21)
   Date.now=()=>t;Math.random=MRND=mkRng(51273)
   localStorage.setItem(SAVE_KEY,a.disk);boot();SND_ON=false;FDT=TICK
   const m=khEco.get('market'),clone=x=>JSON.parse(JSON.stringify(x))
   const loaded=JSON.parse(a.disk)
   assert(khCheckImport(loaded)&&m.validWorld(loaded));loadGame()
   const b=SAVE.khMarket,w=SAVE.soc
   assert(b.people.length===230)
   const i=b.people.findIndex((v,i)=>v.gear.length&&w.P[i].L>=40)
   assert(i>=0)
   const p=clone(b.people[i]),person=w.P[i],gear=p.gear.slice(),pref=qa.taste(person,b.seed)
   const slots=Object.values(qa.natural(person,40)).filter(id=>id&&qa.dualStats(ITEM[id],pref.ti))
   assert(slots.length)
   qa.taskList(p,person,40,b)
   assert.deepEqual(slots.slice(0,gear.length).map(id=>p.tuned[id]).concat(p.gear),gear)
   const k=clone(p);qa.taskList(k,person,40,b);assert.deepEqual(k,p)
   const before=JSON.stringify(b)
   t+=86400000
   const write=khWriteDisk;khWriteDisk=()=>false
   try{assert(!await m.prepare())}finally{khWriteDisk=write}
   assert.equal(JSON.stringify(SAVE.khMarket),before)
   assert(await m.prepare());const disk=khReadDisk()
   assert(khCheckImport(JSON.parse(disk)));loadGame()
   assert(m.validWorld(SAVE));assert(await m.prepare());assert.equal(khReadDisk(),disk)
   console.log('旧档 230 人、绿字',gear.length,'组按序保留、隔日断写、续算与重读通过')
  }
  async function suit(a){
   let t=Date.UTC(2026,11,29,21)
   Date.now=()=>t;Math.random=MRND=mkRng(51273)
   boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK
   assert(addChar(newChar('seal','human','mage','市集试衣')));CH.lv=40;CH.gold=10000
   const w=socWorld(),m=khEco.get('market'),g=khGearTrade,clone=v=>JSON.parse(JSON.stringify(v))
   assert(await m.prepare());assert(m.validWorld(SAVE))
   const b=SAVE.khMarket
   // 固定一名本时段稍后会来看装备的买家和一件野外精英紫装，其余人没有可花余额。游戏不注入测试货品。
   for(const v of b.people)v.gold=v.reserve
   const piece=g.create(CH,'rare6_e_mafu',{gearSource:'wild'})
   piece.roll=[76,77];piece.wearMs=5000;piece.dur=93
   const worth=g.info(piece).price,first=Math.floor(t/900000)%24
   const coming=qa.callersFor(b,w,b.tick).slice(first+1,24).flat().filter(v=>v.gear).map(v=>w.P[v.i])
   const person=coming.find(z=>{
     const v=b.people[z.i],lv=socLv(w,z,t),offer=lv>=38&&z.f===CH.fac&&!v.pieces.some(x=>x.id===piece.id)&&qa.offerGear(z,{...v,gold:100000,goal:95},piece,worth,b.seed,lv)
     return offer&&offer.cap>=300&&lv===v.out.lv&&lv<40
   })
   assert(person,'本时段没有合适的买家')
   const i=person.i,lv=socLv(w,person,t),p=b.people[i],until=t+(24-first)*900000
   // 只看装备这一笔，不让他顺手买别的。
   p.gold=100000;p.role=0;p.goal=95;delete p.plan
   const offer=qa.offerGear(person,p,piece,worth,b.seed,lv)
   assert(offer&&offer.cap>=300)
   const {slot}=offer,uid=piece.uid,price=300
   assert(!qa.offerGear(person,{...p,gold:p.reserve},piece,worth,b.seed,lv))
   assert(!qa.offerGear(person,p,piece,worth,b.seed,1))
   assert(qa.offerGear(person,p,{...piece,dur:100},worth,b.seed,lv).cap>offer.cap)
   g.ensure(CH);assert(g.put(CH,piece))
   const call=(kind='refresh')=>m.gearTrade(CH,{kind,uid,price,seq:m.gearSnapshot(CH).seq})
   const gold=CH.gold,bank=p.gold,tax=b.tax
   assert(call('sell').ok);assert(!g.find(CH,uid))
   const old=SAVE.khMarket,stored=khReadDisk(),write=khWriteDisk
   t+=16*60000;khWriteDisk=()=>false
   try{assert(!call().ok)}finally{khWriteDisk=write}
   assert(SAVE.khMarket===old&&khReadDisk()===stored&&CH.gold===gold)
   assert(m.gearSnapshot(CH).orders.some(o=>o.piece.uid===uid))
   const result=call();assert(result.ok,JSON.stringify(result))
   while(m.gearSnapshot(CH).orders.length&&t+900000<until){t+=900000;assert(call().ok)}
   const saved=()=>SAVE.khMarket.people[i]
   assert(saved().worn?.[slot]?.uid===uid,'到手装备未实穿')
   assert.equal(saved().gold,bank-price);assert.equal(CH.gold,gold+270);assert(SAVE.khMarket.tax-tax>=30)
   assert(!saved().pieces.some(x=>x.uid===uid)&&!saved().pieceCost?.[uid])
   const view=()=>m.dress(person,socEq(person,lv),lv)
   assert(view().eq[slot]===piece.id&&view().pieces[slot].bound&&!g.valid(view().pieces[slot]))
   const read=view();read.pieces[slot].roll[0]=100;assert.equal(view().pieces[slot].roll[0],76)
   assert(call().ok);assert.equal(saved().gold,bank-price);assert.equal(CH.gold,gold+270)
   assert(m.validWorld(SAVE));assert(m.validWorld(JSON.parse(khReadDisk())))
   assert.equal(JSON.parse(khReadDisk()).khMarket.people[i].worn[slot].uid,uid)
   const bad=clone(SAVE),who=bad.khMarket.people[i],item=who.worn[slot]
   who.pieces.push({...item,bound:false})
   assert(!m.validWorld(bad));who.pieces.pop();item.bound=false;assert(!m.validWorld(bad))
   item.bound=true;item.roll[0]=101;assert(!m.validWorld(bad));item.roll[0]=76;assert(m.validWorld(bad))
   who.intent.days=Array(8).fill(0);assert(!m.validWorld(bad))
   console.log('野外紫装',piece.id,'提升',Math.round(offer.gain*100)+'%','个人限价',offer.cap,'成交',price,'居民',bank,saved().gold,'卖家',gold,CH.gold,'税',SAVE.khMarket.tax-tax,'唯一绑定、断写、重读通过')
   const repair=khEco.get('repair')
   if(repair?.marketWear){
     assert.equal(person.f,CH.fac)
     const craft=khEco.get('craft')
     assert(khEco.tx(CH,d=>craft.changeStock(d,'repairbot4',1)))
     G=newDungeon(charStats(CH),'ruins',7812,{})
     const u=G.party.find(z=>z.kind==='bot')
     Object.assign(u,{cls:person.c,name:person.n,race:person.r,soc:i,lv,fac:person.f,gear:{eq:khGuildStarter(person,lv)}})
     khGuildBind(u);assert.equal(u.gear.eq[slot],piece.id)
     const cash=saved().gold
     assert.equal(repair.quoteResident(i).min,93)
     repair.death(G,u);assert.equal(repair.quoteResident(i).min,87)
     assert.equal(view().pieces[slot].dur,87)
     assert(repair.placeRobot())
     const fee=repair.quoteResident(i).cost
     khWriteDisk=()=>false
     try{assert(!repair.repairResident(i))}finally{khWriteDisk=write}
     assert.equal(saved().gold,cash);assert.equal(repair.quoteResident(i).min,87)
     assert(repair.repairResident(i));assert.equal(repair.quoteResident(i).cost,0)
     assert.equal(saved().gold,cash-fee);assert.equal(view().pieces[slot].dur,100)
     G=null;assert(call().ok)
     assert.equal(saved().worn[slot].dur,100);assert.equal(saved().worn[slot].uid,uid)
     console.log('实战穿戴、死亡扣6点、机器人维修、断写回滚、市场重读',cash,cash-fee)
   }
   const day=socDayN(t),q=clone(saved()),rep={wash:0,repair:0}
   q.worn[slot].dur=93;q.gold=bank-price;q.wear=0
   qa.wearResidentGear(q,person,0,lv,false,4,rep)
   assert.equal(rep.repair,17);assert.equal(q.gold,bank-price-17);assert.equal(q.worn[slot].dur,100)
   assert.equal(q.worn[slot].wearMs,5000);assert.equal(q.worn[slot].uid,uid)
   const poor=clone(q);poor.gold=0
   qa.wearResidentGear(poor,person,3,lv,true,4,rep)
   assert.equal(poor.worn[slot].dur,93);assert.equal(poor.worn[slot].wearMs,20000);assert.equal(rep.repair,17)
   q.tuned={};for(const id of Object.values(socEq(person,lv)))if(ITEM[id]?.q>=2&&khGearDual(ITEM[id]))q.tuned[id]=[100,100]
   const roll=q.worn[slot].roll;roll[0]=100;roll[1]=60;q.intent={cash:q.gold,limit:1500,wait:day,days:[],review:day};q.spent=0;q.washDay=day
   const bb=SAVE.khMarket,start=q.gold
   qa.tuneResident(q,person,lv,bb,day,false,0,rep)
   assert.equal(rep.wash,1500);assert.equal(roll[0],100);assert.equal(q.gold,start-1500)
   assert.equal(q.worn[slot].uid,uid)
   qa.tuneResident(q,person,lv,bb,day,false,0,rep);assert.equal(rep.wash,1500)
   q.gold+=3200;q.held+=200;q.gold-=200
   qa.beginDay(q,day+1);assert.equal(q.intent.days.at(-1),3200)
   const draft={khMarket:bb,soc:w},v=bb.people[i],anchor=v.intent.cash
   assert(m.adjustResident(draft,i,{gold:320}));assert.equal(draft.khMarket.people[i].intent.cash,anchor+320)
   assert(v.intent.cash===anchor)
   console.log('原件修好',rep.repair,'锁洗',rep.wash,'品质',roll,'日结已排除洗练与冻结担保')
   const habit=qa.taste(person,b.seed),high={...q,gold:q.reserve+180000,intent:{...q.intent,days:Array(7).fill(12000)}}
   const cash=qa.washLimit(high,{...habit,style:4},{rank:1.6},false,0)
   assert.equal(cash,27648)
   const low={...q,gold:q.reserve+10000,intent:{...q.intent,days:Array(7).fill(3000)}}
   assert.equal(qa.washLimit(low,{...habit,style:1},{rank:.7},false,0),833)
   assert.equal(qa.washLimit({...low,gold:q.reserve},habit,{rank:1},false,0),0)
   q.goal=70;q.intent.review=day+1
   qa.reviewGoal(q,person,bb,w,day+1,true,null,1);assert.equal(q.goal,72)
   qa.reviewGoal(q,person,bb,w,day+7,true,null,1);assert.equal(q.goal,72)
   q.goal=100;q.gold=1
   qa.reviewGoal(q,person,bb,w,day+8,false,null,-1);assert.equal(q.goal,98)
   assert.equal(roll[0],100)
   const all=new Set(w.P.map(z=>qa.taste(z,b.seed).style));assert.equal(all.size,6)
   const t0={...q,goal:90,intent:{...q.intent,review:day,days:Array(7).fill(14000)},gold:800000}
   const t1={...t0,intent:{...t0.intent,days:Array(7).fill(-8000)},gold:0}
   const vet=w.P.find(z=>z.p===4)
   qa.reviewGoal(t0,vet,b,w,day,true,null,1);qa.reviewGoal(t1,vet,b,w,day,false,null,-1)
   assert(t0.goal>t1.goal)
   const fresh={...high,fresh:uid}
   assert(qa.washLimit(fresh,habit,{rank:1,uid},false,0)>qa.washLimit(high,habit,{rank:1,uid},false,0))
   const spent=clone(SAVE),sp=spent.khMarket.people[i]
   sp.intent.limit=27648;sp.spent=26400;assert(m.validWorld(spent))
   sp.spent=27649;assert(!m.validWorld(spent))
   const R=socR(b.seed,8822),n=new Set(Array.from({length:2000},()=>qa.rollStat(R)))
   assert.equal(n.size,41);assert.equal(Math.min(...n),60);assert.equal(Math.max(...n),100)
   console.log('预算 833 /',cash,'每周目标 ±2、锁定、独立取值 60–100 通过')
   // 另设富裕居民样本，避免把过渡装预算不足或随机保留原值误判成洗练失败。
   assert(m.adjustResident(SAVE,i,{gold:250000}))
   const startAt=t
   let hit=false
   for(let d=1;d<=10;d++){
     t=startAt+d*86400000
     assert(await m.prepare())
     const now=saved().worn[slot]
     assert(now.uid===uid&&now.bound)
     assert.equal(now.dur,100);assert(saved().spent<=(saved().intent.limit||0))
     if(now.roll[0]!==76||now.roll[1]!==77){
       hit=true
       console.log('整档自然续算',d,'天，同一实物品质变为',now.roll,'耐久',now.dur,'钱包',saved().gold)
       break
     }
   }
   assert(hit,'续算未洗到已购装备')
   const stamp=khReadDisk()
   loadGame();assert(m.validWorld(SAVE));assert(await m.prepare())
   assert.equal(khReadDisk(),stamp)
   assert.equal(saved().worn[slot].uid,uid)
  }
  const from=process.argv.find(k=>k.startsWith('--from='))?.slice(7)
  const a={}
  await run(file,suit,a,true)
  if(from){await run(from,old,a);await run(file,migration,a,true)}
}
require('./world-sandbox.cjs')(run,{},file).then(outfitCases).catch(e=>{console.error(e.stack.slice(0,650));process.exitCode=1})
