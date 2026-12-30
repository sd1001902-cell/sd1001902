'use strict';
// node tests/life37-name-test.cjs index.html [--from=改名前的入口]。两个内存环境共用临时角色快照。
const path=require('node:path'),sandbox=require('./world-sandbox.cjs');
async function round(task){
  Date.now=()=>Date.UTC(2026,11,29,21);Math.random=MRND=mkRng(3704);
  if(task.disk){
    assert(khCheckImport(JSON.parse(task.disk)));localStorage.setItem(SAVE_KEY,task.disk)
  }
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  const c=khEco.get('craft'),p=khEco.get('plans'),m=khEco.get('market');
  const id='cold4',plan='plan-cold4',row=c.recipes[id],title=task.old&&!task.disk?'冰鳟冷盘':'赤尾鲤冷盘';
  assert.equal(row.name,title);assert.equal(row.job,'cook');assert.equal(row.need,175);
  assert.equal(row.out,2);assert.equal(row.minutes,20);assert.equal(row.effect.still,4);
  assert.equal(JSON.stringify(row.input),'[["fish4",3],["herb3",1]]');
  assert.equal(khEco.catalog.fish4.name,'赤尾鲤');assert.equal(khEco.catalog.herb3.name,'雪参');
  assert.equal(p.catalog[plan].recipe,id);assert.equal(p.catalog[plan].name,'特级'+title+'图纸');
  const ids=[id,plan];
  const goods=ids.map(k=>m.items.find(a=>a.id===k));
  assert.equal(goods[0].name,'特级'+title);assert.equal(goods[1].name,p.catalog[plan].name);
  const state=()=>CH.khEco.market;
  const stock=()=>[CH.khEco.gather.work.stock[id],p.count(CH.khEco,plan)].join('/');
  const trade=a=>{const result=m.trade(CH,a);assert(result.ok,JSON.stringify(result))};
  if(!task.disk){
    assert(addChar(newChar('seal','human','mage','临时试菜')));CH.gold=5000;CH.lv=40;socWorld();trade();
    assert(khEco.tx(CH,d=>c.changeStock(d,id,3)&&p.change(d,plan,2)));
    task.lots=[];task.prices=goods.map(g=>g.price).join('/');
    for(const mat of ids){
      trade({kind:'sell',mat,qty:1,start:61,buy:100,seq:state().seq});task.lots.push(-state().seq)
    }
    assert.equal(stock(),'2/1');task.gold=CH.gold;task.disk=khReadDisk();return
  }
  loadGame();assert.equal(task.prices,goods.map(g=>g.price).join('/'));assert.equal(stock(),'2/1');
  for(const [i,lot] of task.lots.entries()){
    assert.equal(state().orders.find(x=>x.id===lot).mat,ids[i]);
    trade({kind:'cancel',id:lot});assert(!m.trade(CH,{kind:'cancel',id:lot}).ok)
  }
  assert.equal(stock(),'3/2');assert.equal(CH.gold,task.gold);assert(khCheckImport(JSON.parse(khReadDisk())));
  loadGame();assert.equal(stock(),'3/2');assert.equal(CH.gold,task.gold);
  console.log('通过 · '+(task.old?'改名跨版':'同版')+'冷盘及图纸的配方、商品名、价格、挂单、撤回防重与重新读档')
}
(async()=>{
  const file=path.resolve(process.argv[2]||'index.html'),from=process.argv.find(a=>a.startsWith('--from='))?.slice(7);
  const t={old:!!from};
  await sandbox(round,t,from?path.resolve(from):file);await sandbox(round,t,file)
})().catch(e=>{console.error(e);process.exitCode=1});
