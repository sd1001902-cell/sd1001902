// 同一个世界编号始终有相同的志趣。只存实际发生的改变，查看旧相识的档案不会开始一段新人生。
const KH_AIM_PATHS={
  raid:{n:'开荒迷',dream:'和固定队一起打通永夜王庭',place:'dg',
    goal:['练熟首领抬手时的走位','把难躲的几招整理成图','和队友对好救场顺序'],
    act:'在集合石旁排练走位',say:['等下，先对好站位。','红圈出来，留条退路。','还缺人吗？我想试试。'],
    done:'把开荒时最容易出错的站位画成了图'},
  gear:{n:'装备收藏家',dream:'把本职业的三阶套装收齐',place:'shop',
    goal:['比较两件装备的得失','列出下一趟的装备心愿','弄明白套装怎么混搭'],
    act:'在摊前翻装备图鉴',say:['让我看看那件肩甲。','哪两件搭在一起好？','先记下哪儿出这件。'],
    done:'整理好了一册本职业的配装笔记'},
  mount:{n:'驯兽迷',dream:'收齐山海间的珍奇坐骑',place:'gate',
    goal:['寻找下一种坐骑的踪迹','记下山道上的蹄印','画一张寻兽路线图'],
    act:'在城门打听异兽行踪',say:['这脚印不像野猪的。','有人一路往北走吗？','那对翅膀真漂亮。'],
    done:'核对了几处兽踪，把路线补进了行迹图'},
  leader:{n:'带队派',dream:'亲手带出一支能独当一面的团队',place:'dg',
    goal:['练习喊集合和撤退','按职责拆分开荒任务','给替补留一套站位'],
    act:'在集合石旁比划战术',say:['先别急着走，我数数人。','你来喊第二轮？','集合石这边，别跑错啦。'],
    done:'把分组和换人顺序写成了一份带队手册'},
  mentor:{n:'引路人',dream:'等自己的徒弟也能教新人',place:'gate',
    goal:['给新人画一条出城路线','把副本机制讲得更简单','整理一套从入门到出师的练习'],
    act:'在城门等初来的人',say:['找不到路就问我。','慢慢来，有时间。','先看我走一遍。'],
    done:'画好了一份给新人的手绘路书'},
  casual:{n:'闲游客',dream:'把四时的风景都收进游记',place:'rest',
    goal:['找个适合听雨的屋檐','把沿途的风景画下来','给旅途中的小事写段游记'],
    act:'坐在街边写游记',say:['这里看得见远山。','坐一会儿再走。','听，风声变了。'],
    done:'写完了一篇城中的游记'},
  arena:{n:'竞技迷',dream:'摸清六种职业的起手和破绽',place:'arena',
    goal:['练一个骗打断的起手','研究近身后的脱身时机','试试逆风时怎么扳回来'],
    act:'在竞技场门前练步法',say:['来，过两招？','别急，还有一手。','这次先让你出招。'],
    done:'练成了一套应对突袭的步法'},
  solo:{n:'独行客',dream:'独自走遍四片野外，留下自己的地图',place:'gate',
    goal:['沿人少的山路探路','把岔路和险处标出来','寻找绕开精英的小道'],
    act:'站在城门独自看地图',say:['我习惯一个人走。','走小路，清静。','这段我想自己试试。'],
    done:'把一路遇到的岔路添进了地图'},
  social:{n:'热心熟客',dream:'攒齐一群总能找到彼此的朋友',place:'square',
    goal:['听听广场上的新鲜事','找几个作息合拍的伙伴','把不同队伍的集合时间排开'],
    act:'在广场招呼过路人',say:['哎，等人呢？','你们也在这边呀。','谁知道今晚哪队缺人？'],
    done:'整理了一张约队时辰表'},
  style:{n:'衣装迷',dream:'给自己配齐四季各一套行装',place:'shop',
    goal:['琢磨披风和肩甲的颜色','对着日光挑选染色','画一套出门远行的衣装'],
    act:'在摊前比对染色',say:['这个金边有点亮。','我想试试深海蓝。','披风要搭什么颜色好？'],
    done:'画好了一套新行装的配色图'}
};
const KH_AIM_PREF={
  chat:['social','social','leader','style'],help:['mentor','mentor','leader','social'],
  show:['style','gear','mount','arena'],new:['raid','mount','social','casual'],
  vet:['raid','raid','leader','mentor','arena'],lurk:['solo','solo','gear','mount'],
  trade:['gear','gear','style','mount'],moan:['arena','gear','raid','solo'],chill:['casual','casual','solo','style']
};
const KH_AIM_TYPES=Object.keys(KH_AIM_PATHS);
const KH_AIM_WISH=['kunpeng','qiongqi','taotie','fox','kui','baize','dragon','nightwolf','wolf','boar'];
const KH_AIM_CACHE=new WeakMap();
function khAimNature(W,p){
  let n=KH_AIM_CACHE.get(p);
  if(!n||n.seed!==W.seed||n.p!==p.p){
    const R=socR(W.seed,p.i,81703),pref=KH_AIM_PREF[SOC_PERS[p.p].k];
    const home=socPick(R()<.87?pref:KH_AIM_TYPES,R);
    const alt=socPick(KH_AIM_TYPES.filter(k=>k!==home),R);
    n={seed:W.seed,p:p.p,home,alt,w:Math.floor(R()*KH_AIM_WISH.length)};
    KH_AIM_CACHE.set(p,n);
  }
  return n
}
function khAimBit(id){return 1<<KH_MOUNT_IDS.indexOf(id)}
function khAimWish(n,a){
  for(let k=0;k<KH_AIM_WISH.length;k++){
    const id=KH_AIM_WISH[(n.w+k)%KH_AIM_WISH.length];
    if(!(a.m&khAimBit(id)))return id;
  }
  return ''
}
function khAimProfile(W,p,t=socNow()){
  const a=W.life?.actors?.[p.i]||{},n=khAimNature(W,p);
  const type=a.f||n.home,plan=KH_AIM_PATHS[type],lv=socLv(W,p,t),day=socDayN(t);
  const R=socR(W.seed,p.i,day,2894),q=a.q||0,practice=a.x||0;
  const ride=p.wing?'emberwing':a.r||'';
  const wish=type==='mount'||n.home==='mount'?khAimWish(n,a):'';
  const setback=a.b?socBossName(a.b):'';
  const stage=practice>=36?'独当一面':practice>=18?'渐成行家':practice>=6?'初有心得':'起步';
  let goal=plan.goal[Math.floor(q/2)],action=plan.act,place=plan.place,line=socPick(plan.say,R);
  let dream=KH_AIM_PATHS[n.home].dream;
  if(n.home==='raid'&&a.end)dream='陪新人再走一次永夜王庭';
  if(n.home==='solo'&&a.z===(1<<ZONE_LIST.length)-1)dream='把四野的捷径写成路书';
  if(type==='mount'&&wish){
    const beast=KH_MOUNTS[wish].n;
    goal=lv<10?'升到 10 级，去驿站领马':'打听'+beast+'的下落';
    if(n.home==='mount')dream='有一天能骑上'+beast;
    if(R()<.55)line='见过'+beast+'吗？';
  }
  if((type==='raid'||type==='leader')&&lv<8){
    goal='升到 8 级，准备进星陨遗迹';place='gate';action='准备出城练级';line='遗迹的门在哪边？'
  }else if((type==='raid'||type==='leader')&&lv>=8&&q<2){
    const dg=lv===LV_CAP?'youdu':khTrainDungeon(lv);
    if(dg)goal='为'+DUNGEON[dg].n+'排练站位';
  }
  if(type==='arena'&&lv<ARENA.minLv){
    goal='升到 '+ARENA.minLv+' 级，试试竞技场';place='gate';action='在城门练步法';line='再练几级就能进场了。'
  }else if(type==='arena'&&lv>=BG.minLv&&R()<.38){
    place='bg';action='在战场入口研究路线';line='抢点还是守旗？'
  }
  if(type==='mentor'&&lv<10){goal='先认熟出城的路';action='在城门对照路书';line='这条路通向哪儿？'}
  if(type==='solo'&&q<2)goal='去'+ZONES[socZoneFor(lv)].n+'探路';
  if(type==='gear'&&a.gear&&q<2)goal='给'+ITEM[a.gear].n+'找件搭配';
  if(setback&&a.re){
    goal='复盘'+setback+'一战';action='在一旁推演走位';place='rest';line='那一招得再想想。'
  }else if(setback&&type==='raid'){
    goal='再战'+setback;line='上次卡住的地方，再试试。'
  }else if(ride&&type==='mount'&&R()<.42){
    place='square';action='在广场展示'+KH_MOUNTS[ride].n;line='看看这身鞍具。'
  }
  const progress=stage+' · '+(a.re?'复盘还需 '+a.re+' 次':'研习 '+q+' / 6');
  return {type,title:plan.n,secondary:KH_AIM_PATHS[type===n.home?n.alt:n.home].n,stage,practice,setback,
    goal,dream,progress,wish,ride,place,action,line}
}

