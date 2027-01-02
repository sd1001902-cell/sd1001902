'use strict';
// node tests/eco-profession-test.cjs index.html。独立内存角色，两个主城用原生寻路，原料与订单只在测试内准备。
const sandbox=require('./world-sandbox.cjs');
async function suite(){
  const flush=async()=>{for(let i=0;i<42;i++)await Promise.resolve()};
  let time=1800000000000;
  Date.now=()=>time;Math.random=mkRng(175);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=Object.assign(newChar('seal','human','warrior','铁山'),{lv:40,gold:100000});
  eachSkillBar(ch,lvLearn);assert(addChar(ch));enterCity();await flush();
  const craft=khEco.get('craft'),market=khEco.get('market');
  const gather=()=>khEco.read(ch).gather,work=()=>gather().work,book=()=>ch.khEco.market;
  const footer=t=>$('#pbtns').children.find(b=>b.textContent===t);
  const press=t=>{const b=footer(t);assert(b?.onclick,'找不到 '+t);b.onclick()};
  const frame=()=>{
    NOW+=TICK;tickG(G);metaEvents();drainEvents(G);G.ev.length=0;
    if(!(G.tick%6))slowTick();
    assert(!KH_FAULT.open);assert(DT.free(G.pine.zone,G.pine.p.x,G.pine.p.y))
  };
  function walk(k){
    const d=G.pine,n=Capital.tutors().find(n=>n.key===k),q=Capital.approach(n.kind);
    assert(DT.free(d.zone,n.x,n.y)&&DT.free(d.zone,q.x,q.y),d.zone+k);
    if(dDist(n,d.p)>45){
      assert(Capital.tap(n.x,n.y-12));assert.equal(SCREEN,'play');
      assert(d.trip&&dDist(d.road.at(-1),q)<9);
      for(let i=0;i<2400&&d.trip;i++)frame()
    }
    assert(!d.trip&&dDist(n,d.p)<=45,'未走到 '+d.zone+' '+k+' '+dDist(n,d.p));
    const close=d.controls().filter(a=>a.id.startsWith('tutor-'));
    assert.equal(close.length,1,k);assert.equal(close[0].label,n.name);
    const [x,y]=W2S(n.x*d.K,(n.y-12)*d.KY);
    if(SCREEN==='play')PineField.tap(G,{x,y},true);
    assert.equal(SCREEN,'pop');assert($('#ptitle').textContent.includes(n.name),n.name);
    assert($('#pbody').innerHTML.includes(n.area))
  }
  const want=['mine','skin','forge','cook'];
  for(const zone of ['bell','sun']){
    if(zone==='sun'){await South.enter('sun');await flush()}
    assert.equal(G.pine.zone,zone);
    const people=Capital.tutors();
    assert.equal(people.length,10);
    assert.equal(new Set(people.map(n=>n.who)).size,10);
    assert.equal(G.pine.quest.residents().filter(a=>a.kind?.startsWith('tutor-')).length,10);
    for(const n of people){
      RegionAtlas.open();
      const sites=$('#s-region').querySelector('.ra-sites').querySelectorAll('[data-site]');
      assert.equal(sites.filter(el=>el.dataset.site?.startsWith('tutor-')).length,10);
      sites.find(el=>el.dataset.site===n.id).onclick();
      assert.equal(SCREEN,'play');
      assert(G.pine.trip&&dDist(G.pine.road.at(-1),Capital.approach(n.kind))<9);
      G.pine.stop();
      walk(n.key);
      if(zone==='bell'&&want.includes(n.key))press('学习'+n.name.slice(0,2));
      if(zone==='sun'&&!want.includes(n.key))assert(!footer('学习'+n.name.slice(0,2)));
      press('告辞');assert.equal(SCREEN,'play');assert(!PAUSED)
    }
  }
  assert.equal(gather().skills.join(','),'mine,skin');assert.equal(gather().trades.join(','),'forge,cook');
  console.log('通过 · 两城 20 位导师逐一沿路抵达、现场点按与名牌、双选独立和第三门受限');

  const disk=()=>{
    const data=JSON.parse(localStorage.getItem(SAVE_KEY));khCheckImport(data);
    const saved=data.chars.find(c=>c.id===ch.id);
    assert.equal(JSON.stringify(saved.khEco),JSON.stringify(ch.khEco));
    assert.equal(saved.gold,ch.gold);ch.khEco=saved.khEco
  };
  const action=(kind,id)=>craft.act(ch,{kind,id,seq:work()?.seq||0,count:1});
  const make=id=>action('make',id),use=id=>action('use',id);
  const qty=k=>work()?.stock[k]||0;
  const trade=a=>market.trade(ch,a).ok;
  const sell=(mat,qty=1,start=1000,buy=1200)=>({kind:'sell',mat,qty,start,buy,seq:book().seq});
  const reject=fn=>{
    const read=()=>JSON.stringify([SAVE.chars.map(c=>[c.khEco,c.gold,c.pot]),SAVE.khMarket,khReadDisk()]);
    const prev=read();assert(!fn());assert.equal(read(),prev)
  };
  function failure(fn){
    const save=khWriteDisk;khWriteDisk=()=>false;
    try{reject(fn)}finally{khWriteDisk=save}
  }
  assert(khEco.tx(ch,d=>Object.keys(khEco.catalog).every(k=>khEco.change(d,k,100))));
  const info=id=>craft.inspect(ch,id);
  assert(!info('bogus')&&!info('grip1').canMake&&!info('grip1').learned);
  assert(info('edge1').canMake&&!info('stone1').canMake);
  // 在同一临时角色模拟旧拜师记录，继续验证旧制品的加工、使用与冻结。
  assert(khEco.tx(ch,d=>{d.gather.oldTrades=['forge','cook','joinery'];return true}));
  assert(info('stone1').canMake&&info('stone1').unlocked&&!info('stone2').unlocked);
  assert.equal(info('fitting1').input[2].missing,1);
  assert.equal(khEco.get('gather').progress(ch,'mine').next.level,10);
  reject(()=>make('grip1'));reject(()=>make('fitting1'));
  assert(trade());

  // 旧制品仍可经真人寄售流通。另建一名临时工匠，以真实库存交易，不改公共挂单的角色视图。
  const peer=Object.assign(newChar('seal','human','warrior','临时工匠'),{lv:40,gold:10000});
  assert(addChar(peer));assert(market.trade(peer).ok);pickChar(0);
  const peerQty=id=>khEco.read(peer).gather.work?.stock[id]||0;
  function other(fn){
    assert.equal(CH,ch);
    pickChar(1);
    try{return fn()}finally{pickChar(0)}
  }
  function offer(id){
    const before=peerQty(id);
    const shared=other(()=>{
      assert(khEco.tx(peer,d=>craft.changeStock(d,id,1)));
      const m=peer.khEco.market;
      assert(market.trade(peer,{kind:'sell',mat:id,qty:1,start:10,buy:100,seq:m.seq}).ok);
      return peer.khEco.market.orders.find(o=>o.id===-peer.khEco.market.seq).shared
    });
    assert.equal(peerQty(id),before);
    // 别人的单不抄进本角色存档，换回来要刷新一次货架才看得到。
    assert(trade());const row=book().orders.find(o=>o.id===shared);
    assert(row&&row.mat===id&&row.seller===peer.name&&row.qty===1);
    return row
  }
  function bid(row,limit){
    const funds=peer.gold;
    assert(other(()=>market.trade(peer,{kind:'bid',id:row.shared,limit}).ok));
    assert.equal(peer.gold,funds-limit);
    const real=SAVE.khMarket.orders.find(x=>x.id===row.shared);
    assert(real&&real.owner===ch.id&&real.leader===peer.id&&real.top===limit)
  }
  const grip=offer('grip1'),sellerGold=peer.gold;
  const pay={kind:'buy',id:grip.id},balance=ch.gold;
  failure(()=>trade(pay));assert(trade(pay));reject(()=>trade(pay));
  assert.equal(peer.gold,sellerGold+90);assert.equal(qty('grip1'),1);assert.equal(ch.gold,balance-grip.buy);assert(!work().xp.joinery);
  assert(info('fitting1').canMake&&info('grip1').canUse);
  assert(make('fitting1'));assert.equal(qty('grip1'),0);assert.equal(qty('fitting1'),1);
  reject(()=>trade(sell('grip1')));
  const ask=sell('fitting1');failure(()=>trade(ask));assert(trade(ask));reject(()=>trade(ask));
  assert.equal(qty('fitting1'),0);assert(!info('fitting1').canUse);reject(()=>use('fitting1'));disk();
  const cancel={kind:'cancel',id:-book().seq};
  failure(()=>trade(cancel));assert(trade(cancel));reject(()=>trade(cancel));
  assert(use('fitting1'));assert.equal(info('stone1').replace,'fitting1');reject(()=>trade(sell('fitting1')));
  assert(make('ration1'));assert(trade(sell('ration1')));const expired=-book().seq;
  assert(make('ration1'));assert(trade(sell('ration1',1,10,100)));const sold=-book().seq;
  const o=book().orders.find(x=>x.id===sold),gold=ch.gold,peerGold=peer.gold;
  bid(o,80);
  // 有人出价的半小时后落槌，没人要的挂满 12 小时才退。
  assert(saveGame());disk();time+=31*60000;failure(()=>trade());assert(trade());
  assert(book().orders.some(x=>x.id===expired)&&!book().orders.some(x=>x.id===sold));
  time+=12*3600000;failure(()=>trade());assert(trade());disk();assert(trade());
  assert.equal(qty('ration1'),1);assert.equal(ch.gold,gold+9);
  assert.equal(peerQty('ration1'),1);assert.equal(peer.gold,peerGold-10);
  assert.equal(book().log.filter(r=>r.id===sold&&r.kind==='sold').length,1);
  assert.equal(book().log.filter(r=>r.id===expired&&r.kind==='expire').length,1);
  assert(!Object.keys(ch.khEco.mats).some(k=>craft.recipes[k]));
  console.log('通过 · 向其他工匠买柄制配件、上架冻结与消耗互斥、失败回滚、离线流拍和售出只结算一次');
  // 同一商品既能自用又可再加工。把每种制品放入独立角色库存，核验全部商品号的挂拍和退还。
  assert(khEco.tx(ch,d=>Object.keys(craft.recipes).every(id=>craft.changeStock(d,id,1))));
  for(const id of Object.keys(craft.recipes)){
    const amount=qty(id);assert(trade(sell(id)),id);assert.equal(qty(id),amount-1);
    assert(trade({kind:'cancel',id:-book().seq}));assert.equal(qty(id),amount)
  }
  disk();const saved=JSON.parse(khReadDisk());
  for(const patch of [{trades:['forge','cook','joinery']},{trades:['forge','forge']},{trades:['mine']},{changed:-2},{legacy:{mine:4}}]){
    const data=JSON.parse(JSON.stringify(saved));Object.assign(data.chars[data.cur].khEco.gather,patch);
    assert.throws(()=>khCheckImport(data))
  }
  // 对在售制品竞拍。包满时只保留冻结，腾位后补发且只发一次。
  const award=offer('grip1'),peerBefore=peer.gold;
  const item=award.mat,initial=qty(item),funds=ch.gold;
  assert(trade({kind:'bid',id:award.id,limit:37}));
  assert(khEco.tx(ch,d=>craft.changeStock(d,item,9999-initial)));
  time+=31*60000;assert(trade());disk();assert(trade());
  assert.equal(qty(item),9999);assert.equal(ch.gold,funds-37);assert.equal(peer.gold,peerBefore);assert(book().orders.some(o=>o.id===award.id));
  assert(khEco.tx(ch,d=>craft.changeStock(d,item,-1)));assert(trade());disk();assert(trade());
  assert.equal(qty(item),9999);assert.equal(ch.gold,funds-10);assert.equal(peer.gold,peerBefore+9);
  assert.equal(book().log.filter(r=>r.id===award.id&&r.kind==='won').length,1);
  assert(khEco.tx(ch,d=>craft.changeStock(d,item,initial-9999)));
  assert(trade(sell('ration1',1,12,16)));
  const owner=book().orders.find(o=>o.id===-book().seq);
  const normalGold=ch.gold,lastFunds=peer.gold;
  ch.gold=Number.MAX_SAFE_INTEGER;
  reject(()=>other(()=>market.trade(peer,{kind:'buy',id:owner.shared}).ok));
  bid(owner,15);time+=32*60000;
  // 新挂单卖家金币已满时保留实物与担保。恢复可收款后刷新一次，按新单 10% 整单向上取整。
  assert(trade());assert.equal(ch.gold,Number.MAX_SAFE_INTEGER);assert.equal(peer.gold,lastFunds-15);
  assert(book().orders.some(o=>o.id===owner.id));assert.equal(peerQty('ration1'),1);
  ch.gold=normalGold;assert(trade());assert(trade());disk();
  assert.equal(ch.gold,normalGold+10);assert.equal(peer.gold,lastFunds-12);assert.equal(peerQty('ration1'),2);
  assert.equal(book().log.filter(r=>r.id===owner.id&&r.kind==='sold'&&r.tax===10).length,1);
  const cursor=book().at;time-=2*86400000;assert(trade());assert.equal(book().at,cursor);time=cursor;
  console.log('通过 · 制品满包竞拍与退差、金币上限和时钟回拨');
  const old=work().xp.forge;
  walk('forge');press('放弃锻造');press('取消');assert(gather().trades.includes('forge'));
  press('放弃锻造');press('确认放弃');press('告辞');
  walk('joinery');press('学习木工');assert(!footer('放弃木工'));press('告辞');disk();
  reject(()=>make('stone1'));assert(make('grip1'));assert.equal(work().xp.forge,old);
  time+=86400000;walk('joinery');press('放弃木工');press('确认放弃');press('告辞');
  walk('forge');press('学习锻造');press('告辞');assert.equal(work().xp.forge,old);assert(make('stone1'));
  console.log('通过 · '+Object.keys(craft.recipes).length+' 个制品可上架与撤单，三门坏档拦截，转行保留熟练度、重学和限时检查');

  // 中、高、特各档都同时核对角色等级和实采次数，旧版已解锁品阶保留。
  const thresholds={mine:[20,60,120],herb:[24,72,144],skin:[16,48,96],wood:[22,66,132],fish:[14,42,84]};
  const mod=khEco.get('gather');
  for(const [key,need] of Object.entries(thresholds)){
    for(const [i,n] of need.entries()){
      const level=10*(i+1);
      for(const [lv,count,ok] of [[level-1,n,false],[level,n-1,false],[level,n,true]]){
        ch.lv=lv;
        ch.khEco.gather={skills:[key],xp:{[key]:count},legacy:{}};
        mod.open(()=>{},key);
        const html=$('#pbody').innerHTML;
        assert.equal(html.includes(craft.grades[i+1]+' · 可采'),ok,key+' '+lv+' '+count)
      }
    }
  }
  ch.lv=40;ch.khEco.gather={skills:['mine','skin'],xp:{mine:30,skin:17}};
  mod.open(()=>{},'mine');assert($('#pbody').innerHTML.includes('特级 · 可采'));uiShow('');
  assert(saveGame());disk();await Journey.home();await flush();assert(await Journey.warp('pine'));khSetMode(0);
  const take=(tier,id)=>mod.skin(ch,{x:G.player.x+2,y:G.player.y,id,tier});
  assert(take(3,'old-skin'));assert.equal(gather().legacy.mine,4);assert.equal(gather().legacy.skin,3);
  assert(!take(4,'no-early-promotion'));disk();
  ch.lv=9;ch.khEco.gather={skills:['skin'],xp:{skin:16},legacy:{}};
  assert(!take(2,'low-level'));ch.lv=10;assert(take(2,'on-time'));assert.equal(gather().xp.skin,17);
  console.log('通过 · 45 组等级与实采边界、原档已解锁品阶、新角色剥皮校验');

}
sandbox(suite).catch(e=>{console.error(e.stack);process.exitCode=1});
