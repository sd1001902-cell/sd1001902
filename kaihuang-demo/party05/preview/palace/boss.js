// 药坛、幻殿都是寻路地图上的真实地标。石础、巫像和战斗同时取原关卡的相对坐标。
function palaceMarks(zone){
 const site=zone===15?palaceSites.altar:palaceSites.fox;
 const {x,y}=unproj(...xiongXY(...site));
 const s=DUNGEON.xuangong.stages[TW_BOSS_STAGE[zone]];
 return (s.foxAt||s.wu).map(([dx,dy])=>[x+dx,y+dy])
}
function palaceWake(g,e){
 const q=g.tw,i=e.twIdx,[room,x,y]=groups[i],zone=rooms[room].zone;
 const s=DUNGEON.xuangong.stages[TW_BOSS_STAGE[zone]];
 q.activeBoss=i;
 q.arena={...unproj(x,y),id:e.id,w:s.w||1160,h:s.h||800};
 g.boss=e;g.stage.boss=e.mob;
 if(zone===12)g.stage.foxAt=palaceMarks(zone);
 if(zone===15)g.stage.wu=palaceMarks(zone);
 mech4Stage(g)
}
function palaceSleep(g){
 if(g.m4&&g.boss)mech4Reset(g,g.boss);
 twRealmClear(g);
 g.tw.activeBoss=null;g.boss=null;g.stage.boss=''
}
;(()=>{
 // 秘境原版在预载时立即绑定机制并启用支路增减员。全宫仅由接战中的首领持有机制。
 const spawn=twRealmSpawn,mob=twRealmMob,init=mech4Stage,read=jadeRead;
 twRealmSpawn=function(g,...args){if(!jadeSightOn(g))return spawn(g,...args)};
 twRealmMob=function(g,...args){if(!jadeSightOn(g))return mob(g,...args)};
 mech4Stage=function(g){
   if(!jadeSightOn(g))return init(g);
   const encounter={units:g.boss?[g.boss]:[]};
   init(encounter);g.m4=encounter.m4
 };
 // 媚眼沿用原版打断分工，读条途中退到墙后也能躲掉。
 jadeRead=function(g,e,c){
   if(c?.id!=='m4charm'||!jadeSightOn(g))return read(g,e,c);
   if(jadeAllowed(g,e,g.byId[c.tid]))return true;
   if(g.intr?.eid===e.id)g.intr=null;
   e.bc=null;e.act='';return false
 }
})();

// 团灭先保留已经取得的击杀和罚时。试玩自动重整最多两次，之后交回原版面板。
function palaceAutoWipe(g,event){
 if(!jadeSightOn(g))return false;
 palaceCheckClears(g);
 const q=g.tw;
 if(event.retreat||!g.auto||g.manual||q.autoRetries>=2)return false;
 q.autoRetryAt=g.t+3;
 banner('全队倒地 · 3 秒后原地标重整','#ffce92',2.8);
 return true
}
function palaceRetryTick(g){
 const q=g.tw;
 if(!q?.autoRetryAt||g.t+1e-7<q.autoRetryAt)return;
 q.autoRetryAt=0;
 if(!g.auto||g.manual){PEND={t:0,fn:showWipe};return}
 q.autoRetries=(q.autoRetries||0)+1;
 khRegroup()
}
// 原秘境弹窗会写「放弃掉层」，独立试玩只重开本地角色。
ksWipe=function(){
 const g=G,q=g.tw,k=g.tk;
 PAUSED=true;sfx('lose');
 const text=q.autoRetries>=2&&g.auto?'本趟已自动重整两次。':'';
 const wins=Object.values(q.bossGroups).filter(i=>q.beaten[i]).length;
 ksResultPopup(g,'全队倒地 · '+g.stage.n,
   '<div class="note">'+text+'首领 '+wins+'/3　镇压 '+Math.floor(k.sup/100)+'%<br>'+
   '本区重整保留击杀、镇压和倒地罚时。重新入宫会清空本趟试玩进度。</div>'+ksReportView(g,false),
   [{t:'本区重整',big:1,fn:khRegroup},{t:'重新入宫',fn:()=>jadeReset()}],'lose')
};