// m 为已经获得的个人坐骑位图，r 为选用的坐骑。全团幼龙仍只认实际掷点结果 p.wing。
function khAimRide(W,p,a,t,id,how){
  if(!id||KH_MOUNTS[id].team||(a.m&khAimBit(id)))return false;
  const n=khAimNature(W,p);
  if(!a.r||khAimWish(n,a)===id||KH_MOUNTS[id].q>=KH_MOUNTS[a.r].q)a.r=id;
  a.m=(a.m||0)|khAimBit(id);
  if(id!=='horse'||n.home==='mount')khSagaEvent(W,p,t,'ride',p.n+how+'，得到了'+KH_MOUNTS[id].n+'。');
  return true
}
function khAimStudy(W,p,a,t,announce=true){
  const n=khAimNature(W,p),type=a.f||n.home;
  a.x=Math.min(65535,(a.x||0)+1);
  a.q=(a.q||0)+1;
  if(a.q<6)return;
  a.q=0;
  // 新志趣在当前计划完成后才接班。副业结束就回到原来的理想。
  const next=a.next&&a.next!==type?a.next:type===n.home?n.alt:n.home;
  delete a.next;
  a.f=next;
  if(announce){
    const goal=khAimProfile(W,p,t).goal;
    khSagaEvent(W,p,t,'goal',p.n+KH_AIM_PATHS[type].done+'，接下来想'+goal+'。')
  }
}
function khAimDay(W,p,d,t){
  const book=W.life?.actors;
  if(!book||W.P[p.i]!==p||p.j>d||t<W.life.start||book[p.i]?.d>=d)return false;
  const a=book[p.i]||(book[p.i]={});
  a.d=d;
  const lv=socLv(W,p,t),R=socR(W.seed,p.i,d,21858),n=khAimNature(W,p),type=a.f||n.home;
  if(a.re){
    // 失利先练习，完成复盘后仍要真正击败这个首领才销掉遗憾。
    if(!--a.re){
      delete a.re;
      khSagaEvent(W,p,t,'goal',p.n+'复盘了与'+socBossName(a.b)+'的交手，把容易出错的时机记了下来。')
    }
    return true
  }
  // 等级不足时跟随原世界练级，不能通过等待直接获得高阶研习成果。
  if(lv<8&&(type==='raid'||type==='leader')||lv<10&&(type==='mentor'||type==='mount')||
      type==='arena'&&lv<ARENA.minLv)return true;
  let news=false;
  if(type==='mount'||type==='solo'||type==='casual'){
    // 一次出勤至多走一片可到达的野外。低等级不提前点亮高等级地区。
    const open=ZONE_LIST.filter(k=>ZONES[k].lv[0]<=lv&&!(a.z&1<<ZONE_LIST.indexOf(k)));
    if(open.length){
      const region=socPick(open,R);
      a.z=(a.z||0)|1<<ZONE_LIST.indexOf(region);
      if(a.z===(1<<ZONE_LIST.length)-1)news=khAimRide(W,p,a,t,'deer','踏遍四野');
    }
  }
  if(!news&&lv>=10&&!(a.m&khAimBit('horse'))&&(type==='mount'||R()<.2))
    news=khAimRide(W,p,a,t,'horse','到驿站接过缰绳');
  // 熟练度只影响城中研习效率，不给真实队伍加属性，不使用战斗随机数。
  const skill=p.skill??socSkill0(W.seed,p.i,p.p);
  const chance=Math.min(.96,.66+.21*skill+Math.min(.16,.004*(a.x||0)));
  if(R()<chance)khAimStudy(W,p,a,t,!news);
  return true
}

