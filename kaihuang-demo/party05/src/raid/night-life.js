/* 王庭城内的敌群与支线。地图和 MOB 只放静态配置，巡逻、施法和支线进度跟随本场 G。
   保留八场首领的原始周记录。所有人形、坐骑和龙都复用现有战斗美术。 */
function ntLifePacks(map){
  // 小怪走 mkMob，和普通团本一样吃等级、人数、地图与英雄倍率。
  const slash=(n,first=2.2)=>({k:'cone',n,range:168,half:.91,wind:1.4,dmg:615,cd:9,first,an:'横扫'});
  const charge=n=>({k:'line',n,w:73,len:310,wind:1.7,dmg:690,cd:10,first:2.4,pick:'far',an:'冲撞'});
  const mark=(n,cnt=1)=>({k:'circleT',n,cnt,r:72,delay:1.65,dmg:550,cd:8,first:2.1,an:'蓄力'});
  const human=(id,size=1.1)=>['human',id,size];
  const monster=(id,size=1)=>['dyb','nt_'+id,size];
  const unit=(id,n,art,hp,dmg,abil,extra)=>{
    MOB['nt_'+id]={n,art,hp,dmg,abil,iv:2,spd:118,r:17,body:'man',atkAn:'横扫',aggro:165,...extra};
  };
  const chant=(key,n,first,dur,cd=0)=>({key,n,first,dur,cd});
  const mage={ranged:280,proj:'vbolt',atkAn:'蓄力',prio:2};
  const bow={ranged:345,proj:'arrow',atkAn:'蓄力'};
  unit('inspector','关卡盘查官',human('tq_fuyue',1.28),8300,197,[slash('断路斩',4)],
    {elite:1,chant:chant('horn','缉捕号角',1.8,3.15)});
  unit('crossbow','城塔弩手',human('xbow'),4260,147,[mark('穿甲弩矢')],bow);
  unit('tamer','王庭驯兽师',human('hook',1.22),6750,208,[slash('驯兽鞭')],{elite:1});
  unit('stalker','林地捕猎者',human('tq_panshe'),5500,174,[mark('猎网夹击',2)],bow);
  unit('taxman','王庭税吏',human('hpriest'),7300,168,[mark('追缴印记',2)],mage);
  unit('bruiser','当铺打手',human('robber'),5150,186,[slash('横刀')]);
  unit('vintner','血酒调配师',human('tq_xing'),6300,154,[mark('血酒泼溅',2)],mage);
  unit('noble','蔷薇贵族',human('tq_qinwei'),6240,197,[slash('蔷薇剑舞')]);
  unit('duelist','贵族剑客',human('zealot'),5220,176,[charge('决斗突刺')]);
  unit('mirrorer','王庭镜匠',human('acolyte',1.22),8250,171,[],
    {...mage,chant:chant('copy','铸造镜像',1.7,3,13)});
  unit('reflector','残缺镜卫',monster('guard'),7170,221,[slash('碎镜盾击',5)],{elite:1,r:21});
  unit('copy','镜匠分身',human('tq_cong'),4210,138,[mark('折射')],mage);
  unit('drill','军营教官',human('tq_ge',1.28),8650,215,[slash('训诫斩',4)],
    {elite:1,chant:chant('rally','集结令',2.1,3.2)});
  unit('cavalry','王庭巡骑',monster('rider',.56),6480,210,[charge('骑枪突进')],{body:'quad',spd:154,r:23});
  unit('fallen','军营亡兵',human('zealot'),4350,165,[slash('亡者挥斩')]);
  unit('sister','安息修女',monster('choir'),6350,120,[],
    {...mage,chant:chant('heal','安息颂歌',2,2.3,8)});
  unit('reviver','招魂修女',monster('choir',1.13),6900,126,[],
    {...mage,prio:3,chant:chant('raise','复生祷词',1.45,3.1)});
  unit('sentinel','王宫禁卫',monster('guard',1.14),8700,235,[slash('禁卫盾墙')],{r:23,elite:1});
  unit('shade','王宫暗哨',human('robber'),5810,179,[charge('穿影')]);
  unit('chaplain','宫廷祭司',human('hpriest'),6110,153,[],
    {...mage,chant:chant('heal','王室赐福',2.1,2.6,9)});
  unit('vault','宝库守卫',monster('guard',1.48),19900,310,[slash('斩金'),mark('落金陷阱',2)],{elite:1,r:28});
  unit('wounded','负伤黑龙',monster('husk',1.55),11800,259,[
    {k:'cone',n:'残火吐息',range:262,half:.73,wind:1.7,dmg:820,cd:9,first:2,an:'喷吐'},
    {k:'frenzy',at:.32}],{body:'quad',r:28,elite:1,spd:98,atkAn:'扑咬'});

  const packs=[];
  // o 取沿路下一位首领之前的值，续打时 ntResume 可直接判断哪些守军已经撤走。
  function group(zone,life,end,dx,dy,ids,opts={}){
    const z=map.zones[zone-1],x=z.x+dx,y=z.y+dy;
    const dest=map.arenas.find(a=>a.boss==='nt_'+end);
    const slots=[[[0,0]],[[-53,0],[53,0]],[[0,-58],[-88,26],[88,26]],[[0,-82],[-95,15],[74,12],[1,77]]];
    const offsets=opts.slots||slots[ids.length-1];
    const mobs=ids.map((id,i)=>['nt_'+id,...offsets[i]]);
    const pk={life,zone,reg:z.reg,o:dest.o-(opts.lead||.5),at:[x,y],mobs,aggro:opts.aggro||165,
      end,after:opts.after,side:!!opts.side};
    if(opts.route)pk.pat=opts.route.map(([u,v])=>[x+u,y+v]);
    packs.push(pk);
  }
  group(1,'checkpoint','gargoyle',245,0,['inspector','guard','guard'],{lead:.8,aggro:192});
  group(1,'tower','gargoyle',465,-422,['crossbow','crossbow'],{route:[[-180,-85],[180,85]],aggro:135});
  group(3,'camp','wolf',-618,0,['tamer','whelp','whelp','whelp'],{lead:.8,after:'gargoyle'});
  group(3,'hunt','wolf',-381,564,['stalker','whelp'],{route:[[-205,32],[205,-32]],after:'gargoyle'});
  group(4,'tax','dragon',-565,360,['taxman','bruiser','bruiser'],{side:true,after:'wolf'});
  group(5,'winery','count',-25,268,['guard','guard'],{lead:.8});
  group(5,'cellar','count',-364,-373,['vintner','bat','bat']);
  group(7,'garden','witch',-310,-14,['noble','duelist','duelist'],
    {slots:[[0,0],[18,-80],[18,80]],lead:.85,after:'count',aggro:121});
  group(8,'workshop','witch',-20,-23,['mirrorer','reflector','reflector'],
    {slots:[[0,-78],[-130,68],[130,68]],after:'count',aggro:187});
  group(10,'barracks','rider',60,0,['drill','guard','guard'],{lead:.8,aggro:186});
  group(10,'patrol','rider',520,-137,['cavalry','cavalry'],
    {route:[[-38,-266],[38,266]],aggro:128,slots:[[0,-56],[0,56]]});
  group(10,'undead','siren',-171,596,['fallen','fallen'],{lead:.9});
  group(13,'crypt','siren',0,31,['guard','sister','reviver'],
    {slots:[[-97,0],[36,-86],[36,86]],after:'rider',aggro:184});
  group(15,'palace','king',15,0,['sentinel','sentinel','shade','chaplain'],
    {slots:[[-94,-49],[-94,49],[57,-66],[57,66]],aggro:189});
  group(15,'vault','dragon',575,-650,['vault'],{side:true});
  group(17,'bridge','dragon',-1500,0,['wounded'],{lead:.88,after:'king',aggro:197});
  group(17,'nest','dragon',-865,41,['husk','husk'],{after:'king',slots:[[0,-77],[0,77]],aggro:175});
  return packs;
}

