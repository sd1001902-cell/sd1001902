// 同一片海只绑定接战中的首领。鲲的出生点在原场地中心以北 120，潮心在中心以北 40。
// 只做一次平移，战斗时首领移动或地表潮汐变化都不带走潮心。
function seaWake(g,e){
 const i=e.twIdx,zone=rooms[groups[i][0]].zone,s=DUNGEON.liubo.stages[TW_BOSS_STAGE[zone]];
 const x=e.hx,y=e.hy;
 g.tw.activeBoss=i;
 g.tw.arena={x,y,id:e.id,w:s.w||1160,h:s.h||800};
 g.boss=e;g.stage.boss=e.mob;
 if(s.tideAt){
   const [,bx,by]=s.mobs.find(([id])=>id===e.mob);
   g.stage.tideAt=[x+s.tideAt[0]-bx,y+s.tideAt[1]-by]
 }
 mech5Stage(g)
}
function seaSleep(g){
 const e=g.boss;
 if(e&&g.m5){
   mech5Reset(g,e);
   delete e.m5t;
   e.tideN=e.boneN=e.foamN=e.ksKunN=e.ksKunFirst=0;
   g.ks.kunT=0;
   if(e.twHigh)e.twHigh.cast=null;
   for(const p of g.party)rmBuff(p,'slow',e.id)
 }
 twRealmClear(g);
 g.tw.activeBoss=null;g.boss=null;g.stage.boss=''
}
// 原版给潮墙留出两码的判定余量。头顶提示、回圈箭头和伤害完全共用。
function seaOutside(m,p,r){return len2(p.x-m.cx,p.y-m.cy)>r+2}

// 船舷不截住已落在队员脚下的潮墙和潮印。大泡则要从船舷旁绕行，不能隔墙困人。
function seaFoamStep(g,b,v,speed,dt){
 const {tx,ty}=twStep(g,...plane(b),...plane(v),0);
 const p=unproj(tx,ty),dx=p.x-b.x,dy=p.y-b.y,d=len2(dx,dy);
 if(!d)return;
 const k=Math.min(1,speed*dt/d);
 b.x+=dx*k;b.y+=dy*k;b.face=datan2(dy,dx);clampB(g,b)
}
;(()=>{
 const spawn=twRealmSpawn,mob=twRealmMob,init=mech5Stage,spots=m5MarkSpots;
 twRealmSpawn=function(g,...a){if(!jadeSightOn(g))return spawn(g,...a)};
 twRealmMob=function(g,...a){if(!jadeSightOn(g))return mob(g,...a)};
 mech5Stage=function(g){
   if(!jadeSightOn(g))return init(g);
   const active={stage:g.stage,units:g.boss?[g.boss]:[]};
   init(active);g.m5=active.m5
 };
 // 把鲲拉得很远时，原版两处潮印投影可能挤在同一侧。保留同色跟随手动玩家，
 // 但玩家在墙外时只跟到安全区内。队友与绘制都调用此函数。
 m5MarkSpots=function(g,mark){
   const a=spots(g,mark),r=m5Water(g);
   if(!r||!jadeSightOn(g))return a;
   const {cx,cy}=g.m5,lim=r-50;
   const point=(dx,dy,d)=>({x:cx+dx*lim/d,y:cy+dy*lim/d,r:14});
   for(const [i,p] of a.entries()){
     const dx=p.x-cx,dy=p.y-cy,d=len2(dx,dy);
     if(d>lim)a[i]=point(dx,dy,d)
   }
   if(dist(a[0],a[1])<mark.a.r+60){
     const c=mark.col[g.player.id]||0,p=a[c],dx=p.x-cx,dy=p.y-cy,d=len2(dx,dy);
     const dir=d?point(dx,dy,d):point(1,0,1);
     if(d+lim<mark.a.r+60)a[c]=dir;
     a[1-c]=point(cx-dir.x,cy-dir.y,lim)
   }
   return a
 }
})();

// 击杀和最后一人阵亡可能同拍。先保存战果、撤掉本场机制，再决定是否自动重整。
function seaAutoWipe(g,event){
 if(!jadeSightOn(g))return false;
 seaCheckClears(g);
 if(g.boss){
   const boss=g.boss;
   seaSleep(g);mobReset(g,boss);
   for(const u of g.units)if(u.alive&&u.sumBy===boss.id)m5Vanish(u)
 }
 g.proj.length=g.zones.length=g.fz.length=g.traps.length=0;
 const q=g.tw;
 if(event.retreat||!g.auto||g.manual||q.autoRetries>=2)return false;
 q.autoRetryAt=g.t+3;
 banner('全队倒地 · 3 秒后在本区重整','#ffce92',2.8);
 return true
}
function seaRetryTick(g){
 const q=g.tw;
 if(!q?.autoRetryAt||g.t+1e-7<q.autoRetryAt)return;
 q.autoRetryAt=0;
 if(!g.auto||g.manual){PEND={t:0,fn:showWipe};return}
 q.autoRetries=(q.autoRetries||0)+1;
 khRegroup()
}
ksWipe=function(){
 const g=G,q=g.tw,k=g.ks;
 PAUSED=true;sfx('lose');
 const text=q.autoRetries>=2&&g.auto?'本趟已自动重整两次。':'';
 const wins=Object.values(q.bossGroups).filter(i=>q.beaten[i]).length;
 ksResultPopup(g,'全队倒地 · '+g.stage.n,
   '<div class="note">'+text+'首领 '+wins+'/3　镇压 '+Math.floor(k.sup/100)+'%<br>'+
   '本区重整保留击杀、镇压和倒地罚时。重新入海会清空本趟试玩进度。</div>'+ksReportView(g,false),
   [{t:'本区重整',big:1,fn:khRegroup},{t:'重新入海',fn:()=>jadeReset()}],'lose')
};
