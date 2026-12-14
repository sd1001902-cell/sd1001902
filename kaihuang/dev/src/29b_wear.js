/* ================= 装备穿在人身上的样子（2026-12-15） =================
   人身上看得见的六个部位——武器、头、胸（连肩和披风）、手、腿、鞋——各按实际穿的那件装备画。戒指、饰品不上身。
   一件装备的样子 = 画法 k（跟着职业 × 阵营走：西陆板甲 / 东土札甲，尖帽 / 高冠……）
                  + 精致程度 e（0 白装；1–5 绿装五档；6 蓝装）+ 配色 c1 主 c2 暗 c3 饰 c4 披风盔缨
                  + 花样 v（用装备 id 算出来的固定数，同一件永远一个样）+ 单独设计 u。
   · 单独设计：下面的 WEAR_U 按装备 id 查（或者在 11_items.js 那件装备上直接写 look: {…}，格式一样）。
       { u: '画法名', pal: [c1, c2, c3, c4], e: 精致程度, fx: 出手的光 }——u 对应 UNQ 里同名的画法；
       只写 pal / e 不写 u 也行：形状走通用的，颜色用自己的。
   · 没有单独设计的：按 部位 + 材质 / 武器类型 + 档次 + 品质 走通用画法；高过五档的绿装和没单独设计的蓝装，
     再用 id 算出来的数换色调、挑花样，保证各不相同。
   · 用法：WEAR.look(职业, 种族, 阵营, { weapon: id, head: id, chest: id, hands: id, legs: id, feet: id })
           → 一个能交给 FIG.draw / drawHuman / paintLook 的长相。WEAR.botEq(职业, 等级, 名字) 给电脑队友配一身。
   原来按档次的 FIG.look(种族, 行头, 档次) / mkLook(职业, 种族, 阵营, 档次) 一点没动（敌人、主城的人还用它）。 */
