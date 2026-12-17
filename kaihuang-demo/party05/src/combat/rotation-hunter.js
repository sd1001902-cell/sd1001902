// 玩家在 PvE 交由 AI 出手时的猎人循环。走位、转火、打断仍由调用方决定。
function khHunterAI(g,u,tg,foes,still) {
  if (u!==g.player || u.cls!=='hunter' || (g.kind!=='field' && g.kind!=='dungeon') || /^(arena|bg|pvp)$/i.test(g.mode)) return false;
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
  if (khReady(g,'h_bomb') && go('h_bomb')) return true;
  if (khReady(g,'h_pierce') && go('h_pierce')) return true;
  if (go('h_locust')) return true;
  const group=foes.length>1 && foes.some(e=>e!==tg && e.alive && e.combat && dist(tg,e)-e.r<=110);
  if ((group || (u.res>=80 && tg.kind==='boss')) && go('h_rain')) return true;
  const detonate=poison && poison.t>2 && ready('h_bomb') && dist(u,tg)-tg.r<=SK.h_bomb.range;
  if (detonate && go('h_bomb')) return true;
  if (stationary && (g.auto || !f.t_hundred) && u.res>=60 && go('h_pierce')) return true;
  // 速射蓄势后接瞄射，移动时用速射触发狩猎本能。
  if (u.steady && aim && go('h_aim')) return true;
  if ((f.steady || f.t_echo || f.venomshot || !stationary || khReady(g,'h_quick')) && go('h_quick')) return true;
  if ((poison || !f.t_toxicburst || !has('h_quick')) && go('h_bomb')) return true;
  if (stationary && (!f.t_chainstring || group) && go('h_pierce')) return true;
  // 驭兽需要频繁扑咬，毒爆已就绪时先攒到能引爆，避免连续瞄射耗尽专注。
  if (f.t_echo && detonate && u.res<khSkillCost(g,u,'h_bomb')) return true;
  if (aim && go('h_aim')) return true;
  if (!go('h_quick') && !go('h_rain') && stationary) go('h_pierce');
  return true;
}
