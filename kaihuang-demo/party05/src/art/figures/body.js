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
  const FXC = { arcane: '130,180,255', holy: '255,214,120', shadow: '190,120,255', talisman: '255,150,70' };
  function look(race, cls, tier) { const e = OUTFIT[cls] || OUTFIT.plain, o = Array.isArray(e) ? e[Math.max(0, Math.min(2, tier || 0))] : e; return { B: BUILD[race] || BUILD.human, O: o, race, cls, tier: tier || 0 } }
  /* 头顶上要留多高（按头的半径算），取景用 */
  function top(L) { const h = L.O.helm, r = L.B.hd; if (L.G) return r * Math.max(L.B.ear === 'fox' ? 1.8 : 1.4, L.G.head ? L.G.head.top || 1.5 : 0); return r * (h === 'witch' ? 3 : h === 'zhou' ? (L.O.hi > 1 ? 2.6 : 2.1) : h === 'helm' ? (L.O.hi ? 2.4 : 2) : h === 'guan' ? (L.O.hi ? 2.4 : 2) : h === 'antler' ? 2.5 : h === 'douli' ? 1.7 : h === 'hood' ? (L.O.hi > 1 && L.O.wp === 'bow' ? 2.6 : 1.55) : L.B.ear === 'fox' ? 1.8 : 1.4) }
