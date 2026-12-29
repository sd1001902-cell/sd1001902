'use strict';
// 与地块同一设计坐标。由接篮台向东，依次列出横坐标、北侧岩壁、南侧崖沿或风带边缘。
// 给起降留出地面轮廓，风轮、屋顶和雪壁在外。贴地的小物件由起降净空另判。
module.exports=function makeAirspace(){
  const slices=[
    [-3410,-344,-265],[-3370,-498,-252],[-3290,-519,-246],[-3180,-524,-241],
    [-3060,-516,-239],[-2955,-512,-238],[-2860,-511,-240],[-2760,-508,-244],
    [-2660,-512,-235],[-2610,-477,-207],[-2490,-454,-163],[-2270,-434,-88],
    [-2050,-402,-27],[-1820,-372,23],[-1570,-300,78],[-1360,-241,141],
    [-1240,-204,209],[-1160,-168,251],[-1110,-41,294],[-1065,95,312],
    [-1030,135,317],[-984,130,317],[-910,115,317],[-828,87,298],
    [-745,62,260],[-636,51,213],[-536,41,167],[-448,23,137],
    [-412,17,128],[-380,-66,143],[-326,-76,187],[-270,-80,206],
    [-215,-84,207],[-173,-105,206],[-123,-117,212],[-112,-145,213],[-88,-153,215],
    [40,-181,213],[158,-197,218],[218,-193,212],[260,-192,195],[345,-159,141],[395,-143,67]
  ];
  const min=slices[0][0],max=slices[slices.length-1][0],gate=-1280;
  const X=.85,Y=.85*.62;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function band(u){
    let i=1;
    while(i<slices.length-1&&slices[i][0]<u)i++;
    const [x,a,b]=slices[i-1],[w,c,d]=slices[i],k=clamp((u-x)/(w-x),0,1);
    return [a+(c-a)*k,b+(d-b)*k];
  }
  function contains(u,v,up=true){
    if(u<(up?min:gate)-1e-6||u>max+1e-6)return false;
    const [a,b]=band(u);
    return v>=a-1e-6&&v<=b+1e-6;
  }
  // 两端合法仍可能切过山尖。把跨过的每道折线投影到本步终点，限制整条线段。
  function span(x,y,u){
    let [a,b]=band(u);
    for(const [k,n,s] of slices){
      if(k<=Math.min(x,u)||k>=Math.max(x,u))continue;
      const f=(u-x)/(k-x);
      a=Math.max(a,y+(n-y)*f);b=Math.min(b,y+(s-y)*f)
    }
    return [a,b];
  }
  function travel(p,f,dt){
    const x=p.x*X,y=p.y*Y,dx=f.vx*dt*X,dy=f.vy*dt*Y;
    const len=Math.hypot(dx,dy);
    if(len<1e-8)return false;
    const left=f.up?min:gate;
    let u=clamp(x+dx,left,max),[a,b]=span(x,y,u);
    // 极端大步或非常陡的转角也不能把角色挤到另一侧。
    if(a>b){u=x;[a,b]=band(u)}
    let v=clamp(y+dy,a,b);
    const factor=Math.min(1,len/(Math.hypot(u-x,v-y)||1));
    const hit=Math.abs(u-x-dx)+Math.abs(v-y-dy)>.00001;
    if(hit){
      u=x+(u-x)*factor;v=y+(v-y)*factor;
      f.vx=(u-x)/(dt*X);f.vy=(v-y)/(dt*Y);
      // 停止顶墙时积累的侧倾，离开边界即可反向。
      if(Math.abs(f.vx)<1)f.b*=.65;
    }
    p.x=u/X;p.y=v/Y;
    return hit;
  }
  // 从手动偏航处恢复时，选到目标前最后一处直线可达的谷口。仅改变转向，不移动脚点。
  function guide(p,target){
    const x=p.x*X,y=p.y*Y,u=target.x*X,v=target.y*Y;
    const [a,b]=span(x,y,u);
    if(v>=a&&v<=b)return target;
    let next=target;
    for(const [k,n,s] of slices){
      if(k<=Math.min(x,u)||k>=Math.max(x,u))continue;
      const [lo,hi]=span(x,y,k);
      if(lo>hi)continue;
      const mid=(n+s)*.5;
      if(mid<lo||mid>hi)continue;
      if(next===target||Math.abs(k-x)>Math.abs(next.x*X-x))next={x:k/X,y:mid/Y};
    }
    return next;
  }
  return {slices,contains,band,travel,guide};
};
