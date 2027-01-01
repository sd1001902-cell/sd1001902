// 星陨遗迹试玩。所有通行、视线和指路都在同一张投影平面上判定。
let tgRoute,tgWallChanged;
function tgInitNav(){
 const size=14,nx=Math.ceil(XW/size),ny=Math.ceil(XH/size),w=nx+2,n=w*(ny+2);
 const dx=XW/nx,dy=XH/ny,mask=new Uint8Array(n),recent=[];
 const cx=i=>XL+(i%w-.5)*dx,cy=i=>XT+(Math.floor(i/w)-.5)*dy;
 const cell=(x,y)=>x>=XL&&y>=XT&&x<XL+XW&&y<XT+XH
   ?(Math.floor((y-XT)/dy)+1)*w+Math.floor((x-XL)/dx)+1:0;
 {
   tgWallOpen=true;
   // 四角共用一次采样，留一圈不可走的哨兵。热路径不再逐个求交地形多边形。
   const blocked=new Uint8Array(n);
   for(let r=0;r<=ny;r++)for(let c=0;c<=nx;c++)
     blocked[r*w+c]=tgSolid(XL+c*dx,XT+r*dy)?1:0;
   for(let r=1;r<=ny;r++)for(let c=1;c<=nx;c++){
     const i=r*w+c;
     mask[i]=blocked[i]||blocked[i-w]||blocked[i-1]||blocked[i-1-w]||tgSolid(cx(i),cy(i))?0:1;
   }
   // 岩尖可能只伸进格子半边。沿崖再查一次共边中点。
   for(let i=w+1;i<n-w;i++)if(mask[i]){
     const x=cx(i),y=cy(i);
     if(!mask[i-1]&&tgSolid(x-dx/2,y)||!mask[i+1]&&tgSolid(x+dx/2,y)||
        !mask[i-w]&&tgSolid(x,y-dy/2)||!mask[i+w]&&tgSolid(x,y+dy/2))mask[i]=0;
   }
 }
 // 细碎的崖尖可容下少数格子，却没有通往主路的共边。裁去这些格，点到崖边时
 // twNear 会自动落回可达岸边。入口之外的东坡在闭墙时仍能从吊桥抵达。
 {
   const seed=cell(...tgXY(tgSites[0][4],tgSites[0][5])),queue=new Int32Array(n);
   let tail=0;
   function add(i){if(mask[i]===1){mask[i]=2;queue[tail++]=i}}
   add(seed);
   for(let j=0;j<tail;j++){
     const i=queue[j];add(i-1);add(i+1);add(i-w);add(i+w)
   }
   for(let i=0;i<n;i++)mask[i]=mask[i]===2?1:0
 }
 // 初次采样只含永久门柱。把与可破墙段相交的可走格单列，以便撞开当帧只改洞口。
 const gateCells=[],gate=tgGate;
 const da=(Math.abs(gate.nx)*dx+Math.abs(gate.ny)*dy/KY)/2;
 const db=(Math.abs(gate.ny)*dx+Math.abs(gate.nx)*dy/KY)/2;
 for(let i=w+1;i<n-w;i++)if(mask[i]){
   const a=cx(i)-SX-gate.x,b=(cy(i)-SY)/KY-gate.y;
   if(Math.abs(a*gate.nx+b*gate.ny)<=12+da&&Math.abs(a*gate.ny-b*gate.nx)<=gate.half+db)
     gateCells.push(i)
 }
 function updateGate(open){
   tgWallOpen=!!open;
   for(const i of gateCells)mask[i]=tgWallOpen?1:0;
   recent.length=0
 }
 tgWallChanged=g=>updateGate(g.tw.wall.open);
 updateGate(false);
 twFind=(g,x,y)=>mask[cell(x,y)]?0:-1;
 // 按线段实际穿过的格子检查。恰过角点时，不能从两块岩石的接缝斜穿。
 function clear(x,y,X,Y){
   let i=cell(x,y);
   const end=cell(X,Y);
   if(!mask[i]||!mask[end])return false;
   if(i===end)return true;
   const sx=X>x?1:-1,sy=Y>y?1:-1,ux=Math.abs(X-x),uy=Math.abs(Y-y);
   let columns=Math.abs(i%w-end%w),rows=Math.abs(Math.floor(i/w)-Math.floor(end/w));
   const ix=ux?dx/ux:Infinity,iy=uy?dy/uy:Infinity;
   let a=ux?((cx(i)-x)*sx+dx/2)/ux:Infinity;
   let b=uy?((cy(i)-y)*sy+dy/2)/uy:Infinity;
   while(columns||rows){
     if(!columns||rows&&b+1e-10<a){
       i+=sy*w;b+=iy;rows--;
     }else if(!rows||a+1e-10<b){
       i+=sx;a+=ix;columns--;
     }else{
       if(!mask[i+sx]||!mask[i+sy*w])return false;
       i+=sx+sy*w;a+=ix;b+=iy;columns--;rows--;
     }
     if(!mask[i])return false;
   }
   return true
 }
 twFree=(g,x,y,X,Y)=>clear(x,y,X,Y);
 function near(x,y){
   if(mask[cell(x,y)])return [x,y];
   if(!Number.isFinite(x+y)){x=XL+XW/2;y=XT+XH/2}
   const col=clamp(Math.floor((x-XL)/dx)+1,1,nx),row=clamp(Math.floor((y-XT)/dy)+1,1,ny);
   let best=Infinity,point;
   function test(a,b){
     if(a<1||a>nx||b<1||b>ny)return;
     const i=b*w+a;
     if(!mask[i])return;
     const u=cx(i),v=cy(i),X=clamp(x,u-dx/2+.1,u+dx/2-.1),Y=clamp(y,v-dy/2+.1,v+dy/2-.1);
     const d=Math.hypot(X-x,Y-y);
     if(d<best){best=d;point=[X,Y]}
   }
   test(col,row);
   for(let r=1;r<=Math.max(nx,ny)&&(r-1)*Math.min(dx,dy)<best;r++){
     for(let j=-r;j<r;j++){
       test(col+j,row-r);test(col+r,row+j);
       test(col-j,row+r);test(col-r,row-j);
     }
   }
   return point||[x,y]
 }
 twNear=(g,x,y)=>near(x,y);

 // A* 复用工作数组。边长按战斗中的实际距离计，禁止抄对角。
 const prev=new Int32Array(n),cost=new Int32Array(n),score=new Int32Array(n);
 const heap=new Int32Array(n),at=new Int32Array(n),seen=new Int32Array(n);
 const sides=[1,-1,w,-w,1+w,1-w,-1+w,-1-w];
 let epoch=0;
 function search(start,end){
   ++epoch;
   const col=end%w,row=Math.floor(end/w);
   let count=1;
   heap[1]=start;at[start]=1;seen[start]=epoch;cost[start]=0;
   while(count){
     const i=heap[1];
     if(i===end){
       const chain=[];
       for(let j=end;j!==start;j=prev[j])chain.push([cx(j),cy(j)]);
       chain.push([cx(start),cy(start)]);
       return chain.reverse()
     }
     const last=heap[count--];
     let k=1;
     while(2*k<=count){
       let child=2*k;
       if(child<count&&score[heap[child+1]]<score[heap[child]])child++;
       if(score[last]<=score[heap[child]])break;
       heap[k]=heap[child];at[heap[k]]=k;k=child;
     }
     heap[k]=last;at[last]=k;at[i]=0;
     for(let h=0;h<8;h++){
       const j=i+sides[h],known=seen[j]===epoch;
       if(!mask[j]||known&&!at[j])continue;
       if(h>=4&&(!mask[i+(h<6?1:-1)]||!mask[i+(h%2?-w:w)]))continue;
       const price=cost[i]+(h<2?10:h<4?16:19)+(khShun?khShunCost(cx(j),cy(j)):0);
       if(known&&cost[j]<=price)continue;
       const a=Math.abs(j%w-col),b=Math.abs(Math.floor(j/w)-row);
       score[j]=price+10*a+16*b-7*Math.min(a,b);
       cost[j]=price;prev[j]=i;seen[j]=epoch;
       k=known?at[j]:++count;
       while(k>1&&score[j]<score[heap[k>>1]]){heap[k]=heap[k>>1];at[heap[k]]=k;k>>=1}
       heap[k]=j;at[j]=k;
     }
   }
   return []
 }
 // 绕怪时（khShun），直线和抄近都不能穿过怪群。平时与原来完全一样。
 const opened=(x,y,X,Y)=>clear(x,y,X,Y)&&!(khShun&&khShunHit(x,y,X,Y));
 function route(x,y,X,Y){
   [x,y]=near(x,y);[X,Y]=near(X,Y);
   const line=[[x,y]];
   if(!opened(x,y,X,Y)){
     const path=search(cell(x,y),cell(X,Y));
     if(!path.length)return [];
     path.push([X,Y]);
     for(let j=1;j<path.length;j++){
       if(opened(x,y,...path[j]))continue;
       [x,y]=path[j-1];line.push([x,y]);
     }
   }
   line.push([X,Y]);return line
 }
 twStep=(g,x,y,X,Y,stop=12)=>{
   [X,Y]=near(X,Y);
   if(opened(x,y,X,Y))return {tx:X,ty:Y,stop};
   // 同一小队连续前进时复用折线，每帧重新验证到拐点的视线。
   const goal=cell(X,Y),here=cell(x,y);
   for(const item of recent){
     if(goal!==item.goal||item.shun!==(khShun?.key||0)||Math.abs(x-item.x)+Math.abs(y-item.y)>96)continue;
     for(let i=item.line.length-2;i>=item.next;i--){
       const [tx,ty]=item.line[i];
       if(here===cell(tx,ty)||!(i===item.next?clear:opened)(x,y,tx,ty))continue;
       item.x=x;item.y=y;item.next=i;return {tx,ty,stop:1}
     }
   }
   const line=route(x,y,X,Y);
   if(!line.length)return {tx:x,ty:y,stop:1};
   recent.unshift({goal,x,y,line,next:1,shun:khShun?.key||0});if(recent.length>16)recent.pop();
   const [tx,ty]=line[1];return {tx,ty,stop:1}
 };
 twClamp=(g,u)=>{
   let x=u.px+SX,y=u.py*KY+SY;
   const [X,Y]=plane(u);
   if(!mask[cell(x,y)]){
     [x,y]=near(X,Y);
   }else if(clear(x,y,X,Y))return;
   else if(Number.isFinite(X+Y)){
     const steps=Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y))/5);
     const vx=(X-x)/steps,vy=(Y-y)/steps;
     for(let i=0;i<steps;i++){
       if(clear(x,y,x+vx,y+vy)){x+=vx;y+=vy}
       else if(vx&&clear(x,y,x+vx,y))x+=vx;
       else if(vy&&clear(x,y,x,y+vy))y+=vy;
       else break;
     }
   }
   const p=unproj(x,y);u.x=p.x;u.y=p.y;
   if(u.dash&&Math.hypot(X-x,Y-y)>3)u.dash=null;
 };
 tgRoute=route;
}
