/* ================= 团本大地图（帮手「乙」）：幽都狱像野外那样一张大图，十个人一路跑过去 =================
   G.kind 还是 'dungeon'（首领机制、电脑队友、掉落、团灭那一套照用），另加 G.big = 1、G.map（RAID_MAP 里的一张）、G.bounds = { t: 'm' }（clampB 转到 clampMap）。
   · 区域之间是墙，墙上的门（gate）在这个区域的首领都倒了以后才开（G.gates[区域号]）；首领各有一间屋子，人进了屋才能开打。开打后整间屋子都是战场（G.seal），出口关上，落在后面的队友直接到位，打完或团灭才开。
   · 小怪一窝一窝的（pack）：站桩的、巡逻的；走近了整窝冲过来（engage 在大地图里按窝拉，不再整张图一起上）；离镜头远的睡着不算。
   · 不在打的时候，九个队友跟着玩家走。小怪照常警戒，首领只在玩家明确开打或主动出手时接战。
   · 团灭：在这个区域的复活点站起来（raidRespawn，retryStage 转过来）；倒下的首领、清掉的小怪不复活。打完一场，死了的队友被扶起来（三成血）。
   · 每周进度照旧：这周打倒的首领不刷出来；一个区域的首领都倒了，这个区域的小怪也不刷、门直接开。
   随机数只用 G.rnd，三角函数只用 dsin / dcos / datan2。 */
