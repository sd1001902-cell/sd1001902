'use strict';
process.env.TZ='UTC';
// node tests/eco-market-test.cjs index.html [--browser=独立临时目录]。正式入口，独立内存角色，不访问中转服务。
const fs=require('node:fs'),path=require('node:path'),{Script}=require('node:vm'),check=require('node:assert/strict');
const file=path.resolve(process.argv[2]||'index.html'),html=fs.readFileSync(file,'utf8'),marker='/* party05-end */';
const js=html.match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check(js);
function trial(){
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
  const first=snapshot(),offers=m().orders;
  const rawOffers=orders=>orders.filter(o=>khEco.catalog[o.mat]);
  const madeOffers=orders=>orders.filter(o=>khEco.get('craft').recipes[o.mat]);
  check(rawOffers(offers).length>5&&rawOffers(offers).length<=24);
  check(madeOffers(offers).length>0&&madeOffers(offers).length<=60);
  for(const o of offers){
    const person=n=>w.P.find(p=>p.n===n);
    check(socOnline(w,person(o.seller),o.from));
    for(const b of o.bids)check(socOnline(w,person(b.by),b.at));
  }
  run();check.equal(snapshot(),first);
  Math.random=roll;SOC.rnd=rnd;
  restart();run();check.equal(snapshot(),first);
  check(!api.trade(ch0).ok&&!ch0.khEco);
  const live=()=>m().orders.find(o=>o.from===base&&o.buy>o.start+1);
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
  function plan(id,offers){
    const o=m().orders.find(x=>x.id===id);
    o.bids=offers.map(([at,cap],i)=>({at:o.from+at*min,cap,by:'试客'+i}));
    check(api.valid(m()));
    return o;
  }
  const auctions=m().orders.filter(o=>o.from===base).slice(0,4);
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
  const offline=clone(CH.khEco),priorGold=CH.gold;
  // 同一成交分多次打开或一次离线补算，物品、款项、报价与成交时刻一致。
  for(const minute of [7,9,15,26,30,45]){now=base+minute*min;run()}
  const walked=snapshot();
  CH.khEco=offline;CH.gold=priorGold;
  reject({kind:'buy',id:winner});
  run();check.equal(snapshot(),walked);
  CH.khEco=clone(offline);CH.gold=priorGold;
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

  // 满包流拍和中标都保留整笔，释放空间后只交付一次。
  const full=m().orders.find(o=>o.from===now);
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
  now=stale.from+30*min;
  reject({kind:'buy',id:stale.id});
  khLostFocus=true;
  try{reject()}finally{khLostFocus=false}
  run();
  check(!m().orders.some(o=>o.id===stale.id));

  // 真实作息和真实报价，玩家给低价会吸引模拟买家，反复跨批不留无限历史。
  now=base+4*86400000;
  run();for(let i=0;i<8;i++)run({...sell(1,1,2),mat: 'mine1'});
  reject(sell(1,1,2));
  const oldGold=CH.gold;
  now+=30*min;run();
  check(CH.gold>oldGold);
  for(let i=0;i<55;i++){
    run(sell(1));run({kind:'cancel',id:mine().id});
  }
  check.equal(m().log.length,48);
  now+=3650*86400000;run();restart();
  check(rawOffers(m().orders).length<=24&&madeOffers(m().orders).length<=60);
  check(m().orders.every(o=>o.from+30*min>now));
  check.equal(CH.pot,0);check.equal(CH.bag.length,0);
  if(snd.length)for(const key of ['buy','bid','sold','return'])check(snd.includes(key));
  console.log('通过 · 正式入口拍卖行，模拟供需、竞价担保、一口价、撤单、手续费、满包、回滚、变造、跨日回拨、双角色及十年离线');
}
const disk=new Map();
const context={check,console,TextEncoder,btoa,atob,setInterval(){},window:{addEventListener(){}},
  document:{head:{insertAdjacentHTML(){}},querySelectorAll:()=>[]},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}};
