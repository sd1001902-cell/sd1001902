// 独立试玩只有本趟临时队伍。所有离开、换人和重开都回到地下矿道。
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
  popup('星陨遗迹 · 双王试玩',
    '<div class="note" style="text-align:left;line-height:1.6">'+
    '<b>地下矿道</b>　西崖战朱厌，东坡战诸怀。两王任选先后，击败后脱战即通关。<br>'+
    '镇压选做。首战起计 12 分钟，倒地每次加 '+KS_DEATH_S+' 秒，超时可继续。<br><br>'+
    '<b>水晶矿洞</b>　站在并封和裂墙之间，红线锁定后横移。误杀并封，6 秒后炸开。<br>'+
    '<b>矿坑吊桥</b>　在桥头等巡逻走远再过桥。开墙后可从矿洞抄近路返回。<br>'+
    '<b>两王</b>　朱厌追猎时绕场跑，啸聚先清狌狌。诸怀冲撞躲柱后，震地进金圈分摊。<br><br>'+
    '<b>选路</b>　点小地图或按 M。点地移动，点怪接战。摇杆、方向键或 WASD 接管。<br>'+
    '<b>操作</b>　点队伍下的模式键或按 G。全自动按选路偏好寻敌，基础自动由你带路。<br>'+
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
  popup('星陨遗迹 · 双王已破',
    '<div class="note">朱厌与诸怀均已击败<br>'+route+'　发现地标 '+g.tw.discovered.size+' / '+rooms.length+
    '　镇压 '+tgPercent(k)+'%<br><b>'+(k.res.inTime?'限时通关':'超时通关')+'</b>　'+ksMMSS(k.res.time)+' / '+ksMMSS(k.limit)+'　倒地 '+k.deaths+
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
