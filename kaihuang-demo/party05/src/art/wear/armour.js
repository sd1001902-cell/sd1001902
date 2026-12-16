  /* ================= 身后：披风、飘带、箭袋 ================= */
  function back(K) {
    if(drFast&&K.G.compact)K.G=K.G.compact;
    const { G, t, mv, flut, sw, hw, hipY, shY, leg } = K, ch = G.chest, cp = G.cape;
    if(G.back&&FINE)drCloak(K,G.back);
    else if (cp && !G.back && UCAPE[ch.u]) UCAPE[ch.u](ch, K, cp);      /* 团本紫装（卯）：自己的披风 */
    else if (cp && FINE) drCloak(K,ch);
    else if (cp) {
      const w = Math.sin(t * 2.4) * 1.6 + mv * 3 + flut * 2.5, len = cp === 1 ? .25 : cp === 2 ? .75 : 1, tx = -hw - 3 - 3 * len - w * (1 + .6 * len), ty = lerp(hipY + 4, -3, len) - flut * 3 * len, cy = lerp(hipY + 1, -leg * .45, len);
      c.beginPath(); c.moveTo(-sw * .78, shY + 1); c.lineTo(sw * .3, shY + 1); c.lineTo(hw * .2, hipY + 2); c.quadraticCurveTo(-hw - 3 - w, cy, tx, ty);
      if (cp === 1) { c.lineTo(tx + 2.4, ty - 3); c.lineTo(tx + 1.2, ty - 5.5) }         // 旧披风：下摆撕了个口
      c.quadraticCurveTo(-sw - 5 - w * .6, lerp(shY + 9, hipY, len), -sw * .78, shY + 1); c.closePath(); fs(G.capeCol, 1.3);
      if (FINE && !smallBattle && cp > 1) { c.save(); c.clip(); capeLight(sw, shY, tx, ty, w); c.restore() }
      c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-sw * .5, shY + 6); c.quadraticCurveTo(-hw - 2 - w * .8, lerp(shY + 10, -leg * .6, len), lerp(-sw * .95, -hw - 4 - w * 1.4, len), ty - 2); c.stroke();
      if (cp >= 3) { c.strokeStyle = ch.c3; c.lineWidth = 1.1; c.beginPath(); c.moveTo(hw * .2, hipY + 2); c.quadraticCurveTo(-hw - 3 - w, cy, tx, ty); c.stroke() }
    }
    if (FINE && G.body==='hanfu' && ch.e>=5) drSilk(K,ch);
    else if (G.body === 'hanfu' && ch.e >= 5) { const w = Math.sin(t * 1.8) * 2; c.beginPath(); c.moveTo(-sw * .6, shY + 3); c.bezierCurveTo(-sw - 12 - w, shY - 10 - flut * 5, -sw - 16 + w, shY + 14, -sw - 7 - w, hipY + 12); c.strokeStyle = INK; c.lineWidth = 4.4; c.lineCap = 'round'; c.stroke(); c.strokeStyle = ch.u ? ch.c3 : ch.c2; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = ch.u ? '#ffffff' : ch.c3; c.lineWidth = .8; c.stroke() }
    if (!G.shoulder&&ch.u === 'zhuhuai') { /* 远侧肩上的两只角 */ for (const [dx, k] of [[0, 1], [3.2, .72]]) { const bx = -sw * .86 + dx, by = shY + 1.5; c.beginPath(); c.moveTo(bx - 1.6, by); c.quadraticCurveTo(bx - 7 * k, by - 2 * k, bx - 6.5 * k, by - 9 * k); c.quadraticCurveTo(bx - 3 * k, by - 4 * k, bx + 1.6, by - 1); c.closePath(); fs(dx ? dk(BONE, .86) : BONE, 1.1) } }
    if (!G.shoulder&&ch.u === 'shell') { for (const [dx, dy, a, l] of [[-.9, 1, -.7, 9], [-.6, 0, -.25, 7]]) { c.save(); c.translate(sw * dx, shY + dy); c.rotate(a); shard(0, 0, 2.2, l, ch.c3); c.restore() } }
    if (!G.shoulder&&UBACK[ch.u]) UBACK[ch.u](ch, K);      /* 团本紫装（卯）：远侧肩上的、身后的 */
    deco(ch, 'back', ch, K); deco(G.legs, 'back', G.legs, K);
  }
  /* 一根晶刺：底在 (x,y)，朝上长 l */
  function shard(x, y, w, l, col) { poly([x - w, y, x - w * .7, y - l * .62, x, y - l, x + w * .8, y - l * .55, x + w, y], col, 1); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = .8; c.beginPath(); c.moveTo(x - w * .1, y - l * .9); c.lineTo(x - w * .25, y - 1); c.stroke() }
  function quiver(K) {
    const { G, sw, shY } = K, wp = G.wp; if (!wp || (wp.k !== 'bow' && wp.k !== 'jiaogong')) return; const e = wp.e, star = wp.u === 'starbow';
    c.save(); c.translate(-sw * .7, shY + 6); c.rotate(-.35); poly([-2.4, -9, 2.4, -9, 1.8, 7, -1.8, 7], wp.u ? wp.c2 : e >= 3 ? wp.c3 : e >= 1 ? '#5a3a26' : '#6a5a48', 1.1);
    if (e >= 4) { c.strokeStyle = wp.u ? wp.c3 : '#3a2a1e'; c.lineWidth = 1; c.beginPath(); c.moveTo(-2.3, -6); c.lineTo(2.3, -6); c.moveTo(-1.9, 4); c.lineTo(1.9, 4); c.stroke() }
    for (const dx of e >= 1 ? [-1.5, 0, 1.5] : [-1, 1]) { limb([dx, -9, dx * 1.4, -13], .8, '#d8ccb0'); poly([dx * 1.4 - 1.3, -13, dx * 1.4, -16.5, dx * 1.4 + 1.3, -13], star ? CYAN : wp.u === 'sinewbow' ? (dx ? '#8a8478' : BONE) : dx ? (e >= 2 ? '#b8321f' : '#8a7a68') : '#f4ecd8', .6) } c.restore();
  }

  /* ================= 手臂、手 ================= */
  const along = (A, k) => [lerp(A[2], A[4], k), lerp(A[3], A[5], k)];
  function cuffBand(A, k, w, col, lw) { const [x, y] = along(A, k), dx = A[4] - A[2], dy = A[5] - A[3], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w; c.beginPath(); c.moveTo(x - nx, y - ny); c.lineTo(x + nx, y + ny); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'butt'; c.stroke();
    if (FINE && lw >= 1.1 && col !== INK) {
      lineC(x - nx * .85, y - ny * .85, x - nx * .24, y - ny * .24, foldLight, lw * .78);
      lineC(x + nx * .26, y + ny * .26, x + nx * .86, y + ny * .86, seamShade, lw * .91);
    }
    c.lineCap = 'round'
  }
  function arm(K, A, far) {
    const { G, lim, flut, t } = K, ch = G.chest, body = G.body, e = ch.e, col = G.sleeve;
    limb(A, (far ? 4.3 : 4.6) * lim, far ? sh(col, .8) : col);
    if (FINE && !far && !drFast) {
      sleeveLight(A, 0, 2.28 * lim, body === 'plate');
      if (!G.hands && body !== 'robe' && body !== 'hanfu') sleeveLight(A, 2, 2.28 * lim, body === 'plate');
    }
    if (FINE && ch.id && (body==='robe'||body==='hanfu')) drSleeve(K,A,ch,far);
    else if (body === 'robe' || body === 'hanfu') sleeveCuff(A, lim, body, far ? sh(ch.c1, .78) : ch.c1, e <= 1 ? sh(ch.c1, .7) : ch.c3, flut, t);
    else if (body === 'plate' && e >= 2) { ell(A[2], A[3], 2.5 * lim, 2.5 * lim, far ? ch.c1f : ch.c1, 1); if (FINE && !far) curvedLight(A[2], A[3], 2.36 * lim, 2.36 * lim, true); if (e >= 4) ell(A[2], A[3], .9, .9, ch.c3, 0) }
    else if ((body === 'leather' || body === 'duanda') && e >= 3 && !G.hands) { cuffBand(A, .45, 2.4 * lim, ch.c3, 1.2); cuffBand(A, .7, 2.4 * lim, ch.c3, 1.2) }
    else if (body === 'lamellar' && e >= 4) cuffBand(A, .12, 2.5 * lim, ch.c3, 1.2);
    if (UARM[ch.u]) UARM[ch.u](ch, K, A, far);      /* 团本紫装（卯）：袖口、护臂 */
    deco(ch, 'arm', ch, K, A, far);
  }
  function hand(K, A, far, only) {
    const { G, B, lim } = K, hs = G.hands, hx = A[4], hy = A[5], r = (far ? 2.5 : 2.7) * lim;
    if (FINE&&!hs) { drGrip(K,A,far,null);return }
    if (!hs) { ell(hx, hy, r, r, far ? sh(B.skin, .82) : B.skin, 1.1); if (FINE && !far) curvedLight(hx, hy, r, r, null); return }
    const m = hs.mat, e = hs.e, ca = far ? hs.caf : hs.ca, k0 = m === 'plate' ? .4 : m === 'leather' ? .5 : .62, q = along(A, k0);
    if (!only) {
      if (hs.u && UHAND[hs.u]) UHAND[hs.u](hs, K, A, far, q);
      else if(FINE)drBracer(K,A,far,hs);
      else if (m === 'plate') { /* 手甲：喇叭口的护腕 */ const dx = hx - q[0], dy = hy - q[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w0 = (e >= 4 ? 3.9 : 3.4) * lim, w1 = 2.5 * lim; poly([q[0] - nx * w0, q[1] - ny * w0, q[0] + nx * w0, q[1] + ny * w0, hx + nx * w1, hy + ny * w1, hx - nx * w1, hy - ny * w1], ca, 1.1); if (e >= 3) cuffBand(A, k0 + .06, w0 * .9, hs.c3, 1.1); if (e <= 1) cuffBand(A, .72, 2.6 * lim, 'rgba(0,0,0,.4)', .8) }
      else if (m === 'leather') { limb([q[0], q[1], hx, hy], 5 * lim, ca); if (e >= 4) { const dx = hx - q[0], dy = hy - q[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; fur(q[0] - nx * 3 * lim, q[1] - ny * 3 * lim, q[0] + nx * 3 * lim, q[1] + ny * 3 * lim, 4, 2.2, e >= 5 ? '#6a6272' : FURC, -dx / l, -dy / l, .9) } else if (e >= 2) cuffBand(A, k0 + .05, 2.7 * lim, e >= 3 ? hs.c3 : 'rgba(255,255,255,.25)', 1.1); if (e <= 1) cuffBand(A, .78, 2.6 * lim, 'rgba(0,0,0,.4)', .8) }
      else { limb([q[0], q[1], hx, hy], 4.7 * lim, ca); if (e >= 3) cuffBand(A, k0 + .05, 2.6 * lim, hs.c3, 1.2); else if (e <= 1) { cuffBand(A, .72, 2.5 * lim, 'rgba(0,0,0,.35)', .8); cuffBand(A, .86, 2.5 * lim, 'rgba(0,0,0,.35)', .8) } }
    }
    if (FINE && hs.u && !only && !far && !drFast) {
      const start = hs.u && UHAND[hs.u] && hs.u !== 'scav' && hs.u !== 'fourhorn' ? along(A, .23) : q;
      bracerLight(start, hx, hy, lim, m);
    }
    if (!only && hs.th && !hs.u) { const dx = A[2] - hx, dy = A[3] - hy, l = Math.hypot(dx, dy) || 1, ang = Math.atan2(dx, -dy), T_ = hs.th; if (m === 'plate') { for (const k of [-1, 0, 1]) { const ux = -dx / l, uy = -dy / l, nx = -uy, ny = ux, bx = hx + ux * 1.6 * lim + nx * k * 1.9, by = hy + uy * 1.6 * lim + ny * k * 1.9; poly([bx - nx, by - ny, bx + ux * 5 + nx * k * .9 + nx * 1.2, by + uy * 5 + ny * k * .9 + ny * 1.2, bx + nx, by + ny], T_.a, .8) } cuffBand(A, k0 + .06, 3 * lim, T_.b, 1.4) } else { feather(q[0], q[1], ang - .5, 7.5, 1.7, T_.a, T_.b); feather(q[0], q[1], ang + .35, 6.5, 1.6, hs.thk === 'qinpi' ? T_.b : T_.a, hs.thk === 'qinpi' ? null : T_.b) } }
    if(FINE){
      drGrip(K,A,far,hs);
      if (UHAND2[hs.u]) UHAND2[hs.u](hs, K, A, far, r);
      deco(hs, 'hand', hs, K, A, far, r, !!only);return
    }
    if (hs.u === 'scav') { ell(hx, hy, r, r, far ? sh(B.skin, .82) : B.skin, 1.1); if (FINE && !far) curvedLight(hx, hy, r, r, null); c.strokeStyle = ca; c.lineWidth = 2.2; c.beginPath(); c.moveTo(hx - r * .7, hy - r * .5); c.lineTo(hx + r * .5, hy + r * .7); c.stroke(); return }
    ell(hx, hy, r + (m === 'plate' ? .3 : 0), r + (m === 'plate' ? .3 : 0), m === 'plate' ? (far ? sh(hs.c1, .66) : sh(hs.c1, .84)) : ca, 1.1);
    if (FINE && !far) curvedLight(hx, hy, r, r, m === 'plate');
    else if (m === 'plate') { c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.arc(hx - r * .25, hy - r * .3, r * .32, 0, TAU); c.fill() }
    if (e >= 5 && !far && !hs.u) { ell(hx, hy, 1, 1, m === 'plate' ? '#7fd0ff' : hs.c3, .5) }
    if (FINE && !far && m === 'plate' && !hs.u && e < 5) {
      poly([hx - r * .53, hy - r * .61, hx - r * .17, hy - r * .7,
        hx + r * .46, hy + r * .03, hx + r * .23, hy + r * .16], 'rgba(242,248,255,.31)', 0);
    }
    if (FINE && !far && m !== 'plate' && !hs.u) {
      const d = dirA(A);
      c.beginPath(); c.moveTo(hx - d.nx * r * .8, hy - d.ny * r * .8);
      c.quadraticCurveTo(hx + d.ux * r * .54, hy + d.uy * r * .54,
        hx - d.ux * r * .45 + d.nx * r * .34, hy - d.uy * r * .45 + d.ny * r * .34);
      c.strokeStyle = seamShade; c.lineWidth = r * .26; c.stroke();
    }
    if (UHAND2[hs.u]) UHAND2[hs.u](hs, K, A, far, r);      /* 团本紫装（卯）：拳头上面的东西（獠牙、爪、链环） */
    deco(hs, 'hand', hs, K, A, far, r, !!only);
  }
  const UHAND = {
    /* 拾荒者手套：东拼西凑的布条，打着补丁，露着手指 */
    scav(s, K, A, far, q) { const lim = K.lim, hx = A[4], hy = A[5]; limb([q[0], q[1], hx, hy], 4.8 * lim, far ? s.caf : s.ca); cuffBand(A, .7, 2.6 * lim, s.c4, 1.1); cuffBand(A, .86, 2.6 * lim, s.c4, 1.1); { const m = along(A, .56); poly([m[0] - 1.6, m[1] - 1.6, m[0] + 1.6, m[1] - 1.4, m[0] + 1.4, m[1] + 1.6, m[0] - 1.6, m[1] + 1.4], s.c3, .7) } const w = Math.sin(K.t * 3 + (far ? 1 : 0)) * 1.2; limb([q[0], q[1], q[0] - 3 - w, q[1] + 3.5], 1.2, s.c4); limb([q[0], q[1], q[0] - 1 + w, q[1] + 4.5], 1.2, s.ca) },
    /* 凶猿护手：小臂一圈红毛，拳面三根骨爪 */
    ape(s, K, A, far, q) { const lim = K.lim, hx = A[4], hy = A[5], dx = hx - A[2], dy = hy - A[3], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux, col = far ? s.caf : s.ca, p0 = along(A, .3), p1 = along(A, .92);
      for (const sg of [-1, 1]) fur(p0[0] + nx * sg * 2 * lim, p0[1] + ny * sg * 2 * lim, p1[0] + nx * sg * 2 * lim, p1[1] + ny * sg * 2 * lim, 4, 2.6, far ? sh(s.c4, .8) : s.c4, nx * sg, ny * sg, 1);
      limb([p0[0], p0[1], hx, hy], 4.4 * lim, col); for (const k of [-1, 0, 1]) { const bx = hx + ux * 1.6 * lim + nx * k * 1.8, by = hy + uy * 1.6 * lim + ny * k * 1.8; poly([bx - nx, by - ny, bx + ux * 4.6 + nx * k * .8, by + uy * 4.6 + ny * k * .8, bx + nx, by + ny], s.c3, .8) } },
    /* 四角手甲：护腕上四只小角 */
    fourhorn(s, K, A, far, q) { const lim = K.lim, hx = A[4], hy = A[5], dx = hx - q[0], dy = hy - q[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux, w0 = 3.8 * lim, w1 = 2.6 * lim, col = far ? s.caf : s.ca;
      for (const k of [-1.5, -.5, .5, 1.5]) { const bx = hx + ux * 1.4 * lim + nx * k * 1.7 * lim, by = hy + uy * 1.4 * lim + ny * k * 1.7 * lim; poly([bx - nx * 1.2, by - ny * 1.2, bx + ux * 4.8 + nx * k * .9, by + uy * 4.8 + ny * k * .9, bx + nx * 1.2, by + ny * 1.2], s.c3, .9) }
      poly([q[0] - nx * w0, q[1] - ny * w0, q[0] + nx * w0, q[1] + ny * w0, hx + nx * w1, hy + ny * w1, hx - nx * w1, hy - ny * w1], col, 1.1); cuffBand(A, .46, w0 * .9, s.c4, 1.2) },
  };

  /* ================= 腿、鞋 ================= */
  function leg(K, P, far) {
    const { G, lim } = K, lg = G.legs, k = lg.k, e = lg.e, long = G.body === 'robe' || G.body === 'hanfu', kx = P[2], ky = P[3];
    if (FINE) {
      const heel = P[5]-3.13*lim-1.03,angleX=P[4]-.04*lim;
      limb([P[0],P[1],kx,Math.min(ky,heel),angleX,heel],4.55*lim,far?lg.pantsF:lg.pants)
    } else limb(P, 4.5 * lim, far ? lg.pantsF : lg.pants);
    if (FINE && !far && !long && !drFast) sleeveLight(P, 0, 2.22 * lim, k === 'plate');
    if (FINE && lg.id && !long) {
      drKnee(K,lg,P,far);
      if (ULEG[lg.u]) ULEG[lg.u](lg,K,P,far)
    } else if (!long) {
      const c1 = far ? lg.c1f : lg.c1;
      if (ULEG[lg.u]) ULEG[lg.u](lg, K, P, far);      /* 团本紫装（卯） */
      else if (lg.u === 'zhuyan') { limb([P[0], P[1] + 2, lerp(P[0], kx, .85), lerp(P[1], ky, .85)], 5 * lim, c1); ell(kx + .6, ky, 3 * lim, 2.8 * lim, far ? sh(lg.c4, .8) : lg.c4, 1); if (!far) { c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.arc(kx, ky - .8, 1, 0, TAU); c.fill() } }
      else if (lg.u === 'mane') { const fx = P[4], fy = P[5], ax = lerp(kx, fx, .5), ay = lerp(ky, fy, .5); fur(ax - 2.8 * lim, ay, ax + 2.8 * lim, ay, 4, 3, lg.c4, 0, 1, .9); if (!far) { lineC(kx - 1.8, ky - 2.6, kx + 1, ky - 2, lg.c3, 1.2); lineC(kx - 1.6, ky - .4, kx + 1.2, ky + .2, lg.c3, 1.2) } }
      else if (k === 'plate') { if (e >= 3) limb([P[0], P[1] + 2, lerp(P[0], kx, .8), lerp(P[1], ky, .8)], 5 * lim, c1); if (e >= 1) { ell(kx + .6, ky, (e >= 4 ? 2.9 : 2.6) * lim, 2.5 * lim, c1, 1); if (e >= 4) ell(kx + .6, ky, 1, 1, lg.c3, 0) } }
      else if (k === 'lamellar') { if (e >= 3) { ell(kx + .5, ky + .5, 2.4 * lim, 2.2 * lim, far ? '#1c1814' : '#2a2420', 1); if (e >= 4) ell(kx + .5, ky + .5, .9, .9, lg.c3, 0) } }
      else if (k === 'leather' || k === 'duanda') { if (e >= 3) ell(kx + .5, ky, 2.4 * lim, 2.2 * lim, far ? sh('#5a3e28', .8) : '#5a3e28', 1); if (e >= 5) ell(kx + .5, ky, .9, .9, lg.c3, 0); if (e === 2) { c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1; c.beginPath(); c.moveTo(kx - 2.2 * lim, ky - 3); c.lineTo(kx + 2.4 * lim, ky - 2.2); c.stroke() } }
      else if (e <= 0 && !far) { /* 旧裤子：膝盖一块补丁 */ poly([kx - 1.6, ky - 1.8, kx + 1.8, ky - 1.4, kx + 1.4, ky + 1.8, kx - 1.8, ky + 1.4], lt(lg.pants, .16), .7) }
    }
    if (!long) deco(lg, 'leg', lg, K, P, far);
    if (FINE && !lg.id && !long && !far && (lg.u || e >= 5)) {
      if (k === 'plate') curvedLight(kx + .6, ky, 2.7 * lim, 2.45 * lim, true);
      else if (k === 'lamellar') curvedLight(kx + .5, ky + .4, 2.35 * lim, 2.1 * lim, true);
      else if (lg.mat === 'leather' && lg.u !== 'mane') curvedLight(kx + .5, ky, 2.32 * lim, 2.1 * lim, false);
      else sleeveLight(P, 2, 2.15 * lim, false);
    }
    boot(K, P, far);
  }
  function boot(K, P, far) {
    const { G, B, lim } = K, ft = G.feet, kx = P[2], ky = P[3], fx = P[4], fy = P[5], L = lim;
    const toe = (col, big, up) => {
      if (FINE && col) return drToe(K,ft,P,far,col,big,up);
      c.beginPath(); c.moveTo(fx - 2.6 * L, fy - 3.4); c.lineTo(fx + 2.6 * L, fy - 3.6); if (up) { c.quadraticCurveTo(fx + 4.8 * L, fy - 2.2, fx + 6.9 * L, fy - 4.8); c.quadraticCurveTo(fx + 6.8 * L, fy - .6, fx + 5 * L, fy) } else { c.quadraticCurveTo(fx + (6.2 + big) * L, fy - 2.6 - big * .6, fx + (6 + big) * L, fy) } c.lineTo(fx - 2.8 * L, fy); c.closePath(); fs(col, 1.2);
      if (FINE && ft && !far && col) {
        poly([fx - 2 * L, fy - 2.85, fx + L, fy - 2.94, fx, fy - 1.6, fx + 4 * L, fy - .62, fx - 2 * L, fy - .62], seamShade, 0);
        lineC(fx + 1.9 * L, fy - 2.49, fx + 3.38 * L, fy - 2.03, ft.mat === 'plate' ? armorGlint : foldLight, .9);
        if (up) poly([fx + 4.37 * L, fy - 2.41, fx + 6.25 * L, fy - 3.39, fx + 5.3 * L, fy - 1.34], foldLight, 0);
        else if (ft.mat !== 'plate') {
          lineC(fx + 1.1 * L, fy - 1.14, fx + 4 * L, fy - 1.1, seamShade, .82);
          if (ft.mat === 'cloth') poly([fx - 1.65 * L, fy - 2.83, fx + .7 * L, fy - 2.93, fx - .32 * L, fy - 1.37], foldLight, 0);
        }
      }
    };
    const shaft = (k0, k1, w, col) => {
      const pts = [lerp(kx, fx, k0), lerp(ky, fy, k0) + (k0 < .1 ? 1 : 0), lerp(kx, fx, k1), lerp(ky, fy, k1) - (k1 >= .75 ? 2 * (1 - k1) / .25 : 0)];
      if(FINE) {
        const ankle=fy-w*L*.5-1.12;
        pts[1]=Math.min(pts[1],ankle);pts[3]=Math.min(pts[3],ankle);
      }
      limb(pts, w * L, col);
      if (FINE && !smallBattle && !far && ft && k0 <= .62) sleeveLight(pts, 0, w * L * .48, ft.mat === 'plate');
    };
    const ring = (k, w, col, lw) => {
      const x = lerp(kx, fx, k), y = lerp(ky, fy, k);
      c.beginPath(); c.moveTo(x - w * L, y); c.lineTo(x + w * L, y + .3);
      c.strokeStyle = col; c.lineWidth = lw; c.stroke();
      if (FINE && !far && col !== INK && lw >= 1.05) {
        lineC(x - w * L * .81, y + .04, x - w * L * .34, y + .09, seamShade, lw * .89);
        lineC(x + w * L * .05, y + .13, x + w * L * .58, y + .2, armorGlint, lw * .68);
      }
    };
    const sole = col => {
      c.beginPath(); c.moveTo(fx - 2.6 * L, fy - .5); c.lineTo(fx + 5.6 * L, fy - .5); c.strokeStyle = col; c.lineWidth = 1; c.stroke();
      if (FINE && !far) lineC(fx - 2.2 * L, fy - .5, fx + .75 * L, fy - .5, seamShade, .91);
    };
    if(FINE && !ft){drToe(K,null,P,far,far?sh(B.skin,.8):B.skin,-1.2,false);return}
    if (!ft) { toe(far ? sh(B.skin, .8) : B.skin, -1.2); c.strokeStyle = '#4a3a2a'; c.lineWidth = 1; c.beginPath(); c.moveTo(fx - 1, fy - 3.4); c.lineTo(fx + 2.5 * L, fy - .6); c.stroke(); return }
    const m = ft.mat, e = ft.e, ca = far ? ft.caf : ft.ca, c3 = ft.c3, E = ft.E;
    if (UBOOT[ft.u]) { UBOOT[ft.u](ft, K, P, far, { toe, shaft, ring, sole }); return }      /* 团本紫装（卯） */
    if (ft.th && !ft.u && ft.thk === 'bifang') { const ax = fx - 2.6 * L, ay = fy - 2.4, w = Math.sin(K.t * 7 + fx) * .7; for (const [dx, h, col] of [[-1.6, 6.6, ft.th.b], [-.4, 4.4, '#ffb040']]) { c.beginPath(); c.moveTo(ax + dx + 1.8, ay + 1.6); c.quadraticCurveTo(ax + dx - 2.6, ay - h * .4, ax + dx - .6 + w, ay - h); c.quadraticCurveTo(ax + dx + .2, ay - h * .4, ax + dx + 2.4, ay - h * .3); c.closePath(); fs(col, col === ft.th.b ? .9 : 0) } if (!far) glow(ax - 1, ay - 2, 6, 'rgba(255,140,60,.8)', .45) }
    else if (ft.th && !ft.u && ft.thk === 'qinpi') { const x = lerp(kx, fx, .6), y = lerp(ky, fy, .6); feather(x - 2 * L, y, PI + .9, 6, 1.5, ft.th.a, ft.th.b) }
    if (ft.u === 'earth') { /* 踏土皮靴：厚底、翻毛口，靴面沾着土 */ shaft(.42, .8, 5, ca); toe(ca, .5); c.beginPath(); c.moveTo(fx - 3 * L, fy - 1.3); c.lineTo(fx + 6.6 * L, fy - 1.3); c.lineTo(fx + 6.6 * L, fy + .6); c.lineTo(fx - 3 * L, fy + .6); c.closePath(); fs(far ? sh(ft.c2, .8) : ft.c2, 1); shaft(.42, .54, 5.5, far ? sh(c3, .8) : c3); for (const [dx, dy] of [[-1.4, -.2], [2.2, 0], [5.2, -.3], [3.6, -2.6]]) ell(fx + dx * L, fy + dy, 1.3, .8, ft.c4, 0); return }
    if (ft.u === 'nest') { /* 猿巢布鞋：草编的鞋面，脚腕一撮红毛 */ toe(ca, 0, E); c.save(); toe(null, 0, E); c.clip(); if (FINE && !far) lineC(fx + 2.3 * L, fy - .8, fx + 5.4 * L, fy - .8, foldLight, 1); c.strokeStyle = sh(ft.c2, 1); c.lineWidth = .7; for (let i = -1; i < 6; i++) { c.beginPath(); c.moveTo(fx - 3 * L + i * 2.2, fy); c.lineTo(fx - 1 * L + i * 2.2, fy - 4); c.moveTo(fx - 1 * L + i * 2.2, fy); c.lineTo(fx - 3 * L + i * 2.2, fy - 4); c.stroke() } c.restore(); const x = lerp(kx, fx, .8), y = lerp(ky, fy, .8) - 1.4; fur(x - 2.8 * L, y, x + 2.8 * L, y, 4, 2.6, far ? sh(c3, .8) : c3, 0, 1, .9); fur(x - 2.8 * L, y, x + 2.8 * L, y, 4, 1.8, far ? sh(c3, .8) : c3, 0, -1, .9); return }
    if (ft.u === 'irontoe') { /* 铁头战靴：一个大圆铁头，两颗铆钉 */ shaft(0, .75, 4.9, ca); ring(.12, 2.5, ft.c4, 1.3); toe(ca, 0); ell(fx + 3.9 * L, fy - 2.4, 3.5 * L, 2.8, far ? sh(c3, .8) : c3, 1.2); if (FINE && !far) curvedLight(fx + 3.9 * L, fy - 2.4, 3.5 * L, 2.8, true); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(fx + 3.2 * L, fy - 3.7, 1.3 * L, .6, -.2, 0, TAU); c.fill(); for (const [dx, dy] of [[2.4, -2.6], [4.4, -1.4], [2.8, -.9]]) ell(fx + dx * L, fy + dy, .6, .6, '#f4f8fc', 0); return }
    if (FINE) drSabatons(K,ft,P,far);
    else if (m === 'plate') {
      const metal = far ? ft.c1f : ft.c1, lea = far ? '#2a2018' : '#3a2a1e';
      if (e <= 0) { shaft(.55, .82, 4.8, lea); toe(lea, 0); ell(fx + 4.4 * L, fy - 1.7, 1.9 * L, 1.7, far ? sh(IRON, .7) : IRON, .9); if (FINE && !far) curvedLight(fx + 4.4 * L, fy - 1.7, 1.83 * L, 1.54, true) }
      else if (e === 1) { shaft(.5, .82, 4.8, lea); toe(metal, 0); shaft(.3, .68, 3.4, metal) }
      else { shaft(0, .75, 4.9, metal); toe(metal, e >= 4 ? .4 : 0); if (E) { ring(.25, 2.4, 'rgba(0,0,0,.4)', .8); ring(.5, 2.4, 'rgba(0,0,0,.4)', .8) } if (e >= 3) ring(.08, 2.6, c3, 1.2); if (e >= 4) { c.strokeStyle = c3; c.lineWidth = 1; c.beginPath(); c.moveTo(fx + 2.4 * L, fy - 3.4); c.lineTo(fx + 3.4 * L, fy - .4); c.stroke() } if (e >= 5 && !far) { gem(lerp(kx, fx, .4), lerp(ky, fy, .4), 1.3, 1.8, ft.u ? c3 : '#7fd0ff', .6) } }
      if (E && e >= 2) sole('rgba(240,232,214,.75)');
    } else if (m === 'leather') {
      if (e <= 0) { shaft(.66, .84, 4.7, ca); toe(ca, -.3); ring(.84, 2.2, 'rgba(0,0,0,.4)', .8) }
      else { shaft(e === 1 ? .56 : .44, .82, 4.8, ca); toe(ca, 0, E && e >= 4); const k = e === 1 ? .56 : .44; if (e >= 4) { const x = lerp(kx, fx, k), y = lerp(ky, fy, k); fur(x - 2.8 * L, y, x + 2.8 * L, y, 4, 2.2, far ? sh(e >= 5 ? '#6a6272' : FURC, .8) : e >= 5 ? '#6a6272' : FURC, 0, 1, .9) } else if (e >= 2) { shaft(k, k + .1, 5.3, far ? sh(ca, .95) : lt(ft.ca, .14)) } if (e >= 3) ring(.68, 2.4, c3, 1.1); if (e >= 5) { c.strokeStyle = c3; c.lineWidth = 1; c.beginPath(); c.moveTo(fx - 2.4 * L, fy - .6); c.lineTo(fx + 5.4 * L, fy - .6); c.stroke() } }
      if (E && e >= 2 && e < 5) sole('rgba(240,232,214,.75)');
    } else {
      if (e <= 1) { toe(ca, -.6); if (e === 1) ring(.86, 2.2, 'rgba(0,0,0,.35)', .8); else if (!far) poly([fx + .5, fy - 3, fx + 2.6, fy - 2.8, fx + 2.4, fy - 1.2, fx + .4, fy - 1.4], lt(ft.ca, .2), .6) }
      else { if (e >= 3) shaft(.7, .86, 4.6, ca); toe(ca, e >= 5 && !E ? .9 : -.2, E); if (e >= 3) ring(.72, 2.3, c3, 1.1); if (e >= 4) ell(fx + (E ? 6.3 : 5) * L, fy - (E ? 4 : 1.6), 1, 1, c3, .5); if (e >= 5) { c.strokeStyle = c3; c.lineWidth = .9; c.beginPath(); c.moveTo(fx - 1.6 * L, fy - 2.2); c.quadraticCurveTo(fx + 1.5 * L, fy - 1, fx + 4 * L, fy - 2); c.stroke() } }
      if (E) sole('rgba(240,232,214,.8)');
    }
    deco(ft, 'boot', ft, K, P, far, { toe, shaft, ring, sole });      /* 装饰（卯） */
  }

  /* ================= 躯干、下摆 ================= */
  function torso(K) {
    const { G, hipY, shY, sw, hw } = K, ch = G.chest, body = G.body, wy = hipY - 1, long = body === 'robe' || body === 'hanfu';
    const shape = FINE && ch.id ? () => {
      c.beginPath(); c.moveTo(-sw*.923,shY+2.46);
      c.lineTo(-sw*.55,shY+.74); c.lineTo(sw*.61,shY+.98);
      c.lineTo(sw*.87,shY+4.78); c.lineTo(sw*.79,shY+(wy-shY)*.58);
      c.quadraticCurveTo(hw*.93,wy-3.72,hw*.85,wy);
      c.lineTo(-hw*.87,wy);c.lineTo(-sw*.93,shY+(wy-shY)*.52);c.closePath();
    } : () => { c.beginPath(); c.moveTo(-sw * .82, shY + 1.5); c.quadraticCurveTo(-sw * .2, shY - 1.2, sw * .66, shY + 1.2); c.quadraticCurveTo(sw * .82, (shY + wy) / 2, hw * .82, wy); c.lineTo(-hw * .86, wy); c.quadraticCurveTo(-sw * .96, (shY + wy) / 2, -sw * .82, shY + 1.5); c.closePath() };
    if (long) {
      if(K.riding){
        // 骑乘时衣片收在马鞍两侧，露出靠镜头的小腿和靴子。
        drPin(0,wy,hw*.115,K.leg*.058,K.mv*.05*Math.sin(K.ph));
        dr('M-8 -2L7 -1 11 3 8 6 3 4 -2 7 -10 6 -14 8 -11 3Z',ch.c1,1.01);
        dr('M-7 -.5L2 0 -3 5 -9 4 -12 6Z',ch.c2,0);
        drLine('M-12 6L-10 4.5 -2.5 5.5 3 2 9 4',ch.c3,1.16);
        if(ch.e>=4)drJewel(-3,2.68,.66,ch.c4);c.restore()
      }else skirt(K, wy)
    }
    shape(); fs(ch.c1, 1.3); c.save(); shape(); c.clip(); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(-sw * 1.2, shY - 2, sw * .75, 60);
    fr(0, shY, sw, wy - shY);
    if (FINE && (!ch.id || !drFast)) {
      S('M-1 0L1 0 1 .38Q.18 .5 -.24 .29L-.36 .87 -.98 .38Z', seamShade, 0);
      S(body === 'plate' ? 'M.18 .39L.56 .33 .4 .78 .1 .84Z' : 'M.54 .36Q.3 .78 -.08 .89L.52 .78Z', body === 'plate' ? 'rgba(255,255,255,.25)' : foldLight, 0);
    }
    if(FINE && ch.id){drChest(K,ch,wy);fr(0, shY, sw, wy - shY)}
    else (CHEST[body] || CHEST.tunic)(ch, K, wy);
    if (ch.u && UCH[ch.u]) UCH[ch.u](ch, K, wy, 0); deco(ch, 'chest', ch, K, wy, 0);
    c.restore(); shape(); fs(null, 1.3);
    if(FINE && ch.id) {
      if (!long) flaps(K,wy);
      drBelt(K,ch,wy);
      if (ch.u || ch.th) over(K,wy);
    } else {belt(K,wy); if (!long) flaps(K,wy); over(K,wy)}
    if (ch.u && UCH[ch.u]) UCH[ch.u](ch, K, wy, 1); fr(0, shY, sw, wy - shY); deco(ch, 'chest', ch, K, wy, 1);
  }
  const lineC = (x0, y0, x1, y1, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke() };
  /* 胸口的花纹（已经剪在躯干的形状里；框：横 ±1 = 肩宽，竖 0–1 = 肩到腰） */
  const CHEST = {
    plate(s, K) {
      const e = s.e, c3 = s.c3;
      if (e <= 0) { T('M-.95 .1L.75 .8', '#4a3a2c', 2.4); c.fillStyle = 'rgba(130,74,34,.5)'; c.beginPath(); c.ellipse(X(.38), Y(.34), 1.8, 1.3, .4, 0, TAU); c.fill(); c.beginPath(); c.ellipse(X(-.2), Y(.7), 1.4, 1, 0, 0, TAU); c.fill(); T('M.02 .12L.06 .66', 'rgba(0,0,0,.3)', .9) }
      else if (e === 1) { for (const v of [.3, .54, .78]) { T('M-1 ' + v + 'L1 ' + (v + .02), 'rgba(0,0,0,.42)', .9); for (const u of [-.32, .1, .48]) dot(u, v + .1, .55, 'rgba(0,0,0,.5)', 0) } lite(.05, 0, .3, 1.2, .1) }
      else {
        c.fillStyle = 'rgba(255,255,255,' + (e >= 4 ? .34 : e >= 3 ? .26 : .14) + ')'; c.beginPath(); c.ellipse(X(.12), Y(.36), KX * .34, 3, -.2, 0, TAU); c.fill();
        T('M.02 .12L.06 .68', 'rgba(0,0,0,.35)', .9); T('M-1 .7L1 .7', e >= 3 ? c3 : mix(c3, s.c2, .5), 1.2);
        if (e >= 3) { box(-1, -.12, 2, .26, s.c2); T('M-1 .14Q0 .22 1 .14', c3, 1) }
        if (e >= 4) { if (s.fl === 'pal') { for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; lineC(X(.1) + Math.cos(a) * 1.6, Y(.46) + Math.sin(a) * 1.6, X(.1) + Math.cos(a) * 3.4, Y(.46) + Math.sin(a) * 3.4, c3, 1) } dot(.1, .46, 1.5, c3, .7) } else T('M-.22 .3L.08 .46 .38 .3M-.22 .42L.08 .58 .38 .42', c3, 1) }
        if (e >= 5) { const col = s.q >= 2 && !s.u ? ['#7fd0ff', '#ff8a6a', '#b8f0a0', '#e0b8ff'][s.v % 4] : '#7fd0ff'; gem(X(.09), Y(.47), 2.2, 3, col, .7); glow(X(.09), Y(.47), 6, 'rgba(120,200,255,.8)', .6) }
      }
    },
    lamellar(s, K, wy) {
      const e = s.e, c3 = s.c3, sw = K.sw, shY = K.shY;
      const grid = (y0, x0, x1) => { c.strokeStyle = 'rgba(0,0,0,.42)'; c.lineWidth = .8; for (let yy = y0; yy < wy; yy += 3.4) { c.beginPath(); c.moveTo(x0, yy); c.lineTo(x1, yy); c.stroke(); for (let xx = x0 + (((yy - shY) / 3.4 | 0) % 2 ? 1.6 : 0); xx < x1; xx += 3.2) { c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, yy + 3.4); c.stroke() } } };
      if (e <= 0) { box(-1.2, -.2, 2.4, 1.4, s.c2); dark(-1.2, -.2, .75, 1.4, .2); c.fillStyle = s.c1; c.fillRect(-sw * .42, shY + 5, sw * .98, 8.4); c.save(); c.beginPath(); c.rect(-sw * .42, shY + 5, sw * .98, 8.4); c.clip(); grid(shY + 5, -sw * .42, sw * .6); c.restore(); c.strokeStyle = INK; c.lineWidth = .9; c.strokeRect(-sw * .42, shY + 5, sw * .98, 8.4) }
      else {
        if (e >= 5) { c.fillStyle = 'rgba(255,220,130,.3)'; for (let yy = shY + 5 + 3.4; yy < wy; yy += 6.8) c.fillRect(-sw, yy, sw * 2, 3.4) }
        grid(shY + (e === 1 ? 7.5 : 5), -sw, sw); if (e >= 3) { c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(sw * .05, shY, sw * .3, 60) }
        c.fillStyle = s.c2; c.fillRect(-sw, shY - 1, sw * 2, e === 1 ? 7 : 4.4); if (e >= 2) lineC(-sw, shY + 3.6, sw, shY + 3.6, e >= 3 ? c3 : mix(c3, s.c2, .5), 1);
        if (e >= 4) { ell(X(.1), Y(.52), 2.8, 2.8, e >= 5 ? '#fff4c8' : '#e4e0d4', 1); c.beginPath(); c.arc(X(.1), Y(.52), 1.9, 0, TAU); c.strokeStyle = c3; c.lineWidth = .9; c.stroke(); if (e >= 5) glow(X(.1), Y(.52), 6, 'rgba(255,220,130,.8)', .55) }
      }
    },
    leather(s, K) {
      const e = s.e;
      T('M.1 .12L.12 1', 'rgba(0,0,0,.4)', 1);
      if (e <= 0) { poly([X(-.5), Y(.42), X(-.05), Y(.38), X(-.02), Y(.7), X(-.52), Y(.72)], lt(s.c1, .14), .7); T('M-.5 .5L-.05 .47M-.5 .62L-.04 .6', 'rgba(0,0,0,.3)', .6) }
      if (e >= 1) for (const v of [.36, .56, .76]) T('M-.12 ' + v + 'L.34 ' + (v + .08), e >= 5 ? s.c3 : 'rgba(0,0,0,.4)', 1);
      if (e >= 2) { T('M-.9 .12L.7 .74', INK, 3.6); T('M-.9 .12L.7 .74', e >= 3 ? s.c3 : mix(s.c3, s.c2, .45), 2); if (e >= 3) for (const k of [.25, .5, .75]) dot(lerp(-.9, .7, k), lerp(.12, .74, k), .7, e >= 5 ? '#fff4c8' : 'rgba(255,255,255,.55)', 0) }
      if (e >= 3) { box(-1, -.14, 2, .22, s.c2); T('M-1 .08Q0 .16 1 .08', 'rgba(0,0,0,.4)', .8) }
      if (e >= 5) { T('M-.7 .5Q-.4 .8 -.5 1M.62 .2Q.5 .5 .58 .7', s.c3, .9) }
    },
    duanda(s, K, wy) { collarY(s, K, wy, s.e <= 0 ? s.c2 : s.e === 1 ? mix(s.c3, s.c2, .5) : s.c3, s.e <= 0 ? 1.8 : 2.4); if (s.e >= 5) T('M-.5 0L.3 .68', GOLD, .7); if (s.e <= 0) poly([X(.3), Y(.5), X(.66), Y(.48), X(.62), Y(.74), X(.28), Y(.76)], lt(s.c1, .14), .7) },
    tunic(s, K, wy) { collarY(s, K, wy, s.c3, 2.4) },
    hanfu(s, K, wy) { const e = s.e; collarY(s, K, wy, e <= 0 ? mix(s.c2, DRAB, .5) : s.c2, e <= 1 ? 1.8 : 2.4); if (e >= 4) T('M-.5 0L.3 .68M.58 0L.02 .44', e >= 5 ? GOLD : s.c3, .7); if (e <= 0) poly([X(.3), Y(.5), X(.66), Y(.48), X(.62), Y(.74), X(.28), Y(.76)], lt(s.c1, .12), .7) },
    robe(s, K) {
      const e = s.e, c3 = s.c3;
      if (e >= 4) { c.strokeStyle = 'rgba(255,236,170,.22)'; c.lineWidth = .7; for (let i = -4; i < 5; i++) { c.beginPath(); c.moveTo(X(i * .34 - .5), Y(.2)); c.lineTo(X(i * .34 + .4), Y(1.05)); c.moveTo(X(i * .34 + .4), Y(.2)); c.lineTo(X(i * .34 - .5), Y(1.05)); c.stroke() } }
      if (e <= 1) { T('M.1 .1L.12 1', 'rgba(0,0,0,.35)', 1); T('M-.34 0L.1 .3 .5 0', 'rgba(0,0,0,.45)', 1.1); if (e <= 0) { poly([X(-.5), Y(.5), X(-.08), Y(.46), X(-.05), Y(.76), X(-.52), Y(.78)], lt(s.c1, .14), .7); T('M-.5 .56L-.08 .54', 'rgba(0,0,0,.3)', .6) } return }
      T('M.1 .08L.14 1', e >= 3 ? c3 : mix(c3, s.c1, .5), 1.3);
      if (e >= 3) for (const v of [.5, .68, .86]) dot(.12, v, .75, e >= 4 ? GOLD : c3, .4);
      c.fillStyle = sh(s.c1, .7); P(e >= 4 ? 'M-1 -.1L1 -.1 .72 .34Q0 .56 -.8 .34Z' : 'M-1 -.1L1 -.1 .6 .26Q0 .42 -.7 .26Z'); c.fill(); c.strokeStyle = e >= 3 ? c3 : mix(c3, s.c1, .4); c.lineWidth = e >= 4 ? 1.3 : 1; c.stroke();
      if (e >= 5) { const col = s.fl === 'pri' ? '#ffe9a0' : '#9fd8ff'; gem(X(.12), Y(.34), 2, 2.6, col, .7); glow(X(.12), Y(.34), 6, s.fl === 'pri' ? 'rgba(255,220,130,.8)' : 'rgba(140,200,255,.8)', .6) }
      else if (e === 4) dot(.12, .32, 1.3, c3, .7);
    },
  };
  /* 交领右衽：领口一个“y”，里面露一角白衬 */
  function collarY(s, K, wy, col, w) { const { sw, shY } = K; c.strokeStyle = INK; c.lineWidth = w + 1.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-sw * .5, shY); c.lineTo(sw * .3, wy - 5); c.moveTo(sw * .58, shY); c.lineTo(sw * .02, shY + 6.5); c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); c.fillStyle = s.e <= 0 ? '#cfc6b2' : '#f4ecd8'; c.beginPath(); c.moveTo(sw * .02, shY - 1); c.lineTo(sw * .4, shY - 1); c.lineTo(sw * .1, shY + 4); c.closePath(); c.fill() }
  /* 长袍、汉服的下摆。前面开襟，露出里面的下裳——那是腿上那件 */
  function skirt(K, wy) {
    const { G, t, flut, mv, ph, leg, hw } = K, ch = G.chest, lg = G.legs, body = G.body, e = ch.e, sway = Math.sin(ph) * 2.4 * mv + Math.sin(t * 2) * .6, hemY = (FINE ? -3.64 : -2.2) - flut * 1.5, fl = flut * 3, E = body === 'hanfu';
    const out = FINE && ch.id ? () => {
      const x1=hw*1.61+sway+fl, x0=-hw*1.93+sway-fl;
      c.beginPath();c.moveTo(-hw*.92,wy-2);c.lineTo(hw*.9,wy-2);
      c.quadraticCurveTo(hw*1.12+sway*.16,wy*.55,x1,hemY-1.05);
      c.quadraticCurveTo(hw*1.11+sway,hemY+1,hw*.44+sway,hemY+.34);
      c.lineTo(sway,hemY+1.28);c.lineTo(-hw*.53+sway,hemY+.78);
      c.quadraticCurveTo(-hw*1.5+sway-fl,hemY+1.4,x0,hemY-.93);
      c.lineTo(x0+hw*.44,hemY-3.23);c.lineTo(x0+hw*.16,hemY-3.48);
      c.quadraticCurveTo(-hw*1.18,wy*.51,-hw*.92,wy-2);c.closePath();
    } : () => { c.beginPath(); c.moveTo(-hw * .9, wy - 2); c.lineTo(hw * .86, wy - 2); c.quadraticCurveTo(hw * 1.5 + fl, -leg * .5, hw * 1.7 + sway + fl, hemY); c.quadraticCurveTo(0, hemY + 2.4, -hw * 1.8 + sway - fl, hemY - .4); c.quadraticCurveTo(-hw * 1.5 - fl, -leg * .5, -hw * .9, wy - 2); c.closePath() };
    const hem = (col, w) => { c.beginPath(); c.moveTo(hw * 1.7 + sway + fl, hemY); c.quadraticCurveTo(0, hemY + 2.4, -hw * 1.8 + sway - fl, hemY - .4); c.strokeStyle = col; c.lineWidth = w; c.stroke() };
    out(); fs(ch.c1, 1.3); c.save(); out(); c.clip();
    c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(-hw * 3.4, wy - 3, hw * 2.5, leg + 8);
    c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 1; for (const k of [-.62, .9]) { c.beginPath(); c.moveTo(hw * k * .8, wy + 1); c.quadraticCurveTo(hw * k * 1.2 + sway * .4, -leg * .5, hw * k * 1.5 + sway, hemY - 1); c.stroke() }
    if (FINE) {
      const left = -1.72 * hw + sway - fl, right = 1.68 * hw + sway + fl;
      poly([-hw * .74, wy, -hw * .48, wy, left + hw * .81, hemY, left, hemY - .45], seamShade, 0);
      poly([hw * .71, wy + 1, right - hw * .35, hemY - .35, right, hemY - 1.9], foldLight, 0);
    }
    /* 外袍的下摆 */
    if(FINE&&ch.id){drSkirt(K,ch,wy,sway,fl,hemY)} else
    if (e <= 1) hem('rgba(0,0,0,.3)', 2.4); else if (E) { hem(ch.c2, e >= 4 ? 6.4 : 5.2); if (e >= 4) { c.save(); c.translate(0, -3.3); hem(e >= 5 ? GOLD : ch.c3, .9); c.restore() } } else { hem(ch.c3, e >= 4 ? 4.4 : 2.8); if (e >= 4) { c.save(); c.translate(0, -3); hem(ch.c3, .8); c.restore() } }
    if (!FINE && e >= 5 && !ch.u) { if (E) { c.strokeStyle = ch.c3; c.lineWidth = .9; for (const [ox, oy] of [[-hw * 1.05, -leg * .42], [hw * 1.15, -leg * .3]]) { c.beginPath(); c.arc(ox + sway * .5, oy, 2, 0, PI * 1.5); c.stroke(); c.beginPath(); c.moveTo(ox + sway * .5 + 2, oy); c.quadraticCurveTo(ox + sway * .5 + 4.5, oy + 1.5, ox + sway * .5 + 6, oy - .5); c.stroke() } } else for (const [ox, oy] of [[-hw * 1.1, -leg * .4], [-hw * .7, -leg * .68], [hw * 1.2, -leg * .32], [hw * .98, -leg * .6]]) spark(ox + sway * .5, oy, 1.7, '#f0d070') }
    if (ch.u === 'dust') dustSpark(K, -hw * 1.6, hw * 1.7, wy + 2, hemY, sway, 9, 3);
    if (USKIRT[ch.u]) USKIRT[ch.u](ch, K, hem, sway, fl, hemY, wy);      /* 团本紫装（卯）：袍子下摆的纹 */
    deco(ch, 'skirt', ch, K, hem, sway, fl, hemY, wy);
    /* 前襟里的下裳 */
    if (lg && lg !== PLAIN.legs) {
      const le = lg.e, x0 = -hw * .28, x1 = hw * .64, b0 = -hw * .56 + sway * .8, b1 = hw * 1.14 + sway + fl * .6, pan = () => { c.beginPath(); c.moveTo(x0, wy - 2); c.lineTo(x1, wy - 2); c.lineTo(b1, 4); c.lineTo(b0, 4); c.closePath() };
      pan(); c.fillStyle = lg.c1; c.fill(); c.save(); pan(); c.clip();
      const px = (u, v) => lerp(lerp(x0, x1, u), lerp(b0, b1, u), v), py = v => lerp(wy, hemY + 1, v);
      if (FINE) {
        poly([x0, wy, x1, wy, px(.94, .19), py(.19), px(.26, .27), py(.27), px(.31, 1), py(1), b0, py(1)], seamShade, 0);
        poly([px(.71, .19), py(.19), px(.58, .9), py(.9), px(.91, .84), py(.84)], foldLight, 0);
      }
      if(FINE && lg.id) drPanel(K,lg,px,py);
      if (UPAN[lg.u]) UPAN[lg.u](lg, K, px, py, wy, hemY);      /* 团本紫装（卯） */
      else if (lg.u === 'dust') dustSpark(K, b0, b1, wy + 2, hemY, 0, 8, 1);
      else if (lg.th) { legTheme(K, lg, lerp(x0, b0, .1), lerp(x1, b1, .1), wy + 1, hemY - 3) }
      else if(!FINE) {
        if (le <= 0) { poly([px(.2, .5), py(.5), px(.62, .48), py(.48), px(.64, .72), py(.72), px(.2, .74), py(.74)], lt(lg.c1, .14), .7) }
        if (le >= 4) { c.strokeStyle = le >= 5 ? 'rgba(255,230,150,.4)' : 'rgba(255,236,190,.26)'; c.lineWidth = .7; for (let i = -3; i < 7; i++) { c.beginPath(); c.moveTo(px(i * .22, 0), py(0)); c.lineTo(px(i * .22 + .5, 1), py(1)); c.moveTo(px(i * .22 + .5, 0), py(0)); c.lineTo(px(i * .22, 1), py(1)); c.stroke() } }
        if (le >= 3) lineC(px(.5, .06), py(.06), px(.5, .86), py(.86), lg.c3, le >= 5 ? 1.6 : 1.1);
        if (le >= 5) { if (E) for (const v of [.3, .6]) { c.strokeStyle = GOLD; c.lineWidth = .8; c.beginPath(); c.arc(px(.5, v), py(v), 1.7, 0, PI * 1.5); c.stroke() } else for (const [u, v] of [[.22, .34], [.78, .52], [.3, .74]]) spark(px(u, v), py(v), 1.6, '#f0d070') }
      }
      deco(lg, 'pan', lg, K, px, py, wy, hemY);
      if (FINE) {
        poly([px(.03, .08), py(.08), px(.22, .08), py(.08), px(.18, .64), py(.64), px(.06, .92), py(.92)], seamShade, 0);
        lineC(px(.87, .21), py(.21), px(.9, .69), py(.69), foldLight, .72);
      }
      if (le >= 2 || lg.u) hem(lg.u ? lg.c3 : le >= 4 ? (E ? GOLD : lg.c3) : le >= 3 ? lg.c3 : lg.c2, le >= 4 || lg.u ? 5 : 3.6); else hem('rgba(0,0,0,.3)', 2);
      if (le >= 4 && !lg.u) { c.save(); c.translate(0, -3.2); hem(lg.c2, .9); c.restore() }
      c.restore(); pan(); c.strokeStyle = INK; c.lineWidth = .9; c.stroke();
    }
    c.restore(); out(); fs(null, 1.3);
  }
  /* 晶尘：一片忽明忽暗的青色碎光，越往下越密 */
  function dustSpark(K, x0, x1, y0, y1, sway, n, seed) { for (let i = 0; i < n; i++) { const a = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453, u = a - Math.floor(a), b = Math.sin(i * 39.346 + seed * 11.135) * 24634.6345, v = Math.sqrt(b - Math.floor(b)), tw = .55 + .45 * Math.sin(K.t * 2.4 + i * 1.7), x = lerp(x0, x1, u) + sway * v, y = lerp(y0, y1, v); c.globalAlpha *= tw; spark(x, y, i % 3 ? 1.3 : 2, i % 2 ? '#dff8ff' : CYAN); c.globalAlpha /= tw } }
  function belt(K, wy) {
    const { G, hw, t } = K, ch = G.chest, body = G.body, e = ch.e, bw = hw * .9;
    if (e <= 0 && body !== 'plate' && body !== 'lamellar') { limb([-bw, wy - .8, bw, wy - .6], 1.4, '#9a8660'); limb([hw * .2, wy - .4, hw * .34, wy + 4], 1, '#9a8660');
      if (FINE && ch !== PLAIN.chest) {
        lineC(-bw, wy - .8, -bw * .42, wy - .76, seamShade, 1.3);
        lineC(hw * .21, wy - .4, hw * .27, wy + 1.4, seamShade, 1);
      } return }
    c.beginPath(); c.moveTo(-bw, wy - 2.4); c.lineTo(bw * .96, wy - 2.4); c.lineTo(bw, wy + 1); c.lineTo(-bw - .4, wy + 1); c.closePath();
    fs(body === 'hanfu' ? ch.c3 : body === 'lamellar' ? (e >= 2 ? '#b8321f' : '#6a3a2a') : body === 'plate' ? ch.c2 : ch.u ? ch.c2 : '#3a2a1e', 1.1);
    if (FINE && ch !== PLAIN.chest) {
      poly([-bw + .32, wy - 1.81, -bw * .32, wy - 1.8, -bw * .55, wy + .39, -bw + .34, wy + .39], seamShade, 0);
      lineC(-bw * .43, wy - 1.48, bw * .77, wy - 1.42, foldLight, .71);
    }
    if (body !== 'hanfu' && body !== 'lamellar' && e >= 1) ell(hw * .2, wy - .7, e >= 4 ? 2.1 : 1.8, e >= 4 ? 2.1 : 1.8, e >= 2 ? ch.c3 : '#8a8478', .9);
    if (FINE && body !== 'hanfu' && body !== 'lamellar' && e >= 1) curvedLight(hw * .2, wy - .7, e >= 4 ? 1.96 : 1.59, e >= 4 ? 1.96 : 1.59, true);
    if (body === 'hanfu' && e >= 3) { const w = Math.sin(t * 2.3) * .8; limb([hw * .25, wy + 1, hw * .3 + w, wy + 7], 1, '#b8321f'); ell(hw * .3 + w, wy + 8.6, 1.9, 1.9, e >= 5 ? '#8fe0c0' : '#bfe0d0', .8) }
    if (body === 'lamellar' && e >= 2) limb([hw * .1, wy + 1, hw * .1 - 1 + Math.sin(t * 2.3), wy + 8], 2.4, '#b8321f');
    if (body === 'robe' && ch.fl === 'pri' && e >= 3) { /* 牧师的圣带 */ for (const dx of [-.12, .5]) { poly([hw * dx, wy + 1, hw * dx + 2.6, wy + 1, hw * dx + 2.9, wy + (e >= 4 ? 10 : 7.5), hw * dx - .2, wy + (e >= 4 ? 10 : 7.5)], ch.c3, 1); if (e >= 4) lineC(hw * dx + 1.3, wy + 6, hw * dx + 1.3, wy + 8.6, '#fff8e0', 1) } }
  }
  /* 腰下挂的裙甲、皮裙——腿上那件 */
  function flaps(K, wy) {
    const { G, hw, leg, ph, mv } = K, lg = G.legs, k = lg.k, e = lg.e, c3 = lg.c3;
    if (FINE && lg.id) {
      if(UFLAP[lg.u] || lg.u==='mane')drWings(K,lg,wy);
      else return drFauld(K,lg,wy);
    }
    if (UFLAP[lg.u]) { UFLAP[lg.u](lg, K, wy); return }      /* 团本紫装（卯） */
    if (lg.u === 'mane') { /* 鬃毛皮裤：腰下三层鬃毛 */ for (let j = 1; j >= 0; j--) fur(-hw * 1.02, wy + .6 + j * 2.8, hw * 1.02, wy + .6 + j * 2.8, 6, 3.8, j ? dk(lg.c4, 1.5) : lg.c4, 0, 1, 1); return }
    const plate = k === 'plate', lam = k === 'lamellar', zy = lg.u === 'zhuyan';
    const n = plate ? (e <= 1 ? 2 : 3) : lam ? (e <= 0 ? 2 : e === 1 ? 3 : 4) : k === 'leather' || k === 'duanda' ? (e <= 1 ? 1 : 2) : 2;
    const len = (plate ? [.3, .34, .42, .42, .46, .5, .5, .5][e] : lam ? (e <= 0 ? .42 : .56) : e <= 0 ? .38 : .5) * leg, xa = n === 1 ? -hw * .3 : -hw * .95, xb = hw * .95;
    const fill = k === 'duanda' && e >= 4 && !lg.u ? (e >= 5 ? '#d8a040' : '#b88a50') : lam && e <= 0 ? lg.c2 : lg.c1;
    for (let i = 0; i < n; i++) {
      const x0 = lerp(xa, xb, i / n), x1 = lerp(xa, xb, (i + 1) / n), off = (i - n / 2 + .5) * .9 + Math.sin(ph + i) * mv * 1.2, y1 = wy + len, pts = [x0, wy + .6, x1, wy + .6, x1 + off, y1, x0 + off, y1 + (plate ? 1.5 : 0)];
      poly(pts, i % 2 && k !== 'tunic' ? sh(fill, .86) : fill, 1.1);
      if (FINE && lg !== PLAIN.legs) panelLight(x0, x1, off, wy + .6, y1, plate || lam);
      if (plate) { if (e >= 2) lineC(x0 + off, y1 + 1.5, x1 + off, y1, e >= 3 ? c3 : mix(c3, lg.c2, .5), .9); if (e >= 4) lineC(lerp(x0, x0 + off, .55), wy + len * .55 + .8, lerp(x1, x1 + off, .55), wy + len * .55, c3, .8); if (e <= 1) ell((x0 + x1) / 2 + off * .5, wy + len * .5, .6, .6, 'rgba(0,0,0,.5)', 0); if ((e >= 5 || zy) && i === 1) gem((x0 + x1) / 2 + off * .7, wy + len * .5, 1.2, 1.7, zy ? GOLD : '#7fd0ff', .6) }
      else if (lam) { if (e >= 1) lineC(x0 + off, y1, x1 + off, y1, e >= 3 ? c3 : mix(c3, lg.c2, .5), .9); if (e >= 2) for (const v of e >= 3 ? [.34, .67] : [.5]) lineC(lerp(x0, x0 + off, v), wy + len * v, lerp(x1, x1 + off, v), wy + len * v, 'rgba(0,0,0,.4)', .8); if (e === 1) for (const v of [.3, .65]) ell((x0 + x1) / 2 + off * v, wy + len * v, .6, .6, 'rgba(255,255,255,.4)', 0); if (e >= 5 && i % 2 === 0) { c.fillStyle = 'rgba(255,220,130,.3)'; c.fillRect(x0 + .6, wy + len * .34, x1 - x0 - 1, len * .33) } }
      else if (k === 'duanda') { if (e >= 3) lineC(x0 + off, y1, x1 + off, y1, c3, .9); if (e >= 4 && !lg.u) { c.strokeStyle = 'rgba(20,14,10,.75)'; c.lineWidth = 1; for (let j = 1; j < 4; j++) { c.beginPath(); c.moveTo(lerp(x0, x1, .2), wy + len * j / 4); c.lineTo(lerp(x0, x1, .8), wy + len * j / 4 - 1); c.stroke() } } if (e <= 0 && i === 0) poly([x0 + 2, wy + len * .4, x0 + 5, wy + len * .36, x0 + 5.2, wy + len * .7, x0 + 2, wy + len * .74], lt(fill, .14), .6) }
      else if (k === 'leather') { if (e >= 4) fur(x0 + off, y1 - .4, x1 + off, y1 - .4, 3, 2.2, e >= 5 ? '#6a6272' : FURC, 0, 1, .9); else if (e >= 3) { c.setLineDash([1.6, 1.4]); lineC(x0 + off + .8, y1 - 1.6, x1 + off - .8, y1 - 1.6, 'rgba(255,240,210,.6)', .8); c.setLineDash([]) } if (e >= 5) lineC(lerp(x0, x0 + off, .5) + 1, wy + len * .5, lerp(x1, x1 + off, .5) - 1, wy + len * .5, c3, .9); if (e <= 0) poly([x0 + 2, wy + len * .3, x0 + 5, wy + len * .26, x0 + 5.2, wy + len * .7, x0 + 2, wy + len * .74], lt(fill, .14), .6) }
    }
    if (lam && e >= 4) { limb([hw * .52, wy + len, hw * .52 + Math.sin(ph) * mv, wy + len + 3.5], 1.6, '#b8321f') }
    if (zy) fur(-hw * 1, wy + .4, hw * 1, wy + .4, 6, 3, lg.c3, 0, 1, .9);
    if (lg.th && !lg.u) legTheme(K, lg, -hw * .95, hw * .95, wy + .8, wy + len);          // 朱厌：白头——腰下一圈白毛
    deco(lg, 'flap', lg, K, wy, len);
    if (k === 'leather' && e >= 3 && !lg.u) { /* 腰包 */ poly([-hw * .9, wy + .6, -hw * .3, wy + .6, -hw * .34, wy + 4.2, -hw * .86, wy + 4.2], '#5a3e28', 1); ell(-hw * .6, wy + 2, .7, .7, c3, 0) }
  }
  function legTheme(K, lg, x0, x1, y0, y1) {
    const T_ = lg.th, k = lg.thk;
    if (k === 'bifang') { for (let i = 0; i < 4; i++) { const x = lerp(x0, x1, (i + .5) / 4), h = (i % 2 ? 5 : 7) + Math.sin(K.t * 6 + i * 2) * .8; c.beginPath(); c.moveTo(x - 2.2, y1 + .6); c.quadraticCurveTo(x - 2.4, y1 - h * .5, x + .4, y1 - h); c.quadraticCurveTo(x + .6, y1 - h * .4, x + 2.2, y1 + .6); c.closePath(); fs(T_.b, .9); c.beginPath(); c.moveTo(x - 1, y1 + .4); c.quadraticCurveTo(x - .8, y1 - h * .3, x + .2, y1 - h * .56); c.quadraticCurveTo(x + .5, y1 - h * .2, x + 1.1, y1 + .4); c.closePath(); c.fillStyle = '#ffc050'; c.fill() } }
    else if (k === 'qinpi') { for (let i = 0; i < 5; i++) feather(lerp(x0, x1, (i + .5) / 5), y0, PI + (i - 2) * .12, (y1 - y0) * (i % 2 ? .95 : 1.15), 1.9, i % 2 ? T_.b : T_.a, i % 2 ? null : T_.b) }
    else { lineC(x0, (y0 + y1) / 2, x1, (y0 + y1) / 2, T_.a, 1.2); lineC(x0, (y0 + y1) / 2 + 1.8, x1, (y0 + y1) / 2 + 1.8, T_.b, 1.2) }
  }
  /* 盖在肩上的：皮甲的毛披肩、短打的兽皮斜披 */
  function over(K, wy) {
    const { G, sw, shY } = K, ch = G.chest, body = G.body, e = ch.e;
    if ((body === 'leather' && e >= 4) || ch.u === 'zhuhuai') { const col = ch.u ? ch.c4 : e >= 5 ? '#6a6272' : '#cdbb9a'; c.beginPath(); for (let i = 0; i <= 8; i++) { const xx = lerp(-sw * .95, sw * .8, i / 8), yy = shY + 2.5 + (i % 2 ? 3.4 : .6) + Math.sin(i) * .5 + (ch.u ? 1 : 0); i ? c.lineTo(xx, yy) : c.moveTo(xx, yy) } c.lineTo(sw * .8, shY - 1.5); c.lineTo(-sw * .95, shY - 1.5); c.closePath(); fs(col, 1.1); if (ch.u) { c.strokeStyle = 'rgba(232,220,192,.5)'; c.lineWidth = .8; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(lerp(-sw * .7, sw * .6, i / 4), shY); c.lineTo(lerp(-sw * .7, sw * .6, i / 4) - .6, shY + 2.4); c.stroke() } } }
    if (ch.th && !ch.u) { const T_ = ch.th; if (ch.thk === 'qinpi') { for (let i = 0; i < 6; i++) feather(lerp(-sw * .9, sw * .74, i / 5), shY - .4, PI + (i - 2.5) * .16, i % 2 ? 6.4 : 7.6, 2, i % 2 ? T_.b : T_.a, i % 2 ? null : T_.b) } else { lineC(-sw * .8, shY + 1.4, sw * .64, shY + 1.2, T_.a, 1.6); lineC(-sw * .8, shY + 3.2, sw * .64, shY + 3, T_.b, 1.2) } }
    if (body === 'duanda' && e >= 2) { const hide = ch.u ? ch.c4 : e >= 5 ? '#d8a040' : e >= 4 ? '#b88a50' : '#8a6a44'; c.beginPath(); c.moveTo(-sw * .86, shY + 1); c.lineTo(-sw * .1, shY - .5); c.lineTo(-sw * .5, shY + 9); c.lineTo(-sw * .95, shY + 8); c.closePath(); fs(hide, 1.1); if (e >= 4 && !ch.u) { c.strokeStyle = 'rgba(20,14,10,.8)'; c.lineWidth = 1; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(-sw * .82, shY + 2.5 + k * 2.2); c.lineTo(-sw * .4, shY + 2 + k * 2.2); c.stroke() } } else if (e === 3) fur(-sw * .95, shY + 8, -sw * .5, shY + 9, 3, 1.8, hide, 0, 1, .9) }
  }
  /* 单独设计的胸甲：ph = 0 画在躯干里面（已剪好），ph = 1 画在外面 */
  const UCH = {
    /* 诸怀皮甲：四只角（肩上，前后各两只）、一圈鬃毛领、胸口烙一个四角兽纹 */
    zhuhuai(s, K, wy, ph) { if (ph) return; c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(X(-.3), Y(.75), 3, 2, .3, 0, TAU); c.fill(); c.beginPath(); c.ellipse(X(.55), Y(.5), 2, 1.6, 0, 0, TAU); c.fill(); T('M-.9 .5L-.5 .58M-.92 .74L-.52 .82M.74 .46L.4 .54M.7 .7L.36 .78', '#b3392b', 1.4); T('M-.1 .5Q.1 .3 .3 .5M.1 .4L.1 .66', '#b3392b', 1) },
    /* 晶尘长袍：一身碎晶的微光，领口一颗青晶扣 */
    dust(s, K, wy, ph) { if (ph) return; box(-1.2, .55, 2.4, .7, 'rgba(143,230,255,.12)'); dustSpark(K, X(-.8), X(.7), Y(.3), Y(1), 0, 4, 5); gem(X(.12), Y(.3), 2.1, 2.8, s.c3, .7); glow(X(.12), Y(.3), 6, 'rgba(120,220,255,.8)', .6) },
    /* 晶壳胸甲：甲面裂开，青晶从裂缝里长出来 */
    shell(s, K, wy, ph) { if (ph) { c.save(); c.translate(K.hw * .5, wy - 3.5); c.rotate(.5); shard(0, 0, 1.6, 5.5, s.c3); c.restore(); return } c.fillStyle = 'rgba(255,255,255,.12)'; poly([X(-.2), Y(.1), X(.5), Y(.16), X(.3), Y(.5), X(-.3), Y(.44)], 'rgba(255,255,255,.12)', 0); T('M-.5 .2L-.1 .42 .1 .34 .3 .62 .12 .9M.1 .34L.5 .22', INK, 2.2); T('M-.5 .2L-.1 .42 .1 .34 .3 .62 .12 .9M.1 .34L.5 .22', s.c3, 1); glow(X(.1), Y(.4), 7, 'rgba(120,220,255,.8)', .45 + .15 * Math.sin(K.t * 2.2)) },
  };
  /* 肩甲（近侧那只肩） */
  function pauldron(K, SH) {
    const { G, lim, t } = K, ch = G.shoulder || G.chest, body = ch.k, e = ch.e, c1 = ch.c1, c3 = ch.c3, px = SH[0] - 2.2, py = SH[1] + 1.6;
    const cap = (rx, ry, col, rim) => { ell(px, py, rx * lim, ry * lim, col, 1.2);
      if (FINE) curvedLight(px, py, rx * lim, ry * lim, body === 'plate' || body === 'lamellar');
      if (rim) { c.beginPath(); c.ellipse(px, py, rx * lim - 1.1, ry * lim - 1.1, 0, PI, TAU); c.strokeStyle = rim; c.lineWidth = 1; c.stroke() } };
    if(!G.shoulder&&ch.weave){
      cap(3.6,2.82,ch.c1,ch.c3);return
    }
    if(FINE && ch.id) return drShoulder(K,ch,SH);
    if (UPAUL[ch.u]) { UPAUL[ch.u](ch, K, px, py); return }      /* 团本紫装（卯）：肩甲 */
    if (ch.u === 'zhuhuai') { for (const [dx, dy, k] of [[-1.6, -1.4, .82], [1.6, -.2, 1]]) { const bx = px + dx, by = py + dy; c.beginPath(); c.moveTo(bx - 1.4, by - 1.2); c.quadraticCurveTo(bx + 1 * k, by - 6.5 * k, bx + 8.4 * k, by - 6.6 * k); c.quadraticCurveTo(bx + 4.4 * k, by - 3.4 * k, bx + 1.6, by + 1); c.closePath(); fs(k < 1 ? dk(BONE, .86) : BONE, 1.1) } cap(4.6, 3.3, c1); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .8; c.beginPath(); c.moveTo(px - 2.6, py + .4); c.lineTo(px + 2.6, py - .2); c.stroke(); return }
    if (ch.th && !ch.u && ch.thk === 'qinpi') { feather(px - 1, py, -2.2, 9.5, 2.1, ch.th.a, ch.th.b); feather(px, py + .6, -1.8, 8, 2, ch.th.b, null) }
    if (ch.u === 'shell') { for (const [dx, a, l, w] of [[-2.6, -.55, 8.5, 2], [.4, -.05, 11, 2.4], [3, .5, 7.5, 1.9]]) { c.save(); c.translate(px + dx, py - 1); c.rotate(a); shard(0, 0, w, l, c3); c.restore() } cap(5, 3.6, c1, c3); glow(px, py - 5, 9, 'rgba(120,220,255,.8)', .4); return }
    if (body === 'plate') {
      if (e <= 0) { lineC(px - 3, py - 2.4, px + 1.6, py + 2.6, '#4a3a2c', 2); return }
      if (e >= 5) { if (ch.fl === 'pal') { /* 圣骑士：肩上一片小翼 */ poly([px - 2, py - 2, px - 10, py - 9, px - 6.5, py - 4, px - 10.5, py - 4.6, px - 5, py - .6], '#fff8e6', 1.1) } else poly([px - 3, py - 2, px - 9.5, py - 8.5, px + 1, py - 3.4], c1, 1.1) }
      if (e >= 4) { ell(px + .8, py + 2.6, 4.2 * lim, 2.6 * lim, sh(c1, .9), 1.1) }
      cap(e === 1 ? 3.8 : e === 2 ? 4.6 : e === 3 ? 5 : 5.5, e === 1 ? 2.8 : e === 2 ? 3.4 : e === 3 ? 3.7 : 4, c1, e >= 3 ? c3 : e === 2 ? mix(c3, ch.c2, .5) : null);
      if (e === 1) { ell(px - 1.4, py, .55, .55, 'rgba(0,0,0,.5)', 0); ell(px + 1.4, py - .2, .55, .55, 'rgba(0,0,0,.5)', 0) }
      if (e >= 5) ell(px, py - .4, 1.1, 1.1, ch.fl === 'pal' ? '#ffd870' : '#7fd0ff', .5);
    } else if (body === 'lamellar') {
      if (e <= 1) return;
      cap(e === 2 ? 4.2 : e === 3 ? 4.8 : 5.4, e === 2 ? 3.2 : e === 3 ? 3.6 : 4, c1, e >= 4 ? c3 : e === 3 ? mix(c3, ch.c2, .4) : null);
      if (e >= 5) { ell(px - 1.8, py - .6, .9, .8, '#fff', .5); ell(px + 1.6, py - .6, .9, .8, '#fff', .5); poly([px - 2.4, py + 1.4, px - .2, py + 3.2, px + 2, py + 1.4], '#f4ecd8', .6) }
      else if (e >= 3) { c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = .8; c.beginPath(); c.moveTo(px - 3.4 * lim, py + .4); c.lineTo(px + 3.4 * lim, py + .2); c.moveTo(px - .2, py - 2.6 * lim); c.lineTo(px - .2, py + 3 * lim); c.stroke() }
    } else if (body === 'leather') {
      if (e === 3) { cap(3.8, 2.8, sh(ch.c2, 1.25)); ell(px, py - .3, .8, .8, c3, 0) }
      else if (e >= 5) { poly([px - 1.6, py - 1.4, px - 4, py - 8, px + 1.8, py - 2.2], BONE, 1); cap(3.6, 2.6, ch.c2); }
    } else if (body === 'robe') {
      if (e >= 4) { cap(4.8, 3, sh(c1, .78), c3); if (e >= 5) ell(px, py - .3, 1.1, 1.1, ch.fl === 'pri' ? '#ffd870' : '#9fd8ff', .5) }
    } else if (body === 'hanfu') {
      if (e >= 5) { c.strokeStyle = GOLD; c.lineWidth = .9; c.beginPath(); c.arc(px, py + 1, 2, PI * .2, PI * 1.6); c.stroke() }
    }
  }
