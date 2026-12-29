'use strict';
// node air-play-test.cjs [--size 1643x914] [--shots 目录] [--file dist/youdu.html]
// 复现返程向南偏航。只读公开的 state()，不改坐标、时钟、控制状态或试玩代码。
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {pathToFileURL}=require('node:url'),{setTimeout:delay}=require('node:timers/promises');
const {chromium}=require('playwright');
const {values:args}=require('node:util').parseArgs({options:{
  file:{type:'string'},size:{type:'string',default:'1643x914'},shots:{type:'string'}
}});
const [width,height]=args.size.split('x').map(Number);
assert.ok(Number.isInteger(width)&&Number.isInteger(height)&&width>height&&height>=320,'请使用横屏尺寸，如 1280x600');
const file=path.resolve(args.file||path.join(__dirname,'dist/youdu.html'));
assert.ok(fs.existsSync(file),'请先构建独立试玩');
const url=pathToFileURL(file).href+'#cloud';
const shots=args.shots||fs.mkdtempSync(path.join(os.tmpdir(),'kh-air-'));
fs.mkdirSync(shots,{recursive:true});

async function run(browser){
  const ctx=await browser.newContext({viewport:{width,height},offline:true,serviceWorkers:'block',acceptDownloads:false});
  const requests=[],errors=[],failures=new Map();
  await ctx.route('**/*',r=>{
    const request=r.request();
    if(request.isNavigationRequest()&&request.url()===url.split('#')[0])return r.continue();
    requests.push(request.resourceType());
    return r.abort();
  });
  await ctx.routeWebSocket('**/*',ws=>{requests.push('websocket');return ws.close()});
  await ctx.addInitScript(()=>{
    const hits=[];
    Object.defineProperty(window,'__storageHits',{get:()=>hits.slice()});
    for(const [target,names] of [[window,['localStorage','sessionStorage','indexedDB','caches']],
        [document,['cookie']],[navigator,['storage']]])for(const name of names){
      const block=()=>{hits.push(name);throw Error('持久存储 '+name)};
      Object.defineProperty(target,name,{get:block,set:block});
    }
  });
  const page=await ctx.newPage(),keys=page.keyboard;
  page.on('pageerror',e=>errors.push(e.message.slice(0,150)));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,150))});
  const coords=s=>[s.u,s.v].map(n=>Math.round(n*10)/10);
  const near=(s,u,v)=>Math.hypot(s.u-u,s.v-v)<8;
  let last,phase='入场',count=0;
  // 保留每一类越界的首个坐标。即使旧版本越界，也继续验证能否跟风回家。
  function check(ok,msg){
    if(!ok&&!failures.has(msg))failures.set(msg,[phase,...coords(last)]);
  }
  async function read(){
    last=await page.evaluate(()=>window.youdu?.state?.());
    assert.deepEqual(errors,[]);
    if(!last)return;
    const {u,v,flying,canLand,airZone,fault}=last;
    assert.ok(!fault&&Number.isFinite(u)&&Number.isFinite(v),phase+' 状态异常');
    if(flying){
      count++;
      check(u>=-3410.01&&u<=395.01,'飞出东西边界');
      check(last.up||u>=-1280.01,'未借风穿过山口');
      if(u<=-2660)check(v>=-525.01&&v<=-234.99,'飞出接篮台南北边界');
      if(u>=0)check(v>=-205.01&&v<=225.01,'飞出冰镜湖南北边界');
      if(u> -2660&&u< -1280){
        const lane=-430+(u+3180)*365/2020;
        check(Math.abs(v-lane)<300,'偏出云谷');
      }
      check(airZone!=='云海'||!canLand,'云海出现可降落标志');
    }
    return last;
  }
  async function until(label,ready,ms=6000){
    phase=label;
    const end=Date.now()+ms;
    do{
      const s=await read();
      if(s&&ready(s))return s;
      await delay(45);
    }while(Date.now()<end);
    assert.fail(label+' 超时');
  }
  // 只取截图中小地图的地形区，跳过圆角、标题和外框。用离屏画布解码截图，
  // 既查人物的青色圆环，也查底图移动过头露出的整片 #304854 空白。
  async function checkMap(s,name){
    const k=Math.min(width/640,height/400),[x,y]=s.map;
    const clip={x:Math.round(x-45*k),y:Math.round(y-34*k),width:Math.floor(90*k),height:Math.floor(51*k)};
    const png=await page.screenshot({clip});
    const [ring,blank]=await page.evaluate(async bytes=>{
      const pic=await createImageBitmap(new Blob([new Uint8Array(bytes)],{type:'image/png'}));
      const {width:w,height:h}=pic,c=new OffscreenCanvas(w,h).getContext('2d');
      c.drawImage(pic,0,0);
      pic.close();
      const px=c.getImageData(0,0,w,h).data;
      let ring=0,blank=0;
      for(let i=0;i<px.length;i+=4){
        const r=px[i],g=px[i+1],b=px[i+2];
        if(Math.abs(r-74)<6&&Math.abs(g-239)<6&&Math.abs(b-219)<6)ring++;
        if(r===48&&g===72&&b===84)blank++;
      }
      return [ring,blank/(w*h)];
    },[...png]);
    check(ring>=2,name+' 小地图缺少玩家圆点');
    check(blank<.015,name+' 小地图地形留白 '+(blank*100).toFixed(1)+'%');
  }
  async function shot(name){
    const s=await read();
    console.log(name,coords(s),s.airZone||s.zone,s.step,s.canLand?'可降':'不可降');
    await page.screenshot({path:path.join(shots,args.size+'-'+name+'.png')});
    await checkMap(s,name);
  }
  // 持续推到边界，再多推几帧。松开后允许速度自然衰减，检查悬停不会自动续飞。
  async function steer(key,name,stop,edge=true){
    const from=await read();
    await keys.down(key);
    try{
      const since=Date.now();
      await until(name,s=>s.flying&&!s.auto&&stop(s,Date.now()-since),8500);
      if(edge){
        check(last.boundary,name+' 没有边界提示');
        if(name==='02-south'||name==='08-lake-north')await shot(name+'-held');
      }
    }finally{await keys.up(key)}
    await delay(840);
    const rest=await read();
    await delay(320);
    const s=await read();
    assert.ok(s.flying&&s.hover&&!s.auto&&s.visits===1,name+' 松手未悬停');
    check(Math.hypot(s.u-rest.u,s.v-rest.v)<2,name+' 悬停仍在漂移');
    const d={a:from.u-s.u,d:s.u-from.u,w:from.v-s.v,s:s.v-from.v};
    // 湖东尽头南边只有二十余单位，移动距离以能分辨按键方向为准。
    check(d[key]>8,name+' 未按方向移动');
    await shot(name);
  }
  const resume=async()=>{
    await keys.press('f');
    await until('重新跟风',s=>s.flying&&s.auto);
    await until('飞抵冰镜湖',s=>s.flying&&s.canLand&&near(s,0,42),50000);
  };
  try{
    console.log('Chrome',browser.version(),args.size,'截图目录',shots);
    await page.goto(url,{waitUntil:'domcontentloaded'});
    await until('冰镜湖',s=>s.screen==='play'&&s.zone==='s10'&&!s.visits&&!s.flying,20000);
    await keys.press('f');
    await until('正常通过升流',s=>s.flying&&s.auto&&s.up&&s.u< -1300,32000);
    await until('飞抵接篮台',s=>s.flying&&s.canLand&&near(s,-3180,-430),34000);
    await keys.press('Space');
    await until('落地',s=>s.zone==='s13'&&!s.flying&&s.visits===1);
    await shot('01-deck');
    await keys.press('f');
    await until('起飞返程',s=>s.flying&&s.auto);
    await steer('s','02-south',(_,ms)=>ms>3350);
    check(last.u< -2660&&!last.canLand&&last.airZone==='云海','南侧悬空应显示云海并禁止降落');
    await keys.press('Space');
    await delay(900);
    const rejected=await read();
    assert.ok(rejected.flying&&rejected.hover&&!rejected.canLand,'偏航误降');
    await steer('a','03-west',(_,ms)=>ms>2300);
    await steer('w','04-north',(_,ms)=>ms>3750);
    await steer('d','05-cloud',s=>s.u> -2150,false);
    check(last.airZone==='云海'&&!last.canLand,'云谷中央地点或落点错误');
    await resume();
    await steer('d','06-east',(_,ms)=>ms>2600);
    await steer('s','07-lake-south',(_,ms)=>ms>2350);
    await steer('w','08-lake-north',(_,ms)=>ms>3850);
    await resume();
    await keys.press('Space');
    await until('返程落地',s=>!s.flying&&s.zone==='s10'&&s.visits===1&&near(s,0,42));
    await shot('09-home');
    assert.deepEqual(requests,[]);
    assert.deepEqual(await page.evaluate(()=>window.__storageHits),[]);
    assert.deepEqual(errors,[]);
    console.log('空中采样',count,'到访',last.visits,'存储、网络尝试均为 0');
    assert.deepEqual(Object.fromEntries(failures),{},'偏航回归未通过');
  }catch(e){
    console.error(phase,last,Object.fromEntries(failures),{errors,requests});
    await page.screenshot({path:path.join(shots,args.size+'-failure.png')}).catch(()=>{});
    throw e;
  }finally{await ctx.close()}
}
(async()=>{
  const browser=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{channel:'chrome'});
  try{await run(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
