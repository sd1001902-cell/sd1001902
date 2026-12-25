/* 五座镇石秘境。沿用星陨遗迹的分路、转弯与选怪，首领仍用原场地坐标、技能与掉落。
   两处岔路各需一条完整路径（30%）和出口守卫（20%）。同一窝才联动。
   线路、破墙和逐只击杀仅属这一趟，团灭和回走不重置。 */
const STAR_FORK = {
  0: {
    n:'破碎广场', blocks:[[-453,-295,-248,295],[248,-295,453,295]],
    lanes:[
      {x:-730,n:'祭坛',sub:'打断祷言',col:'#c0a2eb',packs:[
        ['acolyte','zealot','acolyte'], ['hpriest','zealot','zealot']]},
      {x:0,n:'大道',sub:'成群信徒',col:'#ffd288',packs:[
        ['zealot','zealot','shard','zealot'], ['shard','zealot','shard','zealot']]},
      {x:730,n:'甬道',sub:'精英重击',col:'#fa9d7e',packs:[
        ['hook','zealot'], ['greymane','acolyte']]}
    ],
    guards:['zealot','zealot','acolyte','zealot','zealot']
  },
  2: {
    n:'水晶矿洞', blocks:[[-455,-295,-248,295],[248,-295,1070,295]],
    wall:[-248,-295,248,-264],
    lanes:[
      {x:-730,n:'外回廊',sub:'分批清理',col:'#78ded8',packs:[
        ['shard','shard','acolyte','shard'],['zealot','shard','acolyte','zealot']]},
      {x:0,n:'断壁',sub:'引并封撞墙',col:'#ffcf84',packs:[
        ['cboar','zealot','shard','shard']]}
    ],
    guards:['zealot','shard','acolyte','shard','zealot']
  }
};
// 分区编号为主厅 01–05，前三岔 06–08，后二岔 09–10。每行怪独立仇恨。
// 首条打通的支路决定下一处岔路的驻防。只作用于本趟、该厅的小怪和守卫。
function ksBranch(n,sub,...packs){return {n,sub,packs}}
function ksForks(id,offset,first,watch,second,guard){
  const lanes=(list,xs,colors)=>list.map((a,j)=>({...a,x:xs[j],col:colors[j]}));
  return {
    0:{biome:id,blocks:[[-455,-295+offset,-248,295+offset],[248,-295-offset,455,295-offset]],
      lanes:lanes(first,[-730,0,730],['#9bdfd8','#eac882','#f6aa88']),guards:watch},
    2:{biome:id,blocks:[[-210,-295-offset,210,295-offset]],
      lanes:lanes(second,[-510,510],['#9bdfd8','#eac882']),guards:guard}
  };
}
const KS_FORKS={
  ruins:STAR_FORK,
  xiong:ksForks('xiong',30,[
    ksBranch('鸣羽林','打断怪笑',['shengyu','bibi','qitu'],['bibi','shengyu','bibi','shengyu']),
    ksBranch('焦木寨','火狐围攻',['bibi','bibi','shengyu','bibi'],['bibi','yonghe','bibi','bibi']),
    ksBranch('赤猿岩','避开惊吼',['yonghe','bibi'],['yonghe','shengyu','yonghe'])
  ],['bibi','shengyu','yonghe','bibi','shengyu'],[
    ksBranch('芦苇湾','分批断箭',['d_heluo','d_ranyi','d_shuima'],['d_heluo','d_ranyi','xuangui','d_heluo']),
    ksBranch('奔流渡','双马踏浪',['d_shuima','d_ranyi','xuangui','d_heluo','d_shuima'])
  ],['d_heluo','d_shuima','xuangui','d_ranyi','d_shuima']),
  xuangong:ksForks('xuangong',-24,[
    ksBranch('引魂渠','打断自呼',['xg_huashe','xg_she','xg_youyan'],['xg_huashe','xg_she','xg_she','xg_huashe']),
    ksBranch('玄甲门','避开扑水',['xg_tuo','xg_huashe'],['xg_she','xg_tuo','xg_she']),
    ksBranch('蛇骨道','群蛇绞身',['xg_she','xg_she','xg_huashe'],['xg_she','xg_she','xg_she','xg_youyan'])
  ],['xg_she','xg_huashe','xg_tuo','xg_huashe','xg_she'],[
    ksBranch('焚香庭','净化疫气',['xg_hu','xg_fei','xg_hu'],['xg_hu','xg_yong','xg_hu','xg_huashe']),
    ksBranch('镜池','双枭旱啼',['xg_yong','xg_hu','xg_fei','xg_hu','xg_yong'])
  ],['xg_hu','xg_yong','xg_fei','xg_hu','xg_huashe']),
  liubo:ksForks('liubo',-12,[
    ksBranch('断桅港','打断鲛歌',['lb_jiao','lb_zhu','lb_luo'],['lb_zhu','lb_jiao','lb_zhu','lb_zhu']),
    ksBranch('珠贝滩','赤珠成群',['lb_zhu','lb_zhu','lb_zhu','lb_zhu'],['lb_zhu','lb_luo','lb_luo','lb_zhu']),
    ksBranch('龟背礁','避开甩礁',['lb_gui','lb_luo'],['lb_zhu','lb_gui','lb_zhu'])
  ],['lb_zhu','lb_luo','lb_gui','lb_zhu','lb_jiao'],[
    ksBranch('海螺窟','分批断潮',['lb_chi','lb_ran','lb_chi'],['lb_luo','lb_ge','lb_chi','lb_ran']),
    ksBranch('沉船舱','双鱼撞潮',['lb_ge','lb_chi','lb_ran','lb_luo','lb_ge'])
  ],['lb_luo','lb_chi','lb_ge','lb_ran','lb_chi']),
  tiangui:ksForks('tiangui',20,[
    ksBranch('寒泉渡','打断潮音',['tg_luoyu','tg_lingyu','tg_chiru'],['tg_lingyu','tg_luoyu','tg_luoyu','tg_lingyu']),
    ksBranch('巨象径','避开撞击',['tg_lingyu','tg_gui','tg_luoyu'],['tg_lingyu','tg_gui','tg_lingyu']),
    ksBranch('伏波巢','伏听停步',['tg_lingyu','tg_changshe'],['tg_luoyu','tg_changshe','tg_lingyu'])
  ],['tg_lingyu','tg_luoyu','tg_gui','tg_lingyu','tg_chiru'],[
    ksBranch('悬链栈','绕到鳞缝',['tg_mingshe','tg_feiyi','tg_shengyu'],['tg_mingshe','tg_suanyu','tg_mingshe','tg_qitu']),
    ksBranch('风鸣台','打断惊鸣',['tg_shengyu','tg_mingshe','tg_feiyi','tg_mingshe','tg_suanyu'])
  ],['tg_mingshe','tg_suanyu','tg_feiyi','tg_qitu','tg_shengyu'])
};
const KS_RELAY={
  ruins:[
    {n:'祭火熄灭，裂片不再碎裂',mob:'shard',burst:true},
    {n:'截断补给，少一名信徒守卫',cut:true},
    {n:'击破先锋，信徒不再发狂',mob:'zealot',stop:'frenzy'}
  ],
  xiong:[
    {n:'惊散鱼群，水箭换为普通吐水',mob:'d_ranyi',swap:'d_heluo'},
    {n:'焚断浮桥，少一匹水马守卫',cut:true},
    {n:'落石拦河，水马不能踏浪',mob:'d_shuima',stop:'line'}
  ],
  xuangong:[
    {n:'引水润庭，颙不能旱啼',mob:'xg_yong',stop:'shock'},
    {n:'锁住水门，少一名化蛇守卫',cut:true},
    {n:'采蛇胆解毒，蜚不再散布疫气',mob:'xg_fei',stop:'dot'}
  ],
  liubo:[
    {n:'沉锚阻航，鮯鮯不能撞潮',mob:'lb_ge',stop:'line'},
    {n:'夺回镇珠，冉遗不能施放潮音',mob:'lb_ran',stop:'shock'},
    {n:'封住礁口，少一名赤鱬守卫',cut:true}
  ],
  tiangui:[
    {n:'寒泉封喉，酸与不能惊鸣',mob:'tg_suanyu',stop:'shock'},
    {n:'象骨压阵，肥遗退为鸣蛇',mob:'tg_feiyi',swap:'tg_mingshe'},
    {n:'巢穴被毁，少一名胜遇守卫',cut:true}
  ]
};
function ksStarDungeon(dg,id='ruins'){
  const forks=KS_FORKS[id];
  if(!forks)return dg;
  return {...dg,star:true,stages:dg.stages.map((s,i)=>forks[i]?
    {...s,n:forks[i].n||s.n,scene:"starFork",fork:forks[i],w:2140,h:1216}:s)};
}
function ksStarInit(g){
  const k=g.ks,id=k.dg;
  // 饕餮避大群，刑天避精英，九婴周优先减轻下一厅读条压力。
  const first=k.has.taotie?(id==='xuangong'?1:2):
    k.has.jiuying?(id==='liubo'?1:0):k.has.bifang||k.has.xingtian?0:1;
  k.star={plan:{0:first,2:0},open:!KS_FORKS[id][2].wall,order:null,relay:null};
  k.req={};
  for(const i of [0,2])ksStarGuardShare(k,i);
}
function ksStarRelay(k,i){
  return i===2&&k.star.relay!=null?KS_RELAY[k.dg][k.star.relay]:null;
}
function ksStarGuards(k,i){
  const guards=KS_FORKS[k.dg][i].guards;
  return ksStarRelay(k,i)?.cut?guards.slice(0,-1):guards;
}
function ksStarGuardShare(k,i){
  const guards=ksStarGuards(k,i);
  KS_FORKS[k.dg][i].guards.forEach((_,j)=>{
    const key=i+':w'+j;
    if(j<guards.length)k.req[key]=2000/guards.length;
    else delete k.req[key];
  });
}
function ksStarLink(k,i,l){
  // 在最后一只死亡时锁定，而非点选时，且不受团灭或返回前厅影响。
  if(i!==0||l==null||k.star.relay!=null||!ksStarPassed(k,0,l))return;
  k.star.relay=l;
  ksStarGuardShare(k,2);
}
function ksStarMob(g,i,mob,x,y,hpK,pack){
  const k=g.ks,s=g.stage,link=ksStarRelay(k,i);
  const rule=link?.mob===mob?link:null;
  const e=mkMob(g,rule?.swap||mob,g.dg.lv,x,y,{
    hpK:(s.hpK||1)*ksNorm(k.dg)[0]*hpK,dmgK:s.dmgK,pack
  });
  if(rule?.stop)e.abil=e.abil.filter(t=>t.a.k!==rule.stop&&t.a.eff!==rule.stop);
  if(rule?.burst)e.def={...e.def,burst:null};
  ksMark(g,e,s);
  return e;
}
const ksStarTag=(i,l,p)=>'fork:'+i+':'+l+':'+p+':';
const ksStarComplete=(k,i,l,p)=>KS_FORKS[k.dg][i].lanes[l].packs[p].every((_,j)=>k.dead[ksStarTag(i,l,p)+j]);
function ksStarPassed(k,i,l){
  const lane=KS_FORKS[k.dg][i].lanes[l];
  return (i!==2||l!==1||k.star.open)&&lane.packs.every((_,p)=>ksStarComplete(k,i,l,p));
}
function ksStarArmed(k,i){
  return KS_FORKS[k.dg][i].lanes.some((lane,l)=>ksStarPassed(k,i,l));
}
function ksStarSpawn(g,i,s){
  const k=g.ks,f=s.fork;
  f.lanes.forEach((lane,l)=>lane.packs.forEach((mobs,p)=>{
    const bp=3000/lane.packs.length;
    mobs.forEach((mob,j)=>{
      const key=ksStarTag(i,l,p)+j;
      if(k.dead[key])return;
      const boar=mob==='cboar',short=f.wall&&l===1,
        x=boar?0:lane.x+(j-(mobs.length-1)*.5)*57, y=(short?-20:lane.packs.length===1?0:p?-168:165)+(j%2?16:-16);
      const e=ksStarMob(g,i,mob,x,y,short?(boar?2.85:1.25):lane.packs.length===1?1.38:1.13,800+l*10+p);
      e.ksOpt=1;e.ksKey=key;e.starLane=l;e.starPack=p;
      e.starBp=Math.floor(bp*(j+1)/mobs.length)-Math.floor(bp*j/mobs.length);
      if(boar){
        e.starRam=true;
        const ab=e.abil.find(t=>t.a.k==='line');
        ab.a={...ab.a,first:3,cd:6,len:420,wind:1.5,n:'破壁冲撞'};
        ab.t=ab.a.first;
      }
    });
  }));
  if(ksStarArmed(k,i))ksStarWave(g,true);
}
function ksStarWave(g,quiet){
  const k=g.ks,i=g.stageI,s=g.stage;
  if(!s.fork||g.cleared)return;
  k.star.watch=g.stageT;k.star.room=i;
  if(g.units.some(e=>e.ksWave&&e.alive))return;
  let n=0;
  const guards=ksStarGuards(k,i);
  guards.forEach((mob,j)=>{
    const key=i+':w'+j;
    if(k.dead[key])return;
    const e=ksStarMob(g,i,mob,(j-(guards.length-1)/2)*67,-500+(j%2?26:-16),1,880);
    e.ksKey=key;e.ksWave=true;n++;
  });
  if(n&&!quiet){
    // 过厅或团灭重刷由 setupStage 统一初始化，新赶来的肥遗也要有翻鳞。
    if(guards.some(id=>MOB[id].m6))mech6Stage(g);
    ev(g,{k:'ksWave',n,star:true});
  }
}
function ksStarTick(g,fighting){
  const k=g.ks,s=k.star,i=g.stageI;
  if(fighting)return;
  // 每群独立脱战，沿用清场时半血起身的规则，保留死亡罚时。
  // 毒池、碎裂等收尾伤害仍会结算，脱战后才倒下的队员也能重新跟上。
  if(g.state==='play'&&g.party.some(u=>u.alive))for(const u of g.party)if(!u.alive&&(g.pull||u.deadT>=3)){
    u.alive=true;u.hp=Math.round(u.hpMax*.5);u.act='';u.stun=0;u.buffs.length=0;
    u.target=u.pick=0;u.ai.goal=u.ai.flee=null;
  }
  if(g.pull&&g.t>g.pullT){g.five.readyAt=g.t+.9; g.player.target=0}
  if(g.cleared){g.pull=false;return}
  // 没撞开仍有外廊可过，未走的支路保留在原处，绝不会因换路丢失镇压度。
  if(i===2&&!s.open&&ksStarComplete(k,i,1,0))s.plan[2]=0;
  const armed=ksStarArmed(k,i);
  if(armed&&!(s.watch===g.stageT&&s.room===i))ksStarWave(g,false);
  // 最后一只守卫倒下才让 dungeonTick 清区，不能在两拨之间误清。
  g.pull=armed&&ksStarGuards(k,i).every((_,j)=>k.dead[i+':w'+j]);
}
function ksStarCrash(g,e,c){
  if(!e.starRam||g.ks.star.open)return;
  const dy=dsin(c.ang)*c.ab.len, t=(-264-e.y)/dy;
  if(dy>=0||t<0||t>1||Math.abs(e.x+dcos(c.ang)*c.ab.len*t)>248)return;
  g.ks.star.open=true;
  ev(g,{k:'ksBreach',x:0,y:-278});
}
// 断壁挡路时，电脑坦克主动带并封朝北，红线定向后回到普通躲招与词缀逻辑。
function ksStarLure(g,u,foes){
  if(u!==g.tank||g.stageI!==2||g.ks.star.open)return false;
  const ram=foes.find(e=>e.starRam);
  if(!ram||ram.bc||ram.abil[0].t>3.1||ram.y< -211)return false;
  u.target=ram.id;
  moveTo(u,clamp(ram.x,-170,170),-230,8);
  botAct(g,u,ram,foes,false,true);
  return true;
}

