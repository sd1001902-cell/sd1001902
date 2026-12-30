// 水系三境。只对显示队列做局部调序，保留原始纵深、角色脚点、命中、镜头和水线。
// 单位仍走本帧原来的绘制函数，避免重画骨架、半透明叠影和重复播放受击效果。
const khArtRead=(()=>{
  function active(g){
    return g?.kind==='dungeon'&&(g.dgId==='xiong'||g.dgId==='liubo'||g.dgId==='xuangong')
  }
  function defer(list,moves){
    if(!moves.size)return list;
    const later=new Map(),order=[];
    for(const item of list)if(moves.has(item)){
      const at=moves.get(item);
      if(!later.has(at))later.set(at,[]);
      later.get(at).push(item)
    }
    for(let i=0;i<list.length;i++){
      if(!moves.has(list[i]))order.push(list[i]);
      const add=later.get(i);if(add)order.push(...add)
    }
    return order
  }
  function prepare(g,list,al,z){
    if(!active(g))return null;
    const bodies=[],faces=[],moves=new Map(),rocks=new Map(),marked=new Set();
    const map=g.dgId==='xiong'&&typeof khAtlas==='function'&&khAtlas(g);
    for(let i=0;i<list.length;i++){
      const row=list[i],[,k,u]=row;
      if((k===1&&u.team===0&&!(u.swal>0)||k===6&&u.pet)&&u.alive){
        const pet=k===6,v=pet?u.pet:u;
        const wx=lerp(v.px,v.x,al),wy=lerp(v.py,v.y,al),[x,y]=W2S(wx,wy);
        if(x< -40||x>LW+40||y<0||y>LH+98)continue;
        const h=(pet?28:62)*z,half=(pet?19:15)*z;
        const box={x,top:y-h,bottom:y+3,half,id:u.id,pet};
        faces.push(box);
        if(pet||u!==g.player)bodies.push({row,x,y,h,half,wx,wy,pet});
        continue
      }
      if(!bodies.length)continue;
      if(k===1&&u.kind==='boss'&&u.alive&&u.combat&&!u.def?.sunk&&!u.fly&&!u.m7down){
        const pose=anPose(g,u,al);
        const [x,y]=W2S(lerp(u.px,u.x,al)+(pose?.ox||0),lerp(u.py,u.y,al)+(pose?.oy||0));
        const w=khBossWidth(u,z),h=khBossHeight(u)*z;
        for(const a of bodies){
          if(Math.abs(x-a.x)>w*.52+a.half||a.y<y-h-6||a.y-a.h>y+4)continue;
          moves.set(a.row,i);if(!a.pet)marked.add(a.row[2].id);
        }
      }else if(k===48&&map&&u.t>=4&&u.t<=6){
        // 凶水泽苔岩按地图原图的可见边界计算。树、导航和碰撞半径保持原逻辑。
        for(const a of bodies){
          const [x,y]=map.uv(a.wx+SX,a.wy*KY+SY);
          if(Math.abs(x-u.x)>u.w*.5+4||y<u.y-u.h-2||y>u.y+2)continue;
          if(!rocks.has(u))rocks.set(u,[]);
          rocks.get(u).push(a);moves.set(a.row,i);if(!a.pet)marked.add(a.row[2].id)
        }
      }
    }
    const bars=khFoeBarLayout(g,list,al,z,faces);
    const front=new Set();
    for(const [,k,u] of moves.keys())front.add(k===6?u.pet:u);
    return {order:defer(list,moves),original:list,front,marked,faces,bars,rocks,map}
  }
  // 岩后半透明的人影仍会让脚看似踩在岩面上。在单块岩石的局部遮罩中露出脚边的原地表。
  const patches=new WeakMap();
  function rock(c,g,o,z,al,r){
    const {map,original}=r,draw=q=>map.front.paint(q,g,o,z,al,original);
    const [x,y]=map.xy(o.x,o.y),[u,v]=map.xy(o.x+o.w,o.y-o.h);
    const [l,b]=W2S(x-(u-x)*.5-SX,(y-SY)/KY),[right,t]=W2S((x+u)*.5-SX,(v-SY)/KY);
    const left=Math.floor(l*PXS)-2,top=Math.floor(t*PXS)-2,w=Math.ceil(right*PXS)-left+2,h=Math.ceil(b*PXS)-top+2;
    if(!(w>0&&h>0&&w<=640&&h<=640)||typeof document==='undefined')return draw(c);
    let m=patches.get(g);
    if(!m){
      try{m=mkCv(640,640).getContext('2d')}catch{}
      if(!m)return draw(c);
      patches.set(g,m)
    }
    if(m.isContextLost?.())return draw(c);
    m.clearRect(0,0,w,h);m.save();
    m.setTransform(PXS,0,0,PXS,-left,-top);
    try{
      draw(m);m.globalCompositeOperation='destination-out';
      for(const a of r.rocks.get(o)){
        m.save();m.translate(a.x,a.y-5*z);m.scale(a.pet?27*z:43*z,a.pet?19*z:36*z);
        const fade=m.createRadialGradient(0,0,0,0,0,1);
        fade.addColorStop(0,'#000');fade.addColorStop(.48,'#000e');fade.addColorStop(1,'#0000');
        m.fillStyle=fade;m.fillRect(-1,-1,2,2);m.restore()
      }
    }finally{m.restore()}
    c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(m.canvas,0,0,w,h,left,top,w,h);c.restore()
  }
  // 复用已经画好的队友姿势，只描外边，保留闪避与灵体的半透明内层。
  const edges=new WeakMap();
  function outline(c,tile,x,y,s){
    if(!tile?.im||typeof document==='undefined')return;
    const {im,unit,rev}=tile;
    let m=edges.get(tile);
    if(!m){
      try{m=mkCv(im.width,im.height).getContext('2d')}catch{}
      if(!m)return;
      edges.set(tile,m)
    }
    if(m.isContextLost?.())return;
    if(m.khRev!==rev){
      const {width:w,height:h}=im,d=Math.max(1,Math.round(unit*2));
      m.clearRect(0,0,w,h);m.save();
      m.drawImage(im,d,0);m.drawImage(im,-d,0);m.drawImage(im,0,d);m.drawImage(im,0,-d);
      m.globalCompositeOperation='source-in';m.fillStyle='#c2edff';m.fillRect(0,0,w,h);
      m.globalCompositeOperation='destination-out';m.drawImage(im,0,0);m.restore();
      m.khRev=rev
    }
    c.save();c.globalAlpha=c.globalAlpha<.8?.86:.65;khStampMate(c,tile,x,y,s,m.canvas);c.restore()
  }
  function overlap(a,x,top,bottom,half){
    return Math.abs(a.x-x)<a.half+half&&a.top<bottom&&a.bottom>top
  }
  function bar(q,put,faces){
    const half=q.w/2+3,min=q.boss&&q.u.combat?62:5;
    const free=y=>y>=min&&y+q.h<LH-3&&
      !faces.some(a=>overlap(a,q.x,y-3,y+q.h+3,half))&&
      !put.some(a=>Math.abs(a.x-q.x)<half+a.w/2+1&&a.top<y+q.h+4&&a.top+a.h+4>y);
    const y=q.top??q.y;
    if(!q.boss&&!faces.some(a=>overlap(a,q.x,y-3,y+q.h+3,half)))return y;
    if(free(y))return y;
    for(let dy=11;dy<=99;dy+=11)if(free(y-dy))return y-dy;
    for(let dy=11;dy<=55;dy+=11)if(free(y+dy))return y+dy;
    return y
  }
  function name(x,y,half,faces,occupied,bars,hero){
    for(const dy of [0,-13,-26,13,-39]){
      const py=y+dy;
      if(py<15||py>=LH-3||x<half||x>LW-half||khSampleAvoid(hero,x,py,half))continue;
      if(occupied.some(a=>Math.abs(a.y-py)<14&&Math.abs(a.x-x)<a.half+half))continue;
      if(faces.some(a=>overlap(a,x,py-11,py+3,half)))continue;
      if(bars.some(a=>Math.abs(x-a.x)<half+a.w/2+3&&py+5>a.top&&py-14<a.top+a.h))continue;
      return py
    }
    return null
  }
  function covers(x,y,extra){
    return HUD.btn.some(b=>Math.hypot(b.x-x,b.y-y)<b.r+extra)||
      [HUD.buff,HUD.cyc,HUD.pot].some(b=>b&&Math.hypot(b.x-x,b.y-y)<b.r+extra)
  }
  // 技能键只参与避让，按键位置、按下区域和角色脚点不变。
  function title(c,label,half,layout,occupied,bars,hero,z){
    const x=label.x,y=label.y,v=layout.faces.find(a=>!a.pet&&a.id===label.id);
    if(!v||!covers(x,v.bottom-27*z,17)&&!covers(x,v.bottom-5,9))return false;
    const head=v.top-2,dir=x>LW/2?-1:1;
    for(const dx of [0,25,46,67,86,-28]){
      const near=x+dx*dir;
      if(near<half+5||near>LW-half-5)continue;
      for(const dy of [0,-17,17,-34,34]){
        const base=y+dy;
        if(base<64||base>LH-44||near>LW-151&&base<142||covers(near,base-5,half+5))continue;
        if(name(near,base,half+4,layout.faces,occupied,bars,hero)!==base)continue;
        c.save();c.lineWidth=2.8;c.strokeStyle='#141822';c.beginPath();c.moveTo(near,base-2);
        c.lineTo(x,head);c.stroke();c.strokeStyle='#bee6ec';c.lineWidth=1;c.stroke();
        rr(c,near-half-3,base-11,half*2+6,15,4);c.fillStyle='rgba(15,25,34,.92)';c.fill();
        c.strokeStyle='#92c7d4';c.lineWidth=.9;c.stroke();
        c.fillStyle='#f1fbff';c.fillText(label.name,near,base);c.restore();
        occupied.push({x:near,y:base,half:half+5});return true
      }
    }
    return false
  }
  function foot(c,u,pet,al,z){
    const v=pet?u.pet:u,[x,y]=W2S(lerp(v.px,v.x,al),lerp(v.py,v.y,al));
    const r=(pet?13:16)*z;
    c.save();c.beginPath();c.ellipse(x,y,r,r*KY,0,0,TAU);
    c.fillStyle='rgba(11,18,24,.38)';c.fill();
    c.lineWidth=3;c.strokeStyle='rgba(8,18,25,.94)';c.stroke();
    c.lineWidth=1.35;c.strokeStyle=pet?'#b7eca3':'#b6e2ee';c.stroke();c.restore()
  }
  return {active,prepare,defer,bar,name,title,foot,rock,outline}
})();
