/* 五人本用同一条路连接原来的战斗场地。世界 Y = 区域中心 y + 单位 y。
   过桥中线才移动坐标原点，让柱子、踏板、潮水等机制沿用原来的局部坐标。
   每趟只记录已打通的区域数，没接战就折返的怪休眠，其他区域不进战斗循环。 */
/* @include combat/star-route.js */
function khFiveMap(dg) {
  const gap = dg.star?1260:1200;
  const regions = dg.stages.map((stage, i) => {
    const round = stage.room === 'seal';
    return { i, stage, n: stage.n, x: 0, y: -i * gap, round,
      hw: round ? 500 : (stage.w || 1160) / 2, hh: round ? 500 : (stage.h || 800) / 2 };
  });
  return { regions, gap, half: 160, done: 0, walk: false, order: false, readyAt: 0, idle: null };
}

/* 只有队员可走桥。怪和技能落点始终受各自战斗场地限制。
   从侧面撞墙时贴墙滑动，不能直接跳到桥心。后排队友可能还在上一个区。 */
function khFiveClamp(G, u) {
  const F = G.five, i = G.stageI;
  // 战斗时南北门都封住，击退和位移也只能落在本区。尚在桥上的后排可单向进场。
  const fighting = G.pull && (!G.cleared || G.stage?.fork);
  const j = fighting && (u === G.player || u.py <= F.regions[i].hh - u.r)
    ? i : clamp(i - Math.round(u.y / F.gap), 0, Math.min(F.done, F.regions.length - 1));
  const a = F.regions[j], center = (i - j) * F.gap;
  const y = u.y - center, prev = u.py - center, w = F.half - u.r, h = a.hh - u.r;
  const north = j < F.done && j + 1 < F.regions.length;
  const south = j > 0 && (!fighting || u !== G.player && (j !== i || prev > h));
  if ((north && y < 0 || south && y > 0) &&
      (Math.abs(u.x) <= w || Math.abs(u.px) <= w && Math.abs(prev) > h - (a.round ? 28 : 0))) {
    u.x = clamp(u.x, -w, w);
    return;
  }
  if (a.round) {
    const d = len2(u.x, y);
    if (d > h) { u.x *= h / d; u.y = center + y * h / d }
  } else {
    u.x = clamp(u.x, u.r - a.hw, a.hw - u.r);
    u.y = center + clamp(y, -h, h);
  }
}

/* 经过另一间场地时先对准门洞，跟随、手动点寻路和全自动共用这条路。 */
function khFiveNav(G, u, x, y, stop) {
  if(G.tw)return twMove(G,u,x+SX,y*KY+SY,stop);
  const F = G.five, i = G.stageI;
  const j = clamp(i - Math.round(u.y / F.gap), 0, F.regions.length - 1);
  const center = (i - j) * F.gap, edge = F.regions[j].hh - u.r;
  const inRoom = Math.abs(u.y - center) <= edge, lane = F.half - 36;
  if(G.stage.fork && j===i && inRoom){
    if(Math.abs(y)<=edge)return ksStarNav(G,u,x,y,stop);
    if(Math.abs(u.x)>lane||Math.abs(u.y)<350||Math.sign(y)!==Math.sign(u.y))
      return ksStarNav(G,u,0,Math.sign(y)*(edge-65),10);
  }
  if (Math.abs(y - center) > edge) {
    // 目标还在下一段时只对准前方的桥，不能因为它靠墙而折回上一段。
    if (inRoom && Math.abs(u.x) > lane) return moveTo(u, 0, center + Math.sign(y - center) * (edge - 36), 8);
    return moveTo(u, clamp(x, -lane, lane), y, stop);
  }
  if (!inRoom && Math.abs(x) > lane)
    return moveTo(u, 0, center + Math.sign(u.y - center) * (edge - 30), 8);
  return moveTo(u, x, y, stop);
}

function khFiveRoute(G) {
  if(G.tw)return twMarch(G,G.player);
  const F = G.five, P = G.player;
  if(G.stage.fork){
    if(ksStarMarch(G,P))return;
    if(!G.cleared){if(P.y>510)khFiveNav(G,P,0,500,8);else F.walk=false;return}
  }
  if (G.ks && !G.ks.star && ksRoute(G)) return;      /* 山海秘境：镇压度不够先去清可选小怪 */
  if (G.cleared) {
    if (F.walk || G.t >= F.readyAt) khFiveNav(G, P, 0, -F.gap + 275, 10);
    return;
  }
  if (P.y > 285) khFiveNav(G, P, 0, 275, 8);
  else F.walk = false;
}

