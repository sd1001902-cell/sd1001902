/* 血条上方只有一行，最多三格。优先显示会改变下一次操作的主修层数、变招和套装资源。
   技能键和目标栏已有的数字不再占格，短暂的增益只在生效时显示小图标。只读战斗状态。 */

/* ---------- 套装 ---------- */
// 三档套装各一个颜色，和触发时的光圈一致（ui/suits.js）
const KH_SU_HUE=['','#8fe3b4','#8cc4ff','#ffcf70'];
// 存着备用的：满了不等于该出手，不亮边
const KH_SU_STORE=new Set(['猎雷','火印','灯盏','甘霖','鸦印','钟阵','修补','割伤','裂伤','毒泉','圣火','刀影','石甲','护符','月华']);
// 只有四件时，多半是「接下来几下更疼」，攒满了也不用特意去按。只有这几样攒满了该放对应的技能
const KH_SU_GO=new Set(['光锤','赤月','剑气','毒牙','寒弹']);
// 不是数几下的几套，换个说法。返回 [数字, 进度, 名字]
const KH_SU_SAY={
  '天幕%':(v,m)=>[v+'%',v/m,'天幕'],
  毒泉:(v,m)=>[v?v+'秒':'没开',v/m],
  割伤:(v,m)=>[v?v+'秒':'没挂',v/m],
  裂伤:(v,m)=>[v?v+'秒':'没挂',v/m],
  圣火:(v,m)=>[v?v+'秒':'没点',v/m],
  光锤:v=>[v?'已亮':'未亮',v]
};
// 只凑到四件时，四件效果自己攒的那个数。没有数可数的几套不占格
const KH_SU_FOUR={
  hunter0:{2:s=>[s.wind,3,'风矢'],3:s=>[s.moon,5,'月华']},
  hunter1:{2:s=>[s.strong,2,'群狼'],3:s=>[s.joint,6,'合击']},
  hunter2:{1:s=>[s.hook,2,'蛇牙'],2:s=>[s.mines,2,'猎雷'],3:s=>[s.venom,2,'毒箭']},
  warrior0:{2:s=>[s.plates?.length,3,'石甲'],3:s=>[s.charms,2,'护符']},
  warrior1:{3:s=>[s.swords,3,'剑气']},
  warrior2:{1:(s,g)=>[s.twinEnd>g.t?s.twin:0,2,'双刃'],2:(s,g,u)=>[s.wounds?.[u.target]?.left,6,'裂伤'],3:s=>[s.furyCrit,3,'赤月']},
  rogue0:{1:(s,g,u)=>[s.wounds?.[u.target]?.left,4,'割伤']},
  rogue1:{3:s=>[s.fangs,2,'毒牙']},
  rogue2:{1:s=>[s.wind,3,'残风'],2:s=>[s.discs,2,'飞环'],3:s=>[s.spent4,4,'夜羽']},
  mage0:{1:s=>[s.candles,2,'双烛'],2:s=>[s.wave?.n,3,'热浪']},
  mage1:{1:(s,g)=>[s.crystalEnd>g.t?s.crystal:0,3,'霜晶'],3:s=>[s.instant,3,'寒弹']},
  mage2:{2:s=>[s.nails,3,'雷钉'],3:s=>[s.drum,3,'夔鼓']},
  paladin0:{1:s=>[s.embers,3,'回焰'],2:s=>[s.fire??3,3,'火印']},
  paladin1:{2:s=>[s.lamps,3,'灯盏']},
  paladin2:{1:s=>[s.charged?1:0,1,'光锤'],2:(s,g,u)=>[s.flame?.[u.target]?.n,4,'圣火']},
  priest0:{2:s=>[s.drops,3,'甘霖']},
  priest2:{2:s=>[s.burns,2,'余咒']}
};
// 套装那一格。六件看六件攒到第几下，只有四件看四件的。还没打过一下也先给出 0
function khSuStates(g,u){
  const s=u.khSu,f=u.flags||{},six=f.khSu6,tier=six||f.khSu4;
  if(!tier||!s||!khSuOn(g,u))return [];
  const four=!six&&KH_SU_FOUR[s.key]?.[tier]?.(s,g,u);
  if(!six&&!four)return [];
  const r=six?s.gauge:{value:Math.max(0,Math.floor(four[0]||0)),max:four[1],label:four[2]};
  const row=KH_V2_SETS[s.key][tier-1],e={k:six?'khSu6':'khSu4',n:'T'+tier+' · '+row[0]+(six?'':' · 四件'),
    ic:SK[u.sk?.[SK_SLOTS]]?.ic||'gem',good:true,suit:tier,label:row[0].slice(0,2),value:'',fraction:0,steps:1,
    hue:KH_SU_HUE[tier],d:khSuitText(s.key,tier,six?3:2)};
  if(!r)return [e];
  const say=KH_SU_SAY[r.label]?.(r.value,r.max);
  e.label=say?.[2]||r.label;e.value=say?say[0]:r.value>r.max?'×'+r.value:r.value+'/'+r.max;      // 有几样能一直存，超过一轮就写总数
  e.fraction=Math.min(1,say?say[1]:r.value/r.max);e.steps=say||r.max>16?1:r.max;
  e.st=r.value;
  // 攒满了等着放出来，或者效果正在跑：亮边。跑得久的把格子底下换成剩余时间
  const left=six?(s.fxUntil||0)-g.t:0;
  e.hot=left>0&&r.label!=='天幕%'||(six?!KH_SU_STORE.has(r.label):KH_SU_GO.has(r.label))&&r.max>0&&r.value>=r.max;
  if(left>0&&s.fxDur>=3){
    e.t=left;e.T=s.fxDur;e.steps=1;e.fraction=Math.min(1,left/s.fxDur);
    if(r.label==='魔血'){e.label='战魔';e.value=Math.ceil(left-1e-6)+'秒'}
  }
  return [e]
}

