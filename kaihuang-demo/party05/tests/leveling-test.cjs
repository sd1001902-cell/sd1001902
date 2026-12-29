'use strict';
// 临时角色。离线结算只给经验提速，双阵营新任务按实际掉落和交付流程验收。
const sandbox=require('./world-sandbox.cjs');
async function run({fac}){
  Date.now=()=>1798500000000;Math.random=mkRng(5001);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const wait=async()=>{for(let j=0;j<32;j++)await Promise.resolve()};
  const ch=newChar(fac,FAC[fac].races[0],'mage','山行');ch.lv=5;
  assert(addChar(ch));enterCity();await wait();
  // 原 q5 已移除。由南境任务的灰鬃或山膏击杀事件交付，未命中的任务、重复交付不能获奖。
  const keep='set3_priest_head',reward='b_q5_staff';
  for(const junk of [[],['g_cloth_head_1','w_staff']]){
    const bag=[...junk,...Array(khBagCap(ch)-junk.length).fill(keep)];
    ch.bag=bag.slice();delete ch.khStash;delete ch.qd.q5;
    const i=8,area=fac==='seal'?'wolves':'boars',type=fac==='seal'?'greymane':'boar';
    Object.assign(ch.southV1.story,{i,part:1,eastStart:fac==='star',basin8:{done:{8:9,9:9},wins:{},flags:{}}});
    South.enter('waste',DT.maps.waste.points[area]);
    const d=G.pine,e=G.units.find(u=>u.pineActor?.story&&u.mob===type);
    assert(e,'缺少任务怪 '+type);
    const gold=ch.gold,xp=ch.xp;d.story.event('kill',{story:true,area,mob:'wolf'});
    assert.equal(ch.gold,gold);assert.equal(ch.xp,xp);
    d.story.event('kill',e.pineActor);
    assert.equal(d.state.story.i,i+1);assert(ch.gold>gold);assert(ch.qd.q5);
    const snapshot=JSON.stringify([ch.bag,ch.eq,ch.khStash,ch.gold,ch.xp]);
    d.story.event('kill',e.pineActor);
    assert.equal(snapshot,JSON.stringify([ch.bag,ch.eq,ch.khStash,ch.gold,ch.xp]));
    const item=reward;
    assert.deepEqual(ch.bag,bag);assert.deepEqual(ch.khStash.map(a=>a.id),[item]);
    assert(ch.khFinds[item].source);
    ch.bag.pop();assert(khStashTake(ch,ch.khStash[0]));assert(ch.bag.includes(item)&&!ch.khStash)
  }
  // 五人本首领的一句打法：15 个都有，写到的招名、数字和招式数据一致
  {
    const five=DG_LIST.filter(id=>!DUNGEON[id].raid).flatMap(id=>DUNGEON[id].stages.map(s=>s.boss).filter(Boolean));
    assert.equal(five.length,15);assert.deepEqual(Object.keys(KH_FIVE_TIPS).sort(),five.slice().sort());
    const move=(id,k)=>['abil','m4','m5','m6'].flatMap(m=>MOB[id][m]||[]).find(a=>a.k===k);
    for(const id of five){
      const names=['abil','m4','m5','m6'].flatMap(m=>MOB[id][m]||[]).map(a=>a.n);
      for(const [,n] of KH_FIVE_TIPS[id].matchAll(/「(.+?)」/g))assert(names.includes(n),id+' 没有「'+n+'」这一招');
      assert(KH_FIVE_TIPS[id].length<=34,id+' 太长');
    }
    for(const [id,want] of [['golem',[move('golem','pads').need+' 秒','四成血']],['qinpi',[MOB.qinpi.swap.down+' 秒']],
      ['gudiao',[move('gudiao','snatch').t+' 秒']],['tg_jiufeng',[move('tg_jiufeng','rebirth').t+' 秒']]])
      for(const s of want)assert(KH_FIVE_TIPS[id].includes(s),id+' '+s);
    assert.equal(Math.round(move('golem','pads').pct*10),4);assert(move('bifang','los').pct>=1);
    assert.equal(move('jiuying','chain').cnt,3);assert.equal(move('kui','ring').cnt,3);
  }
  MRND=mkRng(4545);
  for(const lv of [1,9,10,16,29,39,40]){
    const ch=newChar('seal','human','mage','夜归');ch.lv=lv;
    const now=ch.last+24*3600e3;
    const grant=idleCalc(ch,now);
    assert.equal(ch.lv,lv);assert.equal(ch.xp,0);assert.equal(ch.gold,0);assert.equal(ch.bag.length,0);
    if(lv===LV_CAP){assert.equal(grant,null);assert.equal(khRestLeft(ch),0)}
    else{
      assert.equal(grant.h,24);assert.equal(grant.total,Math.round(xpNeed(lv)*1.5));
      assert.equal(grant.added,grant.total);assert.equal(khRestLeft(ch),grant.total)
    }
    assert.equal(idleCalc(ch,now),null);assert.equal(ch.last,now);
  }
  ch.bag=[];ch.lv=9;ch.xp=0;ch.pot=10;assert.equal(CH,ch);
  enterCity();await wait();
  assert(Journey.canWarp('marsh'));ch.lv=10;assert(await Journey.warp('marsh'));
  // 新地图由点选目标带路，验每个分区的坐标与逐段无障碍可达性。
  let paths=0;
  for(const [id,pack] of Object.entries(QPacks)){
    if(id==='sub')continue;
    for(const [mob,lv,x,y] of pack){
      const at=QL.smooth(id,x,y);let from=QL.spawn(id);
      assert(G.spawns.some(e=>e.mob===mob&&e.lv===lv&&e.id===id&&e.x===at.x&&e.y===at.y));
      for(const p of QGeo.path(from.x,from.y,at.x,at.y)){
        assert(QGeo.clear(from.x,from.y,p.x,p.y),'路线穿模 '+id);from=p
      }
      assert(dist(from,at)<2,id+' 目标不可达');paths++
    }
  }
  for(const [lv,chapter] of [[16,3],[19,4]]){
    ch.lv=lv;ch.xp=0;
    const q=QStory.more().find(q=>q.key.startsWith('find')&&q.chapter===chapter&&!q.done);
    assert(q&&q.pt);QL.setup('sub',q.pt);QL.status();QStory.track(q.key);
    const old=ch.gold;QStory.extra(q.key,q.chapter,q.n);
    assert(QL.state.extras[q.key]&&ch.gold===old+12&&ch.xp>0);
    const before=JSON.stringify([ch.lv,ch.xp,ch.gold,ch.pot]);
    QStory.extra(q.key,q.chapter,q.n);
    assert.equal(before,JSON.stringify([ch.lv,ch.xp,ch.gold,ch.pot]))
  }
  for(const [lv,zone,key] of [[29,'youshan','s06'],[39,'zhuolu','g09']]){
    const L=Ridge.QL,J=Ridge.Journey;
    ch.lv=zone==='youshan'?19:29;assert(Journey.canWarp(zone));ch.lv=lv;ch.xp=0;
    assert(await Journey.warp(zone));assert(J.track(key));const t=J.target();
    assert(t.key===key&&t.kind==='battle');
    L.setup(t.id,t);L.status();assert(dist(t,G.player)<t.r);
    assert(!J.kill({zoneId:t.id,mtype:'wolf',alive:false}));assert(!J.has(key));
    HUD.ctxOn.fn();const e=G.byId[G.player.target];
    assert.equal(e.mtype,t.mtype);assert(!J.kill(e));e.alive=false;e.hp=0;
    const old=ch.gold;assert(J.kill(e));assert(J.has(key)&&L.state.rewards[key]===1);
    assert.equal(ch.gold,old+24);assert(ch.xp>0);assert(!J.kill(e));assert.equal(ch.gold,old+24);
    paths++
  }
  assert(paths>=30,'只验证了 '+paths+' 条寻路');
  console.log(fac,paths,'条寻路，满包交付、15 个首领提示、休息额度、双阵营 16/19/29/39 级任务和防重奖通过')
}
async function southPractice({fac}){
  Date.now=()=>1798500000000;Math.random=MRND=mkRng(5019);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  const ch=newChar(fac,FAC[fac].races[0],'mage','北汊');ch.lv=8;lvLearn(ch);
  assert(addChar(ch));enterCity();for(let i=0;i<32;i++)await Promise.resolve();
  Object.assign(ch.southV1.story,{i:21,part:0,track:''});
  South.enter('waste',DT.maps.waste.points.north);
  const d=G.pine,s=d.state.story,story=d.story;
  const first=()=>story.log().find(a=>a.type==='side'&&!a.done);
  const check=id=>{
    const q=story.info(),a=first();
    assert(q.practice&&q.id==='main'&&!s.track);
    assert.equal(a.id,id);assert(q.desc.includes(a.title));assert(q.desc.length<=30);
  };
  check('rope');
  khSetMode(0);const quarry=story.info().at;
  khSetMode(2);const stand=story.info().at;
  assert(DT.clear('waste',quarry,stand));
  assert(Math.abs(dDist(stand,quarry)-Math.min(22,dDist(d.p,quarry)))<.01);
  khSetMode(1);assert.equal(dDist(story.info().at,quarry),0);
  ch.lv=9;check('fordHunt');
  s.steps.fordHunt=1;check('northBoat');
  assert(story.track('pillar'));assert.equal(story.info().id,'pillar');
  assert.equal(first().id,'pillar');assert(story.track('main'));
  s.steps.northBoat=4;check('pillar');
  s.steps.pillar=4;s.steps.rope=4;
  assert(story.info().practice);assert(!story.info().desc.includes('「'));
  assert.equal(ch.xp,0);assert.equal(s.i,21);
  console.log(fac,'南境历练推荐、主动选择和已领排除通过');
}
// 定点回归，不计入全程耗时。石门边缘可以站立，但起点可能接不上绕障网格。
async function gateHunt(){
  Date.now=()=>1798500000000;Math.random=MRND=mkRng(5019);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=newChar('seal','human','hunter','巡泽');ch.lv=15;lvLearn(ch);
  assert(addChar(ch));enterCity();for(let i=0;i<32;i++)await Promise.resolve();
  assert(await Journey.warp('marsh'));
  Object.assign(QL.state,{main:12,part:0,track:'',mates:true,mateClass:'hunter'});
  const at={x:427,y:-1132};
  const start=()=>{QL.setup('gate',at);khSetMode(2);assert.equal(dist(G.player,at),0)};
  const sample=t=>{G.t=t;G.tick=Math.round(t/TICK);QStory.tick(G)};
  for(const mode of [0,1]){
    start();khSetMode(mode);sample(1);sample(46);assert(!G.ql.road&&!G.ql.huntWait)
  }
  start();sample(1);sample(45);assert(!G.ql.road);
  sample(46);assert(G.ql.road,'双环石门停滞后没有恢复寻路');
  assert.equal(dist(G.player,at),0,'不能瞬移脱困');
  let prev=at;
  for(const p of G.ql.road){
    assert(QGeo.clear(prev.x,prev.y,p.x,p.y));assert.equal(QNear(p.x,p.y).id,'gate');prev=p
  }
  G.input.mx=1;NOW+=TICK;tickG(G);assert(!G.ql.road&&G.manual,'摇杆必须能接管');
  // 从同一落脚点重新走实际帧，不点任务，不自动切换猎场。
  start();let kills=0;
  for(let i=0;i<120/TICK;i++){
    NOW+=TICK;tickG(G);
    for(const e of G.ev)if(e.k==='kill'&&!e.sum)kills++;
    metaEvents();drainEvents(G);G.ev.length=0;if(!(G.tick%6))slowTick();
    assert(G.player.alive&&G.ql.id==='gate'&&!G.ql.sub&&!KH_FAULT.open)
  }
  assert(kills>=2,'双环石门 120 秒仅击杀 '+kills+' 只');
  console.log('双环石门 15 级猎人无脚本换场，120 秒击杀 '+kills+' 只，手动、基础自动、等待与摇杆接管通过')
}
async function survival(){
  Date.now=()=>1798500000000;boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  // 蛇谷一窝一只。脆的职业穿同级绿装全自动，18、19 级不能打着打着老倒。
  for(const [cls,tree] of [['mage',0],['mage',1],['hunter',0]])for(const lv of [18,19])for(const seed of [11000,22000]){
    const ch=newChar('seal','human',cls,'历练');ch.lv=lv;
    for(const j of botTrees(cls,tree))for(const t of TREE[cls][j].t)for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
    lvLearn(ch);
    for(const s of SLOTS){const id=greenFor(cls,s,tierOf(lv));if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[s]=id}
    Date.now=()=>1798500000000+seed+lv;
    if(G?.ql)QL.close();
    CH=ch;SAVE.cur=0;SAVE.chars=[ch];enterCity();for(let j=0;j<32;j++)await Promise.resolve();
    assert(await Journey.warp('marsh'));QL.setup('snake');khSetMode(2);
    const g=G;
    let down=0,kills=0;
    for(let i=0;i<45/TICK;i++){
      NOW+=TICK;tickG(g);
      for(const e of g.ev){if(e.k==='kill')kills++;if(e.k==='die'&&e.u===g.player.id)down++}
      g.ev.length=0;
    }
    assert(kills>0);assert.equal(down,0,cls+tree+' '+lv+' 级在蛇谷倒了 '+down+' 次');
  }
  console.log('蛇谷两系法师、猎人，18/19 级双种子 12 组全部击杀且零死亡')
}
(async()=>{for(const fac of ['seal','star']){await sandbox(run,{fac});await sandbox(southPractice,{fac})}await sandbox(survival);await sandbox(gateHunt)})()
 .catch(e=>{console.error(e.stack);process.exitCode=1});
