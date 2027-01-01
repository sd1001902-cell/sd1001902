/* 术士的自动打法。玩家全自动、电脑队友、对战里的电脑共用。
   走位、转火、打断和爆发时机由调用方决定，这里只挑下一招。返回 true 表示这一拍已经处理完。 */
function khWlAI(g,u,tg,foes,still){
  if(u.queue||!u.alive||u.stun>0||u.dash||u.swal>0||u.kb&&g.kind!=='bg')return true;      // 战场里 kb 记的是击杀数，不是被击退
  // 野外一有怪贴身就套盾，省得打几只就要歇。组队时留着救急
  if(u.shield<=0&&(tg?.combat||khPvpG(g))&&(u.hp<u.hpMax*.45||g.kind==='field'&&tg.target===u.id&&dist(u,tg)-tg.r<70))castSk(g,u,'wl_shell');
  const t=g.byId[u.target];
  if(!khWlFoe(g,u,t))return true;
  if(u.cast&&!u.cast.chan||u.gcd>0)return true;
  const go=id=>u.sk.includes(id)&&!(u.cds[id]>0)&&castSk(g,u,id)==='ok';
  const free=still&&!u.mx&&!u.my||khOrSkate(g,u,u.wl.ti===1?'wl_bolt':'wl_drain');
  // 还能打多久：短命的小怪不铺满三咒，也不为它单独召兽
  const tough=t.kind==='boss'||t.cls!=='mob'||t.elite, life=t.hp/Math.max(1,u.pow*260);
  if(u.wl.ti===1){
    // 亮键能越过召唤冷却。只数目标身边已交战的敌人，单只选狰，聚在一起选毕方。
    const rush=khReady(g,'wl_pounce',u);
    if(rush?.data.wlRush){
      // 强化突袭回两魄。仅满魄且窗口充足时先用号令，临期立即追击。
      // 若等一轮公共冷却会让当前目标的凶威断档，先用突袭续上增伤。
      const mark=u.wl.prey===t.id?u.wl.preyT-g.t:0;
      const renew=mark>0&&mark<=GCD*(u.sec?.speed||1)*(g.ks?ksSwift(g):1);
      if(!renew&&u.res>=u.resMax&&u.res>=khSkillCost(g,u,'wl_order')&&rush.until-g.t>2&&go('wl_order'))return true;
      if(go('wl_pounce'))return true;
    }
    const z=khReady(g,'wl_zheng',u),b=khReady(g,'wl_bifang',u);
    if(z||b){
      const area=b&&(!z||foes.some(e=>e!==t&&e.combat&&khWlFoe(g,u,e)&&dist(e,t)-e.r<=KH_WL.echo.r));
      if(castSk(g,u,area?'wl_bifang':'wl_zheng')==='ok')return true;
    }
    const long=tough||life>7||foes.length>2;
    // 还在场就先不补，长契会一直续着它们
    const gone=k=>!((khWlHas(u,k)?.left||0)>4);
    if(long&&gone('zheng')&&go('wl_zheng'))return true;
    if((long||foes.length>1)&&gone('bi')&&go('wl_bifang'))return true;
    if(u.res>=khSkillCost(g,u,'wl_order')&&go('wl_order'))return true;
    if(go('wl_pounce'))return true;
    if(free)go('wl_bolt');
    return true;
  }
  const left=id=>hasBuff(t,id,u.id)?.t||0;
  // 转火：新目标身上还缺两道以上，把上一个目标的咒搬过来。快倒的小怪不值得
  if((tough||life>4)&&(khWlCarry(g,u,t)?.length||0)>1&&go('wl_plague'))return true;
  const near=foes.filter(e=>e!==t&&khWlFoe(g,u,e)&&e.combat&&dist(e,t)-e.r<=KH_WL.spread.r);
  const pain=e=>hasBuff(e,'wl_pain',u.id)?.t||0,bare=near.filter(e=>!(pain(e)>4)).length,off=near.filter(e=>!(pain(e)>1)).length;
  // 快要传染时先把三咒续满，传出去的时间才长。旁边的咒还在就等苦痛涨几层再传，已经断了就马上传
  const ripe=near.length&&u.sk.includes('wl_plague')&&!(u.cds.wl_plague>2)&&(off*2>=near.length||(hasBuff(t,'wl_pain',u.id)?.g||0)>=(near.length>2?2:4));
  // 三咒都还长就先传，再按亮键：痛极一按层数归零，先传能把涨好的层数带过去
  if(ripe&&bare&&WL_IDS.every(id=>left(id)>=7)&&go('wl_plague'))return true;
  // 三咒成环：两个一起亮先痛极后吞魂，吞魂涨上去的层数才不浪费。夜哭留一次走路时打，满两次、快过期、目标快倒就用掉
  if(khWlLoop(g,u)){
    if(khReady(g,'wl_pain',u)&&go('wl_pain'))return true;
    if(khReady(g,'wl_soul',u)&&go('wl_soul'))return true;
    const cry=khReady(g,'wl_rot',u);
    if(cry&&(!free||!tough||cry.stacks>1||cry.until-g.t<3||left('wl_rot')<3)&&go('wl_rot'))return true;
  }
  const low=k=>ripe?k:1.2;
  if(left('wl_rot')<low(9)&&go('wl_rot'))return true;
  // 首领和怪群按 1、2、3 挂。单只小怪活不久，先挂不用养的噬魂
  const full=tough||near.length>1;
  if(full&&left('wl_pain')<low(9)&&go('wl_pain'))return true;
  if((full||life>2.5)&&left('wl_soul')<low(8)&&go('wl_soul'))return true;
  if(!full&&life>3&&left('wl_pain')<1.2&&go('wl_pain'))return true;
  if(ripe&&bare&&go('wl_plague'))return true;
  if(free){if(!u.cast?.chan||u.cast.tid!==t.id)go('wl_drain')}
  else if(!u.cast)go('wl_rot');      // 走着没法引导，补一下首跳
  return true;
}
