// 独立内存队伍，不接触正式存档。
const jadeReset=()=>location.reload();
buildTitle=()=>{};
enterCity=jadeReset;
khPortalHome=()=>{if(G?.tw)jadeReset()};
ksTankTip=kcUrgent=()=>{};
function jadeResume(){uiShow('');PAUSED=false;ACC=0;LAST=performance.now()}
function jadeSwap(){
 const url=new URL(location.href);url.hash=G.player.cls==='mage'?'warrior':'mage';location.replace(url);location.reload()
}
function jadeComplete(g){
 PAUSED=true;HUD.mapBig=false;khReleaseControls();
 popup('潮滩已平定','<div class="note">清理 '+g.tw.beaten.filter(Boolean).length+' 组　镇压 100%<br>用时 '+ksMMSS(ksTime(g))+'　倒地 '+g.tk.deaths+' 次<br>可留在海湾继续探索，或结束本次试玩。</div>',
 [{t:'继续探索',big:1,fn:jadeResume},{t:'结算',fn:()=>{jadeResume();liuboFinish(g)}}],'win')
}
ksShowResult=function(){
 const g=G,k=g.tk;PAUSED=true;
 popup('海湾重归宁静','<div class="note">清理 '+g.tw.beaten.filter(Boolean).length+' 组　镇压 100%<br>用时 '+ksMMSS(k.res.time)+'　倒地 '+k.deaths+' 次<br>这是独立试玩，离开后不保留战绩。</div>',
 [{t:'再探海墟',big:1,fn:jadeReset},{t:'切换职业',fn:jadeSwap}],'win')
};
function jadeHelp(){
 if(!G?.tw)return;
 const cls=G.player.cls;PAUSED=true;HUD.mapBig=false;khReleaseControls();
 const actions=[{t:'继续探索',big:1,fn:jadeResume},{t:'地图',fn:()=>{jadeResume();HUD.mapBig=true}},
 {t:'重开 · '+(cls==='mage'?'战士':'法师'),fn:jadeSwap},{t:'原职业重开',fn:jadeReset}];
 if(G.tw.ready&&!G.pull)actions[1]={t:'结算',fn:()=>{jadeResume();liuboFinish(G)}};
 popup('流波海墟 · 残帆滩',
 '<div class="note">点地面、摇杆或 WASD 移动，点怪出手。按 M 或点小地图寻路。<br>潮水每 48 秒往返一次。深水可以游过去，随时能战斗。<br>在高船舷旁引鲛人，退到背后，观察它怎样绕过来。<br>看尾浪找旋龟。左侧切到全自动可自行寻怪。<br>海湾共有七群，镇压满后可以继续探索或结算。</div>',actions)
}
async function jadeStart(){
 try{
   await jadeLand.load();
   boot();jadeCharacter(location.hash==='#warrior'?'warrior':'mage');
   if(!ksStart())throw Error('无法建立临时队伍');
   banner('流波海墟  ·  残帆滩','#f3db9b',2.2);
   HUD.joyTip=0
 }catch(error){
   console.error(error);
   const msg=document.createElement('div');
   msg.style.cssText='position:fixed;inset:0;background:#0c1f23;color:#fff4d3;padding:10vw;z-index:9999';
   msg.textContent='海墟启动失败 · '+error.message;document.body.appendChild(msg)
 }
}
window.addEventListener('load',jadeStart,{once:true});
