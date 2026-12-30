// 复用石庭的小队仇恨、脱战、镇压和原引擎战斗，只让两支巡游的目标随潮变化。
;(()=>{
 const idle=twMob,tick=twTick;
 twMob=function(g,e){
   if(!e.xgPath)return idle(g,e);
   if(!e.alive||e.combat||e.reset)return;
   const p=g.player;
   if(p.alive&&dist(p,e)<=Math.min(e.def.aggro||150,155)&&jadeSight(g,p,e)){
     engage(g,e,p);
     if(e.combat)return
   }
   // 只调整目的地。接战中的怪不会被潮水搬走，脱战后再从当前位置沿路追上水线。
   const [low,high]=e.xgPath,k=liuboTide(g.t);
   const aim={x:low.x+(high.x-low.x)*k,y:low.y+(high.y-low.y)*k};
   twMove(g,e,...plane(aim),3);
   const speed=Math.min(72,dist(e,aim)*5)/e.spd;
   e.mx*=speed;e.my*=speed;
 };
 twTick=function(g,dt){
   tick(g,dt);
   if(g.state!=='play'||g.pull||g.tw.ready||g.tk.sup<KS_NEED)return;
   g.tw.ready=true;
   khSetMode(1);
   if(typeof jadeComplete==='function')jadeComplete(g);
 }
})();
function liuboFinish(g){
 if(g.state!=='play'||g.pull||!g.tw.ready||g.tk.sup<KS_NEED)return false;
 g.result='win';g.state='ending';g.endIn=1.5;g.cleared=true;
 ksFinish(g);
 return true
}