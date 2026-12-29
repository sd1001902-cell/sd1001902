'use strict';
// 从 05 目录运行 node preview/xiong/balance.cjs auto|fire|twins [main|levels|pilot|north-pilot|bare|bare-pilot|smoke]。
// 复用生产引擎、ks-real-route 的实穿装备和 ks-trail-runs 的逐帧时钟、死亡、团灭与掉队保护。
// 仅替换旧图 11 区的进度断言与路线输入，按自由地图的三场首领、满镇压和结算事件验收。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const tests=path.resolve(__dirname,'../../tests'),file=path.join(tests,'ks-real-route.cjs');
const read=f=>fs.readFileSync(f,'utf8').replaceAll('\r\n','\n');
const modules=['habitat','terrain','geometry','encounters','movement','swim'].map(n=>read(path.join(__dirname,n+'.js'))).join('\n');
const label=process.env.XIONG_ROUTE||process.argv[2]||'auto';
const filter=process.env.XIONG_BATCH||process.argv[3]||'main';
assert(['auto','fire','twins'].includes(label));
assert(['main','levels','pilot','north-pilot','bare','bare-pilot','smoke'].includes(filter));
if(filter==='north-pilot')assert.equal(label,'twins','先双禽、再毕方，最后从飞瀑潭北岸回九婴');
assert(![process.env.QA_OBSERVE,process.env.QA_OBSERVE_LAG].includes('1'));
process.env.XIONG_ROUTE=label;process.env.XIONG_BATCH=filter;
process.env.QA_PILOT=filter.endsWith('pilot')?'1':'0';
assert(!(label==='auto'&&process.env.QA_PILOT==='1'),'模拟按键要指定首领顺序');
const roles={mage:0,hunter:0,warrior:1,rogue:1,paladin:1};
const grid=Array.from({length:8},(_,wk)=>Object.entries(roles).map(([cls,ti])=>({
  id:'xiong',cls,ti,wk,gear:'T3c',lv:20,xp:11
}))).flat();
const levels=[['T0',2],['T0',5],['T1',10],['H1',12],['T2c',15],['H2c',15],['T3c',18],['T3c',20],['H3c',20],['H3x',20]];
let batch=grid;
if(process.env.XIONG_CLASS){
  assert.equal(filter,'main');
  assert(Object.hasOwn(roles,process.env.XIONG_CLASS));
  batch=grid.filter(t=>t.cls===process.env.XIONG_CLASS)
}
// 指定 0–7 的单周编号，可和 XIONG_CLASS 搭配，用原条件复现单局。
if(process.env.XIONG_WEEK!==undefined){
  assert.equal(filter,'main');
  assert(/^[0-7]$/.test(process.env.XIONG_WEEK));
  batch=batch.filter(t=>t.wk===Number(process.env.XIONG_WEEK));
}
if(filter==='smoke')batch=grid.slice(0,5);
if(filter==='levels')batch=levels.map(([gear,lv])=>({...grid[10],gear,lv,xp:lv===2?0:11}));
if(filter.endsWith('pilot')||filter==='bare')batch=grid.filter(t=>t.cls==='mage');
if(filter.startsWith('bare'))batch=batch.map(t=>({...t,gear:'T3',xp:12}));
process.argv[2]=JSON.stringify(batch.map(x=>({...x,order:label,north:filter==='north-pilot'})));

function explore(){
  assert.equal(rooms.length,14);assert.equal(rooms[q.where].name,'沉灯渡');
  assert.equal(id,'xiong');
  r.groupHP=g.units.filter(e=>e.team===1).map(e=>[e.twIdx,e.mob,e.hpMax]);
  const p=g.player,order=r.order==='twins'?[12,7,15]:[7,12,15],seen=new Set();
  r.mobs=groups.map(g=>g[4].split(' ').length);r.points=0;r.clicks=0;r.route=[];r.tail=null;
  let lastTapped=null,taps=0; r.reapproach=[]; let goal=null,nextInput=0,bossSec=0,lastPack=0,maxGap=0;
  function navigate(){
    if(g.state!=='play'||g.pull||!p.alive||p.cast||g.t<nextInput||r.order==='auto')return;
    if(active)g.input.mx=g.input.my=0;
    const zone=order.find(z=>!q.beaten[q.bossGroups[z]]);
    // 还差一小组时走飞瀑潭北岸，打轻装小队，再切向尾王。
    if(r.north&&zone===15&&k.sup>=KS_NEED-480&&k.sup<KS_NEED){
      const north=groups.findIndex(s=>rooms[s[0]].zone===13&&s[3]===480);
      const add=q.packs[north]?.find(e=>xiongCanPull(g,e)&&!e.combat);
      if(add)goal=add;
    }
    if(!goal?.alive||!xiongCanPull(g,goal)){
      goal=zone?q.packs[q.bossGroups[zone]].find(e=>xiongCanPull(g,e)):
          g.units.filter(e=>e.kind==='mob'&&xiongCanPull(g,e)).sort((a,b)=>dist(p,a)-dist(p,b))[0];
    }
    if(lastTapped!==goal){lastTapped=goal;taps=0}
    if(goal&&dist(p,goal)<410&&taps<2){taps++;xiongTarget(goal);g.input.target=goal.id;r.clicks++}
    else if(goal){if(taps===2)r.reapproach.push([round(g.t),goal.mob,Math.round(dist(p,goal))]);taps=0;xiongWalkTo(g,...plane(goal));r.points++}
    nextInput=g.t+1.5;
  }
  function monitor(){
    if(g.pull&&q.activeBoss!=null)bossSec+=TICK;
    if(g.state==='play')maxGap=Math.max(maxGap,g.t-lastPack);
    for(let i=0;i<q.beaten.length;i++)if(q.beaten[i]&&!seen.has(i)){
      seen.add(i);lastPack=g.t;
      const loc=rooms[groups[i][0]];
      const rec={time:round(ksTime(g)),sup:k.sup,i,name:loc.name,boss:!!TW_BOSS_STAGE[loc.zone],dead:k.deaths};
      r.route.push(rec);if(loc.zone===15)r.tail={...rec,packs:seen.size-3};
    }
  }
}

