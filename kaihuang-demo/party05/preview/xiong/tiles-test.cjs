'use strict';
// node preview/xiong/tiles-test.cjs [xiong|jade|palace|liubo|liubo-full]
// 读各独立试玩的成品。只在内存副本的闭包末尾接入镜头探针，不写试玩、存档或地图文件。
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {readFileSync}=require('node:fs'),{join}=require('node:path');
const scenes={
 xiong:[9,6,1024,0],jade:[6,4,960,0],palace:[12,8,960,0],liubo:[6,4,960,15+24],
 'liubo-full':[10,7,960,45+38]
};

function audit(name,cols,rows,size){
 const tide=name.startsWith('liubo'),land=name==='xiong'?xiongLand:jadeLand;
 const overview=name==='xiong'?xiongArt:land.plan;
 const cv=document.createElement('canvas'),d=1.35;
 cv.width=Math.round(LW*d);cv.height=Math.round(LH*d);
 const c=cv.getContext('2d',{willReadFrequently:true}),draw=c.drawImage;
 c.scale(d,d);
 const images=new Set(),count=cols*rows,grid=XW/cols;
 let calls=0,frames=0;
 c.drawImage=function(im,...args){
   if(im===overview||tide&&im instanceof HTMLImageElement&&im.naturalWidth===cols*160&&im.naturalHeight===rows*160)
     throw Error('战斗地表调用了总览图');
   if(im instanceof HTMLImageElement&&args.length===4){
     if(!im.complete||im.naturalWidth!==size||im.naturalHeight!==size)throw Error('原始分片尚未就绪或尺寸错误');
     images.add(im);calls++
   }
   return draw.call(this,im,...args)
 };
 // 故意在同一帧内跳跃到远端，不能依靠慢走的预取时间。回跳时必须复用已经创建的原片。
 function jump(i,z,t,edge,x=i%cols,y=Math.floor(i/cols)){
   const p=edge?0:.5;
   const ox=LW/2-(x+p)*grid*z+.31,oy=LH/2-(y+p)*grid*z-.26;
   const before=calls;
   c.clearRect(0,0,LW,LH);
   land.draw(c,tide?{...G,t}:G,ox,oy,z,t);
   if(calls===before)throw Error('缺失地表 '+i);
   const pixels=c.getImageData((cv.width>>1)-6,(cv.height>>1)-6,12,12).data;
   for(let k=3;k<pixels.length;k+=4)if(pixels[k]<255)throw Error('地表出现透明像素 '+i+' @ '+t);
   frames++
 }
 for(const t of tide?[0,12,24]:[0]){
   for(let n=0;n<count;n++){
     const i=n%2?count-1-(n>>1):n>>1;
     jump(i,n%2?.68:.95,t,false);
     if(i%cols&&i>=cols)jump(i,.85,t,true)
   }
   jump(0,.85,t,false);
   for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++)
     if(x===0||y===0||x===cols||y===rows)jump('外沿',.85,t,true,x,y)
 }
 return {frames,calls,images:images.size}
}

async function test(browser,name){
 const [cols,rows,size,extra]=scenes[name],errors=[];
 const file=join(__dirname,'..',name,'dist',name.replace('-full','')+'.html');
 const html=readFileSync(file,'utf8'),end='/* party05-end */';
 assert.ok(html.includes(end),'缺少试玩接入点');
 const probe='window.tileCheck={ready:()=>G?.tw&&G.state==="play"&&G.t>0,run:'+audit.toString()+'};';
 const p=await browser.newPage({viewport:{width:1140,height:540},hasTouch:true});
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('意外联网')});
 try{
   await p.setContent(html.replace(end,()=>probe+end));
   await p.waitForFunction(()=>window.tileCheck?.ready()||document.body.innerText.includes('启动失败'));
   const result=await p.evaluate(args=>{
     if(!window.tileCheck.ready())throw Error(document.body.innerText.slice(-150));
     return window.tileCheck.run(...args)
   },[name,cols,rows,size]);
   assert.equal(result.images,cols*rows+extra,name+' 分片缺失或反复创建');
   assert.deepEqual(errors,[]);
   console.log(name,'启动通过，'+result.frames+' 次切镜，'+result.images+' 张原片，'+result.calls+' 次绘制，未调用缩图，交界未漏底')
 }finally{await p.close()}
}

(async()=>{
 const targets=process.argv.slice(2);
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{for(const name of targets.length?targets:Object.keys(scenes))await test(browser,name)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
