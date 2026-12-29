'use strict';
// node mountain-test.cjs [--file dist/youdu.html] [--shots dist/mountain] [--baseline]
// 默认只测试独立试玩 ?world=1。--baseline 单测原版 index.html 的 Node 内存副本作为对照。
// 仅给隔离页面注入观测函数。逐段选取任务站位和进度，测试地形、对战和航线，不计作从头通关。
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {values:args}=require('node:util').parseArgs({options:{
  file:{type:'string'},shots:{type:'string'},baseline:{type:'boolean'}
}});
const entry=path.resolve(args.file||path.join(__dirname,args.baseline?'../../index.html':'dist/youdu.html'));
const dir=path.resolve(args.shots||path.join(__dirname,'dist/mountain'));

function mountain(){
  const api=()=>typeof Summit==='object'&&Summit?.QL?Summit:Ridge;
  const check=(b,msg)=>{if(!b)throw Error(msg)};
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const ids=Array.from({length:18},(_,i)=>'s'+String(i+1).padStart(2,'0'));
  const key=i=>'m'+String(i).padStart(2,'0');
  function step(){
    NOW+=TICK;FDT=TICK;
    tickG(G);metaEvents();drainEvents(G);G.ev.length=0;
  }
  function ready(){return !!G?.ridge&&SCREEN==='play'&&G.ridge.id==='s01'&&G.player?.alive&&api().QGeo?.free}
  function task(i,j=0){
    const {QL:L,Journey:J}=api(),s=L.state;
    s.main=i;s.track='';s.journey.parts[key(i)]=j;
    let t=J.target();
    // 独立选关时只跳过重复围猎数。本身仍检查对应活动怪的可达性。
    if(t.kind==='hunt'){s.hunts[t.key]=t.need;t=J.target()}
    check(t.key===key(i)&&t.part===j,'任务定位失败 '+i+'/'+j);
    return t
  }
  function audit(){
    const {QL:L,Journey:J,QGeo:geo,Flight:F,QXY,QPts}=api();
    check(ready()&&G.ridge.wild,'未进入正式雪山野外临时角色');
    const start=CH.lv;
    // 按已有测试的方式解开 24 和 28 级门槛，只改变当前页面的临时角色。
    if(CH.lv<28){let xp=-CH.xp;for(let i=CH.lv;i<28;i++)xp+=xpNeed(i);gainXp(CH,xp);onLevelUp()}
    const s=L.state;
    const totals={start,areas:0,npcs:0,field:0,road:0,aggro:0,patrol:0,paths:0,main:0,hunts:0,walks:0,flights:[]};
    function foot(p,label){
      check(geo.free(p.x,p.y)&&geo.landing(p.x,p.y),label+' 落脚异常 '+[p.x,p.y])
    }
    function route(a,b,label){
      foot(a,label);foot(b,label);
      if(dist(a,b)<.1)return;
      let from=a;
      for(const next of geo.path(a.x,a.y,b.x,b.y)){
        check(geo.clear(from.x,from.y,next.x,next.y),label+' 路径穿过障碍');from=next
      }
      check(dist(from,b)<1,label+' 终点不可达');
      totals.paths++
    }
    // 实机入口及按键检查期间野怪已巡逻。用同一角色重入该区，记录刷新瞬间的脚点。
    L.setup('s01');
    const posts=G.ridge.wild.posts;
    const position=p=>[p.x.toFixed(1),p.y.toFixed(1)].join(',');
    const homes=new Set();
    for(const [i,id] of ids.entries()){
      const spawn=L.spawn(id),row=posts.filter(o=>o.id===id);
      check(QPts[id]&&row.some(o=>!o.road),id+' 缺少区内怪群');
      if(i)route(L.spawn(ids[i-1]),spawn,id+' 相邻区');
      foot(spawn,id);totals.areas++;
      for(const a of G.npcs.filter(n=>n.home===id)){
        route(spawn,a,id+' '+a.n);totals.npcs++
      }
      for(const post of row){
        const e=G.byId[post.uid],name=id+' '+post.type+' #'+post.seq;
        check(e?.alive&&e.team===1&&e.mtype===post.type&&e.zoneId===id,name+' 敌人遗漏');
        check(dist(e,post.home)<1,name+' 实际脚点偏离据点 '+position(e)+' / '+position(post.home));
        check(!homes.has(position(e)),name+' 与其他敌人重叠');homes.add(position(e));
        check(e.aggro===post.range&&post.passive===!post.range,name+' 警戒配置异常');
        route(spawn,e,name);
        if(post.road)totals.road++;else totals.field++;
        if(!post.passive)totals.aggro++;
        for(const [n,b] of post.route.entries()){
          const a=post.route[(n+1)%post.route.length];
          check(geo.clear(a.x,a.y,b.x,b.y),name+' 巡逻穿墙');
          totals.patrol++
        }
      }
      // 以同一批角度从营地向周边行进，遇到岩石应滑移或停止。
      for(let n=0;n<16;n++){
        const angle=(i*16+n)*2.399963229728653;
        let p=spawn;
        for(let j=0;j<75;j++){
          p=geo.move(p.x,p.y,8*Math.cos(angle),8*Math.sin(angle));
          check(geo.free(p.x,p.y),id+' 沿边移动进入障碍');totals.walks++
        }
      }
    }
    let prev=L.spawn(ids[0]);
    for(let i=0;i<20;i++){
      const k=key(i);s.main=i;s.track='';s.journey.parts[k]=0;
      let t=J.target();
      if(t.kind==='hunt'){
        check(G.byId[t.uid]?.alive,k+' 缺围猎目标');
        route(prev,t,k+' 围猎');totals.hunts++;s.hunts[k]=t.need;
      }
      for(let part=0;part<20;part++){
        s.journey.parts[k]=part;t=J.target();
        if(part&&t.part===0)break;
        check(t.key===k&&t.part===part&&ids.includes(t.id)&&t.kind!=='train',k+' 任务不在雪山区');
        route(prev,t,k+'/'+part);prev=t;totals.main++
      }
      delete s.journey.parts[k]
    }
    check(totals.main>=40&&totals.field>=18&&totals.aggro&&totals.road,'任务或怪物覆盖不足');
    task(0);
    for(const [id,xy] of Object.entries(F.pads)){
      for(const [i,dest] of F.targets(id).entries()){
        const pad=QXY(id,...xy);
        foot(pad,id+' 起飞点');foot(dest,id+' '+dest.label);
        L.setup(id,pad);
        const p=G.player;
        check(dist(p,pad)<1&&F.start(id)&&F.data.id===id,id+' 起飞失败');
        for(let n=0;n<2000&&dist(p,dest)>7;n++){
          // 双落点的次路线需手动转向，第一落点沿用游戏跟风。
          if(i){
            const dx=dest.x-p.x,dy=(dest.y-p.y)*KY,d=Math.max(140,Math.hypot(dx,dy));
            G.input.mx=dx/d;G.input.my=dy/d
          }
          step()
        }
        G.input.mx=G.input.my=0;
        check(dist(p,dest)<8&&geo.free(p.x,p.y,false,4),id+' 未到落点 '+dest.label);
        F.touchDown();
        for(let k=0;k<40&&F.active;k++)step();
        check(!F.active&&G.ridge.id===dest.id&&dist(p,dest)<8,id+' 未落地 '+dest.label);
        foot(p,dest.label);totals.flights.push(id+'→'+dest.id+'/'+dest.label)
      }
    }
    check(totals.flights.length===8,'预设航线未覆盖');
    return totals
  }

  // 每一场都使用真实站位和野怪，按任务键锁定，不改伤害、技能和存活状态。
  function scene(index){
    const {QL:L,QGeo:geo}=api();
    const [main,part]=[[5,0],[8,1],[16,1],[13,0]][index],t=task(main,part);
    let at=t;
    if(t.kind==='battle'){
      const enemy=G.units.filter(e=>e.alive&&e.zoneId===t.id&&e.mtype===t.mtype&&!e.wildPoint?.road)
          .sort((a,b)=>dist(a,t)-dist(b,t))[0];
      const angle=enemy?Math.atan2(t.y-enemy.y,t.x-enemy.x):0;
      for(let i=0;i<16;i++){
        const a=angle+Math.PI/8*i,p={x:t.x+85*Math.cos(a),y:t.y+85*Math.sin(a)};
        if(geo.landing(p.x,p.y)&&geo.clear(p.x,p.y,t.x,t.y)){at=p;break}
      }
    }
    L.setup(t.id,at);
    L.status();
    check(!!HUD.ctxOn,t.key+' 无交互');
    return inspect()
  }
  function inspect(){
    const {QL:L,QGeo:geo}=api(),p=G.player,e=G.byId[p.target];
    return {zone:G.ridge.id,screen:SCREEN,fault:!!(KH_FAULT.open||KH_FAULT.n),alive:p.alive,
      u:p.x,v:p.y,free:geo.free(p.x,p.y),step:L.active()?.key,ctx:HUD.ctxOn?.s,
      hp:p.hp,target:e?.mtype,ehp:e?.hp,walking:e?.stepDistance||0,busy:!!e?.combat,
      enemyFree:!!e&&geo.free(e.x,e.y),zones:G.zones.map(z=>z.n),ride:!!G.khRide,
      error:KH_FAULT.rows?.[0]?.text,
      mount:HUD.mount&&[HUD.mount.x*CSSW/LW,HUD.mount.y*CSSH/LH],
      move:[CSSW/2,(LH-126)*CSSH/LH]}
  }
  function simulate(){
    const {Journey:J,QL:L}=api();
    const fights=[];
    for(let i=0;i<4;i++){
      const initial=scene(i);
      check(J.activate(),initial.step+' 无法交互');
      if(i===3){
        document.querySelector('#answer').onclick();
        check(G.zones.some(z=>z.kind==='circle'&&z.n==='螫雨'),'缺少螫雨预警');
        const hp=G.player.hp;
        for(let n=0;n<65;n++)step();
        check(G.player.hp<hp,'站在螫雨内未受伤');
        fights.push('螫雨');continue
      }
      const e=G.byId[G.player.target],p=G.player,hp=e.hp,d=dist(p,e);
      check(e.combat&&L.locked()&&e.mtype===L.active().mtype,'未交战 '+initial.step);
      let warning=false,closest=d;
      for(let n=0;n<200&&e.alive;n++){
        step();const a=inspect();
        check(a.free&&a.alive&&(!e.alive||a.enemyFree),'战斗中进入障碍 '+initial.step);
        if(a.zones.length)warning=true;
        closest=Math.min(closest,dist(p,e));
      }
      check(e.hp<hp&&p.hp<initial.hp&&closest<d-10,'追击或伤害异常 '+initial.step);
      fights.push([e.mtype,Math.round(d-closest),warning])
    }
    return fights
  }
  return {ready:()=>!!ready(),audit,scene,inspect,simulate}
}

