'use strict';
// node tests/live-atlas-weekly.cjs index.html --jobs=3 [--map=ruins] [--class=mage] [--week=0]
// 另测流波固定路线与按键，加 --map=liubo --pilot [--first=kui|daxie]。固定脚本不代表真人成绩。
// 正式地图难度样本。只有配装沿用团队本夹具，地图、战斗、首领奖励和结算都来自入口。
// 每个工作线程只编译一次。每局重建 05 闭包、角色和内存存档。
process.env.TZ='UTC';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),check=require('node:assert/strict');
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads');
const {createHash}=require('node:crypto');
const teams=[['mage',0],['hunter',0],['warrior',1],['rogue',1],['paladin',1]];
const ids=['ruins','xiong','xuangong','liubo','tiangui'];
const args=process.argv.slice(2),file=workerData?.file||path.resolve(args[0]?.startsWith('--')?'index.html':args.shift()||'index.html');
const option=k=>args.find(a=>a.startsWith('--'+k+'='))?.split('=')[1];
const digest=()=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
async function launch(){
  check.ok(args.every(a=>/^--jobs=[1-8]$|^--week=[0-7]$|^--class=\w+$|^--map=\w+$|^--pilot$|^--first=(kui|daxie)$/.test(a)),'可用 --jobs=1..8 --week=0..7 --class=职业 --map=地图，流波可加 --pilot --first=kui|daxie');
  const pilot=args.includes('--pilot');
  check.ok(!pilot||option('map')==='liubo','固定按键仅支持 --map=liubo');
  check.ok(pilot||!option('first'),'指定首领顺序需要 --pilot');
  const tasks=[],rows=[],sha=digest(),tick=Date.now();
  for(const id of ids)for(let wk=0;wk<8;wk++)for(const [cls,ti] of teams){
    if(option('map')&&id!==option('map')||option('class')&&cls!==option('class')||option('week')!=null&&wk!==+option('week'))continue;
    tasks.push({wk,cls,ti,id,seed:45119+1911*wk,...(pilot?{first:option('first')||'kui'}:{})});
  }
  check.ok(tasks.length,'未找到测试组合');
  const count=Math.min(tasks.length,Number(option('jobs')||1));
  let cursor=0;
  console.error('05 SHA-256',sha,'· T3 一阶核心，20 层'+(pilot?'固定按键 '+tasks[0].first+' 起':'全自动')+'，熟练 11，12 分钟含死亡罚时 ·',tasks.length,'场');
  function worker(){
    return new Promise((resolve,reject)=>{
      const child=new Worker(__filename,{workerData:{file,sha,pilot}});
      const next=()=>child.postMessage(tasks[cursor++]||null);
      child.on('error',reject);
      child.on('exit',code=>code===0?resolve():reject(Error('线程结束码 '+code)));
      child.on('message',r=>{
        rows.push(r);console.log(JSON.stringify(r));
        if(!r.win||r.error)process.exitCode=1;
        next();
      });
      next();
    })
  }
  await Promise.all(Array.from({length:count},worker));
  check.equal(rows.length,tasks.length);
  check.equal(new Set(rows.map(r=>r.id+r.cls+r.wk)).size,tasks.length,'重复局');
  check.equal(digest(),sha,'测试期间入口发生改变');
  for(const id of new Set(rows.map(r=>r.id))){
    const batch=rows.filter(r=>r.id===id),won=batch.filter(r=>r.win&&!r.error),ends=won.map(r=>r.tail);
    if(option('week')==null)for(const cls of new Set(batch.map(r=>r.cls))){
      check.equal(new Set(batch.filter(r=>r.cls===cls).map(r=>r.aff?.join('+'))).size,8,'周词缀未完整覆盖 '+id+' '+cls);
    }
    console.error(id,'总局',batch.length,'通关',won.length,'限时',won.filter(r=>r.timed).length,
      '均时',won.length?(won.reduce((s,r)=>s+r.time,0)/won.length).toFixed(1):'—','尾王镇压',won.length?[Math.min(...ends),Math.max(...ends)].join('–')+'%':'—',
      '团灭',won.reduce((s,r)=>s+r.wipes,0),'死亡',won.reduce((s,r)=>s+r.deaths,0));
  }
  console.error('总用时',((Date.now()-tick)/1000).toFixed(1),'秒');
}
function task(){
  check.equal(file,workerData.file);check.equal(digest(),workerData.sha);
  const js=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
  check.ok(js?.includes('function khAtlas('),'请先构建正式五图');
  const gear=fs.readFileSync(path.join(__dirname,'heroic-gear-sim.cjs'),'utf8');
  const suit=gear.slice(gear.indexOf('  function outfit('),gear.indexOf('  function fight('));
  check.ok(suit.includes('function outfit('));
  const driver=workerData.pilot?[require('./ks-pilot.cjs'),require('./liubo-pilot.cjs')].join('\n'):'';
  const script=js.replace('/* party05-end */',()=>';(()=>{'+suit+'\n'+driver+'\n('+play.toString()+')(report)})();');
  const vars='Math,Date,performance,Number,Array,Object,Set,Map,String,JSON,RegExp,WeakMap,WeakSet,Uint8Array,Int32Array,Float64Array';
  const program=new vm.Script('(function('+vars+'){'+script+'\n})('+vars+')',{filename:path.basename(file)});
  const realm=vm.createContext({});
  parentPort.on('message',r=>{
    if(!r)return parentPort.close();
    const now=Date.UTC(2027,0,6,5)+r.wk*6048e5,math=Object.create(Math),disk=new Map();
    let seed=r.seed;
    math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const el=()=>({style:{setProperty(){}},classList:{toggle(){},add(){},remove(){},contains:()=>false},dataset:{},
      insertBefore(){},appendChild(){},replaceChildren(){},remove(){},querySelector(q){return q.startsWith('[data-k=')?el():null},querySelectorAll(){return []},
      insertAdjacentHTML(){},getContext(){return null},addEventListener(){}});
    Object.assign(realm,{report:r,assert:check,console,Math:math,performance:{now:()=>0},setTimeout,clearTimeout,
      Date:class extends Date{constructor(...a){super(...(a.length?a:[now]))}static now(){return now}},
      Image:class{decode(){return Promise.resolve()}set src(v){this.naturalWidth=this.naturalHeight=64;this.complete=true;this.onload?.()}},
      document:{hidden:true,head:el(),createElement:el,querySelector:el,querySelectorAll:()=>[]},
      window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},
      localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}});
    r.build=workerData.sha.slice(0,12);
    try{program.runInContext(realm,{timeout:240000})}
    catch(e){r.error=e.stack.split('\n').slice(0,10).map(s=>s.slice(0,180)).join('\n')}
    parentPort.postMessage(r);
  });
}
function play(r){
  const {id,cls,ti,seed}=r,round=x=>Math.round(x*10)/10;
  loadGame();socWorld();SND_ON=false;LW=CSSW=880;LH=CSSH=420;
  sceneFiveMap=buildCity=paintLook=()=>{};
  CH=outfit('T3',cls,ti);
  // 现版角色选男女性别后不再享有旧种族属性。
  CH.sex='female';
  const path={core:1,common:0};
  khPartyEquip(CH,ti,{eq:{...CH.eq},path:{...path}},40);
  lvLearn(CH);khMainBarRefresh(CH);CH.pot=3;
  SAVE.chars=[CH];SAVE.cur=0;CH.crewMem={};CH.khCrewGear={};
  CH.keystone={dg:id,lv:20,wk:weekKey(Date.now())};
  const g=G=newDungeon(charStats(CH),id,seed,{auto:!r.first,ks:{lv:20}}),k=g.ks,q=g.tw;
  g.bar=CH.bar;hudLayout();afterStage();hudMeta();
  if(r.first)khSetMode(0);
  assert(khAtlas(g)&&q?.bossGroups&&!k.go);
  assert(r.first?khMode(g)===0&&khPlayerControl(g):g.auto&&!g.manual);
  assert.deepEqual([g.dgId,k.dg,k.lv,k.limit,k.sup],[id,id,20,720,0]);
  assert.deepEqual(k.aff,ksAffixes(20));r.aff=k.aff.slice();
  const team=g.party;
  for(const u of team)if(u.kind==='bot'){
    const profile=khBotProfile(CH,u.soc,u.name,u.cls,u.race,LV_CAP);
    const kit={eq:outfit('T3',u.cls,u.tree|0).eq,path:{...path},lv:LV_CAP,log:[],seen:[]};
    if(profile.key)CH.khCrewGear[profile.key]=kit;else profile.p.kit=kit;
    khGuildBind(u,true);
    const m=crewMem(u.name).ksm={};
    for(const aff of k.aff)m[id+'_'+aff]=11;
    u.ksName=null;assert.equal(ksExperience(g,u),11);
  }
  assert.equal(team.length,5);assert.equal(g.player.flags.khBranch,ti+1);
  assert.equal(team.filter(u=>roleOf(u)==='heal').length,1);
  assert.equal(team.filter(u=>roleOf(u)==='tank').length,1);
  for(const u of team){
    const eq=u===g.player?CH.eq:u.gear.eq;
    assert.equal(u.lv,40);assert.equal(u.flags.khSuC[3],6);
    assert.equal(u.flags.khOrT,1);assert.ok(!u.flags.khOrComT);
    assert.equal(SLOTS.filter(s=>ITEM[eq[s]]?.khOrange).length,1);
    assert.equal(eq.weapon,'set3_'+u.cls+'_weapon');
    assert(SLOTS.every(s=>ITEM[eq[s]]&&!khSealed(ITEM[eq[s]])));
  }
  const bosses=[1,3,4].map(i=>DUNGEON[id].stages[i].boss);
  const prev=team.map(u=>({dmg:u.dmg,lag:0,pet:0}));
  Object.assign(r,{clears:[],wipes:0,lag:0,pet:0,travel:0,stale:0});
  const pilot=r.first?liuboPilot(g,r):null;
  let sup=0,done=0,travel=0,stale=0,deaths=0;
  try{
    for(let tick=0;tick<k.limit*3/TICK&&g.state!=='done';tick++){
      pilot?.act();
      tickG(g);twContext(g);
      for(const e of g.ev){
        pilot?.event(e);
        if(e.k==='clear'){
          assert(bosses.includes(e.boss)&&!r.clears.includes(e.boss));
          r.clears.push(e.boss);
          if(e.boss===bosses[2]){
            assert.equal(r.clears.length,3);r.tail=k.sup/100;
          }
        }
        if(e.k==='ksSup')sup+=e.v;
        if(e.k==='ksDeath')deaths++;
        if(e.k==='ksDone'){
          assert.equal(r.clears.length,3);assert(!g.pull&&k.sup===KS_NEED);
          assert.equal(k.res.time,g.t-k.t0+5*k.deaths);done++;
        }
      }
      metaEvents();g.ev.length=0;
      assert.equal(k.sup,sup);
      if(g.state==='wipe'){
        if(++r.wipes>=8)break;
        const old=[k.sup,k.deaths,k.t0,g.t];
        khRegroup();
        assert.deepEqual([k.sup,k.deaths,k.t0,g.t],old);
        assert(g.state==='play'&&!g.pull&&team.every(u=>u.alive));
        travel=stale=0;
      }
      if(tick%6===0&&g.state==='play'){
        const dt=6*TICK;
        stale=g.pull&&team.every((u,j)=>u.dmg<=prev[j].dmg)?stale+dt:0;
        travel=g.pull?0:travel+dt;
        r.stale=Math.max(r.stale,round(stale));r.travel=Math.max(r.travel,round(travel));
        assert(stale<35,'交战停滞 35 秒');assert(travel<65,'脱战寻路停滞 65 秒');
        for(const [j,u] of team.entries()){
          assert(Number.isFinite(u.hp+u.x+u.y));
          const m=prev[j],chase=u.pet&&g.byId[u.pet.tid];
          m.dmg=u.dmg;
          m.lag=u.alive&&team.some(v=>v!==u&&v.alive)&&team.every(v=>v===u||!v.alive||dist(v,u)>750)?m.lag+dt:0;
          m.pet=u.alive&&u.pet&&dist(u,u.pet)>700&&!(chase?.alive&&chase.combat&&!chase.reset&&dist(chase,u.pet)<=700)?m.pet+dt:0;
          r.lag=Math.max(r.lag,round(m.lag));r.pet=Math.max(r.pet,round(m.pet));
          assert(m.lag<12&&m.pet<5,'持续掉队 '+u.cls);
        }
      }
    }
    assert.equal(g.result,'win','未完成');
    assert.equal(done,1);assert.equal(deaths,k.deaths);assert.equal(sup,KS_NEED);
    assert.deepEqual(r.clears.slice().sort(),bosses.slice().sort());
    assert.deepEqual(Object.keys(k.khOr),r.clears);assert(k.paid&&k.saved);
    assert(k.out.item&&ITEM[k.out.item].ks===id);
    assert.equal(k.res.inTime,k.res.time<=720);
    assert(r.tail>=80&&r.tail<=100,'尾王时镇压不足 80%');
    pilot?.check();
    r.timed=k.res.inTime;r.win=true;
  }finally{
    Object.assign(r,{time:round(ksTime(g)),deaths:k.deaths,sup:k.sup/100,at:g.stage.n,boss:g.boss?.mob});
  }
}
if(isMainThread)launch().catch(e=>{console.error(e);process.exitCode=1});
else task();
