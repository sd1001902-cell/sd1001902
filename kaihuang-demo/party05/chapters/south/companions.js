// 南境的本地 AI。沿途的冒险者和临时队友是同一名战斗单位。
// 存档中仅留下自身进度和下一个目的地，绝不序列化战斗图或玩家的背包。
function DawnFriends(d){
  let zone='',region='',fac='',key='';
  const dist=dDist, clear=(a,b)=>DT.clear(zone,a,b);
  const pine=[
    {name:'松墨',cls:'hunter',race:'human',at:[78,667],line:'路边那串脚印不对劲。我在后面掩护你。',steps:[
      [284,703,'看路牌',1.6],[433,742,'接哨令',3.5,150,null,0],[597,538,'查水轮',4,185,'hands',2],
      [344,518,'修箭羽',3.5],[198,336,'寻兽迹',8],[242,332,'拾羽毛',3,70],[78,667,'等商队',8]]},
    {name:'岩七',cls:'warrior',race:'dwarf',at:[520,762],line:'你指给我看是哪一只，我去前头拦着。',steps:[
      [493,752,'交哨牌',5,150,null,0],[638,563,'修水车',5,185,'hands',2],[748,320,'查草垛',4,92,null,3],
      [450,140,'寻兽迹',9],[525,301,'拾麦穗',3,70],[517,579,'歇脚',8],[495,649,'挑果子',4]]},
    {name:'青檀',cls:'priest',race:'elf',at:[692,816],line:'我带了白芷。打起来别跑太远，得看得见你才好照应。',steps:[
      [797,840,'分药草',6,70],[868,858,'寻兽迹',8],[849,891,'拣药根',5,70],
      [530,787,'读药方',5],[455,743,'送药',5,106,null,4],[638,563,'听水声',6],[692,816,'发呆',9]]},
    {name:'白露',cls:'mage',race:'elf',at:[748,320],line:'狼踪坡上风大。我在远处放冰箭，你来领路吧。',steps:[
      [748,320,'点粮袋',4,92,null,3],[638,563,'送货单',5,185,'hands',2],[1148,439,'听风铃',4,88,'feet',5],
      [1195,246,'查爪印',4,106,null,4],[1261,190,'寻兽迹',9],[1368,279,'守岩坪',16],[1045,408,'看鱼',9],[807,320,'看麦田',7]]}
  ];
  // 行程围绕地标编排。每站收尾后才发放奖励，日常等待、观景不产生经验。
  // 在地标附近选可直达的活动位置，避开交接点。每名旅人一趟只需规划一次。
  function plans(){
    if(zone==='pine')return pine;
    const points=DT.maps[zone].points, east=fac==='star';
    // 荒原从旧地图放大后，固定目的地会落进枯树或溪水。只在安排每站时挑干地，
    // 实际行走保留涉水能力，沿用原版碰撞与速度。
    const field=zone==='waste'?SouthLayouts.get(zone,points):null;
    const open=q=>inTown()?!Capital.lane(zone,q):!field||!field.wet(q.x,q.y,2)&&!d.story.residentsAt(zone).some(v=>dist(q,v)<19)
      &&!field.objects.some(o=>q.y<o.y&&q.y>o.y-o.h-2&&Math.abs(q.x-o.x)<o.w*.50+9);
    function spot(k,x=0,y=0,...rest){
      if(typeof k==='number'){
        const scale=DT.maps[zone].scale||1;
        const p=DT.snap(zone,Math.round(k*scale),Math.round(x*scale));
        if(!open(p))for(let r=5;r<=80;r+=5)for(let i=0;i<16;i++){
          const a=i*Math.PI/8,q={x:p.x+r*Math.cos(a),y:p.y+r*Math.sin(a)};
          if(clear(p,q)&&open(q))return [q.x,q.y,y,...rest]
        }
        return [p.x,p.y,y,...rest]
      }
      const p=points[k];
      for(const ang of [0,.55,-.55,1.1,-1.1,1.65,-1.65,2.55,-2.55,Math.PI]){
        const q={x:p.x+x*Math.cos(ang)-y*Math.sin(ang),y:p.y+x*Math.sin(ang)+y*Math.cos(ang)};
        if(clear(p,q)&&open(q))return [q.x,q.y,...rest]
      }
      const q=DT.snap(zone,p.x+x,p.y+y);
      return [q.x,q.y,...rest]
    }
    function walk(name,cls,race,line,from,steps){
      return {name,cls,race,line,at:spot(...from),steps:steps.map(row=>spot(...row))}
    }
    if(zone==='peach')return [
      walk('阿绛','hunter','qingqiu','我追着水里的一串小爪印跑过来，倒把自己的鞋子跑丢了。',['watch',29,33],[
        ['watch',-27,-16,'领竹牌',4,150,null,0],['ferry',24,18,'收渔线',5,76],['bridge',34,4,'寻脚印',4,92,null,3],
        [268,309,'看兽径',9],[252,409,'等赤尾',13],['bridge',-22,-24,'缝草鞋',6,70],['herb',41,3,'等药汤',8]]),
      walk('小砚','warrior','kuafu','闸门卡了好几天。我来扛木料，你帮我看着岸上的动静。',['toSun',-44,6],[
        ['watch',28,-23,'问水位',4,150,null,0],['ferry',9,-30,'等船',6],['dam',24,24,'修闸门',5,185,'hands',2],
        [743,266,'找兽踪',11],['bridge',-10,32,'送木料',4,92,null,3],['ferry',36,1,'晒斗笠',7]]),
      walk('木犀','priest','zhong','我在百草堂帮人煎药。受伤时别跑出我的视线。',['herb',26,-19],[
        ['herb',-35,-18,'煎药',6,70],['watch',19,25,'送药',4,106,null,4],['ferry',31,-11,'听桨声',9],
        ['dam',-27,7,'捞药篓',5,185,'hands',2],[542,217,'采药根',8,70],['herb',19,15,'写药方',6]]),
      walk('流萤','mage','qingqiu','沿着花瓣逆流的方向，就能找到那座堰。夜里那儿总有一团蓝光。',['ferry',30,14],[
        ['ferry',-38,22,'查小船',4,150,null,0],['dam',-26,24,'察水流',5,185,'hands',2],[240,217,'找蓝光',12],
        ['fox',18,-22,'记足印',5,88,'feet',5],['bridge',16,-25,'吹竹笛',8],['watch',-30,19,'交手记',4,106,null,4]])
    ];
    if(zone==='bell')return [
      walk('短锤','paladin','dwarf','听钟声要站在广场中间。偏一步，回声就晚半拍。',['tower',24,13],[
        ['tower',14,-24,'校钟摆',6,85],['plaza',-113,-64,'听回声',9,70],['market',20,24,'挑铜片',5],['tower',26,8,'发呆',7]]),
      walk('冬青','hunter','elf','有空陪我逛一圈蓝帆集市吧。面包师肯拿热饼换海盐。',['toPine',-27,14],[
        ['gate',-31,6,'看告示',4],['port',25,13,'驮海盐',5,95],['market',25,-9,'换热饼',5,70],['arena',21,5,'看比武',10]]),
      walk('灰帆','priest','human','船上的药箱总是少一瓶。替我留意码头上那只总犯困的猫。',['port',39,-17],[
        ['port',14,-31,'清药箱',5,80],['plaza',153,58,'喂野猫',6],['battle',-22,16,'送绷带',4,90],['stone',28,6,'等老友',11]]),
      walk('罗文','rogue','human','鸣锣台上的赢家都会在星刻碑旁边留下名字。总有一天也会轮到我。',['plaza',-156,54],[
        ['arena',32,10,'记招式',6,80],['battle',7,28,'交战报',5,80],['stone',26,-20,'看招募',9],['market',29,6,'磨匕首',5]])
    ];
    if(zone==='sun')return [
      walk('长夏','mage','zhong','神木的影子从鼓面上移开，就是挂灯的时候了。',['tree',18,23],[
        ['tree',32,-5,'拾落叶',6,76],['plaza',-68,-58,'看日影',6],['market',34,28,'糊灯笼',7,86],['gate',22,14,'赏灯',10]]),
      walk('鹿鸣','priest','qingqiu','东渡口有艘客船，载着我小时候总去摘的那种野果。',['port',20,19],[
        ['port',25,-16,'等客船',8],['battle',-30,4,'分甜果',4,76],['market',17,-26,'买药材',6],['arena',25,18,'换伤药',5,90]]),
      walk('青崖','warrior','kuafu','鼓手说我力气太大了，上回敲破的鼓面今天才补好。',['toPeach',41,-9],[
        ['gate',6,-25,'送军帖',4,82],['plaza',157,42,'试新鼓',5,85],['battle',-11,-29,'擦甲',7],['stone',23,17,'等人',9]]),
      walk('照夜','rogue','qingqiu','我喜欢在树下抄写战报。偶尔能听见树梢上传来笛声。',['plaza',-153,40],[
        ['battle',10,33,'取战报',5],['tree',-7,29,'抄战报',8,80],['stone',29,-10,'挂战报',5,84],['arena',13,-32,'学步法',9]])
    ];
    // 双方各自的道路和装束。当前阵营由本地同行系统管理，敌对角色归野外战斗系统。
    const entry=east?['toPeach',-23,1]:['toPine',32,10];
    return [
      walk(east?'逐月':'松针','hunter',east?'qingqiu':'elf','枯草上只有一串爪印。那只老狼又出来了。若撞见同一只稀有猎物，就看谁的队伍打得多了。',entry,[
        ['camp',-36,17,'领悬赏',4,150,null,6],['wolves',38,9,'查狼迹',6,240,null,7],[138,607,'守狼窝',14],
        ['pit',-33,-16,'听岩声',8,170],['river',21,14,'洗箭头',6],['camp',-32,-24,'交猎记',4,190]]),
      walk(east?'丹砂':'银砧','warrior',east?'kuafu':'dwarf','我跑的是草甸的押运活。山膏一低头，赶紧往旁边让。',['camp',-42,11],[
        ['camp',24,21,'查车轴',4,150,null,6],['boars',-39,-12,'探兽道',10,240],['crystal',34,18,'搬晶矿',7,190],
        ['boars',18,31,'等车队',8],['river',-21,23,'灌水囊',5,160],['camp',-13,31,'歇脚',9]]),
      walk(east?'忍冬':'雨棠','priest',east?'zhong':'human','落星驿的火能照见来往的路。你要往北走，就带上我吧。',['camp',29,-22],[
        ['camp',8,-38,'包药袋',6,150,null,6],['river',-21,20,'拾药草',6,240],['cult',-27,23,'找伤员',8,220],
        ['river',-20,-27,'洗药瓶',6],['camp',17,23,'熬药',7,150],['camp',-57,16,'烤火',10]]),
      walk(east?'云岫':'夜枭','mage',east?'qingqiu':'elf','断拱另一边也有人在找星晶。赶路的时候，别忘了抬头看看。',['river',25,-16],[
        ['river',-23,16,'辨晶屑',6,225],['pit',26,20,'拓碑',6,180],[254,445,'看守吊笼',12],['cult',24,17,'找星图',7,210],
        ['arch',-21,-23,'辨星象',8],['crystal',31,-18,'记晶光',6,240],[1363,356,'等晶母',14],['camp',38,22,'交星图',5,250]])
    ]
  }
  let api=null,crew=[],mate=null;
  const active=()=>!!api&&d.zone===zone;
  const inTown=()=>zone==='bell'||zone==='sun';
  function enter(kernel){
    zone=d.zone;region=DZONE[zone][0];fac=DZONE[zone][2]||d.ch.fac;key=zone+'Friends';
    api=kernel;crew=[];mate=null;
    const state=d.state[key]||{};
    const village=zone==='pine'||zone==='peach';
    for(const def of plans()){
      const id=def.cls,prev=state[id]||{},ch=newChar(fac,def.race,id,d.ch.name===def.name?def.name+'儿':def.name);
      // 青檀带着前两段任务的经验来药圃，按普通等级规则刚学会愈合。
      if(Number.isInteger(prev.lv)&&prev.lv>=1&&prev.lv<=LV_CAP){
        ch.lv=prev.lv;ch.xp=clamp(+prev.xp||0,0,xpNeed(ch.lv)-1);
        ch.gold=prev.gold||0;ch.kills=prev.kills||0;
        for(const [slot,item] of Object.entries(prev.eq||{}))if(ITEM[item]&&khCanSlot(ch,ITEM[item],slot))ch.eq[slot]=item;
        ch.bag=(prev.bag||[]).filter(id=>ITEM[id]).slice(0,khBagCap(ch));
      }else if(!village){
        // 只带离村六次委托的经验和手脚两件实物，属性统一由 charStats 计算。
        gainXp(ch,810);
        for(const s of ['hands','feet']){
          const item=greenFor(ch.cls,s,0);
          if(ITEM[item]&&khCanSlot(ch,ITEM[item],s))ch.eq[s]=item
        }
      }else if(id==='priest')gainXp(ch,150+189);
      eachSkillBar(ch,lvLearn);
      const at=Number.isFinite(prev.x)&&Number.isFinite(prev.y)&&(!inTown()||!Capital.lane(zone,prev))?[prev.x,prev.y]:def.at;
      const h=api.hero(ch,DT.snap(zone,...at),false,DT.maps[zone].start);
      h.villager=true;h.ally=state.partner===id&&ch.fac===d.ch.fac;
      h.travel={def,step:(prev.step||0)%def.steps.length,done:prev.done??(!village?63:id==='priest'?3:0),wait:prev.wait||0,credit:prev.credit,fought:prev.fought,
        trips:prev.trips||0,met:!!prev.met,guard:0,away:0,alpha:1,updated:d.t};
      h.born=DT.snap(zone,...def.at);
      h.u.hp=clamp(prev.hp||h.max,1,h.max);
      if(Number.isFinite(prev.res))h.u.res=clamp(prev.res,0,h.u.resMax);
      if(prev.respawn>0){h.u.hp=0;h.u.alive=false;h.resp=d.t+Math.min(prev.respawn,23)}
      if(h.ally)mate=h;
      crew.push(h)
    }
  }
  function save(){
    if(!active())return;
    const state={partner:mate?.cls||''};
    for(const h of crew){
      const {lv,xp,eq,bag,gold,kills}=h.ch,{step,done,wait,trips,met}=h.travel;
      state[h.cls]={lv,xp,eq:{...eq},bag:bag.slice(),gold,kills,step,done,wait,trips,met,credit:h.travel.credit,fought:h.travel.fought,
        x:h.x,y:h.y,hp:h.hp,res:h.u.res,respawn:Math.max(0,(h.resp||0)-d.t)}
    }
    d.state[key]=state
  }
  function separate(h){
    api.untarget(h);h.ally=false;h.travel.path=null;h.travel.wait=0;h.travel.trip=null;mate=null
  }
  function leave(){
    if(!active())return;
    if(mate)separate(mate);
    save();crew=[];api=null
  }
  function grow(h,old){
    const ch=h.ch;
    let item;
    for(let k=ch.bag.length-1;k>=0;k--){
      const id=ch.bag[k];
      if(khSingleUp(ch,id)&&equip(ch,k))item=id;
    }
    if(ch.lv!==old||item){
      api.refresh(h);
      if(dist(h,d.p)<145)d.fx(h.x,h.y-44,ch.lv!==old?h.name+'升到 '+ch.lv+' 级':'换上'+ITEM[item].n,'#b7efc5')
    }
  }
  function kill(a,by,awards=[]){
    if(!active()||!a.mob||a.sum)return;
    for(const h of awards){
      if(!h.villager||!api.live(h))continue;
      const ch=h.ch,old=ch.lv;
      if(a.story){
        // 与玩家相同，主线怪本身不发野怪掉落。同行战友只记共同经历。
        ch.kills++;h.travel.credit=d.state.story.i;
      }else{
        onKill(ch,{mob:a.mob,lv:a.lv,elite:a.elite,sum:a.sum},false);
        grow(h,old)
      }
      h.travel.guard=d.t+3;
    }
  }
  // 实际抵达并停留后才结算一次。再次绕村不会重复领取经验和装备。
  function earned(h,key,xp,slot,tier=0){
    const ch=h.ch,r=h.travel;
    if(!xp||(r.done&(1<<key)))return;
    r.done|=1<<key;
    const old=ch.lv;gainXp(ch,xp);
    if(slot){
      const item=slot==='wolf'?'b_q5_'+CLS[ch.cls].wt:slot==='badge'?'g_trk_2':greenFor(ch.cls,slot,tier);
      if(ITEM[item])addItem2(ch,item,{source:region+'差事'});
    }
    grow(h,old)
  }
  function completed(i,xp,item){
    if(!active()||!mate||!api.live(mate)||i<0||i>20)return;
    if([1,3,8,9,12,14,17].includes(i)){
      // 破机关、打断引导也可以完成目标，同伴必须亲自参与该场战斗。
      if(mate.travel.credit!==i&&mate.travel.fought!==i)return;
    }else if(dist(mate,d.p)>95||!clear(mate,d.p))return;
    earned(mate,i,xp,item?.[0],item?.[1])
  }
  function finish(h){
    const r=h.travel,[,,,,xp,slot,task]=r.def.steps[r.step];
    earned(h,task??((zone==='pine'?7:21)+r.step),xp,slot);
    r.step=(r.step+1)%r.def.steps.length;r.wait=0;r.path=null
  }
  // 主人站在路口时，侧让不能把路人反复推回同一拐点。将能绕开的那一段
  // 换成经过身旁的两条通路。窄桥仍服从地形，绝不为了让路跨过边界。
  function detour(h,path){
    const p=d.p,r=h.travel;
    if(p.moving||dist(p,h)>47||r.detourAt>d.t)return;
    let i=0;
    while(i+1<path.length&&dist(path[i],p)<19)i++;
    const to=path[i];
    function gap(a,b){
      const x=b.x-a.x,y=b.y-a.y,t=clamp(((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1),0,1);
      return Math.hypot(p.x-a.x-x*t,p.y-a.y-y*t)
    }
    if(!i&&gap(h,to)>=17)return;
    let best=null,score=-Infinity;
    for(let k=0;k<14;k++){
      const a=k*Math.PI/7,q={x:p.x+Math.cos(a)*25,y:p.y+Math.sin(a)*25};
      if(dist(h,q)<4||!clear(h,q)||!clear(q,to))continue;
      const free=Math.min(18,gap(h,q),gap(q,to));
      if(free<Math.min(13,dist(p,h)-.5,dist(p,to)-.5))continue;
      const weight=free*5-dist(h,q)-dist(q,to);
      if(weight>score){best=q;score=weight}
    }
    if(best)path.splice(0,i,best);
    r.detourAt=d.t+.95
  }
  // 固定旅程各站依次规划，临时同伴重新规划只在看不见主人且目标移远时触发。
  function walk(h,to,speed,dt,stop){
    if(h.u.cast||h.u.dash||h.u.stun>0)return;
    const r=h.travel;
    if(dist(h,to)<=stop+.4&&clear(h,to)){r.path=null;return true}
    if(!r.path?.length||dist(r.end,to)>40&&r.replan<=d.t||!clear(h,r.path[0])){
      r.end={x:to.x,y:to.y};r.path=!h.ally&&inTown()?Capital.street(zone,h,to):DT.path(zone,h,to);r.replan=d.t+.55
    }
    while(r.path.length&&dist(h,r.path[0])<.4)r.path.shift();
    if(!r.path.length)return;
    if(!h.ally&&dist(to,d.p)>19)detour(h,r.path);
    const q=r.path[0];
    api.follow(h,q,speed*dt,r.path.length===1&&dist(q,to)<.5?stop:0)
  }
  // 预判玩家接下来半秒经过的位置，侧让优先于战斗层最后一帧的重叠推挤。
  function giveWay(h,dt){
    const p=d.p,x=h.x-p.x,y=h.y-p.y,gap=Math.hypot(x,y);
    if(gap>54||!clear(h,p))return false;
    if(p.moving){
      const along=x*p.dirX+y*p.dirY,side=y*p.dirX-x*p.dirY;
      if(along<0||Math.abs(side)>20)return false;
      for(const sign of [side<0?-1:1,side<0?1:-1]){
        const q={x:h.x-p.dirY*sign*8,y:h.y+p.dirX*sign*8};
        if(clear(h,q)){
          api.follow(h,q,52*dt);return true
        }
      }
    }else if(gap<17&&gap>.1&&h.travel.wait>0){
      const q={x:h.x+x/gap*3,y:h.y+y/gap*3};
      if(clear(h,q)){api.follow(h,q,38*dt);return true}
    }
    return false
  }
  function roam(h,dt){
    if(h.travel.hush>d.t){h.travel.path=null;h.face=h.x<d.p.x?1:-1;return}
    if(giveWay(h,dt))return;
    const r=h.travel;
    if(r.trip){
      if(d.t<r.trip.until){walk(h,r.trip.at,56,dt,12);return}
      r.trip=null;r.path=null
    }
    const [x,y,,time]=r.def.steps[r.step];
    const to={x,y};
    // 交接点被玩家占用就停在他身边，不用人群挤走玩家。
    const close=!d.p.moving&&dist(to,d.p)<19&&dist(h,to)<22&&clear(h,to);
    if(close||walk(h,to,h.cls==='hunter'&&r.step===0?15:33,dt,4)){
      r.wait+=dt;
      if(r.wait>=time)finish(h)
    }
  }
  function visit(point,seconds=10,state='帮忙'){
    if(!active()||!point)return;
    const h=crew.filter(a=>!a.ally&&api.live(a)&&!a.focus&&!a.travel.trip&&a.until<=d.t)
      .sort((a,b)=>dist(a,point)-dist(b,point))[0];
    if(!h||dist(h,point)>400)return;
    h.travel.trip={at:DT.snap(zone,point.x,point.y),until:d.t+seconds,state};
    h.travel.path=null;return h
  }
  let frameTime=1/30;
  function tick(dt){
    if(!active())return;
    frameTime=dt;
    // 远处只推进脚步与自己的行程，不在不可见处模拟击杀或抢走玩家的怪物。
    for(const h of crew){
      if(h.ally||!api.live(h)||dist(h,d.p)<=315||h.focus||h.until>d.t){h.travel.away=0;continue}
      if(dist(h,d.p)<=430)h.travel.away=dt;
      else if((h.travel.away+=dt)<.25)continue;
      h.travel.walked=d.t;h.moving=false;roam(h,h.travel.away);h.travel.away=0;
    }
  }
  function opponent(h){
    const p=api.player,old=api.index[h.focus];
    const valid=a=>a?.mob&&api.live(a)&&!a.retiring&&!a.lurking&&!a.u.reset;
    if(h.ally){
      if(!api.live(p)||dist(h,p)>106)return null;
      // 只协助玩家正在应对的敌人，不替玩家开怪、不越墙。
      const chosen=api.index[p.focus];
      if(valid(chosen)&&dist(p,chosen)<130&&clear(p,chosen)&&
        (chosen.u.combat||chosen.focus||p.until>d.t||p.chase||p.pending||p.picked>d.t))return chosen;
      const threats=api.mobs.filter(a=>valid(a)&&(a.focus===p.id||a.focus===h.id)&&dist(a,p)<98&&clear(p,a));
      return threats.find(a=>a.focus===p.id)||threats[0]
    }
    if(valid(old)&&!old.story&&dist(h,old)<110&&dist(h,d.p)<342)return old;
    if(dist(h,d.p)>315||h.hp<h.max*.4||h.travel.guard>d.t)return;
    const target=api.mobs.find(a=>valid(a)&&!a.story&&dist(h,a)<69&&a.focus===h.id);
    if(target)return target;
    // 稀有争夺仅在玩家已经主动交战、白露的人物路线也到达岩坪时成立。
    if((h.cls==='mage'||zone!=='pine'&&h.cls==='hunter')&&h.lv>=2&&h.hp>h.max*.7&&d.state.story.i>=6){
      const prey=api.index[p.focus];
      if(valid(prey)&&prey.rare&&!prey.story&&(zone!=='pine'||prey.mob==='xingxing')&&prey.u.combat&&dist(p,prey)<99&&
        dist(h,prey)<72&&clear(h,prey)){
        if(h.travel.warned!==prey.id){h.travel.warned=prey.id;d.toast(h.name+'也盯上了'+prey.name+' · 看谁的队伍伤害更高')}
        return prey
      }
    }
    return api.mobs.find(a=>valid(a)&&!a.story&&!a.rare&&!a.elite&&dist(h,a)<(a.event?35:54)&&
      !a.focus&&!a.claim&&p.focus!==a.id&&(a.event||(zone==='waste'?h.lv<10&&a.lv<=h.lv+2:h.lv<3)&&dist(p,a)>54)&&clear(h,a))
  }
  // 玩家在居民身边停下时，队友沿能走的方向让出对话位置。
  // 不挪玩家或任务 NPC，也不让人物隔街、穿墙或在不同方位来回跳转。
  function settle(h,p,r){
    if(d.p.moving||d.trip||dist(h,p)>30||h.until>d.t){r.park=null;return false}
    if(!r.park&&d.t<(r.checkAt||0))return false;
    if(!r.park){
       r.checkAt=d.t+.25;
       const people=d.story.residents().filter(a=>a.name&&dist(a,p)<60);
       if(!people.some(a=>dist(h,a)<23||Math.abs(a.x-h.x)<18&&Math.abs(a.y-h.y)<32))return false;
       let best=Infinity;
       for(let i=0;i<16;i++){
          const angle=i*Math.PI/8;
          const q={x:p.x+27*Math.cos(angle),y:p.y+27*Math.sin(angle)};
          const score=dist(h,q)+Math.abs(q.y-p.y)*.6;
          if(score>=best||people.some(a=>dist(a,q)<26||Math.abs(a.x-q.x)<21&&Math.abs(a.y-q.y)<34))continue;
          if(!DT.free(zone,q.x,q.y)||!clear(p,q)||!clear(h,q))continue;
          const mid={x:(h.x+q.x)/2,y:(h.y+q.y)/2};
          if(dist(mid,p)<12)continue;
          best=score;r.park=q
       }
    }
    if(!r.park)return false;
    if(dist(h,r.park)<.6||!clear(h,r.park)){r.park=null;r.checkAt=d.t+.3;return false}
    api.follow(h,r.park,58*frameTime);return true
  }
  function choose(h){
    if(!active()||!h.villager||h.travel.walked===d.t)return;
    const r=h.travel,p=api.player;
    if(d.t>=h.think||h.ally&&r.target!==p.focus){
      h.think=d.t+(h.ally?.12:.34);r.target=p.focus;
      const q=opponent(h);
      if(q&&q.id!==h.focus){api.select(h,q,true);r.path=null}
      else if(!q&&h.focus)api.untarget(h)
    }
    if(h.focus){
      const prey=api.index[h.focus];
      if(h.ally&&prey?.story&&prey.u.combat&&(prey.score?.[h.id]||prey.aids?.[h.id]))
        r.fought=d.state.story.i;
      return
    }
    if(h.ally){
      if(!api.live(p))return;
      const gap=dist(h,p);
      if(settle(h,p,r))return;
      if(gap>30||!clear(h,p))r.following=true;
      if(r.following&&walk(h,p,(d.ride?1.67:1)*d.moveSpeed(false),frameTime,20))r.following=false;
      if(!h.moving&&gap>8)h.face=h.x<p.x?1:-1;
    }else roam(h,frameTime)
  }
  function status(h){
    const r=h.travel;
    if(!api.live(h))return '休养 '+Math.ceil(Math.max(0,h.resp-d.t))+' 秒';
    if(h.focus)return '与'+(api.index[h.focus]?.name||'野兽')+'交战';
    if(h.ally)return dist(h,d.p)>75?'赶来会合':'与你同行';
    if(r.trip)return r.trip.state;
    return (r.wait?'':'去')+r.def.steps[r.step][2]
  }
  function invite(h){
    if(!active()||!crew.includes(h))return;
    if(h===mate){
      separate(h);d.toast(h.name+' 已离队，继续自己的旅程');d.save();return
    }
    if(h.fac!==d.ch.fac||!api.live(h)||!api.live(api.player)||api.player.until>d.t||h.focus){
      d.toast(h.fac!==d.ch.fac?'仅限同阵营同行':'等待双方脱战再邀请');return
    }
    if(mate)separate(mate);
    mate=h;h.ally=true;h.think=0;
    const r=h.travel;r.trips++;r.met=true;r.path=null;r.wait=0;r.trip=null;r.following=true;
    api.untarget(h);d.save();
    d.toast(h.name+(dist(h,d.p)>75?' 接受邀请，正赶来会合':' 入队了 · 离开'+region+'时道别'))
  }
  // 头像框要的都从这名冒险者身上现取。不能邀请的判断和 invite 一致，点了由 invite 说原因。
  function card(h){
    const r=h.travel,done=()=>r.done.toString(2).split('1').length-1,town=inTown();
    return {id:h,name:h.name,cls:CLS[h.cls].n,fac:FAC[h.fac].n.replace(' · ',''),line:r.def.line,lv:()=>h.lv,
      look:()=>heroLook(h.u),pos:()=>[h.u.x,h.u.y],hp:()=>h.hp/h.max,alive:()=>api?.live(h)&&crew.includes(h),act:()=>status(h),
      rows:()=>[['正在',status(h)],['经验',h.lv<LV_CAP?h.ch.xp+' / '+xpNeed(h.lv):'已满级'],['击败敌人',h.ch.kills],['完成委托',done()]],
      gear:()=>Object.values(h.ch.eq).filter(id=>ITEM[id]),mate:()=>h===mate,
      why:()=>d.ch.fac!==h.fac?'阵营不同':api.live(h)&&api.live(api.player)&&api.player.until<=d.t&&!h.focus?'':'战斗中',
      label:()=>h===mate?'结束同行':mate?'改与'+h.name+'同行':'邀请同行',join:()=>invite(h),talk:()=>talk(h,done(),town)}
  }
  // 搭话只说他自己的事：开场那句、眼下的行程、下一站、办完的差事。说话时停下脚步，几秒后照旧赶路。
  function talk(h,done,town){
    const r=h.travel,steps=r.def.steps,now=status(h),next=steps[(r.step+1)%steps.length][2];
    const lines=[r.def.line];
    if(h.focus)lines.unshift('先等等，我正'+now+'。');
    else if(h.ally)lines.push('我跟着你走。出了'+region+'，我们再道别。',town?'难得一起逛城，你来带路。':'你先动手，我在旁边帮忙。');
    else{
      lines.push(r.trip?'正忙着「'+r.trip.state+'」的事，忙完再走。':r.wait?'我正在'+now+'，一会儿就好。':'我正要'+now+'。');
      if(next!==steps[r.step][2])lines.push('忙完手头的，下一站去'+next+'。')
    }
    if(done>1)lines.push('这一路已经办完 '+done+' 件委托了。');
    r.said=h.focus?0:((r.said??-1)+1)%lines.length;
    if(!h.ally&&!h.focus)r.hush=d.t+4;
    h.face=h.x<d.p.x?1:-1;
    return lines[r.said]
  }
  function profile(h,info=true){MateCard.open(card(h),info)}
  function menu(){
    if(!active())return;
    const list=[...crew].sort((a,b)=>Number(b.ally)-Number(a.ally)||dist(a,d.p)-dist(b,d.p));
    let lines=list.map(h=>(h.ally?'◆ ':'')+h.name+'　'+h.lv+' 级'+CLS[h.cls].n+'　'+status(h));
    lines.push('',mate?'离开'+region+'时自动道别。':fac!==d.ch.fac?'这里的冒险者只接受同阵营邀请。':'点下方名字或路上的 AI，可邀请一人同行。');
    d.dialog(region+' · AI 冒险者',lines.join('\n'),list.map(h=>[h.name,()=>profile(h)]))
  }
  function tap(x,y,prop){
    if(!active()||api.player.until>d.t||!api.live(api.player))return false;
    const near=crew.filter(h=>api.live(h)&&h.travel.alpha>.38&&Math.abs(x-h.x)<=13&&y<=h.y+4&&y>=h.y-41)
      .sort((a,b)=>Math.hypot(x-a.x,y-a.y+14)-Math.hypot(x-b.x,y-b.y+14))[0];
    if(!near||prop&&Math.hypot(x-prop.x,y-prop.y+6)<Math.hypot(x-near.x,y-near.y+14))return false;
    sfx('click',.5);profile(near,false);return true
  }
  function draw(c,h,human,outfit,bubble,bar){
    const r=h.travel,step=Math.max(0,Math.min(.25,d.t-r.updated));r.updated=d.t;
    // 过路人绕到屋后渐隐，视线不跟着过路人变。同行者和玩家一起显示在半透明掩体后。
    const cover=!h.ally&&PineLayout.objects.some(o=>!o.foot&&o.h>=18&&PineView.covers(o,h,false));
    r.alpha=h.ally?1:Math.min(1,Math.max(0,r.alpha+(cover?-1:1)*step/.14));
    if(!r.alpha)return;
    const cast=h.cast,atk=h.attacking,progress=h.moving?1:0;
    const pose={dir:h.face<0?-1:1,t:d.t,mv:progress,walk:d.t*12,
      act:cast?'cast':atk>0?'atk':'',at:atk>0?clamp(.37-atk,0,.36):9,cp:cast?1-cast.t/(cast.dur||1):0};
    const x=h.x,y=h.y,gap=dist(h,d.p),combat=h.until>d.t;
    c.save();c.globalAlpha*=r.alpha;
    if(h.ally){
      c.beginPath();c.ellipse(x,y+1,10.8,4.8,0,0,2*Math.PI);
      c.fillStyle='#85dfff38';c.fill();c.strokeStyle='#193343';c.lineWidth=2;c.stroke();
      c.strokeStyle='#acdafa';c.lineWidth=.95;c.stroke()
    }
    human(c,x,y,outfit(h.ch),pose,PineLayout.personScale);
    if(h.ally||combat||h.hp<h.max*.98)bar(c,x-11,y+6,22,1.5,h.hp/h.max,'#91e8fc');
    const text=h.ally?'◆ '+h.name+' · AI':h.name+' · AI';
    if(gap>17||Math.abs(x-d.p.x)>11)bubble(c,text,x,y-35,7,h.ally?'#a8edff':'#daebf3');
    if(!combat&&!h.ally&&gap<112&&r.wait>1.5&&Math.abs(x-d.p.x)>28&&!d.weak){
      bubble(c,status(h),x,y-45+Math.sin(d.t*2)*.7,6.7,'#ffeaba')
    }
    c.restore()
  }
  return {enter,save,leave,visit,tick,choose,kill,completed,draw,tap,menu,status}
}
