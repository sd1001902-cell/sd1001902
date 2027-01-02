/* 血条上方只有一行，最多三格。优先显示会改变下一次操作的主修层数、变招和套装资源。
   连击点和处决键同步，其他键位和目标栏已有的数字不再占格。短暂增益只在生效时显示小图标。 */

/* ---------- 套装 ---------- */
// 三档套装各一个颜色，和触发时的光圈一致（ui/suits.js）
const KH_SU_HUE=['','#8fe3b4','#8cc4ff','#ffcf70'];
// 存着备用的：满了不等于该出手，不亮边
const KH_SU_STORE=new Set(['猎雷','火印','灯盏','甘霖','鸦印','钟阵','修补','割伤','裂伤','毒泉','圣火','刀影','石甲','护符','月华','灯火','蚀月','唤潮','兽焰']);
// 只有四件时，多半是「接下来几下更疼」，攒满了也不用特意去按。只有这几样攒满了该放对应的技能
const KH_SU_GO=new Set(['光锤','赤月','剑气','毒牙','寒弹','愈合']);
// 不是数几下的几套，换个说法。返回 [数字, 进度, 名字]
const KH_SU_SAY={
  '天幕%':(v,m)=>[v+'%',v/m,'天幕'],
  毒泉:(v,m)=>[v?v+'秒':'没开',v/m],
  割伤:(v,m)=>[v?v+'秒':'没挂',v/m],
  裂伤:(v,m)=>[v?v+'秒':'没挂',v/m],
  圣火:(v,m)=>[v?v+'秒':'没点',v/m],
  光锤:v=>[v?'已亮':'未亮',v],
  蚀月:(v,m)=>[v?v+'秒':'待吞魂',v/m],
  役兽:(v,m)=>[v?v+'秒':'未下令',v/m]
};
// 四件资源和六件进度分别读取。穿满六件时四件仍然生效。
const KH_SU_FOUR={
  hunter0:{2:s=>[s.wind,3,'风矢'],3:s=>[s.moon??(s.c[3]>=6?3:0),5,'月华']},
  hunter1:{2:s=>[s.strong,2,'强袭'],3:s=>[s.joint,6,'合击']},
  hunter2:{1:s=>[s.hook,2,'蛇牙'],2:s=>[s.mines,2,'猎雷'],3:s=>[s.venom,2,'毒箭']},
  warrior0:{2:s=>[s.plates?.length,3,'石甲'],3:s=>[s.charms,2,'护符']},
  warrior1:{2:(s,g)=>[Math.ceil(s.riftReady-g.t),10,'断岳'],3:s=>[s.swords,3,'剑气']},
  warrior2:{1:(s,g)=>[s.twinEnd>g.t?s.twin:0,2,'双刃'],2:(s,g,u)=>[s.wounds?.[u.target]?.left,6,'裂伤'],3:s=>[s.furyCrit,3,'赤月']},
  rogue0:{1:(s,g,u)=>[s.wounds?.[u.target]?.left,4,'割伤']},
  rogue1:{3:s=>[s.fangs,2,'毒牙']},
  rogue2:{1:s=>[s.wind,3,'残风'],2:s=>[s.discs,2,'飞环'],3:s=>[s.spent4,4,'连斩']},
  mage0:{1:s=>[s.candles,2,'双烛'],2:s=>[s.wave?.n,3,'热浪']},
  mage1:{1:(s,g)=>[s.crystalEnd>g.t?s.crystal:0,3,'霜晶'],3:s=>[s.instant,3,'寒弹']},
  mage2:{2:s=>[s.nails,3,'雷钉'],3:s=>[s.drum,3,'夔鼓']},
  paladin0:{1:s=>[s.embers,3,'回焰'],2:s=>[s.fire??3,3,'火印']},
  paladin1:{2:s=>[s.lamps,3,'灯盏']},
  paladin2:{1:s=>[s.charged?1:0,1,'光锤'],2:(s,g,u)=>[s.flame?.[u.target]?.n,4,'圣火'],3:(s,g)=>[Math.ceil(s.sun-g.t),6,'烈日']},
  priest0:{2:s=>[s.drops,3,'甘霖'],3:s=>[s.instant?3:s.growth,3,'愈合']},
  priest2:{2:s=>[s.burns,2,'余咒']},
  warlock0:{1:s=>[s.lit,3,'灯火'],3:(s,g)=>[Math.ceil((s.sore||0)-g.t),8,'蚀月']},
  warlock1:{1:(s,g)=>[Math.ceil(s.rage-g.t),5,'役兽'],2:(s,g,u)=>[(u.wl?.beasts.length||1)-1,2,'唤潮'],3:s=>[s.flame,4,'兽焰']}
};
// 默认取当前最高件数，指定 readFour 时仅取四件，绝不套用六件触发动画的计时。
function khSuStates(g,u,readFour=false){
  const s=u.khSu,f=u.flags||{},tier=f.khSu6||f.khSu4,six=!readFour&&!!f.khSu6;
  if(!tier||!s||!khSuOn(g,u))return [];
  const four=!six&&KH_SU_FOUR[s.key]?.[tier]?.(s,g,u);
  if(!six&&!four)return [];
  const r=six?s.gauge:{value:Math.max(0,Math.floor(four[0]||0)),max:four[1],label:four[2]};
  const row=KH_V2_SETS[s.key][tier-1],e={k:six?'khSu6':'khSu4',n:'T'+tier+' · '+row[0]+(six?' · 六件':' · 四件'),
    ic:SK[u.sk?.[SK_SLOTS]]?.ic||'gem',good:true,suit:tier,label:row[0].slice(0,2),value:'',fraction:0,steps:1,
    hue:KH_SU_HUE[tier],d:khSuitText(s.key,tier,six?3:2)};
  if(!r)return [e];
  // 裂隙有两个先后出现的出手机会。阶段号 1、2 不是可消耗层数。
  if(r.label==='断岳'||r.label==='裂隙'||r.label==='烈日'){
    const sun=s.key==='paladin2',rift=six&&s.rifts?.[u.target]?.until>g.t;
    const end=sun?s.sun:rift?s.rifts[u.target].until:s.riftReady;
    e.label=sun?'烈日':rift?'裂隙':'断岳';
    e.T=sun||rift?6:10;e.t=Math.max(0,(end||0)-g.t);
    e.value=e.t>0?Math.ceil(e.t)+'秒':'—';e.hot=e.t>0;e.fraction=Math.min(1,e.t/e.T);
    return [e]
  }
  const say=KH_SU_SAY[r.label]?.(r.value,r.max);
  e.label=say?.[2]||r.label;e.value=say?say[0]:r.value>r.max?'×'+r.value:r.value+'/'+r.max;      // 有几样能一直存，超过一轮就写总数
  e.fraction=Math.min(1,say?say[1]:r.value/r.max);e.steps=say||r.max>16?1:r.max;
  e.st=r.value;
  if(six){
    if(r.label==='石甲')e.label='石壁';
    if(r.label==='残风')e.label='刀阵';
    if(r.label==='回焰')e.label='焰盾'
  }else if(r.label==='连斩'&&s.double>0){
    e.value='×'+s.double;e.st=s.double;e.steps=1;e.fraction=1;e.hot=true;
    return [e]
  }else if(r.label==='愈合'&&s.instant)e.value='瞬发';
  // 攒满了等着放出来，或者效果正在跑：亮边。跑得久的把格子底下换成剩余时间
  const end=r.label==='猎矛'?s.field?.end:r.label==='石甲'?s.wall:s.fxUntil;
  const left=six?(end||0)-g.t:0,duration=r.label==='石甲'?6:s.fxDur;
  e.hot=left>0&&r.label!=='天幕%'||(six?!KH_SU_STORE.has(r.label):KH_SU_GO.has(r.label))&&r.max>0&&r.value>=r.max;
  if(left>0&&duration>=3){
    e.t=left;e.T=duration;e.steps=1;e.fraction=Math.min(1,left/duration);
    if(r.label==='魔血'){e.label='战魔';e.value=Math.ceil(left-1e-6)+'秒'}
  }
  return [e]
}

