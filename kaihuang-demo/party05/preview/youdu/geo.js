// 云上回信试玩。画中脚点用 (u,v) 标注，寻路、行走和飞行判定统一使用世界坐标。
const QGeo=(()=>{
  const X=.85,Y=X*.62,foot=11;
  const local=(u,v,points)=>points.map(([a,b])=>[u+a,v+b]);
  const lake=points=>local(-432,-243,points);
  const pass=points=>local(-1252,-133,points);
  const deckArt=points=>local(-3462,-661,points);
  const street=[-2200,820],forge=[-680,820],wharf=[780,820];
  // 两张 864 × 402 画稿外各留 100 像素给镜头和点选。可走范围另按脚点轮廓判断。
  const nearby=(u,v,[a,b])=>Math.abs(u-a-432)<=532+1e-7&&Math.abs(v-b-201)<=301+1e-7;
  function district(x,y){
    const u=x*X,v=y*Y;
    return nearby(u,v,street)?'street':nearby(u,v,forge)?'forge':nearby(u,v,wharf)?'wharf':''
  }

  // 湖与岭的拼接处没有屏障。外沿依次沿山脊、渔棚、冰岸和南侧崖口闭合。
  const outlines=[[
    ...pass([[181,279],[231,271],[270,271],[307,263],[343,265],[380,251],[408,236],
      [451,212],[504,210],[529,203],[575,205],[604,198],[645,204],[683,195],[720,198],
      [750,185],[788,181],[818,164]]),
    ...lake([[14,268],[23,278],[54,281],[66,267],[56,223],[63,180],[109,174],[139,165],
      [182,177],[210,166],[243,154],[268,141],[313,137],[328,129],[320,101],
      [346,91],[414,96],[478,83],[544,78],[615,65],[658,58],[692,60],[738,79],
      [778,87],[813,101],[819,174],[804,228],[817,294],[802,324],[784,363],
      [737,397],[678,422],[647,451],[545,441],[437,445],[318,431],[210,438],
      [175,422],[154,411],[108,408],[98,394],[109,380],[91,364],[57,358],[25,336],[0,340]]),
    ...pass([[807,234],[791,255],[756,284],[700,302],[646,318],[596,327],[561,346],
      [545,374],[513,385],[470,384],[443,398],[421,423],[383,434],[321,439],
      [282,438],[237,444],[199,431],[153,424],[126,412],[113,394],[123,368],
      [154,351],[199,326],[194,302]])
  ],deckArt([[108,179],[136,167],[196,156],[239,148],[282,147],[302,154],[348,150],
    [409,152],[476,150],[531,154],[593,152],[633,158],[701,161],[766,164],[816,161],
    [821,212],[814,281],[803,332],[754,352],[697,360],[575,360],[492,356],[398,363],
    [266,354],[148,361],[89,356],[57,342],[80,304],[124,277],[148,237],[144,223],[108,201]]),
    // 缝衣铺、炭炉、茶桌与矮凳沿北墙收脚，向东可走到护栏内侧的坡口。
    local(...street,[[8,195],[46,185],[73,190],[115,182],[123,182],[136,189],[170,187],[177,180],
      [211,176],[248,170],[254,167],[254,157],[299,145],[333,146],[347,143],[404,143],[424,146],
      [453,150],[484,146],[498,149],[517,146],[526,151],[555,152],[568,155],[598,155],[611,148],
      [642,148],[648,139],[673,137],[680,123],[715,105],[718,93],[705,70],[723,59],[764,69],
      [803,90],[808,107],[787,135],[765,163],[755,192],[726,204],[724,226],[690,242],[674,282],
      [656,298],[647,317],[626,335],[640,344],[625,365],[582,374],[566,384],[525,382],[503,385],
      [467,395],[340,395],[325,388],[280,392],[252,376],[219,371],[195,384],[172,371],[139,379],
      [108,365],[78,346],[46,345],[37,324],[8,308]]),
    // 风炉镇从西边熔槽绕到炉膛、写信桌和东侧石阶，南面沿松林与积雪收口。
    local(...forge,[[8,202],[52,194],[76,193],[97,179],[118,160],[141,146],[145,129],[170,124],
      [198,115],[222,112],[267,110],[277,106],[369,106],[382,114],[431,109],[466,110],[471,125],
      [479,134],[507,131],[541,130],[554,135],[584,135],[586,112],[610,115],[633,118],[656,126],
      [680,140],[720,141],[750,139],[802,146],[818,165],[800,178],[784,193],[775,210],[803,214],
      [828,226],[857,234],[857,294],[833,305],[824,317],[774,334],[752,348],[725,364],[699,366],
      [666,353],[631,377],[593,362],[553,374],[512,386],[473,394],[339,396],[323,386],[289,370],
      [266,373],[242,363],[195,363],[161,348],[122,332],[95,327],[82,307],[68,275],[38,252],[9,224]]),
    // 晒衣坡与回信埠之间的脚印可以一直走到底。北抵晒匾、绞盘和信包，南至绳栏内沿。
    local(...wharf,[[8,169],[47,175],[94,186],[139,190],[156,187],[144,174],[191,170],[248,160],
      [289,150],[339,143],[404,141],[431,139],[475,142],[514,143],[553,150],[578,163],[636,169],
      [669,163],[705,165],[733,155],[749,150],[743,126],[771,129],[795,146],[831,174],[856,195],
      [856,285],[816,293],[771,300],[722,313],[664,327],[610,343],[550,352],[501,364],
      [438,372],[401,371],[363,355],[320,363],[273,367],[227,370],[195,355],[148,352],[105,333],
      [79,311],[45,296],[8,290]])];

  // 冰钓孔、松岩、木桩和信筐。遮挡淡出只影响绘制，不移动占地。
  const oval=(u,v,w,h)=>Array.from({length:20},(_,i)=>{
    const a=i*Math.PI/10;
    return [u+w*Math.cos(a),v+h*Math.sin(a)]
  });
  const holes=[oval(-308,21,43,18),oval(229,145,26,14),oval(-887,234,14,10),oval(-2860,-349,28,12),
    // 铁砧、药橇（含弯辕）和坐犬。两次到镇时原画上的位置相同。
    local(...forge,[[227,116],[237,113],[262,113],[269,126],[245,132],[227,127]]),
    local(...forge,[[537,219],[547,215],[555,218],[564,209],[596,204],[611,208],[620,219],
      [625,233],[624,238],[572,248],[557,247],[552,239],[541,237],[536,230]]),
    local(...forge,[[638,218],[645,212],[651,211],[661,224],[665,232],[661,239],[642,239],[640,230]])];
  const rings=[...outlines,...holes].map(points=>{
    const edges=points.map(([u,v],i)=>{
      const [U,V]=points[(i+1)%points.length];
      const x=u/X,y=v/Y,endY=V/Y,dx=U/X-x,dy=endY-y;
      return {x,y,endY,dx,dy,len2:dx*dx+dy*dy}
    });
    const xs=edges.map(e=>e.x),ys=edges.map(e=>e.y);
    return {edges,x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)}
  });

  // 0 不可通行，1 湖与岭，2 接篮台，3 接信街，4 风炉镇，5 晒衣坡与回信埠。
  function island(x,y,extra=0,outlineOnly=false){
    if(!Number.isFinite(x)||!Number.isFinite(y))return 0;
    const r=foot+extra;
    let id=0;
    const count=outlineOnly?outlines.length:rings.length;
    for(let i=0;i<count;i++){
      const a=rings[i];
      if(x<a.x0-r||x>a.x1+r||y<a.y0-r||y>a.y1+r)continue;
      let inside=false;
      for(const e of a.edges){
        const u=x-e.x,v=y-e.y;
        // 用原端点比高度，避免共用顶点因浮点舍入被数两次或漏计。
        if((y<e.y)!==(y<e.endY)&&u<v*e.dx/e.dy)inside=!inside;
        const t=Math.max(0,Math.min(1,(u*e.dx+v*e.dy)/e.len2));
        const dx=u-t*e.dx,dy=v-t*e.dy;
        if(dx*dx+dy*dy<=r*r)return 0;
      }
      if(inside){
        if(i>=outlines.length)return 0;
        id=i+1;
      }
    }
    return id
  }
  const free=(x,y,sub=false,extra=0)=>island(x,y,extra)!==0;
  // 飞越钓孔、树冠或筐时仍在本岛上方。地点识别不借用落脚净距。
  const overground=(x,y)=>island(x,y,-foot,true)!==0;
  const deck=(x,y)=>island(x,y,4)===2;
  function zone(x,y){
    const town=district(x,y);
    if(town)return town;
    const u=x*X,v=y*Y;
    const ridge=(u+820)**2+(v-110)**2,lake=u*u+v*v;
    if((u+3030)**2+(v+460)**2<Math.min(ridge,lake))return 's13';
    return ridge<lake?'s04':'s10'
  }

  // 端点到边的距离已在 island 检查。再查边与移动线的相交及各顶点到移动线的距离。
  // 即使一次跨过整个钓孔，或者刚好擦过一块石尖，也不能穿墙。
  function segment(x,y,u,v,extra){
    const id=island(x,y,extra);
    if(!id||id!==island(u,v,extra))return false;
    const dx=u-x,dy=v-y,len2=dx*dx+dy*dy,r=foot+extra;
    if(!len2)return true;
    const left=Math.min(x,u)-r,right=Math.max(x,u)+r,top=Math.min(y,v)-r,bottom=Math.max(y,v)+r;
    for(const a of rings){
      if(right<a.x0||left>a.x1||bottom<a.y0||top>a.y1)continue;
      for(const e of a.edges){
        const ax=e.x-x,ay=e.y-y,side=dx*ay-dy*ax;
        const proj=ax*dx+ay*dy;
        if(proj>=0&&proj<=len2&&side*side<=r*r*len2)return false;
        const cross=dx*e.dy-dy*e.dx;
        if(!cross)continue;
        const t=(ax*e.dy-ay*e.dx)/cross,s=-side/cross;
        if(t>=0&&t<=1&&s>=0&&s<=1)return false;
      }
    }
    return true
  }
  const clear=(x,y,u,v)=>segment(x,y,u,v,0);

  // 16 单位步长，网格点额外缩进 12。对角移动的半程小于 12，整段不越界。
  // 五块地面共用网格。四周各留一圈空格，避免索引在行末串行。
  const step=16;
  const ox=Math.floor(Math.min(...rings.map(a=>a.x0))/step)*step-step;
  const oy=Math.floor(Math.min(...rings.map(a=>a.y0))/step)*step-step;
  const cols=Math.ceil((Math.max(...rings.map(a=>a.x1))-ox)/step)+2;
  const rows=Math.ceil((Math.max(...rings.map(a=>a.y1))-oy)/step)+2;
  const mask=new Uint8Array(cols*rows),nodes=[];
  function cell(x,y){
    const a=Math.round((x-ox)/step),b=Math.round((y-oy)/step);
    return a>=0&&a<cols&&b>=0&&b<rows?b*cols+a:-1
  }
  const point=i=>({x:ox+(i%cols)*step,y:oy+Math.floor(i/cols)*step});
  for(let i=0;i<mask.length;i++){
    const p=point(i);
    mask[i]=island(p.x,p.y,12);
    if(mask[i])nodes.push(i);
  }
  const grid={step,cols,rows,mask,point,cell};
  function closest(x,y,visible){
    const center=cell(x,y);
    if(mask[center])return center;
    let best=-1,distance=Infinity;
    // 当前脚点接入网格时只看附近可直达的节点，远处点击才需要全图吸附。
    if(visible){
      for(let row=-3;row<=3;row++)for(let col=-3;col<=3;col++){
        const i=center+row*cols+col;
        if(!mask[i])continue;
        const p=point(i),d=(p.x-x)**2+(p.y-y)**2;
        if(d<distance&&clear(x,y,p.x,p.y)){best=i;distance=d}
      }
      return best
    }
    for(const i of nodes){
      const p=point(i),d=(p.x-x)**2+(p.y-y)**2;
      if(d>=distance)continue;
      best=i;distance=d;
    }
    return best
  }
  const landing=(x,y)=>free(x,y)&&closest(x,y,true)>=0;
  function snap(x,y){
    if(!Number.isFinite(x)||!Number.isFinite(y)){x=0;y=0}
    x=Math.max(-4608,Math.min(4608,x));
    y=Math.max(-4096,Math.min(4096,y));
    if(landing(x,y))return {x,y};
    return point(closest(x,y,false))
  }
  function move(x,y,dx,dy){
    if(!free(x,y))({x,y}=snap(x,y));
    if(!Number.isFinite(Math.hypot(dx,dy)))return {x,y};
    if(clear(x,y,x+dx,y+dy))return {x:x+dx,y:y+dy};
    const n=Math.ceil(Math.hypot(dx,dy)/5);
    dx/=n;dy/=n;
    for(let j=0;j<n;j++){
      if(clear(x,y,x+dx,y+dy)){x+=dx;y+=dy;continue}
      const a=dx&&clear(x,y,x+dx,y),b=dy&&clear(x,y,x,y+dy);
      if(a&&(!b||Math.abs(dx)>Math.abs(dy)))x+=dx;
      else if(b)y+=dy;
      else break;
    }
    return {x,y}
  }

  // 分离的地面间不生成步行路线。先沿共用网格找通路，再跳过能直达的中间点。
  // 中途留出 8 单位余量，保留 05 的 6 单位转弯判定，首尾允许贴近交互物。
  const dirs=[1,-1,cols,-cols,cols+1,cols-1,1-cols,-1-cols];
  const prev=new Int32Array(mask.length),queue=new Int32Array(mask.length);
  function path(x,y,tx,ty){
    if(!free(x,y))return [];
    const target=snap(tx,ty);
    const {x:u,y:v}=target;
    if(x===u&&y===v||island(x,y)!==island(u,v))return [];
    if(segment(x,y,u,v,8))return [target];
    const start=closest(x,y,true),end=closest(u,v,true);
    if(start<0||end<0)return [];
    prev.fill(-1);prev[start]=start;queue[0]=start;
    for(let i=0,tail=1;i<tail&&prev[end]<0;i++){
      const n=queue[i];
      for(const d of dirs){
        const m=n+d;
        if(mask[m]&&prev[m]<0){prev[m]=n;queue[tail++]=m}
      }
    }
    if(prev[end]<0)return [];
    const back=[target];
    for(let n=end;n!==start;n=prev[n])back.push(point(n));
    back.push(point(start));
    const route=[];
    let index=back.length-1;
    while(index>=0){
      let next=0;
      while(next<index&&!segment(x,y,back[next].x,back[next].y,8))next++;
      const p=back[next];
      if(p.x!==x||p.y!==y)route.push(p);
      x=p.x;y=p.y;index=next-1;
    }
    return route
  }
  const no=()=>false,zero=()=>0;
  return {free,overground,snap,landing,move,clear,los:clear,path,deck,district,zone,grid,outlines,holes,
    water:no,coast:no,height:zero,base:zero}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=QGeo;
