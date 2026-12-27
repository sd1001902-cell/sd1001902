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
  if(!g||g.dgId!=='night'||g.state!=='play'||g.seal||!g.player.alive||raidFighting(g)||g.gates[4])return null;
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
  ntMoveParty(g,dest,ntCheckPoint(g,dest));
  g.ntRoute=null;g.input.pull=0;g.input.target=0;g.proj.length=g.zones.length=g.traps.length=g.fz.length=0;
  ntDistrictTick(g,0);
  return true;
}
// 法线指向封场外。画线、人物半径、冲撞终点和 AI 候选点全部读同一组边。
function ntRoomHas(a,x,y,pad=0){
  const dx=x-a.x,dy=y-a.y;
  for(const e of a.edges)if(e.nx*dx+e.ny*dy>e.h-pad+1e-6)return false;
  return true;
}
function ntRoomClip(a,u,pad){
  const dx=u.x-a.x,dy=u.y-a.y;
  let k=1;
  for(const e of a.edges){
    const dot=e.nx*dx+e.ny*dy;
    if(dot>e.h-pad)k=Math.min(k,(e.h-pad)/dot);
  }
  if(k<1){u.x=a.x+dx*k;u.y=a.y+dy*k}
  return u;
}
function ntRoomRay(a,x,y,t,pad){
  const dx=dcos(t),dy=dsin(t);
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
    if(u.team===0&&g.bossU.some(e=>e.alive&&e.mob==='nt_king'))u.x=Math.min(u.x,d.x0+90-u.r);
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
// 位移技能的一帧可能越过整座中岛或桥口。沿原轨迹检查与慢走相同的地形，
// 只截到第一个碰撞点。没有上帧坐标的候选站位、换人时的整队传送不做扫掠。
function ntTerrainBound(g,u){
  ntBorderBound(g,u);
  const x=u.px,y=u.py,dx=u.x-x,dy=u.y-y,d2=dx*dx+dy*dy;
  if(d2>400&&!(u.kind==='bot'&&d2>1200*1200)){
    const q={px:x,py:y,r:u.r,team:u.team};
    const free=t=>{
      const X=q.x=x+t*dx,Y=q.y=y+t*dy;
      ntDeckBound(g,q);ntIslandBound(g,q);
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
  ntDeckBound(g,u);ntIslandBound(g,u)
}
function ntTerrainPath(g,u,x,y){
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
