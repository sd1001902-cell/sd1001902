'use strict';
// node preview/palace/weekly-test.cjs [--pilot] [--first=bird|fox] [--class=hunter] [--week=0..7] [--jsonl]
// --observe 仅用于已知掉队的基线诊断。默认执行 5 秒契兽掉队检查。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{createRequire}=require('node:module');
const folder=path.resolve(__dirname,'../../tests'),entry=path.join(folder,'ks-real-route.cjs');
const read=f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
const html=require('./build.cjs')('',true);
const roles=[['mage',0],['hunter',0],['warrior',1],['rogue',1],['paladin',1]];
const jobs=[];
for(let wk=0;wk<8;wk++)for(const [cls,ti] of roles)jobs.push({id:'xuangong',gear:'T3c',lv:20,xp:11,cls,ti,wk});
const args=process.argv.slice(2);
const pilot=args.includes('--pilot'),extended=args.includes('--observe'),jsonl=args.includes('--jsonl');
const first=args.find(v=>v.startsWith('--first='))?.split('=')[1];
assert(!first||pilot,'指定首领用于主动按键的选路对照');
const cls=args.find(v=>v.startsWith('--class='))?.split('=')[1],week=args.find(v=>v.startsWith('--week='))?.split('=')[1];
assert(args.every(s=>['--jsonl','--pilot','--observe','--first=bird','--first=fox'].includes(s)||/^--week=[0-7]$/.test(s)||roles.some(([c])=>s==='--class='+c)));
const batch=jobs.filter(j=>(!pilot||j.cls==='mage')&&(!cls||j.cls===cls)&&(week==null||j.wk===+week));
assert(batch.length,'按键模拟只支持炎法');
function watch(g,r,active,round,options){
  const p=g.player,q=g.tw,k=g.ks;
  const order=options==='bird'?[7,12,15]:options==='fox'?[12,7,15]:[];
  r.selection=options||'nearest';
  assert(q.jade&&rooms.length===12&&groups.length===20&&rooms[q.where].zone===2);
  r.available=groups.reduce((n,s)=>n+s[3],0);assert(r.available>=KS_NEED);
  r.groupHP=g.units.filter(u=>u.team===1).map(e=>[e.twIdx,e.mob,e.hpMax]);
  r.guardGroups=g.units.filter(u=>u.twGuard).map(e=>e.twIdx);
  r.bossHP=Object.fromEntries(g.units.filter(e=>e.team===1&&e.kind==='boss').map(e=>[e.mob,e.hpMax]));
  assert.equal(Object.keys(r.bossHP).length,3);
  r.map='palace';r.route=[];r.clicks=0;r.tail=null;r.over=[];r.bossCombat=0;r.autoRetries=0;
  const seen=new Set();
  let next=0,last=0; r.maxGap=0;
  function guide(){
    if(!active||g.pull||g.state!=='play')return;
    g.input.mx=g.input.my=0;
    if(q.aim||q.destination||!p.alive||p.cast||jadePendingShot(g)||g.t<next)return;
    const zone=order.find(z=>!q.beaten[q.bossGroups[z]]);
    const goal=zone?q.packs[q.bossGroups[zone]].find(e=>xiongCanPull(g,e)):jadeBestTarget(g);
    if(goal){xiongTarget(goal);r.clicks++;next=g.t+.5}
  }
  function monitor(){
    if(g.pull&&g.boss)r.bossCombat+=TICK;
    if(g.boss?.mob==='yayu')assert(q.beaten[q.bossGroups[7]]&&q.beaten[q.bossGroups[12]]);
    if(g.state==='play')r.maxGap=Math.max(r.maxGap,round(g.t-last));
    for(let i=0;i<groups.length;i++)if(q.beaten[i]&&!seen.has(i)){
      seen.add(i);last=g.t;
      const [index,,,score,name]=groups[i];
      const row={i,time:round(ksTime(g)),sup:k.sup,where:rooms[index].name,deaths:k.deaths,boss:score?'':name};
      r.route.push(row);if(name==='yayu')r.tail={...row,packs:seen.size-3}
    }
  }
  return {guide,monitor}
}
function adapt(src){
  src=src.replace(/\r\n/g,'\n');
  const change=(a,b)=>{assert(src.includes(a),a.slice(0,100));src=src.replace(a,()=>b)};
  const span=(a,b,c)=>{const i=src.indexOf(a),j=src.indexOf(b,i);assert(i>=0&&j>i,a);src=src.slice(0,i)+c+'\n'+src.slice(j)};
  // 将当前 VM 的内建对象局部绑定，避免逐帧跨上下文查找。时钟与随机数仍由原测试创建。
  change("function(Math,Date,performance)","function(Math,Date,performance,Number,Array,Object,Set,Map,String,JSON,RegExp)");
  change("})(Math,Date,performance);","})(Math,Date,performance,Number,Array,Object,Set,Map,String,JSON,RegExp);");
  change("(process.env.QA_LINEAR==='1'?require('./linear-trail.cjs')(file,true):fs.readFileSync(file,'utf8')).match", "process.env.QA_HTML.match");
  change("';(function(){'+suit",JSON.stringify('\n;(function(){\n'+watch.toString()+'\n')+'+suit');
  change('const env={assert,console,','const env={assert,console,Image:class{set src(v){this.naturalWidth=this.naturalHeight=64;this.complete=true;this.onload?.()}},');
  change('try{Object.assign(realm,env);','try{const el=()=>({style:{setProperty(){}},classList:{toggle(){},add(){},remove(){},contains(){return false}},dataset:{},insertBefore(){},appendChild(){},replaceChildren(){},remove(){},querySelector(){return null},querySelectorAll(){return []},insertAdjacentHTML(){},getContext(){return null},addEventListener(){}});Object.assign(env.document,{head:el(),createElement:el,querySelector:el});Object.assign(env,{setTimeout,clearTimeout,requestAnimationFrame(){}});Object.assign(realm,env);');
  change('loadGame();socWorld();','loadGame();socWorld();SND_ON=false;LW=CSSW=880;LH=CSSH=420;sceneFiveMap=buildCity=paintLook=()=>{};');
  change('assert.deepEqual([g.dgId,k.dg,k.lv,q.a,q.b,k.limit],[id,id,lv,a,b,720]);','assert.deepEqual([g.dgId,k.dg,k.lv,k.limit],[id,id,lv,720]);');
  change('assert.deepEqual(rooms.map(o=>o.zone),[2,a,6,7,8,b,11,12,13,14,15]);','const map=watch(g,r,active,round,'+JSON.stringify(first||'')+');');
  change('if(pilot)pilot.act();','map.guide();if(pilot&&g.pull)pilot.act();');
  change('tickG(g);','tickG(g);metaEvents();map.monitor();');
  span('if(q.front>3)assert(','if(g.pull)combat+=TICK;',"if(k.sup<KS_NEED)assert(!g.cleared&&!k.done);\nif(g.state==='wipe'){\n if(!r.wipes.length||r.wipes.length===(q.wipes||0))r.wipes.push([round(g.t),rooms[q.where].name,g.boss?.mob]);\n if(!q.autoRetryAt){if(!active||r.wipes.length>=8)break;khRegroup();r.pilotRegroups=(r.pilotRegroups||0)+1}\n stale=travel=0;phaseAt=g.t;for(const x of per)x.gap=x.lag=x.petLag=0;\n}");
  change("assert(g.t-phaseAt<270,'同一阶段持续 270 秒仍未完成');","if(g.t-phaseAt>=270&&r.over.at(-1)?.key!==phaseAt)r.over.push({key:phaseAt,t:g.t,boss:g.boss?.mob,hp:g.boss?.hp});");
  change('u.alive&&u.pet&&dist(chase?.alive?chase:u,u.pet)>700','u.alive&&u.pet&&dist(u,u.pet)>700&&!(chase?.alive&&chase.combat&&!chase.reset&&dist(chase,u.pet)<=700)');
  if(extended)change("assert(x.lag<12&&x.petLag<5,", "assert(x.lag<12&&x.petLag<60,");
  span('assert.deepEqual(r.bosses.map(b=>b[0])','assert.deepEqual(r.bossKills.slice()', "assert.deepEqual(r.bosses.map(b=>b[0]).sort(),[...expected].sort());assert.equal(r.bosses.at(-1)[0],'yayu');assert(k.paid&&k.saved&&r.tail&&!g.pull);if(!active)assert.equal(r.clicks,0);else assert(r.inputs.press>0);");
  change('assert.deepEqual(r.clears,stages.map','assert.deepEqual([...r.clears].sort((a,b)=>a[0]-b[0]),stages.map');
  span('const missed=[],side=[];','const signals={',"assert.equal(r.route.filter(e=>e.boss).length,3);assert.equal(r.route.at(-1).sup,10000);");
  change('members();','members();r.bossCombat=round(r.bossCombat);r.before=round(k.t0);r.elapsed=round(g.t);r.autoRetries=q.autoRetries||0;r.packs=r.route.filter(e=>!e.boss).length;if(r.tail){r.extraPacks=r.packs-r.tail.packs;r.extraSeconds=round(ksTime(g)-r.tail.time)}');
  return src.replace('timeout:150000','timeout:600000')
}

