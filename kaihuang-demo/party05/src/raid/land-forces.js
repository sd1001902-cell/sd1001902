// 十人团沿途战斗。只为每局绑定新编队，不修改地图蓝图。
const KH_FORCE_HP={youdu:[344000,538000,705000],tianqing:[492000,691000,1010000]};
// 鸣石的冲林会迫使近战追赶，为这组单独预留移动时间。
const KH_FORCE_ELITE_K={youdu:[1.04,1,1,1,1.10,1.07],tianqing:[.85,1.13,1.04,1.05,1.13,1]};
// 英雄守军只吃通用的英雄生命倍率，保留两地独立配置以便校验。
const KH_FORCE_HERO={youdu:1,tianqing:1};
const KH_FORCE_CAPTAINS={
  youdu:['断狱使·孟槐','镇枷将·马腹','风穴统领·马腹','覆面匠·孟槐','照影师·合窳','监火官·那父'],
  tianqing:['试剑官·鸣石','擎云使·赤翎','霜阶守将·远山','雷铸师·离火','司潮使·归渊','天门将·玄戈']
};
// 前哨挂在负责的首领名下，同一区的两条路独立解锁。队员编号按初始阵型确定，
// 不随击杀、战斗编号和周中重进变化。幽都四队支援受旧支线调动，不影响具名精英。
const KH_FORCE_PRISON=[
  [[1,'e1',2],[2,'g1'],[3,'v1']],
  [[5,'g2'],[6,'e2'],[6.5,'g3']],
  [[8,'r1'],[8.5,'g4'],[9,'g5'],[9.5,'g6'],[10.5,'e3']],
  [[11,'v2'],[11.5,'g7']],
  [[13,'r2'],[14,'g8'],[14.2,'g9'],[15.2,'g10']],
  [[15.4,'g11'],[16,'e4'],[18,'g12'],[16.5,'g13'],[14.4,'e5']],
  [[19,'r3'],[19.4,'g14']],
  [[20.5,'g15'],[21,'r4'],[21.5,'g16'],[19.6,'e6'],[21.7,'v3']]
];
// 天倾的据点分在河口两岸和桥口，不和原地标、巡逻队相互覆盖。
// 新增行格式为队号、编制、相对前哨中心的偏移坐标、领队和随从。
const KH_FORCE_SKY=[
  [[1,'g1'],[2,'g2'],[2.5,'e1',-230,305,'bingfeng jufu bingfeng']],
  [[4,'g3'],[5,'g4'],[5.5,'v1',48,354,'manman min min manman']],
  [[7,'g5'],[8,'g6'],[8.5,'e2',311,-92,'hui xixi hui']],
  [[9.5,'g7',252,228,'xixi cong'],[10,'g8'],[10.5,'e3',288,-237,'cong xixi cong']],
  [[12,'g9'],[12.4,'g10',-180,294,'panzu yiji'],[13,'e4',268,-226,'yiji panzu panshe']],
  [[15,'g11'],[16,'g12'],[16.5,'v2',198,256,'panshe panshe panzu panzu']],
  [[18,'g13'],[19,'g14'],[19.5,'e5',467,-115,'shuijing tongtou fuyue']],
  [[21,'g15'],[21.25,'v3',414,222,'shuijing shuijing tongtou tongtou'],[22,'g16'],[22.5,'e6',-420,-201,'fuyue tongtou shuijing']]
];
function khForceDeploy(g,opts={}){
  if(g.landForces||g.ks||!g.raid||!KH_FORCE_HP[g.dgId])return;
  const id=g.dgId,yd=id==='youdu',m=g.map,groups={},army=g.landForces={post:[]};
  g.landPace=opts.landPace||g.landPace||'standard';
  for(const e of g.units)if(e.pk&&e.team===1)(groups[e.pk.o]||=[]).push(e);
  const reinforcement=(a,o,dx,dy,spec)=>{
    const z=yd?null:m.zones[a.zone-2],x=yd?2700:z.x+dx,y=yd?120:z.y+dy;
    const keys=yd?['t_mafu','t_jiao','t_jiao']:spec.split(' ').map(k=>'tq_'+k);
    const slots=yd?[[0,0],[-59,38],[59,-38]]:[[0,0],[-57,-37],[56,-39],[0,55]];
    const mobs=keys.map((mob,i)=>[mob,...slots[i]]);
    const pk={o,reg:a.reg,at:[x,y],mobs,aggro:177,...(yd?{march:'east'}:{land:z.id,end:a.boss})},pack=2600+Math.round(o*10);
    const team=mobs.map(([mob,dx,dy])=>{
      const e=mkMob(g,mob,g.dg.lv,x+dx,y+dy,{pack,hpK:m.hpK,dmgK:m.dmgK});
      e.pk=pk;e.pkOff=[dx,dy];e.aggro=pk.aggro;return e
    });
    if(!yd)g.khLand.groups[o]=team;
    g.objs.push({o,reg:pk.reg,pack});return team
  };
  for(const [idx,rows] of (yd?KH_FORCE_PRISON:KH_FORCE_SKY).entries()){
    const a=m.arenas[idx];
    if(!g.bossU.some(b=>b.mob===a.boss&&b.alive)){
      // 兼容已清一王的旧周进度，整队撤走，不能据此领装备。
      if(yd)for(const [o] of rows)for(const u of groups[o]||[])if(u.alive)m7Gone(u);
      continue
    }
    for(const [o,tag,dx,dy,spec] of rows){
      const team=groups[o]||reinforcement(a,o,dx,dy,spec);
      const n=tag.slice(1),kind=tag[0]==='e'?'elite':tag[0]==='v'?'event':'pack';
      const code=kind==='pack'?(tag[0]==='r'?'reserve':'guard')+n.padStart(2,'0'):kind+n;
      const pk={...team[0].pk,forceKind:kind,forceId:code,forceEnd:a.boss};
      Object.defineProperty(pk,'team',{value:team});
      const lead=team[yd&&o===1?2:0],captain=kind==='elite',ev=kind==='event';
      const weights=team.map(e=>e.def.hp*(e===lead&&captain?1.65:1)),w=weights.reduce((s,x)=>s+x,0);
      const hp=KH_FORCE_HP[id][captain?1:ev?2:0]*(captain?KH_FORCE_ELITE_K[id][Number(n)-1]:1)*(g.heroic?KH_FORCE_HERO[id]*KH_HEROIC.mob.hp:1)*lvK(g.dg.lv)*(g.hpT||1);
      for(const [i,e] of team.entries()){
        e.pk=pk;e.landKey=code+'-'+i;
        e.aggro=Math.min(e.aggro||181,yd?211:175);
        // 沿用领队原技能与巡逻，在每局实例上按队伍总量分配血量。撤兵保留死亡状态。
        e.hpMax=Math.round(hp*weights[i]/w);if(e.alive)e.hp=e.hpMax;
        // 原同游回血按基础小怪总生命的百分比计算，扩编后仅在此队设置上限。
        // 保留聚团的减伤与回血，任何队伍都能用控制和集火打破。三祝和秘境沿用旧规则。
        if(!yd&&o===8&&e.mob==='tq_xixi'){
          e.def={...e.def,m7:e.def.m7.map(a=>a.k==='bond'?{...a,guard:.80,heal:Math.min(.0007,1150/e.hpMax)}:a)};
        }
        // 水咒、回流按扩编后生命的 25% 回血，漏断一次足以抵消整队十几秒的输出。
        // 只改本局的读条，不动 MOB 原表、旧入口和首领召唤物。
        for(const slot of e.abil)if(slot.a.eff==='heal')slot.a={...slot.a,pct:Math.min(slot.a.pct,.06)};
        e.pow*=e===lead&&captain?2.95:ev?1.93:2.28;
        if(e===lead&&captain){
          e.landElite=n;e.elite=1;e.name=(n==='6'?'守门·':'')+KH_FORCE_CAPTAINS[id][Number(n)-1];
          e.def={...e.def,n:e.name,elite:1};
        }
      }
      // 只延长翼骨栈道原有巡线到风巢门口。沿直走廊巡逻，不迁移出生点和重置点。
      if(yd&&code==='guard07')pk.pat=[pk.pat[0],[1810,-5590]];
      if(code===(yd?'guard07':'guard06'))army.watch=pk;
      army.post.push(pk);
    }
  }
  g.objs.sort((a,b)=>a.o-b.o);
}
// 开战、警戒、鸣哨和伤害使用同一规则。按编队而非队长存活判定，
// 击倒队长后的剩余护卫仍在战斗中，不能再自动卷进下一组。
// 上面这条只管自动惊动、溅射和电脑队友。玩家自己选中、自己出手的那一组，什么时候都拉得动（用户 2027-01-01：打着 A 组开不了 B 组）。
// sure 是技能自己传过去的，比如瘟疫蔓延，不要求先选中。
const khOwnPull=(g,e,by,sure)=>!!by&&by===g.player&&!by.khBasicAct&&(!!sure||by.target===e.id);
function khForceCanPull(g,e,own){
  const pk=e.pk;
  if(!g.landForces||!pk?.forceId||e.combat)return true;
  if(g.seal)return g.raidPatrol?.joined===pk;
  if(own||g.landPace==='bold')return true;
  for(const other of g.landForces.post){
    if(other===pk)continue;
    if(g.landPace!=='careful'&&pk.forceKind!=='elite'&&other.forceKind!=='elite')continue;
    if(other.team.some(v=>v.alive&&v.combat&&!v.reset))return false;
  }
  return true
}
function khForceNext(g,boss){
  if(!g.landForces||!boss||boss.combat||boss.alive===false)return null;
  const name=typeof boss==='string'?boss:boss.mob||boss.boss;
  for(const pk of g.landForces.post)if(pk.forceEnd===name){
    const e=pk.team.find(u=>u.alive);
    if(e)return e
  }
  return null
}
// 可选清剿的导航仍用 khForceNext。只检查对应房间的守门本人，不用队伍存活数。
function khRaidGatekeeper(g,b){
  if(!g.raid||g.ks||!b||b.combat||b.alive===false)return null;
  const id=typeof b==='string'?b:b.mob||b.boss;
  if(g.courtMarch&&id==='nt_king')
    return g.ntLife.groups.warden?.find(e=>e.alive&&e.courtElite==='warden')||null;
  if(g.landForces&&(id==='t_taotie'||id==='tq_gonggong')){
    const pk=g.landForces.post.find(v=>v.forceEnd===id&&v.forceId==='elite6');
    return pk?.team.find(e=>e.alive&&e.landElite==='6')||null;
  }
  return null;
}
function khForceBlocked(g,e){return !!g.landForces&&!!khRaidGatekeeper(g,e)}
// 只有指定的巡线靠近首领房。读现存小队的实际脚点，绕开或提前清掉就没有援军。
// 封场期间只给这一队一次机会，警戒后离开即可避战。已有尾随队伍时不再增援。
function khRaidWatch(g,army){
  const pk=army.watch,seal=g.seal,p=g.player;
  if(!seal)g.raidPatrol=null;
  if(!pk||!pk.pat||g.khRegrouping||g.state!=='play')return;
  const mob=pk.forceEnd||'nt_'+pk.end;
  if(seal){
    const b=g.byId[seal.b];
    if(!b?.alive||!b.combat||b.mob!==mob)return;
    if(g.raidPatrol?.seal!==seal){
      const busy=g.units.some(v=>v.team===1&&v.alive&&v.combat&&!v.reset&&(v.pk?.forceId||v.pk?.life));
      g.raidPatrol={seal,done:busy};
    }
    if(g.raidPatrol.done)return;
  }
  const r=seal?g.raidPatrol:army;
  if(r.watchNext>g.t)return;
  r.watchNext=g.t+.2;
  const team=pk.team||g.ntLife.groups[pk.life];
  if(!team||!p.alive||p.swal>0||team.some(v=>v.alive&&(v.combat||v.reset))||
     !g.bossU.some(v=>v.mob===mob&&v.alive)||regionAt(g.map,p.x,p.y)?.id!==pk.reg){
    r.watchAt=0;return
  }
  const visible=v=>g.ydRaid?!ydLockedMob(g,v)&&ydFree(p.x,p.y,v.x,v.y,0):
    g.khLand?!khLandLock(g,g.map.zones[pk.land-1])&&cragFree(g.map,p.x,p.y,v.x,v.y):
    ntRegionOpen(g,pk.reg)&&(!pk.after||g.ntLife.flags[pk.after])&&!ntTerrainPath(g,v,p.x,p.y);
  const e=team.find(v=>v.alive&&dist(v,p)<(seal?320:570)&&visible(v));
  const tell=(text,dur,ok=false)=>ev(g,{k:'khDuty',task:'patrol',u:p.id,text,dur,ok});
  if(!e){
    if(seal&&r.watchAt){
      r.done=true;tell('已避开巡逻队',1.9,true);
    }
    r.watchAt=0;return
  }
  if(!seal){
    if(!r.watchAt&&!(r.watchQuiet>g.t)&&!raidFighting(g)&&dist(e,p)>e.aggro){
      r.watchAt=1;r.watchQuiet=g.t+12;tell('可先杀'+e.name+'巡逻队，或开怪后远离巡线',3.5)
    }
    return
  }
  if(!r.watchAt){
    r.watchAt=g.t+5;tell(e.name+'巡逻队警戒 · 5秒内远离可避战',5);return
  }
  if(g.t<r.watchAt)return;
  r.done=true;r.joined=pk;
  engage(g,e,g.tank?.alive?g.tank:p);
  if(e.combat)tell(e.name+'巡逻队参战 · 注意侧翼',3.5);
  else r.joined=null
}
// 英雄前哨的激进行军。锁定本次接战策略；整队脱战后再重新判定。
// 两坦站住、后排齐整才能把守军的火力引回阵中。独立场景伤害通过原结算，
// 不记到某个角色的技能、仇恨或吸血上，不攻击未入战者。
function khMarchReady(g){
  return g.tanks.length===2&&g.tanks.every(v=>v.alive&&!v.swal&&v.hp>v.hpMax*.45)&&
    g.party.filter(v=>v.alive).length>=9&&g.heals.length===2&&g.heals.every(v=>v.alive)
}
function khCrossfire(g,a,live){
  if(!g.heroic||g.ks||!g.landForces||g.state!=='play')return;
  if(!live.length){a.column=null;return}
  const c=a.column??={rush:g.landPace==='bold',next:g.t+10,shots:0};
  if(!c.rush||g.t<c.next)return;
  c.next=g.t+8;
  if(!khMarchReady(g)){c.shots=0;khLandTell(g,'反制中断 · 稳住双坦与治疗',false);return}
  // 稳住阵线才会增加后续齐射强度。丢掉一次反制后从第一轮重新开始。
  const wave=g.ydRaid?Math.min(.30,.06+.075*c.shots):Math.min(.11,.05+.015*c.shots);
  const source={id:0,team:1,dmg:0,kind:'trap'};
  for(const pk of live)for(const u of pk.team){
    if(!u.landKey||u.team!==1||!u.alive||!u.combat||u.reset||g.t-u.combatT<4||u.hp>=u.hpMax)continue;
    if(!g.tanks.some(v=>dist(v,u)<450))continue;
    const dmg=dealDmg(g,source,u,u.hpMax*wave,{raw:1,nocrit:1,khExtra:1,khWeapon:1,khN:'守军交火'});
    if(dmg>0)ev(g,{k:'khCrossfire',t:u.id,v:dmg})
  }
  if(source.dmg>0){
    c.shots++;a.shots=(a.shots||0)+1;
    // 幽都的头两次交火仍在第 10、18 秒。保持阵线并连续命中，才进入密集齐射。
    if(g.ydRaid&&c.shots>=2)c.next=g.t+4;
    if(c.shots===1)khLandTell(g,'反制成功 · 守军阵中交火',true)
  }else if(g.ydRaid)c.shots=0;
}
function khForceTick(g){
  const a=g.landForces,p=g.player;
  if(!a)return;
  khRaidWatch(g,a);
  if(g.state!=='play'||g.seal||g.khRegrouping){a.column=null;return}
  // 阵亡或被吞的领队不能增拉。已接战的守军仍按所有存活成员的战况行动。
  if(!g.party.some(v=>v.alive&&!v.swal)){a.column=null;return}
  const live=a.post.filter(pk=>pk.team.some(e=>e.alive&&e.combat));
  for(const pk of live)khForceDrill(g,pk);
  if(g.state==='play')khCrossfire(g,a,live);
  if(g.state!=='play'||!p.alive||p.swal>0)return;
  if(live.length&&g.landPace!=='careful'&&!g.bossU.some(b=>b.alive&&b.combat)){
    // 激进允许同一前哨的精英和护卫一起接战。最多三队、一位精英，危险时停止增援。
    // 仅合拉领队身旁、可直视的队伍，不能把沿途绕过的队伍从远处拉回。
    const bold=g.landPace==='bold',first=live[0];
    if(bold){
      if(live.length>=3||live.some(pk=>pk.forceEnd!==first.forceEnd)||
          g.heals.some(u=>u.resMax&&u.res<u.resMax*.30))return;
    }else if(live.length!==1||first.forceKind!=='pack'||!khCanSupportPack(g))return;
    if(g.party.some(u=>!u.alive||u.hp/u.hpMax<(bold?.56:.66)))return;
    for(const pk of a.post)if(pk.forceEnd===first.forceEnd&&!live.includes(pk)){
      if(!bold&&pk.forceKind!=='pack'||pk.forceKind==='elite'&&live.some(p=>p.forceKind==='elite'))continue;
      const e=pk.team.find(u=>u.alive&&!u.combat&&!u.reset);
      if(!e||dist(e,p)>(bold?320:e.aggro))continue;
      if(g.ydRaid?(ydLockedMob(g,e)||!ydFree(e.x,e.y,p.x,p.y,0)):!khLandCanEngage(g,e))continue;
      engage(g,e,g.tank?.alive?g.tank:p);break
    }
  }
}
// 额外攻击先独立预警再结算。队长死亡、脱战或昏迷都能打断指令；
// 已离弦的箭和已抛出的落石归通用地面机制判定，继续使用普通减伤和仇恨。
function khForceStrike(g,pk,e,d){
  const yd=g.ydRaid,team=g.party.filter(v=>v.alive&&!v.swal);
  if(!team.length)return;
  const front=g.byId[e.target]?.alive?g.byId[e.target]:g.tanks.find(p=>p.alive)||team[0];
  const back=team.filter(v=>!isTank(g,v)).sort((a,b)=>dist(b,e)-dist(a,e));
  const far=back[d.round%Math.min(3,back.length)]||front;
  const aides=()=>pk.team.filter(v=>v!==e&&v.alive&&v.combat&&!v.reset);
  const hurt=(u,k,n)=>{if(g.state==='play'&&u?.alive)raidHit(g,e,u,k*(g.heroic?1.09:1),n)};
  const pulse=(k,n)=>{for(const u of team)hurt(u,k,n)};
  const warn=(s,delay,fn)=>{d.cast={s,at:g.t+delay,fn}};
  const damage=Math.round((back[0]?.hpMax||front.hpMax*.60)*(g.heroic?.58:.48));
  const circle=(v,n,r=89,t=2.1)=>addZone(g,{kind:'circle',x:v.x,y:v.y,r,n,t,dmg:damage,s:e.id});
  const line=(u,n,w=89,t=2.15,ang=0,from=e)=>addZone(g,{kind:'line',n,x:from.x,y:from.y,
    a:datan2(u.y-from.y,u.x-from.x)+ang,len:620,w,t,dmg:damage,s:from.id});
  const anchor=(u,r,need)=>d.anchor={u,r,need};
  const enough=()=>g.party.filter(p=>p.alive&&!p.swal&&dist(p,d.anchor.u)<=d.anchor.r).length>=d.anchor.need;
  const suppress=()=>{for(const v of pk.team)if(v.alive)v.stun=Math.max(v.stun||0,3.5)};
  const mark=aides()[0];
  if(pk.forceKind==='pack'){
    const move=Number(pk.forceId.slice(-2))%4;
    if(move===1){
      line(front,yd?'横锁':'劈山',104);
      warn(yd?'横锁 · 避开锁道，接住破甲':'劈山 · 侧移后准备减伤',2.7,()=>hurt(front,.64,yd?'狱锁':'铁林猛击'));
    }else if(move===2){
      circle(far,yd?'疫囊':'寒潮',111,2.3);
      warn(yd?'疫囊 · 远程分散':'寒潮 · 撤出脚下冰环',2.6,()=>pulse(.32,yd?'疫瘴':'冻浪'));
    }else if(move===3){
      for(const [i,v] of aides().slice(0,2).entries())line(back[i]||front,yd?'狱犬扑袭':'飞羽',84,2+i*.44,0,v);
      warn(yd?'扑袭 · 优先清两翼':'飞羽 · 控制两翼射手',2.75,()=>hurt(far,.28+.10*Math.min(2,aides().length),yd?'噬咬':'掠影'));
    }else{
      anchor(front,132,2);
      warn(yd?'裂地 · 近战帮坦克分担':'沉锋 · 近战帮坦克分担',2.7,()=>hurt(front,enough()?.32:.74,yd?'铁枷裂地':'沉锋'));
    }
    return
  }
  switch((yd?'狱':'墟')+pk.forceId){
    case '狱elite1':
      for(const [i,v] of aides().entries())line(back[i]||front,'狡群追咬',99,2.3+i*.53,0,v);
      warn('断狱使 · 杀狡、压哨，准备护坦',2.45,()=>hurt(front,.56+.10*aides().length,'追刑锤'));
      break;
    case '狱elite2':
      line(front,'锁链横扫',116,2.25);
      if(mark)line(far,'抵角',89,3.25,0,mark);
      warn('镇枷将 · 躲横扫，再避侧冲',2.55,()=>pulse(.39,'刑台震荡'));break;
    case '狱elite3':
      circle(far,'崩鼓',112,2.05);
      warn('风穴统领 · 晕断连续鼓击',2.55,()=>{pulse(.36,'催战鼓');d.echo={at:g.t+1.6,fn:()=>pulse(.32,'鼓击余震')}});
      break;
    case '狱elite4':
      circle(e,'裂面',148,2.35);
      for(const v of aides())circle(v,'百面齐碎',110,3.45);
      warn('覆面匠 · 先退后进，避开破面',3.8,()=>pulse(.28+.09*aides().length,'裂面回响'));break;
    case '狱elite5':{
      // 镜面蓄力中继续强打会把冲击反馈给全团。自动队员有可选护卫时会转火。
      d.mirror=e;const hp=e.hp;
      warn('照影师 · 攻击护卫，勿打镜面',3.15,()=>pulse(.26+Math.min(.27,3.4*(hp-e.hp)/e.hpMax),'照影倒灌'));break
    }
    case '狱elite6':
      line(far,'炉火',90,2.1,-.32);line(far,'炉火',90,2.1,.32);
      line(front,'开炉',116,3.37);
      warn('监火官 · 先避双焰，坦克接重击',2.78,()=>hurt(front,.79,'灼铁锤'));break;
    case '狱event1':
      for(const v of back.slice(0,2))circle(v,'疫笼破口',104,2.43);
      // 脱离毒池后压制狱卒，停止第二轮扩散。
      anchor(e,155,2);
      warn('封锁疫笼 · 两人贴近狱卒关笼',3.2,()=>enough()?suppress():pulse(.51,'笼瘴逸散'));break;
    case '狱event2':
      if(mark)line(far,'侧向风索',118,2.4,0,mark);
      anchor(e,147,2);
      warn('风眼绞盘 · 避风索，两人压住转轴',3.55,()=>enough()?suppress():pulse(.48,'风眼回转'));break;
    case '狱event3':
      line(front,'鼎桥倾覆',125,2.5);
      if(mark){pk.forceAid=mark;circle(mark,'熔鼎落地',122,2.15)}
      warn('运鼎队 · 击杀抬鼎者，避开熔鼎',3.6,()=>mark?.alive?pulse(.44,'倾覆热浪'):suppress());break;
    case '墟elite1':
      line(front,'斩木',121,2.03);line(far,'落木回摆',98,3.21);
      warn('试剑官 · 避开倒木，注意回摆',2.83,()=>hurt(front,.72,'截岳剑'));break;
    case '墟elite2':
      for(const v of back.slice(0,2))circle(v,'赤翎坠落',126,2.9);
      warn('擎云使 · 散开，优先清掉伴飞守卫',2.35,()=>pulse(.25+.107*aides().length,'坠羽长啸'));break;
    case '墟elite3':
      line(far,'逆流冰道',128,2.14);
      anchor(front,142,2);
      warn('霜阶守将 · 近战分摊寒矛',3.12,()=>hurt(front,enough()?.34:.82,'寒矛贯体'));break;
    case '墟elite4':
      for(const [i,v] of back.slice(0,3).entries())circle(v,'雷砧',94,1.94+i*.64);
      warn('雷铸师 · 连续落雷后准备抬血',3.47,()=>pulse(.41,'落砧震荡'));break;
    case '墟elite5':
      for(const [i,v] of aides().entries())line(far,'合流',87,2.17+i*.36,0,v);
      line(front,'分潮',146,3.63);
      warn('司潮使 · 让开两侧水线，再避正面',2.9,()=>pulse(.41,'倒灌'));break;
    case '墟elite6':
      line(front,'破阵戈',115,2.1);
      if(e.hp<e.hpMax*.5)line(far,'回马斩',110,3.45);
      warn('天门将 · 护坦，晕断第二击',2.65,()=>{
        hurt(front,.72,'破阵重戈');
        d.echo={at:g.t+1.68,fn:()=>hurt(front,.49,'追击')}
      });break;
    case '墟event1':
      for(const v of aides().slice(0,2))line(far,'断渡俯冲',81,2.18,0,v);
      anchor(e,145,2);
      warn('断羽渡 · 两人贴近领队压住浮桥',3.38,()=>enough()?suppress():pulse(.49,'倾桥风暴'));break;
    case '墟event2':
      if(mark)pk.forceAid=mark;
      for(const [i,v] of [e,...aides()].slice(0,2).entries())line(back[i]||front,'弩营交叉齐射',92,2.2+i*.68,0,v);
      warn('弩营 · 先杀副弩手，避开交叉火力',3.06,()=>mark?.alive?pulse(.46,'连弩弹幕'):suppress());break;
    case '墟event3':
      circle(far,'冲闸',113,2.23);
      anchor(e,174,3);
      warn('天河闸 · 三人贴近闸卫截流',3.5,()=>enough()?suppress():pulse(.54,'天河倒灌'));break;
  }
}
function khForceDrill(g,pk){
  const live=v=>v?.alive&&v.combat&&!v.reset;
  const e=pk.forceKind==='elite'?pk.team.find(v=>v.landElite&&live(v)):pk.team.find(live);
  if(!e)return;
  if(pk.drill?.owner!==e.id||pk.drill?.pull!==e.combatT){
    if(pk.forceId==='guard06'&&!g.ydRaid&&pk.team.every(v=>v.alive)){
      khLandTell(g,'同游 · 双坦把鳛鳛拉开，断开青色连线',false)
    }
    const d={owner:e.id,pull:e.combatT,next:g.t+(pk.forceKind==='pack'?8.2:6.2),round:0};
    Object.defineProperty(pk,'drill',{value:d,configurable:true});
    Object.defineProperty(pk,'forceAid',{value:null,writable:true,configurable:true});
  }
  const d=pk.drill;
  if(d.echo){
    if(e.stun>0)d.echo=null;
    else if(g.t>=d.echo.at){d.echo.fn();d.echo=null}
  }
  if(d.cast&&(g.t>=d.cast.at||e.stun>0)){
    if(!(e.stun>0))d.cast.fn();
    d.cast=d.anchor=d.mirror=pk.forceAid=null
  }
  if(g.state!=='play'||e.stun>0||e.bc||e.reset||d.cast||g.t<d.next)return;
  khForceStrike(g,pk,e,d);
  d.round++;d.next=g.t+(pk.forceKind==='pack'?17:e.hp<e.hpMax*.45?12:15.5);
}
function khForceStrip(c,g){
  if(!g.landForces||g.seal||HUD.mapBig)return;
  let active=0,job;
  for(const pk of g.landForces.post){
    const d=pk.drill;
    for(const e of pk.team)if(e.alive&&e.combat){
      active++;
      if(d?.cast&&d.owner===e.id&&d.pull===e.combatT&&(!job||d.cast.at<job.cast.at))job=d
    }
  }
  if(!active)return;
  c.save();
  if(job?.anchor){
    const {u,r,need}=job.anchor,[x,y]=W2S(u.x,u.y),rr=r*VIEW.z;
    const n=g.party.filter(v=>v.alive&&!v.swal&&dist(v,u)<=r).length;
    c.beginPath();c.ellipse(x,y,rr,rr*KY,0,0,TAU);c.lineWidth=2;
    c.strokeStyle=n>=need?'#69ffda':'#ffd36a';c.stroke();
    txt(c,n+'/'+need,x,y-rr*KY-3,'700 11px '+FONT,c.strokeStyle,'center',2);
  }
  if(!FX.banner){
    const info=job?job.cast.s+'  '+Math.max(0,job.cast.at-g.t).toFixed(1)+'s':
      (g.landForces.column?.rush?(g.ydRaid&&g.landForces.column.shots>=2?'齐射 ':'反制 ')+Math.max(0,g.landForces.column.next-g.t).toFixed(0)+'秒 · ':'交战 '+active+' 人 · ')+'精英 '+(g.landProgress?.elite?.size||0)+'/6 · '+KH_MARCH_ORDER[g.landPace][0];
    c.font='600 12px '+FONT;khRaidNote(c,info,41+(HUD.stH||0),job?'#ffe093':'#e4d4b7');
  }
  c.restore()
}

