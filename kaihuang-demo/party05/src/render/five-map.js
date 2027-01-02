// 五人本的地面、提示和地图都由当前这张新图画（live/ 和 preview/），这里只是渲染器的入口。
function sceneFiveMap(G) {twScene(G)}
function drawFiveGround(c,G) {if(G.tw)twGround(c,G)}
function fiveHint(c,G) {if(G.tw)twHint(c,G)}
// 右上角小地图一次要描三百来笔，一秒重画十次存成小图，其余时候整张贴。放大的那张照旧逐帧画。
let khFiveTile=null;
function khFiveTileDrop(){if(khFiveTile)khFiveTile.cv.width=khFiveTile.cv.height=1;khFiveTile=null}
function drawFiveMap(c,G,big) {
  if(!G.tw)return;
  const m=HUD.map,d=c===CX?PXS:c.getTransform?.().a,pad=14;
  if(big||!m||c!==CX&&c!==khHudLayer?.q||typeof document==='undefined'||NOW<khPilotRetry)return twMini(c,G,big);
  const x=Math.floor((m.x-pad)*d),y=Math.floor((m.y-pad)*d),w=Math.ceil((m.w+2*pad)*d)+1,h=Math.ceil((m.h+2*pad)*d)+1;
  let T=khFiveTile;
  if(!T||T.cv.width!==w||T.cv.height!==h||T.q.isContextLost?.()){
    khFiveTileDrop();
    const cv=mkCv(w,h),q=cv.getContext('2d');
    if(!q){khPilotRetry=NOW+1;return twMini(c,G,big)}
    T=khFiveTile={cv,q,at:-9}
  }
  if(T.g!==G||T.x!==x||T.y!==y||T.d!==d||T.room!==G.tw.where||NOW<T.at||NOW-T.at>=.1){
    const q=T.q;
    q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,w,h);q.setTransform(d,0,0,d,-x,-y);
    q.lineJoin=c.lineJoin;q.lineCap=c.lineCap;q.textBaseline=c.textBaseline;q.textAlign=c.textAlign;
    q.save();try{twMini(q,G,false)}finally{q.restore()}
    Object.assign(T,{g:G,x,y,d,room:G.tw.where,at:NOW})
  }
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(T.cv,x,y);c.restore()
}
