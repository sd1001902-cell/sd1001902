// 独立试玩只有本趟临时队伍。所有离开、换人和重开都回到冰川谷口。
const tgReset=()=>location.reload();
buildTitle=()=>{};
enterCity=toTitle=tgReset;
khPortalHome=()=>{if(G?.tw)tgReset()};
ksTankTip=kcUrgent=()=>{};
function tgResume(){
  uiShow('');PAUSED=false;ACC=0;LAST=performance.now()
}
function tgHero(id){
  location.hash=id;tgReset()
}
function tgSwitchButton(){
  const mage=G.player.cls==='mage';
  return {t:mage?'换战士重开':'换法师重开',fn:()=>tgHero(mage?'warrior':'mage')}
}
function tgHelp(){
  if(!G?.tw||G.state!=='play')return;
  PAUSED=true;HUD.mapBig=false;khReleaseControls();
  popup('北极天柜 · 五区三王',
    '<div class="note" style="text-align:left;line-height:1.65">'+
    '<b>从冰川谷口出发</b>　西行战巴蛇，东行战龙螭，先后任选。两王皆败可战九凤。<br>'+
    '<b>通关</b>　击败三王、镇压满 100% 并脱战。击败九凤后仍可下山补怪。<br>'+
    '首战起计 12 分钟，超时可继续。清完一整组小怪才获得镇压。<br><br>'+
    '巴蛇伏听时停步，循迹时远离队伍。龙螭翻鳞时找鳞缝，坦克引它上符。<br>'+
    '九凤脚下起火时换位，九首环顾时停步。最后要打破火茧，阻止涅槃。<br><br>'+
    '<b>选路</b>　点小地图或按 M。点地移动，点怪接战。摇杆、方向键或 WASD 接管。<br>'+
    '<b>模式</b>　点队伍下方按钮或按 G 切换。全自动会自行找怪，基础自动由你带路。<br>'+
    '本次使用临时角色，刷新或重开会清空进度。</div>',
    [{t:'继续探索',big:1,fn:tgResume},{t:'看地图',fn:()=>{tgResume();HUD.mapBig=true}},
      tgSwitchButton(),{t:'原职业重开',fn:tgReset}])
}

// 试玩不发生正式镇石升降。重整沿用原引擎的死亡、计时、逐只记账和技能重置。
khAskExit=khPortalOpen=tgHelp;
ksWipe=function(){
  PAUSED=true;HUD.mapBig=false;khReleaseControls();sfx('lose');
  ksResultPopup(G,'队伍倒下了',
    '<div class="note">在「'+esc(G.stage.n)+'」重整，本趟计时和已击败的敌人保留。<br>从头再来会清空本次试玩进度。</div>'+ksReportView(G,false),
    [{t:'本区重来',big:1,fn:khRegroup},{t:'从头再来',fn:tgReset}],'lose')
};
khRetreatPrompt=function(){
  const g=G;
  if(!live()||!khCanRetreat(g))return;
  PAUSED=true;khReleaseControls();
  ksResultPopup(g,'撤回重整？',
    '<div class="note">回到本区落脚点，保留计时与已击败的敌人。'+
    (g.auto?'重整后切回基础自动。':'')+'<br>从头再来会清空本次试玩进度。</div>',
    [{t:'继续战斗',big:1,fn:tgResume},{t:'撤回重整',fn:()=>{
      if(g.auto){setAuto(false);g.khBasic=true}
      khRegroup()
    }},{t:'从头再来',fn:tgReset}])
};
ksShowResult=function(){
  const g=G,k=g.tk;
  ksPayNow(g);PAUSED=true;HUD.mapBig=false;khReleaseControls();
  const result=k.res.inTime?'限时通关':k.res.time-k.limit<1?'超时通关（不足 1 秒）':'超时通关';
  popup('北极天柜 · 天门破晓',
    '<div class="note">巴蛇、龙螭、九凤均已击败<br>发现地标 '+g.tw.discovered.size+' / '+rooms.length+
    '　镇压 '+tgPercent(k)+'%<br><b>'+result+'</b>　'+ksMMSS(k.res.time)+' / '+ksMMSS(k.limit)+'　倒地 '+k.deaths+
    ' 次<br>本次为独立试玩，不保留战绩。</div>',
    [{t:'再次挑战',big:1,fn:tgReset},tgSwitchButton()],'win')
};

async function tgStart(){
  try{
    const loader=$('#load');
    if(loader)loader.textContent='北极天柜 · '+tgSites[0][1];
    await tgLand.load();
    boot();
    const cls=location.hash==='#warrior'?'warrior':'mage';
    const ch=newChar('star','zhong',cls,cls==='mage'?'沧月':'青锋');
    ch.lv=LV_CAP;ch.qd.q11=1;lvLearn(ch);
    ch.eq={weapon:KH_LEGEND[cls]};
    for(const part of KH_WEAVE_PARTS.filter(Boolean))ch.eq[part]='set'+KH_TIERS.at(-1)+'_'+cls+'_'+part;
    SAVE.set.snd=0;SND_ON=false;SAVE.set.khBasic=1;
    khMountGrant(ch,'horse');
    if(!addChar(ch))throw Error('无法建立临时角色');
    ch.keystone={dg:'tiangui',lv:3,wk:weekKey(Date.now())};
    if(!ksStart())throw Error('无法建立临时队伍');
    banner('北极天柜  ·  '+tgSites[0][1],'#f3db9b',2.4);HUD.joyTip=0
  }catch(error){
    console.error(error);
    const msg=document.createElement('div');
    msg.style.cssText='position:fixed;inset:0;background:#112332;color:#fff4d3;padding:10vw;z-index:9999';
    msg.textContent='北极天柜启动失败 · '+error.message;document.body.appendChild(msg)
  }
}
window.addEventListener('load',tgStart,{once:true});