// 先保治疗，再分坦和点杀。手动点选不经过自动寻敌。
function khForceAim(g,u,foes,tg){
  if(!foes.some(e=>e.landKey))return tg;
  const tank=isTank(g,u),lead=g.tanks.find(v=>v.alive);
  let best=-Infinity;
  for(const e of foes){
    if(!e.landKey)continue;
    const pk=e.pk,victim=g.byId[e.target];
    const loose=victim?.alive&&!isTank(g,victim)&&g.t-e.combatT>.55&&!hasBuff(e,'taunt');
    const prio=tank?
      (loose?(victim.role==='heal'?24:20):0)+(u===lead?(e.landElite?10:0):(e.target===u.id?5:0)+(e.id!==lead?.target?2:0)):
      (e.bc?.intr?12:0)+(e===pk.forceAid?9:0)+(e.name.startsWith('哨兵·')?7:0)+
      (e.hp<e.hpMax*.18?3:0)+(e.landElite&&pk.forceId!=='elite2'?-2:0)+
      (e===pk.drill?.mirror?-10:0)+(e.def.prio||0);
    const score=prio-dist(u,e)/1300;
    if(score>best){tg=e;best=score}
  }
  return tg
}
// 同游的两尾鳛鳛必须由两名不同的坦克带到河口两岸。站位在同一个可行走的凸台面内，
// 不改怪物仇恨或位置。若玩家接管坦克、同伴阵亡或嘲讽不可用，仍可通过集火解围。
function khForceBond(g,u,foes){
  if(g.dgId!=='tianqing'||!isTank(g,u)||u.pick||g.seal)return false;
  const fish=foes.find(v=>v.mob==='tq_xixi'&&v.pk?.forceId==='guard06');
  if(!fish)return false;
  const pair=fish.pk.team.filter(v=>v.alive&&v.combat&&!v.reset);
  if(pair.length!==2||!g.tanks.every(v=>v.alive))return false;
  const side=g.tanks.indexOf(u);
  if(side<0||side>1)return false;
  const target=pair[side],zone=g.map.zones[fish.pk.land-1];
  const x=zone.x+(side?210:-210),y=zone.y-36;
  if(!cragCell(g.map,x,y,u.r))return false;
  u.ai.goal=null;u.target=target.id;dutyHold(u);
  // 三祝同款的单体嘲讽，禁用天赋带来的弹射、群体挑衅，避免两只反复转火。
  const id=TANK_TAUNT[u.cls],d=dist(u,target)-target.r,previous=u.m7one;
  u.m7one=1;
  if(id&&target.target!==u.id&&!hasBuff(target,'taunt')&&g.t-target.combatT>.5&&
     d<=SK[id].range&&u.sk.includes(id)&&!(u.cds[id]>0))castSk(g,u,id);
  const approaching=target.target!==u.id&&d>u.r+27;
  const still=approaching?navTo(g,u,target.x,target.y,u.r+target.r+10):navTo(g,u,x,y,19);
  botAct(g,u,target,[target],!!still,true);
  u.m7one=previous;
  return true
}
// 标准行军只看当前血量和治疗续航，不看装备评分或历史装等。
function khCanSupportPack(g){
  return g.party.every(u=>u.alive&&u.hp>=u.hpMax*.78)&&
    g.heals.every(u=>!u.resMax||u.res>=u.resMax*.5);
}
