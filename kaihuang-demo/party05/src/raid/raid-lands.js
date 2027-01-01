/* 幽都狱与天倾墟。四个进度门沿用原编号，每门内按道路次序排四个分区。
   呼援、撤兵、地标与捷径读取同一组地图坐标。状态属于本次副本，没有全局战斗变量。 */
function khLandSet(m){
  m.entry=m.regions[0].cp;
  m.zones=[];m.islands=[];m.roads=[];
  for(const w of m.walls)if(w.gate)w.gate.link=[w.gate.r,w.gate.r+1];
  for(const r of m.regions){
    const w=(r.x1-r.x0)/r.cols,h=(r.y1-r.y0)*r.cols/4;
    for(const cell of r.order){
      const i=m.zones.length,id=i+1,x0=r.x0+(cell%r.cols)*w,y0=r.y0+Math.floor(cell/r.cols)*h;
      const x=x0+w/2,y=y0+h/2,[n,tip]=m.wards[i],z={id,n,tip,reg:r.id,x,y,w,h,x0,y0,x1:x0+w,y1:y0+h,nav:[x,y]};
      if(!(id%2)){
        const a=m.arenas[id/2-1],prev=m.zones[i-1];
        a.zone=id;a.n=n;a.x=x;a.y=y;z.boss=a.boss;
        z.nav=[x+Math.sign(prev.x-x)*120,y+Math.sign(prev.y-y)*120];
      }
      m.zones.push(z);
    }
    const [a,b,c,d]=m.zones.slice(-4);
    const pass=m.walls.find(w=>w.gate?.r===r.id);
    const end=pass?(pass.a==='h'?[pass.gate.c,pass.at]:[pass.at,pass.gate.c]):null;
    const path=[r.cp,[a.x,a.y],[b.x,b.y],[c.x,c.y],[d.x,d.y]];
    if(end)path.push(end,m.regions[r.id].cp);
    m.roads.push(path);
    if(r.cols===2)m.roads.push([[b.x,b.y],[d.x,d.y]],[[a.x,a.y],[c.x,c.y]]);
  }
  for(const s of m.spots){
    const z=m.zones[s.id-1];
    s.x=z.x+s.dx;s.y=z.y+s.dy;s.reg=z.reg;s.r=42;
    z.spot=s;m.islands.push(s);
  }
  for(const pk of m.packs){
    const z=m.zones[pk.land-1];
    const locate=p=>[p[0]+z.x,p[1]+z.y];
    if(pk.pat)pk.pat=pk.pat.map(locate);else pk.at=locate(pk.at);
    pk.end=m.zones[pk.land].boss;
  }
  m.route=m.roads.filter(a=>a.length>2).flat();
  delete m.wards;
  return m;
}
function khLandAt(m,x,y){
  const r=regionAt(m,x,y);
  if(!r)return null;
  for(let k=(r.id-1)*4;k<r.id*4;k++){
    const z=m.zones[k];
    if(z.x0<=x&&z.x1>=x&&z.y0<=y&&z.y1>=y)return z;
  }
  return null;
}
function khLandLock(g,z){
  for(const r of g.map.regions){
    if(r.id>=z.reg)break;
    if(!g.gates[r.id])return '先击败'+r.n+'的两位首领';
  }
  return '';
}
function khLandFlags(g){return g.khLand.flags}
function khLandCheckPoint(g,r){
  // 允许同一区内两王交换击杀顺序。首杀后的复活点在清空的首领场地。
  const down=g.map.arenas.find(a=>a.reg===r.id&&khLandFlags(g)[a.boss]);
  return down&&!g.gates[r.id]?[down.x,down.y]:r.cp;
}
function khLandInit(g,done,visit){
  const flags={},groups={};
  for(const a of g.map.arenas)flags[a.boss]=done.includes(a.boss);
  for(const s of g.map.spots)flags[s.key]=visit?.[s.key]===true;
  for(const e of g.units)if(e.pk?.land){
    const k=e.pk.o;
    (groups[k]||(groups[k]=[])).push(e);
  }
  g.khLand={flags,groups,calls:[],dirty:false};
  for(const p of g.map.packs)if(p.call&&groups[p.o]){
    const [index,order]=p.call,leader=groups[p.o][index];
    leader.name='哨兵·'+leader.name;
    g.khLand.calls.push({leader,order,time:0});
  }
  khLandWithdraw(g);
  const first=g.map.regions.find(r=>!g.gates[r.id])||g.map.regions[3];
  khLandMove(g,first,true);
}
function khLandRecord(g,ch){
  if(!ch||!g.khLand?.dirty)return false;
  const week=raidWeek(ch,g.heroic),v={};
  for(const s of g.map.spots)if(khLandFlags(g)[s.key])v[s.key]=true;
  week.khLandVisit={...week.khLandVisit,[g.dgId]:v};
  g.khLand.dirty=false;
  return true;
}
// 续打或重整时面向剩余首领的前哨，免得从已清的场地转身走回入口。
function khLandFace(g,r,x,y){
  const next=g.map.arenas.find(a=>a.reg===r.id&&!khLandFlags(g)[a.boss]);
  const z=g.map.zones[next?next.zone-2:(r.id-1)*4];
  g.r3.head=datan2(z.y-y,z.x-x);
  for(const u of g.party)u.face=g.r3.head;
}
function khLandMove(g,r,quiet){
  // 只在进本及清空当前大区、全员脱战后的捷径调用。换人与复活复用同一检查点。
  const [x,y]=khLandCheckPoint(g,r);
  g.region=r;g.door={x,y};g.ntRoute=null;
  const input=g.input;
  input.pull=input.ntPullId=input.target=input.cycle=input.mx=input.my=0;
  input.ftarget=-1;input.press.length=0;input.hold.fill(0);
  khLandFace(g,r,x,y);
  g.party.forEach((u,i)=>{
    u.x=u.px=x+(i%5-2)*48;u.y=u.py=y+(Math.floor(i/5)-.5)*56;
    u.target=u.ftarget=u.mx=u.my=0;
    u.chase=u.dash=u.kb=u.queue=null;
    if(u.ai){u.ai.walkIn=u.ai.goal=null;u.ai.dz=0}
    if(u.pet){u.pet.x=u.pet.px=u.x;u.pet.y=u.pet.py=u.y}
  });
  khLandDistrict(g,quiet);
}
function khLandDistrict(g,quiet=false){
  const z=khLandAt(g.map,g.player.x,g.player.y);
  if(!z)return;
  g.stage.n=z.n;
  if(z.id!==g.district){
    g.district=z.id;
    if(!quiet)ev(g,{k:'region',id:z.reg,n:z.n});
  }
}
function khLandWithdraw(g){
  const {flags,groups}=g.khLand;
  for(const key in groups){
    const group=groups[key],pk=group[0].pk;
    if(!flags[pk.end]&&!g.map.spots.some(s=>flags[s.key]&&s.withdraw===pk.o))continue;
    // 只撤未接战的守军，不能靠首领倒下清掉已经拉进来的怪。
    if(group.some(e=>e.alive&&e.combat&&!e.reset))continue;
    for(const e of group)if(e.alive)m7Gone(e);
    delete groups[key];
  }
}
function khLandCanEngage(g,e,call){
  if(!e.alive||e.reset||g.state!=='play')return false;
  if(e.combat)return true;
  const watch=g.seal&&g.raidPatrol?.seal===g.seal&&g.raidPatrol.joined===e.pk;
  if(!g.player.alive||!watch&&raidBossBusy(g))return false;
  if(regionAt(g.map,g.player.x,g.player.y)?.id!==e.pk.reg||khLandLock(g,g.map.zones[e.pk.land-1]))return false;
  // 不能隔着断崖开怪。已被哨兵叫来的巡逻队独立响应，沿桥追击。
  return !g.map.cragWays||call?.order===e.pk.o||cragFree(g.map,g.player.x,g.player.y,e.x,e.y);
}
function khLandTell(g,text,ok){
  ev(g,{k:'khDuty',task:'land',text,u:g.player.id,ok:!!ok,bad:!ok});
}
// 上层只读取提示。按下时核实原地标、主角位置、巡逻状态与周进度，防止走开后误触。
function khLandArrive(g,s){
  khLandMove(g,s,false);
  // 第三程云渡初抵战壕时，复活点仍在窄桥。趁云幕未散，沿北岸石阶向南展开。
  // 保留原门点和分区事件。已清一王时仍落在首领场地，重整与续打不走这里。
  if(g.dgId==='tianqing'&&s.id===4&&g.district===13&&!g.gates[4]){
    const z=g.map.zones[12],x=z.x+140,y=z.y+z.box[1]+327;
    const h=datan2(1,0),ch=dcos(h),sh=dsin(h);
    let i=0;
    const seats=g.party.map(u=>{
      const [back,side]=u===g.player?[0,0]:RAID_FORM[i++];
      return {u,x:x+ch*back-sh*side,y:y+sh*back+ch*side}
    });
    // 沿用行军队形，避免收镜后同伴交叉换位。岸上有追兵或脚下不够宽时保留原落点。
    if(seats.every(p=>ntRoomHas(z,p.x,p.y,p.u.r+12))&&
       !g.units.some(e=>e.team===1&&e.alive&&e.aggro&&seats.some(p=>dist(p,e)<e.aggro+24))){
      g.r3.head=h;
      for(const {u,x,y} of seats){
        u.x=u.px=x;u.y=u.py=y;u.face=h;u.moving=0;
        if(u.pet)Object.assign(u.pet,{x,y,px:x,py:y,face:h,mv:0,tid:0});
      }
    }
  }
  g.proj.length=g.zones.length=g.fz.length=g.traps.length=0;
}
function khLandOffer(g){
  if(g?.crownTransfer)return null;
  if(!g?.khLand||g.state!=='play'||g.seal||g.player.swal>0||!g.player.alive||raidFighting(g))return null;
  if(g.player.cast||g.player.dash||g.player.kb||g.player.stun>0||g.input.pull)return null;
  const z=khLandAt(g.map,g.player.x,g.player.y);
  if(!z||khLandLock(g,z))return null;
  const s=z.spot;
  if(s&&!khLandFlags(g)[s.key]&&dist(g.player,s)<=180&&!s.guards.some(id=>g.khLand.groups[id]?.some(u=>u.alive)))return s;
  // 先行打通的大区才提供东侧吊笼或云渡。不允许借路越过另一个仍锁住的进度门。
  if(z.boss&&z.reg<4&&g.gates[z.reg]&&g.party.every(u=>u.alive)&&dist(g.player,z)<=450)
    return g.map.regions[z.reg];
  return null;
}
function khLandAction(g){
  const s=khLandOffer(g);
  if(!s)return null;
  const label=s.key?s.label:(g.dgId==='youdu'?'乘吊笼':'乘云渡')+' · '+s.n;
  return {label,run(){
    if(khLandOffer(g)!==s)return false;
    if(s.key){
      const already=!g.khLand.groups[s.withdraw]?.some(e=>e.alive);
      khLandFlags(g)[s.key]=true;g.khLand.dirty=true;
      khLandWithdraw(g);
      khLandTell(g,already?s.label+' · 沿途守军已清':s.done,true);
    }else{
      if(g.dgId==='tianqing')return raidTripStart(g,'cloud',s);
      khLandArrive(g,s);
    }
    return true;
  }};
}
// 猎宠走完当前步再收回桥内。只校正天倾墟的契兽，不移动主人，不改碰撞、索敌和技能。
function khCragPetFoot(m,u){
  const p=u.pet,r=12;
  if(!cragCell(m,p.x,p.y,r)){
    cragProject(m,p,r);
    if(!cragCell(m,p.x,p.y,r)){p.x=u.x;p.y=u.y}
  }
  // 沿栏杆的小步继续插值。召回、旧点在崖外或转角连线穿空时，不从虚空滑回。
  if((p.x-p.px)**2+(p.y-p.py)**2>400||!cragCell(m,p.px,p.py,r)||
      !cragCell(m,(p.px+p.x)/2,(p.py+p.y)/2,r)){
    p.px=p.x;p.py=p.y
  }
}
function khLandTick(g){
  if(g.dgId==='tianqing'&&g.map.cragWays){
    for(const u of g.party)if(u.alive&&u.pet)khCragPetFoot(g.map,u)
  }
  khLandDistrict(g);
  const {flags,groups,calls}=g.khLand;
  let cleared=false;
  for(const b of g.bossU)if(!b.alive&&!flags[b.mob]){flags[b.mob]=true;cleared=true}
  if(cleared){
    khLandWithdraw(g);
    const [x,y]=khLandCheckPoint(g,g.region);g.door={x,y};
  }
  if(!g.seal&&!raidFighting(g))for(const p of g.party)if(p.ai){p.ai.goal=null;p.ai.dz=0}
  if(g.seal||g.state!=='play')return;
  // 压住发令者能分开两组怪。援军使用正在巡逻的活体，不反复召唤，不复活之前打掉的成员。
  for(const c of calls){
    const e=c.leader;
    if(!e.combat||e.reset){c.time=0;continue}
    if(!e.alive||c.time<0)continue;
    const aid=groups[c.order]?.find(u=>u.alive&&!u.combat&&!u.reset);
    if(!aid||g.landForces&&!khForceCanPull(g,aid)){c.time=-1;continue}
    if(!c.time){
      c.time=g.t+11;
      khLandTell(g,'先杀'+e.name+'，11秒后它会叫来巡逻队',false);
    }else if(g.t>=c.time){
      c.time=-1;
      if(e.stun>0){khLandTell(g,'发令者受控，巡逻队没有听见信号',true);continue}
      if(khLandCanEngage(g,aid,c)){
        engage(g,aid,g.tank?.alive?g.tank:g.player,c);
        if(aid.combat)khLandTell(g,'巡逻队已从侧翼赶来',false);
      }
    }
  }
}