const WEAR = (() => {
  const { fs, poly, ell, limb, glow, sh, hex, lerp, cl, sleeveCuff } = FIG.h, INK = '#17110d', TAU = Math.PI * 2, PI = Math.PI;
  let c = null;
  /* —— 颜色 —— */
  const rgb = h => { const n = parseInt(hex(h).slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255] };
  const hx3 = (r, g, b) => '#' + ((1 << 24) | (cl(Math.round(r), 0, 255) << 16) | (cl(Math.round(g), 0, 255) << 8) | cl(Math.round(b), 0, 255)).toString(16).slice(1);
  const mix = (a, b, k) => { const A = rgb(a), B = rgb(b); return hx3(A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k) };
  const dk = (h, k) => mix(h, '#000000', 1 - k), lt = (h, k) => mix(h, '#ffffff', k);
  const hueRot = (h, deg) => { const [r, g, b] = rgb(h), a = deg * PI / 180, C = Math.cos(a), S = Math.sin(a); return hx3(r * (.213 + .787 * C - .213 * S) + g * (.715 - .715 * C - .715 * S) + b * (.072 - .072 * C + .928 * S), r * (.213 - .213 * C + .143 * S) + g * (.715 + .285 * C + .14 * S) + b * (.072 - .072 * C - .283 * S), r * (.213 - .213 * C - .787 * S) + g * (.715 - .715 * C + .715 * S) + b * (.072 + .928 * C + .072 * S)) };
  const hash = s => { let n = 2166136261; for (let i = 0; i < s.length; i++) { n ^= s.charCodeAt(i); n = Math.imul(n, 16777619) } return n >>> 0 };
  const GOLD = '#f0c860', RED = '#c8321f', BONE = '#e8dcc0', IRON = '#8d949c', WOOD = '#6a4a2e', CYAN = '#7fe0ff', STRAW = '#c8a860', FURC = '#9a9282';

  /* —— 画笔：路径用 SVG 那种写法（M L C Q Z，绝对坐标），坐标先过一个框（原点 + 横竖倍数） —— */
  const PC = {}; let FX = 0, FY = 0, KX = 1, KY = 1;
  function parse(d) { let a = PC[d]; if (a) return a; a = []; const re = /([MLCQZ])|(-?\d*\.?\d+)/g; let m, cur = null; while ((m = re.exec(d))) { if (m[1]) { cur = [m[1]]; a.push(cur) } else cur.push(+m[2]) } return PC[d] = a }
  const fr = (x, y, kx, ky) => { FX = x; FY = y; KX = kx; KY = ky === undefined ? kx : ky };
  const X = u => FX + u * KX, Y = v => FY + v * KY;
  function P(d) { c.beginPath(); for (const s of parse(d)) { const k = s[0]; if (k === 'Z') { c.closePath(); continue } const n = k === 'C' ? 6 : k === 'Q' ? 4 : 2; for (let i = 1; i + n <= s.length; i += n) { if (k === 'M' && i === 1) c.moveTo(X(s[i]), Y(s[i + 1])); else if (n === 2) c.lineTo(X(s[i]), Y(s[i + 1])); else if (n === 4) c.quadraticCurveTo(X(s[i]), Y(s[i + 1]), X(s[i + 2]), Y(s[i + 3])); else c.bezierCurveTo(X(s[i]), Y(s[i + 1]), X(s[i + 2]), Y(s[i + 3]), X(s[i + 4]), Y(s[i + 5])) } } }
  const S = (d, fill, lw, st) => { P(d); fs(fill, lw, st) };                                      // 填色 + 勾墨线
  const T = (d, col, w) => { P(d); c.strokeStyle = col; c.lineWidth = w || 1; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke() };   // 只描一道
  const TI = (d, col, w) => { T(d, INK, w + 2); T(d, col, w) };                                    // 先垫墨再描色
  const inside = (d, fn) => { P(d); c.save(); c.clip(); fn(); c.restore(); P(d); fs(null, 1.3) };  // 在一块形状里面画花纹，画完再勾一遍边
  const box = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(X(x), Y(y), w * KX, h * KY) };
  const dark = (x, y, w, h, a) => box(x, y, w, h, 'rgba(0,0,0,' + (a || .2) + ')'), lite = (x, y, w, h, a) => box(x, y, w, h, 'rgba(255,255,255,' + (a || .2) + ')');
  const dot = (x, y, r, col, lw) => ell(X(x), Y(y), r, r, col, lw === undefined ? .8 : lw);
  const spark = (x, y, r, col) => poly([x, y - r, x + r * .3, y - r * .3, x + r, y, x + r * .3, y + r * .3, x, y + r, x - r * .3, y + r * .3, x - r, y, x - r * .3, y - r * .3], col, 0);
  const gem = (x, y, rx, ry, col, lw) => poly([x, y - ry, x + rx, y, x, y + ry, x - rx, y], col, lw === undefined ? .8 : lw);
  /* 一排毛边：从 (x0,y0) 到 (x1,y1)，毛尖朝 (nx,ny) 方向伸 d */
  function fur(x0, y0, x1, y1, n, d, col, nx, ny, lw) { const a = [x0, y0]; for (let i = 0; i < n; i++) { const k0 = (i + .5) / n, k1 = (i + 1) / n, j = (i % 2 ? .7 : 1) * d; a.push(lerp(x0, x1, k0) + nx * j, lerp(y0, y1, k0) + ny * j, lerp(x0, x1, k1), lerp(y0, y1, k1)) } poly(a, col, lw === undefined ? 1 : lw) }
  /* 绕着一个点晃：盔缨、羽毛、飘带 */
  function sway(ux, uy, ang, fn) { const ox = FX, oy = FY; c.save(); c.translate(X(ux), Y(uy)); c.rotate(ang); FX = -KX * ux; FY = -KY * uy; fn(); c.restore(); FX = ox; FY = oy }
  const glw = (x, y, r, rgbs, a) => glow(x, y, r, 'rgba(' + rgbs + ',.9)', a);

  /* —— 单独设计：按装备 id 查。加一件新的：这里加一行，UNQ 里加一个同名画法 —— */
  const CRY = ['#4a5364', '#2c3340', '#8fe6ff', '#39466a'];       // 星骸一路的配色：暗石、青晶
  const WEAR_U = {
    /* 精英任务的蓝武器（灰鬃是头老狼） */
    b_q5_staff: { u: 'wolfstaff', pal: [BONE, '#5a4636', RED, '#8a8478'] },
    b_q5_bow: { u: 'sinewbow', pal: ['#6a4a30', '#e4d8bc', RED, '#8a8478'] },
    b_q5_dagger: { u: 'fang', pal: [BONE, '#4a3a2e', RED, '#8a8478'] },
    b_q5_sword: { u: 'riftsword', pal: ['#cfd6dc', '#5a5f66', '#b0a48c', '#8a8478'] },
    b_q5_mace: { u: 'wolfmace', pal: ['#8a9098', '#4a4e56', '#e8c060', '#8a8478'] },
    /* 星陨遗迹 · 朱厌（白头红脚的凶猿） */
    d1_hands: { u: 'scav', pal: ['#b8a888', '#6a5a44', '#a03a2a', '#d8ccb0'] },
    d1_feet: { u: 'earth', pal: ['#a8733c', '#3a2a1e', '#d8c8a0', '#6a4a2e'] },
    d1_legs: { u: 'zhuyan', pal: ['#a8322a', '#4a1c18', GOLD, '#f4ecd8'] },
    d1_feet2: { u: 'nest', pal: ['#c8a860', '#7a5a30', '#a8442e', '#e8d8a8'] },
    d1_hands2: { u: 'ape', pal: ['#8a3a26', '#3e1c14', BONE, '#c85a3a'] },
    d1_feet3: { u: 'irontoe', pal: ['#7a828c', '#3a3e46', '#a4acb8', '#4a3a2e'] },
    /* 星陨遗迹 · 诸怀（四只角的牛形凶兽）；这一关满地晶尘 */
    d2_legs: { u: 'dust', pal: ['#6a5a92', '#3c3260', CYAN, '#c8b8f0'] },
    d2_chest: { u: 'zhuhuai', pal: ['#96643c', '#3e2a1e', BONE, '#4a3626'] },
    d2_hands: { u: 'fourhorn', pal: ['#8a929c', '#4a4e58', BONE, '#c8a04a'] },
    d2_chest2: { u: 'dust', pal: ['#5c4f86', '#33295a', CYAN, '#4a3f72'] },
    d2_legs2: { u: 'mane', pal: ['#5a4030', '#2a1c14', '#c8b490', '#3a2a20'] },
    d2_chest3: { u: 'shell', pal: ['#56627a', '#2e3644', '#9fe8ff', '#35406a'] },
    /* 星陨遗迹 · 碎星巨像 */
    d3_staff: { u: 'starstaff', pal: CRY }, d3_bow: { u: 'starbow', pal: CRY }, d3_dagger: { u: 'stardagger', pal: CRY },
    d3_sword: { u: 'golemblade', pal: ['#7a7e88', '#3c3e46', '#8fe6ff', '#39466a'] }, d3_mace: { u: 'sealmace', pal: ['#e8e0cc', '#6a6458', GOLD, '#8fe6ff'] },
    d3_head: { u: 'starhood', pal: ['#2e3470', '#1a1e48', GOLD, '#8fe6ff'] }, d3_head2: { u: 'gazer', pal: ['#6a4a34', '#33241a', '#d8b050', '#8fe6ff'] }, d3_head3: { u: 'golem', pal: ['#6c7078', '#3a3c44', '#8fe6ff', '#4a4e58'] },
  };

  /* —— 一件装备 → 它穿在这个职业、这个阵营的人身上的样子 —— */
  const WOUT = { warrior: 'war', paladin: 'pal', hunter: 'hun', rogue: 'rog', priest: 'pri', mage: 'mag' }, VIS = { weapon: 1, head: 1, chest: 1, hands: 1, legs: 1, feet: 1 };
  const CAPE_E = { w_war: 0, w_hun: 0, w_rog: 0, w_pri: 0, w_pal: 4, e_war: 4, e_pal: 4 };      // 胸甲到几档才带披风（没写的职业不披）
  const BODY = { cloth: ['robe', 'hanfu'], leather: ['leather', 'duanda'], plate: ['plate', 'lamellar'] }, MAT = { robe: 'cloth', hanfu: 'cloth', leather: 'leather', duanda: 'leather', plate: 'plate', lamellar: 'plate', tunic: 'cloth' };
  const WKIND = { staff: ['staff', 'fuchen'], bow: ['bow', 'jiaogong'], dagger: ['dagger', 'dagger'], sword: ['sword', 'dao'], mace: ['hammer', 'gua'] }, WOFF = { dagger: ['dagger', 'dagger'], sword: ['kite', 'round'], mace: ['sun', 'round'] };
  const IC = {}, SC = {}, LC = {}, DRAB = '#6e665a';
  function idiom(cls, fac) {
    const key = (fac === 'star' ? 'e_' : 'w_') + (WOUT[cls] || 'war'); if (IC[key]) return IC[key];
    const arr = FIG.OUTFIT[key], cape = (arr.find(o => o.cape) || {}).cape;
    return IC[key] = { key, fl: WOUT[cls] || 'war', E: fac === 'star' ? 1 : 0, O: arr[0], P: arr.map(o => ({ c1: o.c1, c2: o.c2, c3: o.c3, c4: o.cape || cape || mix(o.c1, o.c2, .5) })) };
  }
  /* 配色跟着档次走：白装灰旧，低档绿装素，往上越来越亮、越来越多金 */
  function palAt(I, e) {
    const g = [-1, -.45, 0, .5, 1, 1.5, 2, 2][cl(e, 0, 7)], P = I.P, a = g <= 1 ? P[0] : P[1], b = g <= 0 ? P[0] : g <= 1 ? P[1] : P[2], k = g <= 0 ? 0 : g <= 1 ? g : g - 1;
    const o = { c1: mix(a.c1, b.c1, k), c2: mix(a.c2, b.c2, k), c3: mix(a.c3, b.c3, k), c4: k < .5 ? a.c4 : b.c4 };      // 披风盔缨不调色：蓝的和红的混出来是脏紫
    if (g < 0) { const d = -g; o.c1 = mix(o.c1, DRAB, .42 * d); o.c2 = mix(o.c2, '#3e3830', .4 * d); o.c3 = mix(o.c3, '#7a6e5c', .85 * d); o.c4 = mix(o.c4, '#5a544a', .45 * d) }
    else if (g === 0) o.c3 = mix(o.c3, '#8a7a5e', .5);
    return o;
  }
  function spec(id, cls, fac) {
    const it = typeof ITEM !== 'undefined' ? ITEM[id] : null; if (!it || !VIS[it.slot]) return null;
    const key = id + '|' + cls + '|' + fac; if (SC[key]) return SC[key];
    const I = idiom(cls, fac), U = it.look || WEAR_U[id] || null, v = hash(id), slot = it.slot;
    const e = U && U.e !== undefined ? U.e : it.q <= 0 ? 0 : it.q === 1 ? (it.tier !== undefined ? 1 + Math.min(4, it.tier) : cl(Math.round(it.il / 2), 1, 5)) : it.q === 2 ? 6 : 7;
    let p = palAt(I, e);
    /* 没单独设计的蓝装、五档以上的绿装：按 id 换一种色调，别跟同档的撞脸 */
    if (!U && (it.q >= 2 || (it.q === 1 && it.tier > 4))) { const d = [-26, -13, 13, 26, 40][v % 5]; p = { c1: hueRot(p.c1, d), c2: hueRot(p.c2, d), c3: p.c3, c4: hueRot(p.c4, d * .6) } }
    if (U && U.pal) p = { c1: U.pal[0], c2: U.pal[1], c3: U.pal[2], c4: U.pal[3] || p.c4 };
    const s = { id, slot, e, hi: e >= 5 ? 2 : e >= 3 ? 1 : 0, v, u: U && U.u || null, q: it.q, c1: p.c1, c2: p.c2, c3: p.c3, c4: p.c4, E: I.E, fl: I.fl, fx: U && U.fx || null, mat: it.at || null };
    if (slot === 'weapon') { const wt = it.wt, own = typeof CLS !== 'undefined' && CLS[cls] && CLS[cls].wt === wt, k0 = I.O.wp === 'yue' ? 'gua' : I.O.wp; s.k = own || !WKIND[wt] ? k0 : WKIND[wt][I.E]; s.off = own || !WKIND[wt] ? I.O.off || null : (WOFF[wt] || [])[I.E] || null }
    else if (slot === 'head') { s.k = I.O.helm; headMeta(s) }
    else { const own = !it.at || MAT[I.O.body] === it.at; s.k = own ? I.O.body : BODY[it.at][I.E]; s.mat = it.at || MAT[I.O.body] }
    s.c1f = dk(s.c1, .8);
    if (slot === 'hands' || slot === 'feet') { const LEA = ['#5e5244', '#5a3e28', '#6a4830', '#7a5432', '#7a5a3c', '#4a4250', '#5a4636', '#5a4636'][cl(e, 0, 7)]; s.ca = U && U.pal ? s.c1 : s.mat === 'plate' ? s.c1 : s.mat === 'leather' ? mix(LEA, s.c2, .25) : s.c2; s.caf = dk(s.ca, .8) }
    if (slot === 'legs') { s.pants = s.k === 'lamellar' ? '#2a2420' : s.k === 'robe' || s.k === 'hanfu' ? dk(s.c1, .6) : s.c2; s.pantsF = dk(s.pants, .8) }
    return SC[key] = s;
  }
  /* 头上这件盖不盖头发（cover，跟原来 O.helm 的几种叫法一致）、头顶要留多高（top，按头的半径算） */
  function headMeta(s) {
    const e = s.e, k = s.k, u = s.u;
    if (u) { s.cover = u === 'starhood' ? 'hood' : 'helm'; s.top = u === 'golem' ? 2.2 : u === 'starhood' ? 1.75 : 1.6; return }
    s.cover = k === 'helm' ? 'helm' : k === 'zhou' ? 'zhou' : k === 'hood' ? (e <= 1 ? 'helm' : 'hood') : k === 'band' ? 'band' : k === 'guan' ? 'guan' : '';
    s.top = k === 'helm' ? (e >= 5 ? 2.6 : e >= 4 ? 2.15 : e >= 3 ? 1.75 : 1.5) : k === 'zhou' ? (e >= 5 ? 2.75 : e >= 3 ? 2.2 : 1.55) : k === 'witch' ? [1.9, 1.9, 2.45, 3.05, 3.2, 3.3, 3.3, 3.3][e] : k === 'hood' ? (s.fl === 'hun' ? (e >= 5 ? 2.65 : e >= 3 ? 2.1 : 1.6) : s.fl === 'pri' && e >= 5 ? 2.1 : 1.65) : k === 'douli' ? 1.8 : k === 'antler' ? (e >= 4 ? 2.75 : e >= 2 ? 2.4 : 2) : k === 'guan' ? (e >= 5 ? 2.6 : e >= 4 ? 2.4 : e >= 3 ? 2.15 : 1.9) : k === 'circlet' ? (e >= 5 ? 2 : 1.45) : k === 'band' ? (e >= 4 ? 2.4 : 1.45) : 1.5;
  }
  /* 什么都没穿的那个部位：粗布衣裤 */
  const PLAIN = { chest: { e: 0, hi: 0, v: 0, u: null, k: 'tunic', mat: 'cloth', c1: '#7a6a54', c2: '#4e4234', c3: '#a08c6c', c4: '#5a4e40', c1f: '#625543' }, legs: { e: 0, hi: 0, v: 0, u: null, k: 'tunic', mat: 'cloth', c1: '#6a5c48', c2: '#4e4234', c3: '#8a7a5e', c4: '#4e4234', c1f: '#554a3a', pants: '#4e4234', pantsF: '#3e352a' } };
  /* 一身装备 → 一个长相。eq = { weapon, head, chest, hands, legs, feet }（装备 id，缺的就是没穿） */
  function look(cls, race, fac, eq) {
    eq = eq || {}; const key = cls + '|' + race + '|' + fac + '|' + (eq.weapon || '') + '|' + (eq.head || '') + '|' + (eq.chest || '') + '|' + (eq.hands || '') + '|' + (eq.legs || '') + '|' + (eq.feet || ''); if (LC[key]) return LC[key];
    const I = idiom(cls, fac), L0 = FIG.look(race, I.key, 0), g = {}; for (const s in VIS) g[s] = eq[s] ? spec(eq[s], cls, fac) : null;
    const ch = g.chest || PLAIN.chest, lg = g.legs || PLAIN.legs, hd = g.head, wp = g.weapon, body = ch.k, n = [g.head, g.chest, g.legs, g.hands, g.feet, g.weapon].reduce((a, s) => a + (s ? s.e : 0), 0) / 6;
    const G = { wp, head: hd, chest: ch, legs: lg, feet: g.feet, hands: g.hands, body, wpK: wp ? wp.k : null, offK: wp ? wp.off : null, wpHi: wp ? wp.hi : 0, fx: wp && wp.fx || null,
      hi: n >= 5.2 ? 2 : n >= 3 ? 1 : 0, hairO: { helm: hd ? hd.cover : '' }, bun: !hd || hd.cover === 'guan' || hd.k === 'circlet', maskCol: ch.c2,
      /* 披风：0 没有，1 短的旧的，2 齐膝，3 及地带金边 */
      cape: ch.cape !== undefined ? ch.cape : CAPE_E[I.key] === undefined || !g.chest ? 0 : ch.e < CAPE_E[I.key] ? 0 : ch.e <= 1 ? 1 : ch.e <= 3 ? 2 : 3, capeCol: ch.c4,
      sleeve: body === 'lamellar' ? ch.c2 : body === 'plate' && ch.e <= 1 ? ch.c2 : ch.c1 };
    const L = { B: L0.B, O: I.O, race, cls: I.key, tier: G.hi, G, seed: (key.length * 7 + key.charCodeAt(0)) % 9 };
    return LC[key] = L;
  }
  /* 电脑队友的一身：按等级配，名字不同、等级不同，穿的就不同；八级以上带一两件蓝装 */
  function botEq(cls, lv, name, hint) {
    if (typeof ITEM === 'undefined' || typeof CLS === 'undefined' || !CLS[cls]) return {};
    const C = CLS[cls], h = hash(cls + '|' + (name || '') + '|' + lv), eq = {}, top = cl(Math.floor(((lv || 1) - 1) / 2) + (hint > 1 ? 1 : 0), 0, 9);
    const green = (slot, t) => { for (; t >= 0; t--) { const id = slot === 'weapon' ? 'g_' + C.wt + '_' + t : 'g_' + C.at + '_' + slot + '_' + t; if (ITEM[id]) return id } return null };
    ['weapon', 'head', 'chest', 'hands', 'legs', 'feet'].forEach((s, i) => { const drop = (h >> (i * 3)) % 3 === 0 ? 1 : 0; eq[s] = green(s, Math.max(0, top - drop)) || (s === 'weapon' ? 'w_' + C.wt : s === 'head' || s === 'hands' ? null : 'w_' + C.at + '_' + s) });
    if ((lv || 1) < 3) { eq.head = (h & 1) ? eq.head : null; eq.hands = null }
    if ((lv || 1) >= 8 || hint > 1) { const blues = Object.keys(ITEM).filter(id => { const it = ITEM[id]; return it.q === 2 && VIS[it.slot] && !(it.at && it.at !== C.at) && !(it.wt && it.wt !== C.wt) && it.il <= (lv || 1) + 4 }).sort(); const n = blues.length ? ((lv || 1) >= 10 || hint > 1 ? 2 : 1) : 0; for (let i = 0; i < n; i++) { const id = blues[(h >>> (8 + i * 5)) % blues.length]; eq[ITEM[id].slot] = id } }
    return eq;
  }
  /* 一整套：q = 0 白装，1 绿装第 t 档，2 能找到的蓝装都穿上（样板、建角色页的预览用） */
  function setEq(cls, q, t) {
    if (typeof ITEM === 'undefined' || !CLS[cls]) return {}; const C = CLS[cls], eq = {};
    for (const s in VIS) eq[s] = q <= 0 ? (s === 'weapon' ? 'w_' + C.wt : ITEM['w_' + C.at + '_' + s] ? 'w_' + C.at + '_' + s : null) : (s === 'weapon' ? 'g_' + C.wt + '_' + t : 'g_' + C.at + '_' + s + '_' + t);
    if (q >= 2) for (const id of Object.keys(ITEM).sort()) { const it = ITEM[id]; if (it.q === 2 && VIS[it.slot] && !(it.at && it.at !== C.at) && !(it.wt && it.wt !== C.wt) && (!ITEM[eq[it.slot]] || ITEM[eq[it.slot]].q < 2 || it.il > ITEM[eq[it.slot]].il)) eq[it.slot] = id }
    return eq;
  }
  /* ================= 身后：披风、飘带、箭袋 ================= */
  function back(K) {
    const { G, t, mv, flut, sw, hw, hipY, shY, leg } = K, ch = G.chest, cp = G.cape;
    if (cp) {
      const w = Math.sin(t * 2.4) * 1.6 + mv * 3 + flut * 2.5, len = cp === 1 ? .25 : cp === 2 ? .75 : 1, tx = -hw - 3 - 3 * len - w * (1 + .6 * len), ty = lerp(hipY + 4, -3, len) - flut * 3 * len, cy = lerp(hipY + 1, -leg * .45, len);
      c.beginPath(); c.moveTo(-sw * .78, shY + 1); c.lineTo(sw * .3, shY + 1); c.lineTo(hw * .2, hipY + 2); c.quadraticCurveTo(-hw - 3 - w, cy, tx, ty);
      if (cp === 1) { c.lineTo(tx + 2.4, ty - 3); c.lineTo(tx + 1.2, ty - 5.5) }         // 旧披风：下摆撕了个口
      c.quadraticCurveTo(-sw - 5 - w * .6, lerp(shY + 9, hipY, len), -sw * .78, shY + 1); c.closePath(); fs(G.capeCol, 1.3);
      c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-sw * .5, shY + 6); c.quadraticCurveTo(-hw - 2 - w * .8, lerp(shY + 10, -leg * .6, len), lerp(-sw * .95, -hw - 4 - w * 1.4, len), ty - 2); c.stroke();
      if (cp >= 3) { c.strokeStyle = ch.c3; c.lineWidth = 1.1; c.beginPath(); c.moveTo(hw * .2, hipY + 2); c.quadraticCurveTo(-hw - 3 - w, cy, tx, ty); c.stroke() }
    }
    if (G.body === 'hanfu' && ch.e >= 5) { const w = Math.sin(t * 1.8) * 2; c.beginPath(); c.moveTo(-sw * .6, shY + 3); c.bezierCurveTo(-sw - 12 - w, shY - 10 - flut * 5, -sw - 16 + w, shY + 14, -sw - 7 - w, hipY + 12); c.strokeStyle = INK; c.lineWidth = 4.4; c.lineCap = 'round'; c.stroke(); c.strokeStyle = ch.u ? ch.c3 : ch.c2; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = ch.u ? '#ffffff' : ch.c3; c.lineWidth = .8; c.stroke() }
    if (ch.u === 'zhuhuai') { /* 远侧肩上的两只角 */ for (const [dx, k] of [[0, 1], [3.2, .72]]) { const bx = -sw * .86 + dx, by = shY + 1.5; c.beginPath(); c.moveTo(bx - 1.6, by); c.quadraticCurveTo(bx - 7 * k, by - 2 * k, bx - 6.5 * k, by - 9 * k); c.quadraticCurveTo(bx - 3 * k, by - 4 * k, bx + 1.6, by - 1); c.closePath(); fs(dx ? dk(BONE, .86) : BONE, 1.1) } }
    if (ch.u === 'shell') { for (const [dx, dy, a, l] of [[-.9, 1, -.7, 9], [-.6, 0, -.25, 7]]) { c.save(); c.translate(sw * dx, shY + dy); c.rotate(a); shard(0, 0, 2.2, l, ch.c3); c.restore() } }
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
  function cuffBand(A, k, w, col, lw) { const [x, y] = along(A, k), dx = A[4] - A[2], dy = A[5] - A[3], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w; c.beginPath(); c.moveTo(x - nx, y - ny); c.lineTo(x + nx, y + ny); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'butt'; c.stroke(); c.lineCap = 'round' }
  function arm(K, A, far) {
    const { G, lim, flut, t } = K, ch = G.chest, body = G.body, e = ch.e, col = G.sleeve;
    limb(A, (far ? 4.3 : 4.6) * lim, far ? sh(col, .8) : col);
    if (body === 'robe' || body === 'hanfu') sleeveCuff(A, lim, body, far ? sh(ch.c1, .78) : ch.c1, e <= 1 ? sh(ch.c1, .7) : ch.c3, flut, t);
    else if (body === 'plate' && e >= 2) { ell(A[2], A[3], 2.5 * lim, 2.5 * lim, far ? ch.c1f : ch.c1, 1); if (e >= 4) ell(A[2], A[3], .9, .9, ch.c3, 0) }
    else if ((body === 'leather' || body === 'duanda') && e >= 3 && !G.hands) { cuffBand(A, .45, 2.4 * lim, ch.c3, 1.2); cuffBand(A, .7, 2.4 * lim, ch.c3, 1.2) }
    else if (body === 'lamellar' && e >= 4) cuffBand(A, .12, 2.5 * lim, ch.c3, 1.2);
  }
  function hand(K, A, far, only) {
    const { G, B, lim } = K, hs = G.hands, hx = A[4], hy = A[5], r = (far ? 2.5 : 2.7) * lim;
    if (!hs) { ell(hx, hy, r, r, far ? sh(B.skin, .82) : B.skin, 1.1); return }
    const m = hs.mat, e = hs.e, ca = far ? hs.caf : hs.ca, k0 = m === 'plate' ? .4 : m === 'leather' ? .5 : .62, q = along(A, k0);
    if (!only) {
      if (hs.u && UHAND[hs.u]) UHAND[hs.u](hs, K, A, far, q);
      else if (m === 'plate') { /* 手甲：喇叭口的护腕 */ const dx = hx - q[0], dy = hy - q[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w0 = (e >= 4 ? 3.9 : 3.4) * lim, w1 = 2.5 * lim; poly([q[0] - nx * w0, q[1] - ny * w0, q[0] + nx * w0, q[1] + ny * w0, hx + nx * w1, hy + ny * w1, hx - nx * w1, hy - ny * w1], ca, 1.1); if (e >= 3) cuffBand(A, k0 + .06, w0 * .9, hs.c3, 1.1); if (e <= 1) cuffBand(A, .72, 2.6 * lim, 'rgba(0,0,0,.4)', .8) }
      else if (m === 'leather') { limb([q[0], q[1], hx, hy], 5 * lim, ca); if (e >= 4) { const dx = hx - q[0], dy = hy - q[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; fur(q[0] - nx * 3 * lim, q[1] - ny * 3 * lim, q[0] + nx * 3 * lim, q[1] + ny * 3 * lim, 4, 2.2, e >= 5 ? '#6a6272' : FURC, -dx / l, -dy / l, .9) } else if (e >= 2) cuffBand(A, k0 + .05, 2.7 * lim, e >= 3 ? hs.c3 : 'rgba(255,255,255,.25)', 1.1); if (e <= 1) cuffBand(A, .78, 2.6 * lim, 'rgba(0,0,0,.4)', .8) }
      else { limb([q[0], q[1], hx, hy], 4.7 * lim, ca); if (e >= 3) cuffBand(A, k0 + .05, 2.6 * lim, hs.c3, 1.2); else if (e <= 1) { cuffBand(A, .72, 2.5 * lim, 'rgba(0,0,0,.35)', .8); cuffBand(A, .86, 2.5 * lim, 'rgba(0,0,0,.35)', .8) } }
    }
    if (hs.u === 'scav') { ell(hx, hy, r, r, far ? sh(B.skin, .82) : B.skin, 1.1); c.strokeStyle = ca; c.lineWidth = 2.2; c.beginPath(); c.moveTo(hx - r * .7, hy - r * .5); c.lineTo(hx + r * .5, hy + r * .7); c.stroke(); return }
    ell(hx, hy, r + (m === 'plate' ? .3 : 0), r + (m === 'plate' ? .3 : 0), m === 'plate' ? (far ? sh(hs.c1, .66) : sh(hs.c1, .84)) : ca, 1.1);
    if (m === 'plate') { c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.arc(hx - r * .25, hy - r * .3, r * .32, 0, TAU); c.fill() }
    if (e >= 5 && !far && !hs.u) { ell(hx, hy, 1, 1, m === 'plate' ? '#7fd0ff' : hs.c3, .5) }
  }
  const UHAND = {
    /* 拾荒者手套：东拼西凑的布条，打着补丁，露着手指 */
    scav(s, K, A, far, q) { const lim = K.lim, hx = A[4], hy = A[5]; limb([q[0], q[1], hx, hy], 4.8 * lim, far ? s.caf : s.ca); cuffBand(A, .7, 2.6 * lim, s.c3, 2); cuffBand(A, .86, 2.6 * lim, 'rgba(0,0,0,.35)', .8); const w = Math.sin(K.t * 3 + (far ? 1 : 0)) * 1.2; limb([q[0], q[1], q[0] - 3 - w, q[1] + 3.5], 1.2, s.c4); limb([q[0], q[1], q[0] - 1 + w, q[1] + 4.5], 1.2, s.ca) },
    /* 凶猿护手：小臂一圈红毛，拳面三根骨爪 */
    ape(s, K, A, far, q) { const lim = K.lim, hx = A[4], hy = A[5], dx = hx - A[2], dy = hy - A[3], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux, col = far ? s.caf : s.ca, p0 = along(A, .3), p1 = along(A, .92);
      for (const sg of [-1, 1]) fur(p0[0] + nx * sg * 2 * lim, p0[1] + ny * sg * 2 * lim, p1[0] + nx * sg * 2 * lim, p1[1] + ny * sg * 2 * lim, 4, 2.6, col, nx * sg, ny * sg, 1);
      limb([p0[0], p0[1], hx, hy], 4.4 * lim, col); for (const k of [-1, 0, 1]) { const bx = hx + ux * 1.6 * lim + nx * k * 1.8, by = hy + uy * 1.6 * lim + ny * k * 1.8; poly([bx - nx, by - ny, bx + ux * 4.6 + nx * k * .8, by + uy * 4.6 + ny * k * .8, bx + nx, by + ny], s.c3, .8) } },
    /* 四角手甲：护腕上四只小角 */
    fourhorn(s, K, A, far, q) { const lim = K.lim, hx = A[4], hy = A[5], dx = hx - q[0], dy = hy - q[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux, w0 = 3.8 * lim, w1 = 2.6 * lim, col = far ? s.caf : s.ca;
      for (const sg of [-1, 1]) for (const k of [.12, .55]) { const bx = q[0] + dx * k + nx * sg * lerp(w0, w1, k), by = q[1] + dy * k + ny * sg * lerp(w0, w1, k); poly([bx - ux * 1.7, by - uy * 1.7, bx + nx * sg * 6 - ux * 2.6, by + ny * sg * 6 - uy * 2.6, bx + ux * 1.7, by + uy * 1.7], s.c3, 1) }
      poly([q[0] - nx * w0, q[1] - ny * w0, q[0] + nx * w0, q[1] + ny * w0, hx + nx * w1, hy + ny * w1, hx - nx * w1, hy - ny * w1], col, 1.1); cuffBand(A, .46, w0 * .9, s.c4, 1.2) },
  };

  /* ================= 腿、鞋 ================= */
  function leg(K, P, far) {
    const { G, lim } = K, lg = G.legs, k = lg.k, e = lg.e, long = G.body === 'robe' || G.body === 'hanfu', kx = P[2], ky = P[3];
    limb(P, 4.5 * lim, far ? lg.pantsF : lg.pants);
    if (!long) {
      const c1 = far ? lg.c1f : lg.c1;
      if (lg.u === 'zhuyan') { limb([P[0], P[1] + 2, lerp(P[0], kx, .85), lerp(P[1], ky, .85)], 5 * lim, c1); ell(kx + .6, ky, 2.9 * lim, 2.7 * lim, far ? sh(lg.c4, .8) : lg.c4, 1); if (!far) { ell(kx - .2, ky - .3, .6, .7, INK, 0); ell(kx + 1.5, ky - .3, .6, .7, INK, 0) } }
      else if (lg.u === 'mane') { const dx = kx - P[0], dy = ky - P[1], l = Math.hypot(dx, dy) || 1; fur(P[0] - dy / l * 2 * lim, P[1] + dx / l * 2 * lim, kx - dy / l * 2 * lim + dx * .25, ky + dx / l * 2 * lim + dy * .25, 5, 3, far ? sh(lg.c4, .8) : lg.c4, -dy / l, dx / l, 1) }
      else if (k === 'plate') { if (e >= 3) limb([P[0], P[1] + 2, lerp(P[0], kx, .8), lerp(P[1], ky, .8)], 5 * lim, c1); if (e >= 1) { ell(kx + .6, ky, (e >= 4 ? 2.9 : 2.6) * lim, 2.5 * lim, c1, 1); if (e >= 4) ell(kx + .6, ky, 1, 1, lg.c3, 0) } }
      else if (k === 'lamellar') { if (e >= 3) { ell(kx + .5, ky + .5, 2.4 * lim, 2.2 * lim, far ? '#1c1814' : '#2a2420', 1); if (e >= 4) ell(kx + .5, ky + .5, .9, .9, lg.c3, 0) } }
      else if (k === 'leather' || k === 'duanda') { if (e >= 3) ell(kx + .5, ky, 2.4 * lim, 2.2 * lim, far ? sh('#5a3e28', .8) : '#5a3e28', 1); if (e >= 5) ell(kx + .5, ky, .9, .9, lg.c3, 0); if (e === 2) { c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1; c.beginPath(); c.moveTo(kx - 2.2 * lim, ky - 3); c.lineTo(kx + 2.4 * lim, ky - 2.2); c.stroke() } }
      else if (e <= 0 && !far) { /* 旧裤子：膝盖一块补丁 */ poly([kx - 1.6, ky - 1.8, kx + 1.8, ky - 1.4, kx + 1.4, ky + 1.8, kx - 1.8, ky + 1.4], lt(lg.pants, .16), .7) }
    }
    boot(K, P, far);
  }
  function boot(K, P, far) {
    const { G, B, lim } = K, ft = G.feet, kx = P[2], ky = P[3], fx = P[4], fy = P[5], L = lim;
    const toe = (col, big, up) => { c.beginPath(); c.moveTo(fx - 2.6 * L, fy - 3.4); c.lineTo(fx + 2.6 * L, fy - 3.6); if (up) { c.quadraticCurveTo(fx + 4.8 * L, fy - 2.2, fx + 6.9 * L, fy - 4.8); c.quadraticCurveTo(fx + 6.8 * L, fy - .6, fx + 5 * L, fy) } else { c.quadraticCurveTo(fx + (6.2 + big) * L, fy - 2.6 - big * .6, fx + (6 + big) * L, fy) } c.lineTo(fx - 2.8 * L, fy); c.closePath(); fs(col, 1.2) };
    const shaft = (k0, k1, w, col) => limb([lerp(kx, fx, k0), lerp(ky, fy, k0) + (k0 < .1 ? 1 : 0), lerp(kx, fx, k1), lerp(ky, fy, k1) - (k1 >= .75 ? 2 * (1 - k1) / .25 : 0)], w * L, col);
    const ring = (k, w, col, lw) => { const x = lerp(kx, fx, k), y = lerp(ky, fy, k); c.beginPath(); c.moveTo(x - w * L, y); c.lineTo(x + w * L, y + .3); c.strokeStyle = col; c.lineWidth = lw; c.stroke() };
    const sole = col => { c.beginPath(); c.moveTo(fx - 2.6 * L, fy - .5); c.lineTo(fx + 5.6 * L, fy - .5); c.strokeStyle = col; c.lineWidth = 1; c.stroke() };
    if (!ft) { toe(far ? sh(B.skin, .8) : B.skin, -1.2); c.strokeStyle = '#4a3a2a'; c.lineWidth = 1; c.beginPath(); c.moveTo(fx - 1, fy - 3.4); c.lineTo(fx + 2.5 * L, fy - .6); c.stroke(); return }
    const m = ft.mat, e = ft.e, ca = far ? ft.caf : ft.ca, c3 = ft.c3, E = ft.E;
    if (ft.u === 'earth') { /* 踏土皮靴：厚底、翻毛口，靴面沾着土 */ shaft(.42, .8, 5, ca); toe(ca, .5); c.beginPath(); c.moveTo(fx - 3 * L, fy - 1.3); c.lineTo(fx + 6.6 * L, fy - 1.3); c.lineTo(fx + 6.6 * L, fy + .6); c.lineTo(fx - 3 * L, fy + .6); c.closePath(); fs(far ? sh(ft.c2, .8) : ft.c2, 1); const x = lerp(kx, fx, .42), y = lerp(ky, fy, .42); fur(x - 2.9 * L, y, x + 2.9 * L, y, 4, 2.2, far ? sh(c3, .8) : c3, 0, 1, .9); ell(fx + 3 * L, fy - 2.5, 1.2, .7, 'rgba(90,60,30,.6)', 0); return }
    if (ft.u === 'nest') { /* 猿巢布鞋：草编的鞋面，脚腕一撮红毛 */ toe(ca, 0, E); c.save(); toe(null, 0, E); c.clip(); c.strokeStyle = sh(ft.c2, 1); c.lineWidth = .7; for (let i = -1; i < 6; i++) { c.beginPath(); c.moveTo(fx - 3 * L + i * 2.2, fy); c.lineTo(fx - 1 * L + i * 2.2, fy - 4); c.moveTo(fx - 1 * L + i * 2.2, fy); c.lineTo(fx - 3 * L + i * 2.2, fy - 4); c.stroke() } c.restore(); const x = lerp(kx, fx, .8), y = lerp(ky, fy, .8) - 1.4; fur(x - 2.8 * L, y, x + 2.8 * L, y, 4, 2.6, far ? sh(c3, .8) : c3, 0, 1, .9); fur(x - 2.8 * L, y, x + 2.8 * L, y, 4, 1.8, far ? sh(c3, .8) : c3, 0, -1, .9); return }
    if (ft.u === 'irontoe') { /* 铁头战靴：一个大圆铁头，两颗铆钉 */ shaft(0, .75, 4.9, far ? ft.c2 : sh(ft.ca, .8)); ring(.3, 2.5, c3, 1.1); toe(far ? ft.c2 : sh(ft.ca, .8), 0); ell(fx + 3.9 * L, fy - 2.5, 3.6 * L, 2.9, far ? sh(c3, .7) : c3, 1.2); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(fx + 3.2 * L, fy - 3.8, 1.3 * L, .6, -.2, 0, TAU); c.fill(); ell(fx + 1.4 * L, fy - 2.2, .6, .6, INK, 0); ell(fx + 1.8 * L, fy - .9, .6, .6, INK, 0); return }
    if (m === 'plate') {
      const metal = far ? ft.c1f : ft.c1, lea = far ? '#2a2018' : '#3a2a1e';
      if (e <= 0) { shaft(.55, .82, 4.8, lea); toe(lea, 0); ell(fx + 4.4 * L, fy - 1.7, 1.9 * L, 1.7, far ? sh(IRON, .7) : IRON, .9) }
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
  }

  /* ================= 躯干、下摆 ================= */
  function torso(K) {
    const { G, hipY, shY, sw, hw } = K, ch = G.chest, body = G.body, wy = hipY - 1, long = body === 'robe' || body === 'hanfu';
    const shape = () => { c.beginPath(); c.moveTo(-sw * .82, shY + 1.5); c.quadraticCurveTo(-sw * .2, shY - 1.2, sw * .66, shY + 1.2); c.quadraticCurveTo(sw * .82, (shY + wy) / 2, hw * .82, wy); c.lineTo(-hw * .86, wy); c.quadraticCurveTo(-sw * .96, (shY + wy) / 2, -sw * .82, shY + 1.5); c.closePath() };
    if (long) skirt(K, wy);
    shape(); fs(ch.c1, 1.3); c.save(); shape(); c.clip(); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(-sw * 1.2, shY - 2, sw * .75, 60);
    fr(0, shY, sw, wy - shY); (CHEST[body] || CHEST.tunic)(ch, K, wy); if (ch.u && UCH[ch.u]) UCH[ch.u](ch, K, wy, 0);
    c.restore(); shape(); fs(null, 1.3);
    belt(K, wy); if (!long) flaps(K, wy); over(K, wy); if (ch.u && UCH[ch.u]) UCH[ch.u](ch, K, wy, 1);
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
    const { G, t, flut, mv, ph, leg, hw } = K, ch = G.chest, lg = G.legs, body = G.body, e = ch.e, sway = Math.sin(ph) * 2.4 * mv + Math.sin(t * 2) * .6, hemY = -2.2 - flut * 1.5, fl = flut * 3, E = body === 'hanfu';
    const out = () => { c.beginPath(); c.moveTo(-hw * .9, wy - 2); c.lineTo(hw * .86, wy - 2); c.quadraticCurveTo(hw * 1.5 + fl, -leg * .5, hw * 1.7 + sway + fl, hemY); c.quadraticCurveTo(0, hemY + 2.4, -hw * 1.8 + sway - fl, hemY - .4); c.quadraticCurveTo(-hw * 1.5 - fl, -leg * .5, -hw * .9, wy - 2); c.closePath() };
    const hem = (col, w) => { c.beginPath(); c.moveTo(hw * 1.7 + sway + fl, hemY); c.quadraticCurveTo(0, hemY + 2.4, -hw * 1.8 + sway - fl, hemY - .4); c.strokeStyle = col; c.lineWidth = w; c.stroke() };
    out(); fs(ch.c1, 1.3); c.save(); out(); c.clip();
    c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(-hw * 3.4, wy - 3, hw * 2.5, leg + 8);
    c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 1; for (const k of [-.62, .9]) { c.beginPath(); c.moveTo(hw * k * .8, wy + 1); c.quadraticCurveTo(hw * k * 1.2 + sway * .4, -leg * .5, hw * k * 1.5 + sway, hemY - 1); c.stroke() }
    /* 外袍的下摆 */
    if (e <= 1) hem('rgba(0,0,0,.3)', 2.4); else if (E) { hem(ch.c2, e >= 4 ? 6.4 : 5.2); if (e >= 4) { c.save(); c.translate(0, -3.3); hem(e >= 5 ? GOLD : ch.c3, .9); c.restore() } } else { hem(ch.c3, e >= 4 ? 4.4 : 2.8); if (e >= 4) { c.save(); c.translate(0, -3); hem(ch.c3, .8); c.restore() } }
    if (e >= 5 && !ch.u) { if (E) { c.strokeStyle = ch.c3; c.lineWidth = .9; for (const [ox, oy] of [[-hw * 1.05, -leg * .42], [hw * 1.15, -leg * .3]]) { c.beginPath(); c.arc(ox + sway * .5, oy, 2, 0, PI * 1.5); c.stroke(); c.beginPath(); c.moveTo(ox + sway * .5 + 2, oy); c.quadraticCurveTo(ox + sway * .5 + 4.5, oy + 1.5, ox + sway * .5 + 6, oy - .5); c.stroke() } } else for (const [ox, oy] of [[-hw * 1.1, -leg * .4], [-hw * .7, -leg * .68], [hw * 1.2, -leg * .32], [hw * .98, -leg * .6]]) spark(ox + sway * .5, oy, 1.7, '#f0d070') }
    if (ch.u === 'dust') dustSpark(K, -hw * 1.6, hw * 1.7, wy + 2, hemY, sway, 9, 3);
    /* 前襟里的下裳 */
    if (lg && lg !== PLAIN.legs) {
      const le = lg.e, x0 = -hw * .28, x1 = hw * .64, b0 = -hw * .56 + sway * .8, b1 = hw * 1.14 + sway + fl * .6, pan = () => { c.beginPath(); c.moveTo(x0, wy - 2); c.lineTo(x1, wy - 2); c.lineTo(b1, 4); c.lineTo(b0, 4); c.closePath() };
      pan(); c.fillStyle = lg.c1; c.fill(); c.save(); pan(); c.clip();
      const px = (u, v) => lerp(lerp(x0, x1, u), lerp(b0, b1, u), v), py = v => lerp(wy, hemY + 1, v);
      if (lg.u === 'dust') dustSpark(K, b0, b1, wy + 2, hemY, 0, 8, 1);
      else {
        if (le <= 0) { poly([px(.2, .5), py(.5), px(.62, .48), py(.48), px(.64, .72), py(.72), px(.2, .74), py(.74)], lt(lg.c1, .14), .7) }
        if (le >= 4) { c.strokeStyle = le >= 5 ? 'rgba(255,230,150,.4)' : 'rgba(255,236,190,.26)'; c.lineWidth = .7; for (let i = -3; i < 7; i++) { c.beginPath(); c.moveTo(px(i * .22, 0), py(0)); c.lineTo(px(i * .22 + .5, 1), py(1)); c.moveTo(px(i * .22 + .5, 0), py(0)); c.lineTo(px(i * .22, 1), py(1)); c.stroke() } }
        if (le >= 3) lineC(px(.5, .06), py(.06), px(.5, .86), py(.86), lg.c3, le >= 5 ? 1.6 : 1.1);
        if (le >= 5) { if (E) for (const v of [.3, .6]) { c.strokeStyle = GOLD; c.lineWidth = .8; c.beginPath(); c.arc(px(.5, v), py(v), 1.7, 0, PI * 1.5); c.stroke() } else for (const [u, v] of [[.22, .34], [.78, .52], [.3, .74]]) spark(px(u, v), py(v), 1.6, '#f0d070') }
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
    if (e <= 0 && body !== 'plate' && body !== 'lamellar') { limb([-bw, wy - .8, bw, wy - .6], 1.4, '#9a8660'); limb([hw * .2, wy - .4, hw * .34, wy + 4], 1, '#9a8660'); return }
    c.beginPath(); c.moveTo(-bw, wy - 2.4); c.lineTo(bw * .96, wy - 2.4); c.lineTo(bw, wy + 1); c.lineTo(-bw - .4, wy + 1); c.closePath();
    fs(body === 'hanfu' ? ch.c3 : body === 'lamellar' ? (e >= 2 ? '#b8321f' : '#6a3a2a') : body === 'plate' ? ch.c2 : ch.u ? ch.c2 : '#3a2a1e', 1.1);
    if (body !== 'hanfu' && body !== 'lamellar' && e >= 1) ell(hw * .2, wy - .7, e >= 4 ? 2.1 : 1.8, e >= 4 ? 2.1 : 1.8, e >= 2 ? ch.c3 : '#8a8478', .9);
    if (body === 'hanfu' && e >= 3) { const w = Math.sin(t * 2.3) * .8; limb([hw * .25, wy + 1, hw * .3 + w, wy + 7], 1, '#b8321f'); ell(hw * .3 + w, wy + 8.6, 1.9, 1.9, e >= 5 ? '#8fe0c0' : '#bfe0d0', .8) }
    if (body === 'lamellar' && e >= 2) limb([hw * .1, wy + 1, hw * .1 - 1 + Math.sin(t * 2.3), wy + 8], 2.4, '#b8321f');
    if (body === 'robe' && ch.fl === 'pri' && e >= 3) { /* 牧师的圣带 */ for (const dx of [-.12, .5]) { poly([hw * dx, wy + 1, hw * dx + 2.6, wy + 1, hw * dx + 2.9, wy + (e >= 4 ? 10 : 7.5), hw * dx - .2, wy + (e >= 4 ? 10 : 7.5)], ch.c3, 1); if (e >= 4) lineC(hw * dx + 1.3, wy + 6, hw * dx + 1.3, wy + 8.6, '#fff8e0', 1) } }
  }
  /* 腰下挂的裙甲、皮裙——腿上那件 */
  function flaps(K, wy) {
    const { G, hw, leg, ph, mv } = K, lg = G.legs, k = lg.k, e = lg.e, c3 = lg.c3;
    if (lg.u === 'mane') { /* 鬃毛皮裤：腰下三层鬃毛 */ for (let j = 2; j >= 0; j--) fur(-hw * 1.02, wy + .6 + j * 2.6, hw * 1.02, wy + .6 + j * 2.6, 6, 3.6, j % 2 ? lg.c4 : lg.c1, 0, 1, 1); for (let i = 0; i < 5; i++) lineC(lerp(-hw * .8, hw * .8, i / 4), wy + 2, lerp(-hw * .8, hw * .8, i / 4) + .5, wy + 4.5, c3, .8); return }
    const plate = k === 'plate', lam = k === 'lamellar', zy = lg.u === 'zhuyan';
    const n = plate ? (e <= 1 ? 2 : 3) : lam ? (e <= 0 ? 2 : e === 1 ? 3 : 4) : k === 'leather' || k === 'duanda' ? (e <= 1 ? 1 : 2) : 2;
    const len = (plate ? [.3, .34, .42, .42, .46, .5, .5, .5][e] : lam ? (e <= 0 ? .42 : .56) : e <= 0 ? .38 : .5) * leg, xa = n === 1 ? -hw * .3 : -hw * .95, xb = hw * .95;
    const fill = k === 'duanda' && e >= 4 && !lg.u ? (e >= 5 ? '#d8a040' : '#b88a50') : lam && e <= 0 ? lg.c2 : lg.c1;
    for (let i = 0; i < n; i++) {
      const x0 = lerp(xa, xb, i / n), x1 = lerp(xa, xb, (i + 1) / n), off = (i - n / 2 + .5) * .9 + Math.sin(ph + i) * mv * 1.2, y1 = wy + len, pts = [x0, wy + .6, x1, wy + .6, x1 + off, y1, x0 + off, y1 + (plate ? 1.5 : 0)];
      poly(pts, i % 2 && k !== 'tunic' ? sh(fill, .86) : fill, 1.1);
      if (plate) { if (e >= 2) lineC(x0 + off, y1 + 1.5, x1 + off, y1, e >= 3 ? c3 : mix(c3, lg.c2, .5), .9); if (e >= 4) lineC(lerp(x0, x0 + off, .55), wy + len * .55 + .8, lerp(x1, x1 + off, .55), wy + len * .55, c3, .8); if (e <= 1) ell((x0 + x1) / 2 + off * .5, wy + len * .5, .6, .6, 'rgba(0,0,0,.5)', 0); if ((e >= 5 || zy) && i === 1) gem((x0 + x1) / 2 + off * .7, wy + len * .5, 1.2, 1.7, zy ? GOLD : '#7fd0ff', .6) }
      else if (lam) { if (e >= 1) lineC(x0 + off, y1, x1 + off, y1, e >= 3 ? c3 : mix(c3, lg.c2, .5), .9); if (e >= 2) for (const v of e >= 3 ? [.34, .67] : [.5]) lineC(lerp(x0, x0 + off, v), wy + len * v, lerp(x1, x1 + off, v), wy + len * v, 'rgba(0,0,0,.4)', .8); if (e === 1) for (const v of [.3, .65]) ell((x0 + x1) / 2 + off * v, wy + len * v, .6, .6, 'rgba(255,255,255,.4)', 0); if (e >= 5 && i % 2 === 0) { c.fillStyle = 'rgba(255,220,130,.3)'; c.fillRect(x0 + .6, wy + len * .34, x1 - x0 - 1, len * .33) } }
      else if (k === 'duanda') { if (e >= 3) lineC(x0 + off, y1, x1 + off, y1, c3, .9); if (e >= 4 && !lg.u) { c.strokeStyle = 'rgba(20,14,10,.75)'; c.lineWidth = 1; for (let j = 1; j < 4; j++) { c.beginPath(); c.moveTo(lerp(x0, x1, .2), wy + len * j / 4); c.lineTo(lerp(x0, x1, .8), wy + len * j / 4 - 1); c.stroke() } } if (e <= 0 && i === 0) poly([x0 + 2, wy + len * .4, x0 + 5, wy + len * .36, x0 + 5.2, wy + len * .7, x0 + 2, wy + len * .74], lt(fill, .14), .6) }
      else if (k === 'leather') { if (e >= 4) fur(x0 + off, y1 - .4, x1 + off, y1 - .4, 3, 2.2, e >= 5 ? '#6a6272' : FURC, 0, 1, .9); else if (e >= 3) { c.setLineDash([1.6, 1.4]); lineC(x0 + off + .8, y1 - 1.6, x1 + off - .8, y1 - 1.6, 'rgba(255,240,210,.6)', .8); c.setLineDash([]) } if (e >= 5) lineC(lerp(x0, x0 + off, .5) + 1, wy + len * .5, lerp(x1, x1 + off, .5) - 1, wy + len * .5, c3, .9); if (e <= 0) poly([x0 + 2, wy + len * .3, x0 + 5, wy + len * .26, x0 + 5.2, wy + len * .7, x0 + 2, wy + len * .74], lt(fill, .14), .6) }
    }
    if (lam && e >= 4) { limb([hw * .52, wy + len, hw * .52 + Math.sin(ph) * mv, wy + len + 3.5], 1.6, '#b8321f') }
    if (zy) fur(-hw * 1, wy + .4, hw * 1, wy + .4, 6, 3, lg.c4, 0, 1, .9);          // 朱厌：白头——腰下一圈白毛
    if (k === 'leather' && e >= 3 && !lg.u) { /* 腰包 */ poly([-hw * .9, wy + .6, -hw * .3, wy + .6, -hw * .34, wy + 4.2, -hw * .86, wy + 4.2], '#5a3e28', 1); ell(-hw * .6, wy + 2, .7, .7, c3, 0) }
  }
  /* 盖在肩上的：皮甲的毛披肩、短打的兽皮斜披 */
  function over(K, wy) {
    const { G, sw, shY } = K, ch = G.chest, body = G.body, e = ch.e;
    if ((body === 'leather' && e >= 4) || ch.u === 'zhuhuai') { const col = ch.u ? ch.c4 : e >= 5 ? '#6a6272' : '#cdbb9a'; c.beginPath(); for (let i = 0; i <= 8; i++) { const xx = lerp(-sw * .95, sw * .8, i / 8), yy = shY + 2.5 + (i % 2 ? 3.4 : .6) + Math.sin(i) * .5 + (ch.u ? 1 : 0); i ? c.lineTo(xx, yy) : c.moveTo(xx, yy) } c.lineTo(sw * .8, shY - 1.5); c.lineTo(-sw * .95, shY - 1.5); c.closePath(); fs(col, 1.1); if (ch.u) { c.strokeStyle = 'rgba(232,220,192,.5)'; c.lineWidth = .8; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(lerp(-sw * .7, sw * .6, i / 4), shY); c.lineTo(lerp(-sw * .7, sw * .6, i / 4) - .6, shY + 2.4); c.stroke() } } }
    if (body === 'duanda' && e >= 2) { const hide = ch.u ? ch.c4 : e >= 5 ? '#d8a040' : e >= 4 ? '#b88a50' : '#8a6a44'; c.beginPath(); c.moveTo(-sw * .86, shY + 1); c.lineTo(-sw * .1, shY - .5); c.lineTo(-sw * .5, shY + 9); c.lineTo(-sw * .95, shY + 8); c.closePath(); fs(hide, 1.1); if (e >= 4 && !ch.u) { c.strokeStyle = 'rgba(20,14,10,.8)'; c.lineWidth = 1; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(-sw * .82, shY + 2.5 + k * 2.2); c.lineTo(-sw * .4, shY + 2 + k * 2.2); c.stroke() } } else if (e === 3) fur(-sw * .95, shY + 8, -sw * .5, shY + 9, 3, 1.8, hide, 0, 1, .9) }
  }
  /* 单独设计的胸甲：ph = 0 画在躯干里面（已剪好），ph = 1 画在外面 */
  const UCH = {
    /* 诸怀皮甲：四只角（肩上，前后各两只）、一圈鬃毛领、胸口烙一个四角兽纹 */
    zhuhuai(s, K, wy, ph) { if (ph) return; c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(X(-.3), Y(.75), 3, 2, .3, 0, TAU); c.fill(); c.beginPath(); c.ellipse(X(.55), Y(.5), 2, 1.6, 0, 0, TAU); c.fill(); T('M-.16 .62Q-.34 .44 -.5 .52M.36 .62Q.54 .44 .7 .52M0 .56Q-.08 .36 -.18 .36M.2 .56Q.28 .36 .38 .36', RED, 1.1); dot(.1, .68, 1.5, RED, .5); dot(.1, .68, .5, INK, 0) },
    /* 晶尘长袍：一身碎晶的微光，领口一颗青晶扣 */
    dust(s, K, wy, ph) { if (ph) return; box(-1.2, .55, 2.4, .7, 'rgba(143,230,255,.12)'); dustSpark(K, X(-.8), X(.7), Y(.3), Y(1), 0, 4, 5); gem(X(.12), Y(.3), 2.1, 2.8, s.c3, .7); glow(X(.12), Y(.3), 6, 'rgba(120,220,255,.8)', .6) },
    /* 晶壳胸甲：甲面裂开，青晶从裂缝里长出来 */
    shell(s, K, wy, ph) { if (ph) { c.save(); c.translate(K.hw * .5, wy - 3.5); c.rotate(.5); shard(0, 0, 1.6, 5.5, s.c3); c.restore(); return } c.fillStyle = 'rgba(255,255,255,.12)'; poly([X(-.2), Y(.1), X(.5), Y(.16), X(.3), Y(.5), X(-.3), Y(.44)], 'rgba(255,255,255,.12)', 0); T('M-.5 .2L-.1 .42 .1 .34 .3 .62 .12 .9M.1 .34L.5 .22', INK, 2.2); T('M-.5 .2L-.1 .42 .1 .34 .3 .62 .12 .9M.1 .34L.5 .22', s.c3, 1); glow(X(.1), Y(.4), 7, 'rgba(120,220,255,.8)', .45 + .15 * Math.sin(K.t * 2.2)) },
  };
  /* 肩甲（近侧那只肩） */
  function pauldron(K, SH) {
    const { G, lim, t } = K, ch = G.chest, body = G.body, e = ch.e, c1 = ch.c1, c3 = ch.c3, px = SH[0] - 2.2, py = SH[1] + 1.6;
    const cap = (rx, ry, col, rim) => { ell(px, py, rx * lim, ry * lim, col, 1.2); if (rim) { c.beginPath(); c.ellipse(px, py, rx * lim - 1.1, ry * lim - 1.1, 0, PI, TAU); c.strokeStyle = rim; c.lineWidth = 1; c.stroke() } };
    if (ch.u === 'zhuhuai') { for (const [dx, dy, k] of [[-1.6, -1.4, .82], [1.6, -.2, 1]]) { const bx = px + dx, by = py + dy; c.beginPath(); c.moveTo(bx - 1.4, by - 1.2); c.quadraticCurveTo(bx + 1 * k, by - 6.5 * k, bx + 8.4 * k, by - 6.6 * k); c.quadraticCurveTo(bx + 4.4 * k, by - 3.4 * k, bx + 1.6, by + 1); c.closePath(); fs(k < 1 ? dk(BONE, .86) : BONE, 1.1) } cap(4.6, 3.3, c1); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .8; c.beginPath(); c.moveTo(px - 2.6, py + .4); c.lineTo(px + 2.6, py - .2); c.stroke(); return }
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
  /* ================= 头上戴的 =================
     框：原点是头的中心，一格 = 头的半径。眉在 -.25，头顶 -1.1，下巴 1。 */
  function feather(x, y, ang, l, w, col, tip) { c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-w, -l * .55, 0, -l); c.quadraticCurveTo(w, -l * .5, 0, 0); c.closePath(); fs(col, 1); if (tip) { c.beginPath(); c.moveTo(0, -l); c.quadraticCurveTo(-w * .62, -l * .8, 0, -l * .64); c.quadraticCurveTo(w * .62, -l * .78, 0, -l); c.fillStyle = tip; c.fill() } c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .7; c.beginPath(); c.moveTo(0, -1); c.lineTo(0, -l * .92); c.stroke(); c.restore() }
  const DOME = 'M-1.04 .34C-1.2 -1.36 1.16 -1.36 1.04 -.16L.52 -.44 .4 -.12 .26 -.46 -.56 -.4 -.5 .5Z', DOMERIM = 'M-.56 -.4L.26 -.46 .4 -.12 .52 -.44 1.04 -.16';
  const HOOD = 'M-1.12 .9C-1.4 -1.5 1.3 -1.5 1.08 -.1Q.5 -.78 -.26 -.5Q-.62 .1 -.5 .96Z', HOODRIM = 'M1.08 -.1Q.5 -.78 -.26 -.5Q-.62 .1 -.5 .96';
  const CAP = 'M-1.05 -.1C-1.2 -1.34 1.14 -1.36 1.05 -.24Q.3 -.62 -.3 -.5Q-.7 -.4 -1.05 -.1Z';
  const ZHOU = 'M-1.08 .5C-1.2 -1.3 1.16 -1.34 1.06 -.26L-.5 -.42 -.52 .62Z';
  const fringe = B => { P('M-.26 -.5L-.1 -.2 .2 -.56 .5 -.34 .7 -.66Z'); c.fillStyle = B.hair; c.fill() };
  function head(s, B, hx, hy, r, t) { fr(hx, hy, r); (s.u && UHEAD[s.u] || HEADP[s.k] || HEADP.band)(s, t, B, r) }
  const HEADP = {
    /* 西陆战士：铁盔。铁片拼的 → 带护鼻 → 加护颊短缨 → 长缨镶金 → 星钢带角 */
    helm(s, t) {
      const e = s.e, c1 = s.c1, c3 = s.c3;
      if (e >= 3) sway(-.1, -1.1, Math.sin(t * 2.6) * .05, () => S(e >= 5 ? 'M-.1 -1.12C-.3 -2.5 -1.7 -2.25 -1.62 -.3C-1.1 -1.2 -.7 -1.3 .16 -1.1Z' : e === 4 ? 'M-.1 -1.12C-.3 -1.95 -1.5 -1.75 -1.5 -.5C-1.1 -1.2 -.7 -1.3 .16 -1.1Z' : 'M.2 -1.08C.05 -1.62 -1 -1.56 -1.24 -.74C-.9 -1.14 -.5 -1.2 .2 -1.04Z', s.c4, 1.2));
      if (e >= 5 && s.q >= 2 && s.v % 2) S('M-.3 -1C-.7 -1.8 -1.3 -2.2 -2 -2.3C-1.8 -1.8 -1.6 -1.2 -1 -.7Z', '#f4ecd8', 1.1);
      S(DOME, c1, 1.3);
      inside(DOME, () => { dark(-1.3, -1.4, .62, 2.2, .18); if (e <= 1) { T('M-.5 -1.1L-.3 -.42M.25 -1.2L.3 -.46', 'rgba(0,0,0,.4)', .9); for (const [x, y] of [[-.42, -.62], [-.1, -.58], [.2, -.62], [.7, -.5]]) dot(x, y, .6, 'rgba(0,0,0,.55)', 0) } });
      if (e >= 2) { T(DOMERIM, e >= 3 ? c3 : mix(c3, s.c2, .5), 1.3); c.strokeStyle = 'rgba(255,255,255,' + (e >= 4 ? .45 : .28) + ')'; c.lineWidth = 1.4; c.beginPath(); c.arc(X(-.05), Y(-.1), KX * .9, PI * 1.22, PI * 1.56); c.stroke() }
      if (e === 2) dot(-.02, -1.14, 1.7, s.c2, 1);
      if (e >= 3) S('M-.56 -.4L-.22 -.42 -.26 .26 -.5 .5Z', sh(c1, .9), 1);
      if (e >= 5) { if (!(s.q >= 2 && s.v % 2)) S('M.5 -1L1.5 -1.7 .9 -.7Z', c3, 1.1); gem(X(.4), Y(-.66), 1.5, 2, '#7fd0ff', .6) }
    },
    /* 西陆圣骑士：不戴盔，一道额环。铁环 → 带额牌 → 银环小翼 → 金环蓝宝石 → 金冠双翼带光环 */
    circlet(s, t) {
      const e = s.e, c3 = s.c3, band = e <= 1 ? '#8a8a84' : e === 2 ? '#b4b8ba' : e === 3 ? '#d4d8dc' : e >= 5 ? '#ffd870' : c3;
      if (e >= 5) { c.beginPath(); c.ellipse(X(-.1), Y(-1.42), KX * .72, KX * .2, -.12, 0, TAU); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = '#ffe9a0'; c.lineWidth = 1.3; c.stroke(); glow(X(-.1), Y(-1.42), KX * .95, 'rgba(255,220,130,.7)', .45) }
      if (e >= 3) { S('M-.72 -.5C-1.1 -.95 -1.5 -1.3 -2 -1.34C-1.8 -1 -1.66 -.56 -1.12 -.2Z', e >= 4 ? '#fff8e6' : '#d8dce0', 1); T('M-.9 -.5Q-1.3 -.8 -1.7 -1.1', 'rgba(0,0,0,.25)', .7); if (e >= 5) S('M-.7 -.62C-.9 -1.2 -1.2 -1.7 -1.6 -1.9C-1.5 -1.5 -1.44 -1.1 -1.1 -.7Z', '#fff8e6', 1) }
      TI('M-.96 -.46Q0 -.76 1 -.42', band, e >= 5 ? 2.6 : e <= 1 ? 1.5 : 1.9);
      if (e >= 5) S('M.02 -.74L.14 -1.12 .3 -.78 .42 -1.24 .56 -.76 .72 -1.02 .8 -.62Z', '#ffd870', 1);
      if (e >= 2) gem(X(.4), Y(-.6), e >= 4 ? 2 : 1.7, e >= 4 ? 2.7 : 2.2, e >= 4 ? '#7fd0ff' : e === 3 ? '#f4ecd8' : band, .8);
    },
    /* 兜帽：猎人（插羽毛）、刺客（压得低）、牧师（白的，带日徽）。最低一档只是贴头的皮帽 / 头巾 / 小帽 */
    hood(s, t, B, r) {
      const e = s.e, fl = s.fl, c4 = s.c4, c3 = s.c3, w = Math.sin(t * 2.6) * 1.5;
      if (e <= 1) {
        const col = fl === 'hun' ? mix('#7a5a3a', s.c2, .25) : c4;
        if (fl === 'rog') for (const k of [0, 1]) limb([X(-.98), Y(-.3), X(-1.5) - w - k * 2, Y(.16 + k * .5)], 1.6, col);
        S(CAP, col, 1.3); inside(CAP, () => dark(-1.3, -1.4, .62, 2, .16));
        if (fl === 'hun') { T('M-.3 -1.04L-.22 -.5M.36 -1L.38 -.58', 'rgba(0,0,0,.35)', .8); S('M-1.05 -.12L-.6 -.36 -.58 .46 -.96 .4Z', sh(col, .86), 1) }
        else if (fl === 'pri') T('M-1.02 -.16Q-.7 -.44 -.3 -.54Q.3 -.66 1.03 -.3', 'rgba(0,0,0,.22)', 1.2);
        else T('M-.7 -.9L-.5 -.44M0 -1.06L.06 -.56', 'rgba(0,0,0,.3)', .8);
        return;
      }
      if (fl === 'hun') { const a = Math.sin(t * 2.2) * .05; if (e >= 5) sway(.3, -1.1, a, () => { S('M.3 -1.1Q.1 -2.2 -1.2 -2.5Q-.9 -1.5 .3 -1.1Z', '#f4ecd8', 1.1); T('M.3 -1.1Q-.3 -1.9 -1.2 -2.5', RED, 1) }); else if (e >= 3) feather(X(.2), Y(-1.1), -.75 + a, r * (e >= 4 ? 1.15 : .8), 2, e >= 4 ? '#d8ccb0' : '#a89a80', e >= 4 ? RED : null) }
      if (fl === 'pri' && e >= 5) { c.beginPath(); c.arc(X(0), Y(-.5), KX * 1.45, PI * 1.02, PI * 1.98); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#ffe9a0'; c.lineWidth = 1.5; c.stroke(); for (let i = 0; i < 5; i++) { const a = PI * (1.14 + i * .18); limb([X(0) + Math.cos(a) * KX * 1.5, Y(-.5) + Math.sin(a) * KX * 1.5, X(0) + Math.cos(a) * KX * 1.72, Y(-.5) + Math.sin(a) * KX * 1.72], 1, '#ffd870') } }
      if (fl !== 'pri') S(fl === 'rog' && e >= 4 ? 'M-1.04 -.56L-1.62 -1.36 -.56 -1Z' : 'M-1 -.66L-1.4 -1.2 -.62 -1Z', c4, 1.2); S(HOOD, c4, 1.3);
      inside(HOOD, () => { dark(-1.5, -1.5, .7, 2.6, .14); if (fl === 'pri' && e >= 4) { c.strokeStyle = 'rgba(232,184,80,.4)'; c.lineWidth = .7; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(X(-1.2 + i * .5), Y(-1.4)); c.lineTo(X(-.8 + i * .5), Y(-.4)); c.stroke() } } });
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
      const cone = e <= 1 ? 'M-.92 -.5Q-.86 -1.45 -1.5 -1.8Q-.1 -1.86 .92 -.56Z' : e === 2 ? 'M-.9 -.5Q-.56 -1.7 -1 -2.36Q.14 -1.74 .92 -.58Z' : e === 3 ? 'M-.9 -.5Q-.5 -2 -.9 -2.9Q.2 -2 .92 -.58Z' : 'M-.9 -.5Q-.44 -2 -.62 -2.62Q-.9 -3.02 -1.5 -2.72Q-.7 -3.4 -.12 -2.6Q.3 -1.9 .92 -.58Z';
      S(cone, c1, 1.3); inside(cone, () => { dark(-1.6, -3.5, .9, 3.2, .16); if (e <= 1) poly([X(-.2), Y(-1.2), X(.2), Y(-1.26), X(.24), Y(-.9), X(-.18), Y(-.86)], lt(c1, .16), .6) });
      if (e >= 5) for (const [sx, sy] of [[-.3, -1.1], [.2, -1.5], [-.5, -1.9]]) spark(X(sx), Y(sy), 1.7, '#f0d070');
      c.beginPath(); c.ellipse(X(.04), Y(-.56), KX * brim, KX * (e <= 1 ? .28 : .34), -.06, 0, TAU); fs(sh(c1, .86), 1.3);
      if (e >= 5) { c.beginPath(); c.ellipse(X(.04), Y(-.56), KX * brim - 1.4, KX * .34 - 1.2, -.06, .2, PI - .2); c.strokeStyle = c3; c.lineWidth = .9; c.stroke() }
      if (e >= 2) T('M-.86 -.78Q0 -.58 .88 -.82', e >= 3 ? c3 : mix(c3, c1, .5), e >= 3 ? 2 : 1.5);
      if (e >= 4) { poly([X(.24), Y(-.86), X(.56), Y(-.9), X(.58), Y(-.6), X(.26), Y(-.56)], e >= 5 ? '#ffe9a0' : c3, .8); dot(.41, -.73, .7, INK, 0) }
      if (e >= 5) { gem(X(-1.5), Y(-2.72), 1.6, 2.2, s.q >= 2 ? ['#e0b8ff', '#9fd8ff', '#ffb0a0', '#b8f0a0'][s.v % 4] : '#9fd8ff', .7); glow(X(-1.5), Y(-2.72), 6, 'rgba(160,190,255,.8)', .55 + .2 * Math.sin(t * 3)) }
    },
    /* 东土甲士、祝卫：胄。皮胄 → 铁胄带棱 → 红缨顿项 → 朱漆金沿高缨 → 金胄双翎 */
    zhou(s, t) {
      const e = s.e, c3 = s.c3, tas = s.fl === 'pal' ? '#f4ecd8' : RED, w = Math.sin(t * 2.8) * .06;
      if (e >= 3) { S('M-1.08 .46L-1.34 1.12 -.62 1.18 -.52 .6Z', s.c1, 1.1); T('M-1.2 .78L-.58 .86', 'rgba(0,0,0,.4)', .8); if (e >= 4) T('M-1.34 1.12L-.62 1.18', c3, 1) }
      if (e >= 5) for (const sg of [-1, 1]) { P('M' + (.3 + sg * .5) + ' -.8Q' + (.3 + sg * 1.1) + ' -1.5 ' + (.3 + sg * .9) + ' -2.1'); c.strokeStyle = INK; c.lineWidth = 3; c.lineCap = 'round'; c.stroke(); c.strokeStyle = c3; c.lineWidth = 1.5; c.stroke() }
      S(ZHOU, e >= 3 ? s.c1 : e === 2 ? s.c2 : mix('#6a5440', s.c2, .4), 1.3);
      inside(ZHOU, () => { dark(-1.3, -1.4, .6, 2.2, .16); if (e >= 2) { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .8; for (const k of [-.7, -.2, .3, .75]) { c.beginPath(); c.moveTo(X(k), Y(-.3)); c.lineTo(X(k * .6), Y(-1.05)); c.stroke() } } else T('M-.3 -1.2L-.2 -.4', 'rgba(0,0,0,.3)', .8); if (e >= 4) { c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1.3; c.beginPath(); c.arc(X(-.05), Y(-.1), KX * .9, PI * 1.22, PI * 1.5); c.stroke() } });
      T('M-.5 -.42L1.06 -.3', e >= 3 ? c3 : e === 2 ? mix(c3, s.c2, .45) : 'rgba(0,0,0,.4)', e >= 4 ? 1.9 : 1.5);
      if (e >= 2) { ell(X(.3), Y(-.37), r2(.18), r2(.14), e >= 3 ? c3 : '#8a8478', 1); ell(X(-.02), Y(-1.14), r2(.22), r2(.18), e >= 3 ? c3 : '#8a8478', 1) }
      if (e >= 3) sway(-.02, -1.24, w, () => S(e >= 4 ? 'M-.1 -1.24Q-.2 -2.5 -1.2 -2Q-.4 -1.5 .1 -1.24Z' : 'M-.1 -1.24Q-.2 -2 -.8 -1.6Q-.4 -1.5 .1 -1.24Z', tas, 1.2));
      if (e >= 5) { ell(X(.3), Y(-.37), r2(.24), r2(.2), '#fff4c8', 1); ell(X(.24), Y(-.4), .5, .6, INK, 0); ell(X(.37), Y(-.4), .5, .6, INK, 0) }
    },
    /* 东土射师：抹额。布条 → 红抹额 → 加铜额牌 → 金边插一根雉翎 → 双翎嵌玉 */
    band(s, t, B, r) {
      const e = s.e, col = e <= 1 ? mix(s.c3, DRAB, .55) : s.c3, w = Math.sin(t * 2.6) * 1.5, a = Math.sin(t * 2.2) * .05;
      if (e >= 4) { if (e >= 5) feather(X(-.7), Y(-.56), -.95 + a, r * 1.5, 2.1, '#b88a50', '#3a2a1e'); feather(X(-.5), Y(-.62), -.55 + a, r * 1.75, 2.3, '#c89a58', '#3a2a1e') }
      TI('M-.98 -.44Q0 -.74 1 -.4', col, e <= 1 ? 1.7 : 2.6);
      if (e >= 4) T('M-.98 -.52Q0 -.82 1 -.48', '#f4dc8c', .7);
      for (const k of e <= 1 ? [0] : [0, 1]) limb([X(-.96), Y(-.42), X(-1.5) - w - k * 2, Y(.1 + k * .5)], e <= 1 ? 1.2 : 1.6, col);
      if (e === 3 || e === 4) S('M.2 -.86L.62 -.8 .6 -.4 .2 -.46Z', e >= 4 ? '#e8c060' : '#b8a070', .8);
      if (e >= 5) { ell(X(.4), Y(-.6), r * .2, r * .2, '#8fe0c0', .9); glow(X(.4), Y(-.6), 4.5, 'rgba(140,230,190,.8)', .5) }
      if (B.style === 'knot' || B.style === 'short') ell(X(-.5), Y(-1.1), r * .3, r * .28, B.hair, 1.2);
    },
    /* 东土游侠：斗笠。破草帽 → 竹斗笠 → 系带压边 → 漆笠垂纱 → 黑漆金边挂符 */
    douli(s, t) {
      const e = s.e, c3 = s.c3, col = e <= 1 ? '#b0985e' : e === 2 ? '#c0a060' : e === 3 ? '#a88a4e' : e === 4 ? mix('#5a4a3a', s.c2, .4) : '#2e2a34';
      if (e >= 4) { const w = Math.sin(t * 2) * .04; c.save(); c.globalAlpha *= .72; sway(-1.5, -.5, w, () => S('M-1.74 -.52L-.9 -.62 -.86 .5Q-1.3 .7 -1.66 .46Z', '#1c1a22', 1)); c.restore() }
      const D = e <= 1 ? 'M.04 -1.5Q.9 -1.05 1.5 -.5Q.6 -.7 .2 -.66L.1 -.8 -.1 -.64Q-.8 -.62 -1.45 -.52Q-.8 -1.1 .04 -1.5Z' : 'M.04 -1.66Q1.1 -1.1 1.86 -.44Q.1 -.78 -1.8 -.5Q-1 -1.16 .04 -1.66Z';
      S(D, col, 1.3); c.strokeStyle = e >= 4 ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.28)'; c.lineWidth = .8; const k0 = e <= 1 ? .8 : 1; for (const k of [-1.3, -.7, -.1, .6, 1.3]) { c.beginPath(); c.moveTo(X(.04), Y(-1.6 * (e <= 1 ? .9 : 1))); c.lineTo(X(k * k0), Y(-(.56 + Math.abs(k) * .02))); c.stroke() }
      if (e >= 2 && e <= 3) T('M-1.1 -.86Q0 -1.16 1.2 -.82', 'rgba(0,0,0,.22)', .8);
      if (e >= 3) T(e <= 1 ? D : 'M1.86 -.44Q.1 -.78 -1.8 -.5', e >= 5 ? GOLD : e === 4 ? c3 : '#5a4630', e >= 4 ? 1.4 : 1.2);
      if (e >= 3) { T('M.86 -.56Q.9 .3 .5 .92', e >= 4 ? RED : '#6a4a30', .9) }
      if (e >= 5) { dot(.04, -1.62, 1.5, GOLD, .7); const w = Math.sin(t * 2.6) * .1; sway(1.3, -.5, w, () => { S('M1.2 -.5L1.5 -.5 1.5 .2 1.2 .2Z', '#f0dc9a', .8); T('M1.35 -.38L1.35 .08M1.27 -.2L1.43 -.2', RED, .8) }) }
    },
    /* 东土巫祝：鹿角羽冠。布抹额一根羽 → 短角 → 三叉角三根羽 → 大角垂珠 → 金角五羽 */
    antler(s, t, B, r) {
      const e = s.e, c2 = s.c2, horn = e >= 5 ? '#f0d070' : e >= 2 ? '#e4d8bc' : '#b8a888', k = e >= 4 ? 1.22 : e === 2 ? .7 : 1;
      if (e >= 2) for (const sg of [-1, 1]) { const bx = .06 + sg * .5, by = -.96; P('M' + bx + ' ' + by + 'Q' + (bx + sg * .5 * k) + ' ' + (by - .7 * k) + ' ' + (bx + sg * .34 * k) + ' ' + (by - 1.44 * k) + (e >= 3 ? 'M' + (bx + sg * .36 * k) + ' ' + (by - .62 * k) + 'L' + (bx + sg * .9 * k) + ' ' + (by - .98 * k) + 'M' + (bx + sg * .4 * k) + ' ' + (by - 1.02 * k) + 'L' + (bx + sg * .02) + ' ' + (by - 1.3 * k) : 'M' + (bx + sg * .36 * k) + ' ' + (by - .62 * k) + 'L' + (bx + sg * .8 * k) + ' ' + (by - .9 * k))); c.strokeStyle = INK; c.lineWidth = 3.4; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); c.strokeStyle = horn; c.lineWidth = 1.7; c.stroke() }
      const fs_ = e <= 1 ? [[.06, '#d8ccb0']] : e === 2 ? [[-.1, RED], [.26, '#f4ecd8']] : e >= 5 ? [[-.5, '#f4ecd8'], [-.22, RED], [.06, '#f4ecd8'], [.34, RED], [.62, '#f4ecd8']] : [[-.3, RED], [.06, '#f4ecd8'], [.42, RED]];
      for (const [fx_, col] of fs_) { const w = Math.sin(t * 2.4 + fx_ * 4) * .06, h = e >= 4 ? 2.2 : e >= 3 ? 1.9 : 1.6; sway(fx_, -.84, w, () => S('M' + fx_ + ' -.84Q' + (fx_ - .2) + ' -1.5 ' + fx_ + ' ' + (-h) + 'Q' + (fx_ + .2) + ' -1.5 ' + fx_ + ' -.84Z', col, 1)) }
      TI('M-.98 -.5Q0 -.8 1 -.46', e <= 1 ? mix(c2, DRAB, .4) : c2, e <= 1 ? 2 : 2.8);
      if (e >= 2) for (const u of [-.5, 0, .5]) ell(X(u), Y(-(.7 - Math.abs(u) * .12)), 1.3, 1.3, e >= 5 ? '#8fe0c0' : '#f4ecd8', .7);
      if (e >= 3) limb([X(.44), Y(.5), X(.78), Y(.42)], 1.2, RED);
      if (e >= 4) for (const sg of [-1, 1]) { const x = X(sg > 0 ? .96 : -.92), w = Math.sin(t * 2.6 + sg) * .8; limb([x, Y(-.44), x + w * .5, Y(.1)], .8, RED); ell(x + w * .5, Y(.2), 1.3, 1.3, e >= 5 ? '#f0d070' : '#f4ecd8', .7); ell(x + w * .2, Y(-.16), 1, 1, '#8fe0c0', .5) }
      if (e >= 5) glow(X(.06), Y(-2), 8, 'rgba(255,220,130,.7)', .4);
    },
    /* 东土方士：冠。布巾包髻 → 小冠木簪 → 高一截带短飘带 → 高冠玉簪长飘带 → 金莲冠 */
    guan(s, t, B, r) {
      const e = s.e, c3 = s.c3, c2 = s.c2;
      if (e <= 1) { S('M-.56 -1.02Q-.6 -1.66 -.14 -1.68Q.34 -1.66 .3 -1.04Z', mix(c2, DRAB, .35), 1.2); T('M-.5 -1.2Q-.1 -1.1 .28 -1.22', 'rgba(0,0,0,.3)', .8); limb([X(-.78), Y(-1.34), X(.5), Y(-1.34)], 1.2, '#8a6a44'); return }
      const h = e === 2 ? 1.74 : e === 3 ? 1.9 : 2.05, top = h + .22;
      if (e >= 3) for (const sg of [-1, 1]) { const w = Math.sin(t * 2.2 + sg) * 1.2, l = e >= 4 ? -.2 : -.74; limb([X(-.14 + sg * .46), Y(-1.36), X(-.3 + sg * .5) - 3 - w, Y(l)], 1.2, e >= 5 ? GOLD : RED) }
      if (e >= 5) { for (const [dx, a] of [[-.5, -.5], [.22, .5]]) { c.save(); c.translate(X(-.14 + dx), Y(-1.2)); c.rotate(a); poly([-2.4, 0, -1.6, -8, 0, -11, 1.6, -8, 2.4, 0], '#ffe9a0', 1); c.restore() } }
      S('M-.52 -1.04L-.44 ' + (-h) + 'Q-.14 ' + (-top) + ' .16 ' + (-h) + 'L.24 -1.04Z', e >= 5 ? '#ffd870' : e >= 4 ? c3 : c2, 1.2);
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
      S('M-1.02 -.6L-1.5 -1.3 -.58 -1Z', s.c1, 1.2); S(HOOD, s.c1, 1.3); inside(HOOD, () => { dark(-1.5, -1.5, .7, 2.6, .18); spark(X(-.62), Y(-.3), 1.6, '#dff8ff'); spark(X(-.86), Y(.4), 1.2, s.c4); spark(X(-.2), Y(-1.12), 1.2, '#dff8ff') });
      T(HOODRIM, s.c3, 1.5);
      S('M.02 -.92Q.36 -1.3 .78 -.9Q.4 -.62 .02 -.92Z', '#fff8e0', .9); const b = .6 + .4 * Math.sin(t * 2.4); ell(X(.4), Y(-.93), 1.7, 1.9, s.c4, .6); ell(X(.4), Y(-.93), .6, 1.1, INK, 0); glow(X(.4), Y(-.93), 7, 'rgba(120,220,255,.8)', .35 + .3 * b);
      for (const [x, y] of [[.4, -1.42], [.02, -1.24], [.8, -1.22]]) limb([X(x), Y(y), X(x + (x - .4) * .2), Y(y - .16)], .8, s.c3);
      fringe(B);
    },
    /* 观星皮盔：皮盔上推着一只黄铜观星镜，耳侧一颗星钉 */
    gazer(s, t) {
      S(CAP, s.c1, 1.3); inside(CAP, () => { dark(-1.3, -1.4, .62, 2, .18); T('M-.3 -1.06L-.2 -.5', 'rgba(0,0,0,.35)', .8) });
      S('M-1.05 -.12L-.58 -.38 -.54 .56 -.8 .7 -.98 .4Z', sh(s.c1, .86), 1.1); spark(X(-.78), Y(.14), 1.7, s.c3);
      TI('M-1.02 -.5Q0 -.86 1.02 -.44', s.c2, 1.8);
      ell(X(.42), Y(-.76), r2(.36), r2(.34), s.c3, 1.2); ell(X(.42), Y(-.76), r2(.24), r2(.22), s.c4, .8); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(X(.36), Y(-.82), r2(.07), 0, TAU); c.fill(); glow(X(.42), Y(-.76), 6, 'rgba(120,220,255,.8)', .35 + .15 * Math.sin(t * 2));
      ell(X(-.16), Y(-.86), r2(.2), r2(.19), s.c3, 1); ell(X(-.16), Y(-.86), r2(.11), r2(.1), sh(s.c4, .7), .6);
    },
    /* 巨像头盔：一整块凿出来的石盔，眉沿一道青光，顶上长着晶刺 */
    golem(s, t) {
      const D = 'M-1.08 .4L-1.16 -.5 -.84 -1.14 -.14 -1.36 .62 -1.2 1.1 -.62 1.06 -.14 .52 -.42 .4 -.1 .26 -.44 -.56 -.38 -.5 .52Z';
      for (const [x, a, l, w] of [[-.5, -.5, .95, 2], [-.1, -.1, 1.3, 2.4], [.3, .35, .8, 1.8]]) { c.save(); c.translate(X(x), Y(-1.16)); c.rotate(a); shard(0, 0, w, l * KX, s.c3); c.restore() }
      S(D, s.c1, 1.3); inside(D, () => { dark(-1.3, -1.4, .62, 2.2, .2); poly([X(-.3), Y(-1.3), X(.3), Y(-1.2), X(.1), Y(-.7), X(-.4), Y(-.8)], 'rgba(255,255,255,.1)', 0); T('M-.84 -1.14L-.5 -.7 -.6 -.38M.62 -1.2L.5 -.8 .8 -.5', 'rgba(0,0,0,.45)', .9) });
      T(DOMERIM, INK, 3); T(DOMERIM, s.c3, 1.5); glow(X(.3), Y(-.4), 9, 'rgba(120,220,255,.8)', .4 + .15 * Math.sin(t * 2.2));
      S('M-.56 -.38L-.2 -.42 -.24 .3 -.5 .52Z', sh(s.c1, .86), 1);
    },
  };

  /* ================= 兵器（画在手上，尖朝上；g：劈的时候是刀光，施法的时候是蓄的光，弓是拉开了多少） ================= */
  const GLOWC = ['120,200,255', '255,200,110', '200,140,255', '140,230,170'];
  const wglow = s => s.q >= 2 && !s.u ? GLOWC[s.v % 4] : s.E ? GLOWC[1] : GLOWC[0];
  const WP = {
    /* 剑：旧铁剑 → 铁剑 → 阔剑 → 骑士剑 → 钢剑 → 星纹剑 */
    sword(s, t, g) {
      const e = Math.min(s.e, 6), c3 = s.c3, steel = ['#a8a59c', '#c4ccd4', '#cdd5dc', '#d8e0e8', '#f0f6ff', '#eaf4ff', '#f4f8ff'][e], tip = [-22.5, -26, -27, -31, -31, -32, -32][e], hw = [1.5, 1.6, 2.6, 1.8, 2, 2.1, 2.2][e];
      if (e <= 0) { poly([-1.5, -3, -1.5, -19, -.3, tip, 1.5, -19.5, 1.5, -13, .5, -12, 1.5, -11, 1.5, -3], steel, 1.1); ell(-.5, -8, .9, 1.3, 'rgba(130,74,34,.55)', 0) }
      else if (e >= 6 && s.v % 3 === 1) poly([-1.4, -3, -2.6, -18, 0, tip, 2.6, -18, 1.4, -3], steel, 1.1);
      else poly([-hw, -3, -hw, tip + 4.5, 0, tip, hw, tip + 4.5, hw, -3], steel, 1.1);
      if (e >= 1) lineC(0, -4.5, 0, tip + 5, e >= 5 ? 'rgba(' + wglow(s) + ',.95)' : 'rgba(120,140,160,.8)', e >= 5 ? 1.1 : .7);
      if (e >= 5) for (const y of [-10, -16, -22]) lineC(-1.1, y - 1, 1.1, y + 1, 'rgba(' + wglow(s) + ',.95)', .8);
      if (e <= 0) poly([-3.2, -3.6, 3.2, -3.6, 3, -1.6, -3, -1.6], '#6a5a48', 1); else if (e === 1) poly([-4.5, -3.6, 4.5, -3.6, 4, -1.4, -4, -1.4], '#7a8088', 1.1); else if (e === 2) poly([-5.6, -3.7, 5.6, -3.7, 4.6, -1.2, -4.6, -1.2], mix(c3, '#7a8088', .4), 1.1); else if (e === 3) poly([-7, -2.4, -6.3, -4.3, 6.3, -4.3, 7, -2.4, 4.4, -1.3, -4.4, -1.3], c3, 1.1); else poly([-7.2, -5.8, -3.6, -4.2, 3.6, -4.2, 7.2, -5.8, 5, -1.2, -5, -1.2], c3, 1.1);
      limb([0, -1, 0, 4.5], 2, e <= 0 ? '#6a5a44' : '#4a3222'); if (e >= 1) ell(0, 5.6, e >= 4 ? 2.1 : 1.9, e >= 4 ? 2.1 : 1.9, e >= 4 ? '#d84a4a' : e >= 2 ? c3 : '#7a8088', 1);
      if (e >= 4) gem(0, -2.7, 1.2, 1.4, e >= 5 ? '#7fd0ff' : '#fff4c8', .5);
      if (e >= 5) glow(0, -17, 12, 'rgba(' + wglow(s) + ',.6)', .45 + g * .5);
    },
    /* 东土的刀：旧柴刀 → 铁刀 → 阔刃 → 环首刀挂穗 → 金镡 → 錾纹 */
    dao(s, t, g) {
      const e = Math.min(s.e, 6), c3 = s.c3, steel = ['#a8a59c', '#c4c9cc', '#cfd4d6', '#d6dadc', '#f0ecdc', '#f6f0dc', '#f6f0dc'][e], k = [.78, .88, .94, 1, 1, 1.05, 1.05][e], wd = e === 2 ? 1.5 : e >= 5 ? 1.2 : 1;
      c.beginPath(); c.moveTo(-1.6, -3); c.lineTo(-1.6, -22 * k); c.quadraticCurveTo(-1, -29 * k, 3.8 * wd, -30 * k); c.quadraticCurveTo(2.6 * wd, -22 * k, 2.4 * wd, -3); c.closePath(); fs(steel, 1.1);
      if (e <= 0) { ell(.4, -9, 1, 1.4, 'rgba(130,74,34,.55)', 0); poly([2.4, -14, 1.5, -13, 2.4, -12], INK, 0) }
      if (e >= 1) lineC(-.4, -4, -.2, -23 * k, e >= 5 ? 'rgba(' + wglow(s) + ',.95)' : 'rgba(90,100,110,.8)', e >= 5 ? 1.1 : .7);
      if (e >= 4) { c.strokeStyle = e >= 5 ? 'rgba(' + wglow(s) + ',.9)' : 'rgba(150,120,60,.8)'; c.lineWidth = .8; for (const y of [-9, -15, -21]) { c.beginPath(); c.arc(.9, y, 1.1, PI * .2, PI * 1.5); c.stroke() } }
      poly(e >= 4 ? [-4.4, -3.8, 5, -3.8, 4.4, -1.4, -3.8, -1.4] : [-3.6, -3.6, 4.2, -3.6, 4.2, -1.6, -3.6, -1.6], e <= 0 ? '#6a5a48' : e <= 2 ? mix(c3, '#7a8088', .5) : c3, 1);
      limb([0, -1.4, 0, 4.4], 2, e <= 0 ? '#6a5a44' : '#7a2018');
      if (e >= 3) { c.beginPath(); c.arc(0, 7, 2.3, 0, TAU); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = c3; c.lineWidth = 1.2; c.stroke(); limb([0, 9, -1.5 + Math.sin(t * 3) * 1.2, e >= 4 ? 16 : 14], 1.4, RED) } else if (e >= 1) ell(0, 5.4, 1.7, 1.7, '#7a8088', .9);
      if (e >= 5) glow(1, -18, 12, 'rgba(' + wglow(s) + ',.6)', .45 + g * .5);
    },
    /* 西陆的槌：旧木槌 → 箍铁木槌 → 铁槌 → 战槌带喙 → 钉槌 → 星纹槌 */
    hammer(s, t, g) {
      const e = Math.min(s.e, 6), c3 = s.c3;
      limb([0, 7, 0, -21], 2, e <= 0 ? '#7a6248' : WOOD);
      if (e <= 1) { poly([-5.4, -28, 5.4, -28, 5.4, -20.5, -5.4, -20.5], e ? '#9a7448' : '#8a6e50', 1.2); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = .7; for (const y of [-26, -24, -22.4]) { c.beginPath(); c.moveTo(-5, y); c.lineTo(5, y + .4); c.stroke() } if (e) for (const x of [-3.6, 3.6]) lineC(x, -28, x, -20.5, '#6a7078', 1.6); else poly([1.5, -28, 3.2, -26.4, 2.4, -28], INK, 0) }
      else {
        if (e >= 3) poly([-6.4, -27, -10.6, -24.8, -6.4, -22.6], e >= 5 ? '#f4ecd8' : '#a8aeb4', 1.1);
        if (e >= 4) for (const [x, y, dx, dy] of [[-3.2, -29, 0, -2.6], [3.2, -29, 0, -2.6], [6.4, -24.8, 2.8, 0], [-3.2, -20.5, 0, 2.2], [3.2, -20.5, 0, 2.2]]) poly([x - (dx ? 0 : 1.5), y - (dy ? 0 : 1.5), x + dx, y + dy, x + (dx ? 0 : 1.5), y + (dy ? 0 : 1.5)], e >= 5 ? c3 : '#c8ccd4', .9);
        poly([-6.4, -29, 6.4, -29, 6.4, -20.5, -6.4, -20.5], e >= 5 ? '#f4ecd8' : e >= 3 ? '#b8b8b0' : '#9aa0a6', 1.2); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(-5.6, -28.2, 3, 7);
        for (const y of [-29, -20.5]) lineC(-6.4, y, 6.4, y, e >= 3 ? c3 : '#6a7078', 1.2);
        if (e >= 5) { spark(0, -24.8, 3.2, 'rgb(' + wglow(s) + ')'); glow(0, -24.8, 13, 'rgba(' + wglow(s) + ',.7)', .5 + g * .5) }
      }
      ell(0, 8.4, 1.8, 1.8, e >= 2 ? c3 : '#6a5a48', .9);
    },
    /* 东土的槌：瓜锤。木疙瘩 → 箍铁 → 铁瓜 → 铜瓜挂穗带尖 → 狼牙钉 → 金瓜 */
    gua(s, t, g) {
      const e = Math.min(s.e, 6), c3 = s.c3, col = ['#8a6e50', '#9a7448', '#8a9098', '#b89858', '#c8a860', '#f0c860', '#f0c860'][e];
      limb([0, 9, 0, -20], 2, e <= 1 ? '#7a6248' : '#7a2018');
      if (e >= 3) limb([0, -18.6, -2 + Math.sin(t * 3) * 1.2, -11.5], 1.5, RED);
      if (e >= 3) poly([-1.3, -30.4, 0, -34.5, 1.3, -30.4], e >= 5 ? '#fff4c8' : '#cfd4d6', .9);
      if (e >= 4) for (let i = 0; i < 6; i++) { const a = -PI / 2 + (i - 2.5) * .62, cx = Math.cos(a) * 5.2, cy = -25 + Math.sin(a) * 5.8; if (Math.abs(i - 2.5) < .6) continue; poly([cx - Math.sin(a) * 1.3, cy + Math.cos(a) * 1.3, cx + Math.cos(a) * 3, cy + Math.sin(a) * 3, cx + Math.sin(a) * 1.3, cy - Math.cos(a) * 1.3], e >= 5 ? '#fff4c8' : '#cfd4d6', .8) }
      ell(0, -25, e <= 1 ? 4.6 : 5.2, e <= 1 ? 4.8 : 5.8, col, 1.2);
      if (e <= 1) { c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = .7; c.beginPath(); c.arc(-1, -25, 2.2, 0, PI * 1.4); c.stroke(); if (e) lineC(-4.4, -24.4, 4.4, -24.4, '#6a7078', 1.6) }
      else { c.strokeStyle = 'rgba(0,0,0,.32)'; c.lineWidth = .8; for (const k of [-1, 0, 1]) { c.beginPath(); c.ellipse(0, -25, Math.abs(k) * 3 + .01, 5.6, 0, k < 0 ? PI * .5 : -PI * .5, k < 0 ? PI * 1.5 : PI * .5); if (k) c.stroke(); else { c.beginPath(); c.moveTo(0, -30.6); c.lineTo(0, -19.4); c.stroke() } } c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(-2, -27.4, 1.4, 2, -.4, 0, TAU); c.fill(); lineC(-3.4, -19.6, 3.4, -19.6, e >= 3 ? c3 : '#6a7078', 1.4) }
      if (e >= 5) glow(0, -25, 13, 'rgba(' + wglow(s) + ',.7)', .5 + g * .5);
      ell(0, 10.2, 1.7, 1.7, e >= 2 ? c3 : '#6a5a48', .9);
    },
    /* 西陆法师的杖：旧木棍 → 嵌一粒碎晶 → 橡木杖卷头含晶 → 骨杖 → 符文杖 → 星纹杖 */
    staff(s, t, g) {
      const e = Math.min(s.e, 6), c3 = s.c3, cr = e >= 5 ? '#e0b8ff' : e >= 3 ? '#b8e4ff' : '#9fd8ff', gc = e >= 5 ? 'rgba(200,140,255,.9)' : 'rgba(120,200,255,.9)';
      if (e <= 0) { c.beginPath(); c.moveTo(0, 15); c.quadraticCurveTo(1.4, 0, -.4, -12); c.quadraticCurveTo(-1, -20, 1.6, -25); c.quadraticCurveTo(4.6, -27.6, 3.4, -23.4); c.strokeStyle = INK; c.lineWidth = 4.2; c.lineCap = 'round'; c.stroke(); c.strokeStyle = '#7a6248'; c.lineWidth = 2; c.stroke(); ell(.4, -6, 1.1, .9, '#5a4632', .6); if (g > 0) glow(2, -25, 5 + g * 8, gc, g * .8); return }
      limb([0, 15, 0, -22], 2, e === 3 ? BONE : e >= 5 ? '#4a3a5a' : WOOD);
      if (e === 3) { for (const y of [-6, -1, 4]) ell(0, y, 1.7, 1.1, BONE, .8); ell(0, -21.5, 2.6, 2, BONE, 1) }
      if (e >= 4) for (const y of [-14, -8, -2, 4]) lineC(-.9, y - .9, .9, y + .9, e >= 5 ? '#f0d070' : CYAN, .9);
      if (e === 1) { limb([0, -22, -2.4, -26], 1.6, WOOD); limb([0, -22, 2.4, -26], 1.6, WOOD); gem(0, -25.5, 1.8, 2.4, '#8fc0e0', .8); glow(0, -25.5, 5 + g * 8, gc, .3 + g * .6); return }
      if (e >= 5) { /* 一弯月牙托着一颗悬着的星晶 */ c.beginPath(); c.arc(0, -27, 5.6, PI * .12, PI * .88); c.strokeStyle = INK; c.lineWidth = 3.6; c.stroke(); c.strokeStyle = c3; c.lineWidth = 1.8; c.stroke(); const by = -29.5 + Math.sin(t * 2.4) * .8; poly([0, by - 5, 1.4, by - 1.4, 5, by, 1.4, by + 1.4, 0, by + 5, -1.4, by + 1.4, -5, by, -1.4, by - 1.4], s.q >= 2 ? lt('#' + GLOWC[s.v % 4].split(',').map(x => (+x).toString(16).padStart(2, '0')).join(''), .4) : cr, 1); for (let i = 0; i < 2; i++) { const a = t * 2 + i * PI; ell(Math.cos(a) * 7.5, by + Math.sin(a) * 2.4, 1, 1, '#fff', .4) } glow(0, by, 10 + g * 10, s.q >= 2 ? 'rgba(' + GLOWC[s.v % 4] + ',.9)' : gc, .5 + g * .5); return }
      c.beginPath(); c.arc(0, -26, 4.6, .9, TAU - .9 + PI * .65); c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = e === 3 ? BONE : e >= 4 ? c3 : mix(c3, WOOD, .5); c.lineWidth = 1.6; c.stroke();
      poly(e >= 4 ? [0, -32.5, 3.2, -26.5, 0, -20.8, -3.2, -26.5] : [0, -31.5, 2.8, -26.5, 0, -21.5, -2.8, -26.5], cr, 1); if (e >= 4) lineC(-.8, -29.5, -.8, -24.5, 'rgba(255,255,255,.7)', .7);
      if (e === 2) poly([-1, -18, -4.2, -19.4, -2.6, -16.4], '#6a8a4a', .7);
      glow(0, -26.5, 9 + g * 9, gc, .45 + g * .55);
    },
    /* 西陆牧师的日轮杖：木十字 → 木轮 → 铜轮短芒 → 骨白杖八芒 → 金日轮 → 双环长芒 */
    sunstaff(s, t, g) {
      const e = Math.min(s.e, 6), c3 = s.c3;
      limb([0, 15, 0, -21], 2, e <= 1 ? '#7a6248' : e === 3 ? BONE : e >= 4 ? '#c8a860' : '#8a6a3a');
      if (e <= 0) { limb([-3.6, -22, 3.6, -22], 1.8, '#7a6248'); limb([0, -21, 0, -27], 1.8, '#7a6248'); if (g > 0) glow(0, -23, 5 + g * 8, 'rgba(255,220,130,.9)', g * .8); return }
      const n = e === 1 ? 0 : e === 2 ? 4 : 8, r0 = e >= 4 ? 5.4 : 4.6, r1 = e >= 5 ? 9.4 : e === 4 ? 7.4 : e === 3 ? 6.6 : 6.4;
      if (e >= 5) { c.beginPath(); c.arc(0, -26, 7.4, 0, TAU); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(); c.strokeStyle = '#ffd870'; c.lineWidth = 1.1; c.stroke() }
      for (let i = 0; i < n; i++) { const a = i * TAU / n + t * .5; limb([Math.cos(a) * r0, -26 + Math.sin(a) * r0, Math.cos(a) * r1, -26 + Math.sin(a) * r1], 1.1, e >= 4 ? '#ffd870' : e === 3 ? '#e8d8a0' : '#c8a04a') }
      if (e === 1) { ell(0, -26, 4.4, 4.4, '#9a7448', 1.1); ell(0, -26, 2.2, 2.2, '#6a5236', .8) }
      else { ell(0, -26, e >= 4 ? 4.4 : 3.8, e >= 4 ? 4.4 : 3.8, e >= 4 ? '#fff2c0' : e === 3 ? '#f0e0b0' : '#d8b060', 1.1); if (e >= 4) ell(0, -26, 1.6, 1.6, '#ffd870', .6) }
      if (e >= 2) glow(0, -26, (e >= 4 ? 9 : 6) + g * 10, 'rgba(255,220,130,.9)', (e >= 4 ? .45 : .25) + g * .55); else if (g > 0) glow(0, -26, 5 + g * 8, 'rgba(255,220,130,.9)', g * .8);
    },
    /* 东土巫祝的铃杖：棍头拴一只铃 → 小环两铃 → 铜环三铃 → 骨环缀珠 → 朱白飘带 → 金环嵌玉 */
    bell(s, t, g) {
      const e = Math.min(s.e, 6), ring = e >= 5 ? '#f0d070' : e === 3 ? BONE : e >= 2 ? '#c8a04a' : '#a08a5a';
      limb([0, 14, 0, -20], 1.8, e <= 1 ? '#7a6248' : '#5a2a1c');
      if (e <= 0) { const w = Math.sin(t * 5) * .6; limb([0, -20, 2.4 + w, -17], .8, RED); ell(2.6 + w, -15.4, 1.7, 2, '#c8a04a', .8); if (g > 0) glow(0, -20, 5 + g * 8, 'rgba(255,170,90,.9)', g); return }
      if (e >= 4) for (const sg of [-1, 1]) { const w = Math.sin(t * 2.4 + sg) * 1.2; c.beginPath(); c.moveTo(0, -29.6); c.quadraticCurveTo(sg * 4 + w, -36, sg * 2 + w, -40); c.quadraticCurveTo(sg * 1 + w, -35, 0, -29.6); c.closePath(); fs(sg < 0 ? '#c8321f' : '#f4ecd8', .9) }
      const R = e === 1 ? 3.4 : 4.6; c.beginPath(); c.arc(0, -25 + (4.6 - R), R, 0, TAU); c.strokeStyle = INK; c.lineWidth = 3.2; c.stroke(); c.strokeStyle = ring; c.lineWidth = 1.5; c.stroke();
      for (const [bx, by] of e === 1 ? [[-3.4, -22.6], [3.4, -22.6]] : [[-4.6, -23], [4.6, -23], [0, -20.2]]) { const w = Math.sin(t * 5 + bx) * .6; ell(bx + w, by + 1.4, 1.5, 1.8, e >= 5 ? '#ffe070' : '#e0b030', .8) }
      if (e === 3) for (const a of [-2.4, -1.57, -.74]) ell(Math.cos(a) * 4.6, -25 + Math.sin(a) * 4.6, 1.1, 1.1, '#f4ecd8', .6);
      if (e >= 5) { ell(0, -25, 1.9, 1.9, '#8fe0c0', .8); glow(0, -25, 7 + g * 9, 'rgba(255,190,100,.9)', .4 + g * .6) } else if (g > 0) glow(0, -25, 7 + g * 9, 'rgba(255,170,90,.9)', g);
    },
    /* 东土方士的拂尘：稀稀几根 → 短柄 → 青钮七缕 → 骨柄套环 → 玉钮长缕挂穗 → 金柄流光 */
    fuchen(s, t, g) {
      const e = Math.min(s.e, 6), n = e <= 0 ? 4 : e === 1 ? 5 : e >= 5 ? 9 : 7, L = e >= 4 ? 1.22 : e <= 1 ? .8 : 1;
      limb([0, 13, 0, -20], 1.7, e <= 1 ? '#7a6248' : e === 3 ? BONE : e >= 5 ? '#c8a04a' : '#5a2a1c');
      if (e >= 4) limb([0, 13, -1.4 + Math.sin(t * 3), 19], 1.3, RED);
      if (e === 3) for (const y of [-12, -5]) ell(0, y, 1.6, 1, BONE, .8);
      ell(0, -21, 2.2, 2.2, e >= 5 ? '#f0d070' : e >= 4 ? '#8fe0c0' : e >= 2 ? '#7fb8a8' : '#8a7a5e', 1); c.lineCap = 'round';
      for (let i = 0; i < n; i++) { const a = -1.9 + i * .22 * 7 / n + Math.sin(t * 2.2 + i) * .08; c.beginPath(); c.moveTo(0, -22); c.quadraticCurveTo(Math.cos(a) * 9 - 2, -26 + Math.sin(a) * 4, (-6 - i * .9 * 7 / n) * L + Math.sin(t * 2.4 + i * .7) * 1.4, -22 + (11 + i * .5) * L); c.strokeStyle = e <= 0 ? (i % 2 ? '#b8b0a0' : '#9a9282') : e >= 5 ? (i % 2 ? '#fff8e0' : '#f0d890') : i % 2 ? '#f4f0e6' : '#d8d2c2'; c.lineWidth = 1; c.stroke() }
      if (e >= 5) glow(0, -21, 7 + g * 9, 'rgba(255,200,110,.9)', .4 + g * .6); else if (g > 0) glow(0, -21, 6 + g * 9, 'rgba(255,170,90,.9)', g);
    },
    bow(s, t, d) { bowOf(s, t, d, 0) }, jiaogong(s, t, d) { bowOf(s, t, d, 1) },
    /* 匕首：旧小刀 → 铁匕 → 弯匕 → 刺匕 → 钢匕 → 星纹匕 */
    dagger(s, t, g) {
      const e = Math.min(s.e, 6), c3 = s.c3, steel = e <= 0 ? '#a8a59c' : e >= 4 ? '#f4f8ff' : '#d4dce4';
      if (e <= 0) { poly([-1.3, -2.4, -1.3, -9.5, .2, -12.5, 1.3, -9, 1.3, -2.4], steel, 1); ell(-.2, -6, .7, 1, 'rgba(130,74,34,.55)', 0) }
      else if (e === 2) { c.beginPath(); c.moveTo(-1.5, -2.4); c.quadraticCurveTo(-2.4, -10, 1.6, -16.5); c.quadraticCurveTo(2.6, -9, 1.5, -2.4); c.closePath(); fs(steel, 1) }
      else if (e === 3) poly([-1.1, -2.4, -.9, -15, 0, -19.5, .9, -15, 1.1, -2.4], steel, 1);
      else if (e >= 4) { poly([-1.4, -2.4, -2.3, -9, 0, -17.5, 2.3, -9, 1.4, -2.4], steel, 1); lineC(0, -4, 0, -14, e >= 5 ? 'rgba(' + (s.q >= 2 && !s.u ? GLOWC[s.v % 4] : s.E ? '255,90,70' : '170,150,255') + ',.95)' : 'rgba(120,140,160,.8)', e >= 5 ? 1 : .7) }
      else poly([-1.5, -2.4, -1.5, -12.5, 0, -16, 1.5, -12.5, 1.5, -2.4], steel, 1);
      poly(e >= 4 ? [-4, -3.4, 4, -3.4, 3, -1.2, -3, -1.2] : e <= 0 ? [-2.4, -3, 2.4, -3, 2.2, -1.6, -2.2, -1.6] : [-3.4, -3, 3.4, -3, 3, -1.4, -3, -1.4], e <= 1 ? '#6a6a6a' : e === 2 ? mix(c3, '#6a6a6a', .4) : c3, .9);
      limb([0, -1, 0, 3], 1.8, e <= 0 ? '#6a5a44' : '#2a2018');
      if (s.E && e >= 3) { c.beginPath(); c.arc(0, 4.8, 1.5, 0, TAU); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.strokeStyle = c3; c.lineWidth = .9; c.stroke() } else if (e >= 3) ell(0, 3.8, 1.2, 1.2, e >= 4 ? '#d84a4a' : c3, .7);
      if (e >= 5) glow(0, -9, 8, s.q >= 2 && !s.u ? 'rgba(' + GLOWC[s.v % 4] + ',.6)' : s.E ? 'rgba(255,90,70,.6)' : 'rgba(170,150,255,.6)', .5 + g * .5);
    },
  };
  /* 弓：小树枝弓 → 短弓 → 猎弓 → 反曲弓 → 角弓 → 星纹弓。东土是角弓的样子，缠朱绳 */
  function bowOf(s, t, d, E) {
    const e = Math.min(s.e, 6), h = [13, 15, 17.5, 18, 19.5, 20, 20.5][e], k = h / 17.5, wood = E ? ['#6a5a48', '#5a3a26', '#5a3a26', '#7a4a2a', '#c8a04a', '#e0c070', '#e0c070'][e] : ['#7a6a52', '#7a5632', '#7a5632', '#8a5a34', '#d8c08a', '#e8d8a8', '#e8d8a8'][e], tx = E ? -3 * k : -1.5, rec = e >= 3;
    c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
    if (E) { c.moveTo(-3 * k + (rec ? 2.6 : 0), -h - (rec ? 2 : 0)); if (rec) c.quadraticCurveTo(-3 * k - 1, -h - 1, -3 * k, -h); c.quadraticCurveTo(-1 * k, -15 * k, 2.5 * k, -11 * k); c.quadraticCurveTo(6.5 * k, -5 * k, 3.4, 0); c.quadraticCurveTo(6.5 * k, 5 * k, 2.5 * k, 11 * k); c.quadraticCurveTo(-1 * k, 15 * k, -3 * k, h); if (rec) c.quadraticCurveTo(-3 * k - 1, h + 1, -3 * k + 2.6, h + 2) }
    else { c.moveTo(-1.5 + (rec ? 3 : 0), -h - (rec ? 2.2 : 0)); if (rec) c.quadraticCurveTo(-2.6, -h - 1.4, -1.5, -h); c.quadraticCurveTo(8 * k, -8 * k, 4, 0); c.quadraticCurveTo(8 * k, 8 * k, -1.5, h); if (rec) c.quadraticCurveTo(-2.6, h + 1.4, 1.5, h + 2.2) }
    c.strokeStyle = INK; c.lineWidth = e >= 4 ? 4.2 : e <= 0 ? 3 : 3.6; c.stroke(); c.strokeStyle = wood; c.lineWidth = e >= 4 ? 2.4 : e <= 0 ? 1.4 : 1.9; c.stroke();
    if (e >= 4) for (const sg of [-1, 1]) lineC(tx + (E ? 0 : .2), sg * h, tx + (E ? 1.2 : 1.6) * 1, sg * (h - 3.4), e >= 5 ? '#fff4c8' : '#3a2a1e', 2.2);       // 弓梢包角
    if (E) { if (e >= 1) for (const y of e >= 2 ? [-9 * k, 0, 9 * k] : [0]) limb([3 + (y ? -.4 : .4), y - 1.4, 3 + (y ? -.4 : .4), y + 1.4], 2.2, e >= 5 ? '#f0c860' : '#b8321f') }
    else { if (e >= 1) limb([4, -2, 4, 2], 2.4, e >= 5 ? s.c3 : '#3a2a1e'); if (e >= 3) for (const sg of [-1, 1]) limb([5.4 * k, sg * 8 * k - .9, 5.2 * k, sg * 8 * k + .9], 2, e >= 4 ? s.c3 : '#3a2a1e') }
    if (e >= 5) { gem(E ? 3.6 : 4.2, 0, 1.3, 1.8, 'rgb(' + wglow(s) + ')', .5); glow(E ? 3.6 : 4.2, 0, 6, 'rgba(' + wglow(s) + ',.8)', .5) }
    bowString(tx, h, d, e >= 5 ? 'rgba(' + wglow(s) + ',.95)' : 'rgba(240,236,220,.9)', e >= 5 ? '#fff4c8' : '#cfd4d6');
  }
  function bowString(tx, h, d, col, head) { c.beginPath(); c.moveTo(tx, -h); c.lineTo(tx - d * 9, 0); c.lineTo(tx, h); c.strokeStyle = col; c.lineWidth = .7; c.stroke(); if (d > .05) { limb([tx - d * 9, 0, tx - d * 9 + 17, 0], 1, '#d8ccb0'); poly([tx - d * 9 + 17, -1.8, tx - d * 9 + 21, 0, tx - d * 9 + 17, 1.8], head, .8) } }
  /* 单独设计的兵器 */
  const UWP = {
    /* 狼骨杖：杖头一只狼头骨，眼窝里一点幽光，颈下拴红布和两根羽 */
    wolfstaff(s, t, g) {
      limb([0, 15, 0, -20], 2, s.c2); for (const y of [-12, -7.5]) lineC(-1.5, y, 1.5, y + .8, s.c1, 1.2);
      const w = Math.sin(t * 2.6) * 1; limb([0, -18, -3 - w, -11], 1.5, s.c3); feather(-.6, -18, PI + .5 + w * .06, 8, 1.6, s.c4, null); feather(.4, -18, PI + .1 + w * .05, 6.5, 1.4, '#d8ccb0', null);
      c.save(); c.translate(0, -24); c.rotate(-.18);
      poly([-4.6, -3.6, -3.2, -7.4, -1.2, -4.4], s.c1, 1); poly([-1.8, -4.2, .4, -7.2, 1.4, -3.6], s.c1, 1);                    // 两只耳
      c.beginPath(); c.moveTo(-5, 0); c.quadraticCurveTo(-5.6, -4.6, -1, -4.6); c.quadraticCurveTo(3, -4.4, 8.6, -1.2); c.lineTo(8.8, .6); c.lineTo(3.2, 1.4); c.lineTo(2, 3.6); c.lineTo(-3.6, 3.4); c.quadraticCurveTo(-5, 2.4, -5, 0); c.closePath(); fs(s.c1, 1.2);
      ell(-.6, -1, 1.7, 1.5, INK, 0); poly([7.4, -1.2, 8.8, -.4, 7.6, .2], INK, 0); for (const x of [3.8, 5.6, 7.2]) poly([x - .8, .9, x, 3.2, x + .8, .8], '#fff8e8', .6); lineC(-3.4, 1.6, 1.4, 1.8, 'rgba(0,0,0,.3)', .7);
      glow(-.6, -1, 3.4 + g * 7, 'rgba(150,220,255,.95)', .7 + g * .3); ell(-.6, -1, .6, .6, '#dff8ff', 0); c.restore();
    },
    /* 狼筋弓：弓臂一道道缠着筋，两头是狼牙，握把裹灰毛 */
    sinewbow(s, t, d) {
      const h = 18.5, k = h / 17.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-1.5, -h); c.quadraticCurveTo(8 * k, -8 * k, 4, 0); c.quadraticCurveTo(8 * k, 8 * k, -1.5, h); c.strokeStyle = INK; c.lineWidth = 4.2; c.stroke(); c.strokeStyle = s.c1; c.lineWidth = 2.4; c.stroke();
      for (const sg of [-1, 1]) { for (const [x, y] of [[3.3, 14], [5.2, 10.6], [5.9, 6.8]]) lineC(x - 1.3, sg * y - .5 * sg, x + 1.3, sg * y + .5 * sg, s.c2, 1.3); poly([-2.6, sg * (h - 1.6), -.6, sg * (h + 4.6), .6, sg * (h - 2.4)], '#fff8e8', .9) }
      fur(4.2, -3.4, 4.2, 3.4, 4, 2.4, s.c4, 1, 0, .9); limb([4, -3, 4, 3], 2.6, s.c4); lineC(2.8, -1, 5.2, -.4, s.c3, 1); lineC(2.8, 1, 5.2, 1.6, s.c3, 1);
      bowString(-1.5, h, d, 'rgba(232,220,192,.95)', '#fff8e8');
    },
    /* 灰鬃之牙：一颗弯弯的长牙，根上裹一撮灰毛 */
    fang(s, t, g) {
      c.beginPath(); c.moveTo(-1.9, -2.4); c.quadraticCurveTo(-3, -11, 2.4, -17.5); c.quadraticCurveTo(2.6, -9, 1.9, -2.4); c.closePath(); fs(s.c1, 1); c.strokeStyle = 'rgba(120,90,50,.45)'; c.lineWidth = .7; c.beginPath(); c.moveTo(-.4, -4); c.quadraticCurveTo(-.8, -10, 1.6, -15); c.stroke();
      fur(-2.6, -2.2, 2.6, -2.2, 4, 2.2, s.c4, 0, -1, .8); limb([0, -1, 0, 3], 1.8, s.c2); lineC(-1, 0, 1, .6, s.c3, .9); lineC(-1, 1.6, 1, 2.2, s.c3, .9);
    },
    /* 灰鬃裂剑：剑身从中间裂开一道口，刃口带锯齿，护手上一圈灰鬃 */
    riftsword(s, t, g) {
      poly([-2.3, -3, -2.3, -9, -3.3, -10, -2.3, -11.2, -2.3, -16, -3.3, -17, -2.3, -18.2, -2.2, -24, -.6, -30, -.2, -22.5, .5, -22.5, 1, -27.5, 2.3, -23, 2.3, -3], s.c1, 1.1);
      poly([-.4, -21.5, .1, -8.5, .6, -21.5], INK, 0); lineC(1.3, -5, 1.3, -21, 'rgba(255,255,255,.6)', .7);
      fur(-5.4, -2.6, 5.4, -2.6, 6, 3, s.c4, 0, -1, .9); poly([-5.6, -3.8, 5.6, -3.8, 4.6, -1.2, -4.6, -1.2], s.c2, 1.1); for (const sg of [-1, 1]) poly([sg * 4.6, -3.6, sg * 8, -5.6, sg * 5.2, -1.6], '#fff8e8', .8);
      limb([0, -1, 0, 4.5], 2, '#3a2e26'); ell(0, 5.8, 2, 2, s.c3, 1); if (g > .05) glow(0, -17, 11, 'rgba(220,230,240,.5)', g * .5);
    },
    /* 狼首槌：槌头就是一只狼头，朝前龇着牙，眼里一点黄光 */
    wolfmace(s, t, g) {
      limb([0, 8, 0, -20], 2, WOOD); lineC(-1.6, -16, 1.6, -15.2, s.c3, 1.3); lineC(-1.6, -12.6, 1.6, -11.8, s.c3, 1.3);
      c.save(); c.translate(0, -25);
      poly([-5.6, -3.4, -5, -9, -2.2, -4.6], s.c1, 1.1); poly([-2.6, -4.6, -.6, -9.6, 1.2, -4.2], s.c1, 1.1);
      c.beginPath(); c.moveTo(-6.4, 4); c.quadraticCurveTo(-7.6, -3, -3.4, -5); c.quadraticCurveTo(1.4, -5.4, 5, -2.4); c.lineTo(9.6, -1.6); c.lineTo(10, .4); c.lineTo(5, 1); c.lineTo(9, 3.4); c.lineTo(8.2, 5); c.lineTo(1, 4.6); c.quadraticCurveTo(-3, 6.4, -6.4, 4); c.closePath(); fs(s.c1, 1.2);
      c.save(); c.clip(); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(-8, 1.6, 20, 6); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(-6, -5.4, 9, 2.4); c.restore();
      for (const [x, y, dy] of [[6.2, .9, 1.9], [7.8, .7, 1.6], [6.6, 3.4, -1.6], [4.6, 2.2, -1.2]]) poly([x - .7, y, x, y + dy, x + .7, y], '#fff8e8', .6);
      poly([8.6, -1.6, 10, -.8, 8.8, -.1], INK, 0); poly([-.6, -2.8, 2.4, -1.6, -.2, -.8], '#ffe070', .7); ell(.6, -1.7, .5, .6, INK, 0); glow(.6, -1.7, 4 + g * 6, 'rgba(255,210,90,.9)', .5 + g * .5);
      for (const [x, y] of [[-4, -1], [-3.2, 2.2]]) lineC(x, y, x - 1.6, y + 1, 'rgba(0,0,0,.35)', .8); c.restore();
      ell(0, 9.4, 1.8, 1.8, s.c3, .9);
    },
    /* 星骸法杖：暗石的杖身渗着青纹，杖头悬一块星骸，两片碎晶绕着转 */
    starstaff(s, t, g) {
      limb([0, 15, 0, -19], 2.2, s.c1); c.strokeStyle = s.c3; c.lineWidth = .8; c.beginPath(); c.moveTo(-.4, 12); c.lineTo(.5, 5); c.lineTo(-.5, -2); c.lineTo(.4, -9); c.lineTo(-.3, -17); c.stroke();
      for (const sg of [-1, 1]) poly([sg * 1, -18, sg * 5.4, -22.5, sg * 4.4, -27, sg * 2.6, -23], s.c2, 1);
      const by = -29 + Math.sin(t * 2.2) * 1; glow(0, by, 11 + g * 11, 'rgba(120,220,255,.9)', .5 + g * .5);
      poly([0, by - 7, 2.8, by - 2.6, 2.2, by + 3, 0, by + 6, -2.4, by + 2.4, -2.8, by - 3], s.c3, 1.1); poly([0, by - 7, .8, by - 1, 0, by + 6, -1, by - 1], '#eafcff', 0);
      for (let i = 0; i < 2; i++) { const a = t * 1.8 + i * PI, x = Math.cos(a) * 7.6, y = by + Math.sin(a) * 2.6; poly([x, y - 2.4, x + 1.1, y, x, y + 2.4, x - 1.1, y], Math.sin(a) > 0 ? '#dff8ff' : s.c3, .6) }
    },
    /* 碎星长弓：比人还高的暗铁长弓，弓臂上嵌着碎晶，弦是一道青光 */
    starbow(s, t, d) {
      const h = 22, k = h / 17.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(1, -h - 2); c.quadraticCurveTo(-2.4, -h - 1, -1.5, -h); c.quadraticCurveTo(8 * k, -8 * k, 4, 0); c.quadraticCurveTo(8 * k, 8 * k, -1.5, h); c.quadraticCurveTo(-2.4, h + 1, 1, h + 2); c.strokeStyle = INK; c.lineWidth = 4.6; c.stroke(); c.strokeStyle = s.c1; c.lineWidth = 2.6; c.stroke();
      for (const sg of [-1, 1]) for (const [x, y, a, l] of [[4.2, 15, .9, 4.2], [6.6, 9.4, 1.3, 5], [6, 4.4, 1.5, 3.4]]) { c.save(); c.translate(x, sg * y); c.rotate(sg > 0 ? PI - a : a); shard(0, 0, 1.3, l, s.c3); c.restore() }
      limb([4, -2.6, 4, 2.6], 2.6, s.c2); glow(4, 0, 9, 'rgba(120,220,255,.8)', .4);
      c.beginPath(); c.moveTo(-1.5, -h); c.lineTo(-1.5 - d * 9, 0); c.lineTo(-1.5, h); c.strokeStyle = 'rgba(120,220,255,.5)'; c.lineWidth = 2.2; c.stroke(); bowString(-1.5, h, d, '#dff8ff', s.c3);
    },
    /* 星屑双匕：两片削出来的青晶，握在暗石柄上 */
    stardagger(s, t, g) {
      glow(0, -9, 8, 'rgba(120,220,255,.8)', .45 + g * .5); poly([-1.7, -2.4, -2.5, -8, -.4, -18.5, 2.3, -9.5, 1.7, -2.4], s.c3, 1); poly([-.4, -18.5, .4, -8, -.3, -3, -1, -8], '#eafcff', 0);
      poly([-3.6, -3.2, 3.6, -3.2, 2.6, -1.2, -2.6, -1.2], s.c1, .9); limb([0, -1, 0, 3], 1.8, s.c2); spark(1.8 + Math.sin(t * 3) * 1.2, -13 - Math.cos(t * 2.3) * 3, 1.2, '#fff');
    },
    /* 巨像之刃：从巨像身上劈下来的一条石刃，裂缝里透青光，刃口是晶 */
    golemblade(s, t, g) {
      poly([-3.2, -3, -3.6, -14, -3, -24, -.6, -31, 2.6, -25, 3.4, -13, 3, -3], s.c1, 1.2);
      c.save(); poly([-3.2, -3, -3.6, -14, -3, -24, -.6, -31, 2.6, -25, 3.4, -13, 3, -3], null, 0); c.clip(); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(-4, -32, 2.6, 30); c.fillStyle = s.c3; c.globalAlpha *= .9; c.fillRect(2, -32, 2, 30); c.restore();
      c.strokeStyle = INK; c.lineWidth = 2.2; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-1.6, -5); c.lineTo(.2, -10); c.lineTo(-1.2, -15); c.lineTo(.6, -20); c.lineTo(-.4, -26); c.stroke(); c.strokeStyle = s.c3; c.lineWidth = 1; c.stroke(); glow(0, -16, 11, 'rgba(120,220,255,.8)', .35 + g * .5);
      poly([-6.4, -4.6, -3, -3.6, 3, -3.6, 6.4, -4.6, 5, -1, -5, -1], s.c2, 1.1); gem(0, -2.6, 1.6, 1.6, s.c3, .6); limb([0, -1, 0, 4.8], 2.2, '#3a3440'); poly([-2, 5, 0, 8.4, 2, 5], s.c1, 1);
    },
    /* 封星战槌：象牙白的槌头箍着金，正中封着一颗星 */
    sealmace(s, t, g) {
      limb([0, 8, 0, -20], 2.1, '#c8a860'); lineC(-1.6, -15, 1.6, -15, '#fff4c8', 1.2);
      poly([-7.6, -27, -11.4, -24.8, -7.6, -22.6], s.c1, 1.1); poly([7.6, -27, 11.4, -24.8, 7.6, -22.6], s.c1, 1.1);
      poly([-7, -30, 7, -30, 7.6, -27.6, 7.6, -22, 7, -19.6, -7, -19.6, -7.6, -22, -7.6, -27.6], s.c1, 1.2); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-6.4, -29.2, 2.6, 8.6);
      for (const y of [-30, -19.6]) lineC(-7, y, 7, y, s.c3, 1.4); c.beginPath(); c.arc(0, -24.8, 3.9, 0, TAU); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = s.c3; c.lineWidth = 1.3; c.stroke();
      glow(0, -24.8, 10 + g * 9, 'rgba(120,220,255,.9)', .5 + g * .5); spark(0, -24.8, 3.4, s.c4); spark(0, -24.8, 1.6, '#fff'); ell(0, 9.4, 1.9, 1.9, s.c3, .9);
    },
  };
  function weapon(s, t, g) { (s.u && UWP[s.u] || WP[s.k] || WP.sword)(s, t, g) }
  /* 盾跟着手里那件兵器走（剑和盾、槌和盾是一件装备） */
  function shield(s, t) {
    const e = Math.min(s.e, 6), k = s.off, c3 = s.c3, u = s.u;
    const kite = () => { c.beginPath(); c.moveTo(-6.4, -8.5); c.quadraticCurveTo(0, -10.5, 6.4, -8.5); c.quadraticCurveTo(7, 2, 0, 10.5); c.quadraticCurveTo(-7, 2, -6.4, -8.5); c.closePath() };
    if (u === 'golemblade') { /* 一块石板，中间嵌着青晶 */ poly([-6.6, -8, -1, -10.4, 6.4, -8.4, 7.4, .6, 2, 10.4, -5.4, 6.4, -7.4, -1], s.c1, 1.3); T('M-6.6 -8L-2 -3 -5.4 6.4M6.4 -8.4L3 -3 7.4 .6', 'rgba(0,0,0,.4)', .9); fr(0, 0, 1); gem(.4, .4, 2.6, 3.6, s.c3, .8); glow(.4, .4, 8, 'rgba(120,220,255,.8)', .5 + .15 * Math.sin(t * 2.2)); return }
    if (u === 'riftsword' || u === 'wolfmace') { /* 蒙着灰狼皮的圆盾，三道爪痕 */ fr(0, 0, 1); ell(0, 0, 8.4, 9.4, s.c4, 1.3); c.beginPath(); c.ellipse(0, 0, 7, 8, 0, 0, TAU); c.strokeStyle = u === 'wolfmace' ? s.c3 : '#5a5f66'; c.lineWidth = 1.2; c.stroke(); for (const dx of [-2.6, 0, 2.6]) { T('M' + (dx - 1) + ' -4.6Q' + (dx + .6) + ' 0 ' + (dx + 1) + ' 4.6', INK, 2.2); T('M' + (dx - 1) + ' -4.6Q' + (dx + .6) + ' 0 ' + (dx + 1) + ' 4.6', u === 'wolfmace' ? '#ffe070' : '#e8e0d0', .9) } return }
    if (u === 'sealmace') { fr(0, 0, 1); ell(0, 0, 8.4, 9.4, s.c1, 1.3); c.beginPath(); c.ellipse(0, 0, 7, 8, 0, 0, TAU); c.strokeStyle = s.c3; c.lineWidth = 1.3; c.stroke(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + PI / 8; limb([Math.cos(a) * 4.2, Math.sin(a) * 4.8, Math.cos(a) * 5.8, Math.sin(a) * 6.6], 1, s.c3) } glow(0, 0, 8, 'rgba(120,220,255,.8)', .5); spark(0, 0, 3.6, s.c4); spark(0, 0, 1.6, '#fff'); return }
    if (k === 'kite') {
      if (e <= 0) { ell(0, 0, 7.4, 8.2, '#8a6e50', 1.3); for (const x of [-3.4, 0, 3.4]) lineC(x, -7.4, x, 7.4, 'rgba(0,0,0,.28)', .8); lineC(-7, -2.6, 7, -2.6, '#6a7078', 1.4); ell(0, 0, 2.2, 2.4, '#8a9098', 1); return }
      kite(); fs(e === 1 ? '#8a6a48' : s.c4, 1.3); c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(-7, -11, 6, 22); if (e === 1) { c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = .8; for (const x of [-3, 0, 3]) { c.beginPath(); c.moveTo(x, -11); c.lineTo(x, 11); c.stroke() } } if (e === 2) { c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(-1.6, -11, 3.2, 22) } c.restore();
      kite(); c.strokeStyle = e >= 3 ? c3 : e === 2 ? mix(c3, '#7a8088', .5) : '#7a8088'; c.lineWidth = 1.1; c.stroke(); c.strokeStyle = INK; c.lineWidth = .5; c.stroke();
      if (e === 1) ell(0, -1, 2, 2.2, '#8a9098', .9); else if (e >= 3) { poly([0, -5.5, 1.5, -1.5, 5, 0, 1.5, 1.5, 0, 6, -1.5, 1.5, -5, 0, -1.5, -1.5], e >= 4 ? '#fff4c8' : c3, .7); if (e >= 5) glow(0, 0, 7, 'rgba(' + wglow(s) + ',.8)', .5) }
    } else if (k === 'sun') {
      if (e <= 0) { ell(0, 0, 7.4, 8.2, '#8a6e50', 1.3); for (const x of [-3.4, 0, 3.4]) lineC(x, -7.4, x, 7.4, 'rgba(0,0,0,.28)', .8); ell(0, 0, 2.2, 2.4, '#8a9098', 1); return }
      ell(0, 0, 8.2, 9.2, e >= 4 ? '#f4ecd8' : e === 1 ? '#a8a498' : '#cfc8b4', 1.3); c.beginPath(); c.ellipse(0, 0, 7, 8, 0, 0, TAU); c.strokeStyle = e >= 2 ? c3 : '#7a8088', c.lineWidth = 1.1; c.stroke();
      const n = e === 1 ? 0 : e === 2 ? 4 : 8; for (let i = 0; i < n; i++) { const a = i * TAU / n; limb([Math.cos(a) * 3.4, Math.sin(a) * 3.8, Math.cos(a) * 5.6, Math.sin(a) * 6.4], 1, c3) }
      ell(0, 0, 2.6, 2.9, e >= 4 ? '#ffd870' : e === 1 ? '#8a9098' : c3, .8); if (e >= 5) glow(0, 0, 8, 'rgba(' + wglow(s) + ',.8)', .5);
    } else {
      if (e <= 0) { /* 藤牌 */ ell(0, 0, 7.6, 8.6, '#b0985e', 1.3); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = .8; for (const r of [2, 4, 6]) { c.beginPath(); c.ellipse(0, 0, r, r * 1.14, 0, 0, TAU); c.stroke() } return }
      ell(0, 0, 8.4, 9.4, e >= 5 ? '#7a1c18' : e === 1 ? '#6a4a34' : '#4a2a20', 1.3); c.beginPath(); c.ellipse(0, 0, 7.2, 8.2, 0, 0, TAU); c.strokeStyle = e >= 3 ? c3 : e === 2 ? mix(c3, '#6a5a48', .5) : '#8a8478'; c.lineWidth = 1.1; c.stroke();
      if (e <= 2) { ell(0, 0, 2.4, 2.7, e === 2 ? mix(c3, '#8a8478', .5) : '#8a8478', .9); if (e === 2) for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; ell(Math.cos(a) * 4.8, Math.sin(a) * 5.4, .8, .8, '#8a8478', 0) } return }
      ell(-2.6, -1.6, 1.5, 1.1, '#f4dc8c', .6); ell(2.6, -1.6, 1.5, 1.1, '#f4dc8c', .6); ell(-2.6, -1.6, .5, .8, INK, 0); ell(2.6, -1.6, .5, .8, INK, 0);
      if (e >= 4) { c.beginPath(); c.moveTo(-4.4, 2.6); c.quadraticCurveTo(0, 5.4, 4.4, 2.6); c.strokeStyle = c3; c.lineWidth = 1.2; c.stroke(); poly([-2.6, 3.4, -1.8, 5.6, -1, 3.8], '#f4ecd8', .5); poly([2.6, 3.4, 1.8, 5.6, 1, 3.8], '#f4ecd8', .5); c.beginPath(); c.moveTo(-3, -4.6); c.quadraticCurveTo(0, -3, 3, -4.6); c.strokeStyle = c3; c.lineWidth = 1; c.stroke() } else lineC(-2.4, 3.4, 2.4, 3.4, c3, 1.2);
      if (e >= 5) { glow(-2.6, -1.6, 3.4, 'rgba(255,210,90,.9)', .7); glow(2.6, -1.6, 3.4, 'rgba(255,210,90,.9)', .7) }
    }
  }
  /* 近侧的手臂、盾、弓、兵器 */
  function front(K, A1, A2, SH1, wa, bowK, draw_, gk) {
    const { G, t } = K, wp = G.wp, H1 = [A1[4], A1[5]], H2 = [A2[4], A2[5]], isBow = wp && (wp.k === 'bow' || wp.k === 'jiaogong');
    if (wp && wp.off === 'dagger') { c.save(); c.translate(H2[0], H2[1]); c.rotate(.9); weapon(wp, t, 0); c.restore(); hand(K, A2, 1, 1) }
    else if (wp && wp.off) { c.save(); c.translate(H2[0] + 3.5, H2[1] - 1); fr(0, 0, 1); shield(wp, t); c.restore() }
    if (isBow) { c.save(); c.translate(H2[0], H2[1]); c.rotate(lerp(.32, 0, bowK)); weapon(wp, t, draw_); c.restore(); hand(K, A2, 1, 1) }
    arm(K, A1, 0); pauldron(K, SH1);
    if (wp && !isBow) { c.save(); c.translate(H1[0], H1[1]); c.rotate(wa); weapon(wp, t, gk); c.restore() }
    hand(K, A1, 0);
  }
  /* 单画一件兵器（样板、图鉴用）：竖着，握把在 (x,y) */
  function weaponOnly(ctx, x, y, id, cls, fac, k, ang) { const s = spec(id, cls, fac); if (!s || s.slot !== 'weapon') return; c = ctx; c.save(); c.translate(x, y); c.scale(k || 1, k || 1); c.rotate(ang || 0); weapon(s, 1.2, 0); c.restore() }
  FIG.wear = { ctx: x => { c = x }, back, quiver, arm, hand, leg, torso, head, front };
  return { look, spec, botEq, setEq, U: WEAR_U, hash, weaponOnly, mix };
})();
