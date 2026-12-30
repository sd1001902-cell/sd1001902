const QL=(()=>{
 const heroNames={hunter:'青禾',warrior:'岩松',priest:'琉璃',rogue:'川影',paladin:'昭宁',mage:'流萤',warlock:'晚烛'};
 const near=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const fresh=(fac='seal',cls='hunter')=>({fac,cls,id:'bridge',done:{},visits:{},mates:false,mode:1,flags:{},main:0,part:0,wild:{},track:'',extras:{},depths:{},xpSlots:[],clock:0});
 let state=fresh(), owner=null;
 const current=()=>G?.ql, sub=()=>!!current()?.sub;
 const locked=()=>!!G?.ql&&(!G.player.alive||QTide.active(G)||G.units.some(u=>u.team===1&&u.alive&&u.combat&&!u.reset));
 let busy=0;
 // Only the current character owns this travel journal. Do not copy the hero
 // or a save slot into it: cloud, backup and disk all serialize the same CH.
 function sync(){
   if(!CH||CH!==owner||(!G?.ql&&!G?.qlFerry))return;
   const q=current(),u=G.player;
   if(q&&u)Object.assign(state,{x:u.alive?u.x:q.safe.x,y:u.alive?u.y:q.safe.y,id:q.id,mode:khMode(G)});
   CH.qlV1=state
 }
 function save(){
   if(!CH||CH!==owner||(!G?.ql&&!G?.qlFerry))return false;
   sync();return saveGame()
 }
 function restore(ch){
   const source=ch.qlV1,clean=fresh(ch.fac,ch.cls);
   clean.mode=SAVE.set?.khBasic===0?0:1;
   if(!source||typeof source!=='object'||Array.isArray(source))return clean;
   // Read only persistent chapter data, never a player or UI object.
   for(const key of ['done','visits','flags','wild','extras','depths','eliteNext']){
     const v=source[key];
     if(v&&typeof v==='object'&&!Array.isArray(v))clean[key]=v
   }
   for(const key of ['x','y','ferryTime','clock']){
     if(Number.isFinite(source[key]))clean[key]=source[key]
   }
   if(Number.isInteger(source.main))clean.main=clamp(source.main,0,20);
   if(Number.isInteger(source.part))clean.part=clamp(source.part,0,6);
   if(Number.isInteger(source.ferry)&&source.ferry>0&&source.ferry<DUNGEON.xiong.stages.length)clean.ferry=source.ferry;
   if(Array.isArray(source.xpSlots))clean.xpSlots=source.xpSlots.slice(0,10);
   if(typeof source.track==='string')clean.track=source.track;
   if(Object.hasOwn(QPts,source.id))clean.id=source.id;
   if([0,1,2].includes(source.mode))clean.mode=source.mode;
   clean.mates=!!source.mates;
   if(Object.hasOwn(QClasses,source.mateClass))clean.mateClass=source.mateClass;
   return clean
 }
 function promote(){
   const ally=G.ql.ally;
   if(ally)khApplyHeroStats(G,ally,charStats(person(ally.cls,CH.fac,CH.lv)));
 }
 function person(cls,fac,level){
   const ch=newChar(fac,fac==='seal'?'human':'zhong',cls,heroNames[cls]);
   ch.lv=level;ch.zone='marsh';ch.gold=360;ch.pot=12;
   for(const s of SLOTS){
    const id=greenFor(cls,s,tierOf(ch.lv));if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[s]=id;
   }
   eachSkillBar(ch,lvLearn);return ch
 }
 function spawn(id){
   let p=QXY(id,...QSpawn[id]);return QGeo.snap(p.x,p.y,id==='sub')
 }
 function smooth(id,x,y){let p=QXY(id,x,y);return QGeo.snap(p.x,p.y,id==='sub')}
 function party(g){
   const t=g.player;
   if(state.mates){
     const c=state.mateClass||(CH.cls==='warrior'||CH.cls==='paladin'?'hunter':'warrior');
     const other=person(c,CH.fac,CH.lv),p=QGeo.snap(t.x-88,t.y+40,g.ql.sub);
     const m=mkHero(g,charStats(other),p.x,p.y,false);m.ai.slot=1;m.face=0;
     g.tank=c==='warrior'?m:t;g.ql.ally=m;
   }
 }
 function spawnField(g){
   g.spawns=[];g.npcs=[];if(g.ql.sub){QTide.spawn(g);return}
   function put(mob,lv,pt,id){
     const si=g.spawns.length,pack=si+1;
     g.spawns.push({mob,lv,x:pt.x,y:pt.y,pack,id});
     const left=Math.min(240,((state.eliteNext?.[mob]||0)-Date.now())/1000);
     if(left>0&&MOB[mob].elite){g.respawn.push({i:si,t:left});return}
     const m=mkMob(g,mob,lv,pt.x,pt.y,{spawnI:si,pack,dmgK:FIELD_DMG});m.face=pt.x>QPts[id].x?PI:0;
     m.aggro=Math.min(m.aggro,m.elite?123:100);
   }
   for(const [id,ns]of Object.entries(QPacks)){
     if((id==='sub')!==g.ql.sub)continue;
     for(const [mob,lv,x,y] of ns)put(mob,lv,smooth(id,x,y),id)
   }
   if(g.ql.sub)return;
   const rand=mkRng(62118);
   for(const [id,folk]of Object.entries(QFolk)){
     for(let j=0;j<folk.length;j++){
       let [x,y,n,cl,r]=folk[j],p=smooth(id,x,y);
       g.npcs.push({...p,id:id+'_'+j,home:id,n,face:x<430?0:PI,ph:rand()*6,
         L:mkLook(cl,r,FAC.star.races.includes(r)?'star':'seal',0),mark:''})
     }
   }
   // 走廊只设稀疏的小群，避开村庄和交互点。
   for(let j=0;j<45;j++){
     const x=(rand()-.5)*(QW-770),y=(rand()-.5)*(QH-820);
     const p=QNear(x,y); if(near({x,y},p)<678||!QGeo.free(x,y)||['bridge','seal','star','village'].includes(p.id))continue;
     if(g.spawns.some(a=>near(a,{x,y})<340))continue;
     const k=QGeo.water(x,y),ls=k?['ranyi','luoyu','heluo','lingyu']:y< -1400?['changshe','xuanshe','lei']:['guanguan','xianyang','lushu'];
     put(ls[Math.floor(rand()*ls.length)],p.lv,{x,y},p.id)
   }
 }
 function setup(id,at){
   if(!CH||CH!==owner)return;
   if(!Object.hasOwn(QPts,id))id='bridge';
   const depth=id==='sub';const p=at&&QGeo.free(at.x,at.y,depth)?at:spawn(id);
   if(G?.pine)South.leave();
   resetPlay();CH.zone='marsh';
   setZone('marsh');const g=G=baseG('field',Date.now()&0xfffffff,{zone:'marsh'});
   g.zone=ZONE;g.bounds={t:'r',w:QW,h:QH};g.fac=CH.fac;
   g.ql={id,sub:depth,road:null,safe:spawn(id),arrival:0,lastCheck:0,seen:0};
   g.pull=true;g.bar=CH.bar;
   g.camp=[g.ql.safe.x,g.ql.safe.y-70];
   mkHero(g,charStats(CH),p.x,p.y,true);g.player.face=0;
   party(g);spawnField(g);QWild.spawn(g);QStory.spawn(g);khMountSync(g,CH);g.ev.length=0;
   SCENE.kind='room';SCENE.key='qinglan';SCENE.props=[];SCENE.g={};SCENE.tint=null;
   const a=QPts.gate;
   SCENE.lim=depth?QDeep.lim:{x0:-QW/2,x1:QW/2,y0:-QH/2,y1:QH/2};
   CAM.x=p.x;CAM.y=p.y-16;VIEW.z=.85;HUD.joyTip=0;HUD.mapBig=false;
   khBeginControls();hudLayout();uiShow('');g.khBasic=state.mode!==0;
   if(state.mode===2)setAuto(true);
   if(depth){
      g.ql.room=QDeep.at(p.x,p.y);g.ql.safe=QDeep.point(g.ql.room,-182,50);state.depths[g.ql.room]=true;
   }else if(near(p,QPts[id])<480)state.visits[id]=true;status();save();LAST=performance.now();return g
 }
 async function jump(id,at,opening=false){
   if(busy||!CH||!Object.hasOwn(QPts,id))return false;
   const ch=CH,from=G,oldPause=PAUSED;
   if(!opening&&(!from?.ql||owner!==ch))return false;
   const dive=!!from?.ql&&((id==='sub')!==sub());
   busy++;
   const op=ChapterArt.begin(dive?(id==='sub'?'潜入'+QDeep.names[at?QDeep.at(at.x,at.y):2]:'浮出水面') :'正在渡泽…');
   if(from){khReleaseControls();PAUSED=true}
   try{
     const [ready]=await Promise.race([Promise.all([id==='sub'?QDeep.load(op):QLand.load(id,op),dive?new Promise(r=>setTimeout(r,285)):0]),op.cancelled]);
     if(ch!==CH||from!==G)return false;
     if(!ready)throw Error('Missing landscape');
     if(opening){
       owner=ch;state=restore(ch);
       if(state.part&&!QStory.current())state.part=0
     }
     setup(id,at);
     if(dive)G.ql.dive=true;
     return true
   }catch(e){
     if(!op.aborted)console.error(e);
     if(ch===CH&&from===G){
       PAUSED=oldPause;LAST=performance.now();ACC=0;
       toast(op.aborted?'已返回原地':'青岚泽载入失败，请重试')
     }
     return false
   }finally{op.close();busy--}
 }
 async function enter(entryId){
   if(!CH||busy)return false;
   if(CH.lv<10){toast('青岚泽 10 级开放');return false}
   // 世界传送落在长桥，继续旅程才恢复脚点（包括水下）。
   if(entryId==='bridge')return jump('bridge',null,true);
   if(G?.ql&&owner===CH)return true;
   const s=restore(CH);
   return jump(s.id,Number.isFinite(s.x)&&Number.isFinite(s.y)?{x:s.x,y:s.y}:null,true)
 }
 function clip(g,u){
   if(!Number.isFinite(u.px)||!Number.isFinite(u.py))return;
   if(!Number.isFinite(u.x)||!Number.isFinite(u.y)){u.x=u.px;u.y=u.py;return}
   let x=u.px,y=u.py,dx=u.x-x,dy=u.y-y;
   if(!dx&&!dy){
     // 分身首帧没有位移，随后会在出生点停顿。沿同一侧的水面找空隙，
     // 防止鱼仔落进船肋或岸石。优先保持散开距离，不和母鱼或另一尾重叠。
     if(!u.sumBy||u.combat||u.mob!=='heluo_s')return;
     const a=g.byId[u.sumBy],sub=g.ql.sub;
     if(!a||!QGeo.free(a.x,a.y,sub)||QGeo.clear(a.x,a.y,x,y,sub))return;
     const angle=Math.atan2(y-a.y,x-a.x),radius=Math.hypot(x-a.x,y-a.y);
     let at=a;
     outer:for(let r=radius;r>u.r;r-=16){
       for(const turn of [0,-1,1,-2,2,-3,3,-4,4,-5,5,6]){
         const t=angle+turn*Math.PI/6,b={x:a.x+r*Math.cos(t),y:a.y+r*Math.sin(t)};
         if(!QGeo.clear(a.x,a.y,b.x,b.y,sub))continue;
         if(g.units.some(e=>e!==u&&e.sumBy===a.id&&e.alive&&near(b,e)<46))continue;
         at=b;break outer
       }
     }
     u.x=u.px=at.x;u.y=u.py=at.y;
     if(u.wand){u.wand.x=u.x;u.wand.y=u.y}
     return
   }
   if(Math.abs(dx)+Math.abs(dy)>600){
     if(!QGeo.free(u.x,u.y,g.ql.sub))Object.assign(u,QGeo.snap(u.x,u.y,g.ql.sub));
     u.px=u.x;u.py=u.y;return
   }
   const p=QGeo.move(x,y,dx,dy,g.ql.sub);
   if(u.dash&&Math.hypot(u.x-p.x,u.y-p.y)>3)u.dash=null;
   u.x=p.x;u.y=p.y
 }
 function idle(g,e){
   if(g.ql.sub&&QTide.idle(g,e))return true;
   const d=near(e,g.player);
   if(!e.combat&&!e.reset){
     if(e.mob==='zhenyuan'){e.mx=e.my=0;return true}
     if(!e.qready){e.aggro=Math.min(e.aggro,e.elite?123:100);e.qready=1}
     if(d>850){e.mx=e.my=0;return true}
     if(d<e.aggro&&!QGeo.clear(e.x,e.y,g.player.x,g.player.y,g.ql.sub)){e.mx=e.my=0;return true}
   }
   if(e.reset){
    if(g.t-(e.qreturn??=g.t)>3){e.x=e.px=e.hx;e.y=e.py=e.hy;e.reset=false;e.hp=e.hpMax;e.qreturn=null;e.mx=e.my=0;return true}
   }else e.qreturn=null;
   return false
 }
 function follow(g,u){
   const p=g.player,d=near(p,u);
   if(g.units.some(v=>v.team===1&&v.combat&&v.alive))return false;
   u.mx=u.my=0;u.target=0;
   if(d>98){
     if(d>395){let a=QGeo.snap(p.x-88,p.y+40,g.ql.sub);u.x=u.px=a.x;u.y=u.py=a.y}
     else if(!QGeo.clear(u.x,u.y,p.x,p.y,g.ql.sub)){
       if(!u.qway||g.t>=u.qretry){u.qway=QGeo.path(u.x,u.y,p.x,p.y,g.ql.sub);u.qretry=g.t+.42}
       while(u.qway?.length&&near(u,u.qway[0])<22)u.qway.shift();
       if(u.qway?.length)moveTo(u,u.qway[0].x,u.qway[0].y,6)
     }else moveTo(u,p.x,p.y,87)
   }
   return true
 }
 function down(g){cancel();g.ql.fighting='';g.camp=[g.ql.safe.x,g.ql.safe.y-70]}
 function begin(g){
  if(g.auto&&Math.hypot(g.input.mx,g.input.my)>.05)autoAnchor();
  if(g.ql.road&&(Math.hypot(g.input.mx,g.input.my)>.05||g.input.press.length||g.input.target||g.input.cycle))cancel()
 }
 function walk(g){
   const p=g.player,q=g.ql,r=q.road;
   if(!r||!p.alive||p.dash||p.stun>0)return;
   if(g.units.some(e=>e.team===1&&e.combat&&e.alive&&!e.reset)){q.lastCheck=g.t;return}
   while(r.length&&near(p,r[0])<6)r.shift();
   if(!r.length){cancel();toast('已到达');return}
   if(g.t-q.lastCheck>.52){
    if(q.old&&near(p,q.old)<5){
     if(++q.stuck>3){cancel();toast('此处受阻，可改用摇杆');return}
     const end=r[r.length-1],np=QGeo.path(p.x,p.y,end.x,end.y,q.sub);if(np?.length)q.road=np
    }else q.stuck=0;
    q.old={x:p.x,y:p.y};q.lastCheck=g.t
   }
   if(!q.road?.length){cancel();return}
   const aim=q.road[0],dd=near(p,aim);
   if(!dd){q.road.shift();return}
   if(q.road.length===1&&q.stepOff&&dd<q.stepOff&&QGeo.clear(p.x,p.y,aim.x,aim.y,q.sub)){cancel();p.mx=p.my=0;status();return}p.mx=(aim.x-p.x)/dd;p.my=(aim.y-p.y)/dd;p.chase=null
 }
 function cancel(){if(G?.ql){if(G.auto&&G.ql.road)autoAnchor();G.ql.road=null;G.ql.old=null;G.ql.stuck=0;G.ql.dest=null;G.ql.routeLabel=null}}
 function nav(to,label,stop=34){
   if(!G.player.alive)return;
   const p=G.player,q=current(),dest=QGeo.snap(to.x,to.y,q.sub);
   cancel();if(near(p,dest)<20){toast('已在附近');return}
   const r=QGeo.path(p.x,p.y,dest.x,dest.y,q.sub);
   if(!r?.length){toast('前方受阻，请换个落点');return}
   q.road=r;q.dest=dest;
   q.stepOff=stop;q.routeLabel=label||'标记点';q.lastCheck=G.t;hud();toast('前往'+q.routeLabel+' · 推摇杆取消')
 }
 function tick(g){
   state.clock+=TICK;
   if(g.ql.sub)QTide.tick(g);
   QWild.tick(g);QStory.tick(g);
   const p=g.player,q=g.ql;
   if(!p.alive)return;
   if(q.ally&&!q.ally.alive&&g.calm>4){let u=q.ally;u.x=u.px=p.x;u.y=u.py=p.y;u.hp=u.hpMax;u.alive=true;u.buffs=[];u.act=''}
   if(g.tick%8)return;
   for(let j=g.units.length-1;j>=0;j--){const u=g.units[j];if(!u.alive&&u.team===1&&u.deadT>5){g.units.splice(j,1);delete g.byId[u.id]}}
   if(q.sub){
     const room=QDeep.at(p.x,p.y);
     if(q.room!==room){q.room=room;q.safe=QDeep.point(room,-182,50);
       if(!state.depths[room]){state.depths[room]=true;if(!QTide.active(g))toast('点亮灯井 · '+QDeep.names[room])}
       status();save()
     }
     return
   }
   const point=QNear(p.x,p.y);
   if(q.id!==point.id){q.id=point.id;status()}
   if(near(p,point)<480&&q.anchor!==point.id){
      q.anchor=point.id;q.safe=spawn(q.id);if(!state.visits[q.id]){state.visits[q.id]=true;toast('发现 · '+point.n)}
      save()
   }
 }
 function events(g){
   if(g.ql.sub)QTide.events(g);
   for(const e of g.ev)if(e.k==='kill'&&e.elite&&!e.sum){
     (state.eliteNext||(state.eliteNext={}))[e.mob]=Date.now()+240000;
     for(const r of g.respawn)if(g.spawns[r.i]?.mob===e.mob)r.t=240;
   }
   QWild.events(g);QStory.events(g);
   if(g.ql.ally&&g.ev.some(e=>e.k==='respawn')){
     const u=g.ql.ally;u.x=u.px=g.player.x;u.y=u.py=g.player.y
   }
 }
 function hud(){if(current())QStory.hud()}
 function status(){if(current())QStory.status()}
 function guide(){if(current())QStory.guide()}
 function floor(c){
   if(sub())QTide.floor(c,G);
   QWild.floor(c,G);QStory.floor(c,G)
 }
 function mini(c,m){
   const {x,y,w,h}=m, p=G.player,cx=x+w*.5,cy=y+h*.4;
   c.save();rr(c,x,y,w,h,5);c.fillStyle='#143e41';c.fill();c.strokeStyle='#dbc38b';c.lineWidth=1.4;c.stroke();c.clip();
   const tex=sub()?null:QLand.miniature(false);
   const kx=sub()?.084:.048,ky=kx*KY;
   if(sub())QDeep.mini(c,cx,cy,kx,ky,p);
   else if(tex){
     c.drawImage(tex,cx-(4608+p.x)*kx,cy-(5120+p.y)*ky,9216*kx,10240*ky)
   }
   khResourceMap.mini(G,c,m,h-17,cx-p.x*kx,cy-p.y*ky,kx,ky);
   c.fillStyle='#faa37d';if(khMiniOn('foe'))for(const e of G.units){
     if(!e.alive||e.team!==1)continue;
     const dx=(e.x-p.x)*kx,dy=(e.y-p.y)*ky;
     if(Math.abs(dx)<w/2-2&&Math.abs(dy)<h*.38){c.beginPath();c.arc(cx+dx,cy+dy,e.elite?3:1.7,0,PI*2);c.fill()}
   }
   c.fillStyle='#071e20e8';c.fillRect(x,y+h-17,w,18);
   if(HUD.mark&&khMiniOn('quest')){c.beginPath();c.arc(cx+(HUD.mark[0]-p.x)*kx,cy+(HUD.mark[1]-p.y)*ky,3.2,0,PI*2);c.fillStyle='#ffe278';c.fill();c.strokeStyle='#3d2e1e';c.stroke()}
   if(khMiniOn('me')){c.beginPath();c.arc(cx,cy,4,0,PI*2);c.fillStyle='#29fbea';c.fill();c.strokeStyle='#102324';c.stroke()}
   txt(c,sub()?QDeep.names[QDeep.at(p.x,p.y)]:QPts[current().id].n,cx,y+h-8,'600 12px '+FONT,'#fff0cd','center',1.5);c.restore()
 }
 function waterbtn(){const b=HUD.basic;return{x:b.x,y:b.y+b.h+8,w:b.w,h:34}}
 function show(c){
   if(current().dive&&G.t<.64){
     c.save();const r=G.t/.64;c.globalAlpha=(1-r)*.82;c.fillStyle='#064251';c.fillRect(0,0,LW,LH);c.lineWidth=1.5;c.strokeStyle='#89d9d8';
     for(let i=1;i<38;i++){c.beginPath();c.arc((i*179)%LW,(i*121)%LH-r*112,2+i%6,0,2*Math.PI);c.stroke()}c.restore()
   }
   QWild.show(c,G);QStory.show(c,G);if(sub())QTide.show(c,G);
   const b=waterbtn();c.save();
   if(!state.main&&!state.part&&current().id==='bridge'&&!current().road&&G.t<12&&!HUD.ctxOn){
    const x=LW-SAFE.r-8;
    txt(c,'点任务可自动寻路',x,HUD.map.y+HUD.map.h+48,'600 11px '+FONT,'#9ff6e4','right',3)
   }rr(c,b.x,b.y,b.w,b.h,5);c.fillStyle='#092527dc';c.fill();c.strokeStyle='#bcab7b';c.lineWidth=1;c.stroke();txt(c,'青岚行记',b.x+b.w/2,b.y+14.5,'600 13px '+FONTS,'#9fe9da','center',2);c.restore()
 }
 function tap(e){
   if(busy)return true;
   const p=toLog(e),m=HUD.map,inside=(b,r=0)=>p.x>=b.x-r&&p.x<=b.x+b.w+r&&p.y>=b.y-r&&p.y<=b.y+b.h+r;
   let act=null;
   // 右上角菜单交给原版 onDown 处理，沿用装备、背包和天赋提醒。
   if(inside(m,6))return false;
   if(inside(waterbtn(),2))act='journal';
   else if(inside({x:LW-SAFE.r-167,y:m.y+m.h+5,w:166,h:(current().id==='bridge'?54:38)}))act='nav';
   if(!act)return false;
   e.preventDefault();if(act==='nav')guide();else panel(act);return true
 }
 function release(){}
 function close(){if(SCREEN==='region')return RegionAtlas.close();PAUSED=false;uiShow('');LAST=performance.now();ACC=0;status()}
 // 复用角色面板任务页的卷轴、卡片与追踪按钮。只显示本角色本章的可玩目标。
 function questList(){
   const now=QStory.current(),stage=Math.min(4,Math.floor(state.main/4));
   const more=QStory.more().filter(q=>!q.done).sort((a,b)=>
     Number(b.key===state.track)-Number(a.key===state.track)||Math.abs(a.chapter-stage)-Math.abs(b.chapter-stage));
   const prompt=!state.track&&QStory.target();
   const main=now?{...now,key:'',kind:'主线',n:QStory.names[state.main],desc:prompt?.level?prompt.label:now.label}:null;
   if(main)more.splice(state.track&&more[0]?.key===state.track?1:0,0,main);
   return more
 }
 function questHTML(){
   const cards=questList().map((q,i)=>{
     const deep=q.area==='sub',where=deep?QDeep.names[q.room]:QPts[q.area].n;
     const file=deep&&q.room!==2?'deep/'+q.room:q.area;
     const label=q.key===state.track?'追踪中':q.key?(10+2*q.chapter)+' 级':(state.main+1)+' / 20';
     return '<button class="qc'+(i===0?' on':'')+'" data-qing-key="'+esc(q.key)+'">'+
       '<img class="pinePlace" loading="lazy" alt="" src="'+ChapterArt.url('art/'+file+'.webp')+'"><b>'+esc(q.n)+'</b>'+
       '<span class="ktWhere">'+esc(where)+'</span><span class="ktWhat">'+esc(q.desc)+'</span><div class="pb"><u>'+q.kind+' · '+label+'</u></div></button>'
   }).join('');
   const links=[['journal','行记'],['tasks','支线'],['mates','同伴'],['water','潜水'],['map',sub()?'水下地图':'区域地图'],['world','世界地图']];
   return '<div class="qcs scroll pineQuests">'+(cards||'<p class="gold">第十三盏灯 · 青岚泽的故事已全部完成</p>')+'</div>'+
     '<div id="idet" class="pinePlan"><div class="tx"></div><button id="qingFollow" class="btn" '+(!cards||QTide.active(G)?'disabled':'')+'>追踪前往</button></div>'+
     '<div class="pineLinks">'+links.map(([id,n])=>'<button class="btn" data-qing-tab="'+id+'">'+n+'</button>').join('')+'</div>'
 }
 function bindQuest(B){
   const rows=questList(),cards=[...B.querySelectorAll('[data-qing-key]')];
   const go=B.querySelector('#qingFollow'),detail=B.querySelector('.pinePlan .tx');
   let selected;
   function select(b){
     selected=rows.find(q=>q.key===b.dataset.qingKey);
     if(!selected)return;
     for(const item of cards)item.classList.toggle('on',item===b);
     detail.textContent=selected.n+'　·　'+selected.desc
   }
   for(const b of cards)b.onclick=()=>{sfx('click');select(b)};
   if(cards.length)select(cards[0]);
   if(go)go.onclick=()=>{if(!selected||!current()||QTide.active(G))return;closeMenu();QStory.track(selected.key)};
   for(const b of B.querySelectorAll('[data-qing-tab]'))b.onclick=()=>{
     if(!current())return;
     const tab=b.dataset.qingTab;
     closeMenu();
     if(tab==='world')WorldAtlas.open();else panel(tab)
   }
 }
 function panel(tab,id=current().id){
   if(busy)return;
   if(tab==='map')return Journey.localMap();
   PAUSED=true;uiShow('ql');khKeepRolling(close);QPanel(tab,id,state,(action,v)=>{
     if(busy)return;
     if(action==='tab'){panel(v);return}
     if(action==='filter'){panel('tasks',v);return}
     if(action==='log'){panel('journal',v);return}
     if(action==='close'){close();return}
     if(action==='world'){close();WorldAtlas.open();return}
     if(action==='track'){close();QStory.track(v);return}
     if(action==='retreat'){close();QStory.withdraw();return}
     if(locked()){toast('战斗结束后可用');return}
     if(action==='mate'){
       if(v&&!['warrior','priest','hunter'].includes(v))return;
       state.mates=!!v;state.mateClass=v;
       setup(current().id,{x:G.player.x,y:G.player.y});panel('mates');return
     }
     close();
     if(action==='xiong'){QStory.dungeon();return}
     if(action==='well'){QStory.well(Number(v));return}
     if(action==='rise'){QStory.rise();return}
   })
 }
 return {save,sync,setup,jump,enter,clip,idle,follow,down,begin,walk,cancel,nav,tick,events,hud,status,show,tap,release,mini,panel,floor,get state(){return state},guide,close,locked,spawn,smooth,promote,questHTML,bindQuest,mateName:k=>heroNames[k]}
})();
