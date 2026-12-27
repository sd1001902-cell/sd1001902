// 天倾墟。房间、崖沿、桥面、场地法线均用同一套世界坐标，保留原来的巡逻位、闸门与周进度。
function cragLayout(m){
  const sizes=[
    [664,445,76],[620,495,105],[581,510,64],[627,495,94],
    [604,407,68],[636,466,112],[631,382,75],[585,441,98],
    [498,425,70],[466,526,97],[410,531,56],[558,485,30],
    [785,472,78],[812,562,126],[790,470,80],[879,616,142]
  ];
  for(const z of m.zones){
    const [w,h,k]=sizes[z.id-1];
    z.box=[-w,-h,w,h];z.cut=k;
    z.rim=[[-w+k,-h],[w-k,-h],[w,-h+k],[w,h-k],[w-k,h],[-w+k,h],[-w,h-k],[-w,-h+k]];
    z.edges=z.rim.map(([x,y],i)=>{
      const [X,Y]=z.rim[(i+1)%z.rim.length],l=Math.hypot(X-x,Y-y);
      const nx=(Y-y)/l,ny=(x-X)/l;
      return {nx,ny,h:nx*x+ny*y}
    });
    if(z.boss)Object.assign(m.arenas[z.id/2-1],{rim:z.rim,edges:z.edges});
    z.bridges=[];
  }
  // 末区按四边连接。天河闸与五兵古阵间没有跨过深渊的对角线。
  m.cragWays=[];
  const connect=(a,b,r,gate=0)=>{
    const p=m.zones[a-1],q=m.zones[b-1];
    const door=gate&&m.walls.find(w=>w.gate?.r===gate);
    const vertical=door?door.a==='h':p.x===q.x,c=door?door.gate.c:vertical?p.x:p.y;
    const sign=Math.sign(vertical?q.y-p.y:q.x-p.x);
    const x=vertical?c:p.x+sign*p.box[2],y=vertical?p.y+sign*p.box[3]:c;
    const X=vertical?c:q.x-sign*q.box[2],Y=vertical?q.y-sign*q.box[3]:c;
    const w={a,b,x,y,X,Y,dx:X-x,dy:Y-y,r,l:Math.hypot(X-x,Y-y),gate};
    p.bridges.push(w);q.bridges.push(w);m.cragWays.push(w)
  };
  for(let a=1;a<=13;a++){
    const gate=a%4?0:a/4;
    connect(a,a+1,a===12?128:gate?183:a===3?146:166,gate)
  }
  connect(13,15,161);connect(14,16,176);connect(15,16,173);
  // 预先计算穿过各房间需要先走哪座桥。运行时只跟随下一座桥，不按格子序号跳转。
  m.cragRoutes=m.zones.map(z=>{
    const queue=[z.id],routes=[];
    routes[z.id]=0;
    for(let i=0;i<queue.length;i++){
      const id=queue[i];
      for(const w of m.zones[id-1].bridges){
        const next=id===w.a?w.b:w.a;
        if(routes[next]!==undefined)continue;
        routes[next]=routes[id]||w;queue.push(next)
      }
    }
    return routes
  })
}
cragLayout(RAID_MAP.tianqing);

