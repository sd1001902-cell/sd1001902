// 主城、南境、青岚泽和原野外共用这一套地图。场景只提供坐标、地标和移动规则。
const RegionAtlas=(()=>{
 let dispose=null;
 function leave(){dispose?.();dispose=null}
 const gap=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
 const bound=(n,a,b)=>Math.min(b,Math.max(a,n));
 function view(lim){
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
 // 手机竖持时，应用本身旋转了 90 度。坐标以画布实际尺寸换算。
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
 // 小地图的坐标只有三种来源。图例、画布、地名、缩放与手势始终在同一层处理。
 function south(g){
   const d=g.pine,z=d.zone,M=DT.maps[z],t=d.story.info(),town=Capital.active();
   const goal=dGoal(d,t.zone,t.at),here=d.p;
   const sites=Object.entries(M.points).map(([id,p])=>({...p,id,seen:d.state.pins[z+'.'+id],
     current:gap(here,p)<28,go:()=>walk(id,p.n)}));
   function walk(at,n){
     if(d.walk(z,at))d.toast('前往'+n+' · 推摇杆取消')
   }
   const extra=[];
   if(town)for(const p of Capital.locals()){
     extra.push({id:'npc-'+p.kind,n:p.name,icon:'人',service:true,go:()=>walk(Capital.approach(p.kind),p.name)})
   }
   for(const a of dTrail8(d))extra.push({...a.at,id:a.id,n:a.title,icon:'✦',go:()=>dWalk8(d,a)});
   for(const a of d.story.log()){
     if(!a.done&&a.id!==t.id&&a.zone===z&&a.at&&(a.type==='side'||a.type==='secret')){
       const pt=dFocus(z,a.at);
       if(pt)extra.push({...pt,id:'side-'+a.id,n:a.title,icon:'!',go:()=>{d.story.track(a.id);walk(pt,a.title)}})
     }
   }
   const people=d.story.residents().filter(a=>a.name);
   for(const a of sites){
     const p=people.find(o=>o.k===a.id);
     if(p&&p.name!==a.n)a.caption=p.name
   }
   return {title:M.n,me:here,lim:{x0:0,y0:0,x1:M.w,y1:M.h},ratio:M.w/M.h,bg:DArt.preload(z),sites,extra,
     goal,goalName:t.zone!==z?goal?.n:t.title,route:d.trip?d.road.slice(d.roadIdx):[],dest:d.trip?dGoal(d,d.trip.zone,d.trip.at):null,
     locked:()=>d.fight.info().battle,foePoint:u=>({x:u.x/d.K,y:u.y/d.KY}),
     snap(p){const a=DT.snap(z,p.x,p.y);return gap(p,a)>24?null:a},move:walk}
 }
 function original(g){
   const z=g.zone,lim={x0:-z.w/2,x1:z.w/2,y0:-z.h/2,y1:z.h/2};
   const sites=[{id:'camp',n:'本方营地',x:g.camp[0],y:g.camp[1]}];
   for(const a of zoneGates(z))sites.push({id:'door-'+a.dg,n:DUNGEON[a.dg]?.n||a.n,x:a.at[0],y:a.at[1]});
   for(const [i,a] of z.areas.entries()){
     const same=z.areas.filter(b=>a.n===b.n).sort((a,b)=>a.x-b.x);
     const n=same.length===2?a.n+(same[0]===a?' · 西':' · 东'):a.n;
     sites.push({id:'area-'+i,n,x:a.x,y:a.y,lv:a.lv?.[0]})
   }
   for(const [id,n] of Object.entries(z.spotN||{})){
     const pt=z.spots[id];if(pt)sites.push({id,n,x:pt[0],y:pt[1]})
   }
   const dest=g.regionWalk,goal=HUD.mark?{x:HUD.mark[0],y:HUD.mark[1]}:null;
   return {title:z.n,me:g.player,lim,ratio:z.w/z.h,bg:SCENE.tint,tile:SCENE.tile,sites,goal,dest,route:dest?[dest]:[],
     locked:()=>g.player.combat||g.units.some(u=>u.team===1&&u.combat&&u.alive&&!u.reset),
     snap:p=>({x:bound(p.x,lim.x0+22,lim.x1-22),y:bound(p.y,lim.y0+22,lim.y1-22)}),
     move(pt,n,r){
       if(g.auto)khSetMode(1);
       g.regionWalk={x:pt.x,y:pt.y,stop:r};
       toast('前往'+n+' · 推摇杆取消')
     }}
 }
 // 原野外为矩形边界。通过原角色的步行输入移动，战斗、施法或摇杆接管时立即打断。
 function check(g){
   const i=g.input;
   if(!g.player.alive||g.auto||g.player.combat||i.press.length||i.target||i.cycle||Math.hypot(i.mx,i.my)>.05)g.regionWalk=null
 }
 function step(g){
   const p=g.player,to=g.regionWalk,r=gap(p,to);
   if(r<to.stop){g.regionWalk=null;p.mx=p.my=0;toast('已到达');return}
   if(!p.dash&&!(p.stun>0)){p.chase=null;p.mx=(to.x-p.x)/r;p.my=(to.y-p.y)/r}
 }
 function close(){
   if(SCREEN!=='region')return;
   PAUSED=false;LAST=performance.now();ACC=0;uiShow('');
   if(G?.ql)QL.status();
   if(G?.pine)G.pine.fresh=0
 }
 function open(){
   if(!CH||G?.kind!=='field'||G.qlFerry||SCREEN==='region')return;
   leave();
   const g=G,el=$('#s-region'),m=g.pine?south(g):g.ql?qRegion(g):original(g);
   const v=view(m.lim),me=m.me,all=[],foes=[];
   m.sites.forEach((a,i)=>{a.num=i+1});
   for(const e of g.units){
     if(e.team!==1||!e.alive||e.reset||!Number.isFinite(e.x+e.y)||g.pine&&!e.mob)continue;
     const pt=m.foePoint?m.foePoint(e):e;
     foes.push({x:pt.x,y:pt.y,n:e.name||e.def?.n||e.pineActor?.name||'敌方',lv:e.lv,elite:e.elite,stop:Math.min(72,(e.aggro||56)*.78)})
   }
   foes.sort((a,b)=>(+!!b.elite- +!!a.elite)||gap(a,me)-gap(b,me));
   const hasGoal=m.goal&&Number.isFinite(m.goal.x+m.goal.y);
   if(hasGoal)all.push({...m.goal,id:'tracked',n:m.goalName||'任务目标',icon:'◆',task:true});
   all.push(...(m.extra||[]).filter(a=>a.service),...m.sites,...(m.extra||[]).filter(a=>!a.service));
   function row(a,i){
     const name=esc(a.n),status=a.current?'当前':a.caption||(!a.fast&&a.lv?a.lv+'级':'');
     return '<div class="ra-row'+(a.task?' ra-task':a.current?' ra-here':'')+'">'+
       '<button data-site="'+esc(String(a.id))+'" data-i="'+i+'" aria-label="前往'+name+'"><i'+(a.service?' class="ra-person"':'')+'>'+esc(a.icon||a.num)+'</i><b>'+name+'</b>'+
       (status?'<small>'+esc(status)+'</small>':'')+'</button>'+
       (a.fast?'<button data-fast="'+i+'" aria-label="'+a.fastName+' · '+name+'">'+a.fastName+'</button>':'')+'</div>'
   }
   el.innerHTML='<section class="ra-shell" role="dialog" aria-label="区域地图">'+
     '<header><h2>'+esc(m.title)+'</h2><span>当前区域</span><button class="ra-world">世界地图 <i>›</i></button><button class="ra-close" aria-label="关闭地图">×</button></header>'+
     '<div class="ra-body"><div class="ra-stage"><div class="ra-frame"><canvas aria-label="'+esc(m.title)+'，轻点寻路，双指缩放"></canvas>'+
     '<div role="status" class="ra-hint"></div></div></div>'+
     '<aside><div class="ra-sub"><b>地点</b><small>轻点寻路</small></div><div class="ra-sites scroll">'+all.map(row).join('')+'</div>'+
     '<div class="ra-tools"><button aria-label="缩小地图">−</button><button aria-label="放大地图">＋</button><button>复位</button><button aria-pressed="false">纯图</button></div></aside></div>'+
     '<footer><span>自己</span><span>任务</span><span>敌方</span><small>点地图自动寻路　·　双指缩放</small></footer></section>';
   PAUSED=true;HUD.mapBig=false;uiShow('region');
   const frame=el.querySelector('.ra-frame'),canvas=frame.querySelector('canvas'),c=canvas.getContext('2d');
   const hints=el.querySelector('.ra-hint'),list=el.querySelector('.ra-sites'),tools=el.querySelector('.ra-tools');
   let closed=false,timer=0,clean=false,pins=[];
   const valid=()=>!closed&&G===g&&SCREEN==='region';
   function tip(msg){
     clearTimeout(timer);hints.textContent=msg;timer=setTimeout(()=>{hints.textContent=''},1950)
   }
   function direct(a,fast=false){
     if(!valid()||!a)return;
     if(!g.player.alive||m.locked())return tip(g.player.alive?'脱离战斗后才能寻路':'复活后才能寻路');
     if(fast&&a.fast){close();return a.fast()}
     if(a.go){close();return a.go()}
     const pt=m.snap(a);
     if(!pt)return tip(g.ql?.sub?'这里是岩壁，请点水道':'此处无法到达，请点附近的道路');
     close();return m.move(pt,a.n||'标记点',a.stop||18)
   }
   el.querySelector('.ra-world').onclick=()=>{if(valid()){close();WorldAtlas.open()}};
   el.querySelector('.ra-close').onclick=close;
   for(const b of list.querySelectorAll('[data-site]'))b.onclick=()=>direct(all[+b.dataset.i]);
   for(const b of list.querySelectorAll('[data-fast]'))b.onclick=()=>direct(all[+b.dataset.fast],true);
   function choose(p){
     if(!valid())return;
     if(!clean){
       let nearest=null,best=Infinity;
       for(const pin of pins){
         const d=gap(p,pin);
         if(!pin.covered&&d<=pin.r&&d<best){nearest=pin;best=d}
       }
       if(nearest)return direct(nearest.a);
       for(const a of pins)if(a.tag&&Math.abs(p.x-a.tag.x)<a.tag.w/2&&Math.abs(p.y-a.tag.y)<11)return direct(a.a)
     }
     direct(v.world(p))
   }
   // 标记只为本帧可见的点建立触区。名称先避让角色、任务、红叉和已有名称。
   function draw(){
     if(!valid())return;
     const {w,h,pixel}=v,scale=v.zoom,tl=pixel({x:v.lim.x0,y:v.lim.y0});
     const [dx,dy]=m.inset||[0,0],bg=m.bg;
     pins=[];
     c.fillStyle='#151d20';c.fillRect(0,0,w,h);
     // 旧野外单独的着色层是半透明的，先铺与场景同源的地表。
     if(m.tile?.width&&m.tile?.height){
       const tw=TILE_W*w*scale/(v.lim.x1-v.lim.x0),th=TILE_W*h*scale/(v.lim.y1-v.lim.y0);
       const origin=pixel({x:0,y:0});
       for(let x=origin.x%tw-tw;x<w;x+=tw)for(let y=origin.y%th-th;y<h;y+=th)c.drawImage(m.tile,x,y,tw+.6,th+.6)
     }
     if(bg&&(bg.naturalWidth||bg.width))c.drawImage(bg,tl.x-dx*w*scale,tl.y-dy*h*scale,w*scale*(1+dx*2),h*scale*(1+dy*2));
     else {c.fillStyle='#efdbac';c.font='14px '+FONT;c.textAlign='center';c.fillText(bg?.complete?'地图未能载入':'正在展开地图…',w/2,h/2)}
     const player=pixel(me),blocks=[player],tags=[];
     const inside=p=>p.x>=1&&p.x<=w-1&&p.y>=1&&p.y<=h-1;
     const circle=(x,y,r,fill,line,l=1)=>{
       c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=fill;c.fill();
       if(line){c.strokeStyle=line;c.lineWidth=l;c.stroke()}
     };
     c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineCap='round';
     if(!clean){
       c.fillStyle='rgba(7,9,13,.14)';c.fillRect(0,0,w,h);
       if(m.route?.length){
         c.beginPath();c.moveTo(player.x,player.y);
         for(const a of m.route){const pt=pixel(a);c.lineTo(pt.x,pt.y)}
         c.strokeStyle='#271506cb';c.lineWidth=4;c.stroke();
         c.strokeStyle='#ffe092';c.lineWidth=2;c.setLineDash([5,4]);c.stroke();c.setLineDash([])
       }
       function pin(a,type,r){
         const p={...pixel(a),a,type,r};
         if(!inside(p))return;
         if(type==='place'&&gap(player,p)<17)p.covered=true;
         pins.push(p);blocks.push(p);return p
       }
       if(hasGoal)pin(all[0],'task',12);
       if(m.dest&&(!hasGoal||gap(pixel(m.goal),pixel(m.dest))>16))pin({...m.dest,n:'目的地'},'dest',10);
       for(const a of m.sites){
         const p=pixel(a);
         if(pins.some(b=>gap(b,p)<18))continue;
         pin(a,'place',12)
       }
       for(const a of foes){
         const p=pixel(a);
         if(!inside(p)||gap(p,player)<14||pins.some(b=>gap(p,b)<(b.type==='foe'?bound((m.tile?58:39)/scale,12,58):18)))continue;
         pin(a,'foe',11)
       }
       for(const p of pins){
         const {x,y,a,type}=p;
         if(p.covered)continue;
         if(type==='task'){
           c.save();c.translate(x,y);c.rotate(Math.PI/4);c.lineWidth=2;c.strokeStyle='#482f0d';c.fillStyle='#ffda60';
           c.fillRect(-6,-6,12,12);c.strokeRect(-6,-6,12,12);c.fillStyle='#57401a';c.fillRect(-2.3,-2.3,4.6,4.6);c.restore()
         }else if(type==='dest')circle(x,y,5,'#fff2b1','#674508',2);
         else if(type==='foe'){
           circle(x,y,a.elite?7:6,'#a32220',a.elite?'#ffda75':'#ffb596',1.4);
           c.beginPath();c.moveTo(x-2.4,y-2.4);c.lineTo(x+2.4,y+2.4);c.moveTo(x+2.4,y-2.4);c.lineTo(x-2.4,y+2.4);
           c.strokeStyle='#fff4df';c.lineWidth=1.6;c.stroke()
         }else{
           circle(x,y,9,a.seen?'#224038':'#211b16f5','#ebcc8e',1.2);
           c.fillStyle='#fff6d9';c.font='bold 11px '+FONTN;c.fillText(String(a.num),x,y+.6)
         }
       }
       c.font='600 12px '+FONT;
       // 初始只展开疏散的地名。所有编号始终可以直接点，放大后再显示密集地名和敌人名称。
       const sparse=m.sites.length>9&&scale<1.45;
       const labels=pins.filter(p=>p.type==='place'||p.type==='foe');
       labels.sort((a,b)=>(a.type==='foe')-(b.type==='foe')||Number(!!b.a.current)-Number(!!a.a.current)||gap(a,player)-gap(b,player));
       for(const p of labels){
         if(sparse&&tags.length>=8)break;
         const enemy=p.type==='foe';
         if(enemy?scale<2.2:p.type!=='place')continue;
         const name=enemy?p.a.n+(p.a.lv?' '+p.a.lv:''):p.a.n;
         const width=Math.ceil(c.measureText(name).width)+12;
         if(width>w-10)continue;
         for(const [sx,sy] of [[0,-21],[0,21],[width/2+12,0],[-width/2-12,0]]){
           const x=bound(p.x+sx,3+width/2,w-3-width/2),y=p.y+sy;
           if(y<11||y>h-11||blocks.some(o=>Math.abs(x-o.x)<width/2+10&&Math.abs(y-o.y)<20))continue;
           if(tags.some(o=>Math.abs(x-o.x)<(width+o.w)/2+(sparse?26:4)&&Math.abs(y-o.y)<(sparse?42:22)))continue;
           p.tag={x,y,w:width};tags.push(p.tag);
           rr(c,x-width/2,y-9,width,18,3);c.fillStyle=enemy?'#321716ed':'#181714e0';c.fill();
           c.lineWidth=.8;c.strokeStyle=enemy?'#ad614f':'#d2ad6b9e';c.stroke();
           c.fillStyle=enemy?'#ffdac6':'#fff2ce';c.fillText(name,x,y+.6);break
         }
       }
     }
     if(inside(player)){
       const {x,y}=player;
       circle(x,y,10,'#16c7b644','#b5ffff',1);circle(x,y,6.3,'#59ffee','#0c3537',2);circle(x,y,2.5,'white')
     }
   }
   const clear=gestures(canvas,v,draw,choose);
   function zoom(i,b){
     if(!valid())return;
     if(i===3){
       clean=!clean;b.textContent=clean?'标记':'纯图';
       b.setAttribute('aria-pressed',String(clean))
     }else{
       const center={x:v.w/2,y:v.h/2},target=v.zoom===1?me:v.world(center);
       v.focus(i===2?1:v.zoom*(i===0?1/1.6:1.6),target,center)
     }
     draw()
   }
   tools.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>zoom(i,b));
   function resize(){
     if(!valid())return;
     const stage=el.querySelector('.ra-stage'),w=Math.min(stage.clientWidth,stage.clientHeight*m.ratio);
     if(!(w>0))return;
     frame.style.width=w+'px';frame.style.height=w/m.ratio+'px';
     v.w=frame.clientWidth;v.h=frame.clientHeight;
     if(!v.w||!v.h)return;
     const k=bound((window.devicePixelRatio||1)*CSSH/LH,1.5,3);
     canvas.width=Math.round(v.w*k);canvas.height=Math.round(v.h*k);
     c.setTransform(canvas.width/v.w,0,0,canvas.height/v.h,0,0);
     clear();draw()
   }
   const watch=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;
   watch?.observe(el.querySelector('.ra-stage'));
   window.addEventListener('resize',resize);window.addEventListener('blur',clear);
   m.bg?.addEventListener?.('load',draw);m.bg?.addEventListener?.('error',draw);
   dispose=()=>{
     closed=true;clearTimeout(timer);clear();watch?.disconnect();
     window.removeEventListener('resize',resize);window.removeEventListener('blur',clear);
     m.bg?.removeEventListener?.('load',draw);m.bg?.removeEventListener?.('error',draw);
     canvas.width=canvas.height=1;el.innerHTML=''
   };
   resize()
 }
 return {open,leave,close,step,check}
})();
