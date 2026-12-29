'use strict';
// node preview/starfall/weekly-test.cjs [--pilot [--direct]] [--week=0..7] [--class=mage] [--jsonl]
// 每队 8 周全自动。--pilot 只跑炎法，脱战固定路线点怪，交战用原测试模拟按键，不代表真人。
// --pilot --direct 单列东起直点三王，巨像后按需点就近补怪，保留与栈道相同的战斗按键。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createRequire}=require('node:module'),{createHash}=require('node:crypto');
const read=file=>fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n');
const teams=[['mage',0],['hunter',0],['warrior',1],['rogue',1],['paladin',1]];
const args=process.argv.slice(2),pilot=args.includes('--pilot'),jsonl=args.includes('--jsonl');
const direct=args.includes('--direct');
const usage='node preview/starfall/weekly-test.cjs [--pilot [--direct]] [--week=0..7] [--class='+teams.map(t=>t[0]).join('|')+'] [--jsonl] [--game=party05目录]';
if(args.includes('--help')){console.log(usage);process.exit(0)}
const option=name=>args.find(a=>a.startsWith('--'+name+'='))?.slice(name.length+3);
const week=option('week'),cls=option('class');
assert(!direct||pilot,'直点三王需要 --pilot 模拟按键');
assert(args.every(a=>['--pilot','--direct','--jsonl'].includes(a)||/^--week=[0-7]$/.test(a)||/^--game=.+/.test(a)||
  teams.some(t=>a==='--class='+t[0])),usage);
const root=path.resolve(option('game')||path.join(__dirname,'../..'));
const folder=path.join(root,'tests'),entry=path.join(folder,'ks-real-route.cjs');
const jobs=[];
for(let wk=0;wk<8;wk++)for(const [name,ti] of teams){
  if(week!=null&&wk!==+week||cls&&name!==cls||pilot&&name!=='mage')continue;
  jobs.push({id:'ruins',gear:'T3c',lv:20,xp:11,cls:name,ti,wk,order:direct?'direct':pilot?'westcave':'auto'})
}
assert(jobs.length,'按键模拟只支持炎法 mage');
const dir=path.join(root,'preview/starfall');
const modules=['habitat','terrain','geometry','encounters','movement',...(fs.existsSync(path.join(dir,'focus.js'))?['focus']:[])]
  .map(name=>read(path.join(dir,name+'.js'))).join('\n');
const variant=createHash('sha256').update(modules).digest('hex').slice(0,12);
const watch=require('./weekly-test-route.cjs');

// 复用正式 05 全程测试的入场、装备核验、熟练度、周词缀、种子、按键、逐帧计时和结算。
// 只在内存中将线性 11 区断言换成五区三王。上游片段有变化就报错。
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
  change('if(pilot)pilot.act();','if(pilot){if(g.pull)pilot.act();else route.navigate()}');
  change('tickG(g);','tickG(g);twContext(g);route.monitor();');
  span('if(q.front>3)assert(',"if(g.state==='wipe'){",
    'if(k.sup<KS_NEED)assert(!g.cleared&&!k.done);if(q.beaten[q.bossGroups[15]])assert(tgSummitOpen(q));');
  change('u.alive&&u.pet&&dist(chase?.alive?chase:u,u.pet)>700','route.petFar(u,chase,dt)');
  change('const dt=TICK*6;','const dt=TICK*6;route.sample(dt);');
  change('if(target?.alive&&twRoom(target)<3)','if(target?.alive&&rooms[twRoom(target)].zone!==7)');
  span('assert.deepEqual(r.bosses.map(b=>b[0])','assert.deepEqual(r.bossKills.slice()','route.verify(expected);');
  change('assert.deepEqual(r.clears,stages.map','assert.deepEqual([...r.clears].sort((a,b)=>a[0]-b[0]),stages.map');
  // 五区试玩允许跳路和尾王后补怪，无须到访全部地标。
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
  console.log(r.mode,r.order,'W'+r.wk,r.cls,status,r.time+'s','倒地',r.deaths,'巨像倒下时镇压',r.tail?r.tail.sup/100+'%':'—',
    '补怪',r.extraPacks??'—','组',r.extraSeconds==null?'':r.extraSeconds+'s');
  if(r.error)console.error(r.error)
}
// 单进程运行，隔离外部 QA_* 变量和命令行，内存角色逐局重建。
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
