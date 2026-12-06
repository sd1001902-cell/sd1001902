/* ================= 战斗画面：上下对阵 =================
   敌方在上、我方在下，各站一个九宫格，前排靠着中间的阵线；画面近大远小。
   下面是队伍栏（头像、气血、怒气）和三块招式牌。grid.js 只管算，这里把 B.ev 里的事一件件演出来。 */
const FIGHT3 = (() => {
  let B, cv, g, W = 360, H = 480, K = 2, V = [], raf = 0, T = 0, last = 0, spd = 1, fast = false, tok = 0, bgCv = null, foe = null, team = null;
  let EF = [], NUM = [], PJ = [], banner = null, cut = null, hl = null, cur = -1, askU = null, selT = null, shake = 0, onPick = null, lastAct = null;
  const FY = [[.665, .785, .91], [.49, .405, .325]], SC = [[.92, .99, 1.06], [.84, .78, .72]], PX = [[1.05, 1.1, 1.15], [.99, .93, .87]];
  const pos = (side, row, col) => [W / 2 + (col - 1) * 104 * PX[side][row], H * FY[side][row], SC[side][row]];
  const sleep = ms => fast ? Promise.resolve() : new Promise(r => setTimeout(r, ms / spd));
  const MELEE = { dun: 1, zhan: 1, xi: 1 };

  function paintBg() {
    const [b, q] = mkCv(W, H, K); onC(q, () => {
      c.fillStyle = lgrad(0, 0, 0, H * .2, [[0, '#0d2230'], [1, '#2a6a80']]); c.fillRect(0, 0, W, H * .2);
      const r = rng(9), G = 'rgba(239,213,140,.8)';
      const pk = (x, by, w, h, top, bot, line) => { c.fillStyle = lgrad(0, by - h, 0, by, [[0, top], [1, bot]]); c.beginPath(); c.moveTo(x - w / 2, by); c.bezierCurveTo(x - w * .3, by - h * .35, x - w * .1, by - h * .75, x, by - h); c.bezierCurveTo(x + w * .09, by - h * .8, x + w * .32, by - h * .4, x + w / 2, by); c.fill(); if (line) { c.strokeStyle = line; c.lineWidth = 1; c.stroke(); } };
      for (let i = 0; i < 7; i++) pk(i * 60 + r() * 20, H * .2, 100, H * (.07 + r() * .05), '#2c6274', '#4a8088');
      for (let i = 0; i < 6; i++) pk(i * 72 + 10 + r() * 16, H * .215, 110, H * (.06 + r() * .07), '#2f86a6', '#2f7f6a', G);
      // 地：远处淡、近处深的赭
      c.fillStyle = lgrad(0, H * .2, 0, H, [[0, '#dcc596'], [.45, '#c2a570'], [1, '#8c6f44']]); c.fillRect(0, H * .205, W, H);
      c.globalAlpha = .4; c.drawImage(silkTex(360, 360, 4, 'rgba(0,0,0,0)'), 0, H * .2, W, H * .8); c.globalAlpha = 1;
      c.fillStyle = lgrad(0, H * .2, 0, H * .29, [[0, 'rgba(244,236,217,.75)'], [1, 'rgba(244,236,217,0)']]); c.fillRect(0, H * .2, W, H * .1);
      for (let i = 0; i < 46; i++) { const x = r() * W, y = H * (.26 + r() * .72); tuft(x, y, -1.4 - r() * .4, 5 + r() * 5, 1.6, 'rgba(70,90,50,.32)', .3); }
      // 阵位：一格一个圈
      for (const side of [0, 1]) for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) { const [x, y, s] = pos(side, row, col); c.fillStyle = side ? 'rgba(150,40,24,.16)' : 'rgba(31,100,128,.16)'; c.strokeStyle = side ? 'rgba(124,32,20,.55)' : 'rgba(22,66,86,.55)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(x, y, 44 * s, 12.5 * s, 0, 0, TAU); c.fill(); c.stroke(); c.lineWidth = .6; c.beginPath(); c.ellipse(x, y, 38 * s, 10 * s, 0, 0, TAU); c.stroke(); }
      for (const [x, y, s, sd] of [[26, H * .36, 1.3, 1], [W - 22, H * .44, 1.1, 2], [22, H * .75, 1.4, 3], [W - 26, H * .86, 1.5, 4]]) yunduo(x, y, s, 'rgba(250,244,226,.8)', sd);
      // 阵线：一道云气
      const ly = H * .565; c.fillStyle = lgrad(0, ly - 16, 0, ly + 16, [[0, 'rgba(244,236,217,0)'], [.5, 'rgba(244,236,217,.5)'], [1, 'rgba(244,236,217,0)']]); c.fillRect(0, ly - 16, W, 32);
      for (let i = 0; i < 9; i++) yunqi(18 + i * 41, ly, 6.5, i % 2 ? 2 : -1.2, i % 2 ? -1 : 1, 'rgba(184,50,31,.6)', 1.5, 2.2);
      c.fillStyle = lgrad(0, 0, W, 0, [[0, 'rgba(30,16,6,.34)'], [.14, 'rgba(30,16,6,0)'], [.86, 'rgba(30,16,6,0)'], [1, 'rgba(30,16,6,.34)']]); c.fillRect(0, 0, W, H);
      c.fillStyle = lgrad(0, H * .86, 0, H, [[0, 'rgba(30,16,6,0)'], [1, 'rgba(30,16,6,.4)']]); c.fillRect(0, H * .86, W, H * .14);
    }); bgCv = b;
  }
  function num(v, txt, col, size = 15) { NUM.push({ x: v.x + (Math.random() - .5) * 22, y: v.y - 62 * v.sc - Math.random() * 10, txt, col, size, t: 0 }); }
  function pop(v, txt, col = H3.jinL) { NUM.push({ x: v.x, y: v.y - 84 * v.sc, txt, col, size: 15, t: 0, brush: 1 }); }

  /* ---------- 把一件事演出来 ---------- */
  async function handle(e) {
    const v = e.u != null ? V[e.u] : null;
    switch (e.e) {
      case 'turn': cur = e.u; drawOrder(); drawPlates(V[e.u].u, -1); await sleep(150); break;
      case 'act': {
        const a = V[e.a], ts = e.ts.map(i => V[i]); lastAct = e; a.rage = e.rage != null ? e.rage : a.rage; drawPlates(a.u, e.m); drawTeam();
        if (e.m === 2) { SND.play('ult'); cut = { u: a.u, n: e.n, t: 0 }; await sleep(720); cut = null; }
        banner = { n: e.n, v: a, t: 0, ult: e.m === 2, charm: e.charm };
        hl = { sh: e.sh, ts, ally: e.ally, side: ts.length ? ts[0].u.side : a.u.side, t: 0 };
        if (!e.ally && ts.length) {
          if (MELEE[a.u.ty] || e.charm) { const tx = ts.reduce((s, t) => s + t.x, 0) / ts.length, ty = ts.reduce((s, t) => s + t.y, 0) / ts.length, far = a.u.ty === 'xi' ? .82 : .55; a.lg = { dx: (tx - a.x) * far, dy: (ty - a.y) * far, t: 0, d: .42 }; await sleep(170); }
          else { const col = EL_COL[BK[a.u.k].mat] || EL_COL.fire; for (const t of ts.slice(0, 6)) PJ.push({ x0: a.x, y0: a.y - 40 * a.sc, x1: t.x, y1: t.y - 34 * t.sc, t: 0, d: .2, col: col[0], col2: col[1] }); a.cast = .3; await sleep(210); }
          if (e.sh === 'row' || e.sh === 'col' || e.sh === 'all' || e.sh === 'backrow') shake = .12;
        } else { a.cast = .3; EF.push({ k: 'ring', x: a.x, y: a.y - 30 * a.sc, t: 0, col: 'rgba(99,181,155,.9)' }); await sleep(170); }
        break; }
      case 'hit': {
        const d = V[e.d]; d.hp = e.hp; d.sh = e.sh; d.rage = e.rage; d.flash = .16; d.kick = .16;
        if (e.k === 'burn') num(d, e.v, '#f08a3a', 14); else if (e.k === 'thorn') { num(d, e.v, '#d8b23a', 13); } else if (e.k === 'guard') { num(d, e.v, '#cfc4a8', 13); }
        else { num(d, e.v, e.crit ? '#ffd76a' : d.u.side ? '#fff6e0' : '#ff8a70', e.crit ? 21 : 16); EF.push({ k: 'slash', x: d.x, y: d.y - 34 * d.sc, t: 0, a: Math.random() * 1.2 - .6, col: e.ult ? 'rgba(222,93,62,.95)' : 'rgba(27,21,17,.85)' }); if (e.crit || e.ult) shake = Math.max(shake, .14); }
        SND.play(e.crit ? 'crit' : 'hit'); drawTeam(); await sleep(e.k ? 70 : 55); break; }
      case 'heal': { const d = V[e.d]; d.hp = e.hp; num(d, '+' + e.v, '#7fe0a8', 15); EF.push({ k: 'ring', x: d.x, y: d.y - 30 * d.sc, t: 0, col: 'rgba(127,224,168,.9)' }); SND.play('heal'); drawTeam(); await sleep(70); break; }
      case 'shield': V[e.d].sh = e.sh; pop(V[e.d], '盾', '#e8d48a'); await sleep(40); break;
      case 'st': if (e.on) { if (!v.st[e.k]) pop(v, ST3[e.k][2].split('：')[0], ST3[e.k][1]); v.st[e.k] = 1; await sleep(50); } else delete v.st[e.k]; break;
      case 'guard': pop(V[e.g], '挡', '#e8d48a'); EF.push({ k: 'link', x: V[e.g].x, y: V[e.g].y - 30, x1: V[e.d].x, y1: V[e.d].y - 30, t: 0 }); break;
      case 'talent': pop(v, e.n, H3.jinL); await sleep(160); break;
      case 'resist': pop(v, '不中招', '#7fe0a8'); await sleep(80); break;
      case 'pull': pop(v, '提前', '#7fe0a8'); drawOrder(); await sleep(40); break;
      case 'push': pop(v, '推后', '#cfc4a8'); drawOrder(); break;
      case 'rage': v.rage = e.v; drawTeam(); break;
      case 'skip': pop(v, '晕着', '#d8b23a'); await sleep(260); break;
      case 'die': v.dead = 1; SND.play('die'); drawTeam(); drawOrder(); await sleep(190); break;
      case 'revive': v.dead = 0; v.alpha = 1; v.hp = e.hp; v.st = {}; pop(v, '复生', '#ffd76a'); EF.push({ k: 'ring', x: v.x, y: v.y - 30 * v.sc, t: 0, col: 'rgba(255,215,106,.95)' }); drawTeam(); await sleep(260); break;
      case 'end': await sleep(350); result(e.win); break;
    }
  }
  async function loop(my) {
    while (my === tok) {
      if (!B.ev.length) { if (B.over) break; if (B.wait != null) { if (fast || !S.set.manual) { B.manual = false; B.input(B.ai(B.units[B.wait])); continue; } await ask(B.units[B.wait]); continue; } B.manual = !!S.set.manual && !fast; B.step(); continue; }
      await handle(B.ev.shift());
    }
  }
  function ask(u) { askU = u; selT = null; drawPlates(u, -1, true); return new Promise(res => { onPick = mi => { if (!B.canUse(u, mi)) return; const lg = B.legal(u, mi); onPick = null; askU = null; const t = selT != null && lg.some(x => x.id === selT) ? selT : null; selT = null; B.input(mi, t); res(); }; }); }

  /* ---------- 画 ---------- */
  function frame(now) {
    raf = requestAnimationFrame(frame); if (!cv || !cv.isConnected) return;
    const dt = Math.min(.05, (now - last) / 1000 || 0) * (fast ? 3 : spd); last = now; T += dt;
    g.setTransform(K, 0, 0, K, 0, 0); let ox = 0, oy = 0; if (shake > 0) { shake -= dt; ox = (Math.random() - .5) * 7; oy = (Math.random() - .5) * 5; }
    g.drawImage(bgCv, ox, oy, W, H); g.translate(ox, oy);
    onC(g, () => {
      // 这一招打到哪一片
      if (hl) { hl.t += dt; const u = Math.min(1, hl.t / .16), al = hl.t < .45 ? 1 : Math.max(0, 1 - (hl.t - .45) / .25), col = hl.ally ? `rgba(63,160,128,${.34 * al})` : `rgba(206,62,36,${.36 * al})`, ts = hl.ts;
        if (al <= 0 || !ts.length) hl = null;
        else if (hl.sh === 'row' || hl.sh === 'backrow' || hl.sh === 'rowA') { const y = ts[0].y, s = ts[0].sc; brushP(qPts(14, y - 4, W / 2, y - 12 * s, 14 + (W - 28) * u, y - 4, 16), W_LEAF(46 * s, .35), col); }
        else if (hl.sh === 'col') { const x = ts[0].x, ys = ts.map(t => t.y), y0 = Math.max(...ys) + 10, y1 = Math.min(...ys) - 70; brushP(qPts(x, hl.side ? y0 : y0, x + 5, (y0 + y1) / 2, x, y0 + (y1 - y0) * u, 16), W_LEAF(64, .35), col); }
        else if (hl.sh === 'all' || hl.sh === 'allies' || hl.sh === 'rand') { c.fillStyle = col; const y0 = hl.side ? H * .22 : H * .58; c.fillRect(8, y0, W - 16, H * (hl.side ? .31 : .38) * u); }
        else for (const t of ts) { c.strokeStyle = col.replace(/[\d.]+\)$/, `${.95 * al})`); c.lineWidth = 2.4; c.beginPath(); c.ellipse(t.x, t.y, 40 * t.sc * (1.4 - .4 * u), 11 * t.sc * (1.4 - .4 * u), 0, 0, TAU); c.stroke(); } }
      // 异兽：远的先画
      for (const v of V.slice().sort((a, b) => a.y - b.y)) {
        const u = v.u; if (v.dead) { v.alpha = Math.max(0, v.alpha - dt * 2.4); if (v.alpha <= 0) continue; }
        let x = v.x, y = v.y, atk = 0; if (v.lg) { v.lg.t += dt; const p = Math.min(1, v.lg.t / v.lg.d), k = Math.sin(p * Math.PI); x += v.lg.dx * k; y += v.lg.dy * k; atk = k; if (p >= 1) v.lg = null; }
        if (v.cast > 0) { v.cast -= dt; atk = Math.max(atk, Math.sin(Math.max(0, v.cast) / .3 * Math.PI)); }
        if (v.kick > 0) { v.kick -= dt; y += (u.side ? -1 : 1) * 5 * v.kick / .16; } if (v.flash > 0) v.flash -= dt;
        const sc = v.sc * (ART_SCALE[u.k] || 1);
        if (u.id === cur && !v.dead) { c.strokeStyle = 'rgba(239,213,140,.95)'; c.lineWidth = 2; c.beginPath(); c.ellipse(v.x, v.y, 40 * v.sc, 11 * v.sc, 0, 0, TAU); c.stroke(); c.fillStyle = 'rgba(239,213,140,.22)'; c.fill(); }
        c.save(); c.globalAlpha = v.alpha; c.translate(x, y - 30 * sc); c.scale((u.side ? -1 : 1) * sc, sc); drawBeast(u.k, { aw: u.aw, atk, fx: v.flash > 0, st: !!v.st.stun }, T + u.id * 1.3); c.restore();
        if (v.dead) continue;
        // 血条、盾、状态
        const bw = 46, bx = v.x - bw / 2, by = v.y - 80 * v.sc - 6;
        c.fillStyle = 'rgba(12,9,7,.85)'; c.fillRect(bx - 1, by - 1, bw + 2, 7); c.fillStyle = u.side ? '#d9482f' : '#4fb08a'; c.fillRect(bx, by, bw * Math.max(0, v.hp / u.maxhp), 5);
        if (v.sh > 0) { c.fillStyle = 'rgba(239,213,140,.95)'; c.fillRect(bx, by - 2.5, bw * Math.min(1, v.sh / u.maxhp * 2), 2); }
        let i = 0; for (const k in v.st) { if (i > 4) break; const sx = bx + 5 + i * 11; c.fillStyle = ST3[k][1]; c.beginPath(); c.arc(sx, by + 12.5, 5.2, 0, TAU); c.fill(); c.fillStyle = '#fff6e0'; c.font = `8.5px ${FT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ST3[k][0], sx, by + 13); i++; }
        if (askU && u.side === 1 && u.id === selT) { c.fillStyle = H3.zhuL; c.beginPath(); c.moveTo(v.x - 7, by - 16); c.lineTo(v.x + 7, by - 16); c.lineTo(v.x, by - 5); c.fill(); }
      }
      // 飞的东西、刀光、圈
      PJ = PJ.filter(p => { p.t += dt; const u = Math.min(1, p.t / p.d), x = lerp(p.x0, p.x1, u), y = lerp(p.y0, p.y1, u) - Math.sin(u * Math.PI) * 14; glow(x, y, 13, p.col); c.fillStyle = p.col2; c.beginPath(); c.arc(x, y, 3.4, 0, TAU); c.fill(); brushP(qPts(lerp(p.x0, p.x1, Math.max(0, u - .3)), lerp(p.y0, p.y1, Math.max(0, u - .3)), x, y, x, y, 6), W_TAPER(.5, 5), p.col); return u < 1; });
      EF = EF.filter(f => { f.t += dt; const u = f.t / .3; if (u >= 1) return false;
        if (f.k === 'slash') { c.save(); c.translate(f.x, f.y); c.rotate(f.a); c.globalAlpha = 1 - u * u; brushP(qPts(-26, -8, 0, 6, -26 + 52 * Math.min(1, u * 2.4), -8, 10), W_LEAF(7), f.col); c.restore(); }
        else if (f.k === 'ring') { c.strokeStyle = f.col; c.globalAlpha = 1 - u; c.lineWidth = 2.5; c.beginPath(); c.arc(f.x, f.y, 14 + u * 30, 0, TAU); c.stroke(); c.globalAlpha = 1; }
        else if (f.k === 'link') { c.strokeStyle = `rgba(232,212,138,${1 - u})`; c.lineWidth = 2; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(f.x, f.y); c.lineTo(f.x1, f.y1); c.stroke(); c.setLineDash([]); }
        return true; });
      NUM = NUM.filter(n => { n.t += dt; const u = n.t / .85; if (u >= 1) return false; c.globalAlpha = u < .7 ? 1 : 1 - (u - .7) / .3; c.font = n.brush ? `${n.size}px ${FT}` : `700 ${n.size}px Georgia,"Times New Roman",serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const y = n.y - 26 * (1 - Math.pow(1 - u, 2)); c.lineWidth = 3; c.strokeStyle = 'rgba(20,12,6,.9)'; c.strokeText(n.txt, n.x, y); c.fillStyle = n.col; c.fillText(n.txt, n.x, y); c.globalAlpha = 1; return true; });
      // 招名
      if (banner) { banner.t += dt; const u = banner.t / .8; if (u >= 1) banner = null; else { const v = banner.v, al = u < .1 ? u / .1 : u > .75 ? (1 - u) / .25 : 1, y = v.u.side ? Math.max(H * .245, v.y - 104 * v.sc) : v.y - 104 * v.sc; c.globalAlpha = al; c.font = `19px ${FT}`; const tw = c.measureText(banner.n).width + 18, x = clamp(v.x, tw / 2 + 6, W - tw / 2 - 6);
          c.fillStyle = banner.charm ? '#b04a7a' : banner.ult ? H3.zhu : 'rgba(23,18,15,.92)'; c.fillRect(x - tw / 2, y - 14, tw, 28); c.strokeStyle = H3.jinL; c.lineWidth = 1; c.strokeRect(x - tw / 2 + 2, y - 12, tw - 4, 24); c.fillStyle = '#fff3d6'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(banner.n, x, y + 1); c.globalAlpha = 1; } }
      // 大招特写：一道漆带，兽的大像，招名，一方印
      if (cut) { cut.t += dt; const u = Math.min(1, cut.t / .72), al = u < .12 ? u / .12 : u > .85 ? (1 - u) / .15 : 1, e = cut.u.side, y0 = H * .4, hh = 104, sl = (1 - Math.min(1, u / .18)) * 60 * (e ? 1 : -1);
        c.globalAlpha = al * .55; c.fillStyle = '#0c0907'; c.fillRect(0, 0, W, H); c.globalAlpha = al;
        c.fillStyle = lgrad(0, y0, 0, y0 + hh, [[0, '#2a1a14'], [.5, '#17120f'], [1, '#2a1a14']]); c.fillRect(0, y0, W, hh); c.fillStyle = H3.zhu; c.fillRect(0, y0, W, 4); c.fillRect(0, y0 + hh - 4, W, 4); c.fillStyle = H3.jinL; c.fillRect(0, y0 + 4, W, 1); c.fillRect(0, y0 + hh - 5, W, 1);
        for (let i = 0; i < 7; i++) yunqi(30 + i * 52 + sl * .3, y0 + hh / 2 + (i % 2 ? 22 : -22), 12, i, 1, 'rgba(184,50,31,.3)', 2.4, 2);
        c.save(); c.beginPath(); c.rect(0, y0 + 5, W, hh - 10); c.clip(); const f = ART_FRAME[cut.u.k] || [0, 0, 1.2], s = 2.3; glow((e ? W - 96 : 96) + sl, y0 + hh / 2, 86, 'rgba(240,186,84,.4)');
        c.translate((e ? W - 96 : 96) + sl - f[0] * s * (e ? -1 : 1), y0 + hh / 2 + 8 - f[1] * s); c.scale(e ? -s : s, s); drawBeast(cut.u.k, { aw: cut.u.aw, atk: .5 }, T); c.restore();
        c.font = `42px ${FT}`; c.textAlign = e ? 'left' : 'right'; c.textBaseline = 'middle'; const tx = (e ? 20 : W - 20) - sl * .6; c.lineWidth = 5; c.strokeStyle = '#0c0907'; c.strokeText(cut.n, tx, y0 + hh / 2 - 6); c.fillStyle = H3.jinL; c.fillText(cut.n, tx, y0 + hh / 2 - 6);
        c.font = `15px ${FT}`; c.fillStyle = '#eadfc6'; c.fillText(cut.u.name + ' · ' + SHAPES[cut.u.kit.mv[2].sh], tx, y0 + hh / 2 + 28); c.globalAlpha = 1; }
    });
  }
  /* ---------- 下面的栏 ---------- */
  function drawOrder() { const el = $('#bt .order'); if (el) el.innerHTML = '<small>出手</small>' + B.order(9).map((id, i) => { const u = B.units[id]; return `<img class="${i === 0 ? 'f' : ''}" src="${tokenURL3(u.k, u.side)}" alt="${u.name}">`; }).join(''); }
  function drawTeam() { for (const v of V) { if (v.u.side) continue; const el = $(`#bt .tm[data-u="${v.u.id}"]`); if (!el) continue; el.classList.toggle('dead', !!v.dead); el.classList.toggle('cur', v.u.id === cur); el.querySelector('.hp i').style.width = Math.max(0, v.hp / v.u.maxhp * 100) + '%'; const rg = el.querySelector('.rg'); rg.firstChild.style.width = (v.rage || 0) + '%'; rg.classList.toggle('full', v.rage >= 100); } }
  function drawPlates(u, used, can) {
    const el = $('#bt .plates'); if (!el) return; const v = V[u.id];
    el.innerHTML = `<div class="who"><span>${u.side ? '敌 · ' : ''}${u.name} · ${TYPES[u.ty][1]} · ${u.kit.tal.n}</span><small>${can ? '点一招；先点敌人可以换目标' : S.set.manual ? '手动' : '自动出招中'}</small></div>` + u.kit.mv.map((m, i) => { const ok = i === 0 || (i === 1 ? u.cd <= 0 : (v.rage || 0) >= 100);
      return `<button class="pl${i === 2 && (ok || used === 2) ? ' ult' : ''}${used === i ? ' use' : ''}${(can && !ok) || (!can && used >= 0 && used !== i) || (!can && used < 0 && !ok) ? ' off' : ''}" data-f="mv" data-i="${i}" ${can && ok ? '' : 'disabled'}>${shapeHTML(m.sh)}<b>${m.n}</b><small>${m.d}</small>${i === 1 && u.cd > 0 && used !== 1 ? `<em>还要${u.cd}回合</em>` : i === 2 && !ok && used !== 2 ? `<em>怒气${Math.round(v.rage || 0)}</em>` : ''}</button>`; }).join('');
  }
  function result(win) {
    SND.play(win ? 'win' : 'lose'); const ours = B.units.filter(u => u.side === 0), mx = Math.max(1, ...ours.map(u => u.dealt + u.healed));
    $('#res').innerHTML = `<div class="rs"><div class="big${win ? '' : ' lose'}">${win ? '胜' : '负'}</div><h4>${win ? '打赢了' : '没打过'} · 一共 ${B.turn} 手 · ${win ? '换个阵再试试别的搭配' : '换个站位，或者换一只上来'}</h4>
      ${ours.map(u => `<div class="dm"><img src="${tokenURL3(u.k)}" alt=""><b>${u.name}</b><div class="b"><i style="width:${(u.dealt + u.healed) / mx * 100}%"></i></div><span>${fmt(u.dealt)}${u.healed ? ' +' + fmt(u.healed) : ''}</span></div>`).join('')}
      <div class="btns"><button class="btn" data-f="bz">换阵</button><button class="btn red" data-f="again">再打一次</button></div></div>`;
    $('#res').classList.add('on');
  }
  function start() {
    tok++; fast = false; spd = S.set.spd || 1; EF = []; NUM = []; PJ = []; banner = cut = hl = null; cur = -1; askU = null; onPick = null; $('#res').classList.remove('on');
    B = makeGrid(team.map(s => ({ ...s })), foe.team.map(s => ({ ...s, mul: foe.mul })), { manual: !!S.set.manual });
    V = B.units.map(u => { const [x, y, sc] = pos(u.side, u.row, u.col); return { u, x, y, sc, hp: u.hp, sh: 0, rage: u.rage, st: {}, alpha: 1, dead: 0, flash: 0, kick: 0, cast: 0, lg: null }; });
    $('#bt .team').innerHTML = V.filter(v => !v.u.side).map(v => `<div class="tm" data-u="${v.u.id}"><img src="${tokenURL3(v.u.k)}" alt="${v.u.name}"><div class="bars"><div class="hp"><i></i></div><div class="rg"><i></i></div></div></div>`).join('');
    B.ev.length = 0; drawTeam(); drawOrder(); drawPlates(B.units[B.order(1)[0]], -1); hud(); loop(tok);
  }
  function hud() { $('#bt .hrow').innerHTML = `<h3>招摇之山 · ${foe.n}</h3><button class="hb${S.set.manual ? ' on' : ''}" data-f="mode">${S.set.manual ? '手动' : '自动'}</button><button class="hb" data-f="spd">${spd}倍</button><button class="hb" data-f="skip">跳过</button><button class="hb" data-f="quit">撤</button>`; }
  function open(t, f) {
    team = t; foe = f; const el = $('#bt');
    el.innerHTML = `<div class="arena"><canvas></canvas><div class="hud"><div class="hrow"></div><div class="order"></div></div></div><div class="team"></div><div class="plates"></div><div id="res"></div>`; el.classList.add('on');
    cv = el.querySelector('canvas'); g = cv.getContext('2d'); const bw = cv.clientWidth || 360, bh = cv.clientHeight || 480; W = 360; H = Math.round(360 * bh / bw); K = Math.min(3, (window.devicePixelRatio || 1) * bw / 360); cv.width = Math.round(W * K); cv.height = Math.round(H * K);
    paintBg(); if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } start();
  }
  function close() { tok++; cancelAnimationFrame(raf); raf = 0; cv = null; $('#bt').classList.remove('on'); $('#bt').innerHTML = ''; render(); }
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-f]');
    if (!el) { if (cv && e.target === cv && askU) { const b = cv.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * W, y = (e.clientY - b.top) / b.height * H; let best = null, bd = 46; for (const v of V) { if (v.dead || !v.u.side) continue; const d = Math.hypot(v.x - x, v.y - 34 * v.sc - y); if (d < bd) { bd = d; best = v; } } if (best) { selT = best.u.id; SND.play('tap'); } } return; }
    const f = el.dataset.f; SND.play('tap');
    if (f === 'mv') { if (onPick) onPick(+el.dataset.i); }
    else if (f === 'mode') { S.set.manual = S.set.manual ? 0 : 1; saveYB(); hud(); if (!S.set.manual && onPick) { const u = askU; onPick = null; askU = null; B.manual = false; B.input(B.ai(u)); loop(tok); } }
    else if (f === 'spd') { spd = spd >= 3 ? 1 : spd + 1; S.set.spd = spd; saveYB(); hud(); }
    else if (f === 'skip') { fast = true; if (onPick) { const u = askU; onPick = null; askU = null; B.manual = false; B.input(B.ai(u)); loop(tok); } }
    else if (f === 'quit' || f === 'bz') close();
    else if (f === 'again') start();
  });
  return { open, close, get B() { return B; }, get cut() { return cut; }, get asking() { return !!askU; } };
})();
