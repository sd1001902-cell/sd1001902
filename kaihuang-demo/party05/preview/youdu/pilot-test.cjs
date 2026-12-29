'use strict';
// node preview/youdu/pilot-test.cjs。只运行内存中的离线试玩，不读写发布包和角色存档。
const assert=require('node:assert/strict');
const {chromium}=require('playwright');

// 正常按 F 让试玩提供真实的角色外观与飞行画笔。采样时另给一份飞行状态和画布。
// 从同一次绘制先读翼面，再把两根支索和握杆分流到独立画布，最后读人物轮廓。
function testPage(){
  let html=require('./build.cjs')();
  function replace(from,to){
    const i=html.indexOf(from);
    assert.ok(i>=0&&i===html.lastIndexOf(from),'复核滑翔画笔 '+from);
    html=html.replace(from,()=>to);
  }
  replace('function paintPilot(c,p,a,x,y,t,z,dir){',
    'function paintPilot(c,p,a,x,y,t,z,dir,probe){\n'+
    'if(!probe)window.drawPilotSample=(ctx,b,z,d,t,s)=>{\n'+
    '  ctx.save();paintPilot(ctx,p,{b,vx:0,vy:0},0,0,t,z,d,s);ctx.restore();\n'+
    '};');
  // 展翼之初整张翼图都很淡。量测轮廓时只去掉淡入，仍按当前的伸展程度变形。
  replace('c.scale(width,height);c.globalAlpha*=open;',
    'c.scale(width,height);if(!probe)c.globalAlpha*=open;');
  replace('const g=brush.c,k=.95*FIG_K;',
    'const g=probe?probe.rail(brush.c):brush.c,k=.95*FIG_K;');
  replace('drawHuman(c,0,0,a.pilot,','if(probe)probe.split();drawHuman(c,0,0,a.pilot,');
  return html.replace('const startOnCloud=', 'const startOnCloud=true||');
}

function measure(){
  const scale=3,w=128*scale,h=160*scale,foot=155*scale,alpha=32;
  function layer(){
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    return canvas.getContext('2d',{willReadFrequently:true});
  }
  const c=layer(),rail=layer();
  const read=()=>c.getImageData(0,0,w,h).data;
  function clear(ctx){
    ctx.save();ctx.resetTransform();ctx.clearRect(0,0,w,h);ctx.restore();
  }
  c.setTransform(scale,0,0,scale,w/2,foot);
  let wing,lines,from,poses=0,anchors=0,minimum=Infinity;
  // 观测画笔实际用到的端点，避免在测试里重算倾角、掌心位置或角色缩放。
  const moveTo=rail.moveTo.bind(rail),lineTo=rail.lineTo.bind(rail);
  const project=(x,y)=>rail.getTransform().transformPoint(new DOMPoint(x,y));
  rail.moveTo=(x,y)=>{from=project(x,y);moveTo(x,y)};
  rail.lineTo=(x,y)=>{lines.push([from,project(x,y)]);lineTo(x,y)};
  const probe={
    split(){wing=read();clear(c)},
    rail(ctx){clear(rail);rail.setTransform(ctx.getTransform());return rail}
  };
  const pixel=(data,x,y)=>x>=0&&y>=0&&x<w&&y<h?data[(x+y*w)*4+3]:0;
  for(const bank of [-.45,-.2,0,.2,.45])
  for(const z of [.03,.07,.13,.19,.23,.28,.34,.55,.81,1])
  for(const dir of [-1,1])
  for(const t of [.33,2.1]){
    const check=(ok,msg)=>{
      if(!ok)throw Error(msg+' '+JSON.stringify({bank,z,dir,t}));
    };
    clear(c);wing=null;lines=[];
    window.drawPilotSample(c,bank,z,dir,t,probe);
    const body=read();
    check(wing&&lines.length===3,'未取得翼面、两根支索和握杆');
    let gap=Infinity;
    for(let x=0;x<w;x++){
      let top=h,bottom=-1;
      for(let i=x*4+3,y=0;y<h;i+=w*4,y++){
        if(wing[i]>=alpha)bottom=y;
        if(body[i]>=alpha)top=Math.min(top,y);
      }
      if(bottom>=0&&top<h)gap=Math.min(gap,top-bottom-1);
    }
    check(Number.isFinite(gap)&&gap>0,'翼身未分离或轮廓缺失');
    minimum=Math.min(minimum,gap/scale);
    const [a,b]=lines[2];
    const dx=b.x-a.x,dy=b.y-a.y;
    for(const [start,end] of lines.slice(0,2)){
      let attached=false;
      for(let u=-4;u<=4;u++)for(let v=-4;v<=4;v++){
        if(pixel(wing,Math.round(start.x)+u,Math.round(start.y)+v)>=alpha)attached=true;
      }
      check(attached,'支索悬空');
      const q=((end.x-a.x)*dx+(end.y-a.y)*dy)/(dx*dx+dy*dy);
      check(q>=0&&q<=1&&Math.hypot(end.x-a.x-q*dx,end.y-a.y-q*dy)<1,'支索脱离握杆');
      // 仅检查这名临时战士脚点上方 44 逻辑像素以外的头部，手套允许抓住横杆。
      const n=Math.ceil(Math.hypot(start.x-end.x,start.y-end.y));
      for(let j=0;j<=n;j++){
        const x=Math.round(start.x+(end.x-start.x)*j/n);
        const y=Math.round(start.y+(end.y-start.y)*j/n);
        if(y<foot-44*scale)check(pixel(body,x,y)<alpha,'支索中心线穿过头部');
      }
      anchors++;
    }
    poses++;
  }
  return {poses,anchors,minimum};
}

async function main(){
  const html=testPage();
  const browser=await chromium.launch({headless:true,
    ...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{channel:'chrome'})});
  try{
    const page=await browser.newPage({viewport:{width:1280,height:600},offline:true,serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message.slice(0,160)));
    await page.route('**/*',route=>route.abort());
    await page.setContent(html,{waitUntil:'load'});
    await page.waitForFunction(()=>window.youdu?.state().zone==='s10');
    await page.keyboard.press('f');
    await page.waitForFunction(()=>window.youdu.state().flying&&!!window.drawPilotSample);
    const result=await page.evaluate(measure);
    assert.deepEqual(errors,[]);
    assert.ok(!await page.evaluate(()=>window.youdu.state().fault));
    assert.equal(result.poses,200);assert.equal(result.anchors,400);
    console.log('临时战士 '+result.poses+' 组展翼姿态、'+result.anchors+' 处支索通过，最小翼身净距 '+
      result.minimum.toFixed(2)+' 逻辑像素。');
  }finally{await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1});
