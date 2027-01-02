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
   const d=g.pine,z=d.zone,M=DT.maps[z],t=d.quest.info(),town=Capital.active();
   const goal=dGoal(d,t.zone,t.at),here=d.p;
   const sites=Object.entries(M.points).filter(([id])=>z!=='hollow'||id==='well'||d.state.pins['hollow.'+id]).map(([id,p])=>({...p,id,seen:d.state.pins[z+'.'+id],
     current:gap(here,p)<28,go:()=>walk(id,p.n)}));
   function walk(at,n){
     if(d.walk(z,at))d.toast('前往'+n+' · 推摇杆取消')
   }
   const extra=[];
   if(z==='waste'&&Hollow.unlocked(d.ch)){
     const at=Hollow.rim();
     extra.push({...at,id:'well-mouth',n:'枯河床 · 井沿',icon:'◇',go:()=>walk(at,'井沿')})
   }
   if(town)for(const p of [...Capital.locals(z),...Capital.tutors(z)]){
     // 标记落在角色本人，目的地取可站立的接待位置。地图不直接打开服务。
     const service=p.key?'tutors':'staff',key=p.key||p.kind;
     extra.push({id:p.key?p.id:'npc-'+p.kind,n:p.name,x:p.x,y:p.y,service,key,
       person:p.person||p.who,caption:p.area,current:d.trip?.cityService===p.name,
       go(){
         const at=Capital.approach(p.kind,z);
         if(!at)return d.toast('暂时找不到'+p.name);
         if(d.walk(z,at)){
           d.trip.cityService=p.name;
           d.toast('寻路中 · '+p.name+'　推摇杆取消')
         }
       }})
   }
   // 各据点发任务的人。
   for(const a of d.quest.sites())extra.push({x:a.x,y:a.y,id:a.id,n:a.n,icon:a.mark||'◆',go:()=>a.mark?d.quest.go():walk({x:a.x,y:a.y+15},a.n)});
   const people=d.quest.residents().filter(a=>a.name);
   for(const a of sites){
     const p=people.find(o=>o.k===a.id);
     if(p&&p.name!==a.n)a.caption=p.name
   }
   return {title:M.n,town,me:here,lim:{x0:0,y0:0,x1:M.w,y1:M.h},ratio:M.w/M.h,bg:z==='hollow'?HollowLand.image():DArt.preload(z),sites,extra,
     terrain:z==='hollow'?c=>HollowLand.map(c,d):null,
     goal,goalName:t.zone!==z?goal?.n:t.title,route:d.trip?d.road.slice(d.roadIdx):[],dest:d.trip?dGoal(d,d.trip.zone,d.trip.at):null,
     locked:()=>d.fight.info().battle,foePoint:u=>({x:u.x/d.K,y:u.y/d.KY}),
     snap(p){const a=DT.snap(z,p.x,p.y);return gap(p,a)>24?null:a},move:walk}
 }
 // 同一份 24 格线稿分别用在列表徽章和地图标记，避免字体缺字或两处图例不一致。
 const emblems={
   market:'M4 20H16M6 17H14M4 9L11 2L15 6L8 13ZM12 9L20 17L22 15L14 7M3 8L9 14M10 1L16 7',
   shop:'M3 10L5 4H19L21 10Q21 15 16.5 12Q14 15 12 12Q10 15 7.5 12Q3 15 3 10ZM5 14V21H19V14M9 8L10 4M15 8L14 4M10 21V16H14V21',
   smith:'M3 21L13 11L15 13L5 23ZM8 6L12 2L15 5L17 4L22 9L18 13L15 10L13 11ZM5 4V9M2.5 6.5H7.5',
   reforge:'M2 10H12V8H21V12Q14 13 15 18L19 20H6L10 18V15Q4 15 2 10ZM8 8Q5 5 10 2Q10 5 12 5M17 4L19 2',
   quarter:'M12 2L20 5V12Q20 17 12 22Q4 17 4 12V5ZM12 7L14 10L17 11L14 13L12 16L10 13L7 11L10 10Z',
   style:'M7 3L12 6L17 3L22 9L18 13L16 11L17 21H7L8 11L6 13L2 9ZM8 15L16 5M9 5L12 9M8 15H16',
   keystone:'M12 2L20 9L12 22L4 9ZM4 9H20M12 2L9 9L12 22L15 9ZM20 2V5M18.5 3.5H21.5',
   arena:'M4 20L19 5L22 2L21 7L8 18M4 14L10 20M20 20L5 5L2 2L3 7L16 18M20 14L14 20',
   battle:'M5 22V3M5 5Q10 1 15 5L21 4L17 10L21 14Q16 17 12 14Q9 12 5 15M3 22H8M9 8L13 10',
   dungeon:'M4 21V9L2 6V3H6V6H10V3H14V6H18V3H22V6L20 9V21H15V16A3 3 0 0 0 9 16V21ZM4 10H20',
   mine:'M4 21L17 5M7 4Q19 3 20 17Q15 9 7 4ZM14 20H21L18 16Z',
   herb:'M4 21Q7 14 17 7M7 17Q2 7 21 3Q22 22 7 17ZM11 13H18M12 12V8',
   skin:'M3 6L7 2Q12 7 17 2L21 6Q15 12 21 18L17 22Q12 17 7 22L3 18Q9 12 3 6ZM10 9L14 13M10 14L15 9',
   wood:'M5 22L14 2M11 5L6 4L5 8L10 10L14 14L18 16Q22 11 21 6L15 7ZM15 14Q18 11 18 7',
   fish:'M2 12Q8 2 17 10L22 6V18L17 14Q8 22 2 12ZM8 8Q12 12 8 16M6 11V12',
   forge:'M5 19L15 9M8 6L12 2L21 10L17 14ZM2 16L8 22M13 20H22M17 17H21',
   alchemy:'M8 3H16M10 3V10L4 19Q3 21 6 21H18Q21 21 20 19L14 10V3M8 14Q12 12 17 15M10 17H11',
   leather:'M3 21L14 5Q18 0 21 3Q24 6 19 10ZM17 7L19 5M21 5C26 17 6 9 9 18Q11 23 20 19',
   joinery:'M3 4H8V8H3ZM5 8V15H2V19H21V14H17L14 9L10 14H5M3 22H13Q20 22 22 20',
   cook:'M3 12H21Q21 19 15 20H9Q3 19 3 12ZM8 22H16M8 9Q4 6 8 3M13 8Q10 5 13 2M16 12L21 5'
 };
 const hue=key=>['arena','battle','dungeon','keystone'].includes(key)?'violet':
   ['mine','herb','fish','wood','skin'].includes(key)?'jade':'amber';
 const colors={amber:['#573214','#ffe09a'],violet:['#38244a','#e5c7ff'],jade:['#103f39','#a9ffe1']};
 const tabs={staff:'服务',tutors:'导师',sites:'地标'};
 const layers={me:'自己',quest:'任务',place:'地点',foe:'敌方',resource:'资源'};
 // 组合版与小地图共用本机偏好。单组构建只在当前会话中记住选项。
 const filters=typeof khMapFilters!=='undefined'?khMapFilters:(()=>{
   const hidden=new Set();
   return {on:k=>!hidden.has(k),toggle:k=>hidden.has(k)?hidden.delete(k):hidden.add(k),reset:()=>hidden.clear()}
 })();
 function filterMenu(){
   const desc={me:'角色位置',quest:'任务与路线',place:'地标与人物',foe:'敌人与首领',resource:'采集与剥皮'};
   return '<div class="ra-overlay" hidden><div class="ra-filters" role="dialog" aria-label="地图筛选">'+
     '<div class="ra-filter-head">地图标记<small>'+(typeof khMapFilters!=='undefined'?'同步小地图':'当前会话')+'</small></div>'+
     Object.keys(layers).map(k=>'<button class="ra-layer ra-layer-'+k+'" role="switch" aria-label="'+layers[k]+'">'+
       '<i></i>'+layers[k]+'<small>'+desc[k]+'</small><b></b></button>').join('')+
     '<div class="ra-apply"><button class="ra-default">恢复默认</button><button class="ra-done">完成</button></div></div></div>'
 }
 const order=['market','shop','smith','reforge','quarter','style','dungeon','keystone','arena','battle',
   'mine','forge','herb','alchemy','skin','leather','wood','joinery','fish','cook'];
 function personRow(a,i){
   const label=esc(a.n),who=esc(a.person||''),where=esc(a.caption||'');
   return '<div class="ra-row ra-guide'+(a.current?' ra-here':'')+'"><button data-site="'+esc(a.id)+'" data-i="'+i+'" aria-label="前往'+label+' '+who+' '+esc(a.caption||'')+'">'+
     '<i class="ra-'+hue(a.key)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+emblems[a.key]+'"/></svg></i>'+
     '<b>'+label+'</b><small>'+(a.current?'寻路中':who+(where?'<em> · '+where+'</em>':''))+'</small></button></div>'
 }
 // 广场四岗在总览上只相隔十几像素。只挪屏幕上的图签，细线末端仍指向原岗位。
 function cityPins(c,people,v,pins,blocks){
   const {w,h,pixel}=v,marks=people.map(a=>({a,...pixel(a)})).filter(o=>o.x>=0&&o.x<=w&&o.y>=0&&o.y<=h);
   const taken=blocks.map(o=>({x:o.x,y:o.y,w:22,h:22}));
   const fits=b=>b.x>b.w/2+1&&b.x<w-b.w/2-1&&b.y>b.h/2+1&&b.y<h-b.h/2-1&&
     !taken.some(o=>Math.abs(b.x-o.x)<(o.w+b.w)/2+3&&Math.abs(b.y-o.y)<(o.h+b.h)/2+3);
   c.save();c.font='600 12px '+FONT;
   const toDraw=[];
   for(const origin of marks){
     const {a}=origin,label=a.n.replace(/导师$/,''),width=Math.ceil(c.measureText(label).width)+11;
     let best,score=Infinity;
     // 依次试上、下、两侧，优先让出其它岗位，放大地图后回到真实坐标。
     for(let r=0;r<Math.min(104,score);r+=6)for(let j=0;j<(r?16:1);j++){
       const x=origin.x+r*Math.cos(j*TAU/16),y=origin.y+r*Math.sin(j*TAU/16);
       const icon={x,y,w:26,h:26};
       if(!fits(icon))continue;
       const over=b=>marks.some(o=>o!==origin&&Math.abs(o.x-b.x)<b.w/2+6&&Math.abs(o.y-b.y)<b.h/2+6);
       const sy=y<h/2?-24:24,sx=(x<w/2?-1:1)*(width/2+15);
       for(const [dx,dy] of [[0,sy],[0,-sy],[sx,0],[-sx,0]]){
         const tag={x:x+dx,y:y+dy,w:width,h:18};
         if(!fits(tag))continue;
         const penalty=r+(dx?3:0)+(over(tag)?20:0)+(over(icon)?20:0);
         if(penalty<score){best={x,y,icon,tag};score=penalty}
       }
     }
     if(!best)continue;
     const p={...best,origin,label,a,type:'service',r:16};
     taken.push(best.icon,best.tag);blocks.push(p);pins.push(p);toDraw.push(p)
   }
   for(const p of toDraw){
     if(gap(p,p.origin)<14)continue;
     c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.origin.x,p.origin.y);
     c.strokeStyle='#16100a';c.lineWidth=3.4;c.stroke();
     c.strokeStyle='#fff1bc';c.lineWidth=1.4;c.stroke();
     c.beginPath();c.arc(p.origin.x,p.origin.y,2.3,0,TAU);
     c.fillStyle='#ffedb4';c.fill();c.strokeStyle='#211600';c.stroke()
   }
   for(const {x,y,label,a,tag:t} of toDraw){
     const [base,ink]=colors[hue(a.key)];
     c.beginPath();c.arc(x,y,13,0,TAU);c.strokeStyle='#15100b';c.lineWidth=4;c.stroke();
     c.fillStyle=base;c.fill();c.strokeStyle=a.current?'#50fff5':ink;c.lineWidth=a.current?2.6:1.4;c.stroke();
     c.save();c.translate(x-9,y-9);c.scale(.75,.75);
     c.lineWidth=2;c.strokeStyle=ink;c.stroke(new Path2D(emblems[a.key]));c.restore();
     rr(c,t.x-t.w/2,t.y-9,t.w,18,4);c.fillStyle='#100e0af2';c.fill();
     c.lineWidth=.9;c.strokeStyle=ink+'c0';c.stroke();
     c.fillStyle=a.current?'#82fff9':ink;c.fillText(label,t.x,t.y+.6)
   }
   c.restore()
 }
 function close(){
   if(SCREEN!=='region')return;
   PAUSED=false;LAST=performance.now();ACC=0;uiShow('');
   if(G?.ql)QL.status();
   if(G?.ridge)Ridge.QL.status();
   if(G?.pine)G.pine.fresh=0
 }
 const read=g=>g.pine?south(g):g.ql?qRegion(g):Ridge.QL.region(g);
 function enemies(g,m){
   // 有名有姓的精英单独标，这里不重复画
   const foes=[],named=new Set((m.elites=KhElites.list(g)).map(a=>a.u));
   for(const e of g.units){
     if(e.team!==1||!e.alive||e.reset||!Number.isFinite(e.x+e.y)||g.pine&&!e.mob||named.has(e))continue;
     const pt=m.foePoint?m.foePoint(e):e;
     foes.push({x:pt.x,y:pt.y,n:e.name||e.def?.n||e.pineActor?.name||'敌方',lv:e.lv,elite:e.elite,stop:Math.min(72,(e.aggro||56)*.78)})
   }
   return foes
 }
 function open(){
   if(!CH||G?.kind!=='field'||G.qlFerry||!(G.pine||G.ql||G.ridge)||SCREEN==='region')return;
   leave();
   const g=G,el=$('#s-region'),m=read(g);
   const v=view(m.lim),me={...m.me},all=[],foes=enemies(g,m);
   m.sites.forEach((a,i)=>{a.num=i+1});
   foes.sort((a,b)=>(+!!b.elite- +!!a.elite)||gap(a,me)-gap(b,me));
   const hasGoal=m.goal&&Number.isFinite(m.goal.x+m.goal.y);
   if(hasGoal)all.push({...m.goal,id:'tracked',n:m.goalName||'任务目标',icon:'◆',task:true});
   all.push(...(m.extra||[]).filter(a=>a.service),...m.sites,...(m.extra||[]).filter(a=>!a.service));
   all.push(...m.elites.map(a=>({...a,id:'elite-'+a.mob,caption:a.left>0?KhElites.wait(a.left):'精英 '+a.lv+'级'})));
   const resources=!m.town&&typeof khResourceMap!=='undefined'?khResourceMap:null;
   const legend=resources?.legend(g);
   const group=a=>a.service||'sites';
   const active=all.find(a=>a.service&&a.current);
   let tab=active?.service||'staff';
   function row(a,i){
     if(a.service)return personRow(a,i);
     const name=esc(a.n),status=a.current?'当前':a.caption||(!a.fast&&a.lv?a.lv+'级':'');
     return '<div class="ra-row'+(a.task?' ra-task':a.current?' ra-here':'')+'">'+
       '<button data-site="'+esc(String(a.id))+'" data-i="'+i+'" aria-label="前往'+name+'"><i'+(a.elite?' class="ra-skull'+(a.left>0?' ra-down':'')+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="'+KhElites.SKULL+'"/></svg>':'>'+esc(a.icon||a.num))+'</i><b>'+name+'</b>'+
       (status?'<small>'+esc(status)+'</small>':'')+'</button>'+
       (a.fast?'<button data-fast="'+i+'" aria-label="'+a.fastName+' · '+name+'">'+a.fastName+'</button>':'')+'</div>'
   }
   const sub=m.town?Object.entries(tabs).map(([id,label])=>'<button class="ra-tab-'+id+'">'+label+'</button>').join(''):'<b>地点</b><small>轻点寻路</small>';
   const rows=m.town?Object.keys(tabs).map(id=>{
     const page=all.filter(a=>group(a)===id);
     if(id!=='sites')page.sort((a,b)=>order.indexOf(a.key)-order.indexOf(b.key));
     return '<div class="ra-page-'+id+'">'+page.map(a=>row(a,all.indexOf(a))).join('')+'</div>'
   }).join(''):all.map(row).join('');
   const title=active?'寻路中 · '+active.n:m.town?'主城导览':'当前区域';
   el.innerHTML='<section class="ra-shell'+(m.town?' ra-city':'')+'" role="dialog" aria-label="区域地图">'+
     '<header><h2>'+esc(m.title)+'</h2><span>'+esc(title)+'</span>'+
       '<button class="ra-filter" aria-label="地图筛选" aria-expanded="false"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 5H5M9 5H18M2 14H11M15 14H18"/><circle cx="7" cy="5" r="2"/><circle cx="13" cy="14" r="2"/></svg>筛选<i></i></button>'+
       '<button class="ra-world">世界地图 <i>›</i></button><button class="ra-close" aria-label="关闭地图">×</button></header>'+
     '<div class="ra-body"><div class="ra-stage"><div class="ra-frame"><canvas aria-label="'+esc(m.title)+'，轻点寻路，双指缩放"></canvas>'+
     '<div role="status" class="ra-hint"></div></div></div>'+
     '<aside><div class="ra-sub">'+sub+'</div><div class="ra-sites scroll">'+rows+'</div>'+
     '<div class="ra-tools"><button aria-label="缩小地图">−</button><button aria-label="放大地图">＋</button><button>复位</button><button aria-pressed="false">纯图</button></div></aside></div>'+
     '<footer><span class="ra-me">自己</span><span class="ra-quest">任务</span>'+
       (m.town?'<div class="ra-key"></div><small>点图标或右栏寻路　·　推摇杆取消</small>':
         '<span class="ra-foe">敌方</span>'+(m.elites.length?'<div class="ra-elite"><i class="ra-skull"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="'+KhElites.SKULL+'"/></svg></i>精英</div>':'')+(legend?'<div class="ra-resources">'+legend+'</div>':'')+'<small>点地图自动寻路　·　双指缩放</small>')+
     '</footer>'+filterMenu()+'</section>';
   PAUSED=true;HUD.mapBig=false;uiShow('region');khKeepRolling(close);
   const frame=el.querySelector('.ra-frame'),canvas=frame.querySelector('canvas'),c=canvas.getContext('2d');
   const hints=el.querySelector('.ra-hint'),list=el.querySelector('.ra-sites'),tools=el.querySelector('.ra-tools');
   let closed=false,timer=0,clean=false,pins=[],dots=[];
   const valid=()=>!closed&&G===g&&SCREEN==='region';
   const trigger=el.querySelector('.ra-filter'),overlay=el.querySelector('.ra-overlay');
   function syncLayers(){
     let n=0;
     const keys={me:'.ra-me',quest:'.ra-quest',place:'.ra-key',foe:'.ra-foe',resource:'.ra-resources'};
     for(const key in layers){
       const visible=filters.on(key);
       if(visible)n++;
       el.querySelector('.ra-layer-'+key).setAttribute('aria-checked',String(visible));
       el.querySelector(keys[key])?.classList.toggle('ra-muted',!visible)
     }
     el.querySelector('.ra-filter i').textContent=n===5?'':n+'/5'
   }
   function showFilters(open){
     if(!valid())return;
     overlay.hidden=!open;trigger.setAttribute('aria-expanded',String(open));
     if(open&&clean)zoom(3,tools.querySelectorAll('button')[3]);
     if(!open)trigger.focus?.({preventScroll:true})
   }
   trigger.onclick=()=>showFilters(overlay.hidden);
   overlay.onclick=e=>{if(e.target===overlay)showFilters(false)};
   el.querySelector('.ra-done').onclick=()=>showFilters(false);
   function applyFilter(key){
     if(!valid())return;
     if(key)filters.toggle(key);else filters.reset();
     syncLayers();draw()
   }
   for(const key in layers)el.querySelector('.ra-layer-'+key).onclick=()=>applyFilter(key);
   el.querySelector('.ra-default').onclick=()=>applyFilter();
   syncLayers();
   function escapeFilter(e){
     if(e.key==='Escape'&&!overlay.hidden){e.stopImmediatePropagation();showFilters(false)}
   }
   window.addEventListener('keydown',escapeFilter,true);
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
   function showPage(id){
     tab=id;list.scrollTop=0;
     for(const key in tabs){
       el.querySelector('.ra-tab-'+key).setAttribute('aria-pressed',String(id===key));
       el.querySelector('.ra-page-'+key).hidden=id!==key
     }
     el.querySelector('.ra-key').innerHTML=id==='sites'?'编号对应右栏地标':
       id==='staff'?'<i class="ra-amber"></i>城务<i class="ra-violet"></i>出征':'<i class="ra-jade"></i>采集<i class="ra-amber"></i>生产'
   }
   if(m.town){
     showPage(tab);
     for(const key in tabs)el.querySelector('.ra-tab-'+key).onclick=()=>{
       if(!valid())return;
       showPage(key);
       if(clean)zoom(3,tools.querySelectorAll('button')[3]);else draw()
     }
   }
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
       for(const pin of pins)if(pin.origin&&gap(p,pin.origin)<5)return direct(pin.a)
       // 资源图案为地名让位时，仍走向原脚点。实际采集留在现场处理。
       for(const dot of dots)if(dot.at&&gap(p,dot)<=dot.r)return direct(dot.at)
     }
     direct(v.world(p))
   }
   // 标记只为本帧可见的点建立触区。名称先避让角色、任务、红叉和已有名称。
   function draw(){
     if(!valid())return;
     const {w,h,pixel}=v,scale=v.zoom,tl=pixel({x:v.lim.x0,y:v.lim.y0});
     const [dx,dy]=m.inset||[0,0],bg=m.bg;
     pins=[];dots=[];
     c.fillStyle='#151d20';c.fillRect(0,0,w,h);
     // 旧野外单独的着色层是半透明的，先铺与场景同源的地表。
     if(m.tile?.width&&m.tile?.height){
       const tw=TILE_W*w*scale/(v.lim.x1-v.lim.x0),th=TILE_W*h*scale/(v.lim.y1-v.lim.y0);
       const origin=pixel({x:0,y:0});
       for(let x=origin.x%tw-tw;x<w;x+=tw)for(let y=origin.y%th-th;y<h;y+=th)c.drawImage(m.tile,x,y,tw+.6,th+.6)
     }
     if(m.terrain){c.save();c.translate(tl.x,tl.y);c.scale(w*scale/m.lim.x1,h*scale/m.lim.y1);m.terrain(c);c.restore()}
     else if(bg&&(bg.naturalWidth||bg.width))c.drawImage(bg,tl.x-dx*w*scale,tl.y-dy*h*scale,w*scale*(1+dx*2),h*scale*(1+dy*2));
     else {c.fillStyle='#efdbac';c.font='14px '+FONT;c.textAlign='center';c.fillText(bg?.complete?'地图未能载入':'正在展开地图…',w/2,h/2)}
     const showMe=filters.on('me'),player=pixel(me),blocks=showMe?[player]:[],tags=[];
     const inside=p=>p.x>=1&&p.x<=w-1&&p.y>=1&&p.y<=h-1;
     const circle=(x,y,r,fill,line,l=1)=>{
       c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=fill;c.fill();
       if(line){c.strokeStyle=line;c.lineWidth=l;c.stroke()}
     };
     c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineCap='round';
     if(!clean){
       c.fillStyle='rgba(7,9,13,.14)';c.fillRect(0,0,w,h);
       const quest=filters.on('quest');
       if(quest&&m.route?.length){
         c.beginPath();c.moveTo(player.x,player.y);
         for(const a of m.route){const pt=pixel(a);c.lineTo(pt.x,pt.y)}
         c.strokeStyle='#271506cb';c.lineWidth=4;c.stroke();
         c.strokeStyle='#ffe092';c.lineWidth=2;c.setLineDash([5,4]);c.stroke();c.setLineDash([])
       }
       function pin(a,type,r){
         const p={...pixel(a),a,type,r};
         if(!inside(p))return;
         if(type==='place'&&showMe&&gap(player,p)<17)p.covered=true;
         pins.push(p);blocks.push(p);return p
       }
       if(quest){
         if(hasGoal)pin(all[0],'task',12);
         if(m.dest&&(!hasGoal||gap(pixel(m.goal),pixel(m.dest))>16))pin({...m.dest,n:'目的地'},'dest',10)
       }
       if(filters.on('place')){
         if(m.town&&tab!=='sites')cityPins(c,all.filter(a=>a.service===tab),v,pins,blocks);
         else for(const a of m.sites){
           const p=pixel(a);
           if(pins.some(b=>gap(b,p)<18))continue;
           pin(a,'place',12)
         }
       }
       // 精英常驻，挨着地名编号就往旁边挪一点
       if(filters.on('foe'))for(const a of m.elites){
         const p=pixel(a);if(!inside(p))continue;
         const [ox,oy]=[[0,0],[19,-9],[-19,-9],[0,21],[0,-21]].find(([i,j])=>pins.every(b=>gap(b,{x:p.x+i,y:p.y+j})>=19))||[0,0];
         const q={x:p.x+ox,y:p.y+oy,a,type:'elite',r:13};pins.push(q);blocks.push(q)
       }
       if(filters.on('foe'))for(const a of foes){
         const p=pixel(a);
         if(!inside(p)||showMe&&gap(p,player)<14||pins.some(b=>gap(p,b)<(b.type==='foe'?bound((m.tile?58:39)/scale,12,58):18)))continue;
         pin(a,'foe',11)
       }
       if(resources&&filters.on('resource')){dots=resources.drawRegion(g,c,v,blocks);blocks.push(...dots)}
       for(const p of pins){
         const {x,y,a,type}=p;
         if(p.covered||type==='service')continue;
         if(type==='task'){
           c.save();c.translate(x,y);c.rotate(Math.PI/4);c.lineWidth=2;c.strokeStyle='#482f0d';c.fillStyle='#ffda60';
           c.fillRect(-6,-6,12,12);c.strokeRect(-6,-6,12,12);c.fillStyle='#57401a';c.fillRect(-2.3,-2.3,4.6,4.6);c.restore()
         }else if(type==='dest')circle(x,y,5,'#fff2b1','#674508',2);
         else if(type==='elite')KhElites.draw(c,x,y,9,a.left>0);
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
       const labels=pins.filter(p=>['place','foe','elite'].includes(p.type));
       labels.sort((a,b)=>(b.type==='elite')-(a.type==='elite')||(a.type==='foe')-(b.type==='foe')||Number(!!b.a.current)-Number(!!a.a.current)||gap(a,player)-gap(b,player));
       for(const p of labels){
         if(sparse&&tags.length>=8)break;
         const enemy=p.type==='foe',elite=p.type==='elite';
         if(enemy&&scale<2.2)continue;
         const name=elite?KhElites.label(p.a):enemy?p.a.n+(p.a.lv?' '+p.a.lv:''):p.a.n;
         const width=Math.ceil(c.measureText(name).width)+12;
         if(width>w-10)continue;
         // 精英的名字一定要看得见，压住采集点也写
         const side=width/2+12,near=elite?blocks.filter(o=>!dots.includes(o)):blocks;
         for(const [sx,sy] of [[0,-21],[0,21],[side,0],[-side,0],...(elite?[[side-8,-18],[8-side,-18],[side-8,18],[8-side,18]]:[])]){
           const x=bound(p.x+sx,3+width/2,w-3-width/2),y=p.y+sy;
           if(y<11||y>h-11||near.some(o=>o!==p&&Math.abs(x-o.x)<width/2+10&&Math.abs(y-o.y)<20))continue;
           if(tags.some(o=>Math.abs(x-o.x)<(width+o.w)/2+(sparse&&!elite?26:4)&&Math.abs(y-o.y)<(sparse&&!elite?42:22)))continue;
           p.tag={x,y,w:width};tags.push(p.tag);
           rr(c,x-width/2,y-9,width,18,3);c.fillStyle=enemy||elite?'#321716ed':'#181714e0';c.fill();
           const down=elite&&p.a.left>0;
           c.lineWidth=elite?1.2:.8;c.strokeStyle=down?'#8d8678':elite?'#ffcf58':enemy?'#ad614f':'#d2ad6b9e';c.stroke();
           c.fillStyle=down?'#cfc6b4':elite?'#ffe7a8':enemy?'#ffdac6':'#fff2ce';c.fillText(name,x,y+.6);break
         }
       }
     }
     if(showMe&&inside(player)){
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
     window.removeEventListener('keydown',escapeFilter,true);
     window.removeEventListener('resize',resize);window.removeEventListener('blur',clear);
     m.bg?.removeEventListener?.('load',draw);m.bg?.removeEventListener?.('error',draw);
     canvas.width=canvas.height=1;el.innerHTML=''
   };
   resize();
   // 游戏在后面照常进行，自己、敌人和路线每四分之一秒对一次。拖动缩放中的视野不变。
   const pulse=setInterval(()=>{
     if(!valid())return clearInterval(pulse);
     const now=read(g);
     Object.assign(me,{x:now.me.x,y:now.me.y});
     m.route=now.route;m.dest=now.dest;
     foes.splice(0,foes.length,...enemies(g,now));
     m.elites=now.elites;
     foes.sort((a,b)=>(+!!b.elite- +!!a.elite)||gap(a,me)-gap(b,me));
     draw()
   },250);
   pulse?.unref?.()
 }
 return {open,leave,close}
})();
