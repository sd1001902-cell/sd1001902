// 退射：跑动时翻滚一下，接一发不用读条的瞄射。翻滚 150 码，和 skills.js 里的一致。
const KH_ROLL=150;
// 这个点现在踩不踩得：红圈、王庭预警、毒池、火、塌进海里的那块
function khRollHot(g,u,x,y) {
  const m=u.r+6, k=g.m7;
  return g.zones.some(z=>z.team===0 && z.kind!=='soak' && inZone(z,x,y,16)) || NT_TERROR.danger(g.night,x,y,u.id,m) ||
    !!g.ks?.pools.some(p=>len2(x-p.x,y-p.y)<=p.r+m) || !!(g.m6 && m6InFire(g.m6,x,y,m)) ||
    !!k && (m7InSea(k,x,y,m) || !!k.sink && m7InSec(k.sink,x,y,u.r+24));
}
// 顺着正在走的方向翻过去稳不稳妥。hold 是在做机制或躲圈，u.togo 是离要去的点还有多远（躲圈没有这个点）
function khRollSafe(g,u,tg,hold) {
  const x0=u.x, y0=u.y, x=x0+u.mx*KH_ROLL, y=y0+u.my*KH_ROLL, left=u.togo;
  if (hold && (left ? !g.night || left<KH_ROLL : !(u.ai.dz || g.kind==='field'))) return false;
  // 光柱、火海半场、旋风、乱舞没有画成圈，这时候老实走
  if (g.beam || g.half || g.r3 && (g.r3.gales.length || g.r3.dance || g.r3.inhale)) return false;
  if (khRollHot(g,u,x,y)) return false;
  if (!khRollHot(g,u,x0,y0) && [50,100].some(d=>khRollHot(g,u,x0+u.mx*d,y0+u.my*d))) return false;
  // 场地外、墙、没开的门。撞上会被挤回来的都不翻
  if (!inBox(fightBox(g),x,y,u.r+2) || g.big && regionAt(g.map,x,y)!==regionAt(g.map,x0,y0)) return false;
  // 黑龙战中，真身的位移会分帧执行。试探只用副本，不能排进实际移动队列。
  if(g.crown&&g.night?.type==='nt_dragon')u={...u,px:x0,py:y0};
  u.x=x; u.y=y; clampB(g,u);
  const hit=len2(u.x-x,u.y-y)>1; u.x=x0; u.y=y0;
  const to={x,y};
  if (hit || g.stage?.fork && ksStarBlocked(ksStarBlocks(g),to,tg,Math.max(0,Math.min(u.r,tg.r)-1))) return false;
  if (dist(to,tg)-tg.r>SK.h_aim.range-30) return false;
  // 离首领太近、太远、落在它正面都得再挪一趟。没开打的怪别去惹
  for (const e of g.units) {
    if (e.team!==1 || !e.alive || e.reset) continue;
    const d=dist(to,e);
    if (!e.combat && e!==tg) { if (d<e.aggro+20) return false; continue }
    if (e!==tg && e.kind!=='boss') continue;
    if (d<215 || d>Math.max(395,dist(u,e)) || e.kind==='boss' && d<310 && Math.abs(angDiff(e.face,datan2(y-e.y,x-e.x)))<1.05) return false;
  }
  return true;
}
// PvE 共用猎人循环。走位、转火、打断仍由调用方决定。
function khHunterAI(g,u,tg,foes,still,hold=false) {
  if (!khProcActor(g,u) || u.cls!=='hunter') return false;
  if (!t2ok(u,tg) || u.target!==tg.id || tg.fly || tg.down>0 || tg.m7down || tg.def?.sunk) return true;
  const has=id=>u.sk.includes(id), ready=id=>has(id) && !(u.cds[id]>0);
  const go=id=>ready(id) && castSk(g,u,id)==='ok';
  const f=u.flags;
  // 扑咬不占公共冷却，但不能抢走尚在读条的瞄射或穿云箭的专注。
  if (u.pet && ready('h_bite') && u.res-(u.cast?.cost||0)>=khSkillCost(g,u,'h_bite')) go('h_bite');
  if (!tg.alive || u.cast || u.gcd>0) return true;
  const stationary=still && !u.mx && !u.my;
  const aim=stationary || u.t2s?.rollshot || ((u.mx||u.my) && khBurstKey(g,u)==='h_gale');
  const poison=f.t_toxicburst && hasBuff(tg,'poison',u.id);
  // 两种强化都能移动施放。爆裂陷阱在飞蝗结束前打出才能获得单体返还。
  if (khReady(g,'h_bomb',u) && go('h_bomb')) return true;
  if (khReady(g,'h_pierce',u) && go('h_pierce')) return true;
  if (go('h_locust')) return true;
  const group=foes.length>1 && foes.some(e=>e!==tg && e.alive && e.combat && dist(tg,e)-e.r<=110);
  if ((group || (u.res>=80 && tg.kind==='boss')) && go('h_rain')) return true;
  const detonate=poison && poison.t>2 && ready('h_bomb') && dist(u,tg)-tg.r<=SK.h_bomb.range;
  if (detonate && go('h_bomb')) return true;
  if (stationary && !f.t_hundred && u.res>=60 && go('h_pierce')) return true;
  if (f.t_rollshot && !aim && (u.mx||u.my) && ready('h_roll') && ready('h_aim') && u.res>=khSkillCost(g,u,'h_aim') &&
      khRollSafe(g,u,tg,hold) && go('h_roll')) {
    if (!hold && u.togo<KH_ROLL) { u.ai.goal=null; u.mx=u.my=0 }      // 已经翻过了要去的点，落点站得住就不回头
    go('h_aim');
    return true;
  }
  // 速射蓄势后接瞄射，移动时用速射触发狩猎本能。
  if (u.steady && aim && go('h_aim')) return true;
  if ((f.steady || f.t_echo || f.venomshot || !stationary || khReady(g,'h_quick',u)) && go('h_quick')) return true;
  if ((poison || !f.t_toxicburst || !has('h_quick')) && go('h_bomb')) return true;
  if (stationary && (!f.t_chainstring || group) && go('h_pierce')) return true;
  // 游猎的毒爆已就绪时先攒到能引爆，避免连续瞄射耗尽专注。
  if (detonate && u.res<khSkillCost(g,u,'h_bomb')) return true;
  if (aim && go('h_aim')) return true;
  if (!go('h_quick') && !go('h_rain') && stationary) go('h_pierce');
  return true;
}
