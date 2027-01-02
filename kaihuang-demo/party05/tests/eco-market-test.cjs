'use strict';
process.env.TZ='UTC';
// node tests/eco-market-test.cjs index.html [--browser=独立临时目录]。正式入口，独立内存角色，不访问中转服务。
const fs=require('node:fs'),path=require('node:path'),{Script}=require('node:vm'),check=require('node:assert/strict');
const file=path.resolve(process.argv[2]||'index.html'),html=fs.readFileSync(file,'utf8'),marker='/* party05-end */';
const js=html.match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check(js);
// 单组版没有图纸模块时，仅在测试内补足接口。合入副职业版后直接使用正式目录、库存与校验。
function marketPlansFixture(){
  if(khEco.get('plans'))return '正式图纸';
  const craft=khEco.get('craft'),catalog=Object.create(null);
  for(const r of Object.values(craft.recipes)){
    if(r.t<2)continue;
    const id='plan-'+r.id;
    catalog[id]={id,recipe:r.id,job:r.job,tier:r.t,name:craft.grades[r.t-1]+r.name+'图纸',
      price:[0,0,100,500,1500][r.t],skill:'plan',detail:'学习后可制作'+r.name,
      icon:()=>'<svg viewBox="0 0 32 32" width="32" height="32"><path d="M7 5H26L23 27H4Z" fill="#dbbb85"/><path d="M10 10H21M9 14H20M8 18H17" stroke="#725637" stroke-width="2"/></svg>'};
  }
  const gather=khEco.get('gather'),valid=gather.valid;
  gather.valid=({plans,...rest})=>valid(rest)&&(plans===undefined||Object.entries(plans).every(([k,n])=>
    catalog[k]&&Number.isInteger(n)&&n>0&&n<=9999));
  const count=(d,id)=>d.gather.plans?.[id]||0;
  function change(d,id,delta){
    const n=count(d,id)+delta;
    if(!catalog[id]||!Number.isInteger(n)||n<0||n>9999)return false;
    const b=d.gather.plans??={};
    if(n)b[id]=n;else delete b[id];
    return true;
  }
  khEco.add('plans',{catalog,count,change});
  khEco.get('market').addPlans(Object.values(catalog));
  return '图纸接口替身';
}
function* trial(){
  const base=new Date(2026,11,29,21,0,0).getTime(),min=60000;
  let now=base;
  Date.now=()=>now;
  loadGame();SND_ON=false;
  const api=khEco.get('market'),snd=[];
  if(!khEco.get('sound'))khEco.add('sound',{play:key=>snd.push(key)});
  const role=name=>{check(addChar(newChar('seal','human','mage',name)));CH.gold=5000};
  role('临甲');role('临乙');
  check(!CH.khEco&&api.valid({})&&!api.valid(null));
  const ch0=SAVE.chars[0],w=socWorld();
  check(w.P.length>100);
  const clone=x=>JSON.parse(JSON.stringify(x)),m=()=>CH.khEco.market;
  const call=a=>api.trade(CH,a);
  const run=a=>{const r=call(a);check(r.ok,JSON.stringify([a,r]));check(api.valid(m()));return r};
  const snapshot=()=>JSON.stringify([CH.gold,CH.khEco,CH.pot,CH.bag]);
  function reject(a){
    const before=snapshot(),disk=khReadDisk(),n=snd.length;
    check(!call(a).ok,JSON.stringify(a));
    check.equal(snapshot(),before);check.equal(khReadDisk(),disk);check.equal(snd.length,n);
  }
  function mats(mat,n){check(khEco.tx(CH,d=>khEco.change(d,mat,n)))}
  function restart(){check(khCheckImport(JSON.parse(khReadDisk())));loadGame();check(api.valid(m()))}
  const before=JSON.stringify(w);
  const roll=Math.random,rnd=SOC.rnd;
  Math.random=SOC.rnd=()=>{throw Error('不应动用游戏随机数')};
  run();
  check.equal(JSON.stringify(w),before);
  yield '首次开市';
  const first=snapshot(),offers=m().orders;
  const rawOffers=orders=>orders.filter(o=>khEco.catalog[o.mat]);
  const madeOffers=orders=>orders.filter(o=>khEco.get('craft').recipes[o.mat]);
  // 每种原料最多 9 组、每组最多 20 件，零件和成品每种最多 6 组，图纸每种最多 2 张。
  const onShelf=orders=>{
    const kinds={};
    for(const o of orders)if(o.seller){
      (kinds[o.mat]??=[]).push(o);
      check(o.end>now&&o.end-o.from<=12*60*min&&o.start<o.buy);
      check(o.qty>=1&&o.qty<=(khEco.catalog[o.mat]?20:khEco.get('craft').recipes[o.mat]?10:1));
    }
    for(const [id,lots] of Object.entries(kinds))check(lots.length<=(khEco.catalog[id]?9:khEco.get('craft').recipes[id]?6:2),id);
  };
  onShelf(offers);
  check(rawOffers(offers).length>60);check(madeOffers(offers).length>20);
  check(new Set(rawOffers(offers).map(o=>o.mat)).size>=16);
  check(offers.some(o=>o.qty>=10));
  let today=0;
  for(const o of offers)if(socDayN(o.from)===w.d){
    check(socOnline(w,w.P.find(p=>p.n===o.seller),o.from),'上架时卖家不在线');today++
  }
  check(today>50);
  run();check.equal(snapshot(),first);
  Math.random=roll;SOC.rnd=rnd;
  restart();run();check.equal(snapshot(),first);
  check(!api.trade(ch0).ok&&!ch0.khEco);
  const live=()=>m().orders.find(o=>o.from===base&&o.buy>o.start+1&&khEco.catalog[o.mat]);
  const lot=live(),buy={kind:'buy',id:lot.id},bid={kind:'bid',id:lot.id,limit:lot.start};
  reject({...buy,id:'1'});reject({kind:'cancel',id:lot.id});
  for(const limit of [0,lot.buy,1.5,-1,NaN,'2',lot.start-1])reject({...bid,limit});
  CH.gold=0;reject(bid);reject(buy);CH.gold=5000;
  const write=khWriteDisk;khWriteDisk=()=>false;
  try{reject(bid);reject(buy)}finally{khWriteDisk=write}
  run(bid);check.equal(CH.gold,5000-lot.start);reject(bid);
  restart();run(buy);check.equal(CH.gold,5000-lot.buy);check.equal(CH.khEco.mats[lot.mat],lot.qty);
  reject(buy);restart();run();reject(buy);
  check.equal(m().log[0].kind,'buy');
  check(!m().orders.some(o=>o.id===lot.id));
  const mine=()=>m().orders.find(o=>o.id===-m().seq);
  const sell=(qty=3,start=6,buy=10)=>({kind:'sell',mat:'mine1',qty,start,buy,seq:m().seq});
  mats('mine1',100);
  const initial=CH.khEco.mats.mine1;
  for(const mat of ['__proto__','constructor','w_sword','mine5','mine1 ',['mine1']])reject({...sell(),mat});
  for(const a of [sell(0),sell(100),sell(1.1),sell(3,0),sell(3,5,5),sell(3,9,8),sell(3,10,1e6)])reject(a);
  const ask=sell();
  khWriteDisk=()=>false;try{reject(ask)}finally{khWriteDisk=write}
  run(ask);reject(ask);
  const own=mine().id;
  check.equal(CH.khEco.mats.mine1,initial-3);
  reject({...buy,id:own});reject({...bid,id:own});
  run({kind:'cancel',id:own});reject({kind:'cancel',id:own});
  check.equal(CH.khEco.mats.mine1,initial);

  // 覆盖报价边界。只在测试角色上固定报价，以便检验同价先到、主动超价、竞拍差价与卖家手续费。
  // 用旧档格式签发测试凭据。旧订单的限价序列只存在个人账，不能伪写共享订单的报价。
  function oldOffer(mat,slot=1){
    const sheet=mat.startsWith('plan-');
    const id=(sheet?500000000000:0)+Math.floor(now/(15*min))*(sheet?4:12)+slot;
    const o={id,mat,qty:1,start:2,buy:20,seller:'旧摊主',from:now,bids:[],limit:0,placed:0,hold:0};
    m().orders.unshift(o);return o
  }
  function plan(id,offers){
    const o=m().orders.find(x=>x.id===id);
    if(o.shared){
      check(!o.seller&&!o.top);
      SAVE.khMarket.orders=SAVE.khMarket.orders.filter(v=>v.id!==o.shared);
      for(const c of SAVE.chars)if(c!==CH&&c.khEco?.market.orders)c.khEco.market.orders=c.khEco.market.orders.filter(v=>v.shared!==o.shared);
      delete o.shared;delete o.top;delete o.second;delete o.by;delete o.end;o.placed=0;o.limit=0;
    }
    o.bids=offers.map(([at,cap],i)=>({at:o.from+at*min,cap,by:'试客'+i}));
    check(api.valid(m()));
    return o;
  }
  const auctions=[1,2,3,4].map(i=>oldOffer('mine'+i,i));
  check.equal(auctions.length,4);
  for(const o of auctions){o.bids=[];o.start=2;o.buy=20}
  const [winner,out,tie,early]=auctions.map(o=>o.id);
  const awarded=plan(winner,[[7,5]]);
  plan(out,[[5,10]]);plan(tie,[[4,6]]);plan(early,[[3,20]]);
  const offer=(id,limit)=>({kind:'bid',id,limit});
  const gold=CH.gold;
  run(offer(winner,13));run(offer(out,6));run(offer(early,9));
  check.equal(CH.gold,gold-28);
  const seller=(start,buy,offers)=>{run(sell(1,start,buy));plan(mine().id,offers);return mine().id};
  const sold=seller(21,80,[[3,40]]),unsold=seller(999,1000,[]);
  seller(1,10,[[3,1]]);seller(9,30,[[9,30]]);
  const blocked=seller(100,110,[]);
  check.equal(CH.khEco.mats.mine1,initial-5);
  check(saveGame());restart();
  now+=4*min;run();
  check.equal(CH.gold,gold-19);
  reject({kind:'cancel',id:sold});
  run(offer(tie,6));check.equal(CH.gold,gold-19); // 模拟玩家先报同价
  check.equal(m().log[0].refund,6);
  now+=min;run();check.equal(CH.gold,gold-13);
  check.equal(m().log.find(r=>r.id===out).refund,6);
  run(offer(out,11));check.equal(CH.gold,gold-24);
  const expected=clone(CH.khEco.mats);
  for(const x of [awarded,auctions[1]])expected[x.mat]=(expected[x.mat]||0)+x.qty;
  expected.mine1+=2;
  // 旧档与坏档。既校验模块，也走正式整档导入。
  const dirty=fn=>{
    const data=clone(SAVE),book=data.chars[data.cur].khEco.market;
    fn(book,book.orders.find(o=>o.hold));
    check(!api.valid(book));check.throws(()=>khCheckImport(data),/市集/);
  };
  dirty((b,o)=>o.hold++);dirty((b,o)=>o.limit=o.buy);dirty((b,o)=>o.placed=b.at+1);
  dirty((b,o)=>o.mat='w_sword');dirty((b,o)=>o.seller='');dirty((b,o)=>o.qty=0);
  dirty((b,o)=>b.orders.push(o));dirty((b,o)=>o.bids[0].at=o.from);
  dirty((b,o)=>o.bids[0].by=o.seller);dirty((b,o)=>o.bids[0].cap=-1);
  dirty(b=>b.log[0].kind='gold');dirty(b=>b.log=Array(49).fill(b.log[0]));
  dirty(b=>b.at=-1);dirty(b=>b.seq=0);dirty(b=>b.credit=10000);
  restart();
  const offline=clone(SAVE);
  const restore=data=>{SAVE=clone(data);CH=SAVE.chars[SAVE.cur]};
  // 比较真人到手的钱物、担保、日期和成交记录，跳开的时段不生成无人浏览的短时摊位。
  const receipts=()=>JSON.stringify([CH.gold,{...CH.khEco,market:{...m(),orders:m().orders.filter(o=>!o.seller||o.hold)}},CH.bag]);
  // 同一成交分多次打开或一次离线补算，物品、款项、报价与成交时刻一致。
  for(const minute of [7,9,15,26,30,45]){now=base+minute*min;run()}
  const walked=receipts();
  restore(offline);
  reject({kind:'buy',id:winner});
  run();check.equal(receipts(),walked);
  restore(offline);
  now=base+3*86400000;
  const beforeFail=snapshot();
  khWriteDisk=()=>false;try{reject()}finally{khWriteDisk=write}
  check.equal(snapshot(),beforeFail);
  run();
  check.equal(CH.gold,gold-6-11+19+1+28);
  check.deepEqual(CH.khEco.mats,expected);
  check.equal(m().log.find(r=>r.id===winner).refund,7);
  check.equal(m().log.find(r=>r.id===sold).amount,21);
  for(const id of [unsold,blocked])check.equal(m().log.find(r=>r.id===id).kind,'expire');
  const settled=snapshot();
  restart();run();check.equal(snapshot(),settled);
  now=base;run();check.equal(snapshot(),settled);
  now=base+3*86400000;run();check.equal(snapshot(),settled);
  const active=CH;
  pickChar(0);check(!CH.khEco);run();check.equal(m().log.length,0);check.equal(CH.gold,5000);
  check(!api.trade(active).ok);pickChar(1);check.equal(snapshot(),settled);

  yield '跨日与回拨';
  // 满包流拍和中标都保留整笔，释放空间后只交付一次。
  const full=oldOffer('mine1');
  full.bids=[];full.start=1;full.buy=50;full.mat='mine1';
  run(offer(full.id,40));
  const holdGold=CH.gold;
  const expired=seller(300,350,[]);
  mats('mine1',999999-CH.khEco.mats.mine1);
  reject({kind:'cancel',id:expired});reject({kind:'buy',id:full.id});
  now+=30*min;run();restart();run();
  check.equal(CH.gold,holdGold);
  check(m().orders.some(o=>o.id===expired));check(m().orders.some(o=>o.id===full.id&&o.hold===40));
  mats('mine1',-full.qty-1);run();run();
  check.equal(CH.khEco.mats.mine1,999999);check.equal(CH.gold,holdGold+39);
  for(const id of [expired,full.id])check.equal(m().log.filter(r=>r.id===id).length,1);

  // 过期的客户端按钮与另一个已保存页面都不能扣款。
  const stale=m().orders.at(-1);
  now=stale.end;
  reject({kind:'buy',id:stale.id});
  khLostFocus=true;
  try{reject()}finally{khLostFocus=false}
  run();
  check(!m().orders.some(o=>o.id===stale.id));

  yield '担保与结算';
  // 真实作息和真实报价，玩家给低价会吸引模拟买家，反复跨批不留无限历史。
  now=base+4*86400000;
  run();for(let i=0;i<8;i++)run({...sell(1,1,2),mat: 'mine1'});
  reject(sell(1,1,2));
  const oldGold=CH.gold;
  // 居民每一刻钟来一批，起拍价低过别家就会出价。半天之内总有人要，出价半小时后落槌。
  for(let i=0;i<24&&CH.gold===oldGold;i++){now+=30*min;run()}
  check(CH.gold>oldGold);
  check.equal(m().log.find(r=>r.kind==='sold').mat,'mine1');
  for(const o of m().orders.filter(o=>!o.seller&&!o.top))run({kind:'cancel',id:o.id});
  now=Math.ceil(now/(30*min)+1)*30*min;run();check(!m().orders.some(o=>!o.seller));
  for(let i=0;i<55;i++){
    run(sell(1));run({kind:'cancel',id:mine().id});
  }
  check.equal(m().log.length,48);
  yield '买卖与撤单';
  now+=30*86400000;run();restart();
  onShelf(m().orders);check(m().orders.every(o=>o.seller));
  check.equal(CH.pot,0);check.equal(CH.bag.length,0);
  if(snd.length)for(const key of ['buy','bid','sold','return'])check(snd.includes(key));
  console.log('通过 · 正式入口拍卖行，模拟供需、竞价担保、一口价、撤单、手续费、满包、回滚、变造、跨日回拨、双角色及三十天离线');

  yield '交易与离线';
  const legacy=snapshot(),source=marketPlansFixture(),p=khEco.get('plans'),catalog=p.catalog;
  const ids=Object.keys(catalog),sheets=()=>m().orders.filter(o=>o.seller&&catalog[o.mat]);
  const count=id=>p.count(khEco.read(CH),id),add=(id,n)=>check(khEco.tx(CH,d=>p.change(d,id,n)));
  const listPlan=(mat,qty=1,start=99,buy=140)=>({...sell(qty,start,buy),mat});
  const hasLegacy=ids.some(id=>catalog[id].legacy);
  check.equal(ids.filter(id=>catalog[id].legacy).length,hasLegacy?45:0);
  check.equal(ids.filter(id=>!catalog[id].legacy).length,hasLegacy?khEco.get('craft').modern.filter(r=>r.t>1).length:45);
  check.equal(new Set(ids).size,ids.length);
  restart();run();check.equal(snapshot(),legacy); // 不补写已经开过的旧批次
  reject(listPlan('plan-grip1'));reject(listPlan('plan-mine2'));
  const priorMats=clone(CH.khEco.mats),priorWork=JSON.stringify(CH.khEco.gather.work);
  let checkedPlans=0;
  for(const id of ids){
    const r=catalog[id];
    check.equal(id,'plan-'+r.recipe);check.equal(r.tier,khEco.get('craft').recipes[r.recipe].t);
    check.equal(count(id),0);
    add(id,2);const a=listPlan(id,2);run(a);
    check.equal(count(id),0);reject(a);reject(listPlan(id));
    check(!khEco.tx(CH,d=>p.change(d,id,-1)));
    const cancel={kind:'cancel',id:mine().id};
    run(cancel);check.equal(count(id),2);reject(cancel);
    add(id,-2);
    if(++checkedPlans%20===0)yield '图纸 '+checkedPlans;
  }
  check.equal(checkedPlans,ids.length);
  yield '图纸合计 '+checkedPlans;
  check.deepEqual(CH.khEco.mats,priorMats);check.equal(JSON.stringify(CH.khEco.gather.work),priorWork);

  // 架上只有在产图纸，每种最多两张，不能混进制品摊位。
  let special=0,batches=0;
  for(let i=0;i<96;i++){
    if(i&&i%24===0)yield '轮换 '+i;
    now+=15*min;run();
    const lots=sheets().filter(o=>o.from===now);
    if(!lots.length)continue;
    batches++;
    onShelf(m().orders);check(SAVE.khMarket.shelf.length<=600);
    for(const o of lots){
      const item=catalog[o.mat];check.equal(o.qty,1);
      check(!item.legacy);
      if(item.tier===2)check(o.buy<=item.price);
      if(item.tier===4)special++;
    }
  }
  check(batches>0&&special>0);
  yield '在售批次';
  const lotPlan=oldOffer('plan-hook3'),id=lotPlan.mat,key=lotPlan.id;
  const damaged=fn=>{const b=clone(m());fn(b.orders.find(o=>o.id===key));check(!api.valid(b))};
  damaged(o=>o.mat='mine1');damaged(o=>o.mat='grip2');damaged(o=>o.qty=2);damaged(o=>o.id+=4);
  const askPlan={kind:'buy',id:key},cash=CH.gold;
  khWriteDisk=()=>false;try{reject(askPlan)}finally{khWriteDisk=write}
  run(askPlan);check.equal(count(id),1);check.equal(CH.gold,cash-lotPlan.buy);
  reject(askPlan);restart();run();check.equal(count(id),1);
  check(!m().orders.some(o=>o.id===key));
  khWriteDisk=()=>false;try{reject(listPlan(id))}finally{khWriteDisk=write}
  run(listPlan(id,1,101,150));const sellerId=mine().id;plan(sellerId,[[3,130]]);
  add(id,1);run(listPlan(id,1,9000,9999));const back=mine().id;plan(back,[]);
  const won=oldOffer('plan-pick3',2),wonId=won.id;
  won.bids=[];won.start=10;won.buy=90;plan(wonId,[[3,14]]);
  const paid=CH.gold;run(offer(wonId,50));
  const draft=clone(SAVE),t=now;
  now=t+4*min;run();reject({kind:'cancel',id:sellerId});
  now=t+30*min;run();now=t+90*min;run();const split=receipts();
  restore(draft);
  khWriteDisk=()=>false;try{reject()}finally{khWriteDisk=write}
  run();check.equal(receipts(),split);restart();run();check.equal(receipts(),split);
  check.equal(CH.gold,paid+101-6-15);check.equal(count(id),1);check.equal(count(won.mat),1);
  for(const [key,kind] of [[sellerId,'sold'],[back,'expire'],[wonId,'won']]){
    check.deepEqual(m().log.filter(x=>x.id===key).map(x=>x.kind),[kind]);
  }
  const more=oldOffer('plan-guard4');
  const max=more.mat;add(max,9999-count(max));
  reject({kind:'buy',id:more.id});run(listPlan(max,1,9000,9999));add(max,1);
  const pending=mine().id;reject({kind:'cancel',id:pending});
  now+=30*min;run();check(m().orders.find(o=>o.id===pending).end>now);
  now+=12*60*min;run();restart();check(m().orders.some(o=>o.id===pending));check.equal(count(max),9999);
  add(max,-1);run();run();check.equal(count(max),9999);check(!m().orders.some(o=>o.id===pending));
  check.equal(m().log.filter(x=>x.id===pending).length,1);
  check.deepEqual(CH.khEco.mats,priorMats);check.equal(JSON.stringify(CH.khEco.gather.work),priorWork);

  // 8 个卖位都被满仓流拍占住时，同一笔实物可手工改价重挂。已经学过的高级图纸也必须能处理。
  const target='plan-stone3',other='plan-plate3',item=catalog[target],r=khEco.get('craft').recipes[item.recipe];
  const fill=(mat,n)=>{const delta=n-count(mat);if(delta)add(mat,delta)};
  fill(target,1);
  if(p.learn){
    check(khEco.tx(CH,d=>{
      d.gather.trades=[r.job];
      d.gather.work={xp:{[r.job]:r.need},stock:{},orders:{},buffs:{},bag:0,seq:0,at:0};
      return true;
    }));
    check(p.inspect(CH,target).canLearn);
    run(listPlan(target));check(!p.learn(CH,target));
    run({kind:'cancel',id:mine().id});check(p.learn(CH,target));check.equal(count(target),0);
    reject(listPlan(target));add(target,1);run(listPlan(target));check.equal(count(target),0);
    restart();run({kind:'cancel',id:mine().id});check.equal(count(target),1);
    check(p.inspect(CH,target).learnedPlan);check(!p.learn(CH,target));check.equal(count(target),1);
  }
  const ownLots=()=>m().orders.filter(o=>!o.seller);
  const relist=id=>({kind:'relist',id,start:20,buy:40,mat:target,qty:1,seq:m().seq});
  const money=CH.gold;
  fill(target,9999);fill(other,1);
  for(let i=0;i<8;i++)run(listPlan(target,1,900000,950000));
  const oldLot=ownLots()[0].id;
  reject(relist(oldLot));check.equal(count(target),9991);
  // 别人的货只在开市后看得到，重读存档只带回自己的单。
  add(target,8);now+=31*min;run();restart();now+=86400000;run();const foreign=sheets()[0].id;restart();
  check.equal(sheets().length,0);
  check.equal(ownLots().length,8);check.equal(count(target),9999);
  check(ownLots().every(o=>!o.top&&o.end===o.from+12*60*min&&o.end<=now));
  reject(listPlan(other));reject({kind:'cancel',id:oldLot});
  const next=relist(oldLot);
  for(const edit of [{id:foreign},{qty:2},{mat:other},{start:0},{buy:20},{seq:m().seq-1}])reject({...next,...edit});
  khWriteDisk=()=>false;try{reject(next)}finally{khWriteDisk=write}
  run(next);reject(next);reject(relist(oldLot));reject(listPlan(other));
  const newId=mine().id;
  check(newId!==oldLot);check.equal(mine().mat,target);check.equal(mine().qty,1);check.equal(mine().from,now);
  check.equal(ownLots().length,8);check.equal(count(target),9999);check.equal(CH.gold,money);
  check.deepEqual(m().log.filter(o=>o.id===oldLot).map(o=>o.kind),['relist']);
  check(saveGame());restart();reject(relist(newId));
  const shared=mine().shared;
  pickChar(0);run();const prev=CH.gold;run({kind:'buy',id:shared});
  check.equal(count(target),1);check.equal(CH.gold,prev-40);
  pickChar(1);
  now+=4*min;run();run();restart();
  check.equal(ownLots().length,7);check.equal(count(target),9999);check.equal(CH.gold,money+36);
  check.equal(m().log.filter(x=>x.id===newId&&x.kind==='sold').length,1);
  run(listPlan(other));check.equal(ownLots().length,8);check.equal(count(other),0);
  run({kind:'cancel',id:mine().id});check.equal(count(other),1);
  // 若在点重挂前已经腾出空间，原单走正常退回，不能又从背包拿一张。
  const freed=ownLots()[0].id;add(target,-1);reject(relist(freed));run();
  check(!m().orders.some(o=>o.id===freed));check.equal(count(target),9999);
  check.equal(ownLots().length,6);check.equal(CH.gold,money+36);
  check.equal(m().log.filter(x=>x.id===freed&&x.kind==='expire').length,1);
  console.log('通过 · 满仓 8 单跨日重挂，防换货、重复、重读、写盘失败、成交收费和腾位回退');
  console.log('通过 · '+source+' '+ids.length+' 种上架和退回，96 批售卖、买断、竞得、手续费、离线等价、满包、回滚和存档校验');
}
const disk=new Map();
const context={check,console,TextEncoder,btoa,atob,setInterval(){},window:{addEventListener(){}},
  document:{head:{insertAdjacentHTML(){}},querySelectorAll:()=>[]},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}};
