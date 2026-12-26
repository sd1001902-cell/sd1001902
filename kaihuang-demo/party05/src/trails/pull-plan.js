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
  const aggressive=style==='激进',bridge=eta[1]>5.5;
  if(bridge&&(!aggressive||eta[1]>10))return one('第二组太远');
  if(last?.cap===1)return one('上波吃紧');
  if(xp<4&&!aggressive)return one('谨慎试探');
  const heal=g.party.find(u=>roleOf(u)==='heal');
  if(!heal||g.party.some(u=>!u.alive)||heal.stun>0||tank.stun>0)return one('队友未就绪');
  const mana=heal.res/Math.max(1,heal.resMax);
  const health=Math.min(...g.party.map(u=>u.hp/u.hpMax));
  if(mana<.35||tank.hp<tank.hpMax*.7||health<.55)return one('恢复不足');

  // 对照 5、15、20 层约 45、52、55 装等。偏离基准只调整风险偏好，不改战斗数值。
  const il=g.party.reduce((sum,u)=>sum+(u.gear?.il??u.il??0),0)/g.party.length;
  const spare=il-42-k.lv*2/3,gear=clamp(spare/4,-1,1);
  // 约七成时间留给小怪和路程，每个已打完的首领占一成，尾王的预算始终留到最后。
  const bosses=g.tw.front>7?2:g.tw.front>3?1:0;
  const late=k.go&&ksTime(g)>k.limit*(.7*k.sup/KS_NEED+.1*bosses)+30;
  const fit=mana>=.6&&health>=.85;
  // 激进型可以在初遇本周词缀时试双拉。装备吃力、队伍未恢复就不冒险。
  if((bridge||xp<4)&&(!fit||spare < -5))return one('谨慎试探');
  const base=(xp>=10?2:xp>=7?1.5:xp>=4 ? .5:0)+(aggressive?1:style==='稳健'?-1:0)
    +gear+(last?.bonus||0)+(fit ? .5:0)+(fit&&late ? .75:0);
  const dps=g.party.filter(u=>roleOf(u)==='dps');
  const trained=xp>=7||aggressive&&xp>=4&&spare>=0;
  const cap=Math.min(packs.length,last?.cap??3,trained&&fit&&spare>=-5?3:2);
  for(let n=cap;n>=2;n--){
    const mobs=packs.slice(0,n).flat();
    // ksBig 也会标记血量略厚的普通怪，只有真正的精英或首领必须单打。
    if(mobs.some(e=>e.elite||e.kind==='boss'))continue;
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
