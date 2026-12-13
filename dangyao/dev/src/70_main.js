/* ================= 启动、主循环、操作 ================= */
let RUNNING = false, LASTT = 0;
const STG_MUS = ['s1', 's2', 's3', 's4', 's5', 's2', 's4', 's5', 's3', 's1'];      // 新加的五座山先借前面的曲子：昆仑借邽山、大泽借东海、令丘借不周、幽都借钩吾、北冥借青丘
HOOK.sfx = (n, a) => { if (n === 'hurt') HITFLASH = 1; sfx(n, a) };
HOOK.shake = n => { SHAKE = Math.max(SHAKE, n * DPR * 1.3) };
const JUICE = { slow: 0 };            // 慢镜头：首领倒下、觉醒、化身的一瞬
HOOK.banner = (t, k) => { if (!RUNNING || (G.state !== 'play' && G.state !== 'waveEnd')) { if (k === 1 && G && G.state === 'shop') toast(t); return } if (k === 2) JUICE.slow = Math.max(JUICE.slow, G.state === 'waveEnd' ? .3 : .12); banner(t, k) };
HOOK.onStep = onStep;
HOOK.onWarn = i => musPre(i === 2 ? 'final' : 'boss');
HOOK.onEnd = win => setTimeout(() => showResult(win), win ? 500 : 900);
HOOK.onBoss = (b, alive) => { if (alive) musGo(b.final ? 'final' : 'boss'); else { JUICE.slow = b.final ? 1.5 : b.dead ? .45 : 0; if (!b.final) musGo(STG_MUS[G.stageIdx]) } };
HOOK.onWave = w => { if (!RUNNING) return; STEPK = ''; scr(''); popsOff(); $('#hud').classList.remove('hide'); resizeCanvas(); HUDS.wave = 0; hudUpdate(); const af = G.aff; if (w > 1) banner((G.endless ? '无尽 · ' : '') + '第' + cnNum(w) + '波' + (af ? ' · ' + af.n : ''), 3); if (af) setTimeout(() => { if (G && G.aff === af && G.state === 'play') banner(af.d, 0) }, 500); if (!G.boss) musGo(bossAt(w) === undefined ? STG_MUS[G.stageIdx] : '') };      // 凶兽那几波：集市的曲子先停，等它现身再起首领曲
function startRun(hero, stage, diff, av, sw) {
  sndInit(); RUNNING = false; newRun(hero, stage, diff, av, SV.beasts.slice(), sw); const ST = STAGES[stage], hl = !!DIFFS[diff].hell; bakeGround(ST.id, hl); for (const id of ST.roster) { bakeMonster(id, hl); if (ENEMIES[id].split) bakeMonster(ENEMIES[id].split, hl) } for (const bid of ST.bosses) for (const b of BOSSES[bid].pats) if (b[0] === 'summon') bakeMonster(b[1].type, hl);
  scr(''); popsOff(); $('#hud').classList.remove('hide'); MENU.prep = false; RUNNING = true; JUICE.slow = 0; resizeCanvas(); hudReset(); hudUpdate(); musGo(STG_MUS[stage]); musPre('boss'); banner(ST.n + ' · ' + ST.sub, 3); setTimeout(() => { if (G && G.wave === 1 && G.state === 'play') banner('撑过十五波，诛杀山主', 0) }, 2300);
}
/* 摇杆：屏幕上任意位置按住拖。推出一点点就是全速；底座紧跟手指，掉头只要回拉一小段；后按的手指说了算 */
const JOY = { on: false, id: -1, ox: 0, oy: 0, rx: 0, ry: 0, kx: 0, ky: 0, dirty: false }, KEYS = {}, JR = 26, JDEAD = 5;
function joyStart(e) {
  if (!RUNNING || !G || G.state !== 'play') return; sndInit(); const r = $('#app').getBoundingClientRect();
  JOY.on = true; JOY.id = e.pointerId; JOY.rx = r.left; JOY.ry = r.top; JOY.ox = e.clientX - r.left; JOY.oy = e.clientY - r.top; JOY.kx = JOY.ky = 0; JOY.dirty = true;
  $('#joy').style.display = 'block'; try { CV.setPointerCapture(e.pointerId) } catch (er) { }
}
function joyMove(e) {
  if (!JOY.on || e.pointerId !== JOY.id || !G) return;
  let dx = e.clientX - JOY.rx - JOY.ox, dy = e.clientY - JOY.ry - JOY.oy; const l = Math.hypot(dx, dy);
  if (l > JR) { const k = (l - JR) / l; JOY.ox += dx * k; JOY.oy += dy * k; dx -= dx * k; dy -= dy * k }
  const l2 = Math.hypot(dx, dy); if (G.state === 'play') { if (l2 > JDEAD) { G.input.x = dx / l2; G.input.y = dy / l2 } else { G.input.x = 0; G.input.y = 0 } }
  JOY.kx = dx; JOY.ky = dy; JOY.dirty = true;
}
function joyEnd(e) { if (e && e.pointerId !== JOY.id) return; JOY.on = false; if (G) { G.input.x = 0; G.input.y = 0 } $('#joy').style.display = 'none' }
function joyDraw() { JOY.dirty = false; const j = $('#joy'); j.style.transform = `translate(${JOY.ox}px,${JOY.oy}px)`; j.firstElementChild.style.transform = `translate(${JOY.kx}px,${JOY.ky}px)` }
function keyInput() { const x = (KEYS.d || KEYS.arrowright ? 1 : 0) - (KEYS.a || KEYS.arrowleft ? 1 : 0), y = (KEYS.s || KEYS.arrowdown ? 1 : 0) - (KEYS.w || KEYS.arrowup ? 1 : 0); if (!JOY.on && G && G.state === 'play') { const l = Math.hypot(x, y) || 1; G.input.x = x / l; G.input.y = y / l } }
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - LASTT) / 1000); LASTT = now; if (JOY.dirty) joyDraw();
  if (RUNNING && G && G.state === 'play' && dt < .05) { PERF.ema += (dt * 1000 - PERF.ema) * .03; if (PERF.ema > 27) { if (++PERF.bad > 150 && PERF.q < 2) { PERF.q++; PERF.bad = 0; PERF.ema = 16; OPT.fxLow = true; resizeCanvas() } } else PERF.bad = Math.max(0, PERF.bad - 2) }
  if (RUNNING && G) { const live = s => s === 'play' || s === 'waveEnd'; if (live(G.state)) { let rem = dt; if (JUICE.slow > 0) { JUICE.slow -= dt; rem *= .28 } while (rem > 1e-4) { const st = Math.min(rem, 1 / 45); update(st); rem -= st; if (!live(G.state)) break } if (live(G.state)) hudUpdate() } if (G.state !== 'shop') render(now) }
  else if (MENU.prep) drawHeroPreview(now);
}
function boot() {
  CV = $('#cv'); CX = CV.getContext('2d'); saveLoad(); bakeAll(); $('#app').style.setProperty('--gem', 'url(' + gemIcon() + ')'); buildTitle(); resizeCanvas(); openTitle();
  CV.addEventListener('pointerdown', joyStart); CV.addEventListener('pointermove', joyMove); CV.addEventListener('pointerup', joyEnd); CV.addEventListener('pointercancel', joyEnd); CV.addEventListener('lostpointercapture', joyEnd);
  $('#ultBtn').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); sndInit(); if (G && useUlt()) hudUpdate(); joyStart(e) });
  $('#pauseBtn').addEventListener('click', () => { click(); openPause() });
  window.addEventListener('keydown', e => { const k = e.key.toLowerCase(); KEYS[k] = 1; if (k === ' ' && G) { useUlt(); e.preventDefault() } if (k === 'escape') openPause(); keyInput() }); window.addEventListener('keyup', e => { KEYS[e.key.toLowerCase()] = 0; keyInput() });
  document.addEventListener('visibilitychange', () => { if (document.hidden && RUNNING) openPause() });
  let rt = 0; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { resizeCanvas(); const cv = $('#s-title canvas'); if (cv && $('#s-title').classList.contains('on')) paintTitle(cv) }, 120) });
  document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('pointerdown', () => sndInit(), { once: true });
  $('#load').remove(); requestAnimationFrame(frame); cloudInit();
}
/* 调试用：__dbg.start('houyi',0,0,'bo'); __dbg.auto(3) 让机器人替你打三波（连集市一起逛） */
function dbgBot(st) {
  let fx = 0, fy = 0, near = 0; forNear(G.px, G.py, 75, (e, d2) => { const d = Math.sqrt(d2) || 1, w = (e.boss ? 3 : 1) * Math.pow(Math.max(0, 1 - (d - e.r) / 75), 2) * 3; fx += (G.px - e.x) / d * w; fy += (G.py - e.y) / d * w; near++ });
  for (const b of G.eb) { const dx = G.px - b.x, dy = G.py - b.y, d = Math.hypot(dx, dy); if (d < 70) { fx += dx / d * 4 * (1 - d / 70); fy += dy / d * 4 * (1 - d / 70) } } for (const z of G.ez) { const dx = G.px - z.x, dy = G.py - z.y, d = Math.hypot(dx, dy) || 1; if (d < z.r + 26) { fx += dx / d * 6; fy += dy / d * 6 } }
  const ex = ARENA.hw - Math.abs(G.px), ey = ARENA.hh - Math.abs(G.py); if (ex < 70) fx -= Math.sign(G.px) * (1 - ex / 70) * 4; if (ey < 70) fy -= Math.sign(G.py) * (1 - ey / 70) * 4;
  if (G.gems.length) { const g = G.gems[0], d = Math.hypot(g.x - G.px, g.y - G.py) || 1; fx += (g.x - G.px) / d; fy += (g.y - G.py) / d } st.a = (st.a || 0) + .004; fx += Math.cos(st.a) * .3; fy += Math.sin(st.a) * .3; const l = Math.hypot(fx, fy) || 1; G.input.x = fx / l; G.input.y = fy / l; if (G.ult.c >= G.ult.need && (near > 8 || G.boss)) useUlt();
}
function dbgShop() { let m = true; while (m) { m = false; for (let i = 0; i < G.weapons.length; i++) if (canMerge(i)) { merge(i); m = true; break } } for (let r = 0; r < 8; r++) { const i = G.shop.findIndex(g => canBuy(g)); if (i < 0) break; buy(i) } }
window.__dbg = {
  start(h = 'houyi', s = 0, d = 0, a = 'bo', w) { startRun(h, s, d, a, w) }, get G() { return G }, get SV() { return SV }, unlockAll() { SV.heroes = H_KEYS.slice(); SV.beasts = W_KEYS.slice(); SV.avatars = A_KEYS.slice(); for (const s of STAGES) SV.clear[s.id] = 3; saveStore() },
  // 快进：打到第 toWave 波开头（或进到那一波之前的集市，stopAt='shop'/'loot'/'sigup'），secInto 再往里打几秒；pick 是升阶二选一挑哪条（0/1，不给就随机）
  auto(toWave, stopAt, secInto = 0, pick) {
    const st = { pick }, hk = [HOOK.onStep, HOOK.sfx, HOOK.onWave, HOOK.banner]; HOOK.onStep = HOOK.sfx = HOOK.onWave = HOOK.banner = () => { }; G.nofx = true; let guard = 0, done = false;
    while (!done && guard++ < 2e6) {
      const s = G.state; if (s === 'dead' || s === 'win') break;
      if ((G.wave === toWave - 1 || stopAt === 'sigup') && stopAt && s === stopAt) break;
      if (G.wave >= toWave && s === 'play' && G.wt >= secInto) break;
      if (s === 'sigup') sigPick(st.pick === undefined ? (rnd() < .5 ? 0 : 1) : st.pick); else if (s === 'loot') { if (G.crate) crateTake(true); else choose(0) } else if (s === 'shop') { dbgShop(); nextWave() } else { if (s === 'play') dbgBot(st); update(1 / 30) }
    }
    G.nofx = false;[HOOK.onStep, HOOK.sfx, HOOK.onWave, HOOK.banner] = hk; G.input.x = G.input.y = 0;
    if (G.state === 'play' || G.state === 'waveEnd') { HOOK.onWave(G.wave); for (let i = 0; i < 20 && G.state === 'play'; i++) update(1 / 60); hudUpdate() } else if (G.state === 'shop' || G.state === 'loot' || G.state === 'sigup') onStep(G.state);
    return G.state + ' wave=' + G.wave + ' wt=' + G.wt.toFixed(0) + ' lv=' + G.lvl + ' k=' + G.kills + ' n=' + G.enemies.length + ' gold=' + G.gold;
  },
  give(id, tier = 0) { if (G.weapons.length < 9) G.weapons.push(mkW(id, tier)); rebuild(); hudUpdate() }, item(id, n = 1) { for (let i = 0; i < n; i++) addItem(id); hudUpdate() }, gold(n) { G.gold += n; hudUpdate() },
};
if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot);
