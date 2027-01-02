// 幽都山、涿鹿之野的进出、移动和界面。据点任务在 posts.js，角色和装备始终由原版存档管理。
const QFerry=(()=>{
 const gates={s09:'xuangong',g12:'liubo',g16:'tiangui'};
 let door=null;
 function enter(){
   const id=gates[G?.ridge?.id];if(!id||QL.locked())return;
   const reason=dgWhy(id,false);if(reason)return toast(reason);
   if(!QL.save())return;
   door={ch:CH,zone:G.zone.id};
   QL.leave();enterDungeon(id,false);door=null
 }
 // 从门口进的，打完、撤退、放弃都回门口，「再打一趟」也算。从主城集合石进的没有这个记号，仍回主城。
 const from=id=>Object.values(gates).includes(id)?door?.ch===CH?door.zone:G?.dgId===id&&G.ridgeGate||'':'';
 const home=zone=>async()=>{
   if(!CH||G)return;
   if(!await QL.enter(zone,true)&&!G)uiShow('city')
 };
 return {gates,enter,from,home,name:zone=>zone==='youshan'?'幽都山':'涿鹿'}
})();
const QL=(()=>{
 const heroNames={hunter:'青禾',warrior:'岩松',priest:'琉璃',rogue:'川影',paladin:'昭宁',mage:'流萤',warlock:'晚烛'};
 const near=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const current=()=>G?.ridge,zone=()=>current()?.id[0],active=()=>Posts.aim();
 const locked=()=>!!current()&&(!G.player.alive||Flight.active||G.units.some(e=>e.team===1&&e.alive&&e.combat&&!e.reset));
 let state={},owner=null,busy=false,shapePress=null,shapeTimer=0;
 const chapter=k=>k==='s'?'youshan':'zhuolu',titleMap=id=>id[0]==='s'?'幽都山':'涿鹿之野';
 function sync(){
   if(!CH||owner!==CH||!current())return;
   const q=current(),p=G.player;
   if(!Flight.active){
     const spot=p.alive?p:q.safe;
     state.last[zone()]={id:q.id,x:spot.x,y:spot.y};
     state.id=q.id;state.mode=khMode(G);
     if(state.cloud&&typeof state.cloud==='object')state.cloud.active=false;
   }
   CH.ridgeV1=state;
 }
 function save(){if(!current()||CH!==owner)return false;sync();return saveGame()}
 function resources(k){
   // 草原实景由 Zhuolu 按当前视野预取。
   if(k==='g')return ['surveyG',...Object.keys(FILES).filter(id=>id.startsWith('hero'))];
   return Object.keys(FILES).filter(id=>id==='grove'||id==='surveyS'||/^s[0-9][0-9]$/.test(id)||id==='glider')
 }
 function releaseArt(k){
   if(k!=='g')Zhuolu.release();
   const keep=new Set(k?resources(k):[]);
   for(const id of Object.keys(IMAGES))if(!keep.has(id))delete IMAGES[id];
   QLand.release()
 }
 function leave(keep){
   if(!current())return;
   if(keep!==zone())releaseArt(keep);
   sync();Flight.cancel();Beast.leave();Posts.leave();shapePress=null;clearTimeout(shapeTimer);
   $('#s-ql').classList.remove('ridgeUI');
 }
 // 旧任务的步骤和记录原样留在档里，新任务不看它们。
 function restore(ch){
   const data=ch.ridgeV1;
   const s=data&&typeof data==='object'&&!Array.isArray(data)?data:{};
   for(const k of ['last','visits','sides','flags','done','boss','rewards','eliteNext','hunts']){
     if(!s[k]||typeof s[k]!=='object'||Array.isArray(s[k]))s[k]={};
   }
   s.fac=ch.fac;s.cls=ch.cls;s.main=clamp(s.main|0,0,40);
   if(![0,1,2].includes(s.mode))s.mode=SAVE.set.khBasic===0?0:1;
   if(!Number.isFinite(s.clock))s.clock=0;
   if(typeof s.track!=='string')s.track='';
   if(!Object.hasOwn(QClasses,s.mateClass))s.mates=false;
   return s
 }
 // 旧任务做完了却没领到的那几份，进图时补一次。经验和金币按原来的发，记进同一本账，不会发第二回。
 function makeGood(ch){
   // 旧版一进涿鹿就把 main 写成 20，不等于雪山做完了。两章各自做到哪在 journey.maps 里。
   const maps=state.journey?.maps,on=state.journey?.map,count=k=>(maps?.[k]?on===k?state.main:maps[k].main:k==='g'||state.main<20||state.visits.s18?state.main:0)|0;
   const span=(a,b)=>Array.from({length:Math.max(0,b-a)},(_,i)=>a+i);
   const keys=[...span(0,Math.min(20,count('s'))),...span(20,Math.min(40,count('g')))].map(i=>'m'+String(i).padStart(2,'0'))
     .concat(Object.keys(state.sides).filter(k=>/^[sg]0[0-9]$/.test(k)&&state.sides[k])).filter(k=>!state.rewards[k]);
   if(!keys.length)return;
   let xp=0,gold=0,items=0;
   for(const k of keys){
     const n=Number(k.slice(1)),side=k[0]!=='m';
     state.rewards[k]=1;gold+=side?24:52;
     xp+=Math.round(xpNeed(side?(k[0]==='s'?20:30)+n:20+(n>>1))*.20);
     if(side||n%4!==3)continue;
     const slot=['weapon','chest','legs','head','hands'][n%20>>2],id=greenFor(ch.cls,slot,tierOf(Math.min(40,21+(n>>1))));
     if(ITEM[id]&&mayEquip(ch,ITEM[id])){khQuestStore(ch,id,'旧任务补给');items++}
   }
   ch.gold+=gold;const got=gainXp(ch,xp);if(got.up)onLevelUp();
   toast('补发旧任务 '+keys.length+' 项　金币 +'+gold+(got.v?'　经验 +'+got.v:'')+(items?'　装备 '+items+' 件':''))
 }
 async function load(k,op){
   const list=resources(k);
   let complete=0;
   const n=list.length;
   async function worker(){
     while(list.length&&!op.closed){
       const id=list.shift();
       if(!IMAGES[id])IMAGES[id]=await new Promise((ok,no)=>{
         const im=new Image();ChapterArt.request(im,FILES[id],op,valid=>valid?ok(im):no(Error('缺少地图 '+id)))
       });
       op.say('正前往'+titleMap(k)+'　'+Math.round(++complete/n*100)+'%')
     }
   }
   await Promise.all(Array.from({length:5},worker));
 }
 async function enter(z,resume=false){
   if(!CH||busy||!['youshan','zhuolu'].includes(z))return false;
   const k=z==='youshan'?'s':'g',level=k==='s'?20:30;
   if(CH.lv<level){toast(titleMap(k)+' '+level+' 级开放');return false}
   if(current()&&locked()){toast('请先降落并脱离战斗');return false}
   const ch=CH,from=G,paused=PAUSED;
   if(G&&!saveGame())return false;
   busy=true;khReleaseControls();PAUSED=true;const op=ChapterArt.begin('正前往'+titleMap(k));
   try{
     // 头一回来，直接落在当前据点。
     const first=KhPosts.view(z,ch).post?.npc.at[0]||k+'01',last=ch.ridgeV1?.last?.[k],entry=last?.id?.[0]===k&&QPts[last.id]||QPts[first];
     const pos=resume&&Number.isFinite(last?.x)&&Number.isFinite(last?.y)?last:entry;
     const jobs=[load(k,op)];
     if(k==='g')jobs.push(Zhuolu.load(pos,op));
     await Promise.race([Promise.all(jobs),op.cancelled]);
     if(ch!==CH||G!==from)return false;
     World.leave(k);owner=ch;state=restore(ch);
     const p=state.last[k],id=p&&Object.hasOwn(QPts,p.id)&&p.id[0]===k?p.id:first;
     state.id=id;
     setup(id,resume?p:null);makeGood(ch);save();return true
   }catch(e){
     if(!op.aborted)console.error(e);
     if(G===from&&ch===CH){PAUSED=paused;toast(op.aborted?'已返回原地':titleMap(k)+'未载入，请重试')}
     else throw e;
     return false
   }finally{busy=false;op.close();LAST=performance.now();ACC=0}
 }
 function promote(){
  const ally=G?.ridge?.ally;
  if(ally)khApplyHeroStats(G,ally,charStats(person(ally.cls,CH.fac,CH.lv)))
 }
 function person(cls,fac,level){
   const ch=newChar(fac,fac==='seal'?'human':'zhong',cls,heroNames[cls]);
   ch.lv=level;ch.zone='marsh';ch.gold=360;ch.pot=24;
   for(const s of SLOTS){
    const id=greenFor(cls,s,tierOf(ch.lv));if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[s]=id;
   }
   eachSkillBar(ch,lvLearn);return ch
 }
 function smooth(id,x,y){const p=QXY(id,x,y);return QGeo.snap(p.x,p.y)}
 function spawn(id){return smooth(id,432,208)}
 function party(g){
   const t=g.player;
   if(state.mates){
     const c=state.mateClass||(CH.cls==='warrior'||CH.cls==='paladin'?'hunter':'warrior');
     const other=person(c,CH.fac,CH.lv),p=QGeo.snap(t.x-88,t.y+40,g.ridge.sub);
     const m=mkHero(g,charStats(other),p.x,p.y,false);m.ai.slot=1;m.face=0;
     g.tank=c==='warrior'?m:t;g.ridge.ally=m;
   }
 }

 // post：{lv 等级, boss 精英任务, hurt、hp 名册里给这一窝的出手轻重和血的厚薄，1 是原样}。普通怪当精英用时，血厚三倍、手重两成。
 function enemy(id,mtype,pt,post={}){
   if(!MOB[mtype]){console.warn('No wild entry',mtype);mtype='wolf'}
   const j=post.boss,up=j&&!MOB[mtype].elite;
   // 任务里的怪按名册。沿途的按地点等级，最多比玩家高一级，不低于本章起始等级。
   const lv=post.lv||Math.max(id[0]==='s'?20:30,Math.min(QPts[id].lv,CH.lv+1));
   // 野外独立刷新。死亡清理会改变单位数，按长度分组会误拉其他据点的精英。
   const e=mkMob(G,mtype,lv,pt.x,pt.y,{spawnI:-1,pack:-1,hpK:(up?3:1)*(post.hp||1),dmgK:FIELD_DMG*(up?1.2:1)*(post.hurt||1)});
   e.zoneId=id;e.mtype=mtype;if(j){e.elite=1;e.name=j.name||e.name}
   e.face=pt.x>QPts[id].x?PI:0;e.aggro=Math.min(e.aggro,88);return e
 }
 function npc(id,x,y,n,job,race,post=''){
  const pt=smooth(id,x,y);
  G.npcs.push({...pt,id:id+'_'+G.npcs.length,home:id,n,post,face:x<430?0:PI,ph:(x+y)%5,L:mkLook(job,race,FAC.star.races.includes(race)?'star':'seal',0),mark:''});
 }
 // 游荡的精英，倒下二十五分钟后再来。眼下这一轮要打同名的、或者怪窝就在旁边时先让开，免得打小怪时一起围上来。
 const patrols=[
   ['s04','baishou',599,166],['s07','wulie',584,154],['s12','fengjun',220,180],
   ['g07','huier',624,245],['g11','e_heyu',1458,256],['g17','leisi',587,214]
 ];
 function refreshElites(g){
   const now=Date.now(),p=g.player;
   for(const [id,type,x,y] of patrols){
     if(id[0]!==zone())continue;
     const at=smooth(id,x,y),old=g.units.find(e=>e.mob===type&&e.alive&&!e.postJob),asked=Posts.crowded(type,at);
     if(old){if(!old.combat&&(asked||near(at,p)>2100))QWild.drop(g,old)}
     else if(!asked&&!(state.eliteNext?.[type]>now)&&near(at,p)<1500)enemy(id,type,at)
   }
 }
 // 地图上标的就是它们。任务要打同名的、把它让开的时候不标
 const elites=()=>{
   const now=Date.now();
   return patrols.filter(a=>a[0][0]===zone()).flatMap(([id,mob,x,y])=>{
     const at=smooth(id,x,y),u=G.units.find(e=>e.mob===mob&&e.alive&&!e.postJob);
     if(!u&&Posts.crowded(mob,at))return [];
     return [{mob,lv:u?.lv||Math.max(id[0]==='s'?20:30,Math.min(QPts[id].lv,CH.lv+1)),x:u?.x??at.x,y:u?.y??at.y,left:u?0:Math.max(0,((state.eliteNext?.[mob]||0)-now)/1000),u}]
   })
 };
 // 名册里的人先站好，同名的和挤在一处的旧居民就不摆了。
 function spawnField(g){
  g.spawns=[];g.npcs=[];
  const people=Posts.people();
  for(const p of people)npc(...p.at,p.title+' '+p.name,p.cls,p.race,p.post);
  for(const area of QAll)for(const [x,y,n,cl,race] of area.units){
    if(!cl||people.some(p=>n.includes(p.name)||near(smooth(...p.at),smooth(area.id,x,y))<64))continue;
    npc(area.id,x,y,n,cl,race)
  }
  QWild.spawn(g);refreshElites(g)
 }
 function setup(id,at){
   if(!CH||owner!==CH||!Object.hasOwn(QPts,id))return;
   if(G?.ridge)Beast.leave();
   QLand.select(id[0]);
   const p=Number.isFinite(at?.x)&&Number.isFinite(at?.y)&&QGeo.free(at.x,at.y)?at:spawn(id);
   const z=chapter(id[0]);resetPlay();CH.zone=z;setZone(z);
   const g=G=baseG('field',Date.now()&0xfffffff,{zone:z});
   g.zone=ZONE;g.bounds={t:'r',w:QW,h:QH};g.fac=CH.fac;
   g.ridge={id,sub:false,road:null,safe:spawn(id),arrival:0,lastCheck:0,seen:0};
   g.pull=true;g.bar=CH.bar;g.camp=[g.ridge.safe.x,g.ridge.safe.y-70];
   mkHero(g,charStats(CH),p.x,p.y,true);g.player.face=0;
   party(g);spawnField(g);khMountSync(g,CH);g.ev.length=0;
   SCENE.kind='room';SCENE.key='ridge-'+id[0];SCENE.props=[];SCENE.g={};SCENE.tint=null;
   SCENE.lim={x0:-QW/2,x1:QW/2,y0:-QH/2,y1:QH/2};
   CAM.x=p.x;CAM.y=p.y-16;VIEW.z=.85;HUD.joyTip=0;HUD.mapBig=false;
   khBeginControls();hudLayout();uiShow('');g.khBasic=state.mode!==0;
   if(state.mode===2)setAuto(true);
   state.visits[id]=true;state.id=id;
   status();save();LAST=performance.now();return g
 }
 function travel(id,at){if(!QPts[id]||zone()!==id[0]||locked())return;cancel();return setup(id,at)}
 function clip(g,u){
   if(!Number.isFinite(u.px)||!Number.isFinite(u.py))return;
   if(!Number.isFinite(u.x)||!Number.isFinite(u.y)){u.x=u.px;u.y=u.py;return}
   let x=u.px,y=u.py,dx=u.x-x,dy=u.y-y;
   if(!dx&&!dy)return;
   // 瞬移可以就近落脚。涿鹿全图的冲撞必须走完整段，即便终点仅进入障碍一两单位。
   const sweep=u.dash&&Zhuolu.zones.has(g.ridge.id);
   if(!sweep&&Math.abs(dx)+Math.abs(dy)>600){
     if(!QGeo.free(u.x,u.y,g.ridge.sub))Object.assign(u,QGeo.snap(u.x,u.y,g.ridge.sub));
     u.px=u.x;u.py=u.y;return
   }
   const p=QGeo.move(x,y,dx,dy,g.ridge.sub);
   if(u.dash&&(Math.hypot(u.x-p.x,u.y-p.y)>3||sweep&&!QGeo.clear(x,y,u.x,u.y)))u.dash=null;
   u.x=p.x;u.y=p.y
 }
 function idle(g,e){if(Beast.mind(g,e)||QWild.idle(g,e))return true;
   
   const d=near(e,g.player);
   if(!e.combat&&!e.reset){
     if(e.mob==='zhenyuan'){e.mx=e.my=0;return true}
     // 和沿途的怪一个规矩：正在自动赶路的人从旁边过，游荡的精英不拦。
     if(g.ridge.road){e.mx=e.my=0;return true}
     if(!e.qready){e.aggro=Math.min(e.aggro,e.elite?123:100);e.qready=1}
     if(d>850){e.mx=e.my=0;return true}
     if(d<e.aggro&&!QGeo.clear(e.x,e.y,g.player.x,g.player.y,g.ridge.sub)){e.mx=e.my=0;return true}
   }
   if(e.reset){
    if(e.wildPoint){
      if(!e.homeProgress||near(e,e.homeProgress)>9){
        e.homeProgress={x:e.x,y:e.y};e.qreturn=g.t
      }
    }
    if(g.t-(e.qreturn??=g.t)>3){e.x=e.px=e.hx;e.y=e.py=e.hy;e.reset=false;e.hp=e.hpMax;e.qreturn=e.homeProgress=e.detour=null;e.mx=e.my=0;return true}
   }else e.qreturn=e.homeProgress=null;
   return false
 }
 function follow(g,u){
   const p=g.player,d=near(p,u);
   if(g.units.some(v=>v.team===1&&v.combat&&v.alive))return false;
   u.mx=u.my=0;u.target=0;
   if(d>98){
     if(d>395){let a=QGeo.snap(p.x-88,p.y+40,g.ridge.sub);u.x=u.px=a.x;u.y=u.py=a.y}
     else if(!QGeo.clear(u.x,u.y,p.x,p.y,g.ridge.sub)){
       if(!u.qway||g.t>=u.qretry){u.qway=QGeo.path(u.x,u.y,p.x,p.y,g.ridge.sub);u.qretry=g.t+.42}
       while(u.qway?.length&&near(u,u.qway[0])<22)u.qway.shift();
       if(u.qway?.length)moveTo(u,u.qway[0].x,u.qway[0].y,6)
     }else moveTo(u,p.x,p.y,87)
   }
   return true
 }
 function down(g){cancel();Posts.down();const o=Posts.haven();g.camp=[o.x,o.y-70]}
 function begin(g){QWild.begin(g);
  if(g.ridge.road&&(Math.hypot(g.input.mx,g.input.my)>.05||g.input.press.length||g.input.target||g.input.cycle))cancel();
  if(g.auto&&Beast.form&&(g.input.target||g.input.cycle))inputPick(g,g.player,g.input,true);
 }
 function walk(g){
   const p=g.player,q=g.ridge,r=q.road;
   if(Beast.form&&g.auto&&Beast.drive(g))return;
   if(!r||!p.alive||p.dash||p.stun>0)return;
   if(g.units.some(e=>e.team===1&&e.combat&&e.alive&&!e.reset)){q.lastCheck=g.t;return}
   while(r.length&&near(p,r[0])<6)r.shift();
   if(!r.length)return arrive();
   if(g.t-q.lastCheck>.52){
    if(q.old&&near(p,q.old)<5){
     const end=r[r.length-1];
     if(++q.stuck>6){cancel();toast('此处受阻，可改用摇杆');return}
     // 原地蹭了两秒还没动，挪开一小步再走。
     const np=q.stuck>3?escape(p,end,24):QGeo.path(p.x,p.y,end.x,end.y,q.sub);if(np?.length)q.road=np
    }else q.stuck=0;
    q.old={x:p.x,y:p.y};q.lastCheck=g.t
   }
   if(!q.road?.length){cancel();return}
   const aim=q.road[0],dd=near(p,aim);
   if(!dd){q.road.shift();return}
   if(q.road.length===1&&q.stepOff&&dd<q.stepOff&&QGeo.clear(p.x,p.y,aim.x,aim.y,q.sub)){p.mx=p.my=0;return arrive()}
   p.mx=(aim.x-p.x)/dd;p.my=(aim.y-p.y)/dd;p.chase=null
 }
 function arrive(){
   const then=current().then;
   cancel();if(then)then();else toast('已到达');status()
 }
 function cancel(){if(G?.ridge){if(G.auto&&G.ridge.road)autoAnchor();G.ridge.road=null;G.ridge.old=null;G.ridge.stuck=0;G.ridge.dest=null;G.ridge.routeLabel=null;G.ridge.then=null}}
 // 贴着岩壁的死角脚下接不上路网。从近到远找一处能走到目的地的落脚点，离得都不远（一两个身位）。
 function wayOut(p,dest,from=4){
   for(let r=from;r<170;r+=8)for(let i=0,n=8+(r>>3);i<n;i++){
     const a=i*TAU/n,at={x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r};
     if(!QGeo.landing(at.x,at.y))continue;
     const road=QGeo.path(at.x,at.y,dest.x,dest.y);
     if(road.length)return {at,road}
   }
   return null
 }
 // 走得过去就先走这一小步，隔着石角过不去就直接挪到那边。
 function escape(p,dest,from){
   const out=wayOut(p,dest,from);
   if(!out)return null;
   if(from===undefined&&QGeo.clear(p.x,p.y,out.at.x,out.at.y))return [out.at,...out.road];
   Object.assign(p,out.at,{px:out.at.x,py:out.at.y,mx:0,my:0});
   return out.road
 }
 const way=(p,to)=>{const r=QGeo.path(p.x,p.y,to.x,to.y,current().sub);return r?.length?r:escape(p,to)};
 // then：到了以后做什么。照任务走的都带着它，任务栏据此显示在赶路。
 function nav(to,label,stop=34,then=null){
   if(!G.player.alive)return false;
   const p=G.player,q=current(),dest=QGeo.snap(to.x,to.y,q.sub);
   cancel();if(near(p,dest)<20){if(then)then();else toast('已在附近');return true}
   let r=QGeo.path(p.x,p.y,dest.x,dest.y,q.sub);
   if(!r?.length)r=escape(p,dest);
   if(!r?.length){toast('前方受阻，请换个落点');return false}
   q.road=r;q.dest=dest;q.then=then;
   q.stepOff=stop;q.routeLabel=label||'标记点';q.lastCheck=G.t;hud();
   if(!then)toast('前往'+q.routeLabel+' · 推摇杆取消');
   return true
 }

 // 全自动时被撞进石缝：他够不着怪，怪也够不着他，脱不了战，带路又要等脱战，就一直僵着。僵满五秒挪到旁边接得上路的地方
 let jam=0;
 function unjam(g,dt){
   const p=g.player;
   if(!g.auto||Flight.active||QGeo.landing(p.x,p.y)){jam=0;return}
   const foes=g.units.filter(e=>e.team===1&&e.alive&&e.combat&&!e.reset);
   if(!foes.length||foes.some(e=>QGeo.clear(p.x,p.y,e.x,e.y))){jam=0;return}
   if((jam+=dt)<5)return;
   jam=0;const out=wayOut(p,foes[0]);
   if(out)Object.assign(p,out.at,{px:out.at.x,py:out.at.y,mx:0,my:0})
 }
 function tick(g){
   state.clock+=TICK;const p=g.player,q=g.ridge;
   if(!p.alive)return;
   Beast.tick(g,TICK);
   if(g.tick%90===0)refreshElites(g);
   QWild.tick(g,TICK);Posts.tick(g,TICK);if(g!==G)return;
   if(q.ally&&!q.ally.alive&&g.calm>4){let u=q.ally;u.x=u.px=p.x;u.y=u.py=p.y;u.hp=u.hpMax;u.alive=true;u.buffs=[];u.act=''}
   if(g.tick%5)return;
   unjam(g,5*TICK);
   for(let j=g.units.length-1;j>=0;j--){const u=g.units[j];if(!u.alive&&u.team===1&&u.deadT>8){g.units.splice(j,1);delete g.byId[u.id]}}
   const point=QNear(p.x,p.y);
   if(q.id!==point.id){q.id=point.id;status()}
   if(near(p,point)<445&&q.anchor!==point.id){
     q.anchor=point.id;q.safe=spawn(q.id);discover(q.id);save()
   }
 }
 function discover(id){
   if(state.visits[id])return;
   state.visits[id]=true;
   const p=QPts[id],cap=id[0]==='s'?30:40;
   // 每图五处主要地标共约半级，空中经过不算，降落或步行到访才领奖。
   let reward=0;
   if(['s03','s06','s09','s12','s17','g03','g07','g11','g14','g17'].includes(id)&&CH.lv<cap){
     const got=gainXp(CH,Math.round(xpNeed(p.lv)*.10));
     if(got.up)onLevelUp();
     reward=got.v
   }
   toast('发现 · '+p.n+(reward?'　经验 +'+reward:''))
 }
 function events(g){
  for(const e of g.ev.slice())if(e.k==='kill'&&e.ridgeVictim){
   const u=g.byId[e.ridgeVictim];
   if(u?.elite&&patrols.some(p=>p[1]===u.mob)){
     (state.eliteNext||(state.eliteNext={}))[u.mob]=Date.now()+1500000;
   }
   if(u)Posts.kill(u);
  }
 }

 // 不在起飞台上就带到最近的那座，到了自己点「起飞」。
 function launch(){
   if(locked()){toast('脱战后才能起飞');return}
   if(!Flight.here()){
     const a=Flight.closest(G.player);
     Posts.halt();if(nav(a,'起飞台',20,status))toast('滑翔要从起飞台走，带你去'+QPts[a.id].n);
     return
   }
   if(CH.khMounted){CH.khMounted=0;khMountSync(G,CH)}
   Flight.start()
 }
 function hud(){
  if(!current())return;
  if(Flight.active)return Flight.announce();
  const q=current(),a=q.dest||active();
  HUD.xp={fr:CH.lv>=40?1:CH.xp/xpNeed(CH.lv)};HUD.dotMenu=hasDot();
  HUD.mark=a?[a.x,a.y]:null;
  HUD.track=KhPosts.lines(Posts.chap(),CH,q.road&&q.then?'赶路':'');
  const f=Beast.asks();if(f)HUD.track.push({txt:'化身'+Beast.forms[f].name+'打倒的才算',id:'shape',dim:1});
 }
 function status(){
   if(!current())return;
   const prev=HUD.ctxOn;
   hud();HUD.ctxOn=null;if(Flight.active||!G.player.alive)return;
   const p=G.player,q=current(),v=Posts.view();
   const ctx=(s,fn)=>{HUD.ctxOn={s,fn:()=>{Posts.halt();fn()}}};
   const f=Beast.asks();if(f)return ctx('化身'+Beast.forms[f].name,Beast.answer);
   const talk=Posts.near(),gate=QFerry.gates[q.id]&&near(p,QPts[q.id])<162&&!locked();
   if(talk&&!locked()&&!(gate&&v.phase==='work'))return ctx('和'+v.post.npc.name+'说话',Posts.talk);
   if(gate)return ctx('进入'+DUNGEON[QFerry.gates[q.id]].n,QFerry.enter);
   if(zone()==='s'&&Flight.here()&&!locked())return ctx('起飞',launch);
   HUD.ctxOn=prev?.keepGather?.(G)||null
 }
 function floor(c){
   if(zone()==='s')Flight.stands?.(c);      // 云上那份没有起飞台
   if(Flight.active)return Flight.floor(c,G);
   const q=current(),v=Posts.view(),pt=q.dest||(v.phase==='work'&&v.at.k==='look'?active():null);
   Beast.floor(c,G);Posts.floor(c);
   if(q.road){
    c.save();c.beginPath();const [x,y]=W2S(G.player.x,G.player.y);c.moveTo(x,y);
    for(const a of q.road.slice(0,25))c.lineTo(...W2S(a.x,a.y));
    c.setLineDash([3,9]);c.lineDashOffset=-(NOW*25)%12;c.lineCap='round';
    c.lineWidth=5;c.strokeStyle='#28282483';c.stroke();c.lineWidth=2.7;c.strokeStyle='#ffdf8d';c.stroke();c.restore()
   }
   if(pt){
    const [x,y]=W2S(pt.x,pt.y);
    if(x>-40&&x<LW+40&&y>-40&&y<LH+60){
     c.save();const r=25+Math.sin(NOW*4)*3;
     c.beginPath();c.ellipse(x,y,r,r*.46,0,0,TAU);c.strokeStyle='#522d16';c.lineWidth=3;c.stroke();c.fillStyle='#f2a00a42';c.fill();c.strokeStyle='#ffd978';c.lineWidth=1.7;c.stroke();
     c.restore()
    }
   }
   if(zone()==='s')Flight.snow(c,NOW)
 }
 function mini(c,m){TerrainMap.mini(c,m,G)}
 // 人物、怪、景物都画完之后再画据点的记号。
 function over(c){if(current()&&!Flight.active)Posts.over(c)}
 // 可去可不去的玩法只留这一个小按键：草原变身。雪山只在起飞台上有，大按键让给说话、采集时才露出来。
 function playBtn(){const b=HUD.basic;return{x:b.x,y:b.y+b.h+8,w:b.w,h:34}}
 const playName=()=>zone()==='s'?Flight.here()&&HUD.ctxOn?.s!=='起飞'?'起飞':'':Beast.form?'更换兽形':'化身';
 function show(c){
   const n=!Flight.active&&playName();if(!n)return;
   const b=playBtn();
   c.save();rr(c,b.x,b.y,b.w,b.h,5);c.fillStyle='#092527e6';c.fill();c.strokeStyle='#bcab7b';c.lineWidth=1;c.stroke();
   txt(c,n,b.x+b.w/2,b.y+b.h/2,'600 13px '+FONTS,'#b7f2e6','center',1.5);c.restore()
 }
 function transform(f){
  if(zone()!=='g')return toast('到涿鹿之野才能化身');
  cancel();
  if(Beast.enter(f)){state.lastForm=f;status()}
 }
 function beastAction(i){if(Beast.form){cancel();Beast.press(i);status()}}
 function key(k,e){
   if(Flight.active){if(k===' '||k==='e'){e.preventDefault();Flight.touchDown()}if(k==='m')panel('map');return !['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)}
   if(k==='f'&&zone()==='s'){launch();return true}
   if(k===' '||k==='e'){e.preventDefault();if(HUD.ctxOn)HUD.ctxOn.fn();else Posts.go();return true}
   if(k==='m'){panel('map');return true}
   if(k==='q'&&zone()==='g'){panel('forms');return true}
   if(Beast.form&&['1','2','3','4'].includes(k)){beastAction(k==='1'?0:k==='2'?1:3);return true}
   return false
 }
 function tap(e){
   const p=toLog(e),m=HUD.map,inside=(b,r=0)=>p.x>=b.x-r&&p.x<=b.x+b.w+r&&p.y>=b.y-r&&p.y<=b.y+b.h+r;
   if(Flight.active){e.preventDefault();Flight.press(p,e);return true}
   if(inside(m,4))panel('map');
   else if(near(p,HUD.menu)<HUD.menu.r+8)return false;
   else if(inside(playBtn(),1)&&playName()){
    if(zone()==='s')launch();
    else if(Beast.form)panel('forms');
    else{
     shapePress=e.pointerId;try{CV.setPointerCapture(e.pointerId)}catch{}
     shapeTimer=setTimeout(()=>{if(shapePress===e.pointerId&&live()){shapePress=null;panel('forms')}},365)
    }
   }else if(khTrackHit(p))track(khTrackHit(p));
   else if(Beast.form&&HUD.btn.some(b=>near(p,b)<=b.r+4)){
    const i=HUD.btn.findIndex(b=>near(p,b)<=b.r+4);beastAction(i)
   }else return false;
   e.preventDefault();return true
 }
 // 点任务栏：没在走就出发，正往那儿走就停下，点别的一项就改道。
 function track(row){
   sfx('click');
   const v=Posts.view(),job=v.jobs.some(j=>j.id===row.id)?row.id:'';
   if(current().road&&current().then&&(!job||v.at?.id===job)){Posts.halt();status();return}
   (KhPosts.here()||Posts).go(job)
 }
 // 手指落在空处先记着，拖开一点还是摇杆，原地抬起才算点地、点人、点东西。
 function point(e,p){
   if(JOY.on||Flight.active)return false;
   const hit=Posts.touch(p);
   PT.set(e.pointerId,{role:'tap',ground:true,hit,x:p.x,y:p.y,at:NOW});
   try{CV.setPointerCapture(e.pointerId)}catch{}
   return true
 }
 function release(e){
  if(shapePress===e.pointerId){
    shapePress=null;clearTimeout(shapeTimer);
    if(e.type!=='pointercancel')transform(state.lastForm in Beast.forms?state.lastForm:'rhino');
    return
  }
  const r=PT.get(e.pointerId);
  if(!r?.ground||r.role!=='tap'||e.type!=='pointerup')return;
  const p=toLog(e);
  if(near(r,p)>14)return;
  if(r.hit)return locked()?0:Posts.reach(r.hit);
  // 摇杆圈里只认干脆的一下，拇指搁着不算。
  if(khJoyZone(r)&&(NOW-r.at>.3||khWalk.fighting(G)))return;
  khWalk.tap(G,p.x,p.y)
 }
 function close(){$('#s-ql').classList.remove('ridgeUI');shapePress=null;clearTimeout(shapeTimer);uiShow('');PAUSED=false;LAST=performance.now();ACC=0;status()}

 function panel(tab){
   if(tab==='map')return World.localMap();
   if(Flight.active)return;
   khReleaseControls();PAUSED=true;shapePress=null;uiShow('ql');khKeepRolling(close);
   trialPanel($('#s-ql'),tab,state,(action,v)=>{
     if(action==='tab')return panel(v);
     if(action==='close')return close();
     if(action==='bag'){close();return openMenu('bag')}
     if(action==='form'){close();if(v==='human')Beast.leave();else transform(v);return}
     if(action==='fly'){close();return launch()}
     if(action==='back'){
       if(!G.player.alive||Flight.active)return toast('落地且存活时才可回营');
       close();cancel();Beast.leave();
       for(const e of G.units)if(e.team===1&&e.alive&&e.combat)mobReset(G,e);
       const p=current().safe;
       for(const m of G.party)if(m.alive)Object.assign(m,{x:p.x,y:p.y,px:p.x,py:p.y,cast:null,target:0,combat:false});
       CAM.x=p.x;CAM.y=p.y;save();return
     }
     if(locked())return toast('请先脱离战斗');
     if(action==='next'){close();return World.warp(v)}
     if(action==='home'){close();return World.home()}
     if(action==='mate'){
       if(v&&!Object.hasOwn(QClasses,v))return;
       state.mates=!!v;state.mateClass=v;close();
       const prev=current().ally;
       if(prev){
         prev.alive=false;delete G.byId[prev.id];
         G.party=G.party.filter(m=>m!==prev);G.units=G.units.filter(m=>m!==prev);
         current().ally=null;G.tank=G.player;
       }
       party(G);save();return
     }
     if(action==='gate'){close();return QFerry.enter()}
   })
 }
 // 菜单里的「任务」：上面是据点，底下留几个可去可不去的小入口。
 function questHTML(){
   const links=[...(zone()==='s'?[['fly','滑翔'],['cloud','云上山街']]:[['forms','化身']]),['hero','同伴'],['map','区域地图']];
   return KhPosts.pageHTML(Posts.chap(),CH)+
     '<div class="pineLinks">'+links.map(([k,n])=>'<button class="btn" data-ridge-tab="'+k+'">'+n+'</button>').join('')+'</div>'
 }
 function bindQuest(el){
   KhPosts.bindPage(el,Posts.host(),closeMenu);
   for(const b of el.querySelectorAll('[data-ridge-tab]'))b.onclick=()=>{closeMenu();const k=b.dataset.ridgeTab;if(k==='fly')launch();else if(k==='cloud')Ridge.cross();else panel(k)}
 }
 function region(g){
   const q=g.ridge,k=zone(),f=Flight.data,t=Flight.active?f.aim:active(),goal=t?.id?.[0]===k?t:null;
   // 飞着的时候点地图是改航向。
   const fly=(pt,name)=>{const a=Flight.data;if(!a)return;a.aim={...pt,label:name,r:55};a.auto=true;a.steer=false};
   const sites=QAll.map(p=>{
     const spot=spawn(p.id),point={...p,lv:Posts.rank(p.id),current:q.id===p.id,seen:state.visits[p.id]};
     point.go=()=>Flight.active?fly({...spot,id:p.id},p.n):nav(spot,p.n);
     if(!Flight.active&&point.seen&&!point.current){point.fastName='传送';point.fast=()=>travel(p.id)}
     if(!Flight.active&&point.current&&QFerry.gates[p.id]){
       point.fastName='副本';point.fast=()=>near(g.player,p)<162?QFerry.enter():nav(spot,p.n)
     }
     return point
   });
   return {title:titleMap(k)+' · '+QPts[q.id].n,me:g.player,lim:{x0:-QW/2,x1:QW/2,y0:-QH/2,y1:QH/2},
     ratio:QW/(QH*.62),sites,bg:TerrainMap.overview(k),goal,goalName:goal?.title||goal?.label,route:q.road,dest:q.dest,
     locked:()=>Flight.active?false:locked(),
     snap(p){const a=QGeo.snap(p.x,p.y);return near(a,p)>150?null:a},
     move:(p,n,r)=>Flight.active?fly(p,n):nav(p,n,r)}
 }
 return {releaseArt,elites,enter,sync,leave,setup,travel,close,active,save,idle,clip,follow,down,begin,walk,cancel,nav,way,tick,events,hud,status,show,over,tap,point,release,mini,panel,floor,get state(){return state},locked,spawn,smooth,discover,promote,enemy,beastAction,key,launch,region,questHTML,bindQuest}
})();
