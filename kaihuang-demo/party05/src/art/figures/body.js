  const TAU = Math.PI * 2, PI = Math.PI, INK = '#17110d';
  let c = null;
  const lerp = (a, b, k) => a + (b - a) * k, cl = (v, a, b) => v < a ? a : v > b ? b : v, ease = k => k * k * (3 - 2 * k);
  const sh = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k))); return 'rgb(' + f(n >> 16) + ',' + f((n >> 8) & 255) + ',' + f(n & 255) + ')' };
  function path(a, close) { c.beginPath(); c.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]); if (close !== false) c.closePath() }
  function fs(fill, lw, st) { if (fill) { c.fillStyle = fill; c.fill() } if (lw !== 0) { c.strokeStyle = st || INK; c.lineWidth = lw || 1.2; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke() } }
  function poly(a, fill, lw, st) { path(a); fs(fill, lw, st) }
  function ell(x, y, rx, ry, fill, lw, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); fs(fill, lw === undefined ? 1.2 : lw) }
  /* 一条肢体：先垫一道墨，再压颜色，关节是圆的 */
  function limb(pts, w, col, w2) { c.lineJoin = 'round'; c.lineCap = 'round'; path(pts, false); c.strokeStyle = INK; c.lineWidth = w + 2.2; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); if (w2) { path(pts.slice(-4), false); c.strokeStyle = w2; c.lineWidth = w * .9; c.stroke() } }
  function glow(x, y, r, col, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.globalAlpha *= a === undefined ? 1 : a; c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore() }
  const arm = (S, th, bend, len) => { const e = [S[0] + Math.sin(th) * len * .5, S[1] + Math.cos(th) * len * .5]; return [S[0], S[1], e[0], e[1], e[0] + Math.sin(th + bend) * len * .5, e[1] + Math.cos(th + bend) * len * .5] };

  /* —— 身量：种族之间高矮胖瘦各不一样 —— */
  const BUILD = {
    human: { n: '人类', fac: 'w', leg: 15, torso: 16, sw: 8.6, hw: 6.4, hd: 12.2, lim: 1, arm: 15, skin: '#f0cfae', hair: '#5a3a24', style: 'short' },
    dwarf: { n: '矮人', fac: 'w', leg: 8.5, torso: 14, sw: 12, hw: 9.4, hd: 12.8, lim: 1.36, arm: 12.5, skin: '#e8b890', hair: '#b4562a', style: 'braid', beard: 1 },
    elf: { n: '精灵', fac: 'w', leg: 19.5, torso: 17, sw: 7.4, hw: 5.5, hd: 11.4, lim: .84, arm: 17, skin: '#f6e2cc', hair: '#e8dcae', style: 'long', ear: 'elf' },
    zhong: { n: '中原人', fac: 'e', leg: 15.5, torso: 16, sw: 8.4, hw: 6.2, hd: 12.2, lim: .98, arm: 15, skin: '#f2d4b0', hair: '#1a1512', style: 'knot' },
    kuafu: { n: '夸父', fac: 'e', leg: 21.5, torso: 22.5, sw: 13.4, hw: 9.4, hd: 13.2, lim: 1.46, arm: 21.5, skin: '#c98a5c', hair: '#241812', style: 'wild', snake: 1, brow: 1.6 },
    brute: { n: '壮汉', leg: 17, torso: 20, sw: 12.6, hw: 9.2, hd: 12.8, lim: 1.36, arm: 19, skin: '#b88a6a', hair: '#2a201a', style: 'bald', brow: 1.6 },
    bandit: { n: '匪', leg: 15, torso: 16, sw: 8.8, hw: 6.4, hd: 12.2, lim: 1.02, arm: 15, skin: '#c89a78', hair: '#2a2018', style: 'short', brow: 1.4 },
    cultist: { n: '信徒', leg: 15.5, torso: 16.5, sw: 8.2, hw: 6, hd: 12.2, lim: .94, arm: 15.5, skin: '#cfc6c8', hair: '#3a3440', style: 'short', eye: '#58d8f0' },
    qingqiu: { n: '青丘', fac: 'e', leg: 12.5, torso: 13.2, sw: 6.9, hw: 5.3, hd: 12, lim: .8, arm: 13, skin: '#f8e4d2', hair: '#f4f0ea', style: 'long', ear: 'fox', tail: 1 },
  };

  /* —— 行头：职业 × 阵营 × 档次（0 普通，1 高阶） —— */
  /* 每套三档：0 普通（白绿装）、1 精良（蓝装）、2 高阶（紫装）。每档给 [主色, 副色, 饰色, 披风色] */
  const mk3 = (base, pals) => pals.map((q, i) => Object.assign({}, base, { c1: q[0], c2: q[1], c3: q[2], cape: q[3] || null, hi: i }));
  const OUTFIT = {
    plain: { body: 'tunic', c1: '#7a6a54', c2: '#4e4234', c3: '#a08c6c' },
    w_war: mk3({ n: CLS.warrior.n, body: 'plate', helm: 'helm', wp: 'sword', off: 'kite', act: 'slash', fx: 'steel' }, [['#8d98a6', '#4a5462', '#c8a04a', '#2e4878'], ['#b4c0cc', '#5a6676', '#d8b050', '#2e4878'], ['#dfe6ee', '#7c8aa0', '#f0c860', '#8a1f24']]),
    w_pal: mk3({ n: CLS.paladin.n, body: 'plate', helm: 'circlet', wp: 'hammer', off: 'sun', act: 'slash', fx: 'holy' }, [['#cfc8b4', '#8a8068', '#c8a04a'], ['#e8e2d0', '#a09272', '#e0b850', '#e8e0cc'], ['#fff8e6', '#c8a860', '#ffd870', '#f4ecd8']]),
    w_hun: mk3({ n: CLS.hunter.n, body: 'leather', helm: 'hood', wp: 'bow', act: 'shoot', fx: 'arrow' }, [['#55683a', '#3a4426', '#8a6a40', '#3e4c2c'], ['#3f6a50', '#2a4434', '#b89050', '#30503c'], ['#2f6a62', '#1e423e', '#d8b060', '#27504a']]),
    w_rog: mk3({ n: CLS.rogue.n, body: 'leather', helm: 'hood', mask: 1, wp: 'dagger', off: 'dagger', act: 'slash', fx: 'steel' }, [['#3a3640', '#26242c', '#7a2a2a', '#2a2830'], ['#34304a', '#201e30', '#a03030', '#262238'], ['#2a2440', '#16142a', '#d84a4a', '#1c1830']]),
    w_pri: mk3({ n: CLS.priest.n, body: 'robe', helm: 'hood', wp: 'sunstaff', act: 'cast', fx: 'holy' }, [['#e4dcc8', '#b0a488', '#c8a04a', '#e4dcc8'], ['#f0ead8', '#c0b08a', '#e0b850', '#f0ead8'], ['#fffaf0', '#d8c080', '#ffd870', '#fffaf0']]),
    w_mag: mk3({ n: CLS.mage.n, body: 'robe', helm: 'witch', wp: 'staff', act: 'cast', fx: 'arcane' }, [['#3b4f8c', '#26345e', '#c8b070'], ['#44469a', '#2a2a66', '#d8c070'], ['#5a3a94', '#33205c', '#f0d070']]),
    e_war: mk3({ n: CLS.warrior.n, body: 'lamellar', helm: 'zhou', wp: 'dao', off: 'round', act: 'slash', fx: 'ink' }, [['#8a3028', '#3a2a26', '#c8a04a'], ['#a03a2a', '#4a2a22', '#d8b050', '#7a2420'], ['#c8a04a', '#5a1c18', '#f4dc8c', '#a02820']]),
    e_pal: mk3({ n: CLS.paladin.n, body: 'lamellar', helm: 'zhou', wp: 'yue', off: 'round', act: 'slash', fx: 'holy' }, [['#b8b09a', '#5a5648', '#c8a04a'], ['#d8d0b8', '#6a6450', '#e0b850', '#d8d0bc'], ['#f4ecd8', '#8a7a50', '#ffd870', '#f4ecd8']]),
    e_hun: mk3({ n: CLS.hunter.n, body: 'duanda', helm: 'band', wp: 'jiaogong', act: 'shoot', fx: 'arrow' }, [['#6a4a32', '#3a2a1e', '#b8321f'], ['#7a5230', '#32261c', '#d06030'], ['#8a5a2a', '#2a221c', '#e8c060']]),
    e_rog: mk3({ n: CLS.rogue.n, body: 'duanda', helm: 'douli', mask: 1, wp: 'dagger', off: 'dagger', act: 'slash', fx: 'ink' }, [['#3a3a3e', '#242428', '#7a2a2a'], ['#30343e', '#1e2028', '#a03030'], ['#262a3a', '#14161e', '#d84a4a']]),
    e_pri: mk3({ n: CLS.priest.n, body: 'hanfu', helm: 'antler', wp: 'bell', act: 'cast', fx: 'talisman' }, [['#5a302a', '#b89050', '#d8ccb0'], ['#6a2a24', '#d0a850', '#e8e0cc'], ['#7a2420', '#e8c060', '#f4ecd8']]),
    e_mag: mk3({ n: CLS.mage.n, body: 'hanfu', helm: 'guan', wp: 'fuchen', act: 'cast', fx: 'talisman' }, [['#e8e0cc', '#3d6a78', '#b8321f'], ['#eee6d2', '#5a4a7a', '#c84a30'], ['#f4ecd8', '#8a2a22', '#e8c060']]),
    /* 敌人 */
    robber: { body: 'leather', helm: 'hood', mask: 1, c1: '#5a4a3a', c2: '#3a3028', c3: '#8a6a40', cape: '#4a3e30', wp: 'dao', act: 'slash', fx: 'steel' },
    xbow: { body: 'leather', helm: 'band', c1: '#4e4a3a', c2: '#322e26', c3: '#7a3a2a', wp: 'bow', act: 'shoot', fx: 'arrow' },
    zealot: { body: 'robe', helm: 'hood', c1: '#3a2a4a', c2: '#241a30', c3: '#8a5ac0', cape: '#2e2240', wp: 'dao', act: 'slash', fx: 'shadow' },
    acolyte: { body: 'robe', helm: 'hood', c1: '#30263e', c2: '#1e1828', c3: '#58d8f0', cape: '#281e36', wp: 'staff', act: 'cast', fx: 'shadow' },
    hpriest: { body: 'robe', helm: 'witch', c1: '#3e2456', c2: '#241438', c3: '#c090ff', wp: 'staff', act: 'cast', fx: 'shadow', hi: 2 },
    hook: { body: 'tunic', c1: '#5a4034', c2: '#33261e', c3: '#8a6a40', wp: 'yue', act: 'slash', fx: 'steel' },
    badger: { body: 'leather', helm: 'band', c1: '#4a4034', c2: '#2a241e', c3: '#c8a04a', cape: '#3a3028', wp: 'hammer', act: 'slash', fx: 'steel', hi: 1 },
  };
  const STAFFY = { staff: 1, fuchen: 1, sunstaff: 1, bell: 1 }, FXC = { arcane: '130,180,255', holy: '255,214,120', shadow: '190,120,255', talisman: '255,150,70' };
  function look(race, cls, tier) { const e = OUTFIT[cls] || OUTFIT.plain, o = Array.isArray(e) ? e[Math.max(0, Math.min(2, tier || 0))] : e; return { B: BUILD[race] || BUILD.human, O: o, race, cls, tier: tier || 0 } }
  /* 头顶上要留多高（按头的半径算），取景用 */
  function top(L) { const h = L.O.helm, r = L.B.hd; if (L.G) return r * Math.max(L.B.ear === 'fox' ? 1.8 : 1.4, L.G.head ? L.G.head.top || 1.5 : 0); return r * (h === 'witch' ? 3 : h === 'zhou' ? (L.O.hi > 1 ? 2.6 : 2.1) : h === 'helm' ? (L.O.hi ? 2.4 : 2) : h === 'guan' ? (L.O.hi ? 2.4 : 2) : h === 'antler' ? 2.5 : h === 'douli' ? 1.7 : h === 'hood' ? (L.O.hi > 1 && L.O.wp === 'bow' ? 2.6 : 1.55) : L.B.ear === 'fox' ? 1.8 : 1.4) }

  /* 营地、山贼、祭徒和天倾墟人形用旧行头。顺原来的外线裁出硬面和布褶；
     角色按装备换装的画法独立保留在 WEAR 里。 */
  const shadeInk = 'rgba(19,12,22,.34)', litCloth = 'rgba(255,238,201,.21)', litSteel = 'rgba(249,248,231,.56)';
  function capWash(x,y,r,kind) {
    c.save(); c.clip(); c.translate(x,y); c.scale(r,r);
    if (kind === 'hood') {
      shape('M-1.18 -.63Q-1.03 -.42 -.79 -.43Q-1.19 -.05 -1.18 .86L-.64 .69Q-.95 .54 -.76 .16L-.63 .34Q-.68 -.25 -.23 -.57Q.04 -.82 .72 -.57L.48 -.18L-.31 1.24L-1.38 1.01Z',shadeInk);
      shape('M-1.06 -.32Q-.66 -1.14 .364 -.825L.11 -.784Q-.15 -.815 -.55 -.623L-.45 -.609Z',litCloth);
      shape('M-.94 .34Q-.826 .135 -.821 -.04Q-.95 .106 -.94 .34Z',litCloth);
    } else if(kind === 'witch') {
      shape('M-.89 -3Q-.63 -1.87 -.15 -1.44L-.31 -1.49L-.44 -1.35L.13 -1.04Q-.424 -.966 -.192 -.65L-1.23 -.542Z',shadeInk);
      shape('M-.44 -2.24Q-.25 -1.88 .36 -1.37L.08 -1.46L.31 -1.14Q-.32 -1.66 -.44 -2.24Z',litCloth);
    } else if(kind === 'douli') {
      shape('M.04 -1.64L-.64 -.36L-1.82 -.42Z',shadeInk);
      shape('M.04 -1.64L.94 -.54L.56 -.51Z',litCloth);
    } else {
      shape('M-.36 -1.16Q-.85 -.63 -.82 -.34L-.6 -.38L-.6 .11L-.24 .44L-1.16 .66L-1.24 -.86Z',shadeInk);
      shape('M-.61 -.676Q-.256 -.966 .14 -.921L-.04 -.788L.11 -.775L-.21 -.642L-.19 -.75Z',litSteel);
      shape('M.26 -.888Q.65 -.769 .82 -.479L.46 -.53Z',litCloth);
      shape('M-.98 -.383L-.903 -.372L-.814 .24L-.93 .15Z',litCloth);
    }
    c.restore()
  }
  function cuffPlane(A,lim) {
    for (let i=0;i<4;i+=2) {
      const x=A[i],y=A[i+1],dx=A[i+2]-x,dy=A[i+3]-y,n=lim*2.18/(Math.hypot(dx,dy)||1),nx=-dy*n,ny=dx*n;
      poly([x+nx,y+ny,x+dx+nx,y+dy+ny,x+dx+nx*.23,y+dy+ny*.23,x+nx*.57,y+ny*.57],shadeInk,0);
      poly([x-nx*.63,y-ny*.63,x+dx*.72-nx*.69,y+dy*.72-ny*.69,x+dx*.48-nx*.13,y+dy*.48-ny*.13],litCloth,0)
    }
  }
  function npcProp(k) {
    if (k === 'staff') {
      shape('M0 -30.65L2.22 -26.43L0 -22.5L.59 -26.15Z',shadeInk);
      shape('M-2.1 -26.52L-.1 -30.32L-.49 -26.33L-.12 -25.48Z','#fffce5');
      shape('M-.87 -20.6L-.88 -6.3L-.22 -12L-.25 -20Z',litCloth)
    } else if (k === 'fuchen'||k === 'bell'||k==='sunstaff') {
      const y=k==='bell'?-25:k==='sunstaff'?-26:-21;
      ell(-.68,y-.81,.75,.46,litSteel,0,-.48);
      shape('M-.77 -18.2L-.35 -18.4L-.35 -7.3L-.77 -5.22Z',litCloth)
    } else if(k==='bow'||k==='jiaogong') {
      c.save(); c.lineWidth=.56; c.strokeStyle=litSteel;
      for (const s of [-1,1]) { c.save(); c.scale(1,s);
        if (k==='bow') shape('M.2 -16.25Q4.54 -11.64 5.02 -6.33',null,litSteel,.68);
        else shape('M3 -11.2Q6.1 -6.87 4.67 -2',null,litSteel,.68);
        c.restore()
      } c.restore()
    } else if(k==='yue') {
      shape('M1.85 -27.25Q10.4 -26.52 10.85 -16.1Q7.6 -21.6 1.85 -21.28Z','rgba(41,54,75,.35)');
      shape('M1.36 -26.82L5.42 -24.42L1.36 -24.94Z',litSteel)
    } else if(k==='hammer') {
      shape('M-5.84 -23.72L1.5 -23.54L5.8 -27.3V-21.6H-5.84Z',shadeInk);
      shape('M-1.13 -28.24H2.98L.49 -25.53L-3.1 -25.48Z',litSteel)
    } else if(k==='dao'){
      shape('M-1.01 -4.14L-.87 -22.46Q-.28 -26.46 2.49 -28.32L.35 -22.01L-.18 -4.19Z','rgba(56,67,85,.46)');
      shape('M.48 -11.86L.94 -16.92L1.98 -18.86L1.86 -15.47Z',litSteel)
    } else if(k==='dagger'||k==='sword'){
      const y=k==='sword'?-27.8:-14.67;
      poly([-.96,-4,-.98,y+2.3,0,y,.11,-4],shadeInk,0);
      poly([.14,y+5.6,1.01,y+3.6,.99,y+5.8,.19,y+7.6],litSteel,0)
    }
  }
  /* —— 兵器，画在手上，尖朝上，再按角度转 —— */
  function weapon(k, O, hi, t, glowK) {
    if (k === 'sword') { poly([-1.7, -3, -1.7, -25, 0, -29, 1.7, -25, 1.7, -3], hi ? '#f4f8ff' : '#d4dce4', 1.1); c.strokeStyle = 'rgba(120,140,160,.8)'; c.lineWidth = .7; c.beginPath(); c.moveTo(0, -4); c.lineTo(0, -26); c.stroke(); poly([-5.5, -3.6, 5.5, -3.6, 4.5, -1.2, -4.5, -1.2], O.c3, 1.1); limb([0, -1, 0, 4.5], 2, '#4a3222'); ell(0, 5.6, 1.9, 1.9, O.c3, 1); if (hi > 1) glow(0, -16, 12, 'rgba(160,210,255,.5)', .5 + glowK * .5) }
    else if (k === 'dao') { c.beginPath(); c.moveTo(-1.6, -3); c.lineTo(-1.6, -22); c.quadraticCurveTo(-1, -29, 3.8, -30); c.quadraticCurveTo(2.6, -22, 2.4, -3); c.closePath(); fs(hi ? '#f6f0dc' : '#cfd4d6', 1.1); c.strokeStyle = 'rgba(90,100,110,.8)'; c.lineWidth = .7; c.beginPath(); c.moveTo(-.4, -4); c.lineTo(-.2, -23); c.stroke(); poly([-3.6, -3.6, 4.2, -3.6, 4.2, -1.6, -3.6, -1.6], O.c3, 1); limb([0, -1.4, 0, 4.4], 2, '#7a2018'); c.beginPath(); c.arc(0, 7, 2.3, 0, TAU); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = O.c3; c.lineWidth = 1.2; c.stroke(); if (hi) limb([0, 9, -1.5 + Math.sin(t * 3) * 1.2, 15], 1.4, '#b8321f'); if (hi > 1) glow(1, -18, 12, 'rgba(255,210,120,.5)', .5 + glowK * .5) }
    else if (k === 'staff') { limb([0, 15, 0, -22], 2, '#6a4a2e'); c.beginPath(); c.arc(0, -26, 4.6, .9, TAU - .9 + PI * .65); c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = O.c3; c.lineWidth = 1.6; c.stroke(); poly([0, -31.5, 2.8, -26.5, 0, -21.5, -2.8, -26.5], hi ? '#e0b8ff' : '#9fd8ff', 1); glow(0, -26.5, 9 + glowK * 9, hi ? 'rgba(200,140,255,.9)' : 'rgba(120,200,255,.9)', .45 + glowK * .55) }
    else if (k === 'fuchen') { limb([0, 13, 0, -20], 1.7, '#5a2a1c'); ell(0, -21, 2.2, 2.2, hi ? '#f0d070' : '#7fb8a8', 1); c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = -1.9 + i * .22 + Math.sin(t * 2.2 + i) * .08; c.beginPath(); c.moveTo(0, -22); c.quadraticCurveTo(Math.cos(a) * 9 - 2, -26 + Math.sin(a) * 4, -6 - i * .9 + Math.sin(t * 2.4 + i * .7) * 1.4, -11 + i * .5); c.strokeStyle = i % 2 ? '#f4f0e6' : '#d8d2c2'; c.lineWidth = 1; c.stroke() } if (glowK > 0) glow(0, -21, 6 + glowK * 9, 'rgba(255,170,90,.9)', glowK) }
    else if (k === 'hammer') { limb([0, 7, 0, -21], 2, '#6a4a2e'); poly([-6.4, -29, 6.4, -29, 6.4, -20.5, -6.4, -20.5], hi ? '#f4ecd8' : '#b8b8b0', 1.2); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(-5.6, -28.2, 3, 7); for (const y of [-29, -20.5]) { c.strokeStyle = O.c3; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-6.4, y); c.lineTo(6.4, y); c.stroke() } ell(0, 8.4, 1.8, 1.8, O.c3, .9); if (hi > 1) glow(0, -25, 13, 'rgba(255,220,130,.6)', .5 + glowK * .5) }
    else if (k === 'yue') { limb([0, 11, 0, -27], 2, '#5a2a1c'); c.beginPath(); c.moveTo(.6, -28); c.quadraticCurveTo(12.5, -27, 11.5, -15); c.quadraticCurveTo(6, -18.5, .6, -17); c.closePath(); fs(hi ? '#f6f0dc' : '#cfd4d6', 1.2); c.strokeStyle = O.c3; c.lineWidth = 1; c.beginPath(); c.moveTo(1.6, -26); c.lineTo(1.6, -18.4); c.stroke(); poly([-1.4, -29.5, 0, -33, 1.4, -29.5], hi ? '#f6f0dc' : '#cfd4d6', .9); limb([-.6, -17, -2.4 + Math.sin(t * 3) * 1.2, -10], 1.5, '#b8321f'); if (hi > 1) glow(6, -22, 12, 'rgba(255,220,130,.6)', .5 + glowK * .5) }
    else if (k === 'dagger') { poly([-1.5, -2.4, -1.5, -12.5, 0, -16, 1.5, -12.5, 1.5, -2.4], hi ? '#f4f8ff' : '#d4dce4', 1); poly([-3.4, -3, 3.4, -3, 3, -1.4, -3, -1.4], O.c3, .9); limb([0, -1, 0, 3], 1.8, '#2a2018'); if (hi > 1) glow(0, -9, 8, O.fx === 'ink' ? 'rgba(255,90,70,.6)' : 'rgba(170,150,255,.6)', .5 + glowK * .5) }
    else if (k === 'sunstaff') { limb([0, 15, 0, -21], 2, hi ? '#c8a860' : '#8a6a3a'); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t * .5; limb([Math.cos(a) * 5.4, -26 + Math.sin(a) * 5.4, Math.cos(a) * (hi > 1 ? 8.6 : 7.4), -26 + Math.sin(a) * (hi > 1 ? 8.6 : 7.4)], 1.1, '#ffd870') } ell(0, -26, 4.4, 4.4, '#fff2c0', 1.1); glow(0, -26, 9 + glowK * 10, 'rgba(255,220,130,.9)', .45 + glowK * .55) }
    else if (k === 'bell') { limb([0, 14, 0, -20], 1.8, '#5a2a1c'); c.beginPath(); c.arc(0, -25, 4.6, 0, TAU); c.strokeStyle = INK; c.lineWidth = 3.2; c.stroke(); c.strokeStyle = hi ? '#f0d070' : '#c8a04a'; c.lineWidth = 1.5; c.stroke(); for (const [bx, by] of [[-4.6, -23], [4.6, -23], [0, -20.2]]) { const w = Math.sin(t * 5 + bx) * .6; ell(bx + w, by + 1.4, 1.5, 1.8, '#e0b030', .8) } for (const s of [-1, 1]) { const w = Math.sin(t * 2.4 + s) * 1.2; c.beginPath(); c.moveTo(0, -29.6); c.quadraticCurveTo(s * 4 + w, -36, s * 2 + w, -40); c.quadraticCurveTo(s * 1 + w, -35, 0, -29.6); c.closePath(); fs(s < 0 ? '#c8321f' : '#f4ecd8', .9) } if (glowK > 0) glow(0, -25, 7 + glowK * 9, 'rgba(255,170,90,.9)', glowK) }
    else if (k === 'bow' || k === 'jiaogong') { const E = k === 'jiaogong', d = glowK; c.lineCap = 'round'; c.beginPath(); if (E) { c.moveTo(-3, -17); c.quadraticCurveTo(-1, -15, 2.5, -11); c.quadraticCurveTo(6.5, -5, 3.4, 0); c.quadraticCurveTo(6.5, 5, 2.5, 11); c.quadraticCurveTo(-1, 15, -3, 17) } else { c.moveTo(-1.5, -17.5); c.quadraticCurveTo(8, -8, 4, 0); c.quadraticCurveTo(8, 8, -1.5, 17.5) } c.strokeStyle = INK; c.lineWidth = 3.6; c.stroke(); c.strokeStyle = E ? (hi ? '#c8a04a' : '#5a3a26') : (hi ? '#d8c08a' : '#7a5632'); c.lineWidth = 1.9; c.stroke(); if (E) { for (const y of [-9, 0, 9]) limb([3 + (y ? -.4 : .4), y - 1.4, 3 + (y ? -.4 : .4), y + 1.4], 2.2, '#b8321f') } else limb([4, -2, 4, 2], 2.4, '#3a2a1e'); const tx = E ? -3 : -1.5, ty = E ? 17 : 17.5; c.beginPath(); c.moveTo(tx, -ty); c.lineTo(tx - d * 9, 0); c.lineTo(tx, ty); c.strokeStyle = 'rgba(240,236,220,.9)'; c.lineWidth = .7; c.stroke(); if (d > .05) { limb([tx - d * 9, 0, tx - d * 9 + 17, 0], 1, '#d8ccb0'); poly([tx - d * 9 + 17, -1.8, tx - d * 9 + 21, 0, tx - d * 9 + 17, 1.8], '#cfd4d6', .8) } }
    if (brush) { npcProp(k); sigil4(k,O,t,glowK) }
  }
  function shield(k, O, hi) {
    if (k === 'kite') { c.beginPath(); c.moveTo(-6.4, -8.5); c.quadraticCurveTo(0, -10.5, 6.4, -8.5); c.quadraticCurveTo(7, 2, 0, 10.5); c.quadraticCurveTo(-7, 2, -6.4, -8.5); c.closePath(); fs(O.cape || '#2e4878', 1.3); c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(-7, -11, 6, 22); c.restore(); c.beginPath(); c.moveTo(-6.4, -8.5); c.quadraticCurveTo(0, -10.5, 6.4, -8.5); c.quadraticCurveTo(7, 2, 0, 10.5); c.quadraticCurveTo(-7, 2, -6.4, -8.5); c.strokeStyle = O.c3; c.lineWidth = 1.1; c.stroke(); c.strokeStyle = INK; c.lineWidth = .5; c.stroke(); poly([0, -5.5, 1.5, -1.5, 5, 0, 1.5, 1.5, 0, 6, -1.5, 1.5, -5, 0, -1.5, -1.5], hi ? '#fff4c8' : O.c3, .7) }
    else if (k === 'sun') { ell(0, 0, 8.2, 9.2, hi ? '#f4ecd8' : '#cfc8b4', 1.3); c.beginPath(); c.ellipse(0, 0, 7, 8, 0, 0, TAU); c.strokeStyle = O.c3; c.lineWidth = 1.1; c.stroke(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; limb([Math.cos(a) * 3.4, Math.sin(a) * 3.8, Math.cos(a) * 5.6, Math.sin(a) * 6.4], 1, O.c3) } ell(0, 0, 2.6, 2.9, hi ? '#ffd870' : O.c3, .8) }
    else { ell(0, 0, 8.4, 9.4, hi ? '#7a1c18' : '#4a2a20', 1.3); c.beginPath(); c.ellipse(0, 0, 7.2, 8.2, 0, 0, TAU); c.strokeStyle = O.c3; c.lineWidth = 1.1; c.stroke(); /* 兽面 */ ell(-2.6, -1.6, 1.5, 1.1, '#f4dc8c', .6); ell(2.6, -1.6, 1.5, 1.1, '#f4dc8c', .6); ell(-2.6, -1.6, .5, .8, INK, 0); ell(2.6, -1.6, .5, .8, INK, 0); c.beginPath(); c.moveTo(-4.4, 2.6); c.quadraticCurveTo(0, 5.4, 4.4, 2.6); c.strokeStyle = O.c3; c.lineWidth = 1.2; c.stroke(); poly([-2.6, 3.4, -1.8, 5.6, -1, 3.8], '#f4ecd8', .5); poly([2.6, 3.4, 1.8, 5.6, 1, 3.8], '#f4ecd8', .5); c.beginPath(); c.moveTo(-3, -4.6); c.quadraticCurveTo(0, -3, 3, -4.6); c.strokeStyle = O.c3; c.lineWidth = 1; c.stroke() }
    if (brush) {
      c.save();
      if(k==='kite') {
        shape('M-5.8 -6.9L-.16 -9.09L-3.17 -5.51L-5.38 .03Z',litCloth);
        shape('M5.69 -6.07L5.11 -.37L.12 9.02L1.32 3.87Z',shadeInk)
      } else {
        shape('M-7.48 1Q.08 9.97 7.35 .97Q5.98 8.21 0 8.6Q-6.6 7.75 -7.48 1Z',shadeInk);
        shape('M-5.63 -5Q-3.06 -8.91 .62 -8L-1.17 -7.06L-3.17 -6.49Z',litSteel);
        if (k!=='sun') { shape('M-5.7 -3.1L-1.07 -2.43L-.4 -.22L-2.29 -1.91Z M5.7 -3.1L1.07 -2.43L.4 -.22L2.29 -1.91Z',shadeInk);ell(0,.6,1.3,.81,O.c3,.46) }
      }
      c.restore()
    }
  }

  /* —— 主体 —— */
  /* 仅在两身试穿搭配下切换。换掉任意可见部位立即使用通用换装绘制。 */
  function trialSuit(g,mat,num) {
    return !g.shoulder && !g.back && g.head?.id==='g_'+mat+'_head_'+num && g.chest?.id==='g_'+mat+'_chest_'+num
      && g.hands?.id==='g_'+mat+'_hands_'+num && g.legs?.id==='g_'+mat+'_legs_'+num && g.feet?.id==='g_'+mat+'_feet_'+num;
  }
  function trialKind(L) {
    if(brush && L.G && L.G.wp){
      if(L.race==='qingqiu' && L.cls==='e_pri' && L.G.wp.id==='g_staff_3' && trialSuit(L.G,'cloth',3)) return 1;
      if(L.race==='dwarf' && L.cls==='w_pal' && L.G.wp.id==='g_mace_4' && trialSuit(L.G,'plate',4)) return 2;
    }
    return 0;
  }
  // 绘画骨架和数据分开，肩宽、腰宽和脚步都由职业微调。单位是原画笔的逻辑像素。
  const ratios4={
    human:[15.4,17.6,10.9,7.65,11.75,1.12,16.2],
    dwarf:[10.6,16.9,13.5,10.5,12.65,1.41,15],
    elf:[19.2,17.5,8.65,6.35,11.18,.94,17.1],
    zhong:[15.8,17.3,10.25,7.5,11.7,1.05,16.4],
    kuafu:[21.4,23.1,16,11.2,13.05,1.65,21.1],
    qingqiu:[13.1,15.25,8.15,6.45,11.13,.925,13.5],
    brute:[17.4,21.3,15.75,10.95,12.35,1.55,19.2],
    bandit:[14.7,16.7,10.55,7.35,11.6,1.1,15.6],
    cultist:[15.3,17.15,9.95,7.4,11.55,1.01,15.7]
  }, bone4=new WeakMap();
  function body4(L){
    let p=bone4.get(L);if(p)return p;
    const race=Object.prototype.hasOwnProperty.call(ratios4,L.race)?L.race:'human',[leg,torso,sw,hw,hd,lim,arm]=ratios4[race]||ratios4.human;
    const cls=L.cls||'', plate=cls.endsWith('war')||cls.endsWith('pal'), magic=cls.endsWith('pri')||cls.endsWith('mag')||L.O.act==='cast', arrow=L.O.act==='shoot';
    const stance=plate?1.1:magic?.9:arrow?1:1.02;
    p={...L.B,leg,torso,sw:sw*(plate?1.06:magic?.94:1),hw,hd,lim:lim*(plate?1.04:magic?.96:1),arm,
      rig4:true,style4:race,cls4:cls,key4:race+cls+(L.G?'':L.O.c3),stance,plate,magic,arrow};
    bone4.set(L,p);return p
  }
  function stance4(B,wp,off,t,mv,ph,act,p,cast,release,draw,hit) {
    const s=B.sw,ak=B.arm,y=-B.leg-B.torso+2.4,walk=Math.sin(ph)*mv,step=Math.cos(ph)*mv,
     short=B.beard,
     wave=Math.sin(t*2.1)*.43*(1-mv),bob=wave+step*.8,blow=act==='slash',
     bow=wp==='bow'||wp==='jiaogong',staff=STAFFY[wp],twin=off==='dagger',guard=off&&!twin,
     up=blow?ease(cl(p/.32,0,1))*(1-ease(cl((p-.32)/.2,0,1))):0,
     down=blow?ease(cl((p-.32)/.2,0,1))*(1-ease(cl((p-.52)/.48,0,1))):0,
     pull=act==='shoot'?ease(cl(p/.18,0,1))*(1-ease(cl((p-.72)/.28,0,1))):0,
     burst=cast*Math.sin(release*PI),
     dx=-up*1.6+down*3.92+burst*1.87+walk*.68,
     lean=mv*.089+hit*(-.19)-up*.116+down*.16-cast*.043+burst*.146-.055*pull;
    const sx=s*.72,sy=y+.78,fx=-s*.68,fy=y+1;
    let wa=(twin?.91:wp==='yue'||wp==='gua'?.24:.345)+.04*wave+.074*walk;
    let x1=sx+ak*(.48+.158*walk),y1=sy+ak*(short?.54:.605)+bob,
        x2=fx-ak*.26-ak*.2*walk,y2=fy+ak*.756-bob,
        bx=3.2,by=1.28,ax=-1.83,ay=1.6;
    if(!wp){
      x1=sx+ak*(.164+.46*walk);y1=sy+ak*(.827-.17*Math.abs(walk))+wave;
      x2=fx-ak*(.14+.45*walk);y2=fy+ak*(.835-.16*Math.abs(walk))-wave;
      bx=1.3
    }else if(bow){
      // 持弓手向前送，弓弦在满弓时正对另一只手。
      x2=B.hd+6.15+Math.min(2.7,Math.max(0,(s-10)*.55))+1.28*walk+2.85*pull;
      y2=(Math.min(-21.58,fy+ak*.49))*(1-pull)+(fy-1.38)*pull+bob*.66;
      x1=lerp(fx-ak*.26-walk*ak*.4,x2-(wp==='jiaogong'?3:1.56)-9*(p<.5?draw:1-.17*release),pull);
      y1=lerp(fy+ak*.65+step,y2,pull);
      ax=-4;ay=4.5;bx=-1.6;by=3.1
    }else if(staff){
      x1=Math.max(B.hd+3.55,sx+.62*ak)+cast*1.96+walk*.74+(wp==='fuchen'?5.1:.48);
      y1=sy+ak*.465+bob-cast*(ak*.46)-burst*2.67;
      wa=(wp==='fuchen'?.891:.198)+.024*wave+.09*walk+.14*cast+.145*burst;
      x2=lerp(fx-ak*.236-3*walk,sx+2+5*burst,cast);
      y2=lerp(fy+ak*.681+step,fy-.35+1.95*burst,cast);
      ax=-3.1;ay=3.6;
    }else if(guard){
      x2=fx-ak*.597-3.4+1.83*walk+down*4.18-up*1.3+2.32*cast;
      y2=fy+ak*.588-bob-2.2*down-2*cast;
    }else if(twin){
      x1+=1.28;x2=fx-ak*.58-walk*3.7-down*1.64+up*2.64;
      y2=fy+ak*.534-bob-1.28*down;ax=1.86;ay=2.23;
    }
    if(blow){
      // 挥动围绕肩肘做圆弧，腕部在收势前略滞后，掌心始终跟随柄端。
      const arc=Math.sin(Math.PI*ease(cl((p-.32)/.2,0,1)));
      x1+=(sx+ak*.55-x1)*up+(sx+ak*.975-x1)*down+ak*.3*arc;
      y1+=(sy-ak*.72-y1)*up+(sy+ak*.42-y1)*down-ak*.29*arc;
      wa+=(-.48-wa)*up+(2.082-wa)*down;
      bx+=1.83*up-1.13*down;by+=up*.57;
    }else if(cast&&!staff){
      x1+=cast*3.24;y1-=cast*ak*.86;wa-=cast*.16;
      if(!guard&&!bow&&!twin){x2=lerp(x2,sx+3.9*burst,cast);y2-=ak*.804*cast}
    }
    return {dx,lean,down,up,step,walk,mv,
      a1:[bow?fx:sx,bow?fy:sy,((bow?fx:sx)+x1)*.5+bx,((bow?fy:sy)+y1)*.5+by,x1,y1],
      a2:[bow?sx:fx,bow?sy:fy,((bow?sx:fx)+x2)*.5+ax,((bow?sy:fy)+y2)*.5+ay,x2,y2],wa};
  }
  function foot4(h,side,B,q,bob){
    const leg=B.leg,reach=leg*.56+2.05,advance=side*q.walk,up=Math.max(0,-side*q.step);
    const stance=(B.hw*.85+B.lim*.42)*B.stance;
    const pos=side*stance*(1-q.mv*.71)+advance*reach+q.down*side*1.82+q.up*side*.52;
    // 抵消躯干前探、后仰产生的漂移；落地时两脚锚在各自的地面坐标。
    const dx=pos-q.dx,dy=leg-bob-up*(2.85+B.lim),sn=Math.sin(q.lean),cs=Math.cos(q.lean);
    const x=dx*cs+dy*sn,y=dy*cs-dx*sn-leg;
    return [h[0],h[1],lerp(h[0],x,.5)+side*.55+up*2.5,lerp(h[1],y,.46)-1.26*up,x,y]
  }
  function tail4(B,t,mv,ph,cast,hi){
    for(let i=hi;i>=0;i--){
      const w=Math.sin(t*2.05+i*.896)*.075+Math.sin(ph+i*.4)*mv*.13;
      c.save();c.translate(-4.75,-B.leg-.3);c.rotate(w-.422+i*.61+cast*.115); c.scale(hi<=1?1:.958,hi<=1?1:.91);
      shape('M1 -1Q-4 -2 -9 -9L-9 -6C-17 -12 -19 -9 -23 -18Q-31 -12 -25 -1L-27 -2Q-22 8 -9 5L-10 6.3Q-2 4 1 -1Z',i===1?'#fff6e6':'#fffdfa','#291920',1.16);
      shape('M-26 -10Q-27 -4 -18 .9L-21 -2Q-14 2.1 -8 1.54Q-3 2.8 .9 -1Q-3 4 -11 4L-10 3Q-20 6 -25 -1L-23.2 -.54Q-26 -4 -26 -10Z',i===1?'#e4ccc0':'#c3b2ad');
      shape('M-22.8 -16.7Q-26 -13 -26 -7Q-24 -13 -16 -6L-17 -8.3Q-14 -8.3 -12.7 -6.7Q-17 -10 -21.3 -11.2L-19 -10.4Q-22 -13 -22.8 -16.7Z','#db5540'); 
      shape('M-25.8 -6Q-23.3 -9 -20 -7.1Q-23.2 -10.3 -25.8 -6Z','#df4938');
      c.restore()
    }
  }

  // 脸稿按正面半径十二作画。发色/阴影/亮部、虹膜/透光、骨影、眉色各自随种族。
  const tones4={
    human:  ['#794326','#412431','#bd7340','#175176','#60bfd4','#db926b','#653523'],
    zhong:  ['#2a1e28','#17111a','#71606a','#843822','#e19a45','#e2a47e','#342034'],
    elf:    ['#f6d995','#c78954','#fff6c3','#186458','#64ddbe','#eaaa81','#915437'],
    dwarf:  ['#bc5122','#792e21','#ed8d42','#562c1e','#ed9745','#cb704b','#85321a'],
    kuafu:  ['#392229','#201521','#7e4935','#b53822','#ffaf42','#94422c','#291920'],
    qingqiu:['#fff9e9','#d3bfbb','#fffef4','#b63120','#ff8b2e','#e99d7d','#86493c'],
    brute:  ['#39262c','#251a1c','#7a4c36','#67261d','#dc7645','#873c2c','#291616'],
    bandit: ['#41262b','#21141b','#855037','#593928','#d37d42','#99593d','#30202b'],
    cultist:['#342343','#21152b','#795392','#12738b','#8beef7','#9f7782','#352530']
  };
  const edge4='#25171a',ivory4='#fff9e3',sun4='#ebaa47',jade4='#52ceae',sky4='#8cdbfa',red4='#b5342b';
  function form4(d,f,w=1.02,stroke=edge4){shape(d,f,w?stroke:null,w)}
  function line4(d,f=edge4,w=.7){shape(d,null,f,w)}
  function at4(x,y,s=1,a=0,s2=s){
    c.save();c.translate(x,y);if(a)c.rotate(a);if(s!==1||s2!==1)c.scale(s,s2)
  }
  function back4(B,O,hx,hy,r,t,flut,mv) {
    const k=B.style4, [hair,dark,shine]=tones4[k], breeze=Math.sin(t*2.2)*.075-mv*.28-flut*.13;
    at4(hx,hy,r/12);
    if(k==='elf'||k==='qingqiu'){
      at4(-6,1,1,breeze*.69);
      form4('M-5 -5Q-12 3 -9 10Q-8 21 -16 26L-10 24L-11 29Q-5 28 0 20L-.5 23Q7 17 8 4L4 -6Z',hair,1.25);
      shape('M-8 4Q-6 11 -7 19L-5 16Q-6 22 -12.5 24L-8 23L-9 27Q-3 24 2 10L2 13L4 5Z',dark);
      shape('M-7 6C-10 16 -6 18 -13 24Q-7 21 -6 9L-4 12L-4 5Z',shine);
      if(k==='elf'){
        form4('M-1 5Q-1 17 -5 22L-4 19Q-7 23 -14 24Q-7 19 -9 11L-9 5Z',hair,.78);
        line4('M-5 7Q-4 16 -9 21M-6 10L-6 14',shine,1.45);
        form4('M-10 10L-2 11L-2 14L-9 13Z',jade4,.78);
        ell(-6.4,12,1.23,1.35,sun4,.7);
      }
      c.restore()
    } else if(k==='kuafu'){
      at4(-1,-1,1,breeze*.56);
      form4('M-2 -11L-11 -11L-10 -8L-19 -9L-15 -4L-24 -3L-18 1L-26 6L-20 7Q-21 13 -25 15L-17 14L-19 21L-12 18L-13 24L-3 17L0 19L5 6Z',hair,1.38);
      shape('M-11 -7L-16 -7L-10 -3L-20 -3L-14 0L-22 5L-15 4L-22 13L-14 10L-15 14L-7 9L-6 15L0 9L-4 0Z',dark);
      shape('M-16 -3L-12 -3L-16 0L-10 -2L-10 1L-6 -2L-11 3L-17 5L-15 2.4L-21 5L-13 0Z M-17 8L-20 12L-14 7L-15 11L-12 6Z',shine);
      c.restore()
    } else if(k==='zhong'||k==='bandit'&&O.helm==='band'){
      at4(-7,-6,1,breeze*.84);
      form4('M2 -3C-13 -5 -10 12 -19 18Q-15 18 -12 15L-15 21Q-9 20 -6 14L-7 17Q-1 15 0 4Z',hair,1.2);
      shape('M-4 0Q-9 2 -9 8L-13 15Q-8 11 -6 5L-6 8L-2 3L-2 1Z',shine);
      form4('M1 -3L-4 -3L-5 3L.1 5Z',red4,.87);
      line4('M-1 -2L-2 3',sun4,1);
      c.restore()
    } else if(k==='dwarf'){
      at4(-9,2,.98,breeze*.64);
      twist4(-1,0,.86,0);c.restore();
    } else if(k==='human'&&B.magic){
      at4(-8,0,1,breeze*.7);
      form4('M1 -4Q-10 4 -7 10L-10 8Q-10 14 -4 16L-5 14L0 15L6 7L6 2Z',hair,1.1);
      shape('M-7 4L-8 8L-6 5L-5 7L-1 .5Z',shine);c.restore();
    }
    c.restore()
  }
  function elf4(x,y,r,skin){
    at4(x,y,r/12);
    form4('M-6 -1L-21 -7Q-18 2 -11 4L-7 5Z',skin,1.14);
    shape('M-18 -5L-8 -.6L-9 2Q-13 2 -14 -1L-13.5 -1.6Z','#d97d55');
    line4('M-15.5 -2L-9 -.1',ivory4,.55);
    form4('M-14 2L-14 7L-12 8L-11.5 3Z',sun4,.8);ell(-12.6,4,1.16,1.17,jade4,.54);c.restore()
  }
  function snake4(x,y,r,t){
    at4(x,y,r/12);
    for(const side of [-1,1]){
      at4(side<0?-10.7:10.3,3,side*.87,Math.sin(t*2.43+side*.7)*.13,.94);
      form4('M-.7 .6C8 3 -3 8 4 11L6 14Q4 17 .4 14C-2.8 7 4.4 5 -1.5 3Z',sun4,1.18);
      line4('M1.1 1.9L2.78 4M1.4 8L1.6 11',ivory4,.68);
      form4('M.2 11Q4 10 6.8 13L4.8 15L.8 14Z','#f6be3d',.9);
      ell(4,12.5,.78,.69,edge4,0);c.restore();
    }
    c.restore()
  }
  function knot4(x,y,r,pin) {
    at4(x,y,r/12);
    form4('M-7 -10Q-11 -18 -6 -19Q-.5 -20 .5 -15L.3 -9Z','#352631',1);
    shape('M-7 -16L-6 -18L-3 -18L-5 -17L-4 -14Z','#8b7381');
    form4('M-7 -12L1 -13L2 -11L-6 -9Z',red4,.8);
    if(pin){line4('M-11 -12L5 -16',edge4,2.35);line4('M-11 -12L5 -16',sun4,.94);ell(-10.5,-12,1.74,1.74,jade4,.73)}
    c.restore()
  }
  function fringe4(B,hair,dark,shine,helm) {
    const k=B.style4,cap=helm==='helm'||helm==='zhou'||helm==='hood';
    if(cap){
      if(k!=='brute'){
        form4('M-9 -5L-3 -7L-3 -5Q-6 -4 -6 1L-7 -.1L-8 3.9L-10 1Z',hair,.8);
        shape('M-8 -3L-6 -5L-7 -.4Z',shine);
        form4('M-8 -9L10 -7L11 -3L8 -5L8.5 -3.5L4 -5L2 -4L2.4 -5.8L-3 -4L-2.3 -5.2L-8 -3Z',hair,.82)
      }
      return
    }
    if(k==='brute')return;
    if(k==='qingqiu'||k==='elf'){
      form4(k==='elf'?'M-11 1Q-16 -11 -2 -13C5 -14 13 -10 12 -.5Q7 -2 6 -5L6.5 -3L3 -6L-2 -3L.2 -6Q-6 -4 -5 4L-7 3L-7 9Q-11 7 -11 1Z':'M-10 2C-14 -8 -7 -13 2 -12Q12 -12 11.5 -.91L8 -5L9 -3L5 -5L4 -4L3 -6Q0 -4 -2 -4L-.9 -6Q-6 -4 -5 2L-6 1L-6 7Q-10 6 -10 2Z',hair,1.02);
      shape('M-9 -4Q-10 3 -7 6L-7 -1L-6 .4L-5 -3L-2 -6L-6 -5L-3 -8Z M3 -8L9 -3L7 -7L10 -6L9 -9Z',dark);
      shape('M-11 -4Q-9 -11 1 -11L-2 -10L1 -9.7L-4 -8.1L-4 -9.7L-7 -7.1L-7 -8.1Z M3 -10L7 -9L9 -7L6 -8L7 -7Z',shine);
      line4('M-9 1Q-9 -2 -7 -4',ivory4,.55);
    }else if(k==='zhong'){
      form4('M-11 2L-12 -5Q-9 -14 2 -13Q15 -11 11 -.4L7 -5L8 -3L3 -6L1 -4L2 -5.9Q-3 -4 -5 -2L-5 3L-6 2L-7 6L-10 4Z',hair,1.12);
      shape('M-9 -5L-7 -3L-9 3L-8 -1L-10 1L-11 -3L-8 -7Z M-4 -4L0 -7L-4 -7Z M6 -7L10 -3L9 -7Z',dark);
      shape('M-10 -5Q-7 -12 1 -11L-1 -10L1 -9L-3 -8L-3.5 -9L-6 -7L-6 -8Z M4 -10L8 -8L9 -5L7 -7Z',shine);
      line4('M-9 -3L-8 -5',shine,.74);
    }else{
      const wild=k==='kuafu', spiky=wild||k==='dwarf'||k==='human'&&B.plate;
      form4(spiky?'M-10 2L-13 -1L-12 -4L-15 -6L-11 -7L-13 -10L-7 -10L-8 -14L-.5 -12L1 -15L6 -11L10 -12L10 -9L14 -8L11 -6L12 -2L8 -5L9 -3.7L5 -6L4 -4L2 -6L-1 -4L0 -6L-5 -3L-6 3L-7 2L-9 5Z':'M-10 3L-13 .2L-12 -3L-14 -4L-11 -6L-12 -10L-7 -10L-8 -12L-.3 -12L1 -14Q6 -13 9 -9L13 -9L11 -7L12 -2L8 -5L9 -2.7L5 -5L5 -3L3 -6L-3 -2L-.2 -6L-5 -4L-6 2L-7 1L-8 5Z',hair,1.12);
      shape('M-10 2L-11 -1L-10 -5L-13 -5L-8 -7L-9 -4L-4 -8L-1 -7L-6 -3L-8 2L-8 -.4ZM4 -7L8 -4L8 -6L10 -5L10 -7Z',dark);
      shape('M-11 -8L-5 -9L-5 -11L-1 -10L2 -12L6 -10L3 -10L5 -8L-1 -9L-3 -8L-4 -9Z M-10 -3L-8 -5L-9 -.4Z M6 -8L10 -8L9 -7Z',shine);
      if(wild)line4('M-8 -9L-5 -8M-.9 -10L1 -10','#ef9866',.68)
    }
  }
  function ear4(k){
    for(const side of [-1,1]){
      at4(side<0?-7.24:7.3,-5.18,side*.9,.14*side,side<0?1:.94);
      form4('M-3 -4Q-1 -11 6 -15L5 -8L6 -9L3 1Z',ivory4,1.16);
      shape('M-1.5 -4L4.6 -12L3 -3L1 -5L1 -3Z','#d94e3d');shape('M.8 -6L3.4 -10L2.4 -5L2 -6Z','#ffb680');
      c.restore()
    }
  }
  function twist4(x,y,s,angle){
    at4(x,y,s,angle);
    form4('M-2 -.3L0 -1.5L2 -.5L2.5 2L1.3 3L2.2 4.1L1.2 6L2 9L-.5 11L-2 8L-1 6L-2.5 4L-1.7 2.7L-2.6 1Z','#bc5122',1.02);
    line4('M-2 .6L1 2.3L-1.4 4L.6 5.2','#692622',.72);
    form4('M-2 5.8L2 5.4L2 7.7L-2 8Z',sun4,.72);
    line4('M-1.35 6.85L.18 6.73',ivory4,.62);c.restore()
  }
  function beard4(B,hair,dark,shine,focus) {
    twist4(-3.66,11,.85,.21);twist4(8,10,.82,-.23);
    form4('M-10 1L-6 4L3 5L11 3L12 9L10 8L9 13L7.8 12L5 15L3 13L1 16L-1 13L-5 14L-4.5 11L-10 12L-9 8L-11 8Z',hair,1.13);
    shape('M-9 4L-1 10L-5 9L.5 14L-3 12L-3 13L-7 10L-5 10Z M4 10L5 14L7 10Z M9 7L10 10L11 5Z',dark);
    shape('M0 10L3 11L1 14Z M6.6 10L8 9L7 12Z',shine);
    if(focus>.69)ell(5,8.8,2.41,1.48,edge4,0);
    else shape('M1.9 8.2Q5 9 8.3 7.9Q6 11 3.7 9.6Z',edge4);
    form4('M5.8 5.5Q8 3.5 11.1 6Q13 7.4 14 4.8Q14.8 11.5 6 7Q-2 13 -6.4 5.2Q-4.5 6.4 -2 5Q2 3 5.8 5.5Z',hair,.96);
    shape('M-4 6L2 5.4L-.2 7L3 6.5Q-1.8 9 -4 6ZM9 5.7L12 7.3L10 7Z',shine);
    form4('M3.2 4C3 2 10 1.3 10 4.6C10 7.3 2.7 7 3.2 4Z','#ea854e',.88);
    shape('M3.8 4.1Q5.5 2.1 8.5 3L6 3.4L6.8 4Z','#ffba83');ell(7.6,3.4,.77,.34,ivory4,0)
  }
  function eye4(B,far,blink,focus,hue,fire,brow){
    const who=B.style4, fox=who==='qingqiu',elf=who==='elf',cult=who==='cultist',fierce=!!(B.beard||B.brow),tease=B.cls4.endsWith('rog')||who==='bandit',
      kind=(elf||fox||B.magic)&&!cult&&!fierce,u=(fierce?.9:1)*(tease?.89:1),height=(fierce?.81:elf?1.05:1)*(tease?.84:1)-focus*.084;
    at4(far?8.12:-.25,far?1.43:1.63,far?-.8*u:u,(far?-.043:.036),height);
    if(blink)line4('M-2.6 -.42Q-.5 1.35 2 .1',edge4,.91);
    else if(cult){
      form4('M-3.06 -1.82L2 -.18Q1.71 3.1 -1.28 2Q-3 1.8 -3.06 -1.82Z',hue,.98);
      shape('M-2.6 -.94L1.46 .21L.1 1.61L-1.93 .76Z',fire);
      shape('M-.34 -.6L.68 -.34L.18 1.89L-.48 .3Z',ivory4);
      shape('M-3.97 -2.3L-2.1 -2L-2.93 -3L2.1 -.5L2.5 .53Z',edge4)
    }else{
      shape(fierce?'M-2.65 -2L2.44 -.75Q3.4 2.7 -.4 2.88Q-3.26 2.7 -2.65 -2Z':'M-2.6 -1.02Q0 -2.9 2.23 -1.18Q2.9 2.45 -.17 2.65Q-3.1 2.65 -2.6 -1.02Z','#fffcf1');
      const dx=far?-.59:.52;
      ell(dx,.12,2,2.76,edge4,0);
      ell(dx,.19,1.54,2.14,hue,0);
      ell(dx,1.18,1.29,.99,fire,0);
      ell(dx,-.48,fox?.81:1,1.95,edge4,0);
      ell(dx+(far?-.6:.61),-1.09,.64,.67,'#fffef7',0);
      ell(dx+(far?.55:-.65),1.4,.3,.34,ivory4,0);
      shape(kind?'M-4 -2.7L-2.1 -1.84L-2.8 -3.17Q-1 -2.32 -.4 -2.71Q1.16 -2.92 2.6 -1.06Q-.43 -2.55 -2.44 -.08Z':fierce?'M-3.18 -2.88L2.6 -1.11L2.41 -.09Q.46 -1.61 -2.36 -1.06Z':'M-3.32 -2.53L-2.3 -2L-2.67 -2.9Q.73 -3.55 2.58 -.68Q.15 -2.26 -2.38 -.55Z',edge4);
      if(elf||fox)line4('M-2.36 1.94L-1.59 2.42',brow,.48)
    }
    c.rotate((fierce?.24:tease?.12:B.plate?.08:-.023)+focus*.27);
    c.translate(0,focus*.47);
    if(fierce||cult){
      form4('M-4.68 -3.52Q-1.8 -5.8 2.41 -3.42L2.31 -1.82L-1.5 -2.82L-3.6 -2.31L-2.96 -3.31Z',brow,.55);
      if(B.beard)shape('M-2.3 -3.69L-.28 -4L1.9 -2.8Z','#ca713a');
    }else if(!kind)form4('M-3.56 -3.73Q-1.5 -5.17 2.14 -3.18L2.09 -2.36Q.1 -3.87 -3.14 -3.36Z',brow,.42);
    else line4('M-2.91 -3.66Q-.54 -4.94 1.75 -3.49',brow,.78);
    c.restore()
  }
  function visage4(B,O,hx,hy,r,helm,blink,focus,G){
    const k=B.style4,heavy=k==='kuafu'||k==='brute',foxy=k==='qingqiu',elf=k==='elf',bold=k==='bandit',cult=k==='cultist',
      hair=tones4[k],accent=cult&&O.c3==='#b8e070'?'#c9f071':O.c3;
    at4(hx,hy,r/12);
    if(foxy)ear4(k);
    const face=heavy?'M-11 -1Q-10 -11 -1 -11C10 -12 12 -6 12 -.38L11 6L8.8 11L-.4 10L-6 6Z':
      B.beard?'M-10 -1Q-9 -11 3 -10Q15 -8 12 5L5 9L-5 8L-10 4Z':
      k==='zhong'||elf?'M-10 -.4Q-10 -10 -.5 -11C7 -12 12 -7 11.8 -.54Q12 8 4 10.98Q-7.4 10 -10 -.4Z':
      'M-10 -.5Q-10 -10 -.2 -10.4C6 -11.5 11 -8 11.7 -1Q12.76 8 3.4 10.67Q-7 10.35 -10 1Z';
    if(cult)form4(face,'#bfb1bd',1.12);
    else form4(face,B.beard?'#f5bc88':B.snake?'#d89153':k==='human'?'#f9cf9e':foxy?'#ffe6cc':B.skin,1.13);
    shape('M-8 -4L8 -5L11 -2L10 -1L7 -4L5 -3L2 -4L-.9 -3L.6 -4L-4.1 -1C-5 2 -1 8 3 10Q-1 9.45 -6.5 4Z',hair[5]);
    if(heavy||bold){
      shape('M-3 5L2 6L4 9L.1 8.5Z M7 8L10.5 5L9.4 8Z',hair[5]);
      if(heavy)shape('M7.6 3L11.1 2L9 4Z','#fdc58c');
    }
    if(!elf&&!foxy&&helm!=='hood'){
      form4(heavy||B.beard?'M-8 .4Q-12 -3 -14 1Q-14 5 -9 6L-6 5':'M-6.6 1Q-12 -2 -11 2.65Q-9.7 5.7 -6 5Z',B.skin,.94);
      shape(heavy||B.beard?'M-12.6 1.6Q-11.7 0 -9.4 2L-11.2 2L-10 3.9Z':'M-9.56 1.67Q-8.5 .3 -7 2L-8.68 2L-7.8 3.68Z',hair[5]);
      if(B.beard||bold||k==='zhong')ell(heavy||B.beard?-12:-9,5.43,1.19,1.43,k==='zhong'?jade4:sun4,.76);
    }
    if(cult){
      shape('M-6 .86L-3.5 -2.3L-.1 -3L3.9 -.13L9 -2L11.41 -1.87L10.81 3L6.58 4L4 2.76L.27 4.3L-3 2Z','#35263a');
      shape('M-3.1 3L1 4L-.3 7L-1 5L-2.74 6.5Z M7.6 4.17L10 3L9 6Z','#663c70');
      form4('M3.6 -5L5 -2.45L3.56 -.64L2.42 -2.5Z',accent,.53)
    }else if(foxy||elf||!B.brow&&!B.plate){
      ell(-2,5.05,1.91,.9,'#e88b70',0,.16);ell(9.5,4.6,.97,.61,'#eb9273',0);
      line4('M-3.13 5.51L-2.42 4.66M-2.04 5.54L-1.3 4.66','#b85942',.36)
    }
    if(foxy){
      shape('M-5 1.4L-2 3.55L-4.63 2.9ZM-5.3 3.09L-2.45 4.1L-4.3 4.1ZM11.17 1.6L9.3 3.34L10.9 2.89Z',red4);
      shape('M3.8 -5L5 -2.3L3.8 -.7L2.65 -2.34Z',red4)
    }
    if(heavy){
      if(B.snake){
        form4('M-7 1L-2.6 3.6L-6.38 3.4L-.07 6L-4.44 5.9L1.4 8.46L-4.8 7.43Z','#a62e25',.46,'#6a311d');
        shape('M3.5 -6L5 -2.5L3.44 -.79L2.1 -3ZM9 5.3L11 3.6L10.8 5.56Z','#9c221a');
      }else{
        line4('M-5 -3L-2 5L-1.08 4.3L.4 6.2','#843729',.79);
        shape('M-5.28 6L-2 6.76L3 9.26L6.62 9.15L10.7 7.17L9.6 11.5L6.37 11.34L4 13L2 11L-2 10Z','#362226')
      }
    }
    if(bold){
      line4('M-3.06 -2L-1.1 6.3M-2.4 4L-1.03 3.69','#8a3728',.83);
      shape('M-5 4.2L-1.73 5.18L-4 5.64Z','#f8b36c');
    }
    for(let n=0;n<2;n++)eye4(B,n,blink,focus,hair[3],cult?accent:hair[4],hair[6]);
    if(B.beard)beard4(B,hair[0],hair[1],hair[2],focus);
    else{
      if(heavy)form4('M4 2L6.6 4.16L5.38 5.18L3.41 4.77',hair[5],.78);
      else line4('M4.45 3.3L5.07 4.06L4.33 4.26',heavy?'#793520':'#af6745',.49);
      if(!O.mask){
        if(focus>.68||cult&&O.hi){
          form4('M2.16 6L7.38 5.52Q7.35 8.33 4.95 8.57Q2.95 8.5 2.16 6Z','#762e30',.68);
          shape('M3.33 7.7Q5.9 6.13 6.54 7.26Q5.13 9 3.33 7.7Z','#f07e65');
        }else if(heavy)form4('M1 6.55L7.51 6L8.85 7.6L3.52 8Z',ivory4,.89);
        else if(bold)line4('M1.72 6Q5.21 7.39 7.8 5.18',edge4,.86);
        else line4(cult||B.plate?'M2.16 6.72L6.16 6L7.25 6.32':'M2.36 6.09Q4.47 7.7 6.69 5.68','#612f2b',.77)
      }
    }
    if(O.mask){
      const scarf=G?G.maskCol:O.c2;
      form4('M-8 3.39L4.83 2.57L11.7 3.76Q11.2 10 4.37 11.73L-1.5 11L-7.4 7Z',scarf,1.11);
      shape('M-6.6 5.09L3.81 8L10.75 4.64L6.74 8.09L9.1 7L4.4 10.52L-4.47 8.39L1.47 9.02Z','rgba(18,10,19,.44)');
      line4('M-3.91 4.47L4.8 3.61L10 4.43','rgba(255,230,211,.46)',.7);
      if(bold)form4('M-4 4L-1 5.37L-3.6 8.01L-5 5.79Z',accent,.66)
    }
    fringe4(B,hair[0],hair[1],hair[2],helm);
    c.restore()
  }

  // 营地与敌对人物的专门轮廓。头饰保持旧帽檐的位置，法冠与披帛随呼吸轻动。
  function spark4(x,y,s,hue) {
    at4(x,y,s);
    form4('M0 -5L1.46 -1.36L4 0L1.66 1.04L0 5L-1.17 1.36L-3.6 0L-1.33 -.83Z',hue,.86);
    shape('M0 -4L.2 .16L-2.7 -.2L-.9 -.8Z',ivory4);c.restore()
  }
  function crest4(x,y,w,fac,shine,t) {
    at4(x,y,w,Math.sin(t*2.12)*.053);
    form4('M1 3Q-4 -4 -11 3L-10 1L-16 4Q-13 -3 -4 -5Q-1 -6 3 -5L2 -8Q8 -5 5 1Z',fac,1.05);
    shape('M-13 1L-9 -2L-9 -.5L-5 -1.48L-1 -1L1 .2L4 -3L3 1Z','#702235');
    line4('M-6 -3Q-3 -4 2 -3',shine,.7);
    form4('M-1 1L4 .5L2.9 5L-1 5Z',sun4,.96);c.restore()
  }
