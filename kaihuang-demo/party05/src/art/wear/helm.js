  /* ================= 头上戴的 =================
     框：原点是头的中心，一格 = 头的半径。眉在 -.25，头顶 -1.1，下巴 1。 */
  function feather(x, y, ang, l, w, col, tip) { c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-w, -l * .55, 0, -l); c.quadraticCurveTo(w, -l * .5, 0, 0); c.closePath(); fs(col, 1); if (tip) { c.beginPath(); c.moveTo(0, -l); c.quadraticCurveTo(-w * .62, -l * .8, 0, -l * .64); c.quadraticCurveTo(w * .62, -l * .78, 0, -l); c.fillStyle = tip; c.fill() } c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .7; c.beginPath(); c.moveTo(0, -1); c.lineTo(0, -l * .92); c.stroke(); c.restore() }
  const DOME = 'M-1.04 .34C-1.2 -1.36 1.16 -1.36 1.04 -.16L.52 -.44 .4 -.12 .26 -.46 -.56 -.4 -.5 .5Z', DOMERIM = 'M-.56 -.4L.26 -.46 .4 -.12 .52 -.44 1.04 -.16';
  const HOOD = 'M-1.12 .9C-1.4 -1.5 1.3 -1.5 1.08 -.1Q.5 -.78 -.26 -.5Q-.62 .1 -.5 .96Z', HOODRIM = 'M1.08 -.1Q.5 -.78 -.26 -.5Q-.62 .1 -.5 .96';
  const CAP = 'M-1.05 -.1C-1.2 -1.34 1.14 -1.36 1.05 -.24Q.3 -.62 -.3 -.5Q-.7 -.4 -1.05 -.1Z';
  const ZHOU = 'M-1.08 .5C-1.2 -1.3 1.16 -1.34 1.06 -.26L-.5 -.42 -.52 .62Z';
  const fringe = B => { P('M-.26 -.5L-.1 -.2 .2 -.56 .5 -.34 .7 -.66Z'); c.fillStyle = B.hair; c.fill() };
  function head(s, B, hx, hy, r, t) { fr(hx, hy, r);
    if (FINE && !s.u) {
      drPin(hx,hy,r*.1);
      drHat(s,t,B);
      if(s.weave)drSetCrown(s,t);
      else drCrest(s,'cap',t);
      c.restore();
    } else {
      (s.u && UHEAD[s.u] || HEADP[s.k] || HEADP.band)(s, t, B, r);
      if(FINE && s.u){drPin(hx,hy,r*.1);drRelic(s,t);c.restore()}
    }
    fr(hx,hy,r);deco(s, 'head', s, t, B, r) }
  function crownLight() {
    S('M-1.2 -.32Q-.46 -.58 -.4 -1.3L-1.16 -1.28Z M-1.26 .94L-1.12 .2 -.66 -.19 -.48 .88Z', seamShade, 0);
    S('M.06 -1.06Q.51 -.98 .72 -.71L.48 -.76 .51 -.64 .27 -.7Z', armorGlint, 0);
    S('M-1.12 .46L-.84 .24 -.65 -.36 -.5 .63Z M-.48 -.46Q.61 -.67 1.12 -.48L1.16 -.14 -.46 -.21Z', seamShade, 0);
  }
  function cheekLight() {
    S('M-.97 -.05L-.86 -.12 -.81 .19 -.64 .41 -.8 .59 -.93 .37Z', seamShade, 0);
    S('M-.81 -.16L-.64 -.25 -.64 .12Z', foldLight, 0);
  }
  function capLight() {
    S('M-1.2 -.05Q-.51 -.66 -.44 -1.2L-1.22 -1.22Z M-1.25 -.02Q-.28 -.66 .31 -.52L.21 -.18Z', seamShade, 0);
    S('M-.73 -.55Q-.1 -1.06 .79 -.65Q.42 -.99 -.12 -.95Z', foldLight, 0);
  }
  function hoodLight() {
    S('M-1.34 1.03L-.82 .36 -.79 .62 -.52 .2 -.46 1.1Z M-1.39 .71Q-.88 -.08 -.94 -.34L-.81 -.24Q-.8 -.77 -.28 -1.21L-1.4 -1.27Z', seamShade, 0);
    S('M-.73 -.39Q-.13 -1.27 .84 -.61Q.07 -.9 -.73 -.39Z M-.83 .2Q-.57 -.48 -.33 -.5L-.65 .06 -.63 .36Z', foldLight, 0);
  }
  function warHelmLight(s) {
    const brass = s.u === 'q7_head3', smooth = s.u === 'r3_head3' || s.u === 'r0_head3';
    S('M-1.35 .9L-1.35 -1.68 -.12 -1.56Q-.84 -1 -.78 -.44L-.77 .54 -.25 .79Z', seamShade, 0);
    if (smooth) {
      S('M-.73 -.55Q-.16 -.06 1.24 -.32L1.25 .72 -.84 .82Z', 'rgba(18,23,47,.19)', 0);
      S('M-.44 -1Q.28 -1.44 .87 -.78Q.48 -1.08 -.44 -1Z', 'rgba(246,249,255,.32)', 0);
    } else {
      S('M-.59 -.4Q.21 -.37 1.27 -.74L1.27 .65 -.62 .8Z', seamShade, 0);
      S('M-.2 -1.36Q.64 -1.28 .98 -.61L.71 -.78 .72 -.69 .43 -.81Z', brass ? 'rgba(255,232,142,.46)' : 'rgba(218,239,255,.31)', 0);
      S('M-.95 -.22L-.83 -.35 -.79 .39 -.99 .53Z', foldLight, 0);
    }
  }
  function tallHatLight() {
    S('M-1 -2.2L-.29 -2.1 -.34 -.86 .79 -.68 .74 -.35 -1 -.42Z', seamShade, 0);
    S('M.26 -2.2L.56 -2.2 .62 -.78 .48 -.81Z', foldLight, 0);
  }
  function veilLight() {
    S('M-.86 .3Q-.16 .77 .44 .69L.17 .81Q.35 .92 .92 .49L.61 1.22 -.84 1.23Z', seamShade, 0);
    S('M.33 .42Q.82 .44 .96 .31L.75 .53Z', foldLight, 0);
  }
  /* 额环只有两笔内侧反光，保持原来的线宽和中间宝石。 */
  function bandLight(y, metal) {
    c.beginPath(); c.moveTo(X(-.88), Y(y + .08)); c.quadraticCurveTo(X(-.67), Y(y + .025), X(-.4), Y(y - .005));
    c.strokeStyle = seamShade; c.lineWidth = 1.36; c.stroke();
    c.beginPath(); c.moveTo(X(-.25), Y(y - .055)); c.quadraticCurveTo(X(-.05), Y(y - .079), X(.12), Y(y - .063));
    c.strokeStyle = metal ? armorGlint : foldLight; c.lineWidth = 1.08; c.stroke();
  }
  const HEADP = {
    /* 西陆战士：铁盔。铁片拼的 → 带护鼻 → 加护颊短缨 → 长缨镶金 → 星钢带角 */
    helm(s, t) {
      const e = s.e, c1 = s.c1, c3 = s.c3;
      if (e >= 3) sway(-.1, -1.1, Math.sin(t * 2.6) * .05, () => S(e >= 5 ? 'M-.1 -1.12C-.3 -2.5 -1.7 -2.25 -1.62 -.3C-1.1 -1.2 -.7 -1.3 .16 -1.1Z' : e === 4 ? 'M-.1 -1.12C-.3 -1.95 -1.5 -1.75 -1.5 -.5C-1.1 -1.2 -.7 -1.3 .16 -1.1Z' : 'M.2 -1.08C.05 -1.62 -1 -1.56 -1.24 -.74C-.9 -1.14 -.5 -1.2 .2 -1.04Z', s.c4, 1.2));
      if (e >= 5 && s.alt) S('M-.3 -1C-.7 -1.8 -1.3 -2.2 -2 -2.3C-1.8 -1.8 -1.6 -1.2 -1 -.7Z', '#f4ecd8', 1.1);
      S(DOME, c1, 1.3);
      inside(DOME, () => { if (FINE) crownLight(); else dark(-1.3, -1.4, .62, 2.2, .18); if (e <= 1) { T('M-.5 -1.1L-.3 -.42M.25 -1.2L.3 -.46', 'rgba(0,0,0,.4)', .9); for (const [x, y] of [[-.42, -.62], [-.1, -.58], [.2, -.62], [.7, -.5]]) dot(x, y, .6, 'rgba(0,0,0,.55)', 0) } });
      if (e >= 2) { T(DOMERIM, e >= 3 ? c3 : mix(c3, s.c2, .5), 1.3); c.strokeStyle = 'rgba(255,255,255,' + (e >= 4 ? .45 : .28) + ')'; c.lineWidth = 1.4; c.beginPath(); c.arc(X(-.05), Y(-.1), KX * .9, PI * 1.22, PI * 1.56); c.stroke() }
      if (e === 2) dot(-.02, -1.14, 1.7, s.c2, 1);
      if (e >= 3) S('M-.56 -.4L-.22 -.42 -.26 .26 -.5 .5Z', sh(c1, .9), 1);
      if (e >= 5) { if (!s.alt) S('M.5 -1L1.5 -1.7 .9 -.7Z', c3, 1.1); gem(X(.4), Y(-.66), 1.5, 2, '#7fd0ff', .6) }
      if (e >= 4 && s.alt) T('M-.2 -1.3Q.5 -1.1 .9 -.6', c3, 1);
    },
    /* 西陆圣骑士：不戴盔，一道额环。铁环 → 带额牌 → 银环小翼 → 金环蓝宝石 → 金冠双翼带光环 */
    circlet(s, t) {
      const e = s.e, c3 = s.c3, band = s.c1;
      if (e >= 5) { c.beginPath(); c.ellipse(X(-.1), Y(-1.42), KX * .72, KX * .2, -.12, 0, TAU); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = '#ffe9a0'; c.lineWidth = 1.3; c.stroke(); glow(X(-.1), Y(-1.42), KX * .95, 'rgba(255,220,130,.7)', .45) }
      if (e >= 3) { S('M-.72 -.5C-1.1 -.95 -1.5 -1.3 -2 -1.34C-1.8 -1 -1.66 -.56 -1.12 -.2Z', e >= 4 ? '#fff8e6' : '#d8dce0', 1); T('M-.9 -.5Q-1.3 -.8 -1.7 -1.1', 'rgba(0,0,0,.25)', .7); if (e >= 5) S('M-.7 -.62C-.9 -1.2 -1.2 -1.7 -1.6 -1.9C-1.5 -1.5 -1.44 -1.1 -1.1 -.7Z', '#fff8e6', 1) }
      TI('M-.96 -.46Q0 -.76 1 -.42', band, e >= 5 ? 2.6 : e <= 1 ? 1.5 : 1.9);
      if (FINE) bandLight(-.54, true);
      if (e >= 5) S(s.alt ? 'M.02 -.74L.2 -1.3 .4 -.8 .6 -1.3 .8 -.62Z' : 'M.02 -.74L.14 -1.12 .3 -.78 .42 -1.24 .56 -.76 .72 -1.02 .8 -.62Z', band, 1);
      if (e >= 2) gem(X(.4), Y(-.6), e >= 4 ? 2 : 1.7, e >= 4 ? 2.7 : 2.2, e >= 5 ? '#7fd0ff' : e === 4 ? c3 : e === 3 ? '#f4ecd8' : lt(band, .3), .8);
    },
    /* 兜帽：猎人（插羽毛）、刺客（压得低）、牧师（白的，带日徽）。最低一档只是贴头的皮帽 / 头巾 / 小帽 */
    hood(s, t, B, r) {
      const e = s.e, fl = s.fl, c4 = s.c1, c3 = s.c3, w = Math.sin(t * 2.6) * 1.5;
      if (e <= 1) {
        const col = c4;
        if (fl === 'rog') for (const k of [0, 1]) limb([X(-.98), Y(-.3), X(-1.5) - w - k * 2, Y(.16 + k * .5)], 1.6, col);
        S(CAP, col, 1.3); inside(CAP, () => {
          if (FINE) capLight(); else dark(-1.3, -1.4, .62, 2, .16);
        });
        if (fl === 'hun') { T('M-.3 -1.04L-.22 -.5M.36 -1L.38 -.58', 'rgba(0,0,0,.35)', .8); S('M-1.05 -.12L-.6 -.36 -.58 .46 -.96 .4Z', sh(col, .86), 1) }
        else if (fl === 'pri') T('M-1.02 -.16Q-.7 -.44 -.3 -.54Q.3 -.66 1.03 -.3', 'rgba(0,0,0,.22)', 1.2);
        else T('M-.7 -.9L-.5 -.44M0 -1.06L.06 -.56', 'rgba(0,0,0,.3)', .8);
        return;
      }
      if (fl === 'hun') { const a = Math.sin(t * 2.2) * .05; if (e >= 5) sway(.3, -1.1, a, () => { S('M.3 -1.1Q.1 -2.2 -1.2 -2.5Q-.9 -1.5 .3 -1.1Z', '#f4ecd8', 1.1); T('M.3 -1.1Q-.3 -1.9 -1.2 -2.5', RED, 1) }); else if (e >= 3) feather(X(.2), Y(-1.1), -.75 + a, r * (e >= 4 ? 1.15 : .8), 2, e >= 4 ? '#d8ccb0' : '#a89a80', e >= 4 ? RED : null) }
      if (fl === 'pri' && e >= 5) { c.beginPath(); c.arc(X(0), Y(-.5), KX * 1.45, PI * 1.02, PI * 1.98); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#ffe9a0'; c.lineWidth = 1.5; c.stroke(); for (let i = 0; i < 5; i++) { const a = PI * (1.14 + i * .18); limb([X(0) + Math.cos(a) * KX * 1.5, Y(-.5) + Math.sin(a) * KX * 1.5, X(0) + Math.cos(a) * KX * 1.72, Y(-.5) + Math.sin(a) * KX * 1.72], 1, '#ffd870') } }
      if (fl !== 'pri') S(fl === 'rog' && e >= 4 ? 'M-1.04 -.56L-1.62 -1.36 -.56 -1Z' : 'M-1 -.66L-1.4 -1.2 -.62 -1Z', c4, 1.2); S(HOOD, c4, 1.3);
      inside(HOOD, () => {
        if (FINE) hoodLight(); else dark(-1.5, -1.5, .7, 2.6, .14); if (fl === 'pri' && e >= 4) { c.strokeStyle = 'rgba(232,184,80,.4)'; c.lineWidth = .7; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(X(-1.2 + i * .5), Y(-1.4)); c.lineTo(X(-.8 + i * .5), Y(-.4)); c.stroke() } } });
      if (fl === 'hun' && e === 4) { TI(HOODRIM, '#cdbb9a', 2.4); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = .7; for (const [x, y] of [[.8, -.5], [.4, -.72], [0, -.62], [-.36, -.3], [-.52, .3]]) { c.beginPath(); c.moveTo(X(x), Y(y) - 1.4); c.lineTo(X(x) + .6, Y(y) + 1.4); c.stroke() } }
      else if (e >= 3) T(HOODRIM, c3, e >= 5 ? 1.7 : 1.3);
      if (fl === 'rog' && e >= 4) { gem(X(.46), Y(-.74), 1.3, 1.7, e >= 5 ? '#ff6a5a' : c3, .6); if (e >= 5) { S('M.1 -1.3L.5 -2 .7 -1.1Z', c4, 1.1); glow(X(.46), Y(-.74), 5, 'rgba(255,90,70,.8)', .6) } }
      if (fl === 'pri' && e >= 4) { for (let i = 0; i < 8; i++) { const a = i * TAU / 8; limb([X(.36) + Math.cos(a) * 1.8, Y(-.82) + Math.sin(a) * 1.8, X(.36) + Math.cos(a) * 3.1, Y(-.82) + Math.sin(a) * 3.1], .8, '#ffd870') } dot(.36, -.82, 1.6, '#fff2c0', .7) }
      if (fl === 'hun' && e >= 5) gem(X(.5), Y(-.72), 1.3, 1.7, '#8fe0c0', .6);
      fringe(B);
    },
    /* 西陆法师：尖顶帽。软塌塌的布帽 → 短尖帽 → 高尖帽带箍 → 弯尖带扣 → 缀星镶宝 */
    witch(s, t) {
      const e = s.e, c1 = s.c1, c3 = s.c3, brim = e <= 1 ? 1.22 : e === 2 ? 1.44 : 1.62;
      const cone = e <= 1 ? 'M-.92 -.5Q-.86 -1.45 -1.5 -1.8Q-.1 -1.86 .92 -.56Z' : e === 2 ? 'M-.9 -.5Q-.56 -1.7 -1 -2.36Q.14 -1.74 .92 -.58Z' : e === 3 || (s.alt && e >= 5) ? 'M-.9 -.5Q-.5 -2 -.9 -2.9Q.2 -2 .92 -.58Z' : 'M-.9 -.5Q-.44 -2 -.62 -2.62Q-.9 -3.02 -1.5 -2.72Q-.7 -3.4 -.12 -2.6Q.3 -1.9 .92 -.58Z', tx = s.alt ? -.9 : -1.5, ty = s.alt ? -2.96 : -2.72;
      S(cone, c1, 1.3); inside(cone, () => {
        if (FINE) {
          S('M-1.6 -3.4L-.7 -2.92Q-.3 -2.28 -.41 -1.69L-.08 -1.52Q-.53 -1.53 -.44 -.46L-1.6 -.38Z', seamShade, 0);
          S('M-.49 -2.46Q-.16 -1.91 -.19 -1.68L.17 -1.45Z M.28 -1.34L.47 -1.02 -.21 -.93Q.19 -1.05 .28 -1.34Z', foldLight, 0);
        } else dark(-1.6, -3.5, .9, 3.2, .16); if (e <= 1) poly([X(-.2), Y(-1.2), X(.2), Y(-1.26), X(.24), Y(-.9), X(-.18), Y(-.86)], lt(c1, .16), .6) });
      if (e >= 5) for (const [sx, sy] of [[-.3, -1.1], [.2, -1.5], [-.5, -1.9]]) spark(X(sx), Y(sy), 1.7, '#f0d070');
      c.beginPath(); c.ellipse(X(.04), Y(-.56), KX * brim, KX * (e <= 1 ? .28 : .34), -.06, 0, TAU); fs(sh(c1, .86), 1.3);
      if (FINE) {
        c.save(); c.clip();
        S('M-1.72 -.55Q-.2 -.4 .85 -.67Q-.12 -.28 -1.47 -.16Z', seamShade, 0);
        T('M.69 -.54Q.98 -.59 1.23 -.76', foldLight, .9);
        S('M-1.8 -.9Q-1.02 -.43 -.54 -.45L-.96 -.28 -1.86 -.33Z', seamShade, 0);
        c.restore();
      }
      if (e >= 5) { c.beginPath(); c.ellipse(X(.04), Y(-.56), KX * brim - 1.4, KX * .34 - 1.2, -.06, .2, PI - .2); c.strokeStyle = c3; c.lineWidth = .9; c.stroke() }
      if (e >= 2) T('M-.86 -.78Q0 -.58 .88 -.82', e >= 3 ? c3 : mix(c3, c1, .5), e >= 3 ? 2 : 1.5);
      if (e >= 4) { poly([X(.24), Y(-.86), X(.56), Y(-.9), X(.58), Y(-.6), X(.26), Y(-.56)], e >= 5 ? '#ffe9a0' : c3, .8); dot(.41, -.73, .7, INK, 0) }
      if (e >= 5) { if (s.alt) { c.beginPath(); c.arc(X(tx) - 1, Y(ty) - 2, 3, PI * .3, PI * 1.5); c.strokeStyle = INK; c.lineWidth = 2.8; c.stroke(); c.strokeStyle = '#ffe9a0'; c.lineWidth = 1.3; c.stroke() } else gem(X(tx), Y(ty), 1.6, 2.2, '#9fd8ff', .7); glow(X(tx), Y(ty), 6, s.alt ? 'rgba(255,220,130,.8)' : 'rgba(160,190,255,.8)', .55 + .2 * Math.sin(t * 3)) }
    },
    /* 东土甲士、祝卫：胄。皮胄 → 铁胄带棱 → 红缨顿项 → 朱漆金沿高缨 → 金胄双翎 */
    zhou(s, t) {
      const e = s.e, c3 = s.c3, tas = s.fl === 'pal' ? '#f4ecd8' : RED, w = Math.sin(t * 2.8) * .06;
      if (e >= 3) { S('M-1.08 .46L-1.34 1.12 -.62 1.18 -.52 .6Z', s.c1, 1.1); T('M-1.2 .78L-.58 .86', 'rgba(0,0,0,.4)', .8); if (e >= 4) T('M-1.34 1.12L-.62 1.18', c3, 1) }
      if (e >= 5) for (const sg of s.alt ? [-1] : [-1, 1]) { P('M' + (.3 + sg * .5) + ' -.8Q' + (.3 + sg * 1.1) + ' -1.5 ' + (.3 + sg * .9) + ' -2.1'); c.strokeStyle = INK; c.lineWidth = 3; c.lineCap = 'round'; c.stroke(); c.strokeStyle = c3; c.lineWidth = 1.5; c.stroke() }
      S(ZHOU, s.c1, 1.3);
      inside(ZHOU, () => { if (FINE) crownLight(); else dark(-1.3, -1.4, .6, 2.2, .16); if (e >= 2) { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .8; for (const k of [-.7, -.2, .3, .75]) { c.beginPath(); c.moveTo(X(k), Y(-.3)); c.lineTo(X(k * .6), Y(-1.05)); c.stroke() } } else T('M-.3 -1.2L-.2 -.4', 'rgba(0,0,0,.3)', .8); if (e >= 4) { c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1.3; c.beginPath(); c.arc(X(-.05), Y(-.1), KX * .9, PI * 1.22, PI * 1.5); c.stroke() } });
      T('M-.5 -.42L1.06 -.3', e >= 3 ? c3 : e === 2 ? mix(c3, s.c2, .45) : 'rgba(0,0,0,.4)', e >= 4 ? 1.9 : 1.5);
      if (e >= 2) { ell(X(.3), Y(-.37), r2(.18), r2(.14), e >= 3 ? c3 : '#8a8478', 1); ell(X(-.02), Y(-1.14), r2(.22), r2(.18), e >= 3 ? c3 : '#8a8478', 1) }
      if (e >= 3) sway(-.02, -1.24, w, () => S(e >= 4 ? 'M-.1 -1.24Q-.2 -2.5 -1.2 -2Q-.4 -1.5 .1 -1.24Z' : 'M-.1 -1.24Q-.2 -2 -.8 -1.6Q-.4 -1.5 .1 -1.24Z', tas, 1.2));
      if (e >= 5) { ell(X(.3), Y(-.37), r2(.24), r2(.2), '#fff4c8', 1); ell(X(.24), Y(-.4), .5, .6, INK, 0); ell(X(.37), Y(-.4), .5, .6, INK, 0) }
    },
    /* 东土射师：抹额。布条 → 红抹额 → 加铜额牌 → 金边插一根雉翎 → 双翎嵌玉 */
    band(s, t, B, r) {
      const e = s.e, col = s.c1, w = Math.sin(t * 2.6) * 1.5, a = Math.sin(t * 2.2) * .05;
      if (e >= 4) { if (e >= 5) feather(X(-.7), Y(-.56), -.95 + a, r * 1.5, 2.1, '#b88a50', '#3a2a1e'); feather(X(-.5), Y(-.62), -.55 + a, r * 1.75, 2.3, '#c89a58', '#3a2a1e') }
      TI('M-.98 -.44Q0 -.74 1 -.4', col, e <= 1 ? 1.7 : 2.6);
      if (FINE) bandLight(-.52, false);
      if (e >= 2) T('M-.98 -.52Q0 -.82 1 -.48', e >= 4 ? '#f4dc8c' : s.c3, .7);
      for (const k of e <= 1 ? [0] : [0, 1]) limb([X(-.96), Y(-.42), X(-1.5) - w - k * 2, Y(.1 + k * .5)], e <= 1 ? 1.2 : 1.6, col);
      if (e === 3 || e === 4) S('M.2 -.86L.62 -.8 .6 -.4 .2 -.46Z', e >= 4 ? '#e8c060' : '#b8a070', .8);
      if (FINE && (e === 3 || e === 4)) S('M.25 -.79L.56 -.74 .25 -.5Z', armorGlint, 0);
      if (e >= 5) { ell(X(.4), Y(-.6), r * .2, r * .2, '#8fe0c0', .9); if (FINE) curvedLight(X(.4), Y(-.6), r * .18, r * .18, true); glow(X(.4), Y(-.6), 4.5, 'rgba(140,230,190,.8)', .5) }
      if (B.style === 'knot' || B.style === 'short') ell(X(-.5), Y(-1.1), r * .3, r * .28, B.hair, 1.2);
    },
    /* 东土游侠：斗笠。破草帽 → 竹斗笠 → 系带压边 → 漆笠垂纱 → 黑漆金边挂符 */
    douli(s, t) {
      const e = s.e, c3 = s.c3, col = s.c1;
      if (e >= 4) { const w = Math.sin(t * 2) * .04; c.save(); c.globalAlpha *= .72; sway(-1.5, -.5, w, () => S('M-1.74 -.52L-.9 -.62 -.86 .5Q-1.3 .7 -1.66 .46Z', '#1c1a22', 1)); c.restore() }
      const D = e <= 1 ? 'M.04 -1.5Q.9 -1.05 1.5 -.5Q.6 -.7 .2 -.66L.1 -.8 -.1 -.64Q-.8 -.62 -1.45 -.52Q-.8 -1.1 .04 -1.5Z' : 'M.04 -1.66Q1.1 -1.1 1.86 -.44Q.1 -.78 -1.8 -.5Q-1 -1.16 .04 -1.66Z';
      S(D, col, 1.3);
      if (FINE) {
        c.save(); c.clip();
        S('M.04 -1.66L-.13 -.52 -1.91 -.48Z', seamShade, 0);
        S('M.04 -1.66L1.28 -.57 .62 -.57Z', e >= 4 ? armorGlint : foldLight, 0);
        S('M-1.92 -.94Q0 -.66 1.97 -.91L1.98 -.19 -1.92 -.16Z', seamShade, 0);
        c.restore();
      }
      c.strokeStyle = e >= 4 ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.28)'; c.lineWidth = .8; const k0 = e <= 1 ? .8 : 1; for (const k of [-1.3, -.7, -.1, .6, 1.3]) { c.beginPath(); c.moveTo(X(.04), Y(-1.6 * (e <= 1 ? .9 : 1))); c.lineTo(X(k * k0), Y(-(.56 + Math.abs(k) * .02))); c.stroke() }
      if (e >= 2 && e <= 3) T('M-1.1 -.86Q0 -1.16 1.2 -.82', 'rgba(0,0,0,.22)', .8);
      if (e >= 3) T('M1.86 -.44Q.1 -.78 -1.8 -.5', c3, e >= 4 ? 1.4 : 1.2);
      if (e >= 3) { T('M.86 -.56Q.9 .3 .5 .92', e >= 4 ? RED : '#6a4a30', .9) }
      if (e >= 5 && s.alt) T('M-1.3 -.9Q0 -1.24 1.4 -.86', GOLD, .9);
      if (e >= 5) { dot(.04, -1.62, 1.5, GOLD, .7); const w = Math.sin(t * 2.6) * .1; sway(1.3, -.5, w, () => { S('M1.2 -.5L1.5 -.5 1.5 .2 1.2 .2Z', '#f0dc9a', .8); T('M1.35 -.38L1.35 .08M1.27 -.2L1.43 -.2', RED, .8) }) }
    },
    /* 东土巫祝：鹿角羽冠。布抹额一根羽 → 短角 → 三叉角三根羽 → 大角垂珠 → 金角五羽 */
    antler(s, t, B, r) {
      const e = s.e, c2 = s.c1, horn = e >= 5 ? '#f0d070' : e >= 2 ? '#e4d8bc' : '#b8a888', k = e >= 4 ? 1.22 : e === 2 ? .7 : 1;
      if (e >= 2) for (const sg of [-1, 1]) { const bx = .06 + sg * .5, by = -.96; P('M' + bx + ' ' + by + 'Q' + (bx + sg * .5 * k) + ' ' + (by - .7 * k) + ' ' + (bx + sg * .34 * k) + ' ' + (by - 1.44 * k) + (e >= 3 ? 'M' + (bx + sg * .36 * k) + ' ' + (by - .62 * k) + 'L' + (bx + sg * .9 * k) + ' ' + (by - .98 * k) + 'M' + (bx + sg * .4 * k) + ' ' + (by - 1.02 * k) + 'L' + (bx + sg * .02) + ' ' + (by - 1.3 * k) : 'M' + (bx + sg * .36 * k) + ' ' + (by - .62 * k) + 'L' + (bx + sg * .8 * k) + ' ' + (by - .9 * k))); c.strokeStyle = INK; c.lineWidth = 3.4; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); c.strokeStyle = horn; c.lineWidth = 1.7; c.stroke() }
      const fs_ = e <= 1 ? [[.06, '#d8ccb0']] : e === 2 ? [[-.1, RED], [.26, '#f4ecd8']] : e >= 5 ? [[-.5, '#f4ecd8'], [-.22, RED], [.06, '#f4ecd8'], [.34, RED], [.62, '#f4ecd8']] : [[-.3, RED], [.06, '#f4ecd8'], [.42, RED]];
      for (const [fx_, col] of fs_) { const w = Math.sin(t * 2.4 + fx_ * 4) * .06, h = e >= 4 ? 2.2 : e >= 3 ? 1.9 : 1.6; sway(fx_, -.84, w, () => S('M' + fx_ + ' -.84Q' + (fx_ - .2) + ' -1.5 ' + fx_ + ' ' + (-h) + 'Q' + (fx_ + .2) + ' -1.5 ' + fx_ + ' -.84Z', col, 1)) }
      TI('M-.98 -.5Q0 -.8 1 -.46', c2, e <= 1 ? 2 : 2.8);
      if (FINE) bandLight(-.58, false);
      if (e >= 2) for (const u of [-.5, 0, .5]) ell(X(u), Y(-(.7 - Math.abs(u) * .12)), 1.3, 1.3, e >= 5 ? '#8fe0c0' : '#f4ecd8', .7);
      if (e >= 3) limb([X(.44), Y(.5), X(.78), Y(.42)], 1.2, RED);
      if (e >= 4) for (const sg of [-1, 1]) { const x = X(sg > 0 ? .96 : -.92), w = Math.sin(t * 2.6 + sg) * .8; limb([x, Y(-.44), x + w * .5, Y(.1)], .8, RED); ell(x + w * .5, Y(.2), 1.3, 1.3, e >= 5 ? '#f0d070' : '#f4ecd8', .7); ell(x + w * .2, Y(-.16), 1, 1, '#8fe0c0', .5) }
      if (e >= 5) glow(X(.06), Y(-2), 8, 'rgba(255,220,130,.7)', .4);
    },
    /* 东土方士：冠。布巾包髻 → 小冠木簪 → 高一截带短飘带 → 高冠玉簪长飘带 → 金莲冠 */
    guan(s, t, B, r) {
      const e = s.e, c3 = s.c3, c2 = s.c2;
      if (e <= 1) { S('M-.56 -1.02Q-.6 -1.66 -.14 -1.68Q.34 -1.66 .3 -1.04Z', s.c1, 1.2); if (FINE) S('M-.5 -1.11Q-.44 -1.62 -.18 -1.61L-.32 -1.09Z', seamShade, 0); T('M-.5 -1.2Q-.1 -1.1 .28 -1.22', 'rgba(0,0,0,.3)', .8); limb([X(-.78), Y(-1.34), X(.5), Y(-1.34)], 1.2, '#8a6a44'); return }
      const h = e === 2 ? 1.74 : e === 3 ? 1.9 : 2.05, top = h + .22;
      if (e >= 3) for (const sg of [-1, 1]) { const w = Math.sin(t * 2.2 + sg) * 1.2, l = e >= 4 ? -.2 : -.74; limb([X(-.14 + sg * .46), Y(-1.36), X(-.3 + sg * .5) - 3 - w, Y(l)], 1.2, e >= 5 ? GOLD : RED) }
      if (e >= 5) { for (const [dx, a] of s.alt ? [[-.14, 0]] : [[-.5, -.5], [.22, .5]]) { c.save(); c.translate(X(-.14 + dx), Y(-1.2)); c.rotate(a); poly([-2.4, 0, -1.6, -8, 0, -11, 1.6, -8, 2.4, 0], lt(s.c1, .25), 1); c.restore() } }
      S('M-.52 -1.04L-.44 ' + (-h) + 'Q-.14 ' + (-top) + ' .16 ' + (-h) + 'L.24 -1.04Z', s.c1, 1.2);
      if (FINE) {
        poly([X(-.42), Y(-1.09), X(-.39), Y(-h + .02), X(-.23), Y(-h - .015), X(-.27), Y(-1.11)], seamShade, 0);
        poly([X(.01), Y(-h + .01), X(.12), Y(-h + .04), X(.11), Y(-1.26)], e >= 4 ? armorGlint : foldLight, 0);
      }
      if (e >= 4) T('M-.5 -1.12L.22 -1.12', e >= 5 ? GOLD : c3, 1.3);
      if (e >= 3) T('M-.5 -1.3L.22 -1.3', e >= 5 ? RED : 'rgba(0,0,0,.3)', e >= 5 ? 1.2 : .8);
      limb([X(-.9), Y(-1.38), X(.62), Y(-1.38)], 1.3, e >= 4 ? '#f4ecd8' : e === 3 ? c3 : '#8a6a44');
      if (e >= 4) ell(X(.62), Y(-1.38), 1.3, 1.3, '#8fe0c0', .6);
      if (e >= 5) { gem(X(-.14), Y(-1.56), 1.5, 2, '#8fe0c0', .6); glow(X(-.14), Y(-1.7), 7, 'rgba(255,220,130,.7)', .45) }
    },
  };
  const r2 = k => KX * k;
  const UHEAD = {
    /* 星视兜帽：深靛的兜帽，额头上一只睁着的星眼 */
    starhood(s, t, B) {
      S('M-1.02 -.6L-1.5 -1.3 -.58 -1Z', s.c1, 1.2); S(HOOD, s.c1, 1.3); inside(HOOD, () => { if (FINE) hoodLight(); else dark(-1.5, -1.5, .7, 2.6, .18); spark(X(-.62), Y(-.3), 1.6, '#dff8ff'); spark(X(-.86), Y(.4), 1.2, s.c4); spark(X(-.2), Y(-1.12), 1.2, '#dff8ff') });
      T(HOODRIM, s.c3, 1.5);
      S('M.02 -.92Q.36 -1.3 .78 -.9Q.4 -.62 .02 -.92Z', '#fff8e0', .9); const b = .6 + .4 * Math.sin(t * 2.4); ell(X(.4), Y(-.93), 1.7, 1.9, s.c4, .6); ell(X(.4), Y(-.93), .6, 1.1, INK, 0); glow(X(.4), Y(-.93), 7, 'rgba(120,220,255,.8)', .35 + .3 * b);
      for (const [x, y] of [[.4, -1.42], [.02, -1.24], [.8, -1.22]]) limb([X(x), Y(y), X(x + (x - .4) * .2), Y(y - .16)], .8, s.c3);
      fringe(B);
    },
    /* 观星皮盔：皮盔上推着一只黄铜观星镜，耳侧一颗星钉 */
    gazer(s, t) {
      S(CAP, s.c1, 1.3); inside(CAP, () => { if (FINE) capLight(); else dark(-1.3, -1.4, .62, 2, .18); T('M-.3 -1.06L-.2 -.5', 'rgba(0,0,0,.35)', .8) });
      S('M-1.05 -.12L-.58 -.38 -.54 .56 -.8 .7 -.98 .4Z', sh(s.c1, .86), 1.1); if (FINE) cheekLight(); spark(X(-.78), Y(.14), 1.7, s.c3);
      TI('M-1.02 -.5Q0 -.86 1.02 -.44', s.c2, 1.8);
      ell(X(.42), Y(-.76), r2(.36), r2(.34), s.c3, 1.2); if (FINE) curvedLight(X(.42), Y(-.76), r2(.36), r2(.34), true); ell(X(.42), Y(-.76), r2(.24), r2(.22), s.c4, .8); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(X(.36), Y(-.82), r2(.07), 0, TAU); c.fill(); glow(X(.42), Y(-.76), 6, 'rgba(120,220,255,.8)', .35 + .15 * Math.sin(t * 2));
      ell(X(-.22), Y(-.84), r2(.3), r2(.28), s.c3, 1.1); if (FINE) curvedLight(X(-.22), Y(-.84), r2(.3), r2(.28), true); ell(X(-.22), Y(-.84), r2(.19), r2(.17), s.c4, .7); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(X(-.27), Y(-.89), r2(.06), 0, TAU); c.fill();
    },
    /* 巨像头盔：一整块凿出来的石盔，眉沿一道青光，顶上长着晶刺 */
    golem(s, t) {
      const D = 'M-1.08 .4L-1.16 -.5 -.84 -1.14 -.14 -1.36 .62 -1.2 1.1 -.62 1.06 -.14 .52 -.42 .4 -.1 .26 -.44 -.56 -.38 -.5 .52Z';
      for (const [x, a, l, w] of [[-.5, -.5, .95, 2], [-.1, -.1, 1.3, 2.4], [.3, .35, .8, 1.8]]) { c.save(); c.translate(X(x), Y(-1.16)); c.rotate(a); shard(0, 0, w, l * KX, s.c3); c.restore() }
      S(D, s.c1, 1.3); inside(D, () => { if (FINE) warHelmLight(s); else dark(-1.3, -1.4, .62, 2.2, .2); poly([X(-.3), Y(-1.3), X(.3), Y(-1.2), X(.1), Y(-.7), X(-.4), Y(-.8)], 'rgba(255,255,255,.1)', 0); T('M-.84 -1.14L-.5 -.7 -.6 -.38M.62 -1.2L.5 -.8 .8 -.5', 'rgba(0,0,0,.45)', .9) });
      T(DOMERIM, INK, 3); T(DOMERIM, s.c3, 1.5); glow(X(.3), Y(-.4), 9, 'rgba(120,220,255,.8)', .4 + .15 * Math.sin(t * 2.2));
      S('M-.56 -.38L-.2 -.42 -.24 .3 -.5 .52Z', sh(s.c1, .86), 1);
    },
  };

  Object.assign(UHEAD, {
    /* 婴啼兜帽：兜帽顶上探出三只小蛇头，帽沿一半水蓝一半火红 */
    cryhood(s, t, B) {
      const A = s.th.a, Bc = s.th.b, w = Math.sin(t * 2.4) * .1; c.save(); c.translate(X(-.1), Y(-1.08)); snake(-.75 + w, 5.4, A, '#eafcff'); snake(.6 - w, 5.4, Bc, '#ffe9a0'); snake(-.06 + w * .5, 7.6, Bc, '#ffe9a0'); c.restore(); fr(X(0), Y(0), KX);
      S('M-1 -.66L-1.4 -1.2 -.62 -1Z', s.c1, 1.2); S(HOOD, s.c1, 1.3); inside(HOOD, () => { if (FINE) hoodLight(); else dark(-1.5, -1.5, .7, 2.6, .16) }); T('M1.08 -.1Q.5 -.78 -.26 -.5', Bc, 1.6); T('M-.26 -.5Q-.62 .1 -.5 .96', A, 1.6); gem(X(.4), Y(-.82), 1.5, 2, '#7fd0ff', .6); fringe(B);
    },
    /* 凶泽皮盔：鱼鳞纹的皮盔，顶上一道水青的鳍 */
    marshcap(s, t) {
      const A = s.th.a; S('M-.9 -.9Q-.7 -1.9 .1 -1.86Q.2 -1.5 .5 -1.5Q.5 -1.2 .8 -1.1L.6 -.8Z', mix(A, '#ffffff', .2), 1.1); T('M-.5 -1.1L-.3 -1.7M0 -1.1L.1 -1.6M.4 -1L.46 -1.4', dk(A, .7), .8);
      S(CAP, s.c1, 1.3); inside(CAP, () => { if (FINE) capLight(); else dark(-1.3, -1.4, .62, 2, .18); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = .7; for (let j = 0; j < 3; j++) for (let i = -3; i < 4; i++) { c.beginPath(); c.arc(X(i * .34 + (j % 2 ? .17 : 0)), Y(-1.14 + j * .26), KX * .17, .15, PI - .15); c.stroke() } });
      S('M-1.05 -.12L-.58 -.38 -.54 .56 -.8 .7 -.98 .4Z', sh(s.c1, .86), 1.1); if (FINE) cheekLight(); TI('M-1.02 -.5Q0 -.86 1.02 -.44', s.c2, 1.6); gem(X(.4), Y(-.64), 1.6, 2.1, '#7fd0ff', .6); ell(X(-.78), Y(.14), 1.3, 1.3, s.th.b, .7);
    },
    /* 九首头盔：盔顶昂着三只蛇头（另外六只你得自己想），眉沿一道朱红 */
    ninehelm(s, t) {
      const A = s.th.a, Bc = s.th.b, w = Math.sin(t * 2.4) * .08; c.save(); c.translate(X(-.1), Y(-1.1)); snake(-.8 + w, 6.4, A, '#eafcff'); snake(.72 - w, 6.4, Bc, '#ffe9a0'); snake(-.04 + w * .5, 9.4, mix(A, '#ffffff', .2), '#ffe9a0'); c.restore(); fr(X(0), Y(0), KX);
      S(DOME, s.c1, 1.3); inside(DOME, () => { if (FINE) crownLight(); else dark(-1.3, -1.4, .62, 2.2, .18); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.4; c.beginPath(); c.arc(X(-.05), Y(-.1), KX * .9, PI * 1.22, PI * 1.56); c.stroke() });
      T(DOMERIM, INK, 2.8); T(DOMERIM, Bc, 1.4); S('M-.56 -.4L-.22 -.42 -.26 .26 -.5 .5Z', sh(s.c1, .9), 1); gem(X(.4), Y(-.66), 1.5, 2, '#7fd0ff', .6);
    },
  });