function ntLifeFlags(g){return g.ntLife.flags}
function ntLifeInit(g,done=[]){
  const flags={rescued:false,alarm:false,tax:false,vault:false,taxActive:false,vaultActive:false};
  for(const a of g.map.arenas)flags[a.boss.slice(3)]=done.includes(a.boss);
  const groups={};
  g.ntLife={flags,groups};
  for(const e of g.units)if(e.pk?.life&&e.alive){
    const id=e.pk.life;
    (groups[id]||(groups[id]=[])).push(e);
  }
  // 镜中女巫遮住了王宫暗哨。保留创建时的对象与编号，解除幻术之前不占用战斗目标和小地图。
  const shade=groups.palace?.find(e=>e.mob==='nt_shade');
  if(shade&&!flags.witch){
    g.ntLife.shade=shade;
    groups.palace.splice(groups.palace.indexOf(shade),1);
    g.units.splice(g.units.indexOf(shade),1);
    delete g.byId[shade.id];
  }
  // 续打东翼时军营可能已撤走巡骑，续打西翼时也可能只有酒窖仍有敌人。
  ntLifeWithdraw(g);
}
function ntLifeWithdraw(g){
  const {flags:f,groups}=g.ntLife;
  for(const id in groups){
    const team=groups[id];
    if(!f[team[0].pk.end]&&!(id==='winery'&&f.rider)&&!(id==='patrol'&&f.count))continue;
    // 首领倒下时已随行的守军继续打。未参战队伍正常撤走。
    if(team.some(e=>e.alive&&e.combat&&!e.reset))continue;
    for(const e of team)if(e.alive)m7Gone(e);
    delete groups[id];
  }
}
function ntLifeCanEngage(g,e,own){
  if(!g.ntLife||g.state!=='play'||!e.alive||e.reset)return false;
  if(e.combat)return true;
  // 骑士坠落后守卫落地就看得见，落尘散尽前谁也拉不动。
  if(g.rideQuest&&e.pk?.life==='crypt')return false;
  const watch=g.seal&&g.raidPatrol?.seal===g.seal&&g.raidPatrol.joined===e.pk;
  if(g.seal&&!watch)return false;
  if(e.courtKey&&!ntCourtReady(g,e,own))return false;
  const pk=e.pk,f=ntLifeFlags(g);
  if(!ntRegionOpen(g,pk.reg)||pk.after&&!f[pk.after]||pk.side&&!f[pk.life+'Active'])return false;
  const p=g.player;
  if(!p.alive||regionAt(g.map,p.x,p.y)?.id!==pk.reg)return false;
  // 首领开始接战至首帧封场之间也不能由溅射或队友再带入普通怪。
  if(!watch&&g.bossU.some(b=>b.alive&&b.combat))return false;
  if(e.courtKey&&ntTerrainPath(g,e,p.x,p.y))return false;
  if(pk.life==='garden'&&!e.courtKey){
    const z=g.map.zones[6];
    if(len2(p.x-z.x,p.y-z.y+14)>460)return false;
  }
  return true;
}
// 跟随队员有时会从树篱内侧抄近道，由玩家的脚点决定是否惊动巡逻队。
// 远处休眠。区域读取、手动重整和击退后的重开与 raidIdle 一致。
function ntLifeIdle(g,e,dt){
  const p=g.player,pk=e.pk;
  if(Math.abs(e.x-p.x)>1700||Math.abs(e.y-p.y)>1300||pk.side)return true;
  if(!e.courtKey&&!g.khRegrouping&&!(p.swal>0)&&dist(p,e)<e.aggro&&ntLifeCanEngage(g,e)){
    engage(g,e,p);
    return true;
  }
  if(pk.life==='garden'){
    const z=g.map.zones[6];
    // 休眠期间停止推进，醒来沿当前弧段行走，不能取全局时间穿过中岛追赶队形。
    const a=e.ntArc=(e.ntArc??(PI-e.pkOff[1]/310))+.19*dt;
    const tx=z.x+310*dcos(a),ty=z.y-14+310*dsin(a);
    const dx=tx-e.x,dy=ty-e.y,d=len2(dx,dy);
    if(d>1){
      const speed=Math.min(.72,d/(dt*e.spd));
      e.mx=dx/d*speed;e.my=dy/d*speed;
    }
  }else if(pk.pat){
    const [x,y]=pk.pat[e.pat.i],dx=x+e.pkOff[0]-e.x,dy=y+e.pkOff[1]-e.y,d=len2(dx,dy);
    if(d<8)e.pat.i=1-e.pat.i;
    else{e.mx=dx/d*.45;e.my=dy/d*.45}
  }
  return true;
}
function ntLifeDamage(g,src,e,d,o){
  if(!ntLifeCanEngage(g,e,khOwnPull(g,e,src)))return 0;
  if(!e.combat&&(e.pk.side||src!==g.player||src.target!==e.id))return 0;
  if(e.bc?.ab?.eff!=='ntReflect'||g.byId[e.bc.by]?.bc?.ab?.eff!=='ntLife'||src?.team!==0||o.khEcho||d<=0)return d;
  // 反射只在镜匠读条时生效，单个攻击者的持续伤害和多段攻击共用反伤冷却。
  if(!(src.ntReflectedUntil>g.t)&&src.alive){
    src.ntReflectedUntil=g.t+.8;
    dealDmg(g,e,src,Math.min(d*.23,src.hpMax*.035),{raw:1,nocrit:1,khEcho:1});
  }
  return Math.round(d*.24);
}

