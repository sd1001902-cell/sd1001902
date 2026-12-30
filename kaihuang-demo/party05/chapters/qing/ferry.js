/*QL_FERRY_BEGIN
for(const k of ["function enterCity(after) {","function toTitle() {","function enterField(at, zid) {"])
 hook(k,"if(QFerry.active())return QFerry.leave();");
for(const k of ["function enterArena() {","function enterBg() {","function openDgPick(heroic=false) {","function enterDungeon(id='ruins',heroic=false) {"])
 hook(k,"if(QFerry.active()||G?.ql)return;");
once("回城后再进副本，需要从头开始。","'+(QFerry.active(g)?'回到青岚泽后，再进副本时从未完成的区域继续。':'回城后再进副本，需要从头开始。')+'");
hook('function khMountAvailable(g) {',"if(QFerry.active(g))return false;");
hook('function chatDown(p) {',"if(QFerry.active())return false;");
hook('function drawChatHud(c, G) {',"if(QFerry.active())return;");
hook('function showResult() {',"if(QFerry.active())return QFerry.result();");
hook('function onDown(e) {',"if(QFerry.active()&&live()&&QFerry.menu(e))return;");
hook('function metaEvents() {',"if(QFerry.active())QFerry.checkpoint();");
hook('function popup(title, html, btns, cls) {',"if(QFerry.active())btns=btns.map(b=>b.t==='放弃回城'?{...b,t:'回青岚泽'}:b)");
QL_FERRY_END*/
const QFerry=(()=>{
 const active=(g=G)=>!!g?.qlFerry;
 function checkpoint(){
   QL.state.clock+=TICK;
   if(!G.ev.some(e=>e.k==='clear'&&e.boss))return;
   // 只有打掉首领才记，和战利品写进同一份存档。沿用老存档的数：2 打掉一个，4 前两个都打掉；ferryAt 是先打掉的那个（没写就是毕方）。
   const [fire,birds,last]=twLevelBosses(G),n=last.done?0:fire.done+birds.done;
   QL.state.ferry=n*2;QL.state.ferryAt=n===1&&birds.done?12:0;
   QL.state.ferryTime=n?G.ferryStart+G.t:0
 }
 function enter(){
   if(!G?.ql||!CH||QL.locked())return;
   if(CH.lv<DUNGEON.xiong.min){toast('凶水泽 18 级开放');return}
   QL.cancel();QL.save();
   if(CH.khLoot?.length)return khRunLoot(()=>{
     if(QL.state.ferry)return enter();
     QL.close();toast('九婴战利品已结算')
   });
   resetPlay();
   const g=G=newDungeon(charStats(CH),'xiong',Date.now()&0xfffffff,{});
   g.qlFerry=true;
   const from=QL.state.ferry|0;
   g.ferryStart=from?Number(QL.state.ferryTime)||0:0;
   // 老存档里打到一半的也接得上：1 是只清了门口小怪，从头走；2、3 是毕方已经打掉；4 是只剩九婴。
   if(from>1)twLevelResume(g,from>=4?[7,12]:[QL.state.ferryAt===12?12:7]);
   twLevelTeach(g);
   g.bar=CH.bar;khMountSync(g,CH);hudLayout();g.ev.length=0;
   afterStage();hudMeta();HUD.joyTip=0;khBeginControls();uiShow('');
   khSetMode(2);LAST=performance.now();
   return g
 }
 function leave(){
   if(!active())return;
   if(CH.khLoot?.length){PEND=null;return khRunLoot(leave)}
   const s=QL.state;
   QL.save();QL.setup(s.id,{x:s.x,y:s.y});
   toast('已回到青岚泽'+(s.ferry?' · 再次进入可接续进度':''))
 }
 function menu(e){
   const p=toLog(e),b=HUD.menu;
   if(G.state!=='play'||PEND||HUD.mapBig||!b||Math.hypot(p.x-b.x,p.y-b.y)>b.r+10)return false;
   e.preventDefault();PAUSED=true;khReleaseControls();
   KhPlate.page('凶水泽 · '+G.stage.n,{view:1,cap:G.stage.n,seal:'歇脚'},'<div class="plLine">首领<em>'+twLevelBosses(G).filter(b=>b.done).length+' / 3</em></div><div class="note">打掉的首领不会回来，回到青岚泽后可以接着打剩下的，已分配的战利品保留。左侧可切换自动战斗。</div>',[
     {t:'继续战斗',big:1,fn:()=>{PAUSED=false;ACC=0;uiShow('')}},
     {t:'角色与背包',fn:()=>openMenu('bag')},
     {t:'回青岚泽',fn:leave}
   ]);
   return true
 }
 function result(){
   PAUSED=true;QL.save();sfx('win');const time=G.ferryStart+G.t;
   KhPlate.page('凶水泽 · 九婴伏诛',{bg:'dg-xiong',mob:raidBosses('xiong').pop(),cap:'九婴伏诛',seal:'通关'},'<div class="note ok">全队五人走出了凶水潭。</div><div class="plLine">耗时 '+Math.floor(time/60)+' 分 '+Math.floor(time%60)+' 秒<em>+40 金币</em></div>'+
     pbGains(G.khGains)+khFiveLootSummary(G.five)+khMeterReport(G),[{t:'回青岚泽',big:1,fn:leave}],'win')
 }
 return {active,enter,checkpoint,menu,result,leave}
})();