// 同一批角色、时钟和账本贯穿所有交易。逐段限制执行时间，不让整套图纸累计抢占单次 VM 的时间预算。
const vmContext=require('node:vm').createContext(context);
const script=js.replace(marker,()=>';'+marketPlansFixture.toString()+';globalThis.marketSteps=('+trial.toString()+')();');
new Script(script,{filename:'party05-market'}).runInContext(vmContext,{timeout:60000});
const next=new Script('marketSteps.next()',{filename:'party05-market-step'});
for(let block=0;;block++){
  check(block<32,'拍卖测试分段数异常');
  const step=next.runInContext(vmContext,{timeout:60000});
  if(step.done)break;
  console.log('核验 · '+step.value);
}

// 可选实浏览器检查。地址只用于 Playwright 路由，所有请求都在本进程响应或拦截。
function fixture(){
  window.testMarket={
    create(fac){
      if(SAVE.chars.length)throw Error('需要独立空存档');
      SND_ON=false;SAVE.set.snd=0;
      const ch=newChar(fac,fac==='seal'?'human':'zhong','hunter','临时商旅');
      ch.sex='female';ch.gold=500;ch.lv=10;ch.zone='marsh';ch.qd={q1:1};
      if(!addChar(ch)||!khEco.tx(CH,d=>khEco.change(d,'mine1',10)))throw Error('建角失败');
      enterCity();
      const frozen=Math.floor(Date.now()/900000)*900000;
      khEco.now=()=>frozen;
    },
    arrive(){
      const d=G.pine;
      if(!d.walk(d.zone,Capital.approach('market')))throw Error('无法前往拍卖师');
      for(let i=0;i<2400&&d.trip;i++){NOW+=TICK;tickG(G);metaEvents();drainEvents(G);G.ev.length=0}
      if(d.trip)throw Error('未到拍卖师面前');
      CAM.x=G.player.x;CAM.y=G.player.y
    },
    counter(){
      const n=Capital.locals().find(a=>a.kind==='market');
      const [x,y]=W2S(n.x*G.pine.K,(n.y-12)*G.pine.KY);
      PineField.tap(G,{x,y},true);
      return [G.pine.zone,NPC_ON?.n,SCREEN];
    },
    here:()=>[G.pine.zone,G.pine.p.x,G.pine.p.y],
    ready:()=>Capital.active()&&SCREEN==='play',
    canTap:()=>performance.now()-UI_T>=150,
    state:()=>({gold:CH.gold,eco:CH.khEco,screen:SCREEN,paused:PAUSED,error:KH_FAULT.open}),
    sheet(){
      const p=khEco.get('plans'),m=CH.khEco.market;
      if(!p)return null;
      let lot=m.orders.find(o=>o.seller&&o.from===m.at&&p.catalog[o.mat]?.tier===2);
      if(!lot){
        const mat=Object.keys(p.catalog).find(id=>!p.catalog[id].legacy&&p.catalog[id].tier===2);
        lot={id:500000000001+4*(m.at/900000),from:m.at,mat,qty:1,start:20,buy:35,seller:'旧摊主',bids:[],limit:0,placed:0,hold:0};
        m.orders.unshift(lot)
      }
      return {id:lot.mat,order:lot.id,name:p.catalog[lot.mat].name,buy:lot.buy,price:Math.round(khEco.get('market').reference(lot.mat))}
    },
    plansPanel(id){khEco.get('plans').open(CH,id,()=>uiShow(''))},
    quantity(id){return khEco.get('plans').count(khEco.read(CH),id)},
    expired(){
      const p=khEco.get('plans'),market=khEco.get('market'),mat='plan-stone3';
      const fill=()=>khEco.tx(CH,d=>p.change(d,mat,p.stockMax-p.count(d,mat)));
      if(!fill())throw Error('图纸加至上限失败');
      for(let i=0;i<8;i++){
        const result=market.trade(CH,{kind:'sell',seq:CH.khEco.market.seq,mat,qty:1,start:900000,buy:950000});
        if(!result.ok)throw Error(result.error);
      }
      if(!fill())throw Error('图纸补满失败');
      const t=khEco.now()+12*3600000+60000;
      khEco.now=()=>t;
      return mat;
    },
    settleSale(id){
      const o=CH.khEco.market.orders.find(r=>r.id===id);
      const w=SAVE.soc,b=SAVE.khMarket;
      const buyer=w.P.find(p=>socOnline(w,p,o.from+180000)&&b.people[p.i].gold>b.people[p.i].reserve+o.buy);
      const actor=b.people[buyer.i];actor.wish[o.mat]=(actor.stock[o.mat]||0)+1;
      khEco.now=()=>o.from+240000;
    },
    inject(){
      const m=CH.khEco.market;
      const o={id:1+12*(m.at/900000),from:m.at,mat:'mine1',qty:1,start:3,buy:20,seller:'<b id="unsafe">商旅</b>',bids:[],limit:0,placed:0,hold:0};
      m.orders.unshift(o);
      return {name:o.seller,mat:o.mat,id:o.id};
    }
  };
}
async function browserCheck(dir){
  const {chromium}=require('playwright'),base='http://127.0.0.1:18704/',root=path.dirname(file);
  const body=html.replace(marker,()=>';('+fixture.toString()+')();'+marker);
  const browser=await chromium.launch({channel:process.env.KH_BROWSER_CHANNEL||'msedge',headless:true,
    chromiumSandbox:true,args:['--mute-audio','--disable-background-networking','--disable-gpu']});
  try{
    for(const [fac,width,height,zone,title] of [['seal',844,390,'bell','拍卖师'],['star',640,320,'sun','拍卖师']]){
      const ctx=await browser.newContext({viewport:{width,height},hasTouch:true,serviceWorkers:'block'});
      await ctx.route('**/*',route=>{
        const url=route.request().url();
        if(!url.startsWith(base))return route.abort();
        const name=decodeURIComponent(new URL(url).pathname);
        if(name==='/')return route.fulfill({contentType:'text/html;charset=utf-8',body});
        const asset=path.resolve(root,'.'+name);
        if(!asset.startsWith(root+path.sep)||!fs.statSync(asset,{throwIfNoEntry:false})?.isFile())return route.abort();
        return route.fulfill({path:asset});
      });
      const page=await ctx.newPage(),errors=[];
      page.setDefaultTimeout(12000);
      page.on('pageerror',e=>errors.push(e.message));
      const tap=s=>page.locator(s).tap(),act=k=>tap('[data-act="'+k+'"]');
      const state=()=>page.evaluate(()=>testMarket.state());
      await page.goto(base);
      await page.evaluate(f=>testMarket.create(f),fac);
      await page.waitForFunction(()=>testMarket.ready());
      await page.evaluate(()=>testMarket.arrive());
      const pos=await page.evaluate(()=>testMarket.here());
      check.deepEqual(await page.evaluate(()=>testMarket.counter()),[zone,title,'npc']);
      await page.waitForTimeout(200);
      await tap('[data-kheco="market"]');
      await page.locator('#khMarket .mkLot').first().waitFor();
      await page.waitForTimeout(200);
      const pick=async(k,v)=>{
        await act('filter');
        await tap('[data-pick="'+k+'"][data-value="'+v+'"]');
        await act('apply')
      };
      const shot=k=>page.screenshot({path:path.join(dir,zone+'-'+k+'.png')});
      await shot('browse');
      const overflows=()=>page.locator('#khMarket').evaluate(root=>
        Array.from(root.querySelectorAll('.mkBody,aside,.mkList,.mkFilters,.mkActions,header,nav,.mkLot,.mkLedger'))
          .filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.className||el.tagName));
      check.deepEqual(await overflows(),[]);
      const sheet=await page.evaluate(()=>testMarket.sheet());
      if(sheet)await act('refresh');
      if(sheet){
        await tap('[data-kind=made]');
        check(!(await page.locator('#mkRows').textContent()).includes('图纸'));
        await tap('[data-kind=plan]');
        check((await page.locator('.mkLot').allTextContents()).every(s=>s.includes('图纸')));
        await shot('plans');check.deepEqual(await overflows(),[]);
        await pick('tier','2');
        check((await page.locator('#mkRows').textContent()).includes(sheet.name));
        check((await page.locator('.mkLot').allTextContents()).every(s=>s.includes('中级')));
        await pick('tier','2');
      }
      await tap('[data-kind=raw]');await pick('job','mine');
      check((await page.locator('#mkRows').textContent()).includes('矿')||!(await page.locator('.mkLot').count()));
      await tap('[data-tab=sell]');await page.fill('[data-field=qty]','3');
      await page.fill('[data-field=start]','40');await page.fill('[data-field=buy]','90');
      await shot('sell');check.deepEqual(await overflows(),[]);
      await act('sell');check.equal((await state()).eco.mats.mine1,7);
      await act('cancel');check.equal((await state()).eco.mats.mine1,10);
      const fake=await page.evaluate(()=>testMarket.inject());
      await tap('[data-tab=browse]');
      // 同一种货合成一行。点开后按单号点那一家，卖家名字只当文字显示。
      const open=async mat=>{const head=page.locator('[data-pile="'+mat+'"][aria-expanded=false]');if(await head.count())await head.tap()};
      await open(fake.mat);await tap('[data-order="'+fake.id+'"]');
      check((await page.locator('#khMarket aside').textContent()).includes(fake.name));
      check.equal(await page.locator('#unsafe').count(),0);
      await page.fill('[data-field=limit]','7');await act('bid');
      check.equal((await state()).gold,493);
      await act('buy');check.equal((await state()).gold,493);
      check.equal(await page.locator('[data-act=buy]').textContent(),'确认付 13 金');
      await act('buy');check.equal((await state()).gold,480);
      // 「全部」里打头的可能是比身上强的装备，这里只验材料的一口价要点两下。
      await tap('[data-tab=browse]');await tap('[data-kind=raw]');await act('buy');
      check.equal((await state()).gold,480);
      await tap('[data-tab=log]');await shot('log');
      check.equal(await page.locator('#unsafe').count(),0);
      check((await page.locator('.mkLedger').textContent()).includes('一口价购入'));
      check.deepEqual(await overflows(),[]);
      await act('back');check.equal((await state()).screen,'npc');
      await page.waitForTimeout(200);await tap('#nclose');
      await page.waitForFunction(()=>testMarket.ready());
      check.deepEqual(await page.evaluate(()=>testMarket.here()),pos);
      if(sheet){
        const quantity=()=>page.evaluate(id=>testMarket.quantity(id),sheet.id);
        const fromPanel=k=>tap('.khPlans [data-k="'+k+'"]');
        await page.evaluate(id=>testMarket.plansPanel(id),sheet.id);
        await page.waitForFunction(()=>testMarket.canTap()); // 正式入口切屏后 140 毫秒内拦截穿透点击
        await fromPanel('market');
        const names=await page.locator('.mkLot').allTextContents();
        check(names.length&&names[0].includes(sheet.name));
        await open(sheet.id);await tap('[data-order="'+sheet.order+'"]');
        await act('buy');check.equal(await quantity(),0);
        await act('buy');check.equal(await quantity(),1);
        check.equal((await state()).gold,480-sheet.buy);
        await act('back');await fromPanel('sell');
        check((await page.locator('#khMarket aside').textContent()).includes(sheet.name));
        check.equal(await page.inputValue('[data-field=start]'),String(Math.floor(sheet.price*.8)));
        check.equal(await page.inputValue('[data-field=buy]'),String(sheet.price));
        await shot('plans-sell');check.deepEqual(await overflows(),[]);
        await act('sell');check.equal(await quantity(),0);
        await act('cancel');check.equal(await quantity(),1);
        await tap('[data-tab=sell]');await tap('[data-kind=plan]');
        check.equal(await page.locator('.mkLot').count(),1);
        await tap('[data-tab=log]');check((await page.locator('.mkLedger').textContent()).includes(sheet.name));
        await act('back');await fromPanel('back');
        await page.waitForFunction(()=>testMarket.ready());
        check.deepEqual(await page.evaluate(()=>testMarket.here()),pos);
        const mat=await page.evaluate(()=>testMarket.expired());
        check.deepEqual(await page.evaluate(()=>testMarket.counter()),[zone,title,'npc']);
        await page.waitForFunction(()=>testMarket.canTap());await tap('[data-kheco="market"]');
        await page.waitForFunction(()=>testMarket.canTap());await tap('[data-tab=mine]');
        const old=await state();
        check.equal(await page.locator('.mkLot').count(),8);
        check.equal(await page.locator('[data-field=qty]').count(),0);
        await shot('relist');check.deepEqual(await overflows(),[]);
        await page.fill('[data-field=start]','20');await page.fill('[data-field=buy]','40');await act('relist');
        const after=await state(),newId=-after.eco.market.seq;
        check.equal(after.eco.market.seq,old.eco.market.seq+1);
        check.equal(after.gold,old.gold);
        check.equal(await page.evaluate(id=>testMarket.quantity(id),mat),9999);
        check.equal(await page.locator('.mkLot').count(),8);
        await page.evaluate(id=>testMarket.settleSale(id),newId);await act('refresh');
        check.equal((await state()).gold,old.gold+36);
        check.equal(await page.locator('.mkLot').count(),7);
        await tap('[data-tab=log]');check((await page.locator('.mkLedger').textContent()).includes('流拍后重新上架'));
        await act('back');await page.waitForFunction(()=>testMarket.canTap());await tap('#nclose');
        await page.waitForFunction(()=>testMarket.ready());
        check.deepEqual(await page.evaluate(()=>testMarket.here()),pos);
        console.log('通过 · '+zone+' 图纸与制品区分、阶级筛选、从图纸查拍卖、确认买入、上架、撤回、回原面板');
      }
      check(!(await state()).error);check.deepEqual(errors,[]);
      await ctx.close();
      console.log('通过 · '+zone+' '+width+'×'+height+' 主城接待、触控、材料筛选、出售、撤回、竞价、一口价、名字转义及原地返回');
    }
  }finally{await browser.close()}
}
// 在含图纸模块的组合版中，使用真实首领箱和待领校验。没有战利品扩展时只补全箱上的测试图纸号。
async function checkReservation(){
  const p=khEco.get('plans'),market=khEco.get('market'),loot=khEco.get('loot');
  if(!p?.pending)return;
  let time=Date.UTC(2026,11,29,21);
  Date.now=()=>time;Math.random=MRND=mkRng(703);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  const ch=newChar('seal','human','hunter','试卷');ch.lv=40;ch.gold=30000;
  assert(addChar(ch));socWorld();
  const d=()=>khEco.read(CH),b=()=>d().market,trade=a=>market.trade(CH,a);
  const run=a=>{const r=trade(a);assert(r.ok,r.error);assert(market.valid(b()))};
  const saved=()=>{const data=JSON.parse(khReadDisk());assert(khCheckImport(data));return data.chars[data.cur]};
  const snapshot=()=>JSON.stringify([CH.gold,d(),CH.khLoot,CH.bag,CH.eq,khReadDisk()]);
  const reject=a=>{const before=snapshot();assert(!trade(a).ok);assert.equal(snapshot(),before)};
  let lot;
  for(let n=0;n<32&&!lot;n++){
    time+=900000;run();
    lot=b().orders.find(o=>o.seller&&o.from===time&&p.catalog[o.mat]?.tier===3);
  }
  assert(lot);
  const id=lot.mat,other=b().orders.find(o=>o.seller&&o.mat!==id&&p.catalog[o.mat]);
  const number=()=>p.count(d(),id),move=n=>assert(khEco.tx(CH,draft=>p.change(draft,id,n)));
  move(9999);run({kind:'sell',mat:id,qty:1,start:900000,buy:950000,seq:b().seq});
  const own=b().orders.find(o=>!o.seller).id,order=k=>b().orders.find(o=>o.id===k);
  // 把这张居民单改成固定报价。压成一行的单先换成完整记录，再按原单号放回总账。
  const ledger=SAVE.khMarket,full=market.orders().find(o=>o.id===lot.id);
  ledger.shelf=ledger.shelf.filter(r=>r[0]!==lot.id-2000000000000);
  ledger.orders.push({...full,start:10,buy:80});
  Object.assign(order(lot.id),{start:10,buy:80});
  assert.equal(number(),9998);
  G=newDungeon(charStats(CH),'ruins',991,{auto:false,done:[]});
  G.bar=CH.bar;SCREEN='play';PAUSED=false;PEND=null;hudLayout();
  G.stageI=G.dg.stages.findIndex(s=>s.boss==='badger');G.stage=G.dg.stages[G.stageI];G.cleared=true;
  if(G.five)G.five.done=G.stageI+1;
  const roll=p.roll;
  p.roll=t=>{assert.equal(t,3);return id};
  try{khQueueLoot('badger',false)}finally{p.roll=roll}
  const q=CH.khLoot[0];assert(q.rolls.length&&q.boss==='badger');
  if(!loot.validBossPlan)q.plan=id;
  else assert(loot.validBossPlan(q));
  assert.equal(q.plan,id);G=null;assert(saveGame());assert.equal(p.pending(saved(),id),1);
  loadGame();
  const gear=()=>JSON.stringify([CH.bag,CH.eq,CH.khLoot[0].rolls]),before=gear();
  const buy={kind:'buy',id:lot.id},cancel={kind:'cancel',id:own};
  reject(buy);reject(cancel);
  assert.equal(number(),9998);assert.equal(p.pending(CH,id),1);
  const cost=CH.gold;run({kind:'buy',id:other.id});
  assert.equal(p.count(d(),other.mat),1);assert.equal(CH.gold,cost-other.buy);
  const wallet=CH.gold;run({kind:'bid',id:lot.id,limit:60});
  reject(buy);
  const buyer=CH;assert(addChar(newChar('seal','human','mage','临时出价乙')));CH.gold=1000;
  run({kind:'bid',id:lot.id,limit:20});assert.equal(CH.gold,1000);
  pickChar(SAVE.chars.indexOf(buyer));time+=31*60000;run();time+=86400000;run();saved();loadGame();run();
  const retained=()=>{
    assert.equal(order(own).qty,1);assert.equal(order(own).mat,id);
    assert.equal(order(lot.id).hold,60);assert.equal(CH.gold,wallet-60);
    assert(!b().log.some(r=>r.id===lot.id||r.id===own));
  };
  retained();assert.equal(gear(),before);assert.equal(number(),9998);assert.equal(p.pending(saved(),id),1);
  reject({kind:'relist',id:lot.id,start:5,buy:20});
  if(loot.validBossPlan){
    let buttons=[],done=0;
    popup=(_,h,actions)=>{buttons=actions};
    const press=t=>{const a=buttons.find(x=>x.t===t);assert(a,t);a.fn()};
    khRunLoot(()=>done++);
    for(let i=0;i<10&&buttons.some(a=>a.t==='放弃');i++)press('放弃');
    const write=khWriteDisk;khWriteDisk=()=>false;
    try{press('继续')}finally{khWriteDisk=write}
    assert.equal(p.pending(CH,id),1);assert.equal(number(),9998);
    press('重试保存');assert.equal(done,1);
  }else{
    delete CH.khLoot[0].plan;move(1);
  }
  assert.equal(number(),9999);assert.equal(p.pending(saved(),id),0);run();retained();
  move(-1);
  const write=khWriteDisk;khWriteDisk=()=>false;
  try{reject()}finally{khWriteDisk=write}
  retained();assert.equal(number(),9998);
  run();run();assert.equal(number(),9999);assert.equal([own,lot.id].filter(order).length,1);
  move(-1);run();saved();loadGame();run();
  assert.equal(number(),9999);assert.equal(CH.gold,wallet-21);assert(!order(own)&&!order(lot.id));
  assert.equal(b().log.filter(r=>r.id===own&&r.kind==='expire').length,1);
  assert.equal(b().log.filter(r=>r.id===lot.id&&r.kind==='won'&&r.amount===21&&r.refund===39).length,1);
  console.log('通过 · 9998 张与待领一张，保留卖单与竞拍担保，其他图纸可买、装备不变，腾位退差只结算一次 · '+(loot.validBossPlan?'真实首领箱与领取':'图纸模块待领校验'));
}
async function main(){
  await require('./world-sandbox.cjs')(checkReservation,{},file);
  const qa=process.argv.find(s=>s.startsWith('--browser='));
  if(qa)await browserCheck(path.resolve(qa.slice(10)));
}
main().catch(e=>{console.error(e);process.exitCode=1});
