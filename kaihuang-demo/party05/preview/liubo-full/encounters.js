// 全海域共用一张地图。地名用于重整，怪群各自管理仇恨和首次清组计分。
function xiongCanPull(g,e){
 if(!e?.alive||e.reset||e.team!==1||g.state!=='play')return false;
 const q=g.tw,i=e.twIdx,b=q.bossGroups;
 if(i==null)return !!e.combat;
 if(q.beaten[i]||q.packs[i].some(m=>m.alive&&m.reset))return false;
 if(e.kind!=='boss')return true;
 if(q.activeBoss!=null&&q.activeBoss!==i)return false;
 return i!==b[15]||q.beaten[b[7]]&&q.beaten[b[12]]
}

// 团灭与清组可能在同一拍发生。重整之前也调用这里，已登记的怪群不能重刷或再给分。
function seaCheckClears(g){
 const q=g.tw,k=g.tk;
 for(const i of q.loaded){
   if(q.packs[i].some(e=>e.alive))continue;
   q.loaded.delete(i);q.anchors[i]=null;
   if(q.beaten[i])continue;
   q.beaten[i]=true;q.skipped[i]=false;
   const zone=rooms[groups[i][0]].zone,slot=TW_BOSS_STAGE[zone];
   if(slot){
     const boss=DUNGEON.liubo.stages[slot].boss;
     (q.runLog||=[]).push({zone,boss:twBossName('liubo',zone),sup:k.sup/100,
       count:q.beaten.filter((v,j)=>v&&groups[j][3]).length});
     ev(g,{k:'clear',i:slot,boss,last:zone===15?1:0});
     if(q.activeBoss===i)seaSleep(g);
     continue
   }
   const earned=Math.min(KS_NEED-k.sup,groups[i][3]);
   if(earned>0){
     k.sup+=earned;ev(g,{k:'ksSup',v:earned});
     if(k.sup===KS_NEED)ev(g,{k:'ksFull'})
   }
 }
}
;(()=>{
 const pull=engage,blocked=ydPullBlocked,damage=dealDmg,taunt=t2taunt;
 // 只在本图真正打断怒号时触发一次。已经开始的挥击和地面预警不取消。
 const interrupt=tryIntr;
 tryIntr=function(g,u,e){
   const roar=e.bc?.twGuard&&g.tk?.lv>=10&&jadeSightOn(g);
   const hit=interrupt(g,u,e);
   if(hit&&roar)for(const m of g.tw.packs[e.twIdx]){
     if(m===e||!m.alive||!m.combat||m.reset||m.kind==='boss')continue;
     m.autoT=Math.max(m.autoT,1.5);
     for(const a of m.abil)a.t=Math.max(a.t,3)
   }
   return hit
 };
 function tidePoint(e,k){
   const [a,b]=e.xgPath;
   return {x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k}
 }
 twGenerate=function(g){
   const q=g.tw;
   q.where=q.retryRoom??q.where??0;q.retryRoom=null;q.autoRetryAt=0;q.autoRetries??=0;
   q.loaded=new Set();q.packs=groups.map(()=>[]);q.anchors=[];q.reached=q.where;
   q.bossGroups={};q.front=rooms.length-1;q.selectedRoom=null;twDropChain(g);seaSleep(g);
   g.stage.n=rooms[q.where].name;g.tk.wvT=g.stageT;
   twPlaceParty(g,q.where);
   for(const [i,s] of groups.entries()){
     const zone=rooms[s[0]].zone;
     if(TW_BOSS_STAGE[zone])q.bossGroups[zone]=i;
     if(q.beaten[i])continue;
     const first=g.units.length;
     twSpawn(g,i);q.loaded.add(i);
     const pack=q.packs[i]=g.units.slice(first);
     for(const e of pack){
       // 原版首领默认会带起整场，这里只联动本组。
       e.ksOpt=1;
       if(g.tk.lv>=10&&e.twGuard)e.twGuard.opening=e.twGuard.wait;
       if(e.kind==='boss')e.seaDef=e.def;
       if(!s.patrol)continue;
       const [x,y]=s.patrol[0],dx=e.x+SX-x,dy=e.y*KY+SY-y;
       e.xgPath=s.patrol.map(([a,b])=>unproj(a+dx,b+dy));
       // 重整不重置潮时。新生成的巡游从当前水线出发，留下已击杀的个体空位。
       const point=tidePoint(e,liuboTide(g.t));
       e.x=e.px=e.hx=point.x;e.y=e.py=e.hy=point.y
     }
   }
   g.boss=null;g.stage.boss=''
 };
 function denied(g,e,u){
   if(!jadeSightOn(g)||e?.team!==1||e.combat||e.twIdx==null)return false;
   if(!xiongCanPull(g,e))return true;
   // 发射时已核过出手者、目标和视线，行进中的飞弹逐帧验障碍。
   if(g.jadeOpening===e.id)return false;
   // 两王后仍允许横穿鲲背。玩家点着它出手，或者坦克奉命来开，才会惊动鲲。
   if(e.twIdx===g.tw.bossGroups[15]&&(u!==g.player||u.target!==e.id)&&!khLeadSent(g,e,u))return true;
   return !!(u&&u.team===0&&!jadeSight(g,u,e))
 }
 ydPullBlocked=function(g,u,e){return denied(g,e,u)||blocked(g,u,e)};
 t2taunt=function(g,u,e,t){if(!denied(g,e,u))return taunt(g,u,e,t)};
 dealDmg=function(g,u,e,amt,o){return denied(g,e,u)?0:damage(g,u,e,amt,o)};
 engage=function(g,e,u,...args){
   if(!jadeSightOn(g)||e.twIdx==null||e.combat)return pull(g,e,u,...args);
   if(denied(g,e,u))return;
   const q=g.tw,i=e.twIdx;
   pull(g,e,u,...args);
   if(!e.combat)return;
   if(e.kind==='boss')seaWake(g,e);
   q.next=i;q.anchors[i]={x:e.x,y:e.y,out:0};
   for(const m of q.packs[i])if(m.xgPath){m.hx=m.x;m.hy=m.y}
 };
 twMob=function(g,e){
   if(!e.alive||e.combat||e.reset||e.twIdx==null)return;
   const p=g.player,d=dist(p,e),range=e.kind==='boss'?128:Math.min(e.def.aggro||150,155);
   if(p.alive&&e.twIdx!==g.tw.bossGroups[15]&&d<=range&&jadeSight(g,p,e)){
     engage(g,e,p);
     if(e.combat)return
   }
   if(e.xgPath){
     // 潮汐只改巡游目的地。接战时跟随仇恨，脱战先回接战点，再按实际速度追上水线。
     const aim=tidePoint(e,liuboTide(g.t));
     twMove(g,e,...plane(aim),3);
     const speed=Math.min(72,dist(e,aim)*5)/e.spd;
     e.mx*=speed;e.my*=speed
   }else if(d<320&&p.alive)e.face=datan2(p.y-e.y,p.x-e.x)
 };
 function disengage(g,pack){
   const ids=new Set(pack.map(m=>m.id));
   for(const a of g.units)if(a.alive&&ids.has(a.sumBy)){ids.add(a.id);kill(g,a,null)}
   for(const list of [g.proj,g.zones,g.fz,g.traps]){
     for(let i=list.length-1;i>=0;i--){
       const a=list[i];
       if(ids.has(a.s)||ids.has(a.tid))list.splice(i,1)
     }
   }
   if(ids.has(g.intr?.eid))g.intr=null;
   for(const e of pack)if(e.alive){
     mobReset(g,e);e.enr=e.fiveRage=e.stacks=0;e.dmgK=1;
     e.down=e.stun=0;e.act='';e.shield=0;e.bc=null;e.jadeTarget=0;
     if(e.twGuard?.opening!=null){e.twGuard.wait=e.twGuard.opening;e.ksSoftUntil=0}
     if(e.seaDef)e.def=e.seaDef;
     if(e.twHigh)e.twHigh={zone:e.twHigh.zone,round:0,cast:null}
   }
 }
 function rest(g){
   if(g.pull){
     g.five.walk=g.five.order=false;
     g.proj.length=g.zones.length=g.fz.length=g.traps.length=0;
     for(const u of g.party){twResetAI(u);rmBuff(u,'dot');u.stun=0}
   }
   for(const u of g.party)if(!u.alive&&(g.pull||u.deadT>=3)){
     twResetAI(u);u.target=0;u.ai.flee=null;u.stun=0;
     u.alive=true;u.hp=Math.round(u.hpMax*.5);u.buffs.length=0;u.act='';
     twClamp(g,u);u.px=u.x;u.py=u.y
   }
   g.pull=false
 }
 twTick=function(g,dt){
   const q=g.tw,k=g.tk;
   if(g.state!=='play'||k.done)return;
   const where=twRoom(g.player);
   if(where!==q.where){
     q.where=where;g.stage.n=rooms[where].name;
     ev(g,{k:'twEnter',place:g.stage.n});
     if(where>0&&!k.go){
       k.orKey=g.player.flags?.khOrange;k.orCom=g.player.flags?.khOrCom;k.go=true;k.t0=g.t
     }
   }
   twGuardTick(g,dt);twHighTick(g,dt);ksTick(g,dt);
   if(g.state!=='play')return;
   seaCheckClears(g);
   for(const i of q.loaded){
     const pack=q.packs[i],anchor=q.anchors[i],boss=i===q.activeBoss;
     if(!anchor)continue;
     if(pack.some(e=>e.alive&&e.combat)){
       // 短暂失视不清仇恨。整队离开，或首领被拉离驻地过远，持续一段时间才重置。
       const far=g.party.every(u=>!u.alive||dist(u,anchor)>(boss?1050:790))||
         boss&&dist(g.boss,anchor)>880;
       anchor.out=far?anchor.out+dt:0;
       if(anchor.out<1.4)continue
     }
     if(boss)seaSleep(g);
     disengage(g,pack);q.anchors[i]=null
   }
   if(g.units.some(m=>m.team===1&&m.alive&&m.combat))return;
   rest(g);
   if(q.beaten[q.next])q.next=Math.max(0,q.beaten.indexOf(false));
   // 尾王与镇压可以先后完成。合拉还有活怪时继续战斗，最后一次脱战才结算。
   const b=q.bossGroups;
   if(twCleared(g)&&q.beaten[b[7]]&&q.beaten[b[12]]&&q.beaten[b[15]]){
     g.result='win';g.state='ending';g.endIn=2.5;g.cleared=true;ksFinish(g)
   }
 }
})();