/* ---------- 主修自己攒的层数 ---------- */
// 主修连携攒的数在 g.khPathState 里，全自动也照样攒。返回点到第几层和那一份计数
function khPathNow(g,p){
  const f=p.flags,rank=f.khInvest>=5?Math.min(4,Math.floor(f.khInvest/5)):0,q=g.khPathState;
  return {rank,s:rank&&q?.owner===p.id&&q.ti===f.khBranch-1&&q.stage===g.stage?q.s:{}}
}
// 每个主修最多一种：n 现在几层，max 攒满几层，part 下一层攒了几成，t/T 多久不续就散，
// over 满层以后又攒了几下
function khMainStatus(g,p){
  const f=p?.flags;
  if(!f||g.kind!=='field'&&g.kind!=='dungeon'||/^(arena|bg|pvp)$/i.test(g.mode))return null;
  // 等级低、还没点出主修时，看学会了哪一样
  const has=id=>p.sk?.includes(id);
  const b=f.khBranch||(p.cls==='warrior'?f.fury?3:0:f.charge?3:0);
  const t=g.byId[p.target],foe=t?.alive&&t.team!==p.team?t:null,{rank,s}=khPathNow(g,p);
  const on=id=>{const z=foe&&hasBuff(foe,id,p.id);return z?.t>0?z:null},stk=id=>p.stk?.id===id?p.stk:null;
  const row=(label,z,max,ic,hue,d,o)=>{
    const n=Math.max(0,Math.min(max,Math.floor(z?.n||0)));
    const name=label==='神圣屏障'?'屏障':label==='光明降临'?'降临':label;
    return {k:'khMain',n:label,label:name,value:n+'/'+max,good:true,num:n,max,ic,hue,d,t:n&&z.t>0?z.t:0,
      T:o?.T||0,steps:max,fraction:Math.min(1,(n+(o?.part||0))/max),hot:n===max,st:n,stk:1,...o}
  };
  switch(p.cls){
    case 'rogue':
      if(p.lv>=SK.r_exec.lv)return row('连击点',{n:p.cp},5,stSI('r_exec','exec'),'#ffcb72','处决会花光连击点，花得越多伤害越高。');
      break;
    case 'warrior':
      if(b===3&&f.fury){
        const max=t2fury(p),over=rank>=2&&stk('fury')?.n>=max?s.gain||0:0;
        return row('血怒',stk('fury'),max,stTI('fury','flame'),'#ff8a5c','暴击叠一层，每层伤害 +4%，8 秒不续就散。'+(rank>=2?'叠满立刻送一次血刃，满了以后每再攒一轮又送一次。':'')+(over?'这一轮攒到 '+over+'/'+max+'。':''),{T:8,over})
      }
      break;
    case 'mage':
      if(b===1&&rank>=3&&has('m_bolt'))return row('薪火',{n:s.embers},4,stSI('m_bolt','bolt'),'#ff9957','炎弹没暴击就攒一层，攒满 4 层，下一发炎弹必定暴击。');
      if(b===3&&f.charge)return row('充能',stk('charge'),t2charge(p),stTI('charge','quick'),'#c29cff','每放一个技能叠一层，每层伤害 +5%，'+(f.t_stormheart?8:4)+' 秒不出手就散。'+(rank?'叠满连环电立即就绪。':''),{T:f.t_stormheart?8:4});
      break;
    case 'hunter':
      if(b===2&&rank&&has('h_bite'))return row('狰啸',{n:foe&&s.prey===foe.id?s.bites:0},5,'paw','#8fe581','契兽连着咬同一个目标 5 口，扑咬立即就绪。换目标重新数。');
      break;
    case 'paladin':
      if(b===1&&rank&&has('pl_ground')&&has('pl_light'))return row('壁垒',{n:s.hits},5,stSI('pl_ground','ground'),'#ffdc73','站在自己的灼地里挨 5 下，下一次圣疗瞬发。');
      if(b===2&&f.t_glow&&has('pl_light')&&has('pl_dawn'))return row('光蕴',stk('glow'),5,stTI('t_glow','dawn'),'#ffdf91','读完一次圣疗攒一层，普照一次花光，每层让普照多加 '+8*f.t_glow+'%。',{T:30});
      if(b===2&&rank>=3&&has('pl_light')&&has('pl_dawn'))return row('光明降临',{n:s.dawn},3,stSI('pl_dawn','dawn'),'#ffdf91','放完 3 次强化圣疗，下一次普照治疗提高 40%，法力减半。');
      break;
    case 'warlock':{
      const w=p.wl;if(!w)break;
      if(w.ti===0){
        const h=foe&&hasBuff(foe,'wl_husk',p.id),live=(h?.ends||[]).filter(e=>e>g.t+1e-6);
        return row('生魂',{n:live.length,t:live.length?Math.min(...live)-g.t:0},KH_WL.husk.max,'wl_husk','#c9a6ff',
          '抽魂时满 7 魄剥下一道，待 8 秒，最多三道。每道把目标受到的咒伤害再反馈 '+stPct(khWlBack(g,p))+'。'+(khWlLoop(g,p)?'攒齐三道就能吞魂，也能喂给魂魄护体。':'')+'圈里走的是最先散的那一道。',{T:KH_WL.husk.dur})
      }
      const pair=w.beasts.filter(e=>e.left>0);
      return row('异兽',{n:w.beasts.length,t:pair.length?Math.min(...pair.map(e=>e.left)):0},3,'wl_beast','#ffc46b',
        '穷奇一直在。狰和毕方召来待 20 秒，三只都在的时候下令，会三兽合击。',{T:KH_WL.life})
    }
    case 'priest':
      if(b===1&&f.t_spring&&has('p_prayer'))return row('春意',stk('spring'),10,stTI('t_spring','hot'),'#9fe08a','抚慰、回春每跳一次攒一层，群愈一次花光，每层让群愈多加 '+4*f.t_spring+'%。',{T:30});
      if(b===2&&rank>=3&&has('p_bell')&&has('p_ward'))return row('神圣屏障',{n:s.bell},3,stSI('p_bell','bell'),'#ffeb9d','放完 3 次双重庇护，下一次金钟多撑 2 秒。');
      if(b===3&&rank&&has('p_drain')){
        const d=on('drain'),v=d?d.khReady&&khReady(g,'p_drain')?3:d.khReady?0:d.khDual||0:0;
        return row('共鸣',{n:v+1e-6},3,stSI('p_drain','drain'),'#ca96ff','灼痕和灼魂在目标身上同时烧满 3 秒，下一次灼魂伤害提高 40%。',{part:v%1})
      }
  }
  return null
}
// 主修连携里不决定下一下按什么的几样，放进小圆圈
function khPathBits(g,p){
  const {rank,s}=khPathNow(g,p),out=[];if(!rank)return out;
  const add=(k,n,ic,end,T,d,st)=>{if(end>g.t||st>0)out.push({k:'path:'+k,n,ic,good:true,t:end>g.t?end-g.t:0,T:T||0,d,...(st>0?{st,stk:1}:{})})};
  add('ice','冰川爆裂',stSI('m_ice','ice'),s.iceUntil,8,'8 秒内再放一发强化冰刺，就在目标身上炸开。');
  add('storm','天雷引',stSI('m_chain','chain'),s.stormUntil,8,'8 秒内充能再满一次，就引下天雷。');
  add('bond','心灵相通','paw',s.bondUntil,5,'你和契兽的普攻都快一成半。');
  if(p.cls==='rogue'){
    if(p.flags.khBranch===2&&s.ticks>0)out.push({k:'path:seep',n:'渗透',ic:'poison',good:true,st:s.ticks,stk:1,d:'自己的毒再跳 '+(6-s.ticks)+' 次，下一次淬毒多结算一截毒伤。'});
    const z=s.shade;
    if(z?.until>g.t&&!z.ready&&!z.locked)add('shade','残影','shadow',z.until,6,'残影还在。两次直接暴击以后，再按影步就能回去。',z.n);
    add('back','影返歇着','shadow',s.next,5,'刚回去过，这几秒里再影步不能触发影返。')
  }
  if(p.cls==='paladin'&&p.flags.khBranch===2&&p.flags.t_glow&&rank>=3)
    add('dawn','光明降临',stSI('pl_dawn','dawn'),0,0,'放完 3 次强化圣疗，下一次普照治疗提高 40%，法力减半。',s.dawn);
  return out
}

