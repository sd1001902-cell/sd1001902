// 北极天柜山腰试玩。首领的通行与镇压分开，组序仅承担复活和去重。
function tgCanPull(g,e){
  if(!e?.alive||e.reset||e.team!==1||g.state!=='play')return false;
  const q=g.tw,i=e.twIdx;
  if(i==null)return !!e.combat;
  if(q.beaten[i]||q.packs[i].some(m=>m.alive&&m.reset))return false;
  return e.kind!=='boss'||q.activeBoss==null||q.activeBoss===i
}

;(()=>{
  const wild=g=>g?.dgId==='tiangui'&&g.ks&&g.tw;
  const spawnField=twRealmSpawn,relay=twRealmMob,inside=twIn,reset=mech6Reset;
  const generate=twGenerate,mob=twMob,tick=twTick;
  const pull=engage,damage=dealDmg,blocked=ydPullBlocked,taunt=t2taunt;
  const zoneOf=i=>rooms[groups[i][0]].zone;

  // 预载不绑定上一版的线性房间。循迹选点与毒池缩放沿用引擎的区域判定入口。
  twRealmSpawn=function(g,...args){if(!wild(g))return spawnField(g,...args)};
  twRealmMob=function(g,...args){if(!wild(g))return relay(g,...args)};
  twIn=function(room,x,y){
    if(twRealm!=='tiangui')return inside(room,x,y);
    const r=rooms[room];
    if(!r||tgSolid(x,y))return false;
    if(r.zone===7||r.zone===12){
      const dx=(x-r.center[0])/XSCALE,dy=(y-r.center[1])/XSCALE;
      return (dx/182)**2+(dy/137)**2<1
    }
    const [a,b]=tgUV(x,y);
    return !(a>=585&&a<=951&&Math.abs(b-700)<=33)
  };
  // 多组同时接战时，退回原地的长蛇或肥遗只能重置自己的机制。
  mech6Reset=function(g,e){
    if(!wild(g)||!g.m6)return reset(g,e);
    const m=g.m6,{still,trail,seal}=m;
    reset(g,e);
    if(still&&still.s!==e.id)m.still=still;
    if(trail&&trail.s!==e.id)m.trail=trail;
    if(seal&&seal.s!==e.id)m.seal=seal
  };
  function leaveBoss(g){
    // 同图小怪也使用 G.m6。只清本次首领绑定，不清除整图机制表。
    if(g.intr&&g.intr.eid===g.boss?.id)g.intr=null;
    g.tw.arena=null;g.tw.activeBoss=null;g.boss=null;g.stage.boss='';
    for(const p of g.party)p.ai.m6flee=null
  }
  function startBoss(g,e){
    const i=e.twIdx,[,x,y]=groups[i];
    g.tw.activeBoss=i;
    g.stage.boss=e.mob;g.boss=e;
    // 螭蟠台原始出生点偏北 140 码。镇龙符以平台中心为准，并给坦克留出符后站位。
    g.tw.arena={...unproj(x,y),w:XSCALE*284,h:XSCALE*208/KY,id:e.id}
  }
  twGenerate=function(g){
    if(!wild(g))return generate(g);
    const q=g.tw;
    q.where=q.retryRoom??q.where??0;q.retryRoom=null;
    q.loaded=new Set();q.bossGroups={};q.packs=groups.map(()=>[]);
    q.reached=q.where;q.front=rooms.length-1;q.selectedRoom=null;
    twDropChain(g);twRealmClear(g);leaveBoss(g);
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
    // setupStage 随后调用 mech6Stage，给每只存活单位建立独立计时器。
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
      ev(g,{k:'clear',i:slot,boss:DUNGEON.tiangui.stages[slot].boss,last:0});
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
    twGuardTick(g,dt);twHighTick(g,dt);ksTick(g,dt);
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
    // 只有山腰两场。沿途镇压照常记录，未开放的峰顶、第三场和全图镇压不阻塞试玩结算。
    const b=q.bossGroups;
    if(q.beaten[b[7]]&&q.beaten[b[12]]){
      g.result='win';g.state='ending';g.endIn=2.5;g.cleared=true;ksFinish(g)
    }
  }
})();
