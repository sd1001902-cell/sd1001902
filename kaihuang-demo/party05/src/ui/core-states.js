/* 核心增益和日常增益分开画，规矩是玩家 2026-12-25 定的：
   · 核心：看一眼数字就决定下一下按什么的。全画在血条上方，一直在，位置不动。
     一条底板分几格，核心橙、通用橙、套装；底板和血条之间一排小格，是主修自己攒的层数。
   · 日常：增减益、护盾、爆发、全队增益、首领点名，缩成小圆圈排在最上面一行。
   以后新加的状态先想好归哪一边。这里只读，不改战斗状态。 */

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
// 每个主修最多一种：n 现在几层，max 攒满几层，part 下一层攒了几成，room/more 另外多存的，t/T 多久不续就散，
// over 满层以后又攒了几下，same 说的是同一件事的小圆圈，不再画
function khMainStatus(g,p){
  const f=p?.flags;
  if(!f||g.kind!=='field'&&g.kind!=='dungeon'||/^(arena|bg|pvp)$/i.test(g.mode))return null;
  // 等级低、还没点出主修时，看学会了哪一样
  const b=f.khBranch||(p.cls==='warrior'?f.fury?3:f.sunder?2:0:f.charge||f.seal?3:0);
  const t=g.byId[p.target],foe=t?.alive&&t.team!==p.team?t:null,{rank,s}=khPathNow(g,p);
  const on=id=>{const z=foe&&hasBuff(foe,id,p.id);return z?.t>0?z:null},stk=id=>p.stk?.id===id?p.stk:null;
  const row=(label,z,max,ic,hue,d,o)=>{
    const n=Math.max(0,Math.min(max,Math.floor(z?.n||0)));
    return {k:'khMain',n:label,label,value:n+'/'+max,good:true,num:n,max,ic,hue,d,t:n&&z.t>0?z.t:0,T:o?.T||0,...o}
  };
  switch(p.cls){
    case 'rogue':{
      const room=khComboRoom(g,p),more=khComboSpare(g,p);
      return row('连击点',{n:p.cp},5,'slash','#ffd766','撕裂、背刺攒连击点，处决一次花光，花得越多越疼。'+(room?'青丘藏锋另外存着 '+more+'/'+room+' 点。':''),{room,more})
    }
    case 'warrior':
      if(b===2&&f.sunder)return row('破甲',on('sunder'),t2cap(p),'sx_sunder','#ffb27a','重斩给目标叠一层，每层让你打它多 5% 伤害，12 秒不续就散。叠满放断岳最疼。',{T:12});
      if(b===3&&f.fury){
        const max=t2fury(p),over=rank>=2&&stk('fury')?.n>=max?s.gain||0:0;
        return row('血怒',stk('fury'),max,stTI('fury','flame'),'#ff8a5c','暴击叠一层，每层伤害 +4%，8 秒不续就散。'+(rank>=2?'叠满立刻送一次血刃，满了以后每再攒一轮又送一次。':'')+(over?'这一轮攒到 '+over+'/'+max+'。':''),{T:8,over})
      }
      break;
    case 'mage':
      if(b===1&&rank>=3)return row('薪火',{n:s.embers},4,stSI('m_bolt','bolt'),'#ff9957','炎弹没暴击就攒一层，攒满 4 层，下一发炎弹必定暴击。');
      if(b===2&&rank){
        const a=khReady(g,'m_ice');
        return row('玄霜',{n:a?.stacks||(a?1:0),t:a?a.until-g.t:0},khIceCap(g,p),stSI('m_ice','ice'),'#8cdcff','冰刺、寒弹约每命中三次存一层，一层换一发无视冷却的冰刺。',{T:khIceKeep(g,p),part:s.fing??.4,same:'khProc:m_ice'})
      }
      if(b===3&&f.charge)return row('充能',stk('charge'),t2charge(p),stTI('charge','quick'),'#c29cff','每放一个技能叠一层，每层伤害 +5%，'+(f.t_stormheart?8:4)+' 秒不出手就散。'+(rank?'叠满连环电立即就绪。':''),{T:f.t_stormheart?8:4});
      break;
    case 'hunter':
      if(b===2&&rank)return row('狰啸',{n:foe&&s.prey===foe.id?s.bites:0},5,'paw','#8fe581','契兽连着咬同一个目标 5 口，扑咬立即就绪。换目标重新数。');
      break;
    case 'paladin':
      if(b===1&&rank)return row('壁垒',{n:s.hits},5,stSI('pl_ground','ground'),'#ffdc73','站在自己的灼地里挨 5 下，下一次圣疗瞬发。');
      if(b===2&&f.t_glow)return row('光蕴',stk('glow'),5,stTI('t_glow','dawn'),'#ffdf91','读完一次圣疗攒一层，普照一次花光，每层让普照多加 '+8*f.t_glow+'%。',{T:30});
      if(b===2&&rank>=3)return row('光明降临',{n:s.dawn},3,stSI('pl_dawn','dawn'),'#ffdf91','放完 3 次强化圣疗，下一次普照治疗提高 40%，法力减半。');
      if(b===3&&f.seal)return row('圣印',on('seal'),3,'sx_seal','#ffc554','裁决给目标叠一层，叠满 3 层放审判引爆，15 秒不续就散。',{T:15});
      break;
    case 'priest':
      if(b===1&&f.t_spring)return row('春意',stk('spring'),10,stTI('t_spring','hot'),'#9fe08a','抚慰、回春每跳一次攒一层，群愈一次花光，每层让群愈多加 '+4*f.t_spring+'%。',{T:30});
      if(b===2&&rank>=3)return row('神圣屏障',{n:s.bell},3,stSI('p_bell','bell'),'#ffeb9d','放完 3 次双重庇护，下一次金钟多撑 2 秒。');
      if(b===3&&rank){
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
    // 一直在数，归零也留着，省得旁边的圆圈跟着挪
    if(p.flags.khBranch===2)out.push({k:'path:seep',n:'渗透',ic:'poison',good:true,st:s.ticks||0,stk:1,d:'自己的毒再跳 '+(6-(s.ticks||0))+' 次，下一次淬毒多结算一截毒伤。'});
    const z=s.shade;
    if(z?.until>g.t&&!z.ready&&!z.locked)add('shade','残影','shadow',z.until,6,'残影还在。两次直接暴击以后，再按影步就能回去。',z.n);
    add('back','影返歇着','shadow',s.next,5,'刚回去过，这几秒里再影步不能触发影返。')
  }
  if(p.cls==='paladin'&&p.flags.khBranch===2&&p.flags.t_glow&&rank>=3)
    add('dawn','光明降临',stSI('pl_dawn','dawn'),0,0,'放完 3 次强化圣疗，下一次普照治疗提高 40%，法力减半。',s.dawn);
  return out
}

/* ---------- 画 ---------- */
const CORE_CELL=58,CORE_PIPS=8;      // 一格最窄多少；主修小格那一排连边框多高
const khCoreCell=e=>e.k==='khSu6'||e.k==='khSu4'||e.k.startsWith('khOr:');
// 核心增益占的高度，小圆圈和开怪键往上让这么多
function khCoreStates(c,p,list,cx,y,w){
  const main=list.find(e=>e.k==='khMain'),fit=Math.max(1,Math.floor(w/CORE_CELL));
  const cells=list.filter(khCoreCell).slice(0,fit);
  let up=main?CORE_PIPS:0;const bar=y-3-ST_SZ.me/2-up;
  if(main)khCorePips(c,p,main,cx,y-1.5-CORE_PIPS/2,w,cells.length?bar:0);
  if(cells.length){khOrStrip(c,p,cells,cx,bar,w);up+=ST_SZ.me+6}
  return {up,used:new Set([...cells,...main?[main,...list.filter(e=>e.k===main.same)]:[]])}
}
// 主修攒的层数。攒一层亮一格，满了整排发亮，快散的时候闪。tipY 让说明卡越过上面那条底板
function khCorePips(c,p,e,cx,y,w,tipY){
  const x=cx-w/2,h=CORE_PIPS-3,extra=e.room||0,gap=extra?5:0,one=(w-gap)/(e.max+extra),pad=one<18?.8:1.2;
  const full=e.num>=e.max,fading=e.t>0&&e.T>=4&&e.t<Math.min(3,e.T*.4)&&Math.sin(NOW*14)<0;
  c.save();
  rr(c,x-2,y-h/2-1.5,w+4,h+3,3);c.fillStyle='rgba(11,14,21,.94)';c.fill();
  c.lineWidth=.8;c.strokeStyle=full?e.hue:'#8b7650';c.stroke();
  for(let i=0;i<e.max+extra;i++){
    const far=i>=e.max,a=x+i*one+(far?gap:0)+pad,b=one-2*pad,on=far?i-e.max<e.more:i<e.num;
    c.fillStyle=far?'#3b2f38':'#30343f';c.fillRect(a,y-h/2,b,h);
    const part=!on&&!far&&i===e.num&&e.part>0?Math.min(1,e.part):0;
    if(on||part){
      c.globalAlpha=on?fading?.35:1:.45;
      c.fillStyle=far?'#ff9cc8':e.hue;c.fillRect(a,y-h/2,on?b:b*part,h);
      // 满层以后再攒的那一轮，盖一层亮色
      if(on&&!far&&i<(e.over||0)){c.fillStyle='rgba(255,250,225,.75)';c.fillRect(a,y-h/2,b,h)}
      else if(on){c.fillStyle='rgba(255,255,255,'+(full?.38:.2)+')';c.fillRect(a,y-h/2,b,h*.42)}
      c.globalAlpha=1
    }
  }
  c.restore();
  HUD.stHit.push({x:cx,y,r:CORE_PIPS/2+1,half:w/2,e,u:p.id,mode:'me',tipY})
}