// 折磨成环的另外两样：苦痛涨到第几层、夜哭存了几次。和生魂并排，一眼看得出下一个亮的是谁
function khWlCues(g,p){
  if(p!==g.player||p?.wl?.ti!==0||!khWlLoop(g,p))return [];
  const t=g.byId[p.target],b=t?.alive&&t.team!==p.team&&hasBuff(t,'wl_pain',p.id),n=b?.t>0?b.g||0:0,cap=KH_WL.pain.cap;
  const cry=khReady(g,'wl_rot',p),k=cry?.stacks||0,R=KH_WL.ring;
  return [
    {k:'khWl:pain',n:'苦痛',label:'苦痛',value:n+'/'+cap,good:true,core:true,ic:'wl_pain',hue:SK.wl_pain.col,t:n?b.t:0,T:KH_WL.pain.dur,steps:1,fraction:n/cap,st:n,hot:n>=cap,
      d:'苦痛咒每跳一次涨一层，吞魂再加 '+R.push+' 层。涨满 '+cap+' 层点亮「痛极」，按下去一次结清，从头再涨，并送一次夜哭。换目标看新目标身上的。'},
    {k:'khWl:cry',n:'夜哭',label:'夜哭',value:k+'/'+R.store,good:true,core:true,ic:'wl_rot',hue:SK.wl_rot.col,t:k?cry.until-g.t:0,T:R.keep,steps:R.store,fraction:k/R.store,st:k,hot:k>=R.store,
      d:'抽魂时有几率勾出，痛极必送一次，最多存 '+R.store+' 次。亮着的蚀骨咒是一记重击，多得 '+R.cryQi+' 魄。存着走路时用。'}
  ]
}
// 狩猎本能的强化跟人，蛇瞳跟目标。只读当前一帧，开箭前的毒和箭命中后的强化不可混算。
function khHuntCues(g,p){
  const f=p?.flags,out=[];
  if(p!==g.player||p?.cls!=='hunter'||f?.khBranch!==3||!p.sk?.includes('h_bomb')||khPvpG(g))return out;
  const target=g.byId[p.target],foe=khOrFoe(target)?target:null;
  if(f.khInvest>=5&&p.sk.includes('h_quick')&&khProcActor(g,p)){
    const ready=khReady(g,'h_bomb'),left=ready?ready.until-g.t:0;
    // 与 khArcQuick 相同，队友挂上的毒也算。待战只留格位，不催玩家开怪。
    const fighting=foe?.combat&&(g.kind!=='dungeon'||g.pull);
    let step='—';
    if(ready)step=khHunSec(left);
    else if(fighting){
      // 查询技能消耗会按需初始化套装，首帧交给战斗初始化。
      const loading=khSuOn(g,p)&&(p.khSu?.key!=='hunter2'||p.khSu.counts!==f.khSuC);
      if(!(hasBuff(foe,'poison')?.t>0))step='待毒';
      else if(loading||!khKeyLive(g,p,'h_quick')||khOrHud(g,p,true)?.swap?.h_quick)step='待射';
      else step=p.mx||p.my||p.moving?'速射':'走射'
    }
    out.push({k:'khHunt:trap',n:'狩猎本能 · 强化陷阱',label:'瞬爆',ic:SK.h_bomb.ic,good:true,core:true,hue:'#ffb369',
      value:step,t:left,T:ready?.dur||0,steps:1,fraction:ready?Math.min(1,left/ready.dur):0,hot:!!ready,
      d:'目标先中毒，再边移动边用速射命中它。强化期间，下一次爆裂陷阱落地即爆。'+(f.khInvest>=10?'直接伤害提高 40%。':'')})
  }
  if(f.khOrange==='hunter2'&&f.khOrT>=2&&khOrReady(g,p)){
    const s=p.khOr,K=KH_OR_HUN;
    const left=foe&&s?.key==='hunter2'&&s.tier===f.khOrT?Math.max(0,(s.eyes?.[foe.id]||0)-g.t):0;
    out.push({k:'khHunt:eye',n:'蛇母毒囊 · 蛇瞳',label:'蛇瞳',ic:'poison',good:true,core:true,hue:'#b0e060',
      value:foe?khHunSec(left):'—',t:left,T:K.eyeT,steps:1,fraction:Math.min(1,left/K.eyeT),
      d:'爆裂陷阱命中后，对该目标的暴击率提高 '+Math.round(K.eye*100)+'%，持续 '+K.eyeT+' 秒。每个目标单独计时。'})
  }
  return out
}

