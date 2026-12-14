/* ================= 启动、主循环、操作 ================= */
let G = null, ACC = 0, LAST = 0, ROT = false, CSSW = 0, CSSH = 0, PAUSED = false, CAMFIX = null;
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
function press(i) { if (!G || G.state !== 'fight') return; G.input.press.push(i); G.input.hold[i] = 1; HUD.down[i] = NOW }
function onDown(e) {
  e.preventDefault(); sndInit(); if (!G || SCREEN !== 'fight' || PAUSED) return; const p = toLog(e), I = G.input;
  if (Math.hypot(p.x - HUD.pause.x, p.y - HUD.pause.y) <= HUD.pause.r + 10) { openPause(); return }
  for (let i = 0; i < 6; i++) { const b = HUD.btn[i]; if (Math.hypot(p.x - b.x, p.y - b.y) <= b.r + 5) { press(i); PT.set(e.pointerId, { role: 'btn', i }); return } }
  if (Math.hypot(p.x - HUD.cyc.x, p.y - HUD.cyc.y) <= HUD.cyc.r + 6) { I.cycle = 1; sfx('click', .6); return }
  for (let i = 0; i < HUD.frames.length; i++) { const f = HUD.frames[i]; if (p.x >= f.x - 4 && p.x <= f.x + f.w + 4 && p.y >= f.y - 2 && p.y <= f.y + f.h + 2) { I.ftarget = G.party[i].id; sfx('click', .6); return } }
  if (p.x < LW * .46) { JOY.on = true; JOY.id = e.pointerId; JOY.ox = p.x; JOY.oy = p.y; JOY.kx = JOY.ky = 0; PT.set(e.pointerId, { role: 'joy' }); try { CV.setPointerCapture(e.pointerId) } catch (er) { } return }      // 后按的手指说了算
  let best = null, bd = 52; for (const u of G.units) if (u.team === 1 && u.alive) { const [X, Y] = W2S(u.x, u.y), d = Math.hypot(p.x - X, p.y - (Y - (u.kind === 'boss' ? 70 : 18) * VIEW.z)) - (u.kind === 'boss' ? 46 : 0); if (d < bd) { bd = d; best = u } }
  if (best) { I.target = best.id; sfx('click', .5) }
}
function onMove(e) {
  if (!JOY.on || e.pointerId !== JOY.id || !G) return; const p = toLog(e); let dx = p.x - JOY.ox, dy = p.y - JOY.oy; const l = Math.hypot(dx, dy);
  if (l > JR) { const k = (l - JR) / l; JOY.ox += dx * k; JOY.oy += dy * k; dx -= dx * k; dy -= dy * k }      // 底座跟着手指走：一推就全速，回拉一小段就掉头
  const l2 = Math.hypot(dx, dy); if (l2 > JDEAD) { G.input.mx = dx / l2; G.input.my = dy / l2 } else { G.input.mx = G.input.my = 0 } JOY.kx = dx; JOY.ky = dy;
}
function onUp(e) {
  const r = PT.get(e.pointerId); PT.delete(e.pointerId);
  if (r && r.role === 'btn' && G) { let still = false; for (const v of PT.values()) if (v.role === 'btn' && v.i === r.i) still = true; if (!still) G.input.hold[r.i] = 0 }
  if (JOY.on && e.pointerId === JOY.id) { JOY.on = false; if (G) { G.input.mx = G.input.my = 0 } }
}
function keyInput() { if (JOY.on || !G) return; const x = (KEYS.d || KEYS.arrowright ? 1 : 0) - (KEYS.a || KEYS.arrowleft ? 1 : 0), y = (KEYS.s || KEYS.arrowdown ? 1 : 0) - (KEYS.w || KEYS.arrowup ? 1 : 0), l = Math.hypot(x, y) || 1; G.input.mx = x / l; G.input.my = y / l }
function titleScene() { G = newFight(PICK, 7); G.opts.noev = true; fxReset(); CAMFIX = { x: 0, y: 150 }; CAM.x = 0; CAM.y = 150 }
function startFight(cls, seed) {
  sndInit(); PICK = cls; G = newFight(cls, seed === undefined ? (Date.now() & 0xfffffff) : seed); fxReset(); CAMFIX = null; CAM.x = G.player.x; CAM.y = G.player.y - 60; ACC = 0; PAUSED = false; JOY.on = false; PT.clear();
  let seen = false; try { seen = !!localStorage.getItem('kh_tut_' + cls) } catch (e) { }
  if (seen) uiShow(''); else { PAUSED = true; showTut(cls, () => { uiShow(''); PAUSED = false; ACC = 0 }) }
}
function openPause() { if (SCREEN !== 'fight' || !G || G.state === 'done') return; PAUSED = true; JOY.on = false; if (G) { G.input.mx = G.input.my = 0; G.input.hold.fill(0) } sfx('click'); $('#psnd').textContent = '声音：' + (SND_ON ? '开' : '关'); uiShow('pause') }
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (now - LAST) / 1000 || 0); LAST = now; FDT = dt; NOW += dt; if (!G) return;
  const live = SCREEN === 'fight' && !PAUSED;
  if (live) {
    ACC += dt; let n = 0;
    while (ACC >= TICK && n++ < 6) { keyInput(); tickFight(G); drainEvents(G); ACC -= TICK; if (G.state === 'done') { showResult(G); break } }
    if (n >= 6) ACC = 0;
    PERF.ema += (dt * 1000 - PERF.ema) * .03; if (PERF.ema > 27) { if (++PERF.bad > 180 && !FX.low) { FX.low = true; resize() } } else PERF.bad = Math.max(0, PERF.bad - 2);
  }
  if (CAMFIX) { CAM.x = CAMFIX.x + Math.sin(NOW * .12) * 40; CAM.y = CAMFIX.y }
  render(G, live ? ACC / TICK : 1);
  if (SCREEN === 'fight' || SCREEN === 'pause' || SCREEN === 'tut') drawHud(CX, G);
  if (SCREEN !== 'fight') { CX.fillStyle = SCREEN === 'title' ? 'rgba(8,7,6,.62)' : 'rgba(8,7,6,.7)'; CX.fillRect(0, 0, LW, LH) }
}
function boot() {
  CV = $('#cv'); CX = CV.getContext('2d'); initGlow(); bakeVignette(); bakeScene(Math.min(window.devicePixelRatio || 1, 2.5)); resize(); buildTitle(); pick('warrior'); pick('mage'); titleScene(); uiShow('title');
  CV.addEventListener('pointerdown', onDown); CV.addEventListener('pointermove', onMove); CV.addEventListener('pointerup', onUp); CV.addEventListener('pointercancel', onUp); CV.addEventListener('lostpointercapture', e => { if (JOY.on && e.pointerId === JOY.id) onUp(e) });
  window.addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (KEYS[k]) return; KEYS[k] = 1; if (k in SKEY && SCREEN === 'fight' && !PAUSED) press(SKEY[k]); if (k === 'tab' && G) { G.input.cycle = 1; e.preventDefault() } if (k === 'escape' || k === 'p') { if (SCREEN === 'pause') $('#pgo').click(); else openPause() } });
  window.addEventListener('keyup', e => { const k = e.key.toLowerCase(); KEYS[k] = 0; if (k in SKEY && G) G.input.hold[SKEY[k]] = 0 });
  $('#go').addEventListener('click', () => { sndInit(); sfx('click'); startFight(PICK) });
  $('#pgo').addEventListener('click', () => { sfx('click'); uiShow(''); PAUSED = false; ACC = 0 });
  $('#pre').addEventListener('click', () => { sfx('click'); startFight(PICK) });
  $('#pback').addEventListener('click', () => { sfx('click'); titleScene(); uiShow('title') });
  $('#psnd').addEventListener('click', () => { SND_ON = !SND_ON; $('#psnd').textContent = '声音：' + (SND_ON ? '开' : '关'); sfx('click') });
  $('#ptut').addEventListener('click', () => { sfx('click'); showTut(PICK, () => uiShow('pause')) });
  $('#ragain').addEventListener('click', () => { sfx('click'); startFight(PICK) });
  $('#rback').addEventListener('click', () => { sfx('click'); titleScene(); uiShow('title') });
  document.addEventListener('visibilitychange', () => { if (document.hidden && SCREEN === 'fight' && !PAUSED) openPause() });
  let rt = 0; const rz = () => { clearTimeout(rt); rt = setTimeout(resize, 80) }; window.addEventListener('resize', rz); window.addEventListener('orientationchange', rz);
  document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('pointerdown', () => sndInit(), { once: true });
  $('#load').remove(); LAST = performance.now(); requestAnimationFrame(frame);
}
/* 调试口：__dbg.start('mage', 1) 开一局；__dbg.auto(1) 让电脑替你打；__dbg.ff(60) 快进 60 秒；__dbg.shot() 定格 */
window.__dbg = {
  get G() { return G }, start(cls, seed) { try { localStorage.setItem('kh_tut_' + (cls || 'mage'), '1') } catch (e) { } startFight(cls || 'mage', seed === undefined ? 1 : seed) }, auto(on) { G.auto = !!on },
  ff(sec) { const n = Math.round(sec / TICK); for (let i = 0; i < n && G.state !== 'done'; i++) { tickFight(G); G.ev.length = 0 } return G.state + ' t=' + G.t.toFixed(1) + ' boss=' + Math.round(G.boss.hp / G.boss.hpMax * 100) + '% ' + G.party.map(u => u.cls[0] + Math.round(u.hp / u.hpMax * 100)).join(' ') },
  pause(on) { PAUSED = !!on }, low(on) { FX.low = !!on; resize() }, get S() { return { SCREEN, PAUSED, LW, LH, ROT, low: FX.low } },
};
if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot);
