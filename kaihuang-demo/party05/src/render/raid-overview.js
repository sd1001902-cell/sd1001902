// 包含于 khDistrict。全图从分区底画按本局方位拼接。图内每个像素只有一个选区，选路和攻略留给放大后的分区。
const spreads=new WeakMap(),bookmarks=new WeakMap();
function spreadLayout(g,m){
  const yd=g.ydRaid,tq=g.khLand,geometry=yd&&ydAtlasGeometry;
  const {x,y,w,side,left,right,tabs,close}=m;
  const strip=g.dgId==='night';
  const b=strip?{x:left,y:m.b.y,w:right+side-left,h:m.full-57}:{x:m.b.x,y:m.b.y,w:right+side-m.b.x,h:m.full};
  // 幽都狱的桥口在真实通行分界处裁开，北沿留出殿檐。画面共用全境投影，门闸按实际位置标注。
  const view=geometry?.[0];
  const sx=yd?.922*b.w/view.w:0,sy=yd?.88*b.h/view.h:0;
  const X=q=>b.x+b.w/2+(q-view.x)*sx,Y=q=>b.y+b.h/2+(q-view.y)*sy;
  const cross=yd?X(3340):b.x+b.w*(tq?.314:.5),mid=yd?Y(-2360):b.y+b.h*(tq?.697:.5);
  const L=b.x,U=b.y,R=L+b.w,B=U+b.h,band=U+b.h*.29;
  const rects=tq?[[L,mid,R,B],[L,U,cross,mid],[cross,U,R,band],[cross,band,R,mid]]:
    [[L,mid,cross,B],[L,U,cross,mid],yd?[cross,U,R,mid]:[cross,mid,R,B],yd?[cross,mid,R,B]:[cross,U,R,mid]];
  const flags=yd?null:tq?khLandFlags(g):ntLifeFlags(g);
  const tiles=g.map.regions.map((r,i)=>{
    const reg=r.id,[x,y,rgt,bot]=rects[i],w=rgt-x,h=bot-y;
    const key=(yd?'reg':'region:')+reg;
    const area=geometry?.[reg],rooms=yd?area.rooms:g.map.zones.filter(z=>z.reg===reg);
    let sheetBox={x,y,w,h};
    if(yd){
      const unit=project(g,{x:0,y:0,w:1,h:1},reg,area),W=sx/unit.sx,H=sy/unit.sy;
      sheetBox={x:X(0)-W*unit.X(0),y:Y(0)-H*unit.Y(0),w:W,h:H}
    }
    if(tq&&reg===4){
      // 断柱是两排石台。左右露出云海，防止圆形祭坛被横向拉成长条。
      const W=Math.min(w,h*1.59);
      sheetBox={x:x+(w-W)*.58,y:y-h*.045,w:W,h:h*1.09}
    }
    const pr=project(g,sheetBox,reg,area);
    const bosses=rooms.filter(z=>z.boss),defeated=z=>(yd?g.ydKills.includes(z.boss):flags[tq?z.boss:z.boss.slice(3)])||
      g.bossU.some(e=>e.mob===z.boss&&!e.alive);
    const done=bosses.filter(defeated).length;
    const skipped=yd&&reg<(g.ydStartReg||1);
    const locked=yd?!ydUnlocked(g,reg):tq?!!khLandLock(g,rooms[0]):!ntRegionOpen(g,reg);
    const name=yd||tq?r.n:['外城与集市','西翼','东翼','王宫与龙巢'][i];
    return {x,y,w,h,reg,key,name,locked,skipped,bosses,done,area,rooms,pr,b:sheetBox,sheetBox}
  });
  const gates=[];
  if(yd){
    for(const door of ydLocks)gates.push({x:X(door.x),y:Y(door.y),open:ydUnlocked(g,door.reg+1)})
  }else for(const wall of g.map.walls){
    const gate=wall.gate;if(!gate)continue;
    const point=reg=>{
      const p=tiles[reg-1].pr,h=wall.a==='h';
      return [p.X(h?gate.c:wall.at),p.Y(h?wall.at:gate.c)]
    };
    const [a,z]=gate.link.map(point);
    gates.push({x:(a[0]+z[0])/2,y:(a[1]+z[1])/2,open:tq?g.gates[gate.r]:ntGateOpen(g,gate),a,z})
  }
  const rows=tiles.map(({reg,key},i)=>strip?
    {reg,key,x:L+i*(b.w+6)/4,y:B+8,w:(b.w-18)/4,h:48}:
    {reg,key,x:left,y:U+25+i*(b.h-61)/4,w:side,h:(b.h-61)/4-4});
  const hits=[...tabs,close,...tiles.map(({x,y,w,h,key})=>({x,y,w,h,key})),...rows];
  return {...m,title:strip?m.location:'',strip,mode:'all',b,tiles,gates,rows,hits,buttons:[...tabs,close],action:null,marks:[],labels:[],wide:true}
}

