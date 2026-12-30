'use strict';
// node tests/eco31-wear-test.cjs index.html。每次创建独立内存角色。
const sandbox=require('./world-sandbox.cjs');
async function run(){
  Math.random=MRND=mkRng(3124);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  const ch=newChar('seal','human','hunter','磨砺');
  assert(addChar(ch));
  const r=khGearRepair,get=khEco.get,real=get('gearTrade');
  const id=ch.eq.weapon||Object.keys(ITEM)[0];
  let seq=0,worn=[];
  const piece=(q,dur=100,wearMs=0)=>({uid:'item'+(++seq),id,q,dur,wearMs});
  khEco.get=k=>k==='gearTrade'?{equipped:c=>c===ch?worn:[]}:k==='repair'?r:get(k);
  const field=()=>newField(charStats(ch),ch.fac,177,{zone:'wastes'});
  G=field();
  const enemy=mkMob(G,'wolf',1,G.player.x+60,G.player.y,{});
  assert(enemy);
  const ticks=n=>{for(let i=0;i<n;i++)r.tick(G)};
  // 野外 pull 常为 true。闲置、已重置、路人战斗和其他模拟场都不计费。
  ch.lv=40;worn=[piece(2)];
  G.pull=true;G.calm=0;ticks(10);
  enemy.combat=true;enemy.reset=true;ticks(10);enemy.reset=false;
  G.pine={fight:{battle:()=>false}};ticks(10);delete G.pine;
  for(const kind of ['bg','arena']){G.kind=kind;ticks(10)}
  G.kind='field';G.state='wipe';ticks(10);G.state='play';
  G.player.alive=false;ticks(10);G.player.alive=true;
  r.tick({...G});assert.equal(worn[0].wearMs,0);
  // 穿着时间只记给当时的实物。每档跑到边界前后，包含真实 tickG 入口。
  for(const [lv,frames] of [[9,3600],[10,14400],[19,14400],[20,7200],[29,7200],[30,4800],[39,4800],[40,3600]]){
    ch.lv=lv;worn=[piece(1)];ticks(frames-1);
    assert.equal(worn[0].dur,100);ticks(1);
    assert.equal(worn[0].dur,lv===9?100:99);assert.equal(worn[0].wearMs,0)
  }
  const a=piece(2),b=piece(2);
  worn=[a];ticks(1800);worn=[b];ticks(900);worn=[a,b];ticks(1799);
  tickG(G);assert.equal(a.dur,99);assert.equal(a.wearMs,0);assert.equal(b.wearMs,90000);
  const hp=G.player.hpMax;
  G.player.pot=0;G.player.cds.keep=8;
  const ally=mkUnit(G,{kind:'bot',cls:'hunter'});
  kill(G,ally,enemy);assert.equal(a.dur,99);
  b.dur=5;kill(G,G.player,enemy);kill(G,G.player,enemy);
  assert.equal(a.dur,93);assert.equal(b.dur,0);assert.equal(b.wearMs,90000);
  assert(!G.player.alive);assert.equal(G.player.hp,0);assert.equal(G.player.hpMax,hp);
  assert.equal(G.player.pot,0);assert.equal(G.player.cds.keep,8);
  fieldTick(G,4);assert(G.player.alive);assert.equal(a.dur,93);
  ch.lv=9;kill(G,G.player,enemy);assert.equal(a.dur,87);
  assert(!r.repair('city'));G=null;ch.lv=40;
  for(const [q,cost] of [40,80,170,230,320].entries()){
    worn=[piece(q,0)];assert.equal(r.quote().cost,cost)
  }
  worn=Array.from({length:14},(_,i)=>piece(i<12?3:4,40));
  assert.equal(r.quote().cost,2040);assert.equal(r.quote('entry').cost,2448);
  ch.gold=5000;assert(r.repair('city'));assert.equal(ch.gold,2960);
  for(const p of worn)p.dur=40;
  assert(r.repair('entry'));assert.equal(ch.gold,512);
  worn=[piece(0,99),piece(0,99)];assert.equal(r.quote().cost,1);
  assert.equal(r.quote('entry').cost,1);assert(!r.repair('other'));
  const stale=r.quote();worn[1]=piece(0,99);assert(!r.repair('city',stale));
  worn=[piece(3,0,60000)];ch.gold=229;assert(!r.repair('city'));assert.equal(ch.gold,229);
  ch.gold=1000;
  const save=saveGame;saveGame=()=>false;
  assert(!r.repair('city'));assert.equal(worn[0].dur,0);assert.equal(ch.gold,1000);
  saveGame=save;
  let back=0;assert(r.open('entry',()=>back++));
  const button=$('#pbtns').children[0];
  assert(button.textContent.includes('276'));button.onclick();button.onclick();
  assert.equal(back,1);assert.equal(ch.gold,724);assert.equal(worn[0].dur,100);
  assert.equal(worn[0].wearMs,60000);assert(!r.repair('entry'));
  assert.equal(JSON.parse(khReadDisk()).chars[SAVE.cur].gold,724);
  buildCity();buildCity();
  const smiths=$('#s-city').children.filter(b=>b.id==='khSmith');
  assert.equal(smiths.length,1);smiths[0].onclick();
  assert.equal($('#ptitle').textContent,'主城铁匠');
  if(real){
    khEco.get=get;
    const it=Object.values(ITEM).find(x=>x.slot==='neck'&&mayEquip(ch,x)&&!x.setTier&&!x.khOrange&&khGearDual(x));
    assert(it);ch.eq.neck=it.id;
    const p=real.equipped(ch,'neck');assert(p);
    const before=charStats(ch),roll=JSON.stringify(p.roll),green=real.view(ch,p).green;
    p.dur=1;p.wearMs=119975;ch.gold=1000;
    G=field();mkMob(G,'wolf',1,G.player.x+60,G.player.y,{}).combat=true;
    G.player.hp=123;G.player.pot=0;G.player.cds.keep=11;
    r.tick(G);assert.equal(p.dur,0);assert.equal(p.wearMs,8);
    for(const [k,n] of Object.entries(green))assert.equal(G.player.sec.rating[k]||0,before.sec.rating[k]-n);
    assert.equal(G.player.hp,123);assert.equal(G.player.hpMax,before.hpMax);
    assert.equal(G.player.pot,0);assert.equal(G.player.cds.keep,11);assert.equal(G.player.pow,before.pow);
    G=null;
    const cost=r.quote().cost;assert(cost>0);assert(r.repair('city'));
    assert.deepEqual(charStats(ch).sec.rating,before.sec.rating);assert.equal(JSON.stringify(p.roll),roll);
    const disk=JSON.parse(khReadDisk()),loaded=disk.chars[disk.cur],saved=real.equipped(loaded).find(x=>x.uid===p.uid);
    assert.equal(saved.dur,100);assert.equal(saved.wearMs,8);assert.equal(loaded.gold,1000-cost)
  }
  console.log('通过 · 等级八处边界、实战换装、死亡去重、零耐久、五档整单、失败回滚、入口确认和主城按钮，装备实物联测 '+(real?'已跑':'待组合'))
}
sandbox(run).catch(e=>{console.error(e);process.exitCode=1});