function ntLifeNotice(g,text,status=0){
  ev(g,{k:'khDuty',task:'ntLife',u:g.player.id,text,ok:status>0,bad:status<0});
}
// 支线点击才创建实例。重整后复用幸存者，不重新发奖，也不再自动警戒。
function ntLifeOffer(g){
  if(!g?.ntLife||g.state!=='play'||!g.player.alive||g.player.swal>0||g.seal||raidFighting(g))return null;
  const f=ntLifeFlags(g);
  for(const pk of g.map.packs)if(pk.side&&!f[pk.life]&&ntRegionOpen(g,pk.reg)&&(!pk.after||f[pk.after])&&
      len2(g.player.x-pk.at[0],g.player.y-pk.at[1])<=235)return pk;
  return null;
}
function ntLifeAction(g){
  const pk=ntLifeOffer(g);
  if(!pk)return null;
  return {label:pk.life==='tax'?'驱逐税吏':'挑战宝库',run(){
    if(ntLifeOffer(g)!==pk)return false;
    const {groups,flags}=g.ntLife,id=pk.life;
    // 新主线续打时仍保留原兵组号。两条可选支线用各自的保留号，避免牵连别区。
    const pack=g.courtMarch?(id==='tax'?1301:1302):g.map.packs.indexOf(pk)+1;
    if(!groups[id])groups[id]=pk.mobs.map(([mob,dx,dy])=>{
      const e=mkMob(g,mob,g.dg.lv,pk.at[0]+dx,pk.at[1]+dy,{pack,hpK:g.map.hpK,dmgK:g.map.dmgK});
      e.pk=pk;e.pkOff=[dx,dy];e.aggro=0;return e;
    });
    if(g.courtProgress)ntCourtSide(g,pk,groups[id]);
    const target=groups[id].find(e=>e.alive);
    if(!target||groups[id].some(e=>e.alive&&e.reset))return false;
    flags[id+'Active']=true;
    g.input.pull=g.input.target=0;g.player.target=target.id;
    engage(g,target,g.tank?.alive?g.tank:g.player);
    return target.combat;
  }};
}

