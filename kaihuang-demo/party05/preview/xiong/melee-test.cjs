'use strict';
// node preview/xiong/melee-test.cjs。独立内存角色，只查实际接近、接战和接管，不计通关时间。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const tests=path.resolve(__dirname,'../../tests');
const source=fs.readFileSync(path.join(tests,'world-journey.cjs'),'utf8');
const setup=new Function('require','__dirname','process',source.slice(0,source.indexOf('async function run(){'))+'\nreturn {src,env}');
const modules=['habitat','terrain','geometry','encounters','movement','swim']
  .map(name=>fs.readFileSync(path.join(__dirname,name+'.js'),'utf8')).join('\n');
function approach(cls,tree,role,auto=false){
  Date.now=()=>Date.UTC(2026,11,29,8);Math.random=MRND=mkRng(371);
  loadGame();SND_ON=false;LW=CSSW=640;LH=CSSH=400;
  sceneFiveMap=buildCity=paintLook=()=>{};
  const ch=newChar('star','zhong',cls,'试行');ch.lv=LV_CAP;ch.qd.q11=1;lvLearn(ch);
  for(const t of TREE[cls][tree].t)while(talAdd(ch,t.id)){}
  assert.equal(khSpec(ch).ti,tree);
  assert(addChar(ch));ch.keystone={dg:'xiong',lv:3,wk:weekKey(Date.now())};
  assert(ksStart());khSetMode(1);
  const g=G,p=g.player,q=g.tw,melee=SK[CLS[cls].sk[0]].range==='melee';
  const step=()=>{tickG(g);metaEvents();g.ev.length=0};
  assert.equal(roleOf(p),role);assert.equal(khMode(g),1);
  const targets=g.units.filter(e=>e.team===1&&e.kind==='mob'&&!e.xgPath&&xiongCanPull(g,e))
    .sort((a,b)=>dist(p,a)-dist(p,b));
  const a=targets[0],b=targets.find(e=>e.twIdx!==a.twIdx);
  assert(dist(p,a)>340);
  if(cls==='hunter'&&tree===1){
    assert(p.pet);
    khSetMode(2);step();
    const sought=g.byId[q.autoAim];assert(sought&&dist(p,sought)>340,'渡口开启全自动应找到远处目标');
    // 大地图暂停移动，观察 6 秒不应被当作追击停滞。
    HUD.mapBig=true;
    for(let i=0;i<6/TICK;i++)step();
    HUD.mapBig=false;step();
    assert.equal(q.autoAim,sought.id,'看完大地图继续原目标');
    assert(!q.avoid.has(sought.twIdx),'地图暂停不累计卡住时间');
    // 强制一个没有变近的观测窗口，确认失去进展时真正让出该组。
    q.watch={best:0,at:g.t-5.1};q.checkAt=0;step();
    assert(q.avoid.get(sought.twIdx)>g.t&&g.byId[q.autoAim]?.twIdx!==sought.twIdx,'停滞后短暂跳过该组');
    q.avoid.clear();q.aim=q.autoAim=null;q.checkAt=0;step();
    p.act='shoot';p.target=sought.id;
    step();assert(p.target!==sought.id&&!p.pet.tid,'猎人赶路时契兽不应越队开怪');
    const [x,y]=plane(p);
    xiongWalkTo(g,x+36,y);
    assert(q.destination&&!q.aim&&!q.autoAim&&q.autoPause>g.t,'点地接管');
    const pause=q.autoPause;
    for(let i=0;i<30&&q.destination;i++)step();
    assert(!q.destination&&q.autoPause===pause,'抵达不应续期');
    q.aim=q.autoAim=b.id;xiongTarget(a);
    assert(q.aim===a.id&&!q.autoAim&&q.autoPause>pause,'玩家点怪优先');
    g.input.mx=1;step();g.input.mx=0;
    assert(!q.aim&&!q.autoAim&&q.autoPause>g.t,'摇杆可随时接管');
    q.aim=q.autoAim=a.id;khSetMode(1);step();
    assert(!q.aim&&!q.autoAim,'关闭全自动停止追击');
  }
  if(auto){
    khSetMode(2);
    for(let i=0;i<25/TICK&&!p.cast&&!g.pull;i++)step();
    assert(p.cast&&!q.aim&&!q.autoAim&&q.autoPause>=g.t+.85,'自动出手后等待弹道');
    const initial=g.byId[p.target].twIdx;
    for(let i=0;i<4/TICK&&!g.pull;i++){
      step();if(q.autoAim)assert.equal(g.byId[q.autoAim].twIdx,initial,'首发在途时不能切到别组');
    }
    assert(g.pull&&q.packs[initial].some(m=>m.combat),'首发命中并接战');
    console.log(cls,role,'自动施法暂停与接战通过');
    return;
  }
  xiongTarget(a);g.input.target=a.id;
  for(let i=0;i<12/TICK&&!g.pull;i++)step();
  assert(a.combat,cls+' / '+role+' 点怪后没有接近目标接战');
  const distance=Math.round(dist(p,a));
  if(melee)assert(distance<=130,'近战未追近');
  else assert(distance>150,'远程不应贴身开怪');
  step();assert(!q.aim&&!q.autoAim,'接战后交回战斗控制');
  q.aim=q.autoAim=b.id;
  const target=p.target;
  twGuide(g,p);assert(!q.aim&&!q.autoAim&&p.target===target,'开战后不追别组');
  console.log(cls,TREE[cls][tree].n,role,'接战距离',distance);
}
// 正式包已装配五图。单图诊断在未装配前挂接一次，避免原地叠加两轮地图覆写。
const base=require('../../build.cjs').reference().match(/<script>([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const program=new vm.Script(base.replace('/* party05-end */',()=>modules+'\n('+approach.toString()+')(...args);'));
for(const args of [['warrior',1,'dps'],['rogue',0,'dps'],['paladin',1,'heal'],['warrior',0,'tank'],
                   ['mage',0,'dps'],['hunter',1,'dps'],['hunter',2,'dps'],['priest',0,'heal'],['mage',1,'dps',true]]){
  const {env}=setup(require,tests,process);
  program.runInNewContext({...env,args},{timeout:20000});
}
