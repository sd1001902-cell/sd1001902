/* ================= 战斗画面 ================= */
const FIGHT = (() => {
  let B = null, raf = 0, last = 0, acc = 0, cv, g, W = 360, H = 560, k = 1, dpr = 1, stage = 0, kind = 'nan', V = [], FT = [], PJ = [], EF = [], banner = null, slow = 0, endT = -1, done = false, T0 = 0, skipped = false;
  const RANGED = { jufu: 'stone', bifang: 'fire', jiuwei: 'fox', guanguan: 'wave', lushu: 'wave', manman: 'wave', fenghuang: 'fire2' };
  function pos(side, slot, boss) {
    const mid = H * .665, dy = Math.min(112, H * .135);
    if (side === 1 && B && B.units.some(u => u.side === 1 && u.boss)) { // 首领阵：首领居中，小妖站在后面
      if (boss) return [242, mid + 10];
      return [[0, 0], [318, mid - dy * 1.05], [334, mid - dy * .3], [318, mid + dy * .45], [300, mid + dy * 1.2]][slot] || [330, mid];
    }
    let x, y;
    if (slot < 2) { x = 132; y = mid + (slot ? dy * .55 : -dy * .5); }
    else { x = 50; y = mid + (slot - 3) * dy; }
    return [side === 1 ? 360 - x : x, y];
  }
  function open(s) {
    stage = s; const info = stageInfo(s); kind = info.kind === 'boss' ? 'boss' : info.ch.scene;
    const el = $('#bt'); el.classList.add('on'); done = false; skipped = false; endT = -1;
    const T = stageTitle(s);
    el.innerHTML = `<canvas></canvas><div class="hud"><div class="ttl">${T.n} · ${T.hill}<small>${T.ch}${info.kind === 'boss' ? ' · 首领' : info.kind === 'elite' ? ' · 精英' : ''}</small></div>
      <button class="btn sm spd num" data-f="spd">${S.set.spd}×</button><button class="btn sm" data-f="skip">跳过</button></div>
      <div class="bot"><button class="btn sm" data-f="quit">撤</button></div><div class="res-ov" id="fres"></div>`;
    cv = el.querySelector('canvas'); g = cv.getContext('2d');
    B = stageBattle(S); S.fight++;
    V = B.units.map(u => ({ u, x: 0, y: 0, lx: 0, ly: 0, lt: 0, fl: 0, hp: u.hp, al: 1, atk: 0, ult: 0, sh: 0, dead: 0 }));
    FT = []; PJ = []; EF = []; banner = null; slow = 0; T0 = performance.now();
    resize(); V.forEach(v => { const [x, y] = pos(v.u.side, v.u.slot, v.u.boss); v.x = x; v.y = y; });
    SND.music(info.kind === 'boss' ? info.ch.boss : info.ch.scene);
    last = performance.now(); acc = 0; raf = requestAnimationFrame(loop);
  }
  function resize() { const r = cv.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); cv.width = r.width * dpr; cv.height = r.height * dpr; k = r.width / 360; W = 360; H = r.height / k; }
  function V_(id) { return V[id]; }
  function addFT(v, txt, col, big) { FT.push({ x: v.x + (Math.random() - .5) * 14, y: v.y - 46 * scaleOf(v) - 4, txt, col, big, t: 0 }); }
  function scaleOf(v) { return (v.u.boss ? 1.05 : .6) * (ART_SCALE[v.u.b.k] || 1); }
  let hitSnd = 0;
  function onEv(e) {
    if (e.e === 'atk') {
      const a = V_(e.a), d = V_(e.d), rk = RANGED[a.u.b.k];
      a.atk = 1;
      if (rk) PJ.push({ k: rk, x0: a.x + (a.u.side ? -18 : 18), y0: a.y - 22, x1: d.x, y1: d.y - 22, t: 0, d: .28 });
      else { a.lx = (d.x - a.x) * .35; a.ly = (d.y - a.y) * .3; a.lt = .32; }
    } else if (e.e === 'hit') {
      const d = V_(e.d), a = V_(e.a), delay = e.k === 'burn' || e.k === 'c' ? 0 : RANGED[a.u.b.k] && !e.ult ? .26 : .1;
      setTimeout(() => { if (!B) return; d.fl = .18; addFT(d, fmt(e.v), e.k === 'burn' ? '#c8582a' : e.ult ? RED : INK, e.ult); if (e.ult) EF.push({ k: 'splash', x: d.x, y: d.y - 20, t: 0, col: a.u.side ? 'rgba(28,25,21,.5)' : 'rgba(179,57,43,.5)' }); if (performance.now() - hitSnd > 70) { hitSnd = performance.now(); SND.play('hit'); } }, delay * 1000 / spdMul());
    } else if (e.e === 'ult') {
      const a = V_(e.a); a.ult = 1.1; banner = { n: e.n, who: a.u.b.n, side: a.u.side, t: 0 }; slow = .35; SND.play('ult');
      EF.push({ k: 'ring', x: a.x, y: a.y - 20, t: 0, col: a.u.side ? 'rgba(28,25,21,.6)' : 'rgba(195,154,58,.8)' });
    } else if (e.e === 'heal') { const v = V_(e.u); addFT(v, '+' + fmt(e.v), '#2f7d5a'); EF.push({ k: 'heal', x: v.x, y: v.y - 20, t: 0 }); SND.play('heal'); }
    else if (e.e === 'shield') { const v = V_(e.u); v.sh = 1; EF.push({ k: 'shield', x: v.x, y: v.y - 20, t: 0 }); }
    else if (e.e === 'die') { const v = V_(e.u); v.dead = .001; SND.play('die'); EF.push({ k: 'blot', x: v.x, y: v.y, t: 0 }); }
    else if (e.e === 'revive') { const v = V_(e.u); v.dead = 0; v.al = 1; EF.push({ k: 'phoenix', x: v.x, y: v.y - 20, t: 0 }); addFT(v, '复活', GOLD, true); }
    else if (e.e === 'end') { endT = .9; }
  }
  const spdMul = () => S.set.spd || 1;
  function loop(ts) {
    const dt0 = Math.min(.05, (ts - last) / 1000); last = ts;
    let dt = dt0 * spdMul(); if (slow > 0) { slow -= dt0; dt *= .3; }
    if (!skipped) { acc += dt; while (acc >= .05 && !B.over) { B.step(.05); acc -= .05; const ev = B.ev.splice(0); ev.forEach(onEv); } }
    if (B.over && B.ev.length) B.ev.splice(0).forEach(onEv);
    update(dt, dt0); draw(ts / 1000);
    if (endT > 0) { endT -= dt0; if (endT <= 0) { finish(); } }
    if (raf) raf = requestAnimationFrame(loop);
  }
  function update(dt, dt0) {
    for (const v of V) {
      if (v.lt > 0) { v.lt -= dt; if (v.lt <= 0) { v.lx = v.ly = 0; } }
      v.atk = Math.max(0, v.atk - dt * 3); v.ult = Math.max(0, v.ult - dt0); v.fl = Math.max(0, v.fl - dt); v.sh = Math.max(0, v.sh - dt * .5);
      v.hp += (v.u.hp - v.hp) * Math.min(1, dt * 8);
      if (v.dead > 0) { v.dead += dt0; v.al = Math.max(0, 1 - v.dead / .7); }
    }
    FT.forEach(f => f.t += dt0); FT = FT.filter(f => f.t < .9);
    PJ.forEach(p => p.t += dt); PJ = PJ.filter(p => p.t < p.d);
    EF.forEach(e => e.t += dt0); EF = EF.filter(e => e.t < .8);
    if (banner) { banner.t += dt0; if (banner.t > 1.1) banner = null; }
  }
  function draw(t) {
    g.setTransform(dpr * k, 0, 0, dpr * k, 0, 0);
    g.drawImage(sceneCanvas(kind, 360, 640), 0, 0, 360, H);
    const oc = c; c = g;
    const order = V.slice().sort((a, b) => a.y - b.y);
    for (const v of order) {
      if (v.al <= 0) continue;
      const u = v.u, sc = scaleOf(v), f = u.side ? -1 : 1, lp = v.lt > 0 ? Math.sin(Math.min(1, (0.32 - v.lt) / .32) * Math.PI) : 0;
      const x = v.x + v.lx * lp, y = v.y + v.ly * lp;
      g.save(); g.globalAlpha = v.al;
      if (v.ult > 0) glowG(g, x, y - 26 * sc * 2, 46 * sc * 2 * v.ult, u.side ? 'rgba(28,25,21,.25)' : 'rgba(242,200,121,.55)');
      if (u.shield > 0) { g.strokeStyle = 'rgba(63,127,116,.6)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y - 22 * sc * 2, 34 * sc * 2, 30 * sc * 2, 0, 0, TAU); g.stroke(); g.fillStyle = 'rgba(120,200,180,.08)'; g.fill(); }
      g.translate(x + (v.fl > 0 ? (Math.random() - .5) * 3 : 0), y); g.scale(f * sc, sc);
      ART[u.b.k]({ fx: v.fl > 0, st: u.stun > 0 && u.alive, atk: Math.max(v.atk, lp), howl: v.ult > .3 ? 1 : 0 }, t + u.id * .37);
      if (u.burns.length && u.alive) { for (let i = 0; i < 3; i++) { const fh = Math.sin(t * 14 + i * 2) * 4; brushP(qPts(-14 + i * 14, 10, -18 + i * 14, -6 - fh, -12 + i * 14, -18 - fh, 6), W_LEAF(7, .7), i % 2 ? 'rgba(232,134,46,.75)' : 'rgba(200,64,42,.75)'); } }
      g.restore();
      // 血条、怒气
      if (u.alive) {
        const bw = u.boss ? 90 : 52, bx = v.x - bw / 2, by = v.y + 10;
        g.fillStyle = 'rgba(28,25,21,.45)'; g.fillRect(bx - 1, by - 1, bw + 2, 7);
        g.fillStyle = '#f2ead8'; g.fillRect(bx, by, bw, 5);
        g.fillStyle = u.side ? '#4a4038' : RED; g.fillRect(bx, by, bw * Math.max(0, v.hp / u.maxhp), 5);
        if (u.shield > 0) { g.fillStyle = 'rgba(63,127,116,.85)'; g.fillRect(bx, by, Math.min(bw, bw * u.shield / u.maxhp), 2); }
        g.fillStyle = 'rgba(28,25,21,.2)'; g.fillRect(bx, by + 6, bw, 2.2); g.fillStyle = u.rage >= 100 ? '#e8a030' : GOLD; g.fillRect(bx, by + 6, bw * u.rage / 100, 2.2);
        if (u.boss || u.elite) { g.fillStyle = RED; g.font = '11px ' + FONT_T; g.textAlign = 'center'; g.fillText(u.boss ? '首领' : '精英', v.x, by + 19); }
      }
    }
    // 飞行物
    for (const p of PJ) {
      const u = p.t / p.d, x = lerp(p.x0, p.x1, u), y = lerp(p.y0, p.y1, u) - Math.sin(u * Math.PI) * (p.k === 'stone' ? 40 : 10);
      if (p.k === 'stone') { g.fillStyle = '#5a544a'; g.beginPath(); g.ellipse(x, y, 5, 4, u * 9, 0, TAU); g.fill(); }
      else if (p.k === 'fire' || p.k === 'fire2') { glowG(g, x, y, 12, p.k === 'fire2' ? 'rgba(255,200,90,.9)' : 'rgba(232,134,46,.9)'); g.fillStyle = '#fff3c0'; g.beginPath(); g.arc(x, y, 2.5, 0, TAU); g.fill(); }
      else if (p.k === 'fox') { glowG(g, x, y, 11, 'rgba(140,235,210,.9)'); g.fillStyle = '#f4fff9'; g.beginPath(); g.arc(x, y, 2.4, 0, TAU); g.fill(); }
      else if (p.k === 'wave') { g.strokeStyle = `rgba(28,25,21,${.6 * (1 - u)})`; g.lineWidth = 1.6; for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(x - i * 6 * Math.sign(p.x1 - p.x0), y, 6 + i * 4, Math.sign(p.x1 - p.x0) > 0 ? -.8 : Math.PI - .8, Math.sign(p.x1 - p.x0) > 0 ? .8 : Math.PI + .8); g.stroke(); } }
    }
    // 特效
    for (const e of EF) {
      const u = e.t / .8;
      if (e.k === 'ring') { g.strokeStyle = e.col; g.lineWidth = 3 * (1 - u); g.beginPath(); g.arc(e.x, e.y, 10 + u * 50, 0, TAU); g.stroke(); }
      else if (e.k === 'splash') { g.fillStyle = e.col.replace(/[\d.]+\)$/, (.5 * (1 - u)) + ')'); for (let i = 0; i < 7; i++) { const a = i * 0.9 + e.x, r = 6 + u * 22; g.beginPath(); g.arc(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * .7, 3.5 * (1 - u) + 1, 0, TAU); g.fill(); } }
      else if (e.k === 'heal') { for (let i = 0; i < 6; i++) { const x = e.x + Math.sin(i * 2.3) * 16, y = e.y + 10 - u * 36 - i * 3; g.fillStyle = `rgba(120,200,150,${.8 * (1 - u)})`; g.fillRect(x - 1, y - 4, 2, 8); g.fillRect(x - 4, y - 1, 8, 2); } }
      else if (e.k === 'shield') { g.strokeStyle = `rgba(63,127,116,${.8 * (1 - u)})`; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, r = 22 + u * 8; g.lineTo(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r); } g.closePath(); g.stroke(); }
      else if (e.k === 'blot') { g.fillStyle = `rgba(28,25,21,${.35 * (1 - u)})`; g.beginPath(); g.ellipse(e.x, e.y - 4, 18 + u * 14, 6 + u * 4, 0, 0, TAU); g.fill(); }
      else if (e.k === 'phoenix') { glowG(g, e.x, e.y, 40 * (1 - u) + 10, 'rgba(255,190,90,.8)'); }
    }
    // 飘字
    g.textAlign = 'center';
    for (const f of FT) { const u = f.t / .9; g.globalAlpha = u < .7 ? 1 : (1 - u) / .3; g.font = (f.big ? 17 : 12) + 'px ' + (f.big ? FONT_T : FONT_B); g.lineWidth = 3; g.strokeStyle = 'rgba(239,230,211,.9)'; g.strokeText(f.txt, f.x, f.y - u * 22); g.fillStyle = f.col; g.fillText(f.txt, f.x, f.y - u * 22); }
    g.globalAlpha = 1;
    // 绝招名
    if (banner) {
      const u = banner.t, a = u < .15 ? u / .15 : u > .8 ? (1.1 - u) / .3 : 1, x = banner.side ? 260 : 100, y = H * .3;
      g.globalAlpha = Math.max(0, a); g.fillStyle = banner.side ? 'rgba(28,25,21,.85)' : RED;
      const bw = Math.max(110, banner.n.length * 28 + 24); g.save(); g.translate(x, y); g.rotate(-.04); g.fillRect(-bw / 2, -27, bw, 54); g.restore();
      g.fillStyle = '#f7efe0'; g.font = '26px ' + FONT_T; g.fillText(banner.n, x, y + 14); g.font = '11px ' + FONT_B; g.fillStyle = 'rgba(247,239,224,.8)'; g.fillText(banner.who + ' · 绝招', x, y - 13); g.globalAlpha = 1;
    }
    c = oc;
  }
  function glowG(gg, x, y, r, col) { const gr = gg.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); gg.fillStyle = gr; gg.beginPath(); gg.arc(x, y, r, 0, TAU); gg.fill(); }
  function skip() { if (done || B.over) return; skipped = true; while (!B.over) B.step(.05); B.ev.length = 0; for (const v of V) { v.hp = v.u.hp; if (!v.u.alive) { v.dead = .7; v.al = 0; } } FT = []; PJ = []; finish(); }
  function finish() {
    if (done) return; done = true; endT = -1;
    const win = B.win, el = $('#fres');
    const ours = B.units.filter(u => u.side === 0), tot = ours.reduce((s, u) => s + u.dealt, 0) || 1;
    const dmg = `<div class="dmg">${ours.sort((a, b) => b.dealt - a.dealt).map(u => `<div class="r"><span>${u.b.n}</span><div class="bar"><i style="width:${u.dealt / tot * 100}%"></i></div><em>${Math.round(u.dealt / tot * 100)}%</em></div>`).join('')}</div>`;
    if (win) {
      SND.play('win');
      const r = winStage(S), gain = r.gain.map(k => BK[k].n);
      const ms = checkMilestones(S);
      el.innerHTML = `<div class="big win">胜</div><div class="rw"><span class="res"><i class="q">气</i>+${fmt(r.lq)}</span><span class="res"><i class="f">符</i>+${r.fu}</span></div>
        ${gain.length ? `<div class="guide" style="max-width:330px"><span><b>${gain.join('、')}</b> ${r.gain.some(k => BK[k].boss) && gain.length === 1 ? '被你收服，进了卡池！' : '进了卡池，召唤里能抽到了'}</span></div>` : ''}
        ${ms.length ? `<div class="sub">图鉴收满 ${ms.join('、')} 只，送灵符 ${ms.length * 10} 张</div>` : ''}
        ${dmg}<div class="row" style="width:100%;max-width:330px">${S.cleared < MAX_STAGE ? `<button class="btn grow" data-f="home">回去</button><button class="btn pri grow" data-f="next">下一关</button>` : `<button class="btn pri grow" data-f="home">两章都走完了</button>`}</div>`;
    } else {
      SND.play('lose');
      const tips = [];
      if (canLevel(S)) { let n = 0, lq = S.lq, L = S.lv; while (L < NUM.maxLv && lq >= lvCost(L)) { lq -= lvCost(L); L++; n++; } tips.push(`<button class="btn sm" data-f="lv">升契约等级（还能升 ${n} 级）</button>`); }
      if (S.fu >= 1) tips.push(`<button class="btn sm" data-f="gacha">去召唤（有 ${S.fu} 张灵符）</button>`);
      const p = idlePending(S, now()); if (p.lq > 0) tips.push(`<button class="btn sm" data-f="claim">收挂机（灵气 +${fmt(p.lq)}）</button>`);
      tips.push(`<button class="btn sm" data-f="team">换阵容 / 一键上阵</button>`);
      if (!tips.length || (!canLevel(S) && S.fu < 1)) tips.push(`<div class="sub" style="margin-top:6px">都用完了的话，就让它挂着，过几个小时回来再打。</div>`);
      el.innerHTML = `<div class="big">败</div><div class="sub">别急，变强的路：</div><div class="tips">${tips.join('')}</div>${dmg}
        <div class="row" style="width:100%;max-width:330px"><button class="btn grow" data-f="home">回去</button><button class="btn pri grow" data-f="again">再打一次</button></div>`;
    }
    el.classList.add('on'); save();
  }
  function close() { if (raf) cancelAnimationFrame(raf); raf = 0; B = null; $('#bt').classList.remove('on'); $('#bt').innerHTML = ''; SND.music('home'); }
  function act(a) {
    SND.play('tap');
    if (a === 'spd') { S.set.spd = S.set.spd >= 3 ? 1 : S.set.spd + 1; $('#bt [data-f=spd]').textContent = S.set.spd + '×'; save(); }
    else if (a === 'skip') skip();
    else if (a === 'quit') { if (!done) { close(); render(); } }
    else if (a === 'home') { close(); TAB = 'home'; render(); }
    else if (a === 'next') { close(); render(); open(S.cleared + 1); }
    else if (a === 'again') { close(); render(); open(S.cleared + 1); }
    else if (a === 'lv') { const n = levelUp(S, true); SND.play('lv'); toast(`契约等级升了 <b>${n}</b> 级，现在 Lv${S.lv}`); close(); TAB = 'home'; render(); }
    else if (a === 'gacha') { close(); TAB = 'gacha'; render(); }
    else if (a === 'claim') { const p = claimIdle(S, now()); toast(`收到灵气 <b>+${fmt(p.lq)}</b>${p.fu ? '，灵符 <b>+' + p.fu + '</b>' : ''}`); close(); TAB = 'home'; render(); }
    else if (a === 'team') { close(); TAB = 'beast'; render(); }
  }
  return { open, act, resize: () => { if (B) { resize(); V.forEach(v => { const [x, y] = pos(v.u.side, v.u.slot, v.u.boss); v.x = x; v.y = y; }); } } };
})();