/* 裂隙和残墙用同一组碰撞框画图和寻路。直线能走就不建图，拐弯时只看可见角点。 */
function ksStarBlocks(g){
  const f=g.stage.fork;
  return f.wall&&!g.ks.star.open?[...f.blocks,f.wall]:f.blocks;
}
function ksStarClamp(g,u){
  const r=u.r||0,blocks=ksStarBlocks(g);
  // 瞬步、冲锋等一次位移可能越过整道断壁。沿实际移动方向截断，禁止落到对岸。
  const dx=u.x-u.px,dy=u.y-u.py;
  if(Math.abs(dx)>30||Math.abs(dy)>30){
    const from={x:u.px,y:u.py},pad=Math.max(0,r-.01);
    if(ksStarBlocked(blocks,from,u,pad)&&!ksStarBlocked(blocks,from,from,pad)){
      let lo=0,hi=1;
      for(let j=0;j<14;j++){
        const t=(lo+hi)/2,p={x:from.x+dx*t,y:from.y+dy*t};
        if(ksStarBlocked(blocks,from,p,pad))hi=t;else lo=t;
      }
      u.x=from.x+dx*lo;u.y=from.y+dy*lo;
    }
  }
  for(const [x0,y0,x1,y1] of blocks){
    const l=x0-r,t=y0-r,b=y1+r,h=x1+r;
    if(u.x<=l||u.y<=t||u.x>=h||u.y>=b)continue;
    if(u.py<=t)u.y=t;else if(u.py>=b)u.y=b;
    else if(u.px<=l)u.x=l;else if(u.px>=h)u.x=h;
    else{
      const d=Math.min(u.x-l,h-u.x,u.y-t,b-u.y);
      if(d===u.x-l)u.x=l;else if(d===h-u.x)u.x=h;else if(d===u.y-t)u.y=t;else u.y=b;
    }
  }
}
// Liang–Barsky 线段裁切；允许贴着边缘滑行。
function ksStarBlocked(blocks,a,b,r){
  for(const q of blocks){
    const dx=b.x-a.x,dy=b.y-a.y;
    let lo=0,hi=1;
    if(!dx){if(a.x<=q[0]-r||a.x>=q[2]+r)continue}
    else{
      const l=(q[0]-r-a.x)/dx,h=(q[2]+r-a.x)/dx;
      lo=Math.max(lo,Math.min(l,h));hi=Math.min(hi,Math.max(l,h));
    }
    if(!dy){if(a.y<=q[1]-r||a.y>=q[3]+r)continue}
    else{
      const t=(q[1]-r-a.y)/dy,bottom=(q[3]+r-a.y)/dy;
      lo=Math.max(lo,Math.min(t,bottom));hi=Math.min(hi,Math.max(t,bottom));
    }
    if(hi-lo>1e-6)return true;
  }
  return false;
}
function ksStarNav(g,u,x,y,stop,margin=0){
  const blocks=ksStarBlocks(g),r=Math.max(0,u.r-.5);
  // 跟随点贴墙时留 1 码，避免斜向趋近拐角时被碰撞修正永远推回原边。角色半径不变。
  const to={x,y,r:u.r+margin};ksStarClamp(g,to);
  if(!ksStarBlocked(blocks,u,to,r))return moveTo(u,to.x,to.y,stop);
  const nodes=[u,to],b=r+11;
  for(const [l,t,h,d] of blocks)for(const X of [l-b,h+b])for(const Y of [t-b,d+b]){
    const p={x:X,y:Y};
    if(Math.abs(X)<1070-r&&!ksStarBlocked(blocks,p,p,r))nodes.push(p);
  }
  const distTo=nodes.map(()=>Infinity),prev=[],used=[];
  distTo[0]=0;
  for(let k=0;k<nodes.length;k++){
    let i=-1;
    for(let j=0;j<nodes.length;j++)if(!used[j]&&distTo[j]<(i<0?Infinity:distTo[i]))i=j;
    if(i<0||i===1)break;
    used[i]=true;
    for(let j=1;j<nodes.length;j++)if(!used[j]){
      const d=distTo[i]+dist(nodes[i],nodes[j]);
      if(d<distTo[j]&&!ksStarBlocked(blocks,nodes[i],nodes[j],r)){distTo[j]=d;prev[j]=i}
    }
  }
  let at=1;
  while(prev[at]>0)at=prev[at];
  return moveTo(u,nodes[at].x,nodes[at].y,at===1?stop:3);
}
function ksStarWaypoint(g,u){
  if(!g.pull||u===g.player&&g.manual||!u.alive||u.stun>0||u.cast||u.bc||u.team===1&&!u.combat)return;
  const tg=g.byId[u.target];
  if(!tg||!tg.alive||!u.team&&!tg.combat)return;
  if(ksStarBlocked(ksStarBlocks(g),u,tg,Math.max(0,Math.min(u.r,tg.r)-1))){
    u.dash=null;
    ksStarNav(g,u,tg.x,tg.y,6);
  }
}
function ksStarIdle(g,e){
  const s=g.ks.star;
  if(g.auto&&!g.manual||s.order){
    // 按标记由坦克先接，队友跟随过弯时不会隔着裂隙误拉另一组。
    if(e.id===s.pull&&g.tank?.alive&&dist(g.tank,e)<=127)engage(g,e,g.tank);
  }else if(g.player.alive&&dist(g.player,e)<106&&!ksStarBlocked(ksStarBlocks(g),g.player,e,0))engage(g,e,g.player);
}
function ksStarSelect(g){
  const k=g.ks,s=k.star,i=g.stageI;
  const live=g.units.filter(e=>e.team===1&&e.alive&&!e.reset);
  if(ksStarArmed(k,i))return live.find(e=>e.ksWave);
  const lane=s.plan[i];
  return live.find(e=>e.starLane===lane);
}
function ksStarOrder(g,i,l){
  if(!g.ks?.star||!KS_FORKS[g.ks.dg][i]?.lanes[l]||g.state!=='play'||g.pull||i<g.five.done)return false;
  const s=g.ks.star;
  if(i===2&&l===1&&!s.open&&ksStarComplete(g.ks,2,1,0))return false;
  s.plan[i]=l;
  if(i===g.stageI){
    s.order=true;g.five.walk=g.five.order=true;
    g.player.chase=null;g.player.pick=g.player.target=0;
  }
  return true;
}
// 行进命令只到所选的下一群，手动/基础自动推进一群后停下。
function ksStarMarch(g,u){
  const f=g.five,s=g.ks.star;
  if(g.cleared||g.pull||!g.stage.fork)return false;
  if(!s.order&&(!g.auto||g.manual))return false;
  if(!s.order&&(g.t-g.stageT<2.2||g.t<f.readyAt))return true;
  const e=ksStarSelect(g);
  if(!e)return true;
  s.pull=e.id;
  const t=g.tank?.alive?g.tank:g.player;
  // 桥上和落在上一厅的成员先各自对准桥口，进厅后再整队。隔着桥斜追坦克会撞在门边。
  if(g.stageI>0&&u.y>f.regions[g.stageI].hh-u.r){
    khFiveNav(g,u,0,500,8);
    return true;
  }
  if(u===t){
    if(g.party.some(p=>p.alive&&dist(t,p)>235))return true;
    ksStarNav(g,u,e.x,e.y,38);
  }else{
    const dx=e.x-t.x,dy=e.y-t.y,len=len2(dx,dy)||1;
    const j=g.party.indexOf(u),trailing=70+(j%2)*37;
    const p={x:t.x-dx/len*trailing+(j<2?-34:34),y:clamp(t.y-dy/len*trailing,-570,600)};
    // 跟随点落进裂隙时，最近的边可能在对岸，队员已就位却离坦克超过 235 码。
    // 站位被挡就沿可行路线向坦克集合，保留原有碰撞和整队开怪距离。
    const goal=ksStarBlocked(ksStarBlocks(g),t,p,0)?t:p;
    ksStarNav(g,u,goal.x,goal.y,14,1);
  }
  return true;
}
