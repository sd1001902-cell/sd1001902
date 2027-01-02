// 黑水玄宫全景。地标只负责地图和重整，接战、撤离、镇压均以怪群自身为准。
function xiongCanPull(g,e){
 if(!e?.alive||e.reset||e.team!==1||g.state!=='play')return false;
 const q=g.tw,i=e.twIdx,b=q.bossGroups;
 if(i==null)return !!e.combat;
 if(q.beaten[i]||q.packs[i].some(m=>m.alive&&m.reset))return false;
 if(e.kind!=='boss')return true;
 if(q.activeBoss!=null&&q.activeBoss!==i)return false;
 return i!==b[15]||q.beaten[b[7]]&&q.beaten[b[12]]
}

// 队伍全灭与整组击杀可能发生在同一拍。重整前也要登记该组，不能重刷或重复给分。
function palaceCheckClears(g){
 const q=g.tw,k=g.tk;
 for(const i of q.loaded){
   const pack=q.packs[i];
   if(pack.some(m=>m.alive))continue;
   q.loaded.delete(i);
   if(q.beaten[i])continue;
   q.beaten[i]=true;q.skipped[i]=false;
   const zone=rooms[groups[i][0]].zone,slot=TW_BOSS_STAGE[zone];
   if(slot){
     const boss=DUNGEON.xuangong.stages[slot].boss;
     (q.runLog||=[]).push({zone,boss:twBossName('xuangong',zone),sup:k.sup/100,
       count:q.beaten.filter((v,j)=>v&&groups[j][3]).length});
     // clear 只登记本场首领。整趟结果和限时提示仅由脱战后的 ksDone 发出。
     ev(g,{k:'clear',i:slot,boss,last:zone===15?1:0});
     if(q.activeBoss===i)palaceSleep(g);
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
 twGenerate=function(g){
   const q=g.tw;
   q.where=q.retryRoom??q.where??0;q.retryRoom=null;q.autoRetryAt=0;q.track=q.defer=q.approachId=null;
   q.loaded=new Set();q.packs=groups.map(()=>[]);q.anchors=[];q.reached=q.where;
   q.bossGroups={};q.front=rooms.length-1;q.selectedRoom=null;twDropChain(g);palaceSleep(g);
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
       // 原版的首领默认联动全场，开放地图只允许同一怪群联动。
       e.ksOpt=1;
       if(e.kind==='boss')e.palaceDef=e.def;
       if(!s.patrol)continue;
       const [x,y]=s.patrol[0],dx=e.x-(x-SX),dy=e.y-(y-SY)/KY;
       e.xgPath=s.patrol.map(([a,b])=>unproj(a+dx,b+dy*KY));
       e.xgNode=1;e.xgDirection=1
     }
   }
   g.boss=null;g.stage.boss=''
 };
 function denied(g,e,u){
   if(!jadeSightOn(g)||e?.team!==1||e.combat||e.twIdx==null)return false;
   if(!xiongCanPull(g,e))return true;
   if(g.jadeOpening===e.id)return false;
   // 宫心始终通行。两王后要玩家点着它出手，或者坦克奉命来开，路过、溅射和别的队友都不会唤醒猰貐。
   if(e.twIdx===g.tw.bossGroups[15]&&(u!==g.player||u.target!==e.id)&&!khLeadSent(g,e,u))return true;
   return !!(u&&u.team===0&&!jadeSight(g,u,e))
 }
 ydPullBlocked=function(g,u,e){return denied(g,e,u)||blocked(g,u,e)};
 t2taunt=function(g,u,e,t){if(!denied(g,e,u))return taunt(g,u,e,t)};
 dealDmg=function(g,u,e,amt,o){
   if(denied(g,e,u))return 0;
   return damage(g,u,e,amt,o)
 };
 engage=function(g,e,u,...args){
   if(!jadeSightOn(g)||e.twIdx==null||e.combat)return pull(g,e,u,...args);
   if(denied(g,e,u))return;
   const q=g.tw,i=e.twIdx;
   pull(g,e,u,...args);
   if(!e.combat)return;
   if(e.kind==='boss')palaceWake(g,e);
   q.next=i;
   q.anchors[i]={x:e.x,y:e.y,out:0};
   for(const m of q.packs[i])if(m.xgPath){m.hx=m.x;m.hy=m.y}
 };
 twMob=function(g,e){
   if(!e.alive||e.combat||e.reset||e.twIdx==null)return;
   const p=g.player,d=dist(p,e),boss=e.kind==='boss';
   if(p.alive&&e.twIdx!==g.tw.bossGroups[15]&&d<=(boss?128:groups[e.twIdx].alert??Math.min(e.def.aggro||150,155))&&jadeSight(g,p,e)){
     engage(g,e,p);
     if(e.combat)return
   }
   if(e.xgPath){
     const path=e.xgPath;
     if(dist(e,path[e.xgNode])<12){
       if(e.xgNode===0||e.xgNode===path.length-1)e.xgDirection*=-1;
       e.xgNode+=e.xgDirection
     }
     twMove(g,e,...plane(path[e.xgNode]),6);
     const k=72/e.spd;e.mx*=k;e.my*=k
   }else if(d<320&&p.alive)e.face=datan2(p.y-e.y,p.x-e.x)
 };
 function disengage(g,pack){
   const ids=new Set(pack.map(m=>m.id));
   for(const a of g.units){
     if(ids.has(a.m4of))ids.add(a.id);
     if(a.alive&&ids.has(a.sumBy)){ids.add(a.id);kill(g,a,null)}
   }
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
     if(e.palaceDef)e.def=e.palaceDef;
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
   palaceCheckClears(g);
   for(const i of q.loaded){
     const pack=q.packs[i],anchor=q.anchors[i],boss=i===q.activeBoss;
     if(!anchor)continue;
     if(pack.some(e=>e.alive&&e.combat)){
       // 小怪整队撤离才脱战。首领被拉得太远也会自行退回驻地，不封锁任何地形。
       const far=g.party.every(u=>!u.alive||dist(u,anchor)>(boss?1050:790))||
         boss&&dist(g.boss,anchor)>880;
       anchor.out=far?anchor.out+dt:0;
       if(anchor.out<1.4)continue;
     }
     disengage(g,pack);q.anchors[i]=null;
     if(boss)palaceSleep(g)
   }
   if(g.units.some(m=>m.team===1&&m.alive&&m.combat))return;
   rest(g);
   if(q.beaten[q.next])q.next=Math.max(0,q.beaten.indexOf(false));
   // 即便尾王已倒，仍可折返补怪。三王、满分、脱战全满足时才停表与支付。
   const b=q.bossGroups;
   if(twCleared(g)&&q.beaten[b[7]]&&q.beaten[b[12]]&&q.beaten[b[15]]){
     g.result='win';g.state='ending';g.endIn=2.5;g.cleared=true;ksFinish(g)
   }
 }
})();
