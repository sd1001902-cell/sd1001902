// 试玩只允许进入这一趟。刷新或换职业直接重开，内存角色不计入正式进度。
const xiongReset=()=>location.reload();
buildTitle=()=>{};
enterCity=xiongReset;
khPortalHome=()=>{if(G?.tw)xiongReset()};
ksTankTip=kcUrgent=()=>{};
ksShowResult=function(){
 const g=G,k=g.tk;
 ksPayNow(g);PAUSED=true;
 popup('凶泽归静','<div class="note">三场首领已击败 · 镇压度 100%<br>发现地标 '+g.tw.discovered.size+' / '+rooms.length+'　用时 '+ksMMSS(k.res.time)+'　倒地 '+k.deaths+' 次<br>本次为独立试玩，离开后不保留战绩。</div>',[{t:'再探凶水泽',big:1,fn:xiongReset}],'win')
};
function xiongResume(){uiShow('');PAUSED=false;ACC=0;LAST=performance.now()}
function xiongHero(id){const url=new URL(location.href);url.hash=id;location.replace(url);location.reload()}
function xiongHelp(){
 if(!G?.tw)return;
 const cls=G.player.cls;
 PAUSED=true;HUD.mapBig=false;khReleaseControls();
 popup('凶水泽 · 探索试玩',
 '<div class="note">全自动会沿路找怪、绕障，脱战后继续带队。<br>点怪、点地或推摇杆可接手。切回基础自动或手动，自选路线。<br>按 M 或点小地图查看全泽。<br><br>毕方、双禽可任选先后。击败两王即可战九婴。<br>三王已倒且镇压满 100% 后脱战结算，补怪也计时。<br>本次使用临时角色，刷新或重开会清空进度。</div>',
 [{t:'继续探索',big:1,fn:xiongResume},{t:'地图',fn:()=>{xiongResume();HUD.mapBig=true}},
 {t:'重开 · '+(cls==='mage'?'战士':'法师'),fn:()=>xiongHero(cls==='mage'?'warrior':'mage')},
 {t:'原职业重开',fn:xiongReset}])
};
async function xiongStart(){
 try{
   await xiongLand.load();
   boot();
   const cls=location.hash==='#warrior'?'warrior':'mage';
   const ch=newChar('star','zhong',cls,cls==='mage'?'沧月':'青锋');
   ch.lv=LV_CAP;ch.qd.q11=1;lvLearn(ch);
   ch.eq={weapon:KH_LEGEND[cls]};
   for(const part of KH_WEAVE_PARTS.filter(Boolean))ch.eq[part]='set'+KH_TIERS.at(-1)+'_'+cls+'_'+part;
   SAVE.set.snd=0;SND_ON=false;SAVE.set.khBasic=1;
   khMountGrant(ch,'horse');
   addChar(ch);ch.keystone={dg:'xiong',lv:3,wk:weekKey(Date.now())};
   if(!ksStart())throw Error('无法建立临时队伍');
   // 初始为基础自动。玩家自行选择何时交给全自动寻怪。
   banner('凶水泽  ·  沉灯渡','#f3db9b',2.3);
   HUD.joyTip=0;
 }catch(error){
   console.error(error);
   const msg=document.createElement('div');
   msg.style.cssText='position:fixed;inset:0;background:#0c1f23;color:#fff4d3;padding:10vw;z-index:9999';
   msg.textContent='凶水泽启动失败 · '+error.message;document.body.appendChild(msg)
 }
}
window.addEventListener('load',xiongStart,{once:true});
