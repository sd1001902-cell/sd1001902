'use strict';
// node preview/tiangui/weekly-test.cjs [auto|westbridge|eastsnow|westpacks|eastpacks] [--pilot] [--week=0..7] [--class=mage] [--jsonl]
// 20 层普通 T3 一阶核心，五队 × 八周。指路只指定前进目标，--pilot 另用炎法模拟按键，非真人手操。
// 每次单进程。--jsonl 逐局输出复盘，未通关或断言失败返回非零。超时通关仍单列，绝不算限时。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createRequire}=require('node:module'),{createHash}=require('node:crypto');
const read=file=>fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n');
const folder=path.resolve(__dirname,'../../tests'),entry=path.join(folder,'ks-real-route.cjs');
const teams=[['mage',0],['hunter',0],['warrior',1],['rogue',1],['paladin',1]];
const args=process.argv.slice(2),pilot=args.includes('--pilot'),jsonl=args.includes('--jsonl');
const routes=['auto','westbridge','eastsnow','westpacks','eastpacks'];
const usage='node preview/tiangui/weekly-test.cjs ['+routes.join('|')+'] [--pilot] [--week=0..7] [--class='+teams.map(t=>t[0]).join('|')+'] [--jsonl]';
if(args.includes('--help')){console.log(usage);process.exit(0)}
const option=name=>args.find(a=>a.startsWith('--'+name+'='))?.split('=')[1];
const order=args.find(a=>!a.startsWith('--'))||(pilot?'westbridge':'auto');
const week=option('week'),cls=option('class');
assert(routes.includes(order)&&(!pilot||order!=='auto'),'按键模拟需要指定路线，默认 westbridge\n'+usage);
assert(args.filter(a=>!a.startsWith('--')).length<=1&&args.every(a=>a===order||['--pilot','--jsonl'].includes(a)||
  /^--week=[0-7]$/.test(a)||teams.some(t=>a==='--class='+t[0])),usage);
const jobs=[];
for(let wk=0;wk<8;wk++)for(const [name,ti] of teams){
  if(week!=null&&wk!==+week||cls&&name!==cls||pilot&&name!=='mage')continue;
  jobs.push({id:'tiangui',gear:'T3c',lv:20,xp:11,cls:name,ti,wk,order})
}
assert(jobs.length,'按键模拟只支持炎法 mage');
const modules=['habitat','terrain','geometry','encounters','movement','focus','swim']
  .map(name=>read(path.join(__dirname,name+'.js'))).join('\n');
const variant=createHash('sha256').update(modules).digest('hex').slice(0,12);
const watch=require('./weekly-test-route.cjs');

