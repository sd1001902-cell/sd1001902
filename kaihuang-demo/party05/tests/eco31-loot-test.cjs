'use strict';
// 正式入口，内存档。把击杀、凭据和服务分开验，防止领取时再次折算或预扣工具。
const sandbox=require('./world-sandbox.cjs');
async function income(){
  Date.now=()=>1798819200000;Math.random=MRND=mkRng(3145);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  const loot=khEco.get('loot');
  for(let i=0;i<=1000;i++)assert.equal(loot.killGold(i),Math.round(i*45/100));
  const tiny={},other={};
  let total=0;
  for(let i=1;i<=20;i++){
    total+=loot.killGold(1,tiny);assert.equal(total,Math.round(i*45/100));
    assert(tiny.khKillCarry>=0&&tiny.khKillCarry<20)
  }
  assert.equal(total,9);assert.equal(loot.killGold(1,other),0);
  assert.equal(other.khKillCarry,19);assert.equal(tiny.khKillCarry,10);
  const actor=newChar('seal','human','hunter','山客');
  // 无 scene 的即时结算包括行军、王庭。每笔只取一次原随机数，等级与召唤物系数不变。
  const init=actor.gold;
  let original=0,paid=0,calls=0;
  for(let lv=1;lv<=LV_CAP;lv++)for(const kind of ['normal','elite','boss','sum'])for(const value of [0,.5,.999]){
    const e={lv,mob:kind==='boss'?'badger':'wolf',[kind]:true};
    MRND=()=>{calls++;return value};
    const raw=Math.max(1,Math.round((1+lv*.5)*(e.elite?6:e.boss?10:1)*(e.sum?.3:1)*(.7+value*.6)));
    const out=onKill(actor,e,true);
    assert.equal(out.rawGold,raw);original+=raw;paid+=out.gold;
    assert.equal(paid,Math.round(original*45/100));assert.equal(actor.gold,init+paid)
  }
  assert.equal(calls,LV_CAP*12);
  console.log('即时结算',calls,'次，原',original,'金，实收',paid,'金，20 笔 1 金合计',total,'金');
  const ch=newChar('seal','human','hunter','归山');
  assert(addChar(ch));
  const wallet=ch.gold;
  const field=()=>{
    G=newField(charStats(CH),CH.fac,177,{zone:'wastes'});G.bar=CH.bar;
    SCREEN='play';PAUSED=false;PEND=null;hudLayout();CAM.x=G.player.x;CAM.y=G.player.y;
    CAM.sx=CAM.sy=0;VIEW.z=1
  };
  const at=(lv=1)=>({mob:'wolf',lv,x:G.player.x+60,y:G.player.y});
  const rows=()=>CH.khCorpses.rows;
  const disk=()=>{const save=JSON.parse(khReadDisk());khCheckImport(save);return save.chars[save.cur]};
  const snap=()=>JSON.stringify([CH.gold,CH.kills,CH.khKillCarry,CH.khCorpses,CH.bag,CH.khGear,CH.khStash]);
  field();MRND=()=>.2;
  const hit=at(),empty=onKill(CH,hit,false,G);
  assert.equal(empty.rawGold,1);assert.equal(empty.gold,0);assert(!empty.pending);
  assert.equal(rows().length,0);assert.equal(loot.skinSpots(G).length,1);
  assert.equal(onKill(CH,hit,false,G),null);assert.equal(CH.khKillCarry,19);
  assert(saveGame());assert.equal(disk().khKillCarry,19);
  G=null;loadGame();loadGame();assert.equal(CH.khKillCarry,19);
  field();MRND=()=>.2;
  const cash=onKill(CH,at(),false,G);
  assert.equal(cash.rawGold,1);assert.equal(cash.gold,1);assert.equal(CH.khKillCarry,8);
  assert.equal(rows()[0].gold,1);assert.equal(CH.gold,wallet);
  MRND=()=>0;
  const gear=onKill(CH,at(),false,G),r=rows()[1];
  assert(gear.pending&&r.items.length===1);assert.equal(r.gold,0);
  assert(loot.valid(CH.khCorpses));
  for(const gold of [-1,.5,1001])assert(!loot.valid({...CH.khCorpses,rows:[{...r,gold}]}));
  assert(!loot.valid({...CH.khCorpses,rows:[{...r,items:[]}]}));
  assert(saveGame());assert.equal(disk().khKillCarry,17);
  const before=snap(),write=localStorage.setItem;
  localStorage.setItem=()=>{throw Error('临时档写入失败')};
  try{assert.equal(loot.recover(CH),false)}finally{localStorage.setItem=write}
  assert.equal(snap(),before);assert.equal(disk().khCorpses.rows.length,2);
  G=null;loadGame();assert.equal(CH.khKillCarry,17);
  const count=CH.bag.length;
  assert(loot.recover(CH));loot.recover(CH);
  assert.equal(CH.gold,wallet+1);assert.equal(CH.bag.length,count+1);
  assert.equal(CH.khKillCarry,17);assert.equal(disk().khCorpses.rows.length,0);
  field();CH.khCorpses.auto=true;MRND=()=>.2;
  const auto=onKill(CH,at(),false,G);
  assert.equal(auto.gold,1);assert.equal(CH.gold,wallet+2);assert.equal(rows().length,0);
  assert.equal(CH.khKillCarry,6);
  // 一笔老档凭据按旧金额发放。模拟旧档无余数字段，离线只获得休息经验。
  G=null;delete CH.khKillCarry;
  CH.khCorpses={v:1,seq:9,rows:[{mob:'wolf',gold:23,items:[],kills:0,n:9}]};
  assert(saveGame());loadGame();assert(loot.recover(CH));loot.recover(CH);
  const oldBalance=wallet+25;
  assert.equal(CH.gold,oldBalance);assert.equal(CH.khKillCarry,undefined);
  CH.last=Date.now()-3600000;idleCalc(CH,Date.now());idleCalc(CH,Date.now());
  assert.equal(CH.gold,oldBalance);assert.equal(CH.khKillCarry,undefined);
  // 普通副本小怪留尸，秘境直接入账，首领原队列另发通关奖。
  G=newDungeon(charStats(CH),'ruins',184,{auto:false,done:[]});G.bar=CH.bar;
  MRND=()=>.5;
  const normal=onKill(CH,at(8),true,G);
  assert.equal(normal.rawGold,5);assert.equal(normal.gold,2);assert(normal.pending);
  assert(loot.recover(CH));assert.equal(CH.gold,oldBalance+2);
  G.ks={};const key=onKill(CH,at(8),true,G);
  assert.equal(key.gold,3);assert(!key.pending);assert.equal(CH.gold,oldBalance+5);delete G.ks;
  const boss=onKill(CH,{...at(8),mob:'badger',boss:1},true,G);
  assert.equal(boss.rawGold,50);assert.equal(CH.gold,oldBalance+27);
  const carry=CH.khKillCarry;
  MRND=mkRng(1971);khQueueLoot('badger',true);khQueueLoot('badger',true);
  assert.equal(CH.gold,oldBalance+27+40);assert.equal(CH.khKillCarry,carry);
  console.log('通过 · 角色余数、零金剥皮与实物、重复结算、失败重试、读档、旧凭据、自动、离线、副本和秘境、独立通关 40 金')
}
async function bag(){
  let time=1798819200000;Date.now=()=>time;Math.random=MRND=mkRng(2154);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  const ch=newChar('seal','human','hunter','追云');
  ch.lv=40;ch.gold=2500;ch.qd.q11=1;assert(addChar(ch));
  G=null;openMenu('bag');
  const original=khEco.get,craft=original('craft'),repair=original('repair'),aid=original('aid');
  const linked=craft.recipes.repairkit3&&craft.recipes.repairbot4&&repair.robot&&aid;
  const page=(tab,id='')=>{
    ITEM_SEL='life:'+tab+':'+id+':';buildMenu();return $('#mbody').innerHTML
  };
  const bind=(key,dataset)=>{
    const root=document.createElement('div'),b=document.createElement('button');
    b.dataset=dataset;root.querySelectorAll=q=>q===key?[b]:[];
    khFitBind(root);assert.equal(typeof b.onclick,'function');return b.onclick
  };
  const tool=repairStock=>bind('[data-repair-stock]',{repairStock});
  const press=t=>{
    const b=$('#pbtns').children.find(b=>b.textContent.startsWith(t));
    assert(b,'缺少按钮 '+t);return b.onclick
  };
  const state=()=>JSON.stringify([ch.gold,ch.khEco,ch.khGear]);
  const field=()=>{G=newDungeon(charStats(ch),'ruins',194,{auto:false,done:[]});G.bar=ch.bar;G.state='play'};
  // 独立树未合并其他组时，用只读适配器验证空背包共用与过期。不向游戏目录增加临时货品。
  let active=true,opened=0,back;
  khEco.get=k=>k==='repair'?{robot:()=>active,open:(mode,fn)=>{assert.equal(mode,'robot');opened++;back=fn}}:
    k==='aid'?{restricted:(owner,id,d)=>{assert.equal(owner,ch);assert.equal(d,ch.khEco);return id==='mine1'?2:0}}:original(k);
  assert(khEco.tx(ch,d=>{d.mats.mine1=5;return true}));
  assert.match(page('raw','mine1'),/受助自用 2 · 可转让 3/);
  field();assert.match(page('goods'),/data-repair-stock="active"/);
  const expired=tool('active');active=false;expired();assert.equal(opened,0);
  active=true;page('goods');tool('active')();assert.equal(opened,1);back();
  assert.equal(ITEM_SEL,'life:goods::');assert.equal(SCREEN,'menu');
  const stale=tool('active');G=null;stale();assert.equal(opened,1);
  khEco.get=original;
  console.log('通过 · 受助份额显示、无库存队内维修、过期与离场拒绝');
  if(!linked)return;
  // 临时联测及总控整合版使用生产、援助、维修真实事务。
  assert(khEco.tx(ch,d=>{
    d.gather={oldTrades:[],trades:['forge','joinery']};
    for(const id of Object.keys(khEco.catalog))if(!khEco.change(d,id,50))return false;
    for(const r of craft.modern.filter(r=>r.part))if(!craft.changeStock(d,r.id,10,ch))return false;
    d.gather.work.xp={forge:150,joinery:155};
    d.aidBound={repairkit3:1,repairbot4:1,'plan-bench3':1};
    return craft.changeStock(d,'repairkit3',1,ch)&&craft.changeStock(d,'repairbot4',1,ch)&&
      original('plans').change(d,'plan-bench3',1,ch)
  }));
  const count=id=>craft.inspect(ch,id).count;
  assert.match(page('book','bench3'),/受助自用 1 · 可转让 0/);
  bind('[data-learn-plan]',{learnPlan:'plan-bench3'})();press('确认学习')();
  assert.equal(aid.restricted(ch,'plan-bench3'),0);
  ch.gold=899;assert.match(page('book','bench3'),/工费不足/);assert.match($('#mbody').innerHTML,/还差 1 金/);
  ch.gold=2500;assert.match(page('book','bench3'),/每批工费 900 金/);
  const make=()=>bind('[data-supply]',{supply:'make',stockId:'bench3'})();
  let before=state();make();press('取消')();assert.equal(state(),before);
  make();const buy=press('支付并制作');buy();buy();assert.equal(count('bench3'),1);assert.equal(ch.gold,1600);
  const worn=original('gearTrade').equipped(ch,'weapon');
  worn.dur=50;const fee=repair.quote('box').cost;
  assert(fee>0);assert.match(page('goods','repairkit3'),/data-repair-stock="repairkit3"/);
  assert.doesNotMatch($('#mbody').innerHTML,/data-supply="use"/);
  before=state();tool('repairkit3')();press('返回')();assert.equal(state(),before);
  tool('repairkit3')();const save=saveGame;saveGame=()=>false;
  try{press('用 1 箱修复')()}finally{saveGame=save}
  assert.equal(state(),before);const fix=press('用 1 箱修复');fix();fix();
  assert.equal(count('repairkit3'),0);assert.equal(aid.restricted(ch,'repairkit3'),0);
  assert.equal(ch.gold,1600-fee);assert.equal(worn.dur,100);
  field();worn.dur=50;G.player.combat=true;
  assert.match(page('goods','repairbot4'),/data-repair-stock="repairbot4" disabled/);
  G.player.combat=false;assert(repair.canOpen('robot',G));page('goods','repairbot4');
  const cash=ch.gold;
  tool('repairbot4')();const deploy=press('放置 1 台');deploy();deploy();
  assert.equal(ch.gold,cash);assert.equal(count('repairbot4'),0);assert.equal(aid.restricted(ch,'repairbot4'),0);
  press('返回')();assert.match($('#mbody').innerHTML,/data-repair-stock="active"/);
  tool('active')();const pay=press('全部修复');pay();pay();
  assert.equal(ch.gold,cash-fee);assert.equal(worn.dur,100);
  const last=tool('active');time+=300001;last();assert.equal(SCREEN,'menu');assert(!repair.robot(G));
  assert.doesNotMatch($('#mbody').innerHTML,/data-repair-stock="active"/);
  assert.equal(ch.gold,cash-fee);assert.equal(count('repairbot4'),0);
  console.log('通过 · 真图学习及工费取消/支付、防双击、受助工具、箱子失败回滚、战斗拦截、组队部署和自费、到期不再扣')
}
(async()=>{await sandbox(income);await sandbox(bag)})().catch(e=>{console.error(e.stack);process.exitCode=1});
