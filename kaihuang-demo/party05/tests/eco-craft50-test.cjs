'use strict';
// node tests/eco-craft50-test.cjs index.html。正式构建，隔离内存角色，原有接口链。
const sandbox=require('./world-sandbox.cjs');
async function suite(){
  let now=1800000000000;Date.now=()=>now;Math.random=mkRng(501);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=Object.assign(newChar('seal','human','mage','寻工'),{lv:40,gold:80000});
  eachSkillBar(ch,lvLearn);assert(addChar(ch));enterCity();
  for(let i=0;i<42;i++)await Promise.resolve();
  const c=khEco.get('craft'),m=khEco.get('market'),p=khEco.get('plans');
  const w=()=>ch.khEco.gather.work,info=id=>c.inspect(ch,id),count=id=>info(id).count;
  const tx=fn=>khEco.tx(ch,fn),act=(kind,id,n=1)=>c.act(ch,{kind,id,seq:info(id).seq,count:n,replace:info(id).replace});
  const make=(id,n=1)=>act('make',id,n),use=id=>act('use',id),config=(k,v)=>c.configure(ch,w().seq,k,v);
  const snapshot=()=>JSON.stringify([ch.khEco,ch.gold,ch.pot,khReadDisk()]);
  function reject(f){const before=snapshot();assert(!f());assert.equal(snapshot(),before)}
  function failure(f){const saved=khWriteDisk;try{khWriteDisk=()=>false;reject(f)}finally{khWriteDisk=saved}}
  function reimport(){
    const data=JSON.parse(khReadDisk());khCheckImport(data);
    assert.equal(JSON.stringify(data.chars[data.cur].khEco),JSON.stringify(ch.khEco))
  }
  const rows=c.modern,legacy=Object.values(c.recipes).filter(r=>r.legacy);
  assert.equal(legacy.length,60);assert.equal(c.list(ch).length,52);
  assert.equal(rows.length,52);assert.equal(new Set(rows.map(x=>x.name)).size,52);
  assert.equal(rows.filter(r=>r.part).length,10);
  assert.equal(Object.values(p.catalog).filter(r=>!r.legacy).length,42);
  const jobs=Object.keys(c.jobs);
  for(const j of jobs){
    assert.equal([1,2,3,4].map(t=>c.atTier(j,t).length).join(','),j==='forge'?'2,2,4,3':j==='joinery'?'2,2,3,4':'2,2,3,3');
    for(let t=1;t<=4;t++)assert(c.atTier(j,t).some(r=>!r.part&&r.input.every(([k])=>khEco.catalog[k])))
  }
  for(const row of rows.filter(r=>r.part)){
    assert(row.input.every(([k])=>khEco.catalog[k]));
    assert(new Set(row.uses.map(id=>c.recipes[id].job).filter(k=>k!==row.job)).size>=2,row.name)
  }
  for(const [i,a] of jobs.entries())for(const b of jobs.slice(i+1)){
    const pair=[a,b],top=rows.filter(r=>pair.includes(r.job)&&r.t===4&&!r.repairMode);
    assert.equal(top.length,6);assert.equal(top.filter(r=>r.input.every(([k])=>!c.recipes[k]||pair.includes(c.recipes[k].job))).length,2)
  }
  assert(tx(d=>{
    d.gather={oldTrades:[],trades:['forge'],skills:['herb','wood'],xp:{herb:10,wood:10},legacy:{}};
    return Object.keys(khEco.catalog).every(k=>khEco.change(d,k,5000))
  }));
  assert(make('rivet1'));assert.equal(count('rivet1'),3);reject(()=>use('rivet1'));reject(()=>make('stone1'));
  assert(tx(d=>c.changeStock(d,'rivet1',9994)));reject(()=>make('rivet1'));
  assert(tx(d=>c.changeStock(d,'rivet1',-9994)));
  for(let t=1;t<=4;t++)for(const j of jobs){
    assert(tx(d=>{d.gather.trades=[j];d.gather.work.xp[j]=Math.max(1,c.jobs[j].need[t-1]);return true}));
    for(const r of c.atTier(j,t)){
      const id=r.id;if(t>1){
        const plan='plan-'+id;
        assert(tx(d=>p.change(d,plan,1)));reject(()=>make(id));
        assert(p.learn(ch,plan));assert.equal(p.count(ch.khEco,plan),0)
      }
      assert(c.icon(r).includes('svg'));assert(info(id).canMake,id);
      const n=r.part?28:4,q=count(id),raw=info(id).input;
      failure(()=>make(id,n));assert(make(id,n),id);
      assert.equal(count(id),q+n*r.out);
      const used=info(id).input;
      raw.forEach(({have,need},i)=>assert.equal(used[i].have,have-need*n));
      if(r.part)reject(()=>use(id));
      reimport()
    }
  }
  assert.equal(c.list(ch).length,52);
  console.log('通过 · 52 个配方、42 张图纸、每批产量与扣料、十对职业互赖、半成品无环、上限和回滚');
  const trade=a=>m.trade(ch,a).ok;
  assert(trade());
  for(const r of rows){
    const id=r.id,n=count(id),seq=ch.khEco.market.seq;
    const sale={kind:'sell',mat:id,qty:n,seq,start:8000,buy:9999};
    assert(trade(sale),id);assert.equal(count(id),0);reject(()=>use(id));reimport();
    assert(trade({kind:'cancel',id:-ch.khEco.market.seq}));assert.equal(count(id),n)
  }
  assert(await Journey.warp('pine'));khSetMode(0);
  const u=G.player,b=k=>khCraftBonus(G,u,k);
  u.hp=u.hpMax*.3;u.res=0;const old=u.hp;failure(()=>use('heal1'));assert.equal(u.hp,old);
  assert(use('heal1'));reject(()=>use('heal1'));assert(use('wake2'));assert(u.res>0);
  for(const id of ['case3','box3','bench3','drum4','satchel3']){
    failure(()=>use(id));assert(use(id),id);assert(info(id).bound);reject(()=>use(id))
  }
  assert.equal(khBagCap(ch),khBaseBag(ch)+8);assert(c.hasKit(ch));
  assert.equal(info('drum4').remaining,1);assert(use('membrane4'));reject(()=>use('membrane4'));
  assert(config('hp',40));assert(config('mp',25));assert(config('first','sashimi2'));assert(config('second','roast3'));
  reject(()=>config('second','sashimi2'));reject(()=>config('hp',99));
  const h=count('heal1');u.hp=u.hpMax*.15;now+=91000;
  c.tick(G,u,.6);assert.equal(count('heal1'),h-1);assert(u.hp>u.hpMax*.25);c.tick(G,u,.6);assert.equal(count('heal1'),h-1);
  assert(config('hp',0));assert(config('mp',0));
  assert(use('aid4'));now+=91000;u.hp=u.hpMax*.05;c.tick(G,u,.6);assert(!w().buffs['急救包']);assert(u.hp>u.hpMax*.1);
  const calm=khPace(G,u);
  assert(config('beat'));assert.equal(info('drum4').remaining,1);reject(()=>config('beat'));
  assert(Math.abs(calm/khPace(G,u)-1.25)<1e-6,'敲了鼓全部动作快两成半');assert.equal(hasBuff(u,'khDrum').t,30);rmBuff(u,'khDrum');
  assert(use('dawn4'));assert.equal(b('haste'),.1);assert(Math.abs(calm/khPace(G,u)-1.1)<1e-6);now+=15000;assert.equal(b('haste'),0);reject(()=>use('dawn4'));
  assert(use('dry1'));const before=u.hp;for(let i=0;i<5;i++)c.tick(G,u,1);assert(u.hp>=before+u.hpMax*.39);
  reject(()=>make('dry1'));assert(use('peg3'));assert.equal(info('bench3').remaining,5);
  failure(()=>make('dry1'));assert.equal(info('bench3').remaining,5);
  reject(()=>make('box3'));assert.equal(info('dry1').max,5);reject(()=>make('dry1',6));
  assert(make('dry1',4));assert.equal(info('dry1').max,1);reject(()=>make('dry1',2));
  assert(make('dry1'));
  reject(()=>make('dry1'));assert.equal(info('bench3').remaining,0);
  assert(use('edge1'));assert.equal(b('auto'),.05);assert(use('wax3'));reject(()=>use('wax3'));now+=16*60000;assert.equal(b('auto'),.05);
  assert(use('sun4'));assert.equal(b('execute'),.07);assert(!b('auto'));
  for(const [id,k,n] of [['calm3','peace',.15],['spike2','aggro',.15],['scale4','dot',.08],['brazier4','regen',.02],
      ['pad2','ride',.08],['roast3','back',.05],['steam3','rescue',.06],['cold4','still',.04],
      ['soup4','welcome',.05],['banquet4','power',.03]]){
    assert(use(id),id);assert.equal(b(k),n,id)
  }
  assert(use('bolt4'));failure(()=>c.consume(G,u,'bolt4'));assert(c.consume(G,u,'bolt4'));reject(()=>c.consume(G,u,'bolt4'));
  assert(use('guard4'));assert(c.consume(G,u,'guard4'));reject(()=>c.consume(G,u,'guard4'));
  for(const id of ['pick3','glove1','pole4','hook3','torch1','light3','compass4','wrap3','pouch3','wheel3'])assert(use(id),id);
  // 不触发新事务，验证每种限时指引在到期毫秒即失效，次数型工具不受影响。
  const start=now;
  for(const [slot,id,minutes] of [['探矿','torch1',10],['寻草','light3',15],['探林','compass4',20]]){
    now=start+minutes*60000-1;
    assert.equal(c.toolBonus(slot),id);
    now++;
    assert.equal(c.toolBonus(slot),'');
    assert.equal(info(id).until,0)
  }
  assert.equal(c.toolBonus('采矿'),'pick3');
  const harvest=(skill,n=1)=>tx(d=>{
    for(let i=0;i<n;i++)if(!c.harvestExtra(d,{skill,tier:1},now))return false;
    return true
  });
  failure(()=>harvest('mine'));assert.equal(info('pick3').remaining,5);
  const herbs=ch.khEco.mats.herb1,woods=ch.khEco.mats.wood1;
  assert(harvest('herb',6));assert.equal(ch.khEco.mats.herb1,herbs+3);
  assert(harvest('wood',6));assert.equal(ch.khEco.mats.wood1,woods+2);
  assert.equal(info('pouch3').remaining,38);assert(harvest('herb',38));assert.equal(ch.khEco.mats.herb1,herbs+22);
  assert(use('basket2'));assert(harvest('mine',5));assert(!c.toolBonus('采矿'));
  assert(harvest('fish'));assert.equal(info('glove1').remaining,9);assert.equal(info('pole4').remaining,11);
  assert.equal(info('hook3').remaining,7);assert(harvest('fish',7));
  assert(!c.toolBonus('钓钩'));assert(!c.toolBonus('护腕'));reimport();
  console.log('通过 · 52 种上架互斥、自动用药、食物、五批野外工台、鼓面与采集装备次数');
  const gather=khEco.get('gather'),ore=khEco.nodes(G).find(n=>n.skill==='mine'&&n.tier===1);
  assert(ore);assert(tx(d=>{d.gather.skills=['mine','herb'];return true}));
  assert(use('pick3'));G.pine.p.x=ore.x/G.pine.K;G.pine.p.y=ore.y/G.pine.KY;
  CAM.x=u.x=ore.x;CAM.y=u.y=ore.y;G.calm=8;
  const oldOre=ch.khEco.mats.mine1;
  function begin(){assert(gather.tap(G,...W2S(ore.x+(ore.dx||0),ore.y+(ore.dy||0))))}
  begin();gather.tick(G,.02);begin();assert.equal(info('pick3').remaining,5);
  begin();for(let i=0;i<62;i++)gather.tick(G,.02);
  assert.equal(ch.khEco.mats.mine1,oldOre);gather.tick(G,.02);
  assert.equal(info('pick3').remaining,4);assert.equal(ch.khEco.mats.mine1,oldOre+1);
  const foe=G.units.find(e=>e.team===1&&e.mob&&e.alive&&!e.reset&&!e.pineActor?.gone);
  assert(foe);u.x=foe.x;u.y=foe.y;assert(G.pine.fight.canHit(foe,u));now+=3600000;
  const auto=()=>heroMul(G,u,foe,{khAuto:1}),other=()=>heroMul(G,u,foe,{}),crit=()=>critChance(G,u,foe,{});
  const k=auto(),skill=other(),rate=crit(),pace=khPace(G,u);
  assert(use('edge1'));assert(Math.abs(auto()/k-1.05)<1e-6);assert.equal(other(),skill);
  assert(use('sashimi2'));assert(Math.abs(crit()-rate-.02)<1e-6);
  assert(use('dawn4'));assert(Math.abs(pace/khPace(G,u)-1.1)<1e-6);
  assert(use('guard4'));assert(use('bolt4'));G.rnd=()=>.99;
  const hit=()=>{u.hp=u.hpMax;return dealDmg(G,foe,u,Math.ceil(u.hpMax*.3),{nocrit:1,melee:1})};
  const guarded=hit();assert(guarded>0&&!w().buffs['护具']);assert(guarded<hit());
  foe.hp=foe.hpMax=999999;
  const strike=()=>dealDmg(G,u,foe,80,{crit:1,raw:1});
  const first=strike();assert(first<0&&!w().buffs['雷引']);const next=strike();assert(next<0&&Math.abs((first+1)/(next+1)-1.2)<.01);
  console.log('通过 · 真矿点中断不扣次数、1.26 秒采完，普通攻击、暴击率、急速、护板与引雷钉结算');
  resetPlay();G=newDungeon(charStats(ch),'ruins',991,{auto:false,done:[]});G.bar=ch.bar;SCREEN='play';PAUSED=false;G.calm=8;
  const hero=G.player;hero.combat=false;
  now+=3600000;
  const boss={team:1,alive:true,kind:'boss',combat:true};G.units.push(boss);
  hero.combat=true;assert(config('beat'),'首领打着也能敲');G.units.pop();hero.combat=false;
  for(const m of G.party)if(m.alive)assert.equal(hasBuff(m,'khDrum')?.t,30,'全队都有');
  assert.equal(info('drum4').remaining,0);
  // 十分钟一次，差一秒都不行。鼓面用完了直接用身上的蒙皮
  now+=599000;reject(()=>config('beat'));now+=1000;
  const skins=count('membrane4');assert(skins>0);assert(config('beat'));assert.equal(count('membrane4'),skins-1);now+=3600000;
  const meals=count('sashimi2');
  c.tick(G,hero,1);assert.equal(count('sashimi2'),meals-1);
  c.tick(G,hero,1);assert.equal(count('sashimi2'),meals-1);assert.equal(khCraftBonus(G,hero,'crit'),.02);
  assert(use('pot4'));reject(()=>use('pot4'));hero.hp=hero.hpMax*.1;c.tick(G,hero,1);
  assert(hero.hp>hero.hpMax*.2);const health=hero.hp;c.tick(G,hero,1);assert.equal(hero.hp,health);
  for(const kind of ['arena','bg']){G.kind=kind;assert(!khCraftBonus(G,hero,'crit'));reject(()=>use('dry1'))}
  G.kind='dungeon';reimport();
  for(const bad of [{faces:2},{drum4:1,faces:3},{hp:40},{case3:1,hp:90},{box3:1,first:'banquet4'},{other:1}]){
    const data=JSON.parse(khReadDisk());data.chars[data.cur].khEco.gather.work.kit=bad;assert.throws(()=>khCheckImport(data))
  }
  console.log('通过 · 食盒补餐、药鼎每人一次、对战隔离、常备记录异常拦截')
}
sandbox(suite).catch(e=>{console.error(e.stack);process.exitCode=1});
