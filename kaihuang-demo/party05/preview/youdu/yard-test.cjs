'use strict';
// node yard-test.cjs [--size 1280x600] [--view standard|wide|close] [--case slope] [--shots dist/yard]
// 在离线单文件的内存副本中切换街镇、进度和镜头。换区后用真实按键与点地操作。
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {values:args}=require('node:util').parseArgs({options:{
  size:{type:'string',default:'1280x600'},view:{type:'string',default:'standard'},
  case:{type:'string'},shots:{type:'string'}
}});
const [width,height]=args.size.split('x').map(Number);
assert.ok(Number.isInteger(width)&&Number.isInteger(height)&&width>height&&height>=320,'请使用横屏尺寸');
const zoom={standard:.85,close:.95,wide:.68}[args.view];
assert.ok(zoom,'请使用 standard、wide 或 close');
const dir=path.resolve(args.shots||path.join(__dirname,'dist/yard'));
const source=fs.readFileSync(path.join(__dirname,'dist/youdu.html'),'utf8');
const expose='return {enter,gates,',start='window.youdu=Object.freeze';
for(const mark of [expose,start])assert.equal(source.split(mark).length,2,'请核对试玩入口 '+mark);
const html=source.replace(expose,'return {enter,gates,passage,CloudRun,art:id=>IMAGES[id]?.naturalWidth,')
  .replace(start,()=>'('+instrument.toString()+')();'+start);

function instrument(){
  const q=Ridge.QL,geo=Ridge.QGeo;
  let id,left,watch=false,samples,errors;
  async function visit([area,u,v,letter,view]){
    watch=false;id=area;left=Ridge.QLand.yards[id][1];
    khSampleSet(view);q.CloudRun.letter=letter;
    await q.passage(id,left+u,820+v);
    samples=[];errors=[];watch=true;
    return G.tick
  }
  function trace(){
    if(watch){
      const p=G.player,s=window.youdu.state();
      if(!s.free||s.fault||!geo.landing(p.x,p.y)||geo.zone(p.x,p.y)!==id||s.screen!=='play'||s.flying)
        errors.push([G.tick,s.u,s.v,s.zone,s.fault]);
      if(samples.at(-1)?.[0]!==G.tick)samples.push([G.tick,s.u-left,s.v-820]);
    }
    requestAnimationFrame(trace)
  }
  requestAnimationFrame(trace);
  function inspect(){
    const p=G.player,s=window.youdu.state(),[x,y]=W2S(p.x,p.y),m=HUD.map;
    // 取头、躯干和脚下三个点检查实心界面。坐骑两侧、文字、透明摇杆另看全屏截图。
    const conflict=[];
    for(const h of (s.ride?[67,39,0]:[47,23,0])){
      const b=y-h*VIEW.z;
      if(x<m.x+m.w&&x>m.x&&b>m.y&&b<m.y+m.h)conflict.push('小地图');
      if(HUD.btn.some(k=>Math.hypot(x-k.x,b-k.y)<k.r))conflict.push('技能盘');
      if(b<0||b>=LH||x<0||x>=LW)conflict.push('屏幕边缘');
    }
    return {...s,u:s.u-left,v:s.v-820,tick:G.tick,foot:[x,y],conflict:[...new Set(conflict)],
      hud:!!(HUD.mount?.r&&m.w&&HUD.track?.[0]?.txt&&HUD.track?.[1]?.txt),
      pixels:[CV.width,CV.height],art:q.art(id),errors,frames:samples.length}
  }
  window.yard={visit,inspect,points:()=>samples,
    pixel([u,v]){
      const [x,y]=W2S((left+u)/.85,(820+v)/(.85*KY));
      return [x*CSSW/LW,y*CSSH/LH]
    }}
}

