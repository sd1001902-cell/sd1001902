/* ================= 启动、主循环、操作、几个场景之间怎么切 ================= */
let AUTO_GO = 0, G = null, ACC = 0, LAST = 0, ROT = false, CSSW = 0, CSSH = 0, PAUSED = false, SLOWT = 0, SAVET = 0, PEND = null;
const KEYS = {}, PT = new Map(), PERF = { ema: 16, bad: 0 }, SKEY = { j: 0, k: 1, l: 2, u: 3, i: 4, o: 5, '1': 0, '2': 1, '3': 2, '4': 3, '5': 4, '6': 5 };
function resize() {
  const vw = window.innerWidth, vh = window.innerHeight; ROT = vh > vw; CSSW = ROT ? vh : vw; CSSH = ROT ? vw : vh;      // 竖着拿也照样横着画：整块转 90 度，手机转过来就是正的
  const app = $('#app'); app.style.width = CSSW + 'px'; app.style.height = CSSH + 'px'; app.style.left = ROT ? vw + 'px' : '0'; app.style.transform = ROT ? 'rotate(90deg)' : 'none';
  const k = Math.min(CSSH / 400, CSSW / 640); LH = CSSH / k; LW = CSSW / k;
  const dpr = Math.min(window.devicePixelRatio || 1, FX.low ? 1.5 : 2.5); PXS = k * dpr; CV.width = Math.round(CSSW * dpr); CV.height = Math.round(CSSH * dpr);
  const ui = $('#ui'); ui.style.width = LW + 'px'; ui.style.height = LH + 'px'; ui.style.transform = 'scale(' + k + ')';
  const cs = getComputedStyle($('#probe')), sl = parseFloat(cs.paddingLeft) || 0, sr = parseFloat(cs.paddingRight) || 0, st = parseFloat(cs.paddingTop) || 0, sb = parseFloat(cs.paddingBottom) || 0;
  SAFE.l = Math.min(54, (ROT ? st : sl) / k); SAFE.r = Math.min(54, (ROT ? sb : sr) / k); ui.style.setProperty('--sl', SAFE.l + 'px'); ui.style.setProperty('--sr', SAFE.r + 'px');
  hudLayout();
}
const toLog = e => { const k = CSSH / LH; return ROT ? { x: e.clientY / k, y: (window.innerWidth - e.clientX) / k } : { x: e.clientX / k, y: e.clientY / k } };
const live = () => G && SCREEN === 'play' && !PAUSED;
function press(i) { if (!live() || G.state !== 'play') return; G.input.press.push(i); G.input.hold[i] = 1; HUD.down[i] = NOW }
function onDown(e) {
  e.preventDefault(); sndInit(); if (!live()) return; const p = toLog(e), I = G.input, hit = (b, m) => Math.hypot(p.x - b.x, p.y - b.y) <= b.r + m;
  if (HUD.mapBig) { HUD.mapBig = false; sfx('click', .6); return }      // 大地图开着：点哪儿都是收起
  if (G.kind === 'arena' && arenaDown(p)) return;      // 竞技场：菜单键是认输，药水键不能用（65_arena.js）
  if (G.kind === 'bg' && bgDown(p)) return;      /* 战场：菜单键是离开、药水不能用、点小地图、点队友（66_bg.js） */
  if (chatDown(p)) return;      /* 左边的聊天小气泡（66_social.js） */
  if (statusTap(p)) return;      /* 乙：点状态栏的图标看说明（52_status.js）；点别处只收起小卡、照常往下走 */
  if (G.kind === 'field' || G.big) { const m = HUD.map; if (p.x >= m.x - 6 && p.x <= m.x + m.w + 6 && p.y >= m.y - 4 && p.y <= m.y + m.h + 6) { HUD.mapBig = true; sfx('open'); return } }
  if (hit(HUD.menu, 10)) { sfx('click'); openMenu(hasDot() ? (talLeft(CH) > 0 ? 'tal' : 'bag') : 'char'); return }
  if (HUD.ctxOn) { const b = HUD.ctx; if (p.x >= b.x - 6 && p.x <= b.x + b.w + 6 && p.y >= b.y - 6 && p.y <= b.y + b.h + 6) { sfx('click'); HUD.ctxOn.fn(); return } }
  for (let i = 0; i < 6; i++) if (hit(HUD.btn[i], 5)) { press(i); PT.set(e.pointerId, { role: 'btn', i }); return }
  if (hit(HUD.cyc, 6)) { I.cycle = 1; sfx('click', .6); return }
  if (hit(HUD.auto, 5)) { toggleAuto(); return }
  if (G.player.sk[6] && hit(HUD.buff, 5)) { I.press.push(6); sfx('click', .6); return }
  if (G.kind === 'dungeon' && missMeterTap(p)) return;      /* 子：伤害统计表点一下换页，多了一页「失误」（67_party.js） */
  if (G.kind === 'dungeon' && HUD.meterBox) { const m = HUD.meterBox; if (p.x >= m.x && p.x <= m.x + m.w && p.y >= m.y && p.y <= m.y + m.h) { HUD.meter = ((HUD.meter || 0) + 1) % 3; sfx('click', .6); return } }
  if (hit(HUD.pot, 6)) { I.pot = 1; if (G.player.pot <= 0) toast('没有药水了，回营地找军需官买', 'pot'); else if (G.player.potCd > 0) toast('药水还在冷却', 'pot'); return }
  if (G.kind === 'dungeon' && crewTap(p)) return;      /* 子：不在打的时候点队友的格子：他的小卡、踢人、招人（67_party.js） */
  for (let i = 0; i < G.party.length; i++) { const f = HUD.frames[i]; if (p.x >= f.x - 4 && p.x <= f.x + f.w + 4 && p.y >= f.y - 2 && p.y <= f.y + f.h + 2) { I.ftarget = G.party[i].id; sfx('click', .6); return } }
  /* 摇杆又改回「左边按哪儿哪儿就是摇杆」。为了能点到左边的怪：按下去先看手指底下有没有怪——有就是选它；按住拖开一点才变成摇杆 */
  const left = p.x < LW * .46; let best = null, bd = left ? 44 : 52; for (const u of G.units) if (u.team === 1 && u.alive && !u.reset) { const [X, Y] = W2S(u.x, u.y), big = u.kind === 'boss', d = Math.hypot(p.x - X, p.y - (Y - uz(u) * VIEW.z)) - (big ? u.r : 0); if (d < bd) { bd = d; best = u } }
  if (best) { I.target = best.id; HUD.lastPick = best.id; sfx('click', .5) }
  if (left) { if (best) { PT.set(e.pointerId, { role: 'tap', x: p.x, y: p.y }); try { CV.setPointerCapture(e.pointerId) } catch (er) { } } else startJoy(e.pointerId, p) }
}
function startJoy(id, p) { JOY.on = true; JOY.id = id; JOY.ox = p.x; JOY.oy = p.y; JOY.kx = JOY.ky = 0; HUD.joyTip = 0; PT.set(id, { role: 'joy' }); try { CV.setPointerCapture(id) } catch (er) { } }
function onMove(e) {
  if (!G) return; const r = PT.get(e.pointerId);
  if (r && r.role === 'tap' && !JOY.on) { const p = toLog(e); if (Math.hypot(p.x - r.x, p.y - r.y) > 14) { startJoy(e.pointerId, r); joyMove(p) } return }      // 按在怪身上、又拖开了：还是要走路
  if (!JOY.on || e.pointerId !== JOY.id) return; joyMove(toLog(e));
}
function joyMove(p) {
  let dx = p.x - JOY.ox, dy = p.y - JOY.oy; const l = Math.hypot(dx, dy);
  if (l > JR) { const k = (l - JR) / l; JOY.ox += dx * k; JOY.oy += dy * k; dx -= dx * k; dy -= dy * k }      // 底座跟着手指走：一推就全速，回拉一小段就掉头
  const l2 = Math.hypot(dx, dy); if (l2 > JDEAD) { G.input.mx = dx / l2; G.input.my = dy / l2 } else { G.input.mx = G.input.my = 0 } JOY.kx = dx; JOY.ky = dy;
}
function onUp(e) {
  const r = PT.get(e.pointerId); PT.delete(e.pointerId);
  if (r && r.role === 'btn' && G) { let still = false; for (const v of PT.values()) if (v.role === 'btn' && v.i === r.i) still = true; if (!still) G.input.hold[r.i] = 0 }
  if (JOY.on && e.pointerId === JOY.id) { JOY.on = false; if (G) { G.input.mx = G.input.my = 0 } }
}
function keyInput() { if (JOY.on || !G) return; const x = (KEYS.d || KEYS.arrowright ? 1 : 0) - (KEYS.a || KEYS.arrowleft ? 1 : 0), y = (KEYS.s || KEYS.arrowdown ? 1 : 0) - (KEYS.w || KEYS.arrowup ? 1 : 0), l = Math.hypot(x, y) || 1; G.input.mx = x / l; G.input.my = y / l }
/* —— 自动战斗：一个开关。开着的时候电脑替你出手；摇杆一动就归你，手一松又接回去。野外只在开开关的地方附近打，不会满地图跑 —— */
const AUTO_R = 1100, AUTO_RMAX = 2000;      /* 自动战斗找怪的范围（以开自动的地方为中心）；附近一只能打的都没有时慢慢放大到 AUTO_RMAX */
function autoAnchor() { const P = G.player; if (G.kind !== 'field') return; const O = G.autoOpt || (G.autoOpt = { r: AUTO_R, mobs: null, hold: false }); O.ax = P.x; O.ay = P.y; O.r = AUTO_R }
/* 附近一只能打的怪都没有（被清光了、刚好没刷）：范围一档档放大，找到了就不再放大；重新定点（推摇杆、重开自动）时回到 AUTO_R */
function autoWiden(G, P, O) { if (O.hold || P.combat || O.r >= AUTO_RMAX) return; for (const e of G.units) if (e.team === 1 && e.alive && !e.reset && !e.elite && e.lv <= P.lv + 2 && len2(e.x - O.ax, e.y - O.ay) <= O.r) return; O.r = Math.min(AUTO_RMAX, O.r + 300) }
function setAuto(on) { G.auto = !!on; G.player.pick = 0; if (on) { autoAnchor(); G.autoOpt && (G.autoOpt.stay = false) } }      /* 在营地里按开自动＝要出去打 */
function toggleAuto() { setAuto(!G.auto); SAVE.set.auto = G.auto ? 1 : 0; sfx('click'); toast(G.auto ? (G.kind === 'field' ? '自动战斗：开。就在这附近打，动摇杆随时接手' : '自动战斗：开。动摇杆随时接手') : '自动战斗：关', 'auto'); FX.hint.auto = 0 }
/* —— 场景 —— */
function resetPlay() { HUD.mapBig = false; fxReset(); ACC = 0; PAUSED = false; JOY.on = false; PT.clear(); PEND = null; HUD.ctxOn = null; HUD.track = []; HUD.mark = null; SLOWT = 0 }
function toTitle() { G = null; CH = null; SAVE.cur = -1; buildTitle(); uiShow('title') }
function enterCity() {
  G = null; resetPlay(); const r = idleCalc(CH, Date.now()); saveGame(); buildCity();
  if (r) showIdle(r, () => { saveGame(); buildCity(); uiShow('city') }); else uiShow('city');
}
function syncHero() { if (!G) return; if (G.kind === 'arena') arenaSync(); else if (G.kind === 'bg') bgSync(); else refreshHero(G, charStats(CH)); G.bar = CH.bar; HUD.dotMenu = hasDot(); hudMeta() }
function hudMeta() {
  HUD.xp = CH.lv >= LV_CAP ? null : { fr: CH.xp / xpNeed(CH.lv), thin: CH.day.k === dayKey(Date.now()) && CH.day.xp >= dayXp(CH.lv) }; HUD.dotMenu = hasDot(); if (!G || G.kind !== 'field') return;
  const here = Q => qZone(Q) === ZONE.id;      // 指引只管这张图上的任务
  HUD.track = qTrack(CH, ZONE.id); let m = null; const act = Object.keys(CH.q).map(id => QBY[id]).filter(here), on = act.find(Q => qState(CH, Q) === 'on'), rd = act.find(Q => qState(CH, Q) === 'ready'), av = QUEST.find(Q => here(Q) && qState(CH, Q) === 'avail');
  if (on) m = qWhere(CH, on); else if (rd) m = qWhere(CH, rd); else if (av) m = qWhere(CH, av); HUD.mark = m;
  for (const n of G.npcs) { const qs = qAt(CH, n.id); n.mark = qs.some(q => q.st === 'ready') ? '？' : qs.some(q => q.st === 'avail') ? '！' : qs.length ? '…' : '' }
  const rq = act.find(Q => Q.obj.k === 'relic' && CH.q[Q.id].n < qNeed(Q)), rs = rq && CH.q[rq.id]; G.relics = rq && ZONE.relics ? ZONE.relics.map(([x, y], i) => ({ x, y, i, qid: rq.id, spr: ZONE.relicSpr || '', got: rs.got.indexOf(i) >= 0 })) : null;      // 地上能捡的东西：这张图上正在做的那个「捡」任务
}
function enterField(at, zid) {      // zid：去哪张图；不写就去上次去的那张（等级不够或者没去过，按等级挑）
  zid = zid || (CH.zone && ZONES[CH.zone] && zoneOpen(CH, CH.zone) ? CH.zone : zoneFor(CH)); CH.zone = zid;
  sndInit(); resetPlay(); G = newField(charStats(CH), CH.fac, Date.now() & 0xfffffff, at ? { at, zone: zid } : { zone: zid }); G.bar = CH.bar; hudLayout(); sceneField(CH.fac);
  const cp = G.camp; G.npcs = NPC[CH.fac].filter(n => (n.zone || 'wastes') === ZONE.id).map((n, i) => ({ id: n.id, n: n.n, x: cp[0] + n.dx, y: cp[1] + n.dy, face: PI / 2 + (n.dx > 0 ? .5 : n.dx < 0 ? -.5 : 0), ph: i * 2.3, L: mkLook(n.look, n.race, CH.fac), mark: '' }));
  CAM.x = G.player.x; CAM.y = G.player.y - 40; hudMeta(); HUD.joyTip = 1; setAuto(SAVE.set.auto); uiShow('');
  let seen = false; try { seen = !!localStorage.getItem('kh_tut_field') } catch (e) { } if (!seen) { PAUSED = true; showTut('field', () => { uiShow(''); PAUSED = false; ACC = 0 }) }
}
function afterStage() { if (G.big) return raidAfterStage();      /* 团本大地图（36_raidmap.js） */
  HUD.mBase = {}; for (const u of G.party) HUD.mBase[u.id] = u.dmg;      // 伤害统计：记下进这一关之前打了多少
  if (G.stage.room === 'seal') sceneSeal(); else sceneHall(G.stage.th !== undefined ? G.stage.th : G.stageI); fxReset(); CAM.x = G.player.x; CAM.y = G.player.y - 90; HUD.ctxOn = null; if (G.stage.boss) banner(G.stage.bn || MOB[G.stage.boss].n, '#f0e6d0', 2.4); else banner(G.stage.n, '#d8cfbd', 1.8) }
