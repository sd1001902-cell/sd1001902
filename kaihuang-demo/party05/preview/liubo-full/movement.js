// 保留点怪、后撤与摇杆接手。空闲的全自动才选新目标，战中续点允许合拉。
;(()=>{
 const manualTarget=jadeBestTarget,guide=twGuide,pick=xiongTarget,stop=xiongStop;
 xiongStop=function(g){
   stop(g);g.tw.track=g.tw.defer=g.tw.approachId=null
 };
 // 在可接战范围内躲撞潮、分潮印不能命令全队收拢。保留点地守角和退到船舷后的收队。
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
 xiongTarget=function(e){
   pick(e);
   if(e&&G.tw.aim===e.id)G.tw.approachId=G.pull?null:e.id
 };
 // 只在跨过最后一个拐角、看得见目标后扣射程，船舷另一侧的直线距离不算可出手。
 function approach(from,e,reach){
   const path=xiongRoute(...from,...plane(e));
   if(path.length<2)return null;
   let walk=0;
   for(let j=1;j<path.length;j++){
     const [x,y]=path[j-1],[X,Y]=path[j],d=Math.hypot(X-x,(Y-y)/KY);
     if(j===path.length-1){
       const last=Math.max(0,d-reach-e.r),k=d?last/d:0;
       return {e,walk:walk+last,stop:[x+k*(X-x),y+k*(Y-y)]}
     }
     walk+=d
   }
 }
 jadeBestTarget=function(g,limit=Infinity){
   if(Number.isFinite(limit))return manualTarget(g,limit);
   const q=g.tw,p=g.player,from=plane(p),reach=jadePullRange(p),need=g.tk.sup<KS_NEED;
   const bosses=[],mobs=[];
   for(const pack of q.packs)for(const e of pack){
     if(e.combat||!xiongCanPull(g,e)||q.defer?.group===e.twIdx&&q.defer.until>g.t)continue;
     if(!need&&e.kind!=='boss')continue;
     const gap=dist(p,e);
     (e.kind==='boss'?bosses:mobs).push({e,gap,lower:Math.max(0,gap-reach-e.r)})
   }
   // 直距是寻路下界。先选当前可达的近王，沿途顺手清组，够分便不再主动找小怪。
   const closer=(a,b)=>a.lower-b.lower||a.gap-b.gap;
   let goal=null;
   for(const {e,lower} of bosses.sort(closer)){
     if(goal&&lower>=goal.walk)break;
     const route=approach(from,e,reach);
     if(route&&(!goal||route.walk<goal.walk))goal=route
   }
   if(!need)return goal?.e;
   // 三王已倒时撤掉方向约束，就近补足。两群都在射程内时优先能直接补满的一群。
   const budget=goal?clamp(goal.walk*.3+160,200,750):Infinity;
   let best=null,cost=Infinity;
   for(const {e,gap,lower} of mobs.sort(closer)){
     if(lower>=cost||goal&&lower>goal.walk+budget)break;
     const route=approach(from,e,reach);
     if(!route)continue;
     let score=route.walk+gap*.025;
     if(goal){
       const tail=dist(unproj(...route.stop),goal.e)-reach-goal.e.r;
       if(route.walk+Math.max(0,tail)>goal.walk+budget)continue;
       const onward=approach(route.stop,goal.e,reach);
       if(!onward)continue;
       const extra=Math.max(0,route.walk+onward.walk-goal.walk);
       if(extra>budget)continue;
       score+=extra*1.25
     }else if(KS_NEED-g.tk.sup<=2200&&g.tk.sup+groups[e.twIdx][3]<KS_NEED)score+=reach;
     if(score<cost){best=e;cost=score}
   }
   return best||goal?.e
 };
 twGuide=function(g,u){
   if(u===g.player){
     const q=g.tw,aim=g.byId[q.aim],e=g.byId[q.autoAim];
     // 脱战点远处目标，途中被截就先清眼前一组。已在战斗中再次点怪则允许接着拉。
     if(q.aim&&(!aim||g.pull&&(q.approachId===q.aim||q.autoAim))){
       if(!aim?.combat&&u.target===q.aim){
         u.target=nearestEnemy(g,u,true)?.id||0;u.pick=0;u.chase=null
       }
       q.aim=q.autoAim=q.approachId=null
     }
     if(!e||!g.auto||g.pull||g.manual||HUD.mapBig||u.cast||u.stun>0||!xiongCanPull(g,e)){
       q.track=null
     }else{
       // 巡游离开原拦截点时重新估价。卡住则暂时换一组，手动指定目标不受影响。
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
