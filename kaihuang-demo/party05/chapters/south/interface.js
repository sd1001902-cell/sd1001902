// 以实际控件的可见矩形换算。画布像素比、浏览器工具栏、竖持旋转不改变触控位置。
function dPointerPoint(e,box,w,h){
 const x=(e.clientX-box.left)/box.width,y=(e.clientY-box.top)/box.height;
 return ROT?{x:y*w,y:(1-x)*h}:{x:x*w,y:y*h}
}

// 缩放和触点选择共享一组正反坐标变换，缩放时两指之间的地物锚定在原处。
function dAtlasView({w:worldW,h:worldH}={w:1536,h:1024}){
 const v={width:1,height:1,zoom:1,cx:worldW/2,cy:worldH/2,k:1};
 function layout(){
   const halfX=v.width/(v.k*2),halfY=v.height/(v.k*2);
   v.cx=halfX>=worldW/2?worldW/2:clamp(v.cx,halfX,worldW-halfX);
   v.cy=halfY>=worldH/2?worldH/2:clamp(v.cy,halfY,worldH-halfY)
 }
 v.project=q=>({x:(q.x-v.cx)*v.k+v.width/2,y:(q.y-v.cy)*v.k+v.height/2});
 v.world=q=>({x:(q.x-v.width/2)/v.k+v.cx,y:(q.y-v.height/2)/v.k+v.cy});
 v.focus=(zoom,world,at)=>{
    v.zoom=clamp(zoom,1,4*worldW/1536);
    v.k=v.zoom*Math.min(v.width/worldW,v.height/worldH);
    if(at&&world){v.cx=world.x-(at.x-v.width/2)/v.k;v.cy=world.y-(at.y-v.height/2)/v.k}
    layout()
 };
 v.size=(w,h)=>{v.width=w;v.height=h;v.focus(v.zoom)};
 return v
}

function dAtlasGestures(canvas,v,draw,choose){
 const fingers=new Map();
 let anchor,drag=false;
 const local=e=>dPointerPoint(e,canvas.getBoundingClientRect(),v.width,v.height);
 const pair=()=>{
    const [a,b]=fingers.values();
    return b?{x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,gap:Math.max(5,dDist(a,b))}:{...a,gap:1}
 };
 const setBase=()=>{
    const point=pair();
    anchor={point,world:v.world(point),zoom:v.zoom};
    if(fingers.size>1)drag=true
 };
 function start(e){
   if(fingers.size>=2||e.button>0)return;
   e.preventDefault();
   if(!fingers.size)drag=false;
   fingers.set(e.pointerId,local(e));setBase();
   try{canvas.setPointerCapture?.(e.pointerId)}catch{}
 }
 function move(e){
   if(!fingers.has(e.pointerId))return;
   fingers.set(e.pointerId,local(e));
   const pt=pair();
   if(!drag&&dDist(pt,anchor.point)<6)return;
   drag=true;v.focus(anchor.zoom*pt.gap/anchor.point.gap,anchor.world,pt);
   draw()
 }
 function end(e){
   if(!fingers.has(e.pointerId))return;
   const tap=!drag&&e.type==='pointerup'&&fingers.size===1&&dDist(local(e),anchor.point)<6;
   fingers.delete(e.pointerId);
   if(fingers.size)setBase();
   if(tap)choose(local(e))
 }
 function wheel(e){
    e.preventDefault();
    const q=local(e);
    v.focus(v.zoom*Math.exp(-.0025*e.deltaY),v.world(q),q);draw()
 }
 canvas.addEventListener('pointerdown',start);
 canvas.addEventListener('lostpointercapture',end);
 canvas.addEventListener('wheel',wheel,{passive:false});
 window.addEventListener('pointermove',move,true);
 window.addEventListener('pointerup',end,true);
 window.addEventListener('pointercancel',end,true);
 function reset(){fingers.clear();anchor=null;drag=false}
 function detach(){
    reset();
    canvas.removeEventListener('pointerdown',start);
    canvas.removeEventListener('lostpointercapture',end);
    canvas.removeEventListener('wheel',wheel);
    window.removeEventListener('pointermove',move,true);
    window.removeEventListener('pointerup',end,true);
    window.removeEventListener('pointercancel',end,true)
 }
 return {reset,detach}
}