// 沿桥面缩进半径，桥头延伸到房间内侧，脚底不会卡在房间和桥之间的接缝。
function cragCell(m,x,y,r=0){
  const z=khLandAt(m,x,y);
  if(!z)return;
  if(ntRoomHas(z,x,y,r))return z;
  for(const w of z.bridges){
    if(w.dx?Math.abs(y-w.y)<=w.r-r&&Math.abs(x-(w.x+w.X)/2)<=w.l/2+r:
            Math.abs(x-w.x)<=w.r-r&&Math.abs(y-(w.y+w.Y)/2)<=w.l/2+r)return w
  }
}
// 给队形和机制的虚拟落点找同分区内的立足处。
function cragProject(m,u,r){
  const z=khLandAt(m,u.x,u.y);
  if(!z)return;
  const x=u.x,y=u.y;
  u.x=z.x+clamp(x-z.x,z.box[0]+r,z.box[2]-r);
  u.y=z.y+clamp(y-z.y,z.box[1]+r,z.box[3]-r);
  ntRoomClip(z,u,r);
  let best=(x-u.x)**2+(y-u.y)**2;
  for(const w of z.bridges){
    const X=w.dx?clamp(x,z.x0,z.x1):clamp(x,w.x-w.r+r,w.x+w.r-r);
    const Y=w.dy?clamp(y,z.y0,z.y1):clamp(y,w.y-w.r+r,w.y+w.r-r);
    const d=(X-x)**2+(Y-y)**2;
    if(d<best&&cragCell(m,X,Y,r)){best=d;u.x=X;u.y=Y}
  }
}
// 快速位移先沿射线找第一处悬崖，避免直接把终点投到另一座岛上。
function cragClamp(m,u){
  const r=Math.min(44,u.r||0),x=u.px,y=u.py,dx=u.x-x,dy=u.y-y;
  const far=dx*dx+dy*dy>400;
  const valid=cragCell(m,u.x,u.y,r);
  if(valid&&!far)return;
  if(x==null||y==null||!cragCell(m,x,y,r)||u.kind==='bot'&&dx*dx+dy*dy>1200*1200){
    if(!valid)cragProject(m,u,r);
    return
  }
  if(far){
    const n=Math.ceil(Math.hypot(dx,dy)/6);
    for(let i=1;i<=n;i++)if(!cragCell(m,x+dx*i/n,y+dy*i/n,r)){
      let a=(i-1)/n,b=i/n;
      for(let j=0;j<8;j++){
        const t=(a+b)/2;
        if(cragCell(m,x+dx*t,y+dy*t,r))a=t;else b=t
      }
      u.x=x+dx*a;u.y=y+dy*a;u.dash=null;return
    }
    return
  }
  // 普通行走贴着栏杆滑动，不把玩家拉向远端桥口。
  if(cragCell(m,u.x,y,r))u.y=y;
  else if(cragCell(m,x,u.y,r))u.x=x;
  else{u.x=x;u.y=y}
}
function cragFree(m,x,y,X,Y,r=0){
  const end=cragCell(m,X,Y,r);
  if(!end)return false;
  // 单个房间和单座桥均为凸形，同一范围内的直线不会跨出地面。
  if(cragCell(m,x,y,r)===end)return true;
  const n=Math.ceil(Math.hypot(X-x,Y-y)/20);
  for(let i=1;i<n;i++)if(!cragCell(m,x+(X-x)*i/n,y+(Y-y)*i/n,r))return false;
  return true
}
function cragFollow(g,u,x,y,stop){
  const m=g.map,r=Math.min(44,u.r||0);
  if(len2(u.x-x,u.y-y)<=(stop||6))return true;
  const from=cragCell(m,u.x,u.y,r);
  let dest=cragCell(m,x,y,r);
  // 追击者比目标体型大时，贴着悬崖的目标脚点要给追击者留出半径。
  if(!dest){
    const p={x,y};cragProject(m,p,r);
    x=p.x;y=p.y;dest=cragCell(m,x,y,r)
  }
  if(!from||!dest)return moveTo(u,x,y,stop);
  if(from!==dest){
    const toward=dest.id||dest.a;
    const w=from.id?(dest.a===from.id||dest.b===from.id?dest:m.cragRoutes[from.id-1][toward]):from;
    // 桥内先走到对岸；房内先对准桥口，有了横向余量再过桥，避免斜撞栏杆。
    const forward=from.id?from.id===w.a:m.cragRoutes[w.a-1][toward]===w;
    const dx=(forward?1:-1)*w.dx/w.l,dy=(forward?1:-1)*w.dy/w.l;
    const ready=!from.id||Math.abs(w.dx?u.y-w.y:u.x-w.x)<w.r-r-3;
    const d=ready?w.l+r+12:-r-12;
    x=(forward?w.x:w.X)+dx*d;y=(forward?w.y:w.Y)+dy*d;
    stop=5
  }
  const avoid=ntIslandPath(g,u,x,y);
  if(avoid){moveTo(u,avoid[0],avoid[1],6);return false}
  if(from!==dest){moveTo(u,x,y,stop);return false}
  return moveTo(u,x,y,stop)
}
