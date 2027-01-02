// 副本里的界面单独一层，一秒画三十次，其余帧整张贴。血条、图标、小地图一帧要描四五百笔，场景照旧一秒六十次。
// 手指落下、松开，开关大地图当帧重画。拿不到画布时照旧直接画。
let khHudLayer=null,khHudRetry=0;
function khHudLayerDrop(){
  if(khHudLayer)khPilotFree(khHudLayer.cv);
  khHudLayer=null;khHudRetry=0
}
function khHudPaint(c,g,paint){
  if(g?.kind!=='dungeon'||!CV||FX.low||khQuality()===2||typeof document==='undefined'||NOW<khHudRetry){
    if(khHudLayer&&g?.kind!=='dungeon')khHudLayerDrop();
    return false
  }
  const d=Math.max(CV.width/CSSW,Math.min(window.devicePixelRatio||1,2)),w=Math.round(CSSW*d),h=Math.round(CSSH*d);
  if(!w||!h||w*h>2600000)return false;
  let L=khHudLayer;
  if(L&&(L.cv.width!==w||L.cv.height!==h||L.q.isContextLost?.())){khHudLayerDrop();L=null}
  if(!L){
    let cv=null,q=null;
    try{cv=mkCv(w,h);q=cv.getContext('2d')}catch{}
    if(!q){if(cv)khPilotFree(cv);khHudRetry=NOW+2;return false}
    L=khHudLayer={cv,q,at:-9,dt:0,key:''}
  }
  L.dt+=FDT;
  const key=[SCREEN,PT.size,!!HUD.mapBig,g.state,g.nid>0&&g.seed,HUD.down?.join()].join('|');
  if(L.g!==g||L.key!==key||NOW<L.at||NOW-L.at>=.03){
    const q=L.q,s=CSSH/LH*d,now=FDT;
    q.save();q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,w,h);q.setTransform(s,0,0,s,0,0);
    q.lineJoin=c.lineJoin;q.lineCap=c.lineCap;q.textBaseline=c.textBaseline;
    FDT=Math.min(.1,L.dt);
    try{paint(q)}finally{FDT=now;q.restore()}
    L.g=g;L.key=key;L.at=NOW;L.dt=0
  }
  c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';
  if(L.cv.width===c.canvas.width)c.drawImage(L.cv,0,0);
  else{c.imageSmoothingEnabled=true;c.imageSmoothingQuality='low';c.drawImage(L.cv,0,0,c.canvas.width,c.canvas.height)}
  c.restore();
  return true
}