/* 进战前玩家领路，手动及基础自动都不会被队友代开怪。全自动等坦克到场再冲锋。 */
function khFiveWalk(G, u) {
  if(G.tw)return twMarch(G,u);
  const F = G.five, P = G.player;
  if(G.stage.fork&&ksStarMarch(G,u))return;
  if (F.order || G.auto && !G.manual && !G.cleared && P.y <= 285) {
    if (u === G.tank) {
      if ((!F.order && G.t - G.stageT <= 2.2) || G.party.some(p => p.alive && p.ai.walkIn)) return;
      const e = nearestEnemy(G, u);
      if (!e) return;
      u.target = e.id;
      if (u.y > 320 || castSk(G, u, 'w_charge') !== 'ok') khFiveNav(G, u, e.x, e.y, e.r + u.r + 20);
      return;
    }
    if (u === P) return;
  }
  if (u === P) return khFiveRoute(G);
  const slot = G.party.indexOf(u), k = slot > G.party.indexOf(P) ? slot - 1 : slot;
  const a = F.regions[G.stageI], n = (k & 1 ? 1 : -1) * (k < 2 ? 52 : 104);
  const width = Math.abs(P.y) > a.hh - P.r ? F.half : a.hw;
  const x = clamp(P.x + n, -width + 25, width - 25);
  const behind = P.y + (k < 2 ? 54 : 102) * (P.my > 0 ? -1 : 1);
  const limit = a.round ? Math.sqrt((a.hh - 24) ** 2 - x * x) : a.hh - 32;
  const y = width === F.half ? behind : clamp(behind, -limit, limit);
  khFiveNav(G, u, x, y, 14);
}

/* 指定寻路只走到首个未清区的入口，摇杆和施法都可立即接手。 */
function khFiveInput(G) {
  if(G.tw){
    const i=G.input,control=i.press.length||i.pot||Math.hypot(i.mx,i.my)>.05||i.target||i.cycle||i.ftarget>=0;
    if(control&&G.tw.chain)G.tw.chain.follow=false;
    if(G.pull||control)G.five.walk=G.five.order=false;
    return
  }
  const I = G.input, F = G.five;
  if(G.stage.fork&&G.ks.star.order){
    if(Math.abs(I.mx)<=.05 && Math.abs(I.my)<=.05 && !I.press.length && !I.pot && !G.pull && G.tank?.alive)return;
    F.order=F.walk=false;G.ks.star.order=false;G.ks.star.pull=0;
  }
  if (F.order && (G.auto || G.pull || G.cleared || !G.tank?.alive || G.player.y > 330)) F.order = false;
  if (Math.abs(I.mx) > .05 || Math.abs(I.my) > .05 || I.press.length || I.pot || G.pull && !G.cleared)
    F.walk = false;
}

/* 最后一个敌人倒下就结束这场战斗。不能让残留的弹道、流血或焦土在赶路时杀死领队。 */
function khFiveClear(G) {
  const F = G.five;
  G.pull = false; F.done = G.stageI + 1; F.readyAt = G.t + 3; F.walk = F.order = false;
  G.proj.length = 0;
  if (G.m6) G.m6.fire.length = 0;
  for (const u of G.party) {
    rmBuff(u, 'dot');
    u.stun = 0;
  }
}

function khFiveTravel(G) {
  const F = G.five, i = G.stageI, y = G.player.y;
  const step = y < -F.gap / 2 && i < F.done ? 1 : y > F.gap / 2 && i > 0 ? -1 : 0;
  if (!step || !F.regions[i + step]) return;
  if(G.stage.fork&&G.pull)return;
  if (G.ks && ksGate(G, step)) return;      /* 山海秘境：镇压度满了才进最后一个首领的厅 */
  if (!G.cleared) F.idle = G.units.filter(e => e.team === 1 && e.alive);
  const dy = step * F.gap;
  for (const u of G.party) {
    u.y += dy; u.py += dy;
    if (u.pet) { u.pet.y += dy; u.pet.py += dy }
    u.ai.goal = u.ai.flee = null; u.ai.dz = 0;
    u.chase = u.queue = u.dash = null; u.target = u.pick = 0;
  }
  setupStage(G, i + step, true);
  ev(G, { k: 'fiveShift', i: G.stageI, dy });
}
