// 凶水泽试玩。沿用五人秘境的实战、逐怪死亡表、整组镇压和结算。
// 组号只用作本局身份，任意两组之间都没有前后通行关系。
function xiongCanPull(g,e){
  if(!e?.alive||e.reset||e.team!==1||g.state!=='play')return false;
  const q=g.tw,i=e.twIdx;
  if(i==null)return !!e.combat;
  if(q.beaten[i]||q.packs[i].some(m=>m.alive&&m.reset))return false;
  if(e.kind!=='boss')return true;
  if(q.activeBoss!=null&&q.activeBoss!==i)return false;
  const b=q.bossGroups;
  return i!==b[15]||(q.beaten[b[7]]&&q.beaten[b[12]]);
}

let xiongPlan;
;(()=>{
  const wild=g=>g?.dgId==='xiong'&&g.tk&&g.tw;
  const spawnField=twRealmSpawn,relay=twRealmMob,initTwins=mech2Stage;
  const originalGenerate=twGenerate,originalMob=twMob,originalTick=twTick;
  const pull=engage,damage=dealDmg,blocked=ydPullBlocked,taunt=t2taunt;
  const zoneOf=i=>rooms[groups[i][0]].zone;

  // 浅滩驻军聚集后容易被范围技一轮清掉。仅本图 6–20 层的小怪逐层补足生命，
  // 在头领加成前计算。不同装备、队伍及操作方式共用，首领与召唤物不变。
  const baseMob=twTuneMob;
  twTuneMob=function(g,e){
    baseMob(g,e);
    if(!wild(g)||!e.ksKey||e.kind!=='mob'||e.sumBy)return;
    const extra=.155*clamp((g.tk.lv-5)/15,0,1);
    e.hp=e.hpMax=Math.round(e.hpMax*(1+extra));
  };

  // 原版在预载时就接管全局首领、同命、石柱。这里只在该场真正开战时绑定。
  twRealmSpawn=function(g,...args){if(!wild(g))return spawnField(g,...args)};
  twRealmMob=function(g,...args){if(!wild(g))return relay(g,...args)};
  mech2Stage=function(g){
    if(!wild(g))return initTwins(g);
    const q=g.tw,stage={units:q.packs[q.activeBoss]||[]};
    initTwins(stage);
    g.marks=stage.marks;g.half=null;g.twins=stage.twins;g.twinT=0;g.twinG=stage.twinG;
    if(stage.twins)g.boss=stage.boss;
  };

  function leaveBoss(g){
    twRealmClear(g);
    g.tw.activeBoss=null;g.boss=null;g.stage.boss='';
  }
  function startBoss(g,i){
    const q=g.tw,zone=zoneOf(i),stage=DUNGEON.xiong.stages[TW_BOSS_STAGE[zone]];
    q.activeBoss=i;
    g.stage.boss=stage.boss;
    g.boss=q.packs[i].find(u=>u.mob===stage.boss);
    if(zone===12){
      // 双禽崖沿用两只鸟的相对出生点，不依赖旧房间的多边形编号。
      const [,x,y]=groups[i];
      q.arena={...unproj(x,y),w:stage.w||1160,h:stage.h||800,id:g.boss.id};
      g.stage.bn=stage.bn;
    }else spawnField(g,g.boss,zone);
    mech2Stage(g);
  }

  twGenerate=function(g){
    if(!wild(g))return originalGenerate(g);
    const q=g.tw;
    // 正式入口在团灭弹窗出现前补记同拍全灭的怪组，沿用正常清组逻辑。
    q.onWipePack=completePack;
    q.where=q.retryRoom??q.where??0;q.retryRoom=null;
    q.autoAim=q.autoBoss=null;q.checkAt=q.autoPause=0;q.avoid=new Map();
    q.skipped??=groups.map(()=>false);
    q.loaded=new Set();q.bossGroups={};q.packs=groups.map(()=>[]);
    q.lockHintUntil=0;q.reached=q.where;q.front=rooms.length-1;
    q.selectedRoom=null;twDropChain(g);leaveBoss(g);
    g.stage.n=rooms[q.where].name;g.tk.wvT=g.stageT;
    twPlaceParty(g,q.where);
    for(const [i,s] of groups.entries()){
      const zone=zoneOf(i);
      if(TW_BOSS_STAGE[zone])q.bossGroups[zone]=i;
      if(q.beaten[i])continue;
      const first=g.units.length;
      twSpawn(g,i);
      q.loaded.add(i);
      const pack=q.packs[i]=g.units.slice(first);
      for(const e of pack){
        xiongFormation(g,s,e);
        // 引擎只在至少一侧为独立怪群时按 pack 联动，避免一开王全图首领一起进战。
        e.ksOpt=1;
        if(s.patrol?.length>1){
          const [x,y]=s.patrol[0],dx=e.x-(x-SX),dy=e.y-(y-SY)/KY;
          e.xgPath=s.patrol.map(([a,b])=>unproj(a+dx,b+dy*KY));
          e.xgNode=1;e.xgDirection=1;
        }
      }
    }
    g.boss=null;g.stage.boss='';
  };

  // 起手、读条结束、主动拉怪和最终伤害均要过门槛，不能用指向技能提前打掉九婴。
  function denied(g,e,u){
    if(!wild(g)||e?.team!==1||e.combat||e.twIdx==null)return false;
    if(!xiongCanPull(g,e)){
      if(e.alive&&e.mob==='jiuying'&&u===g.player)g.tw.lockHintUntil=g.t+2;
      return true;
    }
    return !!(u&&u.team===0&&!twFree(g,...plane(u),...plane(e)));
  }
  ydPullBlocked=function(g,u,e){return denied(g,e,u)||blocked(g,u,e)};
  t2taunt=function(g,u,e,t){if(!denied(g,e,u))return taunt(g,u,e,t)};
  dealDmg=function(g,u,e,amount,opts){
    if(denied(g,e,u))return 0;
    return damage(g,u,e,amount,opts);
  };
  engage=function(g,e,u,...args){
    if(!wild(g)||e.twIdx==null||e.combat)return pull(g,e,u,...args);
    if(denied(g,e,u))return;
    const q=g.tw,i=e.twIdx;
    if(e.kind==='boss')startBoss(g,i);
    q.next=i;
    for(const m of q.packs[i])if(m.xgPath){m.hx=m.x;m.hy=m.y}
    return pull(g,e,u,...args);
  };

  // 巡逻队成员以同一速度沿折返线分列行进。接战时留下锚点，脱战后回到这段巡逻线。
  twMob=function(g,e){
    if(!wild(g))return originalMob(g,e);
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
        e.xgNode+=e.xgDirection;
      }
      twMove(g,e,...plane(path[e.xgNode]),6);
      const k=52/e.spd;
      e.mx*=k;e.my*=k;
    }else if(d<310&&p.alive)e.face=datan2(p.y-e.y,p.x-e.x);
  };
  function disengage(g,pack){
    for(const e of pack)if(e.alive){
      mobReset(g,e);e.enr=e.fiveRage=e.stacks=0;e.dmgK=1;
      e.down=e.stun=0;e.act='';e.shield=0;
      for(const add of g.units)if(add.alive&&add.sumBy===e.id)kill(g,add,null);
    }
  }
  function completePack(g,i){
    const q=g.tw,k=g.tk,zone=zoneOf(i),slot=TW_BOSS_STAGE[zone];
    q.beaten[i]=true;q.skipped[i]=false;q.loaded.delete(i);
    if(slot){
      ev(g,{k:'clear',i:slot,boss:DUNGEON.xiong.stages[slot].boss,last:zone===15?1:0});
      if(q.activeBoss===i)leaveBoss(g);
    }
    const earned=Math.min(KS_NEED-k.sup,groups[i][3]);
    if(earned>0){
      k.sup+=earned;ev(g,{k:'ksSup',v:earned});
      if(k.sup===KS_NEED)ev(g,{k:'ksFull'});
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
      twClamp(g,u);u.px=u.x;u.py=u.y;
    }
    g.pull=false;
  }
  // 在可走路径上比较绕行成本。只生成普通追击意图，穿障、施法、接战和结算仍走原流程。
  function distanceAlong(a,b){
    const path=xiongRoute(...plane(a),...plane(b));
    if(path.length<2)return Infinity;
    let d=0;
    for(let j=1;j<path.length;j++){
      const [x,y]=path[j-1],[X,Y]=path[j];
      d+=Math.hypot(X-x,(Y-y)/KY);
    }
    return d;
  }
  function seek(g){
    const q=g.tw,p=g.player;
    // 查阅大地图时会停下行进，暂停期间不计入追丢目标的判定。
    if(HUD.mapBig&&q.autoAim&&q.watch)q.watch.at=g.t;
    if(!g.auto||g.manual||!p.alive||HUD.mapBig||q.destination||g.t<q.autoPause){
      q.autoBoss=null;
      return;
    }
    if(p.stun>0||p.cast||p.dash||p.kb||q.aim&&!q.autoAim)return;
    if(q.autoAim){
      const e=g.byId[q.autoAim],watch=q.watch;
      if(xiongCanPull(g,e)&&!e.combat){
        const d=dist(p,e);
        if(d<watch.best-16){watch.best=d;watch.at=g.t}
        if(g.t-watch.at<5)return;
        // 追丢巡逻或在转角反复折返。短时让出该组，若它是最后一组则稍后再试。
        q.avoid.set(e.twIdx,g.t+4);
      }
      q.aim=q.autoAim=null;
    }
    if(g.t<q.checkAt)return;
    q.checkAt=g.t+.35;
    const pick=plan(g);
    if(!pick)return;
    q.watch={at:g.t,best:dist(p,pick)};
    q.aim=q.autoAim=pick.id;
  }
  // 全自动和场上的「自动寻路」按钮共用：顺路的小怪、再到最近的首领。
  function plan(g){
    const q=g.tw,p=g.player,mobs=[],bosses=[];
    for(const i of q.loaded){
      if(q.avoid.get(i)>g.t||groups[i][3]&&g.tk.sup>=KS_NEED)continue;
      let near,distTo=Infinity;
      for(const e of q.packs[i])if(xiongCanPull(g,e)&&dist(p,e)<distTo){
        near=e;distTo=dist(p,e);
      }
      if(!near)continue;
      if(near.kind==='boss'){
        const d=distanceAlong(p,near);
        if(Number.isFinite(d))bosses.push({e:near,d});
      }else mobs.push(near);
    }
    const boss=bosses.find(s=>s.e.twIdx===q.autoBoss)||bosses.sort((a,b)=>a.d-b.d)[0];
    q.autoBoss=boss?.e.twIdx;
    let pick=boss?.e,best=Infinity;
    // 看已击败的首领数决定顺路清怪的优先度，离首领很近或没有顺路怪时直接接战。
    const count=Object.values(q.bossGroups).filter(i=>q.beaten[i]).length;
    if(!boss||g.tk.sup<[3200,6700,KS_NEED][count]){
      for(const e of mobs){
        if(boss&&(boss.d<340||dist(p,e)>Math.min(1500,boss.d+120)))continue;
        const d=distanceAlong(p,e);
        if(d>=best)continue;
        const detour=boss?Math.max(0,d+distanceAlong(e,boss.e)-boss.d):0;
        if(detour>570)continue;
        const cost=d+detour*1.5;
        if(cost<best){pick=e;best=cost}
      }
    }
    return pick
  }
  xiongPlan=plan;
  twTick=function(g,dt){
    if(!wild(g))return originalTick(g,dt);
    const q=g.tw,k=g.tk;
    if(g.state!=='play'||k.done)return;
    const where=twRoom(g.player);
    if(where!==q.where&&rooms[where]){
      q.where=where;g.stage.n=rooms[where].name;
      ev(g,{k:'twEnter',place:g.stage.n});
      if(where>0&&!k.go){
        k.orKey=g.player.flags?.khOrange;k.orCom=g.player.flags?.khOrCom;k.go=true;k.t0=g.t;
      }
    }
    twGuardTick(g,dt);twHighTick(g,dt);ksTick(g,dt);
    if(g.state!=='play')return;
    const b=q.bossGroups;
    let nearest=-1,best=Infinity;
    for(const i of q.loaded){
      const pack=q.packs[i],lead=pack.find(m=>m.alive);
      if(!lead){completePack(g,i);continue}
      const active=pack.some(m=>m.alive&&m.combat);
      if(active&&g.player.alive&&Math.hypot(g.player.x-lead.hx,g.player.y-lead.hy)>(lead.kind==='boss'?1120:800)){
        disengage(g,pack);
      }
      if(i===q.activeBoss&&!pack.some(m=>m.alive&&m.combat))leaveBoss(g);
      if(!xiongCanPull(g,lead)||(k.sup>=KS_NEED&&lead.kind!=='boss'))continue;
      const d=dist(g.player,lead);
      if(d<best){nearest=i;best=d}
    }
    if(g.units.some(m=>m.team===1&&m.alive&&m.combat)){
      if(q.autoAim)q.aim=q.autoAim=null;
      return;
    }
    rest(g);
    if(nearest>=0)q.next=nearest;
    // 首领击杀只发本场事件。补满镇压并脱战时才停表、计罚时、结算整趟奖励。
    if(twCleared(g)&&q.beaten[b[7]]&&q.beaten[b[12]]&&q.beaten[b[15]]){
      g.result='win';g.state='ending';g.endIn=2.5;g.cleared=true;ksFinish(g);
    }else seek(g);
  };
})();