async function run(browser){
  const ctx=await browser.newContext({viewport:{width,height},offline:true,serviceWorkers:'block'});
  const url='https://youdu.test/yard.html',errors=[],overlap=[];
  await ctx.route('**/*',r=>{
    if(r.request().url()===url)return r.fulfill({body:html,contentType:'text/html;charset=utf-8'});
    errors.push('外部请求 '+r.request().resourceType());return r.abort()
  });
  await ctx.routeWebSocket('**/*',ws=>{errors.push('WebSocket');return ws.close()});
  const page=await ctx.newPage();
  page.setDefaultTimeout(10000);
  page.on('pageerror',e=>errors.push(e.message.slice(0,180)));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))});
  const state=()=>page.evaluate(()=>window.yard.inspect());
  const file=name=>path.join(dir,[args.size,args.view,name].join('-')+'.png');
  let area,shots=0;
  async function visit(id,u,v,letter=3){
    area=id;
    const t=await page.evaluate(a=>window.yard.visit(a),[id,u,v,letter,args.view]);
    await page.waitForFunction(([t,z])=>{
      const s=window.yard.inspect();
      return s.tick>=t+9&&Math.abs(s.zoom-z)<.0008
    },[t,zoom]);
    const s=await state();
    assert.ok(!s.passing&&!s.ride&&s.zone===id&&s.letter===letter,'换区或初始状态错误');
    assert.ok(Math.hypot(s.u-u,s.v-v)<1,'换区落脚点偏移')
  }
  async function shot(name,ride){
    await page.waitForTimeout(230);
    const s=await state();
    await page.screenshot({path:file(name)});shots++;
    console.log(name,area,Math.round(s.u),Math.round(s.v),s.ride?'骑马':'步行',
      '屏幕脚点',s.foot.map(Math.round).join(','),'画布',s.pixels.join('×'),'原图宽',s.art,...s.conflict);
    assert.deepEqual(errors,[]);assert.deepEqual(s.errors,[]);
    assert.ok(!s.fault&&s.free&&s.hud&&s.zone===area&&s.step&&s.ride===ride,name+' 人物或界面异常');
    assert.ok(s.view===args.view&&Math.abs(s.zoom-zoom)<.001&&s.tiles.includes(area),name+' 镜头或地面异常');
    assert.ok(s.art>=864&&s.pixels[0]>=width&&s.pixels[1]>=height,name+' 地图或画布分辨率过低');
    if(s.conflict.length)overlap.push([name,...s.conflict]);
    return s
  }
  async function mount(ride){
    await page.keyboard.press('v');
    await page.waitForFunction(ride=>window.youdu.state().ride===ride,ride);
  }
  async function movingShot(name,key,ride){
    const a=await state();
    await page.keyboard.down(key);
    try{
      await page.waitForFunction(u=>Math.abs(window.yard.inspect().u-u)>14,a.u);
      const b=await shot(name,ride);
      await page.waitForFunction(u=>Math.abs(window.yard.inspect().u-u)>1,b.u);
    }finally{await page.keyboard.up(key)}
  }
  // 跑到墙根时保持按键，连续数帧不动才算被挡住。给定距离时取实际行进方向的投影。
  async function move(key,distance=0){
    const a=await state(),[dx,dy]={w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]}[key];
    await page.keyboard.down(key);
    try{
      await page.waitForFunction(({u,v,tick,dx,dy,distance})=>{
        const rows=window.yard.points(),p=rows.at(-1),prev=rows.at(-5);
        if(!p||!prev||p[0]<=tick)return false;
        const d=(p[1]-u)*dx+(p[2]-v)*dy;
        return distance?d>=distance:d>3&&prev[0]>tick&&Math.hypot(p[1]-prev[1],p[2]-prev[2])<.01
      },{u:a.u,v:a.v,tick:a.tick,dx,dy,distance},{timeout:5500})
    }finally{await page.keyboard.up(key)}
    const b=await state();
    assert.ok(b.free&&b.ride===a.ride&&!b.route&&b.zone===area,'手动行进异常');
    return b
  }
  const cases={
    async shop(){
      await visit('street',201,248,1);
      await move('w');await shot('01-shop-foot',false);
      await mount(true);await move('s',42);await move('a');
      await shot('02-street-west',true);
    },
    async tea(){
      await visit('street',575,215);
      await mount(true);await move('w');await shot('03-tea-ride',true);
      await mount(false);await move('s',40);await shot('04-tea-walk',false);
    },
    async slope(){
      await visit('street',742,136);
      await mount(true);await move('w');await shot('05-street-slope',true);
      await mount(false);await move('s',48);await shot('06-slope-return',false);
    },
    async fire(){
      await visit('forge',304,182,2);
      await move('w');await shot('07-fire-foot',false);
      await mount(true);await move('s',35);await move('a',48);await move('w');
      await shot('08-anvil-ride',true);
    },
    async sled(){
      await visit('forge',582,165);
      await mount(true);await move('s');
      const back=await shot('09-sled-back',true);
      assert.ok(back.v<204,'骑马穿过药橇后沿');
      const [x,y]=await page.evaluate(()=>window.yard.pixel([582,287]));
      await page.mouse.click(x,y);
      await page.waitForFunction(()=>window.youdu.state().route>0);
      await page.waitForFunction(()=>!window.youdu.state().route);
      const road=await page.evaluate(t=>window.yard.points().filter(p=>p[0]>t),back.tick);
      const front=await state();
      assert.ok(front.ride&&Math.hypot(front.u-582,front.v-287)<11,'未绕到橇前');
      assert.ok(road.some(([,u,v])=>(u<534||u>666)&&v>=210&&v<=245),'缺少绕行轨迹');
      await move('w');assert.ok((await shot('10-sled-front',true)).v>247,'骑马穿过药橇前沿');
      await mount(false);await move('s',38);await shot('11-sled-dismount',false);
    },
    async dog(){
      await visit('forge',650,180);
      await move('s');assert.ok((await shot('12-dog-back',false)).v<213,'穿过坐犬');
      await mount(true);await move('d',54);await move('s',70);await move('a',54);await move('w');
      await shot('13-dog-front',true);
    },
    async east(){
      await visit('forge',768,262);
      await mount(true);await move('d');await shot('14-forge-east',true);
      await mount(false);await move('a',75);await shot('15-forge-return',false);
    },
    async stride(){
      await visit('street',235,256,1);
      await movingShot('16-street-stride','d',false);
      await visit('forge',692,280);
      await mount(true);await movingShot('17-forge-gallop','a',true);
    },
    async wharf(){
      await visit('wharf',159,233);
      await move('w');await shot('18-drying-trays',false);
      await mount(true);await move('s',47);await move('a');await shot('19-lane',true);
      await visit('wharf',552,222);await mount(true);
      await move('s');await shot('20-rope-fence',true);
      await move('w');await shot('21-winch',true);
      await visit('wharf',696,235);await mount(true);await move('d');
      await shot('22-dock-edge',true);await mount(false);
      await movingShot('23-dock-return','a',false)
    }
  };
  try{
    fs.mkdirSync(dir,{recursive:true});
    await page.goto(url+'#cloud',{waitUntil:'domcontentloaded',timeout:35000});
    await page.waitForFunction(()=>window.youdu?.state().screen==='play');
    if(args.case)assert.ok(Object.hasOwn(cases,args.case),'请选择 '+Object.keys(cases).join('/'));
    for(const [id,test] of Object.entries(cases))if(!args.case||args.case===id)await test();
    assert.deepEqual(errors,[]);
    assert.deepEqual(overlap,[],'界面挡住人物，请看截图 '+JSON.stringify(overlap));
    console.log('街镇行进通过',browser.version(),args.size,args.view,shots,'张截图',dir)
  }catch(e){
    console.error(errors,await state().catch(()=>null));
    await page.screenshot({path:file('fault')}).catch(()=>{});
    throw e
  }finally{await ctx.close()}
}
(async()=>{
  const browser=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{channel:'chrome'});
  try{await run(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
