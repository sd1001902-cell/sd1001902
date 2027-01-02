const QL=(()=>{
 const heroNames={hunter:'青禾',warrior:'岩松',priest:'琉璃',rogue:'川影',paladin:'昭宁',mage:'流萤',warlock:'晚烛'};
 const near=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const fresh=(fac='seal',cls='hunter')=>({fac,cls,id:'bridge',done:{},visits:{},mates:false,mode:1,main:0,extras:{},depths:{},xpSlots:[],clock:0,kp:1});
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
   for(const key of ['done','visits','extras','depths','eliteNext']){
     const v=source[key];
     if(v&&typeof v==='object'&&!Array.isArray(v))clean[key]=v
   }
   for(const key of ['x','y','ferryTime','clock']){
     if(Number.isFinite(source[key]))clean[key]=source[key]
   }
   if(Number.isInteger(source.main))clean.main=clamp(source.main,0,20);
   if(Number.isInteger(source.ferry)&&source.ferry>0&&source.ferry<DUNGEON.xiong.stages.length)clean.ferry=source.ferry;
   if(source.ferryAt===12)clean.ferryAt=12;
   if(Array.isArray(source.xpSlots))clean.xpSlots=source.xpSlots.slice(0,10);
   if(Object.hasOwn(QPts,source.id))clean.id=source.id;
   if([0,1,2].includes(source.mode))clean.mode=source.mode;
   clean.mates=!!source.mates;
   // 没更新的旧页面会洗掉 kp。补没补过以据点进度里的 v 为准，那里旧页面不动。
   if(!source.kp&&!(ch.posts?.v>1))clean.due=unpaid(source);
   if(Object.hasOwn(QClasses,source.mateClass))clean.mateClass=source.mateClass;
   return clean
 }
 // 旧剧情任务已经拿掉。做到一半、奖励还没到手的几项各补一份，进图时发一次。
 function unpaid(old){
   const own=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},done=own(old.extras);
   return (old.part>0?1:0)+Object.entries(own(old.flags)).filter(([k,n])=>/^huntB?\d$/.test(k)&&n>0&&!done[k]).length+
     Object.entries(own(old.wild)).filter(([k,w])=>w?.i>0&&!done[k]).length
 }
 function settle(){
   const n=state.due;delete state.due;(CH.posts||(CH.posts={})).v=2;
   if(!n)return;
   const a=gainXp(CH,mobXp(CH.lv,CH.lv)*5*n);
   CH.gold+=40*n;CH.pot=Math.min(POT_MAX,CH.pot+n);G.player.pot=CH.pot;
   if(a.up)onLevelUp();
   toast('旧任务补发 '+n+' 份奖励');feed('旧任务补给'+(a.v?'　经验 +'+num(a.v):'')+'　金币 +'+40*n,'#ffd766');save()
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
 // 竹林往北和黑水关一带的怪下手轻一点：远程职业一个人全自动也打得下来。按地点算，任务怪、路边怪、补出来的都一样，只动攻击，不动血量。精英照旧。
 const EASE={bamboo:.7,snake:.7,east:.7,pass:.65,bay:.65,pool:.65,altar:.65,fog:.65};
 function ease(e){const k=EASE[QNear(e.hx,e.hy).id];if(k&&!e.elite)e.pow*=k}
 function spawnField(g){
   g.spawns=[];g.npcs=[];if(g.ql.sub){QTide.spawn(g);return}
   function put(mob,lv,pt,id,camp){
     const si=g.spawns.length,pack=si+1;
     g.spawns.push({mob,lv,x:pt.x,y:pt.y,pack,id,camp});
     const left=Math.min(240,((state.eliteNext?.[mob]||0)-Date.now())/1000);
     if(left>0&&MOB[mob].elite){g.respawn.push({i:si,t:left});return}
     const m=mkMob(g,mob,lv,pt.x,pt.y,{spawnI:si,pack,dmgK:FIELD_DMG});m.face=pt.x>QPts[id].x?PI:0;
     m.aggro=Math.min(m.aggro,m.elite?123:100);
   }
   QPosts.camps(put);
   const rand=mkRng(62118);
   for(const [id,folk]of Object.entries(QFolk)){
     for(let j=0;j<folk.length;j++){
       let [x,y,n,cl,r]=folk[j],p=smooth(id,x,y);
       g.npcs.push({...p,id:id+'_'+j,home:id,n,face:x<430?0:PI,ph:rand()*6,
         L:mkLook(cl,r,FAC.star.races.includes(r)?'star':'seal',0),mark:''})
     }
   }
   QPosts.people(g);
   // 走廊只设稀疏的小群，避开村庄、怪窝和发任务的人。
   for(let j=0;j<45;j++){
     const x=(rand()-.5)*(QW-770),y=(rand()-.5)*(QH-820);
     const p=QNear(x,y); if(near({x,y},p)<678||!QGeo.free(x,y)||['bridge','seal','star','village'].includes(p.id))continue;
     if(QPosts.crowded(x,y)||g.spawns.some(a=>near(a,{x,y})<340))continue;
     const k=QGeo.water(x,y),ls=k?['ranyi','luoyu','heluo','lingyu']:y< -1400?['changshe','xuanshe','lei']:['guanguan','xianyang','lushu'];
     put(ls[Math.floor(rand()*ls.length)],p.lv,{x,y},p.id)
   }
 }
 function setup(id,at){
   if(!CH||CH!==owner)return;
   if(!Object.hasOwn(QPts,id))id='bridge';
   if(G?.ql&&!G.ridge)state.mode=khMode(G);      // 刚切过的战斗模式，换地方以后照旧
   const depth=id==='sub';const p=at&&QGeo.free(at.x,at.y,depth)?at:spawn(id);
   if(G?.pine)South.leave();
   resetPlay();CH.zone='marsh';
   setZone('marsh');const g=G=baseG('field',Date.now()&0xfffffff,{zone:'marsh'});
   g.zone=ZONE;g.bounds={t:'r',w:QW,h:QH};g.fac=CH.fac;
   g.ql={id,sub:depth,road:null,safe:spawn(id),arrival:0,lastCheck:0,seen:0};
   g.pull=true;g.bar=CH.bar;
   g.camp=[g.ql.safe.x,g.ql.safe.y-70];
   mkHero(g,charStats(CH),p.x,p.y,true);g.player.face=0;
   party(g);for(const u of g.party)soak(g,u);
   spawnField(g);if(!depth)QMates.spawn(g);khMountSync(g,CH);g.ev.length=0;
   SCENE.kind='room';SCENE.key='qinglan';SCENE.props=[];SCENE.g={};SCENE.tint=null;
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
     }
     setup(id,at);
     if(opening)settle();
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
 // 深水和水下骑不了。入水、上岸各留一点缓冲，沿着岸边走不会一闪一闪。
 function soak(g,u){
   const deep=g.ql.sub||QGeo.water(u.x,u.y)===2;
   if(u.qfloat===undefined||g.ql.sub){u.qfloat=deep;u.qsoak=0;return}
   if(deep===u.qfloat){u.qsoak=0;return}
   u.qsoak=(u.qsoak||0)+TICK;
   if(u.qsoak>=(deep?.12:.4)){u.qfloat=deep;u.qsoak=0}
 }
 // 同伴跟着主角上马、一样快，这样跟得上。
 const mateRide=(g,u)=>!!g.khRide&&!u.qfloat&&!g.player.qfloat;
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
 // 倒下后回到当前据点的人身边，那一圈没有怪。水下还是回本区的灯井。全自动回来以后自己接着做任务。
 function down(g){
   const q=g.ql;
   cancel();q.pick=null;
   if(!q.sub)q.safe=QPosts.refuge();
   if(g.auto&&q.view?.phase==='work')q.chase=q.next=true;
   g.camp=[q.safe.x,q.safe.y-70]
 }
 function begin(g){
  const stick=Math.hypot(g.input.mx,g.input.my)>.05;
  // 全自动推摇杆是暂时接手，松开还接着带路。另外两档就是自己走了。
  if(stick){if(g.auto)autoAnchor();else g.ql.chase=g.ql.next=false}
  if(g.ql.road&&(stick||g.input.press.length||g.input.target||g.input.cycle))cancel()
 }
 function walk(g){
   const p=g.player,q=g.ql,r=q.road;
   if(!r||!p.alive||p.dash||p.stun>0)return;
   if(g.units.some(e=>e.team===1&&e.combat&&e.alive&&!e.reset)){q.lastCheck=g.t;return}
   while(r.length&&near(p,r[0])<6)r.shift();
   if(!r.length)return arrive();
   if(g.t-q.lastCheck>.52){
    if(q.old&&near(p,q.old)<5){
     if(++q.stuck>3){const led=q.led;cancel();if(led)QPosts.shake();else toast('此处受阻，可改用摇杆');return}
     const end=r[r.length-1],np=QGeo.path(p.x,p.y,end.x,end.y,q.sub);if(np?.length)q.road=np
    }else q.stuck=0;
    q.old={x:p.x,y:p.y};q.lastCheck=g.t
   }
   if(!q.road?.length){cancel();return}
   // 骑着一步能迈八九个单位，快到时收一收步子，不会越过拐点来回找
   const aim=q.road[0],dd=near(p,aim),pace=Math.min(1,dd/Math.max(1,p.spd*khRideSpeed(g,p)*TICK));
   if(!dd){q.road.shift();return}
   if(q.road.length===1&&q.stepOff&&dd<q.stepOff&&QGeo.clear(p.x,p.y,aim.x,aim.y,q.sub)){p.mx=p.my=0;return arrive()}
   p.mx=(aim.x-p.x)/dd*pace;p.my=(aim.y-p.y)/dd*pace;p.chase=null
 }
 // 走到了。带着后话的接着做，自己点的地方报一声。
 function arrive(){
   const q=G.ql,then=q.then,own=then===undefined;
   cancel();status();
   if(own)toast('已到达');else then?.()
 }
 function cancel(){if(G?.ql){if(G.auto&&G.ql.road)autoAnchor();G.ql.road=null;G.ql.then=undefined;G.ql.led=false;G.ql.old=null;G.ql.stuck=0;G.ql.dest=null;G.ql.routeLabel=null}}
 // then 不写就是玩家自己点的地方。任务带路时传到了以后要做的事，没有就传 null。
 function nav(to,label,stop=34,then){
   if(!G.player.alive)return false;
   const p=G.player,q=current(),dest=QGeo.snap(to.x,to.y,q.sub);
   cancel();if(near(p,dest)<(then===undefined?20:5)){if(then===undefined)toast('已在附近');else then?.();return true}
   const r=QGeo.path(p.x,p.y,dest.x,dest.y,q.sub);
   if(!r?.length){if(then===undefined)toast('前方受阻，请换个落点');return false}
   q.road=r;q.dest=dest;
   q.stepOff=stop;q.routeLabel=label||'标记点';q.lastCheck=G.t;q.then=then;q.led=then!==undefined;hud();
   if(!q.led)toast('前往'+q.routeLabel+' · 推摇杆取消');
   return true
 }
 function tick(g){
   state.clock+=TICK;
   for(const u of g.party)soak(g,u);
   if(g.ql.sub)QTide.tick(g);
   QPosts.tick(g);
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
   QPosts.events(g);
   if(g.ql.ally&&g.ev.some(e=>e.k==='respawn')){
     const u=g.ql.ally;u.x=u.px=g.player.x;u.y=u.py=g.player.y
   }
 }
 function hud(){if(current())QPosts.hud()}
 function status(){if(current())QPosts.status()}
 function guide(){if(current())(KhPosts.here()||QPosts).go()}
 function floor(c){
   if(sub())QTide.floor(c,G);
   QDive.floor(c,G);QPosts.floor(c,G)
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
   if(khMiniOn('foe'))KhElites.mini(c,G,a=>{const dx=(a.x-p.x)*kx,dy=(a.y-p.y)*ky;return Math.abs(dx)<w/2-4&&Math.abs(dy)<h*.38&&[cx+dx,cy+dy]});
   c.fillStyle='#071e20e8';c.fillRect(x,y+h-17,w,18);
   const tag=HUD.mark&&khMiniOn('quest')?KhPosts.badge():'';
   if(tag)KhPosts.pin(c,cx+(HUD.mark[0]-p.x)*kx,cy+(HUD.mark[1]-p.y)*ky-3,tag,16);
   else if(HUD.mark&&khMiniOn('quest')){c.beginPath();c.arc(cx+(HUD.mark[0]-p.x)*kx,cy+(HUD.mark[1]-p.y)*ky,3.2,0,PI*2);c.fillStyle='#ffe278';c.fill();c.strokeStyle='#3d2e1e';c.stroke()}
   if(khMiniOn('me')){c.beginPath();c.arc(cx,cy,4,0,PI*2);c.fillStyle='#29fbea';c.fill();c.strokeStyle='#102324';c.stroke()}
   txt(c,sub()?QDeep.names[QDeep.at(p.x,p.y)]:QPts[current().id].n,cx,y+h-8,'600 12px '+FONT,'#fff0cd','center',1.5);c.restore()
 }
 function show(c){
   if(current().dive&&G.t<.64){
     c.save();const r=G.t/.64;c.globalAlpha=(1-r)*.82;c.fillStyle='#064251';c.fillRect(0,0,LW,LH);c.lineWidth=1.5;c.strokeStyle='#89d9d8';
     for(let i=1;i<38;i++){c.beginPath();c.arc((i*179)%LW,(i*121)%LH-r*112,2+i%6,0,2*Math.PI);c.stroke()}c.restore()
   }
   QDive.show(c,G);QPosts.show(c,G);if(sub())QTide.show(c,G);
   // 头一回来：告诉他任务可以点。
   if(CH.lv<11&&!KhPosts.state('qing',CH).i&&current().id==='bridge'&&!current().road&&G.t<12&&!HUD.ctxOn&&HUD.trackBox?.length)
    txt(c,'点任务，自动走过去',LW-SAFE.r-8,HUD.trackBox.at(-1).y1+14,'600 11px '+FONT,'#9ff6e4','right',3)
 }
 function tap(e){
   if(busy)return true;
   const p=toLog(e),m=HUD.map;
   // 小地图和右上角菜单交给原版 onDown 处理，沿用装备、背包和天赋提醒。
   if(p.x>=m.x-6&&p.x<=m.x+m.w+6&&p.y>=m.y-6&&p.y<=m.y+m.h+6)return false;
   if(!QPosts.tap(p))return false;
   e.preventDefault();return true
 }
 function release(){}
 function close(){if(SCREEN==='region')return RegionAtlas.close();PAUSED=false;uiShow('');LAST=performance.now();ACC=0;status()}
 // 任务页：据点进度，底下一排是可去可不去的。
 function questHTML(){
   const links=[['water','潜水'],['mates','同伴'],['map',sub()?'水下地图':'区域地图'],['world','世界地图']];
   if(CH.lv>=18&&!sub())links.unshift(['xiong','凶水泽']);
   return KhPosts.pageHTML('qing',CH)+'<div class="pineLinks">'+links.map(([id,n])=>'<button class="btn" data-qing-tab="'+id+'">'+n+'</button>').join('')+'</div>'
 }
 function bindQuest(B){
   KhPosts.bindPage(B,QPosts.host,closeMenu);
   for(const b of B.querySelectorAll('[data-qing-tab]'))b.onclick=()=>{
     if(!current())return;
     const tab=b.dataset.qingTab;
     closeMenu();
     if(tab==='world')WorldAtlas.open();else if(tab==='xiong')QPosts.door();else panel(tab)
   }
 }
 function panel(tab,id=current().id){
   if(busy)return;
   if(tab==='map')return Journey.localMap();
   PAUSED=true;uiShow('ql');khKeepRolling(close);QPanel(tab,id,state,(action,v)=>{
     if(busy)return;
     if(action==='tab'){panel(v);return}
     if(action==='close'){close();return}
     if(action==='world'){close();WorldAtlas.open();return}
     if(action==='retreat'){close();QDive.withdraw();return}
     if(locked()){toast('战斗结束后可用');return}
     if(action==='mate'){
       if(v&&!['warrior','priest','hunter'].includes(v))return;
       state.mates=!!v;state.mateClass=v;
       setup(current().id,{x:G.player.x,y:G.player.y});panel('mates');return
     }
     close();
     if(action==='well'){QDive.well(Number(v));return}
     if(action==='rise'){QDive.rise();return}
   })
 }
 // 岸上有名的精英：据点做过去以后留在老地方，倒下四分钟再来
 const elites=()=>sub()?[]:G.spawns.flatMap((s,i)=>{
   if(!MOB[s.mob].elite)return [];
   const u=G.units.find(e=>e.spawnI===i&&e.alive),left=u?0:Math.max(0,G.respawn.find(r=>r.i===i)?.t||0);
   return [{mob:s.mob,lv:s.lv,x:u?.x??s.x,y:u?.y??s.y,left,u}]
 });
 return {save,sync,setup,jump,enter,clip,idle,follow,down,begin,walk,cancel,nav,tick,events,hud,status,show,tap,release,mini,panel,floor,get state(){return state},guide,close,locked,spawn,smooth,promote,questHTML,bindQuest,ease,elites,mateRide,mateName:k=>heroNames[k]}
})();