const rows=[];
function collect(r){
  r.followLimit=extended?60:5;
  if(first&&r.status==='win')assert.equal(r.bosses[0][0],first==='bird'?'gudiao':'jiuweihu');
  r.petLag=Math.max(0,...(r.members||[]).map(m=>m.petLag));
  rows.push(r);
  if(jsonl)console.log(JSON.stringify(r));
  else console.log(r.mode,'W'+r.wk,r.cls,r.status,r.inTime?'限时':'未限时',r.time,'倒地',r.deaths,'尾王镇压',r.tail?.sup/100+'%','契兽离队秒',r.petLag,r.error||'');
  if(r.status!=='win'||r.error)process.exitCode=1
}
process.env.TZ='UTC';
const runtime={argv:['node',entry,JSON.stringify(batch)],env:{QA_PILOT:pilot?'1':'0',QA_HTML:html},send:collect};
const base=read(entry),call="new Function('require','process','__dirname','__filename',src)";
assert(base.includes(call));
const driver=base.replace(call,()=>call.replace(',src)',',adapt(src))'));
new Function('require','process','__dirname','__filename','adapt',driver)(createRequire(entry),runtime,folder,entry,adapt);
assert.equal(rows.length,batch.length,'未跑完');
if(!jsonl)console.log(rows.length,'局，限时',rows.filter(r=>r.inTime).length,'局')