function ntLifeReinforce(g,id){
  const e=g.ntLife.groups[id]?.find(u=>u.alive&&!u.reset&&!u.combat);
  if(!e)return false;
  engage(g,e,g.tank?.alive?g.tank:g.player);
  return e.combat;
}
function ntLifeSummon(g,e,mob){
  const q=mkMob(g,mob,e.lv,e.x+64,e.y+48,{
    pack:e.pack,sumBy:e.id,hpK:g.map.hpK,dmgK:e.pow/lvK(e.lv)
  });
  q.pk=e.pk;q.pkOff=[64,48];q.combat=true;q.combatT=g.t;
  clampB(g,q);q.hx=q.px=q.x;q.hy=q.py=q.y;
  addThreat(q,g.tank?.alive?g.tank:g.player,10);
  g.ntLife.groups[e.pk.life].push(q);
  ev(g,{k:'adds',by:e.id});
}
function ntLifeLow(team){
  let t;
  for(const u of team)if(u.combat&&u.alive&&u.hp<u.hpMax*.8&&(!t||u.hp/u.hpMax<t.hp/t.hpMax))t=u;
  return t;
}
// 全部特殊读条都用正常打断、昏迷、仇恨与团灭流程，且只结算本组目标。
function ntLifeFinish(g,e,team,c){
  const key=e.def.chant.key,f=ntLifeFlags(g);
  if(key==='copy')for(const u of team)if(u.bc?.ab?.eff==='ntReflect'){u.bc=null;u.act=''}
  if(!e.alive||!e.combat||e.reset)return;
  if(c.t<c.dur){
    if(key==='horn'){f.rescued=true;ntLifeNotice(g,'号角被截断，商队获救',1)}
    if(key==='rally')ntLifeNotice(g,'集结令已打断，巡骑没有收到命令',1);
    if(key==='copy')ntLifeNotice(g,'镜像破碎，镜卫已放下反射盾',1);
    if(key==='raise')ntLifeNotice(g,'复生祷词已打断',1);
    return;
  }
  if(key==='horn'){
    f.alarm=true;
    ntLifeNotice(g,ntLifeReinforce(g,'tower')?'号角响起，塔楼弩手赶来支援':'号角响起，商队被押走',-1);
  }else if(key==='rally'){
    if(ntLifeReinforce(g,'patrol'))ntLifeNotice(g,'集结令生效，巡骑从侧翼赶来',-1);
  }else if(key==='copy'){
    ntLifeSummon(g,e,'nt_copy');ntLifeNotice(g,'分身成形，镜卫暂时放下了反射盾',-1);
  }else if(key==='raise'){
    ntLifeSummon(g,e,'nt_fallen');ntLifeNotice(g,'亡兵从石棺里爬了出来',-1);
  }else if(key==='heal'){
    const u=ntLifeLow(team);
    if(u){
      // 精英旁的安息修女漏断仍需补救，不让一次读条抹去大半场输出。
      const gain=g.courtMarch&&e.pk?.life==='crypt'&&e.mob==='nt_sister'?.08:.28;
      const v=Math.min(u.hpMax-u.hp,Math.round(u.hpMax*gain));u.hp+=v;ev(g,{k:'mheal',t:u.id,v});
    }
  }
}
function ntLifeChant(g,e,team){
  const spell=e.def.chant,s=e.ntChant;
  if(s?.cast&&s.cast!==e.bc){
    ntLifeFinish(g,e,team,s.cast);
    s.cast=null;
  }
  if(!e.alive||!e.combat||e.reset){e.ntChant=null;return}
  if(!s||s.start!==e.combatT)e.ntChant={start:e.combatT,next:e.combatT+spell.first};
  const job=e.ntChant;
  if(e.bc||e.stun>0||e.swing||g.t<job.next)return;
  const key=spell.key,f=ntLifeFlags(g);
  if(key==='heal'&&!ntLifeLow(team))return;
  if(key==='horn'&&(f.rescued||f.alarm)||key==='rally'&&!g.ntLife.groups.patrol?.some(m=>m.alive&&!m.combat))return;
  // 团队公用一个打断分工，治疗不能抢走正在读的复生祷词。
  if(g.byId[g.intr?.eid]?.bc?.intr)return;
  const a={k:'cast',n:spell.n,cast:spell.dur,intr:1,eff:'ntLife'};
  mobAbil(g,e,{a},g.byId[e.target]||g.player,true);
  job.cast=e.bc;
  job.next=spell.cd?g.t+spell.cd:Infinity;
  if(key==='copy'){
    for(const v of team)if(v.mob==='nt_reflector'&&v.alive&&v.combat&&!v.bc&&!(v.stun>0)){
      v.swing=null;v.bc={id:'cast',ab:{eff:'ntReflect'},by:e.id,n:'反射盾',dur:spell.dur,t:0,hard:1,intr:0};v.act='cast';v.actT=0;
    }
  }
  const warning={horn:'截断号角，救下商队',rally:'打断集结令，阻止巡骑增援',copy:'打断镜匠，反射盾会随之消失',raise:'先断复生祷词，再击倒修女'}[key];
  if(warning)ntLifeNotice(g,warning);
}
function ntLifeTick(g,dt){
  if(g.crown)ntCrownFall(g);
  const life=g.ntLife;if(!life)return;
  const {flags:f,groups}=life;
  let changed=false;
  for(const e of g.bossU)if(!e.alive&&!f[e.mob.slice(3)]){f[e.mob.slice(3)]=true;changed=true}
  if(changed){
    ntLifeWithdraw(g);
    if(f.witch&&life.shade&&groups.palace){
      const e=life.shade;life.shade=null;
      groups.palace.push(e);g.units.push(e);g.byId[e.id]=e;
    }
  }
  if(g.state!=='play')return;
  if(g.courtMarch)khRaidWatch(g,g.courtMarch);
  if(g.seal)return;
  if(g.courtMarch)ntCourtMarchTick(g);
  for(const id in groups){
    const team=groups[id];
    let alive=false,fighting=false;
    for(const e of team){
      if(e.def.chant&&(e.combat||e.ntChant))ntLifeChant(g,e,team);
      if(e.alive)alive=true;
      if(e.alive&&e.combat)fighting=true;
    }
    if(team[0].pk.side){
      f[id+'Active']=fighting;
      if(!alive){
        f[id]=true;
        ntLifeNotice(g,id==='tax'?'税吏被赶走，当铺摆出了王庭旧藏':'击败宝库守卫，找到了王室收藏品',1);
      }
    }
    if(!alive){
      if(id==='checkpoint'&&!f.alarm&&!f.rescued){
        f.rescued=true;ntLifeNotice(g,'关卡守卫已倒，商队获救',1);
      }
      delete groups[id];
    }
  }
}
