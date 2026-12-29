// 沿用 05 的五人战斗、镇石计时与结算。角色仓库由独立包隔离，重开即丢弃本次记录。
const jadeReset=()=>location.reload();
buildTitle=()=>{};
enterCity=jadeReset;
khPortalHome=()=>{if(G?.tw)jadeReset()};
ksTankTip=kcUrgent=()=>{};
function jadeSwap(){
 const url=new URL(location.href);url.hash=G.player.cls==='mage'?'warrior':'mage';location.replace(url);location.reload()
}
function jadeResume(){uiShow('');PAUSED=false;ACC=0;LAST=performance.now()}
ksShowResult=function(){
 const g=G,k=g.ks,q=g.tw;
 PAUSED=true;
 const record=q.runLog||[],order=record.filter(a=>a.boss).map(a=>a.boss).join('　→　');
 const last=record.find(a=>a.zone===15);
 const detail=last&&last.sup<100?'猰貐倒下时 '+last.sup+'%　随后补了 '+(palaceCount(q)-last.count)+' 组':'三王倒下时已满镇压';
 popup('玄宫解咒','<div class="note">'+order+'<br>清理 '+palaceCount(q)+' 组　镇压 '+k.res.sup/100+'%<br>'+detail+
 '<br>用时 '+ksMMSS(k.res.time)+'　倒地 '+k.deaths+' 次　'+(k.res.inTime?'限时内完成':'超时完成')+
 '<br>本次为独立试玩，重开不保留战绩。</div>',
 [{t:'再探玄宫',big:1,fn:jadeReset},{t:'切换职业',fn:jadeSwap}],'win')
};
function jadeHelp(){
 if(!G?.tw)return;
 const cls=G.player.cls;
 PAUSED=true;HUD.mapBig=false;khReleaseControls();
 popup('黑水玄宫 · 三王试玩',
 '<div class="note">蛊雕在西北，九尾狐在东南，哪位先打都行。宫心可随时穿过，击败两王后点猰貐唤醒它。<br><br>点怪出手，退到断墙后引怪绕行。远行途中遇敌会停步，想合拉就继续点。按 M 或点小地图选位置，推摇杆或按 WASD 可随时接手。<br><br>每组首次清完获得 18%～23% 镇压。击败三王、满镇压且脱战后结算。可先打尾王再补怪。点「基础自动」切换全自动。</div>',
 [{t:'继续探索',big:1,fn:jadeResume},{t:'全宫地图',fn:()=>{jadeResume();HUD.mapBig=true}},
 {t:'重开 · '+(cls==='mage'?'战士':'法师'),fn:jadeSwap},{t:'原职业重开',fn:jadeReset}])
}
async function jadeStart(){
 try{
   await Promise.all([jadeLand.load(),palaceRelics.load()]);
   boot();jadeCharacter(location.hash==='#warrior'?'warrior':'mage');
   if(!ksStart())throw Error('无法建立临时队伍');
   banner('黑水玄宫  ·  玄水宫门','#f3db9b',2.2);HUD.joyTip=0
 }catch(error){
   console.error(error);
   const msg=document.createElement('div');
   msg.style.cssText='position:fixed;inset:0;background:#0c1f23;color:#fff4d3;padding:10vw;z-index:9999';
   msg.textContent='玄宫启动失败 · '+error.message;document.body.appendChild(msg)
 }
}
window.addEventListener('load',jadeStart,{once:true});
