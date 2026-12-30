'use strict';
// node tests/town-cloud-test.cjs index.html。两份隔离的内存档，两台独立的游戏实例，不接真实服务。
const {fixture,page,key,clone}=require('./cloud-test.cjs');
const assert=require('node:assert/strict');
async function run(){
  const {a,b,server}=await fixture();
  async function login(store){
    const p=page(server,store,true,'aaaaaaaaaaaa');
    await p.calm();p.sit('city');assert.equal(p.town,'sun');assert.ok(p.game.pine.nativeGame===p.game);
    assert.equal(p.kcScene(),false);p.write();return p;
  }
  const phone=await login(a.store);await phone.sync();
  await b.sync();assert.equal(b.reloads(),1);
  const tablet=await login(b.store);
  const once=server.rows.length;
  const ch=phone.save.chars[1],s=ch.southV1;
  // 两个独立主城，街道、游戏时钟和路人状态不同，不能触发上传分叉。
  for(const [i,p] of [phone,tablet].entries()){
    p.game.pine.state.seconds+=1800+i;p.game.player.x+=5*i;p.advance(1800000);p.write();
    await p.sync();assert.equal(p.reloads(),0);assert.equal(p.KC.block,false)
  }
  assert.equal(server.rows.length,once);
  const base=phone.kcProgressText(phone.packed);
  for(const change of [
    c=>c.southV1.story.i=105,c=>c.southV1.wind8={won:{site:2}},c=>c.southV1.pineDays.reward=1,
    c=>c.southV1.sunFriends.partner='mage',c=>c.southV1.pineFriends={mage:{lv:2}},
    c=>c.gold++,c=>c.khRestXp=100,c=>c.qlV1={stage:13},c=>c.ridgeV1={claimed:1}
  ]){
    const data=clone(phone.packed);change(data.chars[1]);assert.notEqual(phone.kcProgressText(data),base)
  }
  const rev=phone.packed.khRev;
  // 据点进度、经验和换算标记也要跟着云走
  for(const change of [c=>c.posts={v:1,south:{i:1,w:0,on:1,n:{camp1:3}}},c=>c.xp++,c=>c.khXpV=1]){
    const data=clone(phone.packed);change(data.chars[1]);assert.notEqual(phone.kcProgressText(data),base)
  }
  s.seconds+=45;phone.game.pine.saveIn=0;phone.game.pine.save();
  assert.equal(phone.game.pine.saveIn,45);assert.equal(phone.packed.khRev,rev,'站在原地不重复写盘');
  phone.beginRest();assert.equal(phone.khCityQuiet(2999),false);assert.equal(phone.khCityQuiet(3000),true);
  phone.game.pine.p.moving=true;assert.equal(phone.khCityQuiet(3500),false);phone.game.pine.p.moving=false;
  phone.fire('visibilitychange',true);await phone.calm();assert.ok(phone.packed.khRev>rev);
  tablet.change(9100);await tablet.sync();assert.equal(tablet.KC.block,false);
  phone.advance(8*3600000);phone.fire('visibilitychange',false);await phone.calm();
  assert.equal(phone.reloads(),1);assert.equal(phone.gold,9100);assert.equal(phone.shown,'');
  console.log('通过 · 两端主城待机、同步基准、关键进度判别、节电、写盘和亮屏接档');
  const p=tablet;
  // 请求中途再次锁屏，核对完成后只给一次。计时器先到时，迟来的结果也不能重复结算。
  const lock=async()=>{p.fire('visibilitychange',true);await p.calm();p.advance(8*3600000)};
  await lock();server.hold=Promise.withResolvers();
  p.fire('visibilitychange',false);assert.ok(p.KC.checking);p.fire('visibilitychange',true);
  p.fire('visibilitychange',false);assert.equal(p.gold,9100);server.hold.resolve();server.hold=null;
  await p.calm();assert.equal(p.gold,9100);assert.equal(p.shown,'');assert.equal(p.save.chars[1].khRestXp,undefined,'满级不积攒休息额度');
  const paid=p.gold;p.fire('pageshow');assert.equal(p.gold,paid);assert.equal(p.paused,false);
  await lock();server.hold=Promise.withResolvers();p.fire('visibilitychange',false);
  const timeout=[...p.timers.values()].find(t=>t.ms===6000);assert.ok(timeout);timeout.fn();
  await new Promise(ok=>setImmediate(ok));assert.equal(p.gold,paid);const total=p.gold;
  server.hold.resolve();server.hold=null;await p.calm();assert.equal(p.gold,total);
  assert.equal(p.shown,'');assert.equal(p.screen,'play');assert.equal(p.paused,false);
  p.shown='';p.fire('visibilitychange',true);await p.calm();p.advance(15000);p.fire('visibilitychange',false);
  assert.equal(p.shown,'');assert.equal(p.paused,false);assert.equal(p.gold,total);
  console.log('通过 · 锁屏重入、核对超时、迟到回执和短暂切出都不重复结算或弹开战倒数');
  p.service();const hero=p.save.chars[1],dg=hero.keystone.dg;
  p.game.player.combat=1;
  assert.ok(p.kcScene());assert.ok(p.trade());assert.equal(p.stone(dg),false);
  p.game.player.combat=0;assert.equal(p.rel(),true);
  assert.equal(p.stone(dg),true);assert.equal(hero.gold,7500);assert.notEqual(hero.keystone.dg,dg);
  assert.equal(hero.keystone.lv,7);assert.equal(p.stone(dg),false);
  p.kun();assert.equal(p.buttons[0].t,'兑换并骑乘');assert.ok(p.kcScene());p.buttons[0].fn();
  assert.equal(hero.khKunScales,0);assert.equal(p.game.khRide,'jukun');assert.ok(p.trade());
  assert.equal(JSON.parse(p.store.getItem(key)).chars[1].khSaddle,'jukun');
  p.visit(0);assert.equal(p.town,'bell');assert.equal(p.kcScene(),false);assert.equal(p.rel(),true);
  console.log('通过 · 双主城社交、镇石换本、巨鲲兑换骑乘、重复操作和战斗保护');
}
process.exitCode=1;
run().then(()=>{process.exitCode=0}).catch(e=>console.error(e.stack?.slice(0,1200)||e.message));
