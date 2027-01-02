// 右上角的实时帧数（用户 2027-01-02 要的）。点一下展开，写清手机给多少帧、每帧花多少毫秒、为什么被限。
// 手机发热或开低电量模式时，系统自己会把网页限到三十帧，游戏改不了，只能在这里写明。
const khRate={t:0,raf:0,paint:0,cpu:0,draw:0,fps:0,sys:0,ms:0,dms:0,rest:0,open:false,was:false};
const khRateClock=()=>typeof performance==='undefined'?0:performance.now();
const khRateOn=()=>SAVE.set.fps!==0;
// 每次刷新记一笔。切到别的页面、卡住半秒以上都从头数，不把停顿算成低帧。
function khRateBeat(now){
  const r=khRate,on=SCREEN==='play'&&!!G&&!PAUSED;
  if(!on||!r.was||now<r.t||now-r.last>500){r.was=on;r.t=now;r.raf=r.paint=r.cpu=r.draw=0;r.last=now;return}
  r.last=now;r.raf++;
  const span=now-r.t;
  if(span<500)return;
  const k=r.fps?.5:1,mix=(a,b)=>a+(b-a)*k;
  r.fps=mix(r.fps,r.paint*1000/span);r.sys=mix(r.sys,r.raf*1000/span);
  r.ms=mix(r.ms,r.cpu/Math.max(1,r.raf));r.dms=mix(r.dms,r.draw/Math.max(1,r.paint));
  r.t=now;r.raf=r.paint=r.cpu=r.draw=0
}
// 帧数低的时候写原因。程序自己不忙、刷新却稳稳停在三十次，就是手机限的。不在三十上，就是显卡贴不过来。
function khRateWhy(){
  const r=khRate,light=r.ms+r.dms<20;
  if(light&&r.sys>27&&r.sys<33)return '手机太热或开了低电量，系统只给 30 帧';
  if(light&&r.sys&&r.sys<50)return '显卡画不过来，只刷出 '+Math.round(r.sys)+' 帧';
  if(khQuality()===2)return '画质选了省电，最多 30 帧';
  if(r.rest)return r.rest===2?'一分钟没碰屏幕，先画 15 帧':'野外没在操作，先画 30 帧省电';
  if(FX.low||khSamplePerf.mode&&khSamplePerf.step===3)return '画面太重，自动降到 30 帧';
  return r.fps&&r.fps<50?'手机画不过来，每帧要 '+(r.ms+r.dms).toFixed(0)+' 毫秒':'正常'
}
function khRateBox(){
  const m=HUD.menu,pvp=G?.kind==='bg'||G?.kind==='arena';
  return {x:m.x,y:m.y+(pvp?43:27)}
}
function khRateTap(x,y){
  if(!khRateOn()||!HUD.menu)return false;
  const b=khRateBox();
  if(Math.abs(x-b.x)>24||y<b.y-7||y>b.y+13)return false;
  khRate.open=!khRate.open;sfx('click',.5);return true
}
function khRateDraw(c){
  if(!khRateOn()||!HUD.menu||SCREEN!=='play'||!khRate.fps)return;
  const r=khRate,b=khRateBox(),n=Math.min(Math.round(r.fps),120),col=n>=50?'#b9dfae':n>=38?'#ffd77d':'#ff9a7c';
  txt(c,n+' 帧',b.x,b.y+4,'600 10.5px '+FONTN,col,'center',2.5);
  if(!r.open)return;
  const rows=[['手机给',Math.round(r.sys)+' 帧'],['战斗计算',r.ms.toFixed(1)+' 毫秒'],['画一帧',r.dms.toFixed(1)+' 毫秒'],
    ['清晰度',(CV.width/CSSW).toFixed(2)+' 倍 · '+['自动','正常','省电'][khQuality()]]],why=khRateWhy();
  c.font='10px '+FONT;
  const w=Math.max(132,c.measureText(why).width+16),left=HUD.map&&!HUD.mapBig?Math.min(HUD.map.x,b.x-24):b.x-24,x=left-w-6,y=62,h=rows.length*14+24;
  rr(c,x,y,w,h,5);c.fillStyle='rgba(14,13,12,.9)';c.fill();c.lineWidth=1;c.strokeStyle='rgba(214,190,140,.5)';c.stroke();
  rows.forEach(([k,v],i)=>{
    txt(c,k,x+8,y+14+i*14,'10px '+FONT,'#b9ab8e','left',2);txt(c,v,x+w-8,y+14+i*14,'600 10px '+FONTN,'#f1e6cd','right',2)
  });
  txt(c,why,x+8,y+h-8,'10px '+FONT,why==='正常'?'#b9dfae':'#ffd77d','left',2)
}
