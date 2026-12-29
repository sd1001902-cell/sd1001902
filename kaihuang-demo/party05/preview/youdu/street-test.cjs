'use strict';
// node street-test.cjs [--touch] [--empty | --direct] [--shots 目录] [--file 文件]
// 缺省在接篮台转交。--empty 空手走一样的路，--direct 带着信去缝衣铺。
// 只读试玩公开状态，所有移动、切区、对话和重开均实际操作，不改坐标或信件进度。
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const {values:args}=require('node:util').parseArgs({options:{
  touch:{type:'boolean'},empty:{type:'boolean'},direct:{type:'boolean'},loop:{type:'boolean'},
  shots:{type:'string'},file:{type:'string'}
}});
assert.ok(!(args.empty&&args.direct),'空手和亲自递信请分开跑');
const url=pathToFileURL(args.file||path.join(__dirname,'dist/youdu.html')).href+'#cloud';
const dir=path.resolve(args.shots||path.join(__dirname,'dist/street'));
const [width,height]=args.touch?[812,375]:[1280,600],k=Math.min(width/640,height/400);
const route=(args.empty?'empty':args.direct?'direct':'post')+(args.loop?'-loop':'');

async function run(browser){
  fs.mkdirSync(dir,{recursive:true});
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:args.touch,isMobile:args.touch,
    offline:true,serviceWorkers:'block',acceptDownloads:false});
  const errors=[];
  await ctx.route('**/*',r=>{
    if(r.request().url()===url.split('#')[0]&&r.request().isNavigationRequest())return r.continue();
    errors.push('额外请求 '+r.request().resourceType());return r.abort()
  });
  await ctx.routeWebSocket('**/*',ws=>{errors.push('意外的网络连接');return ws.close()});
  const page=await ctx.newPage();
  page.setDefaultTimeout(8500);page.setDefaultNavigationTimeout(35000);
  page.on('pageerror',e=>errors.push(e.message.slice(0,160)));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,160))});
  const read=()=>page.evaluate(()=>window.youdu?.state?.());
  const wait=ms=>page.waitForTimeout(ms);
  const tap=(x,y)=>args.touch?page.touchscreen.tap(x,y):page.mouse.click(x,y);
  const press=k=>page.keyboard.press(k);
  // 05 在切换界面后的 140 毫秒内拦截穿透点击。
  const choose=async button=>{await wait(220);await (args.touch?button.tap():button.click())};
  const interact=()=>args.touch?tap(width/2,height-126*k):press('e');
  const guide=()=>tap(width-60*k,104*k);
  const snap=name=>page.screenshot({path:path.join(dir,width+'-'+route+'-'+name+'.png')});
  let last,phase='启动';
  async function until(label,test,timeout=11000){
    phase=label;
    const end=Date.now()+timeout;
    do{
      last=await read();
      assert.deepEqual(errors,[]);
      assert.ok(!last?.fault,label);
      if(last?.zone==='street'||last?.zone==='forge')assert.ok(last.tiles.includes(last.zone),label+' 当前地面提前回收');
      if(last&&test(last)){
        console.log(label,last.zone,Math.round(last.u),Math.round(last.v),'信件',last.letter);
        return last
      }
      await wait(70)
    }while(Date.now()<end);
    throw Error(label+' 超时')
  }
  async function approach(id,viaGuide=false){
    const s=await read();
    if(s.offer!==id){
      if(viaGuide)await guide();
      else{
        const point=s.points[id];
        assert.ok(point&&point[0]>0&&point[0]<width&&point[1]>0&&point[1]<height,'看不到 '+id);
        await tap(...point)
      }
    }
    await until('走近 '+id,t=>t.offer===id&&!t.passing&&!t.route&&t.free&&!t.flying);
    await wait(300)
  }
  async function talk(id,stage,label,viaGuide=false){
    await approach(id,viaGuide);await interact();
    const next=page.locator('#answer');
    await next.waitFor();
    const name=await page.locator('.storyTalk b').innerText();
    assert.match(name,({five:/老五/,sort:/分信/,mother:/娘/,tea:/茶|掌柜/,aunt:/许婶/,post:/戚叔/,vendor:/阿雪/,wright:/阿榆/})[id],label);
    await snap(label);await choose(id==='five'&&!stage?page.getByText('下次再捎',{exact:true}):next);
    await until('对话结束 '+name,s=>s.screen==='play'&&s.letter===stage);
    await wait(250)
  }
  async function gate(id,zone,viaGuide=false){
    await approach(id,viaGuide);const before=await read();
    await interact();
    const s=await until('步行到 '+zone,t=>t.screen==='play'&&t.zone===zone&&!t.passing&&!t.flying&&!t.route&&t.free);
    for(const district of ['street','forge','wharf'])assert.equal(s.tiles.includes(district),zone===district,district+' 地面加载或回收异常');
    assert.equal(s.letter,before.letter,'过路口不能改信件');
    assert.equal(s.visits,before.visits,'步行不增加飞行到访数');
    await wait(1650)
  }
  async function flight(up){
    const to=up?'s13':'s10',target=up?-3180:0;
    if(args.touch)await tap(...(await read()).launch);else await press('f');
    await until('沿索起飞',s=>s.flying&&s.auto);
    await until('抵达 '+to,s=>s.flying&&!s.auto&&s.canLand&&Math.abs(s.u-target)<26,50000);
    if(args.touch)await tap(width-71*k,height-65*k);else await press('Space');
    await until('双脚落地 '+to,s=>s.zone===to&&s.free&&!s.flying&&s.visits===1);
    await wait(1200)
  }
  async function map(name){
    await tap(...(await read()).map);
    const box=page.locator('#s-region .ra-shell');await box.waitFor();
    assert.ok((await box.locator('h2').innerText()).includes(name));
    for(const id of name==='接信街'?['mother','tea','gateDeck']:['five','gateLake']){
      assert.equal(await box.locator('[data-site="'+id+'"]').count(),1,'地图缺少 '+id)
    }
    assert.equal(await box.locator('[data-site="s13"],[data-site="s10"]').count(),0,'混入飞行区地标');
    await wait(220);await snap(last.zone+'-map');
    // 亲自捎信这一趟还要从区域图点人走过去，另外两趟用右上引导。
    const id=name==='接信街'?'mother':'five';
    await choose(box.locator(args.direct?'[data-site="'+id+'"]':'.ra-close'));
    await until('离开地图',s=>s.screen==='play'&&!s.route&&!s.flying&&(!args.direct||s.offer===id))
  }
  const fresh=s=>s.screen==='play'&&s.zone==='s10'&&!s.visits&&!s.letter&&!s.reported&&!s.inTown&&!s.mittens;
  try{
    await page.goto(url,{waitUntil:'domcontentloaded'});
    await until('首次进入',fresh,23000);await wait(1400);
    await talk('five',args.empty?0:1,'01-paper');
    await flight(true);
    if(args.loop){
      await talk('wright',args.empty?0:1,'windmill');
      assert((await read()).oiled);
    }
    if(!args.empty&&!args.direct)await talk('sort',2,'02-counter',true);
    // 初次落台时街口在视口外。选择亲手递信时只借路走到分信人旁，跳过转交。
    if(args.direct)await approach('sort',true);
    await gate('gateStreet','street',!args.direct);
    assert.equal((await read()).letter,args.empty?0:args.direct?1:2);
    await snap('03-street');await map('接信街');
    await talk('mother',args.empty?0:3,'04-mother',true);
    await wait(1150);await snap('05-shop');
    await talk('tea',args.empty?0:3,'06-tea');
    if(args.loop){
      const pick=async id=>{
        await tap(...(await read()).map);
        await choose(page.locator('#s-region [data-site="'+id+'"]'));
        await until('沿图走到 '+id,s=>s.screen==='play'&&!s.route&&s.offer===id);
        await wait(260)
      };
      await pick('gateSlope');await gate('gateSlope','wharf');
      await snap('slope');
      await talk('aunt',args.empty?0:3,'herbs',true);
      assert.equal((await read()).herbs,1);
      await talk('post',args.empty?0:3,'send',true);
      assert.equal((await read()).herbs,2);
      await wait(1450);await snap('wharf');
      await pick('shortDeck');await gate('shortDeck','s13');
      await pick('shortWharf');await gate('shortWharf','wharf');
      await pick('backStreet');await gate('backStreet','street');
      await pick('gateDeck')
    }else if(args.empty){
      // 街内的左侧按钮只引路回台，不在屋前起飞。
      if(args.touch)await tap(...(await read()).launch);else await press('f');
      await until('沿街走到出口',s=>s.zone==='street'&&s.offer==='gateDeck'&&!s.route&&!s.flying)
    }
    await gate('gateDeck','s13',!args.empty&&!args.loop);
    await snap('07-return-deck');
    await flight(false);
    await gate('gateForge','forge',!args.empty);
    const town=await read();
    assert.ok(town.inTown);
    assert.equal(town.mittens,!args.empty);
    assert.equal(town.letter,args.empty?0:3);
    assert.ok(!town.reported,'无需先回湖交差');
    await snap(args.empty?'08-warm':'08-gloves');await map('风炉镇');
    if(args.loop){
      await talk('vendor',args.empty?0:3,'receipt');
      assert.equal((await read()).herbs,2)
    }
    await approach('five',true);
    await snap('09-five');
    await talk('five',args.empty?0:3,'10-sled');
    await gate('gateLake','s10');
    assert.ok(!(await read()).points.five,'老五已经进镇，湖面不应再有分身');
    await snap('11-lake');
    await tap(52*k,102*k);
    const reset=page.locator('#pbtns button').filter({hasText:'重开'});
    await Promise.all([page.waitForEvent('domcontentloaded',{timeout:20000}),choose(reset)]);
    await until('重开清零',fresh,23000);
    assert.ok(last.points.five);assert.deepEqual(errors,[]);
    console.log(width+'×'+height,route,args.touch?'模拟触屏':'键鼠','接信街和风炉镇往返通过')
  }catch(e){
    console.error(phase,await read().catch(()=>last),errors);
    await snap('failure').catch(()=>{});throw e
  }finally{await ctx.close()}
}
(async()=>{
  const b=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{channel:'chrome'});
  try{await run(b)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
