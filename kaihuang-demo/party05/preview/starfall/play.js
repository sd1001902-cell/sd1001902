// 独立试玩只有本趟临时队伍。所有离开、换人和重开都回到破碎广场。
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
  popup('星陨遗迹 · 五区三王',
    '<div class="note" style="text-align:left;line-height:1.55">'+
    '<b>破碎广场出发</b>　西战朱厌，东战诸怀。两王任选先后，皆败后经观星殿挑战碎星巨像。<br>'+
    '<b>通关</b>　三王已败、镇压满 100% 且脱战。整组清完才计镇压，巨像倒下后可点「就近补怪」。首战起计 12 分钟，倒地加 '+KS_DEATH_S+' 秒，超时可继续。<br><br>'+
    '<b>外城</b>　最先清完的一条支路削弱暗河驻防。祭坛消除裂片死爆，大道让第二组少一名信徒，栈道使信徒不再狂暴。先开暗河则保留原驻防。<br>'+
    '<b>北壁</b>　站在并封和裂墙之间，红线锁定后横移。误杀并封，6 秒后炸开。也可等吊桥巡逻走远再过桥。<br>'+
    '<b>三王</b>　朱厌追猎时绕场跑，啸聚先清狌狌。诸怀冲撞躲柱后，震地进金圈。巨像充能时分头踩住发光水晶两秒，光束扫场时跑在光束前。<br><br>'+
    '<b>选路</b>　点小地图或按 M，点地移动、点怪接战。按 G 或点模式键切换。基础自动由你带路，全自动优先走选定路线。摇杆、方向键或 WASD 可随时接管。<br>'+
    '本次使用临时角色，刷新或重开会清空进度。</div>',
    [{t:'继续探索',big:1,fn:tgResume},{t:'看地图',fn:()=>{tgResume();HUD.mapBig=true}},
      tgSwitchButton(),{t:'原职业重开',fn:tgReset}])
}

// 试玩不发生正式镇石升降。重整沿用原引擎的死亡、计时、逐只记账和技能重置。
khAskExit=khPortalOpen=tgHelp;
ksWipe=function(){
  PAUSED=true;HUD.mapBig=false;khReleaseControls();sfx('lose');
  ksResultPopup(G,'队伍倒下了',
    '<div class="note">在「'+esc(G.stage.n)+'」重整，保留计时、开墙和击杀进度。<br>从头再来会清空本次试玩进度。</div>'+ksReportView(G,false),
    [{t:'本区重来',big:1,fn:khRegroup},{t:'从头再来',fn:tgReset}],'lose')
};
khRetreatPrompt=function(){
  const g=G;
  if(!live()||!khCanRetreat(g))return;
  PAUSED=true;khReleaseControls();
  ksResultPopup(g,'撤回重整？',
    '<div class="note">回到本区落脚点，保留计时、开墙和击杀进度。'+
    (g.auto?'重整后切回基础自动。':'')+'<br>从头再来会清空本次试玩进度。</div>',
    [{t:'继续战斗',big:1,fn:tgResume},{t:'撤回重整',fn:()=>{
      if(g.auto){setAuto(false);g.khBasic=true}
      khRegroup()
    }},{t:'从头再来',fn:tgReset}])
};
ksShowResult=function(){
  const g=G,k=g.ks;
  ksPayNow(g);PAUSED=true;HUD.mapBig=false;khReleaseControls();
  const w=g.tw.wall,route=w.open?(w.by==='charge'?'并封撞开裂墙':'炸药打开捷径'):'矿洞裂墙未开';
  popup('星陨遗迹 · 三王已破',
    '<div class="note">朱厌、诸怀、碎星巨像均已击败<br>'+tgRelayText(g.tw)+'<br>'+route+
    '　发现地标 '+g.tw.discovered.size+' / '+rooms.length+'　镇压 '+tgPercent(k)+'%<br><b>'+(k.res.inTime?'限时通关':'超时通关')+'</b>　'+ksMMSS(k.res.time)+' / '+ksMMSS(k.limit)+'　倒地 '+k.deaths+
    ' 次<br>本次为独立试玩，不保留战绩。</div>',
    [{t:'再次挑战',big:1,fn:tgReset},tgSwitchButton()],'win')
};

async function tgStart(){
  try{
    const loader=$('#load');
    if(loader)loader.textContent='星陨遗迹 · '+tgSites[0][1];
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
    ch.keystone={dg:'ruins',lv:3,wk:weekKey(Date.now())};
    if(!ksStart())throw Error('无法建立临时队伍');
    banner('星陨遗迹  ·  '+tgSites[0][1],'#f3db9b',2.4);HUD.joyTip=0
  }catch(error){
    console.error(error);
    const msg=document.createElement('div');
    msg.style.cssText='position:fixed;inset:0;background:#112332;color:#fff4d3;padding:10vw;z-index:9999';
    msg.textContent='星陨遗迹启动失败 · '+error.message;document.body.appendChild(msg)
  }
}
window.addEventListener('load',tgStart,{once:true});
