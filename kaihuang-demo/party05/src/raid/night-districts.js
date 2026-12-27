/* 17 个街区共享原四个周进度区。存档只记已发生的选择，不保存临时单位、坐标和导航目标。 */
function ntZoneAt(map,x,y){
  const r=regionAt(map,x,y);
  if(!r)return null;
  for(const z of map.zones)if(z.reg===r.id&&Math.abs(x-z.x)<=z.w/2)return z;
  return r.id===4?map.zones[x<4100?15:16]:null;
}
function ntBorderBound(g,u){
  if(u.team!==0)return;
  const r=regionAt(g.map,u.x,u.y);
  for(const w of g.map.barriers){
    if(w.boss==='nt_rider'&&g.rideQuest?.gateAt)continue;
    if(r?.id!==w.reg||!g.bossU.some(e=>e.alive&&e.mob===w.boss))continue;
    if(((u.px??u.x)-w.x)*w.dir<=0&&(u.x-w.x)*w.dir>-u.r-10)u.x=w.x-(u.r+10)*w.dir;
  }
}
const NT_CHOICES=['rescued','alarm','tax','vault','stele'];
function ntDistrictInit(g,visit){
  const f=ntLifeFlags(g);
  for(const key of NT_CHOICES)f[key]=visit?.[key]===true;
  g.ntMemo=ntVisitCode(f);
  ntDistrictTick(g,0,true);
}
function ntVisitCode(f){
  return +f.rescued|f.alarm<<1|f.tax<<2|f.vault<<3|f.stele<<4;
}
function ntDistrictRecord(g,ch){
  if(!g.ntLife||!ch)return false;
  const f=ntLifeFlags(g),code=ntVisitCode(f);
  if(code===g.ntMemo)return false;
  g.ntMemo=code;
  const w=raidWeek(ch,g.heroic),data=w.ntVisit={};
  for(const key of NT_CHOICES)if(f[key])data[key]=true;
  ch.khCourtRelics=((ch.khCourtRelics|0)|(code>>2))&7;
  return true;
}
function ntRelicList(ch){
  const bits=ch.khCourtRelics|0;
  return '<div class="jNote">王庭旧藏　'+['当铺 · 银质商印','宝库 · 锡兵','花园 · 旧王拓片'].map((n,i)=>
    (bits&(1<<i)?'<span class="gold">✓ '+n+'</span>':'◇ '+n)).join('　')+'</div>';
}
function ntDistrictTick(g,dt,quiet=false){
  const p=g.player;
  let z=ntZoneAt(g.map,p.x,p.y);
  if(g.rideQuest&&p.x>=2800&&g.rideQuest.phase!=='crypt'){
    const n=p.x>=4200?'王室墓园':p.x>=3750?'渡魂石桥':'王庭长街';
    z={n,id:12,reg:3};
  }
  if(!z)return;
  // botPos 的远程站位是上一次战斗的世界坐标。跨区之后不能拿旧站位追赶。
  if(!g.seal&&!raidFighting(g))for(const u of g.party)if(u.ai){u.ai.goal=null;u.ai.dz=0}
  g.stage.n=z.n;
  if(g.district!==z.id){
    g.district=z.id;
    if(!quiet)ev(g,{k:'region',id:z.reg,n:z.n});
    if(z.id===12)g.ntCartAt=g.t;
  }
  const f=ntLifeFlags(g);
  if(f.gargoyle&&g.ntCross==null)g.ntCross=quiet?-100:g.t;
  if(f.dragon&&g.ntMorning==null)g.ntMorning=g.t;
  if(f.king&&g.ntLower==null)g.ntLower=quiet?g.t-2:g.t;
}
function ntCoffin(g){
  const a=((g.t-(g.ntCartAt??0))%22)/22;
  const k=Math.min(1,1.3*a);
  return {x:2960+1120*k,y:1100+Math.sin(PI*k)*115-250*k,moving:k<1};
}
function ntPassage(g,dest,text){
  if(g.party.some(u=>!u.alive)||raidFighting(g)||g.seal||g.state!=='play')return false;
  const r=regionAt(g.map,...dest);
  if(!r||r!==g.region)return false;
  const prev=g.door;
  ntMoveParty(g,r,dest);g.door=prev;g.input.target=g.input.pull=0;g.ntRoute=null;
  ntDistrictTick(g,0);
  ntLifeNotice(g,text,1);
  return true;
}
function ntWardAction(g){
  if(g?.rideQuest||!g?.ntLife||g.state!=='play'||g.seal||!g.player.alive||g.player.swal>0||raidFighting(g))return null;
  const offer=ntLifeAction(g);
  if(offer)return offer;
  const near=(x,y,r=235)=>len2(g.player.x-x,g.player.y-y)<=r;
  const f=ntLifeFlags(g);
  if(g.district===7&&!f.stele&&near(-3950,-1650)){
    return {label:'拓印旧王碑',run(){
      if(f.stele||!near(-3950,-1650))return false;
      f.stele=true;ntLifeNotice(g,'旧王拓片收入山海志 · 碑上刻着被磨去的侧脸',1);return true;
    }};
  }
  if(g.party.some(u=>!u.alive))return null;
  if(g.district===5&&!f.count&&near(-1230,-1450)&&!g.ntLife.groups.cellar?.some(e=>e.alive))
    return {label:'穿过后厨',run:()=>ntPassage(g,[-1705,-1420],'从酒窖绕过正门，抵达宴会厅后厨')};
  if(g.district===12&&f.rider){
    const cart=ntCoffin(g);
    if(near(cart.x,cart.y,250))return {label:'随车走墓道',run:()=>ntPassage(g,[5240,460],'沿旧墓道进入安息堂侧门，绕开正厅守卫')};
  }
  return null;
}
