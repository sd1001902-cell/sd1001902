'use strict';
// 在临时角色上验证决策边界；不改变正式装备、词缀轮换和存档。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const script=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(script?.includes('function ksPullPlan('),'请先运行 node build.cjs');
const source=fs.readFileSync(__dirname+'/heroic-gear-sim.cjs','utf8');
const suit=source.slice(source.indexOf('  function outfit('),source.indexOf('  function fight('));
const disk=new Map(),math=Object.create(Math);
let seed=155;
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={assert,console,Math:math,performance:{now:()=>0},window:{addEventListener(){}},setInterval(){},
  document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}}},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}};
function trial(){
  loadGame();socWorld();
  function party(dg='xiong',gear='T2',aff=['xiangliu','kunhua'],a=3,c='mage',lv=15){
    CH=outfit(gear,c,0);lvLearn(CH);khMainBarRefresh(CH);
    SAVE.chars=[CH];SAVE.cur=0;CH.crewMem={};CH.khCrewGear={};
    const g=G=newDungeon(charStats(CH),dg,45119,{auto:true,ks:{lv,aff,trail:[a,10]}});
    for(const u of g.party)if(u.kind==='bot'){
      const profile=khBotProfile(CH,u.soc,u.name,u.cls,u.race,LV_CAP);
      const kit={eq:outfit(gear,u.cls,u.tree|0).eq,lv:LV_CAP,log:[],seen:[]};
      if(profile.key)CH.khCrewGear[profile.key]=kit;else profile.p.kit=kit;
      khGuildBind(u,true);
    }
    const tank=g.tank,heal=g.party.find(u=>roleOf(u)==='heal');
    const xp=x=>{
      const row=crewMem(tank.name).ksm={};
      for(const f of aff)row[dg+'_'+f]=x;
      tank.ksName=null;
    };
    xp(12);
    const packs=[0,1,2].map(i=>twPullPack(g,i));
    const plan=(eta=[0,3,11])=>ksPullPlan(g,tank,packs,eta).count;
    return {g,tank,heal,packs,plan,xp};
  }
  for(const c of ['warrior','paladin']){
    const styles=new Set();
    for(let i=0;i<40;i++){
      const n='试跑'+i,style=ksTankStyle({n,c,id:i});
      assert.equal(ksTankStyle({name:n,cls:c,id:i+10}),style);
      styles.add(style);
    }
    assert.deepEqual([...styles].sort(),['稳健','均衡','激进'].sort());
  }
  for(const id of KS_DG){
    const {g,tank,plan,xp}=party(id);
    assert.equal(plan(),3,id+' 高熟练、满状态');
    assert.equal(g.tw.loaded.size,2,'预判不刷下一分区');
    xp(4);assert.equal(plan(),2,id+' 初步熟悉');
    xp(0);assert.equal(plan(),1,id+' 初次见面');
    assert.equal(ksPullPlan(g,g.player,[]).count,1,'只接管电脑坦克');
    assert.equal(ksPullPlan({},tank,[]).count,1,'普通本不接管');
  }
  {
    const {g,tank,plan,heal,packs}=party();
    const player=g.player,fire=player.sk[SK_SLOTS];
    assert.equal(fire,'m_ignite');
    assert.equal(plan([0,5.5,14]),3,'首两组就近，爆发就绪可以跨桥拉第三组');
    assert.equal(plan([0,5.51,9]),1,'前两组太远不能计划三拉');
    assert.equal(ksPullPlan(g,tank,packs.slice(0,2),[0,5.51]).count,1,'仅两组也不跨长桥');
    assert.equal(ksPullPlan(g,tank,packs.slice(0,2),[0,5.5]).count,2,'近距离仍可双拉');
    player.cds[fire]=5;
    assert.equal(plan([0,2,4]),3,'聚怪结束后一秒可接爆发');
    assert.equal(plan([0,1,2]),2,'路程太短，不能多拉后等技能');
    player.cds[fire]=40;assert.equal(plan(),2,'火法长冷却');
    assert.equal(plan([0,7,10]),1,'爆发未好，放弃三拉也不跨桥双拉');
    player.cds[fire]=0;
    assert.equal(plan(),3);
    for(const sk of tank.sk)tank.cds[sk]=30;
    assert.equal(plan(),2,'无减伤时不三拉');
    tank.cds={};
    tank.hp*=.4;assert.equal(plan(),1);tank.hp=tank.hpMax;
    heal.res*=.2;assert.equal(plan(),1);heal.res=heal.resMax;
    heal.alive=false;assert.equal(plan(),1);heal.alive=true;
    for(const u of g.party)u.cds[INTR_SK[u.cls]]=30;
    assert.ok(packs[1].some(e=>e.abil.some(s=>s.a.eff==='heal')));
    assert.equal(plan(),1,'缺少打断时不合拉治疗怪');
  }
  {
    const {g,tank,plan,xp}=party();
    const result=(seconds,opts={})=>ksPullFeedback(g,{count:2,seconds,minTank:.8,minParty:.7,deaths:0,wipe:false,...opts});
    result(12);assert.equal(plan(),3);
    result(22);assert.equal(plan(),2);
    result(30);assert.equal(plan(),1);
    result(12,{minTank:.24});assert.equal(plan(),1);
    result(12,{deaths:1});assert.equal(plan(),1);
    result(12,{wipe:true});assert.equal(plan(),1);
    result(12);assert.equal(plan(),3,'正常清怪后恢复');
    tank.name='墨云';xp(8);assert.equal(ksTankStyle(tank),'稳健');
    // 橙装实穿后平均装等跨过三拉线。先验证高装等，再固定在旧临界值对比性格。
    assert.equal(plan(),3,'已穿橙装且上一波顺利时可以多拉');
    for(const u of g.party)u.gear.il=51.9;
    assert.equal(plan(),2);
    tank.name='铁山';xp(8);assert.equal(ksTankStyle(tank),'激进');assert.equal(plan(),3);
  }
  {
    const {g,plan,xp}=party();
    for(const u of g.party)u.gear.il=51.9;
    xp(8);assert.equal(plan(),2);
    g.ks.go=true;g.t=g.ks.t0+50;assert.equal(plan(),3,'健康时可适度追赶');
    g.player.hp*=.4;assert.equal(plan(),1,'进度压力不能绕过安全条件');
  }
  {
    const {g,tank,heal,plan,xp,packs}=party();
    tank.name='铁山';xp(0);
    assert.equal(plan(),2,'激进型初见词缀，队伍健康可试拉邻近两组');
    heal.res=heal.resMax*.5;assert.equal(plan(),1,'新手激进型缺蓝不能试拉');
    heal.res=heal.resMax;xp(12);
    const wave=opts=>ksPullFeedback(g,{count:1,seconds:28,minTank:.8,minParty:.75,deaths:0,...opts});
    wave({});assert.equal(plan(),3,'上波单打头领耗时长、血线稳，不应锁死下一波');
    wave({count:2,seconds:34});assert.equal(plan(),2,'上波双拉平稳但偏慢，维持双拉');
    wave({minParty:.35});assert.equal(plan(),1,'血线危险仍然单拉');
    wave({deaths:1});assert.equal(plan(),1,'减员仍然单拉');
    wave({wipe:true});assert.equal(plan(),1,'重整后不得贪拉');
    wave({});
    const double=distance=>ksPullPlan(g,tank,packs.slice(0,2),[0,distance]).count;
    assert.equal(double(9),2,'有余力时可以接中距离第二组');
    assert.equal(double(12),1,'不能为了双拉跨越太长的桥');
    heal.res=heal.resMax*.5;assert.equal(double(9),1,'缺蓝不跨桥');
    heal.res=heal.resMax;
    twPlanPull(g);
    assert.equal(g.tw.chain.ids.length,3,'激进型按真实路线可考虑长图第三组');
    assert(g.tw.chain.eta>15);
    const guards=groups.map((s,i)=>i).filter(i=>twGuardIndex(g,i)>=0);
    assert.equal(guards.length,3);
    for(const i of guards){
      const guard=twPullPack(g,i);
      assert.equal(ksPullPlan(g,tank,[packs[0],guard],[0,2]).count,1,'不把头领并进上一波');
      assert.equal(ksPullPlan(g,tank,[guard,packs[0]],[0,2]).count,1,'头领波不能继续往前拉');
    }
    for(const u of g.party)u.cds[INTR_SK[u.cls]]=30;
    assert.equal(plan(),1,'激进型缺打断时也不能连拉治疗怪');
  }
  {
    const {tank,plan,xp}=party('xuangong','T3',['xiangliu','jiuying'],4,'mage',20);
    tank.name='铁山';xp(12);
    assert.equal(plan(),2,'高层绞身密集，不把危险的第三组也拖进来');
  }
  {
    const {tank,plan,xp}=party('xiong','T0');
    tank.name='铁山';xp(0);
    assert.equal(plan(),1,'初见词缀而且装备过低，激进型也应单拉');
  }
  assert.equal(party('xiong','T0').plan(),2,'装备偏低不贪第三组');
  assert.equal(party('xiong','T2',['taotie','jiuying']).plan(),2,'高压力词缀降低组数');
  assert.equal(party('ruins','T2',['xiangliu','kunhua'],5).plan(),2,'精英单打');
  assert.equal(party('xiong','T2',['xiangliu','kunhua'],3,'priest').plan(),3,'玩家治疗时按三名队友的爆发判断');
  // 以下走连续地图的真实 tick。手动选人的技能不交给 AI，借用现有「坦克开怪」和摇杆。
  const stepUntil=(g,ok,limit=22)=>{
    for(let j=0;j<limit/TICK;j++){
      tickG(g);g.ev.length=0;
      if(ok())return;
    }
    assert.fail(g.dgId+' 未按时抵达 '+JSON.stringify(g.tw.chain))
  };
  for(const mastery of [0,12]){
    const {g,tank,xp}=party('liubo','T2',['xiangliu','kunhua'],5);
    tank.name='铁山';xp(mastery);
    const target=mastery?3:2;
    stepUntil(g,()=>ksPullGathering(g));
    assert.equal(g.tw.chain.ids.length,target);
    stepUntil(g,()=>!ksPullGathering(g));
    assert.equal(g.tw.chain.count,target,'接战组数与计划一致');
    assert.equal(g.tw.chain.phase,'packed','怪群实际跟到才发就位提示');
  }
  const open=(manual=false)=>{
    const {g,tank,heal}=party('xiong','T2',['xiangliu','kunhua'],4);
    if(manual){g.auto=false;g.khBasic=true;twAct()}
    stepUntil(g,()=>ksPullGathering(g));
    assert.equal(g.tw.chain.ids.length,3);
    assert.equal(g.tw.chain.count,1);
    assert(!g.units.some(e=>e.twIdx===1&&e.combat),'不得远程唤醒第二包');
    return {g,tank,heal}
  };
  for(const manual of [false,true]){
    const {g,tank}=open(manual);
    let n=1;
    stepUntil(g,()=>{
      const c=g.tw.chain;
      assert(c);
      if(c.count>n){
        assert.equal(c.count,n+1);
        assert(g.units.some(e=>e.twIdx===n&&e.combat&&dist(e,tank)<=140&&twFree(g,...plane(e),...plane(tank))));
        n=c.count;
      }
      assert.equal(khBurstLeft(g),0,'聚好以前不抢玩家爆发');
      return c.phase!=='gather';
    });
    assert.equal(n,3);
    assert.equal(g.tw.where,1);
    assert.equal(g.ks.sup,0,'未击杀不加进度');
    assert(g.tw.pullCue.stage==='ready'||g.tw.pullCue.stage==='stop');
    if(manual){
      assert(g.tw.chain.follow&&dist(g.player,tank)<200);
      tickG(g);assert.equal(khBurstLeft(g),0,'基础自动不替玩家开爆发');
    }else{
      stepUntil(g,()=>!g.pull,95);
      assert.equal(g.ks.pullLast.count,3);
      assert.equal(g.ks.sup,1700,'前两包和下一平台第一包只计一次');
      assert.equal(g.tw.next,3);assert(!g.tw.chain&&!g.tw.pullCue);
    }
  }
  {
    const {g}=open(true);
    g.input.mx=-1;tickG(g);assert(!g.tw.chain.follow&&g.player.mx<0,'摇杆立刻收回控制权');
    g.input.mx=0;tickG(g);assert(!g.tw.chain.follow,'松手后不强拉玩家');
  }
  {
    const {g,heal}=open();
    heal.res=1;tickG(g);assert.equal(g.tw.chain.phase,'hold');
    assert.equal(g.tw.pullCue.stage,'stop');
    assert(!g.units.some(e=>e.twIdx===1&&e.combat),'治疗缺蓝时收手');
  }
  {
    const {g}=open();
    stepUntil(g,()=>g.tw.chain.count===2);
    g.state='wipe';retryStage(g);
    assert(!g.tw.chain&&!g.tw.pullCue&&!g.pull);
    assert.equal(g.ks.pullLast.cap,1);
    stepUntil(g,()=>g.pull);
    assert.equal(g.tw.chain.ids.length,1,'团灭后下一拉必须谨慎');
  }
  {
    const {g}=party();
    twPlanPull(g);assert(g.tw.chain);
    assert(twSkip(g));assert(!g.tw.chain&&!g.tw.pullCue);
    stepUntil(g,()=>g.pull);
    assert(g.tw.skipped[0]&&!g.tw.chain.ids.includes(0));
    assert(!g.units.some(e=>e.twIdx===0&&e.combat));
  }
  {
    const {g}=party('liubo','T2',['xiangliu','kunhua'],4,'warrior');
    assert.equal(g.tank,g.player);stepUntil(g,()=>g.pull);
    assert(!g.tw.chain&&!g.tw.pullCue,'玩家坦克不被合拉接管');
  }
  {
    const {g}=party('tiangui','T2',['xiangliu','kunhua'],5);
    const q=g.tw;
    q.chain={ids:[0,1,2],count:1,phase:'gather'};
    twPullJoin(g,1);
    const snake=g.units.find(e=>e.twIdx===2&&e.mob==='tg_changshe');
    assert(snake&&!snake.combat&&g.m6?.us.includes(snake)&&snake.m6t[0].a.k==='still',
      '跨平台载入的长蛇保留伏听，不能提前入战');
    q.next=groups.findIndex(s=>s[0]===3);q.beaten=groups.map((s,j)=>j<q.next);
    setupStage(g,0);
    assert.equal(g.boss.mob,'tg_dashe');
    const gate=rooms[3].gate;
    for(const p of g.party)Object.assign(p,unproj(2985,-2070));
    Object.assign(g.player,unproj(3224,-1715));
    for(let i=0;i<8;i++){
      const pos=m6FarSpot(g,g.player);
      assert(twIn(gate,...plane(pos)),'巴蛇循迹必须留在首领平台内');
      assert(twFree(g,...plane(g.player),...plane(pos)));
      Object.assign(g.player,pos);
    }
  }
}
new vm.Script(script.replace('/* party05-end */',()=>';(function(){'+suit+'('+trial.toString()+')()})();'),{filename:file}).runInNewContext(env,{timeout:90000});
console.log('通过 · 五图拉怪规划、旅人性格、熟练度、词缀与打断、血蓝与爆发、进度和上一波反馈、跨区跟随、手动接管与团灭重整');
