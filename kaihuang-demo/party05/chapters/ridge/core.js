// 本章只持有当前角色的行记，角色和装备始终由原版存档管理。
const QFerry=(()=>{
 const gates={s09:'xuangong',g12:'liubo',g16:'tiangui'};
 function enter(){
   const id=gates[G?.ridge?.id];if(!id||QL.locked())return;
   const reason=dgWhy(id,false);if(reason)return toast(reason);
   if(!QL.save())return;
   QL.leave();enterDungeon(id,false);
 }
 return {gates,enter}
})();
const QL=(()=>{
 const heroNames={hunter:'青禾',warrior:'岩松',priest:'琉璃',rogue:'川影',paladin:'昭宁',mage:'流萤',warlock:'晚烛'};
 const near=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const current=()=>G?.ridge,zone=()=>current()?.id[0],active=()=>Journey.target();
 const locked=()=>!!current()&&(!G.player.alive||Flight.active||G.units.some(e=>e.team===1&&e.alive&&e.combat&&!e.reset));
 let state={},owner=null,busy=false,slot='snow',shapePress=null,shapeTimer=0;
 const chapter=k=>k==='s'?'youshan':'zhuolu',titleMap=id=>id[0]==='s'?'幽都山':'涿鹿之野';
 function sync(){
   if(!CH||owner!==CH||!current())return;
   const q=current(),p=G.player;
   if(!Flight.active){
     const spot=p.alive?p:q.safe;
     state.last[zone()]={id:q.id,x:spot.x,y:spot.y};
     state.id=q.id;state.mode=khMode(G);
   }
   CH.ridgeV1=state;
 }
 function save(){if(!current()||CH!==owner)return false;sync();return saveGame()}
 function resources(k){
   // 草原只为行记预载五张章节封面。实景由 Zhuolu 按当前视野预取。
   if(k==='g')return ['surveyG',...BOOK.g.chapters.map(a=>'g'+a.main[0][2].slice(0,2)),...Object.keys(FILES).filter(id=>id.startsWith('hero'))];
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
   sync();Flight.cancel();Beast.leave();shapePress=null;clearTimeout(shapeTimer);
   $('#s-ql').classList.remove('ridgeUI');
 }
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
     const last=ch.ridgeV1?.last?.[k],entry=last?.id?.[0]===k&&QPts[last.id]||QPts[k+'01'];
     const pos=resume&&Number.isFinite(last?.x)&&Number.isFinite(last?.y)?last:entry;
     const jobs=[load(k,op)];
     if(k==='g')jobs.push(Zhuolu.load(pos,op));
     await Promise.race([Promise.all(jobs),op.cancelled]);
     if(ch!==CH||G!==from)return false;
     World.leave(k);owner=ch;state=restore(ch);
     Journey.install();slot=k==='s'?'snow':'plain';
     const p=state.last[k],id=p&&Object.hasOwn(QPts,p.id)&&p.id[0]===k?p.id:k+'01';
     state.id=id;Journey.selectMap(k);
     setup(id,resume?p:null);return true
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

 function enemy(id,mtype,x,y,name){
   const pt=smooth(id,x,y),lvl=QPts[id].lv;
   if(!MOB[mtype]){console.warn('No wild entry',mtype);mtype='wolf'}
   // 野外独立刷新。死亡清理会改变单位数，按长度分组会误拉其他据点的精英。
   const e=mkMob(G,mtype,lvl,pt.x,pt.y,{spawnI:-1,pack:-1,dmgK:FIELD_DMG});
   e.zoneId=id;e.mtype=mtype;if(name)e.name=name;
   e.face=pt.x>QPts[id].x?PI:0;e.aggro=Math.min(e.aggro,88);return e
 }
 function npc(id,x,y,n,job,race){
  const pt=smooth(id,x,y);
  G.npcs.push({...pt,id:id+'_'+G.npcs.length,home:id,n,face:x<430?0:PI,ph:(x+y)%5,L:mkLook(job,race,FAC.star.races.includes(race)?'star':'seal',0),mark:''});
 }
 const patrols=[
   ['s04','baishou',599,166,'s02'],['s07','wulie',584,154,'s04'],['s12','fengjun',220,180,'s06'],
   ['g07','huier',624,245,'g03'],['g11','e_heyu',1458,256,''],['g17','leisi',587,214,'g09']
 ];
 function refreshElites(g){
   const now=Date.now();
   for(const [id,type,x,y,key] of patrols){
     if(id[0]!==zone()||(key&&!state.sides?.[key])||state.eliteNext?.[type]>now)continue;
     if(!g.units.some(e=>e.mob===type&&e.alive))enemy(id,type,x,y,MOB[type].n)
   }
 }
 function spawnField(g){
  g.spawns=[];g.npcs=[];
  for(const area of QAll){
   for(const [x,y,n,cl,race] of area.units){
    if(cl){
      
      if(state.fac==='star'&&n.includes('石锤'))npc(area.id,x,y,'向导 夸山','warrior','kuafu');
      else npc(area.id,x,y,n,cl,race);
    }
   }
  }
  if(zone()==='s'&&state.main===3)npc('s03',761,218,'驿卒 阿青','rogue','zhong');
  QWild.spawn(g,slot);refreshElites(g)
 }
 function setup(id,at){
   if(!CH||owner!==CH||!Object.hasOwn(QPts,id))return;
   if(G?.ridge)Beast.leave();
   QLand.select(id[0]);
   state.bank=false;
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
 function idle(g,e){if(e.journeyActor||QWild.idle(g,e))return true;
   
   const d=near(e,g.player);
   if(!e.combat&&!e.reset){
     if(e.mob==='zhenyuan'){e.mx=e.my=0;return true}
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
 function down(g){cancel();g.ridge.fighting='';g.camp=[g.ridge.safe.x,g.ridge.safe.y-70]}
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
 function cancel(){if(G?.ridge){if(G.auto&&G.ridge.road)autoAnchor();G.ridge.road=null;G.ridge.old=null;G.ridge.stuck=0;G.ridge.dest=null;G.ridge.routeLabel=null}}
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
   state.clock+=TICK;const p=g.player,q=g.ridge;
   if(!p.alive)return;
   Beast.tick(g,TICK);
   if(g.tick%90===0)refreshElites(g);
   QWild.tick(g,TICK);Journey.tick(g,TICK);if(g!==G)return;
   if(q.ally&&!q.ally.alive&&g.calm>4){let u=q.ally;u.x=u.px=p.x;u.y=u.py=p.y;u.hp=u.hpMax;u.alive=true;u.buffs=[];u.act=''}
   if(g.tick%5)return;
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
   if(u&&!u.journeyActor&&!u.retreating&&patrols.some(p=>p[1]===u.mob)){
     (state.eliteNext||(state.eliteNext={}))[u.mob]=Date.now()+1500000;
   }
   if(u)Journey.kill(u);
  }
 }

 function done({key,side,title,msg,hunt=false}={}){
   if(!key||!CH||owner!==CH||state.rewards[key])return;
   state.rewards[key]=1;
   const start=zone()==='s'?20:30,index=Number(key.slice(1));
   const req=hunt?CH.lv:side?start+index:20+(index>>1);
   const xp=hunt?0:Math.round(xpNeed(req)*.20);
   const gold=side?24:52;CH.gold+=gold;
   const up=gainXp(CH,xp);if(up.up)onLevelUp();
   // 每四个主线任务发一件同职业补给装。进背包，不自动覆盖玩家穿戴。
   let gear='';
   if(!side&&index%4===3){
     const pick=['weapon','chest','legs','head','hands'][Math.floor((index%20)/4)];
     const equip=SLOTS.includes(pick)?pick:SLOTS[(index>>2)%SLOTS.length];
     const id=greenFor(CH.cls,equip,tierOf(Math.min(40,req+1)));
     if(id&&ITEM[id]&&mayEquip(CH,ITEM[id])){
       const got=khQuestStore(CH,id,title||'任务奖励');
       gear=got==='full'?'背包已满，已转入待领取':got==='bag'?'获得'+ITEM[id].n:'';
     }
   }
   cancel();status();save();
   G.ridge.reward={at:NOW,title:title||'任务完成',gold,xp:up.v,msg:[msg,gear].filter(Boolean).join('　')};
   if(!up.up)sfx('quest')
 }
 function landed(from,dest,choice){
   delete state.airTrip;
   if(Journey.fly(from,choice)&&from==='s03'&&state.main===3&&!G.npcs.some(n=>n.home==='s03'&&n.n.includes('阿青')))npc('s03',761,218,'驿卒 阿青','rogue','zhong');
   status();save()
 }
 function launch(id){
   if(locked()){toast('脱战后才能起飞');return}
   if(CH.khMounted){CH.khMounted=0;khMountSync(G,CH)}
   Flight.start(id)
 }
 function say(n,text,fn){
  const shot=Tale.view(G),t=active();
  PAUSED=true;uiShow('ql');khKeepRolling(close);const el=$('#s-ql');el.classList.add('ridgeUI');
  Tale.box(el,{title:n,seal:current().cloud?'家书':t?.side?'支线':t?'主线':'见闻',place:QPts[current().id].n,body:text,cls:'storyTalk',
   buttons:'<button id="answer">继续　›</button>'},shot);
  $('#answer').onclick=()=>{close();fn?.();status();save()}
 }
 function guide(){
  
  const t=active();if(!t){panel('journal');return}
  if(zone()!==t.id[0])return panel('journal');
  if(Journey.inReach(t,G)){status();toast('已在目标附近，点下方操作键');return}
  nav(t,QPts[t.id].n,Math.min(38,t.r*.62))
 }
 function hud(){
  if(!current())return;
  if(Flight.active)return Flight.announce();
  const p=G.player,q=current(),t=active(),same=t&&t.id[0]===zone(),a=q.dest||(same?t:null);
  HUD.xp={fr:CH.lv>=40?1:CH.xp/xpNeed(CH.lv)};HUD.dotMenu=hasDot();
  HUD.mark=a?[a.x,a.y]:null;
  HUD.track=q.road?[{txt:'前往 · '+q.routeLabel},{txt:'推摇杆停止寻路'}]:t?[{txt:(t.side?'◆ ':'◇ ')+t.title},{txt:t.kind==='train'||same&&(near(p,t)<t.r+60||t.kind==='hunt'&&q.id===t.id)?t.desc:QPts[t.id].n+' · 点此前往'}]:[{txt:zone()==='s'?'✓ 药已送达':'✓ 万蹄归谷',done:true},{txt:zone()==='s'?CH.lv<30?'30级去草原 · 围猎或副本':'打开行记前往草原':CH.lv<40?'可选围猎或副本':'打开行记查看支线'}];
 }
 function status(){
   if(!current())return;
   const prev=HUD.ctxOn;
   hud();HUD.ctxOn=null;if(Flight.active||!G.player.alive)return;
   const p=G.player,q=current(),t=active(),at=Journey.inReach(t,G);
   const ctx=(s,fn)=>{HUD.ctxOn={s,fn:()=>{cancel();fn()}}};
   if(at&&t.kind!=='go'){
      if(t.kind==='flight')return ctx('起飞',()=>launch(t.id));
      if(t.kind==='power'&&Beast.form===t.form)return ctx(({rhino:'冲撞',tiger:'扑击',ape:'跳砸'})[t.form],()=>beastAction(1));
      if(t.kind==='power')return ctx('化身'+({rhino:'巨犀',tiger:'猛虎',ape:'巨猿'}[t.form]||''),()=>transform(t.form));
      return ctx(t.verb,()=>Journey.activate())
   }
   if(Flight.pads[q.id]&&!(q.id==='s03'&&state.bank)&&near(p,QXY(q.id,...Flight.pads[q.id]))<67&&!locked())return ctx('起飞',()=>launch(q.id));
   if(QFerry.gates[q.id]&&near(p,QPts[q.id])<162&&!locked())return ctx('进入'+DUNGEON[QFerry.gates[q.id]].n,QFerry.enter);
   HUD.ctxOn=prev?.keepGather?.(G)||null
 }
 function floor(c){
   const q=current(),t=active(),pt=q.dest||(t?.id?.[0]===zone()?t:null);
   if(Flight.active)return Flight.floor(c,G);
   Beast.floor(c,G);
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
     if(near(pt,G.player)>52){
       txt(c,t?.side?'◆':'！',x,y-61+Math.sin(NOW*3)*4,'bold 22px '+FONT,'#ffda71','center',3)
     }c.restore()
    }
   }
   if(zone()==='s')Flight.snow(c,NOW)
 }
 function mini(c,m){TerrainMap.mini(c,m,G)}
 function logBtn(){const b=HUD.basic;return{x:b.x,y:b.y+b.h+8,w:b.w,h:34}}
 function formBtn(){const b=logBtn();return{x:b.x,y:b.y+b.h+8,w:b.w,h:34}}
 function detourBtn(){
   if(zone()!=='g'||!G.player.alive||Flight.active)return null;
   const t=active();if(t?.kind!=='power'||t.verb!=='绕行'||near(G.player,t)>t.r)return null;
   const b=formBtn();return{x:b.x+b.w+8,y:b.y,w:56,h:b.h}
 }
 function show(c){
   const q=current();if(!q||Flight.active)return;
   const rect=(b,t,hot=false)=>{
    rr(c,b.x,b.y,b.w,b.h,5);c.fillStyle=hot?'#603814e8':'#092527e6';c.fill();c.strokeStyle=hot?'#edc06a':'#bcab7b';c.lineWidth=1;c.stroke();txt(c,t,b.x+b.w/2,b.y+b.h/2,'600 13px '+FONTS,hot?'#ffdc9a':'#b7f2e6','center',1.5)
   };
   c.save();rect(logBtn(),zone()==='s'?'雪山行记':'草原行记');if(zone()==='s'&&!Flight.active&&!HUD.ctxOn?.s?.includes('起飞'))rect(formBtn(),'起飞',true);
   
   const side=detourBtn();if(side)rect(side,'绕行');
   if(zone()==='g'&&Journey.forms().length)rect(formBtn(),Beast.form?'更换兽形':'化身',true);
   if(q.reward&&NOW-q.reward.at<3.8){
    const d=q.reward,x=LW/2;
    c.globalAlpha=unit01((3.8-NOW+d.at)*3);txt(c,'✓ '+d.title+'　　金币 +'+d.gold+(d.xp?'　经验 +'+d.xp:''),x,26,'700 14px '+FONT,'#ffe1a1','center',3);
    if(d.msg)txt(c,d.msg,x,48,'600 12px '+FONT,'#fff8eb','center',3)
   }
   c.restore()
 }
 const unit01=v=>Math.max(0,Math.min(1,v));
 function transform(f){
  if(zone()!=='g'||!Journey.unlocked(f)){toast('先在草原学会这种兽形');return}
  cancel();
  if(Beast.enter(f)){state.lastForm=f;status()}
 }
 function beastAction(i){if(Beast.form){cancel();Beast.press(i);status()}}
 function key(k,e){
   if(Flight.active){if(k===' '||k==='e'){e.preventDefault();Flight.touchDown()}if(k==='m')panel('map');return !['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)}
   if(k==='f'&&zone()==='s'){launch(current().id);return true}
   if(k===' '||k==='e'){e.preventDefault();if(HUD.ctxOn)HUD.ctxOn.fn();else guide();return true}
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
   else if(inside(logBtn(),1))panel('journal');
   else if(detourBtn()&&inside(detourBtn(),1)){cancel();Journey.activate();status()}
   else if(zone()==='s'&&inside(formBtn(),1)&&!HUD.ctxOn?.s?.includes('起飞'))launch(current().id);
   else if(zone()==='g'&&Journey.forms().length&&inside(formBtn(),1)){
    if(Beast.form){panel('forms')}
    else{
     shapePress=e.pointerId;try{CV.setPointerCapture(e.pointerId)}catch{}
     shapeTimer=setTimeout(()=>{if(shapePress===e.pointerId&&live()){shapePress=null;panel('forms')}},365)
    }
   }else if(inside({x:LW-SAFE.r-192,y:m.y+m.h+4,w:191,h:41}))guide();
   else if(Beast.form&&HUD.btn.some(b=>near(p,b)<=b.r+4)){
    const i=HUD.btn.findIndex(b=>near(p,b)<=b.r+4);beastAction(i)
   }else return false;
   e.preventDefault();return true
 }
 function release(e){
  if(shapePress===e.pointerId){
    shapePress=null;clearTimeout(shapeTimer);
    if(e.type==='pointercancel')return;
    const forms=Journey.forms(),t=active();transform(forms.includes(t?.form)?t.form:forms.includes(state.lastForm)?state.lastForm:forms.at(-1))
  }
 }
 function close(){$('#s-ql').classList.remove('ridgeUI');shapePress=null;clearTimeout(shapeTimer);uiShow('');PAUSED=false;LAST=performance.now();ACC=0;status()}

 function panel(tab,arg){
   if(tab==='map')return World.localMap();
   if(Flight.active)return;
   khReleaseControls();PAUSED=true;shapePress=null;uiShow('ql');khKeepRolling(close);
   trialPanel($('#s-ql'),tab,arg,state,slot,(action,v)=>{
     if(action==='tab')return panel(v);
     if(action==='close')return close();
     if(action==='log')return panel('journal',v);
     if(action==='sidepage')return panel('tasks',v);
     if(action==='bag'){close();return openMenu('bag')}
     if(action==='form'){close();if(v==='human')Beast.leave();else transform(v);return}
     if(action==='track'){close();Journey.track(v);guide();return}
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
 // 跟前两章的任务页同一套画片：正在追踪的排第一，能接的支线跟在后面。
 function questRows(){
   const z=zone(),t=active(),rows=[],n=Number(String(Journey.mainKey()||'').slice(1)),book=BOOK[z].chapters;
   const main=t&&!t.side?t:null,line=Journey.mainKey()&&(n<20?'s':'g')===z?book[n%20>>2].main[n%4]:null;
   if(line)rows.push({key:'',name:line[0],desc:main?main.desc:line[1],id:main?main.id:z+String(line[2]).split('·')[0].trim(),kind:'主线',on:!!main});
   book.flatMap(c=>c.side).forEach(([name,desc,id],i)=>{
     const key=z+String(i).padStart(2,'0');
     if(Journey.has(key)||Journey.blocked(key))return;
     const on=state.track===key;rows.push({key,name,desc:on&&t?t.desc:desc,id:z+id,kind:'支线',on})
   });
   return rows.sort((a,b)=>Number(b.on)-Number(a.on))
 }
 function questHTML(){
   const rows=questRows(),cards=rows.map((q,i)=>'<button class="qc'+(i?'':' on')+'" data-ridge-key="'+esc(q.key)+'">'+
     '<canvas width="264" height="156" class="pinePlace"></canvas><b>'+esc(q.name)+'</b><span class="ktWhere">'+esc(QPts[q.id]?.n||'')+'</span><span class="ktWhat">'+esc(q.desc)+'</span>'+
     '<div class="pb"><u>'+q.kind+(q.on?' · 追踪中':' · 可接')+'</u></div></button>').join('');
   return '<div class="qcs scroll pineQuests">'+(cards||'<p class="gold">'+esc(Journey.summary()||titleMap(zone())+'的任务已全部完成')+'</p>')+'</div>'+
     '<div id="idet" class="pinePlan"><div class="tx"></div><button id="ridgeFollow" class="btn"'+(cards?'':' disabled')+'>追踪前往</button></div>'+
     '<div class="pineLinks">'+[['journal','行记'],['tasks','支线'],['hero','同伴'],['map','区域地图']].map(([k,n])=>'<button class="btn" data-ridge-tab="'+k+'">'+n+'</button>').join('')+'</div>'
 }
 // 画片取自全图上那一处的山川。
 function place(cv,id){
   const im=TerrainMap.overview(zone()),p=QPts[id];
   if(!cv?.getContext||!im?.naturalWidth||!p)return;
   const w=1500,h=w*156/264,kx=im.naturalWidth/QW,ky=im.naturalHeight/QH;
   cv.getContext('2d').drawImage(im,clamp(p.x+QW/2-w/2,0,QW-w)*kx,clamp(p.y+QH/2-h/2,0,QH-h)*ky,w*kx,h*ky,0,0,264,156)
 }
 function bindQuest(el){
   const rows=questRows(),cards=[...el.querySelectorAll('[data-ridge-key]')],go=el.querySelector?.('#ridgeFollow'),tx=el.querySelector?.('.pinePlan .tx');
   let pick=rows[0];
   const select=q=>{pick=q;cards.forEach(b=>b.classList.toggle('on',b.dataset.ridgeKey===q.key));if(tx)tx.textContent=q.name+'　·　'+q.desc};
   cards.forEach((b,i)=>place(b.querySelector?.('.pinePlace'),rows[i]?.id));
   for(const b of cards)b.onclick=()=>{sfx('click');const q=rows.find(r=>r.key===b.dataset.ridgeKey);if(q)select(q)};
   if(pick)select(pick);
   if(go)go.onclick=()=>{if(!pick)return;closeMenu();Journey.track(pick.key);guide()};
   for(const b of el.querySelectorAll('[data-ridge-tab]'))b.onclick=()=>{closeMenu();panel(b.dataset.ridgeTab)}
 }
 function region(g){
   const q=g.ridge,k=zone(),f=Flight.data,t=Flight.active?f.aim:active(),goal=t?.id?.[0]===k?t:null;
   const fly=(pt,name)=>{const a=Flight.data;if(!a)return;a.aim={...pt,label:name,r:55};a.auto=true;a.steer=false};
   const sites=QAll.map(p=>{
     const spot=spawn(p.id),point={...p,current:q.id===p.id,seen:state.visits[p.id]};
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
 return {enter,sync,leave,setup,travel,close,active,save,idle,clip,follow,down,begin,walk,cancel,nav,tick,events,hud,status,show,tap,release,mini,detourBtn,panel,floor,get state(){return state},guide,locked,spawn,smooth,discover,promote,enemy,done,landed,say,beastAction,key,launch,region,questHTML,bindQuest}
})();
