// 复用旅人原有的团本性格。姓名和职业不受战斗席位、固定队切换或换周影响。
function ksTankStyle(npc){
  const key=raidCrewStyle(npc.n??npc.name,npc.c??npc.cls,'tank')[1];
  return key==='tk'?'稳健':key==='me'?'激进':'均衡';
}

// 只记这趟的上一波。按实际接战组数摊时间，短拉、临时收手不算原计划的组数。
function ksPullFeedback(g,{count,seconds,minTank,minParty,deaths,wipe}){
  if(!g.ks||!count)return;
  const per=seconds/count;
  const danger=wipe||deaths>0||minTank<.25||minParty<.2;
  const healthy=minTank>=.65&&minParty>=.6;
  // 头领本身较耗时。激进型在全队血线稳定时能接受更慢的进度，双拉慢时最多维持双拉。
  const tolerance=healthy&&ksTankStyle(g.tank)==='激进'?1.6:1;
  const strained=minTank<.45||minParty<.4||per>=(count>1?15:24)*tolerance;
  const quick=per<=8&&healthy;
  g.ks.pullLast={
    count,
    // 上一波出现减员、濒死就只拉一组。两组打得一般就维持，顺利才考虑第三组。
    cap:danger?1:strained?Math.max(1,count-1):count===2&&!quick?2:3,
    bonus:quick?1:0
  };
}

const KS_PULL_AOE=new Set(['w_quake','w_army','pl_storm','pl_ground','pl_ray','h_bomb','h_bite','h_rain',
  'h_locust','h_pierce','r_cloud','r_phantom','m_meteor','m_phoenix','m_chain','m_freeze','p_soulburn']);
const KS_PULL_DEF=new Set(['w_wall','w_mount','pl_shield','pl_ward']);