async function baseline(){
  const sandbox=require('../../tests/world-sandbox.cjs');
  const test=new Function('return async function(){'+
    'Math.random=mkRng(99541);boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;'+
    "localStorage.setItem('kh_party05_tut_field','1');const ch=newChar('seal','human','warrior','山客');"+
    "ch.lv=26;lvLearn(ch);ch.khTrail={youshan:1};assert(addChar(ch));assert(await Ridge.QL.enter('youshan'));"+
    'const test=('+mountain.toString()+')();console.log(test.audit());console.log(test.simulate())}')();
  await sandbox(test,{},entry)
}

async function browserTest(){
  const {chromium}=require('playwright');
  const browser=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{channel:'chrome'});
  const html=fs.readFileSync(entry,'utf8'),marker='/* party05-end */';
  const url='https://mountain.test/youdu.html?world=1',errors=[];
  try{
    assert.equal(html.split(marker).length,2,'未找到 05 入口');
    fs.mkdirSync(dir,{recursive:true});
    const body=html.replace(marker,()=>';window.mountainAudit=('+mountain.toString()+')();'+marker);
    const context=await browser.newContext({viewport:{width:1280,height:600},offline:true,serviceWorkers:'block',hasTouch:true});
    await context.route('**/*',route=>{
      if(route.request().url()===url)return route.fulfill({contentType:'text/html;charset=utf-8',body});
      errors.push('意外资源请求 '+route.request().resourceType());return route.abort()
    });
    await context.routeWebSocket('**/*',ws=>{errors.push('意外 WebSocket 连接');return ws.close()});
    const page=await context.newPage();
    page.setDefaultTimeout(15000);
    page.on('pageerror',e=>errors.push(e.message.slice(0,180)));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,160))});
    const read=()=>page.evaluate(()=>window.mountainAudit.inspect());
    const snap=name=>page.screenshot({path:path.join(dir,name+'.png')});
    const wait=ms=>page.waitForTimeout(ms);
    async function until(label,ok,ms=9000){
      const end=Date.now()+ms;
      let s;
      do{
        s=await read();
        assert.ok(!s.fault&&s.alive&&s.free,label+' 站位或游戏状态异常');
        assert.deepEqual(errors,[]);
        if(ok(s))return s;
        await wait(42)
      }while(Date.now()<end);
      throw Error('超时 '+label+' '+JSON.stringify(s));
    }
    try{
      await page.goto(url,{waitUntil:'domcontentloaded'});
      await page.waitForFunction(()=>window.mountainAudit?.ready(),null,{timeout:35000});
      await wait(1100);
      const initial=await read();
      assert.equal(initial.zone,'s01');assert.equal(initial.step,'m00');
      await snap('01-start');
      await page.keyboard.down('d');
      try{await until('玩家向东移动',s=>s.u>initial.u+12)}
      finally{await page.keyboard.up('d')}
      await page.touchscreen.tap(...initial.mount);
      const mounted=await until('触屏上马',s=>s.ride);
      await page.keyboard.down('a');
      try{await until('骑马向西移动',s=>s.ride&&s.u<mounted.u-15)}
      finally{await page.keyboard.up('a')}
      await page.keyboard.press('v');
      await until('键盘下马',s=>!s.ride);
      console.log('触屏上马、骑马移动、键盘下马通过');
      const answer=page.locator('#s-ql .storyTalk #answer');
      for(const verb of ['询问','查验']){
        await page.keyboard.press('e');
        await until('主线引路'+verb,s=>s.step==='m00'&&s.ctx===verb);
        await page.keyboard.press('e');
        await answer.waitFor();await wait(300);await answer.tap();
        await until('继续'+verb,s=>s.screen==='play'&&s.ctx!==verb);
      }
      await until('陆伯指引去找铜铃',s=>s.step==='m01');
      console.log('键盘引路、开始对话与触屏继续通过');
      for(const [i,kind] of ['xuanhu','chishu','xuanbao','rain'].entries()){
        const start=await page.evaluate(i=>window.mountainAudit.scene(i),i);
        await wait(430);
        assert.ok(start.ctx,'没有任务操作按钮');
        if(i%2)await page.touchscreen.tap(...start.move);
        else await page.keyboard.press('e');
        if(i===3){
          await answer.waitFor();await wait(260);await answer.tap();
          await until('螫雨圆形预警',s=>s.zones.includes('螫雨'));
          await snap('05-rain');
          await until('原地受伤',s=>s.hp<start.hp);
        }else{
          const s=await until(kind+' 进入交战',s=>s.busy&&s.target===kind&&s.enemyFree);
          const warning=i===0?'蓬尾':i===2?'扑击':'';
          await until(kind+' 追击及伤害',t=>t.walking>8&&t.hp<start.hp&&t.enemyFree&&t.ehp<s.ehp,12000);
          if(warning)await until(kind+' 技能预警',t=>t.zones.includes(warning),12000);
          await snap('0'+(2+i)+'-'+kind)
        }
        console.log(start.zone,kind,i%2?'触屏按钮':'键盘')
      }
      // 重新加载同一离线入口。一次性手动推进数千帧的逻辑测试和真实动画循环相互隔离。
      await page.reload({waitUntil:'domcontentloaded'});
      await page.waitForFunction(()=>window.mountainAudit?.ready(),null,{timeout:35000});
      const results=await page.evaluate(()=>{
        const a=window.mountainAudit;
        return [a.audit(),a.simulate()]
      });
      console.log('雪山实机',browser.version(),results[0]);
      console.log('战斗逻辑',results[1]);
      assert.deepEqual(errors,[]);
      console.log('十八区核验通过',dir)
    }catch(e){
      console.error(e.message,errors,await read().catch(()=>null));
      await snap('failure').catch(()=>{});throw e
    }
  }finally{await browser.close()}
}
(args.baseline?baseline():browserTest()).catch(e=>{console.error(e);process.exitCode=1});
