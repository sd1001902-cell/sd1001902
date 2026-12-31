'use strict';
// node tests/controls-test.cjs [index.html]。与 battle-test 共用 05 版 VM 入口，保留实际输入监听和每拍施法逻辑。
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const raw=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw,'找不到 05 版程序');
function target(){
  const handlers=new Map();
  return {
    addEventListener(k,fn){if(!handlers.has(k))handlers.set(k,[]);handlers.get(k).push(fn)},
    emit(k,e={}){for(const fn of handlers.get(k)||[])fn(e)}
  }
}
const canvas={...target(),style:{},getContext(){return {}},setPointerCapture(){},remove(){}};
const document={...target(),head:{insertAdjacentHTML(){}},hidden:false,
  querySelector(){return canvas},querySelectorAll(){return []},createElement(){return canvas}};
const math=Object.create(Math);
let seed=151;
math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const env={Math:math,Date:class extends Date{static now(){return 1788015100000}},
  document,window:target(),setTimeout(fn,ms){if(ms===1000)fn()},requestAnimationFrame(){},setInterval(){},performance:{now:()=>42},
  objectiveCanvas:require('@napi-rs/canvas').createCanvas(960,540).getContext('2d'),
  verify:assert.ok, eq:assert.equal};
function run(){
  // 不加载本机存档、不联机、不运行帧循环。测试实际 boot 注册的键盘和页面生命周期监听。
  const nil=()=>{};
  loadGame=khAudioBoot=initGlow=bakeVignette=resize=buildTitle=csInit=kcInit=buildMenu=hudMeta=sfx=nil;
  saveGame=()=>true;khOtherSave=()=>false;idleCalc=()=>null;
  SAVE={chars:[],set:{snd:0,khBasic:0},cur:0};
  boot();
  const failures=[];
  let passed=0;
  function check(name,fn){
    try{fn();passed++}catch(e){failures.push(name+' · '+e.message)}
  }
  function ready(basic=false,id='ruins'){
    document.hidden=false;PT.clear();JOY.on=false;
    for(const key of Object.keys(KEYS))delete KEYS[key];
    SAVE.set.khBasic=Number(basic);
    CH=newChar('star','zhong','mage','法师');CH.lv=LV_CAP;
    CH.bar[0]='m_bolt';CH.bar[1]='m_pyro';CH.pot=3;
    khMountGrant(CH,'horse');khMountChoose(CH,'horse');
    SCREEN='play';PAUSED=false;
    G=newDungeon(charStats(CH),id,991,{from:0,done:[]});G.bar=CH.bar;
    khBeginControls();khMountSync(G,CH);
    const p=G.player, enemies=G.units.filter(u=>u.team===1), m=enemies[0];
    if(m){
      p.x=m.x;p.y=m.y+170;p.target=m.id;
      m.combat=true;m.hp=m.hpMax=1e7
    }
    G.ev.length=0;
    return {p,m,I:G.input,enemies}
  }
  // 冻住队友与敌人的 AI，逐拍执行玩家的输入、公共冷却、预按和读条结算。
  function advance(n=1){
    for(let i=0;i<n;i++){
      G.t+=TICK;G.tick++;
      applyInput(G,G.player,G.input);
      unitUpdate(G,G.player,TICK)
    }
  }
  const count=(id='m_pyro',kind='sk')=>G.ev.filter(e=>e.u===G.player.id&&e.k===kind&&e.id===id).length;
  check('一次按键、长按和按键重复只结算一次炎爆',()=>{
    const {p,I}=ready();
    window.emit('keydown',{key:'2'});window.emit('keydown',{key:'2',repeat:true});
    eq(I.press.length,1);advance();eq(p.cast?.id,'m_pyro');eq(I.press.length,0);
    while(p.cast&&p.cast.dur-p.cast.t>.22)advance();
    press(1);advance(Math.ceil(12/TICK));
    eq(count(),1);eq(count('m_pyro','cast'),1);verify(!p.queue&&!I.hold.some(Boolean))
  });
  check('移动打断炎爆不耗蓝、不触发冷却、不补发',()=>{
    const {p,I}=ready(),res=p.res;press(1);advance(3);
    verify(p.cast);I.mx=1;advance();I.mx=0;advance(100);
    verify(!p.cast&&!p.queue&&!p.cds.m_pyro);eq(p.res,res);eq(count(),0);
    press(1);advance(100);eq(count(),1)
  });
  check('眩晕取消炎爆后不会自动续读',()=>{
    const {p}=ready();press(1);advance(8);verify(p.cast);m5Hold(G,p,.5);advance(120);
    verify(!p.cast&&!p.queue&&!p.cds.m_pyro);eq(count(),0)
  });
  check('基础自动只补已接战、可攻击且在射程内的目标',()=>{
    const {m,p,I}=ready(true);
    m.combat=false;advance(2);verify(!p.cast);
    m.combat=true;m.fly=1;advance();verify(!p.cast);m.fly=0;
    const x=m.x;m.x+=2000;advance();verify(!p.cast);m.x=x;
    I.mx=1;advance();verify(!p.cast);I.mx=0;advance();verify(p.cast?.khBasic);
    m.combat=false;advance(90);verify(!p.cast);eq(count('m_bolt'),0);eq(count(),0)
  });
  check('基础炎弹期间手动预按炎爆只执行一次',()=>{
    const {p}=ready(true);advance();verify(p.cast?.khBasic);
    press(1);press(1);advance();eq(p.queue?.id,'m_pyro');
    advance(Math.ceil(6/TICK));eq(count(),1);eq(count('m_pyro','cast'),1);
    verify(!p.queue&&p.cds.m_pyro>0)
  });
  for(const how of ['死亡','脱战','切目标','强控'])check('基础读条预按后'+how+'不转火补发',()=>{
    const {p,m,enemies}=ready(true);advance();press(1);advance();verify(p.queue?.khPre);
    if(how==='死亡')m.alive=false;
    if(how==='脱战')m.combat=false;
    if(how==='强控')m5Hold(G,p,.2);
    if(how==='切目标'){const other=enemies[1];other.x=p.x;other.y=p.y-80;other.combat=true;p.target=other.id}
    advance(Math.ceil(6/TICK));eq(count(),0);verify(!p.queue)
  });
  check('切换手动清除基础读条及预按，保留当前目标和冷却',()=>{
    const {p,m}=ready(true);advance();press(1);advance();verify(p.queue?.khPre);
    p.cds.m_ice=5;khSetMode(0);eq(p.target,m.id);eq(p.cds.m_ice,5);verify(!p.queue&&!p.cast);
    advance(130);eq(count(),0)
  });
  for(const id of DG_LIST.filter(k=>DUNGEON[k].raid))check('团本 '+id+' 禁全自动、禁长按、禁自动追击',()=>{
    const {p,I}=ready(false,id);khSetMode(2);eq(khMode(G),0);
    khCycleMode();eq(khMode(G),1);khCycleMode();eq(khMode(G),0);
    press(1);verify(!I.hold.some(Boolean));I.press.length=0;
    p.chase={id:'m_pyro',t:2};G.auto=true;G.manual=false;
    tickG(G);verify(!G.auto&&G.manual&&!p.chase)
  });
  check('团本基础自动不替代玩家操作判定和普攻窗口',()=>{
    const {p,m}=ready(true,'youdu');
    verify(m);G.khDuty={last:-8,warned:1};
    advance(Math.ceil(2.6/TICK));
    verify(count('m_bolt')>0);eq(G.khDuty.last,-8);verify(!G.khSwingUntil);
    press(1);advance();eq(G.khDuty.last,G.t);eq(G.khDuty.warned,0)
  });
  check('战斗中切到手动不会终止手动读条',()=>{
    const {p}=ready(true);press(1);advance(3);
    const active=p.cast;eq(active?.id,'m_pyro');
    khSetMode(0);verify(p.cast===active);advance(100);eq(count(),1)
  });
  check('基础自动期间预按炎爆时预留法力',()=>{
    const {p}=ready(true);p.resRegen=0;
    p.res=khSkillCost(G,p,'m_pyro');advance();verify(p.cast?.khBasic);
    press(1);advance(100);eq(count('m_bolt'),0);eq(count(),1)
  });
  check('打怪必须下马：副本全队一起，野外出手才下，被打中只减速',()=>{
    const {p}=ready();const bot=G.party[1];
    eq(khRideSpeed(G,p),1.35);verify(khRider(G,bot));eq(khRideSpeed(G,bot),1.35);
    G.calm=0;eq(khRider(G,p),'');eq(khRider(G,bot),'');eq(khRideSpeed(G,p),1);eq(khRideSpeed(G,bot),1);
    G.calm=9;eq(khRider(G,p),'horse');verify(khRider(G,bot));
    G=newField(charStats(CH),CH.fac,345,{zone:'wastes'});khMountSync(G,CH);
    // 野外：怪盯上来追不减速，被打中或自己出手打中才减，三秒没交手又跑起来。挂着的毒不算
    const q=G.player,m=mkMob(G,'wolf',q.lv,q.x+60,q.y,{});G.units.push(m);engage(G,m,q);G.calm=0;q.hp=q.hpMax=1e7;m.hp=m.hpMax=1e7;
    verify(m.combat);eq(khRideSpeed(G,q),1.6);eq(khRider(G,q),'horse');
    dealDmg(G,m,q,30,{phys:1});eq(khRideSpeed(G,q),1);eq(khRider(G,q),'horse');G.t+=3.1;eq(khRideSpeed(G,q),1.6);
    dealDmg(G,q,m,30,{raw:1,khPeriodic:'bleed'});eq(khRideSpeed(G,q),1.6);
    dealDmg(G,q,m,30,{raw:1});eq(khRideSpeed(G,q),1);eq(khRider(G,q),'');G.t+=3.1;eq(khRideSpeed(G,q),1.6);eq(khRider(G,q),'horse')
  });
  check('竞技场不骑乘，战场接敌及技能后四秒收起坐骑',()=>{
    ready();
    const own=charStats(CH),foe=botSheet('mage',40,'seal','对手');
    const duel=newArena(own,foe,96,{});khMountSync(duel,CH);
    eq(khRider(duel,duel.player),'');eq(khRideSpeed(duel,duel.player),1);
    const bg=newBg([own],[foe],68,{}),p=bg.player,e=bg.bg.sides[1][0];khMountSync(bg,CH);
    eq(khRideSpeed(bg,p),1.35);e.x=p.x+130;e.y=p.y;bg.tick++;
    eq(khRider(bg,p),'');eq(khRideSpeed(bg,p),1);
    e.x=p.x+1000;bg.tick++;bg.ev.push({k:'sk',u:p.id});khMountEvents(bg,CH);
    bg.t+=3.9;bg.tick++;eq(khRider(bg,p),'');bg.t+=.2;bg.tick++;eq(khRider(bg,p),'horse')
  });
  let pausedChoices=null;
  popup=(title,html,buttons)=>{uiShow('pop');pausedChoices=buttons};
  const interrupts={
    '暂停菜单':()=>openMenu('set'),
    '窗口失焦':()=>window.emit('blur'),
    '切到后台':()=>{document.hidden=true;document.emit('visibilitychange')},
    '隐藏页面':()=>window.emit('pagehide'),
    '场景切换':()=>resetPlay()
  };
  function resume(){
    if(document.hidden){document.hidden=false;document.emit('visibilitychange')}
    window.emit('pageshow');
    if(SCREEN==='pop'){
      eq(pausedChoices[0].t,'继续');eq(pausedChoices[1].t,'设置');
      verify(PAUSED);pausedChoices[0].fn();verify(live());
    }
    if(SCREEN==='menu')closeMenu()
  }
  function stale(p,I){
    const flags={
      KEYS:Object.values(KEYS).some(Boolean),PT:PT.size,JOY:JOY.on,
      press:I.press.length,hold:I.hold.some(Boolean),target:I.target,ftarget:I.ftarget!==-1,
      cycle:I.cycle,pot:I.pot,stick:I.mx||I.my,queue:p.queue,chase:p.chase
    };
    return Object.keys(flags).filter(k=>!!flags[k]).join(', ')
  }
  for(const [how,interrupt] of Object.entries(interrupts)){
    check(how+' 清除未消费技能、目标、药水和键盘摇杆',()=>{
      const {p,I}=ready();
      window.emit('keydown',{key:'d'});window.emit('keydown',{key:'2'});keyInput();
      startJoy(31,{x:10,y:10});joyMove({x:10,y:95});
      I.hold[1]=1;I.target=p.target;I.ftarget=G.party[1].id;I.cycle=1;I.pot=1;
      p.chase={id:'m_pyro',t:1};
      verify(I.press.length&&I.my&&PT.size&&KEYS.d);
      interrupt();const left=stale(p,I);resume();keyInput();advance(90);
      verify(!left,'残留 '+left);eq(count(),0);verify(!I.mx&&!I.my)
    });
    check(how+' 丢弃预按，保留既有读条',()=>{
      const {p,I}=ready(true);advance(3);press(1);advance();
      const active=p.cast;verify(active?.khBasic&&p.queue?.khPre);
      interrupt();const left=stale(p,I);resume();
      verify(!left,'残留 '+left);verify(p.cast===active);
      advance(Math.ceil(6/TICK));eq(count(),0)
    })
  }
  check('后台返回不重复结算原有手动炎爆',()=>{
    const {p}=ready();press(1);advance(7);const active=p.cast;verify(active?.id==='m_pyro');
    interrupts['切到后台']();window.emit('pagehide');resume();verify(p.cast===active);
    advance(120);eq(count(),1);eq(count('m_pyro','cast'),1)
  });
  check('重入不会继承键盘移动、摇杆和上场全自动',()=>{
    ready();khSetMode(2);window.emit('keydown',{key:'d'});keyInput();
    startJoy(71,{x:20,y:20});verify(G.auto&&KEYS.d&&JOY.on);
    resetPlay();G=newDungeon(charStats(CH),'ruins',774,{});G.bar=CH.bar;
    khBeginControls();keyInput();eq(khMode(G),1);eq(stale(G.player,G.input),'');eq(G.input.mx,0)
  });
  for(const slot of [1,0])check(slot?'炎爆打断后不补放重复预按':'炎爆打断后保留不同技能的预按',()=>{
    const {p,I}=ready();press(1);advance();
    while(p.cast&&p.cast.dur-p.cast.t>.21)advance();
    press(slot);advance();eq(p.queue?.id,slot?'m_pyro':'m_bolt');
    I.mx=1;advance();verify(!p.cast);
    if(slot)verify(!p.queue);else eq(p.queue?.id,'m_bolt');
    I.mx=0;advance(110);
    eq(count(),0);eq(count('m_pyro','cast'),1);eq(count('m_bolt'),slot?0:1);verify(!p.queue)
  });
  check('后台按键和回前台的自动重复键不算新输入',()=>{
    const {p,I}=ready();
    interrupts['切到后台']();window.emit('pagehide');
    window.emit('keydown',{key:'d'});window.emit('keydown',{key:'2'});
    resume();window.emit('keydown',{key:'2',repeat:true});keyInput();
    eq(stale(p,I),'');advance(10);verify(!p.cast);
    window.emit('keydown',{key:'2'});advance(100);eq(count(),1)
  });
  check('隐藏不画，暂停只画一帧，切页后重画',()=>{
    ready(false,'youdu');
    const tick=G.tick;
    let paints=0;
    render=()=>{paints++};
    drawHud=drawChatHud=()=>{};CX.fillRect=()=>{};
    interrupts['切到后台']();window.emit('pagehide');
    for(let i=1;i<=20;i++)frame(i*1000);
    eq(paints,0);eq(G.tick,tick);
    document.hidden=false;window.emit('pageshow');document.emit('visibilitychange');
    for(let i=1;i<=600;i++)frame(20000+i*1000/60);
    eq(paints,1);eq(G.tick,tick);
    eq(SCREEN,'pop');openMenu('set');frame(30020);eq(paints,2)
  });
  // 仅替换绘制和音效，按屏幕回调跑实际战斗、输入、技能和存盘计时。
  for(const hz of [30,60,90,120,144])for(const low of [false,true]){
    check(hz+'Hz '+(low?'省电':'正常')+' 绘制与战斗时钟分离',()=>{
      const {p}=ready(false,'youdu');
      khPaintMode='';LAST=NOW=ACC=0;SAVET=1;SLOWT=0;FX.low=low;
      PERF.bad=0;PERF.ema=16;
      const times=[],tick0=G.tick;
      let elapsed=0,heads=0,chat=0,writes=0;
      render=()=>{times.push(LAST);elapsed+=FDT};
      // 发令者的增援倒计时独立于 drawHud 绘制，交给真实画布。
      CX=objectiveCanvas;hudLayout();drawHud=()=>heads++;drawChatHud=()=>chat++;
      saveGame=()=>{writes++;return true};
      press(1);
      for(let i=1;i<=hz*3;i++)frame(i*1000/hz);
      const expected=Math.min(hz,low?30:60)*3;
      eq(times.length,expected,'三秒重绘次数 '+times.length+'，预期 '+expected);
      eq(heads,times.length);eq(chat,times.length);
      verify(Math.abs(G.tick-tick0-3/TICK)<=1,'战斗进度异常 '+G.tick);
      verify(Math.abs(elapsed-3)<.034,'镜头与特效时间异常 '+elapsed);
      verify(p.cast?.id==='m_pyro'||p.cds.m_pyro>0,'技能未执行');
      eq(writes,1);
      const step=1000/Math.min(hz,low?30:60);
      for(let n=1;n<times.length;n++)verify(Math.abs(times[n]-times[n-1]-step)<1000/hz+.01,'不均匀绘制');
    });
  }
  check('长帧不连补画面，切页立即绘制',()=>{
    ready(false,'youdu');FX.low=true;khPaintMode='';ACC=LAST=0;
    const times=[];
    render=()=>times.push(LAST);drawHud=drawChatHud=()=>{};
    for(const t of [8,16,24,32,41,268,276,284])frame(t);
    eq(times.join(','),'8,41,268');
    openMenu('set');frame(290);frame(295);eq(times.at(-1),290);
    closeMenu();frame(299);eq(times.at(-1),299);
  });
  check('特效连续抛错只结算一次，触发暂停后不再推进',()=>{
    const {m}=ready();
    ACC=LAST=0;SLOWT=SAVET=100;KH_FAULT.n=0;
    const gold=CH.gold,kills=CH.kills;
    G.ev.push({k:'kill',mob:m.mob,lv:20});
    tickG=g=>g.tick++;render=drawHud=drawChatHud=()=>{};
    drainEvents=()=>{throw new Error('测试特效故障')};
    for(let i=1;i<=60;i++)frame(i*1000/60);
    eq(CH.kills,kills+1);verify(CH.gold>gold&&CH.gold<=gold+15);
    eq(G.ev.length,0);verify(PAUSED&&KH_FAULT.open);eq(KH_FAULT.n,12);
    verify(khFaults().some(e=>e.where==='fx'&&e.n===12));
  });
  return {passed,failures}
}
const code=raw.replace('/* party05-end */',()=> 'globalThis.runControls='+run.toString()+';');
vm.runInNewContext(code,env,{filename:file,timeout:30000});
const result=vm.runInNewContext('runControls()',env,{timeout:30000});
console.log(file,'controls',result.passed,'passed',result.failures.length,'failed');
for(const failure of result.failures)console.error(failure);
if(result.failures.length)process.exitCode=1;
