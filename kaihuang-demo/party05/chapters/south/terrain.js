/* 南境导航。脚底坐标以各图实际尺寸为准，扩大荒原时网格精度、脚半径保持不变。
 * 以美术布局中的实体占地、河岸和栏杆扣除障碍。
 * 玩家、坐骑、同伴和野怪统一检测脚点、移动路径及视线。 */
const DT = (() => {
  'use strict';
  const maps={};
  function zone(id,n,start,places,scale=1){
    const points={};
    for(const k in places){
      const [name,x,y]=places[k]; points[k]={x:x*scale,y:y*scale,n:name};
    }
    maps[id]={n,start,points,w:1536*scale,h:1024*scale,scale};
  }
  zone('waste','陨星荒原','camp',{
    camp:['落星驿',732,933],wolves:['狼窝坡',286,680],boars:['刺鬃草甸',1078,693],
    river:['枯河床',784,596],pit:['盗墓坑',418,555],crystal:['晶簇地',1124,626],
    cult:['信徒营地',778,448],ruins:['星陨遗迹',798,289],arch:['断拱',946,434],
    north:['北桥分水口',1068,134],toMarsh:['往青岚泽',1220,28],westPier:['旧河碑',752,53],
    toPine:['往松风村',294,905],toPeach:['往桃溪村',1147,906]
  },1.5);
  zone('pine','松风村','watch',{
    watch:['守望哨',455,723],mill:['水车坊',624,546],barn:['麦仓',752,302],
    bridge:['旧木桥',1150,417],tracks:['狼踪坡',1214,257],herb:['药圃',780,819],
    toBell:['往钟塔城',78,667],toWaste:['往落星驿',1468,369]
  });
  zone('peach','桃溪村','watch',{
    watch:['听潮楼',1097,747],ferry:['桃花渡',878,537],
    dam:['分水堰',769,232],bridge:['竹栈桥',438,489],fox:['狐鸣林',258,260],
    herb:['百草堂',590,840],toSun:['往扶桑营',1472,379],toWaste:['往落星驿',69,427]
  });
  zone('bell','钟塔城','plaza',{
    tower:['星钟塔',768,360],plaza:['誓约广场',773,617],market:['蓝帆集市',405,530],
    arena:['鸣锣台',386,371],port:['西港船务',715,815],stone:['星刻碑',1065,531],
    battle:['巡守营',1094,580],gate:['东门',1196,455],toPine:['往松风村',1188,397]
  });
  zone('sun','扶桑营','plaza',{
    tree:['扶桑神木',886,296],plaza:['逐日台',855,486],market:['灯市',411,607],
    arena:['演武台',480,410],port:['东渡口接引',1120,787],stone:['誓石台',1358,396],
    battle:['战鼓营',891,796],gate:['西桥',291,562],toPeach:['往桃溪村',89,584]
  });
  // 地底仅使用地形坐标，不加入地表的 DORDER 旅行顺序。
  zone('hollow','倒悬星河','well',{
    well:['照井台',772,864],bones:['倒骨林',449,624],port:['千灯埠',411,345],
    court:['星下庭',768,145],salt:['镜盐滩',1276,386],bay:['缺尾湾',1115,742]
  });
  // 村内可从田地和林间近路穿过，细网格保留小石头和窄栅栏的轮廓。
  // 迭代搜索无嵌套，所有尺寸的粗细网格可复用同一份工作内存，按实际需要扩容。
  let work=null;
  function grid(C,W,H,source,stalls){
  const X=W/C,Y=H/C,N=X*Y;
  const masks=Object.create(null);
  function ribbon(a,d,val=1){
    const r=d[0];
    for(let j=1;j<d.length-2;j+=2){
      const x=d[j],y=d[j+1],ex=d[j+2],ey=d[j+3],vx=ex-x,vy=ey-y,len=vx*vx+vy*vy||1;
      const lo=Math.max(1,Math.floor((Math.min(x,ex)-r)/C)),hi=Math.min(X-2,Math.floor((Math.max(x,ex)+r)/C));
      const top=Math.max(1,Math.floor((Math.min(y,ey)-r)/C)),bottom=Math.min(Y-2,Math.floor((Math.max(y,ey)+r)/C));
      for(let row=top;row<=bottom;row++)for(let col=lo;col<=hi;col++){
        const dx=(col+.5)*C-x,dy=(row+.5)*C-y,t=Math.min(1,Math.max(0,(dx*vx+dy*vy)/len));
        const ax=dx-t*vx,ay=dy-t*vy;
        if(ax*ax+ay*ay<=r*r)a[row*X+col]=val;
      }
    }
  }
  function polygon(a,p,val){
    let top=H,bottom=0;
    for(let j=1;j<p.length;j+=2){top=Math.min(top,p[j]); bottom=Math.max(bottom,p[j]);}
    const cut=[];
    for(let row=Math.max(1,Math.floor(top/C));row<=Math.min(Y-2,Math.floor(bottom/C));row++){
      const y=(row+.5)*C;
      cut.length=0;
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        const ay=p[i+1],by=p[j+1];
        if((ay>y)!==(by>y))cut.push(p[i]+(y-ay)*(p[j]-p[i])/(by-ay));
      }
      cut.sort((l,r)=>l-r);
      for(let j=0;j<cut.length-1;j+=2){
        const l=Math.max(1,Math.ceil(cut[j]/C-.5)),r=Math.min(X-1,Math.ceil(cut[j+1]/C-.5));
        if(l<r)a.fill(val,row*X+l,row*X+r);
      }
    }
  }
  const inside=(x,y)=>x>=0&&x<W&&y>=0&&y<H;
  const idx=(x,y)=>Math.floor((y+1e-8)/C)*X+Math.floor((x+1e-8)/C);
  const cx=i=>(i%X+.5)*C,cy=i=>(Math.floor(i/X)+.5)*C;
  const at=i=>({x:cx(i),y:cy(i)});
  const dirs=[1,-1,X,-X,1+X,X-1,1-X,-X-1];
  function mask(z){
    if(masks[z])return masks[z];
    const m=maps[z],a=new Uint8Array(N);
    if(source){
      // 只有十六个细格全部可走，才允许大步寻路。贴着栏杆时仍以细格为准。
      const fine=source.mask(z);
      for(let y=1;y<Y-1;y++)for(let x=1;x<X-1;x++){
        let k=4*y*(W/2)+4*x,j=0;
        while(j<4&&fine[k]&&fine[k+1]&&fine[k+2]&&fine[k+3]){k+=W/2;j++}
        if(j===4)a[y*X+x]=1;
      }
    }else if(stalls){
      // 仅街上行人避开人像、柜台和落客点。复制底图，不动玩家的碰撞与角色寻路。
      a.set(route(z).mask(z));
      for(const n of stalls){
        const back=n.key?0:23;
        ribbon(a,[24,n.x-n.face*back,n.y,n.x,n.y],0);
        ribbon(a,[18,n.x,n.y,n.x+n.dx,n.y+n.dy],0);
      }
      return masks[z]=a
    }else if(z==='hollow'){
      // 只有栈道、石台和已开启的桥能走，先并集再向内缩出脚半径，接缝不会成为墙。
      HollowLand.walkways(p=>polygon(a,p,1),p=>polygon(a,p,0));
      const raw=a.slice();
      for(let i=0;i<N;i++){
        if(!raw[i])continue;
        outer:for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){
          if(!raw[i+y*X+x]){a[i]=0;break outer}
        }
      }
    }else{
      // 只向外留出脚半径和半格对角线。因而整格内任意脚点离实体至少 4。
      const edge=4+Math.SQRT1_2*C;
      for(let y=(z==="pine"?34:18)/C;y<(H-(z==="pine"?34:24))/C;y++)a.fill(1,y*X+32/C,y*X+(W-32)/C);
      for(const p of (z==="pine"?PineLayout:SouthLayouts.get(z,m.points)).blocks){
        polygon(a,p,0);
        ribbon(a,[edge,...p,p[0],p[1]],0);
      }
    }
    // 只保留与入口以正交边连通的格子，避免寻路、刷新或落点落在孤岛。
    const start=m.points[m.start],s=idx(start.x,start.y);
    if(!a[s])throw Error('出生点无路 '+z);
    const q=new Int32Array(N);
    q[0]=s;a[s]=2;
    for(let i=0,tail=1;i<tail;i++){
      for(let k=0;k<4;k++){
        const n=q[i]+dirs[k];
        if(a[n]===1){a[n]=2;q[tail++]=n;}
      }
    }
    for(let i=0;i<N;i++)a[i]=a[i]===2?1:0;
    return masks[z]=a;
  }
  function free(z,x,y){return inside(x,y)&&mask(z)[idx(x,y)]===1;}
  function snap(z,x,y){
    const m=maps[z];
    if(!Number.isFinite(x)||!Number.isFinite(y))return at(idx(m.points[m.start].x,m.points[m.start].y));
    if(free(z,x,y))return {x,y};
    const a=mask(z);
    x=Math.max(.01,Math.min(W-.01,x)); y=Math.max(.01,Math.min(H-.01,y));
    const col=Math.floor(x/C),row=Math.floor(y/C);
    let best=-1,dist=Infinity;
    function probe(i){
      if(!a[i])return;
      const u=x-cx(i),v=y-cy(i),d=u*u+v*v;
      if(d<dist){dist=d;best=i;}
    }
    for(let r=0;r<X;r++){
      const l=col-r,h=col+r,t=row-r,b=row+r;
      for(let xx=Math.max(l,1);xx<=Math.min(X-2,h);xx++){
        if(t>0)probe(t*X+xx);
        if(b<Y-1)probe(b*X+xx);
      }
      for(let yy=Math.max(t+1,1);yy<=Math.min(Y-2,b-1);yy++){
        if(l>0)probe(yy*X+l);
        if(h<X-1)probe(yy*X+h);
      }
      if(best!==-1&&dist<=r*r*C*C)break;
    }
    return at(best);
  }
  // 跨格射线，逐条网格边求交。穿过格角时两侧都要可走；
  // 角色跨步、冲锋、视线、寻路抹角使用同一判定，掉帧也不能穿过细栏杆。
  function visible(a,x,y,u,v){
    if(!inside(x,y)||!inside(u,v))return false;
    let i=idx(x,y),end=idx(u,v);
    if(!a[i]||!a[end])return false;
    if(i===end)return true;
    const sx=u>x?1:-1,sy=v>y?1:-1,dx=Math.abs(u-x),dy=Math.abs(v-y);
    let rx=Math.abs(i%X-end%X),ry=Math.abs((i/X|0)-(end/X|0));
    let tx=(C/2+sx*(cx(i)-x))*dy,ty=(C/2+sy*(cy(i)-y))*dx;
    while(rx||ry){
      if(!ry||(rx&&tx+1e-8<ty)){i+=sx;tx+=C*dy;rx--;}
      else if(!rx||ty+1e-8<tx){i+=sy*X;ty+=C*dx;ry--;}
      else {
        if(!a[i+sx]||!a[i+sy*X])return false;
        i+=sx+sy*X;tx+=C*dy;ty+=C*dx;rx--;ry--;
      }
      if(!a[i])return false;
    }
    return true;
  }
  function clear(z,p,q){return visible(mask(z),p.x,p.y,q.x,q.y);}
  // 遇斜墙时沿切线滑动。通过周围格子的加权梯度估计墙的朝向，
  // 而非让角色沿锯齿台阶逐格卡住。正对墙时停住，冲锋不会绕过墙角。
  function glide(a,x,y,dx,dy){
    const len=Math.hypot(dx,dy);
    let lo=0,hi=1;
    for(let k=0;k<9;k++){
      const t=(lo+hi)/2;
      if(visible(a,x,y,x+dx*t,y+dy*t))lo=t;
      else hi=t;
    }
    const hit={x:x+dx*lo,y:y+dy*lo};
    if(len>8||len<1e-5)return hit;
    const col=Math.floor((x+dx*hi)/C),row=Math.floor((y+dy*hi)/C);
    let nx=0,ny=0;
    for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
      const w=18-i*i-j*j;
      if(w>0&&!a[(row+j)*X+col+i]){nx+=i*w;ny+=j*w}
    }
    const mag=Math.hypot(nx,ny);
    if(!mag)return hit;
    const ux=dx/len,uy=dy/len,side=(ux*ny-uy*nx)/mag;
    const amount=Math.abs(side);
    if(amount<.14)return hit;
    const turn=Math.sign(side),reach=len*(.45+.55*amount);
    // 宁可短一步也不钻角。每次尝试都要满足整条位移无阻碍、总距离不超输入。
    for(let step=0;step<=6;step++){
      const f=amount*(1-step/6),g=turn*Math.sqrt(Math.max(0,1-f*f));
      const vx=ux*f+uy*g,vy=uy*f-ux*g;
      const bx=x+vx*reach,by=y+vy*reach;
      if(visible(a,x,y,bx,by))return {x:bx,y:by};
    }
    // 斜边某一格的侧面可能正好挡住斜滑。平移至相邻一阶后，下一帧继续沿斜面。
    if(nx*ny!==0){
      if(nx*ny*turn<0){
        const bx=x+Math.sign(ny)*turn*reach;
        if(visible(a,x,y,bx,y))return {x:bx,y};
      }else{
        const by=y-Math.sign(nx)*turn*reach;
        if(visible(a,x,y,x,by))return {x,y:by};
      }
    }
    return hit;
  }
  function move(z,p,dx,dy){
    const a=mask(z);
    if(!inside(p.x,p.y)||!a[idx(p.x,p.y)])return snap(z,p.x,p.y);
    let x=p.x,y=p.y;
    if(!Number.isFinite(dx)||!Number.isFinite(dy))return {x,y};
    if(visible(a,x,y,x+dx,y+dy))return {x:x+dx,y:y+dy};
    return glide(a,x,y,dx,dy);
  }
  // A* 共享一份有索引的二叉堆。时间戳只初始化本次展开的格子。
  function workspace(){
    if(work&&work.seen.length>=N)return work;
    return work={
      seen:new Uint32Array(N),parent:new Int32Array(N),cost:new Int32Array(N),
      total:new Int32Array(N),heap:new Int32Array(N+1),pos:new Int32Array(N),stamp:0
    };
  }
  function solve(a,start,end){
    const ctx=workspace(),{seen,parent,cost,total,heap,pos}=ctx;
    if(ctx.stamp>=4294967295){seen.fill(0);ctx.stamp=0;}
    const stamp=++ctx.stamp,ex=end%X,ey=end/X|0;
    const better=(l,r)=>total[l]<total[r]||(total[l]===total[r]&&cost[l]>cost[r]);
    let tail=1;
    heap[1]=start; pos[start]=1; seen[start]=stamp; cost[start]=0;
    while(tail){
      const i=heap[1];
      if(i===end){
        const way=[end];
        for(let k=end;k!==start;)way.push(k=parent[k]);
        return way.reverse();
      }
      const last=heap[tail--];
      pos[i]=-1;
      if(tail){
        let p=1;
        while(p*2<=tail){
          let q=p*2;
          if(q<tail&&better(heap[q+1],heap[q]))q++;
          if(!better(heap[q],last))break;
          heap[p]=heap[q];pos[heap[p]]=p;p=q;
        }
        heap[p]=last;pos[last]=p;
      }
      for(let k=0;k<8;k++){
        const n=i+dirs[k];if(!a[n])continue;
        if(k>=4&&(!a[i+dirs[k&1]]||!a[i+dirs[2+((k-4)>>1)]]))continue;
        const g=cost[i]+(k<4?10:14),known=seen[n]===stamp;
        if(known&&(pos[n]<0||cost[n]<=g))continue;
        seen[n]=stamp;parent[n]=i;cost[n]=g;
        const dx=Math.abs(n%X-ex),dy=Math.abs((n/X|0)-ey);
        total[n]=g+10*Math.max(dx,dy)+4*Math.min(dx,dy);
        let j=known?pos[n]:++tail;
        while(j>1&&better(n,heap[j>>1])){heap[j]=heap[j>>1];pos[heap[j]]=j;j>>=1;}
        heap[j]=n;pos[n]=j;
      }
    }
    return [];
  }
  function path(z,p,q){
    const a=mask(z),u=snap(z,p.x,p.y),v=snap(z,q.x,q.y);
    if(visible(a,u.x,u.y,v.x,v.y))return [v];
    // 先在空旷的区域作粗规划。连接到脚下与目标的两端仍需逐段核对。
    // 若小巷过窄或入口被围墙隔开，就直接使用下面的精确图搜索。
    if(C===2){
      const start=wide.snap(z,u.x,u.y),end=wide.snap(z,v.x,v.y);
      if(visible(a,u.x,u.y,start.x,start.y)&&visible(a,end.x,end.y,v.x,v.y)){
        const plan=wide.path(z,start,end);
        if(plan.length){
          const nodes=[start,...plan,v],way=[];
          let cur=u;
          for(let k=0;k<nodes.length;k++){
            const b=nodes[k];
            if(!visible(a,cur.x,cur.y,b.x,b.y)){way.length=0;break}
            if(k+1<nodes.length&&visible(a,cur.x,cur.y,nodes[k+1].x,nodes[k+1].y))continue;
            cur=b;way.push(b);
          }
          if(way.length)return way;
        }
      }
    }
    const list=solve(a,idx(u.x,u.y),idx(v.x,v.y)),out=[];
    if(!list.length)return out;
    // 也校验头尾所在格的中心，避免自由落点刚好处于墙角一侧时漏出斜径。
    let cur=u,j=0;
    while(j<list.length){
      if(visible(a,cur.x,cur.y,v.x,v.y)){out.push(v);return out;}
      let last=j;
      while(last+1<list.length&&visible(a,cur.x,cur.y,cx(list[last+1]),cy(list[last+1])))last++;
      cur=at(list[last]);out.push(cur);j=last+1;
    }
    out.push(v);
    return out;
  }
  const fine={free,snap,clear,move,path,mask};
  const wide=source?null:grid(8,W,H,fine);
  return fine;
  }
  const routes={};
  for(const [z,m] of Object.entries(maps))routes[z]=grid(2,m.w,m.h);
  function hollowBridge(open){
    if(!HollowLand.setBridge(open))return;
    const m=maps.hollow;
    // 切换角色或机关后同时失效粗、细两份碰撞缓存。
    routes.hollow=grid(2,m.w,m.h);
  }
  const route=z=>routes[z];
  const sidewalks={};
  function sidewalk(z,stalls){
    return sidewalks[z]??=grid(2,maps[z].w,maps[z].h,null,stalls)
  }
  return {maps,hollowBridge,sidewalk,
    free:(z,x,y)=>route(z).free(z,x,y),snap:(z,x,y)=>route(z).snap(z,x,y),
    clear:(z,p,q)=>route(z).clear(z,p,q),move:(z,p,dx,dy)=>route(z).move(z,p,dx,dy),
    path:(z,p,q)=>route(z).path(z,p,q)
  };
})();