function enterDungeon(id) {      // id：哪个副本（DUNGEON 的键）；不传就是第一个「星陨遗迹」——野外那扇门走的就是这个
  sndInit(); resetPlay(); G = newDungeon(charStats(CH), DUNGEON[id] ? id : 'ruins', Date.now() & 0xfffffff, { from: raidFrom(CH, id), done: DUNGEON[id] && DUNGEON[id].raid ? raidWeek(CH).done.slice() : [] }); G.bar = CH.bar; hudLayout(); G.ev.length = 0; afterStage(); hudMeta(); HUD.joyTip = 0; setAuto(SAVE.set.auto); uiShow('');
  socialParty(G);      /* 电脑队友换成在线的公会成员（26_social.js），五人本、团本都走这里 */
  crewApply(G);      /* 子：电脑队友按存档里的固定队来，各有名字和水平（67_party.js） */
  let seen = false; try { seen = !!localStorage.getItem('kh_tut_dg') } catch (e) { } if (!seen) { PAUSED = true; showTut('dg', () => { uiShow(''); PAUSED = false; ACC = 0 }) }
}
/* —— 内核报上来的事：杀了怪、过了关、团灭……在这里结算经验、掉落、任务 —— */
function onLevelUp() { syncHero(); const P = G.player; P.hp = P.hpMax; if (CLS[P.cls].res.n !== '怒气') P.res = P.resMax; banner('升到 ' + CH.lv + ' 级！', '#ffd766', 2.6); sfx('levelup'); burst(P.x, P.y, 30, 30, 'gold', 160, 6, .9, 120); ring(P.x, P.y, 10, 160, .6, '255,215,102', 5); const s = levelNote(); if (s) feed(s, '#ffd766'); { const zn = zoneNote(CH); if (zn) feed(zn[0], zn[1]) } }      /* 新地图、副本能进了、满级以后干什么（75_zone2.js） */
function metaEvents() {
  if (G.kind === 'arena') return arenaMeta();      // 竞技场：没有杀怪和掉落，另算（65_arena.js）
  if (G.kind === 'bg') return bgMeta();      /* 战场：占点、击杀、复活、打完，另算（66_bg.js） */
  const P = G.player, dg = G.kind === 'dungeon'; let dirty = false;
  for (const e of G.ev) switch (e.k) {
    case 'kill': {
      const r = onKill(CH, e, dg), nm = MOB[e.mob].n.split(' · ').pop(); dirty = true;
      if (!dg) feed(nm + (r.xp ? '　经验 +' + r.xp + (r.thin ? '（今天的足额经验拿满了）' : '') : '') + '　金币 +' + r.gold, r.thin ? '#a89f8c' : '#c8b8f0'); else if (e.boss) feed(nm + '　金币 +' + r.gold, '#e8c860');
      for (const id of r.items) { const up = isUp(CH, id); feed('得到 【' + ITEM[id].n + '】' + (up ? ' ↑ 比身上的好' : ''), QCOL[ITEM[id].q]); sfx('loot', .8) }
      for (const q of r.q) { feed(q.Q.n + (q.need > 1 ? ' ' + q.n + ' / ' + q.need : '') + (q.done ? '　做完了，回去交' : ''), q.done ? '#7fe08a' : '#f0e2b8'); if (q.done) sfx('quest') }
      if (r.up) onLevelUp();
    } break;
    case 'respawn': toast('回到营地了。脱战几秒会自己回血'); CAM.x = P.x; CAM.y = P.y; break;
    case 'stage': afterStage(); break;
    case 'clear': dirty = true; if (e.boss && !e.last) PEND = { t: 1.8, fn: () => showRoll(e.boss, () => { PAUSED = false; ACC = 0; uiShow('') }) }; break;
    case 'wipe': PEND = { t: 1.6, fn: showWipe }; break;
  }
  if (P.pot !== CH.pot) CH.pot = P.pot;
  if (dirty) { hudMeta(); SAVET = Math.min(SAVET, 1) }
}
/* 每隔一小会儿看一眼：旁边有没有能对话的人、遗迹的门、地上的遗物；副本里这一关清完了没有 */
function slowTick() {
  const P = G.player; HUD.ctxOn = null; if (!P.alive) return;
  if (G.big) { raidCtx(); return }      /* 团本大地图：附近有怪就出「开怪」 */
  if (G.kind === 'field' && G.auto) { const O = G.autoOpt; if (G.manual) autoAnchor(); const inCamp = len2(P.x - G.camp[0], P.y - G.camp[1]) < 340; if (G.manual && inCamp) O.stay = true; if (!inCamp) O.stay = false; O.hold = inCamp && O.stay; autoWiden(G, P, O); O.mobs = []; for (const id in CH.q) { const o = QBY[id].obj, s = CH.q[id]; if ((o.k === 'kill' || o.k === 'collect') && s.n < qNeed(QBY[id])) for (const m of o.mobs) O.mobs.push(m) } }
  if (G.kind === 'field') {
    for (const n of G.npcs) if (len2(P.x - n.x, P.y - n.y) < 74) { HUD.ctxOn = { s: '对话 · ' + n.n, fn: () => openNpc(n) }; break }
    const gd = ZONE.gate ? len2(P.x - ZONE.gate[0], P.y - ZONE.gate[1]) : 1e9;
    fieldSpots(P);      // 「探路」任务：走到地方就算（75_zone2.js）
    fieldGate(P);      /* 别的图的副本门：青岚泽的古祭坛 → 凶水泽，幽都山的幽都之门（75_zone2.js） */
    if (gd < 170 && (ZONE.dg || 'ruins') === 'ruins') { const b = qBump(CH, 'q11'); if (b) { feed('找到了遗迹的门　回去告诉队长', '#7fe08a'); sfx('quest'); hudMeta() } if (!HUD.ctxOn) HUD.ctxOn = CH.lv >= 8 ? { s: '进入 星陨遗迹' + (CH.lv < 10 ? '（建议 10 级）' : ''), fn: () => { saveGame(); enterDungeon() } } : { s: '星陨遗迹 · 8 级才能进', fn: () => toast('这是五人副本，8 级才能进，建议 10 级') } }
    if (G.relics) for (const q of G.relics) if (!q.got && len2(P.x - q.x, P.y - q.y) < 36) { q.got = true; CH.q[q.qid].got.push(q.i); const b = qBump(CH, q.qid); sfx('loot'); burst(q.x, q.y, 10, 12, 'gold', 90, 5, .6, 80); if (b) feed(QBY[q.qid].obj.item + ' ' + b.n + ' / ' + b.need + (b.done ? '　做完了，回去交' : ''), b.done ? '#7fe08a' : '#f0e2b8'); hudMeta(); break }
  } else if (G.cleared && G.state === 'play' && !PEND) {
    // 开着自动：打完一关等 3 秒自己往下走；这 3 秒里动一下摇杆就不走了，等你点
    const go = () => { AUTO_GO = 0; nextStage(G); G.ev.length = 0; afterStage() };
    if (G.auto && !G.manual && AUTO_GO >= 0) { AUTO_GO += .2; if (AUTO_GO >= 3) { go(); return } } else if (G.auto && G.manual) AUTO_GO = -1; else if (!G.auto) AUTO_GO = 0;
    HUD.ctxOn = { s: '继续前进' + (G.auto && AUTO_GO > 0 ? ' ' + Math.ceil(3 - AUTO_GO) : ''), fn: go };
  } else AUTO_GO = 0;
}
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (now - LAST) / 1000 || 0); LAST = now; FDT = dt; NOW += dt;
  if (!G) { paintCity(CX, CH ? CH.fac : 'seal', NOW, SCREEN === 'city' || SCREEN === 'menu' || SCREEN === 'npc' || SCREEN === 'pop' ? CH : null); if (SCREEN !== 'city') { CX.fillStyle = SCREEN === 'title' || SCREEN === 'create' ? 'rgba(8,7,6,.74)' : 'rgba(8,7,6,.6)'; CX.fillRect(0, 0, LW, LH) } return }
  const on = live();
  if (on) {
    ACC += dt; let n = 0;
    while (ACC >= TICK && n++ < 6) { keyInput(); tickG(G); metaEvents(); drainEvents(G); ACC -= TICK; if (G.state === 'done' && !PEND) { PEND = { t: 0, fn: () => { const b = G.stage.boss; showRoll(b, showResult) } }; break } if (!live()) break }
    if (n >= 6) ACC = 0;
    SLOWT -= dt; if (SLOWT <= 0 && G) { SLOWT = .2; slowTick() }
    SAVET -= dt; if (SAVET <= 0) { SAVET = 20; saveGame() }
    if (PEND && G) { PEND.t -= dt; if (PEND.t <= 0) { const f = PEND.fn; PEND = null; f() } }
    PERF.ema += (dt * 1000 - PERF.ema) * .03; if (PERF.ema > 27) { if (++PERF.bad > 180 && !FX.low) { FX.low = true; resize() } } else PERF.bad = Math.max(0, PERF.bad - 2);
  }
  if (!G) return;
  render(G, on ? ACC / TICK : 1); drawHud(CX, G);
  drawChatHud(CX, G);      /* 左边一条很淡的最新消息（66_social.js） */
  if (SCREEN !== 'play') { CX.fillStyle = 'rgba(8,7,6,.66)'; CX.fillRect(0, 0, LW, LH) }
}
function boot() {
  CV = $('#cv'); CX = CV.getContext('2d'); loadGame(); CH = null; SND_ON = SAVE.set.snd !== 0; FX.low = !!SAVE.set.low; initGlow(); bakeVignette(); resize(); SEL = Math.max(0, SAVE.cur); buildTitle(); uiShow('title');
  // 手指按在画面上弹出一页时，同一下点击别落到新页面的按钮上（不然刚打开就被关掉）
  document.addEventListener('click', e => { if (performance.now() - UI_T < 140) { e.stopPropagation(); e.preventDefault() } }, true); CV.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  CV.addEventListener('pointerdown', onDown); CV.addEventListener('pointermove', onMove); CV.addEventListener('pointerup', onUp); CV.addEventListener('pointercancel', onUp); CV.addEventListener('lostpointercapture', e => { if (JOY.on && e.pointerId === JOY.id) onUp(e) });
  window.addEventListener('keydown', e => { if (e.target && e.target.tagName === 'INPUT') return; const k = e.key.toLowerCase(); if (KEYS[k]) return; KEYS[k] = 1; if (k in SKEY && live()) press(SKEY[k]); if (k === 'tab' && live()) { G.input.cycle = 1; e.preventDefault() } if (k === 'q' && live()) G.input.pot = 1; if (k === 'r' && live()) toggleAuto(); if ((k === 'f' || k === ' ') && live() && HUD.ctxOn) { HUD.ctxOn.fn(); e.preventDefault() } if (k === 'escape' || k === 'b') { if (SCREEN === 'menu') closeMenu(); else if (SCREEN === 'npc') closeNpc(); else if (live() || SCREEN === 'city') openMenu() } });
  window.addEventListener('keyup', e => { const k = e.key.toLowerCase(); KEYS[k] = 0; if (k in SKEY && G) G.input.hold[SKEY[k]] = 0 });
  $('#tgo').onclick = () => { sndInit(); sfx('click'); if (pickChar(SEL)) enterCity() };
  $('#tdel').onclick = () => { sfx('click'); if (DEL_ARM !== SEL + 1) { DEL_ARM = SEL + 1; $('#tdel').textContent = '真的删？再点一次'; return } delChar(SEL); buildTitle() };
  $('#cback').onclick = () => { sfx('click'); buildTitle(); uiShow('title') }; $('#crand').onclick = () => { sfx('click'); $('#cname').value = NAMES[Math.floor(Math.random() * NAMES.length)] };
  $('#cok').onclick = () => { sndInit(); const nm = ($('#cname').value || '').trim().slice(0, 6) || NAMES[0], ch = NEW.tlv ? testCharAt(NEW.fac, NEW.race, NEW.cls, NEW.tlv) : newChar(NEW.fac, NEW.race, NEW.cls, nm); if (NEW.tlv) ch.name = nm; if (!addChar(ch)) return; sfx('quest'); SEL = SAVE.cur; enterCity() };
  $('#sp-gate').onclick = () => { sfx('click'); leaveCity() };      // 能去的图不止一张就先选（75_zone2.js）
  $('#sp-dg').onclick = () => { if (dgOpen()) { sfx('open'); openDgPick() } else { sfx('fail'); $('#sp-dg').querySelector('small').textContent = CH.qd.q11 ? '8 级以后能进，建议 10 级' : '做任务做到「遗迹的门」就能进' } };
  $('#sp-shop').onclick = () => { NPC_ON = { id: 'vendor', n: CH.fac === 'seal' ? '城里的商人' : '营里的货郎' }; buildNpc(''); uiShow('npc'); sfx('open') };
  $('#mx').onclick = () => { sfx('click'); closeMenu() }; $('#nclose').onclick = () => { sfx('click'); closeNpc() };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { saveGame(); if (live()) openMenu('set') } else if (CH) { if (!G) { if (SCREEN === 'city') enterCity() } else { const r = idleCalc(CH, Date.now()); if (r) { const back = SCREEN; showIdle(r, () => { saveGame(); syncHero(); if (back === 'menu') { buildMenu(); uiShow('menu') } else { PAUSED = false; ACC = 0; uiShow('') } }) } } } });
  window.addEventListener('pagehide', () => saveGame());
  let rt = 0; const rz = () => { clearTimeout(rt); rt = setTimeout(() => { resize(); if (SCREEN === 'city') buildCity() }, 80) }; window.addEventListener('resize', rz); window.addEventListener('orientationchange', rz);
  document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('pointerdown', () => sndInit(), { once: true });
  csInit();      /* 云存档：选角色页的按钮、切后台补传、开游戏几秒后对一下云上（68_cloud.js，寅） */
  $('#load').remove(); LAST = performance.now(); requestAnimationFrame(frame);
}
/* 调试口：__dbg.mk('mage','elf','star',1) 建一个角色（最后一个参数 1 = 10 级试玩）并进主城；field() 出城（照旧去陨星荒原）；zone('marsh') 去青岚泽；mkLv('mage','human','seal',15) 建一个 15 级的试玩角色；dg() 进副本；auto(1) 让电脑替你打；ff(60) 快进 60 秒 */
window.__dbg = {
  get G() { return G }, get CH() { return CH }, get S() { return { SCREEN, PAUSED, LW, LH, ROT, low: FX.low, kind: G ? G.kind : '', ctx: HUD.ctxOn ? HUD.ctxOn.s : '' } },
  mk(cls, race, fac, test) { for (const k of ['field', 'dg']) try { localStorage.setItem('kh_tut_' + k, '1') } catch (e) { } const ch = test ? testChar(fac || 'seal', race || 'human', cls || 'mage') : newChar(fac || 'seal', race || 'human', cls || 'mage', '测试'); SAVE.chars = SAVE.chars.filter(c => c.name !== ch.name); addChar(ch); enterCity(); return ch.name },
  field(x, y, zid) { enterField(x === undefined || x === null ? null : [x, y], zid || 'wastes') }, zone(id) { enterField(null, id) }, dg(id) { enterDungeon(id) }, city() { enterCity() }, auto(on) { setAuto(on); if (on && G.kind === 'field') G.autoOpt.r = 1e6 }, pause(on) { PAUSED = !!on }, low(on) { FX.low = !!on; resize() },
  ff(sec) { const n = Math.round(sec / TICK); for (let i = 0; i < n && G && G.state !== 'done' && G.state !== 'wipe'; i++) { tickG(G); metaEvents(); G.ev.length = 0; if (G.kind === 'dungeon' && G.cleared && G.state === 'play') { if (PEND) PEND = null; nextStage(G); G.ev.length = 0; afterStage() } } PEND = null; return G ? G.state + ' t=' + G.t.toFixed(0) + (G.kind === 'dungeon' ? ' 关' + (G.stageI + 1) : '') + ' ' + G.party.map(u => u.cls[0] + Math.round(u.hp / u.hpMax * 100)).join(' ') + ' lv' + CH.lv : '' },
  raid(lv) { CH.lv = lv || 40; CH.xp = 0; enterDungeon('youdu') },      /* 进团本（试玩角色先把等级拨到 40） */
  tp(x, y) { const P = G.player; P.x = P.px = x; P.y = P.py = y; CAM.x = x; CAM.y = y }, lv(n) { CH.lv = n; CH.xp = 0; syncHero() }, give(id) { addItem2(CH, id) }, stage(i) { G.stageI = i - 1; nextStage(G); G.ev.length = 0; afterStage() },
};
if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot);
