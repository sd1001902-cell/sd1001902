/* ================= 战斗画面（回合制） ================= */
const FIGHT = (() => {
  let B = null, raf = 0, cv, g, W = 360, H = 640, k = 1, dpr = 1, ctx = null, kind = 'nan';
  let V = [], FT = [], PJ = [], EF = [], Q = [], clock = 0, stepEnd = 0, banner = null, shake = 0, done = false, waitShown = false, selT = -1, last = 0, combo = null;
  const RANGED = { jufu: 'stone', bifang: 'fire', jiuwei: 'fox', guanguan: 'wave', lushu: 'wave', manman: 'wave', fenghuang: 'fire2', huashe: 'wave', jingwei: 'stone', dijiang: 'wave' };
  const spd = () => S.set.spd || 1;
  function pos(u) {
    const mid = H * .6, dy = Math.min(108, H * .13);
    if (u.side === 1 && B.units.some(v => v.side === 1 && v.boss)) {
      if (u.boss) return [240, mid + 10];
      return [[0, 0], [322, mid - dy * 1.05], [336, mid - dy * .3], [322, mid + dy * .45], [302, mid + dy * 1.2]][u.slot] || [330, mid];
    }
    const x = u.slot < 2 ? 130 : 48, y = u.slot < 2 ? mid + (u.slot ? dy * .55 : -dy * .5) : mid + (u.slot - 3) * dy;
    return [u.side ? 360 - x : x, y];
  }
  const scaleOf = u => u.boss ? .95 : u.king ? .78 : .56 * (ART_SCALE[u.k] || 1);
  function open(c0) {
    ctx = c0;
    const enemy = c0.mode === 'main' ? mainTeam(c0.i) : c0.mode === 'tower' ? towerTeam(c0.i) : landTeam(c0.li, c0.L);
    B = makeBattle(teamSpecs(S), enemy, {}); B.manual = !!S.set.manual;
    kind = c0.mode === 'main' ? (mainInfo(c0.i).kind === 'boss' ? 'boss' : mainInfo(c0.i).ch.scene) : c0.mode === 'tower' ? 'tower' : LANDS[c0.li].scene;
    const el = $('#bt'); el.classList.add('on'); done = false; waitShown = false; selT = -1;
    el.innerHTML = `<canvas></canvas><div class="hud"><div class="ttl">${c0.title.replace(/^(\d+-\d+)/, '<span class="num" style="font-size:16px">$1</span>')}<small>${c0.sub || ''}</small></div>
      <button class="btn sm" data-f="mode">${B.manual ? '手动' : '自动'}</button><button class="btn sm spd num" data-f="spd">${spd()}×</button><button class="btn sm" data-f="skip">跳过</button><button class="btn sm" data-f="quit">撤</button></div>
      <div class="order"></div><div class="who"></div><div class="skills"></div><div class="res-ov" id="fres"></div>`;
    cv = el.querySelector('canvas'); g = cv.getContext('2d'); resize();
    V = B.units.map(u => ({ u, x: 0, y: 0, hp: u.maxhp, lx: 0, ly: 0, lt: 0, fl: 0, al: 1, dead: 0, atk: 0, ult: 0, maxhp: u.maxhp }));
    V.forEach(v => { [v.x, v.y] = pos(v.u); });
    FT = []; PJ = []; EF = []; Q = []; clock = 0; stepEnd = .6; banner = null; combo = null;
    const boss = B.units.some(u => u.boss);
    SND.music(boss ? 'boss' : 'battle');
    cv.addEventListener('click', onTap);
    last = performance.now(); raf = requestAnimationFrame(loop); orderBar();
  }
  function resize() { const r = cv.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); cv.width = r.width * dpr; cv.height = r.height * dpr; k = r.width / 360; H = r.height / k; }
  function onTap(e) {
    if (!B || !B.wait) return; const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k;
    let best = null, bd = 46; for (const v of V) { if (!v.u.alive || v.u.side === 0 || v.u.burrow) continue; const d = Math.hypot(v.x - x, v.y - 22 - y); if (d < bd) { bd = d; best = v; } }
    if (best) { selT = best.u.id; SND.play('tap'); showSkills(); }
  }
  // ---- 把一步里的事件排上时间轴 ----
  function schedule(evs) {
    let t = clock, actT = null; const D = x => x / spd();
    for (const e of evs) {
      if (e.e === 'turn') { Q.push({ t, e }); t += D(.12); }
      else if (e.e === 'act') { actT = t; Q.push({ t, e }); t += D(e.m > 0 ? .42 : .26); }
      else if (e.e === 'skip') { Q.push({ t, e }); t += D(.35); }
      else { Q.push({ t, e }); t += D(e.e === 'hit' ? .07 : .05); }
    }
    stepEnd = t + D(.32);
  }
  function addFT(v, txt, col, big) { FT.push({ x: v.x + (Math.random() - .5) * 16, y: v.y - 60 * scaleOf(v.u) - 4, txt, col, big, t: 0 }); }
  let hitSnd = 0;
  function play(e) {
    const U = id => V[id];
    if (e.e === 'turn') { const v = U(e.u); v.turnFx = .5; orderBar(); }
    else if (e.e === 'act') {
      const a = U(e.a), d = e.d >= 0 ? U(e.d) : null, u = a.u; a.atk = 1;
      if (e.m >= 1 || e.m === 3) { banner = { n: e.n, who: u.name, side: u.side, t: 0, ult: e.m === 2 || e.m === 3 }; if (e.m >= 2) { a.ult = 1; SND.play('ult'); EF.push({ k: 'ring', x: a.x, y: a.y - 24, t: 0, col: u.side ? 'rgba(28,25,21,.6)' : 'rgba(195,154,58,.85)' }); } }
      const rk = RANGED[u.k];
      if (d && rk) PJ.push({ k: rk, x0: a.x + (u.side ? -18 : 18), y0: a.y - 26, x1: d.x, y1: d.y - 24, t: 0, d: .26 / spd() });
      else if (d) { a.lx = (d.x - a.x) * .42; a.ly = (d.y - a.y) * .35; a.lt = .34 / spd(); }
    }
    else if (e.e === 'hit') {
      const d = U(e.d); d.hp = Math.max(0, d.hp - e.v); d.fl = .2;
      const col = e.k === 'dot' ? '#5a8a3a' : e.crit ? RED : e.ult ? '#8a3a1a' : INK;
      addFT(d, (e.crit ? '暴 ' : '') + fmt(e.v), e.k === 'dot' ? (d.u.burn ? '#c8582a' : '#5a8a3a') : col, e.crit || e.ult);
      if (e.ult || e.crit) EF.push({ k: 'splash', x: d.x, y: d.y - 24, t: 0, col: V[e.a].u.side ? 'rgba(28,25,21,.5)' : 'rgba(179,57,43,.5)' });
      if (performance.now() - hitSnd > 60) { hitSnd = performance.now(); SND.play(e.crit ? 'crit' : 'hit'); }
    }
    else if (e.e === 'heal') { const v = U(e.u); v.hp = Math.min(v.u.maxhp, v.hp + e.v); addFT(v, '+' + fmt(e.v), '#2f7d5a'); EF.push({ k: 'heal', x: v.x, y: v.y - 24, t: 0 }); SND.play('heal'); }
    else if (e.e === 'shield') { const v = U(e.u); EF.push({ k: 'shield', x: v.x, y: v.y - 24, t: 0 }); }
    else if (e.e === 'st') { const v = U(e.u); addFT(v, STA[e.s].n, STA[e.s].col, false); }
    else if (e.e === 'skip') { const v = U(e.u); addFT(v, e.n + '·动不了', '#4f7f9f', true); }
    else if (e.e === 'die') { const v = U(e.u); v.dead = .001; v.hp = 0; SND.play('die'); EF.push({ k: 'blot', x: v.x, y: v.y, t: 0 }); }
    else if (e.e === 'revive') { const v = U(e.u); v.dead = 0; v.al = 1; v.hp = v.u.hp; EF.push({ k: 'phoenix', x: v.x, y: v.y - 24, t: 0 }); addFT(v, '涅槃·复活', GOLD, true); }
    else if (e.e === 'combo') { const v = U(e.u); combo = { n: e.n, x: v.x, y: v.y - 80 * scaleOf(v.u), t: 0 }; SND.play('combo'); }
    else if (e.e === 'transform') { const v = U(e.u); combo = { n: e.n, x: v.x, y: v.y - 90, t: 0 }; shake = .5; SND.play('ult'); }
    else if (e.e === 'quake') { shake = .7; }
    else if (e.e === 'feather') { const v = U(e.u); if (e.grow) addFT(v, '护羽长回来了', GOLD, false); }
    else if (e.e === 'cleanse') { const v = U(e.u); EF.push({ k: 'heal', x: v.x, y: v.y - 24, t: 0 }); }
    else if (e.e === 'rage') { const v = U(e.u); addFT(v, '怒气+', '#c39a3a', false); }
    else if (e.e === 'end') { setTimeout(finish, 700 / spd()); }
  }
  function loop(ts) {
    const dt0 = Math.min(.05, (ts - last) / 1000); last = ts; clock += dt0;
    while (Q.length && Q[0].t <= clock) play(Q.shift().e);
    if (B && !B.over && !Q.length && clock >= stepEnd) {
      if (B.wait) { if (!waitShown) { waitShown = true; selT = -1; showSkills(); } }
      else { B.step(); const ev = B.ev.splice(0); if (ev.length) schedule(ev); else stepEnd = clock + .05; }
    }
    update(dt0); draw(ts / 1000);
    if (raf) raf = requestAnimationFrame(loop);
  }
  function update(dt) {
    for (const v of V) {
      if (v.lt > 0) { v.lt -= dt; if (v.lt <= 0) v.lx = v.ly = 0; }
      v.atk = Math.max(0, v.atk - dt * 2.5); v.ult = Math.max(0, v.ult - dt); v.fl = Math.max(0, v.fl - dt); if (v.turnFx) v.turnFx = Math.max(0, v.turnFx - dt);
      if (v.dead > 0) { v.dead += dt; v.al = Math.max(0, 1 - v.dead / .7); }
    }
    FT.forEach(f => f.t += dt); FT = FT.filter(f => f.t < 1);
    PJ.forEach(p => p.t += dt); PJ = PJ.filter(p => p.t < p.d);
    EF.forEach(e => e.t += dt); EF = EF.filter(e => e.t < .8);
    if (banner) { banner.t += dt; if (banner.t > 1.1) banner = null; }
    if (combo) { combo.t += dt; if (combo.t > 1.1) combo = null; }
    shake = Math.max(0, shake - dt);
  }
  function glowG(x, y, r, col) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  function draw(t) {
    g.setTransform(dpr * k, 0, 0, dpr * k, 0, 0);
    if (shake > 0) g.translate((Math.random() - .5) * 8 * shake, (Math.random() - .5) * 6 * shake);
    g.drawImage(sceneCanvas(kind, 360, 640), 0, 0, 360, H);
    const oc = c; c = g;
    const cur = B && B.cur != null ? B.cur : -1;
    for (const v of V.slice().sort((a, b) => a.y - b.y)) {
      if (v.al <= 0) continue;
      const u = v.u, sc = scaleOf(u), f = u.side ? -1 : 1, lp = v.lt > 0 ? Math.sin(Math.min(1, 1 - v.lt / (.34 / spd())) * Math.PI) : 0;
      const x = v.x + v.lx * lp, y = v.y + v.ly * lp;
      g.save(); g.globalAlpha = v.al;
      if (u.id === cur && u.alive) { g.fillStyle = u.side ? 'rgba(28,25,21,.18)' : 'rgba(179,57,43,.22)'; g.beginPath(); g.ellipse(v.x, v.y + 2, 40 * sc * 1.6, 9 * sc * 1.6, 0, 0, TAU); g.fill(); }
      if (B.wait && u.side === 1 && u.id === selT) { g.fillStyle = RED; g.beginPath(); g.moveTo(v.x - 7, v.y - 96 * sc - 14); g.lineTo(v.x + 7, v.y - 96 * sc - 14); g.lineTo(v.x, v.y - 96 * sc - 4); g.fill(); }
      if (v.ult > 0) glowG(x, y - 30 * sc * 1.8, 60 * sc * 1.6 * v.ult, u.side ? 'rgba(28,25,21,.22)' : 'rgba(242,200,121,.55)');
      if (u.shield > 0 && u.alive) { g.strokeStyle = 'rgba(63,127,116,.6)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y - 30 * sc * 1.7, 40 * sc * 1.7, 36 * sc * 1.7, 0, 0, TAU); g.stroke(); g.fillStyle = 'rgba(120,200,180,.07)'; g.fill(); }
      g.translate(x + (v.fl > 0 ? (Math.random() - .5) * 3 : 0), y); g.scale(f * sc, sc);
      const st = { fx: v.fl > 0, st: (u.frz || u.stn) && u.alive, atk: Math.max(v.atk, lp), howl: v.ult > .3 ? 1 : 0, burrow: u.burrow, phase: u.phase };
      if (u.boss) ARTB[u.boss](st, t + u.id * .37); else drawUnitArt(u.spec, st, t + u.id * .37);
      if (u.frz && u.alive) { g.fillStyle = 'rgba(160,220,240,.35)'; g.beginPath(); g.ellipse(0, -10, 50, 42, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(120,200,230,.8)'; g.lineWidth = 2; g.stroke(); }
      if (u.burn && u.alive) for (let i = 0; i < u.burn.n + 1; i++) { const fh = Math.sin(t * 14 + i * 2) * 4; brushP(qPts(-20 + i * 14, 10, -24 + i * 14, -6 - fh, -18 + i * 14, -20 - fh, 6), W_LEAF(8, .7), i % 2 ? 'rgba(232,134,46,.75)' : 'rgba(200,64,42,.75)'); }
      if (u.psn && u.alive) for (let i = 0; i < u.psn.n; i++) { const ph = (t * .6 + i * .2) % 1; g.fillStyle = `rgba(110,170,70,${.5 * (1 - ph)})`; g.beginPath(); g.arc(-20 + i * 10, -10 - ph * 30, 4 + ph * 4, 0, TAU); g.fill(); }
      g.restore();
      if (u.alive) {
        const bw = u.boss ? 92 : u.king ? 70 : 54, bx = v.x - bw / 2, by = v.y + 10;
        g.fillStyle = 'rgba(28,25,21,.45)'; g.fillRect(bx - 1, by - 1, bw + 2, 7);
        g.fillStyle = '#f2ead8'; g.fillRect(bx, by, bw, 5);
        g.fillStyle = u.side ? '#4a4038' : RED; g.fillRect(bx, by, bw * Math.max(0, v.hp / u.maxhp), 5);
        if (u.shield > 0) { g.fillStyle = 'rgba(63,127,116,.9)'; g.fillRect(bx, by, Math.min(bw, bw * u.shield / u.maxhp), 2); }
        g.fillStyle = 'rgba(28,25,21,.2)'; g.fillRect(bx, by + 6, bw, 2.4); g.fillStyle = u.rage >= 100 ? '#e8a030' : GOLD; g.fillRect(bx, by + 6, bw * u.rage / 100, 2.4);
        // 状态小印
        const tags = [];
        if (u.burn) tags.push(['灼' + u.burn.n, STA.burn.col]); if (u.psn) tags.push(['毒' + u.psn.n, STA.psn.col]); if (u.brk > 0) tags.push(['破', STA.brk.col]);
        if (u.frz) tags.push(['冰', STA.frz.col]); if (u.stn) tags.push(['晕', STA.stn.col]); if (u.taunt > 0) tags.push(['嘲', '#8a5a2a']); if (u.counter > 0) tags.push(['反', '#5a3a2a']);
        if (u.buffs.some(f => f.taken < 0)) tags.push(['减', JADE]); if (u.feathers > 0) tags.push(['羽' + u.feathers, GOLD]); if (u.burrow) tags.push(['蛰', '#6b5a3a']);
        if (!u.boss && u.cd === 0 && u.side === 0) tags.push(['技', '#3a6a8a']);
        g.font = '9px ' + FONT_B; g.textAlign = 'center';
        tags.slice(0, 6).forEach((tg, i) => { const tx = bx + 6 + i * 15, ty = by + 17; g.fillStyle = tg[1]; g.beginPath(); g.arc(tx, ty, 6.5, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.fillText(tg[0], tx, ty + 3); });
        if (u.boss || u.king) { g.fillStyle = RED; g.font = '12px ' + FONT_T; g.fillText(u.name, v.x, by - 4 - 100 * scaleOf(u)); }
      }
    }
    for (const p of PJ) {
      const uu = p.t / p.d, x = lerp(p.x0, p.x1, uu), y = lerp(p.y0, p.y1, uu) - Math.sin(uu * Math.PI) * (p.k === 'stone' ? 40 : 10);
      if (p.k === 'stone') { g.fillStyle = '#5a544a'; g.beginPath(); g.ellipse(x, y, 5, 4, uu * 9, 0, TAU); g.fill(); }
      else if (p.k === 'fire' || p.k === 'fire2') { glowG(x, y, 12, p.k === 'fire2' ? 'rgba(255,200,90,.9)' : 'rgba(232,134,46,.9)'); g.fillStyle = '#fff3c0'; g.beginPath(); g.arc(x, y, 2.5, 0, TAU); g.fill(); }
      else if (p.k === 'fox') { glowG(x, y, 11, 'rgba(140,235,210,.9)'); g.fillStyle = '#f4fff9'; g.beginPath(); g.arc(x, y, 2.4, 0, TAU); g.fill(); }
      else { const s2 = Math.sign(p.x1 - p.x0) || 1; g.strokeStyle = `rgba(28,25,21,${.6 * (1 - uu)})`; g.lineWidth = 1.6; for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(x - i * 6 * s2, y, 6 + i * 4, s2 > 0 ? -.8 : Math.PI - .8, s2 > 0 ? .8 : Math.PI + .8); g.stroke(); } }
    }
    for (const e of EF) {
      const uu = e.t / .8;
      if (e.k === 'ring') { g.strokeStyle = e.col; g.lineWidth = 3 * (1 - uu); g.beginPath(); g.arc(e.x, e.y, 10 + uu * 54, 0, TAU); g.stroke(); }
      else if (e.k === 'splash') { g.fillStyle = e.col.replace(/[\d.]+\)$/, (.5 * (1 - uu)) + ')'); for (let i = 0; i < 7; i++) { const a = i * .9 + e.x, r = 6 + uu * 22; g.beginPath(); g.arc(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * .7, 3.5 * (1 - uu) + 1, 0, TAU); g.fill(); } }
      else if (e.k === 'heal') { for (let i = 0; i < 6; i++) { const x = e.x + Math.sin(i * 2.3) * 16, y = e.y + 10 - uu * 36 - i * 3; g.fillStyle = `rgba(120,200,150,${.8 * (1 - uu)})`; g.fillRect(x - 1, y - 4, 2, 8); g.fillRect(x - 4, y - 1, 8, 2); } }
      else if (e.k === 'shield') { g.strokeStyle = `rgba(63,127,116,${.8 * (1 - uu)})`; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, r = 24 + uu * 8; g.lineTo(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r); } g.closePath(); g.stroke(); }
      else if (e.k === 'blot') { g.fillStyle = `rgba(28,25,21,${.35 * (1 - uu)})`; g.beginPath(); g.ellipse(e.x, e.y - 4, 18 + uu * 14, 6 + uu * 4, 0, 0, TAU); g.fill(); }
      else if (e.k === 'phoenix') glowG(e.x, e.y, 40 * (1 - uu) + 10, 'rgba(255,190,90,.8)');
    }
    g.textAlign = 'center';
    for (const f of FT) { const uu = f.t; g.globalAlpha = uu < .7 ? 1 : (1 - uu) / .3; g.font = (f.big ? 16 : 12) + 'px ' + (f.big ? FONT_T : FONT_B); g.lineWidth = 3; g.strokeStyle = 'rgba(239,230,211,.9)'; g.strokeText(f.txt, f.x, f.y - uu * 24); g.fillStyle = f.col; g.fillText(f.txt, f.x, f.y - uu * 24); }
    g.globalAlpha = 1;
    if (combo) { const a = combo.t < .15 ? combo.t / .15 : combo.t > .8 ? (1.1 - combo.t) / .3 : 1; g.globalAlpha = Math.max(0, a); g.font = '28px ' + FONT_T; g.lineWidth = 5; g.strokeStyle = 'rgba(239,230,211,.95)'; g.strokeText(combo.n, combo.x, combo.y - combo.t * 10); g.fillStyle = '#8a5a10'; g.fillText(combo.n, combo.x, combo.y - combo.t * 10); g.globalAlpha = 1; }
    if (banner) {
      const uu = banner.t, a = uu < .12 ? uu / .12 : uu > .8 ? (1.1 - uu) / .3 : 1, x = banner.side ? 258 : 102, y = H * .27;
      g.globalAlpha = Math.max(0, a); g.fillStyle = banner.ult ? (banner.side ? 'rgba(28,25,21,.88)' : RED) : 'rgba(250,245,232,.92)';
      const bw = Math.max(108, banner.n.length * 26 + 26); g.save(); g.translate(x, y); g.rotate(-.04); g.fillRect(-bw / 2, -25, bw, 50); if (!banner.ult) { g.strokeStyle = INK; g.lineWidth = 1.2; g.strokeRect(-bw / 2, -25, bw, 50); } g.restore();
      g.fillStyle = banner.ult ? '#f7efe0' : INK; g.font = '24px ' + FONT_T; g.fillText(banner.n, x, y + 13); g.font = '11px ' + FONT_B; g.fillStyle = banner.ult ? 'rgba(247,239,224,.8)' : 'rgba(28,25,21,.6)'; g.fillText(banner.who + (banner.ult ? ' · 绝招' : ' · 技能'), x, y - 12); g.globalAlpha = 1;
    }
    c = oc;
  }
  function orderBar() {
    const el = $('#bt .order'); if (!el || !B) return;
    const ids = B.order(8);
    el.innerHTML = ids.map((id, i) => { const u = B.units[id]; return `<img class="${u.side ? 'e' : ''} ${i === 0 ? 'f' : ''}" src="${tokenURL({ ...u.spec, phase: u.phase })}" alt="${u.name}">`; }).join('');
  }
  // ---- 手动：亮出三个招 ----
  function showSkills() {
    const u = B.wait, el = $('#bt .skills'), who = $('#bt .who'); if (!u) { el.classList.remove('on'); who.classList.remove('on'); return; }
    if (selT < 0 || !B.units[selT].alive || B.units[selT].burrow) { const d = B.defaultTarget(u, 0); selT = d ? d.id : -1; }
    const tgt = selT >= 0 ? B.units[selT] : null;
    const has = s => tgt && (s === 'burn' ? tgt.burn : s === 'psn' ? tgt.psn : s === 'brk' ? tgt.brk > 0 : s === 'frz' ? tgt.frz : tgt.stn);
    const anyHas = s => B.targetable(u).some(v => s === 'burn' ? v.burn : s === 'psn' ? v.psn : s === 'brk' ? v.brk > 0 : s === 'frz' ? v.frz : v.stn);
    who.textContent = `${u.name} 出手 · 点敌人换目标`; who.classList.add('on');
    const FIN = { burn: '引燃', frz: '碎冰', brk: '必暴击', stn: '收招', psn: '毒发' };
    el.innerHTML = u.mv.map((m, mi) => {
      const lock = mi === 1 ? u.cd > 0 : mi === 2 ? u.rage < 100 : false;
      const single = m.t === 'foe', fin = m.fin && (single ? has(m.fin) : anyHas(m.fin));
      const meta = mi === 0 ? '普攻' : mi === 1 ? (u.cd > 0 ? `冷却 ${u.cd}` : `技能 Lv${u.sl}`) : (u.rage >= 100 ? `绝招 Lv${u.ul}` : `怒气 ${Math.floor(u.rage)}/100`);
      return `<button class="sk ${fin ? 'fin' : ''} ${mi === 2 ? 'ult' : ''}" data-f="mv" data-mi="${mi}" ${lock ? 'disabled' : ''}><b>${m.n}</b><em>${fin ? '收招·' + FIN[m.fin] : meta}</em><small>${m.d.length > 24 ? m.d.slice(0, 23) + '…' : m.d}</small></button>`;
    }).join('');
    el.classList.add('on');
  }
  function hideSkills() { $('#bt .skills').classList.remove('on'); $('#bt .who').classList.remove('on'); }
  function skip() { if (done || !B) return; hideSkills(); Q.forEach(q => play(q.e)); Q = []; B.run(); for (const v of V) { v.hp = v.u.hp; if (!v.u.alive) { v.dead = .7; v.al = 0; } } FT = []; PJ = []; finish(); }
  function finish() {
    if (done || !B) return; done = true; hideSkills();
    const win = B.win, el = $('#fres');
    const ours = B.units.filter(u => u.side === 0), tot = ours.reduce((s, u) => s + u.dealt, 0) || 1;
    const dmg = `<div class="dmg">${ours.slice().sort((a, b) => b.dealt - a.dealt).map(u => `<div class="r"><span>${u.name}</span><div class="bar"><i style="width:${u.dealt / tot * 100}%"></i></div><em>${Math.round(u.dealt / tot * 100)}%</em></div>`).join('')}</div>`;
    let html = '';
    if (win) {
      SND.play('win'); let rw = '', extra = '', after = null;
      if (ctx.mode === 'main') {
        const r = winMain(S, now()); rw = `<span class="res"><i class="q">经</i>+${fmt(r.exp)}</span><span class="res"><i class="f">符</i>+${r.fu}</span>`;
        for (const m in r.mats) rw += `<span class="res"><i style="background:${MATS[m].col}">材</i>${MATS[m].n}+${r.mats[m]}</span>`;
        if (r.gift) extra = `<div class="guide" style="max-width:330px"><span><b>${BK[r.gift.k].n}</b> ${r.gift.t === 'new' ? '愿意跟你走，收进了图鉴' : '又来了一张，可以升技能'}</span></div>`;
        const info = mainInfo(r.i); if (info.kind === 'boss') after = 'after' + info.ci;
        if (S.main === 6) extra += `<div class="sub">秘境开了：去「挑战」刷觉醒材料</div>`;
        if (S.main === PER_CH) extra += `<div class="sub">不周山开了：去「挑战」爬塔</div>`;
      } else if (ctx.mode === 'tower') {
        const r = winTower(S); rw = `<span class="res"><i class="f">符</i>+${r.fu}</span>`; for (const m in r.mats) rw += `<span class="res"><i style="background:${MATS[m].col}">材</i>${MATS[m].n}+${r.mats[m]}</span>`;
        if (r.f === TOWER_N) after = 'tower_top';
      } else {
        const r = winLand(S, ctx.li, ctx.L); rw = `<span class="res"><i style="background:${MATS[r.mat].col}">材</i>${MATS[r.mat].n}+${r.n}</span>${r.fu ? '<span class="res"><i class="f">符</i>+1</span>' : ''}`;
      }
      const nextBtn = ctx.mode === 'main' && S.main < MAIN_N ? `<button class="btn pri grow" data-f="next">下一关</button>` : ctx.mode === 'tower' && S.tower < TOWER_N ? `<button class="btn pri grow" data-f="next">上一层</button>` : ctx.mode === 'land' && S.tries > 0 ? `<button class="btn pri grow" data-f="again">再来一次</button>` : '';
      html = `<div class="big win">胜</div><div class="rw" style="flex-wrap:wrap;justify-content:center">${rw}</div>${extra}${dmg}<div class="row" style="width:100%;max-width:330px"><button class="btn grow" data-f="home">回去</button>${nextBtn}</div>`;
      el.innerHTML = html; el.classList.add('on'); save();
      if (after) setTimeout(() => STORY.play(after), 600);
    } else {
      SND.play('lose');
      const tips = [];
      const p = idlePending(S, now()); if (p.exp > 0) tips.push(`<button class="btn sm" data-f="claim">收挂机（经验 +${fmt(p.exp)}）</button>`);
      if (S.fu >= 1) tips.push(`<button class="btn sm" data-f="gacha">去召唤（有 ${S.fu} 张灵符）</button>`);
      if (pendTotal() > 0 || Object.keys(S.owned).some(k => canAwaken(S, k))) tips.push(`<button class="btn sm" data-f="beast">去异兽页：有能升的技能或能觉醒的</button>`);
      tips.push(`<button class="btn sm" data-f="team">换阵容</button>`);
      const tip = ctx.mode === 'main' ? mainTip(ctx.i) : ctx.mode === 'tower' ? towerTip(ctx.i) : '';
      html = `<div class="big">败</div>${tip ? `<div class="tip" style="max-width:330px">${tip}</div>` : ''}<div class="sub">变强的路：</div><div class="tips">${tips.join('')}<div class="sub" style="margin-top:6px">都用完了，就挂着，过几个小时回来，主角等级会涨。</div></div>${dmg}
        <div class="row" style="width:100%;max-width:330px"><button class="btn grow" data-f="home">回去</button><button class="btn pri grow" data-f="again">再打一次</button></div>`;
      el.innerHTML = html; el.classList.add('on'); save();
    }
  }
  function close() { if (raf) cancelAnimationFrame(raf); raf = 0; B = null; $('#bt').classList.remove('on'); $('#bt').innerHTML = ''; SND.music('home'); }
  function act(a, el) {
    SND.play('tap');
    if (a === 'spd') { S.set.spd = S.set.spd >= 3 ? 1 : S.set.spd + 1; $('#bt [data-f=spd]').textContent = S.set.spd + '×'; save(); }
    else if (a === 'mode') { B.manual = !B.manual; S.set.manual = B.manual ? 1 : 0; S.tut.manual = 1; $('#bt [data-f=mode]').textContent = B.manual ? '手动' : '自动'; save(); if (!B.manual && B.wait) { const u = B.wait; B.input(B.autoFor(u), null); hideSkills(); waitShown = false; schedule(B.ev.splice(0)); } }
    else if (a === 'mv') { if (!B || !B.wait) return; const mi = +el.dataset.mi; B.input(mi, selT >= 0 ? selT : null); hideSkills(); waitShown = false; schedule(B.ev.splice(0)); }
    else if (a === 'skip') skip();
    else if (a === 'quit') { if (!done) { close(); render(); } }
    else if (a === 'home') { close(); render(); }
    else if (a === 'next') { close(); if (ctx.mode === 'main') { SEL_MAIN = S.main + 1; CH_VIEW = Math.floor(S.main / PER_CH); TAB = 'main'; render(); openBZ('main'); } else { TAB = 'chal'; render(); openBZ('tower'); } }
    else if (a === 'again') { close(); if (ctx.mode === 'land') { TAB = 'chal'; render(); openBZ('land', ctx.li, ctx.L); } else { render(); openBZ(ctx.mode); } }
    else if (a === 'claim') { const p = claimIdle(S, now()); toast(`经验 <b>+${fmt(p.exp)}</b>${p.up ? '，主角升了 <b>' + p.up + '</b> 级' : ''}`); close(); render(); openBZ(ctx.mode, ctx.li, ctx.L); }
    else if (a === 'gacha') { close(); TAB = 'gacha'; render(); }
    else if (a === 'beast') { close(); TAB = 'beast'; render(); }
    else if (a === 'team') { close(); render(); openBZ(ctx.mode, ctx.li, ctx.L); }
  }
  return { open, act, resize: () => { if (B) { resize(); V.forEach(v => { [v.x, v.y] = pos(v.u); }); } } };
})();
