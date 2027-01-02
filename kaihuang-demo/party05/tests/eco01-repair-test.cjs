'use strict';
// node tests/eco01-repair-test.cjs index.html。正式存储和战斗，只为未到位的目录、受助和居民市场加替身。
const sandbox=require('./world-sandbox.cjs');
async function run(){
  Math.random=MRND=mkRng(18712);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  const ch=newChar('seal','human','hunter','磨刀客');
  assert(addChar(ch));
  const r=khEco.get('repair'),get=khEco.get,craft=get('craft'),market=get('market');
  const kit='repairkit3',bot='repairbot4',save=saveGame,now=khEco.now;
  assert.equal(typeof r.robot,'function');
  ch.lv=40;ch.gold=8000;
  const gear=get('gearTrade').equipped(ch),piece=gear[0];
  const W=socWorld(),p=W.P.find(x=>x.f===ch.fac&&x.c==='warrior'),i=p.i;
  const other=W.P.find(x=>x!==p&&x.f===ch.fac);
  const fresh=()=>newDungeon(charStats(ch),'ruins',7812,{});
  G=fresh();
  const ally=G.party.find(u=>u.kind==='bot'&&u.cls===p.c)||G.party.find(u=>u.kind==='bot');
  function join(u,m){
    u.cls=m.c;u.name=m.n;u.race=m.r;u.soc=m.i;u.lv=40;u.fac=m.f;
    u.gear={eq:khGuildStarter(m,40)};
    khGuildBind(u);
  }
  join(ally,p);
  const original=G,team=G.party,enemy=G.units.find(u=>u.team===1);
  assert(enemy&&ally.gear.eq.weapon);
  let at=now(),failMark=false,failAid=false,marks=0,consumed=[];
  khEco.now=()=>at;
  const full=!!(craft.recipes[kit]&&craft.recipes[bot]);
  // 单组缺两张目录行时只挂临时键，实际扣减、回滚与重读均走正式库存。
  if(!full){
    craft.recipes[kit]={...craft.recipes.rivet1,id:kit};
    craft.recipes[bot]={...craft.recipes.hoop2,id:bot};
  }
  const count=id=>khEco.read(ch).gather.work.stock[id]||0;
  assert(khEco.tx(ch,d=>craft.changeStock(d,kit,2)&&craft.changeStock(d,bot,2)));
  const ledger={gold:8000,stock:{[bot]:1}};
  const stub={
    resident:(j,s=SAVE)=>j===i?{gold:(s.khMarket.testing||ledger).gold}:null,
    markCombat(s,j,t){
      assert.equal(j,i);assert.equal(t,at);marks++;
      if(failMark)return false;
      s.khMarket={...s.khMarket,stamp:t};return true
    },
    adjustResident(s,j,delta){
      assert.equal(j,i);
      const a=s.khMarket.testing||ledger,gold=a.gold+(delta.gold||0),n=a.stock[bot]+(delta.stock?.[bot]||0);
      if(gold<0||n<0)return false;
      s.khMarket={...s.khMarket,testing:{gold,stock:{[bot]:n}}};return true
    }
  };
  const aid={consume(c,id,n,d){
    assert.equal(c,ch);assert.equal(n,1);
    assert.equal(d.gather.work.stock[id]||0,count(id)-1);
    consumed.push(id);return !failAid
  }};
  khEco.get=k=>k==='market'?stub:k==='aid'?aid:get(k);
  const oldLedger=SAVE.khMarket;
  SAVE.khMarket={...oldLedger,testing:ledger};
  const cost=()=>r.quote('city').cost;
  assert.equal(r.robot(),null);assert(!r.placeRobot());assert(!r.repair('box'));
  assert(!r.repairResident(i));assert(!r.placeResident(other.i));
  assert(!r.quoteResident(other.i));assert(!r.quoteResident(i,{...G}));
  assert(!p.khWear);assert.equal(r.quoteResident(i).cost,0);assert(!p.khWear);
  // 临时世界和竞技队伍不记账。真人阵亡后队友仍在实战，损耗计给各自。
  enemy.combat=true;piece.dur=50;
  const before=ch.gold;
  assert(!r.repair('box'));assert(!r.placeRobot());assert(!r.placeResident(i));
  assert(!khWearTools(G).length);
  for(const kind of ['bg','arena']){G.kind=kind;r.tick(G);assert(!p.khWear)}
  G.kind='dungeon';r.tick({...G});assert(!p.khWear);
  G.player.alive=false;
  for(let j=0;j<3600;j++)r.tick(G);
  assert.equal(piece.dur,50);assert.equal(p.khWear.weapon.dur,99);assert.equal(p.khWear.weapon.wearMs,0);
  assert.equal(marks,1);assert.equal(SAVE.khMarket.stamp,at);
  G.player.alive=true;
  kill(G,ally,enemy);kill(G,ally,enemy);
  assert.equal(p.khWear.weapon.dur,93);assert.equal(piece.dur,50);
  ally.alive=true;ally.hp=ally.hpMax;enemy.combat=false;
  assert.equal(r.quoteResident(i).min,93);
  assert(r.validWorld(SAVE));assert(r.validWorld({}));assert(r.validWorld({soc:{P:[{}]}}));
  for(const kw of [[],null,{extra:p.khWear.weapon},{head:p.khWear.weapon},
    ...[{id:'__proto__'},{dur:101},{wearMs:120000},{wearMs:-1},{dur:.1},{q:4}].map(row=>({weapon:{...p.khWear.weapon,...row}}))]){
    assert(!r.validWorld({soc:{P:[{khWear:kw}]}}));
  }
  assert.equal(khWearTools(G).length,2);
  piece.dur=49;khWearOpen(G);
  const jump=$('#pbtns').children.find(b=>b.textContent==='个人修理箱');
  assert(jump);jump.onclick();assert.equal($('#ptitle').textContent,'个人修理箱');
  $('#pbtns').children.at(-1).onclick();
  assert(!PAUSED);assert.equal(count(kit),2);
  const price=cost();assert(price);assert.equal(r.quote('box').cost,price);
  ch.gold=0;assert(!r.repair('box'));ch.gold=before;
  failAid=true;assert(!r.repair('box'));failAid=false;
  saveGame=()=>false;
  assert(!r.repair('box'));assert(!r.placeRobot());assert(!r.robot());
  assert.equal(piece.dur,49);assert.equal(ch.gold,before);assert.equal(count(kit),2);assert.equal(count(bot),2);
  const prev=SAVE.khMarket;
  assert(!r.placeResident(i));assert.equal(SAVE.khMarket,prev);
  saveGame=save;
  let back=0;assert(r.open('box',()=>back++));
  const press=$('#pbtns').children[0];press.onclick();press.onclick();
  assert.equal(back,1);assert.equal(count(kit),1);assert.equal(piece.dur,100);assert.equal(ch.gold,before-price);
  assert.equal(JSON.parse(khReadDisk()).chars[SAVE.cur].gold,ch.gold);
  assert(!r.repair('box'));
  const money=ch.gold;
  assert(r.open('robot',()=>back++));
  const auto=r.quoteResident(i).cost;assert(auto>0);
  const deploy=$('#pbtns').children[0];deploy.onclick();deploy.onclick();
  // 放下去队友就自己去修，花的是他自己的钱，不扣真人的。
  assert.equal(r.quoteResident(i).cost,0);assert.equal(SAVE.khMarket.testing.gold,8000-auto);
  assert.deepEqual([...G.khMendPlaced.ids],[ally.id]);assert.equal(G.khMendPlaced.cost,auto);
  // 机器人还在，又坏了，脱战一秒内接着修。打着的时候不修。
  p.khWear={weapon:{id:ally.gear.eq.weapon,dur:40,wearMs:0}};
  const again=r.quoteResident(i).cost;
  enemy.combat=true;G.khMendAt=0;r.tick(G);assert(r.quoteResident(i).cost>0,'打着不修');
  enemy.combat=false;G.khMendAt=0;G.ev.length=0;r.tick(G);
  assert.equal(r.quoteResident(i).cost,0);assert.equal(G.ev.find(e=>e.k==='khMendBot').n,1);
  const left=8000-auto-SAVE.khMarket.testing.gold;assert(left>0&&Math.abs(left-again)<=1);
  // 没钱也照样修满，不扣成负数。
  SAVE.khMarket={...SAVE.khMarket,testing:{...SAVE.khMarket.testing,gold:3}};
  p.khWear={weapon:{id:ally.gear.eq.weapon,dur:0,wearMs:0}};G.khMendAt=0;r.tick(G);
  assert.equal(r.quoteResident(i).cost,0);assert.equal(SAVE.khMarket.testing.gold,0);
  SAVE.khMarket={...SAVE.khMarket,testing:{...SAVE.khMarket.testing,gold:8000}};
  p.khWear={weapon:{id:ally.gear.eq.weapon,dur:93,wearMs:0}};
  const held=SAVE.khMarket;
  assert.equal(khWearTools(G).length,1);assert.equal(khWearTools(G)[0][1],'robot');
  assert.equal(r.robot().owner,'player');assert.equal(r.robot().until,at+300000);
  assert.equal(r.robot().left,300);assert.equal(count(bot),1);assert.equal(ch.gold,money);
  assert(!r.placeRobot());assert(!r.placeResident(i));assert(!r.robot({...G}));
  piece.dur=80;const charge=cost();
  const q=r.quote('robot');assert.equal(q.cost,charge);
  saveGame=()=>false;
  assert(!r.repair('robot',q));assert.equal(ch.gold,money);assert.equal(piece.dur,80);
  assert(!r.repairResident(i));assert.equal(r.quoteResident(i).min,93);assert.equal(SAVE.khMarket,held);
  saveGame=save;failMark=true;assert(!r.repairResident(i));assert.equal(SAVE.khMarket,held);failMark=false;
  const bill=r.quoteResident(i).cost;
  assert(r.repairResident(i));assert.equal(SAVE.khMarket.testing.gold,8000-bill);
  assert.equal(r.quoteResident(i).cost,0);assert(!r.repairResident(i));
  assert(!JSON.parse(khReadDisk()).soc.P[i].khWear);
  assert(r.repair('robot',q));assert.equal(ch.gold,money-charge);assert.equal(count(bot),1);
  piece.dur=80;at+=299999;assert.equal(r.robot().left,1);at++;assert(!r.robot());assert(!r.repair('robot',q));
  assert(r.placeResident(i));assert.equal(SAVE.khMarket.testing.stock[bot],0);assert.equal(SAVE.khMarket.testing.gold,8000-bill);
  assert.equal(r.robot().owner,i);assert(!r.placeResident(i));assert(!r.repair('robot',q));
  assert(r.repair('robot'));assert.equal(ch.gold,money-2*charge);
  // 再交战，跨六小时时段且一件归零。战斗属性只移除该件绿字，修后恢复原值，保留余毫秒。
  const slot=SLOTS.find(k=>Object.keys(ITEM[ally.gear.eq[k]]?.green||{}).length);
  assert(slot);
  const id=ally.gear.eq[slot],rating={...ally.sec.rating},hp=ally.hp,pow=ally.pow,roll=JSON.stringify(ally.flags);
  p.khWear={[slot]:{id,dur:1,wearMs:119975}};
  enemy.combat=true;r.tick(G);
  assert.equal(p.khWear[slot].dur,0);assert.equal(p.khWear[slot].wearMs,8);
  assert.notDeepEqual(ally.sec.rating,rating);assert.equal(ally.hp,hp);assert.equal(ally.pow,pow);
  const last=marks;
  at=(Math.floor(at/21600000)+1)*21600000;r.tick(G);assert.equal(marks,last+1);
  enemy.combat=false;assert(!r.robot());
  assert(r.placeRobot());assert(!r.repairResident(i),'放下那一刻已经自己修好');
  assert.equal(p.khWear[slot].dur,100);assert.equal(p.khWear[slot].wearMs,8);
  assert.deepEqual(ally.sec.rating,rating);assert.equal(JSON.stringify(ally.flags),roll);
  assert.equal(ally.hp,hp);assert.equal(ally.pow,pow);assert.equal(ch.gold,money-2*charge);
  G=fresh();assert(!r.robot());assert(!r.repairResident(i));
  G=original;assert.equal(G.party,team);G.party=team.filter(u=>u!==ally);assert(!r.repairResident(i));assert(!r.robot());
  khEco.get=get;khEco.now=now;
  if(oldLedger===undefined)delete SAVE.khMarket;else SAVE.khMarket=oldLedger;
  console.log('通过 · 个人、团队、居民放置与维修，重复点按、5 分钟、同场换队、失败回滚、死亡和真实存档。工具目录'+(full?'已联测':'替身')+'，居民钱包与援助桩测。')
  // 跨组时追加正式市场、援助限制、存档和永久品目录。验证事务失败时恢复原引用和上一次成功的磁盘。
  if(!full||!market.adjustResident||!get('aid')?.consume||typeof khCheckEconomyWorld!=='function')return;
  G=null;
  const first=market.trade(ch,{kind:'refresh'});assert(first.ok,first.error);
  const aidApi=get('aid');
  assert(khEco.tx(ch,d=>{d.aidBound={[kit]:1,[bot]:1};return craft.changeStock(d,bot,1)}));
  assert.equal(aidApi.restricted(ch,kit),1);assert.equal(aidApi.restricted(ch,bot),1);
  G=fresh();
  const u=G.party.find(x=>x.kind==='bot');
  join(u,p);
  const foe=G.units.find(x=>x.team===1),armor=get('gearTrade').equipped(ch)[0];
  const epoch=Math.floor(now()/21600000);
  const old=market.resident(i);
  assert(market.adjustResident(SAVE,i,{gold:5000,stock:{[bot]:1}}));
  foe.combat=true;r.tick(G);const remainder=p.khWear.weapon.wearMs;assert(remainder>=33);kill(G,u,foe);
  assert.equal(p.khWear.weapon.dur,94);
  assert(SAVE.khMarket.people[i].actual.includes(epoch));
  u.alive=true;u.hp=u.hpMax;foe.combat=false;
  armor.dur=10;
  const have=ch.gold,personal=cost(),teamPrice=r.quoteResident(i).cost;
  const disk=khReadDisk(),record=SAVE.khMarket,write=khWriteDisk;
  khWriteDisk=()=>false;
  assert(!r.placeResident(i));assert(!r.repair('box'));assert(!r.placeRobot());
  assert.equal(ch.gold,have);assert.equal(aidApi.restricted(ch,bot),1);assert.equal(aidApi.restricted(ch,kit),1);
  assert.equal(SAVE.khMarket,record);assert.equal(khReadDisk(),disk);
  khWriteDisk=write;
  assert(r.repair('box'));assert.equal(ch.gold,have-personal);
  assert(!count(kit));assert.equal(aidApi.restricted(ch,kit),0);
  assert(r.placeResident(i));assert(!r.placeRobot());
  assert.equal(market.resident(i).stock[bot]||0,old.stock[bot]||0);
  assert(!r.repairResident(i));assert.equal(market.resident(i).gold,old.gold+5000-teamPrice);
  assert.equal(p.khWear.weapon.wearMs,remainder);
  armor.dur=1;
  const otherCharge=cost();
  assert(r.repair('robot'));assert.equal(ch.gold,have-personal-otherCharge);
  assert.equal(aidApi.restricted(ch,bot),1);
  G=fresh();armor.dur=98;assert(r.placeRobot());assert(!ch.khEco.aidBound);assert(!count(bot));
  const saved=JSON.parse(khReadDisk());
  assert(market.validWorld(saved));assert(r.validWorld(saved));assert(khCheckImport(saved));
  saved.soc.P[i].khWear.weapon.dur=101;
  assert.throws(()=>khCheckImport(saved),/居民维修/);
  console.log('通过 · 正式工具、援助标记、同档市场、实战时段、个人和居民独立扣费、写盘失败与导入复核')
}
sandbox(run).catch(e=>{console.error(e);process.exitCode=1});
