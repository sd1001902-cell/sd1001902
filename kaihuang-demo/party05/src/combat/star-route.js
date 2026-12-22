/* 星陨遗迹·镇石。只有这条远征采用分路，首领仍用原场地坐标、技能与掉落。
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
function ksStarDungeon(dg){
  return {...dg,star:true,stages:dg.stages.map((s,i)=>STAR_FORK[i]?
    {...s,n:STAR_FORK[i].n,scene:"starFork",fork:STAR_FORK[i],w:2140,h:1216}:s)};
}
function ksStarInit(g){
  const k=g.ks;
  k.star={plan:{0:k.has.taotie?2:k.has.bifang?0:1,2:0},open:false,order:null};
  k.req={};
  for(const i of [0,2]) STAR_FORK[i].guards.forEach((_,j)=>{k.req[i+':w'+j]=400});
}
const ksStarTag=(i,l,p)=>'fork:'+i+':'+l+':'+p+':';
const ksStarComplete=(k,i,l,p)=>STAR_FORK[i].lanes[l].packs[p].every((_,j)=>k.dead[ksStarTag(i,l,p)+j]);
function ksStarPassed(k,i,l){
  const lane=STAR_FORK[i].lanes[l];
  return (i!==2||l!==1||k.star.open)&&lane.packs.every((_,p)=>ksStarComplete(k,i,l,p));
}
function ksStarArmed(k,i){
  return STAR_FORK[i].lanes.some((lane,l)=>ksStarPassed(k,i,l));
}
function ksStarSpawn(g,i,s){
  const k=g.ks,f=s.fork;
  f.lanes.forEach((lane,l)=>lane.packs.forEach((mobs,p)=>{
    const bp=3000/lane.packs.length;
    mobs.forEach((mob,j)=>{
      const key=ksStarTag(i,l,p)+j;
      if(k.dead[key])return;
      const boar=mob==='cboar',short=i===2&&l===1,
        x=boar?0:lane.x+(j-(mobs.length-1)*.5)*57, y=(short?-20:p?-168:165)+(j%2?16:-16);
      const e=mkMob(g,mob,g.dg.lv,x,y,{hpK:s.hpK*ksNorm('ruins')[0]*(short?(boar?2.85:1.25):1.13),dmgK:s.dmgK,pack:800+l*10+p});
      e.ksOpt=1;e.ksKey=key;e.starLane=l;e.starPack=p;
      e.starBp=Math.floor(bp*(j+1)/mobs.length)-Math.floor(bp*j/mobs.length);
      ksMark(g,e,s);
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
  s.fork.guards.forEach((mob,j)=>{
    const key=i+':w'+j;
    if(k.dead[key])return;
    const e=mkMob(g,mob,g.dg.lv,(j-2)*67,-500+(j%2?26:-16),{hpK:s.hpK*ksNorm('ruins')[0],dmgK:s.dmgK,pack:880});
    e.ksKey=key;e.ksWave=true;ksMark(g,e,s);n++;
  });
  if(n&&!quiet)ev(g,{k:'ksWave',n,star:true});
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
  g.pull=armed&&g.stage.fork.guards.every((_,j)=>k.dead[i+':w'+j]);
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
function ksStarNav(g,u,x,y,stop){
  const blocks=ksStarBlocks(g),r=Math.max(0,u.r-.5);
  const to={x,y,r:u.r};ksStarClamp(g,to);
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
  if(!g.ks?.star||!STAR_FORK[i]?.lanes[l]||g.state!=='play'||g.pull||i<g.five.done)return false;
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
  const dx=e.x-t.x, dy=e.y-t.y, len=len2(dx,dy)||1;
  if(u===t){
    if(g.party.some(p=>p.alive&&dist(t,p)>235))return true;
    ksStarNav(g,u,e.x,e.y,38);
  }else{
    const j=g.party.indexOf(u),trailing=70+(j%2)*37;
    ksStarNav(g,u,t.x-dx/len*trailing+(j<2?-34:34),Math.max(-570,Math.min(600,t.y-dy/len*trailing)),14);
  }
  return true;
}
