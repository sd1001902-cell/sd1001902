  /* ================= 兵器（画在手上，尖朝上；g：劈的时候是刀光，施法的时候是蓄的光，弓是拉开了多少） ================= */
  const GLOWC = ['120,200,255', '255,200,110', '200,140,255', '140,230,170'];
  const wglow = s => s.bi === 4 ? GLOWC[1] : s.bi === 5 ? GLOWC[2] : s.bi === 6 ? GLOWC[3] : GLOWC[0];
  /* 通用兵器。样子 e（0 旧的，1–5 跟五个档次的名字对着：铁剑 / 阔剑 / 骑士剑 / 钢剑 / 星纹剑……，更高的档次轮着用这五种样子）；
     刃的颜色 c1 / c2、护手和箍 c3、柄 wd 都跟图标一套；rich = 蓝装或五档以上的绿装：多一粒星骸、带光 */
  /* 装备近看时的画笔。明暗只铺在原色块内，保留墨边、旧损、纹饰和动效。
     以下全部使用武器局部坐标，不挪动造型，也不改变 fr 设置。 */
  const heldShade = 'rgba(32,20,36,.34)', heldIce = 'rgba(240,252,255,.62)', heldWarm = 'rgba(255,228,176,.46)';
  function heldRod(top, end) {
    // 两条断开的顺纹，握处压暗
    poly([.12,top, .92,top, .92,end, -.4,end, .35,5, .08,3, .4,-5], heldShade, 0);
    poly([-.84,top+.6, -.08,top+.3, -.15,top+4, -.48,top+5, -.24,top+5, -.78,-2], heldWarm, 0);
    if (end > 10) poly([-.8,3, -.04,4.1, -.72,end-.5], heldWarm, 0);
  }
  function heldCut(w, top, base, bend = 0, worn = false) {
    // 斜向留白在主棱处错开，缺口和锈斑仍露出
    const h = base - top, mid = top + .35 * h, light = worn ? heldWarm : heldIce;
    poly([bend-w, top+.25*h, bend*.73,top+.12*h, bend*.52,mid, -.93*w,mid+.13*h], light, 0);
    poly([bend*.72,mid, w+.5*bend, mid-.11*h, w+.45*bend,mid+.01*h, bend*.5,mid+.13*h], light, 0);
    poly([-w, base, .06*w, base-.18*h, .1*w,base-.12*h, w,base-.26*h, w,base], heldShade, 0);
    poly([-.91*w, base-.21*h, -.9*w,mid+.19*h, -.25*w,mid+.12*h], light, 0);
  }
  function heldBar(w, top, bottom, wood = false) {
    const d = (bottom - top) * .23;
    poly([-w,top, w,top, w-d,top+d*.66, 0,top+d*.66, -w+d,top+d, -w+d,bottom-d, -w,bottom], wood ? heldWarm : heldIce, 0);
    poly([-w,bottom, -w+d,bottom-d, w-d,bottom-d, w-d,top+d, w,top, w,bottom], heldShade, 0);
    if (wood) poly([-.68*w,top+d*2, .35*w,top+1.5*d, -.12*w,top+2*d, .8*w,top+1.82*d, .04*w,top+2.3*d], heldShade, 0);
  }
  function heldOrb(x, y, rx, ry = rx, wood = false) {
    c.beginPath(); c.ellipse(x,y,rx*.89,ry*.89,0,-.8,2.53);
    c.bezierCurveTo(x+.15*rx,y+.76*ry,x+.89*rx,y-.08*ry,x+.62*rx,y-.64*ry);
    fs(heldShade,0);
    ell(x-.36*rx,y-.45*ry,.32*rx,.16*ry,wood ? heldWarm : heldIce,0,-.65);
    if (rx > 3) ell(x+.09*rx,y-.64*ry,.09*rx,.09*ry,heldIce,0);
  }
  function heldRing(y, r) {
    c.beginPath(); c.arc(0,y,r+.33,3.28,4.48); c.strokeStyle = heldIce; c.lineWidth = .73; c.stroke();
    c.beginPath(); c.arc(0,y,r-.29,-.2,1.27); c.strokeStyle = heldShade; c.stroke();
  }
  function heldStar(y, r) {
    const a = r*.24, p = r*.85;
    poly([0,y-p, 0,y, -p,y, -a,y-a], heldIce, 0);
    poly([0,y, p,y, a,y+a, 0,y+p], heldShade, 0);
  }
  function heldArc(h, x, y, east = false) {
    // 沿原弧双面收笔。两端留出反曲和包边。
    const k = h/17.5;
    for (const sg of [-1,1]) {
      c.beginPath();
      if (east) {
        c.moveTo(-3*k,sg*h);
        c.quadraticCurveTo(-k+.65,sg*15*k,2.5*k+.72,sg*11*k);
        c.quadraticCurveTo(6.5*k+1,sg*5*k,3.7,0);
        c.lineTo(3.08,0);
        c.quadraticCurveTo(6.5*k-.19,sg*5*k,2.5*k-.54,sg*11*k);
        c.quadraticCurveTo(-k-.65,sg*15*k,-3*k,sg*h);
      } else {
        c.moveTo(-1.5,sg*h);
        c.quadraticCurveTo(x+1.52,sg*y,4.43,0);
        c.lineTo(3.66,0);
        c.quadraticCurveTo(x-.9,sg*y,-1.5,sg*h);
      }
      fs(sg < 0 ? heldWarm : heldShade,0);
    }
  }
  function heldMark(col, lw) {
    c.strokeStyle = col; c.lineWidth = lw; c.stroke();
  }
  function heldShield(s) {
    const e = s.se, plain = !s.u && !(s.th && s.q >= 2);
    if (s.u === 'golemblade') {
      poly([-6,-7.7, -1,-9.7, 5.5,-8.1, -1,-7.6, -2.2,-3.7],heldIce,0);
      poly([5.9,-7, 6.7,.5, 1.85,9.5, -4.6,6.2, 1.6,6.1, 4.6,1.1, 3.2,-2.9],heldShade,0);
    } else if (s.off === 'kite' && ((plain && e > 0) || s.u === 'r4_sword')) {
      c.beginPath(); c.moveTo(-5.7,-7.9); c.quadraticCurveTo(-1,-9.45,5.6,-7.9);
      c.lineTo(2,-7.38); c.lineTo(-4.48,-6.86); c.lineTo(-5.37,-.7); fs(heldIce,0);
      c.beginPath(); c.moveTo(5.65,-7.8); c.quadraticCurveTo(6,2.4,0,9.15);
      c.lineTo(-2.8,5.1); c.lineTo(0,6.87); c.quadraticCurveTo(3.8,2.5,5.65,-7.8); fs(heldShade,0);
      if (plain && e === 1) heldOrb(0,-1,2,2.2);
      if (plain && e >= 3) heldStar(0,5);
    } else {
      const r = s.u === 'tg3_mace' ? 6.14 : plain && e <= 0 ? 6.5 : 7.23;
      c.beginPath(); c.ellipse(0,0,r,r*1.13,0,-.7,2.38);
      c.bezierCurveTo(.1*r,.78*r,.93*r,.11*r,.76*r,-.72*r); fs(heldShade,0);
      c.beginPath(); c.ellipse(0,0,r-.32,r*1.13-.32,0,3.31,4.39); heldMark(heldWarm,1.06);
      c.beginPath(); c.ellipse(0,0,r-.32,r*1.13-.32,0,4.52,4.73); heldMark(heldIce,.92);
      if (plain && (s.off === 'sun' || s.off === 'kite' || (e > 0 && e <= 2))) heldOrb(0,0,2.2,2.4);
      if (s.u === 'b_y8_mace' || s.u === 'b_y8_sword' || s.u === 'tg3_sword' || s.u === 'l3_mace') heldOrb(0,0,2.2,2.4);
      if (s.u === 'b_z9_mace' || s.u === 'b_z9_sword') heldOrb(0,1,2,2.2);
      if (s.u === 'q7_mace') heldOrb(0,2.4,1.4);
      if (s.u === 'q1_mace') poly([-1.06,-8.32,.45,-5.05,-.72,-2.11,-.39,-5.28],heldWarm,0);
      if (s.u === 'sealmace') heldWrap(0,7.92);
      if (plain && e <= 1) {
        for (const x of [-4.65,4.65]) {
          ell(x,-2.6,.66,.73,heldShade,0);
          ell(x-.18,-2.86,.39,.4,heldWarm,0);
        }
      }
    }
  }
  function heldMask() {
    // 在兽首原有轮廓内划出颊面和下颚，留出眼睛及原本的齿纹
    c.save(); c.clip();
    poly([-6,-.7, -4.4,-4.8, 1,-5.3, -3.9,-3.1, -4.1,-1.3],heldWarm,0);
    poly([-6,1.1, -2,3, -2.7,.85, 1,2.3, 6.9,1.5, 8,4.8, -2.1,6.3],heldShade,0);
    c.restore();
  }
  function heldFang(bend) {
    c.save(); c.clip(); heldCut(1.7,-16,-3,bend); c.restore();
  }
  function heldHorn(l, w, bend) {
    c.beginPath(); c.moveTo(-.74*w,-.04*l);
    c.quadraticCurveTo(-.9*w+.3*bend,-.57*l,bend,-l);
    c.quadraticCurveTo(.25*bend,-.57*l,-.45*w,-.32*l);
    fs(heldWarm,0);
    c.beginPath(); c.moveTo(.79*w,-.04*l);
    c.quadraticCurveTo(.65*w+.5*bend,-.52*l,bend,-l);
    c.quadraticCurveTo(.5*bend,-.54*l,-.18*w,-.04*l);
    fs(heldShade,0);
  }
  // 随原羽毛一起摆动，笔触不越过羽缘
  function heldPlume(x, y, angle, l, w, color, tip) {
    feather(x,y,angle,l,w,color,tip);
    if (!FINE || l < 7.4) return;
    c.save(); c.translate(x,y); c.rotate(angle);
    poly([-.04*w,-.25*l,-.39*w,-.54*l,-.31*w,-.64*l,-.04*w,-.47*l],heldIce,0);
    poly([.07*w,-.14*l,.04*w,-.67*l,.34*w,-.51*l],heldShade,0);
    c.restore();
  }
  function heldWrap(x, h) {
    poly([x-.94,-h, x-.02,-h, x-.84,h], heldWarm,0);
    poly([x+.92,-h, x+.9,h, x-.79,h, x+.26,h-.8],heldShade,0);
  }
  function heldSnake(angle, l, col, eye) {
    snake(angle,l,col,eye);
    if (!FINE) return;
    c.save(); c.rotate(angle);
    poly([-1.55,-l+.12,-1.2,-l-2.05,.03,-l-3.5,-.73,-l-1.9],heldIce,0);
    poly([1.37,-l-1.88,1.6,-l+.08,-.68,-l+.08,.83,-l-.58],heldShade,0);
    c.restore();
  }
  const WP = {
    sword(s, t, g) {
      const e = s.se, c3 = s.c3, tip = [-22.5, -26, -25.5, -31, -29.5, -31][e], hw = [1.5, 1.7, 2.8, 1.8, 2.4, 2.1][e];
      if (e <= 0) { poly([-1.5, -3, -1.5, -19, -.3, tip, 1.5, -19.5, 1.5, -13, .5, -12, 1.5, -11, 1.5, -3], '#a8a59c', 1.1); ell(-.5, -8, .9, 1.3, 'rgba(130,74,34,.55)', 0) }
      else { poly([-hw, -3, -hw, tip + 4.5, 0, tip, hw, tip + 4.5, hw, -3], s.c1, 0); poly([0, -3, 0, tip, hw, tip + 4.5, hw, -3], s.c2, 0); poly([-hw, -3, -hw, tip + 4.5, 0, tip, hw, tip + 4.5, hw, -3], null, 1.1) }
      if (FINE) heldCut(e ? hw-.48 : .74, tip+4.8, -3.65, 0, !e);
      if (e === 2) { lineC(-1.1, -4.5, -1.1, tip + 6, 'rgba(0,0,0,.4)', .6); lineC(1.1, -4.5, 1.1, tip + 6, 'rgba(0,0,0,.4)', .6) } else if (e >= 3) lineC(0, -4.5, 0, tip + 5, e >= 5 ? 'rgba(' + wglow(s) + ',.95)' : 'rgba(0,0,0,.45)', e >= 5 ? 1.1 : .6);
      if (e >= 5) { spark(0, -11, 1.9, '#eafcff'); spark(0, -20, 1.5, '#eafcff') }
      if (e <= 0) poly([-3.2, -3.6, 3.2, -3.6, 3, -1.6, -3, -1.6], '#6a5a48', 1); else if (e === 3 || e === 5) poly([-7, -2.4, -6.3, -4.3, 6.3, -4.3, 7, -2.4, 4.4, -1.3, -4.4, -1.3], c3, 1.1); else if (e === 4) poly([-6.4, -5.4, -3.4, -4.2, 3.4, -4.2, 6.4, -5.4, 4.8, -1.2, -4.8, -1.2], c3, 1.1); else poly([-4.6 - e * .5, -3.7, 4.6 + e * .5, -3.7, 4 + e * .3, -1.3, -4 - e * .3, -1.3], c3, 1.1);
      limb([0, -1, 0, 4.5], 2, s.wd); if (FINE) poly([-.77,-.88, .81,-.22, .78,.53, -.78,-.24],heldWarm,0); if (e >= 1) ell(0, 5.6, 1.9, 1.9, c3, 1);
      if (FINE) { heldBar([2.6,4.1,4.5,5.6,4.6,5.6][e],e >= 3 ? -3.82 : -3.29,-1.94,!e); if (e) heldOrb(0,5.6,1.9) }
      if (s.rich) gem(0, -2.7, 1.3, 1.6, '#7fd0ff', .5);
      if (e >= 5 || s.rich) glow(0, -17, 12, 'rgba(' + wglow(s) + ',.6)', (e >= 5 ? .45 : .2) + g * .5);
    },
    dao(s, t, g) {
      const e = s.se, c3 = s.c3, k = [.78, .88, .92, 1.04, .98, 1.04][e], wd = e === 2 ? 1.55 : e === 4 ? 1.25 : 1;
      c.beginPath(); c.moveTo(-1.6, -3); c.lineTo(-1.6, -22 * k); c.quadraticCurveTo(-1, -29 * k, 3.8 * wd, -30 * k); c.quadraticCurveTo(2.6 * wd, -22 * k, 2.4 * wd, -3); c.closePath(); fs(e <= 0 ? '#a8a59c' : s.c1, 1.1);
      if (e <= 0) { ell(.4, -9, 1, 1.4, 'rgba(130,74,34,.55)', 0); poly([2.4, -14, 1.5, -13, 2.4, -12], INK, 0) }
      else { c.beginPath(); c.moveTo(.9 * wd, -4); c.quadraticCurveTo(1.2 * wd, -20 * k, 3.4 * wd, -29 * k); c.strokeStyle = s.c2; c.lineWidth = 1.5; c.stroke(); lineC(-.5, -4, -.3, -23 * k, e >= 5 ? 'rgba(' + wglow(s) + ',.95)' : 'rgba(0,0,0,.4)', e >= 5 ? 1.1 : .6) }
      if (FINE) {
        poly([-1,-17*k, 1.08*wd,-23*k, 2.37*wd,-26*k, 1.94*wd,-20*k, -1,-13*k], e ? heldIce : heldWarm,0);
        poly([-.97,-11*k, .47,-15*k, -.8,-6.2], heldIce,0);
        poly([-.99,-4, .94*wd,-6.5, 1.87*wd,-12*k, 1.87*wd,-4], heldShade,0);
      }
      if (e >= 5) { spark(.4, -11, 1.9, '#eafcff'); spark(.8, -20, 1.5, '#eafcff') }
      poly(e >= 3 ? [-4.4, -3.8, 5, -3.8, 4.4, -1.4, -3.8, -1.4] : [-3.6, -3.6, 4.2, -3.6, 4.2, -1.6, -3.6, -1.6], e <= 0 ? '#6a5a48' : c3, 1);
      limb([0, -1.4, 0, 4.4], 2, e <= 0 ? '#6a5a44' : s.wd); if (FINE) poly([-.77,-.88, .81,-.22, .78,.53, -.78,-.24],heldWarm,0);
      if (FINE) heldBar(e >= 3 ? 3.65 : 3.1, -3.23, -1.94,!e);
      if (e >= 3) { c.beginPath(); c.arc(0, 7, 2.3, 0, TAU); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = c3; c.lineWidth = 1.2; c.stroke(); limb([0, 9, -1.5 + Math.sin(t * 3) * 1.2, e >= 4 ? 16 : 14], 1.4, RED) } else if (e >= 1) ell(0, 5.4, 1.7, 1.7, c3, .9);
      if (s.rich) gem(.3, -2.6, 1.3, 1.6, '#7fd0ff', .5);
      if (e >= 5 || s.rich) glow(1, -18, 12, 'rgba(' + wglow(s) + ',.6)', (e >= 5 ? .45 : .2) + g * .5);
    },
    /* 西陆的槌：旧木槌 → 木槌 → 铁槌 → 战槌（一头带喙）→ 钉槌（一颗带钉的球）→ 星纹槌 */
    hammer(s, t, g) {
      const e = s.se, c3 = s.c3, gold = s.e >= 4;
      limb([0, 7, 0, -21], 2, e <= 0 ? '#7a6248' : s.wd); if (FINE) heldRod(-20, 7);
      if (e <= 1) { poly([-5.6, -28.4, 5.6, -28.4, 5.6, -20.5, -5.6, -20.5], e ? '#9a7a54' : '#8a6e50', 1.2); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, -27.8, 5, 6.8); if (FINE) heldBar(5,-27.8,-21.1,true); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = .7; for (const y of [-26, -23.4]) { c.beginPath(); c.moveTo(-5, y); c.lineTo(5, y); c.stroke() } if (e) for (const x of [-3.4, 3.4]) lineC(x, -28.4, x, -20.5, INK, .9); else poly([1.5, -28.4, 3.2, -26.6, 2.4, -28.4], INK, 0) }
      else if (e === 4) { for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8, cx = Math.cos(a) * 4.6, cy = -25 + Math.sin(a) * 4.6; poly([cx - Math.sin(a) * 1.4, cy + Math.cos(a) * 1.4, cx + Math.cos(a) * 3.6, cy + Math.sin(a) * 3.6, cx + Math.sin(a) * 1.4, cy - Math.cos(a) * 1.4], s.c1, .9) } ell(0, -25, 5.2, 5.2, mix(s.c1, s.c2, .6), 1.2); if (FINE) heldOrb(0,-25,5.1); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(-1.5, -26.6, 1.8, 0, TAU); c.fill(); if (gold) { c.beginPath(); c.arc(0, -25, 3, 0, TAU); c.strokeStyle = c3; c.lineWidth = 1; c.stroke() } }
      else {
        if (e === 3) poly([6.4, -27.2, 11, -24.8, 6.4, -22.4], s.c1, 1.1);
        poly([-6.4, -29, 6.4, -29, 6.4, -20.5, -6.4, -20.5], s.c1, 0); c.fillStyle = s.c2; c.fillRect(0, -29, 6.4, 8.5); poly([-6.4, -29, 6.4, -29, 6.4, -20.5, -6.4, -20.5], null, 1.2);
        if (FINE) heldBar(5.8,-28.4,-21.1);
        lineC(-3.6, -29, -3.6, -20.5, INK, .8); if (e !== 3) lineC(3.6, -29, 3.6, -20.5, INK, .8); for (const x of [-5, 0]) ell(x, -24.8, .7, .7, '#f4f8fc', 0);
        if (gold) lineC(-6.4, -24.8, e === 3 ? 6.4 : 6.4, -24.8, c3, 1.3);
        if (e >= 5) { spark(0, -24.8, 3.2, '#eafcff'); glow(0, -24.8, 13, 'rgba(' + wglow(s) + ',.7)', .5 + g * .5) }
      }
      if (s.rich) { gem(0, -24.8, 1.9, 2.5, '#7fd0ff', .6); if (e < 5) glow(0, -24.8, 11, 'rgba(' + wglow(s) + ',.7)', .3 + g * .5) }
      poly([-1.6, -18.6, 1.6, -18.6, 1.6, -17, -1.6, -17], gold ? c3 : '#4e3a28', .8); ell(0, 8.4, 1.8, 1.8, gold ? c3 : '#4e3a28', .9);
      if (FINE) heldOrb(0,8.4,1.8);
    },
    /* 东土的槌：瓜锤。木疙瘩 → 箍铁 → 铁瓜 → 挂穗带尖 → 狼牙钉 → 星纹 */
    gua(s, t, g) {
      const e = s.se, c3 = s.c3, gold = s.e >= 4, col = e <= 1 ? (e ? '#9a7a54' : '#8a6e50') : s.c1;
      limb([0, 9, 0, -20], 2, e <= 1 ? '#7a6248' : e >= 5 ? s.wd : '#7a2018'); if (FINE) heldRod(-19, 9);
      if (e >= 3) limb([0, -18.6, -2 + Math.sin(t * 3) * 1.2, -11.5], 1.5, RED);
      if (e >= 3) poly([-1.3, -30.4, 0, -34.5, 1.3, -30.4], s.c1, .9);
      if (e === 4) for (let i = 0; i < 6; i++) { const a = -PI / 2 + (i - 2.5) * .62, cx = Math.cos(a) * 5.2, cy = -25 + Math.sin(a) * 5.8; if (Math.abs(i - 2.5) < .6) continue; poly([cx - Math.sin(a) * 1.3, cy + Math.cos(a) * 1.3, cx + Math.cos(a) * 3, cy + Math.sin(a) * 3, cx + Math.sin(a) * 1.3, cy - Math.cos(a) * 1.3], s.c1, .8) }
      ell(0, -25, e <= 1 ? 4.6 : 5.2, e <= 1 ? 4.8 : 5.8, e === 4 ? mix(s.c1, s.c2, .6) : col, 1.2);
      if (FINE) heldOrb(0,-25,e <= 1 ? 4.6 : 5.2,e <= 1 ? 4.8 : 5.8,e <= 1);
      if (e <= 1) { c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = .7; c.beginPath(); c.arc(-1, -25, 2.2, 0, PI * 1.4); c.stroke(); if (e) lineC(-4.4, -24.4, 4.4, -24.4, INK, 1) }
      else { c.strokeStyle = 'rgba(0,0,0,.32)'; c.lineWidth = .8; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(0, -25, 3, 5.6, 0, k < 0 ? PI * .5 : -PI * .5, k < 0 ? PI * 1.5 : PI * .5); c.stroke() } lineC(0, -30.6, 0, -19.4, 'rgba(0,0,0,.32)', .8); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(-2, -27.4, 1.4, 2, -.4, 0, TAU); c.fill(); lineC(-3.4, -19.6, 3.4, -19.6, gold ? c3 : '#4e3a28', 1.4) }
      if (e >= 5) { spark(0, -25, 3, '#eafcff'); glow(0, -25, 13, 'rgba(' + wglow(s) + ',.7)', .5 + g * .5) }
      if (s.rich) { gem(0, -25, 1.9, 2.5, '#7fd0ff', .6); if (e < 5) glow(0, -25, 11, 'rgba(' + wglow(s) + ',.7)', .3 + g * .5) }
      ell(0, 10.2, 1.7, 1.7, gold ? c3 : '#4e3a28', .9);
      if (FINE) heldOrb(0,10.2,1.7);
    },
    /* 西陆法师的杖：旧木棍 → 木杖（卷头带片叶）→ 橡木杖（一个木瘤）→ 骨杖 → 符文杖（金环里一粒紫晶）→ 星纹杖（金托上悬一颗星） */
    staff(s, t, g) {
      const e = s.se, gold = s.e >= 4, gd = gold ? '#f2c452' : '#8a96a4', gc = e === 4 ? 'rgba(190,140,250,.9)' : 'rgba(120,200,255,.9)';
      if (e <= 0) { c.beginPath(); c.moveTo(0, 15); c.quadraticCurveTo(1.4, 0, -.4, -12); c.quadraticCurveTo(-1, -20, 1.6, -25); c.quadraticCurveTo(4.6, -27.6, 3.4, -23.4); c.strokeStyle = INK; c.lineWidth = 4.2; c.lineCap = 'round'; c.stroke(); c.strokeStyle = '#7a6248'; c.lineWidth = 2; c.stroke(); if (FINE) heldMark(heldWarm,.68); ell(.4, -6, 1.1, .9, '#5a4632', .6); if (g > 0) glow(2, -25, 5 + g * 8, gc, g * .8); return }
      limb([0, 15, 0, -21], 2, s.wd); if (FINE) heldRod(-20, 15); if (s.e >= 3) poly([-1.7, -3, 1.7, -3, 1.7, -1.2, -1.7, -1.2], gold ? '#f2c452' : '#4e3a28', .8);
      if (e === 1) { c.beginPath(); c.moveTo(0, -20); c.quadraticCurveTo(-.6, -27.6, 3.4, -28); c.quadraticCurveTo(7, -27.4, 5.8, -23.6); c.quadraticCurveTo(4.6, -21.6, 2.8, -23.4); c.strokeStyle = INK; c.lineWidth = 4.2; c.lineCap = 'round'; c.stroke(); c.strokeStyle = s.wd; c.lineWidth = 2; c.stroke(); if (FINE) heldMark(heldWarm,.68); poly([-1, -17.6, -4.6, -19.4, -2.8, -15.8], '#6fae4a', .7); if (g > 0) glow(3, -25, 5 + g * 9, gc, g * .8) }
      else if (e === 2) { poly([1.6, -27.6, 5.6, -30.4, 4, -26], '#6fae4a', .7); poly([-1.6, -27.6, -5.6, -30.4, -4, -26], '#5a9a3e', .7); ell(0, -24.4, 4.2, 3.8, s.wd, 1.2); if (FINE) heldOrb(0,-24.4,4.2,3.8,true); c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(-1.3, -25.6, 1.5, 1.2, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = .7; c.beginPath(); c.arc(.4, -24, 1.8, .2, PI * 1.3); c.stroke(); if (g > 0) glow(0, -24.4, 6 + g * 9, gc, g * .8) }
      else if (e === 3) { for (const y of [-6, 4]) ell(0, y, 1.7, 1.1, BONE, .8); fr(0, -24, 1); S('M-4.2 0C-5.6 -1.2 -4.2 -3.2 -2.9 -2.3C-3.2 -4 -1 -4.5 -.7 -2.8L.7 -2.8C1 -4.5 3.2 -4 2.9 -2.3C4.2 -3.2 5.6 -1.2 4.2 0C5.6 1.2 4.2 3.2 2.9 2.3L-2.9 2.3C-4.2 3.2 -5.6 1.2 -4.2 0Z', BONE, 1.1); if (FINE) heldBar(3.65,-25.96,-22.14); lineC(-1.4, -25.2, -1.4, -22.6, 'rgba(0,0,0,.4)', .7); lineC(1.4, -25.2, 1.4, -22.6, 'rgba(0,0,0,.4)', .7); glow(0, -24, 5 + g * 9, gc, .2 + g * .7) }
      else if (e === 4) { poly([-3, -21, 3, -21, 3, -19.4, -3, -19.4], gd, .8); glow(0, -26, 8 + g * 9, gc, .5 + g * .5); c.beginPath(); c.arc(0, -26, 4.7, 0, TAU); c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = gd; c.lineWidth = 1.6; c.stroke(); gem(0, -26, 2, 3, '#c09af8', .8); lineC(-.5, -27.6, -.5, -25, 'rgba(255,255,255,.7)', .6); for (const y of [-14, -8]) lineC(-.9, y - .9, .9, y + .9, '#c09af8', .9) }
      else { poly([-3.6, -19.6, -5, -25.4, 0, -22.6, 5, -25.4, 3.6, -19.6], gd, 1); const by = -29.6 + Math.sin(t * 2.4) * .8; glow(0, by, 10 + g * 10, gc, .5 + g * .5); poly([0, by - 5.6, 1.5, by - 1.5, 5.6, by, 1.5, by + 1.5, 0, by + 5.6, -1.5, by + 1.5, -5.6, by, -1.5, by - 1.5], '#b4ecff', 1); spark(0, by, 2.6, '#f4fcff'); for (let i = 0; i < 2; i++) { const a = t * 2 + i * PI; ell(Math.cos(a) * 7.5, by + Math.sin(a) * 2.4, 1, 1, '#fff', .4) } }
      if (FINE) { if (e === 4) heldRing(-26,4.7); else if (e >= 5) heldStar(-29.6 + Math.sin(t * 2.4) * .8,5.6) }
      if (s.rich && e < 5) { gem(0, -10, 1.4, 1.9, '#7fd0ff', .5); if (e !== 4) glow(0, e === 1 ? -25 : -24.4, 9, gc, .3) }
    },
    /* 西陆牧师的日轮杖：木十字 → 木轮 → 铜轮短芒 → 骨白八芒 → 金日轮 → 双环长芒 */
    sunstaff(s, t, g) {
      const e = s.se, gold = s.e >= 4;
      limb([0, 15, 0, -21], 2, e <= 0 ? '#7a6248' : s.wd); if (FINE) heldRod(-20, 15); if (s.e >= 3) poly([-1.7, -3, 1.7, -3, 1.7, -1.2, -1.7, -1.2], gold ? '#f2c452' : '#4e3a28', .8);
      if (e <= 0) { limb([-3.6, -22, 3.6, -22], 1.8, '#7a6248'); limb([0, -21, 0, -27], 1.8, '#7a6248'); if (FINE) heldBar(3.22,-22.72,-21.26,true); if (g > 0) glow(0, -23, 5 + g * 8, 'rgba(255,220,130,.9)', g * .8); return }
      const n = e === 1 ? 0 : e === 2 ? 4 : 8, r0 = e >= 4 ? 5.4 : 4.6, r1 = e >= 5 ? 9.4 : e === 4 ? 7.4 : 6.5;
      if (e >= 5) { c.beginPath(); c.arc(0, -26, 7.4, 0, TAU); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(); c.strokeStyle = '#ffd870'; c.lineWidth = 1.1; c.stroke() }
      for (let i = 0; i < n; i++) { const a = i * TAU / n + t * .5; limb([Math.cos(a) * r0, -26 + Math.sin(a) * r0, Math.cos(a) * r1, -26 + Math.sin(a) * r1], 1.1, e >= 4 ? '#ffd870' : e === 3 ? BONE : '#c8a04a') }
      if (e === 1) { ell(0, -26, 4.4, 4.4, s.wd, 1.1); ell(0, -26, 2.2, 2.2, dk(s.wd, .7), .8) }
      else { ell(0, -26, e >= 4 ? 4.4 : 3.8, e >= 4 ? 4.4 : 3.8, e >= 4 ? '#fff2c0' : e === 3 ? BONE : '#d8b060', 1.1); if (e === 4) gem(0, -26, 1.5, 2.1, '#c09af8', .6); else if (e >= 5) spark(0, -26, 2.8, '#b4ecff') }
      if (FINE) heldOrb(0,-26,e >= 4 || e === 1 ? 4.4 : 3.8);
      if (s.rich && e < 5) gem(0, -10, 1.4, 1.9, '#7fd0ff', .5);
      if (e >= 2) glow(0, -26, (e >= 4 ? 9 : 6) + g * 10, 'rgba(255,220,130,.9)', (e >= 4 ? .45 : .25) + g * .55); else if (g > 0) glow(0, -26, 5 + g * 8, 'rgba(255,220,130,.9)', g * .8);
    },
    /* 东土巫祝的铃杖：棍头拴一只铃 → 小环两铃 → 铜环三铃 → 骨环缀珠 → 朱白飘带嵌紫晶 → 金环悬星 */
    bell(s, t, g) {
      const e = s.se, ring = e >= 4 ? '#f2c452' : e === 3 ? BONE : e >= 2 ? '#c8a04a' : '#a08a5a';
      limb([0, 14, 0, -20], 1.8, e <= 0 ? '#7a6248' : s.wd); if (FINE) heldRod(-19, 14);
      if (e <= 0) { const w = Math.sin(t * 5) * .6; limb([0, -20, 2.4 + w, -17], .8, RED); ell(2.6 + w, -15.4, 1.7, 2, '#c8a04a', .8); if (FINE) heldOrb(2.6+w,-15.4,1.7,2); if (g > 0) glow(0, -20, 5 + g * 8, 'rgba(255,170,90,.9)', g); return }
      if (e >= 4) for (const sg of [-1, 1]) { const w = Math.sin(t * 2.4 + sg) * 1.2; c.beginPath(); c.moveTo(0, -29.6); c.quadraticCurveTo(sg * 4 + w, -36, sg * 2 + w, -40); c.quadraticCurveTo(sg * 1 + w, -35, 0, -29.6); c.closePath(); fs(sg < 0 ? '#c8321f' : '#f4ecd8', .9) }
      const R = e === 1 ? 3.4 : 4.6; c.beginPath(); c.arc(0, -25 + (4.6 - R), R, 0, TAU); c.strokeStyle = INK; c.lineWidth = 3.2; c.stroke(); c.strokeStyle = ring; c.lineWidth = 1.5; c.stroke();
      if (FINE) heldRing(-25 + (4.6-R),R);
      for (const [bx, by] of e === 1 ? [[-3.4, -22.6], [3.4, -22.6]] : [[-4.6, -23], [4.6, -23], [0, -20.2]]) { const w = Math.sin(t * 5 + bx) * .6; ell(bx + w, by + 1.4, 1.5, 1.8, e >= 4 ? '#ffe070' : '#e0b030', .8); if (FINE) heldOrb(bx+w,by+1.4,1.5,1.8) }
      if (e === 3) for (const a of [-2.4, -1.57, -.74]) ell(Math.cos(a) * 4.6, -25 + Math.sin(a) * 4.6, 1.1, 1.1, '#f4ecd8', .6);
      if (e === 4) gem(0, -25, 1.6, 2.3, '#c09af8', .7); else if (e >= 5) spark(0, -25, 3, '#b4ecff');
      if (s.rich && e < 5) gem(0, -10, 1.4, 1.9, '#7fd0ff', .5);
      if (e >= 4) glow(0, -25, 7 + g * 9, e >= 5 ? 'rgba(140,210,255,.9)' : 'rgba(255,190,100,.9)', .4 + g * .6); else if (g > 0) glow(0, -25, 7 + g * 9, 'rgba(255,170,90,.9)', g);
    },
    /* 东土方士的拂尘：稀稀几根 → 短柄 → 青钮七缕 → 骨柄套环 → 紫晶钮长缕挂穗 → 金柄流光 */
    fuchen(s, t, g) {
      const e = s.se, n = e <= 0 ? 4 : e === 1 ? 5 : e >= 5 ? 9 : 7, L = e >= 4 ? 1.22 : e <= 1 ? .8 : 1;
      limb([0, 13, 0, -20], 1.7, e <= 0 ? '#7a6248' : e === 3 ? BONE : s.wd); if (FINE) heldRod(-19, 13);
      if (e >= 4) limb([0, 13, -1.4 + Math.sin(t * 3), 19], 1.3, RED);
      if (e === 3) for (const y of [-12, -5]) ell(0, y, 1.6, 1, BONE, .8);
      ell(0, -21, 2.2, 2.2, e >= 5 ? '#b4ecff' : e === 4 ? '#c09af8' : e >= 2 ? '#7fb8a8' : '#8a7a5e', 1); c.lineCap = 'round';
      if (FINE) heldOrb(0,-21,2.2);
      for (let i = 0; i < n; i++) { const a = -1.9 + i * .22 * 7 / n + Math.sin(t * 2.2 + i) * .08; c.beginPath(); c.moveTo(0, -22); c.quadraticCurveTo(Math.cos(a) * 9 - 2, -26 + Math.sin(a) * 4, (-6 - i * .9 * 7 / n) * L + Math.sin(t * 2.4 + i * .7) * 1.4, -22 + (11 + i * .5) * L); c.strokeStyle = e <= 0 ? (i % 2 ? '#b8b0a0' : '#9a9282') : e >= 5 ? (i % 2 ? '#f4fcff' : '#b4ecff') : i % 2 ? '#f4f0e6' : '#d8d2c2'; if (FINE && (!i || i === n-1)) c.strokeStyle = i ? (e <= 0 ? '#d1c5ad' : '#fffdf5') : (e <= 0 ? '#756757' : e >= 5 ? '#7bbad8' : '#b59f83'); c.lineWidth = 1; c.stroke() }
      if (s.rich && e < 5) gem(0, -8, 1.4, 1.9, '#7fd0ff', .5);
      if (e >= 4) glow(0, -21, 7 + g * 9, e >= 5 ? 'rgba(140,210,255,.9)' : 'rgba(200,150,250,.9)', .4 + g * .6); else if (g > 0) glow(0, -21, 6 + g * 9, 'rgba(255,170,90,.9)', g);
    },
    bow(s, t, d) { bowOf(s, t, d, 0) }, jiaogong(s, t, d) { bowOf(s, t, d, 1) },
    /* 匕首：旧小刀 → 铁匕 → 弯匕 → 刺匕 → 钢匕（宽刃）→ 星纹匕 */
    dagger(s, t, g) {
      const e = s.se, c3 = s.c3;
      if (e <= 0) { poly([-1.3, -2.4, -1.3, -9.5, .2, -12.5, 1.3, -9, 1.3, -2.4], '#a8a59c', 1); ell(-.2, -6, .7, 1, 'rgba(130,74,34,.55)', 0) }
      else if (e === 2) { c.beginPath(); c.moveTo(-1.6, -2.4); c.quadraticCurveTo(-2.6, -10, 2, -16.5); c.quadraticCurveTo(2.7, -9, 1.6, -2.4); c.closePath(); fs(s.c1, 1); c.beginPath(); c.moveTo(.6, -3); c.quadraticCurveTo(1.4, -9, 1.6, -15); c.strokeStyle = s.c2; c.lineWidth = 1; c.stroke() }
      else { const P_ = e === 3 ? [1.1, -15, -19.5] : e === 4 ? [2.2, -9.5, -16.5] : [1.6, -11.5, -16]; poly([-P_[0], -2.4, -P_[0], P_[1], 0, P_[2], P_[0], P_[1], P_[0], -2.4], s.c1, 0); poly([0, -2.4, 0, P_[2], P_[0], P_[1], P_[0], -2.4], s.c2, 0); poly([-P_[0], -2.4, -P_[0], P_[1], 0, P_[2], P_[0], P_[1], P_[0], -2.4], null, 1) }
      if (FINE) heldCut([.91,1.16,1.14,.72,1.73,1.16][e],[-9,-11,-13,-15,-10,-11][e],-3.16,e === 2 ? .99 : 0,!e);
      if (e >= 5) { lineC(0, -4, 0, -13, 'rgba(' + wglow(s) + ',.95)', .9); spark(0, -9, 1.6, '#eafcff') }
      poly(e === 3 ? [-2.6, -3, 2.6, -3, 2.4, -1.4, -2.4, -1.4] : e <= 0 ? [-2.4, -3, 2.4, -3, 2.2, -1.6, -2.2, -1.6] : [-3.7, -3.2, 3.7, -3.2, 3.2, -1.3, -3.2, -1.3], e <= 0 ? '#6a6258' : c3, .9);
      limb([0, -1, 0, 3], 1.8, s.wd); if (FINE) poly([-.77,-.88, .81,-.22, .78,.53, -.78,-.24],heldWarm,0);
      if (FINE) heldBar(!e || e === 3 ? 1.83 : 2.75,-2.72,-1.92,!e);
      if (s.E && e >= 3) { c.beginPath(); c.arc(0, 4.8, 1.5, 0, TAU); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.strokeStyle = c3; c.lineWidth = .9; c.stroke() } else if (e >= 1) ell(0, 3.8, 1.2, 1.2, c3, .7);
      if (FINE && e >= 1 && !(s.E && e >= 3)) heldOrb(0,3.8,1.18);
      if (s.rich) gem(0, -2.3, 1.1, 1.4, '#7fd0ff', .4);
      if (e >= 5 || s.rich) glow(0, -9, 8, 'rgba(' + wglow(s) + ',.6)', (e >= 5 ? .5 : .25) + g * .5);
    },
  };
  /* 弓：小树枝弓 → 短弓 → 猎弓 → 反曲弓 → 角弓（弓梢包骨）→ 星纹弓。东土是角弓的样子，缠朱绳 */
  function bowOf(s, t, d, E) {
    const e = s.se, gold = s.e >= 4, h = [13, 15, 17, 18, 19.5, 19.5][e], k = h / 17.5, wood = s.wd, tx = E ? -3 * k : -1.5, rec = e === 3 || e === 4;
    c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
    if (E) { c.moveTo(-3 * k + (rec ? 2.6 : 0), -h - (rec ? 2 : 0)); if (rec) c.quadraticCurveTo(-3 * k - 1, -h - 1, -3 * k, -h); c.quadraticCurveTo(-1 * k, -15 * k, 2.5 * k, -11 * k); c.quadraticCurveTo(6.5 * k, -5 * k, 3.4, 0); c.quadraticCurveTo(6.5 * k, 5 * k, 2.5 * k, 11 * k); c.quadraticCurveTo(-1 * k, 15 * k, -3 * k, h); if (rec) c.quadraticCurveTo(-3 * k - 1, h + 1, -3 * k + 2.6, h + 2) }
    else { c.moveTo(-1.5 + (rec ? 3 : 0), -h - (rec ? 2.2 : 0)); if (rec) c.quadraticCurveTo(-2.6, -h - 1.4, -1.5, -h); c.quadraticCurveTo(8 * k, -8 * k, 4, 0); c.quadraticCurveTo(8 * k, 8 * k, -1.5, h); if (rec) c.quadraticCurveTo(-2.6, h + 1.4, 1.5, h + 2.2) }
    c.strokeStyle = INK; c.lineWidth = e >= 3 ? 4.2 : e <= 0 ? 3 : 3.6; c.stroke(); c.strokeStyle = wood; c.lineWidth = e >= 3 ? 2.4 : e <= 0 ? 1.4 : 1.9; c.stroke();
    if (FINE) heldArc(h,8*k,8*k,E);
    if (e === 4) for (const sg of [-1, 1]) lineC(tx + (E ? 0 : .2), sg * h, tx + (E ? 1.2 : 1.6), sg * (h - 3.6), BONE, 2.4);       // 角弓：弓梢包骨
    if (E) { if (e >= 1) for (const y of e >= 2 ? [-9 * k, 0, 9 * k] : [0]) limb([3 + (y ? -.4 : .4), y - 1.4, 3 + (y ? -.4 : .4), y + 1.4], 2.2, gold && !y ? '#f2c452' : '#b8321f') }
    else { if (e >= 1) limb([4, -2, 4, 2], 2.4, gold ? '#f2c452' : '#4e3a28'); if (s.e >= 3) for (const sg of [-1, 1]) lineC(5 * k, sg * 8 * k - 1, 6.2 * k, sg * 8 * k + .6, '#f0dcae', 1.1) }
    if (FINE && e > 0) heldWrap(E ? 3.4 : 4, E ? 1.36 : 2);
    if (e >= 5) for (const sg of [-1, 1]) spark((E ? 4.6 : 5.6) * k, sg * 7.6 * k, 1.9, '#eafcff');
    if (s.rich) { gem(E ? 3.6 : 4.2, 0, 1.3, 1.8, '#7fd0ff', .5); glow(E ? 3.6 : 4.2, 0, 6, 'rgba(' + wglow(s) + ',.8)', .5) }
    bowString(tx, h, d, e >= 5 || s.rich ? 'rgba(' + wglow(s) + ',.95)' : 'rgba(240,236,220,.9)', e >= 5 ? '#eafcff' : '#cfd4d6');
  }
  // 融合版由前景手臂统一画弦和箭，这里只传回弓臂端点。图标和原版仍直接画弦。
  let heldBow = null;
  function bowString(tx, h, d, col, head) {
    if (heldBow) { heldBow.bowTipX = tx; heldBow.bowTipY = h; return }
    c.beginPath(); c.moveTo(tx, -h); c.lineTo(tx - d * 9, 0); c.lineTo(tx, h); c.strokeStyle = col; c.lineWidth = .7; c.stroke();
    if (d > .05) { limb([tx - d * 9, 0, tx - d * 9 + 17, 0], 1, '#d8ccb0'); poly([tx - d * 9 + 17, -1.8, tx - d * 9 + 21, 0, tx - d * 9 + 17, 1.8], head, .8) }
  }
  /* 单独设计的兵器 */
  const UWP = {
    /* 狼骨杖：杖头一只狼头骨，眼窝里一点幽光，颈下拴红布和两根羽 */
    wolfstaff(s, t, g) {
      limb([0, 15, 0, -20], 2, s.c2); if (FINE) heldRod(-19, 15); for (const y of [-12, -7.5]) lineC(-1.5, y, 1.5, y + .8, s.c1, 1.2);
      const w = Math.sin(t * 2.6) * 1; limb([0, -18, -3 - w, -11], 1.5, s.c3); feather(-.6, -18, PI + .5 + w * .06, 8, 1.6, s.c4, null); feather(.4, -18, PI + .1 + w * .05, 6.5, 1.4, '#d8ccb0', null);
      c.save(); c.translate(0, -24); c.rotate(-.18);
      poly([-4.6, -3.6, -3.2, -7.4, -1.2, -4.4], s.c1, 1); poly([-1.8, -4.2, .4, -7.2, 1.4, -3.6], s.c1, 1);                    // 两只耳
      c.beginPath(); c.moveTo(-5, 0); c.quadraticCurveTo(-5.6, -4.6, -1, -4.6); c.quadraticCurveTo(3, -4.4, 8.6, -1.2); c.lineTo(8.8, .6); c.lineTo(3.2, 1.4); c.lineTo(2, 3.6); c.lineTo(-3.6, 3.4); c.quadraticCurveTo(-5, 2.4, -5, 0); c.closePath(); fs(s.c1, 1.2);
      if (FINE) heldMask();
      ell(-.6, -1, 1.7, 1.5, INK, 0); poly([7.4, -1.2, 8.8, -.4, 7.6, .2], INK, 0); for (const x of [3.8, 5.6, 7.2]) poly([x - .8, .9, x, 3.2, x + .8, .8], '#fff8e8', .6); lineC(-3.4, 1.6, 1.4, 1.8, 'rgba(0,0,0,.3)', .7);
      glow(-.6, -1, 3.4 + g * 7, 'rgba(150,220,255,.95)', .7 + g * .3); ell(-.6, -1, .6, .6, '#dff8ff', 0); c.restore();
    },
    /* 狼筋弓：弓臂一道道缠着筋，两头是狼牙，握把裹灰毛 */
    sinewbow(s, t, d) {
      const h = 18.5, k = h / 17.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-1.5, -h); c.quadraticCurveTo(8 * k, -8 * k, 4, 0); c.quadraticCurveTo(8 * k, 8 * k, -1.5, h); c.strokeStyle = INK; c.lineWidth = 4.2; c.stroke(); c.strokeStyle = s.c1; c.lineWidth = 2.4; c.stroke();
      if (FINE) heldArc(h,8*k,8*k);
      for (const sg of [-1, 1]) { for (const [x, y] of [[3.3, 14], [5.2, 10.6], [5.9, 6.8]]) lineC(x - 1.3, sg * y - .5 * sg, x + 1.3, sg * y + .5 * sg, s.c2, 1.3); poly([-2.6, sg * (h - 1.6), -.6, sg * (h + 4.6), .6, sg * (h - 2.4)], '#fff8e8', .9) }
      fur(4.2, -3.4, 4.2, 3.4, 4, 2.4, s.c4, 1, 0, .9); limb([4, -3, 4, 3], 2.6, s.c4); if (FINE) heldWrap(4,3); lineC(2.8, -1, 5.2, -.4, s.c3, 1); lineC(2.8, 1, 5.2, 1.6, s.c3, 1);
      { const w = Math.sin(t * 2.4) * 1.2; c.beginPath(); c.moveTo(-1.4, h - 1); c.quadraticCurveTo(-4.4 + w, h + 5, -2.6 + w * 1.4, h + 11); c.quadraticCurveTo(1 + w, h + 6, .8, h - 1); c.closePath(); fs(s.c4, 1); c.beginPath(); c.moveTo(-3.2 + w * 1.2, h + 8.4); c.lineTo(-2.6 + w * 1.4, h + 11); c.lineTo(-.6 + w * 1.2, h + 8.4); c.closePath(); c.fillStyle = '#f4f0e8'; c.fill() }
      bowString(-1.5, h, d, 'rgba(232,220,192,.95)', '#fff8e8');
    },
    /* 灰鬃之牙：一颗弯弯的长牙，根上裹一撮灰毛 */
    fang(s, t, g) {
      c.beginPath(); c.moveTo(-1.9, -2.4); c.quadraticCurveTo(-3, -11, 2.4, -17.5); c.quadraticCurveTo(2.6, -9, 1.9, -2.4); c.closePath(); fs(s.c1, 1); if (FINE) heldFang(1.5); c.strokeStyle = 'rgba(120,90,50,.45)'; c.lineWidth = .7; c.beginPath(); c.moveTo(-.4, -4); c.quadraticCurveTo(-.8, -10, 1.6, -15); c.stroke();
      fur(-2.6, -2.2, 2.6, -2.2, 4, 2.2, s.c4, 0, -1, .8); limb([0, -1, 0, 3], 1.8, s.c2); lineC(-1, 0, 1, .6, s.c3, .9); lineC(-1, 1.6, 1, 2.2, s.c3, .9);
    },
    /* 灰鬃裂剑：剑身从中间裂开一道口，刃口带锯齿，护手上一圈灰鬃 */
    riftsword(s, t, g) {
      poly([-2.3, -3, -2.3, -9, -3.3, -10, -2.3, -11.2, -2.3, -16, -3.3, -17, -2.3, -18.2, -2.2, -24, -.6, -30, -.2, -22.5, .5, -22.5, 1, -27.5, 2.3, -23, 2.3, -3], s.c1, 1.1);
      if (FINE) heldCut(1.74,-22,-3.62);
      poly([-.4, -21.5, .1, -8.5, .6, -21.5], INK, 0); lineC(1.3, -5, 1.3, -21, 'rgba(255,255,255,.6)', .7);
      fur(-5.4, -2.6, 5.4, -2.6, 6, 3, s.c4, 0, -1, .9); poly([-5.6, -3.8, 5.6, -3.8, 4.6, -1.2, -4.6, -1.2], s.c2, 1.1);
      limb([0, -1, 0, 4.5], 2, '#3a2e26'); ell(0, 5.8, 2, 2, s.c3, 1); if (g > .05) glow(0, -17, 11, 'rgba(220,230,240,.5)', g * .5);
    },
    /* 狼首槌：槌头就是一只狼头，朝前龇着牙，眼里一点黄光 */
    wolfmace(s, t, g) {
      limb([0, 8, 0, -20], 2, WOOD); if (FINE) heldRod(-19, 8); lineC(-1.6, -16, 1.6, -15.2, s.c3, 1.3); lineC(-1.6, -12.6, 1.6, -11.8, s.c3, 1.3);
      c.save(); c.translate(0, -25);
      poly([-5.6, -3.4, -5, -9, -2.2, -4.6], s.c1, 1.1); poly([-2.6, -4.6, -.6, -9.6, 1.2, -4.2], s.c1, 1.1);
      c.beginPath(); c.moveTo(-6.4, 4); c.quadraticCurveTo(-7.6, -3, -3.4, -5); c.quadraticCurveTo(1.4, -5.4, 5, -2.4); c.lineTo(9.6, -1.6); c.lineTo(10, .4); c.lineTo(5, 1); c.lineTo(9, 3.4); c.lineTo(8.2, 5); c.lineTo(1, 4.6); c.quadraticCurveTo(-3, 6.4, -6.4, 4); c.closePath(); fs(s.c1, 1.2);
      c.save(); c.clip(); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(-8, 1.6, 20, 6); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(-6, -5.4, 9, 2.4); c.restore();
      if (FINE) heldMask();
      for (const [x, y, dy] of [[6.2, .9, 1.9], [7.8, .7, 1.6], [6.6, 3.4, -1.6], [4.6, 2.2, -1.2]]) poly([x - .7, y, x, y + dy, x + .7, y], '#fff8e8', .6);
      poly([8.6, -1.6, 10, -.8, 8.8, -.1], INK, 0); poly([-.6, -2.8, 2.4, -1.6, -.2, -.8], '#ffe070', .7); ell(.6, -1.7, .5, .6, INK, 0); glow(.6, -1.7, 4 + g * 6, 'rgba(255,210,90,.9)', .5 + g * .5);
      for (const [x, y] of [[-4, -1], [-3.2, 2.2]]) lineC(x, y, x - 1.6, y + 1, 'rgba(0,0,0,.35)', .8); c.restore();
      ell(0, 9.4, 1.8, 1.8, s.c3, .9);
      if (FINE) heldOrb(0,9.4,1.8);
    },
    /* 星骸法杖：暗石的杖身渗着青纹，杖头悬一块星骸，两片碎晶绕着转 */
    starstaff(s, t, g) {
      limb([0, 15, 0, -19], 2.2, s.c1); if (FINE) heldRod(-18, 15); c.strokeStyle = s.c2; c.lineWidth = .8; c.beginPath(); c.moveTo(-.4, 12); c.lineTo(.5, 5); c.lineTo(-.5, -2); c.lineTo(.4, -9); c.lineTo(-.3, -17); c.stroke();
      for (const sg of [-1, 1]) poly([sg * 1, -18, sg * 5.4, -22.5, sg * 4.4, -27, sg * 2.6, -23], s.c4, 1); poly([-1.7, -3, 1.7, -3, 1.7, -1.2, -1.7, -1.2], s.c4, .8);
      const by = -29 + Math.sin(t * 2.2) * 1; glow(0, by, 11 + g * 11, 'rgba(120,220,255,.9)', .5 + g * .5);
      poly([0, by - 7, 1.9, by - 1.9, 6.4, by, 1.9, by + 1.9, 0, by + 7, -1.9, by + 1.9, -6.4, by, -1.9, by - 1.9], s.c3, 1.1); if (FINE) heldStar(by,6.7); spark(0, by, 3.2, '#f4fcff');
      for (let i = 0; i < 2; i++) { const a = t * 1.8 + i * PI, x = Math.cos(a) * 7.6, y = by + Math.sin(a) * 2.6; poly([x, y - 2.4, x + 1.1, y, x, y + 2.4, x - 1.1, y], Math.sin(a) > 0 ? '#dff8ff' : s.c3, .6) }
    },
    /* 碎星长弓：比人还高的暗铁长弓，弓臂上嵌着碎晶，弦是一道青光 */
    starbow(s, t, d) {
      const h = 22, k = h / 17.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(1, -h - 2); c.quadraticCurveTo(-2.4, -h - 1, -1.5, -h); c.quadraticCurveTo(8 * k, -8 * k, 4, 0); c.quadraticCurveTo(8 * k, 8 * k, -1.5, h); c.quadraticCurveTo(-2.4, h + 1, 1, h + 2); c.strokeStyle = INK; c.lineWidth = 4.6; c.stroke(); c.strokeStyle = s.c1; c.lineWidth = 2.6; c.stroke();
      if (FINE) heldArc(h,8*k,8*k);
      for (const sg of [-1, 1]) for (const [x, y, a, l] of [[.4, h + 1, -.5, 6.5], [4.6, 14.6, 1, 4]]) { c.save(); c.translate(x, sg * y); c.rotate(sg > 0 ? PI - a : a); shard(0, 0, 1.5, l, s.c3); c.restore() }
      limb([4, -2.6, 4, 2.6], 2.6, s.c4); if (FINE) heldWrap(4,2.6); gem(4.2, 0, 1.6, 2.2, '#7fd0ff', .6); glow(4, 0, 9, 'rgba(120,220,255,.8)', .4);
      c.beginPath(); c.moveTo(-1.5, -h); c.lineTo(-1.5 - d * 9, 0); c.lineTo(-1.5, h); c.strokeStyle = 'rgba(120,220,255,.5)'; c.lineWidth = 2.2; c.stroke(); bowString(-1.5, h, d, '#dff8ff', s.c3);
    },
    /* 星屑双匕：两片削出来的青晶，握在暗石柄上 */
    stardagger(s, t, g) {
      glow(0, -9, 8, 'rgba(120,220,255,.8)', .45 + g * .5); poly([-1.7, -2.4, -2.5, -8, -.4, -18.5, 2.3, -9.5, 1.7, -2.4], s.c1, 1); poly([-.4, -18.5, 2.3, -9.5, 1.7, -2.4, .2, -2.4], s.c3, 0); poly([-1.7, -2.4, -2.5, -8, -.4, -18.5, 2.3, -9.5, 1.7, -2.4], null, 1);
      if (FINE) heldCut(1.29,-13,-3.36,-.2);
      poly([-3.6, -3.2, 3.6, -3.2, 2.6, -1.2, -2.6, -1.2], s.c4, .9); spark(-.6, -7, 1.3, '#fff'); limb([0, -1, 0, 3], 1.8, s.c2); spark(1.8 + Math.sin(t * 3) * 1.2, -13 - Math.cos(t * 2.3) * 3, 1.2, '#fff');
    },
    /* 巨像之刃：从巨像身上劈下来的一条石刃，裂缝里透青光，刃口是晶 */
    golemblade(s, t, g) {
      poly([-3.2, -3, -3.6, -14, -3, -24, -.6, -31, 2.6, -25, 3.4, -13, 3, -3], s.c1, 1.2);
      c.save(); poly([-3.2, -3, -3.6, -14, -3, -24, -.6, -31, 2.6, -25, 3.4, -13, 3, -3], null, 0); c.clip(); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(-4, -32, 2.6, 30); c.fillStyle = s.c3; c.globalAlpha *= .9; c.fillRect(2, -32, 2, 30); c.restore();
      if (FINE) heldCut(2.65,-24,-3.67,-.25);
      c.strokeStyle = INK; c.lineWidth = 2.2; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-1.6, -5); c.lineTo(.2, -10); c.lineTo(-1.2, -15); c.lineTo(.6, -20); c.lineTo(-.4, -26); c.stroke(); c.strokeStyle = s.c3; c.lineWidth = 1; c.stroke(); glow(0, -16, 11, 'rgba(120,220,255,.8)', .35 + g * .5);
      poly([-6.4, -4, 6.4, -4, 6.4, -1.2, -6.4, -1.2], s.c4, 1.1); limb([0, -1, 0, 4.8], 2.2, '#b3392b'); ell(0, 6, 2, 2, s.c4, 1);
    },
    /* 封星战槌：象牙白的槌头箍着金，正中封着一颗星 */
    sealmace(s, t, g) {
      limb([0, 8, 0, -20], 2.1, '#4a3a2a'); if (FINE) heldRod(-19, 8); poly([-1.7, -18.6, 1.7, -18.6, 1.7, -17, -1.7, -17], s.c3, .8);
      poly([-7, -30, 7, -30, 7, -20, -7, -20], s.c1, 0); c.fillStyle = s.c2; c.fillRect(0, -30, 7, 10); poly([-7, -30, 7, -30, 7, -20, -7, -20], null, 1.2);
      if (FINE) heldBar(6.38,-29.4,-20.65);
      for (const x of [-7.9, 5.5]) poly([x, -31, x + 2.4, -31, x + 2.4, -19, x, -19], s.c3, .9);
      glow(0, -25, 9 + g * 9, 'rgba(255,220,130,.9)', .25 + g * .6);
      const w = Math.sin(t * 2.6) * .8; poly([-2, -32, 2, -32, 2, -18.4, w, -15.6, -2, -18.4], s.c4, 1); for (const y of [-29.4, -26.8, -24.2, -21.6]) lineC(-1, y, 1, y, s.c3, .8);
      ell(0, 9.4, 1.9, 1.9, s.c3, .9);
      if (FINE) heldOrb(0,9.4,1.9);
    },
    /* —— 青岚泽 · 白蓑的角做的五把兵器：带棱的白角，根上一圈白长毛 —— */
    hornstaff(s, t, g) { limb([0, 15, 0, -19], 2, '#7a5230'); if (FINE) heldRod(-18, 15); c.save(); c.translate(0, -18.6); c.rotate(.1); horn(13.5, 2.7, 5.4, s.th.a); c.restore(); fur(-3.6, -18.2, 3.6, -18.2, 5, 3.4, s.th.a, 0, 1, .9); lineC(-1.6, -13.6, 1.6, -13, RED, 1.2); if (g > 0) glow(4, -30, 5 + g * 9, 'rgba(255,244,220,.9)', g * .8) },
    hornbow(s, t, d) {
      const h = 17.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-1.5, -h); c.quadraticCurveTo(8, -8, 4, 0); c.quadraticCurveTo(8, 8, -1.5, h); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); c.strokeStyle = '#7a4a26'; c.lineWidth = 2.2; c.stroke();
      if (FINE) heldArc(h,8,8);
      for (const sg of [-1, 1]) { c.save(); c.translate(-.6, sg * (h - 2.4)); c.rotate(sg < 0 ? -.5 : PI + .5); horn(8, 1.9, sg < 0 ? -2.6 : 2.6, s.th.a); c.restore() }
      fur(4.2, -3.4, 4.2, 3.4, 4, 2.6, s.th.a, 1, 0, .9); limb([4, -3, 4, 3], 2.6, s.th.a); if (FINE) heldWrap(4,3); lineC(2.8, 0, 5.2, .6, RED, 1); bowString(-1.5, h + 3, d, 'rgba(240,236,220,.95)', s.th.a);
    },
    twinhorn(s, t, g) { c.save(); c.translate(0, -2.2); horn(15.5, 2.3, 3.6, s.th.a); c.restore(); poly([1.6, -13.6, 3.6, -17.7, 3, -12.6], s.th.b, 0); fur(-2.8, -2.2, 2.8, -2.2, 4, 2.4, s.th.a, 0, -1, .8); limb([0, -1, 0, 3], 1.8, '#4a3226'); lineC(-1, .4, 1, 1, RED, .9) },
    hornblade(s, t, g) { c.save(); c.translate(0, -3); horn(28, 3.2, 5.4, s.th.a); c.restore(); c.beginPath(); c.moveTo(2.6, -5); c.quadraticCurveTo(3.4, -18, 5.2, -29.6); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = .9; c.stroke(); fur(-5.2, -2.6, 5.2, -2.6, 6, 3.2, s.th.a, 0, -1, .9); poly([-5.2, -3.6, 5.2, -3.6, 4.4, -1.2, -4.4, -1.2], s.th.b, 1.1); limb([0, -1, 0, 4.5], 2, '#4a3226'); ell(0, 5.8, 1.9, 1.9, s.th.b, 1) },
    hornmace(s, t, g) { limb([0, 8, 0, -19], 2, '#7a5230'); if (FINE) heldRod(-18, 8); c.save(); c.translate(1, -19.6); c.rotate(.5); horn(14, 4.4, 4, s.th.a); c.restore(); c.save(); c.translate(-1.4, -19.6); c.rotate(-.5); horn(9, 3.6, -2, dk(s.th.a, .9)); c.restore(); fur(-4.6, -19, 4.6, -19, 6, 3.4, s.th.a, 0, 1, .9); lineC(-1.8, -14.4, 1.8, -13.8, RED, 1.3); ell(0, 9.4, 1.8, 1.8, s.th.b, .9) },
    /* —— 凶水泽 · 九婴：九个头，一半吐水一半吐火 —— */
    hydrastaff(s, t, g) { const A = s.th.a, B = s.th.b, w = Math.sin(t * 2.2) * .08; limb([0, 15, 0, -18], 2.2, '#2a4a5a'); if (FINE) heldRod(-17, 15); c.save(); c.translate(0, -18); heldSnake(-.7 + w, 8.6, A, '#eafcff'); heldSnake(.7 - w, 8.6, B, '#ffe9a0'); heldSnake(w * .6, 11.6, mix(A, '#ffffff', .25), '#ffe9a0'); c.restore(); poly([-2.8, -19.6, 2.8, -19.6, 2.2, -16.6, -2.2, -16.6], '#f2c452', .9); if (FINE) heldBar(2,-19.13,-17.1); glow(0, -30, 7 + g * 10, 'rgba(' + s.th.g + ',.9)', .3 + g * .6) },
    floodbow(s, t, d) {
      const h = 21, k = h / 17.5, A = s.th.a, B = s.th.b; c.lineCap = 'round'; c.beginPath(); c.moveTo(-1.5, -h); c.quadraticCurveTo(8 * k, -8 * k, 4, 0); c.quadraticCurveTo(8 * k, 8 * k, -1.5, h); c.strokeStyle = INK; c.lineWidth = 4.6; c.stroke(); c.strokeStyle = dk(A, .72); c.lineWidth = 2.6; c.stroke();
      if (FINE) heldArc(h,8*k,8*k);
      c.strokeStyle = '#dff4ff'; c.lineWidth = .9; for (const y of [-13, -7, 7, 13]) { c.beginPath(); c.arc(4.6 + (Math.abs(y) < 10 ? .9 : -.5), y, 1.5, PI * .9, PI * 1.9); c.stroke() }
      c.beginPath(); c.moveTo(-3, -h + 1); c.quadraticCurveTo(-4.4, -h - 3, -1, -h - 7); c.quadraticCurveTo(-.6, -h - 3.4, 1.4, -h - 2.6); c.quadraticCurveTo(1, -h, -.6, -h + 1.4); c.closePath(); fs(B, 1); poly([-1.4, -h - 1, -.8, -h - 4, .2, -h - 1.4], '#ffd870', 0);
      c.beginPath(); c.moveTo(-1.5, h - .6); c.quadraticCurveTo(-4.2, h + 3.4, -1.5, h + 5.6); c.quadraticCurveTo(1.2, h + 3.4, -1.5, h - .6); c.closePath(); fs(mix(A, '#ffffff', .35), 1);
      limb([4, -2.6, 4, 2.6], 2.6, '#f2c452'); if (FINE) heldWrap(4,2.6); c.beginPath(); c.moveTo(-1.5, -h); c.lineTo(-1.5 - d * 9, 0); c.lineTo(-1.5, h); c.strokeStyle = 'rgba(' + s.th.g + ',.5)'; c.lineWidth = 2.2; c.stroke(); bowString(-1.5, h, d, '#dff8ff', A);
    },
    twindagger(s, t, g, off) { const col = off ? s.th.a : s.th.b, core = off ? '#dff4ff' : '#ffd870'; glow(0, -9, 8, off ? 'rgba(120,200,255,.8)' : 'rgba(255,140,60,.8)', .45 + g * .5); c.beginPath(); c.moveTo(-1.6, -2.4); c.quadraticCurveTo(-3.6, -7, -1.2, -10.5); c.quadraticCurveTo(-2.6, -14, .6, -18.5); c.quadraticCurveTo(1, -14, 2.6, -11); c.quadraticCurveTo(2.8, -6, 1.6, -2.4); c.closePath(); fs(col, 1); if (FINE) heldFang(0.3); c.beginPath(); c.moveTo(-.4, -3.4); c.quadraticCurveTo(-1.2, -8, .2, -13); c.quadraticCurveTo(1.2, -8, .6, -3.4); c.closePath(); c.fillStyle = core; c.fill(); poly([-3.6, -3.2, 3.6, -3.2, 2.8, -1.2, -2.8, -1.2], '#f2c452', .9); limb([0, -1, 0, 3], 1.8, off ? '#22364e' : '#4e2222') },
    ninesword(s, t, g) {
      const A = s.th.a, B = s.th.b; poly([-2.6, -3, -2.6, -24, 0, -31, 0, -3], A, 0); poly([0, -3, 0, -31, 2.6, -24, 2.6, -3], B, 0); poly([-2.6, -3, -2.6, -24, 0, -31, 2.6, -24, 2.6, -3], null, 1.1); lineC(0, -4, 0, -27, '#fff6e0', .9);
      if (FINE) heldCut(2.09,-24,-3.66);
      c.save(); c.translate(0, -2.6); for (const sg of [-1, 1]) { c.save(); c.scale(sg, 1); c.beginPath(); c.moveTo(1, 0); c.quadraticCurveTo(5, .6, 6.6, -3); c.strokeStyle = INK; c.lineWidth = 3.4; c.lineCap = 'round'; c.stroke(); c.strokeStyle = sg < 0 ? A : B; c.lineWidth = 1.8; c.stroke(); poly([5, -3.4, 6.4, -6.6, 8.4, -3.4, 6.8, -1.8], sg < 0 ? A : B, .9); ell(6.7, -4, .6, .6, '#ffe9a0', 0); c.restore() } c.restore();
      limb([0, -1, 0, 4.6], 2, '#2a3a4a'); ell(0, 5.8, 2, 2, '#f2c452', 1); glow(0, -17, 12, 'rgba(' + s.th.g + ',.6)', .3 + g * .5);
      if (FINE) heldOrb(0,5.8,2);
    },
    floodmace(s, t, g) {
      const A = s.th.a; limb([0, 8, 0, -20], 2.1, '#2a3a4a'); if (FINE) heldRod(-19, 8); poly([-1.7, -18.6, 1.7, -18.6, 1.7, -17, -1.7, -17], '#f2c452', .8);
      poly([-7, -30.4, 7, -30.4, 7, -19.6, -7, -19.6], dk(A, .62), 0); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(0, -30.4, 7, 10.8); poly([-7, -30.4, 7, -30.4, 7, -19.6, -7, -19.6], null, 1.2);
      if (FINE) heldBar(6.38,-29.75,-20.26);
      c.strokeStyle = '#dff4ff'; c.lineWidth = 1; c.beginPath(); c.moveTo(-6.4, -23); c.quadraticCurveTo(-4.4, -25.6, -2.4, -23); c.quadraticCurveTo(-.4, -20.6, 1.6, -23); c.quadraticCurveTo(3.6, -25.6, 6.4, -23); c.stroke();
      for (const y of [-30.4, -19.6]) lineC(-7, y, 7, y, '#f2c452', 1.4); poly([-2.2, -29.4, 2.2, -29.4, 2.2, -25.6, -2.2, -25.6], '#f2c452', .8); lineC(-1, -28.2, 1, -28.2, INK, .7); lineC(0, -28.6, 0, -26.4, INK, .7);
      const y = -17 + ((t * 1.3) % 1) * 5; c.globalAlpha *= .8; ell(4.6, y, .9, 1.3, '#bfe8ff', .4); c.globalAlpha /= .8; glow(0, -25, 10 + g * 9, 'rgba(' + s.th.g + ',.9)', .3 + g * .5); ell(0, 9.4, 1.9, 1.9, '#f2c452', .9);
    },
  };
