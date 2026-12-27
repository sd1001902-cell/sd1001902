// 实景王庭的前线。坐标为同一张连续地图上的脚点，首领与玩家依旧沿原路走。
// 原有的商队、巡骑、墓穴和暗哨继续读取 ntLife。每个副本复制配置，互不改写。
function ntCourtDeploy(g,opts){
  if(!g.crown||!g.ntLife||g.courtMarch)return;
  const {groups,flags}=g.ntLife,army=g.courtMarch={post:[],bold:false};
  const pace=opts?.courtPace||opts?.courtOwner?.ntCourtPace||g.courtPace;
  g.courtPace=pace==='bold'||pace==='careful'?pace:'standard';
  const gate=ntCourtGate(g,opts);
  const side=gate?gate==='side':g.courtPace==='bold';
  // 战斗强度是同一组敌人的模板预算。以四十级普通难度为基准，英雄仍走 mkMob 的独立倍率。
  const layouts={
    1:[[0,0]],2:[[-45,-52],[45,52]],3:[[0,0],[-62,76],[70,-62]],
    4:[[0,-90],[-75,5],[77,5],[0,89]],5:[[0,0],[-86,60],[86,60],[-86,-70],[86,-70]]
  };
  function post(life,zone,end,x,y,ids,kind='pack',leader='',route=null,after=null){
    if(flags[end])return;
    const original=g.map.packs.find(pk=>pk.life===life);
    if(original&&!groups[life])return; // 跨翼先行已经调走的队伍保持撤离。
    const z=g.map.zones[zone-1],boss=g.map.arenas.find(a=>a.boss==='nt_'+end);
    const pk={...original,life,zone,reg:z.reg,end,at:[x,y],o:boss.o-.95+army.post.length*.012,
      after:after||original?.after,aggro:230,pat:route?.map(([u,v])=>[x+u,y+v]),courtKind:kind,courtKey:life};
    const team=groups[life]||[],shade=life==='palace'&&g.ntLife.shade;
    // 暗哨在入本后才显形。固定编号按职业表分配，途中存档与七王前重登一致。
    const pool=shade?[...team,shade]:team.slice();
    const all=ids.map(id=>{
      const i=pool.findIndex(e=>e.mob==='nt_'+id);
      if(i>=0)return pool.splice(i,1)[0];
    });
    const pack=all.find(Boolean)?.pack||900+army.post.length;
    const slots=life==='garden'?[[0,0],[18,-80],[18,80]]:layouts[ids.length];
    const seats=ids.map((m,i)=>['nt_'+m,...slots[i]]);
    // 队长权重仅分配整组血量。随从倒下后让队长尽快结束收尾战。
    const leadWeight=1.65;
    const base=seats.reduce((sum,[key],i)=>sum+MOB[key].hp*(kind==='elite'&&!i?leadWeight:1),0);
    const strength={camp:252000,vicar:228000,crypt:249000,workshop:248000,watch:148000,tower:133000,
      hedge:178000,choir:172000,undead:151000,squire:173000,bridge:154000,portcullis:187000};
    const budget=(strength[life]||(kind==='event'?371000:kind==='elite'?230000:165000))*(g.heroic?1.23:1);
    pk.mobs=seats;pk.courtBudget=budget;
    for(let i=0;i<seats.length;i++){
      const [key,u,v]=seats[i],named=kind==='elite'&&!i;
      const k=budget/base*(named?leadWeight:1);
      let e=all[i];
      if(e){
        // 只在建图时配置原有小队，保留其 ID、仇恨对象和日记索引。
        e.x=e.px=e.hx=e.wand.x=x+u;e.y=e.py=e.hy=e.wand.y=y+v;
      }else{
        e=mkMob(g,key,g.dg.lv,x+u,y+v,{pack,hpK:g.map.hpK,dmgK:g.map.dmgK});
        team.push(e);
      }
      e.courtBudgetK=k;e.hp=e.hpMax=Math.round(e.hpMax*k);
      e.aggro=pk.aggro;e.pk=pk;e.pkOff=[u,v];e.pat=pk.pat?{i:0}:null;
      e.courtKey=life+'-'+i;
      e.pow*=named?3.85:kind==='event'?2.18:2.42;
      if(named){
        e.courtElite=life;e.elite=1;e.name=leader;
        e.def={...e.def,n:leader,elite:1};
      }
      // 后队和前阵均为可见单位。队长倒下或前阵减员时支援，整队一起合拉也能同时击杀。
      if(kind==='event'&&i>=3){e.courtReserve=true;e.pack=1200+army.post.length}
    }
    // 精英必须是本组首位，下达命令的对象不能随旧名册或续进顺序改变。
    team.sort((a,b)=>a.courtKey<b.courtKey?-1:1);
    groups[life]=team;army.post.push(pk);
    if(!original)g.objs.push({o:pk.o,reg:pk.reg,pack});
    else{const o=g.objs.find(v=>v.pack===pack);if(o)o.o=pk.o}
  }
  post('checkpoint',1,'gargoyle',-5900,980,['inspector','guard','guard','crossbow','bruiser'],'event');
  post('tower',1,'gargoyle',-5650,702,['crossbow','crossbow'],'pack','',[[-97,-25],[97,25]]);
  post('watch',1,'gargoyle',-5310,1060,['guard','duelist','crossbow']);
  post('marshal',2,'gargoyle',-4860,900,['sentinel','crossbow','guard'],'elite','断桥督军');
  post('camp',3,'wolf',-3240,963,['tamer','whelp','whelp','whelp'],'elite','逐月猎首');
  post('hunt',3,'wolf',-3005,1285,['stalker','whelp'],'pack','',[[-115,32],[115,-32]]);
  post('snare',3,'wolf',-2830,897,['tamer','stalker','whelp'],'pack','',null,'gargoyle');
  post('winery',5,'count',-690,-654,['guard','guard']);
  post('cellar',5,'count',-1120,-937,['vintner','bat','bat']);
  post('vicar',6,'count',-1520,-995,['noble','vintner','duelist'],'elite','血窖勋爵');
  post('garden',7,'witch',-3810,-974,['noble','duelist','duelist']);
  post('hedge',7,'witch',-4080,-1280,['duelist','crossbow','noble'],'pack','',[[-130,35],[130,-35]],'count');
  post('workshop',8,'witch',-4810,-995,['mirrorer','reflector','reflector'],'elite','千面镜匠');
  post('optics',8,'witch',-5420,-875,['reflector','duelist','guard'],'pack','',null,'count');
  post('barracks',10,'rider',731,942,['drill','guard','guard','cavalry','crossbow'],'event');
  post('patrol',10,'rider',1100,878,['cavalry','cavalry'],'pack','',[[-48,-184],[48,184]]);
  post('squire',11,'rider',1445,957,['tamer','duelist','stalker']);
  post('undead',12,'siren',4125,1090,['fallen','fallen'],'pack','',null,'rider');
  post('crypt',13,'siren',5150,945,['reviver','sister','guard'],'elite','招魂院长');
  post('choir',14,'siren',5795,1040,['sister','guard','shade'],'pack','',null,'rider');
  post('portcullis',15,'king',648,-918,['guard','duelist','crossbow']);
  post('palace',15,'king',1030,-965,['sentinel','sentinel','chaplain','shade','guard'],'event');
  post('warden',16,'king',1940,-783,['sentinel','bruiser','shade'],'elite','王冠执刑官');
  post('bridge',17,'dragon',4350,-960,['wounded']);
  post('nest',17,'dragon',4985,-919,['husk','husk']);
  g.map={...g.map,packs:[...army.post,...g.map.packs.filter(v=>v.side)]};
  g.objs.sort((a,b)=>a.o-b.o);
  if(groups.portcullis){
    for(const u of groups.portcullis)u.courtGate={hp:u.hpMax,pow:u.pow,def:u.def};
    ntCourtSwitchGate(g,side?'bold':'standard');
  }
  army.pace=g.courtPace;
}
function ntCourtSwitchGate(g,value){
  const army=g?.courtMarch,team=g?.ntLife?.groups.portcullis;
  if(!army||!team?.length)return false;
  army.pace=value;
  const side=value==='bold';
  if(army.bold===side)return true;
  if(team.some(u=>!u.alive||u.combat||u.reset||u.hp<u.hpMax))return false;
  const pk=team[0].pk;
  army.bold=side;
  // 正门重甲卫，侧门在升降台下伏击。走侧门没有额外等待，但必须处理连发穿甲弩和近身冲刺。
  pk.at=side?[467,-317]:[648,-918];
  for(const e of team){
    const [dx,dy]=e.pkOff,base=e.courtGate;
    e.x=e.px=e.hx=e.wand.x=pk.at[0]+dx;e.y=e.py=e.hy=e.wand.y=pk.at[1]+dy;
    e.pow=base.pow*(side?2.16:1);
    e.hp=e.hpMax=Math.round(base.hp*(side?.52:1));
    e.name=side?({nt_crossbow:'侧门暗弩',nt_duelist:'侧门伏兵',nt_guard:'轻甲刀卫'})[e.mob]:base.def.n;
    e.def=side?{...base.def,n:e.name,iv:1.5}:base.def;
    e.abil=base.def.abil.map(a=>({a:side?{...a,cd:Math.max(4,a.cd*.6),cnt:a.k==='circleT'?2:a.cnt}:a,t:a.first}));
  }
  return true;
}
function ntCourtBlocked(g,b){
  if(!g.courtMarch||!b?.arena||b.combat)return false;
  const end=b.mob.slice(3);
  return g.courtMarch.post.some(pk=>pk.end===end&&g.ntLife.groups[pk.life]?.some(e=>e.alive));
}
function ntCourtAdvance(g,pk,team){
  const p=g.player;
  if(!ntRegionOpen(g,pk.reg)||g.region.id!==pk.reg||pk.after&&!g.ntLife.flags[pk.after])return false;
  // 巡逻队会离岗，按脚下的真实距离警戒；只看领队，队友抄近路不引怪。
  if(team.some(e=>e.alive&&dist(e,p)<e.aggro))return true;
  const dx=p.x-pk.at[0],dy=p.y-pk.at[1],r=pk.reg===2?-1:1;
  // 穿过集市后的第一段是南北向，不可用东西坐标先拉到深处酒窖。
  if(pk.life==='winery')return p.y< -84;
  if(pk.reg===2&&p.y> -425)return false;
  const along=r*dx;
  if(along< -290&&Math.abs(dy)>230)return false;
  return dx*dx+dy*dy<315*315||along>-65;
}
function ntCourtReady(g,e){
  if(e.courtReserve&&g.courtPace!=='bold'&&g.ntLife.groups[e.pk.life]?.filter(v=>v.alive&&!v.courtReserve).length>1)return false;
  if(!g.courtMarch||!e.courtKey||e.combat)return true;
  if(g.rideQuest?.phase==='crypt'&&e.pk.life==='crypt')return false;
  // 标准行军可以合拉常规小队，精英和随从保持独立。激进路线自行承担邻组加入的风险。
  if(g.courtPace!=='bold'&&g.units.some(v=>v.pk?.courtKey&&v.combat&&v.alive&&v.pk!==e.pk&&
      (g.courtPace==='careful'||e.pk.courtKind==='elite'||v.pk.courtKind==='elite')))return false;
  return true;
}
function ntCourtCall(g,pk){
  const hints={checkpoint:'护送商队 · 打断号角，挡住拦路援军',marshal:'断桥督军 · 离开盾锋，先清弩手',
    camp:'逐月猎首 · 拉开幼狼，躲开追猎',vicar:'血窖勋爵 · 散开血酒，避开剑舞',
    workshop:'千面镜匠 · 打断铸造，反射盾下停手',barracks:'军营夺旗 · 打断集结令，留意冲锋',
    crypt:'招魂院长 · 先断复生，再断颂歌',palace:'王宫破阵 · 打断祭司，避开盾击',
    warden:'王冠执刑官 · 躲开穿影和正面盾击',portcullis:g.courtMarch.bold?'王宫侧门 · 小心暗哨':'王宫正门 · 击溃前卫'};
  if(hints[pk.life])ntLifeNotice(g,hints[pk.life]);
}
function ntCourtMarchTick(g){
  const army=g.courtMarch,p=g.player;
  if(!army||g.khRegrouping||g.crownTransfer||!p.alive||p.swal>0||g.bossU.some(b=>b.alive&&b.combat))return;
  if(army.pace!==g.courtPace){army.pace=g.courtPace;ntCourtSwitchGate(g,g.courtPace)}
  army.recall=null;
  const live=[];
  for(const pk of army.post){
    const team=g.ntLife.groups[pk.life];
    if(!team)continue;
    const active=team.find(e=>e.alive&&e.combat);
    if(active){
      if(!pk.called){ntCourtCall(g,pk);pk.called=true}
      live.push(pk);
      const support=team.find(e=>e.courtReserve&&e.alive&&!e.combat&&!e.reset);
      if(support&&ntCourtReady(g,support)){
        engage(g,support,g.tank?.alive?g.tank:p);
        if(support.combat)ntLifeNotice(g,pk.life==='checkpoint'?'护住商队 · 后路弩手来袭':pk.life==='barracks'?'夺下军旗 · 截击侧翼骑兵':'破阵 · 暗哨从后排进场');
      }
    }else pk.called=false;
  }
  const merge=g.courtPace==='bold'||g.courtPace==='standard'&&g.party.reduce((n,v)=>n+(v.khRaidPower||1),0)>=g.party.length*1.12;
  if(live.length&&(live.length>1||!merge||live[0].courtKind!=='pack'||g.party.some(u=>!u.alive||u.hp<u.hpMax*.62)))return;
  for(const pk of army.post){
    const team=g.ntLife.groups[pk.life];
    if(!team||pk===live[0]||!live.length&&!ntCourtAdvance(g,pk,team))continue;
    if(live.length&&(pk.courtKind!=='pack'||pk.end!==live[0].end))continue;
    const e=team.find(v=>v.alive&&!v.reset&&!v.combat&&ntCourtReady(g,v));
    if(!e||!ntLifeCanEngage(g,e))continue;
    const d=dist(e,p);
    if(live.length&&d>(g.courtPace==='bold'?765:610))continue;
    if(d>810){
      // 边缘绕行或冲刺越过主道时，沿地图寻路赶来拦截，绝不把敌人移到玩家身上。
      army.recall=pk;
      if(!pk.warned){pk.warned=true;ntLifeNotice(g,g.map.zones[pk.zone-1].n+'守军正在追击，先击退他们')}
      return;
    }
    if(pk.warned)for(const u of team)if(u.alive&&!u.reset){u.hx=u.x;u.hy=u.y}
    pk.warned=false;
    // 进区第一拍迎敌会早于 ntDistrictTick，别让上一个战场的远程站位跨区生效。
    if(!live.length)for(const u of g.party)if(u.ai){u.ai.goal=null;u.ai.dz=0}
    engage(g,e,g.tank?.alive?g.tank:p);
    if(e.combat)return;
  }
}
