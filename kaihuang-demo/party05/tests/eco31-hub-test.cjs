'use strict';
// 单一拍卖窗口、混合挂单与两条交易链。只使用沙盒的临时角色。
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
  const before=khReadDisk(),lot=CH.khGearMarket.offers[0],wallet=CH.gold;
  assert(lot);tap('kind','gear');assert.match(root.innerHTML,/data-pick="slot"/);
  assert.match(root.innerHTML,/data-pick="grade"/);assert.doesNotMatch(root.innerHTML,/<select/);
  tap('act','piece');assert.match(button('act','piece').textContent,/确认付/);
  tap('kind','raw');assert(!button('act','piece'));tap('kind','gear');
  assert.equal(khReadDisk(),before);assert.equal(closed,0);
  tap('act','piece');assert.equal(CH.gold,wallet);
  tap('act','piece');assert.equal(CH.gold,wallet-lot.price);
  assert(CH.khGear.bag.some(p=>p.uid===lot.piece.uid));
  const sale=market.trade(CH,{kind:'sell',seq:CH.khEco.market.seq,mat:'mine1',qty:1,start:998,buy:999});
  assert(sale.ok,sale.error);
  tap('tab','sell');tap('kind','gear');
  root.querySelector('[data-field="price"]').value='999999';
  tap('act','piece');
  assert.match(root.innerHTML,/我的挂单 2/);
  assert.match(root.innerHTML,/铜矿石/);assert.match(root.innerHTML,/999,999/);
  tap('act','piece');assert.equal(CH.khGearMarket.orders.length,0);
  assert(CH.khGear.bag.some(p=>p.uid===lot.piece.uid));
  assert.match(root.innerHTML,/我的挂单 1/);
  tap('act','cancel');assert.equal(CH.khEco.mats.mine1,10);
  tap('tab','log');assert.match(root.innerHTML,/铜矿石/);assert(root.innerHTML.includes(ITEM[lot.piece.id].n));
  assert.equal(CH.gold,wallet-lot.price);assert(khCheckImport(JSON.parse(khReadDisk())));
  tap('act','back');assert.equal(closed,1);
  console.log('通过 · 同窗分类、付款重新确认、装备和原料共同挂单、逐件撤回、合并记录与存档');
}
require('./world-sandbox.cjs')(run,{},require('node:path').resolve(process.argv[2]||'index.html'))
  .catch(e=>{console.error(e.stack.slice(0,700));process.exitCode=1});