// 仅接收新结算的事实。原始战报由调用者写入，人生册只补充目标的改变和后续影响。
function khAimObserve(W,p,kind,t,detail=''){
  const book=W.life?.actors;
  if(!book||W.P[p.i]!==p||t<W.life.start)return;
  const a=book[p.i]||(book[p.i]={}),n=khAimNature(W,p),type=a.f||n.home;
  const stamp=botHash(kind+'|'+t+'|'+detail);
  if(a.h===stamp)return;
  a.h=stamp;
  if(kind==='loss'&&Object.hasOwn(MOB,detail)){
    a.b=detail;
    a.re=2;
    a.next='raid';
  }else if(kind==='win'&&Object.hasOwn(MOB,detail)){
    const comeback=a.b===detail;
    if(comeback){
      a.revenge=detail;delete a.b;delete a.re;
      khSagaEvent(W,p,t,'recover',p.n+'终于跨过了上次卡住的那一关，击败了'+socBossName(detail)+'。')
    }
    if(detail==='nt_dragon')a.end=1;
    // 每个团本首领每周只对应同一次个人判定，普通首领按日。重放不重掷或给玩家额外战利品。
    const id=khMountDrop(detail);
    if(id&&!KH_MOUNTS[id].team&&socR(W.seed,p.i,DROP_N[detail]?weekKey(t):socDayN(t),botHash(detail),3296)()<khMountChance(detail)){
      khAimRide(W,p,a,t,id,'在击败'+socBossName(detail)+'后')
    }
    if(type==='raid'||type==='mount'||comeback)khAimStudy(W,p,a,t,false)
  }else if(kind==='gear'&&Object.hasOwn(ITEM,detail)){
    a.gear=detail;
    if(type==='gear'||type==='style')khAimStudy(W,p,a,t,false)
  }else if(kind==='teach'||kind==='lead'){
    a.next=kind==='teach'?'mentor':'leader';
    khAimStudy(W,p,a,t,false)
  }else if(kind==='cap'){
    if(!a.next&&type!=='raid')a.next='raid';
    khAimStudy(W,p,a,t,false)
  }
}
function khAimValid(W){
  const actors=W.life?.actors;
  if(!actors||typeof actors!=='object'||Array.isArray(actors))return false;
  const int=(x,max)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
  for(const [k,a] of Object.entries(actors)){
    if(!Number.isSafeInteger(+k)||String(+k)!==k||!W.P[k]||!a||typeof a!=='object'||Array.isArray(a))return false;
    for(const [key,v] of Object.entries(a)){
      switch(key){
        case 'd':if(!int(v,100000000)||v<W.P[k].j)return false;break;
        case 'x':if(!int(v,65535))return false;break;
        case 'h':if(!int(v,0xffffffff))return false;break;
        case 'q':if(!int(v,5))return false;break;
        case 're':if(!int(v,2)||v===0||!a.b)return false;break;
        case 'f':case 'next':if(!KH_AIM_TYPES.includes(v))return false;break;
        case 'b':case 'revenge':if(typeof v!=='string'||!Object.hasOwn(MOB,v))return false;break;
        case 'gear':if(typeof v!=='string'||!Object.hasOwn(ITEM,v))return false;break;
        case 'z':if(!int(v,(1<<ZONE_LIST.length)-1))return false;break;
        case 'm':if(!int(v,(1<<KH_MOUNT_IDS.length)-1)||!a.r||(v&khAimBit('emberwing')))return false;break;
        case 'r':if(!KH_MOUNT_IDS.includes(v)||!(a.m&khAimBit(v)))return false;break;
        case 'end':if(v!==1)return false;break;
        default:return false
      }
    }
  }
  return true
}