// 三个入口使用同一份现场信息。临时事件没有任务进度，不抢主线追踪。
function dTrail8(d){
 const rows=[],seen=new Set();
 if(d.zone!=='waste')return rows;
 for(const site of d.wind?.sites?.()||[]){
    const at=dFocus('waste',site.at);
    if(!at||seen.has(site.id)||!site.title)continue;
    seen.add(site.id);
    const label=typeof site.place==='string'?(DT.maps.waste.points[site.place]?.n||site.place):'';
    rows.push({id:'wind8-'+site.id,type:'wind',title:site.title,lv:site.lv,zone:'waste',at,
      desc:(label?label+' · ':'')+'建议 '+site.lv+' 级'+(site.lv>d.ch.lv?'，可稍后再来':'，点按前往')})
 }
 return rows
}
function dWalk8(d,q){
 if(!d.fight.info().dead&&d.walk(q.zone,q.at)){
   d.toast('前往'+q.title+' · 摇杆可接手');d.fresh=0
 }
}
function dClock8(d){
 const t=Math.max(0,Math.floor(d.state.seconds||0));
 return Math.floor(t/60)+' 分 '+String(t%60).padStart(2,'0')+' 秒'
}
function dReward8(q){
 return !q.done&&q.reward>0?'经验 +'+q.reward:''
}
function DawnUI(d,run) {
 const modal=run.pineModal;
 const set=(e,a)=>{a=String(a||'');if(e.textContent!==a)e.textContent=a};
 let dispose=null,contacts=null;
 const clearContacts=()=>contacts?.reset();
 const cleanup=()=>{dispose?.();dispose=contacts=null};
 const close=()=>{cleanup();modal.hidden=true;modal.replaceChildren();d.fresh=0;run.resetTime()};
 const bind=(node,fn)=>node.onclick=e=>{e.stopPropagation();sfx('click',.5);fn()};
 const btn=(parent,txt,fn,cls='ssB')=>{let a=document.createElement('button');a.className=cls;a.textContent=txt;parent.appendChild(a);bind(a,fn);return a};
 const sheet=(title,wide=false)=>{
   run.release?.();cleanup();
   d.stop();d.fight.cancel?.();modal.hidden=false;modal.innerHTML='<div class="ssBox'+(wide?' wide':'')+'" role="dialog" aria-modal="true"><header><b></b><div class="ssTabs"></div></header><main></main><footer></footer></div>';
   const head=modal.querySelector('header');set(head.firstChild,title);
   const x=btn(head,'×',close,'ssClose');x.setAttribute('aria-label','关闭');
   // 防止宿主把打开界面的同一次触摸再投递给新出现的关闭键。快按第二次仍可立即退出。
   const opened=performance.now();let intentional=false;
   x.addEventListener('pointerdown',()=>{intentional=true});
   x.addEventListener('click',e=>{if(!intentional&&e.detail>0&&performance.now()-opened<360){e.preventDefault();e.stopImmediatePropagation()}},true);
   return {body:modal.querySelector('main'),foot:modal.querySelector('footer'),tabs:modal.querySelector('.ssTabs')}
 };
 function dialog(title,body,choices){
   const t=sheet(title);t.body.className='txt';t.body.textContent=body;
   for(const [i,[label,func]] of (choices||[]).entries())btn(t.foot,label,()=>{close();func?.();d.fresh=0},'ssB'+(i?'':' prime'));
   if(!t.foot.children.length)btn(t.foot,'知道了',close)
 }
 function route8(body,q){
   const b=btn(body,'',()=>{close();dWalk8(d,q)},'ssRow ssEvent8');
   b.innerHTML='<span>前往 ›</span><b>'+esc(q.title)+'</b><small>'+(q.type==='wind'?'野外事件':'附近猎物')+'</small><div>'+esc(q.desc)+'</div>'
 }
 function journey8(body){
   const c=d.ch,s=d.state.story,b=s.book8||{},r=d.story.secrets(),step=Math.min(21,s.i||0);
   const state=step>=21?'断流已止':step<6?'初入山海':step<11?'追查车队':step<15?'追查水源':step<19?'遗迹救援':'北桥分水口';
   const xp=c.lv<LV_CAP?'　·　距 '+(c.lv+1)+' 级差 '+Math.max(0,xpNeed(c.lv)-c.xp)+' 经验':'';
   const tiles=[['主线经验',b.main],['支线经验',b.side],['猎怪经验',b.wild],['事件经验',b.events]];
   const panel=document.createElement('section');panel.className='ssStats8';
   panel.innerHTML='<div><span>野外活动时间　'+dClock8(d)+'</span><b>消失的河流</b>　'+state+'</div>'+
     '<div class="ssMeter8"><i style="width:'+100*step/21+'%"></i></div>'+
     '<p>主线 '+step+' / 21　·　'+esc(c.name)+'　'+c.lv+' 级'+xp+'</p>'+
     '<div class="ssValues8">'+tiles.map(([k,v])=>'<div>'+k+'<b>'+(Number(v)||0)+'</b></div>').join('')+'</div>'+
     '<p>击败野怪 '+(b.fieldKills||0)+'　·　击败对手 '+(s.pk||0)+'　·　夺猎 '+(s.steal||0)+'　·　拾遗 '+r.done+' / '+r.total+'</p>'+
     '<small>野外计时不含暂停对话、菜单和副本。以上仅统计南境野外经验。</small>';
   body.appendChild(panel);
   if(c.lv<10){
     const note=document.createElement('p');note.className='ssAside';
     note.textContent=c.lv<3?'跟随村内主线即可出发。':c.lv<8?'附近委托、野外事件和狩猎都能获得经验。8 级点亮遗迹入口后，可组队进本。':'星陨遗迹与野外委托都可升级。10 级领坐骑，过北桥去青岚泽。';
     body.appendChild(note)
   }
 }
 // 村闻要主动翻看。未遇见的支线只说方位，路边活动不计入任务。
 function wander(){
   const {body,foot}=sheet(DZONE[d.zone][0]+' · 沿途见闻',true);
   const s=d.state.pineDays||{};
   const show=(label,desc,at,badge)=>{
      const line=btn(body,'',()=>{close();if(d.walk(d.zone,at))d.toast('去'+label+'看看 · 摇杆可接手')},'ssRow');
      line.innerHTML='<span>'+badge+'</span><b>'+esc(label)+'</b><div>'+esc(desc)+'</div>'
   };
   const tips=d.story.rumors?.()||[];
   const about=document.createElement('p');about.className='ssAside';about.textContent='点一条见闻就能动身。点路上的 AI 冒险者可邀请同行，离开本图时自动道别。';body.appendChild(about);
   for(const q of dTrail8(d))route8(body,q);
   const prey=d.story.hunting?.();
   if(prey)route8(body,{...prey,title:prey.name,desc:prey.lv+' 级 · 猎物会巡逻，抵达后点选攻击'});
   for(const tip of tips)show(tip.desc.split('，')[0],tip.desc,tip.at,'听说');
   for(const a of d.events.places())show(a.title,a.desc,a.at,s[a.key]?'再访':'闲逛');
   btn(foot,'冒险者同行',()=>d.friends.menu());btn(foot,'回行记',()=>log());btn(foot,'继续走',close,'ssB prime')
 }
 function log(filter=0){
   const a=d.story.log(),{body,foot,tabs}=sheet('南境行记',true);
   for(const [i,n]of ['待完成','本地','已完成','旅程'].entries())btn(tabs,n,()=>log(i),filter===i?'on':'');
   if(filter===3)journey8(body);
   if(filter<2)for(const q of dTrail8(d))route8(body,q);
   for(const q of a.filter(q=>filter!==3&&(filter===2?q.done:!q.done&&(!filter||q.zone===d.zone)))){
      const b=btn(body,'',()=>{
       if(q.done){dialog(q.title,q.desc,[['返回行记',()=>log(filter)]]);return}
       const go=()=>{close();d.story.track(q.id);if(q.zone&&q.at)d.walk(q.zone,q.at);d.fresh=0};
       if(q.type==='main'||q.id==='east'||q.id==='west')go();
       else dialog(q.title,q.desc,[['追踪前往',go],['返回行记',()=>log(filter)]]);
      },'ssRow'+(q.done?' done':''));
      b.innerHTML='<span>'+esc(DZONE[q.zone]?.[0]||'见闻')+'</span><b>'+esc(q.title)+'</b><small>'+esc(q.type==='main'?'主线':q.done?'已完成':q.type==='secret'?'拾遗':'支线')+(dReward8(q)?'　'+dReward8(q):'')+'</small><div>'+esc(q.desc)+'</div>'
   }
   if(!body.childElementCount)body.innerHTML='<div class="txt">暂无记录</div>';
   const r=d.story.secrets();
   foot.innerHTML='<small>'+(filter===3?'寻访 '+Object.keys(d.state.pins).length+' 处　拾遗 '+r.done+' / '+r.total:'野外活动时间　'+dClock8(d))+'</small>';
   if(d.events)btn(foot,'沿途见闻',wander)
   if(d.ch.lv>=10)btn(foot,'去青岚泽',()=>{close();d.marsh()},'ssB prime');
   btn(foot,'地图',()=>map());btn(foot,'追踪主线',()=>{close();d.story.track('main');d.track()},'ssB prime')
 }
 function map(zone=d.zone){
   const {body,tabs,foot}=sheet('舆图',true);
   btn(tabs,'世界地图',()=>{close();WorldAtlas.open()},'prime ssWorld');
   for(const z of DORDER)btn(tabs,DZONE[z][0],()=>map(z),zone===z?'on':'');
   body.className='ssMap';foot.remove();
   body.innerHTML='<div class="ssViewport"><canvas aria-label="轻点前往，双指缩放，拖动查看"></canvas><div class="ssZoom"></div><div class="ssMapMsg" role="status"></div></div><aside><div class="ssLegend"></div><div class="ssPlaces"></div></aside>';
   const canvas=body.querySelector('canvas'),c=canvas.getContext('2d',{alpha:false}),buttons=body.querySelector('.ssZoom');
   const hint=body.querySelector('.ssMapMsg'),legend=body.querySelector('.ssLegend'),places=body.querySelector('.ssPlaces');
   const img=DArt.preload(zone),M=DT.maps[zone],local=zone===d.zone,s=d.story.info();
   const goal=local?dGoal(d,s.zone,s.at):zone===s.zone?dFocus(zone,s.at):null;
   const path=local&&goal?DT.path(zone,d.p,goal):[];
   const residents=local?(d.story.residents?.()||[]).filter(a=>a.name):[];
   const wildlife=local?d.fight.habitats?.()||[]:[];
   const active=local?dTrail8(d).map(q=>({...q,...q.at,name:q.title})):[];
   const leads=local?d.story.log().filter(q=>!q.done&&q.id!==s.id&&q.zone===zone&&q.at&&(q.type==='side'||q.type==='secret')).map(q=>({...dFocus(zone,q.at),name:q.title,task:q.id})):[];
   const stops=Object.entries(M.points).map(([id,p],i)=>({...p,id,num:i+1,people:residents.filter(a=>a.k===id)}));
   const v=dAtlasView(M);
   let pending=0,timer=0;
   legend.innerHTML='<b>'+esc(M.n)+'</b>　<span>轻点前往</span><div>'+
    (local?'<i class="ssMe"></i>我':'')+(goal?'<i class="ssTarget"></i>任务':'')+
    (active.length?'<i class="ssEmber8"></i>事件':'')+(residents.length?'<i class="ssNpc"></i>居民':'')+(wildlife.length?'<i class="ssBeast"></i>兽群':'')+
    '</div><small>双指缩放 · 拖动查看</small>';
   const go=(at,label)=>{
      close();
      if(d.walk(zone,at))d.toast('前往'+label+'　·　摇杆接管')
   };
   if(goal){
      const b=btn(places,'',()=>go(goal,local&&s.zone!==zone?goal.n:s.title),'ssRow ssRoute');
      b.innerHTML='<b>◆　'+esc(local&&s.zone!==zone?goal.n:s.title)+'</b><small>当前</small>'
   }
   for(const a of active){
      const b=btn(places,'',()=>{close();dWalk8(d,a)},'ssRow ssEvent8');
      b.innerHTML='<b>✹　'+esc(a.title)+'</b><small>'+a.lv+' 级</small>'
   }
   if(local&&d.events){
      btn(places,'沿途见闻　›',wander,'ssRow ssRoam');
      for(const a of leads){
        const b=btn(places,'',()=>{d.story.track(a.task);go(a,a.name)},'ssRow ssRoam');
        b.textContent='✦　'+a.name
      }
   }
   for(const pt of stops){
      const b=btn(places,'',()=>go(pt.id,pt.n),'ssRow');
      b.innerHTML='<b>'+pt.num+'　'+esc(pt.n)+'</b>'+
       (pt.people.length?'<small>'+esc(pt.people.map(x=>x.name).join(' '))+'</small>':d.state.pins[zone+'.'+pt.id]?'<small>到过</small>':'')
   }
   for(const h of wildlife){
      const b=btn(places,'',()=>go(h,h.name),'ssRow ssWild');
      b.innerHTML='<b>×　'+esc(h.name)+'</b><small>兽群</small>'
   }
   const zoom=ratio=>{v.focus(ratio?v.zoom*ratio:1);draw()};
   btn(buttons,'＋',()=>zoom(1.45)).setAttribute('aria-label','放大地图');
   btn(buttons,'－',()=>zoom(1/1.45)).setAttribute('aria-label','缩小地图');
   btn(buttons,'全图',()=>zoom(0));
   function resize(){
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h)return;
      const factor=clamp((window.devicePixelRatio||1)*CSSH/LH,1.5,2.5);
      v.size(w,h);canvas.width=Math.round(factor*w);canvas.height=Math.round(factor*h);
      c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
      contacts?.reset();draw()
   }
   function draw(){
     if(pending)return;
     pending=requestAnimationFrame(paint)
   }
   function paint(){
     pending=0;if(!canvas.isConnected)return;
     const {width:w,height:h,k,project}=v,top=project({x:0,y:0});
     c.fillStyle='#0a191c';c.fillRect(0,0,w,h);
     if(!img.naturalWidth){
       DArt.bubble(c,img.complete?'地图读取失败，请重新打开':'正在展开地图',w/2,h/2,14,'#ffebb5');return
     }
     c.save();c.beginPath();c.rect(top.x,top.y,M.w*k,M.h*k);c.clip();
     c.drawImage(img,top.x,top.y,M.w*k,M.h*k);
     if(path.length){
       c.lineCap='round';c.lineJoin='round';
       c.beginPath();for(const u of [d.p,...path]){const a=project(u);c.lineTo(a.x,a.y)}
       c.lineWidth=4;c.strokeStyle='#372309aa';c.stroke();
       c.lineWidth=2;c.strokeStyle='#ffdf72';c.setLineDash([6,3]);c.stroke();c.setLineDash([])
     }
     for(const pt of stops){
       const {x,y}=project(pt),visited=d.state.pins[zone+'.'+pt.id];
       if(x< -56||x>w+56||y< -30||y>h+30)continue;
       DArt.oval(c,x,y,8.8,8.8,visited?'#1b5952':'#122731','#f9d899',1.1);
       DArt.bubble(c,String(pt.num),x,y+.2,10.5,'#fff6d5','center',false);
       if(v.zoom>1.55)DArt.bubble(c,pt.n,x,y+17,11.5,'#fff0c7')
     }
     for(const u of wildlife){
       const {x,y}=project(u);
       DArt.oval(c,x,y,6.5,6.5,'#a3342d','#ffb098',1);
       c.strokeStyle='#ffe6c7';c.lineWidth=1.7;c.beginPath();
       c.moveTo(x-2.5,y-2.5);c.lineTo(x+2.5,y+2.5);c.moveTo(x+2.5,y-2.5);c.lineTo(x-2.5,y+2.5);c.stroke();
       if(v.zoom>2)DArt.bubble(c,u.name,x,y-13,11,'#ffd8ca')
     }
     for(const a of leads){
       const pos=project(a);
       DArt.oval(c,pos.x,pos.y,6,6,'#215342','#b7ffbd',1.25);
       DArt.bubble(c,'✦',pos.x,pos.y,10,'#ceffcb','center',false);
       if(v.zoom>2.35)DArt.bubble(c,a.name,pos.x,pos.y-13,11,'#ceffcb')
     }
     for(const a of residents){
       const pos=project(a),pt=stops.find(p=>p.id===a.k);
       if(pt){
         const point=project(pt);
         if(dDist(point,pos)<11){pos.x=point.x-7;pos.y=point.y-7}
       }
       DArt.oval(c,pos.x,pos.y,3.7,3.7,'#afd3ff','#0d2348',1.4);
       if(v.zoom>1.9)DArt.bubble(c,a.name,pos.x,pos.y-12,10,'#cae6ff')
     }
     for(const q of active){
       const {x,y}=project(q);
       DArt.oval(c,x,y,9.5,9.5,'#793521','#ffb965',1.7);
       DArt.bubble(c,'✹',x,y,14,'#fff5c8','center',false);
       if(v.zoom>1.55)DArt.bubble(c,q.title,x,y-16,11.5,'#ffdfa8')
     }
     if(goal){
       const {x,y}=project(goal);
       c.save();c.translate(x,y);c.rotate(Math.PI/4);c.lineWidth=4;c.strokeStyle='#33230caa';c.strokeRect(-9,-9,18,18);c.strokeStyle='#ffdc56';c.lineWidth=2;c.strokeRect(-9,-9,18,18);c.restore()
     }
     if(local){
       const {x,y}=project(d.p);
       c.save();c.translate(x,y);c.rotate(Math.atan2(d.p.dirY,d.p.dirX));
       c.beginPath();c.moveTo(9,0);c.lineTo(-6,6);c.lineTo(-4,0);c.lineTo(-6,-6);c.closePath();
       c.lineWidth=2.7;c.strokeStyle='#063231';c.stroke();c.fillStyle='#78ffe0';c.fill();c.restore()
     }
     c.restore()
   }
   function choose(point){
     if(!canvas.isConnected||!img.naturalWidth)return;
     let q=v.world(point);
     if(q.x<0||q.y<0||q.x>=M.w||q.y>=M.h)return;
     const pin=[...active,...leads,...stops,...wildlife,...residents].map(u=>[u,dDist(point,v.project(u))]).sort((a,b)=>a[1]-b[1])[0];
     if(pin&&pin[1]<=10){const a=pin[0];if(a.task)d.story.track(a.task);return go(a.num?a.id:{x:a.x,y:a.y},a.n||a.name)}
     const at=DT.snap(zone,q.x,q.y);
     if(dDist(at,q)>24){
       set(hint,'这里无法落脚，请点附近的道路或草地');
       clearTimeout(timer);timer=setTimeout(()=>set(hint,''),2000);return
     }
     go(at,dDist(q,at)>3?'附近可走区域':'标记点')
   }
   contacts=dAtlasGestures(canvas,v,draw,choose);
   const observer=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;
   observer?.observe(canvas);window.addEventListener('resize',resize);
   img.addEventListener('load',draw,{once:true});img.addEventListener('error',draw,{once:true});
   dispose=()=>{
      observer?.disconnect();contacts?.detach();window.removeEventListener('resize',resize);
      img.removeEventListener('load',draw);img.removeEventListener('error',draw);
      if(pending)cancelAnimationFrame(pending);clearTimeout(timer)
   };
   resize()
 }
 return {map,log,wander,dialog,close,clearContacts,open:()=>!modal.hidden}
}
