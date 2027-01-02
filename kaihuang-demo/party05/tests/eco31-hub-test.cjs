'use strict';
// 单一拍卖窗口、混合挂单与两条交易链。只使用沙盒的临时角色。
process.env.TZ='UTC';
async function run(){
  Date.now=()=>Date.UTC(2026,11,29,21);Math.random=MRND=mkRng(51273);
  boot();SND_ON=false;SAVE.set.snd=0;
  assert(addChar(newChar('seal','human','mage','临时商人')));
  CH.lv=40;CH.gold=15000;socWorld();
  const market=khEco.get('market'),root=$('#khMarket'),all=root.querySelectorAll.bind(root);
  let buttons=[],closed=0;
  root.querySelectorAll=q=>{
    if(q!=='button')return all(q);
    buttons=Array.from(root.innerHTML.matchAll(/<button[^>]*?data-(kind|tab|act|lot)="(\w*)"/g),([,k,v])=>{
      const b=document.createElement('button');b.dataset[k]=v;return b
    });
    return buttons
  };
  const button=(k,v)=>buttons.find(b=>b.dataset[k]===v);
  const tap=(k,v)=>button(k,v).onclick();
  assert(khEco.tx(CH,d=>khEco.change(d,'mine1',10)));
  market.open(()=>closed++);
  assert.match(root.innerHTML,/拍卖行/);
  assert.doesNotMatch(root.innerHTML,/返回拍卖行/);
  // 共享订单和旧单从同一视图取，切页时不刷新账本。
  const shared=typeof market.gearSnapshot==='function';
  const gear=()=>shared?market.gearSnapshot(CH):CH.khGearMarket;
  const materials=()=>shared?market.snapshot(CH):CH.khEco.market;
  // 默认只列能穿的，先关掉开关。货多时首屏只画十二行，所以买画出来的第一件，按实物编号点那一行。
  tap('kind','gear');assert.match(root.innerHTML,/data-act="wear" aria-pressed="true"/);
  tap('act','wear');assert.match(root.innerHTML,/data-act="wear" aria-pressed="false"/);
  const first=root.innerHTML.match(/data-piece="([^"]+)"/)[1];
  const before=khReadDisk(),lot=gear().offers.find(o=>o.piece.uid===first),wallet=CH.gold;
  let seller,gold,tax;
  if(shared){
    const order=SAVE.khMarket.orders.find(o=>o.id===lot.shared);
    assert(order&&Number.isInteger(order.owner));
    assert.deepEqual(order.gear,lot.piece);
    seller=order.owner;gold=SAVE.khMarket.people[seller].gold;tax=SAVE.khMarket.tax
  }
  const aim=()=>tap('lot',root.innerHTML.match(new RegExp('data-lot="(\\d+)" data-piece="'+lot.piece.uid+'"'))[1]);
  assert(lot);aim();assert.match(root.innerHTML,/data-pick="slot"/);
  assert.match(root.innerHTML,/data-pick="grade"/);assert.doesNotMatch(root.innerHTML,/<select/);
  tap('act','piece');assert.match(button('act','piece').textContent,/确认付/);
  tap('kind','raw');assert(!button('act','piece'));tap('kind','gear');aim();
  assert.equal(khReadDisk(),before);assert.equal(closed,0);
  tap('act','piece');assert.equal(CH.gold,wallet);
  tap('act','piece');assert.equal(CH.gold,wallet-lot.price);
  const own=()=>CH.khGear.bag.filter(p=>p.uid===lot.piece.uid);
  assert.deepEqual(own(),[lot.piece]);assert(!gear().offers.some(o=>o.piece.uid===lot.piece.uid));
  if(shared){
    const fee=Math.min(lot.price-1,Math.ceil(lot.price/10));
    assert.equal(SAVE.khMarket.people[seller].gold,gold+lot.price-fee);
    assert.equal(SAVE.khMarket.tax,tax+fee);assert(market.validWorld(SAVE))
  }
  const sale=market.trade(CH,{kind:'sell',seq:materials().seq,mat:'mine1',qty:1,start:998,buy:999});
  assert(sale.ok,sale.error);assert.equal(CH.khEco.mats.mine1,9);
  tap('tab','sell');tap('kind','gear');
  root.querySelector('[data-field="price"]').value='999999';
  tap('act','piece');
  assert.match(root.innerHTML,/我的挂单 2/);
  assert.match(root.innerHTML,/铜矿石/);assert.match(root.innerHTML,/999,999/);
  const listed=gear().orders;
  assert.equal(listed.length,1);assert.deepEqual(listed[0].piece,lot.piece);assert.equal(listed[0].price,999999);
  assert.equal(own().length,0);
  if(shared)assert(SAVE.khMarket.orders.some(o=>o.id===listed[0].shared&&o.owner===CH.id&&o.gear.uid===lot.piece.uid));
  tap('act','piece');assert.equal(gear().orders.length,0);
  assert.deepEqual(own(),[lot.piece]);
  assert.match(root.innerHTML,/我的挂单 1/);
  tap('act','cancel');assert.equal(CH.khEco.mats.mine1,10);
  assert(!materials().orders.some(o=>!o.seller));assert(market.validGearSave(SAVE));
  if(shared){
    assert(!SAVE.khMarket.orders.some(o=>o.owner===CH.id));
    assert.equal(SAVE.khMarket.people[seller].gold+SAVE.khMarket.tax,gold+tax+lot.price);
    assert(market.validWorld(SAVE))
  }
  tap('tab','log');assert.match(root.innerHTML,/铜矿石/);assert(root.innerHTML.includes(ITEM[lot.piece.id].n));
  assert.equal(CH.gold,wallet-lot.price);assert(khCheckImport(JSON.parse(khReadDisk())));
  tap('act','back');assert.equal(closed,1);
  console.log('通过 · 同窗分类、付款重新确认、装备和原料共同挂单、逐件撤回、合并记录与存档');
}
require('./world-sandbox.cjs')(run,{},require('node:path').resolve(process.argv[2]||'index.html'))
  .catch(e=>{console.error(e.stack.slice(0,700));process.exitCode=1});