const regionAt = (M, x, y) => { for (const r of M.regions) if (x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1) return r; return null };
const gateBetween = (M, a, b) => M.walls.find(w => w.gate && w.gate.r === Math.min(a.id, b.id));
const RAID_FORM = [[-70, -60], [-70, 60], [-140, -100], [-140, 0], [-140, 100], [-210, -70], [-210, 70], [-280, -40], [-280, 40]];      // 跟着走的队形（领队身后几排：往后多远、往旁边多远）
function raidMapInit(G, DG, opts) {
  const M = DG.map==='youdu'?YD_MAP:RAID_MAP[DG.map], done = (opts && opts.done) || []; G.big = 1; G.map = M; G.bounds = { t: 'm', w: M.w, h: M.h }; G.gates = {}; G.seal = null; G.bossU = []; G.objs = [];
  for (const r of M.regions) { const bs = M.arenas.filter(a => a.reg === r.id); if (bs.length && bs.every(a => done.indexOf(a.boss) >= 0)) G.gates[r.id] = 1 }
  let pid = 0;
  for (const pk of M.packs) {
    pid++; if (G.gates[pk.reg]||pk.side) continue; const cx = pk.at ? pk.at[0] : (pk.pat[0][0] + pk.pat[1][0]) / 2, cy = pk.at ? pk.at[1] : (pk.pat[0][1] + pk.pat[1][1]) / 2;
    for (const [m, dx, dy] of pk.mobs) { const e = mkMob(G, m, DG.lv, cx + dx, cy + dy, { hpK: M.hpK, dmgK: M.dmgK, pack: pid }); e.pk = pk; e.pkOff = [dx, dy]; if (pk.pat) e.pat = { i: 0 }; if (pk.aggro) e.aggro = pk.aggro }
    G.objs.push({ o: pk.o, reg: pk.reg, pack: pid });
  }
  for (const a of M.arenas) { pid++; if (done.indexOf(a.boss) >= 0) continue; const e = mkMob(G, a.boss, DG.lv, a.x, a.y, { pack: pid }); e.arena = a; e.aggro = a.pull || 230; G.bossU.push(e); G.objs.push({ o: a.o, reg: a.reg, boss: e }) }
  G.objs.sort((p, q) => p.o - q.o);
  G.region = M.regions[0]; G.stage = { n: G.region.n, room: 'big', boss: '' }; G.stageI = 0; G.stageT = 0; G.pull = true; G.calm = 9; G.boss = null;
  const [ex, ey] = M.entry; G.party.forEach((u, i) => { u.x = u.px = ex + ((i % 5) - 2) * 60; u.y = u.py = ey - 40 + Math.floor(i / 5) * 60; u.face = -PI / 2; u.hp = u.hpMax; u.res = CLS[u.cls].res.start === 0 ? 0 : u.resMax });
  mech2Stage(G); mech3Stage(G); G.r3.head = -PI / 2; G.door = { x: ex, y: ey - 40 };
  if(G.dgId==='night'){ntResume(G,done);ntLifeInit(G,done);ntDistrictInit(G,opts?.ntVisit)}
  else if(G.dgId==='youdu')ydInit(G,done,opts?.khLandVisit);
  else if(M.zones)khLandInit(G,done,opts?.khLandVisit);      /* 中途换人从这儿跑进来（子的 crewDoor） */
}
/* 走不出地图、穿不过关着的门和墙；首领场地封住以后，里面的出不去、外面的进不来（没有 team 的点——机制算的落脚点——当成在里面） */
function clampMap(G, u) {
  // 演武场全在已开放的陆地内，先按原轨迹截停，避免远端门墙扭转冲刺方向。
  const seal=G.seal;
  if(seal?.closed&&!seal.rqOpen&&seal.court?.concave&&raidInsideSeal(seal,u)){
    const floor=seal.court.zone===17&&G.crown&&(u.team!==1||seal.escorts?.has(u.id))&&crownOnLedge(G)?crownWalkable(G):seal.court;
    ntRoomClip(floor,u,u.r);
    if(G.crown&&floor!==seal.court){crownColumnClip(G,u,u.r);crownRushBegin(G,u)}
    return;
  }
  if(G.ydRaid)ydClamp(G,u);
  const M = G.map, hw = M.w / 2 - u.r, hh = M.h / 2 - u.r;
  if (u.x < -hw) u.x = -hw; else if (u.x > hw) u.x = hw; if (u.y < -hh) u.y = -hh; else if (u.y > hh) u.y = hh;
  for (const W of M.walls) {
    const v = W.a === 'h', p = v ? u.y : u.x, q = v ? u.x : u.y, lim = u.r + 16;
    const pp = u.py !== undefined ? (v ? u.py : u.px) : p;
    // 闪现和暗影步可能一拍跨过整面墙。以穿墙交点判定是否经过门洞。
    // 伙伴被整队重新布阵时，上个绘制坐标可能在数个街区之外，不是一次位移技能。
    const crosses=(pp-W.at)*(p-W.at)<0&&(G.dgId==='night'||G.khLand&&
      (u.kind!=='bot'||len2(u.x-u.px,u.y-u.py)<=1200));
    if (!crosses&&Math.abs(p-W.at)>=lim)continue;
    const old=v?u.px:u.py,hit=crosses?old+(q-old)*(W.at-pp)/(p-pp):q;
    if(hit<W.from-u.r||hit>W.to+u.r)continue;
    const g = W.gate;
    if (g && (G.dgId==='night'?ntGateOpen(G,g):G.gates[g.r]) && Math.abs(hit-g.c)<=g.w/2-u.r) continue;
    const side=(pp!==W.at?pp-W.at:p-W.at)>=0?1:-1;
    if(v)u.y=W.at+side*lim;else u.x=W.at+side*lim;
  }
  if(M.cragWays)cragClamp(M,u);
  if(G.dgId==='night')ntTerrainBound(G,u);
  else if(G.khLand)ntIslandBound(G,u);
  const S = G.seal; if (S && S.closed && !S.rqOpen) {
    const dx = u.x - S.x, dy = u.y - S.y, d = len2(dx, dy) || 1, inside = raidInsideSeal(S,u);
    if (inside && S.court) { ntRoomClip(S.court,u,u.r);return }
    if (inside) { const m = S.r - u.r; if (d > m) { u.x = S.x + dx / d * m; u.y = S.y + dy / d * m } }
    else if (u.team === 0) { const m = S.r + u.r + 4; if (d < m) { u.x = S.x + dx / d * m; u.y = S.y + dy / d * m } }
  }
}
/* 首领场地（机制要用的范围）：封着的时候是那一圈，不然照旧是房间 */
function fightBox(G) { const S = G.seal; if (G.big && S) return { cx: S.x, cy: S.y, r: S.r, hw: S.r, hh: S.r, court:S.court }; const B = G.bounds; return B.t === 'c' ? { cx: 0, cy: 0, r: B.r, hw: B.r, hh: B.r } : { cx: 0, cy: 0, hw: B.w / 2, hh: B.h / 2 } }
/* 从 (x, y) 朝 an 方向走到场地边上有多远（留出 m） */
function boxReach(F, x, y, an, m) {
  if(F.court)return ntRoomRay(F.court,x,y,an,m);
  const c = dcos(an), s = dsin(an);
  if (F.r) { const ox = x - F.cx, oy = y - F.cy, R = F.r - m, b = ox * c + oy * s, cc = ox * ox + oy * oy - R * R, D = b * b - cc; return D > 0 ? -b + Math.sqrt(D) : 0 }
  return Math.min(c > .01 ? (F.cx + F.hw - m - x) / c : c < -.01 ? (F.cx - F.hw + m - x) / c : 1e9, s > .01 ? (F.cy + F.hh - m - y) / s : s < -.01 ? (F.cy - F.hh + m - y) / s : 1e9);
}
const inBox = (F, x, y, m) => F.court?ntRoomHas(F.court,x,y,m): F.r ? len2(x - F.cx, y - F.cy) <= F.r - m : Math.abs(x - F.cx) <= F.hw - m && Math.abs(y - F.cy) <= F.hh - m;
/* 不在打的怪：远的睡着；巡逻的在两个点之间来回走；有人走近整窝冲过来（首领等玩家开怪） */
function raidIdle(G, e, dt) {
  if (e.arena || G.seal&&(G.dgId==='night'||G.khLand||G.ydRaid)) return;
  if(e.pk?.life&&ntLifeIdle(G,e,dt))return;
  const P = G.player; if (Math.abs(e.x - P.x) > 1700 || Math.abs(e.y - P.y) > 1300) return;
  // 部分复活点在巡逻范围内。主动重整后继续巡逻，等玩家行动再恢复警戒。
  if(G.ydRaid){
    if(!G.khRegrouping&&P.alive&&!(P.swal>0)&&dist(P,e)<e.aggro&&!ydLockedMob(G,e)&&ydFree(P.x,P.y,e.x,e.y,0)){engage(G,e,P);return}
  }else if(G.khLand&&e.pk?.land){
    // 绕行由带队玩家的脚点决定，后排的扇形队形不能替玩家引来邻组。
    if(!G.khRegrouping&&P.alive&&!(P.swal>0)&&dist(P,e)<e.aggro&&khLandCanEngage(G,e)){engage(G,e,P);return}
  }else if (!G.khRegrouping) for (const p of G.party) if (p.alive && !(p.swal > 0) && dist(p, e) < e.aggro && (G.dgId!=='night'||regionAt(G.map,p.x,p.y)?.id===e.pk?.reg)) { engage(G, e, p); return }
  const pt = e.pat && e.pk.pat; if (pt) { const k = e.pat.i, tx = pt[k][0] + e.pkOff[0], ty = pt[k][1] + e.pkOff[1], dx = tx - e.x, dy = ty - e.y, d = len2(dx, dy); if (d < 8) e.pat.i = 1 - k; else { e.mx = dx / d * .45; e.my = dy / d * .45 } }
}
/* 玩家领队；玩家暂时离场时队友跟着主坦等待 */
function raidLeader(G) { const P = G.player; if (P.alive && !(P.swal > 0)) return P; return G.tank && G.tank.alive ? G.tank : G.party.find(p => p.alive) }
/* 往 (x, y) 走；不在一个区域就先走到两个区域之间的门口，再穿过去 */
function navTo(G, u, x, y, stop) {
  if(G.ydRaid)return ydFollow(G,u,x,y,stop);
  const seal=G.seal;
  if(seal?.closed&&!seal.rqOpen&&seal.court?.concave&&raidInsideSeal(seal,u)){
    if(len2(x-u.x,y-u.y)<=(stop||6))return true;
    const pt=G.crown&&crownBreach(G)?.breakAt&&(u.team===0||seal.escorts?.has(u.id))?crownBreachPath(u,x,y):ntRiderPath(seal.court,u,x,y);
    return pt?moveTo(u,pt[0],pt[1],3):moveTo(u,x,y,stop);
  }
  const M = G.map, ra = regionAt(M, u.x, u.y), rb = regionAt(M, x, y);
  if((G.khLand||G.dgId==='night')&&ra===rb){
    if(len2(x-u.x,y-u.y)<=(stop||6))return true;
    // 地标自身有碰撞圈。目的地落在圈内时，走到最近的可互动位置即可。
    for(const s of M.islands){
      const r=u.r+s.r;
      if(len2(x-s.x,y-s.y)>=r)continue;
      const d=len2(u.x-s.x,u.y-s.y);
      if(d<=r+8)return true;
      x=s.x+(u.x-s.x)*(r+2)/d;y=s.y+(u.y-s.y)*(r+2)/d;
      stop=6;break;
    }
  }
  if(M.cragWays)return cragFollow(G,u,x,y,stop);
  // 在折返长廊，刚越过门线就转向远端会撞门框。先让整个碰撞圈出门，再转向。
  if((G.khLand||G.dgId==='night')&&ra&&rb)for(const w of M.walls){
    const gate=w.gate;
    if(!gate||!gate.link.includes(ra.id))continue;
    const h=w.a==='h',d=(h?u.y:u.x)-w.at;
    if(Math.abs(d)>u.r+16||Math.abs((h?u.x:u.y)-gate.c)>gate.w/2)continue;
    if(G.dgId==='night'){
      if(!ntGateOpen(G,gate)||ra!==rb&&ntFirstGate(G,ra.id,rb.id)===w)continue;
    }else if(!G.gates[gate.r]||ra!==rb&&Math.min(ra.id,ra.id+Math.sign(rb.id-ra.id))===gate.r)continue;
    if(ra===rb&&Math.abs((h?y:x)-w.at)<=u.r+16)continue;
    const side=Math.sign((h?(ra.y0+ra.y1):(ra.x0+ra.x1))/2-w.at);
    u.mx=h?0:side;u.my=h?side:0;return false;
  }
  if (ra && rb && ra !== rb) {
    const nx = M.regions[M.regions.indexOf(ra) + (rb.id > ra.id ? 1 : -1)], W = G.dgId==='night'?ntFirstGate(G,ra.id,rb.id):nx && gateBetween(M, ra, nx);
    if (W) { const g = W.gate, v = W.a === 'h', sa = Math.sign(v ? (ra.y0 + ra.y1) / 2 - W.at : (ra.x0 + ra.x1) / 2 - W.at), off = (v ? u.x : u.y) - g.c, near = Math.abs((v ? u.y : u.x) - W.at) < 130, k = Math.abs(off) < g.w/2-30 && near ? -110 : 95;
      x=v?g.c:W.at+sa*k; y=v?W.at+sa*k:g.c;
      if(G.dgId==='night'||G.khLand){
        const pt=G.khLand?ntIslandPath(G,u,x,y):ntTerrainPath(G,u,x,y);if(pt){x=pt[0];y=pt[1]}
      }
      moveTo(u,x,y,10);return false }
  }
  if(G.dgId==='night'||G.khLand){const pt=G.khLand?ntIslandPath(G,u,x,y):ntTerrainPath(G,u,x,y);if(pt){moveTo(u,pt[0],pt[1],8);return false}}
  return moveTo(u, x, y, stop);
}
const raidFighting = G => G.units.some(e => e.team === 1 && e.alive && e.combat);
/* 人进了首领的屋子才能开打 */
const raidInRoom = (a, p) => a.edges ? ntRoomHas(a, p.x, p.y, 0) : dist(p, a) < a.r;
// 开打到下一拍封场之间也算占用。普通怪仍然保持战斗、仇恨和技能计时。
function raidBossBusy(g){
  return !!g.seal||g.bossU.some(b=>b.alive&&b.combat);
}
function raidBossRange(g,e,r,info){
  const p=g.player,a=e.arena;
  if(!a||!e.alive||e.combat||e.reset||e.m7main||!r||a.reg!==r.id||!raidInRoom(a,p))return Infinity;
  if(g.ydRaid&&(ydLockedMob(g,e)||!ydFree(p.x,p.y,e.x,e.y,0)))return Infinity;
  if(g.khLand&&(khLandLock(g,g.map.zones[a.zone-1])||g.map.cragWays&&!cragFree(g.map,p.x,p.y,e.x,e.y)))return Infinity;
  if(g.dgId==='night'&&!ntUnlocked(g,e))return Infinity;
  const king=g.crownKing?.id===e.id&&g.crownKing.phase!=='ready',dragon=g.crownClimb?.id===e.id;
  if(king&&g.crownKing.phase==='walk'||dragon&&g.crownClimb.phase==='climb')return Infinity;
  const focus=king||dragon?a:e,d=dist(p,focus);
  if(a.concave&&!ntRiderClear(a,p.x,p.y,focus.x,focus.y,0))return Infinity;
  if(d<=650&&(g.landForces&&khForceBlocked(g,e)||g.crown&&ntCourtBlocked(g,e))){
    if(info)info.guard=khRaidGatekeeper(g,e);
    return Infinity;
  }
  return d;
}
// 进房后「开打」优先指向首领。交战时也允许这个动作，但不会自动替玩家再拉一组小怪。
function raidPullTarget(G,info) {
  const P = G.player;
  if (G.state!=='play'||!P.alive||P.swal>0||G.crownTransfer||raidBossBusy(G))return null;
  const r = regionAt(G.map, P.x, P.y); if (!r) return null;
  let best = null, bd = 650;
  for(const b of G.bossU){
    const d=raidBossRange(G,b,r,info);
    if(d<=bd){best=b;bd=d}
  }
  if(best||raidFighting(G))return best;
  for (const e of G.units) {
    if (e.team !== 1 || !e.alive || e.combat || e.reset || e.m7main || e.arena) continue;
    const d=dist(P,e);
    if(d>=bd||regionAt(G.map,e.x,e.y)!==r)continue;
    if(e.pk?.life&&!ntLifeCanEngage(G,e)||e.pk?.land&&!khLandCanEngage(G,e))continue;
    if(G.ydRaid&&(d>465||ydLockedMob(G,e)||!ydFree(P.x,P.y,e.x,e.y,0)))continue;
    best=e;bd=d;
  }
  return best;
}
function raidCanPull(G, e, u) {
  const P=G.player;
  if(G.state!=='play'||!P.alive||P.swal>0||G.crownTransfer||raidBossBusy(G))return false;
  if(G.r3.pullT!==e.id&&!(u===P&&!P.khBasicAct&&P.target===e.id))return false;
  if(G.crownClimb?.id===e.id&&G.crownClimb.phase!=='ready')return false;
  if(G.crownKing?.id===e.id&&G.crownKing.phase!=='ready')return false;
  return raidBossRange(G,e,regionAt(G.map,P.x,P.y))<=650;
}
// 以本次封场为界，不把随行怪改成首领召唤物。首领死后，幸存小怪继续原有的战斗。
function raidInsideSeal(s,u){
  return u.team===undefined||(u.team===0?u.sealIn:u.id===s.b||u.sumBy===s.b||u.combat&&s.escorts?.has(u.id));
}
function raidAdmitPack(g,pk){
  const s=g.seal;
  if(!s?.closed||s.rqOpen)return;
  const box=fightBox(g);
  for(const u of g.units){
    if(u.team!==1||!u.alive||!u.combat||u.reset||u.arena||raidInsideSeal(s,u)||pk&&u.pk!==pk)continue;
    (s.escorts??=new Set()).add(u.id);
    // 只收拢落在场外的追兵，保留原始回家点，重整仍回各自巡逻区。
    if(inBox(box,u.x,u.y,u.r))continue;
    if(s.court)ntRoomClip(s.court,u,u.r+8);
    else{
      const k=(s.r-u.r-8)/(dist(s,u)||1);
      u.x=s.x+(u.x-s.x)*k;u.y=s.y+(u.y-s.y)*k;
    }
    u.px=u.x;u.py=u.y;
    clampMap(g,u);
    u.px=u.x;u.py=u.y;
  }
}
function raidFollow(G, u, L) {
  if(G.crown&&crownClimbFollow(G,u))return;
  if(G.crown&&G.dgId==='night'&&crownBridgeFollow(G,u,L))return;
  const R = G.r3; if (L.moving) R.head = L.face; const h = R.head === undefined ? -PI / 2 : R.head, fol = G.party.filter(p => p.alive && p !== L && !(p.swal > 0)), i = fol.indexOf(u), S = RAID_FORM[Math.max(0, i) % RAID_FORM.length];
  const ch = dcos(h), sh = dsin(h), g = { x: L.x + ch * S[0] - sh * S[1], y: L.y + sh * S[0] + ch * S[1], r: u.r }; clampB(G, g);
  // 领队过了岔门就先过门，再恢复队形。背后的队形点可能仍在上一个区。
  if(G.dgId==='night'||G.khLand){
    const r=regionAt(G.map,L.x,L.y);
    if(regionAt(G.map,u.x,u.y)!==r){navTo(G,u,L.x,L.y,12);return}
    const m=u.r+23;
    g.x=clamp(g.x,r.x0+m,r.x1-m);g.y=clamp(g.y,r.y0+m,r.y1-m);
  }
  if(G.map.cragWays&&(dist(u,L)>400||!cragFree(G.map,u.x,u.y,g.x,g.y,u.r))){navTo(G,u,L.x,L.y,35);return}
  // 狭窄桥口优先追上领队，过弯后再恢复队形。队形点可能仍在弯道另一侧。
  if(G.ydRaid&&(dist(u,L)>400||!ydFree(u.x,u.y,g.x,g.y,u.r))){navTo(G,u,L.x,L.y,35);return}
  if (len2(g.x - u.x, g.y - u.y) > 26) navTo(G, u, g.x, g.y, 10);
}
/* 开怪前队友只跟随，绝不替玩家寻路或启动下一场。 */
function raidWalk(G, u, dt) {
  if (!G.r3 || u === G.player) return;
  const L = raidLeader(G); if (L && u !== L) raidFollow(G, u, L);
}
/* 每一拍（dungeonTick 转过来）：玩家在哪个区域、首领场地封不封、首领倒了开门和掉落、打完扶起倒下的队友、手动领队时谁去开怪 */
function raidMapTick(G, dt) {
  const M = G.map, R = G.r3, P = G.player, I = G.input;
  { const r = regionAt(M, P.x, P.y); if (r && r !== G.region) { G.region = r; G.stage.n = r.n;
    const [x,y]=G.dgId==='night'?ntCheckPoint(G,r):G.khLand?khLandCheckPoint(G,r):G.ydRaid?G.ydCPxy:r.cp; G.door={x,y}; if(G.dgId!=='night'&&!G.khLand)ev(G, { k: 'region', n: r.n, id: r.id }) } }
  for (const e of G.bossU) {
    if (e.alive && e.combat && !G.seal) { G.seal = { x: e.arena.x, y: e.arena.y, r: e.arena.r, b: e.id, closed: 0 }; if(e.arena.edges)G.seal.court=e.arena; if(G.rideDemo&&e.mob==='nt_rider')G.seal.rqOpen=1; G.boss = e; R.pullT = 0; for (const p of G.party) p.sealIn = 0; ev(G, { k: 'seal', u: e.id }); khDutyStart(G, e) }
    if (!e.alive && !e.r3done) {
      e.r3done = 1; const reg = e.arena.reg, left = G.bossU.filter(b => b.alive).length; G.stage.boss = e.mob; if (G.boss === e) G.boss = null; G.seal = null;
      if (G.bossU.filter(b => b.arena.reg === reg).every(b => !b.alive) && !G.gates[reg]) { G.gates[reg] = 1; ev(G, { k: 'gateOpen', r: reg }) }
      if(G.dgId==='night'&&G.region.id===reg){const [x,y]=ntCheckPoint(G,G.region);G.door={x,y}}
      ev(G, { k: 'clear', i: Math.max(0, G.dg.stages.findIndex(s => s.boss === e.mob)), boss: e.mob, last: left ? 0 : 1 }); if (!left) { G.result = 'win'; G.state = 'ending'; G.endIn = 2.8 }
    }
  }
  if(G.rideQuest)rqAfterTick(G);
  if(G.dgId==='night'){ntLifeTick(G,dt);ntDistrictTick(G,dt);ntAtlasTick(G)}
  else if(G.khLand){khLandTick(G);ntAtlasTick(G)}
  const S = G.seal; if (S) { const e = G.byId[S.b];
    if (!e || !e.alive || e.reset) { G.seal = null; if (G.boss === e) G.boss = null; ev(G, { k: 'unseal' }) }
    else if (!S.closed&&S.rqOpen) { S.closed=1;for(const p of G.party)p.sealIn=1 }
    else if (!S.closed) { S.closed = 1;      // 开打就是整间屋子，没有倒计时。落在后面的队友直接到位
      for (const p of G.party) if (p.alive) { const dx = p.x - S.x, dy = p.y - S.y, d = len2(dx, dy) || 1; if (S.court?ntRoomHas(S.court,p.x,p.y,p.r):d <= S.r - p.r) p.sealIn = 1; else if (S.court || G.khLand || G.ydRaid || d < S.r + 900) { const ox = p.x, oy = p.y, k = (S.r - 50) / d;
          // 天倾墟只将掉队队友送回原来的集结圈，开战后的移动和技能按整间房处理。
          if(S.court&&!G.map.cragWays){ntRoomClip(S.court,p,50);p.px=p.x;p.py=p.y}
          else{p.x = p.px = S.x + dx * k; p.y = p.py = S.y + dy * k} p.sealIn = 1; p.dash = null; ev(G, { k: 'blink', u: p.id, ox, oy }) } }
      raidAdmitPack(G);
      ev(G, { k: 'sealClose', u: e.id }) } }
  const fight = raidFighting(G); if (fight) R.waitT = 0;
  if (!fight && G.calm > 3) for (const u of G.party) if (!u.alive) { u.alive = true; u.hp = Math.round(u.hpMax * .3); u.act = ''; u.buffs.length = 0; u.swal = 0; u.habs = 0; ev(G, { k: 'revive', u: u.id }) }
  if (!G.seal) G.khDuty = null;
  else if (G.khDuty) khDutyTick(G);
  if(G.crownKing&&G.crownKing.phase!=='ready')crownKingEntry(G,dt);
  if(G.crownClimb&&G.crownClimb.phase!=='ready')crownClimbEntry(G,dt);
  if (I.pull) {
    const e = raidPullTarget(G);
    // 玩家和巡逻怪在本拍都可能移动，不能把按键时确认的目标换成另一只。
    if (e && (!I.ntPullId || I.ntPullId===e.id)) {
      R.pullT = e.id; P.target = e.id; G.pullT = G.t; G.khSwingUntil = G.t + 6;
      engage(G, e, G.tank && G.tank.alive ? G.tank : P);
      R.pullT = 0;
    }
  }
  I.pull = 0;
  if(I.ntPullId)I.ntPullId=0;
  if(G.ydRaid)ydRaidTick(G,dt);
}
/* 团灭：在这个区域的复活点站起来；正在打的怪回家回满血（首领从头来），倒下的首领和清掉的小怪不复活 */
function raidRespawn(G) {
  G.khOrder=G.khWheel=G.khTips=null;
  if(G.courtProgress?.pending.length)ntCourtRecord(G);
  const retryRide=G.rideQuest&&G.byId[G.rideQuest.b]?.alive;
  if(G.rideQuest)rqReset(G);
  G.raidPatrol=null;G.input.target=0;
  if(G.crownKing?.phase==='walk'){
    const k=G.crownKing,b=G.byId[k.id];
    Object.assign(k,{phase:'throne',time:0,order:false});
    b.y=b.py=k.from;b.moving=0;delete b.crownStride;
  }
  if(G.crownClimb&&G.byId[G.crownClimb.id]?.alive){
    delete G.crownFallen;
    Object.assign(G.crownClimb,{phase:'waiting',time:0,order:false});
  }
  if(G.dgId==='night'||G.khLand){G.ntRoute=null;G.input.ntPullId=0}
  G.khRegrouping = G.khRetreat==='manual';
  if(G.ydRaid){
    G.input.ntPullId=0;G.ydPath=G.ydDest=G.ydBrief=null;G.ydWipes++;
    G.ydStop=G.t+1.35;G.ydNextFix=0;G.manual=!G.auto;
  }else{G.auto=false;G.manual=true}
  G.khDuty = G.khNotice = null; G.khRetreat = G.khSwingUntil = 0; if(typeof khLegendReset==='function')khLegendReset(G); if(typeof khOrReset==='function')khOrReset(G); if(typeof khSuReset==='function')khSuReset(G); G.input.pull = 0;
  G.input.press.length = 0; G.input.hold.fill(0); G.player.chase = G.player.queue = null;
  if(retryRide)G.region=regionAt(G.map,1825,905);
  const M = G.map, r = G.region || M.regions[0], [cx, cy] = retryRide?[1825,905]:G.dgId==='night'?ntCheckPoint(G,r):G.khLand?khLandCheckPoint(G,r):G.ydRaid?G.ydCPxy:r.cp;
  for (const e of G.units) if (e.team === 1 && e.alive && (e.combat || e.reset)) {
    mobReset(G, e); if (!e.alive) continue; e.reset = false; e.x = e.px = e.hx; e.y = e.py = e.hy; e.hp = e.hpMax; e.stun = 0; e.bc = null; e.swing = null; e.act = '';
    if (e.kind === 'boss') { e.khPull = 0; e.dmgK = 1; e.enr = 0; e.stacks = 0; e.flyDone = 0; e.fly = null; e.r3a = null; e.face = PI / 2; e.guardK = 0; ydReset(G, e) }
    if (e.pat) e.pat.i = 0;
  }
  G.zones.length = G.proj.length = G.fz.length = G.traps.length = 0; G.seal = null; G.boss = null; G.intr = null;
  if (!G.khRegrouping) for (const u of G.party) for (const id in u.cds) u.cds[id] = 0;      // 真团灭才清冷却，主动放弃不清
  G.party.forEach((u, i) => { u.alive = true; u.hp = u.hpMax; u.res = CLS[u.cls].res.start === 0 ? 0 : u.resMax; u.x = u.px = cx + ((i % 5) - 2) * 55; u.y = u.py = cy + (Math.floor(i / 5) - .5) * 55; u.buffs.length = 0; u.shield = 0; u.cast = null; u.act = ''; u.target = 0; u.dash = null; u.stun = 0; u.swal = 0; u.habs = 0; u.sealIn = 0; u.ai.goal = null; u.ai.dz = 0; u.mx = u.my = 0 });
  mech3Stage(G); G.state = 'play'; G.calm = 9;
  if(G.ydRaid){
    ydElitesInit(G);
    G.region=regionAt(M,cx,cy)||r;G.door={x:cx,y:cy};
    ydFace(G,cx,cy);
    G.stage.n=ydRoomName(G.player);G.stage.boss='';
    for(const u of G.party){
      delete u.ydTrail;ydClamp(G,u);u.px=u.x;u.py=u.y;
      if(u.pet)Object.assign(u.pet,{x:u.x,y:u.y,px:u.x,py:u.y,tid:0});
    }
  }else if(G.dgId==='night')ntDistrictTick(G,0,true);
  else if(G.khLand){
    khLandFace(G,r,cx,cy);khLandDistrict(G,true);G.door={x:cx,y:cy};
    for(const c of G.khLand.calls)c.time=0;
  }
  ev(G, { k: 'respawn3', n: G.dgId==='night'||G.khLand||G.ydRaid?G.stage.n:r.n });
}
/* 技能没有目标时只选同区或门开的近处小怪，绝不自动选中待战的首领。 */
function raidNear(G, u) {
  const M = G.map, ra = regionAt(M, u.x, u.y); let best = null, bd = 600;
  for (const e of G.units) { if (e.team === u.team || !e.alive || e.reset || e.arena&&!e.combat) continue; if(e.pk?.life&&!ntLifeCanEngage(G,e)||e.pk?.land&&!khLandCanEngage(G,e))continue; const d = dist(u, e) - e.r; if (d >= bd) continue;
    if(G.ydRaid&&(ydLockedMob(G,e)||!ydFree(u.x,u.y,e.x,e.y,0)))continue;
    if(G.crownClimb?.id===e.id&&G.crownClimb.phase!=='ready')continue;
    if (e.arena && (G.dgId==='night'?(!ntUnlocked(G,e)||!ntRoomHas(e.arena,u.x,u.y)):M.cragWays?!raidInRoom(e.arena,u):dist(u,e.arena)>e.arena.r)) continue; const rb = regionAt(M, e.x, e.y); if (ra && rb && ra !== rb && (G.dgId==='night'||G.khLand||!G.gates[Math.min(ra.id, rb.id)])) continue; bd = d; best = e }
  return best;
}

