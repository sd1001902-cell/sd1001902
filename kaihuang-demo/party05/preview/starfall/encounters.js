// 西崖、晶矿、兽栏连续探索。首领按实际接战绑定，区域顺序不影响战斗。
function tgCanPull(g,e){
  if(!e?.alive||e.reset||e.team!==1||g.state!=='play')return false;
  const q=g.tw,i=e.twIdx;
  if(i==null)return !!e.combat;
  if(q.beaten[i]||q.packs[i].some(m=>m.alive&&m.reset))return false;
  return e.kind!=='boss'||q.activeBoss==null||q.activeBoss===i
}

;(()=>{
  const wild=g=>g?.dgId==='ruins'&&g.ks&&g.tw;
  const spawnField=twRealmSpawn,setup=twEncounterSpawn,inside=twIn,kite=twKiteApe,breach=twBreakWall;
  const generate=twGenerate,mob=twMob,tick=twTick;
  const pull=engage,damage=dealDmg,blocked=ydPullBlocked,taunt=t2taunt;
  const zoneOf=i=>rooms[groups[i][0]].zone;
  // 覆盖正式长图的纵向墙和固定单路巡逻。保留原来的并封生命、冲撞与引导判定。
  twRealmSpawn=function(g,...args){if(!wild(g))return spawnField(g,...args)};
  twEncounterSpawn=function(g,e,zone,pack){
    if(!wild(g))return setup(g,e,zone,pack);
    if(zone!==9||e.mob!=='cboar')return;
    const line=e.abil.find(a=>a.a.k==='line');
    line.a={...line.a,n:'破壁冲撞',first:3.5,cd:6,len:495,wind:1.5};
    line.t=line.a.first;e.twRam=line;
    e.hp=e.hpMax=Math.round(e.hpMax*2.25);
    g.tw.wall.id=e.id
  };
  twBreakWall=function(g,w,by){
    if(!wild(g))return breach(g,w,by);
    if(w.open)return;
    breach(g,w,by);
    tgWallChanged(g);
    // 阻挡消失的当拍重算正在显示的路径和全自动目标，不取消玩家的点地。
    const q=g.tw,d=q.destination;
    q.interest=null;
    if(d)d.path=tgRoute(...plane(g.player),d.x,d.y)
  };
  function wallTick(g){
    const w=g.tw.wall;
    if(w.open||g.byId[w.id]?.alive)return;
    if(!w.fuse)w.fuse=g.t+6;
    if(g.t+1e-7>=w.fuse)twBreakWall(g,w,'blast')
  }
  twIn=function(room,x,y){
    if(twRealm!=='ruins')return inside(room,x,y);
    const [a,b]=tgUV(x,y);
    return !(a>=800&&a<=1248&&Math.abs(b-175)<=40)&&!tgSolid(x,y)
  };
  // 追猎绕巢内的椭圆跑，沿用原版首次选向和随后不反向的规则。
  twKiteApe=function(g,e,u){
    if(!wild(g))return kite(g,e,u);
    const [x,y]=rooms[groups[e.twIdx][0]].center,[px,py]=plane(u);
    const rx=XSCALE*110,ry=XSCALE*78,ax=(px-x)/rx,ay=(py-y)/ry;
    const theta=ax*ax+ay*ay<.01?Math.atan2((u.y-e.y)*KY/ry,(u.x-e.x)/rx):Math.atan2(ay,ax);
    const point=a=>[x+rx*Math.cos(a),y+ry*Math.sin(a)];
    if(!e.fix.orbit){
      const test=dir=>dist(unproj(...point(theta+dir*.55)),e);
      e.fix.orbit=test(1)>test(-1)?1:-1
    }
    twMove(g,u,...point(theta+e.fix.orbit*.4),4);
    return 1
  };
  function leaveBoss(g){
    if(g.intr&&g.intr.eid===g.boss?.id)g.intr=null;
    if(g.boss?.mob==='tusk')for(const pillar of g.pillars)pillar.t=0;
    g.tw.arena=null;g.tw.activeBoss=null;g.boss=null;g.stage.boss=''
  }
  function startBoss(g,e){
    const i=e.twIdx,[,x,y]=groups[i];
    g.tw.activeBoss=i;g.stage.boss=e.mob;g.boss=e;
    g.tw.arena={...unproj(x,y),w:XSCALE*268,h:XSCALE*218/KY,id:e.id}
  }
  twGenerate=function(g){
    if(!wild(g))return generate(g);
    const q=g.tw;
    // 末击和全队倒下同拍时，原引擎可直接进 wipe，不会再调用这拍的 twTick。
    // 重整前先记完旧队列中整组倒下的敌人，不能让已击败的首领重新出现。
    if(q.loaded)for(const i of q.loaded)if(!q.packs[i].some(e=>e.alive))complete(g,i);
    q.where=q.retryRoom??q.where??0;q.retryRoom=null;
    q.loaded=new Set();q.bossGroups={};q.packs=groups.map(()=>[]);
    q.reached=q.where;q.front=rooms.length-1;q.selectedRoom=null;
    twDropChain(g);twRealmClear(g);leaveBoss(g);
    q.crossing??=9;
    q.wall??={...tgWallGeometry(),open:false,fuse:0};
    q.wall.pack=groups.findIndex((s,i)=>zoneOf(i)===9&&s.pack===1);
    q.wall.id=0;
    g.stage.n=rooms[q.where].name;g.ks.wvT=g.stageT;
    twPlaceParty(g,q.where);
    for(const [i,s] of groups.entries()){
      const zone=zoneOf(i);
      if(TW_BOSS_STAGE[zone])q.bossGroups[zone]=i;
      if(q.beaten[i])continue;
      const first=g.units.length;
      twSpawn(g,i);q.loaded.add(i);
      const pack=q.packs[i]=g.units.slice(first);
      for(const e of pack){
        e.ksOpt=1;
        if(s.patrol?.length>1){
          const [x,y]=s.patrol[0],dx=e.x+SX-x,dy=e.y*KY+SY-y;
          e.xgPath=s.patrol.map(([a,b])=>unproj(a+dx,b+dy));
          e.xgNode=1;e.xgDirection=1;
        }
      }
    }
    // 柱子是兽栏本身的地标。只把原关卡的相对世界坐标平移一次。
    const [,x,y]=groups[q.bossGroups[12]],center=unproj(x,y);
    g.pillars=DUNGEON.ruins.stages[3].pillars.map(([dx,dy])=>({x:center.x+dx,y:center.y+dy,r:26,t:0}));
    wallTick(g);
    g.boss=null;g.stage.boss=''
  };

  // 群嘲、指向技能、延迟伤害和接战统一检查视线，避免隔谷开怪。
  function denied(g,e,u){
    if(!wild(g)||e?.team!==1||e.combat||e.twIdx==null)return false;
    return !tgCanPull(g,e)||!!(u&&u.team===0&&!twFree(g,...plane(u),...plane(e)))
  }
  ydPullBlocked=function(g,u,e){return denied(g,e,u)||blocked(g,u,e)};
  t2taunt=function(g,u,e,t){if(!denied(g,e,u))return taunt(g,u,e,t)};
  dealDmg=function(g,u,e,amount,opts){return denied(g,e,u)?0:damage(g,u,e,amount,opts)};
  engage=function(g,e,u,...args){
    if(!wild(g)||e.twIdx==null||e.combat)return pull(g,e,u,...args);
    if(denied(g,e,u))return;
    const q=g.tw,i=e.twIdx;
    if(e.kind==='boss')startBoss(g,e);
    q.next=i;q.interest=null;
    for(const m of q.packs[i])if(m.xgPath){m.hx=m.x;m.hy=m.y}
    return pull(g,e,u,...args)
  };
  twMob=function(g,e){
    if(!wild(g))return mob(g,e);
    if(!e.alive||e.combat||e.reset||e.twIdx==null)return;
    const p=g.player,d=dist(p,e);
    if(p.alive&&!HUD.mapBig&&d<=(e.kind==='boss'?128:106)&&twFree(g,...plane(p),...plane(e))){
      engage(g,e,p);
      if(e.combat)return;
    }
    if(e.xgPath){
      const path=e.xgPath;
      if(dist(e,path[e.xgNode])<12){
        if(e.xgNode===0||e.xgNode===path.length-1)e.xgDirection*=-1;
        e.xgNode+=e.xgDirection
      }
      twMove(g,e,...plane(path[e.xgNode]),6);
      const k=52/e.spd;e.mx*=k;e.my*=k
    }else if(d<310&&p.alive)e.face=datan2(p.y-e.y,p.x-e.x)
  };
  function disengage(g,pack){
    for(const e of pack)if(e.alive){
      mobReset(g,e);e.enr=e.fiveRage=e.stacks=0;e.dmgK=1;
      e.down=e.stun=0;e.act='';e.shield=0;
      for(const add of g.units)if(add.alive&&add.sumBy===e.id)kill(g,add,null)
    }
  }
  function complete(g,i){
    const q=g.tw,k=g.ks,slot=TW_BOSS_STAGE[zoneOf(i)];
    q.beaten[i]=true;q.skipped[i]=false;q.loaded.delete(i);
    if(slot){
      ev(g,{k:'clear',i:slot,boss:DUNGEON.ruins.stages[slot].boss,last:0});
      if(q.activeBoss===i)leaveBoss(g)
    }
    const earned=Math.min(KS_NEED-k.sup,groups[i][3]);
    if(earned>0){
      k.sup+=earned;ev(g,{k:'ksSup',v:earned});
      if(k.sup===KS_NEED)ev(g,{k:'ksFull'})
    }
  }
  function rest(g){
    if(g.pull){
      g.five.walk=g.five.order=false;
      g.proj.length=g.zones.length=g.fz.length=g.traps.length=0;
      for(const u of g.party){twResetAI(u);rmBuff(u,'dot');u.stun=0}
    }
    for(const u of g.party)if(!u.alive&&(g.pull||u.deadT>=3)){
      twResetAI(u);u.target=0;u.ai.flee=null;u.stun=0;
      u.alive=true;u.hp=Math.round(u.hpMax*.5);u.buffs.length=0;u.act='';
      twClamp(g,u);u.px=u.x;u.py=u.y
    }
    g.pull=false
  }
  twTick=function(g,dt){
    if(!wild(g))return tick(g,dt);
    const q=g.tw,k=g.ks;
    if(g.state!=='play'||k.done)return;
    const where=twRoom(g.player);
    if(where!==q.where&&rooms[where]){
      q.where=where;g.stage.n=rooms[where].name;
      ev(g,{k:'twEnter',place:g.stage.n})
    }
    wallTick(g);twGuardTick(g,dt);twHighTick(g,dt);ksTick(g,dt);
    if(g.state!=='play')return;
    for(const i of q.loaded){
      const pack=q.packs[i],lead=pack.find(m=>m.alive);
      if(!lead){complete(g,i);continue}
      if(pack.some(m=>m.alive&&m.combat)&&g.player.alive&&
         Math.hypot(g.player.x-lead.hx,g.player.y-lead.hy)>(lead.kind==='boss'?1120:800)){
        disengage(g,pack)
      }
      if(i===q.activeBoss&&!lead.combat)leaveBoss(g)
    }
    if(g.units.some(m=>m.team===1&&m.alive&&m.combat))return;
    rest(g);
    // 三片试玩只有双王，镇压与是否破墙都只记录，不阻挡结算。
    if(q.beaten[q.bossGroups[7]]&&q.beaten[q.bossGroups[12]]){
      g.result='win';g.state='ending';g.endIn=2.5;g.cleared=true;ksFinish(g)
    }
  }
})();
