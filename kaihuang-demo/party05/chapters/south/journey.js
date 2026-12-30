// 南境与原角色共用职业、技能、物品和天赋。地图状态仅存每名角色的进度，不存当前战斗和回调。
const DZONE = {
 bell:['钟塔城','西陆 · 封星主城','seal'], pine:['松风村','西陆 · 1–3 级','seal'],
 waste:['陨星荒原','共域 · 3–10 级',''],peach:['桃溪村','东土 · 1–3 级','star'],sun:['扶桑营','东土 · 逐星主城','star']
};
const DORDER=Object.keys(DZONE);
// 星河是荒原的内层，地表五区的相邻关系不变。
DZONE.hollow=['倒悬星河','陨星荒原 · 井下',''];
function dPortal(a,b){
 if(a==='waste'&&b==='marsh')return 'toMarsh';
 const i=DORDER.indexOf(a),j=DORDER.indexOf(b);if(i<0||j<0||i===j)return null;
 const dest=DORDER[i+Math.sign(j-i)];
 return 'to'+dest[0].toUpperCase()+dest.slice(1)
}
function dFocus(zone,at){return typeof at==='string'? DT.maps[zone]?.points[at] : at}
function dDist(a,b){return a&&b?Math.hypot(a.x-b.x,a.y-b.y):1e6}
function dGoal(d,zone,at){
 if(d.zone==='hollow'&&zone&&zone!=='hollow')return dFocus('hollow','well');
 if(!zone||zone===d.zone)return dFocus(d.zone,at);
 return dFocus(d.zone,dPortal(d.zone,zone));
}
function dNew(ch,host){
 const v=ch.fac==='seal'?'pine':'peach',s=ch.southV1||(ch.southV1={story:{},mode:1,seconds:0,visits:{},pins:{},notes:[]});
 if(s.zone==='hollow'&&!Hollow.unlocked(s)){
   s.zone='waste';Object.assign(s,Hollow.rim())
 }
 if(s.zone==='hollow')DT.hollowBridge(s.hollow?.bridge===1);
 const zone=DT.maps[s.zone]?s.zone:v,map=DT.maps[zone],birth=map.points.watch||map.points[map.start];
 // 第七版扩大荒原，旧角色和离图后仍保留的当地冒险者都只迁移一次。
 if(!(s.mapVersion>=7)){
   const {scale,w,h}=DT.maps.waste;
   const relocate=a=>{
     if(!Number.isFinite(a?.x)||!Number.isFinite(a?.y))return;
     if(a.x>=0&&a.x<w/scale&&a.y>=0&&a.y<h/scale)
       Object.assign(a,DT.snap('waste',a.x*scale,a.y*scale));
   };
   if(zone==='waste')relocate(s);
   for(const a of Object.values(s.wasteFriends||{}))relocate(a);
   s.mapVersion=7
 }
 // 地形升级后，原来站在山里的角色只挪到最近的连通地面。不重置任务、阵营或等级。
 const hasCoords=Number.isFinite(s.x)&&Number.isFinite(s.y);
 let start=hasCoords&&DT.free(zone,s.x,s.y)?s:birth;
 if(zone!=='hollow'&&hasCoords&&s.zone&&start===birth&&s.x>=0&&s.x<map.w&&s.y>=0&&s.y<map.h){
   start=DT.snap(zone,s.x,s.y)
 }
 if(!s.zone){
   const goal=DT.maps[zone].points[zone==='pine'?'toBell':'toSun'];
   let n=46,from=birth;for(const next of DT.path(zone,birth,goal)){
     const len=dDist(from,next);if(len>=n){start=DT.move(zone,from,(next.x-from.x)*n/len,(next.y-from.y)*n/len);break}
     n-=len;from=next
   }
 }
 const h=charStats(ch).hpMax;
 const p={x:start.x,y:start.y,hp:s.hp>0?Math.min(h,s.hp):h,max:h,face:ch.fac==='seal'?1:-1,moving:false,dirX:1,dirY:0};
 const d={...host,ch,state:s,zone,p,t:0,mode:s.mode,road:[],roadIdx:0,trip:null,joy:null,busy:false,fire:[],notice:'',guideText:'',fresh:0,fxs:[],anim:0,weak:false,statsDue:0,autoTime:0,saveIn:5,prevLv:ch.lv};
 d.stop=()=>{
   d.pendingDesk=null;
   if(d.trip?.cityService&&d.notice?.includes(d.trip.cityService)){
     if(FX.toast?.s===d.notice)FX.toast=null;
     d.noticeEnd=d.t
   }
   d.road=[];d.roadIdx=0;d.trip=null;d.joy=null;p.moving=false
 };
 // 松风村的步幅按原世界坐标计算，不跟随画质、帧率或镜头缩放改变。
 d.moveSpeed=battle=>d.nativeGame?d.nativeGame.player.spd/d.K:s.walk?32:55;
 d.save=()=>{
   d.friends?.save();
   Object.assign(s,{x:p.x,y:p.y,hp:p.hp,mode:d.mode,zone:d.zone});
   const town=d.nativeGame&&khTownField(d.nativeGame);
   const periodic=town&&d.saveIn<=0;
   d.saveIn=town?45:8;
   // 离城、办理服务和任务结算仍立即落盘。静止时合并重复写入，保留在线心跳。
   if(periodic&&!khDiskFailed&&khDiskRaw&&Date.now()-ch.last<240000){
     const last=JSON.parse(khDiskRaw).chars?.[SAVE.cur];
     if(last&&last.id===ch.id&&last.southV1?.zone===s.zone&&last.southV1.x===s.x&&last.southV1.y===s.y&&
        kcProgressText({chars:[last]})===kcProgressText(JSON.parse(khSerialize({chars:[ch]})))){
       if(KC.active&&KC.meta&&!KC.busy)kcQueue();
       return
     }
   }
   host.store(d)
 };
 d.toast=str=>{if(!str)return;if(d.nativeGame&&!d.headless)toast(String(str));d.notice=String(str);d.noticeEnd=d.t+3.2;d.fresh=0};
 d.guide=str=>{d.guideText=str;d.guideEnd=d.t+5;d.fresh=0};
 d.fx=(x,y,text,color='#ffefc2')=>{if(d.fxs.length>22)d.fxs.shift();d.fxs.push({x,y,text,color,t:d.t})};
 // 仅主动点击的服务捷径在正常到站后开面板，手动打断仍走 stop。
 d.finishWalk=()=>{
   const target=d.trip;
   d.stop();
   if(!target?.desk||d.zone!==target.zone||d!==G?.pine||!Capital.active()||dDist(p,target.at)>=3)return;
   // 三个入口会退出主城。等 tickG、事件派发和本帧绘制都结束，避免中途释放 G。
   if(['arena','battle','dungeon'].includes(target.desk)){
     d.pendingDesk=target;
     Promise.resolve().then(()=>{
       if(d.pendingDesk!==target)return;
       d.pendingDesk=null;
       if(d===G?.pine&&d.zone===target.zone&&!d.trip&&!PAUSED&&!KH_FAULT.open&&dDist(p,target.at)<3)
         Capital.service(target.desk)
     });
   }else Capital.service(target.desk,target.uid)
 };
 d.walk=(z,at)=>{
   if(d.voyage||d.loadingHollow)return;
   d.stop();d.fight.cancel?.();
   const aim=dGoal(d,z,at);if(!aim)return;
   const path=DT.path(d.zone,p,aim);
   if(!path?.length&&dDist(p,aim)>5)return d.toast('前方不通，换一处落脚点');
   d.trip={zone:z,at};d.road=path||[];d.roadIdx=0;d.fresh=0;d.arriveIn=0;return true
 };
 // 仅任务叙事使用气泡。已点击的单步动作立即结算，有分支的对话仍等玩家作答。
 d.narrate=(title,body,rows)=>{
   if(rows.length!==1||d.headless||!d.nativeGame)return d.dialog(title,body,rows);
   d.stop();d.fight?.cancel?.();d.bubble={body,until:d.t+5.4};rows[0][1]?.()
 };
 d.dialog=(...args)=>{d.stop();d.fight?.cancel?.();host.dialog(...args)};
 d.fight=d.native?null:DawnFight(d);d.story=DawnStory(d);
 if(typeof DawnFriends!=='undefined')d.friends=DawnFriends(d);
 if(typeof PineEvents!=='undefined')d.events=PineEvents(d);
 if(d.native&&typeof Gate8!=='undefined')d.gate8=Gate8(d);
 if(d.native&&typeof Wind8!=='undefined')d.wind=Wind8(d);
 if(!s.story.friend&&d.story.setCompanion){
     d.story.setCompanion({cls:'hunter',race:ch.fac==='seal'?'elf':'qingqiu',name:ch.fac==='seal'?(ch.name==='麦穗'?'小麦':'麦穗'):(ch.name==='阿沅'?'小沅':'阿沅')});
 }
 d.enter=(initial=false)=>{
    Hollow.bind(d);
    d.stop();d.fxs=[];d.fresh=0;d.guideText='';d.bubble=null;d.since=d.t;
    s.visits[d.zone]=true;
    host.load(d.zone);
    if(d.native)PineField.attach(d);
    else if(!d.fight)d.fight=DawnFight(d);
    d.fight.enter();d.story.enter();d.events?.enter();d.wind?.enter();d.fight.stats();
    if(initial&&s.hp>0)p.hp=Math.min(p.max,s.hp);
    if(d.nativeGame)PineField.ready(d);
    d.save();
 };
 d.change=(z,id)=>{
   if(!DT.maps[z])return;
   const u=dFocus(z,id)||DT.maps[z].points[DT.maps[z].start];if(!u)return;
   d.stop();d.friends?.leave();d.events?.leave();if(d.nativeGame)PineField.detach(d);d.zone=z;Object.assign(p,{x:u.x,y:u.y});d.enter();host.travel?.(d);
 };
 d.gate=(z,carry=false)=>{
   const exit=dPortal(d.zone,z),near=dFocus(d.zone,exit);
   if(!near||dDist(p,near)>23||!DT.clear(d.zone,p,near))return d.toast('先到路口');
   if(d.fight.info().battle||d.fight.info().dead)return d.toast('先脱离交战，再穿过路口');
   if(z==='marsh'){if(ch.lv<10)return d.toast('北桥通往青岚泽，10 级开放');d.save();return host.marsh()}
   const trip=carry&&d.trip;
   const from=d.zone,arr=dPortal(z,from);
   if(!arr||!DT.maps[z].points[arr])return;
   d.change(z,arr);if(trip)d.walk(trip.zone,trip.at)
 };
 d.track=()=>{let q=d.story.info();if(q?.at)d.walk(q.zone||d.zone,q.at);else d.toast('打开行记，选择一条线索')};
 d.tick=dt=>{
    if(d.nativeGame)return PineField.step(d);
    d.t+=dt;s.seconds+=dt;d.fresh-=dt;d.saveIn-=dt;
    let f=d.fight.info();const ride=!f.battle&&!f.dead&&khRideOf(ch);d.ride=ride||'';
    const speed=d.moveSpeed(f.battle)*(ride?1.67:1)*(f.speed||1);
    let dx=0,dy=0; p.moving=false;
    if(f.dead)d.stop();
    else if(d.joy){dx=d.joy.x*dt*speed;dy=d.joy.y*dt*speed}
    else if(d.trip){
      while(d.roadIdx<d.road.length&&dDist(p,d.road[d.roadIdx])<.35)d.roadIdx++;
      let aim=d.road[d.roadIdx];
      if(aim){let k=Math.min(1,speed*dt/dDist(p,aim));dx=(aim.x-p.x)*k;dy=(aim.y-p.y)*k}
      else{
        const dest=d.trip.zone;
        if(dest&&dest!==d.zone&&dPortal(d.zone,dest)&&dest!=='marsh'){
          const neighbor=DORDER[DORDER.indexOf(d.zone)+Math.sign(DORDER.indexOf(dest)-DORDER.indexOf(d.zone))];
          if(f.battle){d.guide("脱战后继续赶路");d.fight.cancel?.();d.fight.tick(dt);d.story.tick(dt);return}
          const before=d.zone;d.gate(neighbor,true);if(before===d.zone)d.stop();return
        }
        d.finishWalk();d.fresh=0
      }
    }
    if(dx||dy){
      const q=DT.move(d.zone,p,dx,dy),dist=dDist(q,p);
      p.moving=dist>.01;
      if(p.moving){
       p.dirX=(q.x-p.x)/dist;p.dirY=(q.y-p.y)/dist;
       if(Math.abs(p.dirX)>.14)p.face=p.dirX>0?1:-1;
       p.x=q.x;p.y=q.y;d.anim+=dist*.24;d.arriveIn=0
      }else if(d.trip&&(d.arriveIn+=dt)>.35){d.stop();d.toast('路被挡住了，请重新选点')}
    }
    d.fight.tick(dt);if(!d.fight.info().dead){d.story.tick(dt);if(d.zone==='pine')d.events?.tick(dt)}
    if(ch.lv!==d.prevLv){d.prevLv=ch.lv;d.fight.stats();d.fx(p.x,p.y-20,'升至 '+ch.lv+' 级','#ffd665');host.level?.(ch.lv);d.save();d.fresh=0}
    if((d.statsDue-=dt)<=0){
      d.statsDue=.35;
      for(const [id,o] of Object.entries(DT.maps[d.zone].points))if(dDist(p,o)<32)s.pins[d.zone+'.'+id]=1;
    }
    if(d.saveIn<=0)d.save();
 };
 d.controls=()=>{
   if(d.zone==='hollow')return Hollow.actions(d);
   let st=d.story.info(),list=(st.actions||[]).map(a=>({...a,act:()=>{d.story.interact(a.id);d.fresh=0}}));
   const near=(id,r=19)=>{const x=dFocus(d.zone,id);return x&&dDist(p,x)<=r&&DT.clear(d.zone,p,x)};
   for (const zone of DORDER.concat('marsh')) {
     if(zone!=='marsh'&&Math.abs(DORDER.indexOf(d.zone)-DORDER.indexOf(zone))!==1)continue;
     if(zone==='marsh'&&d.zone!=='waste')continue;
     const g=dPortal(d.zone,zone);if(near(g,22))list.push({id:g,label:zone==='marsh'?'过北桥':'前往'+DZONE[zone][0],act:()=>d.gate(zone)})
   }
   const add=(id,label,act)=>{if(!list.find(a=>a.label===label))list.push({id,label,act})};
   if(d.zone==='bell'||d.zone==='sun'){
    const guide=Capital.locals(d.zone).filter(n=>near(n,24)||near(Capital.approach(n.kind),9)).sort((a,b)=>dDist(p,a)-dDist(p,b))[0];
    if(guide)add('guide-'+guide.kind,guide.name,()=>host.city(guide.kind));
    const tutor=Capital.tutors(d.zone).filter(n=>near(n,29)||near(Capital.approach(n.kind),9)).sort((a,b)=>dDist(p,a)-dDist(p,b))[0];
    if(tutor)add(tutor.id,tutor.name,()=>host.city(tutor.kind));
    const boat=d.story.residents().find(n=>n.k==='port');
    if(near('port',25)||(boat&&near(boat,23)))add('port','渡船',()=>host.ship())
   }else if(near('herb')||near('camp',24))add('market','补给',()=>host.city('market'));
   if(d.zone==='waste'&&ch.lv>=10&&near(DT.snap('waste',615*1.5,159*1.5),23))add('ferry','乘船去青岚泽',()=>host.marsh());
   if(near('ruins',23)&&ch.lv>=8&&ch.qd.q11)add('ruins','进入遗迹',()=>d.dungeon());
   if(st.gate8&&d.gate8){const opt=d.gate8.action();if(opt)list.unshift(opt)}
   const w=d.wind?.action();if(w)list.unshift(w);
   if(d.events&&list.length<3){const action=d.events.action();if(action)list.push(action)}
   if(d.zone==='waste')Hollow.entry(d,list);
   return list;
 };
 return d
}
