// 指挥只向队友提交意图。移动、打断、治疗、技能消耗和冷却仍由战斗内核处理。
// 目标、队形、输出和团队防御四路并行。集合/分散、开/留爆发各自互斥。
function khOrderReady(g){
  return g?.kind==='dungeon'&&g.raid&&['youdu','tianqing','night'].includes(g.dgId)&&
    g.state==='play'&&g.player.alive;
}
function khOrderBot(g,u){
  return u!==g.player&&u.kind==='bot'&&u.alive&&!(u.swal>0)&&!!u.belly===!!g.player.belly&&ntSameBank(g,u,g.player);
}
function khOrderFoe(g,e){
  // 穷奇的空中免疫由波次计时器决定，首领本身没有 fly 标志。
  const s=g.bp;
  if(s?.id==='t_qiongqi'&&s.boss===e&&s.wave?.fly&&g.t<s.wave.share)return false;
  return e?.alive&&e.team===1&&e.combat&&!e.reset&&!e.fly&&!(e.down>0)&&!e.m7down&&!e.def?.sunk&&
    !!e.belly===!!g.player.belly&&ntSameBank(g,e,g.player);
}
function khOrderNote(g,msg){
  (g.khOrder||={}).note={msg,end:g.t+2.4};
}
// 秘境里谁当坦克都能指挥，玩家自己当坦克也一样。和团本共用一个盘、一份记录，只是命令不同。
function khKsOrders(g){
  return !!g?.ks&&!g.ks.done&&g.kind==='dungeon'&&!g.raid&&g.state==='play'&&g.player.alive&&typeof khAtlas==='function'&&!!khAtlas(g)&&!!g.tank
}
const khOrderOn=g=>khOrderReady(g)||khKsOrders(g);
function khOrderTick(g){
  const a=g.khOrder;
  if(!khOrderOn(g)){g.khOrder=g.khWheel=null;return}
  if(!a)return;
  if(g.ks?g.pull:raidFighting(g))a.combat=true;
  else if(a.combat){g.khOrder=g.khWheel=null;return}
  if(a.focus&&!khOrderFoe(g,g.byId[a.focus.id]))delete a.focus;
  if(a.move&&a.move.inside!==g.player.belly?.mob?.id)delete a.move;
  if(a.guard&&(!g.byId[a.guard.id]?.alive||g.t+1e-7>=a.guard.end)){
    if(!a.guard.cast)khOrderNote(g,'团队减伤未能施放');
    delete a.guard;
  }
  if(a.rescue?.id&&!g.byId[a.rescue.id]?.alive)delete a.rescue;
  for(const k of ['focus','move','offense','note','rescue'])if(a[k]&&g.t+1e-7>=a[k].end)delete a[k];
  if(!a.focus&&!a.move&&!a.offense&&!a.guard&&!a.note&&!a.rescue)g.khOrder=null;
}
function khOrderUnsafe(g,u,x,y){
  const s=g.bp,q=s?.landPlan?.event;
  if(s?.id==='t_fei'&&ydFeiCover(s,{x,y},u.r,true))return true;
  if(q?.avoid&&q.points.some(p=>dist(p,{x,y})<q.r+u.r))return true;
  return khRollHot(g,u,x,y);
}
// 只在下令时分配落点。以角色脚下为基准检查地形，不向墙外、断桥对岸或红圈内导航。
function khOrderSpot(g,u,x,y){
  if(!Number.isFinite(x)||!Number.isFinite(y)||khOrderUnsafe(g,u,x,y))return false;
  const p={x,y,r:u.r,belly:u.belly};
  clampB(g,p);
  return dist(p,{x,y})<1&&ntSameBank(g,u,p)&&
    !g.units.some(e=>e.team===1&&e.alive&&!e.combat&&!e.reset&&e.aggro&&dist(e,p)<e.aggro+u.r);
}
function khOrderFormation(g,key,point){
  const spread=key==='spread',p=g.player,origin=spread?(p.belly||p):point;
  if(!spread&&(!origin||!khOrderSpot(g,p,origin.x,origin.y)||dist(origin,p)>500))return;
  const slots={},taken=g.party.filter(u=>u.alive&&(!khOrderBot(g,u)||isTank(g,u)));
  for(const u of g.party){
    if(!khOrderBot(g,u)||isTank(g,u)||!ntSameBank(g,u,origin))continue;
    const a=datan2(u.y-origin.y,u.x-origin.x);
    let best=null,score=-Infinity;
    for(let i=0;i<32;i++){
      const b=a+i*PI/8,r=spread?(p.belly?117:i<16?170:245):(i<16?18:36);
      const q={x:origin.x+r*dcos(b),y:origin.y+r*dsin(b)};
      if(!khOrderSpot(g,u,q.x,q.y))continue;
      const gap=Math.min(...taken.map(f=>dist(f,q)));
      if(spread&&gap<100)continue;
      const v=Math.min(gap,spread?145:22)-.08*dist(u,q);
      if(v>score){score=v;best=q}
    }
    if(best){slots[u.id]=best;taken.push(best)}
  }
  if(!Object.keys(slots).length)return;
  return {key,slots,x:origin.x,y:origin.y,inside:p.belly?.mob?.id,end:g.t+7};
}
function khOrderMove(g,u){
  const q=g.khOrder.move.slots[u.id];
  if(!q||!khOrderBot(g,u)||isTank(g,u)||!ntSameBank(g,u,q)||khOrderUnsafe(g,u,q.x,q.y))return false;
  u.ai.goal=null;
  if(u.belly)moveTo(u,q.x,q.y,8);else navTo(g,u,q.x,q.y,8);
  if(khOrderUnsafe(g,u,u.x+u.mx*30,u.y+u.my*30)){
    u.mx=u.my=u.togo=0;
    return false;
  }
  return true;
}
function khOrderTarget(g,u,t,foes){
  if(!khOrderBot(g,u)||roleOf(u)!=='dps'||g.m7?.duel)return t;
  const e=g.byId[g.khOrder.focus.id];
  return khOrderFoe(g,e)&&foes.includes(e)&&ntSameBank(g,u,e)?e:t;
}
function khOrderWard(id){
  return id==='pl_keep'||id==='p_sanctuary';
}
function khOrderProtected(g){
  return g.party.some(u=>khOrderWard(khBurstKey(g,u)))||
    g.party.filter(u=>u.alive&&hasBuff(u,'bell')).length>1;
}
function khOrderGuard(g){
  // 覆盖人数优先。圣域只按带盾者计数，万钟只在习得对应天赋且金钟就绪时参与。
  let best=null,score=1;
  const team=g.party.filter(v=>v.alive&&!!v.belly===!!g.player.belly&&ntSameBank(g,g.player,v));
  function check(u,id,t=u){
    const n=team.filter(v=>dist(v,t)<=(id==='p_bell'?200:300)&&(id!=='p_sanctuary'||v.shield>0)).length;
    if(n>score){score=n;best={id:u.id,skill:id,target:t.id,end:g.t+4}}
  }
  for(const u of team){
    if(!khOrderBot(g,u)||u.stun>0||u.dash||u.kb)continue;
    const id=u.sk?.[SK_SLOTS];
    if(khOrderWard(id)&&!(u.cds[id]>0)&&!khBurstLeft(g,u))check(u,id);
    if(u.flags.t_massbell&&u.sk.includes('p_bell')&&!(u.cds.p_bell>0)&&u.res>=khSkillCost(g,u,'p_bell'))
      for(const t of team)if(dist(u,t)<=HEAL_RANGE)check(u,'p_bell',t);
  }
  return best;
}
function khOrderDefend(g,u){
  const q=g.khOrder.guard;
  if(q.cast||!khOrderBot(g,u)||u.stun>0||u.dash||u.kb)return;
  if(khOrderProtected(g)){
    delete g.khOrder.guard;khOrderNote(g,'团队减伤已开启');return;
  }
  const id=q.skill,t=g.byId[q.target],old=u.ftarget;
  if(id==='p_bell'){
    if(!t?.alive||dist(t,u)>HEAL_RANGE||!ntSameBank(g,u,t)||!!u.belly!==!!t.belly)return;
    u.ftarget=t.id;
  }
  const result=castSk(g,u,id);
  u.ftarget=old;
  if(result==='ok'){
    q.cast=id;q.end=g.t+(id==='p_bell'?3:khBurstLeft(g,u));
    khOrderNote(g,SK[id].n+' · 已开启');
  }
}
/* 秘境的命令。拉几组写进长期设置，全自动时每波都照这个数。 */
function khKsOrder(g,key,arg){
  if(!khKsOrders(g))return false;
  khOrderTick(g);
  const q=g.tw,c=q.chain,mine=khLeadMine(g),say=m=>{khOrderNote(g,m);return true},fail=m=>{khOrderNote(g,m);return false};
  const pick=g.byId[arg??(g.input.target||q.aim||g.player.target)];
  if(key==='cancel'){
    q.skip?.clear();q.pullNext=0;delete g.khOrder?.focus;
    if(c?.wild){if(c.phase==='gather')twPullStop(g,c);else if(c.phase==='plan')khLeadEnd(g)}
    return say(mine?'已撤令':'已撤令，坦克照常')
  }
  const n=+/^pull(\d)/.exec(key)?.[1];
  if(n){
    khLeadSet(n);q.haulCap=0;
    if(!g.tank.alive)return fail('坦克倒了，先等他起来');
    if(g.pull||g.units.some(e=>e.team===1&&e.alive&&e.combat)){
      // 全自动每波都照这个数拉。基础自动和手动记住这一下，打完自己去。
      q.pullNext=g.auto&&!g.manual?0:n;
      return say(q.pullNext?'打完就拉 '+n+' 组':'下波拉 '+n+' 组')
    }
    if(c?.wild)khLeadEnd(g);
    const own=pick?.twIdx!=null&&!pick.combat&&khAtlas(g).canPull(g,pick)?pick:null;
    if(own)q.skip?.delete(own.twIdx);
    const e=own||khLeadPick(g);
    if(!e||!khLeadStart(g,e,n,true))return fail('附近没有能拉的');
    khLeadSay(g,n);return true
  }
  if(key==='boss'){
    // 玩家当坦克时的第六格：绕开小怪去最近的首领。
    if(g.pull)return fail('先打完眼前的');
    if(c?.wild)khLeadEnd(g);
    const e=khLeadNext(g,true);
    if(!e||!khLeadStart(g,e,1,true))return fail('首领还开不了');
    khLeadSay(g,1);return true
  }
  if(key==='skip'){
    // 选中了哪组就绕哪组，没选就绕离你最近的那组。再点一次取消。
    let e=pick?.twIdx!=null&&!pick.combat?pick:null;
    if(!e){let best=900;for(const i of q.loaded)if(!khSkipped(g,i)&&!khLeadBoss(q.packs[i]))for(const m of khLeadPack(g,i)){const d=dist(m,g.player);if(!m.combat&&d<best){best=d;e=m}}}
    if(!e)return fail('附近没有能绕的');
    const i=e.twIdx;q.skip??=new Set();
    if(q.skip.delete(i)){q.shun=null;return say('不绕了，这组照打')}
    if(khLeadBoss(q.packs[i]))return fail('首领绕不开');
    let left=g.ks.sup;for(const j of q.loaded)if(j!==i&&!q.beaten[j]&&!khSkipped(g,j))left+=groups[j][3]||0;
    if(left<KS_NEED)return fail('绕掉它，镇压就不够了');
    q.skip.add(i);q.shun=null;
    if(c?.wild&&c.ids.includes(i)&&!khLeadPack(g,i).some(m=>m.combat)){if(c.phase==='plan')khLeadEnd(g);else if(c.phase==='gather'&&c.ids.indexOf(i)>=c.count)c.ids.length=Math.max(c.count,c.ids.indexOf(i))}
    if(q.aim&&g.byId[q.aim]?.twIdx===i)q.aim=q.autoAim=null;
    return say('绕开 '+e.name+' 那组')
  }
  if(key==='focus'){
    if(!khOrderFoe(g,pick))return fail('先选中一只正在打的怪');
    (g.khOrder||={}).focus={id:pick.id,end:g.t+20};g.khOrder.combat=!!g.pull;
    return say('集火 · '+pick.name)
  }
  if(key==='follow'){
    q.pullNext=0;
    if(c?.wild){if(c.phase==='plan')khLeadEnd(g);else if(c.phase==='gather')twPullStop(g,c)}
    if(g.auto&&!g.manual){setAuto(false);g.khBasic=true;return say('坦克跟着你 · 已转基础自动')}
    return say('坦克跟着你，你说拉才拉')
  }
  return false
}
function khRaidOrder(g,key,arg){
  if(g?.ks)return khKsOrder(g,key,arg);
  if(!khOrderReady(g))return false;
  khOrderTick(g);
  const fail=msg=>{khOrderNote(g,msg);return false};
  if(key==='cancel'){g.khOrder=g.khWheel=null;khOrderNote(g,'已恢复自主行动');return true}
  if(key!=='hold'&&!raidFighting(g))return fail('开战后可下令');
  const a=g.khOrder||={};
  if(key==='focus'){
    const e=g.byId[arg??(g.input.target||g.player.target)];
    if(!khOrderFoe(g,e))return fail('请先选中已交战的敌人');
    a.focus={id:e.id,end:g.t+10};
    khOrderNote(g,'集火 · '+e.name);
  }else if(key==='gather'||key==='spread'){
    if(g.khTips?.split)return fail('按机制分组 · 暂不改队形');
    const move=khOrderFormation(g,key,arg);
    if(!move)return fail('没有可用的安全落点');
    a.move=move;
    khOrderNote(g,key==='gather'?'向标点集合':'分散站位');
  }else if(key==='burst'||key==='hold'){
    a.offense={key,end:g.t+(key==='burst'?6:30),used:0};
    khOrderNote(g,key==='burst'?'输出开爆发 · 就绪后施放':'输出保留爆发');
  }else if(key==='guard'){
    if(khOrderProtected(g))return fail('团队减伤已开启');
    const guard=khOrderGuard(g);
    if(!guard)return fail('暂无可用团队减伤');
    a.guard=guard;
    khOrderNote(g,'准备 · '+SK[guard.skill].n);
  }else return false;
  a.combat=raidFighting(g);
  if(g.khDuty)khRaidActive(g);
  return true;
}
// 返回 true 表示已接管本次爆发决定。坦克和治疗的自主救急不受“留爆发”限制。
function khOrderBurst(g,u,t,id,still){
  if(!khOrderBot(g,u))return false;
  const a=g.khOrder;
  if(!a.offense||roleOf(u)!=='dps')return false;
  if(a.offense.key==='hold'||!khOrderFoe(g,t)||t.id!==u.target||g.r3?.inhale||g.r3?.dance||
    (t.guardK>0&&t.guardK<1)||(!still&&(u.cls==='mage'||id==='h_focus'))||
    dist(u,t)-t.r-u.r>(CLS[u.cls].auto?.melee?70:460))return true;
  if(castSk(g,u,id)==='ok')a.offense.used++;
  return true;
}
