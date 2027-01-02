/* 永夜王庭。boss 次序仍按周记录存，通路、合流和复活点由未击杀的首领推算。 */
function ntGateOpen(g,gate) {
  return gate.r===4 ? ntRegionOpen(g,4) : !!g.gates[gate.r];
}
function ntRegionOpen(g,id){
  return id===1||!!g.gates[1]&&(id!==4||!!g.gates[2]&&!!g.gates[3]);
}
function ntUnlocked(g,e){
  const a=e.arena;
  return !a||ntRegionOpen(g,a.reg)&&!g.bossU.some(b=>b.alive&&b.arena.reg===a.reg&&b.arena.o<a.o);
}
function ntGateText(g,id){
  if(id===1)return '集市开放 · 向北去酒庄，向东进军营';
  if(id===4)return '永夜散尽 · 王庭重见晨光';
  if(g.crown)return g.gates[2]&&g.gates[3]?'双翼已清 · 升降台通往王宫':'渡船已到 · 前往'+(id===2?'东翼军营':'西翼内庭');
  if(g.gates[2]&&g.gates[3])return '双翼已清 · 可走近路直达王宫';
  return '近路已开 · 前往'+(id===2?'东翼军营':'西翼内庭');
}
// 直达门或最短开放路径上的首道门。角色和目标之间不再假设区域编号顺次相邻。
function ntFirstGate(g,from,to){
  if(from===to)return null;
  const q=[{id:from,first:null}];
  let mask=1<<from;
  for(const cur of q)for(const w of g.map.walls){
    const v=w.gate;if(!v||!v.link.includes(cur.id)||!ntGateOpen(g,v))continue;
    const id=v.link[0]===cur.id?v.link[1]:v.link[0];
    if(id===to)return cur.first||w;
    if(mask&(1<<id))continue;
    mask|=1<<id;q.push({id,first:cur.first||w});
  }
  return null;
}
function ntCheckPoint(g,reg){
  const next=g.bossU.find(b=>b.alive&&b.arena.reg===reg.id);
  if(reg.id===1&&g.gates[1])return g.map.fork;
  if(next&&next.arena!==g.map.arenas.find(a=>a.reg===reg.id))return reg.mid;
  return reg.cp;
}
function ntMoveParty(g,r,cp){
  const [x,y]=cp;
  g.region=r;g.stage.n=r.n;g.door={x,y};
  g.r3.head=r.id===2?-Math.PI/2:0;
  g.party.forEach((u,i)=>{
    u.x=u.px=x+(i%5-2)*48;u.y=u.py=y+(Math.floor(i/5)-.5)*55;
    u.face=g.r3.head;u.mx=u.my=u.target=u.ftarget=0;u.chase=u.queue=u.dash=null;
    if(u.ai){u.ai.walkIn=u.ai.goal=null}
    if(u.pet){u.pet.x=u.pet.px=u.x;u.pet.y=u.pet.py=u.y}
  });
}
function ntResume(g,done=[]){
  // 保持首领和召唤物编号稳定。前一个首领已击杀时，沿途卫兵不再堵复活点。
  for(const e of g.units)if(e.pk&&g.map.arenas.some(a=>a.reg===e.pk.reg&&a.o>e.pk.o&&done.includes(a.boss)))e.alive=false;
  let r=g.map.regions.find(q=>!g.gates[q.id]);
  // 先打东翼并停在骑士之后时，续打教堂。未动过的双翼仍可从前庭选择。
  if(r?.id===2&&!g.gates[3]&&g.bossU.some(b=>b.mob==='nt_count')){
    r=g.map.regions[g.bossU.some(b=>b.mob==='nt_rider')?0:2];
  }
  if(r)ntMoveParty(g,r,ntCheckPoint(g,r));
}
// 附近首领和战斗始终优先，传送只在该翼完成并脱战后可用，不能用来跳过首领。
function ntShortcut(g){
  if(!g||g.dgId!=='night'||g.crownTransfer||g.state!=='play'||g.seal||!g.player.alive||raidFighting(g)||g.gates[4])return null;
  const id=g.region.id;
  if(id===2||id===3){
    if(!g.gates[id])return null;
    return g.map.regions[(g.gates[2]&&g.gates[3]?4:5-id)-1];
  }
  if(id===1&&g.gates[1]&&g.gates[2]&&g.gates[3])return g.map.regions[3];
  return null;
}
function ntTravel(g,dest){
  if(!dest||dest!==ntShortcut(g)||g.party.some(u=>!u.alive))return false;
  if(g.crown)return crownTransitStart(g,dest);
  return ntArrive(g,dest);
}
function ntArrive(g,dest){
  ntMoveParty(g,dest,ntCheckPoint(g,dest));
  g.ntRoute=null;g.input.pull=0;g.input.target=0;g.proj.length=g.zones.length=g.traps.length=g.fz.length=0;
  ntDistrictTick(g,0);
  return true;
}
// 凹弯不能按无限延伸的半平面裁剪。奇偶规则判内外，有限边段的最近距离给脚圈和封印提示共用。
function ntRiderGap(a,x,y){
  x-=a.x;y-=a.y;
  let inside=false,d2=Infinity;
  for(const e of a.edges){
    if((e.y>y)!==(e.v>y)&&x<e.x+(y-e.y)*(e.u-e.x)/(e.v-e.y))inside=!inside;
    const rx=x-e.x,ry=y-e.y,k=clamp(ry*e.nx-rx*e.ny,0,e.d);
    const dx=rx+k*e.ny,dy=ry-k*e.nx;
    d2=Math.min(d2,dx*dx+dy*dy);
  }
  return (inside!==!!a.wet?1:-1)*Math.sqrt(d2);
}
// 单位方向射线与各段向可走侧平移 r 后的线、端点圆求第一次接触。
// 即使终点又在场内（冲刺横穿凹口）也只能到第一面墙。法线给短距离贴边走用。
function ntRiderHit(a,x,y,dx,dy,r,limit,hit){
  x-=a.x;y-=a.y;
  for(const e of a.edges){
    const rx=x-e.x,ry=y-e.y,dot=dx*e.nx+dy*e.ny;
    if(dot>1e-10){
      const t=(-rx*e.nx-ry*e.ny-r)/dot;
      if(t>=-1e-5&&t<limit){
        const k=(ry+t*dy)*e.nx-(rx+t*dx)*e.ny;
        if(k>=-1e-7&&k<=e.d+1e-7){
          limit=Math.max(0,t);
          if(hit){hit.nx=e.nx;hit.ny=e.ny}
        }
      }
    }
    if(!r)continue;
    const b=rx*dx+ry*dy;
    if(b>=0||-b-r>=limit)continue;
    const cross=rx*dy-ry*dx,h=r*r-cross*cross;
    if(h<=1e-9)continue;
    const t=-b-Math.sqrt(h);
    if(t<-1e-5||t>=limit)continue;
    limit=Math.max(0,t);
    if(hit){hit.nx=-(rx+t*dx)/r;hit.ny=-(ry+t*dy)/r}
  }
  return limit;
}
function ntRiderClear(a,x,y,tx,ty,r){
  const dx=tx-x,dy=ty-y,d=len2(dx,dy);
  return d<1e-6||ntRiderHit(a,x,y,dx/d,dy/d,r,d)>=d-1e-6;
}
function ntRiderClip(a,u,r){
  let x=u.px,y=u.py;
  const moving=x!==undefined&&y!==undefined&&ntRiderGap(a,x,y)>=r-1e-6;
  if(!moving){
    if(ntRiderGap(a,u.x,u.y)>=r-1e-6)return u;
    // 站位候选点和开战时拉进场的队员没有可用的起点，从演武场中心投射。
    x=a.x;y=a.projectY??a.y;
  }
  const vx=u.x-x,vy=u.y-y,d=len2(vx,vy);
  if(!d)return u;
  const dx=vx/d,dy=vy/d,hit={};
  const t=ntRiderHit(a,x,y,dx,dy,r,d,hit);
  if(t===d)return u;
  u.x=x+dx*t;u.y=y+dy*t;
  if(!moving||u.dash||d>20){
    if(moving&&u.dash)u.dash=null;
    return u;
  }
  // 短步保留切向分量，再扫一次，不能从第二条边切出。直顶凹角的 AI 往开阔侧绕。
  let k=dy*hit.nx-dx*hit.ny;
  if(u.kind==='bot'&&Math.abs(k)<.25)k=(a.y-u.y)*hit.nx>(a.x-u.x)*hit.ny ? .25 : -.25;
  const sx=-Math.sign(k)*hit.ny,sy=Math.sign(k)*hit.nx;
  const slide=ntRiderHit(a,u.x,u.y,sx,sy,r,(d-t)*Math.abs(k));
  u.x+=sx*slide;u.y+=sy*slide;
  return u;
}
// (-146,53) 到本场每条边的内侧半平面都留有 113 以上余量，
// 即便骑士的脚圈也能从任意位置直达。只在被凹角挡住时向这里缩短路标。
function ntRiderPath(a,u,x,y){
  const r=u.r;
  if(ntRiderClear(a,u.x,u.y,x,y,r))return null;
  const cx=a.x+(a.navPivot?.[0]??-146),cy=a.y+(a.navPivot?.[1]??53);
  let lo=0,hi=1;
  for(let i=0;i<6;i++){
    const t=(lo+hi)/2;
    if(ntRiderClear(a,u.x,u.y,lerp(cx,x,t),lerp(cy,y,t),r))lo=t;
    else hi=t;
  }
  return [lerp(cx,x,lo*.92),lerp(cy,y,lo*.92)];
}
function ntWaterNear(w,u,x,y){
  return Math.max(u.y,y)>=w.y+300-u.r&&Math.max(u.x,x)>=w.x-558-u.r&&Math.min(u.x,x)<=w.x+583+u.r;
}
// 岸线从东到西单调。沿 x 不变的方向能上岸的地点直接接入主路，
// 在向南收窄的两侧先走到相应岸角。看得见对岸路标时不必再走自己的。
function ntWaterPath(w,u,x,y){
  const r=u.r;
  if(!ntWaterNear(w,u,x,y)||ntRiderClear(w,u.x,u.y,x,y,r))return null;
  const north=w.y+246-r;
  // navTo 离路标 8 以内就会停步。向内侧多验 12，保证提前转弯也不会被岸角挡住。
  const exit=(px,py)=>{
    const side=px<w.x?-1:1;
    if(ntRiderClear(w,px,py,px-side*12,north,r))return px;
    // 按斜岸延长线计算主路上的安全拐点，宽脚圈也留出同样的停步空间。
    const e=w.edges[side<0?w.edges.length-3:w.edges.length-1];
    return w.x+(e.h-r-12-e.ny*(north-w.y))/e.nx;
  };
  const tx=exit(x,y);
  if(ntRiderClear(w,u.x,u.y,tx,north,r))return [tx,north];
  return [exit(u.x,u.y),north];
}
// 法线指向封场外。画线、人物半径、冲撞终点和 AI 候选点全部读同一组边。
function ntRoomHas(a,x,y,pad=0){
  if(a.concave)return ntRiderGap(a,x,y)>=pad-1e-6;
  const dx=x-a.x,dy=y-a.y;
  for(const e of a.edges)if(e.nx*dx+e.ny*dy>e.h-pad+1e-6)return false;
  return true;
}
function ntRoomClip(a,u,pad=0){
  if(a.concave)return ntRiderClip(a,u,pad);
  const dx=u.x-a.x,dy=u.y-a.y;
  let k=1;
  for(const e of a.edges){
    const dot=e.nx*dx+e.ny*dy;
    if(dot>e.h-pad)k=Math.min(k,(e.h-pad)/dot);
  }
  if(k<1){u.x=a.x+dx*k;u.y=a.y+dy*k}
  return u;
}
function ntRoomRay(a,x,y,t,pad=0){
  const dx=dcos(t),dy=dsin(t);
  if(a.concave){
    if(!ntRoomHas(a,x,y,pad))return 0;
    const d=len2(dx,dy);
    return ntRiderHit(a,x,y,dx/d,dy/d,pad,Infinity);
  }
  let limit=Infinity;
  for(const e of a.edges){
    const dd=e.nx*dx+e.ny*dy;
    if(dd>1e-6)limit=Math.min(limit,(e.h-pad-(x-a.x)*e.nx-(y-a.y)*e.ny)/dd);
  }
  return Math.max(0,limit);
}
// 桥头外宽内窄，避免侧面撞入桥时瞬移。屋顶的吊桥由伪王死亡触发放下。
function ntSpan(d,x){
  const k=(d.dome?x-d.x0:Math.min(x-d.x0,d.x1-x))/d.ramp;
  return d.half+Math.max(0,1-k)*(1120-d.half);
}
// 落点沿法线贴住中岛。与首领场地互不重叠，冲锋、闪现和队形落点也走同一约束。
function ntIslandBound(g,u){
  for(const p of g.map.islands){
    const dx=u.x-p.x,dy=u.y-p.y,r=p.r+u.r;
    if(dx*dx+dy*dy>=r*r)continue;
    let a=datan2(dy,dx);
    // 战斗追击向圆心正撞时，给非玩家单位一个切向分量，避免反复撞在同一个点。
    if(u.team!==undefined&&u!==g.player&&u.px!==undefined){
      const vx=u.x-u.px,vy=u.y-u.py,speed=len2(vx,vy);
      if(speed>0&&speed<30&&Math.abs(dx*vy-dy*vx)<speed*r*.22)a+=speed/r*.3;
    }
    u.x=p.x+dcos(a)*(r+.03);u.y=p.y+dsin(a)*(r+.03);
  }
}
function ntIslandPath(g,u,x,y){
  const dx=x-u.x,dy=y-u.y,dd=dx*dx+dy*dy;
  if(dd<1)return null;
  for(const p of g.map.islands){
    const r=p.r+u.r,ox=p.x-u.x,oy=p.y-u.y;
    const t=clamp((ox*dx+oy*dy)/dd,0,1);
    if(t<=0||len2(ox-t*dx,oy-t*dy)>=r-.1)continue;
    // 走圆弧上的下一个点，目标偏向哪条路就绕哪侧。两侧等距取固定方向。
    const side=ox*dy-oy*dx>=0?-1:1;
    const a=datan2(-oy,-ox)+side*.39;
    return [p.x+dcos(a)*(r+23),p.y+dsin(a)*(r+23)];
  }
  return null;
}
function ntDeckBound(g,u){
  const d=g.map.decks[u.x<0?0:1];
  if(u.x<d.x0||(u.y<0)!==(d.y<0))return;
  const dy=u.y-d.y,distY=Math.abs(dy)+u.r;
  if(d.dome){
    // 穹顶外缘下方是深渊。西侧仅留桥口，斜着出场时沿边缘贴行，不能跳到桥面。
    if(u.team===0&&(g.crown?!crownBridgeOpen(g):g.bossU.some(e=>e.alive&&e.mob==='nt_king')))u.x=Math.min(u.x,d.x0+90-u.r);
    if(g.crown&&u.x>=4610&&crownOnLedge(g)){
      if(u.id!==g.crownClimb.id){
        ntRiderClip(crownBreach(g)?.breakAt?CROWN_BROKEN:CROWN_LANDING,u,u.r);
        if(u.team!==1)crownColumnClip(g,u,u.r);
      }
      return;
    }
    if(u.px>=d.x1&&distY>d.half)u.x=Math.max(d.x1,u.x);
    if(u.x>=d.x1){
      const a=d.dome,dx=u.x-a.x,n=len2(dx/(a.w-u.r),dy/(a.h-u.r));
      if(n>1){u.x=a.x+dx/n;u.y=d.y+dy/n}
      return;
    }
  }
  if(u.x>d.x1)return;
  if(distY>ntSpan(d,u.x)){
    const room=d.ramp*clamp((1120-distY)/(1120-d.half),0,1);
    if(u.x<d.x0+d.ramp||u.px<d.x0+d.ramp)u.x=Math.min(u.x,d.x0+room);
    else if(!d.dome&&(u.x>d.x1-d.ramp||u.px>d.x1-d.ramp))u.x=Math.max(u.x,d.x1-room);
    const h=ntSpan(d,u.x)-u.r;
    u.y=d.y+clamp(dy,-h,h);
  }
}
// 马厩背靠东翼北墙，只有东西两侧和朝演武场的前沿需要挡人。两侧通道不占用王宫门。
const NT_STABLE_WALL={left:1530,right:2670,front:531};
function ntStableBound(u){
  if(u.y<0)return;
  const wall=NT_STABLE_WALL,l=wall.left-u.r,r=wall.right+u.r,b=wall.front+u.r;
  if(u.y>=b||u.x<=l||u.x>=r)return;
  // 跨角时选距当前落点最近的边，贴墙走不改变切向分量。
  const dx=Math.min(u.x-l,r-u.x);
  if(b-u.y<=dx)u.y=b;
  else u.x=u.x<(l+r)/2?l:r;
}
function ntStablePath(u,x,y){
  if(u.y<0||y<0)return null;
  const wall=NT_STABLE_WALL,l=wall.left-u.r,r=wall.right+u.r,b=wall.front+u.r;
  if(Math.min(y,u.y)>=b||Math.max(x,u.x)<=l||Math.min(x,u.x)>=r)return null;
  // 检查直线在建筑宽度内的最低 y 值。若被挡，先绕到南侧可见的檐角。
  const dx=x-u.x;
  if(!dx)return null;
  const edge=(y-u.y)*dx<0?r:l;
  if(u.y+(y-u.y)*clamp((edge-u.x)/dx,0,1)>=b-.01)return null;
  const left=u.y<b?u.x<=l:x<=l;
  return [left?l-18:r+18,b+20]
}
// 位移技能的一帧可能越过整座中岛或桥口。沿原轨迹检查与慢走相同的地形，
// 只截到第一个碰撞点。没有上帧坐标的候选站位、换人时的整队传送不做扫掠。
function ntTerrainBound(g,u){
  ntBorderBound(g,u);
  if(g.rideQuest&&rqTerrain(g,u))return;
  const w=g.map.arenas[4].water;
  if(ntWaterNear(w,u,u.px??u.x,u.py??u.y))ntRiderClip(w,u,u.r);
  const x=u.px,y=u.py,dx=u.x-x,dy=u.y-y,d2=dx*dx+dy*dy;
  if(d2>400&&!(u.kind==='bot'&&d2>1200*1200)){
    const q={px:x,py:y,r:u.r,team:u.team};
    const free=t=>{
      const X=q.x=x+t*dx,Y=q.y=y+t*dy;
      ntDeckBound(g,q);ntStableBound(q);ntIslandBound(g,q);
      if(g.crown&&u.id!==g.crownKing?.id)crownHallBound(q);
      return Math.abs(q.x-X)+Math.abs(q.y-Y)<1e-6
    };
    const n=Math.ceil(Math.sqrt(d2)/6);
    if(free(0))for(let i=1;i<=n;i++)if(!free(i/n)){
      let a=(i-1)/n,b=i/n;
      for(let j=0;j<8;j++){
        const t=(a+b)/2;
        if(free(t))a=t;else b=t
      }
      u.x=x+a*dx;u.y=y+a*dy;u.dash=null;break
    }
  }
  ntDeckBound(g,u);ntStableBound(u);ntIslandBound(g,u);
  if(g.crown&&!(g.crownKing&&u.id===g.crownKing.id&&g.crownKing.phase!=='ready'))crownHallBound(u);
}
function ntTerrainPath(g,u,x,y){
  // 黑龙倒下后台面中间还是断口，走去摸尸体要绕后廊。
  if(g.crownFallen&&u.x>=4610&&x>=4610&&u.y<0&&y<0&&crownWalkable(g)===CROWN_BROKEN)return crownBreachPath(u,x,y);
  if(g.crown&&Math.min(x,u.x)<3500&&Math.max(x,u.x)>1750&&u.y<0&&y<0){
    const edge=CROWN_HALL.line+u.r+28;
    if(u.x<1750&&x>=1750&&u.y<edge)return [1720,edge+80];
    if(u.x>=1750&&x<1750&&y<edge)return [1680,edge+36];
  }
  const stable=ntStablePath(u,x,y);
  const shore=ntWaterPath(g.map.arenas[4].water,u,stable?stable[0]:x,stable?stable[1]:y);
  if(shore||stable)return ntIslandPath(g,u,...(shore||stable))||shore||stable;
  const d=g.map.decks[u.x<0?0:1];
  let bend=null;
  if((u.y<0)===(d.y<0)&&Math.max(x,u.x)>d.x0&&Math.min(x,u.x)<d.x1){
    const left=d.x0+d.ramp,right=d.dome?d.x1:d.x1-d.ramp,edge=d.half-35;
    if(u.x<left&&x>=left&&Math.abs(u.y-d.y)>edge)bend=[left,d.y];
    else if(u.x>right&&x<=right&&Math.abs(u.y-d.y)>edge)bend=[right,d.y];
    else if(Math.abs(y-d.y)>edge){
      if(u.x<right&&x>right)bend=[right+12,d.y];
      else if(u.x>left&&x<left)bend=[left-12,d.y]
    }
  }
  // 钟楼入口比桥身窄，折返和向东登台都经由桥口中线。
  if(g.crown&&d.dome&&crownOnLedge(g)&&u.y<0&&y<0){
    if(u.x<4960&&u.x>3670&&x>=4960&&(u.y<-981||u.y>-826||y<-981||y>-826))return [5000,-900];
    if(u.x>4960&&x<4960&&(u.y<-981||u.y>-826))return [4910,-900];
  }
  // 只避让到下一个桥口之间的障碍。远端集市的中岛不能把队伍从坡道引向桥侧。
  return bend?ntIslandPath(g,u,...bend)||bend:ntIslandPath(g,u,x,y)
}
// 封印、战斗预警、全图和场地铺装共用路径。
function ntArenaPath(c,a,x,y,k,l){
  for(let i=0;i<a.rim.length;i++){
    const p=a.rim[i],u=x+p[0]*k,v=y+p[1]*l;
    if(i)c.lineTo(u,v);else c.moveTo(u,v);
  }
  c.closePath();
}
