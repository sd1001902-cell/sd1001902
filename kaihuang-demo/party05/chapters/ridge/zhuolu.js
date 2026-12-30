// 涿鹿十八处共用连续地面。实景图块横跨地名边界，地标按脚点与角色一起排序。
const Zhuolu=(()=>{
  const {density,step,areas,sprites,safe,paths,tiles,art,left,top}=@@ZHUOLU@@;
  const Z=.85,T=.527,ref=QPts.g10;
  const originX=ref.x*Z-876/density,originY=ref.y*T-1394/density;
  const root='art/zhuolu/',cache=new Map(),props=[],zones=new Map(),grid=new Map();
  const sx=originX+left/density,sy=originY+top/density,span=step/density;
  let now=0;
  for(const [i,j] of tiles)grid.set(j*128+i,'plain-'+i+'-'+j);
  function covers(u,v){
    const x=(u-originX)*density,y=(v-originY)*density;
    outer:for(const a of safe){
      for(let i=0,j=a.length-1;i<a.length;j=i++){
        const [x0,y0]=a[j],[x1,y1]=a[i];
        if((x1-x0)*(y-y0)<(x-x0)*(y1-y0))continue outer
      }
      return true
    }
    return false
  }
  for(const a of areas){
    const p=QPts[a.id],u=p.x*Z-a.ox/density,v=p.y*T-a.oy/density;
    for(const id of a.ids)zones.set(id,[]);
    for(const line of a.walls){
      const data=[];
      for(let i=0;i<line.length;i+=2)data.push((u+line[i]/density)/Z,(v+line[i+1]/density)/T);
      zones.get(a.id).push(data)
    }
    // 图集索引、接地点、逻辑宽、碰撞半径和水平朝向。大型地标按多边形占地。
    for(const [type,X,Y,w,rx,ry,flip=0] of a.props){
      const U=u+X/density,V=v+Y/density,[cx,cy,sw,sh,ax,ay,sheet]=sprites[type];
      props.push({type,u:U,v:V,x:U/Z,y:V/T,cx,cy,sw,sh,ax,ay,sheet:art[sheet],w,h:w*sh/sw,flip,rx:rx/Z,ry:ry/T,layered:true})
    }
  }
  // 沿高清地面的实绘路网放置巡游怪，远离营地和任务落点。
  function lanes(){
    const map=new Map();
    for(const [i,line] of paths.entries()){
      const row=[];
      for(let j=2;j<line.length;j+=2){
        const x=line[j],y=line[j+1];
        row.push({u:originX+x/density,v:originY+y/density,angle:Math.atan2(y-line[j-1],x-line[j-2]),r:Math.sin((x-y)*.019)})
      }
      map.set(i,row)
    }
    return map
  }
  function near(p,l,t,r,b){
    return p.u+p.w>=l&&p.u-p.w<=r&&p.v+p.h*.4>=t&&p.v-p.h<=b
  }
  function visibleSheets(l,t,r,b){
    const keys=new Set();
    for(const p of props)if(near(p,l,t,r,b))keys.add(p.sheet);
    return keys
  }
  function get(id,op,priority=false){
    let q=cache.get(id);
    if(!q||(q.failed&&(op||now-q.failed>160))){
      const img=new Image();img.decoding='async';
      if(priority)img.fetchPriority='high';
      q={img,ok:false};cache.set(id,q);
      q.task=new Promise(resolve=>ChapterArt.request(img,root+id+'.webp',op,ok=>{
        q.ok=ok;
        if(!ok)q.failed=now||1;
        resolve(ok)
      }))
    }
    if(priority&&!q.ok&&q.img.fetchPriority!=='high')q.img.fetchPriority='high';
    q.use=now;return q
  }
  function each(l,t,r,b,fn){
    const x0=Math.floor((l-sx)/span),x1=Math.floor((r-sx)/span);
    const y0=Math.floor((t-sy)/span),y1=Math.floor((b-sy)/span);
    for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
      const k=grid.get(j*128+i);
      if(k)fn(k,sx+i*span,sy+j*span)
    }
  }
  async function load(p,op){
    const x=p.x*Z,y=p.y*T,jobs=[];
    each(x-905,y-525,x+905,y+525,(k,u,v)=>{
      jobs.push(get(k,op,u<x+650&&u+span>x-650&&v<y+330&&v+span>y-330).task)
    });
    if(!jobs.length)return;
    for(const k of visibleSheets(x-905,y-525,x+905,y+525))jobs.push(get(k,op,true).task);
    if(!(await Promise.all(jobs)).every(Boolean))throw Error('涿鹿地块未载入')
  }
  // 裂石落在原有石脊或深水占地上。大块被推走后，地表只留不挡路的碎石。
  function scree(c,l,t,r,b){
    for(const [id,key,X,Y] of [['g04','m23',421,72],['g15','m35',406,77]]){
      const p=QXY(id,X,Y),x=p.x*Z,y=p.y*T;
      if(x<l-115||x>r+115||y<t-38||y>b+153)continue;
      const cleared=Journey.has(key);
      const [cx,cy,sw,sh,ax,ay,k]=sprites[cleared?9:3];
      const sheet=get(art[k],null,true);
      if(!sheet.ok)continue;
      const w=cleared?69:143,h=w*sh/sw;
      c.drawImage(sheet.img,cx,cy,sw,sh,x-ax*w,y-ay*h,w,h);
    }
  }
  // 湿滩留下两瓣蹄印，按原画的脚点缩放，和人物、寻路点共用同一个投影。
  const tracks=[];
  for(const [id,x0,y0,x1,y1,n] of [
    ['g02',350,234,526,297,9],['g03',260,191,544,267,14],
    ['g05',208,166,550,274,17],['g15',197,282,603,123,20],
    ['g16',399,266,467,88,9],['g18',103,243,653,187,22]
  ]){
    for(let i=0;i<n;i++){
      const f=i/(n-1),s=i%2?1:-1;
      const p=QXY(id,x0+(x1-x0)*f+3*s,y0+(y1-y0)*f+Math.sin(f*6)*11+s*5);
      tracks.push([p.x*Z,p.y*T,Math.atan2(y1-y0,x1-x0)+s*.14]);
    }
  }
  function sign(c,l,t,r,b){
    c.fillStyle='rgba(44,29,18,.56)';c.strokeStyle='rgba(237,207,155,.36)';c.lineWidth=.86;
    for(const [u,v,a] of tracks){
      if(u<l-10||u>r+10||v<t-10||v>b+10)continue;
      c.save();c.translate(u,v);c.scale(1,.62);c.rotate(a);
      for(const side of [-1,1]){
        c.beginPath();c.ellipse(0,2.6*side,4.7,1.95,-.19*side,0,Math.PI*2);c.fill();c.stroke()
      }
      c.restore()
    }
  }
  // 骑马下坡、拐弯前即请求下一段沿途的图块。限定前瞻总路程，避免点一次地图就加载整章。
  function ahead(g){
    const route=g?.ridge?.road;
    if(!route?.length){
      // 摇杆骑行也提前取下一屏，未移动时不额外占缓存。
      const p=g?.player;
      if(!p?.moving||!g.khRide)return;
      const dx=p.x-p.px,dy=p.y-p.py,len=Math.hypot(dx,dy);
      if(!(len>.01))return;
      const u=(p.x+dx*520/len)*Z,v=(p.y+dy*520/len)*T;
      each(u-490,v-257,u+490,v+257,id=>get(id,null,true));
      return;
    }
    let x=g.player.x,y=g.player.y,remaining=1180;
    for(const p of route){
      const dx=p.x-x,dy=p.y-y,d=Math.hypot(dx,dy);
      if(!d)continue;
      const len=Math.min(d,remaining),n=Math.ceil(len/410);
      for(let i=1;i<=n;i++){
        const f=i*len/(d*n),u=(x+dx*f)*Z,v=(y+dy*f)*T;
        each(u-516,v-291,u+516,v+291,id=>get(id,null,true))
      }
      remaining-=len;
      if(remaining<=0)break;
      x=p.x;y=p.y
    }
  }
  // 使用与前景相同的裁切框和缓存，地面草叶与碎石不额外建实体。
  function wayside(c,id,width){
    const [u,v,sw,sh,,,k]=sprites[id],sheet=get(art[k]);
    if(!sheet.ok)return;
    const h=width*sh/sw;
    c.drawImage(sheet.img,u,v,sw,sh,-width/2,-h,width,h)
  }
  function draw(c,l,t,r,b,scale,x,y,dx,dy,ox,oy,g){
    now++;
    const X=s=>((Math.round((x+s*scale)*dx+ox)-ox)/dx-x)/scale;
    const Y=s=>((Math.round((y+s*scale)*dy+oy)-oy)/dy-y)/scale;
    let close=false;
    each(l-443,t-283,r+443,b+283,(k,u,v)=>{
      const live=u<r&&u+span>l&&v<b&&v+span>t;
      close=true;const q=get(k,null,live);
      if(!live)return;
      const L=X(u),U=Y(v),w=X(u+span)-L,h=Y(v+span)-U;
      if(q.ok)c.drawImage(q.img,L,U,w,h);
      else if(IMAGES.surveyG?.naturalWidth){
        const m=IMAGES.surveyG,zx=m.naturalWidth/(9600*Z),zy=m.naturalHeight/(8192*T);
        c.drawImage(m,(u+4800*Z)*zx,(v+4096*T)*zy,span*zx,span*zy,L,U,w,h)
      }
    });
    if(close){
      ahead(g);
      if(typeof khEco!=='undefined')khEco.get('field14')?.ground?.(c,g,l,t,r,b,wayside);
      c.save();sign(c,l,t,r,b);scree(c,l,t,r,b);c.restore();
      for(const k of visibleSheets(l-380,t-244,r+380,b+244))get(k,null,true);
      // 椭圆接地阴影仅占地，不随树冠淡出，绘制顺序始终在战斗预警下。
      for(const p of props){
        if(!near(p,l,t,r,b)||!cache.get(p.sheet)?.ok)continue;
        if([23,28,43,45,46].includes(p.type))continue;
        const radius=p.type===1?p.w*.39:p.type===19?p.w*.49:p.type===18?p.w*.287:Math.max(15,p.rx*1.58,p.w*.36);
        c.save();c.translate(p.u,p.v);c.scale(radius,radius*(p.type===19?.25:.42));
        const shade=c.createRadialGradient(0,0,0,0,0,1);
        shade.addColorStop(0,'rgba(27,19,11,.70)');shade.addColorStop(.58,'rgba(28,21,14,.36)');shade.addColorStop(1,'rgba(28,21,14,0)');
        c.fillStyle=shade;c.fillRect(-1,-1,2,2);c.restore()
      }
    }
    if(cache.size>32)for(const [k,q] of [...cache].sort((a,b)=>a[1].use-b[1].use)){
      if(cache.size<=32||q.use===now)break;
      if(q.ok||q.failed)cache.delete(k)
    }
  }
  function list(g,out,vis){
    if(g.ridge.id[0]!=='g')return;
    Beast.animals(g,out,vis);
    for(const p of props)if(vis(p.x,p.y,Math.max(p.w,p.h)+102)&&cache.get(p.sheet)?.ok)out.push([p.y,55,p])
  }
  // 巨树、车轮和整座羊圈只在挡住骑手的局部让出视野。共用一张临时画布。
  let cutout=null;
  function reveal(img,p,dx,dy){
    const w=Math.ceil(p.w*density),h=Math.ceil(p.h*density);
    if(!cutout)cutout=document.createElement('canvas');
    if(cutout.width!==w||cutout.height!==h){cutout.width=w;cutout.height=h}
    const ctx=cutout.getContext('2d');
    ctx.clearRect(0,0,w,h);
    ctx.drawImage(img,p.cx,p.cy,p.sw,p.sh,0,0,w,h);
    const x=p.ax*w+dx*density,y=p.ay*h-(dy+35)*density;
    ctx.save();
    ctx.globalCompositeOperation='destination-out';
    ctx.globalAlpha=1-p.alpha;
    const hole=ctx.createRadialGradient(x,y,37*density,x,y,131*density);
    hole.addColorStop(0,'#000');hole.addColorStop(.32,'rgba(0,0,0,.94)');hole.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=hole;ctx.fillRect(0,0,w,h);ctx.restore();
    return cutout
  }
  function prop(c,g,p){
    const [x,y]=W2S(p.x,p.y),s=VIEW.z/Z,w=s*p.w,h=s*p.h;
    const dx=(g.player.x-p.x)*Z*(p.flip?-1:1),dy=(p.y-g.player.y)*T;
    const side=p.type===19?.09:p.type===18?.10:.055;
    const hit=Math.min(dx+p.w*(p.ax-side)+13,p.w*(1-side-p.ax)-dx+13,dy+5,p.h*(p.ay-.05)-dy);
    const goal=hit>0?1-.74*Math.min(1,hit/19):1;
    p.alpha=p.alpha==null?goal:p.alpha+(goal-p.alpha)*.4;
    c.save();c.translate(x,y);if(p.flip)c.scale(-1,1);
    const img=cache.get(p.sheet).img;
    if(p.type>=18&&p.w>126&&p.alpha<.998)c.drawImage(reveal(img,p,dx,dy),-w*p.ax,-h*p.ay,w,h);
    else{
      c.globalAlpha*=p.alpha*(p.type===1?.78:1);
      c.drawImage(img,p.cx,p.cy,p.sw,p.sh,-w*p.ax,-h*p.ay,w,h)
    }
    c.restore()
  }
  return {zones,props,lanes,covers,draw,list,prop,load,release(){cache.clear();cutout=null;for(const p of props)delete p.alpha}}
})();