// packs 按实际选路排序，每项都是活怪数组。eta 从首次接战起算，包含去后续怪群的路程。
// 这里不改路线、不碰技能、不消耗随机数。高熟练只预判技能转好，不替玩家按爆发。
function ksPullPlan(g,tank,packs,eta=[]){
  const k=g.ks;
  if(!k||!g.tw||tank?.kind!=='bot'||tank!==g.tank||!tank.alive||tank===g.player)
    return {count:1,reason:'不接管'};
  const style=ksTankStyle(tank),xp=ksExperience(g,tank),last=k.pullLast;
  const one=reason=>({count:1,style,xp,reason});
  if(packs.length<2)return one('单组');
  // 饕餮周起手双拉时，队伍压平血线导致首杀太迟，多名远程会在减员前持续攻击后排。
  // 首波单拉观察治疗和耗时，之后仍由上述实战反馈决定。玩家坦克手动拉怪不受影响。
  const opening=k.lv===20&&!last&&!k.sup&&!g.tw.next;
  if(opening&&k.has.taotie)return one('饕餮首波单拉');
  // 宫门的两只化蛇隔组施放唤水，带怪赶路会把后排留给第二只。
  // 星陨第一间只清两队，不把第一条岔路的敌人一起拖回门口。
  if(opening&&g.dgId==='xuangong')return one('宫门先断唤水');
  // 饕餮要求压平血线。风鸣台隔桥双拉会把读治疗和惊鸣的两拨远程同时留在后排。
  // 寒泉渡的潮音和多只蠃鱼也应分开，避免激进坦克带着读条怪过桥。
  if(k.lv===20&&g.dgId==='tiangui'&&k.has.taotie){
    const [a,b]=packs;
    if(a.some(e=>e.mob==='tg_qitu')&&b.some(e=>e.mob==='tg_suanyu')&&b.some(e=>e.mob==='tg_feiyi'))
      return one('风鸣台分批断法');
    if(a.some(e=>e.mob==='tg_chiru')&&b.filter(e=>e.mob==='tg_luoyu').length>=2)
      return one('寒泉渡先断潮音')
    // 饕餮压血时不能让翻鳞与两名会读怪笑的治疗怪叠在一起。
    if(a.some(e=>e.mob==='tg_feiyi')&&b.filter(e=>e.mob==='tg_qitu').length>=2)
      return one('风雪台先绕翻鳞')
  }
  // 毕方需要分散，带着撞潮过桥再引三只雷翅，队伍在暗流隘口缺少侧移空间。
  if(k.lv===20&&g.dgId==='liubo'&&k.has.bifang&&packs[0].some(e=>e.mob==='lb_ge')&&
     packs[1].filter(e=>e.mob==='lb_luo').length>=3)return one('隘口分开躲火');
  // 镜池的两个旱啼要分别打断。饕餮压血期间不能再拖着唤水跨桥去接这两只。
  if(k.lv===20&&g.dgId==='xuangong'&&k.has.taotie&&packs[0].some(e=>e.mob==='xg_huashe')&&
     packs[1].filter(e=>e.mob==='xg_yong').length>=2)return one('镜池先断唤水');
  const aggressive=style==='激进',bridge=eta[1]>5.5;
  if(bridge&&(!aggressive||eta[1]>10))return one('第二组太远');
  if(last?.cap===1)return one('上波吃紧');
  if(xp<4&&!aggressive)return one('谨慎试探');
  const heal=g.party.find(u=>roleOf(u)==='heal');
  if(!heal||g.party.some(u=>!u.alive)||heal.stun>0||tank.stun>0)return one('队友未就绪');
  const mana=heal.res/Math.max(1,heal.resMax);
  const health=Math.min(...g.party.map(u=>u.hp/u.hpMax));
  if(mana<.35||tank.hp<tank.hpMax*.7||health<.55)return one('恢复不足');

  // 约七成时间留给小怪和路程，每个已打完的首领占一成，尾王的预算始终留到最后。
  const bosses=g.tw.front>7?2:g.tw.front>3?1:0;
  const late=k.go&&ksTime(g)>k.limit*(.7*k.sup/KS_NEED+.1*bosses)+30;
  const fit=mana>=.6&&health>=.85;
  // 激进型可以在初遇本周词缀时试双拉。队伍未恢复就不冒险。
  if((bridge||xp<4)&&!fit)return one('谨慎试探');
  const base=(xp>=10?2:xp>=7?1.5:xp>=4 ? .5:0)+(aggressive?1:style==='稳健'?-1:0)
    +(last?.bonus||0)+(fit ? .5:0)+(fit&&late ? .75:0);
  const dps=g.party.filter(u=>roleOf(u)==='dps');
  const trained=xp>=7||aggressive&&xp>=4;
  const cap=Math.min(packs.length,last?.cap??3,trained&&fit?3:2,opening&&g.dgId==='ruins'?2:3);
  for(let n=cap;n>=2;n--){
    const mobs=packs.slice(0,n).flat();
    // ksBig 也会标记血量略厚的普通怪，只有真正的精英或首领必须单打。
    if(mobs.some(e=>e.elite||e.kind==='boss'))continue;
    // 高层三连拉的长距离接怪容易让第一组越过坦克切后排。超过 13 秒先收齐两组。
    if(n===3&&k.lv>=18&&eta[2]>13)continue;
    // 高层多只怪同时释放近身范围技，叠在桥头时没有足够的躲避空间。
    if(n===3&&k.lv>=18&&mobs.filter(e=>e.abil.some(s=>s.a.k==='pbaoe')).length>=5)continue;
    const look=(xp>=10||aggressive&&xp>=4)&&eta[n-1]>0?eta[n-1]+1:0;
    const ready=(u,id)=>id&&u.sk.includes(id)&&!(u.cds[id]>look)&&u.res+look*u.resRegen>=SK[id].cost;
    const burst=u=>!(u.stun>0)&&(khBurstLeft(g,u)>look||ready(u,u.sk[SK_SLOTS]));
    const defensive=burst(tank)||tank.sk.some(id=>KS_PULL_DEF.has(id)&&ready(tank,id))||
      ['wall','immune'].some(id=>hasBuff(tank,id)?.t>look);
    const damage=dps.filter(burst).length;
    const area=dps.filter(u=>u.sk.some(id=>KS_PULL_AOE.has(id)&&ready(u,id))||
      u.flags.t_backcut||u.flags.t_chase||u.flags.t_icesplit||u.flags.t_windblade).length;
    const kicks=g.party.filter(u=>!u.stun&&ready(u,INTR_SK[u.cls])).length;
    const casters=mobs.filter(e=>e.abil.some(s=>s.a.intr)).length;
    const heals=mobs.filter(e=>e.abil.some(s=>s.a.eff==='heal')).length;
    const heavy=mobs.filter(e=>e.ksBig).length;
    // 计时落后和激进型都不能绕过保命条件。第三组需与输出玩家的主修爆发同拍。
    if(heals>kicks||(!defensive&&mana<.6))continue;
    if(bridge&&(!defensive||!area))continue;
    if(n===3&&(!defensive||damage<2||!area||dps.includes(g.player)&&!burst(g.player)))continue;
    const cost=(n===3?3.75:1.75)+.25*heals+.25*Math.max(0,casters-kicks)+.1*heavy
      +(k.has.jiuying ? .5:0)+(k.has.taotie ? .25:0)+(k.has.xingtian&&heavy ? .5:0);
    const budget=base+(defensive?1:0)+(damage>=2?1:0)+(area>=2 ? .5:area?0:-.5);
    if(budget>=cost)return {count:n,style,xp,reason:late&&fit?'追赶进度':'安全合拉',budget,cost};
  }
  return one('风险过高');
}