// 原测试负责入场、配装和熟练度绑定、周词缀、随机种子、按键、tickG、结算及掉队保护。
// 只在内存中替换依赖旧 11 区路线的部分。上游片段变化时立即报错，防止漏跑断言。
function adapt(src){
  src=src.replace(/\r\n/g,'\n');
  function change(from,to){
    const at=src.indexOf(from);
    assert(at>=0&&at===src.lastIndexOf(from),'请复核 05 测试片段 '+from.slice(0,72));
    src=src.replace(from,()=>to)
  }
  function span(from,to,replacement){
    const a=src.indexOf(from),b=src.indexOf(to,a);
    assert(a>=0&&b>a,'请复核 05 路线片段 '+from);
    change(src.slice(a,b),replacement+'\n    ')
  }
  change("(process.env.QA_LINEAR==='1'?require('./linear-trail.cjs')(file,true):fs.readFileSync(file,'utf8')).match","require('../build.cjs').reference().match");
 change("';(function(){'+suit",JSON.stringify(modules+'\n;(function(){\n'+watch.toString()+'\n')+'+suit');
  change('const env={assert,console,','const env={assert,console,Image:class{set src(v){this.naturalWidth=this.naturalHeight=64;this.complete=true;this.onload?.()}},');
  change('assert.deepEqual([g.dgId,k.dg,k.lv,q.a,q.b,k.limit],[id,id,lv,a,b,720]);',
    'assert.deepEqual([g.dgId,k.dg,k.lv,k.limit],[id,id,lv,720]);');
  change('assert.deepEqual(rooms.map(o=>o.zone),[2,a,6,7,8,b,11,12,13,14,15]);','const route=weeklyRoute(g,r,active,round);');
  change('if(pilot)pilot.act();','route.navigate();if(pilot&&g.pull)pilot.act();');
  change('tickG(g);','tickG(g);twContext(g);route.monitor();');
  change('const mark=g.byId[g.m6.trail.id],goal=mark?.ai.m6flee;',
    'const mark=g.byId[g.m6.trail.id],goal=mark?.ai.m6flee,arena=rooms[groups[g.boss.twIdx][0]].gate;');
  change('twIn(rooms[3].gate,...plane(mark))','twIn(arena,...plane(mark))');
  change('twIn(rooms[3].gate,...plane(goal))','twIn(arena,...plane(goal))');
  span('if(q.front>3)assert(',"if(g.state==='wipe'){",
    'if(k.sup<KS_NEED)assert(!g.cleared&&!k.done);if(q.beaten[q.bossGroups[15]])assert(tgSummitOpen(q));');
  change("assert(g.t-phaseAt<270,'同一阶段持续 270 秒仍未完成');",'route.observe(phaseAt);');
  change('u.alive&&u.pet&&dist(chase?.alive?chase:u,u.pet)>700','route.petFar(u,chase,dt)');
  span('assert.deepEqual(r.bosses.map(b=>b[0])','assert.deepEqual(r.bossKills.slice()','route.verify(expected);');
  change('assert.deepEqual(r.clears,stages.map','assert.deepEqual([...r.clears].sort((a,b)=>a[0]-b[0]),stages.map');
  // 五区地图允许跳过支路和九凤后补怪，不要求 11 个旧分区全部到访。
  span('const missed=[],side=[];','const signals={','');
  change('members();','members();route.finish();');
  change('timeout:150000','timeout:600000');
  return src
}

const rows=[];
function collect(r){
  r.variant=variant;rows.push(r);
  if(r.status!=='win'||r.error)process.exitCode=1;
  if(jsonl){console.log(JSON.stringify(r));return}
  const status=r.status==='win'?r.inTime?'限时':'超时':r.status;
  console.log(order,r.mode,'W'+r.wk,r.cls,status,r.time+'s','倒地',r.deaths,'尾王镇压',r.tail?r.tail.sup/100+'%':'—',
    '补怪',r.extraPacks??'—','组',r.extraSeconds==null?'':r.extraSeconds+'s','超过 270 秒',r.over?.length??0,'段');
  if(r.error)console.error(r.error)
}
// 以同一 05 测试入口准备各局。隔离外部 QA_* 变量和命令行，固定为单进程，内存存档逐局重建。
process.env.TZ='UTC';
const runtime={argv:['node',entry,JSON.stringify(jobs)],env:{QA_PILOT:pilot?'1':'0'},send:collect};
const base=read(entry),call="new Function('require','process','__dirname','__filename',src)";
assert(base.includes(call),'请复核 ks-real-route.cjs 入口');
const driver=base.replace(call,()=>call.replace(',src)',',adapt(src))'));
new Function('require','process','__dirname','__filename','adapt',driver)(createRequire(entry),runtime,folder,entry,adapt);
assert.equal(rows.length,jobs.length,'缺少周测结果');
if(week==null&&!process.exitCode)for(const name of new Set(jobs.map(j=>j.cls))){
  const rowsOf=rows.filter(r=>r.cls===name);
  assert.equal(new Set(rowsOf.map(r=>r.aff.join('+'))).size,8,'未覆盖八周词缀 '+name)
}
if(!jsonl){
  const wins=rows.filter(r=>r.status==='win'),timed=wins.filter(r=>r.inTime);
  const avg=wins.length?(wins.reduce((n,r)=>n+r.time,0)/wins.length).toFixed(1)+'s':'—';
  console.log('引擎',rows[0].build,'试玩模块',variant,'总局数',rows.length,'通关',wins.length,'限时',timed.length,
    '超时',wins.length-timed.length,'未完成',rows.length-wins.length,'通关均时',avg)
}
