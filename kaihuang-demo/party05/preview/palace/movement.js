// 沿用石庭的点地、回拉、摇杆和施法。全宫只在全自动空闲时另选下一个目标。
;(()=>{
 const manualTarget=jadeBestTarget,guide=twGuide,pick=xiongTarget,stop=xiongStop;
 xiongStop=function(g){
   stop(g);
   g.tw.track=g.tw.defer=g.tw.approachId=null
 };
 // 收队与玩家接管分开。看得见敌人的近处走位，仍让队友躲圈、治疗、挡药和拉开桎梏。
 // 退到墙后或拉出交战距离才收队。小怪战点地后撤沿用石庭原有的守角指令。
 const input=khFiveInput,covering=jadeCovering;
 function retreat(g,at){
   const boss=g.boss;
   if(boss?.combat)return dist(at,boss)>880||!jadeSight(g,at,boss);
   return !g.units.some(e=>e.team===1&&e.alive&&e.combat&&!e.reset&&
     dist(at,e)-e.r<=480&&jadeSight(g,at,e))
 }
 khFiveInput=function(g){
   const q=g.tw,old=q.cover,until=old?.until;
   input(g);
   if(!q.cover)return;
   // 技能、切目标或喝药不能无限续期。摇杆每拍重算，点地则看指定落脚点。
   if(q.cover===old&&Number.isFinite(until))q.cover.until=until;
   if(q.cover!==old)q.cover.rally=retreat(g,g.player);
   else if(q.cover.rally==null&&g.boss&&q.destination)
     q.cover.rally=retreat(g,unproj(q.cover.x,q.cover.y))
 };
 jadeCovering=function(g){return covering(g)&&g.tw.cover?.rally!==false};
 // 脱战点远处的怪，途中被截就先停下。已在战斗里再次指定目标，允许继续合拉。
 xiongTarget=function(e){
   pick(e);
   if(e&&G.tw.aim===e.id)G.tw.approachId=G.pull?null:e.id
 };
 // 最后一个可见直段才可以扣射程，拐角前隔墙的距离必须实际走过。
 function approach(from,e,reach){
   const line=xiongRoute(...from,...plane(e));
   if(line.length<2)return null;
   let walk=0,stop=from;
   for(let j=1;j<line.length;j++){
     const [x,y]=line[j-1],[X,Y]=line[j];
     const d=Math.hypot(X-x,(Y-y)/KY);
     if(j===line.length-1){
       const last=Math.max(0,d-reach-e.r),k=d?last/d:0;
       stop=[x+k*(X-x),y+k*(Y-y)];
       walk+=last
     }else walk+=d
   }
   return {e,walk,stop}
 }
 jadeBestTarget=function(g,limit=Infinity){
   // 空格点选仍按近处可出手的对象，满镇压也能主动拉怪。
   if(Number.isFinite(limit))return manualTarget(g,limit);
   const q=g.tw,p=g.player,from=plane(p),reach=jadePullRange(p),need=g.ks.sup<KS_NEED;
   const bosses=[],mobs=[];
   for(const pack of q.packs)for(const e of pack){
     if(e.combat||!xiongCanPull(g,e)||q.defer&&q.defer.group===e.twIdx&&q.defer.until>g.t)continue;
     if(!need&&e.kind!=='boss')continue;
     const gap=dist(p,e);
     (e.kind==='boss'?bosses:mobs).push({e,gap,lower:Math.max(0,gap-reach-e.r)})
   }
   // 直距只用作下界，避免每次选怪都搜索整张地图。
   const closer=(a,b)=>a.gap-b.gap;
   let goal=null;
   for(const {e,lower} of bosses.sort(closer)){
     if(goal&&lower>=goal.walk)continue;
     const route=approach(from,e,reach);
     if(route&&(!goal||route.walk<goal.walk))goal=route
   }
   if(!need)return goal?.e;
   // 先比较绕至可出手位置再去首领会多走多远。沿途清组，不为凑分跑远。
   // 三王已倒则撤掉方向约束，从队伍当前脚下就近补足。
   const budget=goal?clamp(goal.walk*.3+160,200,750):Infinity;
   let best=null,cost=Infinity;
   for(const {e,gap,lower} of mobs.sort(closer)){
     if(lower>=cost||goal&&lower>goal.walk+budget)continue;
     const route=approach(from,e,reach);
     if(!route)continue;
     let score=route.walk+gap*.025;
     if(score>=cost)continue;
     if(goal){
       const tail=dist(unproj(...route.stop),goal.e)-reach-goal.e.r;
       if(route.walk+Math.max(0,tail)>goal.walk+budget)continue;
       const onward=approach(route.stop,goal.e,reach);
       if(!onward)continue;
       const extra=Math.max(0,route.walk+onward.walk-goal.walk);
       if(extra>budget)continue;
       score+=extra*1.25
     }
     if(score<cost){best=e;cost=score}
   }
   return best||goal?.e
 };
 // 巡逻远离原拦截点时重新估算代价。手动点怪始终保留玩家指定对象。
 twGuide=function(g,u){
   if(u===g.player){
     const q=g.tw,aim=g.byId[q.aim],e=g.byId[q.autoAim];
     if(q.aim&&(!aim||g.pull&&(q.approachId===q.aim||q.autoAim))){
       if(!aim?.combat&&u.target===q.aim){
         u.target=nearestEnemy(g,u,true)?.id||0;u.pick=0;u.chase=null
       }
       q.aim=q.autoAim=q.approachId=null
     }
     if(!e||!g.auto||g.pull||g.manual||HUD.mapBig||u.cast||u.stun>0||!xiongCanPull(g,e)){
       q.track=null
     }else{
       const t=q.track;
       if(!t||t.id!==e.id)q.track={id:e.id,x:u.x,y:u.y,moved:g.t,at:{x:e.x,y:e.y}};
       else if(dist(e,t.at)>235||g.t-t.moved>3){
         if(g.t-t.moved>3)q.defer={group:e.twIdx,until:g.t+5};
         q.aim=q.autoAim=q.track=null
       }else if(dist(u,t)>25){t.x=u.x;t.y=u.y;t.moved=g.t}
     }
   }
   return guide(g,u)
 }
})();
