// The surface illustration is a 1536 × 1024 projection of a 7680 × 8192
// world. The submerged map instead covers QDeep.lim. Never mix the layers.
const QAtlas=(()=>{
 const gap=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
 const bound=(n,a,b)=>Math.min(b,Math.max(a,n));
 let dispose=null;
 function leave(){dispose?.();dispose=null}
 function view(sub){
   const lim=sub?QDeep.lim:{x0:-QW/2,y0:-QH/2,x1:QW/2,y1:QH/2};
   const width=lim.x1-lim.x0,height=lim.y1-lim.y0;
   const v={w:1,h:1,zoom:1,lim,cx:lim.x0+width*.5,cy:lim.y0+height*.5};
   v.pixel=p=>({x:v.w*(.5+(p.x-v.cx)*v.zoom/width),y:v.h*(.5+(p.y-v.cy)*v.zoom/height)});
   v.world=p=>({x:v.cx+width*(p.x/v.w-.5)/v.zoom,y:v.cy+height*(p.y/v.h-.5)/v.zoom});
   v.focus=(z,anchor,pt)=>{
     v.zoom=bound(z,1,5);
     const hw=width*.5/v.zoom,hh=height*.5/v.zoom;
     if(pt&&anchor){v.cx=anchor.x-(pt.x/v.w-.5)*hw*2;v.cy=anchor.y-(pt.y/v.h-.5)*hh*2}
     v.cx=bound(v.cx,lim.x0+hw,lim.x1-hw);v.cy=bound(v.cy,lim.y0+hh,lim.y1-hh)
   };
   return v
 }
 // Match the original Southern Realm gestures, including the rotated iPhone UI.
 function local(e,rect,v){
   const a=(e.clientX-rect.left)/rect.width,b=(e.clientY-rect.top)/rect.height;
   return ROT?{x:b*v.w,y:(1-a)*v.h}:{x:a*v.w,y:b*v.h}
 }
 function gestures(canvas,v,draw,choose){
   const fingers=new Map(),at=e=>local(e,canvas.getBoundingClientRect(),v);
   let anchor,drag=false;
   function pair(){
     const [a,b]=fingers.values();
     return b?{x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,gap:Math.max(5,gap(a,b))}:{...a,gap:1}
   }
   function reset(){
     if(!fingers.size){drag=false;anchor=null;return}
     const pt=pair();
     anchor={pt,world:v.world(pt),zoom:v.zoom};
     if(fingers.size>1)drag=true
   }
   canvas.onpointerdown=e=>{
     if(e.button>0||fingers.size>=2)return;
     e.preventDefault();
     fingers.set(e.pointerId,at(e));reset();
     try{canvas.setPointerCapture(e.pointerId)}catch{}
   };
   canvas.onpointermove=e=>{
     if(!fingers.has(e.pointerId))return;
     fingers.set(e.pointerId,at(e));
     const p=pair();
     if(!drag&&gap(p,anchor.pt)<6)return;
     drag=true;v.focus(anchor.zoom*p.gap/anchor.pt.gap,anchor.world,p);draw()
   };
   canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
     if(!fingers.has(e.pointerId))return;
     const p=at(e);
     const tap=!drag&&e.type==='pointerup'&&fingers.size===1&&gap(p,anchor.pt)<6;
     fingers.delete(e.pointerId);reset();
     if(tap&&p.x>=0&&p.y>=0&&p.x<=v.w&&p.y<=v.h)choose(p)
   };
   canvas.onwheel=e=>{
     e.preventDefault();const p=at(e);v.focus(v.zoom*Math.exp(-.0025*e.deltaY),v.world(p),p);draw()
   };
   return ()=>{fingers.clear();reset()}
 }
 function page(sub){
   const title=sub?'水下全图':'地表全图';
   return '<main class="qatlas"><div class="qframe"><canvas aria-label="'+title+'，轻点寻路，双指缩放"></canvas><div role="status" class="qtip"></div></div>'+
    '<aside><div class="qscope"><b>'+title+'</b><small></small></div>'+
    '<div class="qkey"><span>自己</span><span>任务</span><span>敌方</span></div>'+
    '<div class="qtools"><button aria-label="缩小地图">－</button><button aria-label="放大地图">＋</button><button>复位</button><button aria-label="隐藏地名与敌方标记" aria-pressed="false">纯图</button></div>'+
    '<div class="qguide">点空地或红叉直接寻路<br>点地名看详情 · 双指缩放</div>'+
    '<div class="qplace"></div></aside></main>'
 }
 function mount(el,id,s,go,btn){
   leave();
   const g=G,q=g.ql,sub=q.sub,player=g.player,locked=QL.locked();
   const frame=el.querySelector('.qframe'),canvas=frame.querySelector('canvas');
   const c=canvas.getContext('2d'),hint=frame.querySelector('.qtip');
   const place=el.querySelector('.qplace'),tools=el.querySelector('.qtools');
   const v=view(sub),ratio=sub?(v.lim.x1-v.lim.x0)/(v.lim.y1-v.lim.y0):1.5;
   const mark=QStory.target(),goal=mark&&!(sub&&mark.transfer)?mark.pt:null;
   const route=q.road?.length?q.road:goal?QGeo.path(player.x,player.y,goal.x,goal.y,sub):[];
   const foes=g.units.filter(e=>e.alive&&e.team===1&&!e.reset&&Number.isFinite(e.x+e.y));
   const sites=sub?QDeep.names.map((n,i)=>({...QDeep.point(i),n,id:i,seen:s.depths[i]})):QAll.map(p=>({...p,seen:s.visits[p.id]}));
   const bg=sub?QDeep.atlas():new Image();
   let clean=false,selected=sub?QStory.room():id,labels=[],pins=[],timer=0,closed=false;
   el.querySelector('.qscope small').textContent=(sub?'灯井 ':'探索 ')+sites.filter(p=>p.seen).length+' / '+sites.length;
   function info(){
     const p=sites.find(o=>o.id===selected)||sites[0];
     const tags=QStory.more().filter(m=>!m.done&&(sub?m.area==='sub'&&m.room===p.id:m.area===p.id)).map(m=>m.n);
     const here=sub?p.id===QStory.room():p.id===q.id;
     const desc=sub?['暗渠救援','沉船打捞','药铺与灯井','钟楼西廊','掌灯人','守闸鳗'][p.id]:p.lv+' 级';
     let actions=btn(sub?'swimTo':'goto',p.id,sub?'游往此处':'自动寻路','wet',locked);
     if(sub){
       if(p.seen&&!here)actions+=btn('well',p.id,'灯井直达','chosen',locked);
       actions+=btn('rise','','浮出 · '+QStory.wells[QStory.room()],'',locked)
     }else{
       if(p.id==='altar')actions+=btn('xiong','',CH.lv<18?'18 级开放凶水泽':'凶水泽 · 五人本','chosen',locked||CH.lv<18);
       if(p.seen)actions+=btn('jump',p.id,'返回此地','chosen',locked)
     }
     place.innerHTML='<div class="qtitle"><b>'+p.n+'</b><small>'+(here?'当前位置':p.seen?'已探索':'未探索')+'</small></div>'+
       '<div class="qnote">'+desc+(tags.length?' · '+tags.join('、'):'')+'</div><div class="qroute">'+actions+'</div>'
   }
   function tip(msg){
     clearTimeout(timer);hint.textContent=msg;timer=setTimeout(()=>{hint.textContent=''},2300)
   }
   function walk(pt,label,stop){
     if(locked)return tip('战斗结束后才能寻路');
     const point=QGeo.snap(pt.x,pt.y,sub);
     if(gap(point,pt)>(sub?100:155))return tip(sub?'这里是岩壁，请点亮色水道':'这里无法落脚，请点附近的道路');
     go('mapPoint',{point,label,stop})
   }
   function choose(p){
     if(closed||SCREEN!=='ql'||G!==g)return;
     if(clean)return walk(v.world(p),'标记点',18);
     const pin=pins.reduce((best,u)=>{
       const d=gap(u,p);return d<=u.r&&(!best||d<best.d)?{d,u}:best
     },null)?.u;
     if(pin)return walk(pin.at,pin.label,pin.stop);
     const site=labels.find(a=>Math.abs(a.x-p.x)<=a.w*.5+1&&Math.abs(a.y-p.y)<=11);
     if(site?.enemy)return walk(site.enemy.at,site.enemy.label,site.enemy.stop);
     if(site){selected=site.id;info();draw();return}
     walk(v.world(p),'标记点',18)
   }
   function dot(p,r,fill,stroke,l=1){
     c.beginPath();c.arc(p.x,p.y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();
     if(stroke){c.strokeStyle=stroke;c.lineWidth=l;c.stroke()}
   }
   function diamond(p,r,fill,stroke,l){
     c.save();c.translate(p.x,p.y);c.rotate(Math.PI/4);c.fillStyle=fill;c.fillRect(-r,-r,2*r,2*r);
     c.lineWidth=l;c.strokeStyle=stroke;c.strokeRect(-r,-r,2*r,2*r);c.restore()
   }
   function tag(x,y,w,txt,fill,line,color){
     rr(c,x-w/2,y-9,w,18,3);c.fillStyle=fill;c.fill();
     c.strokeStyle=line;c.lineWidth=1;c.stroke();
     c.fillStyle=color;c.fillText(txt,x,y+.5)
   }
   function draw(){
     if(closed)return;
     const {w,h,pixel}=v;
     const a=pixel({x:v.lim.x0,y:v.lim.y0}),me=pixel(player);
     const inside=(p,r=10)=>p.x>=-r&&p.x<w+r&&p.y>=-r&&p.y<h+r;
     c.fillStyle='#06232c';c.fillRect(0,0,w,h);
     // The panorama contains its own printed place names. For close navigation,
     // use the actual terrain mosaic, cropping its off-map border.
     const terrain=!sub&&QLand.miniature(false);
     if(sub||bg.naturalWidth&&(!terrain||v.zoom<1.4))c.drawImage(bg,a.x,a.y,w*v.zoom,h*v.zoom);
     else{
       if(terrain)c.drawImage(terrain,a.x-w*v.zoom*.1,a.y-h*v.zoom*.125,1.2*w*v.zoom,1.25*h*v.zoom)
     }
     c.fillStyle=sub?'#00172019':'#021c2036';c.fillRect(0,0,w,h);
     c.lineCap='round';c.lineJoin='round';c.textAlign='center';c.textBaseline='middle';
     c.font='bold 12px '+FONTS;
     if(sub&&!s.depths[4]&&!clean){
       const pt=pixel(QDeep.point(1)),lower=pixel(QDeep.point(4)),y=(pt.y+lower.y)/2;
       if(inside({x:pt.x,y},40))tag(pt.x,y,82,'侧渠未通','#1d2830','#ba9772','#f3d3a5')
     }
     if(!clean&&route.length){
       c.beginPath();c.moveTo(me.x,me.y);
       for(const p of route){const u=pixel(p);c.lineTo(u.x,u.y)}
       c.lineWidth=4;c.strokeStyle='#271605b5';c.stroke();
       c.lineWidth=2;c.setLineDash([5,4]);c.strokeStyle='#ffe281';c.stroke();c.setLineDash([])
     }
     pins=[];labels=[];
     const icons=(clean?[]:foes).map(e=>({...pixel(e),at:e,label:e.name||e.def?.n||'敌方',r:e.elite?11:9,stop:Math.min(72,e.aggro*.78)})).filter(p=>inside(p));
     icons.sort((a,b)=>Number(!!b.at.elite)-Number(!!a.at.elite));
     for(const p of icons){
       if(pins.some(o=>gap(o,p)<(sub?10:v.zoom<1.4?24:v.zoom<2.3?15:10)))continue;
       pins.push(p)
     }
     const enemies=pins.slice();
     if(goal)pins.push({...pixel(goal),at:goal,label:mark.label,r:10,stop:44});
     if(q.dest)pins.push({...pixel(q.dest),at:q.dest,label:q.routeLabel,r:9,stop:q.stepOff});
     const blockers=[...pins,me];
     for(const site of clean?[]:sites){
       const p=pixel(site);if(!inside(p,2))continue;
       const width=Math.ceil(c.measureText(site.n).width)+12;
       const options=[[0,21],[0,-21],[0,32],[0,-32],[width/2+9,0],[-width/2-9,0],[width/2+7,18],[-width/2-7,-18]];
       let best,score=Infinity;
       for(const [dx,dy] of options){
         const x=bound(p.x+dx,width*.5+2,w-width*.5-2),y=bound(p.y+dy,11,h-11);
         const cost=labels.filter(o=>Math.abs(x-o.x)<(width+o.w)*.5+3&&Math.abs(y-o.y)<21).length*100+
             blockers.filter(o=>Math.abs(x-o.x)<width*.5+7&&Math.abs(y-o.y)<17).length*15+
             (Math.abs(x-p.x)<width*.5+4&&Math.abs(y-p.y)<14?25:0);
         if(cost<score){best={x,y,w:width,id:site.id};score=cost}
         if(!cost)break
       }
       const active=site.id===selected;
       labels.push(best);
       c.lineWidth=1;c.strokeStyle='#f4d59eac';c.beginPath();c.moveTo(p.x,p.y);c.lineTo(best.x,best.y);c.stroke();
       diamond(p,3.4,site.seen?'#efc977':'#15262a','#ffde99',1.1);
       tag(best.x,best.y,width,site.n,active?'#6b3d1c':'#031b20e8',active?'#ffdd83':'#c2a76eae',active?'#ffecab':'#fff1cf')
     }
     for(const p of enemies){
       const elite=p.at.elite;
       dot(p,elite?6.8:5.2,'#a72d27',elite?'#ffce78':'#ffc0a1',elite?1.8:1);
       c.strokeStyle='#fff1d7';c.lineWidth=1.55;c.beginPath();
       for(const k of [-1,1]){c.moveTo(p.x-2,p.y-2*k);c.lineTo(p.x+2,p.y+2*k)}
       c.stroke();
       if(v.zoom>=2.3){
         const n=p.label+' '+p.at.lv,w0=c.measureText(n).width+9;
         if(p.x<w0/2+1||p.x>w-w0/2-1)continue;
         const roomy=y=>!labels.some(l=>Math.abs(l.x-p.x)<(l.w+w0)/2&&Math.abs(l.y-y)<19)&&!blockers.some(l=>Math.abs(l.x-p.x)<w0/2+5&&Math.abs(l.y-y)<15);
         const y=[p.y-18,p.y+18].find(y=>y>=10&&y<h-10&&roomy(y));
         if(y!=null){tag(p.x,y,w0,n,'#301917e8','#ae7059','#ffdac5');labels.push({x:p.x,y,w:w0,enemy:p})}
       }
     }
     if(!clean&&goal){const p=pixel(goal);diamond(p,6.8,'#fff2a230','#39230b',4);diamond(p,6.8,'#ffde630b','#ffe078',2)}
     if(!clean&&q.dest){
       const p=pixel(q.dest);dot(p,7,'#1d2719','#ffd469',2);dot(p,2.7,'#fff0bb')
     }
     dot(me,9,'#00e8d849','#40fff394',1);dot(me,5.6,'#42ffed','#062629',2);dot(me,2.2,'white')
   }
   const reset=gestures(canvas,v,draw,choose);
   function zoom(factor){
     const focus=sites.find(p=>p.id===selected),center={x:v.w/2,y:v.h/2};
     v.focus(factor?v.zoom*factor:1,v.zoom===1?focus:v.world(center),center);draw()
   }
   tools.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
     if(i!==3)return zoom([.62,1.62,0][i]);
     clean=!clean;b.textContent=clean?'标记':'纯图';
     b.setAttribute('aria-pressed',String(clean));
     b.setAttribute('aria-label',(clean?'显示':'隐藏')+'地名与敌方标记');draw()
   });
   function resize(){
     const box=el.querySelector('.qatlas');
     const w=Math.min(box.clientWidth-el.querySelector('aside').offsetWidth-16,(box.clientHeight-2)*ratio,700);
     if(!(w>0))return;
     v.w=w;v.h=w/ratio;
     frame.style.width=w+'px';frame.style.height=v.h+'px';
     const k=bound((window.devicePixelRatio||1)*CSSH/LH,1.5,3);
     canvas.width=Math.round(k*w);canvas.height=Math.round(k*v.h);
     c.setTransform(canvas.width/w,0,0,canvas.height/v.h,0,0);reset();draw()
   }
   if(!sub){bg.onload=draw;bg.src='art/map.webp'}
   const observer=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;
   observer?.observe(el.querySelector('.qatlas'));
   dispose=()=>{closed=true;clearTimeout(timer);observer?.disconnect();reset();if(!sub)bg.onload=null};
   info();resize()
 }
 return {page,mount,leave}
})();
