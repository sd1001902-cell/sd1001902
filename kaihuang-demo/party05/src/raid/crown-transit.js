/* 王庭通行。搬运只在两端各一次，路途中只走载具时钟，不能让角色在河上触发巡逻队。
   存档仍用首领进度和原来的复活点。这里不发击杀、不结算、不写周进度。 */
function crownTransitClear(g){
  const i=g.input;
  i.press.length=0;i.hold?.fill(0);
  i.pull=i.target=i.cycle=i.pot=i.ntPullId=i.mx=i.my=0;i.ftarget=-1;
  g.ntRoute=null;
}
function crownTransitStart(g,dest){
  const lift=dest.id===4;
  crownTransitClear(g);
  g.crownTransfer={dest,dir:dest.id===2?-1:1,lift,frame:0,t:0,duration:lift?6.8:9.8,arrived:false};
  return true;
}
// 幽都狱已靠步行通过闸口，演出期间保留站位和余下路点。天倾墟在靠岸时才迁队。
function raidTripStart(g,kind,dest){
  if(g.crownTransfer||g.state!=='play'||!g.player.alive||g.seal||raidFighting(g))return false;
  const from=g.map.regions[dest.id-2];
  crownTransitClear(g);
  g.crownTransfer={kind,from,dest,frame:0,t:0,duration:kind==='prison'?3.8:6.8,arrived:false};
  return true;
}
function crownTransitTick(g){
  const tr=g.crownTransfer;
  if(!tr)return false;
  if(g.state!=='play'){g.crownTransfer=null;return false}
  crownTransitClear(g);
  tr.t=++tr.frame*TICK;
  // 岸上拱门遮住镜头时只移动一次；复用原入口，目标翼已打过第一位首领时从中点上岸。
  if(!tr.arrived&&tr.t>=tr.duration-.52){
    tr.arrived=true;
    if(tr.kind==='prison')return true;
    const cloud=tr.kind==='cloud';
    if(cloud)khLandArrive(g,tr.dest);
    else ntArrive(g,tr.dest);
    if(typeof CAM!=='undefined'&&typeof G!=='undefined'&&g===G){
      CAM.x=g.player.x;CAM.y=g.player.y-(cloud?60:80);
      if(cloud)sfx('open');
      fxReset();
    }
  }
  if(tr.t>=tr.duration-1e-6)g.crownTransfer=null;
  return true;
}
function crownBridgeOpen(g){
  return g.ntLower!=null&&g.t-g.ntLower>=1.8-1e-6;
}
function crownBridgeFollow(g,u,L){
  const d=g.map.decks[1];
  if(!crownBridgeOpen(g)||L.x<d.x0||L.x>d.x1||L.y>0||g.seal||raidFighting(g))return false;
  if(L.moving&&Math.abs(dcos(L.face))>.25)g.r3.head=L.face;
  const dir=dcos(g.r3.head||0)<0?-1:1;
  const i=g.party.filter(v=>v!==L&&v.alive&&!(v.swal>0)).indexOf(u);
  if(i<0)return false;
  const x=L.x-dir*(76+72*Math.floor(i/2));
  const y=d.y+clamp(L.y-d.y,-67,67)+(i%2?55:-55);
  if(len2(x-u.x,y-u.y)>26)navTo(g,u,x,y,10);
  return true;
}