/* ---------- 主修自己攒的层数 ---------- */
// 主修连携攒的数在 g.khPathState 里，全自动时不算。返回点到第几层和那一份计数
function khPathNow(g,p){
  const f=p.flags,rank=!g.auto&&f.khInvest>=5?Math.min(4,Math.floor(f.khInvest/5)):0,q=g.khPathState;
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

/* ---------- 一行最多三格 ---------- */
// 只有能提前安排连招、攒资源、错开减伤或治疗的套装进度才占格。
// 每行依次是四件、六件适用的团本档次。按穿戴选择，进度归零、爆发亮起都不换位置。
// 例如破阵 T1 刀影等于目标破甲，影遁 T2 飞环、游猎 T1 蛇毒只结算自动追击。
const KH_CORE_SUITS={
  warrior0:[[2,3],[1,2,3]], warrior1:[[3],[2,3]], warrior2:[[2,3],[1,3]],
  paladin0:[[1,2],[1,2,3]], paladin1:[[2],[2]],   paladin2:[[1],[1,3]],
  hunter0:[[2,3],[1,3]],    hunter1:[[3],[1,3]],   hunter2:[[1,2,3],[2,3]],
  rogue0:[[1],[1,3]],       rogue1:[[3],[2]],      rogue2:[[1,2,3],[1,3]],
  mage0:[[1,2],[1,2,3]],    mage1:[[1,3],[1,3]],   mage2:[[2,3],[1,2,3]],
  priest0:[[2],[2]],        priest1:[[],[3]],      priest2:[[2],[1,2,3]]
};
function khCoreSuit(g,p){
  const f=p.flags,tier=f?.khSu6||f?.khSu4,key=p.khSu?.key;
  if(!tier||!KH_CORE_SUITS[key]?.[f.khSu6?1:0].includes(tier))return;
  // 回雷、夔鼓由放电结算，雷钉靠主动连环电。换下所需技能后不留永久为零的格子。
  if(key==='mage2'&&(tier===2?!p.sk.includes('m_chain'):!f.charge||!f.t_discharge))return;
  if(key==='mage1'&&!p.sk.includes('m_ice')||key==='mage0'&&!p.sk.includes('m_pyro'))return;
  if(key==='hunter2'&&!p.sk.includes('h_bomb')||key==='hunter0'&&tier>1&&!p.sk.includes('h_pierce'))return;
  if(key==='paladin2'&&!p.sk.includes('pl_judge'))return;
  return khSuStates(g,p)[0]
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
    case 'khOr:hunter2':{
      const left=(state?.eyes?.[p.target]||0)-g.t;
      if(tier>1&&left>0){
        e.label='蛇瞳';e.quiet=false;e.value=khHunSec(left);e.t=left;
        return khShortCue(e,'h_bomb',KH_OR_HUN.eyeT)
      }
      return
    }
    case 'khOr:hunterC':return e.swap?khShortCue(e,'h_quick'):null;
    case 'khOr:rogue0':{
      const fill=e.label==='攒满';
      if(!fill&&e.label!=='三影')return;
      const duration=fill?KH_ROG.shade.fill:KH_ROG.shade.wait;
      e.t=e.fraction*duration;
      return khShortCue(e,fill?'r_stab':'r_exec',duration)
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
  const main=khMainStatus(g,p),suit=khCoreSuit(g,p);
  const core=khOrangeCue(g,p,khOrStatus(g,p)),common=khOrangeCue(g,p,khOrStatus(g,p,true));
  if(main)add(main);
  if(core)add(core);
  if(common){
    // 戒律和咒系同时有主修、职业橙和套装时，静心仅在真正可瞬发时提示。
    if(common.k==='khOr:priestC'&&main&&core&&!core.minor&&suit){
      if(common.t>0)add(khShortCue(common,'p_smite'))
    }else add(common)
  }
  if(suit)add(suit);
  return main
}
const CORE_CELL=58;
const khCoreCell=e=>!e.minor&&(e.k==='khMain'||e.k==='khSu6'||e.k==='khSu4'||e.k.startsWith('khOr:'));
function khCoreStates(c,p,list,cx,y,w){
  // 同一排放不下的有效状态保留原点击详情，交给小图标。没有有效状态不预留高度。
  const fit=Math.min(3,Math.max(1,Math.floor(w/CORE_CELL)));
  const cells=list.filter(khCoreCell).slice(0,fit);
  if(cells.length)khOrStrip(c,p,cells,cx,y-3-ST_SZ.me/2,w);
  return {up:cells.length?ST_SZ.me+6:0,used:new Set(cells)}
}