function changeRoute(src){
 const change=(needle,next)=>{assert.equal(src.split(needle).length,2,needle.slice(0,100));src=src.replace(needle,()=>next)};
 const span=(from,to,repl)=>{let a=src.indexOf(from),b=src.indexOf(to,a);assert(a>=0&&b>a,from);src=src.slice(0,a)+repl+'\n'+src.slice(b)};
 change("(process.env.QA_LINEAR==='1'?require('./linear-trail.cjs')(file,true):fs.readFileSync(file,'utf8')).match","require('../build.cjs').reference().match");
 change("';(function(){'+suit",JSON.stringify(modules+'\n;(function(){')+"+suit");
 change('const env={assert,console,','const env={assert,console,Image:class{set src(v){this.naturalWidth=this.naturalHeight=64;this.complete=true;this.onload?.()}},');
 change("assert.deepEqual([g.dgId,k.dg,k.lv,q.a,q.b,k.limit],[id,id,lv,a,b,720]);","assert.deepEqual([g.dgId,k.dg,k.lv,k.limit],[id,id,lv,720]);");
 change("assert.deepEqual(rooms.map(o=>o.zone),[2,a,6,7,8,b,11,12,13,14,15]);",explore.toString().slice(explore.toString().indexOf('{')+1,-1));
 change("if(pilot)pilot.act();","navigate();if(pilot&&g.pull)pilot.act();");
 change('tickG(g);','tickG(g);twContext(g);monitor();');
 span("if(q.front>3)assert(","if(g.state==='wipe'){",
 "if(k.sup<KS_NEED)assert(!g.cleared&&!k.done);if(q.beaten[q.bossGroups[15]])assert(q.beaten[q.bossGroups[7]]&&q.beaten[q.bossGroups[12]]);");
 change("assert.deepEqual([q.where,q.next,k.sup,k.deaths,k.t0,g.t,...q.beaten],saved,", "goal=null;assert.deepEqual([k.sup,k.deaths,k.t0,g.t,...q.beaten],saved.slice(2),");
 change("assert.deepEqual(r.bosses.map(b=>b[0]),expected,'三场首领击杀缺失或重复');","assert.deepEqual(r.bosses.map(b=>b[0]).sort(),[...expected].sort(),'三场首领击杀缺失或重复');");
 change("assert.deepEqual(r.bosses.map(b=>b[2]),pressure,'默认路线击杀首领时镇压错误');","assert.equal(r.bosses.at(-1)[0],expected.at(-1));assert(r.tail&&k.sup===KS_NEED);if(r.order==='auto')assert.equal(r.points+r.clicks,0);else assert.equal(r.route.find(s=>s.boss).name,rooms[groups[q.bossGroups[order[0]]][0]].name);");
 change("assert.deepEqual(r.clears,stages.map((i,j)=>[i,expected[j],+(i===4)]),","assert.deepEqual([...r.clears].sort((a,b)=>a[0]-b[0]),stages.map((i,j)=>[i,expected[j],+(i===4)]),");
 span("const missed=[],side=[];","const signals={","assert.equal(r.route.filter(x=>x.boss).length,3);assert.equal(r.route.at(-1).sup,10000);");
 change("members();\n    // 按游戏","members();r.combatBoss=round(bossSec);r.beforeStart=round(k.t0);r.elapsed=round(g.t);r.maxGap=round(maxGap);r.packs=seen.size-r.clears.length;\n    // 按游戏");
 return src;
}
let main=read(file);
assert(main.includes("new Function('require','process','__dirname','__filename',src)"));
main=main.replace("new Function('require','process','__dirname','__filename',src)","new Function('require','process','__dirname','__filename',changeRoute(src))");
new Function('require','process','__dirname','__filename','changeRoute',main)(require('node:module').createRequire(file),process,tests,__filename,changeRoute);
