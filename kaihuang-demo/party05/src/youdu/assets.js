// 按需解码幽都狱美术。路径由构建器转为 maps/ 下的内容指纹，进本不阻塞战斗。
const ydUrls={
 abyss:'@@base64(art/lands/youdu/abyss.webp)@@',
 hall:'@@base64(art/lands/youdu/hall.webp)@@',
 span:'@@base64(art/lands/youdu/span.webp)@@',
 gate:'@@base64(art/lands/youdu/gate.webp)@@',
 slate:'@@base64(art/lands/youdu/slate.webp)@@',
 dust:'@@base64(art/lands/youdu/dust.webp)@@',
 plague:'@@base64(art/lands/youdu/plague.webp)@@',
 court:'@@base64(art/lands/youdu/court.webp)@@',
 scroll:'@@base64(art/lands/youdu/scroll.webp)@@',
 relics:'@@base64(art/lands/youdu/relics.webp)@@',
 pen:'@@base64(art/lands/youdu/pen.webp)@@',
 pool:'@@base64(art/lands/youdu/pool.webp)@@',
 winch:'@@base64(art/lands/youdu/winch.webp)@@',
 nest:'@@base64(art/lands/youdu/nest.webp)@@',
 post:'@@base64(art/lands/youdu/post.webp)@@',
 raven:'@@base64(art/lands/youdu/raven.webp)@@',
 workshop:'@@base64(art/lands/youdu/workshop.webp)@@',
 dance:'@@base64(art/lands/youdu/dance.webp)@@',
 store:'@@base64(art/lands/youdu/store.webp)@@',
 dry:'@@base64(art/lands/youdu/dry.webp)@@',
 caravan:'@@base64(art/lands/youdu/caravan.webp)@@',
 banquet:'@@base64(art/lands/youdu/banquet.webp)@@'
};
const ydArt={},ydPending=new Map();
let ydNextLoad=0,ydRefreshAt=Infinity;
function ydLoadArt(){
 ydNextLoad=Infinity;
 if(typeof Image!=='function')return;
 for(const key of Object.keys(ydUrls)){
  if(ydArt[key]||ydPending.has(key))continue;
  const img=new Image();img.decoding='async';
  ydPending.set(key,img);
  const finish=ok=>{
   // 退本再进时，上一局尚未完成的请求不能回填本局。
   if(ydPending.get(key)!==img)return;
   ydPending.delete(key);
   if(!ok){ydNextLoad=Math.min(ydNextLoad,NOW+15);return}
   ydArt[key]=img;
   // 几张原画陆续解码时合并重绘。某张图长时间不响应也能恢复其他房间。
   if(ydTiles.size)ydRefreshAt=Math.min(ydRefreshAt,NOW+.75);
   if(key==='scroll'||key==='relics')ydRoomCache.clear();
   // 新地面晚于原画时，只重建使用过临时地面的房间。
   if(key==='slate')ydRoomCache.delete('gate');
   if(key==='dust')ydRoomCache.delete('court');
   if(key==='caravan')ydRoomCache.delete('banquet')
  };
  img.onload=()=>finish(img.naturalWidth>0&&img.naturalHeight>0);
  img.onerror=()=>finish(false);
  img.src=ydUrls[key]
 }
}
function ydReleaseArt(){
 if(SCENE.props?.at(-1)?.k==='ydDoor')SCENE.props.pop();
 ydDeckDrop();ydPending.clear();ydRoadStamps.clear();ydRoomCache.clear();
 for(const cv of ydTiles.values())cv.width=cv.height=1;
 ydTiles.clear();
 for(const k of Object.keys(ydArt))delete ydArt[k];
 ydNextLoad=0;ydRefreshAt=Infinity
}
function ydScene(g){
 const m=g.map;
 SCENE.kind='big';SCENE.key='big_youdu';SCENE.g=SCENE.tint=null;
 SCENE.tiles={};SCENE.props=[];
 SCENE.lim={x0:-m.w/2-150,x1:m.w/2+150,y0:-m.h/2-260,y1:m.h/2+160};
 ydLoadArt()
}
// 深井、桥面或门柱暂缺时，按寻路使用的房间和道路原样铺底，闸口随实际开关显示。
function ydBareGround(c,g){
 const z=VIEW.z,[X,Y]=W2S(0,0);
 c.save();c.fillStyle='#101523';c.fillRect(0,0,LW,LH);
 c.translate(X,Y);c.scale(z,z*KY);
 for(const [pad,color] of [[24,'#282832'],[13,'#8b785c'],[0,'#424551']]){
  ydDeckPath(c,pad);c.fillStyle=color;c.fill()
 }
 for(const {x,y,reg} of ydLocks){
  c.fillStyle=g.gates[reg]?'#81c7b9':'#d89158';
  if(reg===2)c.fillRect(x-8,y-194,16,388);
  else c.fillRect(x-194,y-8,388,16)
 }
 c.restore()
}