new Script(js.replace(marker,()=>';('+trial.toString()+')();'),{filename:'party05-market'}).runInNewContext(context,{timeout:30000});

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
    counter(){
      const n=Capital.locals().find(a=>a.kind==='market');
      const [x,y]=W2S(n.x*G.pine.K,(n.y-12)*G.pine.KY);
      PineField.tap(G,{x,y},true);
      return [G.pine.zone,NPC_ON?.n,SCREEN];
    },
    here:()=>[G.pine.zone,G.pine.p.x,G.pine.p.y],
    ready:()=>Capital.active()&&SCREEN==='play',
    state:()=>({gold:CH.gold,eco:CH.khEco,screen:SCREEN,paused:PAUSED,error:KH_FAULT.open}),
    inject(){
      const m=CH.khEco.market;
      const o=m.orders.find(x=>x.from+30*60000>m.at&&!x.bids.length&&x.buy>x.start+1)||m.orders.at(-1);
      o.seller='<b id="unsafe">商旅</b>';
      o.bids=[];o.start=3;o.buy=20;
      return {name:o.seller,mat:o.mat,id:o.id};
    }
  };
}
async function browserCheck(dir){
  const {chromium}=require('playwright'),base='http://127.0.0.1:18501/',root=path.dirname(file);
  const body=html.replace(marker,()=>';('+fixture.toString()+')();'+marker);
  const browser=await chromium.launch({channel:process.env.KH_BROWSER_CHANNEL||'msedge',headless:true,
    chromiumSandbox:true,args:['--mute-audio','--disable-background-networking','--disable-gpu']});
  try{
    for(const [fac,width,height,zone,title] of [['seal',844,390,'bell','军需官'],['star',640,320,'sun','货郎']]){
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
      const pos=await page.evaluate(()=>testMarket.here());
      check.deepEqual(await page.evaluate(()=>testMarket.counter()),[zone,title,'npc']);
      await page.waitForTimeout(200);
      await tap('[data-kheco="market"]');
      await page.locator('#khMarket .mkLot').first().waitFor();
      await page.waitForTimeout(200);
      const shot=k=>page.screenshot({path:path.join(dir,zone+'-'+k+'.png')});
      await shot('browse');
      const overflows=()=>page.locator('#khMarket').evaluate(root=>
        Array.from(root.querySelectorAll('.mkBody,aside,.mkList,.mkFilters,.mkActions,header,nav,.mkLot,.mkLedger'))
          .filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.className||el.tagName));
      check.deepEqual(await overflows(),[]);
      await page.selectOption('[data-filter=skill]','mine');
      check((await page.locator('#mkRows').textContent()).includes('矿')||!(await page.locator('.mkLot').count()));
      await tap('[data-tab=sell]');await page.fill('[data-field=qty]','3');
      await page.fill('[data-field=start]','40');await page.fill('[data-field=buy]','90');
      await shot('sell');check.deepEqual(await overflows(),[]);
      await act('sell');check.equal((await state()).eco.mats.mine1,7);
      await act('cancel');check.equal((await state()).eco.mats.mine1,10);
      const fake=await page.evaluate(()=>testMarket.inject());
      await tap('[data-tab=browse]');
      await page.locator('.mkLot').filter({hasText:fake.name}).tap();
      check.equal(await page.locator('#unsafe').count(),0);
      await page.fill('[data-field=limit]','7');await act('bid');
      check.equal((await state()).gold,493);
      await act('buy');check.equal((await state()).gold,493);
      check.equal(await page.locator('[data-act=buy]').textContent(),'确认付 13 金');
      await act('buy');check.equal((await state()).gold,480);
      await tap('[data-tab=browse]');await act('buy');
      check.equal((await state()).gold,480);
      await tap('[data-tab=log]');await shot('log');
      check.equal(await page.locator('#unsafe').count(),0);
      check((await page.locator('.mkLedger').textContent()).includes('一口价购入'));
      check.deepEqual(await overflows(),[]);
      await act('back');check.equal((await state()).screen,'npc');
      await page.waitForTimeout(200);await tap('#nclose');
      await page.waitForFunction(()=>testMarket.ready());
      check.deepEqual(await page.evaluate(()=>testMarket.here()),pos);
      check(!(await state()).error);check.deepEqual(errors,[]);
      await ctx.close();
      console.log('通过 · '+zone+' '+width+'×'+height+' 主城接待、触控、材料筛选、出售、撤回、竞价、一口价、名字转义及原地返回');
    }
  }finally{await browser.close()}
}
const qa=process.argv.find(s=>s.startsWith('--browser='));
if(qa)browserCheck(path.resolve(qa.slice(10))).catch(e=>{console.error(e);process.exitCode=1});
