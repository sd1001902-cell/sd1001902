'use strict';
// 对已生成的 index.html 整场跑真实 tickG，默认全自动，不替换战斗、词缀或掉落算法。
// node tests/ks-trail-runs.cjs [smoke|weeks|levels|new|entry|top|top-weeks|balance|all|routes|xiangliu|pulls]。默认 all，标准输出为逐局 JSONL。
// QA_PARTS=5 node tests/ks-trail-runs.cjs all    40 场八层轮换 + 每图各一场 2 层、15 层和低熟练 8 层
// TRACE=1 node tests/ks-trail-runs.cjs '[{"id":"ruins","wk":2,"a":3,"b":9,"lv":8}]'
// 也可设 QA_CLASS、QA_TI、QA_SEED、QA_GEAR、QA_XP、QA_HTML。每局独立 VM，仅读写内存存档。
// QA_PILOT=1 QA_GEAR=T3 QA_PARTS=5 node tests/ks-trail-runs.cjs top-weeks   炎法手动按键模拟，非真人测量。
const pilot=process.env.QA_PILOT==='1';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),{createHash}=require('node:crypto');
const file=process.env.QA_HTML||path.join(root,'index.html');
const js=(process.env.QA_LINEAR==='1'?require('./linear-trail.cjs')(file,true):fs.readFileSync(file,'utf8')).match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(js?.includes('function twTick('),'请先生成带新秘境的 index.html');
const build=createHash('sha256').update(js).digest('hex').slice(0,12);
const gearSim=fs.readFileSync(path.join(root,'tests/heroic-gear-sim.cjs'),'utf8');
const suit=gearSim.slice(gearSim.indexOf('  function outfit('),gearSim.indexOf('  function fight('));
assert(suit.includes('function outfit('),'缺少英雄团配装测试夹具');
const ids=['ruins','xiong','xuangong','liubo','tiangui'],name=process.argv[2]||'all';
const weeks=Array.from({length:8},(_,wk)=>({wk,lv:8}));
const sets={weeks,smoke:[weeks[0]],levels:[{lv:2,wk:2},{lv:15,wk:5}],new:[{lv:8,wk:6,xp:0}],top:[{lv:20,wk:3}]};
sets.entry=[{gear:"T0",wk:2,lv:2,xp:0},{gear:"T0",wk:3,lv:2,xp:0}];
// 普通套装各阶段。top-weeks 另跑 20 层，方便把同样的路线与种子交给两种输入策略。
sets.balance=weeks.flatMap(({wk})=>[['T0',5],['T1',12],['T2',12],['T2',15],['T3',18]].map(([gear,lv])=>({wk,gear,lv})));
// 固定团员和种子。姓名仅用于选择现有拉怪性格，仍然走正常装备、熟练度和开怪流程。
sets.pulls=[[4,'T2',12,12],[1,'T1',12,0],[3,'T2',12,12],[3,'T2',12,0],[5,'T3',20,12]]
  .map(([wk,gear,lv,xp])=>({wk,gear,lv,xp,cls:'mage',ti:0,tank:'铁山'}));
