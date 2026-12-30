'use strict';
// node tests/eco-craft-test.cjs index.html。只使用内存档，配方及实装效果从正式构建读取。
const sandbox=require('./world-sandbox.cjs');
async function suite(){
  const flush=async()=>{for(let i=0;i<36;i++)await Promise.resolve()};
  let time=1798500000000;
  Date.now=()=>time;Math.random=mkRng(171);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=newChar('seal','human','warrior','铁砧');ch.lv=40;eachSkillBar(ch,lvLearn);
  assert(addChar(ch));enterCity();await flush();
  const craft=khEco.get('craft'),{act,jobs,recipes,order}=craft;
  const w=()=>ch.khEco?.gather.work,seq=()=>w()?.seq||0;
  const stock=k=>w()?.stock[k]||0,raw=k=>ch.khEco?.mats[k]||0;
  const make=(id,count=1)=>act(ch,{kind:'make',id,count,seq:seq()});
  const use=(id,replace)=>act(ch,{kind:'use',id,replace,seq:seq()});
  const deliver=q=>act(ch,{kind:'deliver',id:q.id,day:q.day,seq:seq()});
  const state=()=>JSON.stringify([ch.khEco,ch.pot,ch.gold,ch.khBagCap]);
  const reject=fn=>{const before=state();assert(!fn());assert.equal(state(),before)};
  const failure=fn=>{
    const write=localStorage.setItem;
    try{localStorage.setItem=()=>{throw Error('写盘失败')};reject(fn)}
    finally{localStorage.setItem=write}
  };
  function reload(){
    const data=JSON.parse(localStorage.getItem(SAVE_KEY));khCheckImport(data);
    const saved=data.chars.find(c=>c.id===ch.id);
    assert.equal(JSON.stringify(saved.khEco),JSON.stringify(ch.khEco));
    ch.khEco=saved.khEco
  }
  const button=k=>$('#pbody').querySelector('[data-k="'+k+'"]');
  const tap=k=>{const b=button(k);assert(b?.onclick&&!b.disabled,'未能点击 '+k);b.onclick()};
  const footer=t=>{const b=$('#pbtns').children.find(b=>b.textContent===t);assert(b?.onclick,t);b.onclick()};
  const normal={forge:'mine,wood',alchemy:'herb,fish',leather:'skin,herb',joinery:'wood,mine',cook:'fish,herb'};
  const cross={fitting:'grip',draught:'ration',pack:'tool',tack:'plate',camp:'patch',feast:'tonic'};
  const oldPot=ch.pot,oldGold=ch.gold,all=Object.values(recipes).filter(r=>r.legacy);
  assert.equal(all.length,60);
  for(const [j,raws] of Object.entries(normal)){
    assert.equal(jobs[j].raw.join(','),raws);
    assert.equal(jobs[j].items.length,3);
    assert.equal(all.filter(r=>r.job===j).length,12)
  }
  assert.equal(ch.khEco,undefined);reject(()=>make('stone1'));
  assert(khEco.tx(ch,d=>{
    d.gather={skills:['herb','skin'],trades:['forge','joinery'],xp:{herb:15,skin:30}};
    return Object.keys(khEco.catalog).every(k=>khEco.change(d,k,2000))
  }));
  reload();assert(!w());
  for(const id of ['stone0','stone5','constructor','stone2','fitting1',2])reject(()=>make(id));
  for(const count of [0,-1,1.5,100,Infinity,'1'])reject(()=>make('stone1',count));
  reject(()=>act({...ch},{kind:'make',id:'stone1',seq:0,count:1}));
  reject(()=>act(ch,{kind:'give',id:'stone1',seq:0}));
  failure(()=>make('grip1'));assert(!w());
  let back=0;
  craft.open(()=>back++,{raw:'mine'});
  tap('legacy');tap('item-fitting');assert.match($('#pbody').innerHTML,/data-k="make" disabled/);
  tap('part-grip1');const first=button('make').onclick;
  first();first();assert.equal(stock('grip1'),1);assert.equal(raw('wood1'),1998);assert.equal(raw('mine1'),1999);
  tap('previous');failure(()=>make('fitting1'));tap('make');
  assert.equal(stock('fitting1'),1);assert.equal(stock('grip1'),0);
  assert.equal(raw('mine1'),1995);assert.equal(raw('wood1'),1996);
  assert.equal(w().xp.joinery,1);assert.equal(w().xp.forge,3);
  reject(()=>act(ch,{kind:'make',id:'stone1',seq:0,count:1}));
  tap('stock');failure(()=>use('fitting1'));tap('use-fitting1');
  assert.equal(w().buffs['兵刃'].id,'fitting1');assert(!stock('fitting1'));
  tap('makeTab');tap('item-stone');tap('batch');tap('make');
  assert.equal(stock('stone1'),5);tap('stock');tap('use-stone1');footer('取消');
  assert.equal(stock('stone1'),5);reject(()=>use('stone1'));tap('use-stone1');footer('确认替换');
  assert.equal(w().buffs['兵刃'].id,'stone1');assert.equal(stock('stone1'),4);
  tap('back');assert.equal(back,1);uiShow('');
  console.log('通过 · 旧档、扣料和回滚、木工转锻造、批量制作、重复点击与替换确认');

  // 批量配方测试为每一门单独给临时角色设置对应执照。真实导师和跨业购买另由职业专项验证。
  const specialize=j=>assert(khEco.tx(ch,d=>{d.gather.trades=[j];return true}));
  for(const [j,job] of Object.entries(jobs)){
    specialize(j);
    const id=job.items[0]+'1';
    const need=job.need[3]-(w().xp[j]||0);
    for(let left=need-1;left>0;left-=99)assert(make(id,Math.min(left,99)));
    reject(()=>make(job.items[0]+'4'));
    assert(make(id));assert.equal(w().xp[j],job.need[3]);
    reject(()=>make(job.items[0]+'4'));
    const plans=khEco.get('plans');
    for(const r of all.filter(r=>r.job===j&&r.t>1)){
      const page='plan-'+r.id;
      assert(khEco.tx(ch,d=>plans.change(d,page,1)));
      reject(()=>make(r.id));
      assert(plans.learn(ch,page));
      assert.equal(plans.count(ch.khEco,page),0)
    }
  }
  const qty=k=>recipes[k]?stock(k):raw(k);
  for(const r of all){
    const {id,t,job,input}=r,part=cross[r.key];specialize(job);
    assert.equal(input[0][0],jobs[job].raw[0]+t);assert.equal(input[1][0],jobs[job].raw[1]+t);
    assert.equal(input.length,part?3:2);
    if(part)assert.equal(input[2].join(','),part+t+',1');
    const before=input.map(([k])=>qty(k)),count=part?6:12,b=stock(id);
    assert(make(id,count),id);assert.equal(stock(id),b+count);
    input.forEach(([k,n],i)=>assert.equal(qty(k),before[i]-n*count,k));
    if(t>1)assert(input[0][1]>recipes[r.key+(t-1)].input[0][1])
  }
  assert.deepEqual(Object.values(w().xp),[200,200,200,200,200]);
  assert.equal(ch.gold,oldGold);assert.equal(ch.pot,oldPot);
  assert.equal(ch.khEco.gather.skills.join(','),'herb,skin');
  assert.equal(JSON.stringify(ch.khEco.gather.xp),'{"herb":15,"skin":30}');
  for(const r of all){
    const b=stock(r.id);
    assert(use(r.id,w().buffs[r.slot]?.id),r.id);
    assert.equal(stock(r.id),b-1);
    if(r.key==='pack')assert.equal(khBagCap(ch),48+r.t*2);
    else assert.equal(w().buffs[r.slot].id,r.id)
  }
  reject(()=>use('pack1'));reject(()=>use('pack4'));
  assert(khEco.tx(ch,(d,wallet)=>{wallet.gold=100000;return true}));
  assert(khUtility(ch,'bag',56));assert.equal(khBagCap(ch),80);
  assert(khUtility(ch,'bag',80));assert.equal(khBagCap(ch),104);
  assert(!khUtility(ch,'bag',104));assert.equal(ch.gold,0);
  assert(saveGame());reload();
  for(const bad of [{extra:4},{at:0},{stock:{stone1:10000}},{stock:{stone5:1}},{xp:{forge:201}},
    {xp:{fish:3}},{orders:{forge:1e8}},{seq:-1},{bag:5},{buffs:{'兵刃':{id:'tool1',start:time}}}]){
    const data=JSON.parse(khSerialize(SAVE));Object.assign(data.chars[0].khEco.gather.work,bad);
    assert.throws(()=>khCheckImport(data))
  }
  console.log('通过 · 5 门生产 60 个配方逐一制作和使用、6 组配件、解锁门槛、等级上限、背包扩容和导入校验');

  let total=0;
  for(const job of Object.keys(jobs)){
    specialize(job);
    const q=order(job,2,time),alt=order(job,3,time);
    assert(khEco.tx(ch,d=>craft.changeStock(d,q.id,1)));const n=stock(q.id);
    reject(()=>deliver({...q,day:q.day-1}));failure(()=>deliver(q));assert(deliver(q));
    assert.equal(stock(q.id),n-1);total+=q.pay;assert.equal(ch.gold,total);
    reject(()=>deliver(alt));reload();reject(()=>deliver(q))
  }
  assert(khEco.tx(ch,d=>{d.gather.trades=['forge','cook'];return true}));
  const quote=order('forge',1,time);
  time-=86400000;reject(()=>deliver(order('forge',1,time)));time+=86400000;
  assert(await Journey.warp('pine'));khSetMode(0);
  const p=G.player,mod=khEco.get('gather'),power=()=>khCraftBonus(G,p,'power');
  reject(()=>make('tonic1'));reject(()=>deliver(quote));
  p.combat=true;reject(()=>use('stone1','fitting4'));p.combat=false;
  assert.equal(power(),.22);assert.equal(khCraftBonus(G,p,'guard'),.08);
  const mate={team:0};
  assert(!khCraftBonus(G,mate,'power'));G.party.push(mate);
  assert.equal(khCraftBonus(G,mate,'power'),.04);assert.equal(khCraftBonus(G,mate,'regen'),.05);
  assert.equal(khCraftBonus(G,mate,'guard'),0);G.party.pop();
  const duel=p.pineActor.duel;
  p.pineActor.duel=1;assert.equal(power(),0);p.pineActor.duel=duel;
  time+=80000;assert(use('tack4','tack4'));time-=80000;assert.equal(power(),0);time+=80000;
  // 再用一瓶战斗药水，下面同时核对 1 分钟爆发到期和长效增益仍在。
  assert(use('draught4'));
  const mode=G.kind;
  for(const v of ['arena','bg']){
    G.kind=v;assert(!power());reject(()=>use('stone1','fitting4'))
  }
  G.kind=mode;assert(!khCraftBonus({...G},p,'power'));
  const node=khEco.nodes(G).find(n=>n.skill==='herb'&&n.tier===1);
  assert(node);
  G.pine.p.x=node.x/G.pine.K;G.pine.p.y=node.y/G.pine.KY;
  CAM.x=p.x=node.x;CAM.y=p.y=node.y;G.calm=8;
  const n=raw('herb1');
  assert(mod.tap(G,...W2S(node.x+(node.dx||0),node.y+(node.dy||0))));
  for(let i=0;i<48;i++)mod.tick(G,.02);
  assert.equal(raw('herb1'),n);mod.tick(G,.02);assert.equal(raw('herb1'),n+1);
  assert.equal(ch.khEco.gather.xp.herb,16);assert.equal(stock('tool4'),5);
  G.khRide='horse';assert(Math.abs(khRideSpeed(G,p)-1.76)<.0001);G.khRide=null;
  p.hp=p.hpMax*.5;unitUpdate(G,p,.1);
  assert(Math.abs(p.hp/p.hpMax-.513)<.00001);
  khWorkshop();footer('随身制品');assert(!button('orders')&&!button('makeTab'));
  tap('use-dish4');footer('确认替换');assert.equal(w().buffs['餐食'].id,'dish4');
  tap('back');uiShow('');
  const enemy=G.units.find(u=>u.team===1&&u.mob&&u.alive&&!u.reset&&!u.pineActor?.gone);
  assert(enemy);
  p.x=enemy.x;p.y=enemy.y;
  assert(G.pine.fight.canHit(enemy,p));
  const attack=()=>heroMul(G,p,enemy,{}),hit=()=>{p.hp=p.hpMax;return dealDmg(G,enemy,p,300,{nocrit:1,melee:1})};
  const heal=()=>{p.hp=1;p.crit=0;return healU(G,p,p,90,false)};
  G.rnd=()=>.99;
  const k=attack(),hp=heal(),taken=hit();
  time+=60000;assert.equal(power(),.14);
  time+=30*60000;assert.equal(power(),0);
  assert(Math.abs(k/attack()-1.22)<.00001);assert(hp>heal());assert(taken>0&&taken<hit());
  assert.equal(khCraftBonus(G,p,'guard'),0);assert.equal(khBagCap(ch),104);
  await Journey.home();await flush();time+=86400000;
  const food=stock('ration1'),fish=raw('fish1');
  assert(make('ration1'));assert.equal(raw('herb1'),n);assert.equal(raw('fish1'),fish-1);
  assert.equal(stock('ration1'),food+1);assert(use('ration1'));assert.equal(stock('ration1'),food);
  assert.equal(w().buffs['餐食'].id,'ration1');assert.equal(ch.pot,oldPot);
  time+=600000;
  reject(()=>deliver(quote));const fresh=order('forge',1,time);assert(make(fresh.id));assert(deliver(fresh));
  assert.equal(Object.keys(w().buffs).length,0);reload();
  console.log('通过 · 五门委托、跨档防重和跨日、野外工具实采、马具、回血、伤害和减伤、宴席和随身制品、对战隔离、到期清除')

}
sandbox(suite).catch(e=>{console.error(e.stack);process.exitCode=1});
