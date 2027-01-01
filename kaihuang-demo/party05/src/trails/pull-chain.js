// 连拉沿原路线逐组接敌。q.next 始终由通行系统维护，提前看见、拉进战斗都不等于打完。
function ksPullGathering(g){return g.tw?.chain?.phase==='gather'}
function ksPullPacked(g){return g.tw?.chain?.phase==='packed'}
function twDropChain(g){
  g.tw.chain=null;g.tw.pullCue=null
}
function twPullPack(g,i){
  if(g.tw.loaded.has(i))return g.units.filter(e=>e.twIdx===i&&e.alive&&e.team===1);
  // 未进入的区域只读取模板，避免选路前刷怪、改变随机序列或提前初始化首领。
  const s=groups[i],zone=rooms[s[0]].zone,stage=DUNGEON[g.dgId].stages[s[0]>=4?2:0],pack=[];
  for(const [slot,mob] of s[4].split(' ').entries()){
    if(g.ks.dead['trail:'+zone+':'+s.pack+':'+slot])continue;
    const def=MOB[mob],e={mob,def,kind:'mob',elite:def.elite,abil:(def.abil||[]).map(a=>({a}))};
    if(slot===twGuardIndex(g,i))e.elite=1;
    ksMark(g,e,stage);if(g.dgId!=='ruins')twRealmMob(g,e,zone,s.pack);
    pack.push(e)
  }
  return pack
}
// 用实际寻路的拐点估时。死角、过长的桥、跨首领、已绕行的怪和补镇压侧翼都不是合拉目标。
function twPullDistance(g,from,to){
  let [x,y]=from,total=0;
  for(let n=0;n<=way.length;n++){
    const {tx,ty}=twStep(g,x,y,...to,6),d=Math.hypot(tx-x,(ty-y)/KY);
    total+=d;
    if(Math.hypot(tx-to[0],ty-to[1])<8)return total;
    if(d<1)break;
    x=tx;y=ty
  }
  return Infinity
}
function twPlanPull(g){
  if(!g.ks)return;
  const q=g.tw,t=g.tank,i=q.next;
  if(q.chain||g.pull||t?.kind!=='bot'||!t.alive||t===g.player||twRequired(i)||
     groups[i].extra||q.skipped[i]||q.beaten[i]||g.ks.sup>=KS_NEED)return;
  const packs=[],eta=[],ids=[];
  // 部分线路首两组相邻，走完第三组正好需要 15–16.5 秒。激进型可多看这一小段。
  const aggressive=ksTankStyle(t)==='激进',limit=aggressive?16.5:15;
  let amount=g.ks.sup,travel=0;
  for(let j=i;j<Math.min(groups.length,i+3);j++){
    const s=groups[j];
    if(amount>=KS_NEED||s.extra||s[0]>q.front||twRequired(j)||q.beaten[j]||q.skipped[j])break;
    if(j>i){
      travel+=twPullDistance(g,twPackPoint(g,j-1),twPackPoint(g,j))/t.spd;
      if(travel>limit)break
    }
    const pack=twPullPack(g,j);
    if(!pack.length)break;
    packs.push(pack);ids.push(j);eta.push(travel);amount+=s[3]
  }
  if(!ids.length)return;
  const plan=ksPullPlan(g,t,packs,eta);
  q.chain={phase:'plan',tank:t.id,aggressive,ids:ids.slice(0,plan.count),count:0,eta:eta[plan.count-1],at:g.t,
    durations:eta,minTank:1,minParty:1,follow:!g.auto&&!!g.five.order};
  if(plan.count>1)ksPullCue(g,t,'plan',plan.count)
}
function twPullFinish(g,wipe=false){
  const c=g.tw.chain;
  if(c?.count)ksPullFeedback(g,{count:c.count,seconds:g.t-c.at,minTank:c.minTank,
    minParty:c.minParty,deaths:g.ks.deaths-c.deaths,wipe});
  twDropChain(g)
}
function twPullStop(g,c){
  c.phase='hold';ksPullCue(g,g.tank,'stop',c.count)
}
function twPullRisk(g,c){
  if(c.wild)return khLeadRisk(g,c);
  const t=g.tank;
  return t.id!==c.tank||!t.alive||t.hp<t.hpMax*.53||g.t-c.at>c.eta+5||
    g.party.some(u=>!u.alive||u.hp<u.hpMax*.38||dist(t,u)>HEAL_RANGE+20||
      roleOf(u)==='heal'&&u.res<u.resMax*.25)
}
// 仍由 twMob 按碰敌距离和视线开怪，不能隔墙或远程唤醒整组。
function twPullJoin(g,i){
  const q=g.tw,c=q.chain;
  if(!c||c.ids[c.count]!==i)return;
  if(!c.count){
    c.at=g.t;c.deaths=g.ks.deaths;
    // 预告后的手动施法、掉血或换人可能让原计划失效。只可缩减，绝不临时多拉。
    if(c.ids.length>1){
      const n=ksPullPlan(g,g.tank,c.ids.map(j=>twPullPack(g,j)),c.durations).count;
      if(n<c.ids.length){
        c.ids.length=n;c.eta=c.durations[n-1];
        ksPullCue(g,g.tank,n===1?'stop':'plan',n)
      }
    }
    c.phase=c.ids.length>1?'gather':'hold';
    if(c.phase==='gather')ksPullCue(g,g.tank,'gather',c.ids.length)
  }
  c.count++;
  const where=groups[i][0];
  // 接敌才算到达。保留仍在追击的前区怪物，不走脱战换区时的卸载逻辑。
  if(where!==q.where){
    q.where=where;q.reached=Math.max(q.reached,where);g.stage.n=rooms[where].name;
  }
  if(c.count===c.ids.length){c.joinedAt=g.t;return}
  const next=c.ids[c.count];
  if(!q.loaded.has(next)){
    const start=g.units.length;
    twSpawn(g,next);q.loaded.add(next);
    // 战斗中不会再走 twRealmLoaded。只给新到的长蛇、肥遗安装机制，保留前一组的计时。
    if(g.dgId==='tiangui'){
      const fresh={units:g.units.slice(start),party:[]};
      mech6Stage(fresh);
      if(fresh.m6){
        if(g.m6)g.m6.us.push(...fresh.m6.us);
        else g.m6=fresh.m6
      }
    }
  }
}
function twPullTick(g,fighting){
  const q=g.tw,c=q.chain;
  if(!c)return;
  if(c.phase==='plan'){
    if(g.pull||c.ids[0]!==q.next||g.tank.id!==c.tank||!g.tank.alive||
      !(g.five.walk||g.five.order||g.auto&&!g.manual))twDropChain(g);
    return
  }
  c.minTank=Math.min(c.minTank,g.tank.hp/g.tank.hpMax);
  for(const u of g.party)c.minParty=Math.min(c.minParty,u.hp/u.hpMax);
  if(!fighting){twPullFinish(g);return}
  if(!ksPullGathering(g))return;
  if(twPullRisk(g,c))return twPullStop(g,c);
  let nearby=0,alive=0;
  for(const e of g.units)if(e.team===1&&e.alive&&e.combat&&!e.sumBy){
    const pos=c.ids.indexOf(e.twIdx);
    if(pos<0||pos>=c.count)return twPullStop(g,c);
    alive++;
    // 远程怪一进射程就会站定开火，和实战一样从坦克碰撞圈边缘起算。
    const d=dist(e,g.tank),inRange=e.def.ranged?d-g.tank.r<=e.def.ranged:d<180;
    if(inRange&&twFree(g,...plane(e),...plane(g.tank)))nearby++
  }
  if(!c.joinedAt)return;
  // 最后一组接敌后稍等追过来的近战。散得太开则只宣布停拉，不谎报「聚好了」。
  const wait=c.aggressive&&c.eta>5.5?4:2.6;
  if(alive&&nearby>=alive*.7&&g.t-c.joinedAt>=.35){
    c.phase='packed';ksPullCue(g,g.tank,'ready',c.count)
  }else if(g.t-c.joinedAt>wait)twPullStop(g,c)
}
function ksPullMove(g,u){
  if(!ksPullGathering(g))return false;
  const c=g.tw.chain,t=g.tank;
  u.ai.goal=null;
  // 自由大图上怪从四面来，队友离坦克远一点，别站在怪堆里等。
  if(u!==t)twMove(g,u,...plane(t),c.wild?(CLS[u.cls].auto?.melee?110:roleOf(u)==='heal'?150:175):roleOf(u)==='heal'?120:(CLS[u.cls].auto?.melee?62:95));
  else if(!c.joinedAt){
    const idx=c.ids[c.count],e=c.wild?khLeadAim(g,c):g.units.find(m=>m.twIdx===idx&&m.alive&&!m.reset);
    if(!e||twPullRisk(g,c)){twPullStop(g,c);return false}
    twMove(g,u,...plane(e),12)
  }
  return true
}