sets.all=weeks.concat(sets.levels,sets.new);
sets['top-weeks']=weeks.map(({wk})=>({wk,lv:20}));
sets.routes=weeks.flatMap(w=>[3,4,5].flatMap(a=>[9,10].map(b=>({...w,a,b}))));
sets.xiangliu=sets.routes.filter(t=>t.wk===1||t.wk===5);
const list=name==="ape"?sets.routes.map(t=>({...t,id:"ruins"})):Object.hasOwn(sets,name)?sets[name].flatMap(opt=>ids.map(id=>({...opt,id}))):JSON.parse(name);
const tests=list.map(t=>{
  const wk=t.wk??0;
  // 按周变换支路，同时覆盖六种组合，两种高级词缀都能走到星陨矿洞。
  return {cls:process.env.QA_CLASS||(pilot?'mage':'hunter'),ti:+(process.env.QA_TI??(pilot?0:2)),gear:process.env.QA_GEAR||'T2',xp:+(process.env.QA_XP??12),
    seed:+(process.env.QA_SEED??45119)+1911*wk,lv:8,wk,a:[5,3,4][wk%3],b:wk%2?9:10,...t,build,mode:pilot?'pilot-fire':'auto'};
});
if(pilot)for(const t of tests){
  assert(t.cls==='mage'&&[0,2].includes(t.ti),'主动模拟仅支持炎法 mage 0 与雷法 mage 2');
  if(t.ti===2)t.mode='pilot-thunder';
}
const workers=Math.min(tests.length,+process.env.QA_PARTS||1);
assert(Number.isInteger(workers)&&workers>0&&workers<=12,'QA_PARTS 取 1 至 12');
const rows=[];
function output(r){
  rows.push(r);
  if(r.error||r.status!=='win'||r.build!==build)process.exitCode=1;
  console.log(JSON.stringify(r));
}
if(workers>1&&process.env.QA_PART===undefined){
  const {fork}=require('node:child_process');
  for(let i=0;i<workers;i++){
    const child=fork(__filename,[name],{env:{...process.env,QA_PART:i}});
    child.on('message',output);
    child.on('exit',status=>{if(status!==0)process.exitCode=1});
  }
}else{
  const driver=pilot?require('./ks-pilot.cjs').toString():'';
  const program=new vm.Script(js.replace('/* party05-end */',()=>';(function(){'+suit+driver+';('+simulate.toString()+')()})();'),{filename:file});
  for(const [i,t] of tests.entries()){
    if(i%workers!==+(process.env.QA_PART||0))continue;
    const disk=new Map(),r={...t};
    // 用完整连续的八个星期，各轮机制直接从正式代码按日期选取。每周周三避开换周边界。
    const now=Date.UTC(2027,0,6,5)+t.wk*6048e5;
    const math=Object.create(Math);let seed=t.seed;
    math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const env={assert,console,Math:math,report:r,trace:!!process.env.TRACE,performance:{now:()=>0},
      Date:class extends Date{constructor(...a){super(...(a.length?a:[now]))}static now(){return now}},
      window:{addEventListener(){}},setInterval(){},document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}}},
      localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}};
    try{program.runInNewContext(env,{timeout:150000})}
    catch(err){r.error=err.stack.split('\n').map(s=>s.slice(0,200)).slice(0,10).join('\n');r.status='fail'}
    if(process.send)process.send(r);else output(r);
  }
}
if(!process.send)process.once('beforeExit',()=>{
  assert.equal(rows.length,tests.length,'缺少测试结果');
  if(process.exitCode)return;
  if(['routes','xiangliu'].includes(name)){
    assert.equal(new Set(rows.map(r=>[r.id,r.a,r.b,...r.aff].join('/'))).size,tests.length,'支路或周词缀重复');
    if(name==='xiangliu')assert(rows.every(r=>r.aff.includes('xiangliu')&&r.events.ksPool),'相柳毒池回归未触发');
  }
  if(['weeks','all','routes','top-weeks'].includes(name))for(const id of ids){
    const lv=name==='top-weeks'?20:8;
    const done=rows.filter(r=>r.id===id&&r.lv===lv&&r.xp===+(process.env.QA_XP??12)&&r.aff);
    assert.equal(new Set(done.map(r=>r.aff.join('+'))).size,8,'未覆盖全部周词缀 '+id);
    assert.equal(new Set(done.map(r=>r.a+','+r.b)).size,6,'未覆盖 6 条路线 '+id);
    const mechanics={ruins:['soaked','padOk','beam','twBreach'],xiong:['losDone','twinDown','swap','chainEnd','half'],xuangong:['m4snatch','m4mirror','m4elixir'],liubo:['m5ring','m5shell','m5tide'],tiangui:['m6still','m6seal','m6scorch']};
    for(const e of ['ksPool','ksRage','ksKun','ksCast','ksFire','ksFeast',...mechanics[id]]){
      assert(done.some(r=>r.events[e]),id+' 未触发 '+e);
    }
  }
});

