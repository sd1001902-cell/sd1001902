// 自主团用短时间片结算一次首领战。只读成员快照，不创建 G，不改角色或社交世界。
// 复用本体血量、狂暴、伤害、关键招式时钟、天赋和公会装备。移动/施法折算为职责检定和输出窗口。
// 格式为招式键、责任分工、失误说明；同一首领有多项时分别计时。
const KH_AUTO_TASK={
  badger:[['fixate','move','追猎没拉开']],
  tusk:[['soak','stack','震地分摊人数不足']],
  golem:[['cast','kick','星骸震荡漏断'],['pads','dps','充能没及时踩掉']],
  bifang:[['los','move','焚天没躲到掩体后']],
  qinpi:[['swap','dps','双禽血量没有压平']],
  jiuying:[['chain','heal','九首连啼没抬起血线'],['half','move','水火分界站错侧']],
  gudiao:[['snatch','dps','掠食没及时救人'],['quill','move','踩到羽刺']],
  jiuweihu:[['mirror','dps','幻身没打对'],['charm','kick','媚眼没打断']],
  yayu:[['elixir','dps','没拦住不死药'],['shackle','move','桎梏没解开']],
  kui:[['ring','move','雷环没有躲开'],['bone','dps','雷骨没及时传出去']],
  daxie:[['shell','dps','缩壳时没停手，受到反伤'],['foam','dps','气泡没打掉']],
  kun:[['tide','move','涨潮没向中间收拢'],['mark','move','潮印没找对颜色']],
  tg_dashe:[['still','move','伏听时移动被咬'],['trail','move','循迹带到人群']],
  tg_longchi:[['cast','kick','龙吟漏断'],['seal','tank','没把龙螭引到符上']],
  tg_jiufeng:[['still','move','环顾时没站稳'],['circleT','move','没躲开落焰']],
  t_fei:[['plague','heal','疫潮没及时驱散'],['cone','tank','疫角扫到了人群']],
  t_taowu:[['gnaw','swap','碎骨三层未换坦'],['spread3','move','凶顽没散开']],
  t_tuo:[['brood','dps','小鼍漏了转火'],['sludge','stack','喷泥分摊不足五人',5]],
  t_qiongqi:[['split3','stack','噬义一侧不足四人',8]],
  t_lei:[['twin','swap','双首齐啄副坦没接住'],['shelter','move','焚风没进羽圈']],
  t_hundun:[['eat','heal','噬心没保住主坦'],['gather','stack','坍缩不足七人',7],['dance','move','乱舞没有跟上安全区']],
  t_yong:[['gaze','move','四目没有背身'],['scream','heal','自号打断了治疗']],
  t_taotie:[['swallow','swap','吞坦后无人接手'],['plague','heal','喷泥时疫潮扩散'],['gaze','move','四目没有背身']],
  tq_xiqu:[['gore','swap','抵角没由副坦接住'],['lanes','move','撼林踩到树影']],
  tq_kunpeng:[['cast','kick','覆海长鸣漏断'],['tether','move','羽缚连线没有解开']],
  tq_xiangliu:[['chorus','dps','断颈没封住，蛇首再生']],
  tq_chen:[['tether','move','沉锁没靠拢'],['council','swap','两祝靠得太近，同源回血']],
  tq_zhurong:[['pyre','tank','熔核没烧掉'],['kindle','heal','焚心血线没抬起来']],
  tq_ge:[['armor','dps','没有上弩车破甲'],['duel','heal','决斗队友阵亡']],
  tq_chiyou:[['fog','move','夺到的兵器没捅出去'],['stance','tank','坦克没绕到背后喝断']],
  tq_gonggong:[['ram','swap','没人接触柱'],['lanes','move','没躲过天裂']],
  nt_gargoyle:[['stone','light','石像鬼撞偏，没能击破石甲']],
  nt_wolf:[['wolf','light','狼王没踩全猎索，嚎叫伤及全队']],
  nt_count:[['coffin','dps','血池没放远，伯爵汲血']],
  nt_witch:[['witch','light','银镜化身未破，反伤压垮队伍']],
  nt_rider:[['horse','swap','未能及时避开幽骑冲锋']],
  nt_siren:[['note','light','合唱时没躲进静音区']],
  nt_king:[['king','light','影卫献星成功，技能继续被封锁']],
  nt_dragon:[['scale','light','颚鳞未破，没能及时躲开龙息']]
};
// 秒伤按同等级无走位基准估算，乘各角色的实际天赋倍率、种族和装备。治疗量只记有效治疗。
function khAutoUnit(W,row,lead,dg){
  const {p,lv,role}=row, c=p.c, tree=khGuildSpecIndex(p,role,row);
  // 先穿好实际装备，连同天赋、种族通过与实时战斗相同的属性计算。
  const kit=row.eq?{eq:row.eq,path:p.kit?.path}:p.kit||{eq:khGuildStarter(p,lv)};
  const eq=lv>=LV_CAP?khCrewDress(p,kit,role,tree):kit.eq;
  const ch=khPartyChar({cls:c,lv,name:p.n,race:p.r,fac:p.f},tree,khFitKit(p,lv,{...kit,eq}),lv);
  const T=charStats(ch),{hpMax:max,armor,crit}=T;
  const skill=p.skill??socSkill0(W.seed,p.i,p.p);
  const command=(lead.command??50)/100,tactics=(lead.tactics??50)/100;
  const rank=clamp(.69*skill+.16*command+.15*tactics+.05*(lead.teamwork||0),0,1);
  const avoid=clamp(.43+.56*rank+.026*clamp(row.practice||0,0,8),.43,.985);
  const power=T.pow*(.78+.31*rank)*(1+.6*crit)*(1+T.sec.haste);
  const dmg=role==='tank'?274:role==='heal'?79:({
    warrior:[0,663,672],paladin:[0,0,616],priest:[0,0,714],
    rogue:[812,810,797],hunter:[795,789,810],mage:[806,824,799],
    warlock:[800,800]      // 首版初值，未调。目前只有玩家亲自请来的术士会用到
  })[c][tree];
  const healing=c==='paladin'?466:tree===1?709:723;
  return {i:p.i,max,hp:max,armor,role,avoid,dmg:0,heal:0,reserve:0,taken:T.sec.taken,phys:T.sec.phys,
    dps:dmg*T.dmgP*power*(.42+.58*lv/40),
    hps:role==='heal'?healing*T.healP*power*(.65+.35*lv/40):0,
    interrupt:SK[INTR_SK[c]]?.lv<=lv};
}
// 自主团离线按两秒切片计算；保留初始化时的职责时钟，不依赖实战动态替换后的招式数组。
const KH_AUTO_CLOCK=Object.fromEntries(Object.keys(KH_AUTO_TASK).map(id=>{
  const m=MOB[id];
  return [id,[m.abil,m.m4,m.m5,m.m6,m.m7].filter(Boolean).flat().map(a=>({...a}))];
}));
// 离线出团用自己的首领表，不读实时战斗的倍率。这里的会员是折算秒伤，实时首领按队友实战强度一调，离线会员就全灭。
// 数值是 47039ef 版各处倍率乘好的结果，以后调实时首领不用动这里。
// 每行 [普通生命, 英雄生命, 普通攻强, 英雄攻强, 英雄狂暴秒数]。黑龙的生命另算在龙甲里。
const KH_AUTO_BOSS={
  t_fei:[1.378,1.425,1.06,1.12,190], t_taowu:[1.5125,1.74,1.7,1.2,230],
  t_tuo:[1.44,1.7825,2.15,1.2,290], t_qiongqi:[1.472,1.573,1.36,1.16,255],
  t_lei:[1.769,1.5694,1.65,1.16,235], t_hundun:[1.44,1.624,2.4,1.3,255],
  t_yong:[1.325,1.44,1.06,1.32,295], t_taotie:[1.3125,1.472,1.5,1.22,275],
  tq_xiqu:[1.38,1.5344,1.35,1.105,235], tq_kunpeng:[1.2992,1.3125,1.41,1.2,230],
  tq_xiangliu:[2.125,3.66,1,1.18,195], tq_chen:[1.232,1.3824,1.1,1.22,235],
  tq_zhurong:[1.344,1.566,1.45,1.25,205], tq_ge:[1.298,1.441,1.1,1.17,220],
  tq_chiyou:[1.232,2.016,1.1,1.11,230], tq_gonggong:[1.4278,1.4256,1.65,1.22,250],
  nt_gargoyle:[1.6875,1.848,1.5,1.2,185], nt_wolf:[1.6384,1.674,1.24,1.15,200],
  nt_count:[1.353,1.5936,2.06,1.16,230], nt_witch:[1.836,1.6756,1.68,1.8,220],
  nt_rider:[1.6875,2.013,1.24,1.26,172], nt_siren:[1.4605,1.6384,2,1.3,220],
  nt_king:[1.188,1.521,1.5,1.9,173], nt_dragon:[1,1,1.1,1.2,235]
};
// 三座团本的队友天赋折算、英雄通用倍率和落雷也各留一份。night 是王庭英雄相对普通的攻强。
// 离线普通团同样使用独立时限。实时王庭开战规则会改写 MOB.enrage，不能挤占离线队伍的作战时间。
const KH_AUTO_NORMAL_LIMIT={
  t_fei:420,t_taowu:420,t_tuo:450,t_qiongqi:420,t_lei:270,t_hundun:420,t_yong:300,t_taotie:420,
  tq_xiqu:235,tq_kunpeng:263,tq_xiangliu:285,tq_chen:300,tq_zhurong:280,tq_ge:290,tq_chiyou:282,tq_gonggong:420,
  nt_gargoyle:290,nt_wolf:310,nt_count:325,nt_witch:340,nt_rider:360,nt_siren:360,nt_king:385,nt_dragon:270
};
const KH_AUTO_TALK={youdu:2.32,tianqing:2.25,night:2.25};
const KH_AUTO_HERO={hp:1.485,pow:1.653125,night:2/3.4,grace:8,first:17.6,interval:22,pct:.20};
// 王庭全团伤害的 [首次, 间隔, 生命比例]。
const KH_AUTO_NIGHT={
  nt_gargoyle:[8,23,.215], nt_wolf:[10,22,.235], nt_count:[13,24,.255], nt_witch:[9,22,.275],
  nt_rider:[8,24,.295], nt_siren:[10,21,.25], nt_king:[25,25,.34], nt_dragon:[6,16,.172]
};
// 黑龙前两段龙甲（普通、英雄）、龙心增伤、各段停血线。
const KH_AUTO_DRAGON={armor:[1.4,2.16],heart:1.49,floor:[0,.70,.35,.10]};
function khAutoFloor(stage,max){
  return Math.ceil(max*(KH_AUTO_DRAGON.floor[stage]||0));
}
function khAutoFight(W,team,dg,boss,lead,R,heroic=false){
  const D=DUNGEON[dg],M=MOB[boss],k=lvK(D.lv),raid=!!D.raid,nt=KH_AUTO_NIGHT[boss];
  const units=team.map(x=>khAutoUnit(W,x,lead,dg)),alive=u=>u.hp>0;
  const tanks=units.filter(u=>u.role==='tank'),heals=units.filter(u=>u.role==='heal');
  const dps=units.filter(u=>u.role==='dps'),kicks=units.filter(u=>u.interrupt);
  // 双禽、三祝分别计血，双生石像鬼共用一条血。
  const spells=KH_AUTO_CLOCK[boss];
  const plan=raid?KH_PLANS[boss]:null;
  const phases=plan&&boss==='t_taotie'?[.7,.35]:plan&&boss==='tq_gonggong'?[.7,.4]:spells.find(a=>a.k==='phase')?.at;
  const echo=M.twin?MOB[M.twin].hp:boss==='tq_chen'?MOB.tq_xing.hp+MOB.tq_chao.hp:0;
  // 三祝总血一起调，相柳蛇首和其余召唤物仍用原来的 scale。
  const own=KH_AUTO_BOSS[boss],scale=k*(raid?KH_AUTO_TALK[dg]:dgTalK(dg));
  const bossK=raid?own[heroic?1:0]*(heroic?KH_AUTO_HERO.hp:1):1;
  const max=Math.round((M.hp+echo)*scale*bossK);
  const head=spells.find(a=>a.k==='heads');
  const tasks=KH_AUTO_TASK[boss].map(([key,mode,text,need])=>{
    const a=spells.find(x=>x.k===key);
    const swap=key==='gnaw'?a.swap:1;
    const cd=nt?.[1]||M.swap?.t||(a?.cd||a?.t||27)*swap;
    return {key,mode,text:plan?.fault?.[0]||text,need,a,next:nt?.[0]||((a?.first||12)+cd*(1-1/swap)),cd};
  });
  const tail=raid?(D.stages.findIndex(s=>s.boss===boss)/7):0;
  const [tankHit,otherHit]=dgTalD(dg)||[1,1];
  // 自主普通团已有自己的承伤基准，英雄取同首领相对普通的倍率。
  const factor=heroic?KH_AUTO_HERO.pow*own[3]/own[2]*(dg==='night'?KH_AUTO_HERO.night:1):1;
  const melee=M.dmg*k/M.iv*tankHit*(raid?.89:.95)*factor;
  let hp=max,lowHp=max,step=0,t=0,why='',last='',lost='',next=nt?11:14,slow=0,burst=0,streak=0;
  let adds=head?head.start*MOB[head.mob].hp*scale:0;
  let stage=1,lights=0,marks=0,finish=0,bells=0,heart=0;
  const lightTimes=[5,15,25,35,37];
  const dragon=boss==='nt_dragon',rage=heroic?own[4]:Infinity;
  const cap=heroic?rage+KH_AUTO_HERO.grace:KH_AUTO_NORMAL_LIMIT[boss]||M.enrage||360;
  let bolt=KH_AUTO_HERO.first;
  // 黑龙分段结算，额外生命只算在破鳞与折翼，保留胸甲、龙心原有血量和时限。
  const earlyDmg=dragon?1/KH_AUTO_DRAGON.armor[heroic?1:0]:1;
  const pick=arr=>{
    if(!arr.length)return null;
    const n=Math.floor(R()*arr.length);
    for(let i=0;i<arr.length;i++){const u=arr[(n+i)%arr.length];if(alive(u))return u}
    return null;
  };
  const handles=(u,ease=0)=>!!u&&R()<clamp(u.avoid+ease,.1,.99);
  function hurt(u,n,source){
    if(!alive(u))return;
    u.hp-=n*u.taken;
    if(u.hp<=0)lost=source;
  }
  function pulse(f,source){
    for(const u of units)hurt(u,u.max*f,source);
  }
  function duty(q){
    const {mode,key,text}=q;
    let u=pick(units),ok=true;
    if(mode==='stack'){
      let left=0,right=0;
      units.forEach((v,i)=>{if(alive(v)&&handles(v,key==='sludge'?.01:.095))i%2?left++:right++});
      ok=key==='split3'?Math.min(left,right)>=4:left+right>=(q.need||Math.ceil(units.length*.6));
    }else if(mode==='move'){
      let misses=0;
      for(const v of units)if(alive(v)&&!handles(v,key==='shelter'?.13:.10)){
        const hit=key==='fog'?q.a.pct*6:key==='shackle'?q.a.dmg:key==='tide'?q.a.pct*10:q.a?.pct||.39;
        hurt(v,v.max*hit,text);misses++;
      }
      ok=misses<=(raid?2:1);
    }else if(mode==='swap'){
      ok=tanks.length===2&&tanks.every(alive)&&handles(tanks[1],key==='twin'?.085:.04);
      u=tanks.find(alive);
    }else if(mode==='light'){
      ok=handles(u,.07)&&u.hp>=u.max*.70;
    }else{
      u=pick(mode==='kick'?kicks:mode==='dps'?dps:mode==='heal'?heals:tanks);
      ok=handles(u,key==='cone'?.125:mode==='kick'?.1:.04);
    }
    if(ok){
      if(nt){streak=0;marks++;burst=t+(key==='horse'?8:6)}
      return;
    }
    last=dragon&&stage===2?'断桥分队没能击破两侧翼根':text;
    slow=t+(key==='armor'?14:key==='note'?6:3);
    if(nt){
      streak++;
      if(key==='wolf'&&streak>=4||dragon&&streak>=3){why=last;return}
    }
    const regen=({coffin:.10,council:.04,brood:.04,elixir:.06,stone:.08,mirror:.025})[key];
    if(regen)hp=Math.min(max,hp+max*regen);
    if(key==='king'&&u?.role==='heal')hp=Math.min(max,hp+max*.062);
    if(key==='chorus')adds+=MOB[head.mob].hp*scale;
    if(key==='wolf'||key==='note')u=pick(heals);
    if(key==='eat'||key==='gore'||mode==='swap')u=tanks.find(alive);
    if(mode!=='move'&&u)hurt(u,u.max*(key==='duel'?1:.42),last);
    pulse((nt?.31+.15*tail:raid?.32+.095*tail:.24)+(mode==='stack'?.15:0),last);
  }
  while(t<cap&&hp>0&&!why){
    const dt=Math.min(dragon?1:2,cap-t);t+=dt;step++;
    const tank=tanks.find(alive);
    if(!tank||!heals.some(alive)||!dps.some(alive)){
      why=lost||last||(!tank?'坦克全部倒下':'治疗或输出全部倒下');break
    }
    hurt(tank,melee*(1-tank.armor)*(tank.phys??1)*dt*(.91+R()*.18)*(t>rage?2.5:1),'主坦倒下');
    if(heroic&&t>=bolt&&!(dragon&&stage>=3)){
      bolt=t+KH_AUTO_HERO.interval;
      const v=pick(units);
      if(v&&!handles(v,.04))hurt(v,v.max*KH_AUTO_HERO.pct,'英雄落雷');
    }
    if(boss==='t_taotie'||boss==='tq_gonggong')stage=1+phases.filter(x=>hp<=max*x).length;
    if(stage===3&&!dragon)pulse(dt*.018,'末阶段持续失血');
    if(stage<3||!dragon)for(const q of tasks)if(t>=q.next){
      q.next+=q.cd;
      if((!q.a?.ph||q.a.ph.includes(stage))&&(!q.a?.below||hp<=max*q.a.below))duty(q);
    }
    if(why)break;
    if(dragon&&stage===3&&lights<4&&t>=finish-45+lightTimes[bells]){
      const u=pick(units);if(handles(u,.05)&&u.hp>=u.max*.7)lights++;
      bells++;
    }
    if(t>=next){
      next+=nt?(stage>=3?7:11):14;
      const pct=nt?nt[2]*(stage>=3?1.32:1):raid?.15+.10*tail:.105*Math.sqrt(otherHit);
      pulse(pct,'连续全团伤害压垮治疗');
    }
    // 每人只治疗活着且受伤的成员，优先低血线，不计过量治疗。输出扣除移动、转火和破甲时间。
    const phaseDmg=!dragon||stage<3?earlyDmg:stage===3?1.22:KH_AUTO_DRAGON.heart;
    const mult=phaseDmg*(t<slow?.55:t<burst?1.38:1)*dt;
    const floor=dragon?khAutoFloor(stage,max):0;
    // 轮流先行动，避免每轮都由同一名治疗抢到全部有效治疗量。
    for(let i=0;i<units.length;i++){
      const u=units[(step+i)%units.length];
      if(!alive(u))continue;
      let amt=u.dps*mult*(.89+R()*.22);
      // 熟悉黑龙的成员在折翼阶段少交几轮爆发，把这部分伤害留给胸甲与龙心。
      if(dragon&&stage===2){
        const save=amt*clamp((u.avoid-.72)*.30,0,.08);
        u.reserve+=save;amt-=save;
      }
      if(dragon&&stage>=3&&hp>floor){
        const extra=u.reserve/(stage===3?finish-t+16:heart-t+1);
        amt+=extra*phaseDmg;u.reserve-=extra;
      }
      const dealt=Math.min(Math.max(0,hp-floor)+adds,amt);
      u.dmg+=dealt;
      const clear=Math.min(dealt,adds);adds-=clear;hp-=dealt-clear;
      if(!u.hps)continue;
      let budget=u.hps*dt*(.87+.25*R())*(t<slow?.82:1);
      while(budget>0){
        let low=null;
        for(const v of units)if(alive(v)&&v.hp<v.max&&(!low||v.hp*low.max<low.hp*v.max))low=v;
        if(!low)break;
        const n=Math.min(budget,low.max-low.hp);
        low.hp+=n;u.heal+=n;budget-=n;
      }
    }
    lowHp=Math.min(hp,lowHp);
    if(dragon){
      if(stage<3&&hp<=floor&&marks>=(stage===1?2:1)){
        stage++;marks=0;tasks[0].next=t+3;
        if(stage===3)finish=t+45;
      }else if(stage===3&&t>=finish){
        if(lights<4)why='四塔缺光，只接住 '+lights+' 束';
        else if(hp>floor)why='45 秒内没破胸甲';
        else {stage=4;heart=t+15}
      }else if(stage===4&&t>=heart&&hp>0)why='15 秒内没击碎龙心';
    }
  }
  const win=hp<=0&&!why;
  return {win,left:win?0:clamp(Math.ceil(lowHp*100/max),1,100),seconds:t,
    why:win?'':why||'首领狂暴，输出不足',stats:units.map(u=>({i:u.i,dmg:Math.round(u.dmg),heal:Math.round(u.heal),dead:!win||!alive(u)}))};
}