/* ---------- 一行最多三格 ---------- */
// 只有能提前安排连招、攒资源、错开减伤或治疗的套装进度才占格。
// 每行依次为 T1、T2、T3。4 或 6 只看该件数，4+6 分列两种独立资源，4/6 只用一格，
// 凑齐六件改看后续阶段并在详情保留四件。自动追击不能挤掉库存，纯冷却和技能键已有的次数不占格。
const KH_CORE_SUITS={
  warrior0:['6','4+6','4+6'], warrior1:['','4/6','4+6'],  warrior2:['6','4','4+6'],
  paladin0:['4+6','4/6','6'], paladin1:['','4/6',''],    paladin2:['4/6','4/6','4+6'],
  hunter0:['6','4','4/6'],    hunter1:['6','4','4/6'],    hunter2:['4','4/6','4/6'],
  rogue0:['4/6','','6'],      rogue1:['6','6','4'],       rogue2:['4+6','4','4+6'],
  mage0:['4/6','4/6','6'],    mage1:['4/6','','4/6'],     mage2:['6','4/6','4/6'],
  priest0:['','4/6','4'],     priest1:['','','6'],        priest2:['6','4/6','6']
};
function khCoreSuits(g,p){
  const f=p.flags,tier=f?.khSu6||f?.khSu4,key=p.khSu?.key,has=id=>p.sk.includes(id);
  const mode=KH_CORE_SUITS[key]?.[tier-1];
  if(!mode||key!==khSuKey(p)||!khSuOn(g,p))return [];
  if(key==='mage2'&&(!f.charge||!f.t_discharge||tier===2&&!has('m_chain')))return [];
  if(key==='mage1'&&!has('m_ice')||key==='mage0'&&!has('m_pyro'))return [];
  if(key==='mage1'&&tier===3&&!f.khSu6&&(!f.t_frostbolt||!has('m_bolt')))return [];
  if(key==='hunter1'&&tier===2&&!has('h_quick')&&!has('h_aim'))return [];
  if(key==='hunter2'&&(!has('h_bomb')||!has('h_quick')&&!(tier===2&&(has('h_aim')||has('h_locust')))))return [];
  if(key==='warrior2'&&tier>1&&!has('w_bloodblade'))return [];
  if(key==='hunter0'&&(!has('h_aim')||tier===2&&!has('h_pierce')||tier===3&&!f.t_hundred))return [];
  if(key==='paladin2'&&!has('pl_judge')||key==='warrior1'&&tier===2&&!has('w_cleave'))return [];
  if(key==='priest0'&&tier===3&&!has('p_mend'))return [];
  if(key==='rogue1'&&tier===3&&!has('r_exec')||key==='rogue2'&&(!has('r_cut')||tier>1&&!has('r_exec')))return [];
  if(mode==='6')return f.khSu6?khSuStates(g,p):[];
  const four=khSuStates(g,p,true);
  if(!f.khSu6||mode==='4'||key==='hunter0'&&tier===3&&!has('h_pierce'))return four;
  const six=khSuStates(g,p);
  if(!six[0]?.value)return four;
  if(mode==='4+6')return four.concat(six);
  // 共用格位的两种机制不能重复计数。绿色、蓝色、金色仍只代表套装档次。
  if(four[0]){
    const a=four[0],b=six[0];
    if(key!=='warrior1'&&(a.label!==b.label||key==='mage0'&&tier===1)){
      const name=key==='mage0'?'烛火':a.label;
      b.d='四件 · '+name+' '+a.value+'。'+b.d
    }else b.d=a.d+' '+b.d
  }
  return six
}
// 临时机会有独立时间，放在对应的小图标里。只修改本帧生成的显示项。
function khShortCue(e,id,duration){
  e.minor=true;e.ic=SK[id]?.ic||id;
  if(e.t>0)e.T=duration||(e.fraction>0?e.t/e.fraction:e.t);
  return e
}
function khOrangeCue(g,p,e){
  if(!e)return;
  const tier=p.flags.khOrT||1,has=id=>p.sk?.includes(id);
  const state=p.khOr?.key===e.k.slice(5)&&p.khOr.tier===tier?p.khOr:null;
  const count=(label,n,max)=>{
    e.label=label;e.value=n+'/'+max;e.st=n;e.stk=1;e.hot=n===max;
    e.quiet=false;e.steps=max;e.fraction=n/max;e.t=0;
    return e
  };
  switch(e.k){
    case 'khOr:mage0':return has('m_pyro')?e:null;
    case 'khOr:mage1':return has('m_ice')&&has('m_bolt')?e:null;
    case 'khOr:mage2':return has('m_chain')&&p.flags.charge&&p.flags.t_discharge?e:null;
    case 'khOr:mageC':return e.label==='时空'?khShortCue(e,'m_blink'):null;
    case 'khOr:warrior0':{
      // 铁壁冷却在技能键上；二阶起重斩攒的是盾击层数，没带铁壁也可用。
      const cap=KH_OR_WAR.bash.stack[tier-1];
      if(!cap||!has('w_bash')||!has('w_slash'))return;
      e.d='重斩命中蓄一层，下一次盾击命中时消耗。'+e.d.slice(e.tip.length);
      return count('盾击',state?.n||0,cap)
    }
    case 'khOr:warrior1':return has('w_rend')?e:null;
    case 'khOr:warrior2':return state?.gift&&has('w_bloodblade')?khShortCue(e,'w_bloodblade'):null;
    case 'khOr:warriorC':
      if(p.khOrShK==='warriorC'&&p.khOrSh>0&&p.khOrShT>g.t){
        e.t=p.khOrShT-g.t;return khShortCue(e,'ward',KH_OR_WAR.heart.keep)
      }
      return;
    case 'khOr:hunter0':{
      if(tier<2||!has('h_aim')||!has('h_pierce'))return;
      return count('连羽',state?.n||0,KH_OR_HUN.plumes)
    }
    case 'khOr:hunter1':return has('h_quick')?e:null;
    case 'khOr:hunterC':return e.swap?khShortCue(e,'h_quick'):null;
    case 'khOr:rogue0':{
      const fill=e.label==='攒满';
      if(!fill&&e.label!=='三影')return;
      const duration=fill?KH_ROG.shade.fill:KH_ROG.shade.wait;
      e.t=e.fraction*duration;
      return khShortCue(e,fill?'r_stab':'r_exec',duration)
    }
    case 'khOr:rogue1':{
      const t=g.byId[p.target];
      if(!khOrFoe(t)||!khRogLow(t))return;
      e.badge='蛊';
      return khShortCue(e,'r_poison')
    }
    case 'khOr:rogueC':return has('r_exec')?e:null;
    case 'khOr:paladin1':
      if(!has('pl_strike'))return;
      if(!e.t&&!g.pull&&g.kind==='dungeon')e.value='0秒';
      return e;
    case 'khOr:paladin2':return e.t>0?khShortCue(e,e.label==='风暴'?'pl_storm':'pl_judge'):null;
    case 'khOr:paladinC':
      return p.khOrShK==='dawn'&&p.khOrSh>0&&p.khOrShT>g.t?khShortCue(e,'ward'):null;
    case 'khOr:priest0':
      if(e.label==='灵体'){
        e.badge=Math.floor(e.fraction*100)+'%';
        return khShortCue(e,'p_mend',KH_PRI.spirit.sec)
      }
      return;
    case 'khOr:priest1':
      if(e.value==='无')e.value='0人';
      return has('p_smite')&&has('p_ward')?e:null;
    case 'khOr:priest2':return has('p_soulburn')?e:null;
    case 'khOr:priestC':return e;
    // 圣盾和疾风已有增益图标，养蛊只减爆发冷却。
  }
}
function khCollectCore(g,p,add){
  const main=khMainStatus(g,p),suits=khCoreSuits(g,p),hunt=khHuntCues(g,p).concat(khWlCues(g,p));
  // 游猎的蛇瞳跟随当前目标，折返在速射键显示，不再重复生成两个小图标。
  const roaming=p.cls==='hunter'&&p.flags.khBranch===3;
  const core=!roaming&&khOrangeCue(g,p,khOrStatus(g,p)),common=!roaming&&khOrangeCue(g,p,khOrStatus(g,p,true));
  if(main)add(main);
  for(const e of hunt)add(e);
  if(core)add(core);
  if(common){
    // 戒律和咒系同时有主修、职业橙和套装时，静心仅在真正可瞬发时提示。
    if(common.k==='khOr:priestC'&&main&&core&&!core.minor&&suits.length){
      if(common.t>0)add(khShortCue(common,'p_smite'))
    }else add(common)
  }
  // 影遁同时有两种套装进度和藏锋时，保留残风或连斩，刀阵或夜羽缩成可点的图标。
  if(main&&common?.k==='khOr:rogueC'&&suits.length===2){
    suits[1].minor=true;suits[1].stk=1
  }
  for(const e of suits)add(e);
  const drum=khDrumCue(p);
  if(drum)add(drum);
  return main
}
const CORE_CELL=58;
const khCoreCell=e=>!e.minor&&(e.k==='khDrum'||e.k==='khMain'||e.k==='khSu6'||e.k==='khSu4'||e.k.startsWith('khOr:')||e.k.startsWith('khHunt:')||e.k.startsWith('khWl:'));
function khCoreStates(c,p,list,cx,y,w){
  // 同一排放不下的有效状态保留原点击详情，交给小图标。没有有效状态不预留高度。
  const room=Math.max(1,Math.floor(w/CORE_CELL)),all=list.filter(khCoreCell),drum=all.find(e=>e.k==='khDrum');
  // 战鼓响的半分钟多放一格，排在最后。实在放不下才占掉末一格，不会缩进小图标里。
  const cells=drum?all.filter(e=>e!==drum).slice(0,Math.min(3,room-1)).concat(drum):all.slice(0,Math.min(3,room));
  if(cells.length)khOrStrip(c,p,cells,cx,y-3-ST_SZ.me/2,w);
  return {up:cells.length?ST_SZ.me+6:0,used:new Set(cells)}
}