function simulate(){
  const r=report,{cls,ti,id,gear,xp,seed,lv,a,b}=r;
  const round=x=>Math.round(x*10)/10,pos=u=>plane(u).map(Math.round);
  loadGame();socWorld();
  assert(KS_DG.includes(id)&&KS_ON);
  assert(xp>=0&&xp<=KH_MASTERY_CAP&&lv>=KS_MIN&&lv<=KS_TOP);
  CH=outfit(gear,cls,ti);lvLearn(CH);khMainBarRefresh(CH);CH.pot=3;
  SAVE.chars=[CH];SAVE.cur=0;CH.crewMem={};CH.khCrewGear={};
  CH.keystone={dg:id,lv,wk:weekKey(Date.now())};
  // 不传 aff，必须由正式进本函数读当前周数据。
  const active=r.mode==='pilot-fire'||r.mode==='pilot-thunder';
  const g=G=newDungeon(charStats(CH),id,seed,{auto:!active,ks:{lv,trail:[a,b]}}),k=g.ks,q=g.tw;
  g.bar=CH.bar;
  if(r.tank){
    assert.equal(g.tank.kind,'bot');
    g.tank.name=r.tank;
    r.style=ksTankStyle(g.tank);
  }
  if(active)g.khBasic=false;
  assert(q&&g.auto===!active&&!g.manual&&k.own&&!k.go&&!k.sup);
  assert.deepEqual([g.dgId,k.dg,k.lv,q.a,q.b,k.limit],[id,id,lv,a,b,720]);
  r.aff=k.aff.slice();
  assert.deepEqual(k.aff,ksAffixes(lv));
  assert.equal(k.aff.length,lv<5?1:2);
  assert(k.aff.every(f=>k.has[f]));
  for(const u of g.party)if(u.kind==='bot'){
    const profile=khBotProfile(CH,u.soc,u.name,u.cls,u.race,LV_CAP);
    const kit={eq:outfit(gear,u.cls,u.tree|0).eq,lv:LV_CAP,log:[],seen:[]};
    if(profile.key)CH.khCrewGear[profile.key]=kit;else profile.p.kit=kit;
    khGuildBind(u,true);
    const m=crewMem(u.name).ksm={};
    for(const aff of k.aff)m[id+'_'+aff]=xp;
    u.ksName=null;
    assert.equal(ksExperience(g,u),xp);
  }
  const team=g.party;
  assert.equal(team.length,5);
  for(const u of team){
    assert.equal(u.lv,40);
    if(gear==='T0')assert([1,2,3].every(t=>!(u.flags.khSuC?.[t]>=2))&&!khOrHas(u),'入门样本不能带套装加成或橙装');
    else assert.equal(u.flags.khSuC[+gear[1]],6,'全队六件套未生效');
  }
  assert.equal(team.filter(u=>roleOf(u)==='heal').length,1);assert.equal(team.filter(u=>roleOf(u)==='tank').length,1);
  assert.deepEqual(rooms.map(o=>o.zone),[2,a,6,7,8,b,11,12,13,14,15]);
  r.bosses=[];r.wipes=[];r.down=[];r.events={};r.warnings=[];r.visits=[];r.clears=[];
  r.members=team.map(u=>({name:u.name,cls:u.cls,role:roleOf(u),core:u.flags.khOrange||null,common:u.flags.khOrCom||null,casts:0,gap:0,lag:0,petLag:0}));
  const stages=[1,3,4],expected=stages.map(i=>DUNGEON[id].stages[i].boss);
  const pressure=[3500,id==='ruins'?7400:7500,KS_NEED];
  r.bossKills=[];
  const warn=s=>{if(!r.warnings.includes(s))r.warnings.push(s)};
  const snapshot=()=>({state:g.state,where:q.where,next:q.next,sup:k.sup,pull:g.pull,t:round(g.t),dead:k.deaths,
    team:team.map(u=>[u.name,...pos(u),u.target,Math.round(u.hp),u.pet&&pos(u.pet)]),
    foes:g.units.filter(u=>u.team===1&&u.alive).map(u=>[u.mob,...pos(u),u.twIdx,Math.round(u.hp),!!u.combat])});
  const per=team.map(u=>({dmg:u.dmg,gap:0,lag:0,petLag:0}));
  let travel=0,combat=0,stale=0,prior=0,phaseAt=0,idx=0;
  r.pulls=[];
  const pilot=active?ksPilot(g,r):null;
  let last=null;
  r.kicks=0;r.highPassed=0;
  const cap=k.limit*3;
  const members=()=>team.forEach((u,j)=>Object.assign(r.members[j],{dmg:Math.round(u.dmg),heal:Math.round(u.heal),taken:Math.round(u.taken)}));
  try{
    for(let tick=0;tick<cap/TICK&&g.state!=='done';tick++){
      if(pilot)pilot.act();
      tickG(g);
      const ch=q.chain;
      if(g.boss?.mob==='tg_dashe'&&g.m6?.trail&&!g.m6.trail.go){
        const mark=g.byId[g.m6.trail.id],goal=mark?.ai.m6flee;
        if(goal&&mark.alive&&twIn(rooms[3].gate,...plane(mark)))
          assert(twIn(rooms[3].gate,...plane(goal)),'循迹不能引回入口桥');
      }
      if(ch!==last){
        if(last?.count)r.pulls.at(-1).seconds=round(g.t-last.at);
        if(ch)r.pulls.push({first:ch.ids[0],plan:ch.ids.length,eta:round(ch.eta)});
        last=ch;
      }
      if(ch?.count){
        const info=r.pulls.at(-1);
        info.count=ch.count;
        if(!info.end&&ch.phase!=='gather'){info.end=ch.phase;info.gather=round(g.t-ch.at)}
        assert(ch.count<=3);
        assert(ch.ids.every(i=>!twRequired(i)&&!groups[i].extra&&!q.skipped[i]),'连拉越过必停点');
        if(ch.phase==='gather'){
          assert(g.tank!==g.player&&g.tank.kind==='bot');
          assert(g.t-ch.at<=ch.eta+5+TICK,'聚怪超时');
          if(id==='tiangui')for(const e of g.units)if(e.team===1&&e.alive&&e.def.m6)
            assert(g.m6?.us.includes(e)&&e.m6t?.length,'连拉不得丢失伏听或翻鳞');
        }
      }
      for(const e of g.ev){
        if(pilot)pilot.event(e);
        if(e.k==='intr')r.kicks++;
        if(e.k==='ksHighResult'&&e.ok)r.highPassed++;
        if(e.k==='sk'){
          const j=team.findIndex(u=>u.id===e.u);
          if(j>=0)r.members[j].casts++;
        }
        if(e.k==='kill'&&!e.sum&&e.boss){
          r.bossKills.push(e.mob);
          if(expected.includes(e.mob))r.bosses.push([e.mob,round(ksTime(g)),k.sup]);
        }
        if(e.k==='clear'&&e.boss)r.clears.push([e.i,e.boss,e.last]);
        // 九凤复生会重新进入本体战。每轮单独检查停滞，整场计时和复盘仍含全部阶段。
        if(e.k==='m6reborn'&&g.boss?.mob==='tg_jiufeng')phaseAt=g.t;
        if(e.k==='ksDone')assert.equal(k.res.time,g.t-k.t0+KS_DEATH_S*k.deaths,'计时错误');
        if(e.k==='ksDeath')r.down.push([round(g.t),rooms[q.where].name,g.byId[e.u]?.name]);
        if(/^(ks|m[456]|twBreach|losDone|swap|twinDown|chainEnd|beam|padOk|padBoom|wipe|half|soaked|interrupt)/.test(e.k)){
          r.events[e.k]=(r.events[e.k]||0)+1;
        }
      }
      g.ev.length=0;
      if(g.pull||k.sup>0)assert(k.go,'开怪后未开始计时');
      if(k.sup!==prior){
        assert(k.sup>=prior&&k.sup<=KS_NEED);
        assert.equal(k.sup,Math.min(KS_NEED,groups.reduce((s,v,i)=>s+(q.beaten[i]?v[3]:0),0)),'镇压重复或漏算');
        prior=k.sup;
      }
      if(q.front>3)assert(r.clears.length>=1,'未过一王先开路');
      if(q.front>7)assert(r.clears.length>=2,'未过二王先开路');
      if(k.sup<KS_NEED)assert(q.front<10&&!g.cleared&&!k.done,'未满镇压进入尾王');
      if(g.state==='wipe'){
        const saved=[q.where,q.next,k.sup,k.deaths,k.t0,g.t,...q.beaten];
        r.wipes.push([round(g.t),rooms[q.where].name,g.boss?.mob]);
        if(r.wipes.length>=8)break;
        retryStage(g);
        assert.deepEqual([q.where,q.next,k.sup,k.deaths,k.t0,g.t,...q.beaten],saved,'重整进度或计时错误');
        assert(g.state==='play'&&!g.pull&&team.every(u=>u.alive),'重整未恢复全队');
        stale=travel=0;phaseAt=g.t;
        for(const x of per)x.gap=x.lag=x.petLag=0;
      }
      if(g.pull)combat+=TICK;
      if(q.where!==r.visits.at(-1))r.visits.push(q.where);
      if(tick%6===0&&g.state==='play'){
        const dt=TICK*6;
        if(g.boss?.mob==='badger'&&g.boss.fix){
          const target=g.byId[g.boss.fix.id];
          if(target?.alive&&twRoom(target)<3)warn('追猎目标离开巢穴');
        }
        if(trace&&tick%30===0)console.error(JSON.stringify(snapshot()));
        if(q.next!==idx){idx=q.next;phaseAt=g.t}
        travel=!g.pull?travel+dt:0;
        stale=g.pull&&team.every((u,j)=>u.dmg<=per[j].dmg)?stale+dt:0;
        assert(stale<35,'交战 35 秒全队未打出伤害');
        assert(travel<65,'脱战寻路停滞达 65 秒');
        assert(g.t-phaseAt<270,'同一阶段持续 270 秒仍未完成');
        for(const u of g.units)if(u.alive){
          assert(Number.isFinite(u.hp+u.x+u.y),'坐标或生命非数值');
          assert(twFind(g,...plane(u))>=0,'越界 '+(u.name||u.mob));
        }
        for(const [j,u] of team.entries()){
          const x=per[j],m=r.members[j];
          if(!g.pull&&!u.alive)assert(u.deadT<3+TICK,'脱战超过 3 秒仍未复活 '+u.name);
          x.gap=u.alive&&g.pull&&x.dmg===u.dmg?x.gap+dt:0;x.dmg=u.dmg;
          // 远程输出可能分居首领两侧。仅统计与整队脱节的时间。
          x.lag=u.alive&&team.some(v=>v!==u&&v.alive)&&team.every(v=>v===u||!v.alive||dist(v,u)>750)?x.lag+dt:0;
          // 契兽有目标时会独自追敌，脱战才回主人身边。
          const chase=u.pet&&g.byId[u.pet.tid];
          x.petLag=u.alive&&u.pet&&dist(chase?.alive?chase:u,u.pet)>700?x.petLag+dt:0;
          m.gap=Math.max(m.gap,round(x.gap));m.lag=Math.max(m.lag,round(x.lag));m.petLag=Math.max(m.petLag,round(x.petLag));
          if(m.role==='dps'&&x.gap>14)warn(m.name+' 输出间断 '+q.next);
          assert(x.lag<12&&x.petLag<5,'队员或宠物持续掉队 '+m.name);
        }
      }
    }
    r.status=g.result==='win'?'win':r.wipes.length>=8?'wipe-limit':'timeout';
    if(r.status!=='win'){r.debug=snapshot();return}
    const out=k.res;
    assert(out&&k.done&&k.go&&out.sup===KS_NEED&&out.deaths===k.deaths);
    assert.equal(out.inTime,out.time<=k.limit);
    assert.equal(out.up,ksUp(out.time,k.limit));
    assert.equal(k.deaths,r.down.length);
    assert.deepEqual(r.bosses.map(b=>b[0]),expected,'三场首领击杀缺失或重复');
    assert.deepEqual(r.bosses.map(b=>b[2]),pressure,'默认路线击杀首领时镇压错误');
    assert.deepEqual(r.bossKills.slice().sort(),stages.flatMap(i=>DUNGEON[id].stages[i].mobs.map(([m])=>m)).sort(),'首领本体应各击杀一次');
    assert.deepEqual(r.clears,stages.map((i,j)=>[i,expected[j],+(i===4)]),'首领奖励事件缺失或重复');
    assert.equal(r.events.ksFull,1);
    assert.equal(r.events.ksDone,1);
    // 手动脱战时持续中的朱雀可能引到侧翼。只承认真实击杀和实际获得的镇压，保留耗时与减员。
    const missed=[],side=[];
    groups.forEach((s,i)=>{
      if(s.extra&&q.beaten[i])side.push(i);
      if(!s.extra&&!q.beaten[i])missed.push(i);
    });
    if(active&&side.length){
      const points=ids=>ids.reduce((n,i)=>n+groups[i][3],0);
      assert(missed.every(i=>!twRequired(i)&&groups[i][3]>0),'不得跳过必经组');
      assert(points(side)>=points(missed)&&k.sup===KS_NEED,'侧翼镇压不足');
      assert(side.every(i=>groups[i][4].split(' ').every((_,j)=>k.dead['trail:'+rooms[groups[i][0]].zone+':'+groups[i].pack+':'+j])),'侧翼有存活怪');
      r.sideRoute={missed,side,points:points(side)};
    }else assert.equal(missed.length,0,'主路有未清怪组');
    assert.equal(new Set(r.visits).size,rooms.length,'漏过分区');
    if(typeof ledRuns!=='undefined'){
      const log=ledRuns.get(g);
      assert(log&&!log.live&&log.history.length>3,'通关时应封存逐场统计');
      r.fights=log.history.map(f=>[f.n,f.name,f.reason,round(f.end-f.at)]);
      assert.equal(r.fights.filter(f=>f[2]==='团灭').length,r.wipes.length);
      for(const u of team){
        const total=log.history.reduce((sum,f)=>sum+f.view.byId[u.id].dmg-f.base[u.id].dmg,0);
        assert(Math.abs(total-u.dmg)<.5,'逐场伤害之和与整趟不一致 '+u.name+' '+total+'/'+u.dmg);
      }
    }
    const summary=ksDebrief(g);
    r.roomTimes=summary.stages.map(s=>[s.name,round(s.s)]);
    assert.deepEqual(summary.stages.map(s=>s.name).sort(),rooms.map(s=>s.name).sort(),'复盘未按 11 区记录');
    const signals={taotie:'ksFeast',xiangliu:'ksPool',xingtian:'ksRage',bifang:'ksFire',kunhua:'ksKun',jiuying:'ksCast'};
    for(const f of k.aff){
      const signal=signals[f];
      if(!r.events[signal])warn(f+' 未观察到 '+signal);
    }
    assert(team.every((u,i)=>r.members[i].casts&&(roleOf(u)!=='dps'||u.dmg>0)),'存在无施法或输出');
    r.inTime=out.inTime;r.up=out.up;
  }catch(err){r.debug=snapshot();throw err}
  finally{
    members();
    // 按游戏复盘口径合计普通可断条、头领与九婴啼。被击杀或重置打断的读条不算漏断。
    r.missedKicks=(k.review?.miss||0)+(k.reviewCasts?.miss||0);
    r.guardCasts=r.events.ksGuardCast||0;r.guardHits=r.events.ksGuardHit||0;
    r.highCasts=r.events.ksHigh||0;r.highResults=r.events.ksHighResult||0;
    r.highFailed=r.highResults-r.highPassed;
    Object.assign(r,{time:round(ksTime(g)),combat:round(combat),deaths:k.deaths,sup:k.sup,review:k.reviewCasts,affDamage:k.affBy});
  }
}
