'use strict';
// node tests/eco31-craft-test.cjs index.html。正式构建、独立内存档。外组接口用局部替身检查调用次数和回滚。
const sandbox=require('./world-sandbox.cjs');
async function suite(){
  const now=1800000000000;Date.now=()=>now;Math.random=mkRng(3105);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=Object.assign(newChar('seal','human','mage','铸云'),{lv:40,gold:80000});
  eachSkillBar(ch,lvLearn);assert(addChar(ch));enterCity();
  for(let i=0;i<42;i++)await Promise.resolve();
  const c=khEco.get('craft'),p=khEco.get('plans'),m=khEco.get('market');
  const tx=f=>khEco.tx(ch,f),work=()=>ch.khEco.gather.work,q=id=>c.inspect(ch,id);
  const run=(id,kind='make',count=1,seq=q(id).seq)=>c.act(ch,{id,kind,count,seq});
  const snapshot=()=>JSON.stringify([ch.gold,ch.khEco,khReadDisk()]);
  function reject(f){const s=snapshot();assert(!f());assert.equal(snapshot(),s)}
  function fail(f){const write=khWriteDisk;try{khWriteDisk=()=>false;reject(f)}finally{khWriteDisk=write}}
  function reload(){
    const s=JSON.parse(khReadDisk());khCheckImport(s);const saved=s.chars[s.cur];
    assert.equal(saved.gold,ch.gold);assert.equal(JSON.stringify(saved.khEco),JSON.stringify(ch.khEco));
    ch.khEco=saved.khEco
  }
  const tap=k=>{const b=$('#pbody').querySelector('[data-k="'+k+'"]');assert(b?.onclick&&!b.disabled,k);b.onclick()};
  const foot=t=>{const b=$('#pbtns').children.find(b=>b.textContent===t);assert(b?.onclick,t);b.onclick()};
  const fees={case3:1300,box3:1100,drum4:3400,bench3:900,satchel3:2400};
  const tools=['repairkit3','repairbot4'],all=Object.values(c.recipes),plans=Object.values(p.catalog);
  assert.equal(all.length,112);assert.equal(plans.length,87);
  assert.equal(all.slice(-2).map(r=>r.id).join(),tools.join());
  assert.equal(plans.slice(-2).map(r=>r.id).join(),'plan-repairkit3,plan-repairbot4');
  const price=id=>m.items.find(x=>x.id===id).marketPrice;
  const icon=id=>c.icon(c.recipes[id]);
  assert.notEqual(icon('pot4'),icon('banquet4'));
  for(const id of ['pot4','banquet4'])assert.equal(m.items.find(x=>x.id===id).icon(),icon(id));
  for(const row of [...all,...plans]){
    if(row.legacy)assert.equal(row.marketPrice,undefined);
    else assert(Number.isSafeInteger(row.marketPrice)&&row.marketPrice>0&&row.marketPrice===price(row.id),row.id)
  }
  assert.equal(c.modern.filter(r=>r.workFee).length,5);
  for(const [id,v] of Object.entries(fees)){assert.equal(q(id).workFee,v);assert.equal(price(id),v*2)}
  assert.equal(price('hook3'),15);assert.equal(price('plan-hook3'),70);
  assert.equal(price('pouch3'),40);assert.equal(price('banquet4'),230);
  assert.equal(p.catalog['plan-hoop2'].price,100);assert.equal(price('plan-hoop2'),45);
  for(const job of Object.keys(c.jobs))for(let t=1;t<=4;t++)for(let n=0;n<30;n++){
    const o=c.order(job,t,now+n*86400000);
    assert(!tools.includes(o.id));assert.equal(o.pay,Math.ceil(c.recipes[o.id].cost*1.15))
  }
  const paper='plan-repairkit3',other={khCorpses:{rows:[{plan:paper}]},khLoot:[{plan:paper}]};
  const d=JSON.parse(JSON.stringify(khEco.read(ch)));
  assert(p.change(d,paper,9997,other));assert(!p.change(d,paper,1,other));
  assert(p.change(d,paper,1,ch));other.khLoot=[];
  assert(!p.change(d,paper,1,other));other.khCorpses.rows=[];
  assert(p.change(d,paper,1,other));assert(!p.change(d,paper,1,other));
  assert.equal(p.count(khEco.read(ch),paper),0);
  console.log('通过 · 94 项市场价、原委托轮换、目标角色的尸体和首领箱预留');
  assert(tx(d=>{
    d.gather={oldTrades:[],trades:['forge','joinery']};
    return c.changeStock(d,'rivet1',1)
  }));
  const supply=(r,gold,n)=>tx((d,wallet)=>{
    d.gather.trades=[r.job];d.gather.work.xp[r.job]=Math.max(r.need,d.gather.work.xp[r.job]||0);wallet.gold=gold;
    for(const [id,qty] of r.input){
      if(c.recipes[id]?!c.changeStock(d,id,n*qty):!khEco.change(d,id,n*qty))return false
    }
    return p.change(d,'plan-'+r.id,1)
  });
  for(const [id,v] of Object.entries(fees)){
    const r=c.recipes[id],plan='plan-'+id;
    assert(supply(r,v-1,4));assert(p.learn(ch,plan));
    assert(!q(id).canMake);reject(()=>run(id));assert(tx((d,w)=>{w.gold=v*2;return true}));
    assert.equal(q(id).max,2);reject(()=>run(id,'make',3));
    const seq=q(id).seq;
    fail(()=>run(id,'make',2));
    assert(run(id,'make',2));assert.equal(ch.gold,0);assert.equal(q(id).count,2);
    reject(()=>run(id,'make',2,seq));reload();
    assert(tx((d,w)=>{w.gold=10000;return true}));
    reject(()=>run(id,'make',1,seq)); // 已补足钱和材料，旧点击仍失效。
    if(id==='bench3'){
      c.open(()=>{},{job:r.job,t:r.t});tap('item-bench');tap('make');
      assert.match($('#pbody').innerHTML,/900 金/);foot('取消');assert.equal(ch.gold,10000);
      tap('make');foot('支付并制作');assert.equal(ch.gold,9100);assert.equal(q(id).count,3)
    }
    const gold=ch.gold;assert(run(id,'use'));assert.equal(ch.gold,gold);reload()
  }
  console.log('通过 · 五件永久品双批扣费、缺钱、确认取消、写盘失败、重读及安装不再扣费');
  // 与配方分开列明开市用量和单价。按整批售出且新单收 10% 计算，不能跟着错误配方一起变。
  const bills=[
    [['mine3',12,11],['frame2',4,10],['strap2',4,10]],
    [['wood4',12,32],['mine4',7,32],['hoop2',2,9],['oil2',1,13],['glue2',1,12]]
  ];
  for(const [i,id] of tools.entries()){
    const r=c.recipes[id],plan='plan-'+id;
    assert.equal(price(id),[150,900][i]);assert.equal(price(plan),[1140,3355][i]);
    assert.equal(q(id).repairMode,['box','robot'][i]);assert(!q(id).workFee);
    const bill=bills[i],gross=r.out*price(id);
    assert.equal(JSON.stringify(r.input),JSON.stringify(bill.map(([key,n])=>[key,n])));
    const cost=bill.reduce((sum,[key,n,base])=>{
      if(c.recipes[key])assert.equal(price(key),base);
      if(m.base)assert.equal(m.base(key),base);
      return sum+n*base
    },0);
    assert.equal(cost,[212,651][i]);assert.equal(gross,[300,900][i]);
    assert.equal(gross-Math.ceil(gross/10)-cost,[58,159][i]);
    assert.equal(p.roll(r.t,p.chances[i?'raid':'normal']*.999,i?'raid':'normal'),plan);
    assert(supply(r,10000,2));reject(()=>run(id));fail(()=>p.learn(ch,plan));assert(p.learn(ch,plan));
    assert.equal(p.count(ch.khEco,plan),0);const before=q(id).input;
    for(const {id:key,have,need} of before){
      const adjust=n=>tx(d=>c.recipes[key]?c.changeStock(d,key,n):khEco.change(d,key,n));
      const take=have-need+1;
      assert(adjust(-take));
      assert.equal(q(id).max,0);assert(!q(id).canMake);
      assert.equal(q(id).input.find(s=>s.id===key).missing,1);
      reject(()=>run(id));assert(adjust(take))
    }
    assert.equal(q(id).max,2);reject(()=>run(id,'make',3));
    fail(()=>run(id));assert(run(id));assert.equal(ch.gold,10000);
    assert.equal(q(id).count,[2,1][i]);q(id).input.forEach((k,i)=>assert.equal(k.have,before[i].have-k.need));
    reject(()=>run(id,'use'));reject(()=>run(id,'bogus'));reload()
  }
  const original=khEco.get;let service='';
  khEco.get=k=>k==='repair'?{open(mode,back){service=mode;back()}}:original(k);
  try{
    c.open(()=>{});tap('stock');
    for(const id of tools){
      const s=snapshot();tap('use-'+id);assert.equal(service,q(id).repairMode);assert.equal(snapshot(),s)
    }
  }finally{khEco.get=original}
  console.log('通过 · 箱 12/4/4、机器人 12/7/2/1/1，成本 212/651，批毛利 58/159，逐项缺一件不扣，学习、入库、转交不预扣（模拟服务）');
  const calls=[],order=c.order('joinery',1,now);
  let stop='',lock=true;
  const aid={
    restricted:(who,id,d)=>lock&&id===order.id?d.gather.work.stock[id]:0,
    consume(who,id,n,d){
      if(who!==ch||d===ch.khEco)throw Error('未使用当前角色草稿');
      calls.push(id+'*'+n);return id!==stop
    }
  };
  khEco.get=k=>k==='aid'?aid:original(k);
  try{
    assert(tx(d=>p.change(d,'plan-frame2',1)&&c.changeStock(d,order.id,2)&&c.changeStock(d,'edge1',1)));
    stop='plan-frame2';reject(()=>p.learn(ch,stop));stop='';assert(p.learn(ch,'plan-frame2'));
    stop='edge1';reject(()=>run('edge1','use'));stop='';assert(run('edge1','use'));
    stop='hoop2';reject(()=>run('repairbot4'));stop='';calls.length=0;assert(run('repairbot4'));
    assert.equal(calls.join(),'wood4*12,mine4*7,hoop2*2,oil2*1,glue2*1');
    const deliver=()=>c.act(ch,{kind:'deliver',id:order.id,seq:work().seq,day:order.day});
    calls.length=0;reject(deliver);lock=false;assert(deliver());assert.equal(calls.length,0)
  }finally{khEco.get=original}
  console.log('通过 · 受助材料、学习与使用失败整笔回滚，委托不扣受限量（模拟互助）');
  assert(!c.canShare(ch,'pot4'));
  resetPlay();G=newDungeon(charStats(ch),'ruins',991,{auto:false,done:[]});G.bar=ch.bar;SCREEN='play';PAUSED=false;
  const u=G.player;u.combat=true;assert(!c.canShare(ch,'banquet4'));u.combat=false;
  const stock=JSON.stringify(work().stock);
  for(const id of ['banquet4','pot4']){
    const stages=[];
    assert(c.canShare(ch,id));assert(!c.serve(ch,id,ch.khEco,stages));
    fail(()=>tx(d=>c.serve(ch,id,d,[])));assert(c.canShare(ch,id));
    assert(tx(d=>c.serve(ch,id,d,stages)&&!c.serve(ch,id,d,stages)));
    assert.equal(stages.length,1);assert(stages[0]());assert(!stages[0]());
    assert(!c.canShare(ch,id));assert.equal(JSON.stringify(work().stock),stock)
  }
  assert.equal(khCraftBonus(G,u,'power'),.03);u.hp=u.hpMax*.1;c.tick(G,u,1);assert(u.hp>u.hpMax*.1);
  u.hp=u.hpMax*.1;c.tick(G,u,1);assert.equal(u.hp,u.hpMax*.1);
  console.log('通过 · 团队宴席和药鼎脱战使用、不覆盖、不预扣真人库存及每人一次（不含居民账本）')
}
sandbox(suite).catch(e=>{console.error(e.stack);process.exitCode=1});