// 保留浏览点与角色定位两套数据。查看锁区不会写入行军路线，也不随存档持久化。
function turnPage(g,key,point){
  const from=g.ydRaid?g.ydMapMode:HUD.ntAtlas?.mode;
  const all=key==='all'||key==='view:all',into=from==='all'&&/^(reg[1-4]|region:[1-4]|zone|view:region)$/.test(key);
  const out=all&&(from==='zone'||from==='region');
  if(!into&&!out){if(key==='near'||key==='view:near')bookmarks.delete(g);return}
  const m=layout(g),reg=into&&/[1-4]$/.test(key)?+key.slice(-1):m.reg;
  const t=into&&m.tiles[reg-1],old=bookmarks.get(g);
  let anchor=old?.reg===reg?old.anchor:null;
  if(t&&point.x>=t.x&&point.x<=t.x+t.w&&point.y>=t.y&&point.y<=t.y+t.h)
    anchor={x:(point.x-t.x)/t.w,y:(point.y-t.y)/t.h};
  const moving=!!districtArt(g)&&!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  bookmarks.set(g,{reg,anchor,into,start:moving?g.t:-1,from:m})
}
function zooming(g){
  const q=bookmarks.get(g);
  return !!q?.from&&q.start>=0&&g.t>=q.start&&g.t-q.start<.23
}
// 画面只有一个取景框。先裁整幅底图，最后以完全对齐的分区底画补足边缘。
function zoomPage(c,g,m,frame){
  const q=bookmarks.get(g);
  if(!q?.from)return false;
  if(!zooming(g)||m.reg!==q.reg||m.w!==q.from.w||m.h!==q.from.h||
      (q.into?m.mode!=='region':m.mode!=='all')){q.from=null;return false}
  const chart=q.into?q.from:m,detail=q.into?m:q.from,tile=chart.tiles[q.reg-1];
  const t=(g.t-q.start)/.23,p=q.into?t:1-t;
  const ease=u=>u*u*(3-2*u);
  const tween=(a,d,k)=>({x:a.x+(d.x-a.x)*k,y:a.y+(d.y-a.y)*k,w:a.w+(d.w-a.w)*k,h:a.h+(d.h-a.h)*k});
  // 先把取景范围收进分区，再补原图。四周不露相邻分区的直边。
  const clip=tween(chart.b,detail.b,ease(p)),crop=tween(chart.b,tile.sheetBox,ease(Math.min(1,p/.72)));
  c.save();rr(c,clip.x,clip.y,clip.w,clip.h,6);c.clip();
  c.fillStyle='#0b1725';c.fillRect(clip.x,clip.y,clip.w,clip.h);
  c.translate(clip.x,clip.y);c.scale(clip.w/crop.w,clip.h/crop.h);c.translate(-crop.x,-crop.y);
  spreadGround(c,g,chart);
  if(p>.6){
    c.save();c.globalAlpha=ease(Math.min(1,(p-.6)/.3));terrain(c,g,tile);c.restore()
  }
  c.restore();frame(clip.x,clip.y,clip.w,clip.h,null,'#c9ad73',6);
  return true
}
// 先画共同的深渊、云海或夜色。底画的留白在交界处逐渐让出，路从两侧真实门口延至对岸。
function spreadGround(c,g,m){
  const {b,tiles,gates}=m,yd=g.ydRaid,tq=g.khLand;
  const img=districtArt(g),bg=yd?ydArt.abyss:khRaidTile(g,tq?'void':'sky');
  const stamp=[b.x,b.y,b.w,b.h,g.ntLower==null?0:1+Math.floor(clamp((g.t-g.ntLower)*10,0,11))].join(',');
  let entry=spreads.get(g);
  if(!entry||entry.img!==img||entry.stamp!==stamp||entry.bg!==bg||(!img&&g.t>entry.at+.45)){
    const cv=entry?.cv||document.createElement('canvas');
    const w=Math.ceil(b.w*2),h=Math.ceil(b.h*2);
    cv.width=w;cv.height=h;
    const dst=cv.getContext('2d');
    dst.save();dst.scale(w/b.w,h/b.h);dst.translate(-b.x,-b.y);
    dst.fillStyle=tq?'#345469':'#102238';dst.fillRect(b.x,b.y,b.w,b.h);
    if(bg?.width){dst.globalAlpha=yd?.74:.58;dst.drawImage(bg,b.x,b.y,b.w,b.h);dst.globalAlpha=1}
    const layer=document.createElement('canvas');
    for(const tile of tiles){
      const {x,y,w:W,h:H,sheetBox:s}=tile;
      layer.width=Math.ceil(W*2);layer.height=Math.ceil(H*2);
      const p=layer.getContext('2d');
      p.save();p.scale(layer.width/W,layer.height/H);p.translate(-x,-y);
      terrain(p,g,tile);
      p.globalCompositeOperation='destination-in';
      const feather=(u,v,dx,dy)=>{
        const ramp=p.createLinearGradient(u,v,u+dx,v+dy);
        ramp.addColorStop(0,'#0000');ramp.addColorStop(.62,'#000b');ramp.addColorStop(1,'#000');
        p.fillStyle=ramp;p.fillRect(x,y,W,H)
      };
      const fx=yd?16:tq?14:11,fy=yd?11:tq?7:14;
      if(x>b.x||s.x>x)feather(Math.max(s.x,x),y,fx,0);
      if(y>b.y||s.y>y)feather(x,Math.max(s.y,y),0,fy);
      if(x+W<b.x+b.w-.1||s.x+s.w<x+W)feather(Math.min(x+W,s.x+s.w),y,-fx,0);
      if(y+H<b.y+b.h-.1||s.y+s.h<y+H)feather(x,Math.min(y+H,s.y+s.h),0,-fy);
      p.restore();dst.drawImage(layer,x,y,W+.25,H+.25)
    }
    if(yd){
      // 分界与第一道闸不重合，桥连续跨过边界，闸单独标在真正的哨口。
      const cut=tiles[0].y;
      for(let i=0;i<gates.length;i++){
        const d=gates[i],x=i===1?tiles[1].x+tiles[1].w:d.x,y=i===1?d.y:cut;
        const r=i===1?17:13;
        crossing(dst,[x-(i===1?r:0),y-(i===1?0:r)],[x+(i===1?r:0),y+(i===1?0:r)],i===1?10:14)
      }
    }else{
      for(const door of gates)crossing(dst,door.a,door.z,tq?10:13)
    }
    dst.restore();entry={img,bg,cv,stamp,at:g.t};spreads.set(g,entry)
  }
  c.drawImage(entry.cv,b.x,b.y,b.w,b.h)
}
function crossing(c,a,z,width){
  const dx=z[0]-a[0],dy=z[1]-a[1],len=Math.hypot(dx,dy)+4;
  const h=width/2;
  c.save();c.translate((a[0]+z[0])/2,(a[1]+z[1])/2);c.rotate(Math.atan2(dy,dx));
  c.fillStyle='#070e19a0';c.fillRect(-len/2,-h-2,len,width+5);
  c.fillStyle='#38383d';c.fillRect(-len/2,-h,len,width);
  const n=Math.ceil(len/4),stride=len/n;
  for(let i=0;i<n;i++){
    c.fillStyle=['#6e6861','#625d56','#58545a'][i%3];c.fillRect(-len/2+i*stride,-h,stride-.7,width)
  }
  for(const k of [-1,1]){
    c.fillStyle='#bf9658';c.fillRect(-len/2,k*h-1,len,1);
    for(let i=0;i<=n;i+=3){
      const u=-len/2+i*stride;
      c.fillStyle='#251e20';c.fillRect(u-1.5,k*h-1.6,3,3.8);
      c.fillStyle='#f7cf86';c.fillRect(u-1,k*h-1.6,2,2)
    }
  }
  c.restore()
}
function drawOverview(c,g,m,{text,dot,frame,fade}){
  const {b,rows,tiles,reg,location,left,side,current}=m,low=b.y+b.h;
  if(!m.strip){
    text('选择分区',left+1,b.y+10,14,gold,'left');
    text('所在  ·  '+location,left+1,low-9,13,jade,'left',side-1)
  }
  for(const [i,a] of rows.entries()){
    const t=tiles[i],on=t.reg===reg,{x,y,w,h}=a;
    const shade=on?fade(y,h,'#235e59','#143c3e'):fade(y,h,'#253a4c','#182b39');
    frame(x,y,w,h,shade,on?'#65dace':'#405668');
    if(on){c.fillStyle=jade;c.fillRect(x+1,y+7,2,h-14)}
    text(t.name,x+10,y+h*.32,15,on?jade:ivory,'left',w-32,650);
    text(t.skipped?'已略过':t.locked?'未解锁':'首领  '+t.done+' / '+t.bosses.length,x+10,y+h*.72,12,on?jade:soft,'left',w-33,500);
    text('›',x+w-12,y+h/2,18,on?jade:soft);
    if(t.reg===current)dot(x+w-30,y+h*.7,4,'#5af5eb')
  }
  c.save();rr(c,b.x,b.y,b.w,b.h,6);c.clip();
  spreadGround(c,g,m);
  const vignette=c.createRadialGradient(b.x+b.w*.5,b.y+b.h*.5,b.h*.21,b.x+b.w*.5,b.y+b.h*.5,b.w*.6);
  vignette.addColorStop(0,'#06142a08');vignette.addColorStop(1,'#03112377');
  c.fillStyle=vignette;c.fillRect(b.x,b.y,b.w,b.h);
  const cur=tiles[current-1],px=cur.pr.X(g.player.x),py=cur.pr.Y(g.player.y);
  for(const d of m.gates){
    const {x,y,open}=d;
    if(open){dot(x,y,3.7,jade);continue}
    c.save();c.translate(x,y);c.beginPath();c.arc(0,-2.4,3.4,Math.PI,TAU);
    c.strokeStyle='#0b111c';c.lineWidth=4;c.stroke();c.lineWidth=1.5;c.strokeStyle=gold;c.stroke();
    frame(-5.5,-2.2,11,8,'#482f20','#ffd082',2);
    c.fillStyle=gold;c.fillRect(-.8,0,1.6,3.4);c.restore()
  }
  for(const t of tiles){
    const sel=t.reg===reg;
    const u=t.x+t.w/2,W=t.name.length*16+31;
    let v=t.y+t.h*.5;
    if(Math.abs(u-px)<W/2+13&&Math.abs(v-py)<26)v+=py>=v?-Math.min(30,t.h*.26):Math.min(30,t.h*.26);
    const wash=c.createRadialGradient(0,0,0,0,0,W*.71);
    wash.addColorStop(0,'#020711dc');wash.addColorStop(.55,'#06111c93');wash.addColorStop(1,'#04132100');
    c.save();c.translate(u,v);c.scale(1,.49);c.fillStyle=wash;c.fillRect(-W,-W,W*2,W*2);c.restore();
    text(t.name,u,v,16,sel?'#ffe0a1':'#fff4db','center',W-17,700,4);
    if(sel){
      c.fillStyle=gold;
      for(const sign of [-1,1]){
        c.save();c.translate(u+sign*(W/2-5),v);c.rotate(Math.PI*.25);
        c.fillRect(-2,-2,4,4);c.restore()
      }
    }
  }
  const memo=bookmarks.get(g);
  if(memo?.anchor&&memo.reg===reg){
    const t=tiles[reg-1],p=memo.anchor,u=t.x+p.x*t.w,v=t.y+p.y*t.h;
    if(Math.hypot(u-px,v-py)>20){
      c.beginPath();for(let k=0;k<4;k++){const a=k*Math.PI/2;c.moveTo(u+8*Math.cos(a-.42),v+8*Math.sin(a-.42));c.arc(u,v,8,a-.42,a+.42)}
      c.lineWidth=3;c.strokeStyle='#291a15';c.stroke();c.lineWidth=1.5;c.strokeStyle=gold;c.stroke()
    }
  }
  dot(px,py,12,'#6efaf435','#61e9e780',1);
  dot(px,py,8,'#11232a','#fff8e1',1.8);dot(px,py,5.4,'#59f8ed','#0f2933',.75);
  c.restore();frame(b.x,b.y,b.w,b.h,null,'#c9ad73',6)
}
