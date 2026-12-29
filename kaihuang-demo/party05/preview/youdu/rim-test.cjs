'use strict';
// node rim-test.cjs [--size 1280x600] [--shots dist/rim] [--file dist/youdu.html]
// node rim-test.cjs --detail --size 1712x1260  仅复核渔棚与接篮台东墙的四个近景
// 仅在浏览器内存中固定悬停位置。沿用试玩镜头、地块请求、景物排序和完整 HUD。
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {values:args}=require('node:util').parseArgs({options:{
  size:{type:'string',default:'1280x600'},file:{type:'string'},shots:{type:'string'},detail:{type:'boolean'}
}});
const [width,height]=args.size.split('x').map(Number);
assert.ok(Number.isInteger(width)&&Number.isInteger(height)&&width>height&&height>=320,'请用横屏尺寸，如 1280x600');
const file=path.resolve(args.file||path.join(__dirname,'dist/youdu.html'));
const dir=path.resolve(args.shots||path.join(__dirname,'dist/rim'));
const air=require('./airspace.cjs')();
// 两张局部实拍分别以渔夫和木桶、崖壁和降落圈对位。渔棚前还没借风，目标应为山口索架。
const hut=[['13-hut-front',-347,-38],['14-hut-roof',-258,-72]];
const east=[['15-east-cable',-2237,-79],['16-east-wall',-2350,-145]];
const points=[
  ['01-deck-north',-3370,-497],['02-deck-west',-3400,-263],
  ['03-deck-south',-2900,-241],['04-deck-east',-2660,-511],
  ['05-cliff',-2400,-134],['06-valley',-2050,-28],
  ['07-pass-north',-1160,-167],['08-pass-south',-1010,316],
  ['09-shore',-410,13],['10-lake-south',158,217],
  ['11-lake-east',395,66],['12-lake-north',395,-142]
];

function place([u,v]){
  const p=G.player,a=Ridge.Flight.data;
  p.px=p.x=u/.85;p.py=p.y=v/(.85*KY);
  a.vx=a.vy=0;a.auto=false;a.steer=true;a.trail=[];
  G.ridge.id=Ridge.QGeo.zone(p.x,p.y);
}
function frame(){
  const [x,y]=Ridge.Flight.focus(G.player.x,G.player.y);
  const u=CAM.x*.85,v=CAM.y*.85*KY,hw=LW*.425/VIEW.z,hh=LH*.425/VIEW.z;
  return {u,v,hw,hh,settled:Math.hypot(CAM.x-x,CAM.y-y)<1};
}
const source=fs.readFileSync(file,'utf8');
const hook='window.youdu=Object.freeze({state:Ridge.QL.inspect});';
assert.equal(source.split(hook).length,2,'请复核试玩入口');
const html=source.replace(hook,()=>hook+'window.rim={place:'+place.toString()+',frame:'+frame.toString()+'};');

// 依实际飞行视野检查应可见的地块，允许引擎回收已经离开镜头的原画。
function required({u,v,hw,hh}){
  const expected=['snow','massif'];
  for(const [key,x,y,w,h] of [['base',-3462,-661,864,402],
    ['pass',-1252,-133,864,486],['ice',-432,-243,864,486]]){
    if(u+hw>x&&u-hw<x+w&&v+hh>y&&v-hh<y+h)expected.push(key);
  }
  return expected;
}
async function capture(page,[name,u,v],up=true){
  assert.ok(air.contains(u,v,up),name+' 定点不在飞行带内');
  await page.evaluate(point=>window.rim.place(point),[u,v]);
  await page.waitForFunction(()=>window.rim.frame().settled);
  const view=await page.evaluate(()=>window.rim.frame());
  const tiles=required(view);
  await page.waitForFunction(keys=>keys.every(k=>window.youdu.state().tiles.includes(k)),tiles);
  await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));
  const state=await page.evaluate(()=>window.youdu.state());
  assert.ok(state.flying&&state.hover&&state.up===up&&state.screen==='play'&&!state.fault,name+' 飞行状态异常');
  assert.equal(state.step,up?'接篮台':'山口索架',name+' 飞行目标异常');
  assert.ok(Math.hypot(state.u-u,state.v-v)<.1,name+' 定点偏移');
  assert.ok(state.view==='standard'&&Math.abs(state.zoom-.535)<.001,name+' 镜头异常');
  for(const key of tiles)assert.ok(state.tiles.includes(key),name+' 缺地块 '+key);
  const png=await page.screenshot({path:path.join(dir,args.size+'-'+name+'.png')});
  console.log(name,u,v,state.airZone,tiles.join(','));
  return {png,view,state};
}
async function run(browser){
  fs.mkdirSync(dir,{recursive:true});
  const ctx=await browser.newContext({viewport:{width,height},offline:true,serviceWorkers:'block'});
  const url='https://youdu.test/rim.html',errors=[];
  await ctx.route('**/*',route=>{
    if(route.request().url()===url)return route.fulfill({body:html,contentType:'text/html;charset=utf-8'});
    errors.push('意外的资源请求 '+route.request().resourceType());return route.abort();
  });
  await ctx.routeWebSocket('**/*',ws=>{errors.push('意外的 WebSocket 请求');return ws.close()});
  const page=await ctx.newPage();
  page.setDefaultTimeout(10000);
  page.on('pageerror',e=>errors.push(e.message.slice(0,180)));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))});
  try{
    await page.goto(url+'#cloud',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.youdu?.state?.().screen==='play');
    await page.keyboard.press('f');
    await page.waitForFunction(()=>window.youdu.state().zoom<.536);
    for(const point of hut){
      await capture(page,point,false);
      assert.deepEqual(errors,[]);
    }
    await page.evaluate(()=>window.rim.place([-1160,-65]));
    await page.waitForFunction(()=>window.youdu.state().up);
    const upper=args.detail?east:[...points,...east];
    for(const point of upper){
      await capture(page,point);
      assert.deepEqual(errors,[]);
    }
    console.log(browser.version(),args.size,(hut.length+upper.length)+' 个定点通过',dir);
  }catch(e){
    console.error(errors,await page.evaluate(()=>window.youdu?.state?.()).catch(()=>null));
    throw e;
  }finally{await ctx.close()}
}
(async()=>{
  const browser=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{channel:'chrome'});
  try{await run(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
