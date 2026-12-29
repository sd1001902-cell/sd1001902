'use strict';
// node trek-test.cjs [dist/youdu.html] [--alt] [--sides]
// --sides 通关后同一角色按行记顺序回访十条支线。
// --alt 从断崖先飞鹿蹄溪救人，再折返翻车坳。山口也走次落点。
// 离线加载试玩原有战士。从首次落地开始只操作引路、战斗模式、对话与起降。
// 模拟时间按游戏 TICK 推进。没有跳关、修改任务/等级/伤害或传送。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');

function trek({alt:alternate,sides}){
  const {QL:L,Journey:J,Flight:F,QGeo:geo}=Summit;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const log=[],visits=new Set(),flights=[],jobs=[];
  const origin=CH.id,initial=CH.lv;
  let ticks=0,kills=0,deaths=0,answers=0,walk=0;
  const info=()=>{
    const t=J.target(),p=G.player;
    return {level:CH.lv,sec:Math.round(ticks*TICK),kills,deaths,zone:G.ridge.id,
      pt:[Math.round(p.x),Math.round(p.y)],hp:Math.round(p.hp),mode:khMode(G),
      task:t?.key,part:t?.part,kind:t?.kind,goal:t?.desc,remaining:G.ridge.road?.length||0}
  };
  function check(ok,msg){if(!ok)throw Error(msg+' '+JSON.stringify(info()))}
  const mode=n=>{if(khMode(G)!==n)khSetMode(n)};
  function tick(){
    const g=G,p=g.player,air=F.active,px=p.x,py=p.y;
    ticks++;NOW+=TICK;FDT=TICK;tickG(g);
    for(const e of g.ev){
      if(e.k==='kill')kills++;
      if(e.k==='die'&&e.u===g.player.id)deaths++
    }
    metaEvents();drainEvents(g);g.ev.length=0;
    if(g.tick%6===0)slowTick();
    check(g===G&&g.ridge&&g.state==='play'&&CH.id===origin&&!KH_FAULT.n,'角色或场景异常');
    check(ticks*TICK<5400&&deaths<8,'主线耗时或死亡次数超过预期');
    if(!air&&!F.active&&p.alive){
      check(geo.free(p.x,p.y),'地面站位异常');
      walk+=Math.hypot(px-p.x,py-p.y)
    }
    visits.add(g.ridge.id)
  }
  function combat(){
    const deadline=ticks+Math.ceil(180/TICK);
    while(L.locked()&&!F.active){
      mode(2);tick();check(ticks<deadline,'超时未脱战')
    }
    mode(1);
    if(CH.bag.length>khBagCap(CH)-5){equipBest(CH);sellJunk(CH);syncHero()}
  }
  function approach(t){
    const max=ticks+Math.ceil(240/TICK);
    const r=t.kind==='hunt'?90:Math.min(48,t.r-5);
    while(dist(G.player,t)>r){
      if(L.locked())combat();
      if(J.has(t.key)||J.target()?.part!==t.part||J.target()?.kind!==t.kind)break;
      if(!G.ridge.road)L.nav(t,t.desc,Math.min(33,r*.7));
      tick();
      check(ticks<max,'寻路超时')
    }
    L.cancel()
  }
  function fly(t){
    L.launch(t.id);check(F.active&&F.data.id===t.id,'任务未起飞');
    const alt=alternate&&F.targets(t.id)[1],aim=alt||F.data.aim;
    for(let i=0;i<1800&&F.active;i++){
      if(alt&&!F.data.brake){
        const dx=alt.x-G.player.x,dy=(alt.y-G.player.y)*KY,d=Math.max(140,Math.hypot(dx,dy));
        G.input.mx=dx/d;G.input.my=dy/d
      }
      if(F.data.flown&&!F.data.brake&&dist(G.player,aim)<12){
        G.input.mx=G.input.my=0;F.touchDown()
      }
      tick()
    }
    check(!F.active&&!L.state.airTrip&&dist(G.player,aim)<24,'任务未正常落地');
    flights.push(t.id+'→'+G.ridge.id)
  }
  function play(t){
    combat();
    if(J.has(t.key))return;
    approach(t);
    const now=J.target();
    if(J.has(t.key)||now?.part!==t.part||now?.kind!==t.kind)return;
    switch(t.kind){
      case 'go':return tick();
      case 'flight':return fly(t);
      case 'talk':{
        check(J.activate(),'对话未触发');
        const answer=document.querySelector('#s-ql .storyTalk #answer');
        check(answer,'没有对话按钮');answer.onclick();answers++;tick();return
      }
      case 'hunt':
        if(!jobs.includes(t.key))jobs.push(t.key);
        if(!now.uid||dist(now,G.player)>now.r){for(let i=0;i<25;i++)tick();return}
        // 启用自动战斗后通过任务锁定实际野怪，等系统自行结算围猎。
      case 'battle':{
        mode(2);check(J.activate(),'未能迎战');tick();combat();return
      }
      default:throw Error('意外任务类型 '+JSON.stringify(info()))
    }
  }
  function finish(key){
    const title=J.target()?.title;
    check(!J.has(key)&&J.target()?.key===key,'任务前序错误 '+key);
    for(let n=0;n<100&&!J.has(key);n++){
      const t=J.target();check(t?.key===key,'任务顺序错误 '+key);play(t)
    }
    check(J.has(key)&&L.state.rewards[key]===1,'没有任务或奖励记录 '+key);
    log.push(key);console.log('trek',key,title,G.ridge.id,Math.round(ticks*TICK)+'s',kills+' kills')
  }
  check(G.ridge.id==='s01'&&L.state.main===0&&J.target().key==='m00','非初始试玩');
  for(let i=0;i<20;i++){
    const seq=alternate&&[5,6].includes(i)?11-i:i;
    finish('m'+String(seq).padStart(2,'0'))
  }
  check(log.length===20&&L.state.main===20,'雪山主线未完结');
  check(visits.size===18&&flights.length===5&&G.ridge.id==='s18','地标或航线未走全');
  if(sides){
    for(let i=0;i<10;i++){
      const key='s0'+i;
      check(J.track(key),'无法追踪支线 '+key);
      finish(key)
    }
    check(log.length===30&&L.state.main===20&&flights[5]==='s17→s13','支线或返航未完成')
  }
  return {initial,...info(),count:log.length,regions:[...visits],flights,jobs,answers,walk:Math.round(walk),summary:J.summary()}
}

