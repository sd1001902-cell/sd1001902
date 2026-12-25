'use strict';
// node tests/keystone-star-test.cjs [index.html]。仅临时角色，直接使用编译出的战斗引擎。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');
process.env.TZ='Asia/Ho_Chi_Minh';

function exercise(){
  loadGame();
  const make=(name,cls='mage')=>{
    const ch=newChar('star','zhong',cls,name);
    ch.lv=LV_CAP; ch.qd.q11=1; ch.eq={weapon:KH_LEGEND[cls]};
    for(const part of KH_WEAVE_PARTS.filter(Boolean)) ch.eq[part]='set'+KH_TIERS.at(-1)+'_'+cls+'_'+part;
    return ch;
  };
  CH=make('镇石试跑');SAVE.chars=[CH];SAVE.cur=0;
  const ps=charStats(CH);

  const fresh=(auto=false)=>G=newDungeon(ps,'ruins',991,{auto,ks:{lv:2,aff:['taotie']}});
  const step=g=>{tickG(g);g.ev.length=0};
  for(const id of KS_DG){
    check.ok(!newDungeon(ps,id,991,{}).dg.star);
    check.ok(newDungeon(ps,id,991,{ks:{lv:2}}).dg.star);
  }
  {
    const g=fresh();
    check.ok(ksStarOrder(g,2,1)&&!g.five.walk,'提前预选矿道不得现在就开怪');
    check.ok(ksStarOrder(g,0,0));
    g.input.mx=1;step(g);g.input.mx=0;
    check.ok(!g.ks.star.order&&!g.five.walk&&!g.five.order,'摇杆应立即接管');
    check.equal(g.ks.go,false);
    const p={x:-250,y:100,px:-215,py:100,r:15};
    ksStarClamp(g,p);check.equal(p.x,-233,'不能横穿裂隙');
    const e=g.units.filter(u=>u.starLane===1&&u.starPack===0);
    engage(g,e[0],g.tank);
    check.ok(!ksStarOrder(g,0,0),'接战后禁止切换');
    check.equal(g.units.filter(u=>u.team===1&&u.combat).length,e.length);
    kill(g,e[0],g.tank);
    const got=g.ks.sup;check.ok(got>0);
    for(const u of g.party)if(u.alive)kill(g,u,null);
    for(let j=0;j<300&&g.state!=='wipe';j++)step(g);
    check.equal(g.state,'wipe');retryStage(g);
    check.equal(g.ks.sup,got);check.equal(g.ks.star.plan[2],1);
    check.ok(!g.units.some(m=>m.alive&&m.ksKey===e[0].ksKey));
  }
  {
    // 并封向反方向冲撞后死亡，必有不依赖并封的替代路线。
    const g=fresh();g.five.done=2;setupStage(g,2);
    const p={x:0,y:-400,px:0,py:-180,r:15};
    ksStarClamp(g,p);check.ok(p.y>=-249,'位移不能穿未开的墙');
    const ram=g.units.find(e=>e.starRam);
    ksStarCrash(g,ram,{ab:{len:420},ang:PI/2});
    check.equal(g.ks.star.open,false);
    check.ok(ksStarOrder(g,2,1));engage(g,ram,g.tank);
    for(const e of g.units)if(e.starLane===1)kill(g,e,g.tank);
    step(g);
    check.equal(g.ks.star.plan[2],0);check.ok(!ksStarOrder(g,2,1));
    check.equal(ksStarSelect(g).starLane,0);
    for(const e of g.units)if(e.starLane===0)kill(g,e,g.tank);
    step(g);
    check.ok(ksStarArmed(g.ks,2)&&ksStarSelect(g).ksWave&&!g.cleared);
    const n=g.units.filter(e=>e.ksWave).length;
    g.player.y=g.five.gap/2+12;khFiveTravel(g);
    check.equal(g.stageI,1);
    g.player.y=-g.five.gap/2-12;khFiveTravel(g);step(g);
    check.equal(g.stageI,2);
    check.equal(g.units.filter(e=>e.ksWave).length,n,'回走不得重复刷守卫');
  }
  {
    // 坦克落在桥上、其余人已进厅：不能互相等住。
    const g=fresh(true);g.five.done=2;setupStage(g,2);
    g.party.forEach((u,i)=>{u.x=u.px=(i-2)*20;u.y=u.py=u===g.tank?943:611});
    for(let n=0;n<20/TICK&&!g.pull;n++)step(g);
    check.ok(g.tank.y<600&&g.pull,'坦克应自己走进厅里开怪');
  }
  // 一过桥就点开怪，坦克和一名队友还落在上一间的角落：要先走门洞进来，不能朝怪走直线顶在墙后。
  for(const dg of KS_DG)for(const auto of [true,false])for(const [x,y] of [[-420,1000],[540,1500],[0,1640]]){
    const g=G=newDungeon(ps,dg,991,{auto,ks:{lv:5,aff:['taotie','kunhua']}});
    g.five.done=2;setupStage(g,2);
    g.party.forEach((u,i)=>{u.x=u.px=(i-2)*30;u.y=u.py=600});
    for(const u of [g.tank,g.party.find(p=>p!==g.tank&&p!==g.player)]){u.x=u.px=x;u.y=u.py=y}
    check.ok(ksStarOrder(g,2,0));
    for(let n=0;n<30/TICK&&!g.pull;n++)step(g);
    check.ok(g.pull&&g.tank.y<600,dg+' 坦克应穿过门洞进来开怪');
  }
  // 毕方周分散后复位。前排在裂隙一侧，后排已绕到另一侧或还没过桥。
  const monday=Date.parse('2026-12-28T00:00:00+07:00');
  check.deepEqual(ksAffixes(5,monday-1),['xingtian','jiuying']);
  check.deepEqual(ksAffixes(5,monday),['bifang','jiuying']);
  for(const lv of [2,5])for(const auto of [true,false])for(const [name,room,lane,tx,ty,hx,hy] of [
    ['祭坛',0,0,-470,-90,-235,-42],['大道',0,1,235,-61,466,-133],
    ['外回廊',2,0,-470,-90,-235,-53],['桥南',2,0,-485,353,-201,930]
  ]){
    const g=G=newDungeon(ps,'ruins',2,{auto,ks:{lv,aff:ksAffixes(lv,monday)}});
    if(room){g.five.done=room;setupStage(g,room)}
    if(name==='祭坛'||name==='外回廊')for(const e of g.units)
      if(e.starLane===lane&&e.starPack===0)kill(g,e,g.tank);
    for(const [j,u] of g.party.entries()){
      u.x=u.px=j===3?hx:tx;u.y=u.py=j===3?hy:ty;
    }
    check.ok(dist(g.tank,g.party[3])>235);
    if(!auto||g.ks.star.plan[room]!==lane)check.ok(ksStarOrder(g,room,lane));
    const target=ksStarSelect(g),blocks=ksStarBlocks(g),sup=g.ks.sup;
    for(let n=0;n<18/TICK&&!g.pull;n++){
      step(g);
      for(const u of g.party)check.ok(!ksStarBlocked(blocks,{x:u.px,y:u.py},u,u.r-.5),name+' 不得穿墙');
    }
    check.ok(g.pull&&target.combat,name+' 应归队并接战');
    check.ok(g.party.every(u=>dist(g.tank,u)<250),name+' 不得丢下队员开怪');
    check.ok(!g.units.some(e=>e.team===1&&e.combat&&e.pack!==target.pack),name+' 不得误开别组');
    check.equal(g.ks.sup,sup);
  }
  // 玩家三职责的手动和基础自动。指挥首包、拉另一侧首包再转身，队友需能绕崖。
  const saved=CH;
  for(const cls of ['warrior','priest','mage'])for(const basic of [false,true]){
    CH=make('换路',cls);SAVE.chars=[CH];SAVE.cur=0;
    const g=G=newDungeon(charStats(CH),'ruins',1349,{ks:{lv:2,aff:['taotie']}});
    check.equal(g.party.filter(u=>u.role==='tank').length,1);
    check.equal(g.party.filter(u=>u.role==='heal').length,1);
    check.equal(g.party.filter(u=>u.role==='dps').length,3);
    check.equal(g.tank===g.player,cls==='warrior');
    g.khBasic=basic;
    for(const lane of [0,2,0]){
      check.ok(ksStarOrder(g,0,lane));
      for(let j=0;j<30/TICK&&!g.pull;j++)step(g);
      const pull=g.units.filter(e=>e.team===1&&e.alive&&e.combat);
      check.ok(pull.length&&pull.every(e=>e.starLane===lane),cls+' 行进换路失败 '+lane);
      if(lane===2){
        const victim=g.tank===g.player?g.party[1]:g.player;
        kill(g,victim,null);kill(g,g.tank,null);step(g);
        check.ok(!victim.alive&&!g.tank.alive,'战斗中不得回补');
      }
      for(const e of pull)kill(g,e,g.player);
      step(g);check.ok(g.party.every(u=>u.alive)&&!g.pull,'清群后不得因倒地卡住');
      if(lane===2)check.equal(g.ks.deaths,2);
    }
    check.ok(ksStarArmed(g.ks,0));
    check.ok(ksStarOrder(g,0,0));
    for(let j=0;j<30/TICK&&!g.pull;j++)step(g);
    check.ok(g.pull&&g.units.some(u=>u.combat&&u.ksWave),'应前往出口开怪');
    for(const e of g.units)if(e.ksWave)kill(g,e,g.player);
    step(g);check.ok(g.cleared);
    g.five.walk=true;
    for(let j=0;j<30/TICK&&g.stageI===0;j++)step(g);
    check.equal(g.stageI,1,'应能自出口切换至朱厌');
  }
  CH=saved;SAVE.chars=[CH];SAVE.cur=0;
  for(const a of [0,1,2])for(const b of [0,1]){
    const g=fresh(true);
    check.ok(ksStarOrder(g,0,a)&&ksStarOrder(g,2,b));
    for(let n=0;n<38000&&!g.result;n++){
      step(g);
      if(g.state==='wipe')retryStage(g);
    }
    check.equal(g.result,'win',a+' '+b+' 路线未完成');
    check.equal(g.ks.sup,10000,'单条路线正好满镇压');
    check.equal(g.ks.star.open,!!b,'AI 引并封撞墙');
    check.ok(ksStarPassed(g.ks,0,a)&&ksStarPassed(g.ks,2,b));
    check.ok(g.ks.res&&g.ks.res.time>0);
    console.log(STAR_FORK[0].lanes[a].n,STAR_FORK[2].lanes[b].n,Math.round(g.ks.res.time),'秒',g.ks.deaths,'次倒地');
  }
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到 05 程序');
const disk=new Map(), localStorage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)};
const math=Object.create(Math);
let seed=611;
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={check:assert,console,Math:math,localStorage,performance:{now:()=>0},
  window:{addEventListener(){}},setInterval(){},document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
new Script(js.replace('/* party05-end */',()=>'('+exercise.toString()+')();'),{filename:file}).runInNewContext(env,{timeout:300000});
console.log('通过 · 星陨遗迹六条路线、选路取消、碰撞、团灭、回走及撞墙失败兜底');
