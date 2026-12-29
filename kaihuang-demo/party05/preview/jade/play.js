// 与正式游戏隔离，刷新就能用同一队伍再试一趟。
const jadeReset=()=>location.reload();
buildTitle=()=>{};
enterCity=jadeReset;
khPortalHome=()=>{if(G?.tw)jadeReset()};
ksTankTip=kcUrgent=()=>{};
ksShowResult=function(){
 const g=G,k=g.ks;
 PAUSED=true;
 popup('石庭重归宁静','<div class="note">清理 '+g.tw.beaten.filter(Boolean).length+' 组　镇压 100%<br>用时 '+ksMMSS(k.res.time)+'　倒地 '+k.deaths+' 次<br>本趟为独立试玩，离开后不保留战绩。</div>',
  [{t:'再探石庭',big:1,fn:jadeReset},{t:'切换职业',fn:jadeSwap}],'win')
};
function jadeSwap(){
 const url=new URL(location.href);url.hash=G.player.cls==='mage'?'warrior':'mage';location.replace(url);location.reload()
}
function jadeResume(){uiShow('');PAUSED=false;ACC=0;LAST=performance.now()}
function jadeHelp(){
 if(!G?.tw)return;
 const cls=G.player.cls;
 PAUSED=true;HUD.mapBig=false;khReleaseControls();
 popup('漆玉石庭 · 试玩',
 '<div class="note">点地面、左侧摇杆或 WASD 移动。点怪出手。<br>试试在长墙下端引化蛇，退回墙背让它绕过来。<br>浅渠有黑水鼍巡逻，往东多走几步可以连拉。<br><br>点左侧自动按钮切到全自动，会自行寻找余下怪群。<br>按 M 或点小地图选择落脚点，摇杆可随时接管。<br>本次只开放石庭，清完五组结算。刷新重新开始。</div>',
 [{t:'继续探索',big:1,fn:jadeResume},{t:'地图',fn:()=>{jadeResume();HUD.mapBig=true}},
 {t:'重开 · '+(cls==='mage'?'战士':'法师'),fn:jadeSwap},{t:'原职业重开',fn:jadeReset}])
}
async function jadeStart(){
 try{
   await jadeLand.load();
   boot();jadeCharacter(location.hash==='#warrior'?'warrior':'mage');
   if(!ksStart())throw Error('无法建立临时队伍');
   banner('黑水玄宫  ·  漆玉石庭','#f3db9b',2.2);
   HUD.joyTip=0
 }catch(error){
   console.error(error);
   const msg=document.createElement('div');
   msg.style.cssText='position:fixed;inset:0;background:#0c1f23;color:#fff4d3;padding:10vw;z-index:9999';
   msg.textContent='石庭启动失败 · '+error.message;document.body.appendChild(msg)
 }
}
window.addEventListener('load',jadeStart,{once:true});