async function run(){
  const {values,positionals}=require('node:util').parseArgs({options:{alt:{type:'boolean'},sides:{type:'boolean'}},allowPositionals:true});
  const html=fs.readFileSync(path.resolve(positionals[0]||path.join(__dirname,'dist/youdu.html')),'utf8');
  const marker='/* party05-end */';
  assert.equal(html.split(marker).length,2,'试玩入口错误');
  const body=html.replace(marker,()=>';window.snowTrek=('+trek.toString()+');'+marker);
  const browser=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{channel:'chrome'});
  const url='https://trek.test/youdu.html?world=1',errors=[];
  try{
    const context=await browser.newContext({viewport:{width:1280,height:600},offline:true,serviceWorkers:'block'});
    await context.route('**/*',route=>{
      if(route.request().url()===url)return route.fulfill({contentType:'text/html;charset=utf-8',body});
      errors.push('意外外部请求');return route.abort()
    });
    await context.routeWebSocket('**/*',ws=>{errors.push('意外 WebSocket 连接');return ws.close()});
    const page=await context.newPage();
    page.on('console',msg=>{
      if(msg.text().startsWith('trek '))console.log(msg.text());
      if(msg.type()==='error')errors.push(msg.text().slice(0,180))
    });
    page.on('pageerror',e=>errors.push(e.message.slice(0,220)));
    await page.goto(url,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.youdu?.state().world&&window.youdu.state().zone==='s01');
    const report=await page.evaluate(opts=>window.snowTrek(opts),values);
    assert.deepEqual(errors,[]);
    console.log(values.sides?'雪山主支线通过':'雪山主线通过',browser.version(),JSON.stringify(report))
  }catch(e){console.error(errors);throw e}
  finally{await browser.close()}
}
module.exports=trek;
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1});
